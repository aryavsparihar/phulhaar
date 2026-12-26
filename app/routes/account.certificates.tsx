import {useOutletContext} from 'react-router';
import type {CustomerFragment} from 'customer-accountapi.generated';
import type {Route} from './+types/account.certificates';
import {WorksOwned} from '~/components/AccountPieces';

export async function loader({context}: Route.LoaderArgs) {
  await context.customerAccount.handleAuthStatus();
  return null;
}

export default function Certificates() {
  const {customer} = useOutletContext<{customer: CustomerFragment}>();
  return <WorksOwned orders={customer.orders.nodes} />;
}
