import type {Storefront} from '@shopify/hydrogen';
import {KINDS, type KindSlug} from '~/lib/navigation';

/**
 * Which kinds of work the gallery can actually show today (brief 2.10).
 *
 * The rule the founder asked for is that a kind appears by itself: Sculpture is built in full
 * now, but it stays out of the header, its dropdown and the gallery tabs until the day the first
 * sculpture is listed, and it leaves again if the last one sells. A tab that opens on an empty
 * room tells a visitor the gallery is thin; no tab at all tells them nothing, which is the truth
 * until there is something to show.
 *
 * This asks the one question it needs -- is there at least one available work of this type --
 * rather than counting. Four aliased fields in a single query, each fetching a single id, so the
 * header costs one small round trip instead of four, or instead of building the whole catalogue
 * in memory just to decide what to draw.
 *
 * Cached long, because the answer changes on the day a kind opens or closes, not by the minute.
 * The cost of being an hour late to show Sculpture is nothing; the cost of asking on every page
 * load is paid by every visitor.
 *
 * `available_for_sale:true` is doing real work here: a kind whose only works are sold is a kind
 * with nothing to sell, and the brief says "at least one available work", not "at least one work".
 */

const KINDS_QUERY = `#graphql
  query KindsWithWork($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    paintings: products(first: 1, query: "product_type:'Painting' AND available_for_sale:true") {
      nodes { id }
    }
    drawings: products(first: 1, query: "product_type:'Drawing' AND available_for_sale:true") {
      nodes { id }
    }
    sculpture: products(first: 1, query: "product_type:'Sculpture' AND available_for_sale:true") {
      nodes { id }
    }
    textile: products(first: 1, query: "product_type:'Textile & craft' AND available_for_sale:true") {
      nodes { id }
    }
  }
` as const;

/** The alias each kind is fetched under, since `textile-craft` is not a legal GraphQL alias. */
const ALIASES: Record<
  KindSlug,
  'paintings' | 'drawings' | 'sculpture' | 'textile'
> = {
  paintings: 'paintings',
  drawings: 'drawings',
  sculpture: 'sculpture',
  'textile-craft': 'textile',
};

export async function kindsWithWork(
  storefront: Storefront,
): Promise<KindSlug[]> {
  const data = await storefront
    .query(KINDS_QUERY, {cache: storefront.CacheLong()})
    .catch(() => null);

  /*
   * A failed query shows every kind rather than none. Losing the whole garland of names because
   * the Storefront API hiccuped would break navigation on every page; showing a kind that turns
   * out to be empty costs one disappointed click.
   */
  if (!data) return KINDS.map((kind) => kind.slug);

  const buckets = {
    paintings: data.paintings,
    drawings: data.drawings,
    sculpture: data.sculpture,
    textile: data.textile,
  };
  return KINDS.map((kind) => kind.slug).filter(
    (slug) => (buckets[ALIASES[slug]]?.nodes?.length ?? 0) > 0,
  );
}
