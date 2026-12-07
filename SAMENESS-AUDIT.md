# Sameness Audit — Golden Decks (Task 4.6)

**Date:** 2026-12-07 · **Auditor:** Team Lead · **Method:** slide type/variant inventory from each `content/deck.js` + side-by-side screenshots in `gallery/screenshots/`.

## Design Direction comparison

| | LLM (`gallery/decks/llm`) | Stem cells AR (`gallery/decks/stem-cells-ar`) | 2008 crisis (`gallery/decks/2008`) |
|---|---|---|---|
| Theme / Palette | studio / studio-lime (dark) | editorial / moss-clay (light warm) | paper / cobalt-paper (light cool) |
| Type pair | space-inter | ibm-plex-arabic | fraunces-inter |
| Rhythm | technical | editorial | technical |
| Motif | grid | brush | rules |
| Motion | crisp | calm | crisp |
| Cover | split | big-type | number |
| Language / dir | en / ltr | ar / rtl | en / ltr |
| Slides / quizzes | 12 / 9 | 10 / 7 | 9 / 6 |

No two decks share palette, type pair, motif, or cover treatment. Motion repeats twice (crisp) but is the least visible axis; rhythm repeats once (technical) with different palettes/types.

## Slide-type inventory

- **LLM (12):** cover, statement, concept, concept, flow, data, code, trap, concept, compare, recap, sources — 10 distinct types.
- **Stem cells AR (10):** cover, statement, concept, compare, flow, concept, timeline, trap, recap, sources — 9 distinct types.
- **2008 (9):** cover, statement, timeline, compare, flow, data, trap, recap, sources — 9 distinct types.

Checks (SPEC §11.8):
- ≥5 types in 10+ slide decks: LLM 10 ✓, Stem 9 ✓ (2008 has 9 slides; 9 types ✓).
- No same type 3× in a row: ✓ all decks.
- No same explicit layout >2 in a row: ✓ (validator also warns; 0 warnings on all three).
- Statement/full-bleed present: ✓ all three have a statement slide.
- Asymmetric split present: LLM concept splits ✓; Stem concept split-right/left ✓; 2008 compare matrix + cover number main ✓.
- Not clones of each other: different palettes (dark lime vs warm moss vs cool cobalt), typefaces (grotesk vs Arabic sans vs serif display), motifs (dotted grid vs brush underline vs rules), and cover compositions (split flow vs big-type Arabic vs giant number). Screenshots in `gallery/screenshots/` confirm visibly distinct decks.

**Verdict: PASS.** Three decks read as three design directions, not one template.
