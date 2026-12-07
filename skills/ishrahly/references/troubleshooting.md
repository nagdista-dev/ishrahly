# troubleshooting.md — fixes for Phase 4 failures

Load when QA (`qa.md`) finds something. Neighbours: `qa.md` (the checks),
`slide-types.md` (budgets/limits), `rtl-i18n.md` (Arabic fixes),
`design-system.md` (font fallbacks), `pedagogy.md` (quiz shortening),
`accuracy.md` (chart integrity).

Golden rule behind most fixes: **split or shorten content. Never add scroll,
never shrink text below the type minimums** (`slide-types.md`).

## `file://` blocks scripts / blank deck

The engine uses classic scripts only (no modules, no `fetch`), so it should
open by double-clicking `index.html`. If a browser/extension still blocks:

```
cd ishrahly-<slug> && python -m http.server 8000
# then open http://localhost:8000/index.html
```

Tell the user this exact fallback; don't debug their browser security policy.

## Slide overflows (any viewport, esp. 390×844)

1. Check the type's budget (`slide-types.md` table) — body/headline words,
   visual item count, code lines. Over = split into two slides, retitle both.
2. Visual too tall? Reduce items (flow ≤6, timeline ≤6, criteria ≤5),
   or switch variant: `horizontal → vertical`, `split → stacked`
   (renderer picks by rhythm if `layout` omitted — set it explicitly).
3. Re-run validator, re-check at 390×844 first (strictest), then desktop.

## Quiz sheet overflows

Shorten, in this order: explanation (≤40w — cut the second idea),
options (≤10w each — drop adjectives), question (≤20w). Splitting the
*teaching* slide is allowed; adding a quiz slide or internal scroll is not
(`pedagogy.md`). If it still doesn't fit, the teaching slide itself is overloaded.

## Fonts fail / look wrong offline

Fallback stacks are designed-in (`Georgia, serif` / `system-ui` /
`ui-monospace`, Arabic fallback after Latin). Offline font failure = deck
still usable, slightly plainer. **Do not resize elements to compensate.**
If glyph boxes (tofu) appear for a script, the stack lacks that script —
that's a coverage issue (`rtl-i18n.md`: CJK etc. → system-ui best effort),
not a sizing issue. Online, Google Fonts links load with `display=swap`.

## Arabic shaping broken / text looks wrong

Checklist, in order (`rtl-i18n.md` has the rules):

1. Arabic-first type pair set? (`ibm-plex-arabic` / `noto-kufi-inter` in `meta.typePair`)
2. `letter-spacing` anywhere on Arabic text? Remove — it breaks joining.
3. Faux bold/italic applied? Remove; use weight/size/colour instead.
4. Line-height < 1.6 clipping diacritics? Raise to 1.6–1.8.
5. Latin/code runs jumping? Wrap in `<bdi>` / `dir="ltr"`; code stays LTR.
6. Still wrong? Suspect `<html dir>` — must be `rtl` with correct `lang`
   (`ar`, `ar-EG`…). Screenshot for a native reviewer (`qa.md` §5).

## Charts mislead or overflow

Axis not at zero without justification → fix axis or caption (`accuracy.md`).
Labels/values count mismatch is a validator error — recount. Too many points
(>7) → aggregate or split into two `data` slides. Annotate the highlight;
a coloured bar alone isn't a finding.

## Template missing / output folder exists

- **Template missing** at `<skill>/assets/template/`: stop. The skill
  installation is incomplete — tell the user to reinstall; never hand-write
  an engine replacement (`SKILL.md`).
- **Folder exists**: ask — overwrite, version (`ishrahly-<slug>-2`),
  or new path. Never silently overwrite (engine may carry user edits).
- **Validator script not found**: you are probably in the wrong cwd.
  Run it by path from the skill folder:
  `node <skill>/scripts/validate.mjs <deck-folder>` (`SKILL.md` Phase 3).

## Misc quick hits

| Symptom | Fix |
|---|---|
| Long code line scrolls horizontally | Wrap is engine-side; shorten/trim the line or split the slide (>15 lines) |
| Code bottom lines clipped (no scroll) | Wrapped long lines overflow even ≤15 logical lines — trim long lines (count wrapped lines), split the slide; test at 390×844 (`qa.md`) |
| Sources slide explodes (two-column) | Entries >8 or very long URLs — use `list`, split at 8, keep entries ≤120 chars (`slide-types.md`) |
| Statement text clipped at top (full-bleed) | Max-budget full-bleed overflows desktop — use `left`/`center` variant (`slide-types.md`) |
| Focus lost behind offscreen slide | Engine sets `aria-hidden`/`inert`; verify in keyboard script (`qa.md` §3) |
| Overview doesn't fit | That's allowed — overview scrolls internally, deck never does |
| Print shows chrome/quiz | Print CSS hides them; hard-refresh print preview after engine edits |
| Deep link lands on slide 0 | `#/slide-id` must match a real kebab-case id; validator checks duplicates + kebab format (but not missing ids — always set one explicitly) |
| Deck looks like the last one | Sameness audit failed — change direction, not words (`art-direction.md`) |
