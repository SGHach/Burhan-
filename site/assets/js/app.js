/* Burhan — app behaviour (vanilla JS, no dependencies) */
(function () {
  'use strict';
  var B = window.__B || { s: {}, lang: 'en', dir: 'ltr', page: '' };
  var S = B.s || {};
  var $ = function (q, el) { return (el || document).querySelector(q); };
  var $$ = function (q, el) { return Array.prototype.slice.call((el || document).querySelectorAll(q)); };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('burhan.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('burhan.' + k, JSON.stringify(v)); } catch (e) {} }
  };
  var toastEl = $('#toast'), toastT;
  function toast(msg) { if (!toastEl) return; toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 2200); }
  window.burhanToast = toast;
  function legacyCopy(text) {
    return new Promise(function (res, rej) { var t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy') ? res() : rej(); } catch (e) { rej(e); } document.body.removeChild(t); });
  }
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) { try { return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); }); } catch (e) {} }
    return legacyCopy(text);
  }

  /* theme */
  var root = document.documentElement;
  function setTheme(t) { root.dataset.theme = t; store.set('theme', t); var m = $('meta[name="theme-color"]'); if (m) m.content = t === 'dawn' ? '#fbf6ea' : '#070b1a'; }
  var tb = $('#themeBtn'); if (tb) tb.addEventListener('click', function () { setTheme(root.dataset.theme === 'dawn' ? 'night' : 'dawn'); });
  (function () { var m = $('meta[name="theme-color"]'); if (m && root.dataset.theme === 'dawn') m.content = '#fbf6ea'; })();

  /* menu */
  var menu = $('#menu'), mb = $('#menuBtn');
  function toggleMenu(open) {
    if (!menu) return; var o = open == null ? menu.hidden : open; menu.hidden = !o; mb.setAttribute('aria-expanded', String(o)); document.body.style.overflow = o ? 'hidden' : '';
    mb.innerHTML = o ? '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>' : '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  }
  if (mb) { mb.addEventListener('click', function () { toggleMenu(); }); document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { toggleMenu(false); var d = $('#langDd'); if (d) d.open = false; } }); if (menu) menu.addEventListener('click', function (e) { if (e.target.closest('a')) toggleMenu(false); }); }
  var dd = $('#langDd'); if (dd) { document.addEventListener('click', function (e) { if (!dd.contains(e.target)) dd.open = false; }); $$('[data-setlang]', dd).forEach(function (a) { a.addEventListener('click', function () { store.set('lang', a.dataset.setlang); try { localStorage.setItem('burhan.lang', a.dataset.setlang); } catch (e) {} }); }); }

  /* topbar shadow */
  var tbar = $('#topbar'); window.addEventListener('scroll', function () { tbar.style.boxShadow = window.scrollY > 8 ? '0 10px 30px -18px rgba(0,0,0,.7)' : 'none'; }, { passive: true });

  /* reveal on scroll */
  var rv = $$('.reveal');
  if ('IntersectionObserver' in window && rv.length) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    rv.forEach(function (n) { io.observe(n); });
  } else rv.forEach(function (n) { n.classList.add('in'); });

  /* spotlight cards */
  $$('.pcard, .acard').forEach(function (c) { c.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px'); }); });

  /* copy / share */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.js-copy'); if (b) { copy(b.dataset.copy).then(function () { toast(S.copied || 'Copied'); }, function () { toast(S.copyFail || 'Select the text and copy it'); }); return; }
    var s = e.target.closest('.js-share'); if (s) {
      var data = { title: s.dataset.title || document.title, url: location.href.split('#')[0] };
      var fallback = function () { copy(data.url).then(function () { toast(S.linkCopied || 'Link copied'); }, function () {}); };
      if (navigator.share) navigator.share(data).catch(fallback); else fallback();
      return;
    }
    var l = e.target.closest('.js-copylink'); if (l) { var u = location.href.split('#')[0] + '#' + l.dataset.id; copy(u).then(function () { toast(S.linkCopied || 'Link copied'); }); }
  });

  /* reading progress */
  var rb = $('#readbar span'); if (rb) { var art = $('.article'); var upd = function () { var r = art.getBoundingClientRect(); var p = Math.min(1, Math.max(0, (-r.top) / (r.height - window.innerHeight * .6))); rb.style.width = (p * 100) + '%'; }; window.addEventListener('scroll', upd, { passive: true }); upd(); }

  /* journey progress */
  function journey() {
    var chapters = $$('.chapter'); if (!chapters.length) return;
    var done = store.get('journey', []); var total = chapters.length;
    var circ = 2 * Math.PI * 19;
    function paint() {
      chapters.forEach(function (c) { var d = done.indexOf(c.dataset.id) > -1; c.classList.toggle('done', d); var b = $('.mark-done', c); b.firstElementChild.textContent = d ? b.dataset.on : b.dataset.off; b.classList.toggle('btn-gold', d); b.classList.toggle('btn-ghost', !d); });
      var n = done.filter(function (id) { return $('#' + id); }).length; $('#jprogTxt').textContent = n + ' / ' + total;
      var fg = $('#ringFg'); fg.style.strokeDasharray = circ; fg.style.strokeDashoffset = circ * (1 - n / total);
    }
    $$('.mark-done').forEach(function (b) { b.addEventListener('click', function () {
      var id = b.dataset.id, i = done.indexOf(id);
      if (i > -1) done.splice(i, 1); else { done.push(id); var nx = $('#' + id).nextElementSibling; if (nx) setTimeout(function () { nx.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 450); }
      store.set('journey', done); paint();
    }); });
    var rb2 = $('#jreset'), rt, rlabel = rb2.textContent;
    rb2.addEventListener('click', function () {
      if (rb2.dataset.armed === '1') { clearTimeout(rt); rb2.dataset.armed = ''; rb2.textContent = rlabel; done = []; store.set('journey', done); paint(); return; }
      rb2.dataset.armed = '1'; rb2.textContent = S.confirmReset || 'Tap again to reset'; rt = setTimeout(function () { rb2.dataset.armed = ''; rb2.textContent = rlabel; }, 3000);
    });
    paint();
  }
  journey();

  /* doubts: search + filter + deep link */
  function doubts() {
    var list = $('#qalist'); if (!list) return;
    var items = $$('.qa', list), input = $('#qsearch'), chips = $$('.chip'), none = $('#noresults'), tag = 'all';
    var norm = function (s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ًͯ-ٰٟ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي'); };
    var texts = items.map(function (n) { return norm(n.textContent); });
    function apply() {
      var q = norm(input.value.trim()), shown = 0;
      items.forEach(function (n, i) { var okT = tag === 'all' || (n.dataset.tags || '').split(' ').indexOf(tag) > -1; var okQ = !q || texts[i].indexOf(q) > -1; var ok = okT && okQ; n.classList.toggle('hide', !ok); if (ok) shown++; });
      none.hidden = shown > 0;
    }
    input.addEventListener('input', apply);
    chips.forEach(function (c) { c.addEventListener('click', function () { tag = c.dataset.tag; chips.forEach(function (x) { x.classList.toggle('on', x === c); }); apply(); }); });
    function openHash() { var id = decodeURIComponent(location.hash.slice(1)); if (!id) return; var d = document.getElementById(id); if (d && d.tagName === 'DETAILS') { d.classList.remove('hide'); d.open = true; setTimeout(function () { d.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 150); } }
    window.addEventListener('hashchange', openHash); openHash();
    items.forEach(function (n) { n.addEventListener('toggle', function () { if (n.open) { items.forEach(function (o) { if (o !== n && o.open && !location.hash) {} }); } }); });
  }
  doubts();

  /* daily reflection */
  function reflection() {
    var dataEl = $('#refl-data'), box = $('#refl'); if (!dataEl || !box) return;
    var items = JSON.parse(dataEl.textContent), i = Math.floor(Date.now() / 864e5) % items.length;
    function show(n) {
      var v = items[n]; var ar = $('.ayah-ar', box), tr = $('.ayah-tr', box), ref = $('.ayah-ref', box), cp = $('.js-copy', box), ln = box.querySelector('a.icon-btn'), th = $('.refl-thought', box);
      box.classList.remove('swap'); void box.offsetWidth; box.classList.add('swap');
      ar.innerHTML = v.ar; if (tr) tr.textContent = v.tr; ref.textContent = v.ref; th.textContent = v.thought; ln.href = v.url; cp.dataset.copy = v.ar + '\n' + (v.tr ? v.tr + '\n' : '') + v.ref;
    }
    show(i);
    var nb = $('#reflNext'); if (nb) nb.addEventListener('click', function () { i = (i + 1) % items.length; show(i); });
  }
  reflection();

  /* PWA: service worker + install */
  var isNative = !!(window.Capacitor || /Electron/i.test(navigator.userAgent));
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !isNative) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('../sw.js').catch(function () {}); });
  }
  var deferred, ib = $('#installBtn');
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; if (ib && !standalone && !isNative) ib.hidden = false; var ab = $('#installNow'); if (ab) ab.hidden = false; });
  function doInstall() { if (!deferred) return; deferred.prompt(); deferred.userChoice.then(function () { deferred = null; if (ib) ib.hidden = true; var ab = $('#installNow'); if (ab) ab.hidden = true; }); }
  if (ib) ib.addEventListener('click', doInstall);
  document.addEventListener('click', function (e) { if (e.target.closest('#installNow')) doInstall(); });
  window.addEventListener('appinstalled', function () { toast(S.installed || 'Installed'); });
  if (!ib || standalone) { /* nothing */ }
  /* highlight the platform the visitor is on (app page) */
  (function () {
    var ua = navigator.userAgent, p = /Android/i.test(ua) ? 'android' : /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'ios' : /Win/i.test(ua) ? 'windows' : /Mac/i.test(ua) ? 'mac' : /Linux/i.test(ua) ? 'linux' : '';
    $$('.card2').forEach(function (c) { if (c.querySelector('h3') && c.dataset.plat === undefined) {} });
    var tag = $('#platTag'); if (tag && p) tag.dataset.p = p;
    $$('[data-plat]').forEach(function (c) { if (c.dataset.plat === p) c.style.borderColor = 'var(--gold)'; });
  })();
})();
