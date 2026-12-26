import {describe, expect, it} from 'vitest';
import {onTheThread, openingOf, type ArtistFace} from '~/lib/artists';

describe('openingOf', () => {
  it('keeps a short statement whole', () => {
    expect(openingOf(' I begin with\n the border. ')).toBe(
      'I begin with the border.',
    );
  });

  it('stops a long one at the end of a sentence', () => {
    const opening = 'I begin with the border. Then the river.';
    expect(
      openingOf(`${opening} ${'And more words follow '.repeat(20)}.`),
    ).toBe(opening);
  });

  it('never cuts a word in half', () => {
    const cut = openingOf('elephant '.repeat(60)) ?? '';
    expect(cut.endsWith('elephant…')).toBe(true);
    expect(cut.length).toBeLessThanOrEqual(182);
  });

  it('has nothing to say for an artist who has written nothing', () => {
    expect(openingOf(null)).toBeNull();
    expect(openingOf('   ')).toBeNull();
  });
});

describe('onTheThread', () => {
  const face = (
    handle: string,
    over: Partial<ArtistFace> = {},
  ): ArtistFace => ({
    handle,
    name: handle,
    city: null,
    state: null,
    tradition: null,
    portrait: null,
    quote: null,
    line: null,
    ...over,
  });

  it('leads with artists who have words and a portrait, and keeps to six', () => {
    const all = [
      face('quiet'),
      face('line', {line: 'x'}),
      face('told', {quote: 'x', portrait: 'p'}),
      ...['a', 'b', 'c', 'd'].map((name) => face(name)),
    ];
    const six = onTheThread(all);
    expect(six).toHaveLength(6);
    expect(six.slice(0, 2).map((artist) => artist.handle)).toEqual([
      'told',
      'line',
    ]);
  });
});
