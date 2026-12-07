import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const BASE = new URL("../assets/template/js/", import.meta.url);

function loadRender() {
  // No `document` in the sandbox: render.js must not touch it at load time.
  const sandbox = { window: {}, console };
  for (const file of ["themes.js", "utils.js", "render.js"]) {
    vm.runInNewContext(readFileSync(new URL(file, BASE), "utf8"), sandbox, { filename: file });
  }
  return sandbox.window.Ishrahly;
}

const Ishrahly = loadRender();
const { VARIANTS, DEFAULT_VARIANTS, pickVariant, chartBars, chartPoints, chartMax } = Ishrahly.render;
const plain = (x) => JSON.parse(JSON.stringify(x));

const EXPECTED_VARIANTS = {
  cover: ["big-type", "split", "diagram", "quote", "number"],
  statement: ["left", "center", "full-bleed"],
  concept: ["split-right", "split-left", "stacked", "definition"],
  flow: ["horizontal", "vertical", "cycle"],
  compare: ["two-column", "matrix", "before-after"],
  timeline: ["horizontal", "vertical", "milestones"],
  data: ["stat", "bar", "line", "annotated"],
  code: ["full", "split", "annotated"],
  trap: ["before-after", "myth-fact", "crossed-out"],
  recap: ["cards", "list", "three-up"],
  sources: ["list", "two-column"],
};

test("VARIANTS matches SPEC §10 exactly, with no duplicates", () => {
  assert.deepEqual(plain(VARIANTS), EXPECTED_VARIANTS);
  for (const [type, variants] of Object.entries(VARIANTS)) {
    assert.equal(new Set(variants).size, variants.length, `${type} has duplicates`);
    assert.ok(variants.length >= 2, `${type} needs multiple variants`);
  }
});

test("DEFAULT_VARIANTS are all valid variants for their type", () => {
  for (const type of Object.keys(EXPECTED_VARIANTS)) {
    assert.ok(
      VARIANTS[type].includes(DEFAULT_VARIANTS[type]),
      `${type} default ${DEFAULT_VARIANTS[type]} is valid`,
    );
  }
});

test("pickVariant: a valid explicit layout wins; an invalid one falls through", () => {
  assert.equal(pickVariant({ type: "flow", layout: "cycle" }, 0, { rhythm: "classroom" }), "cycle");
  assert.equal(pickVariant({ type: "flow", layout: "sideways" }, 0, { rhythm: "classroom" }), "vertical");
  assert.equal(pickVariant({ type: "data", layout: "annotated" }, 0, {}), "annotated");
});

test("pickVariant: cover comes from the design direction", () => {
  assert.equal(pickVariant({ type: "cover" }, 0, { cover: "split", rhythm: "technical" }), "split");
  assert.equal(pickVariant({ type: "cover" }, 0, { cover: "quote" }), "quote");
  assert.equal(pickVariant({ type: "cover" }, 0, {}), "big-type");
  assert.equal(pickVariant({ type: "cover" }, 0, { cover: "nope" }), "big-type");
});

test("pickVariant: concept alternates split-right / split-left by index parity", () => {
  assert.equal(pickVariant({ type: "concept" }, 0, {}), "split-right");
  assert.equal(pickVariant({ type: "concept" }, 1, {}), "split-left");
  assert.equal(pickVariant({ type: "concept" }, 2, {}), "split-right");
  assert.equal(pickVariant({ type: "concept" }, 3, { rhythm: "cinematic" }), "split-left");
});

test("pickVariant: data derives from the visual, never auto-picks annotated", () => {
  assert.equal(pickVariant({ type: "data", visual: { type: "stat" } }, 0, {}), "stat");
  assert.equal(pickVariant({ type: "data", visual: { type: "chart", kind: "bar" } }, 0, {}), "bar");
  assert.equal(pickVariant({ type: "data", visual: { type: "chart", kind: "line" } }, 0, {}), "line");
  assert.notEqual(pickVariant({ type: "data", visual: { type: "chart", kind: "bar" } }, 5, { rhythm: "technical" }), "annotated");
});

test("pickVariant: rhythm preferences for the remaining types", () => {
  assert.equal(pickVariant({ type: "statement" }, 0, { rhythm: "cinematic" }), "full-bleed");
  assert.equal(pickVariant({ type: "statement" }, 0, { rhythm: "classroom" }), "center");
  assert.equal(pickVariant({ type: "statement" }, 0, { rhythm: "editorial" }), "left");
  assert.equal(pickVariant({ type: "flow" }, 0, { rhythm: "cinematic" }), "horizontal");
  assert.equal(pickVariant({ type: "flow" }, 0, { rhythm: "technical" }), "vertical");
  assert.equal(pickVariant({ type: "compare" }, 0, { rhythm: "technical" }), "matrix");
  assert.equal(pickVariant({ type: "timeline" }, 0, { rhythm: "technical" }), "milestones");
  assert.equal(pickVariant({ type: "recap" }, 0, { rhythm: "classroom" }), "three-up");
  assert.equal(pickVariant({ type: "sources" }, 0, { rhythm: "technical" }), "two-column");
  // Unknown rhythm falls back to editorial preferences.
  assert.equal(pickVariant({ type: "compare" }, 0, { rhythm: "nope" }), "two-column");
});

test("pickVariant is deterministic and total over every type/variant combo", () => {
  for (const type of Object.keys(VARIANTS)) {
    for (let i = 0; i < 4; i++) {
      const a = pickVariant({ type }, i, { rhythm: "technical", cover: "diagram" });
      const b = pickVariant({ type }, i, { rhythm: "technical", cover: "diagram" });
      assert.equal(a, b, `${type}#${i} deterministic`);
      assert.ok(VARIANTS[type].includes(a), `${type}#${i} = ${a} is a valid variant`);
    }
  }
});

test("chart geometry: bars start at zero and scale to the max value", () => {
  assert.equal(chartMax([0, 50, 100]), 100);
  assert.equal(chartMax([]), 0);
  assert.equal(chartMax([-5]), 0);
  const bars = chartBars([0, 50, 100]);
  assert.equal(bars.length, 3);
  assert.equal(bars[0].height, 0);
  assert.ok(bars[1].height > 0 && bars[1].height < bars[2].height);
  for (const bar of bars) {
    assert.ok(bar.x >= 48 && bar.x + bar.width <= 620, `bar ${bar.index} inside plot`);
    assert.ok(bar.y >= 40 && bar.y <= 260, `bar ${bar.index} above axis`);
    assert.ok(bar.width > 0);
  }
  assert.deepEqual(plain(chartBars([])), []);
});

test("chart geometry: line points span the plot and decrease with smaller values", () => {
  const pts = chartPoints([100, 50, 0]);
  assert.equal(pts.length, 3);
  assert.ok(pts[0].x < pts[1].x && pts[1].x < pts[2].x);
  assert.ok(pts[0].y < pts[1].y && pts[1].y < pts[2].y);
  assert.equal(pts[2].y, 260); // zero sits on the axis
  assert.deepEqual(plain(chartPoints([])), []);
  const single = chartPoints([10]);
  assert.equal(single.length, 1);
  assert.ok(single[0].x >= 70 && single[0].x <= 600);
});
