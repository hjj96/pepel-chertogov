'use strict';
/* Приёмы рисования крупных фигур: гнутые рога и рёбра, глаз великана, живое пламя. */
/* гладкая линия через точки; третье число 1 у точки — острый угол */
function bend(pts, closed = false, step = 1.6) {
  const n = pts.length, o = [], at = i => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)], m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const p = at(i), q = at(i + 1), a = p[2] ? p : at(i - 1), d = q[2] ? q : at(i + 2), k = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / step));
    for (let j = 0; j < k; j++) { const t = j / k, f = c => { const m0 = p[2] ? q[c] - p[c] : (q[c] - a[c]) / 2, m1 = q[2] ? q[c] - p[c] : (d[c] - p[c]) / 2, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * p[c] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * q[c] + (t3 - t2) * m1; }; o.push(f(0), f(1)); }
  }
  if (!closed) o.push(pts[n - 1][0], pts[n - 1][1]); return o;
}
/* гнутая ветвь, ребро или рог: ломаная сглажена, к концу тоньше, сверху свет */
function horned(b, pts, r0, r1, c, edge = HEADPAL.k) {
  const q = bend(pts, false, 6), n = q.length / 2 - 1, W = i => lerp(r0, r1, i / n); for (const [d, col, ox, oy, m] of [[1, edge, 0, 0, 1], [0, c[1], 0, 0, 1], [0, c[2], .5, -.4, .62], [0, c[3], .7, -.8, .26]]) for (let i = 0; i < n; i++) { const a = W(i) * m + d, z = W(i + 1) * m + d; if (m < 1 && a < .45) continue; b.capsule(q[i * 2] + ox * W(i) * .7, q[i * 2 + 1] + oy * W(i), a, q[i * 2 + 2] + ox * W(i + 1) * .7, q[i * 2 + 3] + oy * W(i + 1), z, col); }
}
/* глаз героя, увеличенный вдвое: светлый квадрат у нижнего края тёмной глазницы */
const gaze = (b, x, y, c, n = 4) => { b.rect(x - 2, y - 2, n + 4, n + 2, HEADPAL.k); b.rect(x, y, n, n, c); };
/* точка на цепочке: доля длины и отступ поперёк */
const along = (q, u, v = 0) => { const n = q.length - 1, t = clamp(u, 0, 1) * n, i = Math.min(n - 1, t | 0), f = t - i, a = q[i], d = q[i + 1], m = Math.hypot(d.x - a.x, d.y - a.y) || 1; return [lerp(a.x, d.x, f) - (d.y - a.y) / m * v, lerp(a.y, d.y, f) + (d.x - a.x) / m * v]; };
const BLAZE = ramp('#6e160a #c23a10 #f5821f #ffc24a #fff1b8');
/* пламя из нескольких языков: сперва у всех внешний слой, потом внутренние — языки сливаются в один огонь.
   Язык идёт по своей цепочке, у корня широкий, к концу острый, дрожит от времени */
function fire(b, list, v = 7, g = BLAZE) {
  const n = 12; for (const [c, m, e] of [[g[1], 1, 1], [g[2], .72, .84], [g[3], .44, .64], [g[4], .2, .4]]) for (const { q, w, seed: sd = 0 } of list) {
    if (w * m < .6) continue; const L = [], R = [], T = G.t * v; for (let i = 0; i <= n; i++) { const f = i / n, u = f * e, p = (1 - f) * (.72 + .62 * Math.sin(Math.min(1, f * 1.7) * Math.PI)), z = w * m * p, a = (Math.sin(T - f * 6 + sd) * .34 + Math.sin(T * 1.7 - f * 10 + sd * 2) * .18) * w * f; L.push(...along(q, u, z + a)); const r = along(q, u, a - z); R.unshift(r[0], r[1]); } b.poly(L.concat(R), c);
  }
}
