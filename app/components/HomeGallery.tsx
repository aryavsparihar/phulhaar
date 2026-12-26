import {useState} from 'react';
import {Link, useFetcher} from 'react-router';
import {ArtworkGrid, sized} from '~/components/ArtworkCard';
import {Arrow} from '~/components/Ornaments';
import {useGarland} from '~/components/SaveWork';
import {SectionHead} from '~/components/SectionHead';
import {
  activeFilters,
  catalogueHref,
  NO_FILTERS,
  SORTS,
  toggled,
  type ArtworkCardData,
  type CatalogueFacets,
  type CatalogueFilters,
  type SortName,
} from '~/lib/catalogue';
import type {loader as galleryLoader} from '~/routes/collections.all';

const SHOWN = 8;

/**
 * The gallery on Home: eight works, with price and colour down the side.
 *
 * Each choice is a link to the gallery itself with that filter on, so it works without script and
 * can be opened in a new tab. With script, the same address is asked for its works and they are
 * hung here instead, so nobody is taken off the page for trying a colour.
 */
export function HomeGallery({
  works,
  facets,
}: {
  works: ArtworkCardData[];
  facets: Pick<CatalogueFacets, 'price' | 'colour'>;
}) {
  const [filters, setFilters] = useState<CatalogueFilters>(NO_FILTERS);
  const [sort, setSort] = useState<SortName>('newest');
  const found = useFetcher<typeof galleryLoader>();
  const {works: saved} = useGarland();

  const untouched = sort === 'newest' && activeFilters(filters).length === 0;
  const shown =
    untouched || !found.data ? works : found.data.products.slice(0, SHOWN);
  const total = untouched ? null : (found.data?.total ?? null);

  const choose = (next: CatalogueFilters, by: SortName = sort) => {
    setFilters(next);
    setSort(by);
    void found.load(catalogueHref(next, by));
  };
  const to = (next: CatalogueFilters) => ({
    to: catalogueHref(next, sort),
    onClick: (event: React.MouseEvent) => {
      // Opening it in a new tab still opens the gallery.
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      choose(next);
    },
  });

  return (
    <div className="wide sec stack hgal">
      <SectionHead
        page="Home"
        section="The gallery"
        eyebrow="The gallery"
        heading="Every work here is the only one of its kind"
      >
        <div className="hgal-tools">
          <label>
            Sort{' '}
            <select
              className="sel"
              value={sort}
              onChange={(event) =>
                choose(filters, event.target.value as SortName)
              }
            >
              {Object.entries(SORTS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <Link className="more" to="/collections/all">
            Browse the whole gallery <Arrow />
          </Link>
        </div>
      </SectionHead>
      <div className="hgal-in">
        <aside className="grail" aria-label="Narrow the works on this page">
          <h3 className="rk">Narrow it down</h3>
          {activeFilters(filters).length ? (
            <div className="fgroup">
              <span className="rk">Showing</span>
              <div className="chips">
                {activeFilters(filters).map((pill) => (
                  <Link
                    key={`${pill.key}${pill.label}`}
                    className="chip on"
                    aria-label={`Remove ${pill.label}`}
                    {...to({...filters, ...pill.without})}
                  >
                    {pill.label} <span aria-hidden="true">×</span>
                  </Link>
                ))}
              </div>
              <Link className="more" {...to(NO_FILTERS)}>
                Clear all
              </Link>
            </div>
          ) : null}
          <div className="fgroup">
            <span className="rk">Price</span>
            <div className="hgal-prices">
              {facets.price.map((option) => {
                const value = option.value as CatalogueFilters['price'][number];
                const on = filters.price.includes(value);
                return (
                  <Link
                    key={value}
                    className={on ? 'chip on' : 'chip'}
                    aria-current={on ? 'true' : undefined}
                    {...to({...filters, price: toggled(filters.price, value)})}
                  >
                    {option.label}
                  </Link>
                );
              })}
            </div>
          </div>
          {facets.colour.length ? (
            <div className="fgroup">
              <span className="rk">Colour</span>
              <div className="sws">
                {facets.colour.map((option) => {
                  const on = filters.colour.includes(option.value);
                  return (
                    <Link
                      key={option.value}
                      className={on ? 'sw on' : 'sw'}
                      title={option.label}
                      aria-label={option.label}
                      aria-current={on ? 'true' : undefined}
                      {...to({
                        ...filters,
                        colour: toggled(filters.colour, option.value),
                      })}
                    >
                      <span
                        style={{
                          background:
                            option.swatch ??
                            'conic-gradient(#b3242e,#e39a2d,#2f5e9e,#6b4c9a,#b3242e)',
                        }}
                      />
                    </Link>
                  );
                })}
              </div>
            </div>
          ) : null}
          {saved?.length ? (
            <div className="fgroup">
              <span className="rk">Your garland</span>
              <span className="gbeads" aria-hidden="true">
                {saved.slice(0, 5).map((work) => (
                  <span
                    key={work.handle}
                    className="gbead"
                    style={
                      work.image
                        ? {backgroundImage: `url("${sized(work.image, 120)}")`}
                        : undefined
                    }
                  />
                ))}
              </span>
              <span>
                {saved.length} {saved.length === 1 ? 'work' : 'works'} saved
              </span>
              <Link className="more" to="/garland">
                See your garland <Arrow />
              </Link>
            </div>
          ) : null}
          <div className="fgroup">
            <Link className="btn ghost" to={catalogueHref(filters, sort)}>
              More filters
            </Link>
          </div>
        </aside>
        <div className="hgal-works" aria-busy={found.state !== 'idle'}>
          <p className="visually-hidden" aria-live="polite">
            {total === null
              ? ''
              : `${total} ${total === 1 ? 'work' : 'works'} found`}
          </p>
          {shown.length || untouched ? (
            <ArtworkGrid products={shown} eager={0} full />
          ) : (
            <p className="lede">
              Nothing in the gallery matches that yet.{' '}
              <Link {...to(NO_FILTERS)}>Show every work</Link>
            </p>
          )}
          <Link className="btn ghost" to={catalogueHref(filters, sort)}>
            {total !== null && total > SHOWN
              ? `See all ${total} works`
              : 'See all works'}
          </Link>
        </div>
      </div>
    </div>
  );
}
