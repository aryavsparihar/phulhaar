import type {SaleState} from '~/lib/catalogue';

/**
 * The artwork page's logic, kept apart from React so it is tested directly
 * (artwork-page.test.ts): the enquiry email, the structured data, the to-scale room, and the
 * visitor's recently viewed list.
 */

export interface ArtworkFacts {
  title: string;
  url: string;
  artist: string | null;
  year: string | null;
  medium: string | null;
  surface: string | null;
  dimensions: string | null;
  heightCm: number | null;
  widthCm: number | null;
  depthCm: number | null;
  description: string | null;
  images: string[];
  price: {amount: string; currencyCode: string} | null;
  state: SaleState;
  /** The variant's SKU, which is also what Verify looks a work up by. */
  sku?: string | null;
  /** Painting, Drawing, Sculpture or Textile & craft: the product type. */
  kind?: string | null;
}

/** "mailto:" with a subject and a body that already says which work, so nobody has to ask. */
export function enquiryMailto(email: string, work: ArtworkFacts): string {
  const by = work.artist ? ` by ${work.artist}` : '';
  const subject = {
    available: `Enquiry: ${work.title}${by}`,
    price_on_request: `Price enquiry: ${work.title}${by}`,
    reserved: `Enquiry: ${work.title}${by} (reserved)`,
    not_for_sale: `Enquiry: ${work.title}${by}`,
    sold: `Similar works${by} (${work.title} is sold)`,
  }[work.state];
  const facts = [
    work.title,
    work.artist,
    [work.medium, work.year].filter(Boolean).join(', ') || null,
    work.dimensions,
    work.url,
  ].filter(Boolean);
  const opening = {
    available: 'I would like to know more about this work:',
    price_on_request: 'Could you tell me the price of this work?',
    reserved:
      'This work is reserved. Please let me know if it becomes available, or about similar works:',
    not_for_sale:
      'I understand this work is not for sale. I would like to know more about it, or about similar works:',
    sold: `This work has sold. I would like to hear about similar works${by}:`,
  }[work.state];
  const body = `Hello,\n\n${opening}\n\n${facts.join('\n')}\n\nThank you.`;
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** What a visitor filled into the offer dialog. */
export interface Offer {
  /** What they are offering, as typed: digits only by the time it gets here. */
  amount: string;
  /** Why it speaks to them, or where it would hang. Optional, and often the useful part. */
  note: string;
  name: string;
  email: string;
}

/**
 * The "Make an offer" message, as a mailto.
 *
 * An offer goes the same way an enquiry does -- the visitor's own mail client, addressed to the
 * gallery -- because the brief is firm that there is no ticket system and nothing here stores a
 * buyer's details. A form that posted to us would be a queue, and a queue is the thing we were
 * told not to build. The dialog's job is to ask the right questions; the sending is still email.
 *
 * The listed price rides along because an offer is meaningless without it: whoever reads this
 * needs to see what was asked and what was offered side by side, without opening the site.
 */
export function offerMailto(
  email: string,
  work: ArtworkFacts,
  offer: Offer,
): string {
  const by = work.artist ? ` by ${work.artist}` : '';
  const subject = `Offer: ${work.title}${by}`;
  const listed = work.price
    ? `${work.price.currencyCode} ${work.price.amount}`
    : 'not listed';
  const lines = [
    'Hello,',
    '',
    `I would like to make an offer on this work${by}.`,
    '',
    `Work: ${work.title}`,
    work.artist ? `Artist: ${work.artist}` : null,
    `Listed at: ${listed}`,
    `My offer: INR ${offer.amount}`,
    '',
    offer.note ? `A note for the artist:\n${offer.note}\n` : null,
    offer.name ? `Name: ${offer.name}` : null,
    offer.email ? `Email: ${offer.email}` : null,
    work.url,
    '',
    'I understand an offer is not a purchase.',
  ].filter((line) => line !== null);
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
}

/**
 * Whether an offer can be sent: a number above zero, and an email with an @ in it.
 *
 * Deliberately shallow. The gallery reads these by hand and can write back to ask, so refusing a
 * real person over an unusual address would cost more than it saves.
 */
export function offerProblem(offer: Offer): string | null {
  const amount = Number(offer.amount.replace(/[^0-9.]/g, ''));
  if (!Number.isFinite(amount) || amount <= 0) {
    return 'Please give an amount in rupees.';
  }
  if (!/.@./.test(offer.email.trim())) {
    return 'Please give an email address we can reply to.';
  }
  return null;
}

/** Centimetres as schema.org wants them. */
function measure(cm: number | null) {
  return cm
    ? {'@type': 'QuantitativeValue', value: cm, unitCode: 'CMT'}
    : undefined;
}

/** VisualArtwork + Product + Offer, so search engines read it as an artwork that is for sale. */
export function artworkJsonLd(work: ArtworkFacts) {
  const artist = work.artist
    ? {'@type': 'Person', name: work.artist}
    : undefined;
  return {
    '@context': 'https://schema.org',
    '@type': ['VisualArtwork', 'Product'],
    name: work.title,
    url: work.url,
    // The SKU is the one identifier that reaches outside the site: it is on the certificate, on
    // the back of the work, and it is what Verify looks a work up by. Search engines and the
    // tools built on them should be reading the same string.
    sku: work.sku || undefined,
    image: work.images.length ? work.images : undefined,
    description: work.description || undefined,
    artist,
    creator: artist,
    brand: {'@type': 'Brand', name: 'Phulhaar Gallery'},
    dateCreated: work.year || undefined,
    artform: work.kind || undefined,
    artMedium: work.medium || undefined,
    artworkSurface: work.surface || undefined,
    height: measure(work.heightCm),
    width: measure(work.widthCm),
    depth: measure(work.depthCm),
    // No offer for a work that is not for sale; no price for one whose price is on request.
    offers:
      work.state === 'not_for_sale'
        ? undefined
        : {
            '@type': 'Offer',
            url: work.url,
            ...(work.state !== 'price_on_request' && work.price
              ? {
                  price: work.price.amount,
                  priceCurrency: work.price.currencyCode,
                }
              : {}),
            availability: {
              available: 'https://schema.org/InStock',
              price_on_request: 'https://schema.org/InStock',
              reserved: 'https://schema.org/Reserved',
              sold: 'https://schema.org/SoldOut',
            }[work.state],
            itemCondition: 'https://schema.org/NewCondition',
          },
  };
}

/** JSON safe inside a <script> element: no "</script>" or "<!--" can end it early. */
export function jsonForScript(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

/** The wall the work is drawn on, in centimetres from the top-left corner. */
export interface WallScene {
  room: {width: number; height: number};
  /** How far down the wall meets the floor. */
  floor: number;
  art: {x: number; y: number; width: number; height: number};
  sofa: {x: number; y: number; width: number; height: number};
}

const SOFA = {width: 210, height: 82};
/** A work over a sofa hangs a hand's width above its back. */
const ABOVE_SOFA = 22;

/**
 * The work at its true size above a 210 cm sofa. A work too big for the room gets a bigger room
 * rather than being shrunk, so the scale is always true.
 */
export function wallScene(heightCm: number, widthCm: number): WallScene {
  const skirting = 38;
  const sofaTop = SOFA.height;
  // From the floor up: the sofa, the gap, the work, and some wall above it.
  const wallHeight = Math.max(
    250,
    sofaTop + ABOVE_SOFA + heightCm + 40,
    (widthCm + 60) / 1.2,
  );
  const height = wallHeight + skirting;
  const width = height * 1.2;
  // Centred at eye level when there is room, and never touching the sofa.
  const centre = Math.max(150, sofaTop + ABOVE_SOFA + heightCm / 2);
  return {
    room: {width, height},
    floor: wallHeight,
    art: {
      x: (width - widthCm) / 2,
      y: wallHeight - centre - heightCm / 2,
      width: widthCm,
      height: heightCm,
    },
    sofa: {
      x: (width - SOFA.width) / 2,
      y: wallHeight - sofaTop + 12,
      width: SOFA.width,
      height: sofaTop,
    },
  };
}

/** The width of a wall in somebody's own photograph, kept to something a room can be. */
export function clampWall(cm: number): number {
  if (!Number.isFinite(cm) || cm <= 0) return 300;
  return Math.min(2000, Math.max(60, cm));
}

/** How much of that photograph's width the work covers, per cent. */
export function workShareOfWall(widthCm: number, wallCm: number): number {
  return Math.min(90, (widthCm / clampWall(wallCm)) * 100);
}

export interface RecentWork {
  handle: string;
  title: string;
  artist: string | null;
  image: string | null;
}

export const RECENT_KEY = 'phulhaar:recently-viewed';
const RECENT_MAX = 12;

/** The list with this work first, without a duplicate, and no longer than it should be. */
export function addRecent(list: RecentWork[], work: RecentWork): RecentWork[] {
  return [work, ...list.filter((item) => item.handle !== work.handle)].slice(
    0,
    RECENT_MAX,
  );
}

/** Only Shopify's own image CDN, over https: what this code stored, never something injected. */
function shopifyImage(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === 'cdn.shopify.com'
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

/** What was stored, if it is still in the shape this code writes; anything else is dropped. */
export function parseRecent(raw: string | null): RecentWork[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value
      .filter(
        (item): item is RecentWork =>
          !!item &&
          typeof item === 'object' &&
          typeof (item as RecentWork).handle === 'string' &&
          /^[a-z0-9-]+$/.test((item as RecentWork).handle) &&
          typeof (item as RecentWork).title === 'string',
      )
      .map((item) => ({
        handle: item.handle,
        title: item.title,
        artist: typeof item.artist === 'string' ? item.artist : null,
        image: shopifyImage(item.image),
      }))
      .slice(0, RECENT_MAX);
  } catch {
    return [];
  }
}

/** An enquiry about an artist's work in general: which artist, and the page it came from. */
export function artistEnquiryMailto(
  email: string,
  artist: {name: string; url: string},
): string {
  const subject = `Enquiry: work by ${artist.name}`;
  const body = `Hello,\n\nI would like to know more about ${artist.name}'s work, including anything not yet on the site.\n\n${artist.url}\n\nThank you.`;
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** schema.org Person for an artist's page. */
export function artistJsonLd(artist: {
  name: string;
  url: string;
  image: string | null;
  description: string | null;
  city: string | null;
  state: string | null;
}) {
  const place = artist.city || artist.state;
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: artist.name,
    url: artist.url,
    image: artist.image || undefined,
    description: artist.description || undefined,
    jobTitle: 'Artist',
    homeLocation: place
      ? {
          '@type': 'Place',
          address: {
            '@type': 'PostalAddress',
            addressLocality: artist.city || undefined,
            addressRegion: artist.state || undefined,
            addressCountry: 'IN',
          },
        }
      : undefined,
    affiliation: {
      '@type': 'Organization',
      name: 'PAT and J.K. Co.',
      url: 'https://pjk.co.in',
    },
  };
}

/** schema.org ArtGallery for the visit page; only what the gallery has actually set is stated. */
export function galleryJsonLd(gallery: {
  url: string;
  email: string;
  phone: string | null;
  address: string[];
  mapUrl: string | null;
  logo: string;
}) {
  const [street, ...rest] = gallery.address;
  return {
    '@context': 'https://schema.org',
    '@type': 'ArtGallery',
    name: 'Phulhaar Gallery',
    url: gallery.url,
    logo: gallery.logo,
    image: gallery.logo,
    email: gallery.email,
    telephone: gallery.phone || undefined,
    hasMap: gallery.mapUrl || undefined,
    address: street
      ? {
          '@type': 'PostalAddress',
          streetAddress: street,
          addressLocality: rest.join(', ') || undefined,
          addressCountry: 'IN',
        }
      : undefined,
    parentOrganization: {
      '@type': 'Organization',
      name: 'PAT and J.K. Co.',
      url: 'https://pjk.co.in',
    },
  };
}

/* ---------------------------------------------------------------------------
 * What a work page shows, which is not the same for every kind
 * ------------------------------------------------------------------------ */

/** The facts a work page can list. Everything optional: most works have only some. */
export interface WorkFields {
  artist?: string | null;
  year?: string | null;
  medium?: string | null;
  mediumLine?: string | null;
  surface?: string | null;
  tradition?: string | null;
  size?: string | null;
  weight?: string | null;
  signed?: string | null;
  framed?: string | null;
  hanging?: string | null;
  certificate?: string | null;
  shipsAs?: string | null;
  materialFinish?: string | null;
  base?: string | null;
  whereItSits?: string | null;
  indoorsOutdoors?: string | null;
  care?: string | null;
  packing?: string | null;
}

export type DetailRow = readonly [string, string];

/**
 * The details list, which switches on the kind of work (brief 4.4 and 4.7).
 *
 * A sculpture is not a painting with a third dimension. It has no surface it was painted on, no
 * framing and nothing to hang, and it does have a weight, a base, somewhere it sits and whether
 * it can live outside. Listing a blank "Framed" row against a brass vessel is not neutral: it
 * suggests the gallery does not know what it is selling.
 *
 * Empty values are dropped rather than shown as a dash, so the list is only ever what is actually
 * known about that work.
 */
export function detailRows(
  kind: string | null,
  fields: WorkFields,
): DetailRow[] {
  const sculpture = (kind ?? '').trim().toLowerCase().startsWith('sculpt');

  const rows: Array<readonly [string, string | null | undefined]> = sculpture
    ? [
        ['Artist', fields.artist],
        ['Year', fields.year],
        [
          'Material',
          fields.materialFinish ?? fields.mediumLine ?? fields.medium,
        ],
        ['Tradition', fields.tradition],
        ['Size', fields.size],
        ['Weight', fields.weight],
        ['Where it sits', fields.whereItSits],
        ['Base', fields.base],
        ['Indoors or out', fields.indoorsOutdoors],
        ['Signed', fields.signed],
        ['Care', fields.care],
        ['Packing', fields.packing],
      ]
    : [
        ['Artist', fields.artist],
        ['Year', fields.year],
        ['Medium', fields.mediumLine ?? fields.medium],
        ['Surface', fields.surface],
        ['Tradition', fields.tradition],
        ['Size', fields.size],
        ['Signed', fields.signed],
        ['Hanging', fields.hanging],
        ['Framed', fields.framed],
        ['Certificate', fields.certificate],
        ['Ships as', fields.shipsAs],
        ['Care', fields.care],
      ];

  return rows
    .filter(
      (row): row is DetailRow =>
        typeof row[1] === 'string' && row[1].trim().length > 0,
    )
    .map(([label, value]) => [label, value.trim()] as const);
}

/** The tag above the title: "Original painting", "Original sculpture", and so on. */
export function kindTag(kind: string | null): string {
  const name = (kind ?? '').trim();
  return name ? `Original ${name.toLowerCase()}` : 'One of one';
}

/**
 * The views on the stage. A sculpture has no wall, so it has no wall views: offering "On a wall"
 * for a terracotta pot would be a promise the AR cannot keep either (brief 4.7).
 */
export function viewsFor(kind: string | null): string[] {
  return (kind ?? '').trim().toLowerCase().startsWith('sculpt')
    ? ['The work', 'Close up', "Maker's mark"]
    : [
        'The work',
        'Brushwork',
        'Signature',
        'The back',
        'On a wall',
        'Beside her',
      ];
}

/**
 * What to call each view on the stage.
 *
 * The brief names them (4.4 and 4.7): The work, Brushwork, Signature, The back, On a wall, Beside
 * her — and for a sculpture, The work, Close up, Maker's mark. Naming them matters most to
 * somebody who cannot see the thumbnails: "View image 3" tells them nothing, "The back" tells
 * them what they would be looking at.
 *
 * An image's own alt text wins where it has one, because that was written by a person looking at
 * the picture and the position is only a convention about upload order. Past the named views the
 * numbering starts again, so a work with ten photographs does not run out of names.
 */
export function viewLabels(
  kind: string | null,
  images: Array<{altText?: string | null}>,
): string[] {
  const names = viewsFor(kind);

  return images.map((image, index) => {
    const written = image.altText?.trim();
    if (written) return written;
    return names[index] ?? `Another view, ${index + 1 - names.length}`;
  });
}

/**
 * "Beside her": the work at its true size next to a girl 110 cm tall (brief 4.7).
 *
 * The sixth view has always been named in `viewsFor`, but it expected a photograph somebody
 * would have to take for every work. The design draws it instead, which is the only way it can
 * ever be right: the work's own measurements decide how tall it stands, so the view is true for
 * every work the day it is listed and needs nothing from the gallery.
 *
 * The numbers are the design's own. The wall is treated as 250 cm from floor to the top of the
 * view, with the bottom 7% given to the floor, so `usable` is what is left for things standing
 * on it. A work taller than 240 cm is held at 240 so it cannot climb out of the frame, and one
 * hung low still clears the skirting: the lower bound of 10 cm on the hanging height is what
 * stops a tiny work sitting on the floor.
 *
 * The girl's drawing is 210 units tall for 120.31 cm, with 14 units of blank beneath her feet;
 * `girlBottom` takes that blank back off so she stands on the floor line rather than above it.
 */
export const SCALE_WALL_CM = 250;
export const SCALE_FLOOR_PCT = 7;
/** The height the girl's drawing stands for, blank space below her feet included. */
export const SCALE_GIRL_CM = 120.31;

export interface ScaleView {
  /** Height of the work, as a percentage of the view. */
  artHeight: number;
  /** How far the work's bottom edge sits above the view's bottom, as a percentage. */
  artBottom: number;
  girlHeight: number;
  girlBottom: number;
}

export function scaleView(heightCm: number | null | undefined): ScaleView {
  const usable = 100 - SCALE_FLOOR_PCT;
  // A work with no measurement is drawn at a middling 60 cm rather than vanishing to nothing.
  const height = heightCm && heightCm > 0 ? heightCm : 60;

  const girlHeight = (SCALE_GIRL_CM / SCALE_WALL_CM) * usable;

  return {
    artHeight: (Math.min(height, SCALE_WALL_CM - 10) / SCALE_WALL_CM) * usable,
    artBottom:
      SCALE_FLOOR_PCT +
      (Math.max(10, 150 - height / 2) / SCALE_WALL_CM) * usable,
    girlHeight,
    girlBottom: SCALE_FLOOR_PCT - (14 / 210) * girlHeight,
  };
}
