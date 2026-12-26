/**
 * The three lights on a work page, and the lamp the visitor can move.
 *
 * Each light is a real light source, and the page shows how the work would look to someone
 * standing in that room — not a sepia wash. The numbers come from the gallery's light model and
 * are generated into `light-data.ts`; this module is what turns them into something a browser can
 * apply, plus the one piece of physics that has to run live, because it changes as the lamp moves.
 *
 * The caption on the stage says the light is simulated, and it should stay: the photograph stands
 * in for the paint's own spectrum, and the visitor's screen changes what they see regardless.
 */

import {
  EVENING_MATRIX,
  EVENING_STOPS,
  EVENING_TONE,
  LAMP,
  LAMP_MATRIX,
  LAMP_TONE,
  LIGHT_INFO,
} from '~/lib/light-data';

export type Light = 'day' | 'evening' | 'lamp';

export const LIGHT_LABELS: Record<Light, string> = {
  day: 'Daylight',
  evening: 'Evening',
  lamp: 'Lamp light',
};

/** The SVG filter each light is drawn through. Daylight is the photograph as it is. */
export const LIGHT_FILTER_ID: Record<Light, string | null> = {
  day: null,
  evening: 'phulhaar-evening',
  lamp: 'phulhaar-lamp',
};

export interface LightFilter {
  id: string;
  matrix: readonly number[];
  tone: {r: readonly number[]; g: readonly number[]; b: readonly number[]};
}

export const LIGHT_FILTERS: LightFilter[] = [
  {
    id: 'phulhaar-evening',
    matrix: EVENING_MATRIX,
    tone: EVENING_TONE,
  },
  {
    id: 'phulhaar-lamp',
    matrix: LAMP_MATRIX,
    tone: LAMP_TONE,
  },
];

/**
 * An SVG feColorMatrix wants twenty numbers: four rows of five. The model fits only the twelve
 * that touch colour, because the alpha row never changes — a light does not make a painting
 * transparent — so it is written out here rather than carried through the fit.
 */
export function colourMatrixValues(matrix: readonly number[]): string {
  // The model writes the nine colour terms first and the three offsets after them. Reading an
  // offset from the end of each row instead turns warm evening light purple.
  const [r1, r2, r3, g1, g2, g3, b1, b2, b3, ro, go, bo] = matrix;
  return [
    r1,
    r2,
    r3,
    0,
    ro,
    g1,
    g2,
    g3,
    0,
    go,
    b1,
    b2,
    b3,
    0,
    bo,
    0,
    0,
    0,
    1,
    0,
  ].join(' ');
}

/** feFuncR/G/B take their table as a space-separated list. */
export function toneTable(values: readonly number[]): string {
  return values.join(' ');
}

/**
 * How bright the wall is, in lux, at a point, with the lamp standing where it stands.
 *
 * This is the one piece that has to run live: everything else about a light is fixed and can be
 * baked into a filter, but moving the lamp changes the pool of light, the shadow and the figure
 * under the stage. It is the inverse-square law with the cosine already folded in — the `d` on
 * top is the cosine of the angle the light meets the wall at — plus the light bounced round a
 * room with light walls, which is why a far corner is dim rather than black.
 *
 * Positions are fractions of the stage, which is how the lamp is actually placed in CSS; the
 * stage is `stageHeightM` metres of wall tall, and that sets the real scale.
 */
export function lampLux({
  x,
  y,
  lampX = LAMP.defaultX,
  lampY = LAMP.defaultY,
  distanceM = LAMP.defaultDistance,
  stageAspect,
}: {
  /** The point being lit, as fractions of the stage. */
  x: number;
  y: number;
  /** Where the lamp's bulb is, as fractions of the stage. */
  lampX?: number;
  lampY?: number;
  /** How far the lamp stands from the wall, in metres. */
  distanceM?: number;
  /** The stage's width divided by its height, so fractions become metres correctly. */
  stageAspect: number;
}): number {
  const heightM = LAMP.stageHeightM;
  const widthM = stageAspect * heightM;

  const dx = (x - lampX) * widthM;
  const dy = (y - lampY) * heightM;
  const rho2 = dx * dx + dy * dy;
  const d = clampDistance(distanceM);

  return (LAMP.intensity * d) / (d * d + rho2) ** 1.5 + LAMP.indirect;
}

/** The lamp slider's range. A lamp inside the wall or across the room is not a lamp. */
export function clampDistance(metres: number): number {
  if (!Number.isFinite(metres)) return LAMP.defaultDistance;
  return Math.min(LAMP.maxDistance, Math.max(LAMP.minDistance, metres));
}

/**
 * The same brightness as a multiplier against the brightest the lamp can be, which is what the
 * falloff layer over the lit scene is drawn with. Capped at 1 so the pool never blows out.
 */
export function lampFalloff(args: Parameters<typeof lampLux>[0]): number {
  return Math.min(1, lampLux(args) / LAMP.reference);
}

/** A level of light as the grey the scene is multiplied by, gamma-encoded as the model fits it. */
export function lightGrey(lux: number): number {
  return Math.round(255 * Math.min(1, lux / LAMP.reference) ** (1 / 2.2));
}

/** How the silk shade lets light out: freely at its two openings, and dimly through the silk. */
const SHADE = {
  /** Half-angles of the top and bottom openings, in radians. */
  top: (26 * Math.PI) / 180,
  bottom: (64 * Math.PI) / 180,
  soft: (4.5 * Math.PI) / 180,
  through: 0.38,
  /** The silk warms what comes through it. */
  tint: [1, 0.93, 0.85] as const,
};

/**
 * How open the shade is towards a point on the wall, 0 to 1. `dx` and `dy` are metres from the
 * bulb, `dy` upwards, and the wall is `distanceM` behind it. This is what makes the bright arcs
 * above and below a standard lamp.
 */
export function shadeOpening(dx: number, dy: number, distanceM: number) {
  const angle = Math.atan2(Math.hypot(dx, distanceM), dy);
  const smooth = (x: number) => {
    const t = Math.max(0, Math.min(1, x));
    return t * t * (3 - 2 * t);
  };
  return Math.max(
    smooth((SHADE.top - angle) / (2 * SHADE.soft) + 0.5),
    smooth((SHADE.bottom - (Math.PI - angle)) / (2 * SHADE.soft) + 0.5),
  );
}

interface LampAt {
  x: number;
  y: number;
  lampX: number;
  lampY: number;
  distanceM: number;
  stageAspect: number;
}

function throughShade(at: LampAt) {
  return {
    direct: lampLux(at) - LAMP.indirect,
    open: shadeOpening(
      (at.x - at.lampX) * at.stageAspect * LAMP.stageHeightM,
      (at.lampY - at.y) * LAMP.stageHeightM,
      at.distanceM,
    ),
  };
}

/** What actually reaches a point with the shade on, in lux: the figure under the stage. */
export function shadedLampLux(at: LampAt): number {
  const {direct, open} = throughShade(at);
  return direct * (open + (1 - open) * SHADE.through) + LAMP.indirect;
}

/** The lamp's light on one point of the stage, as the red, green and blue to multiply by. */
export function lampColourAt({
  x,
  y,
  lampX,
  lampY,
  distanceM,
  stageAspect,
}: LampAt): [number, number, number] {
  const {direct, open} = throughShade({
    x,
    y,
    lampX,
    lampY,
    distanceM,
    stageAspect,
  });
  const [r, g, b] = SHADE.tint.map((tint) =>
    lightGrey(
      direct * (open + (1 - open) * SHADE.through * tint) + LAMP.indirect,
    ),
  );
  return [r, g, b];
}

/**
 * The evening falloff across the wall, as CSS gradient stops.
 *
 * The window is on the right, so the gradient runs right to left. Each stop is a grey the scene
 * is multiplied by, and stands a tenth of the stage's height further out than the one before.
 */
export function eveningGradient(): string {
  const stops = EVENING_STOPS.map(
    ([heights, grey]) =>
      `rgb(${grey} ${grey} ${grey}) calc(var(--sh) * ${heights.toFixed(1)})`,
  );
  return `linear-gradient(to left, ${stops.join(', ')})`;
}

/** What to say under the stage about the light in use. */
export function lightCaption(light: Light, lux?: number): string {
  if (light === 'day') return 'Daylight, as photographed.';
  const simulated = 'Simulated, so real rooms and screens will vary.';
  if (light === 'evening') {
    return `Low evening sun near 3200 K through a window on the right, about ${Math.round(LIGHT_INFO.eve.lux_centre)} lux on the work. ${simulated}`;
  }
  const level = lux ?? LIGHT_INFO.lamp.lux_centre;
  return `A Victorian standard lamp with a silk shade, ${LIGHT_INFO.lamp.cct} K and 1100 lumens, about ${Math.max(5, Math.round(level / 5) * 5)} lux on the work. ${simulated}`;
}

export {LAMP, LIGHT_INFO};
