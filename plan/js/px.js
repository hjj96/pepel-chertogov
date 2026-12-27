'use strict';
/* Пиксельный растр: буферы Uint32, многоугольники, шум, палитры.
   Вся графика игры рисуется отсюда, картинок-файлов нет. */

const rgb = (r, g, b, a = 255) => ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
const hex = s => { const n = parseInt(s.slice(1), 16); return rgb(n >> 16 & 255, n >> 8 & 255, n & 255); };
const ramp = s => s.trim().split(/\s+/).map(hex);
const mix = (a, b, t) => rgb(
  (a & 255) + ((b & 255) - (a & 255)) * t,
  (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t,
  (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t);
const css = c => `rgb(${c & 255},${c >> 8 & 255},${c >> 16 & 255})`;

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const easeOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3), linear = t => t;
const TAU = Math.PI * 2, RAD = Math.PI / 180;

function rng(seed) {
  let a = seed >>> 0;
  const f = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  f.range = (lo, hi) => lo + f() * (hi - lo);
  f.int = (lo, hi) => Math.floor(lo + f() * (hi - lo + 1));
  f.pick = arr => arr[Math.floor(f() * arr.length)];
  return f;
}

const hash2 = (x, y, s) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041) | 0;
  h = Math.imul(h ^ h >>> 13, 1274126177);
  return ((h ^ h >>> 16) >>> 0) / 4294967296;
};
function vnoise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y); let u = x - xi, v = y - yi;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, s, o = 3) {
  let r = 0, a = .5, n = 0;
  for (let i = 0; i < o; i++) { r += a * vnoise(x, y, s + i * 17); n += a; x *= 2.03; y *= 2.03; a *= .5; }
  return r / n;
}

const _xs = [];
/* мягкая тёмная кромка: фигура читается на любом фоне, но не выглядит вырезанной */
const EDGE = rgb(9, 10, 8, 104);
class Buf {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); }
  clear() { this.d.fill(0); return this; }
  set(x, y, c) { x |= 0; y |= 0; if (c && x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[(y | 0) * this.w + (x | 0)] : 0; }

  /* paint: число-цвет или функция (x, y, прежний цвет) => цвет, 0 — пропустить */
  span(x0, x1, y, paint) {
    if (y < 0 || y >= this.h) return;
    if (x0 < 0) x0 = 0; if (x1 >= this.w) x1 = this.w - 1;
    const row = y * this.w, d = this.d;
    if (typeof paint === 'number') for (let x = x0; x <= x1; x++) d[row + x] = paint;
    else for (let x = x0; x <= x1; x++) { const c = paint(x, y, d[row + x]); if (c) d[row + x] = c; }
  }
  rect(x, y, w, h, paint) { x = Math.round(x); y = Math.round(y); for (let j = 0; j < h; j++) this.span(x, x + w - 1, y + j, paint); return this; }

  poly(p, paint) {
    let lo = 1e9, hi = -1e9; const n = p.length;
    for (let i = 1; i < n; i += 2) { if (p[i] < lo) lo = p[i]; if (p[i] > hi) hi = p[i]; }
    lo = Math.max(0, Math.ceil(lo - .5)); hi = Math.min(this.h - 1, Math.floor(hi - .5));
    for (let y = lo; y <= hi; y++) {
      const yc = y + .5; _xs.length = 0;
      for (let i = 0; i < n; i += 2) {
        const j = (i + 2) % n, ya = p[i + 1], yb = p[j + 1];
        if ((ya <= yc) !== (yb <= yc)) _xs.push(p[i] + (yc - ya) * (p[j] - p[i]) / (yb - ya));
      }
      _xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < _xs.length; k += 2) this.span(Math.ceil(_xs[k] - .5), Math.floor(_xs[k + 1] - .5), y, paint);
    }
    return this;
  }

  line(x0, y0, x1, y1, c, t = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1, dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let e = dx + dy, o = t >> 1;
    for (let guard = 0; guard < 4000; guard++) {
      if (t === 1) typeof c === 'number' ? this.set(x0, y0, c) : this.span(x0, x0, y0, c);
      else for (let j = 0; j < t; j++) this.span(x0 - o, x0 - o + t - 1, y0 - o + j, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
    return this;
  }
  path(p, c, t = 1) { for (let i = 0; i + 3 < p.length; i += 2) this.line(p[i], p[i + 1], p[i + 2], p[i + 3], c, t); return this; }

  ellipse(cx, cy, rx, ry, paint) {
    if (rx <= 0 || ry <= 0) return this;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      const v = (y + .5 - cy) / ry; if (v * v > 1) continue;
      const w = rx * Math.sqrt(1 - v * v);
      this.span(Math.ceil(cx - w - .5), Math.floor(cx + w - .5), y, paint);
    }
    return this;
  }

  /* капсула с переменным радиусом */
  capsule(x0, y0, r0, x1, y1, r1, paint) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1e-6;
    const ya = Math.floor(Math.min(y0, y1) - m), yb = Math.ceil(Math.max(y0, y1) + m);
    const xa = Math.floor(Math.min(x0, x1) - m), xb = Math.ceil(Math.max(x0, x1) + m);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const px = x + .5 - x0, py = y + .5 - y0, t = clamp((px * dx + py * dy) / l2, 0, 1);
      const ex = px - dx * t, ey = py - dy * t, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) { if (typeof paint === 'number') this.set(x, y, paint); else this.span(x, x, y, paint); }
    }
    return this;
  }

  /* мягкая «рука»: квадратичная кривая постоянной толщины */
  noodle(x0, y0, cx, cy, x1, y1, r0, r1, paint, ox = 0, oy = 0) {
    const n = Math.max(5, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2.5));
    let px = x0, py = y0, pr = r0;
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1, r = r0 + (r1 - r0) * t;
      this.capsule(px + ox, py + oy, pr, x + ox, y + oy, r, paint);
      px = x; py = y; pr = r;
    }
    return this;
  }

  blit(src, x, y, flip = false, tint = null) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < src.h; j++) for (let i = 0; i < src.w; i++) {
      const c = src.d[j * src.w + i]; if (!c) continue;
      this.set(flip ? x + src.w - 1 - i : x + i, y + j, tint ? tint(c, i, j) : c);
    }
    return this;
  }
  /* поворот спрайта вокруг его точки (px,py), ближайший сосед */
  blitRot(src, x, y, px, py, ang, sx = 1, sy = 1, tint = null) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const R = Math.hypot(Math.max(px, src.w - px) * Math.abs(sx), Math.max(py, src.h - py) * Math.abs(sy)) + 1;
    for (let j = Math.floor(y - R); j <= y + R; j++) for (let i = Math.floor(x - R); i <= x + R; i++) {
      const dx = i + .5 - x, dy = j + .5 - y;
      const u = Math.floor((dx * c + dy * s) / sx + px), v = Math.floor((-dx * s + dy * c) / sy + py);
      if (u < 0 || v < 0 || u >= src.w || v >= src.h) continue;
      const k = src.d[v * src.w + u]; if (k) this.set(i, j, tint ? tint(k, u, v) : k);
    }
    return this;
  }
  map(f) { const d = this.d, w = this.w; for (let i = 0; i < d.length; i++) if (d[i]) d[i] = f(d[i], i % w, i / w | 0); return this; }

  /* тёмная обводка по силуэту; полупрозрачный след клинка её не получает */
  outline(c) {
    /* снизу вверх и справа налево нельзя: рядом с новой чертой тогда выросла бы ещё одна. Поэтому прежняя строка хранится отдельно, а пустые строки пропускаются */
    const { w, h, d } = this, F = 0xff000000; if (h < 3) return this; let up = new Uint32Array(w), cur = new Uint32Array(w), t; cur.set(d.subarray(w, w * 2)); up.set(d.subarray(0, w));
    const some = (y, r) => { if (r) { for (let x = 0; x < w; x++) if (r[x]) return true; return false; } for (let i = y * w, e = i + w; i < e; i++) if (d[i]) return true; return false; };
    let a = some(0, up), b = some(1, cur);
    for (let y = 1; y < h - 1; y++) {
      const n = (y + 1) * w, e = some(y + 1);
      if (a || b || e) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) if (!cur[x] && (cur[x - 1] >= F || cur[x + 1] >= F || up[x] >= F || d[n + x] >= F)) d[i] = c;
      t = up; up = cur; cur = t; cur.set(d.subarray(n, n + w)); a = b; b = e;
    }
    return this;
  }
  /* светлая кромка сверху */
  rim(c, t) {
    const { w, h, d } = this;
    for (let y = h - 1; y > 0; y--) for (let x = 0; x < w; x++) { const i = y * w + x; if (d[i] && !d[i - w]) d[i] = mix(d[i], c, t); }
    return this;
  }
  /* спрайт из строк: символ -> цвет */
  static art(rows, pal) {
    const w = Math.max(...rows.map(r => r.length)), b = new Buf(w, rows.length);
    rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const c = pal[r[x]]; if (c) b.d[y * w + x] = c; } });
    return b;
  }
  /* отразить вокруг вертикали ox */
  mirror(ox) {
    const { w, h, d } = this, o = d.slice(); d.fill(0);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = o[y * w + x], X = 2 * ox - 1 - x; if (c && X >= 0 && X < w) d[y * w + X] = c; }
    return this;
  }
  canvas(cv) {
    cv = cv || document.createElement('canvas');
    if (cv.width !== this.w || cv.height !== this.h) { cv.width = this.w; cv.height = this.h; }
    const g = cv.getContext('2d');
    if (!this.img) this.img = new ImageData(new Uint8ClampedArray(this.d.buffer), this.w, this.h);
    g.putImageData(this.img, 0, 0);
    return cv;
  }
}
