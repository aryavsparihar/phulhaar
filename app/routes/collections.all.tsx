import {
  Form,
  Link,
  redirect,
  useLoaderData,
  useRouteLoaderData,
  useSubmit,
} from 'react-router';
import type {Route} from './+types/collections.all';
import {ArtworkGrid} from '~/components/ArtworkCard';
import {
  activeFilters,
  catalogueFacets,
  catalogueHref,
  filterCatalogue,
  NO_FILTERS,
  pageOf,
  parseCatalogueFilters,
  sortCatalogue,
  SORTS,
  sortFrom,
  type CatalogueFilters,
  type FacetOption,
} from '~/lib/catalogue';
import {catalogueEntries, popularTags} from '~/lib/search-index.server';
import {KINDS, visibleNames} from '~/lib/navigation';
import type {RootLoader} from '~/root';
import {
  clearFiltersForKind,
  facetsForKind,
  INDOORS_OUTDOORS,
  mediumHeadingFor,
  WHERE_IT_SITS,
} from '~/lib/gallery-view';

const PER_PAGE = 24;

export const meta: Route.MetaFunction = ({data}) => [
  {
    title: data?.filters.tag
      ? `${data.filters.tag} — Phulhaar Gallery`
      : 'All artworks — Phulhaar Gallery',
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
  const [entries, tags] = await Promise.all([
    catalogueEntries(context.storefront).catch(() => []),
    popularTags(context.storefront).catch(() => [] as string[]),
  ]);

  const matching = sortCatalogue(filterCatalogue(entries, filters), sort);
  const {items, page, pages, total} = pageOf(
    matching,
    Number(url.searchParams.get('page') ?? 1),
    PER_PAGE,
  );

  return {
    filters,
    sort,
    tags,
    facets: catalogueFacets(entries, filters),
    pills: activeFilters(filters),
    products: items.map((entry) => entry.work),
    page,
    pages,
    total,
    everything: entries.length,
    /*
     * One count per kind, worked out against the other filters but ignoring the kind itself, so
     * the tabs say how many works each kind would show if you switched to it rather than how many
     * it has in total. A tab reading "Sculpture 12" that lands on an empty page because of a
     * colour filter is worse than no number.
     */
    kindCounts: Object.fromEntries(
      KINDS.map((kind) => [
        kind.slug,
        filterCatalogue(entries, {...filters, kind: kind.slug}).length,
      ]),
    ) as Record<string, number>,
    allCount: filterCatalogue(entries, {...filters, kind: ''}).length,
    /* How many works the band would show, so it can say so before it is switched on. */
    firstCount: filterCatalogue(entries, {...filters, firstCollector: true})
      .length,
  };
}

export default function Catalogue() {
  const {
    filters,
    sort,
    tags,
    facets,
    pills,
    products,
    page,
    pages,
    total,
    everything,
    kindCounts,
    allCount,
    firstCount,
  } = useLoaderData<typeof loader>();
  const submit = useSubmit();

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
  const withFilter = (change: Partial<CatalogueFilters>) =>
    catalogueHref({...filters, ...change}, sort);

  // Which facet groups this kind can be described by (app/lib/gallery-view.ts).
  const shown = new Set(facetsForKind(filters.kind));
  const shows = (group: string) => shown.has(group as never);

  return (
    <div className="wrap">
      <header className="page-head">
        <p className="eyebrow">The collection</p>
        <h1>{filters.tag || 'The gallery'}</h1>
        <p className="lede">
          Original work by Indian artists, from folk painting to the abstract.
          Every piece is the only one of its kind, so once it is gone, it is
          gone.
        </p>
      </header>

      {/* The kinds, with what each would show (brief 4.3). */}
      <nav className="kind-tabs" aria-label="Kinds of work">
        <Link
          className={`kind-tab${filters.kind ? '' : ' is-on'}`}
          aria-current={filters.kind ? undefined : 'page'}
          to={catalogueHref(clearFiltersForKind(filters, ''), sort)}
        >
          All works <span>{allCount}</span>
        </Link>
        {shownKinds.map((kind) => (
          <Link
            key={kind.slug}
            className={`kind-tab${filters.kind === kind.slug ? ' is-on' : ''}${
              kindCounts[kind.slug] === 0 ? ' is-empty' : ''
            }`}
            aria-current={filters.kind === kind.slug ? 'page' : undefined}
            to={catalogueHref(clearFiltersForKind(filters, kind.slug), sort)}
          >
            {kind.label} <span>{kindCounts[kind.slug] ?? 0}</span>
          </Link>
        ))}
      </nav>

      {/*
        Shown only when there is somebody to show. An empty green band inviting you to be the
        first collector of nobody is worse than no band.
      */}
      {firstCount > 0 || filters.firstCollector ? (
        <Link
          className={`first-band${filters.firstCollector ? ' is-on' : ''}`}
          to={withFilter({firstCollector: !filters.firstCollector})}
        >
          <span className="first-band-words">
            <strong>Be their first collector</strong>
            <span>
              Works by artists nobody has bought from on Phulhaar yet.
            </span>
          </span>
          <span className="first-band-count">
            {firstCount} {firstCount === 1 ? 'work' : 'works'}
          </span>
          <span className="first-band-switch" aria-hidden="true">
            <span />
          </span>
        </Link>
      ) : null}

      {tags.length ? (
        <div className="chips" role="list" style={{marginBottom: '1rem'}}>
          <Link
            role="listitem"
            className={`chip${filters.tag ? '' : ' active'}`}
            to={withFilter({tag: ''})}
          >
            Everything
          </Link>
          {tags.map((tag) => (
            <Link
              key={tag}
              role="listitem"
              className={`chip${filters.tag.toLowerCase() === tag.toLowerCase() ? ' active' : ''}`}
              to={withFilter({tag})}
            >
              {tag}
            </Link>
          ))}
        </div>
      ) : null}

      <Form
        // Remount when the address changes (a pill removed, filters cleared), so every control
        // shows what is really in force.
        key={catalogueHref(filters, sort)}
        method="get"
        className="facets"
        aria-label="Filter the artworks"
        onChange={(event) => void submit(event.currentTarget)}
      >
        {filters.tag ? (
          <input type="hidden" name="tag" value={filters.tag} />
        ) : null}
        {filters.colour ? (
          <input type="hidden" name="colour" value={filters.colour} />
        ) : null}
        {filters.kind ? (
          <input type="hidden" name="kind" value={filters.kind} />
        ) : null}
        <label className="facet-check">
          <input
            type="checkbox"
            name="available"
            value="1"
            defaultChecked={filters.available}
          />
          Available only
          <span className="muted"> ({facets.available})</span>
        </label>
        <FacetSelect
          name="size"
          label="Size"
          value={filters.size ?? ''}
          options={facets.size}
        />
        {shows('orientation') ? (
          <FacetSelect
            name="orientation"
            label="Orientation"
            value={filters.orientation ?? ''}
            options={facets.orientation}
          />
        ) : null}
        {/*
          Headed "Material" for sculpture, where "medium" means something else to the people who
          make it. The options narrow with the works themselves, so a kind only ever offers what
          it actually has.
        */}
        <FacetSelect
          name="medium"
          label={mediumHeadingFor(filters.kind)}
          value={filters.medium}
          options={facets.medium}
        />
        {shows('wheresits') ? (
          <FacetSelect
            name="sits"
            label="Where it sits"
            value={filters.whereItSits}
            options={WHERE_IT_SITS.map((value) => ({
              value,
              label: value,
              count: 0,
            }))}
          />
        ) : null}
        {shows('indoors') ? (
          <FacetSelect
            name="indoors"
            label="Indoors or out"
            value={filters.indoorsOutdoors}
            options={INDOORS_OUTDOORS.map((value) => ({
              value,
              label: value,
              count: 0,
            }))}
          />
        ) : null}
        <FacetSelect
          name="tradition"
          label="Tradition"
          value={filters.tradition}
          options={facets.tradition}
        />
        <div className="facet">
          <label htmlFor="sort">Sort</label>
          <select id="sort" name="sort" defaultValue={sort}>
            {Object.entries(SORTS).map(([value, {label}]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <noscript>
          <button className="btn btn-quiet" type="submit">
            Apply
          </button>
        </noscript>
      </Form>

      <div className="facet-summary" aria-live="polite">
        <p className="muted" style={{margin: 0}}>
          {pills.length
            ? `${total} of ${everything} ${everything === 1 ? 'work' : 'works'}`
            : `${total} ${total === 1 ? 'work' : 'works'}`}
        </p>
        {pills.length ? (
          <ul className="pills" aria-label="Filters in use">
            {pills.map((pill) => (
              <li key={pill.key}>
                <Link
                  className="pill"
                  to={withFilter(
                    pill.key === 'available'
                      ? {available: false}
                      : pill.key === 'size' || pill.key === 'orientation'
                        ? {[pill.key]: null}
                        : {[pill.key]: ''},
                  )}
                  aria-label={`Remove ${pill.label}`}
                >
                  {pill.label} <span aria-hidden="true">×</span>
                </Link>
              </li>
            ))}
            <li>
              <Link className="link-arrow" to={catalogueHref(NO_FILTERS, sort)}>
                Clear filters
              </Link>
            </li>
          </ul>
        ) : null}
      </div>

      <ArtworkGrid products={products} eager={8} />

      {pages > 1 ? (
        <nav className="pagination" aria-label="Pages of artworks">
          {page > 1 ? (
            <Link rel="prev" to={catalogueHref(filters, sort, page - 1)}>
              ← Previous
            </Link>
          ) : (
            <span />
          )}
          <span className="muted">
            Page {page} of {pages}
          </span>
          {page < pages ? (
            <Link rel="next" to={catalogueHref(filters, sort, page + 1)}>
              Next →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      ) : null}
      <div style={{height: '3rem'}} />
    </div>
  );
}

function FacetSelect({
  name,
  label,
  value,
  options,
}: {
  name: string;
  label: string;
  value: string;
  options: FacetOption[];
}) {
  // A chosen value stays listed even when nothing matches it any more, so it can be seen and undone.
  const list =
    value && !options.some((o) => o.value.toLowerCase() === value.toLowerCase())
      ? [{value, label: value, count: 0}, ...options]
      : options;
  return (
    <div className="facet">
      <label htmlFor={`facet-${name}`}>{label}</label>
      <select
        id={`facet-${name}`}
        name={name}
        defaultValue={value}
        disabled={!list.length}
      >
        <option value="">Any</option>
        {list.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label} ({option.count})
          </option>
        ))}
      </select>
    </div>
  );
}
