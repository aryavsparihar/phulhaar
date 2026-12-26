import {
  Form,
  Link,
  useActionData,
  useNavigation,
  useSearchParams,
} from 'react-router';
import type {Route} from './+types/verify';
import {Crumbs} from '~/components/Crumbs';
import {Arrow, Eyebrow, Flower} from '~/components/Ornaments';
import {useSectionText} from '~/components/SectionHead';
import {WithEveryWork} from '~/components/Steps';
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
  const [params] = useSearchParams();
  const checking = navigation.state === 'submitting';

  const words = useSectionText('Verify', 'Every work has a record');

  return (
    <>
      <Crumbs here="Verify a work" />
      <section className="wrap sec">
        <div className="split split-wide">
          <div className="split-say">
            <Eyebrow>{words?.eyebrow || 'Every work has a record'}</Eyebrow>
            <h1 className="disp h2">
              {words?.heading || 'Look up any work by its SKU'}
            </h1>
            <p className="lede">
              {words?.intro ||
                'Each work carries its own SKU on its certificate. Anyone can enter it to see what the work is and that it is genuine. The owner’s private key, sent with the order, opens the full record.'}
            </p>

            <Form method="post" className="sku-form" noValidate>
              <label htmlFor="sku" className="rk">
                SKU
              </label>
              <div className="sku-line">
                <input
                  id="sku"
                  className="skufield"
                  name="sku"
                  placeholder="Enter SKU"
                  autoCapitalize="characters"
                  autoComplete="off"
                  spellCheck={false}
                  // A work's own page links here with its SKU already filled in.
                  defaultValue={result?.sku ?? params.get('sku') ?? ''}
                  aria-invalid={result?.problem ? true : undefined}
                />
                <button className="btn" type="submit" disabled={checking}>
                  {checking ? 'Checking…' : 'Verify'}
                </button>
              </div>
              {result?.problem ? (
                <p className="field-problem" role="alert">
                  {result.problem}
                </p>
              ) : null}
              <details className="key-more">
                <summary className="more">
                  Bought this work? Add your owner’s key <Arrow />
                </summary>
                <label htmlFor="key" className="rk">
                  Owner’s key
                </label>
                <input
                  id="key"
                  className="skufield"
                  name="key"
                  placeholder="15 characters"
                  autoCapitalize="characters"
                  autoComplete="off"
                  spellCheck={false}
                />
                <p className="fine">
                  Sent with your order and inside your certificate. Enter it,
                  then press Verify.
                </p>
              </details>
            </Form>
          </div>

          <div className="split-side coa-side">
            <Certificate result={result} />
          </div>
        </div>

        <WithEveryWork />
      </section>
    </>
  );
}

/**
 * The certificate, as it comes in the parcel, filled in with what can honestly be read from the
 * SKU. Everything else stays blank until PJK can answer, and the line at the foot says so.
 */
function Certificate({result}: {result?: LookupResult}) {
  const read = result?.sku && !result.problem ? result : undefined;
  const rows = [
    ['Work', 'One of one'],
    ['Medium', read?.medium],
    ['Artist’s initials', read?.initials],
    ['Record', read ? (read.withKey ? 'Owner’s' : 'Public') : null],
  ] as const;

  return (
    <div className="coa">
      <div className="coa-in">
        {['tl', 'tr', 'bl', 'br'].map((corner) => (
          <span className={`coc coc-${corner}`} key={corner}>
            <Flower size={16} />
          </span>
        ))}
        <Guilloche />
        <div className="coa-top">
          <p className="rk">Certificate of authenticity</p>
          <img
            src="/brand/phulhaar-wordmark.svg"
            alt="Phulhaar"
            width="175"
            height="34"
          />
          <p className="ser">
            This certifies that the work below is an original, made by hand by
            the artist named.
          </p>
          {read ? <h2 className="disp coa-sku">{read.sku}</h2> : null}
        </div>
        <dl className="coa-rows">
          {rows.map(([label, value]) => (
            <div key={label}>
              <dt className="rk">{label}</dt>
              <dd className="rv">{value ?? '—'}</dd>
            </div>
          ))}
        </dl>
        <div className="coa-sign">
          <span className="rk">Artist’s signature</span>
          <img
            className="wax"
            src="/brand/phulhaar-seal.webp"
            alt="Phulhaar wax seal"
            width="132"
            height="132"
          />
          <span className="rk">Date of issue</span>
        </div>
        <div className="coa-foot" role="status">
          {read ? (
            <>
              {/*
                Said plainly rather than dressed up as a result. Somebody checking a work they have
                just unwrapped needs to know whether this page has answered them, and it has not.
              */}
              <p>
                <strong>The record itself is not available yet.</strong> This is
                a well-formed Phulhaar SKU, and the full record will open here
                once our register is connected.{' '}
                {read.withKey ? 'Your key is the right shape too. ' : null}
                Worried about a work now?{' '}
                <Link to="/help">Raise a request</Link> and we will check it by
                hand.
              </p>
            </>
          ) : (
            <p>The record appears here once you verify.</p>
          )}
        </div>
      </div>
    </div>
  );
}

/** The fine woven line across the head of the certificate. */
function Guilloche() {
  const wave = (phase: number) =>
    Array.from({length: 201}, (_, i) => {
      const y = 7 + 5 * Math.sin((i * 2 * Math.PI) / 11 + phase);
      return `${i ? 'L' : 'M'}${i * 2} ${y.toFixed(2)}`;
    }).join(' ');
  return (
    <svg
      className="guilloche"
      viewBox="0 0 400 14"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <g fill="none" stroke="var(--gold)" strokeWidth="0.7" opacity="0.8">
        {[0, 1.05, 2.1, 3.14].map((phase) => (
          <path key={phase} d={wave(phase)} />
        ))}
      </g>
    </svg>
  );
}
