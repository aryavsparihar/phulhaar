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
import {BesideHer} from '~/components/BesideHer';
import {resolveGstRate} from '~/lib/pricing';
import {parseEnv} from '~/lib/env.server';
import {
  artworkJsonLd,
  detailRows,
  viewLabels,
  enquiryMailto,
  jsonForScript,
  type ArtworkFacts,
} from '~/lib/artwork-page';
import {
  Lightbox,
  RecentlyViewed,
  RoomView,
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
  const fill = gallery
    .filter((p) => !taken.has(p.id))
    .slice(0, Math.max(0, 4 - moreByArtist.length));

  return {product, canonicalUrl, moreByArtist, fill};
}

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
  const [current, setCurrent] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [room, setRoom] = useState(false);
  const closeLightbox = useCallback(() => setLightbox(null), []);
  const closeRoom = useCallback(() => setRoom(false), []);
  const image = images[current] ?? selectedVariant?.image;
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

  /*
   * "Beside her" is offered on every painting, drawing and textile whose height is known, even
   * one with a single photograph, because it is drawn rather than photographed. A sculpture is
   * left out: its views are The work, Close up and Maker's mark, and it has no wall.
   */
  const drawnBeside =
    !isSculpture && Boolean(heightCm) && !viewNames.includes('Beside her');
  /*
   * Whether the view on the stage is the drawn one -- the extra view after the photographs, or
   * a photograph the gallery has itself named "Beside her".
   */
  const besideHer =
    drawnBeside && current === images.length
      ? true
      : viewNames[current] === 'Beside her';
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

  const details = detailRows(product.productType, {
    artist: artist.name,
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

  return (
    <div className="wrap">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/collections/all">Artworks</Link>
        {artist.name ? (
          <>
            <span>/</span>
            {artist.handle ? (
              <Link to={`/artists/${artist.handle}`}>{artist.name}</Link>
            ) : (
              <span style={{margin: 0}}>{artist.name}</span>
            )}
          </>
        ) : null}
      </nav>

      <div className="artwork">
        <div>
          <div className="artwork-stage">
            {besideHer ? (
              /*
               * "Beside her" is drawn, not photographed (brief 4.7): the work's own height puts
               * it against a 250 cm wall next to a girl 110 cm tall. It is the one view that is
               * right for every work the day it is listed, because nothing has to be shot for it.
               */
              <BesideHer
                image={images[0]?.url ?? null}
                heightCm={heightCm}
                aspectRatio={
                  images[0]?.width && images[0]?.height
                    ? images[0].width / images[0].height
                    : null
                }
              />
            ) : image ? (
              <button
                type="button"
                className="artwork-open"
                onClick={() => setLightbox(images[current] ? current : null)}
                aria-label="View full screen"
                disabled={!images[current]}
              >
                <Image
                  data={image}
                  alt={image.altText || product.title}
                  sizes="(min-width: 60em) 55vw, 100vw"
                  loading="eager"
                />
              </button>
            ) : (
              <span className="muted">Image to follow</span>
            )}
          </div>
          {images.length > 1 || drawnBeside ? (
            <div className="artwork-thumbs">
              {images.map((thumb, index) => (
                <button
                  key={thumb.id}
                  type="button"
                  aria-current={index === current}
                  /*
                   * Named, not numbered. "View image 3" tells somebody who cannot see the
                   * thumbnails nothing; "The back" tells them what they would be looking at.
                   */
                  aria-label={viewNames[index]}
                  onClick={() => setCurrent(index)}
                >
                  <Image
                    data={thumb}
                    alt=""
                    width={72}
                    height={72}
                    crop="center"
                  />
                  <span>{viewNames[index]}</span>
                </button>
              ))}
              {drawnBeside ? (
                <button
                  type="button"
                  className="thumb-drawn"
                  aria-current={current === images.length}
                  aria-label="Beside her"
                  onClick={() => setCurrent(images.length)}
                >
                  {/* No photograph to show, so the thumbnail is the drawing itself. */}
                  <span className="thumb-drawn-mark" aria-hidden="true">
                    <BesideHer
                      image={null}
                      heightCm={heightCm}
                      aspectRatio={null}
                    />
                  </span>
                  <span>Beside her</span>
                </button>
              ) : null}
            </div>
          ) : null}
          {heightCm && widthCm ? (
            <button
              type="button"
              className="link-arrow artwork-room-link"
              onClick={() => setRoom(true)}
            >
              View in a room
            </button>
          ) : null}
        </div>

        <div className="artwork-label">
          <h1>{product.title}</h1>
          {artist.name ? (
            <p className="artwork-artist">
              {artist.handle ? (
                <Link to={`/artists/${artist.handle}`}>{artist.name}</Link>
              ) : (
                artist.name
              )}
            </p>
          ) : null}
          <p className="artwork-place">
            {[mediums.join(', ') || product.productType, product.year?.value]
              .filter(Boolean)
              .join(', ')}
            {dimensions ? (
              <>
                <br />
                {dimensions}
              </>
            ) : null}
          </p>
          <hr className="gold-rule" />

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

          <div className="artwork-price">
            {buyable ? (
              <PriceBreakdown
                frame={frame}
                gstRate={gstRate}
                price={selectedVariant.price}
              />
            ) : (
              <span className={`art-card-state art-card-${state}`}>
                {state === 'available'
                  ? SALE_LABELS.price_on_request
                  : SALE_LABELS[state]}
              </span>
            )}
          </div>

          {/* Release 1 sells by enquiry only; Buy now and Add to cart return with Razorpay checkout. */}
          <div className="artwork-actions">
            <a className="btn btn-block" href={enquiry}>
              {state === 'sold'
                ? `Ask about similar works${artist.name ? ` by ${artist.name}` : ''}`
                : state === 'price_on_request'
                  ? 'Ask for the price'
                  : 'Enquire about this work'}
            </a>
            {/* An offer only makes sense on something that can still be bought: offering on a
                sold or not-for-sale work would be asking the gallery to say no. */}
            {state === 'available' || state === 'price_on_request' ? (
              <MakeAnOffer work={facts} email={enquiryEmail} />
            ) : null}
            <ShareButton title={product.title} url={canonicalUrl} />
          </div>

          <dl className="details">
            {/* detailRows has already dropped anything empty. */}
            {details.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>

          {product.artistNote?.value ? (
            <div className="artwork-note">
              <p className="eyebrow">From the artist</p>
              <blockquote>{product.artistNote.value}</blockquote>
            </div>
          ) : null}

          {product.descriptionHtml ? (
            <div
              className="prose"
              style={{marginTop: '2rem'}}
              dangerouslySetInnerHTML={{__html: product.descriptionHtml}}
            />
          ) : null}
        </div>
      </div>

      {moreByArtist.length > 0 ? (
        <section className="section" style={{paddingTop: 0}}>
          <div className="section-head">
            <h2>More by {artist.name}</h2>
            {artist.handle ? (
              <div className="artist-actions">
                {/* Follow belongs beside the artist's name, where someone has just decided
                    they like the work (brief 5.4). */}
                <FollowArtist handle={artist.handle} name={artist.name ?? ''} />
                <Link className="link-arrow" to={`/artists/${artist.handle}`}>
                  All their work
                </Link>
              </div>
            ) : null}
          </div>
          <ArtworkGrid products={moreByArtist} eager={0} />
        </section>
      ) : null}

      {fill.length > 0 ? (
        <section className="section" style={{paddingTop: 0}}>
          <div className="section-head">
            <h2>
              {moreByArtist.length
                ? 'More from the gallery'
                : 'You may also like'}
            </h2>
            <Link className="link-arrow" to="/collections/all">
              All artworks
            </Link>
          </div>
          <ArtworkGrid products={fill} eager={0} />
        </section>
      ) : null}

      <RecentlyViewed work={recent} />

      <Lightbox
        images={images}
        index={lightbox}
        title={product.title}
        onIndex={(index) => {
          setLightbox(index);
          setCurrent(index);
        }}
        onClose={closeLightbox}
      />
      {/*
       * AR, where the gallery has uploaded a 3D model of this work (brief 10). Renders nothing
       * when there is none, which today is every work, and the room view above stays as the
       * fallback the brief names for a device that cannot do AR.
       */}
      <SeeItOnYourWall
        model={firstModel ? {...firstModel, id: firstModel.id} : null}
        title={product.title}
        url={canonicalUrl}
        sculpture={isSculpture}
      />

      {heightCm && widthCm ? (
        <RoomView
          open={room}
          onClose={closeRoom}
          image={images[0] ?? null}
          title={product.title}
          heightCm={heightCm}
          widthCm={widthCm}
        />
      ) : null}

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
    </div>
  );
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
          }
        }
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
