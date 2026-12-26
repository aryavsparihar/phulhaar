import {describe, expect, it} from 'vitest';
import {climbTo, momentAt, runFor, sitsAt, standsAt} from '~/lib/girl';

const work = (left: number, width = 28) => ({left, width});

describe('standsAt', () => {
  it('starts on the left of the work', () => {
    expect(standsAt(null, work(36))).toBeCloseTo(23.4);
  });

  it('stays where she is while the work is still within a step or two', () => {
    const spot = standsAt(null, work(36));
    expect(standsAt(spot, work(40))).toBe(spot);
    expect(standsAt(spot, work(34))).toBe(spot);
  });

  it('runs after a work that has been moved away, to the nearer side', () => {
    const spot = standsAt(null, work(36));
    expect(standsAt(spot, work(60))).toBeCloseTo(47.4);
    // No room for her on its left, so she goes round to its right.
    expect(standsAt(spot, work(6))).toBeCloseTo(34.6);
  });

  it('never leaves the picture, even beside a work as wide as it', () => {
    expect(standsAt(null, work(0, 100))).toBe(0);
    expect(standsAt(null, work(2, 96))).toBe(0);
  });
});

describe('sitsAt', () => {
  it('sits under the work and stays there until it is well away', () => {
    const spot = sitsAt(null, work(36));
    expect(spot).toBeCloseTo(43.5);
    expect(sitsAt(spot, work(50))).toBe(spot);
    expect(sitsAt(spot, work(70))).toBeCloseTo(77.5);
  });
});

describe('momentAt', () => {
  const run = (bottom: number) =>
    Array.from({length: 48}, (_, tick) => momentAt(tick, bottom));

  it('is happy when she can see the work, and cross when it is too high', () => {
    expect(run(42)).toContain('m-wave');
    expect(run(42)).not.toContain('m-tsun');
    expect(run(60)).toContain('m-tsun');
    expect(run(60)).not.toContain('m-wave');
  });

  it('has nothing to climb for when the work is at her own height', () => {
    expect(climbTo(20)).toBe(0);
    expect(run(20)).not.toContain('m-climbup');
  });

  it('never does the same thing twice running, or it would not start again', () => {
    for (const bottom of [42, 60]) {
      const moments = run(bottom);
      for (let i = 1; i < moments.length; i += 1)
        expect(moments[i]).not.toBe(moments[i - 1]);
    }
  });
});

it('runs for longer when it is further, within reason', () => {
  expect(runFor(10, 12)).toBe(1.1);
  expect(runFor(10, 25)).toBe(1.8);
  expect(runFor(80, 0)).toBe(2.2);
});
