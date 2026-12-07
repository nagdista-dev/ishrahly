import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { findChromiumExecutable, launchOptionsFor } from "../scripts/audit.mjs";

test("findChromiumExecutable honors an existing CHROME_PATH", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "ishrahly-audit-"));
  const fakeChrome = path.join(dir, "chrome");
  writeFileSync(fakeChrome, "");
  assert.equal(findChromiumExecutable({ CHROME_PATH: fakeChrome }, dir), fakeChrome);
});

test("findChromiumExecutable falls through a bogus CHROME_PATH to null", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "ishrahly-audit-"));
  assert.equal(
    findChromiumExecutable({ CHROME_PATH: path.join(dir, "nope") }, dir),
    null,
  );
});

test("launchOptionsFor: playwright-core without a local binary uses channel chrome", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "ishrahly-audit-"));
  assert.deepEqual(launchOptionsFor("playwright-core", {}, dir), { channel: "chrome" });
  assert.deepEqual(launchOptionsFor("playwright", {}, dir), {});
});
