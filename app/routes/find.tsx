import {useState} from 'react';
import {Form, Link, useSearchParams} from 'react-router';
import type {Route} from './+types/find';
import {useUnit} from '~/components/Units';
import {fromInputValue, toInputValue} from '~/lib/measure';
import {KINDS, kindUrl, MOODS, handleOf} from '~/lib/navigation';
import {filtersFromReading, readingChips, readRequest} from '~/lib/feeling';

/** The three the design offers, which between them show what the reader can do. */
const EXAMPLES = [
  'Sunshine in my bedroom, coffee at dusk',
  'The blue one with the peacock',
  'Calm and large for a dark hallway',
];

export const meta: Route.MetaFunction = () => [
  {title: 'Find a work — Phulhaar Gallery'},
  {
    name: 'description',
    content:
      'Remember a feeling, a moment or a colour? That is enough. Describe what you are after, fit a work to your wall, or browse.',
  },
];

/**
 * Find a work (brief 4.2): three ways in, for someone who does not know what they want.
 *
 * **Describe it** is the feeling search. The part that makes it work — turning a picture and a
 * sentence into numbers in the same space, so "the colour of monsoon evenings" finds a dark blue
 * rain painting nobody described that way — is a service in the PJK back end (brief 7) that is
 * not built. Until it is, this hands the words to the site's own search, which matches titles,
 * artists, traditions and tags. That is honestly less, and the page says so rather than implying
 * a cleverness it does not yet have.
 *
 * **Fits a wall** is arithmetic, and it works today: the usual hanging guide is that a work sits
 * at about two-thirds the width of the furniture under it, or about three-quarters of a bare
 * wall. Those two numbers answer most of the question people are really asking.
 *
 * **Browse** is for when none of that helps and you would rather just look.
 */

type Mode = 'describe' | 'wall' | 'browse';

/** The rules of thumb, kept here so the page and the gallery's "Fits above" agree. */
export const WALL_SHARE = 0.75;
export const FURNITURE_SHARE = 0.66;

export function suggestedWidthCm(
  spaceCm: number,
  against: 'wall' | 'furniture',
): number {
  const share = against === 'wall' ? WALL_SHARE : FURNITURE_SHARE;
  return Math.round(spaceCm * share);
}

export default function Find() {
  const [params] = useSearchParams();
  const initial = (params.get('mode') as Mode) ?? 'describe';
  const [mode, setMode] = useState<Mode>(
    ['describe', 'wall', 'browse'].includes(initial) ? initial : 'describe',
  );
  const {unit, length} = useUnit();
  /*
   * Held in centimetres, not as the typed string. The first version kept the string, so flipping
   * the switch quietly reread "180" as 180 inches and the answer jumped to a wall four and a half
   * metres wide. The measurement is a fact about a room and should not change because the visitor
   * changed how they want to read it; only the number shown does.
   */
  const [spaceCm, setSpaceCm] = useState<number | null>(null);
  const [against, setAgainst] = useState<'wall' | 'furniture'>('furniture');
  const [asked, setAsked] = useState('');

  const reading = readRequest(asked);
  const chips = readingChips(reading);
  const narrowed = filtersFromReading(reading);

  const suggested = spaceCm ? suggestedWidthCm(spaceCm, against) : null;

  return (
    <div className="wrap">
      <header className="section find-head">
        <p className="eyebrow">Find a work</p>
        <h1>Remember a feeling, a moment or a colour? That is enough.</h1>
      </header>

      <div
        className="find-modes"
        role="tablist"
        aria-label="Ways to find a work"
      >
        {(
          [
            ['describe', 'Describe it'],
            ['wall', 'Fits a wall'],
            ['browse', 'Browse'],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={mode === value}
            className={`find-tab${mode === value ? ' is-on' : ''}`}
            onClick={() => setMode(value)}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === 'describe' ? (
        <section className="find-panel find-describe">
          <Form
            action="/search"
            method="get"
            role="search"
            className="find-ask"
          >
            <label className="visually-hidden" htmlFor="describe">
              What should it feel like, or what do you remember?
            </label>
            <input
              id="describe"
              name="q"
              value={asked}
              onChange={(event) => setAsked(event.target.value)}
              placeholder="something calm for a dark hallway"
            />
            <button className="btn" type="submit">
              Search
            </button>
          </Form>

          <div className="find-try">
            <span className="find-try-label">Try</span>
            <ul>
              {EXAMPLES.map((example) => (
                <li key={example}>
                  <button
                    type="button"
                    className={`chip${asked === example ? ' is-on' : ''}`}
                    onClick={() => setAsked(example)}
                  >
                    {example}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/*
            Showing the reading is the honest part. A search that quietly guesses is impossible to
            argue with; one that says what it heard can be corrected — and the blanks tell the
            visitor what else they could say.
          */}
          {asked.trim() ? (
            <div className="find-read">
              <p className="find-read-head">
                <span className="eyebrow">How we read it</span>
              </p>
              <ul className="find-read-chips">
                {chips.map((chip) => (
                  <li
                    key={chip.label}
                    className={chip.given ? 'is-given' : undefined}
                  >
                    <span>{chip.label}</span>
                    {chip.value}
                  </li>
                ))}
              </ul>
              {Object.keys(narrowed).length > 0 ? (
                <p>
                  <Link
                    className="btn"
                    to={`/collections/all?${new URLSearchParams(narrowed).toString()}`}
                  >
                    See works that match
                  </Link>
                </p>
              ) : null}
            </div>
          ) : null}

          <p className="fine">
            This reads your words into the gallery’s own vocabulary and searches
            titles, artists, traditions and tags. The search that also reads a
            work’s picture and the artist’s own words, and learns from what
            people open and save, is being built in the PJK back end.
          </p>
        </section>
      ) : null}

      {mode === 'wall' ? (
        <section className="find-panel">
          <p className="field">
            <label htmlFor="space">
              How wide is the {against === 'wall' ? 'wall' : 'furniture'}?
            </label>
            <input
              id="space"
              name="space"
              inputMode="decimal"
              value={toInputValue(spaceCm, unit)}
              onChange={(event) =>
                setSpaceCm(fromInputValue(event.target.value, unit))
              }
              placeholder={unit === 'cm' ? '180' : '71'}
            />
            <span className="fine">
              Measured in {unit === 'cm' ? 'centimetres' : 'inches'}.
            </span>
          </p>

          <div className="find-against">
            {(
              [
                ['furniture', 'Above a sofa, bed or console'],
                ['wall', 'On a bare wall'],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={`chip${against === value ? ' is-on' : ''}`}
                aria-pressed={against === value}
                onClick={() => setAgainst(value)}
              >
                {label}
              </button>
            ))}
          </div>

          {suggested ? (
            <div className="find-answer" role="status">
              <p>
                Look for a work about{' '}
                <strong>{length(suggested, {asFeet: false})}</strong> wide.
              </p>
              <p className="fine">
                The usual guide is about{' '}
                {against === 'wall' ? 'three-quarters' : 'two-thirds'} the width
                of the {against === 'wall' ? 'wall' : 'furniture'} below it,
                hung with its centre at about 150 cm.
              </p>
              <p>
                <Link
                  className="btn"
                  to={`/collections/all?maxwidth=${Math.round(suggested * 1.15)}&minwidth=${Math.round(suggested * 0.85)}`}
                >
                  See works that fit
                </Link>
              </p>
            </div>
          ) : (
            <p className="fine">
              Type a width and we will say what size to look for.
            </p>
          )}
        </section>
      ) : null}

      {mode === 'browse' ? (
        <section className="find-panel">
          <h2>By kind</h2>
          <ul className="find-chips">
            {KINDS.map((kind) => (
              <li key={kind.slug}>
                <Link className="chip" to={kindUrl(kind.slug)}>
                  {kind.label}
                </Link>
              </li>
            ))}
          </ul>

          <h2>By mood</h2>
          <ul className="find-chips">
            {MOODS.map((mood) => (
              <li key={mood}>
                <Link
                  className="chip"
                  to={`/collections/all?mood=${handleOf(mood)}`}
                >
                  {mood}
                </Link>
              </li>
            ))}
          </ul>

          <h2>By price</h2>
          <ul className="find-chips">
            {[10000, 30000, 60000].map((under) => (
              <li key={under}>
                <Link className="chip" to={`/collections/all?under=${under}`}>
                  Under ₹{under.toLocaleString('en-IN')}
                </Link>
              </li>
            ))}
          </ul>

          <h2>By place</h2>
          <p>
            <Link className="btn" to="/traditions">
              Open the map
            </Link>
          </p>
        </section>
      ) : null}
    </div>
  );
}
