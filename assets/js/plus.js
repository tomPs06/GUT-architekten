/* ==========================================================================
   GUT STUDIO – das Plus
   Ein Plus läuft beim Scrollen am rechten Rand mit nach unten und dreht sich
   dabei einmal um sich selbst. Es bleibt immer im Seitenrand (--gutter) und
   verdeckt dadurch nie Text oder Bilder.
   Auf der Startseite ist es das große Plus aus „GUT+“: Beim ersten Scrollen
   löst es sich aus dem Wort, schrumpft und wandert an den Rand.
   ========================================================================== */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var root = document.documentElement;
  var slot = document.querySelector(".hero-plus");   // nur auf der Startseite
  var mark = document.createElement("div");
  var queued = false;

  function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function mix(a, b, t) { return a + (b - a) * t; }

  function draw() {
    queued = false;
    var vw = root.clientWidth, vh = window.innerHeight;
    var max = Math.max(0, root.scrollHeight - vh);
    var y = clamp(window.scrollY, 0, max);
    var progress = max > 0 ? y / max : 0;
    var still = reduceMotion.matches;

    // Ziel: Mitte des rechten Seitenrands, von der Kopfzeile bis kurz vor unten
    var gutter = parseFloat(getComputedStyle(document.querySelector(".site-footer .wrap")).paddingRight);
    var size = clamp(gutter * 0.4, 9, 18);
    var cx = vw - gutter / 2;
    var cy = still ? 34 : mix(34, vh - 34, progress);
    var turn = still ? 0 : progress * 360;
    var visible = true;

    if (slot) {
      var r = slot.getBoundingClientRect();
      if (still) {
        visible = r.bottom < 0;                       // erst zeigen, wenn GUT+ weg ist
      } else {
        var way = Math.min(vh * 0.7, max * 0.9);
        var t = way > 0 ? ease(clamp(y / way, 0, 1)) : 0;
        size = mix(r.width, size, t);
        cx = mix(r.left + r.width / 2, cx, t);
        cy = mix(r.top + r.height / 2, cy, t);
        visible = y > 0;                              // ganz oben steht das Plus im Wort
        slot.style.visibility = visible ? "hidden" : "";
      }
    }

    mark.style.visibility = visible ? "visible" : "hidden";
    mark.style.width = mark.style.height = size + "px";
    mark.style.transform = "translate(" + (cx - size / 2) + "px," + (cy - size / 2) + "px) rotate(" + turn + "deg)";
  }

  function queue() {
    if (!queued) { queued = true; requestAnimationFrame(draw); }
  }

  mark.className = "plus-mark";
  mark.setAttribute("aria-hidden", "true");
  document.body.appendChild(mark);

  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  window.addEventListener("load", queue);
  // Seitenhöhe ändert sich, z. B. beim Aufklappen der Lebensläufe
  if (window.ResizeObserver) new ResizeObserver(queue).observe(document.body);
  draw();
})();
