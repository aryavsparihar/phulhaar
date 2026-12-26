/**
 * The girl in "Fits a wall", as the design animates her: she climbs up to the sofa and sits, or
 * jumps to look at a work on an open wall, and beside a photo of somebody's own wall she waves,
 * twirls, follows the work about and says "Hmph!" when it is too high.
 *
 * Loaded on its own, after the page: five drawings and ninety-odd small animations that nobody
 * needs until they are looking at a wall. With reduced motion she is simply there.
 */
import {useEffect, useRef, useState} from 'react';
import {
  climbTo,
  momentAt,
  MOMENT_MS,
  runFor,
  sitsAt,
  standsAt,
} from '~/lib/girl';
import type {Against} from '~/lib/wall-fit';
import beside from './girl/beside.svg?raw';
import climbsSofa from './girl/climbs-sofa.svg?raw';
import climbsWall from './girl/climbs-wall.svg?raw';
import sits from './girl/sits.svg?raw';
import stands from './girl/stands.svg?raw';
import '~/styles/girl.css';

function Drawing({
  svg,
  className,
  style,
}: {
  svg: string;
  className: string;
  style: React.CSSProperties;
}) {
  return (
    <span
      className={`kd ${className}`}
      style={style}
      // Our own committed drawings, never anything a visitor or the admin typed.
      dangerouslySetInnerHTML={{__html: svg}}
    />
  );
}

const share = (cm: number) => `${(cm / 5).toFixed(1)}%`;
const percent = (value: number) => `${value.toFixed(1)}%`;

export interface HungWork {
  left: number;
  bottom: number;
  width: number;
}

/** On our own drawing of a room. */
export function GirlInRoom({
  against,
  span,
  work,
}: {
  against: Against;
  span: number;
  work: HungWork;
}) {
  if (against === 'wall') {
    const left = share(Math.max(4, work.left * 5 - 46));
    return (
      <>
        <Drawing svg={stands} className="kW" style={{left}} />
        <Drawing svg={climbsWall} className="kC kCw" style={{left}} />
      </>
    );
  }
  const sofa = (500 - span) / 2;
  const seat = sofa + (span >= 120 ? 11.6 : span / 2 - 30);
  return (
    <>
      <Drawing svg={sits} className="kS" style={{left: share(seat)}} />
      <Drawing
        svg={climbsSofa}
        className="kC kCs"
        style={{left: share(seat - 31.6)}}
      />
    </>
  );
}

/** Beside the work on somebody's own photo, standing on the floor of it. */
export function GirlOnPhoto({work}: {work: HungWork}) {
  const [spot, setSpot] = useState(() => standsAt(null, work));
  const [run, setRun] = useState({seconds: 1.6, way: 'dR'});
  const [state, setState] = useState<'still' | 'running' | 'puffed'>('still');
  const [tick, setTick] = useState(0);
  const was = useRef(spot);

  const next = standsAt(spot, work);
  if (next !== spot) setSpot(next);

  useEffect(() => {
    const beat = setInterval(() => setTick((now) => now + 1), MOMENT_MS);
    return () => clearInterval(beat);
  }, []);

  useEffect(() => {
    if (was.current === spot) return;
    const seconds = runFor(was.current, spot);
    setRun({seconds, way: spot > was.current ? 'dR' : 'dL'});
    setState('running');
    was.current = spot;
    const arrive = setTimeout(() => setState('puffed'), seconds * 1000);
    const rest = setTimeout(() => setState('still'), seconds * 1000 + 2000);
    return () => {
      clearTimeout(arrive);
      clearTimeout(rest);
    };
  }, [spot]);

  const doing =
    state === 'running'
      ? 'm-run'
      : state === 'puffed'
        ? 'm-huff'
        : momentAt(tick, work.bottom);
  const side = spot + 6 < work.left + work.width / 2 ? 'sL' : 'sR';
  return (
    <Drawing
      svg={beside}
      className={`kP ${doing} ${side} ${run.way}`}
      style={
        {
          left: percent(spot),
          transition: `left ${run.seconds}s linear`,
          '--kpRise': `${-Math.round(climbTo(work.bottom))}px`,
        } as React.CSSProperties
      }
    />
  );
}

/** On their own sofa, once they have said where its seat is. */
export function GirlOnSofa({work, seat}: {work: HungWork; seat: number}) {
  const [spot, setSpot] = useState(() => sitsAt(null, work));
  const next = sitsAt(spot, work);
  if (next !== spot) setSpot(next);
  return (
    <Drawing
      svg={sits}
      className="kS"
      style={{left: percent(spot), bottom: percent(seat - 5.4)}}
    />
  );
}
