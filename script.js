(function () {
  var root = document.documentElement;
  /* theme */
  var tb = document.getElementById('themeBtn');
  function paintTheme() { tb.textContent = root.getAttribute('data-theme') === 'light' ? 'Dark' : 'Light'; }
  paintTheme();
  tb.addEventListener('click', function () {
    var n = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', n); paintTheme();
    try { localStorage.setItem('yo-theme', n); } catch (e) { }
  });
  /* reveal */
  var rv = [].slice.call(document.querySelectorAll('.rv'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('in'); }); }
  /* nav highlight */
  var links = {};[].forEach.call(document.querySelectorAll('.nav a'), function (a) { links[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (es) { es.forEach(function (e) { var a = links[e.target.id]; if (a && e.isIntersecting) { Object.keys(links).forEach(function (k) { links[k].classList.remove('on'); }); a.classList.add('on'); } }); }, { rootMargin: '-40% 0px -55% 0px' });
    Object.keys(links).forEach(function (k) { var s = document.getElementById(k); if (s) so.observe(s); });
  }
  /* parallax */
  var px = document.getElementById('parallax'), reduce = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches, tick = false;
  function par() {
    tick = false; var b = px.parentNode.parentNode.getBoundingClientRect(), vh = window.innerHeight;
    if (b.bottom < 0 || b.top > vh) return; var p = (b.top + b.height / 2 - vh / 2) / vh; px.style.transform = 'translateY(' + (p * -6).toFixed(2) + '%)';
  }
  if (px && !reduce) { window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(par); } }, { passive: true }); par(); }
  /* tabs */
  var tabs = [].slice.call(document.querySelectorAll('.tab'));
  function showTab(name, focus) {
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-tab') === name; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus();
      var p = document.getElementById('p-' + t.getAttribute('data-tab')); p.hidden = !on; if (on) { p.classList.add('in');[].forEach.call(p.querySelectorAll('img[loading]'), function (i) { i.loading = 'eager'; }); }
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { showTab(t.getAttribute('data-tab')); });
    t.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); showTab(tabs[(i + d + tabs.length) % tabs.length].getAttribute('data-tab'), true); });
  });
  /* lightbox */
  var items = [].slice.call(document.querySelectorAll('[data-zoom]'));
  var lb = document.getElementById('lb'), img = document.getElementById('lbImg'), stage = document.getElementById('lbStage'), cap = document.getElementById('lbCap');
  var idx = 0, s = 1, x = 0, y = 0, opener = null, pts = {}, pinch = 0;
  function put() { img.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')'; }
  function reset() { s = 1; x = 0; y = 0; put(); }
  function zoomAt(f, cx, cy) {
    var r = stage.getBoundingClientRect(), px = cx - (r.left + r.width / 2), py = cy - (r.top + r.height / 2), n = Math.min(8, Math.max(1, s * f));
    if (n === 1) { x = 0; y = 0; } else { x = px - (px - x) * (n / s); y = py - (py - y) * (n / s); } s = n; put();
  }
  function center() { var r = stage.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
  function load(i) { idx = (i + items.length) % items.length; var b = items[idx], im = b.querySelector('img'); img.src = im.currentSrc || im.src; img.alt = im.alt; cap.textContent = b.getAttribute('data-cap') || ''; reset(); }
  function open(i, from) { opener = from || document.activeElement; lb.hidden = false; document.body.style.overflow = 'hidden'; load(i); document.getElementById('lbClose').focus(); }
  function close() { lb.hidden = true; document.body.style.overflow = ''; if (opener && opener.focus) opener.focus(); }
  items.forEach(function (b, i) { b.addEventListener('click', function () { open(i, b); }); });
  [].forEach.call(document.querySelectorAll('[data-open]'), function (b) {
    b.addEventListener('click', function () {
      var p = document.getElementById('p-' + b.getAttribute('data-open')).querySelector('[data-zoom]'); open(items.indexOf(p), b);
    });
  });
  document.getElementById('lbClose').addEventListener('click', close);
  lb.querySelector('.prev').addEventListener('click', function () { load(idx - 1); });
  lb.querySelector('.next').addEventListener('click', function () { load(idx + 1); });
  lb.querySelector('.lb-tools').addEventListener('click', function (e) {
    var z = e.target.getAttribute && e.target.getAttribute('data-z'); if (!z) return; var c = center();
    if (z === 'in') zoomAt(1.5, c[0], c[1]); else if (z === 'out') zoomAt(1 / 1.5, c[0], c[1]); else if (z === 'fit') reset();
  });
  stage.addEventListener('wheel', function (e) { e.preventDefault(); zoomAt(Math.exp(-e.deltaY * .0015), e.clientX, e.clientY); }, { passive: false });
  stage.addEventListener('dblclick', function (e) { if (s > 1) reset(); else zoomAt(2.6, e.clientX, e.clientY); });
  stage.addEventListener('pointerdown', function (e) {
    stage.setPointerCapture(e.pointerId); pts[e.pointerId] = { x: e.clientX, y: e.clientY }; stage.classList.add('drag');
    var k = Object.keys(pts); if (k.length === 2) { pinch = Math.hypot(pts[k[0]].x - pts[k[1]].x, pts[k[0]].y - pts[k[1]].y); }
  });
  stage.addEventListener('pointermove', function (e) {
    var p = pts[e.pointerId]; if (!p) return; var k = Object.keys(pts);
    if (k.length === 2) { pts[e.pointerId] = { x: e.clientX, y: e.clientY }; var d = Math.hypot(pts[k[0]].x - pts[k[1]].x, pts[k[0]].y - pts[k[1]].y); if (pinch) { zoomAt(d / pinch, (pts[k[0]].x + pts[k[1]].x) / 2, (pts[k[0]].y + pts[k[1]].y) / 2); } pinch = d; return; }
    if (s > 1) { x += e.clientX - p.x; y += e.clientY - p.y; put(); } pts[e.pointerId] = { x: e.clientX, y: e.clientY };
  });
  function up(e) { delete pts[e.pointerId]; pinch = 0; if (!Object.keys(pts).length) stage.classList.remove('drag'); }
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return; var c = center();
    if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') load(idx - 1); else if (e.key === 'ArrowRight') load(idx + 1);
    else if (e.key === '+' || e.key === '=') zoomAt(1.5, c[0], c[1]); else if (e.key === '-') zoomAt(1 / 1.5, c[0], c[1]); else if (e.key === '0') reset();
    else if (e.key === 'Tab') { var f = [].slice.call(lb.querySelectorAll('button')), i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
  });
  lb.addEventListener('click', function (e) { if (e.target === stage && s === 1) close(); });
})();
