import {useNavigate} from 'react-router';
import {useAnalytics} from '@shopify/hydrogen';

/**
 * "Cookie settings" in the footer (brief 3.2).
 *
 * The brief asks for this link to open the preferences of Shopify's own cookie banner, through
 * `privacyBanner.showPreferences()`, rather than to be a page we write ourselves. That is the
 * right call: consent belongs to the banner that recorded it, and a second place to change the
 * same setting is a second place for it to be wrong.
 *
 * The banner only exists once the gallery has set one up in Settings > Customer privacy. Until
 * then there is nothing to open, so this falls back to /cookies, which says in plain words what
 * the site keeps on the visitor's device. A link that silently does nothing would be worse than
 * either.
 *
 * It stays a button rather than a link, because on a configured store it opens a dialog and does
 * not go anywhere; the fallback navigates only when there is somewhere to go.
 */
export function CookieSettings() {
  const navigate = useNavigate();
  const {privacyBanner} = useAnalytics();

  return (
    <button
      type="button"
      className="footer-cookie-settings"
      onClick={() => {
        if (privacyBanner?.showPreferences) {
          privacyBanner.showPreferences();
          return;
        }
        void navigate('/cookies');
      }}
    >
      Cookie settings
    </button>
  );
}
