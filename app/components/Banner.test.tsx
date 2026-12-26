import {describe, expect, it} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {createRoutesStub} from 'react-router';
import {BannerSlides} from '~/components/Banner';
import {DEFAULT_SLIDE, type BannerSlide} from '~/lib/banner.server';

/** The banner holds <Link>s, so it needs a router around it to render at all. */
const markup = (slides: BannerSlide[]) => {
  const Stub = createRoutesStub([
    {path: '/', Component: () => <BannerSlides slides={slides} />},
  ]);
  return renderToStaticMarkup(<Stub initialEntries={['/']} />);
};

const work = (handle: string) => ({
  handle,
  title: `Work ${handle}`,
  image: `https://cdn/${handle}.jpg`,
  artist: 'Sita Devi',
});

describe('the banner draws what the slide carries', () => {
  it('falls back to the mark when there is no painting and no picture', () => {
    const html = markup([DEFAULT_SLIDE]);
    expect(html).toContain('hero-mark');
    expect(html).not.toContain('hero-front');
    expect(html).not.toContain('hero-orbit');
  });

  it('draws the front painting as a link to that work (brief 2.2)', () => {
    const html = markup([{...DEFAULT_SLIDE, front: work('peacock')}]);
    expect(html).toContain('hero-front');
    expect(html).toContain('/products/peacock');
    expect(html).toContain('https://cdn/peacock.jpg');
    // The mark stands down once there is a painting to show instead.
    expect(html).not.toContain('hero-mark');
  });

  it('draws a plain front picture without making it a link', () => {
    const html = markup([
      {
        ...DEFAULT_SLIDE,
        front: {
          handle: null,
          title: '',
          image: 'https://cdn/plain.jpg',
          artist: null,
        },
      },
    ]);
    expect(html).toContain('hero-front');
    expect(html).toContain('https://cdn/plain.jpg');
    expect(html).not.toContain('/products/');
  });

  it('draws the orbit slide as three works (brief 2.3)', () => {
    const html = markup([
      {...DEFAULT_SLIDE, orbit: [work('a'), work('b'), work('c')]},
    ]);
    expect(html).toContain('hero-orbit');
    for (const handle of ['a', 'b', 'c']) {
      expect(html).toContain(`/products/${handle}`);
      expect(html).toContain(`orbit-${['a', 'b', 'c'].indexOf(handle) + 1}`);
    }
  });

  it('prefers the orbit over a front painting on the same slide', () => {
    const html = markup([
      {...DEFAULT_SLIDE, front: work('peacock'), orbit: [work('a')]},
    ]);
    expect(html).toContain('hero-orbit');
    expect(html).not.toContain('hero-front');
  });
});
