/* ==========================================================================
   GUT STUDIO – Projekte
   Eine große Jahreszahl steht fest im Fenster und läuft so beim Scrollen mit,
   die Projekte ziehen an ihr vorbei. Sobald die Bilder des nächsten Jahres auf
   ihrer Höhe ankommen, schaltet sie um. Die Jahre stehen in projekte.html in
   jeder Kachel (.year); ohne JavaScript sind sie dort zu sehen.
   ========================================================================== */
(function () {
  "use strict";

  var list = document.querySelector(".projects");
  var cards = list ? Array.prototype.slice.call(list.querySelectorAll(".project-card")) : [];
  if (!cards.length) return;

  var box = document.createElement("div");
  var now = document.createElement("span");
  box.className = "year-now";
  box.setAttribute("aria-hidden", "true");      /* das Jahr steht weiter in jeder Kachel */
  box.appendChild(now);
  list.classList.add("has-year-now");
  list.after(box);

  var SCROLL = 0.4;                             /* so weit lässt sich die Seite mindestens scrollen, in Fensterhöhen */
  var INSIDE = 40;                              /* so weit liegt die Zahl mindestens neben einem Bild, in Pixeln */
  var height = 0, air = 0;

  function thumb(card) { return card.querySelector(".project-thumb").getBoundingClientRect(); }

  /* Die Zahl steht in der Mitte des Fensters, auf schmalen Bildschirmen höher, damit
     sie ganz oben neben dem ersten Bild steht. Auf kurzen Seiten kommt unten etwas
     Luft dazu, damit auch die letzte Reihe bis zu ihr kommt.                   */
  function measure() {
    var root = document.documentElement, tall = root.clientHeight, y = window.scrollY;
    var last = thumb(cards[cards.length - 1]).top + y;
    height = Math.round(Math.min(tall / 2, thumb(cards[0]).bottom + y - INSIDE));
    var content = list.getBoundingClientRect().bottom + y - air
      + parseFloat(getComputedStyle(list.parentNode).paddingBottom);
    var way = Math.max(Math.min(tall * SCROLL, last - 84), last + INSIDE - height);
    air = Math.max(0, Math.ceil(tall + way - content));
    list.style.paddingBottom = air ? air + "px" : "";
    box.style.top = height + "px";
    show();
  }

  function show() {
    var card = cards[0], half = now.offsetHeight / 2;
    cards.forEach(function (next) { if (thumb(next).top <= height + half) card = next; });
    var year = card.querySelector(".year").textContent;
    if (now.textContent !== year) now.textContent = year;
  }

  window.addEventListener("scroll", show, { passive: true });
  window.addEventListener("resize", measure);
  window.addEventListener("load", measure);
  measure();
})();
