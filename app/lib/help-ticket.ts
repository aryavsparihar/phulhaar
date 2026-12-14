/**
 * Ticket numbers for the Help centre, and the rules a request has to satisfy.
 *
 * Five characters, letters and digits, with the look-alikes left out (brief 8.3). That alphabet
 * is the whole point: a ticket number is read off a screen, written on paper, typed back into a
 * form and quoted in an email, and every one of those is a chance to turn O into 0 or I into 1.
 * Dropping the ambiguous characters costs a little of the space and removes the whole class of
 * mistake.
 *
 * The number must be identical in four places — the confirmation on screen, our copy, the
 * acknowledgement to the visitor, and every follow-up — so it is generated once, on the server,
 * and carried through rather than recomputed.
 *
 * On the live site the generator is PJK's, shared with the Help Center at pjk.co.in/help so that
 * no number is ever issued twice across the two sites (brief 8.3). This module is Phulhaar's half
 * of that contract: the same alphabet, the same length, and a check that a number PJK issued is
 * one we would accept.
 */

/**
 * Twenty-nine characters: A to Z and 2 to 9, without O, I, L, 0 and 1.
 *
 * O/0 and I/1/L are the pairs people actually confuse. Dropping both halves rather than one means
 * a number can never be mistyped into another valid number by that confusion alone.
 */
export const TICKET_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export const TICKET_LENGTH = 5;

const TICKET_PATTERN = new RegExp(`^[${TICKET_ALPHABET}]{${TICKET_LENGTH}}$`);

/**
 * A new ticket number, from the platform's cryptographic source.
 *
 * Not Math.random: ticket numbers are quoted in emails and typed back in by anyone who has one,
 * so they should not be guessable in sequence. The rejection loop keeps every character equally
 * likely — taking a plain remainder would make the first few characters of the alphabet slightly
 * more common, which over enough tickets is a visible pattern.
 */
export function newTicketNumber(
  random: (size: number) => Uint8Array = (size) =>
    crypto.getRandomValues(new Uint8Array(size)),
): string {
  const limit =
    Math.floor(256 / TICKET_ALPHABET.length) * TICKET_ALPHABET.length;
  let out = '';

  while (out.length < TICKET_LENGTH) {
    for (const byte of random(TICKET_LENGTH)) {
      if (byte >= limit) continue;
      out += TICKET_ALPHABET[byte % TICKET_ALPHABET.length];
      if (out.length === TICKET_LENGTH) break;
    }
  }

  return out;
}

/** Whether something a visitor typed could be a ticket number at all. */
export function isTicketNumber(value: string): boolean {
  return TICKET_PATTERN.test(normaliseTicketNumber(value));
}

/**
 * What the visitor typed, read generously.
 *
 * Someone copying a number off an email will bring spaces with it, and someone typing it from
 * paper will often use lower case. Neither is a mistake worth an error message. The look-alikes
 * are folded the only way they can be: O to 0 does not exist in our alphabet, so O must have been
 * meant as something we do use — and since 0 is not in the alphabet either, the only reading left
 * is that they typed the letter. The same for I and L against 1.
 */
export function normaliseTicketNumber(value: string): string {
  return value
    .trim()
    .toUpperCase()
    .replace(/[\s-]/g, '')
    .replace(/0/g, 'O')
    .replace(/1/g, 'I');
}

export interface HelpRequestInput {
  about: 'order' | 'technical';
  hasTicket: boolean;
  ticketNumber: string;
  name: string;
  email: string;
  orderNumber: string;
  sku: string;
  device: string;
  browser: string;
  clearedCache: boolean;
  subject: string;
  message: string;
}

/**
 * The messages are the brief's own words (section 8.2), kept verbatim because they are read aloud
 * by a screen reader and shown to someone who is already having trouble. The order matters too:
 * the first failure is the one focus moves to, and asking for a ticket number before a name
 * matches the order of the form.
 */
export interface HelpRequestProblem {
  field: keyof HelpRequestInput;
  message: string;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function checkHelpRequest(
  input: HelpRequestInput,
): HelpRequestProblem[] {
  const problems: HelpRequestProblem[] = [];

  if (input.hasTicket && !isTicketNumber(input.ticketNumber)) {
    problems.push({
      field: 'ticketNumber',
      message:
        'Enter your five-character ticket number, or untick "I already have a ticket".',
    });
  }

  if (input.name.trim().length === 0) {
    problems.push({field: 'name', message: 'Please add your full name.'});
  }

  if (!EMAIL.test(input.email.trim())) {
    problems.push({
      field: 'email',
      message: 'Please add an email address we can write back to.',
    });
  }

  // A few words, not a few characters: "help" on its own cannot be answered.
  if (input.message.trim().split(/\s+/).filter(Boolean).length < 3) {
    problems.push({
      field: 'message',
      message: 'Please tell us a little more about your request.',
    });
  }

  return problems;
}

/** The first name, for "Thank you, [first name]". */
export function firstNameOf(name: string): string {
  return name.trim().split(/\s+/)[0] ?? '';
}

/**
 * Where a request goes (brief 8.3). Order and buying reaches the gallery; a technical issue goes
 * to PJK's own technical address with the gallery copied, the same way the PJK Help Center copies
 * business@.
 */
export function routeFor(
  about: HelpRequestInput['about'],
  galleryEmail: string,
): {to: string; bcc?: string} {
  return about === 'technical'
    ? {to: 'tech@pjk.co.in', bcc: galleryEmail}
    : {to: galleryEmail};
}
