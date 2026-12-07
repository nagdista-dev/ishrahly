#!/usr/bin/env node
// ishrahly — browser audit (Task 2.13, dev-only).
// If Playwright is available: launch Chromium, open the deck, collect
// console/page errors, check scroll/overflow on every slide via keyboard
// navigation, screenshot the cover, print a JSON summary (also saved to
// <deck-folder>/audit.json). Exit 1 on console errors or overflow.
// Resolution order: import("playwright"), then import("playwright-core"),
// then NODE_PATH / cwd node_modules via CommonJS require. For
// playwright-core the browser executable is resolved from $CHROME_PATH,
// else ~/.cache/ms-playwright/chromium-*/chrome-linux64/chrome, else the
// "chrome" channel. Only when no library can be loaded at all do we print
// instructions and exit 0.

import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

function chromiumFrom(mod) {
  return mod?.chromium || mod?.default?.chromium || null;
}

// Resolve a Chromium executable for playwright-core.
// Order: $CHROME_PATH (if it exists), then the newest
// ~/.cache/ms-playwright/chromium-<n>/chrome-linux64/chrome, then the
// headless-shell build if present. Returns null when nothing is found
// (caller should fall back to { channel: "chrome" }).
export function findChromiumExecutable(env = process.env, home = homedir()) {
  if (env.CHROME_PATH && existsSync(env.CHROME_PATH)) {
    return env.CHROME_PATH;
  }
  const cacheDir = path.join(home, ".cache", "ms-playwright");
  let entries = [];
  try {
    entries = readdirSync(cacheDir, { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => e.name);
  } catch {
    return null;
  }
  const byVersionDesc = (a, b) =>
    (parseInt(b.replace(/\D.*$/, ""), 10) || 0) - (parseInt(a.replace(/\D.*$/, ""), 10) || 0) ||
    b.localeCompare(a);
  const fullBuilds = entries
    .filter((name) => /^chromium-\d+$/.test(name))
    .sort(byVersionDesc);
  for (const name of fullBuilds) {
    const candidate = path.join(cacheDir, name, "chrome-linux64", "chrome");
    if (existsSync(candidate)) return candidate;
  }
  const headlessShells = entries
    .filter((name) => /^chromium_headless_shell-\d+$/.test(name))
    .sort(byVersionDesc);
  for (const name of headlessShells) {
    const candidate = path.join(cacheDir, name, "chrome-linux", "headless_shell");
    if (existsSync(candidate)) return candidate;
  }
  return null;
}

export function launchOptionsFor(kind, env = process.env, home = homedir()) {
  if (kind !== "playwright-core") return {};
  const executablePath = findChromiumExecutable(env, home);
  return executablePath ? { executablePath } : { channel: "chrome" };
}

// Try to load Playwright (or playwright-core). Returns
// { chromium, kind, via } or null when truly nothing is available.
// Bare ESM imports resolve relative to this file; the require fallbacks
// additionally cover $NODE_PATH entries and <cwd>/node_modules, which is
// how a dev-only install next to the caller (not in the repo) is found.
export async function loadPlaywright() {
  try {
    const mod = await import("playwright");
    const chromium = chromiumFrom(mod);
    if (chromium) return { chromium, kind: "playwright", via: "playwright" };
  } catch {}
  try {
    const mod = await import("playwright-core");
    const chromium = chromiumFrom(mod);
    if (chromium) return { chromium, kind: "playwright-core", via: "playwright-core" };
  } catch {}

  const requireFromHere = createRequire(import.meta.url);
  for (const pkg of ["playwright", "playwright-core"]) {
    try {
      const chromium = chromiumFrom(requireFromHere(pkg));
      if (chromium) return { chromium, kind: pkg, via: `require(${pkg})` };
    } catch {}
  }
  const bases = [
    ...(process.env.NODE_PATH ? process.env.NODE_PATH.split(path.delimiter).filter(Boolean) : []),
    path.join(process.cwd(), "node_modules"),
  ];
  for (const base of bases) {
    for (const pkg of ["playwright", "playwright-core"]) {
      try {
        const chromium = chromiumFrom(requireFromHere(path.join(base, pkg)));
        if (chromium) return { chromium, kind: pkg, via: path.join(base, pkg) };
      } catch {}
    }
  }
  return null;
}

async function main() {
  const arg = process.argv.slice(2).find((a) => a && !a.startsWith("-"));
  const folder = arg
    ? path.resolve(arg)
    : fileURLToPath(new URL("../assets/template", import.meta.url));

  const loaded = await loadPlaywright();
  if (!loaded) {
    console.log("ishrahly audit");
    console.log("  playwright/playwright-core: not available (optional, dev-only)");
    console.log("  To enable the browser audit, either:");
    console.log("    npm install --save-dev playwright && npx playwright install chromium");
    console.log("  or point at an existing install:");
    console.log("    NODE_PATH=/path/to/node_modules node skills/ishrahly/scripts/audit.mjs <deck-folder>");
    console.log("  playwright-core also honors $CHROME_PATH for the browser executable.");
    console.log(`    node skills/ishrahly/scripts/audit.mjs ${folder}`);
    console.log("  The structural validator does not need Playwright: npm run validate");
    process.exitCode = 0;
    return;
  }

  const launchOptions = launchOptionsFor(loaded.kind);
  const summary = {
    folder,
    url: null,
    playwright: {
      kind: loaded.kind,
      via: loaded.via,
      executablePath: launchOptions.executablePath || null,
      channel: launchOptions.channel || null,
    },
    consoleErrors: [],
    pageErrors: [],
    slidesChecked: 0,
    overflow: [],
    screenshots: [],
    ok: false,
  };

  let browser;
  try {
    const indexFile = path.join(folder, "index.html");
    if (!existsSync(indexFile)) {
      throw new Error(`missing index.html at ${indexFile}`);
    }
    const url = pathToFileURL(indexFile).href;
    summary.url = url;

    browser = await loaded.chromium.launch(launchOptions);
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    page.setDefaultTimeout(30000);

    page.on("console", (msg) => {
      if (msg.type() === "error") summary.consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => {
      summary.pageErrors.push(String(err?.message || err));
    });

    await page.goto(url, { waitUntil: "load", timeout: 30000 });
    await page.waitForTimeout(500);

    const slideCount = await page.evaluate(() => document.querySelectorAll(".slide").length);
    const shotsDir = path.join(folder, "audit-shots");

    for (let i = 0; i < Math.max(slideCount, 1); i += 1) {
      if (i > 0) {
        await page.keyboard.press("ArrowRight");
        await page.waitForTimeout(350);
      }
      // Check the active slide only: offscreen slides are not rendered at
      // their final size, and a closed quiz sheet sits translated below
      // its slide, which inflates scrollHeight (e.g. 1176 vs 720) without
      // any visible overflow. So overflow is judged by descendant rects
      // (excluding the closed sheet) against the slide rect, plus the
      // horizontal scrollWidth check; scrollHeight is still reported.
      const check = await page.evaluate((idx) => {
        const doc = document.documentElement;
        const allSlides = [...document.querySelectorAll(".slide")];
        const el = document.querySelector(".slide.is-active") || allSlides[idx] || null;
        let slideInfo = null;
        if (el) {
          const sr = el.getBoundingClientRect();
          const bad = [];
          el.querySelectorAll("*").forEach((node) => {
            if (node.closest(".quiz-sheet:not(.is-open)")) return;
            if (node.closest("svg") && node.tagName.toLowerCase() !== "svg") return;
            const b = node.getBoundingClientRect();
            if (!b.width || !b.height) return;
            if (b.bottom > sr.bottom + 1.5 || b.right > sr.right + 1.5 || b.left < sr.left - 1.5 || b.top < sr.top - 1.5) {
              bad.push((typeof node.className === "string" ? node.className : node.tagName).slice(0, 60));
            }
          });
          slideInfo = {
            index: idx,
            id: el.dataset.slideId || null,
            scrollHeight: el.scrollHeight,
            clientHeight: el.clientHeight,
            scrollWidth: el.scrollWidth,
            clientWidth: el.clientWidth,
            overflow: bad.length > 0 || el.scrollWidth > el.clientWidth + 1,
            bad: [...new Set(bad)].slice(0, 6),
          };
        }
        return {
          docOverflow: doc.scrollHeight > window.innerHeight + 1 || doc.scrollWidth > window.innerWidth + 1,
          docScrollHeight: doc.scrollHeight,
          innerHeight: window.innerHeight,
          docScrollWidth: doc.scrollWidth,
          innerWidth: window.innerWidth,
          slides: slideInfo ? [slideInfo] : [],
        };
      }, i);

      summary.slidesChecked += 1;
      const badSlides = check.slides.filter((s) => s.overflow);
      if (check.docOverflow || badSlides.length > 0) {
        summary.overflow.push({
          slide: i,
          docOverflow: check.docOverflow,
          docScrollHeight: check.docScrollHeight,
          innerHeight: check.innerHeight,
          docScrollWidth: check.docScrollWidth,
          innerWidth: check.innerWidth,
          slides: badSlides.length > 0 ? badSlides : check.slides,
        });
      }

      if (i === 0) {
        try {
          mkdirSync(shotsDir, { recursive: true });
          const shot = path.join(shotsDir, "cover.png");
          await page.screenshot({ path: shot });
          summary.screenshots.push(shot);
        } catch (err) {
          summary.screenshotError = String(err?.message || err);
        }
      }
    }
  } catch (err) {
    summary.error = String(err?.message || err);
  } finally {
    if (browser) await browser.close().catch(() => {});
  }

  summary.ok =
    !summary.error &&
    summary.consoleErrors.length === 0 &&
    summary.pageErrors.length === 0 &&
    summary.overflow.length === 0;

  try {
    writeFileSync(path.join(folder, "audit.json"), `${JSON.stringify(summary, null, 2)}\n`);
  } catch {
    // Reporting to stdout above is the primary output; ignore write failures.
  }

  console.log(JSON.stringify(summary, null, 2));
  process.exitCode = summary.ok ? 0 : 1;
}

const entry = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : "";
if (entry && entry === import.meta.url) {
  main().catch((err) => {
    console.error(`audit failed: ${err?.message || err}`);
    process.exitCode = 1;
  });
}
