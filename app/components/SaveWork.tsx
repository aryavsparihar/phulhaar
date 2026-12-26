import {useEffect, useState} from 'react';
import {SaveFlower} from '~/components/Ornaments';
import {
  onGarlandChange,
  readGarland,
  toggleSaved,
  writeGarland,
  type SavedWork,
} from '~/lib/garland-store';

/**
 * The garland on this device. `null` until the browser has been read, so nothing flashes "empty"
 * or "not saved" at someone who has saved a dozen works.
 */
export function useGarland() {
  const [works, setWorks] = useState<SavedWork[] | null>(null);
  useEffect(() => {
    setWorks(readGarland(globalThis.localStorage));
    return onGarlandChange(setWorks);
  }, []);
  const toggle = (work: SavedWork) =>
    writeGarland(
      globalThis.localStorage,
      toggleSaved(readGarland(globalThis.localStorage), work),
    );
  return {works, toggle};
}

/** The flower on a work. It blooms when the work joins your garland. */
export function SaveWork({
  work,
  withWords = false,
  className,
}: {
  work: SavedWork;
  /** The work page writes the action out beside the flower; a card shows the flower alone. */
  withWords?: boolean;
  className?: string;
}) {
  const {works, toggle} = useGarland();
  const [justSaved, setJustSaved] = useState(false);
  const saved = works?.some((entry) => entry.handle === work.handle) ?? false;
  const says = saved ? 'In your garland' : 'Add to your garland';

  return (
    <button
      type="button"
      className={[
        withWords ? 'btn ghost save-words' : 'msave',
        justSaved ? 'pop' : '',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
      aria-pressed={saved}
      aria-label={withWords ? undefined : `Add ${work.title} to your garland`}
      onClick={(event) => {
        // The flower often sits on top of a link to the work; pressing it must not follow it.
        event.preventDefault();
        event.stopPropagation();
        setJustSaved(!saved);
        toggle(work);
      }}
      onAnimationEnd={() => setJustSaved(false)}
    >
      <SaveFlower />
      {withWords ? says : null}
    </button>
  );
}
