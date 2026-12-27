'use strict';
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  /* ---- живые сцены: строятся, когда подходят к экрану, остальные — в свободное время ---- */
  const DEFS = { field: () => ({ ...Field, high: () => Math.round($('#top .pic').clientHeight), zoom: 1.33, max: 640 }) }, eyes = {};
  const say = i => { const f = FEELS[i]; $('#say').textContent = f.s; $$('.chips button').forEach((b, j) => b.setAttribute('aria-pressed', j === i)); };
  const jobs = $$('canvas[data-show]').map(cv => { const k = cv.dataset.show; return { cv, k, still: { king: 4.4, twins: 3, storm: 3.4, noon: 1.4, grave: 5.2, spinner: 4, eyes: .6, field: .5, mage: 2.6, shop: 1.6 }[k] || 1 }; });
  const build = j => { if (j.s) return; const o = DEFS[j.k] ? DEFS[j.k]() : j.k === 'eyes' ? (eyes.o = SC.eyes(i => { if (eyes.live) say(i); })) : SC[j.k](); j.s = new Show(j.cv, o); if (CALM.matches) for (let t = 0; t < j.still; t += 1 / 30) j.s.frame(1 / 30); if (j.k === 'eyes') { eyes.live = true; say(o.S.i); } };
  if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { const j = jobs.find(q => q.cv === e.target); io.unobserve(e.target); build(j); } }, { rootMargin: '700px 0px' }); jobs.forEach(j => io.observe(j.cv)); }
  const idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 3000 }) : f => setTimeout(f, 300); const next = () => { const j = jobs.find(q => !q.s); if (j) { build(j); setTimeout(() => idle(next), 260); } }; setTimeout(() => idle(next), 1400);
  $$('.chips button').forEach((b, i) => b.addEventListener('click', () => { const j = jobs.find(q => q.k === 'eyes'); build(j); eyes.o.pick(i, false); if (CALM.matches) for (let t = 0; t < .7; t += 1 / 30) j.s.frame(1 / 30); }));
  /* ---- карта ---- */
  const box = $('#map'), inn = $('#mapin'), cv = $('canvas', inn), map = new WorldMap(cv), card = $('#card');
  const fit = () => { const d = window.devicePixelRatio || 1, wide = innerWidth >= 900, w = wide ? 560 : box.parentElement.clientWidth, r = w * d / MAPW; let s = Math.max(1, Math.floor(r)); if (!wide && (s + 1) / r < 1.075) s++; let W = MAPW * s / d; if (!wide && W < w * .86) W = w; /* узкий экран с редкими точками: лучше чуть неровный пиксель, чем слипшиеся подписи */ inn.style.width = W + 'px'; cv.style.width = W + 'px'; cv.style.height = W * MAPH / MAPW + 'px'; const k = Math.max(1, Math.round(14.6 * d / 10)); document.documentElement.style.setProperty('--lab', Math.max(13, k * 10 / d) + 'px'); };
  fit(); addEventListener('resize', fit);
  const show = { on: true, fit() {}, frame: dt => map.frame(dt) }; Show.all.push(show); if ('IntersectionObserver' in window) new IntersectionObserver(e => { show.on = e[e.length - 1].isIntersecting; }).observe(cv); map.frame(0);
  const open = b => { $$('button', inn).forEach(q => q.setAttribute('aria-pressed', q === b)); const d = $('#l-' + b.dataset.l), h = document.createElement('h3'); h.textContent = $('summary b', d).textContent; card.replaceChildren(h, ...$$('.in > *', d).map(n => n.cloneNode(true))); map.sel = { x: +b.dataset.x, y: +b.dataset.y }; if (CALM.matches) map.frame(0); };
  $$('button', inn).forEach(b => b.addEventListener('click', () => open(b))); open($('[data-l=road]', inn));
  /* ---- стойка с оружием ---- */
  $$('canvas[data-arm]').forEach(c => { const w = WEAPON[c.dataset.arm]; if (!w) { c.closest('.rack').remove(); return; } const b = new Buf(w.b.w + 4, w.b.h + 4); b.blit(w.b, 2, 2); b.outline(EDGE); b.canvas(c); c.style.width = b.w * 3 + 'px'; c.style.height = b.h * 3 + 'px'; });
  Show.run();
}
