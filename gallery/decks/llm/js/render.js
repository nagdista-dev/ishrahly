/* ishrahly render — classic script, attaches to window.Ishrahly.render.
   Load-time code must NOT touch `document` (Node vm tests load this file
   with only a fake `window` and exercise the pure helpers). DOM access is
   lazy, inside functions.
   DOM contract matches css/layouts.css + tests/layouts-test.html (M1). */
window.Ishrahly = window.Ishrahly || {};

(function () {
  var Ishrahly = window.Ishrahly;

  /* ---------- pure data ---------- */

  var VARIANTS = {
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
    sources: ["list", "two-column"]
  };

  var DEFAULT_VARIANTS = {
    cover: "big-type",
    statement: "left",
    concept: "split-right",
    flow: "horizontal",
    compare: "two-column",
    timeline: "horizontal",
    data: "stat",
    code: "full",
    trap: "before-after",
    recap: "cards",
    sources: "list"
  };

  /* Rhythm preference map (SPEC §11.3). Deterministic: no rotation needed;
     `annotated` (data), `cycle` (flow), `definition` (concept) and the
     cover treatments are never chosen automatically here. */
  var RHYTHM_PREFS = {
    editorial: {
      statement: "left", flow: "horizontal", compare: "two-column",
      timeline: "horizontal", code: "split", trap: "before-after",
      recap: "list", sources: "list"
    },
    technical: {
      statement: "left", flow: "vertical", compare: "matrix",
      timeline: "milestones", code: "full", trap: "myth-fact",
      recap: "cards", sources: "two-column"
    },
    cinematic: {
      statement: "full-bleed", flow: "horizontal", compare: "two-column",
      timeline: "horizontal", code: "full", trap: "crossed-out",
      recap: "cards", sources: "list"
    },
    classroom: {
      statement: "center", flow: "vertical", compare: "two-column",
      timeline: "vertical", code: "split", trap: "before-after",
      recap: "three-up", sources: "list"
    }
  };

  var FALLBACK_DESIGN = {
    palette: "paper-ink", typePair: "fraunces-inter", rhythm: "editorial",
    motif: "brush", motion: "calm", cover: "big-type"
  };

  var STRINGS = {
    en: {
      quizBar: "Check your understanding · 1 question",
      quizLabel: "Check your understanding",
      close: "Close",
      tryAgain: "Try again",
      next: "Next slide",
      notQuite: "Not quite — try again.",
      lesson: "Lesson"
    },
    ar: {
      quizBar: "اختبر فهمك · سؤال واحد",
      quizLabel: "اختبر فهمك",
      close: "إغلاق",
      tryAgain: "حاول مرة أخرى",
      next: "الشريحة التالية",
      notQuite: "ليس صحيحًا تمامًا — حاول مرة أخرى.",
      lesson: "درس"
    }
  };

  var TRAP_LABELS = {
    en: {
      "before-after": ["What people think", "What's actually happening"],
      "myth-fact": ["Myth", "Fact"],
      "crossed-out": ["The assumption", "The correction"]
    },
    ar: {
      "before-after": ["ما يظنه الناس", "ما يحدث فعليًا"],
      "myth-fact": ["خرافة", "حقيقة"],
      "crossed-out": ["الافتراض", "التصحيح"]
    }
  };

  function isArLang(lang) {
    return /^ar($|[-_])/i.test(String(lang || ""));
  }

  function tFor(lang, key) {
    var table = isArLang(lang) ? STRINGS.ar : STRINGS.en;
    return table[key] || STRINGS.en[key] || key;
  }

  // Small shared i18n helper for quiz.js / deck.js (optional consumers).
  Ishrahly.t = function (key, lang) {
    var l = lang;
    if (!l && typeof document !== "undefined" && document.documentElement) {
      l = document.documentElement.lang || document.documentElement.getAttribute("lang");
    }
    return tFor(l, key);
  };

  /* ---------- pure variant picking ---------- */

  /**
   * pickVariant(slide, index, design) — pure, deterministic, no DOM.
   * design = { rhythm, cover } (a resolved design, or meta-like object).
   * 1. explicit slide.layout wins when valid for the type.
   * 2. cover -> design.cover (else big-type).
   * 3. data -> derived from visual: stat, or chart kind bar|line.
   *    `annotated` is never picked automatically.
   * 4. concept -> alternate split-right / split-left by index parity.
   * 5. others -> rhythm preference map, else the DEFAULT_VARIANTS entry.
   */
  function pickVariant(slide, index, design) {
    slide = slide || {};
    var idx = Number(index) || 0;
    design = design || {};
    var type = slide.type;
    var allowed = VARIANTS[type];
    if (!allowed) return slide.layout ? String(slide.layout) : "";
    if (slide.layout && allowed.indexOf(slide.layout) !== -1) return slide.layout;

    if (type === "cover") {
      var cover = design.cover;
      if (cover && allowed.indexOf(cover) !== -1) return cover;
      return DEFAULT_VARIANTS.cover;
    }
    if (type === "concept") {
      return idx % 2 === 0 ? "split-right" : "split-left";
    }
    if (type === "data") {
      var v = slide.visual;
      if (v && v.type === "stat") return "stat";
      if (v && v.type === "chart") {
        if (v.kind === "line") return "line";
        if (v.kind === "bar") return "bar";
        return "bar";
      }
      return "stat";
    }
    var prefs = RHYTHM_PREFS[design.rhythm] || RHYTHM_PREFS.editorial;
    var preferred = prefs[type];
    if (preferred && allowed.indexOf(preferred) !== -1) return preferred;
    return DEFAULT_VARIANTS[type] || allowed[0];
  }

  /* ---------- pure chart geometry (SPEC: start at zero) ---------- */

  var CHART_W = 640, CHART_H = 300;
  var CHART_LEFT = 48, CHART_RIGHT = 620, CHART_AXIS_Y = 260, CHART_TOP = 40;

  function chartMax(values) {
    var m = 0;
    (values || []).forEach(function (v) {
      var n = Number(v);
      if (!Number.isNaN(n) && n > m) m = n;
    });
    return m;
  }

  function round1(n) { return Math.round(n * 10) / 10; }

  function chartBars(values) {
    var vals = (values || []).map(function (v) { return Number(v) || 0; });
    var n = vals.length;
    if (!n) return [];
    var max = chartMax(vals);
    var denom = max > 0 ? max : 1;
    var plotW = CHART_RIGHT - CHART_LEFT;
    var plotH = CHART_AXIS_Y - CHART_TOP;
    var slot = plotW / n;
    var width = Math.max(4, Math.min(70, Math.floor(slot * 0.58)));
    return vals.map(function (v, i) {
      var h = (v / denom) * plotH;
      var x = CHART_LEFT + slot * i + (slot - width) / 2;
      return {
        x: round1(x), y: round1(CHART_AXIS_Y - h),
        width: width, height: round1(h), value: v, index: i
      };
    });
  }

  function chartPoints(values) {
    var vals = (values || []).map(function (v) { return Number(v) || 0; });
    var n = vals.length;
    if (!n) return [];
    var max = chartMax(vals);
    var denom = max > 0 ? max : 1;
    var plotH = CHART_AXIS_Y - CHART_TOP;
    var x0 = 70, x1 = 600;
    return vals.map(function (v, i) {
      var x = n === 1 ? (x0 + x1) / 2 : x0 + (i * (x1 - x0)) / (n - 1);
      var y = CHART_AXIS_Y - (v / denom) * plotH;
      return { x: round1(x), y: round1(y), value: v, index: i };
    });
  }

  /* ---------- DOM helpers (lazy; only called in a browser) ---------- */

  function utils() {
    return Ishrahly.utils || {};
  }
  function el() {
    var u = utils();
    if (typeof u.el === "function") return u.el.apply(null, arguments);
    throw new Error("ishrahly: utils.el is not loaded (load js/utils.js before js/render.js)");
  }

  var SVG_NS = "http://www.w3.org/2000/svg";
  function svgEl(tag, attrs, text) {
    var node;
    if (typeof document !== "undefined" && typeof document.createElementNS === "function") {
      node = document.createElementNS(SVG_NS, tag);
    } else {
      node = document.createElement(tag);
    }
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v == null || v === false) return;
        if (k === "class") node.setAttribute("class", String(v));
        else node.setAttribute(k, String(v));
      });
    }
    if (text != null) node.textContent = String(text);
    return node;
  }

  function pad2(n) { return String(n).padStart(2, "0"); }

  function resolveDesign(meta) {
    if (typeof Ishrahly.resolveDesign === "function") return Ishrahly.resolveDesign(meta || {});
    var base = (Ishrahly.THEME_PRESETS && Ishrahly.THEME_PRESETS[meta && meta.theme]) || FALLBACK_DESIGN;
    var out = {};
    Object.keys(FALLBACK_DESIGN).forEach(function (k) { out[k] = (meta && meta[k]) || base[k] || FALLBACK_DESIGN[k]; });
    return out;
  }

  function itemText(item) {
    if (item == null) return "";
    if (typeof item === "string" || typeof item === "number") return String(item);
    return String(item.label || item.title || item.text || item.name || "");
  }

  function formatChartValue(v, meta, unit) {
    var u = utils();
    var text;
    if (typeof u.formatNumber === "function") {
      var lang = (meta && meta.language) || (typeof document !== "undefined" && document.documentElement ? document.documentElement.lang : "en");
      var numerals = meta && meta.numerals;
      text = u.formatNumber(v, lang, numerals);
    } else {
      text = String(v);
    }
    return unit ? text + unit : text;
  }

  function safeHref(url) {
    var s = String(url || "").trim();
    return /^https?:\/\//i.test(s) ? s : "";
  }

  /* ---------- trusted-markup sanitizer (defense in depth) ----------
     slide.html and visual.markup are authored strings. They are parsed in an
     inert DOMParser document first (no scripts run, no images load), then
     sanitized, then imported as nodes. Parsing inert first closes the window
     where an event handler or image in a detached innerHTML subtree could
     fire before the sanitizer ran. It is NOT a general HTML sanitizer:
     https links and inline styles from authored content remain, by design. */
  var BLOCKED_MARKUP_TAGS = {
    script: 1, iframe: 1, object: 1, embed: 1, form: 1, base: 1,
    meta: 1, link: 1, frame: 1, frameset: 1, applet: 1, style: 1
  };
  var URL_MARKUP_ATTRS = {
    href: 1, src: 1, srcset: 1, action: 1, formaction: 1, poster: 1, cite: 1,
    data: 1, background: 1, longdesc: 1, dynsrc: 1, lowsrc: 1, "xlink:href": 1
  };

  function sanitizeMarkup(root) {
    if (!root || typeof root.querySelectorAll !== "function") return root;
    var nodes = root.querySelectorAll("*");
    Array.prototype.forEach.call(nodes, function (node) {
      var tag = String(node.localName || node.tagName || "").toLowerCase();
      if (BLOCKED_MARKUP_TAGS[tag]) {
        if (node.parentNode) node.parentNode.removeChild(node);
        return;
      }
      // SMIL rewriting href can smuggle a javascript: URL past attribute checks.
      if ((tag === "animate" || tag === "set" || tag === "animatetransform" || tag === "animatemotion") &&
          typeof node.getAttribute === "function") {
        var target = String(node.getAttribute("attributeName") || "").toLowerCase();
        if (target === "href" || target === "xlink:href") {
          if (node.parentNode) node.parentNode.removeChild(node);
          return;
        }
      }
      if (typeof node.getAttributeNames !== "function") return;
      node.getAttributeNames().forEach(function (name) {
        var lower = String(name).toLowerCase();
        if (lower.indexOf("on") === 0 || lower === "srcdoc" || lower === "ping") {
          node.removeAttribute(name);
          return;
        }
        if (URL_MARKUP_ATTRS[lower]) {
          var raw = String(node.getAttribute(name) || "");
          // Browsers strip tab/LF/CR anywhere in URLs and entity-decode the
          // attribute before scheme parsing; mirror that before testing.
          var normalized = raw.replace(/[\u0000-\u0020\u007f]/g, "").toLowerCase();
          if (/^(javascript|vbscript|livescript|mocha):/.test(normalized)) {
            node.removeAttribute(name);
          } else if (normalized.indexOf("data:") === 0 &&
                     !/^data:image\/(png|jpe?g|gif|webp|svg\+xml)[;,]/.test(normalized)) {
            node.removeAttribute(name);
          }
        } else if (lower === "style") {
          var styleVal = String(node.getAttribute(name) || "");
          // Inline styles may not run code, but url() can still load a remote
          // resource. Authored diagrams can use presentation attributes.
          if (/(javascript:|expression\s*\(|url\s*\()/i.test(styleVal)) node.removeAttribute(name);
        }
      });
    });
    return root;
  }

  function parseTrustedMarkup(markup) {
    var text = String(markup == null ? "" : markup);
    if (!text.trim()) return null;
    if (typeof DOMParser === "undefined") return null;
    var doc = new DOMParser().parseFromString(text, "text/html");
    if (!doc || !doc.body) return null;
    sanitizeMarkup(doc.body);
    return doc.body;
  }

  function importMarkup(target, markup) {
    var body = parseTrustedMarkup(markup);
    if (!body) return target;
    var nodes = Array.prototype.slice.call(body.childNodes);
    nodes.forEach(function (node) {
      try {
        target.appendChild(document.importNode(node, true));
      } catch (e) {
        target.appendChild(node);
      }
    });
    return target;
  }

  function sourceEntryText(entry) {
    if (entry == null) return "";
    if (typeof entry === "string") return entry;
    if (typeof entry === "object") return String(entry.title || entry.url || entry.href || "");
    return String(entry);
  }

  /* Text visuals (flow/layers/compare/timeline/trap) deliberately get NO
     role="img": their steps/labels are real text that assistive tech should
     read, matching tests/layouts-test.html. Only charts collapse to an
     image role, on the <svg>, with values spelled into its aria-label. */

  /* ---------- visual builders ---------- */

  function buildFlow(visual, context) {
    var viz = el("div", { class: "viz viz--flow" });
    var items = Array.isArray(visual.items) ? visual.items : [];
    var olAttrs = { class: "flow" };
    if (visual.direction) olAttrs.dir = visual.direction;
    var ol = el("ol", olAttrs);
    items.forEach(function (item, i) {
      var li = el("li", {
        class: "flow__step",
        style: "--i:" + i + "; --n:" + items.length
      }, [
        el("span", { class: "flow__num", text: pad2(i + 1) }),
        el("span", { class: "flow__label", text: itemText(item) })
      ]);
      ol.appendChild(li);
    });
    viz.appendChild(ol);
    return viz;
  }

  function buildLayers(visual, context) {
    var viz = el("div", { class: "viz viz--layers" });
    var ul = el("ul", { class: "layers" });
    (Array.isArray(visual.items) ? visual.items : []).forEach(function (item) {
      var children = [el("span", { class: "layers__label", text: itemText(item) })];
      var detail = item && typeof item === "object" ? (item.detail || "") : "";
      if (detail) children.push(el("span", { class: "layers__detail", text: String(detail) }));
      ul.appendChild(el("li", { class: "layers__item" }, children));
    });
    viz.appendChild(ul);
    return viz;
  }

  function compareSide(side, sideClass) {
    side = side || {};
    var col = el("div", { class: "compare__side " + sideClass });
    col.appendChild(el("h3", { class: "compare__title", text: String(side.title || "") }));
    var ul = el("ul", { class: "compare__items" });
    (Array.isArray(side.items) ? side.items : []).forEach(function (item) {
      ul.appendChild(el("li", { text: itemText(item) }));
    });
    col.appendChild(ul);
    return col;
  }

  function buildCompare(visual, context) {
    var viz = el("div", { class: "viz viz--compare" });
    var wrap = el("div", { class: "compare" });
    wrap.appendChild(compareSide(visual.left, "compare__side--left"));
    wrap.appendChild(compareSide(visual.right, "compare__side--right"));
    if (Array.isArray(visual.criteria) && visual.criteria.length) {
      var crit = el("div", { class: "compare__criteria" });
      visual.criteria.forEach(function (c) {
        crit.appendChild(el("span", { class: "compare__criterion", text: itemText(c) }));
      });
      wrap.appendChild(crit);
    }
    viz.appendChild(wrap);
    return viz;
  }

  function buildTimeline(visual, context) {
    var viz = el("div", { class: "viz viz--timeline" });
    var ol = el("ol", { class: "timeline" });
    (Array.isArray(visual.items) ? visual.items : []).forEach(function (item) {
      item = item || {};
      var children = [
        el("span", { class: "timeline__date", text: String(item.date || item.year || "") }),
        el("span", { class: "timeline__label", text: String(item.label || item.title || itemText(item)) })
      ];
      var detail = item.detail || "";
      if (detail) children.push(el("span", { class: "timeline__detail", text: String(detail) }));
      ol.appendChild(el("li", { class: "timeline__item" }, children));
    });
    viz.appendChild(ol);
    return viz;
  }

  function buildChart(visual, context) {
    var viz = el("div", { class: "viz viz--chart" });
    var meta = context && (context.meta || (context.deck && context.deck.meta));
    var labels = Array.isArray(visual.labels) ? visual.labels : [];
    var values = Array.isArray(visual.values) ? visual.values : [];
    var kind = visual.kind === "line" ? "line" : "bar";
    var unit = visual.unit || "";
    var slide = context && context.slide;

    var chartDiv = el("div", { class: "chart" });
    var svg = svgEl("svg", { viewBox: "0 0 " + CHART_W + " " + CHART_H });
    var explicitLabel = visual.ariaLabel ||
      (context && context.ariaLabel) ||
      (slide && slide.ariaLabel);
    var labelText = explicitLabel ||
      ((slide && slide.title ? String(slide.title) + ". " : "") +
        (kind === "line" ? "Line chart: " : "Bar chart: ") +
        labels.map(function (l, i) {
          return String(l) + " " + (values[i] == null ? "" : formatChartValue(values[i], meta, unit));
        }).join(", "));
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", String(labelText));

    // 4 grid lines above the axis, plus the axis itself, with value labels
    // so the chart carries a scale instead of floating bars.
    var maxValue = chartMax(values);
    [0.25, 0.5, 0.75, 1].forEach(function (f) {
      var y = CHART_AXIS_Y - f * (CHART_AXIS_Y - CHART_TOP);
      svg.appendChild(svgEl("line", { class: "chart__grid", x1: CHART_LEFT, y1: round1(y), x2: CHART_RIGHT, y2: round1(y) }));
      svg.appendChild(svgEl("text", {
        class: "chart__axis-label",
        x: CHART_LEFT - 10,
        y: round1(y + 4),
        "text-anchor": "end"
      }, formatChartValue(round1(maxValue * f), meta, unit)));
    });
    svg.appendChild(svgEl("line", { class: "chart__axis", x1: CHART_LEFT, y1: CHART_AXIS_Y, x2: CHART_RIGHT, y2: CHART_AXIS_Y }));
    svg.appendChild(svgEl("text", {
      class: "chart__axis-label", x: CHART_LEFT - 10, y: CHART_AXIS_Y + 4, "text-anchor": "end"
    }, formatChartValue(0, meta, unit)));

    var highlights = [];
    if (Array.isArray(visual.highlight)) highlights = visual.highlight.slice();
    else if (typeof visual.highlight === "number") highlights = [visual.highlight];

    if (kind === "bar") {
      chartBars(values).forEach(function (b, i) {
        var cls = "chart__bar" + (highlights.indexOf(i) !== -1 ? " is-highlight" : "");
        var rect = svgEl("rect", { class: cls, x: b.x, y: b.y, width: b.width, height: b.height });
        var title = svgEl("title", null, String(labels[i] || "") + ": " + formatChartValue(b.value, meta, unit));
        rect.appendChild(title);
        svg.appendChild(rect);
      });
      chartBars(values).forEach(function (b, i) {
        var cx = b.x + b.width / 2;
        svg.appendChild(svgEl("text", { class: "chart__value", x: round1(cx), y: Math.max(12, round1(b.y - 10)), "text-anchor": "middle" }, formatChartValue(b.value, meta, unit)));
        svg.appendChild(svgEl("text", { class: "chart__label", x: round1(cx), y: CHART_AXIS_Y + 20, "text-anchor": "middle" }, String(labels[i] || "")));
      });
    } else {
      var pts = chartPoints(values);
      if (pts.length) {
        var points = pts.map(function (p) { return p.x + "," + p.y; }).join(" ");
        svg.appendChild(svgEl("polyline", { class: "chart__line", points: points }));
        pts.forEach(function (p, i) {
          var attrs = { class: "chart__dot", cx: p.x, cy: p.y, r: 4 };
          svg.appendChild(svgEl("circle", attrs));
          svg.appendChild(svgEl("text", { class: "chart__label", x: p.x, y: CHART_AXIS_Y + 20, "text-anchor": "middle" }, String(labels[i] || "")));
          void highlights;
        });
      }
    }

    chartDiv.appendChild(svg);
    viz.appendChild(chartDiv);

    var source = visual.source || visual.caption || "";
    if (source) viz.appendChild(el("p", { class: "chart__source", text: String(source) }));
    return viz;
  }

  function buildStat(visual) {
    var viz = el("div", { class: "viz viz--stat" });
    var stat = el("div", { class: "stat" });
    stat.appendChild(el("span", { class: "stat__value", text: String(visual.value == null ? "" : visual.value) }));
    if (visual.label != null && String(visual.label) !== "") {
      stat.appendChild(el("span", { class: "stat__label", text: String(visual.label) }));
    }
    if (visual.detail) stat.appendChild(el("span", { class: "stat__detail", text: String(visual.detail) }));
    viz.appendChild(stat);
    return viz;
  }

  function buildCode(visual) {
    var viz = el("div", { class: "viz viz--code" });
    var codeText = Array.isArray(visual.code) ? visual.code.join("\n") : String(visual.code || "");
    var lines = codeText.split("\n");
    var highlights = Array.isArray(visual.highlights) ? visual.highlights : [];
    var pre = el("pre", { class: "code__block", dir: "ltr" });
    var code = el("code");
    lines.forEach(function (line, i) {
      var cls = "code__line" + (highlights.indexOf(i + 1) !== -1 ? " is-highlight" : "");
      code.appendChild(el("span", { class: cls }, [
        el("span", { class: "code__num", text: String(i + 1) }),
        el("span", { class: "code__text", text: line })
      ]));
    });
    pre.appendChild(code);
    viz.appendChild(pre);
    if (visual.caption) viz.appendChild(el("p", { class: "code__caption", text: String(visual.caption) }));
    return viz;
  }

  function buildQuote(visual) {
    var viz = el("div", { class: "viz viz--quote" });
    var bq = el("blockquote", { class: "quote" });
    bq.appendChild(el("p", { class: "quote__text", text: String(visual.text || "") }));
    var attr = visual.attribution || visual.attr || "";
    if (attr) bq.appendChild(el("footer", { class: "quote__attr", text: String(attr) }));
    viz.appendChild(bq);
    return viz;
  }

  function buildDiagram(visual) {
    var viz = el("div", { class: "viz viz--diagram" });
    var d = el("div", { class: "diagram" });
    importMarkup(d, visual.markup);
    viz.appendChild(d);
    return viz;
  }

  /* Decorative cover rail: used when a cover has no visual of its own.
     Purely presentational (aria-hidden) and mirrored by CSS in RTL. */
  function buildCoverRail(lang) {
    var rail = el("div", { class: "cover-rail", "aria-hidden": "true" });
    var art = el("div", { class: "cover-rail__art" });
    var svg = svgEl("svg", { viewBox: "20 52 280 306", focusable: "false", "aria-hidden": "true" });
    [122, 82, 42].forEach(function (r) {
      svg.appendChild(svgEl("circle", {
        cx: 160, cy: 206, r: r, fill: "none",
        stroke: "currentColor", "stroke-width": 1,
        opacity: r === 42 ? 0.7 : 0.32
      }));
    });
    svg.appendChild(svgEl("line", { x1: 160, y1: 20, x2: 160, y2: 392, stroke: "currentColor", "stroke-width": 1, opacity: 0.22 }));
    svg.appendChild(svgEl("line", { x1: 20, y1: 206, x2: 300, y2: 206, stroke: "currentColor", "stroke-width": 1, opacity: 0.22 }));
    svg.appendChild(svgEl("circle", { class: "cover-rail__dot", cx: 232, cy: 134, r: 5, stroke: "none" }));
    svg.appendChild(svgEl("circle", { cx: 160, cy: 206, r: 4, fill: "currentColor", stroke: "none" }));
    art.appendChild(svg);
    rail.appendChild(art);
    rail.appendChild(el("span", { class: "cover-rail__label", text: tFor(lang, "lesson") }));
    rail.appendChild(el("span", { class: "cover-rail__index", text: "01" }));
    return rail;
  }

  function trapLabels(variant, lang) {
    var table = isArLang(lang) ? TRAP_LABELS.ar : TRAP_LABELS.en;
    return table[variant] || TRAP_LABELS.en[variant] || TRAP_LABELS.en["before-after"];
  }

  function buildTrap(visual, context) {
    var viz = el("div", { class: "viz viz--trap" });
    var wrap = el("div", { class: "trap" });
    var variant = (context && context.variant) || "myth-fact";
    var lang = context && (context.meta ? context.meta.language : (context.slide && context.deckMetaLanguage));
    if (!lang && context && context.deck && context.deck.meta) lang = context.deck.meta.language;
    if (!lang && typeof document !== "undefined" && document.documentElement) lang = document.documentElement.lang;
    var defaults = trapLabels(variant, lang);
    var mythLabel = visual.mythLabel || visual.mythlabel || defaults[0];
    var factLabel = visual.factLabel || visual.factlabel || defaults[1];

    var mythCol = el("div", { class: "trap__col trap__col--myth" }, [
      el("span", { class: "trap__tag", text: String(mythLabel) }),
      el("p", { class: "trap__text", text: String(visual.myth || "") })
    ]);
    var factCol = el("div", { class: "trap__col trap__col--fact" }, [
      el("span", { class: "trap__tag", text: String(factLabel) }),
      el("p", { class: "trap__text", text: String(visual.fact || "") })
    ]);
    wrap.appendChild(mythCol);
    wrap.appendChild(factCol);
    viz.appendChild(wrap);
    return viz;
  }

  function buildRecap(items, variant) {
    var viz = el("div", { class: "viz viz--recap" });
    var ol = el("ol", { class: "recap" });
    (items || []).forEach(function (text, i) {
      var num = variant === "list" ? String(i + 1) : pad2(i + 1);
      ol.appendChild(el("li", { class: "recap__item" }, [
        el("span", { class: "recap__num", text: num }),
        el("span", { class: "recap__text", text: String(text) })
      ]));
    });
    viz.appendChild(ol);
    return viz;
  }

  function buildSources(entries) {
    var viz = el("div", { class: "viz viz--sources" });
    var ol = el("ol", { class: "sources" });
    (entries || []).forEach(function (entry) {
      var href = "", text = "", meta = "";
      if (typeof entry === "string") {
        var s = entry.trim();
        if (/^https?:\/\//i.test(s)) {
          href = s; text = s;
        } else if (s.indexOf(" — ") !== -1) {
          var cut = s.indexOf(" — ");
          text = s.slice(0, cut).trim();
          meta = s.slice(cut + 3).trim();
          if (/^https?:\/\//i.test(meta)) { href = meta; meta = ""; }
        } else {
          text = s;
        }
      } else if (entry && typeof entry === "object") {
        href = safeHref(entry.url || entry.href || "");
        text = String(entry.title || entry.url || entry.href || "");
        meta = String(entry.meta || entry.date || entry.accessed || "");
      }
      href = safeHref(href);
      var linkAttrs = { class: "sources__link" };
      if (href) { linkAttrs.href = href; linkAttrs.rel = "noopener noreferrer"; }
      var liChildren = [el("a", Object.assign({}, linkAttrs, { text: text }))];
      if (meta) liChildren.push(el("span", { class: "sources__meta", text: meta }));
      ol.appendChild(el("li", { class: "sources__item" }, liChildren));
    });
    viz.appendChild(ol);
    return viz;
  }

  function normalizeContext(context) {
    if (!context) return {};
    if (typeof context === "string") return { variant: context };
    return context;
  }

  /**
   * renderVisual(visual, context?) -> element (.viz .viz--<type>)
   * context may be { variant, slide, meta, deck, ariaLabel } or a variant string.
   */
  function renderVisual(visual, context) {
    var ctx = normalizeContext(context);
    if (!visual || typeof visual !== "object" || !visual.type || visual.type === "none") {
      return el("div", { class: "viz" });
    }
    switch (visual.type) {
      case "flow": return buildFlow(visual, ctx);
      case "layers": return buildLayers(visual, ctx);
      case "compare": return buildCompare(visual, ctx);
      case "timeline": return buildTimeline(visual, ctx);
      case "chart": return buildChart(visual, ctx);
      case "stat": return buildStat(visual, ctx);
      case "code": return buildCode(visual, ctx);
      case "quote": return buildQuote(visual, ctx);
      case "diagram": return buildDiagram(visual, ctx);
      case "trap": return buildTrap(visual, ctx);
      case "recap": return buildRecap((visual.items || []).map(itemText), ctx.variant || "cards");
      case "sources": return buildSources(visual.sources || visual.items || []);
      default: return el("div", { class: "viz" });
    }
  }

  /* ---------- slide builders ---------- */

  function bodyParagraphs(bodyEl, body) {
    String(body || "").split(/\n\s*\n/).forEach(function (para) {
      var text = para.replace(/^\s+|\s+$/g, "");
      if (!text) return;
      bodyEl.appendChild(el("p", { text: text }));
    });
  }

  function trapDataForSlide(slide, variant, meta) {
    var labels = trapLabels(variant, meta && meta.language);
    var myth = "", fact = "";
    var v = slide.visual;
    if (v && v.type === "trap") {
      myth = String(v.myth || ""); fact = String(v.fact || "");
      return {
        myth: myth, fact: fact,
        mythLabel: v.mythLabel || v.mythlabel || labels[0],
        factLabel: v.factLabel || v.factlabel || labels[1]
      };
    }
    if (v && v.type === "compare") {
      var sideText = function (side) {
        side = side || {};
        var parts = [];
        if (side.title) parts.push(String(side.title));
        (Array.isArray(side.items) ? side.items : []).forEach(function (it) { parts.push(itemText(it)); });
        return parts.join(": ");
      };
      return { myth: sideText(v.left), fact: sideText(v.right), mythLabel: labels[0], factLabel: labels[1] };
    }
    var body = String(slide.body || "");
    var parts = body.split(/\n\s*\n/).map(function (p) { return p.trim(); }).filter(Boolean);
    if (parts.length >= 2) {
      myth = parts[0]; fact = parts.slice(1).join(" ");
    } else if (parts.length === 1) {
      fact = parts[0]; myth = String(slide.subtitle || "");
    }
    return { myth: myth, fact: fact, mythLabel: labels[0], factLabel: labels[1] };
  }

  function recapItemsForSlide(slide) {
    var v = slide.visual;
    if (v && v.type === "layers" && Array.isArray(v.items) && v.items.length) {
      return v.items.map(function (it) { return itemText(it); }).filter(Boolean);
    }
    if (v && Array.isArray(v.items) && v.items.length && v.type !== "none") {
      // e.g. a recap visual carrying plain items
      var texts = v.items.map(itemText).filter(Boolean);
      if (texts.length) return texts;
    }
    if (slide.body) {
      return String(slide.body).split(/\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    }
    return [];
  }

  /**
   * renderSlide(slide, index, deck[, design]) -> <section> element.
   * `deck` supplies meta (title/language/quizMode/numerals/credit) and,
   * for the final-slide credit, the slide list. Design is resolved from
   * deck.meta unless the optional 4th argument supplies it (renderDeck).
   */
  function renderSlide(slide, index, deck, designOpt) {
    if (!slide || typeof slide !== "object") {
      throw new Error("ishrahly: renderSlide requires a slide object");
    }
    var meta = (deck && deck.meta) || {};
    var design = designOpt || resolveDesign(meta);
    var type = slide.type || "concept";
    var variant = pickVariant(slide, index, design);
    var slideId = String(slide.id || "slide-" + (Number(index || 0) + 1));
    var lang = meta.language || "";
    var step = 0;
    function nextI() { return step++; }

    var sectionAttrs = {
      class: "slide slide--" + type + (variant ? " slide--" + type + "--" + variant : ""),
      id: "slide-" + slideId,
      "data-slide-id": slideId,
      "data-slide-type": type,
      "aria-labelledby": "slide-title-" + slideId
    };
    if (variant) sectionAttrs["data-slide-variant"] = variant;
    var section = el("section", sectionAttrs);

    /* Head */
    var head = el("header", { class: "slide__head" });
    if (slide.eyebrow) {
      head.appendChild(el("p", {
        class: "slide__eyebrow anim-eyebrow",
        style: "--i:" + nextI(), text: String(slide.eyebrow)
      }));
    }
    var titleTag = type === "cover" ? "h1" : "h2";
    head.appendChild(el(titleTag, {
      class: "slide__title anim-title",
      id: "slide-title-" + slideId,
      style: "--i:" + nextI(),
      text: String(slide.title || "")
    }));
    if (type === "cover" && slide.subtitle) {
      head.appendChild(el("p", {
        class: "slide__subtitle anim-body",
        style: "--i:" + nextI(), text: String(slide.subtitle)
      }));
    }
    var hasHtml = typeof slide.html === "string" && slide.html.trim() !== "";
    var isStatement = type === "statement";
    if (isStatement && slide.body && !hasHtml) {
      var headBody = el("div", { class: "slide__body anim-body", style: "--i:" + nextI() });
      bodyParagraphs(headBody, slide.body);
      head.appendChild(headBody);
    }
    section.appendChild(head);

    /* Visual construction (consumed body for trap/recap/sources) */
    var visualEl = null;
    var ctxBase = { variant: variant, slide: slide, meta: meta, deck: deck };
    if (!hasHtml) {
      if (type === "trap") {
        visualEl = buildTrap(trapDataForSlide(slide, variant, meta), ctxBase);
      } else if (type === "recap") {
        visualEl = buildRecap(recapItemsForSlide(slide), variant);
      } else if (type === "sources") {
        var entries = (Array.isArray(slide.sources) && slide.sources.length ? slide.sources : (meta.sources || []));
        visualEl = buildSources(entries);
      } else if (slide.visual && slide.visual.type && slide.visual.type !== "none") {
        if (slide.visual.type === "trap") {
          visualEl = buildTrap(trapDataForSlide(slide, variant, meta), ctxBase);
        } else {
          visualEl = renderVisual(slide.visual, ctxBase);
        }
      }
    }

    var bodyConsumed = isStatement || type === "recap" || type === "trap";
    var showBody = !!slide.body && !hasHtml && !bodyConsumed;
    var isFullBleed = isStatement && variant === "full-bleed";

    /* Main */
    if (hasHtml) {
      var htmlMain = el("div", { class: "slide__main" });
      importMarkup(htmlMain, slide.html);
      section.appendChild(htmlMain);
    } else if (showBody || visualEl) {
      if (isFullBleed && visualEl && !showBody) {
        var bgMain = el("div", { class: "slide__main", "aria-hidden": "true" });
        bgMain.appendChild(visualEl);
        section.appendChild(bgMain);
      } else {
        var main = el("div", { class: "slide__main" });
        if (showBody) {
          var bodyEl = el("div", { class: "slide__body anim-body", style: "--i:" + nextI() });
          bodyParagraphs(bodyEl, slide.body);
          main.appendChild(bodyEl);
        }
        if (visualEl) {
          main.appendChild(el("div", { class: "slide__visual anim-visual", style: "--i:" + nextI() }, [visualEl]));
        }
        section.appendChild(main);
      }
    }

    /* Quiz placeholder (quiz.js fills the sheet; deck.js calls quiz.init) */
    var quizMode = meta.quizMode || "inline";
    if (slide.quiz && quizMode === "inline" && type !== "cover" && type !== "recap" && type !== "sources") {
      var barText = tFor(lang, "quizBar");
      var bar = el("button", { class: "quiz-bar", type: "button" }, [
        el("span", { class: "quiz-bar__dot", "aria-hidden": "true" }),
        barText
      ]);
      var quizBox = el("div", {
        class: "quiz",
        "data-quiz-for": slideId,
        "data-slide-id": slideId
      }, [bar]);
      section.appendChild(quizBox);
    }

    /* Footer / author / credit */
    var creditOn = meta.credit !== false;
    var slides = deck && Array.isArray(deck.slides) ? deck.slides : null;
    var isFinal = slides ? (Number(index) === slides.length - 1) : false;

    if (type === "cover") {
      var author = String(slide.author || meta.author || (creditOn ? "Made with ishrahly" : ""));
      if (author) {
        section.appendChild(el("div", { class: "slide__author", text: author }));
      }
      if (!visualEl && variant !== "quote" && variant !== "number") {
        section.appendChild(buildCoverRail(lang));
      }
    } else {
      var footer = el("footer", { class: "slide__footer anim-footer", style: "--i:" + nextI() });
      footer.appendChild(el("span", { class: "slide__footer-title", text: String(meta.title || "") }));
      var firstSource = Array.isArray(slide.sources) && slide.sources.length ? sourceEntryText(slide.sources[0]) : "";
      var sourceSpan = el("span", { class: "slide__footer-source", text: String(firstSource || "") });
      footer.appendChild(sourceSpan);
      footer.appendChild(el("span", { class: "slide__footer-num", text: pad2(Number(index || 0) + 1) }));
      if (isFinal && creditOn) {
        // SPEC §10.11: final-slide credit inside the existing footer slot.
        if (!sourceSpan.textContent) sourceSpan.textContent = "Made with ishrahly";
        else sourceSpan.textContent = sourceSpan.textContent + " · Made with ishrahly";
      }
      section.appendChild(footer);
    }

    /* Standalone convenience: if quiz.js is already loaded, init now.
       quiz.init is idempotent, and deck.js may safely call it again. */
    if (slide.quiz && quizMode === "inline" && type !== "cover" && type !== "recap" && type !== "sources" && Ishrahly.quiz && typeof Ishrahly.quiz.init === "function") {
      try { Ishrahly.quiz.init(section, slide.quiz, slideId); } catch (e) { /* quiz is progressive enhancement */ }
    }

    return section;
  }

  function setData(elNode, key, value) {
    if (elNode == null || value == null) return;
    try { elNode.dataset[key] = String(value); } catch (e) {}
    if (typeof elNode.setAttribute === "function") {
      try { elNode.setAttribute("data-" + key, String(value)); } catch (e) {}
    }
  }

  /**
   * renderDeck(deck, root) — root is the .deck__track element.
   * Sets lang/dir/design data-* on <html> (plus data-direction on root),
   * clears root, appends one <section> per slide, and returns the slide
   * elements array (augmented with .slides === itself and .design, so both
   * `renderDeck(...)` as an array and `{ slides, design }` destructuring work).
   */
  function renderDeck(deck, root) {
    if (!deck || !deck.meta || !Array.isArray(deck.slides)) {
      throw new Error("ishrahly: renderDeck requires a deck with meta and a slides array (deck.meta, deck.slides[])");
    }
    if (typeof document === "undefined") {
      throw new Error("ishrahly: renderDeck requires a DOM document");
    }
    if (!root) {
      throw new Error("ishrahly: renderDeck requires a root (.deck__track) element");
    }
    var meta = deck.meta;
    var design = resolveDesign(meta);
    var u = utils();
    var isRtl = typeof u.isRTL === "function" ? u.isRTL(meta.language) : /^ar($|[-_])/i.test(String(meta.language || ""));
    var direction = meta.direction || (isRtl ? "rtl" : "ltr");

    var html = document.documentElement;
    html.lang = meta.language || "en";
    html.dir = direction;
    if (typeof html.setAttribute === "function") {
      html.setAttribute("lang", html.lang);
      html.setAttribute("dir", direction);
    }
    setData(html, "numerals", meta.numerals || "western");
    setData(html, "palette", design.palette);
    setData(html, "type", design.typePair);
    setData(html, "rhythm", design.rhythm);
    setData(html, "motif", design.motif);
    setData(html, "motion", design.motion);
    setData(html, "theme", meta.theme || "editorial");
    setData(html, "direction", direction);
    setData(root, "direction", direction);
    if (meta.title) document.title = String(meta.title);

    // Clear root without innerHTML (content is built as nodes below).
    while (root.firstChild) {
      root.removeChild(root.firstChild);
    }

    var slides = deck.slides.map(function (slide, i) {
      return renderSlide(slide, i, deck, design);
    });
    slides.forEach(function (s) { root.appendChild(s); });

    Ishrahly._deck = deck;
    Ishrahly._design = design;
    if (Ishrahly.state && typeof Ishrahly.state === "object") {
      Ishrahly.state.slides = slides;
    }

    slides.design = design;
    slides.deck = deck;
    slides.slides = slides;
    return slides;
  }

  Ishrahly.render = {
    renderDeck: renderDeck,
    renderSlide: renderSlide,
    renderVisual: renderVisual,
    pickVariant: pickVariant,
    VARIANTS: VARIANTS,
    DEFAULT_VARIANTS: DEFAULT_VARIANTS,
    // pure chart helpers (exported for tests / reuse)
    chartBars: chartBars,
    barGeometry: chartBars,
    chartPoints: chartPoints,
    lineGeometry: chartPoints,
    chartMax: chartMax
  };
})();
