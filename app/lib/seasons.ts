/**
 * Which of the six ritus it is today.
 *
 * Lives here rather than in the garlands route because Home needs it too: the garland band leads
 * with this season's garland, and a page that had to be told which season it is would be wrong
 * for a fortnight twice a year before anyone noticed.
 */

/**
 * The month each ritu starts, all on the 15th. Index matches `SEASONS` in `~/lib/navigation`.
 * Vasant from mid-March, then every two months round to Shishir from mid-January.
 */
const SEASON_STARTS = [2, 4, 6, 8, 10, 0];

/** A date as `month * 100 + day`, which orders correctly within a year and nothing else. */
const markOf = (month: number, day: number) => month * 100 + day;

/**
 * Which ritu a date falls in.
 *
 * Done by finding the latest start that has already passed this year, rather than by comparing
 * months in order, because Shishir wraps: it begins on 15 January and runs to 14 March, so the
 * first fortnight of January belongs to the Shishir that started the *previous* year. A plain
 * month comparison puts those two weeks in Vasant, which is two seasons out.
 */
export function currentSeasonIndex(now: Date): number {
  const mark = markOf(now.getMonth(), now.getDate());

  let best = -1;
  let bestMark = -1;
  SEASON_STARTS.forEach((startMonth, index) => {
    const startMark = markOf(startMonth, 15);
    if (startMark <= mark && startMark > bestMark) {
      best = index;
      bestMark = startMark;
    }
  });

  // Nothing has started yet this year, so we are still in last year's Shishir.
  return best === -1 ? 5 : best;
}
