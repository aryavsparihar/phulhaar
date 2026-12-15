import type {Storefront} from '@shopify/hydrogen';
import {
  ARTWORK_CARD_FRAGMENT,
  isArtwork,
  type ArtworkCardData,
} from '~/lib/catalogue';

/**
 * Garlands: a few works chosen to hang together (brief 4.9).
 *
 * Not to be confused with `/garland`, which is the visitor's own saved works. These are strung
 * by the gallery or by a guest curator, and they are entries in the admin so a new one needs no
 * deploy.
 *
 * Two things here are deliberate and worth keeping.
 *
 * **A garland with no works is not shown.** Somebody writes the name and the intro first and
 * picks the works afterwards, often days afterwards. In between, the entry exists and is empty,
 * and an empty garland is worse than no garland: it reads as though the works were sold or
 * withdrawn.
 *
 * **Sold works stay.** A garland is a piece of curation, not a shop shelf, and a garland that
 * quietly loses a work every time one sells ends up making no sense -- the intro describes five
 * works around a colour and three are left. They are shown, marked as gone.
 */

interface RawField {
  value?: string | null;
  reference?: {
    image?: {url?: string | null} | null;
    handle?: string | null;
    fields?: Array<{key: string; value: string | null}> | null;
  } | null;
  references?: {nodes?: unknown[]} | null;
}

type RawGarland = {
  handle?: string | null;
} & Record<string, RawField | string | null | undefined>;

export interface Curator {
  name: string;
  line: string;
}

export interface Garland {
  handle: string;
  name: string;
  kicker: string;
  season: string;
  theme: string;
  intro: string;
  cover: string | null;
  works: ArtworkCardData[];
  /** Who strung it: a guest curator where there is one, otherwise the gallery's own name. */
  strungBy: string;
  guest: Curator | null;
  featured: boolean;
  order: number;
}

const text = (field: unknown): string => {
  const value = (field as RawField | undefined)?.value;
  return typeof value === 'string' ? value.trim() : '';
};

/** A referenced metaobject's own fields come back as a list, not an object. */
function fieldsOf(field: unknown): Record<string, string> {
  const nodes = (field as RawField | undefined)?.reference?.fields ?? [];
  const out: Record<string, string> = {};
  for (const entry of nodes) {
    if (entry?.key && typeof entry.value === 'string') {
      out[entry.key] = entry.value.trim();
    }
  }
  return out;
}

export function readGarland(raw: RawGarland): Garland | null {
  const name = text(raw.name);
  const handle = typeof raw.handle === 'string' ? raw.handle : '';
  if (!name || !handle) return null;

  const works = ((raw.works as RawField | undefined)?.references?.nodes ??
    []) as ArtworkCardData[];
  const kept = works.filter(isArtwork);

  // An entry whose works have not been picked yet is not ready to be seen.
  if (kept.length === 0) return null;

  const guestFields = fieldsOf(raw.guest_curator);
  const guest = guestFields.name
    ? {name: guestFields.name, line: guestFields.one_line ?? ''}
    : null;

  const order = Number.parseInt(text(raw.order), 10);

  return {
    handle,
    name,
    kicker: text(raw.kicker),
    season: text(raw.season),
    theme: text(raw.theme),
    intro: text(raw.intro),
    cover:
      (raw.cover as RawField | undefined)?.reference?.image?.url ??
      kept[0]?.featuredImage?.url ??
      null,
    works: kept,
    strungBy: guest?.name || text(raw.strung_by) || 'the gallery',
    guest,
    featured: text(raw.featured) === 'true',
    order: Number.isFinite(order) ? order : Number.MAX_SAFE_INTEGER,
  };
}

export function readGarlands(raws: RawGarland[]): Garland[] {
  return raws
    .map(readGarland)
    .filter((garland): garland is Garland => garland !== null)
    .sort((a, b) => {
      // A featured garland leads, then the order the gallery set, then by name so that two
      // unnumbered entries do not swap places between page loads.
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      if (a.order !== b.order) return a.order - b.order;
      return a.name.localeCompare(b.name);
    });
}

// The same card fragment the rest of the site uses. A second, hand-written one would drift,
// and it already had: it left out the artist reference that decides whether a product counts
// as a work at all, so every garland came back empty.
const GARLAND_FIELDS = `#graphql
  ${ARTWORK_CARD_FRAGMENT}
  fragment GarlandFields on Metaobject {
    handle
    name: field(key: "name") { value }
    kicker: field(key: "kicker") { value }
    season: field(key: "season") { value }
    theme: field(key: "theme") { value }
    intro: field(key: "intro") { value }
    featured: field(key: "featured") { value }
    order: field(key: "order") { value }
    strung_by: field(key: "strung_by") { value }
    cover: field(key: "cover") {
      reference { ... on MediaImage { image { url } } }
    }
    guest_curator: field(key: "guest_curator") {
      reference {
        ... on Metaobject {
          fields { key value }
        }
      }
    }
    works: field(key: "works") {
      references(first: 24) {
        nodes { ...ArtworkCard }
      }
    }
  }
` as const;

const GARLANDS_QUERY = `#graphql
  ${GARLAND_FIELDS}
  query Garlands($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    metaobjects(type: "phulhaar_garland", first: 24) {
      nodes { ...GarlandFields }
    }
  }
` as const;

const GARLAND_QUERY = `#graphql
  ${GARLAND_FIELDS}
  query Garland($handle: String!, $country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    metaobject(handle: {type: "phulhaar_garland", handle: $handle}) {
      ...GarlandFields
    }
  }
` as const;

export async function curatedGarlands(
  storefront: Storefront,
): Promise<Garland[]> {
  const data = await storefront
    .query(GARLANDS_QUERY, {cache: storefront.CacheShort()})
    .catch(() => null);

  return readGarlands((data?.metaobjects?.nodes ?? []) as RawGarland[]);
}

export async function oneGarland(
  storefront: Storefront,
  handle: string,
): Promise<Garland | null> {
  const data = await storefront
    .query(GARLAND_QUERY, {variables: {handle}, cache: storefront.CacheShort()})
    .catch(() => null);

  const raw = data?.metaobject as RawGarland | null | undefined;
  return raw ? readGarland(raw) : null;
}
