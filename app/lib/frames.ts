/**
 * The frames offered for one work.
 *
 * Artists do not offer framing the same way. Some offer three mouldings, some one, some none at
 * all, so this is per work rather than a setting for the catalogue (ticket: "build the backend so
 * I can add frame options for each product separately, including the option of no frame").
 *
 * Three admin fields decide it, and they are read in this order:
 *
 *   1. `Framing available` -- off, and the work offers no frames whatever else is set. This is
 *      the switch for "some give no frame at all", and it wins, so turning framing off for a
 *      work does not mean emptying its frame list as well.
 *   2. `Frame override` -- frames for this work alone. Filled, these are the frames.
 *   3. `Frame set` -- a reusable group. Used when there is no override, so a gallery-wide set of
 *      mouldings is named once and pointed at, and changing the set changes every work using it.
 *
 * "No frame" is not one of the entries. It is always the first choice and always selected to
 * begin with, because an unframed original is the thing being sold and a frame is an addition to
 * it. A buyer who wants no frame should not have to find that option.
 */

export interface FrameChoice {
  /** "none" for unframed, otherwise the frame metaobject's handle. */
  id: string;
  /** What the buyer reads, e.g. "Natural teak". */
  name: string;
  /** Null for "no frame", which costs nothing by definition. */
  price: {amount: string; currencyCode: string} | null;
  material?: string | null;
  /** Hex colour for the chooser's swatch. */
  swatch?: string | null;
  mouldingWidth?: string | null;
  cornerPhoto?: {url: string; altText?: string | null} | null;
}

type Field = {value?: string | null} | null | undefined;

interface RawFrame {
  handle?: string | null;
  styleName?: Field;
  material?: Field;
  swatchColour?: Field;
  mouldingWidth?: Field;
  price?: Field;
  cornerPhoto?: {
    reference?: {image?: {url: string; altText?: string | null} | null} | null;
  } | null;
}

export interface RawFrameSources {
  framingAvailable?: Field;
  frameOverride?: {references?: {nodes: RawFrame[]} | null} | null;
  frameSet?: {
    reference?: {
      name?: Field;
      frames?: {references?: {nodes: RawFrame[]} | null} | null;
    } | null;
  } | null;
}

const text = (field: Field): string => (field?.value ?? '').trim();

/**
 * A Shopify `money` field arrives as JSON: {"amount":"2000.0","currency_code":"INR"}.
 * Returned as null when it is missing or unparseable, which makes the frame free rather than
 * breaking the page -- a frame whose price did not save should not take the work down with it.
 */
function readMoney(field: Field): FrameChoice['price'] {
  const raw = text(field);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as {
      amount?: string | number;
      currency_code?: string;
    };
    if (parsed?.amount === undefined || parsed.amount === null) return null;
    return {
      amount: String(parsed.amount),
      currencyCode: parsed.currency_code || 'INR',
    };
  } catch {
    return null;
  }
}

/** A dimension field is also JSON: {"value":4.0,"unit":"CENTIMETERS"}. */
function readDimension(field: Field): string | null {
  const raw = text(field);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as {value?: number; unit?: string};
    if (parsed?.value === undefined) return null;
    const unit = (parsed.unit || '').toLowerCase().startsWith('cent')
      ? 'cm'
      : (parsed.unit || '').toLowerCase().startsWith('milli')
        ? 'mm'
        : '';
    return `${parsed.value}${unit ? ` ${unit}` : ''}`;
  } catch {
    return null;
  }
}

function readFrame(raw: RawFrame): FrameChoice | null {
  const name = text(raw.styleName);
  // A frame nobody has named cannot be offered: the buyer would be choosing a blank.
  if (!name || !raw.handle) return null;
  return {
    id: raw.handle,
    name,
    price: readMoney(raw.price),
    material: text(raw.material) || null,
    swatch: text(raw.swatchColour) || null,
    mouldingWidth: readDimension(raw.mouldingWidth),
    cornerPhoto: raw.cornerPhoto?.reference?.image
      ? {
          url: raw.cornerPhoto.reference.image.url,
          altText: raw.cornerPhoto.reference.image.altText ?? null,
        }
      : null,
  };
}

/** The "no frame" choice, which every work that offers framing at all begins on. */
export const NO_FRAME: FrameChoice = {
  id: 'none',
  name: 'No frame',
  price: null,
};

/**
 * The frames a buyer may choose for this work, "No frame" first.
 *
 * Returns an empty list when the work offers no framing, which is the signal to the page to show
 * no chooser at all rather than a chooser with one entry in it.
 */
export function framesFor(raw: RawFrameSources | undefined): FrameChoice[] {
  if (!raw) return [];

  // Framing switched off wins over any list that happens to be filled in.
  if (text(raw.framingAvailable) === 'false') return [];

  const override = (raw.frameOverride?.references?.nodes ?? [])
    .map(readFrame)
    .filter((frame): frame is FrameChoice => frame !== null);

  const fromSet = (raw.frameSet?.reference?.frames?.references?.nodes ?? [])
    .map(readFrame)
    .filter((frame): frame is FrameChoice => frame !== null);

  const frames = override.length > 0 ? override : fromSet;
  if (frames.length === 0) return [];

  // A set and an override can name the same moulding; the buyer should see it once.
  const seen = new Set<string>();
  const unique = frames.filter((frame) =>
    seen.has(frame.id) ? false : (seen.add(frame.id), true),
  );

  return [NO_FRAME, ...unique];
}

/** The chosen frame, or the default when nothing is chosen or the choice is not on offer. */
export function chosenFrame(
  frames: FrameChoice[],
  id: string | null | undefined,
): FrameChoice | null {
  if (frames.length === 0) return null;
  return frames.find((frame) => frame.id === id) ?? frames[0];
}
