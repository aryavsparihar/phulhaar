import {describe, expect, it} from 'vitest';
import {
  checkHelpRequest,
  firstNameOf,
  isTicketNumber,
  newTicketNumber,
  normaliseTicketNumber,
  routeFor,
  TICKET_ALPHABET,
  TICKET_LENGTH,
  type HelpRequestInput,
} from '~/lib/help-ticket';

describe('the ticket alphabet', () => {
  it('leaves out every character people confuse when reading a number aloud', () => {
    for (const confusable of ['O', 'I', 'L', '0', '1']) {
      expect(TICKET_ALPHABET).not.toContain(confusable);
    }
  });

  it('still leaves enough room to be worth having', () => {
    // 31^5 is about 28.6 million, which is ample for a gallery's lifetime of tickets.
    expect(TICKET_ALPHABET.length ** TICKET_LENGTH).toBeGreaterThan(1_000_000);
  });
});

describe('newTicketNumber', () => {
  it('is five characters from the alphabet', () => {
    for (let i = 0; i < 200; i += 1) {
      const ticket = newTicketNumber();
      expect(ticket).toHaveLength(TICKET_LENGTH);
      expect(isTicketNumber(ticket)).toBe(true);
    }
  });

  it('uses the whole alphabet rather than favouring its start', () => {
    // A plain byte remainder would make the first characters noticeably more common.
    const seen = new Set<string>();
    for (let i = 0; i < 2000; i += 1) {
      for (const character of newTicketNumber()) seen.add(character);
    }
    expect(seen.size).toBe(TICKET_ALPHABET.length);
  });

  it('keeps going when the random source hands back only rejected bytes', () => {
    // 255 is above the rejection limit, so the loop must ask again rather than hang or emit junk.
    let call = 0;
    const random = (size: number) => {
      call += 1;
      return new Uint8Array(size).fill(call === 1 ? 255 : 0);
    };
    expect(newTicketNumber(random)).toBe(TICKET_ALPHABET[0].repeat(5));
  });
});

describe('normaliseTicketNumber', () => {
  it('forgives case, spaces and hyphens from an email or a scrap of paper', () => {
    expect(normaliseTicketNumber(' a b-c d e ')).toBe('ABCDE');
  });

  it('reads a typed 0 as O and a typed 1 as I, since neither digit is in the alphabet', () => {
    expect(normaliseTicketNumber('0NE23')).toBe('ONE23');
    expect(normaliseTicketNumber('1NE23')).toBe('INE23');
  });
});

describe('isTicketNumber', () => {
  it('accepts a real one however it was typed', () => {
    expect(isTicketNumber('ABCDE')).toBe(true);
    expect(isTicketNumber('abcde')).toBe(true);
    expect(isTicketNumber(' ab cde ')).toBe(true);
  });

  it('refuses anything that is not five of our characters', () => {
    expect(isTicketNumber('ABCD')).toBe(false);
    expect(isTicketNumber('ABCDEF')).toBe(false);
    expect(isTicketNumber('ABC-E')).toBe(false);
    expect(isTicketNumber('')).toBe(false);
  });
});

function request(overrides: Partial<HelpRequestInput> = {}): HelpRequestInput {
  return {
    about: 'order',
    hasTicket: false,
    ticketNumber: '',
    name: 'Ananya Sharma',
    email: 'ananya@example.com',
    orderNumber: '',
    sku: '',
    device: '',
    browser: '',
    clearedCache: false,
    subject: '',
    message: 'The work arrived and the frame is chipped.',
    ...overrides,
  };
}

describe('checkHelpRequest', () => {
  it('passes a request that can be answered', () => {
    expect(checkHelpRequest(request())).toEqual([]);
  });

  it('asks for the ticket number only when the visitor said they have one', () => {
    expect(
      checkHelpRequest(request({hasTicket: false, ticketNumber: ''})),
    ).toEqual([]);
    expect(
      checkHelpRequest(request({hasTicket: true, ticketNumber: 'nope'})),
    ).toEqual([
      {
        field: 'ticketNumber',
        message:
          'Enter your five-character ticket number, or untick "I already have a ticket".',
      },
    ]);
  });

  it('accepts an existing ticket typed loosely', () => {
    expect(
      checkHelpRequest(request({hasTicket: true, ticketNumber: ' ab cde '})),
    ).toEqual([]);
  });

  it('asks for a name, an address it can reply to, and a few words', () => {
    const problems = checkHelpRequest(
      request({name: '   ', email: 'not-an-address', message: 'help'}),
    );
    expect(problems.map((problem) => problem.field)).toEqual([
      'name',
      'email',
      'message',
    ]);
  });

  it('reports problems in the order the fields appear, so focus lands sensibly', () => {
    const problems = checkHelpRequest(
      request({hasTicket: true, ticketNumber: '', name: '', message: ''}),
    );
    expect(problems[0].field).toBe('ticketNumber');
    expect(problems[1].field).toBe('name');
  });
});

describe('routeFor', () => {
  it('sends buying questions to the gallery', () => {
    expect(routeFor('order', 'hello@phulhaar.com')).toEqual({
      to: 'hello@phulhaar.com',
    });
  });

  it('sends technical issues to PJK with the gallery copied', () => {
    expect(routeFor('technical', 'hello@phulhaar.com')).toEqual({
      to: 'tech@pjk.co.in',
      bcc: 'hello@phulhaar.com',
    });
  });
});

describe('firstNameOf', () => {
  it('takes the first word, for "Thank you, Ananya"', () => {
    expect(firstNameOf('Ananya Sharma')).toBe('Ananya');
    expect(firstNameOf('  Ravi  ')).toBe('Ravi');
  });
});
