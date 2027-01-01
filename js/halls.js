'use strict';
/* Усыпальница: карта. Четыре яруса под одним курганом: лаз, зал спящих и большая лестница; свечи, провал с подвешенной ладьёй и сокровищница;
   зал плакальщиц, ход секир и лебёдочная; мёртвое озеро, порог и зал погребальной ладьи. Порода между залами — в разрезе. */

const F0 = 684, F1 = 636, F2 = 438, F3 = 240, F4 = 48, TW3 = 264;
const TOMBW = 3300, TOMBUP = 1004, TOMBLOW = 110;
/* ступени большой лестницы и лаза */
const DOWN0 = { x0: 112, x1: 240, h0: F0, h1: F1, w: 16 }, DOWN1 = { x0: 1050, x1: 1578, h0: F1, h1: F2, w: 16 };
const WAY1A = floorLine('way1a', [[-60, F0], [112, F0], [240, F1], [846, F1]], [DOWN0]), WAY1B = floorLine('way1b', [[900, F1], [1050, F1], [1578, F2], [1774, F2]], [DOWN1]);
const slab = (id, x0, x1, h, o = {}) => ({ id, x0, x1, h, solid: true, ...o });

/* ---------- своды ---------- */
const bay = (a, w, h, rise, k = 1) => x => { const u = (((x - a) % w + w) % w) / w * 2 - 1; return h + rise * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2)), .5 * k); };
const dome = (a, z, h, rise) => x => h + rise * Math.sqrt(Math.max(0, 1 - ((x - (a + z) / 2) / ((z - a) / 2)) ** 2));
const cave = (h, amp, seed) => x => h + (fbm(x / 70, 1, seed, 3) - .5) * amp * 2 + (vnoise(x / 11, 2, seed) - .5) * 7;
const flat2 = h => () => h;
const AIRT = (mul, dark, sun = '#000000') => ({ mul: hex(mul), sun: hex(sun), dark });
/* open — с какой стороны палата переходит в соседнюю без двери */
const HALL = (id, x0, x1, lo, hi, o) => ({ id, x0, x1, lo: typeof lo === 'function' ? lo : () => lo, hi: typeof hi === 'function' ? hi : () => hi, ...o });
const ROOMDEF = [
  HALL('mouth', 30, 300, WAY1A.at, x => Math.min(F0 + 57 + Math.max(0, x - 44) * .5, 768 - (x - 30) * .1 + (fbm(x / 34, 3, 5, 2) - .5) * 16), { skin: 'earth', open: 'r', name: 'ЛАЗ', air: AIRT('#a49c86', .5) }),
  HALL('hall', 314, 1012, F1, bay(314, 116.34, 796, 34), { name: 'ЗАЛ СПЯЩИХ', short: ['ЗАЛ', 'СПЯЩИХ'], open: 'lr', air: AIRT('#9da9b1', .77) }),
  HALL('stair', 1026, 1650, WAY1B.at, x => { const i = clamp(Math.floor((x - 1026) / 104), 0, 5), c = 1078 + 104 * i, u = (x + .5 - c) / 52; return WAY1B.at(c) + 122 + 30 * Math.sqrt(Math.max(0, 1 - u * u)); }, { name: 'БОЛЬШАЯ ЛЕСТНИЦА', short: ['БОЛЬШАЯ', 'ЛЕСТНИЦА'], open: 'lr', air: AIRT('#929da5', .8) }),
  HALL('candle', 1650, 1848, F2, dome(1650, 1848, 532, 46), { name: 'ЗАЛ СВЕЧЕЙ', short: ['ЗАЛ', 'СВЕЧЕЙ'], open: 'lr', air: AIRT('#a08f78', .9) }),
  HALL('chasm', 1862, 2420, F4, x => 676 + (fbm(x / 60, 4, 9, 3) - .5) * 40 - Math.pow(Math.abs(x - 2140) / 280, 4) * 60, { skin: 'rock', name: 'ПРОВАЛ', open: 'lr', cam: -14, air: AIRT('#93a2ab', .7) }),
  HALL('tower2', 2434, 2580, F2, 558, { name: 'СТОРОЖЕВАЯ', open: 'l', air: AIRT('#8d8c86', .8) }),
  HALL('vault', 110, 690, F2, bay(110, 116, 540, 28), { name: 'СОКРОВИЩНИЦА', open: '', air: AIRT('#9a8a68', .9) }),
  HALL('cell', 706, 1000, F2, 548, { open: '', air: AIRT('#95999a', .84) }),
  HALL('weep', 110, 822, F3, bay(110, 118.67, 344, 34, 1.7), { name: 'ЗАЛ ПЛАКАЛЬЩИЦ', short: ['ЗАЛ', 'ПЛАКАЛЬЩИЦ'], open: 'r', air: AIRT('#8d9db1', .84) }),
  HALL('axes', 836, 1486, F3, 356, { name: 'ХОД СЕКИР', open: 'lr', air: AIRT('#83888a', .85) }),
  HALL('winch', 1500, 1848, F3, 380, { name: 'ЛЕБЁДОЧНАЯ', open: 'lr', air: AIRT('#938b7a', .85) }),
  HALL('tower3', 2434, 2580, TW3, 384, { open: '', air: AIRT('#83868a', .85) }),
  HALL('lake', 110, 1862, x => x < 520 || x > 1440 ? F4 : F4 - Math.min(80, Math.min(x - 520, 1440 - x) * 1.1), cave(186, 22, 31), { skin: 'rock', name: 'МЁРТВОЕ ОЗЕРО', short: ['МЁРТВОЕ', 'ОЗЕРО'], open: 'r', view: F4, cam: -8, water: (...a) => mereDeep(...a), air: AIRT('#8297a7', .74) }),
  HALL('sill', 2434, 2690, F4, 218, { name: 'ПОРОГ ЛАДЬИ', short: ['ПОРОГ', 'ЛАДЬИ'], open: 'lr', air: AIRT('#8b8a84', .85) }),
  HALL('ship', 2690, 3264, F4, x => 262 + 118 * Math.sqrt(Math.max(0, 1 - ((x - 2977) / 296) ** 2)), { open: 'l', air: AIRT('#a9b6c4', .84) }),
];
/* проёмы между палатами и шахты: x0, x1, низ, верх, чья кладка, скруглён ли верх */
const CUTS = [[300, 314, F1, F1 + 66, 'mouth', 1], [1012, 1026, F1, F1 + 74, 'hall', 1], [1848, 1862, F2, F2 + 78, 'candle', 1], [2420, 2434, F2, F2 + 70, 'tower2', 1], [822, 836, F3, F3 + 68, 'weep', 1], [1486, 1500, F3, F3 + 68, 'axes', 1], [1848, 1862, F3, F3 + 82, 'winch', 1], [2420, 2434, F4, F4 + 92, 'sill', 1], [2420, 2434, TW3 + 26, TW3 + 44, 'tower3', 0],
  [846, 900, 540, F1, 'cell', 0], [690, 706, F2, F2 + 70, 'cell', 1], [138, 162, 170, F3, 'weep', 0], [758, 782, 340, F2, 'cell', 0], [2438, 2462, 214, TW3, 'tower3', 0], [2540, 2564, 380, F2, 'tower2', 0], [1774, 1838, 160, F3, 'winch', 0], [1774, 1838, 376, F2, 'candle', 0]];
/* уступы в породе: x0, x1, верх, толщина слева и справа */
const SHELVES = [[1862, 1892, F2, 54, 18], [2386, 2420, F2, 16, 50]];

/* ---------- порода ---------- */
/* 1 — камень, 0 — воздух; чьё — номер палаты для каждой точки воздуха */
function carveHalls() {
  const w = LEVEL_W, H = WORLD_UP + TOMBLOW, rock = new Uint8Array(w * H).fill(1), own = new Uint8Array(w * H), air = (x, h0, h1, i) => { for (let y = Math.max(0, Math.ceil(WORLD_UP - h1)); y < WORLD_UP - Math.round(h0); y++) { rock[y * w + x] = 0; own[y * w + x] = i; } }, idx = id => ROOMDEF.findIndex(r => r.id === id) + 1;
  ROOMDEF.forEach((r, i) => { const way = [WAY1A, WAY1B].find(q => q.at === r.lo); for (let x = r.x0; x < r.x1; x++) { let a = x; if (r.id === 'chasm') a = x; air(x, way ? way.tread(x) : r.lo(x), r.hi(a), i + 1); } });
  for (const [a, z, h0, h1, id, arch] of CUTS) for (let x = a; x < z; x++) air(x, h0, h1, idx(id));
  /* стены провала неровные, но у выходов на ярусы — ровно край */
  const R = (y, s) => (fbm(y / 46, 1, s, 3) * 1.5 + vnoise(y / 9, 2, s) * .3), solid = (x, y) => { if (y >= 0 && y < H && x >= 0 && x < w) { rock[y * w + x] = 1; own[y * w + x] = 0; } }, near = h => Math.min(1, Math.min(Math.abs(h - F2 - 36), Math.abs(h - F3 - 40), Math.abs(h - F4 - 44)) < 62 ? 0 : 1);
  for (let y = 0; y < WORLD_UP - F4; y++) { const h = WORLD_UP - y, k = near(h), a = Math.round(R(y, 41) * 26 * k), z = Math.round(R(y, 57) * 26 * k); for (let i = 0; i < a; i++) solid(1862 + i, y); for (let i = 0; i < z; i++) solid(2419 - i, y); }
  for (const [a, z, h, t0, t1] of SHELVES) for (let x = a; x < z; x++) { const t = lerp(t0, t1, (x - a) / (z - a)) + (vnoise(x / 5, 1, 77) - .5) * 9; for (let j = 0; j < t; j++) solid(x, WORLD_UP - h + j); }
  return { rock, own, H };
}
/* вектор до ближайшего воздуха для каждой точки камня: по нему решается, что это — пол, свод или стена */
function nearestAir(rock, w, H) {
  const n = w * H, ox = new Int16Array(n), oy = new Int16Array(n), FAR = 9999; for (let i = 0; i < n; i++) if (rock[i]) ox[i] = oy[i] = FAR;
  const put = (i, j, dx, dy) => { if (ox[j] === FAR) return; const a = ox[j] + dx, b = oy[j] + dy; if (ox[i] === FAR || a * a + b * b < ox[i] * ox[i] + oy[i] * oy[i]) { ox[i] = a; oy[i] = b; } };
  for (let y = 0; y < H; y++) { for (let x = 0; x < w; x++) { const i = y * w + x; if (!rock[i]) continue; if (y) { put(i, i - w, 0, -1); if (x) put(i, i - w - 1, -1, -1); if (x < w - 1) put(i, i - w + 1, 1, -1); } if (x) put(i, i - 1, -1, 0); } for (let x = w - 2; x >= 0; x--) { const i = y * w + x; if (rock[i]) put(i, i + 1, 1, 0); } }
  for (let y = H - 2; y >= 0; y--) { for (let x = w - 1; x >= 0; x--) { const i = y * w + x; if (!rock[i]) continue; put(i, i + w, 0, 1); if (x) put(i, i + w - 1, -1, 1); if (x < w - 1) put(i, i + w + 1, 1, 1); if (x < w - 1) put(i, i + 1, 1, 0); } for (let x = 1; x < w; x++) { const i = y * w + x; if (rock[i]) put(i, i - 1, -1, 0); } }
  return { ox, oy };
}
/* разрез породы: у залов — кладка со светлой кромкой, дальше камень темнеет и уходит в черноту */
function cutaway(f, M) {
  const w = f.w, H = f.h, { rock, own } = M, { ox, oy } = nearestAir(rock, w, H), r = TOMB.stone, D = TOMB.deep, skin = ['hewn', ...(M.rooms || ROOMDEF).map(q => q.skin || 'hewn')], deepC = [hex('#07090b'), hex('#0a0d10'), hex('#0e1215'), hex('#13181b')], soil = ramp('#0f0c0a #1c1611 #2b211a #3c2f24 #514130 #6a563f'), cr = PAL.cliff, N = PAL.rock;
  M.far = new Uint8Array(w * H); const fade = (c, d, from, len) => d <= from ? c : mix(c, deepC[1], Math.min(1, Math.ceil((d - from) / len * 7) / 7));
  /* где кладка сходится с диким камнем, ряды входят друг в друга зубцами */
  const at = (x, y) => { const j = y * w + x; return skin[rock[j] ? ox[j] === 9999 ? 0 : own[(y + oy[j]) * w + x + ox[j]] : own[j]]; }, whose = (x, y, i) => { const s = at(x, y), row = y / 14 | 0, z = clamp(x + ((row & 1 ? 13 : -9) + (hash2(row, 3, 8) * 13 | 0) - 6), 0, w - 1); return s === 'earth' || rock[y * w + z] === 0 ? s : at(z, y); };
  for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (!rock[i]) continue; const a = ox[i], b = oy[i], d = Math.sqrt(a * a + b * b); let c; M.far[i] = Math.min(255, d);
    if (d > 74) { const n = fbm(x / 58, y / 40, 71, 2); c = deepC[n > .6 ? 2 : n > .44 ? 1 : 0]; f.d[i] = c; continue; }
    const s = whose(x, y, i), up = b < 0 && -b >= Math.abs(a) * .8, dn = b > 0 && b >= Math.abs(a) * .8, e = up ? -b : dn ? b : Math.abs(a);
    if (s === 'hewn') {
      if (up) { /* плиты пола и ряды под ними */
        const j = x + (hash2(x / 200 | 0, 1, 3) * 9 | 0), W1 = 34, id = Math.floor(j / W1), jt = j % W1 === 0, k = hash2(id, y / 60 | 0, 12);
        if (e < 9) { c = r[clamp(e < 2 ? 7 - (jt ? 4 : 0) : e < 3 ? 6 - (jt ? 4 : 0) : e === 8 ? 1 : (k > .7 ? 5 : k < .25 ? 3 : 4) - (e > 6 ? 1 : 0) + (vnoise(x / 11, y / 3, 9) > .72 ? 1 : 0) - (jt ? 3 : 0), 0, 7)]; }
        else if (e < 12) c = r[e < 10.5 ? 0 : 1]; else { const row = Math.floor((e - 12) / 14), ry = (e - 12) % 14 | 0, off = hash2(row, 2, 5) * 40 | 0, W2 = 36 + (row & 1) * 10, bx = (x + off) % W2, q = hash2((x + off) / W2 | 0, row + (y / 90 | 0) * 9, 6); c = r[bx === 0 || ry === 13 ? 0 : clamp(2 + (q > .7 ? 1 : q < .28 ? -1 : 0) + (ry === 0 ? 1 : 0) + (vnoise(x / 13, y / 6, 8) > .72 ? 1 : 0), 0, 5)]; c = fade(c, e, 24, 58); }
      } else if (dn) { /* клинья свода: стыки идут к центру пролёта */
        const row = Math.floor(e / 13), ry = Math.floor(e % 13), off = hash2(row, 7, 5) * 30 | 0, W2 = 30 + (row & 1) * 8, bx = (x + off) % W2, q = hash2((x + off) / W2 | 0, row, 26); c = e < 1.5 ? r[4] : e < 2.5 ? r[1] : r[bx === 0 || ry === 12 ? 0 : clamp((row ? 2 : 3) + (q > .72 ? 1 : q < .3 ? -1 : 0) + (ry === 11 ? 1 : 0), 0, 5)]; c = fade(c, e, 15, 46);
      } else { /* угловые камни стен */
        const row = Math.floor(y / 14), ry = y % 14, W2 = row & 1 ? 20 : 13, q = hash2(row, a > 0 ? 1 : 2, 36), lit = a < 0; c = e < 1.5 ? r[lit ? 5 : 3] : ry === 13 || Math.abs(e - W2) < .9 ? r[0] : r[clamp((lit ? 3 : 2) + (q > .66 ? 1 : 0) + (ry === 0 ? 1 : 0) - (e > W2 ? 1 : 0), 0, 5)]; c = fade(c, e, 19, 42);
      }
    } else if (s === 'earth') {
      const n = vnoise(x / 15, y / 8, 91), g1 = facet(x, y, 17, 11, 92); c = up && e < 5 ? soil[e < 1.5 ? 5 : e < 3 ? 4 : 3] : soil[clamp((e < 3 ? 3 : 2) + (n > .66 ? 1 : n < .3 ? -1 : 0), 0, 5)]; if (g1.id > .82 && g1.e > .12 && e > 4) c = r[clamp(2 + (g1.v < -.1 ? 1 : 0), 0, 5)]; if (dn && e < 1.5) c = soil[4]; c = fade(c, e, 10, 40);
    } else { /* дикий камень: гранёный, пол стёсан */
      const g1 = facet(x + (vnoise(x / 9, y / 9, 95) - .5) * 6, y, 30, 22, 93); let v = 2.4 + g1.id * 2 - g1.u * 1.3 - g1.v * 1.5; if (g1.e < .06) v -= 1.6; if (up) { if (e < 2) v = 6.2; else if (e < 4) v = 5; } else if (!dn && a > 0 && e < 2) v += 1.5; else if (dn && e < 1.5) v += .8; c = TOMB.blue[clamp(v | 0, 0, 7)]; c = fade(c, e, up ? 16 : 10, up ? 50 : 40);
    } f.d[i] = c;
  }
  return f;
}

/* ---------- рисунок ---------- */
async function buildTomb(step) {
  SCONCES.length = GLIM.length = TEARS.length = CANDLES.length = RUNES.length = 0; const W = {}, M = carveHalls(); W.rock = M.rock; W.rockH = M.H; await step(.1);
  const f = cutaway(new Buf(LEVEL_W, M.H), M); await step(.25); buried(f, M); safeStones(f); M.far = null; await step(.35);
  const b = new Buf(LEVEL_W, WORLD_UP + 100), q = new Buf(LEVEL_W, WORLD_UP + 100), keep = r => { const i = ROOMDEF.indexOf(r) + 1, y0 = Math.max(0, WORLD_UP - r.top - 4), y1 = Math.min(b.h, WORLD_UP - r.bot + 2); for (let y = y0; y < y1; y++) for (let x = Math.max(0, r.x0 - 16); x < Math.min(b.w, r.x1 + 16); x++) { const j = y * b.w + x; if (M.own[j] === i || M.rock[j] && !b.d[j]) b.d[j] = q.d[j]; } q.d.fill(0, Math.max(0, y0 - 130) * b.w, Math.min(b.h, y1 + 130) * b.w); };
  let n = 0; for (const r of ROOMDEF) { inTone(TOMB.stone, () => (PAINTROOM[r.id] || plainRoom)(q, r)); keep(r); if (++n % 3 === 0) await step(.35 + n / ROOMDEF.length * .4); }
  inTone(TOMB.stone, () => wellArt(b)); W.holes = holesOf(b, f); W.back = b.canvas(); W.front = f.canvas(); await step(.85);
  const e = () => { const c = new Buf(4, 4).canvas(); c.base = 0; return c; }; for (const k of ['sky', 'skyDusk', 'far', 'near', 'hill', 'mid', 'dark', 'dark2']) W[k] = e(); W.fog = mistArt(); inTone(TOMB.stone, buildPassage); sealDoor(); buildViews(); await step(.97); return W;
}
const PAINTROOM = {};
function plainRoom(b, r) { const U = WORLD_UP; blocks(b, r.x0 - 14, r.x1 + 14, U - r.bot, U - r.top - 4, r.x0); }
for (const r of ROOMDEF) { let a = 1e9, z = -1e9; for (let x = r.x0; x < r.x1; x += 4) { a = Math.min(a, r.lo(x)); z = Math.max(z, r.hi(x)); } r.bot = Math.floor(a); r.top = Math.ceil(z); if (r.id === 'stair' || r.id === 'mouth') { r.pts = []; for (let x = r.x0; x <= r.x1; x += 24) r.pts.push([x, r.hi(x)]); for (let x = r.x1; x >= r.x0; x -= 24) r.pts.push([x, r.lo(x)]); } }

addLand({
  id: 'tomb', name: 'Усыпальница', title: 'УСЫПАЛЬНИЦА', sub: 'под курганом', music: 'calm', indoor: true, hush: () => 1, dusk: () => 0, dark: () => 1, marks: [], tip: NONE,
  exits: [{ x: 48, h: F0, r: 20, s: 'Выйти к кургану', to: 'road', at: 790, walk: 26, go: 14, face: 1 }], spawn: () => { resetGrave(); return []; }, fires: [{ x: 1700, h: F2, name: 'Очаг в зале свечей', banner: 'ЗАЛ СВЕЧЕЙ' }, { x: 2494, h: F4, name: 'Очаг у порога ладьи', banner: 'ПОРОГ ЛАДЬИ' }],
  nums: { LEVEL_W: TOMBW, FOGX: 2653, WORLD_UP: TOMBUP, FRONT_UP: TOMBUP, FRONT_H: TOMBUP + TOMBLOW, DEEP: true, surfaceAt: () => 'stone' },
  things: { ARENA: { x0: 2700, x1: 3252 }, PASS: { x0: 2606, x1: 2665, eye: -100, ox: 2576, oy: -226, w: 124, h: 200, cap: 21, mid: 2636 } },
  tables: () => ({
    HPTS: [[0, 0], [TOMBW, 0]], ROOMS: ROOMDEF, AIR: [{ x: 0, mul: '#7d8894', low: '#7d8894', sun: '#000000', rain: 0, dark: .8 }, { x: 1, mul: '#7d8894', low: '#7d8894', sun: '#000000', rain: 0, dark: .8 }],
    WALLS: [{ id: 'fall', x0: 1636, x1: 1650, h0: F2, h1: F2 + 150 }, { id: 'crack', x0: 690, x1: 706, h0: F2, h1: F2 + 120 }],
    LADDERS: [{ id: 'west', x: 150, h0: F4, h1: F3, k: 'wood' }, { id: 'cell', x: 770, h0: F3, h1: F2, k: 'wood' }, { id: 'tw3', x: 2450, h0: F4, h1: TW3, k: 'wood' }, { id: 'tw2', x: 2552, h0: TW3, h1: F2, k: 'wood' }, { id: 'chain', x: 1878, h0: F4, h1: F2, k: 'chain' }],
    LEDGES: [WAY1A, slab('crack', 846, 900, F1), WAY1B, slab('flap2', 1774, 1838, F2), slab('lip2', 1838, 1892, F2), { id: 'ship', x0: 1892, x1: 2386, h: F2, solid: true, at: x => hulkAt(x) }, slab('tower2', 2386, 2580, F2), slab('store', 110, 1000, F2), { id: 'lift', x0: 1776, x1: 1836, h: F4 + 3, solid: true, at: () => HOIST.h }, { id: 'niche', x0: 1270, x1: 1318, h: 593 }, slab('way3', 110, 1774, F3), slab('flap3', 1774, 1838, F3), slab('lip3', 1838, 1862, F3), slab('tower3', 2434, 2580, TW3), slab('west', 110, 520, F4), slab('low', 1440, 3264, F4), slab('bed', 520, 1440, F4 - 80)],
  }),
  cuts: CUTS, depths: (...a) => drawDepths(...a), back: (X, Y, w, dt, SX, SY) => { drawGrave(X, Y, w, dt, SX, SY); drawGlims(X, Y, w); drawSeal(X, Y, 0); }, front: (...a) => drawGraveFront(...a), upd: dt => updGrave(dt), smite: (...a) => smiteGrave(...a), prompt: () => liftPrompt(),
  build: buildTomb,
});
