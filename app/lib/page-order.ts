/**
 * The order the gallery has put a page's bands in (brief 2.6).
 *
 * Pure, and in its own module rather than beside the query that fetches it, because the page
 * applies the order while it renders and a `.server` module never reaches the browser.
 */

/** page (folded) -> the section names it lists, folded, in order. */
export type PageOrder = Record<string, string[]>;

const fold = (value: string) => value.trim().toLowerCase().replace(/\s+/g, ' ');

/**
 * Put a page's bands in the gallery's order.
 *
 * Anything the admin lists comes first, in the order listed. Anything it does not mention keeps
 * its place in the code, after them. That means an empty or half-filled list is harmless: the
 * page it produces is the page the previews drew.
 */
export function inPageOrder<T extends {section: string}>(
  bands: T[],
  order: string[] | undefined,
): T[] {
  if (!order?.length) return bands;
  // Folded here as well as where the order is read, so this is tolerant of a caller that hands
  // over whatever the admin typed. Matching on case or stray spacing would be maddening to debug
  // from the outside, where all you can see is a page that did not reorder.
  const rank = new Map(order.map((section, index) => [fold(section), index]));
  const listed: T[] = [];
  const rest: T[] = [];
  for (const band of bands) {
    (rank.has(fold(band.section)) ? listed : rest).push(band);
  }
  listed.sort(
    (a, b) =>
      (rank.get(fold(a.section)) ?? 0) - (rank.get(fold(b.section)) ?? 0),
  );
  return [...listed, ...rest];
}
