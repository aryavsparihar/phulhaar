/**
 * A smoke test: the app boots, serves a page, and does not leak a secret into what it sends.
 *
 * It is deliberately thin. The catalogue's own pages do not exist yet, so asserting anything
 * about their content would be asserting about Hydrogen's scaffolding, and those assertions would
 * have to be deleted as soon as the real pages arrive. What is worth testing from the first day is
 * that the server starts against the mocks and that nothing server-side ends up in the HTML --
 * both of which would otherwise be noticed late.
 */

import {expect, test} from '@playwright/test';

test('the home page is served', async ({page}) => {
  const response = await page.goto('/');

  expect(response?.status()).toBe(200);
  await expect(page.locator('body')).toBeVisible();
});

test('a page that does not exist answers 404 rather than 500', async ({
  page,
}) => {
  const response = await page.goto('/a-page-that-has-never-existed');

  // Hydrogen looks for a Shopify redirect before giving up, so this also proves that path works.
  expect(response?.status()).toBe(404);
});

test('no server-side secret reaches the browser', async ({page}) => {
  await page.goto('/');
  const html = await page.content();

  // The names, not the values: a value could legitimately be absent in CI, whereas finding any of
  // these names in the HTML means a loader has returned something it should have kept.
  for (const forbidden of [
    'SESSION_SECRET',
    'PRIVATE_ADMIN_API_TOKEN',
    'PJK_SHARED_SECRET',
    'PJK_WEBHOOK_SECRET',
  ]) {
    expect(html, `${forbidden} must never appear in a page`).not.toContain(
      forbidden,
    );
  }
});

test('robots.txt is served, so the catalogue can be indexed deliberately', async ({
  request,
}) => {
  const response = await request.get('/robots.txt');

  expect(response.status()).toBe(200);
  expect(await response.text()).toContain('User-agent');
});

for (const path of [
  '/collections/all',
  '/artists',
  '/search',
  '/visit',
  '/for-artists',
]) {
  test(`${path} is served`, async ({page}) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toBeVisible();
  });
}

test('the studio sends a visitor who is not signed in to artist sign-in', async ({
  page,
}) => {
  await page.goto('/studio');
  await expect(page).toHaveURL(/\/studio\/sign-in$/);
  await expect(page.getByLabel('Artist ID')).toBeVisible();
});

test('artist sign-in refuses something that is not an Artist ID', async ({
  page,
}) => {
  await page.goto('/studio/sign-in');
  await page.getByLabel('Artist ID').fill('not-an-id');
  await page.getByRole('button', {name: 'Email me a code'}).click();
  await expect(page.getByRole('alert')).toContainText('Artist ID');
});

test('a real Artist ID gets as far as the code', async ({page}) => {
  await page.goto('/studio/sign-in');
  await page.getByLabel('Artist ID').fill('AT000123');
  await page.getByRole('button', {name: 'Email me a code'}).click();
  await expect(page.getByLabel('One-time code')).toBeVisible();
});

test('an artist onboarded on PJK signs in with their Artist ID and code', async ({
  page,
  request,
}, testInfo) => {
  // One artist per project, since the projects run at once and a new code replaces the last.
  const artistId = testInfo.project.name === 'mobile' ? 'AT000123' : 'AT000124';
  await page.goto('/studio/sign-in');
  // Typed the way people type it: lower case, with stray spaces.
  await page.getByLabel('Artist ID').fill(` ${artistId.toLowerCase()} `);
  await page.getByRole('button', {name: 'Email me a code'}).click();
  await expect(page.getByLabel('One-time code')).toBeVisible();

  // The mock PJK prints the code instead of emailing it; the test reads it from there.
  const sent = await request.get(
    `http://localhost:4010/__test/latest-code?artistId=${artistId}`,
  );
  expect(sent.ok()).toBe(true);
  const {code} = (await sent.json()) as {code: string};

  await page.getByLabel('One-time code').fill(code);
  await page.getByRole('button', {name: 'Sign in'}).click();
  await expect(page).toHaveURL(/\/studio$/);
  await expect(page.getByText(artistId).first()).toBeVisible();
});

test('a suspended PJK artist is told so rather than signed in', async ({
  page,
  request,
}, testInfo) => {
  // There is one suspended artist in the mock, so this runs in one project only.
  test.skip(testInfo.project.name !== 'desktop');
  await page.goto('/studio/sign-in');
  await page.getByLabel('Artist ID').fill('AT000125');
  await page.getByRole('button', {name: 'Email me a code'}).click();
  await expect(page.getByLabel('One-time code')).toBeVisible();
  const sent = await request.get(
    'http://localhost:4010/__test/latest-code?artistId=AT000125',
  );
  const {code} = (await sent.json()) as {code: string};
  await page.getByLabel('One-time code').fill(code);
  await page.getByRole('button', {name: 'Sign in'}).click();
  await expect(page.getByRole('alert')).toContainText('not active');
  await expect(page).toHaveURL(/\/studio\/sign-in$/);
});

test('the admin sends a visitor who is not signed in to staff sign-in', async ({
  page,
}) => {
  await page.goto('/admin/artworks');
  await expect(page).toHaveURL(/\/admin\/sign-in\?next=/);
  await expect(page.getByLabel('PJK email address')).toBeVisible();
});

test('admin sign-in refuses an address outside pjk.co.in', async ({page}) => {
  await page.goto('/admin/sign-in');
  await page.getByLabel('PJK email address').fill('someone@gmail.com');
  await page.getByRole('button', {name: 'Email me a code'}).click();
  await expect(page.getByRole('alert')).toContainText('pjk.co.in');
});

test('a PJK staff address gets as far as the code', async ({page}) => {
  await page.goto('/admin/sign-in');
  await page.getByLabel('PJK email address').fill('admin@pjk.co.in');
  await page.getByRole('button', {name: 'Email me a code'}).click();
  await expect(page.getByLabel('One-time code')).toBeVisible();
});

test('the search API answers with JSON', async ({request}) => {
  const response = await request.get('/api/search?q=hoodie');
  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(Array.isArray(body.works)).toBe(true);
});

test('a product that is not an artwork is not shown as one', async ({page}) => {
  // mock.shop's sample clothes have no artist, so their pages answer 404.
  const response = await page.goto('/products/sweatpants');
  expect(response?.status()).toBe(404);
});

test('artwork filters show as pills with a way to clear them', async ({
  page,
}) => {
  await page.goto('/collections/all?available=1&size=small');
  const pills = page.getByRole('list', {name: 'Filters in use'});
  await expect(
    pills.getByRole('link', {name: 'Remove Available'}),
  ).toBeVisible();
  await expect(
    pills.getByRole('link', {name: 'Remove Small, under 45 cm'}),
  ).toBeVisible();
  await pills.getByRole('link', {name: 'Clear all'}).click();
  await expect(page).toHaveURL(/\/collections\/all$/);
  await expect(page.getByRole('list', {name: 'Filters in use'})).toHaveCount(0);
});

test('an unknown filter value is ignored rather than an error', async ({
  page,
}) => {
  const response = await page.goto(
    '/collections/all?size=enormous&orientation=round&page=-4',
  );
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('list', {name: 'Filters in use'})).toHaveCount(0);
});

for (const path of ['/artists?view=state', '/artists?letter=S&name=sita']) {
  test(`the artist directory answers ${path}`, async ({page}) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toBeVisible();
  });
}

test('the visit page explains visits before the address is set', async ({
  page,
}) => {
  await page.goto('/visit');
  await expect(page.getByRole('heading', {name: 'Where'})).toBeVisible();
  await expect(page.getByRole('heading', {name: 'When'})).toBeVisible();
  await expect(page.getByText('8 November 2026').first()).toBeVisible();
  const data = JSON.parse(
    (await page
      .locator('script[type="application/ld+json"]')
      .first()
      .textContent()) ?? '{}',
  ) as {'@type'?: string; email?: string};
  expect(data['@type']).toBe('ArtGallery');
  expect(data.email).toBe('hello@pjk.co.in');
});

test('a colour filter shows as a pill', async ({page}) => {
  await page.goto('/collections/all?colour=Indigo');
  await expect(
    page
      .getByRole('list', {name: 'Filters in use'})
      .getByRole('link', {name: 'Remove Indigo'}),
  ).toBeVisible();
});

/** What CartForm posts: the action and its inputs as JSON, beside any plain fields. */
function cartForm(redirectTo?: string) {
  return {
    cartFormInput: JSON.stringify({
      action: 'LinesAdd',
      // A mock.shop variant that is always for sale; the artwork page sends the work's own.
      inputs: {
        lines: [
          {
            merchandiseId: 'gid://shopify/ProductVariant/43695710371862',
            quantity: 1,
          },
        ],
      },
    }),
    ...(redirectTo ? {redirectTo} : {}),
  };
}

test('Buy now adds the work and hands the buyer to Shopify checkout', async ({
  request,
}) => {
  const response = await request.post('/cart', {
    form: cartForm('__checkout'),
    maxRedirects: 0,
  });

  expect(response.status()).toBe(303);
  const location = new URL(response.headers()['location'] ?? '');
  expect(location.protocol).toBe('https:');
  // Shopify's checkout, off this site: /cart/c/… on a real store, /checkout on mock.shop.
  expect(location.hostname).not.toBe('localhost');
  expect(location.pathname).toMatch(/^\/(cart\/c\/|checkout)/);
  // The cart is remembered, so the buyer coming back from checkout still has it.
  expect(response.headers()['set-cookie'] ?? '').toContain('cart=');
});

test('the cart never redirects a buyer to somebody else’s site', async ({
  request,
}) => {
  const response = await request.post('/cart', {
    form: cartForm('https://example.com/'),
    maxRedirects: 0,
  });

  expect(response.status()).toBe(200);
  expect(response.headers()['location']).toBeUndefined();
});

test('Release 1 sells by enquiry: no cart in the header or footer', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('header a[href="/cart"]')).toHaveCount(0);
  await expect(page.locator('footer a[href="/cart"]')).toHaveCount(0);
});

/* ---------------------------------------------------------------------------
 * The garland, the pages it points at, and the map (ticket #18)
 * ------------------------------------------------------------------------ */

for (const path of [
  '/traditions',
  '/garlands',
  '/garland',
  '/verify',
  '/trade',
  '/guides',
  '/help',
  '/commissions',
  '/find',
  '/cookies',
]) {
  test(`${path} is served`, async ({page}) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toBeVisible();
  });
}

test('every name in the garland leads somewhere real', async ({
  page,
  request,
}) => {
  await page.goto('/');
  const links = page.locator('.gn-row a.gn-name');
  await expect(links).toHaveCount(8);

  // A dead link in the header is the most visible kind there is, so each is actually fetched.
  for (const href of await links.evaluateAll((all) =>
    all.map((a) => (a as HTMLAnchorElement).getAttribute('href') ?? ''),
  )) {
    const response = await request.get(href);
    expect(response.status(), `${href} should not be a dead link`).toBeLessThan(
      400,
    );
  }
});

test('the four kinds open a dropdown, and the other four do not', async ({
  page,
}) => {
  await page.goto('/');
  // The panel opens from a React handler, so wait until the page is interactive.
  await page.waitForLoadState('networkidle');
  const names = page.locator('.gn-row a.gn-name');

  // Focus opens the panel, which is also how the keyboard reaches it.
  await names.first().focus();
  await expect(names.first()).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('.gn-menu.is-open')).toBeVisible();

  // Traditions is the fifth name and is a plain link.
  await expect(names.nth(4)).not.toHaveAttribute('aria-expanded', 'true');
});

test('the Paintings dropdown carries the columns the brief lists', async ({
  page,
}) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.locator('.gn-row a.gn-name').first().focus();

  const panel = page.locator('.gn-menu.is-open');
  for (const heading of ['Traditions', 'Medium', 'Mood', 'Ways in']) {
    await expect(panel.getByText(heading, {exact: true})).toBeVisible();
  }
  await expect(panel.getByRole('link', {name: 'Madhubani'})).toHaveAttribute(
    'href',
    '/collections/paintings?tradition=madhubani',
  );
});

test('the map draws every tradition as a labelled button', async ({page}) => {
  await page.goto('/collections/all?map=open');
  const flowers = page.locator('.map-flower');
  await expect(flowers).toHaveCount(27);

  // Each must say what it is and how many works come from there, for a screen reader.
  await expect(flowers.first()).toHaveAttribute('aria-label', /, \d+ works?$/);
});

test('choosing two places strings a garland between them', async ({page}) => {
  await page.goto('/collections/all?map=open');
  await expect(page.locator('.map-garland')).toHaveCount(0);

  await page.locator('.map-flower').nth(1).click();
  await page.locator('.map-flower').nth(10).click();

  await expect(page.locator('.map-garland')).toBeVisible();
  // One bead per chosen place.
  await expect(page.locator('.map-garland circle')).toHaveCount(2);
  await expect(page.locator('.map-panel .plchip')).toHaveCount(2);
});

test('the map keeps the credit its licences require', async ({page}) => {
  await page.goto('/collections/all?map=open');
  const credit = page.locator('.map-credit');
  await expect(credit).toContainText('Survey of India');
  await expect(credit).toContainText('CC BY-SA 2.5');
  await expect(credit).not.toContainText('MIT');
});

test('the Help centre refuses an empty request, in its own words', async ({
  page,
}) => {
  await page.goto('/help');
  await page.getByRole('button', {name: 'Send request'}).click();

  const alert = page.getByRole('alert');
  await expect(alert).toContainText('Please add your full name.');
  await expect(alert).toContainText(
    'Please add an email address we can write back to.',
  );
});

test('a Help request comes back with a ticket number that reads cleanly', async ({
  page,
}) => {
  await page.goto('/help');
  // Scoped to the request form: "Letters from the gallery" sits on every page and has an email
  // field of its own, so an unscoped label matches two things.
  const form = page.locator('.help-form');
  await form.getByLabel('Full name').fill('Ananya Sharma');
  await form.getByLabel('Email address').fill('ananya@example.com');
  await form
    .getByLabel('Your request')
    .fill('The frame arrived chipped at one corner.');
  await form.getByRole('button', {name: 'Send request'}).click();

  await expect(page.getByText('Thank you, Ananya')).toBeVisible();

  const ticket = await page.locator('.help-ticket').textContent();
  expect(ticket).toMatch(/^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{5}$/);
  // The characters people confuse are never issued.
  expect(ticket).not.toMatch(/[OIL01]/);
});

test('My account says what it keeps before asking anyone to sign in', async ({
  page,
}) => {
  const response = await page.goto('/account');
  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole('heading', {name: 'Sign in, or make an account'}),
  ).toBeVisible();
  await expect(page.getByText('Your orders, work by work')).toBeVisible();
  // The test shop has no customer accounts, so the page must say so rather than offer a dead form.
  await expect(page.getByText('Accounts are not open yet.')).toBeVisible();
});

test('a commission takes two steps and ends in an email to the gallery', async ({
  page,
}) => {
  await page.goto('/commissions');
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', {name: /Help me choose/}).click();
  await page.getByRole('button', {name: 'Next'}).click();
  await page
    .getByLabel('What would you love to see?')
    .fill('A portrait of our old house, in Pahari style.');
  const card = page.locator('.commission-page');
  await card.getByLabel('Your name').fill('Ananya Sharma');
  await card.getByLabel('Email').fill('ananya@example.com');
  await card.getByRole('button', {name: 'Send my request'}).click();

  // The request leaves from the visitor's own email, addressed and written out.
  const letter = card.locator('a[href^="mailto:hello@pjk.co.in"]');
  await expect(letter).toBeVisible();
  expect(
    decodeURIComponent((await letter.getAttribute('href')) ?? ''),
  ).toContain('A portrait of our old house');
});

test('the old lists of collections and blogs lead to the pages that replaced them', async ({
  page,
}) => {
  await page.goto('/collections');
  await expect(page).toHaveURL(/\/collections\/all$/);
  await page.goto('/blogs');
  await expect(page).toHaveURL(/\/journal$/);
});

test('Verify reads a SKU and says plainly what it cannot answer yet', async ({
  page,
}) => {
  await page.goto('/verify');
  await page.locator('#sku').fill('phu-ac-sr-4k7px');
  await page.getByRole('button', {name: 'Verify'}).click();

  await expect(
    page.getByRole('heading', {name: 'PHU-AC-SR-4K7PX'}),
  ).toBeVisible();
  await expect(page.getByText('Acrylic on canvas')).toBeVisible();
  await expect(
    page.getByText('The record itself is not available yet.'),
  ).toBeVisible();
});

test('Verify refuses something that is not a SKU', async ({page}) => {
  await page.goto('/verify');
  await page.locator('#sku').fill('hello');
  await page.getByRole('button', {name: 'Verify'}).click();

  await expect(page.getByRole('alert')).toContainText('not a Phulhaar SKU');
});

test('the cm and in switch changes measurements across the page', async ({
  page,
}) => {
  await page.goto('/find?mode=wall');
  await page.waitForLoadState('networkidle');
  await page.getByRole('tab', {name: 'Fits a wall'}).click();
  const width = page.getByLabel(/Width of the sofa/);
  await width.fill('180');
  const advice = page.getByRole('status').filter({hasText: 'two-thirds'});

  await expect(advice).toContainText('120 cm');

  // The switch lives in the footer and must reach the whole page. The wall is still 180 cm
  // wide after it is flipped: only how the number reads changes.
  await page
    .getByRole('contentinfo')
    .getByRole('group', {name: 'Measurements'})
    .getByRole('button', {name: 'in'})
    .click();
  await expect(advice).toContainText('47.2 in');
  await expect(width).toHaveValue('180');
});

test('llms.txt describes the gallery for the tools that read it', async ({
  request,
}) => {
  const response = await request.get('/llms.txt');
  expect(response.status()).toBe(200);

  const body = await response.text();
  expect(body).toContain('# Phulhaar Gallery');
  expect(body).toContain('/verify');
  // It must never promise prints or editions, which Phulhaar does not sell.
  expect(body).toContain('one-of-a-kind');
});

/* ---------------------------------------------------------------------------
 * The sculpture view (ticket #18, section 4.3)
 * ------------------------------------------------------------------------ */

test('the sculpture view offers its own two groups and drops Orientation', async ({
  page,
}) => {
  await page.goto('/collections/all?kind=sculpture');

  // The groups are closed until opened, so each is found by the heading that opens it. The test
  // shop holds no works, and Material and Medium are only offered once a work has one.
  const group = (name: string) =>
    page.getByLabel('Filters').locator('summary', {hasText: name});
  await expect(group('Where it sits')).toBeVisible();
  await expect(group('Indoors or out')).toBeVisible();
  await expect(group('Medium')).toHaveCount(0);

  // A terracotta pot has no orientation on a wall.
  await expect(group('Orientation')).toHaveCount(0);
});

test('every other kind keeps Orientation, and never sees the sculpture groups', async ({
  page,
}) => {
  await page.goto('/collections/all?kind=paintings');

  const group = (name: string) =>
    page.getByLabel('Filters').locator('summary', {hasText: name});
  await expect(group('Orientation')).toBeVisible();
  await expect(group('Where it sits')).toHaveCount(0);
  await expect(group('Material')).toHaveCount(0);
});

test('a filter the kind cannot describe is dropped rather than emptying the gallery', async ({
  page,
}) => {
  // Arriving at sculpture while still holding an orientation would otherwise show nothing, with
  // no sign of why: the sidebar does not even offer the filter that is emptying it.
  const response = await page.goto(
    '/collections/all?kind=sculpture&orientation=portrait&sits=Floor',
  );
  expect(response?.status()).toBe(200);

  const pills = page.getByRole('list', {name: 'Filters in use'});
  await expect(pills.getByText('Portrait')).toHaveCount(0);
});

test('the top line and footer render their shipped wording when the admin is empty', async ({
  page,
}) => {
  // mock.shop has none of the metaobjects, which is the state of any new store. Every line must
  // still be there: a footer of blanks is worse than one nobody has edited yet.
  await page.goto('/');

  // The long sentence is swapped for a shorter one on a phone, so it is present rather than
  // visible at every width; the short one is what shows there.
  await expect(page.locator('.topline-long')).toHaveText(
    'Every work is an original, with a record you can verify',
  );
  await expect(page.locator('.topline-short')).toHaveText(
    'Every work is a verifiable original',
  );
  await expect(page.locator('a.topline')).toHaveAttribute('href', '/verify');
  await expect(
    page.getByText('Every artist, a flower. The gallery, the thread.'),
  ).toBeVisible();
  await expect(page.getByText('A venture of PAT & J.K. Co.')).toBeVisible();
  await expect(page.getByText('Kathua, Jammu & Kashmir')).toBeVisible();
  await expect(page.getByText('Originals only')).toBeVisible();
});

test('the welcome card asks for no tick box, but the letters band does', async ({
  page,
}) => {
  // The brief gives the two places different wordings (4.1 and 4.2), and the close-up confirms
  // it: the card carries a plain unsubscribe line where the band carries an explicit agreement.
  await page.goto('/');
  await page.evaluate(() => {
    try {
      localStorage.removeItem('phWelcomeSeen');
    } catch {
      /* private browsing: the card simply will not show, and the band is still checked below */
    }
  });
  await page.reload();

  const card = page.locator('dialog.welcome');
  await expect(card).toBeVisible({timeout: 15000});
  await expect(
    card.getByText('You can unsubscribe whenever you like.'),
  ).toBeVisible();
  await expect(card.locator('input[type=checkbox]')).toHaveCount(0);

  await card.getByRole('button', {name: 'Not now'}).click();
  await expect(card).toBeHidden();

  const band = page.locator('.letters-form');
  await expect(
    band.getByText(
      'I agree to receive emails from Phulhaar. I can unsubscribe at any time.',
    ),
  ).toBeVisible();
});

test('Find a work says what it read, and what it did not', async ({page}) => {
  await page.goto('/find');
  // The reading is worked out in the browser, so wait until the page is interactive.
  await page.waitForLoadState('networkidle');
  await page
    .getByRole('button', {name: 'The blue one with the peacock'})
    .click();

  const chips = page.locator('.find-read-chips li');
  await expect(chips.filter({hasText: 'Indigo'})).toBeVisible();
  await expect(chips.filter({hasText: 'Birds and creatures'})).toBeVisible();

  // The blanks are the useful part: they tell the visitor what else they could say.
  await expect(chips.filter({hasText: 'Room'})).toContainText('not given');
});

test('Find a work reads Hinglish, which half the buyers will type', async ({
  page,
}) => {
  await page.goto('/find');
  await page.waitForLoadState('networkidle');
  await page.getByLabel(/What should it feel like/).fill('barsaat ki shaam');

  await expect(page.locator('.find-read-chips')).toContainText('Varsha');
});

test('Find a work lets a visitor nudge the answer with four chips', async ({
  page,
}) => {
  await page.goto('/find');
  await page.waitForLoadState('networkidle');
  await page.getByLabel(/What should it feel like/).fill('calm');

  const asked = page.waitForRequest((request) =>
    /\/api\/feeling(\.data)?\?.*refine=Warmer/.test(request.url()),
  );
  const warmer = page.getByRole('button', {name: 'Warmer'});
  await warmer.click();
  await asked;
  await expect(warmer).toHaveAttribute('aria-pressed', 'true');
  for (const name of ['Larger', 'Under ₹30,000', 'More abstract']) {
    await expect(page.getByRole('button', {name})).toBeVisible();
  }

  // The test shop holds no works, so nothing is close, and the page says what to do instead.
  await expect(
    page.getByRole('link', {name: 'ask an artist to make it'}),
  ).toBeVisible();
});

test('on a photo of your own wall she stands, and sits once the seat is marked', async ({
  page,
}) => {
  await page.goto('/find?mode=wall');
  await page.waitForLoadState('networkidle');
  const stage = page.locator('.fit-stage');
  await expect(stage.locator('.kd').first()).toBeVisible();

  await page
    .locator('.fit-own input[type=file]')
    .first()
    .setInputFiles('public/art/lamp.svg');
  const line = stage.locator('.seatln');
  await expect(line).toContainText('Drag this line onto your sofa’s seat');
  await expect(stage.locator('.kS')).toHaveCount(0);

  await page.getByRole('button', {name: 'Move the seat line up'}).click();
  await expect(stage.locator('.kS')).toBeVisible();
});

test('the gallery offers the four kinds with a count on each', async ({
  page,
}) => {
  await page.goto('/collections/all');

  const tabs = page.getByRole('navigation', {name: 'Kinds of work'});
  await expect(tabs.getByRole('link', {name: /^All works/})).toBeVisible();

  for (const kind of [
    'Paintings',
    'Drawings',
    'Sculpture',
    'Textile & craft',
  ]) {
    // Substring rather than a regex built from the label: each tab reads "Paintings 0", so an
    // exact match would never hit, and a hand-built regex would need every label escaped.
    await expect(tabs.getByRole('link', {name: kind})).toBeVisible();
  }
});

test('choosing a kind marks it, and keeps the filters that still apply', async ({
  page,
}) => {
  await page.goto('/collections/all?kind=sculpture&sits=Floor');

  const tabs = page.getByRole('navigation', {name: 'Kinds of work'});
  await expect(tabs.getByRole('link', {name: /^Sculpture/})).toHaveAttribute(
    'aria-current',
    'page',
  );

  // Moving to Paintings must drop the sculpture-only filter from the link itself.
  const toPaintings = await tabs
    .getByRole('link', {name: /^Paintings/})
    .getAttribute('href');
  expect(toPaintings).not.toContain('sits=');
  expect(toPaintings).toContain('kind=paintings');
});
