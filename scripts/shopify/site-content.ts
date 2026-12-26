/**
 * The metaobject definitions that let the gallery edit the site without touching code.
 *
 * This is the brief's first piece of work (ticket #18, section 2.2): set the admin up so it
 * mirrors the site section by section, using the same names a visitor sees, *before* building the
 * pages. On pjk.co.in the two drifted apart (ticket #17); doing the admin first is the fix.
 *
 * Three rules shape every definition here, and they are the reason the names look verbose:
 *
 *  - **Named after the page and section it controls** — "Home · Banner slide", not "Slide" — so
 *    somebody looking at a page can guess what to search for in the admin.
 *  - **Every field says where it shows.** A field called "Eyebrow" means nothing on its own; the
 *    description is what turns the admin into something usable by a person who did not build it.
 *  - **Fields in the order the things they control appear on the page**, so the editor reads top
 *    to bottom like the page does.
 *
 * The Shopify theme editor does not touch a Hydrogen storefront, so anything the gallery is meant
 * to change has to come from here, from metafields, menus, the blog, Files or Settings.
 */

export interface FieldDefinition {
  key: string;
  name: string;
  description: string;
  type: string;
  required?: boolean;
  validations?: Array<{name: string; value: string}>;
}

export interface SiteMetaobject {
  type: string;
  /** The name as it appears in the admin, which is how the gallery finds it. */
  name: string;
  description: string;
  /** Which field is shown as an entry's title in the admin list. */
  displayNameKey?: string;
  fields: FieldDefinition[];
}

/** The pages a `Page · Section text` entry can belong to. */
export const PAGE_CHOICES = [
  'Home',
  'The gallery',
  'A work',
  'Traditions',
  'Garlands',
  'Artists',
  'Journal',
  'Verify a work',
  'Trade',
  'Guides',
  'My account',
  'Cart',
  'Your garland',
  'Help centre',
] as const;

/** The spacing choices above and below a section. */
const SPACE_CHOICES = '["none","small","medium","large"]';

const choices = (values: readonly string[]) => [
  {name: 'choices', value: JSON.stringify(values)},
];

const image = () => [{name: 'file_type_options', value: '["Image"]'}];

export const SITE_METAOBJECTS: SiteMetaobject[] = [
  {
    type: 'phulhaar_site_topline',
    name: 'Site · Top line',
    description:
      'The line above the header on every page. One entry. Keep it short: on a phone only the ' +
      'shorter wording is shown.',
    displayNameKey: 'text',
    fields: [
      {
        key: 'text',
        name: 'Text',
        description: 'The sentence itself, on the left of the line.',
        type: 'single_line_text_field',
        required: true,
      },
      {
        key: 'short_text',
        name: 'Shorter wording for phones',
        description:
          'Shown instead of the sentence on narrow screens, where the full line would wrap.',
        type: 'single_line_text_field',
      },
      {
        key: 'link_label',
        name: 'Link label',
        description:
          'The underlined words at the end of the line, for example "Verify a work".',
        type: 'single_line_text_field',
      },
      {
        key: 'link',
        name: 'Link',
        description:
          'Where the label goes. A path such as /verify, or a full address.',
        type: 'url',
      },
    ],
  },
  {
    type: 'phulhaar_site_welcome',
    name: 'Site · Welcome pop-up',
    description:
      'The card that opens on Home a few seconds after the page loads. One entry. It is shown ' +
      'once per visitor and never to a signed-in customer who is already on the list. No ' +
      'discount: the brief is explicit about that.',
    displayNameKey: 'heading',
    fields: [
      {
        key: 'on',
        name: 'On',
        description: 'Turn the pop-up off here without deleting what it says.',
        type: 'boolean',
      },
      {
        key: 'delay_seconds',
        name: 'Delay in seconds',
        description:
          'How long after Home loads it opens. Default 5. It waits if a commission card is open.',
        type: 'number_integer',
        validations: [
          {name: 'min', value: '0'},
          {name: 'max', value: '60'},
        ],
      },
      {
        key: 'eyebrow',
        name: 'Eyebrow',
        description: 'The small line above the heading.',
        type: 'single_line_text_field',
      },
      {
        key: 'heading',
        name: 'Heading',
        description: 'The large line, for example "Welcome to Phulhaar".',
        type: 'single_line_text_field',
      },
      {
        key: 'text',
        name: 'Text',
        description: 'The sentence under the heading.',
        type: 'multi_line_text_field',
      },
      {
        key: 'email_placeholder',
        name: 'Email field placeholder',
        description: 'The grey words inside the empty email box.',
        type: 'single_line_text_field',
      },
      {
        key: 'button_label',
        name: 'Button label',
        description: 'For example "Join the list".',
        type: 'single_line_text_field',
      },
      {
        key: 'dismiss_label',
        name: '"Not now" label',
        description: 'The quiet way out of the card.',
        type: 'single_line_text_field',
      },
      {
        key: 'thanks_heading',
        name: 'Thank-you heading',
        description:
          'Shown in place of the form once an address has been given.',
        type: 'single_line_text_field',
      },
      {
        key: 'thanks_text',
        name: 'Thank-you text',
        description: 'The line under the thank-you heading.',
        type: 'multi_line_text_field',
      },
    ],
  },
  {
    type: 'phulhaar_home_banner',
    name: 'Home · Banner slide',
    description:
      'One entry per slide of the Home banner, in the order set below. With no background ' +
      'picture the background colour shows. The text is always real text, never words inside a ' +
      'picture.',
    displayNameKey: 'headline',
    fields: [
      {
        key: 'order',
        name: 'Order',
        description: 'Lowest first. 1, 2, 3 and so on.',
        type: 'number_integer',
        required: true,
      },
      {
        key: 'eyebrow',
        name: 'Eyebrow',
        description: 'The small line above the headline.',
        type: 'single_line_text_field',
      },
      {
        key: 'headline',
        name: 'Headline',
        description: 'The large line on the slide.',
        type: 'single_line_text_field',
        required: true,
      },
      {
        key: 'text',
        name: 'Text',
        description: 'The sentence or two under the headline.',
        type: 'multi_line_text_field',
      },
      {
        key: 'button_1_label',
        name: 'Button 1 label',
        description: 'The filled button.',
        type: 'single_line_text_field',
      },
      {
        key: 'button_1_link',
        name: 'Button 1 link',
        description:
          'Where the filled button goes. A path such as /collections/all, or a full address.',
        type: 'url',
      },
      {
        key: 'button_2_label',
        name: 'Button 2 label',
        description: 'The outlined button. Optional.',
        type: 'single_line_text_field',
      },
      {
        key: 'button_2_link',
        name: 'Button 2 link',
        description:
          'Where the outlined button goes. Leave empty if there is no second button.',
        type: 'url',
      },
      {
        key: 'background_colour',
        name: 'Background colour',
        description: 'Used when there is no background picture.',
        type: 'color',
      },
      {
        key: 'background_picture',
        name: 'Background picture',
        description:
          'Fills the slide behind the text. At least 2,400 px wide. Leave empty to use the ' +
          'colour.',
        type: 'file_reference',
        validations: image(),
      },
      {
        key: 'picture_position',
        name: 'Picture position',
        description:
          'Which part of the picture to keep when the slide is cropped.',
        type: 'single_line_text_field',
        validations: choices(['fill', 'centre', 'left', 'right']),
      },
      {
        key: 'dimming',
        name: 'Dimming',
        description:
          '0 to 60 per cent. A dark layer over the picture so the work and the text stay ' +
          'readable. Only used with a background picture.',
        type: 'number_integer',
        validations: [
          {name: 'min', value: '0'},
          {name: 'max', value: '60'},
        ],
      },
      {
        key: 'front_work',
        name: 'Front work',
        description: 'The work shown in front on this slide.',
        type: 'product_reference',
      },
      {
        key: 'front_picture',
        name: 'Front picture',
        description:
          'Used instead of a front work, where the slide shows something else.',
        type: 'file_reference',
        validations: image(),
      },
      {
        key: 'show_verified',
        name: 'Show "Verified" tag',
        description: 'The small tag on the front work.',
        type: 'boolean',
      },
      {
        key: 'is_orbit',
        name: 'Is this the orbit slide',
        description:
          'The slide where three works turn slowly together. Only one slide should have this on.',
        type: 'boolean',
      },
      {
        key: 'orbit_latest',
        name: 'Orbit uses the latest three works',
        description:
          'On by default. Turn it off to choose the three works yourself in the field below.',
        type: 'boolean',
      },
      {
        key: 'orbit_works',
        name: 'Orbit works',
        description: 'Exactly three works, used when the setting above is off.',
        type: 'list.product_reference',
      },
    ],
  },
  {
    type: 'phulhaar_home_studio_note',
    name: 'Home · In the studio note',
    description:
      'The cards under "Notes from where the work is made". Three to begin with; more are ' +
      'allowed and scroll sideways on a phone. Use studio photographs sent by the artists.',
    displayNameKey: 'title',
    fields: [
      {
        key: 'order',
        name: 'Order',
        description:
          'Where this sits in the list. Lowest first: 1, 2, 3 and so on.',
        type: 'number_integer',
      },
      {
        key: 'kicker',
        name: 'Kicker',
        description:
          'The small line above the title, which says what kind of note this is.',
        type: 'single_line_text_field',
        validations: choices([
          'One to watch',
          'How it is made',
          'One work, closely',
        ]),
      },
      {
        key: 'title',
        name: 'Title',
        description: 'The heading on the card.',
        type: 'single_line_text_field',
        required: true,
      },
      {
        key: 'lines',
        name: 'Two lines',
        description:
          'The short text under the title. Two lines is the room there is.',
        type: 'multi_line_text_field',
      },
      {
        key: 'photo',
        name: 'Photo',
        description:
          'The picture at the top of the card. At least 1,200 px wide.',
        type: 'file_reference',
        validations: image(),
      },
      {
        key: 'link_label',
        name: 'Link label',
        description: 'For example "Meet the artist".',
        type: 'single_line_text_field',
      },
      {
        key: 'link',
        name: 'Link',
        description: 'Where the card goes: a work, an artist, or any address.',
        type: 'url',
      },
    ],
  },
  {
    type: 'phulhaar_close_look',
    name: 'Journal · Close look',
    description:
      'The "One work, five minutes" band on the Journal: a work with numbered spots on its ' +
      'picture, and a short note for each. The newest entry is the one shown.',
    displayNameKey: 'title',
    fields: [
      {
        key: 'title',
        name: 'Title',
        description:
          'A name for this entry, so you can find it again. Not shown on the site.',
        type: 'single_line_text_field',
        required: true,
      },
      {
        key: 'work',
        name: 'Work',
        description: 'The work to look at closely. Its first photo is used.',
        type: 'product_reference',
        required: true,
      },
      {
        key: 'spots',
        name: 'Spots',
        description:
          'One spot to a line, up to six, with bars between: how far across in per cent, how ' +
          'far down in per cent, a title, then a note. For example: ' +
          '30 | 45 | The first line | Drawn in one stroke, without lifting the pen.',
        type: 'multi_line_text_field',
        required: true,
      },
    ],
  },
  {
    type: 'phulhaar_page_section',
    name: 'Page · Section text',
    description:
      'One entry per section on every page: its eyebrow, heading, intro and button, whether it ' +
      'is shown at all, and the space above and below it. This is where almost every line of ' +
      'wording on the site is edited.',
    displayNameKey: 'heading',
    fields: [
      {
        key: 'page',
        name: 'Page',
        description: 'Which page this section is on.',
        type: 'single_line_text_field',
        required: true,
        validations: choices(PAGE_CHOICES),
      },
      {
        key: 'section',
        name: 'Section',
        description:
          'Which section of that page, in the site\'s own words, for example "Find a work" or ' +
          '"In the studio".',
        type: 'single_line_text_field',
        required: true,
      },
      {
        key: 'eyebrow',
        name: 'Eyebrow',
        description: 'The small line above the heading.',
        type: 'single_line_text_field',
      },
      {
        key: 'heading',
        name: 'Heading',
        description: 'The section heading.',
        type: 'single_line_text_field',
      },
      {
        key: 'intro',
        name: 'Intro',
        description:
          'The sentence under the heading. Takes bold, italics and links, for example ' +
          '"Remember a feeling, a moment or a colour? That is enough."',
        type: 'rich_text_field',
      },
      {
        key: 'button_label',
        name: 'Button label',
        description: 'Leave empty for no button.',
        type: 'single_line_text_field',
      },
      {
        key: 'button_link',
        name: 'Button link',
        description:
          "Where the section's button goes. Leave empty if there is no button.",
        type: 'url',
      },
      {
        key: 'shown',
        name: 'Shown',
        description: 'Turn the whole section off without deleting it.',
        type: 'boolean',
      },
      {
        key: 'space_above',
        name: 'Space above',
        description:
          'How much room between this section and the one before it.',
        type: 'single_line_text_field',
        validations: [{name: 'choices', value: SPACE_CHOICES}],
      },
      {
        key: 'space_below',
        name: 'Space below',
        description: 'How much room between this section and the one after it.',
        type: 'single_line_text_field',
        validations: [{name: 'choices', value: SPACE_CHOICES}],
      },
    ],
  },
  {
    type: 'phulhaar_page_order',
    name: 'Page · Section order',
    description:
      'One entry per page. Drag the sections in the list to reorder the page; take one out to ' +
      'hide it. The sections themselves are "Page · Section text" entries.',
    displayNameKey: 'page',
    fields: [
      {
        key: 'page',
        name: 'Page',
        description: 'Which page this order is for.',
        type: 'single_line_text_field',
        required: true,
        validations: choices(PAGE_CHOICES),
      },
      {
        key: 'sections',
        name: 'Sections',
        description:
          'The sections of that page, in the order they should appear.',
        type: 'list.metaobject_reference',
        validations: [
          {name: 'metaobject_definition_type', value: 'phulhaar_page_section'},
        ],
      },
    ],
  },
  {
    type: 'phulhaar_garland',
    name: 'Garland',
    description:
      'A set of works chosen to hang together: one for each of the six ritus, plus garlands ' +
      'around a colour, a room or a mood, and guest garlands.',
    displayNameKey: 'name',
    fields: [
      {
        key: 'name',
        name: 'Name',
        description: 'For example "Hemant, the early winter" or "Blue Hours".',
        type: 'single_line_text_field',
        required: true,
      },
      {
        key: 'season',
        name: 'Season',
        description:
          'One of the six ritus, for a seasonal garland. Leave empty for a theme.',
        type: 'single_line_text_field',
        validations: choices([
          'Vasant',
          'Grishma',
          'Varsha',
          'Sharad',
          'Hemant',
          'Shishir',
        ]),
      },
      {
        key: 'theme',
        name: 'Theme',
        description: 'For a garland that is not seasonal, what it is around.',
        type: 'single_line_text_field',
      },
      {
        key: 'kicker',
        name: 'Kicker',
        description: 'The small line above the name.',
        type: 'single_line_text_field',
      },
      {
        key: 'intro',
        name: 'Intro',
        description: 'A sentence on why these works belong together.',
        type: 'multi_line_text_field',
      },
      {
        key: 'cover',
        name: 'Cover picture',
        description: 'The picture on the garland card.',
        type: 'file_reference',
        validations: image(),
      },
      {
        key: 'works',
        name: 'Works',
        description:
          'The works in this garland, in the order they should be shown.',
        type: 'list.product_reference',
      },
      {
        key: 'strung_by',
        name: 'Strung by',
        description: 'Who chose them, where it is someone on the team.',
        type: 'single_line_text_field',
      },
      {
        key: 'guest_curator',
        name: 'Guest curator',
        description: 'Used instead of "Strung by" for a guest garland.',
        type: 'metaobject_reference',
        validations: [
          {name: 'metaobject_definition_type', value: 'phulhaar_guest_curator'},
        ],
      },
      {
        key: 'featured',
        name: 'Featured this season',
        description:
          'The garland shown first on Home and on the Garlands page.',
        type: 'boolean',
      },
      {
        key: 'order',
        name: 'Order',
        description:
          'Where this sits in the list. Lowest first: 1, 2, 3 and so on.',
        type: 'number_integer',
      },
    ],
  },
  {
    type: 'phulhaar_guest_curator',
    name: 'Guest curator',
    description:
      'Someone outside the gallery who has strung a garland or written for the journal.',
    displayNameKey: 'name',
    fields: [
      {
        key: 'name',
        name: 'Name',
        description: 'As it should be shown.',
        type: 'single_line_text_field',
        required: true,
      },
      {
        key: 'photo',
        name: 'Photo',
        description: 'Square, at least 800 px.',
        type: 'file_reference',
        validations: image(),
      },
      {
        key: 'one_line',
        name: 'One line',
        description: 'Who they are, in a sentence.',
        type: 'single_line_text_field',
      },
      {
        key: 'bio',
        name: 'Bio',
        description:
          'The longer note about the curator, shown on the garland page.',
        type: 'rich_text_field',
      },
      {
        key: 'link',
        name: 'Link',
        description:
          "The curator's own site or profile, shown under their name.",
        type: 'url',
      },
    ],
  },
  {
    type: 'phulhaar_frame_set',
    name: 'Frame set',
    description:
      'A group of frames offered together. Many works share one set, so changing the set ' +
      'changes every work that points at it. A work can instead carry its own frames through ' +
      'the override field on the product.',
    displayNameKey: 'name',
    fields: [
      {
        key: 'name',
        name: 'Name',
        description: 'For example "Paintings on canvas, standard four".',
        type: 'single_line_text_field',
        required: true,
      },
      {
        key: 'frames',
        name: 'Frames',
        description:
          'The frames in this set, in the order they should be offered.',
        type: 'list.metaobject_reference',
        validations: [
          {name: 'metaobject_definition_type', value: 'phulhaar_frame'},
        ],
      },
    ],
  },
  {
    type: 'phulhaar_frame',
    name: 'Frame',
    description:
      'One frame style. Its price becomes a real variant on every work that offers it, because ' +
      'Shopify prices variants and not metafields.',
    displayNameKey: 'style_name',
    fields: [
      {
        key: 'style_name',
        name: 'Style name',
        description: 'For example "Natural teak".',
        type: 'single_line_text_field',
        required: true,
      },
      {
        key: 'material',
        name: 'Material',
        description: 'What the moulding is made of.',
        type: 'single_line_text_field',
      },
      {
        key: 'swatch_colour',
        name: 'Swatch colour',
        description: 'The colour shown in the frame chooser.',
        type: 'color',
      },
      {
        key: 'moulding_width',
        name: 'Moulding width',
        description: 'How wide the frame itself is.',
        type: 'dimension',
      },
      {
        key: 'price',
        name: 'Price',
        description:
          "Added to the work's price. Placeholder until the gallery sets them.",
        type: 'money',
      },
      {
        key: 'corner_photo',
        name: 'Corner photo',
        description: 'A close-up of one corner, so the moulding can be seen.',
        type: 'file_reference',
        validations: image(),
      },
    ],
  },
  {
    type: 'phulhaar_footer',
    name: 'Footer · Settings',
    description: 'The footer on every page. One entry.',
    displayNameKey: 'tagline',
    fields: [
      {
        key: 'tagline',
        name: 'Tagline',
        description:
          'Under the logo, for example "Every artist, a flower. The gallery, the thread."',
        type: 'single_line_text_field',
      },
      {
        key: 'venture_line',
        name: 'Venture line',
        description: 'For example "A venture of PAT & J.K. Co."',
        type: 'single_line_text_field',
      },
      {
        key: 'chips',
        name: 'Chips',
        description:
          'The small rounded labels, for example "Kathua, Jammu & Kashmir".',
        type: 'list.single_line_text_field',
      },
      {
        key: 'contact_email',
        name: 'Contact email',
        description: 'The address under "Write to us".',
        type: 'single_line_text_field',
      },
      {
        key: 'help_label',
        name: 'Help centre label',
        description: 'For example "Help centre".',
        type: 'single_line_text_field',
      },
      {
        key: 'help_line',
        name: 'Help centre line',
        description: 'The small line under it, for example "Raise a request".',
        type: 'single_line_text_field',
      },
      {
        key: 'follow_heading',
        name: '"Follow the gallery" heading',
        description: 'Above the social icons.',
        type: 'single_line_text_field',
      },
      {
        key: 'copyright',
        name: 'Copyright line',
        description: 'The line in the bottom bar.',
        type: 'single_line_text_field',
      },
    ],
  },
  {
    type: 'phulhaar_social_link',
    name: 'Social link',
    description:
      'One entry per network, shown in the footer. The icons themselves stay in code, in each ' +
      "network's own colours and following its rules on size and spacing.",
    displayNameKey: 'network',
    fields: [
      {
        key: 'network',
        name: 'Network',
        description: 'Which network this is.',
        type: 'single_line_text_field',
        required: true,
        validations: choices(['Instagram', 'Facebook', 'Pinterest', 'X']),
      },
      {
        key: 'profile_url',
        name: 'Profile URL',
        description: "The gallery's page on that network.",
        type: 'url',
        required: true,
      },
      {
        key: 'shown',
        name: 'Shown',
        description: 'Hide a network without deleting it.',
        type: 'boolean',
      },
      {
        key: 'order',
        name: 'Order',
        description:
          'Where this sits in the list. Lowest first: 1, 2, 3 and so on.',
        type: 'number_integer',
      },
    ],
  },
  {
    type: 'phulhaar_help_quick_link',
    name: 'Help · Quick link',
    description: 'The four cards at the top of the Help centre.',
    displayNameKey: 'title',
    fields: [
      {
        key: 'title',
        name: 'Title',
        description: 'For example "Your orders".',
        type: 'single_line_text_field',
        required: true,
      },
      {
        key: 'line',
        name: 'Line',
        description: 'The sentence under the title.',
        type: 'single_line_text_field',
      },
      {
        key: 'link',
        name: 'Link',
        description:
          'Where the quick-link card goes, for example /account or a policy page.',
        type: 'url',
      },
      {
        key: 'icon',
        name: 'Icon',
        description: 'Which of the four drawn icons to use.',
        type: 'single_line_text_field',
        validations: choices(['orders', 'shipping', 'verify', 'trade']),
      },
      {
        key: 'order',
        name: 'Order',
        description:
          'Where this sits in the list. Lowest first: 1, 2, 3 and so on.',
        type: 'number_integer',
      },
    ],
  },
  {
    type: 'phulhaar_trade_question',
    name: 'Trade · Question',
    description: 'The Questions list on the Trade page.',
    displayNameKey: 'question',
    fields: [
      {
        key: 'question',
        name: 'Question',
        description: 'As a professional would ask it.',
        type: 'single_line_text_field',
        required: true,
      },
      {
        key: 'answer',
        name: 'Answer',
        description: 'Plainly, and promising nothing that is not decided.',
        type: 'multi_line_text_field',
      },
      {
        key: 'order',
        name: 'Order',
        description:
          'Where this sits in the list. Lowest first: 1, 2, 3 and so on.',
        type: 'number_integer',
      },
    ],
  },
];

export function siteMetaobjectTypes(): string[] {
  return SITE_METAOBJECTS.map((definition) => definition.type);
}
