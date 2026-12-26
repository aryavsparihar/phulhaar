import {useEffect, useState} from 'react';
import {
  Form,
  Link,
  useActionData,
  useLoaderData,
  useNavigation,
} from 'react-router';
import type {Route} from './+types/help';
import {Crumbs} from '~/components/Crumbs';
import {TiedKnot} from '~/components/FollowArtist';
import {Eyebrow} from '~/components/Ornaments';
import {parseEnv} from '~/lib/env.server';
import {
  checkHelpRequest,
  firstNameOf,
  newTicketNumber,
  normaliseTicketNumber,
  type HelpRequestInput,
  type HelpRequestProblem,
} from '~/lib/help-ticket';
import {helpQuickLinks} from '~/lib/lists.server';
import {helpMailto} from '~/lib/request-mail';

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
 * The form posts and re-renders rather than talking to an API from the browser. This is the page
 * somebody reaches when something has already gone wrong, so it has to work when a script has
 * failed to load, on a slow connection, and with the keyboard alone.
 *
 * The ticket store and its mailboxes live in the PJK back end (brief 8.3), which is not built yet.
 * Until it is, the visitor sends the request from their own email, already addressed and filled
 * in, and the page says so rather than claiming to have sent anything.
 */

interface ActionResult {
  ok: boolean;
  problems: HelpRequestProblem[];
  ticket?: string;
  firstName?: string;
  /** The request as a letter, for the visitor to send from their own email. */
  mailto?: string;
  joined?: boolean;
  values?: Partial<HelpRequestInput>;
}

export async function loader({context}: Route.LoaderArgs) {
  return {links: await helpQuickLinks(context.storefront)};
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

  return {
    ok: true,
    problems: [],
    ticket,
    joined,
    firstName: firstNameOf(input.name),
    mailto: helpMailto(galleryEmail, ticket, input),
  };
}

/** One small picture per quick link, in the design's order; any the gallery adds reuse the first. */
const QUICK_ICONS = [
  'M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zM4 7.5l8 4.5 8-4.5M12 12v9',
  'M3 6h11v10H3zM14 9h4l3 3.5V16h-7M7 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM17 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  'M12 3l7 3v5.5c0 4.6-3 7.8-7 9.5-4-1.7-7-4.9-7-9.5V6l7-3zM9 12l2 2 4-4.5',
  'M4 20V9l8-5 8 5v11M9 20v-7h6v7',
];

const WHAT_NEXT = [
  {
    title: 'A ticket number, straight away',
    line: 'It appears here as soon as you finish the form, and it goes in the subject of your email to us.',
  },
  {
    title: 'It reaches the right person',
    line: 'Orders and buying go to the gallery. Anything not working on the site goes to the people who build it as well.',
  },
  {
    title: 'One request, one thread',
    line: 'Reply to our email, or tick “I already have a ticket” here, and your message joins the same request.',
  },
];

export default function HelpCentre() {
  const result = useActionData<typeof action>();
  const {links} = useLoaderData<typeof loader>();

  return (
    <>
      <Crumbs here="Help centre" />
      <section>
        <div className="wrap help-top">
          <div className="help-head">
            <Eyebrow>Help centre</Eyebrow>
            <h1 className="disp">How can we help?</h1>
            <p className="lede">
              Questions about a work, an order or something on the site. Raise a
              request and we write back by email, with a ticket number so
              nothing gets lost along the way.
            </p>
          </div>
          <div className="hcquick">
            {links.map((link, index) => (
              <Link key={link.to} to={link.to} className="hcq">
                <span className="hcqi">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d={QUICK_ICONS[index] ?? QUICK_ICONS[0]} />
                  </svg>
                </span>
                <b>{link.title}</b>
                <span>{link.line}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="lined" id="raise">
        <div className="wrap help-body">
          <div className="help-main">
            {result?.ok ? <Ready result={result} /> : <RequestForm />}
          </div>
          <aside className="help-aside" aria-label="What happens next">
            <span className="rk">What happens next</span>
            {WHAT_NEXT.map((item) => (
              <div key={item.title} className="acpanel">
                <span className="disp">{item.title}</span>
                <span className="acpanel-line">{item.line}</span>
              </div>
            ))}
            <p className="acnote">
              Want a work made for you, or have a price in mind?{' '}
              <Link className="hclink" to="/commissions">
                Ask for a commission
              </Link>
              , or use “Make an offer” on any work page.
            </p>
          </aside>
        </div>
      </section>
    </>
  );
}

function RequestForm() {
  const result = useActionData<typeof action>();
  const navigation = useNavigation();
  const values = result?.values;
  const [about, setAbout] = useState(values?.about ?? 'order');
  const [hasTicket, setHasTicket] = useState(values?.hasTicket ?? false);

  // Focus moves to the first field that needs attention, which is what makes the message useful
  // to somebody using a screen reader.
  useEffect(() => {
    const first = result?.problems?.[0];
    if (!first) return;
    document.querySelector<HTMLElement>(`[name="${first.field}"]`)?.focus();
  }, [result]);

  /** What every field shares: its name, what was typed last time, and whether it needs a look. */
  const field = (name: keyof HelpRequestInput) => {
    const problem = result?.problems?.find((entry) => entry.field === name);
    return {
      id: name,
      name,
      className: 'field',
      defaultValue: String(values?.[name] ?? ''),
      'aria-invalid': problem ? true : undefined,
      'aria-describedby': problem ? 'help-problems' : undefined,
    };
  };

  return (
    <Form
      method="post"
      action="/help#raise"
      className="help-form hcform acbox"
      aria-labelledby="raise-title"
      noValidate
    >
      <div className="hcfields">
        <div className="help-form-head">
          <span className="rk">Raise a request</span>
          <h2 id="raise-title" className="disp">
            Tell us what it is about
          </h2>
          <p className="acnote">
            and we will take it from there. Fields marked * are needed.
          </p>
        </div>

        <div className="acf">
          <label className="rk" htmlFor="about">
            What is it about? *
          </label>
          <span className="hcsel">
            <select
              id="about"
              name="about"
              className="field"
              value={about}
              onChange={(event) =>
                setAbout(event.target.value as HelpRequestInput['about'])
              }
            >
              <option value="order">Order and buying</option>
              <option value="technical">Technical issue</option>
            </select>
          </span>
        </div>

        <label className="hcchk">
          <input
            type="checkbox"
            name="hasTicket"
            checked={hasTicket}
            onChange={(event) => setHasTicket(event.target.checked)}
          />
          <span className="hcbox" aria-hidden="true" />
          <span>I already have a ticket</span>
        </label>
        {hasTicket ? (
          <div className="acf">
            <label className="rk" htmlFor="ticketNumber">
              Ticket number
            </label>
            <input
              {...field('ticketNumber')}
              className="field hctkf"
              maxLength={8}
              autoComplete="off"
              spellCheck={false}
              placeholder="5 letters and numbers"
            />
          </div>
        ) : null}

        <div className="hcrow">
          <div className="acf">
            <label className="rk" htmlFor="name">
              Full name *
            </label>
            <input {...field('name')} autoComplete="name" />
          </div>
          <div className="acf">
            <label className="rk" htmlFor="email">
              Email address *
            </label>
            <input
              {...field('email')}
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
            />
          </div>
        </div>

        {about === 'order' ? (
          <div className="hcrow">
            <div className="acf">
              <label className="rk" htmlFor="orderNumber">
                Order number <small>(optional)</small>
              </label>
              <input
                {...field('orderNumber')}
                placeholder="For example #1001"
              />
            </div>
            <div className="acf">
              <label className="rk" htmlFor="sku">
                SKU of the work <small>(optional)</small>
              </label>
              <input
                {...field('sku')}
                className="field hctkf"
                spellCheck={false}
                placeholder="PHU-XX-XX-XXXXX"
              />
            </div>
          </div>
        ) : (
          <>
            <div className="hcrow">
              <div className="acf">
                <label className="rk" htmlFor="device">
                  Device
                </label>
                <input
                  {...field('device')}
                  placeholder="For example iPhone 15, Windows laptop"
                />
              </div>
              <div className="acf">
                <label className="rk" htmlFor="browser">
                  Browser
                </label>
                <input
                  {...field('browser')}
                  placeholder="For example Chrome, Safari"
                />
              </div>
            </div>
            <label className="hcchk hcfine">
              <input
                type="checkbox"
                name="clearedCache"
                defaultChecked={values?.clearedCache}
              />
              <span className="hcbox" aria-hidden="true" />
              <span>
                I have already cleared my browser’s cache and cookies
                (recommended first step).
              </span>
            </label>
          </>
        )}

        <div className="acf">
          <label className="rk" htmlFor="subject">
            Subject <small>(optional)</small>
          </label>
          <input {...field('subject')} />
        </div>
        <div className="acf">
          <label className="rk" htmlFor="message">
            Your request *
          </label>
          <textarea
            {...field('message')}
            rows={7}
            placeholder="Describe your request in detail"
          />
          <span className="acnote">
            You can attach photos or a PDF to the email in the next step.
          </span>
        </div>

        {result?.problems?.length ? (
          <ul className="werr plain" role="alert" id="help-problems">
            {result.problems.map((problem) => (
              <li key={problem.field}>{problem.message}</li>
            ))}
          </ul>
        ) : null}

        <div className="help-send">
          <button
            className="btn"
            type="submit"
            disabled={navigation.state === 'submitting'}
          >
            Send request
          </button>
          <span className="acnote">
            We use these details only to answer your request.{' '}
            <Link className="hclink" to="/policies/privacy-policy">
              Privacy policy
            </Link>
          </span>
        </div>
      </div>
    </Form>
  );
}

/** The number, and the one step left. The same number is on screen and in the letter's subject. */
function Ready({result}: {result: ActionResult}) {
  return (
    <div className="hcform sent acbox">
      <div className="hcdone">
        <span className="hcflow">
          <TiedKnot />
        </span>
        <span className="rk">One step left</span>
        <h2 className="disp">Thank you, {result.firstName}</h2>
        <p className="hctk">
          <span className="hctl">Your ticket number</span>
          <b
            className="hcno help-ticket"
            aria-label={`Ticket number ${result.ticket}`}
          >
            {result.ticket}
          </b>
        </p>
        <p className="lede">
          {result.joined
            ? 'Your message is ready to join that request.'
            : 'Your request is written out and ready.'}{' '}
          Open it in your email and press send, and it reaches the gallery with
          this number in the subject. Attach any photos there.
        </p>
        <p className="help-send">
          <a className="btn" href={result.mailto}>
            Open the email
          </a>
          <Link className="btn ghost" to="/help" reloadDocument>
            Raise another request
          </Link>
        </p>
      </div>
    </div>
  );
}
