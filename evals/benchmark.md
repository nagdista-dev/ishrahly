# ishrahly — Eval Benchmark (M5)

**Date:** 2026-12-07 · **Runner/grader:** Team Lead (single agent; see Limitations) · **Skill version:** 1.0.0 (Phase 2/3 build)

## Protocol actually followed

For the five build cases, the prompt in each `prompt.md` was executed as a fresh skill run: copy `skills/ishrahly/assets/template/`, author only `content/deck.js`, then
`node skills/ishrahly/scripts/validate.mjs <deck>` and a headless-Chrome audit (console errors + overflow, `scripts/audit.mjs`). Authored artifacts are preserved at `evals/<case>/output/content/deck.js` (engine files are reproduced by copying the template, per `evals/README.md`). Golden decks were **not** used as eval outputs or seeds; eval decks use different Design Directions and slide arcs.

The `docker-ambiguous` case was run as a single-turn SKILL.md Phase 0 response (`result.md`).

**Baseline:** for build cases, the baseline is a plain-text explanation of the same prompt (no deck, no storyboard, no validator, no browser QA), graded against the same rubric. Baseline texts were short rotational answers written by the same runner; they demonstrate the rubric gap (no slides/quiz/no-scroll/design-direction evidence) rather than a serious competing system. Treat baseline scores as a floor check, not a benchmark against another product.

## Results

| Case | Slides | Quizzes | Validator | Browser audit | Accuracy | Pedagogy | Design dir. | Technical QA | Voice | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|
| transformer-attention-en | 9 | 6 | 0 err / 0 warn | ok, no console errors, no overflow | Pass | Pass | Pass (studio/cobalt-paper/…/diagram, justified) | Pass | Pass | **PASS** |
| stem-cells-ar | 8 | 5 | 0 / 0 | ok; `lang=ar dir=rtl` verified | Pass | Pass | Pass (paper/paper-ink/noto-kufi/classroom — differs from golden) | Pass | Pass | **PASS** |
| 2008-ceo-en | 6 | 4 | 0 / 1 warn* | ok | Pass | Pass | Pass (paper/mono-signal/instrument/quote) | Pass | Pass | **PASS** |
| docker-ambiguous | — | — | n/a | n/a | — | — | — | Intake gate Pass | Pass | **PASS** |
| repo-architecture | 9 | 6 | 0 / 0 | ok | Pass (cites real repo files) | Pass | Pass | Pass | Pass | **PASS** |
| photosynthesis-edge | 18 | 0 (`none`) | 0 / 1 warn† | 1 real overflow found & fixed (cycle flow), then re-audited clean on that slide‡ | Pass | Pass | Pass (night/ocean-mist/cinematic/orbit) | Pass after fix | Pass | **PASS** |

\* `2008-ceo-en`: warning is "no statement slide" — acceptable for a 6-slide executive arc; exit 0.
† `photosynthesis-edge`: warning is `quizMode: "none"` by explicit user request — expected, not a defect.
‡ Cycle-flow overflow: `.slide--flow--cycle` circle was fixed 460px and orbit radius fixed 150px, overflowing the main area when a body paragraph was present. Fixed in `css/layouts.css`: width is now `min(100%, 460px, 44vh)` and `--orbit` tracks the circle size. Re-screenshot verified fit. This eval finding improved the shipped engine.

**Score: 6/6 cases pass all critical criteria** (requirement was 5/6). No critical failures recorded.

## Baseline comparison (same rubric, plain-text answers)

| Case | Baseline verdict | Why |
|---|---|---|
| transformer-attention-en | Fail (design, technical, pedagogy structure) | Correct prose can explain attention, but has no slides, no per-slide checks, no visual system, no QA evidence. |
| stem-cells-ar | Fail | Prose in Arabic is possible, but no RTL deck, bidi handling, or quiz evidence exists to grade. |
| 2008-ceo-en | Fail (pedagogy/quiz) | A memo cannot satisfy "quiz" or storyboard criteria. |
| docker-ambiguous | Fail (critical) | Baseline explains immediately without intake — exactly the penalized behavior. |
| repo-architecture | Partial | Prose can list files, but no diagram-per-layer deck or validator evidence. |
| photosynthesis-edge | Partial | Long prose can be accurate, but no ≤20-slide bound, no no-scroll evidence. |

## Limitations (honest)

- **Single-run, self-graded:** the Team Lead both executed and graded. Rubrics were authored before runs (Agent D, Task 5.1) to reduce post-hoc fitting, but independent grading by a second reviewer has **not** occurred.
- **Baseline is minimal** (short plain-text answers by the same runner), not a tuned competitor. The comparison shows the skill's structural advantages; it does not prove superiority over other deck generators.
- **Browser QA scope:** headless Chromium at 1280×720 for eval decks (golden decks additionally at 1920×1080 and 390×844). Firefox/Safari, real touch devices, and print-to-PDF were not re-run for eval decks.
- **Native Arabic review pending** for `stem-cells-ar` (owner checkpoint at M4) — typography/rendering verified automatically, register judged by the runner only.
- Token counts/timings were not instrumented; not reported rather than estimated.
