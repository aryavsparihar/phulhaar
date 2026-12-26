import {describe, expect, it} from 'vitest';
import {
  DEFAULT_SLIDES,
  dressSlides,
  readSlide,
  readSlides,
} from '~/lib/banner.server';

const field = (value: string | null) => ({value});

const slide = (over: Record<string, unknown> = {}) => ({
  id: 'gid://1',
  headline: field('Original work by Indian artists'),
  ...over,
});

describe('readSlides', () => {
  it('shows the shipped slides when the gallery has written none', () => {
    // A Home page whose hero is an empty box is not an acceptable intermediate state.
    expect(readSlides([])).toEqual(DEFAULT_SLIDES);
  });

  it('puts them in the order the gallery set, not the order Shopify returned', () => {
    const slides = readSlides([
      slide({id: 'a', order: field('3'), headline: field('Third')}),
      slide({id: 'b', order: field('1'), headline: field('First')}),
      slide({id: 'c', order: field('2'), headline: field('Second')}),
    ]);
    expect(slides.map((s) => s.headline)).toEqual(['First', 'Second', 'Third']);
  });

  it('skips an entry somebody started and did not finish', () => {
    // No headline means no slide, rather than a blank panel at the top of the site.
    const slides = readSlides([
      slide({headline: field('  ')}),
      slide({id: 'b', headline: field('Real')}),
    ]);
    expect(slides).toHaveLength(1);
    expect(slides[0].headline).toBe('Real');
  });

  it('falls back when every entry is unfinished', () => {
    expect(readSlides([slide({headline: field(null)})])).toEqual(
      DEFAULT_SLIDES,
    );
  });
});

describe('readSlide', () => {
  it('keeps only buttons that have both a label and somewhere to go', () => {
    const read = readSlide(
      slide({
        button_1_label: field('See the works'),
        button_1_link: field('/collections/all'),
        button_2_label: field('Meet the artists'),
        button_2_link: field(''),
      }),
      0,
    );
    expect(read?.buttons).toEqual([
      {label: 'See the works', link: '/collections/all'},
    ]);
  });

  it('clamps dimming, so one cannot black the slide out', () => {
    expect(readSlide(slide({dimming: field('300')}), 0)?.dimming).toBe(60);
    expect(readSlide(slide({dimming: field('-20')}), 0)?.dimming).toBe(0);
    expect(readSlide(slide({dimming: field('nonsense')}), 0)?.dimming).toBe(0);
  });

  it('reads the background picture through its reference', () => {
    const read = readSlide(
      slide({
        background_picture: {
          reference: {image: {url: 'https://cdn.shopify.com/slide.jpg'}},
        },
      }),
      0,
    );
    expect(read?.backgroundImage).toBe('https://cdn.shopify.com/slide.jpg');
  });

  it('defaults the picture position rather than leaving it empty', () => {
    expect(readSlide(slide(), 0)?.picturePosition).toBe('fill');
  });

  it('falls back to its position when no order was given', () => {
    expect(readSlide(slide(), 4)?.order).toBe(5);
  });

  it('reads the verified tag only when it is actually on', () => {
    expect(
      readSlide(slide({show_verified: field('true')}), 0)?.showVerified,
    ).toBe(true);
    expect(
      readSlide(slide({show_verified: field('false')}), 0)?.showVerified,
    ).toBe(false);
    expect(readSlide(slide(), 0)?.showVerified).toBe(false);
  });
});

describe('dressSlides', () => {
  const work = (handle: string) => ({
    handle,
    title: handle,
    image: `https://cdn/${handle}.jpg`,
    artist: null,
  });

  it('hangs the newest works on slides with no picture of their own', () => {
    const dressed = dressSlides(DEFAULT_SLIDES, ['a', 'b', 'c'].map(work));
    expect(dressed).toHaveLength(4);
    expect(dressed[0].front?.handle).toBe('a');
    expect(dressed[1].front?.handle).toBe('b');
    expect(dressed[2].orbit.map((w) => w.handle)).toEqual(['a', 'b', 'c']);
  });

  it('leaves out our own orbit slide until there are three works to turn', () => {
    const dressed = dressSlides(DEFAULT_SLIDES, [work('a')]);
    expect(dressed.map((s) => s.id)).not.toContain('default-garland');
    expect(dressed.every((s) => s.front?.handle === 'a')).toBe(true);
  });

  it('keeps the painting the gallery chose', () => {
    const chosen = {...DEFAULT_SLIDES[0], id: 'x', front: work('chosen')};
    expect(dressSlides([chosen], [work('a')])[0].front?.handle).toBe('chosen');
  });

  it('shows the slides as they are when the gallery has no works yet', () => {
    expect(dressSlides(DEFAULT_SLIDES, [])[0].front).toBeNull();
  });
});
