/* ishrahly quiz — classic script, attaches to window.Ishrahly.quiz.
   Inline bottom-sheet quiz (SPEC §14): bar in .quiz (built by render.js),
   scrim + sheet appended to the slide element by init().
   All sheet styles (quiz-sheet__*, quiz-option) live in css/deck.css. */
window.Ishrahly = window.Ishrahly || {};

(function () {
  var Ishrahly = window.Ishrahly;

  var STRINGS = {
    en: {
      quizBar: "Check your understanding · 1 question",
      quizLabel: "Check your understanding",
      close: "Close",
      tryAgain: "Try again",
      next: "Next slide",
      notQuite: "Not quite — try again."
    },
    ar: {
      quizBar: "اختبر فهمك · سؤال واحد",
      quizLabel: "اختبر فهمك",
      close: "إغلاق",
      tryAgain: "حاول مرة أخرى",
      next: "الشريحة التالية",
      notQuite: "ليس صحيحًا تمامًا — حاول مرة أخرى."
    }
  };

  var registry = new Map(); // slideId -> entry
  var bySlide = new Map();  // slide element -> entry
  var currentOpen = null;
  var keyBound = false;

  /* ---------- helpers ---------- */

  function ensureState() {
    if (!Ishrahly.state || typeof Ishrahly.state !== "object") {
      Ishrahly.state = { index: 0, slides: [], score: 0, answers: {}, quizOpen: false };
    }
    if (!Ishrahly.state.answers || typeof Ishrahly.state.answers !== "object") Ishrahly.state.answers = {};
    if (typeof Ishrahly.state.score !== "number") Ishrahly.state.score = 0;
    return Ishrahly.state;
  }

  function langOf() {
    try {
      if (typeof document !== "undefined" && document.documentElement) {
        return document.documentElement.lang || document.documentElement.getAttribute("lang") || "en";
      }
    } catch (e) {}
    return "en";
  }

  function isAr() { return /^ar($|[-_])/i.test(langOf()); }

  function txt(key) {
    // Prefer render.js's shared helper when present and it knows the key.
    try {
      if (typeof Ishrahly.t === "function") {
        var v = Ishrahly.t(key);
        if (v && v !== key && STRINGS.en[key] && v) {
          // Our render helper returns the English fallback for unknown keys;
          // accept its answer only if it is a known string in either table.
          if (Object.values(STRINGS.en).indexOf(v) !== -1 || Object.values(STRINGS.ar).indexOf(v) !== -1) return v;
        }
      }
    } catch (e) {}
    var table = isAr() ? STRINGS.ar : STRINGS.en;
    return table[key] || STRINGS.en[key] || key;
  }

  function el() {
    var u = Ishrahly.utils || {};
    if (typeof u.el === "function") return u.el.apply(null, arguments);
    // Fallback if utils.js failed to load (should not happen per script order).
    var tag = arguments[0], attrs = arguments[1] || {}, children = arguments[2];
    var node = document.createElement(tag);
    Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === "class") node.className = String(v);
      else if (k === "text") node.textContent = String(v);
      else if (k === "style") node.setAttribute("style", String(v));
      else if (v === true) node.setAttribute(k, "");
      else node.setAttribute(k, String(v));
    });
    if (children != null) {
      [].concat(children).forEach(function (c) {
        if (c == null) return;
        node.appendChild(typeof c === "object" ? c : document.createTextNode(String(c)));
      });
    }
    return node;
  }

  function iconHtml(name) {
    try {
      if (typeof Ishrahly.icon === "function") return Ishrahly.icon(name) || "";
      if (Ishrahly.icons && Ishrahly.icons[name]) return Ishrahly.icons[name];
    } catch (e) {}
    return "";
  }


  function findEntry(arg) {
    if (arg == null) {
      if (currentOpen) return currentOpen;
      var active = null;
      registry.forEach(function (entry) {
        if (!active && entry.slideEl && entry.slideEl.classList && entry.slideEl.classList.contains("is-active")) active = entry;
      });
      if (active) return active;
      var first = null;
      registry.forEach(function (entry) { if (!first) first = entry; });
      return first;
    }
    if (typeof arg === "string") return registry.get(arg) || null;
    if (bySlide.has(arg)) return bySlide.get(arg);
    var found = null;
    registry.forEach(function (entry) {
      if (found) return;
      if (entry.slideEl === arg || entry.sheet === arg || entry.bar === arg) found = entry;
      else if (entry.slideEl && typeof entry.slideEl.contains === "function" && entry.slideEl.contains(arg)) found = entry;
    });
    return found;
  }

  function recomputeScore() {
    var state = ensureState();
    var correct = 0;
    Object.keys(state.answers).forEach(function (k) {
      if (state.answers[k] && state.answers[k].correct) correct++;
    });
    state.score = correct;
    return correct;
  }

  function getScore() {
    var state = ensureState();
    var correct = recomputeScore();
    var total = state._quizTotal || registry.size || Object.keys(state.answers).length;
    return { correct: correct, total: total, answers: state.answers };
  }

  function updateScoreChips() {
    var score = getScore();
    registry.forEach(function (entry) {
      if (!entry.scoreSpan) return;
      if (score.total > 0) {
        entry.scoreSpan.hidden = false;
        entry.scoreSpan.textContent = "✓ " + score.correct + "/" + score.total;
      } else {
        entry.scoreSpan.hidden = true;
        entry.scoreSpan.textContent = "";
      }
    });
  }

  function markIcon(optionBtn, name) {
    // Remove any previous marker icon, then append the new one.
    var old = optionBtn.querySelector(".quiz-option__icon");
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var html = iconHtml(name);
    if (!html) return;
    var span = el("span", { class: "quiz-option__icon", "aria-hidden": "true" });
    span.innerHTML = html;
    optionBtn.appendChild(span);
  }

  function clearMarks(entry) {
    entry.options.forEach(function (btn) {
      btn.classList.remove("is-correct");
      btn.classList.remove("is-wrong");
      btn.classList.remove("is-selected");
      btn.setAttribute("aria-pressed", "false");
      btn.disabled = false;
      var icon = btn.querySelector(".quiz-option__icon");
      if (icon && icon.parentNode) icon.parentNode.removeChild(icon);
    });
  }

  function setFeedback(entry, text, stateClass, iconName) {
    var fb = entry.feedback;
    fb.textContent = "";
    fb.classList.remove("is-correct");
    fb.classList.remove("is-wrong");
    if (!text) return;
    if (iconName) {
      var html = iconHtml(iconName);
      if (html) {
        var span = el("span", { "aria-hidden": "true" });
        span.innerHTML = html;
        fb.appendChild(span);
      }
    }
    fb.appendChild(document.createTextNode(text));
    if (stateClass) fb.classList.add(stateClass);
  }

  function refreshFromState(entry) {
    if (!entry.slideId) return;
    var rec = ensureState().answers[entry.slideId];
    if (!rec) return;
    if (rec.correct) {
      var correctBtn = entry.options[entry.quiz.correct];
      if (correctBtn) {
        correctBtn.classList.add("is-correct");
        correctBtn.setAttribute("aria-pressed", "true");
        markIcon(correctBtn, "check");
      }
      entry.options.forEach(function (b) { b.disabled = true; });
      setFeedback(entry, entry.quiz.explanation || "", "is-correct", "check");
      entry.retry.hidden = true;
      entry.next.hidden = false;
    }
  }

  /* ---------- open / close / answer ---------- */

  function open(slideEl) {
    var entry = findEntry(slideEl);
    if (!entry) return false;
    if (currentOpen && currentOpen !== entry) closeEntry(currentOpen, false);
    try { entry.lastFocused = document.activeElement; } catch (e) {}
    entry.sheet.classList.add("is-open");
    entry.slideEl.classList.add("has-quiz-open");
    ensureState().quizOpen = true;
    currentOpen = entry;
    ensureKeyBinding();
    var target = entry.options[0] || entry.closeBtn;
    try { if (target) target.focus(); } catch (e) {}
    return true;
  }

  function closeEntry(entry, restoreFocus) {
    if (!entry) return;
    entry.sheet.classList.remove("is-open");
    entry.slideEl.classList.remove("has-quiz-open");
    if (currentOpen === entry) currentOpen = null;
    var state = ensureState();
    // quizOpen stays true only while another sheet is open.
    state.quizOpen = !!currentOpen;
    if (restoreFocus !== false && entry.bar) {
      try { entry.bar.focus(); } catch (e) {}
    }
  }

  function close(slideEl) {
    var entry = slideEl == null ? currentOpen : findEntry(slideEl);
    if (!entry) return;
    closeEntry(entry, true);
  }

  function retryEntry(entry) {
    if (!entry) return;
    clearMarks(entry);
    setFeedback(entry, "", null, null);
    entry.retry.hidden = true;
    entry.next.hidden = true;
  }

  function answer(slideEl, idx) {
    // Flexible signature: answer(index) uses the currently open sheet.
    if (typeof slideEl === "number" && idx == null) { idx = slideEl; slideEl = currentOpen ? currentOpen.slideEl : null; }
    var entry = findEntry(slideEl);
    if (!entry || !entry.quiz) return false;
    idx = Number(idx);
    var options = entry.quiz.options || [];
    if (!Number.isInteger(idx) || idx < 0 || idx >= options.length) return false;
    var pickedBtn = entry.options[idx];
    if (!pickedBtn) return false;
    if (pickedBtn.disabled) return false; // already solved

    var state = ensureState();
    var slideId = entry.slideId;
    var correct = idx === entry.quiz.correct;
    var rec = slideId ? state.answers[slideId] : null;
    var isFirst = !rec;
    if (!rec) {
      rec = { firstAttempt: idx, correct: correct, attempts: 1, concept: entry.quiz.concept || "" };
      if (slideId) state.answers[slideId] = rec;
    } else {
      rec.attempts = (rec.attempts || 1) + 1;
      // firstAttempt and correct never change after the first try.
    }
    recomputeScore();
    if (typeof state._quizTotal === "number") { /* preserve deck.js total */ }
    else state._quizTotal = Math.max(registry.size || 0, Object.keys(state.answers).length);

    // Mark options: clear a previous wrong pick, keep first-attempt record.
    entry.options.forEach(function (btn, i) {
      btn.classList.remove("is-correct");
      btn.classList.remove("is-wrong");
      btn.classList.toggle("is-selected", i === idx);
      btn.setAttribute("aria-pressed", i === idx ? "true" : "false");
      var icon = btn.querySelector(".quiz-option__icon");
      if (icon && icon.parentNode) icon.parentNode.removeChild(icon);
    });

    if (correct) {
      pickedBtn.classList.remove("is-selected");
      pickedBtn.classList.add("is-correct");
      markIcon(pickedBtn, "check");
      entry.options.forEach(function (b) { b.disabled = true; });
      setFeedback(entry, entry.quiz.explanation || "", "is-correct", "check");
      entry.retry.hidden = true;
      entry.next.hidden = false;
    } else {
      pickedBtn.classList.add("is-wrong");
      markIcon(pickedBtn, "x");
      var explanation = entry.quiz.explanation || "";
      var feedbackText = (explanation ? explanation + " " : "") + txt("notQuite");
      setFeedback(entry, feedbackText, "is-wrong", "x");
      entry.retry.hidden = false;
      entry.next.hidden = true;
    }

    updateScoreChips();

    try {
      if (typeof window !== "undefined" && typeof window.dispatchEvent === "function" && typeof CustomEvent === "function") {
        window.dispatchEvent(new CustomEvent("ishrahly:quizanswer", {
          detail: { slideId: slideId, correct: correct, firstAttempt: rec.firstAttempt }
        }));
      }
    } catch (e) {}

    return correct;
  }

  /* ---------- focus trap + keys ---------- */

  function focusableIn(sheet) {
    var nodes = sheet.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
    var out = [];
    nodes.forEach(function (n) {
      if (n.hidden) return;
      if (n.closest && n.closest("[hidden]")) return;
      out.push(n);
    });
    return out;
  }

  function onKeydown(event) {
    var entry = currentOpen;
    if (!entry) return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      close(entry.slideEl);
      return;
    }
    if (event.key >= "1" && event.key <= "4") {
      var idx = parseInt(event.key, 10) - 1;
      if (idx < entry.options.length && entry.options[idx] && !entry.options[idx].disabled) {
        event.preventDefault();
        event.stopPropagation();
        answer(entry.slideEl, idx);
      }
      return;
    }
    if (event.key !== "Tab") return;
    var focusables = focusableIn(entry.sheet);
    if (!focusables.length) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function ensureKeyBinding() {
    if (keyBound) return;
    try {
      if (typeof document !== "undefined" && document.addEventListener) {
        document.addEventListener("keydown", onKeydown, true);
        keyBound = true;
      }
    } catch (e) {}
  }

  /* ---------- init ---------- */

  function init(slideEl, quiz, slideId) {
    if (!slideEl || !quiz) return null;
    ensureState();
    ensureKeyBinding();

    slideId = String(
      slideId ||
      (slideEl.dataset && slideEl.dataset.slideId) ||
      (typeof slideEl.getAttribute === "function" ? slideEl.getAttribute("data-slide-id") : "") ||
      ""
    );
    var existing = slideId ? registry.get(slideId) : null;
    if (existing && existing.slideEl === slideEl) return existing;
    if (slideEl._ishrahlyQuizEntry) return slideEl._ishrahlyQuizEntry;
    if (typeof slideEl.querySelector === "function" && slideEl.querySelector(".quiz-sheet")) {
      // Sheet already built (e.g. double init) — do not duplicate.
      var found = findEntry(slideEl);
      if (found) return found;
    }

    // Bar: reuse render.js's .quiz > .quiz-bar, or build one.
    var container = slideEl.querySelector ? slideEl.querySelector(".quiz") : null;
    if (!container) {
      container = el("div", { class: "quiz" });
      var footer = slideEl.querySelector ? slideEl.querySelector(".slide__footer") : null;
      if (footer && footer.parentNode === slideEl) slideEl.insertBefore(container, footer);
      else slideEl.appendChild(container);
    }
    var bar = container.querySelector ? container.querySelector(".quiz-bar") : null;
    if (!bar) {
      bar = el("button", { class: "quiz-bar", type: "button" });
      container.appendChild(bar);
    }
    // Rebuild bar contents: dot + label + score chip.
    bar.textContent = "";
    bar.appendChild(el("span", { class: "quiz-bar__dot", "aria-hidden": "true" }));
    bar.appendChild(document.createTextNode(txt("quizBar")));
    var scoreSpan = el("span", { class: "quiz-bar__score", "aria-hidden": "true", hidden: true });
    bar.appendChild(scoreSpan);

    // Sheet + scrim go on the slide element, NOT inside .quiz.
    var key = String(slideId || ("quiz-" + (registry.size + 1))).replace(/\s+/g, "-");
    var questionId = "quiz-question-" + key;
    var scrim = el("div", { class: "quiz-scrim", "aria-hidden": "true" });
    var sheet = el("div", {
      class: "quiz-sheet", role: "dialog", "aria-modal": "true",
      "aria-labelledby": questionId
    });

    var closeBtn = el("button", {
      class: "quiz-sheet__close", type: "button", "aria-label": txt("close")
    });
    var closeIcon = iconHtml("x");
    if (closeIcon) closeBtn.innerHTML = closeIcon;
    else closeBtn.textContent = "×";

    var header = el("div", { class: "quiz-sheet__header" }, [
      el("span", { class: "quiz-sheet__label", text: txt("quizLabel") }),
      closeBtn
    ]);
    sheet.appendChild(header);
    sheet.appendChild(el("p", { class: "quiz-sheet__question", id: questionId, text: String(quiz.question || "") }));

    var optionsBox = el("div", {
      class: "quiz-sheet__options", role: "group", "aria-labelledby": questionId
    });
    var optionBtns = [];
    (Array.isArray(quiz.options) ? quiz.options : []).forEach(function (opt, i) {
      var btn = el("button", {
        class: "quiz-option", type: "button",
        "aria-pressed": "false",
        "aria-keyshortcuts": String(i + 1),
        text: String(opt)
      });
      optionBtns.push(btn);
      optionsBox.appendChild(btn);
    });
    sheet.appendChild(optionsBox);

    var feedback = el("div", { class: "quiz-sheet__feedback", "aria-live": "polite" });
    sheet.appendChild(feedback);

    var retryBtn = el("button", { class: "quiz-sheet__retry", type: "button", hidden: true, text: txt("tryAgain") });
    var nextBtn = el("button", { class: "quiz-sheet__next", type: "button", hidden: true, text: txt("next") });
    var actions = el("div", { class: "quiz-sheet__actions" }, [retryBtn, nextBtn]);
    sheet.appendChild(actions);

    slideEl.appendChild(scrim);
    slideEl.appendChild(sheet);

    var entry = {
      slideEl: slideEl, quiz: quiz, slideId: slideId,
      container: container, bar: bar, scoreSpan: scoreSpan,
      scrim: scrim, sheet: sheet, closeBtn: closeBtn,
      options: optionBtns, feedback: feedback,
      retry: retryBtn, next: nextBtn,
      lastFocused: null
    };

    // Wiring (entry exists now, so handlers can close over it).
    bar.addEventListener("click", function () {
      if (currentOpen === entry) close(slideEl);
      else open(slideEl);
    });
    closeBtn.addEventListener("click", function () { close(slideEl); });
    scrim.addEventListener("click", function () { close(slideEl); });
    optionBtns.forEach(function (btn, i) {
      btn.addEventListener("click", function () { answer(slideEl, i); });
    });
    retryBtn.addEventListener("click", function () { retryEntry(entry); });
    nextBtn.addEventListener("click", function () {
      close(slideEl);
      try { if (Ishrahly.nav && typeof Ishrahly.nav.next === "function") Ishrahly.nav.next(); } catch (e) {}
    });

    if (slideId) registry.set(slideId, entry);
    bySlide.set(slideEl, entry);
    slideEl._ishrahlyQuizEntry = entry;

    var state = ensureState();
    state._quizTotal = Math.max(state._quizTotal || 0, registry.size);
    refreshFromState(entry);
    updateScoreChips();
    return entry;
  }

  ensureState();

  Ishrahly.quiz = {
    init: init,
    open: open,
    close: close,
    isOpen: function () { return !!currentOpen; },
    answer: answer,
    retry: function (slideEl) { retryEntry(findEntry(slideEl)); },
    getScore: getScore,
    // exposed for deck.js if it wants the live registry size
    _registry: registry
  };
  // Convenience alias used by some callers.
  Ishrahly.getScore = getScore;
})();
