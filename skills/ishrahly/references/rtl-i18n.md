# rtl-i18n.md — language detection, Arabic typography, bidi, numerals

Load at Phases 3–4 for any non-English deck, always for Arabic.
Neighbours: `intake.md` (language/register inferred there), `art-direction.md`
(Arabic type pairs), `design-system.md` (tokens), `voice.md` (write natively),
`qa.md` (RTL checks), `troubleshooting.md` (shaping fixes).

## Detection

- Language of the request → deck language, unless user names another.
- Ambiguous/mixed request → ask (one of the ≤5, `intake.md`); don't guess.
- Set `meta.language` (BCP-47: `ar`, `ar-EG`, `en`, `fr`…) and
  `meta.direction` (`ltr`/`rtl`). Renderer sets `<html lang dir>`. Arabic,
  Hebrew, Persian, Urdu → `rtl`; everything else default `ltr`.
- For other scripts (CJK, Devanagari, Cyrillic, Greek): no bundled font —
  system-ui fallback, verify glyph coverage in QA, don't fake a type pair.

## Arabic typography (first-class, non-negotiable)

- Type pairs: `ibm-plex-arabic` (IBM Plex Sans Arabic display+body) or
  `noto-kufi-inter` (Noto Kufi Arabic display). Latin fallback in the stack
  after Arabic: `"Inter", "IBM Plex Sans Arabic", system-ui, sans-serif`.
- **Line-height 1.6–1.8** for Arabic body (engine sets ~1.7). Headlines may
  sit tighter but never clip diacritics — check tall glyphs at QA.
- **Letter-spacing: 0.** Arabic letters connect; tracking breaks shaping.
  Never apply `letter-spacing` utilities to Arabic text.
- **No faux bold, no faux italic.** Use a real weight if the font has one;
  otherwise regular weight + size/colour hierarchy.
- Write natively (`voice.md`): compose in Arabic, never translate English
  phrasing word-for-word. English word order in Arabic sentences is the tell.

## Bidi isolation

Mixed-direction content is where RTL decks break. Rules:

- Code blocks, math, and formulas: always `dir="ltr"` (engine does this).
- Latin terms inside Arabic sentences (names, acronyms, file names):
  wrap in `<bdi>` or `<span dir="ltr">` so punctuation(order) stays sane.
  Example: «يستخدم <bdi>Docker</bdi> حاويات» — without isolation the
  trailing punctuation/code can jump sides.
- Numbers inside Arabic text: check comma/decimal placement visually;
  bidi isolation applies to standalone Latin-number runs too.
- Flow/timeline visuals reverse in RTL (`visual.direction: "rtl"` or deck
  direction); code and math never reverse. Arrows mirror.

## Numerals — `meta.numerals`

- Default `"western"` (0–9) everywhere, including Arabic decks.
- `"eastern"` switches to Eastern Arabic digits (٠١٢٣…, `ar-EG-u-nu-arab`)
  via `formatNumber`. Set it only when the audience expects it (and the user
  or locale implies it) — mixing digit sets inside one deck for no reason
  reads as a bug. Quiz scores/counters follow the same setting.

## Mirroring checklist (verify in `qa.md`)

- [ ] `<html dir="rtl" lang="ar">`; progress bar fills from the right.
- [ ] Track moves positive X in RTL; prev/next buttons+arrows swap sides.
- [ ] Text aligned start (right); lists, eyebrows, footers mirror.
- [ ] Flow/timeline diagrams run right→left with mirrored arrows.
      (`visual.direction` sets the element's `dir` attribute, but computed
      direction may stay `rtl` in an RTL deck — verify visually in QA,
      don't trust the attribute.)
- [ ] Code/Latin/math runs LTR-isolated (above); quiz sheet mirrors.
- [ ] No clipped diacritics, no broken letter shaping, no wrapped Latin runs.

## Register — write like the audience talks (written)

- **Default for education: clear MSA** (Modern Standard Arabic), plain and
  warm — understood everywhere, right for classrooms and decks to share.
- **Mirror dialect when the user uses dialect** in their request (e.g.
  Egyptian «اشرحلي» with dialect markers through the brief): match their
  register, consistently. Don't mix dialect sentences into an MSA deck.
- Formal decks (executive/policy, Arabic): formal MSA, full terms, no slang.
- Mixed EN/AR terms: keep established technical terms in Latin script
  (Docker, API, transformer) bidi-isolated, gloss once in Arabic at first use;
  don't transliterate terms the audience already uses in Latin script,
  and don't translate terms that have no settled Arabic equivalent.

## Conversation mirror

Intake/storyboard/delivery in the user's language and register (`intake.md`,
`SKILL.md` Phase 5). The deck language and the chat language should match
unless the user explicitly asks otherwise.
