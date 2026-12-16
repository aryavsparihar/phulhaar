import type {Storefront} from '@shopify/hydrogen';
import {FOOTER_COLUMNS} from '~/lib/navigation';
import {columnFrom, type MenuColumn} from '~/lib/menus';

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
