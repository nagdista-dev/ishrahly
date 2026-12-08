import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (file) => readFileSync(new URL(file, import.meta.url), "utf8");

test("validate.mjs never evaluates deck code (no node:vm, no runInContext)", () => {
  const source = read("../scripts/validate.mjs");
  assert.doesNotMatch(source, /node:vm|runInNewContext|runInContext|runInThisContext/);
});

test("render.js does not assign authored markup through innerHTML", () => {
  const source = read("../assets/template/js/render.js");
  const assignments = source.match(/\.innerHTML\s*=/g) || [];
  assert.deepEqual(assignments, []);
  assert.match(source, /new DOMParser\(\)/);
  assert.match(source, /sanitizeMarkup\(doc\.body\)/);
});

test("utils.el no longer exposes an innerHTML escape hatch", () => {
  const source = read("../assets/template/js/utils.js");
  const assignments = source.match(/\.innerHTML\s*=/g) || [];
  assert.deepEqual(assignments, []);
  assert.doesNotMatch(source, /key === "innerHTML"/);
});
