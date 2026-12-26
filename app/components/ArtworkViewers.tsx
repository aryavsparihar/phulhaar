import {useCallback, useEffect, useRef, useState} from 'react';
import {Link} from 'react-router';
import {
  addRecent,
  parseRecent,
  RECENT_KEY,
  type RecentWork,
} from '~/lib/artwork-page';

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
    <button type="button" className="more" onClick={() => void share()}>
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
    <section className="lined">
      <div className="wide sec stack">
        <h2 className="disp h3">Recently viewed</h2>
        <ul className="recent-list">
          {items.map((item) => (
            <li key={item.handle}>
              <Link to={`/products/${item.handle}`} prefetch="intent">
                {item.image ? (
                  <img
                    src={atWidth(item.image, 240)}
                    alt=""
                    loading="lazy"
                    width="120"
                    height="120"
                  />
                ) : (
                  <span className="recent-blank" aria-hidden="true" />
                )}
                <span className="mtitle ser">{item.title}</span>
                {item.artist ? <strong>{item.artist}</strong> : null}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
