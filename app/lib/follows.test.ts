import {describe, expect, it} from 'vitest';
import {
  FOLLOWS_KEY,
  isFollowing,
  mergeFollows,
  readFollows,
  toggleFollow,
  writeFollows,
  type FollowedArtist,
} from '~/lib/follows';

const store = (initial?: string) => {
  const held = new Map<string, string>();
  if (initial !== undefined) held.set(FOLLOWS_KEY, initial);
  return {
    getItem: (key: string) => held.get(key) ?? null,
    setItem: (key: string, value: string) => void held.set(key, value),
    held,
  };
};

const sita = {handle: 'sita-devi', name: 'Sita Devi'};
const ram = {handle: 'ram-kumar', name: 'Ram Kumar'};

describe('toggleFollow', () => {
  it('follows, and following twice is still following once', () => {
    const once = toggleFollow([], sita, 10);
    const twice = toggleFollow(toggleFollow(once, sita, 20), sita, 30);
    expect(once).toHaveLength(1);
    // off, then on again: still exactly one
    expect(twice).toHaveLength(1);
  });

  it('unfollows without touching anyone else', () => {
    const both = toggleFollow(toggleFollow([], sita, 10), ram, 20);
    const after = toggleFollow(both, sita);
    expect(after.map((f) => f.handle)).toEqual(['ram-kumar']);
  });

  it('puts the newest follow first', () => {
    const both = toggleFollow(toggleFollow([], sita, 10), ram, 20);
    expect(both[0].handle).toBe('ram-kumar');
  });
});

describe('reading what is on the device', () => {
  it('gives nothing back when nothing was ever saved', () => {
    expect(readFollows(store())).toEqual([]);
    expect(readFollows(null)).toEqual([]);
  });

  it('survives a store holding something that is not a follow list', () => {
    expect(readFollows(store('not json'))).toEqual([]);
    expect(readFollows(store('{"a":1}'))).toEqual([]);
    expect(readFollows(store('[1,2,3]'))).toEqual([]);
  });

  it('skips entries an older version of the site may have written', () => {
    const raw = JSON.stringify([
      {handle: 'sita-devi', name: 'Sita Devi', at: 5},
      {handle: 'no-name', at: 6},
      {name: 'No handle', at: 7},
      {handle: 'sita-devi', name: 'Duplicate', at: 8},
    ]);
    expect(readFollows(store(raw)).map((f) => f.handle)).toEqual(['sita-devi']);
  });

  it('writes what can be read back', () => {
    const s = store();
    const follows = toggleFollow([], sita, 42);
    writeFollows(s, follows);
    expect(readFollows(s)).toEqual(follows);
  });

  it('does not take the page down when the store refuses to write', () => {
    const refusing = {
      getItem: () => null,
      setItem: () => {
        throw new Error('quota');
      },
    };
    expect(() => writeFollows(refusing, [])).not.toThrow();
  });
});

describe('isFollowing', () => {
  it('answers for the artist asked about, not any artist', () => {
    const follows = toggleFollow([], sita, 1);
    expect(isFollowing(follows, 'sita-devi')).toBe(true);
    expect(isFollowing(follows, 'ram-kumar')).toBe(false);
  });
});

describe('mergeFollows', () => {
  it('keeps everything from both the account and the device', () => {
    const account: FollowedArtist[] = [{...sita, at: 100}];
    const device: FollowedArtist[] = [{...ram, at: 200}];
    expect(mergeFollows(account, device)).toHaveLength(2);
  });

  it('keeps the earlier date, since the question is since when', () => {
    const account: FollowedArtist[] = [{...sita, at: 500}];
    const device: FollowedArtist[] = [{...sita, at: 100}];
    const merged = mergeFollows(account, device);
    expect(merged).toHaveLength(1);
    expect(merged[0].at).toBe(100);
  });

  it('never costs someone a follow they made on a phone', () => {
    const merged = mergeFollows([], [{...ram, at: 7}]);
    expect(merged.map((f) => f.handle)).toEqual(['ram-kumar']);
  });
});
