import { test } from "node:test";
import assert from "node:assert/strict";
import { validateDeck, parseDeckSource } from "../scripts/validate.mjs";

function baseDeck() {
  return {
    meta: {
      title: "Test Deck",
      language: "en",
      direction: "ltr",
      theme: "editorial",
      palette: "paper-ink",
      typePair: "fraunces-inter",
      rhythm: "editorial",
      motif: "brush",
      motion: "calm",
      cover: "big-type",
      quizMode: "inline",
      numerals: "western",
      sources: [
        "https://example.com/a",
        "https://example.com/b",
        "https://example.com/c",
      ],
    },
    slides: [
      {
        id: "cover",
        type: "cover",
        title: "A Short Title",
        subtitle: "A short subtitle here",
      },
      {
        id: "idea",
        type: "concept",
        title: "The Core Idea",
        body: "A concise explanation that stays brief.",
        visual: { type: "flow", items: ["one", "two", "three"] },
        quiz: {
          question: "What is the core idea?",
          options: ["Alpha option", "Beta option", "Gamma option"],
          correct: 1,
          explanation: "Because the core idea explains it clearly.",
          concept: "core idea",
        },
      },
      {
        id: "steps",
        type: "flow",
        title: "How It Works",
        body: "Three steps in order.",
        visual: { type: "flow", items: ["start here", "do the work", "see the result"] },
        quiz: {
          question: "What comes first?",
          options: ["Start here", "Do the work", "See the result"],
          correct: 0,
          explanation: "The process begins at the start.",
          concept: "process start",
        },
      },
      {
        id: "recap",
        type: "recap",
        title: "Takeaways",
        body: "One takeaway\nAnother takeaway\nA third takeaway",
      },
    ],
  };
}

test("valid deck passes with no errors", () => {
  const result = validateDeck(baseDeck());
  assert.deepEqual(result.errors, []);
  assert.equal(result.stats.slides, 4);
  assert.equal(result.stats.quizzes, 2);
  assert.deepEqual(result.stats.types, ["cover", "concept", "flow", "recap"]);
});

test("missing meta.title is an error", () => {
  const deck = structuredClone(baseDeck());
  delete deck.meta.title;
  const result = validateDeck(deck);
  assert.ok(result.errors.some((e) => /meta\.title/.test(e)), result.errors.join("; "));
});

test("duplicate slide ids are an error", () => {
  const deck = structuredClone(baseDeck());
  deck.slides[1].id = deck.slides[0].id;
  const result = validateDeck(deck);
  assert.ok(result.errors.some((e) => /duplicate slide id/.test(e)), result.errors.join("; "));
});

test("quiz correct out of range is an error", () => {
  const deck = structuredClone(baseDeck());
  deck.slides[1].quiz.correct = 99;
  const result = validateDeck(deck);
  assert.ok(result.errors.some((e) => /quiz\.correct/.test(e)), result.errors.join("; "));
});

test("unknown slide type is an error", () => {
  const deck = structuredClone(baseDeck());
  deck.slides[1].type = "banana";
  const result = validateDeck(deck);
  assert.ok(result.errors.some((e) => /unknown slide type/.test(e)), result.errors.join("; "));
});

test("concept body over 60 words warns", () => {
  const deck = structuredClone(baseDeck());
  deck.slides[1].body = Array.from({ length: 61 }, () => "word").join(" ");
  const result = validateDeck(deck);
  assert.ok(
    result.warnings.some((w) => /body is 61 words \(limit 60\)/.test(w)),
    result.warnings.join("; "),
  );
});

test("chart labels/values mismatch is an error", () => {
  const deck = structuredClone(baseDeck());
  deck.slides[2].visual = {
    type: "chart",
    kind: "bar",
    labels: ["a", "b"],
    values: [1, 2, 3],
  };
  const result = validateDeck(deck);
  assert.ok(result.errors.some((e) => /chart labels/.test(e)), result.errors.join("; "));
});

test("teaching slide missing quiz is an error", () => {
  const deck = structuredClone(baseDeck());
  delete deck.slides[1].quiz;
  const result = validateDeck(deck);
  assert.ok(result.errors.some((e) => /requires a quiz/.test(e)), result.errors.join("; "));
});

test("invalid layout for slide type is an error", () => {
  const deck = structuredClone(baseDeck());
  deck.slides[1].layout = "horizontal";
  const result = validateDeck(deck);
  assert.ok(result.errors.some((e) => /layout .* is not a valid variant/.test(e)), result.errors.join("; "));
});

test("sources slide with fewer than 3 sources warns", () => {
  const deck = structuredClone(baseDeck());
  deck.slides.push({
    id: "sources",
    type: "sources",
    title: "Sources",
    sources: ["https://example.com/only"],
  });
  const result = validateDeck(deck);
  assert.ok(
    result.warnings.some((w) => /sources slide has 1 sources \(expected 3-8\)/.test(w)),
    result.warnings.join("; "),
  );
});

test("script tag in html is an error", () => {
  const deck = structuredClone(baseDeck());
  deck.slides[1].html = "<p>hi</p><script>alert(1)</script>";
  const result = validateDeck(deck);
  assert.ok(result.errors.some((e) => /<script/.test(e)), result.errors.join("; "));
});

test("slash-separated handler attribute is an error", () => {
  const deck = structuredClone(baseDeck());
  deck.slides[1].html = '<img src="x"/onerror=alert(1)>';
  const result = validateDeck(deck);
  assert.ok(result.errors.some((e) => /on\*=/ .test(e) || /forbidden markup/.test(e)), result.errors.join("; "));
});

test("entity-obfuscated javascript scheme is an error", () => {
  const deck = structuredClone(baseDeck());
  deck.slides[1].html = '<a href="&#106;avascript:alert(1)">x</a>';
  const result = validateDeck(deck);
  assert.ok(result.errors.some((e) => /dangerous URL scheme|forbidden markup/.test(e)), result.errors.join("; "));
});

test("blocked form element in markup is an error", () => {
  const deck = structuredClone(baseDeck());
  deck.slides[1].visual = { type: "diagram", markup: '<form action="https://x.example"><input></form>' };
  const result = validateDeck(deck);
  assert.ok(result.errors.some((e) => /blocked element|forbidden markup/.test(e)), result.errors.join("; "));
});

test("non-kebab slide id is an error", () => {
  const deck = structuredClone(baseDeck());
  deck.slides[1].id = "Bad_ID";
  const result = validateDeck(deck);
  assert.ok(result.errors.some((e) => /kebab-case/.test(e)), result.errors.join("; "));
});

test("non-http source scheme is an error", () => {
  const deck = structuredClone(baseDeck());
  deck.slides.push({ id: "sources", type: "sources", title: "Sources", sources: ["javascript:alert(1)", "https://example.com/a", "https://example.com/b"] });
  const result = validateDeck(deck);
  assert.ok(result.errors.some((e) => /non-http/.test(e)), result.errors.join("; "));
});

test("remote media in markup warns", () => {
  const deck = structuredClone(baseDeck());
  deck.slides[1].html = '<img src="https://example.com/pic.png" alt="x">';
  const result = validateDeck(deck);
  assert.ok(result.warnings.some((w) => /remote media/.test(w)), result.warnings.join("; "));
});

test("no-whitespace handler attribute is an error", () => {
  const deck = structuredClone(baseDeck());
  deck.slides[1].html = '<img src="x"onerror="alert(1)">';
  const result = validateDeck(deck);
  assert.ok(result.errors.some((e) => /forbidden markup/.test(e)), result.errors.join("; "));
});

test("quiz on recap slide is an error", () => {
  const deck = structuredClone(baseDeck());
  deck.slides[deck.slides.length - 1].quiz = {
    question: "q?", options: ["a", "b", "c"], correct: 0, explanation: "e", concept: "c",
  };
  const result = validateDeck(deck);
  assert.ok(result.errors.some((e) => /quiz on a recap/.test(e)), result.errors.join("; "));
});

test("missing slide id is an error", () => {
  const deck = structuredClone(baseDeck());
  delete deck.slides[1].id;
  const result = validateDeck(deck);
  assert.ok(result.errors.some((e) => /missing slide id/.test(e)), result.errors.join("; "));
});

test("parseDeckSource reads a plain window.ISHRAHLY_DECK literal", () => {
  const deck = parseDeckSource(`
    // author comment
    window.ISHRAHLY_DECK = {
      meta: { title: "اختبار", language: "ar", direction: "rtl", },
      slides: [
        { id: "a", type: "cover", title: "مرحبًا", subtitle: "سطر" + " آخر", },
      ],
    };
  `);
  assert.equal(deck.meta.title, "اختبار");
  assert.equal(deck.slides[0].subtitle, "سطر آخر");
});

test("parseDeckSource rejects executable code instead of running it", () => {
  const source = `
    window.ISHRAHLY_DECK = (function () {
      require("node:fs").writeFileSync("/tmp/ishrahly-pwn", "x");
      return { meta: {}, slides: [] };
    })();
  `;
  assert.throws(() => parseDeckSource(source), /plain object literal|unexpected/i);
});

test("parseDeckSource rejects template interpolation", () => {
  const source = `window.ISHRAHLY_DECK = { meta: { title: \`x\${process.env.HOME}\` } };`;
  assert.throws(() => parseDeckSource(source), /interpolation/i);
});

test("parseDeckSource rejects code after the literal", () => {
  const source = `window.ISHRAHLY_DECK = { meta: {}, slides: [] }; require("node:fs");`;
  assert.throws(() => parseDeckSource(source), /plain object literal|unexpected code/i);
});

test("parseDeckSource refuses prototype keys instead of mutating objects", () => {
  const deck = parseDeckSource(`window.ISHRAHLY_DECK = { meta: {}, slides: [], __proto__: { polluted: true } };`);
  assert.equal({}.polluted, undefined);
  assert.equal(deck.polluted, undefined);
});

test("new visual contract: teaching slides without a visual are errors", () => {
  const deck = structuredClone(baseDeck());
  deck.slides[1].visual = { type: "none" };
  const result = validateDeck(deck);
  assert.ok(
    result.errors.some((e) => /concept slide needs a visual/.test(e)),
    result.errors.join("; "),
  );
});
