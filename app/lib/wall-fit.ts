/**
 * What size of work suits a wall (Find a work, "Fits a wall").
 *
 * The rules of thumb are the design's own: about two-thirds the width of the furniture below, or
 * two-thirds to three-quarters of an open wall. The drawing beside them is a wall five metres wide
 * and two and a half tall, so everything on it is to scale.
 */

export type Against = 'furniture' | 'wall';

export const WALL = {width: 500, height: 250};

/** How narrow and how wide the slider goes, in centimetres, and where it starts. */
export const SPANS: Record<Against, {min: number; max: number; start: number}> =
  {
    furniture: {min: 80, max: 300, start: 210},
    wall: {min: 100, max: 500, start: 260},
  };

const toFive = (cm: number) => Math.round(cm / 5) * 5;

export interface Suggestion {
  /** The width to look for, and the range either side of it. */
  ideal: number;
  from: number;
  to: number;
}

export function suggestWidth(spanCm: number, against: Against): Suggestion {
  const from = toFive((spanCm * 2) / 3);
  if (against === 'furniture') return {ideal: from, from, to: from};
  const to = toFive(spanCm * 0.75);
  return {ideal: toFive((from + to) / 2), from, to};
}

export interface Size {
  widthCm: number;
  heightCm: number;
}

/** The suggested size, drawn as a landscape that fits the room it is in. */
export function idealSize(ideal: number, against: Against): Size {
  return {
    widthCm: ideal,
    heightCm: Math.min(
      Math.round(ideal * 0.72),
      against === 'furniture' ? 90 : 120,
    ),
  };
}

/** Where the work hangs on the drawing, as percentages of it. */
export function hangOnWall({widthCm, heightCm}: Size, against: Against) {
  const share = (cm: number, of: number) => Math.round((cm / of) * 1000) / 10;
  // Just above the furniture, or centred at eye level on an open wall, and always inside the room.
  const wanted = against === 'furniture' ? 105 : 148 - heightCm / 2;
  const bottom = Math.max(12, Math.min(wanted, WALL.height - 4 - heightCm));
  return {
    left: share((WALL.width - widthCm) / 2, WALL.width),
    bottom: share(bottom, WALL.height),
    width: share(widthCm, WALL.width),
    height: share(heightCm, WALL.height),
  };
}

/** What to say about a real work in that space. */
export function verdictOn(
  widthCm: number,
  spanCm: number,
  against: Against,
): string {
  const {ideal, from, to} = suggestWidth(spanCm, against);
  if (against === 'furniture') {
    if (widthCm > spanCm)
      return 'Wider than the furniture below it, which usually looks top-heavy.';
    const ratio = widthCm / ideal;
    if (ratio < 0.75)
      return 'Smaller than the usual guide for this width. It could hang with a second work beside it.';
    if (ratio <= 1.15)
      return 'Close to the usual guide. A comfortable fit above this furniture.';
    return 'A little wider than the usual guide. It will feel bold, which can suit a statement piece.';
  }
  if (widthCm < from * 0.8)
    return 'Small for this much wall. It could hang with one or two other works.';
  if (widthCm > to * 1.1)
    return 'Larger than the usual guide for this wall. It will fill the space.';
  return 'Sits well on this stretch of wall.';
}
