/**
 * The password in front of the gallery before it opens.
 *
 * This runs in the worker, before Hydrogen sees the request, so a visitor without the password
 * gets no page, no data and no Storefront API call made on their behalf. That matters more than
 * it sounds: a gate built inside the app would still have loaded the route, which means querying
 * the catalogue and putting it in a response that merely declines to render it.
 *
 * It is not Shopify's "Restrict store access" password. That one sits in front of the **Online
 * Store** -- the theme -- and is a different lock on a different thing. Both can be on at once,
 * and before launch both should be: Shopify's keeps the old theme private on any domain still
 * pointing at it, and this one keeps the gallery private on the domains pointing here.
 *
 * Turned on by setting SITE_PASSWORD. With the variable empty or absent there is no gate at all,
 * which is what launch day looks like: clear the variable, redeploy, and the gallery is open.
 */
import {constantTimeEqual} from '~/lib/pjk.server';

export const GATE_COOKIE = 'phulhaar_gate';

/** Thirty days, so the gallery's own people type it once a month rather than once a day. */
const GATE_MAX_AGE = 60 * 60 * 24 * 30;

export function readCookie(header: string | null, name: string): string | null {
  if (!header) return null;
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return decodeURIComponent(rest.join('='));
  }
  return null;
}

/**
 * The cookie value that proves the password was given.
 *
 * A digest of the password and the session secret, not the password itself, so the cookie cannot
 * be read off a shared machine and reused as the password somewhere else. It changes whenever
 * either changes, which also means changing SITE_PASSWORD logs everybody out.
 */
export async function gateToken(
  password: string,
  secret: string,
): Promise<string> {
  const data = new TextEncoder().encode(`phulhaar-gate:${secret}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

/*
 * Brand colours, written out rather than taken from the stylesheet, because this page is served
 * by the worker before the app is. It uses Georgia instead of Cormorant Garamond so there is no
 * webfont to wait for.
 *
 * The logo is the one file it does ask for. Oxygen serves what is in `public/brand` itself,
 * without asking the worker, so it arrives without the password; its alt text is the page's
 * heading if it ever does not.
 */
const PAPER = '#fdfaf4';
const PAPER_WARM = '#fffdf8';
const INK = '#26161f';
const INK_MUTED = '#6e5f66';
const GOLD_DEEP = '#c99a2e';
const LINE_WARM = '#dccfb8';
const ERROR = '#8d2135';
/** The button wears the parent house's colours: the green, cream and hover green of pjk.co.in. */
const PJK_GREEN = '#12291d';
const PJK_CREAM = '#f6f3ec';
const PJK_HOVER = '#2f5a42';

export function passwordPage(wrong = false): Response {
  const html = `<!doctype html>
<html lang="en-IN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <meta name="robots" content="noindex,nofollow" />
  <title>Phulhaar Gallery</title>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: ${PAPER};
      color: ${INK};
      font-family: Georgia, 'Times New Roman', serif;
      padding: 1.5rem;
    }
    main {
      max-width: 24rem;
      width: 100%;
      background: ${PAPER_WARM};
      border: 1px solid ${LINE_WARM};
      padding: 2.5rem 2rem;
      box-sizing: border-box;
      text-align: center;
    }
    h1 {
      font-weight: 400;
      font-size: 1.6rem;
      margin: 0 0 0.35rem;
    }
    /* The logo is drawn on white; multiplied, the white takes the colour of the card. */
    h1 img {
      display: block;
      width: 100%;
      max-width: 210px;
      height: auto;
      margin: 0 auto;
      mix-blend-mode: multiply;
    }
    .rule {
      height: 1px;
      background: linear-gradient(90deg, ${GOLD_DEEP}, #e6c66e 55%, #d9b44a);
      margin: 1.1rem auto 1.4rem;
    }
    p {
      margin: 0 0 1.5rem;
      font-size: 0.98rem;
      color: ${INK_MUTED};
      line-height: 1.5;
    }
    form { display: grid; gap: 0.75rem; }
    input {
      width: 100%;
      box-sizing: border-box;
      padding: 0.75rem 0.85rem;
      border: 1px solid ${LINE_WARM};
      background: ${PAPER};
      color: ${INK};
      font-family: inherit;
      font-size: 1rem;
      min-height: 44px;
    }
    input:focus-visible { outline: 2px solid ${GOLD_DEEP}; outline-offset: 1px; }
    button {
      min-height: 44px;
      padding: 0.75rem 1rem;
      border: 1px solid ${PJK_GREEN};
      background: ${PJK_GREEN};
      color: ${PJK_CREAM};
      font-family: inherit;
      font-size: 0.8rem;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      cursor: pointer;
      transition: background-color 0.2s ease, border-color 0.2s ease;
    }
    button:hover { background: ${PJK_HOVER}; border-color: ${PJK_HOVER}; }
    button:focus-visible { outline: 2px solid ${GOLD_DEEP}; outline-offset: 2px; }
    .err { color: ${ERROR}; margin: 0 0 1rem; font-size: 0.92rem; }
    /* The input has a placeholder, but a placeholder is not a label to a screen reader. */
    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      clip-path: inset(50%);
      white-space: nowrap;
    }
  </style>
</head>
<body>
  <main>
    <h1><img src="/brand/phulhaar-lockup.png" alt="Phulhaar Gallery" width="338" height="136" /></h1>
    <div class="rule"></div>
    <p>The gallery is not open yet. If you have been given a password, it goes here.</p>
    ${wrong ? `<p class="err" role="alert">That password was not right.</p>` : ''}
    <form method="post">
      <label class="visually-hidden" for="site_password">Password</label>
      <input id="site_password" type="password" name="site_password" placeholder="Password" required autofocus autocomplete="current-password" />
      <button type="submit">Enter</button>
    </form>
  </main>
</body>
</html>`;

  return new Response(html, {
    // 401, not 200: this is a refusal, and a crawler that ignores the meta tag still sees one.
    status: 401,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}

/**
 * Decide what to do with a request before Hydrogen sees it.
 *
 * Returns a Response to send instead (the password page, or the redirect that sets the cookie),
 * or null to let the request through.
 */
export async function checkGate(
  request: Request,
  env: Record<string, string | undefined>,
): Promise<Response | null> {
  const configured = env.SITE_PASSWORD?.trim();
  // No password set: no gate. This is what launch day looks like.
  if (!configured) return null;

  const expected = await gateToken(
    configured,
    env.SESSION_SECRET ?? 'phulhaar',
  );
  const current = readCookie(request.headers.get('Cookie'), GATE_COOKIE);

  if (current && constantTimeEqual(current, expected)) return null;

  if (request.method === 'POST') {
    const form = await request
      .clone()
      .formData()
      .catch(() => null);
    const submitted = String(form?.get('site_password') ?? '').trim();

    if (submitted && constantTimeEqual(submitted, configured)) {
      return new Response(null, {
        status: 303,
        headers: {
          // Back to the path they asked for, so a shared deep link still lands where it meant to.
          Location: new URL(request.url).pathname || '/',
          'Set-Cookie': `${GATE_COOKIE}=${expected}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${GATE_MAX_AGE}`,
        },
      });
    }
    return passwordPage(true);
  }

  return passwordPage(false);
}
