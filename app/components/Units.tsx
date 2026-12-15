import {createContext, useCallback, useContext, useMemo, useState} from 'react';
import {
  formatDistance,
  formatLength,
  formatSize,
  otherUnit,
  parseUnit,
  type Unit,
} from '~/lib/measure';

/**
 * The cm | in choice, shared by every measurement on the page.
 *
 * It is read on the server from a cookie and handed to the provider by the root loader, so the
 * first paint is already in the visitor's unit. Deciding it in the browser instead would show
 * centimetres for a moment and then swap them, which on a page of sizes is the kind of flicker
 * people notice and distrust.
 *
 * The cookie is the device's memory. Once customer accounts carry the choice (brief 10) the
 * loader will prefer the customer's and keep writing the cookie for signed-out visits.
 */

export const UNIT_COOKIE = 'phUnit';
/** A year: a preference about inches is not something to ask twice. */
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

interface UnitContextValue {
  unit: Unit;
  setUnit: (unit: Unit) => void;
  toggle: () => void;
  /** A work's size, in the chosen unit. */
  size: (dimensions: {
    heightCm?: number | null;
    widthCm?: number | null;
    depthCm?: number | null;
  }) => string;
  /** One length, with the feet rule applied past 100 cm. */
  length: (cm: number, options?: {asFeet?: boolean}) => string;
  /** The lamp's distance from the wall. */
  distance: (metres: number) => string;
}

const UnitContext = createContext<UnitContextValue | null>(null);

export function UnitProvider({
  initial,
  children,
}: {
  initial: Unit;
  children: React.ReactNode;
}) {
  const [unit, setUnitState] = useState<Unit>(() => parseUnit(initial));

  const setUnit = useCallback((next: Unit) => {
    setUnitState(next);
    if (typeof document !== 'undefined') {
      // SameSite=Lax is enough: nothing here is a credential, and it must survive a normal visit
      // arriving from a search engine.
      document.cookie = `${UNIT_COOKIE}=${next}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax`;
    }
  }, []);

  const value = useMemo<UnitContextValue>(
    () => ({
      unit,
      setUnit,
      toggle: () => setUnit(otherUnit(unit)),
      size: (dimensions) => formatSize(dimensions, unit),
      length: (cm, options) => formatLength(cm, unit, options),
      distance: (metres) => formatDistance(metres, unit),
    }),
    [setUnit, unit],
  );

  return <UnitContext.Provider value={value}>{children}</UnitContext.Provider>;
}

/**
 * Falls back to centimetres rather than throwing when no provider is above it. A size rendered in
 * the wrong unit is a small wrong; a page that will not render at all because a component was
 * reused somewhere new is a large one.
 */
export function useUnit(): UnitContextValue {
  const context = useContext(UnitContext);
  if (context) return context;

  return {
    unit: 'cm',
    setUnit: () => {},
    toggle: () => {},
    size: (dimensions) => formatSize(dimensions, 'cm'),
    length: (cm, options) => formatLength(cm, 'cm', options),
    distance: (metres) => formatDistance(metres, 'cm'),
  };
}

/**
 * The switch itself: two real radio-like buttons rather than one toggle, so a screen reader hears
 * which unit is in use rather than only that something can be switched.
 */
export function UnitSwitch({className}: {className?: string}) {
  const {unit, setUnit} = useUnit();

  return (
    <div
      className={`unitsw${className ? ` ${className}` : ''}`}
      role="group"
      aria-label="Measurements"
    >
      {(['cm', 'in'] as const).map((option) => (
        <button
          key={option}
          type="button"
          className={unit === option ? 'is-on' : undefined}
          aria-pressed={unit === option}
          onClick={() => setUnit(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
