/**
 * SKUs and owner's keys: the two strings that identify a work and prove who owns it.
 *
 * A SKU is public. It is printed on the certificate, written and signed by the artist on the back
 * of the work itself, and anyone can type it into Verify to see that the work is real. An owner's
 * key is private, goes only to the buyer, and unlocks the full record.
 *
 * Both avoid the characters people confuse, for the same reason the Help centre's ticket numbers
 * do: these are read off a certificate, copied from an email, and typed back in by hand, often by
 * someone checking a work they have just unwrapped.
 *
 * The records themselves live in the PJK back end (brief 4.10), which holds the key hashes and
 * rate-limits wrong attempts. Nothing here ever sees a stored key: this module only decides
 * whether something a visitor typed is the right *shape* to be worth sending on, which keeps
 * obvious typos from spending someone's rate limit.
 */

/** Letters and digits with O, I, L, 0 and 1 left out. */
const SAFE = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

/**
 * `PHU-[medium code]-[artist initials]-[five characters]`, for example `PHU-AC-SR-4K7PX`.
 *
 * The medium code is two letters (AC for acrylic on canvas, and so on); the initials are the
 * artist's. The brief notes that the artists' agreements still use an older form and that one
 * format will be settled before launch, so this is deliberately the site's reading of it and the
 * only place it is defined.
 */
const SKU_PATTERN = new RegExp(`^PHU-[A-Z]{2}-[A-Z]{2}-[${SAFE}]{5}$`);

/** About fifteen characters, in groups of five, for example `4K7PX-R2MWD-H8NQT`. */
const KEY_PATTERN = new RegExp(`^[${SAFE}]{5}-[${SAFE}]{5}-[${SAFE}]{5}$`);

/**
 * Read loosely, the way it will actually be typed: lower case from a phone keyboard, with stray
 * spaces, and sometimes without the hyphens.
 */
export function normaliseSku(value: string): string {
  const bare = value.trim().toUpperCase().replace(/[\s]/g, '');
  if (SKU_PATTERN.test(bare)) return bare;

  // Someone who typed it without hyphens still meant a SKU; put them back where they belong.
  const letters = bare.replace(/-/g, '');
  if (/^PHU[A-Z]{4}/.test(letters) && letters.length === 12) {
    return `PHU-${letters.slice(3, 5)}-${letters.slice(5, 7)}-${letters.slice(7)}`;
  }

  return bare;
}

export function isSku(value: string): boolean {
  return SKU_PATTERN.test(normaliseSku(value));
}

export function normaliseOwnerKey(value: string): string {
  const bare = value.trim().toUpperCase().replace(/[\s-]/g, '');
  if (bare.length !== 15) return value.trim().toUpperCase();
  return `${bare.slice(0, 5)}-${bare.slice(5, 10)}-${bare.slice(10)}`;
}

export function isOwnerKey(value: string): boolean {
  return KEY_PATTERN.test(normaliseOwnerKey(value));
}

/** What a certificate number looks like: `PHU-COA-2027-00001`. */
export function isCertificateNumber(value: string): boolean {
  return /^PHU-COA-\d{4}-\d{5}$/.test(value.trim().toUpperCase());
}

/**
 * The medium codes that open a SKU. Two letters each, and the list is short on purpose: a code
 * nobody can expand is worse than no code.
 */
export const MEDIUM_CODES: Record<string, string> = {
  AC: 'Acrylic on canvas',
  AP: 'Acrylic on paper',
  OC: 'Oil on canvas',
  WP: 'Watercolour on paper',
  GP: 'Gouache on paper',
  NP: 'Natural pigment on paper',
  NC: 'Natural pigment on cloth',
  IP: 'Ink on paper',
  CP: 'Charcoal on paper',
  MM: 'Mixed media',
  TC: 'Terracotta',
  BR: 'Brass and metal',
  ST: 'Stone',
  BW: 'Bamboo and wood',
  EM: 'Embroidery',
  TX: 'Textile',
};

/** What a SKU says about a work, for the lookup page. Returns null if it is not one. */
export function readSku(
  value: string,
): {sku: string; medium: string | null; initials: string} | null {
  const sku = normaliseSku(value);
  if (!SKU_PATTERN.test(sku)) return null;

  const [, code, initials] = sku.split('-');
  return {sku, medium: MEDIUM_CODES[code] ?? null, initials};
}
