/* ==========================================================================
   GUT STUDIO – Projekte
   Eine große Jahreszahl steht rechts neben den Projekten, genau auf Höhe der
   Bilder ihres Jahres. Beim Scrollen blendet sie aus und neben der nächsten
   Reihe mit deren Jahr wieder ein. Die Jahre stehen in projekte.html in jeder Kachel (.year); ohne
   JavaScript sind sie dort zu sehen.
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
  var rows = [], length = 0, air = 0, current = -1, swap = 0;

  /* Mitte der Bilder und Jahr je Reihe. Auf kurzen Seiten kommt unten etwas Luft
     dazu, damit sich zur letzten Reihe scrollen lässt; deren Bilder bleiben ganz sichtbar. */
  function measure() {
    var root = document.documentElement, tall = root.clientHeight;
    var content = list.getBoundingClientRect().bottom + window.scrollY - air
      + parseFloat(getComputedStyle(list.parentNode).paddingBottom);
    var top = cards[cards.length - 1].getBoundingClientRect().top + window.scrollY;
    air = Math.max(0, Math.ceil(tall + Math.min(tall * SCROLL, top - 84) - content));
    list.style.paddingBottom = air ? air + "px" : "";
    length = root.scrollHeight - tall;
    rows = [];
    cards.forEach(function (card) {
      var r = card.querySelector(".project-thumb").getBoundingClientRect();
      var y = Math.round(r.top + r.height / 2 + window.scrollY);
      if (!rows.length || y - rows[rows.length - 1].y > 4) rows.push({ y: y, year: card.querySelector(".year").textContent });
    });
    current = nearest();
    place();
  }

  function place() {
    clearTimeout(swap);
    now.textContent = rows[current].year;
    box.style.translate = "0 " + rows[current].y + "px";
    box.classList.remove("is-changing");
  }

  /* Ganz oben gilt die erste, ganz unten die letzte Reihe, dazwischen die nächstgelegene */
  function nearest() {
    var part = length > 0 ? Math.min(1, Math.max(0, window.scrollY / length)) : 0;
    var first = rows[0].y, last = rows[rows.length - 1].y - length;
    var line = first + (last - first) * part + window.scrollY, best = 0;
    rows.forEach(function (row, i) {
      if (Math.abs(row.y - line) < Math.abs(rows[best].y - line)) best = i;
    });
    return best;
  }

  function show() {
    var next = nearest();
    if (next === current) return;
    current = next;
    box.classList.add("is-changing");           /* ausblenden, dann neben der neuen Reihe einblenden */
    clearTimeout(swap);
    swap = setTimeout(place, 160);
  }

  window.addEventListener("scroll", show, { passive: true });
  window.addEventListener("resize", measure);
  window.addEventListener("load", measure);
  measure();
})();
