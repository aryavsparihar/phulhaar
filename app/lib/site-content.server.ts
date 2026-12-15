import type {Storefront} from '@shopify/hydrogen';

/**
 * The lines the gallery edits in Shopify, with a committed fallback for every one.
 *
 * Everything a visitor can read has to be changeable in the admin without touching code
 * (brief 2.3), and the Shopify theme editor does not reach a Hydrogen storefront, so it all comes
 * from metaobjects. These are the `Site · Top line` and `Footer · Settings` entries, which appear
 * on every page.
 *
 * **Every field falls back.** A storefront whose metaobjects have not been filled in yet — a
 * fresh development store, or the day before launch — must still render a complete footer rather
 * than a column of blanks. So the defaults here are the real wording, the query is allowed to
 * fail, and an entry that exists but leaves a field empty falls back for that field alone.
 *
 * That last part matters more than it sounds. Merging whole objects would mean one filled field
 * in an entry silently blanking the other seven.
 */

export interface TopLine {
  text: string;
  shortText: string;
  linkLabel: string;
  link: string;
}

export interface FooterSettings {
  tagline: string;
  ventureLine: string;
  chips: string[];
  contactEmail: string | null;
  helpLabel: string;
  helpLine: string;
  followHeading: string;
  copyright: string | null;
}

export interface SiteContent {
  topLine: TopLine;
  footer: FooterSettings;
}

/** The wording the site ships with, and the seed for the admin entries. */
export const SITE_DEFAULTS: SiteContent = {
  topLine: {
    text: 'Every work is an original, with a record you can verify',
    shortText: 'Every work is a verifiable original',
    linkLabel: 'Verify a work',
    link: '/verify',
  },
  footer: {
    tagline: 'Every artist, a flower. The gallery, the thread.',
    ventureLine: 'A venture of PAT & J.K. Co.',
    chips: ['Kathua, Jammu & Kashmir', 'Originals only'],
    contactEmail: null,
    helpLabel: 'Help centre',
    helpLine: 'Raise a request',
    followHeading: 'Follow the gallery',
    copyright: null,
  },
};

/** A trimmed value, or nothing: an empty string in the admin means "use the default". */
function filled(value?: string | null): string | undefined {
  const text = value?.trim();
  return text ? text : undefined;
}

/** A Shopify list field, which arrives as a JSON array inside one string. */
function list(value?: string | null): string[] | undefined {
  if (!value) return undefined;
  try {
    const parsed: unknown = JSON.parse(value);
    const items = Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
    return items.length ? items : undefined;
  } catch {
    // Not JSON: an older entry, or one typed by hand. One per line is the kind guess.
    const lines = value
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    return lines.length ? lines : undefined;
  }
}

interface RawField {
  value?: string | null;
}

export interface RawSiteContent {
  topLine?: Record<string, RawField | null | undefined> | null;
  footer?: Record<string, RawField | null | undefined> | null;
}

/**
 * Fold what Shopify returned into the defaults, field by field.
 *
 * Pure, so the merge can be tested without a store: this is the part that decides whether a
 * half-filled entry produces a half-empty footer.
 */
export function mergeSiteContent(
  raw: RawSiteContent | null | undefined,
  defaults: SiteContent = SITE_DEFAULTS,
): SiteContent {
  const top = raw?.topLine ?? {};
  const foot = raw?.footer ?? {};

  return {
    topLine: {
      text: filled(top.text?.value) ?? defaults.topLine.text,
      shortText: filled(top.short_text?.value) ?? defaults.topLine.shortText,
      linkLabel: filled(top.link_label?.value) ?? defaults.topLine.linkLabel,
      link: filled(top.link?.value) ?? defaults.topLine.link,
    },
    footer: {
      tagline: filled(foot.tagline?.value) ?? defaults.footer.tagline,
      ventureLine:
        filled(foot.venture_line?.value) ?? defaults.footer.ventureLine,
      chips: list(foot.chips?.value) ?? defaults.footer.chips,
      contactEmail:
        filled(foot.contact_email?.value) ?? defaults.footer.contactEmail,
      helpLabel: filled(foot.help_label?.value) ?? defaults.footer.helpLabel,
      helpLine: filled(foot.help_line?.value) ?? defaults.footer.helpLine,
      followHeading:
        filled(foot.follow_heading?.value) ?? defaults.footer.followHeading,
      copyright: filled(foot.copyright?.value) ?? defaults.footer.copyright,
    },
  };
}

const SITE_CONTENT_QUERY = `#graphql
  query SiteContent($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    topLine: metaobject(handle: {type: "phulhaar_site_topline", handle: "top-line"}) {
      text: field(key: "text") { value }
      short_text: field(key: "short_text") { value }
      link_label: field(key: "link_label") { value }
      link: field(key: "link") { value }
    }
    footer: metaobject(handle: {type: "phulhaar_footer", handle: "footer"}) {
      tagline: field(key: "tagline") { value }
      venture_line: field(key: "venture_line") { value }
      chips: field(key: "chips") { value }
      contact_email: field(key: "contact_email") { value }
      help_label: field(key: "help_label") { value }
      help_line: field(key: "help_line") { value }
      follow_heading: field(key: "follow_heading") { value }
      copyright: field(key: "copyright") { value }
    }
  }
` as const;

/**
 * Read it, and never let it break a page.
 *
 * The query is allowed to fail entirely — the definitions may not exist on this store yet, and a
 * missing metaobject definition is a GraphQL error rather than a null. The site then renders its
 * own wording, which is the same wording the admin will be seeded with.
 */
export async function siteContent(
  storefront: Storefront,
): Promise<SiteContent> {
  const raw = await storefront
    .query(SITE_CONTENT_QUERY, {cache: storefront.CacheShort()})
    .catch(() => null);

  return mergeSiteContent(raw as RawSiteContent | null);
}
