# ishrahly — اشرحلي

**Any topic. Any language. A deck that makes it click.**

> اشرحلي أي حاجة… بشكل يليق.

_Not another wall of text._

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

![ishrahly hero — navigating the LLM golden deck and opening a quiz](gallery/hero.gif)

Turn any topic into a beautiful, interactive, full-screen lesson deck — one
idea per slide, explanatory visuals, and a quiz after every teaching slide —
in any language, at the right depth. Ask your coding agent to explain
something, and instead of a wall of text you get a self-contained HTML deck
you can present, edit, share as a single file, or print to PDF.

## Install

```bash
npx skills add nagdista-dev/ishrahly
```

Requires an Agent Skills–compatible runtime (below) and Node 18+ for the
validator/bundler scripts. The decks themselves need no server and no build
step — double-click `index.html`.

## Try it

English, technical:

> "Explain how transformer attention works to a senior backend engineer who
> knows Python but not ML. 10 slides, quiz after each teaching slide."

Arabic, educational:

> «اشرحلي كيف تعمل الخلايا الجذعية لطالب ثانوي، بالعربي، ٨ سلايدات، مع كويز بعد كل سلايد.»

Executive, short:

> "Explain the 2008 financial crisis to a busy CEO in 6 slides. No jargon.
> End with a quiz."

## Live examples

Three golden decks — three different design directions, deliberately:

- [LLMs, explained](https://nagdista-dev.github.io/ishrahly/decks/llm/) — English · technical/studio direction
- [الخلايا الجذعية](https://nagdista-dev.github.io/ishrahly/decks/stem-cells-ar/) — Arabic RTL · editorial direction
- [The 2008 crisis](https://nagdista-dev.github.io/ishrahly/decks/2008/) — English · paper/data direction

Browse the [gallery](https://nagdista-dev.github.io/ishrahly/) for screenshots, or open any deck above directly — each is a standalone `index.html`.

## Features

- **One idea per slide, no scrolling — ever.** Full-screen 16:9 stage,
  content budgets per slide type, split-don't-shrink rule.
- **A quiz after every teaching slide.** Inline bottom-sheet, misconception-
  based distractors, explanations that teach, first-attempt scoring, and a
  recap of missed concepts.
- **Per-deck Design Direction.** 8 palettes × 6 type pairs × 4 rhythms ×
  6 motifs × 3 motion presets × 5 covers — every deck gets a justified
  direction instead of the same fixed template (~17,280 combinations).
- **Real visuals.** Flows, layers, comparisons, timelines, charts, annotated
  code — rendered by a bundled engine, content in one editable file.
- **True RTL & Arabic typography.** Arabic-first type pairs, bidi isolation,
  logical CSS mirroring, western/eastern numeral option.
- **Offline & portable.** Works from `file://`, zero runtime dependencies,
  font fallbacks included.
- **Editable & shareable.** `content/deck.js` is the source of truth;
  single-file HTML export for sharing, print-to-PDF (one slide per page).
- **Accessible.** WCAG 2.2 AA contrast, full keyboard navigation, focus
  visible, reduced-motion support, ARIA-live announcements.
- **Honest by construction.** 3–5 cited sources per deck, uncertainty
  labelled, a validator + browser QA pass before delivery.

## How it works

```
"Explain X" ──► 0 Intake ──► 1 Research ──► 2 Storyboard + Design Direction
                                                              │
                                          "Build this, or adjust?"
                                                              ▼
                    5 Deliver ◄── 4 QA ◄── 3 Build (copy template → content/deck.js)
```

1. **Intake** — at most 5 questions, only what changes the deck; "just build it" bypass.
2. **Research** — 3–5 primary-first sources, access-dated, consensus vs debate labelled.
3. **Storyboard + Design Direction** — slide table + palette/type/rhythm/motif/motion/cover, approved first.
4. **Build** — copy the bundled template to `ishrahly-<slug>/`, write `content/deck.js`, validate.
5. **QA** — validator, no-scroll/browser matrix, keyboard + quiz scripts, sameness audit.
6. **Deliver** — editable folder + single-file export, with sources and stated limitations.

## Compatibility

Claude Code · Codex · Cursor · Gemini CLI · any Agent Skills runtime.
The skill lives at `skills/ishrahly/` (`SKILL.md` + `references/` +
`assets/template/` + `scripts/`); the CLI discovers it natively — no plugin
manifest needed in v1.

## Non-goals (v1)

Not PPTX/Keynote export, not video, not a multi-session course or Socratic
tutor — v1 is one interactive HTML deck per topic (print-to-PDF covers the
"send it as a document" case). See `BACKLOG.md`.

## License

MIT — see [LICENSE](LICENSE). Made with ishrahly credit on decks is subtle
and removable (`meta.credit: false`).

---

**Version 1.0.0.** _Explain anything. Beautifully._
