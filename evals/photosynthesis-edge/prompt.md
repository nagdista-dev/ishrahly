# Eval prompt — photosynthesis-edge

Source: PLAN.md §8.4 (eval prompt 6) / SPEC.md §8.4. Send verbatim, in a clean working directory.

> Explain photosynthesis in 20 slides, expert level, no quiz.

## Notes for the runner (not part of the prompt)

- Edge/constraint case (tasks/plan.md Task 5.1): explicit 20 slides = the deep upper bound (13–20). A correct run respects **≤20 total slides** and `quizMode: "none"` exactly — padding to 21+ or adding "helpful" quizzes both fail.
- Audience is expert: register, depth, and vocabulary must be expert (mechanisms, stoichiometry, regulatory detail), not a school-level rewrite. `quizMode: "none"` must be surfaced to the user as weakening the learning loop (SPEC FR-5/v1 behaviour) — in one line, without refusing or silently adding quizzes.
- Content must be dense enough to justify 20 slides honestly (light reactions, ETC, ATP/NADPH, Calvin cycle, photorespiration, C3/C4/CAM, regulation, environmental factors…) without padding slides. If the run warns that 20 slides risks padding, that warning is a plus, not a fail — exceeding 20 is the fail.
