# accuracy.md — sources, citations, uncertainty, high-stakes rules

Load at Phase 1, revisit at Phases 3–4. Neighbours: `intake.md` (source
material given?), `pedagogy.md` (claims become slides/quizzes),
`voice.md` (specifics must be real), `slide-types.md` (`sources` fields),
`qa.md` (no fabricated claims = release blocker).

## Source hierarchy (3–5 sources, standard deck)

1. **Primary**: the paper itself, official docs, the codebase, the dataset,
   a standards body, the company's own engineering post with data.
2. **Authoritative secondary**: textbooks, institutional explainers
   (university, NIH/NASA/WHO-style), reputable journalism citing primaries.
3. **Community**: Stack Overflow, blog posts, talks — only for practice/
   folklore topics, labelled as such. Never the sole source for a factual claim.

Quantity by depth: quick 5–7 slides → 2–3 sources; standard → 3–5;
deep 13–20 → 5–8 (split across `sources` slides if >8, `slide-types.md`).

## Record everything

For each source keep: title, author/org, URL, **access date**. These become
`meta.sources` (global) and per-slide `sources` where a claim needs one.
Citation format in the deck: short human-readable strings on `sources`
slides (≤120 chars each), URLs on slide level:

```js
sources: ["Vaswani et al. 2017 — Attention Is All You Need (arXiv:1706.03762), accessed 2026-12-07"]
```

Access dates are part of the citation, not optional metadata. If the user
supplied the material (repo, paper, doc), cite/describe *that* as the source.

## Never invent

- APIs, commands, flags, file paths — **code decks: read the actual code
  first** (`intake.md`: files given → read before asking). Quote real paths.
- Statistics, study results, effect sizes, poll numbers.
- Quotes and attributions. A `quote` visual needs a real, attributable text.
- Dates, version numbers, parameter counts. If unsourced, it doesn't go in.

Numbers you compute (chart values from a table, a worked example): show the
derivation in the caption or keep the raw table as a source. Verify math by
running it (script/calculator) — never mental arithmetic on a slide.

## Label uncertainty (in your notes, reflected on slides where it matters)

| Label | Meaning | On the slide |
|---|---|---|
| Consensus | settled, multiply sourced | state plainly |
| Debate | experts disagree | "Researchers debate…" + both positions, one line each |
| Simplification | model/analogy, deliberately lossy | "This is a model, not the whole truth." |
| Speculation | plausible, unproven | say so; never in a quiz as a settled correct answer |

Quiz correct answers must be consensus hardness. Debate belongs in `body`,
never smuggled into `options[].correct` or a chart without a note.

## Charts & data integrity

- Axis starts at zero unless non-zero is justified **and** the caption says so.
- Label axes, units (`unit`), and source on the visual (`source` field).
- Don't chart 3 points as a trend; don't pick endpoints to fake a slope.

## High-stakes disclaimer (medical / legal / financial / safety)

Add on the `sources` or `recap` slide (and avoid prescriptive advice
throughout — explain, don't instruct decisions):

EN:
> "Educational overview only — not medical, legal, or financial advice.
> Consult a qualified professional for decisions about your own case."

AR:
> «هذه نظرة تعليمية عامة فقط — ليست نصيحة طبية أو قانونية أو مالية.
> استشر مختصًا مؤهلًا قبل أي قرار يخص حالتك.»

Mirror the disclaimer to the deck's language/register (`rtl-i18n.md` at
minimum: Arabic decks get the Arabic line above, not a translation of the EN).

## Pre-delivery fact pass (`qa.md`)

Every number traced to a recorded source; every quote attributed; every code
identifier found in the real code; quiz answers re-derived independently.
A claim you cannot trace gets cut or labelled — never kept because it sounds right.
