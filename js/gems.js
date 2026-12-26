'use strict';
/* Рудник, правое крыло поверху: самоцветный грот и откаточный ход сквозь Фафнира. */

/* где путь оборван: вагонетка тут прыгает */
const GAPSA = [[1784, 1826], [2618, 2660]], GAPSB = [[2556, 2598]], inGap = (l, x) => l.some(q => x >= q[0] && x < q[1]);
const GEMT = ramp('#0d1c20 #163238 #234e54 #376f72 #5a9793 #94c5ba #dcf2e4'), GEMA = ramp('#241408 #472a10 #754818 #a86f28 #d49c44 #f0cb7c #fdf2cc'), GEMV = ramp('#171226 #2c2246 #4a386c #6e5794 #9880ba #c6b2de #f0e8fa'), GEMR = ramp('#22100f #451c1c #732e2c #a14a40 #cc7562 #eeab92 #fde6d6');
const GROTAIR = ramp('#0e1416 #162023 #202f33 #2d4246 #3f595c #577476 #749292 #9ab4b0');

/* исполинский кристалл: три видимые грани, скошенная вершина, внутри — следы роста уголком. a — куда растёт, градусы */
function giantShard(b, x, y, a, L, w, r, seed, o = {}) {
  const c = Math.cos(a * RAD), s = Math.sin(a * RAD), h = w / 2, tl = w * (o.tip ?? 1.05), v0 = o.v0 ?? (hash2(seed, 1, 5) - .5) * .5, m1 = -.36 + (hash2(seed, 2, 5) - .5) * .24, m2 = .38 + (hash2(seed, 3, 5) - .5) * .24, k = o.k || 0, root = o.root ?? 22, n1 = r.length - 1, haze = o.haze, ht = o.ht || 0;
  /* свет сверху справа: какая из боковых граней к нему повернута */
  const lat = -s * .55 + -c * .84, tA = 2.5 - lat * 1.5, tB = 2.5 + lat * 1.5, tM = 2.9 - Math.abs(lat) * .3, x0 = Math.floor(Math.min(x, x + c * L) - w), x1 = Math.ceil(Math.max(x, x + c * L) + w), y0 = Math.floor(Math.min(y, y + s * L) - w), y1 = Math.ceil(Math.max(y, y + s * L) + w);
  for (let py = Math.max(0, y0); py < Math.min(b.h, y1); py++) for (let px = x0; px < x1; px++) {
    const dx = px + .5 - x, dy = py + .5 - y, u = dx * c + dy * s, v = (-dx * s + dy * c) / h; if (u < -6 || v < -1 || v > 1) continue; const q = v < v0 ? (v0 - v) / (1 + v0) : (v - v0) / (1 - v0), end = L - q * tl; if (u > end) continue; if (o.clip && !o.clip(px, py)) continue;
    const f = v < m1 ? 0 : v < m2 ? 1 : 2, sh = L - tl * (f === 1 ? 1.02 - (Math.abs(v - v0)) * .16 : .98 + Math.abs(v) * .12), tip = u > sh; let t = f === 0 ? tA : f === 1 ? tM : tB;
    if (tip) t += f === 1 ? 1.3 : .9; else { const g0 = (u - (1 - q) * tl * .7) / (w * .5 + 9), n = vnoise(g0, f * 3 + 1, seed), n2 = vnoise(u / 46, v * 1.4 + f * 7, seed + 2); t += (n > .7 ? .8 : n < .24 ? -.8 : 0) + (n2 > .64 ? .7 : 0); const j = g0 - Math.floor(g0); if (!o.calm && j < .05 && n > .5) t += 1; }
    const eA = (v + 1) * h, eB = (1 - v) * h, r1 = Math.abs(v - m1) * h, r2 = Math.abs(v - m2) * h; if (eA < 1.3) t = lat > 0 ? .4 : 5.6; else if (eB < 1.3) t = lat > 0 ? 5.6 : .4; else if (!o.calm) { if (r1 < .8) t += lat > 0 ? .9 : 1.4; else if (r2 < .8) t += lat > 0 ? 1.4 : .9; } if (!o.calm && Math.abs(u - sh) < .8) t += 1.3; if (end - u < 1.4) t = 5.6;
    if (u < L * .16) t -= (1 - u / (L * .16)) * 1.2; let col = r[clamp((t + k) | 0, 0, n1)]; if (u < root) { const z = (u + 6) / (root + 6), nn = vnoise(px / 5, py / 5, seed + 4); if (nn > z * 1.25) continue; } if (haze) col = mix(col, haze, ht); b.set(px, py, col);
  }
}
/* отдельный срез породы у корня кристалла: он пророс сквозь камень */
function crust(b, x, y, w, seed, o = {}) { const r = o.r || MINE.rock, R = rng(seed); for (let i = 0; i < w / 7; i++) { const q = R.range(-.5, .5) * w, s = R.range(5, 12) * (1 - Math.abs(q) / w); boulderOf(b, x + q, y + R.range(0, 4), s * 1.7, s, R.int(1, 900), { r, moss: 0 }); } }

/* ---------- дали грота ---------- */
/* воздух: холодная дымка, сквозь неё — кристаллы, что выросли поперёк всей пещеры. Полотно смыкается по краям */
function gemFar(w, h, base, seed) {
  const b = new Buf(w, h), z = GROTAIR; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = lerp(vnoise(x / 120, y / 46, seed), vnoise((x - w) / 120, y / 46, seed), smooth(x / w)), v = 5.6 - Math.abs(y / base - .56) * 4.2 + (n - .5) * .9; b.d[y * w + x] = z[clamp(v | 0, 1, 6)]; }
  /* скала в глубине: занавес натёков, снизу гряда */
  for (let x = 0; x < w; x++) { const q = lerp(fbm(x / 60, 1, seed + 1, 3), fbm((x - w) / 60, 1, seed + 1, 3), smooth(x / w)), t = 40 + q * 150, d = base - 30 - lerp(fbm(x / 70, 3, seed + 1, 3), fbm((x - w) / 70, 3, seed + 1, 3), smooth(x / w)) * 110; for (let y = 0; y < t; y++) { const e = t - y, f = facet(x, y / 2.6, 17, 22, seed + 2); b.set(x, y, z[clamp((e < 2 ? 2 : 3) + (f.id > .66 ? 1 : 0) - (f.e < .06 ? 1 : 0), 0, 7)]); } for (let y = Math.round(d); y < h; y++) { const f = facet(x, y, 34, 24, seed + 3); b.set(x, y, z[clamp((y - d < 2 ? 5 : 4) - (f.id > .6 ? 0 : 1) - (f.e < .05 ? 1 : 0), 0, 7)]); } }
  const S = (X, Y, a, L, W2, r, i, ht) => { for (const o of [-w, 0, w]) if (X + o > -L && X + o < w + L) giantShard(b, X + o, Y, a, L, W2, r, i, { haze: z[5], ht, root: 0, calm: 1 }); };
  S(96, base + 10, -74, 470, 58, GEMT, 811, .62); S(420, base + 20, -118, 520, 70, GEMT, 812, .6); S(640, base, -66, 400, 48, GEMV, 813, .62); S(790, 60, 104, 330, 46, GEMT, 814, .64); S(300, 40, 68, 260, 40, GEMV, 815, .66); S(560, base + 10, -92, 250, 38, GEMT, 816, .56); S(210, base + 10, -100, 210, 34, GEMA, 817, .6); S(20, base, -58, 180, 30, GEMV, 818, .56); return b;
}
function gemMid(w, h, base, seed) {
  const b = new Buf(w, h), z = GROTAIR, dk = [MINE.deep, ...z.slice(0, 7)], S = (X, Y, a, L, W2, r, i, ht = .34, o = {}) => { for (const q of [-w, 0, w]) if (X + q > -L && X + q < w + L) giantShard(b, X + q, Y, a, L, W2, r, i, { haze: z[3], ht, root: 0, ...o }); };
  S(150, base + 12, -58, 560, 84, GEMT, 831); S(230, base + 10, -96, 300, 50, GEMT, 832, .3); S(96, base + 10, -112, 220, 38, GEMT, 833, .26); S(560, base + 14, -121, 470, 74, GEMV, 834); S(640, base + 10, -80, 270, 46, GEMV, 835, .3); S(500, base + 8, -72, 160, 32, GEMV, 836, .24); S(720, -14, 82, 300, 56, GEMT, 837); S(664, -10, 104, 190, 38, GEMT, 838, .3); S(372, -10, 96, 210, 40, GEMA, 839, .36); S(410, base + 6, -84, 120, 26, GEMA, 840, .22);
  for (let x = 0; x < w; x++) { const q = lerp(fbm(x / 54, 1, seed, 3), fbm((x - w) / 54, 1, seed, 3), smooth(x / w)), d = base - 14 - q * 74, t = lerp(fbm(x / 44, 5, seed, 3), fbm((x - w) / 44, 5, seed, 3), smooth(x / w)) * 96 - 10; for (let y = Math.round(d); y < h; y++) { const f = facet(x, y, 30, 21, seed + 3); b.set(x, y, dk[clamp((y - d < 2 ? 4 : 2.6) + f.id - f.v - (f.e < .05 ? 1 : 0) | 0, 0, 6)]); } for (let y = 0; y < t; y++) { const f = facet(x, y / 2, 15, 18, seed + 4); b.set(x, y, dk[clamp((t - y < 2 ? 1 : 2) + (f.id > .6 ? 1 : 0) - (f.e < .06 ? 1 : 0), 0, 6)]); } } return b;
}
/* ближний план: чёрные натёки и сталагмиты, между ними пусто */
function gemNear(w, h, base, seed) {
  const b = new Buf(w, h), r = MINE.dim.map(c => mix(c, hex('#1c3038'), .4)), P = (x, y0, y1, w0, w1, i) => { const n = Math.abs(y1 - y0), d = y1 > y0 ? 1 : -1; for (let j = 0; j < n; j++) { const u = j / n, q = lerp(w0, w1, Math.pow(u, .62)) * (.9 + vnoise(j / 17, 1, i) * .24), c = x + (vnoise(j / 40, 2, i) - .5) * 9; for (let px = Math.round(c - q); px < c + q; px++) { const v = (px - c) / q, f = facet(px, (y0 + j * d) / 2, 11, 16, i); b.set(px, y0 + j * d, r[clamp((v > .72 ? 4 : v > .2 ? 3 : v < -.7 ? 0 : 1.6) + f.id * .9 - (f.e < .07 ? 1 : 0) | 0, 0, 6)]); } } };
  P(70, 0, 330, 46, 3, 1); P(128, 0, 170, 26, 2, 2); P(24, 0, 210, 30, 2, 3); P(392, 0, 250, 38, 2, 4); P(446, 0, 130, 22, 2, 5); P(640, 0, 190, 34, 2, 6); P(70, base, base - 260, 52, 4, 7); P(124, base, base - 120, 30, 3, 8); P(410, base, base - 190, 44, 3, 9); P(350, base, base - 90, 26, 3, 10); P(620, base, base - 330, 50, 4, 11); P(668, base, base - 130, 28, 3, 12); b.rect(0, base - 8, w, h - base + 8, r[1]); return b;
}

/* ---------- самоцветный грот ---------- */
const grotL = y => { const h = WORLD_UP - y; return 1556 + (fbm(y / 62, 1, 976, 3) - .5) * 92 + (vnoise(y / 11, 2, 976) - .5) * 8 + Math.max(0, 470 - h) * .28 + Math.pow(smooth((h - 760) / 110), 2) * 170; };
const grotR = y => { const h = WORLD_UP - y; return 2136 + (fbm(y / 58, 3, 977, 3) - .5) * 84 + (vnoise(y / 11, 4, 977) - .5) * 8 - Math.max(0, 460 - h) * .2 - Math.pow(smooth((h - 750) / 110), 2) * 150; };
/* эстакада: настил на прогонах, рельсы, у обрывов — щепа и загнутые рельсы */
function trestle(b, x0, x1, at, gaps, seed) {
  const U = WORLD_UP, cuts = [x0, ...gaps.flat().filter(q => q > x0 && q < x1), x1]; for (let i = 0; i < cuts.length; i += 2) { const a = cuts[i], z = cuts[i + 1]; crossbar(b, a, z, x => U - at(x) + 8, 9, seed + i + 40, 4); crossbar(b, a, z, x => U - at(x) + 17, 5, seed + i + 60, 2); track(b, a, z, x => U - at(x), seed + i); for (const [e, d] of [[a, -1], [z, 1]]) { if (e === x0 || e === x1) continue; const y = U - at(e), R = rng(seed + e); for (let j = 0; j < 4; j++) { const l = R.range(5, 15), yy = y + 4 + j * 4; b.poly([e - d * 2, yy, e + d * l, yy + R.range(-1, 3), e - d * 2, yy + 4], TIMB[4 - (j & 1)]); b.path([e - d * 2, yy, e + d * l, yy + 1], TIMB[6]); } b.path(bend([[e - d * 2, y], [e + d * 5, y + 1], [e + d * 10, y + 6], [e + d * 12, y + 13]], false, 2), HUE.iron[4], 2); beam(b, e - d * 6, y + 14, e + d * 4, y + 34, 4, seed + e, { k: 3 }); } }
}
MINEPAINT.grot = (b, r) => {
  const U = WORLD_UP, f = U - M2, hi = x => U - r.hi(clamp(x, r.x0, r.x1 - 1)), ry = x => U - RAILA.at(x);
  /* кристаллы, что держат пещеру поперёк: растут из стен и пола, уходят за край кадра */
  giantShard(b, 1560, f - 6, -61, 420, 62, GEMT, 851, { root: 40 }); giantShard(b, 1622, f - 4, -84, 232, 40, GEMT, 852, { root: 26, k: -.4 }); giantShard(b, 2176, f - 60, -133, 392, 56, GEMV, 853, { root: 44 }); giantShard(b, 2118, f - 4, -108, 196, 36, GEMV, 854, { root: 26, k: -.3 }); giantShard(b, 1880, f - 2, -97, 168, 34, GEMA, 855, { root: 24 }); giantShard(b, 1914, f - 4, -70, 112, 24, GEMA, 856, { root: 18, k: -.4 }); giantShard(b, 1700, hi(1700) - 8, 74, 176, 38, GEMT, 857, { root: 30 }); giantShard(b, 1752, hi(1752) - 8, 98, 104, 25, GEMT, 858, { root: 22, k: -.4 }); giantShard(b, 1996, hi(1996) - 8, 106, 150, 34, GEMV, 859, { root: 28 });
  pitSide(b, 1488, grotL, U - 890, U - M2 + 2, 1, 861); pitSide(b, 2217, grotR, U - 880, U - M2 + 2, -1, 862);
  /* гряда у дальней стены */
  for (let x = 1500; x < 2204; x++) { const h = 20 + fbm(x / 34, 1, 863, 3) * 40 + Math.pow(Math.abs(x - 1850) / 350, 3) * 60; for (let y = Math.round(f - h); y < f; y++) { const q = facet(x, y, 24, 16, 864), d = y - f + h, v = 2.2 + q.id * 1.5 - q.u * .8 - q.v * 1.4 - (q.e < .07 ? 1.3 : 0) + (d < 2 ? 1.6 : 0) - (y > f - 12 ? .8 : 0); b.set(x, y, mix(mix(MINE.rock[clamp(v | 0, 0, 6)], layerAt(x, y, foldAt(x), .4), .25), hex('#20383c'), .22)); } }
  for (const [x, w] of [[1572, 64], [1634, 40], [2110, 46], [1886, 44], [1920, 26]]) crust(b, x, f - 6, w, 865 + x);
  druse(b, 1530, f - 60, 6, 871, { r: GEMT, a: -30, sp: 50, L: [16, 40] }); druse(b, 2176, f - 150, 6, 872, { r: GEMV, a: -150, sp: 46, L: [18, 44] }); druse(b, 1540, f - 250, 5, 873, { r: GEMT, a: 10, sp: 44, L: [14, 34] }); druse(b, 2160, f - 296, 5, 874, { r: GEMA, a: -170, sp: 40, L: [12, 30] });
  for (const [x, n, L, k] of [[1620, 5, 26, 0], [1820, 6, 34, 1], [1878, 4, 20, 1], [2050, 6, 32, 2], [1930, 4, 18, 2]]) druse(b, x, hi(x) - 4, n, 880 + x, { r: [GEMT, GEMA, GEMV][k], a: 90, sp: 46, L: [L * .5, L], w: 12 });
  /* быки цвергов и деревянные ноги под путём */
  for (const x of [1660, 1948]) stonePier(b, x, f - 2, Math.round(ry(x)) + 24, 42, 890 + x); for (const [x, s] of [[1548, 1], [1770, 2], [1840, 3], [2064, 4]]) bent(b, x, X => ry(X) + 22, f - 4, 900 + s, { sp: 13 });
  for (const x of [1660, 1948]) for (const d of [-1, 1]) { strut45(b, x + d * 21 - (d < 0 ? 1 : 0), d, Math.round(ry(x)) + 74, X => ry(X) + 22, x + d, 4, { t: 9 }); b.rect(x + (d > 0 ? 18 : -27), Math.round(ry(x)) + 79, 9, 4, (px, py) => HUE.carve[py < Math.round(ry(x)) + 80 ? 6 : 3]); } trestle(b, 1500, 2217, RAILA.at, GAPSA, 911);
  dirtFloor(b, 1488, 2216, () => M2, 921, { dep: 9 });
  /* внизу работали: леса у янтаря, стол огранщика, ящики с камнем */
  { const x = 1888; trestles(b, [[x - 40, 1], [x + 52, -1]], f - 30, f - 5, 931); deck(b, x - 50, x + 62, f - 43, 933, { t: 8 }); handrail(b, x - 46, x + 58, f - 48, 934, { h: 15, step: 34 }); pickAxe(b, x + 34, f - 48, 13); pail(b, x - 28, f - 48); }
  for (const [x, w, g0] of [[1810, 26, GEMA], [2124, 30, GEMV]]) { const y = f - 6; b.rect(x - w / 2, y - 14, w, 14, (px, py) => TIMB[(y - py) % 5 === 0 ? 1 : px > x + w / 2 - 4 ? 5 : 4]); b.rect(x - w / 2 - 1, y - 15, w + 2, 2, TIMB[6]); for (const s of [-1, 1]) b.rect(x + s * (w / 2 - 3) - 1, y - 14, 3, 14, HUE.iron[s > 0 ? 3 : 2]); for (let i = 0; i < w / 5; i++) shardAt(b, x - w / 2 + 4 + i * 5, y - 14, -90 + (hash2(i, x, 3) - .5) * 60, 7 + hash2(i, x, 4) * 6, 4, g0); }
  for (const [x, n, L, g0] of [[1516, 5, [8, 20], GEMT], [1990, 6, [9, 22], GEMV], [2092, 4, [6, 14], GEMV], [2196, 5, [8, 18], GEMV]]) druse(b, x, f - 5, n, 940 + x, { r: g0, L });
  for (const [x, h, q, c, a] of [[1600, 90, 150, '#5fc8c0', .6], [1690, 210, 130, '#5fc8c0', .4], [1888, 70, 110, '#f0b45c', .7], [2130, 110, 150, '#9a86d0', .55], [2010, 440, 130, '#9a86d0', .5], [1700, 440, 130, '#5fc8c0', .5], [1530, 40, 60, '#5fc8c0', .6], [2000, 24, 70, '#9a86d0', .6], [1838, 460, 90, '#f0b45c', .5]]) gleam(x, M2 + h, q, c, a, .12, .02);
  hangLamp(b, 1520, Math.round(f - 74), 8, { arm: 1 }); hangLamp(b, 1702, Math.round(ry(1702)) + 24, 30); hangLamp(b, 1994, Math.round(ry(1994)) + 24, 34); hangLamp(b, 1524, Math.round(ry(1524)) - 74, 10); hangLamp(b, 2182, f - 78, 10, { arm: -1 });
};

/* ---------- откаточный ход ---------- */
MINEPAINT.haul = (b, r) => {
  const U = WORLD_UP, hi = x => U - r.hi(clamp(x, r.x0, r.x1 - 1)), ry = x => U - RAILA.at(x), by = x => U - RAILB.at(x); minedWall(b, r, 961, { lo: 1.6, dim: .3 });
  oreVein(b, [[2230, ry(2230) - 54], [2310, ry(2310) - 40], [2400, ry(2400) - 58], [2470, ry(2470) - 44]], 6, 962, { dim: .25 }); oreVein(b, [[2830, ry(2830) - 30], [2900, ry(2900) - 6], [2980, ry(2980) - 34], [3090, ry(3090) - 26]], 8, 963, { dim: .2 });
  deepDrift(b, 2392, Math.round(ry(2392)) - 5, 46, 58, 964, { post: 5 }); lode(b, [[3040, ry(3040) - 10], [3074, ry(3074) - 34], [3112, ry(3112) - 60]], 17, 965);
  b.blit(fafBody(), FAFX, FAFY); pitDusk(b, r, { top: 24, side: 14, k: .5, e: .3 });
  /* между рёбрами свод держат рамы: под камень подбиты клинья, зазоров нет */
  for (const [x, s] of [[2538, 971], [2684, 972]]) { let y = 0; for (let i = -22; i <= 22; i++) y = Math.max(y, Math.round(hi(x + i)) + 2); frameSet(b, x, ry(x) - 5, y, s, { k: 4 }); for (let i = -24; i <= 24; i++) { const X = x + i, q = Math.round(hi(X)) - 4, n = Math.floor((i + 25) / 10), e = (i + 25) % 10; if (y > q) b.rect(X, q, 1, y - q, woodC(e === 9 ? 0 : e < 2 ? 4 - (n & 1) : 3 - (n & 1))); } }
  const HA = [[2216, U - 760], [2346, U - 758], [2450, U - 751]], HB = [[2816, U - 731], [2920, U - 727], [3116, U - 734]], la = cribwork(b, { x0: 2216, x1: 2450, y: HA, base: ry, seed: 991, k: 4, posts: [[2244, 981, { k: 5 }], [2346, 982], [2432, 983]], joints: [2346] }), lb = cribwork(b, { x0: 2816, x1: 3116, y: HB, base: ry, seed: 992, k: 4, posts: [[2832, 984], [3032, 985]], joints: [2920] });
  /* нижняя ветка уходит под верхнюю: та стоит на ногах */
  for (const [x, w] of [[2890, 8], [2918, 7]]) { upright(b, x + 6, ry(x) + 14, by(x + 6) - 6, 5, x, 2); upright(b, x, ry(x) + 14, by(x) - 6, w, 994 + x); b.rect(x - 7, Math.round(by(x)) - 7, 13, 4, (px, py) => MINE.stone[py < by(x) - 6 ? 6 : 3]); } railbed(b, 2216, 2620, RAILA.at, 995); railbed(b, 2660, 2874, RAILA.at, 996); railbed(b, 3000, 3096, RAILA.at, 997); railbed(b, 2860, 3000, RAILB.at, 998); trestle(b, 2868, 3002, RAILA.at, [], 999);
  /* тупик: упор с соломой, перевёрнутая вагонетка */
  { const x = 3098, y = Math.round(ry(x)); beam(b, x, y - 2, x - 2, y - 30, 7, 1001, { k: 4 }); beam(b, x + 8, y - 2, x - 2, y - 20, 5, 1002, { k: 3 }); b.rect(x - 9, y - 27, 9, 13, (px, py) => STRAW[clamp(2 + (hash2(px >> 1, py, 5) * 3 | 0), 0, 5)]); b.rect(x - 9, y - 22, 9, 2, HUE.iron[3]); }
  for (const [x, k] of [[2300, 12], [2552, 16], [2726, 16], [2790, 10], [2916, 12], [3066, 12]]) hangLamp(b, x, x < 2450 ? la(x) + 1 : x > 2816 ? lb(x) + 1 : Math.round(hi(x)) + 1, x < 2450 || x > 2816 ? k : k + 9); oreHeap(b, 2280, ry(2280) - 8, 38, 14, 1003, { poor: 1 }); pickAxe(b, 2320, ry(2320) - 8, -12); pail(b, 2812, ry(2812) - 8, { ore: 1 }); spade(b, 2796, ry(2796) - 8, 11); oreHeap(b, 3040, ry(3040) - 8, 34, 14, 1004);
};
/* Фафнир в толще: кости вокруг хода, череп над въездом, ближние рёбра и челюсть перед вагонеткой */
function fafInRock(f, M) {
  const w = f.w, H = f.h, body = fafBody(), near = fafNear(), head = fafHead(), hot = (x, y) => x >= 0 && y >= 0 && x < w && y < H;
  for (let j = 0; j < body.h; j++) for (let i = 0; i < body.w; i++) { const c = body.d[j * body.w + i]; if (!(c >>> 24)) continue; const x = FAFX + i, y = FAFY + j; if (!hot(x, y)) continue; const n = y * w + x, d = M.far[n]; if (!M.rock[n] || d < 5) continue; f.d[n] = mix(f.d[n], c, .84 * Math.min(1, Math.ceil((d - 5) / 4) / 3)); }
  /* порода вокруг черепа темнее: он выступает из неё */
  for (let j = 0; j < head.h; j++) for (let i = 0; i < head.w; i++) { if (!(head.d[j * head.w + i] >>> 24)) continue; for (const [dx, dy, t] of [[-4, 3, .3], [-2, 2, .3], [0, 4, .2]]) { const x = FAFX + i + dx, y = FAFY + j + dy; if (hot(x, y) && M.rock[y * w + x] && !(head.get(i + dx, j + dy) >>> 24)) f.d[y * w + x] = mix(f.d[y * w + x], MINE.deep, t); } }
  f.blit(head, FAFX, FAFY); for (let j = 0; j < near.h; j++) for (let i = 0; i < near.w; i++) { const c = near.d[j * near.w + i]; if (!(c >>> 24)) continue; const x = FAFX + i, y = FAFY + j; if (hot(x, y)) f.d[y * w + x] = M.rock[y * w + x] && M.far[y * w + x] > 6 && i > 300 ? mix(f.d[y * w + x], c, .8) : c; }
}
