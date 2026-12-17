// Hero 3D scene with Three.js: a red wireframe torus knot turning behind
// the photo, two orbiting rings, small floating shapes and particles.
// If the CDN ever fails, a plain canvas version of the rings is drawn instead.
(function () {
  var canvas = document.getElementById("hero3d");
  var hero = document.querySelector(".hero");
  if (!canvas || !hero) return;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;

  var mouseX = 0, mouseY = 0, smoothX = 0, smoothY = 0, visible = true;

  // Mouse depth: the scene and every hero layer drift at different amounts
  hero.addEventListener("pointermove", function (e) {
    var r = hero.getBoundingClientRect();
    mouseX = ((e.clientX - r.left) / r.width - 0.5) * 2;
    mouseY = ((e.clientY - r.top) / r.height - 0.5) * 2;
  });
  hero.addEventListener("pointerleave", function () { mouseX = 0; mouseY = 0; });

  function setVars() {
    smoothX += (mouseX - smoothX) * 0.06;
    smoothY += (mouseY - smoothY) * 0.06;
    hero.style.setProperty("--mx", smoothX.toFixed(3));
    hero.style.setProperty("--my", smoothY.toFixed(3));
  }

  if (!window.THREE) { fallback(); return; }

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
  } catch (e) { fallback(); return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(46, 1, 0.1, 100);
  camera.position.z = 9.5;
  var group = new THREE.Group();
  scene.add(group);

  var red = new THREE.MeshBasicMaterial({ color: 0xff2413, wireframe: true, transparent: true, opacity: 0.52 });
  var soft = new THREE.MeshBasicMaterial({ color: 0xff5a3c, wireframe: true, transparent: true, opacity: 0.34 });
  var pale = new THREE.MeshBasicMaterial({ color: 0xffb199, wireframe: true, transparent: true, opacity: 0.5 });

  // The main shape, turning right behind the photo
  var knot = new THREE.Mesh(new THREE.TorusKnotGeometry(1.8, 0.5, 110, 15), red);
  knot.position.y = -0.35;
  group.add(knot);
  var core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.05, 1), soft);
  core.position.y = -0.35;
  group.add(core);

  // Two big rings orbiting him at different angles
  var ringA = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.022, 8, 140),
    new THREE.MeshBasicMaterial({ color: 0xff2a1a, transparent: true, opacity: 0.9 }));
  ringA.position.y = -0.35; ringA.rotation.x = 1.15;
  group.add(ringA);
  var ringB = new THREE.Mesh(new THREE.TorusGeometry(3.55, 0.016, 8, 140),
    new THREE.MeshBasicMaterial({ color: 0xff8a6a, transparent: true, opacity: 0.65 }));
  ringB.position.y = -0.35; ringB.rotation.x = 1.85; ringB.rotation.y = 0.5;
  group.add(ringB);

  // Small floating shapes out at the edges
  var small = [];
  [[-4.4, 1.7, -1, 0.55], [4.5, 2.0, -1.4, 0.42], [-4.8, -2.0, -2, 0.38],
   [4.8, -1.7, -1, 0.6], [-3.4, 2.9, -2.5, 0.3], [3.6, -3.0, -2.2, 0.34]
  ].forEach(function (s, i) {
    var geo = i % 2 ? new THREE.OctahedronGeometry(s[3], 0) : new THREE.IcosahedronGeometry(s[3], 0);
    var m = new THREE.Mesh(geo, i % 2 ? pale : soft);
    m.position.set(s[0], s[1], s[2]);
    m.userData.y = s[1];
    group.add(m); small.push(m);
  });

  // Red and white particles in real depth
  function particles(count, color, size, opacity) {
    var pos = new Float32Array(count * 3);
    for (var i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 15;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 8.5;
      pos[i * 3 + 2] = -Math.random() * 5 + 0.5;
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return new THREE.Points(g, new THREE.PointsMaterial({
      color: color, size: size, transparent: true, opacity: opacity, sizeAttenuation: true }));
  }
  var phone = window.innerWidth < 760;
  var dust = particles(phone ? 260 : 620, 0xff4a30, 0.045, 0.85);
  var stars = particles(phone ? 120 : 300, 0xffffff, 0.03, 0.7);
  group.add(dust); group.add(stars);

  function resize() {
    var w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // On a narrow phone the shapes come closer so they stay big and visible
    camera.position.z = w < 760 ? 11.5 : (w < 1020 ? 10.5 : 9.5);
    group.position.y = w < 760 ? 0.35 : 0;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);

  new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(hero);

  var t = 0;
  (function loop() {
    requestAnimationFrame(loop);
    if (!visible) return;
    t += 0.008;
    setVars();
    knot.rotation.x = t * 0.55; knot.rotation.y = t * 0.8;
    core.rotation.x = -t * 0.4; core.rotation.y = t * 0.5;
    ringA.rotation.z = t * 0.45; ringA.rotation.x = 1.15 + Math.sin(t * 0.7) * 0.22;
    ringB.rotation.z = -t * 0.32; ringB.rotation.x = 1.85 + Math.cos(t * 0.6) * 0.2;
    small.forEach(function (m, i) {
      m.rotation.x = t * (0.6 + i * 0.13); m.rotation.y = t * 0.8;
      m.position.y = m.userData.y + Math.sin(t * 1.4 + i * 1.7) * 0.22;
    });
    dust.rotation.y = t * 0.05; stars.rotation.y = -t * 0.035;
    // The whole scene leans towards the mouse, and sinks a little on scroll
    group.rotation.y = smoothX * 0.22;
    group.rotation.x = smoothY * 0.12;
    group.position.x = smoothX * -0.35;
    camera.position.y = Math.min(window.scrollY, 700) * 0.0016;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  })();
  window.__hero3d = "three";

  // No Three.js, no problem: turning wireframe rings on a plain canvas
  function fallback() {
    var ctx = canvas.getContext("2d"), a = 0;
    window.__hero3d = "fallback";
    (function draw() {
      requestAnimationFrame(draw);
      if (!visible) return;
      a += 0.008; setVars();
      var w = canvas.width = canvas.clientWidth, h = canvas.height = canvas.clientHeight;
      var cx = w / 2, cy = h * 0.55, R = Math.min(w, h) * 0.34;
      ctx.clearRect(0, 0, w, h);
      for (var k = 0; k < 3; k++) {
        ctx.beginPath();
        for (var i = 0; i <= 90; i++) {
          var t2 = i / 90 * Math.PI * 2;
          var x = Math.cos(t2) * (R + k * 26);
          var y = Math.sin(t2) * (R + k * 26) * Math.cos(a + k * 1.05);
          var z = Math.sin(t2) * Math.sin(a + k * 1.05);
          var s = 1 + z * 0.12;
          i ? ctx.lineTo(cx + x * s, cy + y * s) : ctx.moveTo(cx + x * s, cy + y * s);
        }
        ctx.strokeStyle = "rgba(255,42,26," + (0.75 - k * 0.18) + ")"; ctx.lineWidth = 1.6; ctx.stroke();
      }
    })();
  }
})();
