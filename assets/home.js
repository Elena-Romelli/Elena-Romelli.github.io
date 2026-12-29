// Home: the horizon line turns into a drawing for each project.
(function () {
  var D = [
    "M200 360 H398 L412 140 H588 L602 360 H398 L412 140 H456 V178 V120 C456 44 544 44 544 120 V178 V140 H588 L602 360 H800",
    "M200 360 H316 L352 300 H350 C339 300 330 291 330 280 V170 C330 159 339 150 350 150 H470 V90 C470 79 479 70 490 70 H680 C691 70 700 79 700 90 V200 C700 211 691 220 680 220 H670 L692 256 L648 220 H560 V170 C560 159 551 150 540 150 H470 H540 C551 150 560 159 560 170 V280 C560 291 551 300 540 300 H374 L344 360 H800",
    "M200 360 H426 L412 150 H398 V126 H474 C474 98 526 98 526 126 H474 H602 V150 H398 H588 L574 360 H500 C500 306 500 290 500 276 C464 272 452 246 456 216 C488 218 504 242 500 276 C504 250 520 238 546 236 C546 262 530 280 500 282 V360 H426 H800",
    "M200 360 H442 C429 360 418 349 418 336 V222 H434 L445 188 L458 244 L467 222 H497.3 C501.7 231.9 515.3 244.9 524.0 251.1 C532.1 245.6 541.4 238.1 546.9 229.4 C541.4 238.1 532.1 245.6 524.0 251.1 C515.3 244.9 501.7 231.9 497.3 222.0 C489.9 207.1 495.5 191.0 509.1 191.0 C516.6 191.0 521.5 196.0 524.0 200.9 C526.5 196.0 531.4 191.0 538.9 191.0 C552.5 191.0 558.7 207.1 552.5 218.3 C550.7 221.4 551.9 222.0 555.0 222.0 H582 V112 C582 99 571 88 558 88 H442 C429 88 418 99 418 112 V336 C418 349 429 360 442 360 H558 C571 360 582 349 582 336 V222 V336 C582 349 571 360 558 360 H800",
    "M200 360 C246 360 268 346 292 312 L372 200 C384 184 396 184 408 200 L440 246 C448 257 458 257 465 246 L548 112 C560 93 574 93 586 112 L640 200 C648 212 657 212 665 201 L678 184 C687 172 697 172 705 185 L752 292 C770 336 780 360 800 360"
  ];
  var root = document.getElementById('home');
  var line = root && root.querySelector('[data-line]');
  if (!line) return;
  var links = [].slice.call(root.querySelectorAll('a[data-i]'));
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var on = 4, used = false, raf = null, t0 = 0, amp = 0, px = 0, from, to, cur, timer;

  function sample(d) {
    var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', d);
    var n = 1100, len = p.getTotalLength(), a = [];
    for (var i = 0; i <= n; i++) { var q = p.getPointAtLength(len * i / n); a.push([q.x, q.y]); }
    return a;
  }
  var pts = D.map(sample);
  cur = pts[on].map(function (p) { return p.slice(); }); to = pts[on];

  function paint() {
    var t = performance.now(), s = 'M-3000 360';
    for (var i = 0; i < cur.length; i++) {
      var p = cur[i], w = amp ? amp * Math.exp(-Math.pow((p[0] - px) / 70, 2)) * Math.sin(t / 28 + p[0] / 9) : 0;
      s += 'L' + p[0].toFixed(1) + ' ' + (p[1] + w).toFixed(1);
    }
    line.setAttribute('d', s + 'L4000 360');
  }
  function tick() {
    var t = performance.now() - t0, busy = false;
    for (var i = 0; i < to.length; i++) {
      var k = Math.max(0, Math.min(1, (t - i * 0.24) / 620));
      var e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      if (k < 1) busy = true;
      cur[i] = [from[i][0] + (to[i][0] - from[i][0]) * e, from[i][1] + (to[i][1] - from[i][1]) * e];
    }
    amp *= 0.94; if (amp > 0.15) busy = true; else amp = 0;
    paint(); raf = busy ? requestAnimationFrame(tick) : null;
  }
  function mark(i) {
    links.forEach(function (a, j) {
      a.querySelector('.nmt').style.fontWeight = j === i ? 400 : 300;
      a.querySelector('.nms').style.opacity = j === i ? 1 : 0;
      var c = a.querySelector('.ciao'); if (c) c.style.opacity = j === i ? 1 : 0;
    });
  }
  function morph(i) {
    if (i === on) return;
    on = i; mark(i);
    if (still) { cur = pts[i].map(function (p) { return p.slice(); }); to = pts[i]; paint(); return; }
    from = cur.map(function (p) { return p.slice(); }); to = pts[i]; t0 = performance.now();
    if (!raf) raf = requestAnimationFrame(tick);
  }
  links.forEach(function (a) {
    var i = Number(a.getAttribute('data-i'));
    function go() { used = true; clearInterval(timer); morph(i); }
    a.addEventListener('mouseenter', go);
    a.addEventListener('focus', go);
  });
  root.addEventListener('pointermove', function (e) {
    if (still) return;
    var m = line.getScreenCTM(); if (!m) return;
    var x = (e.clientX - m.e) / m.a, y = (e.clientY - m.f) / m.d;
    if (cur.some(function (p) { return Math.hypot(p[0] - x, p[1] - y) < 14; })) {
      px = x; amp = 9;
      if (!raf) { from = to; t0 = performance.now() - 5000; raf = requestAnimationFrame(tick); }
    }
  });
  paint();
  if (!still) timer = setInterval(function () { if (used) { clearInterval(timer); return; } morph((on + 1) % 5); }, 2600);
})();
