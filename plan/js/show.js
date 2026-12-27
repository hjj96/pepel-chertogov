'use strict';
/* Живые картины страницы: холст в точках игры, общие часы, показ только того, что на экране. */
LEDGES.length = 0; PITS.length = 0; HPTS.length = 0; HPTS.push([0, 0], [1e9, 0]);
const CALM = matchMedia('(prefers-reduced-motion: reduce)');
const paper = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
/* слой: рисуем в буфер, отдаём холст */
const layer = (w, h, fn) => { const b = new Buf(w, h); fn(b); const c = paper(w, h); b.canvas(c); return c; };
/* мягкое пятно света */
const _glow = new Map();
function glowAt(g, x, y, r, c, a) { const k = c + r; let q = _glow.get(k); if (!q) { q = paper(r * 2, r * 2); const z = q.getContext('2d'), G2 = z.createRadialGradient(r, r, 0, r, r, r); G2.addColorStop(0, `rgba(${c},1)`); G2.addColorStop(.35, `rgba(${c},.42)`); G2.addColorStop(1, `rgba(${c},0)`); z.fillStyle = G2; z.fillRect(0, 0, r * 2, r * 2); _glow.set(k, q); } g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.drawImage(q, Math.round(x - r), Math.round(y - r)); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
/* полоса по кругу */
const loopDraw = (g, cv, off, y, W) => { const w = cv.width; let x = -(((Math.round(off) % w) + w) % w); for (; x < W; x += w) g.drawImage(cv, x, y); };
/* фигура на холсте: точка опоры x, y */
function put(g, A, x, y, face = 1, clip = 0) { const X = Math.round(x), Y = Math.round(y); if (face < 0) { g.save(); g.translate(X, 0); g.scale(-1, 1); g.drawImage(A.cv, -A.ox, Y - A.oy); g.restore(); return; } g.drawImage(A.cv, X - A.ox, Y - A.oy); }
/* живая кукла: движение по имени, часы свои */
class Doll {
  constructor(look, idle, dims = [240, 180, 110, 140]) { const A = this.A = new Actor(9e4 + Doll.n++ * 500, look, ...dims); A.state = 'x'; A.y = 0; A.floor = () => 0; this.idle = idle; this.act = null; this.t = 0; this.it = (Doll.n * .37) % 2; this.ov = null; this.mood = null; }
  play(name, done) { this.act = name; this.t = 0; this.done = done || null; }
  get busy() { return !!this.act; }
  step(dt) {
    if (this.A.flash > 0) this.A.flash = Math.max(0, this.A.flash - dt); this.it += dt; let p, key; if (this.act) { this.t += dt; if (this.t >= animLen(this.act)) { const d = this.done; this.act = null; this.done = null; if (d) d(); } }
    if (this.act) { p = { ...sample(this.act, this.t) }; key = this.act; } else { p = { ...sample(this.idle, this.it, true) }; key = 'idle'; } if (this.ov) Object.assign(p, this.ov(this, p) || {});
    if (this.smear) { const [a, b, c] = this.smear; if (this.act && this.t > a && this.t < b) p.smear = { floor: this.A.oy + 1, life: .11, c }; } this.A.simCloth(dt); if (this.mood) { p.face = this.mood; } this.A.paint(p, key);
  }
}
Doll.n = 0;
/* картина. want(W css) — высота в css-точках; make(W,H) строит планы заново при новой ширине */
class Show {
  constructor(cv, o) { this.cv = cv; this.o = o; this.g = cv.getContext('2d'); this.on = false; this.t = 0; Show.all.push(this); if ('IntersectionObserver' in window) new IntersectionObserver(e => { this.on = e[e.length - 1].isIntersecting; }, { rootMargin: '60px' }).observe(cv); else this.on = true; this.fit(); }
  fit() {
    const box = this.cv.parentElement.getBoundingClientRect(), dpr = Math.min(4, window.devicePixelRatio || 1), css = Math.max(260, box.width), H0 = this.o.high(css); let S = Math.max(1, Math.round(dpr * (this.o.zoom || 1.33))); const max = this.o.max || 640; while (css * dpr / S > max) S++;
    const W = Math.ceil(css * dpr / S), H = Math.round(H0 * dpr / S); if (W === this.W && H === this.H) return; this.W = W; this.H = H; this.cv.width = W; this.cv.height = H; this.cv.style.width = W * S / dpr + 'px'; this.cv.style.height = H * S / dpr + 'px'; this.g.imageSmoothingEnabled = false; if (this.o.make) this.o.make(this, W, H); this.frame(0);
  }
  frame(dt) { this.t += dt; this.g.imageSmoothingEnabled = false; this.o.draw(this, this.g, this.W, this.H, dt, this.t); }
}
Show.all = [];
{
  let last = 0; const loop = now => { const dt = Math.min(.05, last ? (now - last) / 1000 : 1 / 60); last = now; if (!document.hidden && !CALM.matches) { const live = Show.all.filter(s => s.on); if (live.length) { G.t += dt; G.ft += dt; for (const s of live) s.frame(dt); } } requestAnimationFrame(loop); }; Show.run = () => { requestAnimationFrame(loop); let k = 0; addEventListener('resize', () => { clearTimeout(k); k = setTimeout(() => Show.all.forEach(s => s.fit()), 120); }); };
}
