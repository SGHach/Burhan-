/* Burhan — living night sky (canvas). Pauses when hidden, respects reduced motion. */
(function () {
  var c = document.getElementById('sky'); if (!c) return;
  var ctx = c.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 2), W = 0, H = 0, stars = [], shoot = null, t0 = performance.now();
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mx = 0, my = 0, tx = 0, ty = 0, scrollY = 0, running = true, nextShoot = t0 + 4000 + Math.random() * 5000;
  var cols = ['255,255,255', '200,214,255', '255,240,205', '230,199,122'];
  function init() {
    var n = Math.min(300, Math.floor((W * H) / 6200)); stars = [];
    for (var i = 0; i < n; i++) stars.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.25 + .25, z: Math.random() * .9 + .1, tw: Math.random() * 6.28, sp: Math.random() * .025 + .004, c: cols[(Math.random() * cols.length) | 0], big: Math.random() < .04 });
  }
  function resize() { W = window.innerWidth; H = window.innerHeight; c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); init(); draw(performance.now()); }
  function draw(now) {
    if (document.documentElement.dataset.theme === 'dawn') { ctx.clearRect(0, 0, W, H); return; }
    ctx.clearRect(0, 0, W, H);
    mx += (tx - mx) * .04; my += (ty - my) * .04;
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i]; s.tw += s.sp;
      var a = .35 + .65 * (.5 + .5 * Math.sin(s.tw));
      var x = s.x + mx * s.z * 18, y = ((s.y - scrollY * s.z * .12 + mx * 0) % H + H) % H + my * s.z * 12;
      ctx.beginPath(); ctx.fillStyle = 'rgba(' + s.c + ',' + a.toFixed(3) + ')'; ctx.arc(x, y, s.r * (0.6 + s.z * .6), 0, 6.283); ctx.fill();
      if (s.big) { var g = ctx.createRadialGradient(x, y, 0, x, y, 9 + s.r * 4); g.addColorStop(0, 'rgba(' + s.c + ',' + (a * .5).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + s.c + ',0)'); ctx.fillStyle = g; ctx.fillRect(x - 14, y - 14, 28, 28); }
    }
    if (!reduce && !shoot && now > nextShoot) { shoot = { x: Math.random() * W * .8 + W * .1, y: Math.random() * H * .35, vx: 7 + Math.random() * 5, vy: 3 + Math.random() * 3, life: 0 }; nextShoot = now + 7000 + Math.random() * 9000; }
    if (shoot) {
      var sh = shoot; sh.x += sh.vx; sh.y += sh.vy; sh.life++;
      var gr = ctx.createLinearGradient(sh.x, sh.y, sh.x - sh.vx * 9, sh.y - sh.vy * 9); gr.addColorStop(0, 'rgba(255,248,220,' + Math.max(0, 1 - sh.life / 55) + ')'); gr.addColorStop(1, 'rgba(255,248,220,0)');
      ctx.strokeStyle = gr; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(sh.x, sh.y); ctx.lineTo(sh.x - sh.vx * 9, sh.y - sh.vy * 9); ctx.stroke();
      if (sh.life > 55) shoot = null;
    }
  }
  function loop(now) { if (running) draw(now); if (!reduce) requestAnimationFrame(loop); }
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('scroll', function () { scrollY = window.scrollY; if (reduce) draw(performance.now()); }, { passive: true });
  window.addEventListener('pointermove', function (e) { tx = (e.clientX / W - .5) * 2; ty = (e.clientY / H - .5) * 2; }, { passive: true });
  if (window.DeviceOrientationEvent) window.addEventListener('deviceorientation', function (e) { if (e.gamma == null) return; tx = Math.max(-1, Math.min(1, e.gamma / 30)); ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30)); }, { passive: true });
  document.addEventListener('visibilitychange', function () { running = !document.hidden; });
  new MutationObserver(function () { draw(performance.now()); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  resize(); if (!reduce) requestAnimationFrame(loop);
})();
