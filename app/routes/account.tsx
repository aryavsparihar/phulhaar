import {data as withHeaders, Outlet, useLoaderData} from 'react-router';
import type {Route} from './+types/account';
import {AccountShell, SignedOut} from '~/components/AccountPieces';
import {Crumbs} from '~/components/Crumbs';
import {CUSTOMER_DETAILS_QUERY} from '~/graphql/customer-account/CustomerDetailsQuery';
import {parseEnv} from '~/lib/env.server';

export const meta: Route.MetaFunction = () => [
  {title: 'My account — Phulhaar Gallery'},
  {name: 'robots', content: 'noindex'},
];

export function shouldRevalidate() {
  return true;
}

const PRIVATE = {
  headers: {'Cache-Control': 'no-cache, no-store, must-revalidate'},
};

/**
 * My account. Signed out, it is a page of its own that says what an account keeps before asking
 * for an email; Shopify then sends the code. The pages inside ask for a sign-in themselves, so a
 * link to an order still comes back to that order afterwards.
 */
export async function loader({context}: Route.LoaderArgs) {
  const {customerAccount, env} = context;
  const ready = Boolean(parseEnv(env).PUBLIC_CUSTOMER_ACCOUNT_API_CLIENT_ID);
  if (!(await customerAccount.isLoggedIn())) {
    return withHeaders({customer: null, ready}, PRIVATE);
  }
  const {data, errors} = await customerAccount.query(CUSTOMER_DETAILS_QUERY, {
    variables: {language: customerAccount.i18n.language},
  });
  if (errors?.length || !data?.customer) throw new Error('Customer not found');
  return withHeaders({customer: data.customer, ready}, PRIVATE);
}

export default function AccountLayout() {
  const {customer, ready} = useLoaderData<typeof loader>();
  return (
    <>
      <Crumbs here="My account" />
      <section>
        <div className="wrap sec ac-wrap">
          {customer ? (
            <AccountShell customer={customer}>
              <Outlet context={{customer}} />
            </AccountShell>
          ) : (
            <SignedOut ready={ready} />
          )}
        </div>
      </section>
    </>
  );
}
