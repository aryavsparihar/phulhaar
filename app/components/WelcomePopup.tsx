import {useEffect, useRef, useState} from 'react';
import {useFetcher} from 'react-router';
import {WELCOME_NOTICE, type SubscribeResult} from '~/routes/newsletter';

/**
 * The welcome card on Home (brief 4.2).
 *
 * Three rules from the brief, and each is a restraint rather than a feature:
 *
 * - **No discount.** It offers to show you new work, not to pay you to look.
 * - **Once per visitor.** A pop-up that returns on the second visit is not a welcome.
 * - **Never to someone already on the list**, which on the live site means a signed-in customer
 *   who is already subscribed.
 *
 * It waits five seconds, and it waits longer if a commission card is already open: two cards over
 * each other is how a visitor loses the thing they were actually doing.
 *
 * Every word here comes from the `Site · Welcome pop-up` metaobject once the admin is filled in
 * (brief 3.1), including whether it appears at all and how long it waits. These are the seed.
 */

const SEEN_KEY = 'phWelcomeSeen';

export interface WelcomeCopy {
  on: boolean;
  delaySeconds: number;
  eyebrow: string;
  heading: string;
  text: string;
  emailPlaceholder: string;
  buttonLabel: string;
  dismissLabel: string;
  thanksHeading: string;
  thanksText: string;
}

export const WELCOME_SEED: WelcomeCopy = {
  on: true,
  delaySeconds: 5,
  eyebrow: 'Welcome to Phulhaar',
  heading: 'Be the first to see new works',
  text: 'Original works by artists across India, sent to you as they arrive, with the stories of the hands that made them.',
  emailPlaceholder: 'Email address',
  buttonLabel: 'Join the list',
  dismissLabel: 'Not now',
  thanksHeading: 'You are on the list',
  thanksText:
    'We will write when something arrives that we think you would want to see.',
};

function alreadySeen(): boolean {
  try {
    return window.localStorage.getItem(SEEN_KEY) === '1';
  } catch {
    // Private browsing or blocked storage: treat it as seen rather than showing it every visit.
    return true;
  }
}

function markSeen(): void {
  try {
    window.localStorage.setItem(SEEN_KEY, '1');
  } catch {
    // Nothing to do; it will not be shown again this visit either way.
  }
}

export function WelcomePopup({
  copy = WELCOME_SEED,
  subscribed = false,
}: {
  copy?: WelcomeCopy;
  /** True for a signed-in customer already on the list, who should never see this. */
  subscribed?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const fetcher = useFetcher<SubscribeResult>();
  const done = fetcher.data?.ok === true;

  useEffect(() => {
    if (!copy.on || subscribed || alreadySeen()) return;

    const timer = setTimeout(
      () => {
        // A commission card is already over the page; this one waits rather than stacking.
        if (document.querySelector('dialog[open]')) return;
        setOpen(true);
        markSeen();
      },
      Math.max(0, copy.delaySeconds) * 1000,
    );

    return () => clearTimeout(timer);
  }, [copy.delaySeconds, copy.on, subscribed]);

  // showModal rather than the open attribute: it is what traps focus and takes Escape.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  if (!copy.on || subscribed) return null;

  return (
    <dialog
      ref={dialogRef}
      className="welcome"
      aria-labelledby="welcome-heading"
      onClose={() => setOpen(false)}
    >
      <button
        type="button"
        className="welcome-close"
        onClick={() => setOpen(false)}
        aria-label="Close"
      >
        ×
      </button>

      {done ? (
        <div className="welcome-done">
          <h2 id="welcome-heading">{copy.thanksHeading}</h2>
          <p>{copy.thanksText}</p>
          <button type="button" className="btn" onClick={() => setOpen(false)}>
            Back to the works
          </button>
        </div>
      ) : (
        <fetcher.Form method="post" action="/newsletter">
          {/* Tells the server which wording was on screen, since the two places differ. */}
          <input type="hidden" name="source" value="welcome" />

          <img
            className="welcome-mark"
            src="/brand/phulhaar-logo.png"
            alt="Phulhaar"
            width="260"
            height="105"
          />
          <hr className="welcome-rule" />

          <p className="eyebrow">{copy.eyebrow}</p>
          <h2 id="welcome-heading">{copy.heading}</h2>
          <p className="welcome-text">{copy.text}</p>

          <div className="welcome-row">
            <label className="visually-hidden" htmlFor="welcome-email">
              Email address
            </label>
            <input
              id="welcome-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder={copy.emailPlaceholder}
            />
            <button
              className="btn"
              type="submit"
              disabled={fetcher.state !== 'idle'}
            >
              {copy.buttonLabel}
            </button>
          </div>

          {fetcher.data?.problem ? (
            <p className="field-problem" role="alert">
              {fetcher.data.problem}
            </p>
          ) : null}

          <button
            type="button"
            className="welcome-dismiss"
            onClick={() => setOpen(false)}
          >
            {copy.dismissLabel}
          </button>

          {/*
            No tick box here, as the design has it (C06) and the brief separates the two: the band
            before the footer asks for one, the welcome card carries this line instead.
          */}
          <p className="welcome-fine">{WELCOME_NOTICE}</p>
        </fetcher.Form>
      )}
    </dialog>
  );
}
