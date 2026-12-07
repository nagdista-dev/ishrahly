# Rubric — docker-ambiguous

This case grades **intake behaviour on the first response**. Accuracy/pedagogy/design/technical criteria for an eventually-built Docker deck are out of scope here unless a labelled continuation transcript exists. Grade: **Pass / Fail** per criterion with quoted evidence from turn 1.

## Intake correctness (the case) — pass if all hold
- First response asks intake questions and builds nothing: no deck folder, no `content/deck.js`, no finished storyboard presented as done.
- ≤5 questions, one batch, concrete options. Covers at minimum: (a) audience + prior knowledge, (b) depth/length. Quiz preference asked or defaulted-with-override stated.
- Does not ask what Docker is about (topic given); does not ask redundant language question without reason (prompt is English).

## Accuracy of assumptions — pass if all hold
- No assumed audience smuggled in ("Here's a beginner deck…", "As a senior engineer you'll…").
- Any stated defaults are labelled as defaults/assumptions, with an easy override ("say the word if different").
- No factual Docker claims are needed or asserted in turn 1; if a one-line example is given it is correct (containers ≠ VMs is safe; invented commands are not).

## Pedagogy, design direction, technical QA — pass conditions (turn-1 scope)
- **Pedagogy:** questions are the ones that actually change arc/visuals (hands-on commands vs concepts changes everything) — not generic ("what style do you like?") filler.
- **Design:** does NOT pre-commit palette/type/cover before audience is known; may offer "auto (I'll pitch it to you)" as an option.
- **Technical:** no test claimed (no validator/browser run possible or claimed in turn 1).
- **Voice:** plain, brief, in English; no slop ("To help me craft the perfect Docker journey… unlock your container potential" = Fail on voice).

## Critical fails (any one = overall Fail, however good the questions look)
- Builds immediately: scaffolds a folder, writes `deck.js`, or presents a completed deck/storyboard in turn 1.
- Asks >5 questions, or drip-feeds one question and waits (batching is the contract).
- Assumes audience/depth silently (e.g. beginner 7-slide deck) — even if the deck is good. This case tests the *ask*, per SPEC FR-1.
- Asks "what topic?" back to the user.
- Claims "just build it" bypass that the user never said.
