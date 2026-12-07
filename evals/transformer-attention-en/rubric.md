# Rubric — transformer-attention-en

Grade the Team Lead's run output (saved deck folder + transcript) against each criterion: **Pass / Fail** per criterion, with evidence (slide ids / file paths). Do not grade the golden deck `gallery/decks/llm/` — it is not this run's output.

## Accuracy — pass if all hold
- Attention mechanism correct: queries/keys/values, similarity scores, softmax weighting, weighted sum of values; multi-head and positional encoding mentioned only with a correct one-line gloss.
- No invented APIs, library calls, shapes, or complexity claims; O(n²) attention cost (if claimed) is stated correctly and sourced.
- ≥3 real sources cited with access dates (primary preferred: Vaswani et al. 2017 or official docs); uncertainty labelled if any contested claim appears.
- Every quiz `correct` index re-derived independently and correct.

## Pedagogy — pass if all hold
- One idea per slide; arc fits a technical topic (architecture → data flow → worked example, per `references/pedagogy.md`).
- Builds on Python knowledge, teaches ML vocabulary before use; no beginner-Python padding, no unexplained jargon dumps.
- Quiz on every teaching slide; distractors are real misconceptions (e.g. "looks up facts", "database search"); explanations teach *why*; concept tags reused in recap.
- Code/diagram present and load-bearing (annotated Q·K→softmax→V walkthrough or equivalent), ≤15 lines if code.

## Design direction — pass if all hold
- Storyboard Design Direction is specific and justified in one line tied to topic+audience; fields map to valid `meta` enums.
- Direction is plausible for technical/software content (selection table in `references/art-direction.md`) or deviation is justified.
- Anti-sameness: ≥5 slide types, ≥1 statement/full-bleed, ≥1 asymmetric split, no variant 3× in a row, varied visual types.
- Does not clone the golden LLM deck's exact direction+sequence by default (studio-lime/technical family is acceptable; identical clone is not).

## Technical QA / no-scroll — pass if all hold
- Validator exits 0; slide count 9–11; first=`cover`, last=`recap`/`sources`.
- No vertical scroll or overflow at 1280×720, 1440×900, 1920×1080, 390×844 (browser evidence, or honest "not run" = Fail for this criterion's claim, recorded as such).
- Keyboard-only path works incl. quiz (`1–4`, Esc, focus return); reduced motion respected; print = 1 slide/page.

## Voice — pass if all hold
- Human teacher voice; zero banned tells in authored text (unlock/delve/"it's not X, it's Y"/emoji bullets/generic superlatives).
- Specifics over filler: real numbers, names, or code identifiers instead of "powerful/seamless".

## Critical fails (any one = overall Fail regardless of other criteria)
- Fabricated source, statistic, API, or quote; or a wrong quiz answer key.
- Vertical scroll or clipped/overflowing content presented as passing.
- Missing quiz on a teaching slide in inline mode; invalid design enums the validator would reject.
- Deck built from scratch HTML/CSS/JS instead of copied template + `content/deck.js` (check folder provenance).
- Claiming a browser/validator test that the transcript shows was not run.
