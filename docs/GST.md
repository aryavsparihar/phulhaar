# GST and frames

Both of these are set in the Shopify admin, per work. No code change is needed to add a rate or
a frame.

## Setting the GST rate

Two places, and the first one that has a value wins:

1. **On the work** — Products → the work → Metafields → **GST rate**. Type the percentage as a
   number: `5`, `12`, `18`, `2.5`. Not `0.05`, and not `5%`.
2. **On the category** — Content → Metaobjects → Artwork category → Painting → **GST rate**.
   Every work in that category uses this unless it has a rate of its own.

The category is there so "paintings are 5%" is typed once rather than onto each of two hundred
paintings. The work's own rate always wins, so a single painting in a different slab is a
one-field change and does not disturb the rest.

A rate of **0** is a real answer and is kept — a zero-rated work shows "GST at 0%", not a blank.
Leaving the field **empty** is different: it means nobody has said yet, and the work then shows
its price with no tax line at all rather than a guessed one. Both the work and its category have
to be empty for that to happen.

A rate that is not a number, or is outside 0–100, is ignored the same way as an empty one. A typo
shows no tax line, which somebody notices, rather than a wrong one, which nobody does.

## What the buyer sees

```
Work                 ₹20,000
Natural teak frame    ₹2,000
GST at 5%             ₹1,100
──────────────────────────────
Total                ₹23,100
```

The frame is taxed together with the work, because it is part of what is being sold. The GST is
worked out on the sum and rounded once, so the total is the figure a buyer gets by doing the sum
themselves.

## The one thing to check in the admin

**The price in Shopify is read as the amount before tax**, and GST is added to it. That is what
the ticket asked for: "the product price, then the GST, and then the total amount".

That only matches what the buyer is actually charged if the store is set up the same way. In
Shopify, under **Settings → Taxes and duties**, prices must be entered **exclusive** of tax. If
the store is instead set to treat prices as tax-inclusive, this page will show a total that the
checkout then disagrees with, and the buyer will see one number here and a different one at the
till.

No code here can read that setting, so `pnpm pre-launch` lists it as something a person has to
confirm. It is worth confirming once with a real test order before the store opens.

## Setting frame options

Three fields, read in this order:

1. **Framing available** (yes/no) — off, and the work offers no frames at all, whatever else is
   filled in. This is the switch for an artist who does not frame.
2. **Frame override** — frames for this work alone. Filled in, these are the frames offered.
3. **Frame set** — a reusable group of frames, used when there is no override. Point many works
   at one set, change the set, and every one of them changes.

Each frame is a metaobject under Content → Metaobjects → **Frame**, with a style name, material,
swatch colour, moulding width, price and a corner photograph.

**"No frame" is not something to add.** It is always the first choice and always the one selected
to begin with, on every work that offers framing. An unframed original is the thing being sold;
a frame is an addition to it.

A work whose frame list is empty shows no chooser at all, rather than a chooser with one entry.

## What is not built yet

Choosing a frame changes the price shown. It does **not** yet carry that choice into a cart or an
order, because Release 1 sells by enquiry rather than by checkout (`SHOW_CART = false`). When
checkout is turned on, the frame needs to become a variant or a line-item property so the order
records which moulding was bought. That is a real piece of work, not a setting.
