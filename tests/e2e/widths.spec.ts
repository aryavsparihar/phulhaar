import {expect, test} from '@playwright/test';

/**
 * Every page at every width the brief names (section 2.4), checking the one thing a machine can
 * judge: nothing overflows sideways.
 *
 * "Nothing may blur, pixelate, crop badly, overflow or overlap." Blurring and bad cropping need
 * eyes. Sideways overflow does not, and it is both the most common break and the most damaging:
 * on a phone it means the whole page can be dragged about, every tap lands slightly wrong, and
 * the right-hand edge of everything is cut off. It is also the one that creeps back in with any
 * wide element — a table, a long word, a grid with a minimum column width.
 *
 * 320 px is the narrowest the brief asks for and is where it almost always breaks first.
 *
 * Run on the desktop project only: the viewport is set per width here, so running the whole list
 * again under the mobile project would test the same sizes twice.
 */

const WIDTHS = [320, 390, 768, 1024, 1440, 1920];

const PAGES = [
  ['Home', '/'],
  ['The gallery', '/collections/all'],
  ['The sculpture view', '/collections/all?kind=sculpture'],
  ['Traditions', '/traditions'],
  ['The map', '/collections/all?map=open'],
  ['Find a work', '/find'],
  ['Verify a work', '/verify'],
  ['Commissions', '/commissions'],
  ['The Help centre', '/help'],
  ['Trade', '/trade'],
  ['My account', '/account'],
  ['Your garland', '/garland'],
  ['The Journal', '/journal'],
  ['Search', '/search?q=red'],
  ['Cart', '/cart'],
  ['Guides', '/guides'],
  ['Garlands', '/garlands'],
  ['Artists', '/artists'],
] as const;

/**
 * A pixel of slack. Sub-pixel rounding on a scaled layout can report 1px more than the viewport
 * without anything actually being reachable by dragging, and failing on that would make the whole
 * suite noise.
 */
const SLACK = 1;

for (const [name, path] of PAGES) {
  test(`${name} fits every width the brief asks for`, async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop');

    const tooWide: string[] = [];

    for (const width of WIDTHS) {
      await page.setViewportSize({width, height: 900});
      // The first load of a run compiles the route, which can take longer than the default.
      await page.goto(path, {timeout: 45000});
      /*
       * `load`, not `networkidle`.
       *
       * What this test measures is layout, and layout is settled once the images and stylesheets
       * that take up space have loaded. `networkidle` additionally waits for half a second of
       * complete quiet, which a dev server under a dozen parallel workers does not reliably
       * reach -- it timed out here twice on pages that were rendering perfectly well. A wait
       * that fails for reasons unrelated to what is being checked is worse than no wait.
       */
      await page.waitForLoadState('load');

      // The welcome card opens over Home and is a dialog, which is allowed to be its own size.
      await page.evaluate(() => {
        try {
          localStorage.setItem('phWelcomeSeen', '1');
        } catch {
          /* private browsing: it will not open anyway */
        }
      });

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );

      if (overflow > 1) {
        // Name what is sticking out, so a failure is a thing to fix rather than a number.
        const culprits = await page.evaluate(() => {
          const limit = window.innerWidth;
          return [...document.querySelectorAll<HTMLElement>('body *')]
            .filter((el) => {
              const box = el.getBoundingClientRect();
              return box.width > 0 && box.right > limit + 1;
            })
            .slice(0, 5)
            .map(
              (el) =>
                `${el.tagName.toLowerCase()}${
                  el.className && typeof el.className === 'string'
                    ? `.${el.className.split(/\s+/).filter(Boolean).join('.')}`
                    : ''
                }`,
            );
        });
        tooWide.push(
          `${width}px: over by ${overflow}px (${culprits.join(', ')})`,
        );
      }
    }

    expect(tooWide, `${name} overflows sideways`).toEqual([]);
  });
}

test('the garland scrolls rather than stretching the page', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop');

  // The row of eight names needs about 1,040px and cannot shrink below it, so on a phone it has
  // to scroll inside its own strip. If that strip ever loses its overflow the whole page is
  // dragged sideways instead, which is the worst version of this bug.
  await page.setViewportSize({width: 320, height: 900});
  await page.goto('/');
  await page.waitForLoadState('load');

  const scroller = page.locator('.gn-scroll');
  await expect(scroller).toHaveCSS('overflow-x', 'auto');

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(SLACK);
});
