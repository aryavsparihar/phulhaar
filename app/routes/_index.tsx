import {Fragment} from 'react';
import {Link, useLoaderData} from 'react-router';
import type {Route} from './+types/_index';
import {PriceOf, savedWorkOf, sized} from '~/components/ArtworkCard';
import {ArtistThread} from '~/components/ArtistThread';
import {Band} from '~/components/Band';
import {BannerSlides} from '~/components/Banner';
import {FindAWork} from '~/components/FindAWork';
import {GarlandTiles, SeasonFeature} from '~/components/GarlandPieces';
import {HomeGallery} from '~/components/HomeGallery';
import {Arrow, Eyebrow, Thread} from '~/components/Ornaments';
import {SaveWork} from '~/components/SaveWork';
import {BeforeYouGo} from '~/components/SeasonBand';
import {SectionHead, useSectionText} from '~/components/SectionHead';
import {WithEveryWork} from '~/components/Steps';
import {ShortReads, StoryPicture, storyUrl} from '~/components/StoryPieces';
import {WelcomePopup} from '~/components/WelcomePopup';
import {onTheThread} from '~/lib/artists';
import {artistFaces} from '~/lib/artists.server';
import {dressSlides, homeBanner} from '~/lib/banner.server';
import {
  artistOf,
  catalogueFacets,
  NO_FILTERS,
  sortCatalogue,
  type ArtworkCardData,
} from '~/lib/catalogue';
import {
  curatedGarlands,
  garlandTile,
  seasonGarland,
} from '~/lib/garlands.server';
import {pageOrder, siteWelcome, studioNotes} from '~/lib/lists.server';
import {RASAS, SEASONS} from '~/lib/navigation';
import {inPageOrder, type PageOrder} from '~/lib/page-order';
import {catalogueEntries} from '~/lib/search-index.server';
import {currentSeasonIndex} from '~/lib/seasons';
import {pageMeta} from '~/lib/share-meta';
import {kickerFor, minutesLabel, rasaOf} from '~/lib/stories';
import {journalStories} from '~/lib/stories.server';

export const meta: Route.MetaFunction = ({matches}) =>
  pageMeta({
    title: 'Phulhaar Gallery — original work by Indian artists',
    description:
      'An online gallery of original work by Indian artists. Every work is one of a kind, sent by the artist who made it.',
    path: '/',
    matches,
  });

/** Works hung on the thread under the banner, and in the gallery band. */
const STRUNG = 5;
const HUNG = 8;

export async function loader({context}: Route.LoaderArgs) {
  const {storefront} = context;
  /*
   * Each band is a frame the admin fills. A store without the schema, or without anything in it
   * yet, answers with nothing rather than throwing: the band then shows its own quiet version
   * instead of taking the page down with it.
   */
  const [entries, slides, welcome, notes, garlands, people, stories, order] =
    await Promise.all([
      catalogueEntries(storefront).catch(() => []),
      homeBanner(storefront),
      siteWelcome(storefront),
      studioNotes(storefront),
      curatedGarlands(storefront).catch(() => []),
      artistFaces(storefront),
      journalStories(storefront, 3),
      // The order the gallery has dragged this page's bands into, if it has (brief 2.6).
      pageOrder(storefront).catch(() => ({}) as PageOrder),
    ]);

  const newest = sortCatalogue(entries, 'newest').map((entry) => entry.work);
  const season = SEASONS[currentSeasonIndex(new Date())].name;
  const garland = seasonGarland(garlands, season);
  const facets = catalogueFacets(entries, NO_FILTERS);
  const guest = garlands.find((entry) => entry.guest) ?? null;

  return {
    order,
    welcome,
    notes: notes.slice(0, 3),
    season,
    garland,
    tiles: garlands
      .filter((entry) => entry.handle !== garland?.handle && !entry.guest)
      .slice(0, 5)
      .map(garlandTile),
    guest: guest?.guest ? {...guest.guest, handle: guest.handle} : null,
    artists: onTheThread(people),
    stories,
    slides: dressSlides(
      slides,
      newest.map((work) => ({
        handle: work.handle,
        title: work.title,
        image: work.featuredImage?.url ?? null,
        artist: artistOf(work).name ?? null,
      })),
    ),
    strung: newest.slice(0, STRUNG),
    // Once there are enough works, the gallery starts where the thread above it stopped.
    works:
      newest.length >= STRUNG + HUNG
        ? newest.slice(STRUNG, STRUNG + HUNG)
        : newest.slice(0, HUNG),
    facets: {price: facets.price, colour: facets.colour},
  };
}

export default function Homepage() {
  const {
    slides,
    strung,
    works,
    facets,
    welcome,
    notes,
    season,
    garland,
    tiles,
    guest,
    artists,
    stories,
    order,
  } = useLoaderData<typeof loader>();
  const record = useSectionText('Home', 'Every work has a record');
  const [lead, ...shortReads] = stories;
  const leadRasa = lead ? rasaOf(lead.tags) : null;

  /*
   * The bands of the home page, in the order the previews draw them. A `Page · Section order`
   * entry in the admin reorders them (brief 2.6); any band that entry does not mention keeps its
   * place here, after the ones it does, so a half-filled list cannot lose a band.
   */
  const bands: Array<{section: string; node: React.ReactNode}> = [
    {
      section: 'Newly strung',
      node: strung.length ? (
        <Band className="strung" page="Home" section="Newly strung">
          <Strung works={strung} />
        </Band>
      ) : null,
    },
    {
      section: 'Find a work',
      node: (
        <Band className="" page="Home" section="Find a work">
          <FindAWork />
        </Band>
      ),
    },
    {
      section: 'In the studio',
      node: notes.length ? (
        <Band className="" page="Home" section="In the studio">
          <div className="wrap sec">
            <SectionHead
              page="Home"
              section="In the studio"
              eyebrow="In the studio"
              heading="Notes from where the work is made"
              intro="Short pieces with photographs, written with the artists about what they are making now."
            />
            <div className="sturow">
              {notes.map((note) => {
                const inside = (
                  <>
                    <span
                      className="stph"
                      style={
                        note.photo
                          ? {
                              backgroundImage: `url("${sized(note.photo, 900)}")`,
                            }
                          : undefined
                      }
                    />
                    {note.kicker ? (
                      <span className="rk">{note.kicker}</span>
                    ) : null}
                    <span className="disp stt">{note.title}</span>
                    {note.lines ? (
                      <span className="stx">{note.lines}</span>
                    ) : null}
                    {note.link && note.linkLabel ? (
                      <span className="more">
                        {note.linkLabel} <Arrow />
                      </span>
                    ) : null}
                  </>
                );
                return note.link ? (
                  <Link
                    key={note.id}
                    className="card stc"
                    to={note.link}
                    prefetch="intent"
                  >
                    {inside}
                  </Link>
                ) : (
                  <div key={note.id} className="stc">
                    {inside}
                  </div>
                );
              })}
            </div>
          </div>
        </Band>
      ) : null,
    },
    {
      section: 'The gallery',
      node: (
        <Band className="" page="Home" section="The gallery">
          <HomeGallery works={works} facets={facets} />
        </Band>
      ),
    },
    {
      section: 'Garlands',
      node: (
        <Band className="" page="Home" section="Garlands">
          <div className="wrap sec">
            <SectionHead
              page="Home"
              section="Garlands"
              eyebrow="Garlands"
              heading="Works strung together by feeling"
              intro="A garland is many flowers on one thread. Ours are small collections gathered around a mood, a colour or a room."
            >
              <Link className="more" to="/garlands">
                All garlands <Arrow />
              </Link>
            </SectionHead>
            <SeasonFeature season={season} garland={garland} />
            <GarlandTiles tiles={tiles} guest={guest?.handle ?? null} />
          </div>
        </Band>
      ),
    },
    {
      section: 'The artists',
      node: (
        <Band className="" page="Home" section="The artists">
          <div className="wrap sec">
            <SectionHead
              page="Home"
              section="The artists"
              eyebrow="The artists"
              heading="The people behind the work"
              intro="Emerging names beside established ones. Choose an artist to hear from them."
            >
              <Link className="more" to="/artists">
                All artists <Arrow />
              </Link>
            </SectionHead>
            {artists.length ? (
              <ArtistThread artists={artists} />
            ) : (
              <p className="lede">
                The first artists are being introduced.{' '}
                <Link to="/for-artists">How an artist joins</Link>.
              </p>
            )}
          </div>
        </Band>
      ),
    },
    {
      section: 'The journal',
      node: (
        <Band className="" page="Home" section="The journal">
          <div className="wrap sec">
            <SectionHead
              page="Home"
              section="The journal"
              eyebrow="The journal"
              heading="Read by feeling"
              intro="Each story is filed under one of the nine moods of classical Indian aesthetics, so you can pick a story the way you would pick a work."
            >
              <Link className="more" to="/journal">
                All stories <Arrow />
              </Link>
            </SectionHead>
            <div className="rasas">
              {RASAS.map((rasa) => (
                <Link
                  key={rasa.name}
                  className="rasa"
                  to={`/journal?rasa=${rasa.name.toLowerCase()}`}
                >
                  {rasa.name} <i>{rasa.gloss}</i>
                </Link>
              ))}
            </div>
            <div className="hjour">
              {lead ? (
                <Link
                  className="card hjour-lead"
                  to={storyUrl(lead)}
                  prefetch="intent"
                >
                  <StoryPicture
                    story={lead}
                    width={1200}
                    className="hjour-pic"
                  />
                  <span className="hjour-filed">
                    {leadRasa ? (
                      <span className="rasa">
                        {leadRasa.name} <i>{leadRasa.gloss}</i>
                      </span>
                    ) : null}
                    <span>
                      {[kickerFor(lead.tags), minutesLabel(lead.minutes)]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </span>
                  <span className="disp">{lead.title}</span>
                  {lead.excerpt ? (
                    <span className="hjour-line">{lead.excerpt}</span>
                  ) : null}
                  <span className="more">
                    Read the story <Arrow />
                  </span>
                </Link>
              ) : (
                <p className="lede">
                  The first stories are being written. The nine moods above are
                  how they will be filed.
                </p>
              )}
              {guest || shortReads.length ? (
                <div className="hjour-side">
                  {guest ? (
                    <Link
                      className="card guest-card"
                      to={`/garlands/${guest.handle}`}
                      prefetch="intent"
                    >
                      <span className="rk">Guest curator</span>
                      <span className="guest-who">
                        {guest.photo ? (
                          <span
                            className="guest-face"
                            aria-hidden="true"
                            style={{
                              backgroundImage: `url("${sized(guest.photo, 200)}")`,
                            }}
                          />
                        ) : null}
                        <span>
                          <span className="disp">{guest.name}</span>
                          {guest.line ? <span>{guest.line}</span> : null}
                        </span>
                      </span>
                      <span className="more">
                        See their garland <Arrow />
                      </span>
                    </Link>
                  ) : null}
                  <ShortReads stories={shortReads} by="rasa" />
                </div>
              ) : null}
            </div>
          </div>
        </Band>
      ),
    },
    {
      section: 'Every work has a record',
      node: (
        <Band className="" page="Home" section="Every work has a record">
          <div className="wrap record">
            <div className="shead">
              <div className="shead-words">
                <Eyebrow>
                  {record?.eyebrow || 'Every work has a record'}
                </Eyebrow>
                <h2 className="disp h2">
                  {record?.heading || 'Look up any work by its SKU'}
                </h2>
                <p className="lede">
                  {record?.intro ||
                    'Each work carries its own SKU on its certificate, so anyone can check what it is and that it is genuine.'}
                </p>
              </div>
              <Link className="btn ghost" to={record?.buttonLink || '/verify'}>
                {record?.buttonLabel || 'Verify a work'}
              </Link>
            </div>
            <WithEveryWork />
          </div>
        </Band>
      ),
    },
    {
      section: 'Before you go',
      node: <BeforeYouGo page="Home" garland={garland} />,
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

/** The newest works, hung on a thread. */
function Strung({works}: {works: ArtworkCardData[]}) {
  const written = useSectionText('Home', 'Newly strung');
  return (
    <div className="wrap">
      <div className="strung-head">
        {/* The band has no larger heading in the design; the eyebrow is its name. */}
        <h2 className="eyebrow-head">
          <Eyebrow>{written?.eyebrow || 'Newly strung'}</Eyebrow>
        </h2>
        <Link
          className="more"
          to={written?.buttonLink || '/collections/all?sort=newest'}
        >
          {written?.buttonLabel || 'See all new works'} <Arrow />
        </Link>
      </div>
      <div className="thr-scroll">
        <div
          className="thr"
          style={{'--n': works.length, '--g': '28px'} as React.CSSProperties}
        >
          {works.map((work) => {
            const to = `/products/${work.handle}`;
            const artist = artistOf(work).name;
            return (
              <div key={work.id} className="hang">
                <Thread />
                <div className="swing">
                  <span className="bead" aria-hidden="true" />
                  <span className="strand" aria-hidden="true" />
                  <div
                    className="hung"
                    data-img=""
                    style={
                      work.featuredImage
                        ? {
                            backgroundImage: `url("${sized(work.featuredImage.url, 600)}")`,
                          }
                        : undefined
                    }
                  >
                    <Link
                      className="mlink"
                      to={to}
                      prefetch="intent"
                      tabIndex={-1}
                      aria-hidden="true"
                    />
                    <SaveWork work={savedWorkOf(work)} />
                  </div>
                  <div className="hung-words">
                    {artist ? <b>{artist}</b> : null}
                    <Link className="ser" to={to} prefetch="intent">
                      {work.title}
                    </Link>
                    <strong>
                      <PriceOf product={work} />
                    </strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
