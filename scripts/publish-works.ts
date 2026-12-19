/**
 * Publishes works to the website's own sales channel.
 *
 * A product uploaded in the admin is published to the Online Store and nothing else. The website
 * is a separate sales channel, and the Storefront API only ever returns what is published to the
 * channel its token belongs to. So a work can be complete, active and visible in the admin, and
 * still be invisible to the site — not filtered by it, but never sent to it. That is the single
 * most confusing failure this store can produce, because every surface says the work is fine.
 *
 * This script closes that gap, and reports the second gap while it is there: a work with no artist
 * is hidden by `isArtwork` on purpose, so publishing it changes nothing a visitor can see. Running
 * this with no arguments is therefore a decent answer to "why can't I see my works".
 *
 *   pnpm publish-works --dry-run     what it would do, with no writes at all
 *   pnpm publish-works               publish every work that has an artist
 *   pnpm publish-works --all         publish every product, artist or not
 *   pnpm publish-works --channel="Phulhaar"   name the channel rather than guessing it
 *
 * It only ever adds. Nothing here unpublishes a product or takes it off the Online Store, because
 * a script that can hide the catalogue is not a script to run while half-awake.
 *
 * It needs PUBLIC_STORE_DOMAIN and PRIVATE_ADMIN_API_TOKEN, with read_products, read_publications
 * and write_publications. docs/SETUP.md shows how to get the token into the environment without it
 * passing through a chat window or a shell history.
 */

import {ADMIN_API_VERSION, NAMESPACE} from './shopify/definitions.ts';

const dryRun = process.argv.includes('--dry-run');
const everything = process.argv.includes('--all');
const channelFlag = process.argv
  .find((argument) => argument.startsWith('--channel='))
  ?.slice('--channel='.length)
  .trim();

/**
 * Channels that are never the website, whatever else the store has turned on. Agentic is on this
 * list because Shopify turns it on by itself: left out, it is a second candidate and the script
 * stops to ask which one you meant on a store that only ever had one answer.
 */
const NOT_THE_WEBSITE = [
  'online store',
  'point of sale',
  'shop',
  'agentic',
  'inbox',
];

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
            'means the custom app was uninstalled, the token was rotated, or it lacks ' +
            'read_publications and write_publications. Check it in the admin under ' +
            'Settings > Apps and sales channels > Develop apps > the app > API ' +
            'credentials. The token is only shown in full once, so a lost one is ' +
            'rotated rather than read.'
          : await response.text()),
    );
  }

  const payload = (await response.json()) as GraphQLResponse<T>;
  if (payload.errors?.length) {
    throw new Error(payload.errors.map((error) => error.message).join('; '));
  }
  return payload.data!;
}

// ---------------------------------------------------------------------------
// Which channel is the website
// ---------------------------------------------------------------------------

interface Publication {
  id: string;
  catalog: {title: string} | null;
}

/**
 * Finds the channel to publish to. With `--channel` it matches that name. Without, it takes the
 * one channel that is not the Online Store, the till or the Shop app — which on this store is the
 * Hydrogen storefront. If that leaves it with a choice to make, it refuses and prints the names
 * rather than guessing, because publishing the catalogue to the wrong channel is not something you
 * would notice quickly.
 */
async function findChannel(): Promise<Publication> {
  const data = await request<{publications: {nodes: Publication[]}}>(`
    query Publications {
      publications(first: 50, catalogType: APP) {
        nodes {
          id
          catalog { title }
        }
      }
    }
  `);

  const channels = data.publications.nodes;
  const named = (channel: Publication) => channel.catalog?.title ?? '(unnamed)';

  if (channelFlag) {
    const wanted = channels.filter(
      (channel) => named(channel).toLowerCase() === channelFlag.toLowerCase(),
    );
    if (wanted.length !== 1) {
      console.error(
        `No single channel is called "${channelFlag}". The store has: ` +
          channels.map(named).join(', '),
      );
      process.exit(1);
    }
    return wanted[0]!;
  }

  const candidates = channels.filter(
    (channel) => !NOT_THE_WEBSITE.includes(named(channel).toLowerCase()),
  );

  if (candidates.length !== 1) {
    console.error(
      candidates.length === 0
        ? "This store has no sales channel other than the Online Store. The website's " +
            'channel is created when the Hydrogen storefront is set up in the admin.'
        : 'More than one channel could be the website: ' +
            candidates.map(named).join(', ') +
            '. Say which with --channel="<name>".',
    );
    process.exit(1);
  }

  return candidates[0]!;
}

// ---------------------------------------------------------------------------
// What is in the catalogue
// ---------------------------------------------------------------------------

interface Product {
  id: string;
  handle: string;
  status: string;
  productType: string;
  artist: {value: string} | null;
  resourcePublicationsV2: {
    nodes: Array<{isPublished: boolean; publication: {id: string}}>;
  };
}

async function everyProduct(): Promise<Product[]> {
  const products: Product[] = [];
  let after: string | null = null;

  do {
    const page: {
      products: {
        nodes: Product[];
        pageInfo: {hasNextPage: boolean; endCursor: string | null};
      };
    } = await request(
      `
      query Products($after: String) {
        products(first: 50, after: $after) {
          nodes {
            id
            handle
            status
            productType
            artist: metafield(namespace: "${NAMESPACE}", key: "artist") { value }
            resourcePublicationsV2(first: 25) {
              nodes { isPublished publication { id } }
            }
          }
          pageInfo { hasNextPage endCursor }
        }
      }
    `,
      {after},
    );

    products.push(...page.products.nodes);
    after = page.products.pageInfo.hasNextPage
      ? page.products.pageInfo.endCursor
      : null;
  } while (after);

  return products;
}

// ---------------------------------------------------------------------------
// Doing it
// ---------------------------------------------------------------------------

/** Shopify takes a list per call; this keeps each call well inside the cost limit. */
function inChunks<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }
  return chunks;
}

async function main() {
  const channel = await findChannel();
  const channelName = channel.catalog?.title ?? '(unnamed)';
  console.log(`The website's channel is "${channelName}".`);

  const products = await everyProduct();
  console.log(`The store holds ${products.length} products.`);

  const published = (product: Product) =>
    product.resourcePublicationsV2.nodes.some(
      (entry) => entry.isPublished && entry.publication.id === channel.id,
    );

  const withoutArtist = products.filter((product) => !product.artist?.value);
  const considered = everything
    ? products
    : products.filter((product) => product.artist?.value);
  const toPublish = considered.filter((product) => !published(product));

  if (withoutArtist.length) {
    console.log(
      `\n${withoutArtist.length} have no artist set, so the site hides them whatever ` +
        `channel they are on:`,
    );
    for (const product of withoutArtist.slice(0, 10)) {
      console.log(`  ${product.handle}  (${product.productType || 'no type'})`);
    }
    if (withoutArtist.length > 10) {
      console.log(`  ... and ${withoutArtist.length - 10} more`);
    }
    if (!everything) {
      console.log('  Pass --all to publish them anyway.');
    }
  }

  if (!toPublish.length) {
    console.log(
      `\nNothing to publish: every work is already on "${channelName}".`,
    );
    return;
  }

  console.log(`\n${toPublish.length} to publish to "${channelName}":`);
  for (const product of toPublish.slice(0, 20)) {
    console.log(`  ${product.handle}`);
  }
  if (toPublish.length > 20) {
    console.log(`  ... and ${toPublish.length - 20} more`);
  }

  if (dryRun) {
    console.log('\nDry run: nothing was changed.');
    return;
  }

  for (const chunk of inChunks(toPublish, 50)) {
    const result = await request<{
      publicationUpdate: {
        userErrors: Array<{field: string[]; message: string}>;
      };
    }>(
      `
      mutation Publish($id: ID!, $add: [ID!]) {
        publicationUpdate(id: $id, input: {publishablesToAdd: $add}) {
          userErrors { field message }
        }
      }
    `,
      {id: channel.id, add: chunk.map((product) => product.id)},
    );

    const errors = result.publicationUpdate?.userErrors ?? [];
    if (errors.length) {
      throw new Error(errors.map((error) => error.message).join('; '));
    }
  }

  console.log(
    `\nPublished ${toPublish.length} to "${channelName}". The site caches its queries, ` +
      'so give it a few minutes before deciding it did not work.',
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
