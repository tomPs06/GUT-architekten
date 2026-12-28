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

  /* Beim Scrollen wandert nur das Dreieck mit, so ist das Verzeichnis immer erreichbar */
  var header = document.querySelector("body > .site-header");
  function follow() { header.classList.toggle("is-scrolled", window.scrollY > 12); }
  header.classList.add("is-sticky");
  window.addEventListener("scroll", follow, { passive: true });
  follow();

  /* Wo steht das Dreieck gerade? */
  function place() {
    var r = mark.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height * 2 / 3, w: r.width };
  }

  /* Gleichseitiges Dreieck mit Kantenlänge w um den Schwerpunkt (x, y) */
  function triangle(p, w) {
    var h = w * 0.866;
    return "polygon(" + [[p.x, p.y - h * 2 / 3], [p.x + w / 2, p.y + h / 3], [p.x - w / 2, p.y + h / 3]]
      .map(function (c) { return c[0].toFixed(1) + "px " + c[1].toFixed(1) + "px"; }).join(", ") + ")";
  }

  function measure() {
    var p = place();
    var W = innerWidth, H = innerHeight, need = 0;
    /* Abstand der Seitenecken zu den drei Kanten: so groß muss der Innenkreis werden */
    [[0, 0], [W, 0], [0, H], [W, H]].forEach(function (c) {
      var dx = c[0] - p.x, dy = c[1] - p.y;
      need = Math.max(need, dy, 0.866 * Math.abs(dx) - 0.5 * dy);
    });
    index.style.setProperty("--tri", triangle(p, p.w));
    index.style.setProperty("--full", triangle(p, need * 3.4642 + 40));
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
