// Colourful Figma-style multiplayer cursors, like the reference video.
// The arrows do not just sit on the boxes, they MAKE the boxes: as you
// scroll down, a coloured cursor grabs the top-left corner and drags
// the rectangle out to the bottom-right, dimension tag and all, and
// only then does the card fill in inside it. At the end those same arrows all fly down
// and make the gola themselves, then fly home when you scroll back up.
(function () {
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var colours = ["#0acf83", "#ffb800", "#1e8cff", "#00c2d1", "#a259ff",
                 "#ff5ca8", "#ff7a1a", "#f11607", "#7ac74f", "#4d6bff"];
  var words = ["Java", "UI", "Git", "Test", "Node", "C++", "Mongo", "API", "React",
               "SQL", "Dev", "OOP", "DSA", "Build", "Code", "Web", "Apps", "Data",
               "Logic", "Ship", "Frame", "Box", "Draw", "Make"];
  var n = 0;
  var allArrows = []; // ONE system: every arrow on the page lives here
  function register(el, range) { el._range = range || 12; if (allArrows.indexOf(el) < 0) allArrows.push(el); return el; }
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
    parent.appendChild(c); register(c, range || 20); wander(c, range || 20); return c;
  }

  // hero: a handful floating in the black around him and on the card
  var hero = document.querySelector(".hero");
  /* On a phone the coat fills most of the width, so the hero arrows
     sit in the black and red beside him, never on his face or coat,
     and they wander less so they cannot drift onto him. */
  var heroArrows = window.innerWidth <= 760
    ? [["Java", { left: "5%", top: "196px" }], ["React", { left: "81%", top: "380px" }],
       ["API", { left: "82%", top: "84%" }], ["SQL", { left: "4%", top: "90%" }],
       ["Dev", { left: "78%", top: "196px" }]]
    : [["Java", { left: "27%", top: "30%" }], ["React", { left: "66%", top: "27%" }],
       ["API", { left: "63%", top: "84%" }], ["SQL", { left: "30%", top: "90%" }],
       ["Dev", { left: "74%", top: "15%" }]];
  heroArrows.forEach(function (p) { place(hero, p[0], p[1], window.innerWidth <= 760 ? 8 : 30); });
  place(document.querySelector(".hero-card"), "Build", { right: "-14px", top: "-14px" }, 16);

  /* ---------------- the arrows make the boxes ---------------- */
  var targets = Array.prototype.slice.call(document.querySelectorAll(
    ".section .huge, .section .big-para, .section .card, .section .pinned, .mindset-band, .build-panel"));
  var restCorners = ["tr", "tl", "br", "top"];
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  /* The drawing show must actually be SEEN. An earlier version tried
     to be clever about fast scrolling and hid its own effect: boxes
     triggered below the screen, and anything already past 58% of the
     screen or scrolled at over 1500px/s simply appeared. One wheel
     notch or a normal trackpad swipe does both, so Farrukh saw no
     arrows making boxes at all. Now speed only shortens the drag a
     little. The ONLY instant boxes are ones already scrolled past
     above the screen, or an anchor jump from the nav. */
  /* Measured over a 300ms window, not frame to frame: one mouse
     wheel notch is 100px in a single frame, which would look like a
     huge flick if measured instantly. Slow wheel scrolling must
     still get the full drawing show. */
  var trail = [[performance.now(), window.scrollY]], velocity = 0, velT = 0;
  window.addEventListener("scroll", function () {
    var now = performance.now();
    trail.push([now, window.scrollY]);
    while (trail.length > 2 && now - trail[0][0] > 300) trail.shift();
    var dt = now - trail[0][0];
    if (dt > 70) { velocity = Math.abs(window.scrollY - trail[0][1]) / dt * 1000; velT = now; }
  }, { passive: true });
  function scrollSpeed() { return performance.now() - velT > 260 ? 0 : velocity; }
  var anchorUntil = 0;
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a) anchorUntil = performance.now() + 1600; // nav jump: no show en route
  }, true);
  if (location.hash) anchorUntil = performance.now() + 1600;

  function finish(el, instant) {
    el._finished = true; el._built = true;
    var box = el._box, cur = el._cur;
    var W = el.offsetWidth, H = el.offsetHeight;
    if (instant) el.classList.add("build-quick"); // short fade, no delays
    el.classList.add("build-done");
    el.classList.remove("build-pending", "building");
    if (box) {
      if (instant) box.remove();
      else { box.classList.add("done"); setTimeout(function () { box.remove(); }, 700); }
    }
    el._box = null;
    var rest = { tr: [W - 12, -14], tl: [-10, -14], br: [W * .88, H - 8],
                 top: [W * .42, -15] }[el._rest];
    // the mindset band clips its ghost word, so its arrow rests inside it
    if (el.classList.contains("mindset-band")) rest = [W - 132, H - 42];
    cur.classList.add("on");
    if (instant) {
      cur.style.transform = "translate3d(" + rest[0] + "px," + rest[1] + "px,0)";
      wander(cur, 12);
    } else {
      // glide the arrow to its resting corner on the same rAF clock,
      // no CSS transition fighting the drag, so there is no jump
      var from = el._last || [W, H], t0 = null;
      (function glide(now) {
        if (cur._away) return;
        if (t0 === null) t0 = now;
        var p = Math.min(1, (now - t0) / 650), e = 1 - Math.pow(1 - p, 3);
        cur.style.transform = "translate3d(" +
          (from[0] + (rest[0] - from[0]) * e).toFixed(2) + "px," +
          (from[1] + (rest[1] - from[1]) * e).toFixed(2) + "px,0)";
        if (p < 1) requestAnimationFrame(glide); else wander(cur, 12);
      })(performance.now());
    }
    if (el.classList.contains("vortex-card") && !el._extra) {
      el._extra = true;
      place(el, "Vortex", { left: "38%", bottom: "-12px" }, 14);
    }
  }

  function buildOne(el, delay) {
    var box = el._box, cur = el._cur, dim = el._dim;
    if (!box || el._built) return;
    el._built = true;
    var rect = el.getBoundingClientRect(), vh = window.innerHeight, speed = scrollSpeed();
    // instant ONLY if it is already above the screen (nobody can see
    // it draw) or this is a nav anchor jump. A box in view always
    // gets its arrow, however fast he arrived at it.
    if (isNaN(freeze) && (rect.bottom < 0 || performance.now() < anchorUntil)) {
      finish(el, true); return;
    }
    el.classList.add("building");
    var W = el.offsetWidth, H = el.offsetHeight, fill = el._fill;
    // normal scroll (wheel, trackpad, touch): 130ms fly-in + 720ms
    // drag, clearly visible. A genuinely hard flick still draws, in
    // 450ms, so whatever he lands on is made in front of him.
    var fast = speed > 1600;
    var ARRIVE = fast ? 60 : 130, DRAG = fast ? 450 : 720;
    var start = null, lastDim = "";
    if (fast) delay = Math.min(delay || 0, 60);
    function frame(now) {
      if (el._finished) return;
      if (start === null) start = now + (delay || 0);
      var t = now - start;
      if (t < 0) { requestAnimationFrame(frame); return; }
      // only give up on the show if the box has left the top of the
      // screen entirely; speeding up mid-build never cancels it
      if (isNaN(freeze) && el.getBoundingClientRect().bottom < -80) {
        finish(el, true); return;
      }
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
    el.appendChild(cur); register(cur, 12);
    el._box = box; el._cur = cur; el._dim = box.querySelector(".bb-dim");
    el._fill = box.querySelector(".bb-fill");
  });

  // the mindset band gets company: same registered arrows, so these
  // also fly to the gola at the end and come back here afterwards
  var mindset = document.querySelector(".mindset-band");
  // close around the words themselves, not out in far corners:
  // Ship and Learn just above the line, Grow beside the sentence
  if (innerWidth <= 760) {
    // phone: beside Not perfect and under the sentence, never on words
    place(mindset, "Ship", { left: "47%", top: "62px" }, 10);
    place(mindset, "Learn", { right: "6%", top: "56px" }, 10);
    place(mindset, "Grow", { left: "34%", top: "87%" }, 10);
  } else {
    place(mindset, "Ship", { left: "27%", top: "64px" }, 14);
    place(mindset, "Learn", { right: "13%", top: "58px" }, 14);
    place(mindset, "Grow", { left: "60%", top: "76%" }, 14);
  }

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
              buildOne(e.target, Math.min(seen++, 3) * 80);
            } else if (e.boundingClientRect.bottom < 0) {
              io.unobserve(e.target); buildOne(e.target, 0); // jumped past it
            }
          });
      }, { threshold: 0.01, rootMargin: "0px 0px -8% 0px" });
      targets.forEach(function (el) { io.observe(el); });
      /* Safety net only, and it looks at the screen itself, never
         below it: boxes start when their top reaches the lower part
         of the viewport, so the arrow draws where he can see it.
         This catches anything the observer missed on a big wheel
         notch or a flick, including boxes he lands in the middle of. */
      var sweeping = false;
      function sweep() {
        var vh = window.innerHeight, seen = 0;
        targets.forEach(function (el) {
          if (el._built) return;
          var r = el.getBoundingClientRect();
          if (r.top < vh * .92) {
            io.unobserve(el);
            buildOne(el, r.bottom < 0 ? 0 : Math.min(seen++, 3) * 80);
          }
        });
      }
      window.addEventListener("scroll", function () {
        if (sweeping) return; sweeping = true;
        requestAnimationFrame(function () { sweeping = false; sweep(); });
      }, { passive: true });
    } else {
      targets.forEach(function (el, i) { buildOne(el, i * 80); });
    }
  }

  /* ---------------- finale: the REAL arrows make the gola ----------------
     No second set of arrows and no red sphere. Every cursor on the
     page (hero, the ones that built each box, the extra Vortex one)
     is registered in allArrows. When the gola scrolls into view those
     very DOM nodes leave their cards, stream down from the top of the
     screen and assemble into the circle, so not one arrow is left
     above. Scroll back up and they gradually fly home again, nearest
     sections first, each to its own card corner. */
  var gola = document.getElementById("cursorGola");
  if (gola) {
    var golaFreeze = parseFloat(new URLSearchParams(location.search).get("golafreeze"));
    var overlay = document.createElement("div");
    overlay.id = "cursorOverlay"; overlay.setAttribute("aria-hidden", "true");
    document.body.appendChild(overlay);
    var state = "home", phaseT0 = 0, looping = false, slots = [];

    function makeSlots(total) {
      var outer = Math.ceil(total * .5), mid = Math.ceil(total * .31);
      var rings = [{ n: outer, r: .425, speed: .028 }, { n: mid, r: .305, speed: -.040 },
                   { n: total - outer - mid, r: .165, speed: .055 }];
      slots = [];
      rings.forEach(function (ring, ri) {
        for (var i = 0; i < ring.n; i++)
          slots.push({ r: ring.r, speed: ring.speed, a: (i / ring.n) * Math.PI * 2 + ri * .45, ring: ri });
      });
    }
    function stopWander(el) {
      if (el.firstChild && el.firstChild.getAnimations)
        el.firstChild.getAnimations().forEach(function (a) { a.cancel(); });
    }
    function restore(el) {
      var h = el._home; if (!h) return;
      el._away = false;
      el.classList.remove("flying", "gola-cursor");
      h.parent.appendChild(el);
      el.style.cssText = h.css;
      wander(el, el._range);
    }
    function gather() {
      // every box finished first, so no arrow is mid-drag when it leaves
      targets.forEach(function (el) { if (!el._finished && el._cur) finish(el, true); });
      makeSlots(allArrows.length);
      // capture where every arrow really is before touching anything
      var info = allArrows.map(function (el, i) {
        var r = el.getBoundingClientRect();
        if (!el._away) {
          var pr = el.parentNode.getBoundingClientRect();
          el._home = { parent: el.parentNode, css: el.style.cssText,
                       off: [r.left - pr.left, r.top - pr.top] };
        }
        return { el: el, i: i, x: r.left, y: r.top };
      });
      // nearest arrows set off first, the hero ones stream in behind them
      info.slice().sort(function (a, b) { return b.y - a.y; })
        .forEach(function (p, k) { p.el._delay = reduced ? 0 : k * 34; });
      info.forEach(function (p) {
        var el = p.el; stopWander(el); el._away = true;
        el._slot = slots[p.i];
        // far above the screen? start just above the top edge, in the
        // arrow's own column, so the user sees it really come down
        var y = p.y < -60 ? -60 - (p.i % 7) * 26 : p.y;
        el._from = [Math.max(-10, Math.min(window.innerWidth - 70, p.x)), y];
        el._pos = el._from.slice();
        overlay.appendChild(el);
        el.classList.add("flying", "gola-cursor");
        el.style.left = "0"; el.style.top = "0"; el.style.right = "auto";
        el.style.bottom = "auto"; el.style.opacity = "1";
        el.style.transform = "translate3d(" + el._pos[0] + "px," + el._pos[1] + "px,0)";
      });
      state = "gola"; phaseT0 = performance.now(); startLoop();
    }
    function sendHome() {
      // nearest sections get their arrows back first, hero last
      var away = allArrows.filter(function (el) { return el._away; });
      away.slice().sort(function (a, b) {
        return (b._home.parent.getBoundingClientRect().top) -
               (a._home.parent.getBoundingClientRect().top);
      }).forEach(function (el, k) { el._delay = reduced ? 0 : k * 42; });
      away.forEach(function (el) { el._from = (el._pos || [0, 0]).slice(); el._returned = false; });
      state = "returning"; phaseT0 = performance.now(); startLoop();
    }
    function startLoop() { if (!looping) { looping = true; requestAnimationFrame(loop); } }
    function loop(now) {
      var t = now - phaseT0, gr = gola.getBoundingClientRect();
      var S = gola.clientWidth || 460, cx = gr.left + S / 2, cy = gr.top + S / 2;
      var still = false;
      allArrows.forEach(function (el, i) {
        if (!el._away) return;
        still = true;
        if (state === "gola") {
          var p = el._slot;
          var prog = !isNaN(golaFreeze) ? golaFreeze
            : reduced ? 1 : Math.max(0, Math.min(1, (t - el._delay) / 1450));
          var e = 1 - Math.pow(1 - prog, 3);
          var orbit = (reduced || !isNaN(golaFreeze)) ? 0 : Math.max(0, t - 1900) / 1000;
          var ang = p.a + orbit * p.speed * Math.PI * 2 * .16;
          var bob = (reduced || prog < 1) ? 0 : Math.sin(now / 700 + i * 1.7) * 3;
          var fx = cx + Math.cos(ang) * p.r * S - 9, fy = cy + Math.sin(ang) * p.r * S + bob - 9;
          el._pos = [el._from[0] + (fx - el._from[0]) * e, el._from[1] + (fy - el._from[1]) * e];
          el.style.transform = "translate3d(" + el._pos[0].toFixed(1) + "px," +
            el._pos[1].toFixed(1) + "px,0) rotate(" + ((1 - e) * 20).toFixed(1) + "deg)";
        } else if (state === "returning") {
          var pr = el._home.parent.getBoundingClientRect();
          var tx = pr.left + el._home.off[0], ty = pr.top + el._home.off[1];
          var dist = Math.hypot(tx - el._from[0], ty - el._from[1]);
          var dur = reduced ? 1 : 1150 + Math.min(1300, dist / 2.6);
          var rp = Math.max(0, Math.min(1, (t - el._delay) / dur));
          var re = rp < .5 ? 4 * rp * rp * rp : 1 - Math.pow(-2 * rp + 2, 3) / 2;
          el._pos = [el._from[0] + (tx - el._from[0]) * re, el._from[1] + (ty - el._from[1]) * re];
          el.style.transform = "translate3d(" + el._pos[0].toFixed(1) + "px," +
            el._pos[1].toFixed(1) + "px,0) rotate(" + (Math.sin(rp * Math.PI) * -16).toFixed(1) + "deg)";
          if (rp >= 1) restore(el);
        }
      });
      if (state === "returning" && !allArrows.some(function (e) { return e._away; })) state = "home";
      if (state !== "home" && still) requestAnimationFrame(loop); else looping = false;
    }
    function check() {
      var r = gola.getBoundingClientRect(), vh = window.innerHeight;
      if (state !== "gola" && r.top < vh * .78 && r.bottom > 0) gather();
      else if (state === "gola" && isNaN(golaFreeze) && r.top > vh * .92) sendHome();
    }
    var checkQueued = false;
    function queueCheck() {
      if (checkQueued) return; checkQueued = true;
      requestAnimationFrame(function () { checkQueued = false; check(); });
    }
    window.addEventListener("scroll", queueCheck, { passive: true });
    window.addEventListener("resize", queueCheck);
    if (!isNaN(golaFreeze)) { /* screenshot hook: test scrolls, then check runs */ }
    setTimeout(check, 350);
    window.__cursorStats = function () {
      var away = allArrows.filter(function (e) { return e._away; }).length;
      return { state: state, total: allArrows.length, inGolaOrFlying: away,
               leftAbove: allArrows.length - away,
               domCursors: document.querySelectorAll(".fcursor").length,
               inOverlay: overlay.querySelectorAll(".fcursor").length };
    };
  }
  window.__cursors = document.querySelectorAll(".fcursor").length;
  window.__buildTargets = targets.length;
})();
