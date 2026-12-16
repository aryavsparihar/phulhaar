import {Suspense} from 'react';
import {
  Await,
  Form,
  Link,
  NavLink,
  useAsyncValue,
  useRouteLoaderData,
} from 'react-router';
import {
  type CartViewPayload,
  useAnalytics,
  useOptimisticCart,
} from '@shopify/hydrogen';
import type {CartApiQueryFragment} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';
import {GarlandNav} from '~/components/GarlandNav';
import {GALLERY} from '~/lib/gallery';
import {NAV_NAMES, visibleNames} from '~/lib/navigation';
import type {TopLine} from '~/lib/site-content.server';
import type {NewestByKind} from '~/lib/newest.server';
import type {RootLoader} from '~/root';

interface HeaderProps {
  cart: Promise<CartApiQueryFragment | null>;
  announcement?: string | null;
  /** From the `Site · Top line` metaobject, or the wording the site ships with. */
  topLine: TopLine;
  /** The newest available work of each kind, for the card closing each dropdown. */
  newest: NewestByKind;
}

type Viewport = 'desktop' | 'mobile';

/**
 * Release 1 sells by enquiry, with Razorpay checkout in a later release, so there is no cart to
 * open. The /cart route and the cart itself stay in place, ready for when it returns.
 */
const SHOW_CART = false;

/**
 * The top line, the header and the garland, in that order, on every page (brief 4.1).
 *
 * The top line is a static sentence rather than a moving strip: the brief asks for no marquee, and
 * a line that slides past is both harder to read and a problem for anyone who has asked their
 * device for less motion.
 */
export function Header({cart, announcement, topLine, newest}: HeaderProps) {
  return (
    <>
      <Link className="topline" to={topLine.link}>
        <span className="topline-long">{topLine.text}</span>
        <span className="topline-dot" aria-hidden="true" />
        <span className="topline-verify">{topLine.linkLabel}</span>
        <span className="topline-short">{topLine.shortText}</span>
      </Link>

      {/* Staff can still put a notice above the header from /admin/settings. */}
      {announcement ? <div className="announce">{announcement}</div> : null}

      <header className="header">
        <div className="wrap header-inner">
          <Link
            prefetch="intent"
            to="/"
            className="brand"
            aria-label={`${GALLERY.name}, home`}
          >
            <img
              className="brand-garland"
              src="/brand/phulhaar-garland.webp"
              alt=""
              width="48"
              height="72"
            />
            <img
              className="brand-wordmark"
              src="/brand/phulhaar-wordmark.svg"
              alt="Phulhaar"
              width="170"
              height="30"
            />
          </Link>

          <HeaderSearch />
          <HeaderCtas cart={cart} />
        </div>
      </header>

      <GarlandNav newest={newest} />
    </>
  );
}

/**
 * The search box sits in the header on every page and runs the feeling search, so a visitor can
 * type how a work should feel rather than guess at a title. It is a real form posting to /search,
 * so it works before JavaScript arrives and the result has a URL of its own.
 */
function HeaderSearch() {
  return (
    <Form className="hdrsearch" action="/search" method="get" role="search">
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="var(--ink-muted)"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.5-3.5" />
      </svg>
      <label className="visually-hidden" htmlFor="header-search">
        Search the gallery
      </label>
      <input
        id="header-search"
        name="q"
        type="search"
        placeholder="Search by artist, tradition or how it should feel"
      />
    </Form>
  );
}

/** Your garland, My account and Cart, in the design's order. */
function HeaderCtas({cart}: Pick<HeaderProps, 'cart'>) {
  return (
    <div className="header-ctas">
      <NavLink
        className="ic"
        to="/garland"
        aria-label="Your garland, saved works"
      >
        <GarlandIcon />
        <span className="hide-small">Your garland</span>
      </NavLink>
      <NavLink className="ic" to="/account" aria-label="My account">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="8.5" r="4" />
          <path d="M4 21c1.2-4.2 4.4-6.3 8-6.3s6.8 2.1 8 6.3" />
        </svg>
        <span className="hide-small">My account</span>
      </NavLink>
      {SHOW_CART ? <CartToggle cart={cart} /> : null}
      <HeaderMenuMobileToggle />
    </div>
  );
}

/** The garland mark: a thread looping through flowers, with a marigold bead at its centre. */
function GarlandIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 12 C11 15.2 9.6 16.6 7.4 18.2 S4.6 20.4 3.6 22"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M11.38 9.99 C6.63 2.16 19.56 3.72 13.08 10.20 Q13.83 10.12 13.77 10.88 C20.43 3.92 22.38 17.35 14.02 12.57 Q14.38 13.12 13.73 13.19 C22.10 16.30 11.21 22.95 12.27 14.08 Q11.70 14.61 11.26 13.97 C10.18 23.42 0.61 13.98 10.04 12.76 Q9.43 12.53 9.90 12.08 C1.22 14.59 6.05 2.64 10.54 10.49 Q10.67 9.74 11.38 9.99Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="2" fill="var(--marigold)" />
    </svg>
  );
}

export function HeaderMenu({viewport}: {viewport: Viewport}) {
  const {close} = useAside();
  // The mobile menu follows the same rule as the garland: no kind without an available work.
  const root = useRouteLoaderData<RootLoader>('root');
  const kinds = root?.kinds;
  // The gallery's own garland from the Shopify `main-menu`, or the shipped one (brief 2, 7.7).
  const names = root?.names;

  return (
    <nav className={`header-menu-${viewport}`} aria-label="Main">
      {viewport === 'mobile' && (
        <NavLink end onClick={close} prefetch="intent" to="/">
          Home
        </NavLink>
      )}
      {visibleNames(names ?? NAV_NAMES, kinds).map((item) => (
        <NavLink
          className={({isActive}) =>
            `header-menu-item${isActive ? ' active' : ''}`
          }
          key={item.to}
          onClick={close}
          prefetch="intent"
          to={item.to}
        >
          {item.label}
        </NavLink>
      ))}
      {viewport === 'mobile' && (
        <>
          <NavLink onClick={close} prefetch="intent" to="/verify">
            Verify a work
          </NavLink>
          <NavLink onClick={close} prefetch="intent" to="/trade">
            Trade programme
          </NavLink>
          <NavLink onClick={close} prefetch="intent" to="/studio">
            Artist sign-in
          </NavLink>
        </>
      )}
    </nav>
  );
}

function HeaderMenuMobileToggle() {
  const {open} = useAside();
  return (
    <button
      className="header-menu-mobile-toggle reset"
      onClick={() => open('mobile')}
      aria-label="Open the menu"
    >
      ☰
    </button>
  );
}

function CartBadge({count}: {count: number}) {
  const {open} = useAside();
  const {publish, shop, cart, prevCart} = useAnalytics();

  return (
    <a
      className="ic"
      href="/cart"
      aria-label={`Cart, ${count} ${count === 1 ? 'work' : 'works'}`}
      onClick={(e) => {
        e.preventDefault();
        open('cart');
        publish('cart_viewed', {
          cart,
          prevCart,
          shop,
          url: window.location.href || '',
        } as CartViewPayload);
      }}
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M5 8h14l-1 12H6L5 8z" />
        <path d="M9 8V6a3 3 0 0 1 6 0v2" />
      </svg>
      <span className="hide-small">Cart</span>
      {count > 0 ? (
        <span className="cart-count" aria-hidden="true">
          {count}
        </span>
      ) : null}
    </a>
  );
}

function CartToggle({cart}: Pick<HeaderProps, 'cart'>) {
  return (
    <Suspense fallback={<CartBadge count={0} />}>
      <Await resolve={cart}>
        <CartBanner />
      </Await>
    </Suspense>
  );
}

function CartBanner() {
  const originalCart = useAsyncValue() as CartApiQueryFragment | null;
  const cart = useOptimisticCart(originalCart);
  return <CartBadge count={cart?.totalQuantity ?? 0} />;
}
