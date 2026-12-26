import {Link, useLoaderData, useSearchParams} from 'react-router';
import type {Route} from './+types/traditions';
import {sized} from '~/components/ArtworkCard';
import {Crumbs} from '~/components/Crumbs';
import {Eyebrow} from '~/components/Ornaments';
import {SectionHead} from '~/components/SectionHead';
import {sameChoice} from '~/lib/catalogue';
import {catalogueEntries} from '~/lib/search-index.server';
import {pageMeta} from '~/lib/share-meta';
import {traditionStories} from '~/lib/traditions';

export const meta: Route.MetaFunction = ({matches}) =>
  pageMeta({
    title: 'Traditions — Phulhaar Gallery',
    description:
      'Where each Indian art tradition comes from, and what to look for: Madhubani, Pichwai, Gond, Warli, Pattachitra and contemporary work.',
    path: '/traditions',
    matches,
  });

/**
 * Traditions (brief 4.8): one at a time, on a thread, each with what to notice in it and works
 * from the gallery beside it. The map of India they sit on opens from the gallery's filters.
 */
export async function loader({context}: Route.LoaderArgs) {
  const [written, entries] = await Promise.all([
    context.storefront
      .query(TRADITIONS_QUERY, {cache: context.storefront.CacheShort()})
      .catch(() => null),
    catalogueEntries(context.storefront).catch(() => []),
  ]);

  return {
    traditions: traditionStories(
      (written?.metaobjects.nodes ?? []).map((node) => ({
        name: node.name?.value,
        place: node.place?.value,
        lookFor: node.lookFor?.value,
        note: node.note?.value,
      })),
    ).map((story) => {
      const theirs = entries.filter((entry) =>
        entry.lists.tradition.some((name) => sameChoice(name, story.name)),
      );
      return {
        ...story,
        works: theirs.length,
        pictures: theirs
          .flatMap(({work}) =>
            work.featuredImage ? [work.featuredImage.url] : [],
          )
          .slice(0, 3),
      };
    }),
  };
}

/** The flower on the thread: an outline, filled in green once its tradition is open. */
function TraditionFlower() {
  return (
    <svg
      width="25"
      height="25"
      viewBox="0 0 24 24"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path
        d="M12 12 C11 15.2 9.6 16.6 7.4 18.2 S4.6 20.4 3.6 22"
        fill="none"
      />
      <path d="M11.38 9.99 C6.63 2.16 19.56 3.72 13.08 10.20 Q13.83 10.12 13.77 10.88 C20.43 3.92 22.38 17.35 14.02 12.57 Q14.38 13.12 13.73 13.19 C22.10 16.30 11.21 22.95 12.27 14.08 Q11.70 14.61 11.26 13.97 C10.18 23.42 0.61 13.98 10.04 12.76 Q9.43 12.53 9.90 12.08 C1.22 14.59 6.05 2.64 10.54 10.49 Q10.67 9.74 11.38 9.99Z" />
      <circle cx="12" cy="12" r="2" fill="var(--marigold)" stroke="none" />
    </svg>
  );
}

export default function Traditions() {
  const {traditions} = useLoaderData<typeof loader>();
  const [params] = useSearchParams();
  const shown =
    traditions.find((story) => story.handle === params.get('t')) ??
    traditions[0];
  const contemporary = shown.handle === 'contemporary';
  // "See Gond works", not "See Gond art works".
  const short = contemporary
    ? 'contemporary'
    : shown.name.replace(/ (art|painting)$/i, '');

  return (
    <>
      <Crumbs here="Traditions" />
      <section>
        <div className="wrap sec">
          <SectionHead
            page="Traditions"
            section="Traditions"
            eyebrow="Traditions"
            as="h1"
            heading="Where each tradition comes from, and what to look for"
            intro="You do not need to know the history to love a work. A few things to notice make choosing easier."
          />
          <div className="trads">
            <nav className="trad-thread" aria-label="Choose a tradition">
              {traditions.map((story) => (
                <Link
                  key={story.handle}
                  className={story === shown ? 'tb on' : 'tb'}
                  aria-current={story === shown ? 'true' : undefined}
                  to={`?t=${story.handle}`}
                  replace
                  preventScrollReset
                >
                  <TraditionFlower />
                  <span>
                    <span className="tn">{story.name}</span>
                    <small>{story.where}</small>
                  </span>
                </Link>
              ))}
            </nav>
            <article className="trad-card" key={shown.handle}>
              <div className="trad-words">
                <p className="eyebrow">{shown.from}</p>
                <h2 className="disp">{shown.name}</h2>
                <div>
                  <h3 className="rk">Look for</h3>
                  <p className="trad-look">{shown.lookFor}</p>
                </div>
                {shown.note ? <p className="trad-note">{shown.note}</p> : null}
                {shown.works ? (
                  <Link
                    className="btn"
                    to={`/collections/all?tradition=${encodeURIComponent(shown.name)}`}
                    prefetch="intent"
                  >
                    See {short} works
                  </Link>
                ) : contemporary ? (
                  <Link className="btn" to="/collections/all" prefetch="intent">
                    See all works
                  </Link>
                ) : (
                  <>
                    <p className="acnote">
                      No {short} works in the gallery just now.
                    </p>
                    <Link className="btn ghost" to="/commissions">
                      Ask for a commission
                    </Link>
                  </>
                )}
              </div>
              {shown.pictures.length ? (
                <div
                  className="trad-pics"
                  data-n={shown.pictures.length}
                  aria-hidden="true"
                >
                  {shown.pictures.map((url) => (
                    <span key={url}>
                      <img src={sized(url, 700)} alt="" />
                    </span>
                  ))}
                </div>
              ) : null}
            </article>
          </div>
        </div>
      </section>
    </>
  );
}

const TRADITIONS_QUERY = `#graphql
  query ToldTraditions($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    metaobjects(type: "phulhaar_tradition", first: 60) {
      nodes {
        name: field(key: "name") { value }
        place: field(key: "place") { value }
        lookFor: field(key: "look_for") { value }
        note: field(key: "note") { value }
      }
    }
  }
` as const;
