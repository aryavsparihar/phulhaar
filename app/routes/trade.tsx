import {useLoaderData} from 'react-router';
import type {Route} from './+types/trade';
import {Crumbs} from '~/components/Crumbs';
import {Eyebrow, Flower} from '~/components/Ornaments';
import {SectionHead, useSectionText} from '~/components/SectionHead';
import {Steps} from '~/components/Steps';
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

const STEPS = [
  {
    title: 'Apply on PJK',
    line: 'Tell us about your practice. Applications are answered within seven days.',
  },
  {
    title: 'Receive the designer catalogues',
    line: 'Catalogues of available work, sent to registered partners whenever a new one is ready.',
  },
  {
    title: 'Buy through your trade account',
    line: 'Trade pricing of 10% applies to works bought through a registered trade account.',
  },
];

const GIVES = [
  {
    title: 'Trade pricing',
    line: 'Pricing of 10% for works bought through your registered trade account. Retail prices are the same for every other buyer.',
  },
  {
    title: 'Designer catalogues',
    line: 'Catalogues of available work, sent to registered partners whenever a new one is ready.',
  },
  {
    title: 'Curatorial advice',
    line: 'Help choosing and placing work for a project, charged separately from the works themselves.',
  },
];

export default function Trade() {
  const {questions} = useLoaderData<typeof loader>();
  const opening = useSectionText('Trade', 'For architects and designers');
  const pjk = `${GALLERY.pjkUrl}/collaborate`;
  return (
    <>
      <Crumbs here="Trade" />
      <section className="wrap sec split split-wide">
        <div className="split-say">
          <Eyebrow>
            {opening?.eyebrow || 'For architects and designers'}
          </Eyebrow>
          <h1 className="disp h2">
            {opening?.heading || 'Specifying art for a project?'}
          </h1>
          <p className="lede">
            {opening?.intro ||
              'Registered professionals get 10% trade pricing on works bought through their trade account, and designer catalogues as new ones are ready. Curatorial advice for a project is available too, charged separately. Retail prices are the same for every buyer.'}
          </p>
          <p className="actions">
            <a className="btn" href={`${pjk}/trade`} rel="noopener">
              Apply for a trade account
            </a>
            <a className="btn ghost" href={pjk} rel="noopener">
              Trade sign-in
            </a>
          </p>
        </div>
        <div className="split-side">
          <Steps steps={STEPS} />
        </div>
      </section>

      <section className="wrap sec">
        <SectionHead
          page="Trade"
          section="What a trade account gives you"
          eyebrow="What a trade account gives you"
          heading="Original work for homes, offices and hotels you are designing"
        />
        <ul className="gives plain">
          {GIVES.map((item) => (
            <li key={item.title}>
              <Flower size={18} />
              <h3 className="disp">{item.title}</h3>
              <p>{item.line}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap sec">
        <h2 className="disp h2 above-list">Questions</h2>
        <div className="faq">
          {questions.map((item) => (
            <div key={item.question}>
              <h3 className="q">{item.question}</h3>
              <p className="a">{item.answer}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
