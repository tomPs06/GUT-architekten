/* ==========================================================================
   GUT STUDIO – Projekte
   Eine große Jahreszahl steht rechts neben den Projekten, etwa in der Mitte des
   Fensters. Beim Scrollen gleitet sie von der ersten zur letzten Reihe und zeigt
   immer das Jahr der Reihe neben ihr, beim Darüberfahren das Jahr des Projekts. Die Jahre stehen in projekte.html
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

  var SCROLL = 0.4;                             /* so weit lässt sich die Seite mindestens scrollen, in Fensterhöhen */
  var pointed = null, length = 0, from = 0, to = 0, air = 0;
  /* Wo möglich, bewegt der Browser die Zahl selbst (style.css), sonst dieses Skript */
  var native = window.CSS && CSS.supports && CSS.supports("animation-timeline: scroll()");

  function middle(card) {
    var r = card.querySelector(".project-thumb").getBoundingClientRect();
    return r.top + r.height / 2 + window.scrollY;
  }
  /* Mitte der ersten Reihe ganz oben, Mitte der letzten Reihe ganz unten auf der Seite.
     Auf kurzen Seiten kommt unten etwas Luft dazu, damit die Zahl Platz zum Gleiten hat. */
  function measure() {
    var root = document.documentElement, tall = root.clientHeight;
    var content = list.getBoundingClientRect().bottom + window.scrollY - air
      + parseFloat(getComputedStyle(list.parentNode).paddingBottom);
    air = Math.max(0, Math.ceil(tall * (1 + SCROLL) - content));
    list.style.paddingBottom = air ? air + "px" : "";
    length = root.scrollHeight - tall;
    from = middle(cards[0]);
    to = middle(cards[cards.length - 1]) - length;
    box.style.setProperty("--from", from.toFixed(1) + "px");
    box.style.setProperty("--to", to.toFixed(1) + "px");
    show();
  }

  function show() {
    var part = length ? Math.min(1, Math.max(0, window.scrollY / length)) : 0;
    var line = from + (to - from) * part, card = pointed;
    if (!native) box.style.translate = "0 " + line + "px";
    for (var i = 0; !card && i < cards.length; i++) {
      if (cards[i].getBoundingClientRect().bottom >= line) card = cards[i];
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
  window.addEventListener("resize", measure);
  window.addEventListener("load", measure);
  measure();
})();
