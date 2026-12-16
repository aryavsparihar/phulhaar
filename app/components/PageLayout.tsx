import {Await, useLocation} from 'react-router';
import {Suspense} from 'react';
import type {CartApiQueryFragment} from 'storefrontapi.generated';
import {Aside} from '~/components/Aside';
import {Footer} from '~/components/Footer';
import {Header, HeaderMenu} from '~/components/Header';
import {CartMain} from '~/components/CartMain';
import {SearchPanel} from '~/components/SearchPanel';
import {UnitProvider} from '~/components/Units';
import {Letters} from '~/components/Letters';
import type {Unit} from '~/lib/measure';
import type {SiteContent} from '~/lib/site-content.server';
import type {SocialLink} from '~/lib/lists.server';
import type {NewestByKind} from '~/lib/newest.server';
import type {MenuColumn} from '~/lib/menus';

interface PageLayoutProps {
  cart: Promise<CartApiQueryFragment | null>;
  enquiryEmail: string;
  announcement: string | null;
  unit: Unit;
  site: SiteContent;
  social: SocialLink[];
  newest: NewestByKind;
  /** The footer's link columns, from Shopify menus, already fallen back to the shipped ones. */
  footer: MenuColumn[];
  children?: React.ReactNode;
}

export function PageLayout({
  cart,
  children = null,
  enquiryEmail,
  announcement,
  unit,
  site,
  social,
  newest,
  footer,
}: PageLayoutProps) {
  // The admin is a workspace, not a page of the shop: no shop header, footer or cart.
  const {pathname} = useLocation();
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return <main className="admin-shell">{children}</main>;
  }
  return (
    <UnitProvider initial={unit}>
      <Aside.Provider>
        <CartAside cart={cart} />
        <SearchAside />
        <Aside type="mobile" heading="Menu">
          <HeaderMenu viewport="mobile" />
        </Aside>
        <Header
          cart={cart}
          announcement={announcement}
          topLine={site.topLine}
          newest={newest}
        />
        <main id="content">{children}</main>
        {/* The last band before the footer, on every page (brief 4.1). */}
        <Letters />
        <Footer
          enquiryEmail={enquiryEmail}
          settings={site.footer}
          social={social}
          columns={footer}
        />
      </Aside.Provider>
    </UnitProvider>
  );
}

function CartAside({cart}: {cart: PageLayoutProps['cart']}) {
  return (
    <Aside type="cart" heading="Your cart">
      <Suspense fallback={<p>Loading your cart</p>}>
        <Await resolve={cart}>
          {(cart) => <CartMain cart={cart} layout="aside" />}
        </Await>
      </Suspense>
    </Aside>
  );
}

function SearchAside() {
  return (
    <Aside type="search" heading="Search">
      <SearchPanel />
    </Aside>
  );
}
