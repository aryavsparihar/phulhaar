import {Link, useLoaderData} from 'react-router';
import type {Route} from './+types/journal';
import {Band} from '~/components/Band';
import {CloseLook} from '~/components/CloseLook';
import {Crumbs} from '~/components/Crumbs';
import {Arrow} from '~/components/Ornaments';
import {SectionHead} from '~/components/SectionHead';
import {
  ShortReads,
  StoryGrid,
  StoryPicture,
  storyUrl,
} from '~/components/StoryPieces';
import {RASAS} from '~/lib/navigation';
import {pageMeta} from '~/lib/share-meta';
import {kickerFor, minutesLabel, rasaOf} from '~/lib/stories';
import {closeLook, journalStories} from '~/lib/stories.server';

/**
 * The Journal: the gallery's stories, filed by rasa (brief 4.8).
 *
 * It lives at /journal because that is the name in the garland and the name in the breadcrumb;
 * /blogs/news redirects here rather than the other way round, so there is one address for a story
 * list rather than two.
 */

export const meta: Route.MetaFunction = ({matches}) =>
  pageMeta({
    title: 'The Journal — Phulhaar Gallery',
    description:
      'Stories from the studios: how the work is made, what to look for, and the people who make it.',
    path: '/journal',
    matches,
  });

/** Stories in the list before "Older stories" brings the rest. */
const SHOWN = 6;

export async function loader({context, request}: Route.LoaderArgs) {
  const params = new URL(request.url).searchParams;
  const asked = (params.get('rasa') ?? '').trim().toLowerCase();
  const rasa = RASAS.find(({name}) => name.toLowerCase() === asked) ?? null;
  const [stories, look] = await Promise.all([
    journalStories(context.storefront),
    rasa ? null : closeLook(context.storefront),
  ]);

  // Under a mood the point is the list, so nothing is promoted out of it.
  const [feature = null, ...rest] = rasa ? [] : stories;
  const listed = rasa
    ? stories.filter((story) => rasaOf(story.tags)?.name === rasa.name)
    : rest.slice(3);
  const all = params.get('older') === '1';

  return {
    rasa: rasa?.name ?? null,
    look,
    feature,
    shorts: rest.slice(0, 3),
    more: all ? listed : listed.slice(0, SHOWN),
    older: !all && listed.length > SHOWN,
    total: stories.length,
  };
}

export default function Journal() {
  const {rasa, look, feature, shorts, more, older, total} =
    useLoaderData<typeof loader>();

  return (
    <>
      <Crumbs here="Journal" />
      <Band className="" page="Journal" section="The journal">
        <div className="wrap sec">
          <SectionHead
            as="h1"
            page="Journal"
            section="The journal"
            eyebrow="The journal"
            heading="Stories from the studios"
          >
            {feature ? (
              <a className="more" href="#more-stories">
                More stories <Arrow />
              </a>
            ) : null}
          </SectionHead>
          {feature ? (
            <div className="jtop">
              <Link
                className="card jfeature"
                to={storyUrl(feature)}
                prefetch="intent"
              >
                <StoryPicture story={feature} width={1400} className="jpic" />
                <span className="jbadge">Feature</span>
                <span className="ovl">
                  <span className="eyebrow">
                    {[kickerFor(feature.tags), minutesLabel(feature.minutes)]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                  <span className="disp">{feature.title}</span>
                  {feature.author ? <span>{feature.author}</span> : null}
                </span>
              </Link>
              <ShortReads stories={shorts} by="kind" />
            </div>
          ) : total === 0 ? (
            <p className="lede">
              The first stories are being written. The nine moods below are how
              they will be filed.
            </p>
          ) : null}
        </div>
      </Band>

      {look ? (
        <Band className="" page="Journal" section="One work, five minutes">
          <CloseLook look={look} />
        </Band>
      ) : null}

      <Band
        className=""
        page="Journal"
        section="More stories"
        id="more-stories"
      >
        <div className="wrap sec stack">
          <SectionHead
            page="Journal"
            section="More stories"
            heading="More stories"
          >
            <nav className="chips" aria-label="Stories by mood">
              <Link
                className={rasa ? 'chip' : 'chip on'}
                to="/journal#more-stories"
                aria-current={rasa ? undefined : 'true'}
              >
                All stories
              </Link>
              {RASAS.map(({name, gloss}) => (
                <Link
                  key={name}
                  className={rasa === name ? 'chip on' : 'chip'}
                  to={`/journal?rasa=${name.toLowerCase()}`}
                  title={gloss}
                  aria-current={rasa === name ? 'true' : undefined}
                  preventScrollReset
                >
                  {name}
                </Link>
              ))}
            </nav>
          </SectionHead>
          {more.length ? (
            <StoryGrid stories={more} />
          ) : (
            <p className="lede">
              {rasa ? (
                <>
                  No stories under {rasa} yet.{' '}
                  <Link to="/journal">See all stories</Link>.
                </>
              ) : total ? (
                'Newer stories will push these ones down here.'
              ) : (
                'Stories will be listed here as they are published.'
              )}
            </p>
          )}
          {older ? (
            <p className="centred">
              <Link
                className="btn ghost"
                to={`/journal?${rasa ? `rasa=${rasa.toLowerCase()}&` : ''}older=1`}
                preventScrollReset
              >
                Older stories
              </Link>
            </p>
          ) : null}
        </div>
      </Band>

      <Band className="" page="Journal" section="Guides">
        <div className="wrap gline">
          <SectionHead
            small
            page="Journal"
            section="Guides"
            eyebrow="Guides"
            heading="Buying original art for the first time?"
            intro="Plain guides to certificates, hanging a work and looking after it at home."
          >
            <Link className="btn" to="/guides">
              Read the guides
            </Link>
          </SectionHead>
        </div>
      </Band>
    </>
  );
}
