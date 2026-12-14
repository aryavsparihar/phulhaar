import {Form, Link, useActionData, useNavigation} from 'react-router';
import type {Route} from './+types/verify';
import {
  isOwnerKey,
  isSku,
  normaliseOwnerKey,
  normaliseSku,
  readSku,
} from '~/lib/sku';

export const meta: Route.MetaFunction = () => [
  {title: 'Verify a work — Phulhaar Gallery'},
  {
    name: 'description',
    content:
      'Every work Phulhaar sells is one of a kind and carries a record you can check. Look up any work by its SKU.',
  },
];

/**
 * Verify a work (brief 4.10).
 *
 * Two levels of record, and the difference between them is the whole design. Anyone may type a
 * SKU and see that a work exists, who made it and whether it has sold — enough to tell a real
 * Phulhaar work from a claim about one. Only the owner, with the private key that came with their
 * order, sees the full record: the exact size, where it is signed, the close-ups, the back, and
 * the certificate to download.
 *
 * The records, the key hashes and the rate limiting live in the PJK back end, which has not been
 * built. So this page does the half that can be done honestly now — reading the SKU, checking
 * both strings are the right shape, and saying plainly what it cannot yet answer — rather than
 * inventing a record. A verification page that made something up would be worse than none: the
 * entire point of it is that it can be trusted.
 *
 * Checking the shape here is not security, it is courtesy: it keeps an obvious typo from spending
 * a visitor's rate limit at PJK.
 */

interface LookupResult {
  sku?: string;
  medium?: string | null;
  initials?: string;
  withKey?: boolean;
  problem?: string;
  /** True once PJK can answer. Until then the page says so rather than guessing. */
  pending?: boolean;
}

export async function action({
  request,
}: Route.ActionArgs): Promise<LookupResult> {
  const form = await request.formData();
  const rawSku = String(form.get('sku') ?? '');
  const rawKey = String(form.get('key') ?? '').trim();

  if (!isSku(rawSku)) {
    return {
      problem:
        rawSku.trim().length === 0
          ? 'Enter the SKU printed on the certificate, or written on the back of the work.'
          : 'That is not a Phulhaar SKU. They look like PHU-AC-SR-4K7PX.',
    };
  }

  if (rawKey.length > 0 && !isOwnerKey(rawKey)) {
    return {
      sku: normaliseSku(rawSku),
      problem:
        "That owner's key does not look right. It is fifteen characters in three groups, like 4K7PX-R2MWD-H8NQT.",
    };
  }

  const read = readSku(rawSku)!;

  return {
    sku: read.sku,
    medium: read.medium,
    initials: read.initials,
    withKey: rawKey.length > 0 && isOwnerKey(normaliseOwnerKey(rawKey)),
    pending: true,
  };
}

export default function Verify() {
  const result = useActionData<typeof action>();
  const navigation = useNavigation();
  const checking = navigation.state === 'submitting';

  return (
    <div className="wrap">
      <header className="section verify-head">
        <p className="eyebrow">Verify a work</p>
        <h1>Every work has a record</h1>
        <p className="lede">
          Every work Phulhaar sells is one of a kind, sent by the artist who
          made it, with a certificate and a record anyone can check. Look up any
          work by its SKU.
        </p>
      </header>

      <div className="verify-body">
        <Form method="post" className="verify-form" noValidate>
          <p className="field">
            <label htmlFor="sku">Look up any work by its SKU</label>
            <input
              id="sku"
              name="sku"
              placeholder="PHU-AC-SR-4K7PX"
              autoCapitalize="characters"
              spellCheck={false}
              defaultValue={result?.sku ?? ''}
              aria-invalid={result?.problem ? true : undefined}
            />
            <span className="fine">
              It is printed on the certificate and written on the back of the
              work by the artist.
            </span>
          </p>

          <p className="field">
            <label htmlFor="key">
              Bought this work? Add your owner’s key (optional)
            </label>
            <input
              id="key"
              name="key"
              placeholder="4K7PX-R2MWD-H8NQT"
              autoCapitalize="characters"
              spellCheck={false}
              autoComplete="off"
            />
            <span className="fine">
              It came with your order email and is inside your certificate. It
              unlocks the full record.
            </span>
          </p>

          <button className="btn" type="submit" disabled={checking}>
            {checking ? 'Checking…' : 'Check this work'}
          </button>
        </Form>

        <div className="verify-aside">
          <h2>With every work</h2>
          <ul className="verify-list">
            <li>A certificate from the artist, signed, in the parcel</li>
            <li>The Phulhaar digital certificate in your account</li>
            <li>Its own SKU, written and signed on the back of the work</li>
            <li>Packed by the artist and sent with tracking</li>
          </ul>
          <hr className="gold-rule" />
          <p className="fine">
            The certificate carries a QR code, the SKU and a hash of each
            photograph. It never carries the price, your address or your key.
          </p>
        </div>
      </div>

      {result?.problem ? (
        <p className="verify-problem" role="alert">
          {result.problem}
        </p>
      ) : null}

      {result?.sku && !result.problem ? (
        <div className="verify-result" role="status">
          <p className="eyebrow">{result.withKey ? 'Full record' : 'Record'}</p>
          <h2>{result.sku}</h2>
          <dl className="verify-rows">
            <div>
              <dt>Format</dt>
              <dd>A Phulhaar SKU</dd>
            </div>
            {result.medium ? (
              <div>
                <dt>Medium</dt>
                <dd>{result.medium}</dd>
              </div>
            ) : null}
            <div>
              <dt>Artist initials</dt>
              <dd>{result.initials}</dd>
            </div>
            <div>
              <dt>One of one</dt>
              <dd>Every work Phulhaar sells is unique</dd>
            </div>
          </dl>

          {/*
            Said plainly rather than dressed up as a result. Somebody checking a work they have
            just unwrapped needs to know whether this page has answered them, and it has not yet.
          */}
          <p className="verify-pending">
            <strong>The record itself is not available yet.</strong> Records,
            owner’s keys and certificates are held in the PJK back end, which is
            still being built. This page reads the SKU and will show the full
            record as soon as it can.{' '}
            {result.withKey
              ? 'Your key is the right shape and will unlock the full record once it is connected.'
              : null}
          </p>
          <p className="fine">
            Worried about a work now? <Link to="/help">Raise a request</Link>{' '}
            and we will check it by hand.
          </p>
        </div>
      ) : null}
    </div>
  );
}
