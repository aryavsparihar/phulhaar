import {useEffect, useState} from 'react';
import {
  isFollowing,
  readFollows,
  toggleFollow,
  writeFollows,
  type FollowedArtist,
} from '~/lib/follows';

/**
 * Follow, in the artist box on a work and on an artist's own page (brief 5.4, 11.6).
 *
 * The brief asks for the thread to be rendered on the server so that it only animates on a
 * click, which is why the tying is a class added at the moment of following rather than an
 * animation that runs whenever this mounts. A row of artist cards would otherwise all tie
 * themselves at once on every page load, which reads as decoration; a thread that ties when you
 * press it reads as something you did.
 *
 * Until there is an account to attach it to, a follow lives on the device, as the garland does,
 * and is merged at sign-in (brief 11.1). The emails to followers are Shopify Flow's job on the
 * live site, not this button's.
 */
export function FollowArtist({
  handle,
  name,
  className,
}: {
  handle: string;
  name: string;
  className?: string;
}) {
  // null until the device has been read, so the button never flashes "Follow" at someone who
  // already does, nor the other way about.
  const [follows, setFollows] = useState<FollowedArtist[] | null>(null);
  const [justTied, setJustTied] = useState(false);

  useEffect(() => {
    setFollows(readFollows(globalThis.localStorage));
  }, []);

  const following = follows ? isFollowing(follows, handle) : false;

  function press() {
    const next = toggleFollow(follows ?? [], {handle, name});
    setFollows(next);
    writeFollows(globalThis.localStorage, next);
    // Only a new follow ties the thread; letting go does not need a flourish.
    setJustTied(isFollowing(next, handle));
  }

  return (
    <button
      type="button"
      className={[
        'btn',
        'btn-quiet',
        'follow',
        following ? 'is-following' : '',
        justTied ? 'is-tying' : '',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
      aria-pressed={following}
      onClick={press}
      onAnimationEnd={() => setJustTied(false)}
      // Before the device has been read there is nothing truthful to say, so the control waits.
      disabled={follows === null}
    >
      <span className="follow-thread" aria-hidden="true" />
      {following ? 'Following' : 'Follow'}
      <span className="visually-hidden">
        {following ? ` ${name}. Press to stop following.` : ` ${name}`}
      </span>
    </button>
  );
}
