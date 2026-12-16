import {describe, expect, it} from 'vitest';
import {
  absoluteImage,
  shareMeta,
  shareText,
  SHARE_CARD,
} from '~/lib/share-meta';

const find = (tags: ReturnType<typeof shareMeta>, key: string) =>
  tags.find((tag) => tag.property === key || tag.name === key)?.content;

describe('shareMeta', () => {
  const page = {
    title: 'The gallery — Phulhaar Gallery',
    description: 'Original work by Indian artists.',
    url: 'https://phulhaar.com/collections/all',
  };

  it('falls back to the gallery card, so no page shares as a bare link', () => {
    expect(find(shareMeta(page), 'og:image')).toBe(
      `https://phulhaar.com${SHARE_CARD}`,
    );
  });

  it('states the card size, which every network crops from', () => {
    const tags = shareMeta(page);
    expect(find(tags, 'og:image:width')).toBe('1200');
    expect(find(tags, 'og:image:height')).toBe('630');
  });

  it('lets a work share its own photograph instead', () => {
    const tags = shareMeta({
      ...page,
      image: 'https://cdn.shopify.com/s/files/peacock.jpg',
      type: 'product',
    });
    expect(find(tags, 'og:image')).toBe(
      'https://cdn.shopify.com/s/files/peacock.jpg',
    );
    expect(find(tags, 'og:type')).toBe('product');
    // A photograph is whatever shape the work is, so we do not promise a size for it.
    expect(find(tags, 'og:image:width')).toBeUndefined();
  });

  it('asks for the large card, since a thumbnail wastes a painting', () => {
    expect(find(shareMeta(page), 'twitter:card')).toBe('summary_large_image');
  });

  it('falls back to the title when no alt text was given', () => {
    expect(find(shareMeta(page), 'og:image:alt')).toBe(page.title);
  });
});

describe('absoluteImage', () => {
  it('makes a site path absolute, because a scraper has no page to resolve it against', () => {
    expect(
      absoluteImage('/brand/share-card.png', 'https://phulhaar.com/x'),
    ).toBe('https://phulhaar.com/brand/share-card.png');
  });

  it('leaves a CDN address alone', () => {
    const cdn = 'https://cdn.shopify.com/a.jpg';
    expect(absoluteImage(cdn, 'https://phulhaar.com')).toBe(cdn);
  });

  it('gives nothing back for nothing', () => {
    expect(absoluteImage(null, 'https://phulhaar.com')).toBeNull();
    expect(absoluteImage('/a.png', 'not a url')).toBeNull();
  });
});

describe('shareText', () => {
  it('leaves a short description alone', () => {
    expect(shareText('A peacock in indigo and gold.')).toBe(
      'A peacock in indigo and gold.',
    );
  });

  it('strips markup and runs of space out of a description', () => {
    expect(shareText('<p>A  peacock\n  in gold.</p>')).toBe(
      'A peacock in gold.',
    );
  });

  it('cuts on a word, not mid-syllable', () => {
    const cut = shareText('the quick brown fox jumps over the lazy dog', 20);
    expect(cut).toBe('the quick brown fox…');
  });

  it('copes with nothing at all', () => {
    expect(shareText(null)).toBe('');
    expect(shareText(undefined)).toBe('');
  });
});
