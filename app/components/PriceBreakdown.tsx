import {Money} from '@shopify/hydrogen';
import type {MoneyV2} from '@shopify/hydrogen/storefront-api-types';
import {useUnit} from '~/components/Units';
import type {FrameChoice} from '~/lib/frames';
import {buildBreakdown, money} from '~/lib/pricing';

/**
 * The price, the frame if one is chosen, the GST, the total.
 *
 * Written as a table because that is what it is: rows of a figure against what the figure is for.
 * A screen reader then reads "GST at 5%, one thousand rupees" rather than two numbers in a row
 * with nothing joining them.
 */
export function PriceBreakdown({
  price,
  gstRate,
  frame,
}: {
  price: MoneyV2;
  /** Null when nobody has set a rate for this work or its category. */
  gstRate: number | null;
  /** The chosen frame, or null when the work offers no framing. */
  frame?: FrameChoice | null;
}) {
  const breakdown = buildBreakdown({
    price,
    gstRate,
    frameLabel: frame && frame.id !== 'none' ? `${frame.name} frame` : null,
    framePrice: frame?.price ?? null,
  });

  return (
    <table className="price-breakdown">
      <caption className="visually-hidden">
        What the price is made up of
      </caption>
      <tbody>
        {breakdown.lines.map((line) => (
          <tr key={line.label}>
            <th scope="row">{line.label}</th>
            <td>
              <Money
                data={money(line.paise, breakdown.currencyCode)}
                withoutTrailingZeros
              />
            </td>
          </tr>
        ))}
        {/*
         * No rate set, no tax row. Showing "GST ₹0" would read as "this work is not taxed",
         * which is a claim nobody has made. The total then equals the price, which is honest
         * about what is known.
         */}
        {breakdown.rateMissing ? null : (
          <tr>
            <th scope="row">{breakdown.gst.label}</th>
            <td>
              <Money
                data={money(breakdown.gst.paise, breakdown.currencyCode)}
                withoutTrailingZeros
              />
            </td>
          </tr>
        )}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row">{breakdown.total.label}</th>
          <td>
            <Money
              data={money(breakdown.total.paise, breakdown.currencyCode)}
              withoutTrailingZeros
            />
          </td>
        </tr>
      </tfoot>
    </table>
  );
}

/**
 * The framing choice: as the artist finished it, or framed, and then in which frame.
 *
 * Radio buttons throughout, so a keyboard moves through the choices the way it does in any form
 * and a screen reader says how many there are.
 */
export function FrameChooser({
  frames,
  chosen,
  onChoose,
}: {
  frames: FrameChoice[];
  chosen: string;
  onChoose: (id: string) => void;
}) {
  const {length} = useUnit();
  const [unframed, ...styles] = frames;
  // No framing offered for this work: no chooser, not an empty one.
  if (!unframed || !styles.length) return null;

  const pick = styles.find((frame) => frame.id === chosen) ?? null;
  const cheapest = styles.reduce<FrameChoice>(
    (low, frame) =>
      Number(frame.price?.amount ?? 0) < Number(low.price?.amount ?? 0)
        ? frame
        : low,
    styles[0],
  );
  const wide = Number.parseFloat(pick?.mouldingWidth ?? '');

  return (
    <fieldset className="frsel">
      <legend className="rk">Framing</legend>
      <div className="frchips">
        <label className={pick ? 'frc' : 'frc on'}>
          <input
            className="vh"
            type="radio"
            name="framing"
            value="unframed"
            checked={!pick}
            onChange={() => onChoose(unframed.id)}
          />
          <b>{unframed.name}</b>
          <span>As the artist finished it</span>
        </label>
        <label className={pick ? 'frc on' : 'frc'}>
          <input
            className="vh"
            type="radio"
            name="framing"
            value="framed"
            checked={Boolean(pick)}
            onChange={() => onChoose(styles[0].id)}
          />
          <b>Framed</b>
          <span>
            {cheapest.price ? (
              <>
                From +{' '}
                <Money
                  as="span"
                  data={cheapest.price as MoneyV2}
                  withoutTrailingZeros
                />
              </>
            ) : (
              'Included'
            )}
          </span>
        </label>
      </div>
      {pick ? (
        <div className="frsty" role="group" aria-label="Frame">
          {styles.map((frame) => (
            <label
              key={frame.id}
              className={frame.id === chosen ? 'frs on' : 'frs'}
            >
              <input
                className="vh"
                type="radio"
                name="frame"
                value={frame.id}
                checked={frame.id === chosen}
                onChange={() => onChoose(frame.id)}
              />
              <i
                style={{background: frame.swatch ?? undefined}}
                aria-hidden="true"
              />
              <b>{frame.name}</b>
              {frame.price ? (
                <span>
                  +{' '}
                  <Money
                    as="span"
                    data={frame.price as MoneyV2}
                    withoutTrailingZeros
                  />
                </span>
              ) : null}
            </label>
          ))}
        </div>
      ) : null}
      <p className="frnote" aria-live="polite">
        {pick
          ? `Framed in ${pick.name.toLowerCase()}${
              wide > 0 ? `, about ${length(wide)} wider on each side` : ''
            }. It arrives with a hanging wire fitted, ready to hang.`
          : 'Sent as the artist finished it. You can frame it later, or ask us to.'}
      </p>
    </fieldset>
  );
}
