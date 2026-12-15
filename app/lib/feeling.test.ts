import {describe, expect, it} from 'vitest';
import {
  COLOUR_NAMES,
  EMPTY_READING,
  filtersFromReading,
  readBudget,
  readingChips,
  readRequest,
  VOCABULARY,
} from '~/lib/feeling';

describe('readRequest', () => {
  it('reads the brief’s own example', () => {
    // "something calm for a dark hallway"
    const reading = readRequest('something calm for a dark hallway');

    expect(reading.mood).toBe('Calm');
    expect(reading.light).toBe('dark');
    expect(reading.room).toBe('hallway');
  });

  it('reads a colour and a subject together', () => {
    const reading = readRequest('the blue one with the peacock');

    expect(reading.palette).toContain('Indigo');
    expect(reading.subject).toBe('Birds and creatures');
  });

  it('understands Hindi and Hinglish, which half the buyers will type', () => {
    // A gallery of Indian art whose search only understands English has decided who it is for.
    expect(readRequest('barsaat ki shaam').season).toBe('Varsha');
    expect(readRequest('kuch shanti ke liye').mood).toBe('Calm');
    expect(readRequest('laal aur gulabi').palette).toEqual([
      'Sindoor red',
      'Rani pink',
    ]);
  });

  it('reads a tradition by name', () => {
    expect(readRequest('a madhubani for my mother').tradition).toContain(
      'Madhubani',
    );
  });

  it('can only ever return words from our own vocabulary', () => {
    // The property that matters: a reading has to be turnable into a filter, so a reader that
    // invented "wistful" as a mood would have nothing to filter on.
    const reading = readRequest(
      'something wistful and iridescent for a vestibule',
    );

    if (reading.mood) expect(VOCABULARY.moods).toContain(reading.mood);
    for (const colour of reading.palette) {
      expect(COLOUR_NAMES).toContain(colour);
    }
  });

  it('reads nothing from nothing, rather than guessing', () => {
    expect(readRequest('')).toEqual(EMPTY_READING);
    expect(readRequest('   ')).toEqual(EMPTY_READING);
    expect(readRequest('qwertyuiop').mood).toBe(null);
  });

  it('matches whole words, so "blackbird" is not the colour black', () => {
    expect(readRequest('a blackbird').palette).not.toContain('Kajal black');
  });

  it('collects every colour mentioned, in the catalogue’s order', () => {
    const reading = readRequest('indigo, marigold and a little white');
    expect(reading.palette).toEqual(['Marigold', 'Indigo', 'Chuna white']);
  });
});

describe('readBudget', () => {
  it('reads the many ways a budget is written', () => {
    expect(readBudget('under 30000')).toBe(30000);
    expect(readBudget('₹30,000')).toBe(30000);
    expect(readBudget('30k')).toBe(30000);
    expect(readBudget('under 50 k')).toBe(50000);
    expect(readBudget('2 lakh')).toBe(200000);
  });

  it('does not mistake a size or a year for a price', () => {
    expect(readBudget('60 cm')).toBe(null);
    expect(readBudget('from 1920')).toBe(1920);
  });

  it('only reads one when the words suggest a budget at all', () => {
    // "a 60 x 90 painting" has a number in it and no price.
    expect(readRequest('a 60 x 90 painting').budget).toBe(null);
    expect(readRequest('something under 30000').budget).toBe(30000);
  });
});

describe('readingChips', () => {
  it('always shows the five worth prompting for, read or not', () => {
    // The blanks are the useful part: "Room: not given" tells the visitor they can say where it
    // is going.
    const chips = readingChips(readRequest('something calm'));
    const labels = chips.map((chip) => chip.label);

    for (const prompted of ['Colour', 'Subject', 'Palette', 'Room', 'Scale']) {
      expect(labels).toContain(prompted);
    }
    expect(chips.find((chip) => chip.label === 'Room')?.value).toBe(
      'not given',
    );
    expect(chips.find((chip) => chip.label === 'Room')?.given).toBe(false);
  });

  it('shows what was read as read', () => {
    const chips = readingChips(readRequest('a calm indigo work for a bedroom'));
    const mood = chips.find((chip) => chip.label === 'Mood');

    expect(mood?.value).toBe('Calm');
    expect(mood?.given).toBe(true);
  });

  it('leaves out what was neither read nor worth prompting for', () => {
    const labels = readingChips(readRequest('something calm')).map(
      (chip) => chip.label,
    );
    expect(labels).not.toContain('Occasion');
  });
});

describe('filtersFromReading', () => {
  it('turns a reading into something the gallery can filter by', () => {
    const params = filtersFromReading(
      readRequest('a calm indigo madhubani under 30000'),
    );

    expect(params.mood).toBe('calm');
    expect(params.colour).toBe('Indigo');
    expect(params.under).toBe('30000');
    expect(params.tradition).toContain('madhubani');
  });

  it('returns nothing it did not read', () => {
    expect(filtersFromReading(readRequest('qwertyuiop'))).toEqual({});
  });
});
