import {Money} from '@shopify/hydrogen';
import type {MoneyV2} from '@shopify/hydrogen/storefront-api-types';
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
 * The frame chooser.
 *
 * A radio group, not a dropdown: there are rarely more than four frames, and the point is to see
 * them side by side with their prices rather than one at a time behind a click. "No frame" is
 * the first and is selected to begin with.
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
  // No framing offered for this work: no chooser, not an empty one.
  if (frames.length === 0) return null;

  return (
    <fieldset className="frame-chooser">
      <legend>Frame</legend>
      <div className="frame-options">
        {frames.map((frame) => (
          <label
            className={`frame-option${chosen === frame.id ? ' is-chosen' : ''}`}
            key={frame.id}
          >
            <input
              checked={chosen === frame.id}
              name="frame"
              onChange={() => onChoose(frame.id)}
              type="radio"
              value={frame.id}
            />
            {frame.swatch ? (
              <span
                aria-hidden="true"
                className="frame-swatch"
                style={{background: frame.swatch}}
              />
            ) : null}
            <span className="frame-name">{frame.name}</span>
            {frame.price ? (
              <span className="frame-price">
                +<Money data={frame.price as MoneyV2} withoutTrailingZeros />
              </span>
            ) : null}
            {frame.material || frame.mouldingWidth ? (
              <span className="frame-note">
                {[frame.material, frame.mouldingWidth]
                  .filter(Boolean)
                  .join(', ')}
              </span>
            ) : null}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
