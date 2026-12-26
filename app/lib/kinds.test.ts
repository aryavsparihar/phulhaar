import {describe, expect, it} from 'vitest';
import {KINDS, NAV_NAMES, visibleNames} from '~/lib/navigation';

describe('visibleNames', () => {
  it('keeps every name when we never found out which kinds have work', () => {
    expect(visibleNames(NAV_NAMES, null)).toHaveLength(NAV_NAMES.length);
    expect(visibleNames(NAV_NAMES, undefined)).toHaveLength(NAV_NAMES.length);
  });

  it('drops a kind with no available work, and keeps the rest of the garland', () => {
    const shown = visibleNames(NAV_NAMES, [
      'paintings',
      'drawings',
      'textile-craft',
    ]);
    const labels = shown.map((name) => name.label);
    expect(labels).not.toContain('Sculpture');
    // The four names that are not kinds are never touched by this rule.
    for (const name of ['Traditions', 'Garlands', 'Artists', 'Journal']) {
      expect(labels).toContain(name);
    }
  });

  it('lets a kind back in the day it has a work, with nothing else moving', () => {
    const before = visibleNames(NAV_NAMES, ['paintings']);
    const after = visibleNames(NAV_NAMES, ['paintings', 'sculpture']);
    expect(after.map((n) => n.label)).toContain('Sculpture');
    expect(after.length).toBe(before.length + 1);
  });

  it('shows nothing but the non-kind names when the gallery is empty', () => {
    const labels = visibleNames(NAV_NAMES, []).map((name) => name.label);
    expect(labels).toEqual(['Traditions', 'Garlands', 'Artists', 'Journal']);
  });

  it('works on the gallery tabs, which carry a slug rather than a kind', () => {
    const tabs = KINDS.map((kind) => ({...kind, kind: kind.slug}));
    expect(visibleNames(tabs, ['sculpture']).map((t) => t.label)).toEqual([
      'Sculpture',
    ]);
  });
});
