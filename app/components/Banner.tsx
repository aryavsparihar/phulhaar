import {useCallback, useEffect, useRef, useState} from 'react';
import {Link} from 'react-router';
import type {BannerSlide} from '~/lib/banner.server';

/**
 * The Home banner (brief 4.2).
 *
 * Autoplay is deliberately narrow. It runs on a pointer device, every seven seconds, pauses while
 * the pointer is over it, and **stops for good** the moment the visitor uses the arrows or the
 * lines — because at that point they are reading, and moving the page out from under somebody who
 * is reading is the whole reason carousels are disliked. On a touch screen it never autoplays at
 * all: you swipe.
 *
 * It also stops when the page is not being looked at, so a tab left open for an hour does not
 * come back having cycled five hundred times.
 *
 * Every slide is in the document, not just the visible one, so the text is there for a search
 * engine and a screen reader. The hidden ones are `inert`, which keeps their links out of the tab
 * order — the design pack fixed exactly this bug in its own accessibility pass.
 */

const AUTOPLAY_MS = 7000;

export function BannerSlides({slides}: {slides: BannerSlide[]}) {
  const [current, setCurrent] = useState(0);
  // Once the visitor has taken control, it never starts again.
  const [stopped, setStopped] = useState(false);
  const [hovered, setHovered] = useState(false);
  const region = useRef<HTMLElement>(null);

  const count = slides.length;
  const go = useCallback(
    (index: number) => {
      setStopped(true);
      setCurrent(((index % count) + count) % count);
    },
    [count],
  );

  useEffect(() => {
    if (count < 2 || stopped || hovered) return;

    // No autoplay without a pointer: on a phone this is a swipe, not a slideshow.
    if (!window.matchMedia('(hover: hover)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const timer = setInterval(() => {
      // A tab nobody is looking at should not be cycling.
      if (document.hidden) return;
      setCurrent((index) => (index + 1) % count);
    }, AUTOPLAY_MS);

    return () => clearInterval(timer);
  }, [count, hovered, stopped]);

  return (
    <section
      className="banner"
      ref={region}
      aria-roledescription="carousel"
      aria-label="Phulhaar"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      {slides.map((slide, index) => (
        <Slide key={slide.id} slide={slide} shown={index === current} />
      ))}

      {count > 1 ? (
        <div className="banner-controls">
          <button
            type="button"
            className="banner-arrow"
            onClick={() => go(current - 1)}
            aria-label="Previous slide"
          >
            ‹
          </button>
          <span className="banner-count">
            {String(current + 1).padStart(2, '0')} /{' '}
            {String(count).padStart(2, '0')}
          </span>
          <ol className="banner-lines">
            {slides.map((slide, index) => (
              <li key={slide.id}>
                <button
                  type="button"
                  className={index === current ? 'is-on' : undefined}
                  aria-current={index === current}
                  onClick={() => go(index)}
                >
                  <span className="visually-hidden">
                    Slide {index + 1}: {slide.headline}
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <button
            type="button"
            className="banner-arrow"
            onClick={() => go(current + 1)}
            aria-label="Next slide"
          >
            ›
          </button>
        </div>
      ) : null}
    </section>
  );
}

function Slide({slide, shown}: {slide: BannerSlide; shown: boolean}) {
  const style: React.CSSProperties = {};
  if (slide.backgroundColour) style.background = slide.backgroundColour;
  if (slide.backgroundImage) {
    style.backgroundImage = `url(${slide.backgroundImage})`;
    style.backgroundSize = slide.picturePosition === 'fill' ? 'cover' : 'cover';
    style.backgroundPosition =
      slide.picturePosition === 'left'
        ? 'left center'
        : slide.picturePosition === 'right'
          ? 'right center'
          : 'center';
  }

  return (
    <div
      className={`banner-slide${shown ? ' is-shown' : ''}`}
      style={style}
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
          className="banner-dim"
          style={{opacity: slide.dimming / 100}}
          aria-hidden="true"
        />
      ) : null}

      <div className="banner-words wrap">
        {slide.eyebrow ? <p className="eyebrow">{slide.eyebrow}</p> : null}
        <h1>{slide.headline}</h1>
        {slide.text ? <p className="lede">{slide.text}</p> : null}
        {slide.showVerified ? (
          <p className="banner-verified">Verified · one of one</p>
        ) : null}
        {slide.buttons.length > 0 ? (
          <div className="hero-actions">
            {slide.buttons.map((button, index) => (
              <Link
                key={button.link + button.label}
                className={index === 0 ? 'btn' : 'btn btn-quiet'}
                to={button.link}
                prefetch="intent"
              >
                {button.label}
              </Link>
            ))}
          </div>
        ) : null}
      </div>

      {/* The mark, where a slide has no picture of its own. */}
      {slide.backgroundImage ? null : (
        <img
          className="hero-mark"
          src="/brand/phulhaar-garland.webp"
          alt=""
          width="360"
          height="543"
          loading={shown ? 'eager' : 'lazy'}
        />
      )}
    </div>
  );
}
