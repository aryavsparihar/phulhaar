import type {Storefront} from '@shopify/hydrogen';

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
}

type RawEntry = Record<string, RawField | null | undefined>;

const text = (field: RawField | null | undefined): string =>
  typeof field?.value === 'string' ? field.value.trim() : '';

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
