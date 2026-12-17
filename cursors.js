// Colourful Figma-style multiplayer cursors, like the reference video.
// The arrows do not just sit on the boxes, they MAKE the boxes: as you
// scroll down, a coloured cursor grabs the top-left corner and drags
// the rectangle out to the bottom-right, dimension tag and all, and
// only then does the card fill in inside it. At the end all the arrows fly down
// and make the gola (circle) themselves, no red dotted sphere.
(function () {
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var colours = ["#0acf83", "#ffb800", "#1e8cff", "#00c2d1", "#a259ff",
                 "#ff5ca8", "#ff7a1a", "#f11607", "#7ac74f", "#4d6bff"];
  var words = ["Java", "UI", "Git", "Test", "Node", "C++", "Mongo", "API", "React",
               "SQL", "Dev", "OOP", "DSA", "Build", "Code", "Web", "Apps", "Data",
               "Logic", "Ship", "Frame", "Box", "Draw", "Make"];
  var n = 0;
  // test hook: ?buildfreeze=0.55 pauses every box mid-drag for a screenshot
  var freeze = parseFloat(new URLSearchParams(location.search).get("buildfreeze"));

  function cursor(label, colour) {
    var el = document.createElement("span");
    el.className = "fcursor"; el.setAttribute("aria-hidden", "true");
    el.innerHTML = '<span class="fc-in">' +
      '<svg viewBox="0 0 20 20"><path d="M3 1.5 L17.5 10.2 L11.2 12 L8.4 18.6 Z" fill="' + colour +
      '" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>' +
      '<span class="fc-pill" style="background:' + colour + '">' + label + "</span></span>";
    return el;
  }

  function wander(el, range) {
    if (reduced || !el.firstChild.animate) return;
    var pts = [];
    for (var i = 0; i < 5; i++) {
      pts.push({ transform: "translate(" + ((Math.random() - .5) * range * 2).toFixed(0) + "px," +
        ((Math.random() - .5) * range * 1.5).toFixed(0) + "px) rotate(" + ((Math.random() - .5) * 10).toFixed(1) + "deg)" });
    }
    pts.push(pts[0]);
    el.firstChild.animate(pts, { duration: 5200 + Math.random() * 4600,
      iterations: Infinity, easing: "ease-in-out", delay: -Math.random() * 4000 });
  }

  function place(parent, label, style, range, cls) {
    if (!parent) return null;
    var c = cursor(label, colours[n++ % colours.length]);
    if (cls) c.classList.add(cls);
    for (var k in style) c.style[k] = style[k];
    parent.appendChild(c); wander(c, range || 20); return c;
  }

  // hero: a handful floating in the black around him and on the card
  var hero = document.querySelector(".hero");
  [["Java", { left: "27%", top: "30%" }], ["React", { left: "66%", top: "27%" }],
   ["API", { left: "63%", top: "84%" }], ["SQL", { left: "30%", top: "90%" }],
   ["Dev", { left: "74%", top: "15%" }]].forEach(function (p) { place(hero, p[0], p[1], 30); });
  place(document.querySelector(".hero-card"), "Build", { right: "-14px", top: "-14px" }, 16);

  /* ---------------- the arrows make the boxes ---------------- */
  var targets = Array.prototype.slice.call(document.querySelectorAll(
    ".section .huge, .section .big-para, .section .card, .section .pinned, .build-panel"));
  var restCorners = ["tr", "tl", "br", "top"];
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function finish(el, instant) {
    var box = el._box, cur = el._cur;
    var W = el.offsetWidth, H = el.offsetHeight;
    el.classList.add("build-done");
    el.classList.remove("build-pending", "building");
    if (box) {
      if (instant) box.remove();
      else { box.classList.add("done"); setTimeout(function () { box.remove(); }, 700); }
    }
    el._box = null;
    var rest = { tr: [W - 12, -14], tl: [-10, -14], br: [W * .88, H - 8],
                 top: [W * .42, -15] }[el._rest];
    cur.classList.add("on");
    if (instant) {
      cur.style.transform = "translate3d(" + rest[0] + "px," + rest[1] + "px,0)";
      wander(cur, 12);
    } else {
      // glide the arrow to its resting corner on the same rAF clock,
      // no CSS transition fighting the drag, so there is no jump
      var from = el._last || [W, H], t0 = null;
      (function glide(now) {
        if (t0 === null) t0 = now;
        var p = Math.min(1, (now - t0) / 650), e = 1 - Math.pow(1 - p, 3);
        cur.style.transform = "translate3d(" +
          (from[0] + (rest[0] - from[0]) * e).toFixed(2) + "px," +
          (from[1] + (rest[1] - from[1]) * e).toFixed(2) + "px,0)";
        if (p < 1) requestAnimationFrame(glide); else wander(cur, 12);
      })(performance.now());
    }
    if (el.classList.contains("featured") && !el._extra) {
      el._extra = true;
      place(el, "Vortex", { left: "38%", bottom: "-12px" }, 14);
    }
  }

  function buildOne(el, delay) {
    var box = el._box, cur = el._cur, dim = el._dim;
    if (!box || el._built) return;
    el._built = true;
    // already scrolled past (fast scroll, anchor jump): never leave it hidden
    if (isNaN(freeze) && el.getBoundingClientRect().bottom < 0) { finish(el, true); return; }
    el.classList.add("building");
    var W = el.offsetWidth, H = el.offsetHeight, fill = el._fill;
    var ARRIVE = 300, DRAG = 950, start = null, lastDim = "";
    function frame(now) {
      if (start === null) start = now + (delay || 0);
      var t = now - start;
      if (t < 0) { requestAnimationFrame(frame); return; }
      // user raced past it mid-build: complete cleanly, no half box left behind
      if (isNaN(freeze) && el.getBoundingClientRect().bottom < -80) { finish(el, true); return; }
      cur.classList.add("on");
      if (t < ARRIVE && isNaN(freeze)) {
        var a = 1 - Math.pow(1 - t / ARRIVE, 3); // easeOutCubic fly-in
        cur.style.transform = "translate3d(" + (-72 + 69 * a).toFixed(2) + "px," +
          (-52 + 51 * a).toFixed(2) + "px,0)";
        requestAnimationFrame(frame); return;
      }
      var p = isNaN(freeze) ? Math.min(1, (t - ARRIVE) / DRAG) : freeze;
      var e = ease(p); // easeInOutCubic, one clock for box AND cursor
      var w = W * e, h = H * e;
      box.classList.add("on");
      box.style.width = w.toFixed(2) + "px";
      box.style.height = h.toFixed(2) + "px";
      if (fill) fill.style.opacity = (e * .96).toFixed(3);
      var label = Math.round(w) + " x " + Math.round(h);
      if (label !== lastDim) { dim.textContent = label; lastDim = label; }
      // arrow tip exactly on the rectangle corner, every single frame
      el._last = [w - 3, h - 1];
      cur.style.transform = "translate3d(" + (w - 3).toFixed(2) + "px," +
        (h - 1).toFixed(2) + "px,0)";
      if (!isNaN(freeze)) return;
      if (p < 1) { requestAnimationFrame(frame); return; }
      finish(el, false);
    }
    requestAnimationFrame(frame);
  }
  targets.forEach(function (el, i) {
    var colour = colours[(i + 2) % colours.length];
    el.classList.add("build-target");
    el._rest = restCorners[i % restCorners.length];
    if (reduced) { place(el, words[i % words.length], { right: "-10px", top: "-12px" }, 0); return; }
    el.classList.add("build-pending");
    var box = document.createElement("span");
    box.className = "build-box"; box.setAttribute("aria-hidden", "true");
    box.style.setProperty("--bc", colour);
    box.innerHTML = '<i class="bb-h bb-tl"></i><i class="bb-h bb-tr"></i>' +
                    '<i class="bb-h bb-bl"></i><i class="bb-h bb-br"></i>' +
                    '<span class="bb-dim">0 x 0</span>';
    el.appendChild(box);
    var cur = cursor(words[i % words.length], colour);
    cur.classList.add("builder-cursor");
    el.appendChild(cur);
    el._box = box; el._cur = cur; el._dim = box.querySelector(".bb-dim");
    el._fill = box.querySelector(".bb-fill");
  });

  if (!reduced) {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        var seen = 0;
        entries.sort(function (a, b) {
            return a.boundingClientRect.top - b.boundingClientRect.top ||
                   a.boundingClientRect.left - b.boundingClientRect.left;
          }).forEach(function (e) {
            if (e.isIntersecting) {
              io.unobserve(e.target);
              buildOne(e.target, Math.min(seen++, 5) * 120);
            } else if (e.boundingClientRect.bottom < 0) {
              io.unobserve(e.target); buildOne(e.target, 0); // jumped past it
            }
          });
      }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });
      targets.forEach(function (el) { io.observe(el); });
      // safety net: nothing may stay hidden above the viewport
      var sweeping = false;
      window.addEventListener("scroll", function () {
        if (sweeping) return; sweeping = true;
        requestAnimationFrame(function () {
          sweeping = false;
          targets.forEach(function (el) {
            if (!el._built && el.getBoundingClientRect().bottom < 0) {
              io.unobserve(el); buildOne(el, 0);
            }
          });
        });
      }, { passive: true });
    } else {
      targets.forEach(function (el, i) { buildOne(el, i * 80); });
    }
  }

  /* ---------------- finale: saray arrows neechay aker gola banatay hain ----
     Like the video, the circle at the end is NOT a red dotted sphere.
     All the colourful cursor arrows fly in from above and the sides
     and assemble themselves into the gola: outer, middle and inner
     rings of arrows, then the rings slowly orbit, arrows upright. */
  var gola = document.getElementById("cursorGola");
  if (gola) {
    var golaFreeze = parseFloat(new URLSearchParams(location.search).get("golafreeze"));
    var small = Math.min(window.innerWidth, 9999) < 760;
    var rings = small
      ? [{ n: 14, r: .395, speed:  .028 }, { n: 10, r: .305, speed: -.040 }, { n: 6, r: .155, speed: .055 }]
      : [{ n: 18, r: .435, speed:  .028 }, { n: 12, r: .320, speed: -.040 }, { n: 7, r: .165, speed: .055 }];
    var labels = ["Java","React","Node","SQL","API","UI","Git","C++","Mongo","Test","Build","Dev",
                  "Web","DSA","OOP","Code","Data","Ship","Apps","Logic","UCP","Hello","Team","Work",
                  "Make","Draw","Frame","Box","Logic","Apps","Ship","Code","Dev","API","UI","Java","Git"];
    var arrows = [], li = 0;
    rings.forEach(function (ring, ri) {
      for (var i = 0; i < ring.n; i++, li++) {
        var c = cursor(labels[li % labels.length], colours[li % colours.length]);
        c.classList.add("gola-cursor");
        gola.appendChild(c);
        // scattered start: mostly high above the gola, a few in from the sides
        var side = li % 5 === 4;
        arrows.push({
          el: c, r: ring.r, speed: ring.speed,
          a: (i / ring.n) * Math.PI * 2 + ri * .45,
          delay: ri * 220 + i * 38,
          sx: side ? (li % 2 ? -1.05 : 1.05) : (Math.sin(li * 12.9898) * .82),
          sy: side ? -.35 - (li % 3) * .22 : -.95 - ((li * 37) % 70) / 100,
          phase: li * 1.7
        });
      }
    });
    var t0 = null;
    function drawGola(now) {
      var S = gola.clientWidth || 460, C = S / 2;
      if (t0 === null) t0 = now;
      var t = now - t0, orbit = Math.max(0, t - 1500) / 1000;
      arrows.forEach(function (p) {
        var prog = !isNaN(golaFreeze) ? golaFreeze
          : reduced ? 1 : Math.max(0, Math.min(1, (t - p.delay) / 1350));
        var e = 1 - Math.pow(1 - prog, 3);
        var ang = p.a + (reduced || !isNaN(golaFreeze) ? 0 : orbit * p.speed * Math.PI * 2 * .16);
        var bob = (reduced || prog < 1) ? 0 : Math.sin(now / 700 + p.phase) * 3;
        var fx = C + Math.cos(ang) * p.r * S, fy = C + Math.sin(ang) * p.r * S + bob;
        var x = (C + p.sx * S) + (fx - (C + p.sx * S)) * e;
        var y = (C + p.sy * S) + (fy - (C + p.sy * S)) * e;
        p.el.style.opacity = prog <= 0 ? 0 : Math.min(1, prog * 5);
        p.el.style.transform = "translate(" + (x - 9).toFixed(1) + "px," + (y - 9).toFixed(1) +
          "px) rotate(" + ((1 - e) * 24).toFixed(1) + "deg)";
      });
      if (isNaN(golaFreeze) && !reduced) requestAnimationFrame(drawGola);
    }
    gola._start = function () { if (t0 === null) requestAnimationFrame(drawGola); };
    if (!isNaN(golaFreeze) || reduced) gola._start();
    else if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en, o) {
        if (en[0].isIntersecting) { gola._start(); o.disconnect(); }
      }, { threshold: 0.18 }).observe(gola);
    } else gola._start();
    window.__golaArrows = arrows.length;
  }
  window.__cursors = document.querySelectorAll(".fcursor").length;
  window.__buildTargets = targets.length;
})();
