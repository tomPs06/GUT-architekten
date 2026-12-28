/* ==========================================================================
   GUT STUDIO – Verzeichnis
   Das Dreieck ist der Knopf und die Fläche zugleich: Beim Öffnen wächst es über
   die ganze Seite, beim Schließen zieht es sich an seinen Platz zurück.
   Geöffnet wird über das Dreieck vor „GUT Studio“, geschlossen
   über das Dreieck, „Schließen“ oder die Esc-Taste.
   Ohne JavaScript öffnet der Link dieselbe Liste (:target in style.css).
   ========================================================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  var index = document.getElementById("verzeichnis");
  if (!index) return;
  var openers = document.querySelectorAll("[data-index-open]");
  var closer = index.querySelector(".index-link");
  var behind = document.querySelectorAll("body > header, body > main, body > footer");
  var isOpen = false;
  var lastFocus = null;
  var GROW = 700;       /* Dauer in ms, wie in style.css */
  var grown = 0;
  var mark = document.querySelector("body > .site-header .index-mark > span");

  /* Beim Scrollen bleibt nur das Dreieck stehen und dreht sich mit: eine
     Drittelumdrehung (dann steht es wieder aufrecht) alle 480 px. Das Drehen macht
     der Browser selbst (mark-spin in style.css), nur ältere brauchen es von hier. */
  var header = document.querySelector("body > .site-header");
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  var native = window.CSS && CSS.supports("animation-timeline: scroll()");
  function angle() { return calm.matches ? 0 : Math.max(0, window.scrollY) / 4; }
  function follow() {
    header.classList.toggle("is-scrolled", window.scrollY > 12);
    if (!native) mark.style.rotate = angle() + "deg";
  }
  header.classList.add("is-sticky");
  window.addEventListener("scroll", follow, { passive: true });
  follow();

  /* Wo steht das Dreieck gerade? Gemessen am Knopf drumherum, denn der dreht sich nicht. */
  function place() {
    var r = mark.parentNode.getBoundingClientRect();
    var w = mark.offsetWidth, h = w * 0.866;
    var left = r.left + parseFloat(getComputedStyle(mark.parentNode).paddingLeft);
    return { x: left + w / 2, y: r.top + r.height / 2 + h / 6, w: w };
  }

  /* Gleichseitiges Dreieck mit Kantenlänge w um den Schwerpunkt (x, y), um turn Grad gedreht */
  function triangle(p, w, turn) {
    var radius = w * 0.866 * 2 / 3;
    return "polygon(" + [-90, 30, 150].map(function (corner) {
      var a = (corner + turn) * Math.PI / 180;
      return (p.x + radius * Math.cos(a)).toFixed(1) + "px " + (p.y + radius * Math.sin(a)).toFixed(1) + "px";
    }).join(", ") + ")";
  }

  function measure() {
    var p = place();
    var turn = (angle() + 60) % 120 - 60;   /* nächste aufrechte Stellung: beim Wachsen dreht es sich gerade */
    var W = innerWidth, H = innerHeight, need = 0;
    /* Abstand der Seitenecken zu den drei Kanten: so groß muss der Innenkreis werden */
    [[0, 0], [W, 0], [0, H], [W, H]].forEach(function (c) {
      var dx = c[0] - p.x, dy = c[1] - p.y;
      need = Math.max(need, dy, 0.866 * Math.abs(dx) - 0.5 * dy);
    });
    index.style.setProperty("--tri", triangle(p, p.w, turn));
    index.style.setProperty("--full", triangle(p, need * 3.4642 + 40, 0));
  }

  function toggle(open) {
    if (open === isOpen) return;
    isOpen = open;
    clearTimeout(grown);
    index.style.transition = "none";     /* Ausgangsform setzen, ohne dass sie sich bewegt */
    index.classList.remove("is-full");
    measure();
    index.getBoundingClientRect();
    getComputedStyle(index).clipPath;
    index.style.transition = "";
    if (open) grown = setTimeout(function () { index.classList.add("is-full"); }, GROW + 60);
    if (open) lastFocus = document.activeElement;
    index.classList.toggle("is-open", open);
    root.classList.toggle("has-index", open);
    for (var i = 0; i < behind.length; i++) behind[i].inert = open;
    if (open) {
      closer.focus({ preventScroll: true });
    } else if (lastFocus) {
      lastFocus.focus({ preventScroll: true });
      lastFocus = null;
    }
  }

  for (var i = 0; i < openers.length; i++) {
    openers[i].addEventListener("click", function (e) { e.preventDefault(); toggle(true); });
  }
  var closers = index.querySelectorAll("[data-index-close]");
  for (var j = 0; j < closers.length; j++) {
    closers[j].addEventListener("click", function (e) { e.preventDefault(); toggle(false); });
  }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && isOpen) toggle(false); });
  // Eintrag auf derselben Seite (z. B. eine Person): zuklappen, dann springt die Seite dorthin
  index.addEventListener("click", function (e) {
    var a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented) return;
    if (a.pathname === location.pathname) { lastFocus = null; toggle(false); }
  });
  // Mit „Zurück“ aus dem Browser-Speicher geholt: Verzeichnis wieder zu
  window.addEventListener("pageshow", function (e) { if (e.persisted) toggle(false); });

  if (location.hash === "#verzeichnis") { location.hash = ""; toggle(true); }
})();
