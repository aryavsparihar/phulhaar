import {describe, expect, it} from 'vitest';
import {
  isCertificateNumber,
  isOwnerKey,
  isSku,
  MEDIUM_CODES,
  normaliseOwnerKey,
  normaliseSku,
  readSku,
} from '~/lib/sku';

describe('SKUs', () => {
  it('accepts the shape the brief sets out', () => {
    expect(isSku('PHU-AC-SR-4K7PX')).toBe(true);
  });

  it('reads one typed the way people actually type it', () => {
    expect(normaliseSku(' phu-ac-sr-4k7px ')).toBe('PHU-AC-SR-4K7PX');
    expect(isSku('phu-ac-sr-4k7px')).toBe(true);
    // From a certificate, without the hyphens.
    expect(normaliseSku('PHUACSR4K7PX')).toBe('PHU-AC-SR-4K7PX');
    expect(isSku('phuacsr4k7px')).toBe(true);
  });

  it('refuses anything that is not one', () => {
    expect(isSku('')).toBe(false);
    expect(isSku('PHU-AC-SR-4K7P')).toBe(false); // four characters
    expect(isSku('PHU-AC-SR-4K7PXX')).toBe(false); // six
    expect(isSku('ABC-AC-SR-4K7PX')).toBe(false); // not ours
    expect(isSku('PHU-AC-SR-4K7P0')).toBe(false); // a zero, which we never issue
    expect(isSku('PHU-AC-SR-4K7PI')).toBe(false); // an I, likewise
  });

  it('refuses a SKU with something injected into it', () => {
    expect(isSku("PHU-AC-SR-4K7PX' OR 1=1")).toBe(false);
    expect(isSku('PHU-AC-SR-<script>')).toBe(false);
  });

  it('says what it can about a work from its SKU alone', () => {
    expect(readSku('PHU-AC-SR-4K7PX')).toEqual({
      sku: 'PHU-AC-SR-4K7PX',
      medium: 'Acrylic on canvas',
      initials: 'SR',
    });
  });

  it('still reads a SKU whose medium code it does not know', () => {
    // A new code should not make a real work unreadable; the rest is still true.
    const read = readSku('PHU-ZZ-SR-4K7PX');
    expect(read?.sku).toBe('PHU-ZZ-SR-4K7PX');
    expect(read?.medium).toBe(null);
    expect(read?.initials).toBe('SR');
  });

  it('returns nothing for a string that is not a SKU', () => {
    expect(readSku('hello')).toBe(null);
  });

  it('has no medium code that could be confused for another', () => {
    const codes = Object.keys(MEDIUM_CODES);
    expect(new Set(codes).size).toBe(codes.length);
    for (const code of codes) expect(code).toMatch(/^[A-Z]{2}$/);
  });
});

describe("owner's keys", () => {
  it('accepts fifteen characters in three groups', () => {
    expect(isOwnerKey('4K7PX-R2MWD-H8NQT')).toBe(true);
  });

  it('puts the hyphens back when somebody pastes it without them', () => {
    expect(normaliseOwnerKey('4k7pxr2mwdh8nqt')).toBe('4K7PX-R2MWD-H8NQT');
    expect(isOwnerKey('4k7pxr2mwdh8nqt')).toBe(true);
    expect(isOwnerKey(' 4K7PX R2MWD H8NQT ')).toBe(true);
  });

  it('refuses a key of the wrong length or with a look-alike in it', () => {
    expect(isOwnerKey('4K7PX-R2MWD')).toBe(false);
    expect(isOwnerKey('4K7PX-R2MWD-H8NQ')).toBe(false);
    expect(isOwnerKey('4K7PX-R2MWD-H8NQ0')).toBe(false);
    expect(isOwnerKey('')).toBe(false);
  });

  it('leaves a clearly wrong key alone rather than reshaping it into something valid', () => {
    // Reshaping junk would send it to PJK and spend the visitor's rate limit on a typo.
    expect(normaliseOwnerKey('nonsense')).toBe('NONSENSE');
    expect(isOwnerKey('nonsense')).toBe(false);
  });
});

describe('certificate numbers', () => {
  it("matches the brief's example", () => {
    expect(isCertificateNumber('PHU-COA-2027-00001')).toBe(true);
    expect(isCertificateNumber('phu-coa-2027-00001')).toBe(true);
  });

  it('refuses anything else', () => {
    expect(isCertificateNumber('PHU-COA-27-00001')).toBe(false);
    expect(isCertificateNumber('PHU-COA-2027-1')).toBe(false);
  });
});
