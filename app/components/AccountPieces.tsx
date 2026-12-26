import {Money} from '@shopify/hydrogen';
import {Form, Link, NavLink} from 'react-router';
import type {
  CustomerFragment,
  OrderItemFragment,
} from 'customer-accountapi.generated';
import {sized} from '~/components/ArtworkCard';
import {Eyebrow} from '~/components/Ornaments';
import {useFollows} from '~/components/FollowArtist';
import {useGarland} from '~/components/SaveWork';
import {orderDate, ordersInWords, workStatus, worksOwned} from '~/lib/account';

/** What a visitor sees before signing in: the way in, and what an account keeps for them. */
export function SignedOut({ready}: {ready: boolean}) {
  return (
    <div className="ac-out">
      <div className="ac-in">
        <div className="ac-head">
          <Eyebrow>My account</Eyebrow>
          <h1 className="disp h2">Sign in, or make an account</h1>
          <p className="lede">
            There is no password to remember. Each time you sign in we email you
            a 6-digit code.
          </p>
        </div>
        <div className="acbox">
          {ready ? (
            // A plain GET to the sign-in route, which carries on to Shopify's own page for the code.
            <form action="/account/login" method="get" className="ac-form">
              <div className="acf">
                <label className="rk" htmlFor="account-email">
                  Email
                </label>
                <input
                  id="account-email"
                  name="login_hint"
                  type="email"
                  className="field"
                  autoComplete="email"
                  placeholder="you@example.com"
                  required
                />
              </div>
              <button className="btn" type="submit">
                Email me a code
              </button>
              <p className="acnote">
                New here? The same code makes your account. If you joined our
                list, use the same email so your letters and your account stay
                together. By creating an account you agree to our{' '}
                <Link className="hclink" to="/policies/privacy-policy">
                  Privacy Policy
                </Link>
                .
              </p>
            </form>
          ) : (
            <div className="ac-form">
              <p className="lede">
                Accounts are not open yet. The works in your garland and the
                artists you follow are kept on this device until they are.
              </p>
              <Link className="btn" to="/garland">
                See your garland
              </Link>
            </div>
          )}
        </div>
      </div>
      <div className="ac-keeps">
        <span className="rk">What your account keeps</span>
        <div className="acpanel">
          <span className="disp">Your orders, work by work</span>
          <span className="acpanel-line">
            Each work ships from its artist’s studio, so every one has its own
            tracking.
          </span>
        </div>
        <div className="acpanel">
          <span className="disp">The works you own</span>
          <span className="acpanel-line">
            The SKU of every work you have bought, which opens its record on
            Verify a work.
          </span>
        </div>
        <div className="acpanel">
          <span className="disp">Your details</span>
          <span className="acpanel-line">
            Your delivery address for the courier, and whether you hear from us
            by email.
          </span>
        </div>
        <p className="acnote ac-pjk">
          Artists and trade partners sign in on PJK.{' '}
          <a
            className="hclink"
            href="https://pjk.co.in/collaborate"
            target="_blank"
            rel="noopener noreferrer"
          >
            Go to PJK sign-in
          </a>
        </p>
      </div>
    </div>
  );
}

export function AccountShell({
  customer,
  children,
}: {
  customer: CustomerFragment;
  children: React.ReactNode;
}) {
  const saved = useGarland().works?.length ?? 0;
  const follows = useFollows()?.length ?? 0;
  const orders = customer.orders.nodes;
  const sections = [
    {to: '/account', label: 'Overview', end: true},
    {to: '/account/orders', label: 'Orders', count: orders.length},
    {
      to: '/account/certificates',
      label: 'Works you own',
      count: worksOwned(orders).length,
    },
    {to: '/account/garland', label: 'Your garland', count: saved},
    {to: '/account/following', label: 'Artists you follow', count: follows},
    {to: '/account/profile', label: 'Details and addresses'},
  ];
  return (
    <div className="ac-page">
      <div className="ac-top">
        <div className="ac-head">
          <Eyebrow>My account</Eyebrow>
          <h1 className="disp h2">
            {customer.firstName ? `Hello, ${customer.firstName}` : 'Hello'}
          </h1>
          <span className="ac-email">
            {customer.emailAddress?.emailAddress}
          </span>
        </div>
        <Form method="POST" action="/account/logout">
          <button type="submit" className="btn ghost">
            Sign out
          </button>
        </Form>
      </div>
      <div className="ac-body">
        <nav className="acnav" aria-label="My account">
          {sections.map(({to, label, end, count}) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({isActive}) => (isActive ? 'on' : undefined)}
              prefetch="intent"
            >
              <span>{label}</span>
              {count ? <span className="acnav-n">{count}</span> : null}
            </NavLink>
          ))}
        </nav>
        <div className="ac-main">{children}</div>
      </div>
    </div>
  );
}

export function AccountOverview({customer}: {customer: CustomerFragment}) {
  const saved = useGarland().works?.length ?? 0;
  const follows = useFollows()?.length ?? 0;
  const orders = customer.orders.nodes;
  const owned = worksOwned(orders).length;
  const words = ordersInWords(orders);
  const listed = customer.emailAddress?.marketingState === 'SUBSCRIBED';
  const tiles = [
    {
      to: '/account/orders',
      kicker: 'Orders',
      title: words.title,
      line: words.line,
    },
    {
      to: '/account/certificates',
      kicker: 'Works you own',
      title: `${owned} ${owned === 1 ? 'work' : 'works'}`,
      line: 'Each with a record you can verify',
    },
    {
      to: '/account/garland',
      kicker: 'Your garland',
      title: `${saved} saved ${saved === 1 ? 'work' : 'works'}`,
      line: 'On this device',
    },
    {
      to: '/account/following',
      kicker: 'Artists you follow',
      title: `${follows} ${follows === 1 ? 'artist' : 'artists'}`,
      line: 'On this device',
    },
  ];
  return (
    <>
      <div className="ac-list">
        <div>
          <span className="rk">Your list</span>
          <span className="disp">New works by email</span>
          <span>
            {listed
              ? 'You will hear when new works arrive, with the stories behind them.'
              : 'Hear when new works arrive, with the stories behind them.'}
          </span>
        </div>
        {listed ? (
          <span className="wcode">Subscribed</span>
        ) : (
          <EmailSwitch on={false} />
        )}
      </div>
      <div className="ac-tiles">
        {tiles.map((tile) => (
          <Link key={tile.to} className="actile" to={tile.to} prefetch="intent">
            <span className="rk">{tile.kicker}</span>
            <span className="disp">{tile.title}</span>
            <span>{tile.line}</span>
          </Link>
        ))}
      </div>
    </>
  );
}

/** Joins or leaves the mailing list, through the profile page's own action. */
export function EmailSwitch({on}: {on: boolean}) {
  return (
    <Form method="POST" action="/account/profile">
      <input type="hidden" name="intent" value={on ? 'mail-off' : 'mail-on'} />
      <button
        type="submit"
        className={on ? 'mtog on' : 'mtog'}
        aria-pressed={on}
        aria-label="Emails from Phulhaar"
      >
        {on ? 'On' : 'Turn on'}
      </button>
    </Form>
  );
}

/** One order and every work in it, each with a status of its own. */
export function OrderCard({
  order,
  linked = true,
}: {
  order: OrderItemFragment;
  linked?: boolean;
}) {
  const count = order.lineItems.nodes.length;
  return (
    <article className="ac-order">
      <header>
        <span>
          {linked ? (
            <Link to={`/account/orders/${btoa(order.id)}`}>
              <b>Order {order.name}</b>
            </Link>
          ) : (
            <b>Order {order.name}</b>
          )}{' '}
          · Placed {orderDate(order.processedAt)}
        </span>
        <span>
          {count} {count === 1 ? 'work' : 'works'} ·{' '}
          <Money as="span" data={order.totalPrice} withoutTrailingZeros />
        </span>
      </header>
      {order.lineItems.nodes.map((line) => {
        const status = workStatus(order, line.id);
        return (
          <div key={line.id} className="ac-line">
            <WorkPicture image={line.image} />
            <div>
              <span className="ser">{line.title}</span>
              {line.vendor ? <span>{line.vendor}</span> : null}
              <span className={`acbadge is-${status.tone}`}>
                {status.label}
              </span>
              {status.note ? <small>{status.note}</small> : null}
            </div>
            {status.track ? (
              <a
                className="cx"
                href={status.track}
                target="_blank"
                rel="noopener noreferrer"
              >
                Track it
                <span className="visually-hidden">: {line.title}</span>
              </a>
            ) : null}
          </div>
        );
      })}
      <footer>
        Each work travels on its own from the artist’s studio, so each has its
        own tracking.
      </footer>
    </article>
  );
}

export function WorkPicture({
  image,
}: {
  image?: {
    url: string;
    width?: number | null;
    height?: number | null;
  } | null;
}) {
  return (
    <span
      className="ac-pic"
      style={
        image?.width && image.height
          ? {aspectRatio: `${image.width} / ${image.height}`}
          : undefined
      }
    >
      {image ? <img src={sized(image.url, 240)} alt="" loading="lazy" /> : null}
    </span>
  );
}

/** The works in every order that was not cancelled, each with the SKU that opens its record. */
export function WorksOwned({orders}: {orders: OrderItemFragment[]}) {
  const works = worksOwned(orders);
  return (
    <>
      <h2 className="disp ac-h">Works you own</h2>
      {works.length ? (
        <>
          <p className="acnote">
            The SKU is printed on the certificate that came with the work, and
            it opens the work’s record on Verify a work. Pass the certificate on
            with the work if you ever sell it.
          </p>
          {works.map((line) => (
            <div key={line.id} className="ac-cert">
              <WorkPicture image={line.image} />
              <div>
                <span className="ser">{line.title}</span>
                <span>
                  {[line.vendor, `SKU ${line.sku}`].filter(Boolean).join(' · ')}
                </span>
              </div>
              <Link
                className="btn ghost"
                to={`/verify?sku=${encodeURIComponent(line.sku!)}`}
              >
                See its record
              </Link>
            </div>
          ))}
        </>
      ) : (
        <Nothing
          line="Works you buy are listed here, with the SKU that opens each one’s record."
          to="/collections/all"
          action="Browse the gallery"
        />
      )}
    </>
  );
}

/** An empty section says what will be there, and where to start. */
export function Nothing({
  line,
  to,
  action,
}: {
  line: string;
  to: string;
  action: string;
}) {
  return (
    <div className="ac-none">
      <p className="lede">{line}</p>
      <Link className="btn" to={to}>
        {action}
      </Link>
    </div>
  );
}
