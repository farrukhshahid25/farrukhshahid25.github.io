// Loader, hero letters, scroll reveal, menu, contact form.
(function () {
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Split PORTFOLIO into letters so they rise one by one
  var word = document.getElementById("heroWord");
  if (word) {
    var text = word.textContent;
    word.textContent = "";
    text.split("").forEach(function (c, i) {
      var s = document.createElement("span");
      s.className = "ch"; s.style.setProperty("--i", i); s.textContent = c;
      word.appendChild(s);
    });
  }

  var loader = document.getElementById("loader");
  function hideLoader() { if (loader) loader.classList.add("done"); }
  if (reduced) hideLoader(); else setTimeout(hideLoader, 300);
  window.addEventListener("load", function () { setTimeout(hideLoader, 650); });

  // Gentle parallax as the hero scrolls away (desktop only)
  var photo = document.getElementById("heroPhoto");
  if (photo && !reduced && window.innerWidth > 760) {
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var y = Math.min(window.scrollY, 700);
        document.querySelector(".hero").style.setProperty("--sy", (y * 0.12) + "px");
      });
    }, { passive: true });
  }

  // Sections rise in from below, cards staggered across each row
  // Cards and headings are built by the cursor arrows (cursors.js), not revealed here
  var reveals = document.querySelectorAll(".reveal:not(.card):not(.huge):not(.big-para):not(.pinned):not(.build-panel)");
  reveals.forEach(function (el) {
    var sibs = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.classList.contains("reveal"); });
    el.style.transitionDelay = Math.min(sibs.indexOf(el), 5) * 110 + "ms";
  });
  if (reduced || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.1, rootMargin: "0px 0px -6% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  }

  // Phone menu
  var btn = document.getElementById("menuBtn"), links = document.getElementById("navLinks");
  if (btn && links) {
    function close() { links.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); }
    btn.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    window.addEventListener("resize", function () { if (window.innerWidth > 760) close(); });
  }

  // Contact form prepares a plain email, no backend
  var form = document.getElementById("contactForm"), note = document.getElementById("formNote");
  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault();
    var d = new FormData(form);
    var subject = encodeURIComponent(d.get("subject") || "Hello");
    var body = encodeURIComponent((d.get("message") || "") + "\n\nFrom: " + (d.get("name") || ""));
    window.location.href = "mailto:farrukhshahid2005@gmail.com?subject=" + subject + "&body=" + body;
  });
  var copy = document.getElementById("copyEmail");
  if (copy) copy.addEventListener("click", function () {
    var email = "farrukhshahid2005@gmail.com";
    function ok() { if (note) note.textContent = "Email copied: " + email; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(ok, function () { if (note) note.textContent = email; });
    } else if (note) note.textContent = email;
  });
})();
