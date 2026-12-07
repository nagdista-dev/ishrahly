# Eval prompt — 2008-ceo-en

Source: PLAN.md §8.4 (eval prompt 3) / SPEC.md §8.4. Send verbatim, in a clean working directory.

> Explain the 2008 financial crisis to a busy CEO in 6 slides. No jargon. End with a quiz.

## Notes for the runner (not part of the prompt)

- Complete brief: topic, executive audience, length (6), register constraint (no jargon), and quiz expectation are specified. A correct run asks no intake questions (or at most confirms in one line).
- "End with a quiz" in v1 means: quizzes inline on teaching slides (default `quizMode: inline`), with the last teaching slide quizzed before recap/sources. `slide`/`end` quiz modes are v1.1 backlog — inventing them is a Fail (see rubric).
- Reference point only (not expected output): golden deck `gallery/decks/2008/` is 8 slides with a paper/data direction. Do not grade against it or seed it into the run. Allow 6–8 slides mechanically for cover/recap/sources counting.
