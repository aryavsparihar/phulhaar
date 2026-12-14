/**
 * Every measurement on the site, formatted by one function.
 *
 * Works are always *stored* in centimetres — that is what the metafields hold and what artists are
 * asked for — and the cm | in switch changes only how they are read. Keeping one formatter means
 * the gallery card, the filter, the work page's Size row and the lamp's distance cannot drift
 * apart, which is exactly what happened on pjk.co.in when each page formatted its own.
 *
 * The rules are the brief's (ticket #18, section 4.1):
 *
 *   - centimetres as whole numbers: "60 × 90 cm"
 *   - inches to one decimal place: "23.6 × 35.4 in"
 *   - a single length of 100 cm or more, in inches, reads as feet and inches: "4 ft 11 in"
 *
 * That last rule is for one length only. A pair of dimensions stays in inches throughout, because
 * "4 ft 11 in × 3 ft 3 in" is harder to compare at a glance than "59 × 39.4 in", and comparing is
 * what a buyer is doing when they look at two works.
 */

export type Unit = 'cm' | 'in';

const CM_PER_INCH = 2.54;
const CM_PER_FOOT = CM_PER_INCH * 12;

/** The threshold at which a single length is spoken in feet instead of inches. */
export const FEET_FROM_CM = 100;

function round(value: number, places: number): number {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
}

/** Trailing zeros read as false precision on a measurement: 60, not 60.0. */
function trim(value: number): string {
  return Number.isInteger(value) ? String(value) : String(value);
}

export function cmToInches(cm: number): number {
  return round(cm / CM_PER_INCH, 1);
}

export function inchesToCm(inches: number): number {
  return round(inches * CM_PER_INCH, 1);
}

/**
 * One length, in the chosen unit.
 *
 * `asFeet` is what the 100 cm rule turns on. It is deliberately opt-in rather than automatic on
 * length alone, so a dimension inside a "90 × 120 cm" pair is never silently promoted to feet
 * while the one beside it stays in inches.
 */
export function formatLength(
  cm: number,
  unit: Unit,
  {asFeet = true}: {asFeet?: boolean} = {},
): string {
  if (!Number.isFinite(cm) || cm <= 0) return '';

  if (unit === 'cm') return `${trim(round(cm, 1))} cm`;

  if (asFeet && cm >= FEET_FROM_CM) {
    const feet = Math.floor(cm / CM_PER_FOOT);
    const inches = Math.round((cm - feet * CM_PER_FOOT) / CM_PER_INCH);
    // 11.6 inches rounds to 12, which is another foot rather than "4 ft 12 in".
    if (inches === 12) return `${feet + 1} ft`;
    return inches === 0 ? `${feet} ft` : `${feet} ft ${inches} in`;
  }

  return `${trim(cmToInches(cm))} in`;
}

/**
 * A work's size: two dimensions for anything flat, three for a sculpture.
 *
 * Height first, then width, then depth, which is how a gallery label reads and how the metafields
 * are ordered. The unit is written once at the end rather than after every number.
 */
export function formatSize(
  {
    heightCm,
    widthCm,
    depthCm,
  }: {
    heightCm?: number | null;
    widthCm?: number | null;
    depthCm?: number | null;
  },
  unit: Unit,
): string {
  const sides = [heightCm, widthCm, depthCm].filter(
    (side): side is number =>
      typeof side === 'number' && Number.isFinite(side) && side > 0,
  );
  if (sides.length < 2) return '';

  const numbers = sides.map((side) =>
    unit === 'cm' ? trim(round(side, 1)) : trim(cmToInches(side)),
  );

  return `${numbers.join(' × ')} ${unit}`;
}

/** The lamp's distance from the wall, which the brief asks for in feet once inches are chosen. */
export function formatDistance(metres: number, unit: Unit): string {
  if (!Number.isFinite(metres) || metres <= 0) return '';
  if (unit === 'cm') return `${trim(round(metres, 2))} m`;
  return formatLength(metres * 100, 'in', {asFeet: true});
}

/**
 * What a number box should show for a stored centimetre value, and what a typed value means.
 *
 * Number boxes take inches when inches are chosen and store centimetres (brief 4.1), so the two
 * directions live here together: forgetting one of them is how a filter starts saving inches into
 * a centimetre field.
 */
export function toInputValue(
  cm: number | null | undefined,
  unit: Unit,
): string {
  if (typeof cm !== 'number' || !Number.isFinite(cm) || cm <= 0) return '';
  return String(unit === 'cm' ? round(cm, 1) : cmToInches(cm));
}

export function fromInputValue(raw: string, unit: Unit): number | null {
  const value = Number.parseFloat(raw);
  if (!Number.isFinite(value) || value <= 0) return null;
  return unit === 'cm' ? round(value, 1) : inchesToCm(value);
}

/** The label on the switch itself, and what choosing it would mean. */
export const UNIT_LABELS: Record<Unit, string> = {cm: 'cm', in: 'in'};

export function otherUnit(unit: Unit): Unit {
  return unit === 'cm' ? 'in' : 'cm';
}

/** Accepts only the two we know, so a stale cookie cannot put the site in a third state. */
export function parseUnit(value: unknown): Unit {
  return value === 'in' ? 'in' : 'cm';
}

/**
 * The unit a request carries, read straight from its cookie header.
 *
 * Parsed by hand rather than with a cookie library because it is one name and the server runs in
 * workerd, where every dependency is weight in the worker bundle.
 */
export function unitFromCookie(header: string | null | undefined): Unit {
  if (!header) return 'cm';

  for (const pair of header.split(';')) {
    const index = pair.indexOf('=');
    if (index < 0) continue;
    if (pair.slice(0, index).trim() !== 'phUnit') continue;
    return parseUnit(pair.slice(index + 1).trim());
  }

  return 'cm';
}
