'use strict';
/* Рудник: чем он построен. Стены забоев, крепь, фонари, рельсы и эстакады, гранёная кладка цвергов, столпы-бородачи, самоцветы, руда, утварь.
   Свет справа сверху, крупные ровные пятна, у каждой вещи своё место в кадре. */

/* фонари на цепях [x, y крюка, длина, фаза, вид] и огни, которые просто светят [x, высота, радиус, цвет, сила, сияние, дрожь] */
const MLAMP = [], GLEAM = [], gleam = (x, h, r, c, a = .8, glow = .2, f = .05) => GLEAM.push([x, h, r, c, a, glow, f]);

/* ---------- стены ---------- */
/* дальняя стена забоя: те же пласты, что в разрезе, по ним крупные сколы и следы кайла. k — насколько темнее */
function minedWall(b, r, seed, o = {}) {
  const U = WORLD_UP, p = MINE.rock, dim = o.dim ?? .34, lo = o.lo ?? 1.35, x0 = r.x0 - 16, x1 = r.x1 + 16;
  for (let x = x0; x < x1; x++) { const q = clamp(x, r.x0, r.x1 - 1), fo = foldAt(x), t = Math.floor(U - r.hi(q) - 10), z = U - r.lo(q) + 2; for (let y = Math.max(0, t); y < z; y++) { const X = x + (vnoise(x / 12, y / 12, seed) - .5) * 9, g1 = facet(X, y, 44, 30, seed + 1), v = lo + g1.id * 1.3 - g1.u * .8 - g1.v * 1.1 - (g1.e < .045 ? 1.1 : 0) + (g1.v < -.3 && g1.e < .13 ? .8 : 0); b.set(x, y, mix(mix(p[clamp(v | 0, 0, 5)], layerAt(x, y, fo, .2), .5), MINE.deep, dim)); } }
  /* следы кайла: короткие параллельные царапины семьями */
  const R = rng(seed + 9), n = (x1 - x0) * (r.top - r.bot) / 5200 | 0; for (let i = 0; i < n; i++) { const x = R.range(x0 + 10, x1 - 20), h = R.range(r.lo(clamp(x, r.x0, r.x1 - 1)) + 12, r.hi(clamp(x, r.x0, r.x1 - 1)) - 8), y = U - h, a = R.range(-.9, -.4), m = R.int(3, 6); for (let j = 0; j < m; j++) { const X = x + j * 4 + R.range(-1, 1), L = R.range(4, 9), Y = y + R.range(-2, 2) + j * .6; for (let s = 0; s < L; s++) { const px = X + s * Math.cos(a) | 0, py = Y - s * Math.sin(a) * -1 | 0, c = b.get(px, py); if (c) { b.set(px, py, mix(c, MINE.deep, .42)); const e = b.get(px + 1, py); if (e) b.set(px + 1, py, mix(e, p[5], .22)); } } } }
}
/* жила: рваная полоса породы, в ней самородки с бликом. pts — [x, y]… , w — ширина */
function oreVein(b, pts, w, seed, o = {}) {
  const C = o.r || MINE.copper, R = rng(seed), P = bend(pts, false, 1), n = P.length / 2; for (let i = 0; i < n; i++) { const u = i / n, x = P[i * 2], y = P[i * 2 + 1], ww = w * (.45 + .75 * Math.sin(u * Math.PI)) * (.6 + vnoise(i / 9, 1, seed) * .8); for (let j = -ww; j <= ww; j += .7) { const px = x + (vnoise(y / 5, j / 4, seed + 1) - .5) * 5 | 0, py = y + j | 0; if (!b.get(px, py)) continue; const q = facet(px, py, 9, 7, seed + 2), e = Math.abs(j) / ww; if (e > .8 && q.id > .5) continue; const k = 1.1 + q.id * 1.5 - q.u * 1 - q.v * 1.3 - (q.e < .1 ? 1 : 0) - e * .7; b.set(px, py, mix(C[clamp(k | 0, 0, 3)], b.get(px, py), o.dim ?? .18)); } }
  for (let i = 0; i < n / 15; i++) { const k = R.int(0, n - 1), x = P[k * 2] + R.range(-w, w) * .6 | 0, y = P[k * 2 + 1] + R.range(-w, w) * .6 | 0, s = R.int(1, 3); if (!b.get(x, y)) continue; b.poly([x - s, y, x, y - s, x + s + 1, y - 1, x + s, y + s, x - 1, y + s], C[3]); b.rect(x, y - s + 1, s, 1, C[5]); b.set(x + 1, y, C[4]); b.set(x - s, y + s, C[0]); }
}
/* груда руды: гранёные куски, крупные внизу */
function oreHeap(b, x, base, w, h, seed, o = {}) {
  const r = o.r || MINE.rock, C = o.ore || MINE.copper, R = rng(seed), top = i => h * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(i) / (w / 2), 1.7)), .8) * (.82 + vnoise((x + i) / 7, 1, seed) * .36); for (let i = -w / 2 | 0; i < w / 2; i++) { const t = Math.round(top(i)); for (let j = 0; j < t; j++) { const q = facet(x + i, base - j, 9, 7, seed), ore = hash2(Math.round((x + i - q.u * 9) / 3), Math.round((base - j - q.v * 7) / 3), seed) > (o.poor ? .86 : .62), v = 2.6 + q.id * 1.4 - q.u * 1.3 - q.v * 1.7 - (q.e < .09 ? 1.8 : 0) + (j > t - 2 ? 1 : 0) - (i < -w * .22 ? .7 : 0); b.set(x + i, base - 1 - j, ore ? C[clamp(v - .9 | 0, 0, 5)] : r[clamp(v | 0, 0, 7)]); } }
  for (let i = 0; i < w / 13; i++) { const q = R.range(-.62, .62) * w, s = R.range(3, 6); boulderOf(b, x + q, base + 1, s * 1.6, s, R.int(1, 900), { r, moss: 0 }); }
}

/* ---------- дерево: крепь и помосты ---------- */
const TIMB = ramp('#120c08 #22170f #38281a #533c27 #6f5236 #8d6c48 #ab8860 #c9a97e');
/* тёсаный брус: светлая верхняя грань, затёсы топора, тень снизу. Любой наклон */
function beam(b, x0, y0, x1, y1, t, seed = 1, o = {}) {
  const L = Math.hypot(x1 - x0, y1 - y0), c = (x1 - x0) / L, s = (y1 - y0) / L, r = o.r || TIMB, k = o.k ?? 4, flat = Math.abs(c) >= Math.abs(s), sg = flat ? (c >= 0 ? 1 : -1) : (s >= 0 ? -1 : 1), h = t / 2;
  b.poly([x0 + s * h, y0 - c * h, x1 + s * h, y1 - c * h, x1 - s * h, y1 + c * h, x0 - s * h, y0 + c * h], (px, py) => { const X = px + .5 - x0, Y = py + .5 - y0, u = X * c + Y * s, v = (-X * s + Y * c) * sg / h, n = vnoise(u / 15, v * 1.4 + 3, seed); if (o.old && vnoise(u / 5, v * 2, seed + 4) > .9) return 0; return r[clamp((v < -1 + 2.6 / t ? k + 2 : v > 1 - 2.6 / t ? k - 3 : k) + (n > .7 ? 1 : n < .26 ? -1 : 0) - (Math.abs(v - .1) < 1.1 / t && n > .42 ? 1 : 0), 0, 7)]; });
}
/* торец бревна кольцами */
function logEnd(b, x, y, R, k = 5) { const r = TIMB; b.ellipse(x, y, R + 1, R + 1, r[0]); b.ellipse(x, y, R, R, r[k - 2]); b.ellipse(x + .4, y - .3, R - 1.2, R - 1.2, r[k]); if (R > 3) { b.ellipse(x + .4, y, R * .5, R * .5, r[k - 1]); b.ellipse(x + .5, y, R * .24, R * .24, r[k - 2]); } }
/* железная скоба с двумя гвоздями */
function cramp(b, x, y, w = 8, h = 5) { const m = HUE.iron; b.rect(x, y, w, h, m[2]); b.rect(x, y, w, 1, m[4]); b.rect(x, y + h - 1, w, 1, m[1]); b.set(x + 1, y + (h >> 1), m[5]); b.set(x + w - 2, y + (h >> 1), m[5]); }
/* мягкая тень слева от стоящего предмета */
const castSoft = (b, x, y0, y1, w = 9, k = .4) => soot(b, x - w, x, y0, y1, (px, y) => k * (1 - Math.pow((x - px) / w, 2) * .7) * Math.min(1, (y - y0) / 14 + .3));
/* ---------- плотницкая работа ---------- */
/* Одни руки у всех опор: стойка прямая; подкос под 45° снизу врублен в её щёку, сверху упёрт в брус, оба конца спилены по месту; стык бруса — только над стойкой, косым замком. */
/* тон бруса: q — ряд поперёк от освещённой кромки, t — толщина, u — вдоль волокна */
function woodTone(u, q, t, k, seed) { if (q <= 0) return k + 2; if (q >= t - 1) return k - 3; const n = vnoise(u / 21, q * .5, seed); return k + (n > .68 ? 1 : n < .3 ? -1 : 0) - (q === t - 2 && t > 4 ? 1 : 0) - (q > 1 && vnoise(u / 8, q * 5.3, seed + 7) > .74 ? 1 : 0); }
const woodC = (v, r = TIMB) => r[clamp(v | 0, 0, 7)];
/* стойка: ровная, свет справа, трещина вдоль волокна и сучок. o.r — палитра дерева */
function upright(b, x, y0, y1, w, seed, k = 4, o = {}) {
  const L = Math.round(x - w / 2), a = Math.round(y0), z = Math.round(y1), R = rng(seed + 3), r = o.r || TIMB; for (let y = a; y < z; y++) for (let i = 0; i < w; i++) b.set(L + i, y, woodC(woodTone(y, w - 1 - i, w, k, seed), r));
  if (w > 7 && z - a > 44) { const cy = R.int(a + 12, z - 34), cx = L + R.int(3, w - 4), ky = R.int(a + 24, z - 14), kx = L + R.int(3, w - 5); b.rect(cx, cy, 1, R.int(12, 22), woodC(k - 2, r)); b.rect(kx, ky, 2, 3, woodC(k - 2, r)); b.set(kx + 1, ky + 1, woodC(k - 3, r)); }
}
/* ряд, с которого начинается пиксель под высотой v (высоты дробные: у наклонного бруса верх, низ и волокна шагают каждый в своём месте) */
const rowAt = v => Math.ceil(v - .5), lidOf = t => typeof t === 'function' ? t : () => t;
/* лежачий брус. top — верх: число или функция от x. У наклонного волокно прочерчено линиями вдоль оси — без ряби */
function crossbar(b, x0, x1, top, t, seed, k = 4, o = {}) {
  const T = lidOf(top), a = Math.round(x0), z = Math.round(x1), tilt = typeof top === 'function' && Math.abs(T(a) - T(z)) > 1; for (let x = a; x < z; x++) { const Y = T(x), e = x === a ? -1 : x === z - 1 ? 1 : 0, c = o.cut ? Math.max(0, o.cut - Math.min(x - a, z - 1 - x)) : 0, y0 = rowAt(Y), y1 = rowAt(Y + t) - c; for (let y = y0; y < y1; y++) { const q = y === y0 ? (o.under ? 2 : 0) : y === y1 - 1 ? t - 1 : clamp(y - y0, 1, t - 2), n = tilt ? vnoise(x / 26, (y + .5 - Y) * .34, seed) : 0; b.set(x, y, woodC((tilt ? (q <= 0 ? k + 2 : q >= t - 1 ? k - 3 : k + (n > .66 ? 1 : n < .32 ? -1 : 0) - (q === t - 2 && t > 4 ? 1 : 0)) : woodTone(x, q, t, k, seed)) + (q && q < t - 1 ? e : 0))); } }
  if (tilt && t > 6) { const R = rng(seed + 11); for (let x = a + R.int(4, 14); x < z - 12; x += R.int(9, 26)) { const v = R.int(2, t - 3), L = Math.min(R.int(9, 24), z - 4 - x), d = R.int(0, 3) ? -1 : 1; for (let i = 0; i < L; i++) b.set(x + i, rowAt(T(x + i) + v), woodC(k + d)); } }
}
/* подкос под 45°. face — первый столбец за щекой стойки, s — сторона, yc — где ось входит в щёку, lid — первый ряд под верхним брусом */
function strut45(b, face, s, yc, lid, seed, k, o = {}) {
  const T = lidOf(lid), t = o.t || 8, h = t >> 1, r = o.r || TIMB; let n = 0; for (; n < 90; n++) { const X = face + s * n, a = yc - n - h, y0 = rowAt(T(X)); if (a + t - 1 < y0) break; for (let q = 0; q < t; q++) { const y = a + q; if (y < y0) continue; b.set(X, y, woodC(woodTone(n * 1.4, q, t, s > 0 ? k - 1 : k, seed) - (y - y0 < 2 ? 1 : 0) - (n < 1 ? 1 : 0), r)); } }
  if (o.peg !== 0) for (const u of [3, Math.max(5, n - h - 4)]) { b.set(face + s * u, yc - u, HUE.iron[5]); b.set(face + s * u, yc - u + 1, HUE.iron[1]); } return n;
}
/* накат: брёвна поперёк хода видны торцами, на них лежит кровля. top — верх прогона */
function lagging(b, x0, x1, top, seed, k = 3) {
  const T = lidOf(top); for (let x = Math.round(x0) + 5, i = 0; x < x1 - 4; x += 9, i++) { const y = rowAt(T(x)) - 5, d = hash2(i, 1, seed) > .7 ? 1 : hash2(i, 2, seed) > .74 ? -1 : 0; for (let j = -5; j <= 4; j++) for (let q = -5; q <= 5; q++) { const r2 = q * q + j * j; if (r2 > 26) continue; if (r2 > 17) { if (q > -5 && q < 5) b.set(x + q, y + j, TIMB[0]); continue; } b.set(x + q, y + j, woodC(d + (r2 > 7 ? (q - j > 2 ? k + 1 : q - j < -2 ? k - 1 : k) : r2 > 3 ? k - 1 : r2 ? k : k - 1))); } }
}
/* рама: стойка на камне, подбалка со стёсанными концами, два подкоса. lid(x) — низ прогона */
function frameSet(b, x, base, lid, seed, o = {}) {
  const T = lidOf(lid), w = o.w || 10, k = o.k ?? 4, run = o.run ?? 13, bt = 7, half = o.half ?? w / 2 + run + 8, y0 = rowAt(T(x) + bt), L = Math.round(x - w / 2), B = Math.round(base), under = X => T(X) + bt;
  castSoft(b, L + 2, y0, B - 3, w + 4); soot(b, x - half, x + half, y0, y0 + 6, (px, py) => .42 * (1 - (py - y0) / 7));
  b.rect(L - 3, B - 7, w + 6, 6, (px, py) => MINE.stone[py === B - 7 ? 6 : px < x - 2 ? 3 : 4]); b.rect(L - 3, B - 1, w + 6, 1, MINE.stone[0]);
  upright(b, x, y0, B - 7, w, seed, k); for (const s of o.sides || [-1, 1]) strut45(b, s > 0 ? L + w : L - 1, s, y0 + run + 4, under, seed + s + 3, k);
  b.rect(L, y0, w, 2, woodC(k - 3)); crossbar(b, x - half, x + half, T, bt, seed + 7, k, { cut: 4, under: 1 }); cramp(b, L - 1, y0 + 3, w + 2, 5); if (o.low) cramp(b, L - 1, B - 34, w + 2, 4);
}
/* крепь целого хода: накат, прогон, рамы под ним. y — верх прогона: число или ломаная [[x, y], …]; posts — [x, seed, {…}]. Возвращает низ прогона */
function cribwork(b, o) {
  const t = o.t || 10, Y = typeof o.y === 'number' ? () => o.y : x => { const q = o.y; let i = 0; while (i < q.length - 2 && x > q[i + 1][0]) i++; const [a, c] = [q[i], q[i + 1]]; return lerp(a[1], c[1], clamp((x - a[0]) / (c[0] - a[0]), 0, 1)); }, lid = x => Y(x) + t, base = typeof o.base === 'number' ? () => o.base : o.base;
  if (o.lag !== 0) lagging(b, o.x0 + 2, o.x1 - 2, Y, o.seed, (o.k ?? 4) - 1); soot(b, o.x0, o.x1, o.top ?? Math.min(lid(o.x0), lid(o.x1)) - 2, Math.max(lid(o.x0), lid(o.x1)) + 9, (x, y) => { const d = y - lid(x); return d < 0 || d > 7 ? 0 : .4 * (1 - d / 8); });
  for (const [x, s, q = {}] of o.posts) frameSet(b, x, base(x), lid, s, { k: o.k, ...q }); crossbar(b, o.x0, o.x1, Y, t, o.seed + 1, (o.k ?? 4)); 
  /* косой замок над стойкой: два гвоздя */
  for (const x of o.joints || []) { for (let q = 0; q < t; q++) { const X = x - (t >> 1) + q, y = rowAt(Y(X)); b.set(X, y + q, TIMB[1]); b.set(X + 1, y + q, woodC((o.k ?? 4) + 1)); } for (const [i, j] of [[-5, t - 4], [5, 3]]) { const y = rowAt(Y(x + i)); b.set(x + i, y + j, HUE.iron[5]); b.set(x + i, y + j + 1, HUE.iron[1]); } }
  return lid;
}
/* раскос в клетке между двумя стойками: на каждый шаг вбок — ровно два вверх. Клетка: xa…xb — чистый просвет, yb — низ. s — куда кренится */
function brace21(b, xa, xb, yb, s, seed, k, t = 4) { const W = xb - xa; for (let j = 0; j < W * 2 + t * 2; j++) { const u = (j >> 1) - t; for (let q = 0; q < t; q++) { const X = u + q; if (X < 0 || X >= W) continue; const px = s > 0 ? xa + X : xb - 1 - X, hi = s > 0 ? q === 0 : q === t - 1, lo = s > 0 ? q === t - 1 : q === 0; b.set(px, yb - 1 - j, woodC(k + ((s > 0 ? q === t - 1 : q === 0) ? 1 : (s > 0 ? q === 0 : q === t - 1) ? -2 : 0))); } } return W * 2 + t; }
/* деревянный бык: две пары стоек, между ними раскосы змейкой и схватки; наверху подкосы под настил. yT и yB — числа или функции от x */
function bent(b, x, yT, yB, seed, o = {}) {
  const T = lidOf(yT), B = lidOf(yB), sp = o.sp ?? 13, w = o.w || 7, k = o.k ?? 4, X = Math.round(x), l = X - sp, r = X + sp, L0 = l - (w >> 1), R0 = r - (w >> 1), xa = L0 + w, xb = R0, tie = 5;
  /* дальняя пара: темнее, сдвинута вглубь, без раскосов — чтобы не рябило */
  for (const q of [l, r]) upright(b, q + 6, T(q + 6) - 3, B(q + 6) - 4, 5, seed + q, 2);
  const bot = Math.min(B(l), B(r)), top = Math.max(T(l), T(r)), cell = (xb - xa) * 2 + 4 + tie; let y = bot - (o.foot ?? 6), i = 0; const ties = [];
  while (y - cell > top + 14) { brace21(b, xa, xb, y, i & 1 ? -1 : 1, seed + i, k - 1); y -= cell; ties.push(y); i++; }
  for (const q of [L0, R0]) { const c = q + (w >> 1); if (o.pad !== 0) { const f = Math.round(B(c)); b.rect(q - 2, f - 4, w + 4, 4, (px, py) => MINE.stone[py === f - 4 ? 6 : px < c - 1 ? 2 : 4]); b.rect(q - 2, f - 1, w + 4, 1, MINE.stone[0]); } upright(b, c + .5, T(c), B(c) - (o.pad === 0 ? 0 : 4), w, seed + q * 3, k); }
  for (const t of ties) { crossbar(b, L0 - 4, R0 + w + 4, t, tie, seed + t, k + 1); for (const q of [L0 + (w >> 1), R0 + (w >> 1)]) { b.set(q, t + 2, HUE.iron[5]); b.set(q, t + 3, HUE.iron[1]); } }
  /* подкосы наверху: наружу — под длинный брус, внутрь — если между схваткой и верхом осталось место */
  const g = y - top; if (o.knee !== 0 && g > 16) { const n = Math.min(12, g - 12); for (const [f, s, c] of [[L0 - 1, -1, l], [R0 + w, 1, r]]) strut45(b, f, s, Math.round(T(c)) + n + 3, T, seed + s, k, { t: 6 }); }
  b.rect(L0, Math.round(T(l)), w, 2, woodC(k - 3)); b.rect(R0, Math.round(T(r)), w, 2, woodC(k - 3));
}
/* козлы под низким помостом: по стойке у краёв, подкосы внутрь, дальняя пара в тени */
function trestles(b, xs, top, base, seed, o = {}) { const w = o.w || 7, k = o.k ?? 4, run = o.run ?? 9, y0 = Math.round(top), B = Math.round(base); for (const [x] of xs) upright(b, x + 7, y0 - 1, B - 4, 5, seed + x, 2); for (const [x, ...sides] of xs) { const L = Math.round(x - w / 2); castSoft(b, L + 2, y0, B - 2, 8, .3); b.rect(L - 2, B - 4, w + 4, 4, (px, py) => MINE.stone[py === B - 4 ? 6 : px < x - 1 ? 2 : 4]); b.rect(L - 2, B - 1, w + 4, 1, MINE.stone[0]); upright(b, x, y0, B - 4, w, seed + x * 3, k); for (const s of sides) strut45(b, s > 0 ? L + w : L - 1, s, y0 + run + 3, y0, seed + s + x, k, { t: 6 }); b.rect(L, y0, w, 1, woodC(k - 3)); } }
/* помост: торцы досок, под ними балка. По нему ходят */
function planking(b, x0, x1, y, seed, o = {}) {
  const r = TIMB; let i = 0; for (let x = x0; x < x1; i++) { const w = 9 + (hash2(i, 1, seed) * 6 | 0), k = 5 + (hash2(i, 2, seed) > .6 ? 1 : 0) - (hash2(i, 3, seed) > .75 ? 1 : 0), dy = hash2(i, 4, seed) > .85 ? 1 : 0; b.rect(x, y + dy, Math.min(w, x1 - x), 5, (px, py) => r[clamp(py === y + dy ? k + 1 : py > y + dy + 3 ? 1 : px === x + w - 1 ? 1 : k - 1, 0, 7)]); if (hash2(i, 5, seed) > .5) b.set(x + 3, y + dy + 2, HUE.iron[4]); x += w; }
  b.rect(x0 + 2, y + 5, x1 - x0 - 4, 2, r[0]); if (o.beam !== 0) beam(b, x0 - (o.over ?? 4), y + 10, x1 + (o.over ?? 4), y + 10, 7, seed + 3, { k: 3 });
}
/* рельсы с торцами шпал. y(x) — где идёт колесо */
function track(b, x0, x1, yf, seed, o = {}) {
  const m = HUE.iron, r = TIMB; if (o.beam) for (let x = x0; x < x1; x += 60) { const z = Math.min(x1, x + 61); beam(b, x, yf(x) + 11, z, yf(z) + 11, 7, seed + x, { k: 3 }); }
  for (let x = x0 + 4; x < x1 - 4; x += 13) { const y = Math.round(yf(x)) + 3, d = hash2(x, 1, seed); b.rect(x, y, 8, 5, (px, py) => r[py === y ? 6 : py === y + 4 ? 1 : px === x ? 3 : d > .7 ? 3 : 4]); b.rect(x + 8, y + 1, 1, 4, r[0]); } for (let x = x0; x < x1; x++) { const y = Math.round(yf(x)); b.set(x, y, m[5]); b.set(x, y + 1, m[3]); b.set(x, y + 2, m[1]); }
}

/* колея в забое: шпалы лежат поперёк пола, дальний рельс у стены. Ближний — на переднем крае, он прикрывает ступни */
function railbed(b, x0, x1, hf, seed) { const m = HUE.iron, r = TIMB; for (let x = x0 + 3; x < x1 - 8; x += 15) { const y = WORLD_UP - Math.round(hf(x)), d = hash2(x, 1, seed) > .7 ? 1 : 0; for (let j = 0; j < 7; j++) b.rect(x + (j >> 1), y - 1 - j, 8, 1, r[j === 0 ? 5 : j > 5 ? 2 : 4 - d]); b.path([x, y - 1, x + 3, y - 7], r[1]); } for (let x = x0; x < x1; x++) { const y = WORLD_UP - Math.round(hf(x)); b.set(x, y - 9, m[5]); b.set(x, y - 8, m[3]); b.set(x, y - 7, m[1]); } }
function nearRail(f, x0, x1, hf) { const m = HUE.iron; for (let x = x0; x < x1; x++) { const y = WORLD_UP - Math.round(hf(x)); f.set(x, y - 2, m[5]); f.set(x, y - 1, m[3]); f.set(x, y, m[1]); } for (let x = x0 + 3; x < x1 - 8; x += 15) { const y = WORLD_UP - Math.round(hf(x)); f.rect(x - 1, y, 9, 3, (px, py) => TIMB[py === y ? 5 : 3]); f.rect(x - 1, y + 3, 9, 1, TIMB[0]); } }

/* ---------- фонари ---------- */
/* медная клетка с огнём внутри. kind: 0 — огонь, 1 — кристалл */
const pitLamp = kind => forged('lantern' + kind, () => { const b = new Buf(17, 25), c = MINE.copper, h = kind ? MINE.gem : FORGE_HOT, P = (p, q) => b.poly(p, q); b.ellipse(8, 2, 2, 2, c[3]); b.ellipse(8, 2, .7, .7, 0); P([5, 5, 12, 5, 15, 9, 2, 9], c[3]); P([8, 4, 12, 5, 15, 9, 9, 9], c[4]); b.rect(2, 9, 13, 1, c[1]); P([3, 10, 14, 10, 13, 19, 4, 19], kind ? h[2] : h[1]); P([5, 11, 12, 11, 11, 18, 6, 18], kind ? h[3] : h[2]); P([7, 12, 10, 12, 10, 17, 7, 17], kind ? h[5] : h[3]); for (const x of [3, 8, 13]) b.rect(x, 10, 1, 9, c[x === 13 ? 4 : 1]); b.rect(3, 19, 11, 2, c[3]); b.rect(3, 19, 11, 1, c[4]); b.rect(5, 21, 7, 1, c[1]); b.rect(7, 22, 3, 1, c[2]); return b.outline(EDGE).canvas(); });
/* крюк в стене или балке; len — длина цепи */
function hangLamp(b, x, y, len = 14, o = {}) { const m = HUE.iron; if (o.arm) { b.rect(x - o.arm * 13 - 2, y - 3, 4, 14, m[2]); b.rect(x - o.arm * 13 - 2, y - 3, 4, 1, m[4]); b.path([x - o.arm * 13, y, x + 1, y], m[2], 3); b.path([x - o.arm * 13, y - 1, x + 1, y - 1], m[4]); b.path([x - o.arm * 12, y + 9, x - o.arm * 3, y + 1], m[2], 2); } else { b.rect(x - 2, y - 2, 5, 3, m[2]); b.rect(x - 2, y - 2, 5, 1, m[4]); } MLAMP.push([x, y - WORLD_UP, len, hash2(x, y, 3) * 9, o.kind || 0, o.r || 0, o.stop]); }

/* ---------- гранёная кладка ---------- */
/* крупные блоки со скошенными углами: швы глубокие, у каждого камня одно пятно */
function facedWall(b, x0, x1, y1, y0, seed, o = {}) {
  const r = HUE.carve, lo = o.lo ?? 2, H = o.h || 26; let y = y1; for (let row = 0; y > y0; row++) { const h = H + (hash2(row, 1, seed) * 3 | 0) * 3, yT = y - h; let x = x0 - (hash2(row, 2, seed) * 60 | 0); while (x < x1) { const w = 46 + (hash2(x, row, seed) * 38 | 0), q = hash2(x, row, seed + 1), k = lo + (q > .8 ? 1 : q < .22 ? -1 : 0); for (let j = Math.max(0, y0 - yT); j < h; j++) for (let i = Math.max(0, x0 - x); i < w; i++) { const px = x + i, py = yT + j; if (px >= x1) break; if (o.clip && !o.clip(px, py)) continue; const ci = Math.min(i, w - 2 - i), cj = Math.min(j, h - 2 - j), ch = ci + cj < 4; let c = i === w - 1 || j === h - 1 || ch ? lo - 2 : ci + cj < 5 ? (j < h / 2 ? k + 1 : k - 1) : j < 2 ? k + 1 : i > w - 4 ? k + 1 : j > h - 4 || i < 2 ? k - 1 : k; if (c === k && vnoise(px / 15, py / 7, seed + 3) > .74) c = k + 1; b.set(px, py, pal(r, Math.max(0, c))); } x += w; } y = yT; }
}
/* медная насечка углом по камню: пояс высотой h */
function zigBelt(b, x0, x1, y, h, seed, o = {}) { const r = HUE.carve, c = MINE.copper, k = o.lo ?? 3; b.rect(x0, y, x1 - x0, h, wash(r, k, 24, 6, seed)); b.rect(x0, y, x1 - x0, 1, r[k + 3]); b.rect(x0, y + 1, x1 - x0, 1, r[k + 1]); b.rect(x0, y + h - 1, x1 - x0, 1, r[0]); b.rect(x0, y + h, x1 - x0, 2, r[1]); const p = o.p || 18, a = h - 7; for (let x = x0 + 1; x < x1 - 1; x++) { const u = Math.abs(((x % p) + p) % p - p / 2) / (p / 2), yy = Math.round(y + 3 + u * a), g0 = vnoise(x / 11, 1, seed) > .72; b.set(x, yy + 1, r[Math.max(0, k - 2)]); b.set(x, yy, g0 ? MINE.rust[2] : c[((x % p) + p) % p > p / 2 ? 4 : 3]); if (h > 13) b.set(x, yy + 4, r[Math.max(0, k - 2)]); } }
/* проём цвергов: верх сходится уступами, по кромке медь. fn — чем залит (0 — видна даль) */
function stepArch(b, x, base, w, h, seed, o = {}) {
  const r = HUE.carve, c = MINE.copper, hw = w / 2, cut = o.cut ?? w * .26, T = o.t ?? 11, D = (px, py) => { const X = Math.abs(px + .5 - x), Y = base - py - .5; return Math.max(X - hw, Y - h, (X - (hw - cut)) * .707 + (Y - (h - cut)) * .707); };
  for (let y = Math.floor(base - h - T - 2); y < base; y++) for (let px = Math.floor(x - hw - T - 1); px <= x + hw + T + 1; px++) { const e = D(px, y); if (e >= T) continue; const left = px < x;
    if (e < 0) { const low = base - y <= (o.low ?? 0); if (low) { b.set(px, y, r[base - y === o.low ? 6 : base - y === o.low - 1 ? 5 : (px + (base - y > o.low / 2 ? 11 : 0)) % 24 === 0 ? 1 : 3]); continue; } const s = left && e > -6 || e > -4 && base - y > h - cut ? (e > -2 ? 0 : 1) : -1; if (s >= 0) b.set(px, y, r[s]); else if (o.fill) b.set(px, y, o.fill(px, y, e)); else if (y >= 0 && y < b.h && px >= 0 && px < b.w) b.d[y * b.w + px] = 0; }
    else { const Y = base - y, top = Y > h - cut, seg = top ? Math.floor((px - x + 400) / 17) : Math.floor(Y / 19), jt = top ? (px - x + 400) % 17 < 1 : Y % 19 === 0, k = (left && !top ? 3 : 4) + (hash2(seg, left ? 1 : 2, seed) > .6 ? 1 : 0); b.set(px, y, e > T - 1.2 ? r[0] : jt ? r[1] : e < 1.4 ? r[left ? 2 : 6] : e > 3 && e < 4.6 ? (hash2(seg, 7, seed) > .8 ? MINE.rust[1] : c[top || !left ? 4 : 2]) : e > 4.6 && e < 5.6 ? r[1] : pal(r, k + (e > T - 3 && !left ? 1 : 0))); } }
  if (o.key !== 0) { const kw = o.kw ?? 11, y = base - h; b.poly([x - kw, y - T - 5, x + kw, y - T - 5, x + kw * .62, y + 7, x - kw * .62, y + 7], (px, py) => r[px < x - kw * .5 ? 3 : px > x + kw * .4 ? 6 : 5]); b.rect(x - kw, y - T - 5, kw * 2, 1, r[7]); b.path([x - kw, y - T - 4, x - kw * .62, y + 7, x + kw * .62, y + 7, x + kw, y - T - 4], r[0]); (o.sign || hammerSign)(b, x, y - T * .5 + 1, 1, c); }
}
/* молот — клеймо цвергов */
function hammerSign(b, x, y, s = 1, c = MINE.copper) { x = Math.round(x); y = Math.round(y); b.rect(x - 4 * s, y - 4 * s, 9 * s, 4 * s, c[1]); b.rect(x - 4 * s, y - 4 * s, 9 * s, 3 * s, c[3]); b.rect(x - 4 * s, y - 4 * s, 9 * s, s, c[4]); b.rect(x, y - s, s, 7 * s, c[3]); b.rect(x + s, y - s, s, 7 * s, c[1]); }
/* гранёный столп: восьмерик, перехваты, широкая подушка наверху */
function facedPost(b, x, base, w, h, seed, o = {}) {
  const r = o.r || HUE.carve, k = o.lo ?? 3, L = Math.round(x - w / 2), T = Math.round(base - h), face = u => u < .2 ? k - 2 : u < .34 ? k - 1 : u < .72 ? k : u < .88 ? k + 1 : k + 2; b.rect(L, T, w, h, (px, py) => { const u = (px - L + .5) / w, row = (base - py) / 30 | 0; return (base - py) % 30 < 1 ? r[Math.max(0, k - 3)] : r[clamp(face(u) + (vnoise(px / 9 + row * 7, py / 11, seed) > .74 ? 1 : 0), 0, 7)]; });
  const cap = (y, hh, ex, up) => { b.poly(up ? [L - ex, y, L + w + ex, y, L + w + ex, y + hh * .5, L + w + 1, y + hh, L - 1, y + hh, L - ex, y + hh * .5] : [L - 1, y, L + w + 1, y, L + w + ex, y + hh * .5, L + w + ex, y + hh, L - ex, y + hh, L - ex, y + hh * .5], (px, py) => r[clamp(k + (px < L + 2 ? -1 : px > L + w - 3 ? 2 : 1) - (py > y + hh - 2 ? 2 : 0), 0, 7)]); b.rect(L - (up ? ex : 1), y, w + (up ? ex : 1) * 2, 1, r[Math.min(7, k + 4)]); b.rect(L - ex, y + hh, w + ex * 2, 1, r[0]); };
  cap(T, 15, 6, true); cap(base - 13, 13, 5, false); if (o.belt !== 0) for (const u of o.belts || [.42]) { const y = Math.round(base - h * u); b.rect(L - 2, y, w + 4, 8, r[k]); b.rect(L - 2, y, w + 4, 1, r[k + 3]); b.rect(L - 2, y + 7, w + 4, 1, r[0]); for (let i = 0; i < w + 2; i++) { const z = Math.abs((i % 10) - 5); b.set(L - 1 + i, y + 1 + z, MINE.copper[i > w * .4 ? 4 : 3]); } }
}
/* столп-бородач: каменный цверг держит свод, коса бороды идёт до самого пола, кулаки сжимают её у груди. w — ширина тела */
function beardPost(b, x, base, w, h, seed, o = {}) {
  const r = o.r || HUE.carve, c = o.c || MINE.copper, s = w / 40, k = o.lo ?? 0, T = base - h, H = (h - 15 * s) / s, C = i => r[clamp(i + k, 0, 7)], P = (p, q) => b.poly(p.map((v, i) => i & 1 ? T + v * s : x + v * s), q), L = (p, q, t = 1) => b.path(p.map((v, i) => i & 1 ? T + v * s : x + v * s), q, t), R = (a, d, ww, hh, q) => b.rect(x + a * s, T + d * s, Math.max(1, Math.round(ww * s)), Math.max(1, Math.round(hh * s)), q), bt = base - 15 * s;
  /* плащ: ровные складки по бокам */
  b.rect(x - 20 * s, T + 40 * s, 40 * s, bt - T - 40 * s, (px, py) => { const u = (px + .5 - x) / s; return C(u < -18 ? 1 : u < -15 ? 2 : u < -13.6 ? 0 : u < 0 ? 2 : u < 13.6 ? 3 : u < 15 ? 1 : u < 18 ? 4 : 6); }); R(-20, 40, 1, H - 40, C(0));
  P([-24, 66, -23, 50, -17, 42, 17, 42, 23, 50, 24, 66], (px, py) => C(px < x - 14 * s ? 2 : px < x ? 3 : 4)); L([-23, 50, -17, 42, 17, 42, 23, 50], C(6)); R(-24, 66, 48, 2, C(0));
  /* борода: плетёная ёлочкой, книзу уже */
  const hw = y => y < 62 ? 13.5 : lerp(13.5, 7.5, smooth((y - 62) / (H - 74))); for (let y = 44 * s; y < (H - 5) * s; y++) { const Y = y / s, q = hw(Y) * (.95 + .05 * Math.cos(Y / 7 * TAU)); for (let i = Math.ceil(-q * s); i <= q * s; i++) { const u = i / s, m = (Y - Math.abs(u) * .62) / 8, t = m - Math.floor(m), e = q - Math.abs(u); b.set(x + i, T + y, C(e < 1.1 ? (u < 0 ? 1 : 0) : Math.abs(u) < .55 ? 1 : t < .15 ? 1 : (u < 0 ? 3 : 5) + (t < .42 ? 1 : 0) - (t > .86 ? 1 : 0))); } }
  { const y = H - 9, q = hw(y) + 1.6; R(-q, y, q * 2, 6, c[2]); R(-q, y, q * 2, 1, c[4]); R(q * .25, y + 1, q * .5, 2, c[5]); R(-q, y + 5, q * 2, 1, c[0]); R(-q, y, 1.6, 6, c[1]); }
  /* руки: рукав от плеча до согнутого локтя, оттуда предплечье к бороде, медный наруч у самого запястья, кулак в четыре пальца с большим поверх */
  for (const e of [-1, 1]) {
    const f = e > 0 ? 1 : 0, A = p => p.map((v, i) => i & 1 ? v : v * e); P(A([30, 91, 28, 99, 3, 99, 3, 94, 22, 94]), C(0)); P(A([16, 44, 23, 49, 27, 57, 29.6, 70, 30.2, 84, 28, 93, 23, 97, 14, 97, 14, 76, 18, 75, 18.4, 64, 15, 55]), C(0));
    P(A([16, 45.5, 22.4, 50, 26, 58, 28.6, 70.4, 29.2, 83.6, 27.2, 92, 22.6, 95.8, 15, 95.8, 15, 78, 19.2, 76.4, 19.6, 64, 16.4, 55]), C(2 + f * 2)); P(A(f ? [22.4, 50, 26, 58, 28.6, 70.4, 29.2, 83.6, 27.2, 92, 25.4, 91, 26.8, 82, 26, 70, 23.6, 58] : [28.6, 70.4, 29.2, 83.6, 27.2, 92, 22.6, 95.8, 15, 95.8, 15, 91, 22, 90, 25.6, 84]), C(f ? 6 : 1)); P(A([15, 78, 19.2, 76.4, 23, 79, 24, 82.6, 15, 82.4]), C(3 + f * 2));
    for (const q of [[19.6, 75, 23.4, 72, 26, 73], [19.8, 68, 23, 66.6], [20.6, 88, 24.4, 86.6, 26.4, 83.4]]) L(A(q), C(f ? 2 : 0));
    P(A([13.4, 76, 20.4, 75, 21.4, 97.6, 13.4, 97]), C(0)); P(A([14.4, 77, 19.6, 76, 20.4, 96.6, 14.4, 96]), C(3 + f * 2)); P(A(f ? [18, 76.4, 19.6, 76, 20.4, 96.6, 18.6, 96.4] : [18, 76.4, 19.6, 76, 20.4, 96.6, 18.6, 96.4]), C(f ? 7 : 1)); P(A([14.4, 77, 19.6, 76, 19.8, 79.4, 14.4, 80.2]), c[2 + f]); P(A([14.4, 92.8, 20.2, 93.4, 20.4, 96.6, 14.4, 96]), c[1 + f]); L(A([14.6, 77, 19.4, 76.2]), c[4]); L(A([14.6, 92.8, 20, 93.4]), c[2 + f]); { const q = A([15.6, 84, 17.2, 86.4, 15.6, 89]); L(q, C(f ? 2 : 0)); }
    P(A([13, 78, 3.4, 78, .8, 81, .8, 92.6, 3.2, 95.4, 13, 95.4, 15, 92.6, 15, 81]), C(0)); for (let i = 0; i < 4; i++) { const y = 79 + i * 4, o = i === 0 || i === 3 ? 1 : 0; P(A([1.8 + o, y + .4, 12.6, y, 14, y + 1.4, 14, y + 3, 1.8 + o, y + 3.2]), C(4 + f)); R(e > 0 ? 3 : -12, y, 9, 1, C(6 + f)); if (i) R(e > 0 ? 2 : -13, y - .8, 11, 1, C(1)); }
    P(A([13.4, 77.6, 8.4, 76.6, 5.4, 79, 6.6, 82.6, 10, 82.2, 13.6, 85]), C(0)); P(A([13.4, 78.6, 8.6, 77.6, 6.6, 79.2, 7.4, 81.6, 10.2, 81.2, 13.4, 83.6]), C(5 + f)); L(A([12.6, 78.6, 8.6, 77.8]), C(7));
  }
  /* лицо в глубине шлема */
  P([-15, 34, -17, 20, 17, 20, 15, 34, 13, 48, -13, 48], C(2)); P([2, 20, 17, 20, 15, 34, 13, 48, 6, 48], C(4)); P([-15, 21, 15, 21, 14, 26, -14, 26], C(0)); for (const e of [-10, 4]) { R(e, 25, 6, 6, C(0)); if (o.eye) { R(e + 1, 26, 4, 4, o.eye[2]); R(e + 1.6, 26.6, 2.6, 2.6, o.eye[4]); } else { R(e + 1, 26, 4, 4, C(2)); R(e + 1.6, 26.6, 2.6, 2.6, C(6)); } }
  P([-15, 31, -5, 31, -6, 37, -13, 38], C(3)); P([6, 31, 15, 31, 13, 38, 7, 37], C(5)); P([-3, 23, 3, 23, 6, 36, 4, 40, -4, 40, -6, 36], C(4)); P([1, 23, 3, 23, 6, 36, 4, 40, 1, 39], C(7)); L([-6, 36, -4, 40, 4, 40, 6, 36], C(0));
  /* усы двумя волнами поверх бороды */
  P([-1, 40, -10, 38, -19, 43, -23, 52, -21, 62, -16, 54, -9, 49, -1, 48], C(4)); P([1, 40, 10, 38, 19, 43, 23, 52, 21, 62, 16, 54, 9, 49, 1, 48], C(6)); L([-21, 62, -16, 54, -9, 49, 9, 49, 16, 54, 21, 62], C(0)); L([-10, 39, -18, 43, -22, 51], C(6)); L([10, 39, 18, 44, 22, 52], C(7)); L([-6, 44, -14, 47, -18, 53], C(2)); L([6, 44, 14, 47, 18, 53], C(4)); R(-5, 49, 10, 3, C(0));
  /* шлем: купол, гребень, медный обруч */
  P([-18, 20, -18, 11, -12, 2, 12, 2, 18, 11, 18, 20], C(4)); P([-18, 20, -18, 11, -12, 2, -6, 2, -10, 20], C(2)); P([9, 2, 12, 2, 18, 11, 18, 20, 12, 20], C(6)); P([-4, -2, 4, -2, 5, 20, -5, 20], C(5)); P([1, -2, 4, -2, 5, 20, 2, 20], C(7)); L([-5, 20, -4, -2], C(1)); R(-19, 16, 38, 5, c[2]); R(-19, 16, 38, 1, c[4]); R(-19, 20, 38, 1, c[0]); for (let i = -16; i < 17; i += 6) R(i, 17.6, 2, 2, c[5]);
  /* подушка под сводом и ступени */
  P([-23, -4, 23, -4, 19, 3, -19, 3], C(3)); b.rect(x - 27 * s, T - 12 * s, 54 * s, 9 * s, (px, py) => C(px < x - 18 * s ? 3 : px > x + 18 * s ? 6 : 5)); b.rect(x - 27 * s, T - 12 * s, 54 * s, 1, C(7)); b.rect(x - 27 * s, T - 4 * s, 54 * s, 1, C(0)); b.rect(x - 24 * s, bt, 48 * s, 15 * s, (px, py) => C(px < x - 17 * s ? 2 : px > x + 16 * s ? 5 : 4)); b.rect(x - 24 * s, bt, 48 * s, 1, C(7)); b.rect(x - 28 * s, base - 6 * s, 56 * s, 6 * s, C(3)); b.rect(x - 28 * s, base - 6 * s, 56 * s, 1, C(6)); hammerSign(b, x, bt + 6 * s, 1, c);
}

/* ---------- самоцветы ---------- */
/* одна грань за другой: тёмный бок, светлый, скошенная вершина, блик. a — куда растёт, градусы */
function shardAt(b, x, y, a, L, w, r, o = {}) {
  const c = Math.cos(a * RAD), s = Math.sin(a * RAD), P = (u, v) => [x + c * u - s * v, y + s * u + c * v], tip = L, sh = L - w * 1.15, h = w / 2, k = o.k || 0, C = i => r[clamp(i + k, 0, r.length - 1)], flat = l => l.flat(), lit = -s * .3 + (s < 0 ? 0 : 0), up = c >= 0 ? -1 : 1; /* освещённый бок — правый верхний */
  b.poly(flat([P(0, -h), P(sh, -h), P(tip, 0), P(sh, h), P(0, h)]), C(1)); b.poly(flat([P(0, up * h), P(sh, up * h), P(tip, 0), P(sh * .94, up * h * .1), P(0, up * h * .1)]), C(3)); b.poly(flat([P(0, up * h * .1), P(sh * .94, up * h * .1), P(sh * .9, -up * h * .55), P(0, -up * h * .55)]), C(2)); b.poly(flat([P(sh, up * h), P(tip, 0), P(sh * .94, up * h * .1)]), C(4)); b.path(flat([P(L * .12, up * h * .8), P(sh, up * h * .8)]), C(4)); if (w > 5) b.path(flat([P(L * .4, up * h * .45), P(L * .66, up * h * .45)]), C(5)); b.path(flat([P(0, -up * h), P(sh, -up * h), P(tip, 0)]), C(0));
}
/* друза: кристаллы веером из одной точки. a — середина веера */
function druse(b, x, y, n, seed, o = {}) {
  const R = rng(seed), r = o.r || MINE.gem, a0 = o.a ?? -90, sp = o.sp ?? 60, L = o.L || [14, 34], list = []; for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, l = lerp(L[1], L[0], Math.pow(Math.abs(u), 1.2)) * R.range(.7, 1.1); list.push([x + u * (o.w ?? 8) * R.range(.7, 1.2), y + Math.abs(u) * 2, a0 + u * sp + R.range(-7, 7), l, Math.max(3, l * R.range(.2, .3))]); } list.sort((p, q) => q[3] - p[3]); list.forEach(([px, py, a, l, w], i) => shardAt(b, px, py, a, l, w, r, { k: (o.k || 0) - (i < n * .3 ? 1 : 0) }));
}

/* ---------- утварь ---------- */
function pickAxe(b, x, base, lean = 10, o = {}) { const m = HUE.iron, a = lean * RAD, L = 27, tx = x + Math.sin(a) * L, ty = base - Math.cos(a) * L, c = Math.cos(a), s = Math.sin(a), P = (u, v) => [tx + u * c - v * s, ty + u * s + v * c]; b.path([x, base, tx, ty], TIMB[2], 3); b.path([x + 1, base, tx + 1, ty], TIMB[5]); b.poly([P(-12, 4), P(-7, -1), P(0, -3), P(7, -1), P(12, 4), P(6, 2), P(0, 1), P(-6, 2)].flat(), m[3]); b.path([P(-7, -1), P(0, -3), P(7, -1), P(11, 3)].flat(), m[5]); }
function spade(b, x, base, lean = -9) { const m = HUE.iron, a = lean * RAD, L = 30, tx = x + Math.sin(a) * L, ty = base - Math.cos(a) * L; b.path([x, base - 6, tx, ty], TIMB[2], 3); b.path([x + 1, base - 6, tx + 1, ty], TIMB[5]); b.rect(tx - 3, ty - 1, 8, 2, TIMB[4]); b.poly([x - 4, base - 10, x + 4, base - 10, x + 5, base - 3, x, base, x - 5, base - 3], m[3]); b.rect(x + 1, base - 9, 2, 6, m[5]); }
function pail(b, x, base, o = {}) { const c = MINE.copper; b.poly([x - 6, base - 10, x + 6, base - 10, x + 5, base, x - 5, base], (px, py) => c[px < x - 3 ? 1 : px < x + 2 ? 2 : 3]); b.rect(x - 6, base - 11, 13, 2, c[4]); b.rect(x - 6, base - 5, 12, 1, c[1]); b.path([x - 6, base - 10, x - 4, base - 16, x + 4, base - 16, x + 6, base - 10], HUE.iron[3]); if (o.ore) oreHeap(b, x, base - 9, 11, 5, 9); }
/* шкив и цепь на нём висят сами по себе; трубы — медные, на фланцах */
function pipe(b, pts, w, seed, o = {}) { const c = o.r || MINE.copper, h = w / 2; for (let i = 0; i + 3 < pts.length; i += 2) { const x0 = pts[i], y0 = pts[i + 1], x1 = pts[i + 2], y1 = pts[i + 3], v = Math.abs(x1 - x0) < Math.abs(y1 - y0), a = Math.min(v ? y0 : x0, v ? y1 : x1), L = Math.abs(v ? y1 - y0 : x1 - x0), put = (px, py) => { const u = v ? (px + .5 - x0 + h) / w : 1 - (py + .5 - y0 + h) / w, n = vnoise(px / 13, py / 13, seed) > .7; return n ? MINE.rust[u < .3 ? 0 : u < .75 ? 1 : 2] : c[u < .16 ? 0 : u < .4 ? 1 : u < .72 ? 2 : u < .9 ? 4 : 3]; }; if (v) b.rect(x0 - h, a - h, w, L + w, put); else b.rect(a - h, y0 - h, L + w, w, put); for (let q = a + 16; q < a + L - 8; q += o.step || 38) { if (v) { b.rect(x0 - h - 2, q, w + 4, 4, c[2]); b.rect(x0 - h - 2, q, w + 4, 1, c[4]); b.rect(x0 - h - 2, q + 3, w + 4, 1, c[0]); } else { b.rect(q, y0 - h - 2, 4, w + 4, c[2]); b.rect(q, y0 - h - 2, 1, w + 4, c[1]); b.rect(q + 3, y0 - h - 2, 1, w + 4, c[4]); } } } for (let i = 2; i < pts.length - 2; i += 2) { b.ellipse(pts[i], pts[i + 1], h + 2, h + 2, c[1]); b.ellipse(pts[i] + .4, pts[i + 1] - .4, h + .8, h + .8, c[2]); b.ellipse(pts[i] + 1, pts[i + 1] - 1.4, h * .5, h * .4, c[4]); } }

/* готовая деталь рудника: рисуется один раз, в тоне его камня */
const FORGED = {}, forged = (k, f) => FORGED[k] || (FORGED[k] = inTone(MINE.stone, f));
/* живое поверх росписи: фонари качаются на цепях, огни мерцают */
function drawLamps(X, Y, w, lamps = MLAMP, gleams = GLEAM) {
  const T = G.t; for (const [x, y, len, ph, kind, r, stop] of lamps) { const sx = X(x), sy = Y(y); if (sx < -110 || sx > w + 110 || sy < -90 || sy > V.h + 90) continue; const d = P.x - x, wind = Math.abs(d) < 30 && Math.abs(P.y - 30 - y - len) < 46 ? clamp(P.vx / 900, -.24, .24) : 0, s = swayOf(x, y, wind);
    // В нишах ход дужки ограничен щеками скобы. Свободный подвес остаётся прежним.
    const swing = Math.sin(T * 1.1 + ph) * .045 + s;
    const a = stop ? stop * Math.tanh(swing / stop) : swing;
    g.save(); g.translate(sx + .5, sy); g.rotate(a); if (len > 1) g.drawImage(pitChain(), 0, 0, 5, len, -2.5, 0, 5, len); g.drawImage(pitLamp(kind), -8.5, len - 2); g.restore(); const lx = x - Math.sin(a) * (len + 12), ly = y + Math.cos(a) * (len + 12); addLight(lx, ly, r || (kind ? 92 : 112), kind ? MINE.teal : MINE.lamp, (kind ? .78 : .9) + Math.sin(T * 7 + ph) * .04, kind ? .2 : .24); }
  for (const [x, h, r, c, a, glow, f] of gleams) { if (X(x) < -r || X(x) > w + r || Y(-h) < -r || Y(-h) > V.h + r) continue; addLight(x, -h, r, c, a + Math.sin(T * 6 + x * .3) * f, glow); }
}
/* фонарь, задетый плечом, раскачивается и сам затихает */
const SWAY = new Map(); function swayOf(x, y, push) { const k = x * 4099 + y | 0; let q = SWAY.get(k); if (!q) { if (!push) return 0; SWAY.set(k, q = { a: 0, v: 0, t: G.ft }); } const dt = clamp(G.ft - q.t, 0, .05); q.t = G.ft; q.v += (-26 * q.a - 1.3 * q.v + push * 60) * dt; q.a += q.v * dt; if (!push && Math.abs(q.a) + Math.abs(q.v) < .004) SWAY.delete(k); return q.a; }
const pitChain = () => forged('chain', () => { const b = new Buf(5, 420); linkUp(b, 2, 0, 420); return b.canvas(); });

/* ---------- настилы, перила, стены провала ---------- */
/* настил с глубиной: верх досок уходит от нас, спереди торцы и балка */
function deck(b, x0, x1, y, seed, o = {}) {
  const r = TIMB, dep = o.dep ?? 6; let i = 0; if (o.beam !== 0) beam(b, x0 - (o.over ?? 5), y + 9, x1 + (o.over ?? 5), y + 9, o.t || 8, seed + 3, { k: 3 });
  for (let x = x0; x < x1; i++) { const w = 8 + (hash2(i, 1, seed) * 6 | 0), k = (o.k ?? 5) + (hash2(i, 2, seed) > .66 ? 1 : 0) - (hash2(i, 3, seed) > .72 ? 1 : 0), z = Math.min(x + w, x1); for (let j = 1; j <= dep; j++) { const s = j * .34 | 0; b.rect(x + s, y - j, z - x, 1, r[clamp(k - (j > dep - 2 ? 1 : 0), 0, 7)]); b.set(z - 1 + s, y - j, r[2]); } b.rect(x, y, z - x, 4, (px, py) => r[clamp(px === z - 1 ? 0 : py === y ? k + 1 : k - 2, 0, 7)]); b.rect(x, y + 4, z - x, 1, r[0]); if (hash2(i, 5, seed) > .45) b.set(x + 3, y - 2, HUE.iron[5]); x = z; }
}
/* перила: столбики и два каната, провисших между ними */
function handrail(b, x0, x1, y, seed, o = {}) {
  const r = TIMB, st = o.step || 46, n = Math.max(1, Math.round((x1 - x0) / st)), H = o.h || 22, at = i => lerp(x0, x1, i / n), c = ['#3a2c1c', '#7c6340', '#a88c5c'].map(hex), k = o.k ?? 4; for (const [f, s] of [[.92, 4], [.5, 5]]) for (let i = 0; i < n; i++) for (let x = at(i); x < at(i + 1); x++) { const u = (x - at(i)) / (at(i + 1) - at(i)), Y = Math.round(y - H * f + Math.sin(u * Math.PI) * s); b.set(x, Y, c[(x + Y) % 3 ? 1 : 2]); b.set(x, Y + 1, c[0]); }
  for (let i = 0; i <= n; i++) { const x = Math.round(at(i)); b.rect(x - 2, y - H, 4, H + 2, (px, py) => r[clamp(k + (px === x + 1 ? 1 : px === x - 2 ? -2 : 0) - (py > y - 2 ? 1 : 0), 0, 7)]); b.rect(x - 3, y - H - 2, 6, 2, r[k + 2]); b.rect(x - 3, y - H, 6, 1, r[k - 3]); }
}
/* бок провала: скала от стены до рваного края. edge(y) — где она кончается; dir 1 — левая, −1 — правая */
function pitSide(b, wall, edge, y0, y1, dir, seed, o = {}) {
  const p = MINE.rock, lo = o.lo ?? 1.6; for (let y = Math.max(0, y0); y < y1; y++) { const z = Math.round(edge(y)); for (let x = wall; dir > 0 ? x < z : x > z; x += dir) { const e = Math.abs(z - x), X = x + (vnoise(x / 13, y / 13, seed) - .5) * 9, q = facet(X, y, 46, 34, seed + 1), d = Math.min(1, e / 90); let v = lo + (1 - d) * .7 + q.id * 1.4 - q.u * .9 - q.v * 1.2 - (q.e < .045 ? 1.2 : 0) + (q.v < -.28 && q.e < .14 ? .9 : 0); if (dir > 0) v += e < 2 ? 2.4 : e < 6 ? 1.2 : 0; else v += e < 2 ? .8 : e < 7 ? -.7 : 0; b.set(x, y, mix(mix(p[clamp(v | 0, 0, 6)], layerAt(x, y, foldAt(x), .3), .42), MINE.deep, o.dim ?? .24)); } }
}
/* лицо цверга-водостока: из раскрытого рта бьёт вода. s — масштаб, 1 — 64 точки в ширину */
function spoutFace(b, x, y, s, o = {}) {
  const r = o.r || HUE.carve, c = o.c || MINE.copper, k = o.lo ?? 0, C = i => r[clamp(i + k, 0, 7)], P = (p, q) => b.poly(p.map((v, i) => i & 1 ? y + v * s : x + v * s), q), L = (p, q, t = 1) => b.path(p.map((v, i) => i & 1 ? y + v * s : x + v * s), q, t), R = (a, d, w, h, q) => b.rect(x + a * s, y + d * s, Math.max(1, Math.round(w * s)), Math.max(1, Math.round(h * s)), q);
  P([-34, -30, -26, -40, 26, -40, 34, -30, 34, 34, 24, 44, -24, 44, -34, 34], C(1)); L([-34, 34, -34, -30, -26, -40, 26, -40, 34, -30], C(4), 2); L([34, -30, 34, 34, 24, 44, -24, 44, -34, 34], C(0), 2); P([-30, -28, -24, -36, 24, -36, 30, -28, 30, 32, 22, 40, -22, 40, -30, 32], C(2));
  P([-25, -8, -27, -20, -17, -34, 17, -34, 27, -20, 25, -8], C(4)); P([-25, -8, -27, -20, -17, -34, -8, -34, -14, -8], C(3)); P([13, -34, 17, -34, 27, -20, 25, -8, 17, -8], C(6)); P([-5, -39, 5, -39, 7, -8, -7, -8], C(5)); P([1, -39, 5, -39, 7, -8, 3, -8], C(7)); R(-28, -12, 56, 6, c[2]); R(-28, -12, 56, 1, c[4]); R(-28, -7, 56, 1, c[0]); for (let i = -24; i < 25; i += 8) R(i - 1, -10.6, 3, 3, c[5]);
  P([-24, -6, 24, -6, 22, 14, 14, 20, -14, 20, -22, 14], C(3)); P([4, -6, 24, -6, 22, 14, 14, 20, 6, 20], C(4)); P([-23, -6, 23, -6, 20, 1, 4, 3, 0, 1, -4, 3, -20, 1], C(1)); for (const e of [-16, 7]) { R(e, -1, 9, 8, C(0)); R(e + 2, 1, 5, 5, o.eye ? o.eye[3] : C(2)); if (o.eye) R(e + 3, 2, 3, 3, o.eye[5]); } P([-5, -4, 5, -4, 9, 10, 6, 15, -6, 15, -9, 10], C(5)); P([1, -4, 5, -4, 9, 10, 6, 15, 1, 14], C(7)); L([-9, 10, -6, 15, 6, 15, 9, 10], C(0));
  P([-2, 13, -14, 12, -25, 19, -33, 32, -25, 30, -17, 25, -14, 30, -14, 40, -20, 46, 20, 46, 14, 40, 14, 30, 17, 25, 25, 30, 33, 32, 25, 19, 14, 12, 2, 13], C(4)); P([2, 13, 14, 12, 25, 19, 33, 32, 25, 30, 17, 25, 14, 30, 14, 40, 20, 46, 6, 46, 6, 20], C(6)); L([-33, 32, -25, 30, -17, 25, -14, 30, -14, 40], C(0)); L([-25, 19, -14, 12.6, -3, 13], C(7)); L([25, 19, 14, 12.6, 3, 13], C(7)); L([-28, 27, -18, 19, -5, 17], C(1)); L([28, 27, 18, 19, 5, 17], C(3)); P([-12, 21, 12, 21, 13, 40, -13, 40], C(0)); P([-9, 24, 9, 24, 10, 40, -10, 40], hex('#0a0807')); P([-14, 38, 14, 38, 17, 46, -17, 46], C(5)); L([-14, 38, 14, 38], C(7)); L([-17, 46, 17, 46], C(0)); L([-13, 40, -13, 22, 13, 22], C(3));
}
/* пустой жёлоб: борт из досок, стянутый железом; вода бежит поверху */
function flumeArt(b, x0, y0, x1, y1, seed) { const n = Math.abs(x1 - x0), r = TIMB; for (let i = 0; i <= n; i++) { const u = i / n, x = Math.round(lerp(x0, x1, u)), y = Math.round(lerp(y0, y1, u)), j = i % 58; for (let d = 0; d < 14; d++) { const q = vnoise(i / 17, d / 3, seed); b.set(x, y + d, r[clamp((d === 0 ? 6 : d === 13 ? 0 : d === 6 ? 1 : d < 6 ? 4 : 3) + (q > .7 ? 1 : q < .26 ? -1 : 0) - (j === 0 ? 2 : 0), 0, 7)]); } if (j > 26 && j < 31) for (let d = -2; d < 16; d++) b.set(x, y + d, HUE.iron[j === 27 ? 2 : d === -2 ? 5 : 3]); } }
