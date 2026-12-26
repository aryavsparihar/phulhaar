import {describe, expect, it} from 'vitest';
import {
  addRecent,
  artistEnquiryMailto,
  artistJsonLd,
  galleryJsonLd,
  artworkJsonLd,
  detailRows,
  kindTag,
  viewLabels,
  viewsFor,
  enquiryMailto,
  jsonForScript,
  offerMailto,
  offerProblem,
  parseRecent,
  clampWall,
  wallScene,
  workShareOfWall,
  type ArtworkFacts,
} from '~/lib/artwork-page';

const work: ArtworkFacts = {
  title: 'Peacock at Dawn',
  url: 'https://phulhaargallery.com/products/sita-devi-peacock-at-dawn-2024',
  artist: 'Sita Devi',
  year: '2024',
  medium: 'Natural pigments',
  surface: 'Handmade paper',
  dimensions: '60 × 45 cm (23¾ × 17¾ in)',
  heightCm: 60,
  widthCm: 45,
  depthCm: null,
  description: 'A peacock in indigo and gold.',
  images: ['https://cdn.shopify.com/s/files/peacock.jpg'],
  price: {amount: '45000.0', currencyCode: 'INR'},
  state: 'available',
  sku: 'PHU-NP-SD-4K7PX',
  kind: 'Painting',
};

const bodyOf = (mailto: string) =>
  decodeURIComponent(new URL(mailto).searchParams.get('body') ?? '');
const subjectOf = (mailto: string) =>
  decodeURIComponent(new URL(mailto).searchParams.get('subject') ?? '');

describe('enquiryMailto', () => {
  it('names the work, artist, year, medium, size and address', () => {
    const mailto = enquiryMailto('hello@pjk.co.in', work);
    expect(mailto.startsWith('mailto:hello@pjk.co.in?')).toBe(true);
    expect(subjectOf(mailto)).toBe('Enquiry: Peacock at Dawn by Sita Devi');
    const body = bodyOf(mailto);
    for (const fact of [
      'Peacock at Dawn',
      'Sita Devi',
      'Natural pigments, 2024',
      '60 × 45 cm',
      work.url,
    ]) {
      expect(body).toContain(fact);
    }
  });

  it('asks about similar works when this one has sold', () => {
    const mailto = enquiryMailto('hello@pjk.co.in', {
      ...work,
      state: 'sold',
    });
    expect(subjectOf(mailto)).toContain('Similar works by Sita Devi');
    expect(bodyOf(mailto)).toContain('similar works by Sita Devi');
  });

  it('leaves out what is not known rather than printing blanks', () => {
    const body = bodyOf(
      enquiryMailto('hello@pjk.co.in', {
        ...work,
        artist: null,
        year: null,
        medium: null,
        dimensions: null,
      }),
    );
    expect(body).not.toContain('null');
    expect(body).not.toMatch(/\n\n\n/);
  });
});

describe('artworkJsonLd', () => {
  it('carries the SKU and the kind of work, as the brief example does', () => {
    const data = artworkJsonLd(work) as Record<string, unknown>;

    // The SKU is the one identifier that leaves the site: it is on the certificate, on the back
    // of the work, and it is what Verify looks a work up by.
    expect(data.sku).toBe('PHU-NP-SD-4K7PX');
    expect(data.artform).toBe('Painting');
  });

  it('leaves both out rather than writing an empty string', () => {
    const data = artworkJsonLd({...work, sku: null, kind: null}) as Record<
      string,
      unknown
    >;

    expect('sku' in data && data.sku !== undefined).toBe(false);
    expect('artform' in data && data.artform !== undefined).toBe(false);
  });

  it('describes a VisualArtwork that is also a Product with an Offer', () => {
    const data = artworkJsonLd(work);
    expect(data['@type']).toEqual(['VisualArtwork', 'Product']);
    expect(data.artist).toEqual({'@type': 'Person', name: 'Sita Devi'});
    expect(data.artMedium).toBe('Natural pigments');
    expect(data.artworkSurface).toBe('Handmade paper');
    expect(data.height).toEqual({
      '@type': 'QuantitativeValue',
      value: 60,
      unitCode: 'CMT',
    });
    expect(data.offers).toMatchObject({
      price: '45000.0',
      priceCurrency: 'INR',
      availability: 'https://schema.org/InStock',
      url: work.url,
    });
  });

  it('marks a sold work as sold out', () => {
    expect(artworkJsonLd({...work, state: 'sold'}).offers?.availability).toBe(
      'https://schema.org/SoldOut',
    );
  });
});

describe('jsonForScript', () => {
  it('cannot close the script element it sits in', () => {
    const out = jsonForScript({name: '</script><script>alert(1)</script>'});
    expect(out).not.toContain('</script>');
    expect(out).not.toContain('<');
    expect(JSON.parse(out)).toEqual({
      name: '</script><script>alert(1)</script>',
    });
  });
});

describe('wallScene', () => {
  it('hangs a work at its true size, centred at eye level', () => {
    const {art, floor, room} = wallScene(60, 45);
    expect(art).toMatchObject({width: 45, height: 60});
    expect(floor - (art.y + art.height / 2)).toBe(150);
    expect(art.x + art.width / 2).toBeCloseTo(room.width / 2);
  });

  it.each([
    [200, 80],
    [260, 400],
    [20, 15],
  ])('keeps a %i by %i cm work inside the room and off the sofa', (h, w) => {
    const {art, sofa, room} = wallScene(h, w);
    expect(art.y).toBeGreaterThanOrEqual(0);
    expect(art.x).toBeGreaterThanOrEqual(0);
    expect(art.x + art.width).toBeLessThanOrEqual(room.width);
    expect(art.y + art.height).toBeLessThan(sofa.y);
  });
});

describe('a work on your own wall', () => {
  it('takes the share of the photograph its real width would', () => {
    expect(workShareOfWall(90, 300)).toBe(30);
  });

  it('never fills the photograph, and survives an empty or silly wall width', () => {
    expect(workShareOfWall(500, 100)).toBe(90);
    expect(clampWall(Number.NaN)).toBe(300);
    expect(clampWall(5)).toBe(60);
    expect(clampWall(99999)).toBe(2000);
  });
});

describe('recently viewed', () => {
  const a = {handle: 'a', title: 'A', artist: null, image: null};
  const b = {handle: 'b', title: 'B', artist: 'X', image: null};

  it('puts the latest first without duplicates', () => {
    expect(addRecent([a, b], b).map((w) => w.handle)).toEqual(['b', 'a']);
  });

  it('drops anything not in the shape this code writes', () => {
    const raw = JSON.stringify([
      a,
      {handle: '../../evil', title: 'x'},
      {handle: 'c', title: 'C', image: 'javascript:alert(1)'},
      {handle: 'd', title: 'D', image: 'https://evil.example/x.jpg'},
      {handle: 'e', title: 'E', image: 'https://cdn.shopify.com/e.jpg'},
      'nonsense',
    ]);
    const list = parseRecent(raw);
    expect(list.map((w) => w.handle)).toEqual(['a', 'c', 'd', 'e']);
    expect(list.find((w) => w.handle === 'c')?.image).toBeNull();
    expect(list.find((w) => w.handle === 'd')?.image).toBeNull();
    expect(list.find((w) => w.handle === 'e')?.image).toBe(
      'https://cdn.shopify.com/e.jpg',
    );
  });

  it('survives storage that is empty or corrupt', () => {
    expect(parseRecent(null)).toEqual([]);
    expect(parseRecent('{not json')).toEqual([]);
  });
});

describe('artist enquiry and Person data', () => {
  it('names the artist and the page', () => {
    const mailto = artistEnquiryMailto('hello@pjk.co.in', {
      name: 'Sita Devi',
      url: 'https://phulhaargallery.com/artists/sita-devi',
    });
    expect(subjectOf(mailto)).toBe('Enquiry: work by Sita Devi');
    expect(bodyOf(mailto)).toContain(
      'https://phulhaargallery.com/artists/sita-devi',
    );
  });
  it('describes a Person with a home in India', () => {
    const data = artistJsonLd({
      name: 'Sita Devi',
      url: 'https://phulhaargallery.com/artists/sita-devi',
      image: null,
      description: null,
      city: 'Madhubani',
      state: 'Bihar',
    });
    expect(data['@type']).toBe('Person');
    expect(data.homeLocation?.address).toMatchObject({
      addressLocality: 'Madhubani',
      addressRegion: 'Bihar',
      addressCountry: 'IN',
    });
    expect(data.image).toBeUndefined();
  });
});

describe('sale states in the enquiry and the structured data', () => {
  it('asks for the price, and gives none, when the price is on request', () => {
    const asked = {...work, state: 'price_on_request' as const};
    expect(subjectOf(enquiryMailto('hello@pjk.co.in', asked))).toBe(
      'Price enquiry: Peacock at Dawn by Sita Devi',
    );
    const offer = artworkJsonLd(asked).offers as Record<string, unknown>;
    expect(offer).not.toHaveProperty('price');
    expect(offer).not.toHaveProperty('priceCurrency');
    expect(offer.availability).toBe('https://schema.org/InStock');
  });
  it('marks a reserved work as reserved, and offers nothing for one not for sale', () => {
    expect(
      artworkJsonLd({...work, state: 'reserved'}).offers?.availability,
    ).toBe('https://schema.org/Reserved');
    expect(
      artworkJsonLd({...work, state: 'not_for_sale'}).offers,
    ).toBeUndefined();
  });
});

describe('galleryJsonLd', () => {
  const base = {
    url: 'https://phulhaargallery.com',
    email: 'hello@pjk.co.in',
    phone: null,
    mapUrl: null,
    logo: 'https://phulhaargallery.com/brand/phulhaar-logo.png',
  };
  it('states an address only once there is one', () => {
    expect(galleryJsonLd({...base, address: []}).address).toBeUndefined();
    expect(
      galleryJsonLd({...base, address: ['12 Park Street', 'Kolkata 700016']})
        .address,
    ).toEqual({
      '@type': 'PostalAddress',
      streetAddress: '12 Park Street',
      addressLocality: 'Kolkata 700016',
      addressCountry: 'IN',
    });
  });
  it('is an ArtGallery with the enquiry email', () => {
    const data = galleryJsonLd({...base, address: []});
    expect(data['@type']).toBe('ArtGallery');
    expect(data.email).toBe('hello@pjk.co.in');
    expect(data.telephone).toBeUndefined();
  });
});

describe('detailRows', () => {
  const full = {
    artist: 'Sita Devi',
    year: '2024',
    medium: 'Natural pigments',
    mediumLine: 'Natural pigment on handmade paper',
    surface: 'Handmade paper',
    tradition: 'Madhubani',
    size: '60 × 45 cm',
    weight: '4.2 kg',
    signed: 'Signed by the artist',
    framed: 'Unframed',
    hanging: 'D-rings and cord fitted',
    certificate: 'Certificate of authenticity',
    shipsAs: 'rolled',
    materialFinish: 'Terracotta, burnished',
    base: 'Teak plinth',
    whereItSits: 'Floor',
    indoorsOutdoors: 'Indoors',
    care: 'Dust with a dry cloth.',
    packing: 'Crated.',
  };
  const labels = (kind: string | null) =>
    detailRows(kind, full).map(([label]) => label);

  it('gives a sculpture the facts that describe it', () => {
    expect(labels('Sculpture')).toEqual([
      'Artist',
      'Year',
      'Material',
      'Tradition',
      'Size',
      'Weight',
      'Where it sits',
      'Base',
      'Indoors or out',
      'Signed',
      'Care',
      'Packing',
    ]);
  });

  it('never offers a sculpture a surface, framing or hanging', () => {
    // A blank "Framed" row against a brass vessel suggests we do not know what we are selling.
    for (const absent of ['Surface', 'Framed', 'Hanging', 'Ships as']) {
      expect(labels('Sculpture')).not.toContain(absent);
    }
  });

  it('never offers a painting a base or somewhere to sit', () => {
    for (const absent of [
      'Weight',
      'Base',
      'Where it sits',
      'Indoors or out',
    ]) {
      expect(labels('Painting')).not.toContain(absent);
    }
    expect(labels('Painting')).toContain('Surface');
    expect(labels('Painting')).toContain('Framed');
  });

  it('prefers the written medium line to the list of mediums', () => {
    const rows = detailRows('Painting', full);
    expect(rows.find(([label]) => label === 'Medium')?.[1]).toBe(
      'Natural pigment on handmade paper',
    );
  });

  it('falls back to the mediums when no line was written', () => {
    const rows = detailRows('Painting', {...full, mediumLine: null});
    expect(rows.find(([label]) => label === 'Medium')?.[1]).toBe(
      'Natural pigments',
    );
  });

  it('drops what is not known rather than showing an empty row', () => {
    const rows = detailRows('Painting', {artist: 'Sita Devi', year: '  '});
    expect(rows).toEqual([['Artist', 'Sita Devi']]);
  });

  it('treats an unknown kind as something that hangs', () => {
    // Better to offer a surface that turns out to be empty than to hide framing from a painting.
    expect(labels(null)).toContain('Surface');
    expect(labels('')).toContain('Framed');
  });
});

describe('kindTag and viewsFor', () => {
  it('names the kind above the title', () => {
    expect(kindTag('Painting')).toBe('Original painting');
    expect(kindTag('Sculpture')).toBe('Original sculpture');
    expect(kindTag(null)).toBe('One of one');
  });

  it('gives a sculpture no wall views, since it has no wall', () => {
    const views = viewsFor('Sculpture');
    expect(views).toEqual(['The work', 'Close up', "Maker's mark"]);
    expect(views).not.toContain('On a wall');
  });

  it('gives everything else the full stage', () => {
    expect(viewsFor('Painting')).toContain('On a wall');
    expect(viewsFor('Painting')).toContain('Beside her');
  });
});

describe('viewLabels', () => {
  const blank = (count: number) => Array.from({length: count}, () => ({}));

  it('names the views the brief names', () => {
    expect(viewLabels('Painting', blank(4))).toEqual([
      'The work',
      'Brushwork',
      'Signature',
      'The back',
    ]);
  });

  it('gives a sculpture its own three', () => {
    expect(viewLabels('Sculpture', blank(3))).toEqual([
      'The work',
      'Close up',
      "Maker's mark",
    ]);
  });

  it('prefers alt text, which a person wrote while looking at the picture', () => {
    const labels = viewLabels('Painting', [
      {altText: 'The whole painting'},
      {altText: '  '},
      {altText: 'The artist’s signature, lower right'},
    ]);
    expect(labels).toEqual([
      'The whole painting',
      // Blank alt text falls back rather than becoming an empty label.
      'Brushwork',
      'The artist’s signature, lower right',
    ]);
  });

  it('keeps naming views past the ones it has names for', () => {
    // A work with ten photographs must not run out of labels.
    const labels = viewLabels('Sculpture', blank(5));
    expect(labels[3]).toBe('Another view, 1');
    expect(labels[4]).toBe('Another view, 2');
  });

  it('returns one label per image, always', () => {
    for (const count of [0, 1, 6, 12]) {
      expect(viewLabels('Painting', blank(count))).toHaveLength(count);
    }
  });
});

describe('offerMailto', () => {
  const offer = {
    amount: '32000',
    note: '',
    name: 'A Buyer',
    email: 'buyer@example.com',
  };

  it('puts the listed price beside the offer, so both read together in the inbox', () => {
    const mailto = offerMailto('hello@pjk.co.in', work, offer);
    expect(bodyOf(mailto)).toContain('Listed at: INR 45000.0');
    expect(bodyOf(mailto)).toContain('My offer: INR 32000');
  });

  it('names the work and the artist in the subject', () => {
    expect(subjectOf(offerMailto('hello@pjk.co.in', work, offer))).toBe(
      'Offer: Peacock at Dawn by Sita Devi',
    );
  });

  it('says so plainly when a work carries no listed price', () => {
    const mailto = offerMailto(
      'hello@pjk.co.in',
      {...work, price: null},
      offer,
    );
    expect(bodyOf(mailto)).toContain('Listed at: not listed');
  });

  it('leaves out the note and the name when they were not given', () => {
    const mailto = offerMailto('hello@pjk.co.in', work, {
      ...offer,
      note: '',
      name: '',
    });
    expect(bodyOf(mailto)).not.toContain('A note for the artist');
    expect(bodyOf(mailto)).not.toContain('Name:');
    expect(bodyOf(mailto)).toContain('Email: buyer@example.com');
  });

  it('carries the note through when there is one', () => {
    const mailto = offerMailto('hello@pjk.co.in', work, {
      ...offer,
      note: 'It would hang above the stairs.',
    });
    expect(bodyOf(mailto)).toContain('It would hang above the stairs.');
  });

  it('always says that an offer is not a purchase', () => {
    expect(bodyOf(offerMailto('hello@pjk.co.in', work, offer))).toContain(
      'I understand an offer is not a purchase.',
    );
  });
});

describe('offerProblem', () => {
  const good = {
    amount: '1000',
    note: '',
    name: '',
    email: 'buyer@example.com',
  };

  it('passes an offer with a number and an address to reply to', () => {
    expect(offerProblem(good)).toBeNull();
  });

  it('accepts an amount typed with grouping, since that is how people type money', () => {
    expect(offerProblem({...good, amount: '32,000'})).toBeNull();
  });

  it('refuses nothing, zero and words', () => {
    expect(offerProblem({...good, amount: ''})).toMatch(/amount/i);
    expect(offerProblem({...good, amount: '0'})).toMatch(/amount/i);
    expect(offerProblem({...good, amount: 'a lot'})).toMatch(/amount/i);
  });

  it('refuses an address it could not reply to', () => {
    expect(offerProblem({...good, email: ''})).toMatch(/email/i);
    expect(offerProblem({...good, email: 'buyer'})).toMatch(/email/i);
  });
});
