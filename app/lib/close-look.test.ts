import {describe, expect, it} from 'vitest';
import {readSpots} from '~/lib/close-look';

describe('readSpots', () => {
  it('reads a spot from each line', () => {
    expect(
      readSpots(
        '30 | 45 | The first line | Drawn in lamp soot.\n72%|18%|The eye|',
      ),
    ).toEqual([
      {
        across: 30,
        down: 45,
        title: 'The first line',
        note: 'Drawn in lamp soot.',
      },
      {across: 72, down: 18, title: 'The eye', note: ''},
    ]);
  });

  it('leaves out lines it cannot place on the picture', () => {
    expect(
      readSpots(
        '\nleft | 40 | Title | Note\n120 | 40 | Off the edge | x\n10 | 20',
      ),
    ).toEqual([]);
  });

  it('stops at six', () => {
    expect(readSpots('1 | 2 | Spot | Note\n'.repeat(9))).toHaveLength(6);
  });
});
