/**
 * Reading what somebody typed into the gallery's own vocabulary.
 *
 * This is the "How we read it" line on Find a work (brief 4.2 and 7.3): a visitor types "something
 * calm for a dark hallway" and the page shows, plainly, what it understood — mood calm, light very
 * little, room hallway — and says **not given** for what it did not. Showing the reading is the
 * honest part. A search that quietly guesses and returns something is impossible to argue with;
 * one that says what it heard can be corrected.
 *
 * The words come from `phulhaar_feeling_search.py` in the design pack (its `RuleReader`), which is
 * itself a stand-in for a small language model, plus the few of ours it did not have. The
 * important property is not cleverness but **closure**: it can only ever return words from our own
 * vocabulary, so a reading can always be turned into a filter.
 *
 * When the real service exists this module is what it replaces, and the shape it returns is the
 * contract: same fields, same vocabulary, better reading.
 */

import {MOODS, OCCASIONS, SEASONS, SUBJECTS} from '~/lib/navigation';
import {SEED_TRADITIONS} from '~/lib/map';

/** The nine colour names the catalogue uses (brief 3.2). */
export const COLOUR_NAMES = [
  'Sindoor red',
  'Marigold',
  'Haldi yellow',
  'Rani pink',
  'Indigo',
  'Jamun purple',
  'Terracotta',
  'Kajal black',
  'Chuna white',
] as const;

/** What "Warmer" leans towards. */
export const WARM_COLOURS = [
  'Sindoor red',
  'Marigold',
  'Haldi yellow',
  'Rani pink',
  'Terracotta',
] as const;

/** The light where it will hang. */
export const LIGHTS = [
  'very little',
  'soft',
  'bright',
  'morning',
  'evening',
  'night',
] as const;

/** Rooms a work might be for. Not a metafield: it says where, and nothing is filtered by it. */
export const ROOMS = [
  'bedroom',
  'living room',
  'hallway',
  'dining room',
  'study',
  'office',
  'kitchen',
  'prayer room',
  'stairs',
  "child's room",
  'entrance',
] as const;

type Field =
  | 'mood'
  | 'light'
  | 'room'
  | 'palette'
  | 'scale'
  | 'season'
  | 'occasion'
  | 'subject'
  | 'tradition'
  | 'kind';

export interface Reading extends Record<Field, string[]> {
  /** A budget in rupees, where one was given. */
  budget: number | null;
}

const emptyReading = (): Reading => ({
  mood: [],
  light: [],
  room: [],
  palette: [],
  scale: [],
  season: [],
  occasion: [],
  subject: [],
  tradition: [],
  kind: [],
  budget: null,
});

/**
 * One idea a line: what it means to the catalogue, then the words that mean it.
 *
 * Hindi and Hinglish are in here on purpose: the brief's own examples include "barsaat ki shaam",
 * and a gallery of Indian art whose search only understands English is a gallery that has decided
 * who its buyers are.
 */
export const LEXICON: Array<[Array<[Field, string]>, string]> = [
  [
    [['season', 'Varsha']],
    'monsoon rain rainy rains barsaat barsat baarish barish sawan saawan बरसात बारिश varsha clouds',
  ],
  [
    [['light', 'evening']],
    'evening dusk sunset twilight shaam sham शाम godhuli',
  ],
  [[['light', 'morning']], 'morning dawn sunrise subah'],
  [
    [['light', 'night']],
    'night raat रात midnight moon chand chaand चाँद moonlit',
  ],
  [
    [
      ['light', 'bright'],
      ['palette', 'Haldi yellow'],
      ['palette', 'Marigold'],
    ],
    'sunshine sun sunlit dhoop धूप',
  ],
  [[['light', 'bright']], 'sunny bright airy'],
  [[['light', 'very little']], 'dark dim andhera gloomy windowless shadowy'],
  [
    [['mood', 'Calm']],
    'calm peace peaceful quiet serene still shaant shant shanti sukoon शांत soothing restful',
  ],
  [[['mood', 'Love']], 'love romance romantic pyaar pyar prem ishq प्यार'],
  [
    [['mood', 'Joy']],
    'joy joyful happy cheerful khushi खुशी celebration celebrate',
  ],
  [[['mood', 'Wonder']], 'wonder magic magical dreamy dreamlike awe adbhut'],
  [
    [['mood', 'Devotion']],
    'devotion devotional bhakti भक्ति prayer puja divine sacred',
  ],
  [[['mood', 'Courage']], 'courage brave strength strong himmat bold veera'],
  [
    [['mood', 'Longing']],
    'longing missing yaad nostalgia nostalgic viraha memory memories wistful melancholy yearning',
  ],
  [[['mood', 'Playful']], 'playful fun naughty masti whimsical lively'],
  [[['palette', 'Indigo']], 'blue neela nila नीला indigo navy teal'],
  [
    [['palette', 'Sindoor red']],
    'red laal lal लाल sindoor सिंदूर vermilion crimson',
  ],
  [
    [['palette', 'Haldi yellow']],
    'yellow peela pila पीला haldi turmeric golden gold honey',
  ],
  [[['palette', 'Marigold']], 'orange marigold genda saffron kesari amber'],
  [[['palette', 'Rani pink']], 'pink gulabi गुलाबी rani rose magenta'],
  [[['palette', 'Jamun purple']], 'purple jamun violet baingani'],
  [
    [['palette', 'Terracotta']],
    'brown earth terracotta clay mitti मिट्टी ochre rust neutral neutrals',
  ],
  [[['palette', 'Kajal black']], 'black kala काला kajal charcoal'],
  [
    [['palette', 'Chuna white']],
    'white safed सफेद सफ़ेद chuna ivory pale cream chalk',
  ],
  [
    [['subject', 'Birds and creatures']],
    'peacock peacocks mor morni मोर bird birds parrot tota sparrow chidiya fish machli machhli horse ghoda animal animals elephant haathi hathi हाथी',
  ],
  [
    [['subject', 'Trees and flowers']],
    'tree trees ped branch branches पेड़ flower flowers phool lotus kamal blossom कमल फूल garden',
  ],
  [
    [['subject', 'Rivers and water']],
    'water river nadi lake pond talaab sea boat ripples पानी नदी',
  ],
  [
    [['subject', 'Gods and stories']],
    'krishna radha kanha shyam flute कृष्ण god gods goddess devi ganesh ganesha गणेश shiva durga temple shrine myth mythology',
  ],
  [
    [['subject', 'Everyday life']],
    'village gaon गाँव market farm harvest everyday',
  ],
  [
    [['subject', 'Pure colour']],
    'abstract minimal minimalist colourfield geometric',
  ],
  [[['occasion', 'A wedding']], 'wedding shaadi shadi vivah marriage शादी'],
  [[['occasion', 'A new home']], 'housewarming newhome'],
  [
    [['scale', 'large']],
    'large big huge bada badi बड़ा बड़ी statement oversized',
  ],
  [
    [['scale', 'small']],
    'small little chhota chhoti chota choti छोटा छोटी tiny compact',
  ],
];

/** Several words together, or words that on their own would be misread. */
const PHRASES: Array<[RegExp, Field, string]> = [
  [
    /\b(no|little|hardly any|not much) (natural )?light\b/,
    'light',
    'very little',
  ],
  [/\b(soft light|softly lit)\b/, 'light', 'soft'],
  [/\b(well lit|lots of light)\b/, 'light', 'bright'],
  [
    /\bnew home\b|\bhouse ?warming\b|\bgriha pravesh\b/,
    'occasion',
    'A new home',
  ],
  [
    /\b(diwali|festive|festival|gift|gifting|rakhi)\b/,
    'occasion',
    'Festive gifting',
  ],
  [/\b(new ?born|new baby|baby)\b/, 'occasion', 'A new baby'],
  [/\banniversary\b/, 'occasion', 'An anniversary'],
  [/\bretir(ing|ement|ed)\b/, 'occasion', 'A retirement'],
  [/\b(office|workplace|reception|boardroom)\b/, 'occasion', 'The office'],
  [/\b(spring|basant|vasant)\b/, 'season', 'Vasant'],
  [/\b(summer|garmi|grishma)\b/, 'season', 'Grishma'],
  [/\b(autumn|sharad)\b/, 'season', 'Sharad'],
  // Our winter is two seasons: Hemant comes first, then Shishir.
  [/\b(hemant|winter|sardi|sardiyon)\b/, 'season', 'Hemant'],
  [/\b(shishir|winter|sardi|sardiyon)\b/, 'season', 'Shishir'],
  [
    /\b(faces?|portraits?|people|woman|women|man|men|couple|family)\b/,
    'subject',
    'Faces and people',
  ],
  [/\bdaily life\b/, 'subject', 'Everyday life'],
  [/\bbedroom\b/, 'room', 'bedroom'],
  [/\b(living room|drawing room|lounge|baithak)\b/, 'room', 'living room'],
  [/\b(hall ?way|passage|corridor)\b/, 'room', 'hallway'],
  [/\b(entrance|foyer|entryway)\b/, 'room', 'entrance'],
  [/\bdining\b/, 'room', 'dining room'],
  [/\bstudy\b/, 'room', 'study'],
  [/\boffice\b/, 'room', 'office'],
  [/\bkitchen\b/, 'room', 'kitchen'],
  [/\b(puja room|prayer room|mandir)\b/, 'room', 'prayer room'],
  [/\b(stairs|staircase|stairwell)\b/, 'room', 'stairs'],
  [
    /\b(nursery|kids'? room|children'?s room|child'?s room)\b/,
    'room',
    "child's room",
  ],
  [/\bmedium\b/, 'scale', 'medium'],
  [/\b(paintings?|canvas)\b/, 'kind', 'Paintings'],
  [/\b(drawings?|sketch(es)?)\b/, 'kind', 'Drawings'],
  [/\b(sculptures?|statue|murti|idol|figurine)\b/, 'kind', 'Sculpture'],
  [
    /\b(textiles?|embroidery|embroidered|fabric|quilt|craft)\b/,
    'kind',
    'Textile & craft',
  ],
  [/\b(contemporary|modern)\b/, 'tradition', 'Contemporary'],
];

/** The other names a tradition goes by. Each is also known by its own first word. */
const TRADITION_WORDS: Array<[string, string]> = [
  ...SEED_TRADITIONS.map(({name}): [string, string] => [
    name.toLowerCase().split(' ')[0],
    name,
  ]),
  ['khovar', 'Sohrai and Khovar'],
  ['thanjavur', 'Tanjore painting'],
  ['mithila', 'Madhubani'],
  ['pahari', 'Kangra painting'],
];

const MEANING = new Map<string, Array<[Field, string]>>();
for (const [means, words] of LEXICON) {
  for (const word of words.split(' ')) {
    const key = word.normalize('NFKC');
    MEANING.set(key, [...(MEANING.get(key) ?? []), ...means]);
  }
}

const NUMBER = String.raw`(\d[\d,]*(?:\.\d+)?)`;
const UNIT = String.raw`\s*(k|thousand|hazaar|hazar|lakhs?|lacs?|l)?\b`;
const CURRENCY = String.raw`(₹|rs\.?|inr)?\s*`;
const BUDGETS = [
  new RegExp(
    String.raw`\b(?:under|below|less than|within|up ?to|max(?:imum)?|budget(?: of| is)?|not more than|around|about)\s*` +
      CURRENCY +
      NUMBER +
      UNIT,
    'gi',
  ),
  new RegExp(
    CURRENCY +
      NUMBER +
      UNIT +
      String.raw`\s*(?:tak|se kam|or less|and below|max)\b`,
    'gi',
  ),
];

/**
 * A budget, the many ways people write one: "under 30000", "₹30,000 tak", "max 30k", "2 lakh se
 * kam". Only an upper bound, because nobody searching for art has a minimum, and only where the
 * words say it is one: "a 60 x 90 painting" has a number in it and no price.
 */
export function readBudget(text: string): number | null {
  for (const pattern of BUDGETS) {
    for (const match of text.matchAll(pattern)) {
      const [whole, currency, digits, unit = ''] = match;
      const after = text.slice(match.index + whole.length);
      if (/^\s*(cm|mm|in|inch|inches|ft|feet|m)\b/i.test(after)) continue;
      const times = /^(k|t|h)/i.test(unit) ? 1_000 : unit ? 100_000 : 1;
      const value = Number.parseFloat(digits.replace(/,/g, '')) * times;
      // A bare number under a thousand is a size, not a price.
      if (currency || unit || value >= 1_000) return Math.round(value);
    }
  }
  return null;
}

export function readRequest(text: string): Reading {
  const said = text.normalize('NFKC').toLowerCase();
  const reading = emptyReading();
  const add = (field: Field, value: string) => {
    if (!reading[field].includes(value)) reading[field].push(value);
  };

  for (const [pattern, field, value] of PHRASES)
    if (pattern.test(said)) add(field, value);
  // Letters with their marks, so a word in Devanagari stays whole.
  const words: string[] = said.match(/[\p{L}\p{M}\p{N}_]+/gu) ?? [];
  for (const word of words)
    for (const [field, value] of MEANING.get(word) ?? []) add(field, value);
  for (const [word, tradition] of TRADITION_WORDS)
    if (words.includes(word)) add('tradition', tradition);

  reading.budget = readBudget(text);
  return reading;
}

/** Always shown, read or not, because the blanks say what else a visitor could tell us. */
const PROMPTED: Array<[string, Field]> = [
  ['Mood', 'mood'],
  ['Light', 'light'],
  ['Room', 'room'],
  ['Palette', 'palette'],
  ['Scale', 'scale'],
];
const WHEN_GIVEN: Array<[string, Field]> = [
  ['Season', 'season'],
  ['Occasion', 'occasion'],
  ['Subject', 'subject'],
  ['Tradition', 'tradition'],
  ['Kind', 'kind'],
];

/** The reading as the page shows it: a label, and either what was read or "not given". */
export function readingChips(
  reading: Reading,
): Array<{label: string; value: string; given: boolean}> {
  const chip = ([label, field]: [string, Field]) => ({
    label,
    value: reading[field].join(', ') || 'not given',
    given: reading[field].length > 0,
  });
  return [
    ...PROMPTED.map(chip),
    ...WHEN_GIVEN.map(chip).filter(({given}) => given),
    ...(reading.budget
      ? [
          {
            label: 'Budget',
            value: `under ₹${reading.budget.toLocaleString('en-IN')}`,
            given: true,
          },
        ]
      : []),
  ];
}

/** Everything the reader knows, so the page can say so rather than implying it knows more. */
export const VOCABULARY: Record<Field, readonly string[]> = {
  mood: MOODS,
  light: LIGHTS,
  room: ROOMS,
  palette: COLOUR_NAMES,
  scale: ['small', 'medium', 'large'],
  season: SEASONS.map((season) => season.name),
  occasion: OCCASIONS,
  subject: SUBJECTS,
  tradition: [...SEED_TRADITIONS.map(({name}) => name), 'Contemporary'],
  kind: ['Paintings', 'Drawings', 'Sculpture', 'Textile & craft'],
};
