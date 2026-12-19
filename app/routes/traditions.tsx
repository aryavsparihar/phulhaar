import {useState} from 'react';
import {Link, useLoaderData} from 'react-router';
import type {Route} from './+types/traditions';
import {IndiaMap, type MapTradition} from '~/components/IndiaMap';
import {SEED_TRADITIONS} from '~/lib/map';
import {handleOf, kindUrl} from '~/lib/navigation';
import {pageMeta} from '~/lib/share-meta';

export const meta: Route.MetaFunction = ({matches}) =>
  pageMeta({
    title: 'Traditions — Phulhaar Gallery',
    description:
      'Where each Indian art tradition comes from, and what to look for: Madhubani, Pichwai, Gond, Warli, Pattachitra, Kalamkari and more, on a map of India.',
    path: '/traditions',
    matches,
  });

/**
 * Traditions (brief 4.8), and the map that goes with them (brief 6).
 *
 * The traditions are not on the front page by choice: the gallery is not limited to kinds of
 * painting, and leading with them would say that it is.
 *
 * The list is seeded from `SEED_TRADITIONS` for now. Once the `Tradition` metaobjects are filled
 * in on the store, this loader reads them instead and anything the gallery adds appears without
 * a deploy — which is the point of putting the latitude and longitude in the admin.
 */
export function loader(_args: Route.LoaderArgs) {
  const traditions: MapTradition[] = SEED_TRADITIONS.map((tradition) => ({
    ...tradition,
    handle: handleOf(tradition.name),
    // Counts come from the catalogue once the works are linked to their traditions. Until then
    // every flower is drawn faded, which is honest: there is nothing from there to show yet.
    works: 0,
  }));

  return {traditions};
}

export default function Traditions() {
  const {traditions} = useLoaderData<typeof loader>();
  const [picked, setPicked] = useState<string[]>([]);

  const togglePick = (handle: string) =>
    setPicked((current) =>
      current.includes(handle)
        ? current.filter((item) => item !== handle)
        : [...current, handle],
    );

  const chosen = traditions.filter((tradition) =>
    picked.includes(tradition.handle),
  );

  return (
    <div className="wrap">
      <header className="section trad-head">
        <p className="eyebrow">Traditions</p>
        <h1>Where each tradition comes from, and what to look for</h1>
        <p className="lede">
          Every flower on the map is a tradition, standing at the town it is
          named for. Choose two or more and a garland is strung between them,
          west to east.
        </p>
      </header>

      <IndiaMap traditions={traditions} picked={picked} onPick={togglePick} />

      {chosen.length > 0 ? (
        <p className="trad-chosen">
          <span>
            {chosen.length === 1
              ? '1 place chosen'
              : `${chosen.length} places chosen`}
            : {chosen.map((tradition) => tradition.name).join(', ')}
          </span>
          <button type="button" className="chip" onClick={() => setPicked([])}>
            Clear
          </button>
        </p>
      ) : null}

      <ul className="trad-list">
        {traditions.map((tradition) => (
          <li key={tradition.handle}>
            <h2>{tradition.name}</h2>
            <p className="trad-where">{tradition.where}</p>
            <p>{tradition.line}</p>
            <Link
              className="trad-see"
              to={kindUrl('paintings', {tradition: tradition.handle})}
            >
              See {tradition.name} works
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
