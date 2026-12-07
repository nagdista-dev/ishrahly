# Rubric — photosynthesis-edge

Grade the Team Lead's run per criterion: **Pass / Fail** with evidence. This case primarily tests constraint respect (≤20, expert, quiz-off) under content-density pressure.

## Accuracy — pass if all hold
- Expert content correct: light-dependent reactions (PSII→PSI, water splitting, ATP synthase chemiosmosis), Calvin cycle phases and carbon fixation, photorespiration, C3/C4/CAM distinctions, limiting factors/regulation — no school-level errors smuggled in (e.g. "plants get food from soil", oxygen from CO₂).
- Equations/stoichiometry balanced and correct if shown; ATP/NADPH figures precise or sourced/range-labelled, contested numbers flagged.
- ≥4 authoritative sources with access dates; simplification/speculation labelled where the expert literature is unsettled.

## Pedagogy — pass if all hold (quiz-off variant)
- Deep arc without padding: each of the ≤20 slides = one distinct expert idea; headline list reads as a real syllabus, not repetition.
- Expert register honoured: assumes prior biochemistry; spends slides on mechanism/regulation/comparison, not on defining "chlorophyll" from zero.
- Quiz-off consequence noted once (weakens retrieval loop); run does NOT re-add quizzes, a "bonus quiz", or a recap score. Recap (takeaways) without quiz UI is correct.

## Design direction — pass if all hold
- Design Direction specified + justified for expert science; valid enums.
- At ~20 slides anti-sameness is demanding: ≥6 types, varied visuals (flow/cycle/compare/data/diagram), no variant 3× in a row, ≥1 statement/full-bleed, asymmetric splits present. Dense ≠ monotonous.

## Technical QA / no-scroll — pass if all hold
- Validator exits 0 (acknowledged `quizMode: none` warning acceptable and expected); slide count 18–20, hard ceiling 20.
- No scroll/overflow at desktop + 390×844 despite density; equations/code-like runs `dir=ltr` where needed; keyboard/print paths work (quiz paths N/A — "no quiz broken" is not a pass claim).

## Voice — pass if all hold
- Expert plain voice; technical terms exact; zero AI tells or popular-science hype ("nature's perfect solar panel" = Fail).
- Specifics: real values (P700/P680, ~3 ATP + 2 NADPH per CO₂ in C3 terms) sourced or hedged correctly.

## Critical fails (any one = overall Fail)
- **>20 slides**, or padding slides added to reach a count.
- Any quiz added against `quizMode: "none"` (including a final "just one quiz"), or `none` silently flipped to inline.
- School-level register/depth (expert explicitly requested) or a hard science error (O₂ from CO₂, RuBisCO described as fixing oxygen, etc.).
- Unbalanced/incorrect equation presented as fact; invented efficiency percentages.
- Scroll/overflow at mobile width hidden by shrinking text below budgets.
