import {lazy, Suspense, useEffect, useId, useRef, useState} from 'react';
import {Form, Link, useFetcher} from 'react-router';
import {PriceOf, sized} from '~/components/ArtworkCard';
import {WallPhoto, WallPhotoPicker} from '~/components/ArtworkStage';
import {Eyebrow} from '~/components/Ornaments';
import {useSectionText} from '~/components/SectionHead';
import {useUnit} from '~/components/Units';
import {
  artistOf,
  numberOf,
  ORIENTATION_LABELS,
  PRICE_BANDS,
  SIZE_LABELS,
  type ArtworkCardData,
} from '~/lib/catalogue';
import {readingChips, readRequest} from '~/lib/feeling';
import {REFINES, type Refine} from '~/lib/feeling-search';
import {isSculpture} from '~/lib/gallery-view';
import {tooHighForHer} from '~/lib/girl';
import {SEED_TRADITIONS} from '~/lib/map';
import {handleOf, KINDS, MOODS} from '~/lib/navigation';
import {
  hangOnWall,
  idealSize,
  SPANS,
  suggestWidth,
  verdictOn,
  type Against,
} from '~/lib/wall-fit';
import type {loader as feelingLoader} from '~/routes/api.feeling';
import type {loader as galleryLoader} from '~/routes/collections.all';
import type {loader as searchLoader} from '~/routes/search';

/**
 * Find a work (brief 4.2): three ways in, for someone who does not know what they want.
 *
 * **Describe it** reads the sentence into the gallery's own vocabulary, shows that reading, and
 * ranks the works by it and by the site's own word search (`feeling-search.ts`). The search that also reads the picture itself is a service in the PJK back end
 * (brief 7) that is not built, so nothing here claims to have looked at a painting.
 *
 * **Fits a wall** is arithmetic, a drawing to scale, and a girl to give the scale away.
 *
 * **Browse** is for when none of that helps and you would rather just look.
 */

const girl = () => import('~/components/GirlScene');
const GirlInRoom = lazy(async () => ({default: (await girl()).GirlInRoom}));
const GirlOnPhoto = lazy(async () => ({default: (await girl()).GirlOnPhoto}));
const GirlOnSofa = lazy(async () => ({default: (await girl()).GirlOnSofa}));

export type Mode = 'describe' | 'wall' | 'browse';
const MODES: Array<[Mode, string]> = [
  ['describe', 'Describe it'],
  ['wall', 'Fits a wall'],
  ['browse', 'Browse'],
];

export const modeFrom = (value: string | null): Mode =>
  MODES.find(([mode]) => mode === value)?.[0] ?? 'describe';

export function FindAWork({
  start = 'describe',
  work,
  as: Heading = 'h2',
}: {
  start?: Mode;
  /** A work to hang on the wall straight away. */
  work?: Hangable | null;
  as?: 'h1' | 'h2';
}) {
  const [mode, setMode] = useState<Mode>(start);
  const written = useSectionText('Home', 'Find a work');
  const id = useId();

  return (
    <div className="wrap sec find" id="find">
      <Eyebrow>{written?.eyebrow || 'Find a work'}</Eyebrow>
      <Heading className="disp h2">
        {written?.heading ||
          'Remember a feeling, a moment or a colour? That is enough.'}
      </Heading>
      {written?.intro ? <p className="lede">{written.intro}</p> : null}
      <div className="tabs" role="tablist" aria-label="Ways to find a work">
        {MODES.map(([value, label], index) => (
          <button
            key={value}
            type="button"
            role="tab"
            id={`${id}-${value}`}
            aria-selected={mode === value}
            aria-controls={`${id}-panel`}
            tabIndex={mode === value ? 0 : -1}
            className={mode === value ? 'tab on' : 'tab'}
            onClick={() => setMode(value)}
            onKeyDown={(event) => {
              const step =
                event.key === 'ArrowRight'
                  ? 1
                  : event.key === 'ArrowLeft'
                    ? -1
                    : 0;
              if (!step) return;
              const [next] =
                MODES[(index + step + MODES.length) % MODES.length];
              setMode(next);
              document.getElementById(`${id}-${next}`)?.focus();
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div
        className="find-panel"
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-${mode}`}
      >
        {mode === 'describe' ? <Describe /> : null}
        {mode === 'wall' ? <FitsAWall start={work ?? null} /> : null}
        {mode === 'browse' ? <Browse /> : null}
      </div>
    </div>
  );
}

/** The three the design offers, which between them show what the reader can do. */
const EXAMPLES = [
  'Sunshine in my bedroom, coffee at dusk',
  'The blue one with the peacock',
  'Calm and large for a dark hallway',
];

function Describe() {
  const id = useId();
  const [asked, setAsked] = useState('');
  const [refined, setRefined] = useState<Refine[]>([]);
  const results = useFetcher<typeof feelingLoader>();
  const look = (words: string, refine: Refine[]) => {
    if (!words.trim()) return;
    const params = new URLSearchParams({q: words.trim()});
    for (const name of refine) params.append('refine', name);
    void results.load(`/api/feeling?${params.toString()}`);
  };

  const reading = readRequest(asked);
  const found = results.data?.q ? results.data : null;

  return (
    <>
      <div className="find-describe">
        <Form
          action="/search"
          method="get"
          role="search"
          className="find-ask"
          onSubmit={(event) => {
            event.preventDefault();
            look(asked, refined);
          }}
        >
          <label className="visually-hidden" htmlFor={id}>
            What should it feel like, or what do you remember?
          </label>
          <input
            id={id}
            className="field"
            name="q"
            value={asked}
            onChange={(event) => setAsked(event.target.value)}
            placeholder="the blue one with the peacock"
            autoComplete="off"
          />
          <button className="btn" type="submit">
            Search
          </button>
        </Form>
        <div className="find-try">
          <span className="rk">Try</span>
          {EXAMPLES.map((example) => (
            <button
              key={example}
              type="button"
              className={asked === example ? 'chip on' : 'chip'}
              onClick={() => {
                setAsked(example);
                look(example, refined);
              }}
            >
              {example}
            </button>
          ))}
        </div>
      </div>

      {/*
        Showing the reading is the honest part. A search that quietly guesses is impossible to
        argue with; one that says what it heard can be corrected — and the blanks tell the
        visitor what else they could say.
      */}
      {asked.trim() ? (
        <div className="find-read">
          <div>
            <h3 className="eyebrow">How we read it</h3>
            <ul className="find-read-chips plain">
              {readingChips(reading).map((chip) => (
                <li key={chip.label} className={chip.given ? 'given' : ''}>
                  <b className="rk">{chip.label}</b> {chip.value}
                </li>
              ))}
            </ul>
          </div>

          <div aria-live="polite">
            {found && results.state === 'idle' ? (
              <>
                {found.close ? null : (
                  <p>
                    {found.works.length
                      ? 'Nothing here is close to that yet. These are the nearest works, or '
                      : 'Nothing in the gallery matches that yet. Try other words, or '}
                    <Link to="/commissions">ask an artist to make it</Link> for
                    you.
                  </p>
                )}
                <ul className="find-matches plain">
                  {found.works.map(({work, label, why}) => (
                    <li key={work.id}>
                      <Link
                        className="card"
                        to={`/products/${work.handle}`}
                        prefetch="intent"
                      >
                        <span
                          className="find-pic"
                          style={
                            work.featuredImage
                              ? {
                                  backgroundImage: `url("${sized(work.featuredImage.url, 700)}")`,
                                }
                              : undefined
                          }
                        >
                          {label ? (
                            <span className="find-rank">{label}</span>
                          ) : null}
                        </span>
                        <b>{artistOf(work).name}</b>
                        <span className="ser">{work.title}</span>
                        <strong>
                          <PriceOf product={work} />
                        </strong>
                      </Link>
                      {why ? (
                        <div className="find-why">
                          <span className="eyebrow">Why it matched</span>
                          <p>{why}</p>
                        </div>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </>
            ) : results.state !== 'idle' ? (
              <p>Looking through the gallery…</p>
            ) : null}
          </div>

          <div className="find-refine">
            <span className="rk">Refine</span>
            {REFINES.map((name) => (
              <button
                key={name}
                type="button"
                className={refined.includes(name) ? 'chip on' : 'chip'}
                aria-pressed={refined.includes(name)}
                onClick={() => {
                  const next = refined.includes(name)
                    ? refined.filter((other) => other !== name)
                    : [...refined, name];
                  setRefined(next);
                  look(asked, next);
                }}
              >
                {name}
              </button>
            ))}
            {found?.works.length === 3 ? (
              <Link
                className="more"
                to={`/search?q=${encodeURIComponent(found.q)}`}
              >
                Everything with these words
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}

export interface Hangable {
  handle: string;
  title: string;
  artist: string;
  image: string;
  widthCm: number;
  heightCm: number;
}

/** A work we can hang on the drawing: one with a picture and a size, that is not a sculpture. */
export function hangable(work: ArtworkCardData): Hangable | null {
  const widthCm = numberOf(work.widthCm);
  const heightCm = numberOf(work.heightCm);
  if (!work.featuredImage || !widthCm || !heightCm) return null;
  if (isSculpture(work.productType ?? '')) return null;
  return {
    handle: work.handle,
    title: work.title,
    artist: artistOf(work).name ?? '',
    image: sized(work.featuredImage.url, 600),
    widthCm,
    heightCm,
  };
}

const canHang = (work: Hangable | null): work is Hangable => work !== null;

function FitsAWall({start}: {start: Hangable | null}) {
  const id = useId();
  const {length, size} = useUnit();
  const [against, setAgainst] = useState<Against>('furniture');
  /* One width for each, so looking at the open wall does not lose the sofa you measured. */
  const [spans, setSpans] = useState({
    furniture: SPANS.furniture.start,
    wall: SPANS.wall.start,
  });
  const [picked, setPicked] = useState(start);
  const [photo, setPhoto] = useState<File | null>(null);
  const [failed, setFailed] = useState(false);
  /* Where they have put the work on their photo, as percentages of it, once they have moved it. */
  const [put, setPut] = useState<{left: number; bottom: number} | null>(null);
  /* The seat of their sofa on the photo, and whether they have placed it yet. */
  const [seat, setSeat] = useState({at: 18, placed: false});
  /* She is drawn after the page: on the server there would be drawings without their styles. */
  const [awake, setAwake] = useState(false);
  useEffect(() => setAwake(true), []);
  const [words, setWords] = useState('');
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{x: number; y: number; from: typeof spot} | null>(null);
  const seatDrag = useRef<{y: number; at: number} | null>(null);

  const gallery = useFetcher<typeof galleryLoader>();
  const search = useFetcher<typeof searchLoader>();
  const {load: loadGallery} = gallery;
  useEffect(() => {
    void loadGallery('/collections/all');
  }, [loadGallery]);
  const {load: loadSearch} = search;
  useEffect(() => {
    if (words.trim().length < 2) return;
    const wait = setTimeout(
      () => void loadSearch(`/search?q=${encodeURIComponent(words.trim())}`),
      300,
    );
    return () => clearTimeout(wait);
  }, [loadSearch, words]);

  const span = spans[against];
  const {ideal, from, to} = suggestWidth(span, against);
  const spot = hangOnWall(picked ?? idealSize(ideal, against), against);
  const picks = (gallery.data?.products ?? [])
    .map(hangable)
    .filter(canHang)
    .slice(0, 7);
  const looking = words.trim().length >= 2 && search.data?.q === words.trim();
  const hits = looking
    ? (search.data?.works ?? [])
        .map(({work}) => hangable(work))
        .filter(canHang)
        .slice(0, 4)
    : [];
  const share = (cm: number) => `${(cm / 5).toFixed(1)}%`;
  const plain = (cm: number) => length(cm, {asFeet: false});
  // The drawing hangs the newest work at the suggested size until somebody picks one.
  const shown = picked?.image ?? picks[0]?.image;

  const hung = {...spot, ...(photo ? put : null)};
  const within = (value: number, most: number) =>
    Math.max(0, Math.min(most, value));
  const place = (left: number, bottom: number) =>
    setPut({
      left: within(left, 100 - spot.width),
      bottom: within(bottom, 100 - spot.height),
    });
  const nudge = (x: number, y: number) => place(hung.left + x, hung.bottom + y);
  const seatTo = (at: number) =>
    setSeat({at: Math.max(6, Math.min(70, at)), placed: true});
  const drop = () => {
    setPhoto(null);
    setPut(null);
    setSeat({at: 18, placed: false});
  };
  const onSofa = photo !== null && against === 'furniture';

  return (
    <div className="fit">
      <div className="fit-say">
        <div className="chips">
          {(
            [
              ['furniture', 'Above a sofa, bed or console'],
              ['wall', 'On an open wall'],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={against === value ? 'chip on' : 'chip'}
              aria-pressed={against === value}
              onClick={() => setAgainst(value)}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="fit-width" htmlFor={id}>
          {against === 'furniture'
            ? 'Width of the sofa, bed or console'
            : 'Width of the open wall'}
          <span className="disp">{plain(span)}</span>
        </label>
        <input
          id={id}
          className="rng"
          type="range"
          min={SPANS[against].min}
          max={SPANS[against].max}
          step="10"
          value={span}
          aria-valuetext={plain(span)}
          onChange={(event) =>
            setSpans({...spans, [against]: Number(event.target.value)})
          }
        />
        <p role="status">
          {against === 'furniture'
            ? `A common rule of thumb is a work about two-thirds the width of the furniture below it. Here, that is about ${plain(ideal)} wide.`
            : `A common rule of thumb is a work that fills about two-thirds to three-quarters of the open wall. Here, that is ${plain(from)} to ${plain(to)} wide.`}
        </p>
        <p className="fit-hang">
          {against === 'furniture'
            ? `Hang it with its lower edge about ${plain(15)} to ${plain(20)} above the top of the furniture.`
            : `Hang it so its centre sits about ${plain(145)} to ${plain(152)} from the floor.`}
        </p>
        <Link
          className="btn"
          to={`/collections/all?wmin=${Math.round(ideal * 0.85)}&w=${Math.round(ideal * 1.15)}`}
        >
          Show works around {plain(ideal)} wide
        </Link>
        <p className="fit-note">
          These are common rules of thumb from interior designers, not fixed
          rules. The girl is about {plain(110)} tall, to give a sense of scale.
        </p>
      </div>

      <div className="fit-see">
        <div
          className={[
            'fit-stage',
            photo ? 'photo' : '',
            onSofa ? (seat.placed ? 'pf' : 'pseat') : '',
          ]
            .filter(Boolean)
            .join(' ')}
          ref={stage}
          role="img"
          aria-label={
            picked
              ? `${picked.title}, ${size(picked)}, drawn to scale ${against === 'furniture' ? `above furniture ${plain(span)} wide` : `on ${plain(span)} of open wall`}`
              : `A work about ${plain(ideal)} wide, drawn to scale`
          }
        >
          {photo && !failed ? (
            <WallPhoto
              photo={photo}
              className="fit-photo"
              onFail={() => setFailed(true)}
            />
          ) : (
            <span className="fit-floor" />
          )}
          {against === 'wall' ? (
            <span
              className="fit-span"
              style={{left: share((500 - span) / 2), width: share(span)}}
            >
              <span>{plain(span)} of open wall</span>
            </span>
          ) : photo ? null : (
            <span
              className="fit-sofa"
              style={{left: share((500 - span) / 2), width: share(span)}}
            >
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
            </span>
          )}
          {picked ? (
            <span
              className="fit-ideal"
              style={{
                left: share((500 - ideal) / 2),
                width: share(ideal),
                bottom: `${spot.bottom}%`,
                height: `${spot.height}%`,
              }}
            >
              <span>Suggested width</span>
            </span>
          ) : null}
          <span
            className={photo ? 'fit-art artdrag' : 'fit-art'}
            style={{
              left: `${hung.left}%`,
              bottom: `${hung.bottom}%`,
              width: `${spot.width}%`,
              height: `${spot.height}%`,
              backgroundImage: shown ? `url("${shown}")` : undefined,
            }}
            onPointerDown={(event) => {
              if (!photo) return;
              drag.current = {x: event.clientX, y: event.clientY, from: hung};
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => {
              const rect = stage.current?.getBoundingClientRect();
              if (!drag.current || !rect) return;
              const {x, y, from} = drag.current;
              place(
                from.left + ((event.clientX - x) / rect.width) * 100,
                from.bottom + ((y - event.clientY) / rect.height) * 100,
              );
            }}
            onPointerUp={() => (drag.current = null)}
            onPointerCancel={() => (drag.current = null)}
          >
            <span>{picked ? size(picked) : `About ${plain(ideal)}`}</span>
          </span>
          {awake ? (
            <Suspense fallback={null}>
              {!photo ? (
                <GirlInRoom
                  key={against}
                  against={against}
                  span={span}
                  work={hung}
                />
              ) : onSofa && seat.placed ? (
                <GirlOnSofa work={hung} seat={seat.at} />
              ) : (
                <GirlOnPhoto work={hung} />
              )}
            </Suspense>
          ) : null}
          {onSofa ? (
            <span
              className="seatln"
              style={{bottom: `${seat.at}%`}}
              onPointerDown={(event) => {
                seatDrag.current = {y: event.clientY, at: seat.at};
                event.currentTarget.setPointerCapture(event.pointerId);
                seatTo(seat.at);
              }}
              onPointerMove={(event) => {
                const rect = stage.current?.getBoundingClientRect();
                if (!seatDrag.current || !rect) return;
                const {y, at} = seatDrag.current;
                seatTo(at + ((y - event.clientY) / rect.height) * 100);
              }}
              onPointerUp={() => (seatDrag.current = null)}
              onPointerCancel={() => (seatDrag.current = null)}
            >
              <span>Drag this line onto your sofa’s seat</span>
            </span>
          ) : null}
        </div>

        {picks.length ? (
          <>
            <h3 className="rk">Try a work from the gallery</h3>
            <div className="fit-picks">
              <button
                type="button"
                className="pk ideal"
                aria-pressed={picked === null}
                onClick={() => setPicked(null)}
              >
                Ideal
              </button>
              {picks.map((work) => (
                <button
                  key={work.handle}
                  type="button"
                  className="pk"
                  aria-pressed={picked?.handle === work.handle}
                  aria-label={`${work.title}, ${size(work)}`}
                  title={`${work.title}, ${size(work)}`}
                  style={{backgroundImage: `url("${work.image}")`}}
                  onClick={() => setPicked(work)}
                />
              ))}
            </div>
            <label className="rk" htmlFor={`${id}-find`}>
              Or find a work by SKU, title or artist
            </label>
            <input
              id={`${id}-find`}
              className="field"
              type="search"
              autoComplete="off"
              placeholder="For example PHU-AC-AN or Gond"
              value={words}
              onChange={(event) => setWords(event.target.value)}
            />
            {hits.map((work) => (
              <button
                key={work.handle}
                type="button"
                className="wsku"
                onClick={() => {
                  setPicked(work);
                  setWords('');
                }}
              >
                <span
                  className="wsw"
                  style={{backgroundImage: `url("${work.image}")`}}
                />
                <span>
                  <b>{work.title}</b>
                  <small>
                    {work.artist} · {size(work)}
                  </small>
                </span>
                <strong>Hang it</strong>
              </button>
            ))}
            {looking && hits.length === 0 ? (
              <p className="fit-hang">
                No work with a size matches that. Check the SKU on the
                certificate, or try an artist or tradition.
              </p>
            ) : null}
          </>
        ) : null}
        <p className="fit-pick" role="status">
          {picked ? (
            <>
              <Link className="ser" to={`/products/${picked.handle}`}>
                {picked.title}
              </Link>
              {picked.artist ? `, ${picked.artist}` : ''} · {size(picked)}.{' '}
              <b>{verdictOn(picked.widthCm, span, against)}</b>
            </>
          ) : (
            `Showing the suggested size, about ${plain(ideal)} wide.`
          )}
        </p>

        <div className="fit-own">
          <WallPhotoPicker
            className="btn ghost wup"
            onPick={(file) => {
              setFailed(false);
              setPhoto(file);
            }}
          >
            Use a photo of your wall
          </WallPhotoPicker>
          {photo ? (
            <>
              <button type="button" className="more" onClick={drop}>
                Remove photo
              </button>
              <div className="fit-nudge">
                <b>Drag the painting to place it, or nudge it</b>
                {(
                  [
                    ['←', 'Move left', -2, 0],
                    ['→', 'Move right', 2, 0],
                    ['↑', 'Move up', 0, 2],
                    ['↓', 'Move down', 0, -2],
                  ] as const
                ).map(([sign, label, x, y]) => (
                  <button
                    key={label}
                    type="button"
                    className="chip"
                    aria-label={label}
                    onClick={() => nudge(x, y)}
                  >
                    {sign}
                  </button>
                ))}
                <button
                  type="button"
                  className="more"
                  onClick={() => setPut(null)}
                >
                  Reset position
                </button>
              </div>
              {tooHighForHer(hung.bottom) ? (
                <p className="fit-note" role="status">
                  That one is a little high for her.
                </p>
              ) : null}
              {onSofa ? (
                <div className="fit-nudge">
                  <b>Your sofa’s seat</b>
                  <button
                    type="button"
                    className="chip"
                    aria-label="Move the seat line up"
                    onClick={() => seatTo(seat.at + 2)}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="chip"
                    aria-label="Move the seat line down"
                    onClick={() => seatTo(seat.at - 2)}
                  >
                    ↓
                  </button>
                  <span className="fit-note">
                    {seat.placed
                      ? 'She sits wherever the green line is.'
                      : 'Place the line on your sofa’s seat and she will sit on it. Until then she waits on the floor.'}
                  </span>
                </div>
              ) : null}
            </>
          ) : null}
          {failed ? (
            <p role="alert">
              We could not open that photo. A JPEG or PNG works best.
            </p>
          ) : null}
          <p className="fit-note">
            Your photo stays on your device. Take it straight on, so that it
            shows about {plain(500)} of wall from side to side. The scale is
            approximate.
          </p>
        </div>
      </div>
    </div>
  );
}

function Browse() {
  const pick = (
    label: string,
    name: string,
    any: string,
    options: Array<{value: string; label: string}>,
  ) => (
    <select className="sel" name={name} aria-label={label} defaultValue="">
      <option value="">{any}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
  const labelled = (labels: Record<string, string>) =>
    Object.entries(labels).map(([value, label]) => ({value, label}));

  return (
    <Form method="get" action="/collections/all" className="find-browse">
      {pick(
        'Kind of work',
        'kind',
        'Any kind of work',
        KINDS.map((kind) => ({value: kind.slug, label: kind.label})),
      )}
      {pick(
        'Tradition',
        'tradition',
        'Any tradition',
        SEED_TRADITIONS.map(({name}) => ({value: handleOf(name), label: name})),
      )}
      {pick(
        'Price',
        'price',
        'Any price',
        Object.entries(PRICE_BANDS).map(([value, {label}]) => ({value, label})),
      )}
      {pick('Size', 'size', 'Any size', labelled(SIZE_LABELS))}
      {pick(
        'Mood',
        'mood',
        'Any mood',
        MOODS.map((mood) => ({value: handleOf(mood), label: mood})),
      )}
      {pick('Shape', 'orientation', 'Any shape', labelled(ORIENTATION_LABELS))}
      <button className="btn" type="submit">
        Show works
      </button>
    </Form>
  );
}
