'use strict';
/* Утварь и мелочь, которую можно разнести в щепки. Каждая функция рисует предмет на Buf: x — середина, y — низ.
   Свет справа сверху, как у всего остального. */
const CLAY = ramp('#2a130c #472113 #6b3420 #8d4a2c #ad663c #c98a58 #e0b184'), IVORY = ramp('#3f392b #6b6248 #978c6a #bfb48e #ddd4b0 #efe8cb'), STRAW = ramp('#3b2c10 #5f4a1c #87692a #ab8a3c #ccab58 #e3cb82'), BURLAP = ramp('#2a2014 #433521 #5f4d31 #7d6845 #9a845b #b59f74');
/* цвет на круглом боку: v от −1 (слева) до 1 (справа), блик ближе к правому краю */
const roundTone = v => v < -.72 ? 0 : v < -.34 ? 1 : v < .16 ? 2 : v < .74 ? 3 : v < .9 ? 2 : 1;

const TARMARK = ['....1......', '....11.....', '...121...1.', '..1221..11.', '.11221..121', '.12222.1221', '11223211221', '12233221221', '12333322221', '12333332221', '.1233333211', '.1123333211', '..11222211.', '....1111...'];
function barrelArt(b, x, y, w, h, seed, o = {}) {
  const r = o.r || HUE.wood, m = HUE.iron, k0 = o.k ?? 2, n = 7; for (let j = 0; j < h; j++) { const u = j / (h - 1), hw = w / 2 * (.84 + .16 * Math.sin(u * Math.PI)), a = Math.round(x - hw), z = Math.round(x + hw), Y = y - 1 - j, hoop = Math.abs(u - .17) < .055 || Math.abs(u - .83) < .055 || h > 26 && (Math.abs(u - .38) < .03 || Math.abs(u - .62) < .03);
    for (let q = a; q < z; q++) { const v = (q + .5 - x) / hw, s = Math.asin(clamp(v, -1, 1)) / Math.PI + .5, i = Math.floor(s * n), f = s * n - i; let c; if (hoop) c = m[clamp(roundTone(v) + 1 + (Math.abs(v - .52) < .1 ? 1 : 0), 0, 5)]; else { c = k0 + roundTone(v) - 1 + (hash2(i, seed, 3) > .62 ? 1 : 0) + (vnoise(q / 2, Y / 9, seed) > .74 ? -1 : 0); if (f < .17) c = k0 - 2; c = r[clamp(c + 1, 0, 7)]; } b.set(q, Y, c); } }
  for (const u of [.17, .83]) { const yy = y - 1 - Math.round((u - .06) * (h - 1)); for (let q = Math.round(x - w * .42); q < x + w * .42; q++) b.set(q, yy + 1, r[0]); }
  /* крышка: видно чуть сверху */
  const ty = y - h, tw = w * .42; b.ellipse(x, ty, tw + 1, 2.8, r[1]); b.ellipse(x, ty - .4, tw, 2.2, r[clamp(k0 + 3, 0, 7)]); b.ellipse(x - .6, ty, tw - 1.6, 1.4, r[clamp(k0 + 1, 0, 7)]); for (const q of [-.4, 0, .4]) b.set(x + q * tw, ty, r[k0]);
  if (o.tar) { const t = ramp('#0a0908 #16130f #2a251e #4a4236'); for (let q = -tw; q < tw; q++) { const l = 2 + vnoise(q / 2.2, 1, seed) * 12 * (1 - Math.abs(q / tw) * .5) | 0; for (let j = 0; j < l; j++) b.set(x + q, ty + 1 + j, t[q > tw * .3 && q < tw * .6 ? 3 : j > l - 2 ? 1 : q > 0 ? 2 : 1]); } /* знак огня написан охрой прямо по клёпкам: сквозь него видны доски, на обручах он стёрт */
    const cx = Math.round(x) - 5, cy = Math.round(y - h * .74), rd = [0, hex('#7a2618'), hex('#a83c1f'), hex('#cf7431')]; TARMARK.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const q = +row[i]; if (!q) continue; const X = cx + i, Y = cy + j, was = b.get(X, Y), v = (X + .5 - x) / (w / 2); if (!was || vnoise(X / 1.7, Y / 1.7, seed + 4) > .86) continue; const dark = (was & 255) + (was >> 8 & 255) + (was >> 16 & 255) < 120; b.set(X, Y, mix(was, rd[q], dark ? .5 : .82 - Math.max(0, -v) * .25)); } }); }
}
function barrelDown(b, x, y, w, h, seed) { const r = HUE.wood, m = HUE.iron; for (let i = 0; i < w; i++) { const u = i / (w - 1), hw = h / 2 * (.86 + .14 * Math.sin(u * Math.PI)), X = Math.round(x - w / 2 + i), hoop = Math.abs(u - .16) < .05 || Math.abs(u - .84) < .05; for (let q = Math.round(y - h / 2 - hw); q < Math.round(y - h / 2 + hw); q++) { const v = (q + .5 - y + h / 2) / hw, s = Math.floor((v + 1) * 3), t = v < -.62 ? 6 : v < -.2 ? 5 : v < .3 ? 4 : v < .7 ? 3 : 2; b.set(X, q, hoop ? m[clamp(t - 1, 0, 5)] : r[clamp(t - ((v + 1) * 3 - s < .16 ? 2 : 0) - (vnoise(X / 9, q / 2, seed) > .72 ? 1 : 0), 0, 7)]); } } b.ellipse(x + w / 2 - 1, y - h / 2, 3.4, h * .43, r[2]); b.ellipse(x + w / 2 - .4, y - h / 2, 2.6, h * .36, r[5]); b.line(x + w / 2, y - h * .8, x + w / 2, y - h * .2, r[3]); }
/* ящик: рама, доски, раскос, видна крышка */
function crateArt(b, x, y, w, h, seed, o = {}) {
  const r = HUE.wood, a = Math.round(x - w / 2), t = y - h, n = Math.max(2, Math.round((h - 8) / 6)); b.rect(a, t, w, h, r[2]); for (let i = 0; i < n; i++) { const y0 = Math.round(t + 4 + i * (h - 8) / n), y1 = Math.round(t + 4 + (i + 1) * (h - 8) / n); b.rect(a + 3, y0, w - 6, y1 - y0 - 1, (px, py) => r[clamp(3 + (hash2(i, seed, 1) > .5 ? 1 : 0) + (py === y0 ? 1 : 0) - (vnoise(px / 8, py / 2, seed + i) > .72 ? 1 : 0), 0, 7)]); b.rect(a + 3, y1 - 1, w - 6, 1, r[1]); }
  const s = seed & 1 ? 1 : -1; b.poly([x - s * (w / 2 - 4), y - 3, x - s * (w / 2 - 8), y - 3, x + s * (w / 2 - 3), t + 4, x + s * (w / 2 - 7), t + 4], r[5]); b.line(x - s * (w / 2 - 4), y - 4, x + s * (w / 2 - 7), t + 4, r[6]); b.line(x - s * (w / 2 - 9), y - 4, x + s * (w / 2 - 3), t + 5, r[1]);
  for (const q of [a, a + w - 4]) { b.rect(q, t, 4, h, r[q === a ? 3 : 5]); b.rect(q, t, 1, h, r[q === a ? 2 : 5]); b.rect(q + 3, t, 1, h, r[q === a ? 1 : 6]); } b.rect(a, t, w, 4, r[5]); b.rect(a, t, w, 1, r[6]); b.rect(a, t + 3, w, 1, r[2]); b.rect(a, y - 4, w, 4, r[4]); b.rect(a, y - 4, w, 1, r[5]); b.rect(a, y - 1, w, 1, r[1]);
  b.poly([a + 2, t - 3, a + w - 2, t - 3, a + w, t, a, t], r[6]); b.rect(a + 2, t - 3, w - 4, 1, r[7]); for (const [q, v] of [[a, t], [a + w - 3, t], [a, y - 3], [a + w - 3, y - 3]]) { b.rect(q, v, 3, 3, HUE.iron[2]); b.set(q + 1, v + 1, HUE.iron[4]); }
  if (o.rune !== undefined) rune9(b, Math.round(x), Math.round(t + h / 2 - 3), o.rune, hex('#c7502e'));
}
/* кувшин по профилю: пары [высота, полуширина] */
const JUGS = [[[0, .5], [.08, .56], [.3, .92], [.55, 1], [.74, .8], [.86, .46], [.93, .44], [1, .62]], [[0, .42], [.12, .6], [.42, 1], [.66, .92], [.8, .55], [.9, .4], [1, .56]], [[0, .7], [.1, .8], [.5, 1], [.78, .94], [.88, .74], [1, .86]]];
function urnArt(b, x, y, w, h, seed, o = {}) {
  const r = o.r || CLAY, P = JUGS[(o.kind ?? seed) % 3], at = u => { let i = 0; while (i < P.length - 2 && P[i + 1][0] < u) i++; const [a, p] = P[i], [z, q] = P[i + 1]; return lerp(p, q, smooth((u - a) / (z - a || 1))); }, band = o.band ?? seed % 3;
  for (let j = 0; j < h; j++) { const u = j / (h - 1), hw = w / 2 * at(u), Y = y - 1 - j; for (let q = Math.round(x - hw); q < Math.round(x + hw); q++) { const v = (q + .5 - x) / hw; let c = roundTone(v) + 1 + (Math.abs(v - .5) < .14 && u > .3 && u < .8 ? 1 : 0) + (vnoise(q / 4, Y / 4, seed) > .74 ? -1 : 0), col = r[clamp(c, 0, 6)]; const s = Math.asin(clamp(v, -1, 1)) * 5; if (band === 0 && Math.abs(u - .55 - Math.abs((s + 20) % 1 - .5) * .16) < .035) col = mix(col, hex('#efe0b4'), .6); if (band === 1 && (Math.abs(u - .46) < .02 || Math.abs(u - .64) < .02 || u > .49 && u < .61 && (s + 20) % 1 < .3)) col = mix(col, hex('#1d1512'), .62); if (band === 2 && Math.abs(u - .6) < .05) col = mix(col, hex('#2f5b63'), .75); b.set(q, Y, col); } }
  const ty = y - h, tw = w / 2 * P[P.length - 1][1]; b.ellipse(x, ty, tw + .6, 1.8, r[5]); b.ellipse(x, ty, tw - .8, 1, hex('#120a07')); if (o.ears) for (const s of [-1, 1]) { const X = x + s * w * .4; b.path([X, y - h * .82, X + s * 4, y - h * .74, X + s * 3, y - h * .56], r[s > 0 ? 4 : 2], 2); }
}
function sackArt(b, x, y, w, h, seed) { const r = BURLAP; for (let j = 0; j < h; j++) { const u = j / (h - 1), hw = w / 2 * (u < .72 ? Math.sqrt(1 - Math.pow((u - .3) / .78, 2)) * 1.02 : lerp(.62, .34, (u - .72) / .14)) * (u > .86 ? .7 + (u - .86) * 3 : 1), Y = y - 1 - j; for (let q = Math.round(x - hw); q < Math.round(x + hw); q++) { const v = (q + .5 - x) / hw, f = Math.sin(v * 5 + u * 4 + seed); b.set(q, Y, r[clamp(roundTone(v) + 1 + (f > .72 ? 1 : f < -.72 ? -1 : 0) + ((q + Y) % 3 === 0 && vnoise(q / 5, Y / 5, seed) > .56 ? -1 : 0), 0, 5)]); } } b.rect(Math.round(x - w * .16), y - Math.round(h * .85), Math.round(w * .34), 2, hex('#a08a58')); b.rect(Math.round(x + w * .12), y - Math.round(h * .85), 2, 5, hex('#c0aa70')); }
/* поленница: торцами к нам */
function logsArt(b, x, y, seed, o = {}) { const w = HUE.wood, R = rng(seed), at = o.big ? [[-17, 0], [0, 0], [17, 0], [-9, 1], [9, 1], [0, 2]] : [[-9, 0], [9, 0], [0, 1]]; for (const [dx, lv] of at) { const q = R.range(7.6, 9), cx = x + dx, cy = y - 8 - lv * 14; b.ellipse(cx, cy, q, q, w[1]); b.ellipse(cx + .4, cy - .4, q - 1, q - 1, w[3]); b.ellipse(cx + .6, cy - .4, q - 2.2, q - 2.2, w[6]); b.ellipse(cx + .4, cy, q - 3.4, q - 3.4, w[5]); b.ellipse(cx + .4, cy, q - 4.8, q - 4.8, w[6]); b.ellipse(cx + .2, cy, 1.6, 1.6, w[4]); b.line(cx, cy, cx + R.range(-5, 5), cy + R.range(-5, 5), w[2]); b.path([cx - q * .6, cy - q * .75, cx, cy - q, cx + q * .6, cy - q * .75], HUE.moss[2]); } }
/* плетень: колья, две жерди, одна перекошена */
function fenceArt(b, x, y, w, h, seed) {
  const r = HUE.wood, R = rng(seed), n = 3, a = x - w / 2; for (const [u, sl] of [[.4, R.range(-2, 2)], [.74, R.range(-4, 3)]]) { const y0 = y - h * u; b.poly([a - 2, y0 - sl, a + w + 2, y0 + sl, a + w + 2, y0 + sl + 4, a - 2, y0 - sl + 4], r[4]); b.line(a - 2, y0 - sl, a + w + 2, y0 + sl, r[6]); b.line(a - 2, y0 - sl + 3, a + w + 2, y0 + sl + 3, r[2]); }
  for (let i = 0; i < n; i++) { const X = Math.round(a + 3 + i * (w - 9) / (n - 1)), t = Math.round(y - h * R.range(.92, 1.08)), l = R.range(-1.4, 1.4); for (let q = 0; q < y - t; q++) { const c = X + Math.round(l * q / h), k = q > y - t - 4 ? Math.max(1, Math.round((y - t - q) * 1.1)) : 4; for (let e = 0; e < k; e++) b.set(c + e + (4 - k) / 2, y - 1 - q, r[clamp((e === 0 ? 2 : e === k - 1 ? 6 : 4) - (vnoise(e, q / 7, X) > .76 ? 1 : 0), 0, 7)]); } b.rect(X - 1, Math.round(y - h * .74), 6, 1, hex('#a08a58')); b.rect(X - 1, Math.round(y - h * .74) + 2, 6, 1, hex('#8a7446')); b.set(X + 1, t + 3, HUE.moss[3]); b.set(X, t + 5, HUE.moss[2]); }
}
/* соломенный воин: на нём пробуют клинок */
function dummyArt(b, x, y, seed = 3) {
  const w = HUE.wood, s = STRAW, k = BURLAP, m = HUE.iron, R = rng(seed); stud(b, x - 2, y - 20, y, 5, 4); b.poly([x - 9, y, x - 2, y - 7, x + 3, y - 7, x + 10, y], w[3]); b.line(x - 9, y - 1, x - 2, y - 8, w[5]); b.rect(x - 17, y - 38, 34, 4, w[4]); b.rect(x - 17, y - 38, 34, 1, w[6]);
  for (let i = 0; i < 44; i++) { const e = i & 1 ? 1 : -1, px = x + e * R.range(12, 18), py = y - 36 + R.range(-3, 3); quill(b, px, py, (e > 0 ? 0 : Math.PI) + R.range(-.8, .8), R.range(3, 6), 1.6, s[R.int(1, 4)]); }
  for (let j = 0; j < 25; j++) { const u = j / 24, hw = lerp(7.6, 9.6, u) * (u < .12 ? .8 + u : 1), Y = y - 18 - j; for (let q = Math.round(x - hw); q < Math.round(x + hw); q++) { const v = (q + .5 - x) / hw; b.set(q, Y, k[clamp(roundTone(v) + 1 + (vnoise(q / 3, Y / 3, 5) > .68 ? 1 : 0) - ((q + Y) % 4 === 0 ? 1 : 0), 0, 5)]); } }
  for (let i = 0; i < 26; i++) quill(b, x + R.range(-8, 8), y - 19, Math.PI / 2 + R.range(-.5, .5), R.range(4, 9), 1.8, s[R.int(1, 5)]); for (const q of [27, 34]) { b.rect(x - 9, y - q, 19, 1, hex('#8a7446')); b.rect(x - 9, y - q + 1, 19, 1, hex('#4a3c22')); } b.path([x - 5, y - 40, x + 6, y - 24], hex('#2b1c10')); b.path([x - 3, y - 41, x + 1, y - 35], s[4], 2);
  b.ellipse(x + .5, y - 47, 6.4, 6, k[2]); b.ellipse(x + 1.6, y - 48, 4.8, 4.4, k[4]); for (const e of [-3, 3]) { b.line(x + e - 1, y - 48, x + e + 1, y - 46, hex('#1a120b')); b.line(x + e + 1, y - 48, x + e - 1, y - 46, hex('#1a120b')); } b.path([x - 3, y - 43, x, y - 42, x + 3, y - 43], hex('#1a120b')); b.ellipse(x, y - 52, 7, 3.6, m[2]); b.ellipse(x + 1, y - 53, 5.4, 2.8, m[4]); b.rect(x - 9, y - 51, 19, 2, m[3]); b.rect(x + 2, y - 51, 6, 1, m[5]);
  b.ellipse(x - 15, y - 33, 7, 8, w[2]); b.ellipse(x - 14.6, y - 33, 6, 7, hex('#7a2a1c')); b.ellipse(x - 14, y - 33.6, 3.6, 4.6, hex('#9c3d26')); b.ellipse(x - 14.4, y - 33, 2, 2, m[4]); b.line(x - 18, y - 38, x - 11, y - 29, hex('#2b120c')); b.line(x - 17, y - 29, x - 13, y - 35, hex('#2b120c'));
}
/* стойка с оружием */
function rackArt(b, x, y) {
  const w = HUE.wood, m = HUE.iron; for (const [px, h, k] of [[-13, 42, 0], [-5, 46, 1], [4, 40, 2], [12, 44, 0]]) { const X = x + px, l = 3; b.path([X, y - 2, X + l, y - h], w[5], 2); b.path([X, y - 2, X + l, y - h], w[3]); const tx = X + l, ty = y - h; if (k === 0) { b.poly([tx - 3, ty + 2, tx + .5, ty - 10, tx + 4, ty + 2], m[2]); b.poly([tx + .5, ty + 2, tx + .5, ty - 10, tx + 4, ty + 2], m[4]); b.set(tx + .5, ty - 9, m[5]); } else if (k === 1) { b.poly([tx, ty - 3, tx + 9, ty - 7, tx + 11, ty + 2, tx + 8, ty + 9, tx, ty + 5], m[3]); b.path([tx + 9, ty - 7, tx + 11, ty + 2, tx + 8, ty + 9], m[5], 2); b.rect(tx - 1, ty - 4, 4, 10, m[2]); } else { b.rect(tx - 5, ty - 4, 12, 8, HUE.carve[4]); b.rect(tx - 5, ty - 4, 12, 1, HUE.carve[7]); b.rect(tx + 5, ty - 4, 2, 8, HUE.carve[6]); b.rect(tx - 5, ty + 3, 12, 1, HUE.carve[1]); } }
  for (const h of [12, 28]) { b.rect(x - 21, y - h, 42, 4, w[4]); b.rect(x - 21, y - h, 42, 1, w[6]); b.rect(x - 21, y - h + 3, 42, 1, w[1]); } for (const q of [-22, 18]) stud(b, x + q, y - 34, y, 4, 4); b.ellipse(x + 1, y - 13, 8.4, 8.4, w[2]); b.ellipse(x + 1.4, y - 13.4, 7.4, 7.4, hex('#2b5061')); b.poly([x + 1, y - 13, x - 5, y - 18, x + 1, y - 21, x + 7, y - 18], hex('#c7a24a')); b.poly([x + 1, y - 13, x - 5, y - 8, x + 1, y - 5, x + 7, y - 8], hex('#a8843a')); b.ellipse(x + 1.2, y - 13.2, 2.6, 2.6, m[3]); b.ellipse(x + 1.8, y - 13.8, 1.3, 1.3, m[5]);
}
/* фонарь на столбе: кованая клетка на кронштейне. Огонёк рисуется живым */
function lampArt(b, x, y, h, dir = 1) {
  const w = HUE.wood, m = HUE.iron; b.poly([x - 6, y, x - 3, y - 6, x + 4, y - 6, x + 7, y], HUE.carve[3]); b.rect(x - 3, y - 6, 7, 1, HUE.carve[6]); stud(b, x - 2, y - h, y - 5, 5, 4); b.path([x, y - h + 5, x + dir * 13, y - h + 2], m[2], 2); b.path([x, y - h + 4, x + dir * 13, y - h + 1], m[4]); b.path([x, y - h + 14, x + dir * 8, y - h + 4], m[2]); b.poly([x - 4, y - h, x + .5, y - h - 5, x + 5, y - h], w[5]);
  const lx = x + dir * 13, ly = y - h + 5; b.rect(lx, ly - 3, 1, 3, m[3]); b.poly([lx - 5, ly + 4, lx, ly, lx + 1, ly, lx + 6, ly + 4], m[2]); b.rect(lx - 4, ly + 4, 9, 1, m[4]); b.rect(lx - 4, ly + 5, 9, 9, hex('#5a3a16')); b.rect(lx - 3, ly + 6, 7, 7, hex('#c98a34')); for (const q of [-4, 0, 4]) b.rect(lx + q, ly + 5, 1, 9, m[q > 0 ? 4 : 2]); b.rect(lx - 5, ly + 14, 11, 2, m[2]); b.rect(lx - 5, ly + 14, 11, 1, m[4]); b.set(lx, ly + 16, m[3]);
}
/* светец: кованая тренога с пятью свечами */
function candelaArt(b, x, y, h) { const m = HUE.iron, wx = ramp('#8f8360 #b9ab84 #d9cda4 #efe6c4'); b.path([x - 7, y - 1, x, y - 9, x + 7, y - 1], m[2], 2); b.path([x, y - 9, x + 7, y - 1], m[4]); b.rect(x - 1, y - h + 6, 3, h - 13, m[2]); b.rect(x + 1, y - h + 6, 1, h - 13, m[4]); b.ellipse(x + .5, y - h * .5, 2.6, 2, m[3]); b.path([x - 11, y - h + 4, x - 9, y - h + 9, x, y - h + 11, x + 10, y - h + 9, x + 12, y - h + 4], m[2], 2); b.path([x, y - h + 10, x + 10, y - h + 8, x + 12, y - h + 3], m[4]); for (const [d, t, l] of [[-11, 4, 6], [-6, 8, 5], [0, 7, 8], [7, 8, 6], [12, 4, 5]]) { b.rect(x + d - 2, y - h + t, 5, 2, m[3]); b.rect(x + d - 1, y - h + t - l, 3, l, wx[1]); b.rect(x + d + 1, y - h + t - l, 1, l, wx[3]); b.set(x + d - 1, y - h + t + 2, wx[2]); } }
/* чаша с углями: на каменной ноге */
function bowlArt(b, x, y, o = {}) {
  const m = HUE.iron, r = HUE.carve, H = o.h || 26; if (o.stone) { b.rect(x - 9, y - 5, 19, 5, r[4]); b.rect(x - 9, y - 5, 19, 1, r[7]); b.rect(x - 9, y - 5, 5, 5, r[2]); b.poly([x - 5, y - 5, x - 3, y - H + 9, x + 4, y - H + 9, x + 6, y - 5], r[4]); b.poly([x - 5, y - 5, x - 3, y - H + 9, x - 1, y - H + 9, x - 1, y - 5], r[2]); b.rect(x + 3, y - H + 9, 1, H - 14, r[6]); } else { for (const s of [-1, 1]) { b.path([x + s * 9, y - 1, x + s * 3, y - H + 9], m[s < 0 ? 1 : 3], 2); } b.path([x, y - 1, x, y - H + 9], m[2], 2); b.rect(x - 6, y - 10, 13, 1, m[2]); b.path([x + 10, y - 1, x + 4, y - H + 9], m[4]); }
  for (let j = 0; j < 9; j++) { const hw = 13.5 * Math.sqrt(1 - Math.pow(j / 9.4, 2)); for (let q = Math.round(x - hw); q < Math.round(x + hw); q++) { const v = (q + .5 - x) / hw; b.set(q, y - H + j, m[clamp(roundTone(v) + 1 + (j < 2 ? 1 : 0), 0, 5)]); } } b.rect(x - 14, y - H - 1, 29, 2, m[3]); b.rect(x - 2, y - H - 1, 14, 1, m[5]); for (let i = 0; i < 9; i++) { const q = x - 9 + i * 2.2; b.ellipse(q, y - H - 2 - Math.sin(i / 8 * Math.PI) * 2, 1.8, 1.6, pickHash(i, ['#3a1a10', '#7a2c12', '#c2521c', '#26130d'])); }
}
const pickHash = (i, a) => hex(a[hash2(i, 7, 3) * a.length | 0]);
/* груда костей */
function bonesArt(b, x, y, seed) { const R = rng(seed), r = IVORY; for (let i = 0; i < 11; i++) { const px = x + R.range(-11, 11), py = y - 2 - R.range(0, 5) * (1 - Math.abs(px - x) / 13), a = R.range(-.6, .6), l = R.range(4, 7), dx = Math.cos(a) * l, dy = Math.sin(a) * l * .6; b.line(px - dx, py - dy, px + dx, py + dy, r[1], 2); b.line(px - dx, py - dy - 1, px + dx, py + dy - 1, r[R.int(3, 4)]); for (const s of [-1, 1]) b.rect(px + dx * s - 1, py + dy * s - 1, 3, 2, r[3]); } skull(b, x - 5, y - 8); skull(b, x + 5, y - 6); if (seed & 1) skull(b, x, y - 13); for (let i = -11; i < 12; i++) if (hash2(i, seed, 2) > .4) b.set(x + i, y - 1, r[1]); }
/* дождевики: лопаются облаком спор */
function puffArt(b, x, y, seed) { const R = rng(seed), r = ramp('#3d3626 #6d6146 #9b8d68 #c6b98f #e6dcb8'); for (const [dx, s] of [[-8, 4.4], [6, 6.2], [-1, 5], [12, 3.2]]) { const X = x + dx + R.range(-1, 1), t = y - s * 1.5; b.rect(X - s * .35, y - s * .9, s * .8, s * .9, r[1]); b.ellipse(X, t, s, s * .86, r[1]); b.ellipse(X + s * .14, t - s * .1, s * .84, s * .7, r[2]); b.ellipse(X + s * .3, t - s * .26, s * .56, s * .46, r[3]); b.ellipse(X + s * .4, t - s * .4, s * .26, s * .2, r[4]); b.set(X, t - s * .84, r[0]); for (let i = 0; i < 3; i++) b.set(X - s * .3 + i * s * .3, t + s * .2, r[1]); } }
/* паутина в углу: dir — куда от угла тянется */
function webArt(b, x, y, dir, s) { const c = rgb(196, 204, 196, 120), d = rgb(210, 216, 206, 70), n = 5, A = i => { const a = i / (n - 1) * Math.PI / 2; return [x + dir * Math.cos(a) * s, y + Math.sin(a) * s]; }; for (let i = 0; i < n; i++) { const [X, Y] = A(i); b.line(x, y, X, Y, c); } for (const k of [.32, .56, .8]) for (let i = 0; i + 1 < n; i++) { const [ax, ay] = A(i), [bx, by] = A(i + 1), p = [lerp(x, ax, k), lerp(y, ay, k)], q = [lerp(x, bx, k), lerp(y, by, k)], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; b.path([...p, lerp(m[0], x, .1), lerp(m[1], y, .1), ...q], d); } }
/* лебёдка: барабан с канатом на козлах */
function winchArt(b, x, y) { const w = HUE.wood, m = HUE.iron; for (const s of [-1, 1]) { b.path([x + s * 12, y - 1, x + s * 7, y - 24], w[s < 0 ? 3 : 5], 4); b.path([x + s * 12 + 1, y - 1, x + s * 7 + 1, y - 24], w[s < 0 ? 5 : 6]); } b.rect(x - 12, y - 6, 25, 3, w[3]); b.rect(x - 12, y - 6, 25, 1, w[5]); b.rect(x - 11, y - 22, 23, 11, w[2]); for (let i = 0; i < 10; i++) { b.rect(x - 10 + i * 2, y - 23, 2, 13, hex(i & 1 ? '#a8915a' : '#7d6a40')); b.rect(x - 10 + i * 2, y - 23, 2, 2, hex('#cdb67c')); b.rect(x - 10 + i * 2, y - 12, 2, 2, hex('#4a3c22')); } b.path([x + 12, y - 17, x + 17, y - 17, x + 17, y - 25, x + 21, y - 25], m[3], 2); b.rect(x + 19, y - 27, 5, 4, w[5]); }

/* ---------- огонь ---------- */
/* несколько языков: волна бежит по ним вверх, кончики отрываются и гаснут. Петля кадров рисуется заранее */
/* Живое пламя: языки считаются заново каждый кадр, без заготовленных картинок. Подошва круглая, поэтому огонь стоит в чаше, а не обрезан линейкой.
   at(o, k) — холст языка у точки o (соседние костры не дышат в такт), k — насколько разгорелся; put — поставить подошвой в точку */
class Fire {
  constructor(w, h, seed, pal = Fire.pal) { const R = rng(seed); Object.assign(this, { w, h, pal, t: 0, n: 0, slots: new Map() }); this.T = [[0, .62, .9, 1], [-.44, .42, .56, 1.7], [.42, .44, .64, 1.3], [-.2, .36, .76, 2.1], [.2, .34, .7, 1.1]].map(([x, r, l, m]) => ({ x, r, l, m, a: R(), b: R(), p: R() })); }
  step(dt) { this.t += dt; this.n++; }
  at(o = 0, k = 1) {
    const id = Math.abs(Math.round(o * 14)) % 7, q = k >= 1 ? 12 : Math.max(2, Math.round(k * 12)), key = id * 16 + q; let s = this.slots.get(key); if (!s) this.slots.set(key, s = { b: new Buf(this.w, this.h), cv: document.createElement('canvas'), n: -1 });
    if (s.n !== this.n) { s.n = this.n; this.paint(s.b.clear(), this.t * .7 + id * 3.71, q / 12); s.b.canvas(s.cv); } return s.cv;
  }
  put(x, y, o, k) { g.drawImage(this.at(o, k), Math.round(x) - (this.w >> 1), Math.round(y) - this.h); }
  paint(b, t, k) {
    const { w, h, pal } = this, wave = (m, p) => Math.sin(TAU * (t * m + p)), hw = w / 2, gust = .1 * wave(.23, .1) + .07 * wave(.61, .4), L = this.T.map(q => q.l * k * (1 + .13 * wave(q.m, q.a) + .08 * wave(q.m * 2.3, q.b))), W = .55 + .45 * k, C = [0, 0, 0, 0, 0], R = [0, 0, 0, 0, 0], E = [0, 0, 0, 0, 0];
    for (let y = 0; y < h; y++) { const j = h - 1 - y, v = (j + .5) / h, foot = j < 3 ? Math.sqrt(1 - ((3 - j) / 3.7) ** 2) : 1; let any = 0; for (let i = 0; i < 5; i++) { const q = this.T[i], s = v / L[i]; if (s >= 1) { R[i] = 0; continue; } any = 1; C[i] = (q.x * (1 - v * .5) * W + .3 * v * wave(-q.m, q.p + v * 1.15) + gust * v * v) * foot; R[i] = q.r * W * Math.pow(1 - s, .72) * (.7 + .3 * smooth(s * 6)) * foot; E[i] = 1.08 - s * .72; }
      if (any) for (let x = 0; x < w; x++) { const u = (x + .5 - hw) / hw; let f = 0; for (let i = 0; i < 5; i++) if (R[i]) { const e = (1 - Math.abs(u - C[i]) / R[i]) * E[i]; if (e > f) f = e; } if (f > 0) b.d[y * w + x] = pal[f > .8 ? 5 : f > .62 ? 4 : f > .42 ? 3 : f > .2 ? 2 : f > .05 ? 1 : 0]; } }
    /* оторвавшиеся лоскутки */
    for (let i = 0; i < 3; i++) { const q = (t * .9 + i / 3) % 1, e = (1 - q) * w * .075 * k, x = hw + (i - 1) * w * .2 + Math.sin(TAU * (q + i * .3)) * 1.5 + gust * hw, y = h * (1 - k * (.7 + q * .27)) + 1; if (e > .5) { b.ellipse(x, y, Math.max(.6, e * .7), e + .5, pal[q > .55 ? 0 : 1]); if (q < .4) b.set(x, y, pal[3]); } }
    return b;
  }
}
Fire.pal = [hex('#8f2a10'), hex('#c9481a'), hex('#ec7c24'), hex('#fbb044'), hex('#ffdc82'), hex('#fff5cc')];
const fireBig = new Fire(28, 40, 5), fireSm = new Fire(17, 24, 11), fireMid = new Fire(26, 27, 19);
const stepFires = dt => { for (const f of [fireBig, fireSm, fireMid, fireCold, fireWee, fireTip, fireWide, fireDead, fireDeadWee]) f.step(dt); };

/* ---------- холодный огонь ---------- */
const FROST = [hex('#0d3a5a'), hex('#17648c'), hex('#2f9cc8'), hex('#7fd4ec'), hex('#c4f4fa'), hex('#f2ffff')], FROSTY = FROST.slice(1), CHILLF = '#6fc8ec', fireCold = new Fire(17, 24, 77, FROST), fireWee = new Fire(11, 15, 3, FROST), /* язычок одной свечи */ fireTip = new Fire(5, 9, 8, FROST), fireWide = new Fire(30, 31, 41, FROST);
/* Огонь вдоль кромки: языки растут каждый в свой срок, тянутся вверх, отрываются и гаснут. top(x) — откуда они встают (y), k(x) — сила в этом месте */
function flameBed(b, x0, x1, top, k, t, o = {}) {
  const { pal = FROST, step = 6, h = 30, r = 6.4, seed = 5, under = 7, sway = .1, i0 = 0 } = o, n = Math.ceil((x1 - x0) / step), F = b.fl && b.fl.length === b.d.length ? b.fl.fill(0) : b.fl = new Float32Array(b.d.length);
  for (let i = -1; i <= n; i++) for (let m = 0; m < 2; m++) {
    const a = hash2(i + i0, 7 + m, seed), c = hash2(i + i0, 19 + m, seed), life = .62 + a * .5, q = (t / life + c + m * .5) % 1, turn = Math.floor(t / life + c + m * .5), j = hash2(i + i0, turn, seed + m), x = x0 + (i + .5 + (j - .5) * .9) * step, e = k(x); if (e < .04) continue;
    const grow = q < .45 ? smooth(q / .45) : 1, fade = q > .62 ? (q - .62) / .38 : 0, L = h * e * (.42 + .58 * j * j + .16 * a) * grow, R = r * (.72 + .5 * c) * (.45 + .55 * e) * (1 - fade * .55), base = top(x), low = fade * L * .62, ph = j * TAU, lean = (j - .5) * .5;
    for (let v = low > 1 ? low | 0 : -under; v < L; v++) {
      const s = Math.max(0, v) / L, wide = fade && v < low + 4 ? Math.sqrt(clamp((v - low + 1) / 5, 0, 1)) : 1, rr = R * Math.pow(1 - s, .78) * wide, cx = x + v * lean + Math.sin(t * 7.5 - v * .24 + ph) * v * sway; if (rr < .4) continue; const y = Math.round(base - 1 - v), heat = (1.12 - s * .78) * (1 - fade * .45);
      if (y < 0 || y >= b.h) continue; for (let xx = Math.max(0, Math.ceil(cx - rr - .5)); xx <= cx + rr - .5 && xx < b.w; xx++) { const f = (1 - Math.abs(xx + .5 - cx) / rr) * heat, p = y * b.w + xx; if (f > F[p]) F[p] = f; }
    }
  }
  for (let x = 0; x < b.w; x++) for (let y = Math.min(b.h, Math.round(top(x))) - 1; y >= 0; y--) { const f = F[y * b.w + x]; if (f > 0) b.d[y * b.w + x] = pal[f > .82 ? 5 : f > .62 ? 4 : f > .4 ? 3 : f > .17 ? 2 : f > .05 ? 1 : 0]; }
  return b;
}
/* блуждающая душа: круглая капля света с длинным языком, который отстаёт от полёта. o: r — тело, len — язык, lean — снос кончика, face — [куда смотрит x, y, открыты ли глаза] */
function soulArt(b, X, Y, o) {
  const { r, len, lean = 0, t, pal = FROST } = o, top = r + len; let cx = X; for (let y = Math.floor(Y - top); y <= Y + r; y++) {
    const e = Y - y - .5; let hw, s = 0; if (e < 0) hw = Math.sqrt(Math.max(0, r * r - e * e)); else { s = e / top; hw = r * Math.pow(Math.max(0, 1 - s), .82) * (1 + .16 * Math.sin(t * 9 - s * 8) * s * 2); } if (hw < .4) continue; cx = X + lean * Math.pow(s, 1.35) + Math.sin(t * 6.4 - s * 5.4) * 1.9 * s;
    for (let x = Math.round(cx - hw); x < Math.round(cx + hw); x++) { const d = (1 - Math.abs(x + .5 - cx) / hw) * hw / r * 1.3; b.set(x, y, pal[d < .16 ? 1 : d < .38 ? 2 : d < .72 || s > .62 ? 3 : 4]); }
  }
  /* искра отрывается от кончика */
  { const q = (t * 1.15) % 1, x = X + lean * (1 + q * .5) + Math.sin(t * 5) * 1.6; if (q < .8) b.rect(x, Y - top - 1 - q * 6, 1, q < .35 ? 2 : 1, pal[q < .4 ? 3 : 2]); }
  b.ellipse(X + .5, Y + r * .16, r * .56, r * .5, pal[5]); if (o.face) { const [fx, fy, open] = o.face, ex = Math.round(X + fx), ey = Math.round(Y - 1 + fy); for (const d of [-2, 1]) b.rect(ex + d, ey + (open ? 0 : 1), 1, open ? 2 : 1, hex('#0f3a56')); }
  return b;
}

