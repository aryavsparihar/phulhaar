/**
 * Open Graph and Twitter card tags (brief 4.4).
 *
 * Every page had a title, a description and a canonical link and nothing else, so a Phulhaar link
 * pasted into WhatsApp, Instagram, Messenger, Pinterest or X arrived as a bare address with no
 * picture and no words. That matters more here than on most sites: the brief has visitors sharing
 * a garland by WhatsApp and a work by message (4.11, 5.11), and a share that shows nothing is a
 * share nobody opens.
 *
 * A work shares its own photograph. Everything else shares the gallery's card, which is a made
 * thing rather than a photograph of someone's work -- borrowing one artist's painting to
 * illustrate the whole gallery would be picking a favourite.
 */

/** 1200 x 630, the size every network crops from. Kept as one constant so it cannot drift. */
export const SHARE_CARD = '/brand/share-card.png';
export const SHARE_CARD_WIDTH = '1200';
export const SHARE_CARD_HEIGHT = '630';

export interface ShareCard {
  title: string;
  description: string;
  /** The page's own address. Networks key their cache on this, so it must be the canonical one. */
  url: string;
  /** An absolute image URL. Relative paths are ignored by every scraper. */
  image?: string | null;
  imageAlt?: string | null;
  /** "website" for pages, "article" for a journal story, "product" for a work. */
  type?: 'website' | 'article' | 'product';
}

/** A meta descriptor as React Router's meta functions want them. */
type MetaTag = {property?: string; name?: string; content: string};

/**
 * Make the image absolute against the site, since a scraper has no page to resolve it against.
 * A URL that is already absolute is left alone, so a Shopify CDN photograph passes through.
 */
export function absoluteImage(image: string | null | undefined, site: string) {
  if (!image) return null;
  if (/^https?:\/\//i.test(image)) return image;
  try {
    return new URL(image, site).toString();
  } catch {
    return null;
  }
}

export function shareMeta(card: ShareCard): MetaTag[] {
  const site = card.url;
  const image = absoluteImage(card.image ?? SHARE_CARD, site) ?? undefined;

  const tags: MetaTag[] = [
    {property: 'og:site_name', content: 'Phulhaar Gallery'},
    {property: 'og:type', content: card.type ?? 'website'},
    {property: 'og:title', content: card.title},
    {property: 'og:description', content: card.description},
    {property: 'og:url', content: card.url},
    {property: 'og:locale', content: 'en_IN'},
  ];

  if (image) {
    tags.push(
      {property: 'og:image', content: image},
      {property: 'og:image:alt', content: card.imageAlt || card.title},
      // Only promised for our own card; a work's photograph is whatever shape the work is.
      ...(image.endsWith(SHARE_CARD)
        ? [
            {property: 'og:image:width', content: SHARE_CARD_WIDTH},
            {property: 'og:image:height', content: SHARE_CARD_HEIGHT},
          ]
        : []),
    );
  }

  tags.push(
    {name: 'twitter:card', content: 'summary_large_image'},
    {name: 'twitter:title', content: card.title},
    {name: 'twitter:description', content: card.description},
  );
  if (image) {
    tags.push({name: 'twitter:image', content: image});
  }

  return tags;
}

/**
 * Cut a description to something a preview will actually show, on a word boundary.
 *
 * Networks truncate around 200 characters and none of them do it kindly; better to stop at a
 * word ourselves than to be cut mid-syllable with an ellipsis nobody chose.
 */
export function shareText(
  text: string | null | undefined,
  limit = 200,
): string {
  const flat = (text ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (flat.length <= limit) return flat;
  const cut = flat.slice(0, limit);
  const space = cut.lastIndexOf(' ');
  return `${(space > limit * 0.6 ? cut.slice(0, space) : cut).replace(/[,;:.\s]+$/, '')}…`;
}

/**
 * The site's address, read from the root loader through a route's `matches`.
 *
 * A child route's `meta` replaces the root's rather than adding to it, so every page that sets
 * its own title has to carry its own share tags too. This is how such a page finds the address
 * to build absolute URLs from without another loader.
 */
export function siteFrom(
  matches: ReadonlyArray<{id: string; data?: unknown} | undefined> | undefined,
): string {
  const root = matches?.find((match) => match?.id === 'root')?.data;
  const site =
    root && typeof root === 'object' && 'siteUrl' in root
      ? (root as {siteUrl?: unknown}).siteUrl
      : null;
  return typeof site === 'string' ? site : '';
}

/**
 * Title, description and share tags for an ordinary page, in one call.
 *
 * Exists so that adding a page does not mean remembering six Open Graph properties: a page that
 * uses this cannot be shared as a bare link, which was the state every page was in.
 */
export function pageMeta(args: {
  title: string;
  description: string;
  path: string;
  matches: ReadonlyArray<{id: string; data?: unknown} | undefined> | undefined;
  image?: string | null;
  imageAlt?: string | null;
  type?: ShareCard['type'];
}): Array<MetaTag | {title: string}> {
  const site = siteFrom(args.matches);
  return [
    {title: args.title},
    {name: 'description', content: args.description},
    ...shareMeta({
      title: args.title,
      description: args.description,
      url: `${site}${args.path}`,
      image: args.image,
      imageAlt: args.imageAlt,
      type: args.type,
    }),
  ];
}
