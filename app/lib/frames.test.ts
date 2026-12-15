import {describe, expect, it} from 'vitest';
import {chosenFrame, framesFor, NO_FRAME} from '~/lib/frames';

const field = (value: string | null | undefined) =>
  value === undefined ? undefined : {value};

const frame = (
  handle: string,
  styleName: string,
  extras: Record<string, unknown> = {},
) => ({
  handle,
  styleName: field(styleName),
  ...extras,
});

const money = (amount: string) =>
  field(JSON.stringify({amount, currency_code: 'INR'}));

describe('framesFor', () => {
  it('offers nothing when the work has no framing fields at all', () => {
    expect(framesFor(undefined)).toEqual([]);
    expect(framesFor({})).toEqual([]);
  });

  it('offers nothing when framing is switched off', () => {
    // "Some artists give no frame at all." The switch wins over a list that is still filled in,
    // so turning framing off does not also mean emptying the list.
    expect(
      framesFor({
        framingAvailable: field('false'),
        frameOverride: {
          references: {
            nodes: [frame('teak', 'Natural teak', {price: money('2000.00')})],
          },
        },
      }),
    ).toEqual([]);
  });

  it('puts "No frame" first, always selected to begin with', () => {
    const frames = framesFor({
      framingAvailable: field('true'),
      frameOverride: {
        references: {
          nodes: [frame('teak', 'Natural teak', {price: money('2000.00')})],
        },
      },
    });
    expect(frames[0]).toEqual(NO_FRAME);
    expect(frames).toHaveLength(2);
  });

  it('reads a frame in full', () => {
    const frames = framesFor({
      frameOverride: {
        references: {
          nodes: [
            frame('teak', 'Natural teak', {
              material: field('Teak'),
              swatchColour: field('#8a5a2b'),
              mouldingWidth: field(
                JSON.stringify({value: 4, unit: 'CENTIMETERS'}),
              ),
              price: money('2500.00'),
              cornerPhoto: {
                reference: {
                  image: {
                    url: 'https://cdn.example/corner.jpg',
                    altText: 'A corner',
                  },
                },
              },
            }),
          ],
        },
      },
    });
    expect(frames[1]).toEqual({
      id: 'teak',
      name: 'Natural teak',
      price: {amount: '2500.00', currencyCode: 'INR'},
      material: 'Teak',
      swatch: '#8a5a2b',
      mouldingWidth: '4 cm',
      cornerPhoto: {url: 'https://cdn.example/corner.jpg', altText: 'A corner'},
    });
  });

  it('uses the frame set when there is no override', () => {
    const frames = framesFor({
      frameSet: {
        reference: {
          name: field('Paintings on canvas, standard four'),
          frames: {
            references: {
              nodes: [
                frame('teak', 'Natural teak'),
                frame('black', 'Black wood'),
              ],
            },
          },
        },
      },
    });
    expect(frames.map((f) => f.name)).toEqual([
      'No frame',
      'Natural teak',
      'Black wood',
    ]);
  });

  it('lets an override replace the set rather than add to it', () => {
    // "Left empty, the work uses its set; filled, these replace it."
    const frames = framesFor({
      frameOverride: {references: {nodes: [frame('gilt', 'Gilt')]}},
      frameSet: {
        reference: {
          frames: {references: {nodes: [frame('teak', 'Natural teak')]}},
        },
      },
    });
    expect(frames.map((f) => f.name)).toEqual(['No frame', 'Gilt']);
  });

  it('shows a moulding named in both the set and the override only once', () => {
    const frames = framesFor({
      frameOverride: {
        references: {
          nodes: [frame('teak', 'Natural teak'), frame('teak', 'Natural teak')],
        },
      },
    });
    expect(frames).toHaveLength(2);
  });

  it('leaves out a frame nobody has named', () => {
    // The buyer would be choosing a blank.
    const frames = framesFor({
      frameOverride: {
        references: {nodes: [frame('teak', ''), frame('black', 'Black wood')]},
      },
    });
    expect(frames.map((f) => f.name)).toEqual(['No frame', 'Black wood']);
  });

  it('keeps a frame whose price did not save, rather than dropping the work', () => {
    const frames = framesFor({
      frameOverride: {
        references: {
          nodes: [frame('teak', 'Natural teak', {price: field('not json')})],
        },
      },
    });
    expect(frames[1].price).toBeNull();
  });

  it('offers no chooser when the set is empty', () => {
    // A chooser with "No frame" as its only entry is a question with one answer.
    expect(
      framesFor({frameSet: {reference: {frames: {references: {nodes: []}}}}}),
    ).toEqual([]);
  });
});

describe('chosenFrame', () => {
  const frames = framesFor({
    frameOverride: {
      references: {
        nodes: [frame('teak', 'Natural teak', {price: money('2000.00')})],
      },
    },
  });

  it('finds the frame the buyer picked', () => {
    expect(chosenFrame(frames, 'teak')?.name).toBe('Natural teak');
  });

  it('falls back to "No frame" for a choice that is not on offer', () => {
    // A stale link or a hand-edited query string should not price a frame nobody sells.
    expect(chosenFrame(frames, 'solid-gold')?.id).toBe('none');
    expect(chosenFrame(frames, null)?.id).toBe('none');
  });

  it('is null when the work offers no framing', () => {
    expect(chosenFrame([], 'teak')).toBeNull();
  });
});
