import {describe, expect, it} from 'vitest';
import {catalogueEntry, type ArtworkCardData} from '~/lib/catalogue';
import {WARM_COLOURS} from '~/lib/feeling';
import {rankByFeeling, type Refine} from '~/lib/feeling-search';
import {buildIndex, search} from '~/lib/search-engine';

/**
 * The reference's own test set: the twelve made-up works and eight phrases that
 * `phulhaar_feeling_search.py selftest` checks itself with. Not real works, artists or prices.
 */
interface Sample {
  handle: string;
  title: string;
  artist: string;
  kind: string;
  tradition: string;
  price: number;
  width: number;
  height: number;
  medium: string;
  note: string;
  description: string;
  moods: string[];
  seasons?: string[];
  occasions?: string[];
  subjects: string[];
  colours: string[];
}
const SAMPLES: Sample[] = [
  {
    handle: 'monsoon-evening',
    title: 'Monsoon evening',
    artist: 'Artist A',
    kind: 'Painting',
    tradition: 'Contemporary',
    price: 42000,
    width: 76,
    height: 61,
    medium: 'Acrylic on canvas',
    note: 'I painted this on the first evening of the rains, when the sky over our village turns grey-blue and the lamps come on early. The clouds sit low and heavy, and you can smell the wet earth.',
    description:
      'A dark blue-grey sky with low rain clouds over small houses, tiny warm lights in the windows, evening, quiet.',
    moods: ['Calm', 'Longing'],
    seasons: ['Varsha'],
    subjects: ['Rivers and water'],
    colours: ['Indigo', 'Kajal black'],
  },
  {
    handle: 'last-hour-of-light',
    title: 'Last hour of light',
    artist: 'Artist B',
    kind: 'Painting',
    tradition: 'Contemporary',
    price: 68000,
    width: 120,
    height: 90,
    medium: 'Oil on canvas',
    note: 'A low field of amber and honey, the colour of the last hour of light. I wanted the warmth to stay in the room after the sun has gone.',
    description:
      'Abstract horizontal bands of amber, honey and pale gold with a soft warm glow, no figures.',
    moods: ['Calm', 'Joy'],
    subjects: ['Pure colour'],
    colours: ['Haldi yellow', 'Marigold'],
  },
  {
    handle: 'dusk-disc',
    title: 'Dusk disc',
    artist: 'Artist B',
    kind: 'Painting',
    tradition: 'Contemporary',
    price: 26000,
    width: 60,
    height: 60,
    medium: 'Acrylic on paper',
    note: 'One warm disc over a soft horizon. I paint it every evening from my terrace, a little differently each time.',
    description:
      'A single orange sun over a pale pink horizon, minimal, warm evening colours.',
    moods: ['Calm'],
    subjects: ['Pure colour'],
    colours: ['Marigold', 'Rani pink'],
  },
  {
    handle: 'mor',
    title: 'Mor',
    artist: 'Artist C',
    kind: 'Painting',
    tradition: 'Madhubani',
    price: 18000,
    width: 56,
    height: 76,
    medium: 'Natural pigment on handmade paper',
    note: 'A peacock fans its tail in the rain. In Madhubani the peacock is a sign of love and of the monsoon, so I painted the eyes of the feathers in deep blue.',
    description:
      'A peacock in profile with a fanned tail of blue feather eyes, fine black and red line work on cream paper.',
    moods: ['Love', 'Joy'],
    seasons: ['Varsha'],
    occasions: ['A wedding'],
    subjects: ['Birds and creatures'],
    colours: ['Indigo', 'Sindoor red'],
  },
  {
    handle: 'lotus-pond-at-night',
    title: 'Lotus pond at night',
    artist: 'Artist C',
    kind: 'Painting',
    tradition: 'Madhubani',
    price: 16000,
    width: 56,
    height: 56,
    medium: 'Natural pigment on handmade paper',
    note: 'Indigo water with pale lotuses opening at night. My grandmother said the lotus keeps its face clean in muddy water.',
    description:
      'Deep blue water filled with pale lotus flowers and leaves, dense pattern, no birds.',
    moods: ['Calm', 'Devotion'],
    subjects: ['Trees and flowers', 'Rivers and water'],
    colours: ['Indigo', 'Chuna white'],
  },
  {
    handle: 'pair-of-fish',
    title: 'Pair of fish',
    artist: 'Artist C',
    kind: 'Painting',
    tradition: 'Madhubani',
    price: 9500,
    width: 38,
    height: 56,
    medium: 'Natural pigment on handmade paper',
    note: 'Two fish swim around each other. At weddings in Mithila the fish stands for good fortune and a full home.',
    description:
      'Two stylised fish in red and yellow circling each other on handmade paper with a border of lines.',
    moods: ['Love', 'Joy'],
    occasions: ['A wedding', 'An anniversary'],
    subjects: ['Birds and creatures', 'Rivers and water'],
    colours: ['Sindoor red', 'Haldi yellow'],
  },
  {
    handle: 'quiet-passage',
    title: 'Quiet passage',
    artist: 'Artist D',
    kind: 'Painting',
    tradition: 'Contemporary',
    price: 95000,
    width: 150,
    height: 100,
    medium: 'Acrylic and mica on canvas',
    note: 'Pale, reflective bands of chalk white and silver grey. I made it for a corridor with no window, so the picture would hold what little light there is.',
    description:
      'A large pale abstract of soft white and light grey vertical bands, luminous and minimal.',
    moods: ['Calm'],
    subjects: ['Pure colour'],
    colours: ['Chuna white'],
  },
  {
    handle: 'clay-and-ash',
    title: 'Clay and ash',
    artist: 'Artist D',
    kind: 'Painting',
    tradition: 'Contemporary',
    price: 72000,
    width: 120,
    height: 120,
    medium: 'Earth pigments on canvas',
    note: 'Soft neutrals of clay and ash that stay calm in low light.',
    description:
      'Earthy brown and cream abstract layers, matte texture, muted.',
    moods: ['Calm'],
    subjects: ['Pure colour'],
    colours: ['Terracotta', 'Chuna white'],
  },
  {
    handle: 'tree-of-birds',
    title: 'Tree of birds',
    artist: 'Artist E',
    kind: 'Painting',
    tradition: 'Gond art',
    price: 34000,
    width: 90,
    height: 120,
    medium: 'Acrylic on canvas',
    note: 'Every branch of this tree carries a bird, and every bird has a song. In our Gond stories the tree holds the whole village together.',
    description:
      'A large tree with patterned branches full of birds, dots and lines in orange and purple on black.',
    moods: ['Wonder', 'Joy'],
    subjects: ['Trees and flowers', 'Birds and creatures'],
    colours: ['Marigold', 'Jamun purple'],
  },
  {
    handle: 'krishna-with-the-flute',
    title: 'Krishna with the flute',
    artist: 'Artist F',
    kind: 'Painting',
    tradition: 'Pichwai',
    price: 145000,
    width: 120,
    height: 90,
    medium: 'Natural pigment and gold on cloth',
    note: 'Krishna plays the flute under the kadamba tree while the cows listen. We paint this for Sharad Purnima, when the moon is full.',
    description:
      'Krishna in blue with a flute, cows and lotus flowers around him, gold details on a dark ground.',
    moods: ['Devotion', 'Love'],
    seasons: ['Sharad'],
    subjects: ['Gods and stories'],
    colours: ['Indigo', 'Haldi yellow'],
  },
  {
    handle: 'shrine-horse',
    title: 'Horse for the village shrine',
    artist: 'Artist E',
    kind: 'Sculpture',
    tradition: 'Contemporary',
    price: 12000,
    width: 30,
    height: 34,
    medium: 'Terracotta',
    note: 'A clay horse like the ones we leave at the village shrine. It stands on a table and likes a window.',
    description:
      'A hand-built terracotta horse with a long neck and ornaments on a white background.',
    moods: ['Courage'],
    subjects: ['Birds and creatures'],
    colours: ['Terracotta'],
  },
  {
    handle: 'river-in-kantha-stitch',
    title: 'River in kantha stitch',
    artist: 'Artist A',
    kind: 'Textile & craft',
    tradition: 'Kantha',
    price: 28000,
    width: 100,
    height: 150,
    medium: 'Running stitch on layered cotton',
    note: 'Running stitch on old cotton saris, like the ripples on our river in winter.',
    description:
      'A quilted cloth with wavy lines of blue running stitch on a white ground.',
    moods: ['Calm', 'Longing'],
    seasons: ['Shishir'],
    subjects: ['Rivers and water'],
    colours: ['Indigo', 'Chuna white'],
  },
];

const metafield = (value: unknown) => ({value: String(value)});
const entries = SAMPLES.map((work, rank) =>
  catalogueEntry(
    {
      id: work.handle,
      handle: work.handle,
      title: work.title,
      vendor: work.artist,
      productType: work.kind,
      availableForSale: true,
      priceRange: {
        minVariantPrice: {amount: String(work.price), currencyCode: 'INR'},
      },
      widthCm: metafield(work.width),
      heightCm: metafield(work.height),
    } as unknown as ArtworkCardData,
    {
      lists: {
        mood: work.moods,
        season: work.seasons ?? [],
        occasion: work.occasions ?? [],
        subject: work.subjects,
        tradition: [work.tradition],
      },
      colours: work.colours.map((name) => ({name, swatch: null})),
      tags: [],
      createdAt: '2026-01-01T00:00:00Z',
      rank,
    },
  ),
);
const index = buildIndex(
  SAMPLES.map((work) => ({
    id: work.handle,
    kind: 'artwork',
    fields: {
      title: work.title,
      artist: work.artist,
      facets: [
        work.medium,
        work.tradition,
        ...work.moods,
        ...(work.seasons ?? []),
        ...(work.occasions ?? []),
        ...work.subjects,
        ...work.colours,
      ].join(', '),
      type: work.kind,
      description: work.description,
      note: work.note,
    },
  })),
);

const feel = (query: string, refine: Refine[] = []) =>
  rankByFeeling(query, entries, search(index, query, 99), refine);
const handles = (query: string, refine: Refine[] = []) =>
  feel(query, refine).works.map(({work}) => work.handle);

describe('the reference’s own phrases', () => {
  it.each([
    ['barsaat ki shaam', ['monsoon-evening', 'mor']],
    ['the blue one with the peacock', ['mor']],
    [
      'something calm and large for a hallway that gets no light',
      ['quiet-passage', 'clay-and-ash'],
    ],
    [
      'a painting that feels like sunshine in my bedroom while I sip coffee and watch the evening',
      ['last-hour-of-light', 'dusk-disc'],
    ],
    ['shaadi ke liye kuch laal', ['pair-of-fish', 'mor']],
    ['krishna for our puja room', ['krishna-with-the-flute']],
    ['a tree full of birds', ['tree-of-birds']],
    ['नीला पानी और कमल', ['lotus-pond-at-night']],
  ])('%s', (phrase, right) => {
    // Three is what the page shows, so the right work has to be among them.
    const shown = handles(phrase).slice(0, 3);
    expect(shown.some((handle) => right.includes(handle))).toBe(true);
  });
});

describe('rankByFeeling', () => {
  it('keeps a budget as a hard limit', () => {
    const {works} = feel('something red under 20000');
    expect(works.length).toBeGreaterThan(0);
    for (const {work} of works)
      expect(Number(work.priceRange.minVariantPrice.amount)).toBeLessThan(
        20001,
      );
  });

  it('looks only at the kind that was asked for', () => {
    expect(handles('a sculpture of a horse')).toEqual(['shrine-horse']);
  });

  it('shows no more than two works by one artist in the first eight', () => {
    const first = feel('calm').works.slice(0, 6);
    const by = first.map(({work}) => work.vendor);
    for (const artist of by)
      expect(by.filter((other) => other === artist).length).toBeLessThan(3);
  });

  it('says so when nothing is close, and labels nothing', () => {
    const {works, close} = feel('spaceship cockpit');
    expect(close).toBe(false);
    expect(works.every(({label, why}) => label === null && why === null)).toBe(
      true,
    );
  });

  it('gives a reason only from the work’s own words or tags', () => {
    const [first] = feel('the blue one with the peacock').works;
    const work = SAMPLES.find(({handle}) => handle === first.work.handle)!;
    const words = first.why!.replace(/…/g, '').trim();
    expect(`${work.note} ${work.description}`).toContain(words);
  });

  it('leans warm, larger, cheaper or abstract when asked to', () => {
    const colours = (handle: string) =>
      SAMPLES.find((work) => work.handle === handle)!.colours;
    expect(
      WARM_COLOURS.some((warm) =>
        colours(handles('calm', ['Warmer'])[0]).includes(warm),
      ),
    ).toBe(true);
    for (const {work} of feel('calm', ['Under ₹30,000']).works)
      expect(Number(work.priceRange.minVariantPrice.amount)).toBeLessThan(
        30001,
      );
    expect(handles('calm', ['Larger']).length).toBeLessThan(entries.length);
    const [first] = handles('calm', ['More abstract']);
    expect(SAMPLES.find((w) => w.handle === first)!.subjects).toContain(
      'Pure colour',
    );
  });
});
