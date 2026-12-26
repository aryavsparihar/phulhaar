import {GirlFigure} from '~/components/GirlFigure';
import {scaleView} from '~/lib/artwork-page';

/**
 * "Beside her": the work at its true size next to a girl 110 cm tall (brief 4.7).
 *
 * The sixth view has always been named in `viewsFor`, but nothing drew it, so it fell through to
 * whatever sixth photograph a work happened to have — usually none. The design draws it from the
 * work's own measurements instead, which is the only way it can be right for every work without
 * somebody photographing a person beside each one.
 *
 * The wall behind her is 250 cm floor to ceiling and the work hangs at the design's own height,
 * so two works of different sizes stand differently against her. That is the whole point of the
 * view: it answers "how big is this, really?" before the work arrives.
 */
export function BesideHer({
  image,
  heightCm,
  aspectRatio,
}: {
  /** The work's own picture, drawn at true size against the wall. */
  image: string | null;
  heightCm: number | null;
  /** width / height, so the picture keeps its shape as its height is set. */
  aspectRatio: number | null;
}) {
  const scale = scaleView(heightCm);

  return (
    <div
      className="scl"
      role="img"
      aria-label={`The work at its true size beside a girl 110 cm tall${
        heightCm ? `. The work is ${heightCm} cm tall.` : ''
      }`}
    >
      <span className="sfloor" />
      <span
        className="sart"
        style={{
          height: `${scale.artHeight}%`,
          bottom: `${scale.artBottom}%`,
          aspectRatio: aspectRatio ? `${aspectRatio}` : '3 / 4',
          backgroundImage: image ? `url(${image})` : undefined,
          backgroundColor: image ? undefined : '#e9dcc3',
        }}
      />
      <GirlFigure heightPct={scale.girlHeight} bottomPct={scale.girlBottom} />
    </div>
  );
}
