import {describe, expect, it} from 'vitest';
import {readGarland, readGarlands} from '~/lib/garlands.server';

const f = (value: string | null) => ({value});

const work = (title: string, id = title) => ({
  id,
  title,
  handle: title.toLowerCase().replace(/\s+/g, '-'),
  availableForSale: true,
  vendor: 'Sita Devi',
  // isArtwork goes by this: a product with no artist behind it is not a work.
  artist: {reference: {handle: 'sita-devi', fields: []}},
  productType: 'Artwork',
  featuredImage: {url: `https://cdn/${id}.jpg`, altText: title},
  priceRange: {minVariantPrice: {amount: '12000', currencyCode: 'INR'}},
});

const garland = (over: Record<string, unknown> = {}) => ({
  handle: 'blue-hours',
  name: f('Blue Hours'),
  works: {references: {nodes: [work('A lake at dusk')]}},
  ...over,
});

describe('readGarland', () => {
  it('reads a garland with its works', () => {
    const read = readGarland(garland());
    expect(read?.name).toBe('Blue Hours');
    expect(read?.works).toHaveLength(1);
  });

  it('hides a garland whose works have not been picked yet', () => {
    // Somebody writes the name and intro first and picks the works days later. An empty
    // garland reads as though everything in it sold.
    expect(readGarland(garland({works: {references: {nodes: []}}}))).toBeNull();
  });

  it('hides one with no name, and one with no handle', () => {
    expect(readGarland(garland({name: f('  ')}))).toBeNull();
    expect(readGarland(garland({handle: null}))).toBeNull();
  });

  it('keeps a work that has sold', () => {
    // A garland is curation, not a shop shelf. One that quietly loses a work each time one
    // sells stops matching its own intro.
    const sold = {...work('Sold piece'), availableForSale: false};
    const read = readGarland(
      garland({works: {references: {nodes: [work('Still here'), sold]}}}),
    );
    expect(read?.works.map((w) => w.title)).toEqual([
      'Still here',
      'Sold piece',
    ]);
  });

  it('prefers a guest curator over the gallery name', () => {
    const read = readGarland(
      garland({
        strung_by: f('The gallery'),
        guest_curator: {
          reference: {
            fields: [
              {key: 'name', value: 'Meera Rao'},
              {key: 'one_line', value: 'Textile historian'},
            ],
          },
        },
      }),
    );
    expect(read?.strungBy).toBe('Meera Rao');
    expect(read?.guest).toEqual({
      name: 'Meera Rao',
      line: 'Textile historian',
      photo: null,
    });
  });

  it('falls back to the first work for a cover', () => {
    expect(readGarland(garland())?.cover).toBe(
      'https://cdn/A lake at dusk.jpg',
    );
  });
});

describe('readGarlands', () => {
  it('leads with a featured garland, then the order set', () => {
    const list = readGarlands([
      garland({handle: 'c', name: f('Third'), order: f('3')}),
      garland({
        handle: 'a',
        name: f('Featured'),
        featured: f('true'),
        order: f('9'),
      }),
      garland({handle: 'b', name: f('Second'), order: f('2')}),
    ]);
    expect(list.map((g) => g.name)).toEqual(['Featured', 'Second', 'Third']);
  });

  it('sorts two unnumbered garlands by name rather than at random', () => {
    // Without this they swap places between page loads, which looks like a bug.
    const list = readGarlands([
      garland({handle: 'b', name: f('Sunlit Rooms')}),
      garland({handle: 'a', name: f('Marigold and Rose')}),
    ]);
    expect(list.map((g) => g.name)).toEqual([
      'Marigold and Rose',
      'Sunlit Rooms',
    ]);
  });

  it('drops the unfinished ones without dropping the rest', () => {
    const list = readGarlands([
      garland({handle: 'a', name: f('Good')}),
      garland({
        handle: 'b',
        name: f('Empty'),
        works: {references: {nodes: []}},
      }),
    ]);
    expect(list.map((g) => g.name)).toEqual(['Good']);
  });
});
