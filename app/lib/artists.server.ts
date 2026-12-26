import type {Storefront} from '@shopify/hydrogen';
import {openingOf, type ArtistFace} from '~/lib/artists';

/**
 * Every artist, newest first. They are `phulhaar_artist` metaobjects, created from PJK's profile
 * (docs/DATA-MODEL.md). A store without the schema yet answers with nothing rather than an error.
 */
export async function artistFaces(
  storefront: Storefront,
): Promise<ArtistFace[]> {
  const artists = await storefront
    .query(ARTISTS_QUERY, {cache: storefront.CacheShort()})
    .then(({metaobjects}) => metaobjects.nodes)
    .catch(() => []);

  return artists.map((artist) => {
    const tradition = artist.traditions?.references?.nodes[0];
    return {
      handle: artist.handle,
      name: artist.displayName?.value ?? artist.handle,
      city: artist.city?.value ?? null,
      state:
        artist.state?.reference && 'field' in artist.state.reference
          ? (artist.state.reference.field?.value ?? null)
          : null,
      tradition:
        tradition && 'field' in tradition
          ? (tradition.field?.value ?? null)
          : null,
      portrait:
        artist.portrait?.reference && 'image' in artist.portrait.reference
          ? (artist.portrait.reference.image?.url ?? null)
          : null,
      quote: openingOf(artist.statement?.value),
      line: artist.oneLine?.value?.trim() || null,
    };
  });
}

const ARTISTS_QUERY = `#graphql
  query Artists($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    metaobjects(type: "phulhaar_artist", first: 250, sortKey: "id", reverse: true) {
      nodes {
        handle
        displayName: field(key: "display_name") { value }
        city: field(key: "city") { value }
        statement: field(key: "statement") { value }
        oneLine: field(key: "one_line") { value }
        state: field(key: "state") {
          reference { ... on Metaobject { field(key: "name") { value } } }
        }
        traditions: field(key: "traditions") {
          references(first: 1) {
            nodes { ... on Metaobject { field(key: "name") { value } } }
          }
        }
        portrait: field(key: "portrait") {
          reference {
            ... on MediaImage { image { url altText width height } }
          }
        }
      }
    }
  }
` as const;
