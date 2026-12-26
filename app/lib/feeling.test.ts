import {describe, expect, it} from 'vitest';
import {
  readBudget,
  readingChips,
  readRequest,
  VOCABULARY,
  type Reading,
} from '~/lib/feeling';

/** Only what was read, so a test can say the whole of it. */
const read = (text: string) =>
  Object.fromEntries(
    Object.entries(readRequest(text)).filter(([, value]) =>
      Array.isArray(value) ? value.length : value !== null,
    ),
  );

describe('readRequest', () => {
  it('reads the brief’s own examples', () => {
    expect(read('something calm for a dark hallway')).toEqual({
      mood: ['Calm'],
      light: ['very little'],
      room: ['hallway'],
    });
    expect(
      read('something calm and large for a hallway that gets no light'),
    ).toEqual({
      mood: ['Calm'],
      light: ['very little'],
      room: ['hallway'],
      scale: ['large'],
    });
  });

  it('reads a colour and a subject together', () => {
    expect(read('the blue one with the peacock')).toEqual({
      palette: ['Indigo'],
      subject: ['Birds and creatures'],
    });
  });

  it('understands Hinglish, which half the buyers will type', () => {
    // A gallery of Indian art whose search only understands English has decided who it is for.
    expect(read('barsaat ki shaam')).toEqual({
      season: ['Varsha'],
      light: ['evening'],
    });
    expect(read('kuch shanti ke liye').mood).toEqual(['Calm']);
    expect(read('shaadi ke liye kuch laal')).toEqual({
      occasion: ['A wedding'],
      palette: ['Sindoor red'],
    });
  });

  it('understands Hindi in its own script', () => {
    expect(read('नीला पानी और कमल')).toEqual({
      palette: ['Indigo'],
      subject: ['Rivers and water', 'Trees and flowers'],
    });
  });

  it('reads the kind of work, the occasion and the room', () => {
    expect(read('a sculpture for our puja room, for Diwali')).toEqual({
      kind: ['Sculpture'],
      room: ['prayer room'],
      mood: ['Devotion'],
      occasion: ['Festive gifting'],
    });
  });

  it('reads winter as both of our winter seasons', () => {
    expect(read('winter').season).toEqual(['Hemant', 'Shishir']);
  });

  it('reads a tradition by any of its names', () => {
    expect(read('a madhubani for my mother').tradition).toEqual(['Madhubani']);
    expect(read('Mithila').tradition).toEqual(['Madhubani']);
    expect(read('something modern').tradition).toEqual(['Contemporary']);
  });

  it('can only ever return words from our own vocabulary', () => {
    // The property that matters: a reading has to be something the catalogue can be matched on.
    const reading = readRequest(
      'a wistful iridescent winter painting, red blue gold, by the kitchen stairs, for a wedding at night, large, gond',
    );
    for (const [field, allowed] of Object.entries(VOCABULARY)) {
      const values = reading[field as keyof typeof VOCABULARY];
      for (const value of values) expect(allowed).toContain(value);
    }
  });

  it('reads nothing from nothing, rather than guessing', () => {
    expect(read('')).toEqual({});
    expect(read('   ')).toEqual({});
    expect(read('qwertyuiop')).toEqual({});
  });

  it('matches whole words, so "blackbird" is not the colour black', () => {
    expect(readRequest('a blackbird').palette).toEqual([]);
  });

  it('does not carry one reading into the next', () => {
    readRequest('calm');
    expect(readRequest('').mood).toEqual([]);
  });
});

describe('readBudget', () => {
  it('reads the many ways a budget is written', () => {
    expect(readBudget('under 30000')).toBe(30000);
    expect(readBudget('below ₹30,000')).toBe(30000);
    expect(readBudget('max 30k')).toBe(30000);
    expect(readBudget('around Rs. 50 k')).toBe(50000);
    expect(readBudget('within 2 lakh')).toBe(200000);
    expect(readBudget('30 hazaar tak')).toBe(30000);
    expect(readBudget('₹ 1.5 lakh se kam')).toBe(150000);
  });

  it('does not mistake a size or a year for a price', () => {
    expect(readBudget('under 60 cm')).toBe(null);
    expect(readBudget('a 60 x 90 painting')).toBe(null);
    expect(readBudget('from 1920')).toBe(null);
  });
});

describe('readingChips', () => {
  const chipsOf = (text: string) =>
    Object.fromEntries(
      readingChips(readRequest(text)).map(({label, value}) => [label, value]),
    );

  it('always shows the five worth prompting for, read or not', () => {
    // The blanks are the useful part: "Room: not given" tells the visitor they can say where it
    // is going.
    expect(chipsOf('something calm')).toEqual({
      Mood: 'Calm',
      Light: 'not given',
      Room: 'not given',
      Palette: 'not given',
      Scale: 'not given',
    });
  });

  it('adds the rest only when they were said', () => {
    expect(chipsOf('a calm indigo madhubani under 30000')).toMatchObject({
      Palette: 'Indigo',
      Tradition: 'Madhubani',
      Budget: 'under ₹30,000',
    });
  });

  it('marks what was read as read', () => {
    const chips = readingChips({...readRequest('calm')} satisfies Reading);
    expect(chips.filter(({given}) => given).map(({label}) => label)).toEqual([
      'Mood',
    ]);
  });
});
