import {parseEnv} from '~/lib/env.server';
import {isTradeCustomer, tradeAction, tradeCodes} from '~/lib/trade';

/**
 * Putting the trade discount on a signed-in trade customer's cart (brief 11.2).
 *
 * The decision of what to do lives in `~/lib/trade` and is tested there; this is the part that
 * has to talk to Shopify. It runs where the cart is read rather than on every page, because it
 * is a cart mutation and nothing else needs it.
 *
 * It is written to be safe to call when nothing is configured, nobody is signed in, or the
 * customer account API is unreachable: in each of those cases it does nothing at all, and the
 * cart is returned exactly as it came.
 */

const CUSTOMER_TAGS_QUERY = `#graphql
  query CustomerTags {
    customer {
      tags
    }
  }
` as const;

interface CartLike {
  discountCodes?: Array<{code: string; applicable?: boolean}> | null;
}

/**
 * Whether the signed-in customer carries PJK's trade tag.
 *
 * Signed out is not trade, and a failed lookup is not trade either: the worst this can do is
 * leave a trade partner at retail price, which they can raise with the gallery. Guessing the
 * other way would put a discount on a cart that checkout then refuses, with no explanation to
 * the person holding it.
 */
export async function signedInIsTrade(context: {
  customerAccount: {
    isLoggedIn(): Promise<boolean>;
    query(query: string, options?: unknown): Promise<{data?: unknown}>;
  };
}): Promise<boolean> {
  try {
    if (!(await context.customerAccount.isLoggedIn())) return false;
    const {data} = await context.customerAccount.query(CUSTOMER_TAGS_QUERY);
    const tags = (data as {customer?: {tags?: string[] | null}} | undefined)
      ?.customer?.tags;
    return isTradeCustomer(tags);
  } catch {
    return false;
  }
}

/**
 * Bring the cart's discount codes in line with who is signed in, and give the cart back.
 *
 * Taking the code off matters as much as putting it on. A trade partner signing out, or a shared
 * computer, must not leave the discount on somebody else's cart for checkout to refuse without
 * saying why.
 */
export async function withTradePricing<T extends CartLike | null>(
  context: {
    env: unknown;
    cart: {
      updateDiscountCodes(codes: string[]): Promise<{cart?: unknown} | unknown>;
      get(): Promise<T>;
    };
    customerAccount: Parameters<typeof signedInIsTrade>[0]['customerAccount'];
  },
  cart: T,
): Promise<T> {
  const code = parseEnv(context.env).PHULHAAR_TRADE_DISCOUNT_CODE;
  if (!code || !cart) return cart;

  const onCart = (cart.discountCodes ?? []).map((entry) => entry.code);
  const trade = await signedInIsTrade(context);
  const action = tradeAction({code, trade, onCart});
  if (action === 'none') return cart;

  try {
    await context.cart.updateDiscountCodes(tradeCodes({action, code, onCart}));
    return await context.cart.get();
  } catch {
    // A cart that could not be repriced is still a cart. Better the old total than no page.
    return cart;
  }
}
