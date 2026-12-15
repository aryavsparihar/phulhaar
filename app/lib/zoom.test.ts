import {describe, expect, it} from 'vitest';
import {atWidth, panOrigin} from '~/components/ArtworkViewers';

describe('atWidth', () => {
  it('asks the CDN for a bigger copy', () => {
    // Without this the close-up magnifies the pixels already on screen, which shows a bigger
    // blur rather than the brushwork.
    expect(atWidth('https://cdn.shopify.com/s/files/1/a.jpg', 2400)).toBe(
      'https://cdn.shopify.com/s/files/1/a.jpg?width=2400',
    );
  });

  it('replaces a width that is already there', () => {
    expect(
      atWidth('https://cdn.shopify.com/s/files/1/a.jpg?width=400', 2400),
    ).toBe('https://cdn.shopify.com/s/files/1/a.jpg?width=2400');
  });

  it('keeps the other parameters the CDN was given', () => {
    const out = atWidth(
      'https://cdn.shopify.com/s/files/1/a.jpg?v=17&crop=center',
      2400,
    );
    expect(out).toContain('v=17');
    expect(out).toContain('crop=center');
    expect(out).toContain('width=2400');
  });

  it('leaves another host exactly as it is', () => {
    // Another host will not understand the parameter and may choke on it.
    const other = 'https://images.example.com/a.jpg';
    expect(atWidth(other, 2400)).toBe(other);
  });

  it('is not fooled by a host that merely ends in the CDN name', () => {
    const lookalike = 'https://notcdn.shopify.com.evil.test/a.jpg';
    expect(atWidth(lookalike, 2400)).toBe(lookalike);
  });

  it('leaves a URL it cannot parse alone', () => {
    expect(atWidth('not a url', 2400)).toBe('not a url');
  });
});

describe('panOrigin', () => {
  const box = {width: 1000, height: 800};
  const middle = {x: 50, y: 50};

  it('moves the picture the way the pointer went', () => {
    // Dragging right shows what was to the left, so the origin moves left. This is the easiest
    // part of the whole thing to get backwards.
    expect(panOrigin(middle, 100, 0, box).x).toBeLessThan(50);
    expect(panOrigin(middle, -100, 0, box).x).toBeGreaterThan(50);
    expect(panOrigin(middle, 0, 100, box).y).toBeLessThan(50);
  });

  it('moves the picture by the number of pixels dragged', () => {
    // At 2.5x over 1000px there are 1500px of travel, so 150px of drag is a tenth of it.
    expect(panOrigin(middle, 150, 0, box).x).toBeCloseTo(40, 5);
  });

  it('stops at the edges rather than showing the space beside the picture', () => {
    expect(panOrigin(middle, 99999, 0, box)).toEqual({x: 0, y: 50});
    expect(panOrigin(middle, 0, -99999, box)).toEqual({x: 50, y: 100});
  });

  it('leaves the two directions independent', () => {
    const moved = panOrigin(middle, 150, 0, box);
    expect(moved.y).toBe(50);
  });

  it('does nothing at a zoom of 1, rather than producing NaN', () => {
    // Dividing by a span of zero would land as NaN in a style attribute and blank the image.
    expect(panOrigin(middle, 100, 100, box, 1)).toEqual(middle);
  });
});
