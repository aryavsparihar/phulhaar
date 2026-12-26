import {ORDER_ITEM_FRAGMENT} from '~/graphql/customer-account/CustomerOrdersQuery';

// NOTE: https://shopify.dev/docs/api/customer/latest/queries/order
export const CUSTOMER_ORDER_QUERY = `#graphql
  query Order($orderId: ID!, $language: LanguageCode)
    @inContext(language: $language) {
    order(id: $orderId) {
      ...OrderItem
      subtotal { amount currencyCode }
      totalTax { amount currencyCode }
      totalShipping { amount currencyCode }
      shippingAddress {
        formatted(withName: true)
      }
    }
  }
  ${ORDER_ITEM_FRAGMENT}
` as const;
