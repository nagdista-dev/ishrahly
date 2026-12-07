# intake.md — Phase 0: ask only what changes the deck

Load at Phase 0. Neighbours: `pedagogy.md` (what the answers imply for the arc),
`storyboard.md` (where the answers land), `accuracy.md` (source material),
`rtl-i18n.md` (language/register inference).

## The rule

If the answer would not change the deck, do not ask. Decide, state the
assumption, move. If it would change the deck, ask — **one batch, max 5
questions**, in the user's language and register, with concrete options.

Never ask what the request already answers. Never ask more than 5.

## The 5 questions

Ask in this order, only if missing or ambiguous:

| # | Question | Ask when | Default if skipped |
|---|---|---|---|
| 1 | What should the deck explain? | Topic missing | — must ask |
| 2 | Who is it for, and what should they already know? | Audience/prior knowledge unclear | Curious adult, no specialist knowledge |
| 3 | Which language should the deck be in? | Request ambiguous/mixed | Language of the request |
| 4 | Quick 5–7, standard 8–12, or deep 13–20 slides? | Length unspecified & topic broad | Standard 8–12 |
| 5 | Check understanding after each teaching slide, or no quiz? | Quiz preference unspecified | After each teaching slide (`inline`) |

Optional (infer, offer, or note — do not burn one of the 5 unless it matters):
design direction (auto vs named palette/type/mood), brand colours/fonts/logo,
source material (files/links/repo/paper), output path, register
(formal / conversational / dialect).

## Inference rules

- Writes in Arabic → Arabic deck, RTL, Arabic-first type pair
  (`ibm-plex-arabic` / `noto-kufi-inter`); see `rtl-i18n.md`.
- Names a language → use it, even if the request sentence is in another language.
- Names an audience → map to depth + vocabulary: "senior backend engineer who
  knows Python not ML" = technical arc, assume SQL/Python, teach the new concept cold.
- Names a slide count → use it (clamp 5–20); warn once if content can't support
  it without padding. Explicit count beats depth label.
- Provides files/repo/paper/link → **read them before asking anything**;
  half the audience/depth questions usually answer themselves.
- One clear sentence with topic + audience → skip intake, go to storyboard.
- High-stakes topic (medical/legal/financial/safety) → note context; the
  disclaimer itself comes from `accuracy.md` — ask only if context changes advice.

## Formatting

One message. Numbered, short, options spelled out. Partial answer? Defaults
fill the rest — state them in one line ("Assuming standard length, quiz on —
say the word if you want different.").

## Bypass

Triggers: "just build it", "no questions", "surprise me", complete brief,
or a complete-enough one-liner.

→ Use defaults, state assumptions in **one line**, proceed to storyboard
(or straight to build if the user said so). Skipping intake never skips
research, the Design Direction, validation, or honesty about QA.

## Worked examples

### 1. Complete brief (EN) → ask nothing, go to storyboard

> "Explain how transformer attention works to a senior backend engineer who
> knows Python but not ML. 10 slides, quiz after each teaching slide."

Inferred: topic ✓, audience = senior eng, Python yes / ML no, language EN,
length 10 (standard), quiz inline. One-line assumption note, then storyboard.

### 2. Arabic brief → ask nothing (or at most register)

> «اشرحلي كيف تعمل الخلايا الجذعية لطالب ثانوي، بالعربي، ٨ سلايدات، مع كويز بعد كل سلايد.»

Inferred: Arabic RTL deck, secondary-school audience (MSA, plain register —
see `rtl-i18n.md`), 8 slides, quiz on. Subject = biology → arc + direction
in `pedagogy.md` / `art-direction.md`.

### 3. Ambiguous → ask, do not assume

> "Explain Docker."

Everything that changes the deck is missing: audience (beginner? senior?),
depth (concept vs commands), language is EN but audience could be anyone,
length, quiz. Ask the batch (topic is given, so questions 2–5):

> Quick check so I pitch it right:
> 1. Who's it for — beginner, working dev, or senior? What do they already know?
> 2. Quick (5–7), standard (8–12), or deep (13–20)?
> 3. Quiz after each teaching slide, or none?
> 4. Any Docker experience you want to build on — or start from zero?

Building a beginner deck for a senior (or vice versa) is the failure this prevents.
