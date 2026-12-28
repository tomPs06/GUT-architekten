/* ==========================================================================
   GUT STUDIO – Projekte
   Eine große Jahreszahl steht in der Mitte des Fensters, die Projekte laufen
   darunter durch. Sie zeigt das Jahr der Reihe, die gerade in der Mitte ist,
   und beim Darüberfahren das Jahr des Projekts. Die Jahre stehen in projekte.html
   in jeder Kachel (.year); ohne JavaScript sind sie dort zu sehen.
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

  var pointed = null;
  function show() {
    var card = pointed, middle = window.innerHeight / 2;
    var left = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
    if (!card && window.scrollY > 0 && left < 4) card = cards[cards.length - 1];   /* ganz unten: das älteste */
    for (var i = 0; !card && i < cards.length; i++) {
      if (cards[i].getBoundingClientRect().bottom >= middle) card = cards[i];
    }
    var year = (card || cards[cards.length - 1]).querySelector(".year").textContent;
    if (now.textContent !== year) now.textContent = year;
  }

  cards.forEach(function (card) {
    ["pointerenter", "focus"].forEach(function (on) {
      card.addEventListener(on, function (e) { if (e.pointerType !== "touch") { pointed = card; show(); } });
    });
    ["pointerleave", "blur"].forEach(function (off) {
      card.addEventListener(off, function () { pointed = null; show(); });
    });
  });
  window.addEventListener("scroll", show, { passive: true });
  window.addEventListener("resize", show);
  show();
})();
