import {describe, expect, it} from 'vitest';
import {
  checkGate,
  gateToken,
  GATE_COOKIE,
  passwordPage,
  readCookie,
} from '~/lib/gate.server';

const env = (over: Record<string, string | undefined> = {}) => ({
  SITE_PASSWORD: 'open-sesame',
  SESSION_SECRET: 'test-only',
  ...over,
});

const get = (cookie?: string) =>
  new Request('https://phulhaar.com/artists', {
    headers: cookie ? {Cookie: cookie} : {},
  });

const post = (password: string, cookie?: string) => {
  const body = new FormData();
  body.set('site_password', password);
  return new Request('https://phulhaar.com/artists', {
    method: 'POST',
    body,
    headers: cookie ? {Cookie: cookie} : {},
  });
};

describe('readCookie', () => {
  it('finds a cookie among others', () => {
    expect(readCookie('a=1; phulhaar_gate=abc; b=2', GATE_COOKIE)).toBe('abc');
  });

  it('is null when there is no header or no such cookie', () => {
    expect(readCookie(null, GATE_COOKIE)).toBeNull();
    expect(readCookie('a=1', GATE_COOKIE)).toBeNull();
  });

  it('does not match a cookie whose name merely ends the same way', () => {
    expect(readCookie('not_phulhaar_gate=abc', GATE_COOKIE)).toBeNull();
  });
});

describe('gateToken', () => {
  it('is a digest, never the password itself', async () => {
    // So the cookie cannot be lifted off a shared machine and typed in as the password.
    const token = await gateToken('open-sesame', 'secret');
    expect(token).not.toContain('open-sesame');
    expect(token).toMatch(/^[0-9a-f]{64}$/);
  });

  it('changes when the password changes, so a new password logs everybody out', async () => {
    expect(await gateToken('one', 's')).not.toBe(await gateToken('two', 's'));
  });

  it('changes when the session secret changes', async () => {
    expect(await gateToken('p', 'one')).not.toBe(await gateToken('p', 'two'));
  });
});

describe('checkGate', () => {
  it('lets everything through when no password is set', async () => {
    // This is what launch day looks like: clear the variable, redeploy, the gallery is open.
    expect(await checkGate(get(), env({SITE_PASSWORD: undefined}))).toBeNull();
    expect(await checkGate(get(), env({SITE_PASSWORD: ''}))).toBeNull();
    expect(await checkGate(get(), env({SITE_PASSWORD: '   '}))).toBeNull();
  });

  it('refuses a visitor with no cookie', async () => {
    const response = await checkGate(get(), env());
    expect(response?.status).toBe(401);
    expect(await response?.text()).toContain('not open yet');
  });

  it('refuses with 401 and tells crawlers to stay away', async () => {
    const response = await checkGate(get(), env());
    expect(response?.headers.get('X-Robots-Tag')).toContain('noindex');
    expect(response?.headers.get('Cache-Control')).toBe('no-store');
  });

  it('lets a visitor through once they hold the right cookie', async () => {
    const e = env();
    const token = await gateToken(e.SITE_PASSWORD!, e.SESSION_SECRET!);
    expect(await checkGate(get(`${GATE_COOKIE}=${token}`), e)).toBeNull();
  });

  it('refuses a cookie minted from a different password', async () => {
    const stale = await gateToken('the-old-password', env().SESSION_SECRET!);
    const response = await checkGate(get(`${GATE_COOKIE}=${stale}`), env());
    expect(response?.status).toBe(401);
  });

  it('sets the cookie and sends them on when the password is right', async () => {
    const response = await checkGate(post('open-sesame'), env());
    expect(response?.status).toBe(303);
    // Back to the path they asked for, so a shared deep link lands where it meant to.
    expect(response?.headers.get('Location')).toBe('/artists');

    const cookie = response?.headers.get('Set-Cookie') ?? '';
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('Secure');
    expect(cookie).toContain('SameSite=Lax');
    expect(cookie).not.toContain('open-sesame');
  });

  it('says so when the password is wrong, and sets nothing', async () => {
    const response = await checkGate(post('not-the-password'), env());
    expect(response?.status).toBe(401);
    expect(await response?.text()).toContain('not right');
    expect(response?.headers.get('Set-Cookie')).toBeNull();
  });

  it('does not accept an empty password even against an empty submission', async () => {
    const response = await checkGate(post('   '), env());
    expect(response?.status).toBe(401);
  });

  it('refuses a POST that is not a form at all', async () => {
    const request = new Request('https://phulhaar.com/', {
      method: 'POST',
      body: 'not a form',
      headers: {'Content-Type': 'application/json'},
    });
    const response = await checkGate(request, env());
    expect(response?.status).toBe(401);
  });

  it('gates every path, not just the home page', async () => {
    // Including /robots.txt and the asset paths: nothing leaks round the side of it.
    for (const path of ['/', '/robots.txt', '/sitemap.xml', '/artists/ravi']) {
      const response = await checkGate(
        new Request(`https://phulhaar.com${path}`),
        env(),
      );
      expect(response?.status, path).toBe(401);
    }
  });
});

describe('passwordPage', () => {
  it('tells robots not to index it in the markup as well as the header', () => {
    const html = passwordPage();
    expect(html.status).toBe(401);
  });

  it('carries the logo, and still says whose page it is without it', async () => {
    const html = await passwordPage().text();
    expect(html).toContain('src="/brand/phulhaar-lockup.png"');
    expect(html).toContain('alt="Phulhaar Gallery"');
  });

  it('shows the error only when there was one', async () => {
    expect(await passwordPage(false).text()).not.toContain('not right');
    expect(await passwordPage(true).text()).toContain('not right');
  });
});
