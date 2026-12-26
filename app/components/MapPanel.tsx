import {useEffect, useRef} from 'react';
import {IndiaMap, type MapTradition} from '~/components/IndiaMap';

/**
 * The map of India, opened over the gallery to choose works by where they come from.
 *
 * A real `<dialog>`, so the page behind it is out of reach, Escape closes it and focus goes back
 * to the button that opened it without any of that being written here.
 */
export function MapPanel({
  open,
  onClose,
  traditions,
  picked,
  onPick,
  onClear,
  total,
}: {
  open: boolean;
  onClose: () => void;
  traditions: MapTradition[];
  picked: string[];
  onPick: (handle: string) => void;
  onClear: () => void;
  /** How many works the gallery is showing with these places chosen. */
  total: number;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const chosen = traditions.filter((place) => picked.includes(place.handle));

  return (
    // Escape and the close button do the same from the keyboard.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events
    <dialog
      ref={ref}
      className="map-panel"
      aria-labelledby="map-title"
      onClose={onClose}
      // A click on the dialog itself, rather than on anything in it, is a click on the backdrop.
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      {open ? (
        <div className="map-in">
          <button
            type="button"
            className="map-close"
            aria-label="Close the map"
            onClick={() => ref.current?.close()}
          >
            <svg
              width="20"
              height="20"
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
          <IndiaMap traditions={traditions} picked={picked} onPick={onPick} />
          <div className="map-side">
            <p className="eyebrow">Find by place</p>
            <h2 className="disp" id="map-title">
              Every tradition has a home
            </h2>
            <p className="map-intro">
              Tap a flower to see the works made there. Choose a few and a
              garland strings them together.
            </p>
            <div className="map-chosen">
              <span className="rk">Your places</span>
              {chosen.length ? (
                <div className="plchips">
                  {chosen.map((place) => (
                    <button
                      key={place.handle}
                      type="button"
                      className="plchip"
                      aria-label={`Remove ${place.name}`}
                      onClick={() => onPick(place.handle)}
                    >
                      <i
                        style={{background: place.colour}}
                        aria-hidden="true"
                      />
                      {place.name}
                      <span aria-hidden="true">×</span>
                    </button>
                  ))}
                </div>
              ) : (
                <p>None yet. Tap any flower on the map.</p>
              )}
            </div>
            <div className="map-acts">
              <button
                type="button"
                className="btn"
                onClick={() => ref.current?.close()}
              >
                Show {total} {total === 1 ? 'work' : 'works'}
              </button>
              <button type="button" className="map-clear" onClick={onClear}>
                Clear places
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
