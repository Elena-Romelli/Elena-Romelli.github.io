// Personal touches: Verona clock, hobby drawings in About.
(function () {
  var t = document.querySelector('[data-time]'), st = document.querySelector('[data-status]');
  function tick() {
    if (!t) return;
    var f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', hour: '2-digit', minute: '2-digit', weekday: 'short', hour12: false });
    var p = {}; f.formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var h = Number(p.hour) % 24, we = p.weekday === 'Sat' || p.weekday === 'Sun', s = 'probably asleep';
    if (we && h >= 9 && h < 19) s = 'probably on a trail';
    else if (h >= 7 && h < 9) s = 'probably having coffee';
    else if (h >= 9 && h < 13) s = 'probably in a critique';
    else if (h >= 13 && h < 14) s = 'probably at lunch';
    else if (h >= 14 && h < 18) s = 'probably pushing pixels';
    else if (h >= 18 && h < 20) s = 'probably at volleyball';
    else if (h >= 20) s = 'probably reading';
    t.textContent = p.hour + ':' + p.minute; if (st) st.textContent = s;
  }
  tick(); setInterval(tick, 20000);

  var line = document.querySelector('[data-hline]'), words = [].slice.call(document.querySelectorAll('[data-hob]'));
  if (!line || !words.length) return;
  var D = ["M200 360 C246 360 268 346 292 312 L372 200 C384 184 396 184 408 200 L440 246 C448 257 458 257 465 246 L548 112 C560 93 574 93 586 112 L640 200 C648 212 657 212 665 201 L678 184 C687 172 697 172 705 185 L752 292 C770 336 780 360 800 360", "M200 360 H500 A88 88 0 0 1 500 184 A88 88 0 0 1 500 360 C470 320 470 290 500 272 C530 254 530 224 500 184 C530 224 530 254 500 272 C470 254 440 252 414 260 C440 252 470 254 500 272 C530 290 560 292 586 284 C560 292 530 290 500 272 C470 290 470 320 500 360 H800", "M200 360 H452 C424 330 408 296 412 262 C416 226 446 206 462 188 C470 178 466 168 456 162 V150 H544 V162 C534 168 530 178 538 188 C554 206 584 226 588 262 C592 296 576 330 548 360 H800", "M200 360 H392 V200 H430 V360 V210 H462 V360 V180 H494 V360 V230 H520 V360 L556 214 L586 226 L552 360 L520 360 H800"];
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function sample(d) {
    var p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d);
    var n = 900, len = p.getTotalLength(), a = [];
    for (var i = 0; i <= n; i++) { var q = p.getPointAtLength(len * i / n); a.push([q.x, q.y]); }
    return a;
  }
  var pts = D.map(sample), on = 0, cur = pts[0].map(function (p) { return p.slice(); }), from, to, t0, raf = null;
  function paint() { var s = 'M-3000 360'; for (var i = 0; i < cur.length; i++) s += 'L' + cur[i][0].toFixed(1) + ' ' + cur[i][1].toFixed(1); line.setAttribute('d', s + 'L4000 360'); }
  function step() {
    var el = performance.now() - t0, busy = false;
    for (var i = 0; i < to.length; i++) {
      var k = Math.max(0, Math.min(1, (el - i * 0.28) / 620)), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      if (k < 1) busy = true;
      cur[i] = [from[i][0] + (to[i][0] - from[i][0]) * e, from[i][1] + (to[i][1] - from[i][1]) * e];
    }
    paint(); raf = busy ? requestAnimationFrame(step) : null;
  }
  function go(i) {
    if (i === on) return; on = i;
    words.forEach(function (w, j) { w.setAttribute('data-on', j === i ? '1' : '0'); });
    if (still) { cur = pts[i].map(function (p) { return p.slice(); }); paint(); return; }
    from = cur.map(function (p) { return p.slice(); }); to = pts[i]; t0 = performance.now();
    if (!raf) raf = requestAnimationFrame(step);
  }
  words.forEach(function (w) {
    var i = Number(w.getAttribute('data-hob'));
    ['mouseenter', 'focus', 'click'].forEach(function (ev) { w.addEventListener(ev, function () { go(i); }); });
  });
  paint();
})();
