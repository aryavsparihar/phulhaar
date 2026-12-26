import {useCallback, useMemo, useState} from 'react';
import {Link, useLoaderData, useRouteLoaderData} from 'react-router';
import type {Route} from './+types/products.$handle';
import {
  Analytics,
  getSelectedProductOptions,
  Image,
  Money,
  useOptimisticVariant,
  getAdjacentAndFirstAvailableVariants,
  useSelectedOptionInUrlParam,
} from '@shopify/hydrogen';
import type {RootLoader} from '~/root';
import {ArtworkGrid} from '~/components/ArtworkCard';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import {
  isArtwork,
  kindHandle,
  listOf,
  WEIGHT_UNITS,
  ARTWORK_CARD_FRAGMENT,
  artistOf,
  belongsTo,
  dimensionsOf,
  SALE_LABELS,
  saleStateOf,
  namesOf,
  numberOf,
  type ArtworkCardData,
} from '~/lib/catalogue';
import {FrameChooser, PriceBreakdown} from '~/components/PriceBreakdown';
import {chosenFrame, framesFor} from '~/lib/frames';
import {MakeAnOffer} from '~/components/MakeAnOffer';
import {shareMeta, shareText} from '~/lib/share-meta';
import {FollowArtist} from '~/components/FollowArtist';
import {SeeItOnYourWall} from '~/components/SeeItOnYourWall';
import {ArtworkStage, WallPhotoPicker} from '~/components/ArtworkStage';
import {Crumbs} from '~/components/Crumbs';
import {Arrow, Eyebrow, Flower} from '~/components/Ornaments';
import {SaveWork} from '~/components/SaveWork';
import {SectionHead} from '~/components/SectionHead';
import {UnitSwitch, useUnit} from '~/components/Units';
import {KINDS} from '~/lib/navigation';
import type {SavedWork} from '~/lib/garland-store';
import {resolveGstRate, workTotal} from '~/lib/pricing';
import {parseEnv} from '~/lib/env.server';
import {
  artworkJsonLd,
  detailRows,
  kindTag,
  viewLabels,
  enquiryMailto,
  jsonForScript,
  type ArtworkFacts,
} from '~/lib/artwork-page';
import {
  Lightbox,
  RecentlyViewed,
  ShareButton,
} from '~/components/ArtworkViewers';

export const meta: Route.MetaFunction = ({data}) => {
  if (!data) return [{title: 'Phulhaar Gallery'}];
  const {product} = data;
  const artist = artistOf(product).name;
  const title = `${product.title}${artist ? ` by ${artist}` : ''} — Phulhaar Gallery`;
  const description = shareText(
    product.seo?.description || product.description,
  );
  return [
    {title},
    {name: 'description', content: description},
    {tagName: 'link', rel: 'canonical', href: data.canonicalUrl},
    /*
     * A work shares its own photograph rather than the gallery's card. This is the one page where
     * the picture is the point, and it is what a buyer means to send when they message a work to
     * someone.
     */
    ...shareMeta({
      title,
      description,
      url: data.canonicalUrl,
      image: product.images?.nodes?.[0]?.url ?? null,
      imageAlt:
        product.images?.nodes?.[0]?.altText ||
        `${product.title}${artist ? ` by ${artist}` : ''}`,
      type: 'product',
    }),
  ];
};

export async function loader({context, params, request}: Route.LoaderArgs) {
  const {handle} = params;
  const {storefront} = context;

  if (!handle) throw new Response(null, {status: 404});

  const {product} = await storefront.query(ARTWORK_QUERY, {
    variables: {handle, selectedOptions: getSelectedProductOptions(request)},
  });

  if (!product?.id || !isArtwork(product))
    throw new Response(null, {status: 404});

  redirectIfHandleIsLocalized(request, {handle, data: product});

  // The canonical address: the configured site, or this request's own origin before it is set.
  const config = parseEnv(context.env);
  const origin = (
    config.PHULHAAR_SITE_URL ?? new URL(request.url).origin
  ).replace(/\/$/, '');
  const canonicalUrl = `${origin}/products/${product.handle}`;

  // More by the same artist (the admin sets vendor to the artist's name), then the gallery's
  // other works to fill the row. Both at once, and neither can fail the page.
  const owner = artistOf(product);
  const others = (nodes: unknown[]) =>
    (nodes as ArtworkCardData[]).filter(
      (p) => p.id !== product.id && isArtwork(p),
    );
  const [byArtist, gallery] = await Promise.all([
    owner.name
      ? storefront
          .query(RELATED_QUERY, {
            variables: {
              first: 12,
              query: `vendor:"${owner.name.replace(/"/g, '')}"`,
            },
          })
          .then(({products}) =>
            others(products.nodes).filter((p) => belongsTo(p, owner)),
          )
          .catch(() => [] as ArtworkCardData[])
      : Promise.resolve([] as ArtworkCardData[]),
    storefront
      .query(RELATED_QUERY, {variables: {first: 12, query: null}})
      .then(({products}) => others(products.nodes))
      .catch(() => [] as ArtworkCardData[]),
  ]);
  const moreByArtist = byArtist.slice(0, 4);
  const taken = new Set(moreByArtist.map((p) => p.id));
  const fill = gallery.filter((p) => !taken.has(p.id)).slice(0, 6);

  return {product, canonicalUrl, moreByArtist, fill};
}

/** What belongs under "Details", lower down the page, rather than beside the price. */
const LOWER_ROWS = new Set(['Certificate', 'Ships as', 'Care', 'Packing']);

export default function Artwork() {
  const {product, canonicalUrl, moreByArtist, fill} =
    useLoaderData<typeof loader>();
  const root = useRouteLoaderData<RootLoader>('root');

  const selectedVariant = useOptimisticVariant(
    product.selectedOrFirstAvailableVariant,
    getAdjacentAndFirstAvailableVariants(product),
  );
  useSelectedOptionInUrlParam(selectedVariant.selectedOptions);

  const images = product.images.nodes;
  const [view, setView] = useState('');
  const [wallPhoto, setWallPhoto] = useState<File | null>(null);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const closeLightbox = useCallback(() => setLightbox(null), []);
  const {size} = useUnit();
  const viewNames = viewLabels(product.productType, images);
  // A sculpture is placed on the floor in AR and everything else on a wall (brief 6.4).
  const isSculpture =
    (product.productType ?? '').trim().toLowerCase() === 'sculpture';
  /*
   * The first 3D model on the work. One model per frame style is generated at upload, and the
   * first is the unframed work, which is what AR should open with: somebody checking the size on
   * their wall has not chosen a frame yet.
   */
  const firstModel =
    product.media?.nodes?.find(
      (node): node is Extract<typeof node, {__typename: 'Model3d'}> =>
        node?.__typename === 'Model3d' && Boolean(node.sources?.length),
    ) ?? null;

  const artist = artistOf(product);
  const dimensions = dimensionsOf(product);

  /*
   * Framing and GST (founder's ticket). The frames come from the work's own list or from the set
   * it points at; the rate comes from the work, or from its category when the work has none, so
   * "paintings are 5%" is typed once rather than onto every painting.
   */
  const frames = framesFor(product);
  const [frameId, setFrameId] = useState('none');
  const frame = chosenFrame(frames, frameId);
  const gstRate = resolveGstRate(
    product.gstRate?.value,
    product.artworkCategory?.reference &&
      'gstRate' in product.artworkCategory.reference
      ? product.artworkCategory.reference.gstRate?.value
      : null,
  );
  const mediums = namesOf(product.mediums);
  const traditions = namesOf(product.traditions);
  const surface =
    product.surface?.reference && 'field' in product.surface.reference
      ? product.surface.reference.field?.value
      : null;
  const state = saleStateOf({
    availability: product.availability,
    availableForSale: selectedVariant?.availableForSale ?? false,
    price: selectedVariant?.price.amount,
  });
  // Bought online only when it is really for sale at a real price.
  const buyable = state === 'available' && !!selectedVariant;
  const enquiryEmail = root?.enquiryEmail ?? 'hello@pjk.co.in';
  const heightCm = numberOf(product.heightCm) ?? null;

  const widthCm = numberOf(product.widthCm) ?? null;
  const facts: ArtworkFacts = {
    title: product.title,
    url: canonicalUrl,
    artist: artist.name,
    year: product.year?.value ?? null,
    medium: mediums.join(', ') || product.productType || null,
    surface: surface ?? null,
    dimensions,
    heightCm,
    widthCm,
    depthCm: numberOf(product.depthCm) ?? null,
    description: product.description || null,
    images: images.map((img) => img.url),
    price: selectedVariant?.price ?? null,
    state,
    sku: selectedVariant?.sku ?? null,
    kind: product.productType || null,
  };
  const enquiry = enquiryMailto(enquiryEmail, facts);
  const recent = useMemo(
    () => ({
      handle: product.handle,
      title: product.title,
      artist: artist.name,
      image: images[0]?.url ?? null,
    }),
    [product.handle, product.title, artist.name, images],
  );

  /*
   * The details switch on the kind of work. A sculpture has no surface it was painted on, no
   * framing and nothing to hang, and it does have a weight, a base and somewhere it sits
   * (brief 4.7). Listing a blank "Framed" row against a brass vessel is not neutral: it suggests
   * the gallery does not know what it is selling.
   */
  const weightLabel =
    selectedVariant?.weight && selectedVariant.weight > 0
      ? `${selectedVariant.weight} ${WEIGHT_UNITS[selectedVariant.weightUnit ?? 'KILOGRAMS'] ?? ''}`.trim()
      : null;

  const allRows = detailRows(product.productType, {
    // The artist is named above the list, with a link.
    artist: null,
    year: product.year?.value,
    medium: mediums.join(', ') || product.productType,
    mediumLine: product.mediumLine?.value,
    surface,
    tradition: traditions.join(', '),
    size: dimensions,
    weight: weightLabel,
    signed: boolean(product.signed?.value, 'Signed by the artist'),
    hanging: product.hanging?.value,
    framed:
      product.framed?.value === 'true'
        ? product.frameDetails?.value || 'Framed'
        : boolean(product.framed?.value, null, 'Unframed'),
    certificate: boolean(
      product.hasCertificate?.value,
      'Certificate of authenticity',
    ),
    shipsAs: product.shipsAs?.value,
    materialFinish: product.materialFinish?.value,
    base: product.base?.value,
    whereItSits: listOf(product.whereItSits).join(', '),
    indoorsOutdoors: listOf(product.indoorsOutdoors).join(', '),
    care: product.care?.value,
    packing: product.packing?.value,
  });

  /*
   * The design puts what you would ask first beside the price, and what you would check before
   * paying further down. Nothing is in both.
   */
  const details = allRows.filter(([label]) => !LOWER_ROWS.has(label));
  const more: Array<readonly [string, string]> = [
    ...(facts.sku ? [['SKU', facts.sku] as const] : []),
    ...allRows.filter(([label]) => LOWER_ROWS.has(label)),
    ...(frames.length > 1
      ? [['Framing', 'Your choice, framed or unframed'] as const]
      : []),
  ];
  const offers = state === 'available' || state === 'price_on_request';
  const artistRecord =
    product.artist?.reference && 'city' in product.artist.reference
      ? product.artist.reference
      : null;
  const place = [
    artistRecord?.city?.value,
    artistRecord?.state?.reference && 'field' in artistRecord.state.reference
      ? artistRecord.state.reference.field?.value
      : null,
  ]
    .filter(Boolean)
    .join(', ');
  const portrait =
    artistRecord?.portrait?.reference &&
    'image' in artistRecord.portrait.reference
      ? artistRecord.portrait.reference.image
      : null;
  const quote = artistRecord?.statement?.value || artistRecord?.oneLine?.value;
  const dispatchDays = numberOf(product.dispatchDays);
  const voice = fileUrl(product.voiceNote);

  const kind = product.productType ?? '';
  const known = KINDS.find((entry) => entry.productType === kind);
  const kindLink = known?.slug ?? kindHandle(kind);
  const wallWork = !isSculpture && Boolean(heightCm && widthCm);
  const saved: SavedWork = {
    handle: product.handle,
    title: product.title,
    artist: artist.name ?? undefined,
    image: images[0]?.url,
    ratio:
      images[0]?.width && images[0]?.height
        ? images[0].width / images[0].height
        : undefined,
  };
  const pickWall = (file: File | null) => {
    setWallPhoto(file);
    if (file) {
      setView('On a wall');
      document
        .getElementById('stage')
        ?.scrollIntoView({behavior: 'smooth', block: 'nearest'});
    }
  };
  const ask = new URLSearchParams({
    ...(artist.name ? {artist: artist.name} : {}),
  });
  const askVersion = new URLSearchParams(ask);
  askVersion.set('work', product.title);

  return (
    <>
      <Crumbs
        plain
        here={product.title}
        trail={[
          {label: 'The gallery', to: '/collections/all'},
          ...(kind
            ? [
                {
                  label: known?.label ?? kind,
                  to: `/collections/${kindLink}`,
                },
              ]
            : []),
        ]}
      />

      <section className="wide work">
        <div className="work-left" id="stage">
          <ArtworkStage
            images={images}
            names={viewNames}
            title={product.title}
            sculpture={isSculpture}
            heightCm={heightCm}
            widthCm={widthCm}
            work={saved}
            wallPhoto={wallPhoto}
            view={view}
            onView={setView}
            onWallPhoto={pickWall}
            onOpen={setLightbox}
          />
        </div>

        <div className="work-info">
          <div className="work-tags">
            <span className="tag-solid">One of one</span>
            {kind ? <span>{kindTag(kind)}</span> : null}
            {(product.framed?.value === 'true' &&
              product.readyToHang?.value === 'true') ||
            frameId !== 'none' ? (
              <span className="tag-green">Ready to hang</span>
            ) : null}
          </div>
          <h1 className="disp">{product.title}</h1>
          {artist.name ? (
            <div className="work-by">
              <div>
                {artist.handle ? (
                  <Link to={`/artists/${artist.handle}`}>{artist.name}</Link>
                ) : (
                  <strong>{artist.name}</strong>
                )}
                {place ? <span>{place}</span> : null}
              </div>
              {artist.handle ? (
                <FollowArtist handle={artist.handle} name={artist.name} />
              ) : null}
            </div>
          ) : null}

          <dl className="dlist">
            {/* detailRows has already dropped anything empty. */}
            {details.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                {label === 'Size' ? (
                  <dd className="work-size">
                    <span>
                      {size({
                        heightCm,
                        widthCm,
                        depthCm: numberOf(product.depthCm) ?? null,
                      })}
                    </span>
                    <UnitSwitch />
                  </dd>
                ) : (
                  <dd>{value}</dd>
                )}
              </div>
            ))}
          </dl>

          {/*
           * A frame is only worth choosing on a work that can still be bought. On a sold work
           * the chooser would be a question about something nobody can have.
           */}
          {buyable ? (
            <FrameChooser
              chosen={frameId}
              frames={frames}
              onChoose={setFrameId}
            />
          ) : null}

          <div className="work-price">
            <span className="disp">
              {buyable ? (
                <Money
                  as="span"
                  data={workTotal({
                    price: selectedVariant.price,
                    gstRate,
                    framePrice: frame?.price ?? null,
                  })}
                  withoutTrailingZeros
                />
              ) : state === 'available' ? (
                SALE_LABELS.price_on_request
              ) : (
                SALE_LABELS[state]
              )}
            </span>
            <Link to="/trade">Trade pricing for professionals</Link>
          </div>
          {/* The sum behind the price, once there is one: a frame, or tax on top. */}
          {buyable && (frame?.price || gstRate) ? (
            <PriceBreakdown
              frame={frame}
              gstRate={gstRate}
              price={selectedVariant.price}
            />
          ) : null}

          {/* Release 1 sells by enquiry only; Buy now and Add to cart return with Razorpay checkout. */}
          <div className="work-actions">
            <a className="btn" href={enquiry}>
              {state === 'sold'
                ? `Ask about similar works${artist.name ? ` by ${artist.name}` : ''}`
                : state === 'price_on_request'
                  ? 'Ask for the price'
                  : 'Enquire about this work'}
            </a>
            {/* An offer only makes sense on something that can still be bought: offering on a
                sold or not-for-sale work would be asking the gallery to say no. */}
            {offers ? <MakeAnOffer work={facts} email={enquiryEmail} /> : null}
            <SaveWork work={saved} withWords />
          </div>
          {offers ? (
            <p className="offh">
              Have a price in mind? We will take your offer to the artist.
            </p>
          ) : null}

          {facts.sku ? (
            <Link
              className="vrec"
              to={`/verify?sku=${encodeURIComponent(facts.sku)}`}
            >
              <span>
                <span className="rk">Verified record</span>
                <span className="vrec-sku">SKU {facts.sku}</span>
              </span>
              <strong>
                Check it on Verify a work <Arrow />
              </strong>
            </Link>
          ) : null}

          {wallWork || firstModel ? (
            <div className="work-ar">
              <p className="work-ar-head">
                <span className="eyebrow">
                  {isSculpture ? 'See it in your room' : 'See it on your wall'}
                </span>
                {firstModel ? <span className="ar-tag">AR</span> : null}
              </p>
              {firstModel ? (
                <SeeItOnYourWall
                  model={{...firstModel, id: firstModel.id}}
                  title={product.title}
                  url={canonicalUrl}
                  sculpture={isSculpture}
                />
              ) : (
                <p>
                  Take a photo of your wall and the work appears on it at its
                  real size.
                </p>
              )}
              {wallWork ? (
                <WallPhotoPicker
                  className={firstModel ? 'more mwlink' : 'btn ghost mwlink'}
                  onPick={pickWall}
                >
                  {firstModel
                    ? 'Or use a photo of your wall'
                    : 'Use a photo of your wall'}
                </WallPhotoPicker>
              ) : null}
            </div>
          ) : null}

          <ul className="work-promises">
            <li>
              <Flower />
              <span>
                A digital certificate from Phulhaar, with the artist’s own
                signed certificate in the parcel.{' '}
                <Link to="/verify">Verify a work</Link>
              </span>
            </li>
            <li>
              <Flower />
              <span>
                Packed by the artist and sent with tracking, within{' '}
                {dispatchDays ?? 5} working days of your order.
              </span>
            </li>
            <li>
              <Flower />
              <span>
                How it travels, and how to send it back:{' '}
                <Link to="/policies/shipping-policy">Shipping and returns</Link>
              </span>
            </li>
            <li>
              <Flower />
              <span>
                Questions about this work? <a href={enquiry}>Write to us</a>.
              </span>
            </li>
          </ul>
          <ShareButton title={product.title} url={canonicalUrl} />
        </div>
      </section>

      <section className="lined" id="about-work">
        <div className="wrap sec work-about">
          <div>
            <Eyebrow>About this work</Eyebrow>
            <h2 className="disp h2">
              {product.artistNote?.value
                ? 'In the artist’s words'
                : 'About this work'}
            </h2>
            {product.artistNote?.value ? (
              <p className="lede">{product.artistNote.value}</p>
            ) : null}
            {voice ? (
              <VoiceNote
                src={voice}
                subtitles={fileUrl(product.voiceSubtitles)}
              />
            ) : null}
            {product.descriptionHtml ? (
              <div
                className="prose"
                dangerouslySetInnerHTML={{__html: product.descriptionHtml}}
              />
            ) : null}
          </div>
          <div>
            <h3 className="rk">Details</h3>
            <dl className="dlist">
              {more.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="lined" id="parcel">
        <div className="wrap sec stack">
          <SectionHead
            page="Artwork"
            section="What arrives"
            eyebrow="What arrives"
            heading="Inside the parcel"
            small
          />
          <InsideTheParcel />
        </div>
      </section>

      {artist.name ? (
        <section className="lined" id="the-artist">
          <div className="wrap sec stack">
            <div className="work-artist">
              {portrait ? (
                <Image
                  data={portrait}
                  alt=""
                  width={96}
                  height={96}
                  aspectRatio="1/1"
                  crop="center"
                />
              ) : null}
              <div className="work-artist-words">
                <span className="eyebrow">The artist</span>
                <h2 className="disp">{artist.name}</h2>
                {quote ? <p className="ser">“{quote}”</p> : null}
                <p className="work-asks">
                  <Link className="more" to={`/commissions?${ask}`}>
                    Ask this artist for a commission <Arrow />
                  </Link>
                  {product.openToVersion?.value === 'true' ? (
                    <Link className="more" to={`/commissions?${askVersion}`}>
                      Ask for a version of this work <Arrow />
                    </Link>
                  ) : null}
                </p>
              </div>
              {artist.handle ? (
                <div className="work-artist-links">
                  <FollowArtist handle={artist.handle} name={artist.name} />
                  <Link className="btn" to={`/artists/${artist.handle}`}>
                    Visit the studio
                  </Link>
                  <Link
                    className="btn ghost"
                    to={`/artists/${artist.handle}#works`}
                  >
                    All their works
                  </Link>
                </div>
              ) : null}
            </div>
            {moreByArtist.length ? (
              <>
                <div className="shead">
                  <h2 className="disp h3">More from this artist</h2>
                  {artist.handle ? (
                    <Link
                      className="more"
                      to={`/artists/${artist.handle}#works`}
                    >
                      See all <Arrow />
                    </Link>
                  ) : null}
                </div>
                <ArtworkGrid
                  products={moreByArtist}
                  eager={0}
                  className="mrow"
                />
              </>
            ) : null}
          </div>
        </section>
      ) : null}

      {fill.length > 0 ? (
        <section className="lined" id="also">
          <div className="wide sec stack">
            <div className="shead">
              <h2 className="disp h3">You may also like</h2>
              <Link className="more" to="/collections/all">
                Browse the gallery <Arrow />
              </Link>
            </div>
            <ArtworkGrid products={fill} eager={0} className="mas" />
          </div>
        </section>
      ) : null}

      <RecentlyViewed work={recent} />

      <Lightbox
        images={images}
        index={lightbox}
        title={product.title}
        onIndex={(index) => {
          setLightbox(index);
          setView(viewNames[index]);
        }}
        onClose={closeLightbox}
      />
      <script
        type="application/ld+json"
        // Escaped for a script element by jsonForScript; the data is the store's own.
        dangerouslySetInnerHTML={{__html: jsonForScript(artworkJsonLd(facts))}}
      />

      <Analytics.ProductView
        data={{
          products: [
            {
              id: product.id,
              title: product.title,
              price: selectedVariant?.price.amount || '0',
              vendor: product.vendor,
              variantId: selectedVariant?.id || '',
              variantTitle: selectedVariant?.title || '',
              quantity: 1,
            },
          ],
        }}
      />
    </>
  );
}

/** The five things in the box, drawn as the design draws them. */
const PARCEL: Array<{
  name: string;
  line: string;
  paths: string[];
  gold: string;
}> = [
  {
    name: 'The work',
    line: 'Wrapped and packed by the artist, with its face and corners protected for the journey.',
    paths: ['M6 5h22v24H6z'],
    gold: 'M9 8h16v18H9z',
  },
  {
    name: 'The artist’s certificate',
    line: 'Signed by the artist and describing the work, kept with it for as long as you own it.',
    paths: ['M7 4h20v26H7z', 'M11 11h12M11 15h12M11 19h7'],
    gold: 'M25 24a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  },
  {
    name: 'A note from the artist',
    line: 'A few handwritten lines from the person who made it.',
    paths: ['M5 10h24v16H5z', 'M5 10l12 9 12-9'],
    gold: 'M12 25c3-3 5-4 9-2',
  },
  {
    name: 'A care card',
    line: 'How to hang it, light it and keep it well for years.',
    paths: ['M8 6h18v22H8z', 'M12 12h10M12 16h10M12 20h6'],
    gold: 'M17 2v4',
  },
  {
    name: 'Your Phulhaar certificate',
    line: 'A record of the work that anyone can check by its SKU.',
    paths: [
      'M12 3h10a3 3 0 0 1 3 3v22a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3z',
      'M14 27h6',
    ],
    gold: 'M13 12l3 3 5-6',
  },
];

function InsideTheParcel() {
  return (
    <div className="parcel">
      {PARCEL.map((item) => (
        <div key={item.name}>
          <svg
            viewBox="0 0 34 34"
            fill="none"
            stroke="#03311A"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {item.paths.map((d) => (
              <path key={d} d={d} />
            ))}
            <path d={item.gold} stroke="#C99A2E" />
          </svg>
          <strong>{item.name}</strong>
          <span>{item.line}</span>
        </div>
      ))}
    </div>
  );
}

/** The artist talking about the work, where they have recorded something. */
function VoiceNote({src, subtitles}: {src: string; subtitles: string | null}) {
  return (
    <figure className="work-voice">
      <figcaption className="rk">Hear it from the artist</figcaption>
      <audio controls preload="none" src={src}>
        <track
          kind="captions"
          srcLang="en"
          label="English"
          src={subtitles ?? undefined}
        />
      </audio>
    </figure>
  );
}

/** A file metafield's address, whichever kind of file Shopify filed it as. */
function fileUrl(
  field:
    | {reference?: {url?: string | null; sources?: Array<{url: string}>} | null}
    | null
    | undefined,
): string | null {
  return field?.reference?.url ?? field?.reference?.sources?.[0]?.url ?? null;
}

/** "true"/"false" metafield → words, or nothing when it was never set. */
function boolean(
  value: string | null | undefined,
  yes: string | null,
  no: string | null = null,
) {
  if (value === 'true') return yes;
  if (value === 'false') return no;
  return null;
}

const VARIANT_FRAGMENT = `#graphql
  fragment ArtworkVariant on ProductVariant {
    availableForSale
    compareAtPrice { amount currencyCode }
    id
    image { __typename id url altText width height }
    price { amount currencyCode }
    product { title handle }
    selectedOptions { name value }
    sku
    title
    weight
    weightUnit
    unitPrice { amount currencyCode }
  }
` as const;

/*
 * The frame GraphQL lives here rather than beside `framesFor` in app/lib/frames.ts, because the
 * Shopify codegen only resolves a `${...}` interpolation that is declared in the same file as the
 * query. Imported, it fails with "Variable FRAME_FIELDS not found". The logic stays in frames.ts;
 * only the query text had to move.
 */
const FRAME_FIELDS = `#graphql
  fragment FrameFields on Metaobject {
    handle
    styleName: field(key: "style_name") { value }
    material: field(key: "material") { value }
    swatchColour: field(key: "swatch_colour") { value }
    mouldingWidth: field(key: "moulding_width") { value }
    price: field(key: "price") { value }
    cornerPhoto: field(key: "corner_photo") {
      reference {
        ... on MediaImage { image { url altText } }
      }
    }
  }
` as const;

const ARTWORK_QUERY = `#graphql
  query Artwork(
    $country: CountryCode
    $handle: String!
    $language: LanguageCode
    $selectedOptions: [SelectedOptionInput!]!
  ) @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      id
      title
      vendor
      handle
      productType
      descriptionHtml
      description
      encodedVariantExistence
      encodedVariantAvailability
      images(first: 8) {
        nodes { id url altText width height }
      }
      # The 3D models the gallery has uploaded against this work, for AR (brief 10). One per
      # frame style; the first is the unframed work. Empty until the models are generated at
      # upload, which is PJK's side, and the page simply has no AR then.
      media(first: 6) {
        nodes {
          __typename
          ... on Model3d {
            id
            alt
            mediaContentType
            sources { url mimeType format filesize }
            previewImage { url }
          }
        }
      }
      options {
        name
        optionValues {
          name
          firstSelectableVariant { ...ArtworkVariant }
          swatch { color image { previewImage { url } } }
        }
      }
      selectedOrFirstAvailableVariant(selectedOptions: $selectedOptions, ignoreUnknownOptions: true, caseInsensitiveMatch: true) {
        ...ArtworkVariant
      }
      adjacentVariants(selectedOptions: $selectedOptions) { ...ArtworkVariant }
      seo { description title }
      availability: metafield(namespace: "phulhaar", key: "availability") { value }
      artist: metafield(namespace: "phulhaar", key: "artist") {
        reference {
          ... on Metaobject {
            handle
            displayName: field(key: "display_name") { value }
            city: field(key: "city") { value }
            state: field(key: "state") {
              reference { ... on Metaobject { field(key: "name") { value } } }
            }
            statement: field(key: "statement") { value }
            oneLine: field(key: "one_line") { value }
            portrait: field(key: "portrait") {
              reference { ... on MediaImage { image { url altText width height } } }
            }
          }
        }
      }
      openToVersion: metafield(namespace: "phulhaar", key: "open_to_version") { value }
      dispatchDays: metafield(namespace: "phulhaar", key: "dispatch_days") { value }
      voiceNote: metafield(namespace: "phulhaar", key: "voice_note") {
        reference {
          ... on GenericFile { url }
          ... on Video { sources { url } }
        }
      }
      voiceSubtitles: metafield(namespace: "phulhaar", key: "voice_subtitles") {
        reference { ... on GenericFile { url } }
      }
      year: metafield(namespace: "phulhaar", key: "year") { value }
      heightCm: metafield(namespace: "phulhaar", key: "height_cm") { value }
      widthCm: metafield(namespace: "phulhaar", key: "width_cm") { value }
      depthCm: metafield(namespace: "phulhaar", key: "depth_cm") { value }
      mediums: metafield(namespace: "phulhaar", key: "mediums") {
        references(first: 5) { nodes { ... on Metaobject { field(key: "name") { value } } } }
      }
      traditions: metafield(namespace: "phulhaar", key: "traditions") {
        references(first: 5) { nodes { ... on Metaobject { field(key: "name") { value } } } }
      }
      surface: metafield(namespace: "phulhaar", key: "surface") {
        reference { ... on Metaobject { field(key: "name") { value } } }
      }
      artistNote: metafield(namespace: "phulhaar", key: "artist_note") { value }
      signed: metafield(namespace: "phulhaar", key: "signed") { value }
      framed: metafield(namespace: "phulhaar", key: "framed") { value }
      frameDetails: metafield(namespace: "phulhaar", key: "frame_details") { value }
      hasCertificate: metafield(namespace: "phulhaar", key: "has_certificate") { value }
      shipsAs: metafield(namespace: "phulhaar", key: "ships_as") { value }
      readyToHang: metafield(namespace: "phulhaar", key: "ready_to_hang") { value }
      hanging: metafield(namespace: "phulhaar", key: "hanging") { value }
      materialFinish: metafield(namespace: "phulhaar", key: "material_finish") { value }
      base: metafield(namespace: "phulhaar", key: "base") { value }
      whereItSits: metafield(namespace: "phulhaar", key: "where_it_sits") { value }
      indoorsOutdoors: metafield(namespace: "phulhaar", key: "indoors_outdoors") { value }
      care: metafield(namespace: "phulhaar", key: "care") { value }
      packing: metafield(namespace: "phulhaar", key: "packing") { value }
      mediumLine: metafield(namespace: "phulhaar", key: "medium_line") { value }
      gstRate: metafield(namespace: "phulhaar", key: "gst_rate") { value }
      artworkCategory: metafield(namespace: "phulhaar", key: "category") {
        reference {
          ... on Metaobject {
            name: field(key: "name") { value }
            gstRate: field(key: "gst_rate") { value }
          }
        }
      }
      framingAvailable: metafield(namespace: "phulhaar", key: "framing_available") { value }
      frameOverride: metafield(namespace: "phulhaar", key: "frame_override") {
        references(first: 10) { nodes { ...FrameFields } }
      }
      frameSet: metafield(namespace: "phulhaar", key: "frame_set") {
        reference {
          ... on Metaobject {
            name: field(key: "name") { value }
            frames: field(key: "frames") {
              references(first: 10) { nodes { ...FrameFields } }
            }
          }
        }
      }
    }
  }
  ${VARIANT_FRAGMENT}
  ${FRAME_FIELDS}
` as const;

const RELATED_QUERY = `#graphql
  query RelatedArtworks($country: CountryCode, $language: LanguageCode, $query: String, $first: Int!)
  @inContext(country: $country, language: $language) {
    products(first: $first, query: $query, sortKey: BEST_SELLING) {
      nodes { ...ArtworkCard }
    }
  }
  ${ARTWORK_CARD_FRAGMENT}
` as const;
