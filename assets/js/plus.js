/* ==========================================================================
   GUT STUDIO – das Plus
   Das Plus ist der Schalter der Seite: Ein Klick klappt das Verzeichnis auf,
   dabei fliegt es in die Ecke oben rechts und dreht sich zum ×.
   Beim Scrollen läuft es am rechten Rand mit nach unten und ist so immer
   erreichbar. Auf der Startseite ist es zuerst das Plus aus „GUT+“.
   Ohne JavaScript öffnet der Link „Verzeichnis“ dieselbe Liste (:target).
   ========================================================================== */
(function () {
  "use strict";

  var DURATION = 520;                                 // Aufklappen in ms, wie .index in style.css
  var TOP = 34;                                       // Höhe der Kopfzeile (Mitte)
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var root = document.documentElement;
  var index = document.getElementById("verzeichnis");
  if (!index) return;
  var slot = document.querySelector(".hero-plus");    // nur auf der Startseite
  var openers = document.querySelectorAll("[data-index-open]");
  var closer = index.querySelector("[data-index-close]");
  var behind = document.querySelectorAll("body > header, body > main, body > footer");
  var images = document.querySelectorAll("img.bleed");
  var mark = document.createElement("button");
  var queued = false;
  var isOpen = false, fold = 0, foldFrom = 0, foldStart = 0;   // fold: 0 = zu, 1 = auf
  var lastFocus = null;

  function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function mix(a, b, t) { return a + (b - a) * t; }

  function draw() {
    queued = false;
    var vw = root.clientWidth, vh = window.innerHeight;
    var max = Math.max(0, root.scrollHeight - vh);
    var y = clamp(window.scrollY, 0, max);
    var progress = max > 0 ? y / max : 0;
    var still = reduceMotion.matches;

    // Auf- und Zuklappen
    var goal = isOpen ? 1 : 0;
    if (fold !== goal) {
      var part = still ? 1 : clamp((performance.now() - foldStart) / DURATION, 0, 1);
      fold = part === 1 ? goal : mix(foldFrom, goal, ease(part));
      if (part < 1) queue();
    }

    // Ruheplatz: Mitte des rechten Seitenrands, von der Kopfzeile bis kurz vor unten
    var gutter = parseFloat(getComputedStyle(document.querySelector(".site-footer .wrap")).paddingRight);
    var small = clamp(gutter * 0.4, 12, 18), size = small;
    var edge = vw - gutter / 2;
    var cx = edge, cy = still ? TOP : mix(TOP, vh - TOP, progress);
    var turn = still ? 0 : progress * 360;
    var inWord = false;

    if (slot) {
      var r = slot.getBoundingClientRect();
      var way = Math.min(vh * 0.7, max * 0.9);
      var t = still ? (r.bottom < 0 ? 1 : 0) : (way > 0 ? ease(clamp(y / way, 0, 1)) : 0);
      size = mix(r.width, size, t);
      cx = mix(r.left + r.width / 2, cx, t);
      cy = mix(r.top + r.height / 2, cy, t);
      inWord = t === 0 && fold === 0;                 // das Plus im Wort ist zu sehen, der Knopf liegt unsichtbar darüber
      slot.style.visibility = inWord ? "" : "hidden";
    }

    // Offen: oben rechts, auf der Spitze stehend (×)
    size = mix(size, small, fold);
    cx = mix(cx, edge, fold);
    cy = mix(cy, TOP, fold);
    turn = mix(turn, Math.round(turn / 90) * 90 + 45, fold);

    // Weiß auf Bildern und auf dem aufgeklappten Verzeichnis, sonst in der Farbe der Seite
    var light = fold * vh > cy;
    for (var i = 0; i < images.length && !light; i++) {
      var b = images[i].getBoundingClientRect();
      light = b.top < cy && b.bottom > cy && b.right > cx;
    }
    mark.classList.toggle("is-light", light);
    mark.classList.toggle("is-ghost", inWord);
    mark.style.width = mark.style.height = size + "px";
    mark.style.translate = (cx - size / 2) + "px " + (cy - size / 2) + "px";
    mark.style.transform = "rotate(" + turn + "deg)";
  }

  function queue() {
    if (!queued) { queued = true; requestAnimationFrame(draw); }
  }

  function toggle(open) {
    if (open === isOpen) return;
    isOpen = open;
    foldFrom = fold;
    foldStart = performance.now();
    index.classList.toggle("is-open", open);
    root.classList.toggle("has-index", open);
    mark.setAttribute("aria-expanded", String(open));
    mark.setAttribute("aria-label", open ? "Verzeichnis schließen" : "Verzeichnis öffnen");
    for (var i = 0; i < behind.length; i++) behind[i].inert = open;
    if (open) {
      lastFocus = document.activeElement;
      closer.focus({ preventScroll: true });
    } else if (lastFocus) {
      lastFocus.focus({ preventScroll: true });
      lastFocus = null;
    }
    queue();
  }

  mark.type = "button";
  mark.className = "plus-mark";
  mark.setAttribute("aria-label", "Verzeichnis öffnen");
  mark.setAttribute("aria-expanded", "false");
  mark.setAttribute("aria-controls", "verzeichnis");
  mark.addEventListener("click", function () { toggle(!isOpen); });
  document.body.appendChild(mark);

  for (var i = 0; i < openers.length; i++) {
    openers[i].addEventListener("click", function (e) { e.preventDefault(); toggle(true); });
  }
  closer.addEventListener("click", function (e) { e.preventDefault(); toggle(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && isOpen) toggle(false); });
  // Eintrag auf derselben Seite (z. B. eine Person): zuklappen, dann springt die Seite dorthin
  index.addEventListener("click", function (e) {
    var a = e.target.closest("a[href]");
    if (!a || a === closer || e.defaultPrevented) return;
    if (a.pathname === location.pathname) { lastFocus = null; toggle(false); }
  });
  // Mit „Zurück“ aus dem Browser-Speicher geholt: Verzeichnis wieder zu
  window.addEventListener("pageshow", function (e) { if (e.persisted) toggle(false); });

  if (location.hash === "#verzeichnis") { location.hash = ""; toggle(true); }

  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  window.addEventListener("load", draw);
  // Seitenhöhe ändert sich, z. B. beim Aufklappen der Lebensläufe
  if (window.ResizeObserver) new ResizeObserver(queue).observe(document.body);
  draw();
})();
