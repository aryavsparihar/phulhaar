import {describe, expect, it} from 'vitest';
import {NO_FILTERS, type CatalogueFilters} from '~/lib/catalogue';
import {
  clearFiltersForKind,
  facetsForKind,
  isSculpture,
  kindFromSlug,
  mediumHeadingFor,
} from '~/lib/gallery-view';

describe('isSculpture', () => {
  it('recognises the kind however it is written', () => {
    expect(isSculpture('sculpture')).toBe(true);
    expect(isSculpture('Sculpture')).toBe(true);
    expect(isSculpture(' sculpt ')).toBe(true);
    expect(isSculpture('paintings')).toBe(false);
    expect(isSculpture('')).toBe(false);
  });
});

describe('facetsForKind', () => {
  it('shows a sculpture where it sits and whether it can live outside', () => {
    const facets = facetsForKind('sculpture');
    expect(facets).toContain('wheresits');
    expect(facets).toContain('indoors');
  });

  it('hides from sculpture the four that cannot describe it', () => {
    // A terracotta pot has no surface it was painted on, no orientation on a wall, no framing,
    // and nothing to hang above a sofa.
    const facets = facetsForKind('sculpture');
    for (const group of ['surface', 'orientation', 'framing', 'fitsabove']) {
      expect(
        facets,
        `${group} should not be offered for sculpture`,
      ).not.toContain(group);
    }
  });

  it('hides the sculpture-only groups from every other kind', () => {
    for (const kind of ['paintings', 'drawings', 'textile-craft']) {
      const facets = facetsForKind(kind);
      expect(facets).not.toContain('wheresits');
      expect(facets).not.toContain('indoors');
      expect(facets).toContain('surface');
      expect(facets).toContain('orientation');
    }
  });

  it('hides the sculpture-only groups from the all-works view too', () => {
    // With no kind chosen they would sit beside paintings they cannot describe.
    const facets = facetsForKind('');
    expect(facets).not.toContain('wheresits');
    expect(facets).not.toContain('indoors');
  });

  it('offers the shared groups whatever the kind', () => {
    for (const kind of ['', 'paintings', 'sculpture']) {
      for (const group of [
        'place',
        'mood',
        'season',
        'medium',
        'size',
        'price',
        'colour',
      ]) {
        expect(facetsForKind(kind), `${group} for "${kind}"`).toContain(group);
      }
    }
  });

  it('lists them in one order, so the sidebar does not reshuffle between kinds', () => {
    const paintings = facetsForKind('paintings');
    const sculpture = facetsForKind('sculpture');
    const shared = paintings.filter((group) => sculpture.includes(group));

    expect(shared).toEqual(
      sculpture.filter((group) => paintings.includes(group)),
    );
  });
});

describe('mediumHeadingFor', () => {
  it('calls it Material for sculpture and Medium for the rest', () => {
    expect(mediumHeadingFor('sculpture')).toBe('Material');
    expect(mediumHeadingFor('paintings')).toBe('Medium');
    expect(mediumHeadingFor('')).toBe('Medium');
  });
});

describe('clearFiltersForKind', () => {
  const chosen: CatalogueFilters = {
    ...NO_FILTERS,
    kind: 'sculpture',
    whereItSits: 'Floor',
    indoorsOutdoors: 'Indoors',
    surface: 'Canvas',
    orientation: 'portrait',
    framed: true,
    readyToHang: true,
    medium: 'Terracotta',
    tradition: 'Gond',
    colour: 'Indigo',
  };

  it('drops what the kind being entered cannot describe', () => {
    // Leaving "Floor" on while showing paintings empties the gallery with no sign of why.
    const toPaintings = clearFiltersForKind(chosen, 'paintings');
    expect(toPaintings.whereItSits).toBe('');
    expect(toPaintings.indoorsOutdoors).toBe('');

    const toSculpture = clearFiltersForKind(chosen, 'sculpture');
    expect(toSculpture.surface).toBe('');
    expect(toSculpture.orientation).toBe(null);
    expect(toSculpture.framed).toBe(null);
    expect(toSculpture.readyToHang).toBe(null);
  });

  it('keeps what means the same thing on either side', () => {
    // Mood, price, colour, tradition and place all survive the move.
    const moved = clearFiltersForKind(chosen, 'paintings');
    expect(moved.tradition).toBe('Gond');
    expect(moved.colour).toBe('Indigo');
    expect(moved.medium).toBe('Terracotta');
  });

  it('sets the kind it was asked for', () => {
    expect(clearFiltersForKind(chosen, 'drawings').kind).toBe('drawings');
    expect(clearFiltersForKind(chosen, '').kind).toBe('');
  });

  it('clears the sculpture-only filters when moving to all works', () => {
    // "All works" shows paintings too, so a sculpture-only filter would hide them all.
    expect(clearFiltersForKind(chosen, '').whereItSits).toBe('');
  });

  it('changes nothing else about the filters it was given', () => {
    const before = {...chosen};
    clearFiltersForKind(chosen, 'paintings');
    expect(chosen).toEqual(before);
  });
});

describe('kindFromSlug', () => {
  it('finds each of the four, and nothing else', () => {
    expect(kindFromSlug('sculpture')?.productType).toBe('Sculpture');
    expect(kindFromSlug('textile-craft')?.label).toBe('Textile & craft');
    expect(kindFromSlug('nonsense')).toBe(null);
    expect(kindFromSlug('')).toBe(null);
  });
});
