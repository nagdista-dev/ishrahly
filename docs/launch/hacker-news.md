# Show HN draft

**Title:** Show HN: ishrahly – turn any topic into an interactive lesson deck with quizzes

**Body:**

I kept getting walls of text when I asked coding agents to explain things, and generic slide decks when I asked for presentations. ishrahly is an Agent Skill that sits in the middle: it asks up to five questions (audience, depth, language, quiz or not), researches sources, proposes a storyboard with a per-deck design direction, then builds a self-contained HTML lesson deck from a bundled engine — one idea per slide, no vertical scrolling, and a quiz sheet after every teaching slide.

Some engineering choices I'm happy to defend or be proven wrong on:
- The skill never writes HTML/CSS/JS from scratch; it copies a template and fills `content/deck.js`. Variety comes from a curated library (8 palettes × 6 type pairs × 4 rhythms × 6 motifs × 3 motion presets × 5 covers), applied as data attributes.
- No-scroll is a contract, enforced by content budgets + a validator, and checked in a browser at multiple viewports. Overflowing content must be split, never shrunk or scrolled.
- Arabic/RTL is a first-class test case (logical CSS properties, mirrored track/nav, bidi isolation), not a `dir=rtl` afterthought.
- Works from `file://` with classic scripts only; single-file bundle inlines local assets.

Live decks: https://nagdista-dev.github.io/ishrahly/ (LLM internals EN, stem cells AR, 2008 crisis EN)
Repo: https://github.com/nagdista-dev/ishrahly — `npx skills add nagdista-dev/ishrahly`

Happy to answer questions on the validator rules, quiz pedagogy, or the RTL implementation.
