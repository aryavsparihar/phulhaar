import {describe, expect, it} from 'vitest';
import {readSlide} from '~/lib/banner.server';

const base = {
  id: 'gid://1',
  order: {value: '1'},
  headline: {value: 'Original work by Indian artists'},
};

const product = (handle: string) => ({
  handle,
  title: `Work ${handle}`,
  featuredImage: {url: `https://cdn/${handle}.jpg`},
});

describe('the front painting (brief 2.2)', () => {
  it('reads a chosen work, with its link and title', () => {
    const slide = readSlide(
      {...base, front_work: {reference: product('peacock')}},
      0,
    );
    expect(slide?.front).toEqual({
      handle: 'peacock',
      title: 'Work peacock',
      image: 'https://cdn/peacock.jpg',
      artist: null,
    });
  });

  it('falls back to a plain picture, which is not a link', () => {
    const slide = readSlide(
      {
        ...base,
        front_picture: {reference: {image: {url: 'https://cdn/a.jpg'}}},
      },
      0,
    );
    expect(slide?.front?.handle).toBeNull();
    expect(slide?.front?.image).toBe('https://cdn/a.jpg');
  });

  it('prefers the work when both are set, since a work can be bought', () => {
    const slide = readSlide(
      {
        ...base,
        front_work: {reference: product('fish')},
        front_picture: {reference: {image: {url: 'https://cdn/a.jpg'}}},
      },
      0,
    );
    expect(slide?.front?.handle).toBe('fish');
  });

  it('is nothing at all when the gallery chose neither', () => {
    expect(readSlide({...base}, 0)?.front).toBeNull();
  });
});

describe('the orbit slide (brief 2.3)', () => {
  const three = {
    references: {nodes: [product('a'), product('b'), product('c')]},
  };

  it('carries the three works the gallery named', () => {
    const slide = readSlide(
      {...base, is_orbit: {value: 'true'}, orbit_works: three},
      0,
    );
    expect(slide?.orbit.map((work) => work.handle)).toEqual(['a', 'b', 'c']);
    expect(slide?.orbitLatest).toBe(false);
  });

  it('asks for the latest three when it names none', () => {
    const slide = readSlide({...base, is_orbit: {value: 'true'}}, 0);
    expect(slide?.orbit).toEqual([]);
    expect(slide?.orbitLatest).toBe(true);
  });

  it('asks for the latest three when the switch says so, whatever it names', () => {
    const slide = readSlide(
      {
        ...base,
        is_orbit: {value: 'true'},
        orbit_latest: {value: 'true'},
        orbit_works: three,
      },
      0,
    );
    expect(slide?.orbitLatest).toBe(true);
  });

  it('never takes more than three', () => {
    const slide = readSlide(
      {
        ...base,
        is_orbit: {value: 'true'},
        orbit_works: {
          references: {
            nodes: [product('a'), product('b'), product('c'), product('d')],
          },
        },
      },
      0,
    );
    expect(slide?.orbit).toHaveLength(3);
  });

  it('leaves every other slide without an orbit, so Home need not guess', () => {
    const slide = readSlide({...base, orbit_works: three}, 0);
    expect(slide?.orbit).toEqual([]);
    expect(slide?.orbitLatest).toBe(false);
  });

  it('skips a work with no picture, which would be an empty frame', () => {
    const slide = readSlide(
      {
        ...base,
        is_orbit: {value: 'true'},
        orbit_works: {
          references: {
            nodes: [product('a'), {handle: 'b', title: 'B'}, product('c')],
          },
        },
      },
      0,
    );
    expect(slide?.orbit.map((work) => work.handle)).toEqual(['a', 'c']);
  });
});
