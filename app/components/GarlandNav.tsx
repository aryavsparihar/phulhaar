import {useCallback, useEffect, useId, useRef, useState} from 'react';
import {Link, useLocation, useRouteLoaderData} from 'react-router';
import {NAV_NAMES, visibleNames, type NavName} from '~/lib/navigation';
import type {RootLoader} from '~/root';
import type {NewestByKind} from '~/lib/newest.server';

/**
 * The garland of eight names, with a gold thread and a small flower between them, and a dropdown
 * under each of the four kinds of work.
 *
 * The timings and the three ways in are the brief's (ticket #18, section 4.1), and each exists for
 * a reason worth keeping:
 *
 * - **Hover opens after 90 ms** so that sweeping the pointer across the row on the way somewhere
 *   else does not flash four panels open behind it.
 * - **It closes 260 ms after the pointer leaves**, and an invisible bridge spans the gap between
 *   the name and the panel, so travelling down into the panel does not pass through dead space
 *   that would close it.
 * - **Touch taps twice**: the first tap opens the panel, the second follows the link. A phone has
 *   no hover, so without this a tap would leave for the gallery and the panel would never be seen.
 *
 * Keyboard is a first-class way in rather than an afterthought: focusing a name opens its panel,
 * ArrowDown moves into it, Tab walks the links, and Escape closes and puts focus back on the name.
 */

/** How long the pointer must rest on a name before its panel opens. */
const OPEN_DELAY_MS = 90;
/** How long the panel waits after the pointer leaves, so the gap can be crossed. */
const CLOSE_DELAY_MS = 260;

/** The swag of gold thread that hangs under every name. */
function Swag() {
  return (
    <svg
      className="gn-swag"
      aria-hidden="true"
      viewBox="0 0 100 12"
      preserveAspectRatio="none"
      fill="none"
    >
      <path
        d="M0 1 Q50 15 100 1"
        stroke="var(--gold)"
        strokeWidth="1.8"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d="M0 1 Q50 15 100 1"
        stroke="var(--gold-wash)"
        strokeWidth="0.8"
        strokeDasharray="1.5 2.5"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/** The knot and bead that tie one swag to the next. */
function Knot() {
  return (
    <svg
      className="gn-knot"
      aria-hidden="true"
      viewBox="0 0 20 16"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M10 6 C6.5 0.5 1.5 2.5 3 6.5 C4.5 10 8.5 8.5 10 6 C11.5 3.5 15.5 2 17 6.5 C18.5 10 13.5 11.5 10 6 Z"
        stroke="var(--gold)"
        strokeWidth="1.3"
      />
      <path
        d="M10 6 C9.2 9 8.4 11.5 7.6 14.5 M10 6 C10.8 9 11.6 11.5 12.4 14.5"
        stroke="var(--gold)"
        strokeWidth="1.1"
      />
      <circle
        cx="10"
        cy="6"
        r="1.9"
        fill="var(--gold-pale)"
        stroke="var(--gold-deep)"
        strokeWidth="0.6"
      />
    </svg>
  );
}

export function GarlandNav({newest}: {newest?: NewestByKind}) {
  const [openKind, setOpenKind] = useState<string | null>(null);
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const {pathname, search} = useLocation();

  /*
   * A kind with no available work is not in the garland at all (brief 2.10). Read from the root
   * loader rather than passed down, so the rule holds wherever this nav is rendered. Until that
   * data exists -- the loader failed, or a test renders this on its own -- every name shows.
   */
  const root = useRouteLoaderData<RootLoader>('root');
  const kinds = root?.kinds;
  /*
   * The names themselves come from the Shopify `main-menu` where the gallery has written one
   * (brief 2 and 7.7), and from the shipped garland where it has not. Either way the 2.10 rule
   * is applied afterwards, so a kind with nothing in it is still left out.
   */
  const names = visibleNames(root?.names ?? NAV_NAMES, kinds);

  // A navigation closes the panel: the visitor has arrived, so the menu has done its job.
  useEffect(() => {
    setOpenKind(null);
  }, [pathname, search]);

  const clearTimers = useCallback(() => {
    if (openTimer.current) clearTimeout(openTimer.current);
    if (closeTimer.current) clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const scheduleOpen = useCallback(
    (kind: string) => {
      clearTimers();
      openTimer.current = setTimeout(() => setOpenKind(kind), OPEN_DELAY_MS);
    },
    [clearTimers],
  );

  const scheduleClose = useCallback(() => {
    clearTimers();
    closeTimer.current = setTimeout(() => setOpenKind(null), CLOSE_DELAY_MS);
  }, [clearTimers]);

  /** Escape closes and hands focus back to the name it came from. */
  const onKeyDown = useCallback(
    (event: React.KeyboardEvent, item: NavName) => {
      if (!item.columns) return;

      if (event.key === 'Escape' && openKind) {
        event.preventDefault();
        clearTimers();
        setOpenKind(null);
        (event.currentTarget as HTMLElement).focus();
        return;
      }

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        clearTimers();
        setOpenKind(item.kind!);
        // Let the panel render before reaching into it for its first link.
        requestAnimationFrame(() => {
          navRef.current
            ?.querySelector<HTMLAnchorElement>(
              `[data-panel="${item.kind}"] a[href]`,
            )
            ?.focus();
        });
      }
    },
    [clearTimers, openKind],
  );

  return (
    <nav className="gn" aria-label="Main" ref={navRef}>
      <div className="gn-scroll">
        <div
          className="gn-row"
          style={{'--gn-count': names.length} as React.CSSProperties}
        >
          {names.map((item) => {
            const hasPanel = Boolean(item.columns?.length);
            const isOpen = hasPanel && openKind === item.kind;
            const id = `${panelId}-${item.kind ?? item.label}`;

            return (
              <div
                className="gn-cell"
                key={item.label}
                onPointerEnter={(event) => {
                  // Touch is handled by the click below; only a real pointer hovers.
                  if (event.pointerType === 'touch' || !hasPanel) return;
                  scheduleOpen(item.kind!);
                }}
                onPointerLeave={(event) => {
                  if (event.pointerType === 'touch' || !hasPanel) return;
                  scheduleClose();
                }}
              >
                <Link
                  className={`gn-name${isOpen ? ' is-open' : ''}`}
                  to={item.to}
                  prefetch="intent"
                  aria-expanded={hasPanel ? isOpen : undefined}
                  aria-controls={hasPanel ? id : undefined}
                  onFocus={() => hasPanel && setOpenKind(item.kind!)}
                  onKeyDown={(event) => onKeyDown(event, item)}
                  onClick={(event) => {
                    // The first tap on a touch screen opens the panel instead of leaving.
                    if (!hasPanel) return;
                    const touch =
                      typeof window !== 'undefined' &&
                      window.matchMedia('(hover: none)').matches;
                    if (touch && !isOpen) {
                      event.preventDefault();
                      setOpenKind(item.kind!);
                    }
                  }}
                >
                  {item.label}
                  {hasPanel ? (
                    <span className="gn-chev" aria-hidden="true" />
                  ) : null}
                </Link>
                <Swag />
                <Knot />
              </div>
            );
          })}
        </div>
      </div>

      {names
        .filter((item) => item.columns?.length)
        .map((item) => {
          const isOpen = openKind === item.kind;
          const id = `${panelId}-${item.kind}`;
          const arrival = item.kind ? newest?.[item.kind] : undefined;

          return (
            <div
              className={`gn-menu${isOpen ? ' is-open' : ''}`}
              key={item.kind}
              id={id}
              data-panel={item.kind}
              hidden={!isOpen}
              style={
                {
                  /*
                   * Where the thread hangs from: the centre of this name's column. The row is a
                   * grid of eight equal columns inside the page gutter, so the centre of column i
                   * is the gutter plus (i + 0.5) eighths of what is left.
                   */
                  '--mmx': `calc(var(--gutter) + (100% - 2 * var(--gutter)) * ${(
                    (names.findIndex((name) => name.label === item.label) +
                      0.5) /
                    names.length
                  ).toFixed(4)})`,
                } as React.CSSProperties
              }
              onPointerEnter={clearTimers}
              onPointerLeave={scheduleClose}
            >
              {/* The thread drops from the name to a bead, and the panel unfurls below it. */}
              <span className="gn-thread" aria-hidden="true" />
              <div
                className="gn-panel"
                style={
                  {
                    '--cols': String(
                      item.columns!.filter(
                        (column) => column.heading !== 'Newly arrived',
                      ).length,
                    ),
                  } as React.CSSProperties
                }
              >
                {item
                  .columns!.filter(
                    (column) => column.heading !== 'Newly arrived',
                  )
                  .map((column) => (
                    <div className="gn-col" key={column.heading}>
                      <span className="gn-head">{column.heading}</span>
                      {column.links.map((link) => (
                        <Link
                          className={link.all ? 'gn-all' : undefined}
                          key={link.to + link.label}
                          to={link.to}
                          prefetch="intent"
                        >
                          {link.label}
                        </Link>
                      ))}
                    </div>
                  ))}

                {/*
                The arrival closes every panel: the newest available work of that kind, picked in
                the loader rather than linked blindly, so it never points at something already
                sold. With nothing new of that kind there is no card, only the way through to all
                of them.
              */}
                <div className="gn-arrival">
                  <span className="gn-head">Newly arrived</span>
                  {arrival ? (
                    <Link to={`/products/${arrival.handle}`} prefetch="intent">
                      {arrival.image ? (
                        <img src={arrival.image} alt="" loading="lazy" />
                      ) : (
                        <span className="gn-arrival-blank" aria-hidden="true" />
                      )}
                      <strong>{arrival.title}</strong>
                      {arrival.artist ? <span>{arrival.artist}</span> : null}
                    </Link>
                  ) : (
                    <p className="gn-arrival-none">
                      Nothing new here just now.
                    </p>
                  )}
                  <Link className="gn-all" to={item.to} prefetch="intent">
                    All {item.label.toLowerCase()}
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
    </nav>
  );
}
