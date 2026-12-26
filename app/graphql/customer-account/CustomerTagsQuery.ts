/**
 * The signed-in customer's tags, for trade pricing (brief 11.2).
 *
 * PJK tags an approved trade partner's Shopify customer "trade". This lives in the
 * customer-account folder because that is how codegen knows to check it against the Customer
 * Account schema rather than the Storefront one, where `customer` means something else.
 */
export const CUSTOMER_TAGS_QUERY = `#graphql
  query CustomerTags {
    customer {
      tags
    }
  }
` as const;
