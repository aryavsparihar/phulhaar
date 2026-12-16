/**
 * Shopify menus, turned into links this site can render (brief 2 and 3.1).
 *
 * The rule the whole ticket turns on is that anything a visitor can read, see or click must be
 * changeable in Shopify without code. The footer's columns are named in the brief as one Shopify
 * menu each, and the admin guide has been telling the gallery that is where they are edited, so
 * they had better actually come from there.
 *
 * The pure parts live here: turning a menu item's absolute URL back into a path on this site,
 * and reading a menu into columns. The fetching is in `menus.server.ts`.
 */

export interface MenuLink {
  label: string;
  to: string;
}

export interface MenuColumn {
  heading: string;
  note?: string;
  links: MenuLink[];
}

/** What the Storefront API gives back for a menu item, as much of it as we use. */
export interface RawMenuItem {
  title: string;
  url?: string | null;
  items?: RawMenuItem[] | null;
}

/**
 * A menu item's address as a path on this site, or an absolute URL when it points elsewhere.
 *
 * Shopify stores menu URLs absolute, against whichever domain the admin was using: the shop's
 * myshopify address, the primary domain, or the public one. All three are us, so all three
 * become a path, which keeps navigation client-side instead of reloading the whole site. An
 * address that is genuinely somewhere else is left alone.
 */
export function menuPath(
  url: string | null | undefined,
  ours: ReadonlyArray<string | null | undefined> = [],
): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  // Already a path, which is what a menu item written by hand usually is.
  if (trimmed.startsWith('/')) return trimmed;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }
  if (parsed.protocol === 'mailto:' || parsed.protocol === 'tel:') {
    return trimmed;
  }

  const mine = ours
    .filter((host): host is string => Boolean(host))
    .map((host) => host.replace(/^https?:\/\//, '').replace(/\/$/, ''));
  if (mine.includes(parsed.host)) {
    return `${parsed.pathname}${parsed.search}${parsed.hash}` || '/';
  }
  return trimmed;
}

/** A menu's top-level items as links, dropping any that point nowhere. */
export function menuLinks(
  items: ReadonlyArray<RawMenuItem> | null | undefined,
  ours: ReadonlyArray<string | null | undefined> = [],
): MenuLink[] {
  const out: MenuLink[] = [];
  for (const item of items ?? []) {
    const to = menuPath(item.url, ours);
    if (!to || !item.title?.trim()) continue;
    out.push({label: item.title.trim(), to});
  }
  return out;
}

/**
 * A column built from a menu, falling back to the wording in the code when the menu is missing
 * or empty.
 *
 * The fallback is the point: a store that has not had its menus made yet, or a menu the gallery
 * empties by accident, must not leave a heading with nothing under it. The shipped columns are
 * what the Shopify menus are seeded from, so the two say the same thing until the gallery
 * changes one.
 */
export function columnFrom(
  shipped: MenuColumn,
  items: ReadonlyArray<RawMenuItem> | null | undefined,
  ours: ReadonlyArray<string | null | undefined> = [],
): MenuColumn {
  const links = menuLinks(items, ours);
  return links.length ? {...shipped, links} : shipped;
}
