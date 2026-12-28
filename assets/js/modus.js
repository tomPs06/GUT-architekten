/* ==========================================================================
   GUT STUDIO – Hell und dunkel
   Die Seite folgt der Einstellung des Geräts. Oben rechts
   schaltet ein Mond auf dunkel und eine Sonne auf hell um. Gemerkt wird nur eine Wahl, die vom Gerät abweicht,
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
  /* Der Knopf zeigt, wohin er wechselt: Sonne = hell, Mond = dunkel */
  var SUN = '<circle cx="12" cy="12" r="4.6" fill="currentColor"/><path d="M12 1.5v3.2M12 19.3v3.2M1.5 12h3.2M19.3 12h3.2M4.6 4.6l2.2 2.2M17.2 17.2l2.2 2.2M4.6 19.4l2.2-2.2M17.2 6.8l2.2-2.2" fill="none" stroke="currentColor" stroke-width="2"/>';
  var MOON = '<path d="M21.5 14.6A10 10 0 1 1 9.4 2.5a8 8 0 0 0 12.1 12.1Z" fill="currentColor"/>';
  function label() {
    if (!button) return;
    var text = isDark() ? "Hell anzeigen" : "Dunkel anzeigen";
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + (isDark() ? SUN : MOON) + "</svg>";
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
