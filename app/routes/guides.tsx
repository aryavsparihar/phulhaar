import {Link} from 'react-router';
import type {Route} from './+types/guides';

export const meta: Route.MetaFunction = () => [
  {title: 'Guides — Phulhaar Gallery'},
  {
    name: 'description',
    content:
      'How to read a certificate, how to hang a work, and how to care for paper and cloth.',
  },
];

/**
 * Guides (brief 4.11): the few things a first-time buyer of original work actually needs to know.
 *
 * The policies block below is deliberately a signpost rather than a summary. Shipping, returns
 * and terms are written by the gallery in Settings > Policies, and a paraphrase here would be a
 * second version to keep in step — which is exactly how a returns window ends up being two
 * different lengths depending on which page you read.
 */
const GUIDES = [
  {
    title: 'Reading a certificate',
    line: 'What each line on the certificate means, and how to check it against the work.',
    to: '/verify',
  },
  {
    title: 'Hanging a work',
    line: 'The usual rule is the centre of the work at about 150 cm, and about two-thirds the width of the furniture below it.',
    to: '/collections/all',
  },
  {
    title: 'Caring for paper and cloth',
    line: 'Out of direct sun, away from damp, and never cleaned with anything wet.',
    to: '/help',
  },
];

export default function Guides() {
  return (
    <div className="wrap">
      <header className="section trad-head">
        <p className="eyebrow">Guides</p>
        <h1>Buying, hanging and looking after original work</h1>
        <p className="lede">
          Short notes on the things that are worth knowing before and after a
          work arrives.
        </p>
      </header>

      <ul className="help-quick">
        {GUIDES.map((guide) => (
          <li key={guide.title}>
            <Link to={guide.to}>
              <strong>{guide.title}</strong>
              <span>{guide.line}</span>
            </Link>
          </li>
        ))}
      </ul>

      <section className="section prose">
        <h2>Word of the month</h2>
        <p>
          <strong>Pichwai</strong> — literally “that which hangs at the back”.
          Cloth paintings hung behind the image of Shrinathji in the temples of
          Nathdwara, filled with lotuses, cows and the night of Sharad Purnima.
        </p>

        <h2>More guides on the way</h2>
        <p>
          We are writing these as the questions come in. If something you want
          to know is not here, <Link to="/help">ask us</Link> and it will
          probably become the next one.
        </p>

        <h2>Shipping, returns and terms</h2>
        <p>
          <Link to="/policies/shipping-policy">Shipping</Link>,{' '}
          <Link to="/policies/refund-policy">returns</Link>,{' '}
          <Link to="/policies/terms-of-service">terms of sale</Link> and{' '}
          <Link to="/policies/privacy-policy">privacy</Link> are kept in one
          place rather than summarised here, so there is only ever one version
          of them.
        </p>
      </section>
    </div>
  );
}
