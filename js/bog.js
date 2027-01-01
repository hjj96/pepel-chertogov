'use strict';
/* Топь: младшая сестра Чёрного бора. Те же ели, только утонувшие, те же камни, только по пояс в воде.
   Ручей из бора приходит сюда умирать. Раннее утро: сперва холодный туман, к омуту — дымный рассвет, как угли под золой.
   Вода стоит на нуле мира, дно под ней на девять точек ниже: по нему идут вброд. Твёрдое — островки и гать */

const MIRE = {
  water: ramp('#0b1212 #101c1b #172826 #213733 #2f4b44 #456457 #668371 #92a98f #c3cfac'),
  moss: ramp('#14190d #20280f #323b15 #4a541d #676e29 #878a3a #ada951 #cfc874'),       // сфагнум: ржаво-зелёный
  red: ramp('#1f1410 #372018 #54301f #74442a #946039 #b3834f'),                         // красный мох
  peat: ramp('#080706 #0f0c0a #181310 #241c16 #33281e #46382a #5e4d3a'),
  bark: ramp('#11120f #1d1e1a #2c2e28 #3f4239 #585c50 #757a6b #969b89 #bcbfa9'),       // мёртвая ель серебрится
  haze: hex('#7e8a82'), dawn: hex('#8a705e'), depth: hex('#0a0f0e'),
};
/* островки: от, до, насколько выдаются к нам */
const ISLES = [[636, 950, 34], [1002, 1306, 24], [1862, 2074, 32], [2636, 2744, 22], [2956, 3086, 28]], BOGEND = 3740, SHORE = [150, 289, 3604];
/* докуда вперёд, вниз по экрану, тянется твёрдая земля от линии ступней */
function bogD(x) {
  const h = heightAt(x); if (h < -1) return 0; const n = (vnoise(x / 5, 2, 8) - .5) * 4; if (x < SHORE[1]) { const u = clamp((x - SHORE[0]) / (SHORE[1] - SHORE[0]), 0, 1); return h + 3 + 300 * Math.pow(1 - u, 1.7) + n + (vnoise(x / 19, 3, 9) - .5) * 14 * (1 - u); }
  if (x > SHORE[2]) { const u = clamp((x - SHORE[2]) / 120, 0, 1); return h + 3 + 320 * Math.pow(u, 1.5) + n; } const q = ISLES.find(q => x > q[0] && x < q[1]); if (!q) return h + 2; const u = Math.abs((x - q[0]) / (q[1] - q[0]) * 2 - 1); return h + 2 + q[2] * Math.pow(1 - Math.pow(u, 2.8), .6) * (.8 + vnoise(x / 23, 1, 7) * .4) + n * (1 - u);
}
const wetAt = x => heightAt(x) < -1 && !inPit(x);

/* ---------- дали ---------- */
/* ряд островков над водой: мёртвые ели, редкие живые, камыш. Ниже base — вода, в ней всё это вниз головой */
function mireRow(w, h, base, seed, o) {
  const b = new Buf(w, h), R = rng(seed), hz = o.haze || MIRE.haze, T = (r, d = 0) => r.map(c => mix(c, hz, clamp(o.t + d, 0, 1))), ms = T(MIRE.moss), dd = T(MIRE.bark), nd = T(WOODS.needle), bk = T(WOODS.bark), rd = T(REED, .02), li = T(ramp('#2c3428 #46513b #667255')), top = new Float32Array(w), dry = new Uint8Array(w);
  for (let x = 0; x < w; x++) { const n = vnoise(x / o.pw, 3, seed + 2) * .7 + vnoise(x / o.pw * 2.7, 5, seed + 3) * .3 - (o.gap && o.gap(x) ? 1 : 0); dry[x] = n > .43 ? 1 : 0; top[x] = base - Math.max(0, n - .43) * o.hill - (n > .43 ? 1 + vnoise(x / 6, 6, seed + 4) * 3 : 0); } const at = x => top[clamp(x | 0, 0, w - 1)], land = x => dry[clamp(x | 0, 0, w - 1)], L = [];
  for (let x = R.range(4, 30); x < w; x += R.range(o.step[0], o.step[1])) if (!(o.gap && o.gap(x))) L.push([x, R.range(o.th[0], o.th[1]) * (land(x) ? 1 : .8), R.int(0, 1e6), R()]); L.sort((p, q) => q[1] - p[1]);
  for (const [x, H, s, k] of L) if (land(x) && k < (o.live ?? .3)) fir(b, x, at(x) + 4, H * .8, s, { r: nd, bark: bk, wide: .2, k: 2, bare: .12 }); else if (k > .93 && land(x)) birch(b, x, at(x) + 3, H * .7, s, { bark: T(HUE.bark), leaf: T(HUE.olive) }); else deadFir(b, x, at(x) + 3, H, s, { r: dd, moss: li, lean: ((s % 100) / 100 - .5) * (land(x) ? .08 : .16) });
  for (let x = 0; x < w; x++) if (dry[x]) { const t = Math.round(top[x]); for (let y = t; y < base + 1; y++) { const d = y - t, n = vnoise(x / 17, d / 4, seed + 9); b.set(x, y, y >= base - 1 ? ms[1] : ms[clamp((d < 1 ? 6 : d < 3 ? 5 : 4) - (n < .3 ? 1 : 0) + (n > .74 ? 1 : 0), 0, 7)]); } }
  for (let i = 0; i < w * o.reeds; i++) { const x = R() * w; if (o.gap && o.gap(x) && R() < .7) continue; reedClump(b, x, at(x) + 1, R.range(10, 34) * o.rs, R.range(16, 34) * o.rs, R.int(0, 1e5), { r: rd, tails: o.rs > .8 ? 1 : 0, tail: T(CATTAIL), lean: R.range(-.04, .08) }); }
  const W2 = stillWater(w, h - base, 0, [{ b, up: base, ax: 0, m: o.m ?? .5 }], { r: MIRE.water.map(c => mix(c, hz, o.t * .8)), seed: seed + 20, k0: 7.4, k1: 3.4, span: h - base, sq: 1.1 }); b.blit(W2, 0, base); return calm(b);
}

/* ---------- берега ---------- */
/* моховая кочка за спинами: подушки сфагнума, красные пятна, клюква бусинами */
function sphagnum(b, x0, x1, Y, seed, o = {}) {
  const M = MIRE.moss, Q = MIRE.red, R = rng(seed); for (let x = x0; x < x1; x++) { const y = Y(x), e = Math.min(1, (x - x0) / 12, (x1 - x) / 12), k = Math.round((1.4 + vnoise(x / 13, 1, seed) * 4.6 + vnoise(x / 4, 3, seed) * 1.6) * e), red = vnoise(x / 31, 6, seed) > .66, r = red ? Q : M, u = vnoise(x / 13 + .4, 1, seed) - vnoise(x / 13 - .4, 1, seed); b.rect(x, y - k, 1, k + 26, (px, py) => r[clamp((red ? 2 : 3) + (py - y + k < 2 ? 1 : 0), 0, r.length - 1)]); b.set(x, y - k, r[clamp((red ? 4 : 5) + (u < -.03 ? 1 : 0), 0, r.length - 1)]); }
  for (let x = x0 + 6; x < x1 - 6; x += R.range(9, 26)) { const y = Y(x | 0) - 2, n = R.int(3, 6), hh = R.range(5, 13); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i - (n - 1) / 2) * .22, l = hh * R.range(.7, 1.1); b.line(x + i, y, x + i + Math.cos(a) * l, y + Math.sin(a) * l, (R() < .3 ? REED : M)[R() < .5 ? 5 : 4]); } }
  if (o.berries !== 0) for (let i = 0; i < (x1 - x0) / 16; i++) { const x = R.range(x0 + 8, x1 - 8) | 0, y = Y(x) - R.int(1, 5); b.rect(x, y, 2, 2, HUE.red[3]); b.set(x + 1, y, hex('#e0705a')); }
}
/* дальний берег за водой: низкая моховая кромка, камыш, утонувшие стволы. y0 — где урез */
function farShore(b, y0, spots) {
  const M = MIRE.moss, R = rng(702); for (let x = 0; x < b.w; x++) { const k = 2 + Math.round(vnoise(x / 21, 1, 703) * 5 + vnoise(x / 5, 2, 703) * 2), n = vnoise(x / 26, 4, 704); for (let j = 0; j < k; j++) b.set(x, y0 - 1 - j, M[clamp((j === k - 1 ? 5 : j > k - 3 ? 4 : 2) + (n > .66 ? 1 : 0) - (n < .24 ? 1 : 0), 0, 7)]); b.set(x, y0 - 1, MIRE.peat[2]); }
  for (let x = 6; x < b.w; x += R.range(12, 46)) { const den = vnoise(x / 130, 7, 705) * .7 + vnoise(x / 47, 8, 705) * .3; if (spots.some(([a, z]) => x > a && x < z) || den < .4) continue; const tall = smooth((den - .4) / .3); reedClump(b, x, y0 - 1, R.range(12, 26) + tall * 14, R.range(13, 24) + tall * 32, R.int(0, 1e5), { lean: R.range(-.03, .09), dense: .4 + tall * .22, tails: tall > .3 ? 1 : 0 }); }
}
/* передняя кромка островков: ковёр мха, корни, торфяной обрыв и вода у самого подножия */
function frontMire(f, FY, depth = bogD) {
  const M = MIRE.moss, Q = MIRE.red, Pt = MIRE.peat, L = WOODS.litter, R = rng(711), w = f.w, D = new Float32Array(w), clump = new Float32Array(w + 20); for (let x = 0; x < w; x++) D[x] = depth(x);
  for (let x = -4; x < w + 8;) { const n = R.int(5, 12), h = R.range(5, 9) + vnoise(x / 40, 2, 712) * 5; for (let i = 0; i <= n; i++) if (x + i >= 0) clump[x + i] = Math.max(clump[x + i] || 0, h - Math.pow(Math.abs(i / n * 2 - 1), 2.2) * 4); x += n - 1; }
  for (let x = 0; x < w; x++) { if (D[x] <= 0) continue; const y = FY(x), dd = Math.round(D[x]), tf = clump[x], red = vnoise(x / 31, 6, 719) > .62, ragged = vnoise(x / 4.4, 5, 713) * 4, bank = 5 + vnoise(x / 9, 8, 714) * 5; for (let d = 0; d < dd && y + d < f.h; d++) {
    const e = dd - d; let c; if (mireAt(x, d)) continue; if (e < bank && dd < 250) { c = e < 2 ? Pt[0] : e > bank - 1.4 - ragged * .3 ? M[2] : Pt[clamp(2 + (vnoise(x / 5, d / 2.6, 715) > .6 ? 1 : 0) + (vnoise(x / 2.2, 3, 716) > .74 ? 1 : 0), 0, 6)]; }
    else if (d < tf) { const u = d / tf, r = red ? Q : M; c = r[clamp((d < 1 ? 6 : u < .3 ? 5 : u < .62 ? 4 : u < .86 ? 3 : 2) - (red ? 1 : 0) - (hash2(x >> 1, 5, 717) < .2 ? 1 : 0), 0, r.length - 1)]; }
    else { const X = x + d * 1.3, n = vnoise(X / 44, d / 10, 718) * .66 + vnoise(X / 15, d / 4.2, 720) * .34, m = vnoise(X / 60, d / 15, 721) * .7 + vnoise(X / 19, d / 6, 722) * .3, r = m > .6 ? Q : m < .3 ? L : M; c = r[clamp((r === M ? 3 : 2) + (n > .62 ? 1 : n < .36 ? -1 : 0) - (d - tf < 2 ? 1 : 0), 0, r.length - 1)]; }
    f.set(x, y + d, murk(c, d, x, 60, 150)); } }
  /* корни торчат из обрыва, мох свисает языками */
  for (let x = 2; x < w; x += R.range(9, 30)) { const X = x | 0, dd = D[X]; if (dd < 14 || dd > 250) continue; const y = FY(X) + dd - 7; if (R() < .55) { const l = R.range(6, 15), s = R() < .5 ? -1 : 1; b0(f, X, y, s, l, WOODS.bark); } else { const l = R.int(3, 8), k = R.int(2, 5); for (let i = 0; i < k; i++) for (let j = 0; j < l - Math.abs(i - k / 2) * 1.5; j++) f.set(X + i, y - 3 + j, M[j < 2 ? 4 : j < l - 2 ? 3 : 2]); } }
  /* валуны, папоротник и клюква на склоне */
  for (let x = 20; x < w - 20; x += R.range(26, 74)) { const X = x | 0, dd = D[X]; if (dd < 26 || nearPit(X, 22)) continue; const d = R.range(16, Math.min(dd - 12, 70)), y = FY(X) + d, k = R(); if (k < .26) boulderOf(f, X, y, R.range(12, 24), R.range(6, 11), R.int(1, 900), { moss: .6, mossy: M.slice(1, 6), tint: c => sink(c, d, 40, 80) }); else if (k < .5) fernArt(f, X, y, R.range(8, 13), R.int(0, 999), { r: ramp('#17200d #2a3413 #46501d #69702b #8d9040 #b0ad5a').map(c => sink(c, d, 40, 80)) }); else for (let i = 0, n = R.int(3, 7); i < n; i++) { const px = X + R.range(-9, 9) | 0, py = y + R.range(-3, 3) | 0; f.rect(px, py, 2, 2, sink(HUE.red[3], d, 40, 80)); f.set(px + 1, py, sink(hex('#e0705a'), d, 40, 80)); } }
}
const b0 = (f, x, y, s, l, r) => { for (let i = 0; i < l; i++) { const u = i / l, X = x + s * i * .8, Yy = y + Math.sin(u * 2.4) * 5 + u * 4; for (let j = 0; j < 3 - u * 2; j++) f.set(X, Yy + j, r[j < 1 ? 5 : 3]); } };
/* камыш, кувшинки, коряги, камни в воде перед тропой. Держатся ниже груди: бой виден */
function nearWater(f, U, depth = bogD) {
  const R = rng(731), wet = x => x > 0 && x < f.w && [-14, 0, 14].every(d => depth(clamp(x + d, 0, f.w - 1)) <= 0), dim = (c, d) => sink(c, d, 40, 150);
  for (let i = 0; i < f.w / 13; i++) { const x = R() * f.w, d = 8 + R() * R() * 150; if (vnoise(x / 90, 3, 733) < .45 || !wet(x)) continue; lilyPad(f, x, U + d, 7 + d * .06 + R() * 4, i, { tint: c => dim(c, d), fl: R() < .13 }); }
  for (let x = 330; x < 3600; x += R.range(40, 120)) { if (!wet(x) || vnoise(x / 110, 5, 734) < .36) continue; const d = R.range(16, 70), h = Math.min(d + 7, R.range(18, 40)); reedClump(f, x, U + d, R.range(14, 34), h, R.int(0, 1e5), { lean: R.range(-.05, .1), r: REED.map(c => dim(c, d)), tail: CATTAIL.map(c => dim(c, d)) }); }
  for (let x = 360; x < 3560; x += R.range(150, 330)) { if (!wet(x)) continue; const d = R.range(24, 90), l = R.range(34, 78), t = R.range(5, 8), s = R() < .5 ? 1 : -1, bk = MIRE.bark; for (let q = 0; q < l; q++) { const yy = U + d - q * .1 * s; for (let j = 0; j < t; j++) f.set(x + q, yy + j - t, dim(bk[clamp((j < 1 ? 6 : j < t * .5 ? 4 : 2) - (hash2(q >> 3, j, 735) > .7 ? 1 : 0), 0, 7)], d)); if (vnoise(q / 8, 2, x | 0) > .55) f.rect(x + q, yy - t - 1, 1, 2, dim(MIRE.moss[5], d)); } const e = s > 0 ? x + l * .3 : x + l * .7; f.path([e, U + d - t, e + s * 7, U + d - t - 11, e + s * 12, U + d - t - 14], dim(bk[5], d), 2); }
}

/* ---------- окна трясины ---------- */
/* зелёная лужайка без единой травинки и чёрная вода посередине: тут не идут, тут тонут */
const mireAt = (x, d) => { for (const p of PITS) if (p.mire && x > p.x0 - 6 && x < p.x1 + 6) { const u = (x - (p.x0 + p.x1) / 2) / ((p.x1 - p.x0) / 2 + 4), k = 1 - u * u; if (k > 0 && d < 17 * Math.sqrt(k) + (vnoise(x / 4, 2, 741) - .5) * 3) return true; } return false; };
const LURE = ramp('#22390f #365716 #52771f #77992c #a0bb42 #c8d86a');
/* где над водой держится обманный ковёр: светлее и ровнее любого мха вокруг */
const lureAt = (x, d, p) => { const m = (p.x0 + p.x1) / 2, hw = (p.x1 - p.x0) / 2 + 4, u = Math.abs(x - m) / hw, n = vnoise(x / 11, d / 3.4, p.x0) * .7 + vnoise(x / 4, d / 1.6, p.x0 + 3) * .3; return n > .47 - u * u * .35 - (d < 2 ? .06 : 0); };
const mireTone = (x, d, p) => { if (lureAt(x, d, p)) { const n = vnoise(x / 6, d / 2, 743), e = !lureAt(x, d - 1, p); return LURE[clamp((e ? 5 : 3) + (n > .6 ? 1 : n < .3 ? -1 : 0) - (lureAt(x, d + 1, p) ? 0 : 2), 0, 5)]; } return MIRE.water[clamp(1 + (vnoise(x / 9, d / 2, 742) > .62 ? 1 : 0) + (lureAt(x, d - 1, p) ? -1 : 0), 0, 8)]; };
function mireBack(b, p, Y) { const y0 = Y(p.x0), m = (p.x0 + p.x1) / 2, hw = (p.x1 - p.x0) / 2 + 3; for (let x = Math.floor(m - hw); x < m + hw; x++) { const u = (x + .5 - m) / hw, k = Math.sqrt(Math.max(0, 1 - u * u)), t = Math.round(y0 - 7 * k); for (let y = t; y < y0 + 60; y++) b.set(x, y, y < t + 1 ? MIRE.peat[0] : y < t + 2 ? LURE[2] : mireTone(x, y - y0, p)); } }
function mireFront(f, p, FY) { const y0 = FY(p.x0); for (let x = p.x0 - 7; x < p.x1 + 7; x++) for (let d = 0; d < 24; d++) { if (mireAt(x, d)) f.set(x, y0 + d, mireTone(x, d, p)); else if (mireAt(x, d - 1)) f.set(x, y0 + d, LURE[4]); else if (mireAt(x, d - 2)) f.set(x, y0 + d, MIRE.peat[1]); } }

/* ---------- вешки, коряги, стволы ---------- */
/* берёзовый шест с красной тряпицей: так местные отмечают, где держит */
function withy(b, x, base, h, seed) { const r = HUE.bark, R = rng(seed), ln = R.range(-.12, .12), at = j => x + ln * j; for (let j = 0; j < h; j++) { const X = Math.round(at(j)); b.set(X, base - j, r[j % 7 < 1 ? 1 : 3]); b.set(X + 1, base - j, r[j % 7 < 1 ? 2 : 5]); } for (const [u, s, l] of [[.72, 1, 6], [.86, -1, 5], [.97, 1, 4]]) { const X = at(h * u), y = base - h * u; b.line(X, y, X + s * l, y - l * .9, r[2]); } const X = Math.round(at(h * .62)), y = Math.round(base - h * .62), q = HUE.red; b.rect(X - 1, y, 4, 2, q[4]); for (let i = 0; i < 9; i++) { b.set(X + 3 + i * .5, y + 1 + i, q[3]); b.set(X + 4 + i * .5, y + 1 + i, q[i < 5 ? 4 : 2]); } }
/* утонувший ствол: обломан наверху, щепа светлая, мох висит бородами. H — высота обломка */
function hulk(b, x, base, w, H, seed, o = {}) {
  const pad = Math.round(w * 1.6 + 60), q = new Buf(pad * 2, H + 50), B = H + 40, bk = o.r || MIRE.bark, wd = o.wood || ramp('#3b2f22 #5d4a34 #80694b #a58c67 #c8b28b'); elder(q, pad, B, w, 14, seed, { r: bk, moss: o.moss ?? .34, stubs: o.stubs ?? 5, roots: o.roots, lean: o.lean ?? 0, boughs: [], hole: o.hole, holeR: o.holeR, holeX: o.holeX });
  const up = B - H, jag = X => up + Math.abs(((X * .21 + seed) % 2 + 2) % 2 - 1) * 16 * (.5 + vnoise(X / 5, 1, seed)) + (X - pad) * (o.slope ?? .2); for (let X = 0; X < q.w; X++) { const t = Math.round(jag(X)); for (let y = 0; y < t; y++) q.d[y * q.w + X] = 0; for (let j = 0; j < 9; j++) if (q.get(X, t + j)) q.set(X, t + j, j < 2 ? wd[4] : j < 5 + vnoise(X / 2, 3, seed) * 4 ? wd[clamp(3 - (X < pad ? 1 : 0) - (hash2(X, 1, seed) > .6 ? 1 : 0), 0, 4)] : q.get(X, t + j)); }
  /* бороды лишайника */ const R = rng(seed + 5), li = ramp('#3a4232 #56614a #7b8768'); for (let i = 0; i < (o.beards ?? 6); i++) { const y = B - R.range(H * .3, H * .9), s = R() < .5 ? -1 : 1, X = pad + s * w * .42; for (let e = 0; e < 5; e++) for (let j = 0, l = R.range(6, 18); j < l; j++) if (q.get(X - s * 3, y)) q.set(X + s * e * .8, y + j, li[j < 2 ? 2 : j < l * .6 ? 1 : 0]); }
  b.blit(q, x - pad, base - B);
}

/* ---------- боги на островке ---------- */
/* три столба-идола. Лица одни и те же, что в ели-матери, только старше: дерево посерело, ступни ушли в торф */
const IDOLS = [{ x: 724, H: 74, lean: -.13, k: .92, cap: 1, seed: 3 }, { x: 786, H: 98, lean: .05, k: 1.12, cap: 0, seed: 5 }, { x: 846, H: 66, lean: .2, k: .86, cap: 2, seed: 8 }];
function bogIdol(b, q, base) {
  const { x, H, k, lean, cap } = q, W2 = 96, up = H + 40 * k, r = o => o, D = ramp('#17140f #26211a #393227 #51483a #6c624f #898069 #a9a187 #c9c3a6'); sculpt(b, x + lean * up * .5, base, W2, Math.round(up + 14), (X0, B, m) => {
    const c0 = clay(X0 - lean * up * .5, B, 90, 1, 1), c = { ...c0, at: (f, y, s) => { const p = c0.at(f, y, s); return [p[0] + y * lean, p[1], p[2]]; } }, S = (u, v, z = 0) => c.at(z, v, -u), rows = (P, n = 26, g) => P.map(([v, rf, rb, rs, f = 0]) => clayRing(c, v, f, 0, rf, rb, rs, n, g)), gr = (P, v, e = 2) => volLine(P.map(p => S(...p)), m, v, e), n = H, w = 9.4 * k;
    /* столб: комель, гранёное тело, три резных пояса */
    volHide(rows([[-2, w * 1.12, w, w * 1.3], [n * .16, w, w * .9, w * 1.08], [n * .5, w * .92, w * .84, w], [n * .86, w * .9, w * .8, w * .98]], 30, a => 1 + .05 * Math.sin(a * 7 + q.seed)), m, { v: -.4, tone: (i, j) => j % 6 === 0 ? -.7 : 0 });
    for (const u of [.2, .52, .8]) { volHide(rows([[n * u, w * 1.04, w * .9, w * 1.14], [n * u + 4.6, w * 1.04, w * .9, w * 1.14]]), m, { v: .7 }); for (let i = -2; i <= 2; i++) gr([[i * w * .4 - 1.6, n * u + .6, w * 1.08], [i * w * .4 + 1.6, n * u + 4, w * 1.08]], -1.6); }
    for (const [a, z] of [[.25, .5], [.57, .78]]) for (const d of [-1, 1]) { gr([[d * w * .1, n * a, w], [d * w * .62, n * (a + (z - a) * .34), w * .9], [d * w * .1, n * (a + (z - a) * .7), w], [d * w * .5, n * z, w * .92]], -1.8, 3); }
    /* голова шире столба: скулы, глазницы, нос клином */
    const y = v => n * .88 + v * k; volHide(rows([[y(0), 7.4 * k, 6.4 * k, 8.4 * k], [y(4), 9.2 * k, 7.6 * k, 10.4 * k], [y(14), 9.8 * k, 8 * k, 11.2 * k], [y(24), 9.2 * k, 7.6 * k, 10.4 * k]]), m, { v: .4 });
    for (const d of [-1, 1]) { volPoly([S(d * 1.4 * k, y(17.4), 11.8 * k), S(d * 8.8 * k, y(16.4), 11 * k), S(d * 8.4 * k, y(9.6), 11 * k), S(d * 1.8 * k, y(9.6), 11.8 * k)], m, -3.4); clayTube([S(d * .5 * k, y(16.8), 11.8 * k), S(d * 4.6 * k, y(19.6), 12.2 * k), S(d * 10 * k, y(16.4), 9 * k)], [[0, 1.8 * k], [1, 2.5 * k], [2, 1 * k]], m, { n: 8, v: .8 }); }
    clayTube([S(0, y(17.6), 11.4 * k), S(0, y(12), 13.6 * k), S(0, y(7.6), 14.4 * k)], [[0, 1.5 * k], [1, 2 * k], [2, 2.8 * k]], m, { n: 8, v: 1.1 });
    /* борода по грудь, усы */
    for (const [i, v] of [[-3, -1], [3, -.3], [-2, -.5], [2, .2], [-1, -.1], [1, .5], [0, .7]]) { const e = Math.abs(i); clayTube([S(i * 2.7 * k, y(5.8 - e * .3), (10 - e * .8) * k), S(i * 2.9 * k, y(-2), (13 - e * .9) * k), S(i * 2.3 * k, y(-10 + e * 1.6), (13 - e * .6) * k), S(i * 1.5 * k, y(-17 + e * 2.8), 12 * k)], [[0, 2 * k], [.8, 2.7 * k], [2, 2.2 * k], [3, .5]], m, { n: 8, v }); }
    for (const d of [-1, 1]) clayTube([S(d * .5 * k, y(6), 14 * k), S(d * 5 * k, y(4.8), 14 * k), S(d * 9 * k, y(-1), 11 * k)], [[0, 1.4 * k], [1, 2.2 * k], [2, .5]], m, { n: 8, v: 1.1 });
    /* шапки разные: колпак, корона из сучьев, плоский спил с гнездом */
    volHide(rows([[y(22), 10.4 * k, 9 * k, 11.8 * k], [y(26), 10.4 * k, 9 * k, 11.8 * k], [y(27), 9.4 * k, 8 * k, 10.6 * k]], 30), m, { v: 1 });
    if (cap === 0) volHide(rows([[y(26), 9 * k, 8 * k, 10 * k], [y(32), 6.6 * k, 6 * k, 7.4 * k, -1], [y(38), 3.6 * k, 3.4 * k, 4 * k, -1.4], [y(42), .5, .5, .5, -1.4]], 24), m, { v: .2 }); else if (cap === 1) for (const [u, h] of [[-8, 7], [-4, 11], [0, 14], [4, 10], [8, 7]]) clayTube([S(u * k, y(26), 4 * k), S(u * 1.15 * k, y(26 + h), 3 * k)], [[0, 1.9 * k], [1, .6]], m, { n: 7, v: hash2(u + 9, 1, 4) - .4 }); else volHide(rows([[y(26), 9 * k, 8 * k, 10 * k], [y(28.4), 8.6 * k, 7.6 * k, 9.6 * k]], 24), m, { v: .6 });
    return z => { const w0 = HUE.wood; for (const d of [-1, 1]) { const p = S(d * 5 * k, y(13), 12 * k), s = Math.max(3, Math.round(3.4 * k)), u = Math.round(p[0]) - (s >> 1), v = Math.round(p[1]) - (s >> 1); z.rect(u - 1, v - 1, s + 2, s + 2, w0[0]); z.rect(u, v, s, s, hex('#1c1a14')); }
      /* трещины вдоль волокон */ const R = rng(q.seed); for (let i = 0; i < 6; i++) { const u = R.range(-7, 7) * k, a = R.range(.1, .6) * n, l = R.range(12, 30); for (let j = 0; j < l; j++) { const p = S(u + Math.sin(j / 6 + i) * .8, a + j, w); if (z.get(p[0], p[1])) z.set(p[0], p[1], D[1]); } } };
  }, { r: D, seed: q.seed, moss: .8, gap: 2.4, rim: .7, free: true, age: { amp: .5, sx: 5, sy: 26 } });
}
const idolEyes = q => [-1, 1].map(d => { const y = q.H * .88 + 13 * q.k; return [q.x + d * 5 * q.k + y * q.lean, y, Math.max(3, Math.round(3.4 * q.k))]; });
/* чаша для углей на пне */
const BOWLX = 786; function offerBowl(b, x, base) { stumpArt(b, x - 13, x + 13, base - 17, base, 61, { roots: [[-1, 9, 8], [1, 10, 9]] }); const r = HUE.iron, t = base - 21; b.poly([x - 13, t - 6, x + 13, t - 6, x + 9, t + 2, x + 4, t + 5, x - 4, t + 5, x - 9, t + 2], (px, py) => r[clamp(2 + (px > x + 3 ? 1 : 0) - (py > t + 2 ? 1 : 0), 0, 5)]); b.ellipse(x, t - 6, 13.4, 3, r[4]); b.ellipse(x, t - 5.6, 11, 2, hex('#0c0a08')); b.rect(x - 13, t - 6, 2, 1, r[5]); for (let i = -2; i <= 2; i++) b.rect(x + i * 4, t - 1, 2, 2, HUE.gold[3]); }

/* ---------- гнездо на сухой ели ---------- */
function bigNest(b, x, y, w, seed) { const R = rng(seed), r = ramp('#1b140e #32261a #4c3b28 #6c5639 #8f7550 #b2976b'); for (let i = 0; i < w * 3.4; i++) { const u = R.range(-1, 1), d = R(), px = x + u * w / 2 * (1 - d * .34), py = y - 4 + d * 19 * (1 - u * u * .42), l = R.range(9, 22), a = R.range(-.42, .42) + u * .3 * (R() < .5 ? 1 : -1); b.line(px - Math.cos(a) * l / 2, py - Math.sin(a) * l / 2, px + Math.cos(a) * l / 2, py + Math.sin(a) * l / 2, r[clamp(Math.round(4.4 - d * 3 + R.range(-.7, .9)), 0, 5)]); } }
/* сухая ель, на которой держится гнездо: ствол, обломанная верхушка, рогатка сучьев под гнездом */
function nestTree(b, x, base, H, seed) { hulk(b, x, base, 30, H + 34, seed, { slope: -.4, stubs: 7, beards: 9, lean: 0 }); const bk = MIRE.bark, y = base - H; for (const s of [-1, 1]) for (const [d, l] of [[26, 34], [40, 27]]) { const P2 = [x + s * 8, y + d, x + s * (l * .55), y + d - 9, x + s * l, y + 9]; b.path(P2, bk[1], 5); b.path(P2, bk[s > 0 ? 5 : 3], 3); b.path(P2.map((v, i) => i & 1 ? v - 1 : v), bk[s > 0 ? 6 : 4]); } }

/* ---------- места по порядку ---------- */
/* A — то, что за водой, B — то, что стоит в воде и на островках */
const FARY = -20, elderGrey = (b, x, base, w, seed, o = {}) => elder(b, x, base, w, 0, seed, { r: MIRE.bark, moss: .4, stubs: 6, boughs: [], ...o });
function bogEdge(A, B, Y) { /* кромка бора: последние живые ели, пограничный камень, коптящий столбик */
  const g0 = Y(120) + 1; backPine(70, 250, 801); backPine(150, 200, 802); backPine(236, 170, 803); pineAt(250, 66, 804); tree(304, 128, 31, { kind: 'dead', lean: .06 });
  elder(B, -6, g0, 72, 0, 811, { moss: .6, roots: [[1, 54, 42], [1, 24, 18]], boughs: [[150, 1, 84, 'front'], [212, 1, 66], [268, 1, 98, 'front'], [340, 1, 90, 'front'], [410, 1, 96, 'front']] });
  elder(B, 126, g0, 40, 0, 812, { boughs: [[158, -1, 56], [178, 1, 70, 'front'], [240, -1, 78, 'front'], [306, 1, 80], [370, -1, 82, 'front']], stubs: 5 }); hulk(B, 278, Y(278) + 1, 26, 92, 813, { slope: .5, beards: 8 });
  rstone(B, 174, g0, 28, 46, 814, { runes: RUNES }); boulderOf(B, 196, g0 + 3, 24, 13, 815, { moss: .6 }); boulderOf(B, 72, g0 + 3, 34, 19, 816, { moss: .6 }); fernArt(B, 96, g0, 17, 817); fernArt(B, 158, g0, 14, 818); fernArt(B, 214, g0, 15, 819); capsArt(B, 148, g0, 3, 820);
}
function godIslet(A, B, Y) { /* три бога и чаша */
  const g0 = Y(786) + 1; for (const q of IDOLS) bogIdol(B, q, g0); offerBowl(B, BOWLX, g0); boulderOf(B, 696, g0 + 3, 30, 17, 831, { moss: .7 }); boulderOf(B, 884, g0 + 3, 40, 26, 832, { moss: .6 }); boulderOf(B, 818, g0 + 2, 16, 8, 833, { moss: .6 }); candles(B, 762, g0 - 1, 4, 834); candles(B, 806, g0 - 1, 3, 835);
  tree(912, 118, 41, { kind: 'birch', r: HUE.olive, lean: .1 }); tree(672, 96, 44, { kind: 'dead', lean: -.08 }); fernArt(B, 748, g0, 13, 836); fernArt(B, 866, g0, 16, 837); withy(B, 652, Y(652) + 1, 34, 838); withy(B, 938, Y(938) + 1, 36, 839); bonesArt(B, 706, g0, 3);
}
function mireField(A, B, Y) { /* окна трясины, пень с сундуком, гнездо */
  const g0 = Y(1108) + 1, U = WORLD_UP; { const q = ramp('#3b2f22 #5d4a34 #80694b #a58c67 #c8b28b'); for (let x = 1088; x < 1138; x++) { const h = 6 + vnoise(x / 4, 1, 841) * 17 * Math.min(1, (x - 1086) / 6, (1140 - x) / 6); for (let j = 0; j < h; j++) B.set(x, U - 132 - 3 - j, q[clamp(3 - (x < 1108 ? 1 : 0) - (hash2(x >> 1, 1, 842) > .5 ? 1 : 0) + (j > h - 2 ? 1 : 0), 0, 4)]); } }
  stumpArt(B, 1096, 1130, U - 132, g0, 843, { roots: [[-1, 22, 30], [1, 24, 34], [-1, 10, 16]] }); fungi(B, 1132, g0 - 46, 4, 844, 1); fungi(B, 1094, g0 - 84, 3, 845, -1);
  nestTree(B, 1268, Y(1268) + 1, 150, 846); bigNest(B, 1268, U - 150, 72, 847); withy(B, 1024, Y(1024) + 1, 32, 848); withy(B, 1240, Y(1240) + 1, 34, 849); fernArt(B, 1088, g0, 13, 850); boulderOf(B, 1296, Y(1296) + 3, 26, 14, 851, { moss: .7 }); skullPole(B, 1016, Y(1016) + 1, 30, 852);
}
function horseIslet(A, B, Y) { /* островок белого коня: берёза, камни, старая коновязь */
  const g0 = Y(1960) + 1; tree(1888, 168, 51, { kind: 'birch', lean: .05 }); tree(1910, 132, 52, { kind: 'birch', r: HUE.olive, lean: -.05 }); boulderOf(B, 2040, g0 + 3, 36, 22, 861, { moss: .6 }); boulderOf(B, 1872, Y(1872) + 3, 20, 11, 862, { moss: .6 }); fernArt(B, 2018, g0, 15, 863); fernArt(B, 1926, g0, 12, 864); withy(B, 2058, Y(2058) + 1, 34, 865);
  { const w = HUE.wood; for (const x of [1990, 2016]) { B.rect(x - 2, g0 - 26, 4, 27, w[3]); B.rect(x + 1, g0 - 26, 1, 27, w[5]); B.rect(x - 2, g0 - 26, 4, 1, w[6]); } B.rect(1984, g0 - 23, 38, 4, w[4]); B.rect(1984, g0 - 23, 38, 1, w[6]); B.rect(1984, g0 - 20, 38, 1, w[1]); for (const x of [1990, 2016]) { B.rect(x - 3, g0 - 24, 6, 6, hex('#8a7448')); B.rect(x - 3, g0 - 22, 6, 1, hex('#4a3c22')); B.rect(x - 3, g0 - 20, 6, 1, hex('#4a3c22')); } }
}
function sunkWood(A, B, Y) { /* утонувший лес: стволы стоят прямо в воде */
  const y0 = WORLD_UP - 4; hulk(B, 2540, y0, 34, 150, 871, { slope: .3, beards: 9, hole: 84 }); hulk(B, 2612, y0 - 5, 20, 74, 872, { slope: -.5 }); elderGrey(B, 2766, y0, 46, 873, { hole: 62 }); hulk(B, 2838, y0 - 6, 24, 118, 874, { slope: .4, beards: 8 }); elderGrey(B, 2902, y0, 34, 875); hulk(B, 2934, y0 - 8, 16, 60, 876, {}); boulderOf(B, 2656, Y(2656) + 3, 24, 14, 877, { moss: .7 }); boulderOf(B, 2726, Y(2726) + 3, 28, 17, 878, { moss: .7 }); fernArt(B, 2644, Y(2650) + 1, 12, 879); withy(B, 2640, Y(2646) + 1, 30, 880); withy(B, 2738, Y(2734) + 1, 28, 881);
  for (const [x, h, s] of [[2502, 190, 1], [2580, 230, 2], [2690, 210, 3], [2806, 250, 4], [2870, 200, 5], [2960, 230, 6]]) deadFir(A, x, WORLD_UP + FARY, h, 880 + s, { r: MIRE.bark, lean: (s % 3 - 1) * .05 });
}
/* валун посреди омута: возле него и ждёт хозяин */
const SEATX = 3344; function omut(A, B, Y) {
  const y0 = WORLD_UP - 6; shelf(B, SEATX - 22, SEATX + 24, WORLD_UP - 30, y0 + 4, 891, { moss: .7, n: 7, flare: .3 }); boulderOf(B, SEATX - 44, y0 + 4, 30, 15, 892, { moss: .7 }); boulderOf(B, SEATX + 48, y0 + 4, 34, 18, 893, { moss: .6 }); elderGrey(B, 3654, Y(3654) + 1, 60, 894, { r: WOODS.bark, moss: .5, boughs: [[160, -1, 80, 'front'], [220, -1, 90], [300, -1, 90, 'front'], [390, -1, 96, 'front']] });
  for (const [x, w, h, s] of [[3126, 30, 70, 1], [3214, 24, 54, 2], [3470, 26, 62, 3], [3556, 34, 84, 4]]) { const q = new Buf(80, h + 30); menhir(q, 40, h + 20, w, h, 895 + s, { mark: ['spiral', 'runes', 'boar', 'sun'][s - 1], size: w * .32, moss: .4, lean: (s % 3 - 1) * .08 }); B.blit(q, x - 40, y0 - 9 - h - 20 + 9, false, c => mix(c, MIRE.dawn, .16)); }
  boulderOf(B, 3622, Y(3622) + 3, 32, 18, 896, { moss: .6 }); fernArt(B, 3684, Y(3684) + 1, 16, 897);
}

/* ---------- сборка ---------- */
async function buildBog(step) {
  const W = {}, U = WORLD_UP, Y = x => U - Math.round(heightAt(x)), FY = x => FRONT_UP - Math.round(heightAt(x)); W.sky = soften(skyArt(620, 470, ramp('#1b2427 #243032 #313f3f #41504d #54635b #687667 #7e8a73 #969e82'), 61, { cloud: ramp('#2b3839 #3f4d4a #5a685c #7b8670') }).canvas(), 2); await step(.06);
  W.skyDusk = soften(skyArt(620, 470, ramp('#1c1e23 #29272a #3c3330 #544438 #6d5843 #886f52 #a08764 #b59f7c'), 61, { cloud: ramp('#2c2a2c #443935 #645245 #887058') }).canvas(), 2); await step(.12);
  W.far = soften(mireRow(910, 330, 296, 301, { t: .72, step: [8, 17], pw: 80, hill: 16, th: [60, 170], reeds: .03, rs: .5, live: .55, m: .4 }).canvas(), 2); W.far.base = 296; await step(.18);
  W.near = soften(mireRow(1240, 420, 372, 302, { t: .54, step: [22, 52], pw: 130, hill: 14, th: [90, 230], reeds: .034, rs: .7, live: .34, gap: x => x > 330 && x < 380 }).canvas(), 1.8); W.near.base = 372; await step(.28);
  W.hill = soften(mireRow(1820, 440, 390, 303, { t: .37, step: [44, 104], pw: 170, hill: 15, th: [120, 300], reeds: .034, rs: .95, live: .22, gap: x => x > 1080 && x < 1330 }).canvas(), 1.6); W.hill.base = 390; await step(.38);
  W.mid = soften(mireRow(2860, 460, 414, 304, { t: .22, step: [90, 210], pw: 220, hill: 13, th: [150, 340], reeds: .03, rs: 1.2, live: .16, m: .46, gap: x => x > 1840 && x < 2210 || x > 760 && x < 900 }).canvas(), 1.35); W.mid.base = 414; await step(.5);
  const A = new Buf(LEVEL_W, U + 100), B = new Buf(LEVEL_W, U + 100); farShore(A, U + FARY, [[3090, 3600]]); bogEdge(A, B, Y); godIslet(A, B, Y); await step(.56); mireField(A, B, Y); feastHouse(A, B, Y); await step(.64); horseIslet(A, B, Y); stiltHut(A, B, Y); sunkWood(A, B, Y); omut(A, B, Y); await step(.7);
  for (const q of WALKS) walkPiles(B, q, U, false, 5); const wd = MIRE.water, band = stillWater(LEVEL_W, 36, FARY, [{ b: A, up: U, ax: FARY, m: .5 }], { r: wd, seed: 41, k0: 7.2, k1: 4, shore: FARY, span: 60, sq: 1.1 }); A.blit(band, 0, U + FARY);
  sphagnum(B, 0, 330, Y, 9); for (const [a, z] of ISLES) sphagnum(B, a - 4, z + 4, Y, a); sphagnum(B, 3604, LEVEL_W, Y, 12, { berries: 0 }); for (const p of PITS) mireBack(B, p, Y); calm(B); perch(B, Y); const B2 = new Buf(B.w, B.h); B2.d.set(B.d); await step(.78);
  { const q = feastFace(); B2.blit(FEAST.faceBuf, q.x, U + q.y); for (const q of WALKS) for (let x = q.x0; x < q.x1; x++) B2.rect(x, U - Math.round(walkBase(q, x)), 1, 7, PLANKC[x % PLANKW < 1 ? 1 : 3]); }
  W.water = stillWater(LEVEL_W, FRONT_H - FRONT_UP + 8, 0, [{ b: A, up: U, ax: FARY, m: .46 }, { b: B2, up: U, ax: -3, m: .62 }], { r: wd, seed: 43, k0: 5.2, k1: .6, shore: FARY, span: 250, sq: 1.05 }).canvas(); await step(.86); A.blit(B, 0, 0); W.back = A.canvas();
  const f = new Buf(LEVEL_W, FRONT_H); frontMire(f, FY); { const q = new Buf(340, FRONT_H); frontWoods(q, 0, 330, FY, [150, 320]); for (let x = 0; x < 330; x++) for (let y = 0, d = bogD(x), y0 = FY(x); y < FRONT_H; y++) if (q.get(x, y) && y - y0 < d - 8) f.set(x, y, q.get(x, y)); } for (const p of PITS) mireFront(f, p, FY); for (const q of WALKS) walkPiles(f, q, FRONT_UP, true, 6); nearWater(f, FRONT_UP); feastSills(f); W.front = calm(f).canvas(); await step(.92);
  darkGrass(W); W.dark2 = W.dark; W.fog = mistArt(); foreReeds(); [gateFar, gateNear] = bogGate(); SPR.glade = SPR.glade || gladeLight('#dfe8b8'); SPR.dawn = gladeLight('#c99a68'); return W;
}

/* ---------- избушка Хельги ---------- */
/* Настил на высоких сваях, а за ним — изба на двух еловых ногах. Ноги живые: избушка переминается и чешется, когда думает, что не видят */
const HUTX = 2300, HUTF = 88, DECK = 44, HUT = { t: 0, dx: 0, dy: 0, itch: 0, wait: 9, look: 0 };
function stiltHut(A, B, Y) {
  const U = WORLD_UP, w = HUE.wood, d = U - DECK; for (const [x, s] of [[HUTX - 34, 1], [HUTX + 30, 2]]) boulderOf(B, x, U - 3, 46, 21, 900 + s, { moss: .6 }); boulderOf(B, 2148, U - 3, 30, 14, 903, { moss: .7 }); boulderOf(B, 2440, U - 3, 34, 15, 904, { moss: .7 });
  /* В каждой паре пролётов раскосы сходятся у средней сваи. За
     последней начинается наклонный спуск, под ним нет продолжения. */
  const deck = BOGWALKS.find(q => q.id === 'hut');
  for (let x = deck.x0 + 8; x + 74 < deck.x1; x += 74) {
    for (const s of [-1, 1]) {
      const foot = x + 37 + s * 37;
      brace(B, foot, d + 38, x + 37, d + 5, 4, 905 + foot, { r: w });
    }
  }
  for (let x = 2136; x < 2446; x += 1) { const n = vnoise(x / 9, 2, 905) > .6 ? 1 : 0; for (let j = 0; j < 5; j++) B.set(x, d + 3 + j, w[j < 1 ? 5 : j > 3 ? 1 : 3 + n]); }
  /* столбы с фонарями по краям, перила из верёвки — за спиной */
  for (const x of [2142, 2440]) { B.rect(x - 2, d - 54, 5, 58, (px) => w[px < x - 1 ? 2 : px < x + 1 ? 4 : 5]); B.rect(x - 3, d - 55, 7, 2, w[6]); const s = x < HUTX ? -1 : 1; B.path([x, d - 47, x + s * 11, d - 50], w[3], 3); B.path([x, d - 49, x + s * 11, d - 52], w[6]); }
  for (const [a, z] of [[2142, 2176], [2392, 2440]]) {
    const peg = a === 2142 ? z : a;
    stanchion(B, peg, d + 4, d - 33, 5, peg, { r: w });
    joist(B, peg - 3, peg + 4, d - 34, 3, peg, { r: w });
    for (let x = a; x <= z; x++) {
      const y = d - 27 + Math.sin((x - a) * Math.PI / (z - a)) * 7;
      B.set(x, y, hex('#8a7448')); B.set(x, y + 1, hex('#4a3c22'));
    }
    for (const x of [a, z]) for (let i = 0; i < 4; i++)
      B.rect(x - 3, d - 28 + i, 7, 1, i % 2 ? hex('#674c2f') : hex('#ac8759'));
  }
  /* вешала: рыба и пучки трав; сеть с поплавками */
  { const x0 = 2352, x1 = 2422, t = d - 52; for (const x of [x0, x1]) { B.path([x - 7, d + 1, x + 1, t], w[2], 4); B.path([x + 7, d + 1, x - 1, t], w[4], 4); B.path([x + 8, d + 1, x, t], w[6]); } B.rect(x0 - 8, t - 1, x1 - x0 + 16, 4, (x, y) => w[y < t ? 6 : y > t + 1 ? 1 : 4]); B.rect(x0 - 5, t + 21, x1 - x0 + 10, 3, (x, y) => w[y < t + 22 ? 5 : 3]);
    const fish = (x, y, k, L) => { const f = [ramp('#26302f #4b5d5c #7f958f #b9cabb #e4ecd8'), ramp('#2f2416 #5e4826 #98783f #cdb072 #efdfab')][k]; B.rect(x, y, 1, 4, hex('#8a7448')); for (const s of [-1, 1]) B.path([x, y + 6, x + s * 3, y + 2], f[2], 2); for (let j = 0; j < L; j++) { const u = j / L, hw = 1.2 + Math.sin(Math.min(1, u * 1.25) * Math.PI * .8) * 2.6; for (let e = Math.ceil(-hw); e <= hw; e++) B.set(x + e, y + 6 + j, f[clamp((e < -hw * .3 ? 1 : e < hw * .45 ? 2 : 4) - (u > .78 && e < 1 ? 1 : 0) + ((j + e) % 3 === 0 && u < .74 ? 1 : 0), 0, 4)]); } B.set(x + 1, y + 6 + Math.round(L * .84), INK); B.rect(x - 2, y + 6 + Math.round(L * .7), 4, 1, f[0]); }; for (let i = 0; i < 6; i++) fish(x0 + 6 + i * 11, t + 2, i % 3 === 1 ? 1 : 0, 13 + (i * 5) % 4);
    const herb = (x, y, c, n) => { B.rect(x, y, 1, 3, hex('#8a7448')); for (let i = 0; i < 16; i++) { const a = (hash2(i, n, 7) - .5) * 1.1, l = 6 + hash2(i, n, 8) * 8; B.line(x, y + 3, x + Math.sin(a) * l * .7, y + 3 + Math.cos(a) * l, c[hash2(i, n, 9) * c.length | 0]); } B.rect(x - 1, y + 3, 3, 2, HUE.red[4]); }; for (const [x, c, n] of [[x0 + 8, ramp('#46501d #69702b #8d9040'), 1], [x0 + 24, ramp('#5a4a6a #7d6a92 #a898b8'), 2], [x0 + 42, ramp('#6a5a24 #a08a3a #d0b85a'), 3], [x0 + 60, ramp('#3a5a34 #5f8a4a #8fb468'), 4]]) herb(x, t + 24, c, n); }
  /* стол травницы: ступка, склянки, череп */
  { const x = 2222, y = d - 17; B.rect(x - 18, y, 37, 3, (px, py) => w[py === y ? 7 : 4]); B.rect(x - 18, y + 3, 37, 1, w[1]); for (const q of [-14, 13]) { B.rect(x + q, y + 4, 3, 14, w[3]); B.rect(x + q + 2, y + 4, 1, 14, w[5]); } B.rect(x - 14, y + 10, 30, 2, w[2]); for (const [q, c, h] of [[-13, '#5f8a4a', 7], [-8, '#8a4a6a', 5], [-3, '#c98a3a', 8]]) { B.rect(x + q, y - h, 4, h, hex(c)); B.rect(x + q, y - h, 1, h, mix(hex(c), CREAM, .5)); B.rect(x + q + 1, y - h - 2, 2, 2, hex('#b9a878')); } B.poly([x + 4, y - 7, x + 13, y - 7, x + 11, y, x + 6, y], HUE.rock[4]); B.rect(x + 4, y - 7, 9, 1, HUE.rock[6]); B.path([x + 9, y - 6, x + 14, y - 13], w[6], 2); }
  barrelDown(B, 2162, d - 9, 25, 16, 906);
}
/* сама изба: сруб в шесть венцов, мох клочьями, окошко со светом, крыша набекрень. Начало — середина пола */
const HUTW = 168, HUTB = 148, hutArt = () => made('helgahut', () => {
  const b = new Buf(HUTW, HUTB + 14), x = 84, f = HUTB - 4, r = HUE.wood, M = MIRE.moss, S = HUE.soil, hw = 44, R = rng(921);
  /* нижняя рама: два бревна, из них растут ноги */ b.rect(x - hw - 10, f - 1, hw * 2 + 20, 8, (px, py) => r[clamp([6, 5, 4, 4, 3, 3, 2, 1][py - f + 1] + (vnoise(px / 14, 1, 922) > .62 ? 1 : 0), 0, 7)]); for (const q of [-30, 30]) { b.ellipse(x + q, f + 5, 6, 5, r[1]); b.ellipse(x + q, f + 4.6, 5, 4, RING[2]); b.ellipse(x + q + .4, f + 4.2, 2.6, 2, RING[4]); }
  for (let i = 0; i < 7; i++) { const y = f - 8 - i * 7, e = hw + (i & 1 ? 1 : 0); b.rect(x - e, y, e * 2, 7, (px, py) => { const v = py - y, n = vnoise(px / 13, i * 3, 923) > .66 ? 1 : 0; return r[clamp([5, 5, 4, 4, 3, 2, 0][v] + n - (px < x - 22 ? 1 : 0) + (px > x + 30 ? 1 : 0), 0, 7)]; }); }
  /* мох в пазах */ for (let i = 0; i < 7; i++) for (let px = x - hw; px < x + hw; px++) if (vnoise(px / 5, i * 4, 924) > .56) { b.set(px, f - 2 - i * 7, M[3]); if (hash2(px, i, 925) > .7) b.set(px, f - 1 - i * 7, M[2]); }
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const y = f - 5 - i * 7, X = x + s * (hw - 1); b.ellipse(X + .5, y + .5, 4.4, 4, r[1]); b.ellipse(X + .5, y + .2, 3.6, 3.2, RING[s > 0 ? 3 : 2]); b.ellipse(X + .9, y, 1.7, 1.5, RING[s > 0 ? 4 : 3]); b.set(X, y, RING[1]); }
  /* фронтон */ const eave = f - 52, peak = f - 112, sk = 7; for (let px = x - hw - 1; px < x + hw + 1; px++) { const u = (px + .5 - x - sk * .6) / (hw + 8), t = Math.round(lerp(peak + 10, eave, Math.abs(u))); for (let y = t; y < eave + 1; y++) { const q = (px + 300) % 8; b.set(px, y, r[q === 0 ? 1 : clamp((hash2((px + 300) >> 3, 2, 926) > .55 ? 4 : 3) - (px < x - 12 ? 1 : 0) - (y < t + 7 ? 2 : 0), 0, 7)]); } }
  // Смещённый конёк и лосиные рога над парой резных крыльев.
  // Под длинным правым свесом подкос нагружает торец сруба.
  const crest=x+sk;
  joist(b,x-48,x+49,eave-4,8,926,{r});
  for(const s of [-1,1]){
    const a=crest+18*s;
    stanchion(b,a,eave-3,eave-28,6,926+s,{r});
    brace(b,a,eave-4,a+s*14,eave-14,4,927+s,{r});
    for(let i=0;i<3;i++){
      const u=crest+s*(4+4*i);
      b.rect(u-1,eave-12+i,3,7-i,r[1]);b.rect(u,eave-12+i,1,6-i,M[4]);
    }
    const p=x+s*43;
    if(s>0)shoreKnee(b,p,eave+3,s,16,r,928+s);
  }
  stanchion(b,crest,eave-12,peak+7,7,929,{r,k:-1});
  /* дерновая крыша: правый скат длиннее, верхушка сбита набок */
  for (const s of [-1, 1]) { const n = hw + (s > 0 ? 20 : 14); for (let i = 0; i <= n; i++) { const u = i / (hw + 6), px = x + sk + s * i - (s > 0 ? 2 : 0), y = lerp(peak, eave, u) + Math.sin(u * 3) * 3 + (vnoise(px / 11, 3, 927) - .5) * 3, th = 11 + vnoise(px / 9, 2, 928) * 4, red = vnoise(px / 12, 5, 929) > .66; for (let j = 0; j < th; j++) b.set(px, y + j, j < 2 ? (red ? MIRE.red : M)[red ? 4 : s > 0 ? 6 : 5] : j < 6 ? (red ? MIRE.red : M)[clamp((s > 0 ? 4 : 3) + (vnoise(px / 5, j, 930) > .6 ? 1 : 0) - (red ? 1 : 0), 0, 5)] : j < th - 3 ? S[2 + (vnoise(px / 3, j / 2, 931) > .6 ? 1 : 0)] : r[j < th - 1 ? 4 : 1]); const g0 = hash2(px, 5, 932); if (g0 > .5) { const l = 2 + hash2(px, 6, 932) * 6 | 0; for (let j = 0; j < l; j++) b.set(px + (j > l * .6 ? s : 0), y - 1 - j, M[j > l * .5 ? 7 : 5]); } if (hash2(px, 7, 932) > .66) for (let j = 0, l = 3 + hash2(px, 8, 932) * 9; j < l; j++) b.set(px, y + th + j, M[j < l * .5 ? 3 : 2]); } }
  for(const s of [-1,1]){
    const a=crest-(s>0?2:0),n=hw+(s>0?20:14);
    for(let i=0;i<=n;i++){
      const u=i/(hw+6),X=a+s*i;
      const v=rn(lerp(peak,eave,u)+Math.sin(u*3)*3+(vnoise(X/11,3,927)-.5)*3);
      b.rect(X,v+7,1,7,(_,j)=>r[[6,4,3,3,2,1,0][j-v-7]]);
      if(i%18===1)raftPin(b,X,v+10);
    }
  }
  shoreCrest(b,crest,peak-10,HUTWOOD);
  /* труба из камней */ b.rect(x + 27, peak + 11, 12, 26, wash(HUE.rock, 3, 5, 4, 933)); b.rect(x + 25, peak + 8, 16, 4, HUE.rock[4]); b.rect(x + 25, peak + 8, 16, 1, HUE.rock[6]); b.rect(x + 38, peak + 12, 1, 24, HUE.rock[5]); for (let i = 0; i < 4; i++) b.rect(x + 27 + (i & 1) * 5, peak + 15 + i * 6, 6, 1, HUE.rock[1]);
  /* Правый край кладки доходит до ската под ним. */
  for (let i=36;i<=38;i++) for (let y=peak+37;y<peak+45&&!b.get(x+i,y);y++) b.set(x+i,y,HUE.rock[i===38?5:3]);
  raftDoor(b,x-17,f,37,HUTWOOD);
  joist(b,x+3,x+33,f-15,4,934,{r});
  /* круглое окошко: крестовина и тёплый свет, ставни */ { const wx = x + 17, wy = f - 27; for (const s of [-1, 1]) { b.rect(wx + s * 15 - 4, wy - 9, 8, 19, (px, py) => r[clamp(3 + (s > 0 ? 1 : 0) - ((px - wx) % 4 === 0 ? 2 : 0), 0, 7)]); b.rect(wx + s * 15 - 4, wy - 9, 8, 1, r[6]); b.ellipse(wx + s * 15, wy, 1.6, 2, hex('#2a1d12')); } b.ellipse(wx, wy, 11, 11, r[2]); b.ellipse(wx, wy, 10, 10, r[5]); b.ellipse(wx + .4, wy + .6, 8.4, 8.4, r[1]); b.ellipse(wx + .5, wy + .8, 7.6, 7.6, (px, py) => py < wy ? hex('#ffd98a') : hex('#e39a42')); b.rect(wx - 8, wy, 17, 2, r[2]); b.rect(wx, wy - 8, 2, 17, r[2]); }
  /* травы под карнизом, лосиный рог, подкова */ for (const [q, c] of [[-38, '#7d6a92'], [2, '#8d9040'], [35, '#a08a3a'], [41, '#5f8a4a']]) { const y = eave + 1; b.rect(x + q, y, 1, 3, hex('#8a7448')); for (let i = 0; i < 9; i++) { const a = (hash2(i, q + 60, 7) - .5) * 1.2, l = 5 + hash2(i, q + 60, 8) * 6; b.line(x + q, y + 3, x + q + Math.sin(a) * l * .7, y + 3 + Math.cos(a) * l, mix(hex(c), INK, hash2(i, 3, 9) * .4)); } }
  { const hx = x + 5, hy = eave - 20, c = IVORY; b.ellipse(hx, hy + 3, 3.4, 5, c[3]); b.set(hx - 1, hy + 2, INK); b.set(hx + 1, hy + 2, INK); for (const s of [-1, 1]) { b.path([hx + s * 2, hy - 1, hx + s * 9, hy - 4, hx + s * 13, hy - 12], c[2], 2); b.path([hx + s * 8, hy - 4, hx + s * 15, hy - 6], c[3]); b.path([hx + s * 11, hy - 8, hx + s * 7, hy - 14], c[3]); } }
  calm(b); b.outline(rgb(9, 10, 8, 150)); return b.canvas();
});
/* нога: бедро, голень, три пальца с когтями. Кора шелушится кольцами, как на птичьей лапе */
const legBuf = new Buf(202, 136), legCv = document.createElement('canvas');
/* Верхняя ось сидит в пазу венца. У задней и передней опоры разные
   плоскости сгиба, лапа остаётся на своём валуне при любой качке дома. */
const HUTMETAL = ramp('#1a1814 #302620 #523727 #815738 #ae8050 #d9b677 #f9d99a');
const HUTWOOD = ramp('#150f0d #291d16 #422b1b #624026 #885a33 #ac7c46 #d0a063 #e6bb76');
function hutLeg(b, hip, foot, side, lift) {
  const dark = side > 0 ? .25 : 0, shadow = hex('#181e1c');
  const shade = r => r.map(c => mix(c, shadow, dark)), wood = shade(HUTWOOD), iron = shade(HUTMETAL), green = shade(MIRE.moss);
  const [hx,axis] = hip, hy=axis-5, [fx,fy] = foot, ankle = [fx - side * (4 + 6*lift),fy - 10 + 3*lift];
  const [ax,ay] = ankle, dx = ax-hx, dy = ay-axis, dist = Math.max(.01,Math.hypot(dx,dy));
  const thigh = 32, shin = 33, along = (thigh*thigh - shin*shin + dist*dist)/(2*dist);
  const bend = Math.sqrt(Math.max(0, thigh*thigh - along*along));
  const knee = [hx + (dx*along+side*dy*bend)/dist,axis+(dy*along-side*dx*bend)/dist];
  function pin(x,y,r,metal) {
    b.ellipse(x,y,r+1,r+1,wood[0]).ellipse(x,y,r,r,metal[2]);
    b.ellipse(x,y-.8,r-.45,r-1,metal[4]).ellipse(x-.6,y,r-1.6,r-1.6,metal[1]);
    if(r>4) b.ellipse(x,y,r-2.7,r-2.7,metal[3]);
    b.ellipse(x,y,1.9,1.9,iron[0]).rect(x-1,y-1,2,2,iron[4]).set(x,y-1,iron[6]);
  }
  function taper(a,z,r0,r1,seed,metal=false) {
    const [x0,y0]=a, [x1,y1]=z, dx=x1-x0, dy=y1-y0, L=Math.max(1,Math.hypot(dx,dy));
    const s=!metal&&dy<0?-1:1, nx=dy/L*s, ny=-dx/L*s;
    for(let i=0;i<=Math.ceil(L*2);i++) {
      const t=i*.5/L, r=lerp(r0,r1,t)+.45*Math.sin(t*2.7);
      for(let j=-r-1;j<=r+1;j+=.45){
        const v=j/r, X=x0+t*dx+nx*j, Y=y0+t*dy+ny*j;
        const ring=(i*.5-Math.abs(v)*1.3+seed)%5.2, grain=vnoise(j/1.6,i*.04,seed);
        let k=Math.round(4.8-3.1*Math.abs(v-.34))+(grain>.6?1:grain<.37?-1:0);
        if(ring<.8) k-=2;
        if(ring>.8&&ring<1.6&&v>.1) k++;
        const band=metal&&((t>.19&&t<.29)||(t>.76&&t<.87));
        b.set(Math.round(X),Math.round(Y),Math.abs(v)>1?wood[0]:band?iron[clamp(Math.round(5-4*Math.abs(v-.3)),1,6)]:wood[clamp(k,1,7)]);
      }
    }
  }
  const toe = (dx,h,width) => {
    const tip=[fx+dx,fy+2+h+lift*(dx*side>0?5:1)], pad=[fx+dx*.53,fy-3+h+lift];
    taper(foot,pad,width,width*.83,12);taper(pad,tip,width*.82,1.45,8);
    const [x,y]=tip, sign=Math.sign(dx);
    b.path([x-sign,y-1,x+sign*2,y,x+sign*3,y+3,x+sign*2,y+5],wood[0],3);
    b.path([x-sign,y-1,x+sign*2,y,x+sign*3,y+3],iron[4],2);
    b.line(x,y-1,x+sign*2,y,iron[6]);
  };
  toe(-side*13,1,2.4); toe(side*17,0,2.8); toe(side*6,3,3);
  taper(ankle,foot,4.4,4,7); taper(knee,ankle,6,3.8,side+5,true);
  pin(ax,ay,4.3,wood); taper(hip,knee,8.5,5.7,side+11,true);
  const [kx,ky]=knee;
  pin(kx,ky,6.8,iron);
  for(let i=0;i<5;i++){
    const x=kx+side*(4+i*.7),y=ky-5+i*.9,n=3+Math.round(hash2(i,side,9)*6);
    b.line(x,y,x+side*1.6,y+n,green[1],2);
    b.line(x,y,x+side,y+n*.66,green[4]);
  }
  /* Косынка, хомут и штырь видны снизу даже при глубоком приседе. */
  b.poly([hx-15,hy-3,hx+15,hy-3,hx+8,hy+8,hx-7,hy+8],iron[0]);
  b.poly([hx-13,hy-2,hx+13,hy-2,hx+6,hy+7,hx-6,hy+7],iron[3]);
  b.rect(hx-14,hy,28,2,iron[5]);pin(hx,axis,6.4,iron);
}

function hutLift(q) {
  return q.itch ? smooth(q.itch/.6)*(1-smooth((q.itch-1.86)/.64))*(1-smooth(q.sat||0)) : 0;
}
function hutToes(q, lift) {
  return [30-20*lift, -20+lift*(Math.sin(q.t*15)*3-32)];
}
function updHut(dt) {
  const q = HUT, near = Math.abs(P.x - HUTX) < 210 && level(-DECK, 60);
  q.t += dt;
  q.dx = Math.sin(q.t * .42) * 3.4 + Math.sin(q.t * .19 + 2) * 2;
  q.hop = Math.max(0, (q.hop || 0) - dt * 1.9);
  q.sitT = Math.max(0, (q.sitT || 0) - dt);
  q.sat = (q.sat || 0) + clamp((q.sitT > 0 ? 1 : 0) - (q.sat || 0), -dt * 1.5, dt * 2.2);
  q.dy = Math.sin(q.t * 1.15) * 1.1 - Math.abs(Math.sin(q.t * .42)) * 1.6 + Math.sin(q.hop * Math.PI) * 9 - smooth(q.sat) * 25;
  // Приседая, изба опускает поднятую лапу и опирается на оба валуна.
  q.wait -= dt;
  if (q.wait <= 0 && !q.itch && !q.sat) {
    q.itch = .001; q.wait = 17 + Math.random() * 14;
    if (near) snd('creak', HUTX, 1);
  }
  if (!q.itch) return;
  q.itch += dt;
  if (near && q.itch > .7 && q.itch < 2 && !q.sat && Math.random() < dt * 9) {
    const [x,y] = hutToes(q,hutLift(q));
    snd('tapWood', HUTX + x, .5);
    part(HUTX + x + rnd(-5, 5), y + 4 + rnd(-6, 6), rnd(-20, 20), rnd(-10, 10), rnd(.5, .9), pick(MIRE.moss), { g: 160, leaf: true });
  }
  if (q.itch >= 2.5 || q.sat === 1) {
    q.itch = 0;
    if (near) { snd('thump', HUTX + 30, .5); shake(.8); FX.dust(HUTX + 30, 5, 12, 12, -18); }
  }
}
function drawHut(X, Y, w, dt) {
  if (X(HUTX - 116) > w || X(HUTX + 116) < 0) return;
  const q = HUT, b = legBuf.clear(), cx = 101, y0 = 130;
  const u = hutLift(q), [tx,ty] = hutToes(q,u);
  const hx = Math.round(cx + q.dx - 3*u), floor = Math.round(y0 - HUTF - q.dy);
  /* Зацеп у каждого камня свой. Вторая лапа тянется к мху под брёвнами. */
  hutLeg(b,[hx+30,floor+10],[cx+tx,y0+ty],1,u);
  hutLeg(b,[hx-30,floor+10],[cx-34,y0-20],-1,0);
  b.outline(EDGE);
  b.canvas(legCv); g.drawImage(legCv,X(HUTX-cx),Y(-y0));
  const home=HUTX-cx+hx, base=floor-y0;
  g.drawImage(hutArt(),X(home-84),Y(base-HUTB+4));
  b.clear();
  for (const side of [-1,1]) {
    const x = hx + side*30, m=HUTMETAL;
    b.rect(x-5,floor-3,11,11,m[0]).rect(x-4,floor-2,9,10,m[2]);
    for (const sign of [-1,1]) {
      b.rect(x+sign*3,floor-2,1,9,m[4]);
      b.rect(x+sign*2-1,floor,2,2,m[1]).set(x+sign*2,floor,m[6]);
    }
    b.rect(x-5,floor+4,11,2,m[4]);b.rect(x-4,floor+4,8,1,m[5]);
  }
  b.canvas(legCv); g.drawImage(legCv,X(HUTX-cx),Y(-y0));
  /* Окно и устье трубы в той же сетке, что сруб и его хомуты. */
  addLight(home+17, base-27, 58, '#ffb45a', .8 + Math.sin(G.t * 7) * .05, .22);
  if (typeof smokeAt === 'function') smokeAt(X, Y, home+33, base-104, 13, 96, .34);
}

/* ---------- ворота омута ---------- */
/* две утонувшие ели склонились друг к другу и срослись ветвями: ворота в омут */
function bogGate() {
  const { ox, oy, w, h } = PASS, far = new Buf(w, h), near = new Buf(w, h), r = MIRE.bark, x0 = PASS.x0 - ox, x1 = PASS.x1 - ox, yf = passY(0, 0) - oy, yn = passY(1, 0) - oy;
  const trunk = (b, P2, w0, w1, seed, k) => { const L = bend(P2, false, .5), n = L.length / 2; for (let i = 0; i < n; i++) { const u = i / (n - 1), W2 = lerp(w0, w1, Math.pow(u, .8)) * (1 + .5 * Math.exp(-u * 14)), x = L[i * 2], y = L[i * 2 + 1], j = Math.min(n - 1, i + 1), i0 = Math.max(0, i - 1), dx = L[j * 2] - L[i0 * 2], dy = L[j * 2 + 1] - L[i0 * 2 + 1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d; for (let e = -W2; e <= W2; e += .5) { const v = e / W2 * (nx < 0 ? -1 : 1), g0 = vnoise(e / 2.6, i / 26, seed), m = vnoise(e / 5, i / 18, seed + 3), up = ny * e < 0 ? 1 : 0; b.set(x + nx * e, y + ny * e, m > .66 && u < .5 ? MIRE.moss[clamp((v > 0 ? 4 : 2) + (g0 > .6 ? 1 : 0), 0, 7)] : r[clamp((v < -.6 ? 1 : v < .1 ? 3 : v < .72 ? 4 : 6) + k + (g0 > .68 ? 1 : g0 < .3 ? -2 : 0) + (u > .5 ? up : 0), 0, 7)]); } } };
  const twig = (b, x, y, a, L, th, cv, s) => gnarl(b, x, y, a, L, th, cv, s, r);
  twig(far, x0 - 6, yf - 78, -2.3, 34, 6, .7, 411); trunk(far, [[x0 - 11, yf + 2], [x0 - 12, yf - 42], [x0 - 5, yf - 84], [x0 + 14, yf - 118], [x0 + 38, yf - 134]], 11, 4, 412, -1); rootOf(far, x0 - 18, yf + 1, -1, 17, 13, 413, r, .6); rootOf(far, x0 - 4, yf + 1, 1, 12, 9, 414, r, .6);
  twig(near, x1 + 14, yn - 92, -.7, 30, 7, -.8, 415); trunk(near, [[x1 + 15, yn + 3], [x1 + 18, yn - 44], [x1 + 12, yn - 92], [x1 - 8, yn - 132], [x1 - 34, yn - 150], [x1 - 58, yn - 146]], 15, 4.4, 416, 0); rootOf(near, x1 + 26, yn + 2, 1, 14, 17, 417, r, .6); rootOf(near, x1 + 5, yn + 2, -1, 11, 11, 418, r, .6);
  for (const [x, y, a, L, th, cv, s] of [[x1 - 16, yn - 139, -1.9, 26, 5, .9, 419], [x1 - 36, yn - 150, -2.4, 24, 4.4, -.8, 420], [x0 + 26, yf - 128, -.9, 24, 4.4, 1, 421], [x0 + 8, yf - 108, -1.5, 22, 4, -.7, 422]]) twig(near, x, y, a, L, th, cv, s);
  /* бороды лишайника на сросшихся ветвях */ const li = ramp('#3a4232 #56614a #7b8768'); for (let i = 0; i < 13; i++) { const x = Math.round(x0 - 4 + i * 6.4); let y = 0; while (y < 90 && !near.get(x, y)) y++; while (y < 90 && near.get(x, y)) y++; if (y > 88) continue; const l = 5 + hash2(i, 2, 423) * 17; for (let e = 0; e < 3; e++) for (let j = 0; j < l * (1 - Math.abs(e - 1) * .3); j++) near.set(x + e, y + j - 1, li[j < 2 ? 2 : j < l * .6 ? 1 : 0]); }
  calm(far); calm(near); far.outline(rgb(8, 9, 7, 150)); near.outline(rgb(8, 9, 7, 170)); return [far.canvas(), near.canvas()];
}

/* камыш у самого объектива: тёмный, не в фокусе */
function foreReeds() {
  if (foreArt.reed) return; const r = ramp('#050605 #090b08 #0e110c #151910 #1d2217 #272d1e'), t = ramp('#060403 #0d0806 #170f0a #22160d');
  /* у объектива стебли толстые и тёмные: сплошной силуэт, без прозрачных клякс */
  foreArt.reed = [1, 2].map(k => {
    const b = new Buf(190, 250), R = rng(1000 + k);
    for (const [cx, n, hh, lean, dim] of k > 1 ? [[126, 10, 98, -.13, 1], [78, 15, 132, .11, 0]] : [[62, 10, 102, .15, 1], [104, 15, 138, -.08, 0]]) for (let i = 0; i < n; i++) {
      const u = (i + .5) / n * 2 - 1, x0 = cx + u * 19 + R.range(-3, 3), tail = !dim && i % 3 === 1, H = hh * (tail ? R.range(.72, 1) : R.range(.42, .86)) * (1 - .22 * u * u), x1 = x0 + (lean + u * .24) * H, bend = R.range(6, 20) * (u + lean * 3 < 0 ? -1 : 1), c = r[dim ? 2 : R.int(0, 1)], e = r[dim ? 3 : R.int(2, 4)];
      let px = x0, py = 250; const top = tail ? 1.5 : .6, foot = tail ? 2 : 2.8;
      for (let j = 1; j <= 12; j++) { const q = j / 12, x = x0 + (x1 - x0) * q + bend * q * q * (tail ? .25 : 1), y = 250 - H * q, r0 = lerp(foot, top, (j - 1) / 12), r1 = lerp(foot, top, q); b.capsule(px, py, r0, x, y, r1, c); b.line(px + r0 * .6, py, x + r1 * .6, y, e); px = x; py = y; }
      if (tail) { b.capsule(px, py + 4, 3.6, px + lean * 20, py - 15, 3.1, t[1]); b.line(px + 2, py + 3, px + 2 + lean * 20, py - 15, t[3]); b.line(px + lean * 20, py - 18, px + lean * 28, py - 29, r[2]); }
    }
    return soften(calm(b).canvas(), 1.3);
  });
}
