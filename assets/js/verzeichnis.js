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
  index.tabIndex = -1;
  var behind = document.querySelectorAll("body > header, body > main, body > footer");
  var isOpen = false;
  var lastFocus = null;
  var grown = 0;
  var mark = document.querySelector("body > .site-header .index-mark > span");

  /* Beim Scrollen wandert das Dreieck in seiner Spalte nach unten und zeigt, wie
     weit man ist: am Anfang der Seite oben, am Ende unten. Den Weg macht der Browser
     selbst (mark-walk in style.css), nur ältere brauchen ihn von hier.
     Unterwegs rollt es etwa alle 360 px eine Drittelumdrehung weiter, immer von
     gerade zu gerade. Der letzte Schritt liegt vor dem Seitenende: unten steht es also. */
  var header = document.querySelector("body > .site-header");
  var knob = mark.parentNode;
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  var native = window.CSS && CSS.supports("animation-timeline: scroll()");
  var length = 0, steps = 0, path = 0, step = 0, rolled = 0;
  var lastY = window.scrollY, lastTime = 0;
  var wide = 0, high = 0, tall = 0;

  function part() { return length > 0 ? Math.min(1, Math.max(0, window.scrollY / length)) : 0; }

  function follow() {
    header.classList.toggle("is-scrolled", window.scrollY > 12);
    knob.classList.toggle("is-low", !calm.matches && part() * path > tall - 210);   /* Wort über statt unter dem Dreieck */
    if (!native && !calm.matches) knob.style.translate = "0 " + part() * path + "px";
    var now = performance.now(), speed = Math.abs(window.scrollY - lastY) / Math.max(1, now - lastTime);
    lastY = window.scrollY;
    lastTime = now;
    if (speed < 0.06) return;     /* rollt die Seite nur noch aus, fängt es keine neue Drehung an (px je ms) */
    var at = part() * steps;
    if (calm.matches || Math.abs(at - step) < 0.55) return;   /* etwas mehr als halb, damit es an der Grenze nicht hin und her kippt */
    rolled += Math.round(at) - step;
    step = Math.round(at);
    mark.style.setProperty("--roll", rolled * 120 + "deg");
  }

  /* Seite wird länger oder kürzer (Lebenslauf, Fenstergröße): neu einteilen, ohne
     dass das Dreieck springt. Auch wenn die Browserleiste am Handy ein- oder
     ausklappt, damit es am Ende wirklich ganz unten neben der Fußzeile steht. */
  function divide() {
    if (window.visualViewport && Math.abs(visualViewport.scale - 1) > 0.01) return;   /* hineingezoomt */
    var w = window.innerWidth, h = window.innerHeight, all = root.scrollHeight;
    if (w === wide && all === high && h === tall) return;
    wide = w; high = all; tall = h;
    var walked = part() * path;
    length = all - h;
    steps = length > 12 ? Math.max(1, Math.round(length / 360)) : 0;
    step = Math.round(part() * steps);     /* neu gezählt, gedreht wird dafür nicht */
    path = Math.max(0, Math.min(h - 68, length * 1.4));   /* auf kurzen Seiten nicht bis unten, sonst saust es */
    if (document.body.classList.contains("home")) path = 0;   /* Startseite: bleibt oben neben „GUT Studio“ */
    header.style.setProperty("--path", path + "px");
    walked -= part() * path;
    if (!calm.matches && Math.abs(walked) > 0.5) {
      header.classList.add("is-jump");
      header.style.transform = "translateY(" + walked + "px)";
      header.getBoundingClientRect();
      header.classList.remove("is-jump");
      header.style.transform = "";
    }
    follow();
  }

  header.classList.add("is-sticky");
  divide();
  window.addEventListener("scroll", follow, { passive: true });
  window.addEventListener("resize", divide);
  window.addEventListener("load", divide);
  if (window.ResizeObserver) new ResizeObserver(divide).observe(document.body);

  /* Wo steht das Dreieck gerade? Gemessen am Knopf drumherum, denn der dreht sich nicht. */
  function place() {
    var r = mark.parentNode.getBoundingClientRect();
    var w = mark.offsetWidth, h = w * 0.866;
    var left = r.left + parseFloat(getComputedStyle(mark.parentNode).paddingLeft);
    return { x: left + w / 2, y: r.top + r.height / 2 - h / 6, w: w };
  }

  /* Gleichseitiges Dreieck, Spitze unten, mit Kantenlänge w um den Schwerpunkt (x, y), um turn Grad gedreht */
  function triangle(p, w, turn) {
    var radius = w * 0.866 * 2 / 3;
    return "polygon(" + [90, 210, 330].map(function (corner) {
      var a = (corner + turn) * Math.PI / 180;
      return (p.x + radius * Math.cos(a)).toFixed(1) + "px " + (p.y + radius * Math.sin(a)).toFixed(1) + "px";
    }).join(", ") + ")";
  }

  function measure() {
    var p = place();
    var m = new DOMMatrix(getComputedStyle(mark).transform);   /* rollt es gerade noch? Dann wächst es aus dieser Lage */
    var turn = ((Math.atan2(m.b, m.a) * 180 / Math.PI + 60) % 120 + 120) % 120 - 60;
    var W = innerWidth, H = innerHeight, need = 0;
    /* Abstand der Seitenecken zu den drei Kanten: so groß muss der Innenkreis werden */
    [[0, 0], [W, 0], [0, H], [W, H]].forEach(function (c) {
      var dx = c[0] - p.x, dy = c[1] - p.y;
      need = Math.max(need, -dy, 0.866 * Math.abs(dx) + 0.5 * dy);
    });
    index.style.setProperty("--tri", triangle(p, p.w, turn));
    index.style.setProperty("--full", triangle(p, need * 3.4642 + 40, 0));
  }

  /* Fertig gewachsen: erst wenn die Bewegung wirklich durch ist, sonst springt sie */
  function full() { if (isOpen) index.classList.add("is-full"); }
  index.addEventListener("transitionend", function (e) {
    if (e.target === index && e.propertyName === "clip-path") full();
  });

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
    if (open) grown = setTimeout(full, 3000);   /* falls transitionend ausbleibt */
    if (open) lastFocus = document.activeElement;
    index.classList.toggle("is-open", open);
    root.classList.toggle("has-index", open);
    for (var i = 0; i < behind.length; i++) behind[i].inert = open;
    if (open) {
      index.focus({ preventScroll: true });     /* nicht auf „Schließen“, sonst zeigt Safari dort einen Rahmen */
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
