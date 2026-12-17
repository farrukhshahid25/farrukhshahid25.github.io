// My portrait travels with you while you scroll.
// I never walk. Like the reference video, I stay on a fixed layer and
// the sections scroll in front of me, covering me and revealing me
// again. Between sections I glide to the other side, change size a
// little, and sometimes swap pose. The cards are frosted glass, so
// when one passes over my face I look blurred behind it.
//
// Each stop below is one section: x is where my centre sits across
// the screen, top and h are in screen heights, and poses are
// [formal shirt and tie, blue shalwar kameez, white t-shirt,
// blue shirt and cap]. The tie photo opens and closes the page,
// because that is the formal one. The cap photo is sharper, so
// it takes the working sections in the middle.

(function () {
  var layer = document.getElementById("portraitLayer");
  if (!layer) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var poses = [
    document.getElementById("poseFormal"),
    document.getElementById("poseBlue"),
    document.getElementById("poseWhite"),
    document.getElementById("poseShirt")
  ];
  // The photos are cropped differently, so each pose gets its own
  // size. That keeps my face about the same size when I swap pose.
  var poseScale = [1.04, 0.96, 0.94, 1.0];
  var glow = document.getElementById("portraitGlow");

  var desktop = [
    // hero: formal, full body on the right, heading on the left
    { id: null,         x: .79, top: .09, h: .94, o: 1, p: [1, 0, 0, 0] },
    // about: blue, arms crossed on the left, bento cards cover my torso
    { id: "about",      x: .12, top: .14, h: .90, o: 1, p: [0, 1, 0, 0] },
    // experience: blue shirt and cap at the right edge, timeline frosts over me
    { id: "experience", x: .89, top: .13, h: .90, o: 1, p: [0, 0, 0, 1] },
    // projects: smaller companion, white t-shirt, cards pass in front
    { id: "projects",   x: .90, top: .20, h: .80, o: 1, p: [0, 0, 1, 0] },
    // what I build: blue on the left, frosted cards blur over my face
    { id: "build",      x: .10, top: .14, h: .90, o: 1, p: [0, 1, 0, 0] },
    // how I work: blue shirt again, right edge
    { id: "process",    x: .90, top: .13, h: .90, o: 1, p: [0, 0, 0, 1] },
    // skills: blue, left behind the stack cards
    { id: "skills",     x: .09, top: .14, h: .90, o: 1, p: [0, 1, 0, 0] },
    // contact: formal again, I rise in the centre behind the big glass card
    { id: "contact",    x: .50, top: .06, h: .84, o: 1, p: [1, 0, 0, 0] },
    // footer: slide away cleanly
    { id: "siteFooter", x: .50, top: .34, h: .88, o: 0, p: [1, 0, 0, 0] }
  ];

  // Tablet: I stand under the hero text, then hug the edges smaller,
  // so I am never behind the words you are reading.
  var tablet = [
    { id: null,         x: .74, top: .60, h: .56, o: 1, p: [1, 0, 0, 0] },
    { id: "about",      x: .10, top: .20, h: .72, o: 1, p: [0, 1, 0, 0] },
    { id: "experience", x: .91, top: .20, h: .72, o: 1, p: [0, 0, 0, 1] },
    { id: "projects",   x: .91, top: .24, h: .68, o: 1, p: [0, 0, 1, 0] },
    { id: "build",      x: .09, top: .20, h: .72, o: 1, p: [0, 1, 0, 0] },
    { id: "process",    x: .91, top: .20, h: .72, o: 1, p: [0, 0, 0, 1] },
    { id: "skills",     x: .09, top: .20, h: .72, o: 1, p: [0, 1, 0, 0] },
    { id: "contact",    x: .50, top: .03, h: .70, o: 1, p: [1, 0, 0, 0] },
    { id: "siteFooter", x: .50, top: .36, h: .70, o: 0, p: [1, 0, 0, 0] }
  ];

  // On a phone I am smaller and hug the edges, but I still travel,
  // and the cards still pass in front of me.
  var mobile = [
    { id: null,         x: .74, top: .70, h: .50, o: 1, p: [1, 0, 0, 0] },
    { id: "about",      x: .16, top: .15, h: .68, o: 1, p: [0, 1, 0, 0] },
    { id: "experience", x: .86, top: .15, h: .68, o: 1, p: [0, 0, 0, 1] },
    { id: "projects",   x: .86, top: .18, h: .64, o: 1, p: [0, 0, 1, 0] },
    { id: "build",      x: .14, top: .15, h: .68, o: 1, p: [0, 1, 0, 0] },
    { id: "process",    x: .86, top: .15, h: .68, o: 1, p: [0, 0, 0, 1] },
    { id: "skills",     x: .14, top: .15, h: .68, o: 1, p: [0, 1, 0, 0] },
    { id: "contact",    x: .50, top: .03, h: .66, o: 1, p: [1, 0, 0, 0] },
    { id: "siteFooter", x: .50, top: .36, h: .68, o: 0, p: [1, 0, 0, 0] }
  ];

  var stops = [], current = null;

  function measure() {
    var list = window.innerWidth <= 640 ? mobile : window.innerWidth <= 900 ? tablet : desktop;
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
      img.style.height = (current.h * vh * poseScale[j]) + "px";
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
  // fonts can move the sections after first paint
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  requestAnimationFrame(frame);
})();
