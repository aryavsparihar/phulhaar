import type {Storefront} from '@shopify/hydrogen';

/**
 * The Home banner, from the `Home · Banner slide` metaobjects.
 *
 * Each slide is a separate entry so the gallery can add, reorder or remove one without touching
 * code (brief 3.1 and 4.2). The text is always real text — never words baked into a picture — so
 * it can be read, translated and searched, and so a slide that fails to load its background is
 * still a slide rather than a blank rectangle.
 *
 * As with the footer, **there is a fallback**. A store with no slides yet still gets a banner:
 * the one the site ships with, which is also the wording the first admin entry should be seeded
 * from. A Home page whose hero is an empty box is not an acceptable intermediate state.
 */

export interface BannerSlide {
  id: string;
  order: number;
  eyebrow: string;
  headline: string;
  text: string;
  buttons: Array<{label: string; link: string}>;
  backgroundColour: string | null;
  backgroundImage: string | null;
  /** fill, centre, left or right: which part of a picture to keep when the slide is cropped. */
  picturePosition: string;
  /** 0 to 60: a dark layer over a picture, so the text stays readable. */
  dimming: number;
  showVerified: boolean;
  /**
   * The painting standing in front of the background (brief 2.2). Either a work, which makes it
   * a link to that work, or a plain picture when the gallery wants something that is not for
   * sale in front.
   */
  front: BannerWork | null;
  /**
   * The orbit slide (brief 2.3): three works that come forward on hover. Empty on every other
   * slide. Filled by the gallery's own three, or by the latest three when it has not chosen.
   */
  orbit: BannerWork[];
  /** Whether this slide wants the latest three rather than the three it names. */
  orbitLatest: boolean;
}

/** A work as the banner shows it: enough to draw it and to link to it. */
export interface BannerWork {
  handle: string | null;
  title: string;
  image: string | null;
  /** The maker, for the caption under the painting. Absent on a plain picture. */
  artist: string | null;
}

/** What Home shows before anybody has written a slide. */
export const DEFAULT_SLIDE: BannerSlide = {
  id: 'default',
  order: 1,
  eyebrow: 'Phulhaar Gallery by PAT and J.K. Co.',
  headline: 'Original work by Indian artists, shown properly',
  text: 'Madhubani, Pichwai, Gond, Warli and Pattachitra beside painting, drawing, sculpture and textile. Every work comes from the artist who made it.',
  buttons: [
    {label: 'See the artworks', link: '/collections/all'},
    {label: 'Meet the artists', link: '/artists'},
  ],
  backgroundColour: null,
  backgroundImage: null,
  picturePosition: 'fill',
  dimming: 0,
  showVerified: false,
  front: null,
  orbit: [],
  orbitLatest: false,
};

interface RawProduct {
  handle?: string | null;
  title?: string | null;
  featuredImage?: {url?: string | null} | null;
  artist?: {
    reference?: {name?: {value?: string | null} | null} | null;
  } | null;
}

interface RawField {
  value?: string | null;
  reference?: ({image?: {url?: string | null} | null} & RawProduct) | null;
  references?: {nodes?: RawProduct[] | null} | null;
}

type RawSlide = {
  id?: string;
} & Record<string, RawField | string | null | undefined>;

const text = (field: unknown): string => {
  const value = (field as RawField | undefined)?.value;
  return typeof value === 'string' ? value.trim() : '';
};

const number = (field: unknown, fallback: number): number => {
  const parsed = Number.parseInt(text(field), 10);
  return Number.isFinite(parsed) ? parsed : fallback;
};

/**
 * Fold one entry into a slide.
 *
 * A slide with no headline is skipped rather than rendered empty: an entry someone started and
 * did not finish should not become a blank panel at the top of the site.
 */
export function readSlide(raw: RawSlide, index: number): BannerSlide | null {
  const headline = text(raw.headline);
  if (!headline) return null;

  const buttons = [
    {label: text(raw.button_1_label), link: text(raw.button_1_link)},
    {label: text(raw.button_2_label), link: text(raw.button_2_link)},
  ].filter((button) => button.label && button.link);

  const image =
    (raw.background_picture as RawField | undefined)?.reference?.image?.url ??
    null;

  /*
   * The front painting is a work where one is chosen, and a plain picture otherwise. A work wins
   * when both are set: it carries a title and a link, and a slide that points at a work people
   * can buy is more useful than one that points at nothing.
   */
  const frontWork = (raw.front_work as RawField | undefined)?.reference;
  const frontPicture = (raw.front_picture as RawField | undefined)?.reference
    ?.image?.url;
  const front: BannerWork | null = frontWork?.handle
    ? {
        handle: frontWork.handle,
        title: frontWork.title ?? '',
        image: frontWork.featuredImage?.url ?? null,
        artist: frontWork.artist?.reference?.name?.value ?? null,
      }
    : frontPicture
      ? {handle: null, title: '', image: frontPicture, artist: null}
      : null;

  const orbit = (
    (raw.orbit_works as RawField | undefined)?.references?.nodes ?? []
  )
    .map((node) => ({
      handle: node.handle ?? null,
      title: node.title ?? '',
      image: node.featuredImage?.url ?? null,
      artist: node.artist?.reference?.name?.value ?? null,
    }))
    .filter((work) => work.image)
    .slice(0, 3);

  return {
    id: typeof raw.id === 'string' ? raw.id : `slide-${index}`,
    order: number(raw.order, index + 1),
    eyebrow: text(raw.eyebrow),
    headline,
    text: text(raw.text),
    buttons,
    backgroundColour: text(raw.background_colour) || null,
    backgroundImage: image,
    picturePosition: text(raw.picture_position) || 'fill',
    // Clamped, because a dimming of 300 would black the slide out entirely.
    dimming: Math.min(60, Math.max(0, number(raw.dimming, 0))),
    showVerified: text(raw.show_verified) === 'true',
    front,
    /*
     * Only a slide the gallery marked as the orbit carries one. Everything else gets an empty
     * list, so the home page never has to guess which slide the orbit belongs to.
     */
    orbit: text(raw.is_orbit) === 'true' ? orbit : [],
    orbitLatest:
      text(raw.is_orbit) === 'true' &&
      (text(raw.orbit_latest) === 'true' || orbit.length === 0),
  };
}

export function readSlides(raws: RawSlide[]): BannerSlide[] {
  const slides = raws
    .map((raw, index) => readSlide(raw, index))
    .filter((slide): slide is BannerSlide => slide !== null)
    .sort((a, b) => a.order - b.order);

  return slides.length > 0 ? slides : [DEFAULT_SLIDE];
}

const BANNER_QUERY = `#graphql
  query HomeBanner($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    metaobjects(type: "phulhaar_home_banner", first: 10) {
      nodes {
        id
        order: field(key: "order") { value }
        eyebrow: field(key: "eyebrow") { value }
        headline: field(key: "headline") { value }
        text: field(key: "text") { value }
        button_1_label: field(key: "button_1_label") { value }
        button_1_link: field(key: "button_1_link") { value }
        button_2_label: field(key: "button_2_label") { value }
        button_2_link: field(key: "button_2_link") { value }
        background_colour: field(key: "background_colour") { value }
        background_picture: field(key: "background_picture") {
          reference { ... on MediaImage { image { url } } }
        }
        picture_position: field(key: "picture_position") { value }
        dimming: field(key: "dimming") { value }
        show_verified: field(key: "show_verified") { value }
        front_work: field(key: "front_work") {
          reference {
            ... on Product {
              handle
              title
              featuredImage { url }
              # The maker's name, for the caption the previews put under the painting.
              artist: metafield(namespace: "phulhaar", key: "artist") {
                reference {
                  ... on Metaobject {
                    name: field(key: "name") { value }
                  }
                }
              }
            }
          }
        }
        front_picture: field(key: "front_picture") {
          reference { ... on MediaImage { image { url } } }
        }
        is_orbit: field(key: "is_orbit") { value }
        orbit_latest: field(key: "orbit_latest") { value }
        orbit_works: field(key: "orbit_works") {
          references(first: 3) {
            nodes {
              ... on Product {
                handle
                title
                featuredImage { url }
              }
            }
          }
        }
      }
    }
  }
` as const;

export async function homeBanner(
  storefront: Storefront,
): Promise<BannerSlide[]> {
  const data = await storefront
    .query(BANNER_QUERY, {cache: storefront.CacheShort()})
    .catch(() => null);

  return readSlides((data?.metaobjects?.nodes ?? []) as RawSlide[]);
}
