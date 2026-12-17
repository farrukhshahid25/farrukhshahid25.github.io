// Wireframe boxes on scroll, like the reference video.
// Each heading and card starts as an empty glowing red layout box:
// the outline draws in, guide lines and corner ticks appear, and only
// then does the real content fill in inside it.
(function () {
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;

  function wire() {
    var w = document.createElement("div");
    w.className = "wire";
    w.setAttribute("aria-hidden", "true");
    w.innerHTML =
      '<svg viewBox="0 0 100 100" preserveAspectRatio="none">' +
      '<rect class="frame" x="0.5" y="0.5" width="99" height="99" pathLength="100"/>' +
      '<rect class="inner" x="4" y="6" width="92" height="88"/>' +
      '<line x1="0" y1="50" x2="100" y2="50" pathLength="100"/>' +
      '<line x1="50" y1="0" x2="50" y2="100" pathLength="100"/>' +
      "</svg><i></i><i></i><i></i><i></i><b></b><b></b><b></b><b></b>";
    return w;
  }

  // Wrap loose text so it can wait inside its box like everything else
  function prepare(el, hide) {
    Array.prototype.slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType === 3 && n.textContent.trim()) {
        var s = document.createElement("span"); s.className = "box-txt";
        el.replaceChild(s, n); s.appendChild(n);
      }
    });
    el.appendChild(wire());
    if (hide) el.classList.add("pending");
  }

  function assemble(el, delay) {
    el.style.setProperty("--d", delay + "ms");
    el.classList.add("drawing");
    // box draws for about 0.8s, then the content fills in
    setTimeout(function () {
      el.classList.remove("pending");
      el.classList.add("filled", "in");
      setTimeout(function () {
        var w = el.querySelector(":scope > .wire");
        if (w) w.remove();
        el.classList.remove("drawing");
      }, 850);
    }, delay + 820);
  }

  // Hero, in the video order: empty boxes, solid word, photo, content
  var word = document.getElementById("heroWord");
  var copy = document.querySelector(".hero-copy");
  var card = document.querySelector(".hero-card");
  if (word) { prepare(word, false); assemble(word, 60); }
  if (copy) { prepare(copy, true); assemble(copy, 220); }
  if (card) { prepare(card, true); assemble(card, 360); }

  // Everything below waits for its scroll moment, once each
  var items = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  items.forEach(function (el) { prepare(el, true); });
  if (!("IntersectionObserver" in window)) {
    items.forEach(function (el) { assemble(el, 0); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    var seen = entries.filter(function (e) { return e.isIntersecting; })
      .sort(function (a, b) { return a.boundingClientRect.top - b.boundingClientRect.top; });
    seen.forEach(function (e, i) {
      io.unobserve(e.target);
      assemble(e.target, Math.min(i, 4) * 130);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -10% 0px" });
  items.forEach(function (el) { io.observe(el); });
})();
