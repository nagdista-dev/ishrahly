#!/usr/bin/env node
// ishrahly — browser audit (Task 2.13, dev-only).
// If Playwright is available: launch Chromium, open the deck, collect
// console/page errors, check scroll/overflow on every slide via keyboard
// navigation, screenshot the cover, print a JSON summary (also saved to
// <deck-folder>/audit.json). Exit 1 on console errors or overflow.
// If Playwright is not installed: print instructions and exit 0.

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

async function main() {
  const arg = process.argv.slice(2).find((a) => a && !a.startsWith("-"));
  const folder = arg
    ? path.resolve(arg)
    : fileURLToPath(new URL("../assets/template", import.meta.url));

  let playwright;
  try {
    playwright = await import("playwright");
  } catch {
    console.log("ishrahly audit");
    console.log("  playwright: not available (optional, dev-only)");
    console.log("  To enable the browser audit:");
    console.log("    npm install --save-dev playwright");
    console.log("    npx playwright install chromium");
    console.log(`    node skills/ishrahly/scripts/audit.mjs ${folder}`);
    console.log("  The structural validator does not need Playwright: npm run validate");
    process.exitCode = 0;
    return;
  }

  const summary = {
    folder,
    url: null,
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

    browser = await playwright.chromium.launch();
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
      const check = await page.evaluate(() => {
        const doc = document.documentElement;
        const slides = [...document.querySelectorAll(".slide")].map((el, idx) => ({
          index: idx,
          scrollHeight: el.scrollHeight,
          clientHeight: el.clientHeight,
          scrollWidth: el.scrollWidth,
          clientWidth: el.clientWidth,
          overflow: el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1,
        }));
        return {
          docOverflow: doc.scrollHeight > window.innerHeight + 1 || doc.scrollWidth > window.innerWidth + 1,
          docScrollHeight: doc.scrollHeight,
          innerHeight: window.innerHeight,
          docScrollWidth: doc.scrollWidth,
          innerWidth: window.innerWidth,
          slides,
        };
      });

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
