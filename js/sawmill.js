'use strict';
/* Лесопилка под казармой. Цверги резали здесь крепь, пока главный пильщик не взялся ровнять всё подряд.
   Роспись — стена, брёвна и вещи, распиленные пополам. Свод, столбы, фонари, большая пила и рычаг живут сами и рисуются поверх. */

/* ---------- мера зала ---------- */
/* SMPOST — где стоят столбы, SMSLOT — прорезь в полу, SMLID — низ матицы над полом, SMLOG — где пила ждёт в бревне, SMLEV — рычаг */
const SMPOST = [216, 324, 432], SMSLOT = [128, 488], SMLID = 104, SMLOG = 182, SMLEV = 350, SMLAMP = [150, 243, 374];
const SMDUST = ramp('#2b1c0c #49320f #6b4b1c #8b662c #a98142 #c49d5c'), SMFRESH = ramp('#4b331a #7a5930 #a87f48 #cba668 #e5ca92'), SMBARK = ramp('#140d08 #24180f #372617 #4b3521 #61482f #7a5e40');

/* ---------- утварь ---------- */
/* куча опилок: пологая, со стружкой, свет справа */
function smHeap(b, x, base, w, h, seed) {
  const R = rng(seed); for (let i = -w / 2 | 0; i < w / 2; i++) { const u = i / (w / 2), t = h * Math.pow(Math.max(0, 1 - u * u), .85) * (.84 + vnoise((x + i) / 8, 1, seed) * .34); for (let j = 0; j < t; j++) { const n = vnoise((x + i) / 2.3, j / 1.7, seed + 1), v = 2.2 + u * 1.1 + j / h * 1.3 + (n > .68 ? 1 : n < .3 ? -1 : 0) + (j > t - 1.6 ? .9 : 0) - (j < 1 ? 1 : 0); b.set(x + i, base - 1 - j, SMDUST[clamp(v | 0, 0, 5)]); } }
  for (let i = 0; i < w / 9; i++) { const q = R.range(-.62, .62) * w, y = base - R.int(0, 2), c = SMFRESH[R.int(1, 3)]; b.path([x + q, y, x + q + 2, y - 2, x + q + 4, y - 1], c); }
}
/* торец бревна: кора, кольца, трещина от сердца */
function smEnd(b, x, y, R, seed) {
  const a = hash2(x, y, seed) * TAU; for (let j = -R - 1; j <= R + 1; j++) for (let i = -R - 1; i <= R + 1; i++) { const d = Math.hypot(i, j) + (vnoise(i / 3 + 9, j / 3 + 9, seed) - .5) * .9; if (d > R + .4) continue; const lit = (i - j) / R; let c;
    if (d > R - 1.8) c = SMBARK[clamp(rn(1.6 + lit * 1.7), 0, 5)]; else { const ring = (d * .62 + vnoise(i / 5, j / 5, seed + 1) * .7) % 1, crack = Math.abs(Math.sin(Math.atan2(j, i) - a)) * d < .7 && Math.cos(Math.atan2(j, i) - a) > 0 && d > 1; c = SMFRESH[clamp(rn(1.7 + lit * .55 - (ring < .34 ? .9 : 0) - (crack ? 1.6 : 0) - (d < 1.3 ? 1 : 0)), 0, 4)]; if (vnoise(i / 4, j / 4, seed + 5) > .64) c = mix(c, SMBARK[2], .35); }
    b.set(x + i, y + j, c); }
}
/* бревно вдоль зала. half — ближняя половина отпилена: виден ровный светлый срез */
function smTrunk(b, x0, x1, y, R, seed, o = {}) {
  for (let x = x0; x < x1; x++) { const wob = (vnoise(x / 17, 2, seed) - .5) * 1.8, a = rn(y - R + wob), z = rn(y + R + wob * .5); for (let q = a; q <= z; q++) { const v = (q - a) / (z - a), n = vnoise(x / 11, q / 1.6, seed), k = vnoise(x / 3.1, q / 4, seed + 3); let c;
      if (o.half && v > .16) { const e = v > .93; c = e ? SMBARK[1] : SMFRESH[clamp(rn(2.7 - v * 1.2 + (vnoise(x / 23, q / 1.3, seed + 6) > .6 ? .8 : 0) - (Math.abs(v - .56) < .05 ? .9 : 0) - (n < .24 ? .8 : 0)), 0, 4)]; }
      else { const e = vnoise(x / 19 + 5, q / 3.4, seed + 8), crack = Math.abs(e - .5) < .035 || (x + rn(e * 26)) % 23 < 1 && k > .4; c = SMBARK[clamp(rn((v < .05 ? 3 : v < .2 ? 4.9 : v < .36 ? 4 : v < .58 ? 2.9 : v < .8 ? 1.7 : .5) + (k > .7 ? .6 : k < .28 ? -.7 : 0) - (crack ? 2 : 0)), 0, 5)]; } b.set(x, q, c); } }
  for (const [u, s] of [[.23, 2], [.66, 3]]) { const X = rn(lerp(x0, x1, u)), q = rn(y - R * .25); if (o.half) continue; b.ellipse(X, q, s, s * .8, SMBARK[0]); b.ellipse(X + .4, q, s - 1, s * .8 - 1, SMFRESH[1]); }
  if (o.end !== 0) { b.ellipse(x1, y, 5, R + .6, SMBARK[1]); b.ellipse(x1 + .4, y, 4, R - .8, (px, py) => { const d = Math.hypot((px + .5 - x1 - .4) / 4, (py + .5 - y) / (R - .8)); return SMFRESH[clamp(rn(3 - (d * 4.4 % 1 < .36 ? 1 : 0) - (d < .18 ? 1 : 0) - (py > y + R * .4 ? .6 : 0)), 0, 4)]; }); if (o.kerf) b.rect(x1 + 1, y - R + 1, 1, R * 2 - 1, SMBARK[0]); }
}
/* вещь, распиленная сверху донизу: side −1 — левая половина, 1 — правая. Внутри темно, по краю свежий срез */
function smHalf(b, x, base, w, h, side, lean, draw, o = {}) {
  const W2 = w + 24, H = h + 14, q = new Buf(W2, H), c = W2 >> 1, B = H - 3, u = new Buf(W2, H); draw(q, c, B); for (let y = 0; y < H; y++) { let first = 1; for (let i = 0; i < W2; i++) { const X = side < 0 ? c - 1 - i : c + i; if (X < 0 || X >= W2) break; const p = q.get(X, y); if (!p) { if (i > 2) break; continue; } u.set(X, y, p); if (first) { first = 0; u.set(X, y, SMFRESH[o.iron ? 2 : 3]); u.set(X - side, y, y < B - h + 4 || y > B - 3 ? SMFRESH[1] : SMBARK[0]); u.set(X - side * 2, y, y < B - h + 4 || y > B - 3 ? SMFRESH[2] : SMBARK[0]); } } }
  b.blitRot(u, x, base, c + side * w * .25, B, lean * RAD);
}
/* пила на гвозде: рукоять кверху, полотно вниз, зубья влево */
function smHand(b, x, y, L, seed) {
  const { st, ru } = SAWP, w0 = 5 + L * .13; b.set(x, y - 2, HUE.iron[5]); b.set(x, y - 1, HUE.iron[2]); b.ellipse(x, y + 3, 3.6, 4, TIMB[2]); b.ellipse(x + .4, y + 2.6, 2.8, 3.2, TIMB[5]); b.ellipse(x, y + 3, 1.3, 1.8, MINE.deep);
  for (let j = 0; j < L; j++) { const u = j / L, w = lerp(w0, w0 * .42, u), Y = y + 7 + j, n = vnoise(x + j / 5, j / 7, seed), t = j % 3 === 0 ? 1 : 0; for (let i = -t; i < w; i++) { let c = st[clamp((i < 1 ? 4 : i > w - 1.6 ? 1 : 2) + (n > .7 ? 1 : 0), 0, 5)]; if (vnoise((x + i) / 3, j / 4, seed + 2) > .64) c = ru[1 + (n > .5 ? 1 : 0)]; b.set(x - rn(w0 / 2) + i, Y, c); } }
}
/* обведённое мелом место большой пилы: ни одна другая сюда не подходит */
function smGhost(b, x, y) { const c = hex('#a99c7c'), P = [x, y, x + 3, y + 1, x + 3, y + 25, x + 9, y + 29, x + 10, y + 52, x + 5, y + 57, x - 3, y + 54, x - 5, y + 30, x - 1, y + 25, x - 1, y + 2], n = P.length; for (let i = 0; i < n; i += 2) { const x0 = P[i], y0 = P[i + 1], x1 = P[(i + 2) % n], y1 = P[(i + 3) % n], L = Math.max(1, Math.hypot(x1 - x0, y1 - y0)); for (let s = 0; s < L; s++) { const X = lerp(x0, x1, s / L), Yq = lerp(y0, y1, s / L); if (vnoise(X / 2.2, Yq / 2.2, 5) > .34) { const was = b.get(rn(X), rn(Yq)); if (was) b.set(rn(X), rn(Yq), mix(was, c, .62)); } } } }

/* ---------- роспись ---------- */
MINEPAINT.saws = (b, r) => {
  const U = WORLD_UP, f = U - MS; minedWall(b, r, 721, { lo: 1.5, dim: .27 });
  /* горбыль вдоль стены: в каждом пролёте срезан по своей линейке */
  const line = [[66, 212, 60, 47], [212, 320, 52, 64], [320, 428, 66, 50], [428, 566, 46, 58]]; for (const [a, z, h0, h1] of line) { let i = 0; for (let x = a; x < z; i++) { const w = Math.min(z - x, 8 + (hash2(i, a, 723) * 7 | 0)), k = 2 + (hash2(i, a, 724) > .6 ? 1 : 0), gap = hash2(i, a, 725) > .86; if (!gap) for (let q = 0; q < w - 1; q++) { const X = x + q, t = rn(f - lerp(h0, h1, (X - a) / (z - a))); for (let y = t; y < f - 6; y++) { const n = vnoise(X * .8, y / 15, 726 + i), e = q < 1 ? -1 : q > w - 3 ? 1 : 0; let c = TIMB[clamp(k + e + (n > .7 ? 1 : n < .28 ? -1 : 0), 0, 6)]; if (y === t) c = SMFRESH[2]; else if (y === t + 1) c = SMFRESH[1]; b.set(X, y, c); } } b.rect(x + w - 1, rn(f - lerp(h0, h1, (x - a) / (z - a))) + 1, 1, 60, TIMB[0]); x += w; } const y = f - 22; b.rect(a, y, z - a, 4, (px, py) => TIMB[py === y ? 5 : py > y + 2 ? 1 : 3]); }
  pitDusk(b, r, { top: 30, side: 22, k: .55 });
  /* каменный цверг: держал свод тысячу лет, а бороду ему подровняли на прошлой неделе */
  smStatue(b, 269, f - 3);
  /* пилы по росту и меловой след той, которой нет */
  b.rect(368, f - 76, 52, 4, (px, py) => TIMB[py === f - 76 ? 6 : py > f - 74 ? 1 : 4]); [[374, 31], [385, 26], [394, 20], [402, 15]].forEach(([x, L], i) => smHand(b, x, f - 71, L, 730 + i)); smGhost(b, 412, f - 72);
  /* брёвна у дальней стены */
  for (const [x, l] of [[76, 0], [95, 0], [114, 0], [85, 1], [105, 1], [95, 2]]) smEnd(b, x, f - 13 - l * 16, 9, 740 + x + l);
  /* дверь сняли с одной петли и распилили: так она закрывается вдвое быстрее */
  smLeaf(b, 548, f - 4);
  smFloor(b, 44, 588, f);
  smHeap(b, 112, f - 3, 44, 9, 751); smHeap(b, 262, f - 4, 34, 7, 752); smHeap(b, 392, f - 4, 46, 11, 753); smHeap(b, 520, f - 4, 28, 6, 754);
  /* половины: бочка, вагонетка */
  smHalf(b, 291, f - 5, 26, 32, -1, -7, (q, x, y) => barrelArt(q, x, y, 26, 32, 755)); smHalf(b, 306, f - 4, 26, 32, 1, 9, (q, x, y) => barrelArt(q, x, y, 26, 32, 755));
  smHalf(b, 482, f - 4, 52, 40, 1, 0, (q, x, y) => cartTub(q, x, y), { iron: 1 });
  castSoft(b, 440, f - 34, f - 5, 8, .3); for (const [x, h, k] of [[446, 46, 4], [451, 52, 5], [456, 43, 3]]) beam(b, x, f - 5, x + 9, f - h, 4, x, { k }); 
  hangLamp(b, 536, f - 84, 8, { arm: -1 });
};
/* столп-бородач с бородой, срезанной по линейке. Срез светлый, спиленная коса лежит у ног */
function smStatue(b, x, base) {
  const w = 34, h = 101, q = new Buf(80, h + 10), X = 40, B = h + 4, cut = rn(B - h * .40), r = HUE.carve; beardPost(q, X, B, w, h, 727); 
  for (let y = cut; y < B - 10; y++) for (let i = -13; i <= 13; i++) { const u = i / 13, n = vnoise((X + i) / 5, y / 6, 728); q.set(X + i, y, y < cut + 2 ? r[y === cut ? 1 : 0] : r[clamp(rn(2.3 + u * .9 + Math.sin(u * 13) * .9 + (n > .7 ? .6 : n < .26 ? -.6 : 0) - (y < cut + 6 ? 1.2 : 0)), 0, 7)]); } for (let i = -9; i <= 9; i++) { q.set(X + i, cut - 1, r[6]); q.set(X + i, cut, r[7]); }
  /* над головой — каменная подушка до самого свода */ for (let y = base - h - 26; y < base - h + 2; y++) for (let i = -15; i <= 15; i++) { const n = vnoise((x + i) / 9, y / 7, 729); b.set(x + i, y, r[clamp((i < -12 ? 1 : i > 12 ? 5 : 3) + (n > .7 ? 1 : n < .3 ? -1 : 0) - ((base - h - y) % 13 === 0 ? 2 : 0), 0, 7)]); }
  b.blit(q, x - X, base - B); { const c = MINE.copper; for (let i = 0; i < 19; i++) { const y = base - 1 - rn(Math.sin(i / 18 * Math.PI) * 2), w1 = i < 3 ? 2 + i : i > 14 ? 3 : 5; for (let j = 0; j < w1; j++) b.set(x + 17 + i, y - j, i > 14 && i < 17 ? c[j === w1 - 1 ? 4 : 2] : r[clamp((j === w1 - 1 ? 6 : 3) - ((i + j * 2) % 5 < 2 ? 2 : 0), 0, 7)]); } b.rect(x + 16, base - 4, 1, 4, r[7]); }
}
/* створка, распиленная поперёк: верх повис на петле, низ стоит на своей */
function smLeaf(b, x, base) {
  const half = (h, seed) => { const q = new Buf(44, h + 8), w = 34; for (let i = 0; i < w; i++) for (let y = 0; y < h; y++) { const p = i / 8.5 | 0, e = i % 8.5 < 1, n = vnoise(i / 1.6, y / 16, seed + p); q.set(4 + i, 4 + y, TIMB[clamp(e ? 0 : 3 + (hash2(p, 1, seed) > .5 ? 1 : 0) + (n > .7 ? 1 : n < .28 ? -1 : 0), 0, 6)]); } return q; }, iron = (q, y) => { const m = HUE.iron; q.rect(3, y, 32, 4, (px, py) => m[py === y ? 4 : py === y + 3 ? 0 : 2]); for (const i of [7, 17, 27]) { q.set(i, y + 1, m[5]); } q.rect(35, y - 1, 4, 6, m[3]); q.rect(35, y - 1, 4, 1, m[5]); };
  const lo = half(29, 761), hi = half(27, 762); iron(lo, 17); iron(hi, 9); for (let i = 0; i < 34; i++) { lo.set(4 + i, 3, SMFRESH[3]); lo.set(4 + i, 4, SMFRESH[2]); hi.set(4 + i, 30, SMFRESH[3]); hi.set(4 + i, 29, SMFRESH[1]); }
  hi.ellipse(10, 21, 2.4, 2.4, HUE.iron[4]); hi.ellipse(10, 21, 1.2, 1.2, TIMB[2]); castSoft(b, x - 16, base - 62, base - 2, 8, .35); b.blitRot(lo, x + 17, base, 38, 33, -2 * RAD); b.blitRot(hi, x + 17, base - 50, 38, 12, -9 * RAD);
}
/* пол из длинных досок: два ряда вглубь, между ними железная прорезь для большой пилы */
function smFloor(b, x0, x1, f) {
  const [a, z] = SMSLOT, m = HUE.iron; for (const [d0, d1, seed] of [[4, 8, 771], [1, 4, 772]]) { let nx = x0, k = 5, i = 0; for (let x = x0; x < x1; x++) { if (x >= nx) { nx = x + 46 + (hash2(i, 3, seed) * 60 | 0); k = 4 + (hash2(i, 4, seed) > .5 ? 1 : 0); i++; } for (let d = d0; d < d1; d++) { const n = vnoise(x / 17, d * 1.3, seed + i), v = k + (d === d1 - 1 ? -2 : d === d0 ? 1 : 0) + (n > .72 ? 1 : n < .28 ? -1 : 0) - (seed === 771 ? 1 : 0); b.set(x, f - d, nx - x === 1 ? TIMB[1] : TIMB[clamp(v, 0, 7)]); } if (nx - x === 4) b.set(x, f - d0 - 1, m[5]); } }
  b.rect(x0, f - 8, x1 - x0, 1, TIMB[0]);
  /* опилки въелись в пол */
  for (let x = x0; x < x1; x++) for (let d = 1; d < 7; d++) { const n = vnoise(x / 31, 3, 773) * .7 + vnoise(x / 3, d / 1.4, 774) * .5; if (n > .74) b.set(x, f - d, mix(b.get(x, f - d), SMDUST[n > .86 ? 4 : 3], .7)); }
  b.rect(a - 3, f - 4, z - a + 6, 1, (px) => m[px % 24 === 6 ? 5 : 3]); b.rect(a - 3, f - 3, z - a + 6, 1, m[1]); b.rect(a, f - 2, z - a, 2, MINE.deep); for (const q of [a - 3, z]) b.rect(q, f - 4, 3, 4, m[4]);
}
/* передний край пола: торцы лаг под досками и ближняя губа прорези. Рисуется поверх породы, пила уходит за него */
{ const was = buriedMine; buriedMine = (f, M) => { was(f, M); smEdge(f); }; }
function smEdge(f) {
  const y = WORLD_UP - MS, m = HUE.iron, [a, z] = SMSLOT; let nx = 56, k = 5, i = 0; for (let x = 56; x < 591; x++) { if (x >= nx) { nx = x + 52 + (hash2(i, 5, 781) * 50 | 0); k = 4 + (hash2(i, 6, 781) > .5 ? 1 : 0); i++; } for (let d = 0; d < 5; d++) f.set(x, y + d, d === 4 ? TIMB[0] : TIMB[nx - x === 1 ? 0 : clamp(d === 0 ? k + 1 : k - 2 + (vnoise(x / 13, d, 782 + i) > .66 ? 1 : 0) - (d === 3 ? 1 : 0), 0, 7)]); }
  for (let x = 70; x < 580; x += 34) { f.rect(x, y + 5, 10, 7, (px, py) => TIMB[px === x || py === y + 11 ? 1 : px === x + 9 || py === y + 5 ? 0 : 2 + (vnoise(px / 2.2, py / 1.4, x) > .6 ? 1 : 0)]); f.path([x + 3, y + 7, x + 6, y + 9], TIMB[1]); }
  for (let x = a - 3; x < z + 3; x++) { f.set(x, y, m[x % 24 === 6 ? 5 : 4]); f.set(x, y + 1, m[2]); f.set(x, y + 2, m[1]); if (x % 24 === 6) f.set(x, y + 1, m[5]); }
}
/* со стороны провала: стена из горбыля, пол из досок, вывеска. Отсюда и слышно, как поёт пила */
addPaint('delve', (b, Y) => {
  const f = Y(MS); let i = 0; for (let x = 590; x < 762; i++) { const w = Math.min(762 - x, 9 + (hash2(i, 1, 791) * 7 | 0)), t = rn(f - 78 + (hash2(i, 2, 791) - .5) * 9), k = 2 + (hash2(i, 3, 791) > .55 ? 1 : 0); for (let q = 0; q < w - 1; q++) for (let y = t; y < f; y++) { const n = vnoise((x + q) * .8, y / 15, 792 + i); b.set(x + q, y, TIMB[clamp(k + (q < 1 ? -1 : q > w - 3 ? 1 : 0) + (n > .7 ? 1 : n < .28 ? -1 : 0) + (y === t ? 2 : 0), 0, 6)]); } b.rect(x + w - 1, t + 2, 1, f - t - 2, TIMB[0]); x += w; }
  soot(b, 584, 770, f - 100, f, (x, y) => clamp((f - 52 - y) / 60, 0, .5));
  cribwork(b, { x0: 580, x1: 768, y: f - 88, base: f, seed: 793, k: 4, posts: [[602, 794], [678, 795], [750, 796]], joints: [678] });
  let k = 5; for (let x = 574; x < 772; x++) for (let d = 1; d < 8; d++) { const row = d < 4 ? 0 : 1, id = Math.floor((x + row * 31) / 62), e = (x + row * 31) % 62 === 61, n = vnoise(x / 17, d * 1.3, 797 + id); k = 4 + (hash2(id, row, 798) > .5 ? 1 : 0); b.set(x, f - d, e ? TIMB[1] : TIMB[clamp(k + (d === 1 || d === 4 ? 1 : d === 7 || d === 3 ? -2 : 0) - row + (n > .72 ? 1 : n < .28 ? -1 : 0), 0, 7)]); } b.rect(574, f - 8, 198, 1, TIMB[0]);
  handrail(b, 734, 772, f - 6, 799); smHeap(b, 610, f - 4, 30, 6, 800); smSign(b, 654, f - 72); hangLamp(b, 698, f - 74, 10, { arm: 1 });
});
/* вывеска: полотно на двух цепях, вместо букв зубья */
function smSign(b, x, y) { linkUp(b, x - 15, y, y + 12); linkUp(b, x + 15, y, y + 12); const { st, ru } = SAWP; for (let i = -22; i <= 22; i++) { const h = i < -16 ? 5 + (i + 22) * .7 : 9; for (let j = 0; j < h + ((i + 40) % 5 < 3 ? 3 - (i + 40) % 5 : 0); j++) { const n = vnoise(i / 4, j / 3, 801); b.set(x + i, y + 13 + j, n > .64 ? ru[n > .74 ? 2 : 1] : st[clamp((j === 0 ? 5 : j < h - 1 ? 2 : 4) + (i > 12 ? 1 : 0), 0, 5)]); } } b.rect(x + 15, y + 15, 9, 6, TIMB[3]); b.rect(x + 15, y + 15, 9, 1, TIMB[6]); }

/* ---------- свод, столбы и фонари ---------- */
/* p: x — место; s — '' стоит, 'cut' спилен; h — на какой высоте спилен; k — глубина пропила 0…1, side — с какой стороны; d — просадка матицы над ним, dx — куда съехал верх */
const SMP = SMPOST.map((x, i) => ({ x, i, s: '', h: 26, k: 0, side: 1, d: 0, v: 0, to: 0, dx: 0, sh: 0 })), SMR = { key: '', cv: null, dust: 0 };
/* матица провисает плавно: между двумя осевшими столбами ровно, к стенам сходит на нет */
const smSag = x => { let s = 0; for (const p of SMP) { const L = x < p.x ? (p.i ? p.x - SMP[p.i - 1].x : p.x - 66) : (p.i < 2 ? SMP[p.i + 1].x - p.x : 566 - p.x), u = 1 - Math.abs(x - p.x) / L; if (u > 0 && p.d) s += p.d * u * u * (3 - 2 * u); } return s; };
/* весь свод одним рисунком; пока он стоит, рисунок берётся готовый */
const SMRX = 52, SMRW = 528, SMRH = 136;
function smRoof() {
  const key = SMP.map(p => p.s + rn(p.d * 2) + ',' + rn(p.dx) + ',' + p.h).join('|'); if (SMR.key === key) return SMR.cv; SMR.key = key;
  return SMR.cv = inTone(MINE.stone, () => {
    const b = new Buf(SMRW, SMRH), B = SMRH - 6, top = SMRH - 12 - SMLID, Yq = x => top + smSag(x + SMRX), lid = x => Yq(x) + 10;
    /* над осевшей матицей — чёрная щель */
    for (let x = 6; x < SMRW - 8; x++) { const z = Yq(x) - 8; for (let y = 0; y < z; y++) b.set(x, y, y > z - 5 ? MINE.deep : mix(MINE.deep, MINE.rock[1], .25)); }
    for (const p of SMP) smFrame(b, p, p.x - SMRX, B, lid); lagging(b, 8, SMRW - 10, Yq, 811, 3); soot(b, 6, SMRW - 6, top - 2, SMRH, (x, y) => { const d = y - lid(x); return d < 0 || d > 8 ? 0 : .42 * (1 - d / 9); });
    crossbar(b, 4, SMRW - 6, Yq, 10, 812, 4); for (const p of SMP) { const x = p.x - SMRX; for (let q = 0; q < 10; q++) { const X = x - 5 + q, y = rowAt(Yq(X)); b.set(X, y + q, TIMB[1]); b.set(X + 1, y + q, TIMB[5]); } for (const [i, j] of [[-6, 6], [6, 3]]) { const y = rowAt(Yq(x + i)); b.set(x + i, y + j, HUE.iron[5]); b.set(x + i, y + j + 1, HUE.iron[1]); } }
    return b.canvas();
  });
}
/* столб: камень, стойка, подбалка, два подкоса. Спиленный: пень стоит, верх осел вместе с матицей и съехал мимо пня */
function smFrame(b, p, x, B, lid) {
  const w = 11, k = 4, run = 14, L = rn(x - w / 2), half = w / 2 + run + 8, cut = p.s === 'cut', bt = 7, seed = 820 + p.i * 7, yc = cut ? rn(B - p.h) : B - 7, X = x + (cut ? rn(p.dx) : 0), Lx = rn(X - w / 2), under = q => lid(q) + bt, y0 = rowAt(lid(X) + bt), yz = cut ? Math.min(B - 9, yc + rn(p.d)) : yc;
  castSoft(b, L + 2, cut ? yc : y0, B - 3, w + 3); b.rect(L - 3, B - 8, w + 6, 7, (px, py) => MINE.stone[py === B - 8 ? 6 : px < x - 2 ? 3 : 4]); b.rect(L - 3, B - 1, w + 6, 1, MINE.stone[0]);
  if (cut) { upright(b, x, yc, B - 8, w, seed, k); smRing(b, x, yc, w); }
  soot(b, X - half, X + half, y0, y0 + 6, (px, py) => .42 * (1 - (py - y0) / 7)); if (cut) castSoft(b, Lx + 2, y0, yz, w + 2, .34); upright(b, X, y0, yz, w, seed, k); if (cut) { b.rect(Lx, yz - 2, w, 1, SMFRESH[2]); b.rect(Lx, yz - 1, w, 1, SMFRESH[1]); b.rect(Lx, yz, w, 1, TIMB[0]); }
  for (const s of [-1, 1]) strut45(b, s > 0 ? Lx + w : Lx - 1, s, y0 + run + 4, under, seed + s + 3, k); b.rect(Lx, y0, w, 2, TIMB[1]); crossbar(b, X - half, X + half, lid, bt, seed + 5, k, { cut: 4, under: 1 }); cramp(b, Lx - 1, y0 + 3, w + 2, 5); if (!cut || p.h < 30) cramp(b, Lx - 1, (cut ? yz : B) - (cut ? 14 : 38), w + 2, 4);
}
/* свежий срез пня: виден чуть сверху */
function smRing(b, x, y, w) { const h = w / 2; b.ellipse(x, y, h + .6, 2.6, SMBARK[1]); b.ellipse(x, y - .3, h, 2, SMFRESH[3]); b.ellipse(x, y - .2, h - 2, 1.1, SMFRESH[2]); b.set(rn(x), rn(y), SMFRESH[1]); }
/* пропил на живом столбе: тёмная щель со светлыми губами */
function smKerf(X, Y) { for (const p of SMP) if (p.k > .02 && p.s !== 'cut') { const w = 11, L = X(p.x) - 5, n = Math.max(1, rn(w * p.k)), y = Y(-MS) - p.h, x = p.side < 0 ? L : L + w - n; g.fillStyle = css(SMFRESH[3]); g.fillRect(x, y - 2, n, 1); g.fillStyle = css(SMFRESH[2]); g.fillRect(x, y + 1, n, 1); g.fillStyle = '#0c0805'; g.fillRect(x, y - 1, n, 2); } }
/* фонари висят на самой матице: она осела — и они ниже */
const SMLP = SMLAMP.map((x, i) => ({ x, i, s: '', y: 0, vy: 0, a: 0, va: 0, k: 1, len: [16, 13, 5][i], ph: i * 2.3 }));
const smLampAt = q => { const y = -MS - SMLID + smSag(q.x), a = q.a + Math.sin(G.t * 1.1 + q.ph) * .045; return [q.x - Math.sin(a) * (q.len + 12), y + Math.cos(a) * (q.len + 12), a, y]; };
function smLamps(X, Y, w) {
  for (const q of SMLP) { if (q.s) continue; const [lx, ly, a, y] = smLampAt(q), sx = X(q.x), sy = Y(y); if (sx < -120 || sx > w + 120) continue; g.save(); g.translate(sx + .5, sy); g.rotate(a); g.drawImage(pitChain(), 0, 0, 5, q.len, -2.5, 0, 5, q.len); g.drawImage(pitLamp(0), -8.5, q.len - 2); g.restore(); if (q.k > .02) addLight(lx, ly, 112, MINE.lamp, (.9 + Math.sin(G.t * 7 + q.ph) * .04) * q.k, .24 * q.k); }
}

/* ---------- большая пила ---------- */
/* x — где стоит, u — насколько поднята из пола, w — как быстро вертится (0…1), a — угол, k — раскалённость кромки */
const SMR0 = 22, SMB = { x: SMLOG, u: 1, w: 0, a: 0, hot: 0, s: '', t: 0, dir: 1, ink: 0 };
const smDiscBuf = new Buf(50, 50);
function smDisc(q) {
  const b = smDiscBuf, R = SMR0, c = 25, { st, br, ru } = SAWP, N = 20, W = q.w, B = C.blood; b.clear(); for (let y = 0; y < 50; y++) for (let x = 0; x < 50; x++) {
    const dx = x + .5 - c, dy = y + .5 - c, r = Math.hypot(dx, dy); if (r > R + .3) continue; const a = Math.atan2(dy, dx) / TAU, T = (((a - q.a) * N) % 1 + 1) % 1, edge = R - lerp(4 * T, 1.4 + Math.sin((a * 7 + q.a * 23) * TAU) * .7, clamp(W * 1.4 - .3, 0, 1)); if (r > edge) continue; let v;
    if (r < 2) { b.set(x, y, br[0]); continue; } if (r < 5.4) { b.set(x, y, br[r > 4.4 ? 1 : dx - dy > 1 ? 4 : dx - dy > -2 ? 3 : 2]); continue; } if (r < 6.6) { b.set(x, y, st[0]); continue; }
    const g0 = Math.cos((a - q.a * (W > .3 ? .31 : 1)) * TAU * 2), n = vnoise(((a - q.a) % 1 + 2) * 22, r / 3.4, 831); v = 2 + (g0 > .86 ? 2 : g0 > .6 ? 1 : 0) + (n > .7 ? 1 : n < .3 ? -1 : 0) - (dy > R * .3 ? 1 : 0); if (Math.abs(r - 13) < .6) v = 0; let k = st[clamp(v, 0, 5)]; if (r > 14.5 && r < 17.5 && n > .55) k = ru[n > .72 ? 2 : 1]; if (r > edge - 1.4) k = q.hot > .15 && r > edge - 1 + (1 - q.hot) ? HEATS[clamp(rn(1 + q.hot * 3), 0, HEATS.length - 1)] : st[T < .34 ? 5 : 4]; if (q.ink > .06 && r > 15.5 - q.ink * 2 && vnoise(((a - q.a) % 1 + 2) * 12, r / 4, 7) < q.ink * .42) k = B[clamp(rn(n * 2), 0, B.length - 1)]; b.set(x, y, k);
  }
  return b.canvas();
}
function smDrawDisc(SX, SY) { const q = SMB; if (q.u < .02) return; const c = smDisc(q), h = rn(24 * q.u), sh = q.w > .3 ? Math.sin(G.ft * 90) * .5 : 0; g.drawImage(c, 0, 0, 50, h + 2, SX(q.x - 25 + sh), SY(-MS) - h, 50, h + 2); if (q.w > .1) addLight(q.x, -MS - 8, 46, '#ff9a50', .32 * q.w * q.u, .14 * q.w); }

/* ---------- вал, ремни, рычаг ---------- */
const SMV = { k: 0, a: 0, lev: 0, to: 0 };
function smShaft(X, Y, w) {
  const q = SMV, m = HUE.iron, y = Y(-MS - 80), x0 = X(SMLOG - 8), x1 = X(SMLEV + 10); if (x1 < -30 || x0 > w + 30) return; for (const [a, z] of [[x0, X(258)], [X(281), x1]]) { g.fillStyle = css(m[0]); g.fillRect(a, y - 2, z - a, 5); g.fillStyle = css(m[2]); g.fillRect(a, y - 1, z - a, 3); g.fillStyle = css(m[4]); for (let x = a + (q.k > .02 ? (q.a * 40 % 9 | 0) : 0); x < z - 4; x += 9) g.fillRect(x, y - 1, 4, 1); }
  for (const x of [SMLOG + 18, 300, SMLEV - 14]) { const s = X(x); g.fillStyle = css(m[1]); g.fillRect(s - 3, y - 4, 7, 9); g.fillStyle = css(m[3]); g.fillRect(s - 3, y - 4, 7, 1); g.fillRect(s + 1, y - 26, 2, 22); g.fillStyle = css(m[1]); g.fillRect(s, y - 26, 1, 22); }
  /* ремень с вала под пол, к пиле */
  const bx = X(SMLOG), by = Y(-MS - 5); for (const e of [-1, 1]) { g.fillStyle = '#0c0a08'; g.fillRect(bx + e * 9 - 1, y, 3, by - y); g.fillStyle = '#4a3422'; g.fillRect(bx + e * 9, y, 1, by - y); g.fillStyle = '#a87a4a'; for (let i = 0; i < 5; i++) { const L = by - y, u = ((q.a * 1.3 * e + i / 5) % 1 + 1) % 1; g.fillRect(bx + e * 9, y + L * u, 1, 4); } } whirl(cogWheel(9, 8, 0), bx + .5, y + .5, q.a * TAU);
  whirl(cogWheel(6, 7, 0), X(SMLEV) + .5, y + .5, -q.a * TAU * 1.4);
}
const smLevArt = () => forged('smlev', () => { const b = new Buf(15, 34), m = HUE.iron, c = MINE.copper; b.rect(6, 4, 3, 28, m[2]); b.rect(8, 4, 1, 28, m[4]); b.ellipse(7, 4, 3.4, 3.6, c[1]); b.ellipse(7.4, 3.6, 2.6, 2.8, c[3]); b.set(8, 2, c[5]); b.ellipse(7, 31, 3, 3, m[1]); b.ellipse(7, 31, 1.8, 1.8, m[4]); return b.outline(EDGE).canvas(); });
function smLever(X, Y) {
  const m = HUE.iron, x = X(SMLEV), y = Y(-MS - 34), a = lerp(-.62, .62, SMV.lev); g.fillStyle = css(m[1]); g.fillRect(x + 6, y - 40, 2, 42); g.fillStyle = css(m[3]); g.fillRect(x + 7, y - 40, 1, 42); g.fillStyle = css(TIMB[1]); g.fillRect(x - 13, y - 8, 27, 17); g.fillStyle = css(TIMB[4]); g.fillRect(x - 12, y - 7, 25, 15); g.fillStyle = css(TIMB[6]); g.fillRect(x - 12, y - 7, 25, 1); g.fillStyle = '#0c0805'; g.fillRect(x - 8, y - 3, 17, 3); g.fillStyle = css(m[4]); for (const q of [-11, 11]) g.fillRect(x + q, y - 5, 1, 1), g.fillRect(x + q, y + 5, 1, 1);
  const c = smLevArt(); g.save(); g.translate(x + .5, y + 4); g.rotate(a); g.drawImage(c, -c.width / 2, -32); g.restore();
}

/* ---------- бревно на каретке ---------- */
/* до боя большая пила стоит в недопиленном бревне; рычаг дёрнут — она допиливает его до конца */
const SML = { cut: 0, fall: 0, v: 0 };
const smLogArt = k => forged('smlog' + k, () => { const b = new Buf(96, 34); if (k) smFace(b, 6, 86, 18, 11, 841); else smTrunk(b, 6, 86, 18, 11, 841, { kerf: 1 }); return b.canvas(); });
/* дальняя половина после распила: ровный срез лицом к нам. Сердцевина, годовые линии, два сучка, дуги от зубьев; на торце — полкруга */
function smFace(b, x0, x1, y, R, seed) {
  const N = [[30, -4, 3], [66, 3, 2.4]];
  for (let q = -R; q <= R; q++) { const w = 4.4 * Math.sqrt(Math.max(0, 1 - q * q / (R + .5) / (R + .5)));
    for (let x = x0; x < x1; x++) { let s = q + (vnoise(x / 24, 3, seed) - .5) * 3, c; for (const [kx, kq, kr] of N) { const u = (x - x0 - kx) / (kr * 2.6); s += Math.sign(q - kq || 1) * kr * 1.1 * Math.exp(-u * u) * Math.exp(-Math.abs(q - kq) / 7); }
      const r = Math.abs(s), ring = [.6, 3.4, 5.9, 8, 9.7].findIndex(v => Math.abs(r - v) < .5), gap = vnoise(x / 9, ring * 3 + (s > 0 ? 40 : 0), seed + 2), arc = ((x - Math.sqrt(500 - (q + 6) * (q + 6))) % 13 + 13) % 13 < 1 && vnoise(x / 6, q / 3, seed + 4) > .52;
      let v = q < -R + 2 ? 3 : q > R * .5 ? 1.9 : 2.3; if (ring >= 0 && gap > .3) v -= ring ? .9 : 1.2; if (arc) v -= .7; c = SMFRESH[clamp(rn(v), 0, 4)];
      for (const [kx, kq, kr] of N) { const d = Math.hypot((x - x0 - kx) / 1.35, q - kq); if (d < kr) c = d > kr - 1 ? SMFRESH[0] : d < 1.3 ? SMBARK[2] : SMFRESH[1]; }
      if (q === -R) c = SMBARK[4]; if (q >= R - 1) c = SMBARK[1]; b.set(x, y + q, c); }
    for (let i = 0; i <= rn(w); i++) { const d = Math.hypot(i / 4.4, q / R); b.set(x1 + i, y + q, i > w - 1.2 ? SMBARK[q < 0 ? 3 : 1] : SMFRESH[clamp(rn(1.9 - (d * 4.4 % 1 < .36 ? 1 : 0) - (d < .16 ? 1 : 0)), 0, 4)]); } }
}
/* ближняя половина: отваливается, перекатывается и ложится срезом кверху. i — четверть оборота в восьмых долях */
const smNearArt = i => forged('smnear' + i, () => {
  const b = new Buf(96, 36), R = 11, th = i / 8 * Math.PI / 2, c = Math.cos(th), s = Math.sin(th), x0 = 6, x1 = 86, y = 20, seed = 841, up = i < 7 ? 0 : i === 7 ? 1.4 : 3;
  for (let q = -rn(R * c); q <= R; q++) { const w = 4.4 * Math.sqrt(Math.max(0, 1 - q * q / (R + .5) / (R + .5))), T = (Math.asin(clamp(q / R, -1, 1)) + th) * R, v = (q + R) / (2 * R);
    for (let x = x0; x < x1 - w; x++) { const e = vnoise(x / 19 + 5, T / 3.4, seed + 8), k = vnoise(x / 3.1, T / 4, seed + 3), crack = Math.abs(e - .5) < .035 || (x + rn(e * 26)) % 23 < 1 && k > .4; b.set(x, y + q, SMBARK[clamp(rn((v < .05 ? 3 : v < .2 ? 4.9 : v < .36 ? 4 : v < .58 ? 3.1 : v < .8 ? 2 : .7) + (k > .7 ? .6 : k < .28 ? -.7 : 0) - (crack ? 2 : 0)), 0, 5)]); }
    /* торец: кольца, а по ним ровная линия распила */
    for (let x = Math.ceil(x1 - w); x <= x1 + w; x++) { const dx = x - x1; if (-dx * (R / 4.4) * c + q * s < -.6) continue; const d = Math.hypot(dx / 4.4, q / R), rim = d > .84; b.set(x, y + q, rim ? SMBARK[q > 5 ? 1 : 3] : SMFRESH[clamp(rn(2.9 - (d * 4.4 % 1 < .36 ? 1 : 0) - (d < .16 ? 1 : 0) - (q > 6 ? .7 : 0)), 0, 4)]); } }
  /* срез сверху */
  if (up) for (let j = 0; j < rn(up); j++) { const sh = lerp(-4.4, 4.4, (j + .5) / 3); for (let x = rn(x0 + sh + 4); x < x1 + sh; x++) { const n = vnoise(x / 13, j * 5, seed + 21); b.set(x, y - 1 - j, SMFRESH[j === 0 ? 3 : n > .64 ? 2 : 3]); } }
  if (up > 2) for (let x = x0 + 8; x < x1 + 5; x++) b.set(x, y - 4, SMBARK[1]);
  return b.canvas();
});
function smCart(X, Y) {
  const m = HUE.iron, x = X(94), y = Y(-MS); g.fillStyle = css(TIMB[1]); g.fillRect(x, y - 9, 90, 6); g.fillStyle = css(TIMB[4]); g.fillRect(x, y - 9, 90, 1); g.fillStyle = css(TIMB[3]); g.fillRect(x, y - 8, 90, 3); for (const q of [6, 40, 78]) { g.fillStyle = css(m[1]); g.fillRect(x + q, y - 5, 7, 5); g.fillStyle = css(m[4]); g.fillRect(x + q + 1, y - 5, 5, 1); g.fillStyle = css(m[3]); g.fillRect(x + q - 1, y - 14, 2, 6); g.fillRect(x + q + 7, y - 14, 2, 6); }
}

/* ---------- в землю рудника ---------- */
const smNear = (m = 420) => near2(316, MS + 40, m);
{
  const L = LANDS.mine, W = { back: L.back, mid: L.mid };
  Object.assign(L, {
    back: (X, Y, w, dt, SX, SY) => { W.back?.(X, Y, w, dt, SX, SY); if (X(580) < -20 || X(52) > w + 20 || Y(-MS + 20) < 0 || Y(-MS - 136) > V.h) return; smShaft(X, Y, w); smLever(X, Y); smCart(X, Y); if (!SML.cut) smDrawDisc(SX, SY); g.drawImage(smLogArt(SML.cut ? 1 : 0), X(92), Y(-MS) - 39); g.drawImage(smRoof(), X(SMRX), Y(-MS) - SMRH + 2); smKerf(X, Y); smLamps(X, Y, w); },
    mid: (X, Y, w, dt, SX, SY) => { W.mid?.(X, Y, w, dt, SX, SY); if (X(580) < -20 || X(52) > w + 20 || Y(-MS + 20) < 0 || Y(-MS - 40) > V.h) return; if (SML.cut) smDrawDisc(SX, SY); },
  });
}
