# Where the build stands against the brief

Written 16 December 2026, against the ticket email and
`Phulhaar-website-build-brief.docx`. This is the answer to the brief's own
section 12.4: what is built, what is not, and what cannot be done as described
along with what was done instead.

It is kept honest on purpose. A thing listed as **done** means the site does it
today and there is a test or a check you can run; a thing listed as **not built**
means exactly that, however much of the design around it exists.

## The one thing that affects everything else

The store holds **one product**, whose product type is `MDF Board Art`, and
**one artist**, whose portrait is a placeholder. No work carries a
`phulhaar.artist` metafield.

Everything on the site that shows works is therefore correctly showing nothing.
The gallery, the artists, the garlands, the search and the map all work; they
are empty because the catalogue is empty. Until real artists, works and
photographs are in the admin, the site will keep looking like the previews with
the pictures taken out, and no amount of code will change that. This is brief
section 14's outstanding list, not a defect.

One consequence is worth knowing before it surprises anyone: a kind of work
appears in the header only while it has an available work (see 2.10 below), and
a product counts only if its **product type** is exactly `Painting`, `Drawing`,
`Sculpture` or `Textile & craft`. The one product in the store matches none of
them, which is why the garland currently shows four names instead of eight.

## Section by section

### 1. The Shopify backend, set up first

**Done.** `pnpm shopify:setup` creates every metaobject definition and product
metafield in section 3 of the brief, named after the page and section it
controls, each field carrying a help line. `pnpm pre-launch` reports that all
**24** kinds of entry can be reached from the site. `docs/ADMIN-GUIDE.md` is the
table of where each part is edited.

**Still owed:** the walkthrough recording.

### 2. Total control from Shopify

| #    | What the brief asks                                                                    | State        |
| ---- | -------------------------------------------------------------------------------------- | ------------ |
| 2.1  | Welcome pop-up: on/off, delay, every line                                              | Done         |
| 2.2  | Banner slides: colour, picture, dimming, text, buttons, order                          | Done         |
| 2.3  | Three rotating orbit works                                                             | Done         |
| 2.4  | In the studio: three notes                                                             | Done         |
| 2.5  | Every heading, intro and button, with rich text                                        | Done         |
| 2.6  | Order, whether shown, and space per section                                            | Done on Home |
| 2.7  | Garlands, artists, traditions, journal, guides, top line, quick links, trade questions | Done         |
| 2.8  | Every work: photos, words, sizes, tags, framing, care                                  | Done         |
| 2.9  | Filter options and their order                                                         | Done         |
| 2.10 | A kind appears only while it has an available work                                     | Done         |

On **2.6**: the admin has had `Shown`, `Space above`, `Space below` and a whole
`Page · Section order` entry since the schema was written, and nothing read any
of them until now. They work on the home page, which is the only page built from
several bands — everywhere else there is a single section and nothing to put in
an order. The ordering is keyed by page name, so a page that grows bands later
needs one line, not a mechanism.

On **2.10**: a kind leaves the header, its dropdown and the gallery tabs when it
has no available work, and returns by itself when one is listed. The gallery's
grey "empty" tab is a different thing: that marks a kind the current filters
have emptied.

**The header comes from `main-menu` too**, three levels deep: the name, its
column headings, and the links under each heading. It is adopted only once one
of its names matches a name the site ships with: every Shopify store is created
with a `main-menu` already in it, and reading that blindly would have replaced
the garland with Shopify's own `Home, Catalog, Contact` the first time the site
was deployed. Two things stay in code
because they are structure rather than wording — the kind of work a name stands
for, which is what makes it a dropdown and what the 2.10 rule keys on, and the
self-filling "Newly arrived" column that closes every kind's panel. An empty or
missing menu falls back to the shipped garland, name by name, because the header
is how everything else is found.

With that, nothing a visitor can read or click in the chrome is beyond the
admin.

### 3. Footer, policies, Help centre

| #   | What the brief asks                                                | State             |
| --- | ------------------------------------------------------------------ | ----------------- |
| 3.1 | One Shopify menu per footer column; Footer · Settings; Social link | Done              |
| 3.2 | "Cookie settings" opens `privacyBanner.showPreferences()`          | Done              |
| 3.3 | Help centre page and form, in the brief's order                    | Done              |
| 3.4 | Routing, BCC, five-character ticket numbers                        | Done in this half |

On **3.2**: the link opens the banner's preferences when the gallery has set a
banner up in Settings → Customer privacy, and otherwise goes to `/cookies`,
which says in plain words what the site keeps on the device. A link that
silently did nothing would be worse than either.

On **3.4**: Phulhaar's half of the contract is built — the same alphabet, the
same length, and a check that a number PJK issued is well formed. The shared
store that guarantees no number is issued twice across the two sites is PJK's,
and PJK's Help Center back end is not built yet. Until it is, **the form writes
the email and the visitor sends it**: the last step opens their own mail with
the ticket number, the address and everything they typed already in it, copied to
the technical address when it is about the site. `/commissions` works the same
way, and nothing a visitor types on either is kept or logged here. That is also
why neither form takes attachments: they are added to the email. `/newsletter`
still records without sending.

### 4. Sharp at every size

| #   | What the brief asks                                                                           | State                                                                     |
| --- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| 4.1 | Logos in vector everywhere                                                                    | Wordmark and favicon are SVG; **the original logo artwork is still owed** |
| 4.2 | Official social icons in their own colours                                                    | Icons in code; the real profile URLs are owed                             |
| 4.3 | Artwork photos through the CDN with srcset at 1×, 2×, 3×                                      | Done (Hydrogen `Image`)                                                   |
| 4.4 | Self-hosted WOFF2, SVG favicon with PNG fallbacks, 192 and 512 icons, 1200 × 630 link picture | Done                                                                      |
| 4.5 | Tested at 320, 390, 768, 1024, 1440, 1920 and 200% zoom                                       | Partly: 375 and desktop are checked in the e2e suite                      |

On **4.4**: there were no Open Graph or Twitter tags at all, so every Phulhaar
link shared anywhere arrived as a bare address. A work, a story and an artist
now share their own picture; everything else shares a card made for the purpose.

### 5. The pages

Every page in the design folder is built to its design: Home, the gallery and
its sculpture view, the work page, Find a work, Traditions, Garlands, a shared
garland, Artists, the Journal, a story, Guides, Verify, Trade, the Help centre,
Your garland, Cart and My account. The lamp's fringe sways when it is moved. Where the site differs from the drawing, it
is for one of these reasons:

- **No record exists to show.** Commission tracking, owner's keys, certificate
  downloads and a garland that follows a customer between devices are drawn in
  My account. Each needs a PJK or Shopify record that is not kept yet, so each is
  left out rather than faked.
- **A switch belongs to someone else.** "Continue with Google" and "Facebook" are
  settings in Shopify's customer accounts. Signing in is Shopify's own emailed
  code, which is what the design describes.
- **The gallery decided otherwise.** Cart is hidden in the header while the site
  is enquiry only, and the row of colour swatches over All artworks was removed.
- **It needs content.** "One work, five minutes" on the Journal appears with the
  first **Journal · Close look** entry, the studio film with the first story
  tagged `Film` or `Studio visit`, and the AR view with the first 3D model.

### 6. Sculpture

**Done.** The work page switches on product type: no framing, no hanging row, no
wall views; views are The work, Close up and Maker's mark; the tag reads
"Original sculpture". The gallery's sculpture view heads Medium as "Material",
shows "Where it sits" and "Indoors or out", hides what does not apply, and
clears filters that cannot survive a change of kind. **AR for sculpture is not
built** (see 10), and each piece will need a real 3D scan.

### 7. The map

**Done.** Lambert conformal conic, standard parallels 12° N and 28° N, centred
on 80° E 22° N, the brief's own constants, with a test value. Adding a flower is
the seven steps in the ticket. The corrections of 8 December are in: Patangarh,
27 dots, the Manjusha and Mysore lines, and the licence credit. Checked against
the pack's own `place_data.py`: all 27 traditions, their words, colours and
positions, and the size of the map, are the same.

**Still owed:** the outline checked against the current Survey of India political
map before launch. That needs a person.

### 8. Find by feeling

**Partly built.** The page, the reading-back ("How we read it"), the labels, the
"why it matched" lines, the refine chips (Warmer, Larger, Under ₹30,000, More
abstract) and the scoring all work, against an index built in the worker from
the catalogue.

The reading in `app/lib/feeling.ts` is the pack's own rule reader, word list and
all, so Hindi script, Hinglish, rooms, occasions and "30 hazaar tak" are read as
its reference reads them. `app/lib/feeling-search.ts` scores with its weights,
and the pack's own eight test phrases against its twelve sample works are now
unit tests: each finds a right work in the first three.

**What is not there:** the shared text-and-picture model, the vision
descriptions of each photo, the Postgres index with pgvector, and the weekly
learning. Those are the PJK service in brief section 7. Until it exists, the
word match in our own search stands in for the picture model.

### 9. Verify a work and the certificate

**The site's half is done.** SKU lookup, the owner's key field with its format
check and rate limiting, and the record behind it. SKUs follow
`PHU-[medium]-[initials]-[five]`, with look-alike characters excluded.

**Not built, and not buildable here:** the certificate PDF, the Class 3 DSC
signature, the QR code, the photo hashes, the condition-slip video, the seal
number and the payout hold. Those live in the PJK back end. The DSC itself is on
the founder's list.

### 10. AR

**The site's half is built; there are no models to show in it.** The work page
renders `model-viewer` with `ar-modes="webxr scene-viewer quick-look"`,
`ar-scale="fixed"` for true scale with no calibration step, `xr-environment`,
and `ar-placement` set from the kind of work — `wall` for a painting, drawing
or textile, `floor` for a sculpture. Shopify's `ModelViewer` does pass arbitrary
`model-viewer` attributes through; the brief asked us to check, and it does.

The band renders nothing when a work has no 3D model, which today is every
work: the models are generated when a work is uploaded, and that is PJK's side.
Until then Find a work keeps "On a wall" and the visitor's own wall photo, which
is the fallback the brief names.

Answering the brief's question about what is possible where:

- **True scale, flush hanging, contact shadow, frame options in AR** — possible
  on iPhone (AR Quick Look, USDZ) and Android (Scene Viewer, GLB), no WebXR
  needed. This is the part worth building first.
- **The room's own light on the work** — approximated by both; properly only
  with WebXR lighting estimation, which is Android Chrome only.
- **The wall hiding the work when someone walks in front** — needs the WebXR
  Depth API. Android Chrome only. Not available in Quick Look or Scene Viewer.
- **A hanging-height guide at 150 cm** — possible by baking it into the model on
  both; as a live overlay, WebXR only.
- **Several works at once for a gallery wall** — WebXR only. Quick Look and
  Scene Viewer place one model at a time.
- **A still photo from the AR view** — built in on both.

So: roughly half of section 10 works on every phone, and the half involving
occlusion, live light and multiple works is Android-only through WebXR. A model
per work per frame style has to be generated at upload, which is PJK's side.

### 11. Accounts, trade, GST, commissions and the rest

| #    | What the brief asks                                            | State                                                                                            |
| ---- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| 11.1 | Customer accounts; garland, follows and cart merged at sign-in | Accounts done; garland and follows live on the device and merge **when the account side exists** |
| 11.2 | Trade pricing: 10% code limited to a `trade` segment           | Done, dormant until the code is made                                                             |
| 11.3 | GST 5% on paintings, one rate in-state, IGST elsewhere         | Priced in code; **Settings → Taxes must be set to tax-exclusive by a person**                    |
| 11.4 | Commissions: request card, tracker                             | Card done, sent from the visitor's own email; no tracker, as no record exists yet                |
| 11.5 | Make an offer: to the inbox and the back end                   | The dialog is built and sends by email; the back-end offer record is not                         |
| 11.6 | Following artists, and emailing followers                      | Follow is built; the emails are Shopify Flow's job and are not set up                            |
| 11.7 | Structured data, `llms.txt`, Core Web Vitals, WCAG 2.2 AA      | Structured data and `llms.txt` done; accessibility is checked by axe in the e2e suite            |

On **11.2**: the code is restricted at Shopify's end to
`customer_tags CONTAINS 'trade'`, and that restriction, not this site, is what
protects the price. Set `PHULHAAR_TRADE_DISCOUNT_CODE` once the code exists.
Test that it fails for a customer without the tag, as the brief asks.

## What cannot be done as described

1. **The feeling search cannot learn without the PJK service.** What is here
   searches honestly and says why it matched; it cannot improve from what people
   click, because there is nowhere to log it.
2. **AR needs models that do not exist.** No amount of front-end work produces a
   USDZ of a painting; the generation step belongs where the upload is.
3. **The certificate cannot be signed here.** A Class 3 DSC is a physical token
   and the signing belongs in the PJK back end.
4. **Shopify cannot show CGST and SGST as two lines.** The brief already says so
   and settles on one combined rate in-state. Worth repeating because it is the
   one place the site will not look like the invoice.

## The design pack has arrived

`Phulhaar-design-files-and-scripts.zip` was missing when this document was
first written. It is here now, and it is the most useful thing we have been
sent:

- **`design-pages/`** — the design file for all 18 pages, each holding its
  markup, its styles and its behaviour script. These are the reference for
  exact colours, spacing, wording and the logic of every moving part, and they
  are far better than the page previews for that purpose because they can be
  read rather than squinted at.
- **`vector-art/`** — the girl standing and sitting, and the Victorian standard
  lamp, as clean vector drawings.
- **`scripts/`** — `phulhaar_light_model.py` and its `light_data.py`,
  `phulhaar_map_generator.py` and its `place_data.py`, and
  `phulhaar_feeling_search.py`, a working offline reference for section 7 with
  a `selftest` command.

All three have been checked against the site:

- **Light:** the filters, the 31 evening stops, the lamp's constants and the
  figure in lux are the same numbers.
- **Map:** the same, see section 7.
- **Feeling search:** ours read far fewer words and scored differently. It now
  follows the reference, see section 8.

The page previews were gone through too, close-ups and videos included. What
they showed and the site did not is built: the girl in "Fits a wall" who climbs,
sits, walks after the work and says "Hmph!" when it is hung too high, the line
to drag onto your sofa's seat, and the suggested width drawn behind a chosen
work.

On the work page: the controls step aside while the lamp is moved, the old light
fades out over the new one, the lamp is remembered on the device, and beside her
it stands between her and the work.
