import {useLoaderData, data, type HeadersFunction} from 'react-router';
import type {Route} from './+types/cart';
import type {CartQueryDataReturn} from '@shopify/hydrogen';
import {CartForm} from '@shopify/hydrogen';
import {CartMain} from '~/components/CartMain';
import {Crumbs} from '~/components/Crumbs';
import {Eyebrow} from '~/components/Ornaments';
import {withTradePricing} from '~/lib/trade.server';

export const meta: Route.MetaFunction = () => {
  return [{title: 'Cart — Phulhaar Gallery'}];
};

export const headers: HeadersFunction = ({actionHeaders}) => actionHeaders;

export async function action({request, context}: Route.ActionArgs) {
  const {cart} = context;

  const formData = await request.formData();

  const {action, inputs} = CartForm.getFormInput(formData);

  if (!action) {
    throw new Error('No action provided');
  }

  let status = 200;
  let result: CartQueryDataReturn;

  switch (action) {
    case CartForm.ACTIONS.LinesAdd:
      result = await cart.addLines(inputs.lines);
      break;
    case CartForm.ACTIONS.LinesUpdate:
      result = await cart.updateLines(inputs.lines);
      break;
    case CartForm.ACTIONS.LinesRemove:
      result = await cart.removeLines(inputs.lineIds);
      break;
    case CartForm.ACTIONS.DiscountCodesUpdate: {
      const formDiscountCode = inputs.discountCode;

      // User inputted discount code
      const discountCodes = (
        formDiscountCode ? [formDiscountCode] : []
      ) as string[];

      // Combine discount codes already applied on cart
      discountCodes.push(...inputs.discountCodes);

      result = await cart.updateDiscountCodes(discountCodes);
      break;
    }
    case CartForm.ACTIONS.GiftCardCodesAdd: {
      const formGiftCardCode = inputs.giftCardCode;

      const giftCardCodes = (
        formGiftCardCode ? [formGiftCardCode] : []
      ) as string[];

      result = await cart.addGiftCardCodes(giftCardCodes);
      break;
    }
    case CartForm.ACTIONS.GiftCardCodesRemove: {
      const appliedGiftCardIds = inputs.giftCardCodes as string[];
      result = await cart.removeGiftCardCodes(appliedGiftCardIds);
      break;
    }
    case CartForm.ACTIONS.BuyerIdentityUpdate: {
      result = await cart.updateBuyerIdentity({
        ...inputs.buyerIdentity,
      });
      break;
    }
    default:
      throw new Error(`${action} cart action is not defined`);
  }

  const cartId = result?.cart?.id;
  const headers = cartId ? cart.setCartId(result.cart.id) : new Headers();
  const {cart: cartResult, errors, warnings} = result;

  // "Buy now" asks for `__checkout`: straight on to Shopify's checkout (where Razorpay takes the
  // payment) once the line is in. Anything else must be a path on this site, so the cart cannot
  // be used to bounce a visitor to somebody else's page.
  const redirectTo = formData.get('redirectTo') ?? null;
  if (redirectTo === '__checkout' && cartResult?.checkoutUrl) {
    status = 303;
    headers.set('Location', cartResult.checkoutUrl);
  } else if (
    typeof redirectTo === 'string' &&
    redirectTo.startsWith('/') &&
    !redirectTo.startsWith('//')
  ) {
    status = 303;
    headers.set('Location', redirectTo);
  }

  return data(
    {
      cart: cartResult,
      errors,
      warnings,
      analytics: {
        cartId,
      },
    },
    {status, headers},
  );
}

export async function loader({context}: Route.LoaderArgs) {
  const {cart} = context;
  /*
   * Trade pricing is settled here rather than on every page, because it is a cart mutation and
   * this is where the cart is read (brief 11.2). It does nothing when no code is configured, or
   * when the person looking is not a signed-in trade customer.
   */
  return await withTradePricing(context, await cart.get());
}

export default function Cart() {
  const cart = useLoaderData<typeof loader>();

  return (
    <>
      <Crumbs here="Cart" />
      <section>
        <div className="wrap sec cart-view">
          <div>
            <Eyebrow>Cart</Eyebrow>
            <h1 className="disp h2">Your cart</h1>
          </div>
          <CartMain layout="page" cart={cart} />
        </div>
      </section>
    </>
  );
}
