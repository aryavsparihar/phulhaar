import {handleOf} from '~/lib/navigation';

/** A tradition as the Traditions page tells it. */
export interface TraditionStory {
  handle: string;
  name: string;
  /** Under the name in the list. */
  where: string;
  /** Above the name on the card. */
  from: string;
  lookFor: string;
  note: string;
}

const told = (
  name: string,
  where: string,
  lookFor: string,
  note: string,
  from = `From ${where}`,
): TraditionStory => ({
  handle: handleOf(name),
  name,
  where,
  from,
  lookFor,
  note,
});

/** The six the page opens with. `Indian tradition` entries in the admin replace or add to them. */
export const TOLD_TRADITIONS: TraditionStory[] = [
  told(
    'Madhubani',
    'Mithila, Bihar',
    'Double outlines and dense, finely detailed patterns.',
    'Traditionally painted by women of the Mithila region to mark festivals and weddings.',
  ),
  told(
    'Pichwai',
    'Nathdwara, Rajasthan',
    'Shrinathji, a form of Krishna, at the centre, with cows or festival scenes such as Sharad Purnima and Holi.',
    'The name means “that which hangs from the back”. Pichwais are usually painted on cloth.',
  ),
  told(
    'Gond art',
    'Central India',
    'Creatures and trees of the forest, patterned with dots, dashes and fine lines.',
    'Gond painting as it is known today took shape at Bharat Bhavan in Bhopal, where Jangarh Singh Shyam (1962–2001) worked.',
    'From central India',
  ),
  told(
    'Warli',
    'Maharashtra',
    'White figures made from circles, triangles and squares, often dancing in a ring.',
    'Made by the Warli people of the North Sahyadri range, traditionally on mud walls with a white paste of rice flour and water.',
  ),
  told(
    'Pattachitra',
    'Odisha and West Bengal',
    'Bold, clean outlines, decorative borders and stories from mythology, often of Jagannath.',
    'Patta means canvas and chitra means picture. Some of the finest work comes from Raghurajpur, near Puri.',
  ),
  told(
    'Contemporary',
    'Painting, drawing, sculpture, textile',
    'No fixed rules. Look for the artist’s own hand and the ideas they keep returning to.',
    'Painting, drawing, sculpture and textile, shown beside the traditions rather than apart from them.',
    'Beside the traditions',
  ),
];

export interface TraditionEntry {
  name?: string | null;
  place?: string | null;
  lookFor?: string | null;
  note?: string | null;
}

/**
 * The shipped six with the gallery's own words laid over them, field by field, and any other
 * tradition that has been given something to look for added after. Contemporary stays last: it is
 * what sits beside the traditions, not one of them.
 */
export function traditionStories(entries: TraditionEntry[]): TraditionStory[] {
  const written = new Map<string, TraditionEntry>();
  for (const entry of entries) {
    const name = entry.name?.trim();
    if (name) written.set(handleOf(name), entry);
  }
  const shipped = TOLD_TRADITIONS.map((story) => {
    const entry = written.get(story.handle);
    if (!entry) return story;
    // A place in the admin belongs to the map card, so it moves the page only once somebody has
    // written the page's own words as well.
    const place = entry.lookFor?.trim() ? entry.place?.trim() : null;
    return {
      ...story,
      where: place || story.where,
      from: place ? `From ${place}` : story.from,
      lookFor: entry.lookFor?.trim() || story.lookFor,
      note: entry.note?.trim() || story.note,
    };
  });
  const known = new Set(shipped.map((story) => story.handle));
  const added = [...written]
    .filter(([handle, entry]) => !known.has(handle) && entry.lookFor?.trim())
    .map(([, entry]) =>
      told(
        entry.name!.trim(),
        entry.place?.trim() || 'India',
        entry.lookFor!.trim(),
        entry.note?.trim() ?? '',
      ),
    );
  return [...shipped.slice(0, -1), ...added, ...shipped.slice(-1)];
}
