import {describe, expect, it} from 'vitest';
import {kickerFor, readingMinutes} from '~/routes/journal';

/**
 * The Journal files stories by rasa and labels them by kind, and both come out of the same Shopify
 * tag list. Which tag is which is decided here, so it is worth pinning down: get it wrong and
 * every story is kickered "Shringara", which says nothing a reader did not already see on the chip.
 */
describe('kickerFor', () => {
  it('takes the first tag that is not a rasa', () => {
    expect(kickerFor(['Shringara', 'Materials'])).toBe('Materials');
    expect(kickerFor(['Studio visit', 'Shanta'])).toBe('Studio visit');
  });

  it('ignores the case a rasa was typed in', () => {
    expect(kickerFor(['SHANTA', 'Close look'])).toBe('Close look');
    expect(kickerFor(['shringara'])).toBeNull();
  });

  it('trims what the admin typed', () => {
    expect(kickerFor(['  Process  '])).toBe('Process');
  });

  it('has nothing to show when every tag is a rasa, or there are none', () => {
    expect(kickerFor(['Karuna', 'Veera'])).toBeNull();
    expect(kickerFor([])).toBeNull();
  });
});

describe('readingMinutes', () => {
  it('counts words rather than characters, ignoring the markup around them', () => {
    const body = `<p>${'word '.repeat(440)}</p>`;
    expect(readingMinutes(body)).toBe(2);
  });

  it('never rounds a real story down to nothing', () => {
    expect(readingMinutes('<p>Three words here</p>')).toBe(1);
  });

  it('says nothing rather than zero when there is no story yet', () => {
    expect(readingMinutes('')).toBeNull();
    expect(readingMinutes(null)).toBeNull();
    expect(readingMinutes('<p>   </p>')).toBeNull();
  });
});
