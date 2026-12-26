import {describe, expect, it} from 'vitest';
import {namesFromMenu, type RawMenuItem} from '~/lib/menus';

const ours = ['https://phulhaar.myshopify.com'];

const shipped = [
  {
    label: 'Paintings',
    to: '/collections/paintings',
    kind: 'paintings',
    columns: [
      {heading: 'Traditions', links: [{label: 'Madhubani', to: '/a'}]},
      {heading: 'Newly arrived', links: [{label: 'The newest work', to: '/b'}]},
    ],
  },
  {label: 'Artists', to: '/artists'},
];

const item = (
  title: string,
  path: string,
  items?: RawMenuItem[],
): RawMenuItem => ({
  title,
  url: `https://phulhaar.myshopify.com${path}`,
  items,
});

describe("the header's garland, from the Shopify main-menu", () => {
  it('falls back to the shipped garland when there is no menu', () => {
    expect(namesFromMenu(shipped, null, ours)).toBe(shipped);
    expect(namesFromMenu(shipped, [], ours)).toBe(shipped);
  });

  it('takes the names, and their order, from the menu', () => {
    const names = namesFromMenu(
      shipped,
      [
        item('Artists', '/artists'),
        item('Paintings', '/collections/paintings'),
      ],
      ours,
    );
    expect(names.map((name) => name.label)).toEqual(['Artists', 'Paintings']);
  });

  it('lets the gallery rename a name without losing what it is', () => {
    const names = namesFromMenu(
      shipped,
      [item('Paintings', '/collections/paintings')],
      ours,
    );
    expect(names[0].kind).toBe('paintings');
  });

  it('builds a dropdown from the menu, three levels deep', () => {
    const names = namesFromMenu(
      shipped,
      [
        item('Paintings', '/collections/paintings', [
          item('Traditions', '/collections/paintings', [
            item('Pichwai', '/collections/paintings?tradition=pichwai'),
            item('Gond', '/collections/paintings?tradition=gond'),
          ]),
        ]),
      ],
      ours,
    );
    expect(names[0].columns?.[0]).toEqual({
      heading: 'Traditions',
      links: [
        {label: 'Pichwai', to: '/collections/paintings?tradition=pichwai'},
        {label: 'Gond', to: '/collections/paintings?tradition=gond'},
      ],
    });
  });

  it('keeps "Newly arrived" at the end, which a menu cannot express', () => {
    const names = namesFromMenu(
      shipped,
      [
        item('Paintings', '/collections/paintings', [
          item('Traditions', '/collections/paintings', [
            item('Pichwai', '/collections/paintings?tradition=pichwai'),
          ]),
        ]),
      ],
      ours,
    );
    expect(names[0].columns?.map((column) => column.heading)).toEqual([
      'Traditions',
      'Newly arrived',
    ]);
  });

  it('leaves a name with no children as a plain link', () => {
    const names = namesFromMenu(shipped, [item('Artists', '/artists')], ours);
    expect(names[0].columns).toBeUndefined();
  });

  it('keeps the shipped panel when the menu has only empty columns', () => {
    const names = namesFromMenu(
      shipped,
      [
        item('Paintings', '/collections/paintings', [
          item('Traditions', '/collections/paintings'),
        ]),
      ],
      ours,
    );
    // A heading somebody created and left empty should not cost the whole dropdown.
    expect(names[0].columns?.map((column) => column.heading)).toEqual([
      'Traditions',
      'Newly arrived',
    ]);
  });

  it('carries a new name alongside ones it knows', () => {
    const names = namesFromMenu(
      shipped,
      [item('Artists', '/artists'), item('Gifts', '/collections/gifts')],
      ours,
    );
    expect(names[1]).toEqual({label: 'Gifts', to: '/collections/gifts'});
  });

  it("ignores a menu that is nobody's garland, which is every new store's", () => {
    /*
     * Shopify creates every store with a main-menu already in it. Adopting that would have
     * replaced the garland with Shopify's own Home/Catalog/Contact -- or, on the demo store the
     * end-to-end tests run against, with a clothing shop's Men/Women/Unisex.
     */
    const names = namesFromMenu(
      shipped,
      [
        item('Men', '/collections/men'),
        item('Women', '/collections/women'),
        item('Catalog', '/collections/all'),
      ],
      ours,
    );
    expect(names).toBe(shipped);
  });

  it('takes the menu over the moment one name matches', () => {
    const names = namesFromMenu(
      shipped,
      [item('Men', '/collections/men'), item('Artists', '/artists')],
      ours,
    );
    expect(names.map((name) => name.label)).toEqual(['Men', 'Artists']);
  });

  it('skips an item with no title or no address', () => {
    const names = namesFromMenu(
      shipped,
      [{title: '', url: 'https://phulhaar.myshopify.com/x'}],
      ours,
    );
    expect(names).toBe(shipped);
  });

  it('matches a name whatever its case or spacing', () => {
    const names = namesFromMenu(
      shipped,
      [item('  paintings ', '/collections/paintings')],
      ours,
    );
    expect(names[0].kind).toBe('paintings');
    expect(names[0].label).toBe('paintings');
  });
});
