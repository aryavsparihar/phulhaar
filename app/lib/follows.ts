/**
 * Following an artist (brief 5.4 and 11.6).
 *
 * The artist box on a work and on an artist's own page offers Follow, so that a visitor hears
 * when that artist adds something. On the live site a follow belongs to the customer, and the
 * emails go out through Shopify Flow; until there is an account to attach it to it lives on the
 * device, exactly as the garland does, and is merged at sign-in (brief 11.1).
 *
 * The reading and writing here are pure apart from the store itself, so the rules can be tested
 * without a browser: a follow is kept once however many times it is tapped, the newest is first,
 * and anything an older version of the site wrote that no longer looks right is skipped rather
 * than trusted.
 */

export const FOLLOWS_KEY = 'phFollows';

export interface FollowedArtist {
  handle: string;
  name: string;
  /** When it was followed, so the list can be newest first and so a merge can resolve order. */
  at: number;
}

/** A minimal store, so these rules can be exercised without a browser. */
export interface FollowStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function clean(parsed: unknown): FollowedArtist[] {
  if (!Array.isArray(parsed)) return [];
  const seen = new Set<string>();
  const out: FollowedArtist[] = [];
  for (const entry of parsed) {
    if (typeof entry !== 'object' || entry === null) continue;
    const {handle, name, at} = entry as Partial<FollowedArtist>;
    if (typeof handle !== 'string' || !handle) continue;
    if (typeof name !== 'string' || !name) continue;
    if (seen.has(handle)) continue;
    seen.add(handle);
    out.push({handle, name, at: typeof at === 'number' ? at : 0});
  }
  return out.sort((a, b) => b.at - a.at);
}

export function readFollows(store: FollowStore | null | undefined) {
  if (!store) return [];
  try {
    const raw = store.getItem(FOLLOWS_KEY);
    return raw ? clean(JSON.parse(raw) as unknown) : [];
  } catch {
    // Private browsing, cleared data, or a blocked store: nobody followed, not a broken page.
    return [];
  }
}

export function writeFollows(
  store: FollowStore | null | undefined,
  follows: FollowedArtist[],
) {
  if (!store) return;
  try {
    store.setItem(FOLLOWS_KEY, JSON.stringify(follows));
  } catch {
    // A full or blocked store must not take the page down with it.
  }
}

export function isFollowing(follows: FollowedArtist[], handle: string) {
  return follows.some((follow) => follow.handle === handle);
}

/**
 * Follow or unfollow, returning the new list. Following twice is following once.
 *
 * `now` is passed in rather than read, so a test can say when and a merge can order two devices'
 * lists against each other later.
 */
export function toggleFollow(
  follows: FollowedArtist[],
  artist: {handle: string; name: string},
  now: number = Date.now(),
): FollowedArtist[] {
  if (isFollowing(follows, artist.handle)) {
    return follows.filter((follow) => follow.handle !== artist.handle);
  }
  return [{handle: artist.handle, name: artist.name, at: now}, ...follows];
}

/**
 * Merge what a device has followed into what the account already holds (brief 11.1).
 *
 * The earlier follow wins on date, because the question a merge answers is "since when", and
 * nothing is ever dropped: signing in should never cost someone a follow they made on a phone.
 */
export function mergeFollows(
  account: FollowedArtist[],
  device: FollowedArtist[],
): FollowedArtist[] {
  const byHandle = new Map<string, FollowedArtist>();
  for (const follow of [...account, ...device]) {
    const held = byHandle.get(follow.handle);
    if (!held || (follow.at && follow.at < held.at)) {
      byHandle.set(follow.handle, {
        ...follow,
        name: follow.name || held?.name || '',
      });
    }
  }
  return [...byHandle.values()].sort((a, b) => b.at - a.at);
}
