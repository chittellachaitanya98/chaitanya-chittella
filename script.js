(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fallback = document.getElementById("fallback");
  var canvas = document.getElementById("world");
  var trail = document.getElementById("trail");
  var panel = document.getElementById("panel");
  var keysNav = document.getElementById("works-keys");
  var params = new URLSearchParams(location.search);
  var forceFallback = params.get("fallback") === "1" || params.get("nowebgl") === "1";
  var shot = params.get("shot");
  var catalog = window.WorkCatalog || { WORKS: {}, ORDER: [], CHAPTER: {} };
  var lastFocus = null;
  var panelId = "";

  function showFallback() {
    document.body.classList.remove("world-on");
    document.body.classList.add("fallback-on");
    if (fallback) fallback.hidden = false;
    if (canvas) canvas.style.display = "none";
    if (trail) trail.style.display = "none";
    if (keysNav) keysNav.hidden = true;
  }

  function splitWords() {
    var h1 = document.querySelector("[data-words]");
    if (!h1) return;
    var text = h1.textContent.trim();
    h1.setAttribute("aria-label", text);
    if (reduce) { h1.classList.add("is-in"); return; }
    h1.textContent = "";
    text.split(/(\s+)/).forEach(function (part) {
      if (/^\s+$/.test(part)) { h1.appendChild(document.createTextNode(part)); return; }
      var s = document.createElement("span"); s.className = "w"; s.textContent = part; h1.appendChild(s);
    });
    requestAnimationFrame(function () {
      h1.querySelectorAll(".w").forEach(function (el, i) { el.style.transitionDelay = (40 + i * 55) + "ms"; });
      h1.classList.add("is-in");
    });
  }

  function chapterFromT(t) {
    if (window.ScrollWorld && window.ScrollWorld.chapterFromT) return window.ScrollWorld.chapterFromT(t);
    if (t < 0.26) return "mech";
    if (t < 0.50) return "tcs";
    if (t < 0.72) return "ds";
    if (t < 0.84) return "oag-admin";
    if (t < 0.93) return "oag-dev";
    return "now";
  }

  function scrollToChapter(ch) {
    var map = { mech: "ch-1", tcs: "ch-2", ds: "ch-3", "oag-admin": "ch-4", "oag-dev": "ch-5", now: "ch-6" };
    var el = document.getElementById(map[ch] || "hero");
    if (el) el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }

  function syncFilm() {
    var t = window.ScrollWorld ? window.ScrollWorld.t : 0;
    var ch = chapterFromT(t);
    if (shot === "hero" || shot === "mech" || shot === "stone") ch = "mech";
    else if (shot === "tcs") ch = "tcs";
    else if (shot === "ds") ch = "ds";
    else if (shot === "oag" || shot === "mid-oag") ch = "oag-admin";
    else if (shot === "fly") ch = "oag-dev";
    else if (shot === "panel") ch = "oag-admin";
    else if (shot === "now") ch = "now";
    document.documentElement.setAttribute("data-film", ch);
    if (shot === "hero") document.body.classList.add("hero-clean");
    if (shot && shot !== "panel") document.body.classList.add("shot-clean");
    if (!keysNav) return;
    keysNav.querySelectorAll("button").forEach(function (b) {
      var w = catalog.WORKS[b.dataset.work];
      b.hidden = !w || w.chapter !== ch;
    });
  }

  function neighbors(id) {
    var list = catalog.ORDER.filter(function (k) { return catalog.WORKS[k]; });
    var i = list.indexOf(id);
    return { prev: list[(i - 1 + list.length) % list.length], next: list[(i + 1) % list.length] };
  }

  function focusables() {
    if (!panel) return [];
    return Array.prototype.slice.call(panel.querySelectorAll("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])")).filter(function (el) {
      return !el.hidden && !el.disabled && el.offsetParent !== null;
    });
  }

  function setInert(on) {
    ["story", "works-keys"].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      if (on) el.setAttribute("inert", "");
      else el.removeAttribute("inert");
    });
    var chrome = document.querySelector(".chrome");
    if (chrome) {
      if (on) chrome.setAttribute("inert", "");
      else chrome.removeAttribute("inert");
    }
  }

  function fillPanel(id) {
    var w = catalog.WORKS[id];
    if (!w || !panel) return false;
    panelId = id;
    document.getElementById("panel-kicker").textContent = (catalog.CHAPTER && catalog.CHAPTER[w.chapter]) || w.chapter || "";
    document.getElementById("panel-title").textContent = w.title || "";
    document.getElementById("panel-did").textContent = w.did || "";
    document.getElementById("panel-stack").textContent = w.stack || "";
    var metric = document.getElementById("panel-metric");
    if (metric) { metric.textContent = w.metric || ""; metric.hidden = !w.metric; }
    return true;
  }

  function flyWork(id, snap) {
    if (window.ScrollWorld && window.ScrollWorld.focusWork) window.ScrollWorld.focusWork(id || "", !!snap);
  }

  function openPanel(id) {
    if (!fillPanel(id)) return;
    lastFocus = document.activeElement;
    flyWork(id, shot === "panel");
    panel.hidden = false;
    document.body.classList.add("panel-on");
    setInert(true);
    var close = document.getElementById("panel-close");
    if (close) close.focus();
  }
  function closePanel() {
    if (!panel || panel.hidden) return;
    panel.hidden = true;
    document.body.classList.remove("panel-on");
    flyWork("", false);
    setInert(false);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function fillKeys() {
    if (!keysNav) return;
    catalog.ORDER.forEach(function (id) {
      var w = catalog.WORKS[id];
      if (!w) return;
      var b = document.createElement("button");
      b.type = "button"; b.dataset.work = id; b.textContent = w.title;
      b.addEventListener("click", function () { openPanel(id); });
      keysNav.appendChild(b);
    });
  }

  splitWords();
  fillKeys();
  if (shot) {
    var mapShot = { hero: "hero", mech: "ch-1", tcs: "ch-2", ds: "ch-3", oag: "ch-4", "mid-oag": "ch-4", panel: "ch-4", stone: "ch-1", fly: "ch-5", now: "ch-6" };
    var keep = mapShot[shot] || "hero";
    document.querySelectorAll(".shot").forEach(function (sec) {
      if (sec.id === keep) { sec.style.minHeight = "100vh"; sec.style.display = "flex"; }
      else sec.style.display = "none";
    });
  }

  if (forceFallback) { showFallback(); return; }

  var ok = false;
  if (window.ScrollWorld && canvas) {
    try { ok = window.ScrollWorld.init(canvas); } catch (err) { ok = false; }
  }
  if (!ok) { showFallback(); return; }
  document.body.classList.add("world-on");
  if (fallback) fallback.hidden = true;
  window.addEventListener("scroll", syncFilm, { passive: true });
  syncFilm();
  if (window.ScrollWorld.setHandlers) {
    window.ScrollWorld.setHandlers(function (id) {
      if (!id) return;
      if (id.indexOf("stone:") === 0) {
        var ch = id.slice(6);
        if (window.ScrollWorld.focusChapter) window.ScrollWorld.focusChapter(ch, reduce);
        if (!shot) scrollToChapter(ch);
        return;
      }
      openPanel(id);
    }, function (id) {
      document.body.classList.toggle("is-door", !!id);
    });
  }
  if (panel) panel.addEventListener("click", function (e) {
    if (e.target && e.target.getAttribute("data-close")) closePanel();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closePanel(); return; }
    if (panel && !panel.hidden) {
      if (e.key === "ArrowRight") { e.preventDefault(); openPanel(neighbors(panelId).next); }
      if (e.key === "ArrowLeft") { e.preventDefault(); openPanel(neighbors(panelId).prev); }
      if (e.key === "Tab") {
        var list = focusables();
        if (!list.length) return;
        var first = list[0], last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
  });
  var prev = document.getElementById("panel-prev");
  var next = document.getElementById("panel-next");
  if (prev) prev.addEventListener("click", function () { openPanel(neighbors(panelId).prev); });
  if (next) next.addEventListener("click", function () { openPanel(neighbors(panelId).next); });
  if (shot === "panel") openPanel("matter-transfer");
})();
