import {useEffect, useRef} from 'react';
import {Form, Link, useLoaderData, useNavigate, useSubmit} from 'react-router';
import type {Route} from './+types/artists._index';
import {sized} from '~/components/ArtworkCard';
import {ArtistThread, Face, placeOf} from '~/components/ArtistThread';
import {Band} from '~/components/Band';
import {Crumbs} from '~/components/Crumbs';
import {FollowFace} from '~/components/FollowArtist';
import {Arrow} from '~/components/Ornaments';
import {SectionHead} from '~/components/SectionHead';
import {storyUrl} from '~/components/StoryPieces';
import {
  directoryGroups,
  directoryHref,
  LETTERS,
  lettersInUse,
  OTHER,
  parseDirectoryQuery,
  statesInUse,
  type DirectoryQuery,
  type DirectoryView,
} from '~/lib/artist-directory';
import {onTheThread} from '~/lib/artists';
import {artistFaces} from '~/lib/artists.server';
import {pageMeta} from '~/lib/share-meta';
import {minutesLabel} from '~/lib/stories';
import {journalStories} from '~/lib/stories.server';

export const meta: Route.MetaFunction = ({matches}) =>
  pageMeta({
    title: 'Artists — Phulhaar Gallery',
    description:
      'The artists who make the work: where they are from, the tradition they work in, and what they have in the gallery now.',
    path: '/artists',
    matches,
  });

const tagged = (tags: string[], tag: string) =>
  tags.some((each) => each.trim().toLowerCase() === tag);

export async function loader({context, request}: Route.LoaderArgs) {
  const [all, stories] = await Promise.all([
    artistFaces(context.storefront),
    journalStories(context.storefront),
  ]);
  const query = parseDirectoryQuery(new URL(request.url).searchParams);
  const thread = onTheThread(all);

  return {
    query,
    total: all.length,
    letters: [...lettersInUse(all)],
    states: statesInUse(all),
    groups: directoryGroups(all, query),
    thread,
    // The large line belongs to somebody other than the artist the thread opens on.
    said:
      thread
        .slice(1)
        .filter(({quote}) => quote)
        .at(-1) ?? null,
    // A story tagged Film leads; failing that, the newest one tagged Studio visit.
    visit:
      stories.find(({tags}) => tagged(tags, 'film')) ??
      stories.find(({tags}) => tagged(tags, 'studio visit')) ??
      null,
  };
}

const SORTS: Record<DirectoryView, string> = {
  az: 'A to Z',
  new: 'Newest to Phulhaar',
  state: 'By state',
};

export default function Artists() {
  const {query, total, letters, states, groups, thread, said, visit} =
    useLoaderData<typeof loader>();
  const navigate = useNavigate();
  const inUse = new Set(letters);
  const shown = groups.reduce((sum, group) => sum + group.artists.length, 0);
  const at = (change: Partial<DirectoryQuery>) => ({
    to: directoryHref({...query, ...change}),
    preventScrollReset: true,
  });
  const filmed = visit ? tagged(visit.tags, 'film') : false;

  return (
    <>
      <Crumbs here="Artists" />
      <Band className="" page="Artists" section="The artists">
        <div className="wrap sec">
          <SectionHead
            as="h1"
            page="Artists"
            section="The artists"
            eyebrow="The artists"
            heading="The people behind the work"
            intro="Emerging names beside established ones. Choose an artist to hear from them."
          >
            {total ? (
              <a className="more" href="#all-artists">
                All artists <Arrow />
              </a>
            ) : null}
          </SectionHead>
          {total ? (
            <ArtistThread artists={thread} />
          ) : (
            <p className="lede">
              The first artists are being introduced. Their profiles will appear
              here as their work is hung.{' '}
              <Link to="/for-artists">Are you an artist?</Link>
            </p>
          )}
          {visit ? (
            <Link className="film" to={storyUrl(visit)} prefetch="intent">
              <span
                className="film-pic"
                style={
                  visit.image
                    ? {
                        backgroundImage: `url("${sized(visit.image.url, 1200)}")`,
                      }
                    : undefined
                }
              >
                {filmed ? (
                  <span className="film-play">
                    <svg width="24" height="24" viewBox="0 0 24 24">
                      <path d="M8 5.5v13l11-6.5z" fill="var(--green)" />
                    </svg>
                  </span>
                ) : null}
                {visit.minutes && !filmed ? (
                  <span className="film-time">
                    {minutesLabel(visit.minutes)}
                  </span>
                ) : null}
              </span>
              <span className="film-words">
                <span className="eyebrow">Studio visits</span>
                <span className="disp h3">
                  {filmed
                    ? 'Long conversations, filmed where the work is made'
                    : 'Long conversations, held where the work is made'}
                </span>
                <span>{visit.title}</span>
                <span className="more">
                  {filmed ? 'Watch the film' : 'Read the visit'} <Arrow />
                </span>
              </span>
            </Link>
          ) : null}
        </div>
      </Band>

      {said?.quote ? (
        <Band className="" page="Artists" section="From an artist">
          <figure className="wrap said">
            <span className="ser" aria-hidden="true">
              “
            </span>
            <blockquote className="ser">{said.quote}</blockquote>
            <figcaption>
              <b>{said.name}</b>
              <span>{said.tradition ?? placeOf(said)}</span>
            </figcaption>
            <Link
              className="more"
              to={`/artists/${said.handle}`}
              prefetch="intent"
            >
              Meet the artist <Arrow />
            </Link>
          </figure>
        </Band>
      ) : null}

      {total ? (
        <Band
          className=""
          page="Artists"
          section="All artists"
          id="all-artists"
        >
          <div className="wrap sec stack">
            <SectionHead
              page="Artists"
              section="All artists"
              eyebrow="All artists"
              heading="Emerging names beside established ones"
            >
              <label className="sorter">
                Sort{' '}
                <select
                  className="sel"
                  value={query.view}
                  onChange={(event) =>
                    void navigate(
                      directoryHref({
                        ...query,
                        view: event.target.value as DirectoryView,
                        letter: null,
                        state: null,
                      }),
                      {preventScrollReset: true},
                    )
                  }
                >
                  {Object.entries(SORTS).map(([view, label]) => (
                    <option key={view} value={view}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            </SectionHead>

            <div className="dir-find">
              <NameFilter query={query} />
              {query.view === 'az' ? (
                <nav className="letters-in" aria-label="Jump to a letter">
                  <Link
                    aria-current={query.letter ? undefined : 'true'}
                    {...at({letter: null})}
                  >
                    All
                  </Link>
                  {[...LETTERS, OTHER].map((letter) =>
                    inUse.has(letter) ? (
                      <Link
                        key={letter}
                        aria-current={
                          query.letter === letter ? 'true' : undefined
                        }
                        {...at({letter})}
                      >
                        {letter}
                      </Link>
                    ) : letter === OTHER ? null : (
                      <span key={letter} aria-hidden="true">
                        {letter}
                      </span>
                    ),
                  )}
                </nav>
              ) : query.view === 'state' ? (
                <nav className="chips" aria-label="States">
                  <Link
                    className={query.state ? 'chip' : 'chip on'}
                    {...at({state: null})}
                  >
                    All states
                  </Link>
                  {states.map(({state, count}) => (
                    <Link
                      key={state}
                      className={query.state === state ? 'chip on' : 'chip'}
                      aria-current={query.state === state ? 'true' : undefined}
                      {...at({state})}
                    >
                      {state} ({count})
                    </Link>
                  ))}
                </nav>
              ) : null}
            </div>

            {(query.view === 'state'
              ? groups
              : // One grid from A to Z: a heading over every letter would leave most rows half empty.
                groups.length
                ? [
                    {
                      key: 'all',
                      label: '',
                      artists: groups.flatMap(({artists}) => artists),
                    },
                  ]
                : []
            ).map((group) => (
              <div key={group.key} className="dir-group">
                {group.label ? <h3 className="rk">{group.label}</h3> : null}
                <ul className="faces">
                  {group.artists.map((artist) => (
                    <li key={artist.handle}>
                      <FollowFace handle={artist.handle} name={artist.name}>
                        {(ring) => (
                          <Link
                            className="card"
                            to={`/artists/${artist.handle}`}
                            prefetch="intent"
                          >
                            <span className="ringed">
                              <Face artist={artist} width={300} />
                              {ring}
                            </span>
                            <b>{artist.name}</b>
                            <span className="sread-time">
                              {placeOf(artist)}
                            </span>
                          </Link>
                        )}
                      </FollowFace>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {groups.length ? null : (
              <p className="lede">
                No artist matches that.{' '}
                <Link to="/artists" preventScrollReset>
                  Show every artist
                </Link>
              </p>
            )}

            <div className="dir-foot">
              <span aria-live="polite">
                {shown === total
                  ? `${total} ${total === 1 ? 'artist' : 'artists'}`
                  : `Showing ${shown} of ${total} artists`}
              </span>
              <Link className="more" to="/studio/sign-in">
                Artist sign-in (PJK) <Arrow />
              </Link>
            </div>
          </div>
        </Band>
      ) : null}
    </>
  );
}

/** Filters as you type, keeping the view, letter and state; works as a plain form without script. */
function NameFilter({query}: {query: DirectoryQuery}) {
  const submit = useSubmit();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <Form method="get" role="search" className="directory-search">
      {query.view === 'az' ? null : (
        <input type="hidden" name="view" value={query.view} />
      )}
      {query.view === 'az' && query.letter ? (
        <input type="hidden" name="letter" value={query.letter} />
      ) : null}
      {query.view === 'state' && query.state ? (
        <input type="hidden" name="state" value={query.state} />
      ) : null}
      <label className="visually-hidden" htmlFor="artist-name">
        Find an artist by name or place
      </label>
      <input
        id="artist-name"
        className="field"
        type="search"
        name="name"
        defaultValue={query.name}
        placeholder="Find an artist by name or place"
        autoComplete="off"
        onChange={(event) => {
          const form = event.currentTarget.form;
          clearTimeout(timer.current);
          timer.current = setTimeout(() => {
            if (form)
              void submit(form, {
                replace: true,
                preventScrollReset: true,
              });
          }, 200);
        }}
      />
    </Form>
  );
}
