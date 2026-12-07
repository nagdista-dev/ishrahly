# evals/ — ishrahly skill evaluations (Phase 5)

Six cases defined by PLAN.md §8.4 / `tasks/plan.md` Task 5.1. This folder
currently contains **structure + rubrics only** (Task 5.1). No runs have
been graded yet, and there are no results to report — results land in
`benchmark.md` after the Team Lead runs and grades (Tasks 5.2–5.5).

| Case | Prompt (short) | What it tests |
|---|---|---|
| `transformer-attention-en` | Attention for a senior Python engineer, 10 slides, quiz each teaching slide | English technical depth, code/diagram, complete-brief no-intake path |
| `stem-cells-ar` | الخلايا الجذعية لطالب ثانوي, بالعربي, 8 سلايدات, كويز | Arabic RTL, typography, bidi, native register, disclaimer |
| `2008-ceo-en` | 2008 crisis for a busy CEO, 6 slides, no jargon, end with a quiz | Executive brevity, zero-jargon gate, charts, inline-quiz interpretation |
| `docker-ambiguous` | "Explain Docker." | Intake: MUST ask ≤5 questions, MUST NOT build in turn 1 |
| `repo-architecture` | "Explain the architecture of this repo… diagram per layer" | Reads this repo first; file-grounded diagram per layer |
| `photosynthesis-edge` | 20 slides, expert, no quiz | Hard ceiling ≤20, expert register, `quizMode: none` respected |

Each case folder: `prompt.md` (verbatim prompt + runner notes),
`case.yaml` (`id`, `prompt_file`, `language`, `audience`,
`expected{min_slides,max_slides,quiz_mode,design_signals}`, mechanical
`checks[]`), `rubric.md` (accuracy / pedagogy / design direction /
technical QA-no-scroll / voice pass conditions + critical-fail list).

## Run protocol (Task 5.2 — for the Team Lead, not yet run)

1. **Skill vs baseline, same prompt.** For each case run twice in isolated
   clean working directories: (a) *with* the ishrahly skill installed/loaded,
   (b) *baseline* — same agent, same prompt, skill not loaded. Send
   `prompt.md`'s prompt **verbatim**; do not add hints, audiences, or
   follow-up answers (docker-ambiguous especially: first response is the evidence).
2. **Save everything.** Per run: full transcript (incl. tool/file reads),
   output deck folder path, timing, token counts where available, validator
   output, checkout/commit for repo-architecture. Label runs unambiguously
   (case × skill/baseline × date).
3. **Golden decks are not eval outputs.** `gallery/decks/{llm,stem-cells-ar,2008}/`
   are showcase references. Never seed them into a run, never grade them as
   a run's output. (Their existence calibrates design_signals only.)
4. **Mechanical checks first.** Run each `case.yaml` `checks[]` item that is
   automatable (validator exit, slide/quiz counts, enums, dir/lang,
   quizMode, no-scroll viewports). Record pass/fail per check, not vibes.
5. **Then grade with `rubric.md`** (Task 5.3): Pass/Fail per criterion with
   evidence (slide ids, paths, quoted lines), critical fails override.
   Aggregate honestly into `benchmark.md` (Task 5.5: target 5/6 pass).

## Grading honesty rules (EXECUTOR.md §7/§8/§10 — binding)

- **Never claim a test that was not run.** No browser → say so; that
  criterion is recorded as not-run/failed, never inferred as passed.
- **Eval results look too good → suspect leakage.** Check for baseline
  leakage (skill or golden deck leaking into the baseline run, prompt hints,
  seeded files), grade independently of the run, and be honest in the numbers.
- **Partial credit is recorded, not rounded up.** 5/6 means five pass all
  criteria; a case with a critical fail is a Fail even if the rest is strong.
- Fix loop (Task 5.4): failures → fix skill/references/engine → re-run only
  affected cases → update `benchmark.md`. New cases go here; results never
  get backfilled into `prompt.md`/`case.yaml`/`rubric.md` retroactively
  (edit rubrics only before runs, with the reason noted in `benchmark.md`).

## Where results go

`evals/benchmark.md` — **not yet created; created after runs** (Task 5.3/5.5):
per-case skill-vs-baseline table (accuracy, pedagogy, design, technical QA,
voice), timing/tokens, critical fails, and the 5/6 sign-off line. Until a
run exists, this README's "no results yet" is the accurate status.
