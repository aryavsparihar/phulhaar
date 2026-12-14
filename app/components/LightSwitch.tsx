import {useCallback, useState} from 'react';
import {useUnit} from '~/components/Units';
import {
  clampDistance,
  colourMatrixValues,
  LAMP,
  lampLux,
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

export const INITIAL_LAMP: LampState = {
  x: LAMP.defaultX,
  y: LAMP.defaultY,
  distance: LAMP.defaultDistance,
};

export function useLight(initial: Light = 'day') {
  const [light, setLight] = useState<Light>(initial);
  const [lamp, setLamp] = useState<LampState>(INITIAL_LAMP);

  const nudge = useCallback((dx: number, dy: number) => {
    setLamp((current) => ({
      ...current,
      // Kept inside the stage: a lamp half off the wall is not a lamp.
      x: Math.min(0.96, Math.max(0.04, current.x + dx)),
      y: Math.min(0.96, Math.max(0.2, current.y + dy)),
    }));
  }, []);

  const setDistance = useCallback((metres: number) => {
    setLamp((current) => ({...current, distance: clampDistance(metres)}));
  }, []);

  return {light, setLight, lamp, setLamp, nudge, setDistance};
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
    <div className="lightsw" role="group" aria-label="Light">
      {(['day', 'evening', 'lamp'] as const).map((option) => (
        <button
          key={option}
          type="button"
          className={light === option ? 'is-on' : undefined}
          aria-pressed={light === option}
          onClick={() => onChange(option)}
        >
          {LIGHT_LABELS[option]}
        </button>
      ))}
    </div>
  );
}

/**
 * The lamp itself, and the slider that sets how far from the wall it stands.
 *
 * It can be dragged, and it can be focused and moved with the arrow keys — Shift for bigger
 * steps. The keyboard is not an afterthought here: the lamp is how the page answers "what will
 * this look like in my room at night", and that question is not only asked by people using a
 * mouse.
 */
export function Lamp({
  lamp,
  onNudge,
  onDistance,
  stageAspect,
}: {
  lamp: LampState;
  onNudge: (dx: number, dy: number) => void;
  onDistance: (metres: number) => void;
  stageAspect: number;
}) {
  const {distance} = useUnit();

  const lux = lampLux({
    x: 0.5,
    y: 0.5,
    lampX: lamp.x,
    lampY: lamp.y,
    distanceM: lamp.distance,
    stageAspect,
  });

  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = event.shiftKey ? 0.06 : 0.015;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    onNudge(move[0], move[1]);
  };

  return (
    <>
      <button
        type="button"
        className="lamp"
        style={{left: `${lamp.x * 100}%`, top: `${lamp.y * 100}%`}}
        onKeyDown={onKeyDown}
        aria-label={`The lamp. Move it with the arrow keys. ${Math.round(lux)} lux at the centre of the work.`}
      >
        <img src="/art/lamp.svg" alt="" />
      </button>

      <div className="lamp-controls">
        <label htmlFor="lamp-distance">Lamp distance from the wall</label>
        <input
          id="lamp-distance"
          type="range"
          min={LAMP.minDistance}
          max={LAMP.maxDistance}
          step={0.05}
          value={lamp.distance}
          onChange={(event) => onDistance(Number(event.target.value))}
        />
        <output htmlFor="lamp-distance">{distance(lamp.distance)}</output>
      </div>
    </>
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
      ? lampLux({
          x: 0.5,
          y: 0.5,
          lampX: lamp.x,
          lampY: lamp.y,
          distanceM: lamp.distance,
          stageAspect,
        })
      : undefined;

  return <p className="light-caption">{lightCaption(light, lux)}</p>;
}
