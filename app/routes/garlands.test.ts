import {describe, expect, it} from 'vitest';
import {currentSeasonIndex} from '~/routes/garlands';
import {SEASONS} from '~/lib/navigation';

/**
 * Which ritu it is drives the "This season" mark and the garland shown first on Home. Working it
 * out from the date rather than setting it by hand is the only way it is never three weeks late,
 * so the boundaries are worth pinning down — particularly the one that wraps across the new year.
 */
describe('currentSeasonIndex', () => {
  const on = (iso: string) => SEASONS[currentSeasonIndex(new Date(iso))].name;

  it('turns on the fifteenth of the month, not the first', () => {
    expect(on('2027-03-14T12:00:00Z')).toBe('Shishir');
    expect(on('2027-03-15T12:00:00Z')).toBe('Vasant');
  });

  it('walks through the whole year in order', () => {
    expect(on('2027-04-01T12:00:00Z')).toBe('Vasant');
    expect(on('2027-06-01T12:00:00Z')).toBe('Grishma');
    expect(on('2027-08-01T12:00:00Z')).toBe('Varsha');
    expect(on('2027-10-01T12:00:00Z')).toBe('Sharad');
    expect(on('2027-12-01T12:00:00Z')).toBe('Hemant');
    expect(on('2027-02-01T12:00:00Z')).toBe('Shishir');
  });

  it('keeps early January in Shishir, which began the January before', () => {
    // The wrap is the one that is easy to get wrong: January is Shishir's own month, but only
    // from the 15th, and the days before it still belong to the Shishir that started last year.
    expect(on('2027-01-05T12:00:00Z')).toBe('Shishir');
    expect(on('2027-01-15T12:00:00Z')).toBe('Shishir');
    expect(on('2027-01-14T12:00:00Z')).toBe('Shishir');
  });

  it('never falls outside the six', () => {
    for (let month = 0; month < 12; month += 1) {
      for (const day of [1, 14, 15, 28]) {
        const index = currentSeasonIndex(new Date(2027, month, day));
        expect(index).toBeGreaterThanOrEqual(0);
        expect(index).toBeLessThan(SEASONS.length);
      }
    }
  });
});
