// NOTE: https://shopify.dev/docs/api/customer/latest/objects/Order
export const ORDER_ITEM_FRAGMENT = `#graphql
  fragment OrderItem on Order {
    id
    name
    number
    processedAt
    cancelledAt
    statusPageUrl
    totalPrice {
      amount
      currencyCode
    }
    lineItems(first: 30) {
      nodes {
        id
        title
        vendor
        sku
        image {
          url
          width
          height
        }
      }
    }
    fulfillments(first: 20) {
      nodes {
        latestShipmentStatus
        estimatedDeliveryAt
        trackingInformation {
          company
          number
          url
        }
        fulfillmentLineItems(first: 30) {
          nodes {
            lineItem {
              id
            }
          }
        }
      }
    }
  }
` as const;

// NOTE: https://shopify.dev/docs/api/customer/latest/objects/Customer
export const CUSTOMER_ORDERS_FRAGMENT = `#graphql
  fragment CustomerOrders on Customer {
    orders(
      sortKey: PROCESSED_AT,
      reverse: true,
      first: $first,
      last: $last,
      before: $startCursor,
      after: $endCursor
    ) {
      nodes {
        ...OrderItem
      }
      pageInfo {
        hasPreviousPage
        hasNextPage
        endCursor
        startCursor
      }
    }
  }
  ${ORDER_ITEM_FRAGMENT}
` as const;

// NOTE: https://shopify.dev/docs/api/customer/latest/queries/customer
export const CUSTOMER_ORDERS_QUERY = `#graphql
  ${CUSTOMER_ORDERS_FRAGMENT}
  query CustomerOrders(
    $endCursor: String
    $first: Int
    $last: Int
    $startCursor: String
    $language: LanguageCode
  ) @inContext(language: $language) {
    customer {
      ...CustomerOrders
    }
  }
` as const;
