import type {Route} from './+types/newsletter';
import {parseEnv} from '~/lib/env.server';

/**
 * Where the "Letters from the gallery" band and the welcome pop-up post.
 *
 * A resource route rather than an action on each page, because the band sits on every page
 * (brief 4.1) and the pop-up opens over Home. One place to record a subscription means one place
 * to change when the newsletter provider is chosen, and one place that gets the consent right.
 *
 * Consent is the part that matters. The brief asks for it to be recorded, and the DPDP Act asks
 * for more than a ticked box: what they agreed to, and when. So the tick is required rather than
 * assumed, and the record keeps the wording that was on screen at the time, because that wording
 * is what was actually agreed to and it will change.
 */

/**
 * Two wordings, because the brief and the design give the two places different ones.
 *
 * The band before the footer asks for an explicit tick (brief 4.1). The welcome card does not
 * (brief 4.2, and close-up C06): it carries a plain line instead, and submitting the form is the
 * agreement. Both are recorded with the address, because what was agreed to is the words that
 * were on screen, and these two are not the same words.
 */
export const CONSENT_WORDING =
  'I agree to receive emails from Phulhaar. I can unsubscribe at any time.';

export const WELCOME_NOTICE = 'You can unsubscribe whenever you like.';

export interface SubscribeResult {
  ok: boolean;
  problem?: string;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function action({
  request,
  context,
}: Route.ActionArgs): Promise<SubscribeResult> {
  const form = await request.formData();
  const email = String(form.get('email') ?? '').trim();
  // The welcome card has no tick box; sending the form with the notice on screen is the
  // agreement there. The band before the footer does, and will not send without it.
  const fromWelcome = form.get('source') === 'welcome';
  const consented = fromWelcome || form.get('consent') === 'on';
  const wording = fromWelcome ? WELCOME_NOTICE : CONSENT_WORDING;

  if (!EMAIL.test(email)) {
    return {ok: false, problem: 'Please check that email address.'};
  }

  if (!consented) {
    return {
      ok: false,
      problem: 'Please tick the box so we know we may write to you.',
    };
  }

  const gallery =
    parseEnv(context.env).PHULHAAR_ENQUIRY_EMAIL ?? 'hello@pjk.co.in';

  // Logged rather than sent, and loudly: the newsletter list is not chosen yet (Shopify Email or
  // Klaviyo, brief 14), and a form that thanked somebody and dropped their address would be worse
  // than no form. The consent wording goes with the address because that is what was agreed to.
  console.warn(
    `[newsletter] ${email} consented at ${new Date().toISOString()} to: "${wording}" ` +
      `→ ${gallery} — not added: no newsletter list is connected yet (brief 14)`,
  );

  return {ok: true};
}

/** Nothing to see here: the band and the pop-up are what people use. */
export function loader() {
  return new Response(null, {status: 404});
}
