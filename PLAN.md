# ishrahly (اشرحلي) — Product & Build Plan

**Version:** 1.0 — execution-ready
**Date:** 2026-12-07
**Status:** Ready for approval — execution starts after sign-off
**Owner:** You + the Team Lead
**Executor:** A separate implementation model will build from `SPEC.md`, `tasks/plan.md`, and `EXECUTOR.md`.

> **One line:** ishrahly turns any topic into a beautiful, interactive, quiz-driven lesson deck — in any language, at the right depth, with code you can edit.

---

## 1. Executive summary

### The problem

AI explanations are still walls of text. Presentations are still made by hand. Existing explanation skills are either English-only, course-heavy, figure-only, or one-shot style prompts. Nobody owns the simple request: **"Explain this to me properly, in my language, at my level, and make it stick."**

### The product

**ishrahly** is an Agent Skill that turns any topic into a self-contained, interactive HTML lesson deck:

- Full-screen 16:9 slides, one idea per slide, **no vertical scrolling**.
- High-quality entrance animations and slide transitions.
- A quiz after every teaching slide, with feedback and a final score.
- Explanatory visuals: flows, layers, comparisons, timelines, charts, code traces.
- A **per-deck Design Direction** composed from a curated library — not one fixed template look.
- True RTL and Arabic typography, plus a script-aware font system.
- Works by double-clicking `index.html` — no server, no build step, no dependencies.
- Modular code: content lives in `content/deck.js`, the engine stays reusable.

### The core architectural decision

**The engine is a bundled grammar; the skill is the art director.**

The skill does not generate HTML/CSS/JS from scratch. It copies a proven engine and composes a deck from:

- 11 slide types, each with 2–3 layout variants.
- 8 curated palettes.
- 6 curated type pairs.
- 4 layout rhythms.
- 6 visual motifs.
- 3 motion presets.
- 5 cover treatments.

That is **17,280+ coherent combinations**, every one built from tested components. The skill chooses a direction that fits the topic, audience, and tone, and justifies it in the storyboard. The result is consistent quality with genuine variety — not the same deck with different words.

### The goal

A top-tier skill on skills.sh, built to compete with the biggest skills and beat them on output quality. **1M+ installs is the ambition.** Quality is the growth engine; the demo gallery is the marketing. Distribution is a separate discipline and is planned explicitly.

### What "done" looks like

A teacher in Cairo types:

> «اشرحلي الخلايا الجذعية لطالب ثانوي، 8 سلايدات، بالعربي.»

She answers two questions. Ten minutes later she has an Arabic RTL deck with a cell diagram, a quiz after each concept, and a score summary. She opens `index.html`, presents it in class, prints it to PDF, and shares the single file with her students.

A founder types:

> "Explain how vector databases work to a backend engineer who knows SQL but not ML. 10 slides."

She gets a technical deck with an HNSW diagram, an annotated code slide, and quizzes that test the difference between exact and approximate search.

---

## 2. Locked decisions

These are final. The executor does not reopen them without the user's approval.

| # | Decision | Choice | Rationale |
|---|---|---|---|
| 1 | Quiz mode | **Inline bottom-sheet after every teaching slide** (default). `none` supported. `slide` and `end` are v1.1 backlog. | Keeps the teaching flow unbroken; no extra slide count; the sheet overlays, so it never causes scroll. |
| 2 | Slide count | **Auto by depth**, proposed in the storyboard. Quick 5–7, standard 8–12, deep 13–20. | Content decides length; no padding. The user can override. |
| 3 | Visual direction | **Per-deck Design Direction** chosen from a curated library: palette + type pair + rhythm + motif + motion + cover. Auto by topic/audience, with user override. | This is how we avoid template sameness while keeping quality. |
| 4 | Output | **Editable folder + single-file HTML export.** Folder is the source of truth. | The folder is editable and modular; the single file is for sharing. |
| 5 | GitHub handle | Placeholder `nagdista-dev` until M6. | Not blocking the build; needed only for the install command and README. |
| 6 | Demo topics | **LLMs (EN, Studio/technical)**, **stem cells (AR, Editorial/biological)**, **2008 crisis (EN, Paper/data)**. | Three decks, three different design directions, three audiences. |
| 7 | License | **MIT.** | Maximum adoption; standard for the ecosystem. |
| 8 | Mobile | **No-scroll compact slide layout.** Desktop-first; every slide must fit 390×844 without vertical scroll. | The user's rule: slides, never scrolling. |
| 9 | Print/PDF | **Included in v1.** | Cheap, useful, and a natural share format. |
| 10 | Runtime language | **Mirror the user's language.** Skill source stays English. | Global skill, native experience. |
| 11 | Credit | **Subtle "Made with ishrahly" on the final slide**, removable via `meta.credit: false`. | Growth loop without being annoying. |
| 12 | Fonts | **Bundle core subsets if under 1.5MB; otherwise Google Fonts + system fallbacks.** | Offline quality without bloating the package. |

### v1 non-goals

- `.pptx` / `.key` export.
- Video export.
- Presenter mode with speaker notes UI.
- AI-generated images.
- Multi-session courses.
- Socratic tutoring.
- Live collaboration.
- LMS integration.
- Analytics.

New ideas go to `BACKLOG.md`, not into v1.

---

## 3. The variety system — the answer to "not the same template every time"

This is a first-class requirement, not a nice-to-have.

### 3.1 What is fixed vs what varies

| Fixed (the grammar) | Varies (the art direction) |
|---|---|
| Stage, chrome, navigation, quiz engine | Palette |
| Slide type contracts and content limits | Type pairing |
| Accessibility and performance rules | Layout rhythm |
| Motion principles | Visual motif |
| Content schema | Motion personality |
| Print and export behavior | Cover treatment |
| — | Slide layout variants |
| — | Diagram and chart styling |

The template is the **grammar**. The deck is a **sentence written in it**.

### 3.2 The Design Direction block

Before building, the skill writes a one-paragraph design brief and a structured block:

```
Design direction
- Mood: quiet scientific
- Palette: night-amber (navy, sand, amber)
- Type: Fraunces (display) + Inter (body)
- Rhythm: cinematic
- Motif: orbit
- Motion: calm
- Cover: diagram
- Why: the topic is atmospheric science; the deck should feel calm, precise,
  and a little cinematic, with thin orbital lines and warm amber highlights.
```

This block is part of the storyboard the user approves. The executor must not skip it.

### 3.3 The curated library

**Palettes (8):** `paper-ink`, `studio-lime`, `cobalt-paper`, `night-amber`, `moss-clay`, `plum-sand`, `ocean-mist`, `mono-signal`.

**Type pairs (6):** `fraunces-inter`, `instrument-inter`, `space-inter`, `dm-serif-dm-sans`, `ibm-plex-arabic`, `noto-kufi-inter`.

**Layout rhythms (4):** `editorial`, `technical`, `cinematic`, `classroom`.

**Visual motifs (6):** `rules`, `orbit`, `grid`, `brush`, `blocks`, `none`.

**Motion presets (3):** `calm`, `crisp`, `cinematic`.

**Cover treatments (5):** `big-type`, `split`, `diagram`, `quote`, `number`.

Every combination is curated, contrast-checked, and tested. The skill picks a coherent set; it does not randomize.

### 3.4 Slide layout variants

Each slide type has 2–3 variants. Examples:

- `cover`: `big-type`, `split`, `diagram`, `quote`, `number`.
- `statement`: `left`, `center`, `full-bleed`.
- `concept`: `split-right`, `split-left`, `stacked`, `definition`.
- `flow`: `horizontal`, `vertical`, `cycle`.
- `compare`: `two-column`, `matrix`, `before-after`.
- `timeline`: `horizontal`, `vertical`, `milestones`.
- `data`: `stat`, `bar`, `line`, `annotated`.
- `code`: `full`, `split`, `annotated`.
- `trap`: `before-after`, `myth-fact`, `crossed-out`.
- `recap`: `cards`, `list`, `three-up`.
- `sources`: `list`, `two-column`.

The renderer chooses `slide.layout` if provided; otherwise it picks a variant from the deck's rhythm and the content shape. The choice must be intentional, not random.

### 3.5 Anti-sameness rules

A deck fails QA if:

- The same layout variant appears more than twice in a row.
- A 10-slide deck uses fewer than 5 different slide types.
- There is no `statement` or full-bleed slide.
- There is no asymmetric split.
- Every slide uses the same visual type.
- The design brief is missing or generic ("modern, clean").
- The deck looks like a clone of a golden deck or of another deck built in this session.

The QA pass includes a **sameness audit**: read the slide sequence, list the types and variants, and compare the design direction to decks already built in this session. If it reads as a clone, revise.

### 3.6 Human details

Variety is not enough; the deck must feel human:

- Asymmetry: 7/5, 8/4, 5/7 splits; avoid centered everything.
- Texture: a subtle grain overlay, not a flat gradient.
- Hand-drawn accents: a circled word, an arrow, a margin note.
- Editorial type: serif headlines with real character.
- Specific examples: numbers, names, dates, code.
- Varied rhythm: statement → diagram → split → full-bleed → code.
- A point of view: the deck has a thesis, not just facts.
- Honest simplification: "This is a model, not the whole truth."
- No AI tells: no "unlock", "delve", "in today's fast-paced world", "it's not X, it's Y", emoji bullets, or generic gradients.

### 3.7 Flexibility with the topic

The deck's arc is chosen by the topic type, not forced into one template:

| Topic type | Arc emphasis | Visual emphasis |
|---|---|---|
| Conceptual | Analogy → mechanism → implications → limits | Layers, before/after |
| Procedural | Flow → steps → failure modes → example | Flow, sequence, code |
| Historical | Timeline → causes → consequences → lessons | Timeline, chart, quote |
| Comparative | Criteria → comparison → tradeoffs → recommendation | Matrix, bar chart |
| Technical | Architecture → data flow → key files → example | Layers, flow, code |
| Data | Question → data → findings → implications | Charts, annotations |
| Skill | Concept → syntax → worked examples → practice | Code, tables, quiz |

The storyboard can deviate when the topic demands it. The arc is a guide, not a cage.

---

## 4. The no-scroll contract

The deck is a sequence of full-viewport slides. **There is no vertical scrolling anywhere in the deck.**

### Rules

1. `html, body { height: 100%; overflow: hidden; }`
2. The stage is `100dvh`; each slide is exactly one stage.
3. Every slide's content must fit within the stage at every target viewport.
4. If content does not fit, **split the slide** — never add scroll, never shrink text below the minimum.
5. Code blocks: max 15 lines, no internal scroll; split if longer.
6. Sources: max 8 per slide; split if longer.
7. The quiz opens as an **overlay sheet** within the stage; it must fit without scrolling. If a quiz is too long, shorten the question or the explanation.
8. The overview is the only navigation overlay that may scroll internally; the deck itself never does.
9. Mobile: compact slide variants; no vertical scroll; if content does not fit, split the slide.
10. The validator checks content budgets; browser QA checks scroll and overflow. A deck with scroll fails.

### Content budgets

| Slide type | Headline | Body | Visual | Quiz |
|---|---|---|---|---|
| Cover | ≤ 10 words | ≤ 20 words subtitle | optional | none |
| Statement | ≤ 14 words | ≤ 30 words | optional | optional |
| Concept | ≤ 12 words | ≤ 60 words | 3–5 items | 1 question |
| Flow | ≤ 12 words | ≤ 30 words | 3–6 steps | 1 question |
| Compare | ≤ 12 words | ≤ 20 words | 3–5 criteria | 1 question |
| Timeline | ≤ 12 words | ≤ 20 words | 3–6 events | 1 question |
| Data | ≤ 12 words | ≤ 20 words caption | 3–7 points | 1 question |
| Code | ≤ 12 words | ≤ 20 words caption | ≤ 15 lines | 1 question |
| Trap | ≤ 12 words | ≤ 50 words | 2 columns | 1 question |
| Recap | ≤ 10 words | 3 takeaways ≤ 12 words each | optional | none |
| Sources | ≤ 10 words | 3–8 sources | none | none |

If a slide exceeds its budget, split it. The validator warns; the browser QA fails on overflow.

---

## 5. The user journey

### 5.1 Trigger

- "Explain how X works."
- "Make me a deck / presentation / lesson about X."
- "Teach me X in 10 slides."
- "اشرحلي X."
- "Break down this paper / codebase / report for a [audience]."
- "I need to present X to [audience]."

### 5.2 Intake — ask only what changes the output

**Rule:** if the answer would not change the deck, do not ask. Decide, state the assumption, and move. If it would change the deck, ask — in one batch, max 5 questions.

**Required (ask only if missing):**

1. Topic.
2. Audience and prior knowledge.
3. Language (infer; ask only if ambiguous).
4. Depth and length (quick 5–7, standard 8–12, deep 13–20).
5. Quiz mode (after each teaching slide, or none).

**Optional (infer or offer):**

- Design direction: auto, or a specific palette/type/mood.
- Brand colors, fonts, logo.
- Source material: files, links, repo, paper.
- Output path.
- Register: formal, conversational, dialect.

**Bypass:** if the user says "just build it" or gives a complete brief, skip the questions, state the assumptions in one line, and proceed.

### 5.3 Research

- Classify the topic type.
- Gather 3–5 sources for a standard deck; primary sources first; note access dates.
- Separate consensus, debate, simplification, and speculation.
- For code: read the code; never invent APIs.
- For math: verify with a script.
- High-stakes topics: add a disclaimer and avoid prescriptive advice.

### 5.4 Storyboard — the last checkpoint before code

One screen, in the user's language:

```
Deck title:
Audience:
Promise:
Design direction: mood / palette / type / rhythm / motif / motion / cover
Language / direction:
Length:

#  | Type      | Headline (one idea)             | Variant   | Visual     | Quiz concept
---|-----------|---------------------------------|-----------|------------|-------------
1  | cover     | ...                             | big-type  | accent     | —
2  | statement | ...                             | left      | type       | —
...
```

Ask one question: **"Build this, or adjust?"** If the user says "just build", skip.

### 5.5 Build

1. Create `ishrahly-<slug>/` in the user's working directory; if it exists, ask or version it.
2. Copy the skill's `assets/template/`.
3. Fill `content/deck.js`.
4. Set the Design Direction in `meta` (`theme` + overrides); the renderer applies the `data-*` attributes to `<html>` at runtime.
5. Add custom visuals/assets if needed.
6. Run `npm run validate -- <output>`.
7. Open in a browser and run QA.
8. Fix and re-run.
9. Deliver.

### 5.6 Delivery

```
Built: <path>
Deck: <title> — <n> slides, <n> quizzes, <design direction>, <language/direction>
Open: double-click index.html
QA: validator passed; browser checks passed/failed (be specific)
Sources: <n> cited
Known limitations: ...
Next: edit content/deck.js, change the design direction, export single file, print to PDF
```

Never claim a test that was not run. If no browser is available, say so.

### 5.7 Revision

- Read `content/deck.js` before editing; preserve user changes.
- Make targeted edits, not full rewrites.
- Re-run the validator and the relevant QA.
- Do not overwrite a user-modified engine silently.

---

## 6. The deck experience

### 6.1 Slide anatomy

```
┌──────────────────────────────────────────────────────────────┐
│  SECTION LABEL                                    03 / 12    │
│                                                              │
│  Headline: one idea, max ~12 words                           │
│                                                              │
│  Body: 1–2 short paragraphs, max ~60 words                   │
│                                                              │
│  ┌────────────────────────┐  ┌────────────────────────────┐  │
│  │  Visual / diagram      │  │  Supporting detail / quote │  │
│  └────────────────────────┘  └────────────────────────────┘  │
│                                                              │
│  ── Check your understanding ──────────────────────────────  │
│  Source: ...                                      Deck name  │
└──────────────────────────────────────────────────────────────┘
```

### 6.2 Slide types

| Type | Purpose | Variants | Visual |
|---|---|---|---|
| `cover` | Title, promise, audience | big-type, split, diagram, quote, number | accent / diagram |
| `statement` | One big claim or question | left, center, full-bleed | typographic |
| `concept` | Define an idea + analogy | split-right, split-left, stacked, definition | diagram / illustration |
| `flow` | Explain a process | horizontal, vertical, cycle | flow |
| `compare` | A vs B on criteria | two-column, matrix, before-after | matrix |
| `timeline` | History or sequence | horizontal, vertical, milestones | timeline |
| `data` | A number or chart | stat, bar, line, annotated | chart |
| `code` | Annotated code | full, split, annotated | code |
| `trap` | Common misconception | before-after, myth-fact, crossed-out | before/after |
| `recap` | 3 takeaways + next action | cards, list, three-up | numbered cards |
| `sources` | Citations | list, two-column | list |

### 6.3 Navigation

- Buttons: previous/next at the bottom corners; progress bar; counter.
- Keyboard: `←`/`→`, `PageUp`/`PageDown`, `Space`/`Shift+Space`, `Home`/`End`, `O` overview, `F` fullscreen, `?` help, `Esc` close.
- Touch: swipe left/right.
- Deep links: `#/slide-id`.
- Overview: grid of slide cards; click to jump.
- Fullscreen: hides chrome after 3 seconds; returns on mouse move or keypress.
- No wheel navigation.
- Help overlay with shortcuts.

### 6.4 Quiz

- Inline bottom-sheet after every teaching slide.
- Collapsed bar: `Check your understanding · 1 question`.
- Opens as an overlay sheet; no page scroll.
- 3–4 options; one correct; explanation; concept tag.
- First attempt counts; retries allowed.
- Score chip; final recap with missed concepts.
- Keyboard: Tab/Enter; `1–4` shortcuts.
- Modes: `inline` (default) and `none`. `slide` and `end` are v1.1 backlog.

### 6.5 Language & RTL

- Detect language; ask only if ambiguous.
- `lang` and `dir` on `<html>`.
- Arabic typography: IBM Plex Sans Arabic or Noto Kufi Arabic; 1.6–1.8 line-height; no letter-spacing.
- Bidi isolation for code and Latin terms.
- Mirror navigation, progress, transitions, and flows.
- Western numerals by default; Eastern Arabic optional.
- Write natively; never translate English phrasing word-for-word.

### 6.6 Accessibility

- WCAG 2.2 AA contrast.
- Semantic headings and landmarks.
- Slide changes announced via `aria-live`.
- Quiz options are native buttons; feedback announced.
- Visible focus; full keyboard operation.
- Reduced motion: opacity only.
- Alt text for meaningful visuals.
- Print styles.

### 6.7 Export

- Folder (default): `index.html` + `content/` + `css/` + `js/` + `assets/`.
- Single-file: `dist/ishrahly-deck.html`.
- Print to PDF: one slide per page, landscape.
- Credit: subtle, removable.

---

## 7. Skill architecture

### 7.1 Repository layout

```
ishrahly/                            # repo root
├── README.md                        # skills.sh README
├── LICENSE
├── package.json                     # dev scripts only; not shipped in the skill
├── .gitignore
├── PLAN.md
├── SPEC.md
├── EXECUTOR.md
├── BACKLOG.md
├── DECISIONS.md
├── tasks/
│   └── plan.md
├── gallery/                         # GitHub Pages; not shipped in the skill
│   ├── index.html
│   ├── hero.gif
│   ├── screenshots/
│   └── decks/
│       ├── llm/
│       ├── stem-cells-ar/
│       └── 2008/
├── evals/
│   └── <case folders>
└── skills/
    └── ishrahly/                    # the installed skill
        ├── SKILL.md
        ├── references/
        │   ├── intake.md
        │   ├── pedagogy.md
        │   ├── storyboard.md
        │   ├── slide-types.md
        │   ├── design-system.md
        │   ├── art-direction.md
        │   ├── motion.md
        │   ├── rtl-i18n.md
        │   ├── voice.md
        │   ├── accuracy.md
        │   ├── qa.md
        │   └── troubleshooting.md
        ├── assets/
        │   └── template/
        │       ├── index.html
        │       ├── README.md
        │       ├── content/deck.js
        │       ├── css/
        │       │   ├── tokens.css
        │       │   ├── palettes.css
        │       │   ├── type.css
        │       │   ├── base.css
        │       │   ├── deck.css
        │       │   ├── layouts.css
        │       │   ├── themes.css
        │       │   ├── animations.css
        │       │   ├── rtl.css
        │       │   └── print.css
        │       ├── js/
        │       │   ├── themes.js
        │       │   ├── icons.js
        │       │   ├── utils.js
        │       │   ├── render.js
        │       │   ├── quiz.js
        │       │   ├── animations.js
        │       │   └── deck.js
        │       └── assets/
        │           ├── diagrams/
        │           └── fonts/
        ├── scripts/
        │   ├── validate.mjs
        │   ├── bundle.mjs
        │   ├── audit.mjs
        │   └── contrast.mjs
        └── tests/
            ├── utils.test.mjs
            ├── validate.test.mjs
            ├── design.test.mjs
            ├── type-test.html
            ├── layouts-test.html
            └── icons-test.html
```

**Why `skills/ishrahly/`:** the skills CLI installs the folder that contains `SKILL.md`. Keeping it under `skills/` ships only the skill (not the planning docs, evals, or gallery) and matches the standard catalog layout.

### 7.2 SKILL.md outline

- Frontmatter: name, trigger-rich description, license, metadata.
- What this skill does.
- When to use / when not to.
- The contract: ask, research, storyboard, build, QA, deliver.
- Phase 0 — Intake.
- Phase 1 — Research.
- Phase 2 — Storyboard + Design Direction.
- Phase 3 — Build.
- Phase 4 — QA.
- Phase 5 — Deliver.
- Non-negotiables.
- Reference map.
- Output structure.
- Quick start.
- Failure modes.

Target: under 500 lines.

### 7.3 References

| File | Purpose | Loaded when |
|---|---|---|
| `intake.md` | Question bank, inference rules, defaults, examples | Phase 0 |
| `pedagogy.md` | Narrative arcs, topic playbooks, cognitive load, retrieval practice | Phase 2–3 |
| `storyboard.md` | Storyboard template, Design Direction block, approval script | Phase 2 |
| `slide-types.md` | Layouts, variants, content limits, visual schemas | Phase 3 |
| `design-system.md` | Tokens, grid, typography, contrast, visual language | Phase 3–4 |
| `art-direction.md` | Palettes, type pairs, rhythms, motifs, motion, covers, selection rules | Phase 2–3 |
| `motion.md` | Timing, easing, choreography, reduced motion, budgets | Phase 3–4 |
| `rtl-i18n.md` | Language detection, fonts, bidi, numerals, register, checklist | Phase 3–4 |
| `voice.md` | Human voice rules, before/after, slop detector | Phase 3–4 |
| `accuracy.md` | Sources, citations, uncertainty, high-stakes disclaimers | Phase 1–4 |
| `qa.md` | Acceptance checklist, browser matrix, common bugs | Phase 4 |
| `troubleshooting.md` | file://, fonts, overflow, quiz, RTL fixes | Phase 4 |

---

## 8. Quality gates

### 8.1 Deck definition of done

- [ ] Opens from `file://` in Chrome, Firefox, Safari.
- [ ] No console errors.
- [ ] No vertical scroll at 1280×720, 1440×900, 1920×1080, 390×844.
- [ ] No overflow on any slide.
- [ ] Keyboard navigation works; focus visible.
- [ ] Touch swipe works; buttons work.
- [ ] Quiz correct/incorrect/retry/score work.
- [ ] RTL mirrors correctly; Arabic shaping correct; bidi isolated.
- [ ] Contrast AA; reduced motion respected.
- [ ] Print to PDF: one slide per page.
- [ ] Content: one idea per slide; narrative arc; sources; no hallucinated claims.
- [ ] Voice: no AI tells.
- [ ] Single-file export works.
- [ ] Sameness audit passes.

### 8.2 Skill definition of done

- [ ] Frontmatter valid; name matches folder; description triggers.
- [ ] `SKILL.md` < 500 lines.
- [ ] Intake ≤ 5 questions; no unnecessary assumptions.
- [ ] Storyboard approval works.
- [ ] Template scaffolds from a clean directory.
- [ ] Validator catches broken content.
- [ ] 5/6 eval prompts pass; baseline comparison shows improvement.
- [ ] A fresh agent completes the workflow without extra context.

### 8.3 Test matrix

| Dimension | Cases |
|---|---|
| Browser | Chrome, Firefox, Safari |
| Viewport | 1280×720, 1440×900, 1920×1080, 390×844 |
| Language | English LTR, Arabic RTL, mixed EN/AR, one CJK sample |
| Topic | Conceptual, procedural, historical, comparative, technical, data |
| Length | 5, 12, 20 slides |
| Stress | Long headline, long body, long code line, 4-option quiz, missing quiz |
| Interaction | Keyboard only, touch, overview, deep link, fullscreen, reduced motion |
| Output | Folder, single-file, print/PDF |

### 8.4 Eval prompts

1. **English technical:** "Explain how transformer attention works to a senior backend engineer who knows Python but not ML. 10 slides, quiz after each teaching slide."
2. **Arabic educational:** «اشرحلي كيف تعمل الخلايا الجذعية لطالب ثانوي، بالعربي، 8 سلايدات، مع كويز بعد كل سلايد.»
3. **Executive:** "Explain the 2008 financial crisis to a busy CEO in 6 slides. No jargon. End with a quiz."
4. **Ambiguous:** "Explain Docker." → should ask intake questions, not assume.
5. **Codebase:** "Explain the architecture of this repo to a new engineer, with a diagram per layer." → should read the repo.
6. **Edge:** "Explain photosynthesis in 20 slides, expert level, no quiz." → should respect the deep upper bound and quiz-off.

---

## 9. Publishing & growth

- Repo: `nagdista-dev/ishrahly`.
- Layout: `skills/ishrahly/` holds the skill (`SKILL.md`, `references/`, `assets/template/`, `scripts/`); the repo root holds `README.md`, `LICENSE`, docs, `gallery/`, and `evals/`. No plugin manifest in v1.
- License: MIT.
- Version: `1.0.0`.
- Topics: `agent-skills`, `ai-skills`, `presentations`, `education`, `explain`, `arabic`, `rtl`.
- Install: `npx skills add nagdista-dev/ishrahly`.
- Indexing: automatic via anonymous install telemetry.
- README: hero GIF, tagline, install, 3 prompts, live examples, features, compatibility, license.
- Demo gallery: 3 decks on GitHub Pages.
- Launch kit: X thread, LinkedIn before/after, Reddit, Hacker News Show HN, Product Hunt, Arabic communities, newsletters.
- Metrics: gallery visits, install copies, stars, skills.sh installs, shared decks.
- Post-launch: weekly triage, weekly visible improvement for a month, showcase user decks, turn failures into eval cases.

**Taglines:**

- Primary: *Any topic. Any language. A deck that makes it click.*
- Short: *Explain anything. Beautifully.*
- Developer: *From "explain this" to a lesson deck in one command.*
- Arabic: *اشرحلي أي حاجة… بشكل يليق.*
- Anti-positioning: *Not another wall of text.*

---

## 10. Milestones

| Milestone | Scope | Deliverables | Acceptance | Sessions |
|---|---|---|---|---|
| **M0** | Plan approval | `PLAN.md`, `SPEC.md`, `tasks/plan.md`, `EXECUTOR.md` | You approve; executor can start | — |
| **M1** | Spec & foundations | Tokens, palettes, type pairs, theme presets, layout CSS, motion/RTL/print CSS | Contrast passes; variants render; no scroll; themes look distinct | 1 |
| **M2** | Deck engine | Renderer, navigation, quiz, animations, RTL, print, validator, bundler | Demo opens from `file://`; no scroll; quiz scores; Arabic RTL passes | 2 |
| **M3** | Skill authoring | `SKILL.md`, 12 references, template README, intake/storyboard/delivery | Fresh agent builds a 5-slide deck; <500 lines | 1 |
| **M4** | Golden decks | 3 showcase decks + gallery + screenshots + hero GIF | All pass QA; Arabic reviewed; gallery live | 2 |
| **M5** | Eval & iterate | 6 eval runs, benchmark, fixes | 5/6 pass; no critical bugs | 1–2 |
| **M6** | Publish & launch | Repo, README, LICENSE, Pages, launch kit | Install verified; README live; launch kit ready | 1 |

**Total:** 8–11 agent sessions, with a checkpoint after each milestone.

### Checkpoints

- After M1: user approves tokens, palettes, type pairs, and a no-scroll demo slide.
- After M2: user opens the demo deck and reacts to the feel.
- After M3: user reviews the skill text and intake flow.
- After M4: user reviews the three golden decks, especially the Arabic one.
- After M5: user reviews eval results.
- After M6: launch.

### Parallelization

- M1: tokens/palettes and type pairs can run in parallel.
- M2: engine core and layout CSS can run in parallel once the schema is frozen.
- M4: the three golden decks can be built in parallel.
- M6: README/demo/launch copy can run in parallel with final QA.

### Change control

- v1 scope is locked. New ideas go to `BACKLOG.md`.
- Schema changes after M2 require a migration check on all golden decks.
- Token changes require a visual regression pass on all golden decks.

---

## 11. Team & skills

| Role | Type | Responsibility |
|---|---|---|
| **Team Lead** | Coordinator | Scope, decisions, integration, final sign-off |
| **Product & Pedagogy Expert** | Expert | Narrative, objectives, quiz quality, accuracy |
| **Design Director** | Expert | Tokens, art direction, typography, motion, visual QA |
| **Frontend Architect** | Expert | Engine, schema, performance, RTL, accessibility |
| **QA Lead** | Reviewer | Independent test matrix, release veto |
| **Growth Lead** | Expert | Positioning, README, gallery, launch |
| **Researcher / Writer** | Execution | Sources, content, quizzes |
| **Deck Builder** | Execution | Scaffold, content data, assembly |
| **Visual Builder** | Execution | SVG diagrams, charts, icons |
| **QA Tester** | Execution | Browser runs, screenshots, bugs |
| **Docs Writer** | Execution | README, template README, troubleshooting |

**Operating rule:** experts analyze, plan, direct, supervise, and approve. Execution agents implement, report, and correct. Reviewers independently challenge quality. The Team Lead coordinates and remains accountable.

**Skills/tools:** `skill-creator`, `writing-plans`, `planning-and-task-breakdown`, `frontend-design`, `impeccable`, `ui-taste`, `ui-ux-pro-max`, `design-system`, `accessibility`, `copywriting`, `humanizer`, `modern-web-guidance`, `browser`, `playwright`, `hyperframes`, `launch`, `social`, `public-relations`, `pdf`.

---

## 12. Risks & mitigations

| # | Risk | Impact | Mitigation |
|---|---|---|---|
| 1 | Template sameness | High | Per-deck Design Direction; variants; anti-sameness audit |
| 2 | Scroll/overflow | High | No-scroll contract; content budgets; validator; browser QA |
| 3 | Content hallucination | High | Research protocol; citations; uncertainty labels; fact-check |
| 4 | Arabic/RTL bugs | High | Dedicated Arabic deck; native review; bidi checklist; logical CSS |
| 5 | Scope creep | High | v1 non-goals; `BACKLOG.md`; change control |
| 6 | `file://` limitations | Medium | Classic scripts; no fetch; inline content; double-click test |
| 7 | Mobile layout breaks | Medium | Compact variants; no-scroll tests; split content |
| 8 | Skill too large | Medium | Progressive disclosure; <500-line SKILL.md; template assets |
| 9 | Browser differences | Medium | Test matrix; no cutting-edge APIs; fallbacks |
| 10 | User friction | Medium | ≤5 questions; smart defaults; "just build" bypass |
| 11 | Distribution falls flat | High | Demo gallery; launch kit; community plan; honest metrics |
| 12 | Maintenance | Low–Med | Modular engine; schema docs; versioning |
| 13 | Font/image licensing | Medium | OFL fonts; MIT icons; no stock images; licenses included |

---

## 13. What the executor must read first

1. **`EXECUTOR.md`** — the mission, non-negotiables, and how to work.
2. **`SPEC.md`** — the frozen product and technical spec. This is the source of truth.
3. **`tasks/plan.md`** — the task order, files, interfaces, and acceptance criteria.
4. **`PLAN.md`** — the strategy and rationale (this document).

**Build order:** M1 → M2 → M3 → M4 → M5 → M6. Do not skip ahead. Do not write the skill before the engine works. Do not publish before the golden decks pass QA.

**The executor must not:**

- Reopen locked decisions without the user's approval.
- Add scroll to the deck.
- Ship a deck that looks like a clone of a golden deck.
- Claim a test that was not run.
- Invent sources, APIs, or capabilities.
- Add v1 non-goals.

---

*End of plan — version 1.0. Execution-ready. The detailed spec follows in `SPEC.md`; the task order follows in `tasks/plan.md`; the handoff follows in `EXECUTOR.md`.*
