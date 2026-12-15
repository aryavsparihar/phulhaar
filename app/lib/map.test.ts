import {describe, expect, it} from 'vitest';
import {
  cardSide,
  flowerColour,
  MAP_CREDIT,
  MAP_HEIGHT,
  MAP_PALETTE,
  MAP_WIDTH,
  placeOnMap,
  SEED_TRADITIONS,
} from '~/lib/map';

describe('placeOnMap', () => {
  it('reproduces the worked example in the brief', () => {
    // Madhubani, 26.35°N 86.07°E → x 613.0, y 420.2 (61.3%, 36.89%). If this ever drifts, every
    // flower added through the admin lands somewhere other than where the drawing expects it.
    const point = placeOnMap(26.35, 86.07);

    expect(point.x).toBeCloseTo(613.0, 1);
    expect(point.y).toBeCloseTo(420.2, 1);
    expect(point.left).toBeCloseTo(61.3, 1);
    expect(point.top).toBeCloseTo(36.89, 2);
  });

  it('puts every seeded tradition inside the drawing', () => {
    for (const tradition of SEED_TRADITIONS) {
      const point = placeOnMap(tradition.lat, tradition.lon);
      expect(point.x, tradition.name).toBeGreaterThan(0);
      expect(point.x, tradition.name).toBeLessThan(MAP_WIDTH);
      expect(point.y, tradition.name).toBeGreaterThan(0);
      expect(point.y, tradition.name).toBeLessThan(MAP_HEIGHT);
    }
  });

  it('runs north to south and west to east, as a map of India should', () => {
    const leh = placeOnMap(34.16, 77.58);
    const kanyakumari = placeOnMap(8.08, 77.55);
    const bhuj = placeOnMap(23.25, 69.67);
    const kohima = placeOnMap(25.67, 94.11);

    expect(leh.y).toBeLessThan(kanyakumari.y);
    expect(bhuj.x).toBeLessThan(kohima.x);
  });
});

describe('the seeded traditions', () => {
  it('are the twenty-seven the map opens with', () => {
    expect(SEED_TRADITIONS).toHaveLength(27);
  });

  it('have no repeated names', () => {
    const names = SEED_TRADITIONS.map((tradition) => tradition.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it('sit within India, so a typo in a coordinate is caught here', () => {
    for (const tradition of SEED_TRADITIONS) {
      expect(tradition.lat, tradition.name).toBeGreaterThan(6);
      expect(tradition.lat, tradition.name).toBeLessThan(38);
      expect(tradition.lon, tradition.name).toBeGreaterThan(67);
      expect(tradition.lon, tradition.name).toBeLessThan(98);
    }
  });

  it('each say what they are and where they come from', () => {
    for (const tradition of SEED_TRADITIONS) {
      expect(tradition.where.length, tradition.name).toBeGreaterThan(3);
      expect(tradition.line.length, tradition.name).toBeGreaterThan(20);
    }
  });

  it('places Gond art at Patangarh, as the December check corrected it', () => {
    const gond = SEED_TRADITIONS.find((tradition) =>
      tradition.name.startsWith('Gond'),
    );
    expect(gond?.lat).toBeCloseTo(22.74, 2);
    expect(gond?.lon).toBeCloseTo(81.47, 2);
    expect(gond?.where).toContain('Patangarh');
  });
});

describe('cardSide', () => {
  it('drops the card below a flower near the top, where there is no room above', () => {
    expect(cardSide(50, 10)).toBe('below');
    expect(cardSide(50, 40)).toBe('above');
  });

  it('nudges a card whose flower is near an edge', () => {
    expect(cardSide(10, 40)).toBe('above align-left');
    expect(cardSide(90, 10)).toBe('below align-right');
    expect(cardSide(50, 40)).toBe('above');
  });
});

describe('flowerColour', () => {
  it("prefers the tradition's own colour when it has one", () => {
    expect(flowerColour(0, '#123456')).toBe('#123456');
  });

  it('cycles the palette otherwise, so two added together differ', () => {
    expect(flowerColour(0)).toBe(MAP_PALETTE[0]);
    expect(flowerColour(1)).toBe(MAP_PALETTE[1]);
    expect(flowerColour(MAP_PALETTE.length)).toBe(MAP_PALETTE[0]);
    expect(flowerColour(2, '   ')).toBe(MAP_PALETTE[2]);
  });
});

describe('the credit line', () => {
  it('names both licences, since the earlier "MIT licence" was wrong', () => {
    expect(MAP_CREDIT).toContain('CC BY-SA 2.5');
    expect(MAP_CREDIT).toContain('ODbL');
    expect(MAP_CREDIT).toContain('CC BY 4.0');
    expect(MAP_CREDIT).not.toContain('MIT');
  });
});
