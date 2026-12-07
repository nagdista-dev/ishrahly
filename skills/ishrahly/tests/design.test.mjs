import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const THEMES_FILE = new URL("../assets/template/js/themes.js", import.meta.url);

function loadThemes() {
  const sandbox = { window: {} };
  vm.runInNewContext(readFileSync(THEMES_FILE, "utf8"), sandbox, { filename: "themes.js" });
  return sandbox.window.Ishrahly;
}

const Ishrahly = loadThemes();
const { resolveDesign, THEME_PRESETS, ALLOWED } = Ishrahly;
const KEYS = ["palette", "typePair", "rhythm", "motif", "motion", "cover"];

test("every theme resolves to a complete, allowed design direction", () => {
  for (const theme of Object.keys(THEME_PRESETS)) {
    const design = resolveDesign({ theme });
    for (const key of KEYS) {
      assert.ok(design[key], `${theme}.${key} is set`);
      assert.ok(ALLOWED[key].includes(design[key]), `${theme}.${key} = ${design[key]} is allowed`);
    }
  }
});

test("valid overrides win over the theme preset", () => {
  const design = resolveDesign({
    theme: "studio",
    palette: "paper-ink",
    typePair: "ibm-plex-arabic",
    rhythm: "cinematic",
    motif: "orbit",
    motion: "calm",
    cover: "quote"
  });
  // Objects created inside the vm realm have a different prototype; compare plain data.
  assert.deepEqual(JSON.parse(JSON.stringify(design)), {
    palette: "paper-ink",
    typePair: "ibm-plex-arabic",
    rhythm: "cinematic",
    motif: "orbit",
    motion: "calm",
    cover: "quote"
  });
});

test("invalid overrides fall back to the theme preset", () => {
  const design = resolveDesign({ theme: "studio", palette: "neon-zebra", motion: "warp" });
  assert.equal(design.palette, THEME_PRESETS.studio.palette);
  assert.equal(design.motion, THEME_PRESETS.studio.motion);
});

test("an unknown theme falls back to editorial", () => {
  const design = resolveDesign({ theme: "does-not-exist" });
  assert.equal(design.palette, THEME_PRESETS.editorial.palette);
  assert.equal(design.cover, THEME_PRESETS.editorial.cover);
});

test("partial meta still resolves every field", () => {
  const design = resolveDesign({ theme: "paper", palette: "moss-clay" });
  assert.equal(design.palette, "moss-clay");
  assert.equal(design.typePair, THEME_PRESETS.paper.typePair);
  for (const key of KEYS) assert.ok(design[key]);
});

test("the four themes resolve to distinct directions", () => {
  const signatures = Object.keys(THEME_PRESETS).map((theme) => {
    const d = resolveDesign({ theme });
    return `${d.palette}|${d.typePair}|${d.rhythm}|${d.motif}|${d.motion}|${d.cover}`;
  });
  assert.equal(new Set(signatures).size, signatures.length);
});
