#!/usr/bin/env node
// ishrahly — palette contrast check (dev only, no dependencies).
// Parses palettes.css and verifies WCAG 2.2 AA contrast against each palette background.
// Body text needs >= 4.5:1; large text and UI accents need >= 3:1.

import { readFileSync } from "node:fs";

const PALETTE_FILE = new URL("../assets/template/css/palettes.css", import.meta.url);

const PAIRS = [
  { fg: "text", bg: "bg", label: "text/bg", min: 4.5 },
  { fg: "muted", bg: "bg", label: "muted/bg", min: 4.5 },
  { fg: "accent", bg: "bg", label: "accent/bg", min: 3 },
  { fg: "accent-2", bg: "bg", label: "accent-2/bg", min: 3 },
];

function hexToRgb(hex) {
  const value = hex.trim().replace(/^#/, "");
  const full =
    value.length === 3
      ? value
          .split("")
          .map((c) => c + c)
          .join("")
      : value;
  const n = Number.parseInt(full, 16);
  if (!Number.isFinite(n) || full.length !== 6) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function channel(value) {
  const c = value / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance({ r, g, b }) {
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(fgHex, bgHex) {
  const a = luminance(hexToRgb(fgHex));
  const b = luminance(hexToRgb(bgHex));
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}

function parsePalettes(css) {
  const palettes = [];
  const blockRe = /\[data-palette="([^"]+)"\]\s*\{([^}]*)\}/g;
  for (const match of css.matchAll(blockRe)) {
    const tokens = {};
    for (const token of match[2].matchAll(/--([\w-]+):\s*([^;]+);/g)) {
      tokens[token[1]] = token[2].trim();
    }
    palettes.push({ name: match[1], tokens });
  }
  return palettes;
}

const css = readFileSync(PALETTE_FILE, "utf8");
const palettes = parsePalettes(css);

if (palettes.length === 0) {
  console.error("No palettes found in palettes.css");
  process.exit(1);
}

let failures = 0;
console.log("ishrahly contrast");
console.log("");
console.log("palette      pair          ratio   min   result");

for (const palette of palettes) {
  for (const pair of PAIRS) {
    const fg = palette.tokens[pair.fg];
    const bg = palette.tokens[pair.bg];
    if (!fg || !bg) {
      console.log(`${palette.name.padEnd(12)} ${pair.label.padEnd(13)} missing token`);
      failures += 1;
      continue;
    }
    const ratio = contrast(fg, bg);
    const pass = ratio >= pair.min;
    if (!pass) failures += 1;
    console.log(
      `${palette.name.padEnd(12)} ${pair.label.padEnd(13)} ${ratio.toFixed(2).padStart(5)}  ${String(pair.min).padStart(4)}  ${pass ? "pass" : "FAIL"}`,
    );
  }
}

console.log("");
if (failures > 0) {
  console.log(`${failures} contrast failure(s)`);
  process.exit(1);
}
console.log(`All ${palettes.length} palettes pass AA contrast.`);
