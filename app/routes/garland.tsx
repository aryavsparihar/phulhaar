import {useEffect, useState} from 'react';
import {Link} from 'react-router';
import type {Route} from './+types/garland';

export const meta: Route.MetaFunction = () => [
  {title: 'Your garland — Phulhaar Gallery'},
  // A private list of saved works has no business in a search result.
  {name: 'robots', content: 'noindex'},
];

/**
 * Your garland (brief 4.9): the works a visitor has saved by tapping the flower on them.
 *
 * It lives on the device until there is an account to attach it to, which is why this page reads
 * it in the browser rather than from a loader. On the live site the list moves to the customer
 * once they sign in and the device's list is merged into it, so that saving something before
 * signing in is never lost.
 *
 * Removing asks first. That is a deliberate small friction: a garland is built up over several
 * visits and an accidental tap on a phone would otherwise quietly undo that work.
 */

const STORE_KEY = 'phGarland';

interface SavedWork {
  handle: string;
  title: string;
  artist?: string;
  image?: string;
}

function readGarland(): SavedWork[] {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Anything stored by an older version of the site is skipped rather than trusted.
    return parsed.filter(
      (entry): entry is SavedWork =>
        typeof entry === 'object' &&
        entry !== null &&
        typeof (entry as SavedWork).handle === 'string' &&
        typeof (entry as SavedWork).title === 'string',
    );
  } catch {
    // Private browsing, cleared data, or a blocked store: an empty garland, not a broken page.
    return [];
  }
}

export default function Garland() {
  const [works, setWorks] = useState<SavedWork[] | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);

  // null until the browser has been read, so the page never flashes "empty" at someone who has
  // saved a dozen works.
  useEffect(() => setWorks(readGarland()), []);

  const remove = (handle: string) => {
    const next = (works ?? []).filter((work) => work.handle !== handle);
    setWorks(next);
    setRemoving(null);
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(next));
    } catch {
      // Nothing to do: the list is still right on screen for this visit.
    }
  };

  return (
    <div className="wrap">
      <header className="section trad-head">
        <p className="eyebrow">Your garland</p>
        <h1>The works you have strung together</h1>
        <p className="lede">
          Tap the flower on any work to add it here. Your garland is kept on
          this device until you sign in, and then it follows your account.
        </p>
      </header>

      {works === null ? (
        <p className="fine">Reading your garland…</p>
      ) : works.length === 0 ? (
        <div className="section prose">
          <p>Nothing strung yet.</p>
          <p>
            <Link className="btn" to="/collections/all">
              See the works
            </Link>
          </p>
        </div>
      ) : (
        <ul className="garland-list">
          {works.map((work) => (
            <li key={work.handle}>
              <Link to={`/products/${work.handle}`}>
                {work.image ? (
                  <img src={work.image} alt="" loading="lazy" />
                ) : (
                  <span className="garland-noimage" aria-hidden="true" />
                )}
                <strong>{work.title}</strong>
                {work.artist ? <span>{work.artist}</span> : null}
              </Link>

              {removing === work.handle ? (
                <p className="garland-confirm" role="alert">
                  Remove this work from your garland?
                  <button
                    type="button"
                    className="chip"
                    onClick={() => remove(work.handle)}
                  >
                    Remove
                  </button>
                  <button
                    type="button"
                    className="chip"
                    onClick={() => setRemoving(null)}
                  >
                    Keep it
                  </button>
                </p>
              ) : (
                <button
                  type="button"
                  className="garland-remove"
                  onClick={() => setRemoving(work.handle)}
                >
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      <section className="section prose">
        <h2>Share it with family</h2>
        <p>
          Sharing a garland gives whoever you send it to a view-only page: they
          can see the works and say which they love, and nothing can be changed
          or bought from it.
        </p>
        <p className="fine">
          Sharing needs the garland saved to an account, so it arrives with
          customer accounts.
        </p>
      </section>
    </div>
  );
}
