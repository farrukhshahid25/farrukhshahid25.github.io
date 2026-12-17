// Extra interactions: mouse spotlight, true counters, active nav link,
// magnetic buttons, back to top, copy email and the contact form.
// Everything here is optional. The page works fine without it.

(function () {
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // Spotlight that follows the mouse. Desktop only, never over text clicks.
  var spot = document.getElementById("spotlight");
  if (spot && finePointer && !reduced) {
    window.addEventListener("pointermove", function (e) {
      spot.style.opacity = "1";
      spot.style.left = e.clientX + "px";
      spot.style.top = e.clientY + "px";
    }, { passive: true });
  }

  // Buttons lean a little toward the cursor
  if (finePointer && !reduced) {
    document.querySelectorAll(".magnetic").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        el.style.transform = "translate(" + x * 0.12 + "px," + y * 0.18 + "px)";
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });
  }

  // Count up the real numbers in the bento grid, once
  var counters = document.querySelectorAll(".count");
  function runCounter(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    if (reduced) { el.textContent = target; return; }
    var start = null;
    function step(now) {
      if (!start) start = now;
      var t = Math.min((now - start) / 1100, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { runCounter(en.target); cio.unobserve(en.target); }
      });
    }, { threshold: 0.2 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  // Highlight the nav link for the section on screen
  var links = {};
  document.querySelectorAll(".nav-links a").forEach(function (a) {
    links[a.getAttribute("href").slice(1)] = a;
  });
  if ("IntersectionObserver" in window) {
    var sio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && links[en.target.id]) {
          Object.values(links).forEach(function (a) { a.classList.remove("active"); });
          links[en.target.id].classList.add("active");
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    ["about", "experience", "projects", "skills", "contact"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) sio.observe(el);
    });
  }

  // Back to top button after some scrolling
  var toTop = document.getElementById("toTop");
  if (toTop) {
    function toggleTop() { toTop.classList.toggle("show", window.scrollY > 700); }
    window.addEventListener("scroll", toggleTop, { passive: true });
    toggleTop(); // correct state when the page reloads half way down
  }

  // Copy email button
  var note = document.getElementById("formNote");
  var copyBtn = document.getElementById("copyEmail");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var email = "farrukhshahid2005@gmail.com";
      if (navigator.clipboard) {
        navigator.clipboard.writeText(email).then(function () {
          if (note) note.textContent = "Email copied: " + email;
        }).catch(function () {
          if (note) note.textContent = email;
        });
      } else if (note) {
        note.textContent = email;
      }
    });
  }

  // Contact form prepares a mailto email. No server, no fake sending.
  var form = document.getElementById("contactForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var data = new FormData(form);
      var subject = encodeURIComponent(data.get("subject") || "Hello Farrukh");
      var body = encodeURIComponent(
        (data.get("message") || "") + "\n\nFrom: " + (data.get("name") || "")
      );
      window.location.href =
        "mailto:farrukhshahid2005@gmail.com?subject=" + subject + "&body=" + body;
    });
  }
})();
