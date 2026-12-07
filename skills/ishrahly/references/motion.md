# motion.md — timing, easing, choreography, reduced motion

Load at Phases 3–4. Neighbours: `art-direction.md` (preset choice per deck),
`design-system.md` (motion tokens), `slide-types.md` (visuals that animate),
`qa.md` (reduced-motion check), `troubleshooting.md` (jank/overflow fixes).

Motion is choreography, not decoration. The engine animates; your job is
choosing the preset (in the Design Direction) and not fighting it with
custom timing. **Never write animation CSS/JS from scratch** — copy the
template and let `animations.css` / `animations.js` work (`SKILL.md`).

## Presets

| Preset | Base `--duration-base` | Hero `--duration-hero` | Entrance easing | Feel / use |
|---|---|---|---|---|
| `calm` | 500ms | 700ms | `cubic-bezier(0.22,1,0.36,1)` out-expo | Soft, slow — science, education, Arabic decks |
| `crisp` | 350ms | 500ms | `cubic-bezier(0.2,0.8,0.2,1)` | Fast, precise — tech, data, product |
| `cinematic` | 650ms | 900ms | `cubic-bezier(0.16,1,0.3,1)` | Layered, dramatic — creative, big reveals |

Exit easing: `cubic-bezier(0.4,0,0.2,1)`. Set via `meta.motion` (or theme
preset) — see `art-direction.md` selection table.

## Entrance choreography

On slide entry the engine staggers, in reading order:

```
.anim-eyebrow → .anim-title → .anim-body → .anim-visual → .anim-footer
```

- Delay = `--i × --stagger` (default `--stagger: 70ms`); `--i` is assigned
  by render order, max index 5. Don't reorder DOM to fake a sequence —
  reading order *is* the sequence (RTL reading order mirrored by logical CSS).
- Keyframes available: `fade-up`, `fade-in`, `slide-in-right/left`,
  `scale-in`, `draw-line`, `grow-bar`. Transforms only (composite-only):
  `transform` + `opacity`. Animating width/height/margin = jank, forbidden.
- `will-change` only on the track and the active slide. Offscreen slides
  never animate.

## Visual draw hooks (`animations.js`)

- **SVG paths** (flows, timelines, line charts): `stroke-dashoffset` draw-in.
- **Bars**: `scaleY` from 0 after labels settle.
- **Count-up**: only for purely numeric `stat` values; formatted strings
  ("1.2M", "2024") stay static — never count to a string.
- **Code**: no typing effect. Lines appear; highlights are emphasis, not motion.

## Budgets (hard limits)

- No single animation > **900ms** (the cinematic hero ceiling).
- Full slide entrance settles ≤ ~1.2s including stagger — if it feels slow
  in QA, the preset is wrong for the deck, not the durations tunable per slide.
- Slide transition (track transform) uses `--duration-base`; no wheel
  navigation, no bounce/overshoot easings on the track.
- Respect `prefers-reduced-motion` (below) — it overrides every preset.

## Reduced motion (required behaviour)

`@media (prefers-reduced-motion: reduce)`:

- All entrances collapse to **150ms opacity-only** — no transforms, no
  stagger travel, no count-ups, no SVG draw (elements render at end state).
- Track still moves between slides (instant or 150ms fade), content reachable
  identically. QA must emulate reduced motion (`qa.md`).

## Author checklist

- [ ] Preset chosen in storyboard Why line (`storyboard.md`), set in `meta.motion`.
- [ ] No custom animation CSS/JS added to the copy; custom diagrams use the
      standard entrance classes only (`slide-types.md`).
- [ ] Diagram/chart hooks will read correctly static (print!) — motion never
      carries information the end state doesn't (`qa.md` print check).
