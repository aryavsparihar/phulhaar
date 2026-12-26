/**
 * "One work, five minutes": numbered spots on a picture, each with a short note.
 *
 * The gallery writes them in one box, a line to a spot: how far across, how far down, a title and
 * a note, with bars between. One box rather than a list of entries because the spots only mean
 * anything together, and because moving one is then a matter of changing a number.
 */
export interface Spot {
  /** Per cent from the left and the top of the picture. */
  across: number;
  down: number;
  title: string;
  note: string;
}

const percent = (text: string): number | null => {
  // Reads as far as the number goes, so "40" and "40%" are the same place.
  const value = Number.parseFloat(text);
  return Number.isFinite(value) && value >= 0 && value <= 100 ? value : null;
};

/** Six is as many as stay apart on a phone. A line that cannot be read is left out. */
export function readSpots(text: string, most = 6): Spot[] {
  return text
    .split('\n')
    .flatMap((line) => {
      const [across = '', down = '', title = '', ...note] = line
        .split('|')
        .map((part) => part.trim());
      const x = percent(across);
      const y = percent(down);
      return x === null || y === null || !title
        ? []
        : [{across: x, down: y, title, note: note.join(' | ')}];
    })
    .slice(0, most);
}
