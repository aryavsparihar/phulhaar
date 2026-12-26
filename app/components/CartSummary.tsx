import {CartForm, Money, type OptimisticCart} from '@shopify/hydrogen';
import {useId} from 'react';
import {useFetcher} from 'react-router';
import type {CartApiQueryFragment} from 'storefrontapi.generated';

/** What the cart comes to, a place for a gift code, and the way on to Shopify's checkout. */
export function CartSummary({
  cart,
}: {
  cart: OptimisticCart<CartApiQueryFragment | null>;
}) {
  const codeId = useId();
  const adding = useFetcher<{errors?: unknown[]; warnings?: unknown[]}>({
    key: 'gift-code',
  });
  const refused = Boolean(
    adding.state === 'idle' &&
    adding.data &&
    (adding.data.errors?.length || adding.data.warnings?.length),
  );
  const count = cart?.totalQuantity ?? 0;
  const discounts = (cart?.discountCodes ?? []).filter(
    (code) => code.applicable,
  );
  const cards = cart?.appliedGiftCards ?? [];

  return (
    <aside className="csum" aria-label="Order summary">
      <h2 className="disp">Summary</h2>
      <div className="csr">
        <span>
          Subtotal, {count} {count === 1 ? 'work' : 'works'}
        </span>
        <b>
          {cart?.cost?.subtotalAmount ? (
            <Money data={cart.cost.subtotalAmount} withoutTrailingZeros />
          ) : null}
        </b>
      </div>
      {discounts.map(({code}) => (
        <div key={code} className="csr">
          <span>Code applied</span>
          <b>{code}</b>
        </div>
      ))}
      {cards.map((card) => (
        <div key={card.id} className="csr">
          <span>
            Gift code ending {card.lastCharacters}
            <CartForm
              route="/cart"
              action={CartForm.ACTIONS.GiftCardCodesRemove}
              inputs={{giftCardCodes: [card.id]}}
            >
              <button type="submit" className="cx">
                remove
                <span className="visually-hidden">
                  {' '}
                  gift code ending {card.lastCharacters}
                </span>
              </button>
            </CartForm>
          </span>
          <b className="csr-off">
            −<Money as="span" data={card.amountUsed} withoutTrailingZeros />
          </b>
        </div>
      ))}
      <div className="csr">
        <span>Delivery</span>
        <span>Worked out at checkout</span>
      </div>
      <div className="ctot">
        <span>Total</span>
        <span>
          {cart?.cost?.totalAmount ? (
            <Money data={cart.cost.totalAmount} withoutTrailingZeros />
          ) : null}
        </span>
      </div>
      <span className="csum-tax">Taxes are shown at checkout.</span>
      <div className="csum-code">
        <label className="rk" htmlFor={codeId}>
          Gift code
        </label>
        <CartForm
          fetcherKey="gift-code"
          route="/cart"
          action={CartForm.ACTIONS.GiftCardCodesAdd}
        >
          <div className="csum-field">
            <input
              id={codeId}
              name="giftCardCode"
              className="field"
              autoComplete="off"
              spellCheck={false}
              placeholder="Gift code"
              required
            />
            <button
              type="submit"
              className="btn ghost"
              disabled={adding.state !== 'idle'}
            >
              Apply
            </button>
          </div>
        </CartForm>
        {refused ? (
          <span className="werr" role="alert">
            That code does not look right.
          </span>
        ) : null}
      </div>
      {cart?.checkoutUrl ? (
        <a className="btn" href={cart.checkoutUrl}>
          Checkout
        </a>
      ) : null}
    </aside>
  );
}
