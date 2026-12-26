import {CartForm, Money, type OptimisticCartLine} from '@shopify/hydrogen';
import {Link} from 'react-router';
import type {CartApiQueryFragment} from 'storefrontapi.generated';
import {savedWorkOf, sized} from '~/components/ArtworkCard';
import {useAside} from '~/components/Aside';
import type {CartLayout} from '~/components/CartMain';
import {useUnit} from '~/components/Units';
import {
  mediumOf,
  numberOf,
  artistOf,
  type ArtworkCardData,
} from '~/lib/catalogue';
import {
  readGarland,
  toggleSaved,
  writeGarland,
  type SavedWork,
} from '~/lib/garland-store';

export type CartLine = OptimisticCartLine<CartApiQueryFragment>;

/** One work in the cart. There is no quantity to choose: every work is one of one. */
export function CartLineItem({
  line,
  layout,
}: {
  line: CartLine;
  layout: CartLayout;
}) {
  const {size} = useUnit();
  const {close} = useAside();
  const {product, image} = line.merchandise;
  // A line just added knows only its title until the server answers with the rest.
  const work = product as unknown as Partial<ArtworkCardData> & {
    title: string;
    handle: string;
    city?: {value: string} | null;
  };
  const known = work.priceRange ? (work as ArtworkCardData) : null;
  const heightCm = numberOf(work.heightCm);
  const widthCm = numberOf(work.widthCm);
  const facts = [
    known ? mediumOf(known) : null,
    heightCm && widthCm ? size({heightCm, widthCm}) : null,
    work.rarity?.value === 'original' ? 'One of one' : null,
  ].filter(Boolean);
  const to = `/products/${work.handle}`;
  const picture = image ?? work.featuredImage;

  return (
    <li className="cline">
      {picture ? (
        <Link
          to={to}
          className="cimg"
          tabIndex={-1}
          aria-hidden="true"
          onClick={close}
        >
          <img src={sized(picture.url, 320)} alt="" loading="lazy" />
        </Link>
      ) : null}
      <div className="cline-words">
        <div className="cline-top">
          <Link to={to} className="ser" prefetch="intent" onClick={close}>
            {work.title}
          </Link>
          {line.cost?.totalAmount ? (
            <span className="cline-price">
              <Money data={line.cost.totalAmount} withoutTrailingZeros />
            </span>
          ) : null}
        </div>
        {known ? (
          <span className="cline-artist">{artistOf(known).name}</span>
        ) : null}
        {facts.length ? (
          <span className="cline-facts">{facts.join(' · ')}</span>
        ) : null}
        {work.city?.value && layout === 'page' ? (
          <span className="cline-ships">
            Ships from the artist’s studio in {work.city.value}, with its
            certificate
          </span>
        ) : null}
        <div className="cline-acts">
          <RemoveLine line={line}>Remove</RemoveLine>
          {known ? (
            <RemoveLine line={line} keep={savedWorkOf(known)}>
              Save for later
            </RemoveLine>
          ) : null}
        </div>
      </div>
    </li>
  );
}

/** Takes a work out of the cart, and strings it into the garland first where asked to keep it. */
function RemoveLine({
  line,
  keep,
  children,
}: {
  line: CartLine;
  keep?: SavedWork;
  children: string;
}) {
  return (
    <CartForm
      route="/cart"
      action={CartForm.ACTIONS.LinesRemove}
      inputs={{lineIds: [line.id]}}
    >
      <button
        type="submit"
        className="cx"
        disabled={Boolean(line.isOptimistic)}
        onClick={() => {
          if (!keep) return;
          const garland = readGarland(globalThis.localStorage);
          if (!garland.some((work) => work.handle === keep.handle)) {
            writeGarland(globalThis.localStorage, toggleSaved(garland, keep));
          }
        }}
      >
        {children}
        <span className="visually-hidden">
          : {line.merchandise.product.title}
        </span>
      </button>
    </CartForm>
  );
}
