// 3D hero background with Three.js.
// A slow wireframe shape and a field of points, reacting gently to the mouse.
// If Three.js does not load, or the visitor prefers reduced motion,
// the CSS gradient behind it still looks fine on its own.

(function () {
  var canvas = document.getElementById("heroCanvas");
  if (!canvas || typeof THREE === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var hero = canvas.parentElement;
  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
  } catch (e) {
    return; // no WebGL, keep the gradient
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(58, 1, 0.1, 100);
  camera.position.z = 9;

  // Main shape, kept to the right and faint so text stays easy to read
  var shape = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.5, 1),
    new THREE.MeshBasicMaterial({ color: 0xff7a1a, wireframe: true, transparent: true, opacity: 0.15 })
  );
  shape.position.set(3.1, 1.6, -3.5); // tucked behind the portrait, faint
  scene.add(shape);

  var inner = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.45, 0),
    new THREE.MeshBasicMaterial({ color: 0xffb37a, wireframe: true, transparent: true, opacity: 0.18 })
  );
  inner.position.copy(shape.position);
  scene.add(inner);

  var ring = new THREE.Mesh(
    new THREE.TorusGeometry(3.3, 0.012, 8, 120),
    new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.28 })
  );
  ring.position.copy(shape.position);
  ring.rotation.x = 1.15;
  scene.add(ring);

  // Points spread through the hero. Fewer on phones to keep it fast.
  var count = window.innerWidth < 640 ? 320 : 750;
  var positions = new Float32Array(count * 3);
  for (var i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 20;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 11;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 7 - 2;
  }
  var pointsGeo = new THREE.BufferGeometry();
  pointsGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  var points = new THREE.Points(pointsGeo, new THREE.PointsMaterial({
    color: 0xd8c2ff, size: 0.05, transparent: true, opacity: 0.75
  }));
  scene.add(points);

  function resize() {
    var w = hero.clientWidth, h = hero.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // On narrow screens the shape moves up and back, away from the text
    var small = w < 700;
    shape.position.set(small ? 1.4 : 3.1, small ? 3.4 : 1.6, small ? -7.5 : -3.5);
    inner.position.copy(shape.position);
    ring.position.copy(shape.position);
    var scale = small ? 0.45 : 0.72;
    shape.scale.setScalar(scale);
    inner.scale.setScalar(scale);
    ring.scale.setScalar(scale);
  }
  var baseY = shape.position.y;
  resize();
  baseY = shape.position.y;
  window.addEventListener("resize", function () { resize(); baseY = shape.position.y; });

  // Mouse parallax, eased so it never feels jumpy
  var targetX = 0, targetY = 0;
  window.addEventListener("pointermove", function (e) {
    targetX = (e.clientX / window.innerWidth - 0.5) * 0.7;
    targetY = (e.clientY / window.innerHeight - 0.5) * 0.5;
  }, { passive: true });

  var visible = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
    }).observe(hero);
  }

  var clock = new THREE.Clock();
  function tick() {
    requestAnimationFrame(tick);
    if (!visible) return; // do not burn battery below the fold
    var t = clock.getElapsedTime();
    shape.rotation.y = t * 0.14;
    shape.rotation.x = t * 0.07;
    inner.rotation.y = -t * 0.22;
    inner.rotation.z = t * 0.1;
    ring.rotation.z = t * 0.12;
    shape.position.y = baseY + Math.sin(t * 0.8) * 0.16;
    inner.position.y = shape.position.y;
    ring.position.y = shape.position.y;
    points.rotation.y = t * 0.018;
    camera.position.x += (targetX - camera.position.x) * 0.04;
    camera.position.y += (-targetY - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }
  tick();
})();
