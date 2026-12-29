/* ==========================================================================
   GUT STUDIO – Verzeichnis
   Das Dreieck ist der Knopf und die Fläche zugleich: Beim Öffnen wächst es über
   die ganze Seite, beim Schließen zieht es sich an seinen Platz zurück.
   Geöffnet wird über das Dreieck vor GUT, geschlossen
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
     weit man ist: am Anfang der Seite oben, am Ende unten. Dabei rollt es in ganzen
     Drittelumdrehungen (etwa alle 480 px eine), steht also oben und unten gerade.
     Die Bewegung macht der Browser selbst (mark-walk und mark-spin in style.css),
     nur ältere brauchen sie von hier. Hält man unterwegs an, rollt es in die
     nächste gerade Stellung aus (rest) und dreht später von dort weiter.     */
  var header = document.querySelector("body > .site-header");
  var knob = mark.parentNode;
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  var native = window.CSS && CSS.supports("animation-timeline: scroll()");
  var length = 0, turns = 0, path = 0, rest = 0, lastY = window.scrollY, down = true, pause = 0;
  var wide = 0, high = 0, tall = 0;

  function part() { return length > 0 ? Math.min(1, Math.max(0, window.scrollY / length)) : 0; }
  function spin() { return part() * turns; }     /* Drehung durch das Scrollen, in Grad */
  function angle() { return calm.matches ? 0 : spin() + rest; }
  function setRest(deg) {
    rest = deg;
    mark.style.setProperty("--rest", deg.toFixed(2) + "deg");
  }

  function settle() {
    if (calm.matches) return;
    var over = ((angle() % 120) + 120) % 120;    /* so weit ist es über die letzte gerade Stellung hinaus */
    if (over < 0.5 || over > 119.5) return;
    /* am liebsten in Scrollrichtung weiter, kleine Reste zurück */
    var forward = down ? over >= 40 : over > 80;
    setRest(rest + (forward ? 120 - over : -over));
  }

  function follow() {
    var y = window.scrollY;
    if (y !== lastY) down = y > lastY;
    lastY = y;
    header.classList.toggle("is-scrolled", y > 12);
    knob.classList.toggle("is-low", !calm.matches && part() * path > tall - 210);   /* Wort über statt unter dem Dreieck */
    if (!native && !calm.matches) {
      mark.style.rotate = spin() + "deg";
      knob.style.translate = "0 " + part() * path + "px";
    }
    clearTimeout(pause);
    pause = setTimeout(settle, 130);
  }

  /* Seite wird länger oder kürzer (Lebenslauf, Fenstergröße): neu einteilen, ohne
     dass das Dreieck springt. Die Browserleiste am Handy zählt nicht.      */
  function divide() {
    var w = window.innerWidth, h = root.clientHeight, all = root.scrollHeight;
    if (w === wide && all === high && Math.abs(h - tall) < 120) return;
    /* Lässt sich die Seite nur ein kleines Stück scrollen, kommt unten Luft dazu: Das Dreieck
       läuft immer bis ganz unten und würde sonst sausen (Projekte: macht projekte.js selbst) */
    if (roomy) {
      var over = all - air - h;
      air = over > 0 ? Math.max(0, Math.ceil(h * 0.4 - over)) : 0;
      main.style.setProperty("--air", air + "px");
      all = root.scrollHeight;
    }
    wide = w; high = all; tall = h;
    var turned = spin(), walked = part() * path;
    length = all - h;
    turns = length > 12 ? Math.max(1, Math.round(length / 480)) * 120 : 0;
    path = length > 12 ? h - 68 : 0;              /* bis ganz unten */
    if (document.body.classList.contains("home")) path = 0;   /* Startseite: bleibt oben neben GUT */
    header.style.setProperty("--turns", turns + "deg");
    header.style.setProperty("--path", path + "px");
    turned -= spin();
    walked -= part() * path;
    if (!calm.matches && (Math.abs(turned) > 0.1 || Math.abs(walked) > 0.5)) {
      mark.style.transition = knob.style.transition = "none";
      setRest(rest + turned);
      knob.style.transform = "translateY(" + walked + "px)";
      mark.getBoundingClientRect();
      mark.style.transition = knob.style.transition = "";
      knob.style.transform = "";
    }
    follow();
  }

  header.classList.add("is-sticky");
  var main = document.querySelector("main"), air = 0;
  var roomy = main && !document.body.classList.contains("home") && !document.querySelector(".projects");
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
    var turn = ((angle() + 60) % 120 + 120) % 120 - 60;   /* nächste gerade Stellung: beim Wachsen dreht es sich gerade */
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
