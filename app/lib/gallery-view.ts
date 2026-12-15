/**
 * Which facets the gallery shows, and what happens when the visitor changes kind.
 *
 * Sculpture is not a painting with a third dimension; it is filtered by different things
 * (brief 4.3). Medium is headed **Material** and lists only sculpture materials. Two groups
 * appear that exist nowhere else — **Where it sits** and **Indoors or out**. And four groups are
 * hidden, because they are meaningless: a terracotta pot has no surface it was painted on, no
 * orientation, no framing, and nothing to hang above a sofa.
 *
 * The part that is easy to get wrong, and the reason this is a module with tests rather than a
 * few conditionals in a component, is **what happens on the way between kinds**. A visitor who
 * filters sculpture to "Floor" and then switches to Paintings would otherwise carry a filter no
 * painting can satisfy, and the gallery would show nothing at all with no sign of why. The same
 * in reverse: an orientation chosen among paintings empties the sculpture view.
 *
 * So changing kind drops exactly the filters that do not apply to the kind being entered, and
 * keeps the ones that do — mood, price, colour, tradition and place all survive the move, because
 * they mean the same thing on either side.
 */

import type {CatalogueFilters} from '~/lib/catalogue';
import {KINDS, type KindSlug} from '~/lib/navigation';

/** Every facet group the gallery can show. */
export type FacetGroup =
  | 'place'
  | 'mood'
  | 'occasion'
  | 'season'
  | 'medium'
  | 'surface'
  | 'size'
  | 'orientation'
  | 'price'
  | 'colour'
  | 'framing'
  | 'closer'
  | 'subject'
  | 'wheresits'
  | 'indoors'
  | 'fitsabove';

/** Shown for every kind, and when no kind is chosen. */
const ALWAYS: FacetGroup[] = [
  'place',
  'mood',
  'occasion',
  'season',
  'medium',
  'size',
  'price',
  'colour',
  'closer',
  'subject',
];

/** Only for sculpture. */
const SCULPTURE_ONLY: FacetGroup[] = ['wheresits', 'indoors'];

/** Hidden for sculpture, shown for everything else. */
const NOT_SCULPTURE: FacetGroup[] = [
  'surface',
  'orientation',
  'framing',
  'fitsabove',
];

export function isSculpture(kind: string): boolean {
  return kind.trim().toLowerCase().startsWith('sculpt');
}

/**
 * The facet groups to show, in the order the sidebar lists them.
 *
 * With no kind chosen — the "All works" view — the sculpture-only groups stay hidden rather than
 * showing beside paintings they cannot describe, while the shared ones all show.
 */
export function facetsForKind(kind: string): FacetGroup[] {
  const order: FacetGroup[] = [
    'place',
    'mood',
    'occasion',
    'season',
    'medium',
    'surface',
    'size',
    'wheresits',
    'indoors',
    'orientation',
    'fitsabove',
    'price',
    'colour',
    'framing',
    'closer',
    'subject',
  ];

  const shown = new Set<FacetGroup>(ALWAYS);
  if (isSculpture(kind)) {
    for (const group of SCULPTURE_ONLY) shown.add(group);
  } else {
    for (const group of NOT_SCULPTURE) shown.add(group);
  }

  return order.filter((group) => shown.has(group));
}

/** "Material" for sculpture, "Medium" for everything else. */
export function mediumHeadingFor(kind: string): string {
  return isSculpture(kind) ? 'Material' : 'Medium';
}

/**
 * The filters that survive a move to a new kind.
 *
 * Anything the new kind cannot describe is dropped, so the visitor never lands on an empty
 * gallery holding a filter the view does not even show them.
 */
export function clearFiltersForKind(
  filters: CatalogueFilters,
  kind: string,
): CatalogueFilters {
  const next: CatalogueFilters = {...filters, kind};

  if (isSculpture(kind)) {
    // A sculpture has no surface it was painted on, and no orientation on a wall.
    next.surface = '';
    next.orientation = null;
    next.framed = null;
    next.readyToHang = null;
  } else {
    next.whereItSits = '';
    next.indoorsOutdoors = '';
  }

  return next;
}

/** The sculpture materials, which is all Material offers (brief 3.2). */
export const SCULPTURE_MATERIALS = [
  'Terracotta',
  'Brass and metal',
  'Stone',
  'Bamboo and wood',
] as const;

/** Where a piece sits, sculpture only. */
export const WHERE_IT_SITS = [
  'Table or shelf',
  'Floor',
  'Plinth or stand',
  'On a wall',
] as const;

export const INDOORS_OUTDOORS = ['Indoors', 'Outdoors as well'] as const;

/** The kind a slug names, or null for "All works". */
export function kindFromSlug(slug: string): (typeof KINDS)[number] | null {
  return KINDS.find((kind) => kind.slug === slug) ?? null;
}
