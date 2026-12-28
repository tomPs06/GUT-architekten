/* ==========================================================================
   GUT STUDIO – Hell und dunkel
   Die Seite folgt der Einstellung des Geräts. Das Wort neben
   „Verzeichnis“ („Dunkel“ oder „Hell“) schaltet um. Gemerkt wird nur eine Wahl, die vom Gerät abweicht,
   und nur im Browser (localStorage), nichts wird übertragen.
   Wird im <head> ohne defer geladen, damit die Seite nicht hell aufblitzt.
   ========================================================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  var system = window.matchMedia("(prefers-color-scheme: dark)");
  var KEY = "gut-modus";
  var button = null;

  function saved() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function save(mode) {
    try {
      if (mode === (system.matches ? "dark" : "light")) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, mode);
    } catch (e) { /* Speicher gesperrt: gilt dann nur für diese Seite */ }
  }
  function isDark() { return root.getAttribute("data-theme") === "dark"; }

  function apply() {
    var mode = saved();
    if (mode !== "dark" && mode !== "light") mode = system.matches ? "dark" : "light";
    set(mode);
  }
  /* Auf dem Knopf steht, wohin er wechselt */
  function label() { if (button) button.textContent = isDark() ? "Hell" : "Dunkel"; }
  function set(mode) {
    root.setAttribute("data-theme", mode);
    label();
  }

  apply();
  if (system.addEventListener) system.addEventListener("change", apply);
  window.addEventListener("storage", function (e) { if (e.key === KEY) apply(); });
  window.addEventListener("pageshow", function (e) { if (e.persisted) apply(); });

  document.addEventListener("DOMContentLoaded", function () {
    var link = document.querySelector("body > .site-header .index-link");
    if (!link) return;
    button = document.createElement("button");
    button.type = "button";
    button.className = "mode";
    button.title = "Zwischen hell und dunkel wechseln";
    label();
    link.parentNode.insertBefore(button, link);
    button.addEventListener("click", function () {
      var mode = isDark() ? "light" : "dark";
      save(mode);
      var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (document.startViewTransition && !calm) document.startViewTransition(function () { set(mode); });
      else set(mode);
    });
  });
})();
