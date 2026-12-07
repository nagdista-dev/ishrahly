#!/usr/bin/env node
// ishrahly — deck validator (SPEC.md §20).
// Loads content/deck.js in a node:vm sandbox, checks §20.1 errors and
// §20.2 warnings, prints the §20.3 report, exits 1 on any error.

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath, pathToFileURL } from "node:url";

export const SLIDE_TYPES = [
  "cover",
  "statement",
  "concept",
  "flow",
  "compare",
  "timeline",
  "data",
  "code",
  "trap",
  "recap",
  "sources",
];

export const THEMES = ["editorial", "studio", "paper", "night"];

// Mirrors assets/template/js/themes.js THEME_PRESETS.
export const THEME_PRESETS = {
  editorial: { palette: "paper-ink", typePair: "fraunces-inter", rhythm: "editorial", motif: "brush", motion: "calm", cover: "big-type" },
  studio: { palette: "studio-lime", typePair: "space-inter", rhythm: "technical", motif: "grid", motion: "crisp", cover: "split" },
  paper: { palette: "cobalt-paper", typePair: "fraunces-inter", rhythm: "technical", motif: "rules", motion: "crisp", cover: "number" },
  night: { palette: "night-amber", typePair: "fraunces-inter", rhythm: "cinematic", motif: "orbit", motion: "calm", cover: "diagram" },
};

// Mirrors themes.js ALLOWED / SPEC.md §11.
export const ALLOWED = {
  palette: ["paper-ink", "studio-lime", "cobalt-paper", "night-amber", "moss-clay", "plum-sand", "ocean-mist", "mono-signal"],
  typePair: ["fraunces-inter", "instrument-inter", "space-inter", "dm-serif-dm-sans", "ibm-plex-arabic", "noto-kufi-inter"],
  rhythm: ["editorial", "technical", "cinematic", "classroom"],
  motif: ["rules", "orbit", "grid", "brush", "blocks", "none"],
  motion: ["calm", "crisp", "cinematic"],
  cover: ["big-type", "split", "diagram", "quote", "number"],
};

export const QUIZ_MODES = ["inline", "none"];
export const NUMERALS = ["western", "eastern"];

// Visual types from SPEC.md §9, plus "trap" (permitted on trap slides).
export const VISUAL_TYPES = [
  "flow",
  "layers",
  "compare",
  "timeline",
  "chart",
  "code",
  "quote",
  "stat",
  "diagram",
  "none",
  "trap",
];

// Valid layout variants per slide type (SPEC.md §10).
export const LAYOUT_VARIANTS = {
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
export const VARIANTS_BY_TYPE = LAYOUT_VARIANTS;

export const TITLE_LIMITS = {
  cover: 10,
  statement: 14,
  concept: 12,
  flow: 12,
  compare: 12,
  timeline: 12,
  data: 12,
  code: 12,
  trap: 12,
  recap: 10,
  sources: 10,
};

export const BODY_LIMITS = {
  statement: 30,
  concept: 60,
  flow: 30,
  compare: 20,
  timeline: 20,
  data: 20,
  code: 20,
  trap: 50,
};

const TEACHING_TYPES = new Set(["concept", "flow", "compare", "timeline", "data", "code", "trap"]);

export function wordCount(text) {
  if (typeof text !== "string") return 0;
  return text.split(/\s+/).filter(Boolean).length;
}

export function resolveDesign(metaInput) {
  const meta = metaInput && typeof metaInput === "object" ? metaInput : {};
  const base = THEME_PRESETS[meta.theme] || THEME_PRESETS.editorial;
  const pick = (key) =>
    meta[key] && ALLOWED[key].includes(meta[key]) ? meta[key] : base[key];
  return {
    theme: typeof meta.theme === "string" && meta.theme ? meta.theme : "editorial",
    palette: pick("palette"),
    typePair: pick("typePair"),
    rhythm: pick("rhythm"),
    motif: pick("motif"),
    motion: pick("motion"),
    cover: pick("cover"),
  };
}

function hasValue(value) {
  return value !== undefined && value !== null && !(typeof value === "string" && value.trim() === "");
}

function slideLabel(slide, index) {
  return slide && typeof slide.id === "string" && slide.id
    ? `slide "${slide.id}"`
    : `slide at index ${index}`;
}

const HANDLER_RE = /\bon\w+\s*=/i;
const BLOCKED_TAG_RE = /<(script|iframe|object|embed|form|base|meta|link|frame|frameset|applet|style)[\s/>]/i;
const DANGEROUS_SCHEME_RE = /^(javascript|vbscript|livescript|mocha):/;
const DATA_IMAGE_RE = /^data:image\/(png|jpe?g|gif|webp|svg\+xml)[;,]/;
const ATTR_VALUE_RE =
  /\b(href|src|xlink:href|action|formaction|poster|cite|data|srcset)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi;

function decodeEntities(s) {
  const named = {
    tab: "\t", Tab: "\t", newline: "\n", NewLine: "\n", colon: ":", sol: "/", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'",
  };
  return s.replace(/&(#\d+|#[xX][0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]*);/g, (m, e) => {
    if (e[0] === "#") {
      const cp = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      try {
        return String.fromCodePoint(cp);
      } catch {
        return m;
      }
    }
    return named[e] ?? m;
  });
}

function normalizedSchemeValue(v) {
  return decodeEntities(v).replace(/[\u0000-\u0020\u007F]/g, "").toLowerCase();
}

const REMOTE_MEDIA_RE = /\b(src|srcset|poster)\s*=\s*(?:"(https?:\/\/[^"]*|\/\/[^"]*)"|'(https?:\/\/[^']*|\/\/[^']*)')/i;

function hasRemoteMedia(markup) {
  return REMOTE_MEDIA_RE.test(markup);
}

// Parity with render.js sanitizeMarkup(): catch what the substring denylist missed
// (slash-separated handlers, entity-obfuscated schemes, blocked elements/attrs).
function forbiddenTokens(markup) {
  const found = [];
  const lower = markup.toLowerCase();
  for (const needle of ["<script", "<iframe", "<object", "<embed", "javascript:"]) {
    if (lower.includes(needle)) found.push(needle);
  }
  if (HANDLER_RE.test(markup)) found.push("on*= attribute");
  if (BLOCKED_TAG_RE.test(markup)) found.push("blocked element");
  if (/\bping\s*=/i.test(markup)) found.push("ping attribute");
  if (/\bsrcdoc\s*=/i.test(markup)) found.push("srcdoc attribute");
  if (/attributeName\s*=\s*["']?(?:xlink:)?href/i.test(markup)) found.push("SMIL href rewrite");
  ATTR_VALUE_RE.lastIndex = 0;
  let m;
  while ((m = ATTR_VALUE_RE.exec(markup)) !== null) {
    const v = normalizedSchemeValue(m[2] ?? m[3] ?? m[4] ?? "");
    if (DANGEROUS_SCHEME_RE.test(v)) found.push("dangerous URL scheme");
    else if (v.startsWith("data:") && !DATA_IMAGE_RE.test(v)) found.push("non-image data: URL");
  }
  return [...new Set(found)];
}

export function validateDeck(deckInput) {
  const errors = [];
  const warnings = [];

  const deck = deckInput && typeof deckInput === "object" ? deckInput : null;
  const meta = deck && deck.meta && typeof deck.meta === "object" ? deck.meta : {};
  const design = resolveDesign(meta);
  const slides = deck && Array.isArray(deck.slides) ? deck.slides : null;
  const slideList = slides || [];

  if (!deck) {
    errors.push("window.ISHRAHLY_DECK not found in content/deck.js");
    return {
      errors,
      warnings,
      stats: { slides: 0, quizzes: 0, types: [], design },
    };
  }

  // --- meta (§20.1) ---
  if (!hasValue(meta.title)) errors.push("meta.title is missing");
  if (!hasValue(meta.language)) errors.push("meta.language is missing");
  if (!hasValue(meta.direction)) errors.push("meta.direction is missing");
  if (!hasValue(meta.theme)) errors.push("meta.theme is missing");

  if (hasValue(meta.theme) && !THEMES.includes(meta.theme)) {
    errors.push(`meta.theme "${meta.theme}" is not an allowed theme (${THEMES.join("|")})`);
  }
  if (hasValue(meta.direction) && meta.direction !== "ltr" && meta.direction !== "rtl") {
    errors.push(`meta.direction "${meta.direction}" must be "ltr" or "rtl"`);
  }

  for (const field of ["palette", "typePair", "rhythm", "motif", "motion", "cover"]) {
    if (hasValue(meta[field]) && !ALLOWED[field].includes(meta[field])) {
      errors.push(`meta.${field} "${meta[field]}" is not an allowed ${field} (${ALLOWED[field].join("|")})`);
    }
  }
  if (hasValue(meta.quizMode) && !QUIZ_MODES.includes(meta.quizMode)) {
    errors.push(`meta.quizMode "${meta.quizMode}" is not allowed (expected inline|none)`);
  }
  if (hasValue(meta.numerals) && !NUMERALS.includes(meta.numerals)) {
    errors.push(`meta.numerals "${meta.numerals}" is not allowed (expected western|eastern)`);
  }

  // --- slides (§20.1) ---
  if (!slides) {
    errors.push("slides is missing");
  } else if (slides.length < 3) {
    errors.push(`slides has ${slides.length} slide(s); at least 3 are required`);
  }

  if (slideList.length > 0 && slideList[0]?.type !== "cover") {
    errors.push(`first slide must be cover (got "${slideList[0]?.type}")`);
  }

  const seenIds = new Map();
  const quizMode = hasValue(meta.quizMode) ? meta.quizMode : "inline";

  slideList.forEach((slide, index) => {
    if (!slide || typeof slide !== "object") {
      errors.push(`${slideLabel(null, index)} is not an object`);
      return;
    }
    const label = slideLabel(slide, index);

    if (hasValue(slide.id)) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slide.id)) {
        errors.push(`${label}: slide id "${slide.id}" is not kebab-case`);
      }
      if (seenIds.has(slide.id)) {
        errors.push(`duplicate slide id "${slide.id}"`);
      } else {
        seenIds.set(slide.id, index);
      }
    }

    const knownType = SLIDE_TYPES.includes(slide.type);
    if (!knownType) {
      errors.push(`${label}: unknown slide type "${slide.type}"`);
    }

    if (!hasValue(slide.title)) {
      errors.push(`${label}: missing title`);
    }

    if (hasValue(slide.layout) && knownType) {
      const variants = LAYOUT_VARIANTS[slide.type] || [];
      if (!variants.includes(slide.layout)) {
        errors.push(
          `${label}: layout "${slide.layout}" is not a valid variant for type "${slide.type}" (${variants.join("|")})`,
        );
      }
    }

    // Forbidden markup in html / visual.markup.
    if (typeof slide.html === "string") {
      const found = forbiddenTokens(slide.html);
      if (found.length > 0) {
        errors.push(`${label}: html contains forbidden markup (${found.join(", ")})`);
      }
      if (hasRemoteMedia(slide.html)) {
        warnings.push(`${label}: html references remote media (offline decks need local assets)`);
      }
    }

    const visual = slide.visual;
    if (visual !== undefined && visual !== null) {
      if (typeof visual !== "object" || !VISUAL_TYPES.includes(visual.type)) {
        errors.push(`${label}: unknown visual type "${visual?.type}"`);
      } else {
        if (typeof visual.markup === "string") {
          const found = forbiddenTokens(visual.markup);
          if (found.length > 0) {
            errors.push(`${label}: visual.markup contains forbidden markup (${found.join(", ")})`);
          }
          if (hasRemoteMedia(visual.markup)) {
            warnings.push(`${label}: visual.markup references remote media (offline decks need local assets)`);
          }
        }
        if (visual.type === "chart") {
          const labelsLen = Array.isArray(visual.labels) ? visual.labels.length : -1;
          const valuesLen = Array.isArray(visual.values) ? visual.values.length : -1;
          if (labelsLen !== valuesLen) {
            errors.push(
              `${label}: chart labels (${labelsLen < 0 ? "missing" : labelsLen}) and values (${valuesLen < 0 ? "missing" : valuesLen}) length mismatch`,
            );
          }
        }
      }
    }

    if (!hasValue(slide.id)) {
      errors.push(`${label}: missing slide id (required, kebab-case)`);
    }

    // Quiz (§20.1 errors, §20.2 warnings).
    if (slide.quiz !== undefined && slide.quiz !== null) {
      if (slide.type === "cover" || slide.type === "recap" || slide.type === "sources") {
        errors.push(`${label}: quiz on a ${slide.type} slide is not allowed (teaching slides only)`);
      }
      const quiz = typeof slide.quiz === "object" ? slide.quiz : {};
      const options = Array.isArray(quiz.options) ? quiz.options : null;
      if (!options || options.length < 3 || options.length > 4) {
        errors.push(
          `${label}: quiz options must be 3-4 (got ${options ? options.length : 0})`,
        );
      }
      if (!Number.isInteger(quiz.correct) || quiz.correct < 0 || (options && quiz.correct >= options.length)) {
        errors.push(
          `${label}: quiz.correct must be an integer index into options (got ${quiz.correct})`,
        );
      }
      if (!hasValue(quiz.explanation)) {
        errors.push(`${label}: quiz is missing explanation`);
      }
      if (!hasValue(quiz.concept)) {
        errors.push(`${label}: quiz is missing concept`);
      }
      if (options) {
        options.forEach((option, optionIndex) => {
          const count = wordCount(option);
          if (count > 10) {
            warnings.push(`${label}: quiz option ${optionIndex + 1} is ${count} words (limit 10)`);
          }
        });
      }
      const explanationWords = wordCount(quiz.explanation);
      if (explanationWords > 40) {
        warnings.push(`${label}: quiz explanation is ${explanationWords} words (limit 40)`);
      }
    } else if (quizMode === "inline" && TEACHING_TYPES.has(slide.type)) {
      errors.push(`${label}: teaching slide of type "${slide.type}" requires a quiz in inline quizMode`);
    }

    // --- per-slide warnings (§20.2) ---
    const titleLimit = TITLE_LIMITS[slide.type];
    if (titleLimit && typeof slide.title === "string") {
      const count = wordCount(slide.title);
      if (count > titleLimit) {
        warnings.push(`${label}: title is ${count} words (limit ${titleLimit})`);
      }
    }

    if (slide.type === "cover" && typeof slide.subtitle === "string") {
      const count = wordCount(slide.subtitle);
      if (count > 20) {
        warnings.push(`${label}: subtitle is ${count} words (limit 20)`);
      }
    }

    const bodyLimit = BODY_LIMITS[slide.type];
    if (bodyLimit && typeof slide.body === "string") {
      const count = wordCount(slide.body);
      if (count > bodyLimit) {
        warnings.push(`${label}: body is ${count} words (limit ${bodyLimit})`);
      }
    }

    if (visual && typeof visual === "object" && visual.type === "code" && typeof visual.code === "string") {
      const codeLines = visual.code ? visual.code.split(/\r?\n/) : [];
      if (codeLines.length > 15) {
        warnings.push(`${label}: code is ${codeLines.length} lines (limit 15)`);
      }
      const longLine = codeLines.reduce((max, l) => Math.max(max, l.length), 0);
      if (longLine > 100) {
        warnings.push(
          `${label}: longest code line is ${longLine} chars; wrapped lines overflow — count wrapped lines, keep lines short`,
        );
      }
    }

    if (slide.type === "statement" && slide.layout === "full-bleed") {
      const titleWords = wordCount(slide.title);
      const bodyWords = wordCount(slide.body);
      if (titleWords > 10 || bodyWords > 20) {
        warnings.push(
          `${label}: full-bleed statement near max budget clips at desktop widths — shorten or use left/center`,
        );
      }
    }

    if (visual && typeof visual === "object") {
      if (visual.type === "flow" || visual.type === "timeline") {
        const count = Array.isArray(visual.items) ? visual.items.length : 0;
        if (count < 3 || count > 6) {
          warnings.push(`${label}: ${visual.type} visual has ${count} items (expected 3-6)`);
        }
      } else if (visual.type === "layers") {
        const count = Array.isArray(visual.items) ? visual.items.length : 0;
        if (count < 2 || count > 6) {
          warnings.push(`${label}: layers visual has ${count} items (expected 2-6)`);
        }
      }
    }

    if (slide.type === "sources") {
      const count = Array.isArray(slide.sources) ? slide.sources.length : 0;
      if (count < 3 || count > 8) {
        warnings.push(`${label}: sources slide has ${count} sources (expected 3-8)`);
      }
      if (Array.isArray(slide.sources)) {
        for (const entry of slide.sources) {
          const text = typeof entry === "string" ? entry : String(entry?.title ?? entry?.url ?? entry?.href ?? "");
          if (text.length > 120) {
            errors.push(`${label}: source entry is ${text.length} chars (limit 120)`);
          }
        }
      }
    }

    // Sources scheme parity with render.js safeHref (https-only links).
    if (Array.isArray(slide.sources)) {
      for (const entry of slide.sources) {
        if (typeof entry === "string") {
          const s = entry.trim();
          const seg = s.includes(" — ") ? s.slice(s.indexOf(" — ") + 3).trim() : s;
          if (/^[a-z][a-z0-9+.-]*:/i.test(seg) && !/^https?:\/\//i.test(seg)) {
            errors.push(`${label}: source "${seg.slice(0, 40)}…" has a non-http(s) scheme`);
          }
        } else if (entry && typeof entry === "object") {
          const url = String(entry.url ?? entry.href ?? "").trim();
          if (url && !/^https?:\/\//i.test(url)) {
            errors.push(`${label}: source url "${url.slice(0, 40)}…" is not http(s)`);
          }
        }
      }
    }
  });

  // --- deck-wide warnings (§20.2) ---
  if (slideList.length > 0) {
    const lastType = slideList[slideList.length - 1]?.type;
    if (lastType !== "sources" && lastType !== "recap") {
      warnings.push(`last slide is "${lastType}", expected "sources" or "recap"`);
    }
  }

  // More than 3 consecutive slides of the same type.
  {
    let runType = null;
    let runLen = 0;
    for (let i = 0; i <= slideList.length; i += 1) {
      const type = i < slideList.length ? slideList[i]?.type : undefined;
      if (type !== undefined && type === runType) {
        runLen += 1;
      } else {
        if (runType !== null && runLen > 3) {
          warnings.push(`${runLen} consecutive slides of type "${runType}" (limit 3)`);
        }
        runType = type ?? null;
        runLen = type === undefined ? 0 : 1;
      }
    }
  }

  // Same explicit layout more than twice in a row.
  {
    let runLayout = null;
    let runLen = 0;
    for (let i = 0; i <= slideList.length; i += 1) {
      const layout =
        i < slideList.length && hasValue(slideList[i]?.layout) ? slideList[i].layout : undefined;
      if (layout !== undefined && layout === runLayout) {
        runLen += 1;
      } else {
        if (runLayout !== null && runLen > 2) {
          warnings.push(`layout "${runLayout}" used ${runLen} times in a row (limit 2)`);
        }
        runLayout = layout ?? null;
        runLen = layout === undefined ? 0 : 1;
      }
    }
  }

  const types = [];
  for (const slide of slideList) {
    if (slide && typeof slide.type === "string" && !types.includes(slide.type)) {
      types.push(slide.type);
    }
  }

  if (slideList.length >= 10 && types.length < 5) {
    warnings.push(
      `deck has ${slideList.length} slides but only ${types.length} distinct slide types (minimum 5 for 10+ slides)`,
    );
  }

  const hasStatement = slideList.some((s) => s?.type === "statement");
  const hasFullBleed = slideList.some((s) => s?.layout === "full-bleed");
  if (!hasStatement && !hasFullBleed) {
    warnings.push(`deck has no statement slide and no full-bleed layout`);
  }

  const metaSourcesEmpty = !Array.isArray(meta.sources) || meta.sources.length === 0;
  const anySlideSources = slideList.some((s) => Array.isArray(s?.sources) && s.sources.length > 0);
  if (metaSourcesEmpty && !anySlideSources) {
    warnings.push(`no sources found: meta.sources is empty and no slide has sources`);
  }

  if (meta.quizMode === "none") {
    warnings.push(`quizMode is "none"; quizzes are disabled`);
  }

  const quizzes = slideList.filter((s) => s && typeof s === "object" && s.quiz).length;

  return {
    errors,
    warnings,
    stats: {
      slides: slideList.length,
      quizzes,
      types,
      design,
    },
  };
}

function printReport(result) {
  const { errors, warnings, stats } = result;
  const d = stats.design;
  console.log("ishrahly validate");
  console.log(`  slides: ${stats.slides}`);
  console.log(`  quizzes: ${stats.quizzes}`);
  console.log(`  types: ${stats.types.join(", ")}`);
  console.log(
    `  design: ${d.theme} / ${d.palette} / ${d.typePair} / ${d.rhythm} / ${d.motif} / ${d.motion} / ${d.cover}`,
  );
  console.log(`  errors: ${errors.length}`);
  for (const error of errors) console.log(`    - ${error}`);
  console.log(`  warnings: ${warnings.length}`);
  for (const warning of warnings) console.log(`    - ${warning}`);
}

function loadDeck(folder) {
  const file = path.join(folder, "content", "deck.js");
  if (!existsSync(file)) {
    throw new Error(`missing content/deck.js at ${file}`);
  }
  const code = readFileSync(file, "utf8");
  const sandbox = { window: {} };
  vm.runInNewContext(code, sandbox, { filename: file });
  return sandbox.window.ISHRAHLY_DECK;
}

function main() {
  const arg = process.argv.slice(2).find((a) => a && !a.startsWith("-"));
  const folder = arg
    ? path.resolve(arg)
    : fileURLToPath(new URL("../assets/template", import.meta.url));

  let result;
  try {
    result = validateDeck(loadDeck(folder));
  } catch (err) {
    result = {
      errors: [String(err?.message || err)],
      warnings: [],
      stats: { slides: 0, quizzes: 0, types: [], design: resolveDesign({}) },
    };
  }
  printReport(result);
  process.exitCode = result.errors.length > 0 ? 1 : 0;
}

const entry = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : "";
if (entry && entry === import.meta.url) {
  main();
}
