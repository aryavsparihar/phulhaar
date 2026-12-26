import {Link, redirect, useLoaderData} from 'react-router';
import type {Route} from './+types/blogs.$blogHandle._index';
import {getPaginationVariables} from '@shopify/hydrogen';
import type {ArticleItemFragment} from 'storefrontapi.generated';
import {sized} from '~/components/ArtworkCard';
import {Crumbs} from '~/components/Crumbs';
import {Eyebrow} from '~/components/Ornaments';
import {PaginatedResourceSection} from '~/components/PaginatedResourceSection';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';

export const meta: Route.MetaFunction = ({data}) => {
  return [{title: `${data?.blog.title ?? 'The Journal'} — Phulhaar Gallery`}];
};

export async function loader({context, request, params}: Route.LoaderArgs) {
  // The gallery's own blog is the Journal, and the Journal has a page of its own. One address for
  // a list of stories rather than two: /journal is the name in the garland, so that is the one
  // that gets shared and indexed, and this is the plain list it used to land on.
  if (params.blogHandle === 'news') {
    throw redirect('/journal', 301);
  }

  const {blog} = await context.storefront.query(BLOGS_QUERY, {
    variables: {
      blogHandle: params.blogHandle,
      ...getPaginationVariables(request, {pageBy: 12}),
    },
  });

  if (!blog?.articles) {
    throw new Response('Not found', {status: 404});
  }

  redirectIfHandleIsLocalized(request, {handle: params.blogHandle, data: blog});

  return {blog};
}

/** Any blog but the Journal's own: its stories, plainly. */
export default function Blog() {
  const {blog} = useLoaderData<typeof loader>();
  return (
    <>
      <Crumbs trail={[{label: 'Journal', to: '/journal'}]} here={blog.title} />
      <section>
        <div className="wrap sec">
          <div className="shead">
            <div className="shead-words">
              <Eyebrow>The Journal</Eyebrow>
              <h1 className="disp h2">{blog.title}</h1>
            </div>
          </div>
          <PaginatedResourceSection<ArticleItemFragment>
            connection={blog.articles}
            resourcesClassName="sgrid"
          >
            {({node: article}) => (
              <Link
                key={article.id}
                className="scard card"
                to={`/blogs/${article.blog.handle}/${article.handle}`}
                prefetch="intent"
              >
                {article.image ? (
                  <img
                    className="spic"
                    src={sized(article.image.url, 700)}
                    alt={article.image.altText ?? ''}
                    loading="lazy"
                  />
                ) : (
                  <span className="spic" />
                )}
                <span className="stitle2 disp">{article.title}</span>
              </Link>
            )}
          </PaginatedResourceSection>
        </div>
      </section>
    </>
  );
}

// NOTE: https://shopify.dev/docs/api/storefront/latest/objects/blog
const BLOGS_QUERY = `#graphql
  query Blog(
    $language: LanguageCode
    $blogHandle: String!
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
  ) @inContext(language: $language) {
    blog(handle: $blogHandle) {
      title
      handle
      seo {
        title
        description
      }
      articles(
        first: $first,
        last: $last,
        before: $startCursor,
        after: $endCursor
      ) {
        nodes {
          ...ArticleItem
        }
        pageInfo {
          hasPreviousPage
          hasNextPage
          hasNextPage
          endCursor
          startCursor
        }

      }
    }
  }
  fragment ArticleItem on Article {
    author: authorV2 {
      name
    }
    contentHtml
    handle
    id
    image {
      id
      altText
      url
      width
      height
    }
    publishedAt
    title
    blog {
      handle
    }
  }
` as const;
