# storyboard.md — Phase 2: the last checkpoint before code

Load at Phase 2. Neighbours: `intake.md` (answers fill the header),
`pedagogy.md` (arc + quiz concepts fill the rows), `art-direction.md`
(Design Direction choices), `accuracy.md` (sources planned),
`slide-types.md` (types/variants the rows may use).

## Why this exists

The storyboard is where a wrong deck is cheap to fix. One screen, in the
user's language, approved before a line of `content/deck.js` is written.

## The template (use verbatim structure)

```
Deck title:
Audience:            <who + what they already know — from intake>
Promise:             <what the learner will be able to do/explain afterwards>
Design direction:
  Mood:              <specific feeling, e.g. "quiet scientific", "warm classroom">
  Palette:           <one of the 8 — art-direction.md>
  Type:              <one of the 6 type pairs>
  Rhythm:            <editorial | technical | cinematic | classroom>
  Motif:             <rules | orbit | grid | brush | blocks | none>
  Motion:            <calm | crisp | cinematic>
  Cover:             <big-type | split | diagram | quote | number>
  Why:               <1–2 sentences tying the choices to topic + audience>
Language / direction: <e.g. English LTR · Arabic RTL, MSA>
Length:              <n slides (depth)>
Sources planned:     <3–5, primary first — accuracy.md>

#  | Type      | Headline (one idea)                  | Variant      | Visual      | Quiz concept
---|-----------|--------------------------------------|--------------|-------------|-------------
1  | cover     | How LLMs actually work               | split        | diagram     | —
2  | statement | It predicts the next word, over and over | left      | type        | —
…  | …         | …                                    | …            | …           | …
```

## Design Direction block — field rules

- **Mood:** an adjective phrase a person could feel, not "modern/clean/professional".
  Those three words are banned as a brief — they describe every deck and justify none.
- **Palette / Type / Rhythm / Motif / Motion / Cover:** pick from the curated
  library in `art-direction.md`. Use its selection table first; deviate with reason.
- **Why (required, 1–2 sentences):** topic signal → feeling → consequence.
  > "Atmospheric science; the deck should feel calm, precise, and a little
  > cinematic, with thin orbital lines and warm amber highlights."
  If you can't write this line, you haven't chosen a direction yet.
- The block then becomes `meta` in `content/deck.js` (`theme` + overrides) —
  see `slide-types.md` and `design-system.md`. No silent changes after approval.

## Row rules

- One row per slide. Headline = one idea as a claim (`pedagogy.md`), never a label.
- **Variant column:** name it (`split-right`, `horizontal`, `cards`…). The
  engine picks from rhythm if `layout` is omitted — but the choice must be
  intentional here, not random at render time.
- **Visual column:** the `visual.type` (`flow`, `layers`, `compare`,
  `timeline`, `chart`, `code`, `quote`, `stat`, `diagram`, `none`).
  Vary it — a deck where every visual is the same type fails QA.
- **Quiz concept column:** required on every teaching slide
  (`concept/flow/compare/timeline/data/code/trap`); `—` on cover/recap/sources.
  This is the `concept` string the quiz will carry into the recap.
- Anti-sameness, checked here, not later: no variant 3× in a row; ≥5 types in
  a 10-slide deck; ≥1 `statement`/full-bleed; ≥1 asymmetric split.
  Full audit: `art-direction.md` → `qa.md`.

## Approval script

End the storyboard with exactly one question, in the user's language:

> **"Build this, or adjust?"**

- "Build" / "go" → Phase 3.
- Adjustments → edit the storyboard, re-show the changed rows + direction,
  ask again. Don't rebuild the whole table for a one-row change.
- "Just build it" (said at any point) → skip the wait, note it, build.
  This never skips research (`accuracy.md`) or QA (`qa.md`).

## Filled example — LLM deck (10 rows, technical)

```
Deck title: How LLMs Actually Work
Audience: Senior backend engineer, knows Python, no ML background
Promise: Explain tokens, attention, and sampling — and why confident ≠ correct
Design direction:
  Mood: precise workshop, dark bench, one bright tool
  Palette: studio-lime · Type: space-inter · Rhythm: technical
  Motif: grid · Motion: crisp · Cover: split
  Why: A working engineer at a terminal; the deck should feel like good
       tooling — dark, sharp, fast — with lime reserved for the signal.
Language / direction: English LTR
Length: 10 slides (standard)
Sources planned: Vaswani et al. 2017; Anthropic transformer circuits; Karpathy NN lectures

#  | Type      | Headline                                      | Variant      | Visual   | Quiz concept
---|-----------|---------------------------------------------|--------------|----------|-------------
1  | cover     | How LLMs actually work                      | split        | diagram  | —
2  | statement | It's prediction, all the way down             | full-bleed   | type     | —
3  | concept   | Words become tokens before anything happens   | split-right  | flow     | tokenization
4  | concept   | Attention lets every word look at every word  | split-left   | diagram  | attention
5  | flow      | One forward pass, billions of tiny multiplications | horizontal | flow  | forward pass
6  | data      | Bigger models memorize patterns, not facts    | bar          | chart    | scale vs memorization
7  | code      | Sampling picks the next word from probabilities | annotated  | code     | sampling
8  | trap      | Fluent doesn't mean true                      | myth-fact    | compare  | fluency ≠ truth
9  | recap     | Three things to keep                          | cards        | layers   | —
10 | sources   | Read further                                  | list         | none     | —
```

Note the deliberate alternation: split-right → split-left, full-bleed early,
six visual types, a trap before the recap. That shape is the anti-sameness
rule (`art-direction.md`) applied at storyboard time, when fixing it is free.
