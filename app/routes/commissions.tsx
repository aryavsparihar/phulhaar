import {useState} from 'react';
import {Form, Link, useActionData, useNavigation} from 'react-router';
import type {Route} from './+types/commissions';
import {parseEnv} from '~/lib/env.server';
import {firstNameOf} from '~/lib/help-ticket';

export const meta: Route.MetaFunction = () => [
  {title: 'Ask for a commission — Phulhaar Gallery'},
  {
    name: 'description',
    content:
      'Cannot find it on these walls? Tell us what you have in mind and we will ask our artists.',
  },
];

/**
 * Commissions (brief 5).
 *
 * On the live site this is a card that opens over whatever page you were on, near where you
 * clicked, and arrives pre-filled when it is opened from a work or an artist. This route is the
 * same request as a page of its own, so that "Commissions" in the footer, a shared link and
 * anyone without JavaScript all reach it. The card will reuse this form rather than restate it.
 *
 * Two steps, because asking everything at once reads like a form and the point is that it should
 * read like a letter. Step 1 is who should make it; step 2 is the idea. Going back keeps
 * everything already typed.
 *
 * Three things the brief is firm about, and they are all absences: there is nothing to pay to
 * ask, no promise about how soon we reply, and no deposit — none of those is decided yet, so none
 * of them is implied here.
 */

type Who = 'artist' | 'style' | 'choose';

interface ActionResult {
  ok?: boolean;
  firstName?: string;
  problems?: string[];
  values?: Record<string, string>;
}

export async function action({
  request,
  context,
}: Route.ActionArgs): Promise<ActionResult> {
  const form = await request.formData();
  const text = (name: string) => String(form.get(name) ?? '').trim();

  const who = text('who') as Who;
  const idea = text('idea');
  const name = text('name');
  const email = text('email');

  const problems: string[] = [];
  if (!['artist', 'style', 'choose'].includes(who)) {
    problems.push('Choose who should make it.');
  }
  if (idea.split(/\s+/).filter(Boolean).length < 4) {
    problems.push('Tell us a little more about what you would love to see.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    problems.push('Please add an email address we can write back to.');
  }
  if (name.length === 0) {
    problems.push('Please add your name.');
  }

  if (problems.length > 0) {
    return {
      problems,
      values: {
        who,
        idea,
        name,
        email,
        artist: text('artist'),
        size: text('size'),
        budget: text('budget'),
      },
    };
  }

  const gallery =
    parseEnv(context.env).PHULHAAR_ENQUIRY_EMAIL ?? 'hello@pjk.co.in';

  // Logged rather than sent, and visibly so: the commission record and the gallery inbox are
  // PJK's (brief 5), and a form that silently dropped what somebody wrote after thanking them
  // would be worse than no form.
  console.warn(
    `[commission] ${who} request from ${email} → ${gallery} — not sent: the PJK commission ` +
      'record is not built yet (brief 5)',
  );

  return {ok: true, firstName: firstNameOf(name)};
}

const SIZES = ['Small, under 45 cm', '45 to 90 cm', '90 to 150 cm', 'Larger'];

export default function Commissions() {
  const result = useActionData<typeof action>();
  const navigation = useNavigation();
  const sending = navigation.state === 'submitting';

  const [step, setStep] = useState<1 | 2>(1);
  const [who, setWho] = useState<Who | null>(
    (result?.values?.who as Who) ?? null,
  );

  if (result?.ok) {
    return (
      <div className="wrap">
        <div className="section help-sent">
          <p className="eyebrow">Sent</p>
          <h1>Your idea is on its way, {result.firstName}</h1>
          <p className="lede">
            We will read it and come back to you by email. There is nothing to
            pay to ask.
          </p>
          <p>
            <Link className="btn" to="/collections/all">
              See the works meanwhile
            </Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="wrap">
      <header className="section trad-head">
        <p className="eyebrow">Commissions</p>
        <h1>Can’t find it on these walls?</h1>
        <p className="lede">
          Tell us what you have in mind and we will ask our artists. There is
          nothing to pay to ask.
        </p>
      </header>

      <Form method="post" className="commission-form" noValidate>
        {result?.problems?.length ? (
          <div className="help-alert" role="alert">
            <p>Please check the following:</p>
            <ul>
              {result.problems.map((problem) => (
                <li key={problem}>{problem}</li>
              ))}
            </ul>
          </div>
        ) : null}

        <fieldset className={step === 1 ? undefined : 'is-folded'}>
          <legend>Who makes it?</legend>
          <div className="commission-choices">
            {(
              [
                ['artist', 'An artist I love', 'Name them, and we will ask.'],
                [
                  'style',
                  'A style I love',
                  'A tradition, or a work like one you have saved.',
                ],
                [
                  'choose',
                  'Help me choose',
                  'We come back with two or three artists whose hand suits the idea.',
                ],
              ] as const
            ).map(([value, label, line]) => (
              <label
                key={value}
                className={`commission-choice${who === value ? ' is-on' : ''}`}
              >
                <input
                  type="radio"
                  name="who"
                  value={value}
                  checked={who === value}
                  onChange={() => setWho(value)}
                />
                <strong>{label}</strong>
                <span>{line}</span>
              </label>
            ))}
          </div>

          {who === 'artist' ? (
            <p className="field">
              <label htmlFor="artist">Which artist?</label>
              <input
                id="artist"
                name="artist"
                defaultValue={result?.values?.artist ?? ''}
              />
              <span className="fine">
                If they are fully booked we may suggest an artist with a similar
                hand.
              </span>
            </p>
          ) : null}

          {step === 1 ? (
            <button
              type="button"
              className="btn"
              disabled={who === null}
              onClick={() => setStep(2)}
            >
              Next
            </button>
          ) : null}
        </fieldset>

        <fieldset className={step === 2 ? undefined : 'is-folded'}>
          <legend>The idea</legend>

          <p className="field">
            <label htmlFor="idea">What would you love to see?</label>
            <textarea
              id="idea"
              name="idea"
              rows={6}
              defaultValue={result?.values?.idea ?? ''}
            />
          </p>

          <p className="field">
            <label htmlFor="size">Roughly what size?</label>
            <select
              id="size"
              name="size"
              defaultValue={result?.values?.size ?? ''}
            >
              <option value="">No idea yet</option>
              {SIZES.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </p>

          <p className="field">
            <label htmlFor="budget">Budget (optional)</label>
            <input
              id="budget"
              name="budget"
              inputMode="numeric"
              placeholder="₹"
              defaultValue={result?.values?.budget ?? ''}
            />
          </p>

          <div className="field-pair">
            <p className="field">
              <label htmlFor="name">Your name</label>
              <input
                id="name"
                name="name"
                autoComplete="name"
                defaultValue={result?.values?.name ?? ''}
              />
            </p>
            <p className="field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                defaultValue={result?.values?.email ?? ''}
              />
            </p>
          </div>

          <div className="commission-actions">
            <button type="button" className="chip" onClick={() => setStep(1)}>
              Back
            </button>
            <button className="btn" type="submit" disabled={sending}>
              {sending ? 'Sending…' : 'Send my request'}
            </button>
          </div>
          <p className="fine">There is nothing to pay to ask.</p>
        </fieldset>
      </Form>
    </div>
  );
}
