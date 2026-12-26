import {Analytics, getShopAnalytics, useNonce} from '@shopify/hydrogen';
import {
  Outlet,
  useRouteError,
  isRouteErrorResponse,
  type ShouldRevalidateFunction,
  Link,
  Links,
  Meta,
  Scripts,
  ScrollRestoration,
  useRouteLoaderData,
} from 'react-router';
import type {Route} from './+types/root';
import {parseEnv} from '~/lib/env.server';
import {gallerySettings} from '~/lib/gallery-settings.server';
import {unitFromCookie} from '~/lib/measure';
import {siteContent} from '~/lib/site-content.server';
import {pageSections, socialLinks} from '~/lib/lists.server';
import {newestByKind} from '~/lib/newest.server';
import {kindsWithWork} from '~/lib/kinds.server';
import {shareMeta} from '~/lib/share-meta';
import {footerColumns, headerNames} from '~/lib/menus.server';
import resetStyles from '~/styles/reset.css?url';
import appStyles from '~/styles/app.css?url';
import designStyles from '~/styles/design.css?url';
import pageStyles from '~/styles/pages.css?url';
import {PageLayout} from './components/PageLayout';

export type RootLoader = typeof loader;

/** Root data is fetched once; only mutations (cart, sign-in) refresh it. */
export const shouldRevalidate: ShouldRevalidateFunction = ({
  formMethod,
  currentUrl,
  nextUrl,
}) => {
  if (formMethod && formMethod !== 'GET') return true;
  if (currentUrl.toString() === nextUrl.toString()) return true;
  return false;
};

const PRELOADED_FONTS = [
  'marcellus-latin-400-normal',
  'mulish-latin-variable',
  'cormorant-garamond-latin-400-italic',
];

export function links() {
  return [
    {rel: 'preconnect', href: 'https://cdn.shopify.com'},
    /*
     * The SVG first, so a browser that can use it does and stays sharp at any density; the PNGs
     * are the fallback. The mark is a single marigold from the garland rather than the whole
     * garland or the P: neither survives being shrunk to 16 px.
     */
    {rel: 'icon', type: 'image/svg+xml', href: '/brand/favicon.svg'},
    {rel: 'icon', href: '/favicon.ico', sizes: '32x32'},
    {
      rel: 'icon',
      type: 'image/png',
      sizes: '192x192',
      href: '/brand/favicon-192.png',
    },
    {rel: 'apple-touch-icon', href: '/brand/apple-touch-icon.png'},
    {rel: 'manifest', href: '/manifest.webmanifest'},
    ...PRELOADED_FONTS.map((font) => ({
      rel: 'preload',
      as: 'font',
      type: 'font/woff2',
      href: `/fonts/${font}.woff2`,
      crossOrigin: 'anonymous' as const,
    })),
  ];
}

const SITE_TITLE = 'Phulhaar Gallery by PAT and J.K. Co.';
const SITE_DESCRIPTION =
  'Original work by Indian artists — Madhubani, Pichwai, Gond, Warli, Pattachitra, painting, sculpture and textile. Phulhaar Gallery by PAT and J.K. Co.';

/*
 * The site-wide tags, including the ones a network reads when a link is shared. A page that sets
 * its own title and description overrides these by name; the share card and the rest stay unless
 * that page replaces them too, so no page can be shared with nothing at all.
 */
export const meta: Route.MetaFunction = ({data, location}) => {
  const site = data?.siteUrl ?? '';
  return [
    {title: SITE_TITLE},
    {name: 'description', content: SITE_DESCRIPTION},
    {name: 'theme-color', content: '#FBF8F1'},
    ...shareMeta({
      title: SITE_TITLE,
      description: SITE_DESCRIPTION,
      url: `${site}${location.pathname}`,
      imageAlt: 'Phulhaar Gallery — original work by Indian artists',
    }),
  ];
};

export async function loader({context, request}: Route.LoaderArgs) {
  const {storefront, env, cart} = context;
  const config = parseEnv(env);
  // Both read metaobjects and both fall back to shipped wording, so neither can empty a page.
  const [settings, site, newest, social, sections, kinds, footer, names] =
    await Promise.all([
      gallerySettings(storefront),
      siteContent(storefront),
      newestByKind(storefront),
      socialLinks(storefront),
      pageSections(storefront),
      kindsWithWork(storefront),
      footerColumns(storefront, env.PUBLIC_STORE_DOMAIN),
      headerNames(storefront),
    ]);

  return {
    cart: cart.get(),
    settings,
    site,
    newest,
    social,
    sections,
    // Which of the four kinds have an available work, so a kind with nothing in it stays out of
    // the header and the gallery tabs until the day it has something (brief 2.10).
    kinds,
    // The footer's link columns, from one Shopify menu each, so the gallery can change them
    // without code (brief 3.1). Falls back to the shipped wording.
    footer,
    // The header's garland of names, from the Shopify `main-menu` (brief 2 and 7.7). Falls back
    // to the shipped garland, because the header is how everything else is found.
    names,
    // Read here rather than in the browser so the first paint is already in the visitor's unit.
    // Measuring a wall in the wrong unit for a moment is the kind of flicker people distrust.
    unit: unitFromCookie(request.headers.get('cookie')),
    enquiryEmail: config.PHULHAAR_ENQUIRY_EMAIL ?? 'hello@pjk.co.in',
    // The address this site is known by, for canonical links and for the tags a network reads
    // when someone shares a page. The configured one wins; the request's own stands in until it
    // is set, which is the same rule the work page follows.
    siteUrl: (config.PHULHAAR_SITE_URL ?? new URL(request.url).origin).replace(
      /\/$/,
      '',
    ),
    publicStoreDomain: env.PUBLIC_STORE_DOMAIN,
    shop: getShopAnalytics({
      storefront,
      publicStorefrontId: env.PUBLIC_STOREFRONT_ID,
    }),
    consent: {
      /*
       * Falls back to the store's own domain, which is what checkout runs on unless the shop
       * has been given a separate checkout domain. Without a fallback Hydrogen's consent API
       * logs an error on every single page load, in dev and in production alike, and an error
       * that appears on every page is one nobody reads -- including the real one underneath it.
       */
      checkoutDomain: env.PUBLIC_CHECKOUT_DOMAIN || env.PUBLIC_STORE_DOMAIN,
      storefrontAccessToken: env.PUBLIC_STOREFRONT_API_TOKEN,
      /*
       * On, so that "Cookie settings" in the footer can open the banner's own preferences, as
       * the brief asks (3.2). This does not put a banner in front of anyone by itself: Shopify
       * shows one only once the gallery has configured it in Settings > Customer privacy, which
       * keeps the decision where the founder can make it rather than in this file.
       */
      withPrivacyBanner: true,
      country: storefront.i18n.country,
      language: storefront.i18n.language,
    },
  };
}

export function Layout({children}: {children?: React.ReactNode}) {
  const nonce = useNonce();

  return (
    <html lang="en-IN">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <link rel="stylesheet" href={resetStyles}></link>
        <link rel="stylesheet" href={appStyles}></link>
        <link rel="stylesheet" href={designStyles}></link>
        <link rel="stylesheet" href={pageStyles}></link>
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration nonce={nonce} />
        <Scripts nonce={nonce} />
      </body>
    </html>
  );
}

export default function App() {
  const data = useRouteLoaderData<RootLoader>('root');

  if (!data) {
    return <Outlet />;
  }

  return (
    <Analytics.Provider
      cart={data.cart}
      shop={data.shop}
      consent={data.consent}
    >
      <PageLayout
        cart={data.cart}
        enquiryEmail={data.enquiryEmail}
        announcement={data.settings.announcement}
        unit={data.unit}
        site={data.site}
        social={data.social}
        newest={data.newest}
        footer={data.footer}
      >
        <Outlet />
      </PageLayout>
    </Analytics.Provider>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  const status = isRouteErrorResponse(error) ? error.status : 500;
  const notFound = status === 404;

  return (
    <div className="site route-error">
      <img
        src="/brand/phulhaar-garland.webp"
        alt=""
        width="96"
        style={{margin: '0 auto 1.5rem', width: 96}}
      />
      <p className="eyebrow">{status}</p>
      <h1>
        {notFound ? 'This page is not on the wall' : 'Something went wrong'}
      </h1>
      <p className="lede">
        {notFound
          ? 'The work may have been sold or moved.'
          : 'Please try again in a moment.'}
      </p>
      <p>
        <Link className="btn" to="/collections/all">
          See all artworks
        </Link>
      </p>
    </div>
  );
}
