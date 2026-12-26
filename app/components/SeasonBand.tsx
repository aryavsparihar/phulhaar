import {Link} from 'react-router';
import {sized} from '~/components/ArtworkCard';
import {Band} from '~/components/Band';
import {Arrow, Eyebrow} from '~/components/Ornaments';
import {useSectionText} from '~/components/SectionHead';
import type {SeasonGarland} from '~/lib/garlands.server';

const picture = (url: string, width: number) => ({
  backgroundImage: `url("${sized(url, width)}")`,
});

/** This season's garland, strung across the gallery between two hangs of works. */
export function SeasonBand({garland}: {garland: SeasonGarland}) {
  return (
    <Link to={`/garlands/${garland.handle}`} className="gband">
      {garland.beads.length ? (
        <span className="gbeads" aria-hidden="true">
          {garland.beads.map((url) => (
            <span key={url} className="gbead" style={picture(url, 120)} />
          ))}
        </span>
      ) : null}
      <span className="gband-words">
        <span className="eyebrow">This season’s garland</span>
        <span className="disp">{garland.name}</span>
        {garland.intro ? <span>{garland.intro}</span> : null}
      </span>
      <span className="more">
        See the garland <Arrow />
      </span>
    </Link>
  );
}

/** "Before you go": Home and the gallery close with it, and no other page does. */
export function BeforeYouGo({
  page,
  garland,
}: {
  page: string;
  garland: SeasonGarland | null;
}) {
  const written = useSectionText(page, 'Before you go');
  return (
    <Band page={page} section="Before you go" className="before">
      <div className="wrap before-in">
        <div className="before-words">
          <Eyebrow>{written?.eyebrow || 'Before you go'}</Eyebrow>
          <h2 className="disp">
            {written?.heading ||
              'Can’t find it on these walls? Tell us what you have in mind and we will ask our artists.'}
          </h2>
          {written?.intro ? <p className="lede">{written.intro}</p> : null}
          <p className="actions">
            <Link className="btn" to={written?.buttonLink || '/commissions'}>
              {written?.buttonLabel || 'Ask for a commission'}
            </Link>
          </p>
        </div>
        {garland ? (
          <Link to={`/garlands/${garland.handle}`} className="card fgar">
            {garland.cover ? (
              <span className="fgar-pic" style={picture(garland.cover, 900)} />
            ) : null}
            <span className="fgar-words">
              <span className="eyebrow">This season’s garland</span>
              <span className="disp">{garland.name}</span>
              <span className="more">
                See the garland <Arrow />
              </span>
            </span>
          </Link>
        ) : null}
      </div>
    </Band>
  );
}
