import type {CustomerAddressInput} from '@shopify/hydrogen/customer-account-api-types';
import type {
  AddressFragment,
  CustomerFragment,
} from 'customer-accountapi.generated';
import {useId} from 'react';
import {
  data,
  Form,
  Link,
  useActionData,
  useNavigation,
  useOutletContext,
} from 'react-router';
import type {Route} from './+types/account.addresses';
import {
  UPDATE_ADDRESS_MUTATION,
  DELETE_ADDRESS_MUTATION,
  CREATE_ADDRESS_MUTATION,
} from '~/graphql/customer-account/CustomerAddressMutations';

type ActionResponse = {
  addressId?: string | null;
  createdAddress?: AddressFragment;
  defaultAddress?: string | null;
  deletedAddress?: string | null;
  error: Record<AddressFragment['id'], string> | string | null;
  updatedAddress?: AddressFragment;
};

export const meta: Route.MetaFunction = () => {
  return [{title: 'Your addresses — Phulhaar Gallery'}];
};

export async function loader({context}: Route.LoaderArgs) {
  await context.customerAccount.handleAuthStatus();

  return {};
}

export async function action({request, context}: Route.ActionArgs) {
  const {customerAccount} = context;

  try {
    const form = await request.formData();

    const addressId = form.has('addressId')
      ? String(form.get('addressId'))
      : null;
    if (!addressId) {
      throw new Error('You must provide an address id.');
    }

    // this will ensure redirecting to login never happen for mutatation
    const isLoggedIn = await customerAccount.isLoggedIn();
    if (!isLoggedIn) {
      return data(
        {error: {[addressId]: 'Unauthorized'}},
        {
          status: 401,
        },
      );
    }

    const defaultAddress = form.has('defaultAddress')
      ? String(form.get('defaultAddress')) === 'on'
      : false;
    const address: CustomerAddressInput = {};
    const keys: (keyof CustomerAddressInput)[] = [
      'address1',
      'address2',
      'city',
      'company',
      'territoryCode',
      'firstName',
      'lastName',
      'phoneNumber',
      'zoneCode',
      'zip',
    ];

    for (const key of keys) {
      const value = form.get(key);
      if (typeof value === 'string') {
        address[key] = value;
      }
    }

    switch (request.method) {
      case 'POST': {
        // handle new address creation
        try {
          const {data, errors} = await customerAccount.mutate(
            CREATE_ADDRESS_MUTATION,
            {
              variables: {
                address,
                defaultAddress,
                language: customerAccount.i18n.language,
              },
            },
          );

          if (errors?.length) {
            throw new Error(errors[0].message);
          }

          if (data?.customerAddressCreate?.userErrors?.length) {
            throw new Error(data?.customerAddressCreate?.userErrors[0].message);
          }

          if (!data?.customerAddressCreate?.customerAddress) {
            throw new Error('Customer address create failed.');
          }

          return {
            error: null,
            createdAddress: data?.customerAddressCreate?.customerAddress,
            defaultAddress,
          };
        } catch (error: unknown) {
          if (error instanceof Error) {
            return data(
              {error: {[addressId]: error.message}},
              {
                status: 400,
              },
            );
          }
          return data(
            {error: {[addressId]: error}},
            {
              status: 400,
            },
          );
        }
      }

      case 'PUT': {
        // handle address updates
        try {
          const {data, errors} = await customerAccount.mutate(
            UPDATE_ADDRESS_MUTATION,
            {
              variables: {
                address,
                addressId: decodeURIComponent(addressId),
                defaultAddress,
                language: customerAccount.i18n.language,
              },
            },
          );

          if (errors?.length) {
            throw new Error(errors[0].message);
          }

          if (data?.customerAddressUpdate?.userErrors?.length) {
            throw new Error(data?.customerAddressUpdate?.userErrors[0].message);
          }

          if (!data?.customerAddressUpdate?.customerAddress) {
            throw new Error('Customer address update failed.');
          }

          return {
            error: null,
            updatedAddress: address,
            defaultAddress,
          };
        } catch (error: unknown) {
          if (error instanceof Error) {
            return data(
              {error: {[addressId]: error.message}},
              {
                status: 400,
              },
            );
          }
          return data(
            {error: {[addressId]: error}},
            {
              status: 400,
            },
          );
        }
      }

      case 'DELETE': {
        // handles address deletion
        try {
          const {data, errors} = await customerAccount.mutate(
            DELETE_ADDRESS_MUTATION,
            {
              variables: {
                addressId: decodeURIComponent(addressId),
                language: customerAccount.i18n.language,
              },
            },
          );

          if (errors?.length) {
            throw new Error(errors[0].message);
          }

          if (data?.customerAddressDelete?.userErrors?.length) {
            throw new Error(data?.customerAddressDelete?.userErrors[0].message);
          }

          if (!data?.customerAddressDelete?.deletedAddressId) {
            throw new Error('Customer address delete failed.');
          }

          return {error: null, deletedAddress: addressId};
        } catch (error: unknown) {
          if (error instanceof Error) {
            return data(
              {error: {[addressId]: error.message}},
              {
                status: 400,
              },
            );
          }
          return data(
            {error: {[addressId]: error}},
            {
              status: 400,
            },
          );
        }
      }

      default: {
        return data(
          {error: {[addressId]: 'Method not allowed'}},
          {
            status: 405,
          },
        );
      }
    }
  } catch (error: unknown) {
    if (error instanceof Error) {
      return data(
        {error: error.message},
        {
          status: 400,
        },
      );
    }
    return data(
      {error},
      {
        status: 400,
      },
    );
  }
}

export default function Addresses() {
  const {customer} = useOutletContext<{customer: CustomerFragment}>();
  const {defaultAddress, addresses} = customer;
  return (
    <>
      <Link className="cx" to="/account/profile">
        Details and addresses
      </Link>
      <h2 className="disp ac-h">Delivery addresses</h2>
      {addresses.nodes.map((address) => (
        <AddressForm
          key={address.id}
          addressId={address.id}
          address={address}
          isDefault={defaultAddress?.id === address.id}
        />
      ))}
      <AddressForm
        // A new blank form once the last one has been saved.
        key={`new-${addresses.nodes.length}`}
        addressId="NEW_ADDRESS_ID"
        address={{territoryCode: 'IN'}}
        isDefault={!addresses.nodes.length}
      />
    </>
  );
}

const FIELDS: Array<{
  name: Exclude<keyof CustomerAddressInput, 'territoryCode'>;
  label: string;
  auto: string;
  needed?: boolean;
  hint?: string;
  wide?: boolean;
}> = [
  {name: 'firstName', label: 'First name', auto: 'given-name', needed: true},
  {name: 'lastName', label: 'Last name', auto: 'family-name', needed: true},
  {
    name: 'address1',
    label: 'House and street',
    auto: 'address-line1',
    needed: true,
    wide: true,
  },
  {
    name: 'address2',
    label: 'Area or landmark',
    auto: 'address-line2',
    wide: true,
  },
  {name: 'city', label: 'City', auto: 'address-level2', needed: true},
  {
    name: 'zoneCode',
    label: 'State code',
    auto: 'address-level1',
    needed: true,
    hint: 'Two letters, such as JK',
  },
  {name: 'zip', label: 'PIN code', auto: 'postal-code', needed: true},
  {
    name: 'phoneNumber',
    label: 'Phone, for the courier',
    auto: 'tel',
    hint: '+919876543210',
  },
];

function AddressForm({
  addressId,
  address,
  isDefault,
}: {
  addressId: string;
  address: CustomerAddressInput;
  isDefault: boolean;
}) {
  const id = useId();
  const {state, formData, formMethod} = useNavigation();
  const result = useActionData<ActionResponse>();
  const problem =
    typeof result?.error === 'string'
      ? result.error
      : result?.error?.[addressId];
  const isNew = addressId === 'NEW_ADDRESS_ID';
  const busy = state !== 'idle' && formData?.get('addressId') === addressId;
  return (
    <Form className="ac-address-form acbox" id={addressId}>
      <h3 className="disp">
        {isNew
          ? 'Add an address'
          : [address.firstName, address.lastName].filter(Boolean).join(' ') ||
            'Address'}
        {!isNew && isDefault ? (
          <span className="acbadge is-done">Used first</span>
        ) : null}
      </h3>
      <input type="hidden" name="addressId" value={addressId} />
      <div className="hcrow">
        {FIELDS.map((field) => (
          <div key={field.name} className={field.wide ? 'acf ac-wide' : 'acf'}>
            <label className="rk" htmlFor={id + field.name}>
              {field.label}
              {field.needed ? ' *' : null}
            </label>
            <input
              id={id + field.name}
              name={field.name}
              className="field"
              autoComplete={field.auto}
              required={field.needed}
              placeholder={field.hint}
              maxLength={field.name === 'zoneCode' ? 3 : undefined}
              inputMode={field.name === 'phoneNumber' ? 'tel' : undefined}
              pattern={
                field.name === 'phoneNumber'
                  ? '\\+?[1-9][0-9]{3,14}'
                  : undefined
              }
              defaultValue={address[field.name] ?? ''}
            />
          </div>
        ))}
        <div className="acf">
          <label className="rk" htmlFor={`${id}country`}>
            Country code *
          </label>
          <input
            id={`${id}country`}
            name="territoryCode"
            className="field"
            autoComplete="country"
            required
            maxLength={2}
            defaultValue={address.territoryCode ?? 'IN'}
          />
        </div>
      </div>
      <label className="hcchk">
        <input
          type="checkbox"
          name="defaultAddress"
          defaultChecked={isDefault}
        />
        <span className="hcbox" aria-hidden="true" />
        <span>Use this address first</span>
      </label>
      {problem ? (
        <p className="werr" role="alert">
          {String(problem)}
        </p>
      ) : null}
      <div className="help-send">
        <button
          className="btn"
          type="submit"
          formMethod={isNew ? 'POST' : 'PUT'}
          disabled={busy}
        >
          {busy && formMethod !== 'DELETE' ? 'Saving' : 'Save'}
        </button>
        {isNew ? null : (
          <button
            className="cx"
            type="submit"
            formMethod="DELETE"
            formNoValidate
            disabled={busy}
          >
            {busy && formMethod === 'DELETE' ? 'Removing' : 'Remove'}
          </button>
        )}
      </div>
    </Form>
  );
}
