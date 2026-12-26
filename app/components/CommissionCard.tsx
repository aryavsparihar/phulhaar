import {useEffect, useId, useRef, useState} from 'react';
import {useFetcher, useLocation, useRouteLoaderData} from 'react-router';
import {sized} from '~/components/ArtworkCard';
import {TiedKnot} from '~/components/FollowArtist';
import {useGarland} from '~/components/SaveWork';
import type {ArtistFace} from '~/lib/artists';
import {readFollows} from '~/lib/follows';
import {
  commissionMailto,
  EMPTY_COMMISSION,
  type CommissionRequest,
} from '~/lib/request-mail';
import type {loader as commissionLoader} from '~/routes/commissions';
import type {RootLoader} from '~/root';

/**
 * "Ask for a commission" (brief 5): a letter in two steps, opened over whatever page you were on.
 *
 * Step one is who should make it, step two the idea; going back keeps everything already typed.
 * Nothing here is stored or sent by the site. The last step writes the letter out and hands it to
 * the visitor's own email, so what the page says has happened is always what has happened.
 */

const TRADITIONS = [
  'Madhubani',
  'Gond',
  'Pattachitra',
  'Pichwai',
  'Warli',
  'Contemporary',
];
const CHANGES = [
  'Size',
  'Colours',
  'Subject or details',
  'Medium or surface',
  'Something else',
];
const SIZES = [
  'Small, up to 50 cm',
  'Medium, 50 to 100 cm',
  'Large, over 100 cm',
  'Not sure yet',
];
const BUDGETS = [
  'Open to suggestion',
  'Under ₹25,000',
  '₹25,000 to ₹75,000',
  '₹75,000 to ₹2,00,000',
  'Over ₹2,00,000',
];

const WHO: Array<{
  key: CommissionRequest['who'];
  title: string;
  line: string;
  icon: string[];
}> = [
  {
    key: 'artist',
    title: 'An artist I love',
    line: 'Someone whose work you already know',
    icon: [
      'M21.5 4.5l6 6-11 11-6-6z',
      'M10.5 15.5c-3 0-5 2-5 5 0 2.5-1 4-2.5 5 4.5.8 10.5-.4 10.5-5',
    ],
  },
  {
    key: 'style',
    title: 'A style I love',
    line: 'A tradition, or a work you saved',
    icon: [
      'M16 6c3 3.5 3.5 9 0 15-3.5-6-3-11.5 0-15z',
      'M15 21c-4.5-.5-8-3.5-9.5-8.5 4.5.3 7.5 2.6 9 6',
      'M17 21c4.5-.5 8-3.5 9.5-8.5-4.5.3-7.5 2.6-9 6',
      'M6 25c6 1.5 14 1.5 20 0',
    ],
  },
  {
    key: 'help',
    title: 'Help me choose',
    line: 'We suggest artists who suit your idea',
    icon: [
      'M14 4c.8 5.5 2.5 7.2 8 8-5.5.8-7.2 2.5-8 8-.8-5.5-2.5-7.2-8-8 5.5-.8 7.2-2.5 8-8z',
      'M24 19c.4 2.6 1.4 3.6 4 4-2.6.4-3.6 1.4-4 4-.4-2.6-1.4-3.6-4-4 2.6-.4 3.6-1.4 4-4z',
    ],
  },
];

function askingFor(asked: CommissionRequest | null): string {
  if (asked?.who !== 'artist' || !asked.artist) {
    return 'Ask our artists for a work';
  }
  return asked.make === 'version'
    ? `Ask ${asked.artist} for a new version`
    : `Ask ${asked.artist} for a work`;
}

function ideaFor(asked: CommissionRequest): string {
  if (asked.who === 'artist') {
    return asked.make === 'version'
      ? 'The same scene, but about 120 cm wide for our dining room wall, in softer greens'
      : 'In their style, a lotus pond in deep blues for our stairwell';
  }
  return asked.who === 'style' && asked.style
    ? `A ${asked.style} wedding procession for our living room, with our family in it`
    : 'A portrait of our old house in Pahari style, as we remember it';
}

export function CommissionCard({
  artists,
  startArtist = '',
  startWork = '',
  onClose,
  as: Heading = 'h2',
}: {
  artists: ArtistFace[];
  startArtist?: string;
  /** A work a new version is wanted of. */
  startWork?: string;
  /** Closes the card where it is open over a page; a page of its own has nothing to close. */
  onClose?: () => void;
  as?: 'h1' | 'h2';
}) {
  const id = useId();
  const email =
    useRouteLoaderData<RootLoader>('root')?.enquiryEmail ?? 'hello@pjk.co.in';
  const saved = useGarland().works ?? [];
  const [asked, setAsked] = useState<CommissionRequest>({
    ...EMPTY_COMMISSION,
    who: startArtist ? 'artist' : 'help',
    artist: startArtist,
    make: startWork ? 'version' : 'new',
    versionOf: startWork,
  });
  const [chosen, setChosen] = useState(Boolean(startArtist));
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [problem, setProblem] = useState('');
  const card = useRef<HTMLDivElement>(null);
  const set = (change: Partial<CommissionRequest>) => {
    setAsked((now) => ({...now, ...change}));
    setProblem('');
  };

  // A new step starts at its own beginning, for the eye and for a screen reader.
  const lastStep = useRef(step);
  useEffect(() => {
    if (lastStep.current === step) return;
    lastStep.current = step;
    card.current
      ?.querySelector<HTMLElement>(
        step === 2 ? 'textarea' : step === 3 ? '.btn' : '[aria-pressed="true"]',
      )
      ?.focus();
  }, [step]);

  const stop = (words: string, selector: string) => {
    setProblem(words);
    card.current?.querySelector<HTMLElement>(selector)?.focus();
  };

  function next() {
    if (!chosen) {
      return stop(
        'Pick one of the three so we know where to start.',
        '.cmtile',
      );
    }
    if (asked.who === 'artist' && asked.artist.trim().length < 2) {
      return stop(
        'Tell us the name of the artist you have in mind.',
        '[role="combobox"]',
      );
    }
    if (
      asked.who === 'artist' &&
      asked.make === 'version' &&
      asked.versionOf.trim().length < 2
    ) {
      return stop(
        'Tell us which of their works you would like a version of.',
        '.cmver input',
      );
    }
    if (asked.who === 'style' && !asked.style && !asked.likeSaved) {
      return stop(
        'Pick a tradition or a saved work you like.',
        '.cmpanel .cmchip',
      );
    }
    setProblem('');
    setStep(2);
  }

  function finish() {
    if (asked.idea.trim().length < 8) {
      return stop(
        'Tell us a little about the work you have in mind.',
        'textarea',
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(asked.email.trim())) {
      return stop(
        'Add an email so we can write back to you.',
        'input[type="email"]',
      );
    }
    setProblem('');
    setStep(3);
  }

  const close = onClose ? (
    <button type="button" className="cmx" aria-label="Close" onClick={onClose}>
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M6 6l12 12M18 6L6 18" />
      </svg>
    </button>
  ) : null;

  if (step === 3) {
    const first = asked.name.trim().split(/\s+/)[0];
    return (
      <div className="cmcard" ref={card}>
        {close}
        <div className="cmdone">
          <TiedKnot />
          <span className="cmeye">One step left</span>
          <Heading id="commission-title">
            Your idea is ready to send{first ? `, ${first}` : ''}
          </Heading>
          <p className="cmsub">{whatHappens(asked)}</p>
          <p>
            It is written out as an email to {email}. Open it, attach a photo if
            you have one, and press send.
          </p>
          <a className="btn" href={commissionMailto(email, asked)}>
            Open the email
          </a>
          <button type="button" className="cmno" onClick={() => setStep(2)}>
            Change something first
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cmcard" ref={card}>
      {close}
      <div className="cmhead">
        <TiedKnot />
        <span className="cmeye">A work made for you</span>
        <Heading id="commission-title">
          {askingFor(chosen ? asked : null)}
        </Heading>
        <p className="cmsub">
          {step === 1
            ? 'Tell us who you would like to make it, then what you have in mind. We read every request ourselves.'
            : 'Now the idea itself. A few lines are plenty, and a photo helps if you have one.'}
        </p>
      </div>
      <div
        className={step === 2 ? 'cmprog s2' : 'cmprog'}
        role="img"
        aria-label={`Step ${step} of 2`}
      >
        <b className="on">
          <i>1</i>Who makes it
        </b>
        <span className="cmthr">
          <span />
        </span>
        <b className={step === 2 ? 'on' : undefined}>
          <i>2</i>Your idea
        </b>
      </div>

      {step === 1 ? (
        <div className="cmstep" key="who">
          <div role="group" aria-labelledby={`${id}who`}>
            <span className="cmq" id={`${id}who`}>
              Who would you like to make it?
            </span>
            <div className="cmwho">
              {WHO.map((option) => (
                <button
                  key={option.key}
                  type="button"
                  className="cmtile"
                  aria-pressed={chosen && asked.who === option.key}
                  onClick={() => {
                    setChosen(true);
                    set({who: option.key});
                  }}
                >
                  <svg
                    width="30"
                    height="30"
                    viewBox="0 0 32 32"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    {option.icon.map((d) => (
                      <path key={d} d={d} />
                    ))}
                  </svg>
                  <div>
                    <b>{option.title}</b>
                    <span>{option.line}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {chosen && asked.who === 'artist' ? (
            <div className="cmpanel" key="artist">
              <ArtistPicker
                artists={artists}
                name={asked.artist}
                onName={(artist) => set({artist})}
              />
              <div role="group" aria-labelledby={`${id}make`}>
                <span className="cmlab" id={`${id}make`}>
                  What should they make?
                </span>
                <div className="cmseg" data-on={asked.make}>
                  <button
                    type="button"
                    aria-pressed={asked.make === 'new'}
                    onClick={() => set({make: 'new'})}
                  >
                    Something new
                  </button>
                  <button
                    type="button"
                    aria-pressed={asked.make === 'version'}
                    onClick={() => set({make: 'version'})}
                  >
                    A version of their work
                  </button>
                </div>
              </div>
              {asked.make === 'version' ? (
                <div className="cmver">
                  {saved.length ? (
                    <Thumbs
                      label="Which work?"
                      says="A version of"
                      works={saved}
                      picked={asked.versionOf}
                      onPick={(versionOf) => set({versionOf})}
                    />
                  ) : null}
                  <div>
                    <label className="cmlab" htmlFor={`${id}ref`}>
                      {saved.length
                        ? 'Or tell us its title, or paste its link'
                        : 'Its title, or paste its link'}
                    </label>
                    <input
                      id={`${id}ref`}
                      type="text"
                      value={asked.versionOf}
                      placeholder="Title of the work"
                      onChange={(event) => set({versionOf: event.target.value})}
                    />
                  </div>
                  <Chips
                    label="What would you change?"
                    options={CHANGES}
                    picked={asked.changes}
                    onPick={(change) =>
                      set({
                        changes: asked.changes.includes(change)
                          ? asked.changes.filter((entry) => entry !== change)
                          : [...asked.changes, change],
                      })
                    }
                  />
                  <p className="cmhint">
                    The artist paints it fresh by hand, so it becomes a new work
                    of its own and the original stays one of one. A few artists
                    prefer not to repeat a work, and if so we will tell you.
                  </p>
                </div>
              ) : (
                <label className="cmcheck">
                  <input
                    type="checkbox"
                    checked={asked.similarOk}
                    onChange={(event) => set({similarOk: event.target.checked})}
                  />
                  <span>
                    If they are fully booked, you may suggest an artist with a
                    similar hand
                  </span>
                </label>
              )}
              <p className="cmhint">
                Not with Phulhaar yet? Write their name anyway and we will tell
                you honestly whether we can reach them.
              </p>
            </div>
          ) : null}

          {chosen && asked.who === 'style' ? (
            <div className="cmpanel" key="style">
              <Chips
                label="A tradition"
                options={TRADITIONS}
                picked={[asked.style]}
                onPick={(style) =>
                  set({style: asked.style === style ? '' : style})
                }
              />
              {saved.length ? (
                <Thumbs
                  label="Or like a work in your garland"
                  says="Like"
                  works={saved}
                  picked={asked.likeSaved}
                  onPick={(likeSaved) => set({likeSaved})}
                />
              ) : null}
            </div>
          ) : null}

          {chosen && asked.who === 'help' ? (
            <div className="cmpanel" key="help">
              <p className="cmhint">
                Tell us the idea on the next step and we will come back with two
                or three artists whose work suits it, so you can choose.
              </p>
            </div>
          ) : null}

          <p className="cmerr" role="alert">
            {problem}
          </p>
          <div className="cmacts">
            {onClose ? (
              <button type="button" className="cmno" onClick={onClose}>
                Not now
              </button>
            ) : (
              <span className="cmfree">There is nothing to pay to ask</span>
            )}
            <button type="button" className="btn" onClick={next}>
              Next
            </button>
          </div>
        </div>
      ) : (
        <form
          className="cmstep"
          key="idea"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            finish();
          }}
        >
          <div>
            <label className="cmq" htmlFor={`${id}idea`}>
              {asked.who === 'artist' && asked.make === 'version'
                ? 'Tell us what to change'
                : 'What would you love to see?'}
            </label>
            <textarea
              id={`${id}idea`}
              value={asked.idea}
              placeholder={ideaFor(asked)}
              onChange={(event) => set({idea: event.target.value})}
            />
          </div>
          <Chips
            label="Roughly how big?"
            large
            options={SIZES}
            picked={[asked.size]}
            onPick={(size) => set({size})}
          />
          <div className="cmrow">
            <div>
              <label className="cmlab" htmlFor={`${id}budget`}>
                Budget
              </label>
              <select
                id={`${id}budget`}
                value={asked.budget}
                onChange={(event) => set({budget: event.target.value})}
              >
                {BUDGETS.map((budget) => (
                  <option key={budget}>{budget}</option>
                ))}
              </select>
            </div>
            <div>
              <span className="cmlab">A photo to show us</span>
              <p className="cmhint">
                A room, a sketch or an old photo. You can attach it to the email
                on the next step.
              </p>
            </div>
          </div>
          <div className="cmrow">
            <div>
              <label className="cmlab" htmlFor={`${id}name`}>
                Your name
              </label>
              <input
                id={`${id}name`}
                type="text"
                autoComplete="name"
                value={asked.name}
                onChange={(event) => set({name: event.target.value})}
              />
            </div>
            <div>
              <label className="cmlab" htmlFor={`${id}email`}>
                Email
              </label>
              <input
                id={`${id}email`}
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={asked.email}
                onChange={(event) => set({email: event.target.value})}
              />
            </div>
          </div>
          <p className="cmerr" role="alert">
            {problem}
          </p>
          <div className="cmacts">
            <button type="button" className="cmno" onClick={() => setStep(1)}>
              Back
            </button>
            <div className="cmsend">
              <button type="submit" className="btn">
                Send my request
              </button>
              <span className="cmfree">There is nothing to pay to ask</span>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}

function whatHappens(asked: CommissionRequest): string {
  if (asked.who === 'artist') {
    if (asked.make === 'version') {
      return `We will ask ${asked.artist} whether they would paint a new version of ${asked.versionOf}, and let you know honestly if they would rather not.`;
    }
    return `We will take it to ${asked.artist} first${asked.similarOk ? ', and if they are fully booked we will ask you before suggesting anyone else' : ''}.`;
  }
  return asked.who === 'style'
    ? `We will show it to artists who work in ${asked.style || 'the style of the work you picked'}.`
    : 'We will pick two or three artists whose work suits it and send you their names to choose from.';
}

function Chips({
  label,
  options,
  picked,
  onPick,
  large = false,
}: {
  label: string;
  options: string[];
  picked: string[];
  onPick: (option: string) => void;
  large?: boolean;
}) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id}>
      <span className={large ? 'cmq' : 'cmlab'} id={id}>
        {label}
      </span>
      <div className="cmchips">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            className="cmchip"
            aria-pressed={picked.includes(option)}
            onClick={() => onPick(option)}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Works from the visitor's own garland, to point at rather than describe. */
function Thumbs({
  label,
  says,
  works,
  picked,
  onPick,
}: {
  label: string;
  says: string;
  works: Array<{handle: string; title: string; image?: string}>;
  picked: string;
  onPick: (title: string) => void;
}) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id}>
      <span className="cmlab" id={id}>
        {label}
      </span>
      <div className="cmsaved">
        {works
          .filter((work) => work.image)
          .slice(0, 6)
          .map((work) => (
            <button
              key={work.handle}
              type="button"
              className="cmthumb"
              aria-pressed={picked === work.title}
              aria-label={`${says} ${work.title}`}
              style={{backgroundImage: `url("${sized(work.image!, 160)}")`}}
              onClick={() => onPick(picked === work.title ? '' : work.title)}
            />
          ))}
      </div>
    </div>
  );
}

/** Type a name, or pick one: the artists you follow first, then everybody on Phulhaar. */
function ArtistPicker({
  artists,
  name,
  onName,
}: {
  artists: ArtistFace[];
  name: string;
  onName: (name: string) => void;
}) {
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState(false);
  const [active, setActive] = useState(-1);
  const [follows, setFollows] = useState<string[]>([]);
  useEffect(() => {
    setFollows(
      readFollows(globalThis.localStorage).map((artist) => artist.handle),
    );
  }, []);

  const words = typed ? name.trim().toLowerCase() : '';
  const matches = artists.filter((artist) =>
    `${artist.name} ${artist.tradition ?? ''}`.toLowerCase().includes(words),
  );
  const followed = matches.filter((artist) => follows.includes(artist.handle));
  const options = [
    ...followed,
    ...matches.filter((artist) => !follows.includes(artist.handle)),
  ];
  const portrait = artists.find((artist) => artist.name === name)?.portrait;

  useEffect(() => {
    list.current
      ?.querySelector('[data-active]')
      ?.scrollIntoView({block: 'nearest'});
  }, [active]);

  const shut = () => {
    setOpen(false);
    setTyped(false);
    setActive(-1);
  };
  const pick = (artist: ArtistFace) => {
    onName(artist.name);
    shut();
  };

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === 'Escape' && open) {
      // The first Escape closes the list; the next one closes the card.
      event.preventDefault();
      event.stopPropagation();
      shut();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      if (!options.length) return;
      const by = event.key === 'ArrowDown' ? 1 : -1;
      setActive((now) =>
        now < 0 && by < 0
          ? options.length - 1
          : (now + by + options.length) % options.length,
      );
    } else if (event.key === 'Enter' && open && options[active]) {
      event.preventDefault();
      pick(options[active]);
    }
  }

  return (
    <div
      className={['cmcombo', open ? 'open' : '', typed ? 'typed' : '']
        .filter(Boolean)
        .join(' ')}
    >
      <label className="cmlab" htmlFor={`${id}name`}>
        Their name
      </label>
      <div className={portrait ? 'cmfield has' : 'cmfield'}>
        {portrait ? (
          <span
            className="cmpick"
            aria-hidden="true"
            style={{
              background: `url("${sized(portrait, 80)}") center / cover`,
            }}
          />
        ) : null}
        <input
          id={`${id}name`}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={`${id}list`}
          aria-activedescendant={active >= 0 ? `${id}o${active}` : undefined}
          autoComplete="off"
          spellCheck={false}
          placeholder="Start typing a name"
          value={name}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onBlur={shut}
          onKeyDown={onKeyDown}
          onChange={(event) => {
            onName(event.target.value);
            setTyped(true);
            setOpen(true);
            setActive(event.target.value.trim() ? 0 : -1);
          }}
        />
        <span className="cmcaret" aria-hidden="true">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </span>
      </div>
      <div
        className="cmlist"
        id={`${id}list`}
        role="listbox"
        aria-label="Artists on Phulhaar"
        ref={list}
      >
        {options.map((artist, index) => (
          // The input keeps the focus and drives the list, as a combobox should.
          // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus
          <div
            key={artist.handle}
            id={`${id}o${index}`}
            className={active === index ? 'cmopt act' : 'cmopt'}
            data-active={active === index ? '' : undefined}
            role="option"
            aria-selected={artist.name === name}
            style={
              {'--d': `${Math.min(index, 8) * 45}ms`} as React.CSSProperties
            }
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => pick(artist)}
            onMouseMove={() => setActive(index)}
          >
            <span
              className="cmoav"
              aria-hidden="true"
              style={
                artist.portrait
                  ? {
                      background: `url("${sized(artist.portrait, 100)}") center / cover`,
                    }
                  : {background: 'var(--surface)'}
              }
            >
              <svg viewBox="0 0 54 54">
                <circle cx="27" cy="27" r="25" pathLength="1" />
              </svg>
            </span>
            <span className="cmotx">
              <b>{artist.name}</b>
              <small>
                {[
                  artist.tradition,
                  [artist.city, artist.state].filter(Boolean).join(', '),
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </small>
            </span>
            {follows.includes(artist.handle) ? (
              <span className="cmofol">Following</span>
            ) : null}
          </div>
        ))}
        {options.length === 0 ? (
          <div className="cmnone">
            No one by that name on Phulhaar yet. Keep it, and we will look for
            them.
          </div>
        ) : null}
      </div>
    </div>
  );
}

/**
 * The card over any page. Every "ask for a commission" is an ordinary link to /commissions, so it
 * can be shared, opened in a new tab and followed without JavaScript; a plain click opens the card
 * here instead, with the artist and work the link already names.
 */
export function CommissionDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const {data, load} = useFetcher<typeof commissionLoader>();
  const {pathname} = useLocation();
  const [asking, setAsking] = useState<{
    artist: string;
    work: string;
    key: number;
  } | null>(null);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (
        event.button ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        window.location.pathname === '/commissions'
      )
        return;
      const link = (event.target as Element | null)?.closest?.('a[href]');
      if (!(link instanceof HTMLAnchorElement)) return;
      const url = new URL(link.href);
      if (
        url.origin !== window.location.origin ||
        url.pathname !== '/commissions'
      )
        return;
      event.preventDefault();
      setAsking({
        artist: url.searchParams.get('artist') ?? '',
        work: url.searchParams.get('work') ?? '',
        key: Date.now(),
      });
    };
    // Before the router's own handler, which would otherwise follow the link.
    window.addEventListener('click', onClick, true);
    return () => window.removeEventListener('click', onClick, true);
  }, []);

  useEffect(() => {
    if (!asking) return;
    if (!data) void load('/commissions');
    if (!ref.current?.open) ref.current?.showModal();
    // The artists are asked for once, the first time a card opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asking]);

  // Following a link out of the card leaves it behind.
  useEffect(() => ref.current?.close(), [pathname]);

  return (
    // A click on the dialog itself, rather than on the card, is a click on the page behind it.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events
    <dialog
      ref={ref}
      className="cmdialog"
      aria-labelledby="commission-title"
      onClose={() => setAsking(null)}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      {asking ? (
        <CommissionCard
          key={asking.key}
          artists={data?.artists ?? []}
          startArtist={asking.artist}
          startWork={asking.work}
          onClose={() => ref.current?.close()}
        />
      ) : null}
    </dialog>
  );
}
