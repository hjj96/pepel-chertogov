'use strict';
/* Чёрный бор: старый еловый лес к западу от стоянки. Стволы в три обхвата, сырой мох, охотничий лабаз, хижина ловчего
   и поляна со стоячими камнями, где каждый вечер варят и каждый вечер воскресает вепрь Сэхримнир. */

const WOODS = {
  bark: ramp('#0f0c0a #1a1511 #28211a #392f24 #4c4030 #63543f #7e6d52 #9d8b6a'),   // старая еловая кора
  moss: ramp('#0f1811 #182517 #24371c #344c21 #4a6429 #668035 #8a9c4a'),
  litter: ramp('#0f0e0a #1a1811 #272318 #372f1f #4a3e27 #5f5031 #7b683f #998352'), // хвойная подстилка
  needle: ramp('#070f0d #0c1a16 #132a21 #1c3c2c #295139 #3b6a47 #5f8f5c'),
  slab: ramp('#10120f #1c1f1b #2b2f2a #3d423b #53584e #6b6f62 #868877 #a5a48f'),    // стоячие камни
  haze: hex('#87968a'),
};
/* кора крупными вертикальными пластами: слева тень, справа свет */
const plates = (r, cx, hw, seed, k0 = 0) => (x, y) => {
  const q = hw(y), u = (x + .5 - cx(y)) / q, s = (u + (vnoise(y / 40, 3, seed) - .5) * .36) * q / 6.5 + vnoise(y / 66, 7, seed + 1) * 1.2, id = Math.floor(s), f = s - id, n = vnoise(y / 21, id * 5.3, seed + 2) * .7 + hash2(id, 1, seed + 3) * .3;
  let k = (u < -.62 ? 1 : u < -.2 ? 2 : u < .42 ? 3 : u < .8 ? 4 : 3) + k0; k += n > .66 ? 1 : n < .3 ? -1 : 0; if (f < .17) k -= 2; else if (f > .84 && u > -.1) k += 1; return r[clamp(k, 0, r.length - 1)];
};
/* корень: выходит из ствола и уходит в землю, под ним пусто не бывает. dir — куда, L — вылет, H — на какой высоте выходит */
function rootOf(b, x, base, dir, L, H, seed, r, moss = .5) {
  const M = WOODS.moss, n = Math.ceil(L); for (let i = -2; i <= n; i++) {
    const u = clamp(i / n, 0, 1), top = base - H * Math.pow(1 - u, 2.1) - (u < .96 ? 2 : 0) + (vnoise(i / 9, 2, seed) - .5) * 3 * (1 - u), px = Math.round(x + dir * i), k = vnoise(i / 8, 5, seed + 4) - 1 + moss, d = k > 0 ? 1 + Math.round(k * 7) : 0, T = Math.round(top);
    for (let y = T; y < base + 2; y++) { const v = y - T, c = v < 2 ? 5 : v < 5 + (1 - u) * 5 ? 4 : vnoise(i / 5, y / 3, seed + 6) > .6 ? 2 : 1; b.set(px, y, r[clamp(c - (dir < 0 ? 1 : 0) - (y > base - 3 ? 1 : 0), 0, 7)]); } for (let j = d ? -1 : 0; j < d; j++) b.set(px, T + j, M[clamp((j < 0 ? 5 : j < 1 ? 4 : j < d - 1 ? 3 : 2) - (dir < 0 ? 1 : 0), 0, 6)]);
  }
}
/* ствол в три обхвата: уходит под самый верх кадра. top — где кончается рисунок, o.boughs — на каких высотах висят лапы [высота, сторона, длина] */
function elder(b, x, base, w, top, seed, o = {}) {
  const r = o.r || WOODS.bark, R = rng(seed), lean = o.lean ?? R.range(-.02, .02), M = WOODS.moss, H = base - top, cx = y => x + (base - y) * lean + Math.sin((base - y) / 90 + seed) * 1.6, hw = y => { const u = (base - y) / 420; return w / 2 * (1 - u * .34) * (1 + .34 * Math.exp(-(base - y) / (w * .42))); }, paint = plates(r, cx, hw, seed, o.k0 || 0);
  /* сучья позади ствола */
  for (const [h, s, l, kind] of o.boughs || []) if (kind !== 'front' && base - h > top - 20) limbOf(b, cx(base - h) + s * hw(base - h) * .5, base - h, s, l, seed + h, o);
  for (const [s, l, h] of o.roots || [[-1, w * .72, w * .5], [1, w * .84, w * .58]]) rootOf(b, x + s * w * .4, base, s, l, h, seed + s * 3 + (l | 0), r, o.moss ?? .5);
  for (let y = Math.max(0, top | 0); y < base + 2; y++) { const c = cx(y), q = hw(y); for (let px = Math.round(c - q); px < Math.round(c + q); px++) b.set(px, y, paint(px, y)); }
  /* мох ползёт от корней вверх по теневой стороне, языки рваные */
  const mz = o.moss ?? .5; if (mz) for (let y = base + 1; y > base - H * .8 && y > top; y--) { const c = cx(y), q = hw(y), up = (base - y) / (w * 2.4 + 40); for (let px = Math.round(c - q); px < Math.round(c + q); px++) { const u = (px + .5 - c) / q, n = vnoise(px / 6, y / 15, seed + 8) * .65 + vnoise(px / 2.6, y / 6, seed + 9) * .35, k = n + mz * .52 - up * .5 - (u + 1) * .16 - .52; if (k > 0) b.set(px, y, M[clamp((u < -.4 ? 1 : u < .3 ? 2 : 3) + (k > .16 ? 1 : 0) + (n > .74 ? 1 : 0), 0, 5)]); } }
  /* обломанные сучья и дупло */
  for (let i = 0; i < (o.stubs ?? 4); i++) { const h = R.range(w * 1.6, Math.min(H - 6, 380)), s = R() < .5 ? -1 : 1, y = base - h, l = R.range(5, 15), a = R.range(-.5, .1), x0 = cx(y) + s * hw(y) * .9; b.path([x0, y, x0 + s * l, y + a * l], r[s > 0 ? 4 : 2], 3); b.path([x0, y - 1, x0 + s * l, y + a * l - 1], r[s > 0 ? 6 : 3]); if (R() < .6) for (let j = 0, d = R.int(5, 15); j < d; j++) b.set(x0 + s * l * .7 + (j > d * .5 ? 1 : 0), y + a * l * .7 + 1 + j, M[j < d * .5 ? 3 : 2]); }
  if (o.hole) { const y = base - o.hole, c = cx(y) + (o.holeX || 0), hr = o.holeR || w * .17; b.ellipse(c, y, hr + 2.4, hr * 1.5 + 2.6, r[5]); b.ellipse(c - .8, y + .8, hr + 1.2, hr * 1.5 + 1.6, r[2]); b.ellipse(c, y, hr, hr * 1.5, hex('#070605')); }
  for (const [h, s, l, kind] of o.boughs || []) if (kind === 'front') limbOf(b, cx(base - h) + s * hw(base - h) * .2, base - h, s, l, seed + h, o);
}
/* еловая лапа от ствола: провисает под собственной тяжестью */
function limbOf(b, x, y, dir, L, seed, o = {}) {
  const R = rng(seed), r = o.needle || WOODS.needle, th = clamp(L * .2, 7, 15), n = Math.max(2, Math.round(L / 26)), at = u => [x + dir * L * u, y + L * (.1 * u + .26 * u * u)]; const p = []; for (let i = 0; i <= 12; i++) p.push(...at(i / 12 * .96)); b.path(p, WOODS.bark[2], 2);
  for (let i = n; i >= 0; i--) { const [px, py] = at(.06 + i / (n + .6) * .9), l = L * lerp(.42, .24, i / n) * R.range(.85, 1.15); paw(b, px, py, dir, l, l * .42, th * lerp(1, .74, i / n), r, 3 - (R() < .45 ? 1 : 0), R); if (i < n && R() < .8) paw(b, px, py + 2, -dir, l * .55, l * .34, th * .8, r, 2, R); }
}

/* ---------- дали ---------- */
/* стена елей в дымке: чем дальше, тем бледнее и ровнее тон */
function firWall(w, h, base, seed, o) {
  const b = new Buf(w, h), R = rng(seed), hz = o.haze || WOODS.haze, T = r => r.map(c => mix(c, hz, o.t)), nd = T(WOODS.needle), bk = T(WOODS.bark), L = []; for (let x = -10; x < w + 10; x += R.range(o.step[0], o.step[1])) { const c = vnoise(x / o.pw, 3, seed), hh = lerp(o.lo, o.hi, c) * R.range(.78, 1.12); if (o.gap && o.gap(x)) continue; L.push([x, hh, R.int(0, 1e6), R()]); } L.sort((p, q) => q[1] - p[1]);
  for (const [x, hh, s, k] of L) fir(b, x, base + 6, hh, s, { r: nd, bark: bk, wide: .2 + k * .05, k: 2 + (k > .6 ? 1 : 0), bare: .02 });
  const lit = T(WOODS.moss); for (let x = 0; x < w; x++) { const t = base - 2 - vnoise(x / 40, 1, seed + 5) * 9 | 0; for (let y = t; y < h; y++) b.set(x, y, lit[clamp((y - t < 2 ? 4 : y - t < 7 ? 3 : 2), 0, 6)]); } return calm(b);
}
/* ряд стволов: внизу мох, папоротник и подлесок, вверху — висящие лапы */
function trunkRow(w, h, base, seed, o) {
  const b = new Buf(w, h), R = rng(seed), hz = o.haze || WOODS.haze, T = (r, d = 0) => r.map(c => mix(c, hz, clamp(o.t + d, 0, 1))), bk = T(WOODS.bark), nd = T(WOODS.needle), ms = T(WOODS.moss), fr = T(HUE.pine, .04), lt = T(WOODS.litter), top = new Float32Array(w); for (let x = 0; x < w; x++) top[x] = base - vnoise(x / 120, 1, seed + 5) * o.hill - vnoise(x / 34, 2, seed + 6) * o.hill * .3;
  const at = x => top[clamp(x | 0, 0, w - 1)], L = []; for (let x = R.range(4, 30); x < w; x += R.range(o.step[0], o.step[1])) if (!(o.gap && o.gap(x))) L.push([x, R.range(o.w[0], o.w[1]) * (R() < .2 ? 1.5 : 1), R.int(0, 1e6), R()]);
  /* молодые ёлки между стволами */
  for (let i = 0; i < w * o.young; i++) { const x = R() * w; if (o.gap && o.gap(x) && R() < .6) continue; fir(b, x, at(x) + 5, R.range(o.th[0], o.th[1]), R.int(0, 1e6), { r: nd, bark: bk, wide: .26, k: 2, bare: .02 }); }
  L.sort((p, q) => p[1] - q[1]); for (const [x, tw, s, k] of L) { const S = rng(s), bo = []; for (let i = 0, n = 3 + (k * 4 | 0); i < n; i++) bo.push([S.range(o.crown, h - 30), S() < .5 ? -1 : 1, S.range(o.limb[0], o.limb[1]), S() < .4 ? 'front' : '']); (o.bakePine || elder)(b, x, at(x) + 4, tw, 0, s % 997, { r: bk, needle: nd, boughs: bo, moss: 0, stubs: 3, lean: S.range(-.03, .03) }); }
  /* поваленные и валуны */
  for (let i = 0; i < w * (o.logs || 0); i++) { const x = R() * w, l = R.range(40, 90), y = at(x + l / 2) + 2, t = R.range(6, 10); for (let q = 0; q < l; q++) for (let j = 0; j < t; j++) b.set(x + q, y - j - q * .06 + 3, bk[clamp((j > t - 2 ? 5 : j > t * .5 ? 4 : 2) - (hash2(q >> 3, j >> 1, seed) > .7 ? 1 : 0), 0, 7)]); for (let q = 0; q < l; q++) if (vnoise(q / 9, i, seed) > .45) b.rect(x + q, y - t - q * .06 + 3, 1, 2, ms[4]); }
  for (let i = 0; i < w * (o.stones || 0); i++) { const x = R() * w, s = R.range(22, 50); boulderOf(b, x, at(x) + 5, s, s * .6, R.int(0, 999), { r: T(HUE.rock), mossy: ms.slice(1, 6), moss: .6 }); }
  /* папоротник и кочки по гребню */
  for (let i = 0; i < w * (o.ferns || .05); i++) { const x = R() * w, y = at(x) + 3, n = R.int(4, 7), H = R.range(o.fern[0], o.fern[1]); for (let j = 0; j < n; j++) { const a = -Math.PI / 2 + (j / (n - 1) - .5) * 2.1; let px = x, py = y; for (let q = 0; q < H; q++) { const u = q / H, aa = a + Math.sign(a + Math.PI / 2) * u * .9; px += Math.cos(aa); py += Math.sin(aa); b.set(px, py, fr[3]); const s = (1 - u) * H * .2; for (let e = 1; e < s; e++) { b.set(px - e * .5, py - e * .3, fr[2 + (j & 1)]); b.set(px + e * .5, py + e * .4, fr[3 + (j & 1)]); } } } }
  for (let x = 0; x < w; x++) { const t = Math.round(at(x)), m = vnoise(x / 26, 4, seed + 7), up = Math.round(vnoise(x / 5, 5, seed + 8) * 3); for (let y = t - up; y < h; y++) { const d = y - t, n = vnoise((x + d) / 30, d / 7, seed + 9); b.set(x, y, d < 3 ? ms[d < -up + 1 ? 5 : m > .5 ? 4 : 3] : d < 14 ? (n > .5 ? ms : lt)[clamp(3 - (n > .75 || n < .25 ? 1 : 0), 0, 6)] : lt[clamp(3 - (d - 14) / 14 | 0, 0, 7)]); } } return calm(b);
}

/* ---------- предметы ---------- */
/* спил: светлая древесина кругами */
const RING = ramp('#4a3822 #6b5231 #8c6f45 #ab8c5c #c7aa76 #dcc593');
/* пень, на который встают: плоский спил, кора и корни. x0–x1 — где стоят ступни */
function stumpArt(b, x0, x1, top, base, seed, o = {}) {
  const r = WOODS.bark, a = x0 - LIP, z = x1 + LIP, m = (a + z) / 2, hw0 = (z - a) / 2, H = base - top, hw = y => hw0 * (.94 + .16 * Math.pow(clamp((y - top) / H, 0, 1), 2.2)), paint = plates(r, () => m, hw, seed);
  for (const [s, l, h] of o.roots || [[-1, hw0 * .7, H * .4], [1, hw0 * .8, H * .46]]) rootOf(b, m + s * hw0 * .8, base, s, l, h, seed + s + 5, r, .6);
  for (let y = top; y < base + 2; y++) { const q = hw(y); for (let x = Math.round(m - q); x < Math.round(m + q); x++) b.set(x, y, paint(x, y)); }
  for (let y = top - 4; y < top + 3; y++) { const v = (y + .5 - top + .5) / 3.6, q = hw0 * Math.sqrt(Math.max(0, 1 - v * v)); for (let x = Math.round(m - q); x < Math.round(m + q); x++) { const d = Math.hypot((x - m) / hw0, v), k = Math.floor(d * 7 + vnoise(x / 5, y, seed) * .8); b.set(x, y, d > .93 ? r[v > 0 ? 6 : 4] : RING[clamp((k & 1 ? 3 : 4) - (x < m - hw0 * .4 ? 1 : 0), 0, 5)]); } }
  b.path([m - hw0 * .2, top - 2, m + hw0 * .5, top + 1], RING[1]); mossCap(b, a, a + (z - a) * .4, top + 1, seed, .5, 2); fungi(b, m + hw0 * .5, base - H * .42, 3, seed + 2, 1);
}
/* трутовики полочками. s — в какую сторону растут */
function fungi(b, x, y, n, seed, s = 1) { const R = rng(seed), c = ramp('#4c3420 #7a5531 #a87c48 #cda569 #ead0a0'); for (let i = 0; i < n; i++) { const w = R.range(5, 10), px = x + R.range(-4, 5) * s, py = y - i * R.range(7, 11); for (let j = 0; j < w * .5; j++) { const q = w * Math.sqrt(1 - (j / (w * .5)) ** 2); b.rect(px - q / 2, py + j, q, 1, c[j < 1 ? 4 : j < 2 ? 3 : j < 3 ? 2 : 1]); } b.rect(px - w / 2 + 1, py - 1, w - 2, 1, c[3]); } }
/* папоротник: вайи дугой, перья попарно */
function fernArt(b, x, y, H, seed, o = {}) {
  const R = rng(seed), r = o.r || ramp('#12200f #1c3016 #2b4720 #40642b #5d8438 #83a54c'), n = o.n || R.int(5, 8); const F = []; for (let i = 0; i < n; i++) F.push([(i / (n - 1) - .5) * 2.3 + R.range(-.12, .12), H * R.range(.8, 1.1), R()]); F.sort((p, q) => Math.abs(q[0]) - Math.abs(p[0]));
  for (const [t, L, k] of F) { let px = x, py = y, a = -Math.PI / 2 + t * .55; for (let q = 0; q < L; q++) { const u = q / L; a = -Math.PI / 2 + t * (.55 + u * u * 1.1); px += Math.cos(a); py += Math.sin(a); const s = Math.sin(Math.min(1, u * 1.15 + .1) * Math.PI) * H * .2 * (1 - u * .4) + .6, c = 2 + (k > .5 ? 1 : 0) + (t > 0 ? 1 : 0); if (q % 2 === 0 && u > .08) for (const e of [-1, 1]) { const ba = a + e * 1.15; b.line(px, py, px + Math.cos(ba) * s, py + Math.sin(ba) * s, r[clamp(c + (e * Math.cos(a) < 0 ? 0 : -1), 0, 5)]); } b.set(px, py, r[clamp(c - 1, 0, 5)]); } }
}
/* грибы: шляпка и ножка, у светящихся — свой свет в кадре */
function capsArt(b, x, y, n, seed, o = {}) { const R = rng(seed), c = o.r || ramp('#5a1f14 #8a3420 #b8522c #d98650'), st = ramp('#8f8462 #c2b68c #e6dcb4'); for (let i = 0; i < n; i++) { const px = Math.round(x + (i - (n - 1) / 2) * R.range(5, 8)), h = R.int(3, 7), w = R.int(4, 7); b.rect(px, y - h, 2, h, st[1]); b.set(px, y - h + 1, st[0]); b.rect(px - (w >> 1), y - h - 1, w + 1, 1, c[1]); b.rect(px - (w >> 1), y - h - 2, w + 1, 1, c[2]); b.rect(px - (w >> 1) + 1, y - h - 3, w - 1, 1, c[3]); if (!o.plain) b.set(px, y - h - 2, st[2]); } }

/* узловатый корень: сужается и загибается. cv — куда гнётся */
function gnarl(b, x, y, a, L, th, cv, seed, r) {
  const P = [], n = Math.ceil(L); for (let i = 0; i <= n; i++) { const u = i / n; P.push([x, y, Math.max(.7, th / 2 * Math.pow(1 - u, .8))]); a += (cv / n) + (vnoise(i / 9, 4, seed) - .5) * .16; x += Math.cos(a); y += Math.sin(a); }
  for (const [px, py, q] of P) b.ellipse(px, py, q + .4, q + .4, r[1]); for (const [px, py, q] of P) b.ellipse(px + .3, py - .4, q * .82, q * .82, r[3]); for (const [px, py, q] of P) if (q > 1.2) b.ellipse(px + .5, py - q * .42, q * .5, q * .42, r[5]);
}
/* поваленный великан: ствол, по которому ходят. Слева вывороченный корень, справа полый слом. gap — дупло в боку */
function fallenGiant(b, x0, x1, top, base, seed, o = {}) {
  const r = WOODS.bark, a = x0 - LIP, z = x1 + LIP, T = base - top, M = WOODS.moss, R = rng(seed), y0 = x => top + Math.round((vnoise(x / 60, 3, seed) - .5) * 0), low = x => base + 1 - Math.round(vnoise(x / 40, 5, seed) * 4 * smooth((x - a) / 60));
  /* кора лежит вдоль: пласты длинные, верх на свету */
  for (let x = a; x < z - 8; x++) { const t = y0(x), l = low(x); for (let y = t; y < l; y++) { const v = (y - t) / (l - t), s = (v + (vnoise(x / 50, 4, seed) - .5) * .16) * T / 6.5 + vnoise(x / 90, 8, seed) * 1.3, id = Math.floor(s), f = s - id, n = vnoise(x / 26, id * 5.1, seed + 2) * .7 + hash2(id, 2, seed) * .3; let k = v < .1 ? 5 : v < .34 ? 4 : v < .6 ? 3 : v < .82 ? 2 : 1; k += n > .66 ? 1 : n < .3 ? -1 : 0; if (f < .17) k -= 2; else if (f > .84 && v < .6) k++; b.set(x, y, r[clamp(k, 0, 7)]); } }
  /* слом: светлое кольцо и чернота внутри */
  { const cx = z - 10, cy = (top + base) / 2, ry = T / 2, rx = T * .2; for (let y = top; y < base + 1; y++) { const v = (y + .5 - cy) / ry, q = rx * Math.sqrt(Math.max(0, 1 - v * v)), jag = hash2(y >> 2, 4, seed) * 7 - 2 + (v < 0 ? 3 : 0); for (let x = cx; x < cx + q + jag; x++) b.set(x, y, r[clamp(4 - Math.round(v * 2), 1, 6)]); } for (let y = Math.floor(cy - ry); y < cy + ry; y++) for (let x = Math.floor(cx + 3 - rx * 1.2); x < cx + 6 + rx * 1.3; x++) { const an = Math.atan2((y - cy) / ry, (x - cx - 3) / rx), d = Math.hypot((x + .5 - cx - 3) / rx, (y + .5 - cy) / ry), out = .93 + (vnoise(an * 5 + 20, 2, seed) - .5) * .22 + (Math.cos(an) > .3 ? hash2(Math.floor(an * 9), 3, seed) * .3 : 0), inn = .6 + (vnoise(an * 3 + 20, 5, seed) - .5) * .3; if (d > out) continue; b.set(x, y, d < inn ? hex(d < inn - .12 ? '#070504' : '#120d09') : RING[clamp((y < cy ? 4 : 3) - (d > out - .1 ? 1 : 0) - (hash2(Math.floor(an * 14), d * 6 | 0, seed) > .66 ? 1 : 0) - (d < inn + .08 ? 1 : 0), 0, 5)]); } }
  /* вывороченный корень: ком земли и лучи корней */
  if (o.plate !== 0) {
    const cx = a - 2, cy = base - T * .6, S = HUE.soil, H = T * .98, bark = r;
    for (const [an, l, t, cv] of [[-2.75, .78, 8, -.9], [-2.2, 1, 10, .7], [-1.72, .92, 9, -.8], [2.85, .84, 9, .8], [2.35, .7, 8, -.5], [-1.25, .72, 7, .9], [-2.5, .6, 6, 1.2]]) gnarl(b, cx + Math.cos(an) * T * .2, cy + Math.sin(an) * H * .5, an, l * T, t, cv, seed + (an * 100 | 0), bark);
    for (let y = Math.floor(cy - H); y < base + 1; y++) for (let x = Math.floor(cx - T * .5); x < cx + T * .4; x++) { const dx = (x - cx) / (T * .34), dy = (y - cy) / (H * .86), d = Math.hypot(dx, dy) + (vnoise(x / 7, y / 7, seed + 1) - .5) * .42; if (d > 1) continue; const n = vnoise(x / 6, y / 5, seed + 2); b.set(x, y, S[clamp((dx > .2 ? 4 : dx > -.4 ? 3 : 2) + (n > .66 ? 1 : n < .3 ? -1 : 0) - (y > base - 8 ? 1 : 0), 0, 5)]); }
    for (let i = 0; i < 9; i++) { const an = i * 2.4, l = .25 + (i % 4) * .18, px = cx + Math.cos(an) * l * T * .3, py = cy + Math.sin(an) * l * H * .74, w = 4 + (i * 7 % 5); boulderOf(b, px, py + w * .4, w * 1.5, w, seed + i, { moss: 0 }); }
    for (const [px, py, an, l, t, cv] of [[.1, -.62, -.4, .5, 6, 1.6], [.16, -.2, .3, .44, 6, 1.2], [.05, .22, .7, .4, 5, 1], [-.1, -.4, 2.4, .5, 6, -1.4], [-.06, .1, 2.2, .44, 5, -1]]) gnarl(b, cx + px * T, cy + py * H, an, l * T, t, cv, seed + (py * 90 | 0), bark);
    for (let x = cx - T * .55 | 0; x < cx + T * .4; x++) { let y = cy - H * 1.2 | 0; while (y < base && !b.get(x, y)) y++; if (y < base - 8 && b.get(x, y + 7) && b.get(x, y + 12) && vnoise(x / 6, 3, seed) > .4) for (let j = -1; j < 3 + vnoise(x / 3, 6, seed) * 6; j++) b.set(x, y + j, M[j < 0 ? 5 : j < 2 ? 4 : 3]); }
  }
  /* дупло в боку */
  if (o.gap) { const [gx, gw, gh] = o.gap, cy = base - gh * .5 + 1; for (let y = Math.floor(base - gh); y < base + 1; y++) { const v = (y + .5 - cy) / (gh * .5), q = gw / 2 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v), 2.4)), .5) + (hash2(y >> 1, 3, seed) - .5) * 3; if (y > cy) { const e = gw / 2 * (1 - (v * .06)); for (let x = Math.round(gx - e); x < gx + e; x++) b.set(x, y, x < gx - e + 2 ? r[2] : x > gx + e - 3 ? r[6] : hex('#080706')); } else for (let x = Math.round(gx - q); x < gx + q; x++) b.set(x, y, x < gx - q + 2.5 ? r[1] : x > gx + q - 3 || y < base - gh + 3 ? r[6] : hex('#080706')); } for (let i = 0; i < 6; i++) { const px = gx + (i - 2.5) * gw * .15, l = R.int(3, 9); for (let j = 0; j < l; j++) b.set(px, base - gh + 3 + j + Math.abs(i - 2.5) * 1.4, M[j < l * .5 ? 3 : 2]); } }
  for (const [x, y, n] of o.fungi || []) fungi(b, x, y, n, seed + x, 1);
  /* сучья вверх и мох по хребту */
  for (const [x, l, k] of o.snags || []) { b.path([x, top + 4, x + k * l * .4, top - l * .6, x + k * l * .9, top - l], r[3], 5); b.path([x + 1, top + 2, x + k * l * .4 + 1, top - l * .6, x + k * l * .9 + 1, top - l], r[5], 2); b.path([x + k * l * .4, top - l * .6, x + k * l * .2, top - l * .95], r[3], 2); }
  b.poly([a + 6, top - 3, z - 8, top - 3, z - 4, top + 2, a, top + 2], (x, y) => r[y < top - 1 ? 4 : 5]); b.line(a, top + 2, z - 5, top + 2, r[6]); mossCap(b, a, z - 4, top, seed, .72);
}
/* помост охотника между стволами: настил, подкосы от ствола под самый край, перила из жердей. braces — [где врублен в ствол, сторона, вынос] */
function perchDeck(b, x0, x1, top, base, seed, o = {}) {
  const r = HUE.wood; for (const [x, s, n] of o.braces || []) strut45(b, x, s, top + 10 + n, top + 8, seed + x, 4, { r, t: 6 }); deckArt(b, x0, x1, top, seed); b.rect(x0 - 2, top + 5, x1 - x0 + 4, 3, r[2]); b.rect(x0 - 2, top + 5, x1 - x0 + 4, 1, r[4]);
  for (const x of o.rails || []) { b.rect(x, top - 19, 3, 19, r[3]); b.rect(x + 2, top - 19, 1, 19, r[5]); } if (o.rail) { const [a, z] = o.rail; b.rect(a, top - 17, z - a, 3, r[3]); b.rect(a, top - 17, z - a, 1, r[6]); b.rect(a, top - 9, z - a, 2, r[2]); b.rect(a, top - 9, z - a, 1, r[4]); }
}
/* висячий мост: доски ровные, верёвки провисают */
function ropeWalk(b, x0, x1, top, seed) {
  const r = HUE.wood, c = [hex('#c0a872'), hex('#8a7448'), hex('#5a4a2c')], sag = (u, d) => 4 * u * (1 - u) * d; for (let x = x0; x < x1; x += 7) { const k = hash2(x, 1, seed), w = 6; b.rect(x, top, w, 4, r[k > .6 ? 5 : k < .3 ? 3 : 4]); b.rect(x, top, w, 1, r[k > .4 ? 7 : 6]); b.rect(x, top + 3, w, 1, r[1]); b.set(x + 1, top + 1, r[1]); b.rect(x + w, top + 1, 1, 2, r[0]); }
  for (let x = x0; x <= x1; x++) { const u = (x - x0) / (x1 - x0), y = top - 24 + sag(u, 9); b.set(x, y, c[x % 4 < 2 ? 0 : 1]); b.set(x, y + 1, c[2]); if ((x - x0) % 14 === 7) for (let j = y + 2; j < top; j++) b.set(x, j, c[j % 3 ? 1 : 2]); b.set(x, top + 5 + sag(u, 5), c[1]); }
}
/* хижина ловчего: сруб, дерновая крыша, рога над дверью */
function lodge(b, x, base, seed) {
  const r = HUE.wood, W2 = 56, hw = 40, M = WOODS.moss, st = HUE.rock, eave = base - 42, peak = base - 96, S = HUE.soil;
  boulderOf(b, x - 48, base + 3, 24, 13, 7, { moss: .5 }); b.rect(x - W2 + 6, base - 5, W2 * 2 - 12, 6, wash(st, 3, 9, 4, seed)); b.rect(x - W2 + 6, base - 5, W2 * 2 - 12, 1, st[5]);
  for (let i = 0; i < 6; i++) { const y = base - 11 - i * 7; b.rect(x - W2 + 9, y, W2 * 2 - 18, 7, (px, py) => { const v = py - y, n = vnoise(px / 13, i * 3, seed) > .66 ? 1 : 0; return r[clamp([5, 5, 4, 3, 3, 2, 0][v] + n - (px < x - 30 ? 1 : 0), 0, 7)]; }); }
  /* торцы брёвен по углам */
  for (const [e, k] of [[-W2 + 7, 0], [W2 - 9, 1]]) for (let i = 0; i < 6; i++) { const y = base - 8 - i * 7; b.ellipse(x + e + .5, y + .5, 4.2, 3.8, r[1]); b.ellipse(x + e + .5, y + .2, 3.4, 3, RING[k ? 3 : 2]); b.ellipse(x + e + .8, y, 1.6, 1.4, RING[k ? 4 : 3]); b.set(x + e, y, RING[1]); }
  /* фронтон из досок и дерновая крыша */
  for (let px = x - W2 + 4; px < x + W2 - 4; px++) { const u = Math.abs(px + .5 - x) / W2, yt = lerp(peak + 8, eave, u) | 0; for (let y = yt; y < eave; y++) b.set(px, y, r[(px - x + 400) % 9 === 0 ? 1 : clamp((hash2((px - x + 400) / 9 | 0, 3, seed) > .6 ? 4 : 3) - (px < x - 14 ? 1 : 0) - (y < yt + 6 ? 2 : 0), 0, 7)]); }
  for (const s of [-1, 1]) for (let i = 0; i <= W2 + 10; i++) { const u = i / W2, px = x + s * i, y = lerp(peak, eave, u) + Math.sin(u * 2.6) * 2, n = vnoise(px / 9, 2, seed), th = 9 + n * 3; for (let j = 0; j < th; j++) b.set(px, y + j, j < 1 ? M[s > 0 ? 6 : 4] : j < 4 ? M[(s > 0 ? 4 : 3) + (vnoise(px / 5, j, seed + 3) > .6 ? 1 : 0)] : j < th - 3 ? S[3 + (vnoise(px / 3, j / 2, seed + 4) > .6 ? 1 : 0)] : r[j < th - 1 ? 4 : 1]); if (hash2(px, 5, seed) > .55) { const l = 2 + hash2(px, 6, seed) * 5 | 0; for (let j = 0; j < l; j++) b.set(px + (j > l * .6 ? s : 0), y - 1 - j, M[j > l * .5 ? 6 : 5]); } if (hash2(px, 7, seed) > .72) for (let j = 0, l = 3 + hash2(px, 8, seed) * 6; j < l; j++) b.set(px, y + th + j, M[j < l * .5 ? 3 : 2]); }
  /* коньковые доски крест-накрест с драконьими головами */
  for (const s of [-1, 1]) { b.path([x + s * 2, peak + 4, x - s * 9, peak - 11], r[s > 0 ? 3 : 5], 3); b.path([x - s * 9, peak - 11, x - s * 14, peak - 12, x - s * 16, peak - 9], r[s > 0 ? 3 : 5], 2); b.set(x - s * 12, peak - 12, r[0]); }
  /* дверь, порог и огонёк в окошке */
  { const dx = x + 8, dw = 21, dh = 33, dy = base - 4 - dh; b.rect(dx - 3, dy - 3, dw + 6, dh + 3, r[2]); b.rect(dx - 3, dy - 3, dw + 6, 2, r[6]); b.rect(dx + dw, dy, 2, dh, r[5]); for (let i = 0; i < 4; i++) b.rect(dx + i * 5.25, dy, 5, dh, r[i & 1 ? 3 : 4]); for (let i = 1; i < 4; i++) b.rect(dx + i * 5.25 - .5, dy, 1, dh, r[1]); for (const y of [dy + 5, dy + 24]) { b.rect(dx, y, 14, 3, HUE.iron[2]); b.rect(dx, y, 14, 1, HUE.iron[4]); } b.rect(dx + 15, dy + 15, 3, 4, HUE.iron[4]); b.rect(dx - 5, base - 5, dw + 10, 4, st[5]); b.rect(dx - 5, base - 5, dw + 10, 1, st[7]); }
  { const wx = x - 34, wy = base - 34; b.rect(wx - 2, wy - 2, 18, 15, r[2]); b.rect(wx, wy, 14, 11, hex('#d98a34')); b.rect(wx + 1, wy + 1, 12, 5, hex('#f4c060')); b.rect(wx + 6, wy, 2, 11, r[2]); b.rect(wx, wy + 5, 14, 1, r[2]); b.rect(wx - 3, wy + 13, 20, 2, r[5]); b.rect(wx - 3, wy + 15, 20, 1, r[1]); }
  /* рога над дверью */
  { const hx = x + 18, hy = base - 50, c = IVORY; b.ellipse(hx, hy + 2, 3, 4.4, c[3]); b.set(hx - 1, hy + 1, INK); b.set(hx + 1, hy + 1, INK); for (const s of [-1, 1]) { b.path([hx + s * 2, hy - 1, hx + s * 8, hy - 5, hx + s * 11, hy - 13], c[2], 2); b.path([hx + s * 8, hy - 5, hx + s * 13, hy - 8], c[3]); b.path([hx + s * 10, hy - 9, hx + s * 6, hy - 14], c[3]); } }
  rubble(b, x - W2 - 2, x + W2 + 4, base + 1, seed, { sides: 14 });
}
/* шкура на сушилке */
function hideRack(b, x, base, seed) { const r = HUE.wood, h = ramp('#3a2418 #57371f #7a4f2b #9a6a3c #b98a55'); for (const s of [-1, 1]) { b.path([x + s * 19, base, x + s * 15, base - 46], r[3], 4); b.path([x + s * 19 + 1, base, x + s * 15 + 1, base - 46], r[5]); } b.path([x - 20, base - 41, x + 20, base - 43], r[3], 4); b.path([x - 20, base - 43, x + 20, base - 45], r[6]); for (let px = -14; px < 15; px++) { const u = px / 14, t = base - 38 + Math.round(Math.abs(u) * 2), l = 27 - Math.abs(u) * 5 + (Math.abs(u) > .6 ? 6 : 0) + (vnoise(px / 2.5, 1, seed) - .5) * 4; for (let j = 0; j < l; j++) b.set(x + px, t + j, h[clamp(2 + (vnoise(px / 5, j / 7, seed) > .6 ? 1 : 0) + (u > .4 ? 1 : 0) - (Math.abs(u) > .86 || j > l - 2 ? 1 : 0), 0, 4)]); } for (const [a, c] of [[-13, -1], [0, 0], [13, 1]]) { b.path([x + a, base - 38, x + a + c * 3, base - 44], hex('#c0a872')); } }
/* скальный выступ с логовом: глыбы одна на другой, под ними тёмный лаз */
function denArt(b, x0, x1, base, seed) {
  const W2 = x1 - x0, m = (x0 + x1) / 2, r = HUE.rock; boulderOf(b, x0 + W2 * .16, base + 5, W2 * .42, 74, seed, { moss: .55 }); boulderOf(b, x1 - W2 * .14, base + 5, W2 * .4, 64, seed + 3, { moss: .55 });
  boulderOf(b, m, base - 34, W2 * .78, 56, seed + 7, { moss: .6, n: 8 });
  /* лаз */
  for (let x = m - 34 | 0; x < m + 36; x++) { const u = (x - m - 1) / 35, t = base - 44 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.6)), .6) - (vnoise(x / 5, 2, seed) - .5) * 6; for (let y = Math.round(t); y < base + 1; y++) b.set(x, y, y < t + 2 ? r[u > 0 ? 5 : 1] : u > .86 ? r[4] : u < -.88 ? r[1] : hex(y > base - 9 ? '#0e0c09' : '#080706')); }
  for (const [x, l] of [[-22, 9], [-11, 13], [2, 8], [15, 12], [25, 8]]) for (let j = 0; j < l; j++) b.rect(m + x - (l - j) / 6, base - 41 + Math.abs(x) * .28 + j, Math.max(1, (l - j) / 3.4), 1, r[j < 3 ? 2 : 3]);
}
/* стоячий камень: плита с обколотой макушкой, свет справа. mark — вырезанный знак, crack — сколько на нём трещин */
function menhir(b, x, base, w, h, seed, o = {}) {
  const r = o.r || WOODS.slab, R = rng(seed), lean = o.lean ?? 0, tilt = o.tilt ?? (R() - .5) * .5, edge = (y, s) => { const u = (base - y) / h; return x + lean * u * h + s * w / 2 * (1 - u * .2 + Math.sin(u * 3 + seed) * .05) + (vnoise(y / 9, s + 3, seed) - .5) * 5; }, T = px => base - h + (px - x) * tilt + Math.pow(Math.abs(px - x - lean * h) / (w * .5), 3) * w * .2 + (vnoise(px / 5, 1, seed) - .5) * 5, side = w * .24;
  for (let y = Math.floor(base - h - 12); y < base + 2; y++) { const a = Math.round(edge(y, -1)), z = Math.round(edge(y, 1)), g = a + side * (1 + (vnoise(y / 14, 6, seed) - .5) * .5); for (let px = a; px < z; px++) { const t = T(px); if (y < t) continue; const n = vnoise(px / 13 + y * .02, y / 11, seed + 2), l = px < g; let k = l ? 2 : 4; k += n > .7 ? 1 : n < .26 ? -1 : 0; if (y < t + 2) k = l ? 4 : 7; else if (Math.abs(px - g) < .8) k = l ? 3 : 6; else if (px >= z - 1) k = 6; else if (px === a) k = 1; if (y > base - h * .1) k--; b.set(px, y, r[clamp(k, 0, 7)]); } }
  /* знак врезан: тёмная борозда и светлая кромка */
  const cx = x + side * .5, cy = base - h * (o.at ?? .62), S = (o.size || w * .3), cut = p => { b.path(p.map((v, i) => i % 2 ? v + 1 : v + 1), r[6]); b.path(p, r[1], S > 9 ? 2 : 1); }; if (o.mark === 'spiral') { const p = []; for (let i = 0; i <= 44; i++) { const a = i * .33, q = S * i / 44; p.push(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } cut(p); } else if (o.mark === 'boar') boarMark(b, Math.round(cx - 11), Math.round(cy - 7), r); else if (o.mark === 'sun') { const p = []; for (let i = 0; i <= 16; i++) p.push(cx + Math.cos(i / 16 * TAU) * S * .6, cy + Math.sin(i / 16 * TAU) * S * .6); cut(p); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; cut([cx + Math.cos(a) * S * .75, cy + Math.sin(a) * S * .75, cx + Math.cos(a) * S * 1.1, cy + Math.sin(a) * S * 1.1]); } } else if (o.mark === 'runes') for (let i = 0; i < 4; i++) rune9(b, cx - 3 + (i & 1), cy - S + i * 11, i * 5 + seed, r[1]);
  const M = WOODS.moss; for (let y = base + 1; y > base - h - 10; y--) for (let px = Math.floor(x - w * .7); px < x + w * .7; px++) { if (!b.get(px, y) || y < T(px) || px < edge(y, -1) || px > edge(y, 1)) continue; const up = (base - y) / h, k = vnoise(px / 7, y / 8, seed + 8) * .7 + vnoise(px / 3, y / 3, seed + 9) * .3 + (o.moss ?? .4) * .5 - up * .55 + (y < T(px) + 3 ? .55 : 0) - .52; if (k > 0) b.set(px, y, M[clamp((px < x - w * .2 ? 2 : 3) + (k > .14 ? 1 : 0), 0, 5)]); }
  for (let i = 0; i < (o.crack || 0); i++) { let px = x + R.range(-.24, .36) * w, y = T(px) + 3, d = R() < .5 ? -1 : 1; for (let j = 0; j < h * (.3 + i * .2); j++) { if (R() < .3) px += d; if (R() < .1) d = -d; b.set(px, y + j, r[0]); b.set(px + 1, y + j, r[j % 3 ? 6 : 1]); if (i > 1) b.set(px - 1, y + j, r[1]); } }
}
/* вепрь, как его выбивали на камне: гребень щетины, клык, короткие ноги */
const BOARMARK = ['.....1.1.1.1..........', '...1.1111111.1........', '..1111111111111.......', '1.11111111111111......', '.1111111111111111.....', '.11111111111111.111...', '.1111111111111111111.1', '.111111111111111111111', '..1111111111111111.1..', '..11.111..111.11......', '..11..11...11..11.....', '..1...1....1...1......'];
function boarMark(b, x, y, r) { for (const [d, c] of [[1, r[6]], [0, r[1]]]) BOARMARK.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i] === '1' && b.get(x + i + d, y + j + d)) b.set(x + i + d, y + j + d, c); }); }
/* котёл Эльдхримнир: в нём каждый вечер варят вепря */
function cauldron(b, x, base, s, seed) {
  const m = HUE.iron, w = HUE.wood, R = 34 * s, cy = base - 40 * s; for (const [a, z, k] of [[-46, 6, 3], [46, -6, 4]]) { b.path([x + a * s, base, x + z * s, base - 112 * s], w[k - 1], 7); b.path([x + a * s + 1, base, x + z * s + 1, base - 112 * s], w[k + 2], 2); }
  b.path([x + 6, base - 4, x + 2, base - 110 * s], w[1], 6); bind(b, x - 6, base - 106 * s, 13); for (let y = base - 100 * s; y < cy - R * .7; y += 5) { b.rect(x - 1, y, 3, 4, m[3]); b.set(x + 1, y + 1, m[5]); }
  /* угли давно остыли */
  for (let i = 0; i < 9; i++) { const px = x + (i - 4) * 9 * s, l = 16 * s; b.path([px - l / 2, base - 1 - (i % 3) * 2, px + l / 2, base - 4 - (i * 5 % 4)], w[i & 1 ? 1 : 0], 4); b.path([px - l / 2, base - 3 - (i % 3) * 2, px + l / 2, base - 6 - (i * 5 % 4)], HUE.ash[4]); }
  for (let y = Math.floor(cy - R * .62); y < cy + R * .86; y++) { const v = (y + .5 - cy) / R, q = R * (v < -.2 ? .93 + (v + .62) * .16 : Math.sqrt(Math.max(0, 1 - Math.pow((v + .2) / 1.06, 2)))); for (let px = Math.round(x - q); px < x + q; px++) { const u = (px + .5 - x) / R, n = vnoise(px / 11, y / 8, seed); let k = 2 + (u > .1 ? 1 : 0) + (u > .46 ? 1 : 0) - (u < -.5 ? 1 : 0) - (v > .4 ? 1 : 0) + (n > .7 ? 1 : n < .25 ? -1 : 0); if (u > .62 && v < .3 && v > -.4) k = 5; b.set(px, y, m[clamp(k, 0, 5)]); } }
  b.rect(x - R - 1, cy - R * .68, R * 2 + 2, 6, m[2]); b.rect(x - R - 1, cy - R * .68, R * 2 + 2, 1, m[5]); b.rect(x - R - 1, cy - R * .68 + 5, R * 2 + 2, 1, m[0]); b.ellipse(x, cy - R * .68, R * .94, 3.4, hex('#0b0d0c')); b.rect(x - R - 1, cy - R * .68 + 1, R * 2 + 2, 4, (px, y) => m[clamp((px > x ? 3 : 2) + (y === Math.floor(cy - R * .68 + 1) ? 1 : 0), 0, 5)]);
  for (let i = 0; i < 9; i++) rune9(b, x - R * .74 + i * R * .185, cy - R * .2, i * 7 + 3, HUE.rust[3]); for (const sd of [-1, 1]) { b.ellipse(x + sd * R * 1.02, cy - R * .34, 4, 5, m[4]); b.ellipse(x + sd * R * 1.02, cy - R * .34, 2, 3, m[1]); b.path([x + sd * R * 1.02, cy - R * .5, x + sd * R * .3, cy - R * 1.2, x, cy - R * 1.24], m[3], 2); }
}
/* пустота в стволе у самой земли: светлая кромка справа, внутри темно */
function hollowIn(b, gx, base, gw, gh, seed, o = {}) {
  const r = WOODS.bark, M = WOODS.moss; for (let y = Math.floor(base - gh); y < base + 1; y++) { const v = clamp((base - y) / gh, 0, 1), q = gw / 2 * (v < .45 ? 1 - (.45 - v) * .12 : Math.pow(Math.max(0, 1 - Math.pow((v - .45) / .55, 2.3)), .55)) + (hash2(y >> 1, 3, seed) - .5) * 2; for (let x = Math.round(gx - q); x < gx + q; x++) b.set(x, y, x < gx - q + 2.4 ? r[1] : x > gx + q - 3 || v > .94 ? r[6] : hex(v < .16 ? '#120e0a' : '#080706')); }
  if (o.moss !== 0) for (let i = 0; i < 6; i++) { const px = gx + (i - 2.5) * gw * .15, l = 3 + (i * 5 % 7); for (let j = 0; j < l; j++) b.set(px, base - gh + 3 + j + Math.abs(i - 2.5) * 1.4, M[j < l * .5 ? 3 : 2]); }
}
/* шест с черепом: граница ловчих угодий */
function skullPole(b, x, base, h, seed) { const w = HUE.wood, R = rng(seed); b.rect(x - 1, base - h, 3, h, w[3]); b.rect(x + 1, base - h, 1, h, w[5]); b.path([x - 9, base - h + 11, x + 10, base - h + 9], w[4], 2); skull(b, x, base - h - 3); for (const s of [-1, 1]) { b.path([x + s * 3, base - h - 6, x + s * 7, base - h - 9, x + s * 9, base - h - 14], IVORY[2]); b.path([x + s * 7, base - h - 9, x + s * 10, base - h - 10], IVORY[2]); } for (const [q, l] of [[-7, 9], [-4, 13], [5, 11], [8, 7]]) { for (let j = 0; j < l; j++) b.set(x + q, base - h + 11 + j, hex('#8a7448')); b.rect(x + q - 1, base - h + 11 + l, 3, 2, R() < .5 ? IVORY[3] : HUE.red[3]); } }
/* чурбак с топором и щепа */
function blockArt(b, x, base) { const w = HUE.wood, m = HUE.iron; for (let y = base - 11; y < base; y++) b.rect(x - 8, y, 17, 1, (px) => WOODS.bark[px < x - 3 ? 2 : px < x + 4 ? 3 : 5]); b.ellipse(x + .5, base - 11, 8.4, 2.6, RING[4]); b.ellipse(x + .5, base - 11, 5, 1.5, RING[3]); b.path([x + 1, base - 12, x + 15, base - 25], w[4], 2); b.path([x + 2, base - 13, x + 15, base - 26], w[6]); b.poly([x - 4, base - 12, x + 3, base - 17, x + 6, base - 13, x + 1, base - 10], m[3]); b.path([x - 4, base - 12, x + 3, base - 17], m[5]); for (let i = 0; i < 9; i++) b.rect(x - 16 + i * 4 + (i & 1), base - 1 - (i % 3 === 0 ? 1 : 0), 3, 1, RING[2 + (i & 1)]); }

/* ---------- места ---------- */
const pineAt = (x, h, seed, o = {}) => tree(x, h, seed, { r: WOODS.needle, wide: .24, ...o }), backPine = (x, h, seed, o = {}) => dim(x, h, seed, { r: WOODS.needle, wide: .21, haze: .3, hc: hex('#5f7168'), ...o });
function woodEdge(b, Y) { /* опушка: межевой шест, старый пограничный камень */
  const g0 = Y(60) + 1; backPine(96, 250, 101); backPine(150, 190, 102); backPine(276, 270, 103); pineAt(262, 74, 104);
  elder(b, -8, g0, 74, 0, 31, { moss: .6, roots: [[1, 60, 44], [1, 26, 20]], boughs: [[146, 1, 88, 'front'], [206, 1, 66], [262, 1, 100, 'front'], [330, 1, 92, 'front'], [404, 1, 96, 'front'], [470, 1, 90]] });
  elder(b, 206, g0, 42, 0, 32, { boughs: [[150, -1, 60], [170, 1, 74, 'front'], [232, -1, 80, 'front'], [296, 1, 84], [366, -1, 84, 'front'], [440, 1, 80, 'front']], stubs: 5 });
  elder(b, 318, g0, 28, 0, 33, { moss: .35, boughs: [[186, 1, 58, 'front'], [226, -1, 48], [288, 1, 70], [350, -1, 66, 'front'], [430, 1, 70]] });
  skullPole(b, 78, g0, 46, 4); skullPole(b, 150, g0, 38, 5); rstone(b, 112, g0, 30, 50, 61, { runes: RUNES }); boulderOf(b, 134, g0 + 3, 22, 13, 62, { moss: .5 }); boulderOf(b, 246, g0 + 3, 40, 24, 63, { moss: .6 }); fernArt(b, 226, g0, 17, 64); fernArt(b, 178, g0, 13, 65); fernArt(b, 286, g0, 15, 66); capsArt(b, 238, g0, 3, 67);
}
function motherTree(b, Y) { /* ель-мать: дупло с деревянным богом */
  const g0 = Y(540) + 1; backPine(372, 230, 111); backPine(452, 160, 112); backPine(590, 290, 113); backPine(676, 210, 114); pineAt(424, 96, 115); pineAt(664, 82, 116);
  elder(b, 392, g0, 30, 0, 41, { moss: .4, boughs: [[166, -1, 50, 'front'], [210, 1, 60], [280, -1, 76, 'front'], [350, 1, 66, 'front'], [440, -1, 70]] });
  elder(b, 540, g0, 96, 0, 42, { moss: .62, roots: [[-1, 84, 66], [1, 92, 74], [-1, 40, 34], [1, 44, 32]], stubs: 6, boughs: [[196, -1, 110, 'front'], [214, 1, 120, 'front'], [282, -1, 110], [310, 1, 110, 'front'], [388, -1, 120, 'front'], [430, 1, 120, 'front']] });
  hollowIn(b, 538, g0 - 1, 46, 58, 43); woodGod(b, 538, g0 - 1, 3); candles(b, 521, g0 - 2, 2, 44); candles(b, 555, g0 - 2, 2, 45); fungi(b, 584, g0 - 34, 4, 46, 1); fungi(b, 500, g0 - 70, 3, 47, -1);
  fernArt(b, 470, g0, 20, 48); fernArt(b, 612, g0, 18, 49); boulderOf(b, 446, g0 + 3, 34, 20, 50, { moss: .6 }); boulderOf(b, 640, g0 + 3, 26, 14, 51, { moss: .6 }); capsArt(b, 482, g0, 4, 52); fallen(b, 366, g0 - 1, 0);
}
function hunterPerch(b, Y) { /* лабаз: пень, помост, висячий мост над волчьей ямой, гнездо дозорного */
  const g0 = Y(840) + 1, U = WORLD_UP, D = U - 82; backPine(716, 280, 121); backPine(888, 240, 122); backPine(1060, 260, 123); pineAt(704, 66, 124); backPine(940, 170, 125);
  elder(b, 812, g0, 46, 0, 53, { boughs: [[168, -1, 70, 'front'], [186, 1, 60], [240, 1, 90, 'front'], [310, -1, 84, 'front'], [390, 1, 90, 'front'], [460, -1, 80]] }); elder(b, 1004, g0, 54, 0, 54, { moss: .45, boughs: [[196, 1, 80, 'front'], [226, -1, 90, 'front'], [290, 1, 84], [350, -1, 90, 'front'], [430, 1, 92, 'front']] });
  stumpArt(b, 720, 756, U - 42, g0, 55); perchDeck(b, 772, 862, D, g0, 56, { braces: [[795, -1, 15], [829, 1, 25]], rails: [800, 832], rail: [798, 836] }); perchDeck(b, 958, 1046, D, g0, 57, { braces: [[984, -1, 18], [1024, 1, 14]] }); ropeWalk(b, 867, 954, D, 58);
  for (const [x, s] of [[862, 1], [955, -1]]) { b.rect(x, D - 28, 4, 28, HUE.wood[3]); b.rect(x + 3, D - 28, 1, 28, HUE.wood[5]); bind(b, x - 1, D - 27, 6); }
  rungs(b, 838, D + 6, D + 30); for (const [q, l] of [[838, 9], [849, 5]]) b.rect(q, D + 30, 2, l, HUE.wood[4]); { const w = HUE.wood; b.path([846, g0 - 1, 872, g0 - 9], w[3], 2); b.path([850, g0 - 1, 878, g0 - 5], w[5], 2); for (const q of [853, 860, 867]) b.path([q, g0 - 2, q + 3, g0 - 7], w[4]); } /* гнездо повыше */ perchDeck(b, 974, 1034, U - 122, g0, 59, { braces: [[990, -1, 10], [1018, 1, 10]] }); rungs(b, 1038, U - 116, D);
  { const x = 940; for (let j = 0; j < 26; j++) b.set(x, D + 5 + j, hex('#8a7448')); boardSign(b, 712, g0); } fernArt(b, 772, g0, 15, 60); fernArt(b, 1040, g0, 18, 61); boulderOf(b, 1070, g0 + 3, 30, 17, 62, { moss: .6 }); fungi(b, 984, g0 - 30, 3, 63, -1);
}
/* щит из досок: предупреждение о яме */
function boardSign(b, x, base) { const w = HUE.wood; b.rect(x - 2, base - 30, 4, 30, w[3]); b.rect(x + 1, base - 30, 1, 30, w[5]); b.poly([x - 13, base - 31, x + 11, base - 33, x + 18, base - 26, x + 11, base - 19, x - 13, base - 18], w[4]); b.path([x - 13, base - 31, x + 11, base - 33, x + 18, base - 26], w[7]); b.path([x - 13, base - 18, x + 11, base - 19, x + 18, base - 26], w[1]); const r = HUE.red; b.path([x - 6, base - 21, x - 3, base - 29, x, base - 21], r[3]); b.path([x + 1, base - 21, x + 4, base - 28, x + 7, base - 21], r[3]); }
function hunterYard(b, Y) { /* двор ловчего */
  const g0 = Y(1240) + 1; backPine(1128, 300, 131); backPine(1180, 230, 132); backPine(1330, 290, 133); backPine(1400, 200, 134); tree(1372, 150, 24, { kind: 'birch', r: HUE.rust }); pineAt(1096, 92, 135);
  elder(b, 1086, g0, 34, 0, 64, { boughs: [[176, -1, 60, 'front'], [200, 1, 64, 'front'], [270, -1, 70], [330, 1, 80, 'front'], [420, -1, 80, 'front']] });
  lodge(b, 1270, g0, 65); hideRack(b, 1128, g0, 66); { const q = new Buf(48, 34); blockArt(q, 20, 32); b.blit(q.mirror(), 1326 - 27, g0 - 32); } hideTrophies(b, 1190, g0); boulderOf(b, 1392, g0 + 3, 32, 19, 67, { moss: .5 }); xgYard(b, g0); fernArt(b, 1330, g0, 13, 68); rubble(b, 1144, 1178, g0, 69);
}
/* шест с хвостами и рогами: добыча ловчего */
function hideTrophies(b, x, base) { const w = HUE.wood; for (const s of [-1, 1]) { b.rect(x + s * 20 - 1, base - 50, 3, 50, w[3]); b.rect(x + s * 20 + 1, base - 50, 1, 50, w[5]); } b.rect(x - 24, base - 49, 49, 3, w[4]); b.rect(x - 24, base - 49, 49, 1, w[6]); const f = [ramp('#3a3a3c #6a6a68 #a8a69c'), ramp('#3a2418 #6d4526 #a8743f'), ramp('#2a2420 #51473c #857862')]; [[-13, 21, 0], [-3, 17, 1], [8, 23, 2]].forEach(([q, l, k]) => { for (let j = 0; j < l; j++) { const u = j / l, h = Math.round(1.4 + Math.sin(u * Math.PI) * 2.4); for (let e = -h; e <= h; e++) b.set(x + q + e + Math.round(Math.sin(u * 3) * 1.2), base - 46 + j, f[k][e < 0 ? 0 : e < h ? 1 : 2]); } b.rect(x + q - 1, base - 25 + l - 22, 3, 2, hex('#d8d2ba')); }); }
function brookside(b, Y) { /* ручей и каскад */
  const g0 = Y(1500) + 1, U = WORLD_UP; backPine(1450, 210, 141); backPine(1560, 250, 142); backPine(1600, 180, 143); tree(1424, 214, 11, { kind: 'birch' }); tree(1596, 190, 14, { kind: 'birch', r: HUE.rust }); tree(1622, 236, 21, { kind: 'birch' });
  /* скала с уступом, по которому идёт вода */
  shelf(b, 1474, 1532, U - 68, g0, 73, { moss: .5, n: 8, flare: .06, sink: 4 }); boulderOf(b, 1444, g0 + 6, 84, 72, 71, { moss: .6 }); boulderOf(b, 1564, g0 + 6, 86, 84, 72, { moss: .6 });
  fallGate(b, g0, () => { boulderOf(b, 1478, Y(1478) + 3, 20, 9, 77, { moss: .5 }); boulderOf(b, 1530, Y(1530) + 3, 18, 8, 78, { moss: .5 }); fernArt(b, 1480, U - 70, 12, 81); fernArt(b, 1530, U - 70, 11, 82); });
  { const wet = HUE.rock.map(c => mix(c, hex('#16302e'), .42)); boulderOf(b, 1504, g0 + 4, 58, 28, 74, { moss: .25, r: wet }); for (let y = U - 66; y < U - 20; y++) for (let x = 1486; x < 1524; x++) { const c = b.get(x, y), e = Math.min(x - 1486, 1524 - x) / 8; if (c) b.set(x, y, mix(c, hex('#12211f'), Math.min(.5, e * .5))); } }
  for (const [x, w, h, s] of [[1428, 26, 14, 75], [1586, 30, 16, 76], [1478, 20, 9, 77], [1530, 18, 8, 78]]) boulderOf(b, x, Y(x) + 3, w, h, s, { moss: .5 }); fernArt(b, 1416, Y(1416) + 1, 18, 79); fernArt(b, 1612, Y(1612) + 1, 18, 80); brookHead(b, Y); frogPost(b, 1570, Y(1570) + 1); fernArt(b, 1480, U - 70, 12, 81); fernArt(b, 1530, U - 70, 11, 82);
}
function giantOak(b, Y) { /* поваленный великан */
  const g0 = Y(1840) + 1, U = WORLD_UP; backPine(1680, 270, 151); backPine(1790, 200, 152); backPine(1900, 300, 153); backPine(2010, 230, 154); pineAt(1740, 130, 155); pineAt(1950, 112, 156);
  elder(b, 1770, g0, 30, 0, 71, { moss: .3, boughs: [[186, -1, 56, 'front'], [230, 1, 70, 'front'], [300, -1, 70], [370, 1, 74, 'front']] }); elder(b, 2036, g0, 40, 0, 72, { boughs: [[170, 1, 64], [206, -1, 80, 'front'], [280, 1, 80, 'front'], [350, -1, 84, 'front'], [440, 1, 80]] });
  stumpArt(b, 1642, 1680, U - 56, g0, 73, { roots: [[-1, 18, 16], [1, 20, 14]] }); fallenGiant(b, 1712, 1976, U - 94, g0, 12, { gap: [1862, 62, 54], fungi: [[1768, U - 40, 4], [1934, U - 44, 3], [1806, U - 60, 2]], snags: [[1920, 34, 1], [1786, 20, -1]] });
  fernArt(b, 1822, g0, 16, 74); fernArt(b, 1908, g0, 19, 75); fernArt(b, 1994, g0, 22, 76); fernArt(b, 1700, g0, 17, 77); capsArt(b, 1890, g0, 4, 78); capsArt(b, 1840, g0, 2, 79); boulderOf(b, 2016, g0 + 3, 30, 17, 80, { moss: .6 });
}
function wargDen(b, Y) { /* логово под скальным козырьком */
  const g0 = Y(2200) + 1, U = WORLD_UP; backPine(2090, 250, 161); backPine(2190, 310, 162); backPine(2310, 240, 163); pineAt(2076, 84, 164);
  boulderOf(b, 2262, g0 + 5, 96, 92, 81, { moss: .5 }); shelf(b, 2140, 2250, U - 114, g0, 82, { moss: .6, n: 9, flare: .1 }); boulderOf(b, 2284, g0 + 4, 44, 34, 83, { moss: .5 }); shelf(b, 2092, 2138, U - 74, g0, 84, { moss: .6 });
  hollowDen(b, 2198, g0, 78, 50, 85, []); boulderOf(b, 2086, g0 + 3, 22, 13, 86, { moss: .6 }); for (const [x, s] of [[2168, 4], [2232, 9], [2256, 6]]) bonesArt(b, x, g0, s); skull(b, 2178, g0 - 5); fernArt(b, 2306, g0, 18, 87); fernArt(b, 2074, g0, 14, 88);
}
/* лаз под камнем: нависающий край и темнота */
function hollowDen(b, m, base, w, h, seed, teeth = [[-24, 10], [-13, 15], [1, 9], [13, 14], [24, 8]]) { const r = HUE.rock; for (let x = Math.round(m - w / 2); x < m + w / 2; x++) { const u = (x - m) / (w / 2), t = Math.round(base - h * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.8)), .55) - (vnoise(x / 6, 2, seed) - .5) * 9); for (let y = t; y < base + 1; y++) { const d = y - t; b.set(x, y, d < 1 ? r[u > -.2 ? 6 : 3] : d < 3 ? r[1] : u > .9 ? r[4] : u < -.93 ? r[1] : hex(y > base - 8 ? '#120f0b' : d < 9 ? '#0c0b09' : '#070605')); } } for (const [x, l] of teeth) { let t = base - h - 8; while (t < base && b.get(m + x, t) !== hex('#070605')) t++; for (let j = 0; j < l; j++) b.rect(m + x - (l - j) / 7, t - 5 + j, Math.max(1, (l - j) / 3.6), 1, r[j < 4 ? 2 : 3]); } }
function lastFire(b, Y) { /* порог круга */
  const g0 = Y(2360) + 1; backPine(2400, 190, 171); backPine(2440, 260, 172, { haze: .24 }); pineAt(2330, 90, 173); elder(b, 2436, Y(2436) + 1, 38, 0, 91, { moss: .5, boughs: [[164, -1, 70, 'front'], [196, 1, 50], [250, -1, 80, 'front'], [330, 1, 70], [400, -1, 86, 'front']] });
  menhir(b, 2326, g0, 24, 58, 92, { mark: 'boar', size: 8, moss: .3 }); menhir(b, 2404, Y(2404) + 1, 20, 40, 93, { mark: 'spiral', size: 6, moss: .3, lean: .08 }); boulderOf(b, 2300, g0 + 3, 26, 15, 94, { moss: .5 }); fernArt(b, 2316, g0, 14, 95); candles(b, 2326, g0 - 1, 5, 96); fernArt(b, 2458, Y(2458) + 1, 17, 97);
}
/* круг: камни стоят полукольцом, дальние ниже и бледнее */
const RINGSTONES = [[2666, 34, 108, 2, .12, 'sun'], [2732, 26, 88, 3, .22, ''], [2902, 28, 92, 4, .2, 'spiral'], [2966, 36, 114, 5, .1, 'runes']];
function stoneRing(b, Y) {
  const g0 = Y(2820) + 1, far = hex('#b08a58'); for (const [x, w, h, s, t, m] of RINGSTONES) { const q = new Buf(80, h + 30); menhir(q, 40, h + 20, w, h, 300 + s, { mark: m, size: w * .32, moss: .22, lean: (s % 3 - 1) * .04 }); b.blit(q, x - 40, g0 - h - 20, false, c => mix(c, far, t)); }
  cauldron(b, 2822, g0, 1, 97); for (const [x, w, h, s] of [[2640, 22, 12, 1], [2776, 18, 9, 2], [2868, 24, 13, 3], [2996, 20, 11, 4]]) boulderOf(b, x, g0 + 2, w, h, 310 + s, { moss: .3 }); bonesArt(b, 2768, g0, 5); bonesArt(b, 2880, g0, 8); skull(b, 2786, g0 - 5);
  /* за кругом опять стеной стоит бор */
  elder(b, 3140, g0, 70, 0, 98, { moss: .5, boughs: [[150, -1, 80, 'front'], [210, -1, 96], [280, -1, 90, 'front'], [360, -1, 96, 'front'], [440, -1, 90]] }); boulderOf(b, 3112, g0 + 4, 62, 40, 99, { moss: .5 }); backPine(3090, 260, 174, { haze: .2 }); backPine(3040, 180, 175, { haze: .3, hc: far }); backPine(2590, 200, 176, { haze: .26, hc: far }); fernArt(b, 3084, g0, 18, 100);
}
/* лесной ковёр за спинами: мох кочками, папоротник по краю */
function mossCarpet(b, x0, x1, Y, seed) { const M = WOODS.moss, L = WOODS.litter, R = rng(seed); for (let x = x0; x < x1; x++) { const y = Y(x), k = 1 + Math.round(vnoise(x / 11, 1, seed) * 3), dry = vnoise(x / 37, 6, seed) > .62, r = dry ? L : M; b.rect(x, y - k, 1, k + 90, r[3]); b.set(x, y - k, r[vnoise(x / 13, 2, seed) > .55 ? 5 : 4]); } for (let x = x0; x < x1; x += R.range(7, 22)) { const n = R.int(2, 5), y = Y(x | 0) - 1; for (let i = 0; i < n; i++) { const l = R.range(3, 7), a = -Math.PI / 2 + (i - (n - 1) / 2) * .34; b.line(x + i, y, x + i + Math.cos(a) * l, y + Math.sin(a) * l, M[R() < .4 ? 5 : 4]); } } }

/* ---------- передняя кромка ---------- */
/* лесная подстилка: моховой ковёр, под ним тёмная земля с корнями, ниже — склон в хвое и мху */
function frontWoods(f, x0, x1, FY, edge) {
  const M = WOODS.moss, L = WOODS.litter, so = HUE.soil, wd = WOODS.bark, R = rng(601), clump = new Float32Array(x1 + 40), P = []; const wet = x => LAND.water && x > LAND.water[0] && x < LAND.water[1];
  for (let x = x0 - 4; x < x1 + 8;) { const w = R.int(5, 13), h = R.range(5, 9) + vnoise(x / 40, 2, 602) * 5; for (let i = 0; i <= w; i++) if (x + i >= 0) clump[x + i] = Math.max(clump[x + i] || 0, h - Math.pow(Math.abs(i / w * 2 - 1), 2.2) * 4); x += w - 1; }
  for (let x = x0; x < x1; x++) {
    const y = FY(x), tf = clump[x], sd = tf + 5 + vnoise(x / 25, 3, 603) * 10 + vnoise(x / 5, 4, 603) * 2.4, dry = vnoise(x / 37, 6, 604) > .66, st = hash2(x >> 1, 5, 604);
    for (let d = 0; y + d < f.h; d++) {
      let c; if (hollow(x, d)) continue;
      if (d < tf) { const u = d / tf, r = dry && d < 3 ? L : M; c = r[clamp((d < 1 ? (st > .5 ? 6 : 5) : u < .3 ? 4 : u < .62 ? 3 : u < .86 ? 2 : 1) - (st < .2 ? 1 : 0), 0, 6)]; }
      else if (d < sd) c = so[clamp((d - tf < 1.5 ? 0 : 2) + (vnoise(x / 4, d / 2.4, 605) > .66 ? 1 : 0) - (d > sd - 2 ? 1 : 0), 0, 4)];
      else { const X = x + d * 1.2, n = vnoise(X / 58, d / 11, 606) * .68 + vnoise(X / 19, d / 4.5, 607) * .32, m = vnoise(X / 74, d / 17, 608) * .7 + vnoise(X / 21, d / 6, 609) * .3 > .5; c = (m ? M : L)[clamp((m ? 3 : 4) + (n > .6 ? 1 : n < .36 ? -1 : 0) + (d - sd < 2 ? -1 : 0), 0, 6)]; }
      if (edge && x > edge[0] && (x - edge[0]) / (edge[1] - edge[0]) > vnoise(x / 17, d / 9, 612) * .7 + vnoise(x / 5, d / 4, 613) * .3) continue; f.set(x, y + d, murk(c, d, x, 46, 130));
    }
  }
  /* корни: выныривают из-под ковра и уходят в склон */
  const xe = edge ? edge[0] + 20 : x1; for (let x = x0 + R.range(6, 40); x < xe - 60; x += R.range(46, 130)) { const l = R.range(34, 90), d0 = R.range(7, 13), dir = R() < .5 ? 1 : -1, s = R.int(0, 999), th = R.range(2.4, 4.6); if (nearPit(x, 60) || nearPit(x + l, 60) || wet(x) || wet(x + l)) continue; for (let i = 0; i < l; i++) { const u = i / l, px = Math.round(dir > 0 ? x + i : x + l - i), dd = d0 + Math.sin(u * 2.7) * 9 * (.4 + u) + (vnoise(i / 10, 3, s) - .5) * 8, t = th * (1 - u * .7) * (u < .08 ? u / .08 : 1), y = FY(clamp(px, x0, x1 - 1)) + dd; for (let j = -Math.ceil(t); j <= t; j++) f.set(px, y + j, sink(wd[clamp(j < -t * .35 ? 5 : j < t * .4 ? 4 : 2, 0, 7)], dd, 26, 60)); if (vnoise(i / 7, 5, s) > .6) f.set(px, y - t - .6, sink(M[4], dd, 26, 60)); } }
  /* хвоя и шишки: короткие светлые штрихи гурьбой */
  for (let i = 0; i < (xe - x0) / 19; i++) { const cx = R.range(x0 + 10, xe - 20), d = 18 + R() * R() * 44; for (let j = 0; j < R.int(5, 14); j++) { const x = Math.round(cx + R.range(-24, 24)), q = d + R.int(-3, 4) - 3, y = FY(clamp(x, x0, x1 - 1)) + q + 3 | 0, l = R.int(2, 5); if (x + l < x1 && x > x0) f.rect(x, y, l, 1, sink((R() < .5 ? L : M)[q > 34 ? 4 : R() < .4 ? 6 : 5], q, 44, 90)); } }
  /* валуны во мху, папоротник, грибы */
  for (let i = 0; i < (xe - x0) / 52; i++) { const x = R.range(x0 + 12, xe - 24), d = R.range(22, 60), y = FY(x | 0) + d, k = R(); if (nearPit(x, 24) || wet(x)) continue; if (k < .3) { const bw = R.range(14, 30); boulderOf(f, x, y, bw, R.range(7, 14), R.int(1, 900), { moss: .5, tint: c => sink(c, d, 30, 70) }); for (let q = -bw / 2 - 3 | 0; q < bw / 2 + 2; q++) { const X = x + q | 0, e = 1 - Math.pow(Math.abs(q) / (bw / 2 + 3), 3), l = Math.round((1.4 + vnoise(X / 2.6, 3, 611) * 3) * e); for (let j = 0; j < l; j++) f.set(X, y - j, sink(M[j === l - 1 ? 4 : 2], d, 44, 90)); } } else if (k < .62) P.push([x, y, R.range(9, 15), R.int(0, 999), d]); else { const n = R.int(4, 8), c = R.int(3, 5); for (let j = 0; j < n; j++) { const l = R.range(3, 8), a = -Math.PI / 2 + (j / (n - 1) - .5) * 1.2, px = x + j * 1.5; f.line(px, y, px + Math.cos(a) * l, y + Math.sin(a) * l, sink(M[c - (j & 1)], d, 44, 90)); } } }
  const FR = ramp('#12200f #1c3016 #2b4720 #40642b #5d8438 #83a54c'); for (const [x, y, h, s, d] of P) fernArt(f, x, y, h, s, { r: FR.map(c => sink(c, d, 34, 80)) });
  for (const p of PITS) for (let x = Math.max(x0, p.x0 - 9); x < Math.min(x1, p.x1 + 9); x++) for (let d = 0, y = FY(x); d < p.deep + 24; d++) if (hollow(x, d)) f.d[(y + d) * f.w + x] = 0;
}
/* папоротник у самого объектива: тёмные вайи без шва */
function darkFern(W) {
  const w = 720, h = 170, cols = ramp('#1c281a #141d13 #0e150d #090d08'), q = new Buf(w, h), R = rng(661); for (let l = 0; l < 4; l++) {
    const y0 = 34 + l * 26, base = x => y0 + Math.sin(x / w * TAU * (2 + l) + l) * 6 + Math.sin(x / w * TAU * 5 + l * 2) * 3, c = cols[l], put = (x, y) => q.set((Math.round(x) % w + w) % w, Math.round(y), c); for (let x = 0; x < w; x++) { const t = base(x) | 0; q.rect(x, t, 1, h - t, c); }
    for (let i = 0; i < 15; i++) { const cx = R() * w, n = R.int(5, 8), H = R.range(20, 36); for (let j = 0; j < n; j++) { const t = (j / (n - 1) - .5) * 2.4 + R.range(-.1, .1), L = H * R.range(.75, 1.1); let px = cx, py = base((cx % w + w) % w) + 3; for (let e = 0; e < L; e++) { const u = e / L, a = -Math.PI / 2 + t * (.5 + u * u * 1.1); px += Math.cos(a); py += Math.sin(a); put(px, py); if (u < .5) put(px + 1, py); const s = Math.sin(Math.min(1, u * 1.1 + .12) * Math.PI) * H * .24; if (e % 3 === 0) for (const z of [-1, 1]) for (let k = 0; k < s; k++) { const ba = a + z * 1.1; put(px + Math.cos(ba) * k, py + Math.sin(ba) * k + k * k * .02); if (k < s * .5) put(px + Math.cos(ba) * k + 1, py + Math.sin(ba) * k); } } } }
  } W.dark = q.canvas();
}
/* проход меж двух стоячих камней: дальний, ближний и плита над ними. Туман тот же, что держит врата */
function stoneGate() {
  const { ox, oy, w, h } = PASS, far = new Buf(w, h), near = new Buf(w, h), r = WOODS.slab, x0 = PASS.x0 - ox, x1 = PASS.x1 - ox, yf = passY(0, 0) - oy, yn = passY(1, 0) - oy, tf = passY(0, 1) - oy, tn = passY(1, 1) - oy;
  menhir(far, x0 - 5, yf + 1, 26, yf - tf - 8, 401, { mark: 'runes', size: 12, moss: .3, tilt: 0, at: .7 }); menhir(near, x1 + 12, yn + 2, 34, yn - tn - 9, 402, { mark: 'boar', size: 11, moss: .35, tilt: 0, at: .66 });
  /* плита лежит на обоих: ближний торец крупнее */
  { const A = [x0 - 24, tf - 2], B = [x1 + 34, tn - 6], th = 15, tk = 23; for (let x = A[0]; x < B[0]; x++) { const u = (x - A[0]) / (B[0] - A[0]), t = lerp(A[1], B[1], u) + (vnoise(x / 9, 3, 404) - .5) * 4, l = lerp(th, tk, u), end = x > B[0] - 30; for (let y = Math.round(t); y < t + l; y++) { const v = (y - t) / l, n = vnoise(x / 13, y / 7, 405); near.set(x, y, r[clamp((v < .09 ? 7 : v < .2 ? 5 : v > .9 ? 1 : end ? 4 : 3) + (n > .7 ? 1 : n < .28 ? -1 : 0) - (v > .7 ? 1 : 0), 0, 7)]); } } for (let y = Math.round(B[1] + 1); y < B[1] + tk - 1; y++) near.set(B[0] - 30, y, r[6]); mossCap(near, A[0] + 2, B[0] - 2, Math.round((A[1] + B[1]) / 2), 406, .0); for (let x = A[0]; x < B[0]; x++) { const u = (x - A[0]) / (B[0] - A[0]), t = Math.round(lerp(A[1], B[1], u) + (vnoise(x / 9, 3, 404) - .5) * 4), k = vnoise(x / 11, 7, 407); if (k > .46) for (let j = -2; j < (k - .46) * 26; j++) near.set(x, t + j, WOODS.moss[clamp(j < -1 ? 5 : j < 1 ? 4 : j < 4 ? 3 : 2, 0, 6)]); } }
  /* на плите висят обереги */
  for (const [u, l] of [[.34, 16], [.5, 24], [.64, 13]]) { const x = Math.round(lerp(x0 - 10, x1 + 4, u)), y = Math.round(lerp(tf - 2, tn - 6, u) + lerp(15, 23, u)); for (let j = 0; j < l; j++) near.set(x, y + j, hex('#8a7448')); near.rect(x - 1, y + l, 3, 4, IVORY[3]); near.set(x, y + l + 4, IVORY[2]); }
  calm(far); calm(near); far.outline(rgb(8, 9, 7, 150)); near.outline(rgb(8, 9, 7, 170)); return [far.canvas(), near.canvas()];
}

/* ---------- сборка ---------- */
async function buildForest(step) {
  const W = {}; W.sky = soften(skyArt(620, 470, ramp('#33423f #40504a #506058 #637267 #7a8778 #929c87 #aab096 #c2c3a4'), 21, { cloud: ramp('#50605a #6f7d72 #97a28e #bcc0a2') }).canvas(), 2); await step(.08);
  W.skyDusk = soften(skyArt(620, 470, ramp('#23262a #322f30 #473d39 #5f5043 #79644c #947a58 #ac926b #c3ab84'), 21, { cloud: ramp('#363133 #51443d #756048 #a0865f') }).canvas(), 2); await step(.14);
  const glade = (a, z) => x => x > a && x < z; W.far = soften(firWall(910, 330, 300, 205, { t: .74, step: [9, 17], pw: 90, lo: 90, hi: 220 }).canvas(), 2); W.far.base = 300; await step(.2);
  W.near = soften(trunkRow(1240, 440, 400, 209, { t: .56, step: [30, 66], w: [6, 11], hill: 12, young: .03, th: [50, 120], crown: 150, limb: [22, 42], logs: .001, stones: .003, ferns: .05, fern: [6, 10], gap: glade(590, 830) }).canvas(), 1.8); W.near.base = 400; await step(.32);
  W.hill = soften(trunkRow(1740, 460, 420, 219, { t: .4, step: [54, 116], w: [10, 17], hill: 11, young: .018, th: [50, 120], crown: 160, limb: [32, 58], logs: .0016, stones: .004, ferns: .05, fern: [8, 13], gap: x => glade(960, 1290)(x) || glade(560, 640)(x) }).canvas(), 1.6); W.hill.base = 420; await step(.44);
  { const q = trunkRow(2560, 480, 440, 229, { t: .24, step: [96, 190], w: [16, 27], hill: 9, young: .009, th: [60, 120], crown: 176, limb: [44, 76], logs: .0014, stones: .004, ferns: .05, fern: [10, 17], gap: x => glade(1500, 2110)(x) || glade(900, 1010)(x) || glade(640, 720)(x) }), hz = hex('#c9a064'); for (const [x, w, h, s] of [[1580, 20, 60, 1], [1652, 26, 84, 2], [1736, 20, 66, 3], [1850, 24, 78, 4], [1926, 28, 92, 5], [2010, 20, 58, 6]]) { const m = new Buf(60, h + 24); menhir(m, 30, h + 14, w, h, 340 + s, { moss: .2 }); q.blit(m, x - 30, 436 - h - 14, false, c => mix(c, hz, .42)); } W.mid = soften(q.canvas(), 1.35); W.mid.base = 440; } await step(.6);
  const b = new Buf(LEVEL_W, WORLD_UP + 100), Y = x => WORLD_UP - Math.round(heightAt(x)); woodEdge(b, Y); motherTree(b, Y); await step(.66); hunterPerch(b, Y); hunterYard(b, Y); await step(.72); brookside(b, Y); giantOak(b, Y); await step(.78); wargDen(b, Y); denPortal(b, Y); lastFire(b, Y); stoneRing(b, Y);
  mossCarpet(b, 0, LEVEL_W, Y, 9); for (const p of PITS) pitBack(b, p, Y); calm(b); perch(b, Y); W.back = b.canvas(); await step(.86);
  const f = new Buf(LEVEL_W, FRONT_H), FY = x => FRONT_UP - Math.round(heightAt(x)); frontMeadow(f, 2470, LEVEL_W, FY); frontWoods(f, 0, 2600, FY, [2478, 2600]); brookBed(f, FY); brookGat(f, FY); for (const p of PITS) pitFront(f, p, FY); W.front = calm(f).canvas(); await step(.92);
  darkGrass(W); W.dark2 = W.dark; darkFern(W); W.fog = mistArt(); [gateFar, gateNear] = stoneGate(); SPR.glade = gladeLight('#dfe8b8'); SPR.evening = gladeLight('#ffc878'); return W;
}
/* косой луч сквозь кроны */
function gladeLight(col) { const n = 400, b = new Buf(230, n), c = hex(col); for (const [x, wd, a] of [[178, 26, 30], [214, 11, 40]]) for (let y = 0; y < n; y++) { const u = y / n, e = Math.sin(Math.min(1, u * 2.4) * Math.PI * .5) * (1 - smooth((u - .7) / .3)), x0 = x - u * 150, ww = wd * (1 + u * .8); for (let i = 0; i < ww; i++) { const q = Math.min(1, Math.min(i, ww - i) / 4), v = a * e * q; if (v >= 1 && x0 + i >= 0 && x0 + i < b.w) { const j = y * b.w + (x0 + i | 0); b.d[j] = (c & 0xffffff) | (Math.min(76, (b.d[j] >>> 24) + (v / 5 | 0) * 5) << 24); } } } return b.canvas(); }
/* русло: вода пересекает тропу и сбегает вниз по склону */
const BROOK = { x0: 1454, x1: 1552 };
function brookBed(f, FY) {
  const B = BROOK, w = ramp('#0f1c1c #162829 #1f3838 #2c4b49 #3f635d #5d857a'), R = rng(671), m = (B.x0 + B.x1) / 2; for (let x = B.x0 - 40; x < B.x1 + 60; x++) for (let d = 0, y = FY(x); y + d < f.h; d++) { const u = d / 80, a = B.x0 + 6 - u * 26 + Math.sin(d / 13) * 3, z = B.x1 - 6 + u * 44 + Math.sin(d / 17 + 2) * 4; if (x < a || x > z) continue; const e = Math.min(x - a, z - x), n = vnoise(x / 23, d / 4, 672); f.set(x, y + d, d < 1 ? w[4] : e < 2 ? w[0] : e < 5 ? w[1] : murk(w[clamp(2 + (n > .64 ? 1 : n < .32 ? -1 : 0) + (d < 5 ? 1 : 0), 0, 5)], d, x, 60, 140)); }
  for (let i = 0; i < 26; i++) { const s = i & 1 ? 1 : -1, d = 2 + (i >> 1) * 6.4 + R.range(-2, 2), u = d / 80, x = s > 0 ? B.x1 - 4 + u * 44 + R.range(-3, 5) : B.x0 + 4 - u * 26 + R.range(-5, 3), y = FY(clamp(x | 0, 0, LEVEL_W - 1)) + d + 6; boulderOf(f, x, y, R.range(12, 24), R.range(7, 12), R.int(1, 900), { moss: .5, tint: c => sink(c, d, 34, 80) }); }
  for (const [x, d, s] of [[m - 18, 26, 13], [m + 22, 44, 17], [m - 6, 62, 15]]) boulderOf(f, x, FY(x | 0) + d, s, s * .6, 680 + d, { moss: .3, tint: c => sink(c, d, 34, 80) });
}

/* ---------- земля ---------- */
addLand({
  id: 'forest', name: 'Чёрный бор', title: 'ЧЁРНЫЙ БОР', music: 'calm', lays: [[.08, 16], [.17, 13], [.33, 11], [.6, 7]], water: [1450, 1556], hush: () => .55,
  dusk: x => smooth((x - 2260) / 260), rays: [230, 640, 760, 1480, 1600, 1940], dark: x => smooth((x - 2480) / 120), sun: [.8, 2400],
  fall: x => x < 2500 ? WOODFALL : null, gold: x => x > 1380 && x < 1660, dust: x => x > 2380, dustC: ramp('#b8863a #e0b050 #8a6428'), tip: NONE,
  marks: [{ x: 452, k: 'mother', s: 'ЕЛЬ-МАТЬ' }, { x: 2070, k: 'den', s: 'ВОЛЧЬЕ ЛОГОВО', short: ['ВОЛЧЬЕ', 'ЛОГОВО'] }], far: drawPeekers, back: woodBack, front: woodFront, upd: woodUpd, prompt: woodPrompt, smite: tapTraps,
  exits: [{ x: 42, s: 'Выйти к стоянке', to: 'road', at: 25, go: -26, face: 1, r: 22 }, { x: 3056, r: 26, s: 'Тропой к лугу', to: 'road', at: 716, go: 3190, face: 1, when: () => G.bossDead && !G.inBoss }], spawn: woodFoes,
  fires: [{ x: 1160, name: 'Двор ловчего', banner: 'ДВОР ЛОВЧЕГО' }, { x: 2362, name: 'Порог круга', banner: 'ПОРОГ КРУГА' }],
  nums: { LEVEL_W: 3160, FOGX: 2523, surfaceAt: () => 'grass' }, things: { ARENA: { x0: 2562, x1: 3080 }, PASS: { x0: 2476, x1: 2535, eye: -100, ox: 2446, oy: -226, mid: 2506 } },
  tables: {
    NPCS: [YULF],
    SIGNS: [{ x: 112, h: 62, cold: 1, s: 'Бор слышит бегущего. Идёшь тихо — спящий спит дальше.' }, { x: 2326, h: 92, s: 'Каждый вечер вепря убивают, и каждое утро он встаёт. Держись камней: лоб у него крепкий, да не крепче их.' }],
    CHESTS: [{ id: 'w1', x: 1026, h: 82, loot: 'feet:scout' }, { id: 'w2', x: 1950, h: 94, loot: 'body:scout' }, { id: 'w3', x: 2196, h: 114, loot: 'shield:buckler' }],
    FINDS: [{ id: 'wf1', x: 1862, loot: 'hatchet' }, { id: 'wf5', x: 990, h: 122, loot: 'head:raven' }, { id: 'wf2', x: 792, h: 82, loot: 'cake', n: 1 }, { id: 'wf3', x: 1318, loot: 'pot', n: 2 }, { id: 'wf4', x: 1524, loot: 'embers', n: 60 }],
    HPTS: [[0, 0], [340, 0], [400, 8], [690, 8], [740, 0], [1060, 0], [1108, 14], [1380, 14], [1444, 2], [1562, 2], [1632, 18], [2050, 18], [2092, 34], [2400, 34], [2470, 48], [3160, 48]],
    LEDGES: [{ id: 'stump', x0: 720, x1: 756, h: 42, wood: true }, { id: 'lab', x0: 772, x1: 1046, h: 82, wood: true }, { id: 'nest', x0: 974, x1: 1034, h: 122, wood: true }, { id: 'step', x0: 1642, x1: 1680, h: 56, wood: true }, { id: 'oak', x0: 1712, x1: 1976, h: 94, wood: true }, { id: 'den1', x0: 2092, x1: 2138, h: 74 }, { id: 'den2', x0: 2140, x1: 2250, h: 114 }],
    PITS: [{ id: 'wolf', x0: 884, x1: 936, deep: 50 }],
    AIR: [{ x: 40, mul: '#f3e6c8', low: '#bcb28e', sun: '#50401e', rain: 0, dark: .2 }, { x: 300, mul: '#d2dfc8', low: '#95a890', sun: '#2a361e', rain: 0, dark: .4 }, { x: 560, mul: '#bccfc0', low: '#82988a', sun: '#1c2c20', rain: 0, dark: .6 }, { x: 900, mul: '#b6cac2', low: '#7f958e', sun: '#1a2c24', rain: 0, dark: .62 }, { x: 1180, mul: '#dccbac', low: '#9d8d74', sun: '#352612', rain: 0, dark: .62 }, { x: 1500, mul: '#e0eddc', low: '#a2b8a6', sun: '#3e4e2c', rain: 0, dark: .3 }, { x: 1840, mul: '#bccfb8', low: '#83987e', sun: '#24321c', rain: 0, dark: .58 }, { x: 2180, mul: '#a2b4b6', low: '#6e8286', sun: '#101c1c', rain: 0, dark: .85 }, { x: 2380, mul: '#c2aa8c', low: '#877160', sun: '#2a1b0c', rain: 0, dark: .7 }, { x: 2580, mul: '#d6b88c', low: '#987854', sun: '#38240e', rain: 0, dark: .56 }, { x: 2860, mul: '#dcbd90', low: '#9e7c57', sun: '#3e2810', rain: 0, dark: .54 }],
    MISTS: [[300, 720, 6, 44, .42, -7, 90], [860, 960, 0, 40, .5, 9, 30], [1380, 1640, 2, 40, .4, 10, 80], [2040, 2330, 34, 46, .5, -6, 90]],
    SHAFTS: [[250, .8, 0, 'glade'], [470, .55, 8, 'glade'], [700, .9, 4, 'glade'], [1060, .5, 4, 'glade'], [1470, 1, 2, 'glade'], [1580, .8, 6, 'glade'], [1900, .7, 18, 'glade'], [2420, .6, 40, 'evening'], [2600, 1, 48, 'evening'], [2760, .7, 48, 'evening'], [2920, 1, 48, 'evening']],
    FORE: [[180, 'fern', 0], [420, 'top', 0], [700, 'fern', 1], [900, 'top', 1], [1230, 'top', 0], [1420, 'stone', 1], [1700, 'fern', 0], [1960, 'top', 1], [2160, 'stone', 0], [2330, 'fern', 1], [2700, 'stone', 1], [2980, 'fern', 0]],
    GLOWS: [[538, 52], [2326, 44]], FLIES: Array.from({ length: 30 }, (_, i) => ({ x: i < 18 ? 420 + hash2(i, 1, 33) * 560 : 1650 + hash2(i, 1, 33) * 520, h: 12 + hash2(i, 2, 33) * 66, a: .4 + hash2(i, 3, 33) * .5, b: 1 + hash2(i, 4, 33), p: hash2(i, 5, 33) * 9, dx: 0, dy: 0 })),
    RAVENS: [[150, 0], [1004, 147], [1786, 114], [2210, 137], [2326, 0], [2666, 0]],
  },
  sow(R, put, free) {
    for (let x = 6; x < LEVEL_W; x += R.range(6, 14)) if (free(x) && !(x > BROOK.x0 - 4 && x < BROOK.x1 + 4)) { const wild = fbm(x / 46, 3, 88, 2), open = x > 2540; put(0, x, open ? (wild > .55 ? 2 : R.int(0, 1)) : R() < .3 ? 6 : wild > .55 ? (R() < .5 ? 8 : 7) : R.int(0, 1)); }
    for (let x = 9; x < LEVEL_W; x += R.range(12, 30)) if (free(x) && !(x > BROOK.x0 - 4 && x < BROOK.x1 + 4)) put(1, x, R() < .16 ? 6 : 10);
  },
  build: buildForest,
});
