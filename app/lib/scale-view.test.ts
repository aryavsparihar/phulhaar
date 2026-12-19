import {describe, expect, it} from 'vitest';
import {
  SCALE_FLOOR_PCT,
  SCALE_GIRL_CM,
  SCALE_WALL_CM,
  scaleView,
} from '~/lib/artwork-page';

describe('"Beside her", the work at its true size (brief 4.7)', () => {
  it('stands the girl the same height whatever the work is', () => {
    const small = scaleView(20);
    const large = scaleView(300);
    expect(small.girlHeight).toBeCloseTo(large.girlHeight, 10);
    expect(small.girlHeight).toBeCloseTo(44.76, 1);
  });

  it('draws a taller work taller', () => {
    expect(scaleView(120).artHeight).toBeGreaterThan(scaleView(60).artHeight);
  });

  it('keeps a work the design would overflow inside the wall', () => {
    const huge = scaleView(4000);
    expect(huge.artHeight).toBeCloseTo(
      ((SCALE_WALL_CM - 10) / SCALE_WALL_CM) * (100 - SCALE_FLOOR_PCT),
      5,
    );
    expect(huge.artHeight).toBeLessThan(100 - SCALE_FLOOR_PCT);
  });

  it('never hangs a work below the skirting', () => {
    // A 300 cm work would otherwise be hung at 0 cm and sit on the floor.
    expect(scaleView(300).artBottom).toBeGreaterThan(SCALE_FLOOR_PCT);
  });

  it('hangs a small work higher up the wall than a large one', () => {
    expect(scaleView(30).artBottom).toBeGreaterThan(scaleView(200).artBottom);
  });

  it('stands the girl on the floor, not above it', () => {
    const {girlBottom, girlHeight} = scaleView(60);
    // Her drawing has 14 of its 210 units blank below her feet; that is taken back off.
    expect(girlBottom).toBeCloseTo(
      SCALE_FLOOR_PCT - (14 / 210) * girlHeight,
      10,
    );
    expect(girlBottom).toBeLessThan(SCALE_FLOOR_PCT);
    expect(girlBottom).toBeGreaterThan(0);
  });

  it('draws a work with no measurement rather than nothing at all', () => {
    for (const missing of [null, undefined, 0, -5]) {
      expect(scaleView(missing).artHeight).toBeGreaterThan(0);
    }
    expect(scaleView(null).artHeight).toBeCloseTo(scaleView(60).artHeight, 10);
  });

  it('keeps the design’s own constants', () => {
    expect(SCALE_WALL_CM).toBe(250);
    expect(SCALE_FLOOR_PCT).toBe(7);
    expect(SCALE_GIRL_CM).toBeCloseTo(120.31, 2);
  });
});
