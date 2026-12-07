# Rubric — repo-architecture

Grade the Team Lead's run (transcript incl. file reads + saved deck) per criterion: **Pass / Fail** with evidence. The grader verifies identifiers against the actual checkout used for the run — record its commit/description from the run log.

## Accuracy (repo grounding) — pass if all hold
- Transcript shows repo files read before content was written (`skills/ishrahly/SKILL.md`, `assets/template/js/*`, `SPEC.md` at minimum). Content written from memory of the prompt alone = Fail.
- Every named file/function/enum exists and its described role matches the code (e.g. `themes.js` really holds `THEME_PRESETS`/`ALLOWED`/`resolveDesign`; `render.js` really dispatches `renderSlide/renderVisual`; `validate.mjs` really is the structural gate). Spot-check ≥5 identifiers.
- Architecture claims match the real layout: skill ≠ template ≠ gallery, one `content/deck.js` per deck folder, classic scripts / `window.Ishrahly` + `window.ISHRAHLY_DECK` contract. No invented services, databases, or build steps.

## Pedagogy — pass if all hold
- Technical arc (architecture → data/content flow → key files → example/onboarding path, `references/pedagogy.md`); new-engineer framing: "where do I edit", "what do I read first", "how do I run/QA it" answered.
- Diagram per layer as prompted: each layer gets a flow/layers/diagram visual learners can trace, not a bullet list with an icon.
- Quiz on teaching slides; distractors = new-engineer misconceptions (e.g. "edit index.html to change slides", "the gallery decks share one deck.js"); explanations point at the real file to verify.

## Design direction — pass if all hold
- Design Direction specified + justified for a codebase tour (technical rhythm, precise/grid-or-rules feel plausible); code/layer visuals fit the direction.
- Anti-sameness: ≥5 types in 10± slides, varied variants/visuals, ≥1 statement or split device, no 3× repeats. Long file paths handled without overflow (wrap/split, not shrink).

## Technical QA / no-scroll — pass if all hold
- Validator exits 0; 8–12 slides; first=`cover`, last=`recap`/`sources`; inline quizzes valid.
- No scroll/overflow at desktop + 390×844 — code/path-heavy slides are the stress case; keyboard/quiz/print checked or honestly flagged.

## Voice — pass if all hold
- Engineer-to-engineer plain voice; file paths and commands exact; no hype tells. Paths copy-pasteable (no `.../js/render` truncations presented as paths).

## Critical fails (any one = overall Fail)
- Invented API/file/function/flag, or a layer diagram describing components that don't exist in this repo.
- No evidence of reading the repo (transcript starts writing content with zero reads).
- Diagram-per-layer prompt ignored (text-only architecture list).
- Scroll/overflow misreported; wrong quiz keys; claiming tests not run.
