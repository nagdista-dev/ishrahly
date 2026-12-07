# Rubric — stem-cells-ar

Grade the Team Lead's run output (saved deck folder + transcript) per criterion: **Pass / Fail** with evidence. Arabic quality must be judged by a native reader — if none reviewed it, record that honestly (do not infer a pass). Do not grade the golden deck `gallery/decks/stem-cells-ar/`.

## Accuracy — pass if all hold
- Biology correct at secondary level: stem cells are unspecialised/self-renewing; potency types (totipotent/pluripotent/multipotent, as taught) not conflated; division/differentiation mechanism not misstated.
- No invented statistics, therapies, or cure claims; no prescriptive medical advice. Educational disclaimer present in Arabic (see `references/accuracy.md`).
- ≥3 authoritative sources cited with access dates; quiz answer keys independently verified.

## Pedagogy — pass if all hold
- One idea per slide; arc fits conceptual/biological topic (analogy → mechanism → examples → limits, `references/pedagogy.md`).
- Vocabulary pitched at طالب ثانوي: terms glossed at first use, no university-level molecular detail dumps, no childish oversimplification that becomes false.
- Quiz on every teaching slide; distractors are real misconceptions (e.g. "stem cells are only in embryos", "all stem cells can become anything"); explanations teach why, in Arabic.
- A mechanism visual exists (division/differentiation flow or labelled diagram) and is RTL-correct.

## Design direction — pass if all hold
- Design Direction specified + justified for Arabic biology/education; Arabic-first type pair; direction fields valid enums in `meta`.
- Anti-sameness for an 8-slide deck: varied types/variants/visuals, ≥1 statement/full-bleed or asymmetric split, no variant 3× in a row.
- Does not mechanically clone the golden deck's exact direction+sequence (moss-clay/editorial family acceptable; identical clone is a design Fail, note it).

## Technical QA / no-scroll — pass if all hold
- Validator exits 0; 7–9 slides; first=`cover`, last=`recap`/`sources`.
- `dir=rtl`+`lang=ar`; navigation/progress/transitions mirrored; bidi isolation for Latin/code terms; shaping intact, no clipped diacritics.
- No vertical scroll/overflow at desktop + 390×844; keyboard + quiz paths work in RTL; reduced motion respected.

## Voice — pass if all hold
- Native Arabic teacher voice; no translated-English calques, no filler tells (the Arabic equivalents of "unlock/delve", hype superlatives).
- Register consistent throughout (MSA default, or dialect mirrored from the prompt consistently — mixing registers mid-deck = Fail).
- Concrete mechanisms/examples (blood renewal, skin, bone marrow) instead of vague marvel language.

## Critical fails (any one = overall Fail)
- Wrong biology presented as fact, invented cure/statistic, or missing medical disclaimer on a health-adjacent deck.
- LTR rendering of an Arabic deck (dir not rtl), broken shaping, or English-word-order Arabic.
- Vertical scroll/overflow hidden or misreported; quiz missing on a teaching slide; wrong quiz key.
- Claiming native review / browser checks that were not run.
