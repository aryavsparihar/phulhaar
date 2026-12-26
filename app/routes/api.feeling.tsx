import type {Route} from './+types/api.feeling';
import {REFINES} from '~/lib/feeling-search';
import {searchByFeeling} from '~/lib/search-index.server';

/** "Describe it" on Find a work: the three works closest to the words, and why each one is. */
export async function loader({request, context}: Route.LoaderArgs) {
  const {searchParams} = new URL(request.url);
  const q = searchParams.get('q')?.trim().slice(0, 120) ?? '';
  const asked = searchParams.getAll('refine');
  const refine = REFINES.filter((name) => asked.includes(name));
  if (!q) return {q, refine, works: [], close: false};
  const {works, close} = await searchByFeeling(context.storefront, q, refine);
  return {q, refine, works: works.slice(0, 3), close};
}
