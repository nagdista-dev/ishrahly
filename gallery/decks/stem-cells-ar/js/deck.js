/* ishrahly — deck shell: rendering, navigation, hash routing, overlays.
   Reads window.ISHRAHLY_DECK (content/deck.js) and drives the track.
   Every other engine module is optional at load time: all calls into
   render / quiz / animations / icons are guarded so a missing module
   degrades instead of breaking navigation. */
(function () {
  "use strict";

  window.Ishrahly = window.Ishrahly || {};
  window.Ishrahly.state = window.Ishrahly.state || {
    index: 0,
    slides: [],
    score: 0,
    answers: {},
    quizOpen: false,
  };

  var state = window.Ishrahly.state;
  var deckData = null;
  var meta = {};
  var trackEl = null;
  var deckEl = null;
  var slideEls = [];
  var cardEls = [];
  var initialized = false;
  var updatingHash = false;
  var lastFocus = null;
  var chromeTimer = null;
  var touchStart = null;

  /* ---------- small helpers ---------- */

  function clamp(n, min, max) {
    return Math.min(max, Math.max(min, n));
  }

  function isRTL() {
    return meta.direction === "rtl" || document.documentElement.dir === "rtl";
  }

  function isArabic() {
    return String(meta.language || "").toLowerCase().indexOf("ar") === 0;
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function slideTitle(slideEl, i) {
    var t = slideEl.querySelector(".slide__title");
    var text = t ? t.textContent.trim() : "";
    return text || "Slide " + (i + 1);
  }

  function slideType(slideEl, i) {
    if (slideEl.dataset.slideType) return slideEl.dataset.slideType;
    var d = deckData && deckData.slides && deckData.slides[i];
    return (d && d.type) || "";
  }

  function slideIdOf(slideEl, i) {
    if (slideEl.dataset.slideId) return slideEl.dataset.slideId;
    var d = deckData && deckData.slides && deckData.slides[i];
    return (d && d.id) || "";
  }

  function quizModule() {
    return window.Ishrahly.quiz || null;
  }

  function quizIsOpen() {
    if (state.quizOpen) return true;
    var q = quizModule();
    if (q && typeof q.isOpen === "function") {
      try {
        if (q.isOpen()) return true;
      } catch (e) { /* ignore */ }
    }
    return !!document.querySelector(".slide.has-quiz-open, .quiz-sheet.is-open");
  }

  function closeQuiz() {
    var q = quizModule();
    if (q && typeof q.close === "function") {
      try { q.close(); } catch (e) { /* ignore */ }
    }
  }

  function icon(name) {
    var I = window.Ishrahly;
    try {
      if (typeof I.icon === "function") return I.icon(name) || "";
    } catch (e) { /* fall through */ }
    if (I.icons && I.icons[name]) return I.icons[name];
    return "";
  }

  function fillIcons(root) {
    var nodes = (root || document).querySelectorAll("[data-icon]");
    Array.prototype.forEach.call(nodes, function (node) {
      var svg = icon(node.getAttribute("data-icon"));
      if (svg) node.innerHTML = svg;
      node.setAttribute("aria-hidden", "true");
    });
  }

  function announce(text) {
    var live = document.getElementById("live");
    if (live) live.textContent = text;
  }

  function showError(message) {
    if (!trackEl) return;
    var box = document.createElement("div");
    box.className = "deck__error";
    box.setAttribute("role", "alert");
    box.style.cssText =
      "display:grid;place-items:center;height:100%;padding:2rem;text-align:center;font-size:1.125rem;";
    box.textContent = message;
    trackEl.appendChild(box);
    announce(message);
  }

  /* ---------- chrome ---------- */

  function pokeChrome() {
    if (!deckEl) return;
    if (!document.fullscreenElement) {
      deckEl.classList.remove("is-chrome-hidden");
      if (chromeTimer) { clearTimeout(chromeTimer); chromeTimer = null; }
      return;
    }
    deckEl.classList.remove("is-chrome-hidden");
    if (chromeTimer) clearTimeout(chromeTimer);
    chromeTimer = setTimeout(function () {
      deckEl.classList.add("is-chrome-hidden");
    }, 3000);
  }

  function updateChrome() {
    var n = slideEls.length;
    var fill = document.querySelector(".deck__progress-fill");
    if (fill && n > 0) fill.style.width = ((state.index + 1) / n) * 100 + "%";

    var counter = document.querySelector(".deck__counter");
    if (counter) counter.textContent = (state.index + 1) + " / " + n;

    var prevBtn = document.querySelector('[data-action="prev"]');
    var nextBtn = document.querySelector('[data-action="next"]');
    if (prevBtn) prevBtn.disabled = state.index <= 0;
    if (nextBtn) nextBtn.disabled = state.index >= n - 1;

    cardEls.forEach(function (card, i) {
      card.classList.toggle("is-current", i === state.index);
      if (i === state.index) card.setAttribute("aria-current", "true");
      else card.removeAttribute("aria-current");
    });
  }

  /* ---------- overview ---------- */

  var OVERVIEW_TYPES_AR = {
    cover: "الغلاف", statement: "فكرة رئيسية", concept: "مفهوم", flow: "خطوات",
    compare: "مقارنة", timeline: "خط زمني", data: "بيانات", code: "شيفرة",
    trap: "خرافة شائعة", recap: "ملخص", sources: "المصادر",
  };

  function buildOverview() {
    var grid = document.querySelector(".overview__grid");
    if (!grid) return;
    grid.innerHTML = "";
    cardEls = [];

    slideEls.forEach(function (slideEl, i) {
      var type = slideType(slideEl, i);
      var title = slideTitle(slideEl, i);

      var card = document.createElement("button");
      card.type = "button";
      card.className = "overview__card";
      card.setAttribute(
        "aria-label",
        isArabic() ? "الشريحة " + (i + 1) + ": " + title : "Slide " + (i + 1) + ": " + title
      );

      var num = document.createElement("span");
      num.className = "overview__num";
      num.textContent = pad2(i + 1);

      var typeEl = document.createElement("span");
      typeEl.className = "overview__type";
      typeEl.textContent = isArabic() ? (OVERVIEW_TYPES_AR[type] || type) : type;

      var titleEl = document.createElement("span");
      titleEl.className = "overview__card-title";
      titleEl.textContent = title;

      card.appendChild(num);
      card.appendChild(typeEl);
      card.appendChild(titleEl);
      card.addEventListener("click", function () {
        goTo(i);
        toggleOverview(false);
      });

      grid.appendChild(card);
      cardEls.push(card);
    });
  }

  function toggleOverview(force) {
    var overview = document.querySelector(".overview");
    if (!overview) return;
    var open = typeof force === "boolean" ? force : !overview.classList.contains("is-open");
    overview.classList.toggle("is-open", open);
    if (open) {
      lastFocus = document.activeElement;
      updateChrome();
      if (cardEls[0]) cardEls[0].focus();
    } else if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus();
    }
  }

  function toggleHelp(force) {
    var help = document.querySelector(".help");
    if (!help) return;
    var open = typeof force === "boolean" ? force : !help.classList.contains("is-open");
    help.classList.toggle("is-open", open);
    if (open) {
      lastFocus = document.activeElement;
      var closeBtn = help.querySelector(".help__close, [data-action='close-help']");
      if (closeBtn) closeBtn.focus();
    } else if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus();
    }
  }

  function toggleFullscreen() {
    try {
      if (document.fullscreenElement) {
        var exit = document.exitFullscreen();
        if (exit && exit.catch) exit.catch(function () {});
      } else {
        var target = deckEl || document.documentElement;
        if (target && target.requestFullscreen) {
          var req = target.requestFullscreen();
          if (req && req.catch) req.catch(function () {});
        }
      }
    } catch (e) { /* fullscreen unsupported — no-op */ }
    pokeChrome();
  }

  /* ---------- recap review ---------- */

  function answerIsCorrect(v) {
    return v === true || (!!v && v.correct === true);
  }

  function renderReview() {
    var slideEl = slideEls[state.index];
    if (!slideEl) return;
    if (slideType(slideEl, state.index) !== "recap") return;

    var old = slideEl.querySelector(".recap-review");
    if (old) old.remove();

    var correct = 0;
    var total = 0;
    var answers = state.answers || {};

    var quiz = quizModule();
    if (quiz && typeof quiz.getScore === "function") {
      try {
        var score = quiz.getScore();
        if (score) {
          correct = score.correct || 0;
          total = score.total || 0;
          if (score.answers) answers = score.answers;
        }
      } catch (e) { /* fall back to state.answers */ }
    }

    if (!total) {
      var keys = Object.keys(answers);
      total = keys.length;
      correct = keys.filter(function (k) { return answerIsCorrect(answers[k]); }).length;
    }
    if (!total && deckData && deckData.slides) {
      total = deckData.slides.filter(function (s) { return !!s.quiz; }).length;
    }
    state.score = correct;

    var missed = [];
    slideEls.forEach(function (el, i) {
      var id = slideIdOf(el, i);
      if (!id || !answers[id] || answerIsCorrect(answers[id])) return;
      var d = deckData && deckData.slides && deckData.slides[i];
      var label = (d && d.quiz && d.quiz.concept) || slideTitle(el, i);
      missed.push({ id: id, label: label });
    });

    var block = document.createElement("div");
    block.className = "recap-review";

    var scoreEl = document.createElement("span");
    scoreEl.className = "recap-review__score";
    scoreEl.textContent = isArabic()
      ? "أجبت عن " + correct + " من " + total + " بشكل صحيح"
      : correct + "/" + total + " correct";
    block.appendChild(scoreEl);

    var hasAnswers = Object.keys(answers).length > 0;
    if (missed.length > 0) {
      var labelEl = document.createElement("span");
      labelEl.textContent = isArabic() ? "راجع:" : "Review:";
      block.appendChild(labelEl);
      missed.slice(0, 4).forEach(function (m) {
        var a = document.createElement("a");
        a.href = "#/" + m.id;
        a.textContent = m.label;
        block.appendChild(a);
      });
    } else if (hasAnswers) {
      var okEl = document.createElement("span");
      okEl.textContent = isArabic() ? "كل الإجابات صحيحة" : "All correct";
      block.appendChild(okEl);
    }

    var footer = slideEl.querySelector(".slide__footer");
    if (footer && footer.parentNode === slideEl) slideEl.insertBefore(block, footer);
    else slideEl.appendChild(block);
  }

  /* ---------- navigation ---------- */

  function updateHash(slideEl, i) {
    var id = slideIdOf(slideEl, i);
    if (!id) return;
    var wanted = "#/" + id;
    if (window.location.hash === wanted) return;
    updatingHash = true;
    try {
      window.history.replaceState(null, "", wanted);
    } catch (e) { /* some file:// setups reject replaceState — hash is best-effort */ }
    updatingHash = false;
  }

  function goTo(index, options) {
    var opts = options || {};
    if (!slideEls.length) return;
    var i = clamp(index, 0, slideEls.length - 1);

    if (quizIsOpen()) closeQuiz();

    state.index = i;
    if (trackEl) trackEl.style.setProperty("--index", String(i));
    var dir = meta.direction || "ltr";
    document.documentElement.dataset.direction = dir;
    if (deckEl) deckEl.dataset.direction = dir;

    slideEls.forEach(function (slideEl, j) {
      var active = j === i;
      slideEl.classList.toggle("is-active", active);
      slideEl.setAttribute("aria-hidden", active ? "false" : "true");
      if ("inert" in slideEl) slideEl.inert = !active;
      else setSlideTabbable(slideEl, active);
    });

    updateChrome();

    if (opts.updateHash !== false) updateHash(slideEls[i], i);

    var announcement = isArabic()
      ? slideTitle(slideEls[i], i) + ". شريحة " + (i + 1) + " من " + slideEls.length
      : slideTitle(slideEls[i], i) + ". Slide " + (i + 1) + " of " + slideEls.length;
    announce(announcement);

    var anims = window.Ishrahly.animations;
    if (anims) {
      try {
        if (typeof anims.animateSlideIn === "function") anims.animateSlideIn(slideEls[i]);
      } catch (e) { /* ignore */ }
      try {
        if (typeof anims.animateVisual === "function") {
          var visual = slideEls[i].querySelector(".slide__visual") || slideEls[i];
          anims.animateVisual(slideEls[i], visual);
        }
      } catch (e) { /* ignore */ }
    }

    if (slideType(slideEls[i], i) === "recap") renderReview();
    pokeChrome();
  }

  function next() { goTo(state.index + 1); }
  function prev() { goTo(state.index - 1); }

  /* Fallback for browsers without `inert` (Safari < 16.4): aria-hidden alone
     still lets keyboard focus reach offscreen slides, so park their
     focusables at tabindex=-1 (original values stashed in data-ish-tab). */
  function setSlideTabbable(slideEl, active) {
    var focusables = slideEl.querySelectorAll("button, a[href], input, select, textarea, [tabindex]");
    Array.prototype.forEach.call(focusables, function (el) {
      if (active) {
        if (el.hasAttribute("data-ish-tab")) {
          var orig = el.getAttribute("data-ish-tab");
          if (orig === "") el.removeAttribute("tabindex");
          else el.setAttribute("tabindex", orig);
          el.removeAttribute("data-ish-tab");
        }
      } else if (!el.hasAttribute("data-ish-tab")) {
        el.setAttribute("data-ish-tab", el.getAttribute("tabindex") || "");
        el.setAttribute("tabindex", "-1");
      }
    });
  }

  /* ---------- hash routing ---------- */

  function indexFromHash() {
    var hash = window.location.hash || "";
    if (hash.indexOf("#/") !== 0) return -1;
    var id = hash.slice(2).split(/[?#]/)[0];
    try { id = decodeURIComponent(id); } catch (e) { /* keep raw */ }
    for (var i = 0; i < slideEls.length; i++) {
      if (slideIdOf(slideEls[i], i) === id) return i;
    }
    return -1;
  }

  function onHashChange() {
    if (updatingHash) return;
    var i = indexFromHash();
    if (i >= 0 && i !== state.index) goTo(i, { updateHash: false });
  }

  /* ---------- keyboard ---------- */

  function isEditableTarget(el) {
    if (!el || el === document) return false;
    if (el.isContentEditable) return true;
    var tag = (el.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select") return true;
    return !!(el.closest && el.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])'));
  }

  function onKeydown(e) {
    pokeChrome();

    if (e.key === "Escape") {
      var help = document.querySelector(".help");
      var overview = document.querySelector(".overview");
      if (help && help.classList.contains("is-open")) { toggleHelp(false); e.preventDefault(); }
      else if (overview && overview.classList.contains("is-open")) { toggleOverview(false); e.preventDefault(); }
      else if (quizIsOpen()) { closeQuiz(); e.preventDefault(); }
      return;
    }

    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (isEditableTarget(e.target)) return;
    if (quizIsOpen()) return; // the quiz sheet owns keys 1-4, Tab, Enter

    var rtl = isRTL();
    var forwardKey = rtl ? "ArrowLeft" : "ArrowRight";
    var backKey = rtl ? "ArrowRight" : "ArrowLeft";
    var key = e.key;

    // While an overlay is open, only its toggle keys act; arrows/Space must
    // not navigate the deck behind the overlay.
    var overlayOpen = document.querySelector(".help.is-open, .overview.is-open");
    if (overlayOpen && key !== "?" && key !== "o" && key !== "O") return;

    // Space activates a focused button/link natively; it must not double as
    // "next slide" (that also sent Space on the *prev* button forwards).
    var interactiveTarget = e.target && e.target.closest ? e.target.closest("button, a[href]") : null;

    if (key === "?") {
      toggleHelp();
      e.preventDefault();
    } else if (key === "o" || key === "O") {
      toggleOverview();
      e.preventDefault();
    } else if (key === "f" || key === "F") {
      toggleFullscreen();
      e.preventDefault();
    } else if (key === forwardKey || key === "PageDown" || (key === " " && !e.shiftKey && !interactiveTarget)) {
      next();
      e.preventDefault();
    } else if (key === backKey || key === "PageUp" || (key === " " && e.shiftKey && !interactiveTarget)) {
      prev();
      e.preventDefault();
    } else if (key === "Home") {
      goTo(0);
      e.preventDefault();
    } else if (key === "End") {
      goTo(slideEls.length - 1);
      e.preventDefault();
    }
  }

  /* ---------- touch ---------- */

  function onTouchStart(e) {
    var t = e.changedTouches && e.changedTouches[0];
    if (!t) return;
    touchStart = { x: t.clientX, y: t.clientY };
  }

  function onTouchEnd(e) {
    if (!touchStart) return;
    var t = e.changedTouches && e.changedTouches[0];
    var start = touchStart;
    touchStart = null;
    if (!t) return;
    if (quizIsOpen()) return;
    var overview = document.querySelector(".overview.is-open, .help.is-open");
    if (overview) return;

    var dx = t.clientX - start.x;
    var dy = t.clientY - start.y;
    if (Math.abs(dx) < 50) return;
    if (Math.abs(dy) > Math.abs(dx)) return; // vertical swipe: ignore

    // LTR: swipe left advances. RTL mirrors: swipe right advances.
    var forward = isRTL() ? dx > 0 : dx < 0;
    if (forward) next();
    else prev();
  }

  /* ---------- localization of static chrome ---------- */

  function localizeChrome() {
    if (!isArabic()) return;
    var overviewTitle = document.querySelector(".overview__title");
    if (overviewTitle) overviewTitle.textContent = "نظرة عامة";
    var helpTitle = document.querySelector(".help__title");
    if (helpTitle) helpTitle.textContent = "اختصارات لوحة المفاتيح";

    var labels = {
      overview: "نظرة عامة",
      fullscreen: "ملء الشاشة",
      help: "المساعدة",
      prev: "الشريحة السابقة",
      next: "الشريحة التالية",
      "close-overview": "إغلاق",
      "close-help": "إغلاق",
    };
    Object.keys(labels).forEach(function (action) {
      var btn = document.querySelector('[data-action="' + action + '"]');
      if (btn) btn.setAttribute("aria-label", labels[action]);
    });
  }

  /* ---------- init ---------- */

  function init() {
    if (initialized) return;
    initialized = true;

    trackEl = document.querySelector(".deck__track");
    deckEl = document.querySelector(".deck") || document.getElementById("deck");
    if (!trackEl) return;

    deckData = window.ISHRAHLY_DECK;
    if (!deckData || !Array.isArray(deckData.slides) || deckData.slides.length === 0) {
      showError(
        isArabic()
          ? "تعذّر تحميل هذا الدرس: ملف content/deck.js مفقود أو غير صالح."
          : "This deck could not be loaded: content/deck.js is missing or invalid."
      );
      return;
    }
    meta = deckData.meta || {};
    if (meta.title) document.title = meta.title;

    fillIcons(document);
    localizeChrome();

    var rendered;
    try {
      var render = window.Ishrahly.render;
      if (!render || typeof render.renderDeck !== "function") {
        throw new Error("window.Ishrahly.render.renderDeck is not available");
      }
      rendered = render.renderDeck(deckData, trackEl);
    } catch (err) {
      showError(
        "This deck could not be rendered: " +
          (err && err.message ? err.message : "content/deck.js is missing or invalid.")
      );
      return;
    }

    if (Array.isArray(rendered)) slideEls = rendered;
    else if (rendered && Array.isArray(rendered.slides)) slideEls = rendered.slides;
    else slideEls = Array.prototype.slice.call(trackEl.querySelectorAll(".slide"));

    state.slides = slideEls;

    var dir = meta.direction || "ltr";
    document.documentElement.dataset.direction = dir;
    if (deckEl) deckEl.dataset.direction = dir;
    // render.js may have built icons inside slides after the first fill.
    fillIcons(document);

    // Quiz bars/sheets for every slide that carries a quiz.
    var quiz = quizModule();
    if (quiz && typeof quiz.init === "function") {
      slideEls.forEach(function (slideEl, i) {
        var d = deckData.slides[i];
        if (d && d.quiz) {
          try { quiz.init(slideEl, d.quiz, slideIdOf(slideEl, i)); } catch (e) { /* ignore */ }
        }
      });
    }

    buildOverview();

    // Chrome button actions (single delegated listener).
    var root = deckEl || document;
    root.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest("[data-action]") : null;
      if (!btn) return;
      var action = btn.getAttribute("data-action");
      if (action === "next") next();
      else if (action === "prev") prev();
      else if (action === "overview") toggleOverview();
      else if (action === "close-overview") toggleOverview(false);
      else if (action === "fullscreen") toggleFullscreen();
      else if (action === "help") toggleHelp();
      else if (action === "close-help") toggleHelp(false);
    });

    document.addEventListener("keydown", onKeydown);
    window.addEventListener("hashchange", onHashChange);
    root.addEventListener("touchstart", onTouchStart, { passive: true });
    root.addEventListener("touchend", onTouchEnd, { passive: true });
    root.addEventListener("mousemove", pokeChrome, { passive: true });
    document.addEventListener("fullscreenchange", function () {
      if (!document.fullscreenElement) pokeChrome();
      else pokeChrome();
    });

    var start = indexFromHash();
    goTo(start >= 0 ? start : 0, { updateHash: false });
  }

  /* ---------- public API ---------- */

  window.Ishrahly.nav = {
    goTo: goTo,
    next: next,
    prev: prev,
    toggleOverview: toggleOverview,
    toggleFullscreen: toggleFullscreen,
    toggleHelp: toggleHelp,
  };
  window.Ishrahly.deck = {
    init: init,
    goTo: goTo,
    next: next,
    prev: prev,
    toggleOverview: toggleOverview,
    toggleFullscreen: toggleFullscreen,
    toggleHelp: toggleHelp,
    renderReview: renderReview,
    announce: announce,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
