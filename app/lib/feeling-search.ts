/**
 * The works closest to how somebody said it should feel (brief 7.3).
 *
 * The weights, the variety rule, the refine chips and "why it matched" are the reference's
 * (`phulhaar_feeling_search.py` in the design pack). Two of its four parts need a model that puts
 * words and pictures in one space, which belongs to the PJK service: until that exists, our own
 * word search stands in for both. The tags and the colours are the real thing.
 */
import {type CatalogueEntry, artistOf, sameChoice} from '~/lib/catalogue';
import {readRequest, WARM_COLOURS} from '~/lib/feeling';
import type {SearchHit} from '~/lib/search-engine';

export const REFINES = [
  'Warmer',
  'Larger',
  'Under ₹30,000',
  'More abstract',
] as const;
export type Refine = (typeof REFINES)[number];

const WEIGHTS = {words: 0.75, tags: 0.15, colour: 0.1};
/** Colour counts for more once somebody has asked for warmer. */
const WARMER_COLOUR_WEIGHT = 0.35;
/** No more than two works by one artist in the first eight. */
const WINDOW = 8;
const PER_ARTIST = 2;
/** A small lift for a new work, gone after a month. */
const NEW_BOOST = 0.03;
const NEW_DAYS = 30;
const DAY_MS = 86_400_000;
const BANDS = {closest: 0.5, close: 0.25};

export interface Felt {
  work: CatalogueEntry['work'];
  label: 'Closest' | 'Close' | null;
  /** Only ever from the work's own words or tags, never made up. */
  why: string | null;
}

export function rankByFeeling(
  query: string,
  entries: CatalogueEntry[],
  hits: SearchHit[],
  refine: readonly Refine[] = [],
  now = Date.now(),
): {works: Felt[]; close: boolean} {
  const reading = readRequest(query);
  const warmer = refine.includes('Warmer');
  const abstract = refine.includes('More abstract');
  const most = Math.min(
    reading.budget ?? Infinity,
    refine.includes('Under ₹30,000') ? 30_000 : Infinity,
  );
  const palette = [
    ...new Set([...reading.palette, ...(warmer ? WARM_COLOURS : [])]),
  ];

  const byId = new Map(hits.map((hit) => [hit.id, hit]));
  const top = Math.max(
    0,
    ...entries.map(({work}) => byId.get(work.id)?.score ?? 0),
  );

  /** What was asked for that this work has, out of what was asked for. */
  const tagsOf = (entry: CatalogueEntry) => {
    const has: Array<[string[], string[]]> = [
      [reading.mood, entry.lists.mood],
      [reading.season, entry.lists.season],
      [reading.occasion, entry.lists.occasion],
      [reading.subject, entry.lists.subject],
      [reading.tradition, entry.lists.tradition],
      [
        reading.scale,
        // "Large" is everything from large up: nobody asking for big means not too big.
        entry.size ? [entry.size === 'oversized' ? 'large' : entry.size] : [],
      ],
      ...(abstract
        ? [[['Pure colour'], entry.lists.subject] as [string[], string[]]]
        : []),
    ];
    return {
      asked: has.flatMap(([wanted]) => wanted).length,
      met: has.flatMap(([wanted, have]) =>
        wanted.filter((want) => have.some((value) => sameChoice(value, want))),
      ),
    };
  };

  let scored = entries
    .filter(
      (entry) =>
        entry.available &&
        (!reading.kind.length ||
          reading.kind.some((kind) => sameKind(kind, entry.kind))) &&
        // A price on request is 0, and cannot be promised to be under anything.
        (most === Infinity || (entry.price > 0 && entry.price <= most)),
    )
    .map((entry) => {
      const hit = byId.get(entry.work.id);
      const {asked, met} = tagsOf(entry);
      const colours = palette.filter((colour) =>
        entry.lists.colour.some((value) => sameChoice(value, colour)),
      );
      const parts: Array<[number, number]> = [
        [WEIGHTS.words, hit && top ? (hit.score / top) * hit.coverage : 0],
      ];
      if (asked) parts.push([WEIGHTS.tags, met.length / asked]);
      if (palette.length)
        parts.push([
          warmer ? WARMER_COLOUR_WEIGHT : WEIGHTS.colour,
          colours.length ? 0.5 + (0.5 * colours.length) / palette.length : 0,
        ]);
      const total = parts.reduce((sum, [weight]) => sum + weight, 0);
      const base =
        parts.reduce((sum, [weight, value]) => sum + weight * value, 0) / total;
      const days = (now - Date.parse(entry.createdAt)) / DAY_MS;
      const fresh = days >= 0 ? Math.max(0, 1 - days / NEW_DAYS) : 0;
      return {
        entry,
        base,
        score: base + NEW_BOOST * fresh,
        why: hit?.snippet ?? ([...met, ...colours].join(' · ') || null),
      };
    })
    .sort((a, b) => b.score - a.score || a.entry.rank - b.entry.rank);

  if (refine.includes('Larger')) {
    const sizes = scored
      .slice(0, WINDOW)
      .map(({entry}) => entry.longestCm ?? 0)
      .sort((a, b) => a - b);
    const middle = sizes[Math.floor(sizes.length / 2)] ?? 0;
    const larger = scored.filter(({entry}) => (entry.longestCm ?? 0) > middle);
    if (larger.length) scored = larger;
  }

  const works = varied(
    scored,
    ({entry}) => artistOf(entry.work).name ?? '',
  ).map(({entry, base, why}, index): Felt => ({
    work: entry.work,
    label:
      base >= BANDS.closest && index === 0
        ? 'Closest'
        : base >= BANDS.close
          ? 'Close'
          : null,
    why: base > 0 ? why : null,
  }));
  return {works, close: works.some(({label}) => label !== null)};
}

/** "Paintings" is how the gallery says it and "Painting" is the product type. */
const sameKind = (a: string, b: string) =>
  sameChoice(a.replace(/s$/, ''), b.replace(/s$/, ''));

/** The first eight with no more than two by one artist, then everybody else in order. */
function varied<T>(ranked: T[], artist: (item: T) => string): T[] {
  const head: T[] = [];
  const held: T[] = [];
  const count = new Map<string, number>();
  let at = 0;
  for (; at < ranked.length && head.length < WINDOW; at += 1) {
    const by = artist(ranked[at]);
    const already = count.get(by) ?? 0;
    // Works with no artist recorded are not all by the same person.
    if (by && already >= PER_ARTIST) held.push(ranked[at]);
    else {
      head.push(ranked[at]);
      count.set(by, already + 1);
    }
  }
  return [...head, ...held, ...ranked.slice(at)];
}
