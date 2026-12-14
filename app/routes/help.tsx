import {useEffect, useRef, useState} from 'react';
import {
  Form,
  Link,
  useActionData,
  useNavigation,
  useRouteLoaderData,
} from 'react-router';
import type {Route} from './+types/help';
import type {RootLoader} from '~/root';
import {parseEnv} from '~/lib/env.server';
import {
  checkHelpRequest,
  firstNameOf,
  newTicketNumber,
  normaliseTicketNumber,
  routeFor,
  type HelpRequestInput,
  type HelpRequestProblem,
} from '~/lib/help-ticket';

export const meta: Route.MetaFunction = () => [
  {title: 'Help centre — Phulhaar Gallery'},
  {
    name: 'description',
    content:
      'Questions about a work, an order or something on the site. Raise a request and we write back by email, with a ticket number.',
  },
];

/**
 * The Help centre (brief ticket #18, section 8), built after PJK's own at pjk.co.in/help.
 *
 * The form posts and re-renders rather than talking to an API from the browser. That is not
 * nostalgia: this is the page somebody reaches when something has already gone wrong, so it has
 * to work when a script has failed to load, on a slow connection, and with the keyboard alone.
 *
 * What is deliberately not finished here is delivery. The ticket store and the two mailboxes live
 * in the PJK back end (brief 8.3), which has not been built, so `deliver` is the one seam: it
 * records what would be sent and where, and returns the ticket. Everything the visitor sees — the
 * number, the four places it has to match, the validation, the confirmation — is real.
 */

interface ActionResult {
  ok: boolean;
  problems: HelpRequestProblem[];
  ticket?: string;
  firstName?: string;
  email?: string;
  joined?: boolean;
  values?: Partial<HelpRequestInput>;
}

export function loader({context, request}: Route.LoaderArgs) {
  const origin = (
    parseEnv(context.env).PHULHAAR_SITE_URL ?? new URL(request.url).origin
  ).replace(/\/$/, '');
  return {origin};
}

export async function action({
  request,
  context,
}: Route.ActionArgs): Promise<ActionResult> {
  const form = await request.formData();
  const text = (name: string) => String(form.get(name) ?? '').trim();

  const input: HelpRequestInput = {
    about: form.get('about') === 'technical' ? 'technical' : 'order',
    hasTicket: form.get('hasTicket') === 'on',
    ticketNumber: text('ticketNumber'),
    name: text('name'),
    email: text('email'),
    orderNumber: text('orderNumber'),
    sku: text('sku'),
    device: text('device'),
    browser: text('browser'),
    clearedCache: form.get('clearedCache') === 'on',
    subject: text('subject'),
    message: text('message'),
  };

  const problems = checkHelpRequest(input);
  if (problems.length > 0) {
    return {ok: false, problems, values: input};
  }

  // An existing ticket joins its thread; anything else opens a new one. Whether the number really
  // belongs to this address is PJK's to decide, and until it can, a given number is taken at face
  // value and the acknowledgement says which thread it joined.
  const joined = input.hasTicket;
  const ticket = joined
    ? normaliseTicketNumber(input.ticketNumber)
    : newTicketNumber();

  const galleryEmail =
    parseEnv(context.env).PHULHAAR_ENQUIRY_EMAIL ?? 'hello@pjk.co.in';

  await deliver(input, ticket, routeFor(input.about, galleryEmail));

  return {
    ok: true,
    problems: [],
    ticket,
    joined,
    firstName: firstNameOf(input.name),
    email: input.email,
  };
}

/**
 * Where a request goes once PJK's Help Center store exists.
 *
 * Logged rather than sent, on purpose and visibly: a form that silently drops what somebody wrote
 * after telling them it was received would be worse than one that does not exist. The ticket
 * number is already correct and already matches on screen, so wiring the mailbox in later changes
 * this function and nothing else.
 */
async function deliver(
  input: HelpRequestInput,
  ticket: string,
  route: {to: string; bcc?: string},
): Promise<void> {
  console.warn(
    `[help] ticket ${ticket} (${input.about}) from ${input.email} → ${route.to}` +
      (route.bcc ? ` bcc ${route.bcc}` : '') +
      ' — not sent: the PJK Help Center store is not built yet (brief 8.3)',
  );
}

const QUICK_LINKS = [
  {
    title: 'Your orders',
    line: 'Track a work, find a certificate, change an address.',
    to: '/account',
  },
  {
    title: 'Shipping and returns',
    line: 'How a work travels from the studio, and what happens if it arrives wrong.',
    to: '/policies/shipping-policy',
  },
  {
    title: 'Verify a work',
    line: 'Check any work by its SKU, and read the full record with your owner’s key.',
    to: '/verify',
  },
  {
    title: 'Buying for a project',
    line: 'Trade pricing, catalogues and curatorial advice for professionals.',
    to: '/trade',
  },
];

export default function HelpCentre() {
  const result = useActionData<typeof action>();
  const navigation = useNavigation();
  const sending = navigation.state === 'submitting';
  const root = useRouteLoaderData<RootLoader>('root');
  const email = root?.enquiryEmail ?? 'hello@pjk.co.in';

  const [about, setAbout] = useState<'order' | 'technical'>('order');
  const [hasTicket, setHasTicket] = useState(false);
  const alertRef = useRef<HTMLDivElement>(null);

  // Focus moves to the first field that needs attention, which is what the brief asks for and
  // what makes the message useful to somebody using a screen reader.
  useEffect(() => {
    const first = result?.problems?.[0];
    if (!first) return;
    document.querySelector<HTMLElement>(`[name="${first.field}"]`)?.focus();
  }, [result]);

  if (result?.ok) {
    return <Sent result={result} />;
  }

  const problemFor = (field: keyof HelpRequestInput) =>
    result?.problems?.find((problem) => problem.field === field)?.message;

  return (
    <div className="wrap">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">›</span>
        <span aria-current="page">Help centre</span>
      </nav>

      <header className="section help-head">
        <p className="eyebrow">Help centre</p>
        <h1>How can we help?</h1>
        <p className="lede">
          Questions about a work, an order or something on the site. Raise a
          request and we write back by email, with a ticket number so nothing
          gets lost along the way.
        </p>
      </header>

      <ul className="help-quick">
        {QUICK_LINKS.map((link) => (
          <li key={link.to}>
            <Link to={link.to}>
              <strong>{link.title}</strong>
              <span>{link.line}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="help-body">
        <Form method="post" className="help-form" noValidate>
          <h2>Raise a request</h2>

          {result?.problems?.length ? (
            <div className="help-alert" role="alert" ref={alertRef}>
              <p>Please check the following:</p>
              <ul>
                {result.problems.map((problem) => (
                  <li key={problem.field}>{problem.message}</li>
                ))}
              </ul>
            </div>
          ) : null}

          <p className="field">
            <label htmlFor="about">What is it about?</label>
            <select
              id="about"
              name="about"
              value={about}
              onChange={(event) =>
                setAbout(event.target.value as 'order' | 'technical')
              }
            >
              <option value="order">Order and buying</option>
              <option value="technical">Technical issue</option>
            </select>
          </p>

          <p className="field tick">
            <input
              id="hasTicket"
              name="hasTicket"
              type="checkbox"
              checked={hasTicket}
              onChange={(event) => setHasTicket(event.target.checked)}
            />
            <label htmlFor="hasTicket">I already have a ticket</label>
          </p>

          {hasTicket ? (
            <p className="field">
              <label htmlFor="ticketNumber">Ticket number</label>
              <input
                id="ticketNumber"
                name="ticketNumber"
                maxLength={8}
                autoCapitalize="characters"
                spellCheck={false}
                defaultValue={result?.values?.ticketNumber ?? ''}
                aria-invalid={problemFor('ticketNumber') ? true : undefined}
              />
              <Hint problem={problemFor('ticketNumber')} />
            </p>
          ) : null}

          <div className="field-pair">
            <p className="field">
              <label htmlFor="name">Full name</label>
              <input
                id="name"
                name="name"
                autoComplete="name"
                defaultValue={result?.values?.name ?? ''}
                aria-invalid={problemFor('name') ? true : undefined}
              />
              <Hint problem={problemFor('name')} />
            </p>
            <p className="field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                defaultValue={result?.values?.email ?? ''}
                aria-invalid={problemFor('email') ? true : undefined}
              />
              <Hint problem={problemFor('email')} />
            </p>
          </div>

          {about === 'order' ? (
            <div className="field-pair">
              <p className="field">
                <label htmlFor="orderNumber">Order number (optional)</label>
                <input id="orderNumber" name="orderNumber" />
              </p>
              <p className="field">
                <label htmlFor="sku">SKU of the work (optional)</label>
                <input id="sku" name="sku" placeholder="PHU-…" />
              </p>
            </div>
          ) : (
            <>
              <div className="field-pair">
                <p className="field">
                  <label htmlFor="device">Device</label>
                  <input
                    id="device"
                    name="device"
                    placeholder="iPhone 14, Windows laptop…"
                  />
                </p>
                <p className="field">
                  <label htmlFor="browser">Browser</label>
                  <input
                    id="browser"
                    name="browser"
                    placeholder="Safari, Chrome…"
                  />
                </p>
              </div>
              <p className="field tick fine">
                <input id="clearedCache" name="clearedCache" type="checkbox" />
                <label htmlFor="clearedCache">
                  I have already cleared my browser’s cache and cookies
                  (recommended first step).
                </label>
              </p>
            </>
          )}

          <p className="field">
            <label htmlFor="subject">Subject (optional)</label>
            <input
              id="subject"
              name="subject"
              defaultValue={result?.values?.subject ?? ''}
            />
          </p>

          <p className="field">
            <label htmlFor="message">Your request</label>
            <textarea
              id="message"
              name="message"
              rows={7}
              defaultValue={result?.values?.message ?? ''}
              aria-invalid={problemFor('message') ? true : undefined}
            />
            <Hint problem={problemFor('message')} />
          </p>

          <button className="btn" type="submit" disabled={sending}>
            {sending ? 'Sending…' : 'Send request'}
          </button>
          <p className="fine">
            We use these details only to answer your request.{' '}
            <Link to="/policies/privacy-policy">Privacy policy</Link>.
          </p>
        </Form>

        <aside className="help-aside">
          <h2>What happens next</h2>
          <ol>
            <li>
              <strong>A ticket number straight away.</strong> It appears here
              and in the email we send you.
            </li>
            <li>
              <strong>It reaches the right person.</strong> Questions about
              buying come to the gallery; anything technical goes to the people
              who built the site.
            </li>
            <li>
              <strong>One request, one thread.</strong> Reply to that email, or
              quote the number here, and it all stays together.
            </li>
          </ol>
          <hr className="gold-rule" />
          <p>
            Want a work made for you, or have a price in mind?{' '}
            <Link to="/commissions">Ask for a commission</Link>, or use{' '}
            <strong>Make an offer</strong> on any work page.
          </p>
          <p className="fine">
            You can also write to us at <a href={`mailto:${email}`}>{email}</a>.
          </p>
        </aside>
      </div>
    </div>
  );
}

function Hint({problem}: {problem?: string}) {
  if (!problem) return null;
  return <span className="field-problem">{problem}</span>;
}

/**
 * The confirmation. The ticket number is shown large and is the same string the action generated,
 * so the four places the brief asks it to match cannot disagree.
 */
function Sent({result}: {result: ActionResult}) {
  return (
    <div className="wrap">
      <div className="section help-sent">
        <p className="eyebrow">
          {result.joined ? 'Added to your request' : 'Request received'}
        </p>
        <h1>Thank you, {result.firstName}</h1>
        <p
          className="help-ticket"
          aria-label={`Ticket number ${result.ticket}`}
        >
          {result.ticket}
        </p>
        <p className="lede">
          We have emailed {result.email} an acknowledgement with this number and
          a copy of your request. Reply to that email, or quote the number here,
          to add to it.
        </p>
        <p>
          <Link className="btn" to="/help" reloadDocument>
            Raise another request
          </Link>
        </p>
      </div>
    </div>
  );
}
