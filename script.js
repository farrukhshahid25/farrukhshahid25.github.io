// Small interactive effects: typing line, scroll reveal, 3D tilt cards,
// reading progress, marquee loop and the phone menu.

(function () {
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Typing line in the hero
  var typed = document.getElementById("typed");
  var roles = [
    "Software Developer",
    "Backend Developer",
    "Java and Node.js Developer",
    "BS Software Engineering Student"
  ];
  if (typed && !reduced) {
    var role = 0, letter = roles[0].length, deleting = false;
    (function type() {
      var word = roles[role];
      typed.textContent = word.slice(0, letter);
      var wait = deleting ? 34 : 68;
      if (!deleting && letter === word.length) { wait = 1800; deleting = true; }
      else if (deleting && letter === 0) {
        deleting = false;
        role = (role + 1) % roles.length;
        wait = 320;
      } else {
        letter += deleting ? -1 : 1;
      }
      setTimeout(type, wait);
    })();
  }

  // Reveal sections as they come into view, once
  var revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry, i) {
        if (entry.isIntersecting) {
          entry.target.style.transitionDelay = (i % 3) * 80 + "ms";
          entry.target.classList.add("in");
          // clear the stagger delay after the reveal, or tilt feels laggy
          setTimeout(function () { entry.target.style.transitionDelay = ""; }, 900);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: "0px 0px -4% 0px" });
    revealItems.forEach(function (el) { io.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add("in"); });
  }

  // 3D tilt on the photo and project cards. Mouse only,
  // so phones never get a stuck or overlapping card.
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && !reduced) {
    document.querySelectorAll(".tilt").forEach(function (card) {
      var max = parseFloat(card.getAttribute("data-tilt")) || 6;
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform =
          "perspective(1100px) rotateY(" + (x * max) + "deg) rotateX(" + (-y * max) + "deg) translateY(-4px)";
      });
      card.addEventListener("pointerleave", function () { card.style.transform = ""; });
    });
  }

  // Duplicate the marquee once so the loop has no jump
  var track = document.getElementById("marqueeTrack");
  if (track) track.innerHTML += track.innerHTML;

  // Reading progress bar
  var bar = document.getElementById("progress");
  function progress() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
  }
  window.addEventListener("scroll", progress, { passive: true });
  progress();

  // Phone menu
  var btn = document.getElementById("menuBtn");
  var links = document.getElementById("navLinks");
  if (btn && links) {
    btn.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    function closeMenu() {
      links.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
    }
    links.addEventListener("click", closeMenu);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 640) closeMenu();
    });
  }
})();
