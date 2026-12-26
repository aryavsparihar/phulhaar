import {Link} from 'react-router';
import {Flower, Thread} from '~/components/Ornaments';
import {UnitSwitch} from '~/components/Units';
import {CookieSettings} from '~/components/CookieSettings';
import type {MenuColumn} from '~/lib/menus';
import type {FooterSettings} from '~/lib/site-content.server';
import type {SocialLink} from '~/lib/lists.server';

/**
 * The footer, as the brief sets it out (ticket #18, section 4.1): the brand column, The gallery,
 * Buying, Professionals, and Write to us, then a bottom bar with the copyright, the two legal
 * links, the cm | in switch and Back to the top.
 *
 * Trade and Verify a work live here rather than in the header, which is why Professionals is a
 * column of its own for a single link: it is a signpost for a different kind of visitor, and
 * burying it under Buying would hide it from exactly the people it is for.
 *
 * Every line here will come from the `Footer · Settings` metaobject once the admin is set up
 * (brief 3.1), so these words are the seed for that entry rather than the final copy.
 */
export function Footer({
  enquiryEmail,
  settings,
  social,
  columns,
}: {
  enquiryEmail: string;
  /** From the `Footer · Settings` metaobject, or the wording the site ships with. */
  settings: FooterSettings;
  /** From `Social link` entries. Empty until the gallery confirms its real profiles. */
  social: SocialLink[];
  /** One Shopify menu per column (brief 3.1), already fallen back to the shipped wording. */
  columns: MenuColumn[];
}) {
  const year = new Date().getFullYear();
  // The admin's address wins where it is set; otherwise the one from the environment.
  const email = settings.contactEmail ?? enquiryEmail;

  return (
    <footer className="footer-band">
      <div className="wrap footer-thread" aria-hidden="true">
        <div className="fth">
          {Array.from({length: 9}, (_, bead) => (
            <span className="fthi" key={bead}>
              <Thread />
              <span className="bead" />
            </span>
          ))}
        </div>
      </div>

      <div className="fbody">
        <div className="wrap fgrid">
          <div className="fbrand">
            <img
              src="/brand/phulhaar-lockup.png"
              alt="Phulhaar"
              width="149"
              height="60"
              loading="lazy"
            />
            <p className="ftag">{settings.tagline}</p>
            <p className="fven">{settings.ventureLine}</p>
            <ul className="fchips">
              {settings.chips.map((chip) => (
                <li className="fchip" key={chip}>
                  {chip}
                </li>
              ))}
            </ul>
          </div>

          {columns.map((column) => (
            <div className="fcol" key={column.heading}>
              <h2 className="eyebrow">{column.heading}</h2>
              {column.links.map((link) => (
                <Link key={link.to} to={link.to}>
                  {link.label}
                </Link>
              ))}
              {column.note ? (
                <span className="fnote">{column.note}</span>
              ) : null}
            </div>
          ))}

          <div className="fconnect">
            <h2 className="eyebrow">Write to us</h2>
            <a className="fmail" href={`mailto:${email}`}>
              {email}
            </a>
            <Link className="fhelp" to="/help">
              <b>{settings.helpLabel}</b>
              <span>{settings.helpLine}</span>
            </Link>
            {/*
             * The heading only exists if there is something under it. The links come from the
             * admin and none has been written yet, so without this the footer ends on a heading
             * with nothing beneath it.
             */}
            {social.length > 0 ? (
              <>
                <h2 className="eyebrow fsoh">{settings.followHeading}</h2>
                <SocialLinks links={social} />
              </>
            ) : null}
          </div>
        </div>
      </div>

      <div className="fbar">
        <div className="wrap fbarin">
          <span className="fsep">
            <span>© {year} PAT &amp; J.K. Co.</span>
            <span className="muted">Phulhaar Gallery by PJK</span>
          </span>
          <span className="fsep">
            <Link to="/policies/privacy-policy">Privacy policy</Link>
            <CookieSettings />
          </span>
          <span className="fend">
            <span className="ufoot">
              Measurements <UnitSwitch />
            </span>
            <a href="#top" className="ftop">
              <Flower size={16} />
              Back to the top
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}

/**
 * The four networks, in the design's order.
 *
 * The icons stay in code: each network has rules about its own mark, and they are drawn inline
 * so the footer costs no extra requests. The addresses come from `Social link` entries in the
 * admin.
 *
 * Until those entries exist, no icons are shown. They used to be four guessed handles, which
 * meant every page in the site carried four links that probably went nowhere. An empty row is
 * the honest version of "we have not confirmed these yet" (brief 14).
 */
const ICONS: Record<string, string> = {
  Instagram:
    'M12 2.2c3.2 0 3.6 0 4.9.07 1.2.05 1.8.25 2.2.42.56.22.96.48 1.38.9.42.42.68.82.9 1.38.17.42.37 1 .42 2.2.06 1.3.07 1.7.07 4.9s0 3.6-.07 4.9c-.05 1.2-.25 1.8-.42 2.2a3.7 3.7 0 0 1-.9 1.38c-.42.42-.82.68-1.38.9-.42.17-1 .37-2.2.42-1.3.06-1.7.07-4.9.07s-3.6 0-4.9-.07c-1.2-.05-1.8-.25-2.2-.42a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.17-.42-.37-1-.42-2.2C2.21 15.6 2.2 15.2 2.2 12s0-3.6.07-4.9c.05-1.2.25-1.8.42-2.2.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.17 1-.37 2.2-.42C8.4 2.21 8.8 2.2 12 2.2Zm0 3.14A6.66 6.66 0 1 0 18.66 12 6.66 6.66 0 0 0 12 5.34Zm0 10.98A4.32 4.32 0 1 1 16.32 12 4.32 4.32 0 0 1 12 16.32Zm8.48-11.24a1.56 1.56 0 1 1-1.56-1.56 1.56 1.56 0 0 1 1.56 1.56Z',
  Facebook:
    'M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.5-3.89 3.77-3.89 1.1 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12Z',
  Pinterest:
    'M12 2a10 10 0 0 0-3.65 19.31c-.09-.78-.17-1.98.03-2.83.19-.78 1.2-4.97 1.2-4.97s-.3-.61-.3-1.52c0-1.42.82-2.48 1.85-2.48.87 0 1.3.66 1.3 1.45 0 .88-.57 2.2-.86 3.42-.24 1.02.52 1.86 1.53 1.86 1.83 0 3.24-1.93 3.24-4.72 0-2.47-1.77-4.19-4.3-4.19-2.93 0-4.65 2.2-4.65 4.47 0 .88.34 1.83.77 2.35a.3.3 0 0 1 .07.3c-.08.32-.25.98-.28 1.11-.05.19-.15.23-.35.14-1.3-.6-2.11-2.5-2.11-4.02 0-3.28 2.38-6.29 6.87-6.29 3.6 0 6.41 2.57 6.41 6 0 3.58-2.26 6.47-5.39 6.47-1.05 0-2.04-.55-2.38-1.2l-.65 2.47c-.23.9-.86 2.03-1.28 2.72A10 10 0 1 0 12 2Z',
  X: 'M17.53 3h3.08l-6.73 7.69L21.8 21h-6.2l-4.86-6.35L5.18 21H2.1l7.2-8.23L2.52 3h6.36l4.39 5.8ZM16.45 19.16h1.7L7.63 4.74H5.8Z',
};

function SocialLinks({links}: {links: SocialLink[]}) {
  if (links.length === 0) return null;

  return (
    <div className="fsl">
      {links.map((network) => (
        <a
          className={`fso${network.network === 'Instagram' ? ' fso-ig' : ''}`}
          key={network.network}
          href={network.url}
          rel="noopener noreferrer"
          target="_blank"
          style={
            {'--bc': BRAND_COLOURS[network.network]} as React.CSSProperties
          }
        >
          <span className="fsi" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path
                d={ICONS[network.network]}
                fill={BRAND_COLOURS[network.network]}
              />
            </svg>
          </span>
          {network.network}
        </a>
      ))}
    </div>
  );
}

/** Each network's own colour, for the ring around its mark. */
const BRAND_COLOURS: Record<string, string> = {
  Instagram: '#d62976',
  Facebook: '#0866ff',
  Pinterest: '#e60023',
  X: '#000000',
};
