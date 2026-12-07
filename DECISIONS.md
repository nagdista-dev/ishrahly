# ishrahly — Decision Log

Every gap the spec does not cover is decided here, with the reason. Decisions that reopen a locked choice require the product owner's approval.

| Date | Decision | Why |
|---|---|---|
| 2026-12-07 | Phase 0 scaffolding creates the full directory tree and `.gitkeep` placeholders only; real files are created by the task that owns them. | Avoids empty CSS/JS files that could be mistaken for implemented work; the structure still exists and is tracked by git. |
| 2026-12-07 | Motif decorations (`rules`, `orbit`, `grid`, `brush`, `blocks`, `none`) live in `layouts.css`, not a new `motif.css`. | The file map fixes the CSS file set; motifs are visual layout decoration and belong with the other visual rules. |
| 2026-12-07 | The chart source line is a sibling of `.chart`, not a child. | The SVG must take the remaining height without the caption pushing it out of the slide; the caption is separate text. |
| 2026-12-07 | `.stage` is a single-cell CSS grid that stacks the track and overlays. | Removes stray whitespace line boxes that added 16px to the stage scroll height, and gives overlays one stacking cell. |
| 2026-12-07 | Fonts stay Google Fonts links plus fallback stacks for now; subset bundling is deferred to the golden-deck phase. | Locked decision 12 allows the fallback path; the environment has 142 Arabic fonts installed, so RTL fallback is strong. Bundling needs measured subsets first. |
| 2026-12-07 | Quiz sheet-internal styles (`.quiz-sheet__*`, `.quiz-option`) live in `css/deck.css`; `quiz.js` injects no `<style>`. | The engine agent initially injected a one-time style element; the Team Lead moved the rules into `deck.css` (their proper home per the file map) during M2 review. |
| 2026-12-07 | Closed `.quiz-sheet` gets `visibility: hidden` (visible + transition-delayed when open). | The closed sheet is translated 105% off-slide but its buttons stayed in tab order while invisible — an accessibility defect found in browser QA. |
| 2026-12-07 | `visual.type: "trap"` with `{myth, fact, mythLabel?, factLabel?}` is a supported schema extension for `trap` slides. | `SPEC.md` §10.9 requires a myth/fact layout but the frozen `Visual` union has no trap shape; `compare` alone loses the variant-specific labels. Validator whitelist and `slide-types.md` document it. |
| 2026-12-07 | Gallery decks are full copies of `assets/template/`; engine files are re-synced from the template before M6 publish (Task 6.1). | GitHub Pages needs standalone decks; the template folder remains the single source of truth. |
