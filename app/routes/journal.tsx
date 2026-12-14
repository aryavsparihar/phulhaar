import {redirect} from 'react-router';
import type {Route} from './+types/journal';

/**
 * The Journal is the Shopify blog, which already lives at /blogs/:handle (brief 4.8: the stories,
 * the guest curators and the nine moods all come from the blog).
 *
 * Rather than build a second page over the same data, /journal is the name the site uses and
 * /blogs/news is where it lands. A permanent redirect, because the name in the garland is the one
 * that should be shared and indexed.
 */
export function loader(_args: Route.LoaderArgs) {
  return redirect('/blogs/news', 301);
}
