'use strict';
/* ---------- толща земли ---------- */
/* Между палатами не пустота: курган сложен из валунов, а в них лежит то, что старше кургана. Всё приглушено: видно у края света */
const SOIL = ramp('#080b0e #0f1418 #171e23 #212b31 #2d393f #3b494f #4e5e64 #677a7f'), OLDBONE = ramp('#14181a #2e3536 #4d5654 #6f7871 #929a8d #b4b9a6');
function strata(f, M) {
  const w = f.w, H = f.h, far = M.far; for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, d = far[i]; if (d < 26 || !M.rock[i]) continue; const k = smooth((d - 26) / 40), X = x + (vnoise(x / 21, y / 21, 401) - .5) * 14, Y = y + (vnoise(x / 17, y / 23, 402) - .5) * 10, q = facet(X, Y, 58, 36, 403), z = facet(X, Y, 23, 15, 404), big = q.id > .3, g1 = big ? q : z;
    let v = 1.7 + g1.id * 1.4 - g1.u * .8 - g1.v * 1.4; if (g1.e < (big ? .045 : .08)) v = .4; else if (g1.v < -.3 && g1.e < (big ? .13 : .2)) v += 1.1; v -= clamp((d - 120) / 160, 0, 1) * .8; f.d[i] = mix(f.d[i], SOIL[clamp(v | 0, 0, 5)], Math.ceil(k * 5) / 5);
  }
}
/* предмет, вросший в породу: тона уходят в камень, у кладки он тает */
function sunk(f, M, b, x0, y0, o = {}) {
  const w = f.w, H = f.h, t = o.k ?? .62; for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) { const c = b.d[j * b.w + i]; if (!(c >>> 24)) continue; const x = x0 + i, y = y0 + j; if (x < 0 || y < 0 || x >= w || y >= H) continue; const n = y * w + x, d = M.far[n]; if (!M.rock[n] || d < (o.from ?? 16)) continue; f.d[n] = mix(f.d[n], c, t * Math.min(1, Math.ceil((d - (o.from ?? 16)) / 4) / 4)); }
}
/* кость: тело с двумя головками на концах */
function bone(b, x0, y0, x1, y1, w, r = OLDBONE) {
  const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a), e = w * .62, sg = ny > 0 ? -1 : 1; b.path([x0, y0, x1, y1], r[1], w + 2); for (const [x, y] of [[x0, y0], [x1, y1]]) for (const s of [-1, 1]) b.ellipse(x + nx * e * s, y + ny * e * s, e + 1, e + 1, r[1]);
  b.path([x0, y0, x1, y1], r[3], w); for (const [x, y] of [[x0, y0], [x1, y1]]) for (const s of [-1, 1]) { b.ellipse(x + nx * e * s, y + ny * e * s, e, e, r[3]); b.ellipse(x + nx * e * s, y + ny * e * s - e * .3, e * .6, e * .5, r[4]); } b.path([x0 + nx * w * .3 * sg, y0 + ny * w * .3 * sg, x1 + nx * w * .3 * sg, y1 + ny * w * .3 * sg], r[4], Math.max(1, w * .3));
}
/* великан, над которым насыпали курган: сидит, подтянув колено, и тянет пальцы к лестнице */
function giantInRock() {
  const b = new Buf(300, 220), r = OLDBONE, P = (a, c) => b.poly(a, c);
  /* меч под рукой: старше железа, весь в зазубринах */
  P([150, 196, 268, 150, 282, 150, 276, 162, 156, 206], hex('#2c3a40')); b.path([150, 197, 268, 151, 282, 150], hex('#5d7278'), 2); b.path([156, 205, 276, 162], hex('#141b1f')); for (const [x, y] of [[184, 185], [214, 173], [241, 162]]) P([x, y - 1, x + 7, y - 4, x + 5, y + 3], SOIL[1]);
  /* хребет */
  for (let i = 0; i < 9; i++) { const u = i / 8, x = 92 - Math.sin(u * 2.6) * 11 + u * 12, y = 96 + u * 92; b.rect(x - 8, y - 5, 16, 9, r[1]); b.rect(x - 7, y - 4, 14, 7, r[2]); b.rect(x - 7, y - 4, 14, 2, r[4]); b.path([x - 8, y, x - 15, y + 4], r[2], 3); }
  /* рёбра: клетка в три четверти */
  for (let i = 0; i < 6; i++) { const y = 106 + i * 11, k = [0.8, 1, 1.05, 1, .86, .62][i], q = [[90, y], [90 + 34 * k, y - 7], [90 + 52 * k, y + 5], [90 + 47 * k, y + 19], [90 + 32 * k, y + 24]]; b.path(bend(q, false, 3), r[0], 7); b.path(bend(q, false, 3), r[2], 5); b.path(bend(q.map(v => [v[0], v[1] - 1]), false, 3), r[4], 2); const s = [[88, y], [70 - 6 * k, y - 4], [60 - 8 * k, y + 7], [66 - 5 * k, y + 19]]; b.path(bend(s, false, 3), r[0], 6); b.path(bend(s, false, 3), r[2], 4); }
  bone(b, 60, 100, 128, 96, 6);
  /* таз и нога, подтянутая к груди */
  P([84, 182, 74, 196, 82, 212, 100, 210, 108, 200, 126, 208, 134, 192, 122, 182, 104, 188], r[1]); P([86, 184, 77, 196, 84, 208, 98, 206, 106, 196, 124, 204, 130, 192, 121, 185, 104, 190], r[3]); b.path([86, 184, 104, 190, 121, 185], r[4], 2); b.ellipse(96, 200, 4, 3, r[0]);
  bone(b, 124, 198, 186, 146, 9); bone(b, 190, 150, 206, 214, 8); for (let i = 0; i < 4; i++) b.path([204 + i * 7, 210, 214 + i * 7, 214], r[3], 4);
  /* левая рука лежит на рукояти */
  bone(b, 62, 104, 44, 158, 7); bone(b, 44, 162, 92, 176, 6);
  /* правая — вверх, пальцы врозь */
  bone(b, 128, 98, 176, 84, 7); bone(b, 180, 82, 204, 36, 6); b.ellipse(207, 28, 9, 8, r[1]); b.ellipse(207, 28, 7.6, 6.6, r[3]); b.ellipse(206, 26, 4, 3, r[4]);
  for (const [a, l, s] of [[-152, 20, 0], [-116, 27, 1], [-92, 29, 2], [-68, 27, 1], [-34, 20, 0]]) { const c = Math.cos(a * RAD), d = Math.sin(a * RAD), x = 207 + c * 8, y = 28 + d * 7, m = l * .55; b.path([x, y, x + c * m, y + d * m], r[1], 6); b.path([x, y, x + c * m, y + d * m], r[3], 4); const a2 = (a + (a < -92 ? 14 : a > -92 ? -14 : 0)) * RAD, X = x + c * (m + 2), Y = y + d * (m + 2); b.path([X, Y, X + Math.cos(a2) * m * .8, Y + Math.sin(a2) * m * .8], r[1], 5); b.path([X, Y, X + Math.cos(a2) * m * .8, Y + Math.sin(a2) * m * .8], r[4], 3); }
  /* череп: крупный, как у всех здесь, глазницы квадратные */
  P([48, 22, 60, 6, 84, 1, 108, 6, 119, 22, 121, 42, 115, 56, 112, 68, 74, 70, 66, 60, 52, 54, 46, 40], r[0]); P([50, 23, 61, 8, 84, 3, 107, 8, 117, 23, 119, 41, 113, 55, 110, 66, 76, 68, 68, 58, 54, 52, 48, 39], r[3]); P([61, 8, 84, 3, 107, 8, 114, 18, 88, 13, 66, 18, 54, 30, 50, 23], r[4]); P([50, 23, 48, 39, 54, 52, 68, 58, 72, 66, 76, 68, 74, 54, 62, 44, 58, 28], r[2]);
  P([74, 32, 90, 34, 90, 48, 76, 47], r[0]); P([99, 34, 113, 33, 112, 46, 100, 48], r[0]); b.path([72, 30, 92, 32], r[5], 2); b.path([98, 32, 115, 31], r[5], 2); P([92, 48, 98, 48, 100, 57, 91, 57], r[0]); b.path([56, 20, 62, 30, 58, 38, 66, 46], r[1], 2);
  P([72, 72, 110, 70, 113, 80, 106, 90, 84, 92, 72, 84], r[0]); P([74, 74, 109, 72, 111, 80, 105, 88, 85, 90, 74, 83], r[2]); b.path([74, 83, 85, 90, 105, 88, 111, 80], r[4], 2); for (let i = 0; i < 6; i++) { b.rect(77 + i * 6, 62 + (i > 3 ? 0 : 1), 5, 7, r[i % 3 === 1 ? 4 : 5]); b.rect(77 + i * 6, 74, 5, 5, r[4]); b.rect(81 + i * 6, 62, 1, 7, r[1]); } b.rect(95, 62, 5, 7, r[0]);
  return b;
}
/* скелет древнего змея: позвонки вдоль изгиба, рёбра полумесяцами */
function serpentInRock() {
  const b = new Buf(330, 250), r = OLDBONE, pts = bend([[322, 232], [268, 206], [214, 222], [158, 236], [96, 220], [62, 180], [84, 140], [140, 128], [196, 138], [238, 116], [232, 74], [190, 52], [142, 56], [104, 66]], false, 3), n = pts.length / 2, at = i => { const k = clamp(i, 1, n - 2); return [pts[k * 2], pts[k * 2 + 1], Math.atan2(pts[k * 2 + 3] - pts[k * 2 - 1], pts[k * 2 + 2] - pts[k * 2 - 2])]; };
  let s = 0; const V0 = []; for (let i = 1; i < n - 1; i++) { s += Math.hypot(pts[i * 2] - pts[i * 2 - 2], pts[i * 2 + 1] - pts[i * 2 - 1]); if (s >= 9.4) { s = 0; V0.push(i); } }
  V0.forEach((i, j) => { const u = j / V0.length, [x, y, a] = at(i), L = 26 * Math.pow(Math.sin(Math.min(1, u * 1.08) * Math.PI * .86 + .12), .7), c = Math.cos(a), d = Math.sin(a); for (const q of [-1, 1]) { const nx = -d * q, ny = c * q, k = L * (q > 0 ? 1 : .8), p = [[x, y], [x + nx * k * .5 - c * k * .16, y + ny * k * .5 - d * k * .16], [x + nx * k * .84 + c * k * .06, y + ny * k * .84 + d * k * .06], [x + nx * k + c * k * .4, y + ny * k + d * k * .4]]; b.path(bend(p, false, 2), r[0], 4); b.path(bend(p, false, 2), r[q > 0 ? 2 : 3], 2); } });
  V0.forEach((i, j) => { const u = j / V0.length, [x, y] = at(i), R1 = 3 + 3.2 * Math.sin(Math.min(1, u * 1.1) * Math.PI * .8 + .2); b.ellipse(x, y, R1 + 1, R1 + .6, r[0]); b.ellipse(x, y, R1, R1 - .4, r[3]); b.ellipse(x + .6, y - R1 * .34, R1 * .6, R1 * .4, r[4]); });
  /* череп смотрит на башню */
  const X = 104, Y = 66, P = (a, c) => b.poly(a.map((v, i) => i & 1 ? Y + v : X - v), c), L = (a, c, t) => b.path(a.map((v, i) => i & 1 ? Y + v : X - v), c, t);
  P([-20, -8, -10, -24, 10, -30, 34, -24, 62, -18, 84, -8, 88, 2, 78, 6, 40, 6, 10, 10, -10, 10], r[0]); P([-18, -7, -9, -22, 10, -28, 34, -22, 61, -16, 82, -7, 86, 1, 77, 4, 40, 4, 10, 8, -9, 8], r[3]); P([-9, -22, 10, -28, 34, -22, 61, -16, 82, -7, 60, -11, 34, -16, 10, -20, -6, -14], r[4]); P([8, -14, 26, -13, 28, -3, 12, -1], r[0]); P([66, -9, 76, -6, 74, -2, 66, -4], r[0]); L([6, -17, 28, -15], r[5], 2);
  P([-14, 14, 10, 16, 42, 14, 74, 12, 82, 15, 70, 24, 34, 28, 4, 27, -14, 22], r[0]); P([-12, 15, 10, 18, 42, 16, 74, 14, 79, 16, 69, 22, 34, 26, 4, 25, -12, 21], r[2]); L([-12, 21, 4, 25, 34, 26, 69, 22], r[4], 2); for (let i = 0; i < 9; i++) { const q = 18 + i * 7; P([q, 3, q + 5, 3, q + 3, 11 + (i % 4 === 1 ? 5 : 0)], r[5]); if (i % 2) P([q + 2, 16, q + 6, 16, q + 4, 9], r[4]); }
  for (const [a, c, d, e] of [[-6, -22, -20, -38], [4, -26, -2, -46]]) { L([a, c, (a + d) / 2 - 3, (c + e) / 2, d, e], r[0], 6); L([a, c, (a + d) / 2 - 3, (c + e) / 2, d, e], r[3], 4); }
  return b;
}
/* мелочь в земле */
const TRINKET = {
  skull: b => { b.ellipse(12, 11, 7, 6.4, OLDBONE[1]); b.ellipse(12, 11, 6, 5.4, OLDBONE[3]); b.ellipse(13.4, 8.8, 3.4, 2.2, OLDBONE[4]); b.rect(8, 10, 3, 3, OLDBONE[0]); b.rect(13, 10, 3, 3, OLDBONE[0]); b.rect(9, 16, 7, 3, OLDBONE[3]); b.rect(11, 16, 1, 3, OLDBONE[1]); b.rect(13, 16, 1, 3, OLDBONE[1]); },
  sword: b => { b.path([4, 20, 24, 6], hex('#5d7278'), 3); b.path([4, 19, 24, 5], hex('#8fa3a6')); b.path([21, 3, 26, 11], hex('#8a6a30'), 3); b.path([25, 6, 31, 2], hex('#4c3520'), 2); },
  urn: b => { b.ellipse(12, 13, 8, 8, hex('#3a2418')); b.ellipse(12, 13, 7, 7, hex('#6d4028')); b.ellipse(14, 11, 3.6, 4, hex('#9a6040')); b.rect(8, 3, 9, 4, hex('#6d4028')); b.rect(7, 2, 11, 2, hex('#a87048')); b.path([6, 11, 9, 14, 7, 18], hex('#24150e')); },
  shield: b => { b.ellipse(13, 13, 11, 11, hex('#241a12')); b.ellipse(13, 13, 9.6, 9.6, (x, y) => (x < 13) === (y < 13) ? hex('#5c2420') : hex('#8a7c58')); b.ellipse(13, 13, 3, 3, hex('#7c8c90')); b.poly([18, 0, 30, 0, 30, 14, 20, 9], 0); },
  ring: b => { b.ellipse(11, 11, 9, 8, hex('#5c4018')); b.ellipse(11, 11, 7.6, 6.6, hex('#c89a40')); b.ellipse(11, 11.6, 5.2, 4.4, SOIL[1]); b.rect(6, 5, 4, 2, hex('#f4dc8c')); },
  amber: b => { b.ellipse(11, 11, 8, 7, hex('#5a2c0c')); b.ellipse(11, 11, 7, 6, hex('#b8651c')); b.ellipse(13, 9, 3, 2.4, hex('#f0b04c')); b.rect(8, 11, 4, 2, hex('#2a1206')); b.set(7, 10, hex('#2a1206')); b.set(12, 13, hex('#2a1206')); b.set(8, 13, hex('#2a1206')); },
  boot: b => { b.poly([5, 2, 13, 2, 13, 13, 22, 15, 23, 20, 5, 20], hex('#3c2818')); b.poly([6, 3, 11, 3, 11, 13, 20, 16, 20, 18, 6, 18], hex('#6a4a2c')); b.rect(5, 20, 19, 2, hex('#1c120a')); b.rect(6, 6, 6, 1, hex('#a07a48')); },
  axe: b => { b.path([4, 22, 22, 6], hex('#4c3520'), 3); b.poly([17, 4, 24, 0, 31, 8, 26, 13, 22, 9], hex('#5d7278')); b.path([24, 0, 31, 8, 26, 13], hex('#9fb2b4')); },
};
/* ход грабителя: не докопал до золота одного локтя */
function robberHole() {
  const b = new Buf(112, 128), C = CAVE, inside = (x, y) => { const a = Math.hypot((x - 60) / 40, (y - 100) / 17), t = clamp((y - 6) / 84, 0, 1), cx = 16 + 30 * t * t + Math.sin(y / 11) * 3, n = Math.abs(x - cx) / (9 + 3 * vnoise(y / 9, 1, 7)); return Math.min(a, y < 98 ? n : 9) + (vnoise(x / 6, y / 6, 77) - .5) * .22; };
  for (let y = 0; y < 128; y++) for (let x = 0; x < 112; x++) { const v = inside(x, y); if (v > 1.12) continue; if (v > 1) { b.set(x, y, y > 104 ? HUE.soil[4] : HUE.soil[1]); continue; } b.set(x, y, y > 112 ? HUE.soil[3] : C[clamp((v > .8 ? 2 : 1) + (vnoise(x / 7, y / 5, 5) > .66 ? 1 : 0), 0, 4)]); }
  for (let y = 24; y < 96; y += 11) b.rect(12 + 30 * ((y - 6) / 84) ** 2, y, 9, 1, HUE.soil[3]);
  skeleton(b, 66, 112, 1); b.path([72, 110, 78, 104, 84, 103], OLDBONE[4], 2); b.path([74, 111, 93, 92], HUE.wood[2], 3); b.path([74, 110, 93, 91], HUE.wood[5]); b.path([86, 86, 92, 90, 99, 97], hex('#66787e'), 4); b.path([86, 85, 92, 89, 99, 96], hex('#a8babc')); wax(b, 48, 112, 6); b.rect(30, 107, 12, 5, hex('#5a4326')); b.rect(30, 107, 12, 1, hex('#8d6c3e')); b.set(36, 106, hex('#e0b050')); b.set(38, 106, hex('#c89a40')); b.rect(48, 102, 2, 3, hex('#ffd070')); b.set(48, 101, hex('#fff2c0'));
  return b;
}
/* корни и камни насыпи над сводами */
function moundTop(f, M) {
  const b = new Buf(TOMBW, 330), R = rng(417), y = x => WORLD_UP - turfAt(x) + 14; for (let x = 90; x < 1840; x += R.range(26, 64)) rootsUp(b, x, y(x), R.range(50, 130), R.int(1, 999)); for (let x = 1900; x < 3260; x += R.range(60, 130)) rootsUp(b, x, y(x), R.range(50, 120), R.int(1, 999)); sunk(f, M, b, 0, 0, { k: .8, from: 8 });
}
/* ---------- над курганом ---------- */
/* срез насыпи: слева дверь и луг, сверху дёрн, на нём старые могилы и сосны, за ними лес в дымке */
const DOORX = 24, TURFPTS = [[24, F0 + 73], [42, F0 + 75], [62, 779], [92, 797], [140, 821], [210, 848], [310, 874], [440, 890], [720, 898], [1010, 893], [1260, 881], [1520, 863], [1820, 847], [3500, 838]];
const turfAt = x => { if (x < DOORX) return F0; const i = TURFPTS.findIndex(p => p[0] > x), [a, ha] = TURFPTS[i - 1], [b, hb] = TURFPTS[i]; return lerp(ha, hb, (x - a) / (b - a)) + (vnoise(x / 19, 1, 431) - .5) * 5 * smooth((x - 40) / 60); };
const OUTSIDE = { id: 'out', k: 1, x0: -400, x1: TOMBW + 400, top: 1500, bot: F0, sky: '#c3cdc0', pts: [] }; { const p = OUTSIDE.pts; p.push([-400, 1500], [-400, F0], [DOORX, F0], [DOORX, F0 + 73]); for (let x = DOORX + 8; x < TOMBW; x += 24) p.push([x, turfAt(x)]); p.push([TOMBW + 400, 838], [TOMBW + 400, 1500]); }
function turfTop(f, M) {
  const U = WORLD_UP, w = f.w, g0 = HUE.grass, s = ramp('#0f0c0a #1c1611 #2b211a #3c2f24 #514130 #6a563f'), top = new Int16Array(w); for (let x = 0; x < w; x++) top[x] = U - Math.round(turfAt(x));
  for (let x = 0; x < w; x++) for (let y = 0; y < top[x]; y++) { const i = y * w + x; f.d[i] = 0; M.rock[i] = M.own[i] = 0; }
  /* круг камней на макушке и могилы по склону */
  for (const [x, h, k, lean, sd] of [[448, 40, 17, -2, 1], [486, 58, 20, 1, 2], [528, 46, 18, 3, 3], [840, 50, 19, -3, 4], [884, 34, 15, 2, 5]]) { const b = new Buf(k + 20, h + 12), r = HUE.carve; b.poly([6, h + 10, 7 + lean, 12, 11 + lean, 4, 9 + k * .6 + lean, 2, 8 + k + lean, 10, 10 + k, h + 10], r[0]); for (let y = 0; y < b.h; y++) for (let i = 0; i < b.w; i++) if (b.get(i, y) && b.get(i - 1, y) && b.get(i + 1, y) && b.get(i, y - 1)) { const u = (i - 7) / k, v = vnoise(i / 7, y / 9, 620 + sd); b.set(i, y, mix(r[clamp((u < .22 ? 2 : u > .8 ? 5 : 4) + (v > .66 ? 1 : v < .26 ? -1 : 0) + (y < 7 ? 1 : 0), 0, 7)], hex('#6d827c'), .18)); } for (let i = 0; i < 3 && h > 38; i++) rune9(b, 8 + k * .3, 16 + i * 10, sd * 3 + i, r[2]); for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) { const c = b.get(i, j); if (c) f.set(x - (b.w >> 1) + i, top[x] - h - 6 + j, c); } }
  for (const [x, l] of [[366, 2], [392, -3], [716, 3], [748, -2], [776, 4]]) swordGrave(f, x, top[x] + 2, l); crossGrave(f, 340, top[340] + 2, 22, -2);
  for (let x = 0; x < w; x++) {
    const y0 = top[x], a = 2 + vnoise(x / 9, 1, 441) * 3, z = 7 + vnoise(x / 6, 2, 442) * 7, e = z + 12 + vnoise(x / 23, 3, 443) * 10, sl = x > 1 && x < w - 2 && Math.abs(top[x + 1] - top[x - 1]) < 9 ? (top[x + 1] - top[x - 1]) * .5 : 0;
    for (let d = 0; d < e + 12; d++) { const i = (y0 + d) * w + x; if (y0 + d >= f.h || !M.rock[i]) break; const n = vnoise(x / 7, d / 3, 444); if (d < z) f.d[i] = g0[clamp(d < 1 ? 7 : d < a ? 5 + (n > .6 ? 1 : 0) - (sl < -.4 ? 1 : 0) : 3 - (d > z - 3 ? 1 : 0) + (n > .66 ? 1 : 0), 0, 7)]; else if (d < e) f.d[i] = s[clamp(3 - ((d - z) / 9 | 0) + (n > .7 ? 1 : n < .22 ? -1 : 0), 0, 5)]; else f.d[i] = mix(s[1], f.d[i], Math.ceil((d - e) / 12 * 4) / 4); }
    if (hash2(x, 1, 445) > .42) { const h = 1 + (Math.pow(hash2(x, 2, 445), 2) * 6 | 0), k = hash2(x, 3, 445) > .5 ? 1 : -1; for (let j = 1; j <= h; j++) { const X = x + (j > 3 ? k : 0), i = (y0 - j) * w + X; if (X >= 0 && X < w && y0 - j >= 0) f.d[i] = g0[j === h ? 7 : j > 2 ? 6 : 5]; } }
  }
  /* камни в дёрне и перемычка двери */
  for (const [x, d, k] of [[118, 16, 15], [232, 20, 19], [352, 24, 13], [498, 22, 21], [642, 18, 15], [812, 24, 19], [968, 20, 14], [1180, 22, 20], [1410, 20, 15]]) boulderOf(f, x, top[x] + d + 6, k, k * .7, x, { moss: 0, r: SOIL });
  { const r = HUE.carve, y = U - F0 - 73; f.poly([13, y + 16, 12, y + 4, 16, y, 47, y, 50, y + 5, 49, y + 16], r[0]); for (let j = y + 1; j < y + 15; j++) for (let x = 13; x < 49; x++) if (f.get(x, j) === r[0] && f.get(x - 1, j) && f.get(x, j - 1)) f.set(x, j, r[clamp((x < 17 ? 6 : 4) + (j < y + 3 ? 2 : j > y + 12 ? -2 : 0) + (vnoise(x / 9, j / 5, 447) > .64 ? 1 : 0), 0, 7)]); rune9(f, 23, y + 4, 4, r[1]); rune9(f, 31, y + 4, 7, r[1]); rune9(f, 39, y + 4, 2, r[1]); f.rect(19, U - F0, 19, 5, (x, j) => r[x === 19 ? 6 : x === 37 ? 0 : j < U - F0 + 1 ? 7 : j < U - F0 + 2 ? 5 : j > U - F0 + 3 ? 1 : 4]); for (let x = 11; x < 56; x++) { const u = clamp((x - 11) / 34, 0, 1), up = Math.round(Math.sin(Math.min(1, u * 1.3) * Math.PI / 2) * 7 + (vnoise(x / 5, 4, 448) - .5) * 3), n = vnoise(x / 3, 5, 448) * 7 * (x < 46 ? 1 : 0), v = vnoise(x / 7, 6, 448); for (let j = -up; j < n; j++) f.set(x, y + j, j > -up + 4 && j < 1 ? s[2 + (v > .6 ? 1 : 0)] : g0[clamp((j < -up + 1 ? 6 : j < -up + 3 ? 5 : 3) + (v > .62 ? 1 : 0), 0, 7)]); if (hash2(x, 7, 448) > .4) { const h = 1 + (hash2(x, 8, 448) * 4 | 0); for (let j = 1; j <= h; j++) f.set(x, y - up - j, g0[j === h ? 7 : 5]); } } }
}
/* сосны на макушке: выше края земли, поэтому стоят отдельно, за дёрном */
const TOPPINES = [[262, 0], [604, 1], [668, 2], [1112, 0], [1330, 2], [1640, 1], [2210, 0]], topPine = i => made('toppine' + i, () => { const b = new Buf(190, 300); scots(b, 95, 299, [262, 288, 236][i], 611 + i * 7, { lean: [.02, -.03, .035][i] }); return b.canvas(); });
/* лес за курганом: две гряды елей тонут в дымке */
function woodsOut() {
  const w = 720, h = 360, b = new Buf(w, h), S = ramp('#54706f #64807b #789188 #8ea397 #a3b3a3 #b3bfaa'), hz = (r, k) => r.map(c => mix(c, hex('#7f988e'), k)), R = rng(451); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = vnoise(x / 90, y / 22, 452) * .7 + vnoise((x + w) / 40, y / 11, 453) * .3; b.d[y * w + x] = S[clamp(y / h * 6.2 + (n - .5) * 2.2 | 0, 0, 5)]; }
  const row = (n, lo, hi, r, sd, bark) => { for (let i = 0; i < n; i++) { const x = (i + R.range(.1, .9)) / n * w, H = R.range(lo, hi); for (const q of [x - w, x, x + w]) if (q > -90 && q < w + 90) fir(b, q, h + 6, H, sd + i, { r, bark, wide: .22, soft: 1 }); } };
  row(9, 230, 320, hz(HUE.teal, .72), 460, hz(HUE.wood, .74)); row(7, 160, 262, hz(HUE.pine, .46), 480, hz(HUE.wood, .5)); for (let x = 0; x < w; x++) { const t = 13 + vnoise(x / 21, 1, 454) * 10 + vnoise(x / 6, 2, 454) * 6; for (let j = 0; j < t; j++) b.set(x, h - 1 - j, mix(HUE.grass[j > t - 2 ? 5 : j > t - 6 ? 4 : 3], hex('#7f988e'), .3)); } return b.canvas();
}
function drawOut(mx, SX, SY, w, h) { const y = SY(-F0 + 4) - 360, c = VIEWS.out; if (!c || y > h || y + 360 < 0) return; if (y > 0) { g.fillStyle = '#54706f'; g.fillRect(0, 0, w, y + 1); } const o = (mx * .16 % c.width + c.width) % c.width; for (let x = -o; x < w; x += c.width) g.drawImage(c, farX(x), y); for (const [x, i] of TOPPINES) { const sx = SX(x) - 95; if (sx > -190 && sx < w) g.drawImage(topPine(i), sx, SY(-turfAt(x) + 4) - 300); } }
function buried(f, M) {
  const U = WORLD_UP; strata(f, M); moundTop(f, M); sunk(f, M, giantInRock(), 1018, U - 566, { k: .78, from: 12 }); sunk(f, M, serpentInRock(), 2596, U - 628, { k: .74, from: 12 }); sunk(f, M, robberHole(), 0, U - 566, { k: 1, from: 8 }); glim(50, F2 + 18, 70, '#ffb85a', .8, .2);
  for (const [k, x, h, s] of [['skull', 1330, 452], ['ring', 1396, 418], ['boot', 60, 334], ['urn', 34, 262], ['sword', 48, 188], ['skull', 1700, 640], ['shield', 1560, 690], ['axe', 1770, 720], ['amber', 1250, 742], ['skull', 1120, 806], ['sword', 1420, 760], ['urn', 1500, 640], ['skull', 2900, 470], ['shield', 3040, 520], ['axe', 3140, 450], ['ring', 2560, 640], ['skull', 2480, 610], ['sword', 2700, 700], ['urn', 2860, 660], ['amber', 3060, 640], ['skull', 700, -10], ['ring', 980, -26], ['boot', 1240, -20], ['urn', 300, -46], ['skull', 1560, -52], ['sword', 2100, -50], ['axe', 2560, -56], ['skull', 2900, -58], ['shield', 3080, -60]]) { const b = new Buf(34, 26); TRINKET[k](b); sunk(f, M, b, x - 14, U - h - 12, { k: k === 'amber' || k === 'ring' ? .5 : .74, from: 12 }); }
  turfTop(f, M);
}
LANDS.tomb.out = OUTSIDE;
