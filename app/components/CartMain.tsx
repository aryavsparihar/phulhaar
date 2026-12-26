import {useOptimisticCart} from '@shopify/hydrogen';
import {Link} from 'react-router';
import type {CartApiQueryFragment} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';
import {CartLineItem} from '~/components/CartLineItem';
import {CartSummary} from '~/components/CartSummary';

export type CartLayout = 'page' | 'aside';

/** The works in the cart beside their total: the cart's own page, and the drawer. */
export function CartMain({
  layout,
  cart: originalCart,
}: {
  cart: CartApiQueryFragment | null;
  layout: CartLayout;
}) {
  // Shows a change at once, before the server has answered.
  const cart = useOptimisticCart(originalCart);
  const {close} = useAside();
  const lines = cart?.lines?.nodes ?? [];

  if (!lines.length) {
    return (
      <div className="cart-empty">
        <p className="disp">Your cart is empty</p>
        <Link className="btn" to="/collections/all" onClick={close}>
          Browse the gallery
        </Link>
      </div>
    );
  }

  return (
    <div className={`cart-main cart-${layout}`}>
      <div className="cart-lines">
        <ul className="plain" aria-label="Works in your cart">
          {lines.map((line) => (
            <CartLineItem key={line.id} line={line} layout={layout} />
          ))}
        </ul>
        <p className="acnote">
          Every work here is one of one, so it is not held for you until you
          pay. Works from different artists ship separately and may arrive on
          different days.
        </p>
      </div>
      <CartSummary cart={cart} />
    </div>
  );
}
