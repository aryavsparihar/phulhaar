import {Link, useLoaderData} from 'react-router';
import type {Route} from './+types/trade';
import {GALLERY} from '~/lib/gallery';
import {tradeQuestions} from '~/lib/lists.server';

export const meta: Route.MetaFunction = () => [
  {title: 'Trade programme — Phulhaar Gallery'},
  {
    name: 'description',
    content:
      'For interior designers, architects and hotels: trade pricing, designer catalogues and curatorial advice on original work by Indian artists.',
  },
];

/**
 * The Trade programme (brief 4.11).
 *
 * Applying and signing in both happen on pjk.co.in, which is deliberate: trade accounts are
 * identities, and identities live in PJK. This page explains the programme and sends people
 * there; it carries no application form of its own.
 *
 * The questions come from the `Trade · Question` metaobjects, so the gallery can answer a new
 * one without a deploy. The wording the site ships with is the fallback in lists.server.ts, and
 * is the seed for the first admin entries.
 */

export async function loader({context}: Route.LoaderArgs) {
  return {questions: await tradeQuestions(context.storefront)};
}

export default function Trade() {
  const {questions} = useLoaderData<typeof loader>();
  return (
    <div className="wrap">
      <header className="section trad-head">
        <p className="eyebrow">Trade programme</p>
        <h1>Specifying art for a project?</h1>
        <p className="lede">
          For interior designers, architects and hotels. Original work by Indian
          artists, every piece one of a kind, with trade pricing on works bought
          through your account.
        </p>
        <p>
          <a
            className="btn"
            href={`${GALLERY.pjkUrl}/collaborate/trade`}
            rel="noopener"
          >
            Apply on PJK
          </a>
        </p>
      </header>

      <ul className="help-quick">
        <li>
          <Link to="/collections/all">
            <strong>Ten per cent trade pricing</strong>
            <span>On works bought through an approved trade account.</span>
          </Link>
        </li>
        <li>
          <Link to="/help">
            <strong>Designer catalogues</strong>
            <span>A set of works chosen for a particular room or brief.</span>
          </Link>
        </li>
        <li>
          <Link to="/help">
            <strong>Curatorial advice</strong>
            <span>
              Charged separately, so you know what you are paying for.
            </span>
          </Link>
        </li>
        <li>
          <Link to="/verify">
            <strong>A record for every work</strong>
            <span>A certificate and a SKU your client can check.</span>
          </Link>
        </li>
      </ul>

      <section className="section">
        <h2>Questions</h2>
        <dl className="verify-rows">
          {questions.map((item) => (
            <div key={item.question}>
              <dt>{item.question}</dt>
              <dd>{item.answer}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
