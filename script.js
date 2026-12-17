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

  /* Intro like the video: black screen, red FS circle in the middle,
     ALL the colourful cursor arrows spiralling around it like a galaxy,
     tech marquee along the bottom. Then the arrows fly out and the
     hero is revealed. Click anywhere to skip. */
  var loader = document.getElementById("loader");
  function hideLoader() { if (loader) { loader.classList.add("done"); setTimeout(function(){ loader.remove(); }, 600); } }
  if (!loader || reduced) { hideLoader(); }
  else {
    var colours = ["#0acf83","#ffb800","#1e8cff","#00c2d1","#a259ff","#ff5ca8","#ff7a1a","#f11607","#7ac74f","#4d6bff"];
    var words = ["Java","UI","Git","Test","Node","C++","Mongo","API","React","SQL","Dev","OOP","DSA","Build","Code","Web","Apps","Data","Logic","Ship","Frame","Box","Draw","Make","Learn","Grow","Java","React","Node","SQL","API","Build","Dev","Test","Ship"];
    var freezeIntro = new URLSearchParams(location.search).has("introfreeze");
    var arrows = words.map(function (w, i) {
      var c = colours[i % colours.length];
      var el = document.createElement("span");
      el.className = "fcursor intro-cursor"; el.setAttribute("aria-hidden", "true");
      el.innerHTML = '<span class="fc-in"><svg viewBox="0 0 20 20"><path d="M3 1.5 L17.5 10.2 L11.2 12 L8.4 18.6 Z" fill="' + c + '" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg><span class="fc-pill" style="background:' + c + '">' + w + "</span></span>";
      loader.appendChild(el);
      // spiral galaxy: golden-angle spread, elliptical orbits, varied depth
      var t = i / (words.length - 1);
      return { el: el, a: i * 2.39996, r: 0.16 + 0.84 * Math.pow(t, 0.8),
               speed: 1.5 - t * 0.85, size: 0.95 + (i % 5) * 0.16, wob: i * 1.7 };
    });
    window.__introArrows = arrows.length;
    var start = performance.now(), dispersing = false, disperseAt = 0, finished = false;
    function disperse() { if (dispersing || freezeIntro) return; dispersing = true; disperseAt = performance.now(); loader.classList.add("dispersing"); setTimeout(hideLoader, 520); }
    loader.addEventListener("click", disperse);
    setTimeout(disperse, 1850);
    (function frame(now) {
      if (finished) return;
      var t = (now - start) / 1000;
      var base = Math.min(window.innerWidth, window.innerHeight * 1.35);
      var out = dispersing ? Math.min(1, (now - disperseAt) / 520) : 0;
      arrows.forEach(function (p) {
        var a = p.a + t * p.speed;
        var grow = Math.min(1, t / 0.55); grow = 1 - Math.pow(1 - grow, 3);
        var r = p.r * base * 0.46 * grow * (1 + out * out * 2.6);
        var x = Math.cos(a) * r, y = Math.sin(a) * r * 0.58 + Math.sin(t * 2 + p.wob) * 6;
        var depth = 0.65 + 0.35 * Math.sin(a); // front of the galaxy looks bigger
        p.el.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) scale(" + (p.size * depth).toFixed(2) + ")";
        p.el.style.opacity = ((0.45 + 0.55 * depth) * (1 - out)).toFixed(2);
        p.el.style.zIndex = Math.sin(a) > 0 ? 8 : 4;
      });
      if (out >= 1) { finished = true; return; }
      requestAnimationFrame(frame);
    })(start);
  }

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
