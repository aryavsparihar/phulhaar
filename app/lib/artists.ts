/** An artist as a face on a thread or in the directory: enough to know who they are. */
export interface ArtistFace {
  handle: string;
  name: string;
  city: string | null;
  state: string | null;
  tradition: string | null;
  portrait: string | null;
  /** The opening of their own statement, in their own words. */
  quote: string | null;
  /** The gallery's one sentence about them, for an artist who has not written a statement. */
  line: string | null;
}

/** The first sentence or two of a statement: enough to hear a voice, short enough to set large. */
export function openingOf(
  statement: string | null | undefined,
  limit = 180,
): string | null {
  const text = statement?.replace(/\s+/g, ' ').trim();
  if (!text) return null;
  if (text.length <= limit) return text;
  let kept = '';
  for (const sentence of text.match(/[^.!?।]+[.!?।]+["”’]?/g) ?? []) {
    if ((kept + sentence).length > limit) break;
    kept += sentence;
  }
  return (
    kept.trim() || `${text.slice(0, text.lastIndexOf(' ', limit)).trim()}…`
  );
}

/** The six on the thread: whoever has something to say and a face to say it with comes first. */
export function onTheThread(artists: ArtistFace[], count = 6): ArtistFace[] {
  const told = (artist: ArtistFace) =>
    (artist.quote ? 2 : artist.line ? 1 : 0) + (artist.portrait ? 1 : 0);
  return [...artists].sort((a, b) => told(b) - told(a)).slice(0, count);
}
