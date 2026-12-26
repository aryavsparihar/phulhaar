import {useState} from 'react';
import {useFetcher} from 'react-router';
import {Eyebrow} from '~/components/Ornaments';
import {useSectionText} from '~/components/SectionHead';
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
  const written = useSectionText('Every page', 'Letters from the gallery');
  const sending = fetcher.state !== 'idle';
  const result = fetcher.data;

  return (
    <section className="letters-band">
      <div className="wrap letters-row">
        <div className="letters-say">
          <Eyebrow>{written?.eyebrow || 'Letters from the gallery'}</Eyebrow>
          <h2 className="disp">
            {written?.heading ||
              'New works, the season’s garland and studio visits, by email'}
          </h2>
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
            <div className="letters-line">
              <label className="visually-hidden" htmlFor="letters-email">
                Email address
              </label>
              <input
                id="letters-email"
                className="field"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="Your email address"
                aria-invalid={result?.problem ? true : undefined}
              />
              <button className="btn" type="submit" disabled={sending}>
                {sending ? 'Adding you…' : 'Subscribe'}
              </button>
            </div>

            <label className="letters-tick">
              <input
                name="consent"
                type="checkbox"
                checked={consented}
                onChange={(event) => setConsented(event.target.checked)}
              />
              <span>{CONSENT_WORDING}</span>
            </label>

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
