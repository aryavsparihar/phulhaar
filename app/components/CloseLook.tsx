import {useState} from 'react';
import {Link} from 'react-router';
import {sized} from '~/components/ArtworkCard';
import {Eyebrow} from '~/components/Ornaments';
import {useSectionText} from '~/components/SectionHead';
import type {CloseLook as Look} from '~/lib/stories.server';

/** One work with numbered spots. Choosing a number reads the note about that part of it. */
export function CloseLook({look}: {look: Look}) {
  const [at, setAt] = useState(0);
  const written = useSectionText('Journal', 'One work, five minutes');
  const spot = look.spots[at] ?? look.spots[0];
  const {image} = look;
  return (
    <div className="wrap sec closer">
      <div className="closer-see">
        <div className="closer-pic">
          <img
            src={sized(image.url, 1200)}
            alt={image.alt}
            width={image.width}
            height={image.height}
            loading="lazy"
          />
          {look.spots.map((each, index) => (
            <button
              key={`${each.across}-${each.down}-${each.title}`}
              type="button"
              className={index === at ? 'hot on' : 'hot'}
              style={{left: `${each.across}%`, top: `${each.down}%`}}
              aria-label={`Detail ${index + 1}: ${each.title}`}
              aria-pressed={index === at}
              onClick={() => setAt(index)}
            >
              {index + 1}
            </button>
          ))}
        </div>
        <p className="closer-cap">
          <span>
            {look.artist ? `${look.artist} · ` : null}
            <Link to={`/products/${look.handle}`} prefetch="intent">
              {look.title}
            </Link>
          </span>
          {look.medium ? <span>{look.medium}</span> : null}
        </p>
      </div>
      <div className="closer-read">
        <Eyebrow>{written?.eyebrow || 'One work, five minutes'}</Eyebrow>
        <h2 className="disp h2">
          {written?.heading || 'Notice what is easy to miss'}
        </h2>
        <p className="lede">
          {written?.intro ||
            'Choose a number to read what the artist did at that spot: a line, a pigment, a choice that changes the whole work.'}
        </p>
        <div className="closer-note" aria-live="polite">
          <h3 className="disp">
            {at + 1}. {spot.title}
          </h3>
          {spot.note ? <p>{spot.note}</p> : null}
        </div>
        {look.spots.length > 1 ? (
          <p className="actions">
            <button
              type="button"
              className="btn ghost"
              onClick={() => setAt((at + 1) % look.spots.length)}
            >
              Next detail
            </button>
          </p>
        ) : null}
      </div>
    </div>
  );
}
