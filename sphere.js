// Red particle sphere in the contact section, plain canvas.
(function () {
  var canvas = document.getElementById("sphere");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var points = [], N = 650;
  for (var i = 0; i < N; i++) {
    var y = 1 - (i / (N - 1)) * 2;
    var r = Math.sqrt(Math.max(0, 1 - y * y));
    var t = i * 2.399963; // golden angle, even spread
    points.push([Math.cos(t) * r, y, Math.sin(t) * r]);
  }
  var angle = 0.6, running = false, speed = 0.0045, wantSpeed = 0.0045, tilt = 0.42, wantTilt = 0.42;
  // The sphere follows the mouse: faster and leaning towards the pointer
  canvas.parentElement.addEventListener("pointermove", function (e) {
    var r = canvas.getBoundingClientRect();
    wantSpeed = 0.0045 + ((e.clientX - r.left) / r.width - 0.5) * 0.05;
    wantTilt = 0.42 + ((e.clientY - r.top) / r.height - 0.5) * 1.1;
  });
  canvas.parentElement.addEventListener("pointerleave", function () { wantSpeed = 0.0045; wantTilt = 0.42; });
  function draw() {
    var w = canvas.width, h = canvas.height, R = w * 0.38;
    ctx.clearRect(0, 0, w, h);
    var glow = ctx.createRadialGradient(w/2, h/2, 0, w/2, h/2, R * 1.35);
    glow.addColorStop(0, "rgba(241,22,7,.28)"); glow.addColorStop(1, "rgba(241,22,7,0)");
    ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
    var ca = Math.cos(angle), sa = Math.sin(angle);
    var ct = Math.cos(tilt), st = Math.sin(tilt);
    points.map(function (p) {
      var x = p[0] * ca + p[2] * sa, z = -p[0] * sa + p[2] * ca, y = p[1];
      var y2 = y * ct - z * st, z2 = y * st + z * ct;
      return [x, y2, z2];
    }).sort(function (a, b) { return a[2] - b[2]; }).forEach(function (p) {
      var s = (p[2] + 1) / 2;
      ctx.beginPath();
      ctx.arc(w/2 + p[0] * R, h/2 + p[1] * R, 0.7 + s * 1.9, 0, 6.2832);
      ctx.fillStyle = "rgba(" + Math.round(150 + s * 105) + "," + Math.round(18 + s * 50) + ",20," + (0.25 + s * 0.75) + ")";
      ctx.fill();
    });
  }
  function loop() { if (!running) return; speed += (wantSpeed - speed) * 0.05; tilt += (wantTilt - tilt) * 0.06; angle += speed; draw(); requestAnimationFrame(loop); }
  draw();
  if (!reduced && "IntersectionObserver" in window) {
    new IntersectionObserver(function (e) {
      var on = e[0].isIntersecting;
      if (on && !running) { running = true; loop(); }
      if (!on) running = false;
    }).observe(canvas);
  }
})();
