import {Form, Link, useLoaderData} from 'react-router';
import type {Route} from './+types/search';
import {ArtworkGrid} from '~/components/ArtworkCard';
import {Crumbs} from '~/components/Crumbs';
import {Eyebrow} from '~/components/Ornaments';
import {searchGallery} from '~/lib/search-index.server';

export const meta: Route.MetaFunction = ({data}) => [
  {
    title: data?.q
      ? `“${data.q}” — Phulhaar Gallery`
      : 'Search — Phulhaar Gallery',
  },
  {name: 'robots', content: 'noindex'},
];

export async function loader({request, context}: Route.LoaderArgs) {
  const q =
    new URL(request.url).searchParams.get('q')?.trim().slice(0, 120) ?? '';
  if (!q) return {q, works: [], artists: []};
  const {works, artists} = await searchGallery(context.storefront, q);
  return {q, works, artists};
}

const counted = (count: number, one: string) =>
  count ? `${count} ${one}${count === 1 ? '' : 's'}` : null;

export default function SearchPage() {
  const {q, works, artists} = useLoaderData<typeof loader>();
  const found = [
    counted(works.length, 'work'),
    counted(artists.length, 'artist'),
  ]
    .filter(Boolean)
    .join(' and ');
  return (
    <>
      <Crumbs here="Search" />
      <section>
        <div className="wrap sec stack search-page">
          <div className="search-head">
            <Eyebrow>Search the gallery</Eyebrow>
            <h1 className="disp h2">
              {q ? `“${q}”` : 'What are you looking for?'}
            </h1>
            <p className="lede" aria-live="polite">
              {!q
                ? 'A colour, a creature, a story, an artist or a half-remembered word.'
                : found
                  ? `${found} in the gallery.`
                  : 'Nothing in the gallery matches those words. Try fewer, or tell us how it should feel instead.'}
            </p>
            <Form method="get" className="find-ask" role="search">
              <input
                key={q}
                type="search"
                name="q"
                className="field"
                defaultValue={q}
                aria-label="Search the gallery"
                placeholder="Artist, tradition, or how it should feel"
              />
              <button className="btn" type="submit">
                Search
              </button>
            </Form>
          </div>

          {artists.length ? (
            <div>
              <h2 className="rk">Artists</h2>
              <ul className="search-artists plain">
                {artists.map((artist) => (
                  <li key={artist.handle}>
                    <Link to={`/artists/${artist.handle}`} prefetch="intent">
                      <b className="disp">{artist.name}</b>
                      {artist.place ? <span>{artist.place}</span> : null}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {works.length ? (
            <ArtworkGrid
              products={works.map(({work}) => work)}
              eager={8}
              className={works.length > 5 ? 'mas' : 'mrow'}
            />
          ) : q ? (
            <div className="search-none">
              <Link className="btn" to="/find">
                Find a work by feeling
              </Link>
              <Link className="btn ghost" to="/collections/all">
                Browse the gallery
              </Link>
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}
