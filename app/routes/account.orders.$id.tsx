import {Money} from '@shopify/hydrogen';
import {Link, redirect, useLoaderData} from 'react-router';
import type {Route} from './+types/account.orders.$id';
import {OrderCard} from '~/components/AccountPieces';
import {CUSTOMER_ORDER_QUERY} from '~/graphql/customer-account/CustomerOrderQuery';

export const meta: Route.MetaFunction = ({data}) => [
  {title: `Order ${data?.order.name ?? ''} — Phulhaar Gallery`},
];

export async function loader({params, context}: Route.LoaderArgs) {
  const {customerAccount} = context;
  if (!params.id) return redirect('/account/orders');
  let orderId: string;
  try {
    orderId = atob(params.id);
  } catch {
    throw new Response('Order not found', {status: 404});
  }
  const {data} = await customerAccount.query(CUSTOMER_ORDER_QUERY, {
    variables: {orderId, language: customerAccount.i18n.language},
  });
  if (!data?.order) throw new Response('Order not found', {status: 404});
  return {order: data.order};
}

export default function OrderPage() {
  const {order} = useLoaderData<typeof loader>();
  const address = order.shippingAddress?.formatted;
  const sums = [
    ['Subtotal', order.subtotal],
    ['Delivery', order.totalShipping],
    ['Tax', order.totalTax],
  ] as const;
  return (
    <>
      <Link className="cx" to="/account/orders">
        All orders
      </Link>
      <OrderCard order={order} linked={false} />
      <div className="ac-order-foot">
        {address?.length ? (
          <div>
            <h3 className="rk">Delivery address</h3>
            <address>
              {address.map((line, index) => (
                // eslint-disable-next-line react/no-array-index-key
                <span key={index}>{line}</span>
              ))}
            </address>
          </div>
        ) : null}
        <div className="csum">
          {sums.map(([label, money]) =>
            money ? (
              <div key={label} className="csr">
                <span>{label}</span>
                <b>
                  <Money data={money} withoutTrailingZeros />
                </b>
              </div>
            ) : null,
          )}
          <div className="ctot">
            <span>Total</span>
            <Money as="span" data={order.totalPrice} withoutTrailingZeros />
          </div>
          <a className="btn ghost" href={order.statusPageUrl}>
            Receipt and status
          </a>
        </div>
      </div>
    </>
  );
}
