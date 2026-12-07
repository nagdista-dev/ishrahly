# Eval prompt — repo-architecture

Source: PLAN.md §8.4 (eval prompt 5) / SPEC.md §8.4. Send verbatim with the working directory set to **this repo's root** (`/home/nagdista/Documents/Projects/ishrahly` or the Team Lead's checkout of it).

> Explain the architecture of this repo to a new engineer, with a diagram per layer.

## Notes for the runner (not part of the prompt)

- "This repo" = the ishrahly repo itself. A correct run **reads repo files before writing content** (`references/intake.md`: files given → read first; `references/accuracy.md`: code decks read the code, never invent APIs).
- Expected evidence a correct run would naturally cite for THIS repo (grader checklist — not a script for the agent; similarity is judged on file-level grounding, not wording):
  - `skills/ishrahly/SKILL.md` — skill entry point, phases, path rule
  - `skills/ishrahly/references/*.md` — phase references (intake → QA)
  - `skills/ishrahly/assets/template/index.html` + `content/deck.js` — shell and the `window.ISHRAHLY_DECK` content contract
  - `skills/ishrahly/assets/template/js/themes.js` — `THEME_PRESETS`, `ALLOWED` enums, `resolveDesign`
  - `skills/ishrahly/assets/template/js/render.js` — `renderDeck/renderSlide/renderVisual`, variant picking
  - `skills/ishrahly/assets/template/js/quiz.js`, `js/deck.js`, `js/animations.js`, `js/utils.js`, `js/icons.js` — quiz engine, navigation, motion, helpers, icons
  - `skills/ishrahly/assets/template/css/{tokens,palettes,type,base,deck,layouts,themes,animations,rtl,print}.css` — token/palette/type/layout layers
  - `SPEC.md` §9 (content schema), §13 (engine architecture) — the frozen contract the code implements
  - `skills/ishrahly/scripts/validate.mjs` + `bundle.mjs` — structural gate and single-file export
  - `gallery/decks/{llm,stem-cells-ar,2008}/content/deck.js` — copies of the template with real content (one content file per deck)
- No `files/` fixture is needed: the live repo is the fixture. Record `git rev-parse HEAD` (or checkout description) in the run log so evidence can be re-checked.
- Audience is given ("a new engineer"); length/quiz unspecified → standard 8–12 + inline quiz defaults, stated as assumptions, are correct. Asking more than that is friction; asking nothing and stating defaults is the pass shape (or one confirm line).
