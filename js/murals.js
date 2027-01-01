'use strict';
/* Усыпальница: росписи палат. У каждой своя картина за спиной, свой свет и своя даль в проёмах. */

/* огни, которые просто горят: [x, высота, радиус, цвет, сила, сияние, дрожь] */
const GLIM = [], glim = (x, h, r, c, a = .8, glow = .2, f = .06) => GLIM.push([x, h, r, c, a, glow, f]);
const WARM = '#ff9d4c', CHILL = '#5fa8d8';
/* слепая арка: поле стены утоплено, по краю клинья, у левого края и под сводом тень */
function blind(b, x, base, w, h, seed, o = {}) {
  const r = HUE.carve, hw = w / 2, rise = hw * (o.rise ?? .8), sp = base - h + rise, T = 9, lo = o.lo ?? 1; blocks(b, Math.round(x - hw), Math.round(x + hw), base, Math.round(base - h), seed, { lo, clip: (px, y) => (y > sp ? Math.abs(px + .5 - x) < hw : Math.hypot((px + .5 - x) / hw, (y + .5 - sp) / rise) < 1) });
  for (let y = Math.floor(base - h - T - 2); y < base; y++) for (let px = Math.floor(x - hw - T - 1); px < x + hw + T + 1; px++) {
    const e = y > sp ? Math.abs(px + .5 - x) - hw : (Math.hypot((px + .5 - x) / hw, (y + .5 - sp) / rise) - 1) * Math.min(hw, rise); if (e >= T) continue;
    if (e < 0) { const d = -e, s = y > sp ? (px < x ? d < 7 ? 2 : d < 11 ? 1 : 0 : d < 2 ? 1 : 0) : d < 6 ? 2 : d < 13 ? 1 : 0; if (s) { const c = b.get(px, y), k = r.indexOf(c); if (k > 0) b.set(px, y, r[Math.max(0, k - s)]); } continue; }
    if (y > sp) continue; const n = Math.max(7, Math.round(w * 1.65 / 13) | 1), a = Math.atan2((sp - y) / rise, (px + .5 - x) / hw) / Math.PI * n, i = Math.floor(a), t = a - i, key = i === n >> 1; b.set(px, y, t < .08 || e > T - 1.2 ? r[0] : e < 1.2 ? r[1] : pal(r, (px > x ? 4 : 3) + (i & 1) + (key ? 1 : 0) + (e > T - 3 && px > x - hw * .4 ? 1 : 0)));
  }
}
/* сумрак в углах: чем ближе к своду и к стенам, тем темнее, ступенями и без ряби */
function soot(b, x0, x1, y0, y1, fn) { for (let y = Math.max(0, y0 | 0); y < Math.min(b.h, y1); y++) for (let x = Math.max(0, x0 | 0); x < Math.min(b.w, x1); x++) { const i = y * b.w + x, c = b.d[i]; if (!(c >>> 24)) continue; const k = Math.round(clamp(fn(x, y), 0, .86) * 8) / 8; if (k > 0) b.d[i] = mix(c, TOMB.deep, k); } }
/* тень столпа на стене: ложится влево и книзу мягче */
const castL = (b, x, y0, y1, w = 9, k = .42) => soot(b, x - w, x, y0, y1, (px, y) => k * (1 - Math.pow((x - px) / w, 2) * .6) * (1 - Math.max(0, (y - y1 + 18) / 18) * .3));
/* углы палаты: под сводом и у торцевых стен. hi(x) — свод, lo(x) — пол */
const corners = (b, r, o = {}) => soot(b, r.x0 - 14, r.x1 + 14, WORLD_UP - r.top - 6, WORLD_UP - r.bot, (x, y) => { const h = WORLD_UP - y, u = 1 - (r.hi(clamp(x, r.x0, r.x1 - 1)) - h) / (o.top || 46), e = 1 - Math.min(x - r.x0, r.x1 - x) / (o.side || 26), n = (vnoise(x / 21, y / 12, 77) - .5) * .16; return Math.max(u * (o.k || .62), e * .42) + n * (u > 0 || e > 0 ? 1 : 0); });
/* верх пола, уходящий к стене: по нему ступают */
function floorTop(b, x0, x1, h, seed, dep = 5) { const y = WORLD_UP - h, r = HUE.carve; let nx = x0; for (let x = x0; x < x1; x++) { if (x >= nx) nx = x + 22 + (hash2(x, 3, seed) * 26 | 0); for (let d = 0; d < dep; d++) b.set(x, y - 1 - d, r[nx - x === 1 ? 2 : d === dep - 1 ? 2 : d === 0 ? 6 : 5]); b.set(x, y - dep - 1, r[0]); } }
/* каменная полка на кронштейнах: по ней ходят. h — где стоят ступни */
function sill(b, x0, x1, h, seed, o = {}) {
  const r = HUE.carve, y = WORLD_UP - h, a = x0 - LIP, z = x1 + LIP; for (let x = a + 8; x < z - 6; x += o.step || 34) { const k = Math.min(x, z - 13); b.poly([k, y + 8, k + 9, y + 8, k + 9, y + 12, k + 4, y + 20, k, y + 20], r[2]); b.rect(k + 6, y + 8, 3, 4, r[4]); b.path([k, y + 20, k + 4, y + 20, k + 9, y + 12], r[0]); b.rect(k, y + 8, 1, 12, r[1]); }
  b.poly([a + 4, y - 4, z - 4, y - 4, z, y + 1, a, y + 1], (x, py) => r[py < y - 2 ? 5 : 6]); b.rect(a, y + 1, z - a, 7, wash(r, 4, 24, 5, seed)); b.rect(a, y + 1, z - a, 1, r[7]); b.rect(a, y + 7, z - a, 1, r[1]); b.rect(a, y + 8, z - a, 2, r[0]); b.rect(a, y + 1, 2, 7, r[2]);
  const R = rng(seed); for (let x = a + R.int(18, 30); x < z - 10; x += R.int(26, 44)) { b.rect(x, y - 3, 1, 10, r[2]); b.set(x + 1, y + 2, r[6]); if (R() < .3) { b.rect(x - 3, y + 1, 5, 2, 0); b.poly([x - 3, y + 1, x + 2, y + 1, x, y + 3], r[2]); } }
}
/* три щита на стене и копья крест-накрест */
function trophy(b, x, y, seed) { const w = HUE.wood, m = HUE.iron; for (const s of [-1, 1]) { b.path([x - s * 19, y + 22, x + s * 17, y - 20], w[3], 2); b.path([x - s * 19 + 1, y + 21, x + s * 17 + 1, y - 21], w[5]); b.poly([x + s * 16, y - 19, x + s * 24, y - 29, x + s * 20, y - 17], m[5]); } const P = [PAINT.red, PAINT.blue, PAINT.ochre, PAINT.black], k = seed % 4; wallShield(b, x, y, 13, P[k], PAINT.bone, seed); }

/* ---------- лаз грабителей ---------- */
PAINTROOM.mouth = (b, r) => {
  const U = WORLD_UP, S = ramp('#0f0c0a #1c1611 #2b211a #3c2f24 #514130 #6a563f'), R = rng(5), y0 = U - F0;
  b.rect(r.x0 - 16, U - r.top - 6, r.x1 - r.x0 + 32, r.top - r.bot + 8, (x, y) => { const n = vnoise(x / 26, y / 13, 21) * .7 + vnoise(x / 8, y / 5, 22) * .3; return S[n > .66 ? 2 : n > .36 ? 1 : 0]; });
  /* пласты земли и камни в стене хода */
  for (const [h, k] of [[64, 3], [40, 2], [16, 3]]) for (let x = r.x0; x < 268; x++) { const y = U - Math.round(r.lo(x) + h + Math.sin(x / 23 + h) * 3); if (vnoise(x / 9, h, 5) > .3) { b.set(x, y, S[k]); b.set(x, y + 1, S[0]); } }
  for (let i = 0; i < 26; i++) { const x = R.range(r.x0 + 20, 262), h = R.range(r.lo(x) + 6, r.hi(x) - 8), w = R.range(7, 20); boulderOf(b, x, U - h, w, w * .62, R.int(1, 999), { r: S.concat([S[5], S[5]]).map(c => mix(c, S[1], .3)), moss: 0 }); }
  for (let i = 0; i < 12; i++) { const x = R.range(r.x0 + 34, r.x1 - 40); rootsUp(b, x, U - r.hi(x) - 4, R.range(18, 46), i * 7 + 3); }
  /* вскрытая кладка гробницы: край рваный по камням, по нему видно толщину стены */
  const cut = y => 262 + (hash2(y / 15 | 0, 3, 8) * 17 | 0) + ((y / 15 | 0) & 1) * 6 - (y > U - F1 - 20 ? 14 : 0); blocks(b, 244, 318, U - F1, U - 762, 31, { lo: 2, clip: (x, y) => x > cut(y) + 7 }); for (let y = U - 760; y < U - F1; y++) { const c = cut(y); b.rect(c, y, 7, 1, HUE.carve[(y + 3) % 15 === 0 ? 0 : 5]); b.set(c, y, HUE.carve[7]); b.set(c + 7, y, HUE.carve[0]); }
  /* крепь: рамы из брёвен уходят вниз по ступеням, за каждой — вторая, темнее */
  const frame = (x, w, dk) => { const f = q => U - Math.round(WAY1A.tread(q)), t = U - Math.round(Math.min(r.hi(x), r.hi(x + w))) + 3, k = HUE.wood, d = c => dk ? mix(c, S[0], .55) : c; for (const q of [x, x + w - 6]) { const y1 = f(q + 3); b.rect(q, t, 6, y1 - t, (px, y) => d(k[clamp((px === q ? 2 : px === q + 5 ? 5 : 4) - (vnoise(px, y / 9, q) > .78 ? 1 : 0), 0, 7)])); b.rect(q - 1, y1 - 2, 8, 2, d(S[3])); } b.rect(x - 7, t - 3, w + 14, 8, (px, y) => d(k[y === t - 3 ? 6 : y === t + 4 ? 1 : vnoise(px / 11, y, 6) > .7 ? 3 : 4])); b.rect(x - 7, t + 5, w + 14, 2, d(k[0])); if (!dk) { bind(b, x - 1, t + 6, 8); bind(b, x + w - 7, t + 6, 8); strut(b, [x + 6, t + 20, x + 18, t + 5], 3); strut(b, [x + w - 6, t + 20, x + w - 18, t + 5], 3); } };
  frame(76, 50, 1); frame(66, 58); frame(158, 48, 1); frame(148, 56); frame(236, 30, 1);
  /* дверной косяк: внешняя грань на свету, за ним луг */
  { const C = HUE.carve, L = hex('#c9cfae'); for (let y = y0 - 60; y < y0; y++) for (let x = r.x0 - 16; x < 74; x++) { const u = (x - 36) / 38, v = (y - y0 + 60) / 60, k = clamp(1 - u - Math.abs(v - .55) * .5, 0, 1); if (x >= 36 && k > .05) b.set(x, y, mix(b.get(x, y), L, Math.ceil(k * 4) / 4 * .34)); } for (let y = y0 - 60; y < y0; y++) for (let i = 0; i < 12; i++) b.set(24 + i, y, C[clamp((i < 3 ? 7 : i < 5 ? 6 : i > 9 ? 2 : 4) - (vnoise(i / 5, y / 9, 9) > .66 ? 1 : 0), 0, 7)]); b.rect(36, y0 - 60, 1, 60, C[0]); for (let i = 0; i < 3; i++) { rune9(b, 29, y0 - 46 + i * 13, i * 2 + 1, C[1]); } for (let i = 0; i < 6; i++) vine(b, 37 + i * 5, y0 - 60, 7 + hash2(i, 1, 3) * 17 | 0, i); }
  treadTop(b, WAY1A, r.x0 - 14, r.x1 + 14, 4); b.rect(r.x0 - 14, y0 - 5, 96, 6, 0); for (let x = r.x0 - 14; x < 268; x++) { const y = U - Math.round(WAY1A.tread(x)); for (let d = 0; d < 5; d++) b.set(x, y - 1 - d, S[d === 0 ? 5 : d < 3 ? 4 : 2]); }
  /* тот, кто копал: остался у стены, рядом заступ и потухший светоч */
  { const x = 206, f = U - Math.round(WAY1A.tread(206)) - 1, B = IVORY; b.capsule(x - 2, f - 14, 5.4, x + 4, f - 4, 5.4, hex('#241a12')); b.capsule(x - 1, f - 15, 3.6, x + 4, f - 6, 3.8, hex('#5a4328')); b.path([x - 4, f - 12, x + 5, f - 8], hex('#8a6a3c')); skull(b, x - 5, f - 22); b.path([x + 5, f - 3, x + 13, f - 8, x + 19, f - 1], B[2], 2); b.path([x - 5, f - 13, x - 9, f - 5, x - 3, f - 3], B[2], 2); b.path([x + 22, f - 30, x + 17, f], HUE.wood[4], 2); b.path([x + 23, f - 30, x + 18, f], HUE.wood[6]); b.poly([x + 19, f - 29, x + 27, f - 28, x + 28, f - 38, x + 24, f - 42, x + 19, f - 38], HUE.iron[3]); b.path([x + 24, f - 42, x + 28, f - 38, x + 27, f - 28], HUE.iron[5]); }
  corners(b, r, { top: 26, side: 2, k: .5 }); glim(40, F0 + 34, 128, '#cfd8c4', 1, .3, .02); glim(92, F0 + 20, 128, '#a9b6a4', .8, .16, .02); glim(180, F1 + 44, 112, '#8f9a8c', .42, .06, .02);
};
/* ---------- зал спящих ---------- */
const bayX = i => 314 + i * 116.34;
PAINTROOM.hall = (b, r) => {
  const U = WORLD_UP, f = U - F1, up = F1 + 88; blocks(b, r.x0 - 14, r.x1 + 14, f, U - r.top - 6, 11, { lo: 2 });
  for (let i = 0; i < 6; i++) { const x = Math.round(bayX(i) + 58), o = i === 2 || i === 4; blind(b, x, f, 88, 172, 60 + i, { lo: o ? 2 : 1 });
    if (o) { openArch(b, x, f, 66, 92, 80 + i, { low: 22 }); beltCourse(b, x - 43, x + 43, U - up - 12, 12, 90 + i, { runes: 1 }); shipSignBig(b, x, U - F1 - 131); }
    else if (i === 0) { trophy(b, x, U - F1 - 118, 1); beltCourse(b, x - 43, x + 43, U - F1 - 84, 12, 90, { runes: 1 }); tapestry(b, x, U - F1 - 74, 40, 54, 3); }
    else { berth(b, x, U - F1 - 18, 60, 32, 100 + i); berth(b, x, U - up - 2, 60, 32, 110 + i); }
  }
  for (const i of [1, 3, 5]) { const x = Math.round(bayX(i) + 58); layDead(b, x, U - up - 3, ['draugrOld', 'draugr2', 'draugrBand'][i >> 1], { flip: i === 3, dark: .3 }); candles(b, x - 34, f - 5, 3, i); candles(b, x + 36, f - 5, 2, i + 9); glim(x, F1 + 12, 62, WARM, .75, .2); }
  for (let i = 0; i <= 6; i++) { const x = Math.round(bayX(i)) - 13; castL(b, x, f - 164, f - 4, 10); column(b, x, f, 26, 164, 40 + i, { kinds: i & 1 ? ['knot', 'oct'] : ['oct', 'weave', 'knot'], moss: .15, wear: 2, cap: 1 }); } corners(b, r, { top: 54 }); floorTop(b, r.x0 - 14, r.x1 + 14, F1, 7);
  sconce(b, Math.round(bayX(1)) - 1, U - F1 - 74); sconce(b, Math.round(bayX(4)) - 1, U - F1 - 74); sconce(b, Math.round(bayX(6)) - 13, U - F1 - 74);
};
function shipSignBig(b, x, y) { const r = HUE.carve, L = [[-26, -4, -24, 6, -14, 12, 14, 12, 24, 6, 27, -7, 22, -10], [-24, 6, 24, 6], [0, 6, 0, -18], [-13, -17, 13, -17, 13, -1, -13, -1, -13, -17], [-18, 12, -21, 17], [-6, 12, -8, 17], [6, 12, 5, 17], [17, 12, 18, 17]]; for (const p of L) b.path(p.map((v, i) => i % 2 ? y + v + 1 : x + v + 1), r[4]); for (const p of L) b.path(p.map((v, i) => i % 2 ? y + v : x + v), r[0], 1); for (const q of [-15, -5, 5, 15]) { b.ellipse(x + q, y + 5, 3.4, 3.4, r[0]); b.ellipse(x + q + .5, y + 5.4, 2.4, 2.4, r[3]); } }

/* ---------- живое поверх росписи ---------- */
/* факелы, свечи и огни палат */
function drawGlims(X, Y, w) {
  const T = G.t; for (const [x, y, k] of SCONCES) { const sx = X(x); if (k < .03 || sx < -90 || sx > w + 90 || Y(y) < -60 || Y(y) > V.h + 90) continue; fireSm.put(sx - 1, Y(y) + 3, x * .7, k); addLight(x, y - 8, 104, WARM, .92 * k + Math.sin(T * 8 + x) * .05, .26); }
  for (const [x, h, r, c, a, glow, f] of GLIM) { if (X(x) < -r || X(x) > w + r || Y(-h) < -r || Y(-h) > V.h + r) continue; addLight(x, -h, r, c, a + Math.sin(T * 7 + x * .3) * f, glow); }
}

/* ---------- большая лестница ---------- */
/* пол по ступеням: у каждой светлая кромка и щека в тени */
function treadTop(b, way, x0, x1, dep = 5) { const r = HUE.carve; for (let x = x0; x < x1; x++) { const y = WORLD_UP - Math.round(way.tread(x)); for (let d = 0; d < dep; d++) b.set(x, y - 1 - d, r[d === dep - 1 ? 2 : d ? 5 : 6]); b.set(x, y - dep - 1, r[0]); } }
/* Большой каменный змей (wyrm.js) висит волной вдоль всей лестницы: хвост опущен к плите наверху, тело проходит то за столбами, то перед ними,
   у последнего столба шея делает виток, и голова встречает тех, кто спускается. Лепится зеркально: в усыпальнице резьба освещена слева.
   Тело — роспись, а голова живёт отдельно: когда плита наверху просела, камень открывает пасть (drawSnake) */
const SSK = 2.3, SSW = 1666, SNAKE = { M: null, gx: 1577, gy: 0, dull: null, hot: ramp('#7a1408 #c8300c #ff6a1e #ffc04a #fff4c0'), key: '', cv: null, b: null };
function snakePaint() {
  const C = HUE.carve, on = (r, t) => C.map((c, i) => mix(c, r[clamp(Math.round(i / 7 * (r.length - 1)), 0, r.length - 1)], t)), M = SNAKE.M || (SNAKE.M = {}); SNAKE.dull = ramp('#1a0b0a #371411 #5a2019 #7d3626 #ab6646');
  const R = { s: C.slice(), m: C.map((c, i) => C[Math.max(0, i - 1)]), b: on(IVORY, .28), f: on(PAINT.red, .62), r: on(PAINT.red, .4), h: on(IVORY, .5), t: IVORY.slice(), v: ramp('#0c0708 #1d0d0d #3a1614 #5e221b #7e3026 #9a4433'), tg: on(PAINT.red, .85), k: ramp('#08090b #0f1214 #181d20 #232a2e'), e: Object.assign(SNAKE.dull.slice(), { lit: true }), p: Object.assign(ramp('#0a0303'), { lit: true }), l: Object.assign(ramp('#d89a72'), { lit: true }) };
  for (const n in R) if (M[n]) VMAT[M[n]] = R[n]; else M[n] = vmat(R[n]); return M;
}
const snakeHead = (G0, jaw) => ({ k: SSK, G: G0, hd: -9 * RAD, yaw: 24 * RAD, roll: 0, jaw, lid: .95, fr: .42, tongue: .8, look: [.3, .2], M: SNAKE.M, stone: true, z0: 0 }), SNAKEJAW = [.56, 1];
function stairWyrm(b, line, cols) {
  const U = WORLD_UP, M = snakePaint(), C = HUE.carve, f2 = U - F2, w = 660, h = 420, top = f2 - 340, F = new Buf(w, h), X = x => SSW - x, Y = y => y - top; SNAKE.gy = -F2 - 98; SNAKE.key = '';
  const c = snakeHead([X(SNAKE.gx), Y(f2 - 98)], SNAKEJAW[0]), J = q => [c.G[0] + q * Math.cos(c.yaw) * Math.cos(c.hd) * SSK, c.G[1] + q * Math.cos(c.yaw) * Math.sin(c.hd) * SSK, q * Math.sin(c.yaw) * SSK];
  const neck = [[1604, f2 - 99, -14], [1617, f2 - 83, -20], [1615, f2 - 62, -28], [1598, f2 - 49, -36], [1574, f2 - 52, -44], [1553, f2 - 66, -50]].map(q => [X(q[0]), Y(q[1]), q[2]]), body = []; for (let x = 1532; x > 1124; x -= 14) body.push([X(x), Y(line(x)), -54]);
  const tail = [[1108, 72], [1092, 62], [1083, 46], [1086, 29], [1100, 17], [1114, 13]].map(([x, d]) => [X(x), Y(U - WAY1B.at(x) - d), -54]);
  const P = wyPath([J(-5), J(-10), ...neck, ...body, ...tail]), L = P.len / SSK, girth = u => { const q = smooth(u / 24), t = 1 - Math.pow(clamp((u - L * .52) / (L * .48), 0, 1), 1.5) * .86; return [lerp(4.5, 6, q) * t, lerp(4.5, 5.8, q) * t, lerp(4.8, 6, q) * t]; }, turn = u => -Math.PI * smooth((u - 11) / 30), S = wyBody(P, SSK, girth, turn);
  const uAt = x => { for (let u = L; u > 0; u -= .5) if (SSW - S.at(u).x > x) return u; return 0; }, uNeck = (() => { for (let u = 14; u < 80; u += .25) if (SSW - S.at(u).x < 1566) return u; return 40; })(), rest = cols.map(uAt);
  /* гребень на спине сбит там, где стоят свечи; краска осталась пятнами */
  const o = { twist: turn, fin: u => rest.some(q => Math.abs(u - q) < 6.6) ? 0 : 4.4 * smooth((u - 1) / 6) * (1 - smooth((u - L + 34) / 26) * .75), v: .35, scale: 3.9, df: 34, plate: 3.2, hi: 3.7, dark: .6, mat: (r, i) => vnoise(i / 3.4, r / 1.6, 58) > .7 ? M.r : 0 };
  const lay = (parts, head) => { volBegin(F); for (const [a, z] of parts) wyTrunk(c, S, a, z, o); if (head) wyHead(c); };
  /* трещины бегут по чешуе */
  const cracks = () => { for (const [u, f, d] of [[46, 40, 1], [77, 120, -1], [104, 30, 1], [139, 80, -1], [171, 20, 1], [196, 100, -1], [33, 150, 1]]) { const p = []; for (let i = 0; i < 6; i++) p.push(S(u + i * .9 * d + (hash2(i, u, 3) - .5) * 1.6, (f + i * 15) * RAD, .4)); volLine(p, M.s, 0, 2.4); volLine(p.map(q => [q[0] - 1, q[1], q[2]]), M.s, 5.4, 2.2); } };
  const paint = () => { const D = F.d; for (let i = 0; i < w * h; i++) { const m = VOL.m[i]; if (!m) continue; const x = i % w, y = i / w | 0; if ((m === M.f || m === M.r) && vnoise(x / 6, y / 5, 31) > .6) D[i] = C[clamp(VOL.v[i] - .4 | 0, 0, 7)]; else if ((m === M.s || m === M.m) && vnoise(x / 11, y / 6, 32) > .8 && VOL.v[i] > 2.6) D[i] = mix(D[i], HUE.moss[clamp(VOL.v[i] - 1 | 0, 0, 4)], .38); } };
  /* тело под головой пишется без неё, но её тень на шее остаётся */
  lay([[0, L]], false); cracks(); volLight({ gap: 4 }); volPut(F); paint(); const bare = F.d.slice(), Z0 = VOL.z.slice(0, w * h); F.d.fill(0); lay([[0, L]], true); cracks(); volLight({ gap: 4 }); volPut(F); paint(); const D = F.d; for (let i = 0; i < w * h; i++) if (VOL.m[i] && VOL.z[i] > Z0[i] + .01) D[i] = bare[i]; F.outline(EDGE);
  const M0 = new Uint8Array(w * h), H0 = new Uint8Array(w * h); lay([], true); for (let i = 0; i < w * h; i++) H0[i] = VOL.m[i] ? 1 : 0; lay([[0, uNeck], ...rest.map((u, i) => [uAt(cols[i] + 27), uAt(cols[i] - 27)])], false); for (let i = 0; i < w * h; i++) M0[i] = VOL.m[i] ? 1 : 0;
  return { eye: [SSW - c.eye[0], c.eye[1] + top], put(front) {
    const near = i => M0[i] || M0[i - 1] || M0[i + 1] || M0[i - w] || M0[i + w], in1 = (x, y) => x > 0 && y > 0 && x < w - 1 && y < h - 1, is = (x, y) => { if (!in1(x, y)) return false; const i = y * w + x; return !!D[i] && (!front || !!near(i)); }, any = (x, y) => is(x, y) || front && in1(x, y) && !!H0[y * w + x];
    /* тень от резьбы на стену и столб: свет сверху слева */
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const wx = SSW - x, wy = y + top; if (is(x, y) || front && D[y * w + x] && Math.abs(wx - 1546) > 13) continue; let k = 0; for (let j = 1; j < 8; j++) if (any(x + Math.round(j * .55), y - j)) { k = j < 4 ? .55 : .3; break; } if (k) { const q = b.get(wx, wy); if (q) b.set(wx, wy, mix(q, TOMB.deep, k)); } }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (is(x, y)) { const c = D[y * w + x], wx = SSW - x, wy = y + top; b.set(wx, wy, c >>> 24 === 255 ? c : mix(b.get(wx, wy) || TOMB.deep, TOMB.deep, .72)); }
    if (!front) return; /* кто-то ставил змею свечи на спину: воск стёк по чешуе */
    const W3 = ramp('#6b5d40 #98875f #c4b387 #e8dcb6'); for (const x0 of cols) { const ys = []; for (let i = -14; i < 15; i++) { const x = SSW - x0 - i; let y = 0; while (y < h && !(D[y * w + x] >>> 24 === 255 && M0[y * w + x])) y++; ys.push(y + top); } for (let i = 2; i < 27; i++) { const x = x0 - 14 + i, y = ys[i], d = 2 + Math.round(vnoise(x / 2.3, 1, x0) * 8 * (1 - Math.abs(i - 14) / 15)); for (let j = -1; j < d; j++) b.set(x, y + j, W3[j < 0 ? 3 : j === d - 1 ? 1 : j < 2 ? 3 : 2]); } for (const [q, n] of [[4, 5], [8, 9], [13, 6], [17, 11], [21, 7], [25, 4]]) { const x = x0 - 14 + q, y = ys[q]; b.rect(x, y - n, 2, n, W3[2]); b.rect(x, y - n, 1, n, W3[3]); CANDLES.push([x + 1, y - n - U]); } glim(x0, U - ys[14] + 12, 104, WARM, .9, .26); }
  } };
}
/* голова: лепится заново, только когда челюсть или глаз сдвинулись */
const SNH = { w: 132, h: 104, x: 64, y: 56 };
function drawSnake(X, Y, w, open, glow) {
  const x = X(SNAKE.gx); if (!SNAKE.M || x < -90 || x > w + 90) return; const j = Math.round(open * 24), e = Math.round(glow * 8), key = j + '/' + e;
  if (SNAKE.key !== key) { SNAKE.key = key; const b = SNAKE.b || (SNAKE.b = new Buf(SNH.w, SNH.h)); b.clear(); SNAKE.hot.forEach((c, i) => { VMAT[SNAKE.M.e][i] = mix(SNAKE.dull[i], c, e / 8); }); volBegin(b); wyHead(snakeHead([SNH.x, SNH.y], lerp(SNAKEJAW[0], SNAKEJAW[1], j / 24))); volLight({ gap: 4 }); volPut(b); b.outline(EDGE); b.mirror(SNH.w / 2); SNAKE.cv = b.canvas(SNAKE.cv); }
  g.drawImage(SNAKE.cv, x - (SNH.w - SNH.x), Y(SNAKE.gy) - SNH.y);
}
let WYRM_EYE = null; const SB = 104, SBn = 6, stairC = i => 1026 + SB * (i + .5);
PAINTROOM.stair = (b, r) => {
  const U = WORLD_UP, at = WAY1B.at, C = HUE.carve; blocks(b, r.x0 - 14, r.x1 + 14, U - F2 + 4, U - r.top - 6, 210, { lo: 2, clip: (x, y) => y < U - at(x) + 4 });
  /* пролёты спускаются вслед за ступенями: в каждом утопленное поле и пояс рун у основания */
  for (let i = 0; i < SBn; i++) { const c = stairC(i), a = c - SB / 2 + 13, z = c + SB / 2 - 13, h = at(c) + 116; for (let x = Math.round(a); x < z; x++) { const u = (x - c) / ((z - a) / 2), t = U - Math.round(h + 24 * Math.sqrt(Math.max(0, 1 - u * u))), f = U - Math.round(at(x)) + 3, e = Math.min(x - a, z - x); for (let y = t - 7; y < t; y++) { const k = (Math.floor((x - a) / 11) & 1) + 3; b.set(x, y, C[y === t - 7 ? 0 : (x - Math.round(a)) % 11 === 0 ? 1 : y === t - 1 ? 1 : k + (y === t - 6 ? 2 : 0)]); } for (let y = t; y < f; y++) { const q = b.get(x, y), k = C.indexOf(q); if (k > 0) b.set(x, y, C[Math.max(0, k - 1)]); } soot(b, x, x + 1, t, f, (px, y) => Math.max(.56 - (y - t) / 34, x - a < 12 ? .5 - (x - a) / 24 : 0)); for (let y = f - 24; y < f - 13; y++) b.set(x, y, C[y === f - 24 ? 6 : y === f - 14 ? 0 : 3]); b.set(x, f - 13, C[0]); }
    for (let x = Math.round(a) + 7; x < z - 5; x += 10) { const y = U - Math.round(at(x)) - 18; rune9(b, x + 1, y, x % 9, C[5]); rune9(b, x, y, x % 9, C[0]); } }
  const line = x => U - at(x) - 66 - Math.sin((x - 1026) / SB * Math.PI) * 17, wy = stairWyrm(b, line, [1026 + SB * 2, 1026 + SB * 4]); wy.put(false);
  for (let i = 1; i < SBn; i++) { const x = 1026 + SB * i, y = U - Math.round(at(x)) - 2, h = Math.round(at(stairC(i - 1)) + 122 - at(x)); castL(b, x - 12, y - h, y - 4, 11); column(b, x - 12, y, 24, h, 410 + i, { kinds: i & 1 ? ['oct', 'knot'] : ['weave', 'oct'], moss: .12, wear: 2, cap: 1 }); }
  wy.put(true); WYRM_EYE = [wy.eye[0], wy.eye[1] - U];
  treadTop(b, WAY1B, r.x0 - 14, r.x1 + 2); for (const i of [1, 3]) { const x = 1026 + SB * i; sconce(b, x - 2, U - Math.round(at(x)) - 82); }
  sill(b, 1270, 1318, 593, 77, { step: 30 });
  /* ложе камня над верхней площадкой */
  { const x = 1064, y = U - F1 - 98; b.rect(x - 27, y + 14, 56, 9, wash(C, 4, 15, 5, 5)); b.rect(x - 27, y + 14, 56, 1, C[7]); b.rect(x - 27, y + 22, 56, 1, C[0]); for (const q of [-24, 19]) { b.poly([x + q, y + 23, x + q + 8, y + 23, x + q + 3, y + 38, x + q, y + 38], C[2]); b.path([x + q + 8, y + 23, x + q + 3, y + 38], C[5]); } }
  soot(b, r.x0 - 14, r.x1 + 14, U - r.top - 6, U - F2, (x, y) => { const h = U - y, u = 1 - (r.hi(clamp(x, r.x0, r.x1 - 1)) - h) / 34; return u * .6; }); glim(1620, F2 + 40, 112, WARM, .6, .14);
};
/* ---------- зал свечей ---------- */
PAINTROOM.candle = (b, r) => inTone(TOMB.warm, () => {
  const U = WORLD_UP, f = U - F2, c = 1712; blocks(b, r.x0 - 14, r.x1 + 14, f, U - r.top - 6, 230, { lo: 1 }); blind(b, c, f, 104, 128, 231, { lo: 2 });
  /* солнечное колесо над огнём */
  { const y = f - 82, C = HUE.carve; b.ellipse(c, y, 31, 31, C[0]); b.ellipse(c, y, 29, 29, wash(C, 4, 12, 9, 4)); b.ellipse(c, y, 24, 24, C[1]); b.ellipse(c, y, 22.6, 22.6, wash(C, 3, 12, 9, 5)); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, q = [Math.cos(a), Math.sin(a)]; b.path([c + q[0] * 8, y + q[1] * 8, c + q[0] * 23, y + q[1] * 23], C[1], 2); b.path([c + q[0] * 8 + 1, y + q[1] * 8, c + q[0] * 23 + 1, y + q[1] * 23], C[5]); } b.ellipse(c, y, 8.5, 8.5, C[0]); b.ellipse(c, y, 7, 7, C[5]); b.ellipse(c, y, 3, 3, C[1]); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + .1; b.set(c + Math.cos(a) * 26.5, y + Math.sin(a) * 26.5, C[1]); b.set(c + Math.cos(a) * 26.5 + 1, y + Math.sin(a) * 26.5, C[7]); } }
  /* полки в три яруса, на них срослись сотни огарков */
  const shelfW = (x0, x1, h, s, n) => { const y = f - h; b.rect(x0, y, x1 - x0, 5, wash(HUE.carve, 4, 17, 5, s)); b.rect(x0, y, x1 - x0, 1, HUE.carve[7]); b.rect(x0, y + 4, x1 - x0, 1, HUE.carve[0]); b.rect(x0 + 2, y + 5, x1 - x0 - 4, 2, HUE.carve[0]); waxHeap(b, (x0 + x1) / 2, y, x1 - x0 - 2, n, s); };
  for (const [a, z] of [[1652, 1674], [1752, 1772]]) { shelfW(a, z, 26, a, 3); shelfW(a, z, 54, a + 1, 3); shelfW(a, z, 82, a + 2, 3); } waxHeap(b, 1682, f - 5, 18, 4, 5); waxHeap(b, 1744, f - 5, 16, 3, 6);
  liftFrame(b, F2, 128); floorTop(b, r.x0 - 14, r.x1 + 14, F2, 9); glim(1662, F2 + 66, 110, WARM, .8, .24); glim(1764, F2 + 62, 100, WARM, .7, .2); glim(c, F2 + 84, 120, '#ffb866', .6, .14);
});
/* шахта подъёмника: брусья, по которым ходит платформа */
const LIFT = { x0: 1774, x1: 1838 };
function liftFrame(b, h, up) { const y = WORLD_UP - h, w = HUE.wood; b.rect(LIFT.x0, y - up, LIFT.x1 - LIFT.x0, up, (x, py, c) => { const u = Math.abs(x - 1806) / 32; return u > .94 ? c : mix(HUE.carve[(x - LIFT.x0) % 16 === 0 || (y - py) % 22 === 0 ? 0 : 1], TOMB.deep, .3); }); for (const x of [LIFT.x0, LIFT.x1 - 6]) { pole(b, x, y - up, y, 6); for (let q = y - up + 9; q < y; q += 26) { b.rect(x - 1, q, 8, 3, HUE.iron[2]); b.rect(x - 1, q, 8, 1, HUE.iron[4]); } } b.rect(LIFT.x0 - 6, y - up, 76, 7, w[4]); b.rect(LIFT.x0 - 6, y - up, 76, 1, w[6]); b.rect(LIFT.x0 - 6, y - up + 6, 76, 1, w[1]); }

/* ---------- провал ---------- */
PAINTROOM.chasm = (b, r) => {
  const U = WORLD_UP, f = U - F4, T = TOMB.blue, H8 = T; /* боковые стены: гранёные уступы, к середине обрываются */
  const side = (dir) => { const x0 = dir > 0 ? r.x0 - 14 : r.x1 + 14; for (let i = 0; i < 26; i++) { const h = F4 + 6 + i * 25, y = U - h, w = 40 + vnoise(i / 2.4, 3, 9 + dir) * 60 - (Math.abs(h - F2 - 30) < 60 || Math.abs(h - F3 - 40) < 60 ? 26 : 0), a = dir > 0 ? x0 : x0 - w; for (let px = Math.floor(a); px < a + w; px++) { const e = dir > 0 ? a + w - px : px - a; for (let j = 0; j < 27; j++) { if (e < 3 + vnoise(j / 5, i, 3) * 9) continue; const q = facet(px + (vnoise(px / 9, (y - j) / 9, 95) - .5) * 5, y - j, 34, 26, 97), k = 1.3 + q.id * 1.5 - q.u * 1.1 * dir * -1 - q.v * 1.2 - (q.e < .06 ? 1.3 : 0); b.set(px, y - j, T[clamp(k | 0, 0, 4)]); } } } };
  side(1); side(-1);
  /* осыпь на дне */
  for (const [x, w, h, s] of [[1908, 52, 30, 3], [1950, 34, 18, 4], [2372, 60, 34, 5], [2330, 30, 16, 6], [2120, 40, 14, 7], [2210, 26, 12, 8]]) boulderOf(b, x, f + 3, w, h, s, { r: H8, moss: .1 }); b.rect(r.x0 - 10, f - 5, r.x1 - r.x0 + 20, 6, (x, y) => T[y < f - 3 ? 3 : 5]);
  flowstone(b, 1862, f, U - 214, 30, 1862); for (const [x, l, s] of [[1890, 60, 1], [2398, 90, 2], [2030, 46, 3], [2260, 70, 4]]) rootsUp(b, x, U - r.hi(x) - 3, l, s); for (const x of [2010, 2160, 2290]) skeleton(b, x, f - 3, x & 4 ? 1 : -1); fallen(b, 2143, f - 3, 1, { kind: 'helm', dir: -1, grass: 0 }); fallen(b, 2354, f - 3, 2, { dir: 1, grass: 0 }); fallen(b, 1984, f - 3, 5, { kind: 'spear', dir: 1, grass: 0 });
};
/* ---------- сторожевые клетушки над провалом ---------- */
const slit = (b, x, y, h) => { const r = HUE.carve; b.rect(x - 7, y - h / 2 - 5, 14, h + 10, wash(r, 4, 8, 7, x)); b.rect(x - 7, y - h / 2 - 5, 14, 1, r[7]); b.rect(x - 7, y + h / 2 + 4, 14, 1, r[1]); b.rect(x - 3, y - h / 2, 5, h, r[0]); b.rect(x - 1, y - h / 2, 2, h, hex('#2c4654')); b.rect(x + 2, y - h / 2, 1, h, r[5]); };
function armory(b, x, base) { const w = HUE.wood, m = HUE.iron; b.rect(x - 22, base - 34, 46, 3, w[4]); b.rect(x - 22, base - 34, 46, 1, w[6]); b.rect(x - 22, base - 12, 46, 3, w[3]); for (const q of [-22, 21]) stud(b, x + q, base - 38, base, 4, 3); for (const [q, k] of [[-14, 0], [-5, 1], [5, 0], [14, 2]]) { b.rect(x + q, base - 50 - k * 4, 2, 46 + k * 4, w[3]); b.rect(x + q + 1, base - 50 - k * 4, 1, 46 + k * 4, w[5]); if (k === 1) b.poly([x + q + 1, base - 56, x + q + 10, base - 58, x + q + 11, base - 46, x + q + 1, base - 49], m[4]); else b.poly([x + q - 1, base - 50 - k * 4, x + q + 3, base - 50 - k * 4, x + q + 1, base - 62 - k * 4], m[5]); } }
PAINTROOM.tower2 = (b, r) => { const U = WORLD_UP, f = U - F2; blocks(b, r.x0 - 16, r.x1 + 16, f, U - r.top - 6, 250, { lo: 2 }); beltCourse(b, r.x0 - 14, r.x1 + 14, f - 84, 11, 251, { runes: 1 }); slit(b, 2466, f - 52, 26); slit(b, 2520, f - 52, 26); wallShield(b, 2493, f - 54, 11, PAINT.red, PAINT.bone, 1); sconce(b, 2566, f - 70); for (let i = 0; i < 5; i++) { b.rect(2434 + i * 31, f - 120, 9, 6, HUE.wood[3]); b.rect(2434 + i * 31, f - 120, 9, 1, HUE.wood[5]); } b.rect(r.x0 - 14, f - 114, 175, 4, HUE.wood[4]); b.rect(r.x0 - 14, f - 111, 175, 1, HUE.wood[1]); floorTop(b, r.x0 - 14, r.x1 + 14, F2, 11); };
PAINTROOM.tower3 = (b, r) => { const U = WORLD_UP, f = U - TW3; blocks(b, r.x0 - 16, r.x1 + 16, f, U - r.top - 6, 260, { lo: 2 }); armory(b, 2500, f - 4); slit(b, 2478 - 36, f - 58, 24); beltCourse(b, r.x0 - 14, r.x1 + 14, f - 92, 10, 262, {}); wallShield(b, 2496, f - 78, 9, PAINT.blue, PAINT.ochre, 0); candles(b, 2540, f - 5, 4, 8); glim(2540, TW3 + 12, 92, WARM, .9, .24); floorTop(b, r.x0 - 14, r.x1 + 14, TW3, 12); };

/* ---------- сокровищница и кладовая ---------- */
PAINTROOM.vault = (b, r) => inTone(TOMB.warm, () => {
  const U = WORLD_UP, f = U - F2; blocks(b, r.x0 - 14, r.x1 + 14, f, U - r.top - 6, 270, { lo: 1 }); const gold = ramp('#2a1a08 #4d3211 #7a5420 #a87c30 #cfa447 #ecc968 #fbe59a #fff6cc');
  for (let i = 0; i < 5; i++) { const x = 168 + i * 116; blind(b, x, f, 90, 118, 280 + i, { lo: 2 }); if (i === 2) { KINGEYES = liege(b, x, f - 8, 104, 5, { r: gold, moss: 0, pose: 'cup' }).map(([ex, ey, s]) => [Math.round(ex - s - x), Math.round(f - ey + s), Math.round(s * 2)]); b.rect(x - 34, f - 10, 68, 10, wash(HUE.carve, 4, 15, 5, 3)); b.rect(x - 34, f - 10, 68, 1, HUE.carve[7]); } else if (i & 1) { tapestry(b, x, f - 100, 44, 62, i, { c: i === 1 ? ramp('#102028 #1c3844 #2c5562 #447884') : undefined }); } else { wallShield(b, x - 20, f - 78, 11, PAINT.red, PAINT.ochre, 1); wallShield(b, x + 20, f - 78, 11, PAINT.blue, PAINT.bone, 0); wallShield(b, x, f - 62, 13, PAINT.black, PAINT.ochre, 1); } }
  for (let i = 0; i <= 5; i++) column(b, 110 + i * 116 - 12, f, 24, 104, 290 + i, { kinds: ['weave', 'oct'], moss: 0, wear: 1, cap: 1 });
  floorTop(b, r.x0 - 14, r.x1 + 14, F2, 13); for (const [x, w, h, s] of [[166, 66, 24, 1], [262, 40, 13, 2], [346, 54, 19, 9], [446, 84, 36, 3], [520, 44, 15, 4], [630, 88, 30, 5]]) hoard(b, x, f - 3, w, h, s);
  sconce(b, 226 - 4, f - 66); sconce(b, 458 - 4, f - 66); candles(b, 580, f - 5, 5, 3); glim(400, F2 + 40, 128, '#ffc56a', .75, .2); glim(612, F2 + 20, 96, '#ffb85a', .7, .2); glim(170, F2 + 24, 92, '#ffc56a', .6, .16);
});
/* погребальные сани: полозья завитком, короб в плетёной резьбе, по углам звериные головы */
function sledge(b, x, base, r) {
  const T = k => r[clamp(k, 0, 7)]; for (const [dy, k, dx] of [[-4, 1, 3], [0, 4, 0]]) { const run = [[-47 + dx, -13 + dy], [-51 + dx, -20 + dy], [-46 + dx, -25 + dy], [-41 + dx, -20 + dy], [-45 + dx, -9 + dy], [-34 + dx, -2 + dy], [0 + dx, -1 + dy], [34 + dx, -2 + dy], [45 + dx, -9 + dy], [41 + dx, -20 + dy], [46 + dx, -25 + dy], [51 + dx, -20 + dy], [47 + dx, -13 + dy]].map(([u, v]) => [x + u, base + v]), way = wayOf(run); spar(b, way, () => 2.6, () => T(0)); spar(b, way, () => 1.7, (q, S, l) => T(k + (l > .1 ? 2 : l < -.4 ? -1 : 0))); if (dy) for (const u of [-28, -9, 10, 29]) b.rect(x + u + 2, base - 18, 3, 13, T(1)); }
  for (const u of [-30, -11, 9, 28]) { b.rect(x + u - 1, base - 17, 5, 15, T(0)); b.rect(x + u, base - 17, 3, 14, T(4)); b.rect(x + u + 2, base - 17, 1, 14, T(6)); } b.rect(x - 41, base - 20, 83, 5, T(0)); b.rect(x - 40, base - 19, 81, 3, T(4)); b.rect(x - 40, base - 19, 81, 1, T(6));
  b.poly([x - 32, base - 20, x - 40, base - 45, x + 41, base - 45, x + 33, base - 20], T(0)); b.poly([x - 31, base - 21, x - 38, base - 44, x + 39, base - 44, x + 32, base - 21], (px, py) => T(3 + (vnoise(px / 13, py / 2.4, 5) > .66 ? 1 : 0))); chisel(b, x - 29, base - 41, 59, 17, 'knot', r, 3, 2); b.path([x - 38, base - 44, x + 39, base - 44], T(7)); b.rect(x - 39, base - 43, 79, 2, T(5)); b.rect(x - 32, base - 23, 65, 1, T(1));
  for (const d of [-1, 1]) { const N = wayOf([[x + d * 36, base - 41], [x + d * 39, base - 49], [x + d * 41, base - 56]]); spar(b, N, t => lerp(4, 3, t), () => T(0)); spar(b, N, t => lerp(3, 2.1, t), (q, S, l) => T(l > .2 ? 6 : 4)); dragonFace(b, x + d * 42, base - 58, d, .36, r, { k: 4, tilt: -4, eye: T(0) }); }
}
/* связки под балкой: травы, рыба, лук */
function strung(b, x, y, kind, seed) {
  const R = rng(seed), rope = hex('#6f5f40'); b.rect(x, y, 1, 5, rope); if (kind === 'herb' || kind === 'rye') { const c = kind === 'herb' ? [HUE.moss[1], HUE.moss[3], HUE.moss[4]] : [hex('#5e4a24'), hex('#94743a'), hex('#c4a25a')]; for (let i = 0; i < 11; i++) { const a = (i - 5) * .8, l = R.range(13, 19); b.path([x, y + 6, x + a * .7, y + 5 + l * .6, x + a * 1.2, y + 5 + l], c[i % 3]); if (kind === 'rye') b.rect(x + a * 1.2 - 1, y + 3 + l, 2, 4, c[2]); } b.rect(x - 2, y + 5, 5, 3, rope); b.rect(x - 2, y + 5, 5, 1, hex('#a08a5c')); }
  else if (kind === 'fish') for (let i = -1; i < 2; i++) { const X = x + i * 6, Y = y + 5 + (i & 1) * 2; b.path([x, y + 2, X, Y], rope); b.poly([X - 3, Y, X + 3, Y, X, Y + 5], hex('#4c565a')); b.ellipse(X, Y + 10, 2.8, 7, hex('#2b3336')); b.ellipse(X, Y + 10, 2, 6.2, hex('#66747a')); b.rect(X + 1, Y + 6, 1, 8, hex('#9aa8a8')); b.set(X, Y + 14, INK); b.path([X - 1, Y + 8, X - 1, Y + 11], hex('#3a4448')); }
  else for (let i = 0; i < 5; i++) { const X = x + (i & 1 ? 2 : -2), Y = y + 6 + i * 4; b.ellipse(X, Y, 3, 2.7, hex('#3a2216')); b.ellipse(X, Y, 2.2, 2, hex('#9a5e34')); b.set(X + 1, Y - 1, hex('#d29a5c')); }
}
PAINTROOM.cell = (b, r) => {
  const U = WORLD_UP, f = U - F2, w = HUE.wood, old = ramp('#0f0c0a #1c1612 #30261d #4a3a2b #665039 #846a4a #a58a62 #cdb487'); blocks(b, r.x0 - 14, r.x1 + 14, f, U - r.top - 6, 300, { lo: 2 }); beltCourse(b, r.x0 - 14, r.x1 + 14, f - 99, 7, 301); blind(b, 812, f, 90, 91, 302, { lo: 1 }); blind(b, 948, f, 100, 91, 303, { lo: 1 });
  for (const [x, h, W2] of [[812, 34, 78], [812, 60, 70]]) { board(b, x - W2 / 2, f - h, W2, 4, 5, h); b.rect(x - W2 / 2, f - h + 4, W2, 1, HUE.carve[0]); for (const s of [-1, 1]) { b.path([x + s * (W2 / 2 - 5), f - h + 4, x + s * (W2 / 2 - 5), f - h + 11, x + s * (W2 / 2 - 12), f - h + 4], w[3]); } }
  const pot = (x, y, s, c) => { b.ellipse(x, y - 6 * s, 5 * s, 6 * s, c[1]); b.ellipse(x + 1, y - 7 * s, 3.4 * s, 4.4 * s, c[2]); b.rect(x - 2.6 * s, y - 14 * s, 5.4 * s, 3, c[2]); b.rect(x - 3 * s, y - 14 * s, 6.4 * s, 1, c[3]); }, C1 = ramp('#2e1a12 #5a3220 #8a5230 #b47a4a'), C2 = ramp('#1c2224 #343e40 #566264 #7e8a88'); for (const [x, y, s, c] of [[782, 34, 1, C1], [795, 34, .8, C2], [812, 34, 1.15, C1], [828, 34, .8, C1], [842, 34, .9, C2], [788, 60, .9, C2], [802, 60, .8, C1], [834, 60, 1, C2]]) pot(x, f - y, s, c); skull(b, 818, f - 65);
  /* колесо от повозки у стены */
  { const X = 737, Y = f - 25; b.ellipse(X + 3, Y + 1, 21, 21, HUE.carve[0]); for (let y = -21; y <= 21; y++) for (let x = -21; x <= 21; x++) { const d = Math.hypot(x, y), a = Math.atan2(y, x); if (d < 21 && d > 15.4) b.set(X + x, Y + y, old[clamp(Math.round(4.3 - y / 12 + (d > 19.6 ? -2 : d < 16.4 ? -1 : 0) - (Math.abs(((a / TAU * 6 + 6) % 1) - .5) < .04 ? 2 : 0)), 0, 7)]); } for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + .1; b.path([X + Math.cos(a) * 5, Y + Math.sin(a) * 5, X + Math.cos(a) * 16, Y + Math.sin(a) * 16], old[1], 4); b.path([X + Math.cos(a) * 5, Y + Math.sin(a) * 5, X + Math.cos(a) * 16, Y + Math.sin(a) * 16], old[4 + (i > 5 ? 1 : 0)], 2); } b.ellipse(X, Y, 6, 6, old[0]); b.ellipse(X, Y, 5, 5, old[4]); b.ellipse(X, Y - 1, 3.4, 3, old[6]); b.rect(X - 1, Y - 1, 3, 3, old[0]); }
  /* сани, на которых привезли ярла */
  sledge(b, 942, f - 5, old);
  /* балка и связки; обрывок верёвки из-под плиты */
  b.rect(r.x0 - 14, f - 92, 138, 7, (x, y) => w[y === f - 92 ? 6 : y === f - 86 ? 1 : 3 + (vnoise(x / 15, y / 2, 5) > .6 ? 1 : 0)]); b.rect(904, f - 92, 112, 7, (x, y) => w[y === f - 92 ? 6 : y === f - 86 ? 1 : 3 + (vnoise(x / 15, y / 2, 6) > .6 ? 1 : 0)]); for (const [x, k] of [[776, 'herb'], [792, 'onion'], [823, 'rye'], [840, 'herb'], [916, 'fish'], [968, 'onion']]) strung(b, x, f - 85, k, x); for (const x of [832, 904]) { b.rect(x, f - 94, 5, 11, HUE.iron[2]); b.rect(x, f - 94, 1, 11, HUE.iron[4]); }
  { let px = 882; for (let i = 0; i < 46; i++) { px += Math.sin(i / 9) * .12; b.rect(px, f - 110 + i, 2, 1, hex(i % 4 < 2 ? '#8a7448' : '#5e4e30')); } for (const d of [-2, 0, 3]) b.path([px + 1, f - 65, px + d, f - 58], hex('#8a7448')); }
  b.path([714, f - 104, 719, f - 86, 712, f - 70, 716, f - 54, 710, f - 36, 713, f - 18, 706, f - 5], HUE.carve[0], 2); b.path([712, f - 70, 704, f - 62], HUE.carve[0]); b.path([716, f - 54, 722, f - 48], HUE.carve[0]);
  floorTop(b, r.x0 - 14, r.x1 + 14, F2, 15); candles(b, 900, f - 5, 3, 4); glim(900, F2 + 12, 96, WARM, .85, .22); glim(716, F2 + 30, 76, '#ffc56a', .7, .22); glim(948, F2 + 60, 74, '#8fb0c0', .5, .08);
};

/* ---------- зал плакальщиц ---------- */
/* четыре каменные девы, у каждой своё горе (statues.js). TEARS — откуда капает: [x, y, сколько падать, номер] */
const TEARS = [], WEEPERS = { 0: ['heart', 0], 2: ['hands', 1], 3: ['bowl', 0], 4: ['sword', 0] };
PAINTROOM.weep = (b, r) => {
  const U = WORLD_UP, f = U - F3, W2 = 118.67, bx = i => 110 + i * W2; blocks(b, r.x0 - 14, r.x1 + 14, f, U - r.top - 6, 310, { lo: 1 });
  for (let i = 0; i < 6; i++) { const x = Math.round(bx(i) + W2 / 2); if (!WEEPERS[i]) { openArch(b, x, f, 74, 104, 320 + i, { low: 20 }); } else { blind(b, x, f, 84, 112, 320 + i, { lo: 2 }); const [kind, flip] = WEEPERS[i], q = weeper(b, x, f - 5, kind, { flip, seed: 30 + i, moss: i === 3 ? .5 : 0 }); TEARS.push([Math.round(q.tear[0]), q.tear[1] - U, (q.pool ? q.pool[1] : q.base) - q.tear[1], 30 + i]); if (q.pool) glim(q.pool[0], U - q.pool[1] + 3, 30, '#8fe0f2', .7, .3, .03); } }
  for (let i = 0; i <= 6; i++) { const x = Math.round(bx(i)) - 12; castL(b, x, f - 106, f - 4); column(b, x, f, 24, 106, 330 + i, { kinds: ['oct', 'knot'], moss: .25, wear: 2, cap: 1 }); } corners(b, r, { top: 40 }); floorTop(b, r.x0 - 14, r.x1 + 14, F3, 17);
  for (const i of [0, 2, 3, 4]) { const x = Math.round(bx(i) + W2 / 2); candles(b, x - 30, f - 5, 3, i + 40); candles(b, x + 30, f - 5, 2, i + 50); glim(x, F3 + 12, 92, WARM, .66, .16); glim(x, F3 + 76, 80, CHILL, .34, .12, .02); }
};
/* ---------- ход секир ---------- */
/* три секиры, а между ними — светлые плиты, куда лезвие не достаёт: AXESAFE — их середины */
const AXES = [949, 1161, 1373], AXESAFE = [1055, 1267];
PAINTROOM.axes = (b, r) => {
  const U = WORLD_UP, f = U - F3, t = U - 356, C = HUE.carve, m = HUE.iron; blocks(b, r.x0 - 16, r.x1 + 16, f, t - 6, 340, { lo: 2 }); beltCourse(b, r.x0 - 16, r.x1 + 16, t + 6, 12, 341, { runes: 1 });
  /* между секирами — утопленные поля с резными плитами, под ними лавка с черепами */
  const E = [r.x0 - 16, ...AXES, r.x1 + 16]; for (let i = 0; i < E.length - 1; i++) { const a = i ? E[i] + 36 : 842, z = i < E.length - 2 ? E[i + 1] - 36 : 1480, c = Math.round((a + z) / 2), w = z - a; if (w < 40) continue;
    b.rect(a, t + 22, w, f - t - 22, (x, y, q) => { const k = C.indexOf(q); return k > 0 ? C[k - 1] : q; }); b.rect(a, t + 22, w, 2, C[0]); b.rect(a, t + 22, 2, f - t - 24, C[0]); b.rect(z - 1, t + 22, 1, f - t - 24, C[5]); soot(b, a, z, t + 24, t + 40, (x, y) => .4 - (y - t - 24) / 40); soot(b, a, a + 10, t + 24, f - 4, x => .4 - (x - a) / 26);
    const wide = w > 100, pw = wide ? 50 : 46, y = t + 30, hh = 50; for (const u of wide ? [c - 38, c + 38] : [c + (i ? -12 : 12)]) { b.rect(u - pw / 2 - 2, y - 2, pw + 4, hh + 4, C[0]); b.rect(u - pw / 2, y, pw, hh, wash(C, 4, 19, 9, 343 + i + (u > c ? 7 : 0))); b.rect(u - pw / 2, y, pw, 1, C[7]); b.rect(u + pw / 2 - 1, y, 1, hh, C[6]); b.rect(u - pw / 2, y + hh - 1, pw, 1, C[2]); chisel(b, Math.round(u - pw / 2) + 6, y + 5, pw - 12, hh - 10, ['knot', 'weave', 'wolf', 'knot'][i], C, 4, 2); }
    const by = f - 17; b.rect(a + 4, by, w - 8, 5, wash(C, 4, 15, 4, 347 + i)); b.rect(a + 4, by, w - 8, 1, C[7]); b.rect(a + 4, by + 4, w - 8, 1, C[0]); b.rect(a + 7, by + 5, w - 14, 12, C[0]); for (const q of [a + 8, z - 16]) { b.rect(q, by + 5, 8, 12, C[3]); b.rect(q + 7, by + 5, 1, 12, C[5]); } for (const q of wide ? [-52, -34, 30, 46] : [-14, 12]) skull(b, Math.round(c + q), by - 5); if (wide) { candles(b, c - 14, by, 3, 60 + i); candles(b, c + 13, by, 2, 66 + i); glim(c, F3 + 24, 74, WARM, .7, .2); } }
  /* гнёзда секир: две полуколонны, меж ними щель до самого свода, на камне борозды от лезвий и бурые потёки */
  for (const x of AXES) { b.rect(x - 17, t - 6, 34, f - t + 6, C[1]); b.rect(x - 8, t - 6, 16, f - t + 6, hex('#07090b')); for (let y = t; y < f - 8; y++) if (y % 6 < 4) b.set(x - 4 + (y % 6 === 0 ? 1 : 0), y, m[1]);
    for (const q of [-1, 1]) { const a = q < 0 ? x - 26 : x + 9; castL(b, a, t + 8, f - 4, 9); column(b, a, f, 17, f - t - 4, x + q, { kinds: ['oct'], side: 5, moss: 0, wear: 1, cap: 1, panel: 17, flare: 2 }); }
    const R = rng(x); for (let i = 0; i < 30; i++) { const q = x + R.range(-26, 26) | 0, l = R.range(4, 24), y = f - 8 - R.range(2, 44); for (let j = 0; j < l; j++) { const c = b.get(q, y + j); if (c >>> 24) b.set(q, y + j, mix(c, hex('#4a1410'), .55)); } } }
  corners(b, r, { top: 26, side: 18 }); floorTop(b, r.x0 - 16, r.x1 + 16, F3, 19); for (const x of AXES) { for (let i = -20; i <= 20; i++) { b.set(x + i, f - 3, C[1]); b.set(x + i, f - 2, C[7]); } for (let i = 0; i < 40; i++) { const q = x - 24 + hash2(i, x, 4) * 50 | 0; b.set(q, f - 1 - (hash2(i, x, 5) * 4 | 0), hex('#54180f')); } } /* плиты, где можно перевести дух: чистые, стёртые ногами, с рунами по лбу; свет держат они же */
  for (const c of AXESAFE) { const a = c - 19, z = c + 19; for (let x = a; x <= z; x++) for (let d = 0; d < 5; d++) b.set(x, f - 1 - d, C[x === a || x === z ? 2 : d === 0 ? 7 : d === 4 ? 4 : 6]); for (let x = a + 1; x < z; x++) if (hash2(x >> 2, 5, c) > .72) b.set(x, f - 3, C[7]); sconce(b, c - 6, f - 58); }
  for (const x of [848, 1459]) sconce(b, x, f - 62); for (const [x, d] of [[968, 1], [1136, -1], [1398, 1]]) skeleton(b, x, f - 3, d);
};
/* лоб светлой плиты: толще соседних, с пятью рунами */
function safeStones(b) {
  const r = TOMB.stone, y = WORLD_UP - F3; for (const c of AXESAFE) { const a = c - 20; b.rect(a, y, 41, 13, (x, q) => r[x === a ? 2 : x === a + 40 ? 6 : q === y ? 7 : q === y + 1 ? 6 : q === y + 12 ? 0 : q === y + 11 ? 2 : vnoise(x / 9, q / 4, c) > .68 ? 5 : 4]); [4, 1, 8, 1, 4].forEach((k, i) => { const x = c - 14 + i * 7; rune9(b, x + 1, y + 4, k, r[7]); rune9(b, x, y + 3, k, r[0]); }); }
}
/* ---------- лебёдочная ---------- */
function bigWheel(b, cx, cy, R0, seed) { const w = HUE.wood, m = HUE.iron; for (let y = -R0 - 1; y <= R0 + 1; y++) for (let x = -R0 - 1; x <= R0 + 1; x++) { const d = Math.hypot(x, y), a = Math.atan2(y, x), li = (x - y) / R0; if (d > R0) continue; if (d > R0 - 8) { const n = Math.floor((a + Math.PI) / TAU * 16), t = (a + Math.PI) / TAU * 16 % 1; b.set(cx + x, cy + y, d > R0 - 1.2 || t < .06 ? w[1] : d < R0 - 6.8 ? w[2] : w[clamp((li > .5 ? 5 : li > -.5 ? 4 : 3) + (hash2(n, 1, seed) > .6 ? 1 : 0), 0, 7)]); } else { const k = Math.abs(((a / (TAU / 6)) % 1 + 1) % 1 - .5), dd = (.5 - k) * TAU / 6 * d; if (dd < 2.6) b.set(cx + x, cy + y, w[li > 0 ? 5 : 3]); else if (dd < 3.6) b.set(cx + x, cy + y, w[1]); } if (d < 7) b.set(cx + x, cy + y, m[d < 2.4 ? 1 : d < 5.6 ? (li > .1 ? 4 : 3) : 1]); } for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .2; b.path([cx + Math.cos(a) * (R0 - 1), cy + Math.sin(a) * (R0 - 1), cx + Math.cos(a) * (R0 + 8), cy + Math.sin(a) * (R0 + 8)], w[2], 3); b.path([cx + Math.cos(a) * (R0 - 1), cy + Math.sin(a) * (R0 - 1) - 1, cx + Math.cos(a) * (R0 + 8), cy + Math.sin(a) * (R0 + 8) - 1], w[6]); } }
const linkUp = (b, x, y0, y1) => { const m = HUE.iron; for (let y = y0; y < y1; y++) { const k = y % 6; if (k < 4) { b.set(x - 1, y, m[k === 0 ? 4 : 2]); b.set(x + 1, y, m[k === 0 ? 4 : 1]); if (k === 0 || k === 3) b.set(x, y, m[3]); } else b.set(x, y, m[4]); } };
PAINTROOM.winch = (b, r) => {
  const U = WORLD_UP, f = U - F3, t = U - 380, w = HUE.wood, C = HUE.carve, m = HUE.iron; blocks(b, r.x0 - 14, r.x1 + 14, f, t - 6, 350, { lo: 2 });
  blind(b, 1716, f, 104, 118, 351, { lo: 2 }); blind(b, 1612, f, 78, 112, 352, { lo: 2 }); for (const x of [1500, 1558, 1660]) { castL(b, x, f - 116, f - 4); column(b, x, f, 20, 116, 353 + x, { kinds: ['oct', 'weave'], moss: .1, wear: 1, cap: 1 }); }
  /* балки перекрытия торцами к нам, под ними прогон */
  for (let i = 0; i < 6; i++) { const x = 1500 + i * 66; b.rect(x, t, 11, 10, w[3]); b.ellipse(x + 5.5, t + 5, 4, 4, w[5]); b.ellipse(x + 5.5, t + 5, 2, 2, w[2]); b.rect(x, t + 9, 11, 1, w[1]); } b.rect(r.x0 - 14, t + 10, 372, 7, (x, y) => w[y === t + 10 ? 6 : y === t + 16 ? 1 : vnoise(x / 17, y, 3) > .7 ? 3 : 4]); b.rect(r.x0 - 14, t + 17, 372, 2, w[0]);
  /* ворот: рама, барабан с намотанной цепью, колесо в рост человека */
  const cx = 1716, cy = f - 62; soot(b, cx - 48, cx + 46, cy - 40, f - 4, (x, y) => Math.hypot(x - cx + 5, y - cy - 5) < 46 ? .42 : 0); for (const q of [-1, 1]) { b.path([cx + q * 40, f - 4, cx + q * 6, cy], w[2], 8); b.path([cx + q * 40 + 1, f - 5, cx + q * 6 + 1, cy - 1], w[4], 5); b.path([cx + q * 40 + 2, f - 6, cx + q * 6 + 2, cy - 2], w[6]); } b.rect(cx - 50, f - 9, 100, 6, w[4]); b.rect(cx - 50, f - 9, 100, 1, w[6]); b.rect(cx - 50, f - 4, 100, 1, w[0]);
  b.rect(cx + 24, cy - 14, 34, 28, (x, y) => { const q = (y - cy + 14) / 28, u = (x - cx - 24) % 6; return u === 5 ? m[0] : m[clamp((q < .12 ? 3 : q < .34 ? 5 : q < .62 ? 4 : q < .84 ? 3 : 2) - (u === 0 ? 1 : 0) - (u > 2 ? 1 : 0), 0, 5)]; }); for (const q of [22, 57]) { b.rect(cx + q, cy - 17, 3, 34, w[4]); b.rect(cx + q, cy - 17, 1, 34, w[2]); b.rect(cx + q, cy - 17, 3, 1, w[6]); } bigWheel(b, cx, cy, 42, 3); linkUp(b, cx + 46, t + 24, cy - 13); linkUp(b, 1806, t + 24, t + 40);
  for (let x = cx + 46; x < 1806; x++) if (x % 6 < 4) { b.set(x, t + 19, m[2]); b.set(x, t + 21, m[1]); } else b.set(x, t + 20, m[4]); for (const x of [cx + 46, 1806]) { b.ellipse(x, t + 24, 8, 8, m[0]); b.ellipse(x, t + 24, 7, 7, m[2]); b.ellipse(x + .6, t + 23.4, 5.4, 5.4, m[4]); b.ellipse(x, t + 24, 3.6, 3.6, m[2]); b.ellipse(x, t + 24, 1.4, 1.4, m[0]); }
  armory(b, 1536, f - 4); wallShield(b, 1612, f - 84, 13, PAINT.red, PAINT.black, 1); wallShield(b, 1592, f - 62, 9, PAINT.ochre, PAINT.bone, 0); wallShield(b, 1632, f - 62, 9, PAINT.blue, PAINT.bone, 1); liftFrame(b, F3, 140); corners(b, r, { top: 34, side: 16 }); floorTop(b, r.x0 - 14, r.x1 + 14, F3, 21); sconce(b, 1508, f - 72); sconce(b, 1666, f - 72); glim(1612, F3 + 30, 92, WARM, .7, .16); glim(1740, F3 + 40, 112, WARM, .5, .12);
};

/* ---------- пещера ---------- */
/* даль пещеры: несколько каменных занавесей одна за другой, ближние темнее. Внизу туман */
function grotto(w, h, seed, o = {}) {
  const b = new Buf(w, h), r = o.r || TOMB.air, base = h - (o.floor ?? 40), W2 = f => x => { const e = smooth(x / w); return lerp(f(x), f(x - w), e); }; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = vnoise(x / 70, y / 40, seed); b.d[y * w + x] = r[clamp((y / h) * (o.lit ?? 5.4) + 1.2 + (n - .5) * 1.6 | 0, 0, 7)]; }
  (o.rows || [[4, .3, 90, .5], [3, .46, 60, .6], [2, .7, 44, .8]]).forEach(([k, deep, step, amp], q) => { const up = W2(x => { const n = fbm(x / step, 1 + q, seed + q, 3), t = Math.pow(vnoise(x / (step * .36), 3, seed + q * 5), 3); return h * deep * (n * amp + t * .55); }), dn = W2(x => { const n = fbm(x / step, 7 + q, seed + q + 40, 3), t = Math.pow(vnoise(x / (step * .4), 9, seed + q * 3), 4); return h * deep * (n * .34 + t * .34); });
    for (let x = 0; x < w; x++) { const a = up(x) | 0, z = base - dn(x) | 0; for (let y = 0; y < a; y++) b.d[y * w + x] = r[clamp(k - 1 - (y < a - 30 ? 1 : 0) + (vnoise(x / 24, y / 60, seed + q) > .66 ? 1 : 0), 0, 7)]; for (let y = z; y < h; y++) b.d[y * w + x] = r[clamp(k + (y < z + 3 ? 2 : y < z + 12 ? 1 : 0) - (vnoise(x / 46, y / 15, seed + q) > .64 ? 1 : 0), 0, 7)]; b.set(x, a, r[Math.max(0, k - 2)]); } }); return calm(b);
}
/* водопад: полосы бегут вниз, у края светлее */
function fallsAt(x, y0, y1, w, a, k = 1) { const T = G.t; g.globalAlpha = a; g.fillStyle = '#4d6b78'; g.fillRect(x, y0, w, y1 - y0); for (let i = 0; i < w; i += 2) { const v = 90 + hash2(i, 1, 7) * 70, n = 34 + hash2(i, 2, 7) * 40, o = (T * v * k + hash2(i, 3, 7) * 200) % (n * 2); g.fillStyle = hash2(i, 4, 7) > .5 ? '#a9c6cc' : '#7d9ea9'; for (let y = y0 - n * 2 + o; y < y1; y += n * 2) { const p = Math.max(y0, y), q = Math.min(y1, y + n); if (q > p) g.fillRect(x + i, p, 1, q - p); } } g.globalAlpha = 1; }

/* ---------- дали в проёмах ---------- */
/* слой: {cv, k — насколько идёт за камерой вбок, v — вверх, at — середина по миру (иначе повторяется), up — подъём над полом} */
const VIEWS = {};
function buildViews() {
  const A = TOMB.air, dk = A.map(c => mix(c, TOMB.deep, .5)), wr = ramp('#0d0b09 #1a1510 #2b2218 #423423 #5e4a30 #80663f #a88a56 #cfb27a'), of = (b, o) => ({ cv: b.canvas(), base: 0, ...o });
  const gallery = (r, s, warm) => [of(gloom(480, 230, s), { k: .12, v: .1, base: 200 }), of(soften2(arcade(560, 230, 204, { r, seed: s + 1, step: [58, 84], top: 150, w: 14, two: true })), { k: .3, v: .22, base: 204, up: 6 }), of(pillarsNear(620, 240, 218, { r: dk, seed: s + 2, step: [128, 210], w: [22, 30] }), { k: .58, v: .5, base: 218, up: 3 })];
  VIEWS.hall = gallery(A, 21); VIEWS.weep = gallery(TOMB.air.map(c => mix(c, hex('#1c3c5c'), .3)), 31);
  const jr = ramp('#0c1216 #141c22 #1e2930 #2a373e #394950 #4b5d62 #627677 #80928c'), stat = carveJarl(jr); const far = grotto(700, 660, 51, { lit: 6, floor: 30 });
  VIEWS.chasm = [of(far, { k: .12, v: .42, base: 640, over: (...a) => chasmFalls(...a) }), of(stat, { k: .3, v: .56, base: JARL.B, at: 2150, glow: jarlGlows(stat, jr) }), of(chasmNear(640, 760, 61), { k: .62, v: .8, base: 742, at: 2141 })];
  VIEWS.lake = [of(grotto(760, 250, 71, { lit: 6.4, floor: 54, rows: [[4, .34, 80, .6], [3, .5, 56, .7]] }), { k: .14, v: .2, base: 214, over: (...a) => mereFar(...a) }), of(drowned(1040, 230, 73), { k: .42, v: .5, base: 200, over: (...a) => mereShips(...a) })];
  VIEWS.out = woodsOut(); VIEWS.ship = [of(gloom(520, 420, 81), { k: .1, v: .12, base: 380 }), of(hostRow(640, 330, 260, 82, { r: A, h: 46, step: 19, rows: 3 }), { k: .28, v: .3, base: 260, up: 34, eyes: (...a) => hostStare(...a) }), of(pillarsNear(700, 380, 350, { r: dk, seed: 83, step: [150, 220], w: [30, 40] }), { k: .52, v: .5, base: 350, up: 4 })];
}
const soften2 = b => b;
function drawDepths(ex, eh, w, h, gy, SX, SY) {
  g.fillStyle = '#06080a'; g.fillRect(0, 0, w, h); const mx = ex + V.w / 2; (LAND.vista || drawOut)(mx, SX, SY, w, h);
  for (const r of ROOMS) { const L = VIEWS[r.id]; if (!L) continue; const x0 = SX(r.x0 - 14), x1 = SX(r.x1 + 14), y0 = SY(-r.top - 4), y1 = SY(-r.bot + 2); if (x1 < 0 || x0 > w || y1 < 0 || y0 > h) continue; g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); const fl = r.view ?? r.bot, mid = (r.x0 + r.x1) / 2;
    for (const q of L) { const c = q.cv, dy = LAND.below ? belowViewShift(q, r, eh - fl) : (eh - fl) * q.v, y = farY(gy + dy - (q.up || 0) - q.base); if (q.at !== undefined) { const x = farX(V.w / 2 + (q.at - mx) * q.k - c.width / 2); g.drawImage(c, x, y); if (q.glow) q.glow.forEach((e, i) => { const a = LAMPLIT[i] || 0; if (a > .01) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * (.86 + .14 * Math.sin(G.t * 2.2 + i)); g.drawImage(e, x, y); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } }); } else { const o = ((mx - mid) * q.k % c.width + c.width) % c.width; for (let x = (V.w / 2 - o) % c.width - c.width; x < w; x += c.width) if (x + c.width > x0 && x < x1) g.drawImage(c, farX(x), y); if (q.eyes) q.eyes(x0, x1, y, q, mx, mid); } q.over?.(x0, x1, y0, y1, mx, eh, w, h, gy, mid, y); }
    r.water?.(x0, x1, y0, y1, mx, eh, w, h, gy); g.restore(); }
}
/* сила каждого огня на изваянии: 0–1, набирается, когда зажжена лампа */
const LAMPLIT = [0, 0, 0];
/* ближние скалы провала: по бокам, с цепями и корнями; середина пуста */
function chasmNear(w, h, seed) {
  const b = new Buf(w, h), r = ramp('#080b0e #0d1216 #141b20 #1d272d #2a373d #3a494d'), base = h - 18, R = rng(seed); for (let y = 0; y < h; y++) { const f = (s, q) => 40 + fbm(y / 90, q, seed + s, 3) * 90 + Math.pow(vnoise(y / 34, q, seed + s), 3) * 46, a = f(1, 1), z = w - f(2, 2); for (let x = 0; x < w; x++) { if (x > a && x < z && y < base - Math.pow(Math.abs(x / w - .5) * 2, 3) * 60 - vnoise(x / 24, 1, 3) * 12) continue; const e = x < a ? a - x : x > z ? x - z : 20, q = facet(x + (vnoise(x / 11, y / 11, 95) - .5) * 6, y, 44, 34, seed); b.d[y * w + x] = r[clamp((e < 2 ? 4 : e < 5 ? 3 : 1.4 + q.id * 1.5 - q.v * 1.1 - (q.e < .05 ? 1 : 0)) | 0, 0, 5)]; } }
  for (const x of [172, 214, 418, 456]) for (let y = 0, l = R.range(200, 460); y < l; y++) if (y % 7 < 5) { b.rect(x - (y % 14 < 7 ? 1 : 0), y, y % 14 < 7 ? 3 : 1, 1, r[y % 7 ? 2 : 4]); } for (let i = 0; i < 16; i++) { let x = R() < .5 ? R.range(20, 160) : R.range(w - 160, w - 20); const l = R.range(90, 300); for (let y = 0; y < l; y++) { x += Math.sin(y / 21 + i) * .4; b.rect(x, y, Math.max(1, 3 * (1 - y / l)), 1, r[1]); } } return calm(b);
}
/* утонувшие ладьи вдали: носы и рёбра торчат из воды */
function drowned(w, h, seed) {
  const b = new Buf(w, h), r = ramp('#0b1014 #131c22 #1d2a31 #293a41 #3a4f55 #4f686c #6b8583'), base = h - 30, R = rng(seed);
  for (const [x, L, d, k] of [[150, 112, 1, 1], [512, 88, -1, 0], [810, 124, 1, 1]]) { const q = new Buf(L * 2 + 130, 240); drakkar(q, L + 65, 234, r, { L, H: 34, up: 74, s: L > 100 ? .96 : .84, dir: d, seed: x, k: 3, mono: 1, eye: r[6], skip: (i, hh, u) => u < -.1 && hh > 26 + vnoise(i / 7, 2, x) * 30 - (u + .1) * 26 || u < .3 && u > -.6 && hh > 20 && vnoise(i / 5, hh / 6, x + 3) > .62 }); for (let i = -6; i < 5; i++) { const X = L + 65 + i * 13 * d; q.path([X, 226, X - 3 * d, 204, X + 2 * d, 190 - (i & 1) * 9], r[2], 3); q.path([X + 1, 226, X - 2 * d, 204, X + 1 + 2 * d, 190 - (i & 1) * 9], r[5]); } q.path([L + 65 - 8 * d, 216, L + 65 + 6 * d, 94], r[2], 4); q.path([L + 67 - 8 * d, 216, L + 67 + 6 * d, 94], r[4]); q.path([L + 65 - 30 * d, 124, L + 65 + 40 * d, 112], r[2], 3); for (const [a, l] of [[-22, 34], [-6, 52], [12, 40], [28, 26]]) for (let y = 0; y < l; y++) for (let i = 0; i < 9; i++) if (vnoise((a + i) / 4, y / 9, x) > .34 + y / l * .3) q.set(L + 65 + (a + i) * d, 118 + y - a * .16, r[(i + (y >> 4)) & 3 ? 2 : 3]);
    const tl = k ? .09 : -.07; for (let y = 0; y < q.h; y++) for (let i = 0; i < q.w; i++) { const c = q.d[y * q.w + i]; if (c) { const Y = Math.round(base - (q.h - y) + 24 + (i - q.w / 2) * tl * -d); if (Y < base) b.set(x - q.w / 2 + i, Y, c); } } }
  for (let i = 0; i < 11; i++) { const x = R.range(0, w), l = R.range(18, 46), k = R.range(-8, 8); b.path([x, base, x + k, base - l], r[3], 2); b.path([x + k - 5, base - l + 7, x + k + 5, base - l + 7], r[4]); } return b;
}
/* дружина, что легла вместе с ярлом: ряды стоят плечом к плечу, копья вверх */
const HOSTEYES = [];
function hostRow(w, h, base, seed, o) {
  const b = new Buf(w, h), R = rng(seed); HOSTEYES.length = 0; for (let q = 0; q < o.rows; q++) { const u = q / (o.rows - 1 || 1), H = o.h * (.74 + u * .34), y = base - (o.rows - 1 - q) * 21, k = 2 + q, r = o.r; b.rect(0, y, w, 22, r[Math.max(0, k - 2)]); b.rect(0, y, w, 1, r[k]); for (let x = R.range(0, 8); x < w; x += o.step * (.92 + u * .3) * R.range(.92, 1.1)) { const X = Math.round(x), s = H / 46, c = r[clamp(k - 1, 0, 7)], d = r[clamp(k - 2, 0, 7)], l = r[clamp(k + 1, 0, 7)], sp = R() < .62; if (sp) { const e = H + R.range(12, 26); b.rect(X + 7 * s, y - e, 1, e, d); b.poly([X + 7 * s - 1, y - e, X + 7 * s + 2, y - e, X + 7 * s + .5, y - e - 7], l); } b.poly([X - 7 * s, y, X - 7 * s, y - 24 * s, X - 4 * s, y - 28 * s, X + 4 * s, y - 28 * s, X + 7 * s, y - 24 * s, X + 7 * s, y], c); b.ellipse(X, y - 34 * s, 5.4 * s, 6 * s, c); b.poly([X - 5.6 * s, y - 35 * s, X - 3 * s, y - 41 * s, X, y - 43 * s, X + 3 * s, y - 41 * s, X + 5.6 * s, y - 35 * s], d); b.path([X + 1 * s, y - 42 * s, X + 5 * s, y - 36 * s, X + 6 * s, y - 27 * s], l); if (R() < .7) { b.ellipse(X - 3 * s, y - 14 * s, 7 * s, 7 * s, d); b.ellipse(X - 3 * s, y - 14 * s, 5.8 * s, 5.8 * s, c); b.ellipse(X - 3 * s, y - 14 * s, 1.8 * s, 1.8 * s, l); } HOSTEYES.push([X, y - 34 * s, s, hash2(X, q, seed)]); } } return b;
}

/* ---------- мёртвое озеро ---------- */
/* бледные грибы: светят холодным, растут гроздью */
function deadcaps(b, x, base, n, seed) { const R = rng(seed), c = ramp('#16323a #2c6470 #58a8ac #a4e0d4 #e4fff4'); for (let i = 0; i < n; i++) { const q = Math.round(x + (i - (n - 1) / 2) * 5 + R.range(-2, 2)), h = R.int(3, 10), w = R.int(2, 4); b.rect(q, base - h, 1, h, c[1]); b.rect(q + 1, base - h, 1, h, c[0]); b.rect(q - w + 1, base - h - 2, w * 2, 2, c[2]); b.rect(q - w + 2, base - h - 3, w * 2 - 2, 1, c[3]); b.set(q + 1, base - h - 3, c[4]); } glim(x, WORLD_UP - base + 8, 52 + n * 6, '#5fc8c8', .62, .2, .05); }
/* каменный столб от пола до свода, как в пещерах: книзу и кверху шире */
function flowstone(b, x, base, top, w, seed) { const T = TOMB.blue, H = base - top; for (let y = Math.round(top); y < base; y++) { const v = (y - top) / H, q = w * (.42 + .9 * Math.pow(Math.abs(v - .5) * 2, 2.6)) * (.86 + vnoise(y / 19, 1, seed) * .28), c = x + (vnoise(y / 46, 2, seed) - .5) * 9; for (let px = Math.floor(c - q); px < c + q; px++) { const u = (px + .5 - c) / q, n = vnoise(px / 5, y / 34, seed + 3), f = Math.floor((u + 1) * 3.4 + n * 1.6), a = hash2(f, 3, seed); let k = (u < -.6 ? 1 : u < -.1 ? 2 : u < .5 ? 3 : 4) + (a > .66 ? 1 : a < .26 ? -1 : 0); if (y % 23 < 2 && n > .4) k -= 1; if (u > .88) k = 5; b.set(px, y, T[clamp(k, 0, 6)]); } } }
/* причал: настил на сваях, на нём привязной столб */
function jetty(b, x0, x1, h, dir) { const y = WORLD_UP - h, w = HUE.wood; for (let x = x0 + 6; x < x1; x += 22) pole(b, x, y + 2, y + 40, 5); for (let x = x0; x < x1; x += 9) { b.rect(x, y - 3, 8, 3, w[5]); b.rect(x, y - 3, 8, 1, w[7]); b.rect(x, y, 8, 4, w[3]); b.rect(x, y + 3, 8, 1, w[1]); } const q = dir > 0 ? x1 - 7 : x0 + 2; pole(b, q, y - 26, y, 6); b.rect(q - 1, y - 28, 8, 3, w[6]); bind(b, q - 1, y - 17, 8); }
PAINTROOM.lake = (b, r) => {
  const U = WORLD_UP, f = U - F4, T = TOMB.blue, hi = x => U - Math.round(r.hi(x)); for (const [x, w] of [[250, 21], [446, 15], [1512, 18], [1716, 24]]) flowstone(b, x, f, hi(x) - 4, w, x); for (const [x, w] of [[676, 13], [962, 19], [1236, 14]]) flowstone(b, x, U - F4 + 60, hi(x) - 4, w, x);
  for (const [x, l, s] of [[190, 40, 1], [360, 58, 2], [560, 34, 3], [790, 60, 4], [1090, 44, 5], [1340, 62, 6], [1610, 50, 7]]) rootsUp(b, x, hi(x) - 3, l, s);
  for (const [a, z] of [[r.x0 - 14, 526], [1434, r.x1 + 14]]) for (let x = a; x < z; x++) { const n = vnoise(x / 13, 1, 5) * 3 | 0; for (let d = 0; d < 5 + n; d++) b.set(x, f - 1 - d, T[d === 0 ? 6 : d < 3 ? 5 : d === 4 + n ? 2 : 4]); }
  for (const [x, w, h, s] of [[128, 40, 26, 3], [318, 26, 15, 4], [470, 34, 20, 5], [1478, 30, 16, 6], [1580, 44, 26, 7], [1650, 22, 12, 8], [1846, 40, 30, 9]]) boulderOf(b, x, f + 2, w, h, s, { r: T, moss: .12 });
  flowstone(b, 1862, f, U - 214, 30, 1862); liftFrame(b, F4, 132); jetty(b, 478, 540, F4, 1); jetty(b, 1420, 1484, F4, -1); rstone(b, 1548, f - 3, 30, 62, 91, { r: T, moss: 5 }); rstone(b, 372, f - 3, 26, 50, 92, { r: T, moss: 6 });
  for (const [x, n, s] of [[212, 4, 1], [296, 3, 2], [418, 5, 3], [1500, 3, 4], [1604, 5, 5], [1690, 3, 6], [1768, 4, 7]]) deadcaps(b, x, f - 4, n, s); skeleton(b, 336, f - 3, 1); skeleton(b, 1632, f - 3, -1); swordGrave(b, 402, f - 2, 4); swordGrave(b, 1570, f - 2, -5);
  glim(1460, F4 + 30, 90, WARM, .8, .22); glim(500, F4 + 30, 90, WARM, .8, .22);
};
/* ---------- порог ладьи ---------- */
const SEAL = { x: 2560, h: F4 + 74 };
PAINTROOM.sill = (b, r) => {
  const U = WORLD_UP, f = U - F4, t = U - 218, C = HUE.carve; blocks(b, r.x0 - 14, r.x1 + 14, f, t - 6, 400, { lo: 2 }); beltCourse(b, r.x0 - 14, 2612, t + 8, 13, 401, { runes: 1 });
  blind(b, 2489, f, 84, 124, 402, { lo: 2 }); tapestry(b, 2489, f - 112, 40, 58, 6);
  /* плита с тремя чашами: сколько огней горит наверху, столько и здесь */
  { const x = SEAL.x, y = f - 126; b.rect(x - 43, y, 86, 104, C[0]); b.rect(x - 41, y + 2, 82, 100, wash(C, 4, 22, 12, 403)); b.rect(x - 41, y + 2, 82, 1, C[7]); b.rect(x + 40, y + 2, 1, 100, C[6]); b.rect(x - 41, y + 101, 82, 1, C[1]); b.rect(x - 36, y + 7, 72, 90, C[1]); b.rect(x - 35, y + 8, 70, 88, wash(C, 3, 18, 10, 404)); shipSignBig(b, x, y + 74); b.path([x - 30, y + 56, x - 15, y + 49, x, y + 46, x + 15, y + 49, x + 30, y + 56], C[1], 2); b.path([x - 30, y + 57, x - 15, y + 50, x, y + 47, x + 15, y + 50, x + 30, y + 57], C[5]);
    for (const q of [-EMBW, 0, EMBW]) { const yy = y + 36 - (q ? 0 : 6); b.ellipse(x + q, yy - 6, 9, 12.4, C[0]); b.ellipse(x + q + .6, yy - 5.6, 7.6, 11, hex('#090c0f')); b.poly([x + q - 6, yy, x + q + 7, yy, x + q + 4, yy + 5, x + q - 3, yy + 5], HUE.gold[2]); b.rect(x + q - 7, yy - 1, 15, 2, HUE.gold[4]); b.rect(x + q + 1, yy - 1, 6, 1, HUE.gold[5]); } }
  for (const x of [2438, 2513, 2600]) { castL(b, x, t + 24, f - 4, 9); column(b, x, f, 20, f - t - 22, 405 + x, { kinds: ['knot', 'oct'], moss: .1, wear: 1, cap: 1 }); }
  corners(b, r, { top: 34, side: 12 }); floorTop(b, r.x0 - 14, r.x1 + 14, F4, 23); sconce(b, 2446, f - 92); glim(2494, F4 + 34, 112, WARM, .3, .1);
};
/* бронзовая заслонка в проёме: видна наискось, как и сам проход */
let sealArt = null;
function sealDoor() { const { ox, oy, w, h } = PASS, b = new Buf(w, h), m = ramp('#17110a #2e2212 #4d3a1e #70562c #967640 #b8965a #dcc088'), a = passX(0) + 4, z = passX(.8); for (let x = a | 0; x < z; x++) { const t = passT(x + .5), u = t / .8, ya = passY(t, .82), yb = passY(t, 0); for (let y = Math.round(ya); y < yb; y++) { const v = (yb - y) / (yb - ya), q = u * 2 % 1, row = v * 5 % 1; let k = 3 + (vnoise(x / 6, y / 8, 9) > .62 ? 1 : 0); if (Math.abs(u - .5) < .02) k = 0; else if (row < .05 || q < .06) k = 1; else if (row > .93 || q > .94) k = 5; else { const d = Math.hypot((q - .5) * 1.7, row - .5); if (d < .09) k = 6; else if (d < .15) k = 1; else if (Math.abs(d - .34) < .045) k = 1; else if (Math.abs(d - .4) < .03) k = 5; } if (vnoise(x / 5, y / 11, 14) > .72) { b.set(x - ox, y - oy, mix(m[clamp(k, 0, 6)], hex('#3f6a5c'), .5)); continue; } b.set(x - ox, y - oy, m[clamp(k, 0, 6)]); } } sealArt = calm(b).canvas(); }
/* k — насколько ушла в пол */
function drawSeal(X, Y, k) { if (!sealArt || k >= 1) return; const { ox, oy, h } = PASS, a = passX(0) + 4 | 0, z = passX(.8), sh = G.sealShake ? (G.t * 60 | 0) % 2 : 0; for (let x = a; x < z; x++) { const yb = passY(passT(x + .5), 0), dy = k * 132, hh = Math.round(yb - oy - dy); if (hh > 0) g.drawImage(sealArt, x - ox, 0, 1, hh, X(x) + sh, Y(oy) + Math.round(dy), 1, hh); } }

/* ---------- зал ладьи ---------- */
const SHIPX = 2986, THRONEX = 3112;
function burialShip(b, X, base) {
  const r = ramp('#0d0c0c #1a1715 #2b2520 #40362d #584a3b #74624c #93805f #b7a37c'), rope = hex('#7d6c4c'), H = 46, L = 182, dir = -1;
  /* мачта, рея и парус в клочьях */
  b.rect(X + 6, base - 268, 9, 230, (x, y) => r[x < X + 8 ? 2 : x > X + 12 ? 6 : 4 - (vnoise(x, y / 12, 3) > .72 ? 1 : 0)]); for (let y = base - 250; y < base - 60; y += 34) bind(b, X + 5, y, 11);
  { const x0 = X - 92, x1 = X + 112, y0 = base - 238, C = [ramp('#2c0f10 #4b191a #6c2624 #8b3a30'), ramp('#4a463c #6f6957 #948c74 #b5ab8d')]; for (let x = x0 + 4; x < x1 - 4; x++) { const u = (x - x0) / (x1 - x0), sag = Math.sin(u * Math.PI) * 10, len = 96 - Math.abs(u - .5) * 40 - Math.pow(vnoise(x / 11, 1, 6), 2) * 74 - vnoise(x / 3.4, 2, 6) * 12, f = Math.sin(x / 9.5) * .6 + Math.sin(x / 23) * .5; for (let y = 0; y < len; y++) { if (y > 22 && vnoise(x / 7, y / 9, 16) > .8) continue; const c = C[Math.floor((x - x0) / 25) & 1]; b.set(x, y0 + 7 + y + sag * (y / 60), mix(c[clamp(1.6 + f - (y < 5 ? 1 : 0) + (y > len - 3 ? -1 : 0) | 0, 0, 3)], TOMB.deep, .18)); } }
    b.rect(x0, y0, x1 - x0, 7, (x, y) => r[y === y0 ? 7 : y === y0 + 6 ? 1 : 4]); for (let x = x0 + 10; x < x1; x += 17) b.rect(x, y0 - 1, 4, 9, hex('#6f5f40')); for (const [q, w] of [[x0 + 2, -172], [x1 - 2, 176]]) b.path([q, y0 + 2, X + w, base - 78], rope); b.path([X + 10, base - 264, X - 176, base - 112], rope); b.path([X + 10, base - 264, X + 178, base - 108], rope); }
  /* подпорки и валуны под килем */
  for (const [x, s] of [[-140, 1], [-88, -1], [84, 1], [134, -1]]) { b.path([X + x + s * 16, base, X + x, base - 32], r[1], 6); b.path([X + x + s * 16 + 1, base, X + x + 1, base - 32], r[4], 3); } for (const [x, w, h, s] of [[-150, 30, 15, 3], [-60, 24, 11, 4], [20, 26, 12, 5], [104, 30, 14, 6], [156, 24, 12, 7]]) boulderOf(b, X + x, base + 1, w, h, s, { r: TOMB.stone, moss: 0 });
  const S = drakkar(b, X, base, r, { L, H, dir, s: 1.25, up: 98, planks: 8, seed: 7, eye: hex('#2c4a5c') }); SHIPEYE = S.eye; SHIPRAIL.length = 0; for (let i = 0; i < 11; i++) { const [x, y] = S.at(lerp(-.74, .74, i / 10)); if (Math.abs(x - THRONEX) > 40) SHIPRAIL.push([Math.round(x), WORLD_UP - Math.round(y)]); }
  /* щиты вдоль борта, над ними вёсла концами вверх */
  const pal4 = [PAINT.red, PAINT.blue, PAINT.ochre, PAINT.black]; for (let i = 0; i < 13; i++) { const u = lerp(-.7, .7, i / 12), [x, y] = S.at(u); if (Math.abs(x + 11 - THRONEX) < 44 || x > X - 140 && x < X - 34) continue; b.path([x + 9, y + 3, x + 13, y - 34 - (i * 7 % 11)], r[2], 2); b.path([x + 10, y + 3, x + 14, y - 34 - (i * 7 % 11)], r[5]); } const SH = []; for (let i = 0; i < 13; i++) { const u = lerp(-.7, .7, i / 12), [x, y] = S.at(u); SH.push([Math.round(x), Math.round(y + 7)]); wallShield(b, Math.round(x), Math.round(y + 7), 10, pal4[i * 3 % 4], i & 1 ? PAINT.bone : pal4[(i + 1) % 4], i); }
  /* верх борта и щитов: за ним встаёт холодный огонь */
  { const E = SHIPRAIL.slice().sort((p, q) => p[0] - q[0]), x0 = E[0][0], x1 = E[E.length - 1][0], n = x1 - x0 + 1, y = new Float32Array(n), k = new Float32Array(n); for (let i = 0; i < n; i++) { const x = x0 + i; let a = 0; while (a < E.length - 2 && E[a + 1][0] < x) a++; let t = -lerp(E[a][1], E[a + 1][1], (x - E[a][0]) / (E[a + 1][0] - E[a][0])); for (const [sx, sy] of SH) { const d = Math.abs(x - sx); if (d < 10.5) t = Math.min(t, sy - WORLD_UP - Math.sqrt(110 - d * d)); } y[i] = t + 1; k[i] = smooth((Math.abs(x - THRONEX) - 34) / 12) * smooth(i / 9) * smooth((n - i) / 9); } SHIPTOP = { x0, y, k }; }
  /* погребальный сруб на палубе */
  { const x0 = X - 126, x1 = X - 42, y = base - H - 4; b.poly([x0 - 6, y - 26, (x0 + x1) / 2, y - 62, x1 + 6, y - 26], (x, yy) => r[(x + yy) % 8 < 1 ? 1 : x > (x0 + x1) / 2 ? 4 : 2]); b.path([x0 - 6, y - 26, (x0 + x1) / 2, y - 62, x1 + 6, y - 26], r[6], 3); b.path([(x0 + x1) / 2 - 7, y - 58, (x0 + x1) / 2 + 11, y - 74], r[5], 3); b.path([(x0 + x1) / 2 + 7, y - 58, (x0 + x1) / 2 - 11, y - 74], r[3], 3); b.rect(x0, y - 26, x1 - x0, 30, (x, yy) => { if (x > x0 + 30 && x < x0 + 54) return hex('#0b1218'); return r[(x - x0) % 9 === 0 ? 0 : (x - x0) % 9 === 8 ? 5 : 3]; }); }
}
let SHIPEYE = null, SHIPTOP = {}; const SHIPRAIL = [];
/* трон из корабельных досок: спинка — нос малой ладьи */
function shipThrone(b, x, base) { const r = ramp('#0f0d0b #1e1914 #33291f #4d3e2e #6b573f #8c7354 #b0946c #cfb489'); for (const [q, h, k] of [[-19, 84, 3], [-9, 98, 4], [1, 104, 4], [11, 92, 3]]) { b.poly([x + q, base, x + q, base - h, x + q + 5, base - h - 7, x + q + 9, base - h, x + q + 9, base], (px, y) => r[clamp(px === x + q ? 1 : px > x + q + 7 ? k + 1 : k - (vnoise(px / 3, y / 13, q + 40) > .7 ? 1 : 0), 0, 7)]); b.path([x + q, base - h, x + q + 5, base - h - 7, x + q + 9, base - h], r[6]); } b.rect(x - 22, base - 66, 46, 5, r[5]); b.rect(x - 22, base - 66, 46, 1, r[7]); b.rect(x - 22, base - 62, 46, 1, r[0]); for (const d of [-1, 1]) { const X = x + 1 + d * 21, C = wayOf([[X - d * 1, base - 20], [X, base - 56], [X + d * 2, base - 78], [X - d * 3, base - 97], [X - d * 1, base - 112], [X + d * 7, base - 121]]), W = t => t < .7 ? 4.4 : lerp(4.4, 7.4, smooth((t - .7) / .3)); maneOn(b, C, W, d, .7, r, { k: d > 0 ? 4 : 3, locks: 5 }); serpentSpar(b, C, W, d, .7, r, { k: d > 0 ? 4 : 3, from: 30 }); dragonFace(b, X + d * 7, base - 121, d, .7, r, { k: d > 0 ? 4 : 3 }); }
  b.rect(x - 24, base - 14, 50, 6, r[5]); b.rect(x - 24, base - 14, 50, 1, r[7]); b.rect(x - 24, base - 9, 50, 1, r[0]); b.rect(x - 22, base - 8, 46, 8, (px, y) => r[(px - x) % 8 === 0 ? 0 : 3]); for (const q of [-25, 21]) { b.rect(x + q, base - 36, 6, 36, (px) => r[px === x + q ? 1 : px === x + q + 5 ? 6 : 4]); b.rect(x + q - 1, base - 38, 9, 4, r[6]); b.rect(x + q - 1, base - 35, 9, 1, r[1]); } b.poly([x - 18, base - 14, x + 20, base - 14, x + 15, base - 3, x + 4, base - 7, x - 6, base - 2, x - 14, base - 7], hex('#5c4a35')); b.path([x - 18, base - 14, x + 20, base - 14], hex('#8f7650')); }
PAINTROOM.ship = (b, r) => {
  const U = WORLD_UP, f = U - F4, C = HUE.carve; /* сама скала закрывает торцы, посередине — открытая тьма, где стоит дружина */
  for (const [a, z, s] of [[r.x0 - 14, 2742, 1], [3196, r.x1 + 14, 2]]) blocks(b, a, z, f, U - r.top - 6, 420 + s, { lo: 1, clip: (x, y) => { const e = s === 1 ? 2742 - x : x - 3196; return e > vnoise(y / 17, 1, s) * 14 + ((y / 15 | 0) & 1) * 6; } });
  beltCourse(b, r.x0 - 14, 2730, f - 116, 12, 425, { runes: 1 }); beltCourse(b, 3208, r.x1 + 14, f - 116, 12, 426, { runes: 1 });
  /* ступень, на которой стоит ладья */
  b.rect(2744, f - 16, 452, 16, wash(C, 3, 30, 7, 427)); b.rect(2744, f - 16, 452, 2, C[6]); b.rect(2744, f - 2, 452, 2, C[0]); for (let x = 2752; x < 3190; x += 12) { const k = x * 7 % 9; rune9(b, x + 1, f - 11, k, C[5]); rune9(b, x, f - 11, k, C[0]); } burialShip(b, SHIPX, f - 15);
  for (const [x, w, h, s] of [[2770, 58, 20, 3], [2846, 36, 11, 4], [3046, 44, 13, 5], [3184, 56, 24, 6]]) hoard(b, x, f - 5, w, h, s); shipThrone(b, THRONEX, f - 5); for (const [x, k] of [[2744, 3], [2816, -4], [2888, 5], [3014, -3], [3160, 4]]) swordGrave(b, x, f - 3, k);
  riseArt(b, f - 5); for (const x of [2700, 3206]) { castL(b, x, f - 214, f - 4, 10); column(b, x, f, 28, 214, 430 + x, { kinds: ['knot', 'weave', 'oct'], moss: .1, wear: 3, cap: 1 }); } corners(b, r, { top: 70, side: 20, k: .7 }); floorTop(b, r.x0 - 14, r.x1 + 14, F4, 25);
};
