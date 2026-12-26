import type {MoneyV2} from '@shopify/hydrogen/storefront-api-types';

/**
 * The price breakdown a buyer sees: the work, the frame if they chose one, GST on top, total.
 *
 * ## Everything here is done in paise
 *
 * Money is counted in whole paise -- integers -- and never in rupees as a JavaScript number.
 * 0.1 + 0.2 is famously not 0.3 in binary floating point, and the same arithmetic on a price list
 * puts a stray paisa on an invoice. A stray paisa on a tax invoice is not a rounding curiosity;
 * it is a number that does not add up on a document the gallery has to stand behind.
 *
 * Shopify hands prices over as decimal strings ("20000.00"), so they are parsed as text rather
 * than through Number(), which would route them through a float on the way in and lose the point
 * of the exercise.
 *
 * ## GST is added to the price, not taken out of it
 *
 * Per ticket: "the product price, then the GST, and then the total amount". So the price in
 * Shopify is read as the amount **before** tax, and GST is added to it.
 *
 * That only matches what the buyer is charged if the store is set up the same way -- prices
 * entered exclusive of tax, with the tax applied at checkout. If Shopify is set to treat prices
 * as tax-inclusive, this page would show a total the checkout then disagrees with. docs/GST.md
 * says what to set, and `pnpm pre-launch` names it as something a person has to confirm, because
 * no code here can check a setting in the admin.
 */

/** The rates Indian GST actually uses, offered in the admin as a reminder, not a restriction. */
export const GST_RATES = [0, 5, 12, 18, 28] as const;

export interface Charge {
  /** What this line is, in the buyer's words. */
  label: string;
  /** Whole paise. */
  paise: number;
}

export interface Breakdown {
  lines: Charge[];
  gstRate: number;
  gst: Charge;
  total: Charge;
  currencyCode: string;
  /**
   * True when no GST rate has been set on the work. The breakdown then shows the price alone
   * rather than inventing a rate -- guessing one would put a wrong tax figure in front of a
   * buyer, which is worse than showing none.
   */
  rateMissing: boolean;
}

/**
 * Parse a Shopify decimal string into whole paise.
 *
 * Done by hand rather than with Number() so the value never passes through a float. "20000.5"
 * is 20000 rupees 50 paise, not 5 paise: a short fraction is padded, a long one truncated
 * towards zero, which is what every till in the country does.
 */
export function toPaise(amount: string | number | null | undefined): number {
  if (amount === null || amount === undefined) return 0;

  const text = String(amount).trim();
  const match = /^(-?)(\d*)(?:\.(\d*))?$/.exec(text);
  if (!match) return 0;

  const [, sign, whole, fraction = ''] = match;
  const paise = (fraction + '00').slice(0, 2);
  const value = Number(whole || '0') * 100 + Number(paise || '0');
  return sign === '-' ? -value : value;
}

/** Back to the decimal string Shopify and `<Money>` expect. */
export function fromPaise(paise: number): string {
  const sign = paise < 0 ? '-' : '';
  const n = Math.abs(Math.round(paise));
  return `${sign}${Math.floor(n / 100)}.${String(n % 100).padStart(2, '0')}`;
}

/**
 * GST on an amount, in whole paise.
 *
 * Rounded half up, away from zero, which is the rule Indian invoices use. Math.round() alone
 * rounds -0.5 towards zero and would quietly disagree on a refund line.
 */
export function gstOn(paise: number, ratePercent: number): number {
  if (!Number.isFinite(ratePercent) || ratePercent <= 0) return 0;
  const exact = (paise * ratePercent) / 100;
  return exact < 0 ? -Math.round(-exact) : Math.round(exact);
}

/** A money value for `<Money>`, built from paise. */
export function money(paise: number, currencyCode: string): MoneyV2 {
  return {amount: fromPaise(paise), currencyCode} as MoneyV2;
}

export function buildBreakdown({
  price,
  gstRate,
  frameLabel,
  framePrice,
}: {
  price: MoneyV2 | {amount: string; currencyCode: string};
  /** From the work's own `GST rate` field. Null when nobody has set one. */
  gstRate: number | null;
  frameLabel?: string | null;
  /** The chosen frame's price, if a frame is chosen. */
  framePrice?: MoneyV2 | {amount: string; currencyCode: string} | null;
}): Breakdown {
  const currencyCode = price.currencyCode;
  const workPaise = toPaise(price.amount);
  const framePaise = framePrice ? toPaise(framePrice.amount) : 0;

  const lines: Charge[] = [{label: 'Work', paise: workPaise}];
  if (framePaise > 0 && frameLabel) {
    lines.push({label: frameLabel, paise: framePaise});
  }

  const rateMissing = gstRate === null || !Number.isFinite(gstRate);
  const rate = rateMissing ? 0 : (gstRate as number);

  /*
   * GST is worked out on the sum, not line by line, and then rounded once. Rounding each line
   * and adding the results can land a paisa away from rounding the sum, and the figure a buyer
   * can check with a calculator is the one on the total.
   */
  const beforeTax = workPaise + framePaise;
  const gstPaise = gstOn(beforeTax, rate);

  return {
    lines,
    gstRate: rate,
    gst: {
      label: rateMissing ? 'GST' : `GST at ${formatRate(rate)}%`,
      paise: gstPaise,
    },
    total: {label: 'Total', paise: beforeTax + gstPaise},
    currencyCode,
    rateMissing,
  };
}

/** 5, not 5.00; 2.5 stays 2.5. A rate with trailing zeros reads like a typo. */
export function formatRate(rate: number): string {
  return String(Math.round(rate * 100) / 100);
}

/**
 * The GST rate for a work: its own, else its category's, else none.
 *
 * Both arrive as Shopify metafield strings. A rate of 0 is a real answer -- some goods are
 * zero-rated -- so it has to survive the fallback rather than being treated as "unset", which is
 * why this checks for an empty field rather than for a falsy number.
 *
 * Anything that is not a number, or a rate outside 0-100, is treated as unset. A typo in the
 * admin then shows no tax line, which is noticeable, rather than a wrong one, which is not.
 */
export function resolveGstRate(
  own: string | null | undefined,
  fromCategory?: string | null | undefined,
): number | null {
  for (const candidate of [own, fromCategory]) {
    const raw = (candidate ?? '').trim();
    if (!raw) continue;
    const rate = Number(raw);
    if (!Number.isFinite(rate) || rate < 0 || rate > 100) continue;
    return rate;
  }
  return null;
}

/** The one figure at the head of a work's page: the work, its frame and the tax, together. */
export function workTotal(parts: {
  price: MoneyV2;
  gstRate: number | null;
  framePrice: {amount: string; currencyCode: string} | null;
}): MoneyV2 {
  const {total, currencyCode} = buildBreakdown({
    price: parts.price,
    gstRate: parts.gstRate,
    frameLabel: parts.framePrice ? 'Frame' : null,
    framePrice: parts.framePrice,
  });
  return money(total.paise, currencyCode);
}
