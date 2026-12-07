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

## 7. Design checks + sameness audit (from `art-direction.md`)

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
