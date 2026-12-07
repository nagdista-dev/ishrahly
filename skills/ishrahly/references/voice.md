# voice.md — write like a good teacher, not like a model

Load at Phases 3–4 while writing every headline, body, and quiz.
Neighbours: `pedagogy.md` (quiz explanations teach here too),
`accuracy.md` (specifics must be sourced), `rtl-i18n.md` (Arabic register),
`slide-types.md` (word budgets = forced concision), `qa.md` (slop check).

## The voice

A teacher who knows the topic and respects the learner's time: concrete,
specific, plain where plain works, technical where the audience is technical.
Every sentence earns its place on a slide that cannot scroll.

## Banned tells (slop detector — search before delivery)

- Filler openers/closers: "in today's fast-paced world", "in a rapidly
  evolving landscape", "when it comes to", "it's important to note that".
- Empty verbs/adjectives: **unlock, delve, leverage (as filler), harness,
  dive deep, comprehensive guide, ultimate guide, seamless, robust solutions**.
- The reveal structure: **"it's not X, it's Y"** (and cousins: "not just X,
  but Y" as a tic). Say what it is.
- Trailing comma-clause padding that adds rhythm but no fact.
- Emoji bullets / emoji as decoration in slide text. (Engine icons only.)
- Generic gradient backgrounds standing in for design — `design-system.md`.
- Vague superlatives: "game-changing", "revolutionary", "cutting-edge" —
  replace with the number, name, or date that would justify them.

If a banned phrase is in a *source quote* you are faithfully quoting, it may
stay inside the quote visual — never in your own narration. See `accuracy.md`.

## Specificity is the style

Prefer the checkable detail over the smooth claim:

- Numbers with units and dates: "280B parameters (GPT-3, 2020)", not "huge models".
- Names: people, papers, files, commands — "Vaswani et al., 2017", `docker compose up`.
- One concrete example beats three abstract sentences.
- Verbs that show mechanism: predicts, caches, retries, drops — not "enables".

## Before / after (EN)

**Before:** "Unlock the power of attention mechanisms in today's fast-paced
world of AI — it's not just a technique, it's a revolution."

**After:** "Attention lets each word look at every other word and weigh it.
That's the whole trick behind transformers."

**Before (quiz explanation):** "This is incorrect because that option does
not accurately reflect the comprehensive capabilities of the model."

**After:** "The model never looks anything up. Each word is predicted from
the ones before it — which is why it can sound sure and still be wrong."

## Before / after (AR — MSA default, `rtl-i18n.md`)

قبل: «في عالمنا سريع الإيقاع اليوم، دعنا نتعمّق ونكتشف أسرار الخلايا
الجذعية المذهلة — فهي ليست مجرد خلايا، بل هي مفتاح المستقبل.»

بعد: «الخلايا الجذعية تستطيع أن تتحوّل إلى أنواع مختلفة من الخلايا.
لهذا يدرسها الباحثون لعلاج تلف الأنسجة — مثل إصابات الحبل الشوكي.»

Notes: بعد names the mechanism and a concrete use; قبل stacks three tells
(«سريع الإيقاع»، «نتعمّق»، «ليست مجرد… بل») and says nothing checkable.

## Headlines & body, applied

- Headline = claim with a subject and verb (`pedagogy.md` one-idea rule).
- Body ≤60w: one mechanism sentence, one concrete detail, one honest limit
  ("This is a model, not the whole truth") — in that order when space allows.
- Quiz explanations: teach why the misconception tempts and why it fails.

## Final pass (in `qa.md`)

Grep your `content/deck.js` for: unlock, delve, seamless, leverage,
comprehensive, "fast-paced", "it's not", "isn't just", emoji.
Zero hits in your own text → voice passes. One hit in a quoted source → keep,
attributed.
