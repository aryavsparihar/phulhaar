import {Link, useLoaderData} from 'react-router';
import type {Route} from './+types/garlands';
import {curatedGarlands} from '~/lib/garlands.server';
import {currentSeasonIndex} from '~/lib/seasons';

// The season maths moved to ~/lib/seasons so Home can lead with the same garland. Re-exported
// here because this route is where it was, and the tests say so.
export {currentSeasonIndex};
import {SEASONS} from '~/lib/navigation';
import {pageMeta} from '~/lib/share-meta';

export const meta: Route.MetaFunction = ({matches}) =>
  pageMeta({
    title: 'Garlands — Phulhaar Gallery',
    description:
      'Sets of works chosen to hang together: one garland for each of the six Indian seasons, and garlands around a colour, a room or a mood.',
    path: '/garlands',
    matches,
  });

/**
 * Garlands (brief 4.8): works chosen to hang together.
 *
 * The six ritus are the spine of the page, and which one is "now" is worked out from the date
 * rather than set by hand — a seasonal garland that has to be remembered is a seasonal garland
 * that is three weeks late. Each ritu begins in the middle of a month, so the turn is on the
 * 15th: Vasant from mid-March, and so on round to Shishir from mid-January.
 *
 * The garlands themselves come from the `Garland` metaobjects once the admin is filled in. This
 * page is the frame they drop into.
 */

export async function loader({context}: Route.LoaderArgs) {
  const index = currentSeasonIndex(new Date());
  return {
    current: index,
    next: (index + 1) % SEASONS.length,
    garlands: await curatedGarlands(context.storefront),
  };
}

export default function Garlands() {
  // Worked out on the server so the "This season" mark is right on the first paint.
  const {current, next, garlands} = useLoaderData<typeof loader>();

  return (
    <div className="wrap">
      <header className="section trad-head">
        <p className="eyebrow">Garlands</p>
        <h1>Works chosen to hang together</h1>
        <p className="lede">
          A garland is a few works that belong beside one another: by season, by
          colour, by the kind of room they would quieten.
        </p>
      </header>

      <section className="section">
        <h2>Six seasons, six garlands</h2>
        <ul className="season-list">
          {SEASONS.map((season, index) => (
            <li
              key={season.name}
              className={
                index === current
                  ? 'is-now'
                  : index === next
                    ? 'is-next'
                    : undefined
              }
            >
              <h3>{season.name}</h3>
              <p className="trad-where">From {season.from}</p>
              {index === current ? (
                <span className="season-tag">This season</span>
              ) : null}
              {index === next ? (
                <span className="season-tag next">Next</span>
              ) : null}
            </li>
          ))}
        </ul>
      </section>

      <section className="section">
        <h2>Garlands around a colour, a room or a mood</h2>
        {garlands.length > 0 ? (
          <ul className="garland-grid">
            {garlands.map((garland) => (
              <li key={garland.handle}>
                <Link to={`/garlands/${garland.handle}`} prefetch="intent">
                  {garland.cover ? (
                    <img
                      src={garland.cover}
                      alt=""
                      loading="lazy"
                      width="600"
                      height="420"
                    />
                  ) : null}
                  <div className="garland-card-words">
                    {garland.kicker ? (
                      <p className="eyebrow">{garland.kicker}</p>
                    ) : null}
                    <h3>{garland.name}</h3>
                    {garland.intro ? <p>{garland.intro}</p> : null}
                    <p className="garland-meta">
                      {garland.works.length}{' '}
                      {garland.works.length === 1 ? 'work' : 'works'} · strung
                      by {garland.strungBy}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          /*
           * No garlands have been strung yet. Rather than an empty heading, this says what one
           * is and what it will look like -- the names are examples of the kind of thing, not a
           * list of garlands that exist, so nothing here can be clicked and disappoint.
           */
          <div className="prose">
            <p>
              A garland is strung by the gallery or by a guest curator, around a
              colour, a room or a mood: sunlit rooms, blue hours, quiet corners.
              None has been strung yet. They will appear here as they are made.
            </p>
            <p>
              <Link className="btn" to="/collections/all">
                See all works
              </Link>
            </p>
          </div>
        )}
      </section>

      <section className="section prose">
        <h2>Your garland</h2>
        <p>
          Tap the flower on any work to add it to your own garland, then{' '}
          <Link to="/garland">see what you have strung</Link> and share it with
          whoever is deciding with you.
        </p>
      </section>
    </div>
  );
}
