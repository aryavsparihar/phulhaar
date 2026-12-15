import {useCallback, useEffect, useRef, useState} from 'react';
import {Link} from 'react-router';
import {
  addRecent,
  parseRecent,
  RECENT_KEY,
  roomLayout,
  type RecentWork,
} from '~/lib/artwork-page';
import {
  LightButtons,
  LightCaption,
  LightFilterDefs,
  useLight,
} from '~/components/LightSwitch';
import {LAMP, LIGHT_FILTER_ID} from '~/lib/light';

export interface ViewerImage {
  id?: string | null;
  url: string;
  altText?: string | null;
  width?: number | null;
  height?: number | null;
}

/**
 * Ask Shopify's CDN for a larger copy of an image.
 *
 * Without this, zooming scales the pixels already on the page: the brushwork the zoom exists to
 * show just becomes a bigger blur. The CDN resizes on request, so the close-up asks for a width
 * that still has detail in it at 2.5x.
 *
 * Anything not served by the CDN is left exactly as it is, since another host will not
 * understand the parameter and may well choke on it.
 */
export function atWidth(url: string, width: number): string {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    // A URL we cannot parse is one we should not rewrite.
    return url;
  }

  // The host, not a substring of the whole address: "notcdn.shopify.com.evil.test" contains the
  // CDN's name and is not the CDN.
  const host = parsed.hostname.toLowerCase();
  if (host !== 'cdn.shopify.com' && !host.endsWith('.cdn.shopify.com')) {
    return url;
  }

  parsed.searchParams.set('width', String(width));
  return parsed.toString();
}

/** How much the close-up magnifies, and how wide a source it needs to stay sharp. */
const ZOOM = 2.5;
const ZOOM_WIDTH = 2400;

/**
 * Where the close-up's focal point moves to when the pointer is dragged.
 *
 * With the origin at o% and a scale of s, shifting the origin by d% moves what you see by
 * d% * (s - 1) of the image's size, so the pixels dragged are divided by that to get the change
 * in origin. Dragging right has to show what was to the left, which means the origin goes left
 * -- hence the subtraction, and it is the easiest part of this to get backwards.
 *
 * Clamped to 0-100, because an origin outside that shows the empty space beside the picture
 * rather than more of it.
 */
export function panOrigin(
  at: {x: number; y: number},
  dx: number,
  dy: number,
  box: {width: number; height: number},
  zoom: number = ZOOM,
): {x: number; y: number} {
  const shift = (origin: number, pixels: number, size: number) => {
    const span = size * (zoom - 1);
    // A zoom of 1 magnifies nothing and there is nowhere to pan to; dividing by that span
    // would put an Infinity, and then a NaN, into a style attribute.
    if (span <= 0) return origin;
    return Math.min(100, Math.max(0, origin - (pixels / span) * 100));
  };

  return {x: shift(at.x, dx, box.width), y: shift(at.y, dy, box.height)};
}

/** A modal <dialog> that opens with showModal and reports when the visitor closes it. */
function useDialog(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    // Escape and the close button both end here, so React's state never disagrees with the page.
    const handle = () => onClose();
    dialog.addEventListener('close', handle);
    return () => dialog.removeEventListener('close', handle);
  }, [onClose]);
  return ref;
}

/**
 * Full-screen images.
 *
 * Click to zoom in where you clicked, then drag to move around the close-up -- which is the
 * point of it: a zoom you cannot move is a zoom that shows you one corner of the brushwork and
 * makes you zoom out and click again to see the next.
 *
 * Arrow keys change the image when it is not zoomed and pan when it is, because once somebody
 * is inside a close-up, moving to the next picture is not what an arrow key should do.
 */
export function Lightbox({
  images,
  index,
  title,
  onIndex,
  onClose,
}: {
  images: ViewerImage[];
  /** The image shown, or null when closed. */
  index: number | null;
  title: string;
  onIndex: (index: number) => void;
  onClose: () => void;
}) {
  const open = index !== null;
  const ref = useDialog(open, onClose);
  // The focal point of the close-up, in per cent of the image, or null when not zoomed.
  const [zoom, setZoom] = useState<{x: number; y: number} | null>(null);
  const drag = useRef<{x: number; y: number; moved: boolean} | null>(null);
  const stage = useRef<HTMLButtonElement>(null);
  const count = images.length;
  const current = index ?? 0;
  const image = images[current];

  const go = useCallback(
    (step: number) => {
      if (count < 2) return;
      setZoom(null);
      onIndex((current + step + count) % count);
    },
    [count, current, onIndex],
  );

  useEffect(() => setZoom(null), [index]);

  /**
   * Move the close-up by a number of pixels.
   *
   * With the origin at o%% and a scale of s, shifting the origin by d%% moves what you see by
   * d%% * (s - 1) of the image's width, so the pixels asked for are divided by that to get the
   * change in origin. Clamped to the edges, because an origin outside 0-100 shows the empty
   * space beside the picture.
   */
  /**
   * Move the close-up by a number of pixels. The arithmetic lives in panOrigin, where it can be
   * tested without a pointer -- which matters here, because mock.shop has no works, so there is
   * no product page to drag this on locally.
   */
  const pan = useCallback((dx: number, dy: number) => {
    const box = stage.current?.getBoundingClientRect();
    if (!box) return;
    setZoom((at) => (at ? panOrigin(at, dx, dy, box) : at));
  }, []);

  return (
    <dialog
      ref={ref}
      className="lightbox"
      aria-label={`${title}, image ${current + 1} of ${count}`}
      onKeyDown={(event) => {
        // While zoomed the arrows move around the close-up; the next picture is not what
        // somebody inside a close-up is asking for.
        if (zoom) {
          const step = 60;
          if (event.key === 'ArrowRight') pan(-step, 0);
          if (event.key === 'ArrowLeft') pan(step, 0);
          if (event.key === 'ArrowUp') pan(0, step);
          if (event.key === 'ArrowDown') pan(0, -step);
          if (event.key.startsWith('Arrow')) event.preventDefault();
          return;
        }
        if (event.key === 'ArrowRight') go(1);
        if (event.key === 'ArrowLeft') go(-1);
      }}
    >
      {open && image ? (
        <>
          <div className="lightbox-bar">
            <span className="muted">
              {count > 1 ? `${current + 1} / ${count}` : null}
            </span>
            <span className="lightbox-hint muted">
              {zoom
                ? 'Drag to move around · click to zoom out'
                : 'Click the image for a close-up'}
            </span>
            <button
              type="button"
              className="lightbox-close"
              onClick={() => onClose()}
              aria-label="Close"
            >
              ×
            </button>
          </div>
          <div className={`lightbox-stage${zoom ? ' is-zoomed' : ''}`}>
            <button
              ref={stage}
              type="button"
              className="lightbox-image"
              aria-label={zoom ? 'Zoom out' : 'Zoom in'}
              onPointerDown={(event) => {
                if (!zoom) return;
                drag.current = {
                  x: event.clientX,
                  y: event.clientY,
                  moved: false,
                };
                event.currentTarget.setPointerCapture(event.pointerId);
              }}
              onPointerMove={(event) => {
                const from = drag.current;
                if (!from) return;
                const dx = event.clientX - from.x;
                const dy = event.clientY - from.y;
                // A few pixels of wobble is a click, not a drag. Without this, zooming out
                // becomes unreliable on a trackpad and impossible on a touch screen.
                if (!from.moved && Math.hypot(dx, dy) < 4) return;
                from.moved = true;
                from.x = event.clientX;
                from.y = event.clientY;
                pan(dx, dy);
              }}
              onPointerUp={(event) => {
                const moved = drag.current?.moved ?? false;
                drag.current = null;
                event.currentTarget.releasePointerCapture(event.pointerId);
                // Only a click that did not drag means "zoom out".
                if (zoom && !moved) setZoom(null);
              }}
              onClick={(event) => {
                // Zooming out is handled on pointer up, where a drag can be told from a click.
                if (zoom) return;
                const box = event.currentTarget.getBoundingClientRect();
                setZoom({
                  x: ((event.clientX - box.left) / box.width) * 100,
                  y: ((event.clientY - box.top) / box.height) * 100,
                });
              }}
            >
              <img
                /*
                 * A larger source while zoomed. Scaling the copy that fits the screen would
                 * magnify its pixels and show a bigger blur, which is the opposite of what a
                 * close-up on brushwork is for.
                 */
                src={zoom ? atWidth(image.url, ZOOM_WIDTH) : image.url}
                alt={image.altText || title}
                width={image.width ?? undefined}
                height={image.height ?? undefined}
                draggable={false}
                style={
                  zoom
                    ? {
                        transform: `scale(${ZOOM})`,
                        transformOrigin: `${zoom.x}% ${zoom.y}%`,
                      }
                    : undefined
                }
              />
            </button>
            {count > 1 ? (
              <>
                <button
                  type="button"
                  className="lightbox-nav lightbox-prev"
                  onClick={() => go(-1)}
                  aria-label="Previous image"
                >
                  ‹
                </button>
                <button
                  type="button"
                  className="lightbox-nav lightbox-next"
                  onClick={() => go(1)}
                  aria-label="Next image"
                >
                  ›
                </button>
              </>
            ) : null}
          </div>
        </>
      ) : null}
    </dialog>
  );
}

/** The work at its true size on a gallery wall, with a bench and a person for scale. */
export function RoomView({
  open,
  onClose,
  image,
  title,
  heightCm,
  widthCm,
}: {
  open: boolean;
  onClose: () => void;
  image: ViewerImage | null;
  title: string;
  heightCm: number;
  widthCm: number;
}) {
  const ref = useDialog(open, onClose);
  const room = roomLayout(heightCm, widthCm);
  const {wall, art, bench, person} = room;
  const floor = wall.height;
  const label = (cm: number) => `${Math.round(cm * 10) / 10} cm`;
  const headR = 11;
  const px = person.x;
  const top = floor - person.height;

  const {light, setLight, lamp, nudge, setDistance} = useLight();
  const stageAspect = wall.width / wall.height;
  const filter = LIGHT_FILTER_ID[light];

  // The lamp is drawn at the wall's real scale: a 34 cm shade, and the artwork's units are
  // centimetres, so the whole lamp is as tall here as it would be in the room.
  const lampShadeCm = 34;
  const lampHeightCm = lampShadeCm * (498.47 / 100.39);
  const lampX = lamp.x * wall.width;
  const lampY = lamp.y * wall.height;

  return (
    <dialog ref={ref} className="room-dialog" aria-labelledby="room-title">
      {open ? (
        <>
          <div className="lightbox-bar">
            <h2 id="room-title" className="room-title">
              View in a room
            </h2>
            <LightButtons light={light} onChange={setLight} />
            <button
              type="button"
              className="lightbox-close"
              onClick={() => onClose()}
              aria-label="Close"
            >
              ×
            </button>
          </div>
          <LightFilterDefs />
          <svg
            className="room"
            /*
              The whole scene is lit, not just the work: a light that changed the painting but
              left the wall behind it in daylight would look like a cut-out.
            */
            style={filter ? {filter: `url(#${filter})`} : undefined}
            viewBox={`-6 -6 ${wall.width + 12} ${wall.height + 26}`}
            role="img"
            aria-label={`${title}, ${label(heightCm)} high and ${label(widthCm)} wide, on a ${wall.width / 100} m wall beside a 1.7 m figure`}
          >
            <rect
              x="0"
              y="0"
              width={wall.width}
              height={wall.height}
              fill="#FBF4E5"
            />
            <rect
              x="0"
              y={floor - 6}
              width={wall.width}
              height="6"
              fill="#EDE3CF"
            />
            <line
              x1="0"
              y1={floor}
              x2={wall.width}
              y2={floor}
              stroke="#C9B99A"
              strokeWidth="0.8"
            />

            {/* The work, with a soft shadow as if hung a little off the wall. */}
            <rect
              x={art.x + 1.2}
              y={art.y + 1.8}
              width={art.width}
              height={art.height}
              fill="rgba(40,30,20,0.18)"
            />
            {image ? (
              <image
                href={image.url}
                x={art.x}
                y={art.y}
                width={art.width}
                height={art.height}
                preserveAspectRatio="xMidYMid slice"
              />
            ) : (
              <rect
                x={art.x}
                y={art.y}
                width={art.width}
                height={art.height}
                fill="#d8cbb0"
              />
            )}
            <rect
              x={art.x}
              y={art.y}
              width={art.width}
              height={art.height}
              fill="none"
              stroke="rgba(0,0,0,0.25)"
              strokeWidth="0.4"
            />

            {/* Dimension callouts. */}
            <g className="room-dim">
              <line
                x1={art.x}
                y1={art.y - 7}
                x2={art.x + art.width}
                y2={art.y - 7}
              />
              <line x1={art.x} y1={art.y - 10} x2={art.x} y2={art.y - 4} />
              <line
                x1={art.x + art.width}
                y1={art.y - 10}
                x2={art.x + art.width}
                y2={art.y - 4}
              />
              <text
                x={art.x + art.width / 2}
                y={art.y - 10}
                textAnchor="middle"
              >
                {label(widthCm)}
              </text>
              <line
                x1={art.x + art.width + 7}
                y1={art.y}
                x2={art.x + art.width + 7}
                y2={art.y + art.height}
              />
              <line
                x1={art.x + art.width + 4}
                y1={art.y}
                x2={art.x + art.width + 10}
                y2={art.y}
              />
              <line
                x1={art.x + art.width + 4}
                y1={art.y + art.height}
                x2={art.x + art.width + 10}
                y2={art.y + art.height}
              />
              <text
                x={art.x + art.width + 12}
                y={art.y + art.height / 2}
                dominantBaseline="middle"
              >
                {label(heightCm)}
              </text>
            </g>

            {/* A gallery bench. */}
            <g fill="#8B6F4E">
              <rect
                x={bench.x}
                y={bench.y}
                width={bench.width}
                height="5"
                rx="1"
              />
              <rect
                x={bench.x + 6}
                y={bench.y + 5}
                width="4"
                height={bench.height - 5}
              />
              <rect
                x={bench.x + bench.width - 10}
                y={bench.y + 5}
                width="4"
                height={bench.height - 5}
              />
            </g>

            {/* A 1.7 m figure. */}
            <g fill="#B9AC95">
              <circle cx={px} cy={top + headR} r={headR} />
              <path
                d={`M${px - 19} ${top + 2 * headR + 6}
                    Q${px} ${top + 2 * headR - 2} ${px + 19} ${top + 2 * headR + 6}
                    L${px + 15} ${top + 95}
                    L${px + 10} ${floor}
                    L${px + 2} ${floor}
                    L${px} ${top + 100}
                    L${px - 2} ${floor}
                    L${px - 10} ${floor}
                    L${px - 15} ${top + 95} Z`}
              />
            </g>
            <text
              className="room-note"
              x={px}
              y={floor + 14}
              textAnchor="middle"
            >
              1.7 m
            </text>
            <text
              className="room-note"
              x={wall.width}
              y={floor + 14}
              textAnchor="end"
            >
              Wall {wall.width / 100} × {wall.height / 100} m, drawn to scale
            </text>

            {/*
              The falloff is a multiply layer over the already-filtered scene, so moving the lamp
              redraws this one rectangle rather than re-filtering the photograph underneath.
            */}
            {light === 'lamp' ? (
              <>
                <radialGradient
                  id="room-lamp-pool"
                  gradientUnits="userSpaceOnUse"
                  cx={lampX}
                  cy={lampY}
                  r={
                    wall.width *
                    (0.5 + (LAMP.maxDistance - lamp.distance) * 0.3)
                  }
                >
                  <stop offset="0" stopColor="#fff" stopOpacity="0" />
                  <stop offset="0.55" stopColor="#2a1c0e" stopOpacity="0.28" />
                  <stop offset="1" stopColor="#140d05" stopOpacity="0.62" />
                </radialGradient>
                <rect
                  x="0"
                  y="0"
                  width={wall.width}
                  height={floor}
                  fill="url(#room-lamp-pool)"
                  pointerEvents="none"
                />
                <g
                  className="room-lamp"
                  role="button"
                  tabIndex={0}
                  aria-label={`The lamp, ${Math.round(lamp.distance * 100)} centimetres from the wall. Move it with the arrow keys.`}
                  onKeyDown={(event) => {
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
                    nudge(move[0], move[1]);
                  }}
                >
                  <image
                    href="/art/lamp.svg"
                    x={lampX - lampShadeCm / 2}
                    /* The column always reaches the floor, whatever height the wall is. */
                    y={floor - lampHeightCm}
                    width={lampShadeCm}
                    height={lampHeightCm}
                  />
                </g>
              </>
            ) : null}

            {light === 'evening' ? (
              <>
                <linearGradient id="room-evening" x1="1" y1="0" x2="0" y2="0">
                  <stop offset="0" stopColor="#1a1206" stopOpacity="0" />
                  <stop offset="1" stopColor="#1a1206" stopOpacity="0.4" />
                </linearGradient>
                <rect
                  x="0"
                  y="0"
                  width={wall.width}
                  height={floor}
                  fill="url(#room-evening)"
                  pointerEvents="none"
                />
              </>
            ) : null}
          </svg>

          {light === 'lamp' ? (
            <div className="lamp-controls">
              <label htmlFor="room-lamp-distance">
                Lamp distance from the wall
              </label>
              <input
                id="room-lamp-distance"
                type="range"
                min={LAMP.minDistance}
                max={LAMP.maxDistance}
                step={0.05}
                value={lamp.distance}
                onChange={(event) => setDistance(Number(event.target.value))}
              />
            </div>
          ) : null}

          <LightCaption light={light} lamp={lamp} stageAspect={stageAspect} />
        </>
      ) : null}
    </dialog>
  );
}

/** The system share sheet where there is one; otherwise the link is copied. */
export function ShareButton({title, url}: {title: string; url: string}) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  useEffect(() => {
    if (state === 'idle') return;
    const timer = setTimeout(() => setState('idle'), 2500);
    return () => clearTimeout(timer);
  }, [state]);

  const share = async () => {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({title, url});
        return;
      } catch (error) {
        // The visitor closed the sheet: nothing to do.
        if ((error as Error).name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setState('copied');
    } catch {
      setState('failed');
    }
  };

  return (
    <button
      type="button"
      className="btn btn-quiet btn-block"
      onClick={() => void share()}
    >
      <span aria-live="polite">
        {state === 'copied'
          ? 'Link copied'
          : state === 'failed'
            ? 'Could not copy the link'
            : 'Share'}
      </span>
    </button>
  );
}

function readRecent(): RecentWork[] {
  try {
    return parseRecent(window.localStorage.getItem(RECENT_KEY));
  } catch {
    return [];
  }
}

/** Records this work and shows the others the visitor looked at, from this browser only. */
export function RecentlyViewed({work}: {work: RecentWork}) {
  const [items, setItems] = useState<RecentWork[]>([]);
  useEffect(() => {
    const list = readRecent();
    setItems(list.filter((item) => item.handle !== work.handle).slice(0, 6));
    try {
      window.localStorage.setItem(
        RECENT_KEY,
        JSON.stringify(addRecent(list, work)),
      );
    } catch {
      // Storage can be full or switched off; the row simply does not appear.
    }
  }, [work]);

  if (!items.length) return null;
  return (
    <section className="section recent" style={{paddingTop: 0}}>
      <div className="section-head">
        <h2>Recently viewed</h2>
      </div>
      <ul className="recent-list">
        {items.map((item) => (
          <li key={item.handle}>
            <Link to={`/products/${item.handle}`} prefetch="intent">
              {item.image ? (
                <img
                  src={`${item.image}${item.image.includes('?') ? '&' : '?'}width=240`}
                  alt=""
                  loading="lazy"
                  width="120"
                  height="120"
                />
              ) : (
                <span className="recent-blank" aria-hidden="true" />
              )}
              <strong>{item.title}</strong>
              {item.artist ? (
                <span className="muted">{item.artist}</span>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
