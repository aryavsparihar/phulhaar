import {describe, expect, it} from 'vitest';
import {
  clampDistance,
  colourMatrixValues,
  eveningGradient,
  LAMP,
  lampColourAt,
  lampFalloff,
  lampLux,
  LIGHT_FILTERS,
  LIGHT_INFO,
  lightCaption,
  shadeOpening,
  toneTable,
} from '~/lib/light';
import {EVENING_TONE, LAMP_TONE} from '~/lib/light-data';

/** A 900 x 640 stage, which is what the model was fitted against. */
const stageAspect = 900 / 640;

describe('lampLux', () => {
  it('matches the model at the centre of the stage, with the lamp where it starts', () => {
    // The model reports about 50 lux at the centre with the lamp at its default place.
    const lux = lampLux({x: 0.5, y: 0.5, stageAspect});
    expect(lux).toBeCloseTo(LIGHT_INFO.lamp.lux_centre, 0);
  });

  it('falls off with distance, as an inverse-square law should', () => {
    const near = lampLux({x: 0.16, y: 0.8, stageAspect});
    const far = lampLux({x: 0.9, y: 0.2, stageAspect});

    expect(near).toBeGreaterThan(far);
    // Four times the distance is roughly a sixteenth of the light, before the bounced light.
    expect(near).toBeGreaterThan(far * 4);
  });

  it('never reaches zero, because a room with light walls bounces light about', () => {
    // A long way from the lamp the direct light is almost nothing, but the corner is not black.
    const corner = lampLux({x: 50, y: 50, stageAspect});
    expect(corner).toBeGreaterThan(LAMP.indirect * 0.99);
    expect(corner).toBeLessThan(LAMP.indirect * 1.01);
  });

  it('brightens as the lamp is brought towards the wall', () => {
    const point = {x: 0.14, y: 0.86, stageAspect};
    const close = lampLux({...point, distanceM: LAMP.minDistance});
    const away = lampLux({...point, distanceM: LAMP.maxDistance});

    expect(close).toBeGreaterThan(away);
  });

  it('is brightest at the lamp itself when it is closest, which is the reference', () => {
    const brightest = lampLux({
      x: LAMP.defaultX,
      y: LAMP.defaultY,
      distanceM: LAMP.minDistance,
      stageAspect,
    });
    expect(brightest).toBeCloseTo(LAMP.reference, 0);
  });
});

describe('clampDistance', () => {
  it('keeps the lamp out of the wall and inside the room', () => {
    expect(clampDistance(0.1)).toBe(LAMP.minDistance);
    expect(clampDistance(9)).toBe(LAMP.maxDistance);
    expect(clampDistance(1)).toBe(1);
  });

  it('falls back to where it stands rather than NaN', () => {
    expect(clampDistance(Number.NaN)).toBe(LAMP.defaultDistance);
  });
});

describe('lampFalloff', () => {
  it('never exceeds one, so the pool of light cannot blow out', () => {
    const everywhere = [0, 0.14, 0.5, 1].flatMap((x) =>
      [0, 0.5, 0.86, 1].map((y) =>
        lampFalloff({x, y, distanceM: LAMP.minDistance, stageAspect}),
      ),
    );

    for (const value of everywhere) {
      expect(value).toBeGreaterThan(0);
      expect(value).toBeLessThanOrEqual(1);
    }
  });
});

describe('the SVG filters', () => {
  it('build a complete twenty-number colour matrix with an untouched alpha row', () => {
    for (const filter of LIGHT_FILTERS) {
      const values = colourMatrixValues(filter.matrix).split(' ').map(Number);
      expect(values).toHaveLength(20);
      // A light changes colour, never transparency.
      expect(values.slice(15)).toEqual([0, 0, 0, 1, 0]);
      // Nothing in the colour rows should be absurd.
      for (const value of values) expect(Number.isFinite(value)).toBe(true);
    }
  });

  it('keep a white wall warm, not purple', () => {
    // White through the matrix is each row's sum. Red over blue is what warm light looks like;
    // with the offsets read from the wrong places, blue came out on top.
    for (const filter of LIGHT_FILTERS) {
      const v = colourMatrixValues(filter.matrix).split(' ').map(Number);
      const [r, g, b] = [0, 5, 10].map(
        (i) => v[i] + v[i + 1] + v[i + 2] + v[i + 4],
      );
      expect(r).toBeGreaterThan(b);
      expect(r).toBeGreaterThan(0.7);
      expect(g).toBeGreaterThan(b);
    }
  });

  it('match the design file number for number', () => {
    expect(colourMatrixValues(LIGHT_FILTERS[0].matrix)).toBe(
      '0.77401 -0.00452 0.00063 0 -0.01816 -0.05776 0.84463 -0.00919 0 -0.04641 -0.046 -0.11143 0.76039 0 -0.03264 0 0 0 1 0',
    );
  });

  it('carry a tone table per channel, all the same length', () => {
    for (const tone of [EVENING_TONE, LAMP_TONE]) {
      expect(tone.r.length).toBe(tone.g.length);
      expect(tone.g.length).toBe(tone.b.length);
      expect(tone.r.length).toBeGreaterThan(8);
      for (const value of [...tone.r, ...tone.g, ...tone.b]) {
        expect(value).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it('writes a tone table the way feFuncR wants it', () => {
    expect(toneTable([0, 0.5, 1])).toBe('0 0.5 1');
  });
});

describe('lampColourAt', () => {
  const at = (x: number, y: number) =>
    lampColourAt({x, y, lampX: 0.22, lampY: 0.24, distanceM: 0.6, stageAspect});

  it('is brightest straight below the shade and dimmest across the room', () => {
    expect(at(0.22, 0.75)[0]).toBeGreaterThan(at(0.95, 0.95)[0]);
  });

  it('warms the light that comes through the silk', () => {
    const [r, g, b] = at(0.5, 0.24);
    expect(r).toBeGreaterThan(g);
    expect(g).toBeGreaterThan(b);
  });

  it('is open above and below the shade, and closed beside it', () => {
    expect(shadeOpening(0, 3, 0.6)).toBe(1);
    expect(shadeOpening(0, -3, 0.6)).toBe(1);
    expect(shadeOpening(0, 0, 0.6)).toBe(0);
  });
});

describe('eveningGradient', () => {
  it('runs from the window outwards, right to left', () => {
    const gradient = eveningGradient();
    expect(gradient.startsWith('linear-gradient(to left,')).toBe(true);
    expect(gradient).toContain('calc(var(--sh) * 0.0)');
    expect(gradient).toContain('calc(var(--sh) * 3.0)');
  });

  it('is darker away from the window than beside it', () => {
    const greys = [...eveningGradient().matchAll(/rgb\((\d+) /g)].map((m) =>
      Number(m[1]),
    );
    expect(greys.length).toBeGreaterThan(10);
    expect(greys[greys.length - 1]).toBeLessThan(greys[2]);
  });
});

describe('lightCaption', () => {
  it('always says the light is simulated', () => {
    for (const light of ['evening', 'lamp'] as const) {
      expect(lightCaption(light)).toContain('Simulated');
    }
    // Daylight is the photograph itself, with nothing done to it.
    expect(lightCaption('day')).toBe('Daylight, as photographed.');
  });

  it('gives the lamp the level where the visitor is actually looking', () => {
    expect(lightCaption('lamp', 120)).toContain('120 lux');
  });
});
