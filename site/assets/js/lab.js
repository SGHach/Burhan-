/* Burhan Lab — four small interactive experiences */
(function () {
  'use strict';
  var B = window.__B || { s: {} }, L = (B.s && B.s.lab) || {};
  var $ = function (q) { return document.querySelector(q); };
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  function fit(cv) { var w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); } var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); return { c: c, w: w, h: h }; }
  function rng(seed) { var s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var cssv = function (n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); };
  var sup = function (n) { return '10<sup>' + (Math.round(n * 10) / 10).toString().replace('-', '−') + '</sup>'; };
  function paintRange(r) { var p = (r.value - r.min) / (r.max - r.min) * 100; r.style.setProperty('--p', p + '%'); }

  /* ───────── 1. Powers of ten ───────── */
  (function () {
    var cv = $('#scaleCanvas'); if (!cv || !L.scale) return;
    var objs = L.scale, range = $('#scaleRange'), expEl = $('#scaleExp'), nameEl = $('#scaleName'), descEl = $('#scaleDesc'), playB = $('#scalePlay'), homeB = $('#scaleHuman');
    var playing = false, raf, s = 0, bg = [], R = rng(7);
    for (var i = 0; i < 70; i++) bg.push([R(), R(), R() * 1.2 + .3, R()]);
    function draw() {
      var f = fit(cv), c = f.c, w = f.w, h = f.h, cx = w / 2, cy = h / 2; c.clearRect(0, 0, w, h);
      var dawn = document.documentElement.dataset.theme === 'dawn';
      bg.forEach(function (b) { c.fillStyle = dawn ? 'rgba(40,40,100,.25)' : 'rgba(255,255,255,' + (.2 + b[3] * .5) + ')'; c.beginPath(); c.arc(b[0] * w, b[1] * h, b[2], 0, 6.283); c.fill(); });
      var near = 0, bd = 1e9; objs.forEach(function (o, i) { var d = Math.abs(o.e - s); if (d < bd) { bd = d; near = i; } });
      var gold = cssv('--gold') || '#e6c77a', vio = cssv('--violet') || '#9a9bfa', txt = cssv('--muted') || '#aab';
      objs.forEach(function (o, i) {
        var r = 58 * Math.pow(10, (o.e - s) * .24); if (r < 1.5 || r > w * 2.5) return;
        var a = Math.max(.12, 1 - Math.abs(o.e - s) / 7);
        c.beginPath(); c.arc(cx, cy, r, 0, 6.283); c.lineWidth = i === near ? 2.2 : 1; c.strokeStyle = i === near ? gold : vio; c.globalAlpha = i === near ? 1 : a * .8; c.stroke();
        if (i === near) { c.globalAlpha = .12; c.fillStyle = gold; c.fill(); }
        c.globalAlpha = Math.min(1, a * 1.3); if (r > 9 && cy - r > 14) { c.fillStyle = i === near ? gold : txt; c.font = '600 11px Inter, Cairo, sans-serif'; c.textAlign = 'center'; c.fillText(o.n, cx, cy - r - 5); }
        c.globalAlpha = 1;
      });
      var g = c.createRadialGradient(cx, cy, 0, cx, cy, 14); g.addColorStop(0, gold); g.addColorStop(1, 'rgba(230,199,122,0)'); c.fillStyle = g; c.fillRect(cx - 14, cy - 14, 28, 28);
      var o = objs[near]; expEl.innerHTML = sup(s) + ' <small>m</small>'; nameEl.textContent = o.n; descEl.textContent = o.d;
    }
    function set(v) { s = Math.max(-15, Math.min(27, v)); range.value = s; paintRange(range); draw(); }
    range.addEventListener('input', function () { s = +range.value; paintRange(range); draw(); if (playing) toggle(false); });
    function tick() { if (!playing) return; s += .045; if (s >= 27) { s = 27; toggle(false); } range.value = s; paintRange(range); draw(); raf = requestAnimationFrame(tick); }
    function toggle(on) { playing = on; playB.querySelector('span').textContent = on ? L.scaleLabels.pause : L.scaleLabels.play; playB.dataset.on = on ? '1' : '0'; if (on) { if (s >= 26.9) s = -15; raf = requestAnimationFrame(tick); } else cancelAnimationFrame(raf); }
    playB.addEventListener('click', function () { toggle(!playing); });
    homeB.addEventListener('click', function () { toggle(false); set(0.2); });
    window.addEventListener('resize', draw); new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    set(0.2);
  })();

  /* ───────── 2. Fine-tuning dials ───────── */
  (function () {
    var cv = $('#uniCanvas'); if (!cv || !L.dials) return;
    var D = L.dials, verdict = $('#verdict');
    var els = { strong: $('#r-strong'), em: $('#r-em'), de: $('#r-de'), ex: $('#r-ex') };
    var vals = { strong: $('#v-strong'), em: $('#v-em'), de: $('#v-de'), ex: $('#v-ex') };
    // life-permitting windows, as fractions of each slider's travel (see sources in the note below the widget)
    function win(id, a, b) { var el = $('#win-' + id); el.style.insetInlineStart = a * 100 + '%'; el.style.width = (b - a) * 100 + '%'; }
    win('strong', .475, .525); win('em', .4, .6); win('de', 0, 4 / 6); win('ex', .375, .625);
    function state() {
      var st = +els.strong.value, em = +els.em.value, de = +els.de.value, u = +els.ex.value;
      var mag = Math.pow(10, -20 + 12 * Math.abs(u)), dev = u === 0 ? 0 : Math.sign(u) * mag;
      return { st: st, em: em, de: de, u: u, dev: dev };
    }
    function judge(S) {
      var bad = [];
      if (Math.abs(S.st) > .5) bad.push('strong');
      if (Math.abs(S.em) > 4) bad.push('em');
      if (S.de > 2) bad.push('de');
      if (Math.abs(S.u) > .25) bad.push(S.u > 0 ? 'exFast' : 'exSlow');
      return bad;
    }
    var fmt = function (n, d) { return (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toFixed(d); };
    function expStr(S) { if (Math.abs(S.u) < .005) return '≈ 0'; var e = Math.floor(Math.log10(Math.abs(S.dev))); var m = Math.abs(S.dev) / Math.pow(10, e); return (S.dev < 0 ? '−' : '+') + m.toFixed(1) + '×10<sup>' + String(e).replace('-', '−') + '</sup>'; }
    function draw(S, bad) {
      var f = fit(cv), c = f.c, w = f.w, h = f.h, cx = w / 2, cy = h / 2, r = rng(11); c.fillStyle = '#02040c'; c.fillRect(0, 0, w, h);
      var kinds = bad.join(',');
      if (!bad.length || /^(strong|em|strong,em)$/.test(kinds)) {
        var warm = !bad.length; // spiral galaxy
        for (var i = 0; i < 1500; i++) {
          var arm = i % 3, t = r() * 5.2 + .15, ang = t * 2.1 + arm * 2.094 + (r() - .5) * .45, rad = Math.pow(t, 1.18) * Math.min(w, h) * .17;
          var x = cx + Math.cos(ang) * rad * 1.35 + (r() - .5) * 9, y = cy + Math.sin(ang) * rad * .78 + (r() - .5) * 9, a = .25 + r() * .7;
          c.fillStyle = warm ? (t < 1.1 ? 'rgba(255,225,160,' + a + ')' : (r() < .3 ? 'rgba(150,190,255,' + a + ')' : 'rgba(255,255,255,' + a * .85 + ')')) : 'rgba(130,135,150,' + a * .45 + ')';
          c.fillRect(x, y, r() < .1 ? 2 : 1.2, r() < .1 ? 2 : 1.2);
        }
        var g = c.createRadialGradient(cx, cy, 0, cx, cy, 50); g.addColorStop(0, warm ? 'rgba(255,230,170,.9)' : 'rgba(120,125,140,.35)'); g.addColorStop(1, 'rgba(255,230,170,0)'); c.fillStyle = g; c.fillRect(cx - 55, cy - 55, 110, 110);
        if (warm) { c.beginPath(); c.arc(cx + w * .2, cy - h * .07, 3.2, 0, 6.283); c.fillStyle = '#6fb6ff'; c.shadowColor = '#6fb6ff'; c.shadowBlur = 14; c.fill(); c.shadowBlur = 0; }
      } else if (kinds.indexOf('de') > -1) { // runaway expansion: points flung apart, no structure
        for (var j = 0; j < 260; j++) { var an = r() * 6.283, d = 10 + r() * Math.max(w, h) * .6, l = 6 + r() * 26; c.strokeStyle = 'rgba(180,190,255,' + (.15 + r() * .35) + ')'; c.lineWidth = 1; c.beginPath(); c.moveTo(cx + Math.cos(an) * d, cy + Math.sin(an) * d); c.lineTo(cx + Math.cos(an) * (d + l), cy + Math.sin(an) * (d + l)); c.stroke(); }
      } else if (kinds.indexOf('exFast') > -1) { // too fast: thin, cold, empty
        for (var k = 0; k < 40; k++) { c.fillStyle = 'rgba(160,170,200,' + (.1 + r() * .25) + ')'; c.fillRect(r() * w, r() * h, 1.2, 1.2); }
      } else { // exSlow: collapse to a point
        for (var m = 0; m < 220; m++) { var a2 = r() * 6.283, d2 = 6 + r() * 70 * r(); c.strokeStyle = 'rgba(255,170,120,' + (.15 + r() * .5) + ')'; c.beginPath(); c.moveTo(cx + Math.cos(a2) * d2, cy + Math.sin(a2) * d2); c.lineTo(cx + Math.cos(a2) * d2 * .7, cy + Math.sin(a2) * d2 * .7); c.stroke(); }
        var g2 = c.createRadialGradient(cx, cy, 0, cx, cy, 30); g2.addColorStop(0, 'rgba(255,240,210,1)'); g2.addColorStop(1, 'rgba(255,160,100,0)'); c.fillStyle = g2; c.fillRect(cx - 32, cy - 32, 64, 64);
      }
    }
    function update() {
      var S = state(), bad = judge(S);
      vals.strong.textContent = fmt(S.st, 1) + '%'; vals.em.textContent = fmt(S.em, 1) + '%';
      vals.de.innerHTML = S.de < -1.995 ? '×0.01' : S.de > 3.995 ? '×10,000' : '×' + (Math.pow(10, S.de) < 10 ? Math.pow(10, S.de).toFixed(2).replace(/\.?0+$/, '') : Math.round(Math.pow(10, S.de)).toLocaleString());
      vals.ex.innerHTML = expStr(S);
      Object.keys(els).forEach(function (k) { paintRange(els[k]); });
      verdict.className = 'verdict ' + (bad.length ? 'bad' : 'ok');
      if (!bad.length) verdict.innerHTML = '<strong>' + D.okT + '</strong>' + D.okD;
      else { var b = D.bad[bad[0]]; verdict.innerHTML = '<strong>' + b.t + '</strong>' + b.d + (bad.length > 1 ? ' <em>' + D.multi.replace('{n}', bad.length) + '</em>' : ''); }
      draw(S, bad);
    }
    Object.keys(els).forEach(function (k) { els[k].addEventListener('input', update); });
    $('#dReset').addEventListener('click', function () { els.strong.value = 0; els.em.value = 0; els.de.value = 0; els.ex.value = 0; update(); });
    $('#dRandom').addEventListener('click', function () { Object.keys(els).forEach(function (k) { var e = els[k]; e.value = (+e.min + Math.random() * (e.max - e.min)).toFixed(2); }); update(); });
    window.addEventListener('resize', update); update();
  })();

  /* ───────── 3. The regress ───────── */
  (function () {
    var host = $('#chain'); if (!host || !L.chain) return;
    var C = L.chain, i = 0, btn = $('#chainBtn'), msg = $('#chainMsg'), rst = $('#chainReset'), rev = $('#chainReveal'), attrs = $('#chainAttrs');
    function render() {
      host.innerHTML = '';
      for (var k = 0; k <= i; k++) {
        if (k > 0) { var ar = document.createElement('div'); ar.className = 'link-arrow'; host.insertBefore(ar, host.firstChild); }
        var d = document.createElement('div'); d.className = 'link-box' + (k === 0 ? ' top' : '') + (k === i && i === C.items.length - 1 ? ' first' : ''); d.textContent = C.items[k]; host.insertBefore(d, host.firstChild);
      }
      var end = i >= C.items.length - 1;
      btn.hidden = end; rev.hidden = !end; msg.innerHTML = end ? C.end : (i === 0 ? C.start : C.keep.replace('{n}', i));
    }
    btn.addEventListener('click', function () { if (i < C.items.length - 1) { i++; render(); } });
    rst.addEventListener('click', function () { i = 0; attrs.hidden = true; render(); });
    rev.addEventListener('click', function () { attrs.hidden = false; attrs.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); rev.hidden = true; });
    render();
  })();

  /* ───────── 4. One minute of silence ───────── */
  (function () {
    var btn = $('#silenceBtn'); if (!btn || !L.silence) return;
    var S = L.silence, circle = $('#breathC'), tEl = $('#breathT'), msg = $('#silenceMsg'), timer, left = 60, running = false, out = $('#silenceEnd');
    function show(step) { msg.innerHTML = '<strong>' + step.h + '</strong>' + step.p; }
    function stop(done) { clearInterval(timer); running = false; circle.style.transform = 'scale(1)'; tEl.textContent = '•'; btn.querySelector('span').textContent = S.begin; if (done) { show(S.end); out.hidden = false; } }
    function start() {
      running = true; left = 60; out.hidden = true; btn.querySelector('span').textContent = S.stop; show(S.steps[0]); var n = 0; circle.style.transform = 'scale(1.35)';
      timer = setInterval(function () {
        n++; left = 60 - Math.floor(n / 4); tEl.textContent = left;
        if (n % 32 === 0) circle.style.transform = "scale(1.35)"; else if (n % 32 === 16) circle.style.transform = "scale(.8)";
        var idx = 0; S.steps.forEach(function (st, k) { if (60 - left >= st.at) idx = k; }); if (n % 4 === 0) show(S.steps[idx]);
        if (left <= 0) stop(true);
      }, 250);
    }
    btn.addEventListener('click', function () { running ? stop(false) : start(); });
  })();
})();
