// Colourful Figma-style multiplayer cursors, like the reference video.
// The arrows do not just sit on the boxes, they MAKE the boxes: as you
// scroll down, a coloured cursor grabs the top-left corner and drags
// the rectangle out to the bottom-right, dimension tag and all, and
// only then does the card fill in inside it. A whole swarm of them
// gathers around the contact heading at the end.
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

  function buildOne(el, delay) {
    var box = el._box, cur = el._cur, dim = el._dim;
    if (!box || el._built) return;
    el._built = true;
    var W = el.offsetWidth, H = el.offsetHeight;
    var ARRIVE = 200, DRAG = 1000, start = null;
    function frame(now) {
      if (start === null) start = now + delay;
      var t = now - start;
      if (t < 0) { requestAnimationFrame(frame); return; }
      cur.classList.add("on");
      if (t < ARRIVE && isNaN(freeze)) {
        var a = ease(t / ARRIVE);
        cur.style.transform = "translate(" + (-64 + 61 * a) + "px," + (-46 + 44 * a) + "px)";
        requestAnimationFrame(frame); return;
      }
      var p = isNaN(freeze) ? Math.min(1, (t - ARRIVE) / DRAG) : freeze;
      var e = ease(p);
      box.classList.add("on");
      box.style.width = (W * e) + "px";
      box.style.height = (H * e) + "px";
      dim.textContent = Math.round(W * e) + " x " + Math.round(H * e);
      cur.style.transform = "translate(" + (W * e - 3) + "px," + (H * e - 2) + "px)";
      if (!isNaN(freeze)) return;
      if (p < 1) { requestAnimationFrame(frame); return; }
      el.classList.remove("build-pending");
      box.classList.add("done");
      setTimeout(function () { box.remove(); }, 650);
      var rest = { tr: [W - 12, -14], tl: [-10, -14], br: [W * .88, H - 8],
                   top: [W * .42, -15] }[el._rest];
      cur.style.transition = "transform .7s cubic-bezier(.16,1,.3,1)";
      cur.style.transform = "translate(" + rest[0] + "px," + rest[1] + "px)";
      setTimeout(function () { cur.style.transition = ""; wander(cur, 18); }, 720);
      if (el.classList.contains("featured"))
        place(el, "Vortex", { left: "38%", bottom: "-12px" }, 22);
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
  });

  if (!reduced) {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.filter(function (e) { return e.isIntersecting; })
          .sort(function (a, b) {
            return a.boundingClientRect.top - b.boundingClientRect.top ||
                   a.boundingClientRect.left - b.boundingClientRect.left;
          })
          .forEach(function (e, i) { io.unobserve(e.target); buildOne(e.target, i * 170); });
      }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });
      targets.forEach(function (el) {
        if (el.getBoundingClientRect().bottom < 0) buildOne(el, 0);
        else io.observe(el);
      });
    } else {
      targets.forEach(function (el, i) { buildOne(el, i * 80); });
    }
  }

  // finale swarm around the contact heading
  var contact = document.getElementById("contact");
  var head = contact && contact.querySelector(".huge");
  if (head) {
    var labels = ["Java","React","Node","SQL","API","UI","Git","C++","Mongo","Test","Build","Dev",
                  "Web","DSA","OOP","Code","Data","Ship","Apps","Logic","UCP","Hello","Team","Work"];
    labels.forEach(function (label, i) {
      var a = (i / labels.length) * Math.PI * 2;
      var ring = i % 2 ? 1 : 0.72;
      var x = 50 + Math.cos(a) * 45 * ring + (Math.random() - .5) * 6;
      var y = 46 + Math.sin(a) * 78 * ring + (Math.random() - .5) * 10;
      var c = place(head, label, { left: x.toFixed(1) + "%", top: y.toFixed(1) + "%" }, 26, "swarm-cursor");
      if (c) c.style.transitionDelay = (i * 45) + "ms";
    });
    if ("IntersectionObserver" in window && !reduced) {
      new IntersectionObserver(function (e, o) {
        if (e[0].isIntersecting) { contact.classList.add("swarm-in"); o.disconnect(); }
      }, { threshold: 0.12 }).observe(contact);
    } else contact.classList.add("swarm-in");
  }
  window.__cursors = document.querySelectorAll(".fcursor").length;
  window.__buildTargets = targets.length;
})();
