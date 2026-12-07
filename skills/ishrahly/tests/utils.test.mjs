import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const UTILS_FILE = new URL("../assets/template/js/utils.js", import.meta.url);
const ICONS_FILE = new URL("../assets/template/js/icons.js", import.meta.url);

// Minimal fake DOM element, just enough for utils.el().
class FakeStyle {
  setProperty(k, v) { this[k] = v; }
}
class FakeElement {
  constructor(tag) {
    this.tagName = String(tag).toUpperCase();
    this.children = [];
    this.attributes = {};
    this.dataset = {};
    this.style = new FakeStyle();
    this.className = "";
    this._text = "";
    this._listeners = {};
  }
  set textContent(v) {
    this._text = String(v);
    this.children = [];
  }
  get textContent() {
    // Mirror the DOM: text set via textContent becomes leading text that
    // later appendChild calls add to.
    return this._text + this.children.map((c) => c.textContent ?? c.text ?? "").join("");
  }
  setAttribute(k, v) {
    this.attributes[k] = String(v);
    if (k === "class") this.className = String(v);
    if (k === "style") this.style.cssText = String(v);
  }
  getAttribute(k) {
    return k in this.attributes ? this.attributes[k] : null;
  }
  appendChild(c) {
    this.children.push(c);
    return c;
  }
  addEventListener(type, fn) {
    (this._listeners[type] ||= []).push(fn);
  }
}

function loadScripts({ matchMedia } = {}) {
  const fakeWindow = {};
  if (matchMedia) fakeWindow.matchMedia = matchMedia;
  const fakeDocument = {
    createElement: (tag) => new FakeElement(tag),
    createTextNode: (text) => ({ nodeType: 3, textContent: String(text), text: String(text) }),
  };
  const sandbox = { window: fakeWindow, document: fakeDocument, console, setTimeout, clearTimeout };
  vm.runInNewContext(readFileSync(UTILS_FILE, "utf8"), sandbox, { filename: "utils.js" });
  vm.runInNewContext(readFileSync(ICONS_FILE, "utf8"), sandbox, { filename: "icons.js" });
  return { Ishrahly: sandbox.window.Ishrahly, sandbox };
}

const { Ishrahly } = loadScripts();
const { clamp, escapeHTML, isRTL, formatNumber, debounce, prefersReducedMotion, el } = Ishrahly.utils;

test("clamp bounds values and handles NaN", () => {
  assert.equal(clamp(5, 0, 10), 5);
  assert.equal(clamp(-3, 0, 10), 0);
  assert.equal(clamp(99, 0, 10), 10);
  assert.equal(clamp("x", 2, 10), 2);
});

test("escapeHTML escapes markup-significant characters", () => {
  assert.equal(escapeHTML('<a href="x">&\''), "&lt;a href=&quot;x&quot;&gt;&amp;&#39;");
  assert.equal(escapeHTML(42), "42");
  assert.equal(escapeHTML(null), "");
});

test("isRTL recognises ar/he/fa/ur prefixes only", () => {
  for (const lang of ["ar", "ar-EG", "ar_EG", "he", "he-IL", "fa", "ur-PK"]) {
    assert.equal(isRTL(lang), true, lang);
  }
  for (const lang of ["en", "fr", "en-US", "", null, undefined]) {
    assert.equal(isRTL(lang), false, String(lang));
  }
});

test("formatNumber groups western digits and switches to eastern Arabic digits", () => {
  assert.equal(formatNumber(1234, "en"), "1,234");
  const eastern = formatNumber(1234, "en", "eastern");
  assert.match(eastern, /[١٢٣٤]/);
  assert.notEqual(eastern, formatNumber(1234, "en"));
  assert.equal(formatNumber("nope", "en"), "nope");
});

test("debounce coalesces bursts and cancel prevents the call", async () => {
  let calls = 0;
  const fn = debounce(() => { calls++; }, 20);
  fn(); fn(); fn();
  await new Promise((r) => setTimeout(r, 50));
  assert.equal(calls, 1);
  const never = debounce(() => { calls++; }, 20);
  never();
  never.cancel();
  await new Promise((r) => setTimeout(r, 50));
  assert.equal(calls, 1);
});

test("prefersReducedMotion is false without matchMedia and true with a match", () => {
  assert.equal(prefersReducedMotion(), false);
  const reduced = loadScripts({
    matchMedia: (q) => ({ matches: q.includes("reduce"), media: q }),
  }).Ishrahly.utils.prefersReducedMotion;
  assert.equal(reduced(), true);
});

test("el sets class/text/attrs safely and appends string children as text", () => {
  let clicks = 0;
  const node = el("button", {
    class: "chip active",
    text: "Hello",
    type: "button",
    "data-x": "1",
    style: "--i:2",
    dataset: { slideId: "cover" },
    onclick: () => { clicks++; },
  }, [" ", el("span", { text: "world" })]);

  assert.equal(node.tagName, "BUTTON");
  assert.equal(node.className, "chip active");
  assert.equal(node.getAttribute("type"), "button");
  assert.equal(node.getAttribute("data-x"), "1");
  assert.equal(node.getAttribute("style"), "--i:2");
  assert.equal(node.dataset.slideId, "cover");
  assert.match(node.textContent, /Hello/);
  assert.match(node.textContent, /world/);
  assert.equal(node.children[0].nodeType, 3);
  assert.equal(node._listeners.click.length, 1);
  node._listeners.click[0]();
  assert.equal(clicks, 1);
});

test("icons: exactly the 20 specified SVGs at 24x24 currentColor", () => {
  const expected = [
    "arrow-left", "arrow-right", "check", "x", "grid", "expand", "help",
    "close", "chevron-down", "spark", "book", "code", "chart", "clock",
    "layers", "target", "lightbulb", "warning", "quote", "link",
  ];
  assert.deepEqual(Object.keys(Ishrahly.icons).sort(), expected.slice().sort());
  for (const name of expected) {
    const svg = Ishrahly.icons[name];
    assert.match(svg, /^<svg /, name);
    assert.match(svg, /width="24" height="24" viewBox="0 0 24 24"/, name);
    assert.match(svg, /stroke="currentColor"/, name);
    assert.match(svg, /fill="none"/, name);
    assert.match(svg, /aria-hidden="true"/, name);
    assert.match(svg, /focusable="false"/, name);
  }
  assert.match(Ishrahly.icon("check", 18), /width="18" height="18"/);
  assert.equal(Ishrahly.icon("check"), Ishrahly.icons.check);
  assert.equal(Ishrahly.icon("does-not-exist"), "");
});
