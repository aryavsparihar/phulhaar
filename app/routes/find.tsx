import {useLoaderData, useSearchParams} from 'react-router';
import type {Route} from './+types/find';
import {FindAWork, hangable, modeFrom} from '~/components/FindAWork';
import {catalogueEntries} from '~/lib/search-index.server';
import {pageMeta} from '~/lib/share-meta';

export const meta: Route.MetaFunction = ({matches}) =>
  pageMeta({
    title: 'Find a work — Phulhaar Gallery',
    description:
      'Remember a feeling, a moment or a colour? That is enough. Describe what you are after, fit a work to your wall, or browse.',
    path: '/find',
    matches,
  });

/** "Try on your wall" on a card names the work, so the wall opens with it already hung. */
export async function loader({context, request}: Route.LoaderArgs) {
  const handle = new URL(request.url).searchParams.get('work');
  if (!handle) return {work: null};
  const entries = await catalogueEntries(context.storefront).catch(() => []);
  const found = entries.find(({work}) => work.handle === handle);
  return {work: found ? hangable(found.work) : null};
}

/** The same three ways in that Home offers, on a page of their own that can be linked to. */
export default function Find() {
  const [params] = useSearchParams();
  const mode = modeFrom(params.get('mode'));
  const {work} = useLoaderData<typeof loader>();
  // A link to another way in, followed from this page, starts it again in that mode.
  return (
    <FindAWork
      key={`${mode}${work?.handle ?? ''}`}
      start={mode}
      work={work}
      as="h1"
    />
  );
}
