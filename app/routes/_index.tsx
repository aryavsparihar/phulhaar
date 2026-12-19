import {Fragment} from 'react';
import {Form, Link, useLoaderData} from 'react-router';
import type {Route} from './+types/_index';
import {ArtworkGrid} from '~/components/ArtworkCard';
import {WelcomePopup} from '~/components/WelcomePopup';
import {BannerSlides} from '~/components/Banner';
import {SectionHead} from '~/components/SectionHead';
import {homeBanner} from '~/lib/banner.server';
import {pageOrder, siteWelcome, studioNotes} from '~/lib/lists.server';
import {
  ARTWORK_CARD_FRAGMENT,
  isArtwork,
  type ArtworkCardData,
} from '~/lib/catalogue';
import {popularTags} from '~/lib/search-index.server';
import {curatedGarlands} from '~/lib/garlands.server';
import {currentSeasonIndex} from '~/lib/seasons';
import {RASAS, SEASONS} from '~/lib/navigation';
import {pageMeta} from '~/lib/share-meta';
import {Band} from '~/components/Band';
import {inPageOrder, type PageOrder} from '~/lib/page-order';

export const meta: Route.MetaFunction = ({matches}) =>
  pageMeta({
    title: 'Phulhaar Gallery — original work by Indian artists',
    description:
      'An online gallery of original work by Indian artists. Every work is one of a kind, sent by the artist who made it.',
    path: '/',
    matches,
  });

export async function loader({context}: Route.LoaderArgs) {
  const {storefront} = context;
  const [latest, featured, slides, welcome, notes, garlands, people, stories] =
    await Promise.all([
      storefront.query(HOME_QUERY, {
        variables: {first: 8, sortKey: 'CREATED_AT', reverse: true},
        cache: storefront.CacheShort(),
      }),
      storefront.query(HOME_QUERY, {
        variables: {first: 4, sortKey: 'BEST_SELLING', reverse: false},
        cache: storefront.CacheShort(),
      }),
      homeBanner(storefront),
      siteWelcome(storefront),
      studioNotes(storefront),
      // Each of these three bands is a frame the admin fills. A store without the schema, or
      // without anything in it yet, answers with nothing rather than throwing: the band then
      // shows its own empty line instead of taking the page down with it.
      curatedGarlands(storefront).catch(() => []),
      storefront
        .query(HOME_ARTISTS_QUERY, {cache: storefront.CacheShort()})
        .then(({metaobjects}) => metaobjects.nodes)
        .catch(() => []),
      storefront
        .query(HOME_STORIES_QUERY, {
          variables: {first: 4},
          cache: storefront.CacheShort(),
        })
        .then(({blog}) => blog?.articles.nodes ?? [])
        .catch(() => []),
    ]);

  const tags = await popularTags(storefront, 16).catch(() => [] as string[]);

  /*
   * The orbit slide's three works (brief 2.3). The gallery's own three win; a slide that asks
   * for the latest three, or names none, gets them from the works already fetched for "Newly
   * strung", so this costs no extra query.
   */
  const newestThree = (latest.products.nodes as ArtworkCardData[])
    .filter(isArtwork)
    .slice(0, 3)
    .map((work) => ({
      handle: work.handle,
      title: work.title,
      image: work.featuredImage?.url ?? null,
      // The same name the card beneath shows, so the caption reads as the previews draw it.
      artist:
        (work.artist?.reference as {displayName?: {value?: string | null}})
          ?.displayName?.value ?? null,
    }));
  const withOrbit = slides.map((slide) =>
    slide.orbitLatest ? {...slide, orbit: newestThree} : slide,
  );

  // The order the gallery has dragged this page's bands into, if it has (brief 2.6).
  const order = await pageOrder(storefront).catch(() => ({}) as PageOrder);

  const season = currentSeasonIndex(new Date());

  return {
    tags,
    order,
    slides: withOrbit,
    welcome,
    notes,
    stories,
    season: SEASONS[season].name,
    garlands,
    artists: people.map((artist) => ({
      handle: artist.handle,
      name: artist.displayName?.value ?? artist.handle,
      portrait:
        artist.portrait?.reference && 'image' in artist.portrait.reference
          ? (artist.portrait.reference.image?.url ?? null)
          : null,
      tradition: artist.tradition?.value ?? null,
    })),
    latest: (latest.products.nodes as ArtworkCardData[]).filter(isArtwork),
    featured: (featured.products.nodes as ArtworkCardData[]).filter(isArtwork),
  };
}

export default function Homepage() {
  const {
    latest,
    featured,
    tags,
    slides,
    welcome,
    notes,
    garlands,
    artists,
    stories,
    season,
    order,
  } = useLoaderData<typeof loader>();

  // This season's garland leads the band. Falling back to whichever is marked featured, then to
  // the first, so the band still has something to lead with in the weeks around a season turning.
  const seasonGarland =
    garlands.find((garland) => garland.season === season) ??
    garlands.find((garland) => garland.featured) ??
    garlands[0] ??
    null;
  const otherGarlands = garlands
    .filter((garland) => garland.handle !== seasonGarland?.handle)
    .slice(0, 5);

  const [lead, ...shortReads] = stories;

  /*
   * The bands of the home page, in the order the previews draw them. A `Page · Section order`
   * entry in the admin reorders them (brief 2.6); any band that entry does not mention keeps its
   * place here, after the ones it does, so a half-filled list cannot lose a band.
   */
  const bands: Array<{section: string; node: React.ReactNode}> = [
    {
      section: 'Newly strung',
      node: (
        <>
          <Band className="section" page="Home" section="Newly strung">
            <div className="wrap">
              <SectionHead
                page="Home"
                section="Newly strung"
                eyebrow="Newly strung"
                heading="New to the gallery"
              >
                <Link className="link-arrow" to="/collections/all?sort=newest">
                  See all new works
                </Link>
              </SectionHead>
              <ArtworkGrid products={latest} eager={0} />
            </div>
          </Band>
        </>
      ),
    },
    {
      section: 'Find a work',
      node: (
        <>
          <section className="section section-tint">
            <div className="wrap search-feature">
              <p className="eyebrow">Find a work</p>
              <h2>Remember a feeling, a moment or a colour? That is enough.</h2>
              {/* The three ways in live on /find; this is the door to them, not a second copy. */}
              <p className="find-ways">
                <Link className="find-way is-on" to="/find?mode=describe">
                  Describe it
                </Link>
                <Link className="find-way" to="/find?mode=wall">
                  Fits a wall
                </Link>
                <Link className="find-way" to="/find?mode=browse">
                  Browse
                </Link>
              </p>
              <Form
                method="get"
                action="/search"
                className="search-big"
                role="search"
              >
                <input
                  type="search"
                  name="q"
                  placeholder="the blue one with the peacock"
                  aria-label="Search the gallery"
                />
                <button className="btn" type="submit">
                  Search
                </button>
              </Form>
              <div className="search-tries">
                <span className="eyebrow">Try</span>
                <div className="chips">
                  {TRY_THESE.map((phrase) => (
                    <Link
                      key={phrase}
                      className="chip"
                      to={`/search?q=${encodeURIComponent(phrase)}`}
                    >
                      {phrase}
                    </Link>
                  ))}
                </div>
              </div>
              {tags.length ? (
                <div className="chips" style={{justifyContent: 'center'}}>
                  {tags.map((tag) => (
                    <Link
                      key={tag}
                      className="chip"
                      to={`/collections/all?tag=${encodeURIComponent(tag)}`}
                    >
                      {tag}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          </section>
        </>
      ),
    },
    {
      section: 'In the studio',
      node: (
        <>
          {notes.length > 0 ? (
            <Band className="section" page="Home" section="In the studio">
              <div className="wrap">
                <SectionHead
                  page="Home"
                  section="In the studio"
                  eyebrow="In the studio"
                  heading="Notes from where the work is made"
                  intro="Short pieces with photographs, written with the artists about what they are making now."
                />
                <ul className="studio-notes">
                  {notes.map((note) => (
                    <li key={note.id}>
                      {note.photo ? (
                        <img
                          src={note.photo}
                          alt=""
                          loading="lazy"
                          width="520"
                          height="390"
                        />
                      ) : null}
                      <div className="studio-note-words">
                        {note.kicker ? (
                          <p className="eyebrow">{note.kicker}</p>
                        ) : null}
                        <h3>{note.title}</h3>
                        {note.lines ? <p>{note.lines}</p> : null}
                        {note.link && note.linkLabel ? (
                          <Link to={note.link} prefetch="intent">
                            {note.linkLabel}
                          </Link>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </Band>
          ) : null}
        </>
      ),
    },
    {
      section: 'The gallery',
      node: (
        <>
          <Band className="section" page="Home" section="The gallery">
            <div className="wrap">
              <SectionHead
                page="Home"
                section="The gallery"
                eyebrow="The gallery"
                heading="Every work here is the only one of its kind"
                intro="One of each, never reprinted. Filter by price, colour and size, or look at everything."
              >
                <Link className="link-arrow" to="/collections/all">
                  Browse the whole gallery
                </Link>
              </SectionHead>
              <ArtworkGrid products={featured} />
              <p className="band-more">
                <Link className="btn btn-quiet" to="/collections/all">
                  See all works
                </Link>
              </p>
            </div>
          </Band>
        </>
      ),
    },
    {
      section: 'Garlands',
      node: (
        <>
          <Band className="section section-tint" page="Home" section="Garlands">
            <div className="wrap">
              <SectionHead
                page="Home"
                section="Garlands"
                eyebrow="Garlands"
                heading="Works strung together by feeling"
                intro="A garland is many flowers on one thread. Ours are small collections gathered around a mood, a colour or a room."
              >
                <Link className="link-arrow" to="/garlands">
                  All garlands
                </Link>
              </SectionHead>

              {seasonGarland ? (
                <div className="garland-feature">
                  <div className="garland-feature-words">
                    <p className="eyebrow">
                      {seasonGarland.kicker || 'This season’s garland'}
                    </p>
                    <h3>{seasonGarland.name}</h3>
                    {seasonGarland.intro ? <p>{seasonGarland.intro}</p> : null}
                    <p className="garland-meta">
                      {seasonGarland.strungBy ? (
                        <span>Strung by {seasonGarland.strungBy}</span>
                      ) : null}
                      <span>A new garland each season</span>
                    </p>
                    <Link
                      className="link-arrow"
                      to={`/garlands/${seasonGarland.handle}`}
                      prefetch="intent"
                    >
                      See the {seasonGarland.name} garland
                    </Link>
                  </div>
                  {seasonGarland.cover ? (
                    <img
                      className="garland-feature-cover"
                      src={seasonGarland.cover}
                      alt=""
                      loading="lazy"
                      width="620"
                      height="420"
                    />
                  ) : null}
                </div>
              ) : (
                <p className="empty">
                  The season’s garland is being strung. Look at{' '}
                  <Link to="/collections/all">the whole gallery</Link>{' '}
                  meanwhile.
                </p>
              )}

              {otherGarlands.length ? (
                <ul className="garland-grid">
                  {otherGarlands.map((garland) => (
                    <li key={garland.handle}>
                      <Link
                        to={`/garlands/${garland.handle}`}
                        prefetch="intent"
                      >
                        {garland.cover ? (
                          <img
                            src={garland.cover}
                            alt=""
                            loading="lazy"
                            width="320"
                            height="320"
                          />
                        ) : (
                          <span
                            className="garland-noimage"
                            aria-hidden="true"
                          />
                        )}
                        <div className="garland-card-words">
                          <h3>{garland.name}</h3>
                          {garland.theme ? <p>{garland.theme}</p> : null}
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </Band>
        </>
      ),
    },
    {
      section: 'The artists',
      node: (
        <>
          <Band className="section" page="Home" section="The artists">
            <div className="wrap">
              <SectionHead
                page="Home"
                section="The artists"
                eyebrow="The artists"
                heading="The people behind the work"
                intro="Emerging names beside established ones. Choose an artist to hear from them."
              >
                <Link className="link-arrow" to="/artists">
                  All artists
                </Link>
              </SectionHead>
              {artists.length ? (
                <ul className="home-artists">
                  {artists.slice(0, 6).map((artist) => (
                    <li key={artist.handle}>
                      <Link to={`/artists/${artist.handle}`} prefetch="intent">
                        <span className="home-artist-bead" aria-hidden="true" />
                        {artist.portrait ? (
                          <img
                            className="avatar"
                            src={artist.portrait}
                            alt=""
                            loading="lazy"
                            width="160"
                            height="160"
                          />
                        ) : (
                          <span
                            className="avatar avatar-blank"
                            aria-hidden="true"
                          />
                        )}
                        <span className="home-artist-name">{artist.name}</span>
                        {artist.tradition ? (
                          <span className="muted">{artist.tradition}</span>
                        ) : null}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="empty">
                  The first artists are being introduced.{' '}
                  <Link to="/for-artists">How an artist joins</Link>.
                </p>
              )}
            </div>
          </Band>
        </>
      ),
    },
    {
      section: 'The journal',
      node: (
        <>
          <Band
            className="section section-tint"
            page="Home"
            section="The journal"
          >
            <div className="wrap">
              <SectionHead
                page="Home"
                section="The journal"
                eyebrow="The journal"
                heading="Read by feeling"
                intro="Each story is filed under one of the nine moods of classical Indian aesthetics, so you can pick a story the way you would pick a work."
              >
                <Link className="link-arrow" to="/blogs/news">
                  All stories
                </Link>
              </SectionHead>

              <ul className="rasa-chips">
                {RASAS.map((rasa) => (
                  <li key={rasa.name}>
                    <Link
                      className="chip"
                      to={`/blogs/news?rasa=${encodeURIComponent(rasa.name.toLowerCase())}`}
                    >
                      {rasa.name} <span className="muted">{rasa.gloss}</span>
                    </Link>
                  </li>
                ))}
              </ul>

              {lead ? (
                <div className="journal-feature">
                  <Link
                    className="journal-lead"
                    to={`/blogs/news/${lead.handle}`}
                    prefetch="intent"
                  >
                    {lead.image ? (
                      <img
                        src={lead.image.url}
                        alt={lead.image.altText ?? ''}
                        loading="lazy"
                        width="820"
                        height="520"
                      />
                    ) : null}
                    <h3>{lead.title}</h3>
                    {lead.excerpt ? <p>{lead.excerpt}</p> : null}
                    <span className="link-arrow">Read the story</span>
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
                            <Link
                              to={`/blogs/news/${story.handle}`}
                              prefetch="intent"
                            >
                              {story.title}
                            </Link>
                          </li>
                        ))}
                      </ol>
                    </div>
                  ) : null}
                </div>
              ) : (
                <p className="empty">
                  The first stories are being written. The nine moods above are
                  how they will be filed.
                </p>
              )}
            </div>
          </Band>
        </>
      ),
    },
    {
      section: 'Every work has a record',
      node: (
        <>
          <section className="section">
            <div className="wrap record-band">
              <div>
                <p className="eyebrow">Every work has a record</p>
                <h2>One of a kind, and you can check it</h2>
                <p>
                  Every work carries its own SKU, written and signed on the back
                  by the artist, and a certificate you can look up at any time.
                </p>
                <Form method="get" action="/verify" className="record-lookup">
                  <label className="visually-hidden" htmlFor="home-sku">
                    Look up a work by its SKU
                  </label>
                  <input
                    id="home-sku"
                    name="sku"
                    placeholder="PHU-AC-SR-4K7PX"
                    autoCapitalize="characters"
                  />
                  <button className="btn" type="submit">
                    Look it up
                  </button>
                </Form>
              </div>
              <ul className="record-list">
                <li>A certificate from the artist, signed, in the parcel</li>
                <li>The Phulhaar digital certificate in your account</li>
                <li>Its own SKU, on the back of the work</li>
                <li>Packed by the artist who made it</li>
              </ul>
            </div>
          </section>
        </>
      ),
    },
    {
      section: 'Before you go',
      node: (
        <>
          {/* "Before you go" appears on Home and the gallery, and nowhere else. */}
          <section className="section before-you-go">
            <div className="wrap">
              <p className="eyebrow">Before you go</p>
              <h2>Can’t find it on these walls?</h2>
              <p className="lede">
                Tell us what you have in mind and we will ask our artists. There
                is nothing to pay to ask.
              </p>
              <p className="before-actions">
                <Link className="btn" to="/commissions">
                  Ask for a commission
                </Link>
                <Link className="chip" to="/garlands">
                  See this season’s garland
                </Link>
              </p>
            </div>
          </section>
        </>
      ),
    },
    {
      section: 'For artists',
      node: (
        <>
          <section className="section section-tint">
            <div className="wrap feature">
              <div>
                <p className="eyebrow">For artists</p>
                <h2>Already with PAT and J.K. Co.? Your studio is here.</h2>
                <p className="lede">
                  Artists approved on PJK sign in to Phulhaar with their Artist
                  ID and a one-time code. No new account, no new password.
                </p>
                <div className="hero-actions">
                  <Link className="btn" to="/studio">
                    Artist sign-in
                  </Link>
                  <Link className="btn btn-quiet" to="/for-artists">
                    How it works
                  </Link>
                </div>
              </div>
              <img
                className="feature-mark"
                src="/brand/phulhaar-logo.png"
                alt="Phulhaar Gallery"
                width="280"
                height="215"
                loading="lazy"
              />
            </div>
          </section>
        </>
      ),
    },
  ];

  return (
    <>
      <BannerSlides slides={slides} />

      {inPageOrder(bands, order.home).map((band) => (
        <Fragment key={band.section}>{band.node}</Fragment>
      ))}

      {/* Opens five seconds in, once per visitor, and never over another card. */}
      <WelcomePopup copy={welcome} />
    </>
  );
}

/** The examples under the search box: three different ways of not knowing what you want. */
const TRY_THESE = [
  'Sunshine in my bedroom, coffee at dusk',
  'The blue one with the peacock',
  'Calm and large for a dark hallway',
];

/**
 * Just enough of an artist for a portrait on a thread. The artists page asks for more, because it
 * has a directory to fill; here it is a face, a name and the tradition under it.
 */
const HOME_ARTISTS_QUERY = `#graphql
  query HomeArtists($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    metaobjects(type: "phulhaar_artist", first: 12) {
      nodes {
        handle
        displayName: field(key: "display_name") { value }
        tradition: field(key: "tradition") { value }
        portrait: field(key: "portrait") {
          reference {
            ... on MediaImage { image { url altText width height } }
          }
        }
      }
    }
  }
` as const;

/**
 * The Journal is the Shopify blog at `news` -- /journal redirects there, so the band reads from
 * the same place rather than inventing a second source of stories.
 */
const HOME_STORIES_QUERY = `#graphql
  query HomeStories(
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
          image { url altText width height }
        }
      }
    }
  }
` as const;

const HOME_QUERY = `#graphql
  query HomeArtworks(
    $country: CountryCode
    $language: LanguageCode
    $first: Int!
    $sortKey: ProductSortKeys!
    $reverse: Boolean!
  ) @inContext(country: $country, language: $language) {
    products(first: $first, sortKey: $sortKey, reverse: $reverse) {
      nodes {
        ...ArtworkCard
      }
    }
  }
  ${ARTWORK_CARD_FRAGMENT}
` as const;
