/**
 * The map of India, and where each tradition's flower sits on it.
 *
 * The outline, the state stitching, the rivers, the hills and the cities are drawn once by the
 * gallery's map generator and shipped as `public/map/india.svg` — an SVG drawn from data, not a
 * picture, so it stays sharp at any size. Nothing here redraws them.
 *
 * The flowers are placed live from each Tradition's latitude and longitude, so adding one is a
 * form to fill in rather than a change to this file (brief 6.3). `placeOnMap` therefore has to
 * use exactly the projection the drawing was made with, or new flowers would land beside the
 * coastline instead of on it: a Lambert conformal conic with standard parallels at 12°N and
 * 28°N, centred on 80°E 22°N, in a 1000 × 1139 box. The constants below are the generator's own.
 *
 * The credit line is not decoration and must stay on the live map: DataMeet's data is shared
 * under licences that require attribution.
 */

/** The box the drawing was made in. Percentages are taken against these. */
export const MAP_WIDTH = 1000;
export const MAP_HEIGHT = 1139;

const D = Math.PI / 180;
const n = 0.343140602168;
const F = 3.064605167914;
const rho0 = 2.677276192171;
const MINX = -0.187283873642;
const MINY = -0.266362365169;
const K = 2082.847781324;
const PAD = 26;

export interface MapPoint {
  /** Position in the 1000 × 1139 drawing. */
  x: number;
  y: number;
  /** The same position as a percentage, which is how a flower is placed in CSS. */
  left: number;
  top: number;
}

/**
 * Where a latitude and longitude falls on the drawing.
 *
 * Checked against the brief's own worked example: Madhubani at 26.35°N, 86.07°E gives x 613.0,
 * y 420.2, which is 61.3% across and 36.89% down.
 */
export function placeOnMap(lat: number, lon: number): MapPoint {
  const rho = F / Math.pow(Math.tan(Math.PI / 4 + (lat * D) / 2), n);
  const t = n * (lon - 80) * D;
  const x = rho * Math.sin(t);
  const y = -(rho0 - rho * Math.cos(t));
  const X = (x - MINX) * K + PAD;
  const Y = (y - MINY) * K + PAD;

  return {
    x: X,
    y: Y,
    left: (X / MAP_WIDTH) * 100,
    top: (Y / MAP_HEIGHT) * 100,
  };
}

/**
 * Which way a flower's card should open, so that it never runs off the edge of the map.
 *
 * Near the top there is no room above, so the card drops below; everywhere else it sits above the
 * flower, out of the way of the pointer. The left and right nudges keep a card whose flower is
 * near an edge from being cut off.
 */
export function cardSide(left: number, top: number): string {
  const vertical = top < 22 ? 'below' : 'above';
  const horizontal =
    left < 20 ? ' align-left' : left > 72 ? ' align-right' : '';
  return vertical + horizontal;
}

/**
 * The map palette, used in order for any tradition that does not set its own colour.
 *
 * Cycling rather than choosing means two flowers added on the same day are different colours
 * without anyone having to think about it.
 */
export const MAP_PALETTE = [
  '#C6014B',
  '#E39A2D',
  '#2F5E9E',
  '#03311A',
  '#6B4C9A',
  '#B3242E',
  '#9A5B3C',
  '#0E5E5A',
  '#C99A2E',
] as const;

export function flowerColour(index: number, own?: string | null): string {
  return own?.trim() || MAP_PALETTE[index % MAP_PALETTE.length];
}

/** How long each flower waits before it blooms, in the opening animation. */
export const BLOOM_STEP_MS = 55;

/**
 * The credit the map carries. Required by the licences the data is shared under, and corrected
 * in ticket #18: an earlier version said "MIT licence", which was wrong for all of it.
 */
export const MAP_CREDIT =
  "India's outline follows the Survey of India boundary, from DataMeet " +
  '(CC BY-SA 2.5 / ODbL); state lines from DataMeet (CC BY 4.0). Rivers and hills are drawn by ' +
  'hand and are approximate.';

export interface Tradition {
  name: string;
  /** The place as it reads under the name on the card. */
  where: string;
  line: string;
  colour: string;
  lat: number;
  lon: number;
}

/**
 * The twenty-seven traditions the map opens with, from Leh to Guruvayur and Longpi.
 *
 * These are the seed for the `Tradition` metaobjects, not the live list: once the admin is
 * filled in, the map reads from Shopify and anything added there appears without a deploy. They
 * are kept here so the map is never empty, and so the projection has something real to be tested
 * against.
 *
 * All twenty-seven were checked on 8 December 2026 (brief 6.2). Gond art sits at Patangarh, the
 * village it is named after, rather than at Dindori town.
 */
export const SEED_TRADITIONS: Tradition[] = [
  {
    name: 'Kangra painting',
    where: 'Sujanpur Tira and Kangra, Himachal Pradesh',
    line: 'Pahari painting of quiet, lyrical scenes of Radha and Krishna, at its height under Raja Sansar Chand.',
    colour: '#C6014B',
    lat: 31.83,
    lon: 76.5,
  },
  {
    name: 'Thangka',
    where: 'Leh, Ladakh',
    line: 'Buddhist scroll paintings in mineral colours, made for monasteries and homes.',
    colour: '#E39A2D',
    lat: 34.16,
    lon: 77.58,
  },
  {
    name: 'Phulkari',
    where: 'Patiala, Punjab',
    line: 'Embroidery whose name means flower work, stitched in silk floss on hand-woven cotton.',
    colour: '#2F5E9E',
    lat: 30.34,
    lon: 76.39,
  },
  {
    name: 'Kishangarh painting',
    where: 'Kishangarh, Rajasthan',
    line: 'Rajput miniatures known for long, curving eyes and the famous Bani Thani.',
    colour: '#03311A',
    lat: 26.59,
    lon: 74.85,
  },
  {
    name: 'Pichwai',
    where: 'Nathdwara, Rajasthan',
    line: 'Large painted cloths hung behind the image of Shrinathji at the Nathdwara temple.',
    colour: '#6B4C9A',
    lat: 24.93,
    lon: 73.82,
  },
  {
    name: 'Phad',
    where: 'Shahpura, Bhilwara, Rajasthan',
    line: 'Long scrolls of folk heroes like Pabuji, unrolled and sung by travelling bhopas.',
    colour: '#B3242E',
    lat: 25.63,
    lon: 74.93,
  },
  {
    name: 'Lippan kaam',
    where: 'Kutch, Gujarat',
    line: 'Mud-relief patterns set with small mirrors on the walls of Kutch homes.',
    colour: '#9A5B3C',
    lat: 23.25,
    lon: 69.67,
  },
  {
    name: 'Mata ni Pachedi',
    where: 'Ahmedabad, Gujarat',
    line: 'Painted and printed shrine cloths for the mother goddess, made by the Chitara families.',
    colour: '#0E5E5A',
    lat: 23.03,
    lon: 72.58,
  },
  {
    name: 'Pithora',
    where: 'Chhota Udaipur, Gujarat',
    line: 'Ritual wall paintings of horses by Rathwa families, made as a prayer or a thank-you.',
    colour: '#C99A2E',
    lat: 22.24,
    lon: 74.1,
  },
  {
    name: 'Bhil art',
    where: 'Jhabua, Madhya Pradesh',
    line: 'Paintings of the Bhil people built from many dots, made famous by Bhuri Bai.',
    colour: '#C6014B',
    lat: 22.77,
    lon: 74.59,
  },
  {
    name: 'Gond art',
    where: 'Patangarh, Dindori, Madhya Pradesh',
    line: 'Trees, birds and spirits drawn in fine lines and dots by Pardhan Gond artists.',
    colour: '#E39A2D',
    lat: 22.74,
    lon: 81.47,
  },
  {
    name: 'Warli',
    where: 'Palghar, Maharashtra',
    line: 'White rice-paste figures on mud walls, of harvests, weddings and the tarpa dance.',
    colour: '#2F5E9E',
    lat: 19.9,
    lon: 73.1,
  },
  {
    name: 'Madhubani',
    where: 'Madhubani, Bihar',
    line: 'Mithila painting, long made by women on walls for weddings and festivals, in strong line and colour.',
    colour: '#03311A',
    lat: 26.35,
    lon: 86.07,
  },
  {
    name: 'Manjusha',
    where: 'Bhagalpur, Bihar',
    line: 'Scroll paintings of Bihula and the snake goddess Bishahari, first painted on temple-shaped boxes.',
    colour: '#6B4C9A',
    lat: 25.25,
    lon: 86.98,
  },
  {
    name: 'Sohrai and Khovar',
    where: 'Hazaribagh, Jharkhand',
    line: 'Murals painted on village houses, Sohrai for the harvest and Khovar for weddings.',
    colour: '#B3242E',
    lat: 23.99,
    lon: 85.36,
  },
  {
    name: 'Kalighat painting',
    where: 'Kolkata, West Bengal',
    line: 'Quick, witty brush paintings sold to pilgrims at the Kalighat temple in the 1800s.',
    colour: '#9A5B3C',
    lat: 22.52,
    lon: 88.34,
  },
  {
    name: 'Kantha',
    where: 'Birbhum, West Bengal',
    line: 'Running-stitch embroidery, once stitched from layers of old saris and dhotis.',
    colour: '#0E5E5A',
    lat: 23.67,
    lon: 87.68,
  },
  {
    name: 'Pattachitra',
    where: 'Raghurajpur, Puri, Odisha',
    line: 'Cloth paintings of Jagannath and the epics from Raghurajpur, a village of painters near Puri.',
    colour: '#C99A2E',
    lat: 19.87,
    lon: 85.8,
  },
  {
    name: 'Saura painting',
    where: 'Rayagada, Odisha',
    line: 'Wall paintings of the Saura people, known as idital, made for their gods and ancestors.',
    colour: '#C6014B',
    lat: 19.17,
    lon: 83.42,
  },
  {
    name: 'Dhokra',
    where: 'Kondagaon, Chhattisgarh',
    line: 'Metal figures cast by the lost-wax method, a craft still done by hand in Bastar.',
    colour: '#E39A2D',
    lat: 19.59,
    lon: 81.66,
  },
  {
    name: 'Cheriyal scrolls',
    where: 'Cheriyal, Telangana',
    line: 'Bright scrolls painted for travelling storytellers, in the Nakashi tradition.',
    colour: '#2F5E9E',
    lat: 17.93,
    lon: 78.97,
  },
  {
    name: 'Kalamkari',
    where: 'Srikalahasti, Andhra Pradesh',
    line: 'Cloth painted freehand with a pen and natural dyes, the way it is done at Srikalahasti.',
    colour: '#03311A',
    lat: 13.75,
    lon: 79.7,
  },
  {
    name: 'Mysore painting',
    where: 'Mysuru, Karnataka',
    line: 'Fine, gentle paintings with raised gesso and gold leaf, which flourished under the Wodeyar kings of Mysore.',
    colour: '#6B4C9A',
    lat: 12.3,
    lon: 76.64,
  },
  {
    name: 'Tanjore painting',
    where: 'Thanjavur, Tamil Nadu',
    line: 'Devotional panels with raised gesso work, gold foil and inlaid glass stones.',
    colour: '#B3242E',
    lat: 10.79,
    lon: 79.14,
  },
  {
    name: 'Kerala murals',
    where: 'Guruvayur, Kerala',
    line: 'Temple murals in a palette of five natural colours, still taught at Guruvayur.',
    colour: '#9A5B3C',
    lat: 10.59,
    lon: 76.04,
  },
  {
    name: 'Majuli masks',
    where: 'Majuli, Assam',
    line: "Masks of bamboo, clay and cloth for the bhaona plays of Majuli's sattras.",
    colour: '#0E5E5A',
    lat: 26.95,
    lon: 94.17,
  },
  {
    name: 'Longpi pottery',
    where: 'Longpi, Ukhrul, Manipur',
    line: 'Black pottery of the Tangkhul Naga village of Longpi, shaped by hand without a wheel.',
    colour: '#C99A2E',
    lat: 25.05,
    lon: 94.36,
  },
];
