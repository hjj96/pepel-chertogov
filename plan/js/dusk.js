'use strict';
/* Свет и воздух игры для живых сцен: те же туман, тёмная трава у края кадра, карта света и притемнённые углы,
   что рисует render.js. Любая новая земля проходит через них, поэтому тон у всех один. */
const _duskLamps = new Map(), _duskEdges = new Map(), _duskAir = {};
/* пятно света ступенями, как в игре */
function duskLamp(r, c) {
  const key = r + c; let q = _duskLamps.get(key); if (q) return q; const n = r * 2, b = new Buf(n, n), R = parseInt(c.slice(1, 3), 16), G2 = parseInt(c.slice(3, 5), 16), B = parseInt(c.slice(5, 7), 16);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const d = Math.hypot(x + .5 - r, y + .5 - r) / r; if (d >= 1) continue; let k = Math.pow(1 - d, 1.35); k = Math.floor(k * 9 + (((x + y) & 1) ? .32 : -.02)) / 9; if (k > 0) b.d[y * n + x] = rgb(R * k, G2 * k, B * k); }
  q = paper(n, n); b.canvas(q); _duskLamps.set(key, q); return q;
}
/* углы кадра */
function duskEdge(w, h, gy) { const key = [w, h, gy].join(); let q = _duskEdges.get(key); if (q) return q; q = layer(w, h, v => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = (x / w - .5) * 2, b = (y / gy - .55) * 1.25, d = Math.hypot(a * .92, Math.min(b, .5)) + (hash2(x, y, 1) - .5) * .05, k = clamp((d - .72) * 5 | 0, 0, 4); if (k) v.d[y * w + x] = rgb(5, 6, 5, k * 26); } }); _duskEdges.set(key, q); return q; }
/* карта света: общий сумрак, к низу темнее, поверх — огни. put множит её на кадр и добавляет сияние */
class Lume {
  constructor(o) { this.o = { mul: '#c8c8b8', low: '#7c7c6c', dark: .7, ...o }; this.l = []; this.cv = paper(1, 1); this.g = this.cv.getContext('2d'); }
  lamp(x, y, r, c, a = 1, glow = .22) { this.l.push([x, y, Math.max(8, Math.round(r / 4) * 4), c, a, glow]); }
  put(g, w, h, gy, o = this.o) {
    const { cv, g: z } = this; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } z.globalCompositeOperation = 'source-over'; z.globalAlpha = 1;
    if (Array.isArray(o.mul)) { const q = z.createLinearGradient(0, 0, w, 0); o.mul.forEach((c, i) => q.addColorStop(i / (o.mul.length - 1), c)); z.fillStyle = q; } else z.fillStyle = o.mul; z.fillRect(0, 0, w, h);
    z.globalCompositeOperation = 'multiply'; const b = z.createLinearGradient(0, gy - (o.up ?? 30), 0, h); b.addColorStop(0, '#ffffff'); b.addColorStop(1, o.low); z.fillStyle = b; z.fillRect(0, gy - (o.up ?? 30), w, h); if (o.top) { const q = z.createLinearGradient(0, 0, 0, gy * .6); q.addColorStop(0, o.top); q.addColorStop(1, '#ffffff'); z.fillStyle = q; z.fillRect(0, 0, w, gy * .6); }
    z.globalCompositeOperation = 'lighter'; const D = o.dark ?? .7; for (const [x, y, r, c, a] of this.l) { z.globalAlpha = clamp(a * (.3 + D * .42), 0, 1); z.drawImage(duskLamp(r, c), Math.round(x) - r, Math.round(y) - r); } z.globalAlpha = 1;
    g.globalAlpha = 1; g.globalCompositeOperation = 'multiply'; g.drawImage(cv, 0, 0); g.globalCompositeOperation = 'lighter'; for (const [x, y, r, c, a, k] of this.l) if (k) { g.globalAlpha = clamp(k * a * (.55 + D * .5), 0, 1); g.drawImage(duskLamp(r, c), Math.round(x) - r, Math.round(y) - r); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; this.l.length = 0;
  }
}
/* туман полосой: v — ход, a — густота */
function mistOn(g, y, v, a, t, W, off = 0) { const q = _duskAir.mist || (_duskAir.mist = mistArt()); g.globalAlpha = a; loopDraw(g, q, t * v + off, Math.round(y), W); g.globalAlpha = 1; }
/* тёмная трава у самых глаз: первый ряд начинается на 24 точки ниже y; под ней всё темно */
function darkOn(g, y, off, W, H, stone) { if (!_duskAir.dark) { const q = {}; darkGrass(q); _duskAir.dark = q.dark; _duskAir.dark2 = q.dark2; } loopDraw(g, stone ? _duskAir.dark2 : _duskAir.dark, off, Math.round(y), W); if (y + 170 < H) { g.fillStyle = '#0d0f08'; g.fillRect(0, y + 169, W, H); } }
const edgeOn = (g, w, h, gy) => g.drawImage(duskEdge(w, h, gy), 0, 0);
/* глаза видны и в темноте: точки поверх сумрака и слабое сияние. at переводит точку фигуры в точку кадра */
function eyesOn(g, A, x, y, face, c, a = .5, r = 6) { const e = A.eyes || []; for (let i = 0; i + 1 < e.length; i += 2) glowAt(g, Math.round(x + (e[i] - A.ox) * face), Math.round(y + e[i + 1] - A.oy), r, c, a); }
