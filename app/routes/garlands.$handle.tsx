import {Link, useLoaderData} from 'react-router';
import type {Route} from './+types/garlands.$handle';
import {ArtworkCard} from '~/components/ArtworkCard';
import {oneGarland} from '~/lib/garlands.server';

export const meta: Route.MetaFunction = ({data}) => {
  const garland = data?.garland;
  if (!garland) return [{title: 'Garland — Phulhaar Gallery'}];
  return [
    {title: `${garland.name} — Phulhaar Gallery`},
    {
      name: 'description',
      content:
        garland.intro ||
        `${garland.works.length} works chosen to hang together, strung by ${garland.strungBy}.`,
    },
  ];
};

/**
 * One garland (brief 4.9).
 *
 * A missing handle is a 404 rather than an empty page. These are linked to from outside -- a
 * guest curator will send people straight here -- and a garland that has been taken down should
 * say so plainly instead of rendering a heading with nothing under it.
 *
 * Works that have sold are shown rather than hidden, with the rest. The reason is in
 * garlands.server.ts: a garland is a piece of curation, and one that loses a work every time one
 * sells stops matching the sentence that introduces it.
 */
export async function loader({context, params}: Route.LoaderArgs) {
  const garland = await oneGarland(context.storefront, params.handle);

  if (!garland) {
    throw new Response('Not found', {status: 404});
  }

  return {garland};
}

export default function GarlandPage() {
  const {garland} = useLoaderData<typeof loader>();
  const sold = garland.works.filter((work) => !work.availableForSale).length;

  return (
    <div className="wrap">
      <header className="section trad-head">
        <p className="eyebrow">
          <Link to="/garlands">Garlands</Link>
          {garland.kicker ? ` · ${garland.kicker}` : ''}
        </p>
        <h1>{garland.name}</h1>
        {garland.intro ? <p className="lede">{garland.intro}</p> : null}

        <p className="garland-meta">
          {garland.works.length} {garland.works.length === 1 ? 'work' : 'works'}{' '}
          · strung by {garland.strungBy}
          {garland.guest?.line ? `, ${garland.guest.line}` : ''}
          {/* Said once here rather than repeated under every card. */}
          {sold > 0 ? ` · ${sold} already sold` : ''}
        </p>
      </header>

      <section className="section">
        <ul className="work-grid">
          {garland.works.map((work) => (
            <li key={work.id}>
              <ArtworkCard product={work} />
            </li>
          ))}
        </ul>
      </section>

      <section className="section prose">
        <p>
          <Link className="btn btn-quiet" to="/garlands">
            All garlands
          </Link>
        </p>
      </section>
    </div>
  );
}
