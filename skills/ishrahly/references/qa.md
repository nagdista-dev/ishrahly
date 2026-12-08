# qa.md — Phase 4 acceptance: validator, browser matrix, sameness audit

Load at Phase 4. Neighbours: `troubleshooting.md` (fixing what fails here),
`art-direction.md` (sameness rules audited here), `motion.md` (reduced
motion), `rtl-i18n.md` (RTL checks), `accuracy.md` (content checks),
`voice.md` (slop check), `slide-types.md` (budgets).

A deck is releasable only when every applicable line below passes — or the
delivery report says plainly which didn't and why (`SKILL.md` Phase 5).

## 0. Validator first

```bash
node <skill>/scripts/validate.mjs ./ishrahly-<slug>/     # from any cwd;
# repo root equivalent: npm run validate -- <deck-folder>
```

Must exit 0. Errors (missing meta, duplicate ids, bad quiz index, unknown
type/layout, chart label≠value counts, teaching slide without quiz) block
release. Warnings: fix or consciously accept each one — say so in Phase 5.

## 1. Technical checklist

- [ ] Opens from `file://` in Chrome + Firefox (Safari if available), no console errors.
- [ ] No vertical scroll, no element overflow at **1280×720, 1440×900, 1920×1080, 390×844**.
- [ ] Keyboard: `→/Space` next, `←` prev, `Home/End`, `O` overview, `F` fullscreen, `?` help, `Esc` closes — focus visible throughout.
- [ ] Touch swipe (device/emulator) + prev/next buttons + counter/progress.
- [ ] Deep link `#/slide-id` on load and on navigation; overview click-to-jump.
- [ ] Print preview: one slide per page, landscape, no chrome/quiz visible.
- [ ] Single-file export (if produced): opens standalone, spot-check quiz + 2 slides.
- [ ] Reduced motion emulated: opacity-only, no transforms/count-ups (`motion.md`).

## 2. Browser / viewport matrix

| Dimension | Cases |
|---|---|
| Browser | Chrome/Edge, Firefox, Safari (best available — report honestly) |
| Viewport | 1280×720 · 1440×900 · 1920×1080 · 390×844 (mobile portrait) |
| Language | Deck's own; Arabic decks: full RTL run below |
| Length stress | longest headline/body/code line in the deck, at 390×844 |

No browser available → validator only, ask the user to open the deck,
report exactly that. Never claim a check you didn't run.

## 3. Keyboard-only script (2 minutes)

1. Tab into the deck; `→`/`Space` through all slides; `←` back; `Home`, `End`.
2. `O` → overview renders; click/Enter a card; `Esc` closes, focus restored.
3. On a teaching slide: open quiz (Enter on bar); `1–4` answers; wrong pick →
   feedback + Try again; correct → explanation + Next; `Esc` closes, focus back on bar.
4. `F` → fullscreen; wait 3s (chrome fades); mouse move (chrome returns); `Esc`.
5. `?` → help lists shortcuts; `Esc` closes. Confirm no focus leaks to offscreen slides.

## 4. Quiz script

On **every** teaching slide: correct path, incorrect path (first-attempt
record unchanged), retry-to-correct, score chip updates, sheet fits without
scroll. Finish the deck: recap shows score + missed-concept links;
clicking one jumps to its slide (`#/slide-id`).

## 5. RTL checks (Arabic decks — from `rtl-i18n.md`)

`dir/lang` set · progress from right · arrows/track mirrored · flow diagrams
reversed · code/Latin LTR-isolated (`<bdi>`) · shaping unbroken, diacritics
unclipped · numerals match `meta.numerals` · native-speaker review noted.

## 6. Content checks (from `accuracy.md`, `pedagogy.md`, `voice.md`)

- [ ] One idea per slide; arc present; every teaching slide quizzed.
- [ ] Quiz answers correct, explanations teach why; correct-index positions vary.
- [ ] Sources cited with access dates; no fabricated stats/quotes/APIs.
- [ ] High-stakes disclaimer present when applicable (`accuracy.md`).
- [ ] Voice slop-grep clean (`voice.md`): unlock/delve/seamless/"it's not…"/emoji.

## 7. Visual composition gate (every slide, not just the cover)

Screenshot each slide at 1280×720 (and once at 390×844). A slide passes only
if all of these hold:

- [ ] Header and body read as one composition. No dead band taller than two
      grid gaps between the headline and the content below it. (The common
      bug: title pinned top, paragraph vertically centered halfway down.)
- [ ] Content uses the canvas: no text/list block narrower than ~55% of the
      slide width unless it is a deliberately centered statement or quote.
- [ ] Cover: title and one anchor (visual, stat, diagram, rail) balance the
      top and bottom halves. No quadrant is empty by accident.
- [ ] Recap and sources fill the main area (cards/rows), not a list floating
      in the middle with equal dead bands above and below.
- [ ] Trap: myth/fact text is centered in its panel, not stuck to the top of
      a 400px box. Compare: panels use the height; no single-line items in a
      half-empty box.
- [ ] Flow/timeline: the diagram reads as a path (line, nodes, order), not as
      evenly spaced text columns. Labels do not collide with connectors.
- [ ] Media/diagram: no stretched raster, no clipped SVG, no visual smaller
      than its column.
- [ ] Arabic: repeat the pass mirrored. Footer URLs/numbers read LTR, not
      `//https://…`; the layers staircase mirrors; the flow order is RTL.

Quick automated pass (optional, dev-only):

```bash
node <skill>/scripts/audit.mjs ./ishrahly-<slug>/
```

It catches console errors and overflow, and writes `audit-shots/cover.png`;
screenshot the rest, because dead space and weak composition are visual
judgements the DOM cannot score.

If a slide still looks like a document page — headline, paragraph, nothing
else — redesign it or cut it. Overflow-free is the floor, not the bar.

## 8. Design checks + sameness audit (from `art-direction.md`)

1. List every slide's type + variant + visual type in order.
2. Fail if: variant 3× in a row · <5 types in a 10-slide deck · no
   `statement`/full-bleed · no asymmetric split · one visual type throughout ·
   Design Direction generic ("modern, clean") or identical to a golden/session deck.
3. Contrast spot-check: text/muted on bg and surface (AA) — palettes ship
   pre-checked; recheck any user-brand overrides (`design-system.md`).
4. Screenshot cover + one diagram slide + quiz for the delivery report.

## Common bugs to eyeball

Slide taller than stage at 390×844 (split it — `troubleshooting.md`) ·
quiz sheet taller than stage (shorten) · code line overflow (wrap/split) ·
chart starting non-zero silently · Arabic glyph boxes or broken joining
(fallback pair, `rtl-i18n.md`) · focus landing behind offscreen slides ·
**stress-verified traps:** 15 wrapped code lines clipping at desktop,
`full-bleed` statement at max budget overflowing the top, and the broken
`sources` `two-column` variant — eyeball all three (`slide-types.md`).
