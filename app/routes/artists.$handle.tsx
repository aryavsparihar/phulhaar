import {useLoaderData, useRouteLoaderData} from 'react-router';
import type {Route} from './+types/artists.$handle';
import {ArtworkGrid, sized} from '~/components/ArtworkCard';
import {Face, placeOf} from '~/components/ArtistThread';
import {Crumbs} from '~/components/Crumbs';
import {Eyebrow} from '~/components/Ornaments';
import {openingOf} from '~/lib/artists';
import {
  ARTWORK_CARD_FRAGMENT,
  belongsTo,
  type ArtworkCardData,
} from '~/lib/catalogue';
import {parseEnv} from '~/lib/env.server';
import type {RootLoader} from '~/root';
import {
  artistEnquiryMailto,
  artistJsonLd,
  jsonForScript,
} from '~/lib/artwork-page';
import {pageMeta, shareText} from '~/lib/share-meta';
import {FollowArtist} from '~/components/FollowArtist';

export const meta: Route.MetaFunction = ({data, matches, location}) => {
  if (!data) return [{title: 'Artist — Phulhaar Gallery'}];
  return [
    ...pageMeta({
      title: `${data.artist.name} — Phulhaar Gallery`,
      description:
        shareText(data.artist.biography) ||
        `${data.artist.name} on Phulhaar Gallery: original work, sent by the artist who made it.`,
      path: location.pathname,
      matches,
      // The artist's own portrait, so a shared profile arrives as a face and not as a card.
      image: data.artist.portrait?.url ?? null,
      imageAlt: data.artist.portrait?.altText || data.artist.name,
      type: 'article',
    }),
    {tagName: 'link', rel: 'canonical', href: data.url},
  ];
};

export async function loader({context, params, request}: Route.LoaderArgs) {
  const handle = params.handle ?? '';
  const {metaobject} = await context.storefront
    .query(ARTIST_QUERY, {
      variables: {handle: {type: 'phulhaar_artist', handle}},
    })
    .catch(() => ({metaobject: null}));

  if (!metaobject) throw new Response(null, {status: 404});

  const name = metaobject.displayName?.value ?? handle;
  const tradition = metaobject.traditions?.references?.nodes[0];

  // Works are linked to the artist by the `phulhaar.artist` metafield; Shopify's product search
  // cannot filter on a metaobject reference, so match on vendor (set to the artist's name when a
  // work is loaded) and then keep only the works that really point at this artist.
  const {products} = await context.storefront.query(ARTIST_WORKS_QUERY, {
    variables: {query: `vendor:"${name.replace(/"/g, '')}"`},
  });
  const artistId = metaobject.artistId?.value ?? null;
  const works = (products.nodes as ArtworkCardData[]).filter((work) => {
    const reference = work.artist?.reference;
    if (reference && 'handle' in reference && reference.handle) {
      return reference.handle === handle;
    }
    return belongsTo(work, {artistId, name});
  });

  const origin = (
    parseEnv(context.env).PHULHAAR_SITE_URL ?? new URL(request.url).origin
  ).replace(/\/$/, '');

  return {
    url: `${origin}/artists/${handle}`,
    artist: {
      handle,
      name,
      biography: metaobject.biography?.value ?? null,
      statement: metaobject.statement?.value ?? null,
      city: metaobject.city?.value ?? null,
      state:
        metaobject.state?.reference && 'field' in metaobject.state.reference
          ? (metaobject.state.reference.field?.value ?? null)
          : null,
      verified: metaobject.verified?.value === 'true',
      tradition:
        tradition && 'field' in tradition
          ? (tradition.field?.value ?? null)
          : null,
      exhibitions: (metaobject.exhibitions?.value ?? '')
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      studio: (metaobject.studio?.references?.nodes ?? []).flatMap((node) =>
        'image' in node && node.image
          ? [{url: node.image.url, alt: node.image.altText ?? ''}]
          : [],
      ),
      portrait:
        metaobject.portrait?.reference &&
        'image' in metaobject.portrait.reference
          ? metaobject.portrait.reference.image
          : null,
    },
    works,
  };
}

export default function Artist() {
  const {artist, works, url} = useLoaderData<typeof loader>();
  const root = useRouteLoaderData<RootLoader>('root');
  const email = root?.enquiryEmail ?? 'hello@pjk.co.in';
  const available = works.filter((work) => work.availableForSale).length;
  const letter = artistEnquiryMailto(email, {name: artist.name, url});
  const place = placeOf(artist);
  const quote = openingOf(artist.statement);

  return (
    <>
      <Crumbs here={artist.name} trail={[{label: 'Artists', to: '/artists'}]} />
      <section>
        <div className="wrap sec artist-top">
          <span className="artist-face">
            <Face
              artist={{
                name: artist.name,
                portrait: artist.portrait?.url ?? null,
              }}
              width={640}
            />
          </span>
          <div className="artist-words">
            <Eyebrow>{artist.tradition ?? 'The artist'}</Eyebrow>
            <h1 className="disp h1">{artist.name}</h1>
            <p className="sfeature-facts">
              {place ? <span>{place}</span> : null}
              <span>
                {works.length
                  ? `${works.length} ${works.length === 1 ? 'work' : 'works'} in the gallery · ${available} available`
                  : 'No works in the gallery yet'}
              </span>
              {artist.verified ? (
                <span className="artist-ok">Verified by PAT and J.K. Co.</span>
              ) : null}
            </p>
            {quote ? <p className="ser artist-line">“{quote}”</p> : null}
            <div className="actions">
              <a className="btn" href={letter}>
                Enquire about {artist.name}&rsquo;s work
              </a>
              <FollowArtist handle={artist.handle} name={artist.name} />
            </div>
          </div>
        </div>
      </section>

      {artist.biography ||
      artist.exhibitions.length ||
      artist.studio.length ||
      (artist.statement && !quote?.includes(artist.statement.trim())) ? (
        <section>
          <div className="wrap sec artist-about">
            <div className="atext">
              <Eyebrow>The studio</Eyebrow>
              {artist.statement && !quote?.includes(artist.statement.trim()) ? (
                <p className="lede">{artist.statement}</p>
              ) : null}
              {artist.biography?.split(/\n{2,}/).map((para) => (
                <p key={para}>{para}</p>
              ))}
              {artist.exhibitions.length ? (
                <>
                  <h2>Exhibitions and awards</h2>
                  <ul className="shows">
                    {artist.exhibitions.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </>
              ) : null}
            </div>
            {artist.studio.length ? (
              <div className="studio-pics">
                {artist.studio.map((photo) => (
                  <img
                    key={photo.url}
                    src={sized(photo.url, 900)}
                    alt={photo.alt || `Where ${artist.name} works`}
                    loading="lazy"
                  />
                ))}
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      <section id="works">
        <div className="wide sec stack">
          <h2 className="disp h2">Works by {artist.name}</h2>
          {works.length ? (
            <ArtworkGrid
              products={works}
              className={works.length > 5 ? 'mas' : 'mrow'}
            />
          ) : (
            <p className="lede">
              {artist.name}&rsquo;s first works are on their way.{' '}
              <a href={letter}>Write to the gallery</a> to hear when they
              arrive, or to ask about a commission.
            </p>
          )}
        </div>
      </section>
      <script
        type="application/ld+json"
        // Escaped for a script element by jsonForScript; the data is the store's own.
        dangerouslySetInnerHTML={{
          __html: jsonForScript(
            artistJsonLd({
              name: artist.name,
              url,
              image: artist.portrait?.url ?? null,
              description: artist.statement || artist.biography,
              city: artist.city,
              state: artist.state,
            }),
          ),
        }}
      />
    </>
  );
}

const ARTIST_QUERY = `#graphql
  query Artist(
    $country: CountryCode
    $language: LanguageCode
    $handle: MetaobjectHandleInput!
  ) @inContext(country: $country, language: $language) {
    metaobject(handle: $handle) {
      handle
      displayName: field(key: "display_name") { value }
      artistId: field(key: "artist_id") { value }
      biography: field(key: "biography") { value }
      statement: field(key: "statement") { value }
      city: field(key: "city") { value }
      verified: field(key: "pjk_verified") { value }
      state: field(key: "state") {
        reference { ... on Metaobject { field(key: "name") { value } } }
      }
      portrait: field(key: "portrait") {
        reference { ... on MediaImage { image { url altText width height } } }
      }
      exhibitions: field(key: "exhibitions") { value }
      traditions: field(key: "traditions") {
        references(first: 1) {
          nodes { ... on Metaobject { field(key: "name") { value } } }
        }
      }
      studio: field(key: "studio_photos") {
        references(first: 4) {
          nodes { ... on MediaImage { image { url altText } } }
        }
      }
    }
  }
` as const;

const ARTIST_WORKS_QUERY = `#graphql
  query ArtistWorks($country: CountryCode, $language: LanguageCode, $query: String)
  @inContext(country: $country, language: $language) {
    products(first: 50, query: $query, sortKey: CREATED_AT, reverse: true) {
      nodes { ...ArtworkCard }
    }
  }
  ${ARTWORK_CARD_FRAGMENT}
` as const;
