# ishrahly deck — how to edit this deck

This folder is a complete, self-contained lesson deck. There is nothing to
build and nothing to install: open `index.html` and it runs.

## Open the deck

- Double-click `index.html`, or open it with your browser's **File → Open**.
- It works from the local file system (`file://`) with no server and no
  internet connection. The Google Fonts links are a progressive enhancement:
  offline, the deck falls back to system fonts and still works.
- Navigate with the arrow buttons, the keyboard (`→` / `←`, `Space`,
  `PageUp` / `PageDown`, `Home`, `End`), or swiping on touch devices.
  Press `?` any time for the shortcut list, `O` for the overview grid,
  `F` for fullscreen. Deep links look like `index.html#/slide-id`.

## Edit the content

Everything you read on the slides lives in one file: **`content/deck.js`**.
Open it in any text editor. It is plain JavaScript — one assignment:

```js
window.ISHRAHLY_DECK = {
  meta: { /* deck title, language, design direction */ },
  slides: [ /* one object per slide */ ],
};
```

Change the text, save, and reload the browser page. You never need to touch
`index.html`, the CSS, or the JS engine files.

Two editing rules keep a deck healthy:

1. **One idea per slide.** Keep titles and body text short (see the budgets
   in the cheat sheet below). If a slide needs more room, add a slide.
2. **Every teaching slide ends with a quiz.** In the default `inline` quiz
   mode, `concept`, `flow`, `compare`, `timeline`, `data`, `code`, and
   `trap` slides should each carry a `quiz` (see the schema below).

## Change the design direction

The look of the whole deck is controlled by the `meta` block in
`content/deck.js`. Set `theme` to a preset, then override any single field:

| Field       | What it controls              | Allowed values |
|-------------|-------------------------------|----------------|
| `theme`     | Starting preset                 | `editorial`, `studio`, `paper`, `night` |
| `palette`   | Color scheme                    | `paper-ink`, `studio-lime`, `cobalt-paper`, `night-amber`, `moss-clay`, `plum-sand`, `ocean-mist`, `mono-signal` |
| `typePair`  | Display + body fonts            | `fraunces-inter`, `instrument-inter`, `space-inter`, `dm-serif-dm-sans`, `ibm-plex-arabic`, `noto-kufi-inter` |
| `rhythm`    | Spacing density and variant picks | `editorial`, `technical`, `cinematic`, `classroom` |
| `motif`     | Decorative texture              | `rules`, `orbit`, `grid`, `brush`, `blocks`, `none` |
| `motion`    | Animation speed/feel            | `calm`, `crisp`, `cinematic` |
| `cover`     | Cover slide composition         | `big-type`, `split`, `diagram`, `quote`, `number` |

Example — switch this deck to a calm editorial look:

```js
meta: {
  // ...
  theme: "editorial",
  palette: "moss-clay",
  typePair: "fraunces-inter",
  rhythm: "editorial",
  motif: "brush",
  motion: "calm",
  cover: "big-type",
}
```

An invalid value is ignored and the theme preset's value is used instead,
so experimenting is safe.

## Add a slide

Copy any slide object in `content/deck.js`, paste it where you want the new
slide, and change:

- `id` — must be unique, kebab-case (letters, digits, hyphens). Deep links
  and the recap's review links point at this id.
- `type`, `title`, and the fields that type needs (see the cheat sheet).
- `quiz` on teaching slides: 3–4 options, exactly one `correct` index,
  a short `explanation`, and a `concept` label that the recap reuses.

Keep the first slide a `cover` and the last slide a `recap` (or `sources`).
Reload the page — the progress bar, counter, and overview update themselves.

## Change the language and direction

- `meta.language` — a BCP-47 code such as `"en"`, `"ar"`, `"fr"`.
- `meta.direction` — `"ltr"` or `"rtl"`. Setting `"rtl"` mirrors the track,
  progress bar, arrows, and layout automatically; navigation keys mirror too.
- For Arabic decks use an Arabic type pair (`ibm-plex-arabic` or
  `noto-kufi-inter`) and write the slide text in the target language.
- `meta.numerals` — `"western"` (0–9, the default) or `"eastern"`
  (٠–٩, Eastern Arabic digits).

Then translate the slide `title` / `body` / quiz strings in the same file.
Code and Latin technical terms stay left-to-right automatically.

## Print to PDF

Press `Ctrl`/`Cmd` + `P`. The deck prints one slide per page, landscape,
with backgrounds and no on-screen chrome. Choose **Save as PDF** in the
print dialog.

## Export a single file

To share the deck as one HTML file, use the bundler that ships with the
ishrahly skill. From the skill repository root:

```bash
npm run bundle -- path/to/this-deck-folder
```

This writes `dist/ishrahly-deck.html` inside the deck folder: CSS and JS
inlined into a single file you can send or host anywhere. (If the folder
has no bundled fonts, the Google Fonts links stay external and fall back
gracefully offline.)

## Schema cheat sheet

### `meta`

| Field | Required | Notes |
|-------|----------|-------|
| `title` | yes | Deck title (also the browser tab title) |
| `language` | yes | BCP-47, e.g. `"en"`, `"ar"` |
| `direction` | yes | `"ltr"` or `"rtl"` |
| `theme` | yes | `editorial` \| `studio` \| `paper` \| `night` |
| `subtitle`, `author` | no | Shown on the cover |
| `palette`, `typePair`, `rhythm`, `motif`, `motion`, `cover` | no | Design overrides (table above) |
| `quizMode` | no | `"inline"` (default) or `"none"` |
| `numerals` | no | `"western"` (default) or `"eastern"` |
| `audience`, `credit`, `version` | no | Audience note, credit line on/off, version string |
| `sources` | no | Global source URLs, shown in footers |

### Slide fields

| Field | Notes |
|-------|-------|
| `id` | Required, unique, kebab-case |
| `type` | Required — see slide types below |
| `title` | Required, one idea, short |
| `eyebrow` | Optional small label above the title |
| `subtitle` | Cover only |
| `body` | Paragraphs separated by a blank line; on `recap`, one takeaway per line |
| `layout` | Optional variant override (see below) |
| `visual` | Optional visual object (see below) |
| `ariaLabel` | Accessible description of the visual |
| `sources` | Per-slide source URLs |
| `quiz` | `{ question, options, correct, explanation, concept }` |
| `html` | Trusted custom markup (never `<script>`, iframes, or event handlers) |

### Slide types, required fields, and word budgets

| Type | Required | Optional | Variants (`layout`) | Budgets |
|------|----------|----------|---------------------|---------|
| `cover` | `title` | `subtitle`, `eyebrow`, `visual`, `author` | `big-type`, `split`, `diagram`, `quote`, `number` | title ≤ 10 words, subtitle ≤ 20 |
| `statement` | `title` | `body`, `eyebrow`, `quiz` | `left`, `center`, `full-bleed` | title ≤ 14, body ≤ 30 |
| `concept` | `title`, `body`, visual or `html` | `eyebrow`, `sources`, `quiz` | `split-right`, `split-left`, `stacked`, `definition` | title ≤ 12, body ≤ 60, 3–5 visual items |
| `flow` | `title`, flow visual (3–6 items) | `body`, `eyebrow`, `sources`, `quiz` | `horizontal`, `vertical`, `cycle` | title ≤ 12, body ≤ 30, item ≤ 6 words |
| `compare` | `title`, compare visual | `body`, `eyebrow`, `sources`, `quiz` | `two-column`, `matrix`, `before-after` | title ≤ 12, 3–5 criteria, item ≤ 8 words |
| `timeline` | `title`, timeline visual (3–6 items) | `body`, `eyebrow`, `sources`, `quiz` | `horizontal`, `vertical`, `milestones` | title ≤ 12, item ≤ 10 words |
| `data` | `title`, chart or stat visual | `body`, `eyebrow`, `sources`, `quiz` | `stat`, `bar`, `line`, `annotated` | title ≤ 12, 3–7 points, caption ≤ 20 |
| `code` | `title`, code visual | `body`, `eyebrow`, `sources`, `quiz` | `full`, `split`, `annotated` | title ≤ 12, code ≤ 15 lines, highlights ≤ 3 |
| `trap` | `title`, `body` | `eyebrow`, `visual`, `sources`, `quiz` | `before-after`, `myth-fact`, `crossed-out` | title ≤ 12, body ≤ 50 |
| `recap` | `title`, 3 takeaways | `eyebrow` | `cards`, `list`, `three-up` | title ≤ 10, takeaway ≤ 12 words |
| `sources` | `title`, `sources` (3–8) | `body` | `list`, `two-column` | each source ≤ 120 characters |

### Visual types

```js
{ type: "flow",    items: ["step one", "step two"], direction: "rtl" }
{ type: "layers",  items: [{ label: "Core", detail: "optional note" }] }
{ type: "compare", left: { title: "A", items: ["…"] },
  right: { title: "B", items: ["…"] }, criteria: ["cost", "speed"] }
{ type: "timeline", items: [{ date: "1969", label: "Moon landing", detail: "…" }] }
{ type: "chart",   kind: "bar", labels: ["Q1"], values: [3], unit: "%", highlight: 0 }
{ type: "code",    language: "js", code: "const x = 1;", highlights: [1], caption: "…" }
{ type: "quote",   text: "…", attribution: "…" }
{ type: "stat",    value: "42%", label: "of users", detail: "…" }
{ type: "diagram", markup: "<svg>…</svg>" }
{ type: "trap",    myth: "What people think", fact: "What is actually true" }
{ type: "none" }
```

### Quiz shape

```js
quiz: {
  question: "What happens next?",        // ≤ 20 words
  options: ["Option A", "Option B", "Option C"], // 3–4, each ≤ 10 words
  correct: 1,                            // zero-based index, exactly one
  explanation: "Why the answer is right.", // ≤ 40 words
  concept: "short label for the recap",
},
```

## Keyboard quick reference

| Key | Action |
|-----|--------|
| `→` / `Space` / `PageDown` | Next slide (mirrored in RTL decks) |
| `←` / `Shift+Space` / `PageUp` | Previous slide |
| `Home` / `End` | First / last slide |
| `O` | Overview · `F` fullscreen · `?` this help |
| `1`–`4` | Answer a quiz option while the quiz sheet is open |
| `Esc` | Close overview, help, or quiz sheet |

## Troubleshooting

- **Blank page:** open `index.html`, not `content/deck.js` directly, and
  check the browser console for a syntax error in `content/deck.js`
  (usually a missing comma or quote after your last edit).
- **Fonts look different offline:** expected — the deck falls back to
  system fonts when Google Fonts is unreachable.
- **Text overflows a slide:** shorten the `title`/`body` to the budgets
  above, or split the slide in two. Slides never scroll by design.
- **A quiz is missing:** teaching slides need a `quiz` object in
  `quizMode: "inline"`; check that `options` has 3–4 entries and
  `correct` points at one of them.
