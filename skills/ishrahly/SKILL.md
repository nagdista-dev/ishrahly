---
name: ishrahly
description: Turn any topic into a beautiful, interactive, full-screen lesson deck with one idea per slide, explanatory visuals, and a quiz after every teaching slide. Use when the user asks to explain, teach, simplify, break down, or present any concept, system, document, codebase, paper, or decision — in any language — or asks for a presentation, slide deck, lesson, workshop, or visual explainer, even if they don't say "deck" or "slides".
license: MIT
metadata:
  author: nagdista-dev
  version: "1.0.0"
  display-name: "اشرحلي"
---

# ishrahly (اشرحلي) — Explain it as a deck that makes it click

> **Path rule (read first).** Every skill-relative path in this file resolves
> from the folder containing this `SKILL.md` (call it `<skill>/`).
> The deck engine is at `<skill>/assets/template/`. References are at
> `<skill>/references/`. Scripts are at `<skill>/scripts/`.
> **Copy the template, never write HTML/CSS/JS from scratch.** Edit only
> `content/deck.js` in your output folder, plus custom diagrams/assets under
> `assets/` when a slide truly needs one. Do not silently overwrite a
> user-modified engine.

Mirror the user's language (and register) in conversation and in the deck.
Skill source stays English; the deck is written natively in the user's language.

## What this does

Turns any topic into a self-contained, interactive HTML lesson deck:

- Full-screen 16:9 slides, **one idea per slide, no vertical scrolling anywhere**.
- Explanatory visuals: flows, layers, comparisons, timelines, charts, code.
- A quiz after every teaching slide (inline bottom-sheet), with feedback,
  first-attempt scoring, and a final recap of missed concepts.
- A **per-deck Design Direction** — palette, type pair, rhythm, motif, motion,
  cover — chosen from a curated library (see `references/art-direction.md`),
  so two decks on different topics do not look like the same template.
- True RTL / Arabic typography, print-to-PDF, and a single-file export.
- Opens by double-clicking `index.html` — no server, build step, or dependencies.

The template is the grammar. The deck is a sentence written in it.

## When to use / when not to

**Use when** the user asks to explain, teach, simplify, break down, present,
or turn into slides/deck/lesson/workshop/visual explainer:

- "Explain how transformers work…", «اشرحلي الخلايا الجذعية لطالب ثانوي…»
- "Make a 10-slide deck on X for Y audience."
- "Break down this paper / repo / report for a new engineer."
- "Teach Docker in Arabic, quick version, quiz me."

**Do not use for** (explain briefly, then offer the closest ishrahly path):

| Ask | Say | Offer instead |
|---|---|---|
| PPTX / Keynote / Google Slides | v1 is interactive HTML, not PPTX | HTML deck + print-to-PDF (one slide per page) |
| Video / animation export | v1 has no video export | HTML deck; user can screen-record it |
| 1:1 Socratic tutoring / homework help | ishrahly builds a deck, not a tutor | A lesson deck on the topic, with quizzes |
| Multi-session course / curriculum / LMS | v1 is one self-contained deck | One deck per topic; backlog for courses |
| Just answer one factual question | A deck is overkill for one fact | Answer directly, in chat |

Never invent a PPTX/video/course capability to be agreeable.

## The contract — 6 phases, in order

```
Phase 0 Intake  →  Phase 1 Research  →  Phase 2 Storyboard + Design Direction
  →  Phase 3 Build  →  Phase 4 QA  →  Phase 5 Deliver
```

Do not skip the storyboard or the Design Direction unless the user says
"just build it". Do not build before approval when approval was asked for.

## Phase 0 — Intake (≤ 5 questions)

Read `references/intake.md` first.

- Ask **only what changes the deck**, in **one batch, max 5 questions**,
  in the user's language. Topic, audience + prior knowledge, language
  (only if ambiguous), depth/length, quiz on/off.
- Infer everything the request already answers. Never re-ask it.
- If a file/repo/paper was given, read it *before* asking.
- **Bypass:** "just build it" / "no questions" / complete brief → use defaults,
  state assumptions in one line, proceed immediately.

Defaults if skipped: curious adult, user's language, standard 8–12 slides,
quiz after each teaching slide.

## Phase 1 — Research

Read `references/accuracy.md` first.

- Classify the topic type (conceptual / procedural / historical / comparative /
  technical / data / skill) — it picks the arc in `references/pedagogy.md`.
- Gather **3–5 sources** for a standard deck; primary sources first;
  record URLs + access dates. For code: read the code, never invent APIs.
  For math: verify by script. Never invent stats, studies, or quotes.
- Separate **consensus / debate / simplification / speculation** in your notes.
- High-stakes (medical, legal, financial, safety): add the disclaimer
  template from `references/accuracy.md`; avoid prescriptive advice.

## Phase 2 — Storyboard + Design Direction

Read `references/storyboard.md`, `references/pedagogy.md`, and
`references/art-direction.md` first.

Present one screen, in the user's language, containing:

1. Title, audience, promise (what the learner will be able to do).
2. The **Design Direction block** — mood, palette, type pair, rhythm, motif,
   motion, cover, and a one-line *Why* tied to topic + audience.
   Example Why: "Atmospheric science; calm, precise, a little cinematic,
   thin orbital lines, warm amber highlights." "Modern, clean" is not allowed.
3. The slide table: `# | Type | Headline (one idea) | Variant | Visual | Quiz concept`.
4. Language/direction, length, sources planned.

Rules: one idea per headline; every teaching slide names its quiz concept;
≥5 slide types in a 10-slide deck; no variant 3× in a row (see
`references/art-direction.md` anti-sameness audit).

**Required Design Direction. Forbidden: template sameness.** If you cannot
say why this palette/type/rhythm fits *this* topic and audience in one line,
you have not chosen one yet.

Ask exactly one approval question:

> **"Build this, or adjust?"** (in the user's language)

Skip the wait only if the user already said "just build".

## Phase 3 — Build

Read `references/slide-types.md`, `references/design-system.md`,
`references/motion.md`, `references/rtl-i18n.md`, and `references/voice.md`.

1. Create the output folder in the user's working directory:
   `cp -R <skill>/assets/template ./ishrahly-<slug>/`
   (kebab-case slug from the topic). If it exists: ask, version it (`-2`),
   or pick another path — never silently overwrite user edits.
2. **Edit only `content/deck.js`** (+ custom diagrams under `assets/`).
   Never write the engine (HTML/CSS/JS) from scratch.
3. `deck.js` schema summary (full schema: `references/slide-types.md`):

   ```js
   window.ISHRAHLY_DECK = {
     meta: {
       title, subtitle?, author?, language /* BCP-47: "en"|"ar"|… */,
       direction /* "ltr"|"rtl" */, theme /* editorial|studio|paper|night */,
       palette?, typePair?, rhythm?, motif?, motion?, cover?,
       quizMode? /* "inline" (default) | "none" */,
       numerals? /* "western" (default) | "eastern" */,
       audience?, credit? /* default true */, version? /* "1.0.0" */,
       sources? /* string[] */,
     },
     slides: [{
       id /* unique kebab-case */, type /* cover|statement|concept|flow|compare|
         timeline|data|code|trap|recap|sources */,
       eyebrow?, title, subtitle?, body?, visual?, ariaLabel?,
       sources?, html? /* trusted markup, no <script> */, layout? /* variant */,
       quiz? /* {question ≤20w, options 3–4 × ≤10w, correct index,
                 explanation ≤40w, concept} */
     }],
   };
   ```

   Set the Design Direction in `meta` (`theme` + `palette`/`typePair`/
   `rhythm`/`motif`/`motion`/`cover` overrides); the renderer applies
   `data-*` attributes at runtime. First slide = `cover`; end with
   `recap` and/or `sources`; every teaching slide (`concept`, `flow`,
   `compare`, `timeline`, `data`, `code`, `trap`) gets a quiz in `inline` mode.
4. Respect content budgets; **split slides that don't fit — never shrink
   text below the minimum, never add scroll** (`references/slide-types.md`).
5. **Compose, don't stack.** Every teaching slide pairs its headline with a
   real visual (or `html`). A slide that still reads as "headline + one
   paragraph" with the visual deleted is unfinished. The cover needs one
   anchor (art, stat, diagram, quote) balanced against the title; recap and
   sources fill the width — never a narrow list floating in the middle.
   Recipes per type: `references/slide-types.md` §Composition.
6. Validate from the skill folder:

   ```bash
   node <skill>/scripts/validate.mjs ./ishrahly-<slug>/
   # equivalent at repo root: npm run validate -- <deck-folder>
   ```

   Fix every error; review every warning. Re-run until clean.

## Phase 4 — QA

Read `references/qa.md` and `references/troubleshooting.md` first.

- Validator passes (exit 0). Then browser checks:
  - Opens from `file://`, no console errors (Chrome/Firefox; Safari if available).
  - **No vertical scroll, no overflow** at 1280×720, 1440×900, 1920×1080, 390×844.
  - Keyboard only: `→`/`Space`, `←`, `Home`/`End`, `O`, `F`, `?`, `Esc`, `1–4` in quiz.
  - Quiz: correct / incorrect / retry / score chip / missed concepts on `recap`.
  - Overview, fullscreen, help, deep link `#/slide-id`, touch swipe.
  - Reduced motion: transforms + count-ups off. Print: one slide per page.
  - RTL decks: mirroring, bidi isolation, Arabic shaping (see `references/rtl-i18n.md`).
- **Composition gate.** Screenshot every slide at 1280×720 before delivery:
  - header and body read as one block (no dead band taller than two grid
    gaps between them — the old "title at the top, paragraph halfway down"
    bug);
  - no content block narrower than ~55% of the canvas unless it is a
    deliberate centered statement/quote;
  - cover has a visual anchor or ornament opposite the title — no empty top
    half; recap/sources fill the main area; trap text is vertically centered;
  - a slide that looks like a document page (title + paragraph, no visual
    structure) fails, even when it does not overflow.
  RTL decks: repeat the same read-back mirrored. Detail:
  `references/qa.md` §7.
- **Sameness audit:** list types + variants; check no variant 3× in a row,
  ≥5 types in 10 slides, ≥1 statement/full-bleed, ≥1 asymmetric split,
  varied visual types, Design Direction differs from any deck built this
  session. If it reads as a clone, revise (`references/art-direction.md`).
- If no browser is available, run the validator, ask the user to open it,
  and say exactly that. **Never claim a test you did not run.**

## Phase 5 — Deliver

Report in exactly this shape (user's language):

```
Built: <path>
Deck: <title> — <n> slides, <n> quizzes, <design direction>, <language/direction>
Open: double-click index.html
QA: validator passed; browser checks passed/failed (be specific)
Sources: <n> cited
Known limitations: ...
Next: edit content/deck.js, change the design direction, export single file, print to PDF
```

Single-file export (when asked, or at delivery): from the skill folder,
`node <skill>/scripts/bundle.mjs ./ishrahly-<slug>/` → `dist/ishrahly-deck.html`
in the deck folder; open it and re-check once. Revisions: read
`content/deck.js` first, make targeted edits, re-validate, re-run relevant QA.

## Non-negotiables

1. **No-scroll.** `overflow: hidden`; every slide fits its viewport.
   Overflow → split the slide. Never scroll, never shrink below minimums.
2. **Design Direction, every deck.** Palette + type pair + rhythm + motif +
   motion + cover from the curated library, justified in one line.
3. **No template sameness.** Varied types/variants/visuals; sameness audit
   in Phase 4. A clone of a golden deck (or this session's last deck) fails QA.
4. **One idea per slide, and one visual.** Respect budgets in
   `references/slide-types.md`; a teaching slide with no visual structure is
   not finished.
5. **Quiz after every teaching slide** (default). Distractors = real
   misconceptions; explanation teaches *why*. First attempt counts.
6. **Accuracy.** 3–5 real sources, cited with access dates; label
   consensus/debate/simplification/speculation; never invent APIs/stats/quotes.
7. **Human voice.** Write like a good teacher (`references/voice.md`).
   No "unlock/delve", no "it's not X, it's Y", no emoji bullets.
8. **Honesty.** Report exactly what was tested. No browser → say so.

## Reference map

Load only what the phase needs. Each reference cross-links the others by name.

| Reference | Load when | Covers |
|---|---|---|
| `references/intake.md` | Phase 0 | 5 questions, inference rules, defaults, bypass, examples |
| `references/pedagogy.md` | Phases 1–2 | Topic arcs, one-idea rule, cognitive load, quiz design |
| `references/storyboard.md` | Phase 2 | Storyboard + Design Direction template, approval script |
| `references/slide-types.md` | Phase 3 | 11 types × variants × limits, visual schema, budgets |
| `references/design-system.md` | Phases 3–4 | Tokens, 12-col grid, type scale, contrast AA, surfaces |
| `references/art-direction.md` | Phases 2–3 | 8 palettes, 6 type pairs, rhythms, motifs, anti-sameness |
| `references/motion.md` | Phases 3–4 | Presets, stagger, entrance classes, reduced motion, budgets |
| `references/rtl-i18n.md` | Phases 3–4 | Arabic fonts, bidi, numerals, mirroring, register |
| `references/voice.md` | Phases 3–4 | Human teacher voice, banned tells, before/after |
| `references/accuracy.md` | Phases 1–4 | Source hierarchy, citations, uncertainty, disclaimers |
| `references/qa.md` | Phase 4 | Acceptance checklist, browser matrix, keyboard/quiz scripts |
| `references/troubleshooting.md` | Phase 4 | `file://`, overflow, fonts, quiz, RTL fixes |

## Output structure

```
ishrahly-<slug>/
├── index.html            # copied engine shell — do not author by hand
├── README.md             # in the copied template
├── content/deck.js       # ← YOU EDIT THIS (meta + slides)
├── css/  js/             # copied engine — do not rewrite
├── assets/diagrams/      # custom SVG/diagrams only if needed
└── dist/ishrahly-deck.html   # single-file export, after bundling
```

## Quick start

English (technical):

> "Explain how vector databases work to a backend engineer who knows SQL
> but not ML. 10 slides, quiz after each teaching slide."

Arabic (educational):

> «اشرحلي الخلايا الجذعية لطالب ثانوي، بالعربي، ٨ سلايدات، مع كويز بعد كل سلايد.»

Expected flow for both: ≤5 intake questions only if something is missing →
sources → storyboard + Design Direction → *"Build this, or adjust?"* →
copy template → write `content/deck.js` → validate → browser QA → deliver.

## Failure modes

| Failure | Fix (detail) |
|---|---|
| Slide overflows / scroll appears | Split the slide; shorten body. Never scroll/shrink. → `references/troubleshooting.md`, `references/slide-types.md` |
| Quiz sheet overflows | Shorten question/options/explanation; never add a quiz slide. → `references/pedagogy.md` |
| Deck looks like the last one | New palette/type/rhythm/motif/cover; sameness audit. → `references/art-direction.md`, `references/qa.md` |
| Arabic shaping/bidi broken | Arabic type pair, line-height 1.6–1.8, no letter-spacing, `<bdi>`/`dir="ltr"` for code/Latin. → `references/rtl-i18n.md` |
| `file://` blocks scripts | Classic scripts only (engine guarantees it); else `python -m http.server` in the folder. → `references/troubleshooting.md` |
| Fonts fail offline | Fallback stacks are fine; do not resize layout. → `references/design-system.md` |
| Charts mislead | Start axis at zero unless justified + labelled; cite source. → `references/accuracy.md` |
| User asks PPTX/video/course | Explain v1 scope; offer HTML + print-to-PDF. See "When not to" above. |
| Template missing | Stop; skill installation is incomplete — reinstall the skill. |
| Output folder exists | Ask: overwrite, version (`-2`), or new path. Never overwrite silently. |
| No browser available | Validator only; ask user to open; report honestly. → `references/qa.md` |
| Ambiguous one-liner ("Explain Docker") | Ask intake questions; do not assume audience/depth. → `references/intake.md` |
