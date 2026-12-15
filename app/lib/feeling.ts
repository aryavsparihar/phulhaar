/**
 * Reading what somebody typed into the gallery's own vocabulary.
 *
 * This is the "How we read it" line on Find a work (brief 4.2 and 7.3): a visitor types "something
 * calm for a dark hallway" and the page shows, plainly, what it understood — mood calm, room
 * hallway, light dark — and says **not given** for everything it did not. Showing the reading is
 * the honest part. A search that quietly guesses and returns something is impossible to argue
 * with; one that says what it heard can be corrected.
 *
 * The brief's own reference implementation uses a keyword reader as a stand-in for a small
 * language model (its `RuleReader`), and so does this. The important property is not cleverness
 * but **closure**: it can only ever return words from our own vocabulary, so a reading can always
 * be turned into a filter. A model that invented "wistful" would have nothing to filter on.
 *
 * When the real service exists this module is what it replaces, and the shape it returns is the
 * contract: same fields, same vocabulary, better reading.
 */

import {MOODS, SEASONS, SUBJECTS} from '~/lib/navigation';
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

/** Rooms a work might be for. Not a metafield: it steers scale and light, not a filter. */
export const ROOMS = [
  'hallway',
  'bedroom',
  'living room',
  'dining room',
  'study',
  'office',
  'stairwell',
  'nursery',
] as const;

export interface Reading {
  mood: string | null;
  season: string | null;
  occasion: string | null;
  light: 'bright' | 'dark' | null;
  room: string | null;
  palette: string[];
  scale: 'small' | 'medium' | 'large' | null;
  subject: string | null;
  tradition: string | null;
  /** A budget in rupees, where one was given. */
  budget: number | null;
}

export const EMPTY_READING: Reading = {
  mood: null,
  season: null,
  occasion: null,
  light: null,
  room: null,
  palette: [],
  scale: null,
  subject: null,
  tradition: null,
  budget: null,
};

/**
 * Words that point at one of ours.
 *
 * Hindi and Hinglish are in here on purpose: the brief's own examples include "barsaat ki shaam",
 * and a gallery of Indian art whose search only understands English is a gallery that has decided
 * who its buyers are.
 */
const SYNONYMS: Record<string, Array<readonly string[]>> = {
  mood: [
    ['Love', 'love', 'romantic', 'pyaar', 'prem'],
    ['Joy', 'joy', 'joyful', 'happy', 'cheerful', 'khushi'],
    [
      'Calm',
      'calm',
      'quiet',
      'peaceful',
      'serene',
      'still',
      'shanti',
      'soothing',
    ],
    ['Wonder', 'wonder', 'magical', 'dreamlike', 'adbhut'],
    ['Devotion', 'devotion', 'devotional', 'sacred', 'bhakti', 'temple'],
    ['Courage', 'courage', 'bold', 'brave', 'strong', 'veera'],
    ['Longing', 'longing', 'wistful', 'melancholy', 'viraha', 'yearning'],
    ['Playful', 'playful', 'fun', 'whimsical', 'lively'],
  ],
  subject: [
    [
      'Birds and creatures',
      'bird',
      'birds',
      'peacock',
      'animal',
      'animals',
      'elephant',
      'mor',
    ],
    ['Rivers and water', 'river', 'water', 'lake', 'pond', 'sea', 'nadi'],
    [
      'Gods and stories',
      'god',
      'gods',
      'krishna',
      'radha',
      'ganesha',
      'myth',
      'mythology',
      'devi',
    ],
    ['Faces and people', 'face', 'faces', 'portrait', 'people', 'woman', 'man'],
    ['Everyday life', 'village', 'market', 'everyday', 'daily life'],
    [
      'Trees and flowers',
      'tree',
      'trees',
      'flower',
      'flowers',
      'lotus',
      'phool',
      'garden',
    ],
    ['Pure colour', 'abstract', 'colour field', 'geometric', 'pattern'],
  ],
  light: [
    ['bright', 'sunny', 'sunlit', 'light', 'airy', 'dhoop'],
    ['dark', 'dim', 'shadowy', 'moody', 'night', 'raat'],
  ],
  season: [
    ['Vasant', 'vasant', 'spring'],
    ['Grishma', 'grishma', 'summer', 'garmi'],
    ['Varsha', 'varsha', 'monsoon', 'rain', 'rains', 'barsaat', 'rainy'],
    ['Sharad', 'sharad', 'autumn'],
    ['Hemant', 'hemant', 'early winter'],
    ['Shishir', 'shishir', 'winter', 'sardi'],
  ],
  occasion: [
    ['A new home', 'new home', 'housewarming', 'griha pravesh'],
    ['A wedding', 'wedding', 'shaadi', 'marriage'],
    ['Festive gifting', 'diwali', 'festival', 'festive', 'gift'],
    ['A new baby', 'baby', 'newborn'],
    ['An anniversary', 'anniversary'],
    ['A retirement', 'retirement'],
    ['The office', 'office', 'boardroom', 'reception'],
  ],
  scale: [
    ['small', 'small', 'tiny', 'little'],
    ['medium', 'medium', 'mid-size'],
    ['large', 'large', 'big', 'huge', 'statement', 'oversized'],
  ],
  palette: [
    ['Sindoor red', 'red', 'crimson', 'sindoor', 'laal'],
    ['Marigold', 'marigold', 'saffron', 'genda'],
    ['Haldi yellow', 'yellow', 'haldi', 'turmeric', 'gold'],
    ['Rani pink', 'pink', 'rani', 'magenta', 'gulabi'],
    ['Indigo', 'indigo', 'blue', 'neela', 'teal'],
    ['Jamun purple', 'purple', 'violet', 'jamun'],
    ['Terracotta', 'terracotta', 'ochre', 'rust', 'earth'],
    ['Kajal black', 'black', 'kajal', 'dark brown'],
    ['Chuna white', 'white', 'cream', 'ivory', 'chuna'],
  ],
};

/** Lower case, punctuation gone, single spaces: what the matching runs against. */
export function normalise(text: string): string {
  return ` ${text
    .toLowerCase()
    .replace(/[^a-z0-9₹\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()} `;
}

/** Whether the text contains a word, as a whole word rather than inside another one. */
function mentions(haystack: string, word: string): boolean {
  return haystack.includes(` ${word} `);
}

function firstMatch(haystack: string, group: string): string | null {
  for (const [canonical, ...words] of SYNONYMS[group]) {
    if ([canonical, ...words].some((word) => mentions(haystack, word))) {
      return canonical;
    }
  }
  return null;
}

/**
 * A budget, written the many ways people write one: "under 30000", "₹30,000", "30k", "under 50 k".
 * Only an upper bound: nobody searching for art has a minimum.
 */
export function readBudget(text: string): number | null {
  const cleaned = text.toLowerCase().replace(/[,₹]/g, '');
  const match = cleaned.match(/(\d+(?:\.\d+)?)\s*(k|thousand|lakh|l\b)?/);
  if (!match) return null;

  const value = Number.parseFloat(match[1]);
  if (!Number.isFinite(value) || value <= 0) return null;

  const unit = match[2];
  const amount =
    unit === 'k' || unit === 'thousand'
      ? value * 1_000
      : unit === 'lakh' || unit === 'l'
        ? value * 100_000
        : value;

  // A bare number under a hundred is a size or a year, not a price.
  return amount >= 1000 ? Math.round(amount) : null;
}

export function readRequest(text: string): Reading {
  const haystack = normalise(text);
  if (haystack.trim().length === 0) return {...EMPTY_READING};

  const palette = SYNONYMS.palette
    .filter(([, ...words]) => words.some((word) => mentions(haystack, word)))
    .map(([canonical]) => canonical);

  const tradition =
    SEED_TRADITIONS.find((entry) =>
      mentions(haystack, entry.name.toLowerCase().split(' ')[0]),
    )?.name ?? null;

  return {
    mood: firstMatch(haystack, 'mood'),
    season: firstMatch(haystack, 'season'),
    occasion: firstMatch(haystack, 'occasion'),
    light: firstMatch(haystack, 'light') as Reading['light'],
    room: ROOMS.find((room) => haystack.includes(` ${room} `)) ?? null,
    palette,
    scale: firstMatch(haystack, 'scale') as Reading['scale'],
    subject: firstMatch(haystack, 'subject'),
    tradition,
    budget: /under|below|upto|up to|less than|budget|₹/.test(text.toLowerCase())
      ? readBudget(text)
      : null,
  };
}

/**
 * The reading as the page shows it: a label and either what was read or "not given".
 *
 * Every field is listed, including the ones that were not read, because the blanks are the useful
 * part. "Room: not given" tells the visitor they can say where it is going.
 */
export function readingChips(
  reading: Reading,
): Array<{label: string; value: string; given: boolean}> {
  const rows: Array<[string, string | null]> = [
    ['Mood', reading.mood],
    ['Colour', reading.palette[0] ?? null],
    ['Palette', reading.palette.length > 1 ? reading.palette.join(', ') : null],
    ['Subject', reading.subject],
    ['Tradition', reading.tradition],
    ['Season', reading.season],
    ['Occasion', reading.occasion],
    ['Light', reading.light],
    ['Room', reading.room],
    ['Scale', reading.scale],
    [
      'Budget',
      reading.budget
        ? `under ₹${reading.budget.toLocaleString('en-IN')}`
        : null,
    ],
  ];

  return (
    rows
      // A reading with nothing in it would be eleven "not given" chips, which says nothing.
      .filter(([label, value]) => value !== null || PROMPTED.includes(label))
      .map(([label, value]) => ({
        label,
        value: value ?? 'not given',
        given: value !== null,
      }))
  );
}

/** The five always shown, read or not, because they are the ones worth prompting for. */
const PROMPTED = ['Colour', 'Subject', 'Palette', 'Room', 'Scale'];

/** The filters a reading can be turned into, for narrowing the catalogue. */
export function filtersFromReading(reading: Reading): Record<string, string> {
  const params: Record<string, string> = {};
  if (reading.mood) params.mood = reading.mood.toLowerCase();
  if (reading.palette[0]) params.colour = reading.palette[0];
  if (reading.tradition) {
    params.tradition = reading.tradition.toLowerCase().replace(/\s+/g, '-');
  }
  if (reading.scale) params.size = reading.scale;
  if (reading.budget) params.under = String(reading.budget);
  return params;
}

/** Everything the reader knows, so the page can say so rather than implying it knows more. */
export const VOCABULARY = {
  moods: MOODS,
  subjects: SUBJECTS,
  seasons: SEASONS.map((season) => season.name),
  colours: COLOUR_NAMES,
  rooms: ROOMS,
};
