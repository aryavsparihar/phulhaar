import {describe, expect, it} from 'vitest';
import {columnFrom, menuLinks, menuPath, type MenuColumn} from '~/lib/menus';

const ours = ['https://phulhaar.com', 'phulhaar.myshopify.com'];

describe('menuPath', () => {
  it('turns our own absolute address into a path, so navigation stays in the app', () => {
    expect(menuPath('https://phulhaar.com/collections/all', ours)).toBe(
      '/collections/all',
    );
    expect(menuPath('https://phulhaar.myshopify.com/artists', ours)).toBe(
      '/artists',
    );
  });

  it('keeps the query and the hash, which is where a filter lives', () => {
    expect(menuPath('https://phulhaar.com/find?mode=wall', ours)).toBe(
      '/find?mode=wall',
    );
  });

  it('leaves somewhere genuinely else alone', () => {
    expect(menuPath('https://pjk.co.in/help', ours)).toBe(
      'https://pjk.co.in/help',
    );
  });

  it('passes a path written by hand straight through', () => {
    expect(menuPath('/trade', ours)).toBe('/trade');
  });

  it('keeps a mailto or a tel as it is', () => {
    expect(menuPath('mailto:hello@pjk.co.in', ours)).toBe(
      'mailto:hello@pjk.co.in',
    );
  });

  it('gives nothing back for nothing, or for something unparseable', () => {
    expect(menuPath(null, ours)).toBeNull();
    expect(menuPath('   ', ours)).toBeNull();
    expect(menuPath('not a url', ours)).toBeNull();
  });

  it('turns our own bare root into a path rather than an empty string', () => {
    expect(menuPath('https://phulhaar.com', ours)).toBe('/');
  });
});

describe('menuLinks', () => {
  it('drops an item that points nowhere rather than rendering a dead link', () => {
    const links = menuLinks(
      [
        {title: 'All works', url: 'https://phulhaar.com/collections/all'},
        {title: 'Broken', url: null},
        {title: '   ', url: 'https://phulhaar.com/x'},
      ],
      ours,
    );
    expect(links).toEqual([{label: 'All works', to: '/collections/all'}]);
  });

  it('copes with a menu that does not exist', () => {
    expect(menuLinks(null, ours)).toEqual([]);
    expect(menuLinks(undefined, ours)).toEqual([]);
  });
});

describe('columnFrom', () => {
  const shipped: MenuColumn = {
    heading: 'The gallery',
    links: [{label: 'All works', to: '/collections/all'}],
  };

  it('uses the menu when the gallery has made one', () => {
    const column = columnFrom(
      shipped,
      [{title: 'Journal', url: 'https://phulhaar.com/journal'}],
      ours,
    );
    expect(column.links).toEqual([{label: 'Journal', to: '/journal'}]);
    expect(column.heading).toBe('The gallery');
  });

  it('keeps the shipped links when the menu is missing or empty', () => {
    expect(columnFrom(shipped, null, ours).links).toEqual(shipped.links);
    expect(columnFrom(shipped, [], ours).links).toEqual(shipped.links);
  });

  it('never leaves a heading standing over nothing', () => {
    const emptied = columnFrom(shipped, [{title: 'x', url: null}], ours);
    expect(emptied.links.length).toBeGreaterThan(0);
  });
});
