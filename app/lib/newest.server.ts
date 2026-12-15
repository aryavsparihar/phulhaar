import type {Storefront} from '@shopify/hydrogen';
import {kindHandle} from '~/lib/catalogue';
import {KINDS, type KindSlug} from '~/lib/navigation';

/**
 * The newest available work of each kind, for the "Newly arrived" card that closes every dropdown
 * in the header (brief 3.3).
 *
 * One query for the newest dozen works, not one per kind. Four queries on every page load — the
 * header is on every page — would cost more than the card is worth, and the newest work of a kind
 * is almost always inside the newest dozen overall. A kind with nothing in that dozen simply has
 * no card, which is honest: it has nothing new to show.
 *
 * Cached for an hour. "Newly arrived" being an hour stale is not a problem; the header blocking on
 * a query every time would be.
 */

export interface NewestWork {
  handle: string;
  title: string;
  artist: string | null;
  image: string | null;
}

export type NewestByKind = Partial<Record<KindSlug, NewestWork>>;

const NEWEST_QUERY = `#graphql
  query NewestWorks($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    products(first: 12, sortKey: CREATED_AT, reverse: true) {
      nodes {
        handle
        title
        vendor
        productType
        availableForSale
        featuredImage { url altText }
        artist: metafield(namespace: "phulhaar", key: "artist") {
          reference {
            ... on Metaobject {
              displayName: field(key: "display_name") { value }
            }
          }
        }
      }
    }
  }
` as const;

export async function newestByKind(
  storefront: Storefront,
): Promise<NewestByKind> {
  const data = await storefront
    .query(NEWEST_QUERY, {cache: storefront.CacheLong()})
    .catch(() => null);

  const out: NewestByKind = {};

  for (const node of data?.products?.nodes ?? []) {
    // Only available works: pointing at something already sold is not an arrival.
    if (!node.availableForSale) continue;

    const slug = KINDS.find(
      (kind) =>
        kindHandle(kind.productType) === kindHandle(node.productType ?? ''),
    )?.slug;
    if (!slug || out[slug]) continue;

    const reference = node.artist?.reference;
    out[slug] = {
      handle: node.handle,
      title: node.title,
      artist:
        (reference && 'displayName' in reference
          ? (reference.displayName?.value ?? null)
          : null) ||
        node.vendor ||
        null,
      image: node.featuredImage?.url ?? null,
    };
  }

  return out;
}
