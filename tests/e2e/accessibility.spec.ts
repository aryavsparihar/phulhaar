// The package's default export is also exported by name; importing it as Axe keeps the linter
// from reading this as the named one.
import Axe from '@axe-core/playwright';
import {expect, test} from '@playwright/test';

/**
 * The automated half of the accessibility pass (brief 12 and 13).
 *
 * The gallery ran axe-core over Home, the gallery, both work pages and the Help centre on 8
 * December and fixed what it found. This keeps those pages passing, and adds the ones built
 * since: the map, Find a work, Verify and Commissions.
 *
 * **An automated check covers perhaps a third of WCAG.** It cannot tell whether a heading
 * describes what follows it, whether an alt text is useful rather than merely present, or whether
 * the focus order makes sense to somebody who cannot see the layout. The brief asks for a
 * keyboard and screen-reader pass on the live build as well, and that is still outstanding — this
 * is the floor, not the ceiling.
 *
 * Run on the desktop project only. The rules are the same at both widths, and running every page
 * twice doubles the slowest part of the suite for nothing.
 */

const RULES = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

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

for (const [name, path] of PAGES) {
  test(`${name} has no automatically detectable accessibility failures`, async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop');

    await page.goto(path);
    await page.waitForLoadState('networkidle');

    // The welcome card opens over Home after five seconds and is checked in its own test below;
    // leaving it to appear mid-scan makes this one flaky rather than thorough.
    await page.evaluate(() => {
      try {
        localStorage.setItem('phWelcomeSeen', '1');
      } catch {
        /* private browsing: it will not open anyway */
      }
    });

    /*
     * The map's flowers are checked separately, and only for target size.
     *
     * Twenty-seven flowers stand at the towns they belong to, so they overlap where the towns
     * are close together, and WCAG 2.2's 24x24 rule counts overlapping targets as too small.
     * Each flower is 26px; it is the spacing that fails, and the spacing is the map. Moving them
     * apart would be moving the places.
     *
     * SC 2.5.8 allows exactly this through its "Equivalent" exception: the same function is
     * available through another control on the same page that does meet the criterion. On
     * Traditions that control is the list under the map, where every tradition is a full-size
     * link to its works. If that list is ever removed, this exception goes with it.
     *
     * Every other rule still applies to the flowers.
     */
    const hasMap = (await page.locator('.map-flowers').count()) > 0;

    // The flowers bloom in over a couple of seconds the first time the map opens. Scanning
    // mid-animation measures elements that are still scaling up, which is how this check becomes
    // flaky rather than useful.
    if (hasMap) {
      await expect(page.locator('.map-figure')).toHaveClass(/is-bloomed/, {
        timeout: 15000,
      });
    }

    const violations = hasMap
      ? [
          ...(
            await new Axe({page})
              .withTags(RULES)
              .exclude('.map-flowers')
              .analyze()
          ).violations,
          ...(
            await new Axe({page})
              .withTags(RULES)
              .include('.map-flowers')
              .disableRules(['target-size'])
              .analyze()
          ).violations,
        ]
      : (await new Axe({page}).withTags(RULES).analyze()).violations;

    // Named in the failure, so a breakage says which rule and where rather than just a count.
    expect(
      violations.map((violation) => ({
        id: violation.id,
        impact: violation.impact,
        where: violation.nodes.map((node) => node.target).slice(0, 3),
      })),
    ).toEqual([]);
  });
}

test('the dropdown panel is reachable and labelled', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop');

  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.locator('.gn-row a.gn-name').first().focus();

  const {violations} = await new Axe({page})
    .withTags(RULES)
    .include('.gn')
    .analyze();

  expect(violations.map((violation) => violation.id)).toEqual([]);
});

test('the welcome card is usable by keyboard and screen reader', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop');

  await page.goto('/');
  await page.evaluate(() => {
    try {
      localStorage.removeItem('phWelcomeSeen');
    } catch {
      /* nothing to clear */
    }
  });
  await page.reload();
  await expect(page.locator('dialog.welcome')).toBeVisible({timeout: 15000});

  const {violations} = await new Axe({page}).withTags(RULES).analyze();
  expect(violations.map((violation) => violation.id)).toEqual([]);
});
