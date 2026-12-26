/**
 * The works a visitor has strung into their garland, kept on their device.
 *
 * One store for everything that touches it: the flower on every card, the count in the header and
 * the garland page. Each write is announced on the window, so tapping a flower on a card lights
 * the one in the header at the same moment, and a second tab catches up through the browser's own
 * `storage` event.
 *
 * Until customer accounts carry the list it lives in localStorage. Everything read back is checked
 * before it is trusted, because an older version of the site, or a person, may have written it.
 */

const STORE_KEY = 'phGarland';
const CHANGED = 'phulhaar:garland';
/** Long enough for a real wish list, short enough that a shared link still works everywhere. */
export const GARLAND_LIMIT = 60;

export interface SavedWork {
  handle: string;
  title: string;
  artist?: string;
  image?: string;
  price?: string;
  /** Width over height of the picture, so the garland page can hang it uncropped. */
  ratio?: number;
}

type Store = Pick<Storage, 'getItem' | 'setItem'> | null | undefined;

const text = (value: unknown) =>
  typeof value === 'string' && value ? value : undefined;

export function parseGarland(raw: string | null | undefined): SavedWork[] {
  if (!raw) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  const seen = new Set<string>();
  const works: SavedWork[] = [];
  for (const entry of parsed) {
    if (typeof entry !== 'object' || entry === null) continue;
    const row = entry as Record<string, unknown>;
    const handle = text(row.handle);
    const title = text(row.title);
    if (!handle || !title || seen.has(handle)) continue;
    seen.add(handle);
    works.push({
      handle,
      title,
      artist: text(row.artist),
      image: text(row.image),
      price: text(row.price),
      ratio:
        typeof row.ratio === 'number' && row.ratio > 0 ? row.ratio : undefined,
    });
  }
  return works.slice(0, GARLAND_LIMIT);
}

export function toggleSaved(works: SavedWork[], work: SavedWork): SavedWork[] {
  return works.some((saved) => saved.handle === work.handle)
    ? works.filter((saved) => saved.handle !== work.handle)
    : [...works, work].slice(-GARLAND_LIMIT);
}

export function readGarland(store: Store): SavedWork[] {
  try {
    return parseGarland(store?.getItem(STORE_KEY));
  } catch {
    // Private browsing or a blocked store: an empty garland, not a broken page.
    return [];
  }
}

export function writeGarland(store: Store, works: SavedWork[]): void {
  try {
    store?.setItem(STORE_KEY, JSON.stringify(works));
  } catch {
    // Still right on screen for this visit.
  }
  if (typeof window !== 'undefined')
    window.dispatchEvent(new CustomEvent(CHANGED, {detail: works}));
}

/** Calls back on every change, from this tab or another. Returns the way to stop. */
export function onGarlandChange(listener: (works: SavedWork[]) => void) {
  const here = (event: Event) =>
    listener((event as CustomEvent<SavedWork[]>).detail);
  const elsewhere = (event: StorageEvent) => {
    if (event.key === STORE_KEY) listener(parseGarland(event.newValue));
  };
  window.addEventListener(CHANGED, here);
  window.addEventListener('storage', elsewhere);
  return () => {
    window.removeEventListener(CHANGED, here);
    window.removeEventListener('storage', elsewhere);
  };
}

/** The view-only page a garland is shared through: the works' own handles and nothing else. */
export function shareHref(works: Pick<SavedWork, 'handle'>[]): string {
  return `/garland/shared?works=${works
    .map((work) => encodeURIComponent(work.handle))
    .join(',')}`;
}

export function sharedHandles(value: string | null | undefined): string[] {
  return [
    ...new Set(
      (value ?? '')
        .split(',')
        .map((handle) => handle.trim())
        .filter((handle) => /^[a-z0-9][a-z0-9_-]*$/i.test(handle)),
    ),
  ].slice(0, GARLAND_LIMIT);
}

/** A letter to the gallery asking about everything in the garland. */
export function garlandEnquiry(email: string, works: SavedWork[]): string {
  const list = works
    .map(({title, artist}) => `- ${title}${artist ? `, ${artist}` : ''}`)
    .join('\n');
  return `mailto:${email}?subject=${encodeURIComponent('The works in my garland')}&body=${encodeURIComponent(
    `Hello,\n\nI would like to know more about these works:\n\n${list}\n\n`,
  )}`;
}
