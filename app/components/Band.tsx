import {useSectionText} from '~/components/SectionHead';
import type {Space} from '~/lib/lists.server';

/**
 * A band of a page, which the gallery can hide or space differently (brief 2.6).
 *
 * The rule asks for three things per section: whether it is shown, and how much space sits above
 * and below it. Two of them are here. Ordering is not: the bands are written out in each page in
 * the order the previews put them, and moving them from the admin would mean every page becoming
 * a list of names, which is a bigger change than this ticket should make quietly. That is said
 * plainly in the admin guide rather than left to be discovered.
 *
 * Matching is the same as `SectionHead`'s -- the page and section in the site's own words -- so
 * one `Page · Section text` entry both rewords a band and decides whether it appears. Somebody
 * who wants the gallery strip gone edits the entry they already used to retitle it.
 *
 * Hidden means not rendered at all, rather than hidden with CSS: a band nobody can see should
 * not be read out by a screen reader, found by in-page search, or fetched for.
 */

const SPACE_CLASS: Record<Exclude<Space, ''>, string> = {
  none: 'space-none',
  small: 'space-small',
  medium: 'space-medium',
  large: 'space-large',
};

export function Band({
  page,
  section,
  className = 'section',
  children,
  ...rest
}: {
  page: string;
  section: string;
  className?: string;
  children?: React.ReactNode;
} & Omit<React.HTMLAttributes<HTMLElement>, 'className' | 'children'>) {
  const written = useSectionText(page, section);
  if (written && !written.shown) return null;

  const classes = [
    className,
    written?.spaceAbove ? `above-${SPACE_CLASS[written.spaceAbove]}` : '',
    written?.spaceBelow ? `below-${SPACE_CLASS[written.spaceBelow]}` : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section className={classes} {...rest}>
      {children}
    </section>
  );
}
