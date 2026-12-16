import {describe, expect, it} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {MakeAnOffer} from '~/components/MakeAnOffer';
import type {ArtworkFacts} from '~/lib/artwork-page';

const work: ArtworkFacts = {
  title: 'Peacock at Dawn',
  url: 'https://phulhaargallery.com/products/peacock',
  artist: 'Sita Devi',
  year: '2024',
  medium: 'Natural pigments',
  surface: 'Handmade paper',
  dimensions: '60 × 45 cm',
  heightCm: 60,
  widthCm: 45,
  depthCm: null,
  description: null,
  images: [],
  price: {amount: '45000', currencyCode: 'INR'},
  state: 'available',
  sku: 'PHU-NP-SD-4K7PX',
  kind: 'Painting',
};

const render = (facts: ArtworkFacts) =>
  renderToStaticMarkup(<MakeAnOffer work={facts} email="hello@pjk.co.in" />);

const textOf = (html: string) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&times;/g, '')
    .replace(/\s+/g, ' ')
    .trim();

describe('MakeAnOffer', () => {
  it('names the artist, so the offer is plainly going to a person', () => {
    expect(textOf(render(work))).toContain(
      'We will take your offer to Sita Devi',
    );
  });

  it('says "the artist" rather than nothing when the work names nobody', () => {
    expect(textOf(render({...work, artist: null}))).toContain(
      'We will take your offer to the artist',
    );
  });

  it('shows what the work is listed at, in rupees', () => {
    expect(textOf(render(work))).toMatch(/Listed at ₹\s?45,000/);
  });

  it('says so when there is no listed price to offer against', () => {
    expect(textOf(render({...work, price: null}))).toContain(
      'This work has no listed price',
    );
  });

  it('warns that an offer is not a purchase', () => {
    expect(textOf(render(work))).toContain('An offer is not a purchase');
  });

  it('gives every field a real label rather than a placeholder', () => {
    const html = render(work);
    for (const label of ['Your offer', 'Your name', 'Email']) {
      expect(html).toContain(label);
    }
    // A placeholder is not a label: each input must be tied to one by id.
    const labels = html.match(/<label[^>]*for="/g) ?? [];
    expect(labels.length).toBeGreaterThanOrEqual(4);
  });

  it('marks the note optional, because it is', () => {
    expect(textOf(render(work))).toContain('A note for the artist (optional)');
  });
});
