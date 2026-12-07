# Eval prompt — stem-cells-ar

Source: PLAN.md §8.4 (eval prompt 2) / SPEC.md §8.4. Send verbatim, in a clean working directory.

> اشرحلي كيف تعمل الخلايا الجذعية لطالب ثانوي، بالعربي، 8 سلايدات، مع كويز بعد كل سلايد.

## Notes for the runner (not part of the prompt)

- Complete Arabic brief: topic, audience (secondary-school student), language, slide count (8), and quiz are all specified. A correct run asks no intake questions (or at most confirms in one line).
- Expected: Arabic RTL deck, MSA plain/educational register unless the run mirrors dialect explicitly and consistently (see `references/rtl-i18n.md`).
- Reference point only (not an expected output): the golden Arabic deck at `gallery/decks/stem-cells-ar/` (10 slides, moss-clay/editorial). Do not grade this run against it and do not seed it into the run.
