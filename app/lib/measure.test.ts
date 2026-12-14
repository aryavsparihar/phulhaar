import {describe, expect, it} from 'vitest';
import {
  cmToInches,
  formatDistance,
  formatLength,
  formatSize,
  fromInputValue,
  inchesToCm,
  otherUnit,
  parseUnit,
  toInputValue,
} from '~/lib/measure';

describe('formatLength', () => {
  it('writes centimetres plainly', () => {
    expect(formatLength(60, 'cm')).toBe('60 cm');
    expect(formatLength(45.5, 'cm')).toBe('45.5 cm');
  });

  it('writes inches to one decimal place, as the brief does', () => {
    expect(formatLength(60, 'in', {asFeet: false})).toBe('23.6 in');
    expect(formatLength(90, 'in', {asFeet: false})).toBe('35.4 in');
  });

  it('speaks a single length of 100 cm or more in feet', () => {
    // The brief's own example: 150 cm reads as 4 ft 11 in.
    expect(formatLength(150, 'in')).toBe('4 ft 11 in');
    expect(formatLength(100, 'in')).toBe('3 ft 3 in');
  });

  it('stays in inches just under the threshold', () => {
    expect(formatLength(99, 'in')).toBe('39 in');
  });

  it('carries 12 inches into another foot rather than writing "4 ft 12 in"', () => {
    // 151.5 cm is 4 ft 11.6 in, which rounds to 12 inches.
    expect(formatLength(151.5, 'in')).toBe('5 ft');
  });

  it('drops the inches when a length is a whole number of feet', () => {
    expect(formatLength(182.88, 'in')).toBe('6 ft');
  });

  it('returns nothing for a measurement that cannot be real', () => {
    expect(formatLength(0, 'cm')).toBe('');
    expect(formatLength(-5, 'in')).toBe('');
    expect(formatLength(Number.NaN, 'cm')).toBe('');
  });
});

describe('formatSize', () => {
  it('reads height × width with the unit written once', () => {
    expect(formatSize({heightCm: 90, widthCm: 60}, 'cm')).toBe('90 × 60 cm');
    expect(formatSize({heightCm: 90, widthCm: 60}, 'in')).toBe(
      '35.4 × 23.6 in',
    );
  });

  it('includes depth only when there is one, for a sculpture', () => {
    expect(formatSize({heightCm: 30, widthCm: 20, depthCm: 15}, 'cm')).toBe(
      '30 × 20 × 15 cm',
    );
  });

  it('keeps a pair in inches even when a side passes 100 cm', () => {
    // Feet are for one length only: "59 × 39.4 in" compares at a glance, "4 ft 11 in × …" does not.
    expect(formatSize({heightCm: 150, widthCm: 100}, 'in')).toBe(
      '59.1 × 39.4 in',
    );
  });

  it('returns nothing when a work has not been measured', () => {
    expect(formatSize({heightCm: 90}, 'cm')).toBe('');
    expect(formatSize({heightCm: null, widthCm: null}, 'cm')).toBe('');
  });
});

describe('converting both ways', () => {
  it('round-trips closely enough for a wall', () => {
    expect(cmToInches(2.54)).toBe(1);
    expect(inchesToCm(1)).toBe(2.5);
    expect(cmToInches(inchesToCm(24))).toBeCloseTo(24, 0);
  });
});

describe('number boxes', () => {
  it('shows the stored centimetres, or their inches', () => {
    expect(toInputValue(60, 'cm')).toBe('60');
    expect(toInputValue(60, 'in')).toBe('23.6');
    expect(toInputValue(null, 'cm')).toBe('');
  });

  it('stores centimetres whichever unit was typed', () => {
    expect(fromInputValue('60', 'cm')).toBe(60);
    expect(fromInputValue('24', 'in')).toBe(61);
    expect(fromInputValue('', 'cm')).toBe(null);
    expect(fromInputValue('nonsense', 'in')).toBe(null);
    expect(fromInputValue('-4', 'cm')).toBe(null);
  });
});

describe('formatDistance', () => {
  it('gives the lamp distance in metres or feet', () => {
    expect(formatDistance(0.6, 'cm')).toBe('0.6 m');
    expect(formatDistance(1.6, 'in')).toBe('5 ft 3 in');
  });
});

describe('parseUnit', () => {
  it('accepts only the two units, so a stale cookie cannot invent a third', () => {
    expect(parseUnit('in')).toBe('in');
    expect(parseUnit('cm')).toBe('cm');
    expect(parseUnit('furlong')).toBe('cm');
    expect(parseUnit(undefined)).toBe('cm');
    expect(otherUnit('cm')).toBe('in');
  });
});
