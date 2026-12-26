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
  const follow = useFollow(handle, name);
  return <FollowButton name={name} follow={follow} className={className} />;
}

function useFollow(handle: string, name: string) {
  // null until the device has been read, so the button never flashes "Follow" at someone who
  // already does, nor the other way about.
  const [follows, setFollows] = useState<FollowedArtist[] | null>(null);
  // Which way the thread is moving, set only by a press so that a page full of artists is still.
  const [tying, setTying] = useState<'f-tie' | 'f-untie' | ''>('');

  useEffect(() => {
    setFollows(readFollows(globalThis.localStorage));
  }, []);

  function press() {
    // Read again rather than trusting what this button last saw: another artist on the same page
    // may have been followed since.
    const next = toggleFollow(readFollows(globalThis.localStorage), {
      handle,
      name,
    });
    setFollows(next);
    writeFollows(globalThis.localStorage, next);
    setTying(isFollowing(next, handle) ? 'f-tie' : 'f-untie');
  }

  return {
    ready: follows !== null,
    following: follows ? isFollowing(follows, handle) : false,
    tying,
    press,
  };
}

/**
 * An artist in the directory: a round portrait to press, with Follow beneath. The thread draws
 * itself round the portrait as well, and stays there for as long as they are followed.
 */
export function FollowFace({
  handle,
  name,
  children,
}: {
  handle: string;
  name: string;
  /** Given the ring to place around the portrait. */
  children: (ring: React.ReactNode) => React.ReactNode;
}) {
  const follow = useFollow(handle, name);
  return (
    <div
      className={['fwrap', follow.tying].filter(Boolean).join(' ')}
      data-fon={follow.following ? '1' : ''}
    >
      {children(
        <svg
          className="fring"
          width="152"
          height="152"
          viewBox="0 0 152 152"
          aria-hidden="true"
          focusable="false"
        >
          <path
            className="fthr"
            pathLength="1"
            d="M76 11.5 A64.5 64.5 0 0 1 76 140.5 A64.5 64.5 0 0 1 76 11.5"
          />
          <g transform="translate(76 11.5) scale(1.25) translate(-10 -6)">
            <KnotParts />
          </g>
        </svg>,
      )}
      <FollowButton name={name} follow={follow} />
    </div>
  );
}

function FollowButton({
  name,
  follow: {ready, following, tying, press},
  className,
}: {
  name: string;
  follow: ReturnType<typeof useFollow>;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={['follow', tying, className].filter(Boolean).join(' ')}
      aria-pressed={following}
      onClick={press}
      // Before the device has been read there is nothing truthful to say, so the control waits.
      disabled={!ready}
      title={
        following
          ? undefined
          : 'Tie a thread to this artist and hear when new work arrives'
      }
    >
      <FollowKnot />
      <span className="flab">{following ? 'Following' : 'Follow'}</span>
      <span className="visually-hidden">
        {following ? ` ${name}. Press to stop following.` : ` ${name}`}
      </span>
    </button>
  );
}

/** The gold thread that ties itself in a bow when you follow, and comes undone when you stop. */
function FollowKnot() {
  return (
    <svg
      className="fk"
      width="18"
      height="15"
      viewBox="0 0 20 16"
      aria-hidden="true"
      focusable="false"
    >
      <KnotParts />
    </svg>
  );
}

/** Everyone followed on this device, or `null` until it has been read. */
export function useFollows() {
  const [follows, setFollows] = useState<FollowedArtist[] | null>(null);
  useEffect(() => {
    const read = () => setFollows(readFollows(globalThis.localStorage));
    read();
    // Fires for another tab; a change made here is already on the button that made it.
    window.addEventListener('storage', read);
    return () => window.removeEventListener('storage', read);
  }, []);
  return follows;
}

/** The bow by itself, tied: for a request that has been put together. */
export function TiedKnot() {
  return (
    <span className="follow f-tie knot-only" aria-hidden="true">
      <svg
        className="fk"
        width="18"
        height="15"
        viewBox="0 0 20 16"
        focusable="false"
      >
        <KnotParts />
      </svg>
    </span>
  );
}

function KnotParts() {
  const sparks = [
    [-9, -5],
    [9, -5],
    [0, -9],
    [-7, 6],
    [7, 6],
  ];
  return (
    <>
      <g className="fkg">
        <path
          className="fkl1"
          pathLength="1"
          d="M10 6 C6.5 0.5 1.5 2.5 3 6.5 C4.5 10 8.5 8.5 10 6"
        />
        <path
          className="fkl2"
          pathLength="1"
          d="M10 6 C11.5 3.5 15.5 2 17 6.5 C18.5 10 13.5 11.5 10 6"
        />
        <path
          className="fkt"
          pathLength="1"
          d="M10 6 C9.2 9 8.4 11.5 7.6 14.5"
        />
        <path
          className="fkt"
          pathLength="1"
          d="M10 6 C10.8 9 11.6 11.5 12.4 14.5"
        />
        <circle className="fkb" cx="10" cy="6" r="1.9" />
      </g>
      <g className="fksp">
        {sparks.map(([x, y]) => (
          <circle
            key={`${x}${y}`}
            cx="10"
            cy="6"
            r=".85"
            style={{'--sx': `${x}px`, '--sy': `${y}px`} as React.CSSProperties}
          />
        ))}
      </g>
    </>
  );
}
