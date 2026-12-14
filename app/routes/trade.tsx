import {Link} from 'react-router';
import type {Route} from './+types/trade';
import {GALLERY} from '~/lib/gallery';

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
 * The questions will come from the `Trade · Question` metaobjects once the admin is filled in.
 * These are the seed for those entries, and they promise nothing that is not yet decided.
 */
const QUESTIONS = [
  {
    question: 'How much is trade pricing?',
    answer:
      'Ten per cent off the full price, on works bought through an approved trade account. Retail prices are the same for every buyer: the discount is for the account, not a negotiation on the work.',
  },
  {
    question: 'Who can apply?',
    answer:
      'Interior designers, architects, hotels and anyone else specifying art for a project. Approval happens on pjk.co.in, where the business details are checked.',
  },
  {
    question: 'How do I use it?',
    answer:
      'Sign in on phulhaar.com with the same email address your trade account was approved with. The pricing applies in the cart by itself. There is no code to type and nothing is shown publicly.',
  },
  {
    question: 'Can you help choose the work?',
    answer:
      'Yes. Curatorial advice is charged separately from the works, so you always know what you are paying for. Write to us and say what the project is.',
  },
  {
    question: 'Can I get a catalogue for a client?',
    answer:
      'Yes, a designer catalogue of works chosen for a particular room or brief. Ask and we will put one together.',
  },
];

export default function Trade() {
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
          {QUESTIONS.map((item) => (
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
