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
**prevents Hydrogen checkouts**. So the password cannot be left on and forgotten
once the gallery is really selling.

It does **not** stop this app reading the catalogue, which is the thing people
assume. A password-protected store answers `Online Store channel is locked` to
Storefront API requests that carry **no** access token; Hydrogen always sends
one, and Oxygen sets it. The lock is on the Online Store channel, not on the API.

So it does not follow that the password should come off now. While the catalogue
is still placeholder, the right order is:

1. Keep the storefront password on, so the old theme stays private.
2. Put this app where people can see it, gated by its own `SITE_PASSWORD` -- see
   the next section.
3. When it is ready to open: move the remaining domains, clear `SITE_PASSWORD`,
   lift the storefront password, and check that a real checkout completes.

Lifting the password first would make the old theme public, which is the one
thing nobody wants.

## Putting it on the real domains before launch

The goal: phulhaar.com serves **this** app, and anyone who visits sees a password page, because
the gallery is not open yet.

Five steps, and the order matters.

**First, where any of this lives.** The Hydrogen storefront is a **sales channel**, not a section
of Settings. Settings is where Domains lives, and that is the one step of the five that happens
there. Everything else starts at:

**Sales channels > Hydrogen > (the storefront) > Storefront settings**

The storefront's own overview page lists its environments. Per-environment things -- URL privacy,
redeploying -- hang off the **...** menu beside an environment on that page, rather than sitting
in Storefront settings itself.

### 1. Have the work on `main` -- done

A domain attached to the Hydrogen storefront serves **Production**, and Production is whatever is
on `main`. That is the step it is easy to skip, because nothing on the Domains page mentions it.

Before the design pack was merged, `main` had the routes but none of the design, and -- the part
that mattered -- **no password gate**, because the gate was one of the commits sitting on
`design-pack-build`. Pointing a domain at Production then would have put a half-built and entirely
open site on a real address.

That merge has happened, and Production has been rebuilt from it; merging does that by itself.
The step is recorded here because it comes back with every later phase: whatever is going to be
on a domain has to be on `main` before the domain is moved.

### 2. Set SITE_PASSWORD, while the environment is still private

The gate goes on **before** the door opens, not after.

**Sales channels > Hydrogen > (the storefront) > Storefront settings > Environments and
variables**. Under **Custom variables**, choose **Add variable**:

| Field        | Value                              |
| ------------ | ---------------------------------- |
| Key          | `SITE_PASSWORD`                    |
| Value        | whatever you intend to tell people |
| Secret       | tick it -- it is a credential      |
| Environments | Production                         |

Ticking **secret** hides the value in the admin afterwards. That is the right setting for a
password, with one consequence worth knowing: you cannot read it back later, only replace it. You
will be telling people the password anyway, so this is rarely a problem, but it is not reversible
by looking.

Type the value straight into the admin. It does not belong in this repository, in a chat window,
or in a commit message -- the only places it needs to exist are the Oxygen variable and whatever
you say to the people you are showing the site to.

#### Then redeploy, because saving is not enough

**Deployments are immutable.** A deployment keeps the variable values it had when it was built, so
the one already running does not pick this up. The admin offers to redeploy the affected
environments when you save; take the offer. If you miss it, go to the storefront overview page,
open the **...** menu on the Production environment and choose **Redeploy environment**.

A redeploy rebuilds the environment from the same code as its current deployment, with the
environment's current variables. It is not a new build of anything, so it is quick, and it cannot
pick up code you have not deployed.

Two limits worth knowing: redeploy works for Production and custom environments but **not for
Preview**, and an environment takes at most 110 variables.

#### Check it before going any further

Private is what makes this the one moment the gate can be checked safely. After the redeploy, open
the `o2.myshopify.dev` address while signed in to Shopify as staff. Staff login gets you past
Oxygen's privacy, and what should greet you then is the **password page** -- not the site. That is
the gate running on Oxygen rather than on a laptop.

If the site loads instead, the variable has not reached the deployment. Nothing below should
happen until it has.

**Done, 15 December 2026.** The password page came up on the Production address. Worth recording
why it took until then: `SITE_PASSWORD` had been set in the admin on 7 November, but the code that
reads it only reached `main` with the design-pack merge on 15 December. For five weeks the
variable sat on an environment running a build that had never heard of it. Setting the variable is
half the job, and it is the half that looks finished.

What the gate does once it is on: every request gets the password page instead of the site,
served by the worker **before** Hydrogen runs. No page, no data, and no Storefront API call made
on behalf of someone who has not given the password. It answers 401 with `Cache-Control: no-store`
and an `X-Robots-Tag`, so a crawler that arrives early does not index an empty shell. Someone who
gives the password gets a cookie good for thirty days and lands on the page they originally asked
for, so a deep link shared with an artist still works.

**Two paths are not the worker's, on the `o2.myshopify.dev` address.** Oxygen answers
`/robots.txt` itself, with `User-agent: * / Disallow: /`, and `/sitemap.xml` with its own 404.
Neither reaches the gate. That is a stronger result than the gate would have given, not a weaker
one -- a blanket disallow beats a 401 for keeping crawlers out -- but it is worth knowing the
difference, because on a **custom domain** those two paths do reach the worker and are gated like
everything else. The same site answers them differently depending on which address you ask.

Measured on the public Production URL, 15 December 2026, signed out:

| Path               | Result                      |
| ------------------ | --------------------------- |
| `/`                | 401, password page          |
| `/artists`         | 401                         |
| `/collections/all` | 401                         |
| `/robots.txt`      | 200, Oxygen's `Disallow: /` |
| `/sitemap.xml`     | 404, Oxygen's               |

The 401 body is 2.5 KB and the only words in it are the gallery's name and the password prompt --
no artist, no title, no price. The header on the wire reads `x-robots-tag: none` rather than the
`noindex, nofollow` the code sets at `gate.server.ts`; Oxygen appears to normalise it, and
[Google treats `none` as equivalent](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag),
so the effect is the same.

Changing `SITE_PASSWORD` later signs everybody out, because the cookie is a digest of the password
and `SESSION_SECRET`, not the password itself.

### 3. Make the Production environment public

Only once the step above has been seen to work -- it has. Oxygen environments are **private by default**,
and private means a visitor has to be logged in to the Shopify store to see anything. That is fine
for staff review and useless for showing the site to an artist or a photographer.

On the storefront overview, click the **...** beside the **Production** environment and choose
**Edit environment**. **URL privacy** is in there: set it to **Public** and save. (Depending on
the admin's version you may instead find it under Storefront settings > Environments and
variables, with the environment selected. Same setting, same effect.)

Plans allow **one** public environment on Basic, Grow and Advanced (25 on Plus). Development and
trial stores get **none**, so this step needs the store to be on a paid plan.

**One means one, and Preview may already have it.** Saving can fail with "You've reached your
plan's limit of 1 public environment", which reads like a billing problem and is not one. Some
other environment is holding the slot. Set that one back to **Private** first, then Production to
Public. Do not upgrade the plan to get a second: Production is the only environment that needs to
be public, and Preview being private is the right state anyway -- branch builds are for staff, and
staff are signed in.

Worth checking while you are in there, rather than assuming: which environments `SITE_PASSWORD`
applies to. Scoped to both Preview and Production, as it is here, a public Preview was still
gated. Scoped to Production only, a public Preview would have been serving the site to anyone
with the URL -- and `robots.txt` is Hydrogen's stock one, which does not disallow crawling and
does advertise the sitemap.

### 4. Point the domain at the Hydrogen storefront

**Last, not first.** Shopify's go-live guide puts the domain after the environment is public, and
a custom domain on a private environment has been reported to just bounce back to the
`o2.myshopify.dev` alias. The domain is the last thing to move, not the first.

Today every custom domain is attached to the **Online Store** -- the theme. Settings > Domains
shows this: the domains are grouped under "Online Store", and the Hydrogen storefront appears as
a separate target, named "Hydrogen" in the change-target dialog.

Moving one is done on that page, by changing which target the domain points at. A domain serves
one target at a time, so a domain moved here stops serving the theme.

Move **one** domain first -- phulhaar.in, say -- and leave phulhaar.com on the theme until the app
has been looked at on a real domain. Nothing about the move is hard to undo, but doing it to the
primary domain first means finding out in public.

One thing to notice before saving: phulhaar.in is typed as the **market domain for India**.
Changing its target does not change the market, but it is worth knowing that the two settings sit
on the same domain, and that Settings > Domains is where both live.

**Done, 15 December 2026.** Three domains were moved, not one: phulhaar.com, phulhaar.in and
phulhaargallery.in all serve the app and all answer 401 with the password page, 2,561 bytes of it,
on `/`, `/artists` and `/robots.txt` alike. Checked signed out, from outside.

`robots.txt` confirms the custom-domain difference described above: on these three it is the
worker's 401, not Oxygen's `Disallow: /`. The `X-Robots-Tag` here reads `noindex, nofollow` --
the value the code sets -- where the `o2` address normalises it to `none`.

**phulhaargallery.com is still on the Online Store**, and 301s to
`42gy1i-11.myshopify.com`, which puts the store's internal handle in a customer's address bar. Not
urgent and not a leak, but it should either move across with the others or be set to redirect to
phulhaar.com before launch.

### 5. Leave Shopify's own password on

Settings > Online Store > Preferences > Restrict store access stays **on**. It is a different
lock on a different thing: it keeps the old theme private on any domain still pointing at the
theme. The two do not interfere.

The one thing it does do is **block checkout** -- Shopify's migration guide says so plainly. That
does not matter yet, because Release 1 sells by enquiry and the cart is off (`SHOW_CART = false`).
It does have to come off before anyone can buy.

It does **not** block the app from reading the catalogue. The "Online Store channel is locked"
error that a password-protected store returns is for requests that carry **no** Storefront API
token; Hydrogen always sends one, and Oxygen sets it for you.

### Opening the gallery

Clear `SITE_PASSWORD`, redeploy, and turn Shopify's password off so checkout works. Move any
remaining domains across. There is nothing else to switch.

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
- [Take your storefront live](https://shopify.dev/docs/storefronts/hydrogen/deploy/go-live) -- the
  one that puts the domain after the environment is public
- [Manage Oxygen deployments](https://shopify.dev/docs/storefronts/hydrogen/deploy/oxygen/manage-deployments)
  -- where Redeploy environment lives, and which environments it works for
