// Colourful Figma-style multiplayer cursors, like the reference video:
// a coloured arrow with a little name pill, wandering on the cards,
// a few in the hero, and a whole swarm around the contact heading.
(function () {
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var colours = ["#0acf83", "#ffb800", "#1e8cff", "#00c2d1", "#a259ff",
                 "#ff5ca8", "#ff7a1a", "#f11607", "#7ac74f", "#4d6bff"];
  var n = 0;

  function cursor(label, colour) {
    var el = document.createElement("span");
    el.className = "fcursor"; el.setAttribute("aria-hidden", "true");
    el.innerHTML = '<span class="fc-in">' +
      '<svg viewBox="0 0 20 20"><path d="M3 1.5 L17.5 10.2 L11.2 12 L8.4 18.6 Z" fill="' + colour +
      '" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>' +
      '<span class="fc-pill" style="background:' + colour + '">' + label + "</span></span>";
    return el;
  }

  // small independent wander, never far from its corner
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
   ["Dev", { left: "57%", top: "13%" }]].forEach(function (p) { place(hero, p[0], p[1], 30); });
  place(document.querySelector(".hero-card"), "Build", { right: "-14px", top: "-14px" }, 16);

  // one on a corner of every card, two on the featured project
  var words = ["Java", "UI", "Git", "Test", "Node", "C++", "Mongo", "API", "React",
               "SQL", "Dev", "OOP", "DSA", "Build", "Code", "Web", "Apps", "Data", "Logic", "Ship"];
  var corners = [{ right: "-10px", top: "-12px" }, { left: "-8px", top: "-12px" },
                 { right: "6%", bottom: "-10px" }, { left: "42%", top: "-13px" }];
  document.querySelectorAll(".section .card").forEach(function (card, i) {
    place(card, words[i % words.length], corners[i % corners.length], 18);
    if (card.classList.contains("featured"))
      place(card, "Vortex", { left: "38%", bottom: "-12px" }, 22);
  });
  // a couple drifting by each big heading
  document.querySelectorAll(".section:not(.contact) .huge").forEach(function (h, i) {
    place(h, words[(i * 3 + 2) % words.length], { right: (4 + i * 6) + "%", top: "-6px" }, 28);
    place(h, words[(i * 3 + 7) % words.length], { right: (18 + i * 4) + "%", bottom: "-4px" }, 28);
  });

  // finale: twenty plus cursors swarming in a ring round the heading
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
})();
