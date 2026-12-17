// 3D tilt for cards, and the big red number leaning with the scroll.
(function () {
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;

  document.querySelectorAll(".card").forEach(function (card) {
    var max = card.classList.contains("featured") ? 5 : 10;
    card.addEventListener("pointermove", function (e) {
      if (card.classList.contains("build-pending") || card.classList.contains("building")) return;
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

  // No auto lean on scroll: cards and the big number stay straight.
  // The only tilt left is under your own mouse on hover.
})();
