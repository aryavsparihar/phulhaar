/**
 * Trade pricing (brief 11.2).
 *
 * A trade partner approved on pjk.co.in signs in here with the same email, and PJK tags that
 * Shopify customer "trade". Shopify Functions would be the tidy way to price for them, but those
 * need Plus, so instead there is one 10% discount code restricted at Shopify's end to a customer
 * segment of `customer_tags CONTAINS 'trade'`. The site puts that code on the cart for a signed-in
 * trade customer, so it is never typed and never shown.
 *
 * The restriction at Shopify's end is the part that actually protects the price: even if this
 * code put the discount on the wrong cart, checkout would refuse it, because the segment is
 * checked there against the signed-in customer and not here. What follows decides when to add it
 * and when to take it away, and is pure so that both can be tested without a store.
 */

/** The tag PJK sets on a Shopify customer with an approved trade account. */
export const TRADE_TAG = 'trade';

/** Tags come back in whatever case they were typed, and a stray space is not a different tag. */
export function isTradeCustomer(
  tags: ReadonlyArray<string> | null | undefined,
): boolean {
  return (tags ?? []).some((tag) => tag.trim().toLowerCase() === TRADE_TAG);
}

export type TradeAction = 'apply' | 'remove' | 'none';

/**
 * What the cart needs doing about trade pricing.
 *
 * `remove` matters as much as `apply`: a shared computer, or a trade partner signing out, must
 * not leave the discount sitting on somebody else's cart to be refused at checkout with no
 * explanation. Any other code a visitor typed is left alone -- this decides about one code.
 */
export function tradeAction({
  code,
  trade,
  onCart,
}: {
  /** The configured trade code. Nothing happens at all until the gallery sets one. */
  code: string | null | undefined;
  /** Whether the signed-in customer is a trade customer. Signed out is never trade. */
  trade: boolean;
  /** The discount codes already on the cart. */
  onCart: ReadonlyArray<string>;
}): TradeAction {
  if (!code) return 'none';
  const has = onCart.some(
    (applied) => applied.trim().toLowerCase() === code.trim().toLowerCase(),
  );
  if (trade && !has) return 'apply';
  if (!trade && has) return 'remove';
  return 'none';
}

/**
 * The codes the cart should carry after acting, keeping every other code the visitor added.
 *
 * Shopify's cartDiscountCodesUpdate replaces the whole list rather than adding to it, so the
 * answer has to be the full list and not just the one code that changed.
 */
export function tradeCodes({
  action,
  code,
  onCart,
}: {
  action: TradeAction;
  code: string | null | undefined;
  onCart: ReadonlyArray<string>;
}): string[] {
  const others = onCart.filter(
    (applied) =>
      !code || applied.trim().toLowerCase() !== code.trim().toLowerCase(),
  );
  return action === 'apply' && code ? [...others, code] : others;
}
