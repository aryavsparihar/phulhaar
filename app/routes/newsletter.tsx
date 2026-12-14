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

export const CONSENT_WORDING =
  'I agree to receive emails from Phulhaar. I can unsubscribe at any time.';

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
  const consented = form.get('consent') === 'on';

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
    `[newsletter] ${email} consented at ${new Date().toISOString()} to: "${CONSENT_WORDING}" ` +
      `→ ${gallery} — not added: no newsletter list is connected yet (brief 14)`,
  );

  return {ok: true};
}

/** Nothing to see here: the band and the pop-up are what people use. */
export function loader() {
  return new Response(null, {status: 404});
}
