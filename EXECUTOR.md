# ishrahly — Executor Handoff

**You are the implementation lead.** Build the skill from the plan. Do not redesign the product; the decisions are locked. The user is the product owner; you are accountable for delivery.

**Where things live:** the skill is `skills/ishrahly/` (`SKILL.md`, `references/`, `assets/template/`, `scripts/`, `tests/`). The repo root holds `README.md`, `LICENSE`, `PLAN.md`, `SPEC.md`, this file, `tasks/`, `evals/`, and `gallery/`. Phases 1–3 paths are relative to `skills/ishrahly/`; gallery and eval paths are repo-relative.

---

## 1. Read in this order

1. **`EXECUTOR.md`** — this file: mission, rules, workflow.
2. **`SPEC.md`** — the contract. Source of truth for schema, slide types, art direction, engine APIs, QA.
3. **`tasks/plan.md`** — the task order, files, acceptance criteria, checkpoints.
4. **`PLAN.md`** — the strategy, rationale, and locked decisions.

Do not start coding before reading all four.

---

## 2. Status

**Done by the planning team:**

- `PLAN.md` — product and build plan.
- `SPEC.md` — implementation specification.
- `tasks/plan.md` — task-level plan.
- `EXECUTOR.md` — this handoff.

**Done (2026-12-07, Phases 0–5 + M6 local):**

- Template engine (CSS/JS), validator/bundler/audit, tests — M1/M2 checkpoints passed in headless Chrome (no console errors, no overflow at 1280×720 / 1920×1080 / 390×844).
- `SKILL.md` (297 lines) + 12 references + repo `README.md` — M3.
- Three golden decks + gallery page + screenshots + hero GIF — M4 (sameness audit: `SAMENESS-AUDIT.md`).
- Six eval cases created and run; benchmark in `evals/benchmark.md` (6/6 pass, single-run self-graded — see limitations there).
- GitHub Pages workflow (`.github/workflows/pages.yml`) publishes `gallery/`.

**Published (2026-12-07):** `nagdista-dev/ishrahly` (tag `v1.0.0`), Pages gallery live at https://nagdista-dev.github.io/ishrahly/, install verified (`npx skills add nagdista-dev/ishrahly`). Independent review round completed (security/compat/Arabic/adversarial): sanitizer + validator parity, Arabic wording fixes, WebKit/Firefox/print/touch verified. Launch kit drafted in `docs/launch/` (posting accounts are the owner's).

**Not done:**

- Native-speaker review of the Arabic golden deck (owner M4 checkpoint; non-native expert review fixes landed, terminology to confirm against the school textbook in use).
- Posting the launch announcements (needs owner accounts).

**Next action:** owner posts launch kit; native Arabic review when available.

---

## 3. Mission

Build **`ishrahly`**, an Agent Skill that turns any topic into a beautiful, interactive, full-screen lesson deck:

- One idea per slide.
- No vertical scrolling, ever.
- A quiz after every teaching slide.
- A per-deck Design Direction, not a fixed template look.
- True RTL and Arabic typography.
- Zero runtime dependencies; opens from `file://`.
- Editable content separated from the engine.
- A folder output plus a single-file export.

The goal is to compete with the biggest skills on skills.sh and beat them on output quality. The demo gallery is the growth engine.

---

## 4. Non-negotiables

1. **No scroll.** `html, body { overflow: hidden; }`; every slide fits its viewport. If content doesn't fit, split the slide. Never add scroll, never shrink text below the minimum.
2. **No template sameness.** Every deck gets a Design Direction: palette + type pair + rhythm + motif + motion + cover. Use the curated library. Justify the choice. Run the sameness audit.
3. **One idea per slide.** Respect the per-type limits in `SPEC.md` §10 and the budgets in `PLAN.md` §4.
4. **Quiz after every teaching slide.** First attempt counts; retries allowed; the recap shows missed concepts.
5. **Accuracy and sources.** Never invent facts, APIs, studies, statistics, or quotes. Cite sources. Label uncertainty. Add disclaimers for high-stakes topics.
6. **Human voice.** No AI tells: no "unlock", "delve", "in today's fast-paced world", "it's not X, it's Y", emoji bullets, or generic gradients. Write like a good teacher.
7. **Accessibility.** WCAG 2.2 AA, full keyboard, focus visible, reduced motion, semantic headings, ARIA for the quiz.
8. **Honesty.** Never claim a test that was not run. If no browser is available, say so. Report limitations.
9. **v1 scope.** Do not add PPTX, video, presenter mode, AI images, courses, or Socratic tutoring. New ideas go to `BACKLOG.md`.
10. **English artifacts, user-facing language.** All files, code, prompts, and docs are in English. Talk to the user in the language they use; for this project, Arabic by default.

---

## 5. Build order

Follow the phases in `tasks/plan.md`:

| Phase | What | Checkpoint |
|---|---|---|
| **0** | Repo skeleton, package.json, LICENSE | Structure exists |
| **1** | Tokens, palettes, type pairs, base/stage/layouts/themes/motion/RTL/print CSS | M1: contrast, type, variants, no scroll |
| **2** | Engine: utils, icons, render, quiz, animations, deck, shell, samples, validator, bundler | M2: demo opens, no scroll, quiz works, RTL works |
| **3** | `SKILL.md`, 12 references, README, discovery check | M3: fresh agent builds a 5-slide deck |
| **4** | Three golden decks, gallery, screenshots, GIF, sameness audit | M4: visual bar approved |
| **5** | Six eval cases, skill vs baseline, grading, fixes | M5: 5/6 pass |
| **6** | Final QA, README, Pages, install verification, launch kit | M6: published |

**Do not skip ahead.** Do not write the skill before the engine works. Do not publish before the golden decks pass QA.

---

## 6. How to make decisions

- **Locked decisions** are in `PLAN.md` §2. Do not reopen them without the user's approval.
- **Missing detail:** choose the simplest option consistent with the spec, then record it in `DECISIONS.md`.
- **Spec vs code conflict:** fix the code, or update the spec with the user's approval. Never silently diverge.
- **New idea:** add it to `BACKLOG.md`; do not put it in v1.
- **Design choice:** choose from the curated library and justify it in the storyboard. Do not invent a new palette or type pair unless the user asks.
- **Ambiguity that changes the output:** ask the user. **Ambiguity that doesn't:** decide, state the assumption, move.

---

## 7. How to talk to the user

- Arabic by default for this project; mirror the user's language and register.
- Ask at most **5 questions in one batch**.
- Ask only what changes the output.
- At each checkpoint, ask one clear question: "Approve, or adjust?"
- Report in this shape:

```
Built: <path>
Deck: <title> — <n> slides, <n> quizzes, <design direction>, <language/direction>
Open: double-click index.html
QA: validator passed; browser checks passed/failed (be specific)
Sources: <n> cited
Known limitations: ...
Next: ...
```

- Never claim a test that was not run.
- Never say "done" when a checkpoint has not passed.

---

## 8. How to QA

For every deck:

1. `npm run validate -- <deck-folder>` — must exit 0.
2. Open `index.html` from `file://` in Chrome and Firefox.
3. Check no vertical scroll at 1280×720, 1440×900, 1920×1080, 390×844.
4. Check every slide for overflow, clipped text, and broken visuals.
5. Navigate with keyboard only: arrows, space, home/end, O, F, ?, Esc.
6. Answer every quiz: correct, incorrect, retry, score, recap.
7. Test a deep link, overview, fullscreen, and help.
8. Emulate `prefers-reduced-motion`; confirm transforms and count-ups are disabled.
9. Print to PDF; confirm one slide per page.
10. Run `npm run bundle -- <deck-folder>`; open the single file; repeat the checks.
11. For Arabic: check `dir`, mirroring, bidi, font shaping, and numerals. Get a native review.
12. Capture screenshots for the report.

If a browser is unavailable, run the validator and ask the user to open the deck. Say exactly that.

---

## 9. Quality bar

The deck must look like a designed artifact, not a Bootstrap slide:

- Editorial hierarchy, not centered everything.
- Real diagrams, not decorative icons.
- Purposeful motion, not animation everywhere.
- A point of view, not a list of facts.
- Arabic that looks native, not translated.
- Quizzes that teach, not trivia.
- Three golden decks that feel like three different design directions, not one template.

If the output doesn't meet this bar, it is not done.

---

## 10. Common failure modes

| Failure | Fix |
|---|---|
| Content overflows | Split the slide; reduce content; never add scroll |
| Deck looks like the last one | Change palette, type pair, rhythm, motif, cover; run sameness audit |
| Arabic looks wrong | Use an Arabic-first type pair; line-height 1.6–1.8; no letter-spacing; bidi isolation |
| Quiz sheet overflows | Shorten the question, options, or explanation; never add a quiz slide |
| Fonts fail offline | Fallback stack; check layout; do not change sizes |
| `file://` blocks scripts | Classic scripts only; no fetch; if blocked, instruct `python -m http.server` |
| Charts mislead | Start at zero unless justified; label axes; cite source |
| Quiz answer wrong | Validator catches index; fact-check the content |
| Skill too long | Move detail to references; keep `SKILL.md` <500 lines |
| User asks for PPTX/video | Explain v1 is interactive HTML; offer print-to-PDF or a screen recording; add to backlog |
| No browser available | Run validator; ask user to open; report honestly |
| Eval results look too good | Check for baseline leakage; grade independently; be honest |

---

## 11. Definition of done

- [ ] Engine works from `file://` with no scroll and no console errors.
- [ ] All slide types and variants implemented.
- [ ] Art direction library produces visibly different decks.
- [ ] `SKILL.md` < 500 lines; 12 references complete.
- [ ] Three golden decks pass QA, including Arabic.
- [ ] Six eval cases run and graded; 5/6 pass.
- [ ] README, LICENSE, gallery ready; the skills CLI discovers one skill.
- [ ] Install command verified.
- [ ] Final report honest about what was tested.

---

## 12. First action

1. Read `SPEC.md` §1–§5.
2. Open `tasks/plan.md` and start **Task 0.1**.
3. Create the repo skeleton, `package.json`, and `LICENSE`.
4. Report the structure to the user.
5. Proceed to Phase 1.

Do not write `SKILL.md` before the engine works. Do not publish before the golden decks pass QA.
