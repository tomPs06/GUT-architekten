/* ==========================================================================
   GUT STUDIO – Verzeichnis
   „Verzeichnis“ in der Kopfzeile und das Dreieck hinter „GUT“ klappen die Liste
   auf, „Schließen“ und die Esc-Taste klappen sie wieder zu.
   Ohne JavaScript öffnet der Link dieselbe Liste (:target in style.css).
   ========================================================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  var index = document.getElementById("verzeichnis");
  if (!index) return;
  var openers = document.querySelectorAll("[data-index-open]");
  var closer = index.querySelector("[data-index-close]");
  var behind = document.querySelectorAll("body > header, body > main, body > footer");
  var isOpen = false;
  var lastFocus = null;

  function toggle(open) {
    if (open === isOpen) return;
    isOpen = open;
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
  closer.addEventListener("click", function (e) { e.preventDefault(); toggle(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && isOpen) toggle(false); });
  // Eintrag auf derselben Seite (z. B. eine Person): zuklappen, dann springt die Seite dorthin
  index.addEventListener("click", function (e) {
    var a = e.target.closest("a[href]");
    if (!a || a === closer || e.defaultPrevented) return;
    if (a.pathname === location.pathname) { lastFocus = null; toggle(false); }
  });
  // Mit „Zurück“ aus dem Browser-Speicher geholt: Verzeichnis wieder zu
  window.addEventListener("pageshow", function (e) { if (e.persisted) toggle(false); });

  if (location.hash === "#verzeichnis") { location.hash = ""; toggle(true); }
})();
