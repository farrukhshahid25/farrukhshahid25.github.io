// 3D tilt for cards, and the big red number leaning with the scroll.
(function () {
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;

  document.querySelectorAll(".card").forEach(function (card) {
    var max = card.classList.contains("featured") ? 5 : 10;
    card.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.transitionDelay = "0ms";
      card.style.transition = "transform .12s ease-out, box-shadow .25s ease, border-color .25s ease";
      card.classList.add("tilting");
      card.style.setProperty("--gx", (x * 100) + "%");
      card.style.setProperty("--gy", (y * 100) + "%");
      card.style.transform = "perspective(950px) rotateY(" + ((x - 0.5) * max * 2) + "deg)" +
        " rotateX(" + ((0.5 - y) * max * 2) + "deg) translateY(-6px) scale(1.015)";
    });
    card.addEventListener("pointerleave", function () {
      card.classList.remove("tilting");
      card.style.transition = "transform .55s cubic-bezier(.16,1,.3,1), box-shadow .3s ease";
      card.style.transform = "";
    });
  });

  // Touch phones have no hover, so the cards lean gently as they pass the middle
  if (window.matchMedia("(hover: none)").matches) {
    var cards = Array.prototype.slice.call(document.querySelectorAll(".project, .featured, .stack-grid .card"));
    var ticking = false;
    function lean() {
      ticking = false;
      var mid = window.innerHeight / 2;
      cards.forEach(function (c) {
        var r = c.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        var d = Math.max(-1, Math.min(1, (r.top + r.height / 2 - mid) / window.innerHeight));
        c.style.transitionDelay = "0ms";
        c.style.transform = "perspective(950px) rotateX(" + (d * 4) + "deg)";
      });
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(lean); }
    }, { passive: true });
    lean();
  }

  // The pinned 4 turns as the timeline scrolls past it
  var pinned = document.querySelector(".pinned strong");
  if (pinned) {
    window.addEventListener("scroll", function () {
      var r = pinned.getBoundingClientRect();
      var d = Math.max(-1, Math.min(1, (r.top - window.innerHeight * 0.3) / window.innerHeight));
      pinned.style.setProperty("--lean", (d * 26) + "deg");
    }, { passive: true });
  }
})();
