/**
 * What the girl in "Fits a wall" does while somebody moves a work about on a photo of their wall
 * (the design's `Site` page and its videos V02 to V05).
 *
 * She stands beside the work, waits a few seconds between one small thing and the next, runs after
 * it when it is moved away, and is cross when it is hung too high for her to see. Positions are
 * percentages of the picture, which is five metres of wall across, so she is 12% of it wide.
 */
const WIDTH = 12;
const FURTHEST = 100 - WIDTH;

/** How long she does each thing for, before the next. */
export const MOMENT_MS = 3400;

/**
 * Where she stands: beside the work, on whichever side is nearer, and where she already was for as
 * long as the work is still within a step or two of her.
 */
export function standsAt(
  was: number | null,
  work: {left: number; width: number},
): number {
  const right = work.left + work.width;
  if (was !== null && was >= 0 && was <= FURTHEST) {
    const before = was + WIDTH;
    const onLeft = before <= work.left + 2 && work.left - before <= 7;
    const onRight = was >= right - 2 && was - right <= 7;
    if (onLeft || onRight) return was;
  }
  const spots = [work.left - 12.6, right + 0.6].filter(
    (spot) => spot >= 0 && spot <= FURTHEST,
  );
  // A work too wide to stand beside: she stands in front of its edge.
  if (!spots.length) return Math.max(0, Math.min(FURTHEST, work.left - 12.6));
  if (was === null) return spots[0];
  return spots.reduce((near, spot) =>
    Math.abs(spot - was) < Math.abs(near - was) ? spot : near,
  );
}

/** Where she sits on their own sofa: under the work, until it has moved well away from her. */
export function sitsAt(
  was: number | null,
  work: {left: number; width: number},
): number {
  const middle = (was ?? 0) + 6.5;
  if (
    was !== null &&
    middle >= work.left - 10 &&
    middle <= work.left + work.width + 10
  )
    return was;
  return Math.max(0, Math.min(87, work.left + work.width / 2 - 6.5));
}

/** How long the run from one spot to another takes, in seconds. */
export const runFor = (from: number, to: number) =>
  Math.round(
    Math.max(1.1, Math.min(2.2, 0.9 + Math.abs(to - from) * 0.06)) * 100,
  ) / 100;

const TOO_HIGH = 50;
export const tooHighForHer = (bottom: number) => bottom > TOO_HIGH;

/** How far she climbs to look at a work above her head, in the drawing's own units. */
export const climbTo = (bottom: number) => Math.max(0, bottom - 29) * 5;

const HAPPY = [
  'm-climbup',
  'm-wave',
  'm-twirl',
  'm-hearts',
  'm-climbup',
  'm-hop',
  'm-point',
  'm-peek',
  'm-climbup',
  'm-hearts',
  'm-twirl',
  'm-wave',
  'm-climbup',
  'm-peek',
  'm-point',
  'm-hop',
];
const CROSS = [
  'm-reach',
  'm-climb',
  'm-tsun',
  'm-reach',
  'm-climb',
  'm-tsun2',
  'm-climb',
  'm-tsun',
];

/** Her next small thing: never the same one twice running, so each starts afresh. */
export function momentAt(tick: number, bottom: number): string {
  if (tooHighForHer(bottom)) return CROSS[tick % CROSS.length];
  const next = HAPPY[tick % HAPPY.length];
  // Nothing to climb for when the work is at her own height.
  if (next === 'm-climbup' && climbTo(bottom) < 8)
    return tick % 2 ? 'm-peek' : 'm-hearts';
  return next;
}
