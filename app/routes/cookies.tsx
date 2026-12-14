import {Link} from 'react-router';
import type {Route} from './+types/cookies';

export const meta: Route.MetaFunction = () => [
  {title: 'Cookie settings — Phulhaar Gallery'},
];

/**
 * Cookie settings.
 *
 * There is no consent banner on this site, and this page explains why rather than hiding it: no
 * cookie here is used for advertising or for following anyone between sites, so there is nothing
 * to consent to. The day that changes, a banner comes with it, and the default will be to decline.
 */
export default function Cookies() {
  return (
    <div className="wrap">
      <header className="section help-head">
        <p className="eyebrow">Cookie settings</p>
        <h1>What this site keeps on your device</h1>
        <p className="lede">
          Only what the site needs to work, and a few things that remember how
          you like to look at it. Nothing here follows you to another site.
        </p>
      </header>

      <div className="prose">
        <h2>What there is</h2>
        <dl className="verify-rows">
          <div>
            <dt>Your cart</dt>
            <dd>
              What you have put in it, so it is still there when you come back.
            </dd>
          </div>
          <div>
            <dt>Signing in</dt>
            <dd>Keeps you signed in to your account for thirty days.</dd>
          </div>
          <div>
            <dt>Measurements</dt>
            <dd>Whether you chose centimetres or inches.</dd>
          </div>
          <div>
            <dt>Your garland, recently viewed, and the lamp</dt>
            <dd>
              Kept in your own browser, not on our server. They never leave your
              device until you sign in and choose to save them to your account.
            </dd>
          </div>
          <div>
            <dt>A photo of your wall</dt>
            <dd>
              If you use one to try a work at home, it stays on your device and
              is never uploaded.
            </dd>
          </div>
        </dl>

        <h2>What there is not</h2>
        <p>
          No advertising trackers, no Meta pixel, no Google Ads tags. Nothing
          about what you looked at is sold or shared. That is why there is no
          consent banner: there is nothing here to consent to.
        </p>

        <h2>Clearing them</h2>
        <p>
          Clearing this site’s data in your browser removes all of it, including
          your garland and your unit choice. Your account, your orders and your
          certificates are not affected: those are kept against your account,
          not on your device.
        </p>

        <p>
          <Link to="/policies/privacy-policy">Read the privacy policy</Link> for
          what we keep and why.
        </p>
      </div>
    </div>
  );
}
