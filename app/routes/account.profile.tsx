import type {CustomerFragment} from 'customer-accountapi.generated';
import type {CustomerUpdateInput} from '@shopify/hydrogen/customer-account-api-types';
import {EmailSwitch} from '~/components/AccountPieces';
import {
  CUSTOMER_UPDATE_MUTATION,
  EMAIL_SUBSCRIBE_MUTATION,
  EMAIL_UNSUBSCRIBE_MUTATION,
} from '~/graphql/customer-account/CustomerUpdateMutation';
import type {RootLoader} from '~/root';
import {useEffect, useState} from 'react';
import {
  data,
  Form,
  Link,
  redirect,
  useActionData,
  useNavigation,
  useOutletContext,
  useRouteLoaderData,
} from 'react-router';
import type {Route} from './+types/account.profile';

export const meta: Route.MetaFunction = () => {
  return [{title: 'Your details — Phulhaar Gallery'}];
};

export async function loader({context}: Route.LoaderArgs) {
  await context.customerAccount.handleAuthStatus();

  return {};
}

export async function action({request, context}: Route.ActionArgs) {
  const {customerAccount} = context;

  const form = await request.formData();

  const intent = form.get('intent');
  if (intent === 'mail-on' || intent === 'mail-off') {
    const {errors} = await customerAccount.mutate(
      intent === 'mail-on'
        ? EMAIL_SUBSCRIBE_MUTATION
        : EMAIL_UNSUBSCRIBE_MUTATION,
    );
    if (errors?.length) {
      return data(
        {error: 'That did not go through. Please try again.', customer: null},
        {status: 400},
      );
    }
    return redirect('/account/profile');
  }

  if (request.method !== 'PUT') {
    return data({error: 'Method not allowed', customer: null}, {status: 405});
  }

  try {
    const customer: CustomerUpdateInput = {};
    const validInputKeys = ['firstName', 'lastName'] as const;
    for (const [key, value] of form.entries()) {
      if (!validInputKeys.includes(key as any)) {
        continue;
      }
      if (typeof value === 'string' && value.length) {
        customer[key as (typeof validInputKeys)[number]] = value;
      }
    }

    const {data, errors} = await customerAccount.mutate(
      CUSTOMER_UPDATE_MUTATION,
      {
        variables: {
          customer,
          language: customerAccount.i18n.language,
        },
      },
    );

    if (errors?.length) {
      throw new Error(errors[0].message);
    }

    if (data?.customerUpdate?.userErrors?.length) {
      throw new Error(data.customerUpdate.userErrors[0].message);
    }

    if (!data?.customerUpdate?.customer) {
      throw new Error('Customer profile update failed.');
    }

    return {
      error: null,
      customer: data?.customerUpdate?.customer,
    };
  } catch (error: any) {
    return data(
      {error: error.message, customer: null},
      {
        status: 400,
      },
    );
  }
}

export default function AccountProfile() {
  const {customer} = useOutletContext<{customer: CustomerFragment}>();
  const {state} = useNavigation();
  const result = useActionData<typeof action>();
  const gallery =
    useRouteLoaderData<RootLoader>('root')?.enquiryEmail ?? 'hello@pjk.co.in';
  const [editing, setEditing] = useState(false);
  const saved = Boolean(result && 'customer' in result && result.customer);
  // Close the name once it has been saved.
  useEffect(() => {
    if (saved) setEditing(false);
  }, [saved, result]);

  const email = customer.emailAddress?.emailAddress ?? '';
  const name = [customer.firstName, customer.lastName]
    .filter(Boolean)
    .join(' ');
  const address = customer.defaultAddress;
  const ask = (subject: string, line: string) =>
    `mailto:${gallery}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`Hello,\n\n${line}\n\nMy account is under ${email}.\n`)}`;

  return (
    <div className="ac-details">
      <h2 className="disp ac-h">Details and addresses</h2>
      {result?.error ? (
        <p className="werr" role="alert">
          {result.error}
        </p>
      ) : null}
      <div className="acrow">
        {editing ? (
          <Form method="PUT" className="ac-name">
            <div className="acf">
              <label className="rk" htmlFor="firstName">
                First name
              </label>
              <input
                id="firstName"
                name="firstName"
                className="field"
                autoComplete="given-name"
                defaultValue={customer.firstName ?? ''}
              />
            </div>
            <div className="acf">
              <label className="rk" htmlFor="lastName">
                Last name
              </label>
              <input
                id="lastName"
                name="lastName"
                className="field"
                autoComplete="family-name"
                defaultValue={customer.lastName ?? ''}
              />
            </div>
            <button type="submit" className="btn" disabled={state !== 'idle'}>
              Save
            </button>
            <button
              type="button"
              className="cx"
              onClick={() => setEditing(false)}
            >
              Cancel
            </button>
          </Form>
        ) : (
          <>
            <Detail label="Name">{name || 'Not given yet'}</Detail>
            <button
              type="button"
              className="cx"
              onClick={() => setEditing(true)}
            >
              Edit<span className="visually-hidden"> your name</span>
            </button>
          </>
        )}
      </div>
      <div className="acrow">
        <Detail label="Email">{email}</Detail>
        <span className="acnote">Used to sign in</span>
      </div>
      <div className="acrow">
        <Detail label="Phone, for the courier">
          {address?.phoneNumber || 'Not given yet'}
        </Detail>
        <Link className="cx" to="/account/addresses">
          Edit<span className="visually-hidden"> your phone number</span>
        </Link>
      </div>
      <div className="acrow">
        <Detail label="Delivery address">
          {address?.formatted?.length
            ? address.formatted.map((line, index) => (
                // eslint-disable-next-line react/no-array-index-key
                <span key={index} className="ac-address">
                  {line}
                </span>
              ))
            : 'Not given yet'}
        </Detail>
        <Link className="cx" to="/account/addresses">
          {address ? 'Edit or add another' : 'Add one'}
        </Link>
      </div>
      <div className="acrow">
        <Detail label="Emails from Phulhaar">
          New works, garlands and studio visits
        </Detail>
        <EmailSwitch
          on={customer.emailAddress?.marketingState === 'SUBSCRIBED'}
        />
      </div>
      <div className="acrow">
        <Detail label="Your data">
          Ask for a copy of what we hold about you, or close your account.
        </Detail>
        <span className="ac-asks">
          <a
            className="cx"
            href={ask(
              'Request my data',
              'Please send me a copy of what you hold about me.',
            )}
          >
            Request my data
          </a>
          <a
            className="cx"
            href={ask(
              'Close my account',
              'Please close my account and delete my details.',
            )}
          >
            Close account
          </a>
        </span>
      </div>
    </div>
  );
}

function Detail({label, children}: {label: string; children: React.ReactNode}) {
  return (
    <div className="ac-detail">
      <span className="rk">{label}</span>
      <span>{children}</span>
    </div>
  );
}
