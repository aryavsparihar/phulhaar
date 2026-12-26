import {routeFor, type HelpRequestInput} from '~/lib/help-ticket';

/**
 * A help request or a commission, written out as a letter from the visitor's own email.
 *
 * Phulhaar stores neither: there is no ticket system yet, and a form that said "sent" while the
 * words went nowhere would be worse than no form. So the page asks the questions and the visitor's
 * mail app does the sending, addressed and filled in, with their copy kept in their sent mail.
 */
function letter(
  to: string,
  subject: string,
  facts: Array<[string, string | null | undefined]>,
  body: string,
): string {
  const lines = facts
    .filter(([, value]) => value?.trim())
    .map(([label, value]) => `${label}: ${value!.trim()}`);
  const text = `Hello,\n\n${body.trim()}\n\n${lines.join('\n')}\n`;
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
}

/** A technical problem is copied to the people who build the site; the gallery always gets it. */
export function helpMailto(
  to: string,
  ticket: string,
  input: HelpRequestInput,
): string {
  const order = input.about === 'order';
  const subject =
    input.subject.trim() || (order ? 'Order and buying' : 'Technical issue');
  const {to: desk} = routeFor(input.about, to);
  const mail = letter(
    to,
    `[${ticket}] ${subject}`,
    [
      ['Ticket', ticket],
      ['About', order ? 'Order and buying' : 'Technical issue'],
      ['Order number', order ? input.orderNumber : null],
      ['SKU', order ? input.sku : null],
      ['Device', order ? null : input.device],
      ['Browser', order ? null : input.browser],
      ['Cache cleared', !order && input.clearedCache ? 'Yes' : null],
      ['Name', input.name],
      ['Email', input.email],
    ],
    input.message,
  );
  return desk === to ? mail : `${mail}&cc=${encodeURIComponent(desk)}`;
}

export interface CommissionRequest {
  who: 'artist' | 'style' | 'help';
  artist: string;
  make: 'new' | 'version';
  /** The work a new version is wanted of: its title, or a link to it. */
  versionOf: string;
  changes: string[];
  /** Another artist with a similar hand may be suggested if theirs is fully booked. */
  similarOk: boolean;
  style: string;
  likeSaved: string;
  idea: string;
  size: string;
  budget: string;
  name: string;
  email: string;
}

export const EMPTY_COMMISSION: CommissionRequest = {
  who: 'help',
  artist: '',
  make: 'new',
  versionOf: '',
  changes: [],
  similarOk: true,
  style: '',
  likeSaved: '',
  idea: '',
  size: 'Not sure yet',
  budget: 'Open to suggestion',
  name: '',
  email: '',
};

export function commissionMailto(to: string, asked: CommissionRequest): string {
  const artist = asked.who === 'artist' ? asked.artist : null;
  const version = asked.who === 'artist' && asked.make === 'version';
  const style = asked.who === 'style';
  const subject = version
    ? `Commission: a new version of ${asked.versionOf}`
    : artist
      ? `Commission: a work by ${artist}`
      : style && asked.style
        ? `Commission: a ${asked.style} work`
        : 'Commission: a work made for me';
  return letter(
    to,
    subject,
    [
      ['Artist', artist],
      ['A new version of', version ? asked.versionOf : null],
      ['To change', version ? asked.changes.join(', ') : null],
      [
        'If they are fully booked',
        artist && !version && asked.similarOk
          ? 'you may suggest an artist with a similar hand'
          : null,
      ],
      ['Style', style ? asked.style : null],
      ['Like', style ? asked.likeSaved : null],
      ['Who makes it', asked.who === 'help' ? 'please help me choose' : null],
      ['Size', asked.size],
      ['Budget', asked.budget],
      ['Name', asked.name],
      ['Email', asked.email],
    ],
    asked.idea,
  );
}
