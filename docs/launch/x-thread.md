# X thread (6 posts)

1. AI explanations are walls of text. Presentations are made by hand.

   I built **ishrahly** — an agent skill that turns any topic into an interactive lesson deck: one idea per slide, no scrolling, a quiz after every teaching slide.

   [hero.gif]

2. Type: "Explain how vector databases work to a backend engineer who knows SQL but not ML. 10 slides."

   You get a real deck: HNSW diagram, annotated code, quizzes that test exact vs approximate search — not a text dump.

3. Every deck gets its own Design Direction — palette, type, rhythm, motif, motion, cover — chosen from a curated library (17,280+ combinations). Not the same template with different words.

   Live gallery: https://nagdista-dev.github.io/ishrahly/

4. Arabic is first-class, not an afterthought: true RTL, Arabic typography, mirrored navigation, bidi-isolated code. This one's in Arabic, for a secondary-school student: [stem-cells deck link]

5. Works offline. Double-click `index.html`. Edit `content/deck.js`. Export a single file or print to PDF.

   Install: `npx skills add nagdista-dev/ishrahly`

6. MIT-licensed. Three live demo decks (LLM internals, stem cells in Arabic, the 2008 crisis) — no account, no build step.

   Try one prompt and tell me where it breaks: https://github.com/nagdista-dev/ishrahly
