/* ==========================================================================
   GUT STUDIO – Hell und dunkel
   Die Seite folgt der Einstellung des Geräts. Oben rechts
   schaltet ein halber Kreis (Mond) auf dunkel und ein Kreis (Sonne) auf hell um. Gemerkt wird nur eine Wahl, die vom Gerät abweicht,
   und nur im Browser (localStorage), nichts wird übertragen. Sie gilt, bis das
   Gerät selbst wechselt (z. B. abends auf dunkel), dann folgt die Seite wieder ihm.
   Wird im <head> ohne defer geladen, damit die Seite nicht hell aufblitzt.
   ========================================================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  var system = window.matchMedia("(prefers-color-scheme: dark)");
  var KEY = "gut-modus";
  var button = null;

  function device() { return system.matches ? "dark" : "light"; }

  /* Gespeichert wird „Wahl@Gerät“, z. B. light@dark: hell gewählt, Gerät war dunkel */
  function saved() {
    try {
      var parts = (localStorage.getItem(KEY) || "").split("@");
      if (parts[1] === device()) return parts[0];
      localStorage.removeItem(KEY);     /* das Gerät hat seitdem gewechselt */
    } catch (e) { /* Speicher gesperrt */ }
    return null;
  }
  function save(mode) {
    try {
      if (mode === device()) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, mode + "@" + device());
    } catch (e) { /* Speicher gesperrt: gilt dann nur für diese Seite */ }
  }
  function isDark() { return root.getAttribute("data-theme") === "dark"; }

  function apply() {
    var mode = saved();
    if (mode !== "dark" && mode !== "light") mode = device();
    set(mode);
  }
  /* Der Knopf zeigt, wohin er wechselt: Kreis (Sonne) = hell, halber Kreis (Mond) = dunkel */
  var SUN = '<circle cx="6" cy="6" r="5.4"/>';
  var MOON = '<path d="M11.4 0.6a5.4 5.4 0 0 0 0 10.8Z"/>';
  function label() {
    if (!button) return;
    var text = isDark() ? "Hell anzeigen" : "Dunkel anzeigen";
    button.innerHTML = '<svg viewBox="0 0 12 12" aria-hidden="true">' + (isDark() ? SUN : MOON) + "</svg>";
    button.title = text;
    button.setAttribute("aria-label", text);
  }
  function set(mode) {
    root.setAttribute("data-theme", mode);
    label();
  }

  apply();
  if (system.addEventListener) system.addEventListener("change", apply);
  window.addEventListener("storage", function (e) { if (e.key === KEY) apply(); });
  window.addEventListener("pageshow", function (e) { if (e.persisted) apply(); });

  document.addEventListener("DOMContentLoaded", function () {
    var bar = document.querySelector("body > .site-header .wrap");
    if (!bar) return;
    button = document.createElement("button");
    button.type = "button";
    button.className = "mode";
    label();
    bar.appendChild(button);
    button.addEventListener("click", function () {
      var mode = isDark() ? "light" : "dark";
      save(mode);
      var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (document.startViewTransition && !calm) document.startViewTransition(function () { set(mode); });
      else set(mode);
    });
  });
})();
