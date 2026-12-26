import {useCallback, useEffect, useRef, useState} from 'react';
import {Link} from 'react-router';
import {sized} from '~/components/ArtworkCard';
import {Arrow, Eyebrow} from '~/components/Ornaments';
import type {BannerSlide, BannerWork} from '~/lib/banner.server';

/**
 * The Home banner (brief 4.2).
 *
 * Autoplay is deliberately narrow. It runs on a pointer device, every seven seconds, pauses while
 * the pointer is over it, and **stops for good** the moment the visitor uses the arrows, the lines
 * or a swipe — because at that point they are reading, and moving the page out from under somebody
 * who is reading is the whole reason carousels are disliked. On a touch screen it never autoplays
 * at all: you swipe.
 *
 * It also stops when the page is not being looked at, so a tab left open for an hour does not
 * come back having cycled five hundred times.
 *
 * Every slide is in the document, not just the visible one, so the text is there for a search
 * engine and a screen reader. The hidden ones are `inert`, which keeps their links out of the tab
 * order — the design pack fixed exactly this bug in its own accessibility pass.
 */

const AUTOPLAY_MS = 7000;
const two = (n: number) => String(n).padStart(2, '0');

export function BannerSlides({slides}: {slides: BannerSlide[]}) {
  const [current, setCurrent] = useState(0);
  // Off until the browser says it has a pointer and does not mind movement.
  const [plays, setPlays] = useState(false);
  const [hovered, setHovered] = useState(false);
  const from = useRef<{x: number; y: number} | null>(null);
  const swiped = useRef(false);

  const count = slides.length;
  const go = useCallback(
    (index: number) => {
      // Once the visitor has taken control, it never starts again.
      setPlays(false);
      setCurrent(((index % count) + count) % count);
    },
    [count],
  );

  useEffect(() => {
    setPlays(
      count > 1 &&
        window.matchMedia('(hover: hover)').matches &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    );
  }, [count]);

  useEffect(() => {
    if (!plays || hovered) return;
    const timer = setInterval(() => {
      // A tab nobody is looking at should not be cycling.
      if (!document.hidden) setCurrent((index) => (index + 1) % count);
    }, AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [count, hovered, plays, current]);

  return (
    <section
      className={[
        'hcar',
        plays && 'auto',
        slides[current]?.backgroundImage && 'on-picture',
      ]
        .filter(Boolean)
        .join(' ')}
      data-hold={hovered ? '1' : undefined}
      aria-roledescription="carousel"
      aria-label="Featured"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <div
        className="hvp"
        onPointerDown={(event) => {
          from.current = {x: event.clientX, y: event.clientY};
          swiped.current = false;
        }}
        onPointerUp={(event) => {
          const start = from.current;
          from.current = null;
          if (!start || count < 2) return;
          const dx = event.clientX - start.x;
          const dy = event.clientY - start.y;
          if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
          swiped.current = true;
          go(current + (dx < 0 ? 1 : -1));
        }}
        onPointerCancel={() => (from.current = null)}
        // A swipe that ends on a painting is not a tap on it.
        onClickCapture={(event) => {
          if (swiped.current) event.preventDefault();
          swiped.current = false;
        }}
        onDragStart={(event) => event.preventDefault()}
      >
        <div
          className="htrack"
          style={{transform: `translateX(${-current * 100}%)`}}
        >
          {slides.map((slide, index) => (
            <Slide
              key={slide.id}
              slide={slide}
              label={`${index + 1} of ${count}`}
              shown={index === current}
              first={index === 0}
            />
          ))}
        </div>
      </div>

      {count > 1 ? (
        <>
          <button
            type="button"
            className="harr l"
            onClick={() => go(current - 1)}
            aria-label="Previous slide"
          >
            <Chevron d="M15 5l-7 7 7 7" />
          </button>
          <button
            type="button"
            className="harr r"
            onClick={() => go(current + 1)}
            aria-label="Next slide"
          >
            <Chevron d="M9 5l7 7-7 7" />
          </button>
          <div className="hnav">
            <span className="hcount" aria-live={plays ? 'off' : 'polite'}>
              {two(current + 1)} / {two(count)}
            </span>
            <div className="hdots">
              {slides.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  className={index === current ? 'hdot on' : 'hdot'}
                  aria-current={index === current}
                  aria-label={`Slide ${index + 1} of ${count}: ${slide.headline}`}
                  onClick={() => go(index)}
                >
                  <i />
                </button>
              ))}
            </div>
          </div>
        </>
      ) : null}
    </section>
  );
}

function Chevron({d}: {d: string}) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

function Slide({
  slide,
  label,
  shown,
  first,
}: {
  slide: BannerSlide;
  label: string;
  shown: boolean;
  first: boolean;
}) {
  const style: React.CSSProperties = {};
  if (slide.backgroundColour) style.background = slide.backgroundColour;
  if (slide.backgroundImage) {
    style.backgroundImage = `url("${sized(slide.backgroundImage, 2000)}")`;
    style.backgroundSize = 'cover';
    style.backgroundPosition =
      slide.picturePosition === 'left'
        ? 'left center'
        : slide.picturePosition === 'right'
          ? 'right center'
          : 'center';
  }

  return (
    <div
      className={slide.backgroundImage ? 'hslide pictured' : 'hslide'}
      style={style}
      role="group"
      aria-roledescription="slide"
      aria-label={label}
      /*
       * Hidden slides keep their text in the document for search engines and screen readers, but
       * must not be reachable by Tab: a visitor would otherwise tab into links they cannot see.
       *
       * Spread as an attribute because React 18's types do not know `inert` yet; the DOM takes
       * it by presence, so an empty string is "on".
       */
      {...(shown ? {} : ({inert: ''} as Record<string, string>))}
      aria-hidden={shown ? undefined : true}
    >
      {slide.backgroundImage && slide.dimming > 0 ? (
        <span
          className="hdim"
          style={{opacity: slide.dimming / 100}}
          aria-hidden="true"
        />
      ) : null}

      <div className="htext">
        {slide.eyebrow ? <Eyebrow>{slide.eyebrow}</Eyebrow> : null}
        <h1 className="disp h1">{slide.headline}</h1>
        {slide.text ? <p className="lede">{slide.text}</p> : null}
        {slide.buttons.length > 0 ? (
          <div className="actions">
            {slide.buttons.map((button, index) => (
              <Link
                key={button.link + button.label}
                className={index === 0 ? 'btn' : 'btn ghost'}
                to={button.link}
                prefetch="intent"
              >
                {button.label}
              </Link>
            ))}
          </div>
        ) : null}
      </div>

      {/*
       * What stands in front of the background: three works on the orbit slide, one painting on
       * an ordinary one, and the mark when the gallery has no work to show yet and the slide has
       * no picture of its own (brief 2.2 and 2.3).
       */}
      <div className="hpic">
        {slide.orbit.length > 0 ? (
          <Orbit works={slide.orbit} turning={shown} />
        ) : slide.front?.image ? (
          <FrontWork
            work={slide.front}
            picture={slide.front.image}
            eager={first}
          />
        ) : slide.backgroundImage ? null : (
          <img
            className="hero-mark"
            src="/brand/phulhaar-garland.webp"
            alt=""
            width="360"
            height="543"
            loading={first ? 'eager' : 'lazy'}
          />
        )}
        {slide.showVerified ? (
          <span className="htag">
            <span className="rk">Verified</span>
            <span className="htag-name">One of one</span>
            <span>Certificate from the artist</span>
          </span>
        ) : null}
      </div>
    </div>
  );
}

/** The card that comes out beside a work: who made it, and what it is. */
function WorkWords({work}: {work: BannerWork}) {
  return (
    <>
      {work.artist ? <b>{work.artist}</b> : null}
      <span className="ser">{work.title}</span>
      <strong>
        View work <Arrow />
      </strong>
    </>
  );
}

/**
 * The painting standing in front of the background (brief 2.2).
 *
 * A work is a link; a plain picture is not. The alt text is empty for the picture, because the
 * headline beside it already says what the slide is about and reading out a filename would add
 * nothing.
 */
function FrontWork({
  work,
  picture,
  eager,
}: {
  work: BannerWork;
  picture: string;
  eager: boolean;
}) {
  const image = (
    <img
      className="hartimg"
      src={sized(picture, 900)}
      alt={work.title}
      loading={eager ? 'eager' : 'lazy'}
      draggable={false}
    />
  );
  return (
    <>
      {work.handle ? (
        <Link
          to={`/products/${work.handle}`}
          prefetch="intent"
          className="hart"
        >
          {image}
          <span className="harttag" aria-hidden="true">
            <WorkWords work={work} />
          </span>
        </Link>
      ) : (
        <span className="hart">{image}</span>
      )}
      {/* The caption the previews put under the painting: who made it, and what it is. */}
      {work.title ? (
        <span className="hcap">
          {work.artist ? (
            <>
              <b>{work.artist}</b>,{' '}
            </>
          ) : null}
          {work.title}
        </span>
      ) : null}
    </>
  );
}

const ORBIT_MS = 24000;
const ORBIT_STEPS = 72;

/**
 * The orbit slide: three works turning slowly around each other (brief 2.3).
 *
 * The movement is a browser animation of `transform`, so it never lays the page out again and
 * stays smooth while other things load. It stops while the pointer or the keyboard is on a work,
 * and that work comes to the front. Without script, or for somebody who has asked for less
 * movement, the three stand still where the turn would begin.
 */
function Orbit({works, turning}: {works: BannerWork[]; turning: boolean}) {
  const box = useRef<HTMLDivElement>(null);
  const moves = useRef<Animation[]>([]);
  const [on, setOn] = useState<number | null>(null);

  useEffect(() => {
    const node = box.current;
    if (!node || !turning) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const orbs = [...node.querySelectorAll<HTMLElement>('.orb')];

    const build = () => {
      const {clientWidth: width, clientHeight: height} = node;
      if (!width || !height) return;
      const at = moves.current[0]?.currentTime ?? 0;
      moves.current.forEach((move) => move.cancel());
      moves.current = orbs.map((orb, index) => {
        const frames = Array.from({length: ORBIT_STEPS + 1}, (_, step) => {
          const share = step / ORBIT_STEPS;
          const angle = ((270 - 360 * share) * Math.PI) / 180;
          const near = (1 + Math.cos(angle)) / 2;
          const x = width * (0.5 + 0.33 * Math.sin(angle));
          const y = height * (0.47 + 0.06 * near);
          return {
            offset: share,
            transform: `translate3d(${(x - orb.offsetWidth / 2).toFixed(1)}px,${(
              y -
              orb.offsetHeight / 2
            ).toFixed(1)}px,0) scale(${(0.62 + 0.3 * near).toFixed(3)})`,
            zIndex: String(Math.round(1 + 20 * near)),
          };
        });
        const move = orb.animate(frames, {
          duration: ORBIT_MS,
          iterations: Infinity,
          iterationStart: (index / orbs.length + 0.75) % 1,
        });
        move.currentTime = at;
        if (still) move.pause();
        return move;
      });
    };

    build();
    // The works take their shape from their pictures, which may arrive after the slide does.
    const watch = new ResizeObserver(build);
    watch.observe(node);
    orbs.forEach((orb) => watch.observe(orb));
    return () => {
      watch.disconnect();
      moves.current.forEach((move) => move.cancel());
      moves.current = [];
    };
  }, [turning, works]);

  const hold = (index: number | null) => {
    setOn(index);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    moves.current.forEach((move) =>
      index === null ? move.play() : move.pause(),
    );
  };

  return (
    <div className="horbit" ref={box}>
      {works.map((work, index) => {
        const picture = (
          <span className="orbin">
            <img
              className="orbimg"
              src={sized(work.image ?? '', 700)}
              alt={work.title}
              loading="lazy"
              draggable={false}
            />
            <span className="orbbar" />
          </span>
        );
        const props = {
          className: `orb o${index}${on === index ? ' front' : ''}`,
          'data-focus': on === index ? '1' : undefined,
          onPointerEnter: () => hold(index),
          onPointerLeave: () => hold(null),
          onFocus: () => hold(index),
          onBlur: () => hold(null),
        };
        return work.handle ? (
          <Link
            key={work.handle}
            to={`/products/${work.handle}`}
            prefetch="intent"
            {...props}
          >
            {picture}
          </Link>
        ) : (
          <span key={work.image} {...props}>
            {picture}
          </span>
        );
      })}
      <span className={on === null ? 'orbcard' : 'orbcard on'} aria-hidden>
        {on !== null && works[on] ? <WorkWords work={works[on]} /> : null}
      </span>
    </div>
  );
}
