import {describe, expect, it} from 'vitest';
import {readSpace, readShown} from '~/lib/lists.server';

describe('readShown', () => {
  it('hides a band only when the admin plainly said so', () => {
    expect(readShown('false')).toBe(false);
    expect(readShown('False')).toBe(false);
    expect(readShown(' FALSE ')).toBe(false);
  });

  it('shows the band for true, for empty, and for anything unexpected', () => {
    // The dangerous mistake is hiding a band nobody meant to hide, so this errs towards showing.
    expect(readShown('true')).toBe(true);
    expect(readShown('')).toBe(true);
    expect(readShown('yes please')).toBe(true);
  });
});

describe('readSpace', () => {
  it('takes the four amounts the brief offers', () => {
    expect(readSpace('none')).toBe('none');
    expect(readSpace('Small')).toBe('small');
    expect(readSpace(' MEDIUM ')).toBe('medium');
    expect(readSpace('large')).toBe('large');
  });

  it('leaves the page as it is for anything else', () => {
    expect(readSpace('')).toBe('');
    expect(readSpace('huge')).toBe('');
    expect(readSpace('0')).toBe('');
  });
});
