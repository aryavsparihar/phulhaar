import type {Storefront} from '@shopify/hydrogen';
import {readSpots, type Spot} from '~/lib/close-look';
import {readingMinutes, type Story} from '~/lib/stories';

/**
 * The newest stories. The Journal is the Shopify blog `news`, so the gallery writes them where it
 * already writes everything else. A store with no blog yet answers with nothing, not an error.
 */
export async function journalStories(
  storefront: Storefront,
  first = 30,
): Promise<Story[]> {
  const articles = await storefront
    .query(JOURNAL_QUERY, {
      variables: {first},
      cache: storefront.CacheShort(),
    })
    .then(({blog}) => blog?.articles.nodes ?? [])
    .catch(() => []);

  return articles.map((article) => ({
    handle: article.handle,
    title: article.title,
    excerpt: article.excerpt ?? null,
    tags: article.tags ?? [],
    author: article.authorV2?.name ?? null,
    minutes: readingMinutes(article.contentHtml),
    image: article.image
      ? {url: article.image.url, alt: article.image.altText ?? ''}
      : null,
  }));
}

const JOURNAL_QUERY = `#graphql
  query Journal(
    $country: CountryCode
    $language: LanguageCode
    $first: Int!
  ) @inContext(country: $country, language: $language) {
    blog(handle: "news") {
      articles(first: $first, sortKey: PUBLISHED_AT, reverse: true) {
        nodes {
          handle
          title
          excerpt
          tags
          contentHtml
          authorV2 { name }
          image { url altText width height }
        }
      }
    }
  }
` as const;

export interface CloseLook {
  handle: string;
  title: string;
  artist: string | null;
  medium: string | null;
  image: {url: string; width: number; height: number; alt: string};
  spots: Spot[];
}

/** The newest close look the gallery has written, or nothing. */
export async function closeLook(
  storefront: Storefront,
): Promise<CloseLook | null> {
  const nodes = await storefront
    .query(CLOSE_LOOK_QUERY, {cache: storefront.CacheShort()})
    .then(({metaobjects}) => metaobjects.nodes)
    .catch(() => []);

  for (const node of nodes) {
    const work = node.work?.reference;
    const spots = readSpots(node.spots?.value ?? '');
    if (!work || !('title' in work) || !work.featuredImage || !spots.length)
      continue;
    const {url, width, height, altText} = work.featuredImage;
    const artist = work.artist?.reference;
    return {
      handle: work.handle,
      title: work.title,
      artist:
        artist && 'field' in artist ? (artist.field?.value ?? null) : null,
      medium: work.medium?.value ?? null,
      image: {
        url,
        width: width ?? 4,
        height: height ?? 3,
        alt: altText ?? work.title,
      },
      spots,
    };
  }
  return null;
}

const CLOSE_LOOK_QUERY = `#graphql
  query CloseLook($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    metaobjects(type: "phulhaar_close_look", first: 5, sortKey: "id", reverse: true) {
      nodes {
        spots: field(key: "spots") { value }
        work: field(key: "work") {
          reference {
            ... on Product {
              handle
              title
              featuredImage { url altText width height }
              medium: metafield(namespace: "phulhaar", key: "medium_line") { value }
              artist: metafield(namespace: "phulhaar", key: "artist") {
                reference {
                  ... on Metaobject { field(key: "display_name") { value } }
                }
              }
            }
          }
        }
      }
    }
  }
` as const;
