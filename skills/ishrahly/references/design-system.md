# design-system.md — tokens, grid, type, contrast, surfaces

Load at Phases 3–4. Neighbours: `art-direction.md` (which palette/type pair
you picked and why), `slide-types.md` (layouts consuming these tokens),
`rtl-i18n.md` (Arabic type rules), `motion.md` (motion tokens),
`qa.md` (contrast + overflow checks).

This file is a summary for authors. The normative values live in the copied
engine at `assets/template/css/` (`tokens.css`, `palettes.css`, `type.css`) —
copy the template, don't re-derive the system (`SKILL.md` Phase 3).

## Tokens (essentials)

| Group | Tokens | Notes |
|---|---|---|
| Colour | `--bg --surface --text --muted --border --accent --accent-2 --success --danger --chart-1..5 --grain` | Set per palette; see `art-direction.md` |
| Type | `--font-display --font-body --font-mono`; `--text-xs … --text-6xl` (0.75rem → 6.5rem) | Scale below |
| Leading | `--leading-tight 1.05 · snug 1.2 · normal 1.5 · relaxed 1.7` | Arabic body 1.6–1.8 (`rtl-i18n.md`) |
| Space | `--space-1..10` (4px → 128px); `--slide-pad`; `--grid-gap` | Rhythm overrides pad/gap |
| Layout | `--stage-width/height`, `--slide-pad: 64px`, `--grid-gap: 24px`, `--rule-weight` | Theme/rhythm override subsets |
| Radius | `--radius-sm 4px · md 8px · lg 16px · full` | Theme overrides `--radius-md` only |
| Motion | `--ease-entrance/exit`, `--duration-fast/base/hero`, `--stagger` | Presets in `motion.md` |
| Grain | `--grain: 0.02–0.05` per palette | Subtle texture overlay, never a flat gradient |

## Grid & stage

- 16:9 stage, `100dvh`; slide = exactly one stage. 12-column grid inside
  `--slide-pad` (56–80px by rhythm, `art-direction.md`).
- Work in asymmetric spans: 7/5, 8/4, 5/7 splits. Centered-everything is the
  sameness smell (`storyboard.md`, `qa.md` sameness audit).
- Mobile ≤700px portrait: full-screen stage, single column, compact
  variants — still no scroll (`slide-types.md`).

## Type scale

`xs .75 · sm .875 · base 1 · lg 1.25 · xl 1.5 · 2xl 2 · 3xl 2.75 · 4xl 3.75 · 5xl 5 · 6xl 6.5rem`.
Display = `--font-display` (cover/statement headlines, scaled by
`--cover-scale` per theme); body = `--font-body`; code = `--font-mono`, always
`dir="ltr"`. Headlines tight (1.05), body normal–relaxed. Never letter-space
Arabic; never faux-bold/faux-italic Arabic (`rtl-i18n.md`).

**Fluid slide type.** The shell scales two roles with the stage so 1280 and
1920 keep the same optical hierarchy: `.slide__title` uses
`clamp(2.45rem, 4.2vw, 3.95rem)` and `.slide__body`
`clamp(1.05rem, 1.35vw, 1.28rem)`. Type-specific rules (cover, statement,
definition, stat) override with their own clamps. The `--text-*` tokens
remain the scale for UI, cards and inline text. If a long headline needs
more than two lines at 1280×720, shorten it; do not shrink the clamp.

## Slide shell (what holds the composition)

- `.slide` is a flex column with `--slide-pad` and `--grid-gap`.
- `.slide__main` is `flex: 1`, a 12-column grid; header + main + footer share
  one column, and the footer sits on the floor (`margin-top: auto`).
- Body and visual must start on the **same row** in split layouts
  (`align-items: start`). The old vertically-centered body produced the
  "headline at the top, paragraph halfway down" bug.
- Statement slides center the head inside the remaining space; they do not
  center the footer.
- Cover variants own their grid (`big-type`/`split`/`diagram`/`quote`/
  `number`); solo covers get a `.cover-rail` ornament in the empty corner.

## Contrast (WCAG 2.2 AA — non-negotiable)

- Body text ≥ 4.5:1, large text/UI ≥ 3:1, every palette, on `--bg` **and**
  `--surface`. Muted/border tokens are the usual failure points — the
  skill's palettes are pre-checked; if you override colours (user brand),
  re-check before shipping (`qa.md`).
- Colour is never the only signal: quiz correct/incorrect also uses icon +
  text; chart highlight also labelled, not just coloured.
- Focus visible: 2px accent outline, 2px offset. Don't remove it.

## Surfaces, grain, cards

- Grain overlay at `--grain` opacity over `--bg` — texture, not decoration-by-gradient.
- Cards/sheets: `--surface` fill, `--border` 1px, `--radius-md` (theme-set).
  Quiz sheet, overview cards, recap cards all use this surface language.
- Diagrams/charts sit on surface, use `--chart-1..5` in order, highlight =
  accent + label. Motifs (`art-direction.md`) are `aria-hidden` and must
  never reduce contrast or push content over the edge.

## Don'ts

- Generic purple/blue gradients as backgrounds — use the palette + grain.
- Emoji bullets, emoji as icons (use the engine's 24px stroke icons).
- Stock-photo filler, decorative blobs that carry no meaning.
- Inventing new tokens/palettes when a library combo exists
  (`art-direction.md`); new design-system inventions are backlog, not v1.
- Shrinking type to fit: split the slide (`slide-types.md`).

## If fonts fail offline

Fallback stacks (`Georgia, serif` / `system-ui, sans-serif` / `ui-monospace`)
are part of the design — layout must hold with them. Check at QA
(`qa.md`, `troubleshooting.md`); do not resize anything to compensate.
