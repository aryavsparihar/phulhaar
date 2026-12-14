import {useEffect, useMemo, useRef, useState} from 'react';
import {
  BLOOM_STEP_MS,
  cardSide,
  flowerColour,
  MAP_CREDIT,
  MAP_HEIGHT,
  MAP_WIDTH,
  placeOnMap,
  type Tradition,
} from '~/lib/map';

/**
 * The map of India, with a flower at every tradition's home town.
 *
 * The drawing itself — the outline as a gold thread, the states in running stitch, the rivers,
 * the hills, the cities — is a single SVG served from `public/map/india.svg`. It is 125 kB, which
 * is why it is an `<img>` fetched when the map opens rather than markup inlined into every page
 * that merely *could* open one. The flowers are drawn over it in HTML, placed by the same
 * projection the drawing was made with, so a tradition added in the admin appears in the right
 * place without anything being regenerated.
 *
 * The opening is a sequence — the land settles, then the flowers bloom one after another over
 * about five seconds — and it plays once per visit. After that, opening the map is instant:
 * waiting five seconds for an animation you have already seen is not charm, it is a toll. Anyone
 * who has asked their device for less motion skips it entirely and the map simply appears.
 */

export interface MapTradition extends Tradition {
  /** The handle a filter uses, and what `picked` holds. */
  handle: string;
  /** How many works come from here. Zero draws the flower faded. */
  works: number;
}

interface IndiaMapProps {
  traditions: MapTradition[];
  picked: string[];
  onPick: (handle: string) => void;
  /** Shown once per visit; afterwards the map appears at once. */
  animate?: boolean;
}

export function IndiaMap({
  traditions,
  picked,
  onPick,
  animate = true,
}: IndiaMapProps) {
  const [open, setOpen] = useState<string | null>(null);
  const [bloomed, setBloomed] = useState(!animate);
  const figureRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bloomed) return;
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (reduced) {
      setBloomed(true);
      return;
    }
    const timer = setTimeout(
      () => setBloomed(true),
      1200 + traditions.length * BLOOM_STEP_MS,
    );
    return () => clearTimeout(timer);
  }, [bloomed, traditions.length]);

  const placed = useMemo(
    () =>
      traditions.map((tradition, index) => {
        const point = placeOnMap(tradition.lat, tradition.lon);
        return {
          ...tradition,
          point,
          colour: flowerColour(index, tradition.colour),
          side: cardSide(point.left, point.top),
          delay: index * BLOOM_STEP_MS,
        };
      }),
    [traditions],
  );

  /**
   * The garland between the chosen places, strung west to east.
   *
   * Sorting by longitude rather than by the order they were picked means the thread never doubles
   * back on itself: it reads as one garland laid across the country, which is the whole idea.
   */
  const garland = useMemo(() => {
    const chosen = placed
      .filter((tradition) => picked.includes(tradition.handle))
      .sort((a, b) => a.lon - b.lon);
    if (chosen.length < 2) return null;
    return {
      points: chosen.map((tradition) => tradition.point),
      path: chosen
        .map(
          (tradition, index) =>
            `${index === 0 ? 'M' : 'L'}${tradition.point.x.toFixed(1)} ${tradition.point.y.toFixed(1)}`,
        )
        .join(''),
    };
  }, [picked, placed]);

  return (
    <div className="map" ref={figureRef}>
      <div
        className={`map-figure${bloomed ? ' is-bloomed' : ''}`}
        style={{aspectRatio: `${MAP_WIDTH} / ${MAP_HEIGHT}`}}
      >
        <img
          className="map-land"
          src="/map/india.svg"
          alt="A drawn map of India"
          width={MAP_WIDTH}
          height={MAP_HEIGHT}
        />

        {garland ? (
          <svg
            className="map-garland"
            viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
            aria-hidden="true"
          >
            <path
              d={garland.path}
              fill="none"
              stroke="var(--gold)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {garland.points.map((point) => (
              <circle
                key={`${point.x}-${point.y}`}
                cx={point.x}
                cy={point.y}
                r="7"
                fill="var(--marigold)"
                stroke="var(--gold-deep)"
                strokeWidth="1.5"
              />
            ))}
          </svg>
        ) : null}

        <ul className="map-flowers">
          {placed.map((tradition) => {
            const isPicked = picked.includes(tradition.handle);
            const isOpen = open === tradition.handle;

            return (
              <li
                key={tradition.handle}
                className="map-pin"
                style={{
                  left: `${tradition.point.left}%`,
                  top: `${tradition.point.top}%`,
                  // The bloom steps along the list so the flowers open one after another.
                  ['--bloom-delay' as string]: `${tradition.delay}ms`,
                }}
              >
                <button
                  type="button"
                  className={`map-flower${isPicked ? ' is-picked' : ''}${
                    tradition.works === 0 ? ' is-empty' : ''
                  }`}
                  style={{['--flower' as string]: tradition.colour}}
                  aria-pressed={isPicked}
                  aria-label={`${tradition.name}, ${tradition.where}, ${
                    tradition.works === 1
                      ? '1 work'
                      : `${tradition.works} works`
                  }`}
                  onClick={() => onPick(tradition.handle)}
                  onPointerEnter={() => setOpen(tradition.handle)}
                  onPointerLeave={() =>
                    setOpen((current) =>
                      current === tradition.handle ? null : current,
                    )
                  }
                  onFocus={() => setOpen(tradition.handle)}
                  onBlur={() =>
                    setOpen((current) =>
                      current === tradition.handle ? null : current,
                    )
                  }
                >
                  <Flower />
                </button>

                {isOpen ? (
                  <div className={`map-card ${tradition.side}`} role="tooltip">
                    <strong>{tradition.name}</strong>
                    <span className="map-card-where">{tradition.where}</span>
                    <span className="map-card-line">{tradition.line}</span>
                    <span className="map-card-count">
                      {tradition.works === 0
                        ? 'No works from here just now'
                        : tradition.works === 1
                          ? '1 work from here'
                          : `${tradition.works} works from here`}
                    </span>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>

      <p className="map-credit">{MAP_CREDIT}</p>
    </div>
  );
}

/** A small six-petal flower, drawn once and tinted by its tradition's colour. */
function Flower() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <ellipse
          key={angle}
          cx="12"
          cy="7"
          rx="3.1"
          ry="4.6"
          fill="var(--flower)"
          transform={`rotate(${angle} 12 12)`}
        />
      ))}
      <circle cx="12" cy="12" r="3" fill="var(--gold-pale)" />
      <circle
        cx="12"
        cy="12"
        r="3"
        fill="none"
        stroke="var(--gold-deep)"
        strokeWidth="0.8"
      />
    </svg>
  );
}
