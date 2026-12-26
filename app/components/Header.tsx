import {Suspense} from 'react';
import {Await, Form, Link, NavLink, useAsyncValue} from 'react-router';
import {
  type CartViewPayload,
  useAnalytics,
  useOptimisticCart,
} from '@shopify/hydrogen';
import type {CartApiQueryFragment} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';
import {GarlandNav} from '~/components/GarlandNav';
import {GarlandMark} from '~/components/Ornaments';
import {useGarland} from '~/components/SaveWork';
import {GALLERY} from '~/lib/gallery';
import type {TopLine} from '~/lib/site-content.server';
import type {NewestByKind} from '~/lib/newest.server';

interface HeaderProps {
  cart: Promise<CartApiQueryFragment | null>;
  announcement?: string | null;
  /** From the `Site · Top line` metaobject, or the wording the site ships with. */
  topLine: TopLine;
  /** The newest available work of each kind, for the card closing each dropdown. */
  newest: NewestByKind;
}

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
              src="/brand/phulhaar-lockup.png"
              alt="Phulhaar"
              width="139"
              height="56"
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
  // The flower turns red once there is something on the thread.
  const strung = useGarland().works?.length ?? 0;
  return (
    <div className="header-ctas">
      <NavLink
        className="ic"
        to="/garland"
        data-gon={strung > 0 ? '1' : undefined}
        aria-label={
          strung > 0
            ? `Your garland, ${strung} saved ${strung === 1 ? 'work' : 'works'}`
            : 'Your garland, saved works'
        }
      >
        <GarlandMark />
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
    </div>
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
