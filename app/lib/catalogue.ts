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

export const ARTWORK_CARD_FRAGMENT = `#graphql
  fragment ArtworkCard on Product {
    id
    handle
    title
    vendor
    productType
    availableForSale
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

/** "Acrylic on canvas, 2024" or whatever part of it is known. */
export function captionOf(product: ArtworkCardData) {
  const medium = namesOf(product.mediums).join(', ') || product.productType;
  return [medium, product.year?.value].filter(Boolean).join(', ');
}

/** Storefront API sort keys, by the name the visitor chooses. */
export const SORTS = {
  featured: {label: 'Featured', sortKey: 'BEST_SELLING', reverse: false},
  newest: {label: 'Newest', sortKey: 'CREATED_AT', reverse: true},
  'price-low': {label: 'Price, low to high', sortKey: 'PRICE', reverse: false},
  'price-high': {label: 'Price, high to low', sortKey: 'PRICE', reverse: true},
} as const;

export type SortName = keyof typeof SORTS;

export function sortFrom(url: URL): SortName {
  const sort = url.searchParams.get('sort');
  return sort && sort in SORTS ? (sort as SortName) : 'featured';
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
  surface: string;
  framed: boolean | null;
  readyToHang: boolean | null;
  whereItSits: string[];
  indoorsOutdoors: string[];
  size: SizeBand | null;
  orientation: Orientation | null;
  mediums: string[];
  traditions: string[];
  colours: Array<{name: string; swatch: string | null}>;
  tags: string[];
  price: number;
  createdAt: string;
  /** Position in Shopify's best-selling order, for "Featured". */
  rank: number;
}

export function catalogueEntry(
  work: ArtworkCardData,
  extra: {
    traditions: string[];
    colours?: Array<{name: string; swatch: string | null}>;
    tags: string[];
    createdAt: string;
    rank: number;
  },
): CatalogueEntry {
  const heightCm = numberOf(work.heightCm);
  const widthCm = numberOf(work.widthCm);
  const dims =
    heightCm && widthCm && heightCm > 0 && widthCm > 0
      ? {heightCm, widthCm, depthCm: numberOf(work.depthCm)}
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
    surface:
      (work.surface?.reference && 'field' in work.surface.reference
        ? (work.surface.reference.field?.value ?? '')
        : '') || '',
    framed: boolOf(work.framed),
    readyToHang: boolOf(work.readyToHang),
    whereItSits: listOf(work.whereItSits),
    indoorsOutdoors: listOf(work.indoorsOutdoors),
    size: dims ? sizeBandOf(dims) : null,
    orientation: dims ? orientationOf(dims) : null,
    mediums: namesOf(work.mediums),
    traditions: extra.traditions,
    colours: extra.colours ?? [],
    tags: extra.tags,
    price: Number(work.priceRange.minVariantPrice.amount) || 0,
    createdAt: extra.createdAt,
    rank: extra.rank,
  };
}

export interface CatalogueFilters {
  tag: string;
  available: boolean;
  /**
   * One of the four kinds of work. Matched against the product type by handle, so that the
   * header's four names work whether or not anyone has made the matching collection in Shopify.
   */
  kind: string;
  /** Works by artists nobody has bought from here yet, and who agreed to be shown that way. */
  firstCollector: boolean;
  size: SizeBand | null;
  orientation: Orientation | null;
  medium: string;
  surface: string;
  tradition: string;
  colour: string;
  framed: boolean | null;
  readyToHang: boolean | null;
  /** Sculpture only: hidden, and cleared, for every other kind. */
  whereItSits: string;
  indoorsOutdoors: string;
}

const text = (value: string | null) => value?.trim().slice(0, 60) ?? '';
/** A tri-state from the address: "1" is yes, "0" is no, anything else is "did not ask". */
const flag = (value: string | null) =>
  value === '1' ? true : value === '0' ? false : null;

/** Filters from the address bar. Anything not recognised is ignored, never an error. */
export function parseCatalogueFilters(
  params: URLSearchParams,
): CatalogueFilters {
  const size = params.get('size');
  const orientation = params.get('orientation');
  return {
    tag: text(params.get('tag')),
    available: params.get('available') === '1',
    kind: text(params.get('kind')),
    firstCollector: params.get('first') === '1',
    size: size && size in SIZE_LABELS ? (size as SizeBand) : null,
    orientation:
      orientation && orientation in ORIENTATION_LABELS
        ? (orientation as Orientation)
        : null,
    medium: text(params.get('medium')),
    surface: text(params.get('surface')),
    tradition: text(params.get('tradition')),
    colour: text(params.get('colour') ?? params.get('color')),
    framed: flag(params.get('framed')),
    readyToHang: flag(params.get('ready')),
    whereItSits: text(params.get('sits')),
    indoorsOutdoors: text(params.get('indoors')),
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

/** "Textile & craft" and "textile-craft" are the same kind written two ways. */
export function kindHandle(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const same = (a: string, b: string) =>
  a.localeCompare(b, 'en-IN', {sensitivity: 'base'}) === 0;
const includes = (list: string[], value: string) =>
  list.some((item) => same(item, value));

type FacetKey = Exclude<keyof CatalogueFilters, never>;

/** Whether an entry passes every filter, optionally ignoring one (for that facet's counts). */
function passes(
  entry: CatalogueEntry,
  filters: CatalogueFilters,
  ignore?: FacetKey,
) {
  if (ignore !== 'tag' && filters.tag && !includes(entry.tags, filters.tag))
    return false;
  if (ignore !== 'available' && filters.available && !entry.available)
    return false;
  // By handle, so "textile-craft" in the address matches the product type "Textile & craft".
  if (
    ignore !== 'kind' &&
    filters.kind &&
    kindHandle(entry.kind) !== kindHandle(filters.kind)
  )
    return false;
  if (ignore !== 'size' && filters.size && entry.size !== filters.size)
    return false;
  if (
    ignore !== 'orientation' &&
    filters.orientation &&
    entry.orientation !== filters.orientation
  )
    return false;
  if (
    ignore !== 'medium' &&
    filters.medium &&
    !includes(entry.mediums, filters.medium)
  )
    return false;
  if (
    ignore !== 'surface' &&
    filters.surface &&
    !same(entry.surface, filters.surface)
  )
    return false;
  if (
    ignore !== 'framed' &&
    filters.framed !== null &&
    entry.framed !== filters.framed
  )
    return false;
  if (
    ignore !== 'readyToHang' &&
    filters.readyToHang !== null &&
    entry.readyToHang !== filters.readyToHang
  )
    return false;
  if (
    ignore !== 'whereItSits' &&
    filters.whereItSits &&
    !includes(entry.whereItSits, filters.whereItSits)
  )
    return false;
  if (
    ignore !== 'indoorsOutdoors' &&
    filters.indoorsOutdoors &&
    !includes(entry.indoorsOutdoors, filters.indoorsOutdoors)
  )
    return false;
  if (
    ignore !== 'tradition' &&
    filters.tradition &&
    !includes(entry.traditions, filters.tradition)
  )
    return false;
  if (
    ignore !== 'colour' &&
    filters.colour &&
    !includes(
      entry.colours.map((c) => c.name),
      filters.colour,
    )
  )
    return false;
  return true;
}

export function filterCatalogue(
  entries: CatalogueEntry[],
  filters: CatalogueFilters,
) {
  /*
   * "Be their first collector" is the one filter that cannot be decided one work at a time: it
   * asks whether the *artist* has ever sold here, which is a fact about the whole catalogue. So
   * the set is worked out once, from everything, and then each work is checked against it.
   *
   * From everything, not from what the other filters leave: an artist whose only sold work is a
   * sculpture has still sold, even while you are looking at paintings.
   */
  const first = filters.firstCollector ? firstCollectorArtists(entries) : null;

  return entries.filter(
    (entry) =>
      passes(entry, filters) &&
      (!first ||
        (entry.artistHandle !== null && first.has(entry.artistHandle))),
  );
}

export interface FacetOption {
  value: string;
  label: string;
  count: number;
  /** A colour option's swatch, "#rrggbb". */
  swatch?: string | null;
}

const HEX = /^#[0-9a-f]{6}$/i;

function tally(values: string[][]): FacetOption[] {
  const counts = new Map<string, FacetOption>();
  for (const list of values) {
    for (const value of new Set(list.map((v) => v.trim()).filter(Boolean))) {
      const key = value.toLowerCase();
      const entry = counts.get(key) ?? {value, label: value, count: 0};
      entry.count += 1;
      counts.set(key, entry);
    }
  }
  return [...counts.values()].sort(
    (a, b) => b.count - a.count || a.label.localeCompare(b.label, 'en-IN'),
  );
}

/**
 * Options for each facet with how many works each would show, counted with every *other* filter
 * applied: choosing "Large" still shows how many portraits there are among the large works.
 */
export function catalogueFacets(
  entries: CatalogueEntry[],
  filters: CatalogueFilters,
) {
  const without = (key: FacetKey) =>
    entries.filter((entry) => passes(entry, filters, key));
  const ordered = <T extends string>(
    labels: Record<T, string>,
    list: CatalogueEntry[],
    pick: (entry: CatalogueEntry) => T | null,
  ): FacetOption[] =>
    (Object.keys(labels) as T[])
      .map((value) => ({
        value,
        label: labels[value],
        count: list.filter((entry) => pick(entry) === value).length,
      }))
      .filter((option) => option.count > 0);
  return {
    available: without('available').filter((entry) => entry.available).length,
    size: ordered(SIZE_LABELS, without('size'), (entry) => entry.size),
    orientation: ordered(
      ORIENTATION_LABELS,
      without('orientation'),
      (entry) => entry.orientation,
    ),
    medium: tally(without('medium').map((entry) => entry.mediums)),
    tradition: tally(without('tradition').map((entry) => entry.traditions)),
    colour: (() => {
      const list = without('colour');
      const swatches = new Map<string, string>();
      for (const entry of list)
        for (const colour of entry.colours)
          if (colour.swatch && HEX.test(colour.swatch))
            swatches.set(colour.name.toLowerCase(), colour.swatch);
      return tally(list.map((entry) => entry.colours.map((c) => c.name))).map(
        (option) => ({
          ...option,
          swatch: swatches.get(option.value.toLowerCase()) ?? null,
        }),
      );
    })(),
  };
}

export function sortCatalogue(entries: CatalogueEntry[], sort: SortName) {
  const list = [...entries];
  if (sort === 'newest')
    list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  else if (sort === 'price-low') list.sort((a, b) => a.price - b.price);
  else if (sort === 'price-high') list.sort((a, b) => b.price - a.price);
  else list.sort((a, b) => a.rank - b.rank);
  return list;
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

/** The filters in force, as pills that each know how to remove themselves. */
export function activeFilters(filters: CatalogueFilters) {
  const pills: Array<{key: keyof CatalogueFilters; label: string}> = [];
  if (filters.tag) pills.push({key: 'tag', label: filters.tag});
  if (filters.available) pills.push({key: 'available', label: 'Available'});
  if (filters.size) pills.push({key: 'size', label: SIZE_LABELS[filters.size]});
  if (filters.orientation)
    pills.push({
      key: 'orientation',
      label: ORIENTATION_LABELS[filters.orientation],
    });
  if (filters.medium) pills.push({key: 'medium', label: filters.medium});
  if (filters.surface) pills.push({key: 'surface', label: filters.surface});
  if (filters.framed !== null)
    pills.push({key: 'framed', label: filters.framed ? 'Framed' : 'Unframed'});
  if (filters.readyToHang !== null)
    pills.push({
      key: 'readyToHang',
      label: filters.readyToHang ? 'Ready to hang' : 'Not ready to hang',
    });
  if (filters.whereItSits)
    pills.push({key: 'whereItSits', label: filters.whereItSits});
  if (filters.indoorsOutdoors)
    pills.push({key: 'indoorsOutdoors', label: filters.indoorsOutdoors});
  if (filters.tradition)
    pills.push({key: 'tradition', label: filters.tradition});
  if (filters.colour) pills.push({key: 'colour', label: filters.colour});
  return pills;
}

/** The /collections/all address for these filters, sort and page; defaults are left out. */
export function catalogueHref(
  filters: CatalogueFilters,
  sort: SortName,
  page = 1,
) {
  const params = new URLSearchParams();
  if (filters.tag) params.set('tag', filters.tag);
  if (filters.available) params.set('available', '1');
  if (filters.size) params.set('size', filters.size);
  if (filters.orientation) params.set('orientation', filters.orientation);
  if (filters.kind) params.set('kind', filters.kind);
  if (filters.firstCollector) params.set('first', '1');
  if (filters.medium) params.set('medium', filters.medium);
  if (filters.surface) params.set('surface', filters.surface);
  if (filters.framed !== null) params.set('framed', filters.framed ? '1' : '0');
  if (filters.readyToHang !== null)
    params.set('ready', filters.readyToHang ? '1' : '0');
  if (filters.whereItSits) params.set('sits', filters.whereItSits);
  if (filters.indoorsOutdoors) params.set('indoors', filters.indoorsOutdoors);
  if (filters.tradition) params.set('tradition', filters.tradition);
  if (filters.colour) params.set('colour', filters.colour);
  if (sort !== 'featured') params.set('sort', sort);
  if (page > 1) params.set('page', String(page));
  const query = params.toString();
  return `/collections/all${query ? `?${query}` : ''}`;
}

export const NO_FILTERS: CatalogueFilters = {
  tag: '',
  available: false,
  kind: '',
  firstCollector: false,
  surface: '',
  framed: null,
  readyToHang: null,
  whereItSits: '',
  indoorsOutdoors: '',
  size: null,
  orientation: null,
  medium: '',
  tradition: '',
  colour: '',
};
