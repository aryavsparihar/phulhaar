import {useEffect} from 'react';
import {Link, useFetcher, useRouteLoaderData} from 'react-router';
import type {Route} from './+types/garland';
import {Crumbs} from '~/components/Crumbs';
import {HangingGarland, strungCount} from '~/components/HangingGarland';
import {Arrow, Eyebrow, GarlandMark} from '~/components/Ornaments';
import {SaveWork, useGarland} from '~/components/SaveWork';
import {ShareGarland} from '~/components/ShareGarland';
import {garlandEnquiry, shareHref} from '~/lib/garland-store';
import type {RootLoader} from '~/root';
import type {loader as sharedLoader} from '~/routes/garland_.shared';

export const meta: Route.MetaFunction = () => [
  {title: 'Your garland — Phulhaar Gallery'},
  // A private list of saved works has no business in a search result.
  {name: 'robots', content: 'noindex'},
];

/**
 * Your garland (brief 4.9): the works a visitor has saved by tapping the flower on them.
 *
 * It lives on the device until there is an account to attach it to, which is why this page reads
 * it in the browser rather than from a loader.
 */
export default function Garland() {
  const {works: kept} = useGarland();
  // What was saved may be months old, so today's price and whether it has sold are asked for.
  const now = useFetcher<typeof sharedLoader>();
  const {load} = now;
  const asked = kept?.length ? shareHref(kept) : null;
  useEffect(() => {
    if (asked) void load(asked);
  }, [asked, load]);
  const works =
    kept?.map((work) => ({
      ...work,
      price: now.data?.works.find(({handle}) => handle === work.handle)?.price,
    })) ?? null;
  const email =
    useRouteLoaderData<RootLoader>('root')?.enquiryEmail ?? 'hello@pjk.co.in';

  return (
    <>
      <Crumbs here="Your garland" />
      <section>
        <div className="wrap sec stack saved">
          <div className="shead">
            <div className="shead-words">
              <Eyebrow>Your garland</Eyebrow>
              <h1 className="disp h2">Works you have strung together</h1>
              <p className="lede">
                Tap the flower on any work and it joins your garland, so you can
                come back to it, compare and decide in your own time.
              </p>
            </div>
            {works?.length ? (
              <div className="saved-side">
                <span className="disp" aria-live="polite">
                  {strungCount(works.length)}
                </span>
                <ShareGarland works={works} />
              </div>
            ) : null}
          </div>

          <div className="gwrap">
            {works === null ? (
              // Until the device has been read, so nobody who saved a dozen sees "empty".
              <p className="lede">Reading your garland…</p>
            ) : works.length ? (
              <HangingGarland
                works={works}
                under={(work) => (
                  <div className="gact">
                    <Link
                      className="btn ghost"
                      to={`/products/${work.handle}`}
                      prefetch="intent"
                    >
                      See the work
                    </Link>
                    <SaveWork work={work} />
                  </div>
                )}
              />
            ) : (
              <div className="gempty">
                <GarlandMark size={56} />
                <h2 className="disp">Nothing strung yet</h2>
                <p>
                  Tap the little flower on any painting and it will hang here,
                  waiting for you.
                </p>
                <Link className="btn" to="/collections/all">
                  Browse the gallery
                </Link>
              </div>
            )}
          </div>

          <div className="gnote">
            <span>Your garland is kept on this device.</span>
            {works?.length ? (
              <a className="more" href={garlandEnquiry(email, works)}>
                Ask about these works <Arrow />
              </a>
            ) : (
              <Link className="more" to="/garlands">
                See the gallery’s own garlands <Arrow />
              </Link>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
