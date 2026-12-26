import {Link, useRouteLoaderData} from 'react-router';
import {Eyebrow} from '~/components/Ornaments';
import type {RootLoader} from '~/root';
import type {SectionText} from '~/lib/lists.server';

/**
 * A section heading the gallery can rewrite (brief 3.1, "everything I can see, I can edit").
 *
 * Every section that carries an eyebrow and a heading uses this instead of writing them out. The
 * wording in the page stays, as the default; a `Page · Section text` entry for the same page and
 * section replaces the parts it fills in, field by field.
 *
 * Matching is on the words already on the page -- page "Home", section "On the wall" -- rather
 * than on an id invented for the purpose. It means somebody looking at the site can find the
 * entry to change without being told a code, which is the whole point of the rule, and an entry
 * that matches nothing simply does nothing rather than breaking a page.
 *
 * Case and spacing are ignored when matching, because "On the Wall" typed into the admin plainly
 * means the section called "On the wall" and failing silently over a capital letter would be
 * infuriating to debug from the outside.
 */
export function sectionKey(page: string, section: string): string {
  const fold = (value: string) =>
    value.trim().toLowerCase().replace(/\s+/g, ' ');
  return `${fold(page)}::${fold(section)}`;
}

export function useSectionText(
  page: string,
  section: string,
): SectionText | undefined {
  const data = useRouteLoaderData<RootLoader>('root');
  return data?.sections?.[sectionKey(page, section)];
}

export function SectionHead({
  page,
  section,
  eyebrow,
  heading,
  intro,
  as: Heading = 'h2',
  small = false,
  children,
}: {
  /** `h1` when this head opens the page. */
  as?: 'h1' | 'h2';
  /** The design's smaller heading, for a band that supports the one before it. */
  small?: boolean;
  /** The page, as the admin's own list names it: "Home", "The gallery". */
  page: string;
  /** The section, in the site's own words: "The gallery". */
  section: string;
  eyebrow?: string;
  heading: string;
  /**
   * The line under the heading, in the page's own words. Written here as the default so a section
   * reads properly on a store nobody has filled in yet; a `Page · Section text` entry replaces it.
   */
  intro?: string;
  /** Anything that belongs beside the heading, such as a "see all" link. */
  children?: React.ReactNode;
}) {
  const written = useSectionText(page, section);

  const shownEyebrow = written?.eyebrow || eyebrow;
  const shownHeading = written?.heading || heading;
  const shownIntro = written?.intro || intro;

  return (
    <div className="shead">
      <div className="shead-words">
        {shownEyebrow ? <Eyebrow>{shownEyebrow}</Eyebrow> : null}
        <Heading className={small ? 'disp h3' : 'disp h2'}>
          {shownHeading}
        </Heading>
        {shownIntro ? <p className="lede">{shownIntro}</p> : null}
      </div>
      {children}
      {/* A button only exists if the gallery wrote one; no page ships with one here. */}
      {written?.buttonLabel && written?.buttonLink ? (
        <Link className="btn ghost" to={written.buttonLink}>
          {written.buttonLabel}
        </Link>
      ) : null}
    </div>
  );
}
