import {useEffect, useRef, useState} from 'react';
import {
  Link,
  redirect,
  useLoaderData,
  useNavigate,
  useNavigation,
  useRouteLoaderData,
  useSearchParams,
} from 'react-router';
import type {Route} from './+types/collections.all';
import {ArtworkGrid} from '~/components/ArtworkCard';
import {Crumbs} from '~/components/Crumbs';
import {GalleryFilters} from '~/components/GalleryFilters';
import {MapPanel} from '~/components/MapPanel';
import {BeforeYouGo, SeasonBand} from '~/components/SeasonBand';
import {useSectionText} from '~/components/SectionHead';
import {UnitSwitch, useUnit} from '~/components/Units';
import {
  activeFilters,
  catalogueFacets,
  catalogueHref,
  filterCatalogue,
  NO_FILTERS,
  parseCatalogueFilters,
  sameChoice,
  sortCatalogue,
  SORTS,
  sortFrom,
  toggled,
  type CatalogueFilters,
  type FilterPill,
  type SortName,
} from '~/lib/catalogue';
import {curatedGarlands, seasonGarland} from '~/lib/garlands.server';
import {clearFiltersForKind} from '~/lib/gallery-view';
import {SEED_TRADITIONS} from '~/lib/map';
import {handleOf, KINDS, SEASONS, visibleNames} from '~/lib/navigation';
import {catalogueEntries} from '~/lib/search-index.server';
import {currentSeasonIndex} from '~/lib/seasons';
import type {RootLoader} from '~/root';

const PER_PAGE = 24;
/** Works hung before the season's garland interrupts them. */
const FIRST_HANG = 12;

export const meta: Route.MetaFunction = ({data}) => [
  {
    title: data?.filters.tag
      ? `${data.filters.tag} — Phulhaar Gallery`
      : 'The gallery — Phulhaar Gallery',
  },
  // Filtered and paged views are the same works rearranged; only the plain list is indexed.
  ...(data && (data.pills.length || data.page > 1)
    ? [{name: 'robots', content: 'noindex, follow'}]
    : []),
];

export async function loader({context, request}: Route.LoaderArgs) {
  const url = new URL(request.url);
  // Free text belongs to the gallery's own search, which reads descriptions and forgives typos.
  const text = url.searchParams.get('q')?.trim();
  if (text) throw redirect(`/search?q=${encodeURIComponent(text)}`);

  /*
   * Filters the current kind cannot be described by are dropped rather than applied. Someone who
   * narrows sculpture to "Floor" and then switches to paintings would otherwise carry a filter no
   * painting can satisfy, and land on an empty gallery with no sign of why — the sidebar does not
   * even show the filter that is emptying it.
   */
  const asked = parseCatalogueFilters(url.searchParams);
  const filters = clearFiltersForKind(asked, asked.kind);
  const sort = sortFrom(url);
  const [entries, garlands] = await Promise.all([
    catalogueEntries(context.storefront).catch(() => []),
    curatedGarlands(context.storefront).catch(() => []),
  ]);
  const season = SEASONS[currentSeasonIndex(new Date())].name;

  const matching = sortCatalogue(filterCatalogue(entries, filters), sort);
  // "Load more" keeps what is already on the wall, so page 2 is the first two pages together.
  const pages = Math.max(1, Math.ceil(matching.length / PER_PAGE));
  const page = Math.min(
    Math.max(1, Math.floor(Number(url.searchParams.get('page'))) || 1),
    pages,
  );

  const anywhere = filterCatalogue(entries, {...filters, tradition: []});

  return {
    filters,
    sort,
    season,
    garland: seasonGarland(garlands, season),
    facets: catalogueFacets(entries, filters),
    pills: activeFilters(filters),
    products: matching.slice(0, page * PER_PAGE).map((entry) => entry.work),
    page,
    pages,
    total: matching.length,
    /*
     * One count per kind, worked out against the other filters but ignoring the kind itself, so
     * the tabs say how many works each kind would show if you switched to it rather than how many
     * it has in total. A tab reading "Sculpture 12" that lands on an empty page because of a
     * colour filter is worse than no number.
     */
    kindCounts: Object.fromEntries(
      KINDS.map((kind) => [
        kind.slug,
        filterCatalogue(entries, clearFiltersForKind(filters, kind.slug))
          .length,
      ]),
    ) as Record<string, number>,
    allCount: filterCatalogue(entries, clearFiltersForKind(filters, '')).length,
    /* How many works the band would show, so it can say so before it is switched on. */
    firstCount: filterCatalogue(entries, {...filters, firstCollector: true})
      .length,
    places: SEED_TRADITIONS.map((place) => ({
      ...place,
      handle: handleOf(place.name),
      works: anywhere.filter((entry) =>
        entry.lists.tradition.some((name) => sameChoice(name, place.name)),
      ).length,
    })),
  };
}

const worksIn = (count: number) => `${count} ${count === 1 ? 'work' : 'works'}`;

export default function Catalogue() {
  const {
    filters,
    sort,
    season,
    garland,
    facets,
    pills,
    products,
    page,
    pages,
    total,
    kindCounts,
    allCount,
    firstCount,
    places,
  } = useLoaderData<typeof loader>();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const {length} = useUnit();
  const written = useSectionText('The gallery', 'The gallery');

  // The menus link straight to the map with ?map=open; the button on the page opens it in place.
  const asked = params.get('map') === 'open';
  const [opened, setOpened] = useState(false);
  const mapOpen = opened || asked;

  // The places tapped so far, which run ahead of the page while it catches up: a second flower
  // tapped before the first has loaded would otherwise replace it rather than join it.
  const settled = useNavigation().state === 'idle';
  const tapped = useRef(filters.tradition);
  useEffect(() => {
    if (settled) tapped.current = filters.tradition;
  }, [settled, filters.tradition]);

  /*
   * Tabs for the kinds the gallery can actually show (brief 2.10). This is the global fact --
   * does this kind have an available work at all -- and not kindCounts, which is this kind's
   * count under the filters now set. A colour filter emptying Sculpture greys its tab; having no
   * sculpture in the gallery removes it.
   */
  const withWork = useRouteLoaderData<RootLoader>('root')?.kinds;
  const shownKinds = visibleNames(
    KINDS.map((kind) => ({...kind, kind: kind.slug})),
    withWork,
  );
  const to = (change: Partial<CatalogueFilters>) =>
    catalogueHref({...filters, ...change}, sort);
  const go = (href: string, replace = false) =>
    void navigate(href, {preventScrollReset: true, replace});

  const labelOf = (pill: FilterPill) =>
    pill.key === 'maxWidth' && filters.maxWidth
      ? `Up to ${length(filters.maxWidth)} wide`
      : pill.key === 'maxHeight' && filters.maxHeight
        ? `Up to ${length(filters.maxHeight)} high`
        : pill.key === 'aboveWidth' && filters.aboveWidth
          ? `Fits a ${length(filters.aboveWidth)} ${filters.above}`
          : pill.label;

  const kind = KINDS.find((entry) => entry.slug === filters.kind);

  return (
    <>
      <Crumbs
        plain
        here={kind?.label ?? 'The gallery'}
        trail={kind ? [{label: 'The gallery', to: '/collections/all'}] : []}
      />
      <section className="wide gal">
        <div className="gal-head">
          <div className="gal-title">
            <h1 className="disp">
              {filters.tag || written?.heading || 'The gallery'}
            </h1>
            <p className="lede">
              {written?.intro ||
                'Original work by Indian artists, from folk painting to the abstract. Every piece is the only one of its kind, so once it is gone, it is gone.'}
            </p>
          </div>
          <div className="gal-tools">
            <span className="gal-count" aria-live="polite">
              {worksIn(total)}
            </span>
            <UnitSwitch />
            <label className="gal-sort">
              <span>Sort</span>
              <select
                className="sel"
                value={sort}
                onChange={(event) =>
                  go(catalogueHref(filters, event.target.value as SortName))
                }
              >
                {Object.entries(SORTS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {/* The kinds, with what each would show (brief 4.3). */}
        <nav className="ctabs" aria-label="Kinds of work">
          <Link
            className={`ctab${filters.kind ? '' : ' on'}`}
            aria-current={filters.kind ? undefined : 'page'}
            preventScrollReset
            to={catalogueHref(clearFiltersForKind(filters, ''), sort)}
          >
            All works <span className="ccount">{allCount}</span>
          </Link>
          {shownKinds.map((entry) => (
            <Link
              key={entry.slug}
              className={`ctab${filters.kind === entry.slug ? ' on' : ''}`}
              aria-current={filters.kind === entry.slug ? 'page' : undefined}
              preventScrollReset
              to={catalogueHref(clearFiltersForKind(filters, entry.slug), sort)}
            >
              {entry.label}{' '}
              <span className="ccount">{kindCounts[entry.slug] ?? 0}</span>
            </Link>
          ))}
        </nav>

        {/*
          Shown only when there is somebody to show. An empty green band inviting you to be the
          first collector of nobody is worse than no band.
        */}
        {firstCount > 0 || filters.firstCollector ? (
          <Link
            className={`fcband${filters.firstCollector ? ' on' : ''}`}
            aria-current={filters.firstCollector ? 'true' : undefined}
            preventScrollReset
            to={to({firstCollector: !filters.firstCollector})}
          >
            <span className="fcico" aria-hidden="true">
              <svg
                width="28"
                height="28"
                viewBox="0 0 32 32"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M16 28V15M16 17c0-5-3.5-8.5-9-8.5 0 5.2 3.6 8.5 9 8.5zM16 14c0-4.6 3.2-8 8.5-8 0 4.8-3.4 8-8.5 8zM10 28h12" />
              </svg>
            </span>
            <span className="fctx">
              <b>Be their first collector</b>
              <span>
                Works by artists who have not yet sold a piece through Phulhaar.
                Buy one and you become their first collector here.
              </span>
            </span>
            <span className="fcn">{worksIn(firstCount)}</span>
            <span className="fcsw" aria-hidden="true">
              <i />
            </span>
          </Link>
        ) : null}

        <div className="gal-body">
          <GalleryFilters
            filters={filters}
            facets={facets}
            sort={sort}
            season={season}
            traditionCount={places.length}
            onOpenMap={() => setOpened(true)}
          />

          <div className="gal-works">
            {pills.length ? (
              <div className="gal-pills">
                <span className="rk">Showing</span>
                <ul className="plain" aria-label="Filters in use">
                  {pills.map((pill) => (
                    <li key={`${pill.key}-${pill.label}`}>
                      <Link
                        className="chip on"
                        preventScrollReset
                        to={to(pill.without)}
                        aria-label={`Remove ${labelOf(pill)}`}
                      >
                        {labelOf(pill)} <span aria-hidden="true">×</span>
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link
                      className="more"
                      preventScrollReset
                      to={catalogueHref(NO_FILTERS, sort)}
                    >
                      Clear all
                    </Link>
                  </li>
                </ul>
              </div>
            ) : null}

            {total === 0 && (pills.length || filters.kind) ? (
              <div className="cband">
                <div className="cband-words">
                  <h2 className="disp">Nothing matches all of these</h2>
                  <p>
                    Try removing a filter, or{' '}
                    <Link to="/commissions">ask for a commission</Link> and we
                    will ask artists whose work fits.
                  </p>
                </div>
                <Link
                  className="btn ghost"
                  preventScrollReset
                  to={catalogueHref(NO_FILTERS, sort)}
                >
                  Clear all filters
                </Link>
              </div>
            ) : (
              <ArtworkGrid products={products.slice(0, FIRST_HANG)} eager={6} />
            )}

            {garland && total > 0 ? <SeasonBand garland={garland} /> : null}
            {products.length > FIRST_HANG ? (
              <ArtworkGrid products={products.slice(FIRST_HANG)} eager={0} />
            ) : null}

            {page < pages ? (
              <div className="gal-more">
                <span>
                  {products.length} of {worksIn(total)}
                </span>
                <Link
                  className="btn ghost"
                  preventScrollReset
                  replace
                  to={catalogueHref(filters, sort, page + 1)}
                >
                  Load more works
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <BeforeYouGo page="The gallery" garland={garland} />

      <MapPanel
        open={mapOpen}
        onClose={() => {
          setOpened(false);
          // Take ?map=open out of the address, or the menu could never open it a second time.
          if (asked) go(catalogueHref(filters, sort, page), true);
        }}
        traditions={places}
        picked={places
          .filter((place) =>
            filters.tradition.some((name) => sameChoice(name, place.name)),
          )
          .map((place) => place.handle)}
        onPick={(handle) => {
          const place = places.find((entry) => entry.handle === handle);
          if (!place) return;
          setOpened(true);
          tapped.current = toggled(tapped.current, place.name);
          go(to({tradition: tapped.current}), true);
        }}
        onClear={() => {
          setOpened(true);
          tapped.current = [];
          go(to({tradition: []}), true);
        }}
        total={total}
      />
    </>
  );
}
