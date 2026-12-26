import {lazy, Suspense, useEffect, useId, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {Image} from '@shopify/hydrogen';
import {BesideHer} from '~/components/BesideHer';
import {
  atWidth,
  panOrigin,
  type ViewerImage,
} from '~/components/ArtworkViewers';
import {
  LightButtons,
  LightCaption,
  LightFilterDefs,
  INITIAL_LAMP,
  type LampState,
  useLight,
} from '~/components/LightSwitch';
import {SaveWork} from '~/components/SaveWork';
import {useUnit} from '~/components/Units';
import {
  eveningGradient,
  LAMP,
  lampColourAt,
  LIGHT_FILTER_ID,
} from '~/lib/light';
import {clampWall, wallScene, workShareOfWall} from '~/lib/artwork-page';
import type {SavedWork} from '~/lib/garland-store';

const LampShade = lazy(() => import('~/components/LampShade'));

/**
 * The stage: the work, its close-ups, and the views drawn from its own measurements, all in the
 * light the visitor picks.
 *
 * A view is either one of the gallery's photographs or something the page draws. Brushwork, On a
 * wall and Beside her are drawn, so they are there for every work the day it is listed; if the
 * gallery has uploaded a photograph under one of those names, the photograph is used instead.
 */

export const DRAWN_VIEWS = ['Brushwork', 'On a wall', 'Beside her'] as const;
type Drawn = (typeof DRAWN_VIEWS)[number];

interface StageView {
  label: string;
  /** Which photograph this is, or null for a drawn view. */
  photo: number | null;
  drawn: Drawn | null;
}

export function stageViews({
  names,
  sculpture,
  heightCm,
  widthCm,
}: {
  /** The name of each photograph, in order. */
  names: string[];
  sculpture: boolean;
  heightCm: number | null;
  widthCm: number | null;
}): StageView[] {
  const photos: StageView[] = names.map((label, photo) => ({
    label,
    photo,
    drawn: null,
  }));
  if (!photos.length) return photos;
  const has = (label: string) =>
    names.some((name) => name.toLowerCase() === label.toLowerCase());
  const drawn: StageView[] = [];
  if (!has('Brushwork') && !has('Close-up') && !has('Close up')) {
    drawn.push({
      label: sculpture ? 'Close up' : 'Brushwork',
      photo: null,
      drawn: 'Brushwork',
    });
  }
  // A sculpture has no wall, and a size nobody has measured cannot be drawn to scale.
  if (!sculpture && heightCm && widthCm) {
    for (const label of ['On a wall', 'Beside her'] as const) {
      if (!has(label)) drawn.push({label, photo: null, drawn: label});
    }
  }
  // The close-up belongs second, beside the work itself, as the design has it.
  return [
    photos[0],
    ...drawn.filter((view) => view.drawn === 'Brushwork'),
    ...photos.slice(1),
    ...drawn.filter((view) => view.drawn !== 'Brushwork'),
  ];
}

/**
 * The old light, faded out over the new one as a still copy of the scene. Nothing inside the lit
 * scene animates while the light changes: animating the filter itself showed rainbow banding on
 * some graphics hardware.
 */
function fadeFrom(stage: HTMLElement | null, hold: HTMLElement | null) {
  const scene = stage?.querySelector('.lscene');
  if (!scene || !hold) return;
  hold.replaceChildren();
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const copy = scene.cloneNode(true) as HTMLElement;
  copy.inert = true;
  for (const node of copy.querySelectorAll('[id]')) node.removeAttribute('id');
  // A cloned canvas is blank, so the fall of light is painted across.
  const from = scene.querySelector('canvas');
  const to = copy.querySelector('canvas');
  if (from?.width && to) to.getContext('2d')?.drawImage(from, 0, 0);
  // The background of the scene comes from the light on the stage, which is about to change.
  copy.style.background = getComputedStyle(scene).background;
  hold.append(copy);
  copy.animate([{opacity: 1}, {opacity: 0}], {
    duration: 700,
    easing: 'ease-in-out',
    fill: 'forwards',
  }).onfinish = () => copy.remove();
}

export function ArtworkStage({
  images,
  names,
  title,
  sculpture,
  heightCm,
  widthCm,
  work,
  wallPhoto,
  view,
  onView,
  onWallPhoto,
  onOpen,
}: {
  images: ViewerImage[];
  names: string[];
  title: string;
  sculpture: boolean;
  heightCm: number | null;
  widthCm: number | null;
  work: SavedWork;
  /** The visitor's own wall, picked on this device and never sent anywhere. */
  wallPhoto: File | null;
  /** The name of the view showing. */
  view: string;
  onView: (label: string) => void;
  onWallPhoto: (file: File | null) => void;
  /** Open the photograph full screen. */
  onOpen: (index: number) => void;
}) {
  const {light, setLight, lamp: held, setLamp, setDistance} = useLight();
  const views = stageViews({names, sculpture, heightCm, widthCm});
  const shown = views.find((entry) => entry.label === view) ?? views[0];
  // She stands where the lamp usually does, so until it is moved it waits on her other side.
  const lamp =
    shown?.drawn === 'Beside her' && held.x === INITIAL_LAMP.x
      ? {...held, x: 0.385}
      : held;
  const main = images[0] ?? null;
  const ratio =
    main?.width && main?.height
      ? main.width / main.height
      : widthCm && heightCm
        ? widthCm / heightCm
        : 0.75;
  const stage = useRef<HTMLDivElement>(null);
  const still = useRef<HTMLDivElement>(null);
  // While the lamp is being placed, the controls on the stage step aside.
  const [placing, setPlacing] = useState(false);
  useEffect(() => {
    if (!placing) return;
    const back = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPlacing(false);
    };
    document.addEventListener('keydown', back);
    return () => document.removeEventListener('keydown', back);
  }, [placing]);
  const aspect = useAspect(stage);
  const {size} = useUnit();
  const filter = LIGHT_FILTER_ID[light];

  if (!shown || !main) {
    return (
      <div className="astage">
        <span className="muted">Image to follow</span>
      </div>
    );
  }

  const photo = shown.photo === null ? null : images[shown.photo];
  const onWall = shown.drawn === 'On a wall';
  // A close-up is lit evenly: it shows a hand's breadth of the work, not a wall.
  const wholeWork = shown.photo === 0 || onWall || shown.drawn === 'Beside her';

  const herNote =
    shown.drawn === 'Beside her' && heightCm && widthCm
      ? `She is 110 cm tall. The work is ${size({heightCm, widthCm})}, shown at its true size and hung with its centre about 150 cm from the floor, the usual gallery height.`
      : null;

  return (
    <div className="work-stage">
      <LightFilterDefs />
      {/* The click only brings back what stepped aside; Escape does the same from the keyboard. */}
      <div
        className={`astage light-${light}${placing ? ' placing' : ''}`}
        ref={stage}
        onClickCapture={(event) => {
          if (!placing || (event.target as Element).closest('.stage-lamp')) {
            return;
          }
          event.preventDefault();
          event.stopPropagation();
          setPlacing(false);
        }}
      >
        <LightButtons
          light={light}
          onChange={(next) => {
            if (next !== light) fadeFrom(stage.current, still.current);
            setLight(next);
          }}
        />
        <div
          className="lscene"
          style={filter ? {filter: `url(#${filter})`} : undefined}
        >
          {photo ? (
            <PhotoWithLens photo={photo} filter={filter}>
              <button
                type="button"
                className="work-open"
                onClick={() => onOpen(shown.photo ?? 0)}
                aria-label={`${shown.label}. View full screen`}
              >
                <Image
                  data={photo}
                  alt={photo.altText || `${title}, ${shown.label}`}
                  sizes="(min-width: 60em) 55vw, 100vw"
                  loading="eager"
                />
              </button>
            </PhotoWithLens>
          ) : null}
          {shown.drawn === 'Brushwork' ? (
            <Brushwork image={main} ratio={ratio} title={title} />
          ) : null}
          {onWall && !wallPhoto && heightCm && widthCm ? (
            <OnAWall
              image={main.url}
              title={title}
              heightCm={heightCm}
              widthCm={widthCm}
            />
          ) : null}
          {onWall && wallPhoto && heightCm && widthCm ? (
            <OnYourWall
              photo={wallPhoto}
              image={main.url}
              ratio={widthCm / heightCm}
              widthCm={widthCm}
              onRemove={() => onWallPhoto(null)}
            />
          ) : null}
          {shown.drawn === 'Beside her' ? (
            <BesideHer
              image={main.url}
              heightCm={heightCm}
              aspectRatio={ratio}
            />
          ) : null}
          {/* Inside the scene, so the falloff is seen through the same light as the work. */}
          {light === 'day' ? null : (
            <LightFall
              light={light}
              lamp={lamp}
              aspect={aspect}
              even={!wholeWork}
            />
          )}
        </div>
        <div className="lxfade" aria-hidden="true" ref={still} />
        {light === 'lamp' && wholeWork ? (
          <StageLamp
            lamp={lamp}
            onGrab={() => setPlacing(true)}
            besideHer={shown.drawn === 'Beside her'}
            stage={stage}
            onMove={(x, y) => setLamp((at) => ({...at, x, y}))}
          />
        ) : null}
        {onWall && !wallPhoto ? (
          <WallPhotoPicker className="mwcta" onPick={onWallPhoto}>
            Try it on your own wall
          </WallPhotoPicker>
        ) : null}
        {herNote ? (
          <>
            <span className="sruler" aria-hidden="true" style={{height: '93%'}}>
              {[50, 100, 150, 200].map((cm) => (
                <span key={cm}>
                  <i style={{bottom: `${(cm / 250) * 100}%`}} />
                  <b style={{bottom: `${(cm / 250) * 100}%`}}>{cm} cm</b>
                </span>
              ))}
            </span>
            <span className="scap">{herNote}</span>
          </>
        ) : null}
        <SaveWork work={work} />
      </div>
      {/* On a phone the note would cover her, so it is written under the stage instead. */}
      {herNote ? <p className="scap-below">{herNote}</p> : null}
      <div className="lcap">
        <LightCaption light={light} lamp={lamp} stageAspect={aspect} />
      </div>
      {light === 'lamp' ? (
        <LampDistance lamp={lamp} onDistance={setDistance} />
      ) : null}
      {views.length > 1 ? (
        <div className="thumbs" role="group" aria-label="Views of the work">
          {views.map((entry) => (
            <div className="work-thumb" key={entry.label}>
              <button
                type="button"
                className={entry === shown ? 'thumb on' : 'thumb'}
                aria-pressed={entry === shown}
                aria-label={entry.label}
                onClick={() => {
                  setPlacing(false);
                  onView(entry.label);
                }}
              >
                <ThumbPicture
                  view={entry}
                  images={images}
                  heightCm={heightCm}
                  widthCm={widthCm}
                  ratio={ratio}
                />
              </button>
              <span className="tlabel" aria-hidden="true">
                {entry.label}
              </span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function ThumbPicture({
  view,
  images,
  heightCm,
  widthCm,
  ratio,
}: {
  view: StageView;
  images: ViewerImage[];
  heightCm: number | null;
  widthCm: number | null;
  ratio: number;
}) {
  const main = images[0];
  if (view.photo !== null) {
    return (
      <Image
        className="tsw"
        data={images[view.photo]}
        alt=""
        width={92}
        height={92}
      />
    );
  }
  if (view.drawn === 'On a wall' && heightCm && widthCm) {
    return (
      <span className="tsw drawn">
        <OnAWall
          image={atWidth(main.url, 200)}
          heightCm={heightCm}
          widthCm={widthCm}
        />
      </span>
    );
  }
  if (view.drawn === 'Beside her') {
    return (
      <span className="tsw drawn">
        <BesideHer
          image={atWidth(main.url, 200)}
          heightCm={heightCm}
          aspectRatio={ratio}
        />
      </span>
    );
  }
  return (
    <span
      className="tsw"
      style={{
        backgroundImage: `url("${atWidth(main.url, 600)}")`,
        backgroundSize: '320%',
        backgroundPosition: '38% 70%',
      }}
    />
  );
}

/** The surface, close enough to see the brush, that you can drag around. */
function Brushwork({
  image,
  ratio,
  title,
}: {
  image: ViewerImage;
  ratio: number;
  title: string;
}) {
  const [at, setAt] = useState({x: 38, y: 70});
  const [moved, setMoved] = useState(false);
  const from = useRef<{x: number; y: number} | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const zoom = 3;

  const pan = (dx: number, dy: number) => {
    const rect = box.current?.getBoundingClientRect();
    if (!rect) return;
    setMoved(true);
    setAt((origin) => panOrigin(origin, dx, dy, rect, zoom));
  };

  return (
    <>
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <div
        ref={box}
        className="brushv"
        role="img"
        // The close-up moves with the arrow keys as well as a drag, so it has to take focus.
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        aria-label={`Close-up of ${title}. Drag, or use the arrow keys, to look around the work.`}
        style={{
          backgroundImage: `url("${atWidth(image.url, 2400)}")`,
          backgroundSize: `max(300%, calc(var(--sh) * ${(ratio * zoom).toFixed(3)})) auto`,
          backgroundPosition: `${at.x}% ${at.y}%`,
        }}
        onPointerDown={(event) => {
          from.current = {x: event.clientX, y: event.clientY};
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (!from.current) return;
          pan(event.clientX - from.current.x, event.clientY - from.current.y);
          from.current = {x: event.clientX, y: event.clientY};
        }}
        onPointerUp={() => (from.current = null)}
        onPointerCancel={() => (from.current = null)}
        onKeyDown={(event) => {
          const step: Record<string, [number, number]> = {
            ArrowLeft: [60, 0],
            ArrowRight: [-60, 0],
            ArrowUp: [0, 60],
            ArrowDown: [0, -60],
          };
          const by = step[event.key];
          if (!by) return;
          event.preventDefault();
          pan(...by);
        }}
      />
      <span className={moved ? 'bhint gone' : 'bhint'} aria-hidden="true">
        Drag to look around
      </span>
    </>
  );
}

/** The work above a sofa, both at their true sizes, so it answers "is it too small?". */
function OnAWall({
  image,
  title,
  heightCm,
  widthCm,
}: {
  image: string;
  title?: string;
  heightCm: number;
  widthCm: number;
}) {
  const {room, floor, art, sofa} = wallScene(heightCm, widthCm);
  const id = useId();
  const arm = 26;
  return (
    <svg
      className="onwall"
      viewBox={`0 0 ${room.width} ${room.height}`}
      preserveAspectRatio="xMidYMax slice"
      role={title ? 'img' : undefined}
      aria-label={
        title
          ? `${title} at its true size above a ${sofa.width} cm sofa`
          : undefined
      }
      aria-hidden={title ? undefined : true}
    >
      <defs>
        <linearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6E3664" />
          <stop offset="1" stopColor="#3A1B33" />
        </linearGradient>
      </defs>
      <rect width={room.width} height={floor} fill="#EFE5D6" />
      <rect
        y={floor}
        width={room.width}
        height={room.height - floor}
        fill="#C9B79C"
      />
      <rect
        x={art.x + 1}
        y={art.y + 3}
        width={art.width}
        height={art.height}
        fill="rgba(38,22,31,.28)"
      />
      <image
        href={image}
        x={art.x}
        y={art.y}
        width={art.width}
        height={art.height}
        preserveAspectRatio="xMidYMid slice"
      />
      <rect
        x={sofa.x}
        y={sofa.y}
        width={sofa.width}
        height={sofa.height - 8}
        rx="9"
        fill={`url(#${id}c)`}
      />
      {[sofa.x - 6, sofa.x + sofa.width - arm + 6].map((x) => (
        <rect
          key={x}
          x={x}
          y={sofa.y + 22}
          width={arm}
          height={sofa.height - 28}
          rx="8"
          fill="#4A2240"
        />
      ))}
    </svg>
  );
}

/**
 * The work on a photograph of the visitor's own wall.
 *
 * The photograph is drawn straight onto a canvas from the file they picked. It is never uploaded
 * and never stored, so closing the page forgets it.
 */
function OnYourWall({
  photo,
  image,
  ratio,
  widthCm,
  onRemove,
}: {
  photo: File;
  image: string;
  ratio: number;
  widthCm: number;
  onRemove: () => void;
}) {
  const {unit} = useUnit();
  const box = useRef<HTMLDivElement>(null);
  const [wallCm, setWallCm] = useState(300);
  const [at, setAt] = useState({x: 50, y: 38});
  const [failed, setFailed] = useState(false);
  const dragging = useRef(false);

  const place = (clientX: number, clientY: number) => {
    const rect = box.current?.getBoundingClientRect();
    if (!rect) return;
    const within = (value: number) => Math.min(96, Math.max(4, value));
    setAt({
      x: within(((clientX - rect.left) / rect.width) * 100),
      y: within(((clientY - rect.top) / rect.height) * 100),
    });
  };
  const perUnit = unit === 'in' ? 2.54 : 1;

  return (
    <>
      <div className="mywall" ref={box}>
        <WallPhoto
          photo={photo}
          className="mywimg"
          onFail={() => setFailed(true)}
        />
        {failed ? (
          <p className="mywall-failed" role="alert">
            We could not open that photo. A JPEG or PNG works best.
          </p>
        ) : (
          <button
            type="button"
            className="mwart"
            aria-label="The work on your wall. Drag it, or use the arrow keys, to place it."
            style={{
              left: `${at.x}%`,
              top: `${at.y}%`,
              width: `${workShareOfWall(widthCm, wallCm)}%`,
              aspectRatio: String(ratio),
              backgroundImage: `url("${image}")`,
            }}
            onPointerDown={(event) => {
              dragging.current = true;
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => {
              if (dragging.current) place(event.clientX, event.clientY);
            }}
            onPointerUp={() => (dragging.current = false)}
            onPointerCancel={() => (dragging.current = false)}
            onKeyDown={(event) => {
              const step: Record<string, [number, number]> = {
                ArrowLeft: [-2, 0],
                ArrowRight: [2, 0],
                ArrowUp: [0, -2],
                ArrowDown: [0, 2],
              };
              const by = step[event.key];
              if (!by) return;
              event.preventDefault();
              setAt((now) => ({
                x: Math.min(96, Math.max(4, now.x + by[0])),
                y: Math.min(96, Math.max(4, now.y + by[1])),
              }));
            }}
          />
        )}
      </div>
      <div className="mwbar">
        <label>
          Width of the wall in your photo{' '}
          <input
            type="number"
            min={Math.round(60 / perUnit)}
            max={Math.round(2000 / perUnit)}
            step={unit === 'in' ? 1 : 10}
            defaultValue={Math.round(wallCm / perUnit)}
            key={unit}
            onChange={(event) =>
              setWallCm(clampWall(Number(event.target.value) * perUnit))
            }
          />{' '}
          {unit}
        </label>
        <span>Drag the work to place it. Your photo stays on this device.</span>
        <button type="button" className="mwrm" onClick={onRemove}>
          Remove my wall
        </button>
      </div>
    </>
  );
}

/**
 * A photograph from this device, drawn onto a canvas. It has no address of its own, so nothing on
 * the page can send it anywhere.
 */
export function WallPhoto({
  photo,
  className,
  onFail,
}: {
  photo: File;
  className: string;
  onFail: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const failed = useRef(onFail);
  failed.current = onFail;
  useEffect(() => {
    let gone = false;
    createImageBitmap(photo)
      .then((bitmap) => {
        const node = canvas.current;
        if (gone || !node) return;
        // A phone photograph is far larger than the stage; this is plenty for it.
        const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
        node.width = Math.round(bitmap.width * scale);
        node.height = Math.round(bitmap.height * scale);
        node.getContext('2d')?.drawImage(bitmap, 0, 0, node.width, node.height);
        bitmap.close();
      })
      .catch(() => failed.current());
    return () => {
      gone = true;
    };
  }, [photo]);
  return <canvas ref={canvas} className={className} aria-hidden="true" />;
}

/** Picks a photograph on this device. On a phone the same button offers the camera. */
export function WallPhotoPicker({
  className,
  onPick,
  children,
}: {
  className: string;
  onPick: (file: File) => void;
  children: React.ReactNode;
}) {
  return (
    <label className={className}>
      <input
        type="file"
        accept="image/*"
        className="vh"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onPick(file);
          // Cleared, so picking the same photo again after removing it still counts as a change.
          event.target.value = '';
        }}
      />
      {children}
    </label>
  );
}

/** The stage's width over its height, kept up to date as the page is resized. */
function useAspect(stage: React.RefObject<HTMLDivElement | null>) {
  const [aspect, setAspect] = useState(1.2);
  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const measure = () => {
      if (node.clientHeight) setAspect(node.clientWidth / node.clientHeight);
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(node);
    return () => watch.disconnect();
  }, [stage]);
  return aspect;
}

/** How the light falls off across the wall, as a multiply layer over the scene. */
function LightFall({
  light,
  lamp,
  aspect,
  even,
}: {
  light: 'evening' | 'lamp';
  lamp: LampState;
  aspect: number;
  even: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const node = canvas.current;
    const context = node?.getContext('2d');
    if (!node || !context) return;
    // Small on purpose: light has no sharp edges, and the browser smooths it as it scales up.
    const width = 168;
    const height = Math.max(48, Math.round(width / aspect));
    node.width = width;
    node.height = height;
    const picture = context.createImageData(width, height);
    for (let row = 0; row < height; row++) {
      for (let column = 0; column < width; column++) {
        const colour = lampColourAt({
          x: (column + 0.5) / width,
          y: (row + 0.5) / height,
          lampX: lamp.x,
          lampY: lamp.y,
          distanceM: lamp.distance,
          stageAspect: aspect,
        });
        picture.data.set([...colour, 255], (row * width + column) * 4);
      }
    }
    context.putImageData(picture, 0, 0);
  }, [aspect, lamp, light, even]);

  if (even || light === 'evening') {
    const grey = light === 'evening' ? 235 : 103;
    return (
      <span
        className="light-fall"
        style={{
          background: even ? `rgb(${grey} ${grey} ${grey})` : eveningGradient(),
        }}
        aria-hidden="true"
      />
    );
  }
  return <canvas ref={canvas} className="light-fall" aria-hidden="true" />;
}

/** The magnifying lens that follows a mouse over the work. A click still opens it full screen. */
function PhotoWithLens({
  photo,
  filter,
  children,
}: {
  photo: ViewerImage;
  filter: string | null;
  children: React.ReactNode;
}) {
  const [lens, setLens] = useState<React.CSSProperties | null>(null);
  return (
    <div
      className="work-photo"
      onPointerMove={(event) => {
        const picture = event.currentTarget.querySelector('img');
        if (event.pointerType !== 'mouse' || !picture) return;
        const box = picture.getBoundingClientRect();
        const x = event.clientX - box.left;
        const y = event.clientY - box.top;
        if (x < 0 || y < 0 || x > box.width || y > box.height) {
          setLens(null);
          return;
        }
        const zoom = 3;
        const across = Math.min(180, Math.max(120, box.width * 0.45));
        setLens({
          width: across,
          height: across,
          left: event.clientX - across / 2,
          top: event.clientY - across / 2,
          backgroundImage: `url("${atWidth(photo.url, 2400)}")`,
          backgroundSize: `${box.width * zoom}px ${box.height * zoom}px`,
          backgroundPosition: `${across / 2 - x * zoom}px ${across / 2 - y * zoom}px`,
          filter: filter ? `url(#${filter})` : undefined,
        });
      }}
      onPointerLeave={() => setLens(null)}
    >
      {children}
      {lens && typeof document !== 'undefined'
        ? createPortal(
            <span className="work-lens" style={lens} aria-hidden="true" />,
            document.body,
          )
        : null}
    </div>
  );
}

/**
 * The Victorian lamp, in front of the wall and at its scale: a 34 cm shade, and a column that
 * reaches the floor wherever the shade is put. The drawing is one file; the shade and the feet
 * are cut from it and the column between them is as long as it needs to be.
 */
function StageLamp({
  lamp,
  besideHer,
  stage,
  onMove,
  onGrab,
}: {
  lamp: LampState;
  besideHer: boolean;
  stage: React.RefObject<HTMLDivElement | null>;
  onMove: (x: number, y: number) => void;
  /** The visitor has taken hold of the lamp. */
  onGrab: () => void;
}) {
  const dragging = useRef(false);
  const button = useRef<HTMLButtonElement>(null);
  // How fast it was last moving sideways, in per cent of the stage, for the fringe to swing by.
  const speed = useRef(0);
  const settle = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(settle.current), []);
  // Beside her the wall is 2.5 m tall and its floor is drawn; elsewhere the stage is 1.5 m of it.
  const metre = besideHer ? 0.93 / 2.5 : 1 / LAMP.stageHeightM;
  const shade = 0.34 * (240 / 208) * metre * (1 + 0.12 * lamp.distance);
  const floor = besideHer ? 0.93 : 0.99 - 0.04 * shade;
  // From below, the bright inside of the shade shows under the hem; from above, the top opening.
  const eye = besideHer ? 0.93 - 1.55 * metre : 0.5 - 0.05 * metre;
  const above = ((eye - lamp.y) / metre) * 1.1;
  const share = (value: number) => Math.min(1, Math.max(0, value)).toFixed(3);

  // The fringe swings on after the lamp has stopped, further the faster it was going.
  const sway = (by: number) => {
    const lampButton = button.current;
    if (!lampButton) return;
    clearTimeout(settle.current);
    lampButton.style.setProperty(
      '--sw',
      `${Math.max(-9, Math.min(9, by * 3)).toFixed(1)}deg`,
    );
    lampButton.classList.remove('moving');
    // Reading the size makes the browser notice the class went, so the swing starts again.
    void lampButton.offsetWidth;
    lampButton.classList.add('moving');
    settle.current = setTimeout(
      () => lampButton.classList.remove('moving'),
      1800,
    );
  };
  const letGo = () => {
    if (!dragging.current) return;
    dragging.current = false;
    sway(speed.current || 2);
  };

  const place = (x: number, y: number) => {
    const box = stage.current?.getBoundingClientRect();
    const side = box?.width ? (shade * 0.53 * box.height) / box.width : 0.1;
    onMove(
      Math.min(0.99 - side, Math.max(0.01 + side, x)),
      Math.min(floor - shade, Math.max(shade * 0.56 + 0.01, y)),
    );
  };

  return (
    <button
      ref={button}
      type="button"
      className="stage-lamp"
      style={
        {
          left: `${lamp.x * 100}%`,
          top: `${lamp.y * 100}%`,
          '--lw': `calc(var(--sh) * ${shade.toFixed(4)})`,
          '--stem': `calc(var(--sh) * ${Math.max(
            shade * 0.8,
            floor - lamp.y - 0.19 * shade,
          ).toFixed(4)})`,
          '--lunder': share(above),
          '--lover': share(-above),
        } as React.CSSProperties
      }
      aria-label="The lamp. Drag it, or use the arrow keys, to move it."
      onPointerDown={(event) => {
        dragging.current = true;
        onGrab();
        speed.current = 0;
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        const box = stage.current?.getBoundingClientRect();
        if (!dragging.current || !box) return;
        const x = (event.clientX - box.left) / box.width;
        speed.current = speed.current * 0.6 + (x - lamp.x) * 40;
        place(x, (event.clientY - box.top) / box.height);
      }}
      onPointerUp={letGo}
      onPointerCancel={letGo}
      onKeyDown={(event) => {
        const step = event.shiftKey ? 0.06 : 0.02;
        const moves: Record<string, [number, number]> = {
          ArrowLeft: [-step, 0],
          ArrowRight: [step, 0],
          ArrowUp: [0, -step],
          ArrowDown: [0, step],
        };
        const by = moves[event.key];
        if (!by) return;
        event.preventDefault();
        place(lamp.x + by[0], lamp.y + by[1]);
        sway(Math.sign(by[0]) * 2.5 || 1.5);
      }}
    >
      <span className="lamp-glow" />
      <span className="lamp-stem" />
      <span className="lamp-feet" />
      <Suspense fallback={<span className="lamp-shade" />}>
        <LampShade />
      </Suspense>
    </button>
  );
}

function LampDistance({
  lamp,
  onDistance,
}: {
  lamp: LampState;
  onDistance: (metres: number) => void;
}) {
  const {distance} = useUnit();
  return (
    <div className="lampctl">
      <label htmlFor="lampdist">Lamp distance from the wall</label>
      <input
        id="lampdist"
        type="range"
        min={LAMP.minDistance}
        max={LAMP.maxDistance}
        step={0.05}
        value={lamp.distance}
        onChange={(event) => onDistance(Number(event.target.value))}
      />
      <output htmlFor="lampdist">{distance(lamp.distance)}</output>
      <span className="lamphint">
        Drag the lamp, or use the arrow keys on it, to move it. Light leaves
        through the top and bottom of the shade and glows softly through the
        silk, so where it stands shapes the bright arcs on the wall.
      </span>
    </div>
  );
}
