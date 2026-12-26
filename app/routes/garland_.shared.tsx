import {useState} from 'react';
import {Link, useLoaderData} from 'react-router';
import type {Route} from './+types/garland_.shared';
import {priceWords, savedWorkOf} from '~/components/ArtworkCard';
import {Crumbs} from '~/components/Crumbs';
import {HangingGarland, strungCount} from '~/components/HangingGarland';
import {Arrow, Eyebrow, Heart} from '~/components/Ornaments';
import {sharedHandles} from '~/lib/garland-store';
import {catalogueEntries} from '~/lib/search-index.server';

export const meta: Route.MetaFunction = () => [
  {title: 'A garland shared with you — Phulhaar Gallery'},
  {name: 'robots', content: 'noindex'},
];

/**
 * Somebody else's garland, sent as a link (brief 4.9). View-only: nothing here can be changed or
 * bought.
 *
 * The hearts stay in this browser until the visitor sends them, in a message of their own. The
 * site does not know who shared the garland or who opened it, so it cannot pass anything on, and
 * the page says so rather than letting somebody think their choice has arrived.
 */
export async function loader({context, request}: Route.LoaderArgs) {
  const handles = sharedHandles(new URL(request.url).searchParams.get('works'));
  const entries = handles.length
    ? await catalogueEntries(context.storefront).catch(() => [])
    : [];
  return {
    works: handles.flatMap((handle) => {
      const found = entries.find(({work}) => work.handle === handle)?.work;
      return found ? [{...savedWorkOf(found), price: priceWords(found)}] : [];
    }),
  };
}

export default function SharedGarland() {
  const {works} = useLoaderData<typeof loader>();
  const [loved, setLoved] = useState<string[]>([]);
  const names = works
    .filter(({handle}) => loved.includes(handle))
    .map(({title}) => `“${title}”`);
  const message = `From your garland on Phulhaar, I love ${names.join(' and ')}.`;

  return (
    <>
      <Crumbs here="A shared garland" />
      <section>
        <div className="wrap sec stack saved">
          <div className="gfam">
            <span className="rk">Shared with you</span>
            <span>Only people with this link can find this page.</span>
          </div>
          <div className="shead">
            <div className="shead-words">
              <Eyebrow>A garland for you to see</Eyebrow>
              <h1 className="disp h2">Someone would love your thoughts</h1>
              <p className="lede">
                These are the works they have been looking at. Tap “This one”
                under any you love, then send them your choice. Nothing here can
                be changed or bought from this page.
              </p>
            </div>
            {works.length ? (
              <div className="saved-side">
                <span className="disp">{strungCount(works.length)}</span>
              </div>
            ) : null}
          </div>

          <div className="gwrap">
            {works.length ? (
              <HangingGarland
                works={works}
                under={(work) => {
                  const on = loved.includes(work.handle);
                  return (
                    <div className="gact">
                      <button
                        type="button"
                        className="gnod"
                        aria-pressed={on}
                        aria-label={`I love ${work.title}`}
                        onClick={() =>
                          setLoved(
                            on
                              ? loved.filter((handle) => handle !== work.handle)
                              : [...loved, work.handle],
                          )
                        }
                      >
                        <Heart /> {on ? 'You loved this' : 'This one'}
                      </button>
                    </div>
                  );
                }}
              />
            ) : (
              <div className="gempty">
                <h2 className="disp">This garland is empty for now</h2>
                <p>
                  The works in it may have left the gallery. Ask for the link
                  again, or have a look round.
                </p>
              </div>
            )}
          </div>

          {names.length ? (
            <div className="gsend" role="status">
              <span>
                You love {names.join(' and ')}. Tell the person who sent you
                this:
              </span>
              <a
                className="btn"
                target="_blank"
                rel="noopener noreferrer"
                href={`https://wa.me/?text=${encodeURIComponent(message)}`}
              >
                Send on WhatsApp
              </a>
              <a
                className="btn ghost"
                href={`mailto:?subject=${encodeURIComponent('Your garland on Phulhaar')}&body=${encodeURIComponent(message)}`}
              >
                Send by email
              </a>
            </div>
          ) : null}

          <div className="gnote">
            <span>
              Want a garland of your own? Tap the flower on any work on
              Phulhaar.
            </span>
            <Link className="more" to="/collections/all">
              Browse the gallery <Arrow />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
