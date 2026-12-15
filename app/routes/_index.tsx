import {Form, Link, useLoaderData} from 'react-router';
import type {Route} from './+types/_index';
import {ArtworkGrid} from '~/components/ArtworkCard';
import {WelcomePopup} from '~/components/WelcomePopup';
import {BannerSlides} from '~/components/Banner';
import {SectionHead} from '~/components/SectionHead';
import {homeBanner} from '~/lib/banner.server';
import {siteWelcome, studioNotes} from '~/lib/lists.server';
import {
  ARTWORK_CARD_FRAGMENT,
  isArtwork,
  type ArtworkCardData,
} from '~/lib/catalogue';
import {GALLERY} from '~/lib/gallery';
import {popularTags} from '~/lib/search-index.server';

export const meta: Route.MetaFunction = () => [
  {title: 'Phulhaar Gallery — original work by Indian artists'},
];

export async function loader({context}: Route.LoaderArgs) {
  const {storefront} = context;
  const [latest, featured, slides, welcome, notes] = await Promise.all([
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
  ]);

  const tags = await popularTags(storefront, 16).catch(() => [] as string[]);

  return {
    tags,
    slides,
    welcome,
    notes,
    latest: (latest.products.nodes as ArtworkCardData[]).filter(isArtwork),
    featured: (featured.products.nodes as ArtworkCardData[]).filter(isArtwork),
  };
}

export default function Homepage() {
  const {latest, featured, tags, slides, welcome, notes} =
    useLoaderData<typeof loader>();

  return (
    <>
      <BannerSlides slides={slides} />

      {featured.length > 0 ? (
        <section className="section">
          <div className="wrap">
            <SectionHead
              page="Home"
              section="On the wall"
              eyebrow="On the wall"
              heading="Featured works"
            >
              <Link className="link-arrow" to="/collections/all">
                All artworks
              </Link>
            </SectionHead>
            <ArtworkGrid products={featured} />
          </div>
        </section>
      ) : null}

      <section className="section section-tint">
        <div className="wrap search-feature">
          <p className="eyebrow">Find a work</p>
          <h2>Remember a colour, a creature, a word? That is enough.</h2>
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

      <section className="section">
        <div className="wrap">
          <SectionHead
            page="Home"
            section="Just hung"
            eyebrow="Just hung"
            heading="New to the gallery"
          >
            <Link className="link-arrow" to="/collections/all?sort=newest">
              See what is new
            </Link>
          </SectionHead>
          <ArtworkGrid products={latest} eager={0} />
        </div>
      </section>

      <section className="section">
        <div className="wrap record-band">
          <div>
            <p className="eyebrow">Every work has a record</p>
            <h2>One of a kind, and you can check it</h2>
            <p>
              Every work carries its own SKU, written and signed on the back by
              the artist, and a certificate you can look up at any time.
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

      {/* "Before you go" appears on Home and the gallery, and nowhere else. */}
      <section className="section before-you-go">
        <div className="wrap">
          <p className="eyebrow">Before you go</p>
          <h2>Can’t find it on these walls?</h2>
          <p className="lede">
            Tell us what you have in mind and we will ask our artists. There is
            nothing to pay to ask.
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

      <section className="section section-tint">
        <div className="wrap feature">
          <div>
            <p className="eyebrow">For artists</p>
            <h2>Already with PAT and J.K. Co.? Your studio is here.</h2>
            <p className="lede">
              Artists approved on PJK sign in to Phulhaar with their Artist ID
              and a one-time code. No new account, no new password.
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

      {/* Opens five seconds in, once per visitor, and never over another card. */}
      {notes.length > 0 ? (
        <section className="section">
          <div className="wrap">
            <SectionHead
              page="Home"
              section="In the studio"
              eyebrow="In the studio"
              heading="What is being made"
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
        </section>
      ) : null}

      <WelcomePopup copy={welcome} />
    </>
  );
}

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
