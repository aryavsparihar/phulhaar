import {RASAS} from '~/lib/navigation';

/**
 * The Journal's stories, as every page that shows one needs them.
 *
 * Filing is by tag. A story tagged `Shringara` appears under Shringara, and a story tagged
 * `Materials` shows "Materials" as its kicker. One tag list doing both jobs is deliberate: the
 * gallery types tags into Shopify already, and a second taxonomy would be a second thing to keep
 * straight for no gain.
 */

export type Rasa = (typeof RASAS)[number];

const rasaTagged = (tag: string) =>
  RASAS.find((rasa) => rasa.name.toLowerCase() === tag.trim().toLowerCase());

/** The mood a story is filed under: its first tag that names one. */
export function rasaOf(tags: string[]): Rasa | null {
  for (const tag of tags) {
    const rasa = rasaTagged(tag);
    if (rasa) return rasa;
  }
  return null;
}

/**
 * The kicker over a story: its first tag that is not a rasa.
 *
 * The rasa is how the story is *filed* and already has its own chips, so repeating it over the
 * title would say the same thing twice. "Materials", "Studio visit", "Close look" is what the
 * preview shows there, and those are ordinary tags.
 */
export function kickerFor(tags: string[]): string | null {
  return tags.find((tag) => tag.trim() && !rasaTagged(tag))?.trim() || null;
}

/** Roughly how long a story takes to read, at 220 words a minute, floored at one. */
export function readingMinutes(html: string | null | undefined): number | null {
  if (!html) return null;
  const words = html
    .replace(/<[^>]*>/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  if (!words) return null;
  return Math.max(1, Math.round(words / 220));
}

export function minutesLabel(minutes: number | null): string | null {
  return minutes ? `${minutes} min read` : null;
}

export interface Story {
  handle: string;
  title: string;
  excerpt: string | null;
  tags: string[];
  author: string | null;
  minutes: number | null;
  image: {url: string; alt: string} | null;
}

/** The works and garlands a story links to, in the order it mentions them. */
export function handlesIn(html: string): {works: string[]; garlands: string[]} {
  const found = {works: new Set<string>(), garlands: new Set<string>()};
  for (const [, kind, handle] of html.matchAll(
    /href="[^"]*?\/(products|garlands)\/([a-z0-9-]+)/g,
  ))
    found[kind === 'products' ? 'works' : 'garlands'].add(handle);
  return {works: [...found.works], garlands: [...found.garlands]};
}
