# Editing the site

Everything a visitor can read, see or click is meant to be changeable in Shopify without anyone
touching code (ticket #18, section 2.3). This is the walkthrough of where each thing lives.

The Shopify **theme editor does not work on this site**. Phulhaar is a Hydrogen storefront, so
there is no theme to edit: everything editable comes from **Content → Metaobjects**, product
metafields, **Content → Menus**, the blog, **Content → Files**, or **Settings**.

Run `pnpm shopify:setup` once against the store and every definition below appears, with its help
lines already written.

---

## Where each part of the site is edited

| What you want to change                         | Where                                                                       |
| ----------------------------------------------- | --------------------------------------------------------------------------- |
| The line above the header                       | Content → Metaobjects → **Site · Top line**                                 |
| The welcome card on Home                        | Content → Metaobjects → **Site · Welcome pop-up**                           |
| The Home banner, slide by slide                 | Content → Metaobjects → **Home · Banner slide**                             |
| The three studio notes on Home                  | Content → Metaobjects → **Home · In the studio note**                       |
| "One work, five minutes" on the Journal         | Content → Metaobjects → **Journal · Close look**                            |
| Any section's eyebrow, heading, intro or button | Content → Metaobjects → **Page · Section text**                             |
| The order of a page's sections, or hiding one   | Content → Metaobjects → **Page · Section order**                            |
| The garlands, and whose they are                | Content → Metaobjects → **Garland**, **Guest curator**                      |
| Frames offered on a work                        | Content → Metaobjects → **Frame set**, **Frame**                            |
| The footer's tagline, chips and contact line    | Content → Metaobjects → **Footer · Settings**                               |
| Which social networks show                      | Content → Metaobjects → **Social link**                                     |
| The Help centre's four cards                    | Content → Metaobjects → **Help · Quick link**                               |
| The Trade page's questions                      | Content → Metaobjects → **Trade · Question**                                |
| A tradition, and its flower on the map          | Content → Metaobjects → **Indian tradition**                                |
| An artist's profile                             | Arrives from PJK. Not edited here (see below)                               |
| A work: photos, sizes, tags, framing, care      | Products → the work → **Metafields**                                        |
| The footer's link columns                       | Content → Menus → `footer-gallery`, `footer-buying`, `footer-professionals` |
| Journal stories                                 | Content → Blog posts                                                        |
| Shipping, returns, terms, privacy               | Settings → Policies                                                         |
| The gallery's address, hours and notice         | Content → Metaobjects → **Phulhaar gallery**                                |

## The header's garland of names

The header's eight names, and the dropdowns under the four kinds, come from
**Content → Menus → `main-menu`**. It nests three deep, and each level means
something:

| Level | What it is                               | Example      |
| ----- | ---------------------------------------- | ------------ |
| 1     | One of the names across the top          | `Paintings`  |
| 2     | A column heading in that name's dropdown | `Traditions` |
| 3     | A link in that column                    | `Madhubani`  |

A name with nothing under it is a plain link with no dropdown, which is what
Traditions, Garlands, Artists and The journal are.

Two things are **not** taken from the menu, on purpose. Renaming `Paintings` to
something else keeps it a paintings dropdown — what kind of work a name stands
for is decided by the name it replaces, not by its wording, so renaming it does
not break the rule below. And every kind's dropdown keeps its **Newly arrived**
column at the end, because that column fills itself from the catalogue and a
menu cannot express a list that fills itself.

The menu is used **only once one of its names matches a name the site ships
with**. Every Shopify store is created with a `main-menu` already in it —
Shopify's own Home, Catalog and Contact — and that is not a garland. Rename the
first item to `Paintings` and the menu takes over; leave it as Shopify made it
and it is ignored.

If `main-menu` is empty, or does not exist, the site uses the garland it ships
with. The header is how everything else is found, so it is never allowed to be
empty. The same is true name by name: a column you create and leave with no
links in it does not cost you the whole dropdown.

What the header _does_ do by itself: a kind of work (Paintings, Drawings,
Sculpture, Textile & craft) appears in the garland, in its dropdown and in the
gallery tabs only while it has at least one work that is available to buy. List
the first sculpture and Sculpture appears; sell the last one and it goes again.
A work counts only if its **product type** is exactly `Painting`, `Drawing`,
`Sculpture` or `Textile & craft`.

## Some kinds of entry do not change the site yet

The admin defines more kinds of entry than the pages currently read. If you fill
one of these in, save it, and then look at the site and see no difference,
nothing is broken: the page that reads it has not been written yet.

To see which ones those are today, run:

```
pnpm pre-launch
```

It works the list out from the code rather than from this document, so it stays
right as the pages are built. A definition is counted as reached only if a page
queries it or something reachable points at it -- a kind of entry pointed at
only by another unread one is still unread.

## Four rules worth knowing

**Leaving a field empty means "use the wording the site ships with."** It does not mean "show
nothing". So a half-filled entry is safe: every other line keeps its default. To actually remove
something, use the `Shown` switch where there is one.

**Storefront access has to be on.** Open the definition, and under **Access** tick _Storefronts_.
The site cannot read a definition without it, and the symptom is that your change simply does not
appear. `pnpm shopify:setup` sets this for every definition it creates.

**An entry must be Active.** A draft entry is invisible to the site.

**A work must be published to the website's own sales channel.** This one catches everybody. A
product you upload is published to the Online Store, which is a different shop from this one. The
website is its own sales channel, and it is only ever sent the products published to it — so a
work can be Active, complete and perfectly visible in the admin and still not exist as far as the
site is concerned. On the product page, open the sales channels link to get the **Manage
publishing** dialog and tick the website's channel alongside the Online Store.

Doing that by hand for every upload gets old quickly. `pnpm publish-works --dry-run` lists what is
missing, and `pnpm publish-works` publishes every work that has an artist. It only ever adds, and
it tells you which products have no artist, since those stay hidden regardless. To stop the
problem recurring, set up a Shopify **Flow** that publishes to the website's channel whenever a
product is created.

**The artist has to be a link, not a name.** Products brought in by the Store Migration app carry
their artist as plain text, in a field called `custom.artist_name`. Nothing on the site reads it.
The site reads **Artist**, which is a link to an artist entry — and that is the point, because a
name cannot carry a biography, a portrait, a state, a tradition or a page of her own, and two
spellings of one artist are two artists to a name and one to a link.

This catches people because the product looks right: the artist's name is sitting there on the
page, in a field a row or two above the real one. The work is still invisible. Make the artist
under **Content > Metaobjects > Artist**, set it **Active**, then pick it in the product's
**Artist** field.

`pnpm link-artists --dry-run` does the whole catalogue at once: it reads the migrated names,
matches them to artists that already exist, and prints the names that match nothing. Read that
list before you trust it — a misspelling in an import becomes a second artist, and merging two
artists after works are attached to both is hand work. When it looks right,
`pnpm link-artists --create-artists` makes the missing ones and links everything up. It never
unlinks anything or overwrites an artist someone has already set by hand.

## What stays in code

The layout grid and the spacing inside each component, the animations, the light model and how the
lamp behaves, the AR, the drawing of India, and the filter and search logic. If something else
turns out to need code, it should be raised before it is hard-coded.

## Artists are not edited here

An artist's name, portrait, biography, statement, city and links all arrive from **pjk.co.in**,
from the public profile staff approved there, and are copied in automatically. Editing them in
Shopify would be overwritten the next time PJK sends an update.

Phulhaar holds no email address, no PAN, no Aadhaar and no bank details for an artist, and it is
built so that it cannot: there is no field for any of them, and a test fails the build if one is
added.

## Adding a tradition, and its flower on the map

1. **Content → Metaobjects → Indian tradition → Add entry.**
2. **Name** as it should read on the card, for example `Phad`.
3. **Place** as it should read underneath, for example `Shahpura, Bhilwara, Rajasthan`.
4. **One line** on what it is and who makes it.
5. **Latitude** and **Longitude** of the home town, to two decimal places. In Google Maps,
   right-click the town and the first line of the menu gives both.
6. **Flower colour**: leave empty and the next colour in the map's palette is used.
7. **Card side**: leave on `auto`. Choose left or right only if a card runs off the edge.
8. **Show on map** on, then **Save**. The flower appears at once.
9. Link the works: open each under **Products → Metafields → Tradition**. The count on the card
   updates by itself.

The Traditions page is a shorter list: the traditions with something to say for themselves. Fill
in **Look for** (what to notice in a work, in a sentence) and the tradition joins it, with **Note**
as the background underneath. The pictures beside it are works in that tradition.

To take a flower off, turn **Show on map** off. Deleting the entry would unlink every work that
points at it.

---

## The price a buyer sees, and the frames offered

Both are set per work, and both are covered in full in [GST.md](GST.md).

**The GST rate** goes on the work (Products → the work → Metafields → **GST rate**) as a plain
number: `5`, `12`, `18`. A work with no rate of its own falls back to the rate on its **Artwork
category**, so "paintings are 5%" is typed once instead of onto every painting. Empty in both
places, the work shows its price with no tax line rather than a guessed one.

**Frames** are three fields. **Framing available** turned off means no frames at all, whatever
else is filled in. **Frame override** is a list of frames for this work alone. **Frame set**
points at a reusable group, used when there is no override. "No frame" is always offered first
and never needs adding.

One thing to confirm in Shopify itself: under Settings → Taxes and duties, prices must be entered
**exclusive** of tax, because the work page adds GST on top of the Shopify price. Nothing in the
code can check that setting.

## Every field, definition by definition

Generated from `scripts/shopify/site-content.ts`, so it matches what the setup script creates.

### Site · Top line

The line above the header on every page. One entry. Keep it short: on a phone only the shorter wording is shown.

| Field                      | What it is                                                                       | Type |
| -------------------------- | -------------------------------------------------------------------------------- | ---- |
| Text                       | The sentence itself, on the left of the line.                                    | text |
| Shorter wording for phones | Shown instead of the sentence on narrow screens, where the full line would wrap. | text |
| Link label                 | The underlined words at the end of the line, for example "Verify a work".        | text |
| Link                       | Where the label goes. A path such as /verify, or a full address.                 | url  |

### Site · Welcome pop-up

The card that opens on Home a few seconds after the page loads. One entry. It is shown once per visitor and never to a signed-in customer who is already on the list. No discount: the brief is explicit about that.

| Field                   | What it is                                                                            | Type         |
| ----------------------- | ------------------------------------------------------------------------------------- | ------------ |
| On                      | Turn the pop-up off here without deleting what it says.                               | boolean      |
| Delay in seconds        | How long after Home loads it opens. Default 5. It waits if a commission card is open. | whole number |
| Eyebrow                 | The small line above the heading.                                                     | text         |
| Heading                 | The large line, for example "Welcome to Phulhaar".                                    | text         |
| Text                    | The sentence under the heading.                                                       | long text    |
| Email field placeholder | The grey words inside the empty email box.                                            | text         |
| Button label            | For example "Join the list".                                                          | text         |
| "Not now" label         | The quiet way out of the card.                                                        | text         |
| Thank-you heading       | Shown in place of the form once an address has been given.                            | text         |
| Thank-you text          | The line under the thank-you heading.                                                 | long text    |

### Home · Banner slide

One entry per slide of the Home banner, in the order set below. With no background picture the background colour shows. The text is always real text, never words inside a picture.

| Field                             | What it is                                                                                                                   | Type            |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | --------------- |
| Order                             | Lowest first. 1, 2, 3 and so on.                                                                                             | whole number    |
| Eyebrow                           | The small line above the headline.                                                                                           | text            |
| Headline                          | The large line on the slide.                                                                                                 | text            |
| Text                              | The sentence or two under the headline.                                                                                      | long text       |
| Button 1 label                    | The filled button.                                                                                                           | text            |
| Button 1 link                     | Where the filled button goes. A path such as /collections/all, or a full address.                                            | url             |
| Button 2 label                    | The outlined button. Optional.                                                                                               | text            |
| Button 2 link                     | Where the outlined button goes. Leave empty if there is no second button.                                                    | url             |
| Background colour                 | Used when there is no background picture.                                                                                    | color           |
| Background picture                | Fills the slide behind the text. At least 2,400 px wide. Leave empty to use the colour.                                      | file            |
| Picture position                  | Which part of the picture to keep when the slide is cropped.                                                                 | text            |
| Dimming                           | 0 to 60 per cent. A dark layer over the picture so the work and the text stay readable. Only used with a background picture. | whole number    |
| Front work                        | The work shown in front on this slide.                                                                                       | product         |
| Front picture                     | Used instead of a front work, where the slide shows something else.                                                          | file            |
| Show "Verified" tag               | The small tag on the front work.                                                                                             | boolean         |
| Is this the orbit slide           | The slide where three works turn slowly together. Only one slide should have this on.                                        | boolean         |
| Orbit uses the latest three works | On by default. Turn it off to choose the three works yourself in the field below.                                            | boolean         |
| Orbit works                       | Exactly three works, used when the setting above is off.                                                                     | list of product |

### Home · In the studio note

The cards under "Notes from where the work is made". Three to begin with; more are allowed and scroll sideways on a phone. Use studio photographs sent by the artists.

| Field      | What it is                                                            | Type         |
| ---------- | --------------------------------------------------------------------- | ------------ |
| Order      | Where this sits in the list. Lowest first: 1, 2, 3 and so on.         | whole number |
| Kicker     | The small line above the title, which says what kind of note this is. | text         |
| Title      | The heading on the card.                                              | text         |
| Two lines  | The short text under the title. Two lines is the room there is.       | long text    |
| Photo      | The picture at the top of the card. At least 1,200 px wide.           | file         |
| Link label | For example "Meet the artist".                                        | text         |
| Link       | Where the card goes: a work, an artist, or any address.               | url          |

### Journal · Close look

The "One work, five minutes" band on the Journal: a work with numbered spots on its picture, and a short note for each. The newest entry is the one shown, and with no entry the band is not on the page.

| Field | What it is                                                                                                                       | Type      |
| ----- | -------------------------------------------------------------------------------------------------------------------------------- | --------- |
| Title | A name for this entry, so you can find it again. Not shown on the site.                                                          | text      |
| Work  | The work to look at closely. Its first photo is used.                                                                            | product   |
| Spots | One spot to a line, up to six: per cent across, per cent down, title, note. `30 \| 45 \| The first line \| Drawn in one stroke.` | long text |

### Page · Section text

One entry per section on every page: its eyebrow, heading, intro and button, whether it is shown at all, and the space above and below it. This is where almost every line of wording on the site is edited.

| Field        | What it is                                                                                                                             | Type      |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| Page         | Which page this section is on.                                                                                                         | text      |
| Section      | Which section of that page, in the site's own words, for example "Find a work" or "In the studio".                                     | text      |
| Eyebrow      | The small line above the heading.                                                                                                      | text      |
| Heading      | The section heading.                                                                                                                   | text      |
| Intro        | The sentence under the heading. Takes bold, italics and links, for example "Remember a feeling, a moment or a colour? That is enough." | rich text |
| Button label | Leave empty for no button.                                                                                                             | text      |
| Button link  | Where the section's button goes. Leave empty if there is no button.                                                                    | url       |
| Shown        | Turn the whole section off without deleting it.                                                                                        | boolean   |
| Space above  | How much room between this section and the one before it.                                                                              | text      |
| Space below  | How much room between this section and the one after it.                                                                               | text      |

### Page · Section order

One entry per page. Drag the sections in the list to reorder the page; take one out to hide it. The sections themselves are "Page · Section text" entries.

| Field    | What it is                                                  | Type              |
| -------- | ----------------------------------------------------------- | ----------------- |
| Page     | Which page this order is for.                               | text              |
| Sections | The sections of that page, in the order they should appear. | list of reference |

### Garland

A set of works chosen to hang together: one for each of the six ritus, plus garlands around a colour, a room or a mood, and guest garlands.

| Field                | What it is                                                             | Type            |
| -------------------- | ---------------------------------------------------------------------- | --------------- |
| Name                 | For example "Hemant, the early winter" or "Blue Hours".                | text            |
| Season               | One of the six ritus, for a seasonal garland. Leave empty for a theme. | text            |
| Theme                | For a garland that is not seasonal, what it is around.                 | text            |
| Kicker               | The small line above the name.                                         | text            |
| Intro                | A sentence on why these works belong together.                         | long text       |
| Cover picture        | The picture on the garland card.                                       | file            |
| Works                | The works in this garland, in the order they should be shown.          | list of product |
| Strung by            | Who chose them, where it is someone on the team.                       | text            |
| Guest curator        | Used instead of "Strung by" for a guest garland.                       | reference       |
| Featured this season | The garland shown first on Home and on the Garlands page.              | boolean         |
| Order                | Where this sits in the list. Lowest first: 1, 2, 3 and so on.          | whole number    |

### Guest curator

Someone outside the gallery who has strung a garland or written for the journal.

| Field    | What it is                                                    | Type      |
| -------- | ------------------------------------------------------------- | --------- |
| Name     | As it should be shown.                                        | text      |
| Photo    | Square, at least 800 px.                                      | file      |
| One line | Who they are, in a sentence.                                  | text      |
| Bio      | The longer note about the curator, shown on the garland page. | rich text |
| Link     | The curator's own site or profile, shown under their name.    | url       |

### Frame set

A group of frames offered together. Many works share one set, so changing the set changes every work that points at it. A work can instead carry its own frames through the override field on the product.

| Field  | What it is                                                   | Type              |
| ------ | ------------------------------------------------------------ | ----------------- |
| Name   | For example "Paintings on canvas, standard four".            | text              |
| Frames | The frames in this set, in the order they should be offered. | list of reference |

### Frame

One frame style. Its price becomes a real variant on every work that offers it, because Shopify prices variants and not metafields.

| Field          | What it is                                                          | Type      |
| -------------- | ------------------------------------------------------------------- | --------- |
| Style name     | For example "Natural teak".                                         | text      |
| Material       | What the moulding is made of.                                       | text      |
| Swatch colour  | The colour shown in the frame chooser.                              | color     |
| Moulding width | How wide the frame itself is.                                       | dimension |
| Price          | Added to the work's price. Placeholder until the gallery sets them. | money     |
| Corner photo   | A close-up of one corner, so the moulding can be seen.              | file      |

### Footer · Settings

The footer on every page. One entry.

| Field                        | What it is                                                                     | Type         |
| ---------------------------- | ------------------------------------------------------------------------------ | ------------ |
| Tagline                      | Under the logo, for example "Every artist, a flower. The gallery, the thread." | text         |
| Venture line                 | For example "A venture of PAT & J.K. Co."                                      | text         |
| Chips                        | The small rounded labels, for example "Kathua, Jammu & Kashmir".               | list of text |
| Contact email                | The address under "Write to us".                                               | text         |
| Help centre label            | For example "Help centre".                                                     | text         |
| Help centre line             | The small line under it, for example "Raise a request".                        | text         |
| "Follow the gallery" heading | Above the social icons.                                                        | text         |
| Copyright line               | The line in the bottom bar.                                                    | text         |

### Social link

One entry per network, shown in the footer. The icons themselves stay in code, in each network's own colours and following its rules on size and spacing.

| Field       | What it is                                                    | Type         |
| ----------- | ------------------------------------------------------------- | ------------ |
| Network     | Which network this is.                                        | text         |
| Profile URL | The gallery's page on that network.                           | url          |
| Shown       | Hide a network without deleting it.                           | boolean      |
| Order       | Where this sits in the list. Lowest first: 1, 2, 3 and so on. | whole number |

### Help · Quick link

The four cards at the top of the Help centre.

| Field | What it is                                                             | Type         |
| ----- | ---------------------------------------------------------------------- | ------------ |
| Title | For example "Your orders".                                             | text         |
| Line  | The sentence under the title.                                          | text         |
| Link  | Where the quick-link card goes, for example /account or a policy page. | url          |
| Icon  | Which of the four drawn icons to use.                                  | text         |
| Order | Where this sits in the list. Lowest first: 1, 2, 3 and so on.          | whole number |

### Trade · Question

The Questions list on the Trade page.

| Field    | What it is                                                    | Type         |
| -------- | ------------------------------------------------------------- | ------------ |
| Question | As a professional would ask it.                               | text         |
| Answer   | Plainly, and promising nothing that is not decided.           | long text    |
| Order    | Where this sits in the list. Lowest first: 1, 2, 3 and so on. | whole number |
