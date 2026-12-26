/**
 * The garland of eight names in the header, and the four dropdowns beneath it.
 *
 * Written out from the build brief (ticket #18, section 4.1) rather than inferred, because the
 * columns differ from kind to kind in ways that are easy to get subtly wrong: Drawings has "What
 * is in it" where Paintings has "Traditions", Sculpture replaces Medium with Material and carries
 * its own two traditions, and Textile & craft leads with Crafts.
 *
 * Every link is a real gallery URL with query parameters, never a client-side filter, so that any
 * choice a visitor makes can be shared, bookmarked and indexed. On the live site the menu itself
 * comes from Shopify's `main-menu` (brief 3.3); this file is what that menu is seeded from and
 * what the site falls back to, so the header is never empty while the menu is being set up.
 *
 * Trade and Verify a work are deliberately absent: Verify lives in the top line and the footer,
 * Trade in the footer.
 */

/** The four kinds of work, which are also the four dropdowns and the four product types. */
export const KINDS = [
  {slug: 'paintings', label: 'Paintings', productType: 'Painting'},
  {slug: 'drawings', label: 'Drawings', productType: 'Drawing'},
  {slug: 'sculpture', label: 'Sculpture', productType: 'Sculpture'},
  {
    slug: 'textile-craft',
    label: 'Textile & craft',
    productType: 'Textile & craft',
  },
] as const;

export type KindSlug = (typeof KINDS)[number]['slug'];

/**
 * Narrow a list of navigation names to the kinds that have an available work (brief 2.10),
 * leaving everything that is not a kind -- Traditions, Garlands, Artists, Journal -- alone.
 *
 * Lives here rather than beside the query that answers the question, because the header renders
 * on the client too and a `.server` module would never reach it.
 *
 * `shown` of null or undefined means we never found out: the query failed, or this is a context
 * with no loader data. Then nothing is hidden, because a navigation that quietly loses half its
 * names is worse than one that offers a name with nothing behind it.
 */
export function visibleNames<T extends {kind?: KindSlug}>(
  names: T[],
  shown: readonly KindSlug[] | null | undefined,
): T[] {
  if (!shown) return names;
  return names.filter((name) => !name.kind || shown.includes(name.kind));
}

export interface NavLinkItem {
  label: string;
  to: string;
  /** Set on the last link of a column, which is styled as a quiet all-caps "see everything". */
  all?: boolean;
}

export interface NavColumn {
  heading: string;
  links: NavLinkItem[];
}

export interface NavName {
  label: string;
  to: string;
  /** Absent for the four names that are only links (Traditions, Garlands, Artists, Journal). */
  kind?: KindSlug;
  columns?: NavColumn[];
}

/** `/collections/paintings?tradition=madhubani`, built in one place so the shape never varies. */
export function kindUrl(
  kind: KindSlug,
  params: Record<string, string> = {},
): string {
  const search = new URLSearchParams(params).toString();
  return `/collections/${kind}${search ? `?${search}` : ''}`;
}

/** A handle from a display name, the same way the Shopify admin would make one. */
export function handleOf(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function filterColumn(
  heading: string,
  kind: KindSlug,
  param: string,
  values: readonly string[],
): NavColumn {
  return {
    heading,
    links: values.map((value) => ({
      label: value,
      to: kindUrl(kind, {[param]: handleOf(value)}),
    })),
  };
}

/** The eight moods, from the metafield's own choices (brief 3.2). */
export const MOODS = [
  'Love',
  'Joy',
  'Calm',
  'Wonder',
  'Devotion',
  'Courage',
  'Longing',
  'Playful',
] as const;

/**
 * The nine rasas, which file the Journal's stories (brief 4.8).
 *
 * Not the same list as MOODS above, and deliberately so: MOODS is how a buyer picks a *work* and
 * is in plain English because it is a shopping filter. The rasas are how a *story* is filed, and
 * they keep their own names because they are the names the tradition uses. The gloss is there so
 * nobody has to already know them, which is the same reason the Journal shows both.
 */
export const RASAS = [
  {name: 'Shringara', gloss: 'love'},
  {name: 'Hasya', gloss: 'laughter'},
  {name: 'Karuna', gloss: 'compassion'},
  {name: 'Raudra', gloss: 'anger'},
  {name: 'Veera', gloss: 'courage'},
  {name: 'Bhayanaka', gloss: 'fear'},
  {name: 'Bibhatsa', gloss: 'disgust'},
  {name: 'Adbhuta', gloss: 'wonder'},
  {name: 'Shanta', gloss: 'peace'},
] as const;

/** What is in the work. "What's in the work" in the filters, "What is in it" in the menu. */
export const SUBJECTS = [
  'Birds and creatures',
  'Rivers and water',
  'Gods and stories',
  'Faces and people',
  'Everyday life',
  'Trees and flowers',
  'Pure colour',
] as const;

/** What a buyer might be buying it for, from the metafield's own choices. */
export const OCCASIONS = [
  'A new home',
  'A wedding',
  'Festive gifting',
  'A new baby',
  'An anniversary',
  'A retirement',
  'The office',
] as const;

/** Where a piece sits, sculpture only. */
export const WHERE_IT_SITS = [
  'Table or shelf',
  'Floor',
  'Plinth or stand',
  'On a wall',
] as const;

export const INDOORS_OUTDOORS = ['Indoors', 'Outdoors as well'] as const;

/** The six ritus, in their order through the year. */
export const SEASONS = [
  {
    name: 'Vasant',
    gloss: 'spring',
    from: 'mid-March',
    months: 'Chaitra and Vaishakh',
  },
  {
    name: 'Grishma',
    gloss: 'summer',
    from: 'mid-May',
    months: 'Jyeshtha and Ashadh',
  },
  {
    name: 'Varsha',
    gloss: 'monsoon',
    from: 'mid-July',
    months: 'Shravan and Bhadrapad',
  },
  {
    name: 'Sharad',
    gloss: 'early autumn',
    from: 'mid-September',
    months: 'Ashwin and Kartik',
  },
  {
    name: 'Hemant',
    gloss: 'early winter',
    from: 'mid-November',
    months: 'Margashirsh and Paush',
  },
  {
    name: 'Shishir',
    gloss: 'late winter',
    from: 'mid-January',
    months: 'Magh and Phalgun',
  },
] as const;

/**
 * "Ways in" closes every dropdown. The same four everywhere, because they are ways of starting
 * when you do not yet know what you want, and that does not change with the kind of work.
 */
function waysIn(kind: KindSlug): NavColumn {
  return {
    heading: 'Ways in',
    links: [
      {label: 'Be their first collector', to: kindUrl(kind, {first: '1'})},
      {label: 'Under ₹30,000', to: kindUrl(kind, {under: '30000'})},
      ...(kind === 'sculpture'
        ? []
        : [{label: 'Ready to hang', to: kindUrl(kind, {ready: '1'})}]),
      {label: 'Find by place on the map', to: kindUrl(kind, {map: 'open'})},
    ],
  };
}

/**
 * The last column of each panel: the newest work of that kind, then everything of that kind.
 * "Newly arrived" fills itself from the catalogue (brief 3.3), so it is a link, not a list.
 */
function tail(kind: KindSlug, label: string): NavColumn {
  return {
    heading: 'Newly arrived',
    links: [
      {label: 'The newest work', to: kindUrl(kind, {sort: 'newest'})},
      {label: `All ${label.toLowerCase()}`, to: kindUrl(kind), all: true},
    ],
  };
}

export const NAV_NAMES: NavName[] = [
  {
    label: 'Paintings',
    kind: 'paintings',
    to: kindUrl('paintings'),
    columns: [
      {
        heading: 'Traditions',
        links: [
          ...[
            'Madhubani',
            'Gond',
            'Pattachitra',
            'Pichwai',
            'Warli',
            'Kalighat',
            'Pahari and Rajput miniatures',
          ].map((name) => ({
            label: name,
            to: kindUrl('paintings', {tradition: handleOf(name)}),
          })),
          {label: 'All traditions', to: '/traditions', all: true},
        ],
      },
      filterColumn('Medium', 'paintings', 'medium', [
        'Acrylic',
        'Oil',
        'Watercolour',
        'Gouache',
        'Natural pigment',
        'Mixed media',
      ]),
      filterColumn('Mood', 'paintings', 'mood', MOODS),
      waysIn('paintings'),
      tail('paintings', 'Paintings'),
    ],
  },
  {
    label: 'Drawings',
    kind: 'drawings',
    to: kindUrl('drawings'),
    columns: [
      filterColumn('Medium', 'drawings', 'medium', [
        'Ink',
        'Charcoal',
        'Watercolour',
        'Gouache',
        'Natural pigment',
        'Mixed media',
      ]),
      filterColumn('What is in it', 'drawings', 'subject', SUBJECTS),
      filterColumn('Mood', 'drawings', 'mood', MOODS),
      waysIn('drawings'),
      tail('drawings', 'Drawings'),
    ],
  },
  {
    label: 'Sculpture',
    kind: 'sculpture',
    to: kindUrl('sculpture'),
    columns: [
      filterColumn('Material', 'sculpture', 'material', [
        'Terracotta',
        'Brass and metal',
        'Stone',
        'Bamboo and wood',
      ]),
      {
        heading: 'Traditions',
        links: [
          {label: 'Dhokra', to: kindUrl('sculpture', {tradition: 'dhokra'})},
          {
            label: 'Longpi pottery',
            to: kindUrl('sculpture', {tradition: 'longpi-pottery'}),
          },
          {label: 'All traditions', to: '/traditions', all: true},
        ],
      },
      {
        heading: 'Size',
        links: [
          {
            label: 'Small, under 45 cm',
            to: kindUrl('sculpture', {size: 'small'}),
          },
          {
            label: 'Medium, 45 to 90 cm',
            to: kindUrl('sculpture', {size: 'medium'}),
          },
          {
            label: 'Large, 90 to 150 cm',
            to: kindUrl('sculpture', {size: 'large'}),
          },
          {label: 'Over 150 cm', to: kindUrl('sculpture', {size: 'oversized'})},
        ],
      },
      waysIn('sculpture'),
      tail('sculpture', 'Sculpture'),
    ],
  },
  {
    label: 'Textile & craft',
    kind: 'textile-craft',
    to: kindUrl('textile-craft'),
    columns: [
      {
        heading: 'Crafts',
        links: [
          'Phulkari',
          'Kantha',
          'Kalamkari',
          'Mata ni Pachedi',
          'Lippan kaam',
        ].map((name) => ({
          label: name,
          to: kindUrl('textile-craft', {tradition: handleOf(name)}),
        })),
      },
      filterColumn('Made by', 'textile-craft', 'medium', [
        'Embroidery',
        'Natural pigment',
        'Ink',
        'Mixed media',
      ]),
      filterColumn('Mood', 'textile-craft', 'mood', MOODS),
      waysIn('textile-craft'),
      tail('textile-craft', 'Textile & craft'),
    ],
  },
  {label: 'Traditions', to: '/traditions'},
  {label: 'Garlands', to: '/garlands'},
  {label: 'Artists', to: '/artists'},
  {label: 'Journal', to: '/journal'},
];

/** The footer, one list per column (brief 3.3 and 4.1). */
export const FOOTER_COLUMNS = [
  {
    heading: 'The gallery',
    links: [
      {label: 'All works', to: '/collections/all'},
      {label: 'Traditions', to: '/traditions'},
      {label: 'Garlands', to: '/garlands'},
      {label: 'Artists', to: '/artists'},
      {label: 'Journal', to: '/journal'},
      {label: 'Verify a work', to: '/verify'},
    ],
  },
  {
    heading: 'Buying',
    links: [
      {label: 'Find by feeling', to: '/find'},
      {label: 'Fits a wall', to: '/find?mode=wall'},
      {label: 'Commissions', to: '/commissions'},
      {label: 'Guides', to: '/guides'},
      {label: 'Shipping and returns', to: '/policies/shipping-policy'},
      {label: 'Terms of sale', to: '/policies/terms-of-service'},
    ],
  },
  {
    heading: 'Professionals',
    note: 'For interior designers, architects and hotels',
    links: [{label: 'Trade programme', to: '/trade'}],
  },
] as const;
