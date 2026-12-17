// My portrait travels with you while you scroll.
// I never walk. Like the reference video, I stay on a fixed layer and
// the sections scroll in front of me, covering me and revealing me
// again. Between sections I glide to the other side, change size a
// little, and sometimes swap pose. The cards are frosted glass, so
// when one passes over my face I look blurred behind it.
//
// Each stop below is one section: x is where my centre sits across
// the screen, top and h are in screen heights, and poses are
// [navy t-shirt, white t-shirt, headphones].

(function () {
  var layer = document.getElementById("portraitLayer");
  if (!layer) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var poses = [
    document.getElementById("poseNavy"),
    document.getElementById("poseWhite"),
    document.getElementById("poseHeadphones")
  ];
  var glow = document.getElementById("portraitGlow");

  var desktop = [
    // hero: big on the right, heading on the left
    { id: null,         x: .78, top: .10, h: .96, o: 1, p: [1, 0, 0] },
    // about: I glide to the left and the bento cards cover my torso
    { id: "about",      x: .13, top: .16, h: .86, o: 1, p: [1, 0, 0] },
    // experience: back to the right edge, timeline frosts over me
    { id: "experience", x: .88, top: .18, h: .84, o: 1, p: [1, 0, 0] },
    // projects: smaller companion, white t-shirt, cards pass in front
    { id: "projects",   x: .90, top: .20, h: .78, o: 1, p: [0, 1, 0] },
    // what I build: left again, frosted cards blur over my face
    { id: "build",      x: .10, top: .16, h: .84, o: 1, p: [1, 0, 0] },
    // skills: right side, behind the stack cards
    { id: "skills",     x: .89, top: .18, h: .84, o: 1, p: [1, 0, 0] },
    // contact: I rise in the centre behind the big glass card
    { id: "contact",    x: .50, top: .10, h: .62, o: 1, p: [0, 0, 1] },
    // footer: slide away cleanly
    { id: "siteFooter", x: .50, top: .34, h: .60, o: 0, p: [0, 0, 1] }
  ];

  // On a phone I am smaller and hug the edges, but I still travel,
  // and the cards still pass in front of me.
  var mobile = [
    { id: null,         x: .74, top: .56, h: .54, o: 1, p: [1, 0, 0] },
    { id: "about",      x: .18, top: .15, h: .68, o: 1, p: [1, 0, 0] },
    { id: "experience", x: .84, top: .15, h: .68, o: 1, p: [1, 0, 0] },
    { id: "projects",   x: .85, top: .17, h: .64, o: 1, p: [0, 1, 0] },
    { id: "build",      x: .15, top: .15, h: .68, o: 1, p: [1, 0, 0] },
    { id: "skills",     x: .85, top: .15, h: .68, o: 1, p: [1, 0, 0] },
    { id: "contact",    x: .50, top: .08, h: .48, o: 1, p: [0, 0, 1] },
    { id: "siteFooter", x: .50, top: .36, h: .46, o: 0, p: [0, 0, 1] }
  ];

  var stops = [], current = null;

  function measure() {
    var list = window.innerWidth <= 640 ? mobile : desktop;
    var vh = window.innerHeight;
    stops = list.map(function (s) {
      var at = 0;
      if (s.id) {
        var el = document.getElementById(s.id);
        if (el) at = Math.max(0, el.getBoundingClientRect().top + window.scrollY - vh * .38);
      }
      return { at: at, x: s.x, top: s.top, h: s.h, o: s.o, p: s.p.slice() };
    });
    // keep the stops in scroll order even if a section is short
    for (var i = 1; i < stops.length; i++)
      if (stops[i].at <= stops[i - 1].at) stops[i].at = stops[i - 1].at + 1;
  }

  function mix(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { return t * t * (3 - 2 * t); }

  function target() {
    var y = window.scrollY;
    if (y <= stops[0].at) return stops[0];
    for (var i = 1; i < stops.length; i++) {
      if (y <= stops[i].at) {
        var a = stops[i - 1], b = stops[i];
        // move mostly while the next section is arriving, then settle
        var raw = (y - a.at) / (b.at - a.at);
        var t = smooth(Math.min(1, Math.max(0, (raw - .35) / .65)));
        return {
          x: mix(a.x, b.x, t), top: mix(a.top, b.top, t),
          h: mix(a.h, b.h, t), o: mix(a.o, b.o, t),
          p: a.p.map(function (v, j) { return mix(v, b.p[j], t); })
        };
      }
    }
    return stops[stops.length - 1];
  }

  function frame(now) {
    var t = target();
    if (!current) current = { x: t.x, top: t.top, h: t.h, o: t.o, p: t.p.slice() };
    // a little lag, so I follow the scroll instead of snapping to it
    var k = .085;
    ["x", "top", "h", "o"].forEach(function (key) {
      current[key] += (t[key] - current[key]) * k;
    });
    current.p = current.p.map(function (v, j) { return v + (t.p[j] - v) * k; });

    var vw = window.innerWidth, vh = window.innerHeight;
    var float = Math.sin(now / 1600) * 7; // slow idle float, feels alive
    var x = current.x * vw, y = current.top * vh + float;

    poses.forEach(function (img, j) {
      if (!img) return;
      img.style.height = (current.h * vh) + "px";
      img.style.transform = "translate(" + (x) + "px," + y + "px) translateX(-50%)";
      img.style.opacity = Math.max(0, Math.min(1, current.p[j] * current.o));
    });
    glow.style.left = x + "px";
    glow.style.top = (y + current.h * vh * .34) + "px";
    glow.style.opacity = current.o * .9;
    requestAnimationFrame(frame);
  }

  measure();
  window.addEventListener("resize", measure);
  window.addEventListener("load", measure);
  setTimeout(measure, 600);
  requestAnimationFrame(frame);
})();
