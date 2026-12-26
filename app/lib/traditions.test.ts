import {describe, expect, it} from 'vitest';
import {TOLD_TRADITIONS, traditionStories} from '~/lib/traditions';
import {SEED_TRADITIONS} from '~/lib/map';

describe('traditionStories', () => {
  it('tells the six in the design when the admin is empty', () => {
    expect(traditionStories([])).toEqual(TOLD_TRADITIONS);
  });

  it('uses the names the map and the filters use, so "See works" finds them', () => {
    const names = SEED_TRADITIONS.map((place) => place.name);
    for (const story of TOLD_TRADITIONS.slice(0, -1))
      expect(names).toContain(story.name);
  });

  it('lets the gallery rewrite one field and keeps the rest', () => {
    const warli = traditionStories([
      {name: 'Warli', lookFor: 'Rings of dancers.'},
    ]).find((story) => story.handle === 'warli')!;
    expect(warli.lookFor).toBe('Rings of dancers.');
    expect(warli.note).toContain('rice flour');
    expect(warli.where).toBe('Maharashtra');
  });

  it('leaves the page alone when only the map details are filled in', () => {
    expect(
      traditionStories([{name: 'Warli', place: 'Dahanu, Maharashtra'}]),
    ).toEqual(TOLD_TRADITIONS);
  });

  it('adds a tradition once it has something to look for, before Contemporary', () => {
    const names = traditionStories([
      {name: 'Kalamkari', place: 'Srikalahasti', lookFor: 'Pen-drawn lines.'},
      {name: 'Phad', place: 'Shahpura'},
    ]).map((story) => story.name);
    expect(names.slice(-2)).toEqual(['Kalamkari', 'Contemporary']);
    expect(names).not.toContain('Phad');
  });
});
