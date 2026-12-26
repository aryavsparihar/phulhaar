/**
 * The store's schema, as data.
 *
 * Shopify's admin lets you click metafields into existence, and a store built that way has no
 * record of why any field is the type it is, no way to rebuild it, and no way to tell a
 * development store from production. So every metafield definition, metaobject definition and
 * taxonomy entry Phulhaar needs is declared here and applied by `scripts/shopify-setup.ts`, which
 * is idempotent: running it against a fresh store creates everything, and running it again changes
 * only what has drifted.
 *
 * Two constraints shape most of the choices below.
 *
 * Shopify's free Search & Discovery app can only build a storefront filter from a metafield whose
 * type is single line text, a list of single line text, decimal, integer, true/false, a metaobject
 * reference or a list of metaobject references -- and only from a value actually stored on the
 * product. Anything a buyer filters on therefore has one of those types, and anything derived
 * (orientation, size band) is computed on the way in rather than at render time.
 *
 * A store may have up to 25 filters in all, which is fewer than the facets in the brief, so
 * docs/DATA-MODEL.md records which ones are filters and which are shown but not filtered.
 *
 * Taxonomies are metaobjects rather than plain text because a metaobject carries a display name
 * separately from its handle. That lets "Textile and fibre" read properly on the page while the
 * handle stays `textile-and-fibre`, lets a tradition gain a description later without touching
 * every artwork, and is the only way Search & Discovery will render a colour swatch filter.
 */

import {SITE_METAOBJECTS, siteMetaobjectTypes} from './site-content.ts';

/**
 * The definitions that let the gallery edit the site itself live next door, in site-content.ts,
 * and are re-exported here so the setup script has one place to read the whole schema from.
 */
export {SITE_METAOBJECTS, siteMetaobjectTypes};

/** Everything Phulhaar adds to products lives under one namespace, so nothing collides. */
export const NAMESPACE = 'phulhaar';

/** The Admin API version this script is written against. */
export const ADMIN_API_VERSION = '2026-10';

// ---------------------------------------------------------------------------
// Taxonomies
// ---------------------------------------------------------------------------

export interface TaxonomyEntry {
  handle: string;
  name: string;
}

export interface TaxonomyDefinition {
  /** The metaobject type, which is also what a metafield references. */
  type: string;
  name: string;
  description: string;
  /** Seeded on first run. Staff may add more in the admin; the script never deletes. */
  entries: TaxonomyEntry[];
  /** A colour swatch, for the colour taxonomy only. */
  withColour?: boolean;
  /**
   * Fields beyond the name. Only Tradition has any: it carries everything the map needs, which
   * is why adding a flower is a matter of filling in one admin form rather than a code change
   * (brief 6.3).
   */
  extraFields?: FieldDefinition[];
}

/** Turn a display name into a handle, the same way for every taxonomy. */
function handleFor(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function entries(...names: string[]): TaxonomyEntry[] {
  return names.map((name) => ({handle: handleFor(name), name}));
}

export const TAXONOMIES: TaxonomyDefinition[] = [
  {
    type: 'phulhaar_category',
    name: 'Artwork category',
    description: 'What kind of work it is. Every artwork has exactly one.',
    /*
     * The GST rate a work inherits when it has none of its own. Paintings and sculptures sit in
     * different slabs, and that split follows the category, so setting it once here beats typing
     * the same number onto every painting in the catalogue. A work's own `GST rate` still wins.
     */
    extraFields: [
      {
        key: 'gst_rate',
        name: 'GST rate',
        description:
          'The GST percentage for works in this category, as a number: 5, 12, 18. A work with ' +
          'its own GST rate ignores this. Left empty, works here show no tax line until one is ' +
          'set, rather than a guessed one.',
        type: 'number_decimal',
        validations: [
          {name: 'min', value: '0'},
          {name: 'max', value: '100'},
        ],
      },
    ],
    entries: entries(
      'Painting',
      'Drawing',
      'Photography',
      'Sculpture',
      'Printmaking',
      'Digital',
      'Mixed media',
      'Textile and fibre',
      'Craft',
    ),
  },
  {
    type: 'phulhaar_medium',
    name: 'Medium',
    description: 'What the work is made with. A work may have several.',
    entries: entries(
      'Oil',
      'Acrylic',
      'Watercolour',
      'Gouache',
      'Ink',
      'Charcoal',
      'Pastel',
      'Tempera',
      'Natural pigments',
      'Gold leaf',
      'Graphite',
      'Clay',
      'Stone',
      'Bronze',
      'Wood',
      'Thread',
      'Dye',
    ),
  },
  {
    type: 'phulhaar_surface',
    name: 'Surface or support',
    description: 'What the work is made on. Every artwork has one.',
    entries: entries(
      'Canvas',
      'Paper',
      'Handmade paper',
      'Board',
      'Wood',
      'Cloth',
      'Silk',
      'Cotton',
      'Metal',
      'Stone',
      'Terracotta',
      'Wall',
    ),
  },
  {
    type: 'phulhaar_style',
    name: 'Style',
    description: 'How the work reads. A work may have several.',
    entries: entries(
      'Abstract',
      'Figurative',
      'Contemporary',
      'Modern',
      'Folk',
      'Realist',
      'Surreal',
      'Minimal',
      'Narrative',
      'Decorative',
    ),
  },
  {
    type: 'phulhaar_tradition',
    name: 'Indian tradition',
    description:
      'The named tradition a work belongs to, where it belongs to one. This is the taxonomy ' +
      'Phulhaar exists to show properly, so an entry is added only when an artist and staff ' +
      'agree the work genuinely sits in it. It also carries the flower on the map: fill in the ' +
      'latitude and longitude and the flower appears at once (brief 6.3).',
    extraFields: [
      {
        key: 'place',
        name: 'Place',
        description:
          'As it should read under the name on the map card, for example "Shahpura, Bhilwara, ' +
          'Rajasthan".',
        type: 'single_line_text_field',
      },
      {
        key: 'one_line',
        name: 'One line',
        description:
          'One sentence on what it is and who makes it. Shown on the map card.',
        type: 'multi_line_text_field',
      },
      {
        key: 'look_for',
        name: 'Look for',
        description:
          'What to notice in a work of this tradition, in a sentence, for the Traditions page. ' +
          'Fill it in and the tradition joins the list there.',
        type: 'multi_line_text_field',
      },
      {
        key: 'note',
        name: 'Note',
        description:
          'A sentence or two of background, under "Look for" on the Traditions page.',
        type: 'multi_line_text_field',
      },
      {
        key: 'latitude',
        name: 'Latitude',
        description:
          'The home town, in decimal degrees, north positive, to two places. In Google Maps, ' +
          'right-click the town and the first line of the menu shows both numbers.',
        type: 'number_decimal',
        validations: [
          {name: 'min', value: '6'},
          {name: 'max', value: '38'},
        ],
      },
      {
        key: 'longitude',
        name: 'Longitude',
        description:
          'The home town, in decimal degrees, east positive, to two places.',
        type: 'number_decimal',
        validations: [
          {name: 'min', value: '67'},
          {name: 'max', value: '98'},
        ],
      },
      {
        key: 'flower_colour',
        name: 'Flower colour',
        description:
          'The flower on the map. Left empty, the next colour in the map palette is used, which ' +
          'is usually the right answer.',
        type: 'color',
      },
      {
        key: 'card_side',
        name: 'Card side',
        description:
          'Leave on Auto. Choose Left or Right only if the card runs off the edge of the map.',
        type: 'single_line_text_field',
        validations: [{name: 'choices', value: '["auto","left","right"]'}],
      },
      {
        key: 'picture',
        name: 'Picture',
        description: 'For the Traditions page.',
        type: 'file_reference',
        validations: [{name: 'file_type_options', value: '["Image"]'}],
      },
      {
        key: 'long_text',
        name: 'Long text',
        description:
          'Where it comes from and what to look for, for the Traditions page.',
        type: 'rich_text_field',
      },
      {
        key: 'show_on_map',
        name: 'Show on map',
        description:
          'Turn a flower off without losing its history. Deleting the entry would unlink every ' +
          'work that points at it.',
        type: 'boolean',
      },
      {
        key: 'order',
        name: 'Order',
        description: 'Its place in lists. Lowest first.',
        type: 'number_integer',
      },
    ],
    entries: entries(
      'Madhubani',
      'Pichwai',
      'Gond',
      'Warli',
      'Pattachitra',
      'Kalamkari',
      'Tanjore',
      'Kangra',
      'Phad',
      'Kalighat',
      'Mithila',
      'Cheriyal',
      'Bhil',
      'Saura',
      'Kerala mural',
      'Miniature',
    ),
  },
  {
    type: 'phulhaar_subject',
    name: 'Subject',
    description: 'What the work is of. A work may have several.',
    entries: entries(
      'Nature',
      'Devotional',
      'Portrait',
      'Landscape',
      'Figures',
      'Animals',
      'Birds',
      'Flowers',
      'Village life',
      'Festival',
      'Mythology',
      'Architecture',
      'Still life',
      'Abstract forms',
    ),
  },
  {
    type: 'phulhaar_colour',
    name: 'Dominant colour',
    description:
      'The few colours a work actually reads as, extracted from its main image when it is ' +
      'uploaded. A buyer who is furnishing a room filters by this more often than by style.',
    // Search & Discovery renders a swatch filter only from a metaobject with a colour field and a
    // single-value text field for its name, which is why this taxonomy has the extra field.
    withColour: true,
    entries: [
      {handle: 'red', name: 'Red'},
      {handle: 'pink', name: 'Pink'},
      {handle: 'orange', name: 'Orange'},
      {handle: 'yellow', name: 'Yellow'},
      {handle: 'gold', name: 'Gold'},
      {handle: 'green', name: 'Green'},
      {handle: 'blue', name: 'Blue'},
      {handle: 'indigo', name: 'Indigo'},
      {handle: 'violet', name: 'Violet'},
      {handle: 'brown', name: 'Brown'},
      {handle: 'ochre', name: 'Ochre'},
      {handle: 'black', name: 'Black'},
      {handle: 'white', name: 'White'},
      {handle: 'grey', name: 'Grey'},
      {handle: 'multicoloured', name: 'Multicoloured'},
    ],
  },
  {
    type: 'phulhaar_state',
    name: 'State or union territory',
    description:
      'Where a work ships from, and how the artist directory is grouped. Kept as a taxonomy so ' +
      'that "West Bengal" is spelled one way across the whole catalogue.',
    entries: entries(
      'Andhra Pradesh',
      'Arunachal Pradesh',
      'Assam',
      'Bihar',
      'Chhattisgarh',
      'Goa',
      'Gujarat',
      'Haryana',
      'Himachal Pradesh',
      'Jharkhand',
      'Karnataka',
      'Kerala',
      'Madhya Pradesh',
      'Maharashtra',
      'Manipur',
      'Meghalaya',
      'Mizoram',
      'Nagaland',
      'Odisha',
      'Punjab',
      'Rajasthan',
      'Sikkim',
      'Tamil Nadu',
      'Telangana',
      'Tripura',
      'Uttar Pradesh',
      'Uttarakhand',
      'West Bengal',
      'Andaman and Nicobar Islands',
      'Chandigarh',
      'Dadra and Nagar Haveli and Daman and Diu',
      'Delhi',
      'Jammu and Kashmir',
      'Ladakh',
      'Lakshadweep',
      'Puducherry',
    ),
  },
];

// ---------------------------------------------------------------------------
// The artist metaobject, filled from PJK
// ---------------------------------------------------------------------------

export interface FieldDefinition {
  key: string;
  name: string;
  description: string;
  type: string;
  required?: boolean;
  validations?: Array<{name: string; value: string}>;
}

export const ARTIST_METAOBJECT = {
  type: 'phulhaar_artist',
  name: 'Artist',
  description:
    'An artist, as Phulhaar is allowed to show them. Every field here comes from the public ' +
    'profile PJK staff approved, and arrives through the lifecycle webhook rather than being ' +
    'typed in. Nothing identifying beyond a display name and a city is ever stored: no email ' +
    'address, no PAN, no Aadhaar, no bank details.',
  fields: [
    {
      key: 'artist_id',
      name: 'Artist ID',
      description:
        'The ID PJK issued, like AT000123. The join between the two systems.',
      type: 'single_line_text_field',
      required: true,
      validations: [{name: 'regex', value: '^(AT|PT)\\d{6,}$'}],
    },
    {
      key: 'display_name',
      name: 'Display name',
      description:
        'The name the artist wants shown, which is not necessarily their legal name.',
      type: 'single_line_text_field',
      required: true,
    },
    {
      key: 'biography',
      name: 'Biography',
      description: 'The approved biography.',
      type: 'multi_line_text_field',
    },
    {
      key: 'statement',
      name: 'Artist statement',
      description: "The artist's own statement about their work.",
      type: 'multi_line_text_field',
    },
    {
      key: 'portrait',
      name: 'Portrait',
      description: 'The approved portrait.',
      type: 'file_reference',
      validations: [{name: 'file_type_options', value: '["Image"]'}],
    },
    {
      key: 'city',
      name: 'City',
      description: 'Where the artist works.',
      type: 'single_line_text_field',
    },
    {
      key: 'state',
      name: 'State',
      description: 'Used to group the artist directory.',
      type: 'metaobject_reference',
      validations: [
        {name: 'metaobject_definition_type', value: 'phulhaar_state'},
      ],
    },
    {
      key: 'mediums',
      name: 'Mediums',
      description: 'What the artist works in, for their profile page.',
      type: 'list.metaobject_reference',
      validations: [
        {name: 'metaobject_definition_type', value: 'phulhaar_medium'},
      ],
    },
    {
      key: 'traditions',
      name: 'Traditions',
      description: 'The traditions the artist works in.',
      type: 'list.metaobject_reference',
      validations: [
        {name: 'metaobject_definition_type', value: 'phulhaar_tradition'},
      ],
    },
    {
      key: 'one_line',
      name: 'One line',
      description:
        'A single sentence on the artist, shown on the artists thread and in the commission ' +
        'card. Shorter than the biography on purpose: it has to fit on a card.',
      type: 'single_line_text_field',
    },
    {
      key: 'studio_photos',
      name: 'Studio photos',
      description:
        'Photographs of where the work is made, sent by the artist. Used on the artist page ' +
        'and in "Notes from where the work is made".',
      type: 'list.file_reference',
      validations: [{name: 'file_type_options', value: '["Image"]'}],
    },
    {
      key: 'show_first_collector',
      name: 'Show in "Be their first collector"',
      description:
        "Only with the artist's consent. The band says something about their sales, so it is " +
        'never turned on for anyone who has not agreed to it.',
      type: 'boolean',
    },
    {
      key: 'exhibitions',
      name: 'Exhibitions and awards',
      description: 'One per line, as approved.',
      type: 'multi_line_text_field',
    },
    {
      key: 'links',
      name: 'Links',
      description: "The artist's own site and public profiles, as approved.",
      type: 'list.url',
    },
    {
      key: 'pjk_verified',
      name: 'PJK verified',
      description:
        'True once PJK has approved the artist after its identity checks. What the checks were ' +
        'and what they found stays in PJK; only this flag crosses over.',
      type: 'boolean',
    },
    {
      key: 'standing',
      name: 'Standing',
      description:
        "active or suspended, as PJK last reported. A suspended artist's works are hidden " +
        'rather than deleted.',
      type: 'single_line_text_field',
      validations: [{name: 'choices', value: '["active","suspended"]'}],
    },
    {
      key: 'profile_version',
      name: 'Profile version',
      description:
        'The version of the approved profile this record was built from, so a webhook that ' +
        'arrives out of order does not overwrite newer data with older.',
      type: 'number_integer',
    },
  ] satisfies FieldDefinition[],
};

/**
 * The gallery's own details, one entry with the handle `settings`, edited in Phulhaar's admin so
 * that nothing about the gallery is hard-coded or left as a placeholder on the site.
 */
export const GALLERY_METAOBJECT = {
  type: 'phulhaar_gallery',
  name: 'Gallery settings',
  description:
    "The gallery's address, hours and contact details, shown on the Visit page. One entry, " +
    'with the handle "settings", edited from /admin/settings.',
  fields: [
    {
      key: 'address',
      name: 'Address',
      description: 'One line per line of the address.',
      type: 'multi_line_text_field',
    },
    {
      key: 'hours',
      name: 'Opening hours',
      description:
        'One line per day or range, such as "Tuesday to Sunday, 11 am to 7 pm".',
      type: 'multi_line_text_field',
    },
    {
      key: 'map_url',
      name: 'Map link',
      description: 'A link to the gallery on a map.',
      type: 'url',
    },
    {
      key: 'phone',
      name: 'Phone',
      description: "The gallery's public telephone number, if it has one.",
      type: 'single_line_text_field',
    },
    {
      key: 'announcement',
      name: 'Announcement',
      description:
        'The line in the bar at the top of every page. Leave empty for none.',
      type: 'single_line_text_field',
    },
  ] satisfies FieldDefinition[],
};

// ---------------------------------------------------------------------------
// Product metafields: the artwork itself
// ---------------------------------------------------------------------------

/** Who may change a field, which docs/DATA-MODEL.md turns into a table. */
export type Editor = 'artist' | 'staff' | 'computed' | 'pjk';

export interface ProductMetafield extends FieldDefinition {
  editor: Editor;
  /** True if this is meant to become a storefront filter in Search & Discovery. */
  filter?: boolean;
}

const reference = (type: string) => [
  {name: 'metaobject_definition_type', value: type},
];

export const PRODUCT_METAFIELDS: ProductMetafield[] = [
  // --- Basics -------------------------------------------------------------
  {
    key: 'artist',
    name: 'Artist',
    description:
      'The artist who made the work. Set when the work is created and never changed.',
    type: 'metaobject_reference',
    required: true,
    validations: reference('phulhaar_artist'),
    editor: 'pjk',
    filter: true,
  },
  {
    key: 'year',
    name: 'Year',
    description:
      'The year the work was finished. Left empty for an undated work.',
    type: 'number_integer',
    validations: [{name: 'min', value: '1800'}],
    editor: 'artist',
  },
  {
    key: 'category',
    name: 'Category',
    description: 'What kind of work it is. Drives the category landing pages.',
    type: 'metaobject_reference',
    required: true,
    validations: reference('phulhaar_category'),
    editor: 'artist',
    filter: true,
  },
  {
    key: 'mediums',
    name: 'Mediums',
    description: 'What the work is made with.',
    type: 'list.metaobject_reference',
    validations: reference('phulhaar_medium'),
    editor: 'artist',
    filter: true,
  },
  {
    key: 'surface',
    name: 'Surface or support',
    description: 'What the work is made on.',
    type: 'metaobject_reference',
    validations: reference('phulhaar_surface'),
    editor: 'artist',
    filter: true,
  },
  {
    key: 'styles',
    name: 'Styles',
    description: 'How the work reads.',
    type: 'list.metaobject_reference',
    validations: reference('phulhaar_style'),
    editor: 'artist',
    filter: true,
  },
  {
    key: 'traditions',
    name: 'Indian traditions',
    description: 'The named tradition or traditions the work belongs to.',
    type: 'list.metaobject_reference',
    validations: reference('phulhaar_tradition'),
    editor: 'artist',
    filter: true,
  },
  {
    key: 'subjects',
    name: 'Subjects',
    description: 'What the work is of.',
    type: 'list.metaobject_reference',
    validations: reference('phulhaar_subject'),
    editor: 'artist',
    filter: true,
  },
  {
    key: 'artist_note',
    name: "Artist's note",
    description:
      "The artist's own words about this particular work, shown under the description in their " +
      "voice rather than the gallery's.",
    type: 'multi_line_text_field',
    editor: 'artist',
  },

  // --- Size ---------------------------------------------------------------
  {
    key: 'height_cm',
    name: 'Height (cm)',
    description: 'Centimetres. Inches are worked out from this for display.',
    type: 'number_decimal',
    required: true,
    validations: [{name: 'min', value: '0.1'}],
    editor: 'artist',
  },
  {
    key: 'width_cm',
    name: 'Width (cm)',
    description: 'Centimetres.',
    type: 'number_decimal',
    required: true,
    validations: [{name: 'min', value: '0.1'}],
    editor: 'artist',
  },
  {
    key: 'depth_cm',
    name: 'Depth (cm)',
    description: 'Centimetres. Empty for anything flat.',
    type: 'number_decimal',
    validations: [{name: 'min', value: '0.1'}],
    editor: 'artist',
  },
  {
    key: 'orientation',
    name: 'Orientation',
    description:
      'portrait, landscape or square, worked out from the height and width. Not editable: an ' +
      'artist who sets this by hand will eventually contradict the measurements.',
    type: 'single_line_text_field',
    validations: [
      {name: 'choices', value: '["portrait","landscape","square"]'},
    ],
    editor: 'computed',
    filter: true,
  },
  {
    key: 'size_band',
    name: 'Size band',
    description:
      'small, medium, large or oversized, from the longest side. Stored rather than calculated ' +
      'because a filter can only read a stored value.',
    type: 'single_line_text_field',
    validations: [
      {name: 'choices', value: '["small","medium","large","oversized"]'},
    ],
    editor: 'computed',
    filter: true,
  },

  // --- Edition ------------------------------------------------------------
  {
    key: 'rarity',
    name: 'Rarity',
    description:
      'Whether the work is unique, one of a numbered edition, or an open edition.',
    type: 'single_line_text_field',
    required: true,
    validations: [
      {name: 'choices', value: '["original","limited_edition","open_edition"]'},
    ],
    editor: 'artist',
    filter: true,
  },
  {
    key: 'edition_size',
    name: 'Edition size',
    description: 'How many exist. Only for a limited edition.',
    type: 'number_integer',
    validations: [{name: 'min', value: '2'}],
    editor: 'artist',
  },
  {
    key: 'edition_number',
    name: 'Edition number',
    description: 'Which one this is. Only for a limited edition.',
    type: 'number_integer',
    validations: [{name: 'min', value: '1'}],
    editor: 'artist',
  },
  {
    key: 'signed',
    name: 'Signed',
    description: 'Whether the artist has signed the work.',
    type: 'boolean',
    editor: 'artist',
    filter: true,
  },
  {
    key: 'has_certificate',
    name: 'Certificate of authenticity',
    description: 'Whether the work ships with a certificate.',
    type: 'boolean',
    editor: 'artist',
  },

  // --- Presentation -------------------------------------------------------
  {
    key: 'framed',
    name: 'Framed',
    description: 'Whether the work arrives framed.',
    type: 'boolean',
    editor: 'artist',
    filter: true,
  },
  {
    key: 'frame_details',
    name: 'Frame details',
    description: 'What the frame is, where there is one.',
    type: 'single_line_text_field',
    editor: 'artist',
  },
  {
    key: 'ready_to_hang',
    name: 'Ready to hang',
    description: 'Whether a buyer can put it on a wall as it arrives.',
    type: 'boolean',
    editor: 'artist',
    filter: true,
  },
  {
    key: 'ships_as',
    name: 'Ships as',
    description:
      'rolled, stretched or crated. A buyer needs this before buying, because a rolled canvas ' +
      'has to be stretched at the other end.',
    type: 'single_line_text_field',
    validations: [
      {name: 'choices', value: '["rolled","stretched","crated","boxed"]'},
    ],
    editor: 'artist',
  },
  {
    key: 'ships_from_city',
    name: 'Ships from (city)',
    description: 'Where the work is sent from.',
    type: 'single_line_text_field',
    editor: 'artist',
  },
  {
    key: 'ships_from_state',
    name: 'Ships from (state)',
    description:
      'Where the work is sent from. Also what the "artist\'s state" filter reads.',
    type: 'metaobject_reference',
    validations: reference('phulhaar_state'),
    editor: 'artist',
    filter: true,
  },
  {
    key: 'dispatch_days',
    name: 'Dispatch time (days)',
    description:
      'Working days between the order and the work leaving the artist.',
    type: 'number_integer',
    validations: [
      {name: 'min', value: '1'},
      {name: 'max', value: '60'},
    ],
    editor: 'artist',
  },

  // --- Availability and price --------------------------------------------
  {
    key: 'availability',
    name: 'Availability',
    description:
      'available, reserved, sold, not_for_sale or price_on_request. Stock of 1 makes an original ' +
      'read as sold on its own, so this covers only what stock cannot say: a work held for a ' +
      'buyer, one shown but not for sale, and one whose price is given on enquiry.',
    type: 'single_line_text_field',
    required: true,
    validations: [
      {
        name: 'choices',
        value:
          '["available","reserved","sold","not_for_sale","price_on_request"]',
      },
    ],
    editor: 'staff',
    filter: true,
  },

  {
    key: 'gst_rate',
    name: 'GST rate',
    description:
      'The GST percentage for this work, as a number: 5, 12, 18, or whatever the rate is. GST ' +
      'is not one rate across the catalogue -- paintings and sculptures sit in different slabs ' +
      '-- so it is set per work. Left empty, the work falls back to the rate on its category, ' +
      'and if that is empty too the price shows without a tax line rather than with a guessed ' +
      'one. Set as a percentage, so 5 means 5%, not 0.05.',
    type: 'number_decimal',
    validations: [
      {name: 'min', value: '0'},
      {name: 'max', value: '100'},
    ],
    editor: 'staff',
  },

  // --- Colour -------------------------------------------------------------
  {
    key: 'colours',
    name: 'Dominant colours',
    description:
      'Extracted from the main image when it is uploaded, then editable by staff if the result ' +
      'reads wrongly -- a photograph of a painting under warm light often does.',
    type: 'list.metaobject_reference',
    validations: reference('phulhaar_colour'),
    // Suggested in the admin from the first photograph, then confirmed or corrected by staff.
    editor: 'staff',
    filter: true,
  },

  // --- Review ------------------------------------------------------------
  {
    key: 'review_status',
    name: 'Review status',
    description:
      "Where the work is in the review. draft and in_review are the artist's side; " +
      "changes_requested, approved and archived are staff's. A live work that is edited goes " +
      'back to in_review while the live version stays as it was.',
    type: 'single_line_text_field',
    required: true,
    validations: [
      {
        name: 'choices',
        value:
          '["draft","in_review","changes_requested","approved","archived"]',
      },
    ],
    editor: 'staff',
  },
  {
    key: 'review_notes',
    name: 'Review notes',
    description:
      'What staff asked the artist to change. Shown to that artist and to staff, never on the ' +
      'storefront.',
    type: 'multi_line_text_field',
    editor: 'staff',
  },
  {
    key: 'submitted_at',
    name: 'Submitted for review',
    description:
      'When the artist last submitted it, so the review queue can be ordered fairly.',
    type: 'date_time',
    editor: 'computed',
  },

  // --- Added for ticket #18 -----------------------------------------------
  //
  // Weight is deliberately absent: it is the variant's own weight field, which checkout and the
  // courier already read. A second copy in a metafield would be the one that goes stale.

  {
    key: 'medium_line',
    name: 'Medium line',
    description:
      'The line on cards and under the title, written out, for example "Natural pigment on ' +
      'handmade paper". Written rather than assembled from the medium and surface fields, ' +
      'because the natural phrasing differs from work to work.',
    type: 'single_line_text_field',
    editor: 'artist',
  },
  {
    key: 'moods',
    name: 'Moods',
    description:
      'How the work feels. One of the backbones of the feeling search.',
    type: 'list.single_line_text_field',
    validations: [
      {
        name: 'choices',
        value:
          '["Love","Joy","Calm","Wonder","Devotion","Courage","Longing","Playful"]',
      },
    ],
    editor: 'artist',
    filter: true,
  },
  {
    key: 'occasions',
    name: 'Occasions',
    description: 'What a buyer might be buying it for.',
    type: 'list.single_line_text_field',
    validations: [
      {
        name: 'choices',
        value:
          '["A new home","A wedding","Festive gifting","A new baby","An anniversary","A retirement","The office"]',
      },
    ],
    editor: 'artist',
    filter: true,
  },
  {
    key: 'seasons',
    name: 'Seasons',
    description:
      'The ritus the work belongs to. The gallery marks the current one as "now", which is why ' +
      'these are the Indian six rather than four.',
    type: 'list.single_line_text_field',
    validations: [
      {
        name: 'choices',
        value: '["Vasant","Grishma","Varsha","Sharad","Hemant","Shishir"]',
      },
    ],
    editor: 'artist',
    filter: true,
  },
  {
    key: 'made_old_way',
    name: 'Made the old way',
    description: 'Whether the work was made by traditional means throughout.',
    type: 'boolean',
    editor: 'artist',
    filter: true,
  },
  {
    key: 'made_old_way_how',
    name: 'Made the old way: how',
    description: 'Which of the traditional methods were used.',
    type: 'list.single_line_text_field',
    validations: [
      {
        name: 'choices',
        value:
          '["Natural pigment","Handmade paper","Hand-ground colour","Hand stitching"]',
      },
    ],
    editor: 'artist',
  },
  {
    key: 'open_to_version',
    name: 'Open to a version',
    description:
      'Whether the artist is willing to paint a fresh version of this work on commission. Set ' +
      'by the artist: some prefer never to repeat a work, and that choice is theirs.',
    type: 'boolean',
    editor: 'artist',
    filter: true,
  },
  {
    key: 'keeps_colour_lamp',
    name: 'Keeps its colour in lamp light',
    description:
      "Worked out by the light model from the work's own photograph, never typed by hand. " +
      'True when the work reads much the same under a 2,700 K lamp as in daylight.',
    type: 'boolean',
    editor: 'computed',
    filter: true,
  },
  {
    key: 'framing_available',
    name: 'Framing available',
    description: 'Whether a buyer can choose a frame for this work at all.',
    type: 'boolean',
    editor: 'staff',
  },
  {
    key: 'hanging',
    name: 'Hanging',
    description:
      'How it hangs, in a few words, for example "D-rings and cord fitted". Shown in the ' +
      'details list.',
    type: 'single_line_text_field',
    editor: 'artist',
  },
  {
    key: 'frame_set',
    name: 'Frame set',
    description:
      'The group of frames offered for this work. Changing the set changes every work that ' +
      'points at it.',
    type: 'metaobject_reference',
    validations: [
      {name: 'metaobject_definition_type', value: 'phulhaar_frame_set'},
    ],
    editor: 'staff',
  },
  {
    key: 'frame_override',
    name: 'Frame override',
    description:
      'Frames for this work alone. Left empty, the work uses its set; filled, these replace it.',
    type: 'list.metaobject_reference',
    validations: [
      {name: 'metaobject_definition_type', value: 'phulhaar_frame'},
    ],
    editor: 'staff',
  },
  {
    key: 'material_finish',
    name: 'Material and finish',
    description:
      'Sculpture. Shown in place of "Medium on surface" on the card and in the details.',
    type: 'single_line_text_field',
    editor: 'artist',
  },
  {
    key: 'base',
    name: 'Base',
    description:
      'Sculpture. What the piece stands on, where it has a base of its own.',
    type: 'single_line_text_field',
    editor: 'artist',
  },
  {
    key: 'where_it_sits',
    name: 'Where it sits',
    description:
      'Sculpture. Shown as a filter only in the sculpture view, and hidden everywhere else.',
    type: 'list.single_line_text_field',
    validations: [
      {
        name: 'choices',
        value: '["Table or shelf","Floor","Plinth or stand","On a wall"]',
      },
    ],
    editor: 'artist',
    filter: true,
  },
  {
    key: 'indoors_outdoors',
    name: 'Indoors or out',
    description: 'Sculpture. Whether the piece can live outside as well as in.',
    type: 'list.single_line_text_field',
    validations: [{name: 'choices', value: '["Indoors","Outdoors as well"]'}],
    editor: 'artist',
    filter: true,
  },
  {
    key: 'care',
    name: 'Care',
    description: "How to look after it, in the artist's own terms.",
    type: 'multi_line_text_field',
    editor: 'artist',
  },
  {
    key: 'packing',
    name: 'Packing',
    description:
      'How the artist packs it, which a buyer reads before buying something fragile.',
    type: 'multi_line_text_field',
    editor: 'artist',
  },
  {
    key: 'artists_words',
    name: "In the artist's words",
    description:
      'Written by the artist about this work. We correct spelling only: the voice is theirs, ' +
      'and it is half of what the feeling search reads.',
    type: 'rich_text_field',
    editor: 'artist',
  },
  {
    key: 'voice_note',
    name: 'Voice note',
    description: 'About 30 seconds of the artist talking about the work.',
    type: 'file_reference',
    editor: 'artist',
  },
  {
    key: 'voice_subtitles',
    name: 'Voice note subtitles',
    description:
      'English subtitles for the voice note, as WebVTT. Required wherever there is a voice ' +
      'note: without them the note is closed to anyone who cannot hear it, and the search ' +
      'cannot read it either.',
    type: 'file_reference',
    editor: 'staff',
  },
  {
    key: 'zoom_image',
    name: 'Brushwork close-up',
    description:
      'About 4,000 px on the long side, for the close-up a visitor can move around. Separate ' +
      'from the main photograph, which is served much smaller.',
    type: 'file_reference',
    validations: [{name: 'file_type_options', value: '["Image"]'}],
    editor: 'artist',
  },
];

/** Every metaobject definition the script manages. */
export function allMetaobjectTypes(): string[] {
  return [
    ...TAXONOMIES.map((taxonomy) => taxonomy.type),
    ARTIST_METAOBJECT.type,
    GALLERY_METAOBJECT.type,
    ...siteMetaobjectTypes(),
  ];
}

/** The metafield types Search & Discovery is able to build a storefront filter from. */
export const FILTERABLE_TYPES = new Set([
  'single_line_text_field',
  'list.single_line_text_field',
  'number_decimal',
  'number_integer',
  'boolean',
  'metaobject_reference',
  'list.metaobject_reference',
]);

/**
 * Shopify's cap on filters per store, standard and custom together.
 *
 * Not a cap we are under, and deliberately so. The gallery's facets are lists -- moods, seasons,
 * materials, what is in the work -- and each one shows a live count beside it, and Search &
 * Discovery does neither. So the gallery filters in the Hydrogen loader instead (brief 3.2):
 * fetch the collection with these metafields, filter and count there, and cache the result. At
 * this catalogue's size that is quick, and it is worth revisiting past about a thousand works.
 *
 * The number is kept because it is the ceiling the moment anyone wants a Shopify-native filter.
 */
export const FILTER_LIMIT = 25;
