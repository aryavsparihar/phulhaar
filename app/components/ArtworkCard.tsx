import {useState} from 'react';
import {Link} from 'react-router';
import {Image, Money} from '@shopify/hydrogen';
import {SaveWork} from '~/components/SaveWork';
import {useUnit} from '~/components/Units';
import {
  artistOf,
  isNewlyStrung,
  mediumOf,
  numberOf,
  SALE_LABELS,
  saleStateOf,
  type ArtworkCardData,
} from '~/lib/catalogue';
import {isSculpture} from '~/lib/gallery-view';
import type {SavedWork} from '~/lib/garland-store';

/** A picture from the store, no wider than it will be shown. */
export function sized(url: string, width: number) {
  if (!url.includes('cdn.shopify.com')) return url;
  return `${url}${url.includes('?') ? '&' : '?'}width=${width}`;
}

/** What the garland remembers about a work, so it can be drawn without asking the store again. */
export function savedWorkOf(product: ArtworkCardData): SavedWork {
  const image = product.featuredImage;
  return {
    handle: product.handle,
    title: product.title,
    artist: artistOf(product).name ?? undefined,
    image: image ? sized(image.url, 600) : undefined,
    ratio:
      image?.width && image.height ? image.width / image.height : undefined,
  };
}

const stateOf = (product: ArtworkCardData) =>
  saleStateOf({
    availability: product.availability,
    availableForSale: product.availableForSale,
    price: product.priceRange.minVariantPrice.amount,
  });

/** A work's price, or what stands in for one: on request, reserved, sold. */
export function PriceOf({product}: {product: ArtworkCardData}) {
  const state = stateOf(product);
  return state === 'available' ? (
    <Money data={product.priceRange.minVariantPrice} withoutTrailingZeros />
  ) : (
    <span className={`mstate mstate-${state}`}>{SALE_LABELS[state]}</span>
  );
}

/** The same, as plain words, for a place that cannot hold an element. */
export function priceWords(product: ArtworkCardData): string {
  const state = stateOf(product);
  if (state !== 'available') return SALE_LABELS[state];
  const {amount, currencyCode} = product.priceRange.minVariantPrice;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: currencyCode,
    maximumFractionDigits: 0,
  }).format(Number(amount));
}

export function ArtworkCard({
  product,
  loading = 'lazy',
  full = false,
}: {
  product: ArtworkCardData;
  loading?: 'eager' | 'lazy';
  /** Home shows a few works and says more about each: its tradition, and a way to try it at home. */
  full?: boolean;
}) {
  const {size} = useUnit();
  const [near, setNear] = useState(false);
  const image = product.featuredImage;
  const artist = artistOf(product);
  const heightCm = numberOf(product.heightCm);
  const widthCm = numberOf(product.widthCm);
  const sculpture = isSculpture(product.productType ?? '');
  const kind = product.tradition ?? product.productType;
  const meta = [
    mediumOf(product),
    heightCm && widthCm
      ? size({
          heightCm,
          widthCm,
          // A canvas has a depth too, but only a sculpture is chosen by it.
          depthCm: sculpture ? numberOf(product.depthCm) : null,
        })
      : '',
  ].filter(Boolean);
  const to = `/products/${product.handle}`;

  return (
    <article className="mcard" onPointerEnter={() => setNear(true)}>
      <div
        className="mimg"
        style={{
          aspectRatio:
            image?.width && image.height
              ? `${image.width} / ${image.height}`
              : '4 / 5',
        }}
      >
        {image ? (
          <>
            <Image
              alt={
                image.altText ||
                `${product.title}${artist.name ? `, by ${artist.name}` : ''}`
              }
              data={image}
              loading={loading}
              sizes="(min-width: 75em) 22vw, (min-width: 48em) 30vw, 92vw"
            />
            {/* The close-up fades in under the pointer, and is only fetched once it is wanted. */}
            <span
              className="mzoom"
              aria-hidden="true"
              style={
                near
                  ? {
                      backgroundImage: `url("${sized(image.url, 1400)}")`,
                      backgroundSize: '340% 340%',
                      backgroundPosition: '42% 58%',
                    }
                  : undefined
              }
            />
            <span className="mzl" aria-hidden="true">
              Close-up
            </span>
          </>
        ) : (
          <span className="mnone">Image to follow</span>
        )}
        {isNewlyStrung(product.createdAt) ? (
          <span className="mtag new">Newly strung</span>
        ) : full && product.rarity?.value === 'original' ? (
          <span className="mtag">One of one</span>
        ) : null}
        {/* The title below is the link a keyboard and a screen reader use; this one is for a tap. */}
        <Link
          className="mlink"
          to={to}
          prefetch="intent"
          tabIndex={-1}
          aria-hidden="true"
        />
        <SaveWork work={savedWorkOf(product)} />
      </div>
      <div className="mwords">
        {full && kind ? <span className="mtrad">{kind}</span> : null}
        <Link className="mtitle ser" to={to} prefetch="intent">
          {product.title}
          {product.year?.value ? `, ${product.year.value}` : ''}
        </Link>
        {artist.name ? <span className="mby">{artist.name}</span> : null}
        {meta.length ? <span className="mmeta">{meta.join(' · ')}</span> : null}
        <span className="mfoot">
          <span className="mprice">
            <PriceOf product={product} />
          </span>
          {full && product.readyToHang?.value === 'true' ? (
            <span>Ready to hang</span>
          ) : null}
        </span>
        {full && image && heightCm && widthCm && !sculpture ? (
          <Link
            className="tryw"
            to={`/find?mode=wall&work=${product.handle}`}
            prefetch="intent"
          >
            <WallMark /> Try on your wall
          </Link>
        ) : null}
      </div>
    </article>
  );
}

function WallMark() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="5" y="7" width="14" height="11" rx="1" />
      <path d="M9 7l3-3 3 3M3 21h18" />
    </svg>
  );
}

export function ArtworkGrid({
  products,
  eager = 4,
  className = 'mas',
  full = false,
}: {
  products: ArtworkCardData[];
  eager?: number;
  /** `mas` hangs works at their own heights; `mrow` lines them up. */
  className?: 'mas' | 'mrow';
  full?: boolean;
}) {
  if (products.length === 0) {
    return (
      <div className="cband">
        <div className="cband-words">
          <h2 className="disp">No works here yet</h2>
          <p>
            New work is being hung. Look at everything in the gallery instead.
          </p>
        </div>
        <Link className="btn ghost" to="/collections/all">
          All artworks
        </Link>
      </div>
    );
  }
  return (
    <div className={className}>
      {products.map((product, index) => (
        <ArtworkCard
          key={product.id}
          product={product}
          loading={index < eager ? 'eager' : 'lazy'}
          full={full}
        />
      ))}
    </div>
  );
}
