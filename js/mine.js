'use strict';
/* Рудник цвергов: карта. Штольня у поверхности; под ней Великий раскоп — пещера в четыре яруса с водяным колесом; слева забои и казарма,
   справа самоцветный грот, откатка, толчея и плавильня, в глубине — кузня Брокка. Порода в разрезе слоистая: пласты, сбросы, жилы руды. */

const M0 = 760, M1 = 560, M2 = 360, MS = 196, M3 = 150, M4 = 40, MINEW = 3770, MINEUP = 1110, MINELOW = 110;
const MINE = {
  rock: ramp('#120d0b #1f1612 #30231b #453327 #5d4735 #785e48 #957a5e #b69c7c'),
  stone: ramp('#14100f #231c19 #362b26 #4d3e36 #67554a #827062 #a08d7a #c4b298'),
  far: ramp('#0d0a0a #161110 #221a18 #302521 #41332c #574539 #6f5a4a #8a725e'),
  copper: ramp('#2a130c #562716 #8a4524 #bd6a34 #e39a55 #f8cf90'), rust: ramp('#1f3a34 #356056 #56897a #86b3a0'),
  gem: ramp('#0c2a30 #14505a #1f8088 #4cbcb8 #a4f0e0 #f0fffa'), amber: ramp('#3a1a06 #7a3a0c #c46a18 #f0a83a #ffe08a #fffbe0'), violet: ramp('#1e1230 #3a2260 #64409a #9a72cc #d0b0f0 #f8f0ff'),
  deep: hex('#0b0807'), lamp: '#ffb45c', hot: '#ff7a2c', cold: '#a9c8d8', teal: '#5fd8cc',
};
/* пути: верхний — от раскопа через грот в откаточный ход, нижний — от стрелки задним ходом в плавильню */
const RAILA = floorLine('raila', [[1330, M0], [1540, 758], [1700, 742], [1880, 716], [2010, 700], [2216, 686], [2600, 666], [2874, 652], [3000, 644], [3050, 650], [3104, 666]]);
const RAILB = floorLine('railb', [[2330, 430], [2450, 432], [2600, 446], [2740, 484], [2874, 556], [2950, 616], [3000, 644]]);
/* нижний ярус: забой, дно раскопа с прудом и ступени к толчее */
const LOWWAY = floorLine('low', [[60, M4], [936, M4], [976, 14], [1214, 14], [1250, M4], [1268, M4], [1415, M3], [1504, M3]], [{ x0: 1268, x1: 1415, h0: M4, h1: M3, w: 8 }]);

/* ---------- палаты ---------- */
const MINEROOMS = [
  HALL('adit', 30, 572, M0, x => Math.min(M0 + 88 + Math.max(0, x - 40) * .4, 852 + (fbm(x / 46, 3, 905, 2) - .5) * 16), { skin: 'lode', open: 'r', name: 'ШТОЛЬНЯ', air: AIRT('#b2a488', .52) }),
  HALL('delve', 590, 1490, LOWWAY.at, x => 976 + (fbm(x / 74, 2, 931, 3) - .5) * 52 - Math.pow(Math.abs(x - 1040) / 450, 5) * 96, { skin: 'lode', open: 'lr', name: 'ВЕЛИКИЙ РАСКОП', short: ['ВЕЛИКИЙ', 'РАСКОП'], cam: -8, air: AIRT('#a39484', .7) }),
  HALL('den', 60, 184, M1, x => M1 + 66 + (vnoise(x / 23, 1, 906) - .5) * 14, { skin: 'lode', open: '', air: AIRT('#a08c60', .86) }),
  HALL('vein', 200, 572, M1, x => M1 + 104 + 22 * Math.sin((x - 200) / 372 * Math.PI) + (fbm(x / 38, 4, 907, 3) - .5) * 26, { skin: 'lode', open: 'r', name: 'РУДНАЯ ЖИЛА', short: ['РУДНАЯ', 'ЖИЛА'], air: AIRT('#a88e6c', .82) }),
  HALL('bunk', 60, 572, M2, M2 + 120, { skin: 'hall', open: 'r', name: 'КАЗАРМА', air: AIRT('#a8906e', .82) }),
  HALL('sump', 60, 572, M4, x => M4 + 104 + (fbm(x / 44, 5, 908, 3) - .5) * 30, { skin: 'lode', open: 'r', name: 'ЗАТОПЛЕННЫЙ ЗАБОЙ', short: ['ЗАТОПЛЕННЫЙ', 'ЗАБОЙ'], air: AIRT('#7f9296', .84) }),
  HALL('grot', 1504, 2200, M2, x => RAILA.at(x) + 104 + 34 * Math.sin((x - 1504) / 696 * Math.PI) + (fbm(x / 58, 6, 909, 3) - .5) * 40, { skin: 'gem', open: 'l', name: 'САМОЦВЕТНЫЙ ГРОТ', short: ['САМОЦВЕТНЫЙ', 'ГРОТ'], cam: 10, air: AIRT('#8fa3a8', .74) }),
  HALL('haul', 2216, 3110, x => x < 2874 ? RAILA.at(x) : x < 3000 ? RAILB.at(x) : RAILA.at(x), x => RAILA.at(x) + 92 + (fbm(x / 40, 7, 910, 2) - .5) * 18, { skin: 'lode', open: 'l', name: 'ОТКАТОЧНЫЙ ХОД', short: ['ОТКАТОЧНЫЙ', 'ХОД'], air: AIRT('#9a8770', .84) }),
  HALL('stamp', 1504, 2200, M3, M3 + 142, { skin: 'hall', open: 'lr', name: 'ТОЛЧЕЯ', air: AIRT('#99897a', .84) }),
  HALL('melt', 2216, 2860, M3, x => 548 + 74 * smooth((x - 2540) / 230), { skin: 'hall', open: 'lr', name: 'ПЛАВИЛЬНЯ', cam: -6, air: AIRT('#b08a70', .8) }),
  HALL('fore', 2874, 3140, M3, M3 + 158, { skin: 'hall', open: 'lr', name: 'ДВОР КУЗНИ', short: ['ДВОР', 'КУЗНИ'], air: AIRT('#a28c78', .82) }),
  HALL('forge', 3140, 3716, M3, x => 276 + 164 * Math.sqrt(Math.max(0, 1 - ((x - 3428) / 296) ** 2)), { skin: 'hall', open: 'l', air: AIRT('#b48f78', .8) }),
  /* новые палаты дописываются в конец: места прежних не сдвигаются */
  HALL('saws', 60, 572, MS, x => MS + 126 + (fbm(x / 40, 8, 912, 2) - .5) * 9, { skin: 'lode', open: 'r', name: 'ЛЕСОПИЛКА', air: AIRT('#ac946c', .82) }),
];
const mineRoom = id => MINEROOMS.find(r => r.id === id);
/* уступы ярусов в раскопе: x0, x1, верх, толщина слева и справа */
const TERRACE = [[590, 760, M0, 96, 24], [590, 776, M1, 78, 20], [590, 776, M2, 70, 18], [590, 776, MS, 56, 17], [1330, 1490, M0, 24, 96], [1370, 1490, M2, 20, 66]];
/* проёмы: x0, x1, низ, верх, чей, скошены ли углы */
const SHAFTX = [334, 386];
const MINECUTS = [[572, 590, M0, M0 + 82, 'adit', 1], [572, 590, M1, M1 + 74, 'vein', 1], [572, 590, M2, M2 + 74, 'bunk', 1], [572, 590, MS, MS + 74, 'saws', 1], [572, 590, M4, M4 + 76, 'sump', 1], [184, 200, M1, M1 + 58, 'den', 1], [1490, 1504, M0, M0 + 90, 'grot', 1], [1490, 1504, M2, M2 + 82, 'grot', 1], [1490, 1504, M3, M3 + 80, 'stamp', 1],
  [2200, 2216, 687, 772, 'haul', 1], [2200, 2216, M3, M3 + 84, 'melt', 1], [2860, 2874, 549, 628, 'haul', 1], [2860, 2874, M3, M3 + 86, 'fore', 1], [SHAFTX[0], SHAFTX[1], 840, 1070, 'adit', 0], [228, 252, 474, M1, 'vein', 0], [2150, 2174, 286, M2, 'grot', 0],
  [622, 646, M0 - 104, M0, 'delve', 0], [688, 712, M1 - 86, M1, 'delve', 0], [622, 646, M2 - 78, M2, 'delve', 0], [704, 728, MS - 60, MS, 'delve', 0], [1424, 1448, M2 - 74, M2, 'delve', 0]];

/* ---------- склон над рудником ---------- */
const CRESTPTS = [[40, M0 + 94], [56, 888], [82, 934], [120, 974], [180, 1006], [270, 1028], [430, 1042], [900, 1052], [1600, 1046], [2400, 1054], [3900, 1046]], ADITX = 40;
const crestAt = x => { if (x < ADITX) return M0; const i = Math.max(1, CRESTPTS.findIndex(p => p[0] > x)), [a, ha] = CRESTPTS[i - 1], [b, hb] = CRESTPTS[i]; return lerp(ha, hb, (x - a) / (b - a)) + (vnoise(x / 21, 1, 921) - .5) * 6 * smooth((x - 60) / 70); };
const MINESKY = { id: 'out', k: 1, x0: -400, x1: MINEW + 400, top: 1700, bot: M0, sky: '#c9d3c0', pts: [[-400, 1700], [-400, M0], [ADITX, M0], [ADITX, M0 + 94]] }; for (let x = ADITX + 12; x < MINEW; x += 24) MINESKY.pts.push([x, crestAt(x)]); MINESKY.pts.push([MINEW + 400, 1046], [MINEW + 400, 1700]);

/* ---------- полость ---------- */
function carveMine() {
  const w = LEVEL_W, H = WORLD_UP + MINELOW, rock = new Uint8Array(w * H).fill(1), own = new Uint8Array(w * H), idx = id => MINEROOMS.findIndex(r => r.id === id) + 1;
  const air = (x, h0, h1, i) => { for (let y = Math.max(0, Math.ceil(WORLD_UP - h1)); y < WORLD_UP - Math.round(h0); y++) { rock[y * w + x] = 0; own[y * w + x] = i; } }, solid = (x, y) => { if (y >= 0 && y < H && x >= 0 && x < w) { rock[y * w + x] = 1; own[y * w + x] = 0; } };
  MINEROOMS.forEach((r, i) => { for (let x = r.x0; x < r.x1; x++) air(x, r.id === 'delve' ? LOWWAY.tread(x) : r.lo(x), r.hi(x), i + 1); });
  /* стены раскопа и грота неровные, у выходов на ярусы — ровно край */
  const R = (y, s) => fbm(y / 44, 1, s, 3) * 1.5 + vnoise(y / 8, 2, s) * .3, near = (h, l) => l.some(q => h > q - 6 && h < q + 96) ? 0 : l.some(q => h > q - 26 && h < q + 116) ? .5 : 1;
  for (const [a, z, s, amp, l, r, low] of [[590, 1489, 941, 34, [M0, M1, M2, MS, M4], [M0, M2, M3], 14], [1504, 2199, 951, 26, [M0, M2], [M2, 686], M2]]) for (let y = 0; y < WORLD_UP - low; y++) { const h = WORLD_UP - y, n = Math.round(R(y, s) * amp * near(h, l)), m = Math.round(R(y, s + 5) * amp * near(h, r)); for (let i = 0; i < n; i++) solid(a + i, y); for (let i = 0; i < m; i++) solid(z - i, y); }
  for (const [a, z, h, t0, t1] of TERRACE) for (let x = a; x < z; x++) { const u = (x - a) / (z - a), t = lerp(t0, t1, t0 > t1 ? Math.pow(u, .7) : Math.pow(u, 1.5)) + (vnoise(x / 7, 1, 77) - .5) * 9; for (let j = 0; j < t; j++) solid(x, WORLD_UP - h + j); }
  for (const [a, z, h0, h1, id, cut] of MINECUTS) for (let x = a; x < z; x++) air(x, h0, h1, idx(id));
  /* промоина в откаточном ходе: пол провалился до золота Фафнира */
  for (let j = 0; j < 74; j++) { const u = j / 74, y = WORLD_UP - 666 + j, c = 2639 + (vnoise(j / 17, 1, 963) - .5) * 10, q = lerp(22, 9, u * u) + (vnoise(j / 6, 2, 963) - .5) * 6; for (let x = Math.round(j < 5 ? 2618 : c - q); x < (j < 5 ? 2660 : c + q); x++) air(x, WORLD_UP - y - 1, WORLD_UP - y, idx('haul')); }
  /* солнечный колодец: края осыпались */
  for (let y = WORLD_UP - 1070; y < WORLD_UP - 846; y++) { const n = Math.round(vnoise(y / 13, 1, 961) * 9 + vnoise(y / 5, 2, 961) * 3), m = Math.round(vnoise(y / 15, 3, 961) * 9 + vnoise(y / 5, 4, 961) * 3); for (let i = 0; i < n; i++) solid(SHAFTX[0] + i, y); for (let i = 0; i < m; i++) solid(SHAFTX[1] - 1 - i, y); }
  return { rock, own, H };
}

/* ---------- пласты ---------- */
/* порода — слоёный пирог: сланец, охра, ржавый песчаник, уголь, глина. Слои изогнуты, а сбросы сдвигают их уступом */
const SEAMR = [ramp('#141315 #1f1e21 #2d2b2d #3e3a3a #524c49 #696058'), ramp('#1b130c #2c2015 #433019 #5e4524 #7c5e33 #9c7a47'), ramp('#1a0f0b #2c1912 #43271b #5d3826 #7a4c33 #986545'), ramp('#0c0b0c #131213 #1b191a #262324 #343030 #484241'), ramp('#191210 #29201b #3d3129 #54443a #6e5b4d #8b7664'), ramp('#201811 #342819 #4e3d29 #6b563c #8a7252 #aa906c')];
const SEAMS = (() => { const R = rng(907), L = []; let y = -500, last = -1; while (y < 1900) { let k = R.int(0, 5); if (k === last) k = (k + 2) % 6; last = k; const h = k === 3 ? R.range(5, 13) : R() < .22 ? R.range(4, 8) : R.range(13, 44); L.push({ y, h, r: SEAMR[k], v: k === 3 ? 1.6 : R.range(1.5, 2.5), s: R.int(1, 990), k }); y += h; } return L; })();
const SEAMAT = (() => { const a = new Uint8Array(2400); let i = 0; for (let y = 0; y < 2400; y++) { while (i + 1 < SEAMS.length && SEAMS[i + 1].y <= y - 500) i++; a[y] = i; } return a; })();
const FAULTS = [[430, .3, 22], [1290, -.22, -30], [1790, .34, 26], [2520, -.28, -20], [3080, .2, 28]];
const foldAt = x => (fbm(x / 430, 3, 911, 2) - .5) * 230 + (vnoise(x / 84, 1, 912) - .5) * 17 + x * .035;
const shiftAt = (x, y) => { let s = 0; for (const [fx, k, d] of FAULTS) if (x > fx + (y - 500) * k) s += d; return s; };
/* цвет пласта в точке мира: y — строка карты */
function layerAt(x, y, fold, add = 0) {
  const Y = y + fold + shiftAt(x, y), L = SEAMS[SEAMAT[clamp(Y + 500 | 0, 0, 2399)]], t = Y - L.y, n = vnoise(x / 27 + L.s, Y / 5.5, L.s); let v = L.v + add + (n > .68 ? 1 : n < .27 ? -1 : 0);
  if (t < 1.1) v = .3 + add * .5; else if (t < 2.3) v += 1; else if (L.h - t < 1.6) v -= 1; return L.r[clamp(v | 0, 0, 5)];
}

/* ---------- разрез ---------- */
function mineCut(f, M) {
  const w = f.w, H = f.h, { rock, own } = M, { ox, oy } = nearestAir(rock, w, H), r = MINE.rock, s = MINE.stone, cu = MINE.copper, skin = ['lode', ...(M.rooms || MINEROOMS).map(q => q.skin)], fold = new Float32Array(w); for (let x = 0; x < w; x++) fold[x] = foldAt(x); M.far = new Uint8Array(w * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (!rock[i]) continue; const a = ox[i], b = oy[i], d = a === 9999 ? 255 : Math.sqrt(a * a + b * b); M.far[i] = Math.min(255, d); let deep = 0;
    if (d > 20) { deep = layerAt(x, y, fold[x], d > 120 ? -.6 : 0); const q = facet(x + (vnoise(x / 19, y / 19, 401) - .5) * 16, y, 72, 46, 403); if (q.e < .035) deep = mix(deep, MINE.deep, .55); else if (q.v < -.28 && q.e < .1) deep = mix(deep, r[6], .1); if (d > 46) { f.d[i] = deep; continue; } }
    const at = skin[a === 9999 ? 0 : own[(y + b) * w + x + a]] || 'lode', up = b < 0 && -b >= Math.abs(a) * .8, dn = b > 0 && b >= Math.abs(a) * .8, e = up ? -b : dn ? b : Math.abs(a); let c;
    if (at === 'hall') {
      if (up) { const W1 = 46, off = (x / 230 | 0) * 13, jt = (x + off) % W1, id = Math.floor((x + off) / W1), k = hash2(id, y / 70 | 0, 12);
        if (e < 11) c = s[clamp(jt === 0 ? 1 : e < 1.5 ? 7 : e < 3 ? 6 : e > 9 ? 1 : (k > .68 ? 5 : k < .3 ? 3 : 4) - (e > 7 ? 1 : 0) + (vnoise(x / 12, y / 3, 9) > .72 ? 1 : 0) - (jt === 1 ? -1 : 0), 0, 7)]; else if (e < 13) c = s[0];
        else { const row = Math.floor((e - 13) / 17), ry = (e - 13) % 17 | 0, o = hash2(row, 2, 5) * 50 | 0, W2 = 52, bx = (x + o + (row & 1) * 26) % W2, q = hash2((x + o + (row & 1) * 26) / W2 | 0, row + (y / 90 | 0) * 9, 6); c = s[bx === 0 || ry === 16 ? 0 : clamp(2 + (q > .7 ? 1 : q < .28 ? -1 : 0) + (ry === 0 || bx === 1 ? 1 : 0), 0, 5)]; }
      } else if (dn) { /* перемычка: по нижней кромке медная насечка углом */
        const row = e < 15 ? 0 : 1 + Math.floor((e - 15) / 15), ry = e < 15 ? e | 0 : (e - 15) % 15 | 0, W2 = row ? 44 : 60, bx = (x + (row & 1 ? 22 : 0)) % W2, q = hash2((x + (row & 1 ? 22 : 0)) / W2 | 0, row, 26); c = s[e < 1.5 ? 5 : e < 2.6 ? 1 : bx === 0 || ry === 14 ? 0 : clamp((row ? 2 : 3) + (q > .7 ? 1 : q < .3 ? -1 : 0) + (ry === 13 ? 1 : 0), 0, 5)];
        if (!row && bx > 2 && bx < W2 - 2) { const z = Math.abs((x % 14) - 7), l = 4 + z * .9; if (Math.abs(e - l) < .8) c = q > .82 ? MINE.rust[1] : cu[(x % 14) > 7 ? 3 : 2]; else if (Math.abs(e - l - 1) < .7) c = s[1]; }
      } else { const row = Math.floor(y / 17), ry = y % 17, W2 = row & 1 ? 25 : 16, q = hash2(row, a > 0 ? 1 : 2, 36), lit = a < 0; c = e < 1.5 ? s[lit ? 6 : 3] : ry === 16 || Math.abs(e - W2) < .9 ? s[0] : s[clamp((lit ? 3 : 2) + (q > .66 ? 1 : 0) + (ry === 0 ? 1 : 0) - (e > W2 ? 1 : 0), 0, 5)]; }
      const z = up ? 30 : 24; if (e > z) c = mix(c, deep || s[1], Math.min(1, Math.ceil((e - z) / 20 * 5) / 5));
    } else { /* скол: крупные грани кайла, сквозь них просвечивают пласты */
      const g1 = facet(x + (vnoise(x / 9, y / 9, 95) - .5) * 7, y, 32, 23, 943), g2 = facet(x, y, 13, 10, 944); let v = 2.5 + g1.id * 1.9 - g1.u * 1.2 - g1.v * 1.5 + (g2.id - .5) * .9; if (g1.e < .06) v -= 1.6; else if (g1.v < -.25 && g1.e < .17) v += .9;
      if (up) { if (e < 1.6) v = 6.4; else if (e < 3.4) v = 5.2; } else if (!dn && e < 2) v += a < 0 ? 1.7 : .3; else if (dn && e < 1.6) v += .9;
      c = mix(r[clamp(v | 0, 0, 7)], layerAt(x, y, fold[x], .7), up && e < 3 ? .12 : .38); if (at === 'gem' && !up && e < 16 && vnoise(x / 6, y / 6, 947) > .74) c = mix(c, MINE.gem[2], .5); if (e > 18) c = mix(c, deep || c, Math.min(1, Math.ceil((e - 18) / 18 * 6) / 6));
    } f.d[i] = c;
  }
  return f;
}

/* ---------- рисунок ---------- */
const MINEPAINT = {};
function roughWall(b, r) { const U = WORLD_UP; for (let x = r.x0 - 16; x < r.x1 + 16; x++) { const fo = foldAt(x), t = U - r.hi(clamp(x, r.x0, r.x1 - 1)) - 8, z = U - r.lo(clamp(x, r.x0, r.x1 - 1)) + 2; for (let y = Math.floor(t); y < z; y++) b.set(x, y, mix(layerAt(x, y, fo), MINE.deep, .3)); } }
async function buildMine(step) {
  MLAMP.length = GLEAM.length = CANDLES.length = RUNES.length = 0; litGantry(); const W = {}, M = carveMine(); W.rock = M.rock; W.rockH = M.H; await step(.08);
  const f = mineCut(new Buf(LEVEL_W, M.H), M); await step(.3); buriedMine(f, M); M.far = null; await step(.4);
  const b = new Buf(LEVEL_W, WORLD_UP + 100), q = new Buf(LEVEL_W, WORLD_UP + 100), keep = r => { const i = MINEROOMS.indexOf(r) + 1, y0 = Math.max(0, WORLD_UP - r.top - 4 - (r.id === 'adit' ? 240 : 0)), y1 = Math.min(b.h, WORLD_UP - r.bot + 2); for (let y = y0; y < y1; y++) for (let x = Math.max(0, r.x0 - 18); x < Math.min(b.w, r.x1 + 18); x++) { const j = y * b.w + x; if (M.own[j] === i || M.rock[j] && !b.d[j]) b.d[j] = q.d[j]; } q.d.fill(0, Math.max(0, y0 - 150) * b.w, Math.min(b.h, y1 + 150) * b.w); };
  let n = 0; for (const r of MINEROOMS) { inTone(MINE.stone, () => (MINEPAINT[r.id] || roughWall)(q, r)); keep(r); if (++n % 2 === 0) await step(.4 + n / MINEROOMS.length * .4); }
  W.holes = holesOf(b, f); W.back = b.canvas(); W.front = f.canvas(); await step(.88);
  const e = () => { const c = new Buf(4, 4).canvas(); c.base = 0; return c; }; for (const k of ['sky', 'skyDusk', 'far', 'near', 'hill', 'mid', 'dark', 'dark2']) W[k] = e(); W.fog = mistArt(); inTone(MINE.stone, buildPassage); mineViews(); await step(.97); return W;
}
for (const r of MINEROOMS) { let a = 1e9, z = -1e9; for (let x = r.x0; x < r.x1; x += 4) { a = Math.min(a, r.lo(x)); z = Math.max(z, r.hi(x)); } r.bot = Math.floor(a); r.top = Math.ceil(z); if (['adit', 'delve', 'grot', 'haul', 'melt', 'forge'].includes(r.id)) { r.pts = []; for (let x = r.x0; x <= r.x1; x += 24) r.pts.push([x, r.hi(Math.min(x, r.x1 - 1))]); for (let x = r.x1; x >= r.x0; x -= 24) r.pts.push([x, r.lo(Math.min(x, r.x1 - 1))]); } }
