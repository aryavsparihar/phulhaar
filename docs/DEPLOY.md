# Putting the site on Shopify

## The short version: it is already deploying

Nothing needs setting up. The Hydrogen storefront exists in the admin, the
GitHub workflow is wired to it, and **every push to any branch is already built
and published to Oxygen**.

That is the check called "Storefront 1000184816" on each pull request. It is not
a test. It is the deployment.

The workflow is `.github/workflows/oxygen-deployment-1000184816.yml`, and the
whole of it is:

```
pnpm exec shopify hydrogen deploy
```

with `SHOPIFY_HYDROGEN_DEPLOYMENT_TOKEN` coming from the repository secret
`OXYGEN_DEPLOYMENT_TOKEN_1000184816`. That secret is already set, which is why
it has been working.

The deployment's address is printed on the run's summary page in GitHub, under
"Deployed to Oxygen".

## Which address a push lands on

Oxygen has environments, and a branch decides which one a push goes to.

| Branch        | Environment | Who can see it                          |
| ------------- | ----------- | --------------------------------------- |
| `main`        | Production  | Whoever the environment is set to allow |
| anything else | Preview     | Staff only, signed in to Shopify        |

So the work on `design-pack-build` is going to Preview, not to anything a
visitor could reach. **Merging into `main` is what publishes it.** There is no
separate "release" step and nothing else to run.

Environments are private by default, meaning a Shopify staff login is needed to
open them. A public environment is a setting in the admin, under Storefront
settings. Plans allow one public environment on Basic and above, and **none at
all on a development or trial store**.

## phulhaar.in today, and why the password page is not the thing to remove

phulhaar.in currently serves the **Online Store** — a Shopify theme, with its
own header, its own footer and "Powered by Shopify" at the bottom. That is a
different piece of software from this repository. Nothing in here changes it,
and none of the design work in here is visible there.

Two separate things are therefore true:

- The theme is behind the **storefront password** (Online Store → Preferences →
  Restrict store access). That is what visitors hit, and what the backend entry
  gets past.
- This app is behind **Oxygen's own privacy**, which is a staff login on the
  environment, not that password.

They are unrelated locks on unrelated things.

### The password has to come off before anyone can buy

Shopify's own migration guide is explicit: online store password protection
**prevents Hydrogen checkouts**. There are also long-standing reports that the
Storefront API refuses requests from a password-protected store with
`Online Store channel is locked`. So the password cannot simply be left on and
forgotten once this app is live.

It does not follow that it should come off now. While the catalogue is still
placeholder, the right order is:

1. Keep the storefront password on, so the old theme stays private.
2. Keep this app on Preview, where it is staff-only, until the real works are in.
3. When it is ready to open: point the domain at the Hydrogen storefront, lift
   the storefront password, and check that a real checkout completes.

Lifting the password first would make the old theme public, which is the one
thing nobody wants.

## Running a deployment by hand

Rarely needed, since every push deploys. If you want to:

```bash
pnpm exec shopify hydrogen link
```

```bash
pnpm exec shopify hydrogen env pull
```

```bash
pnpm build && pnpm exec shopify hydrogen deploy
```

`env pull` writes the store's variables into a local `.env`. It only touches
this machine; it does not change anything on Oxygen.

## Environment variables live in the admin, not in this repository

Set them under **Storefront settings → Environments and variables**, per
environment. They are read by the worker at run time, and a value can differ
between Production and Preview.

Shopify manages some of them itself and they cannot be edited:
`PUBLIC_STORE_DOMAIN`, `PRIVATE_STOREFRONT_API_TOKEN`, `PUBLIC_STOREFRONT_ID`,
`PUBLIC_CUSTOMER_ACCOUNT_API_CLIENT_ID`, `SHOP_ID`.

**Deployments are immutable.** Changing a variable does not change a deployment
that already exists — the environment has to be redeployed for the new value to
take effect. Oxygen offers to do that when you save.

`.env.example` in this repository lists every variable the app reads and what it
is for. It is documentation; it is not what runs in production.

## What is still owed before launch

`pnpm pre-launch` prints this list, and it is the one to go by rather than this
document, because it is worked out from the code. The headlines are a real
catalogue in place of the placeholders, the policies written in the admin, the
GST rates confirmed, and the gallery's own email address and social profiles.

## Sources

- [Deploy to Oxygen](https://shopify.dev/docs/storefronts/hydrogen/deploy/oxygen)
- [Oxygen environments](https://shopify.dev/docs/storefronts/hydrogen/deploy/oxygen/environments)
- [Managing deployments](https://shopify.dev/docs/storefronts/hydrogen/deploy/oxygen/manage-deployments)
- [Deploy from any CI/CD system with deployment tokens](https://shopify.dev/docs/storefronts/headless/hydrogen/deployments/custom-ci-cd)
- [Migrate from the online store to Hydrogen](https://shopify.dev/docs/storefronts/headless/hydrogen/migrate)
