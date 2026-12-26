import {describe, expect, it} from 'vitest';
import {
  parseGarland,
  readGarland,
  shareHref,
  sharedHandles,
  toggleSaved,
} from './garland-store';

const lotus = {handle: 'lotus', title: 'Lotus'};
const haldi = {handle: 'haldi', title: 'Haldi', artist: 'Asha', ratio: 0.8};

describe('the garland on this device', () => {
  it('strings a work and takes it off again', () => {
    const one = toggleSaved([], lotus);
    expect(one).toEqual([lotus]);
    expect(toggleSaved(toggleSaved(one, haldi), lotus)).toEqual([haldi]);
  });

  it('reads back only what it can trust', () => {
    expect(parseGarland('not json')).toEqual([]);
    expect(parseGarland('{"handle":"x"}')).toEqual([]);
    expect(
      parseGarland(
        JSON.stringify([
          haldi,
          null,
          {title: 'No handle'},
          haldi,
          {...lotus, ratio: 'wide'},
        ]),
      ),
    ).toEqual([haldi, {...lotus}]);
  });

  it('is empty, not broken, when storage is blocked', () => {
    const blocked = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {},
    };
    expect(readGarland(blocked)).toEqual([]);
    expect(readGarland(null)).toEqual([]);
  });

  it('shares handles and nothing personal', () => {
    const href = shareHref([lotus, haldi]);
    expect(href).toBe('/garland/shared?works=lotus,haldi');
    expect(sharedHandles(href.split('works=')[1])).toEqual(['lotus', 'haldi']);
    expect(sharedHandles('lotus,lotus,<script>, ,haldi')).toEqual([
      'lotus',
      'haldi',
    ]);
  });
});
