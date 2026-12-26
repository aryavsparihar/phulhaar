import {useEffect, useRef, useState} from 'react';
import {Heart} from '~/components/Ornaments';
import {shareHref, type SavedWork} from '~/lib/garland-store';

/**
 * "Show it to family": a view-only link to these works.
 *
 * On a phone its own share sheet opens, where a person can be picked in any app. Elsewhere a
 * small card offers the link, WhatsApp and email. The link holds the works' addresses and
 * nothing about the person sending it.
 */
export function ShareGarland({
  works,
  className = 'gshare',
  label = 'Show it to family',
}: {
  works: SavedWork[];
  className?: string;
  label?: string;
}) {
  const [link, setLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const holder = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!link) return;
    const away = (event: Event) => {
      if (event instanceof KeyboardEvent) {
        if (event.key !== 'Escape') return;
        holder.current?.querySelector('button')?.focus();
      } else if (holder.current?.contains(event.target as Node)) return;
      setLink(null);
    };
    document.addEventListener('keydown', away);
    document.addEventListener('pointerdown', away);
    return () => {
      document.removeEventListener('keydown', away);
      document.removeEventListener('pointerdown', away);
    };
  }, [link]);

  const text =
    'These are the works I have been looking at. Which one do you like?';

  async function open() {
    if (link) return setLink(null);
    const url = `${window.location.origin}${shareHref(works)}`;
    if (
      window.matchMedia('(pointer: coarse)').matches &&
      typeof navigator.share === 'function'
    ) {
      // Closing the sheet without choosing anybody is not a failure.
      return navigator
        .share({title: 'My garland on Phulhaar', text, url})
        .catch(() => {});
    }
    setCopied(false);
    setLink(url);
  }

  return (
    <span className="sharer" ref={holder}>
      <button
        type="button"
        className={className}
        aria-expanded={Boolean(link)}
        onClick={() => void open()}
      >
        {className === 'gshare' ? <Heart /> : null} {label}
      </button>
      {link ? (
        <span
          className="sharecard"
          role="group"
          aria-label="Share your garland"
        >
          <span>
            Whoever opens this link sees the works in your garland, and can tell
            you which they love.
          </span>
          <span className="glink">
            <input
              readOnly
              value={link}
              aria-label="Link to your garland"
              onFocus={(event) => event.currentTarget.select()}
            />
            <button
              type="button"
              className="chip"
              onClick={() =>
                void navigator.clipboard
                  .writeText(link)
                  .then(() => setCopied(true))
                  .catch(() => {})
              }
            >
              <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </span>
          <span className="actions">
            <a
              className="more"
              target="_blank"
              rel="noopener noreferrer"
              href={`https://wa.me/?text=${encodeURIComponent(`${text} ${link}`)}`}
            >
              WhatsApp
            </a>
            <a
              className="more"
              href={`mailto:?subject=${encodeURIComponent('My garland on Phulhaar')}&body=${encodeURIComponent(`${text}\n\n${link}`)}`}
            >
              Email
            </a>
          </span>
        </span>
      ) : null}
    </span>
  );
}
