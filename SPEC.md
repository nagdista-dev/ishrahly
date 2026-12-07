# ishrahly — Implementation Specification (SPEC)

**Version:** 1.0 — frozen
**Date:** 2026-12-07
**Status:** Source of truth for implementation
**Companion documents:** `PLAN.md` (strategy), `tasks/plan.md` (task order), `EXECUTOR.md` (handoff)

> **Read this first.** This spec is the contract. If a detail is missing, choose the simplest option that satisfies the non-negotiables, and record the decision in `DECISIONS.md`. Do not invent features that are not in this spec.

---

## 1. Purpose and scope

Build a portable Agent Skill named **`ishrahly`** that generates a self-contained, interactive, full-screen lesson deck from any topic, in any language, at a chosen depth.

The skill must:

1. Ask only the questions that change the output.
2. Research the topic and cite sources.
3. Produce a storyboard with a **Design Direction**.
4. Build the deck from a bundled engine.
5. Run structural and browser QA.
6. Deliver an editable folder plus a single-file export.

The deck must:

- Be slide-based, full-viewport, **with no vertical scrolling**.
- Have one idea per slide.
- Include a quiz after every teaching slide.
- Support LTR and RTL, including Arabic typography.
- Look designed and varied, not like a fixed template.
- Work offline by opening `index.html`; external fonts fall back cleanly.

---

## 2. Glossary

| Term | Meaning |
|---|---|
| **Deck** | The complete generated presentation. |
| **Slide** | One full-viewport screen. |
| **Stage** | The fixed-aspect container that holds the slide. |
| **Track** | The horizontal container that holds all slides and translates between them. |
| **Chrome** | Navigation, progress, counter, and other persistent UI. |
| **Design Direction** | The per-deck combination of palette, type pair, rhythm, motif, motion, and cover treatment. |
| **Teaching slide** | A slide that carries instruction: `concept`, `flow`, `compare`, `timeline`, `data`, `code`, or `trap`. A `statement` slide may also teach when it has a quiz. |
| **Quiz sheet** | The overlay that contains the quiz question and options. |
| **No-scroll contract** | The rule that the deck never scrolls vertically. |

---

## 3. Locked decisions

Copied from `PLAN.md` §2. The executor does not reopen them.

1. Quiz mode: inline bottom-sheet after every teaching slide; options `inline` (default) and `none`. `slide` and `end` are v1.1 backlog.
2. Slide count: auto by depth; quick 5–7, standard 8–12, deep 13–20. An explicit user count wins within 5–20.
3. Visual direction: per-deck Design Direction from a curated library.
4. Output: editable folder + single-file HTML export.
5. GitHub handle: placeholder `nagdista-dev` until M6.
6. Demo topics: LLMs (EN), stem cells (AR), 2008 crisis (EN).
7. License: MIT.
8. Mobile: no-scroll compact slide layout.
9. Print/PDF: included.
10. Runtime language: mirror the user; skill source in English.
11. Credit: subtle, removable.
12. Fonts: bundle core subsets if under 1.5MB; otherwise Google Fonts + fallbacks.

---

## 4. Functional requirements

### FR-1 — Intake

- The skill asks at most **5 questions** in one batch.
- It asks only when the answer changes the deck.
- It infers language, audience, and depth from the request when possible.
- It supports a "just build it" bypass: use defaults, state assumptions in one line.
- It speaks the user's language during intake, even though the skill source is English.

### FR-2 — Research

- The skill gathers 3–5 sources for a standard deck; primary sources first.
- It records source URLs and access dates.
- It separates consensus, debate, simplification, and speculation.
- It never invents APIs, studies, statistics, or quotes.
- For high-stakes topics, it adds a disclaimer and avoids prescriptive advice.

### FR-3 — Storyboard

- The skill produces a one-screen storyboard before building.
- The storyboard includes the Design Direction and the slide table.
- The user approves or adjusts it.
- The skill does not build before approval unless the user says "just build".

### FR-4 — Build

- Creates `./ishrahly-<slug>/` in the user's working directory unless they specify a path.
- Copies the bundled template into the output folder.
- It writes `content/deck.js` with `meta` and `slides`.
- It sets the Design Direction in `meta` (`theme` + overrides); the renderer applies the `data-*` attributes at runtime.
- It uses the engine's slide types and variants; custom HTML only when necessary.
- It respects the content budgets.
- It splits content that does not fit.

### FR-5 — Quiz

- Every teaching slide has a quiz.
- Quizzes are aligned to the slide's objective.
- Each quiz has 3–4 options, one correct answer, an explanation, and a concept tag.
- The first attempt counts toward the score; retries are allowed.
- The final recap shows the score and missed concepts.

### FR-6 — Navigation

- Keyboard, touch, on-screen buttons, deep links, overview, fullscreen, and help.
- The deck never scrolls vertically.
- The active slide is the only one in the accessibility tree.

### FR-7 — Localization

- The deck mirrors the user's language and direction.
- Arabic typography is first-class.
- Code and Latin terms are bidi-isolated.
- Navigation and transitions mirror in RTL.

### FR-8 — Export

- Folder output is the source of truth.
- Single-file export inlines CSS, JS, content, local images, and any bundled fonts as data URIs. Google Fonts links may stay external; the fallback stack must keep the deck usable offline.
- Print to PDF produces one slide per page.

### FR-9 — Delivery

- The skill reports the output path, slide count, quiz count, design direction, QA results, sources, and limitations.
- It never claims a test that was not run.

---

## 5. Non-functional requirements

| ID | Requirement | Target |
|---|---|---|
| NFR-1 | Performance | First render < 1s locally; slide transition 60fps on a 2020 laptop |
| NFR-2 | Size | Engine JS ≤ 70KB minified (≈21KB gzip); CSS ≤ 45KB minified (≈11KB gzip); fonts < 1.5MB if bundled. Revised 2026-12-07 — see `DECISIONS.md`. |
| NFR-3 | Compatibility | Chrome/Edge 100+, Firefox 100+, Safari 15.4+ |
| NFR-4 | Accessibility | WCAG 2.2 AA; full keyboard; reduced motion |
| NFR-5 | Offline | Works from `file://` with no network except optional fonts |
| NFR-6 | No scroll | `overflow: hidden` on the deck; every slide fits its viewport |
| NFR-7 | Security | No tracking; no external scripts; no scripts in content |
| NFR-8 | Maintainability | Content separated from engine; documented schema; modular JS |
| NFR-9 | Portability | No build step required to open the deck |
| NFR-10 | Print | One slide per page, landscape |

---

## 6. User flow

```
User request
  ↓
[Intake] ── missing info? ── yes → ask ≤5 questions in one batch
  ↓ no
[Research] ── sources, claims, uncertainty
  ↓
[Storyboard + Design Direction] ── user approves or says "just build"
  ↓
[Build] ── scaffold, content, design direction, visuals, quizzes
  ↓
[Validate] ── schema, budgets, quiz, IDs
  ↓
[Browser QA] ── no scroll, navigation, quiz, RTL, reduced motion, print
  ↓
[Deliver] ── report, path, open instructions, limitations
  ↓
[Revision] ── targeted edits, re-validate, re-QA
```

---

## 7. Intake specification

### 7.1 Question bank

Ask in this order, only if the answer is missing or ambiguous.

| # | Question | When to ask | Default if skipped |
|---|---|---|---|
| 1 | What should the deck explain? | Topic is missing | — (must ask) |
| 2 | Who is it for, and what should they already know? | Audience is unclear | Curious adult with no specialist knowledge |
| 3 | Which language should the deck be in? | Request is ambiguous or mixed | The language of the request |
| 4 | Quick (5–7), standard (8–12), or deep (13–20)? | Length is not specified and the topic is broad | Standard (8–12) |
| 5 | Check understanding after each teaching slide, or not at all? | Quiz preference is not specified | After each teaching slide |

### 7.2 Inference rules

- If the user writes in Arabic → Arabic deck, RTL, Arabic-first type pair.
- If the user names a language → use it.
- If the user names an audience → map to a depth and vocabulary level.
- If the user names a slide count → use it, but warn if the content cannot support it without padding.
- If the user provides files or a repo → read them before asking questions.
- If the request is a single sentence with a clear topic and audience → skip intake and go to storyboard.
- If the topic is high-stakes → add a disclaimer and ask about the context if needed.

### 7.3 Question formatting

- Batch all questions in one message.
- Use the user's language and register.
- Offer concrete options, not open-ended essays.
- Never ask a question whose answer is already in the request.
- Never ask more than 5.
- If the user answers partially, use defaults for the rest and state them.

### 7.4 Bypass

If the user says "just build", "no questions", "surprise me", or provides a complete brief:

- Use the defaults.
- State the assumptions in one line.
- Proceed to the storyboard (or straight to build if the user says so).

---

## 8. Storyboard specification

### 8.1 Required block

```
Deck title:
Audience:
Promise:
Design direction:
  Mood:
  Palette:
  Type:
  Rhythm:
  Motif:
  Motion:
  Cover:
  Why:
Language / direction:
Length:
Sources planned:

#  | Type      | Headline (one idea)             | Variant   | Visual     | Quiz concept
---|-----------|---------------------------------|-----------|------------|-------------
1  | cover     | ...                             | big-type  | accent     | —
2  | statement | ...                             | left      | type       | —
...
```

### 8.2 Rules

- One row per slide.
- Each headline is one idea, not a topic label.
- Each teaching slide has a quiz concept.
- The design direction must be specific, not "modern, clean".
- The storyboard must fit on one screen (or one printed page).
- The approval question is one sentence: "Build this, or adjust?"

### 8.3 Design Direction rationale

The `Why` line explains the choice in one or two sentences, tied to the topic and audience. Example:

> "The topic is atmospheric science; the deck should feel calm, precise, and a little cinematic, with thin orbital lines and warm amber highlights."

---

## 9. Content schema

The deck is a single global object, `window.ISHRAHLY_DECK`, defined in `content/deck.js`. No modules, no fetch.

### 9.1 TypeScript-style definitions

```ts
type Direction = "ltr" | "rtl";

type ThemeName = "editorial" | "studio" | "paper" | "night";

type PaletteName =
  | "paper-ink"
  | "studio-lime"
  | "cobalt-paper"
  | "night-amber"
  | "moss-clay"
  | "plum-sand"
  | "ocean-mist"
  | "mono-signal";

type TypePair =
  | "fraunces-inter"
  | "instrument-inter"
  | "space-inter"
  | "dm-serif-dm-sans"
  | "ibm-plex-arabic"
  | "noto-kufi-inter";

type Rhythm = "editorial" | "technical" | "cinematic" | "classroom";

type Motif = "rules" | "orbit" | "grid" | "brush" | "blocks" | "none";

type Motion = "calm" | "crisp" | "cinematic";

type CoverVariant = "big-type" | "split" | "diagram" | "quote" | "number";

type QuizMode = "inline" | "none";

type SlideType =
  | "cover"
  | "statement"
  | "concept"
  | "flow"
  | "compare"
  | "timeline"
  | "data"
  | "code"
  | "trap"
  | "recap"
  | "sources";

interface DeckMeta {
  title: string;
  subtitle?: string;
  author?: string;
  language: string;        // BCP-47, e.g. "en", "ar", "fr"
  direction: Direction;
  theme: ThemeName;
  palette?: PaletteName;
  typePair?: TypePair;
  rhythm?: Rhythm;
  motif?: Motif;
  motion?: Motion;
  cover?: CoverVariant;
  quizMode?: QuizMode;     // default "inline"
  numerals?: "western" | "eastern";  // default "western"
  audience?: string;
  credit?: boolean;        // default true
  version?: string;        // default "1.0.0"
  sources?: string[];      // global sources
}

interface Deck {
  meta: DeckMeta;
  slides: Slide[];
}

interface SlideBase {
  id: string;              // unique, kebab-case
  type: SlideType;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  body?: string;
  visual?: Visual;
  ariaLabel?: string;      // accessible name for the visual; defaults to title
  sources?: string[];
  html?: string;           // trusted custom markup, no <script>
  quiz?: Quiz;
  layout?: string;         // optional variant override
}

type Slide = SlideBase;

interface Quiz {
  question: string;        // ≤ 20 words
  options: string[];       // 3–4, each ≤ 10 words
  correct: number;         // index into options
  explanation: string;     // ≤ 40 words
  concept: string;         // for the recap
}

type Visual =
  | { type: "flow"; items: string[]; direction?: Direction }
  | { type: "layers"; items: { label: string; detail?: string }[] }
  | { type: "compare"; left: CompareSide; right: CompareSide; criteria?: string[] }
  | { type: "timeline"; items: { date: string; label: string; detail?: string }[] }
  | { type: "chart"; kind: "bar" | "line"; labels: string[]; values: number[]; unit?: string; source?: string; highlight?: number }
  | { type: "code"; language: string; code: string; highlights?: number[]; caption?: string }
  | { type: "quote"; text: string; attribution?: string }
  | { type: "stat"; value: string; label: string; detail?: string }
  | { type: "diagram"; markup: string }
  | { type: "trap"; myth: string; fact: string; mythLabel?: string; factLabel?: string }
  | { type: "none" };

interface CompareSide {
  title: string;
  items: string[];
}
```

### 9.2 Rules

- `id` is unique, kebab-case, and stable.
- `type` is one of the allowed values.
- `quiz.correct` is a zero-based index into `options`.
- `sources` are URLs or short citations.
- `html` is trusted content authored by the skill; it must not contain `<script>`, `<iframe>`, `<object>`, `<embed>`, `javascript:` URLs, or event handlers. The same rule applies to `visual.markup`.
- `html` wins over `visual` when both are present.
- `body` supports blank-line paragraphs; `recap` splits `body` on single newlines into takeaways.
- No external scripts, no tracking pixels, no remote images unless the user provided them.
- The file is plain JavaScript that assigns the global. It must not use `import`/`export`.

### 9.3 Example

```js
window.ISHRAHLY_DECK = {
  meta: {
    title: "How LLMs Actually Work",
    subtitle: "A 10-minute tour from tokens to answers",
    author: "ishrahly",
    language: "en",
    direction: "ltr",
    theme: "studio",
    palette: "studio-lime",
    typePair: "space-inter",
    rhythm: "technical",
    motif: "grid",
    motion: "crisp",
    cover: "split",
    quizMode: "inline",
    audience: "curious professional",
    credit: true,
    version: "1.0.0",
    sources: ["https://..."],
  },
  slides: [
    {
      id: "cover",
      type: "cover",
      eyebrow: "ishrahly",
      title: "How LLMs Actually Work",
      subtitle: "A 10-minute tour from tokens to answers",
    },
    {
      id: "prediction",
      type: "concept",
      eyebrow: "The core idea",
      title: "It's prediction, all the way down",
      body: "An LLM doesn't look up answers. It predicts the next token, one at a time, from patterns learned in training.",
      visual: {
        type: "flow",
        items: ["prompt", "tokens", "probabilities", "next token"],
      },
      sources: ["https://..."],
      quiz: {
        question: "What is the model actually doing at each step?",
        options: [
          "Looking up facts in a database",
          "Predicting the next token",
          "Searching the web",
          "Running a SQL query",
        ],
        correct: 1,
        explanation:
          "Every response is generated one token at a time by predicting the most likely next token.",
        concept: "next-token prediction",
      },
    },
  ],
};
```

Two slides are shown for brevity. A real deck has 5–20 slides, ends with `recap` or `sources`, and every teaching slide has a quiz in `inline` mode.

---

## 10. Slide type specifications

Each type defines required fields, variants, limits, and layout notes. The renderer must support every variant. A single layout per type is a failure.

### 10.1 `cover`

**Purpose:** title, promise, audience.

**Required:** `title`.
**Optional:** `subtitle`, `eyebrow`, `visual`, `author`.

**Variants:**
- `big-type`: oversized title, small subtitle, accent rule.
- `split`: title on one side, visual on the other.
- `diagram`: title over a faint diagram.
- `quote`: a provocative quote as the cover.
- `number`: a big number/stat as the cover.

**Limits:** title ≤ 10 words; subtitle ≤ 20 words.

**Layout:** full-bleed background; 64px safe area; author bottom; no quiz.

### 10.2 `statement`

**Purpose:** one big claim or question.

**Required:** `title`.
**Optional:** `body`, `eyebrow`, `quiz`.

**Variants:** `left`, `center`, `full-bleed`.

**Limits:** title ≤ 14 words; body ≤ 30 words.

**Layout:** display type at 4xl–6xl; generous whitespace; no visual unless `full-bleed`.

### 10.3 `concept`

**Purpose:** define an idea and give an analogy.

**Required:** `title`, `body`, `visual` (or `html`).
**Optional:** `eyebrow`, `sources`, `quiz`.

**Variants:** `split-right`, `split-left`, `stacked`, `definition`.

**Limits:** title ≤ 12 words; body ≤ 60 words; visual items 3–5.

**Visual types:** `flow`, `layers`, `diagram`, `stat`, `quote`.

**Layout:** 7/5 split; visual right by default; alternate left/right across the deck.

### 10.4 `flow`

**Purpose:** explain a process step by step.

**Required:** `title`, `visual.type = "flow"` with 3–6 items.
**Optional:** `body`, `eyebrow`, `sources`, `quiz`.

**Variants:** `horizontal`, `vertical`, `cycle`.

**Limits:** title ≤ 12 words; body ≤ 30 words; each item ≤ 6 words.

**Layout:** numbered steps; arrows; accent on the active step; cycle variant uses a circular arrangement.

### 10.5 `compare`

**Purpose:** compare A and B on explicit criteria.

**Required:** `title`, `visual.type = "compare"` with `left` and `right`.
**Optional:** `criteria`, `body`, `eyebrow`, `sources`, `quiz`.

**Variants:** `two-column`, `matrix`, `before-after`.

**Limits:** title ≤ 12 words; 3–5 criteria; each item ≤ 8 words.

**Layout:** two columns; accent divider; criteria as rows; before/after uses a crossed-out left side.

### 10.6 `timeline`

**Purpose:** history or sequence.

**Required:** `title`, `visual.type = "timeline"` with 3–6 items.
**Optional:** `body`, `eyebrow`, `sources`, `quiz`.

**Variants:** `horizontal`, `vertical`, `milestones`.

**Limits:** title ≤ 12 words; each item ≤ 10 words.

**Layout:** horizontal line with dots; vertical on mobile; milestones use large dates.

### 10.7 `data`

**Purpose:** a number or chart that carries the point.

**Required:** `title`, `visual.type = "chart"` or `"stat"`.
**Optional:** `body`/caption, `eyebrow`, `sources`, `quiz`.

**Variants:** `stat`, `bar`, `line`, `annotated`.

**Limits:** title ≤ 12 words; 3–7 data points; caption ≤ 20 words.

**Layout:** chart 60%; annotation callout; source in the footer; start at zero unless the data warrants otherwise and the caption says so.

### 10.8 `code`

**Purpose:** annotated code walkthrough.

**Required:** `title`, `visual.type = "code"`.
**Optional:** `body`/caption, `eyebrow`, `sources`, `quiz`.

**Variants:** `full`, `split`, `annotated`.

**Limits:** title ≤ 12 words; code ≤ 15 lines; highlights ≤ 3; caption ≤ 20 words.

**Layout:** line numbers; highlighted lines; callout notes; wrap long lines (`white-space: pre-wrap; overflow-wrap: anywhere`); no horizontal scroll.

### 10.9 `trap`

**Purpose:** the common misconception.

**Required:** `title`, `body`.
**Optional:** `eyebrow`, `visual`, `sources`, `quiz`.

**Variants:** `before-after`, `myth-fact`, `crossed-out`.

**Limits:** title ≤ 12 words; body ≤ 50 words.

**Layout:** two columns: "What people think" / "What's actually happening"; accent on the correction.

### 10.10 `recap`

**Purpose:** three takeaways and a next action.

**Required:** `title`, 3 takeaways (use `body` as a newline-separated list or `visual.type = "layers"`).
**Optional:** `eyebrow`.

**Variants:** `cards`, `list`, `three-up`.

**Limits:** title ≤ 10 words; each takeaway ≤ 12 words.

**Layout:** three cards or a numbered list; no quiz.

**Review block:** the engine appends the missed-concepts review in the footer slot (see §13.4). Keep it to one line per concept; if it would overflow, show the score and the top 2 concepts only. The block must never cause scroll.

### 10.11 `sources`

**Purpose:** citations and further reading.

**Required:** `title`, `sources` (3–8).
**Optional:** `body`.

**Variants:** `list`, `two-column`.

**Limits:** 3–8 sources per slide; each ≤ 120 characters.

**Layout:** readable list; links; access dates; no quiz.

**Credit:** when `meta.credit` is true (default), the deck's final slide gets a small footer line, "Made with ishrahly", linked to the repo. It must not shift layout: render it inside the existing footer slot at `--text-xs` in `--muted`. When `meta.credit` is false, render nothing.

---

## 11. Art direction specification

### 11.1 Palettes

Each palette defines these tokens:

```
--bg, --surface, --text, --muted, --border,
--accent, --accent-2, --success, --danger,
--chart-1..5, --grain
```

| Palette | Background | Text | Accent | Accent 2 | Best for |
|---|---|---|---|---|---|
| `paper-ink` | `#F7F3EC` | `#1A1815` | `#A8431F` | `#4F6038` | Humanities, biology, general |
| `studio-lime` | `#111214` | `#F2EFE9` | `#C6F24E` | `#F2EFE9` | Tech, AI, product |
| `cobalt-paper` | `#FCFCFA` | `#1B1B1B` | `#1A44B8` | `#C42E24` | Data, finance, research |
| `night-amber` | `#0B1220` | `#E8DCC8` | `#F2B544` | `#E8DCC8` | Science, space, psychology |
| `moss-clay` | `#F4F1EA` | `#1E241C` | `#356046` | `#A85A3A` | Health, biology, nature |
| `plum-sand` | `#F6F1EA` | `#241C24` | `#5E2450` | `#9A7A1F` | Law, policy, creative |
| `ocean-mist` | `#EFF6F6` | `#0F2430` | `#0B6B74` | `#C44E40` | Climate, ocean, health |
| `mono-signal` | `#FAFAF7` | `#111111` | `#C42E24` | `#111111` | Editorial, minimal, data |

Full token values are in `assets/template/css/palettes.css`. Every palette must pass AA contrast for body text and large text. The executor runs a contrast check and adjusts the muted/border tokens if needed.

### 11.2 Type pairs

| Pair | Display | Body | Mono | Best for |
|---|---|---|---|---|
| `fraunces-inter` | Fraunces | Inter | JetBrains Mono | Editorial, humanities |
| `instrument-inter` | Instrument Serif | Inter | JetBrains Mono | High-contrast editorial |
| `space-inter` | Space Grotesk | Inter | JetBrains Mono | Technical, product |
| `dm-serif-dm-sans` | DM Serif Display | DM Sans | JetBrains Mono | Warm editorial |
| `ibm-plex-arabic` | IBM Plex Sans Arabic | IBM Plex Sans Arabic | IBM Plex Mono | Arabic-first |
| `noto-kufi-inter` | Noto Kufi Arabic | IBM Plex Sans Arabic | JetBrains Mono | Arabic display |

Rules:

- Arabic pairs must not use faux bold or faux italic.
- Arabic body line-height: 1.6–1.8.
- Arabic letter-spacing: 0.
- Mixed-script stacks include an Arabic fallback after the Latin font.
- Scripts without a bundled font (CJK, Devanagari, Cyrillic, Greek) fall back to `system-ui`; verify glyph coverage and do not fake a type pair.
- Code always uses the mono font and `dir="ltr"`.

### 11.3 Rhythms

| Rhythm | Spacing | Preferred variants | Feel |
|---|---|---|---|
| `editorial` | 72px pad, 28px gap | split, statement, quote, timeline | Magazine feature |
| `technical` | 56px pad, 20px gap | flow, code, data, matrix | Dense, precise |
| `cinematic` | 80px pad, 32px gap | full-bleed, statement, data | Slow, visual |
| `classroom` | 64px pad, 24px gap | concept, flow, recap | Clear, friendly |

The rhythm guides variant selection in `render.js`. It is not a hard sequence.

### 11.4 Motifs

| Motif | Implementation | Feel |
|---|---|---|
| `rules` | Thin horizontal rules, numbered tabs | Editorial, precise |
| `orbit` | Faint circle and dot in a corner | Scientific, calm |
| `grid` | Dotted grid background, corner marks | Technical, structured |
| `brush` | Hand-drawn underline/arrow SVG | Human, warm |
| `blocks` | Solid accent blocks, offset shadows | Bold, modern |
| `none` | No decoration | Minimal |

Motifs are decorative, `aria-hidden`, and must not reduce contrast or cause overflow.

### 11.5 Motion presets

| Preset | Base duration | Hero duration | Feel |
|---|---|---|---|
| `calm` | 500ms | 700ms | Soft, slow |
| `crisp` | 350ms | 500ms | Fast, precise |
| `cinematic` | 650ms | 900ms | Layered, dramatic |

All presets respect `prefers-reduced-motion` (opacity only, 150ms).

### 11.6 Cover treatments

`big-type`, `split`, `diagram`, `quote`, `number`. Each has a distinct composition. When the user shows you a previous deck, do not repeat its cover treatment or palette.

### 11.7 Selection rules

| Topic signal | Theme | Palette | Type pair | Rhythm | Motif | Motion | Cover |
|---|---|---|---|---|---|---|---|
| AI, code, product, startup | studio | studio-lime / mono-signal | space-inter / fraunces-inter | technical | grid / blocks | crisp | split |
| Science, space, psychology | night | night-amber / ocean-mist | fraunces-inter / instrument-inter | cinematic | orbit | calm | diagram |
| Humanities, history, education | editorial | paper-ink / moss-clay | fraunces-inter / dm-serif-dm-sans | editorial | brush / rules | calm | big-type |
| Data, finance, research | paper | cobalt-paper / mono-signal | fraunces-inter / space-inter | technical | rules / grid | crisp | number |
| Arabic content | editorial / night | paper-ink / moss-clay / night-amber | ibm-plex-arabic / noto-kufi-inter | editorial / classroom | brush / rules | calm | big-type |
| Health, biology | editorial | moss-clay / paper-ink | fraunces-inter / dm-serif-dm-sans | editorial | brush | calm | split |
| Law, policy | paper | cobalt-paper / plum-sand | fraunces-inter / dm-serif-dm-sans | editorial | rules | calm | quote |
| Creative, arts | editorial | plum-sand / paper-ink | instrument-inter / dm-serif-dm-sans | cinematic | brush / blocks | cinematic | quote |

The skill may deviate with a one-line justification in the storyboard. The user may override any field.

### 11.8 Anti-sameness rules

A deck fails QA if:

- The same layout variant appears more than twice in a row.
- A 10-slide deck uses fewer than 5 different slide types.
- There is no `statement` or full-bleed slide.
- There is no asymmetric split.
- Every slide uses the same visual type.
- The design brief is missing or generic.
- The deck reads as a clone of a golden deck or of another deck built in this session.

The QA pass lists the slide types and variants and checks these rules.

---

## 12. Design tokens

`css/tokens.css` defines the base. Palettes, type pairs, rhythms, and motion presets override subsets.

```css
:root {
  /* Typography */
  --font-display: "Fraunces", Georgia, serif;
  --font-body: "Inter", "IBM Plex Sans Arabic", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;

  --text-xs: 0.75rem;
  --text-sm: 0.875rem;
  --text-base: 1rem;
  --text-lg: 1.25rem;
  --text-xl: 1.5rem;
  --text-2xl: 2rem;
  --text-3xl: 2.75rem;
  --text-4xl: 3.75rem;
  --text-5xl: 5rem;
  --text-6xl: 6.5rem;

  --leading-tight: 1.05;
  --leading-snug: 1.2;
  --leading-normal: 1.5;
  --leading-relaxed: 1.7;

  --weight-regular: 400;
  --weight-medium: 500;
  --weight-semibold: 600;
  --weight-bold: 700;

  /* Space */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 24px;
  --space-6: 32px;
  --space-7: 48px;
  --space-8: 64px;
  --space-9: 96px;
  --space-10: 128px;

  /* Layout */
  --stage-width: 1600px;
  --stage-height: 900px;
  --stage-margin: 64px;
  --slide-pad: 64px;
  --grid-gap: 24px;
  --rule-weight: 1px;
  --cover-scale: 1;

  /* Radius */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 16px;
  --radius-full: 999px;

  /* Motion */
  --ease-entrance: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-exit: cubic-bezier(0.4, 0, 0.2, 1);
  --duration-fast: 180ms;
  --duration-base: 420ms;
  --duration-hero: 650ms;
  --stagger: 70ms;

  /* Colors — overridden by palette */
  --bg: #F7F3EC;
  --surface: #FFFDF8;
  --text: #1A1815;
  --muted: #5F584E;
  --border: #D9D1C3;
  --accent: #A8431F;
  --accent-2: #4F6038;
  --success: #2F6B3E;
  --danger: #A62F22;
  --chart-1: #A8431F;
  --chart-2: #4F6038;
  --chart-3: #2E5E8C;
  --chart-4: #B8862B;
  --chart-5: #6B4F7A;
  --grain: 0.04;
}
```

Palette CSS:

```css
[data-palette="paper-ink"] {
  --bg: #F7F3EC;
  --surface: #FFFDF8;
  --text: #1A1815;
  --muted: #5F584E;
  --border: #D9D1C3;
  --accent: #A8431F;
  --accent-2: #4F6038;
  --success: #2F6B3E;
  --danger: #A62F22;
  --chart-1: #A8431F;
  --chart-2: #4F6038;
  --chart-3: #2E5E8C;
  --chart-4: #B8862B;
  --chart-5: #6B4F7A;
  --grain: 0.04;
}
```

The other palettes follow the same pattern with their values. The executor defines all eight in `palettes.css`.

Type pair CSS:

```css
[data-type="fraunces-inter"] {
  --font-display: "Fraunces", Georgia, serif;
  --font-body: "Inter", "IBM Plex Sans Arabic", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;
}
```

Rhythm CSS:

```css
[data-rhythm="editorial"] {
  --slide-pad: 72px;
  --grid-gap: 28px;
}
[data-rhythm="technical"] {
  --slide-pad: 56px;
  --grid-gap: 20px;
}
[data-rhythm="cinematic"] {
  --slide-pad: 80px;
  --grid-gap: 32px;
}
[data-rhythm="classroom"] {
  --slide-pad: 64px;
  --grid-gap: 24px;
}
```

Motion CSS:

```css
[data-motion="calm"] {
  --duration-base: 500ms;
  --duration-hero: 700ms;
  --ease-entrance: cubic-bezier(0.22, 1, 0.36, 1);
}
[data-motion="crisp"] {
  --duration-base: 350ms;
  --duration-hero: 500ms;
  --ease-entrance: cubic-bezier(0.2, 0.8, 0.2, 1);
}
[data-motion="cinematic"] {
  --duration-base: 650ms;
  --duration-hero: 900ms;
  --ease-entrance: cubic-bezier(0.16, 1, 0.3, 1);
}
```

---

## 13. Engine architecture

### 13.1 Script order

`index.html` loads, in order:

```html
<script src="content/deck.js"></script>
<script src="js/themes.js"></script>
<script src="js/icons.js"></script>
<script src="js/utils.js"></script>
<script src="js/render.js"></script>
<script src="js/quiz.js"></script>
<script src="js/animations.js"></script>
<script src="js/deck.js"></script>
```

All scripts are classic (no `type="module"`). Each attaches to `window.Ishrahly`.

### 13.2 Global namespace

```js
window.Ishrahly = {
  version: "1.0.0",
  state: {
    index: 0,
    slides: [],
    score: 0,
    answers: {},
    quizOpen: false,
  },
  render: {
    renderDeck(deck, root),
    renderSlide(slide, index, deck),
    renderVisual(visual),
  },
  nav: {
    goTo(index, options),
    next(),
    prev(),
    toggleOverview(),
    toggleFullscreen(),
    toggleHelp(),
  },
  quiz: {
    init(slideEl, quiz, slideId),
    open(),
    answer(optionIndex),
    close(),
    getScore(),
  },
  animations: {
    animateSlideIn(slideEl),
    animateVisual(visualEl),
  },
};
```

### 13.3 `render.js`

- `renderDeck(deck, root)`:
  - Validates the deck shape; throws a clear error if invalid.
  - Sets `document.documentElement.lang` and `dir`.
  - Sets `data-numerals` from `meta.numerals` (default `western`).
  - Resolves the Design Direction:
    - Start from `THEME_PRESETS[meta.theme]`.
    - Apply `meta.palette`, `meta.typePair`, `meta.rhythm`, `meta.motif`, `meta.motion`, `meta.cover` overrides.
    - Set `data-palette`, `data-type`, `data-rhythm`, `data-motif`, `data-motion`, `data-theme` on `<html>`.
  - Builds a `<section>` per slide into the track.
  - Returns the slide elements.
- `renderSlide(slide, index, deck)`:
  - Dispatches by `slide.type`.
  - Applies the layout variant class: `slide--<type>--<variant>`.
  - Adds `id="slide-<id>"`, `data-slide-id`, `data-slide-type`, `data-slide-variant`.
  - Adds the eyebrow, headline, body, visual, footer, and quiz bar.
  - Uses `<h1>` for the cover and `<h2>` for other slides.
- `renderVisual(visual)`:
  - Dispatches by `visual.type`.
  - Returns an element with `role="img"` and an `aria-label` when meaningful.
  - Uses inline SVG for charts, flows, timelines, and diagrams.
  - Code blocks use `<pre><code>` with line spans.

### 13.4 `deck.js`

State:

```js
const state = {
  index: 0,
  slides: [],
  score: 0,
  answers: {},
  quizOpen: false,
};
```

Functions:

- `init()`: read `window.ISHRAHLY_DECK`, render, bind events, go to hash or 0.
- `goTo(index, { direction, updateHash })`: clamp, update track transform, toggle `.is-active`, set `aria-hidden`/`inert`, update chrome, announce, animate.
- `next()` / `prev()`: direction-aware.
- `toggleOverview()`: show/hide the grid overlay.
- `toggleFullscreen()`: `document.documentElement.requestFullscreen()` / `exitFullscreen()`.
- `toggleHelp()`: show/hide the shortcuts overlay.
- `announce(text)`: write to the live region.
- `renderReview()`: when the active slide is `recap`, append a review block built from `quiz.getScore().answers`: each missed concept as a link to its slide (`#/slide-id`), max 4, then a one-line score summary. If nothing was missed, show "All correct". Idempotent: replace the block, do not stack it.
- `onKeydown(event)`: handle shortcuts; ignore when focus is in an input or the quiz dialog (except `Esc`).
- `onTouchStart/Move/End`: swipe detection; threshold 50px; ignore vertical.
- `onHashChange()`: parse `#/slide-id` and go.
- `updateHash()`: replace state.

Track transform:

```css
.deck__track {
  display: flex;
  height: 100%;
  transition: transform var(--duration-base) var(--ease-entrance);
  will-change: transform;
}
```

LTR: `transform: translateX(calc(-1 * var(--index) * 100%));`
RTL: `transform: translateX(calc(var(--index) * 100%));`

The JS sets `--index` and a `data-direction` attribute; CSS handles the sign.

### 13.5 `quiz.js`

- `init(slideEl, quiz, slideId)`:
  - Builds the collapsed bar: `Check your understanding · 1 question`.
  - Builds the sheet: question, options, feedback area, actions.
  - Stores the quiz on the slide element.
- `open()`:
  - Adds `.is-open` to the sheet and `.has-quiz-open` to the deck.
  - Focuses the first option.
  - Traps focus inside the dialog.
- `answer(optionIndex)`:
  - If already answered correctly, ignore.
  - Record the first attempt in `state.answers[slideId]` if not present.
  - Mark the selected option; show correct/incorrect.
  - If correct: show explanation, disable options, show "Next".
  - If incorrect: show explanation, show "Try again"; do not change the first-attempt record.
  - Emit `ishrahly:quizanswer`.
- `close()`: remove classes, restore focus to the bar.
- `getScore()`: `{ correct, total, answers }`.

### 13.6 `animations.js`

- `animateSlideIn(slideEl)`:
  - Adds `.is-entering`.
  - Animates eyebrow, headline, body, visual, footer with a stagger.
  - Removes the class after the duration.
- `animateVisual(visualEl)`:
  - SVG paths: `stroke-dashoffset` draw.
  - Bars: scaleY from 0.
  - Line: `stroke-dashoffset`.
  - Count-up: numbers animate from 0 to the target; only for purely numeric values, never for formatted strings like "1.2M".
- `prefersReducedMotion()`: returns the media query result; skip transforms and count-ups.

### 13.7 `utils.js`

- `el(tag, attrs, children)`: element helper.
- `escapeHTML(str)`: escape text.
- `clamp(n, min, max)`.
- `debounce(fn, ms)`.
- `prefersReducedMotion()`.
- `formatNumber(n, locale)`.
- `isRTL(lang)`.

### 13.8 `icons.js`

- A map of inline SVG strings: `arrow-left`, `arrow-right`, `check`, `x`, `grid`, `expand`, `help`, `close`, `chevron-down`, `spark`, `book`, `code`, `chart`, `clock`, `layers`, `target`, `lightbulb`, `warning`, `quote`, `link`.
- Each icon is 24×24, `stroke="currentColor"`, `fill="none"`, `aria-hidden="true"`.

---

## 14. Quiz specification

### 14.1 Default behavior

- Inline bottom-sheet after every teaching slide.
- Collapsed bar is always visible at the bottom of the slide.
- Clicking the bar opens the sheet.
- The sheet overlays the slide; the slide behind gets a scrim.
- The sheet must fit within the stage without scrolling.
- Closing the sheet returns focus to the bar.

### 14.2 Question design

- One question per teaching slide.
- 3–4 options; exactly one correct.
- Distractors are plausible misconceptions.
- Explanation teaches the why.
- Concept tag is short and reused in the recap.
- No "all of the above" or "none of the above".
- No negative phrasing where possible.

### 14.3 Scoring

- First attempt counts.
- `state.answers[slideId] = { firstAttempt: number, correct: boolean, attempts: number }`.
- `state.score` is the count of `correct: true`.
- The score chip shows `score / total`.
- The recap lists missed concepts with links to the slides.

### 14.4 Modes

- `inline`: default; quiz sheet on the teaching slide.
- `none`: no quizzes; the skill must warn that this weakens the learning loop.

`slide` (a separate quiz slide) and `end` (one final quiz slide) are v1.1 backlog. Do not implement them in v1. If a quiz sheet cannot fit without scrolling, shorten the quiz; do not add a quiz slide.

### 14.5 Accessibility

- The sheet is `role="dialog"`, `aria-modal="true"`, labelled by the question.
- Focus trap; `Esc` closes.
- Options are native buttons with `aria-pressed`.
- Feedback is in `aria-live="polite"`.
- Keyboard `1–4` selects; `Enter` confirms if needed.
- Color is not the only signal; icons and text accompany correct/incorrect.

---

## 15. Navigation specification

### 15.1 Shortcuts

| Key | Action |
|---|---|
| `→` / `PageDown` / `Space` | Next slide |
| `←` / `PageUp` / `Shift+Space` | Previous slide |
| `Home` / `End` | First / last slide |
| `O` | Overview |
| `F` | Fullscreen |
| `?` | Help |
| `Esc` | Close overlay |
| `1–4` | Answer quiz option when the sheet is open |

### 15.2 Chrome

- Top: progress bar (thin, accent).
- Bottom-left: previous button.
- Bottom-right: next button.
- Bottom-center: `slide / total` counter.
- Top-right: overview, fullscreen, help buttons.
- Footer: deck title (start), source (center, optional), slide number (end).

### 15.3 Overview

- Grid of slide cards with number, type, and title.
- Click to jump; `Esc` closes.
- The overview may scroll internally if there are more than 20 slides; the deck itself does not.

### 15.4 Fullscreen

- `F` toggles.
- Chrome fades out after 3 seconds of inactivity; returns on mouse move or keypress.
- `Esc` exits fullscreen (browser default).

### 15.5 Deep links

- `#/slide-id` selects the slide.
- On load, parse the hash; if invalid, go to 0.
- On navigation, `history.replaceState` updates the hash.

---

## 16. RTL specification

- `document.documentElement.dir = "rtl"` when `meta.direction === "rtl"`.
- Use logical CSS properties everywhere: `margin-inline`, `padding-inline`, `inset-inline`, `text-align: start`.
- Track direction: RTL uses `translateX(index * 100%)`; LTR uses `translateX(-index * 100%)`.
- Progress bar fills from the right in RTL.
- Prev/next arrows swap.
- Flow diagrams reverse when `visual.direction === "rtl"`; code and math stay LTR.
- Bidi isolation: wrap Latin terms and code in `<bdi>` or `<span dir="ltr">`.
- Arabic fonts: `ibm-plex-arabic` or `noto-kufi-inter`; no letter-spacing; line-height 1.6–1.8.
- Numerals: Western Arabic (0–9) by default; `meta.numerals: "eastern"` switches to Eastern Arabic (`ar-EG-u-nu-arab`). `formatNumber` uses grouping with the selected digit set.
- Test with a real Arabic deck; `dir="rtl"` on English text is not a test.

---

## 17. Accessibility specification

- Landmarks: `<main>` for the deck, `<nav>` for chrome.
- Cover uses `<h1>`; other slides use `<h2>`.
- Each slide is a `<section aria-labelledby="slide-title-<id>">`.
- Live region: `<div id="live" class="sr-only" aria-live="polite">`.
- Offscreen slides: `aria-hidden="true"` and `inert` when supported; otherwise `aria-hidden` plus a focus guard that skips offscreen slides.
- Buttons have accessible names; icons are `aria-hidden`.
- Quiz dialog: focus trap, `aria-modal`, `aria-labelledby`, `aria-describedby`.
- Focus visible: 2px accent outline with 2px offset.
- Contrast: AA for body and large text; verify each palette.
- Reduced motion: `@media (prefers-reduced-motion: reduce)` disables transforms, count-ups, and long durations.
- Alt text: meaningful visuals get `role="img"` + `aria-label`; decorative visuals `aria-hidden`.
- Print: readable, one slide per page.

---

## 18. Print specification

```css
@page { size: A4 landscape; margin: 0; }

@media print {
  html, body { overflow: visible; height: auto; }
  .deck__chrome, .quiz-bar, .quiz-sheet, .overview, .help { display: none !important; }
  .deck__track { display: block; transform: none !important; }
  .slide { page-break-after: always; width: 100%; height: 100vh; }
  .slide:last-child { page-break-after: auto; }
  * { animation: none !important; transition: none !important; }
}
```

- Page size: A4 landscape or 16:9; test both.
- Backgrounds print: `print-color-adjust: exact`.
- Links: keep the visible link text; do not append raw URLs.

---

## 19. Output structure

```
ishrahly-<slug>/
├── index.html
├── README.md
├── content/
│   └── deck.js
├── css/
│   ├── tokens.css
│   ├── palettes.css
│   ├── type.css
│   ├── base.css
│   ├── deck.css
│   ├── layouts.css
│   ├── themes.css
│   ├── animations.css
│   ├── rtl.css
│   └── print.css
├── js/
│   ├── themes.js
│   ├── icons.js
│   ├── utils.js
│   ├── render.js
│   ├── quiz.js
│   ├── animations.js
│   └── deck.js
├── assets/
│   ├── diagrams/
│   └── fonts/
└── dist/
    └── ishrahly-deck.html   (after bundling)
```

The output `README.md` explains:

- How to open the deck.
- How to edit `content/deck.js`.
- How to change the design direction.
- How to add a slide.
- How to print to PDF.
- How to export a single file.
- How to change the language.

---

## 20. Validator specification

`npm run validate -- <deck-folder>` (wraps `scripts/validate.mjs`):

### 20.1 Errors (exit 1)

- Missing `content/deck.js`.
- `window.ISHRAHLY_DECK` not found.
- Missing `meta.title`, `meta.language`, `meta.direction`, or `meta.theme`.
- `slides` missing or fewer than 3.
- First slide not `cover`.
- Duplicate slide `id`.
- Unknown slide `type`.
- Missing slide `title`.
- Quiz with fewer than 3 or more than 4 options.
- Quiz `correct` not an integer or out of range.
- Quiz missing `explanation` or `concept`.
- `html` or `visual.markup` containing `<script`, `<iframe`, `<object`, `<embed`, `javascript:`, or `on*=` attributes.
- Unknown palette, type pair, rhythm, motif, motion, or cover.
- Unknown `quizMode` or `numerals`.
- `layout` provided but not a valid variant for that slide type.
- `visual.type: "chart"` with `labels.length !== values.length`.
- In `quizMode: "inline"`, a `concept`, `flow`, `compare`, `timeline`, `data`, `code`, or `trap` slide without a quiz.
- `direction` not `ltr`/`rtl`.

### 20.2 Warnings (exit 0)

- Last slide not `sources` or `recap`.
- Headline over the type's word limit (see §10).
- Body over the type's word limit (see §10).
- Code over 15 lines.
- More than 3 consecutive slides of the same type.
- The same explicit `layout` more than twice in a row.
- Fewer than 5 slide types in a 10-slide deck.
- No `statement` slide and no `full-bleed` layout.
- A `sources` slide with fewer than 3 or more than 8 sources.
- Visual item counts outside the type's 3–6 range.
- A quiz option over 10 words or an explanation over 40 words.
- Missing sources on a factual topic (heuristic: `meta.sources` empty and no slide sources).
- `quizMode: "none"`.

### 20.3 Output

```
ishrahly validate
  slides: 12
  quizzes: 9
  types: cover, statement, concept, flow, data, code, trap, recap, sources
  design: studio / studio-lime / space-inter / technical / grid / crisp / split
  errors: 0
  warnings: 1
    - slide "scale": body is 64 words (limit 60)
```

---

## 21. QA acceptance criteria

A deck is releasable only if all of these pass:

### 21.1 Technical

- [ ] Opens from `file://` in Chrome, Firefox, Safari.
- [ ] No console errors.
- [ ] No vertical scroll at 1280×720, 1440×900, 1920×1080, 390×844.
- [ ] No element overflows its slide.
- [ ] Keyboard navigation works for every shortcut.
- [ ] Touch swipe works on a touch device or emulator.
- [ ] Quiz: correct, incorrect, retry, score, recap.
- [ ] Overview, fullscreen, help, deep link.
- [ ] Reduced motion disables transforms and count-ups.
- [ ] Print to PDF: one slide per page.
- [ ] Single-file export opens and works.

### 21.2 Content

- [ ] One idea per slide.
- [ ] Narrative arc is present.
- [ ] Every teaching slide has a quiz.
- [ ] Quiz answers are correct and explanations teach.
- [ ] Sources are cited; no fabricated claims.
- [ ] High-stakes disclaimer present when needed.
- [ ] Voice passes the slop detector.

### 21.3 Design

- [ ] Design Direction is specific and justified.
- [ ] At least 5 slide types in a 10-slide deck.
- [ ] No more than 2 consecutive slides with the same layout variant.
- [ ] At least one asymmetric split.
- [ ] At least one statement or full-bleed slide.
- [ ] Palette contrast passes AA.
- [ ] Arabic typography is correct (if RTL).
- [ ] No generic gradients, emoji bullets, or stock-photo filler.

### 21.4 RTL

- [ ] `dir="rtl"` and `lang="ar"` set.
- [ ] Navigation, progress, and transitions mirror.
- [ ] Code and Latin terms isolated.
- [ ] Arabic font loads or falls back cleanly.
- [ ] No clipped diacritics or broken shaping.
- [ ] Native-speaker review passes.

---

## 22. Error handling and edge cases

| Case | Behavior |
|---|---|
| Missing template | Stop; tell the user the skill installation is incomplete. |
| Output folder exists | Ask to overwrite, version (`-2`), or choose another path. |
| Content too long | Split the slide; never add scroll. |
| Font fails to load | Use fallback stack; do not change layout. |
| No browser available | Run validator; ask the user to open the deck; report honestly. |
| `file://` blocks scripts | Tell the user to run `python -m http.server` in the folder. |
| Quiz correct index invalid | Validator error; do not render. |
| Missing image | Show a placeholder; validator warning. |
| Mixed RTL/LTR | Use `<bdi>` and `dir="ltr"` for code/Latin terms. |
| Long code line | Wrap or trim; split the slide if needed. |
| Deck exceeds the overview grid | Overview scrolls internally; the deck does not. |
| User asks for PPTX | Explain that v1 is an interactive HTML deck; offer print-to-PDF. |
| User asks for video | Explain that v1 is interactive; offer a screen recording. |
| High-stakes topic | Add disclaimer; avoid prescriptive advice. |

---

## 23. Out of scope (v1)

- PPTX/keynote export.
- Video export.
- Presenter mode UI.
- AI-generated images.
- Multi-session courses.
- Socratic tutoring.
- Live collaboration.
- LMS integration.
- Analytics.
- Server-side rendering.
- A build step required to open the deck.

---

## 24. Definition of done

The skill is done when:

1. The engine works from `file://` with no scroll and no console errors.
2. The content schema is implemented and validated.
3. The art direction library is implemented and produces visibly different decks.
4. The skill files are complete, under 500 lines for `SKILL.md`, and reference the engine correctly.
5. The three golden decks pass QA, including the Arabic one.
6. The six eval prompts are run, graded, and the results are recorded.
7. The README, LICENSE, and demo gallery are ready; the skills CLI discovers one skill.
8. The install command works.
9. The final report is honest about what was tested and what was not.

---

*End of SPEC — version 1.0. This document is the source of truth. If code and spec disagree, fix the code or update the spec with the user's approval; never silently diverge.*
