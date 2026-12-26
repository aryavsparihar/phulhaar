import {useOutletContext} from 'react-router';
import type {CustomerFragment} from 'customer-accountapi.generated';
import {AccountOverview} from '~/components/AccountPieces';

export default function Overview() {
  const {customer} = useOutletContext<{customer: CustomerFragment}>();
  return <AccountOverview customer={customer} />;
}
