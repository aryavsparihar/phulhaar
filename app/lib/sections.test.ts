import {describe, expect, it} from 'vitest';
import {readSectionText} from '~/lib/lists.server';
import {sectionKey} from '~/components/SectionHead';

const f = (value: string | null) => ({value});

const entry = (over: Record<string, unknown> = {}) => ({
  page: f('Home'),
  section: f('On the wall'),
  heading: f('Our pick this week'),
  ...over,
});

describe('readSectionText', () => {
  it('is looked up by the words already on the page', () => {
    // Not an invented id: somebody looking at the site can find the entry to change.
    const read = readSectionText([entry()]);
    expect(read[sectionKey('Home', 'On the wall')]?.heading).toBe(
      'Our pick this week',
    );
  });

  it('ignores case and extra spacing', () => {
    // "On the Wall" plainly means the section called "On the wall", and failing silently over
    // a capital letter would be infuriating to debug from the outside.
    const read = readSectionText([
      entry({page: f('  home '), section: f('On  The   Wall')}),
    ]);
    expect(read[sectionKey('Home', 'On the wall')]?.heading).toBe(
      'Our pick this week',
    );
  });

  it('skips an entry missing its page or section', () => {
    // A key of "::" would otherwise collide with every other incomplete entry.
    const read = readSectionText([
      entry({page: f('')}),
      entry({section: f(null)}),
    ]);
    expect(Object.keys(read)).toEqual([]);
  });

  it('keeps entries for different sections apart', () => {
    const read = readSectionText([
      entry(),
      entry({section: f('Just hung'), heading: f('Fresh in')}),
    ]);
    expect(Object.keys(read)).toHaveLength(2);
    expect(read[sectionKey('Home', 'Just hung')]?.heading).toBe('Fresh in');
  });

  it('keeps the same section name on two pages apart', () => {
    const read = readSectionText([
      entry({page: f('Home'), heading: f('Home wording')}),
      entry({page: f('The gallery'), heading: f('Gallery wording')}),
    ]);
    expect(read[sectionKey('Home', 'On the wall')]?.heading).toBe(
      'Home wording',
    );
    expect(read[sectionKey('The gallery', 'On the wall')]?.heading).toBe(
      'Gallery wording',
    );
  });

  it('leaves a field the gallery did not fill in empty, so the page keeps its own', () => {
    const read = readSectionText([entry()]);
    expect(read[sectionKey('Home', 'On the wall')]?.eyebrow).toBe('');
  });
});
