// Elena Romelli — shared behaviour for case studies and the life page.
{
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s), root = document.documentElement;

// toast
const toastEl = document.createElement('div');
toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite');
document.body.appendChild(toastEl);
let tt;
const toast = m => { toastEl.textContent = m; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), 3200); };

// opening: the hairline draws, the headline rises
requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add('opened')));

// doodles draw themselves when they come into view
const dio = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('seen'); dio.unobserve(en.target); } }), { threshold: .35 });
document.querySelectorAll('[data-doodle]').forEach(d => dio.observe(d));

// gentle reveal for sections and figures
const rio = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); rio.unobserve(en.target); } }), { threshold: .08, rootMargin: '0px 0px -6% 0px' });
document.querySelectorAll('.rv').forEach(el => reduce ? el.classList.add('in') : rio.observe(el));

// the clock knows what I'm probably doing
const time = $('#time'), stt = $('#st');
const tick = () => {
  const now = new Date();
  const f = new Intl.DateTimeFormat('it-IT', { timeZone: 'Europe/Rome', hour: '2-digit', minute: '2-digit' }).format(now);
  const h = +new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', hour: 'numeric', hour12: false }).format(now);
  if (time) time.textContent = `Verona ${f}`;
  if (stt) stt.textContent = h < 7 ? 'Probably asleep. Leave a message' : h < 9 ? 'Probably on my first coffee' : h < 13 ? 'Probably designing' : h < 14 ? 'Probably at lunch' : h < 18 ? 'Probably in a critique' : h < 20 ? 'Probably sketching in a café' : h < 23 ? 'Probably at volleyball' : 'Probably still tweaking a layout';
};
tick(); setInterval(tick, 20000);

// lights: the moon button or the L key, remembered across pages
let lx = 40, ly = 36;
addEventListener('pointermove', e => { lx = e.clientX; ly = e.clientY; }, { passive: true });
const moon = $('#moon');
const save = () => { try { localStorage.setItem('er-theme', root.classList.contains('lights') ? 'day' : 'night'); } catch (e) {} };
const syncMoon = () => moon && moon.setAttribute('aria-label', root.classList.contains('lights') ? 'Switch to night mode' : 'Switch to day mode');
const lights = () => {
  const go = () => { root.classList.toggle('lights'); save(); };
  if (!document.startViewTransition || reduce) { go(); syncMoon(); toast(root.classList.contains('lights') ? 'Good morning' : 'Good night'); return; }
  const t = document.startViewTransition(go);
  t.ready.then(() => {
    const r = Math.hypot(Math.max(lx, innerWidth - lx), Math.max(ly, innerHeight - ly));
    root.animate({ clipPath: [`circle(0px at ${lx}px ${ly}px)`, `circle(${r}px at ${lx}px ${ly}px)`] }, { duration: 900, easing: 'cubic-bezier(.65,0,.15,1)', pseudoElement: '::view-transition-new(root)' });
  });
  t.finished.then(() => { toast(root.classList.contains('lights') ? 'Good morning' : 'Good night. Click the sun to bring the day back'); syncMoon(); });
};
syncMoon();
if (moon) moon.addEventListener('click', () => { const r = moon.getBoundingClientRect(); lx = r.left + r.width / 2; ly = r.top + r.height / 2; lights(); });

// lightbox: click any project image to see it larger
const lb = document.createElement('div');
lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Image preview');
lb.innerHTML = '<button type="button">Close (Esc)</button><div><img alt=""><p class="lbl"></p></div>';
document.body.appendChild(lb);
const lbImg = lb.querySelector('img'), lbCap = lb.querySelector('p'), lbBtn = lb.querySelector('button');
let lastFocus = null;
const openLb = img => {
  lastFocus = img; lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt; lbCap.textContent = img.alt;
  lb.classList.add('on'); document.body.classList.add('noscroll'); lbBtn.focus();
};
const closeLb = () => { if (!lb.classList.contains('on')) return; lb.classList.remove('on'); document.body.classList.remove('noscroll'); if (lastFocus) lastFocus.focus(); };
document.querySelectorAll('.grid img, .ba img, .fig img').forEach(img => {
  img.tabIndex = 0;
  img.addEventListener('click', () => openLb(img));
  img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(img); } });
});
lb.addEventListener('click', closeLb);

addEventListener('keydown', e => {
  if (e.key === 'Escape') closeLb();
  if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest('input,textarea')) return;
  if (e.key.toLowerCase() === 'l' && !lb.classList.contains('on')) lights();
});
}
