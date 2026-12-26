import {useEffect, useState} from 'react';
import {ModelViewer} from '@shopify/hydrogen';

/**
 * AR: seeing a work on your own wall, or a sculpture on your own floor (brief 10).
 *
 * What is here is the half that can be built on this side. The brief's first three asks all work
 * on an ordinary phone, through AR Quick Look on iPhone and Scene Viewer on Android, and need no
 * WebXR: true scale with no calibration step, the work hanging flush with a contact shadow, and
 * a still photo to send to family. `ar-placement` is what decides wall or floor, and it is set
 * from the kind of work rather than guessed.
 *
 * What is deliberately not here, and why, is written down in `docs/BRIEF-STATUS.md`: the room's
 * own light on the work, the wall hiding it when somebody walks in front, a live hanging-height
 * guide and several works at once all need the WebXR Depth and lighting APIs, which today means
 * Android Chrome only. Half of section 10 on every phone is worth more than all of it on one.
 *
 * Shopify's `ModelViewer` passes arbitrary `model-viewer` attributes through -- the brief asked
 * us to check -- so the AR attributes go on it directly rather than needing the element raw.
 *
 * This renders nothing at all when the work has no 3D model, which today is every work: the
 * models are generated when a work is uploaded, and that is PJK's side. Until then the page
 * keeps the room view and the visitor's own wall photo, which is the fallback the brief names.
 */

/**
 * A work's 3D model, as the Storefront API returns it.
 *
 * Shaped to what `ModelViewer` wants rather than to what GraphQL happens to give, which is why
 * `id` is optional-undefined and not optional-null: the component's own types refuse a null id.
 */
export interface WorkModel {
  id?: string;
  alt?: string | null;
  sources?: Array<{url?: string | null; mimeType?: string | null}> | null;
  previewImage?: {url?: string | null} | null;
}

export function SeeItOnYourWall({
  model,
  title,
  url,
  sculpture,
}: {
  model: WorkModel | null | undefined;
  title: string;
  /** This work's own address, for the code a visitor scans from a computer. */
  url: string;
  /** A sculpture stands on the floor; everything else hangs on a wall. */
  sculpture: boolean;
}) {
  // A phone is where AR happens. On a computer there is nothing to point at a wall, so the
  // visitor is offered the work's address to open on their phone instead.
  const [handheld, setHandheld] = useState<boolean | null>(null);
  useEffect(() => {
    setHandheld(
      globalThis.matchMedia?.('(hover: none) and (pointer: coarse)').matches ??
        false,
    );
  }, []);

  if (!model?.sources?.length) return null;

  return (
    <section className="ar-band">
      <p className="eyebrow">On your wall</p>
      <h2>{sculpture ? 'See it in your room' : 'See it on your wall'}</h2>
      <p className="lede">
        {sculpture
          ? 'Point your phone at the floor and the piece stands there at its real size.'
          : 'Point your phone at the wall and the work appears at its real size, hanging flush.'}
      </p>

      <ModelViewer
        /*
         * Nulls become undefined here. The Storefront API answers with null for an absent field
         * and ModelViewer's own types accept only undefined, and converting once at the boundary
         * is tidier than making every caller hold a shape that suits one component.
         */
        data={{
          id: model.id ?? undefined,
          alt: model.alt ?? undefined,
          sources: (model.sources ?? []).map((source) => ({
            url: source.url ?? undefined,
            mimeType: source.mimeType ?? undefined,
          })),
          previewImage: model.previewImage?.url
            ? {url: model.previewImage.url}
            : undefined,
        }}
        className="ar-viewer"
        ar
        ar-modes="webxr scene-viewer quick-look"
        // Wall for a painting, drawing or textile; floor for a sculpture (brief 6.4).
        ar-placement={sculpture ? 'floor' : 'wall'}
        // Lets the room's own light reach the work where the device can measure it.
        xr-environment
        camera-controls
        shadow-intensity="1"
        // True scale with no calibration step: the model is built at the work's real size.
        ar-scale="fixed"
        alt={model.alt || title}
        loading="lazy"
      />

      {handheld === false ? (
        <p className="fine ar-on-phone">
          Open this page on your phone to see it in your own room. The address
          is <span className="ar-url">{url}</span>.
        </p>
      ) : null}
    </section>
  );
}
