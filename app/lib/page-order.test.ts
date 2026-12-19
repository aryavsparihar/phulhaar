import {describe, expect, it} from 'vitest';
import {inPageOrder} from '~/lib/page-order';
import {readPageOrder} from '~/lib/lists.server';

const bands = [
  {section: 'Newly strung'},
  {section: 'Find a work'},
  {section: 'The gallery'},
  {section: 'Garlands'},
];
const names = (list: Array<{section: string}>) =>
  list.map((band) => band.section);

describe('inPageOrder', () => {
  it('leaves the page as the previews drew it when nobody has reordered it', () => {
    expect(names(inPageOrder(bands, undefined))).toEqual(names(bands));
    expect(names(inPageOrder(bands, []))).toEqual(names(bands));
  });

  it('puts the bands the gallery listed in the order it listed them', () => {
    expect(names(inPageOrder(bands, ['garlands', 'newly strung']))).toEqual([
      'Garlands',
      'Newly strung',
      'Find a work',
      'The gallery',
    ]);
  });

  it('keeps a band the list does not mention, after the ones it does', () => {
    // A half-filled list is the likely case, and it must not lose a band.
    const out = inPageOrder(bands, ['the gallery']);
    expect(names(out)).toEqual([
      'The gallery',
      'Newly strung',
      'Find a work',
      'Garlands',
    ]);
  });

  it('ignores a listed band the page does not have', () => {
    expect(
      names(inPageOrder(bands, ['a band we removed', 'garlands'])),
    ).toEqual(['Garlands', 'Newly strung', 'Find a work', 'The gallery']);
  });

  it('matches whatever case and spacing the admin typed', () => {
    expect(names(inPageOrder(bands, ['  THE   Gallery ']))[0]).toBe(
      'The gallery',
    );
  });
});

describe('readPageOrder', () => {
  it('reads a page and its sections, folded for matching', () => {
    expect(
      readPageOrder([
        {
          page: {value: 'Home'},
          sections: {
            references: {
              nodes: [
                {section: {value: 'Garlands'}},
                {section: {value: 'Newly  Strung'}},
              ],
            },
          },
        },
      ]),
    ).toEqual({home: ['garlands', 'newly strung']});
  });

  it('skips an entry with no page, and one whose list is empty', () => {
    expect(
      readPageOrder([
        {page: {value: ''}, sections: null},
        {page: {value: 'Home'}, sections: {references: {nodes: []}}},
      ]),
    ).toEqual({});
  });
});
