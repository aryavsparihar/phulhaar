import {useState} from 'react';
import {Link} from 'react-router';
import {sized} from '~/components/ArtworkCard';
import {Thread} from '~/components/Ornaments';
import type {ArtistFace} from '~/lib/artists';
import {initialOf} from '~/lib/gallery';

/** An artist's portrait in a circle, or their initial where there is no portrait. */
export function Face({
  artist,
  width = 240,
}: {
  artist: Pick<ArtistFace, 'name' | 'portrait'>;
  width?: number;
}) {
  return (
    <span
      className={artist.portrait ? 'face' : 'face blank'}
      aria-hidden="true"
      style={
        artist.portrait
          ? {backgroundImage: `url("${sized(artist.portrait, width)}")`}
          : undefined
      }
    >
      {artist.portrait ? null : (
        <span className="disp">{initialOf(artist.name)}</span>
      )}
    </span>
  );
}

export const placeOf = (artist: Pick<ArtistFace, 'city' | 'state'>) =>
  [artist.city, artist.state].filter(Boolean).join(', ');

/** Artists strung on a thread. Choosing one shows a line from them below. */
export function ArtistThread({artists}: {artists: ArtistFace[]}) {
  const [at, setAt] = useState(0);
  const chosen = artists[at] ?? artists[0];
  if (!chosen) return null;
  return (
    <>
      <div className="thr-scroll">
        <div
          className="thr"
          style={{'--n': artists.length, '--g': '24px'} as React.CSSProperties}
        >
          {artists.map((artist, index) => (
            <button
              key={artist.handle}
              type="button"
              className={index === at ? 'ab on' : 'ab'}
              aria-pressed={index === at}
              onClick={() => setAt(index)}
            >
              <Thread />
              <span className="bead" aria-hidden="true" />
              <span className="strand" aria-hidden="true" />
              <span className="pf">
                <Face artist={artist} />
              </span>
              <span className="ab-name">{artist.name}</span>
              <span className="ab-line">
                {artist.tradition ?? placeOf(artist)}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="hear" aria-live="polite">
        <Face artist={chosen} />
        <div className="hear-words">
          <span className="eyebrow">
            {[chosen.tradition, placeOf(chosen)].filter(Boolean).join(' · ')}
          </span>
          {/* Only an artist's own statement is quoted; our line about them is not their words. */}
          {chosen.quote || chosen.line ? (
            <p className="ser">
              {chosen.quote ? `“${chosen.quote}”` : chosen.line}
            </p>
          ) : null}
          <span className="hear-name">{chosen.name}</span>
        </div>
        <div className="actions">
          <Link
            className="btn"
            to={`/artists/${chosen.handle}`}
            prefetch="intent"
          >
            Visit the studio
          </Link>
          <Link
            className="btn ghost"
            to={`/artists/${chosen.handle}#works`}
            prefetch="intent"
          >
            See their works
          </Link>
        </div>
      </div>
    </>
  );
}
