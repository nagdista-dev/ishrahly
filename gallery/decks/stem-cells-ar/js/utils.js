/* ishrahly utils — classic script, attaches to window.Ishrahly.
   Load order (SPEC §13.1): themes, icons, utils, render, quiz, animations, deck.
   No modules, no fetch. Load-time code must not touch `document` (Node vm tests
   load this file with only a fake `window`). */
window.Ishrahly = window.Ishrahly || {};

(function () {
  var Ishrahly = window.Ishrahly;

  function escapeHTML(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function clamp(n, min, max) {
    var num = Number(n);
    if (Number.isNaN(num)) return min;
    return Math.min(max, Math.max(min, num));
  }

  function debounce(fn, ms) {
    var timer = null;
    function debounced() {
      var args = arguments;
      var ctx = this;
      if (timer !== null) clearTimeout(timer);
      timer = setTimeout(function () {
        timer = null;
        fn.apply(ctx, args);
      }, ms == null ? 0 : ms);
    }
    debounced.cancel = function () {
      if (timer !== null) clearTimeout(timer);
      timer = null;
    };
    return debounced;
  }

  function prefersReducedMotion() {
    try {
      var w = typeof window !== "undefined" ? window : null;
      var mm = w && w.matchMedia ? w.matchMedia.bind(w) : (typeof matchMedia === "function" ? matchMedia : null);
      if (!mm) return false;
      var mq = mm("(prefers-reduced-motion: reduce)");
      return !!(mq && mq.matches);
    } catch (e) {
      return false;
    }
  }

  var RTL_PREFIXES = { ar: true, he: true, fa: true, ur: true };

  function isRTL(lang) {
    if (!lang || typeof lang !== "string") return false;
    var primary = lang.trim().toLowerCase().split(/[-_]/)[0];
    return !!RTL_PREFIXES[primary];
  }

  function formatNumber(n, locale, numerals) {
    var num = Number(n);
    if (Number.isNaN(num)) return String(n == null ? "" : n);
    var loc = numerals === "eastern" ? "ar-EG-u-nu-arab" : (locale || "en");
    try {
      return new Intl.NumberFormat(loc).format(num);
    } catch (e) {
      try {
        return new Intl.NumberFormat("en").format(num);
      } catch (e2) {
        return String(num);
      }
    }
  }

  function appendChild(node, child) {
    if (child == null || child === false) return;
    if (Array.isArray(child)) {
      child.forEach(function (c) { appendChild(node, c); });
      return;
    }
    if (typeof child === "string" || typeof child === "number") {
      if (typeof document !== "undefined" && document.createTextNode) {
        node.appendChild(document.createTextNode(String(child)));
      } else if ("textContent" in node) {
        node.textContent = (node.textContent || "") + String(child);
      }
      return;
    }
    // Node (or node-like object from a real or fake DOM).
    if (typeof child === "object") {
      node.appendChild(child);
    }
  }

  /**
   * el(tag, attrs, children)
   * attrs.class    -> className (string, or array joined with spaces)
   * attrs.text     -> textContent (set before children are appended)
   * attrs.style    -> string via setAttribute("style", …) + cssText when
   *                   available (preserves CSS custom properties like --i),
   *                   or an object of properties / custom properties
   * attrs.dataset  -> object assigned onto node.dataset
   * attrs.innerHTML-> trusted markup only (used by render for html/diagram)
   * attrs.onX      -> addEventListener("x", fn) when fn is a function
   * everything else-> setAttribute(key, String(value)); `true` sets "",
   *                   false/null/undefined are skipped.
   * children: node | string | number | array thereof (strings become text nodes)
   */
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        var val = attrs[key];
        if (val == null || val === false) {
          if (key === "hidden" && val === false) return;
          return;
        }
        if (key === "class") {
          node.className = Array.isArray(val) ? val.join(" ") : String(val);
        } else if (key === "text") {
          node.textContent = String(val);
        } else if (key === "style") {
          if (typeof val === "string") {
            if (typeof node.setAttribute === "function") node.setAttribute("style", val);
            try { if (node.style) node.style.cssText = val; } catch (e) {}
          } else if (typeof val === "object") {
            Object.keys(val).forEach(function (prop) {
              try {
                if (node.style && typeof node.style.setProperty === "function") {
                  node.style.setProperty(prop, String(val[prop]));
                } else if (node.style) {
                  node.style[prop] = val[prop];
                }
              } catch (e) {}
            });
          }
        } else if (key === "dataset" && typeof val === "object") {
          Object.keys(val).forEach(function (dk) {
            try { node.dataset[dk] = String(val[dk]); } catch (e) {}
            if (typeof node.setAttribute === "function") {
              var attrName = "data-" + dk.replace(/[A-Z]/g, function (c) { return "-" + c.toLowerCase(); });
              node.setAttribute(attrName, String(val[dk]));
            }
          });
        } else if (key === "innerHTML") {
          node.innerHTML = String(val);
        } else if (key.indexOf("on") === 0 && typeof val === "function" && key.length > 2) {
          var evt = key.slice(2).toLowerCase();
          if (typeof node.addEventListener === "function") node.addEventListener(evt, val);
          else node[key] = val;
        } else if (val === true) {
          if (typeof node.setAttribute === "function") node.setAttribute(key, "");
        } else {
          if (typeof node.setAttribute === "function") node.setAttribute(key, String(val));
          else node[key] = val;
        }
      });
    }
    if (children != null) appendChild(node, children);
    return node;
  }

  var utils = {
    el: el,
    escapeHTML: escapeHTML,
    clamp: clamp,
    debounce: debounce,
    prefersReducedMotion: prefersReducedMotion,
    formatNumber: formatNumber,
    isRTL: isRTL
  };

  Ishrahly.utils = utils;
  // Flat aliases for callers that expect Ishrahly.el etc.
  Ishrahly.el = el;
  Ishrahly.escapeHTML = escapeHTML;
  Ishrahly.clamp = clamp;
  Ishrahly.debounce = debounce;
  Ishrahly.prefersReducedMotion = prefersReducedMotion;
  Ishrahly.formatNumber = formatNumber;
  Ishrahly.isRTL = isRTL;
})();
