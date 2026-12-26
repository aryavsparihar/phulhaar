import {Link} from 'react-router';
import {sized} from '~/components/ArtworkCard';
import {Arrow} from '~/components/Ornaments';
import type {GarlandTile, SeasonGarland} from '~/lib/garlands.server';
import {handleOf, SEASONS} from '~/lib/navigation';

/**
 * This season's garland, on Home and at the top of Garlands.
 *
 * Between the turn of the season and the new garland being strung there is nothing to link to,
 * so the card says which season it is and leads to the works that suit it.
 */
export function SeasonFeature({
  season,
  garland,
}: {
  /** The ritu it is today. */
  season: string;
  garland: SeasonGarland | null;
}) {
  const ritu = SEASONS.find(({name}) => name === season) ?? SEASONS[0];
  return (
    <Link
      className="card sfeature"
      to={
        garland
          ? `/garlands/${garland.handle}`
          : `/collections/all?season=${handleOf(ritu.name)}`
      }
      prefetch="intent"
    >
      <span className="sfeature-words">
        <span className="eyebrow">
          {garland ? 'This season’s garland' : 'This season'}
        </span>
        <span className="disp">
          {garland ? garland.name : `${ritu.name}, the ${ritu.gloss}`}
        </span>
        <span className="lede">
          {garland?.intro ||
            `The traditional Indian year has six seasons. ${ritu.name} begins in ${ritu.from}, and each season gets its own garland of works.`}
        </span>
        <span className="sfeature-facts">
          {garland ? (
            <span>Strung by {garland.strungBy}</span>
          ) : (
            <span>Its garland is being strung</span>
          )}
          <span>A new garland each season</span>
        </span>
        <span className="more">
          {garland ? 'See the garland' : `See works for ${ritu.name}`} <Arrow />
        </span>
      </span>
      {garland?.pieces.length ? (
        <span className="sfeature-pieces" aria-hidden="true">
          {garland.pieces.map((piece) => (
            <span
              key={piece.url}
              style={{
                aspectRatio: String(piece.ratio),
                flexGrow: Math.sqrt(piece.ratio),
                backgroundImage: `url("${sized(piece.url, 600)}")`,
              }}
            />
          ))}
        </span>
      ) : null}
    </Link>
  );
}

/** Five garlands and an arch for the guests, each at its own shape. */
export function GarlandTiles({
  tiles,
  guest,
}: {
  tiles: GarlandTile[];
  /** The newest garland a guest has strung, which the arch leads to. */
  guest: string | null;
}) {
  if (!tiles.length && !guest) return null;
  const arch = (
    <>
      <span className="arch guest">
        <span className="ser">Guest garlands</span>
      </span>
      <span>
        <span className="tname disp">Strung by guest curators</span>
        <span className="tline">Made with curators we invite</span>
      </span>
    </>
  );
  return (
    <div className="gtiles">
      {tiles.map((tile) => (
        <Link
          key={tile.handle}
          className="tile"
          to={`/garlands/${tile.handle}`}
          prefetch="intent"
        >
          <span
            className="arch"
            style={{
              aspectRatio: String(tile.ratio),
              backgroundImage: tile.cover
                ? `url("${sized(tile.cover, 500)}")`
                : undefined,
            }}
          />
          <span>
            <span className="tname disp">{tile.name}</span>
            {tile.line ? <span className="tline">{tile.line}</span> : null}
          </span>
        </Link>
      ))}
      {guest ? (
        <Link className="tile" to={`/garlands/${guest}`} prefetch="intent">
          {arch}
        </Link>
      ) : (
        <div className="tile">{arch}</div>
      )}
    </div>
  );
}
