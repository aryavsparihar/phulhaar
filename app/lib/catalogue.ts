/**
 * The artwork fields every listing needs, and the code that reads them.
 *
 * Artworks are Shopify products with metafields under the `phulhaar` namespace (created by
 * `pnpm shopify:setup`; see docs/DATA-MODEL.md). Against mock.shop, or for a product staff have
 * not finished, those metafields are empty, so every reader here falls back to Shopify's own
 * fields (vendor for the artist, product type for the category) rather than showing a gap.
 */
import type {MoneyV2} from '@shopify/hydrogen/storefront-api-types';
import {
  formatDimensions,
  orientationOf,
  sizeBandOf,
  type Orientation,
  type SizeBand,
} from '~/lib/artwork';
import {
  INDOORS_OUTDOORS,
  KINDS,
  MOODS,
  OCCASIONS,
  SEASONS,
  SUBJECTS,
  WHERE_IT_SITS,
} from '~/lib/navigation';

export const ARTWORK_CARD_FRAGMENT = `#graphql
  fragment ArtworkCard on Product {
    id
    handle
    title
    vendor
    productType
    availableForSale
    createdAt
    featuredImage {
      id
      altText
      url
      width
      height
    }
    priceRange {
      minVariantPrice {
        amount
        currencyCode
      }
    }
    artist: metafield(namespace: "phulhaar", key: "artist") {
      reference {
        ... on Metaobject {
          handle
          displayName: field(key: "display_name") { value }
          artistId: field(key: "artist_id") { value }
          showFirstCollector: field(key: "show_first_collector") { value }
        }
      }
    }
    year: metafield(namespace: "phulhaar", key: "year") { value }
    availability: metafield(namespace: "phulhaar", key: "availability") { value }
    heightCm: metafield(namespace: "phulhaar", key: "height_cm") { value }
    widthCm: metafield(namespace: "phulhaar", key: "width_cm") { value }
    depthCm: metafield(namespace: "phulhaar", key: "depth_cm") { value }
    mediums: metafield(namespace: "phulhaar", key: "mediums") {
      references(first: 3) {
        nodes {
          ... on Metaobject { field(key: "name") { value } }
        }
      }
    }
    surface: metafield(namespace: "phulhaar", key: "surface") {
      reference {
        ... on Metaobject { field(key: "name") { value } }
      }
    }
    framed: metafield(namespace: "phulhaar", key: "framed") { value }
    rarity: metafield(namespace: "phulhaar", key: "rarity") { value }
    readyToHang: metafield(namespace: "phulhaar", key: "ready_to_hang") { value }
    whereItSits: metafield(namespace: "phulhaar", key: "where_it_sits") { value }
    indoorsOutdoors: metafield(namespace: "phulhaar", key: "indoors_outdoors") { value }
    materialFinish: metafield(namespace: "phulhaar", key: "material_finish") { value }
  }
` as const;

type Field = {value?: string | null} | null | undefined;
type NamedNodes =
  | {
      references?: {
        nodes: Array<{field?: Field} | Record<string, never>>;
      } | null;
    }
  | null
  | undefined;

export interface ArtworkCardData {
  id: string;
  handle: string;
  title: string;
  vendor?: string | null;
  productType?: string | null;
  availableForSale?: boolean | null;
  createdAt?: string | null;
  featuredImage?: {
    id?: string | null;
    altText?: string | null;
    url: string;
    width?: number | null;
    height?: number | null;
  } | null;
  priceRange: {minVariantPrice: MoneyV2};
  artist?: {
    reference?:
      | {
          handle?: string;
          displayName?: Field;
          artistId?: Field;
          showFirstCollector?: Field;
        }
      | Record<string, never>
      | null;
  } | null;
  year?: Field;
  availability?: Field;
  heightCm?: Field;
  widthCm?: Field;
  depthCm?: Field;
  mediums?: NamedNodes;
  surface?: {reference?: {field?: Field} | Record<string, never> | null} | null;
  framed?: Field;
  rarity?: Field;
  /** Filled in from the catalogue index, not by the card's own query. */
  tradition?: string | null;
  readyToHang?: Field;
  /** Lists, stored by Shopify as a JSON array in a single string. */
  whereItSits?: Field;
  indoorsOutdoors?: Field;
  materialFinish?: Field;
}

/**
 * A Shopify list metafield arrives as a JSON array inside one string. Parsed here so that every
 * reader of a list field does it the same way, and so a malformed value is an empty list rather
 * than a thrown page.
 */
export function listOf(field: Field): string[] {
  const raw = field?.value;
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

/** Shopify's weight units, written the way a label reads rather than shouted. */
export const WEIGHT_UNITS: Record<string, string> = {
  KILOGRAMS: 'kg',
  GRAMS: 'g',
  POUNDS: 'lb',
  OUNCES: 'oz',
};

/** A Shopify boolean metafield, which is the string "true" or "false". */
export function boolOf(field: Field): boolean | null {
  if (field?.value === 'true') return true;
  if (field?.value === 'false') return false;
  return null;
}

export function namesOf(field: NamedNodes): string[] {
  return (field?.references?.nodes ?? [])
    .map((node) => ('field' in node ? node.field?.value : null))
    .filter((name): name is string => !!name);
}

export function numberOf(field: Field): number | undefined {
  const value = field?.value ? Number(field.value) : NaN;
  return Number.isFinite(value) && value > 0 ? value : undefined;
}

/**
 * Whether a product is an artwork: every live artwork names its artist (the field is required in
 * the admin). Anything else in the store, such as mock.shop's sample clothes before the real store
 * is connected, is not shown.
 */
export function isArtwork(product: Pick<ArtworkCardData, 'artist'>) {
  return !!product.artist?.reference;
}

/**
 * Where a work stands for a buyer. Staff set `phulhaar.availability`; stock still decides "sold"
 * for an original, and a price of 0 is how the admin stores "price on request".
 */
export type SaleState =
  'available' | 'price_on_request' | 'reserved' | 'not_for_sale' | 'sold';

export const SALE_LABELS: Record<Exclude<SaleState, 'available'>, string> = {
  price_on_request: 'Price on request',
  reserved: 'Reserved',
  not_for_sale: 'Not for sale',
  sold: 'Sold',
};

export function saleStateOf(work: {
  availability?: Field;
  availableForSale?: boolean | null;
  price?: string | number | null;
}): SaleState {
  const value = work.availability?.value?.trim().toLowerCase() ?? '';
  if (value === 'sold' || work.availableForSale === false) return 'sold';
  if (value === 'reserved' || value === 'on_hold') return 'reserved';
  if (value === 'not_for_sale') return 'not_for_sale';
  const price = Number(work.price ?? 0);
  if (value === 'price_on_request' || !(price > 0)) return 'price_on_request';
  return 'available';
}

/**
 * Stock for a work as saved in the admin, or null when Shopify's own count is left alone.
 *
 * An original is one thing: one in stock until it sells, then none, so Shopify itself refuses a
 * second sale. A reserved, price-on-request or not-for-sale original keeps its one, because the
 * storefront reads "no stock" as sold; those states hide the buy button instead. Editions and
 * prints keep whatever count staff set in Shopify.
 */
export function stockFor(values: {
  rarity?: string | null;
  availability?: string | null;
}): number | null {
  if ((values.rarity || 'original') !== 'original') return null;
  return values.availability?.trim().toLowerCase() === 'sold' ? 0 : 1;
}

/** Whether a buyer can still have it: bought now, or asked for a price. */
export const isObtainable = (state: SaleState) =>
  state === 'available' || state === 'price_on_request';

export function artistOf(product: Pick<ArtworkCardData, 'artist' | 'vendor'>) {
  const reference = product.artist?.reference;
  const name =
    (reference && 'displayName' in reference
      ? reference.displayName?.value
      : null) ??
    product.vendor ??
    null;
  const handle =
    reference && 'handle' in reference ? (reference.handle ?? null) : null;
  const artistId =
    reference && 'artistId' in reference
      ? (reference.artistId?.value ?? null)
      : null;
  return {name, handle, artistId};
}

export function dimensionsOf(
  product: Pick<ArtworkCardData, 'heightCm' | 'widthCm' | 'depthCm'>,
) {
  const heightCm = numberOf(product.heightCm);
  const widthCm = numberOf(product.widthCm);
  if (!heightCm || !widthCm) return null;
  return formatDimensions({
    heightCm,
    widthCm,
    depthCm: numberOf(product.depthCm),
  });
}

/** "Acrylic on canvas", from the medium and the surface, or whichever of them is known. */
export function mediumOf(product: ArtworkCardData) {
  const medium = namesOf(product.mediums).join(', ');
  const surface =
    product.surface?.reference && 'field' in product.surface.reference
      ? (product.surface.reference.field?.value ?? '')
      : '';
  if (medium && surface) return `${medium} on ${surface.toLowerCase()}`;
  return medium || surface || product.productType || '';
}

/** Hung in the last thirty days. */
export function isNewlyStrung(createdAt?: string | null, now = Date.now()) {
  const then = createdAt ? Date.parse(createdAt) : NaN;
  return now - then < 30 * 24 * 60 * 60 * 1000;
}

/** "Acrylic on canvas, 2024" or whatever part of it is known. */
export function captionOf(product: ArtworkCardData) {
  const medium = namesOf(product.mediums).join(', ') || product.productType;
  return [medium, product.year?.value].filter(Boolean).join(', ');
}

/**
 * Whether a work belongs to this artist. The Artist ID on the work's artist profile decides when
 * it is there; otherwise the name has to match exactly. Shopify's product search treats
 * `vendor:` as a hint rather than a filter, so a listing must never trust it alone.
 */
export function belongsTo(
  work: Pick<ArtworkCardData, 'artist' | 'vendor'>,
  artist: {artistId?: string | null; name?: string | null},
) {
  const owner = artistOf(work);
  if (owner.artistId && artist.artistId)
    return owner.artistId === artist.artistId;
  const a = owner.name?.trim().toLowerCase();
  const b = artist.name?.trim().toLowerCase();
  return !!a && !!b && a === b;
}

/* ------------------------------------------------------------------------------------------------
 * Faceted filtering for /collections/all.
 *
 * The Storefront API's product search cannot filter on metafields or on a size computed from the
 * dimensions, so the gallery filters its own catalogue: every live work is read once (and cached,
 * see search-index.server.ts), then filtered, counted, sorted and paged here, exactly.
 *
 * Within a group, choices widen: Love or Joy. Between groups they narrow: Love, and on paper.
 * --------------------------------------------------------------------------------------------- */

export const SIZE_LABELS: Record<SizeBand, string> = {
  small: 'Small, under 45 cm',
  medium: 'Medium, 45–90 cm',
  large: 'Large, 90–150 cm',
  oversized: 'Oversized, 150 cm and over',
};
export const ORIENTATION_LABELS: Record<Orientation, string> = {
  portrait: 'Portrait',
  landscape: 'Landscape',
  square: 'Square',
};

/** Price bands, each from its lower bound up to but not including its upper one. */
export const PRICE_BANDS = {
  'under-15000': {label: 'Under ₹15,000', from: 0, to: 15000},
  '15000-30000': {label: '₹15,000 to ₹30,000', from: 15000, to: 30000},
  '30000-100000': {label: '₹30,000 to ₹1,00,000', from: 30000, to: 100000},
  'over-100000': {label: '₹1,00,000 and above', from: 100000, to: Infinity},
} as const;
export type PriceBand = keyof typeof PRICE_BANDS;

export const FRAMING_LABELS = {
  framed: 'Framed',
  unframed: 'Unframed',
  ready: 'Ready to hang',
} as const;
export type Framing = keyof typeof FRAMING_LABELS;

export const CLOSER_LABELS = {
  old: {
    label: 'Made the old way',
    hint: 'Natural pigments, handmade paper, hand-ground colour or hand stitching',
  },
  lamp: {
    label: 'Keeps its colour in lamp light',
    hint: 'Its colours hold up under warm evening light, worked out with our light model',
  },
  version: {
    label: 'Open to a version',
    hint: 'The artist is happy to make a new version for you',
  },
} as const;
export type Closer = keyof typeof CLOSER_LABELS;

export const ABOVE_LABELS = {wall: 'Wall', sofa: 'Sofa', bed: 'Bed'} as const;
export type Above = keyof typeof ABOVE_LABELS;

/** One work with everything a filter or a sort needs, worked out once. */
export interface CatalogueEntry {
  work: ArtworkCardData;
  available: boolean;
  /** Painting, Drawing, Sculpture or Textile & craft: the product type. */
  kind: string;
  /** The artist's own handle, for grouping works by who made them. */
  artistHandle: string | null;
  /** Whether that artist has agreed to appear in "Be their first collector". */
  artistConsented: boolean;
  size: SizeBand | null;
  orientation: Orientation | null;
  widthCm: number | null;
  heightCm: number | null;
  /** The longest side, for sorting by size. */
  longestCm: number | null;
  framed: boolean | null;
  readyToHang: boolean | null;
  oldWay: boolean;
  lamp: boolean;
  version: boolean;
  /** Everything a work can have several of, under the name of the filter that reads it. */
  lists: Record<ListFacet, string[]>;
  swatches: Array<{name: string; swatch: string | null}>;
  tags: string[];
  /** 0 when the price is on request. */
  price: number;
  createdAt: string;
  /** Position in Shopify's own order, so works added at the same moment keep one order. */
  rank: number;
}

export type ListFacet =
  | 'mood'
  | 'occasion'
  | 'season'
  | 'subject'
  | 'medium'
  | 'surface'
  | 'tradition'
  | 'colour'
  | 'whereItSits'
  | 'indoorsOutdoors';

/** Each list filter: its name in the address, and its fixed choices where it has them. */
const LIST_FACETS: Record<
  ListFacet,
  {param: string; choices?: readonly string[]}
> = {
  mood: {param: 'mood', choices: MOODS},
  occasion: {param: 'occasion', choices: OCCASIONS},
  season: {param: 'season', choices: SEASONS.map((season) => season.name)},
  subject: {param: 'subject', choices: SUBJECTS},
  medium: {param: 'medium'},
  surface: {param: 'surface'},
  tradition: {param: 'tradition'},
  colour: {param: 'colour'},
  whereItSits: {param: 'sits', choices: WHERE_IT_SITS},
  indoorsOutdoors: {param: 'indoors', choices: INDOORS_OUTDOORS},
};
const LIST_KEYS = Object.keys(LIST_FACETS) as ListFacet[];

export function catalogueEntry(
  work: ArtworkCardData,
  extra: {
    lists?: Partial<Record<ListFacet, string[]>>;
    colours?: Array<{name: string; swatch: string | null}>;
    oldWay?: boolean;
    lamp?: boolean;
    version?: boolean;
    tags: string[];
    createdAt: string;
    rank: number;
  },
): CatalogueEntry {
  const heightCm = numberOf(work.heightCm);
  const widthCm = numberOf(work.widthCm);
  const depthCm = numberOf(work.depthCm);
  const dims = heightCm && widthCm ? {heightCm, widthCm, depthCm} : null;
  const surface =
    work.surface?.reference && 'field' in work.surface.reference
      ? work.surface.reference.field?.value
      : null;
  return {
    work,
    available: isObtainable(
      saleStateOf({
        availability: work.availability,
        availableForSale: work.availableForSale,
        price: work.priceRange.minVariantPrice.amount,
      }),
    ),
    kind: work.productType ?? '',
    artistHandle:
      work.artist?.reference && 'handle' in work.artist.reference
        ? (work.artist.reference.handle ?? null)
        : null,
    artistConsented:
      work.artist?.reference && 'showFirstCollector' in work.artist.reference
        ? work.artist.reference.showFirstCollector?.value === 'true'
        : false,
    size: dims ? sizeBandOf(dims) : null,
    orientation: dims ? orientationOf(dims) : null,
    widthCm: widthCm ?? null,
    heightCm: heightCm ?? null,
    longestCm: dims
      ? Math.max(dims.heightCm, dims.widthCm, depthCm ?? 0)
      : null,
    framed: boolOf(work.framed),
    readyToHang: boolOf(work.readyToHang),
    oldWay: extra.oldWay ?? false,
    lamp: extra.lamp ?? false,
    version: extra.version ?? false,
    lists: {
      mood: [],
      occasion: [],
      season: [],
      subject: [],
      tradition: [],
      medium: namesOf(work.mediums),
      surface: surface ? [surface] : [],
      whereItSits: listOf(work.whereItSits),
      indoorsOutdoors: listOf(work.indoorsOutdoors),
      ...extra.lists,
      colour: (extra.colours ?? []).map((colour) => colour.name),
    },
    swatches: extra.colours ?? [],
    tags: extra.tags,
    price: Number(work.priceRange.minVariantPrice.amount) || 0,
    createdAt: extra.createdAt,
    rank: extra.rank,
  };
}

export interface CatalogueFilters extends Record<ListFacet, string[]> {
  tag: string;
  available: boolean;
  /**
   * One of the four kinds of work. Matched against the product type by handle, so that the
   * header's four names work whether or not anyone has made the matching collection in Shopify.
   */
  kind: string;
  /** Works by artists nobody has bought from here yet, and who agreed to be shown that way. */
  firstCollector: boolean;
  size: SizeBand[];
  orientation: Orientation[];
  price: PriceBand[];
  framing: Framing[];
  closer: Closer[];
  /** The largest work wanted, in centimetres. */
  /** Only set from Find a work, which looks for a width either side of the ideal one. */
  minWidth: number | null;
  maxWidth: number | null;
  maxHeight: number | null;
  /** What it will hang above, and how wide that is, in centimetres. */
  above: Above;
  aboveWidth: number | null;
}

export const NO_FILTERS: CatalogueFilters = {
  tag: '',
  available: false,
  kind: '',
  firstCollector: false,
  mood: [],
  occasion: [],
  season: [],
  subject: [],
  medium: [],
  surface: [],
  tradition: [],
  colour: [],
  whereItSits: [],
  indoorsOutdoors: [],
  size: [],
  orientation: [],
  price: [],
  framing: [],
  closer: [],
  minWidth: null,
  maxWidth: null,
  maxHeight: null,
  above: 'wall',
  aboveWidth: null,
};

/** "Textile & craft" and "textile-craft" are the same kind written two ways. */
export function kindHandle(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * One kind, whichever way it was named: the store files a work under "Painting" and the menus link
 * to "paintings". Compared as they stand, every painting would be missing from Paintings.
 */
const kindOf = (value: string) => {
  const handle = kindHandle(value);
  return (
    KINDS.find(
      (kind) => kind.slug === handle || kindHandle(kind.productType) === handle,
    )?.slug ?? handle
  );
};

/** How a choice is written in an address. A name with no Latin letters is kept as it is. */
const slugOf = (value: string) => kindHandle(value) || value;

/**
 * What a choice is compared by. The menus say "Gond" where the map says "Gond art", and "Brass &
 * metal" may be typed for "Brass and metal"; each pair is one thing.
 */
const keyOf = (value: string) =>
  slugOf(value)
    .replace(/-and-/g, '-')
    .replace(/-(art|painting)$/, '');
const same = (a: string, b: string) => keyOf(a) === keyOf(b);
export {same as sameChoice};

const text = (value: string | null) => value?.trim().slice(0, 60) ?? '';

/** "natural-pigment" from a link, written as a person would: "Natural pigment". */
function spelled(value: string, choices?: readonly string[]): string {
  const known = choices?.find((choice) => same(choice, value));
  if (known) return known;
  if (!/^[a-z0-9-]+$/.test(value)) return value;
  const words = value.replace(/-+/g, ' ').trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

const cm = (value: string | null) => {
  const number = Math.round(Number(value));
  return number > 0 && number <= 2000 ? number : null;
};

/** Filters from the address bar. Anything not recognised is ignored, never an error. */
export function parseCatalogueFilters(
  params: URLSearchParams,
): CatalogueFilters {
  const several = (...names: string[]) =>
    names
      .flatMap((name) => params.getAll(name))
      .map(text)
      .filter(Boolean)
      .slice(0, 30);
  const known = <T extends string>(
    name: string,
    labels: Record<T, unknown>,
  ): T[] => [
    ...new Set(
      several(name).filter((value): value is T => Object.hasOwn(labels, value)),
    ),
  ];
  const list = (key: ListFacet) => {
    const {param, choices} = LIST_FACETS[key];
    // "material" is what the sculpture menu calls a medium; "color" is how some people type it.
    const also =
      key === 'medium' ? ['material'] : key === 'colour' ? ['color'] : [];
    const out: string[] = [];
    for (const value of several(param, ...also)) {
      if (choices && !choices.some((choice) => same(choice, value))) continue;
      const name = spelled(value, choices);
      if (!out.some((other) => same(other, name))) out.push(name);
    }
    return out;
  };

  const price = known('price', PRICE_BANDS);
  // "Under ₹30,000" in the menus is every band that ends by there.
  const under = Number(params.get('under'));
  if (under > 0)
    for (const band of Object.keys(PRICE_BANDS) as PriceBand[])
      if (PRICE_BANDS[band].to <= under && !price.includes(band))
        price.push(band);

  const framing = known('framing', FRAMING_LABELS);
  const add = (value: Framing) =>
    framing.includes(value) ? undefined : framing.push(value);
  if (params.get('framed') === '1') add('framed');
  if (params.get('framed') === '0') add('unframed');
  if (params.get('ready') === '1') add('ready');

  const above = params.get('above');
  return {
    tag: text(params.get('tag')),
    available: params.get('available') === '1',
    kind: text(params.get('kind')),
    firstCollector: params.get('first') === '1',
    ...(Object.fromEntries(LIST_KEYS.map((key) => [key, list(key)])) as Record<
      ListFacet,
      string[]
    >),
    size: known('size', SIZE_LABELS),
    orientation: known('orientation', ORIENTATION_LABELS),
    price,
    framing,
    closer: known('look', CLOSER_LABELS),
    minWidth: cm(params.get('wmin')),
    maxWidth: cm(params.get('w')),
    maxHeight: cm(params.get('h')),
    above: above === 'sofa' || above === 'bed' ? above : 'wall',
    aboveWidth: cm(params.get('across')),
  };
}

/**
 * The artists nobody has bought from here yet, and who agreed to be shown that way.
 *
 * Read from the catalogue rather than from orders, which the storefront cannot see and should
 * not: an artist all of whose works are still available has not sold one here. The approximation
 * is wrong in one direction only — an artist whose sold work was later unpublished keeps the
 * label a little longer — and never shows a seller as unsold.
 *
 * Consent gates it, because the band says something about an artist's sales.
 */
export function firstCollectorArtists(entries: CatalogueEntry[]): Set<string> {
  const consented = new Set<string>();
  const sold = new Set<string>();

  for (const entry of entries) {
    if (!entry.artistHandle) continue;
    if (entry.artistConsented) consented.add(entry.artistHandle);
    if (!entry.available) sold.add(entry.artistHandle);
  }

  for (const handle of sold) consented.delete(handle);
  return consented;
}

/**
 * How much of a wall, a sofa or a bed one work may cross: three-quarters of an open wall,
 * two-thirds of a piece of furniture. Both are common hanging guides.
 */
export const shareOf = (above: Above) => (above === 'wall' ? 3 / 4 : 2 / 3);

export function priceBandOf(price: number): PriceBand | null {
  // A price of 0 means "on request", which is not a cheap work.
  if (!(price > 0)) return null;
  return (
    (Object.keys(PRICE_BANDS) as PriceBand[]).find(
      (band) => price >= PRICE_BANDS[band].from && price < PRICE_BANDS[band].to,
    ) ?? null
  );
}

const framedAs = (entry: CatalogueEntry, value: Framing) =>
  value === 'ready'
    ? entry.readyToHang === true
    : entry.framed === (value === 'framed');
const closerIs = (entry: CatalogueEntry, value: Closer) =>
  value === 'old'
    ? entry.oldWay
    : value === 'lamp'
      ? entry.lamp
      : entry.version;

type FacetKey = keyof CatalogueFilters;

const anyOf = <T>(chosen: T[], value: T | null) =>
  !chosen.length || (value !== null && chosen.includes(value));

/** Whether an entry passes every filter, optionally ignoring one (for that facet's counts). */
function passes(
  entry: CatalogueEntry,
  filters: CatalogueFilters,
  ignore?: FacetKey,
): boolean {
  const checks: Partial<Record<FacetKey, () => boolean>> = {
    tag: () => !filters.tag || entry.tags.some((tag) => same(tag, filters.tag)),
    available: () => !filters.available || entry.available,
    kind: () => !filters.kind || kindOf(entry.kind) === kindOf(filters.kind),
    size: () => anyOf(filters.size, entry.size),
    orientation: () => anyOf(filters.orientation, entry.orientation),
    price: () => anyOf(filters.price, priceBandOf(entry.price)),
    framing: () => filters.framing.every((value) => framedAs(entry, value)),
    closer: () => filters.closer.every((value) => closerIs(entry, value)),
    // A work with no measurements cannot be promised to fit.
    minWidth: () =>
      !filters.minWidth ||
      (entry.widthCm !== null && entry.widthCm >= filters.minWidth),
    maxWidth: () =>
      !filters.maxWidth ||
      (entry.widthCm !== null && entry.widthCm <= filters.maxWidth),
    maxHeight: () =>
      !filters.maxHeight ||
      (entry.heightCm !== null && entry.heightCm <= filters.maxHeight),
    aboveWidth: () =>
      !filters.aboveWidth ||
      (entry.widthCm !== null &&
        entry.widthCm <= filters.aboveWidth * shareOf(filters.above)),
  };
  return (
    (Object.keys(checks) as FacetKey[]).every(
      (key) => key === ignore || checks[key]!(),
    ) &&
    LIST_KEYS.every(
      (key) =>
        key === ignore ||
        !filters[key].length ||
        filters[key].some((value) =>
          entry.lists[key].some((item) => same(item, value)),
        ),
    )
  );
}

/**
 * "Be their first collector" is the one filter that cannot be decided one work at a time: it asks
 * whether the *artist* has ever sold here, which is a fact about the whole catalogue. So it is
 * worked out from everything, not from what the other filters leave: an artist whose only sold
 * work is a sculpture has still sold, even while you are looking at paintings.
 */
function poolFor(entries: CatalogueEntry[], filters: CatalogueFilters) {
  if (!filters.firstCollector) return entries;
  const first = firstCollectorArtists(entries);
  return entries.filter(
    (entry) => entry.artistHandle !== null && first.has(entry.artistHandle),
  );
}

export function filterCatalogue(
  entries: CatalogueEntry[],
  filters: CatalogueFilters,
) {
  return poolFor(entries, filters).filter((entry) => passes(entry, filters));
}

export interface FacetOption {
  value: string;
  label: string;
  count: number;
  /** A colour option's swatch, "#rrggbb". */
  swatch?: string | null;
}

const HEX = /^#[0-9a-f]{6}$/i;

/**
 * Options for each facet with how many works each would show, counted with every *other* filter
 * applied: choosing "Large" still shows how many portraits there are among the large works.
 */
export function catalogueFacets(
  entries: CatalogueEntry[],
  filters: CatalogueFilters,
) {
  const pool = poolFor(entries, filters);
  const without = (key: FacetKey) =>
    pool.filter((entry) => passes(entry, filters, key));

  /** A facet whose choices are fixed, in their own order, at nought where nothing matches. */
  const fixed = <T extends string>(
    key: FacetKey,
    labels: Record<T, string>,
    is: (entry: CatalogueEntry, value: T) => boolean,
  ): FacetOption[] => {
    const list = without(key);
    return (Object.keys(labels) as T[]).map((value) => ({
      value,
      label: labels[value],
      count: list.filter((entry) => is(entry, value)).length,
    }));
  };

  const listed = (key: ListFacet): FacetOption[] => {
    const {choices} = LIST_FACETS[key];
    const options = new Map<string, FacetOption>();
    const put = (value: string, count: number) => {
      const name = value.trim();
      if (!name) return;
      const found = options.get(keyOf(name)) ?? {
        value: name,
        label: name,
        count: 0,
      };
      found.count += count;
      options.set(keyOf(name), found);
    };
    for (const choice of choices ?? []) put(choice, 0);
    for (const entry of without(key)) {
      const seen = new Set<string>();
      for (const value of entry.lists[key]) {
        if (seen.has(keyOf(value))) continue;
        seen.add(keyOf(value));
        put(value, 1);
      }
    }
    // A chosen value stays listed even when nothing matches it, so it can be seen and undone.
    for (const value of filters[key]) put(value, 0);
    const list = [...options.values()];
    return choices
      ? list
      : list.sort(
          (a, b) =>
            b.count - a.count || a.label.localeCompare(b.label, 'en-IN'),
        );
  };

  const swatches = new Map<string, string>();
  for (const entry of entries)
    for (const {name, swatch} of entry.swatches)
      if (swatch && HEX.test(swatch)) swatches.set(keyOf(name), swatch);

  const closerNames = Object.fromEntries(
    Object.entries(CLOSER_LABELS).map(([key, {label}]) => [key, label]),
  ) as Record<Closer, string>;
  const priceNames = Object.fromEntries(
    Object.entries(PRICE_BANDS).map(([key, {label}]) => [key, label]),
  ) as Record<PriceBand, string>;

  return {
    ...(Object.fromEntries(
      LIST_KEYS.map((key) => [key, listed(key)]),
    ) as Record<ListFacet, FacetOption[]>),
    colour: listed('colour').map((option) => ({
      ...option,
      swatch: swatches.get(keyOf(option.value)) ?? null,
    })),
    available: without('available').filter((entry) => entry.available).length,
    size: fixed('size', SIZE_LABELS, (entry, value) => entry.size === value),
    orientation: fixed(
      'orientation',
      ORIENTATION_LABELS,
      (entry, value) => entry.orientation === value,
    ),
    price: fixed(
      'price',
      priceNames,
      (entry, value) => priceBandOf(entry.price) === value,
    ),
    framing: fixed('framing', FRAMING_LABELS, framedAs),
    closer: fixed('closer', closerNames, closerIs),
  };
}
export type CatalogueFacets = ReturnType<typeof catalogueFacets>;

/** How the gallery can be ordered. Every work is one of a kind, so there is no "best selling". */
export const SORTS = {
  newest: 'Newest first',
  'price-low': 'Price, low to high',
  'price-high': 'Price, high to low',
  small: 'Size, small to large',
  large: 'Size, large to small',
} as const;
export type SortName = keyof typeof SORTS;

export function sortFrom(url: URL): SortName {
  const sort = url.searchParams.get('sort');
  return sort && Object.hasOwn(SORTS, sort) ? (sort as SortName) : 'newest';
}

export function sortCatalogue(entries: CatalogueEntry[], sort: SortName) {
  const newest = (a: CatalogueEntry, b: CatalogueEntry) =>
    b.createdAt.localeCompare(a.createdAt) || a.rank - b.rank;
  /** By a number, with the works that have none (on request, unmeasured) always last. */
  const by =
    (pick: (entry: CatalogueEntry) => number | null, way: 1 | -1) =>
    (a: CatalogueEntry, b: CatalogueEntry) => {
      const x = pick(a) || null;
      const y = pick(b) || null;
      if (x === null || y === null)
        return x === y ? newest(a, b) : x === null ? 1 : -1;
      return (x - y) * way || newest(a, b);
    };
  const order = {
    newest,
    'price-low': by((entry) => entry.price, 1),
    'price-high': by((entry) => entry.price, -1),
    small: by((entry) => entry.longestCm, 1),
    large: by((entry) => entry.longestCm, -1),
  };
  return [...entries].sort(order[sort]);
}

export function pageOf<T>(list: T[], requested: number, perPage: number) {
  const pages = Math.max(1, Math.ceil(list.length / perPage));
  const page = Math.min(Math.max(1, Math.floor(requested) || 1), pages);
  return {
    items: list.slice((page - 1) * perPage, page * perPage),
    page,
    pages,
    total: list.length,
  };
}

/** The list with one choice added, or taken away if it was there. */
export function toggled<T extends string>(list: T[], value: T): T[] {
  const rest = list.filter((item) => !same(item, value));
  return rest.length === list.length ? [...list, value] : rest;
}

export interface FilterPill {
  key: keyof CatalogueFilters;
  label: string;
  /** What to change to take this one filter off. */
  without: Partial<CatalogueFilters>;
}

/** The filters in force, as pills that each know how to remove themselves. */
export function activeFilters(filters: CatalogueFilters): FilterPill[] {
  const pills: FilterPill[] = [];
  const several = <K extends keyof CatalogueFilters>(
    key: K,
    labelOf: (value: string) => string,
  ) => {
    for (const value of filters[key] as string[])
      pills.push({
        key,
        label: labelOf(value),
        without: {[key]: toggled(filters[key] as string[], value)},
      });
  };
  if (filters.tag)
    pills.push({key: 'tag', label: filters.tag, without: {tag: ''}});
  if (filters.available)
    pills.push({
      key: 'available',
      label: 'Available',
      without: {available: false},
    });
  if (filters.firstCollector)
    pills.push({
      key: 'firstCollector',
      label: 'First collector',
      without: {firstCollector: false},
    });
  several('size', (value) => SIZE_LABELS[value as SizeBand]);
  several('orientation', (value) => ORIENTATION_LABELS[value as Orientation]);
  several('price', (value) => PRICE_BANDS[value as PriceBand].label);
  several('framing', (value) => FRAMING_LABELS[value as Framing]);
  several('closer', (value) => CLOSER_LABELS[value as Closer].label);
  for (const key of LIST_KEYS) several(key, (value) => value);
  if (filters.minWidth)
    pills.push({
      key: 'minWidth',
      label: `At least ${filters.minWidth} cm wide`,
      without: {minWidth: null},
    });
  if (filters.maxWidth)
    pills.push({
      key: 'maxWidth',
      label: `Up to ${filters.maxWidth} cm wide`,
      without: {maxWidth: null},
    });
  if (filters.maxHeight)
    pills.push({
      key: 'maxHeight',
      label: `Up to ${filters.maxHeight} cm high`,
      without: {maxHeight: null},
    });
  if (filters.aboveWidth)
    pills.push({
      key: 'aboveWidth',
      label: `Fits a ${filters.aboveWidth} cm ${filters.above}`,
      without: {aboveWidth: null, above: 'wall'},
    });
  return pills;
}

/** The /collections/all address for these filters, sort and page; defaults are left out. */
export function catalogueHref(
  filters: CatalogueFilters,
  sort: SortName,
  page = 1,
) {
  const params = new URLSearchParams();
  const each = (name: string, values: string[]) => {
    for (const value of values) params.append(name, slugOf(value));
  };
  if (filters.tag) params.set('tag', filters.tag);
  if (filters.available) params.set('available', '1');
  if (filters.kind) params.set('kind', filters.kind);
  if (filters.firstCollector) params.set('first', '1');
  each('size', filters.size);
  each('orientation', filters.orientation);
  each('price', filters.price);
  each('framing', filters.framing);
  each('look', filters.closer);
  for (const key of LIST_KEYS) each(LIST_FACETS[key].param, filters[key]);
  if (filters.minWidth) params.set('wmin', String(filters.minWidth));
  if (filters.maxWidth) params.set('w', String(filters.maxWidth));
  if (filters.maxHeight) params.set('h', String(filters.maxHeight));
  if (filters.aboveWidth) {
    params.set('across', String(filters.aboveWidth));
    if (filters.above !== 'wall') params.set('above', filters.above);
  }
  if (sort !== 'newest') params.set('sort', sort);
  if (page > 1) params.set('page', String(page));
  const query = params.toString();
  return `/collections/all${query ? `?${query}` : ''}`;
}
