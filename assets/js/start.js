/* ==========================================================================
   GUT STUDIO – Startseite
   Das große GUT wird beim Scrollen kleiner und wandert nach oben, bis es neben
   dem Dreieck als „GUT Studio“ in der Kopfzeile steht. Seine Unterkante läuft
   dabei immer über dem Inhalt, der von unten kommt, und verdeckt ihn nie.
   Hier wird nur einmal gemessen. Die Bewegung selbst macht der Browser (gut-fly in
   style.css), damit sie auch am Handy flüssig läuft; ältere Browser bekommen sie von hier.
   Ohne JavaScript oder bei „Bewegung reduzieren“ scrollt GUT einfach mit.
   ========================================================================== */
(function () {
  "use strict";

  var body = document.body;
  var hero = document.querySelector(".hero");
  var word = hero && hero.querySelector(".hero-word");
  var logo = document.querySelector("body > .site-header .wordmark");
  var next = hero && hero.nextElementSibling;
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!word || !logo) return;

  var pen = document.createElement("canvas").getContext("2d");
  var native = window.CSS && CSS.supports("animation-timeline: scroll()");
  var screen = document.createElement("div");   /* misst das Fenster bei eingeklappter Browserleiste */
  screen.style.cssText = "position:absolute;visibility:hidden;width:0;height:100vh;height:100lvh";
  body.appendChild(screen);
  var stage, size, from, to, way, reach;   /* Start, Ziel, Scrollweg bis zum Ziel, ab hier erreicht der Inhalt die Kopfzeile */

  /* Linke Kante, Grundlinie und Schriftgröße; top = Oberkante der Zeile */
  function line(el, top) {
    var css = getComputedStyle(el), size = parseFloat(css.fontSize);
    pen.font = css.fontWeight + " " + size + "px " + css.fontFamily;
    var m = pen.measureText("G"), up = m.fontBoundingBoxAscent, down = m.fontBoundingBoxDescent;
    return { x: el.getBoundingClientRect().left, y: top + (parseFloat(css.lineHeight) - up - down) / 2 + up, size: size };
  }

  function measure() {
    if (calm.matches) {
      body.removeAttribute("data-gut");
      word.style.transform = stage = from = "";
      return;
    }
    if (!stage) body.dataset.gut = stage = "big";        /* ab jetzt steht das Wort fest im Fenster */
    word.style.animation = word.style.transform = "none";
    from = line(word, word.querySelector(".hero-mask").getBoundingClientRect().top);
    to = line(logo, logo.getBoundingClientRect().top);
    word.style.transformOrigin = "0 " + (from.y - word.getBoundingClientRect().top) + "px";
    var most = document.documentElement.scrollHeight - Math.max(screen.offsetHeight, window.innerHeight);
    var text = next.firstElementChild.getBoundingClientRect().top + window.scrollY;
    way = Math.max(1, Math.min(hero.offsetHeight - 68, most));
    reach = Math.max(way, text - 56);
    word.style.setProperty("--x", to.x - from.x + "px");
    word.style.setProperty("--y", to.y - from.y + "px");
    word.style.setProperty("--s", to.size / from.size);
    word.style.setProperty("--way", way + "px");
    word.style.animation = word.style.transform = "";
    size = window.innerWidth + "x" + screen.offsetHeight;
    move();
  }

  function move() {
    if (!from) return;
    var y = Math.max(0, window.scrollY), p = Math.min(1, y / way);
    if (!native) word.style.transform = "translate(" + p * (to.x - from.x) + "px, " + p * (to.y - from.y) + "px) scale(" + (1 + p * (to.size / from.size - 1)) + ")";
    var now = y < way - 2 ? "big" : y <= reach ? "landed" : "gone";
    if (now !== stage) body.dataset.gut = stage = now;   /* nur beim Wechsel, sonst rechnet der Browser jedes Mal alles neu */
  }

  /* Am Handy klappt die Browserleiste beim Scrollen ein und aus: Das zählt nicht als neue Größe */
  function resized() {
    if (size !== window.innerWidth + "x" + screen.offsetHeight) measure();
  }

  measure();
  window.addEventListener("scroll", move, { passive: true });
  window.addEventListener("resize", resized);
  window.addEventListener("load", measure);
  if (calm.addEventListener) calm.addEventListener("change", measure);
})();
