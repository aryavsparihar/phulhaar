/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable eslint-comments/no-unlimited-disable */
/* eslint-disable */
import type * as CustomerAccountAPI from '@shopify/hydrogen/customer-account-api-types';

export type CustomerAddressUpdateMutationVariables = CustomerAccountAPI.Exact<{
  address: CustomerAccountAPI.CustomerAddressInput;
  addressId: CustomerAccountAPI.Scalars['ID']['input'];
  defaultAddress?: CustomerAccountAPI.InputMaybe<
    CustomerAccountAPI.Scalars['Boolean']['input']
  >;
  language?: CustomerAccountAPI.InputMaybe<CustomerAccountAPI.LanguageCode>;
}>;

export type CustomerAddressUpdateMutation = {
  customerAddressUpdate?: CustomerAccountAPI.Maybe<{
    customerAddress?: CustomerAccountAPI.Maybe<
      Pick<CustomerAccountAPI.CustomerAddress, 'id'>
    >;
    userErrors: Array<
      Pick<
        CustomerAccountAPI.UserErrorsCustomerAddressUserErrors,
        'code' | 'field' | 'message'
      >
    >;
  }>;
};

export type CustomerAddressDeleteMutationVariables = CustomerAccountAPI.Exact<{
  addressId: CustomerAccountAPI.Scalars['ID']['input'];
  language?: CustomerAccountAPI.InputMaybe<CustomerAccountAPI.LanguageCode>;
}>;

export type CustomerAddressDeleteMutation = {
  customerAddressDelete?: CustomerAccountAPI.Maybe<
    Pick<
      CustomerAccountAPI.CustomerAddressDeletePayload,
      'deletedAddressId'
    > & {
      userErrors: Array<
        Pick<
          CustomerAccountAPI.UserErrorsCustomerAddressUserErrors,
          'code' | 'field' | 'message'
        >
      >;
    }
  >;
};

export type CustomerAddressCreateMutationVariables = CustomerAccountAPI.Exact<{
  address: CustomerAccountAPI.CustomerAddressInput;
  defaultAddress?: CustomerAccountAPI.InputMaybe<
    CustomerAccountAPI.Scalars['Boolean']['input']
  >;
  language?: CustomerAccountAPI.InputMaybe<CustomerAccountAPI.LanguageCode>;
}>;

export type CustomerAddressCreateMutation = {
  customerAddressCreate?: CustomerAccountAPI.Maybe<{
    customerAddress?: CustomerAccountAPI.Maybe<
      Pick<CustomerAccountAPI.CustomerAddress, 'id'>
    >;
    userErrors: Array<
      Pick<
        CustomerAccountAPI.UserErrorsCustomerAddressUserErrors,
        'code' | 'field' | 'message'
      >
    >;
  }>;
};

export type CustomerFragment = Pick<
  CustomerAccountAPI.Customer,
  'id' | 'firstName' | 'lastName'
> & {
  emailAddress?: CustomerAccountAPI.Maybe<
    Pick<
      CustomerAccountAPI.CustomerEmailAddress,
      'emailAddress' | 'marketingState'
    >
  >;
  defaultAddress?: CustomerAccountAPI.Maybe<
    Pick<
      CustomerAccountAPI.CustomerAddress,
      | 'id'
      | 'formatted'
      | 'firstName'
      | 'lastName'
      | 'company'
      | 'address1'
      | 'address2'
      | 'territoryCode'
      | 'zoneCode'
      | 'city'
      | 'zip'
      | 'phoneNumber'
    >
  >;
  addresses: {
    nodes: Array<
      Pick<
        CustomerAccountAPI.CustomerAddress,
        | 'id'
        | 'formatted'
        | 'firstName'
        | 'lastName'
        | 'company'
        | 'address1'
        | 'address2'
        | 'territoryCode'
        | 'zoneCode'
        | 'city'
        | 'zip'
        | 'phoneNumber'
      >
    >;
  };
  orders: {
    nodes: Array<
      Pick<
        CustomerAccountAPI.Order,
        | 'id'
        | 'name'
        | 'number'
        | 'processedAt'
        | 'cancelledAt'
        | 'statusPageUrl'
      > & {
        totalPrice: Pick<CustomerAccountAPI.MoneyV2, 'amount' | 'currencyCode'>;
        lineItems: {
          nodes: Array<
            Pick<
              CustomerAccountAPI.LineItem,
              'id' | 'title' | 'vendor' | 'sku'
            > & {
              image?: CustomerAccountAPI.Maybe<
                Pick<CustomerAccountAPI.Image, 'url' | 'width' | 'height'>
              >;
            }
          >;
        };
        fulfillments: {
          nodes: Array<
            Pick<
              CustomerAccountAPI.Fulfillment,
              'latestShipmentStatus' | 'estimatedDeliveryAt'
            > & {
              trackingInformation: Array<
                Pick<
                  CustomerAccountAPI.TrackingInformation,
                  'company' | 'number' | 'url'
                >
              >;
              fulfillmentLineItems: {
                nodes: Array<{
                  lineItem: Pick<CustomerAccountAPI.LineItem, 'id'>;
                }>;
              };
            }
          >;
        };
      }
    >;
  };
};

export type AddressFragment = Pick<
  CustomerAccountAPI.CustomerAddress,
  | 'id'
  | 'formatted'
  | 'firstName'
  | 'lastName'
  | 'company'
  | 'address1'
  | 'address2'
  | 'territoryCode'
  | 'zoneCode'
  | 'city'
  | 'zip'
  | 'phoneNumber'
>;

export type CustomerDetailsQueryVariables = CustomerAccountAPI.Exact<{
  language?: CustomerAccountAPI.InputMaybe<CustomerAccountAPI.LanguageCode>;
}>;

export type CustomerDetailsQuery = {
  customer: Pick<
    CustomerAccountAPI.Customer,
    'id' | 'firstName' | 'lastName'
  > & {
    emailAddress?: CustomerAccountAPI.Maybe<
      Pick<
        CustomerAccountAPI.CustomerEmailAddress,
        'emailAddress' | 'marketingState'
      >
    >;
    defaultAddress?: CustomerAccountAPI.Maybe<
      Pick<
        CustomerAccountAPI.CustomerAddress,
        | 'id'
        | 'formatted'
        | 'firstName'
        | 'lastName'
        | 'company'
        | 'address1'
        | 'address2'
        | 'territoryCode'
        | 'zoneCode'
        | 'city'
        | 'zip'
        | 'phoneNumber'
      >
    >;
    addresses: {
      nodes: Array<
        Pick<
          CustomerAccountAPI.CustomerAddress,
          | 'id'
          | 'formatted'
          | 'firstName'
          | 'lastName'
          | 'company'
          | 'address1'
          | 'address2'
          | 'territoryCode'
          | 'zoneCode'
          | 'city'
          | 'zip'
          | 'phoneNumber'
        >
      >;
    };
    orders: {
      nodes: Array<
        Pick<
          CustomerAccountAPI.Order,
          | 'id'
          | 'name'
          | 'number'
          | 'processedAt'
          | 'cancelledAt'
          | 'statusPageUrl'
        > & {
          totalPrice: Pick<
            CustomerAccountAPI.MoneyV2,
            'amount' | 'currencyCode'
          >;
          lineItems: {
            nodes: Array<
              Pick<
                CustomerAccountAPI.LineItem,
                'id' | 'title' | 'vendor' | 'sku'
              > & {
                image?: CustomerAccountAPI.Maybe<
                  Pick<CustomerAccountAPI.Image, 'url' | 'width' | 'height'>
                >;
              }
            >;
          };
          fulfillments: {
            nodes: Array<
              Pick<
                CustomerAccountAPI.Fulfillment,
                'latestShipmentStatus' | 'estimatedDeliveryAt'
              > & {
                trackingInformation: Array<
                  Pick<
                    CustomerAccountAPI.TrackingInformation,
                    'company' | 'number' | 'url'
                  >
                >;
                fulfillmentLineItems: {
                  nodes: Array<{
                    lineItem: Pick<CustomerAccountAPI.LineItem, 'id'>;
                  }>;
                };
              }
            >;
          };
        }
      >;
    };
  };
};

export type OrderQueryVariables = CustomerAccountAPI.Exact<{
  orderId: CustomerAccountAPI.Scalars['ID']['input'];
  language?: CustomerAccountAPI.InputMaybe<CustomerAccountAPI.LanguageCode>;
}>;

export type OrderQuery = {
  order?: CustomerAccountAPI.Maybe<
    Pick<
      CustomerAccountAPI.Order,
      'id' | 'name' | 'number' | 'processedAt' | 'cancelledAt' | 'statusPageUrl'
    > & {
      subtotal?: CustomerAccountAPI.Maybe<
        Pick<CustomerAccountAPI.MoneyV2, 'amount' | 'currencyCode'>
      >;
      totalTax?: CustomerAccountAPI.Maybe<
        Pick<CustomerAccountAPI.MoneyV2, 'amount' | 'currencyCode'>
      >;
      totalShipping: Pick<
        CustomerAccountAPI.MoneyV2,
        'amount' | 'currencyCode'
      >;
      shippingAddress?: CustomerAccountAPI.Maybe<
        Pick<CustomerAccountAPI.CustomerAddress, 'formatted'>
      >;
      totalPrice: Pick<CustomerAccountAPI.MoneyV2, 'amount' | 'currencyCode'>;
      lineItems: {
        nodes: Array<
          Pick<
            CustomerAccountAPI.LineItem,
            'id' | 'title' | 'vendor' | 'sku'
          > & {
            image?: CustomerAccountAPI.Maybe<
              Pick<CustomerAccountAPI.Image, 'url' | 'width' | 'height'>
            >;
          }
        >;
      };
      fulfillments: {
        nodes: Array<
          Pick<
            CustomerAccountAPI.Fulfillment,
            'latestShipmentStatus' | 'estimatedDeliveryAt'
          > & {
            trackingInformation: Array<
              Pick<
                CustomerAccountAPI.TrackingInformation,
                'company' | 'number' | 'url'
              >
            >;
            fulfillmentLineItems: {
              nodes: Array<{lineItem: Pick<CustomerAccountAPI.LineItem, 'id'>}>;
            };
          }
        >;
      };
    }
  >;
};

export type OrderItemFragment = Pick<
  CustomerAccountAPI.Order,
  'id' | 'name' | 'number' | 'processedAt' | 'cancelledAt' | 'statusPageUrl'
> & {
  totalPrice: Pick<CustomerAccountAPI.MoneyV2, 'amount' | 'currencyCode'>;
  lineItems: {
    nodes: Array<
      Pick<CustomerAccountAPI.LineItem, 'id' | 'title' | 'vendor' | 'sku'> & {
        image?: CustomerAccountAPI.Maybe<
          Pick<CustomerAccountAPI.Image, 'url' | 'width' | 'height'>
        >;
      }
    >;
  };
  fulfillments: {
    nodes: Array<
      Pick<
        CustomerAccountAPI.Fulfillment,
        'latestShipmentStatus' | 'estimatedDeliveryAt'
      > & {
        trackingInformation: Array<
          Pick<
            CustomerAccountAPI.TrackingInformation,
            'company' | 'number' | 'url'
          >
        >;
        fulfillmentLineItems: {
          nodes: Array<{lineItem: Pick<CustomerAccountAPI.LineItem, 'id'>}>;
        };
      }
    >;
  };
};

export type CustomerOrdersFragment = {
  orders: {
    nodes: Array<
      Pick<
        CustomerAccountAPI.Order,
        | 'id'
        | 'name'
        | 'number'
        | 'processedAt'
        | 'cancelledAt'
        | 'statusPageUrl'
      > & {
        totalPrice: Pick<CustomerAccountAPI.MoneyV2, 'amount' | 'currencyCode'>;
        lineItems: {
          nodes: Array<
            Pick<
              CustomerAccountAPI.LineItem,
              'id' | 'title' | 'vendor' | 'sku'
            > & {
              image?: CustomerAccountAPI.Maybe<
                Pick<CustomerAccountAPI.Image, 'url' | 'width' | 'height'>
              >;
            }
          >;
        };
        fulfillments: {
          nodes: Array<
            Pick<
              CustomerAccountAPI.Fulfillment,
              'latestShipmentStatus' | 'estimatedDeliveryAt'
            > & {
              trackingInformation: Array<
                Pick<
                  CustomerAccountAPI.TrackingInformation,
                  'company' | 'number' | 'url'
                >
              >;
              fulfillmentLineItems: {
                nodes: Array<{
                  lineItem: Pick<CustomerAccountAPI.LineItem, 'id'>;
                }>;
              };
            }
          >;
        };
      }
    >;
    pageInfo: Pick<
      CustomerAccountAPI.PageInfo,
      'hasPreviousPage' | 'hasNextPage' | 'endCursor' | 'startCursor'
    >;
  };
};

export type CustomerOrdersQueryVariables = CustomerAccountAPI.Exact<{
  endCursor?: CustomerAccountAPI.InputMaybe<
    CustomerAccountAPI.Scalars['String']['input']
  >;
  first?: CustomerAccountAPI.InputMaybe<
    CustomerAccountAPI.Scalars['Int']['input']
  >;
  last?: CustomerAccountAPI.InputMaybe<
    CustomerAccountAPI.Scalars['Int']['input']
  >;
  startCursor?: CustomerAccountAPI.InputMaybe<
    CustomerAccountAPI.Scalars['String']['input']
  >;
  language?: CustomerAccountAPI.InputMaybe<CustomerAccountAPI.LanguageCode>;
}>;

export type CustomerOrdersQuery = {
  customer: {
    orders: {
      nodes: Array<
        Pick<
          CustomerAccountAPI.Order,
          | 'id'
          | 'name'
          | 'number'
          | 'processedAt'
          | 'cancelledAt'
          | 'statusPageUrl'
        > & {
          totalPrice: Pick<
            CustomerAccountAPI.MoneyV2,
            'amount' | 'currencyCode'
          >;
          lineItems: {
            nodes: Array<
              Pick<
                CustomerAccountAPI.LineItem,
                'id' | 'title' | 'vendor' | 'sku'
              > & {
                image?: CustomerAccountAPI.Maybe<
                  Pick<CustomerAccountAPI.Image, 'url' | 'width' | 'height'>
                >;
              }
            >;
          };
          fulfillments: {
            nodes: Array<
              Pick<
                CustomerAccountAPI.Fulfillment,
                'latestShipmentStatus' | 'estimatedDeliveryAt'
              > & {
                trackingInformation: Array<
                  Pick<
                    CustomerAccountAPI.TrackingInformation,
                    'company' | 'number' | 'url'
                  >
                >;
                fulfillmentLineItems: {
                  nodes: Array<{
                    lineItem: Pick<CustomerAccountAPI.LineItem, 'id'>;
                  }>;
                };
              }
            >;
          };
        }
      >;
      pageInfo: Pick<
        CustomerAccountAPI.PageInfo,
        'hasPreviousPage' | 'hasNextPage' | 'endCursor' | 'startCursor'
      >;
    };
  };
};

export type CustomerTagsQueryVariables = CustomerAccountAPI.Exact<{
  [key: string]: never;
}>;

export type CustomerTagsQuery = {
  customer: Pick<CustomerAccountAPI.Customer, 'tags'>;
};

export type CustomerUpdateMutationVariables = CustomerAccountAPI.Exact<{
  customer: CustomerAccountAPI.CustomerUpdateInput;
  language?: CustomerAccountAPI.InputMaybe<CustomerAccountAPI.LanguageCode>;
}>;

export type CustomerUpdateMutation = {
  customerUpdate?: CustomerAccountAPI.Maybe<{
    customer?: CustomerAccountAPI.Maybe<
      Pick<CustomerAccountAPI.Customer, 'firstName' | 'lastName'> & {
        emailAddress?: CustomerAccountAPI.Maybe<
          Pick<CustomerAccountAPI.CustomerEmailAddress, 'emailAddress'>
        >;
        phoneNumber?: CustomerAccountAPI.Maybe<
          Pick<CustomerAccountAPI.CustomerPhoneNumber, 'phoneNumber'>
        >;
      }
    >;
    userErrors: Array<
      Pick<
        CustomerAccountAPI.UserErrorsCustomerUserErrors,
        'code' | 'field' | 'message'
      >
    >;
  }>;
};

export type CustomerEmailSubscribeMutationVariables = CustomerAccountAPI.Exact<{
  [key: string]: never;
}>;

export type CustomerEmailSubscribeMutation = {
  customerEmailMarketingSubscribe?: CustomerAccountAPI.Maybe<{
    emailAddress?: CustomerAccountAPI.Maybe<
      Pick<CustomerAccountAPI.CustomerEmailAddress, 'marketingState'>
    >;
    userErrors: Array<
      Pick<
        CustomerAccountAPI.UserErrorsCustomerEmailMarketingUserErrors,
        'message'
      >
    >;
  }>;
};

export type CustomerEmailUnsubscribeMutationVariables =
  CustomerAccountAPI.Exact<{[key: string]: never}>;

export type CustomerEmailUnsubscribeMutation = {
  customerEmailMarketingUnsubscribe?: CustomerAccountAPI.Maybe<{
    emailAddress?: CustomerAccountAPI.Maybe<
      Pick<CustomerAccountAPI.CustomerEmailAddress, 'marketingState'>
    >;
    userErrors: Array<
      Pick<
        CustomerAccountAPI.UserErrorsCustomerEmailMarketingUserErrors,
        'message'
      >
    >;
  }>;
};

interface GeneratedQueryTypes {
  '#graphql\n  query CustomerDetails($language: LanguageCode) @inContext(language: $language) {\n    customer {\n      ...Customer\n    }\n  }\n  #graphql\n  fragment Customer on Customer {\n    id\n    firstName\n    lastName\n    emailAddress {\n      emailAddress\n      marketingState\n    }\n    defaultAddress {\n      ...Address\n    }\n    addresses(first: 6) {\n      nodes {\n        ...Address\n      }\n    }\n    orders(first: 20, sortKey: PROCESSED_AT, reverse: true) {\n      nodes {\n        ...OrderItem\n      }\n    }\n  }\n  fragment Address on CustomerAddress {\n    id\n    formatted\n    firstName\n    lastName\n    company\n    address1\n    address2\n    territoryCode\n    zoneCode\n    city\n    zip\n    phoneNumber\n  }\n  #graphql\n  fragment OrderItem on Order {\n    id\n    name\n    number\n    processedAt\n    cancelledAt\n    statusPageUrl\n    totalPrice {\n      amount\n      currencyCode\n    }\n    lineItems(first: 30) {\n      nodes {\n        id\n        title\n        vendor\n        sku\n        image {\n          url\n          width\n          height\n        }\n      }\n    }\n    fulfillments(first: 20) {\n      nodes {\n        latestShipmentStatus\n        estimatedDeliveryAt\n        trackingInformation {\n          company\n          number\n          url\n        }\n        fulfillmentLineItems(first: 30) {\n          nodes {\n            lineItem {\n              id\n            }\n          }\n        }\n      }\n    }\n  }\n\n\n': {
    return: CustomerDetailsQuery;
    variables: CustomerDetailsQueryVariables;
  };
  '#graphql\n  query Order($orderId: ID!, $language: LanguageCode)\n    @inContext(language: $language) {\n    order(id: $orderId) {\n      ...OrderItem\n      subtotal { amount currencyCode }\n      totalTax { amount currencyCode }\n      totalShipping { amount currencyCode }\n      shippingAddress {\n        formatted(withName: true)\n      }\n    }\n  }\n  #graphql\n  fragment OrderItem on Order {\n    id\n    name\n    number\n    processedAt\n    cancelledAt\n    statusPageUrl\n    totalPrice {\n      amount\n      currencyCode\n    }\n    lineItems(first: 30) {\n      nodes {\n        id\n        title\n        vendor\n        sku\n        image {\n          url\n          width\n          height\n        }\n      }\n    }\n    fulfillments(first: 20) {\n      nodes {\n        latestShipmentStatus\n        estimatedDeliveryAt\n        trackingInformation {\n          company\n          number\n          url\n        }\n        fulfillmentLineItems(first: 30) {\n          nodes {\n            lineItem {\n              id\n            }\n          }\n        }\n      }\n    }\n  }\n\n': {
    return: OrderQuery;
    variables: OrderQueryVariables;
  };
  '#graphql\n  #graphql\n  fragment CustomerOrders on Customer {\n    orders(\n      sortKey: PROCESSED_AT,\n      reverse: true,\n      first: $first,\n      last: $last,\n      before: $startCursor,\n      after: $endCursor\n    ) {\n      nodes {\n        ...OrderItem\n      }\n      pageInfo {\n        hasPreviousPage\n        hasNextPage\n        endCursor\n        startCursor\n      }\n    }\n  }\n  #graphql\n  fragment OrderItem on Order {\n    id\n    name\n    number\n    processedAt\n    cancelledAt\n    statusPageUrl\n    totalPrice {\n      amount\n      currencyCode\n    }\n    lineItems(first: 30) {\n      nodes {\n        id\n        title\n        vendor\n        sku\n        image {\n          url\n          width\n          height\n        }\n      }\n    }\n    fulfillments(first: 20) {\n      nodes {\n        latestShipmentStatus\n        estimatedDeliveryAt\n        trackingInformation {\n          company\n          number\n          url\n        }\n        fulfillmentLineItems(first: 30) {\n          nodes {\n            lineItem {\n              id\n            }\n          }\n        }\n      }\n    }\n  }\n\n\n  query CustomerOrders(\n    $endCursor: String\n    $first: Int\n    $last: Int\n    $startCursor: String\n    $language: LanguageCode\n  ) @inContext(language: $language) {\n    customer {\n      ...CustomerOrders\n    }\n  }\n': {
    return: CustomerOrdersQuery;
    variables: CustomerOrdersQueryVariables;
  };
  '#graphql\n  query CustomerTags {\n    customer {\n      tags\n    }\n  }\n': {
    return: CustomerTagsQuery;
    variables: CustomerTagsQueryVariables;
  };
}

interface GeneratedMutationTypes {
  '#graphql\n  mutation customerAddressUpdate(\n    $address: CustomerAddressInput!\n    $addressId: ID!\n    $defaultAddress: Boolean\n    $language: LanguageCode\n ) @inContext(language: $language) {\n    customerAddressUpdate(\n      address: $address\n      addressId: $addressId\n      defaultAddress: $defaultAddress\n    ) {\n      customerAddress {\n        id\n      }\n      userErrors {\n        code\n        field\n        message\n      }\n    }\n  }\n': {
    return: CustomerAddressUpdateMutation;
    variables: CustomerAddressUpdateMutationVariables;
  };
  '#graphql\n  mutation customerAddressDelete(\n    $addressId: ID!\n    $language: LanguageCode\n  ) @inContext(language: $language) {\n    customerAddressDelete(addressId: $addressId) {\n      deletedAddressId\n      userErrors {\n        code\n        field\n        message\n      }\n    }\n  }\n': {
    return: CustomerAddressDeleteMutation;
    variables: CustomerAddressDeleteMutationVariables;
  };
  '#graphql\n  mutation customerAddressCreate(\n    $address: CustomerAddressInput!\n    $defaultAddress: Boolean\n    $language: LanguageCode\n  ) @inContext(language: $language) {\n    customerAddressCreate(\n      address: $address\n      defaultAddress: $defaultAddress\n    ) {\n      customerAddress {\n        id\n      }\n      userErrors {\n        code\n        field\n        message\n      }\n    }\n  }\n': {
    return: CustomerAddressCreateMutation;
    variables: CustomerAddressCreateMutationVariables;
  };
  '#graphql\n  mutation customerUpdate(\n    $customer: CustomerUpdateInput!\n    $language: LanguageCode\n  ) @inContext(language: $language) {\n    customerUpdate(input: $customer) {\n      customer {\n        firstName\n        lastName\n        emailAddress {\n          emailAddress\n        }\n        phoneNumber {\n          phoneNumber\n        }\n      }\n      userErrors {\n        code\n        field\n        message\n      }\n    }\n  }\n': {
    return: CustomerUpdateMutation;
    variables: CustomerUpdateMutationVariables;
  };
  '#graphql\n  mutation customerEmailSubscribe {\n    customerEmailMarketingSubscribe {\n      emailAddress {\n        marketingState\n      }\n      userErrors {\n        message\n      }\n    }\n  }\n': {
    return: CustomerEmailSubscribeMutation;
    variables: CustomerEmailSubscribeMutationVariables;
  };
  '#graphql\n  mutation customerEmailUnsubscribe {\n    customerEmailMarketingUnsubscribe {\n      emailAddress {\n        marketingState\n      }\n      userErrors {\n        message\n      }\n    }\n  }\n': {
    return: CustomerEmailUnsubscribeMutation;
    variables: CustomerEmailUnsubscribeMutationVariables;
  };
}

declare module '@shopify/hydrogen' {
  interface CustomerAccountQueries extends GeneratedQueryTypes {}
  interface CustomerAccountMutations extends GeneratedMutationTypes {}
}
