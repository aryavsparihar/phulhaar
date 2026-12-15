/**
 * The checks from section 13 of the build brief that a machine can make, and a list of the ones
 * it cannot.
 *
 *   pnpm pre-launch
 *
 * It is run before handing the site over, and again on the day. Most of section 13 needs a
 * person — a walkthrough of the admin, four browsers, AR on two phones, fifty real search
 * phrases — and pretending otherwise would be worse than not checking at all. So this does the
 * part it can do honestly and then prints what is still owed, rather than printing a tick.
 *
 * It exits non-zero only on the automatic checks. The human list is information.
 */

import {readdirSync, readFileSync, statSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

interface Check {
  name: string;
  /** What is wrong, or an empty list when all is well. */
  problems: string[];
}

const checks: Check[] = [];

function read(path: string): string {
  try {
    return readFileSync(join(root, path), 'utf8');
  } catch {
    return '';
  }
}

function exists(path: string): boolean {
  try {
    statSync(join(root, path));
    return true;
  } catch {
    return false;
  }
}

/**
 * Source with its comments taken out.
 *
 * Every text check below has to run against what a visitor actually reads. The first version did
 * not, and flagged two comments that exist precisely to record that the thing they mention was
 * removed -- the note saying the map credit no longer says "MIT licence", and the one saying no
 * deposit is promised. A check that fires on the explanation of its own rule is noise.
 */
function withoutComments(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/(^|\s)\/\/[^\n]*/g, '$1');
}

/** Every file under a folder, recursively. Missing folders are simply empty. */
function filesUnder(dir: string): string[] {
  const out: string[] = [];
  const walk = (current: string) => {
    let entries;
    try {
      entries = readdirSync(join(root, current), {withFileTypes: true});
    } catch {
      return;
    }
    for (const entry of entries) {
      const path = `${current}/${entry.name}`;
      if (entry.isDirectory()) walk(path);
      else out.push(path);
    }
  };
  walk(dir);
  return out;
}

// ---------------------------------------------------------------------------
// The automatic checks
// ---------------------------------------------------------------------------

/**
 * Appendix A: nothing from the placeholder set may ship.
 *
 * The design pack's stand-in artworks, the museum paintings used in their place and the crops
 * used as artist portraits are all licensed or drawn for the design only. None of them is a
 * Phulhaar work and none may be listed, sold or served.
 */
checks.push({
  name: 'No placeholder artwork is served (Appendix A)',
  problems: filesUnder('public')
    // Only pictures, and only whole words: "girl-standing.svg" is the design's own vector art,
    // not a stand-in, and an earlier version of this check said it was.
    .filter((path) => /\.(jpe?g|png|webp|avif|gif|svg)$/i.test(path))
    .filter((path) =>
      /(^|[/_-])(placeholder|placeholders|stand-in|cleveland|museum|lorem)([/_.-]|$)/i.test(
        path,
      ),
    )
    .map((path) => `${path} looks like a placeholder`),
});

/**
 * The map's credit is required by the licences the data is shared under, and the earlier wording
 * named a licence that covers none of it.
 */
const mapModule = read('app/lib/map.ts');
// The credit as it is actually printed, not the module around it.
const mapCredit = /MAP_CREDIT =([\s\S]*?);\n/.exec(mapModule)?.[1] ?? '';
checks.push({
  name: 'The map keeps the credit its licences require',
  problems: [
    ...(mapCredit.includes('CC BY-SA 2.5')
      ? []
      : ['the outline licence is missing']),
    ...(mapCredit.includes('ODbL') ? [] : ['ODbL is missing']),
    ...(mapCredit.includes('CC BY 4.0')
      ? []
      : ['the state-lines licence is missing']),
    ...(/MIT licence/i.test(mapCredit)
      ? ['it still says "MIT licence", which is wrong']
      : []),
  ],
});

/** Section 2.4: the marks and icons the site needs, and the fonts it serves itself. */
checks.push({
  name: 'The brand files and fonts are present (2.4)',
  problems: [
    ...['public/brand/favicon.svg', 'public/manifest.webmanifest']
      .filter((path) => !exists(path))
      .map((path) => `${path} is missing`),
    ...['marcellus-latin-400-normal', 'mulish-latin-variable']
      .filter((name) => !exists(`public/fonts/${name}.woff2`))
      .map((name) => `the ${name} font is missing`),
  ],
});

/**
 * Nothing on the site may promise what has not been decided: a reply time, a returns window, a
 * deposit or a fee (brief 2.1 and 5). This looks for the shapes those promises take.
 */
const siteText = [...filesUnder('app/routes'), ...filesUnder('app/components')]
  .filter((path) => path.endsWith('.tsx'))
  .map((path) => withoutComments(read(path)))
  .join('\n');

checks.push({
  name: 'Nothing promises what is not decided (2.1, 5)',
  problems: [
    ...(/within \d+ (working )?(hours|days)/i.test(siteText)
      ? ['something promises a reply or dispatch time']
      : []),
    ...(/\b\d+[- ]day (returns?|window)/i.test(siteText)
      ? ['something promises a returns window']
      : []),
    ...(/\bdeposit\b/i.test(siteText) ? ['something mentions a deposit'] : []),
  ],
});

/** Section 11: the file that describes the gallery to language models. */
checks.push({
  name: 'llms.txt is served (11)',
  problems: exists('app/routes/[llms.txt].tsx')
    ? []
    : ['the llms.txt route is missing'],
});

/**
 * The three seams that are logged rather than sent. Not a fault — the PJK back end is not built —
 * but they must be found and wired before launch, so they are listed loudly here rather than
 * discovered by a customer whose request went nowhere.
 */
const unsent = [
  'app/routes/help.tsx',
  'app/routes/commissions.tsx',
  'app/routes/newsletter.tsx',
].filter((path) => /not sent|not added/i.test(read(path)));

/**
 * Which metaobject definitions nothing can currently reach.
 *
 * The schema defines more than the pages use, and that gap is the most confusing thing about a
 * half-built admin: the gallery fills in a Garland entry, saves it, looks at the site and sees
 * nothing. Nothing is broken, but nothing says so either.
 *
 * A type is reachable two ways, and the first version of this check only counted the first,
 * which made it report seventeen unread types when most were perfectly in use:
 *
 *  1. The app queries it by name -- `metaobjects(type: "phulhaar_home_banner")`.
 *  2. A field points at it, as `Indian tradition` is pointed at by a product's `traditions`
 *     metafield. Those are read through the product, never by type, so a search for the type
 *     name in the app finds nothing at all.
 *
 * Only a type that neither of those reaches is worth naming. It is reported, not failed: a
 * definition ahead of its page is the expected state during a build.
 */
function definedTypes(): string[] {
  const source =
    read('scripts/shopify/site-content.ts') +
    read('scripts/shopify/definitions.ts');
  return [
    ...new Set(
      [...source.matchAll(/type: '(phulhaar_[a-z_]+)'/g)].map((m) => m[1]),
    ),
  ].sort();
}

function queriedTypes(): string[] {
  const source = [
    ...filesUnder('app/lib'),
    ...filesUnder('app/routes'),
    ...filesUnder('app/components'),
  ]
    .filter((path) => /\.tsx?$/.test(path) && !path.includes('.test.'))
    .map((path) => read(path))
    .join('\n');

  return [
    ...new Set([...source.matchAll(/"(phulhaar_[a-z_]+)"/g)].map((m) => m[1])),
  ].sort();
}

/**
 * Reachability, followed all the way through.
 *
 * A type pointed at only by a type nothing reads is not reachable either, however many arrows
 * lead to it. `Page · Section text` is the example here: products do not point at it, the app
 * never queries it, and the only thing that does point at it is `Page · Section order`, which
 * nothing reads yet. Counting one hop called it reachable; it is not.
 *
 * So: start from what the app queries by name, add everything a product or artist metafield
 * points at (those are rendered on every work and artist page), then follow references out of
 * each reachable type until nothing new appears.
 */
function reachableTypes(): Set<string> {
  const siteContent = read('scripts/shopify/site-content.ts');

  const targetsIn = (source: string): string[] => [
    ...[
      ...source.matchAll(
        /metaobject_definition_type',\s*value: '(phulhaar_[a-z_]+)'/g,
      ),
      ...source.matchAll(/reference\('(phulhaar_[a-z_]+)'\)/g),
    ].map((m) => m[1]),
  ];

  // Products and artists are rendered, so anything their metafields point at is reached.
  const reachable = new Set([
    ...queriedTypes(),
    ...targetsIn(read('scripts/shopify/definitions.ts')),
  ]);

  // One block per metaobject definition. A definition's own `type:` sits at four spaces; a
  // field's sits at eight, which is what keeps the two apart.
  const edges = new Map<string, string[]>();
  for (const block of siteContent.split(/\n {2}\{\n/)) {
    const owner = /^ {4}type: '(phulhaar_[a-z_]+)'/.exec(block)?.[1];
    if (owner) edges.set(owner, targetsIn(block));
  }

  let grew = true;
  while (grew) {
    grew = false;
    for (const [owner, targets] of edges) {
      if (!reachable.has(owner)) continue;
      for (const target of targets) {
        if (!reachable.has(target)) {
          reachable.add(target);
          grew = true;
        }
      }
    }
  }

  return reachable;
}

const defined = definedTypes();
const reachable = reachableTypes();
const unread = defined.filter((type) => !reachable.has(type));

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------

let failed = 0;

console.log('Phulhaar, before handing over\n');

for (const check of checks) {
  if (check.problems.length === 0) {
    console.log(`  ok    ${check.name}`);
    continue;
  }
  failed += 1;
  console.log(`  FAIL  ${check.name}`);
  for (const problem of check.problems) console.log(`          ${problem}`);
}

console.log(
  `\nThe admin defines ${defined.length} kinds of entry; ${defined.length - unread.length} can be reached from the site.`,
);
if (unread.length > 0) {
  console.log('Defined, but nothing reads them or points at them yet:');
  for (const type of unread) {
    console.log(`  · ${type.replace(/^phulhaar_/, '')}`);
  }
  console.log(
    '  Filling one of these in is not a mistake, and nothing is broken --\n' +
      '  the page that reads it has not been written yet.',
  );
}

if (unsent.length > 0) {
  console.log(
    '\nForms that record but do not yet send (the PJK back end is not built):',
  );
  for (const path of unsent) console.log(`  · ${path}`);
}

console.log(`
Still needs a person (brief 13 and 14):

  · A walkthrough of the admin: change each line in 3.6 and see the page change.
  · Four browsers and three devices, at the widths in 2.4, looking for blur and bad crops.
    The automated suite covers sideways overflow only.
  · A keyboard and screen-reader pass. The axe-core suite reaches about a third of WCAG.
  · AR at true scale on an iPhone and an Android phone.
  · The feeling search against fifty real phrases from family and friends.
  · The Help centre end to end: both routes deliver, and the ticket number matches in all four
    places.
  · Filters against real works: counts right, Medium showing only what exists.
  · The map: add a tradition, link a work, see the flower, then remove it.
  · Settings > Taxes and duties: prices must be entered EXCLUSIVE of tax. The work page adds GST
    on top of the Shopify price, so a store set to tax-inclusive prices would show a total the
    checkout then disagrees with. No code here can read that setting. See docs/GST.md.

Still owed by the gallery (brief 14):

  · The Phulhaar email address, the real social profile URLs, the logo as vector artwork.
  · The policies, written in Settings > Policies, including the returns window.
  · Frame styles, frame prices and framed packing, entered as Frame metaobjects and pointed at
    by each work's Frame set or Frame override.
  · How soon we reply to a commission, and any deposit or fee.
  · The threshold for "Keeps its colour in lamp light".
  · GST rates for drawings, sculpture and textiles, confirmed with the CA, then set on each
    Artwork category (or on a work, where it differs from its category).
  · Each artist's consent before their works appear in "Be their first collector".
  · Every real artist, work, photograph and text, replacing every placeholder.
`);

if (failed > 0) {
  console.error(`${failed} check${failed === 1 ? '' : 's'} failed.`);
  process.exit(1);
}

console.log('Every automatic check passed.');
