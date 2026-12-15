import {describe, expect, it} from 'vitest';
import {
  mergeSiteContent,
  SITE_DEFAULTS,
  type RawSiteContent,
} from '~/lib/site-content.server';

const field = (value: string | null) => ({value});

describe('mergeSiteContent', () => {
  it('renders the shipped wording when nothing is in the admin yet', () => {
    // A fresh development store, or the day before launch, must still have a complete footer.
    expect(mergeSiteContent(null)).toEqual(SITE_DEFAULTS);
    expect(mergeSiteContent({})).toEqual(SITE_DEFAULTS);
    expect(mergeSiteContent({topLine: null, footer: null})).toEqual(
      SITE_DEFAULTS,
    );
  });

  it('takes what the gallery has written', () => {
    const raw: RawSiteContent = {
      topLine: {text: field('Free delivery within India')},
      footer: {tagline: field('Flowers, strung by hand.')},
    };
    const merged = mergeSiteContent(raw);

    expect(merged.topLine.text).toBe('Free delivery within India');
    expect(merged.footer.tagline).toBe('Flowers, strung by hand.');
  });

  it('falls back field by field, not entry by entry', () => {
    // The trap: merging whole objects means one filled field silently blanks the other seven.
    const merged = mergeSiteContent({
      footer: {tagline: field('Flowers, strung by hand.')},
    });

    expect(merged.footer.tagline).toBe('Flowers, strung by hand.');
    expect(merged.footer.ventureLine).toBe(SITE_DEFAULTS.footer.ventureLine);
    expect(merged.footer.chips).toEqual(SITE_DEFAULTS.footer.chips);
    expect(merged.footer.helpLabel).toBe(SITE_DEFAULTS.footer.helpLabel);
  });

  it('treats a field cleared in the admin as "use the default"', () => {
    // Somebody emptying a box should not get a blank line on every page.
    const merged = mergeSiteContent({
      topLine: {text: field('   '), link_label: field(null)},
    });

    expect(merged.topLine.text).toBe(SITE_DEFAULTS.topLine.text);
    expect(merged.topLine.linkLabel).toBe(SITE_DEFAULTS.topLine.linkLabel);
  });

  it('reads a list field, which Shopify stores as JSON in a string', () => {
    const merged = mergeSiteContent({
      footer: {chips: field('["Kathua","Originals only","Since 2026"]')},
    });

    expect(merged.footer.chips).toEqual([
      'Kathua',
      'Originals only',
      'Since 2026',
    ]);
  });

  it('reads a list typed by hand, one per line, rather than showing nothing', () => {
    const merged = mergeSiteContent({
      footer: {chips: field('Kathua\n  Originals only  \n\n')},
    });

    expect(merged.footer.chips).toEqual(['Kathua', 'Originals only']);
  });

  it('falls back when a list is empty or malformed', () => {
    expect(
      mergeSiteContent({footer: {chips: field('[]')}}).footer.chips,
    ).toEqual(SITE_DEFAULTS.footer.chips);
    expect(
      mergeSiteContent({footer: {chips: field('{not json')}}).footer.chips,
    ).toEqual(['{not json']);
  });

  it('trims what it takes, so a stray space does not become layout', () => {
    const merged = mergeSiteContent({
      topLine: {text: field('  Every work is an original  ')},
    });
    expect(merged.topLine.text).toBe('Every work is an original');
  });

  it('never returns undefined for a field a page will render', () => {
    const merged = mergeSiteContent({});
    for (const value of Object.values(merged.topLine)) {
      expect(typeof value).toBe('string');
      expect(value.length).toBeGreaterThan(0);
    }
  });
});
