import {describe, expect, it} from 'vitest';
import {
  DEFAULT_QUICK_LINKS,
  DEFAULT_TRADE_QUESTIONS,
  readQuickLinks,
  readTradeQuestions,
} from '~/lib/lists.server';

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
