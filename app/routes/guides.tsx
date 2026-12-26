import {Link} from 'react-router';
import {Crumbs} from '~/components/Crumbs';
import {Arrow, Eyebrow} from '~/components/Ornaments';
import {SectionHead, useSectionText} from '~/components/SectionHead';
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
    id: 'certificate',
    kind: 'Buying',
    title: 'Reading a certificate of authenticity',
    line: 'What each line on the certificate means, and what to keep with it.',
    body: [
      'The SKU is the work’s own number. It is printed on the certificate and written on the back of the work by the artist, and the two should match letter for letter.',
      'The certificate names the artist, the medium and the size, and carries the artist’s signature and the date it was issued. It never carries the price, your address or your owner’s key.',
      'Keep it flat, dry and apart from the work itself, and keep a photograph of it too. If the work changes hands one day, the certificate goes with it.',
    ],
  },
  {
    id: 'hanging',
    kind: 'At home',
    title: 'Hanging a work at home',
    line: 'A common guide is to hang the centre of a work about 145 to 152 cm from the floor. Then spacing, walls and fixings.',
    body: [
      'Measure to the centre of the work, not to its top edge: about 145 to 152 cm from the floor suits most rooms.',
      'Above a sofa, bed or console, look for a work around two-thirds the width of the furniture, and leave 15 to 25 cm between the two.',
      'Two fixings hold a work level better than one. Use a fixing rated for more than the work’s weight, and the right plug for your wall.',
    ],
  },
  {
    id: 'care',
    kind: 'Care',
    title: 'Looking after works on paper and cloth',
    line: 'Light, damp and handling: what to watch for at home.',
    body: [
      'Keep paper and cloth out of direct sun, which fades natural colours first.',
      'Avoid damp walls, bathrooms and the space above a cooker. A little air behind the work helps.',
      'Hold a work by its edges with clean, dry hands, and never clean it with anything wet. A soft, dry brush is enough for dust.',
    ],
  },
];

const NEXT = [
  'Choosing a size for your wall',
  'What one of one means',
  'Buying art for a project, a note for designers',
  'Caring for a work on canvas',
];

const POLICIES = [
  {
    title: 'Shipping and returns',
    line: 'Every work ships from the studio of the artist who made it, packed by them and sent with its certificate. If you buy from more than one artist, each work travels on its own and has its own tracking.',
    links: [
      {label: 'Shipping', to: '/policies/shipping-policy'},
      {label: 'Returns', to: '/policies/refund-policy'},
    ],
  },
  {
    title: 'Terms of sale',
    line: 'What you and the gallery agree to when you buy a work.',
    links: [{label: 'Terms of sale', to: '/policies/terms-of-service'}],
  },
  {
    title: 'Privacy policy',
    line: 'What we keep, why we keep it, and how to ask us to remove it.',
    links: [{label: 'Privacy policy', to: '/policies/privacy-policy'}],
  },
  {
    title: 'Cookies',
    line: 'What this site stores on your device, in plain words.',
    links: [{label: 'What we store', to: '/cookies'}],
  },
];

export default function Guides() {
  const word = useSectionText('Guides', 'Word of the month');
  return (
    <>
      <Crumbs here="Guides" />
      <section className="wrap sec">
        <SectionHead
          page="Guides"
          section="Guides"
          eyebrow="Guides"
          heading="Buying original art for the first time?"
          as="h1"
        >
          <a href="#guides-next" className="more">
            More guides <Arrow />
          </a>
        </SectionHead>
        <div className="guides-row">
          <ul className="guide-cards plain">
            {GUIDES.map((guide, index) => (
              <li key={guide.id}>
                <a className="card guide-card" href={`#${guide.id}`}>
                  <span className="rk">{guide.kind}</span>
                  <span className="guide-n disp" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="guide-t disp">{guide.title}</span>
                  <span className="guide-l">{guide.line}</span>
                  <span className="more">
                    Read the guide <Arrow />
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <aside className="word-card">
            <div>
              <p className="eyebrow">{word?.eyebrow || 'Word of the month'}</p>
              <p className="word it">{word?.heading || 'Tarpa'}</p>
              {word?.heading ? null : (
                <p className="word-from">From Warli painting</p>
              )}
              <p>
                {word?.intro ||
                  'A trumpet-like instrument, played in turns by the men of a Warli village. In Warli paintings, the dancers move in a ring around the tarpa player.'}
              </p>
              <Link
                to={word?.buttonLink || '/traditions?t=warli'}
                className="more"
              >
                {word?.buttonLabel || 'More on Warli'} <Arrow />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      <section className="wrap guides-read">
        {GUIDES.map((guide) => (
          <article className="acrow guide-row" id={guide.id} key={guide.id}>
            <h2 className="disp">{guide.title}</h2>
            <div>
              {guide.body.map((line) => (
                <p key={line}>{line}</p>
              ))}
              {guide.id === 'certificate' ? (
                <Link to="/verify" className="more">
                  Look up a work <Arrow />
                </Link>
              ) : null}
            </div>
          </article>
        ))}
      </section>

      <section className="wrap sec" id="guides-next">
        <h2 className="disp h3 above-list">More guides on the way</h2>
        <ul className="plain ruled">
          {NEXT.map((title) => (
            <li className="acrow" key={title}>
              <span className="disp soon-t">{title}</span>
              <span className="rk">Coming soon</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap sec" id="policies">
        <Eyebrow>Policies</Eyebrow>
        <h2 className="disp h2 above-list">Buying from Phulhaar</h2>
        <div className="ruled">
          {POLICIES.map((policy) => (
            <div className="acrow guide-row" key={policy.title}>
              <h3 className="disp">{policy.title}</h3>
              <div>
                <p>{policy.line}</p>
                <p className="actions">
                  {policy.links.map((link) => (
                    <Link className="more" to={link.to} key={link.to}>
                      {link.label} <Arrow />
                    </Link>
                  ))}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
