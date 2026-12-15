import {describe, expect, it} from 'vitest';
import {
  DEFAULT_QUICK_LINKS,
  DEFAULT_TRADE_QUESTIONS,
  readQuickLinks,
  readSocialLinks,
  readStudioNotes,
  mergeWelcome,
  readTradeQuestions,
} from '~/lib/lists.server';
import {WELCOME_SEED} from '~/components/WelcomePopup';

const f = (value: string | null) => ({value});

describe('readQuickLinks', () => {
  it('shows the shipped links before anybody has written one', () => {
    expect(readQuickLinks([])).toEqual(DEFAULT_QUICK_LINKS);
  });

  it('is all or nothing, so a shipped link can actually be deleted', () => {
    // Mixing the gallery's entries with ours would make removing one impossible: it would
    // simply come back on the next deploy.
    const written = readQuickLinks([
      {title: f('Just the one'), link: f('/verify')},
    ]);
    expect(written).toHaveLength(1);
    expect(written[0].title).toBe('Just the one');
  });

  it('skips a card with no title or nowhere to go', () => {
    expect(
      readQuickLinks([
        {title: f('No link'), link: f('')},
        {title: f(''), link: f('/verify')},
        {title: f('Good'), link: f('/help')},
      ]),
    ).toEqual([{title: 'Good', line: '', to: '/help', icon: 'orders'}]);
  });

  it('falls back when every entry is unfinished', () => {
    expect(readQuickLinks([{title: f('No link'), link: f(null)}])).toEqual(
      DEFAULT_QUICK_LINKS,
    );
  });

  it('puts them in the order the gallery set', () => {
    const links = readQuickLinks([
      {title: f('Second'), link: f('/b'), order: f('2')},
      {title: f('First'), link: f('/a'), order: f('1')},
    ]);
    expect(links.map((l) => l.title)).toEqual(['First', 'Second']);
  });

  it('puts an entry with no order last rather than first', () => {
    // An unnumbered entry should not quietly jump to the top of the list.
    const links = readQuickLinks([
      {title: f('Unnumbered'), link: f('/b')},
      {title: f('First'), link: f('/a'), order: f('1')},
    ]);
    expect(links.map((l) => l.title)).toEqual(['First', 'Unnumbered']);
  });
});

describe('readTradeQuestions', () => {
  it('shows the shipped questions before anybody has written one', () => {
    expect(readTradeQuestions([])).toEqual(DEFAULT_TRADE_QUESTIONS);
  });

  it('skips a question with no answer', () => {
    // A question with no answer is worse than no question: it looks like we are avoiding it.
    expect(
      readTradeQuestions([
        {question: f('Do you ship abroad?'), answer: f('  ')},
        {question: f('Answered'), answer: f('Yes.')},
      ]),
    ).toEqual([{question: 'Answered', answer: 'Yes.'}]);
  });

  it('trims what the gallery typed', () => {
    expect(
      readTradeQuestions([{question: f('  Spaced  '), answer: f(' Yes. ')}]),
    ).toEqual([{question: 'Spaced', answer: 'Yes.'}]);
  });
});

describe('readSocialLinks', () => {
  const link = (over: Record<string, unknown> = {}) => ({
    network: f('Instagram'),
    profile_url: f('https://instagram.com/phulhaar'),
    ...over,
  });

  it('ships none, because the real profiles are not confirmed yet', () => {
    // Inventing plausible URLs would put dead links in the footer of every page.
    expect(readSocialLinks([])).toEqual([]);
  });

  it('leaves out a network we have no icon for', () => {
    expect(readSocialLinks([link({network: f('Tumblr')})])).toEqual([]);
  });

  it('leaves out anything that is not a real address', () => {
    expect(readSocialLinks([link({profile_url: f('instagram.com')})])).toEqual(
      [],
    );
  });

  it('respects Shown without needing the entry deleted', () => {
    expect(readSocialLinks([link({shown: f('false')})])).toEqual([]);
    expect(readSocialLinks([link({shown: f('true')})])).toHaveLength(1);
  });

  it('shows an entry that has never been touched', () => {
    // `shown` is empty until somebody opens the entry, and that must not hide it.
    expect(readSocialLinks([link()])).toHaveLength(1);
  });
});

describe('mergeWelcome', () => {
  const seed = WELCOME_SEED;

  it('uses the shipped wording when nothing has been written', () => {
    expect(mergeWelcome(undefined, seed)).toEqual(seed);
  });

  it('changes only the line that was filled in', () => {
    // An empty box in the admin means "leave this one alone", not "make this line blank".
    const merged = mergeWelcome({heading: f('Something new')}, seed);
    expect(merged.heading).toBe('Something new');
    expect(merged.text).toBe(seed.text);
    expect(merged.buttonLabel).toBe(seed.buttonLabel);
  });

  it('lets the switch actually turn the card off', () => {
    // `on` cannot fall back the way the wording does, or the one field whose purpose is
    // turning the card off would be the one field that cannot.
    expect(mergeWelcome({on: f('false')}, seed).on).toBe(false);
    expect(mergeWelcome({on: f('true')}, seed).on).toBe(true);
    expect(mergeWelcome({}, seed).on).toBe(seed.on);
  });

  it('keeps the shipped delay when the box is empty or nonsense', () => {
    expect(mergeWelcome({delay_seconds: f('')}, seed).delaySeconds).toBe(
      seed.delaySeconds,
    );
    expect(mergeWelcome({delay_seconds: f('soon')}, seed).delaySeconds).toBe(
      seed.delaySeconds,
    );
    expect(mergeWelcome({delay_seconds: f('-3')}, seed).delaySeconds).toBe(
      seed.delaySeconds,
    );
  });

  it('allows no delay at all', () => {
    // Zero is a real answer and must not be read as an empty box.
    expect(mergeWelcome({delay_seconds: f('0')}, seed).delaySeconds).toBe(0);
  });
});

describe('readStudioNotes', () => {
  it('ships none, because a note is about something happening now', () => {
    // A shipped one would be a stock photo with invented words under it, still on Home in a
    // year.
    expect(readStudioNotes([])).toEqual([]);
  });

  it('skips an entry with no title', () => {
    expect(
      readStudioNotes([{title: f('  ')}, {title: f('At the wheel')}]),
    ).toHaveLength(1);
  });

  it('puts them in the order the gallery set', () => {
    const notes = readStudioNotes([
      {title: f('Second'), order: f('2')},
      {title: f('First'), order: f('1')},
    ]);
    expect(notes.map((n) => n.title)).toEqual(['First', 'Second']);
  });

  it('reads the photo through its reference', () => {
    const notes = readStudioNotes([
      {
        title: f('At the wheel'),
        photo: {reference: {image: {url: 'https://cdn/studio.jpg'}}},
      },
    ]);
    expect(notes[0].photo).toBe('https://cdn/studio.jpg');
  });
});
