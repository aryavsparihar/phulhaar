import {Link, useLoaderData} from 'react-router';
import type {Route} from './+types/journal';
import {SectionHead} from '~/components/SectionHead';
import {RASAS} from '~/lib/navigation';
import {pageMeta} from '~/lib/share-meta';

/**
 * The Journal: the gallery's stories, filed by rasa (brief 4.8).
 *
 * The stories themselves are the Shopify blog `news`, so the gallery writes them where it already
 * writes everything else. This page is the frame the previews show, and it lives at /journal
 * because that is the name in the garland and the name in the breadcrumb; /blogs/news redirects
 * here rather than the other way round, so there is one address for a story list rather than two.
 *
 * Filing is by tag. A story tagged `Shringara` appears under Shringara, and a story tagged
 * `Materials` shows "Materials" as its kicker. One tag list doing both jobs is deliberate: the
 * gallery types tags into Shopify already, and a second taxonomy would be a second thing to keep
 * straight for no gain.
 */

export const meta: Route.MetaFunction = ({matches}) =>
  pageMeta({
    title: 'The Journal — Phulhaar Gallery',
    description:
      'Stories from the studios: how the work is made, what to look for, and the people who make it.',
    path: '/journal',
    matches,
  });

/** Tags that are rasas, lower-cased, so a tag can be matched whatever case it was typed in. */
const RASA_SLUGS = new Set(RASAS.map((rasa) => rasa.name.toLowerCase()));

/**
 * The kicker over a story: its first tag that is not a rasa.
 *
 * The rasa is how the story is *filed* and already has its own chips, so repeating it over the
 * title would say the same thing twice. "Materials", "Studio visit", "Close look" is what the
 * preview shows there, and those are ordinary tags.
 */
export function kickerFor(tags: string[]): string | null {
  const found = tags.find((tag) => !RASA_SLUGS.has(tag.trim().toLowerCase()));
  return found?.trim() || null;
}

/** Roughly how long a story takes to read, at 220 words a minute, floored at one. */
export function readingMinutes(html: string | null | undefined): number | null {
  if (!html) return null;
  const words = html
    .replace(/<[^>]*>/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  if (!words) return null;
  return Math.max(1, Math.round(words / 220));
}

export async function loader({context, request}: Route.LoaderArgs) {
  const url = new URL(request.url);
  const rasa = (url.searchParams.get('rasa') ?? '').trim().toLowerCase();

  // A store with no blog yet answers with nothing rather than an error: the page then says so.
  const articles = await context.storefront
    .query(JOURNAL_QUERY, {
      variables: {first: 30},
      cache: context.storefront.CacheShort(),
    })
    .then(({blog}) => blog?.articles.nodes ?? [])
    .catch(() => []);

  const stories = articles.map((article) => ({
    handle: article.handle,
    title: article.title,
    excerpt: article.excerpt ?? null,
    publishedAt: article.publishedAt,
    tags: article.tags ?? [],
    author: article.authorV2?.name ?? null,
    minutes: readingMinutes(article.contentHtml),
    image: article.image
      ? {url: article.image.url, alt: article.image.altText ?? ''}
      : null,
  }));

  const shown = rasa
    ? stories.filter((story) =>
        story.tags.some((tag) => tag.trim().toLowerCase() === rasa),
      )
    : stories;

  return {rasa, stories: shown, total: stories.length};
}

export default function Journal() {
  const {rasa, stories, total} = useLoaderData<typeof loader>();

  // The feature and the three short reads only lead the page when nothing is being filtered:
  // under a rasa, the point is the list, and promoting one of five would just be noise.
  const filtering = Boolean(rasa);
  const feature = filtering ? null : (stories[0] ?? null);
  const shortReads = filtering ? [] : stories.slice(1, 4);
  const more = filtering ? stories : stories.slice(4);

  return (
    <div className="wrap journal-page">
      <header className="page-head">
        <p className="eyebrow">The journal</p>
        <h1>Stories from the studios</h1>
        <p className="lede">
          How the work is made, what to look for in it, and the people who make
          it. Each story is filed under one of the nine rasas.
        </p>
      </header>

      {total === 0 ? (
        <p className="empty">
          The first stories are being written. The nine rasas below are how they
          will be filed when they arrive.
        </p>
      ) : null}

      {feature ? (
        <section className="section journal-top">
          <Link
            className="journal-feature-card"
            to={`/blogs/news/${feature.handle}`}
            prefetch="intent"
          >
            {feature.image ? (
              <img
                src={feature.image.url}
                alt={feature.image.alt}
                width="1040"
                height="700"
              />
            ) : null}
            <span className="journal-badge">Feature</span>
            <span className="journal-feature-words">
              <span className="eyebrow">
                {[kickerFor(feature.tags), minutesLabel(feature.minutes)]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
              <span className="journal-feature-title">{feature.title}</span>
              {feature.author ? (
                <span className="muted">{feature.author}</span>
              ) : null}
            </span>
          </Link>

          {shortReads.length ? (
            <div className="journal-shorts">
              <p className="eyebrow">Short reads</p>
              <ol>
                {shortReads.map((story, index) => (
                  <li key={story.handle}>
                    <span className="journal-number" aria-hidden="true">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span>
                      {kickerFor(story.tags) ? (
                        <span className="eyebrow">{kickerFor(story.tags)}</span>
                      ) : null}
                      <Link
                        to={`/blogs/news/${story.handle}`}
                        prefetch="intent"
                      >
                        {story.title}
                      </Link>
                      {minutesLabel(story.minutes) ? (
                        <span className="muted">
                          {minutesLabel(story.minutes)}
                        </span>
                      ) : null}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          ) : null}
        </section>
      ) : null}

      <section className="section">
        <SectionHead
          page="Journal"
          section="More stories"
          heading={filtering ? 'Stories by feeling' : 'More stories'}
        >
          <ul className="rasa-chips" aria-label="Filter stories by rasa">
            <li>
              <Link className={`chip${rasa ? '' : ' is-on'}`} to="/journal">
                All stories
              </Link>
            </li>
            {RASAS.map((entry) => {
              const slug = entry.name.toLowerCase();
              return (
                <li key={entry.name}>
                  <Link
                    className={`chip${rasa === slug ? ' is-on' : ''}`}
                    to={`/journal?rasa=${slug}`}
                    aria-current={rasa === slug ? 'true' : undefined}
                  >
                    {entry.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </SectionHead>

        {more.length ? (
          <ul className="journal-grid">
            {more.map((story) => (
              <li key={story.handle}>
                <Link to={`/blogs/news/${story.handle}`} prefetch="intent">
                  {story.image ? (
                    <img
                      src={story.image.url}
                      alt={story.image.alt}
                      loading="lazy"
                      width="420"
                      height="300"
                    />
                  ) : (
                    <span className="journal-noimage" aria-hidden="true" />
                  )}
                  {kickerFor(story.tags) ? (
                    <span className="eyebrow">{kickerFor(story.tags)}</span>
                  ) : null}
                  <span className="journal-grid-title">{story.title}</span>
                  <span className="muted">
                    {[story.author, minutesLabel(story.minutes)]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : total > 0 ? (
          <p className="empty">
            No stories under that rasa yet.{' '}
            <Link to="/journal">All stories</Link>.
          </p>
        ) : null}
      </section>

      <section className="section guides-band">
        <div className="feature">
          <div>
            <p className="eyebrow">Guides</p>
            <h2>Buying original art for the first time?</h2>
            <p className="lede">
              Plain guides to certificates, hanging a work and looking after it
              at home.
            </p>
          </div>
          <p>
            <Link className="btn" to="/guides">
              Read the guides
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}

function minutesLabel(minutes: number | null): string | null {
  return minutes ? `${minutes} min read` : null;
}

const JOURNAL_QUERY = `#graphql
  query Journal(
    $country: CountryCode
    $language: LanguageCode
    $first: Int!
  ) @inContext(country: $country, language: $language) {
    blog(handle: "news") {
      articles(first: $first, sortKey: PUBLISHED_AT, reverse: true) {
        nodes {
          handle
          title
          excerpt
          publishedAt
          tags
          contentHtml
          authorV2 { name }
          image { url altText width height }
        }
      }
    }
  }
` as const;
