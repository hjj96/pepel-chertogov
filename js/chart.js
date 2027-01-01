'use strict';
/* Карта. Кусок старого пергамента: тушь, размывка, штриховка породы. На нём проступает только то, где герой уже был.
   Одна точка карты — восемь точек мира. */

const CHS = 8, VEL = ramp('#241a10 #45331f #67502f #856942 #9d8154 #b39869 #c7ae81 #dbc69c'), TUSH = hex('#2a1c11'), TUSH2 = hex('#6b5232');
const CHPAL = { '#': TUSH, '+': TUSH2, p: VEL[7], v: VEL[5], r: hex('#96321c'), R: hex('#c9532c'), o: hex('#d8842c'), y: hex('#edc05a'), Y: hex('#f8e6a4'), b: hex('#4f838c'), c: hex('#a4d3cf'), g: hex('#66733a'), G: hex('#434e29'), l: hex('#8a9650'), n: hex('#74522f'), N: hex('#9a7546'), s: hex('#87836f'), S: hex('#b0ab92'), d: hex('#57544a'), w: hex('#fffbe8'), k: hex('#18110a') };
const chSign = rows => Buf.art(rows, CHPAL), chAt = (b, q, x, y, flip) => b.blit(q, Math.round(x - q.w / 2), Math.round(y - q.h), flip);

/* ---------- знаки ---------- */
const CHSIGN = {
  hero: chSign(['..rRRr....', '.rR..Rr...', '.r..yyyy..', '...yYYyyy.', '...yyyyyyy', '...ywkwky.', '...nwknwn.', '...nnnnnn.', '....nnnn..', '.....nn...']),
  fire: chSign(['...o...', '..oo...', '..oyo..', '.ooyoo.', '.oyYyo.', '.oyYyo.', '#noYon#', '.#n#n#.']),
  ash: chSign(['..+....', '...+...', '..+....', '.......', '.......', '..+.+..', '#n#n#n#', '.#n#n#.']),
  cold: chSign(['..b..', '.bcb.', '.bcb.', '#bcb#', '#####', '.###.', '..#..', '.###.']),
  bowl: chSign(['.....', '.....', '.....', '#...#', '#####', '.###.', '..#..', '.###.']),
  chest: chSign(['.######.', '#nNNNNn#', '#nNyyNn#', '########', '#nnyynn#', '########']),
  open: chSign(['.++++++.', '+......+', '++++++++', '+......+', '+......+', '++++++++']),
  coals: chSign(['..o..', '.oo..', '.oyo.', 'oyYyo', 'oYYYo', '.ooo.']),
  weeper: chSign(['...###...', '..#ppS#..', '.#pp##...', '.#ppSs#..', '#ppppSs#.', '#pp##Ss#.', '#p#pp#s#.', '#ppppSs#.', '#ppppSs#.', '#ppppSs#.', '#pppSSs#.', '#########']),
  axe: chSign(['....#....', '....+....', '....#....', '....+....', '....#....', '....#....', '#...#...#', '##.###.##', '#S#####S#', '#SSS#SSs#', '.#SSSSs#.', '..#####..']),
  shield: chSign(['..###..', '.#rpp#.', '#rrppp#', '#rr#pp#', '#pp#rr#', '.#pprr.', '..###..']),
  skull: chSign(['.###.', '#ppp#', '#k#k#', '#ppp#', '.#p#.']),
  foe: chSign(['..#######..', '.#YYYYYYp#.', '#YYYYYYYpp#', '#YkkYYkkYp#', '#YkRYYkRYp#', '#YYYkkYYpp#', '.#YYYYYpp#.', '..#YkYkp#..', '..#YkYkp#..', '...#####...']),
  ask: chSign(['..#####..', '.#YYYYY#.', '#YYrrrYY#', '#YrYYYrY#', '#YYYYrYY#', '#YYYrYYY#', '#YYYYYYY#', '#YYYrYYY#', '.#YYYYY#.', '..#####..']),
  xbow: chSign(['.......##...', '.......#w#..', '........#S#.', '.########wS#', '#NNyNNNNNwSl', '.########wS#', '.#n#....#S#.', '.##....#w#..', '.......##...']),
  stone: chSign(['..###..', '.#SSs#.', '.#S+s#.', '#SS+ss#', '#S+++s#', '#SS+ss#', '#SS+ss#', '#SSsss#']),
  cross: chSign(['..#..', '..#..', '#####', '..#..', '..#..', '..#..']),
  candle: chSign(['.o.', '.Y.', '.p.', '.p.', '#p#']),
  wink: chSign(['...+...', '..+Y+..', '.+YwY+.', '+YwwwY+', '.+YwY+.', '..+Y+..', '...+...']),
  lock: chSign(['..###..', '.#...#.', '.#...#.', '#######', '#yyyyy#', '#yy#yy#', '#yyyyy#', '#######']),
  raven: chSign(['+..................+.....', '++................++.....', '.+++............+++......', '..++++..++....++++.......', '..+++++.++++.+++++.......', '...++++++y+++++++........', '....+++++++++++++........', '....++.+++++++.++........', '.....+..+++++..+.........', '........+++++............', '.........+++.............', '........++.++............', '.......++...++...........', '......+.+...+.+..........']),
  way: chSign(['...r...', '..rRr..', '.rRRRr.', 'rrrRrrr', '..rRr..', '..rRr..', '..rrr..']),
  saw: chSign(['.........##..', '########S#n#.', '#SSSSSSSS#nn#', '#sSSSSSSs#nn#', '.#s#s#s#s#n#.', '..#.#.#.#.#..']),
  zap: chSign(['...##..', '..#Y#..', '.#Yy#..', '#Yyy##.', '#yyyYy#', '.##yy#.', '..#y#..', '.#y#...', '.##....']),
};
/* ель: h — высота, k — тон */
function chFir(b, x, y, h, k = 0) {
  const c = CHPAL[k > 1 ? 'l' : k ? 'g' : 'G'], n = Math.max(2, Math.round(h / 5)); b.rect(x, y - 2, 1, 2, TUSH);
  for (let i = 0; i < n; i++) { const t = y - 2 - i * (h - 3) / n, w = Math.max(1.4, (h * .34) * (1 - i / n * .72)), u = t - (h - 3) / n - 1.6; b.poly([x + .5 - w, t, x + .5, u, x + .5 + w, t], c); for (let q = -Math.floor(w); q <= w; q++) if (((q + i) & 1) === 0) b.set(x + q, t, TUSH); } b.rect(x, y - h, 1, 2, TUSH);
}
/* крона лиственного дерева: купы одна на другой, свет сверху, тушь под каждой */
function chCrown(b, x, y, r, c, s) {
  const R = rng(s), C = c.map(k => CHPAL[k]), q = [[-.62, .1, .5], [.6, .14, .5], [0, .3, .56], [-.34, -.34, .5], [.36, -.32, .48], [0, -.1, .5]]; for (const [u, v, k] of q) b.ellipse(x + u * r, y + v * r, k * r * 1.12 + 1, k * r * .82 + 1, TUSH);
  for (const [u, v, k] of q) { const a = x + u * r, e = y + v * r, w = k * r * 1.12, h = k * r * .82; b.ellipse(a, e, w, h, (i, j) => { const t = (j - e) / h + (i - a) / w * .35; return t > .52 ? C[0] : t < -.42 ? C[2] : C[1]; }); for (let i = -Math.floor(w * .7); i <= w * .7; i += 1) if (R() < .8) b.set(a + i, e + h * Math.sqrt(1 - (i / w) ** 2) - .6, R() < .7 ? C[0] : TUSH); }
}
/* туман врат: бледные завитки */
const chMist = (b, x, y, h) => { for (const [u, s, k] of [[-3, 0, 1], [0, 2, 0], [3, 4, 1]]) for (let j = 0; j < h - k * 5; j++) { const q = Math.round(x + u + Math.sin(j / 4.2 + s) * 1.3); b.set(q, y - j, CHPAL.w); if (j % 5 < 3) b.set(q + 1, y - j, CHPAL.c); } };
/* стрелка к выходу: d — куда смотрит */
const chWay = (b, x, y, d) => { const f = d === 'l' ? (u, v) => [x - u, y + v] : d === 'r' ? (u, v) => [x + u, y + v] : d === 'u' ? (u, v) => [x + v, y - u] : (u, v) => [x + v, y + u]; for (const [g, c] of [[1, TUSH], [0, CHPAL.R]]) { for (let u = -3 - g; u <= 1; u++) for (let v = -1 - g; v <= 1 + g; v++) b.set(...f(u, v), c); for (let u = 1 - g; u <= 4 + g; u++) for (let v = -(4 - u) - g; v <= 4 - u + g; v++) if (Math.abs(v) <= 4 - u + g) b.set(...f(u, v), c); } };
/* пером: многоугольник с заливкой и тонким контуром */
const chShape = (b, pts, fill, line = TUSH) => { if (fill) b.poly(pts, fill); b.path([...pts, pts[0], pts[1]], line, 1); };
/* ладья. L — длина, tilt — крен, sail — остался ли парус */
function chShip(b, x, y, L, { sail = 1, tilt = 0, tent = 0 } = {}) {
  const T = Math.sin(tilt * RAD), P = (u, v) => [x + u * L / 2, y - v + u * L / 2 * T], line = (q, c = TUSH, w = 1) => b.path(bend(q.map(p => P(...p)), 0, 3), c, w), H = L * .15;
  const top = [], bot = []; for (let i = 0; i <= 12; i++) { const u = i / 6 - 1; top.push(...P(u, H * (.62 + .5 * u * u))); bot.unshift(...P(u * .86, H * .1 + Math.pow(Math.abs(u), 3) * H * .62)); }
  if (sail) { b.path([...P(.02, H * .7), ...P(.02, H * 3.3)], TUSH, 1); b.path([...P(-.3, H * 3.1), ...P(.34, H * 3.1)], TUSH, 1); for (let i = 0; i < 6; i++) { const a = P(-.28 + i * .1, H * 3), n = H * (1.1 + (i * 7 % 3) * .28) | 0; for (let j = 0; j < n; j++) b.rect(a[0], a[1] + j, Math.max(2, L * .05), 1, CHPAL[i & 1 ? 'p' : 'r']); } }
  b.poly([...top, ...bot], CHPAL.N); b.path(top, TUSH, 1); b.path(bot, TUSH, 1); for (const k of [.3, .5]) { const q = []; for (let i = 1; i < 12; i++) { const u = i / 6 - 1; q.push(...P(u * .93, H * (k + .34 * u * u))); } b.path(q, CHPAL.n, 1); }
  line([[-.98, H * 1.1], [-1.1, H * 1.9], [-1.06, H * 2.5]], TUSH, 2); { const [a, e] = P(-1.06, H * 2.6); b.rect(a - 4, e - 1, 5, 2, TUSH); b.rect(a - 5, e, 2, 2, TUSH); b.set(a - 1, e - 2, TUSH); b.set(a + 1, e - 2, TUSH); b.set(a - 1, e - 1, CHPAL.y); }
  line([[.98, H * 1.1], [1.08, H * 1.8], [1.02, H * 2.3], [.95, H * 2.1]], TUSH, 1); for (let i = 0; i < 7; i++) { const [a, e] = P(-.6 + i * .2, H * .72); b.rect(a - 1, e - 1, 2, 2, CHPAL['ropbroy'[i]]); }
  if (tent) { const [a, e] = P(-.5, H * .8); chShape(b, [a - L * .1, e, a, e - H * 1.2, a + L * .1, e], CHPAL.v); }
}
const chSteps = (b, x0, y0, x1, y1, n) => { for (let i = 0; i < n; i++) { const x = lerp(x0, x1, i / n), z = lerp(x0, x1, (i + 1) / n), y = lerp(y0, y1, (i + 1) / n); b.path([x, y, z, y], TUSH, 1); b.path([x, lerp(y0, y1, i / n), x, y], TUSH, 1); } };
const chLadder = (b, x, y0, y1) => { x = Math.round(x); for (let y = Math.round(y0); y < Math.round(y1); y++) { b.set(x - 2, y, TUSH); b.set(x + 1, y, TUSH); if (y % 2 === 0) b.rect(x - 1, y, 2, 1, TUSH2); } };

/* ---------- пергамент ---------- */
function chSheet(w, h, seed) {
  const b = new Buf(w, h), R = rng(seed), n = (t, s) => 1.6 + vnoise(t / 9, s, seed) * 3.4 + vnoise(t / 2.6, s, seed + 5) * 1.5, folds = [Math.round(w / 3) + R.int(-3, 3), Math.round(w * 2 / 3) + R.int(-3, 3)], cup = [w * R.range(.3, .7), h * R.range(.7, 1), h * .16];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const d = Math.min(x - n(y, 1), w - 1 - x - n(y, 2), y - n(x, 3) * .8, h - 1 - y - n(x, 4) * .8); if (d < 0) continue; if (d < 1) { b.d[y * w + x] = VEL[0]; continue; }
    const f = facet(x, y, 19, 13, seed + 9); let v = 5.1 + (fbm(x / 44, y / 30, seed + 1, 3) - .5) * 4.4 + (f.id - .5) * .7 - Math.max(0, 12 - d) / 12 * 2.1; if (d < 3) v -= .8;
    for (const q of folds) { const k = x - q - Math.round(Math.sin(y / 17) * .8); if (k === 0) v -= 1.2; else if (k === 1) v += .9; } { const k = y - Math.round(h * .5) - Math.round(Math.sin(x / 31) * .8); if (k === 0) v -= .9; else if (k === 1) v += .7; }
    const c = Math.hypot(x - cup[0], (y - cup[1]) * 1.1); if (Math.abs(c - cup[2]) < 1.2 && vnoise(x / 6, y / 6, seed + 3) > .3) v -= .8; b.d[y * w + x] = VEL[clamp(v | 0, 1, 6)];
  } return b;
}
/* расстояние до ближайшей нарисованной клетки */
function chDist(own, w, h) {
  const D = new Float32Array(w * h).fill(99); for (let i = 0; i < own.length; i++) if (own[i]) D[i] = 0; const p = (i, j, k) => { if (D[j] + k < D[i]) D[i] = D[j] + k; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (x) p(i, i - 1, 1); if (y) { p(i, i - w, 1); if (x) p(i, i - w - 1, 1.4); if (x < w - 1) p(i, i - w + 1, 1.4); } }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; if (x < w - 1) p(i, i + 1, 1); if (y < h - 1) { p(i, i + w, 1); if (x) p(i, i + w - 1, 1.4); if (x < w - 1) p(i, i + w + 1, 1.4); } } return D;
}
/* штриховка породы: пучки коротких черт, каждый под своим углом */
const chHatch = (x, y) => { const f = facet(x, y, 9, 8, 611), a = Math.floor(f.id * 4); const q = a === 0 ? x : a === 1 ? y : a === 2 ? x + y : x - y; return ((q % 3) + 3) % 3 === 0; };

/* ---------- усыпальница ---------- */
const CHTOMB = { w: 440, h: 146, x0: -14 * CHS, top: 1036 };
/* s — точек мира в точке листа вдоль дороги: у длинной земли их больше */
const chS = M => M.s || CHS, chX = (M, x) => (x - M.x0) / chS(M), chY = (M, h) => (M.top - h) / (M.sy || CHS);
/* проём виден, если хозяйская или соседняя палата пройдена; тайные — когда открыты */
const CHHIDE = { 690: () => G.taken.crackw, 846: () => G.taken.slab };
function chTomb(seen) {
  const M = CHTOMB, { w, h } = M, own = new Uint8Array(w * h), b = new Buf(w, h), X = x => chX(M, x), Y = q => chY(M, q), side = (x, q) => { const i = ROOMDEF.findIndex(r => x >= r.x0 && x < r.x1 && q >= r.lo(x) - 6 && q < r.hi(x)); return i < 0 ? null : ROOMDEF[i]; }, asks = [];
  ROOMDEF.forEach((r, i) => { if (!seen(r)) return; for (let x = Math.floor(X(r.x0)); x < X(r.x1); x++) { const q = clamp(M.x0 + (x + .5) * CHS, r.x0, r.x1 - 1), a = Math.round(Y(r.hi(q))), z = Math.round(Y(r.lo(q))); for (let y = a; y < z; y++) own[y * w + x] = i + 1; } });
  for (const [a, z, h0, h1] of CUTS) { const hide = CHHIDE[a]; if (hide && !hide()) continue; const flat = z - a < 40 && h1 - h0 < 130 && h0 !== 170, m = (a + z) / 2, A = flat ? side(a - 6, h0 + 20) : side(m, h0 - 10), B = flat ? side(z + 6, h0 + 20) : side(m, h1 + 12), va = A && seen(A), vb = B && seen(B); if (!va && !vb) continue;
    const n = ROOMDEF.indexOf(va ? A : B) + 1; for (let x = Math.floor(X(a)); x < Math.ceil(X(z)); x++) for (let y = Math.round(Y(h1)); y < Math.round(Y(h0)); y++) if (!own[y * w + x]) own[y * w + x] = n; if (A && B && !(va && vb)) asks.push(flat ? [X(va ? z + 26 : a - 26), Y(h0 + 14)] : [X(m), Y(va ? h1 + 18 : h0 - 46)]); }
  const D = chDist(own, w, h), turf = x => Y(turfAt(M.x0 + (x + .5) * CHS));
  /* курган сверху: трава, земля, сосны */
  for (let x = 17; x < w - 12; x++) { const y = Math.round(turf(x)); for (let j = -1; j < 5; j++) b.set(x, y + j, j < 0 ? (x % 3 ? 0 : CHPAL.G) : j === 0 ? TUSH : j === 1 ? CHPAL.g : j === 2 ? CHPAL[(x * 7) % 5 < 3 ? 'g' : 'l'] : (x * 5 + j * 3) % 7 < 2 ? CHPAL.n : 0); }
  const R = rng(83); for (let x = 128; x < w - 22; x += R.int(7, 17)) chFir(b, x, Math.round(turf(x)), R.int(7, 13), R.int(0, 2)); for (const [x, s] of [[70, 'stone'], [77, 'cross'], [84, 'stone'], [118, 'cross']]) chAt(b, CHSIGN[s], x, Math.round(turf(x)) + 1);
  /* палаты */
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, d = D[i]; if (d === 0) { const r = ROOMDEF[own[i] - 1], up = own[i - w], q = vnoise(x / 7, y / 5, 47); b.d[i] = r.id === 'lake' && M.top - (y + .5) * CHS < F4 - 6 ? CHPAL[(y & 1) && (x + y * 3) % 9 < 5 ? 'c' : 'b'] : !up ? VEL[5] : q > .72 ? VEL[6] : VEL[7]; } else if (d < 1.2) b.d[i] = TUSH; else if (d < 6 + vnoise(x / 5, y / 5, 48) * 3.4 && chHatch(x, y) && !(b.d[i] && d > 3)) b.d[i] = d < 4 ? TUSH2 : VEL[3]; }
  const on = id => { const r = ROOMDEF.find(q => q.id === id); return seen(r) ? r : null; };
  if (on('mouth')) { for (const x of [92, 150, 204, 262]) b.path([X(x), Y(WAY1A.at(x)), X(x), Y(WAY1A.at(x) + 62)], CHPAL.n, 1); chSteps(b, X(112), Y(F0), X(240), Y(F1), 6); }
  if (on('hall')) { for (let i = 0; i < 6; i++) { const x = X(372 + i * 116.3); if (i !== 1 && i !== 2 && i !== 4) for (const q of [18, 74]) { chShape(b, [x - 4, Y(F1 + q), x - 4, Y(F1 + q + 34), x + 4, Y(F1 + q + 34), x + 4, Y(F1 + q)], VEL[5]); b.path([x - 2, Y(F1 + q) - 1, x + 2, Y(F1 + q) - 1], CHPAL.p, 1); b.set(x - 3, Y(F1 + q) - 2, TUSH); } else { b.rect(x - 2, Y(F1 + 108), 5, 9, CHPAL[i === 2 ? 'b' : 'r']); b.path([x - 3, Y(F1 + 110), x + 3, Y(F1 + 110)], TUSH, 1); } } for (let i = 1; i < 6; i++) { const x = Math.round(X(314 + i * 116.3)); b.rect(x - 1, Y(F1 + 150), 1, 18, TUSH); b.rect(x + 1, Y(F1 + 150), 1, 18, TUSH); } }
  if (on('stair')) { chSteps(b, X(1050), Y(F1) - 1, X(1578), Y(F2) - 1, 16); const q = []; for (let i = 0; i <= 20; i++) { const x = 1060 + i * 26; q.push([X(x), Y(WAY1B.at(x) + 62 + Math.sin(i * .95) * 26)]); } const f = bend(q, 0, 2); b.path(f, TUSH, 4); b.path(f, CHPAL.s, 2); chShape(b, [X(1590), Y(F2 + 70), X(1634), Y(F2 + 62), X(1640), Y(F2 + 46), X(1594), Y(F2 + 44)], CHPAL.S); b.set(X(1612), Y(F2 + 60), CHPAL.y); }
  if (on('candle')) for (const [x, q] of [[1662, 0], [1674, 0], [1738, 0], [1752, 0], [1764, 0]]) chAt(b, CHSIGN.candle, X(x), Y(F2 + q));
  if (on('vault')) { for (const x of [168, 284, 516, 632]) b.poly([X(x) - 7, Y(F2), X(x) - 2, Y(F2 + 38), X(x) + 2, Y(F2 + 36), X(x) + 7, Y(F2)], CHPAL.y); { const x = X(400); chShape(b, [x - 6, Y(F2), x - 6, Y(F2 + 70), x - 3, Y(F2 + 104), x + 3, Y(F2 + 104), x + 6, Y(F2 + 70), x + 6, Y(F2)], CHPAL.y); b.rect(x - 2, Y(F2 + 90), 1, 1, TUSH); b.rect(x + 2, Y(F2 + 90), 1, 1, TUSH); b.path([x - 3, Y(F2 + 78), x, Y(F2 + 56), x + 3, Y(F2 + 78)], CHPAL.o, 1); } for (const x of [226, 460]) b.rect(X(x) - 2, Y(F2 + 104), 5, 8, CHPAL[x < 300 ? 'b' : 'r']); }
  if (on('cell')) { for (const q of [40, 70]) b.path([X(800), Y(F2 + q), X(960), Y(F2 + q)], TUSH, 1); for (let x = 806; x < 956; x += 26) for (const q of [40, 70]) b.rect(X(x), Y(F2 + q) - 2, 2, 2, CHPAL.R); chAt(b, CHSIGN.skull, X(936), Y(F2)); }
  if (on('weep')) for (let i = 0; i < 6; i++) if (WEEPERS[i]) chAt(b, CHSIGN.weeper, X(169 + i * 118.7), Y(F3)); else { const x = X(169 + i * 118.7); chShape(b, [x - 4, Y(F3), x - 4, Y(F3 + 56), x, Y(F3 + 80), x + 4, Y(F3 + 56), x + 4, Y(F3)], CHPAL.b); }
  if (on('axes')) for (const x of AXES) chAt(b, CHSIGN.axe, X(x), Y(F3) - 1);
  if (on('winch')) { const x = X(1716), y = Y(F3 + 52); b.ellipse(x, y, 7, 7, TUSH); b.ellipse(x, y, 5.6, 5.6, VEL[7]); for (let a = 0; a < 4; a++) b.path([x - Math.cos(a * Math.PI / 4) * 6, y - Math.sin(a * Math.PI / 4) * 6, x + Math.cos(a * Math.PI / 4) * 6, y + Math.sin(a * Math.PI / 4) * 6], CHPAL.n, 1); b.ellipse(x, y, 1.6, 1.6, TUSH); chAt(b, CHSIGN.shield, X(1604), Y(F3 + 44)); }
  if (on('chasm')) {
    const fell = G.taken.ship, x = X(2140), g0 = Y(F4), t = Y(F2 - 78), P = CHPAL; /* каменный ярл стоит в провале с мечом перед собой */
    chShape(b, [x - 17, g0, x - 16, t + 24, x - 13, t + 17, x - 6, t + 15, x + 6, t + 15, x + 13, t + 17, x + 16, t + 24, x + 17, g0], P.s); b.path([x - 10, g0 - 1, x - 10, t + 26], TUSH2, 1); b.path([x + 10, g0 - 1, x + 10, t + 26], TUSH2, 1);
    chShape(b, [x - 7, t + 9, x - 7, t + 4, x - 4, t, x, t - 2, x + 4, t, x + 7, t + 4, x + 7, t + 9], P.S); chShape(b, [x - 6, t + 9, x + 6, t + 9, x + 5, t + 17, x, t + 24, x - 5, t + 17], P.S); b.rect(x - 7, t + 8, 15, 2, TUSH); b.rect(x, t, 1, 13, TUSH2); b.rect(x - 4, t + 10, 3, 1, TUSH); b.rect(x + 2, t + 10, 3, 1, TUSH); for (const u of [-3, 0, 3]) b.path([x + u, t + 15, x + u * .4, t + 21], TUSH2, 1);
    b.rect(x - 1, t + 27, 3, g0 - t - 27, P.S); b.path([x - 2, t + 27, x - 2, g0 - 1], TUSH, 1); b.path([x + 2, t + 27, x + 2, g0 - 1], TUSH, 1); b.rect(x - 5, t + 27, 11, 2, TUSH); b.rect(x - 4, t + 24, 4, 3, P.S); b.rect(x + 1, t + 24, 4, 3, P.S);
    for (const u of [-25, 25]) for (let j = Math.round(Y(620)); j < g0; j++) if ((j * 5 + u) % 7 < 5) { b.set(x + u, j, P.c); if (j % 3) b.set(x + u + 1, j, P.b); } for (const u of [-25, 25]) for (let i = -4; i < 6; i++) b.set(x + u + i, g0 - 1 - (i & 1), i % 3 ? P.c : P.b);
    if (!fell) for (const q of [-24, 23]) for (let j = Math.round(Y(676)); j < Y(F2 + 8); j += 2) b.set(x + q, j, TUSH); chShip(b, x, fell ? g0 - 2 : Y(F2 - 30), 58, { sail: 0, tilt: fell ? -8 : 5 });
  }
  if (on('tower2')) { chAt(b, CHSIGN.shield, X(2476), Y(F2 + 56)); } if (on('tower3')) for (const x of [2492, 2502, 2512]) { b.path([X(x), Y(TW3), X(x), Y(TW3 + 66)], TUSH, 1); b.set(X(x), Y(TW3 + 66) - 1, CHPAL.S); }
  if (on('lake')) { for (const [x, z] of [[258, 1], [444, 0], [668, 1], [960, 0], [1240, 1], [1508, 0], [1716, 1]]) { const q = X(x), lo = Y(x > 520 && x < 1440 ? F4 - 40 : F4); chShape(b, [q - 3, Y(184), q - 1, Y(120), q - 2, lo, q + 3, lo, q + 1, Y(118), q + 4, Y(184)], CHPAL.S); } const x = X(MERE.x || 760), y = Y(F4 - 6); b.poly([x - 9, y - 2, x - 6, y + 2, x + 7, y + 2, x + 10, y - 3], CHPAL.n); b.path([x - 10, y - 3, x - 6, y + 2, x + 7, y + 2, x + 11, y - 4], TUSH, 1); b.poly([x - 1, y, x, y - 8, x + 3, y - 8, x + 4, y], CHPAL.d); b.path([x + 7, y + 3, x + 2, y - 10], TUSH, 1); chAt(b, CHSIGN.stone, X(370), Y(F4)); chAt(b, CHSIGN.stone, X(1548), Y(F4)); }
  if (on('sill')) { const x = X(2650); b.rect(X(2540) - 2, Y(F4 + 90), 5, 8, CHPAL.r); chShape(b, [x - 5, Y(F4), x - 5, Y(F4 + 70), x, Y(F4 + 92), x + 5, Y(F4 + 70), x + 5, Y(F4)], G.taken.seal ? CHPAL.d : CHPAL.s); }
  if (on('ship')) { chShip(b, X(2986), Y(F4) - 1, 56, { tent: 1 }); for (const x of [2726, 3216]) b.poly([X(x) - 5, Y(F4), X(x) - 1, Y(F4 + 26), X(x) + 5, Y(F4)], CHPAL.y); }
  for (const l of [[150, F4, F3, 'weep', 'lake'], [770, F3, F2, 'cell', 'weep'], [2450, F4, TW3, 'tower3', 'sill'], [2552, TW3, F2, 'tower2', 'tower3'], [1878, F4, F2, 'chasm']]) if (l.slice(3).some(on)) chLadder(b, X(l[0]), Y(l[2]) - 1, Y(l[1]));
  if (on('candle') || on('winch')) { const x = X(1806), y = Y(HOIST.h || F2); for (let q = Math.round(Y(F2 + 60)); q < Y(F4); q += 2) if (own[q * w + (x | 0)]) { b.set(x - 3, q, TUSH2); b.set(x + 3, q, TUSH2); } b.rect(x - 4, y, 9, 2, TUSH); b.rect(x - 3, y - 1, 7, 1, CHPAL.N); }
  for (const [x, y] of asks) chAt(b, CHSIGN.ask, x, y);
  chShape(b, [X(8), Y(F0), X(8), Y(F0 + 42), X(40), Y(F0 + 42), X(40), Y(F0)], VEL[6]); b.blit(CHSIGN.raven, 372, 44); return b;
}

/* ---------- тракт и бор: вид сбоку, приметы крупнее самой земли ---------- */
const CHROAD = { w: 440, h: 146, x0: -18 * CHS, y: 96, k: 3.2, pts: HPTS.map(q => q.slice()) }, CHBOR = { w: 440, h: 146, x0: -18 * CHS, y: 100, k: 3.2, pts: [] };
const chLow = (M, x) => { const P = M.pts, i = P.findIndex(q => q[0] > x); if (i < 1) return P[i < 0 ? P.length - 1 : 0][1]; const [a, h] = P[i - 1], [z, g] = P[i]; return lerp(h, g, (x - a) / (z - a)); };
/* земля: линия пером, дёрн или кладка, под ними штриховка */
function chGround(b, M, { stone = NONE, gap = NONE, floor = 0 } = {}) {
  const { w, h } = M, top = [], own = new Uint8Array(w * h); for (let x = 0; x < w; x++) { const q = M.x0 + (x + .5) * chS(M); top[x] = Math.round(M.y - chLow(M, q) / M.k); if (x > 9 && x < w - 9 && !gap(q)) for (let y = Math.max(0, top[x] - 60); y < top[x]; y++) own[y * w + x] = 1; }
  const D = chDist(own, w, h); for (let x = 10; x < w - 10; x++) { const q = M.x0 + (x + .5) * chS(M), y = top[x]; if (gap(q)) continue; const st = stone(q); for (let j = 0; j < 24; j++) { const d = D[(y + j) * w + x]; b.set(x, y + j, j === 0 ? TUSH : st ? j < 3 ? CHPAL.S : j === 3 ? TUSH : j < 16 ? ((j - 3) % 5 === 0 || (x + ((j - 3) / 5 | 0) * 5) % 10 === 0 ? TUSH2 : CHPAL.s) : chHatch(x, y + j) && d < 22 ? TUSH2 : 0 : j === 1 ? CHPAL.g : j === 2 ? CHPAL[(x * 7) % 5 < 3 ? 'g' : 'l'] : j === 3 ? (x * 5) % 7 < 3 ? CHPAL.n : TUSH2 : d < 8 + vnoise(x / 6, 1, 71) * 8 && chHatch(x, y + j) ? j < 8 ? TUSH2 : VEL[3] : 0); } if (!st && (x * 13) % 5 < 2) b.set(x, y - 1, CHPAL[x % 3 ? 'g' : 'l']); }
  return top;
}
const chStakes = (b, x, y, w, h) => { b.rect(x, y, w, h, CHPAL.d); b.rect(x - 1, y - 2, 1, h + 3, TUSH); b.rect(x + w, y - 2, 1, h + 3, TUSH); b.rect(x, y + h, w, 1, TUSH); for (let i = 0; i < w; i += 2) b.rect(x + i, y + h - 4 - (i * 3 % 4), 1, 5 + (i * 3 % 4), CHPAL[i % 4 ? 'S' : 'p']); };
const chPillar = (b, x, y, w, h) => { b.rect(x - w / 2, y - h, w, h, CHPAL.S); b.rect(x + w / 2 - Math.max(2, w * .3), y - h, Math.max(2, w * .3), h, CHPAL.s); b.path([x - w / 2, y, x - w / 2, y - h], TUSH, 1); b.path([x + w / 2, y, x + w / 2, y - h], TUSH, 1); for (let j = 7; j < h; j += 9) b.rect(x - w / 2, y - j, w, 1, TUSH2); b.rect(x - w / 2 - 1, y - 3, w + 3, 3, CHPAL.S); b.rect(x - w / 2 - 1, y - 4, w + 3, 1, TUSH); };
const chArch = (b, x, y, w, h, fill) => { const q = []; for (let i = 0; i <= 8; i++) { const a = Math.PI * (1 - i / 8); q.push(x + Math.cos(a) * w / 2, y - h + w / 2 - Math.sin(a) * w / 2); } b.poly([x - w / 2, y, ...q, x + w / 2, y], fill); b.path([x - w / 2, y, ...q, x + w / 2, y], TUSH, 1); };
const chStones = (b, x, y, pts, k = 'S') => { chShape(b, pts.map((v, i) => i & 1 ? y + v : x + v), CHPAL[k]); };

function chRoad() {
  const M = CHROAD, b = new Buf(M.w, M.h), X = x => Math.round(chX(M, x)), P = CHPAL, river = x => x > 1446 && x < 1786, top = chGround(b, M, { stone: x => x > 1064, gap: river }), G0 = x => top[clamp(X(x), 0, M.w - 1)];
  /* дальние леса размывкой */
  for (const [x, h, k] of [[420, 20, 2], [470, 26, 1], [636, 24, 2], [700, 30, 0], [1010, 26, 1], [1050, 20, 2], [1100, 28, 0]]) chFir(b, X(x), G0(x), h, k);
  /* скала с лазом в бор */ { const x = X(0), y = G0(20); chStones(b, x, y, [-10, 0, -10, -46, -3, -56, 6, -52, 12, -38, 13, -20, 10, 0]); chStones(b, x, y, [-10, 0, -10, -46, -4, -40, -2, -22, -6, 0], 's'); chArch(b, x + 4, y, 9, 15, P.G); chFir(b, x + 4, y, 10, 2); b.path([x - 3, y - 17, x + 2, y - 21, x + 9, y - 19], P.g, 2); }
  chPillar(b, X(100), G0(100), 8, 62); b.poly([X(100) - 4, G0(100) - 62, X(100) - 1, G0(100) - 66, X(100) + 2, G0(100) - 63, X(100) + 5, G0(100) - 61], P.S);
  /* стоянка */ { const x = X(146), y = G0(150); chShape(b, [x - 9, y, x - 3, y - 12, x + 5, y - 12, x + 10, y], P.N); b.poly([x + 3, y - 1, x + 5, y - 9, x + 8, y - 1], P.k); b.path([x - 5, y - 15, x - 2, y - 11], TUSH, 1); b.path([x + 7, y - 15, x + 4, y - 11], TUSH, 1); for (const u of [-4, 0]) b.path([x + u - 2, y - 1, x + u + 1, y - 11], P.n, 1); }
  { const x = X(318), y = G0(318); chShape(b, [x - 7, y - 4, x - 7, y - 9, x + 1, y - 9, x + 1, y - 13, x + 8, y - 13, x + 8, y - 4], P.N); for (const u of [-5, 0, 6]) { b.ellipse(x + u, y - 2.5, 2.6, 2.6, TUSH); b.set(x + u, y - 3, P.N); } b.ellipse(x - 3, y - 10, 2, 1.5, P.y); }
  { const x = X(472), y = G0(470); for (const u of [-12, 11]) { b.rect(x + u - 4, y - 24, 9, 24, P.s); b.path([x + u - 4, y, x + u - 4, y - 24], TUSH, 1); b.path([x + u + 4, y, x + u + 4, y - 24], TUSH, 1); } chShape(b, [x - 19, y - 24, x - 21, y - 32, x + 19, y - 33, x + 18, y - 24], P.S); b.path([x - 4, y - 32, x - 3, y - 25], TUSH2, 1); b.path([x - 14, y - 33, x - 6, y - 33], P.g, 2); }
  { const x = X(640), y = G0(640); chStones(b, x, y, [-9, 0, -10, -16, -4, -26, 3, -27, 8, -16, 10, 0]); chStones(b, x, y, [-9, 0, -10, -16, -4, -13, -2, 0], 's'); b.path([x - 3, y - 26, x + 3, y - 26], P.g, 2); }
  /* курган с дверью и дубом */ { const x = X(850), y = G0(850) + 1; b.path([x + 5, y - 20, x + 6, y - 32], P.n, 3); for (const [u, v] of [[-7, -40], [16, -39]]) b.path([x + 5, y - 28, x + u * .7, y + v + 6], P.n, 2); chCrown(b, x + 5, y - 43, 17, ['G', 'g', 'l'], 5); const q = []; for (let i = 0; i <= 10; i++) { const u = i / 10; q.push(x - 16 + u * 31, y - Math.sin(Math.pow(u, .8) * Math.PI) * 23); } b.poly([...q, x + 15, y + 2, x - 16, y + 2], P.g); b.path(q, TUSH, 1); for (let i = 0; i < 26; i++) b.set(x - 9 + hash2(i, 1, 9) * 20, y - 2 - hash2(i, 2, 9) * 15, P[i & 1 ? 'l' : 'G']); b.rect(x - 13, y - 14, 11, 15, P.S); b.path([x - 14, y, x - 14, y - 14, x - 2, y - 14, x - 2, y], TUSH, 1); b.rect(x - 10, y - 10, 5, 11, P.k); chAt(b, CHSIGN.stone, x + 4, y + 1); }
  { const x = X(990), y = G0(990); chShape(b, [x - 5, y - 6, x + 6, y - 6, x + 5, y - 4, x + 4, y, x - 4, y, x - 5, y - 4], P.S); } chStakes(b, X(1032), G0(1040), 4, 14);
  /* застава */ { const y = G0(1260), a = X(1178), z = X(1428); chSteps(b, X(1080), G0(1070) - 1, X(1176), y - 1, 6); b.rect(a, y - 30, z - a, 30, P.s); b.rect(a, y - 44, 8, 44, P.S); b.rect(z - 9, y - 52, 9, 52, P.S); for (let j = 0; j < 52; j += 4) for (let x = a; x < z; x++) if (b.get(x, y - j) === P.s && (j === 0 || (x + j) % 9 === 0)) b.set(x, y - j, P.d); for (let x = a; x < z - 8; x += 4) b.rect(x, y - (x < a + 8 ? 47 : 33), 2, 3, P.S); b.path([a, y, a, y - 44, a + 8, y - 44, a + 8, y - 30, z - 9, y - 30, z - 9, y - 52, z, y - 52, z, y], TUSH, 1); chArch(b, X(1255), y, 12, 20, P.k); chArch(b, X(1255), y, 6, 10, P.b); b.rect(z - 7, y - 30, 4, 11, P.r); b.path([X(1300), y - 14, z - 10, y - 14], P.n, 2); b.path([X(1310), y - 14, X(1310), y], P.n, 1); b.path([X(1370), y - 14, X(1370), y], P.n, 1); }
  { const x = X(1446), y = G0(1420); chShape(b, [x - 5, y, x - 4, y - 14, x - 7, y - 20, x - 3, y - 25, x - 3, y - 31, x, y - 34, x + 4, y - 31, x + 4, y - 25, x + 7, y - 20, x + 5, y - 14, x + 5, y], P.S); b.rect(x - 2, y - 28, 6, 1, TUSH); b.path([x + 1, y - 22, x + 1, y - 13], TUSH2, 1); }
  /* река и мост */ { const y = G0(1420), a = X(1446), z = X(1786), lo = y + 26; for (let x = a - 2; x < z + 3; x++) for (let j = lo; j < lo + 9; j++) b.set(x, j, (j & 1) && (x + j * 3) % 9 < 5 ? P.c : P.b); for (const [p, q] of [[a, X(1580)], [X(1640), z]]) { b.rect(p, y, q - p, 5, P.S); b.path([p, y, q, y], TUSH, 1); b.path([p, y + 5, q, y + 5], TUSH, 1); for (let x = p + 2; x < q - 1; x += 5) b.rect(x, y - 4, 3, 4, P.S), b.rect(x, y - 5, 3, 1, TUSH); } for (const x of [a + 1, X(1540), X(1690), z - 4]) { b.rect(x, y + 6, 4, 21, P.s); b.path([x, y + 6, x, lo], TUSH, 1); b.path([x + 4, y + 6, x + 4, lo], TUSH, 1); } for (const [p, q] of [[a + 5, X(1540)], [X(1690) + 4, z - 4]]) { const r = (q - p) / 2; for (let x = p; x <= q; x++) { const u = (x - p - r) / r, v = Math.round(y + 14 - Math.sqrt(Math.max(0, 1 - u * u)) * 8); for (let j = y + 6; j < v; j++) b.set(x, j, P.s); b.set(x, v, TUSH); } } for (let i = 0; i < 6; i++) b.path([X(1590) + i * 2, lo + 2, X(1586) + i * 2 + (i & 1), lo - 7 - i * 3 % 5], P.n, 1); if (G.won.bog) chLadder(b, X(ROPEX) + 6, y + 5, lo + 2); const u = X(1768); chShape(b, [u - 5, y, u - 4, y - 15, u - 6, y - 20, u - 2, y - 18, u + 1, y - 22, u + 4, y - 18, u + 6, y - 19, u + 5, y], P.S); }
  /* колоннада */ { const y = G0(1900); for (const [x, h] of [[1880, 34], [2010, 34]]) chPillar(b, X(x), y, 8, h); chShape(b, [X(1830), y - 34, X(1830), y - 43, X(2012), y - 43, X(2006), y - 38, X(2012), y - 34], P.S); for (let x = X(1840); x < X(1996); x += 5) b.rect(x, y - 40, 3, 3, P.s); b.path([X(1860), y - 33, X(1980), y - 33], P.g, 2); chPillar(b, X(2110), y, 9, 14); for (const x of [2214, 2374]) chPillar(b, X(x), y, 8, x < 2300 ? 46 : 56); }
  { const x = X(2216), y = G0(2216); chShape(b, [x - 9, y, x - 11, y - 10, x - 7, y - 13, x - 9, y - 17, x - 4, y - 16, x - 3, y - 20, x + 1, y - 18, x + 4, y - 22, x + 5, y - 17, x + 9, y - 6, x + 9, y], P.S); b.path([x - 11, y - 10, x + 5, y - 17], TUSH, 1); b.rect(x + 1, y - 10, 5, 2, TUSH); chStakes(b, X(2290), y, 5, 15); }
  { const x = X(2436), y = G0(2436); b.path(bend([[x, y], [x + 1, y - 14], [x - 1, y - 24]], 0, 2), P.n, 4); for (const q of [[[x, y - 18], [x - 9, y - 27], [x - 14, y - 26]], [[x, y - 22], [x - 4, y - 35], [x - 2, y - 44]], [[x + 1, y - 20], [x + 10, y - 30], [x + 13, y - 39]]]) { b.path(bend(q, 0, 2), P.n, 2); b.path(bend(q.slice(1), 0, 2), TUSH, 1); } chAt(b, CHSIGN.stone, X(2400), y + 1); }
  /* туман, скала и врата Чертога */ { const y = G0(2700), a = X(2480), z = X(3170); chShape(b, [a, y, a + 3, y - 34, a + 9, y - 40, a + 15, y - 62, a + 34, y - 70, a + 52, y - 66, a + 70, y - 78, z - 4, y - 70, z, y], P.d); for (let i = 0; i < 9; i++) b.path([a + 8 + i * 9, y, a + 9 + i * 9, y - 30 - hash2(i, 4, 6) * 34], TUSH, 1); for (const x of [2600, 2900, 3036]) chPillar(b, X(x), y, 8, 60); const c = X(2810); b.rect(c - 14, y - 60, 29, 60, P.s); b.path([c - 14, y, c - 14, y - 60, c + 14, y - 60, c + 14, y], TUSH, 1); for (const u of [-12, 1]) { b.rect(c + u, y - 57, 11, 57, P.G); b.path([c + u, y, c + u, y - 57, c + u + 11, y - 57, c + u + 11, y], TUSH, 1); for (const v of [51, 24]) chShape(b, [c + u + 3, y - v, c + u + 8, y - v, c + u + 8, y - v + 18, c + u + 3, y - v + 18], P.g); } b.rect(c - 2, y - 30, 1, 3, P.y); b.rect(c + 2, y - 30, 1, 3, P.y); chMist(b, X(2523), y - 1, 40); }
  return b;
}

function chBor() {
  const M = CHBOR; if (!M.pts.length) M.pts = LANDS.forest.tables.HPTS; const b = new Buf(M.w, M.h), X = x => Math.round(chX(M, x)), P = CHPAL, top = chGround(b, M, { gap: x => x > 1454 && x < 1552 }), G0 = x => top[clamp(X(x), 0, M.w - 1)], R = rng(12);
  /* стволы и ели в глубине */ for (let x = 60; x < 2460; x += R.int(26, 58)) if (!(x > 1120 && x < 1420) && !(x > 1430 && x < 1600)) chFir(b, X(x), G0(x), R.int(20, 46), R.int(0, 2));
  const trunk = (x, w, h) => { const q = X(x), y = G0(x); b.rect(q - w / 2, y - h, w, h, P.N); b.rect(q + w / 2 - Math.max(1, w * .34), y - h, Math.max(1, w * .34), h, P.n); b.path([q - w / 2, y, q - w / 2, y - h], TUSH, 1); b.path([q + w / 2, y, q + w / 2, y - h], TUSH, 1); for (let j = 4; j < h; j += 7) b.rect(q - 1, y - j, 1, 3, TUSH2); for (let j = 0; j < 14; j++) for (let i = -w; i <= w; i++) if (hash2(q + i, j, 3) > j / 13) { const k = (y - h + j) * b.w + Math.round(q + i); if (k >= 0) b.d[k] = 0; } for (let j = 16; j < h * .62; j += 11) { const d = (j / 11 | 0) & 1 ? 1 : -1, a = q + d * w / 2, l = 9 + hash2(q, j, 4) * 7; b.poly([a, y - h + j - 2, a + d * l, y - h + j + 5, a + d * l * .5, y - h + j + 3.4, a, y - h + j + 3], P.G); b.path([a, y - h + j - 2, a + d * l, y - h + j + 5], TUSH, 1); } };
  { const x = X(0), y = G0(20); chStones(b, x, y, [-12, 0, -12, -44, -5, -52, 4, -46, 9, -28, 8, 0]); chArch(b, x + 1, y, 8, 14, P.Y); } chAt(b, CHSIGN.stone, X(112), G0(112) + 1);
  for (const [x, w, h] of [[150, 5, 66], [262, 6, 74], [430, 4, 60]]) trunk(x, w, h);
  /* ель-мать */ { const x = X(538), y = G0(538); chShape(b, [x - 14, y, x - 9, y - 16, x - 8, y - 78, x + 8, y - 78, x + 9, y - 16, x + 15, y], P.N); b.poly([x + 4, y - 78, x + 8, y - 78, x + 9, y - 16, x + 14, y, x + 6, y], P.n); for (const u of [-5, -1, 3]) b.path([x + u, y - 74, x + u - 1, y - 24], TUSH2, 1); chArch(b, x, y, 10, 16, P.k); b.rect(x - 1, y - 6, 3, 5, P.y); for (const [u, v, d] of [[-8, -70, -1], [8, -62, 1], [-8, -50, -1]]) b.poly([x + u, y + v - 3, x + u + d * 13, y + v + 6, x + u, y + v + 4], P.G); b.path([x - 7, y - 40, x - 4, y - 41], P.Y, 2); b.path([x + 5, y - 32, x + 8, y - 33], P.Y, 2); }
  /* помосты ловчего */ { trunk(800, 5, 70); trunk(1004, 7, 74); const y = G0(800) - 26, z = G0(1000) - 38; b.rect(X(772), y, X(1046) - X(772), 2, P.N); b.path([X(772), y - 1, X(1046), y - 1], TUSH, 1); b.path([X(772), y + 2, X(1046), y + 2], TUSH, 1); for (let x = X(842); x < X(970); x += 3) b.rect(x, y - 4 + Math.round(Math.sin((x - X(842)) / 16 * Math.PI) * 1.4), 1, 3, P.n); b.rect(X(974), z, 8, 2, P.N); b.path([X(974), z - 1, X(1034), z - 1], TUSH, 1); chLadder(b, X(900), y + 3, G0(880) - 1); chStakes(b, X(884), G0(870), 7, 13); chShape(b, [X(724), G0(730), X(722), G0(730) - 9, X(754), G0(730) - 9, X(752), G0(730)], P.N); }
  /* двор Ульфа */ { const x = X(1276), y = G0(1276); b.rect(x - 11, y - 11, 23, 11, P.N); for (let j = 2; j < 11; j += 3) b.rect(x - 11, y - j, 23, 1, P.n); b.path([x - 11, y, x - 11, y - 11, x + 11, y - 11, x + 11, y], TUSH, 1); chShape(b, [x - 15, y - 9, x, y - 27, x + 15, y - 9], P.n); b.path([x - 15, y - 10, x, y - 28, x + 15, y - 10], P.g, 2); b.path([x - 3, y - 31, x, y - 27, x + 3, y - 31], TUSH, 1); b.rect(x + 2, y - 8, 4, 8, P.d); b.rect(x - 7, y - 8, 5, 4, P.y); b.path([x - 5, y - 8, x - 5, y - 5], TUSH, 1); chShape(b, [X(1086), y, X(1086), y - 9, X(1126), y - 9, X(1126), y], P.v); }
  for (const [x, h, c] of [[1400, 40, 'o'], [1432, 34, 'R'], [1582, 42, 'o'], [1622, 34, 'o']]) { const q = X(x), y = G0(x === 1432 ? 1440 : x); b.rect(q - 1, y - h, 2, h, P.w); b.path([q - 2, y, q - 2, y - h], TUSH, 1); for (let j = 3; j < h; j += 6) b.set(q, y - j, TUSH); chCrown(b, q, y - h, 11, [c, 'o', 'y'], x); }
  /* ручей */ { const a = X(1454), z = X(1552), y = G0(1440); chStones(b, a - 4, y + 2, [0, 0, 0, -16, 4, -20, 16, -20, 20, -15, 20, 0]); for (let j = -18; j < 2; j++) { b.rect(a + 4, y + j, 4, 1, j % 3 ? P.c : P.w); } for (let x = a - 1; x < z + 1; x++) for (let j = y + 1; j < y + 8; j++) b.set(x, j, (j & 1) && (x + j * 3) % 7 < 4 ? P.c : P.b); }
  /* гать вниз, в Топь */ { const x = X(GATX), y = G0(GATX); for (let i = 0; i < 4; i++) { b.rect(x - 6 + i, y + 2 + i * 3, 9 + i, 3, TUSH); b.rect(x - 5 + i, y + 2 + i * 3, 8 + i, 2, i & 1 ? P.N : P.n); } }
  /* лежачий дуб, под ним спит тролль */ { const a = X(1712), z = X(1976), y = G0(1800); for (const [u, v] of [[-7, -14], [-9, -22], [-4, -30], [-8, -4]]) b.path([a + 2, y - 18, a + u, y + v], P.n, 2); chShape(b, [a, y, a - 1, y - 27, a + 8, y - 29, z, y - 28, z + 1, y], P.N); for (const v of [6, 12, 24]) b.path([a + 2, y - v, z - 2, y - v - 1], P.n, 1); b.path([a + 4, y - 29, z - 4, y - 29], P.g, 2); chArch(b, X(1846), y, 15, 15, P.k); b.ellipse(X(1846) - 1, y - 4, 6, 4.4, P.g); b.rect(X(1846) + 2, y - 4, 2, 1, TUSH); b.ellipse(z - 1, y - 14, 3, 9, P.p); b.ellipse(z - 1, y - 13, 1.6, 6, P.c); }
  /* волчье логово */ { const x = X(2168), y = G0(2168); chStones(b, x, y, [-14, 0, -14, -15, -7, -17, -5, -30, 9, -30, 15, -14, 16, 0]); chStones(b, x, y, [-14, 0, -14, -15, -7, -14, -6, 0], 's'); chArch(b, x + 2, y, 12, 13, P.k); for (const u of [-1, 3]) b.rect(x + u, y - 6, 2, 1, P.y); b.path([x - 4, y - 30, x + 7, y - 30], P.g, 2); }
  trunk(2060, 5, 72); trunk(2424, 6, 70);
  /* круг камней и котёл */ { const y = G0(2700); for (const [x, w, h, t] of [[2458, 7, 48, 0], [2546, 7, 46, 0], [2632, 7, 30, 1], [2716, 8, 36, -1], [2930, 8, 38, 1], [3006, 7, 30, -1], [3084, 8, 42, 0]]) { const q = X(x); chShape(b, [q - w / 2, y, q - w / 2 + t, y - h + 3, q + t, y - h, q + w / 2 + t, y - h + 5, q + w / 2, y], P.S); b.path([q + 1, y - h + 9, q + 1, y - 8], TUSH2, 1); b.set(q - 1, y - h + 12, TUSH); b.path([q - w / 2 + 1, y - h + 3, q + 1, y - h + 1], P.g, 1); } chShape(b, [X(2458) - 5, y - 48, X(2458) - 4, y - 54, X(2546) + 4, y - 56, X(2546) + 5, y - 47], P.S); chMist(b, X(2502), y - 1, 44); const c = X(2822); b.path([c - 8, y, c, y - 22, c + 8, y], P.n, 1); b.path([c, y - 21, c, y - 12], TUSH, 1); b.poly([c - 6, y - 11, c + 6, y - 11, c + 4, y - 4, c - 4, y - 4], TUSH); b.rect(c - 5, y - 12, 11, 1, P.y); b.poly([c - 3, y, c, y - 4, c + 3, y], P.o); }
  return b;
}

/* под дорогой — маленький набросок усыпальницы и ходы к ней */
function chMini(b, X, G0) {
  const n = ROOMDEF.filter(chSeen); if (!n.length) return; const x0 = X(790) + 2, x1 = X(1255), k = (x1 - x0 - 8) / TOMBW, y0 = 116, Y = h => y0 + (F1 - h) / 800 * 21, dots = (pts, c) => { const q = bend(pts, 0, 1); for (let i = 0; i < q.length; i += 2) if ((i >> 1) % 4 < 2) b.set(q[i], q[i + 1], c); };
  for (const r of n) { const a = Math.round(x0 + 4 + r.x0 * k), w = Math.max(3, Math.round((r.x1 - r.x0) * k)), m = (r.x0 + r.x1) / 2, z = Math.round(Y(r.lo(m))), t = Math.min(z - 3, Math.round(Y(r.hi(m)))); b.rect(a - 1, t - 1, w + 2, z - t + 2, TUSH); b.rect(a, t, w, z - t, r.id === 'lake' ? CHPAL.b : VEL[7]); }
  if (n.some(r => r.id === 'ship')) { const a = x0 + 4 + 2977 * k; b.rect(a - 3, Y(F4) - 2, 7, 1, CHPAL.n); b.set(a, Y(F4) - 3, CHPAL.R); } dots([[X(790), G0(790) + 5], [x0 - 1, 106], [x0 + 2, Y(F1) - 2]], CHPAL.r); if (G.taken.port || G.taken.rise) dots([[x1 - 3, Y(F4) - 4], [x1 + 1, 118], [x1, G0(1255) + 17]], CHPAL.r);
}

/* ---------- лист на экране ---------- */
const CHLAND = {
  road: { M: CHROAD, seed: 57, art: chRoad, mini: chMini, end: 2700, chests: { c1: 0, c2: 6, c3: 0, c4: 0, c5: 32, c6: 43 }, lists: { CHESTS: CHESTS.slice(), FINDS: [...FINDS, ...SECRETS] }, places: [[560, 'Стоянка'], [1070, 'Луг с курганом'], [1430, 'Застава'], [1800, 'Мост'], [2480, 'Колоннада'], [1e9, 'Врата Чертога']], foe: 'Хрунгнир' },
  forest: { M: CHBOR, seed: 73, art: chBor, mini: (...a) => chMiniPit(...a), end: 2822, chests: { w1: 28, w2: 28, w3: 30 }, lists: LANDS.forest.tables, places: [[440, 'Опушка'], [700, 'Ель-мать'], [1070, 'Помосты ловчего'], [1430, 'Двор Ульфа'], [1640, 'Ручей'], [2060, 'Лежачий дуб'], [2440, 'Волчье логово'], [1e9, 'Круг камней']], foe: 'Сэхримнир' },
  tomb: { M: CHTOMB, seed: 41, art: () => chTomb(chSeen), end: 2977, lists: TOMBLOOT, foe: 'Торгрим', rooms: ROOMDEF, floor: F4 },
};
const CHNAME = { cell: 'Кладовая', tower2: 'Верхняя сторожевая', tower3: 'Нижняя сторожевая', ship: 'Зал ладьи' }, chRoomName = r => CHNAME[r.id] || r.name[0] + r.name.slice(1).toLowerCase();
const CHART = { id: '', t: 0, cv: null, z: 0, papers: {}, tap: '' };
/* пройденное: у земли под небом — от и до, у подземной — палаты */
function walked() { if (DEEP) return; const r = Math.min(190, V.w / 2 - 16), a = Math.round(G.cam.x - r), z = Math.round(G.cam.x + r), q = G.walk[LAND.id]; if (!q) G.walk[LAND.id] = [a, z]; else { if (a < q[0]) q[0] = a; if (z > q[1]) q[1] = z; } }
/* в старой записи пути нет: он виден по зажжённым очагам и победам */
const walkOf = d => d.walk || { road: [0, d.bossDead || d.won?.road ? 3200 : d.fires?.[1] ? 2560 : 620], ...(d.fires?.[2] || d.won?.forest ? { forest: [0, d.won?.forest ? 3200 : d.fires?.[3] ? 2560 : 1420] } : {}) };
/* На вольном листе виден рельеф всех земель. Сам герой по-прежнему
   открывает палаты шаг за шагом. В журнале считаем только его следы. */
const chSeen = r => G.roam || been(r);
const chKnown = id => G.roam || id === LAND.id || (CHLAND[id].rooms ? CHLAND[id].rooms.some(been) : !!G.walk[id]);
/* где это на листе */
const chSpot = (id, x, h) => { const { M, rooms, spot } = CHLAND[id]; return spot?.(x, h) || (rooms ? [chX(M, x), chY(M, h)] : [chX(M, x), M.y - chLow(M, x) / M.k - Math.max(0, h - chLow(M, x)) * .3]); };
const chPlace = (id,x,h) => {
  const d=CHLAND[id],rooms=d.rooms;
  const place=d.place?.(x,h);if(place)return place;
  if(rooms){
    let r=rooms.find(q=>x>=q.x0-8&&x<q.x1+8&&h>=q.lo(clamp(x,q.x0,q.x1-1))-12&&h<q.hi(clamp(x,q.x0,q.x1-1))+8);
    // В середине двадцатипиксельного проёма тоже можно оставить метку.
    // Достаточно побывать хотя бы в одной из соседних комнат.
    const p=LANDS[id]?.below;
    if(!r&&p){
      const cut=p.cuts.find(([a,z,u,v])=>x>=a&&x<=z&&h>=u-12&&h<v+8);
      if(cut){
        const [a,z,u]=cut;
        const next=rooms.filter(q=>q.bot===u&&(q.x1===a||q.x0===z));
        r=next.find(chSeen)||next[0];
      }
    }
    return r?{s:chRoomName(r),on:chSeen(r)}:null;
  }
  const q=d.places.find(p=>x<p[0]),w=G.walk[id]||[0,0];
  return {s:q[1],on:G.roam||x>w[0]-40&&x<w[1]+40};
};
function chBake(id) {
  const D = CHLAND[id], { M } = D, b = D.art(), out = CHART.papers[id] || (CHART.papers[id] = chSheet(M.w, M.h, D.seed)), q = new Buf(M.w, M.h); q.d.set(out.d);
  D.mini?.(b, x => Math.round(chX(M, x)), x => Math.round(M.y - chLow(M, x) / M.k));
  if (!D.rooms && !G.roam) {
    const [a,z] = G.walk[id] || [0,0], A = a < 200 ? -99 : chX(M,a), Z = z > (D.len || 3160) - 200 ? 999 : chX(M,z);
    for(let y=0;y<M.h;y++) for(let x=0;x<M.w;x++){
      const n = (vnoise(y / 5, 1, 19) - .5) * 9 + (hash2(x, y, 20) - .5) * 7;
      if(x<A+n || x>Z+n) b.d[y*M.w+x]=0;
    }
    const edge=x=>Math.round(M.y-chLow(M,M.x0+x*chS(M))/M.k)-12;
    if(Z<900)chAt(b,CHSIGN.ask,Z+13,edge(Z));
    if(A>24)chAt(b,CHSIGN.ask,A-13,edge(A));
  }
  for (let i = 0; i < q.d.length; i++) if (b.d[i] && out.d[i] && out.d[i] !== VEL[0]) q.d[i] = b.d[i]; return q.canvas();
}
/* метки поверх листа: очаги, огни, сундуки, выходы, угли, босс и сам герой */
/* оружие, мимо которого прошли: знак места, пока оно не взято */
const HAUNTS = [];
function chMarks(id) {
  const D=CHLAND[id],tomb=!!D.rooms,here=(x,h)=>chPlace(id,x,h)?.on,m=[],T=G.taken;
  const put=(s,x,h,dy=0,ink)=>{
    const [a,y]=chSpot(id,x,h??0),mark={s,x:a,y:y-dy};
    if(ink)mark.ink=typeof ink==='string'?{x,h:h||0,label:ink}:ink;
    m.push(mark);
  };
  const liveChests=LAND.id===id&&LAND.north;
  const chests=liveChests?G.chests:D.lists.CHESTS;
  const rise=q=>liveChests&&!q.h?0:D.chestRise?.(q)??D.chests[q.id];
  for(const q of chests)if(here(q.x,q.h||0)){
    const ink=LANDS[id].north?northChestPoint(q,id):null;
    put(T[q.id]?'open':'chest',q.x,tomb?q.h:0,tomb?0:rise(q),ink);
  }
  /* ус Альвиса чует всё, что ещё не найдено, и там, где не хожено */
  if (MOD.know) { for (const q of chests) if (!T[q.id] && !here(q.x, q.h || 0)) { tomb ? put('chest', q.x, q.h) : put('chest', q.x, 0, rise(q)); m[m.length - 1].dim = 1; } for (const q of D.lists.FINDS) if (!T[q.id]) { put('wink', q.x, q.h || 0, tomb ? 0 : 3); m[m.length - 1].dim = 1; } }
  for (const q of HAUNTS) if (q.land === id && q.on() && here(q.x, q.h || 0)) put(q.s, q.x, q.h0 || 0, q.dy || 0);
  if (id === 'tomb') for (const [i, x, h] of [[0, 870, F1 + 90], [1, 144, F2], [2, 466, F3]]) if (here(x, h)) put(litOf(i) ? 'cold' : 'bowl', x, h);
  if (G.known[id] && !G.won[id]) put('foe', D.end, D.floor || 0, D.up ?? (tomb ? 22 : 46)); if (G.stain && G.stain.land === id) put('coals', G.stain.x, G.stain.h || 0);
  const go = (x, h, d, dy = 0) => { const [a, y] = chSpot(id, x, h); m.push({ way: d, x: a, y: y - dy }); }; if (id === 'road') { go(-60, 0, 'l', 8); if (T.barrow) go(790, 0, 'd', 21); if (T.port) go(1255, 0, 'd', 27); if (ropeOn()) go(ROPEX, 0, 'd', 13); } if (id === 'forest') { go(-70, 0, 'l', 8); if (G.won.forest) go(3150, 0, 'r', 8); if (here(DENX)) go(DENX, 0, 'd', 21); if (G.won.mine) go(FALLX, 0, 'd', 30); if (here(GATX)) go(GATX - 10, 0, 'd', -16); } if (id === 'tomb') { go(-30, F0, 'l', 5); if (T.rise) go(3240, F4 + 60, 'u'); } if (id === 'mine') { go(-26, M0, 'l', 6); if (G.won.mine) go(3920, M3, 'r', 8); } if (id === 'bog') { go(-70, 0, 'l', 8); if (G.won.bog) go(BOGEND + 60, 0, 'r', 8); } if (id === 'holm') { go(620, 0, 'l', 14); if (G.won.holm) go(ROPES.holm.x, 0, 'u', 46); }
  northChartNotes(id,m,here,put,go);
  /* Огонь не должен пропадать под стрелкой, даже у самого входа. */
  for (const f of northFires(id)) if (G.fires[f.i] || here(f.x, f.h || 0)) {
    put(G.fires[f.i] ? 'fire' : 'ash', f.x, f.h || 0);
    m[m.length-1].fire=f.i;
  }
  // На свободном месте очаг отмечен тем же медальоном, что в атласе.
  // Рядом со стрелкой, сундуком или находкой уменьшаем обод.
  const fixed=m.filter(a=>a.fire==null&&a.s!=='marker'&&a.s!=='coals');
  for(const a of m)if(a.fire!=null){
    const {x,y}=a;
    const crowded=fixed.some(other=>{
      if(other.way)return Math.hypot(x-other.x,y-8-other.y)<14;
      const r=chStampBounds(other);
      return r.l<x+8.5&&r.r>x-8.5&&r.b>y-17&&r.t<y;
    });
    if(!crowded)a.badge=a.s==='fire'?CH_FLAME:CH_CINDERS;
  }
  chFloatSigns(id,m);
  return m;
}
/* Снимок для сумки и для маленького листа в переплёте карты мира.
   Держим их раздельно, иначе при возврате из атласа теряется выбор. */
function chPage(id) {
  return {id,cv:chBake(id),marks:chMarks(id),selected:null,fire:null,tap:''};
}
function showChart(id = LAND.id) {
  if(!chKnown(id)) id=LAND.id;
  Object.assign(CHART,chPage(id),{z:0,fresh:true,zoom:null,fireSelect:null});
  const lands=$id('lands'),index=el('label','roam-select'),select=el('select');
  const ids=new Set([...northChartLinks(id),...Object.keys(NORTH_PINS).filter(chKnown)]);
  select.setAttribute('aria-label','Выбрать карту местности');
  for(const k of ids) {
    const o=el('option','',northTitle(k));o.value=k;select.append(o);
  }
  select.value=id;
  select.onchange=()=>{
    if(select.value===id)return;
    snd('ui');showChart(select.value);
    if(!V.touch)lands.querySelector('select').focus({preventScroll:true});
  };
  index.append(select);
  lands.replaceChildren(index);
  const fires=CHART.marks.filter(m=>m.fire!=null);
  if(fires.length) {
    const row=el('div','chart-fires');
    const label=el('label','roam-select'),list=el('select');
    const start=el('option','','Костры');
    start.value='';start.disabled=true;list.append(start);
    list.setAttribute('aria-label','Выбрать костёр');
    for(const m of fires){
      const o=el('option','',FIRES[m.fire].name+(G.fires[m.fire]?'':' · погас'));
      o.value=m.fire;list.append(o);
    }
    list.onchange=()=>{snd('ui');chPickFire(Number(list.value),true);};
    CHART.fireSelect=list;
    label.append(CH_FLAME.canvas(),el('span'),list);
    const move=d=>()=>{
      const i=fires.findIndex(f=>f.fire===CHART.fire);
      const f=fires[i<0?(d<0?fires.length-1:0):(i+d+fires.length)%fires.length];
      chPickFire(f.fire,true);
    };
    const prev=sagaBtn('‹',move(-1)), next=sagaBtn('›',move(1));
    prev.setAttribute('aria-label','Предыдущий очаг');next.setAttribute('aria-label','Следующий очаг');
    row.append(prev,label,next);lands.append(row);
  }
  const tools=el('div','chart-tools');
  const hero=atlasBtn('','Показать, где ты сейчас',()=>{
    if(id!==LAND.id)return showChart(LAND.id);
    CHART.selected=null;CHART.fire=null;CHART.fresh=true;CHART.tap='';chWords();
  });
  hero.append(CHSIGN.hero.canvas());
  const minus=atlasBtn('−','Отдалить',()=>chZoom(1/1.5));
  const plus=atlasBtn('+','Приблизить',()=>chZoom(1.5));
  tools.append(sagaBtn('Карта мира',()=>openAtlas(id,'bag'),'main'),hero,
    minus,atlasBtn('Обзор','Показать всю местность',()=>chZoom(0)),plus);
  lands.append(tools);
  CHART.minus=minus;CHART.plus=plus;
  $id('chart').setAttribute('aria-label',northTitle(id)+' · '+(G.roam?'Карта местности':'Карта пройденных мест'));
  chWords();
}
function chPickFire(i,center=false) {
  const f=FIRES[i], label=f.name+(G.fires[i]?' · горит':' · погас');
  CHART.fire=i;CHART.selected={x:f.x,h:f.h||0,label};CHART.tap=label;
  if(center)CHART.fresh=true;
  chWords();
}
/* Радиус отмеряем на листе. В подземелье у каждого яруса своя высота,
   а на дороге огонь может гореть на помосте над землёй. */
function chHitFire(page,x,y,radius) {
  let best=null, dist=radius;
  for(const m of page.marks) if(m.fire!=null) {
    const d=Math.hypot(m.x-x,m.y-(m.badge?8:4)-y);
    if(d<dist){best=m.fire;dist=d;}
  }
  return best;
}
/* Над воротами стрелка поднята на 16 точек листа. В подземелье
   это порой другой ярус. Берём выход у самой стрелки и ставим
   метку на порог. У соседних стрелок на Броде выбираем ближнюю. */
function chHitExit(page,x,y) {
  let target,dist=6.5;
  for(const m of page.marks)if(m.exit){
    const d=Math.hypot(m.x-x,m.y-y);
    if(d<dist){dist=d;target=m.exit;}
  }
  if(target)return {on:true,s:target.label,target};
}
function chWords() {
  const {id,tap}=CHART,D=CHLAND[id],T=G.taken,box=$id('where');
  const at=id===LAND.id?chPlace(id,P.x,16-P.y):null;
  const n=l=>l.filter(q=>T[q.id]).length,p=el('p','nums');
  const add=(s,a,z,icon)=>{
    const q=el('span','',s+' ');
    if(icon)q.prepend(icon.canvas());
    q.append(el('b','',a),' из '+z);p.append(q);
  };
  if(northFires(id).length)add('Костры',northFireCount(id),northFires(id).length,CH_FLAME);
  if(D.lists.CHESTS.length)add('Сундуки', n(D.lists.CHESTS), D.lists.CHESTS.length,CHSIGN.chest);
  const items=northPrizes(id);
  if(D.lists.FINDS.length||items.length)add('Находки', n(D.lists.FINDS)+items.filter(q=>T[q.key]).length, D.lists.FINDS.length+items.length,CHSIGN.wink);
  if(D.rooms)add('Залы', D.rooms.filter(been).length,D.rooms.length);
  if(id==='ring')add('Лучшая волна',T.ringBest||0,9);
  if(id==='bone')add('Короткие пути',naveRoutesOpen(),3);
  if(id==='shipcrypt')add('Щиты ладьи',rowerCount(),7);
   if (id === 'tomb') add('Холодные огни', litAll(), 3); if (id === 'bog' && T.helga === 1) add('Морошка', ['mo0', 'mo1', 'mo2'].filter(k => T[k]).length, 3); if (id === 'mine') add('Машины', ['sluice', 'dry', 'song', 'hot'].filter(k => T[k]).length, 4); const f = D.foe && (G.won[id] || G.known[id]) ? el('p', 'foe' + (G.won[id] ? ' on' : ''), (G.won[id] ? 'Победа · ' : 'Владыка · ') + D.foe) : null;
  const list=CHART.fireSelect;
  if(list){
    list.value=CHART.fire??'';
    const icon=(CHART.fire!=null&&!G.fires[CHART.fire]?CH_CINDERS:CH_FLAME).canvas();
    const name=list.previousElementSibling;
    name.previousElementSibling.replaceWith(icon);
    name.textContent=CHART.fire==null?'Костры':'Костёр '+(1+northFires(id).findIndex(f=>f.i===CHART.fire));
    list.title=list.selectedOptions[0]?.textContent||'Костры';
  }
  box.replaceChildren(el('p','at',tap||(at?'Ты здесь · '+at.s:'Коснись места на карте')));
  northChartActions(id,box);
  box.append(p);if(f)box.append(f);
  if(at&&!tap)box.append(el('p','chart-hint','Выбери место на карте, чтобы поставить метку.'));
  box.scrollTop=0;
}
/* Одна и та же огненная чаша на большой карте, на плане и в списке.
   На пергаменте хорошо виден обод из сажи, ночью — медная насечка. */
const CH_BEACON=Buf.art([
  '....#....','...#r#...','...#or#..','.#roo#r#.','.#oyooy#.',
  '#rowyyor#','#oywwyyo#','#ryywwor#','.##rr##..','..#####..'
],{'#':hex('#180b09'),r:hex('#e94819'),o:hex('#ff8c17'),y:hex('#ffdc45'),w:hex('#fffde1')});
const CH_ASH=chSign([
  '....kk...', '...kck...', '..kSk....','...kSk...', '....k....',
  '.kk...kk.', 'kSSkkkSSk', 'kkSssSs+k', '.kk+++kk.', '..kkkkk..'
]);
function chMedallion(sign,hot,size=17){
  const b=new Buf(size,size),edge=hot?'#ffcd64':'#b8c5c6',base=hot?'#bf6020':'#71808a',mid=size/2;
  for(const [r,top,bottom=top] of [[mid,'#100b07'],[mid-1,edge,base],[mid-2,'#241410','#140c09']]){
    const a=hex(top),z=hex(bottom);
    b.ellipse(mid,mid,r,r,(x,y)=>y<mid?a:z);
  }
  b.blit(sign,mid-4.5,mid-5.5);
  return b;
}
const CH_FLAME=chMedallion(CH_BEACON,true),CH_CINDERS=chMedallion(CH_ASH,false);
const CH_SMALL_FLAME=chMedallion(CH_BEACON,true,13),CH_SMALL_CINDERS=chMedallion(CH_ASH,false,13);
const chStamp=m=>m.badge||(m.s==='fire'?CH_BEACON:m.s==='ash'?CH_ASH:CHSIGN[m.s]);
// Угли и путевой флажок могут оказаться где угодно. Сначала
// оставляем место постоянным знакам, затем на этом же ярусе
// сдвигаем только подписи. Концы пунктиров остаются на цели.
function chStampBounds(m){
  const b=m.way?null:chStamp(m),r=b?b.w/2:7.5;
  return {l:m.x-r,r:m.x+r,t:m.y-(b?b.h:7.5)-(m.s==='coals'?1.5:0),b:m.y+(b?0:7.5)};
}
function chFloatSigns(id,marks){
  const list=marks.filter(q=>q.s==='coals'||q.s==='marker');
  if(!list.length)return;
  const {M,rooms}=CHLAND[id],fixed=marks.filter(q=>!list.includes(q)).map(chStampBounds);
  for(const a of list){
    const pin=a.s==='marker',p=pin?northPin():G.stain;
    const r=chStampBounds(a),hw=(r.r-r.l)/2,h=r.b-r.t;
    const [x,y]=chSpot(id,p.x,p.h||0);
    const target=pin?p:{x:p.x,h:p.h||0,label:'Потерянные угли · '+p.n};
    let best;
    const tryAt=(u,v)=>{
      if(u<hw+5||u>M.w-hw-5||v<h+6||v>M.h-7)return;
      if(fixed.some(q=>u+hw>q.l-1&&u-hw<q.r+1&&v>q.t-1&&v-h<q.b+1))return;
      const score=Math.abs(u-x)*1.32+Math.abs(v-a.y)+(v>y?9:0);
      if(!best||best.score>score)best={x:u,y:v,score};
    };
    // Сначала ищем место над целью. В многоярусном зале отдаём
    // предпочтение соседству по горизонтали перед высоким сдвигом.
    const limit=rooms?14:39;
    for(let i=0;i<=limit;i++){
      tryAt(x,a.y-i);
      if(best)break;
    }
    if(!best||(rooms&&best.score>11)){
      for(let d=8;d<=38;d+=2){
        if(best&&1.32*d>=best.score)break;
        for(const sign of [-1,1])for(const dy of [0,-5,4,-10,8,-14])tryAt(x+d*sign,a.y+dy);
      }
    }
    if(!best){
      for(let i=limit+1;i<M.h&&!best;i++){
        tryAt(x,a.y-i);tryAt(x,a.y+i);
      }
    }
    if(best&&(best.x!==a.x||best.y!==a.y)){
      a.lead={x,y};a.x=best.x;a.y=best.y;
    }
    a.target=target;
    fixed.push(chStampBounds(a));
  }
}
// Рисунок знака может оказаться над соседним коридором. Сначала
// проверяем окрашенные точки самого знака, потом соседние места.
// Приближение к огню при неточном нажатии остаётся у chHitFire.
function chInkTap(page,u,v){
  let best,dist=1.2;
  for(const a of page.marks){
    if(!a.ink&&a.fire==null&&!a.dim)continue;
    const b=chStamp(a);
    const x=u-a.x+b.w/2,y=v-a.y+b.h;
    if(x<-1||x>b.w+1||y<-1||y>b.h+1)continue;
    // У открытой крышки и у погасшего очага внутри пусто.
    if(Math.abs(x-b.w/2)<1.9&&Math.abs(y-b.h/2)<1.9&&dist>.9){
      best=a;dist=.9;
    }
    for(let i=Math.max(0,Math.floor(x)-1);i<=Math.min(b.w-1,Math.floor(x)+1);i++){
      for(let j=Math.max(0,Math.floor(y)-1);j<=Math.min(b.h-1,Math.floor(y)+1);j++){
        if(!b.d[i+j*b.w])continue;
        const d=Math.hypot(i+.5-x,j+.5-y);
        if(d<dist){dist=d;best=a;}
      }
    }
  }
  if(!best)return;
  if(best.dim)return {on:false};
  if(best.fire!=null)return {fire:best.fire};
  const target=best.ink;
  // Подробное название из местного рисунка, только если он
  // указывает ровно на тот же предмет и тот же этаж.
  const local=CHLAND[page.id].tap?.(u,v)?.target;
  const label=local?.x===target.x&&local.h===target.h&&(!target.chest||local.chest||!G.taken[target.chest])?
    local.label:target.label;
  return {on:true,s:label,target:{...target,label}};
}
function chFloatTap(page,u,v){
  for(const m of page.marks)if(m.target){
    const r=chStampBounds(m);
    if(u>=r.l&&u<r.r&&v>=r.t&&v<r.b)
      return {on:true,s:m.target.label,target:m.target};
  }
}
function chDrawLeads(q,marks,z){
  for(const a of marks)if(a.lead){
    const x0=a.lead.x,y0=a.lead.y-1,x1=a.x-(a.s==='marker'?2:0),y1=a.y;
    const n=Math.floor(Math.hypot(x1-x0,y1-y0)/3);
    q.fillStyle=a.s==='marker'?'#943224':'#a16125';
    for(let i=0;i<n;i++)q.fillRect(rn(lerp(x0,x1,i/n))*z,rn(lerp(y0,y1,i/n))*z,z,z);
  }
}
// Держим остриё шлема над своим костром и входом. Если над ним
// уже кромка подземного листа, сначала ищем место на том же ярусе.
// Точка опоры и слой касаний всегда остаются в координатах земли.
function chKnightSpot(page,[x,y]){
  if(!page.marks?.length)return {y};
  const items=[];
  for(const m of page.marks){
    const r=chStampBounds(m);
    if(x<=r.l-6.5||x>=r.r+6.5||Math.abs(m.y-y)>90)continue;
    items.push([r.t,r.b]);
  }
  const edge=(start,d)=>{
    let a=start;
    for(let i=0;i<items.length+1;i++){
      const lo=d===1?a-19:a,hi=d===1?a:a+19;
      const hit=items.find(([t,b])=>lo<b+1&&hi>t-1);
      if(!hit)return a;
      a=d===1?hit[0]-1:hit[1]+1;
    }
    return a;
  };
  const top=edge(y,1);
  if(top>=24&&y-top<41)return {y:top};
  // Сбоку шлем не опускается в коридор ниже. На узкой
  // развилке делаем шаг за флажок и угли на том же ярусе.
  const side=(dist,lifts)=>{
    for(const dy of lifts)for(const dir of [1,-1]){
      const u=x+dist*dir,v=y+dy;
      if(u<13||u>page.cv.width-13||v<18||v>page.cv.height-5)continue;
      if(page.marks.some(m=>{
        const r=chStampBounds(m),cx=u-2*dir;
        return r.t<v+1&&r.b>v-15&&r.l<cx+8.5&&r.r>cx-8.5;
      }))continue;
      return {x:u,y:v,side:dir};
    }
  };
  if(CHLAND[page.id].rooms){
    const same=side(18,[0,-11]);if(same)return same;
  }
  const below=edge(y,-1);
  if(below+25<=page.cv.height&&below-y<=36)return {y:below,reverse:true};
  for(let dist=18;dist<=64;dist+=2){
    const a=side(dist,[0,8,-5,-11,11]);if(a)return a;
  }
  if(below+25<=page.cv.height)return {y:below,reverse:true};
  return {y:Math.max(23,top)};
}
function chPaint(page,c,z,t,me) {
  const q=c.getContext('2d');
  q.imageSmoothingEnabled=false;
  q.clearRect(0,0,c.width,c.height);
  q.drawImage(page.cv,0,0,c.width,c.height);
  const put=(m,x,y)=>{
    const b=chStamp(m), a=b.cv||(b.cv=b.canvas());
    q.drawImage(a,rn((x-a.width/2)*z),rn((y-a.height)*z),a.width*z,a.height*z);
  };
  for(const m of page.marks)if(m.s==='fire'){
    const y=m.y-(m.badge?8:5);
    glowAt(q,m.x*z,y*z,14*z,'255,103,13',.42+.06*Math.sin(t*5+m.x));
  }
  // Узкий обод под соседними знаками. Область касания у сундука
  // остаётся прежней вплоть до внешних точек крышки.
  for(const m of page.marks)if(m.fire!=null&&!m.badge)
    put({badge:m.s==='fire'?CH_SMALL_FLAME:CH_SMALL_CINDERS},m.x,m.y+2);
  chDrawLeads(q,page.marks,z);
  for (const [i,m] of page.marks.entries()) {
    if(m.dim) {
      q.globalAlpha=.62+Math.sin(t*2.6+i*1.7)*.3; put(m,m.x,m.y); q.globalAlpha=1;
    } else if(m.way) {
      const a=made('way'+m.way,()=>{const b=new Buf(13,13);chWay(b,6,6,m.way);return b.canvas();});
      const k=Math.sin(t*3+i)*.8*(m.way==='l'||m.way==='u'?-1:1),u=m.way==='l'||m.way==='r';
      q.drawImage(a,rn((m.x-6.5+(u?k:0))*z),rn((m.y-6.5+(u?0:k))*z),13*z,13*z);
    } else put(m,m.x,m.y-(m.s==='coals'?Math.abs(Math.sin(t*2.4)):0));
  }
  if(me) {
    const place=chKnightSpot(page,me),flip=!!place.reverse;
    if(place.side){
      const a=made('chside',()=>{const b=new Buf(12,12);b.blit(CHSIGN.hero,1,1);b.outline(TUSH);return b.canvas();});
      const p=made('chpoint',()=>{const b=new Buf(6,9);b.poly([1,4,5,1,5,8],CHPAL.R);b.outline(TUSH);return b.canvas();});
      q.save();q.translate(rn(place.x*z),rn((place.y-7)*z));
      q.scale(place.side,1);q.drawImage(p,-12*z,-4*z,6*z,9*z);
      q.scale(place.side*(P.face<0?-1:1),1);q.drawImage(a,-6*z,-6*z,12*z,12*z);q.restore();
    }else{
      const a=made(flip?'chup':'chme',()=>{
        const b=new Buf(12,17);
        b.blit(CHSIGN.hero,1,flip?6:1);
        b.poly(flip?[3,5,9,5,6,1]:[3,12,9,12,6,16],CHPAL.R);
        b.outline(TUSH);return b.canvas();
      });
      const wave=Math.abs(Math.sin(t*2.6))*1.6;
      const y=place.y+(flip?wave:-17-wave);
      q.save();q.translate(rn(me[0]*z),rn(y*z));if(P.face<0)q.scale(-1,1);
      q.drawImage(a,-6*z,0,12*z,17*z);q.restore();
    }
  }
  if(page.selected) {
    const p=page.selected,[x,y]=chSpot(page.id,p.x,p.h||0);
    const big=page.marks.some(m=>m.badge&&m.fire===page.fire);
    for(const s of [-1,1])for(const d of [-1,1]) {
      const u=rn(x)+s*(big?11:8),v=rn(y)-(big?8:4)+d*(big?11:8);
      q.fillStyle='#ffedaf';q.fillRect((u-1)*z,(v-1)*z,3*z,3*z);
      q.fillStyle='#8c2515';q.fillRect((u-(s>0?4:0))*z,v*z,5*z,z);
      q.fillRect(u*z,(v-(d>0?4:0))*z,z,5*z);
    }
  }
}
function chZoom(factor){
  CHART.zoom=clamp(CHART.zoom*factor,1,4);
  CHART.fresh=true;
  drawChart(0);
}
function drawChart(dt) {
  const C=CHART,c=$id('chart'),box=c.parentElement;
  if(!C.cv||!box.clientWidth)return;
  C.t+=Math.min(dt,.05);
  const d=window.devicePixelRatio||1,w=C.cv.width,h=C.cv.height;
  // Масштаб для экрана и целая точка растрового рисунка независимы.
  // Даже при дробном DPR «Обзор» вмещает весь лист вместе с краями.
  const fit=Math.min(box.clientWidth/w,(box.clientHeight||innerHeight)/h);
  if(C.zoom===null)C.zoom=innerWidth<540?clamp(1.4/fit,1,4):1;
  const scale=fit*C.zoom,z=clamp(rn(scale*d),1,4);
  if(C.scale!==scale||z!==C.z||c.width!==w*z||c.height!==h*z) {
    C.scale=scale;C.z=z;c.width=w*z;c.height=h*z;
    c.style.width=Math.floor(w*scale)+'px';c.style.height=Math.floor(h*scale)+'px';C.fresh=true;
    C.minus.disabled=C.zoom<=1;C.plus.disabled=C.zoom>=4;
  }
  const me=C.id===LAND.id?chSpot(C.id,P.x,-P.y):null;
  if(C.fresh) {
    const p=C.selected,[x,y]=p?chSpot(C.id,p.x,p.h||0):(me||[w/2,h/2]);
    box.scrollLeft=x*scale-box.clientWidth/2;
    box.scrollTop=(y-8)*scale-box.clientHeight/2;C.fresh=false;
  }
  chPaint(C,c,z,G.calm?0:C.t,me);
}
/* Касание места называет его, мышью лист можно тянуть.
   Перетаскивание не считается нажатием, даже если отпустили у огня. */
function wireChart() {
  const c=$id('chart'),box=c.parentElement;
  let drag=null;
  c.addEventListener('click',e=>{
    if(drag?.far)return;
    const C=CHART,r=c.getBoundingClientRect(),D=CHLAND[C.id],M=D.M;
    const k=C.cv.width/r.width,u=(e.clientX-r.left)*k,v=(e.clientY-r.top)*C.cv.height/r.height;
    const x=M.x0+u*chS(M),h=D.rooms?M.top-v*(M.sy||CHS):0;
    const q=chFloatTap(C,u,v)||chInkTap(C,u,v)||D.tap?.(u,v)||chHitExit(C,u,v);
    const fire=q?q.fire:chHitFire(C,u,v,clamp((V.touch?16:10)*k,6,11));
    if(fire!=null) {snd('ui');chPickFire(fire);return;}
    const place=q||chPlace(C.id,x,h);
    C.tap=!place?'':place.on?place.s:'Тут ещё не хожено';
    northChartTap(C.id,x,h,place,false);
    if(place)snd('ui');
    chWords();
  });
  c.addEventListener('pointerdown',e=>{
    drag=e.pointerType==='mouse'&&e.button===0?{id:e.pointerId,x:e.clientX,y:e.clientY,s:box.scrollLeft,t:box.scrollTop,far:false}:null;
  });
  addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId||!(e.buttons&1))return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.hypot(dx,dy)>5)drag.far=true;
    box.scrollLeft=drag.s-dx;box.scrollTop=drag.t-dy;
  });
}
