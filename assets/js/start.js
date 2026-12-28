/* ==========================================================================
   GUT STUDIO – Startseite
   Das große GUT wird beim Scrollen kleiner und wandert nach oben, bis es neben
   dem Dreieck als „GUT Studio“ in der Kopfzeile steht. Seine Unterkante läuft
   dabei immer über dem Inhalt, der von unten kommt, und verdeckt ihn nie.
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
  var from, to, way, reach;   /* Start, Ziel, Scrollweg bis zum Ziel, ab hier erreicht der Inhalt die Kopfzeile */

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
      word.style.transform = "";
      return;
    }
    if (!body.dataset.gut) body.dataset.gut = "big";     /* ab jetzt steht das Wort fest im Fenster */
    word.style.transform = "none";
    from = line(word, word.querySelector(".hero-mask").getBoundingClientRect().top);
    to = line(logo, logo.getBoundingClientRect().top);
    word.style.transformOrigin = "0 " + (from.y - word.getBoundingClientRect().top) + "px";
    var most = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    var text = next.firstElementChild.getBoundingClientRect().top + window.scrollY;
    way = Math.max(1, Math.min(hero.offsetHeight - 68, most));
    reach = Math.max(way, text - 56);
    move();
  }

  function move() {
    if (calm.matches || !from) return;
    var y = Math.max(0, window.scrollY), p = Math.min(1, y / way);
    word.style.transform = "translate(" + (p * (to.x - from.x)).toFixed(2) + "px, " + (p * (to.y - from.y)).toFixed(2) + "px) scale(" + (1 + p * (to.size / from.size - 1)).toFixed(5) + ")";
    body.dataset.gut = p < 1 ? "big" : y <= reach ? "landed" : "gone";
  }

  measure();
  window.addEventListener("scroll", move, { passive: true });
  window.addEventListener("resize", measure);
  window.addEventListener("load", measure);
  if (calm.addEventListener) calm.addEventListener("change", measure);
})();
