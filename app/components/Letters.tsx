import {useState} from 'react';
import {useFetcher} from 'react-router';
import {CONSENT_WORDING, type SubscribeResult} from '~/routes/newsletter';

/**
 * "Letters from the gallery", the last band before the footer on every page (brief 4.1).
 *
 * A fetcher rather than a form that navigates, because subscribing should not take anyone away
 * from the work they were looking at — and on a page of artworks that is exactly what a full
 * submit would do.
 *
 * The consent tick is required rather than assumed. A pre-ticked box is not consent, and the
 * record kept server-side carries the wording that was on screen so that what was agreed to is
 * not a matter of memory.
 */
export function Letters() {
  const fetcher = useFetcher<SubscribeResult>();
  const [consented, setConsented] = useState(false);
  const sending = fetcher.state !== 'idle';
  const result = fetcher.data;

  return (
    <section className="letters">
      <div className="wrap letters-inner">
        <div className="letters-words">
          <p className="eyebrow">Letters from the gallery</p>
          <h2>New works, and the stories of the hands that made them</h2>
          <p>
            A letter when something arrives that we think you would want to see.
            Nothing else.
          </p>
        </div>

        {result?.ok ? (
          <p className="letters-thanks" role="status">
            You are on the list. Thank you.
          </p>
        ) : (
          <fetcher.Form
            method="post"
            action="/newsletter"
            className="letters-form"
          >
            <p className="field">
              <label htmlFor="letters-email">Email address</label>
              <input
                id="letters-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                aria-invalid={result?.problem ? true : undefined}
              />
            </p>

            <p className="field tick">
              <input
                id="letters-consent"
                name="consent"
                type="checkbox"
                checked={consented}
                onChange={(event) => setConsented(event.target.checked)}
              />
              <label htmlFor="letters-consent">{CONSENT_WORDING}</label>
            </p>

            <button className="btn" type="submit" disabled={sending}>
              {sending ? 'Adding you…' : 'Subscribe'}
            </button>

            {result?.problem ? (
              <p className="field-problem" role="alert">
                {result.problem}
              </p>
            ) : null}
          </fetcher.Form>
        )}
      </div>
    </section>
  );
}
