'use strict';
/* Рудник: роспись палат. Каждая рисуется целиком: стена, крепь, утварь, свет. */

/* утоптанный пол, уходящий к стене: щебень, пыль, дальний рельс */
function dirtFloor(b, x0, x1, hf, seed, o = {}) {
  const r = MINE.rock, dep = o.dep ?? 7; for (let x = x0; x < x1; x++) { const y = WORLD_UP - Math.round(hf(x)), u = vnoise(x / 23, 1, seed), d1 = dep - (u > .7 ? 1 : 0); for (let d = 0; d < d1; d++) { const n = vnoise(x / 9, d / 2.4, seed + 2); b.set(x, y - 1 - d, mix(r[clamp((d === 0 ? 6 : d < 3 ? 5 : 4) + (n > .7 ? 1 : n < .26 ? -1 : 0) - (d > d1 - 2 ? 1 : 0), 0, 7)], layerAt(x, y, foldAt(x), .8), .25)); } b.set(x, y - d1 - 1, r[0]); }
  const R = rng(seed + 5); for (let x = x0 + 4; x < x1 - 6; x += R.range(9, 34)) { const y = WORLD_UP - Math.round(hf(x)) - R.int(1, dep - 1), s = R.range(3, 7); b.poly([x, y, x + 1, y - s * .5, x + s * .5, y - s * .7, x + s - 1, y - s * .4, x + s, y], (px, py) => r[px > x + s * .5 || py < y - s * .5 ? 6 : 3]); b.rect(x, y, s, 1, r[1]); }
}
/* тень под кровлей и у торцов забоя */
const pitDusk = (b, r, o = {}) => soot(b, r.x0 - 16, r.x1 + 16, WORLD_UP - r.top - 10, WORLD_UP - r.bot, (x, y) => { const q = clamp(x, r.x0, r.x1 - 1), h = WORLD_UP - y, u = 1 - (r.hi(q) - h) / (o.top || 34), e = 1 - Math.min(x - r.x0, r.x1 - x) / (o.side || 30); return Math.max(u * (o.k || .6), e * (o.e ?? .4)); });

/* ---------- штольня ---------- */
/* устье: два толстых столба и резная перекладина с клеймом мастера */
function pitPortal(b, x, f) { beam(b, x - 8, f - 74, x - 9, f, 13, 11, { k: 5 }); beam(b, x + 9, f - 72, x + 9, f, 9, 12, { k: 3 }); beam(b, x - 22, f - 80, x + 26, f - 80, 14, 13, { k: 5 }); logEnd(b, x + 24, f - 80, 6); cramp(b, x - 16, f - 71, 16, 6); hammerSign(b, x - 6, f - 79, 1); }
MINEPAINT.adit = (b, r) => {
  const U = WORLD_UP, f = U - M0, hi = x => U - r.hi(clamp(x, r.x0, r.x1 - 1)); minedWall(b, r, 21);
  /* солнечный колодец: светлый камень, мох и корни по краям */
  for (let y = U - 1066; y < f - 62; y++) for (let x = SHAFTX[0] - 4; x < SHAFTX[1] + 4; x++) { const g1 = facet(x, y, 26, 19, 23), u = (x - SHAFTX[0]) / 52, d = (y - (U - 1050)) / 200, fade = (y - f + 96) / 34, v = 3.2 + g1.id * 1.4 - g1.u * 1.1 - g1.v * 1.3 - (g1.e < .06 ? 1.4 : 0) + (u > .6 ? .8 : u < .2 ? -1 : 0) - d * 1.4; if (fade > 0 && vnoise(x / 5, y / 5, 25) < fade) continue; b.set(x, y, mix(MINE.rock[clamp(v | 0, 0, 7)], hex('#8c9a72'), .2)); if (vnoise(x / 6, y / 11, 24) > .6 + d * .4) b.set(x, y, HUE.moss[clamp((g1.v < 0 ? 3 : 1) + (u > .6 ? 1 : 0) - (d * 2 | 0), 0, 4)]); }
  oreVein(b, [[70, f - 60], [130, f - 44], [190, f - 58], [252, f - 38]], 6, 31, { dim: .3 }); oreVein(b, [[420, f - 26], [470, f - 46], [548, f - 34]], 5, 33, { dim: .3 });
  pitDusk(b, r, { top: 26, side: 1 });
  /* крепь: два ровных хода по обе стороны от провала в кровле, стыки прогона — над стойками */
  const CR = U - 841, lidA = cribwork(b, { x0: 76, x1: 322, y: CR, base: f, seed: 5, k: 4, posts: [[104, 3], [196, 4], [288, 5]], joints: [196] }), lidB = cribwork(b, { x0: 396, x1: 588, y: CR, base: f, seed: 6, k: 4, posts: [[430, 6], [540, 7]], joints: [540] }); pitPortal(b, 47, f); gleam(44, M0 + 50, 128, '#b9cdb2', .85, .1, 0);
  dirtFloor(b, 30, 592, () => M0, 41); railbed(b, 62, 590, () => M0, 9); hangLamp(b, 150, lidA(150) + 1, 12); hangLamp(b, 242, lidA(242) + 1, 16); hangLamp(b, 485, lidB(485) + 1, 13);
  /* утварь у стены */
  oreHeap(b, 158, f - 4, 48, 17, 51, { poor: 1 }); pickAxe(b, 184, f - 5, 14); spade(b, 138, f - 4, -12); pail(b, 214, f - 4, { ore: 1 }); pickAxe(b, 456, f - 5, -13); pail(b, 470, f - 4);
  /* сад на солнечном пятне: свет падает — и под землёй растёт папоротник */
  for (let x = 312; x < 408; x++) { const u = 1 - Math.abs(x - 360) / 48, t = u * 5 + vnoise(x / 6, 1, 61) * 3 - 1; for (let j = 0; j < t; j++) b.set(x, f - 5 - j, HUE.moss[clamp(j > t - 2 ? 4 : 2 + (vnoise(x / 4, j, 62) > .6 ? 1 : 0), 0, 4)]); if (hash2(x, 3, 63) > .5) b.set(x, f - 5 - Math.round(t), HUE.grass[6]); }
  fernArt(b, 326, f - 5, 19, 64); fernArt(b, 392, f - 4, 23, 65); fernArt(b, 372, f - 6, 14, 66); for (const [x, h] of [[340, 11], [352, 8], [384, 13], [402, 7]]) { b.path([x, f - 6, x, f - 6 - h], HUE.grass[5]); b.rect(x - 1, f - 8 - h, 3, 3, hex('#e8e2c4')); b.set(x, f - 7 - h, hex('#e0a83c')); }
  for (const [x, l, s] of [[336, 40, 71], [344, 26, 72], [378, 52, 73], [384, 30, 74]]) rootsUp(b, x, f - 292 + (s & 3) * 14, l + 60, s);
};

/* ---------- Великий раскоп ---------- */
const WHEELX = 1120, WHEELH = 400, WHEELR = 112, SPOUTX = 1372, SPOUTH = 652, FLUME = [1382, 604, 1168, 530], UPX = 800, DOWNX = 856, POOL = [956, 1236], POOLH = 38;
const flumeH = x => lerp(FLUME[1], FLUME[3], (FLUME[0] - x) / (FLUME[0] - FLUME[2]));
const delveL = y => { const h = WORLD_UP - y; return 792 + (fbm(y / 66, 1, 971, 3) - .5) * 96 + (vnoise(y / 11, 2, 971) - .5) * 9 + Math.max(0, 130 - h) * .55 + Math.pow(smooth((h - 850) / 130), 2) * 210; };
const delveR = y => { const h = WORLD_UP - y; return 1316 + (fbm(y / 71, 3, 972, 3) - .5) * 92 + (vnoise(y / 11, 4, 972) - .5) * 9 - Math.max(0, 170 - h) * .7 - Math.pow(smooth((h - 850) / 130), 2) * 200; };
/* башня череды: клеть из двух пар стоек, раскосы змейкой от схватки к схватке, до верхней звезды */
function hoistTower(b, x, y0, y1, seed) {
  const w = 7, L0 = x - 12 - 3, R0 = x + 12 - 3, xa = L0 + w, xb = R0, n = Math.round((y0 - y1) / 43), H = (y0 - y1) / n; for (const q of [L0 + 10, R0 + 10]) upright(b, q, y1 - 4, y0 - 4, 4, seed + q, 2);
  for (let i = 0; i < n; i++) brace21(b, xa, xb, Math.round(y0 - i * H) - (i ? 0 : 3), i & 1 ? -1 : 1, seed + i, 3, 4); for (const q of [L0, R0]) upright(b, q + 3.5, y1, y0, w, seed + q, 4);
  for (let i = 0; i <= n; i++) { const y = Math.round(y0 - i * H); if (i) crossbar(b, L0 - 3, R0 + w + 3, y, 5, seed + i * 3, i % 3 ? 4 : 5); if (i % 3 === 0 && i && i < n) for (const q of [L0, R0]) cramp(b, q - 1, y - 9, w + 2, 6); }
}
/* устой цвергов: тёсаный камень с прорезью, медный пояс, сверху подпятник */
function stonePier(b, x, base, top, w, seed, o = {}) {
  const r = HUE.carve, L = Math.round(x - w / 2), R0 = L + w; facedWall(b, L, R0, base, top, seed, { lo: o.lo ?? 3, h: 22 }); for (let y = top; y < base; y++) { for (let i = 0; i < 5; i++) { b.set(L + i, y, mix(b.get(L + i, y), MINE.deep, .5 - i * .08)); b.set(R0 - 1 - i, y, mix(b.get(R0 - 1 - i, y), r[7], i < 1 ? .5 : .16)); } }
  for (let y = top + 70; y < base - 60; y += 96) stepArch(b, x, y + 56, w * .34, 50, seed + y, { t: 6, key: 0, fill: () => 0 }); for (let y = top + 18; y < base - 40; y += 96) zigBelt(b, L - 4, R0 + 4, Math.round(y), 13, seed + y, { p: 14, lo: 3 }); b.rect(L - 7, top - 10, w + 14, 12, (px, py) => r[clamp((px < L + 6 ? 3 : px > R0 - 8 ? 6 : 5) - (py > top - 1 ? 2 : 0), 0, 7)]); b.rect(L - 7, top - 10, w + 14, 1, r[7]); b.rect(L - 7, top + 2, w + 14, 1, r[0]); b.rect(L - 6, base - 12, w + 12, 12, (px, py) => r[px < L + 4 ? 2 : py < base - 10 ? 6 : 4]);
}
MINEPAINT.delve = (b, r) => {
  const U = WORLD_UP, yM = [U - M0, U - M1, U - M2, U - M3, U - M4], ceil = U - 1000, st = HUE.carve, clipL = m => (x, y) => x < delveL(y) - m, clipR = m => (x, y) => x > delveR(y) + m;
  pitSide(b, 574, delveL, ceil, U - 8, 1, 511); pitSide(b, 1505, delveR, ceil, U - 8, -1, 521);
  oreVein(b, [[590, yM[0] + 126], [650, yM[0] + 142], [716, yM[0] + 124], [770, yM[0] + 150]], 8, 531, { dim: .25 }); oreVein(b, [[600, yM[1] + 118], [660, yM[1] + 128], [730, yM[1] + 104]], 6, 532, { r: MINE.gem, dim: .3 }); oreVein(b, [[1350, yM[2] - 100], [1410, yM[2] - 122], [1480, yM[2] - 104]], 7, 533, { dim: .25 }); oreVein(b, [[600, yM[4] - 170], [670, yM[4] - 146], [760, yM[4] - 178]], 9, 534, { dim: .25 });
  /* кладка у ворот штольни и у откатки: стена, медный пояс, столпы-бородачи держат канаты моста */
  facedWall(b, 574, 752, yM[0], yM[0] - 84, 541, { lo: 2 }); zigBelt(b, 574, 758, yM[0] - 98, 15, 542, { lo: 3 }); stepArch(b, 674, yM[0] - 6, 50, 72, 543, { fill: (x, y) => MINE.rock[0], low: 0 });
  facedWall(b, 1346, 1505, yM[0], yM[0] - 98, 544, { lo: 2 }); zigBelt(b, 1340, 1505, yM[0] - 112, 15, 545, { lo: 3 });
  /* в нише — полки с касками и фонарями ушедшей смены */
  for (const [y, n] of [[-52, 3], [-34, 3], [-16, 3]]) { b.rect(654, yM[0] + y, 40, 3, TIMB[4]); b.rect(654, yM[0] + y, 40, 1, TIMB[6]); b.rect(654, yM[0] + y + 3, 40, 2, MINE.rock[0]); for (let i = 0; i < n; i++) { const x = 660 + i * 13, k = hash2(i, y, 9); if (k > .62) { b.ellipse(x, yM[0] + y - 3, 5, 4, HUE.iron[3]); b.rect(x - 6, yM[0] + y - 2, 12, 2, HUE.iron[2]); b.rect(x, yM[0] + y - 6, 3, 1, HUE.iron[5]); b.rect(x - 1, yM[0] + y - 10, 2, 4, hex('#d8cba0')); } else if (k > .3) { b.rect(x - 3, yM[0] + y - 9, 7, 9, MINE.copper[2]); b.rect(x + 2, yM[0] + y - 8, 1, 7, MINE.copper[4]); b.rect(x - 1, yM[0] + y - 7, 2, 5, MINE.rock[0]); b.rect(x - 4, yM[0] + y - 10, 9, 2, MINE.copper[3]); } } }
  /* второй ярус: крепь у рудной жилы */
  cribwork(b, { x0: 578, x1: 768, y: yM[1] - 100, base: yM[1], seed: 25, k: 4, posts: [[604, 21], [672, 22], [740, 23]], joints: [672] });
  /* третий: стена казармы, окно-бойница светится */
  facedWall(b, 574, 762, yM[2], yM[2] - 92, 551, { lo: 2, clip: clipL(3) }); zigBelt(b, 574, 756, yM[2] - 104, 13, 552, { lo: 3 }); for (const x of [648, 730]) { stepArch(b, x, yM[2] - 28, 18, 34, 553 + x, { t: 6, key: 0, fill: (px, py) => mix(hex('#e08a34'), hex('#5a2a10'), clamp(Math.abs(px + .5 - x) / 9 * .7 + (yM[2] - 34 - py) / 40, 0, 1)) }); b.rect(x - 1, yM[2] - 60, 2, 32, HUE.iron[1]); gleam(x, M2 + 44, 46, MINE.lamp, .6, .2, .05); }
  /* башня череды, устой колеса, ноги помоста */
  hoistTower(b, 828, U - 34, U - 706, 561); for (const h of [M1 - 24, M2 - 24, MS - 23]) { crossbar(b, 744, 814, U - h, 6, h, 3); cramp(b, 806, U - h - 1, 9, 8); }
  for (const x of [900, 984, 1258, 1346]) bent(b, x, yM[2] + 8, U - (x > 940 && x < 1240 ? 20 : 44), x, { sp: 13 }); stonePier(b, WHEELX, U - 16, U - WHEELH + 12, 50, 571);
  for (const x of [1262, 1340]) { const lid = X => U - flumeH(X) + 13, y = rowAt(lid(x)); upright(b, x + 6, y, yM[2] - 7, 5, x, 2); upright(b, x, y, yM[2] - 4, 8, x + 1, 4); strut45(b, x - 5, -1, y + 30, lid, x + 2, 4); strut45(b, x + 4, 1, y + 16, lid, x + 3, 4); cramp(b, x - 5, y + 3, 10, 6); } flumeArt(b, FLUME[0], U - FLUME[1], FLUME[2], U - FLUME[3], 581);
  spoutFace(b, SPOUTX, U - SPOUTH, 1, { eye: 0 }); b.rect(SPOUTX - 21, U - FLUME[1] - 9, 44, 18, (x, y) => st[y < U - FLUME[1] - 7 ? 6 : x < SPOUTX - 12 ? 2 : x > SPOUTX + 14 ? 5 : 3]); b.rect(SPOUTX - 21, U - FLUME[1] + 9, 44, 1, st[0]);
  /* дальний берег пруда и дно */
  for (let x = 700; x < 1504; x++) { const h = 46 + fbm(x / 30, 1, 591, 3) * 26 + Math.pow(Math.abs(x - 1100) / 380, 3) * 40; for (let y = Math.round(U - h); y < U - 8; y++) { const q = facet(x, y, 21, 14, 592), d = y - U + h, v = 2.2 + q.id * 1.5 - q.u * .8 - q.v * 1.4 - (q.e < .08 ? 1.3 : 0) + (d < 2 ? 1.4 : 0) - (y > U - 44 ? .8 : 0); b.set(x, y, mix(mix(MINE.rock[clamp(v | 0, 0, 6)], layerAt(x, y, foldAt(x), .4), .25), MINE.deep, .12)); } }
  for (const [x, w, h] of [[742, 84, 34], [884, 46, 20], [1300, 60, 26]]) oreHeap(b, x, U - 44, w, h, x, { poor: 1 });
  /* полы ярусов */
  dirtFloor(b, 574, 758, () => M0, 601); dirtFloor(b, 1332, 1505, () => M0, 602); railbed(b, 1342, 1505, x => RAILA.at(x), 603); dirtFloor(b, 574, 772, () => M1, 604); dirtFloor(b, 1372, 1505, () => M2, 606); { const y = yM[2]; floorTop(b, 574, 772, M2, 605, 7); } dirtFloor(b, 574, 958, x => LOWWAY.tread(x), 607, { dep: 9 }); dirtFloor(b, 1236, 1270, x => LOWWAY.tread(x), 608, { dep: 9 }); treadTop(b, LOWWAY, 1268, 1504, 7);
  handrail(b, 716, 758, yM[0] - 6, 611); handrail(b, 1334, 1368, yM[0] - 6, 612); handrail(b, 722, 772, yM[1] - 6, 613); handrail(b, 716, 772, yM[2] - 6, 614); handrail(b, 1374, 1420, yM[2] - 6, 615);
  beardPost(b, 738, yM[0] - 2, 36, 122, 621); beardPost(b, 1352, yM[0] - 2, 36, 122, 622);
  oreHeap(b, 604, yM[1] - 5, 34, 15, 631); pickAxe(b, 684, yM[1] - 5, 14); pail(b, 724, yM[1] - 5, { ore: 1 }); druse(b, 1476, yM[2] - 4, 5, 632, { L: [12, 26], a: -100 }); druse(b, 1392, yM[2] - 5, 4, 633, { L: [8, 17], a: -80, sp: 40 }); gleam(1470, M2 + 14, 60, MINE.teal, .7, .18, .02);
  spade(b, 676, yM[4] - 6, 9); pail(b, 692, yM[4] - 6); oreHeap(b, 642, yM[4] - 8, 56, 23, 633);
  hangLamp(b, 616, yM[0] - 66, 6, { arm: 1 }); hangLamp(b, 1452, yM[0] - 78, 8, { arm: -1 }); hangLamp(b, 706, yM[1] - 88, 20); hangLamp(b, 632, yM[1] - 88, 12); hangLamp(b, 690, yM[2] - 74, 10, { arm: 1 }); hangLamp(b, 1452, yM[2] - 70, 8, { arm: -1 }); hangLamp(b, 596, yM[4] - 76, 10, { arm: 1 }); hangLamp(b, 760, U - MS + 13, 34); hangLamp(b, 1340, yM[3] - 60, 10, { arm: -1 });
};
