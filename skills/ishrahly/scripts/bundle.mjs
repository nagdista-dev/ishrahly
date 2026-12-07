#!/usr/bin/env node
// ishrahly — single-file bundler (Task 2.12).
// Inlines local stylesheets and scripts from index.html, plus local
// CSS url(...) assets (and local <img> sources) as data URIs.
// External links (e.g. Google Fonts) stay external.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const MIME = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  svg: "image/svg+xml",
  webp: "image/webp",
  woff2: "font/woff2",
  woff: "font/woff",
  ttf: "font/ttf",
  otf: "font/otf",
  eot: "application/vnd.ms-fontobject",
};

function isExternal(url) {
  return /^(https?:)?\/\//i.test(url) || /^data:/i.test(url) || url.startsWith("#");
}

function attrValue(tag, name) {
  const re = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i");
  const match = tag.match(re);
  return match ? (match[1] ?? match[2]) : undefined;
}

function cleanUrl(url) {
  const withoutQuery = url.split(/[?#]/)[0];
  try {
    return decodeURIComponent(withoutQuery);
  } catch {
    return withoutQuery;
  }
}

function resolveLocal(folder, baseDir, url) {
  const clean = cleanUrl(url.trim());
  return path.isAbsolute(clean)
    ? path.join(folder, clean.replace(/^\/+/, ""))
    : path.resolve(baseDir, clean);
}

function assetToDataUri(file, referencedFrom) {
  if (!existsSync(file)) {
    throw new Error(`bundled asset not found: ${file} (referenced from ${referencedFrom})`);
  }
  const ext = path.extname(file).slice(1).toLowerCase();
  const mime = MIME[ext] || "application/octet-stream";
  return `data:${mime};base64,${readFileSync(file).toString("base64")}`;
}

function inlineCssUrls(css, cssDir, cssFile, folder) {
  // Quoted alternatives first: a quoted data: URI may contain the other
  // quote character (and even a literal "url(...)" inside an SVG filter
  // reference), which must not be matched as a nested url().
  return css.replace(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^'")]+?))\s*\)/g, (match, dq, sq, uq) => {
    const url = (dq ?? sq ?? uq ?? "").trim();
    if (!url || isExternal(url)) return match;
    let decoded = url;
    try {
      decoded = decodeURIComponent(url);
    } catch {}
    if (decoded.startsWith("#")) return match;
    const file = resolveLocal(folder, cssDir, url);
    return `url("${assetToDataUri(file, cssFile)}")`;
  });
}

export function bundleDeck(folderInput) {
  const folder = path.resolve(folderInput);
  const indexFile = path.join(folder, "index.html");
  if (!existsSync(indexFile)) {
    throw new Error(`missing index.html at ${indexFile}`);
  }
  let html = readFileSync(indexFile, "utf8");

  // Inline local stylesheets.
  html = html.replace(/<link\b[^>]*>/gi, (tag) => {
    const rel = attrValue(tag, "rel");
    const href = attrValue(tag, "href");
    if (!href || !rel || !/\bstylesheet\b/i.test(rel)) return tag;
    if (isExternal(href)) return tag;
    const file = resolveLocal(folder, folder, href);
    if (!existsSync(file)) {
      throw new Error(`bundled asset not found: ${file} (referenced from ${indexFile})`);
    }
    const css = inlineCssUrls(readFileSync(file, "utf8"), path.dirname(file), file, folder);
    return `<style>\n${css}\n</style>`;
  });

  // Inline local scripts, escaping </script> inside the JS.
  html = html.replace(
    /<script\b[^>]*\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*>\s*<\/script\s*>/gi,
    (match, doubleQuoted, singleQuoted) => {
      const src = doubleQuoted ?? singleQuoted;
      if (!src || isExternal(src)) return match;
      const file = resolveLocal(folder, folder, src);
      if (!existsSync(file)) {
        throw new Error(`bundled asset not found: ${file} (referenced from ${indexFile})`);
      }
      const js = readFileSync(file, "utf8").replace(/<\/script/gi, "<\\/script");
      return `<script>\n${js}\n</script>`;
    },
  );

  // Inline local images.
  html = html.replace(/<img\b[^>]*>/gi, (tag) => {
    const src = attrValue(tag, "src");
    if (!src || isExternal(src)) return tag;
    const file = resolveLocal(folder, folder, src);
    const dataUri = assetToDataUri(file, indexFile);
    return tag.replace(/\bsrc\s*=\s*(?:"[^"]*"|'[^']*')/i, `src="${dataUri}"`);
  });

  const distDir = path.join(folder, "dist");
  mkdirSync(distDir, { recursive: true });
  const outFile = path.join(distDir, "ishrahly-deck.html");
  writeFileSync(outFile, html);
  return outFile;
}

function main() {
  const arg = process.argv.slice(2).find((a) => a && !a.startsWith("-"));
  const folder = arg
    ? path.resolve(arg)
    : fileURLToPath(new URL("../assets/template", import.meta.url));
  try {
    const outFile = bundleDeck(folder);
    console.log("ishrahly bundle");
    console.log(`  wrote: ${outFile}`);
  } catch (err) {
    console.error(`bundle failed: ${err?.message || err}`);
    process.exitCode = 1;
  }
}

const entry = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : "";
if (entry && entry === import.meta.url) {
  main();
}
