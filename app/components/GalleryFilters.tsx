import {useState} from 'react';
import {Link, useNavigate} from 'react-router';
import {UnitSwitch, useUnit} from '~/components/Units';
import {
  ABOVE_LABELS,
  catalogueHref,
  CLOSER_LABELS,
  NO_FILTERS,
  shareOf,
  toggled,
  type Above,
  type CatalogueFacets,
  type CatalogueFilters,
  type Closer,
  type FacetOption,
  type ListFacet,
  type SortName,
} from '~/lib/catalogue';
import {
  clearFiltersForKind,
  facetsForKind,
  mediumHeadingFor,
  type FacetGroup,
} from '~/lib/gallery-view';
import {fromInputValue, toInputValue} from '~/lib/measure';
import {MOODS, SEASONS} from '~/lib/navigation';

const MOOD_COLOURS = [
  '#C5414D',
  '#E39A2D',
  '#2F5E9E',
  '#6B4C9A',
  '#C99A2E',
  '#B3242E',
  '#0E5E5A',
  '#E57AA0',
];

const ORIENTATION_SHAPES: Record<string, [string, string]> = {
  portrait: ['16px', '22px'],
  landscape: ['24px', '16px'],
  square: ['20px', '20px'],
};

/**
 * The gallery's filters, down the left of the works.
 *
 * Every choice is a link to the gallery with that one thing changed, so a filtered view can be
 * shared, the back button undoes one step, and all of it works before the page's script arrives.
 */
export function GalleryFilters({
  filters,
  facets,
  sort,
  season,
  traditionCount,
  onOpenMap,
}: {
  filters: CatalogueFilters;
  facets: CatalogueFacets;
  sort: SortName;
  /** The ritu it is today, which the list marks "now". */
  season: string;
  traditionCount: number;
  onOpenMap: () => void;
}) {
  const groups = new Set<FacetGroup>(facetsForKind(filters.kind));
  const {length} = useUnit();
  const to = (change: Partial<CatalogueFilters>) =>
    catalogueHref({...filters, ...change}, sort);

  const checks = (
    key: ListFacet | 'size' | 'price' | 'framing',
    labelOf: (option: FacetOption) => string = (option) => option.label,
  ) =>
    facets[key].map((option) => (
      <Check
        key={option.value}
        on={(filters[key] as string[]).includes(option.value)}
        to={to({[key]: toggled(filters[key] as string[], option.value)})}
        count={option.count}
      >
        {labelOf(option)}
      </Check>
    ));

  const sizes =
    filters.size.length +
    [filters.maxWidth, filters.maxHeight, filters.aboveWidth].filter(Boolean)
      .length;
  const chosen = filters.tradition.length;

  return (
    <aside className="grail" aria-label="Filters">
      <div className="fgroup fplace">
        <span className="rk">Place</span>
        <button type="button" className="plopen" onClick={onOpenMap}>
          <img
            className="plmini"
            src="/map/india-mini.svg"
            alt=""
            width="54"
            height="62"
          />
          <span>
            <b>Explore the map</b>
            <i>
              {chosen
                ? `${chosen} ${chosen === 1 ? 'place' : 'places'} chosen`
                : `${traditionCount} traditions, from Ladakh to Kerala`}
            </i>
          </span>
          <span className="plgo" aria-hidden="true">
            →
          </span>
        </button>
        {chosen ? (
          <div className="plchips">
            {filters.tradition.map((name) => (
              <Link
                key={name}
                className="plchip"
                preventScrollReset
                to={to({tradition: toggled(filters.tradition, name)})}
                aria-label={`Remove ${name}`}
              >
                {name}
                <span aria-hidden="true">×</span>
              </Link>
            ))}
          </div>
        ) : null}
      </div>

      <Group title="Mood" count={filters.mood.length}>
        <div className="moods">
          {facets.mood.map((option) => {
            const on = filters.mood.includes(option.value);
            const at = (MOODS as readonly string[]).indexOf(option.value);
            return (
              <Link
                key={option.value}
                className={`mood${on ? ' on' : ''}`}
                style={{
                  ['--mc' as string]:
                    MOOD_COLOURS[at < 0 ? 0 : at % MOOD_COLOURS.length],
                }}
                aria-current={on ? 'true' : undefined}
                preventScrollReset
                to={to({mood: toggled(filters.mood, option.value)})}
              >
                <i aria-hidden="true" />
                {option.label}
                <span className="mn">{option.count}</span>
              </Link>
            );
          })}
        </div>
      </Group>

      <Group title="Occasion" count={filters.occasion.length}>
        {checks('occasion')}
      </Group>

      <Group title="Season" count={filters.season.length}>
        {checks('season', (option) => {
          const gloss = SEASONS.find((s) => s.name === option.value)?.gloss;
          return `${option.label}${gloss ? `, ${gloss}` : ''}${
            option.value === season ? ' · now' : ''
          }`;
        })}
      </Group>

      {facets.medium.length ? (
        <Group
          title={mediumHeadingFor(filters.kind)}
          count={filters.medium.length}
        >
          {checks('medium')}
        </Group>
      ) : null}

      {groups.has('surface') && facets.surface.length ? (
        <Group title="Surface" count={filters.surface.length}>
          {checks('surface')}
        </Group>
      ) : null}

      {groups.has('wheresits') ? (
        <Group title="Where it sits" count={filters.whereItSits.length}>
          {checks('whereItSits')}
        </Group>
      ) : null}
      {groups.has('indoors') ? (
        <Group title="Indoors or out" count={filters.indoorsOutdoors.length}>
          {checks('indoorsOutdoors')}
        </Group>
      ) : null}

      <Group title="Size and dimensions" count={sizes}>
        <div className="funits">
          <span className="fsub">Show sizes in</span>
          <UnitSwitch />
        </div>
        {checks('size')}
        <span className="fsub">Largest size</span>
        <div className="fdims">
          <Dimension
            label="Width"
            value={filters.maxWidth}
            hrefFor={(maxWidth) => to({maxWidth})}
          />
          <Dimension
            label="Height"
            value={filters.maxHeight}
            hrefFor={(maxHeight) => to({maxHeight})}
          />
        </div>
        <span className="fhint">
          {filters.maxWidth || filters.maxHeight
            ? `Up to ${[
                filters.maxWidth ? `${length(filters.maxWidth)} wide` : '',
                filters.maxHeight ? `${length(filters.maxHeight)} high` : '',
              ]
                .filter(Boolean)
                .join(' and ')}.`
            : 'Works no larger than this.'}
        </span>
        {groups.has('fitsabove') ? (
          <div className="fitwrap">
            <FitsAbove filters={filters} to={to} />
          </div>
        ) : null}
      </Group>

      {groups.has('orientation') ? (
        <Group title="Orientation" count={filters.orientation.length}>
          <div className="oris">
            {facets.orientation.map((option) => {
              const value =
                option.value as CatalogueFilters['orientation'][number];
              const on = filters.orientation.includes(value);
              const [width, height] = ORIENTATION_SHAPES[value];
              return (
                <Link
                  key={value}
                  className={`ori${on ? ' on' : ''}`}
                  aria-current={on ? 'true' : undefined}
                  preventScrollReset
                  to={to({orientation: toggled(filters.orientation, value)})}
                >
                  <span
                    className="oshape"
                    aria-hidden="true"
                    style={{width, height}}
                  />
                  {option.label}
                </Link>
              );
            })}
          </div>
        </Group>
      ) : null}

      <Group
        title="Price"
        count={filters.price.length + (filters.available ? 1 : 0)}
      >
        {checks('price')}
        <Check
          on={filters.available}
          to={to({available: !filters.available})}
          count={facets.available}
        >
          Available now
        </Check>
      </Group>

      {facets.colour.length ? (
        <Group title="Colour" count={filters.colour.length}>
          <div className="sws">
            {facets.colour.map((option) => {
              const on = filters.colour.includes(option.value);
              return (
                <Link
                  key={option.value}
                  className={`sw${on ? ' on' : ''}`}
                  title={option.label}
                  aria-label={`${option.label}, ${option.count} ${
                    option.count === 1 ? 'work' : 'works'
                  }`}
                  aria-current={on ? 'true' : undefined}
                  preventScrollReset
                  to={to({colour: toggled(filters.colour, option.value)})}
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
          <span className="fhint">
            {filters.colour.length
              ? filters.colour.join(', ')
              : 'The colours in the works, as our team names them'}
          </span>
        </Group>
      ) : null}

      {groups.has('framing') ? (
        <Group title="Framing and hanging" count={filters.framing.length}>
          {checks('framing')}
        </Group>
      ) : null}

      <Group title="A closer look" count={filters.closer.length}>
        {facets.closer.map((option) => {
          const value = option.value as Closer;
          return (
            <Check
              key={value}
              on={filters.closer.includes(value)}
              to={to({closer: toggled(filters.closer, value)})}
              count={option.count}
              hint={CLOSER_LABELS[value].hint}
            >
              {option.label}
            </Check>
          );
        })}
      </Group>

      <Group title="What’s in the work" count={filters.subject.length}>
        {checks('subject')}
      </Group>

      <div className="fclear">
        <Link
          className="btn ghost"
          preventScrollReset
          to={catalogueHref(
            clearFiltersForKind(NO_FILTERS, filters.kind),
            sort,
          )}
        >
          Clear all filters
        </Link>
      </div>
    </aside>
  );
}

function Group({
  title,
  count,
  children,
}: {
  title: string;
  /** How many choices are on inside it, shown while it is closed. */
  count: number;
  children: React.ReactNode;
}) {
  return (
    <details className="fgroup facc">
      <summary className="fhd">
        <span className="fht">{title}</span>
        {count ? (
          <span className="fcnt on">
            {count}
            <span className="visually-hidden"> chosen</span>
          </span>
        ) : null}
        <svg
          className="fchev"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </summary>
      <div className="fbd">{children}</div>
    </details>
  );
}

function Check({
  on,
  to,
  count,
  hint,
  children,
}: {
  on: boolean;
  to: string;
  count: number;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      className={`fchk${hint ? ' fhas' : ''}${on ? ' on' : ''}`}
      aria-current={on ? 'true' : undefined}
      preventScrollReset
      to={to}
    >
      <span className="fbox" aria-hidden="true" />
      {hint ? (
        <span className="flab2">
          <b>{children}</b>
          <small>{hint}</small>
        </span>
      ) : (
        children
      )}
      <span className="fn">{count}</span>
    </Link>
  );
}

/** A length typed in the visitor's own unit, applied when they press Enter or move on. */
function LengthInput({
  value,
  label,
  placeholder,
  hrefFor,
}: {
  value: number | null;
  label?: string;
  placeholder: string;
  hrefFor: (cm: number | null) => string;
}) {
  const {unit} = useUnit();
  const navigate = useNavigate();
  const shown = toInputValue(value, unit);
  const apply = (raw: string) => {
    if (raw === shown) return;
    const typed = fromInputValue(raw, unit);
    void navigate(hrefFor(typed ? Math.round(typed) : null), {
      preventScrollReset: true,
    });
  };
  return (
    <input
      // A new unit, or a filter cleared elsewhere, starts the box again from the real value.
      key={`${unit}-${shown}`}
      className="field"
      type="number"
      min="1"
      inputMode="numeric"
      placeholder={placeholder}
      aria-label={label}
      defaultValue={shown}
      onBlur={(event) => apply(event.currentTarget.value)}
      onKeyDown={(event) => {
        if (event.key === 'Enter') apply(event.currentTarget.value);
      }}
    />
  );
}

function Dimension({
  label,
  value,
  hrefFor,
}: {
  label: string;
  value: number | null;
  hrefFor: (cm: number | null) => string;
}) {
  const {unit} = useUnit();
  return (
    <label>
      {label}, {unit}
      <LengthInput value={value} placeholder="Any" hrefFor={hrefFor} />
    </label>
  );
}

function FitsAbove({
  filters,
  to,
}: {
  filters: CatalogueFilters;
  to: (change: Partial<CatalogueFilters>) => string;
}) {
  const {unit} = useUnit();
  const navigate = useNavigate();
  const [above, setAbove] = useState<Above>(filters.above);
  return (
    <>
      <span className="fsub">Fits above</span>
      <div className="fitt" role="group" aria-label="What it will hang above">
        {(Object.keys(ABOVE_LABELS) as Above[]).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={above === option}
            onClick={() => {
              setAbove(option);
              // With a width already given, the choice changes the works at once.
              if (filters.aboveWidth)
                void navigate(to({above: option}), {preventScrollReset: true});
            }}
          >
            {ABOVE_LABELS[option]}
          </button>
        ))}
      </div>
      <div className="fitw">
        <LengthInput
          value={filters.aboveWidth}
          label={`Width of your ${above}, ${unit}`}
          placeholder={`Width of your ${above}`}
          hrefFor={(aboveWidth) => to({above, aboveWidth})}
        />
        <span>{unit}</span>
      </div>
      <span className="fhint">
        {shareOf(above) < 0.7
          ? `Shows works up to about two-thirds the width of your ${above}, a common guide for hanging above furniture.`
          : 'Shows works no wider than about three-quarters of your wall, a common guide for an open wall.'}
      </span>
    </>
  );
}
