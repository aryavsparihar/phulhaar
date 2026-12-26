import {useLoaderData, useRouteLoaderData, useSearchParams} from 'react-router';
import type {Route} from './+types/commissions';
import {CommissionCard} from '~/components/CommissionCard';
import {Crumbs} from '~/components/Crumbs';
import {artistFaces} from '~/lib/artists.server';
import {pageMeta} from '~/lib/share-meta';
import type {RootLoader} from '~/root';

export const meta: Route.MetaFunction = ({matches}) =>
  pageMeta({
    title: 'Ask for a commission — Phulhaar Gallery',
    description:
      'Cannot find it on these walls? Tell us what you have in mind and we will ask our artists.',
    path: '/commissions',
    matches,
  });

/**
 * Commissions (brief 5): the same card that opens over any page, as a page of its own, so the
 * footer, a shared link and a new tab all reach it.
 *
 * Three things the brief is firm about are absences: there is nothing to pay to ask, no promise
 * about how soon we reply, and no deposit. None of those is decided, so none is implied.
 */
export async function loader({context}: Route.LoaderArgs) {
  const artists = await artistFaces(context.storefront);
  return {artists: artists.sort((a, b) => a.name.localeCompare(b.name))};
}

export default function Commissions() {
  const {artists} = useLoaderData<typeof loader>();
  const [params] = useSearchParams();
  const email =
    useRouteLoaderData<RootLoader>('root')?.enquiryEmail ?? 'hello@pjk.co.in';
  return (
    <>
      <Crumbs here="Commissions" />
      <section className="commission-page">
        <CommissionCard
          artists={artists}
          startArtist={params.get('artist') ?? ''}
          startWork={params.get('work') ?? ''}
          as="h1"
        />
        <noscript>
          <p className="wrap acnote">
            This form needs JavaScript. You can write to us instead at{' '}
            <a href={`mailto:${email}`}>{email}</a>.
          </p>
        </noscript>
      </section>
    </>
  );
}
