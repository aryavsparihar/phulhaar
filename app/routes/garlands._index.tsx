import {Link, useLoaderData, useRouteLoaderData} from 'react-router';
import type {Route} from './+types/garlands._index';
import {sized} from '~/components/ArtworkCard';
import {Band} from '~/components/Band';
import {Crumbs} from '~/components/Crumbs';
import {GarlandTiles, SeasonFeature} from '~/components/GarlandPieces';
import {Arrow, Thread} from '~/components/Ornaments';
import {useGarland} from '~/components/SaveWork';
import {SectionHead} from '~/components/SectionHead';
import {ShareGarland} from '~/components/ShareGarland';
import {garlandEnquiry} from '~/lib/garland-store';
import {
  curatedGarlands,
  garlandTile,
  piecesOf,
  seasonGarland,
} from '~/lib/garlands.server';
import {handleOf, SEASONS} from '~/lib/navigation';
import {currentSeasonIndex} from '~/lib/seasons';
import {pageMeta} from '~/lib/share-meta';
import type {RootLoader} from '~/root';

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
 * Which of the six ritus is "now" is worked out from the date rather than set by hand — a seasonal
 * garland that has to be remembered is a seasonal garland that is three weeks late.
 */
export async function loader({context}: Route.LoaderArgs) {
  const current = currentSeasonIndex(new Date());
  const garlands = await curatedGarlands(context.storefront).catch(() => []);
  const season = seasonGarland(garlands, SEASONS[current].name);
  const rest = garlands.filter(
    ({handle, guest}) => handle !== season?.handle && !guest,
  );

  return {
    current,
    season,
    tiles: rest.slice(0, 5).map(garlandTile),
    guest: garlands.find(({guest}) => guest)?.handle ?? null,
    // The garland of each season that has one, so its name on the thread can lead there.
    seasons: SEASONS.map(
      ({name}) => seasonGarland(garlands, name)?.handle ?? null,
    ),
    // Everything that is not a season's own and is not already a tile above, guests included.
    between: garlands
      .filter(
        (garland) =>
          !garland.season &&
          !rest.slice(0, 5).some(({handle}) => handle === garland.handle),
      )
      .map((garland) => ({
        handle: garland.handle,
        name: garland.name,
        kicker:
          garland.kicker || (garland.guest ? 'Guest garland' : garland.theme),
        works: garland.works.length,
        strungBy: garland.strungBy,
        pictures: piecesOf(garland).map(({url}) => url),
      })),
  };
}

export default function Garlands() {
  const {current, season, tiles, guest, seasons, between} =
    useLoaderData<typeof loader>();

  return (
    <>
      <Crumbs here="Garlands" />
      <Band className="" page="Garlands" section="Garlands">
        <div className="wrap sec">
          <SectionHead
            as="h1"
            page="Garlands"
            section="Garlands"
            eyebrow="Garlands"
            heading="Works strung together by feeling"
            intro="A garland is many flowers on one thread. Ours are small collections gathered around a mood, a colour or a room."
          >
            <a className="more" href="#seasons">
              All six seasons <Arrow />
            </a>
          </SectionHead>
          <SeasonFeature season={SEASONS[current].name} garland={season} />
          <GarlandTiles tiles={tiles} guest={guest} />
        </div>
      </Band>

      <Band
        className=""
        page="Garlands"
        section="Six seasons, six garlands"
        id="seasons"
      >
        <div className="wrap sec">
          <SectionHead
            page="Garlands"
            section="Six seasons, six garlands"
            eyebrow="Six seasons, six garlands"
            heading="A new garland for each season of the Indian year"
            intro="The traditional Indian year has six seasons, or ritu, each about two months long. Each one gets its own garland of works."
          />
          <div className="thr-scroll">
            <ul
              className="thr"
              style={{'--n': 6, '--g': '24px'} as React.CSSProperties}
            >
              {SEASONS.map((ritu, index) => {
                const garland = seasons[index];
                return (
                  <li key={ritu.name} className="ab still">
                    <Thread />
                    <Link
                      className="ritu"
                      to={
                        garland
                          ? `/garlands/${garland}`
                          : `/collections/all?season=${handleOf(ritu.name)}`
                      }
                    >
                      <span className="bead" aria-hidden="true" />
                      <span className="rname">{ritu.name}</span>
                      <span className="ritu-gloss">{ritu.gloss}</span>
                      <span className="sread-time">{ritu.months}</span>
                      {index === current ? (
                        <span className="rnow">This season</span>
                      ) : index === (current + 1) % SEASONS.length ? (
                        <span className="rnext">Next</span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </Band>

      <Band className="" page="Garlands" section="Your garland">
        <div className="wrap sec">
          <SectionHead
            page="Garlands"
            section="Your garland"
            eyebrow="Your garland"
            heading="The works you saved, strung together"
            intro="Tap the flower on any work to add it. Share your garland with family or your designer, or ask us about the works in it."
          />
          <YourGarland />
        </div>
      </Band>

      {between.length ? (
        <Band className="" page="Garlands" section="Between the seasons">
          <div className="wrap sec">
            <SectionHead
              page="Garlands"
              section="Between the seasons"
              eyebrow="Between the seasons"
              heading="Garlands around a colour, a room or a mood"
            />
            <div className="between">
              {between.map((garland) => (
                <Link
                  key={garland.handle}
                  className="card gcard"
                  to={`/garlands/${garland.handle}`}
                  prefetch="intent"
                >
                  <span
                    className={`mosaic of-${garland.pictures.length}`}
                    aria-hidden="true"
                  >
                    {garland.pictures.map((url) => (
                      <span
                        key={url}
                        style={{backgroundImage: `url("${sized(url, 500)}")`}}
                      />
                    ))}
                  </span>
                  {garland.kicker ? (
                    <span className="rk">{garland.kicker}</span>
                  ) : null}
                  <span className="disp">{garland.name}</span>
                  <span className="sread-time">
                    {garland.works} {garland.works === 1 ? 'work' : 'works'},
                    strung by {garland.strungBy}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </Band>
      ) : null}
    </>
  );
}

function YourGarland() {
  const {works} = useGarland();
  const email =
    useRouteLoaderData<RootLoader>('root')?.enquiryEmail ?? 'hello@pjk.co.in';
  return works?.length ? (
    <div className="ygar">
      <Link
        className="gbeads"
        to="/garland"
        aria-label="Open your garland"
        prefetch="intent"
      >
        {works.slice(0, 8).map((work) => (
          <span
            key={work.handle}
            className="gbead"
            style={
              work.image
                ? {backgroundImage: `url("${sized(work.image, 120)}")`}
                : undefined
            }
          />
        ))}
      </Link>
      <span>
        {works.length} {works.length === 1 ? 'work' : 'works'} in your garland
      </span>
      <span className="ygar-do">
        <ShareGarland
          works={works}
          className="more"
          label="Share your garland"
        />
        <a className="more" href={garlandEnquiry(email, works)}>
          Ask about these works
        </a>
      </span>
    </div>
  ) : (
    <div className="ygar none">
      <span>
        <span className="disp">Your garland is empty for now</span>
        <span>
          Save works from the gallery and they appear here as beads on one
          thread.
        </span>
      </span>
      <Link className="btn" to="/collections/all">
        Browse the gallery
      </Link>
    </div>
  );
}
