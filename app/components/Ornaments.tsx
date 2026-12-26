/**
 * The small drawn things the design repeats on every page: the flower beside an eyebrow, the gold
 * thread with its knots and frayed ends, and the flower you tap to save a work.
 *
 * Decoration only, so every one is hidden from a screen reader. Whatever a drawing means is said
 * in words by the element around it.
 */

export function Flower({size = 14}: {size?: number}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M11.38 9.99 C6.63 2.16 19.56 3.72 13.08 10.20 Q13.83 10.12 13.77 10.88 C20.43 3.92 22.38 17.35 14.02 12.57 Q14.38 13.12 13.73 13.19 C22.10 16.30 11.21 22.95 12.27 14.08 Q11.70 14.61 11.26 13.97 C10.18 23.42 0.61 13.98 10.04 12.76 Q9.43 12.53 9.90 12.08 C1.22 14.59 6.05 2.64 10.54 10.49 Q10.67 9.74 11.38 9.99Z"
        fill="var(--green)"
      />
      <path
        d="M12.41 10.81 C12.84 5.51 18.41 10.68 13.16 11.51 Q13.55 11.73 13.26 12.08 C18.75 11.08 15.07 18.09 12.78 12.99 Q12.76 13.38 12.42 13.19 C15.29 17.49 7.88 16.90 11.40 13.11 Q10.93 13.16 10.95 12.69 C7.22 16.76 5.94 9.03 10.78 11.68 Q10.56 11.35 10.95 11.30 C6.02 9.53 12.40 5.54 11.83 10.75 Q12.15 10.43 12.41 10.81Z"
        fill="#A8C7B4"
      />
      <circle cx="12" cy="12" r="1.9" fill="var(--marigold)" />
    </svg>
  );
}

/** An eyebrow with its flower, as every section in the design opens. */
export function Eyebrow({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p className={`eyebrow${className ? ` ${className}` : ''}`}>
      <Flower />
      {children}
    </p>
  );
}

export function Swag({className = 'tsg'}: {className?: string}) {
  return (
    <svg
      className={className}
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

export function Knot({className = 'tkt'}: {className?: string}) {
  return (
    <svg
      className={className}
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
        fill="#F2CF6B"
        stroke="var(--gold-deep)"
        strokeWidth="0.6"
      />
    </svg>
  );
}

/** The loose ends of a thread: where a garland starts and where it stops. */
export function Fray({className}: {className: string}) {
  return (
    <svg
      className={className}
      aria-hidden="true"
      viewBox="0 0 30 20"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M30 1 C26 0.5 23 2.5 19 2 S12 0.6 9 2.4 S4 3.6 1 2.6"
        stroke="var(--gold)"
        strokeWidth="0.75"
        opacity="0.9"
      />
      <path
        d="M30 1 C27 2 24 1.6 21 3.4 S15 5.4 12 4.6 S7 6.8 3.5 6.2"
        stroke="var(--gold-light)"
        strokeWidth="0.65"
        opacity="0.8"
      />
      <path
        d="M30 1 C27 2.6 25 4.4 22 4.8 S17 7.8 14.5 8.6 S10 10.2 6.5 11.6"
        stroke="var(--gold)"
        strokeWidth="0.6"
        opacity="0.75"
      />
      <path
        d="M30 1 C28 3 26.5 4 24.5 6.6 S21 9.6 19.5 11.4 S16.5 14.6 14 15.8"
        stroke="var(--gold-pale)"
        strokeWidth="0.55"
        opacity="0.7"
      />
      <path
        d="M30 1 C28.6 3.4 28 5.6 26.4 7.4 S25 11 23.6 12.6 S22.4 16.2 20.6 18.4"
        stroke="var(--gold)"
        strokeWidth="0.5"
        opacity="0.6"
      />
      <path
        d="M30 1 C28 1.4 25.5 3 23.5 2.6 S19 4 16.5 3.6"
        stroke="#EFD993"
        strokeWidth="0.5"
        opacity="0.6"
      />
      <path
        d="M30 1 C28.4 2.2 26.6 6 25 5.8 S22 8.4 20.8 7.8"
        stroke="var(--gold-light)"
        strokeWidth="0.45"
        opacity="0.55"
      />
      <path
        d="M30 1 C29.2 3 29.6 6 28.6 8 S28.8 11.4 27.6 13.4"
        stroke="var(--gold-pale)"
        strokeWidth="0.45"
        opacity="0.5"
      />
      <path
        d="M27.2 -0.4 C27.6 1 27.4 2.4 27.9 3.6"
        stroke="var(--gold-deep)"
        strokeWidth="0.9"
        opacity=".7"
      />
    </svg>
  );
}

/**
 * One item's share of a thread. The stylesheet decides which parts show: the first item keeps the
 * left fray, the last keeps the right one, and the last has no swag, so a thread of any length
 * begins and ends properly.
 */
export function Thread() {
  return (
    <>
      <Swag />
      <Knot />
      <Fray className="tfr tfrl" />
      <Fray className="tfr tfrr" />
    </>
  );
}

const burst = (x: string, y: string) =>
  ({'--bx': x, '--by': y}) as React.CSSProperties;

/** The flower on a work. Empty until it is pressed, then red with a gold heart. */
export function SaveFlower() {
  return (
    <svg
      className="flw"
      width="26"
      height="26"
      viewBox="-3 -3 30 30"
      aria-hidden="true"
      overflow="visible"
    >
      <g className="bst">
        <circle cx="12" cy="12" r="1.15" style={burst('0.0px', '-11.0px')} />
        <circle cx="12" cy="12" r="1.15" style={burst('7.8px', '-7.8px')} />
        <circle cx="12" cy="12" r="1.15" style={burst('11.0px', '0.0px')} />
        <circle cx="12" cy="12" r="1.15" style={burst('7.8px', '7.8px')} />
        <circle cx="12" cy="12" r="1.15" style={burst('0.0px', '11.0px')} />
        <circle cx="12" cy="12" r="1.15" style={burst('-7.8px', '7.8px')} />
        <circle cx="12" cy="12" r="1.15" style={burst('-11.0px', '0.0px')} />
        <circle cx="12" cy="12" r="1.15" style={burst('-7.8px', '-7.8px')} />
      </g>
      <g className="pts">
        <ellipse
          cx="12"
          cy="6.3"
          rx="3.1"
          ry="4.5"
          transform="rotate(0 12 12)"
        />
        <ellipse
          cx="12"
          cy="6.3"
          rx="3.1"
          ry="4.5"
          transform="rotate(72 12 12)"
        />
        <ellipse
          cx="12"
          cy="6.3"
          rx="3.1"
          ry="4.5"
          transform="rotate(144 12 12)"
        />
        <ellipse
          cx="12"
          cy="6.3"
          rx="3.1"
          ry="4.5"
          transform="rotate(216 12 12)"
        />
        <ellipse
          cx="12"
          cy="6.3"
          rx="3.1"
          ry="4.5"
          transform="rotate(288 12 12)"
        />
      </g>
      <circle className="ctr" cx="12" cy="12" r="2.2" />
    </svg>
  );
}

/** The garland mark: a thread looping through a flower. */
export function GarlandMark({size = 24}: {size?: number}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 12 C11 15.2 9.6 16.6 7.4 18.2 S4.6 20.4 3.6 22"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M11.38 9.99 C6.63 2.16 19.56 3.72 13.08 10.20 Q13.83 10.12 13.77 10.88 C20.43 3.92 22.38 17.35 14.02 12.57 Q14.38 13.12 13.73 13.19 C22.10 16.30 11.21 22.95 12.27 14.08 Q11.70 14.61 11.26 13.97 C10.18 23.42 0.61 13.98 10.04 12.76 Q9.43 12.53 9.90 12.08 C1.22 14.59 6.05 2.64 10.54 10.49 Q10.67 9.74 11.38 9.99Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="2" fill="var(--marigold)" />
    </svg>
  );
}

/** A heart, for the works family say they love. */
export function Heart() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 20.5C5 15.6 2.5 12 2.5 8.4 2.5 5.6 4.6 3.5 7.3 3.5c1.9 0 3.6 1 4.7 2.7 1.1-1.7 2.8-2.7 4.7-2.7 2.7 0 4.8 2.1 4.8 4.9 0 3.6-2.5 7.2-9.5 12.1z"
        fill="currentColor"
      />
    </svg>
  );
}

/** The arrow after a "more" link. */
export function Arrow() {
  return <span aria-hidden="true">→</span>;
}
