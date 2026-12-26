import {Link, useLoaderData} from 'react-router';
import type {Route} from './+types/blogs.$blogHandle.$articleHandle';
import {priceWords, sized} from '~/components/ArtworkCard';
import {ShareButton} from '~/components/ArtworkViewers';
import {Crumbs} from '~/components/Crumbs';
import {Arrow, Knot} from '~/components/Ornaments';
import {StoryGrid} from '~/components/StoryPieces';
import {artistOf} from '~/lib/catalogue';
import {curatedGarlands} from '~/lib/garlands.server';
import {parseEnv} from '~/lib/env.server';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import {catalogueEntries} from '~/lib/search-index.server';
import {pageMeta, shareText} from '~/lib/share-meta';
import {
  handlesIn,
  kickerFor,
  minutesLabel,
  rasaOf,
  readingMinutes,
} from '~/lib/stories';
import {journalStories} from '~/lib/stories.server';

export const meta: Route.MetaFunction = ({data, matches, location}) => {
  const article = data?.article;
  if (!article) return [{title: 'Story — Phulhaar Gallery'}];
  return pageMeta({
    title: `${article.title} — Phulhaar Gallery`,
    description: shareText(article.seo?.description || article.contentHtml),
    path: location.pathname,
    matches,
    // A story leads with its own picture; that is what a reader means to send.
    image: article.image?.url ?? null,
    imageAlt: article.image?.altText || article.title,
    type: 'article',
  });
};

/**
 * A story in the Journal.
 *
 * The works beside it are the ones the writer linked to in the text, so there is no second list
 * to keep. The same goes for a guest's garland: link to it, and the guest is introduced below.
 */
export async function loader({context, request, params}: Route.LoaderArgs) {
  const {storefront} = context;
  const {blogHandle, articleHandle} = params;

  const {blog} = await storefront.query(ARTICLE_QUERY, {
    variables: {blogHandle, articleHandle},
  });
  const article = blog?.articleByHandle;
  if (!blog || !article) throw new Response(null, {status: 404});

  redirectIfHandleIsLocalized(
    request,
    {handle: articleHandle, data: article},
    {handle: blogHandle, data: blog},
  );

  const named = handlesIn(article.contentHtml);
  const [entries, stories, garlands] = await Promise.all([
    named.works.length ? catalogueEntries(storefront).catch(() => []) : [],
    journalStories(storefront, 12),
    named.garlands.length ? curatedGarlands(storefront).catch(() => []) : [],
  ]);

  const rasa = rasaOf(article.tags);
  const garland = garlands.find(
    ({handle, guest}) => guest && named.garlands.includes(handle),
  );
  const origin = (
    parseEnv(context.env).PHULHAAR_SITE_URL ?? new URL(request.url).origin
  ).replace(/\/$/, '');

  return {
    article,
    url: `${origin}/blogs/${blog.handle}/${article.handle}`,
    rasa,
    kicker: kickerFor(article.tags),
    minutes: readingMinutes(article.contentHtml),
    works: named.works.flatMap(
      (handle) => entries.find(({work}) => work.handle === handle)?.work ?? [],
    ),
    curator: garland?.guest
      ? {...garland.guest, garland: garland.handle}
      : null,
    // Stories of the same mood first, then the newest.
    next: stories
      .filter(({handle}) => handle !== article.handle)
      .sort(
        (a, b) =>
          Number(rasaOf(b.tags)?.name === rasa?.name) -
          Number(rasaOf(a.tags)?.name === rasa?.name),
      )
      .slice(0, 3),
  };
}

const longDate = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Kolkata',
});

export default function Article() {
  const {article, url, rasa, kicker, minutes, works, curator, next} =
    useLoaderData<typeof loader>();
  const {title, image, contentHtml, author} = article;

  return (
    <>
      <article>
        <Crumbs
          plain
          here={title}
          trail={[{label: 'Journal', to: '/journal'}]}
        />
        <header className="wrap story-head">
          {rasa || kicker ? (
            <p className="story-filed">
              {rasa ? (
                <Link
                  className="rasa"
                  to={`/journal?rasa=${rasa.name.toLowerCase()}`}
                >
                  {rasa.name} <i>{rasa.gloss}</i>
                </Link>
              ) : null}
              {kicker ? <span className="rk">{kicker}</span> : null}
            </p>
          ) : null}
          <h1 className="disp">{title}</h1>
          {article.excerpt ? <p className="lede">{article.excerpt}</p> : null}
          <div className="story-by">
            {author?.name ? <b>{author.name}</b> : null}
            <time dateTime={article.publishedAt}>
              {longDate.format(new Date(article.publishedAt))}
            </time>
            {minutes ? <span>{minutesLabel(minutes)}</span> : null}
            <ShareButton title={title} url={url} />
          </div>
        </header>

        {image ? (
          <figure className="wide story-lead">
            <img
              src={sized(image.url, 2000)}
              alt={image.altText ?? ''}
              width={image.width ?? undefined}
              height={image.height ?? undefined}
            />
            {image.altText ? <figcaption>{image.altText}</figcaption> : null}
          </figure>
        ) : null}

        <div className="wrap story">
          <div className="story-text">
            <div className="athread" aria-hidden="true">
              <Knot className="aknot" />
              <Knot className="aknot" />
              <Knot className="aknot" />
            </div>
            <div
              className="atext"
              // Written by the gallery in Shopify's own editor.
              dangerouslySetInnerHTML={{__html: contentHtml}}
            />
          </div>
          {works.length ? (
            <aside className="story-works" aria-label="Works in this story">
              <h2 className="rk">Works in this story</h2>
              {works.map((work) => (
                <Link
                  key={work.id}
                  className="mcard"
                  to={`/products/${work.handle}`}
                  prefetch="intent"
                >
                  {work.featuredImage ? (
                    <img
                      className="mimg"
                      src={sized(work.featuredImage.url, 640)}
                      alt=""
                      width={work.featuredImage.width ?? undefined}
                      height={work.featuredImage.height ?? undefined}
                      loading="lazy"
                    />
                  ) : null}
                  <span className="mtitle ser">{work.title}</span>
                  <span className="sread-time">
                    {[artistOf(work).name, priceWords(work)]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </Link>
              ))}
              <Link className="more" to="/collections/all">
                See the whole gallery <Arrow />
              </Link>
            </aside>
          ) : null}
        </div>
      </article>

      {curator ? (
        <section>
          <div className="wrap sec curator">
            {curator.photo ? (
              <span
                className="guest-face"
                aria-hidden="true"
                style={{backgroundImage: `url("${sized(curator.photo, 300)}")`}}
              />
            ) : null}
            <div>
              <span className="rk">Guest curator</span>
              <h2 className="disp">{curator.name}</h2>
              {curator.line ? <p>{curator.line}</p> : null}
            </div>
            <Link className="btn" to={`/garlands/${curator.garland}`}>
              See their garland
            </Link>
          </div>
        </section>
      ) : null}

      {next.length ? (
        <section>
          <div className="wrap sec stack">
            <h2 className="disp h3">Read next</h2>
            <StoryGrid stories={next} />
          </div>
        </section>
      ) : null}
    </>
  );
}

// NOTE: https://shopify.dev/docs/api/storefront/latest/objects/blog#field-blog-articlebyhandle
const ARTICLE_QUERY = `#graphql
  query Article(
    $articleHandle: String!
    $blogHandle: String!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(language: $language, country: $country) {
    blog(handle: $blogHandle) {
      handle
      articleByHandle(handle: $articleHandle) {
        handle
        title
        excerpt
        tags
        contentHtml
        publishedAt
        author: authorV2 {
          name
        }
        image {
          id
          altText
          url
          width
          height
        }
        seo {
          description
          title
        }
      }
    }
  }
` as const;
