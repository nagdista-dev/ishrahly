/* ishrahly animations — classic script, attaches to window.Ishrahly.animations.
   Entrance stagger classes (.anim-*, --i) are set by render.js; this file
   toggles .is-entering / .is-drawing and runs the numeric count-up.
   Reduced motion: no transforms, no count-up (SPEC §13.6, animations.css). */
window.Ishrahly = window.Ishrahly || {};

(function () {
  var Ishrahly = window.Ishrahly;

  function prefersReducedMotion() {
    try {
      var u = Ishrahly.utils;
      if (u && typeof u.prefersReducedMotion === "function") return u.prefersReducedMotion();
    } catch (e) {}
    try {
      if (typeof window !== "undefined" && window.matchMedia) {
        return !!window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      }
    } catch (e) {}
    return false;
  }

  function addClass(node, cls) {
    try { if (node && node.classList) node.classList.add(cls); } catch (e) {}
  }
  function removeClass(node, cls) {
    try { if (node && node.classList) node.classList.remove(cls); } catch (e) {}
  }

  function animateSlideIn(slideEl) {
    if (!slideEl) return;
    var reduced = prefersReducedMotion();
    addClass(slideEl, "is-entering");
    try {
      if (slideEl._ishrahlyAnimTimer) clearTimeout(slideEl._ishrahlyAnimTimer);
      slideEl._ishrahlyAnimTimer = setTimeout(function () {
        removeClass(slideEl, "is-entering");
        slideEl._ishrahlyAnimTimer = null;
      }, reduced ? 200 : 1200);
    } catch (e) {
      removeClass(slideEl, "is-entering");
    }
  }

  function findViz(root) {
    if (!root) return null;
    try {
      if (root.classList && root.classList.contains("viz")) return root;
    } catch (e) {}
    try {
      if (typeof root.querySelector === "function") {
        var viz = root.querySelector(".viz");
        if (viz) return viz;
      }
    } catch (e) {}
    return root;
  }

  function formatValue(v) {
    var u = Ishrahly.utils;
    var lang = "en", numerals;
    try {
      if (typeof document !== "undefined" && document.documentElement) {
        lang = document.documentElement.lang || "en";
        numerals = document.documentElement.dataset ? document.documentElement.dataset.numerals : undefined;
      }
    } catch (e) {}
    if (u && typeof u.formatNumber === "function") return u.formatNumber(v, lang, numerals);
    return String(Math.round(v));
  }

  function countUp(node) {
    var raw = null;
    try {
      if (node.dataset && node.dataset.count != null) raw = String(node.dataset.count).trim();
      else if (typeof node.getAttribute === "function") raw = node.getAttribute("data-count");
    } catch (e) {}
    if (raw == null || !/^-?\d+(\.\d+)?$/.test(raw)) return; // numeric only (never "1.2M")
    var target = parseFloat(raw);
    if (Number.isNaN(target)) return;
    var raf = typeof requestAnimationFrame === "function" ? requestAnimationFrame : null;
    if (!raf || typeof cancelAnimationFrame !== "function") return;
    try { if (node._ishrahlyCountRaf) cancelAnimationFrame(node._ishrahlyCountRaf); } catch (e) {}
    var start = null;
    var duration = 600;
    function frame(ts) {
      if (start == null) start = ts;
      var t = Math.min(1, (ts - start) / duration);
      var eased = 1 - Math.pow(1 - t, 3);
      var value = target * eased;
      // Keep integers clean; formatNumber handles grouping/digit sets.
      node.textContent = formatValue(Math.round(value * 100) / 100);
      if (t < 1) {
        node._ishrahlyCountRaf = raf(frame);
      } else {
        node._ishrahlyCountRaf = null;
        node.textContent = formatValue(target);
      }
    }
    node._ishrahlyCountRaf = raf(frame);
  }

  function animateVisual(visualEl, maybeVisual) {
    // deck.js calls animateVisual(slideEl, visualEl); standalone callers
    // pass just the visual. Prefer the explicit visual when given.
    if (maybeVisual) visualEl = maybeVisual;
    if (!visualEl) return;
    if (prefersReducedMotion()) return; // CSS also disables drawing under reduced motion
    var viz = findViz(visualEl);
    if (viz) {
      addClass(viz, "is-drawing");
      try {
        if (viz._ishrahlyDrawTimer) clearTimeout(viz._ishrahlyDrawTimer);
        viz._ishrahlyDrawTimer = setTimeout(function () {
          removeClass(viz, "is-drawing");
          viz._ishrahlyDrawTimer = null;
        }, 900);
      } catch (e) {
        removeClass(viz, "is-drawing");
      }
    }
    // Count-up for [data-count] numerics inside the given element.
    try {
      if (typeof visualEl.querySelectorAll === "function") {
        visualEl.querySelectorAll("[data-count]").forEach(countUp);
      } else if (viz && typeof viz.querySelectorAll === "function") {
        viz.querySelectorAll("[data-count]").forEach(countUp);
      }
    } catch (e) {}
  }

  Ishrahly.animations = {
    animateSlideIn: animateSlideIn,
    animateVisual: animateVisual,
    prefersReducedMotion: prefersReducedMotion
  };
})();
