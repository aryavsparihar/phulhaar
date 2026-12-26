import {getPaginationVariables, Pagination} from '@shopify/hydrogen';
import {useLoaderData} from 'react-router';
import type {OrderItemFragment} from 'customer-accountapi.generated';
import type {Route} from './+types/account.orders._index';
import {Nothing, OrderCard} from '~/components/AccountPieces';
import {CUSTOMER_ORDERS_QUERY} from '~/graphql/customer-account/CustomerOrdersQuery';

export const meta: Route.MetaFunction = () => [
  {title: 'Your orders — Phulhaar Gallery'},
];

export async function loader({request, context}: Route.LoaderArgs) {
  const {customerAccount} = context;
  const {data, errors} = await customerAccount.query(CUSTOMER_ORDERS_QUERY, {
    variables: {
      ...getPaginationVariables(request, {pageBy: 10}),
      language: customerAccount.i18n.language,
    },
  });
  if (errors?.length || !data?.customer) {
    throw new Error('Customer orders not found');
  }
  return {orders: data.customer.orders};
}

export default function Orders() {
  const {orders} = useLoaderData<typeof loader>();
  return (
    <>
      <h2 className="disp ac-h">Orders</h2>
      {orders.nodes.length ? (
        <Pagination<OrderItemFragment> connection={orders}>
          {({nodes, PreviousLink, NextLink}) => (
            <>
              <PreviousLink className="btn ghost">Newer orders</PreviousLink>
              {nodes.map((order) => (
                <OrderCard key={order.id} order={order} />
              ))}
              <NextLink className="btn ghost">Older orders</NextLink>
            </>
          )}
        </Pagination>
      ) : (
        <Nothing
          line="Works you buy appear here, each with its own tracking."
          to="/collections/all"
          action="Browse the gallery"
        />
      )}
    </>
  );
}
