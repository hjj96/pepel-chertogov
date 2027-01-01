'use strict';
/* Карта: дали, места по порядку и передняя кромка. Каждое место собрано вокруг одной вещи, на которую смотрят. */

/* мягкость дали: слой ужимается и растягивается со сглаживанием, мелкие грани тают, как в дымке */
function soften(cv, k) { const w = cv.width, h = cv.height, a = document.createElement('canvas'), q = a.getContext('2d'); a.width = Math.ceil(w / k); a.height = Math.ceil(h / k); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(cv, 0, 0, a.width, a.height); const b = document.createElement('canvas'), p = b.getContext('2d'); b.width = w; b.height = h; p.imageSmoothingEnabled = true; p.imageSmoothingQuality = 'high'; p.drawImage(a, 0, 0, w, h); return b; }
/* ---------- небо и дали ---------- */
/* облака: свет берётся из разницы плотности в сторону солнца, поэтому у клубов видны верх и низ */
function skyArt(w, h, stops, seed, o = {}) {
  const b = new Buf(w, h), n = stops.length, D = (x, y) => { const e = smooth(x / w), f = q => { const X = q + (vnoise(q / 90, y / 60, seed + 9) - .5) * 70; return vnoise(X / 128, y / 27, seed) * .62 + vnoise(X / 52, y / 13, seed + 1) * .26 + vnoise(X / 19, y / 6, seed + 2) * .12; }; return lerp(f(x), f(x - w), e); }, G0 = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) G0[y * w + x] = D(x, y + (o.from || 0));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const t = clamp(((y + (o.from || 0)) / (o.horizon || h) - .3) / .7, 0, 1), d = G0[y * w + x], k = clamp(t * (n - 1) + (d - .5) * 1.5, 0, n - 1.01); let c = stops[k | 0]; const e = d - (o.cover ?? .54) - (.5 - t) * .05;
    if (e > 0) { const l = d - G0[Math.max(0, y - 7) * w + (x + 8) % w], v = e < .02 ? 0 : l > .05 ? 3 : l > .012 ? 2 : l > -.03 ? 1 : 0; c = mix(c, o.cloud[v], e < .02 ? .3 : .62); }
    b.d[y * w + x] = c;
  } return calm(b, 2);
}
/* горы: у каждой вершины хребет, свет на правом склоне, тень на левом, снег клиньями */
function alps(w, h, base, o) {
  const b = new Buf(w, h), r = o.ramp, R = rng(o.seed), P = []; for (let i = 0; i < o.n; i++) P.push({ x: (i + R.range(-.3, .3) + .5) / o.n * w, y: base - o.lo - o.amp * R.range(.45, 1), l: R.range(.75, 1.25) * o.steep, r: R.range(.7, 1.15) * o.steep, s: R.int(0, 999) }); P.sort((p, q) => p.y - q.y);
  for (const p of P) { const top = x => p.y + (x < p.x ? (p.x - x) * p.l : (x - p.x) * p.r) + (1 - Math.abs(2 * vnoise(x / 17, .5, p.s) - 1)) * 11 - 6 + (vnoise(x / 5, .5, p.s + 1) - .5) * 4;
    for (let x = 0; x < w; x++) { const t = Math.max(top(x), p.y - 3); for (let y = Math.max(0, t | 0); y < h; y++) {
      const up = y - p.y, ridge = p.x + Math.sin(up / 23 + p.s) * up * .1 + (vnoise(up / 13, 1, p.s + 2) - .5) * 26, dx = x - ridge, lit = dx > 0, spur = vnoise((dx * (lit ? 1 : -1) - up * .55) / 21, up / 46, p.s + (lit ? 3 : 4)), sp2 = vnoise((dx * (lit ? 1 : -1) - up * .5) / 7, up / 19, p.s + 6), e = up / (base - p.y);
      let k = lit ? (spur > .56 ? 1 : spur > .3 ? 2 : 3) : spur > .6 ? 2 : spur > .34 ? 1 : 0; k += sp2 > .8 ? 1 : 0; let c = r[clamp(k, 0, r.length - 1)];
      if (o.snow && up < (base - p.y) * (.24 + (spur - .5) * .5) + sp2 * 9 - (y - t < 3 ? -14 : 0)) c = o.snow[lit ? (spur > .62 ? 1 : 2) : spur > .5 ? 1 : 0]; else if (y - t < 1.4) c = r[clamp(k + 1, 0, r.length - 1)];
      b.d[y * w + x] = o.haze ? mix(c, o.haze, smooth(e * 1.1 - .15) * (o.hazeK ?? .6)) : c; } } }
  return calm(b);
}
/* холмы: широкие мазки по склону, по гребню лес */
function downs(w, h, base, o) {
  const b = new Buf(w, h), r = o.ramp, R = rng(o.seed), top = new Float32Array(w); for (let x = 0; x < w; x++) top[x] = base - o.lo - o.amp * (vnoise(x / o.pw, .5, o.seed) * .7 + vnoise(x / o.pw * 2.2, .5, o.seed + 1) * .3);
  if (o.trees) for (let i = 0; i < w * o.trees; i++) { const x = R() * w | 0; if (vnoise(x / 70, 3, o.seed + 8) < .42) continue; fir(b, x, top[x] + 4, R.range(o.th[0], o.th[1]), R.int(0, 1e6), { r: o.pine, wide: .24, k: 2, bark: o.pine }); }
  const sl = new Float32Array(w); for (let x = 0; x < w; x++) { const q = Math.min(24, x, w - 1 - x) || 1; sl[x] = clamp((top[Math.min(w - 1, x + q)] - top[Math.max(0, x - q)]) / (2 * q), -.3, .3); }
  for (let x = 0; x < w; x++) for (let y = Math.max(0, top[x] | 0); y < h; y++) { const d = y - top[x], n = vnoise((x + d * 1.5) / 46, d / 12, o.seed + 5) * .7 + vnoise((x + d * 1.2) / 15, d / 5, o.seed + 6) * .3 - sl[x] * 1.1; let k = (o.k ?? 2) + (n > .66 ? 1 : n < .22 ? -2 : n < .38 ? -1 : 0); if (d < 2) k++; b.d[y * w + x] = r[clamp(k - (d > (o.fall || 1e9) ? 1 : 0), 0, r.length - 1)]; }
  b.top = top; return calm(b);
}

/* ---------- передняя кромка ---------- */
const GLOOM = hex('#0b0c08'), sink = (c, d, a = 34, l = 84) => d > a ? mix(c, GLOOM, clamp(Math.round((d - a) / l * 8) / 8, 0, 1)) : c;
/* темнота в глубине: граница рваная, а камень и дёрн в ней ещё угадываются */
const murk = (c, d, x, a = 30, l = 128) => { const u = (d - a) / l + (vnoise(x / 23, d / 13, 77) - .5) * .2; return u > 0 ? mix(c, GLOOM, clamp(Math.round(u * 12) / 12, 0, d < 190 ? .88 : 1)) : c; };
/* луг: ровная кромка дёрна, под ней рваная земля, ниже — покатый склон крупными мазками */
function frontMeadow(f, x0, x1, FY) {
  const r = HUE.grass, so = HUE.soil, R = rng(301), clump = new Float32Array(x1 + 40);
  /* края дёрна: пряди разной длины, у каждой округлый низ */
  for (let x = x0 - 4; x < x1 + 8;) { const w = R.int(4, 9), h = R.range(5, 10) + vnoise(x / 34, 2, 302) * 5; for (let i = 0; i <= w; i++) if (x + i >= 0) clump[x + i] = Math.max(clump[x + i] || 0, h - Math.pow(Math.abs(i / w * 2 - 1), 2.4) * 4.5); x += w - 1; }
  for (let x = x0; x < x1; x++) {
    const y = FY(x), tf = clump[x], sd = tf + clamp((vnoise(x / 21, 3, 303) - .3) * 15, 0, 8) + vnoise(x / 4, 4, 303) * 2.4 - 1.5, tone = vnoise(x / 17, 6, 304), st = hash2(x >> 1, 5, 304);
    for (let d = 0; y + d < f.h; d++) {
      let c; if (hollow(x, d)) continue;
      if (d < tf) { const u = d / tf; c = r[d < 1 ? (st > .5 ? 6 : 5) : clamp((u < .32 ? 5 : u < .62 ? 4 : u < .86 ? 3 : 2) - (st < .2 ? 1 : 0) + (tone > .7 && u < .6 ? 1 : 0), 1, 6)]; }
      else if (d < sd) c = so[clamp((d - tf < 1.5 ? 0 : 2) + (vnoise(x / 3, d / 2, 305) > .68 ? 1 : 0), 0, 4)];
      else { const X = x + d * 1.2, n = vnoise(X / 58, d / 11, 306) * .68 + vnoise(X / 19, d / 4.5, 307) * .32; c = r[clamp(3 + (n > .6 ? 1 : n < .36 ? -1 : 0) + (d - sd < 3 ? -1 : 0), 1, 5)]; }
      f.set(x, y + d, murk(c, d, x, 40, 122));
    }
  }
  /* светлые штрихи травы: гурьбой, как их кладут кистью */
  for (let i = 0; i < (x1 - x0) / 21; i++) { const cx = R.range(x0 + 10, x1 - 20), d = 15 + R() * R() * 44; for (let j = 0; j < R.int(5, 15); j++) { const x = Math.round(cx + R.range(-26, 26)), y = FY(clamp(x, x0, x1 - 1)) + d + R.int(-3, 4) | 0, l = R.int(2, 6), q = d - 3; if (x + l < x1 && x > x0) f.rect(x, y, l, 1, sink(r[q > 32 ? 4 : R() < .4 ? 6 : 5], q, 44, 90)); } }
  /* пучки и камни, наполовину ушедшие в склон */
  for (let i = 0; i < (x1 - x0) / 46; i++) { const x = R.range(x0 + 12, x1 - 24), d = R.range(20, 62), y = FY(x | 0) + d; if (R() < .24) { const bw = R.range(12, 26); boulderOf(f, x, y, bw, R.range(6, 12), R.int(1, 900), { moss: .3, tint: c => sink(c, d, 30, 70) }); for (let i = -bw / 2 - 3 | 0; i < bw / 2 + 2; i++) { const X = x + i | 0, e = 1 - Math.pow(Math.abs(i) / (bw / 2 + 3), 3), l = Math.round((1.4 + vnoise(X / 2.6, 3, 311) * 3.2) * e); for (let j = 0; j < 2; j++) { const c = f.get(X, y + j + 1 | 0); if (c && e > .3) f.set(X, y + j + 1, mix(c, r[0], .4 - j * .15)); } for (let j = 0; j < l; j++) f.set(X, y - j, sink(r[j === l - 1 ? 5 : 3], d, 44, 90)); } } else { const n = R.int(4, 8), k = R.int(3, 5); for (let j = 0; j < n; j++) { const l = R.range(3, 8), a = -Math.PI / 2 + (j / (n - 1) - .5) * 1.2, px = x + j * 1.5; f.line(px, y, px + Math.cos(a) * l, y + Math.sin(a) * l, sink(r[k - (j & 1)], d, 44, 90)); } } }
  for (const p of PITS) for (let x = Math.max(x0, p.x0 - 9); x < Math.min(x1, p.x1 + 9); x++) for (let d = 0, y = FY(x); d < p.deep + 24; d++) if (hollow(x, d)) f.d[(y + d) * f.w + x] = 0;
}
/* мощёный пол: выступающая плита с тенью под ней, ниже — крупная кладка, ниши и корни */
function frontPaving(f, x0, x1, FY, seed, o = {}) {
  const r = o.r || HUE.carve, R = rng(seed), J = []; for (let x = x0 - R.int(4, 20); x < x1; x += R.int(24, 46)) J.push(x); const rows = [[12, 15], [27, 13], [40, 17], [57, 15], [72, 18], [90, 16], [106, 22], [128, 20], [148, 26], [174, 200]], joint = new Uint8Array(x1 + 60); for (const x of J) if (x >= 0) joint[x] = 1;
  const edge = new Float32Array(x1 + 1); for (let i = 1; i < J.length; i++) { const k = R(), c = k < .14 ? R.int(1, 3) : 0; for (let x = J[i - 1] + 1; x < J[i]; x++) if (x >= 0 && x <= x1) edge[x] = c && x > J[i] - 7 ? c : 0; }
  let id = 0; for (let x = x0; x < x1; x++) {
    if (joint[x]) id++; const y = FY(x), k = hash2(id, 1, seed), jt = joint[x], j1 = joint[x + 1], cut = edge[x];
    for (let d = 0; y + d < f.h; d++) {
      let c; if (hollow(x, d, 1)) continue;
      if (d < 9) { if (d < cut) c = r[d === cut - 1 ? 1 : 2]; else c = d < 1 ? r[7] : d < 2 ? r[6] : d === 8 ? r[1] : r[clamp((k > .72 ? 5 : k < .24 ? 3 : 4) + (d < 4 ? 1 : 0) - (d > 6 ? 1 : 0) + (vnoise(x / 11, d / 3, seed + 2) > .72 ? 1 : 0), 0, 7)]; if (jt) c = r[d < 1 ? 3 : 1]; else if (j1 && d) c = r[5]; }
      else if (d < 12) c = r[d < 10 ? 0 : 1];
      else { let q = 0; while (q < 9 && d >= rows[q + 1][0]) q++; const [t, h] = rows[q], ry = d - t, W = q > 3 ? 46 + q % 3 * 9 : q % 2 ? 40 : 34, off = q * 17 + (hash2(q, 3, seed) * 20 | 0), bx = (x + off) % W, bid = (x + off) / W | 0, t2 = hash2(bid, q, seed + 4), cor = (bx < 2 || bx > W - 3) && (ry < 1 || ry > h - 3); let v = 2 + (t2 > .7 ? 1 : t2 < .26 ? -1 : 0) + (vnoise(x / 13, d / 6, seed + 5) > .7 ? 1 : 0); if (bx === W - 1 || ry === h - 1 || cor) v = 0; else if (ry === 0) v++; else if (bx === W - 2) v += 1; c = r[clamp(v, 0, 5)]; }
      f.set(x, y + d, murk(c, d, x));
    }
  }
  /* мох свешивается с плиты, под ним — корни */
  if (o.moss !== 0) for (let i = 0; i < (x1 - x0) / 60; i++) { const cx = R.range(x0 + 14, x1 - 30), w = R.int(10, 34); for (let q = 0; q < w; q++) { const x = cx + q | 0, u = Math.sin((q + .5) / w * Math.PI), l = nearPit(x, 2) ? 0 : u * (3 + vnoise(x / 3, 2, seed + 8) * 13) | 0, li = vnoise(x / 5, 4, seed); for (let d = 0; d < l; d++) f.set(x, FY(x) + d + (u > .5 ? 0 : 1), sink(HUE.moss[clamp((d < 1 ? 3 : d < l * .5 ? 2 : 1) + (li > .62 ? 1 : 0), 0, 4)], d, 26, 62)); } }
}

/* ---------- места ---------- */
const tree = (x, h, seed, o = {}) => TREES.push(Object.assign({ x, h, seed, kind: 'fir', wide: .22, p: 1 }, o)), dim = (x, h, seed, o = {}) => tree(x, h, seed, Object.assign({ p: .8 }, o));
const shrub = (x, w, h, seed, o = {}) => BUSHES.push(Object.assign({ x, w, h, seed }, o));
/* каменный пол за спинами: видна узкая полоса плит, на ней всё и стоит */
function floorBand(b, x0, x1, Y, seed, dep = 4, low = 90) { const r = HUE.carve; let nx = x0; for (let x = x0; x < x1; x++) { const y = Y(x); if (x >= nx) nx = x + 16 + (hash2(x, 3, seed) * 22 | 0); for (let d = 0; d < dep; d++) b.set(x, y - 1 - d, r[nx - x === 1 ? 2 : d === dep - 1 ? 3 : d === 0 ? 6 : 5]); b.rect(x, y, 1, low, r[2]); } }
/* тень под предметом, чтобы он не висел */
const seat = (b, x0, x1, y, c = HUE.carve[1]) => b.rect(x0, y, x1 - x0, 1, c);
/* дерновая кромка за спинами: низ каждого предмета утоплен в траве */
function sward(b, x0, x1, Y, seed) { const r = HUE.grass, R = rng(seed); for (let x = x0; x < x1; x++) { const y = Y(x), k = 1 + Math.round(vnoise(x / 9, 1, seed) * 2.4); b.rect(x, y - k, 1, k + 90, r[4]); b.set(x, y - k, r[vnoise(x / 13, 2, seed) > .55 ? 6 : 5]); } for (let x = x0; x < x1; x += R.range(5, 17)) { const n = R.int(2, 5), y = Y(x | 0) - 1; for (let i = 0; i < n; i++) { const l = R.range(3, 7), a = -Math.PI / 2 + (i - (n - 1) / 2) * .34; b.line(x + i, y, x + i + Math.cos(a) * l, y + Math.sin(a) * l, r[R() < .4 ? 6 : 5]); } } }

/* плеть держится за камень: если над ней пусто, поднимается до ближайшей опоры, а без опоры её нет */
function hang(b, x, y, len, seed) { let t = Math.round(y); while (t > y - 90 && !(b.get(x, t) && b.get(x, t - 1))) t--; if (b.get(x, t)) vine(b, x, t, len, seed); }
function zoneCamp(b, Y) {
  const g0 = Y(100), U = WORLD_UP; dim(150, 300, 70, { wide: .2 }); dim(206, 210, 74, { r: HUE.teal }); dim(430, 330, 5, { kind: 'scots' }); tree(232, 340, 12, { kind: 'scots', lean: .02 }); tree(20, 250, 61, { r: HUE.teal });
  bluff(b, 2, g0, 88, 0, 5, { moss: .4, lean: -.03 }); woodMouth(b, 24, g0);
  column(b, 66, g0, 64, U + 20, 21, { side: 0, kinds: ['knot', 'rune', 'weave'], foot: 40, panel: 62, moss: .5 }); column(b, 306, g0, 50, U + 20, 22, { side: 18, kinds: ['oct'], moss: .45 });
  for (const [x, l, s] of [[80, 74, 1], [51, 44, 2], [318, 66, 3], [344, 40, 4]]) { hang(b, x, U - 236, l, 80 + s); hang(b, x + 5, U - 238, l * .6, 90 + s); }
  hideTent(b, 101, g0); wagon(b, 262, g0);
  /* щит и копья у борта телеги */
  { const w = HUE.wood, m = HUE.iron, S = 304; for (const [q, d] of [[S - 5, 10], [S + 1, 7]]) { b.path([q, g0, q + d, g0 - 62], w[5], 2); b.path([q, g0, q + d, g0 - 62], w[3]); b.poly([q + d - 2, g0 - 61, q + d + 1, g0 - 73, q + d + 4, g0 - 61], m[3]); b.path([q + d + 1, g0 - 73, q + d + 4, g0 - 61], m[5]); } b.ellipse(S, g0 - 11, 11, 11, w[2]); b.ellipse(S, g0 - 11, 10, 10, (px, py) => (px - S) * (py - g0 + 11) > 0 ? hex('#9a7a3a') : hex('#2f5364')); b.ellipse(S, g0 - 11, 3.4, 3.4, m[3]); b.ellipse(S + 1, g0 - 12, 1.8, 1.8, m[5]); b.path([S + 8, g0 - 18, S + 10, g0 - 12, S + 9, g0 - 5], w[6]); }
  tripod(b, FIRES[0].x, g0); shrub(40, 44, 17, 17); shrub(222, 36, 15, 19); shrub(332, 40, 16, 16);
  rubble(b, 90, 104, g0 + 1, 7);
}
function zoneMeadow(b, Y) {
  const G0 = Y(420), U = WORLD_UP; dim(560, 230, 33); dim(618, 290, 34, { r: HUE.teal, wide: .2 }); tree(440, 206, 11, { kind: 'birch' }); tree(490, 150, 14, { kind: 'birch', r: HUE.rust }); shrub(452, 70, 26, 15); shrub(504, 40, 16, 21, { r: HUE.olive });
  archway(b, 338, 594, U - 122, G0, 392, 540, 12);
  /* завал: огромный валун, а перед ним две плиты — ступени к верху арки */
  boulderOf(b, 640, G0 + 4, 136, 112, 90, { moss: .3, n: 8, tint: c => mix(c, hex('#39443b'), .3) }); shelf(b, 596, 652, U - 82, G0, 11, { moss: .5 }); shelf(b, 647, 698, U - 42, G0, 6, { moss: .5 }); boulderOf(b, 588, G0 + 3, 30, 17, 95, { moss: .5 }); boulderOf(b, 712, G0 + 3, 34, 20, 94, { moss: .4 }); boulderOf(b, 736, G0 + 2, 15, 8, 92, { moss: 0 });
  dim(700, 310, 8, { kind: 'scots' }); dim(800, 250, 36); dim(850, 200, 37, { r: HUE.teal }); tree(748, 330, 73, { kind: 'scots', lean: .03 }); tree(786, 250, 76, { kind: 'scots', lean: -.03 }); shrub(748, 56, 22, 19); shrub(792, 34, 14, 23, { berry: 1 });
  howeArt(b, Y); boarPost(b, 680, Y(680) + 1);
  /* курган павших: рунный камень, могилы, старый дуб */
  const M = Y(858); rstone(b, 850, M + 1, 34, 60, 31, { runes: RUNES }); fallen(b, 876, M + 1, 0, { dir: -1, roll: -.34, arrow: 1 });
  tomb(b, 958, 1016, U - 32, Y(970), 41);
  dim(890, 240, 41, { kind: 'dead' }); dim(960, 200, 42, { kind: 'dead' }); dim(1040, 260, 43, { kind: 'dead' }); dim(1110, 230, 44, { r: HUE.teal }); tree(1004, 230, 21, { kind: 'birch' }); tree(1094, 168, 24, { kind: 'birch', r: HUE.rust }); tree(936, 185, 11, { kind: 'oak', haze: .1 }); shrub(1006, 40, 18, 20);
}
/* тайник в стене: сводчатая ниша, череп и огарок */
function nook(b, x, y) {
  const r = HUE.carve, x0 = x - 13; for (let i = 0; i < 26; i++) { const t = Math.round(36 - Math.sqrt(Math.max(0, 1 - ((i - 12.5) / 14) ** 2)) * 12 - 24); for (let q = t; q < 36; q++) { const v = (i < 5 ? 0 : i > 21 ? 1 : 0) + (q > 30 ? 1 : 0); b.set(x0 + i, y - 36 + q, mix(r[v], hex('#0a0a0c'), i > 4 && i < 22 && q < 30 ? .55 : .2)); } }
  b.rect(x0 + 4, y - 17, 18, 2, r[3]); b.rect(x0 + 4, y - 17, 18, 1, r[5]); skull(b, x0 + 9, y - 21); b.rect(x0 + 16, y - 22, 3, 5, hex('#b9ab84')); b.rect(x0 + 18, y - 22, 1, 5, hex('#efe6c4')); CANDLES.push([x0 + 18, y - 22 - WORLD_UP]); for (let i = 0; i < 6; i++) b.set(x0 + 5 + i * 3, y - 1, r[4]);
}
function zoneGatehouse(b, Y) {
  const U = WORLD_UP, G0 = Y(1300), S = STAIRS, r = HUE.carve; dim(1180, 290, 78, { r: HUE.teal }); dim(1240, 230, 79); dim(1330, 280, 80, { r: HUE.teal, wide: .2 }); dim(1420, 240, 81); tree(1130, 190, 82, { r: HUE.teal });
  /* стена, башни по краям, проезд */
  rampart(b, 1206, 1392, G0, G0 - 112, 52, { lo: 1, arch: [{ x: 1255, w: 50, h: 70 }], merlon: { w: 14, step: 25, h: 12, at: 6, skip: [3, 6] }, fall: x => x > 1286 && x < 1350 ? Math.sin((x - 1286) / 64 * Math.PI) * 26 + vnoise(x / 8, 1, 3) * 9 : 0 });
  rampart(b, 1172, 1212, G0, G0 - 164, 53, { lo: 2, merlon: { w: 11, step: 17, h: 11, at: -2 } }); rampart(b, 1384, 1430, G0, G0 - 206, 54, { lo: 2, merlon: { w: 12, step: 18, h: 11, at: -2, skip: [1] } });
  for (const [x, h] of [[1190, 126], [1405, 172]]) { b.rect(x, G0 - h, 5, 20, r[0]); b.rect(x - 1, G0 - h - 2, 7, 2, r[5]); b.rect(x + 5, G0 - h, 1, 20, r[5]); b.rect(x - 2, G0 - h + 20, 9, 2, r[5]); }
  gateHollow(b, G0);
  drape(b, 1286, 1352, G0 - 92, 7, 40); drape(b, 1174, 1204, G0 - 156, 8, 60); drape(b, 1392, 1426, G0 - 196, 9, 34);
  /* лестница: за ступенями каменный борт уступами и столбы по концам */
  for (let i = 0; i < 6; i++) { const x = S.x0 + i * S.w, y = U - 6 * (i + 2); b.rect(x, y - 15, S.w + 1, 70, wash(r, 3, 15, 9, 55)); b.rect(x, y - 15, S.w + 1, 1, r[7]); b.rect(x, y - 14, S.w + 1, 2, r[5]); b.rect(x, y - 12, S.w + 1, 1, r[1]); b.rect(x, y - 15, 1, 9, r[2]); b.rect(x, y - 1, S.w + 1, 60, r[4]); b.rect(x, y - 1, S.w + 1, 1, r[6]); b.rect(x, y - 1, 1, 8, r[2]); }
  for (const [x, y] of [[1090, U - 9], [1172, U - 42]]) { b.rect(x - 8, y - 26, 16, 26, wash(r, 4, 9, 9, x)); b.rect(x - 8, y - 26, 5, 26, r[2]); b.rect(x - 10, y - 30, 20, 5, r[5]); b.rect(x - 10, y - 30, 20, 1, r[7]); b.rect(x - 10, y - 26, 20, 1, r[1]); b.rect(x - 10, y - 4, 20, 4, r[5]); b.rect(x - 10, y - 4, 20, 1, r[7]); chisel(b, x - 2, y - 24, 9, 18, 'oct', r, 4, 1); }
  nook(b, 1356, G0 - 1); floorBand(b, 1176, 1416, Y, 56); shrub(1392, 32, 13, 62);
}
function zoneBridge(b, Y) {
  const B = BRIDGE, D = Y(1600), r = HUE.carve, hole = x => x > PIT.x0 - 8 && x < PIT.x1 + 8; dim(1500, 190, 45, { kind: 'dead' }); dim(1760, 230, 46, { kind: 'dead' }); tree(1822, 210, 83, { r: HUE.teal });
  floorBand(b, B.x0 - 14, PIT.x0 + 1, Y, 58, 4, 9); floorBand(b, PIT.x1, SILL, Y, 59, 4, 9); for (let x = PIT.x0 + 1; x < PIT.x1; x++) for (let y = D - 6; y < b.h; y++) b.d[y * b.w + x] = 0;
  railing(b, B.x0 + 26, B.x1 - 24, D - 3, 21, 60, { posts: [1484, 1534, 1566, 1654, 1696, 1738], gap: x => hole(x) || x > 1489 && x < 1529 || x > 1701 && x < 1733 });
  for (const [x, cut, s] of [[1444, 0, 3], [1778, skyCut, 4]]) { b.rect(x - 25, D - 16, 50, 13, wash(r, 4, 16, 6, s)); b.rect(x - 25, D - 16, 12, 13, r[2]); b.rect(x - 28, D - 19, 56, 4, r[5]); b.rect(x - 28, D - 19, 56, 1, r[7]); b.rect(x - 28, D - 15, 56, 1, r[1]); b.rect(x - 28, D - 6, 56, 3, r[5]); b.rect(x - 28, D - 6, 56, 1, r[7]); for (let i = 0; i < 6; i++) rune9(b, x - 11 + i * 6, D - 13, i * 3 + s, r[1]); liege(b, x, D - 18, 112, s, { cut, moss: 1 }); }
  skyScorch(b, D); boulderOf(b, 1746, D - 1, 26, 15, 57, { r, moss: .3 }); fallen(b, 1549, D - 2, 1, { dir: 1, grass: 0 });
  drape(b, 1466, 1482, D - 22, 61, 22); drape(b, 1654, 1684, D - 22, 62, 20);
}
function zoneColonnade(b, Y) {
  const U = WORLD_UP, G0 = Y(2000), r = HUE.carve; floorBand(b, SILL, 2470, Y, 63);
  dim(1900, 210, 47, { kind: 'dead' }); dim(2060, 260, 48, { kind: 'dead' }); dim(2130, 190, 49, { kind: 'dead' }); dim(2270, 240, 50, { kind: 'dead' }); tree(2146, 180, 51, { kind: 'dead' }); railing(b, 1862, 1992, G0 - 3, 23, 64, { posts: [1892, 1924, 1956] }); railing(b, 2252, 2272, G0 - 3, 23, 65, { posts: [2262] });
  /* левая половина цела: два столпа под балкой. Правая обрушилась */
  for (const [x, s] of [[1848, 25], [1982, 26]]) column(b, x, G0 - 2, 44, 184 - 48 - 26, s, { side: 15, kinds: s & 1 ? ['oct', 'knot'] : ['knot', 'oct'], cap: 1, moss: .3, panel: 26 });
  lintel(b, 1832, 2000, U - 184, 28, 61, { br: 1, cracks: [.34, .7] }); column(b, 2190, G0 - 2, 44, 158, 28, { side: 15, kinds: ['weave', 'oct'], cut: 1, moss: .4 }); column(b, 2352, G0 - 2, 44, U, 29, { side: 15, kinds: ['oct', 'knot'], moss: .3 });
  drape(b, 1862, 1936, U - 156, 71, 44); drape(b, 1950, 1996, U - 156, 72, 26); for (const [x, l] of [[2357, 90], [2363, 60]]) hang(b, x, U - 250, l, x);
  /* журавль каменщиков на балке: к нему подвешена люлька */
  { const y = U - 184; pole(b, 1984, y - 72, y - 2, 5); strut(b, [1972, y - 3, 1986, y - 36]); strut(b, [2000, y - 3, 1987, y - 36]); board(b, 1964, y - 72, 76, 5, 4, 3); strut(b, [1988, y - 44, 2012, y - 68], 2); bind(b, 1983, y - 68, 7); b.rect(1964, y - 67, 11, 12, r[4]); b.rect(1964, y - 67, 11, 1, r[6]); b.rect(1964, y - 67, 3, 12, r[2]); }
  /* лежащий лик короля: в него упёрлись обломки */
  fallenHead(b, 2240, G0 + 2, .8, -.36, { sink: 294 }); boulderOf(b, 2198, G0 - 1, 24, 14, 66, { r, moss: .4 }); boulderOf(b, 2262, G0 - 1, 18, 9, 68, { r, moss: .3 });
  drumBlock(b, 2110, 2160, U - 76, G0 - 1, 43); drumBlock(b, 2062, 2114, U - 112, G0 - 1, 46);
  skeleton(b, 2023, G0 - 1, 1, { sit: 1 }); shrub(1878, 34, 13, 63);  shrub(2182, 30, 12, 65);
}
function zoneThreshold(b, Y) {
  const G0 = Y(2400), ck = ramp('#0c0d0b #161713 #20211c #2b2c25 #363729 #434434 #525340 #63644f');
  organ(b, 2474, LEVEL_W, G0 - 2, x => 34 + (x < 2700 ? Math.pow((2700 - x) / 226, 1.5) * 330 : 0) - (x > 3060 ? (x - 3060) * .5 : 0), 5, { rows: 5, drop: 120, r: ck, near: 3 });
  passWall(b, WORLD_UP); oldOak(b, 2434, G0 - 1, 186, 23, { leaf: null }); rstone(b, 2398, G0 - 1, 36, 68, 32, { runes: RUNES }); candles(b, 2398, G0 - 1, 9, 71); candles(b, 2366, G0 - 1, 4, 72); candles(b, 2456, G0 - 1, 4, 73);
  hallGate(b, G0 - 1); plinth(b, 2602, 2678, U_(72), G0 - 1, 5); plinth(b, 2932, 3008, U_(72), G0 - 1, 9);
  for (let i = 0; i < 5; i++) boulderOf(b, 3112 + i * 15, G0 + 4, 80, 64 + i * 40, 540 + i, { r: ck, moss: .2 }); floorBand(b, 2556, LEVEL_W, Y, 67);
  fallen(b, 2770, G0 - 2, 2, { dir: 1, grass: 0 }); fallen(b, 2846, G0 - 2, 5, { kind: 'spear', dir: -1, grass: 0 });
}
const U_ = h => WORLD_UP - h;

/* ---------- средний план: лес в дымке, руины, долина на закате, гора ---------- */
function middle() {
  const w = 2300, H = 500, base = 420, hz = hex('#5f6c62'), far = t => c => mix(c, hz, t), R = rng(48), b = downs(w, H, base, { seed: 47, lo: 4, amp: 30, pw: 130, ramp: ramp('#1f271b #283222 #333f27 #3f4b2b #4d5831 #5c663a'), k: 2, fall: 60 }), top = x => b.top[clamp(x | 0, 0, w - 1)];
  const pr = HUE.pine.map(far(.52)), pt = HUE.teal.map(far(.46)), p2 = HUE.pine.map(far(.3)), T = (x, h, s, r) => fir(b, x, top(x) + 5, h, s, { r, wide: .23, bark: r, k: 3 });
  /* купы елей и руины между ними: за каждым просветом видны холмы и горы */
  for (const [x, h, s, q] of [[18, 150, 1, 0], [44, 190, 2, 1], [70, 120, 3, 0], [206, 130, 4, 1], [230, 176, 5, 0], [254, 110, 6, 1], [520, 126, 7, 0], [544, 184, 8, 1], [566, 150, 9, 0], [590, 96, 10, 1], [690, 140, 11, 0], [712, 104, 12, 1]]) T(x, h, s * 37, q ? pt : pr);
  { const q = new Buf(120, 420); column(q, 60, 410, 40, 300, 1, { side: 14, kinds: ['oct', 'knot'], cut: 1, moss: .8, tint: far(.5) }); b.blit(q, 74, top(134) - 406); } { const q = new Buf(320, 210); archway(q, 20, 290, 40, 196, 84, 226, 9); b.blit(q, 290, top(420) - 190, false, far(.46)); }
  for (const [x, h, s] of [[4, 80, 1], [96, 66, 2], [186, 74, 3], [274, 58, 4], [600, 70, 5], [640, 48, 6], [736, 60, 7]]) T(x, h, s * 53, p2);
  /* каменный король у ущелья */
  liege(b, 1010, top(1010) + 12, 156, 9, { moss: .8, tint: far(.52) }); for (const [x, s] of [[938, 46], [952, 62], [968, 38], [984, 28], [1036, 34], [1050, 58], [1068, 74], [1084, 48], [800, 70], [822, 96], [850, 64], [1120, 52]]) T(x, s, x * 7, p2.map(far(.16)));
  /* аллея исполинов уходит в закат */
  for (let i = 0; i < 6; i++) { const x = 1190 + i * 74, h = 208 - i * 22, t = .34 + i * .085, q = new Buf(110, h + 20); column(q, 55, h + 16, 34 - i * 3, h, 60 + i, { side: 12 - i, kinds: ['oct'], cap: i !== 2, cut: i === 2 || i === 4, moss: .4, wear: 0, tint: far(t) }); b.blit(q, x - 55, top(x) - h - 12); }
  for (const [x, s] of [[1230, 30], [1310, 44], [1326, 28], [1396, 36], [1470, 40], [1490, 58], [1560, 46], [1584, 70], [1612, 52]]) T(x, s, x * 3, p2.map(far(.2)));
  /* гора Чертога: базальтовые уступы, в них окна и лестница */
  const rk = ramp('#171614 #211f1c #2c2925 #38342e #454038 #524c42 #60594c #6f6757'); organ(b, 1640, w, H, x => 40 + Math.pow(clamp((2040 - x) / 400, 0, 1), 1.3) * 330, 71, { rows: 6, drop: 150, r: rk, near: 3 });
  for (let i = 0; i < 26; i++) { const x = 1700 + (i * 97 % 560), y = 120 + (i * 53 % 230); if (y < 90 + Math.max(0, 1960 - x)) continue; b.rect(x, y, 3, 6, hex('#e8a04a')); b.rect(x, y, 3, 1, hex('#8a4a22')); b.set(x + 1, y + 3, hex('#ffe0a0')); }
  for (let i = 0; i < 22; i++) { const x = 1600 + i * 31 + R.int(-9, 9); T(x, R.range(40, 96), R.int(0, 1e6), p2.map(far(.05))); }
  return b;
}
/* ступени спереди: ровные проступи, под ними каменная щека */
function frontStairs(f, FY) {
  const r = HUE.carve, S = STAIRS; for (let x = S.x0 - 6; x < S.x1; x++) { const i = Math.floor((x - S.x0) / S.w), u = x - S.x0 - i * S.w, y = FRONT_UP - (i < 0 ? S.h0 : S.h0 + 6 * (i + 1)); for (let d = 0; y + d < f.h; d++) { if (i < 0 && (d < 1 || x < PITS[0].x1)) continue; const ay = y + d - FRONT_UP + 60; let c = d < 1 ? r[7] : d < 2 ? r[6] : d < 6 ? r[5] : null; if (c === null) { const row = Math.floor(ay / 14), ry = ay - row * 14, off = row & 1 ? 17 : 0, bx = (x + off + 340) % 34, k = hash2((x + off + 340) / 34 | 0, row, 5); c = r[ry === 13 || bx === 33 ? 0 : clamp(2 + (k > .7 ? 1 : k < .25 ? -1 : 0) + (ry === 0 ? 1 : 0) + (vnoise(x / 11, ay / 5, 6) > .72 ? 1 : 0), 0, 4)]; if (d === 6) c = r[1]; } if (u === 0 && i >= 0 && d < 7) c = r[2]; else if (u === 1 && d && d < 6) c = r[4]; f.set(x, y + d, murk(c, ay - 66, x)); } }
}
/* мост: плиты, своды с клинчатым камнем, быки в воде. Середина среднего пролёта обвалилась */
function frontSpans(f, FY) {
  const r = HUE.carve, B = BRIDGE, p = PIT, y0 = FY(1600), wet = hex('#18221f'), J = []; { const R = rng(431); for (let x = B.x0 - 14; x < B.x1 + 20; x += R.int(22, 38)) J.push(x); }
  const gone = (x, m = 0) => x > p.x0 - m && x < p.x1 + m; let id = 0; for (let x = B.x0 - 14; x < B.x1 + 14; x++) {
    while (id < J.length - 1 && x >= J[id + 1]) id++; const m = B.x0 + 60 + 120 * Math.floor((x - B.x0) / 120), dx = x + .5 - m, pier = Math.abs(dx) > 46, R0 = 46, cy = 62, in0 = d => Math.hypot(dx, (d - cy) * .98);
    for (let d = 0; y0 + d < f.h; d++) {
      let c; if (d < 11) { if (hollow(x, d, 1)) continue; const k = hash2(id, 1, 432); c = d < 1 ? r[7] : d < 2 ? r[6] : d === 8 ? r[1] : d > 8 ? r[0] : r[(k > .7 ? 5 : k < .3 ? 3 : 4) + (d < 4 ? 1 : 0)]; if (x === J[id] && d < 9) c = r[1]; else if (x === J[id] + 1 && d && d < 8) c = r[Math.min(7, 6)]; }
      else { const row = 1 + Math.floor((d - 11) / 11), q = in0(d); if (!pier && d > 14 && (d < cy ? q < R0 : Math.abs(dx) < R0)) continue;
        /* клинчатый камень арки: выпадает целиком, если его середина над проломом */
        const ring = d < cy && q < R0 + 9 && !(pier && d > cy); if (ring) { const a = Math.atan2(cy - d, dx) / Math.PI * 13, i = Math.floor(a), t = a - i; if (gone(m + Math.cos((i + .5) / 13 * Math.PI) * (R0 + 4), 1)) continue; c = t < .09 ? r[1] : q > R0 + 7.6 ? r[1] : q < R0 + 1.2 ? r[2] : r[(i & 1 ? 4 : 5) + (dx > 0 && q > R0 + 5 ? 1 : 0)]; }
        else { const off = row & 1 ? 13 : 0, bx = ((x - B.x0 + off) % 26 + 26) % 26, ry = (d - 11) % 11, k = hash2((x - B.x0 + off + 260) / 26 | 0, row, 433); if (gone(x - bx + 13, 6 - row * 3)) continue; c = bx === 25 || ry === 10 ? r[0] : r[clamp(2 + (k > .66 ? 1 : k < .22 ? -1 : 0) + (ry === 0 ? 1 : 0) + (pier && dx < -46 ? 1 : 0), 0, 5)]; }
        /* бык выступает: справа свет, слева тень */
        if (pier && x > B.x0 + 8 && x < B.x1 - 8) { const u = dx < 0 ? 60 + dx : dx - 60; if (d > 26) { if (u < -9) c = r[1]; else if (u === -8.5) c = r[0]; if (u > 11.4) c = r[4]; if (d === 27) c = r[6]; } } }
      if (d > 84 + (dx * dx > 3100 ? 1 : 2)) break; if (d > 66) c = mix(c, wet, clamp((d - 66) / 16, 0, .7)); f.set(x, y0 + d, c);
    }
  }
  /* мох на плитах и цепи, что держали настил */
  { const R = rng(434); for (let i = 0; i < 9; i++) { const cx = R.range(B.x0, B.x1 - 24), n = R.int(10, 26); for (let q = 0; q < n; q++) { const x = cx + q | 0; if (x > PIT.x0 - 6 && x < PIT.x1 + 6) continue; const l = Math.sin((q + .5) / n * Math.PI) * (3 + vnoise(x / 3, 2, 435) * 15) | 0; for (let d = 0; d < l; d++) f.set(x, y0 + d, HUE.moss[clamp(d < 1 ? 3 : d < l * .5 ? 2 : 1, 0, 4)]); } } }
  for (const [x, s, n] of [[PIT.x0 + 1, 1, 34], [PIT.x1 - 2, -1, 22]]) for (let i = 0; i < n; i++) { const q = x + s * Math.sin(i / 30 * 1.3) * 5; if (i % 3 !== 2) f.set(q, y0 + 6 + i, HUE.iron[i % 3 ? 3 : 4]); }
}
/* береговые устои по концам моста и столб, в который упирается лестница */
function abutments(f, FY) { const r = HUE.carve; for (const [qx, at, A, B, C] of [[BRIDGE.x0 - 14, 1420, 17, 14, 10], [BRIDGE.x1 + 13, 1795, 17, 14, 10], [1172, 1180, 13, 11, 8]]) { const y = FY(at); for (let d = 2; y + d < f.h; d++) { const cap = d < 13, row = Math.floor((d - 13) / 14), ry = cap ? d - 2 : (d - 13) % 14, hw = cap ? A : row & 1 ? B : C; for (let i = -hw; i <= hw; i++) { let c = cap ? r[ry === 0 ? 7 : ry === 1 ? 6 : ry === 10 ? 0 : ry === 9 ? 2 : i < -hw + 5 ? 3 : 5] : i === -hw || i === hw || ry === 13 ? r[0] : r[clamp((ry === 0 ? 5 : i < -hw * .35 ? 3 : 4) + (hash2(row, qx, 5) > .6 ? 0 : -1), 0, 7)]; f.set(qx + i, y + d, murk(c, d, qx, 34)); } } } }

/* тёмная трава у самого объектива: острые пучки в четыре ряда, полоса без шва */
function darkGrass(W) {
  const w = 720, h = 170, mk = (cols, stone) => { const g0 = new Buf(w, h), Q = rng(66); for (let l = 0; l < 4; l++) { const y0 = 30 + l * 25, base = x => y0 + Math.sin(x / w * TAU * (2 + l) + l) * 6 + Math.sin(x / w * TAU * 5 + l * 2) * 3, c = cols[l], put = (x, y, k = c) => g0.set((Math.round(x) % w + w) % w, y, k);
    for (let x = 0; x < w; x++) { const t = base(x) | 0; g0.rect(x, t, 1, h - t, c); }
    if (stone) for (let x = 0; x < w;) { const n = Q.int(24, 70), hh = Q.range(4, 17), a = Q.range(.15, .4), z = Q.range(.55, .85); if (Q() < .75) for (let i = 0; i < n; i++) { const u = i / n, k = (u < a ? u / a : u > z ? (1 - u) / (1 - z) : 1) * hh * (.9 + (u - .5) * .3); for (let j = -8; j < k; j++) put(x + i, base((x + i) % w) - j); if (l < 3 && k > 2) put(x + i, base((x + i) % w) - k, cols[Math.max(0, l - 1)]); } x += n + Q.int(-6, 22); }
    for (let i = 0; i < (stone ? 16 : 66); i++) { const cx = Q() * w, n = Q.int(4, 9), big = Q() < .22 ? 1.7 : 1, L = Q.range(9, 17) * big; for (let q = 0; q < n; q++) { const v = n > 1 ? q / (n - 1) * 2 - 1 : 0, len = L * (1 - Math.abs(v) * .45) * Q.range(.8, 1.1), ln = v * .55 + Q.range(-.1, .1), x0 = cx + v * n * .9; for (let j = -4; j < len; j++) { const u = Math.max(0, j) / len, x = x0 + ln * j * (0.5 + u * .6), k = u < .4 ? 3 : u < .75 ? 2 : 1; for (let e = 0; e < k; e++) put(x + e, base((x0 + w) % w) - j); } } } } return g0.canvas(); };
  W.dark = mk(ramp('#222a14 #1a200f #12160b #0b0d07')); W.dark2 = mk(ramp('#24221d #1b1a16 #12110f #0a0a08'), true);
}
/* туман: полоса без шва */
function mistArt() { const w = 512, h = 70, q = new Buf(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = lerp(fbm(x / 60, y / 12, 70, 3), fbm((x - w) / 60, y / 12, 70, 3), smooth(x / w)), k = n * Math.sin(y / h * Math.PI); q.d[y * w + x] = rgb(178, 188, 170, k > .5 ? 74 : k > .42 ? 50 : k > .34 ? 28 : k > .26 ? 12 : 0); } return q.canvas(); }

/* вороны садятся на то, что под ними нарисовано */
function perch(b, Y) { for (const r of RAVENS) { if (r.h) { r.y0 = -r.h; continue; } const gy = Y(r.x0); let top = 0; for (let y = gy - 6; y > gy - 210; y--) if (b.get(r.x0, y)) top = y; else if (top && gy - y > 24) break; r.y0 = (top || gy) - WORLD_UP; } }

/* ---------- сборка ---------- */
/* step(доля) вызывается между слоями, чтобы страница не замирала */
let WORLD_UP = 540, FRONT_UP = 70, FRONT_H = 330;
/* живое держится отдельно от камня: деревья, кусты и трава качаются сами (nature.js) */
const TREES = [], BUSHES = [], RUNES = [];
async function buildWorld(step) {
  const W = {}; TREES.length = BUSHES.length = CANDLES.length = RUNES.length = 0; await step(.04);
  W.sky = skyArt(620, 470, ramp('#3a444a #434f54 #505c60 #606d6d #748079 #8c9488 #a3a794 #b6b69e'), 11, { cloud: ramp('#5a6663 #7e8983 #a5ab9c #cccbb4') }).canvas(); W.sky = soften(W.sky, 2); await step(.1);
  W.skyDusk = skyArt(620, 470, ramp('#1d1f2b #292735 #3a2f3e #533a43 #774a43 #9c5f42 #c07c48 #dba05c'), 11, { cloud: ramp('#3a2f3c #6a4344 #a86345 #e0a060') }).canvas(); W.skyDusk = soften(W.skyDusk, 2); await step(.16);
  W.far = alps(900, 380, 370, { seed: 5, n: 8, lo: 34, amp: 150, steep: 1.1, ramp: ramp('#566365 #62706f #707d78 #7f8b82'), snow: ramp('#8b9998 #a9b5ac #c6cdbd'), haze: hex('#89948a'), hazeK: .85 }).canvas(); W.far = soften(W.far, 2); W.far.base = 370; await step(.24);
  { const q = alps(1200, 230, 220, { seed: 23, n: 12, lo: 14, amp: 70, steep: .8, ramp: ramp('#3a4745 #45534d #525f56 #616d60'), haze: hex('#6f7c70'), hazeK: .7 }); hallFar(q, 640, 214); W.near = soften(q.canvas(), 1.8); W.near.base = 220; } await step(.32);
  W.hill = downs(1500, 220, 200, { seed: 31, lo: 22, amp: 74, pw: 150, ramp: ramp('#242d20 #2e3926 #3a462b #485231 #5a6339 #6a7244'), k: 2, trees: .07, th: [14, 32], pine: ramp('#1b241b #232e21 #2d3a28 #394830 #475837') }).canvas(); W.hill = soften(W.hill, 1.6); W.hill.base = 200; await step(.4);
  W.mid = soften(calm(middle()).canvas(), 1.35); W.mid.base = 420; await step(.56);
  /* ---------- игровой план, задник ---------- */
  const b = new Buf(LEVEL_W, WORLD_UP + 100), Y = x => WORLD_UP - Math.round(heightAt(x));
  zoneCamp(b, Y); zoneMeadow(b, Y); await step(.64); zoneGatehouse(b, Y); zoneBridge(b, Y); await step(.7); zoneColonnade(b, Y); await step(.74); zoneThreshold(b, Y); await step(.8);
  sward(b, 0, STAIRS.x0, Y, 9); for (const p of PITS) pitBack(b, p, Y); calm(b);
  perch(b, Y);
  W.back = b.canvas(); await step(.88);
  /* ---------- передняя кромка ---------- */
  const f = new Buf(LEVEL_W, FRONT_H), FY = x => FRONT_UP - Math.round(x >= SILL - 1 ? 48 : x >= STAIRS.x1 ? 42 : heightAt(x)); frontMeadow(f, 0, STAIRS.x0, FY); frontStairs(f, FY); frontPaving(f, STAIRS.x1, BRIDGE.x0 - 14, FY, 410); frontSpans(f, FY); frontPaving(f, BRIDGE.x1 + 14, LEVEL_W, FY, 420); underArt(f, FY); abutments(f, FY); for (const p of PITS) pitFront(f, p, FY); W.front = calm(f).canvas(); await step(.95);
  darkGrass(W); W.fog = mistArt(); buildGorge(W); await step(1); return W;
}
