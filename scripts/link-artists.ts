/**
 * Turns the artist's name, as the migration left it, into a real link to an artist.
 *
 * Products imported by the Store Migration app carry their artist as plain text in
 * `custom.artist_name`. The site does not read that and never will: it reads `phulhaar.artist`,
 * a reference to an artist entry. The difference is the whole point of the schema. A string
 * cannot carry a biography, a portrait, a state, a tradition or a page of her own, and two works
 * by one artist spelled two ways are two artists to a string and one to a reference.
 *
 * So every imported work is invisible for the same reason, and it is not a reason anyone would
 * guess from the admin: the name is right there on the product, in a field that looks correct.
 *
 *   pnpm link-artists --dry-run        what it would do, with no writes
 *   pnpm link-artists                  link works to artists that already exist
 *   pnpm link-artists --create-artists also create an entry for a name that has none
 *   pnpm link-artists --from=custom.artist_name   read the name from somewhere else
 *
 * Linking and creating are deliberately separate. Creating is the one thing here that cannot be
 * quietly undone later: a misspelling in an import becomes a second artist, and once works are
 * attached to both, merging them is hand work. So the default run links what it safely can and
 * prints the names it could not match, and you decide whether those are real artists or typos
 * before anything is created.
 *
 * It never deletes, never unlinks, and never overwrites an artist that is already set. A product
 * someone has corrected by hand is left exactly as it is.
 *
 * It needs PUBLIC_STORE_DOMAIN and PRIVATE_ADMIN_API_TOKEN, with read_products, write_products
 * and the metaobject scopes. docs/SETUP.md shows how to get the token into the environment
 * without it passing through a chat window or a shell history.
 */

import {ADMIN_API_VERSION, NAMESPACE} from './shopify/definitions.ts';

const dryRun = process.argv.includes('--dry-run');
const createArtists = process.argv.includes('--create-artists');
const fromFlag =
  process.argv
    .find((argument) => argument.startsWith('--from='))
    ?.slice('--from='.length)
    .trim() ?? 'custom.artist_name';

const [sourceNamespace, sourceKey] = fromFlag.split('.');
if (!sourceNamespace || !sourceKey) {
  console.error(
    `--from must look like "custom.artist_name", not "${fromFlag}".`,
  );
  process.exit(1);
}

const ARTIST_TYPE = 'phulhaar_artist';

interface GraphQLResponse<T> {
  data?: T;
  errors?: Array<{message: string}>;
}

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    console.error(
      `${name} is not set. Copy .env.example to .env and see docs/SETUP.md.`,
    );
    process.exit(1);
  }
  return value;
}

const domain = requireEnv('PUBLIC_STORE_DOMAIN');
const token = requireEnv('PRIVATE_ADMIN_API_TOKEN');
const endpoint = `https://${domain}/admin/api/${ADMIN_API_VERSION}/graphql.json`;

async function request<T>(
  query: string,
  variables: Record<string, unknown> = {},
): Promise<T> {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'X-Shopify-Access-Token': token,
    },
    body: JSON.stringify({query, variables}),
  });

  if (response.status === 429) {
    const retryAfter = Number(response.headers.get('retry-after') ?? 2);
    console.warn(`  rate limited, waiting ${retryAfter}s`);
    await new Promise((resolve) => setTimeout(resolve, retryAfter * 1000));
    return request<T>(query, variables);
  }

  if (!response.ok) {
    throw new Error(
      `Shopify answered ${response.status}. ` +
        (response.status === 401 || response.status === 403
          ? 'The Admin API token was refused. These tokens do not expire, so this ' +
            'means the custom app was uninstalled, the token was rotated, or it ' +
            'lacks the product and metaobject scopes.'
          : await response.text()),
    );
  }

  const payload = (await response.json()) as GraphQLResponse<T>;
  if (payload.errors?.length) {
    throw new Error(payload.errors.map((error) => error.message).join('; '));
  }
  return payload.data!;
}

/**
 * How two spellings of one name are judged the same. Case and stray spacing are noise from a
 * spreadsheet; anything else is left alone, because deciding that "Nidhi Jamwal" and "N. Jamwal"
 * are one person is a judgement, not a transformation.
 */
function normalise(name: string): string {
  return name.trim().replace(/\s+/g, ' ').toLowerCase();
}

// ---------------------------------------------------------------------------
// Reading the store
// ---------------------------------------------------------------------------

interface Artist {
  id: string;
  displayName: string;
  artistId: string | null;
}

async function everyArtist(): Promise<Artist[]> {
  const artists: Artist[] = [];
  let after: string | null = null;

  do {
    const page: {
      metaobjects: {
        nodes: Array<{
          id: string;
          displayName: string;
          fields: Array<{key: string; value: string | null}>;
        }>;
        pageInfo: {hasNextPage: boolean; endCursor: string | null};
      };
    } = await request(
      `
      query Artists($after: String) {
        metaobjects(type: "${ARTIST_TYPE}", first: 50, after: $after) {
          nodes { id displayName fields { key value } }
          pageInfo { hasNextPage endCursor }
        }
      }
    `,
      {after},
    );

    for (const node of page.metaobjects.nodes) {
      const field = (key: string) =>
        node.fields.find((entry) => entry.key === key)?.value ?? null;
      artists.push({
        id: node.id,
        displayName: field('display_name') || node.displayName,
        artistId: field('artist_id'),
      });
    }

    after = page.metaobjects.pageInfo.hasNextPage
      ? page.metaobjects.pageInfo.endCursor
      : null;
  } while (after);

  return artists;
}

interface Work {
  id: string;
  handle: string;
  name: string | null;
  linked: boolean;
}

async function everyWork(): Promise<Work[]> {
  const works: Work[] = [];
  let after: string | null = null;

  do {
    const page: {
      products: {
        nodes: Array<{
          id: string;
          handle: string;
          source: {value: string | null} | null;
          artist: {value: string | null} | null;
        }>;
        pageInfo: {hasNextPage: boolean; endCursor: string | null};
      };
    } = await request(
      `
      query Works($after: String, $ns: String!, $key: String!) {
        products(first: 50, after: $after) {
          nodes {
            id
            handle
            source: metafield(namespace: $ns, key: $key) { value }
            artist: metafield(namespace: "${NAMESPACE}", key: "artist") { value }
          }
          pageInfo { hasNextPage endCursor }
        }
      }
    `,
      {after, ns: sourceNamespace, key: sourceKey},
    );

    for (const node of page.products.nodes) {
      works.push({
        id: node.id,
        handle: node.handle,
        name: node.source?.value?.trim() || null,
        linked: Boolean(node.artist?.value),
      });
    }

    after = page.products.pageInfo.hasNextPage
      ? page.products.pageInfo.endCursor
      : null;
  } while (after);

  return works;
}

// ---------------------------------------------------------------------------
// Writing
// ---------------------------------------------------------------------------

/** The next free AT number, so a new artist follows the ones already there. */
function nextArtistId(artists: Artist[]): number {
  const numbers = artists
    .map((artist) => Number(artist.artistId?.replace(/^AT/, '')))
    .filter((value) => Number.isFinite(value));
  return (numbers.length ? Math.max(...numbers) : 0) + 1;
}

async function createArtist(name: string, artistId: string): Promise<Artist> {
  const result = await request<{
    metaobjectCreate: {
      metaobject: {id: string} | null;
      userErrors: Array<{field: string[]; message: string}>;
    };
  }>(
    `
    mutation CreateArtist($input: MetaobjectCreateInput!) {
      metaobjectCreate(metaobject: $input) {
        metaobject { id }
        userErrors { field message }
      }
    }
  `,
    {
      input: {
        type: ARTIST_TYPE,
        capabilities: {publishable: {status: 'ACTIVE'}},
        fields: [
          {key: 'display_name', value: name},
          {key: 'artist_id', value: artistId},
          {key: 'standing', value: 'active'},
        ],
      },
    },
  );

  const errors = result.metaobjectCreate.userErrors;
  if (errors.length || !result.metaobjectCreate.metaobject) {
    throw new Error(
      `could not create "${name}": ` +
        (errors.map((error) => error.message).join('; ') ||
          'no entry returned'),
    );
  }

  return {
    id: result.metaobjectCreate.metaobject.id,
    displayName: name,
    artistId,
  };
}

async function link(work: Work, artist: Artist): Promise<void> {
  const result = await request<{
    metafieldsSet: {userErrors: Array<{field: string[]; message: string}>};
  }>(
    `
    mutation Link($metafields: [MetafieldsSetInput!]!) {
      metafieldsSet(metafields: $metafields) {
        userErrors { field message }
      }
    }
  `,
    {
      metafields: [
        {
          ownerId: work.id,
          namespace: NAMESPACE,
          key: 'artist',
          type: 'metaobject_reference',
          value: artist.id,
        },
      ],
    },
  );

  const errors = result.metafieldsSet.userErrors;
  if (errors.length) {
    throw new Error(
      `could not link ${work.handle}: ` +
        errors.map((error) => error.message).join('; '),
    );
  }
}

// ---------------------------------------------------------------------------

async function main() {
  const artists = await everyArtist();
  const works = await everyWork();

  const byName = new Map(
    artists.map((artist) => [normalise(artist.displayName), artist]),
  );

  console.log(
    `${works.length} products, ${artists.length} artists already in the store.`,
  );

  const alreadyLinked = works.filter((work) => work.linked);
  const noName = works.filter((work) => !work.linked && !work.name);
  const candidates = works.filter((work) => !work.linked && work.name);

  if (alreadyLinked.length) {
    console.log(`${alreadyLinked.length} already have an artist; left alone.`);
  }
  if (noName.length) {
    console.log(
      `${noName.length} have no ${fromFlag} to read, so there is nothing to go on:`,
    );
    for (const work of noName.slice(0, 10)) console.log(`  ${work.handle}`);
    if (noName.length > 10) console.log(`  ... and ${noName.length - 10} more`);
  }

  const matched = candidates.filter((work) =>
    byName.has(normalise(work.name!)),
  );
  const unmatched = candidates.filter(
    (work) => !byName.has(normalise(work.name!)),
  );
  const newNames = [...new Set(unmatched.map((work) => work.name!.trim()))];

  if (newNames.length) {
    console.log(
      `\n${newNames.length} name(s) have no artist entry, across ` +
        `${unmatched.length} work(s):`,
    );
    for (const name of newNames) {
      const count = unmatched.filter(
        (work) => normalise(work.name!) === normalise(name),
      ).length;
      console.log(`  ${name}  (${count} work${count === 1 ? '' : 's'})`);
    }
    if (!createArtists) {
      console.log(
        '\n  Read that list before trusting it: a misspelling here becomes a second\n' +
          '  artist that is hand work to merge later. When it looks right, run again\n' +
          '  with --create-artists.',
      );
    }
  }

  const toDo = createArtists ? candidates : matched;
  if (!toDo.length) {
    console.log('\nNothing to link.');
    return;
  }

  console.log(`\n${toDo.length} work(s) to link:`);
  for (const work of toDo.slice(0, 20)) {
    console.log(`  ${work.handle}  ->  ${work.name}`);
  }
  if (toDo.length > 20) console.log(`  ... and ${toDo.length - 20} more`);

  if (dryRun) {
    console.log('\nDry run: nothing was changed.');
    return;
  }

  let nextNumber = nextArtistId(artists);
  let created = 0;
  let linked = 0;

  for (const work of toDo) {
    const key = normalise(work.name!);
    let artist = byName.get(key);

    if (!artist) {
      const artistId = `AT${String(nextNumber++).padStart(6, '0')}`;
      artist = await createArtist(work.name!.trim(), artistId);
      byName.set(key, artist);
      created += 1;
      console.log(`  created ${artist.displayName} (${artistId})`);
    }

    await link(work, artist);
    linked += 1;
  }

  console.log(
    `\nLinked ${linked} work(s)` +
      (created ? `, creating ${created} artist(s)` : '') +
      '. New artists have a name and an ID and nothing else: a biography, a ' +
      'portrait, a state and traditions are still yours to fill in, and until ' +
      'they are, the artist page will be bare.',
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
