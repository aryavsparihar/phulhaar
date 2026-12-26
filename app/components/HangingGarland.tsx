import {Link} from 'react-router';
import {sized} from '~/components/ArtworkCard';
import type {SavedWork} from '~/lib/garland-store';

const WIDTH = 230;
const GAP = 44;
const EDGE = 36;

/** Where each work hangs, and the thread that dips between them. */
function threadFor(count: number) {
  const total = EDGE * 2 + count * WIDTH + (count - 1) * GAP;
  const pins = Array.from(
    {length: count},
    (_, index) => EDGE + index * (WIDTH + GAP) + WIDTH / 2,
  );
  const stops = [0, ...pins, total];
  const dips = stops.slice(1).map((x, index) => (x + stops[index]) / 2);
  const path = stops
    .slice(1)
    .reduce((so, x, index) => `${so} Q${dips[index]} 30 ${x} 8`, 'M0 8');
  return {total, dips, path};
}

/** Saved works hung side by side on one thread, with a small flower tied at every dip. */
export function HangingGarland({
  works,
  under,
}: {
  works: SavedWork[];
  /** What goes beneath each work: take it down, or say you love it. */
  under: (work: SavedWork) => React.ReactNode;
}) {
  const {total, dips, path} = threadFor(works.length);
  return (
    <div className="gscroll">
      <ul className="grow">
        <li className="gthread" role="presentation" aria-hidden="true">
          <svg
            width={total}
            height="40"
            viewBox={`0 0 ${total} 40`}
            fill="none"
          >
            <path
              d={path}
              stroke="var(--gold)"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d={path}
              stroke="#FBEBB5"
              strokeWidth=".8"
              strokeDasharray="1.5 2.5"
            />
            {dips.map((x) => (
              <g key={x} transform={`translate(${x - 7} 12) scale(.58)`}>
                {[0, 72, 144, 216, 288].map((turn) => (
                  <ellipse
                    key={turn}
                    cx="12"
                    cy="6.3"
                    rx="3.1"
                    ry="4.5"
                    transform={`rotate(${turn} 12 12)`}
                    fill="#A00D1A"
                    stroke="#760611"
                  />
                ))}
                <circle cx="12" cy="12" r="2.2" fill="#E9B949" />
              </g>
            ))}
          </svg>
        </li>
        {works.map((work) => (
          <li key={work.handle} className="gitem">
            <span className="gpin" aria-hidden="true" />
            <div className="gswing">
              <span className="gstr" aria-hidden="true" />
              <Link
                to={`/products/${work.handle}`}
                className="gpic"
                aria-label={`${work.title}, view the work`}
                style={{
                  aspectRatio: String(work.ratio ?? 0.8),
                  backgroundImage: work.image
                    ? `url("${sized(work.image, 500)}")`
                    : undefined,
                }}
              />
              <div className="gmeta">
                {work.artist ? <b>{work.artist}</b> : null}
                <span className="ser">{work.title}</span>
                {work.price ? <strong>{work.price}</strong> : null}
              </div>
              {under(work)}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export const strungCount = (count: number) =>
  `${count} ${count === 1 ? 'work' : 'works'} strung`;
