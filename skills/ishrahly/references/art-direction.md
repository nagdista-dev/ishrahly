# art-direction.md — the curated library and anti-sameness rules

Load at Phase 2 (choose) and Phase 3 (set in `meta`). Neighbours:
`storyboard.md` (Design Direction block + Why line), `design-system.md`
(tokens these names resolve to), `motion.md` (motion preset details),
`slide-types.md` (variants each rhythm prefers), `qa.md` (sameness audit).

The engine is a grammar with 17,280+ coherent combinations
(8 palettes × 6 type pairs × 4 rhythms × 6 motifs × 3 motion × 5 covers,
theme presets aside). Pick a coherent set on purpose — never randomize,
never invent a palette/type pair in v1. Set via `meta.theme` + overrides
(`palette`, `typePair`, `rhythm`, `motif`, `motion`, `cover`); the renderer
resolves theme preset first, explicit overrides win, invalid values fall back.

## Palettes (8)

| Palette | Feel (bg/text/accent) | Best for |
|---|---|---|
| `paper-ink` | warm paper `#F7F3EC`, ink text, rust accent | Humanities, biology, general education |
| `studio-lime` | near-black `#111214`, lime `#C6F24E` accent | Tech, AI, product, startups |
| `cobalt-paper` | white paper, cobalt `#1A44B8` + red accent-2 | Data, finance, research |
| `night-amber` | deep navy `#0B1220`, amber `#F2B544` | Science, space, psychology |
| `moss-clay` | sage-tinted paper, moss green + clay | Health, biology, nature |
| `plum-sand` | sand paper, plum `#5E2450` | Law, policy, creative |
| `ocean-mist` | pale aqua, teal `#0B6B74` | Climate, ocean, health |
| `mono-signal` | off-white, black + signal red | Editorial, minimal, data |

Full token values: `assets/template/css/palettes.css`. All pass AA
(`design-system.md`); `--chart-1..5` and `--grain` ship per palette.

## Type pairs (6)

| Pair | Display / Body / Mono | Best for |
|---|---|---|
| `fraunces-inter` | Fraunces / Inter / JetBrains Mono | Editorial, humanities |
| `instrument-inter` | Instrument Serif / Inter / JetBrains Mono | High-contrast editorial |
| `space-inter` | Space Grotesk / Inter / JetBrains Mono | Technical, product |
| `dm-serif-dm-sans` | DM Serif Display / DM Sans / JetBrains Mono | Warm editorial |
| `ibm-plex-arabic` | IBM Plex Sans Arabic / same / IBM Plex Mono | Arabic-first decks |
| `noto-kufi-inter` | Noto Kufi Arabic / IBM Plex Sans Arabic / JetBrains Mono | Arabic display + Latin body |

Arabic rules (no faux bold/italic, line-height, letter-spacing): `rtl-i18n.md`.
Scripts without a bundled font (CJK, Devanagari…) fall back to `system-ui` —
verify glyphs, don't fake a pair.

## Rhythms (4) — spacing + preferred variants

| Rhythm | Pad / Gap | Prefers | Feel |
|---|---|---|---|
| `editorial` | 72px / 28px | split, statement, quote, timeline | Magazine feature |
| `technical` | 56px / 20px | flow, code, data, matrix | Dense, precise |
| `cinematic` | 80px / 32px | full-bleed, statement, data | Slow, visual |
| `classroom` | 64px / 24px | concept, flow, recap | Clear, friendly |

## Motifs (6) — decorative, `aria-hidden`, never contrast/overflow hazards

| Motif | Look | Feel |
|---|---|---|
| `rules` | thin horizontal rules, numbered tabs | Editorial, precise |
| `orbit` | faint circle + dot in a corner | Scientific, calm |
| `grid` | dotted grid, corner marks | Technical, structured |
| `brush` | hand-drawn underline/arrow SVG | Human, warm |
| `blocks` | solid accent blocks, offset shadows | Bold, modern |
| `none` | no decoration | Minimal |

## Motion presets (3) — detail in `motion.md`

`calm` (500/700ms, soft) · `crisp` (350/500ms, fast precise) · `cinematic`
(650/900ms, layered dramatic). All respect reduced motion.

## Cover treatments (5)

`big-type` (oversized title) · `split` (title | visual) · `diagram` (title
over faint diagram) · `quote` (provocative quote) · `number` (big stat).
Mirror of `cover` variants in `slide-types.md`. Never repeat the cover or
palette of a deck the user shows you or you built earlier this session.

## Selection table (start here, justify deviations)

| Topic signal | Theme | Palette | Type pair | Rhythm | Motif | Motion | Cover |
|---|---|---|---|---|---|---|---|
| AI, code, product | studio | studio-lime / mono-signal | space-inter | technical | grid / blocks | crisp | split |
| Science, space, psych | night | night-amber / ocean-mist | fraunces-inter | cinematic | orbit | calm | diagram |
| Humanities, history, education | editorial | paper-ink / moss-clay | fraunces-inter / dm-serif | editorial | brush / rules | calm | big-type |
| Data, finance, research | paper | cobalt-paper / mono-signal | fraunces-inter / space-inter | technical | rules / grid | crisp | number |
| Arabic content | editorial/night | paper-ink / moss-clay / night-amber | ibm-plex-arabic / noto-kufi-inter | editorial / classroom | brush / rules | calm | big-type |
| Health, biology | editorial | moss-clay / paper-ink | fraunces-inter | editorial | brush | calm | split |
| Law, policy | paper | cobalt-paper / plum-sand | fraunces-inter | editorial | rules | calm | quote |
| Creative, arts | editorial | plum-sand / paper-ink | instrument-inter | cinematic | brush / blocks | cinematic | quote |

Theme presets bundle a sensible default set (`editorial`, `studio`, `paper`,
`night`); pick theme, then override only what the topic demands.

## Composition is part of the direction (not just palette + type)

Palette and type are the paint; composition is the drawing. Two decks with
the same palette but different composition still read as different designs,
while two decks with different palettes and identical composition read as
one template. When you choose a Design Direction, choose its composition
temperature too:

| Direction signal | Composition bias |
|---|---|
| Technical / product | left-aligned, 8/4 or 7/5 splits, diagram in the wide column, dense rules |
| Editorial / humanities | asymmetric text column, oversized display type, full-width recap rows, generous margins |
| Cinematic / science | centered statement, full-bleed diagram or stat, very few elements, deep negative space |
| Classroom / health | 7/5 split with a calm visual, cards only for recap, readable 1.1–1.2rem body |

Every deck must include at least one **asymmetric split** and one
**full-width** moment (statement, timeline, code, or recap rows). Covers need
an anchor in the top half, not just a title sliding to the bottom.

Anti-dead-space rule: on a 16:9 canvas, no block of content may leave a
contiguous empty band taller than ~15% of the slide height *without* a
deliberate reason (statement/quote/cover breathing room). Recipes per type:
`slide-types.md` §Composition; gate: `qa.md` §7.

## "Justify in one line" rule

Every Design Direction carries a *Why* in `storyboard.md`: topic signal →
feeling → consequence, 1–2 sentences. "Modern, clean" fails. If the Why
could describe any deck, it describes none — rewrite it.

## Anti-sameness audit (fail = revise before delivery; checks in `qa.md`)

A deck fails if any hold:

- Same layout variant 3× in a row (max 2).
- 10-slide deck with <5 different slide types.
- No `statement` or full-bleed slide.
- No asymmetric split (7/5, 8/4, 5/7).
- Every slide uses the same visual type.
- A teaching slide has no visual at all (headline + paragraph only).
- A slide leaves an accidental dead band taller than ~15% of the canvas
  (`qa.md` §7).
- Design brief missing or generic.
- Deck reads as a clone of a golden deck or any deck built this session —
  compare type/variant lists + direction against them; change palette, type
  pair, rhythm, motif, and cover, not just words.
