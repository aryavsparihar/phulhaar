import type {Storefront} from '@shopify/hydrogen';
import {FOOTER_COLUMNS, NAV_NAMES, type NavName} from '~/lib/navigation';
import {columnFrom, namesFromMenu, type MenuColumn} from '~/lib/menus';

/**
 * The footer's link columns, from Shopify menus (brief 3.1).
 *
 * One menu per column, exactly as the brief names them, fetched in a single query so the footer
 * -- which is on every page -- costs one round trip rather than three. Cached long: a menu
 * changes when the gallery changes it, which is rarely, and the footer blocking on three queries
 * per page would be paid for by every visitor.
 *
 * Every column falls back to the wording shipped in `navigation.ts`, which is also what the
 * menus are seeded from. A store whose menus have not been made yet, a menu emptied by accident,
 * or a failed query all end with the footer the site has always had rather than with headings
 * standing over nothing.
 */

const FOOTER_MENUS_QUERY = `#graphql
  fragment FooterMenuItem on MenuItem {
    id
    title
    url
  }
  query FooterMenus($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    gallery: menu(handle: "footer-gallery") {
      items { ...FooterMenuItem }
    }
    buying: menu(handle: "footer-buying") {
      items { ...FooterMenuItem }
    }
    professionals: menu(handle: "footer-professionals") {
      items { ...FooterMenuItem }
    }
    shop {
      primaryDomain { url }
    }
  }
` as const;

export async function footerColumns(
  storefront: Storefront,
  publicStoreDomain?: string,
): Promise<MenuColumn[]> {
  const shipped = FOOTER_COLUMNS.map((column) => ({
    heading: column.heading,
    note: 'note' in column ? column.note : undefined,
    links: column.links.map((link) => ({label: link.label, to: link.to})),
  }));

  const data = await storefront
    .query(FOOTER_MENUS_QUERY, {cache: storefront.CacheLong()})
    .catch(() => null);
  if (!data) return shipped;

  // Every address that is really us, so a menu item written against any of them stays internal.
  const ours = [data.shop?.primaryDomain?.url, publicStoreDomain];
  const byHeading = [data.gallery, data.buying, data.professionals];

  return shipped.map((column, index) =>
    columnFrom(column, byHeading[index]?.items, ours),
  );
}

/**
 * The header's garland of names, from Shopify's `main-menu` (brief 2 and 7.7).
 *
 * Three levels, which is as deep as the Shopify admin nests and exactly what the design needs:
 * the name, its column headings, and the links under each heading. A name with no children is a
 * plain link, which is what Traditions, Garlands, Artists and The journal are.
 *
 * A store with no `main-menu`, or one that cannot be reached, gets the garland the site ships
 * with. The header is how everything else is found, so it is never allowed to be empty.
 */
const MAIN_MENU_QUERY = `#graphql
  query MainMenu($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    menu(handle: "main-menu") {
      items {
        id
        title
        url
        items {
          id
          title
          url
          items {
            id
            title
            url
          }
        }
      }
    }
    shop {
      primaryDomain { url }
    }
  }
` as const;

export async function headerNames(storefront: Storefront): Promise<NavName[]> {
  const data = await storefront
    .query(MAIN_MENU_QUERY, {cache: storefront.CacheLong()})
    .catch(() => null);

  const ours = [data?.shop?.primaryDomain?.url];

  return namesFromMenu(NAV_NAMES, data?.menu?.items, ours);
}
