'use strict';
/* Рудник: толща и дали. */
function buriedMine(f, M) { crestTop(f, M); fafInRock(f, M); nearRail(f, 8, 590, () => M0); nearRail(f, 2216, 2612, RAILA.at); nearRail(f, 2664, 2870, RAILA.at); nearRail(f, 3000, 3092, RAILA.at); nearRail(f, 2862, 3000, RAILB.at); }
/* склон над рудником: дёрн, мшистые камни, корни уходят в породу */
function crestTop(f, M) {
  const U = WORLD_UP, w = f.w, g0 = HUE.grass, ms = WOODS.moss, s = ramp('#0f0c0a #1c1611 #2b211a #3c2f24 #514130 #6a563f'), top = new Int16Array(w), sunny = x => x >= SHAFTX[0] + 3 && x < SHAFTX[1] - 3; for (let x = 0; x < w; x++) top[x] = U - Math.round(crestAt(x));
  { const b = new Buf(w, 300), R = rng(977); for (let x = 90; x < w - 60; x += R.range(34, 90)) if (Math.abs(x - 360) > 50) rootsUp(b, x, top[x | 0] + 12, R.range(40, 110), R.int(1, 999)); sunk(f, M, b, 0, 0, { k: .8, from: 8 }); }
  for (let x = 0; x < w; x++) for (let y = 0; y < top[x]; y++) { const i = y * w + x; f.d[i] = 0; M.rock[i] = M.own[i] = 0; }
  for (let x = 0; x < w; x++) {
    if (sunny(x)) continue; const y0 = top[x], a = 2 + vnoise(x / 9, 1, 981) * 3, z = 8 + vnoise(x / 6, 2, 982) * 8, e = z + 14 + vnoise(x / 23, 3, 983) * 12, sl = x > 1 && x < w - 2 && Math.abs(top[x + 1] - top[x - 1]) < 9 ? (top[x + 1] - top[x - 1]) * .5 : 0, wet = vnoise(x / 41, 5, 984) > .5;
    for (let d = 0; d < e + 14; d++) { const i = (y0 + d) * w + x; if (y0 + d >= f.h || !M.rock[i]) break; const n = vnoise(x / 7, d / 3, 985); if (d < z) f.d[i] = wet ? ms[clamp((d < 1 ? 6 : d < a ? 5 : 3) - (d > z - 3 ? 1 : 0) + (n > .66 ? 1 : 0), 0, 6)] : g0[clamp(d < 1 ? 7 : d < a ? 5 + (n > .6 ? 1 : 0) - (sl < -.4 ? 1 : 0) : 3 - (d > z - 3 ? 1 : 0) + (n > .66 ? 1 : 0), 0, 7)]; else if (d < e) f.d[i] = s[clamp(3 - ((d - z) / 9 | 0) + (n > .7 ? 1 : n < .22 ? -1 : 0), 0, 5)]; else f.d[i] = mix(s[1], f.d[i], Math.ceil((d - e) / 14 * 4) / 4); }
    if (hash2(x, 1, 986) > .4) { const h = 1 + (Math.pow(hash2(x, 2, 986), 2) * 7 | 0), k = hash2(x, 3, 986) > .5 ? 1 : -1; for (let j = 1; j <= h; j++) { const X = x + (j > 3 ? k : 0), i = (y0 - j) * w + X; if (X >= 0 && X < w && y0 - j >= 0) f.d[i] = g0[j === h ? 7 : j > 2 ? 6 : 5]; } }
  }
  for (const [x, d, k] of [[96, 12, 24], [150, 10, 18], [246, 14, 30], [318, 6, 22], [402, 8, 24], [470, 18, 26], [560, 16, 20]]) boulderOf(f, x, top[x] + d, k, k * .72, x, { moss: .6 }); for (const [x, h] of [[112, 15], [204, 18], [326, 14], [396, 16], [520, 17]]) fernArt(f, x, top[x] + 1, h, x);
  /* устье: каменный косяк, трава, рельсы уходят наружу */
  { const y = U - M0; for (let x = 0; x < 34; x++) for (let j = 0; j < 9; j++) { const n = vnoise(x / 6, j / 3, 987); if (j < 4) f.set(x, y + j, g0[clamp((j < 1 ? 6 : 4) + (n > .6 ? 1 : 0) - (x > 24 ? 1 : 0), 0, 7)]); } for (let x = 0; x < 30; x++) if (hash2(x, 1, 988) > .45) { const h = 1 + (hash2(x, 2, 988) * 4 | 0); for (let j = 1; j <= h; j++) f.set(x, y - j, g0[j === h ? 7 : 5]); } }
}
const SLOPEPINES = [[228, 0], [300, 1], [438, 2], [640, 0], [840, 1], [1120, 2], [1420, 0], [1760, 1]];
function pitOut(mx, SX, SY, w, h) { const y = SY(-M0 + 30) - 360, c = VIEWS.slope; if (!c || y > h || y + 360 < 0) return; if (y > 0) { g.fillStyle = '#54706f'; g.fillRect(0, 0, w, y + 1); } const o = (mx * .16 % c.width + c.width) % c.width; for (let x = -o; x < w; x += c.width) g.drawImage(c, farX(x), y); for (const [x, i] of SLOPEPINES) { const sx = SX(x) - 95; if (sx > -190 && sx < w) g.drawImage(topPine(i), sx, SY(-crestAt(x) + 4) - 300); } }
/* ---------- дали ---------- */
/* воздух раскопа: рудничная пыль в свете фонарей. Чем дальше, тем светлее и ровнее */
MINE.haze = ramp('#1a1614 #28211d #382f29 #4a3f37 #5e5147 #74665a #8e7f71 #aa9b8b'); MINE.dim = ramp('#0b0908 #13100e #1c1714 #27201c #342b25 #443830 #56483d #6b5b4d');
/* дальняя стена: ярусы галерей с арками, лесенки, строительные леса; в окнах теплится свет */
const PITLITS = [];
function farPits(w, h, base, seed) {
  const b = new Buf(w, h), z = MINE.haze, R = rng(seed), W2 = f => x => lerp(f(x), f(x - w), smooth(x / w)); PITLITS.length = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = lerp(vnoise(x / 80, y / 36, seed), vnoise((x - w) / 80, y / 36, seed), smooth(x / w)), v = 4.6 - Math.abs(y / base - .62) * 3.4 + (n - .5) * 1.5; b.d[y * w + x] = z[clamp(v | 0, 1, 6)]; }
  /* каменные быки делят стену на пролёты; ярусы в каждом свои */
  const bays = []; for (let x = 0; x < w;) { const q = Math.min(w - x, R.int(104, 168)); bays.push([x, w - x - q < 90 ? w - x : q]); x += bays[bays.length - 1][1]; }
  bays.forEach(([bx, bw], i) => { const deep = i & 1; let y = base - R.int(8, 30); while (y > 60) { const H = R.int(58, 92), k = 3 + (deep ? 1 : 0), top = y - H; for (let x = bx; x < bx + bw; x++) { const q = facet(x, y, 34, 26, seed + 3), rag = (vnoise(x / 9, y, seed + 4) * 3 | 0), t = Math.max(0, top + 9 + rag); for (let j = Math.max(0, y - 13 - rag); j < y; j++) b.set(x, j, z[k]); b.set(x, y - 14 - rag, z[k + 2]); b.set(x, y - 13 - rag, z[k + 1]); for (let j = y; j < Math.min(h, y + 6); j++) b.set(x, j, z[k - 2]); if (q.id > .62) for (let j = y - 10; j < y - 2; j++) b.set(x, j, z[k + 1]); }
      /* арки на ярусе */
      for (let x = bx + R.int(9, 20); x < bx + bw - 14; x += R.int(19, 36)) { const aw = R.int(4, 6), ah = R.int(15, 24), lit = R() < .34, f = y - 14; for (let j = 0; j < ah; j++) { const c = j > ah - aw ? ah - j : aw; for (let q = -c; q <= c; q++) b.set(x + q, f - j, lit ? mix(hex('#c07a34'), z[1], clamp(j / ah * .75 + Math.abs(q) / aw * .2, 0, 1)) : z[1]); b.set(x - c - 1, f - j, z[k]); b.set(x + c + 1, f - j, z[k + 2]); } if (lit) PITLITS.push([x, f - 7, R.range(0, 9)]); }
      /* леса и лестницы */
      if (R() < .75) { const x = bx + R.int(12, bw - 26); for (const s of [0, 13]) b.rect(x + s, y - H - 8, 1, H, z[1]); for (let j = y - H; j < y - 14; j += 12) { b.rect(x - 3, j, 20, 1, z[k + 2]); b.rect(x - 3, j + 1, 20, 1, z[1]); } } if (R() < .8) { const x = bx + R.int(8, bw - 10); for (let j = y - H - 12; j < y - 13; j++) { b.set(x, j, z[1]); b.set(x + 4, j, z[1]); if (j % 4 === 0) b.rect(x, j, 5, 1, z[k + 1]); } } y -= H; } });
  for (const [bx] of bays) { let la = 0, lz = 0, ty = -1, a = 0, q = 0; for (let y = 0; y < h; y++) { if (y > ty) { const s = hash2(y, bx, seed + 7); la = a || bx - 15; lz = q || bx + 15; a = bx - 15 + (s - .5) * 15; q = bx + 15 + (hash2(y, bx, seed + 8) - .5) * 15 + Math.max(0, (y - base + 90) * .16); lz = lz || q; ty = y + 18 + s * 34; bays.y0 = y; } const u = clamp((y - bays.y0) / 13, 0, 1), A = lerp(la, a, u), Q = lerp(lz, q, u); for (let x = A | 0; x < Q; x++) { const X = ((x % w) + w) % w, e = facet(X, y, 24, 38, seed + 9), rim = Q - x; b.d[y * w + X] = z[clamp(rim < 2 ? (e.id > .3 ? 5 : 4) : rim < 6 + e.id * 5 ? 4 : x < A + 4 ? 1 : 2 + (e.id > .6 ? 1 : 0) - (e.e < .06 ? 1 : 0), 0, 7)]; } } }
  return calm(b);
}
/* каменные великаны держат свод: между ними провал, цепи и фонари */
const GIANTS = [150, 450, 750], COLOSSEYES = [];
function giantRow(w, h, base, H) {
  const b = new Buf(w, h), z = MINE.haze.map(c => mix(c, MINE.deep, .2)), cu = ramp('#2c1d16 #452b1e #64402a #875a3a #a87650 #c89a72'); COLOSSEYES.length = 0;
  for (const [i, x] of GIANTS.entries()) { beardPost(b, x, base, 132, H, 700 + i, { r: z, c: cu, lo: -1 }); b.rect(x - 44, 0, 88, base - H - 30, (px, py) => z[clamp((px < x - 26 ? 1 : px > x + 28 ? 4 : px > x ? 3 : 2) + (facet(px, py, 30, 44, 701).id > .7 ? 1 : 0), 0, 7)]); COLOSSEYES.push([x - 25, base - H + 90], [x + 21, base - H + 90]); }
  /* своды между головами */
  for (let k = 0; k + 1 < GIANTS.length; k++) { const a = GIANTS[k] + 60, q = GIANTS[k + 1] - 60, c = (a + q) / 2, hw = (q - a) / 2; for (let x = a - 20; x < q + 20; x++) { const u = Math.abs(x - c) / (hw + 20), y1 = base - H - 60 + Math.pow(u, 2.4) * 70; for (let y = Math.max(0, y1 - 26); y < y1; y++) if (!b.get(x, y)) b.set(x, y, z[y > y1 - 2 ? 0 : y < y1 - 23 ? 4 : (Math.floor((x - c) / 15) & 1 ? 3 : 2)]); } }
  return b;
}
/* ближний план над провалом: цепи с крюками и бадьями, шкивы, поперечные канаты. Тёмный и чуть размытый */
function pitRig(w, h, seed) {
  const b = new Buf(w, h), r = MINE.dim, R = rng(seed), T = TIMB.map(c => mix(c, MINE.deep, .62)); for (const [x, y0, l, k] of [[64, 0, 420, 0], [196, 140, 330, 1], [214, 140, 180, 3], [352, 0, 250, 2], [470, 260, 430, 1], [566, 0, 600, 0], [585, 60, 340, 3]]) { for (let y = y0; y < y0 + l; y++) if (y % 9 < 7) { const q = y % 18 < 9; b.rect(x - (q ? 2 : 0), y, q ? 4 : 2, 1, r[y % 9 ? 3 : 5]); } const y = y0 + l; if (k === 1) { b.poly([x - 13, y + 8, x + 13, y + 8, x + 10, y + 30, x - 10, y + 30], (px, py) => T[px > x + 5 ? 5 : px < x - 6 ? 2 : 3 + ((px + 40) % 6 === 0 ? -1 : 0)]); b.rect(x - 14, y + 7, 28, 3, r[5]); b.rect(x - 12, y + 21, 24, 2, r[4]); b.path([x - 12, y + 8, x, y - 3, x + 12, y + 8], r[4], 2); } else if (k === 2) { b.path([x, y, x, y + 10, x + 7, y + 17, x + 1, y + 22, x - 7, y + 16], r[5], 3); } else if (k === 3) { b.ellipse(x, y + 10, 11, 11, r[4]); b.ellipse(x, y + 10, 7, 7, r[2]); b.ellipse(x, y + 10, 2.5, 2.5, r[6]); } }
  for (const [x, y, L] of [[186, 128, 60], [456, 250, 44]]) { beam(b, x - 30, y, x + L, y - 6, 11, seed + x, { r: T, k: 4 }); beam(b, x - 22, y + 34, x + 16, y + 4, 7, seed + x + 1, { r: T, k: 3 }); } for (const [y, s] of [[210, 60], [520, 44], [720, 70]]) for (let x = 0; x < w; x++) { const u = x / w, Y = y + Math.sin(u * Math.PI) * s; b.set(x, Y, r[x % 5 < 3 ? 5 : 4]); b.set(x, Y + 1, r[1]); } return b;
}
/* ближние скалы: тёмные бока, брусья и цепи */
function pitJaws(w, h, seed) {
  const b = new Buf(w, h), r = MINE.dim, R = rng(seed), base = h - 20; for (let y = 0; y < h; y++) { const f = (s, q) => 46 + fbm(y / 88, q, seed + s, 3) * 96 + Math.pow(vnoise(y / 30, q, seed + s), 3) * 40, a = f(1, 1), z = w - f(2, 2); for (let x = 0; x < w; x++) { if (x > a && x < z && y < base - Math.pow(Math.abs(x / w - .5) * 2, 3) * 66 - vnoise(x / 22, 1, 3) * 13) continue; const e = x < a ? a - x : x > z ? x - z : 20, q = facet(x + (vnoise(x / 11, y / 11, 95) - .5) * 6, y, 46, 34, seed), v = (x < a ? (e < 2 ? 5 : e < 6 ? 4 : 0) : x > z ? (e < 2 ? 2 : 0) : 0) || 1.4 + q.id * 1.6 - q.v * 1.1 - (q.e < .05 ? 1 : 0); b.d[y * w + x] = r[clamp(v | 0, 0, 7)]; } }
  const T = TIMB.map(c => mix(c, MINE.deep, .55)); for (let i = 0; i < 7; i++) { const y = 80 + i * 128 + R.range(-20, 20), s = i & 1; const L = R.range(96, 170); beam(b, s ? w : 0, y, s ? w - L - 60 : L + 60, y + R.range(-7, 7), 9, seed + i, { r: T, k: 4 }); beam(b, s ? w - 40 : 40, y + 70, s ? w - L - 20 : L + 20, y + 4, 7, seed + i + 20, { r: T, k: 3 }); const cx = s ? w - L - 50 : L + 50; linkUp(b, Math.round(cx), Math.round(y + 5), Math.round(y + R.range(40, 100))); } return calm(b);
}
/* огоньки на дальней стене: окна дышат, по ярусам ходят фонарщики */
function pitLitsOver(x0, x1, y0, y1, mx, eh, w, h, gy, mid) {
  const q = VIEWS.delve[0], c = q.cv, y = farY(gy + (eh - mineRoom('delve').bot) * q.v - q.base), o = ((mx - mid) * q.k % c.width + c.width) % c.width; g.globalCompositeOperation = 'lighter'; for (let x = (V.w / 2 - o) % c.width - c.width; x < w; x += c.width) for (const [px, py, ph] of PITLITS) { const X = x + px, Y = y + py; if (X < x0 - 12 || X > x1 + 12 || Y < y0 - 12 || Y > y1 + 12) continue; g.globalAlpha = .3 + .12 * Math.sin(G.t * 2.3 + ph); g.drawImage(lightSprite(13, '#ff9d4c'), farX(X) - 13, Y - 13); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
function mineViews() {
  const of = (b, o) => ({ cv: b.canvas(), base: 0, ...o }); VIEWS.slope = woodsOut();
  VIEWS.grot = [of(gemFar(860, 760, 640, 821), { k: .12, v: .3, base: 640 }), of(gemMid(820, 800, 690, 822), { k: .3, v: .5, base: 690 }), of(gemNear(700, 900, 800, 823), { k: .56, v: .74, base: 800, up: -10 })];
  VIEWS.melt = [of(farForges(760, 520, 420, 824), { k: .14, v: .3, base: 420, over: (...a) => meltLitsOver(...a) }), of(meltMid(680, 620, 500, 825), { k: .36, v: .54, base: 500 })];
  VIEWS.fore = VIEWS.forge = VIEWS.melt;
  VIEWS.delve = [of(farPits(760, 820, 660, 801), { k: .12, v: .34, base: 660, over: (...a) => pitLitsOver(...a) }), of(giantRow(900, 960, 800, 560), { k: .3, v: .52, base: 800, at: 1040 }), of(pitRig(640, 900, 805), { k: .58, v: .76, base: 860 })];
}
