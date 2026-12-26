import {describe, expect, it} from 'vitest';
import {
  commissionMailto,
  EMPTY_COMMISSION,
  helpMailto,
} from '~/lib/request-mail';
import type {HelpRequestInput} from '~/lib/help-ticket';

const read = (mailto: string) => {
  const url = new URL(mailto);
  return {
    to: url.pathname,
    subject: decodeURIComponent(/subject=([^&]*)/.exec(url.search)![1]),
    body: decodeURIComponent(/body=([^&]*)/.exec(url.search)![1]),
  };
};

const asked: HelpRequestInput = {
  about: 'order',
  hasTicket: false,
  ticketNumber: '',
  name: 'Meera Rao',
  email: 'meera@example.com',
  orderNumber: '#1001',
  sku: '',
  device: 'iPhone',
  browser: '',
  clearedCache: true,
  subject: '',
  message: 'Where is my work? 100% sure it left & arrived.',
};

describe('helpMailto', () => {
  it('puts the ticket in the subject and keeps what was written exactly', () => {
    const {to, subject, body} = read(
      helpMailto('hello@pjk.co.in', 'K7M2P', asked),
    );
    expect(to).toBe('hello@pjk.co.in');
    expect(subject).toBe('[K7M2P] Order and buying');
    expect(body).toContain('Where is my work? 100% sure it left & arrived.');
    expect(body).toContain('Order number: #1001');
  });

  it('leaves out what was not filled in, and questions from the other kind', () => {
    const {body} = read(helpMailto('hello@pjk.co.in', 'K7M2P', asked));
    expect(body).not.toContain('SKU');
    expect(body).not.toContain('iPhone');
    expect(body).not.toContain('Cache');
  });
});

describe('who a request reaches', () => {
  it('copies the builders on a technical issue, and nobody else on an order', () => {
    const technical = helpMailto('hello@pjk.co.in', 'K7M2P', {
      ...asked,
      about: 'technical',
    });
    expect(technical.startsWith('mailto:hello@pjk.co.in?')).toBe(true);
    expect(technical).toContain('&cc=tech%40pjk.co.in');
    expect(helpMailto('hello@pjk.co.in', 'K7M2P', asked)).not.toContain('cc=');
  });
});

describe('commissionMailto', () => {
  const base = {...EMPTY_COMMISSION, idea: 'A lotus pond in deep blues'};

  it('names the artist, and whether another may be suggested', () => {
    const {subject, body} = read(
      commissionMailto('hello@pjk.co.in', {
        ...base,
        who: 'artist',
        artist: 'Asha Paswan',
      }),
    );
    expect(subject).toBe('Commission: a work by Asha Paswan');
    expect(body).toContain('similar hand');
  });

  it('asks for a version with what to change, and nothing about other artists', () => {
    const {subject, body} = read(
      commissionMailto('hello@pjk.co.in', {
        ...base,
        who: 'artist',
        artist: 'Asha Paswan',
        make: 'version',
        versionOf: 'Two Fish',
        changes: ['Size', 'Colours'],
      }),
    );
    expect(subject).toBe('Commission: a new version of Two Fish');
    expect(body).toContain('To change: Size, Colours');
    expect(body).not.toContain('similar hand');
  });

  it('does not carry over an artist typed before changing to a style', () => {
    const {body} = read(
      commissionMailto('hello@pjk.co.in', {
        ...base,
        who: 'style',
        artist: 'Asha Paswan',
        style: 'Warli',
      }),
    );
    expect(body).not.toContain('Asha');
    expect(body).toContain('Style: Warli');
  });
});
