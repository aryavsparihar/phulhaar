import {useCallback, useEffect, useState} from 'react';
import {
  clampDistance,
  colourMatrixValues,
  shadedLampLux,
  LIGHT_FILTERS,
  LIGHT_LABELS,
  type Light,
  lightCaption,
  toneTable,
} from '~/lib/light';

/**
 * Daylight, Evening and Lamp light on a work, with a lamp the visitor can move.
 *
 * The filters are defined once per page in a hidden SVG and referenced by id, because applying
 * the same colour matrix and three tone tables at every element that needs them would mean the
 * browser building the filter chain several times over for one scene.
 *
 * Moving the lamp changes one layer. The scene underneath is already drawn through its filter and
 * is not touched, so dragging the lamp redraws a gradient and a number rather than re-filtering a
 * photograph — which is the difference between it being smooth on a phone and not.
 */

/** The filter definitions. Rendered once, near the top of any page that lights a work. */
export function LightFilterDefs() {
  return (
    <svg className="light-defs" aria-hidden="true" focusable="false">
      <defs>
        {LIGHT_FILTERS.map((filter) => (
          <filter
            key={filter.id}
            id={filter.id}
            // sRGB rather than the SVG default of linearRGB: the model was fitted against what
            // the browser computes in sRGB, and the two differ enough to see.
            colorInterpolationFilters="sRGB"
          >
            <feColorMatrix
              type="matrix"
              values={colourMatrixValues(filter.matrix)}
            />
            <feComponentTransfer>
              <feFuncR type="table" tableValues={toneTable(filter.tone.r)} />
              <feFuncG type="table" tableValues={toneTable(filter.tone.g)} />
              <feFuncB type="table" tableValues={toneTable(filter.tone.b)} />
            </feComponentTransfer>
          </filter>
        ))}
      </defs>
    </svg>
  );
}

export interface LampState {
  /** Where the bulb is, as fractions of the stage. */
  x: number;
  y: number;
  /** How far the lamp stands from the wall, in metres. */
  distance: number;
}

/** Where the lamp stands until it is moved: at the left, clear of the middle of the work. */
export const INITIAL_LAMP: LampState = {x: 0.22, y: 0.24, distance: 0.6};

const LAMP_KEY = 'phLamp';

/** Where this visitor last left the lamp, on this device, or null. */
function rememberedLamp(): LampState | null {
  try {
    const {x, y, distance} = JSON.parse(
      localStorage.getItem(LAMP_KEY) ?? 'null',
    ) as LampState;
    return [x, y].every((at) => at > 0 && at < 1)
      ? {x, y, distance: clampDistance(distance)}
      : null;
  } catch {
    // Nothing kept, storage refused, or something else's value: the lamp starts where it starts.
    return null;
  }
}

export function useLight(initial: Light = 'day') {
  const [light, setLight] = useState<Light>(initial);
  const [lamp, setLamp] = useState<LampState>(INITIAL_LAMP);

  // Read after the first draw, which has to match what the server sent.
  useEffect(() => {
    const kept = rememberedLamp();
    if (kept) setLamp(kept);
  }, []);
  useEffect(() => {
    if (lamp === INITIAL_LAMP) return;
    try {
      localStorage.setItem(LAMP_KEY, JSON.stringify(lamp));
    } catch {
      // A full or refused store only means the lamp starts again on the next work.
    }
  }, [lamp]);

  const setDistance = useCallback((metres: number) => {
    setLamp((current) => ({...current, distance: clampDistance(metres)}));
  }, []);

  return {light, setLight, lamp, setLamp, setDistance};
}

/** The three buttons. A radio group, so a screen reader hears which light is on. */
export function LightButtons({
  light,
  onChange,
}: {
  light: Light;
  onChange: (light: Light) => void;
}) {
  return (
    <div className="lsw" role="group" aria-label="See it in different light">
      {(['day', 'evening', 'lamp'] as const).map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={light === option}
          onClick={() => onChange(option)}
        >
          <LightIcon light={option} />
          {LIGHT_LABELS[option]}
        </button>
      ))}
    </div>
  );
}

const LIGHT_PATHS: Record<Light, string[]> = {
  day: [
    'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z',
    'M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8',
  ],
  evening: [
    'M5 16a7 7 0 0 1 14 0',
    'M2.5 19.5h19M12 5v2.5M4.6 9.1l1.7 1.2M19.4 9.1l-1.7 1.2',
  ],
  lamp: [
    'M12 3c1.8 2.2 2.4 3.9 1.6 5.4-.5 1-1.1 1.4-1.6 1.4s-1.1-.4-1.6-1.4C9.6 6.9 10.2 5.2 12 3z',
    'M3.5 13.5c1.5 3.6 4.7 5.5 8.5 5.5s7-1.9 8.5-5.5H3.5z',
    'M9 21h6',
  ],
};

function LightIcon({light}: {light: Light}) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {LIGHT_PATHS[light].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

/** The line under the stage. It always says the light is simulated. */
export function LightCaption({
  light,
  lamp,
  stageAspect,
}: {
  light: Light;
  lamp: LampState;
  stageAspect: number;
}) {
  const lux =
    light === 'lamp'
      ? shadedLampLux({
          x: 0.5,
          y: 0.5,
          lampX: lamp.x,
          lampY: lamp.y,
          distanceM: lamp.distance,
          stageAspect,
        })
      : undefined;

  return (
    <p className="light-caption" aria-live="polite">
      {lightCaption(light, lux)}
    </p>
  );
}
