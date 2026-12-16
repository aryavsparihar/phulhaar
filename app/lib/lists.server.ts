import type {Storefront} from '@shopify/hydrogen';
import {WELCOME_SEED, type WelcomeCopy} from '~/components/WelcomePopup';
import type {PageOrder} from '~/lib/page-order';
export type {PageOrder};

/**
 * The two ordered lists the gallery edits: the Help centre's quick links and the Trade page's
 * questions.
 *
 * Both follow the pattern the top line and footer established — read from metaobjects, fall back
 * to the wording the site ships with, never let a missing definition empty a page. What is new
 * here is that these are *lists*, which brings two failure modes the single entries did not:
 *
 *  - **A half-written entry.** A quick link with no title, or a question with no answer, is
 *    skipped rather than rendered as a blank card. Somebody who started one and went to lunch
 *    should not put a hole in the Help centre.
 *  - **All or nothing.** If the gallery has written even one entry, that is the list. Mixing
 *    their entries with ours would mean deleting a shipped one is impossible: it would simply
 *    come back.
 */

interface RawField {
  value?: string | null;
  /** A file or metaobject field comes back under this instead of `value`. */
  reference?: {image?: {url?: string | null} | null} | null;
}

type RawEntry = Record<string, RawField | string | null | undefined>;

const text = (field: RawField | string | null | undefined): string => {
  if (typeof field === 'string') return field.trim();
  return typeof field?.value === 'string' ? field.value.trim() : '';
};

const order = (entry: RawEntry): number => {
  const parsed = Number.parseInt(text(entry.order), 10);
  return Number.isFinite(parsed) ? parsed : Number.MAX_SAFE_INTEGER;
};

export interface QuickLink {
  title: string;
  line: string;
  to: string;
  icon: string;
}

export interface TradeQuestion {
  question: string;
  answer: string;
}

/** What the Help centre shows before anybody has written a quick link. */
export const DEFAULT_QUICK_LINKS: QuickLink[] = [
  {
    title: 'Your orders',
    line: 'Track a work, find a certificate, change an address.',
    to: '/account',
    icon: 'orders',
  },
  {
    title: 'Shipping and returns',
    line: 'How a work travels from the studio, and what happens if it arrives wrong.',
    to: '/policies/shipping-policy',
    icon: 'shipping',
  },
  {
    title: 'Verify a work',
    line: 'Check any work by its SKU, and read the full record with your owner’s key.',
    to: '/verify',
    icon: 'verify',
  },
  {
    title: 'Buying for a project',
    line: 'Trade pricing, catalogues and curatorial advice for professionals.',
    to: '/trade',
    icon: 'trade',
  },
];

/** What the Trade page asks and answers before anybody has written a question. */
export const DEFAULT_TRADE_QUESTIONS: TradeQuestion[] = [
  {
    question: 'How much is trade pricing?',
    answer:
      'Ten per cent off the full price, on works bought through an approved trade account. Retail prices are the same for every buyer: the discount is for the account, not a negotiation on the work.',
  },
  {
    question: 'Who can apply?',
    answer:
      'Interior designers, architects, hotels and anyone else specifying art for a project. Approval happens on pjk.co.in, where the business details are checked.',
  },
  {
    question: 'How do I use it?',
    answer:
      'Sign in on phulhaar.com with the same email address your trade account was approved with. The pricing applies in the cart by itself. There is no code to type and nothing is shown publicly.',
  },
  {
    question: 'Can you help choose the work?',
    answer:
      'Yes. Curatorial advice is charged separately from the works, so you always know what you are paying for. Write to us and say what the project is.',
  },
  {
    question: 'Can I get a catalogue for a client?',
    answer:
      'Yes, a designer catalogue of works chosen for a particular room or brief. Ask and we will put one together.',
  },
];

export function readQuickLinks(raws: RawEntry[]): QuickLink[] {
  const written = [...raws]
    .sort((a, b) => order(a) - order(b))
    .map((raw) => ({
      title: text(raw.title),
      line: text(raw.line),
      to: text(raw.link),
      icon: text(raw.icon) || 'orders',
    }))
    // A card with no title and nowhere to go is not a card.
    .filter((link) => link.title.length > 0 && link.to.length > 0);

  return written.length > 0 ? written : DEFAULT_QUICK_LINKS;
}

export function readTradeQuestions(raws: RawEntry[]): TradeQuestion[] {
  const written = [...raws]
    .sort((a, b) => order(a) - order(b))
    .map((raw) => ({
      question: text(raw.question),
      answer: text(raw.answer),
    }))
    // A question with no answer is worse than no question: it looks like we are avoiding it.
    .filter((item) => item.question.length > 0 && item.answer.length > 0);

  return written.length > 0 ? written : DEFAULT_TRADE_QUESTIONS;
}

const QUICK_LINKS_QUERY = `#graphql
  query HelpQuickLinks($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    metaobjects(type: "phulhaar_help_quick_link", first: 10) {
      nodes {
        title: field(key: "title") { value }
        line: field(key: "line") { value }
        link: field(key: "link") { value }
        icon: field(key: "icon") { value }
        order: field(key: "order") { value }
      }
    }
  }
` as const;

const TRADE_QUESTIONS_QUERY = `#graphql
  query TradeQuestions($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    metaobjects(type: "phulhaar_trade_question", first: 25) {
      nodes {
        question: field(key: "question") { value }
        answer: field(key: "answer") { value }
        order: field(key: "order") { value }
      }
    }
  }
` as const;

export async function helpQuickLinks(
  storefront: Storefront,
): Promise<QuickLink[]> {
  const data = await storefront
    .query(QUICK_LINKS_QUERY, {cache: storefront.CacheShort()})
    .catch(() => null);

  return readQuickLinks((data?.metaobjects?.nodes ?? []) as RawEntry[]);
}

export async function tradeQuestions(
  storefront: Storefront,
): Promise<TradeQuestion[]> {
  const data = await storefront
    .query(TRADE_QUESTIONS_QUERY, {cache: storefront.CacheShort()})
    .catch(() => null);

  return readTradeQuestions((data?.metaobjects?.nodes ?? []) as RawEntry[]);
}

/**
 * The welcome card's wording, and the footer's social links.
 *
 * Both are things a visitor can see, so by the ticket's own rule both have to be editable. The
 * card already took its wording as a prop with the shipped text as the default, so this only
 * has to fetch it; the social links had nowhere to come from at all.
 *
 * The card merges field by field rather than all or nothing, because it is a single entry: a
 * gallery that wants to change only the heading should not have to retype the other nine lines.
 * The links are a list, and lists are all or nothing, for the reason given above.
 */

export interface SocialLink {
  network: string;
  url: string;
}

/**
 * No social links ship with the site. The gallery's real profiles are still to be confirmed
 * (brief 14), and inventing plausible URLs would put dead links in the footer of every page.
 * An empty list renders nothing, which is the honest state until the real ones arrive.
 */
export const DEFAULT_SOCIAL_LINKS: SocialLink[] = [];

const NETWORKS = new Set(['Instagram', 'Facebook', 'Pinterest', 'X']);

export function readSocialLinks(raws: RawEntry[]): SocialLink[] {
  return (
    [...raws]
      .sort((a, b) => order(a) - order(b))
      .filter((raw) => text(raw.shown) !== 'false')
      .map((raw) => ({network: text(raw.network), url: text(raw.profile_url)}))
      // The icons live in code, one per network, so a network we have no icon for would render
      // as a gap. Better to leave it out than to draw a hole in the footer.
      .filter(
        (link) => NETWORKS.has(link.network) && link.url.startsWith('http'),
      )
  );
}

const SOCIAL_QUERY = `#graphql
  query SocialLinks($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    metaobjects(type: "phulhaar_social_link", first: 10) {
      nodes {
        network: field(key: "network") { value }
        profile_url: field(key: "profile_url") { value }
        shown: field(key: "shown") { value }
        order: field(key: "order") { value }
      }
    }
  }
` as const;

export async function socialLinks(
  storefront: Storefront,
): Promise<SocialLink[]> {
  const data = await storefront
    .query(SOCIAL_QUERY, {cache: storefront.CacheShort()})
    .catch(() => null);

  return readSocialLinks((data?.metaobjects?.nodes ?? []) as RawEntry[]);
}

const WELCOME_QUERY = `#graphql
  query SiteWelcome($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    metaobjects(type: "phulhaar_site_welcome", first: 1) {
      nodes {
        on: field(key: "on") { value }
        delay_seconds: field(key: "delay_seconds") { value }
        eyebrow: field(key: "eyebrow") { value }
        heading: field(key: "heading") { value }
        text: field(key: "text") { value }
        email_placeholder: field(key: "email_placeholder") { value }
        button_label: field(key: "button_label") { value }
        dismiss_label: field(key: "dismiss_label") { value }
        thanks_heading: field(key: "thanks_heading") { value }
        thanks_text: field(key: "thanks_text") { value }
      }
    }
  }
` as const;

/**
 * Merge the written entry over the shipped wording, field by field.
 *
 * Field by field rather than all or nothing, because this is a single entry: a gallery that
 * wants to change only the heading should not have to retype the other nine lines, and an empty
 * box in the admin means "leave this one alone", not "make this line blank".
 *
 * `on` is the exception. It is a switch, and an explicit `false` has to win -- otherwise the one
 * field whose whole purpose is turning the card off would be the one field that cannot.
 */
export function mergeWelcome(
  raw: RawEntry | undefined,
  seed: WelcomeCopy,
): WelcomeCopy {
  if (!raw) return seed;

  const pick = (key: string, fallback: string): string =>
    text(raw[key]) || fallback;

  const delay = Number.parseInt(text(raw.delay_seconds), 10);

  return {
    on: text(raw.on) === 'false' ? false : seed.on,
    delaySeconds:
      Number.isFinite(delay) && delay >= 0 ? delay : seed.delaySeconds,
    eyebrow: pick('eyebrow', seed.eyebrow),
    heading: pick('heading', seed.heading),
    text: pick('text', seed.text),
    emailPlaceholder: pick('email_placeholder', seed.emailPlaceholder),
    buttonLabel: pick('button_label', seed.buttonLabel),
    dismissLabel: pick('dismiss_label', seed.dismissLabel),
    thanksHeading: pick('thanks_heading', seed.thanksHeading),
    thanksText: pick('thanks_text', seed.thanksText),
  };
}

export async function siteWelcome(
  storefront: Storefront,
): Promise<WelcomeCopy> {
  const data = await storefront
    .query(WELCOME_QUERY, {cache: storefront.CacheShort()})
    .catch(() => null);

  return mergeWelcome(
    (data?.metaobjects?.nodes?.[0] ?? undefined) as RawEntry | undefined,
    WELCOME_SEED,
  );
}

/**
 * The "In the studio" notes on Home.
 *
 * Short cards about a work being made, an artist at the wheel, a tradition being kept. They are
 * the one place on Home that is about people rather than stock, and the brief asks for them to
 * be changed often -- which is exactly why they cannot live in code.
 *
 * None ships. A studio note is about something happening now, and a shipped one would be a
 * stock photo with invented words under it, still sitting on Home in a year. Until the gallery
 * writes one the section is not rendered at all.
 */
export interface StudioNote {
  id: string;
  kicker: string;
  title: string;
  lines: string;
  photo: string | null;
  linkLabel: string;
  link: string;
}

export function readStudioNotes(raws: RawEntry[]): StudioNote[] {
  return (
    [...raws]
      .sort((a, b) => order(a) - order(b))
      .map((raw, index) => ({
        id: typeof raw.id === 'string' ? raw.id : `note-${index}`,
        kicker: text(raw.kicker),
        title: text(raw.title),
        lines: text(raw.lines),
        photo:
          (raw.photo as {reference?: {image?: {url?: string | null} | null}})
            ?.reference?.image?.url ?? null,
        linkLabel: text(raw.link_label),
        link: text(raw.link),
      }))
      // A card with no title is an entry somebody started, not a note.
      .filter((note) => note.title.length > 0)
  );
}

const STUDIO_QUERY = `#graphql
  query StudioNotes($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    metaobjects(type: "phulhaar_home_studio_note", first: 6) {
      nodes {
        id
        order: field(key: "order") { value }
        kicker: field(key: "kicker") { value }
        title: field(key: "title") { value }
        lines: field(key: "lines") { value }
        link_label: field(key: "link_label") { value }
        link: field(key: "link") { value }
        photo: field(key: "photo") {
          reference { ... on MediaImage { image { url } } }
        }
      }
    }
  }
` as const;

export async function studioNotes(
  storefront: Storefront,
): Promise<StudioNote[]> {
  const data = await storefront
    .query(STUDIO_QUERY, {cache: storefront.CacheShort()})
    .catch(() => null);

  return readStudioNotes((data?.metaobjects?.nodes ?? []) as RawEntry[]);
}

/**
 * Section wording the gallery has rewritten, looked up by page and section.
 *
 * Returned as a plain object rather than a Map because it crosses from the loader to the
 * browser, and a Map does not survive that.
 */
export interface SectionText {
  eyebrow: string;
  heading: string;
  intro: string;
  buttonLabel: string;
  buttonLink: string;
  /**
   * Whether the section appears at all (brief 2.6). True unless the admin says otherwise, so an
   * entry made to change a heading never hides the band by accident.
   */
  shown: boolean;
  /** Space above and below: none, small, medium or large. Empty means leave the page alone. */
  spaceAbove: Space;
  spaceBelow: Space;
}

/** The four amounts of space the brief offers, and '' for "as the page has it" (brief 2.6). */
export type Space = '' | 'none' | 'small' | 'medium' | 'large';

const SPACES: ReadonlyArray<Space> = ['none', 'small', 'medium', 'large'];

/** A space the admin typed, or '' for anything we do not recognise. */
export function readSpace(value: string): Space {
  const folded = value.trim().toLowerCase();
  return (SPACES as ReadonlyArray<string>).includes(folded)
    ? (folded as Space)
    : '';
}

/**
 * Shopify stores a boolean metafield as the string "true" or "false".
 *
 * Anything else -- an empty field, an entry saved before the field existed -- means shown, since
 * the dangerous mistake here is hiding a band nobody meant to hide.
 */
export function readShown(value: string): boolean {
  return value.trim().toLowerCase() !== 'false';
}

const fold = (value: string) => value.trim().toLowerCase().replace(/\s+/g, ' ');

/** Must match sectionKey in components/SectionHead.tsx. */
const keyOf = (page: string, section: string) =>
  `${fold(page)}::${fold(section)}`;

export function readSectionText(raws: RawEntry[]): Record<string, SectionText> {
  const out: Record<string, SectionText> = {};

  for (const raw of raws) {
    const page = text(raw.page);
    const section = text(raw.section);
    // Both are required in the admin, but an entry saved before a definition changed could
    // still arrive without them, and a key of "::" would then collide with every other.
    if (!page || !section) continue;

    out[keyOf(page, section)] = {
      eyebrow: text(raw.eyebrow),
      heading: text(raw.heading),
      intro: text(raw.intro),
      buttonLabel: text(raw.button_label),
      buttonLink: text(raw.button_link),
      shown: readShown(text(raw.shown)),
      spaceAbove: readSpace(text(raw.space_above)),
      spaceBelow: readSpace(text(raw.space_below)),
    };
  }

  return out;
}

const SECTIONS_QUERY = `#graphql
  query PageSections($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    metaobjects(type: "phulhaar_page_section", first: 100) {
      nodes {
        page: field(key: "page") { value }
        section: field(key: "section") { value }
        eyebrow: field(key: "eyebrow") { value }
        heading: field(key: "heading") { value }
        intro: field(key: "intro") { value }
        button_label: field(key: "button_label") { value }
        button_link: field(key: "button_link") { value }
        shown: field(key: "shown") { value }
        space_above: field(key: "space_above") { value }
        space_below: field(key: "space_below") { value }
      }
    }
  }
` as const;

export async function pageSections(
  storefront: Storefront,
): Promise<Record<string, SectionText>> {
  const data = await storefront
    .query(SECTIONS_QUERY, {cache: storefront.CacheShort()})
    .catch(() => null);

  return readSectionText((data?.metaobjects?.nodes ?? []) as RawEntry[]);
}

/**
 * The order the gallery has put a page's sections in (brief 2.6).
 *
 * `Page · Section order` has existed in the admin since the schema was written and nothing has
 * ever read it, so dragging the list did nothing. One entry per page holds that page's sections
 * in order; a section the list leaves out is simply not in the order, and the page falls back to
 * where it sits in the code, so a half-filled list cannot lose a band.
 *
 * Keyed and folded exactly as `sectionKey` does, so the two can be compared without care.
 */
const ORDER_QUERY = `#graphql
  query PageOrder($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    metaobjects(type: "phulhaar_page_order", first: 30) {
      nodes {
        page: field(key: "page") { value }
        sections: field(key: "sections") {
          references(first: 50) {
            nodes {
              ... on Metaobject {
                section: field(key: "section") { value }
              }
            }
          }
        }
      }
    }
  }
` as const;

export function readPageOrder(
  nodes: Array<{
    page?: {value?: string | null} | null;
    sections?: {
      references?: {
        nodes?: Array<{section?: {value?: string | null} | null}> | null;
      } | null;
    } | null;
  }>,
): PageOrder {
  const out: PageOrder = {};
  for (const node of nodes) {
    const page = fold(node.page?.value ?? '');
    if (!page) continue;
    const sections = (node.sections?.references?.nodes ?? [])
      .map((entry) => fold(entry?.section?.value ?? ''))
      .filter(Boolean);
    if (sections.length) out[page] = sections;
  }
  return out;
}

export async function pageOrder(storefront: Storefront): Promise<PageOrder> {
  const data = await storefront
    .query(ORDER_QUERY, {cache: storefront.CacheShort()})
    .catch(() => null);
  return readPageOrder(data?.metaobjects?.nodes ?? []);
}
