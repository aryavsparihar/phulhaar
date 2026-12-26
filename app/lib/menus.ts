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

/**
 * The header's garland of names, from Shopify's `main-menu` (brief 2 and 7.7).
 *
 * This is the last place the site fell short of "everything I can see, I can edit". The menu
 * nests three deep, which is what the design needs and what the Shopify admin allows: each
 * top-level item is one of the eight names; under a kind, each child is a column heading; under
 * a heading, each child is a link.
 *
 * Two things are deliberately **not** taken from the menu, because they are structure rather
 * than wording. A name keeps the `kind` of the shipped name it matches, since that is what makes
 * it a dropdown at all and what the "appears only when it has work" rule keys on; and the
 * "Newly arrived" column that closes every kind's panel is appended from code, because the brief
 * requires every dropdown to end with it and filling itself from the catalogue is not something
 * a menu can express.
 *
 * Anything the menu does not cover falls back to the shipped garland, name by name. A menu with
 * three names in it gives three names, which is the gallery's decision; a menu that does not
 * exist gives all eight, which is ours.
 *
 * **The menu is only adopted once it is recognisably ours.** Every Shopify store is created with
 * a `main-menu` already in it -- Shopify's own `Home, Catalog, Contact`, or whatever a demo
 * store was seeded with -- and reading that blindly would replace Phulhaar's garland with
 * somebody else's shop the first time the site was deployed. So at least one top-level name has
 * to match one the site ships with. Rename the first item to `Paintings` and the menu takes
 * over; leave it untouched and it is ignored, which is what an untouched menu means.
 */
export function namesFromMenu<
  T extends {
    label: string;
    to: string;
    kind?: string;
    columns?: Array<{
      heading: string;
      links: Array<{label: string; to: string}>;
    }>;
  },
>(
  shipped: T[],
  items: ReadonlyArray<RawMenuItem> | null | undefined,
  ours: ReadonlyArray<string | null | undefined> = [],
): T[] {
  if (!items?.length) return shipped;

  const byLabel = new Map(
    shipped.map((name) => [name.label.trim().toLowerCase(), name]),
  );

  // An untouched or unrelated menu is not an instruction to throw the garland away.
  const ourMenu = items.some((item) =>
    byLabel.has((item.title ?? '').trim().toLowerCase()),
  );
  if (!ourMenu) return shipped;

  const out: T[] = [];
  for (const item of items) {
    const label = item.title?.trim();
    const to = menuPath(item.url, ours);
    if (!label || !to) continue;

    const match = byLabel.get(label.toLowerCase());

    const columns = (item.items ?? [])
      .map((child) => ({
        heading: child.title?.trim() ?? '',
        links: menuLinks(child.items, ours),
      }))
      .filter((column) => column.heading && column.links.length);

    /*
     * The shipped panel's last column is "Newly arrived", which every dropdown must end with.
     * It is kept whatever the menu says, since a menu cannot express a list that fills itself.
     */
    const shippedTail = match?.columns?.[match.columns.length - 1];
    const withTail =
      columns.length && shippedTail?.heading === 'Newly arrived'
        ? [...columns, shippedTail]
        : columns;

    out.push({
      ...(match ?? ({} as T)),
      label,
      to,
      // kind is structure, not wording: it decides whether this name is a dropdown at all.
      ...(match?.kind ? {kind: match.kind} : {}),
      ...(withTail.length ? {columns: withTail} : {}),
    } as T);
  }

  return out.length ? out : shipped;
}
