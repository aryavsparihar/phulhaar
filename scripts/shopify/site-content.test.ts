/**
 * The admin has to be usable by someone who did not build it, which is the whole point of doing
 * it first (brief 2.2). These checks are the parts of that which a machine can hold us to.
 */

import {describe, expect, it} from 'vitest';
import {allMetaobjectTypes} from './definitions.ts';
import {PAGE_CHOICES, SITE_METAOBJECTS} from './site-content.ts';

const KEY = /^[a-z][a-z0-9_]{0,29}$/;
const TYPE = /^[a-z][a-z0-9_-]*$/;

describe('the site content definitions', () => {
  it('cover every editable part the brief lists', () => {
    // Named rather than counted, so dropping one is a failure that says which.
    const wanted = [
      'phulhaar_site_topline',
      'phulhaar_site_welcome',
      'phulhaar_home_banner',
      'phulhaar_home_studio_note',
      'phulhaar_close_look',
      'phulhaar_page_section',
      'phulhaar_page_order',
      'phulhaar_garland',
      'phulhaar_guest_curator',
      'phulhaar_frame_set',
      'phulhaar_frame',
      'phulhaar_footer',
      'phulhaar_social_link',
      'phulhaar_help_quick_link',
      'phulhaar_trade_question',
    ];
    expect(
      SITE_METAOBJECTS.map((definition) => definition.type).sort(),
    ).toEqual(wanted.sort());
  });

  it('give every definition a type and name Shopify will accept, with no duplicates', () => {
    const types = SITE_METAOBJECTS.map((definition) => definition.type);
    const names = SITE_METAOBJECTS.map((definition) => definition.name);

    for (const type of types) expect(type).toMatch(TYPE);
    expect(new Set(types).size).toBe(types.length);
    expect(new Set(names).size).toBe(names.length);
  });

  it('name each one after the page and section it controls', () => {
    // "Home · Banner slide", not "Slide": somebody looking at a page should be able to guess
    // what to search for in the admin.
    for (const definition of SITE_METAOBJECTS) {
      expect(definition.name.length).toBeGreaterThan(3);
      expect(definition.name[0]).toBe(definition.name[0].toUpperCase());
    }
  });

  it('tell the editor where every field shows', () => {
    // A field called "Eyebrow" means nothing on its own. The description is what makes the admin
    // usable by someone who did not build the site, and the brief asks for it on every field.
    for (const definition of SITE_METAOBJECTS) {
      for (const field of definition.fields) {
        expect(field.key, `${definition.type}.${field.key}`).toMatch(KEY);
        expect(
          field.description.length,
          `${definition.type}.${field.key} has no help line`,
        ).toBeGreaterThan(15);
        expect(field.name.length).toBeGreaterThan(0);
      }
    }
  });

  it('has no duplicate field keys within a definition', () => {
    for (const definition of SITE_METAOBJECTS) {
      const keys = definition.fields.map((field) => field.key);
      expect(new Set(keys).size, `${definition.type} repeats a key`).toBe(
        keys.length,
      );
    }
  });

  it('stays inside the 40 fields a metaobject definition may have', () => {
    for (const definition of SITE_METAOBJECTS) {
      expect(
        definition.fields.length,
        `${definition.type} has too many fields`,
      ).toBeLessThanOrEqual(40);
    }
  });

  it('points every metaobject reference at a definition the script creates', () => {
    const known = new Set(allMetaobjectTypes());

    for (const definition of SITE_METAOBJECTS) {
      for (const field of definition.fields) {
        if (!field.type.includes('metaobject_reference')) continue;
        const target = field.validations?.find(
          (validation) => validation.name === 'metaobject_definition_type',
        );
        expect(
          target,
          `${definition.type}.${field.key} references nothing`,
        ).toBeDefined();
        expect(known).toContain(target!.value);
      }
    }
  });

  it('keeps Page · Section order pointing at Page · Section text', () => {
    // These two are a pair: the order list is only useful if it holds the section entries.
    const order = SITE_METAOBJECTS.find(
      (definition) => definition.type === 'phulhaar_page_order',
    );
    const sections = order?.fields.find((field) => field.key === 'sections');
    expect(sections?.validations?.[0]).toEqual({
      name: 'metaobject_definition_type',
      value: 'phulhaar_page_section',
    });
  });

  it('offers the same pages on both of the page-scoped definitions', () => {
    // A section whose page is not in the order list's choices could never be reordered.
    const pageChoiceOf = (type: string) =>
      SITE_METAOBJECTS.find((definition) => definition.type === type)
        ?.fields.find((field) => field.key === 'page')
        ?.validations?.find((validation) => validation.name === 'choices')
        ?.value;

    expect(pageChoiceOf('phulhaar_page_section')).toBe(
      pageChoiceOf('phulhaar_page_order'),
    );
    expect(pageChoiceOf('phulhaar_page_section')).toBe(
      JSON.stringify(PAGE_CHOICES),
    );
  });

  it('lets the welcome pop-up be turned off without losing what it says', () => {
    const welcome = SITE_METAOBJECTS.find(
      (definition) => definition.type === 'phulhaar_site_welcome',
    );
    expect(welcome?.fields.find((field) => field.key === 'on')?.type).toBe(
      'boolean',
    );
    // And it must never grow a discount field: the brief is explicit that there is no discount.
    for (const field of welcome!.fields) {
      expect(field.key).not.toContain('discount');
    }
  });
});
