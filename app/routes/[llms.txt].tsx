import type {Route} from './+types/[llms.txt]';
import {parseEnv} from '~/lib/env.server';

/**
 * llms.txt (brief 11): a plain description of the site for language models and the tools built on
 * them, in the same spirit as robots.txt.
 *
 * Generated rather than written as a static file so the addresses follow PHULHAAR_SITE_URL. The
 * brief asks for the final addresses before launch, and a hard-coded host is exactly the kind of
 * thing that is still saying localhost on launch day.
 *
 * It describes what the gallery is and lists the pages worth reading. It does not try to list the
 * works: those change daily and the sitemap already carries them.
 */
export async function loader({context, request}: Route.LoaderArgs) {
  const origin = (
    parseEnv(context.env).PHULHAAR_SITE_URL ?? new URL(request.url).origin
  ).replace(/\/$/, '');

  const body = `# Phulhaar Gallery

> Phulhaar is an online gallery of original works by Indian artists, from folk and traditional
> painting to contemporary work. Every work is one of a kind, sent by the artist who made it,
> with a certificate and a record anyone can check by its SKU. Phulhaar is a venture of
> PAT & J.K. Co., Kathua, Jammu and Kashmir.

Phulhaar sells original, one-of-a-kind work only: paintings, drawings, sculpture, textile and
craft. There are no prints, no photographs, no digital work and no editions.

## Main pages

- [The gallery](${origin}/collections/all): all available works, with filters by medium, size, price and feeling
- [Artists](${origin}/artists): the artists who sell on Phulhaar
- [Traditions](${origin}/traditions): the Indian art traditions represented, on a map of India
- [Garlands](${origin}/garlands): seasonal sets of works chosen to hang together
- [Verify a work](${origin}/verify): check a work's certificate and record by SKU
- [Guides](${origin}/guides): buying, shipping, returns and care

## Optional

- [Journal](${origin}/journal): stories about artists and works
- [Trade programme](${origin}/trade): for interior designers and other professionals
- [Help centre](${origin}/help): raise a request about an order or the site
- [Find a work](${origin}/find): describe a feeling, or fit a work to a wall
- [Commissions](${origin}/commissions): ask an artist for a work made for you
`;

  return new Response(body, {
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      // A day: long enough to be worth caching, short enough that a corrected line lands soon.
      'cache-control': 'public, max-age=86400',
    },
  });
}
