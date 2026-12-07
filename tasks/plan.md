# ishrahly — Implementation Task Plan

> **For the executing agent:** Read `EXECUTOR.md`, then `SPEC.md`, then this file. Work top to bottom. Do not skip a checkpoint. Do not start a phase before the previous phase's acceptance criteria pass. Use the checkboxes to track progress.

**Goal:** Build a portable Agent Skill that generates beautiful, interactive, no-scroll lesson decks with per-deck art direction, quizzes, RTL support, and a zero-dependency engine.

**Architecture:** A bundled HTML/CSS/JS engine with a content schema, a curated art-direction library, and a skill layer that directs intake, research, storyboard, build, and QA.

**Tech stack:** Vanilla HTML, CSS, JavaScript (classic scripts), Node 18+ for validation/bundling only. No runtime dependencies.

**Source of truth:** `SPEC.md`. If this plan and the spec disagree, the spec wins; update this plan or ask the user.

---

## Global constraints

- **No vertical scroll in the deck.** `html, body { overflow: hidden; }`; every slide fits its viewport.
- **No fixed template look.** Every deck gets a Design Direction: palette + type pair + rhythm + motif + motion + cover.
- **One idea per slide.** Respect the per-type limits in `SPEC.md` §10 and the budgets in `PLAN.md` §4.
- **Quiz after every teaching slide.** First attempt counts; retries allowed.
- **No fabricated tests or sources.** Report exactly what was run.
- **No external scripts, tracking, or remote images** in the deck.
- **Works from `file://`.** Classic scripts only; no `fetch`, no ES modules.
- **Accessibility:** WCAG 2.2 AA, keyboard, reduced motion.
- **RTL is first-class.** Logical properties; Arabic typography; bidi isolation.
- **v1 scope is locked.** New ideas go to `BACKLOG.md`.

---

## Repo layout

```
ishrahly/                          # repo root
├── README.md                      # skills.sh README
├── LICENSE
├── package.json                   # dev scripts only
├── .gitignore
├── PLAN.md
├── SPEC.md
├── EXECUTOR.md
├── BACKLOG.md
├── DECISIONS.md
├── tasks/plan.md
├── gallery/                       # GitHub Pages, built in M4
│   ├── index.html
│   ├── hero.gif
│   ├── screenshots/
│   └── decks/{llm,stem-cells-ar,2008}/
├── evals/
└── skills/
    └── ishrahly/                  # the installed skill
        ├── SKILL.md
        ├── references/
        │   ├── intake.md
        │   ├── pedagogy.md
        │   ├── storyboard.md
        │   ├── slide-types.md
        │   ├── design-system.md
        │   ├── art-direction.md
        │   ├── motion.md
        │   ├── rtl-i18n.md
        │   ├── voice.md
        │   ├── accuracy.md
        │   ├── qa.md
        │   └── troubleshooting.md
        ├── assets/template/
        │   ├── index.html
        │   ├── README.md
        │   ├── content/deck.js
        │   ├── css/{tokens,palettes,type,base,deck,layouts,themes,animations,rtl,print}.css
        │   ├── js/{themes,icons,utils,render,quiz,animations,deck}.js
        │   └── assets/{diagrams,fonts}/
        ├── scripts/{validate,bundle,audit,contrast}.mjs
        └── tests/{utils,validate,design}.test.mjs + type-test.html, layouts-test.html, icons-test.html
```

**Path convention.** Phases 1–3 operate on the skill at `skills/ishrahly/`. Paths in those phases are written relative to that folder (for example `assets/template/css/tokens.css`). Phase 4 gallery paths and `evals/` are repo-relative. Run commands from the repo root; `npm run validate -- <deck>` and `npm test` already point into the skill folder.

---

## Phase 0 — Setup

### Task 0.1: Repository skeleton

**Files:**
- Create: all directories and empty placeholder files from the file map.
- Create: `.gitignore` (ignore `node_modules/`, `dist/`, `.DS_Store`).
- Create: `package.json`.

**Steps:**

- [ ] Create the directory tree.
- [ ] `git init` if the folder is not already a repository; make the first commit after the skeleton exists.
- [ ] Create `package.json`:

```json
{
  "name": "ishrahly",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "description": "Turn any topic into an interactive lesson deck.",
  "scripts": {
    "test": "node --test skills/ishrahly/tests/*.test.mjs",
    "validate": "node skills/ishrahly/scripts/validate.mjs",
    "bundle": "node skills/ishrahly/scripts/bundle.mjs",
    "contrast": "node skills/ishrahly/scripts/contrast.mjs"
  },
  "engines": { "node": ">=18" }
}
```

- [ ] Create `LICENSE` with the MIT text and the copyright holder `nagdista-dev` (placeholder until M6).
- [ ] Create `BACKLOG.md` with the v1 non-goals from `PLAN.md` §2.
- [ ] Create `DECISIONS.md` with a header and an empty decision log table (`Date | Decision | Why`).

**Acceptance:** `node --version` works; `npm test` runs (no tests yet, exit 0 or "no tests").
**Verification:** `find . -maxdepth 2 -type d | sort`.

---

## Phase 1 — Foundations (M1)

### Task 1.1: Design tokens

**Files:**
- Create: `assets/template/css/tokens.css`.

**Steps:**

- [ ] Write the token block from `SPEC.md` §12 exactly.
- [ ] Include color defaults, type scale, spacing, radii, motion, and layout tokens.
- [ ] Add `--slide-pad: 64px;`, `--grid-gap: 24px;`, `--rule-weight: 1px;`, and `--cover-scale: 1;` defaults.

**Acceptance:** File parses; all tokens referenced by later CSS exist.
**Verification:** Open a blank HTML that links the file; inspect `getComputedStyle(document.documentElement).getPropertyValue('--text-4xl')`.

---

### Task 1.2: Palettes

**Files:**
- Create: `assets/template/css/palettes.css`.
- Create: `scripts/contrast.mjs` (dev-only, no dependencies).

**Steps:**

- [ ] Write all eight palettes. Use these values (adjust only if contrast fails):

```css
[data-palette="paper-ink"] {
  --bg: #F7F3EC; --surface: #FFFDF8; --text: #1A1815; --muted: #5F584E;
  --border: #D9D1C3; --accent: #A8431F; --accent-2: #4F6038;
  --success: #2F6B3E; --danger: #A62F22;
  --chart-1: #A8431F; --chart-2: #4F6038; --chart-3: #2E5E8C;
  --chart-4: #B8862B; --chart-5: #6B4F7A; --grain: 0.04;
}
[data-palette="studio-lime"] {
  --bg: #111214; --surface: #1A1C20; --text: #F2EFE9; --muted: #A7ABB4;
  --border: #2E323A; --accent: #C6F24E; --accent-2: #F2EFE9;
  --success: #7ED9A0; --danger: #FF7A6E;
  --chart-1: #C6F24E; --chart-2: #F2EFE9; --chart-3: #A7ABB4;
  --chart-4: #6FA8FF; --chart-5: #F2B544; --grain: 0.03;
}
[data-palette="cobalt-paper"] {
  --bg: #FCFCFA; --surface: #FFFFFF; --text: #1B1B1B; --muted: #5C5C5C;
  --border: #DCDCDC; --accent: #1A44B8; --accent-2: #C42E24;
  --success: #2E6B43; --danger: #B3261E;
  --chart-1: #1A44B8; --chart-2: #C42E24; --chart-3: #1B1B1B;
  --chart-4: #7A7A7A; --chart-5: #B8862B; --grain: 0.02;
}
[data-palette="night-amber"] {
  --bg: #0B1220; --surface: #121C2E; --text: #E8DCC8; --muted: #A3AFC0;
  --border: #1E2A3D; --accent: #F2B544; --accent-2: #E8DCC8;
  --success: #6FCF97; --danger: #FF7A7A;
  --chart-1: #F2B544; --chart-2: #E8DCC8; --chart-3: #A3AFC0;
  --chart-4: #6FA8FF; --chart-5: #C6F24E; --grain: 0.05;
}
[data-palette="moss-clay"] {
  --bg: #F4F1EA; --surface: #FBF9F4; --text: #1E241C; --muted: #5C6657;
  --border: #D5D0C3; --accent: #356046; --accent-2: #A85A3A;
  --success: #356046; --danger: #A63D2F;
  --chart-1: #356046; --chart-2: #A85A3A; --chart-3: #A8861F;
  --chart-4: #4F6F8C; --chart-5: #6B4F7A; --grain: 0.04;
}
[data-palette="plum-sand"] {
  --bg: #F6F1EA; --surface: #FFFDF9; --text: #241C24; --muted: #665766;
  --border: #DCCFD9; --accent: #5E2450; --accent-2: #9A7A1F;
  --success: #2F6B3E; --danger: #A62F22;
  --chart-1: #5E2450; --chart-2: #9A7A1F; --chart-3: #2F6B3E;
  --chart-4: #2E5E8C; --chart-5: #A85A3A; --grain: 0.04;
}
[data-palette="ocean-mist"] {
  --bg: #EFF6F6; --surface: #F9FDFD; --text: #0F2430; --muted: #4F6A76;
  --border: #CDE0E3; --accent: #0B6B74; --accent-2: #C44E40;
  --success: #2F6B3E; --danger: #B3261E;
  --chart-1: #0B6B74; --chart-2: #C44E40; --chart-3: #0F2430;
  --chart-4: #6F9AA3; --chart-5: #B8862B; --grain: 0.03;
}
[data-palette="mono-signal"] {
  --bg: #FAFAF7; --surface: #FFFFFF; --text: #111111; --muted: #5C5C5C;
  --border: #D8D8D8; --accent: #C42E24; --accent-2: #111111;
  --success: #2F6B3E; --danger: #B3261E;
  --chart-1: #111111; --chart-2: #C42E24; --chart-3: #7A7A7A;
  --chart-4: #BDBDBD; --chart-5: #B8862B; --grain: 0.02;
}
```

- [ ] Write `scripts/contrast.mjs`: parse the palette CSS, compute WCAG contrast for `text/bg`, `muted/bg`, `accent/bg`, `accent-2/bg`, and print pass/fail. No dependencies.
- [ ] Run it. Adjust any token below AA (4.5:1 for body, 3:1 for large text/UI).

**Acceptance:** All eight palettes define every token; body text ≥ 7:1 where possible, never below 4.5:1; large text/UI ≥ 3:1.
**Verification:** `npm run contrast` prints a table with no failures.

---

### Task 1.3: Type pairs and font loading

**Files:**
- Create: `assets/template/css/type.css`.
- Create: `tests/type-test.html` (dev-only): links `type.css` and the Google Fonts, renders English and Arabic samples for all six pairs.

**Steps:**

- [ ] Define six type pairs:

```css
[data-type="fraunces-inter"] {
  --font-display: "Fraunces", Georgia, serif;
  --font-body: "Inter", "IBM Plex Sans Arabic", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;
}
[data-type="instrument-inter"] {
  --font-display: "Instrument Serif", Georgia, serif;
  --font-body: "Inter", "IBM Plex Sans Arabic", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;
}
[data-type="space-inter"] {
  --font-display: "Space Grotesk", "Inter", system-ui, sans-serif;
  --font-body: "Inter", "IBM Plex Sans Arabic", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;
}
[data-type="dm-serif-dm-sans"] {
  --font-display: "DM Serif Display", Georgia, serif;
  --font-body: "DM Sans", "IBM Plex Sans Arabic", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;
}
[data-type="ibm-plex-arabic"] {
  --font-display: "IBM Plex Sans Arabic", "Noto Sans Arabic", sans-serif;
  --font-body: "IBM Plex Sans Arabic", "Noto Sans Arabic", sans-serif;
  --font-mono: "IBM Plex Mono", ui-monospace, monospace;
}
[data-type="noto-kufi-inter"] {
  --font-display: "Noto Kufi Arabic", "IBM Plex Sans Arabic", sans-serif;
  --font-body: "IBM Plex Sans Arabic", "Inter", sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;
}
```

- [ ] Add Google Fonts links to `tests/type-test.html` for Fraunces, Instrument Serif, Space Grotesk, DM Serif Display, DM Sans, Inter, JetBrains Mono, IBM Plex Sans Arabic, Noto Kufi Arabic, IBM Plex Mono. Use `display=swap`. The same links go into `assets/template/index.html` in Task 2.9.

**Acceptance:** Each pair sets display/body/mono; Arabic pairs use an Arabic-first display; fallback stacks include Arabic.
**Verification:** A `type-test.html` page renders English and Arabic samples for all six pairs; no missing glyph boxes.

---

### Task 1.4: Base CSS

**Files:**
- Create: `assets/template/css/base.css`.

**Steps:**

- [ ] Reset: `*, *::before, *::after { box-sizing: border-box; }`, margins 0, media defaults.
- [ ] `html, body { height: 100%; overflow: hidden; }`
- [ ] Body: `background: var(--bg); color: var(--text); font-family: var(--font-body);`
- [ ] Headings: `font-family: var(--font-display); line-height: var(--leading-tight);`
- [ ] `[dir="rtl"]` body line-height adjustment.
- [ ] Utilities: `.sr-only`, `.stack`, `.cluster`, `.grid-12`, `.span-*`, `.text-muted`, `.accent`.
- [ ] Focus: `:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }`
- [ ] `::selection { background: var(--accent); color: var(--bg); }`
- [ ] Grain overlay utility.

**Acceptance:** No scroll; focus visible; text renders; utilities work.
**Verification:** A blank page with a heading and paragraph; check `document.documentElement.scrollHeight === window.innerHeight`.

---

### Task 1.5: Stage, track, and chrome

**Files:**
- Create: `assets/template/css/deck.css`.

**Steps:**

- [ ] `.deck` fills the viewport, centers the stage, `overflow: hidden`.
- [ ] `.stage` is 16:9: `width: min(100vw, calc(100dvh * 16 / 9)); height: min(100dvh, calc(100vw * 9 / 16));` with a fallback using `vh`.
- [ ] `.deck__track` is a flex row, 100% height, transition on transform.
- [ ] `.slide` is `flex: 0 0 100%`, 100% height, padding `var(--slide-pad)`, `overflow: hidden`, display grid.
- [ ] Chrome: top progress bar, bottom-left prev, bottom-right next, bottom-center counter, top-right buttons.
- [ ] Footer: deck title, source, slide number.
- [ ] Quiz bar: fixed within the slide, collapsed.
- [ ] Overlays: scrim, overview grid, help panel, quiz sheet.
- [ ] Mobile: `@media (max-width: 700px) and (orientation: portrait)` makes the stage full-screen, single-column, compact.

**Acceptance:** Stage fits any viewport; no scroll; chrome visible and positioned; mobile stage full-screen.
**Verification:** Open a 3-slide skeleton; resize to 1280×720, 1920×1080, 390×844; check no scroll.

---

### Task 1.6: Slide layouts

**Files:**
- Create: `assets/template/css/layouts.css`.
- Create: `tests/layouts-test.html` (dev-only): one slide per variant with sample content.

**Steps:**

- [ ] Implement layout classes for every type/variant in `SPEC.md` §10:
  - `cover--big-type`, `cover--split`, `cover--diagram`, `cover--quote`, `cover--number`.
  - `statement--left`, `statement--center`, `statement--full-bleed`.
  - `concept--split-right`, `concept--split-left`, `concept--stacked`, `concept--definition`.
  - `flow--horizontal`, `flow--vertical`, `flow--cycle`.
  - `compare--two-column`, `compare--matrix`, `compare--before-after`.
  - `timeline--horizontal`, `timeline--vertical`, `timeline--milestones`.
  - `data--stat`, `data--bar`, `data--line`, `data--annotated`.
  - `code--full`, `code--split`, `code--annotated`.
  - `trap--before-after`, `trap--myth-fact`, `trap--crossed-out`.
  - `recap--cards`, `recap--list`, `recap--three-up`.
  - `sources--list`, `sources--two-column`.
- [ ] Each layout uses the 12-column grid and `--slide-pad`.
- [ ] Mobile: every layout collapses to a single column; visuals scale; no scroll.
- [ ] No layout may use `overflow: auto` or `overflow: scroll`.

**Acceptance:** All variants render with sample content; no overflow at target viewports; no scroll.
**Verification:** `layouts-test.html` with one slide per variant; screenshots at desktop and mobile.

---

### Task 1.7: Theme presets, theme CSS, and design resolution

**Files:**
- Create: `assets/template/js/themes.js`.
- Create: `assets/template/css/themes.css`.
- Create: `tests/design.test.mjs`.

**Steps:**

- [ ] Write `themes.css` with small, theme-level flavor only (not layout). Keep it under 60 lines:

```css
[data-theme="editorial"] { --radius-md: 2px; --rule-weight: 1px; --cover-scale: 1; }
[data-theme="studio"]    { --radius-md: 0;   --rule-weight: 2px; --cover-scale: 1.06; }
[data-theme="paper"]     { --radius-md: 0;   --rule-weight: 1px; --cover-scale: 0.94; }
[data-theme="night"]     { --radius-md: 10px; --rule-weight: 1px; --cover-scale: 1.02; }
```

- [ ] Use `--cover-scale` only in the cover title size (`font-size: calc(var(--text-6xl) * var(--cover-scale))`), `--rule-weight` only on dividers, `--radius-md` only on cards and sheets. No other theme-specific rules.

- [ ] Define:

```js
window.Ishrahly = window.Ishrahly || {};
window.Ishrahly.THEME_PRESETS = {
  editorial: { palette: "paper-ink", typePair: "fraunces-inter", rhythm: "editorial", motif: "brush", motion: "calm", cover: "big-type" },
  studio:    { palette: "studio-lime", typePair: "space-inter", rhythm: "technical", motif: "grid", motion: "crisp", cover: "split" },
  paper:     { palette: "cobalt-paper", typePair: "fraunces-inter", rhythm: "technical", motif: "rules", motion: "crisp", cover: "number" },
  night:     { palette: "night-amber", typePair: "fraunces-inter", rhythm: "cinematic", motif: "orbit", motion: "calm", cover: "diagram" }
};
window.Ishrahly.ALLOWED = {
  palette: ["paper-ink", "studio-lime", "cobalt-paper", "night-amber", "moss-clay", "plum-sand", "ocean-mist", "mono-signal"],
  typePair: ["fraunces-inter", "instrument-inter", "space-inter", "dm-serif-dm-sans", "ibm-plex-arabic", "noto-kufi-inter"],
  rhythm: ["editorial", "technical", "cinematic", "classroom"],
  motif: ["rules", "orbit", "grid", "brush", "blocks", "none"],
  motion: ["calm", "crisp", "cinematic"],
  cover: ["big-type", "split", "diagram", "quote", "number"]
};
window.Ishrahly.resolveDesign = function (meta) {
  const base = window.Ishrahly.THEME_PRESETS[meta.theme] || window.Ishrahly.THEME_PRESETS.editorial;
  const pick = (key) => {
    const value = meta[key];
    return value && window.Ishrahly.ALLOWED[key].includes(value) ? value : base[key];
  };
  return {
    palette: pick("palette"),
    typePair: pick("typePair"),
    rhythm: pick("rhythm"),
    motif: pick("motif"),
    motion: pick("motion"),
    cover: pick("cover")
  };
};
```

- [ ] `index.html` loads `themes.js` before `render.js`; this is wired in Task 2.9, not here.

- [ ] The resolver must ignore invalid overrides and fall back to the preset.
- [ ] Write a small test in `tests/design.test.mjs` using `node:vm` with a fake `window` to verify overrides and fallbacks.

**Acceptance:** `resolveDesign` returns a full direction for every theme; overrides win; invalid values fall back.
**Verification:** `npm test` passes the design test.

---

### Task 1.8: Motion CSS

**Files:**
- Create: `assets/template/css/animations.css`.

**Steps:**

- [ ] Keyframes: `fade-up`, `fade-in`, `slide-in-right`, `slide-in-left`, `scale-in`, `draw-line`, `grow-bar`.
- [ ] Entrance classes: `.anim-eyebrow`, `.anim-title`, `.anim-body`, `.anim-visual`, `.anim-footer` with delays via `--i`.
- [ ] Motion presets override durations and easing.
- [ ] `@media (prefers-reduced-motion: reduce)`: animations 150ms opacity only; no transforms; no count-up.
- [ ] `will-change` only on the track and active slide.

**Acceptance:** Entrance stagger works; reduced motion removes transforms; no layout shift.
**Verification:** Demo slide; devtools "Emulate prefers-reduced-motion".

---

### Task 1.9: RTL CSS

**Files:**
- Create: `assets/template/css/rtl.css`.

**Steps:**

- [ ] `[dir="rtl"]` adjustments: text-align start, margins/padding logical, arrows swapped.
- [ ] Track transform sign handled by `[data-direction="rtl"]` (see Task 2.8).
- [ ] Progress bar fills from the right.
- [ ] Arabic typography: line-height 1.7, no letter-spacing, no faux bold.
- [ ] Bidi: `.ltr` utility (`direction: ltr; unicode-bidi: isolate;`).
- [ ] Flow arrows mirror when `.flow--rtl`.

**Acceptance:** Arabic demo mirrors correctly; no clipped text.
**Verification:** `dir="rtl"` demo with Arabic content; native review later.

---

### Task 1.10: Print CSS

**Files:**
- Create: `assets/template/css/print.css`.

**Steps:**

- [ ] Hide chrome, quiz, overlays.
- [ ] Show all slides, one per page, landscape.
- [ ] `print-color-adjust: exact`.
- [ ] No animations/transitions.
- [ ] Page size: A4 landscape; test 16:9 too.

**Acceptance:** Print preview shows one slide per page; backgrounds print; no chrome.
**Verification:** Browser print preview → save as PDF; inspect page count.

---

### Checkpoint M1

- [ ] All eight palettes pass contrast.
- [ ] All six type pairs render English and Arabic.
- [ ] All four theme presets resolve to valid, visibly distinct directions.
- [ ] All slide variants render without overflow.
- [ ] No scroll at 1280×720, 1440×900, 1920×1080, 390×844.
- [ ] Reduced motion works.
- [ ] Print preview works.
- [ ] User reviews the token/theme boards and a no-scroll demo slide.

**Do not proceed until the checkpoint passes.**

---

## Phase 2 — Engine (M2)

### Task 2.1: `utils.js`

**Files:**
- Create: `assets/template/js/utils.js`.
- Create: `tests/utils.test.mjs`.

**Steps:**

- [ ] Implement `el`, `escapeHTML`, `clamp`, `debounce`, `prefersReducedMotion`, `formatNumber`, `isRTL`.
- [ ] Attach to `window.Ishrahly.utils`.
- [ ] Write Node tests for `escapeHTML`, `clamp`, `isRTL`, `formatNumber` using `node:vm` with a fake `window`.

**Acceptance:** Tests pass; no DOM dependency for pure functions.
**Verification:** `npm test`.

---

### Task 2.2: `icons.js`

**Files:**
- Create: `assets/template/js/icons.js`.
- Create: `tests/icons-test.html` (dev-only): a gallery of all 20 icons.

**Steps:**

- [ ] Add 20 inline SVG icons: `arrow-left`, `arrow-right`, `check`, `x`, `grid`, `expand`, `help`, `close`, `chevron-down`, `spark`, `book`, `code`, `chart`, `clock`, `layers`, `target`, `lightbulb`, `warning`, `quote`, `link`.
- [ ] Each: 24×24, `stroke="currentColor"`, `fill="none"`, `aria-hidden="true"`.
- [ ] Attach `window.Ishrahly.icons`.

**Acceptance:** All icons render; no external requests.
**Verification:** `icons-test.html` gallery.

---

### Task 2.3: `render.js` — core + cover/statement/concept

**Files:**
- Create: `assets/template/js/render.js`.

**Steps:**

- [ ] `renderDeck(deck, root)`:
  - Validate the deck shape.
  - Set `lang`/`dir` and `data-numerals`.
  - Resolve the design and set `data-*` attributes.
  - Build slides into the track.
  - Return slide elements.
- [ ] `renderSlide(slide, index, deck)`:
  - Dispatch by type.
  - Add `id`, `data-slide-id`, `data-slide-type`, `data-slide-variant`.
  - Add `aria-labelledby`.
  - Add eyebrow, headline, body, visual, footer, quiz bar.
- [ ] `renderVisual(visual)`:
  - Dispatch by type; start with `flow`, `quote`, `stat`, `diagram`.
- [ ] Implement `cover`, `statement`, `concept` variants.
- [ ] `pickVariant(slide, index, rhythm)` fallback: explicit `layout` wins; otherwise use the rhythm preference; otherwise rotate deterministically.

**Acceptance:** A 3-slide demo renders; headings are correct; no console errors.
**Verification:** `index.html` with a 3-slide `content/deck.js`.

---

### Task 2.4: `render.js` — flow/compare/timeline

**Files:**
- Modify: `assets/template/js/render.js`.

**Steps:**

- [ ] Implement `flow` variants: horizontal, vertical, cycle.
- [ ] Implement `compare` variants: two-column, matrix, before-after.
- [ ] Implement `timeline` variants: horizontal, vertical, milestones.
- [ ] Each visual: `role="img"` + `aria-label` when meaningful; decorative parts `aria-hidden`.
- [ ] RTL: reverse flow direction when `visual.direction === "rtl"`.

**Acceptance:** All variants render with sample data; no overflow; RTL reverses.
**Verification:** `layouts-test.html`; screenshots.

---

### Task 2.5: `render.js` — data/code/trap/recap/sources

**Files:**
- Modify: `assets/template/js/render.js`.

**Steps:**

- [ ] Charts: bar and line as inline SVG; labels; values; unit; source; highlight; animate on enter.
- [ ] Code: `<pre><code>` with line spans, line numbers, highlighted lines, caption; no horizontal scroll (wrap or trim).
- [ ] Trap: before-after, myth-fact, crossed-out.
- [ ] Recap: cards, list, three-up.
- [ ] Sources: list, two-column; links with `rel="noopener noreferrer"`.
- [ ] Stats: big number, label, detail.

**Acceptance:** All render; charts animate; code has no scroll; sources links work.
**Verification:** Sample deck with one of each; browser QA.

---

### Task 2.6: `quiz.js`

**Files:**
- Create: `assets/template/js/quiz.js`.

**Steps:**

- [ ] Build the collapsed bar and the sheet.
- [ ] Open/close with focus trap; `Esc` closes; focus returns to the bar.
- [ ] Answer: mark correct/incorrect; show explanation; retry on incorrect; disable on correct.
- [ ] Record first attempt in `state.answers`; update score.
- [ ] Emit `ishrahly:quizanswer`.
- [ ] Keyboard `1–4`; `Tab` cycles; `Enter` selects.
- [ ] `aria-live` feedback; `role="dialog"`, `aria-modal="true"`.

**Acceptance:** Correct, incorrect, retry, score, and recap work; keyboard-only usable.
**Verification:** Sample deck with 3 quizzes; manual keyboard run.

---

### Task 2.7: `animations.js`

**Files:**
- Create: `assets/template/js/animations.js`.

**Steps:**

- [ ] `animateSlideIn(slideEl)`: add `.is-entering`; stagger children; remove after duration.
- [ ] `animateVisual(visualEl)`: SVG draw, bar grow, line draw, count-up (numeric values only; formatted strings stay static).
- [ ] `prefersReducedMotion()`: skip transforms/count-ups.
- [ ] Do not animate offscreen slides.

**Acceptance:** Entrance animations run once per visit; reduced motion disables transforms; no jank.
**Verification:** Demo; devtools performance; reduced motion.

---

### Task 2.8: `deck.js`

**Files:**
- Create: `assets/template/js/deck.js`.

**Steps:**

- [ ] `init()`: read `window.ISHRAHLY_DECK`, render, bind, go to hash or 0.
- [ ] `goTo(index, { direction, updateHash })`: clamp; set `--index`; set `data-direction`; toggle `.is-active`; set `aria-hidden`/`inert`; update chrome; announce; animate.
- [ ] `next()`/`prev()`.
- [ ] `toggleOverview()`, `toggleFullscreen()`, `toggleHelp()`.
- [ ] Keyboard shortcuts from `SPEC.md` §15.1.
- [ ] Touch swipe: 50px threshold; ignore vertical.
- [ ] Hash routing: `#/slide-id`; `hashchange`.
- [ ] Live region announcements.
- [ ] `renderReview()`: on the recap slide, append the missed-concepts review block from `quiz.getScore().answers` (max 4 links), idempotently.
- [ ] Chrome auto-hide in fullscreen after 3s.
- [ ] Track transform: LTR negative, RTL positive.

**Acceptance:** All navigation works; deep links work; no focus leaks; no scroll.
**Verification:** Keyboard-only run; touch emulation; hash test.

---

### Task 2.9: `index.html` shell

**Files:**
- Create: `assets/template/index.html`.

**Steps:**

- [ ] Semantic shell: `<main id="deck">`, `<div class="stage">`, `<div class="deck__track">`.
- [ ] Chrome: progress, counter, prev/next, overview/fullscreen/help buttons.
- [ ] Overlays: overview, help, quiz sheet root.
- [ ] Live region.
- [ ] Font links.
- [ ] CSS links in order: tokens, palettes, type, base, deck, layouts, themes, animations, rtl, print.
- [ ] Scripts in order: content, themes, icons, utils, render, quiz, animations, deck.
- [ ] `<noscript>` message.

**Acceptance:** Loads with no console errors; all assets resolve; no scroll.
**Verification:** Open from `file://`.

---

### Task 2.10: Sample decks (English + Arabic)

**Files:**
- Create: `assets/template/content/deck.js` (5 slides, English).
- Create: `gallery/decks/stem-cells-ar/` as a full copy of the template, with a 5-slide Arabic sample in `content/deck.js`.
- Create: `gallery/decks/stem-cells-ar/README.md` noting it is the RTL test deck and will grow into the golden deck in Task 4.2.

**Steps:**

- [ ] English: cover, statement, concept, flow, recap; 2 quizzes.
- [ ] Arabic: cover, concept, flow, trap, recap; 2 quizzes; RTL.
- [ ] Both validate.
- [ ] Do not ship a second content file inside the template; each deck folder has exactly one `content/deck.js`.

**Acceptance:** Both open from `file://`; no scroll; quizzes work; Arabic mirrors.
**Verification:** `npm run validate -- skills/ishrahly/assets/template`; `npm run validate -- gallery/decks/stem-cells-ar`; browser.

---

### Task 2.11: `validate.mjs`

**Files:**
- Create: `scripts/validate.mjs`.
- Create: `tests/validate.test.mjs`.

**Steps:**

- [ ] Implement all errors and warnings from `SPEC.md` §20.
- [ ] Load `content/deck.js` with `node:vm`: create a sandbox `{ window: {} }`, run the file, read `sandbox.window.ISHRAHLY_DECK`. Do not `eval` in the validator's own scope.
- [ ] Accept a deck folder argument; default to the template resolved from `import.meta.url` (`../assets/template`), not from `process.cwd()`.
- [ ] Print a report with slides, quizzes, types, design, errors, warnings.
- [ ] Exit 1 on errors, 0 otherwise.
- [ ] Add tests for: missing meta, duplicate IDs, invalid quiz index, unknown type, long body warning, chart label/value mismatch, missing quiz on a teaching slide, invalid layout, sources count warning.

**Acceptance:** Catches every error class; tests pass.
**Verification:** `npm test`; run on valid and broken fixtures.

---

### Task 2.12: `bundle.mjs`

**Files:**
- Create: `scripts/bundle.mjs`.

**Steps:**

- [ ] Read `index.html`.
- [ ] Accept a deck folder argument; default to the template resolved from `import.meta.url` (`../assets/template`), not from `process.cwd()`.
- [ ] Inline `<link rel="stylesheet" href="...">` and `<script src="...">`.
- [ ] Inline local images and CSS `url()` assets as data URIs; fail with a clear error if an asset is missing.
- [ ] If `assets/fonts/` is non-empty, inline woff2 files as data URIs; otherwise keep the Google Fonts links external and document the fallback.
- [ ] Escape `</script>` in inlined JS.
- [ ] Write `dist/ishrahly-deck.html`.
- [ ] Do not inline the bundler itself.

**Acceptance:** Single file opens from `file://`; no missing CSS/JS; no console errors.
**Verification:** Open `dist/ishrahly-deck.html`; navigate; quiz.

---

### Task 2.13: `audit.mjs` (dev-only)

**Files:**
- Create: `scripts/audit.mjs`.

**Steps:**

- [ ] If `playwright` is available, launch Chromium, open the deck, collect console errors, check overflow/scroll for every slide, navigate, answer quizzes, screenshot.
- [ ] If not available, print instructions and exit 0.
- [ ] Do not add Playwright to the deck; it is a dev-only optional tool.

**Acceptance:** If available, produces a JSON report; if not, does not block.
**Verification:** Run on the sample deck.

---

### Task 2.14: Template README

**Files:**
- Create: `assets/template/README.md`.

**Steps:**

- [ ] Explain how to open, edit `content/deck.js`, change design attributes, add slides, print, export, and change language.
- [ ] Include a schema cheat sheet.

**Acceptance:** A non-technical user can edit the deck.
**Verification:** Read-through; ask the user to follow it.

---

### Checkpoint M2

- [ ] English and Arabic samples open from `file://`.
- [ ] No scroll at all target viewports.
- [ ] All slide types/variants render.
- [ ] Quiz works end-to-end.
- [ ] Navigation, overview, fullscreen, help, deep links work.
- [ ] Reduced motion works.
- [ ] Print works.
- [ ] Validator catches broken decks.
- [ ] Single-file export works.
- [ ] User opens the demo and reacts to the feel.

**Do not proceed until the checkpoint passes.**

---

## Phase 3 — Skill authoring (M3)

### Task 3.1: `SKILL.md`

**Files:**
- Create: `SKILL.md`.

**Steps:**

- [ ] Frontmatter:

```yaml
---
name: ishrahly
description: Turn any topic into a beautiful, interactive, full-screen lesson deck with one idea per slide, explanatory visuals, and a quiz after every teaching slide. Use when the user asks to explain, teach, simplify, break down, or present any concept, system, document, codebase, paper, or decision — in any language — or asks for a presentation, slide deck, lesson, workshop, or visual explainer, even if they don't say "deck" or "slides".
license: MIT
metadata:
  author: nagdista-dev
  version: "1.0.0"
  display-name: "اشرحلي"
---
```

- [ ] State that every skill-relative path resolves from the folder containing `SKILL.md`; the deck engine is at `assets/template/`, and the agent must copy it rather than write HTML/CSS/JS from scratch.
- [ ] Body sections:
  - What this skill does.
  - When to use / when not to.
  - The contract (ask, research, storyboard, build, QA, deliver).
  - Phase 0 — Intake.
  - Phase 1 — Research.
  - Phase 2 — Storyboard + Design Direction.
  - Phase 3 — Build.
  - Phase 4 — QA.
  - Phase 5 — Deliver.
  - Non-negotiables.
  - Reference map.
  - Output structure.
  - Quick start.
  - Failure modes.
- [ ] Explicitly require the Design Direction and the no-scroll rule.
- [ ] Explicitly forbid template sameness.
- [ ] Keep under 500 lines.

**Acceptance:** Valid YAML; description triggers; <500 lines; a fresh agent can follow it.
**Verification:** YAML parse; line count; dry run.

---

### Task 3.2–3.13: References

Create each reference with a clear purpose, examples, and no duplication of the spec. Each must be loaded only when relevant.

| Task | File | Must contain |
|---|---|---|
| 3.2 | `references/intake.md` | Question bank, inference rules, defaults, 3 example intakes |
| 3.3 | `references/pedagogy.md` | Narrative arcs, topic playbooks, one-idea rules, quiz design, retrieval practice |
| 3.4 | `references/storyboard.md` | Storyboard template, Design Direction block, approval script, example |
| 3.5 | `references/slide-types.md` | Type/variant table, limits, visual schema, examples |
| 3.6 | `references/design-system.md` | Tokens, grid, typography, contrast, visual language |
| 3.7 | `references/art-direction.md` | Palettes, type pairs, rhythms, motifs, motion, covers, selection rules, anti-sameness |
| 3.8 | `references/motion.md` | Timing, easing, choreography, reduced motion, budgets |
| 3.9 | `references/rtl-i18n.md` | Language detection, fonts, bidi, numerals, register, checklist |
| 3.10 | `references/voice.md` | Human voice rules, before/after, slop detector |
| 3.11 | `references/accuracy.md` | Sources, citations, uncertainty, high-stakes disclaimers |
| 3.12 | `references/qa.md` | Acceptance checklist, browser matrix, common bugs |
| 3.13 | `references/troubleshooting.md` | `file://`, fonts, overflow, quiz, RTL fixes |

**Acceptance:** Every reference is linked from `SKILL.md`; no reference exceeds 300 lines; examples are concrete.
**Verification:** Read-through; a fresh agent can build a 5-slide deck using only the skill.

---

### Task 3.14: Repository README

**Files:**
- Create: `README.md` at the repo root.

**Steps:**

- [ ] Hero: tagline + GIF placeholder.
- [ ] What it does (3 sentences).
- [ ] Install: `npx skills add nagdista-dev/ishrahly`.
- [ ] Try it: 3 prompts.
- [ ] Live examples: 3 links.
- [ ] Features: design direction, quizzes, themes, RTL, offline, editable, single-file.
- [ ] How it works: 6-phase diagram.
- [ ] Compatibility: Claude Code, Codex, Cursor, Gemini CLI, Agent Skills runtimes.
- [ ] License.

**Acceptance:** Renders on GitHub; install command correct; no broken links.
**Verification:** Markdown preview.

---

### Task 3.15: Discovery and compatibility check

**Files:** none. No plugin manifest in v1.

**Steps:**

- [ ] Confirm the skills CLI discovers exactly one skill at `skills/ishrahly/SKILL.md` (`npx skills add nagdista-dev/ishrahly --list` once the repo exists, or a local-path install).
- [ ] Confirm the skill folder contains no planning docs, gallery, or evals.
- [ ] Confirm a manual copy of `skills/ishrahly/` into `.claude/skills/ishrahly/` works in Claude Code.
- [ ] If discovery fails, fix the layout; do not add a `.claude-plugin` manifest as a workaround.

**Acceptance:** One skill discovered; install works; no plugin manifest needed.
**Verification:** Local install run; folder listing.

> Claude Code plugin marketplace packaging is v1.1 backlog, not v1. The skills CLI discovers `skills/ishrahly/SKILL.md` natively.

---

### Checkpoint M3

- [ ] `SKILL.md` valid and <500 lines.
- [ ] All references written and linked.
- [ ] A fresh agent can build a 5-slide deck from the skill.
- [ ] The skill explicitly requires Design Direction and no-scroll.
- [ ] The skill explicitly forbids template sameness.
- [ ] User reviews the skill text and intake flow.

---

## Phase 4 — Golden decks (M4)

### Task 4.1: LLM deck

**Files:**
- Create: `gallery/decks/llm/` (copy of template + content).

**Spec:**

- 12 slides, Studio/technical, 9 quizzes.
- Arc: cover, hook, big idea, tokens, attention, scale, code, trap, temperature, sampling, recap, sources.
- Design Direction: `studio` / `studio-lime` / `space-inter` / `technical` / `grid` / `crisp` / `split`.
- Sources: 4–6 primary sources.

**Acceptance:** Passes full QA; no scroll; sources cited; quizzes correct.
**Verification:** `npm run validate -- <deck-folder>`; browser QA; screenshots.

---

### Task 4.2: Stem cells deck (Arabic)

**Files:**
- Expand: `gallery/decks/stem-cells-ar/` (created in Task 2.10 with a 5-slide sample).

**Spec:**

- 10 slides, Editorial/biological, RTL, 7 quizzes.
- Arc: cover, hook, big idea, what stem cells are, types, mechanism, example, trap, recap, sources.
- Design Direction: `editorial` / `moss-clay` / `ibm-plex-arabic` / `editorial` / `brush` / `calm` / `big-type`.
- Sources: 3–5 authoritative sources; medical disclaimer.
- Native Arabic review by the user.

**Acceptance:** Passes full QA; RTL correct; Arabic typography correct; native review passes.
**Verification:** `npm run validate -- <deck-folder>`; browser QA; native review.

---

### Task 4.3: 2008 crisis deck

**Files:**
- Create: `gallery/decks/2008/`.

**Spec:**

- 8 slides, Paper/data, 6 quizzes.
- Arc: cover, hook, timeline, causes, mechanism, data, trap, recap/sources.
- Design Direction: `paper` / `cobalt-paper` / `fraunces-inter` / `technical` / `rules` / `crisp` / `number`.
- Sources: 4–6; charts start at zero or are labeled.

**Acceptance:** Passes full QA; charts accurate; sources cited.
**Verification:** `npm run validate -- <deck-folder>`; browser QA; screenshots.

---

### Task 4.4: Gallery page

**Files:**
- Create: `gallery/index.html`.

**Steps:**

- [ ] Show the three decks with screenshots, titles, and "Open deck" links.
- [ ] Include the install command.
- [ ] Responsive; no broken links.

**Acceptance:** Gallery works on GitHub Pages; links open.
**Verification:** Local preview; then Pages.

---

### Task 4.5: Screenshots and hero GIF

**Files:**
- Create: `gallery/screenshots/*.png`.
- Create: `gallery/hero.gif` (or MP4).

**Steps:**

- [ ] Capture 3 screenshots per deck: cover, a diagram slide, a quiz.
- [ ] Record a 10-second GIF: slide transition → diagram → quiz.
- [ ] Optimize under 5MB.

**Acceptance:** Images are sharp; GIF shows the product's feel.
**Verification:** Open in README preview.

---

### Task 4.6: Sameness audit

**Steps:**

- [ ] List the slide types and variants for each golden deck.
- [ ] Confirm each deck uses at least 5 types (10+ slides) and no 3-in-a-row repeats.
- [ ] Confirm the three decks have visibly different palettes, type pairs, rhythms, motifs, and covers.
- [ ] If two decks look like siblings, change one design direction and rebuild.

**Acceptance:** Three decks feel like three different design directions, not one template.
**Verification:** Side-by-side screenshots; user review.

---

### Checkpoint M4

- [ ] All three decks pass QA.
- [ ] Arabic deck reviewed by the user.
- [ ] Gallery works.
- [ ] Hero GIF is ready.
- [ ] Sameness audit passes.
- [ ] User approves the visual bar.

---

## Phase 5 — Evals (M5)

### Task 5.1: Create eval cases

**Files:**
- Create: `evals/<case>/prompt.md`, `case.yaml`, `graders/`, `files/` as needed.

**Cases:**

1. `transformer-attention-en` — English technical.
2. `stem-cells-ar` — Arabic educational.
3. `2008-ceo-en` — executive.
4. `docker-ambiguous` — should ask intake.
5. `repo-architecture` — codebase.
6. `photosynthesis-edge` — deep (20 slides), expert audience, `quizMode: "none"`.

**Acceptance:** Each case is realistic; the ambiguous case tests intake; the edge case tests constraints.
**Verification:** Read-through with the user.

---

### Task 5.2: Run with skill vs baseline

**Steps:**

- [ ] For each case, run with the skill and without.
- [ ] Save outputs, timing, and token counts.
- [ ] Use the skill-creator format.

**Acceptance:** All runs complete; outputs saved.
**Verification:** Workspace directories populated.

---

### Task 5.3: Grade and benchmark

**Steps:**

- [ ] Grade on accuracy, pedagogy, design, technical QA, voice.
- [ ] Record pass/fail per criterion.
- [ ] Aggregate into `benchmark.md`.

**Acceptance:** Honest grades; no inflated results.
**Verification:** Review with the user.

---

### Task 5.4: Fix issues

**Steps:**

- [ ] Fix critical accuracy, RTL, scroll, quiz, and design issues.
- [ ] Re-run affected cases.
- [ ] Update references if the skill caused the failure.

**Acceptance:** Critical issues resolved; no regressions.
**Verification:** Re-run.

---

### Task 5.5: Re-run and sign off

**Acceptance:** 5/6 cases pass all critical criteria; baseline comparison shows improvement.
**Verification:** Final benchmark; user sign-off.

---

## Phase 6 — Publish (M6)

### Task 6.1: Final QA

- [ ] Run the full checklist on all three golden decks.
- [ ] Re-copy the final template `css/`, `js/`, and `index.html` into each gallery deck so the engine versions match, then re-run the validator and browser QA.
- [ ] Run the validator on the template and all three gallery decks.
- [ ] Check links, fonts, and install instructions.
- [ ] Confirm no scroll, no console errors, no missing assets.

### Task 6.2: README polish

- [ ] Add the hero GIF, screenshots, live links, install command.
- [ ] Add the 3 example prompts.
- [ ] Add compatibility and license.

### Task 6.3: GitHub Pages

- [ ] Publish the gallery and the three decks (`git subtree push --prefix gallery origin gh-pages`, or a Pages workflow with `path: gallery`).
- [ ] Verify every link, including the three decks, screenshots, and the GIF.
- [ ] Record the live URL for the README.

### Task 6.4: Install verification

- [ ] `npx skills add nagdista-dev/ishrahly --list` discovers the skill.
- [ ] A fresh install works in a clean directory.
- [ ] The skill can build a 5-slide deck from scratch.

### Task 6.5: Launch kit

- [ ] X thread (6 posts) with GIF.
- [ ] LinkedIn before/after post.
- [ ] Reddit posts for 3 communities.
- [ ] Hacker News Show HN draft.
- [ ] Product Hunt copy.
- [ ] Arabic community posts.
- [ ] Newsletter pitch.

### Task 6.6: Publish

- [ ] Create the GitHub repo under `nagdista-dev/ishrahly` (replace the placeholder), push, and set the default branch to `main`.
- [ ] Tag `v1.0.0`.
- [ ] Verify the install command.
- [ ] Announce.

---

## Final definition of done

- [ ] Engine works from `file://` with no scroll and no console errors.
- [ ] All slide types and variants implemented.
- [ ] Art direction library produces visibly different decks.
- [ ] `SKILL.md` < 500 lines and references complete.
- [ ] Three golden decks pass QA, including Arabic.
- [ ] Six eval cases run and graded.
- [ ] README, LICENSE, gallery ready; the skills CLI discovers one skill.
- [ ] Install command verified.
- [ ] Final report honest about what was tested.

---

*End of task plan — version 1.0. Follow it top to bottom; do not skip checkpoints.*
