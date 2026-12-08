# slide-types.md — the 11 types, variants, limits, and visual schema

Load at Phase 3 while writing `content/deck.js`. Neighbours: `pedagogy.md`
(one idea + quiz per teaching slide), `design-system.md` (grid/tokens the
layouts sit on), `art-direction.md` (rhythm/motif that bias variant choice),
`motion.md` (how visuals enter), `qa.md` (budgets are QA failures, not tips).

Hard rule: **if content exceeds a limit, split the slide. Never shrink text
below the type minimums, never add scroll.** The validator warns; overflow
in the browser fails QA.

## Type table

| Type | Purpose | Variants (`layout`) | Required fields | Limits |
|---|---|---|---|---|
| `cover` | Title, promise, audience | `big-type`, `split`, `diagram`, `quote`, `number` | `title` | title ≤10w; subtitle ≤20w; no quiz |
| `statement` | One big claim/question | `left`, `center`, `full-bleed` | `title` | title ≤14w; body ≤30w; quiz optional |
| `concept` | Define idea + analogy | `split-right`, `split-left`, `stacked`, `definition` | `title`, `body`, `visual` or `html` | title ≤12w; body ≤60w; visual 3–5 items |
| `flow` | Explain a process | `horizontal`, `vertical`, `cycle` | `title`, visual `flow` | 3–6 steps; each ≤6w; body ≤30w |
| `compare` | A vs B on criteria | `two-column`, `matrix`, `before-after` | `title`, visual `compare` | 3–5 criteria; items ≤8w |
| `timeline` | History/sequence | `horizontal`, `vertical`, `milestones` | `title`, visual `timeline` | 3–6 events; item ≤10w |
| `data` | Number/chart carries point | `stat`, `bar`, `line`, `annotated` | `title`, visual `chart`/`stat` | 3–7 points; caption ≤20w |
| `code` | Annotated code walkthrough | `full`, `split`, `annotated` | `title`, visual `code` | ≤15 lines; highlights ≤3; caption ≤20w |
| `trap` | Common misconception | `before-after`, `myth-fact`, `crossed-out` | `title`, `body` | body ≤50w; quiz required (teaching) |
| `recap` | 3 takeaways + next action | `cards`, `list`, `three-up` | `title` + 3 takeaways | takeaway ≤12w each; no quiz |
| `sources` | Citations, further reading | `list`, `two-column` | `title`, `sources` 3–8 | ≤8/slide; each ≤120 chars |

Teaching slides (quiz required in `inline` mode): `concept`, `flow`,
`compare`, `timeline`, `data`, `code`, `trap`. Deck starts with `cover`,
ends with `recap` and/or `sources`.

`layout` override: set `slide.layout` to a variant above; omit it and the
renderer picks from the deck's rhythm + content shape. An invalid `layout`
for the type is a validator **error**, not a fallback.

## Visual schema (`slide.visual`)

```js
{ type: "flow",    items: ["prompt", "tokens", "probabilities", "next token"], direction? }
{ type: "layers",  items: [{ label, detail? }, …] }
{ type: "compare", left: { title, items[] }, right: { title, items[] }, criteria? }
{ type: "timeline",items: [{ date, label, detail? }, …] }
{ type: "chart",   kind: "bar"|"line", labels[], values[], unit?, source?, highlight? }
{ type: "code",    language, code, highlights? /* line numbers */, caption? }
{ type: "quote",   text, attribution? }
{ type: "stat",    value, label, detail? }
{ type: "diagram", markup /* trusted SVG/HTML, no <script>, no on*= */ }
{ type: "none" }
```

- `html` on the slide wins over `visual` when both are present. Both are
  trusted-author content: no `<script>/<iframe>/<object>/<embed>`,
  no `javascript:` URLs, no event-handler attributes. Validator errors if found.
- Meaningful visuals get `ariaLabel` (defaults to the slide title);
  decorative ones are `aria-hidden`. See `design-system.md`.
- Charts: `labels.length === values.length` (validator error otherwise);
  axis starts at zero unless justified in the caption — see `accuracy.md`.

### `trap` extension

The `trap` slide renders myth vs fact. Preferred shape:

```js
visual: {
  type: "trap",
  myth: "The model looks answers up in a database.",
  fact: "It predicts the next token from learned patterns.",
  mythLabel: "What people think",     // optional; defaults shown
  factLabel: "What's actually happening",
}
```

`body` (≤50w) carries the explanation of *why* the myth is tempting.
Variants: `before-after` (crossed-out left), `myth-fact` (two labelled
columns), `crossed-out` (myth struck through emphasis on the correction).

## Composition recipes (design, not just schema)

The renderer gives every variant a structure; these recipes decide whether it
looks designed. The QA gate is in `qa.md` §7.

| Type | Recipe |
|---|---|
| `cover` | Title in the left 2/3 (right in RTL), one anchor balancing it: art rail in the top opposite corner for `big-type`, a full-height visual column for `split`, a faint diagram for `diagram`, a big stat for `number`. Never a title alone in the bottom corner with an empty top half. |
| `statement` | One oversized claim, centered or left; body is a short gloss. Sparse is the point — but the footer stays on the floor, not mid-canvas. |
| `concept` | Headline full width, then body (18–60 words) and visual side by side, **both top-aligned**. `split-right/left` = 7/5 or 5/7; `definition` makes the body the hero (2xl) with a supporting visual. A visual that repeats the body is not a visual. |
| `flow` | A path, not five text columns: numbered nodes on a connector line (horizontal), a continuous spine (vertical), or an orbit (cycle). 3–6 steps, labels under/next to nodes. Do not stretch step boxes to full height when each has four words. |
| `compare` | Two equal-height panels with a title and 2–4 short items; the right panel carries the accent. `matrix` is a real table with criteria in the first column. `before-after` strikes through the left panel. |
| `timeline` | Horizontal: a continuous axis with dots, date above, label below. Vertical: a continuous spine. `milestones`: big date column + label rows. Never cards floating without an axis. |
| `data` | The chart is the hero: full width, labelled y-scale, source line. `stat`: one huge number, label under it, detail as support. Do not put a chart in a half-width column with dead space. |
| `code` | Code panel fills the visual column; ≤15 wrapped lines; highlights point at the lines the body explains. `split` = explanation 5 cols, code 7. |
| `trap` | Myth vs fact panels, myth muted/dashed/struck, fact accented; text vertically centered in the panel. `myth-fact` stacks two full-width rows so the correction lands last. |
| `recap` | 3–4 takeaways fill the width: equal cards with the number as a large watermark and text at the bottom (`cards`/`three-up`), or full-width numbered rows (`list`). Never a 60ch column in the middle of a 1168px canvas. |
| `sources` | Numbered rows or two columns, each with a title and an LTR-isolated URL. Rows share the full measure; no tiny footnote block. |

Cross-type rules:

- **One visual structure per slide.** If the visual can be deleted without
  changing the slide's meaning, it was decoration.
- **Fill the measure.** Text blocks stop at 64–68ch for readability, but the
  slide's main composition must still use the width (visual, rules, cards).
- **No dead band.** Space above/below a block should be intentional and
  roughly balanced; a 150–200px gap between header and body reads as a bug.
- **Asymmetry beats centering.** Default to 7/5, 8/4, 5/7 or a 2/3–1/3
  vertical rhythm; center only statements, quotes and numeric heroes.

## Content budgets (summary — the table above is normative)

Headline ≤12w on teaching slides (≤10w cover/recap/sources, ≤14w statement);
body ≤60w concept / ≤50w trap / ≤30w flow+statement; quiz question ≤20w,
options ≤10w each, explanation ≤40w. Full per-type limits live in the table;
the validator (`qa.md`) enforces them as warnings, the browser as failures.

## Split, don't shrink

Over budget or overflowing at 390×844? Split into two slides with sequential
headlines ("…continued" is a smell — retitle the second idea properly),
or move detail to the quiz explanation. Code >15 lines: show the essential
slice, caption the rest. Sources >8: second `sources` slide.
Worked fixes: `troubleshooting.md`.

## Stress-verified limits (adversarial QA, not just budgets)

- **Code wraps count.** 15 logical lines with 200-char lines overflow
  (bottom lines clip) at 1280×720 and 390×844 — count *wrapped* lines,
  keep long lines short, and browser-test at 390×844. See `qa.md`.
- **Statement `full-bleed` at max budget** (14w title + 30w body) overflows
  the top at desktop widths. Prefer `left`/`center` for long statements.
- **`sources` `two-column`:** capped at 4 rows in CSS, so 8 entries lay out
  2×4. Entries >120 chars are validator *errors* (see `accuracy.md`).
- **Quiz on cover/recap/sources:** validator *errors*, and the engine
  ignores such quizzes. Omit `quiz` there.
- **Missing slide `id`:** validator *errors* (id is required, kebab-case);
  set explicit ids for deep links to work.
- **Sources count:** >8 per slide is a validator *warning* — split into a
  second `sources` slide.
