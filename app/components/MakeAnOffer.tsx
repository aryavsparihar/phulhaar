import {useEffect, useId, useRef, useState} from 'react';
import {
  offerMailto,
  offerProblem,
  type ArtworkFacts,
  type Offer,
} from '~/lib/artwork-page';

/**
 * "Make an offer" on a work (brief 4.6).
 *
 * The Help centre has told visitors this exists for some time, so the page should have it. The
 * dialog asks what an offer needs -- a number, and a way to answer it -- and then hands the whole
 * thing to the visitor's own mail client, the same way "Enquire about this work" does. Nothing is
 * posted here and nothing is stored: the brief rules out a ticket system, and an offer form that
 * wrote to us would be one.
 *
 * The amount is typed as digits with the rupee sign outside the field, so nobody has to guess
 * whether to include it, and grouping is shown under the field rather than fought with inside it.
 */
export function MakeAnOffer({
  work,
  email,
}: {
  work: ArtworkFacts;
  email: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [offer, setOffer] = useState<Offer>({
    amount: '',
    note: '',
    name: '',
    email: '',
  });
  const [problem, setProblem] = useState<string | null>(null);
  const ids = useId();

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (open && !node.open) node.showModal();
    if (!open && node.open) node.close();
  }, [open]);

  const listed = work.price
    ? new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: work.price.currencyCode,
        maximumFractionDigits: 0,
      }).format(Number(work.price.amount))
    : null;

  // Shown under the field as you type, so a number with the wrong number of zeros is obvious
  // before it is sent rather than after.
  const typed = Number(offer.amount.replace(/[^0-9.]/g, ''));
  const grouped =
    Number.isFinite(typed) && typed > 0
      ? new Intl.NumberFormat('en-IN', {
          style: 'currency',
          currency: 'INR',
          maximumFractionDigits: 0,
        }).format(typed)
      : null;

  function send(event: React.FormEvent) {
    event.preventDefault();
    const wrong = offerProblem(offer);
    setProblem(wrong);
    if (wrong) return;
    window.location.href = offerMailto(email, work, {
      ...offer,
      amount: String(typed),
    });
    setOpen(false);
  }

  return (
    <>
      <button
        className="btn btn-quiet"
        type="button"
        onClick={() => setOpen(true)}
      >
        Make an offer
      </button>

      <dialog
        className="offer"
        ref={dialog}
        aria-labelledby={`${ids}-title`}
        onClose={() => setOpen(false)}
      >
        <button
          className="offer-close"
          type="button"
          onClick={() => setOpen(false)}
        >
          <span className="visually-hidden">Close</span>
          <span aria-hidden="true">&times;</span>
        </button>

        <p className="eyebrow">Make an offer</p>
        <h2 id={`${ids}-title`}>{work.title}</h2>
        <p className="offer-lede">
          Have a price in mind? We will take your offer to{' '}
          {work.artist ?? 'the artist'} and come back to you with their answer.
        </p>

        <form onSubmit={send}>
          <div className="offer-amount">
            <label htmlFor={`${ids}-amount`}>Your offer</label>
            <div className="offer-amount-field">
              <span aria-hidden="true">₹</span>
              <input
                id={`${ids}-amount`}
                name="amount"
                inputMode="numeric"
                autoComplete="off"
                placeholder="00,000"
                value={offer.amount}
                onChange={(event) =>
                  setOffer({...offer, amount: event.target.value})
                }
              />
            </div>
            <p className="muted">
              {grouped ? `You are offering ${grouped}. ` : ''}
              {listed
                ? `Listed at ${listed}.`
                : 'This work has no listed price.'}
            </p>
          </div>

          <p className="offer-field">
            <label htmlFor={`${ids}-note`}>
              A note for the artist <span className="muted">(optional)</span>
            </label>
            <textarea
              id={`${ids}-note`}
              name="note"
              rows={3}
              placeholder="Where it would hang, or why it speaks to you"
              value={offer.note}
              onChange={(event) =>
                setOffer({...offer, note: event.target.value})
              }
            />
          </p>

          <div className="offer-who">
            <p className="offer-field">
              <label htmlFor={`${ids}-name`}>Your name</label>
              <input
                id={`${ids}-name`}
                name="name"
                autoComplete="name"
                value={offer.name}
                onChange={(event) =>
                  setOffer({...offer, name: event.target.value})
                }
              />
            </p>
            <p className="offer-field">
              <label htmlFor={`${ids}-email`}>Email</label>
              <input
                id={`${ids}-email`}
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={offer.email}
                onChange={(event) =>
                  setOffer({...offer, email: event.target.value})
                }
              />
            </p>
          </div>

          {problem ? (
            <p className="offer-problem" role="alert">
              {problem}
            </p>
          ) : null}

          <div className="offer-actions">
            <button
              className="offer-dismiss"
              type="button"
              onClick={() => setOpen(false)}
            >
              Not now
            </button>
            <span>
              <button className="btn" type="submit">
                Send my offer
              </button>
              <span className="muted">An offer is not a purchase</span>
            </span>
          </div>
        </form>
      </dialog>
    </>
  );
}
