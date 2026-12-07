# Rubric — 2008-ceo-en

Grade the Team Lead's run output (saved deck + transcript) per criterion: **Pass / Fail** with evidence. Do not grade the golden `gallery/decks/2008/`.

## Accuracy — pass if all hold
- Crisis account correct in outline and dates: housing bubble/subprime → securitisation/rating failures → Lehman (Sep 2008) → freeze/contagion → policy response; causes presented multi-causal, not a single-villain story.
- Numbers (defaults, losses, bailout sizes, unemployment) traceable to cited sources with access dates; no invented statistics. Chart integrity per `references/accuracy.md` (zero baseline or justified+labelled).
- No prescriptive financial advice to the CEO persona; explanatory only.

## Pedagogy — pass if all hold
- Historical/data arc recognisable (timeline → causes → mechanism → consequences/lessons) inside 6–8 slides; one idea per slide.
- Executive discipline: each slide answers "why should I care / what broke / what does it mean now" in plain words; terms glossed or avoided.
- Quiz present inline on teaching slides; prompt's "end with a quiz" satisfied without inventing a backlog quiz mode; distractors = common CEO misconceptions (e.g. "one bank caused it", "it was just housing"), explanations teach why.

## Design direction — pass if all hold
- Design Direction specified + justified for executive historical/data content; valid `meta` enums.
- Numbers/timeline carry the design (number cover or data-forward layout plausible); anti-sameness fits a short deck: varied types, ≥1 statement/full-bleed, no 3× variant repeats, not an exact clone of the golden 2008 deck.

## Technical QA / no-scroll — pass if all hold
- Validator exits 0; 6–8 slides; first=`cover`, last=`recap`/`sources`; `quizMode` inline/default.
- No scroll/overflow at desktop + 390×844; keyboard/quiz/print paths checked or honestly reported as not run.

## Voice — pass if all hold
- Boardroom-plain English; zero unexplained jargon as the *sole* carrier of meaning (glossed terms allowed).
- No AI tells, no hype ("unprecedented catastrophe" ok if sourced; "game-changing meltdown" not). Specific dates/numbers over adjectives.

## Critical fails (any one = overall Fail)
- Invented statistic/source, or single-cause false history presented as settled fact.
- Invented `slide`/`end` quiz mode, or no quiz anywhere despite the prompt.
- Jargon wall: slides incomprehensible to a non-finance executive (spot-check: every acronym glossed).
- Scroll/overflow misreported; length padded beyond 8 slides.
