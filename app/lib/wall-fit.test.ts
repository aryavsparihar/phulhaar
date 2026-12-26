import {describe, expect, it} from 'vitest';
import {
  hangOnWall,
  idealSize,
  suggestWidth,
  verdictOn,
  WALL,
} from '~/lib/wall-fit';

describe('the size to look for', () => {
  it('is two-thirds of the furniture below', () => {
    expect(suggestWidth(210, 'furniture').ideal).toBe(140);
    expect(suggestWidth(180, 'furniture').ideal).toBe(120);
  });

  it('is two-thirds to three-quarters of an open wall', () => {
    expect(suggestWidth(260, 'wall')).toEqual({ideal: 185, from: 175, to: 195});
  });
});

describe('where it hangs', () => {
  it('stays inside the room however tall the work is', () => {
    for (const against of ['furniture', 'wall'] as const)
      for (const heightCm of [20, 90, 150, 235]) {
        const spot = hangOnWall({widthCm: 100, heightCm}, against);
        expect(spot.bottom).toBeGreaterThan(0);
        expect(spot.bottom + spot.height).toBeLessThanOrEqual(100);
      }
  });

  it('is centred, and drawn to scale', () => {
    const spot = hangOnWall(idealSize(140, 'furniture'), 'furniture');
    expect(spot.left * 2 + spot.width).toBeCloseTo(100, 0);
    expect(spot.width).toBeCloseTo((140 / WALL.width) * 100, 1);
  });
});

describe('what we say about a real work', () => {
  it('warns when it is wider than the furniture, and is glad when it fits', () => {
    expect(verdictOn(220, 210, 'furniture')).toMatch(/top-heavy/);
    expect(verdictOn(140, 210, 'furniture')).toMatch(/comfortable fit/);
    expect(verdictOn(60, 210, 'furniture')).toMatch(/second work/);
    expect(verdictOn(185, 260, 'wall')).toMatch(/Sits well/);
    expect(verdictOn(60, 260, 'wall')).toMatch(/Small for/);
    expect(verdictOn(240, 260, 'wall')).toMatch(/fill the space/);
  });
});
