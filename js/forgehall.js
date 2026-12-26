'use strict';
/* Рудник, глубина: двор перед кузней и кузня Брокка. */

/* ---------- вещи кузни ---------- */
/* большая наковальня на дубовой колоде: рог слева, лицо сверху блестит. s — масштаб */
function greatAnvil(b, x, base, s = 1) {
  const m = HUE.iron, w = TIMB, P = (p, c) => b.poly(p.map((v, i) => i & 1 ? base + v * s : x + v * s), c), L = (p, c, t = 1) => b.path(p.map((v, i) => i & 1 ? base + v * s : x + v * s), c, t), R = (a, d, ww, hh, c) => b.rect(x + a * s, base + d * s, Math.round(ww * s), Math.max(1, Math.round(hh * s)), c);
  R(-23, -16, 46, 16, (px, py) => w[clamp((px < x - 16 * s ? 2 : px > x + 15 * s ? 5 : 4) + (vnoise(px / 3, py / 14, 71) > .66 ? 1 : 0) - (vnoise(px / 3, py / 14, 71) < .28 ? 1 : 0), 0, 7)]); R(-24, -13, 48, 4, m[2]); R(-24, -13, 48, 1, m[4]); R(-23, -1, 46, 1, w[0]);
  P([-19, -16, 19, -16, 12, -23, 9, -30, -9, -30, -12, -23], m[0]); P([-17, -17, 17, -17, 11, -23, 8, -30, -8, -30, -11, -23], (px) => m[px < x - 5 * s ? 1 : px > x + 5 * s ? 3 : 2]);
  P([-48, -41, -30, -36, -24, -30, 26, -30, 30, -36, 30, -44, -26, -44], m[0]); P([-46, -41, -29, -37, -23, -31, 25, -31, 28, -36, 28, -42, -26, -42], (px, py) => m[clamp((py < base - 39 * s ? 3 : 2) + (px > x + 18 * s ? 1 : px < x - 28 * s ? -1 : 0), 0, 5)]); P([-46, -41, -26, -43, 29, -43, 29, -40, -26, -40], m[4]); L([-44, -41, -26, -43, 28, -43], m[5]); R(18, -41, 4, 2, m[0]); L([-26, -43, -24, -31], m[1]);
}
/* козлы с заготовками: клинки без рукоятей, секирные головы, один уже светится */
function bladeRack(b, x, base, seed) {
  const m = HUE.iron, w = 66, R = rng(seed); castSoft(b, x - w / 2, base - 60, base - 2, 8, .3); for (const s of [-1, 1]) { beam(b, x + s * 30, base, x + s * 30, base - 62, 6, seed + s, { k: s > 0 ? 5 : 3 }); b.rect(x + s * 30 - 5, base - 3, 10, 3, TIMB[2]); } for (const h of [54, 16]) { beam(b, x - 34, base - h, x + 34, base - h, 6, seed + h, { k: 4 }); }
  for (let i = 0; i < 6; i++) { const X = x - 24 + i * 9.4 | 0, L = 40 + (R() * 14 | 0), y0 = base - 9, big = i === 2 || i === 5; if (big) { b.rect(X, y0 - 44, 3, 44, TIMB[3]); b.rect(X + 2, y0 - 44, 1, 44, TIMB[6]); b.poly([X - 7, y0 - 46, X + 2, y0 - 50, X + 9, y0 - 42, X + 6, y0 - 32, X + 1, y0 - 37, X - 3, y0 - 34], m[2]); b.path([X + 2, y0 - 50, X + 9, y0 - 42, X + 6, y0 - 32], m[5]); continue; } const hot = i === 3, C = hot ? FORGE_HOT : null; b.poly([X - 3, y0 - L + 7, X, y0 - L, X + 3, y0 - L + 7, X + 3, y0, X - 3, y0], hot ? (px, py) => C[clamp((py - y0 + L) / L * 4 | 0, 0, 3)] : m[2]); b.rect(X, y0 - L + 4, 3, L - 4, hot ? C[2] : m[4]); b.rect(X, y0 - L + 2, 1, L - 2, hot ? C[3] : m[5]); }
}
/* знамя мастеров: тёмно-красное сукно, молот, обтрёпанный край */
function forgeFlag(b, x, y, w, h, seed) { const c = ramp('#1c0c0a #3a1612 #5c2219 #7e3022 #a04a30 #c47a4a'); beam(b, x - w / 2 - 6, y, x + w / 2 + 6, y, 5, seed, { k: 4 }); for (let i = 0; i < w; i++) { const u = i / w, L = h - Math.abs(u - .5) * 18 + vnoise(i / 2.3, 1, seed) * 7, f = Math.sin(u * 13 + seed) * .8 + Math.sin(u * 5) * .6; for (let j = 0; j < L; j++) b.set(x - w / 2 + i, y + 3 + j, c[clamp((2.4 + f + (j < 4 ? -1 : 0) - (L - j < 3 ? 1 : 0)) | 0, 0, 4)]); if (i % 7 < 3) b.rect(x - w / 2 + i, y - 2, 1, 6, c[4]); } hammerSign(b, x, y + h * .42, 2, [c[1], c[1], c[4], hex('#d49a54'), hex('#ecc47c')]); b.rect(x - w / 2, y + h * .78 - 6, w, 2, hex('#b8803c')); b.rect(x - w / 2, y + h * .78 - 3, w, 1, hex('#8a5a28')); }
/* каменная картина: Брокк у мехов, на веке у него муха */
function flyPanel(b, x, y, w, h) {
  const r = HUE.carve, X = x - w / 2, Y = y - h; b.rect(X - 4, Y - 4, w + 8, h + 8, r[1]); b.rect(X - 4, Y - 4, w + 8, 1, r[0]); b.rect(X - 4, Y + h + 3, w + 8, 1, r[6]); b.rect(X + w + 3, Y - 4, 1, h + 8, r[5]); b.rect(X, Y, w, h, wash(r, 2, 19, 11, 77)); const F = (p, k) => { b.poly(p.map((v, i) => i & 1 ? Y + v + 1 : X + v + 1), r[0]); b.poly(p.map((v, i) => i & 1 ? Y + v : X + v), r[k]); }, L = (p, k, t = 1) => { b.path(p.map((v, i) => i & 1 ? Y + v + 1 : X + v + 1), r[0], t); b.path(p.map((v, i) => i & 1 ? Y + v : X + v), r[k], t); };
  F([w * .1, h, w * .1, h * .52, w * .2, h * .4, w * .36, h * .4, w * .44, h * .54, w * .42, h], 5); F([w * .17, h * .4, w * .16, h * .16, w * .24, h * .08, w * .36, h * .1, w * .4, h * .2, w * .4, h * .34, w * .46, h * .6, w * .3, h * .66, w * .2, h * .5], 6); b.rect(X + w * .3, Y + h * .21, 4, 4, r[0]); b.rect(X + w * .31, Y + h * .23, 2, 2, r[7]); L([w * .16, h * .16, w * .4, h * .18], 7, 2); L([w * .4, h * .52, w * .6, h * .44], 6, 4); /* рука на рычаге мехов */
  F([w * .56, h, w * .6, h * .4, w * .96, h * .56, w * .96, h * .84], 4); for (let i = 0; i < 4; i++) L([w * (.63 + i * .08), h * (.46 + i * .04), w * (.62 + i * .085), h * (.96 - i * .03)], 2); L([w * .56, h * .42, w * .98, h * .5], 7, 3);
  /* муха: крупнее, чем бывает, чтобы всякий понял, кто виноват */
  const fx = w * .5, fy = h * .17; F([fx - 3, fy, fx + 4, fy - 3, fx + 9, fy, fx + 4, fy + 4], 7); L([fx + 2, fy - 2, fx - 1, fy - 9, fx + 4, fy - 7, fx + 4, fy - 2], 6); L([fx + 4, fy - 2, fx + 11, fy - 8, fx + 10, fy - 2], 6); b.rect(X + fx - 2, Y + fy - 1, 2, 2, r[0]);
}

/* ---------- двор перед кузней ---------- */
const LOCKX = 3000; /* каменный привратник держит замок от медной двери в проёме */
MINEPAINT.fore = (b, r) => {
  const U = WORLD_UP, f = U - M3, x0 = r.x0 - 16, x1 = r.x1 + 16, st = HUE.carve; facedWall(b, x0, x1, f, f - 164, 1401, { lo: 2, h: 28 }); zigBelt(b, x0, x1, f - 152, 18, 1402, { lo: 3 });
  stepArch(b, 2926, f - 10, 70, 116, 1403, { low: 11, t: 12, kw: 14 }); for (const [x, s] of [[2926 - 26, 1], [2926 + 26, 2]]) b.path([x, f - 118, x, f - 108], HUE.iron[3], 2);
  flyPanel(b, 3089, f - 74, 46, 44); beardPost(b, LOCKX, f - 4, 40, 148, 1405); { const y = f - 40; b.ellipse(LOCKX, y, 6, 6, MINE.copper[0]); b.ellipse(LOCKX, y, 5, 5, MINE.copper[4]); b.ellipse(LOCKX, y, 3.6, 3.6, MINE.copper[2]); b.rect(LOCKX - 1, y - 2, 3, 3, st[0]); b.rect(LOCKX, y, 1, 4, st[0]); }
  floorTop(b, x0, x1, M3, 1406, 9); corners(b, r, { top: 30, side: 22 });
  hangLamp(b, 2888, f - 112, 10); hangLamp(b, 2966, f - 112, 10); pail(b, 2884, f - 6, { ore: 1 }); oreHeap(b, 3066, f - 6, 26, 10, 1407);
};

/* ---------- кузня ---------- */
const HEARTHX = 3428, HEARTHW = 156, HEARTHH = 98, EXITX = 3672, GRATES = [3262, 3428, 3594];
MINEPAINT.forge = (b, r) => {
  const U = WORLD_UP, f = U - M3, x0 = r.x0 - 16, x1 = r.x1 + 16, st = HUE.carve, hi = x => U - r.hi(clamp(x, r.x0, r.x1 - 1)), cx = HEARTHX, c = MINE.copper; facedWall(b, x0, x1, f, U - 448, 1421, { lo: 2, h: 34 });
  /* рёбра купола сходятся к замку, между ними медные пояса */
  for (const [h, k] of [[134, 15], [212, 13]]) zigBelt(b, x0, x1, f - h, k, 1422 + h, { lo: 3, p: 20 }); for (const s of [-1, 1]) for (const [q, w] of [[236, 11], [150, 10], [74, 9]]) { for (let t = 0; t < 1; t += .004) { const x = cx + s * q * Math.cos(t * Math.PI / 2), y = f - 212 - (f - 212 - hi(cx) + 6) * Math.sin(t * Math.PI / 2); for (let i = -w / 2; i < w / 2; i++) b.set(x + i, y, st[clamp(i < -w / 2 + 1 ? 1 : i > w / 2 - 2 ? 6 : 3 + (i > 0 ? 1 : 0), 0, 7)]); } }
  /* проёмы: за ними литейный город */
  for (const [x, w, h] of [[3224, 56, 112], [3614, 50, 112]]) stepArch(b, x, f - 12, w, h, 1430 + x, { low: 12, t: 12, kw: 13 });
  /* горн: каменный зев, над ним колпак в медных обручах и клеймо мастера */
  { const top = f - 128, H1 = f - 216; for (let y = hi(cx) - 8; y < top; y++) { const q = y < H1 ? 42 : lerp(42, 100, Math.pow((y - H1) / (top - H1), .8)); for (let x = Math.round(cx - q); x < cx + q; x++) { const u = (x - cx) / q, g1 = facet(x, y, 38, 26, 1441); b.set(x, y, st[clamp((u < -.86 ? 1 : u < -.4 ? 2 : u < .3 ? 3 : u < .8 ? 4 : 5) + (g1.id > .74 ? 1 : 0) - (g1.e < .04 ? 1 : 0), 0, 7)]); } b.set(cx - q - 1, y, st[0]); b.set(cx + q, y, st[0]); } for (const [y, q] of [[H1 - 34, 42], [H1, 43], [top - 34, 80]]) { b.rect(cx - q - 4, y, q * 2 + 8, 8, (px, py) => c[clamp((px < cx - q * .6 ? 1 : px > cx + q * .5 ? 3 : 2) + (py < y + 1 ? 2 : py > y + 6 ? -1 : 0), 0, 5)]); for (let i = -q; i <= q; i += 13) b.rect(cx + i - 1, y + 3, 3, 3, c[5]); } }
  hammerSign(b, cx - 2, f - 184, 4, [c[0], c[0], c[1], c[3], c[4]]); stepArch(b, cx, f - 12, HEARTHW, HEARTHH, 1442, { t: 18, cut: 40, kw: 20, low: 0, fill: (px, py) => { const row = (py + 400) / 9 | 0, bx = (px + (row & 1) * 9) % 18, e = Math.abs(px + .5 - cx) / (HEARTHW / 2), v = (f - 12 - py) / HEARTHH, k = bx === 0 || (py + 400) % 9 === 0 ? 0 : 1 + (hash2((px + (row & 1) * 9) / 18 | 0, row, 7) > .6 ? 1 : 0); return mix(st[k], hex('#c4541c'), clamp(.62 - v * .55 - e * .2, 0, .6)); } });
  /* под: каменный приступок с медной кромкой, решётка с углями */
  b.rect(cx - 104, f - 24, 208, 16, (px, py) => st[clamp((py < f - 22 ? 6 : px < cx - 80 ? 2 : px > cx + 80 ? 5 : 4) - ((px + 7) % 38 === 0 ? 2 : 0), 0, 7)]); b.rect(cx - 104, f - 24, 208, 2, c[3]); b.rect(cx - 104, f - 24, 208, 1, c[5]); b.rect(cx - 104, f - 8, 208, 2, st[0]); for (let i = -66; i < 67; i += 6) { const h = 5 + hash2(i, 1, 9) * 6; b.ellipse(cx + i, f - 27, 5, h * .6, hex(hash2(i, 2, 9) > .5 ? '#3a1510' : '#2a0f0c')); }
  for (const s of [-1, 1]) beardPost(b, cx + s * 127, f - 4, 62, 206, 1443 + s); facedPost(b, 3166, f - 8, 24, 126, 1446, { belts: [.42] });
  /* цепи с молотами, клещами и заготовками */
  for (const [x, h, k] of [[3352, 270, 0], [3384, 238, 1], [3474, 246, 2], [3506, 276, 0]]) { const y0 = hi(x) + 2, y1 = f - h + 110; linkUp(b, x, y0, y1); const y = y1; if (k === 0) { b.rect(x - 1, y, 3, 30, TIMB[4]); b.rect(x + 1, y, 1, 30, TIMB[6]); b.rect(x - 9, y + 26, 19, 11, HUE.iron[2]); b.rect(x - 9, y + 26, 19, 2, HUE.iron[4]); b.rect(x + 7, y + 27, 3, 9, HUE.iron[3]); } else if (k === 1) { b.path([x - 5, y + 32, x - 1, y + 13, x + 4, y], HUE.iron[3], 2); b.path([x + 5, y + 32, x + 1, y + 13, x - 4, y], HUE.iron[4], 2); b.rect(x - 2, y + 12, 5, 3, HUE.iron[5]); } else { b.poly([x - 4, y, x + 4, y, x + 3, y + 40, x, y + 47, x - 3, y + 40], HUE.iron[2]); b.rect(x + 1, y + 1, 2, 40, HUE.iron[5]); } }
  /* по сторонам горна: наковальня и чан для закалки; у стены козлы с клинками */
  greatAnvil(b, 3336, f - 8, .92); { const x = 3522; for (let y = f - 34; y < f - 8; y++) { const q = 24 - (f - 8 - y) * .1; for (let px = Math.round(x - q); px < x + q; px++) b.set(px, y, TIMB[clamp(((px - x + 40) % 8 === 0 ? 1 : px < x - 14 ? 3 : px > x + 13 ? 5 : 4) + (vnoise(px / 3, y / 9, 4) > .7 ? 1 : 0), 0, 7)]); } for (const y of [f - 30, f - 14]) { b.rect(x - 23, y, 46, 4, HUE.iron[2]); b.rect(x - 23, y, 46, 1, HUE.iron[4]); } b.ellipse(x, f - 34, 22, 4, TIMB[1]); b.ellipse(x, f - 34, 20, 3, hex('#1c2a30')); b.rect(x - 9, f - 35, 12, 1, hex('#5c7c84')); b.path([x + 7, f - 34, x + 15, f - 58], HUE.iron[3], 3); b.path([x + 8, f - 34, x + 16, f - 58], HUE.iron[5]); }
  bladeRack(b, 3188, f - 8, 1447);
  /* выход: каменная дверь под медной перемычкой */
  stepArch(b, EXITX, f - 8, 40, 72, 1448, { t: 10, kw: 11, fill: () => st[0] });
  floorTop(b, x0, x1, M3, 1449, 9); /* жёлоб с металлом бежит вдоль всей кузни, решётки над поддувалами */
  b.rect(3172, f - 6, 540, 3, st[0]); b.rect(3172, f - 3, 540, 1, st[6]); for (const x of GRATES) { b.rect(x - 19, f - 8, 38, 7, HUE.iron[1]); for (let i = -16; i < 18; i += 5) b.rect(x + i, f - 8, 2, 7, HUE.iron[4]); b.rect(x - 19, f - 8, 38, 1, HUE.iron[5]); b.rect(x - 19, f - 1, 38, 1, HUE.iron[0]); }
  soot(b, x0, x1, U - 450, f, (x, y) => Math.max(clamp((f - 176 - y) / 170, 0, .42), clamp(1 - Math.min(x - r.x0, r.x1 - x) / 60, 0, 1) * .4)); gleam(cx, M3 + 46, 210, MINE.hot, 1, .22, .07); gleam(3224, M3 + 60, 96, '#e8a060', .5, .1, .03); gleam(3614, M3 + 60, 96, '#e8a060', .5, .1, .03); for (const x of [3340, 3518]) gleam(x, M3 + 90, 110, MINE.lamp, .45, .1, .05); for (let x = 3196; x < 3712; x += 62) gleam(x, M3 + 6, 46, '#ff9a4a', .5, .1, .05);
};
