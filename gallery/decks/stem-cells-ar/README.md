# الخلايا الجذعية — Stem Cells (Arabic golden deck)

This folder is the Arabic golden deck for ishrahly (Task 4.2): a complete
10-slide lesson in Arabic, right to left, built on the full template engine
(`index.html`, `css/`, `js/`, `assets/`). Its only deck-specific files are
`content/deck.js` (the lesson) and this README. It began as the 5-slide RTL
test sample from Phase 2 and has grown into the shipped golden deck; it is
listed on the gallery page (`../../index.html`).

**Status note:** the deck is complete and passes the project validator, but
native-speaker review by the owner is still pending at the M4 checkpoint.
Treat the Arabic as carefully written classroom MSA awaiting that review,
not as final signed-off copy.

## Open it

Open `index.html` in a browser (double-click, or File → Open). No server,
build step, or internet connection is required; fonts fall back to system
fonts offline. Use the arrow buttons, keyboard (`←` advances in this RTL
deck, `→` goes back), or touch swipes. Press `?` for shortcuts, `O` for the
overview, `F` for fullscreen, `Esc` to close an overlay.

## What's in the deck

| # | Slide | Type | Quiz concept |
|---|-------|------|--------------|
| 1 | كيف تعمل الخلايا الجذعية؟ | cover | — |
| 2 | خلية قادرة على أن تجدد نفسها… وأن تتحول إلى غيرها | statement | التجدد والتحول |
| 3 | الخلايا الجذعية خلايا غير متخصصة | concept | التجدد الذاتي |
| 4 | قدرتها تحدد نوعها | compare | مدى القدرة |
| 5 | البيئة المحيطة هي من يقرر | flow | إشارات البيئة |
| 6 | دمك يتجدد كل يوم من خلايا جذعية | concept | الخلايا الجذعية الدموية |
| 7 | عقود من الاكتشافات غيرت الفكرة | timeline | إعادة البرمجة |
| 8 | ليست علاجًا سحريًا لكل الأمراض | trap | حدود العلاج |
| 9 | ثلاثة أشياء تستحق التذكر | recap | — |
| 10 | من أين جاءت هذه المعلومات؟ | sources | — |

7 quizzes, one after each teaching slide. Design direction: `editorial`
theme with `moss-clay` palette, `ibm-plex-arabic` type pair, `editorial`
rhythm, `brush` motif, `calm` motion, and a `big-type` cover. Language is
Arabic (`ar`, `rtl`, Western numerals) in a classroom register.

Sources (see `meta.sources` and the sources slide in `content/deck.js`):
NCBI Bookshelf Stem Cell Primer (NBK223709), MedlinePlus “Stem Cells”, and
Takahashi & Yamanaka (2006), *Cell* (doi:10.1016/j.cell.2006.07.024). This
deck is educational material, not medical advice.

## Edit this deck

Edit only `content/deck.js` — text, quizzes, sources, and the `meta` design
fields — then reload the page. To create a different deck, copy the whole
folder and replace `content/deck.js`. See the template README in the skill
(`skills/ishrahly/assets/template/README.md`) for the full schema cheat
sheet, print instructions, and single-file export.
