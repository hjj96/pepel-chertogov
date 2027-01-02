'use strict';
/* Предметы, которые стоят на карте сами по себе и могут сломаться. Задник о них не знает.
   Сломанное распадается на куски собственного рисунка, тяжёлое сначала падает целиком. У очага всё снова цело. */

/* материал: цвет крошки, звук удара, звук поломки, стук обломка о землю, направление волокна */
const MAT = {
  wood: { c: ramp('#4a321d #7a5632 #a57f50 #cda874'), hit: 'knock', snap: 'crack', tap: 'tapWood' }, clay: { c: ramp('#6b3420 #ad663c #d99a68'), hit: 'tapClay', snap: 'clay', tap: 'tapClay' },
  stone: { c: C.stone, hit: 'stone', snap: 'rubble', tap: 'tapStone' }, iron: { c: C.spark, hit: 'clang', snap: 'clang', tap: 'tapIron' }, bone: { c: ramp('#8f8661 #c6bc94 #e8dfba'), hit: 'bone', snap: 'bones', tap: 'bone' },
  cloth: { c: ramp('#5b4a30 #8c7650 #b59f74'), hit: 'rip', snap: 'rip', tap: '' }, straw: { c: ramp('#6b5422 #a5843a #dcbf74'), hit: 'straw', snap: 'straw', tap: '' }, leaf: { c: ramp('#1c3226 #2f4c33 #4a6a3c'), hit: 'rustle', snap: 'rustle', tap: 'tapWood' },
};
const GOLDEN = hex('#c79b48');
/* w, h — рисунок; hp — сколько держит; n — на сколько кусков; soft — ломается от кувырка и бега; fall — валится целиком; stump — что остаётся торчать */
const KIND = {
  barrel: { w: 24, h: 31, lid: 29, mat: 'wood', g: 'v', hp: 1, n: 9, art: (b, x, y, s) => barrelArt(b, x, y, 24, 29, s) },
  keg: { w: 34, h: 22, mat: 'wood', g: 'h', hp: 1, n: 8, art: (b, x, y, s) => barrelDown(b, x, y, 32, 21, s) },
  tar: { w: 22, h: 30, mat: 'wood', g: 'v', hp: 1, n: 9, fuse: 1, art: (b, x, y, s) => barrelArt(b, x, y, 22, 28, s, { tar: 1, k: 1 }) },
  crate: { w: 24, h: 25, lid: 23, mat: 'wood', g: 'h', hp: 1, n: 9, art: (b, x, y, s, o) => crateArt(b, x, y, 24, 22, s, o) },
  bigcrate: { w: 32, h: 30, lid: 28, mat: 'wood', g: 'h', hp: 2, n: 11, art: (b, x, y, s, o) => crateArt(b, x, y, 32, 27, s, o) },
  urn: { w: 17, h: 23, mat: 'clay', hp: 1, n: 6, soft: 1, art: (b, x, y, s) => urnArt(b, x, y, 16, 21, s, { kind: 0 }) },
  amphora: { w: 26, h: 31, mat: 'clay', hp: 1, n: 8, soft: 1, art: (b, x, y, s) => urnArt(b, x, y, 19, 29, s, { kind: 1, ears: 1 }) },
  jar: { w: 22, h: 21, mat: 'clay', hp: 1, n: 7, soft: 1, art: (b, x, y, s) => urnArt(b, x, y, 21, 19, s, { kind: 2 }) },
  sack: { w: 22, h: 20, mat: 'cloth', hp: 1, n: 5, art: (b, x, y, s) => sackArt(b, x, y, 21, 19, s) },
  fence: { w: 44, h: 29, mat: 'wood', hp: 1, n: 9, stump: 8, art: (b, x, y, s) => fenceArt(b, x, y, 40, 26, s) },
  dummy: { w: 46, h: 57, mat: 'straw', hp: 14, n: 14, spring: 1, art: (b, x, y, s) => dummyArt(b, x, y, s) },
  rack: { w: 46, h: 60, mat: 'wood', hp: 2, n: 12, ring: 1, art: (b, x, y) => rackArt(b, x, y) },
  lamp: { w: 34, h: 66, mat: 'wood', hp: 2, n: 8, fall: 9, stump: 6, base: 5, box: 5, art: (b, x, y, s, o) => lampArt(b, x, y, 60, o.dir || 1), live: lampFire },
  ward: { w: 30, h: 54, mat: 'stone', hp: 3, n: 11, fall: 7, base: 13, crush: 34, art: (b, x, y, s, o) => wardArt(b, x, y, s, o) },
  candela: { w: 30, h: 50, mat: 'iron', hp: 1, n: 8, box: 8, art: (b, x, y) => candelaArt(b, x, y, 42), live: candelaFire },
  bowl: { w: 30, h: 34, mat: 'iron', hp: 2, n: 7, fall: 11, base: 8, art: (b, x, y, s, o) => bowlArt(b, x, y, o), live: bowlFire, spill: 1 },
  bones: { w: 32, h: 20, mat: 'bone', hp: 1, n: 7, soft: 1, low: 1, art: (b, x, y, s) => bonesArt(b, x, y, s) },
  puff: { w: 34, h: 16, mat: 'leaf', hp: 1, n: 3, soft: 1, low: 1, spores: 1, art: (b, x, y, s) => puffArt(b, x, y, s) },
  head: { w: 18, h: 24, mat: 'stone', hp: 2, n: 7, stump: 7, art: (b, x, y, s, o) => headstone(b, x, y, 15, 22, s, { lean: o.lean || 0 }) },
  cross: { w: 18, h: 28, mat: 'wood', hp: 1, n: 5, stump: 6, art: (b, x, y, s, o) => crossGrave(b, x, y, 25, o.lean || 0) },
  blade: { w: 16, h: 32, mat: 'iron', hp: 1, n: 1, whole: 1, art: (b, x, y, s, o) => swordGrave(b, x, y, o.lean || 0) },
  sapling: { w: 50, h: 92, mat: 'leaf', hp: 2, n: 14, fall: 6, stump: 9, base: 3, box: 7, crush: 22, tree: 1, art: (b, x, y, s, o) => fir(b, x, y, o.tall || 88, s, { r: o.r, wide: .25 }) },
  rail: { w: 38, h: 23, mat: 'stone', hp: 2, n: 10, stump: 4, deep: 1, art: (b, x, y, s, o) => railing(b, Math.round(x - (o.span || 36) / 2), Math.round(x + (o.span || 36) / 2), y, 21, s, {}) },
  wall: { w: 34, h: 44, mat: 'stone', hp: 4, n: 14, art: (b, x, y, s) => crackedWall(b, x, y, s), live: wallDraft },
  web: { w: 30, h: 30, mat: 'cloth', hp: 1, n: 0, soft: 1, web: 1, art: (b, x, y, s, o) => LAND.north ? floorWebArt(b, x, y, s, o.dir) : webArt(b, x - 13 * (o.dir || 1), y - 28, o.dir || 1, 26) },
  deck: { mat: 'wood', hp: 4, n: 24, deck: 1, art: scaffoldArt },
  banner: { w: 26, h: 66, mat: 'cloth', hp: 1, n: 3, flag: 1, art: () => {} },
  winch: { w: 40, h: 28, mat: 'wood', hp: 9e9, n: 1, winch: 1, art: (b, x, y) => winchArt(b, x - 3, y) },
};
/* кладка с трещинами: за ней пустота */
function crackedWall(b, x, y, seed) {
  const r = HUE.carve, x0 = Math.round(x - 15), R = rng(seed); ashlar(b, x0, x0 + 30, y, () => y - 42, seed, { lo: 1, w: 13, row: 9 }); for (let i = 0; i < 30; i++) { const j = 42 - Math.sqrt(Math.max(0, 1 - ((i - 14.5) / 16) ** 2)) * 12 - 30; for (let q = 0; q < j; q++) b.d[(y - 42 + q) * b.w + x0 + i] = 0; }
  for (const P of [[15, 3, 13, 12, 18, 19, 14, 28, 17, 41], [13, 12, 6, 16, 3, 25], [18, 19, 25, 23, 27, 32], [14, 28, 7, 34, 8, 41]]) { const q = P.map((v, i) => i % 2 ? y - 42 + v : x0 + v); b.path(q.map((v, i) => i % 2 ? v : v + 1), r[5]); b.path(q, hex('#07080a')); } for (let i = 0; i < 6; i++) { const a = R.range(-12, 12); b.rect(x + a, y - 2, R.int(2, 4), 2, r[R.int(3, 5)]); }
}
/* леса: стойки, раскосы, настил. Размер берётся от уступа, на котором стоят */
function scaffoldArt(b, x, y, seed, o) {
  if (o.roadDeck) return northTimbers(b,x,y,seed,o);
  const L = ledge(o.id), a = Math.round(x - (L.x1 - L.x0) / 2), z = a + L.x1 - L.x0, top = y - (L.h - (o.on ?? heightAt(L.x0))), r = HUE.wood; const A = a + 2, Z = z - 7;
  if (o.id === 'deck2') { strut(b, [A + 2, y - 30, A + 20, top + 6]); strut(b, [Z + 3, y - 30, Z - 17, top + 6]); b.rect(A, y - 30, Z - A + 5, 3, r[3]); b.rect(A, y - 30, Z - A + 5, 1, r[5]); } else { strut(b, [A + 2, y - 3, Z + 2, top + 7], 3); }
  pole(b, A, top, y); pole(b, Z, top, y); if (o.id === 'deck2') { pole(b, Z, top - 17, top); pole(b, A + 26, top - 17, top); b.rect(A + 26, top - 14, Z - A - 24, 2, r[5]); b.rect(A + 26, top - 13, Z - A - 24, 1, r[2]); bind(b, Z - 1, top - 15); } else rungs(b, A + 9, top + 6, y);
  deckArt(b, a, z, top, seed); for (const q of [A, Z]) { bind(b, q - 1, top + 9); if (o.id === 'deck2') bind(b, q - 1, y - 31); b.rect(q - 2, y - 3, 9, 3, HUE.carve[3]); b.rect(q - 2, y - 3, 9, 1, HUE.carve[6]); }
}

/* ---------- что где стоит ---------- */
/* on — высота уступа, tag/over — что на чём лежит, lit — горит ли, loot — угли внутри */
const PLACES = [
  /* стан: припасы у телеги, под аркой пробуют клинок */
  ['barrel', 253, { seed: 1 }], ['sack', 338, { seed: 2 }], ['bigcrate', 387, { seed: 3, tag: 'a' }], ['crate', 385, { seed: 4, over: 'a', rune: 3 }], ['barrel', 413, { seed: 5 }], ['keg', 436, { seed: 6, z: -1 }], ['dummy', 472, { seed: 3 }], ['rack', 512, { seed: 7 }],
  ['amphora', 398, { seed: 8, on: 122, loot: 5 }], ['urn', 412, { seed: 9, on: 122, loot: 3 }], ['jar', 552, { seed: 10, on: 122, loot: 4 }], ['urn', 567, { seed: 11, on: 122, loot: 3 }],
  /* луг и курган */
  ['sapling', 724, { seed: 75, tall: 100, r: HUE.pine }], ['puff', 742, { seed: 14 }], ['puff', 1010, { seed: 15 }], ['puff', 552, { seed: 24 }],
  ['head', 828, { seed: 2, lean: -.06 }], ['blade', 869, { lean: -2 }], ['cross', 881, { lean: 2 }], ['blade', 897, { lean: 3 }], ['head', 910, { seed: 5 }], ['bones', 838, { seed: 16 }], ['urn', 965, { seed: 17, on: 32, loot: 3 }], ['jar', 1010, { seed: 18, on: 32, loot: 4 }],
  /* застава: каменщики чинили пролом и не закончили */
  ['wall', 1356, { seed: 19, once: 's1' }], ['rack', 1206, { seed: 22 }], ['deck', 1309, { id: 'deck1', seed: 5 }], ['deck', 1345, { id: 'deck2', seed: 8 }], ['tar', 1329, { seed: 23 }], ['crate', 1303, { seed: 25, rune: 5 }], ['jar', 1374, { seed: 26, on: 118, loot: 4 }], ['sack', 1358, { seed: 27, on: 118 }],
  ['banner', 1403, { top: 151 }], ['web', 1243, { seed: 1, on: 78, dir: 1 }],
  /* мост */
  ['rail', 1509, { seed: 60, z: 3 }], ['rail', 1717, { seed: 60, z: 3, span: 28 }], ['lamp', 1492, { dir: 1 }], ['lamp', 1728, { dir: -1 }], ['urn', 1520, { seed: 28, loot: 3 }], ['jar', 1532, { seed: 29, loot: 3 }], ['barrel', 1668, { seed: 30 }], ['tar', 1752, { seed: 31 }], ['bones', 1690, { seed: 32 }],
  /* колоннада: два стража у огня под стягом */
  ['ward', 1820, { seed: 3, moss: 1 }], ['banner', 1924, { top: 151 }], ['ward', 1891, { seed: 5 }], ['ward', 1957, { seed: 6, moss: 1 }], ['bowl', 1924, { stone: 1, h: 26, lit: 1 }], ['amphora', 1868, { seed: 33, loot: 5 }], ['winch', 1998, {}], ['jar', 2052, { seed: 34, loot: 4 }], ['urn', 2072, { seed: 35, on: 112, loot: 3 }], ['crate', 2126, { seed: 36, on: 76 }], ['blade', 2149, { on: 76, lean: 2 }], ['barrel', 2178, { seed: 37 }], ['tar', 2158, { seed: 38 }],
  ['amphora', 1890, { seed: 39, on: 184, loot: 6 }], ['jar', 1974, { seed: 40, on: 184, loot: 5 }], ['bowl', 2194, { lit: 1 }], ['web', 1886, { seed: 2, on: 126, dir: 1 }],
  /* порог */
  ['banner', 2359, { top: 151 }], ['candela', 2380, { lit: 1 }], ['blade', 2374, { lean: 2 }], ['blade', 2424, { lean: -2 }], ['cross', 2416, { lean: -2 }], ['urn', 2432, { seed: 41, loot: 4 }], ['head', 2468, { seed: 8 }],
  /* чертог */
  ['amphora', 2578, { seed: 42 }], ['urn', 2592, { seed: 43 }], ['blade', 2566, { lean: 2 }], ['ward', 2737, { seed: 9 }], ['ward', 2873, { seed: 4 }], ['bowl', 2710, { stone: 1, h: 32, arena: 1 }], ['bowl', 2900, { stone: 1, h: 32, arena: 1 }], ['jar', 2694, { seed: 44 }], ['urn', 2918, { seed: 45 }], ['bones', 3026, { seed: 46 }], ['blade', 3042, { lean: -2 }], ['amphora', 3056, { seed: 47 }], ['jar', 3072, { seed: 48 }], ['candela', 2600, { arena: 1 }], ['candela', 3010, { arena: 1 }],
];

/* ---------- рисунки готовятся один раз ---------- */
const PROPART = [], LEDGES0 = LEDGES.slice(); let SPORT = 0;
const propY = p => p.on || p.roadDeck ? -p.on : ground(p.x) - (p.z ?? (surfaceAt(p.x) === 'grass' ? -1 : 1));
const outlined = raw => { const q = new Buf(raw.w, raw.h); q.d.set(raw.d); return q.outline(EDGE); };
function buildProps() {
  PLACES.forEach(([k, x, o = {}], i) => {
    const K = KIND[k]; let w = K.w, h = K.h; if (K.deck) { const L = ledge(o.id); w = L.x1 - L.x0 + LIP * 2; h = L.h - (o.on ?? heightAt(L.x0)) + 20; } const plan = K.deck && deckPlan(o), W1 = ((w + 14) & ~1) + (plan ? plan.side | 0 : 0) * 2, H1 = h + 14 + (plan ? plan.up | 0 : 0), b = new Buf(W1, H1), ax = W1 / 2, ay = H1 - 4; K.art(b, ax, ay, o.seed || i + 1, o); if (!K.web) calm(b); LAND.soot?.(k, b, o.seed || i + 1);
    PROPART[i] = { raw: b, ax, ay, w, h, cv: bake(b, ax, ay, K) };
  });
}
/* у стоящего на земле снизу узкая тень */
function bake(raw, ax, ay, K) {
  const b = outlined(raw); if (!K.web && !K.flag) { let lo = 1e9, hi = -1; for (let y = ay - 4; y < ay; y++) for (let x = 0; x < raw.w; x++) if (raw.d[y * raw.w + x]) { lo = Math.min(lo, x); hi = Math.max(hi, x); } if (hi > 0) { b.rect(lo - 1, ay, hi - lo + 3, 1, (x, y, c) => rgb(8, 9, 6, 150)); b.rect(lo + 1, ay + 1, hi - lo - 1, 1, (x, y, c) => rgb(8, 9, 6, 80)); } } return b.canvas();
}
function setProps() {
  LEDGES.length = 0; LEDGES.push(...LEDGES0); for (const l of LEDGES) if (l.off) l.off = false; CRADLE.s = 'up'; CRADLE.y = CRADLE.v = 0;
  G.props = PLACES.map(([k, x, o = {}], i) => { const A = PROPART[i], plan = KIND[k].deck && deckPlan(o), K = plan ? plan.kind ||= { ...KIND[k], g: 'mass', ...plan.K, live: plan.live } : KIND[k]; if (!A || o.once && G.taken[o.once]) return null; const p = { k, K, x, ...o, i, w: A.w, h: A.h, ax: A.ax, ay: A.ay, raw: A.raw, cv: A.cv, hp: K.hp, s: 'ok', a: 0, va: 0, sh: 0, t: i * 1.7 % 5 }; p.o = o; p.y = propY(p); return p; }).filter(Boolean);
  for (const p of G.props) if (p.over) { const q = G.props.find(q => q.tag === p.over); p.y = q.y - q.K.lid; } for (const p of G.props) if (p.K.flag) p.y = -p.top + 66;
  if (LAND.north) seatRavens();
}
/* свой рисунок вместо общего, как только от предмета что-то откололось */
function recut(p, raw) { p.raw = raw; p.cv = bake(raw, p.ax, p.ay, p.K); }

/* ---------- куски ---------- */
/* доска и клёпка ломаются вдоль волокна: полосы, и каждая переломлена раз-другой. Остальное — крупные ломти с чистым краем */
function shards(b, ax, ay, n, grain, seed) {
  const R = rng(seed), on = []; let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1; for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (b.d[y * b.w + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = y; if (!((x + y) & 1)) on.push([x, y]); } if (!on.length) return [];
  let N, whose; if (grain && grain !== 'mass') {
    const V = grain === 'v', A0 = V ? x0 : y0, A = (V ? x1 : y1) - A0 + 1, L0 = V ? y0 : x0, L = (V ? y1 : x1) - L0 + 1, m = clamp(Math.round(A / 5.6), 2, 8), per = clamp(Math.round(n / m), 1, 3), S = Array.from({ length: m }, () => ({ k: R.range(-1.5, 1.5), at: Array.from({ length: per - 1 }, (_, j) => L0 + L * ((j + 1) / per + R.range(-.15, .15))) }));
    N = m * per; whose = (x, y) => { const a = (V ? x : y) - A0, l = V ? y : x, i = Math.min(m - 1, a * m / A | 0), s = S[i], z = (a - (i + .5) * A / m) * s.k + (a & 1); let j = 0; while (j < per - 1 && l > s.at[j] + z) j++; return i * per + j; };
  } else {
    const S = []; while (S.length < Math.min(n, on.length)) { let best = null, far = -1; for (let t = 0; t < 9; t++) { const q = R.pick(on); let d = 1e9; for (const s of S) d = Math.min(d, (q[0] - s[0]) ** 2 + (q[1] - s[1]) ** 2); if (d > far) { far = d; best = q; } } S.push(best); }
    N = S.length; whose = (x, y) => { const X = x + (vnoise(x / 5, y / 5, seed) - .5) * 4, Y = y + (vnoise(x / 5, y / 5, seed + 5) - .5) * 4; let bi = 0, bd = 1e9; for (let i = 0; i < N; i++) { const d = (X - S[i][0]) ** 2 + (Y - S[i][1]) ** 2; if (d < bd) { bd = d; bi = i; } } return bi; };
  }
  const own = new Int16Array(b.d.length).fill(-1), box = Array.from({ length: N }, () => [1e9, 1e9, -1, -1]); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (!b.d[y * b.w + x]) continue; const i = own[y * b.w + x] = whose(x, y), z = box[i]; if (x < z[0]) z[0] = x; if (y < z[1]) z[1] = y; if (x > z[2]) z[2] = x; if (y > z[3]) z[3] = y; }
  return box.map((z, i) => { if (z[2] < 0) return null; const q = new Buf(z[2] - z[0] + 3, z[3] - z[1] + 3); let m = 0; for (let y = z[1]; y <= z[3]; y++) for (let x = z[0]; x <= z[2]; x++) if (own[y * b.w + x] === i) { q.d[(y - z[1] + 1) * q.w + x - z[0] + 1] = b.d[y * b.w + x]; m++; } return m < 7 ? null : { b: q, x: (z[0] + z[2]) / 2 - ax, y: (z[1] + z[3]) / 2 - ay, m, own, i }; }).filter(Boolean);
}
/* предмет повёрнут вокруг нижнего угла — куски разлетаются оттуда, где их видно */
const pivot = p => p.a ? Math.sign(p.a) * (p.K.base || 6) : 0;
function spot2(p, x, y) { if (!p.a) return [x, y]; const o = pivot(p), c = Math.cos(p.a), s = Math.sin(p.a); return [o + (x - o) * c - y * s, (x - o) * s + y * c]; }
/* как кусок ляжет: длинной стороной к земле, щепа — чуть наискось */
function lie(b) { const w = b.w - 2, h = b.h - 2, L = Math.max(w, h), t = Math.min(w, h), tilt = L > t * 1.9 && L > 9 ? pick([-15, 0, 15, 0]) * RAD : 0; return { flat: (w >= h ? 0 : Math.PI / 2) + tilt, r: t * .5 + Math.abs(Math.sin(tilt)) * L * .36 }; }
function scatter(p, list, dir, w, o = {}) {
  const K = p.K; for (const q of list) {
    const [x, y] = spot2(p, q.x, q.y), up = clamp(-y / 46, 0, 1.2), out = clamp(q.x / (p.w * .5 || 1), -1, 1), k = o.soft ? .5 : 1;
    G.bits.push({ buf: q.b, x: p.x + x, y: p.y + y, vx: (dir * rnd(16 + w * 14, 50 + w * 46) * (.45 + up * .7) + out * rnd(16, 60) + rnd(-18, 18)) * k, vy: -rnd(30, 86 + w * 38) * (.5 + up * .6) * k, a: p.a, va: rnd(-9, 9) + dir * 3, t: 0, life: rnd(15, 26), prop: K.mat, ...lie(q.b), deep: K.deep, cloth: K.flag, hot: o.hot });
  }
  let n = 0; for (let i = G.bits.length - 1; i >= 0; i--) { const q = G.bits[i]; if (q.prop && ++n > 130) q.t = Math.max(q.t, q.life); }
}
function crumbs(x, y, mat, n, dir, w = 1) { const c = MAT[mat].c, glow = mat === 'iron'; for (let i = 0; i < n; i++) part(x + rnd(-6, 6), y + rnd(-8, 8), dir * rnd(10, 60 + w * 40) + rnd(-34, 34), rnd(-120 - w * 20, -10), rnd(.25, .8), pick(c), { g: 440, s: !glow && Math.random() < .35 ? 2 : 1, glow }); }

/* ---------- удар по предмету ---------- */
/* прямоугольник в мире; seen — чтобы один взмах задел предмет один раз. Возвращает, сколько задето */
function smite(x0, x1, y0, y1, dir, w, seen, o = {}) {
  let n = 0; if (x0 > x1) [x0, x1] = [x1, x0]; if (!G.props) return 0; if (LAND.smite) n += LAND.smite(x0, x1, y1, w, o, y0, dir, seen);
  for (const p of G.props) {
    if (p.s !== 'ok' || o.soft && !p.K.soft || seen && seen.has(p) || o.foe && (p.K.winch || p.K.fuse || p.K.deck || p.K.tree || p.K.heroOnly)) continue; /* ловушки остаются игроку: враг их не трогает */ const r = p.K.box || p.w * (p.roadDeck ? .5 : .4), posts = p.K.deck && !o.blast && !(o.plunge && P.y < p.y - 30); if (p.x + r < x0 || p.x - r > x1 || p.y < y0 || p.y - p.h > y1) continue;
    /* у лесов рубят стойки, а не воздух между ними */ if (posts) { const q = p.w / 2 - 8; if (!(p.x - q > x0 && p.x - q < x1) && !(p.x + q > x0 && p.x + q < x1)) continue; if (y0 < p.y - p.h + 24 && y1 < p.y - 24) continue; }
    if (seen) seen.add(p); if (batter(p, o.from === undefined ? dir : Math.sign(p.x - o.from) || 1, w, { ...o, y: (y0 + y1) / 2, x: clamp((x0 + x1) / 2, p.x - r, p.x + r) })) n++;
  }
  return n;
}
function batter(p, dir, w, o) {
  const K = p.K, m = MAT[K.mat], hx = clamp(o.x ?? p.x, p.x - p.w * .4, p.x + p.w * .4), hy = p.y - clamp(p.y - (o.y ?? p.y), 5, p.h - 4);
  if (K.fuse) { if (o.blast) { p.fuse = Math.min(p.fuse || 9, rnd(.08, .22)); return true; } if (p.fuse) return false; p.fuse = K.fuse; p.sh = .2; snd('knock', p.x); snd('fuse', p.x); crumbs(hx, hy, 'wood', 5, dir); return true; }
  if (K.winch) { if (CRADLE.s !== 'up') return false; dropCradle(); p.sh = .3; return true; }
  if (K.flag) return cutFlag(p, dir, w, o); if (K.web) { p.s = 'gone'; for (let i = 0; i < 14; i++) part(p.x + rnd(-10, 10), p.y - rnd(4, 26), rnd(-18, 18) + dir * 20, rnd(-20, 16), rnd(.5, 1.2), hex('#b9c0b4'), { g: 30, drag: 3 }); snd('rip', p.x, .3); return true; }
  const dmg = o.blast ? 9 : (o.plunge ? 4 : w >= 1.5 ? 2 : 1); p.hp -= dmg;
  if (K.spring) { p.va += dir * (2.2 + w * 1.7); crumbs(hx, hy, 'straw', 7 + w * 4, dir, w); for (let i = 0; i < 3 + w * 2; i++) part(hx, hy, dir * rnd(10, 60), rnd(-60, -10), rnd(.8, 1.8), pick(MAT.straw.c), { g: 60, drag: 2.4, leaf: true }); snd('straw', p.x); onDrill(G.duel = (G.duel || 0) + 1); }
  if (p.hp > 0) { p.sh = .16; snd(m.hit, p.x, clamp(.7 + w * .2, .7, 1.2)); crumbs(hx, hy, K.mat, 5 + w * 3, dir, w); if (K.mat === 'stone') FX.sparks(hx, hy, -dir, 4); if (K.tree) notch(p, dir, w); else if (!K.spring) chipOff(p, dir, w, hx, hy); return true; }
  p.byFoe = !!o.foe; if (K.fall && !o.blast) topple(p, dir, w); else smash(p, dir, o.blast ? w + .6 : w, o); return true;
}
/* живое дерево не крошится: белая зарубка на стволе, дрожь и хвоя сверху */
function notch(p, dir, w) {
  p.sh = .26; snd('knock', p.x, .8); crumbs(p.x, p.y - 14, 'wood', 7, dir, w); const raw = new Buf(p.raw.w, p.raw.h), r = MAT.wood.c, y0 = p.ay - 15; raw.d.set(p.raw.d); for (let i = 0; i < 4; i++) for (let x = 0; x < 5 - i; x++) raw.set(p.ax - dir * (2 - x), y0 + (i & 1 ? i : -i), r[x < 1 ? 1 : 3]); recut(p, raw);
  for (let i = 0; i < 26; i++) part(p.x + rnd(-20, 20), p.y - rnd(24, p.h - 6), rnd(-22, 22), rnd(-30, 10), rnd(.9, 2.2), pick(MAT.leaf.c), { g: 70, drag: 2, leaf: true });
}
/* удар отколол часть: предмет стоит, но уже не целый */
function chipOff(p, dir, w, hx, hy) {
  const K = p.K, list = shards(p.raw, p.ax, p.ay, K.n, K.g || MAT[K.mat].g, p.i * 7 + p.hp); if (!list.length) return; const lx = hx - p.x, ly = hy - p.y, near = list.filter(q => q.y < -(K.stump || 5)).sort((a, b) => Math.hypot(a.x - lx, a.y - ly) - Math.hypot(b.x - lx, b.y - ly)).slice(0, clamp(Math.round(K.n * .13 * Math.min(w, 2)), 1, 3)); if (!near.length) return;
  const raw = new Buf(p.raw.w, p.raw.h); raw.d.set(p.raw.d); for (const q of near) for (let i = 0; i < raw.d.length; i++) if (q.own[i] === q.i) raw.d[i] = 0;
  K.detach?.(p, raw, near);
  for (const q of near) q.b.outline(EDGE); scatter(p, near, dir, w * .7); recut(p, raw);
}
function smash(p, dir, w, o = {}) {
  const K = p.K, m = MAT[K.mat]; if (p.s !== 'ok' && p.s !== 'fall') return; let src = K.g === 'mass' ? deckSolid(p.raw) : p.raw; G.broke = (G.broke | 0) + 1;
  if (K.stump && !p.a) { const up = new Buf(src.w, src.h), lo = new Buf(src.w, src.h); for (let x = 0; x < src.w; x++) { const cut = p.ay - K.stump - Math.round((hash2(x >> 1, p.i, 3) - .3) * 7); for (let y = 0; y < src.h; y++) { const i = y * src.w + x; (y < cut ? up : lo).d[i] = src.d[i]; } } src = up; recut(p, lo); p.s = 'stump'; p.live = null; } else p.s = 'gone';
  if (K.whole) { const list = shards(src, p.ax, p.ay, 1, null, 1); for (const q of list) q.b.outline(EDGE); scatter(p, list, dir, w + .5); const q = G.bits[G.bits.length - 1]; if (q) { q.vy -= 70; q.va = dir * rnd(9, 16); } }
  else if (K.n) { const list = shards(src, p.ax, p.ay, K.n, K.g || m.g, p.i * 13 + 5); for (const q of list) q.b.outline(EDGE); scatter(p, list, dir, w, o); }
  const x = p.x + (p.a ? Math.sign(p.a) * p.h * .5 : 0), y = p.a ? p.y - 6 : p.y - p.h * .45; crumbs(x, y, K.mat, 10 + w * 4, dir, w); if (K.mat !== 'iron' && K.mat !== 'cloth') { puffOf(x, p.y, K.mat, 5 + p.w / 6, p.a ? p.h * .4 : p.w * .5); } if (K.mat === 'stone') FX.stone(x, p.y - 8, 8, 90); snd(m.snap, p.x, clamp(.75 + p.w / 120, .8, 1.2)); if (K.ring) snd('clang', p.x, .7); if (K.spores) spores(p);
  if (p.loot) spill(p.x, p.y - p.h * .3, p.loot); else if (LAND.id!=='refuge' && (LAND.id !== 'road' || p.x > 600) && p.x < FOGX && !p.on && (p.k === 'crate' || p.k === 'barrel' || p.k === 'keg' || p.k === 'sack') && SPORT < 2 && Math.random() < .16) { SPORT++; G.loot.push({ x: brink(p.x, 12), h: 0, loot: pick(['cake', 'oil', 'pot']), n: 1, t: 0 }); }
  LAND.broke?.(p); onBroke(p); if (K.deck) dropLedge(p.id); if (p.once) reveal(p); if (p.lit || p.fire) spillFire(p, dir); settle(p);
}
/* то, что лежало сверху, падает следом */
function settle(p) { if (!p.tag) return; for (const q of G.props) if (q.over === p.tag && q.s === 'ok') { q.s = 'drop'; q.vy = 0; } }
function puffOf(x, y, mat, n, w) { const c = mat === 'wood' ? ramp('#6b5a40 #8f7c5c #b3a07c') : mat === 'clay' ? ramp('#7a5038 #a3765a') : mat === 'bone' ? ramp('#8a8468 #b0a988') : mat === 'straw' || mat === 'leaf' ? ramp('#5d5a3a #7f7b54') : C.dust; for (let i = 0; i < n; i++) part(x + rnd(-w, w), y - rnd(2, 8), rnd(-34, 34), rnd(-30, -4), rnd(.4, 1), pick(c), { g: -8, drag: 2.6, s: Math.random() < .55 ? 2 : 1, floor: false }); }
function spores(p) { for (let i = 0; i < 46; i++) part(p.x + rnd(-14, 14), p.y - rnd(3, 14), rnd(-46, 46), rnd(-60, -6), rnd(.8, 2.4), pick(ramp('#8f8a5a #b9b378 #d9d4a0')), { g: -10, drag: 2.2, s: Math.random() < .3 ? 2 : 1, floor: false }); snd('puff', p.x); for (const f of G.foes) if (foeAlive(f) && !f.boss && Math.abs(f.x - p.x) < 26 && !['stun', 'down', 'impaled'].includes(f.state) && !(f.alt > 0)) { f.parried?.(); f.stunDur = 1; } }

/* ---------- падение целиком ---------- */
function topple(p, dir, w) { if (p.K.stump) { const src = p.raw, up = new Buf(src.w, src.h), lo = new Buf(src.w, src.h); for (let x = 0; x < src.w; x++) { const cut = p.ay - p.K.stump - Math.round((hash2(x >> 1, p.i, 3) - .3) * 5); for (let y = 0; y < src.h; y++) { const i = y * src.w + x; (y < cut ? up : lo).d[i] = src.d[i]; } } p.stub = bake(lo, p.ax, p.ay, p.K); p.raw = up; p.cv = outlined(up).canvas(); } p.s = 'fall'; p.dir = dir; p.a = dir * .02; p.va = dir * (.5 + w * .35); p.sh = 0; snd(p.K.tree ? 'timber' : p.K.mat === 'stone' ? 'grind' : 'creak', p.x); crumbs(p.x, p.y - 8, p.K.tree ? 'wood' : p.K.mat, 12, dir, w); if (p.K.spill) spillFire(p, dir); }
/* ствол лежит поперёк тропы, нижние ветви примяты к земле */
function fell(p, d) {
  const s = p.raw, b = new Buf(p.h + 24, 46), x0 = d > 0 ? 8 : b.w - 9; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const c = s.d[y * s.w + x]; if (!c) continue; const l = p.ay - y, a = (x - p.ax) * d; let Y = 30 + a * .86; if (Y > 38) Y = 38 - (Y - 38) * .3; b.set(x0 + d * (l - 6), Y, c); } calm(b); b.outline(EDGE); p.log = b.canvas(); p.logX = x0; p.s = 'felled'; p.a = 0; G.broke = (G.broke | 0) + 1; snd('crack', p.x);
}
function landed(p) {
  const K = p.K, d = p.dir, x0 = p.x, x1 = p.x + d * (p.h - 4), mid = (x0 + x1) / 2, big = K.crush || 10; p.a = d * Math.PI / 2; const stub = p.stub; if (K.tree) { fell(p, d); } else smash(p, d * .5, 1.1); if (stub && !K.tree) { p.s = 'stump'; p.cv = stub; p.a = 0; }
  shake(big / 12); kick(0, big / 8); snd(K.mat === 'stone' ? 'slam' : 'fall', mid, clamp(big / 34, .35, .9)); for (let i = 0; i < 4; i++) FX.dust(lerp(x0, x1, i / 3), 5, 10, 60); ruffle(mid, p.h, 9); if (K.tree) for (let i = 0; i < 44; i++) part(lerp(x0, x1, Math.random()), p.y - rnd(2, 26), rnd(-46, 46), rnd(-90, -10), rnd(.6, 1.8), pick(MAT.leaf.c), { g: 90, drag: 1.6, leaf: true });
  if (K.crush && !p.byFoe) for (const f of G.foes) if (foeAlive(f) && !f.boss && (f.x - x0) * d > -4 && (f.x - x1) * d < f.r && Math.abs(f.y - p.y) < 40) { f.hurt({ dmg: K.crush, poise: 50, dir: d, heavy: true, w: 1.8, fell: true }); impact(f.x, f.y - 20, d, 70, 1.6); snd('hitHard', f.x); }
  smite(x0, x1, p.y - 20, p.y + 6, d, 1.6, new Set([p]));
}
/* угли и горящее масло на землю */
function spillFire(p, dir) { if (!p.fire) return; p.fire = 0; p.lit = 0; const x = p.x + dir * 20; snd('flame', x); snd('clang', p.x, .7); FX.embers(x, p.y - 14, 26, 90); if (!nearPit(x)) G.patches.push({ x, t: 0, a: 0, h: p.on || 0 }); lamp(x, p.y - 14, 96, '#ff9a4a', .3); }

/* ---------- бочка со смолой ---------- */
function explode(p) {
  p.s = 'gone'; const x = p.x; const list = shards(p.raw, p.ax, p.ay, p.K.n, 'v', p.i); for (const q of list) q.b.outline(EDGE); scatter(p, list, 0, 3.2, { hot: 1 }); for (const q of G.bits.slice(-list.length)) { q.vx = rnd(-230, 230); q.vy = -rnd(120, 330); } blast(x); G.broke = (G.broke | 0) + 1;
  if (Math.abs(P.x - x) < 42 && Math.abs(P.y - p.y) < 46) strikePlayer({ dmg: 24, stam: 40, x, push: 170, unblock: true, fell: true });
}

/* ---------- стяг: клинок срезает низ ---------- */
function cutFlag(p, dir, w, o) {
  const top = p.y - 66, at = Math.round(clamp((o.y ?? p.y - 30) - 14 - top, 12, 56)); if (p.cut && p.cut <= at + 5) return false; const b = new Buf(26, 68), src = SPR.bannerRaw, h1 = p.cut || 66; for (let y = 0; y < 66; y++) for (let x = 0; x < 24; x++) if (y >= at + (hash2(x >> 1, at, 4) * 7 | 0) && y < h1) b.set(x + 1, y + 1, src.get(x, y)); p.cut = at;
  const list = shards(b, 13, 1, 3, 'v', at); const q0 = p.y; p.y = top; for (const q of list) { q.b.outline(EDGE); } scatter(p, list, dir, .5, { soft: 1 }); p.y = q0; snd('rip', p.x); for (let i = 0; i < 8; i++) part(p.x + rnd(-10, 10), top + at, rnd(-20, 20) + dir * 14, rnd(-20, 10), rnd(.6, 1.4), pick(ramp('#4a1512 #8a2f22')), { g: 50, drag: 2, leaf: true }); return true;
}
/* ---------- уступ обрушился ---------- */
function dropLedge(id) {
  const i = LEDGES.findIndex(l => l.id === id); if (i < 0) return; const [l] = LEDGES.splice(i, 1), on = o => o.x > l.x0 - 6 && o.x < l.x1 + 6; shake(4); kick(0, 6); snd('slam', (l.x0 + l.x1) / 2, .6);
  if (l.breakable) northBreakDeck(l);
  for (const f of G.foes) if (f.ledge === l) { const h = l.h - heightAt(f.x); f.ledge = null; f.side(); f.home = clamp(f.x, f.lo, f.hi); if (!f.dead) { f.set('down'); f.plan = []; f.lieT = 0; f.lieFor = .9; f.aware = true; } f.hitG = false; f.alt = h; f.vz = 40; f.lift = -h; f.drop = 24; }
  for (const q of G.loot) if (q.h === l.h && on(q)) q.sink = 1; for (const q of G.props) if (q.on === l.h && on(q) && q.s === 'ok') { q.s = 'drop'; q.vy = 0; } for (const q of G.bits) if (q.still && Math.abs(q.y + (q.r || 0) * (q.prop ? 1 : .6) + l.h) < 9 && on(q)) q.still = false; for (let k = 0; k < 6; k++) FX.dust(lerp(l.x0, l.x1, k / 5), 5, 9, 40);
}
/* ---------- люлька на лебёдке ---------- */
const CRADLE = { s: 'up', y: 0, v: 0 };
function dropCradle() { CRADLE.s = 'fall'; CRADLE.v = 20; snd('chain', 2010); snd('creak', 2010); const i = LEDGES.findIndex(l => l.id === 'cradle'); if (i >= 0) LEDGES.splice(i, 1); }
function raiseCradle() { CRADLE.s = 'rise'; snd('chain', 2010); }
function updCradle(dt) {
  const c = CRADLE, l = LEDGES0.find(l => l.id === 'cradle'); if (!l) return; const low = l.h - heightAt(2028) - 5; if (c.s === 'fall') { c.v += 1000 * dt; c.y += c.v * dt; if (c.y >= low) { c.y = low; c.s = 'down'; shake(5); kick(0, 7); freeze(.05); snd('slam', 2028); snd('crack', 2028); for (let i = 0; i < 6; i++) FX.dust(lerp(l.x0, l.x1, i / 5), 6, 10, 70); crumbs(2028, -56, 'wood', 18, 0, 2); for (const f of G.foes) if (foeAlive(f) && !f.boss && !f.ledge && f.x > l.x0 - 9 && f.x < l.x1 + 9) { f.hurt({ dmg: 62, poise: 90, dir: f.x < 2028 ? -1 : 1, heavy: true, crit: f.type !== 'huscarl', w: 2.2, fell: true }); impact(f.x, f.y - 30, 1, 80, 2); if (!f.dead) f.wake?.(); } if (Math.abs(P.x - 2028) < 26 && P.y > -80) strikePlayer({ dmg: 30, x: 2028, push: 120, unblock: true, fell: true }); smite(l.x0, l.x1, -90, -40, 1, 2, null, { from: 2028 }); } }
  else if (c.s === 'rise') { const o = c.y; c.y -= 46 * dt; if (Math.floor(o / 7) !== Math.floor(c.y / 7)) snd('chainTick', 2010); if (c.y <= 0) { c.y = 0; c.s = 'up'; if (!LEDGES.some(q => q.id === 'cradle')) LEDGES.push(l); snd('knock', 2010); } }
}
/* тайник за стеной */
function reveal(p) { if (G.taken[p.once]) return; const f = SECRETS.find(f => f.id === p.once); if (!f) return; G.loot.push({ ...f, t: 0 }); snd('chest', p.x, .6); if (!G.seen.nook) { G.seen.nook = 1; FX.text(p.x, p.y - 58, 'Тайник!', C.gold[2]); } }

/* ---------- ход времени ---------- */
const FAST = ['down', 'leap', 'over', 'rush'];
function updProps(dt) {
  if (!G.props) return; updCradle(dt);
  for (const p of G.props) {
    p.t += dt; if (p.sh > 0) p.sh -= dt; if (p.s === 'gone' || p.s === 'stump' || p.s === 'felled') continue;
    if (p.K.spring && (p.a || p.va)) { p.va += (-p.a * 120 - p.va * 4.4) * dt; p.a += p.va * dt; if (Math.abs(p.a) < .004 && Math.abs(p.va) < .05) p.a = p.va = 0; }
    if (p.fuse) { p.fuse -= dt; p.sh = .1; if (Math.random() < .8) part(p.x + rnd(-4, 4), p.y - p.h + 2, rnd(-26, 26), rnd(-90, -30), rnd(.2, .5), pick(C.ember), { g: 60, glow: true, floor: false }); if (p.fuse <= 0) { explode(p); continue; } } else if (p.K.fuse && (G.patches.some(q => Math.abs(q.x - p.x) < 26 && q.t > .2 && Math.abs((q.h || 0) - (p.on || 0)) < 9) || G.flames.some(q => Math.abs(q.x - p.x) < 12))) batter(p, 1, 1, {});
    if (p.s === 'fall') { p.va += p.dir * Math.sin(Math.abs(p.a) + .06) * p.K.fall * dt; p.a += p.va * dt; if (Math.abs(p.a) > 1.5) landed(p); }
    else if (p.s === 'drop') { const y0 = p.y; p.vy += 900 * dt; p.y += p.vy * dt; const g = under(p.x, y0 - 4); if (p.y >= g) { p.y = g; p.s = 'ok'; p.hp = 0; smash(p, 0, 1.3); } }
  }
  /* тело на скорости сносит то, что держится еле-еле */
  const s = P.state; if (s === 'roll' || s === 'downed' || P.sprint || s === 'plunge') smite(P.x - 8, P.x + 8, P.y - 24, P.y + 2, Math.sign(P.vx) || P.face, 1, null, { soft: 1 });
  for (const f of G.foes) if (!f.apart && Math.abs(f.vx || 0) > (f.boss ? 70 : 96)) smite(f.x - f.r, f.x + f.r, f.y - 26, f.y + 2, Math.sign(f.vx), f.boss ? 2.2 : 1.2, null, { foe: 1, soft: !f.boss && !(FAST.includes(f.state) || f.heavyBody) });
}
/* взмах героя: вызывается каждый кадр окна удара */
function reap(a, h, seen) { const s = P.face * (h.side || 1), r = h.reach || a.reach, start = P.x - s * 8, end = P.x + s * r;
  const bound = arm().northSteel, x0 = bound ? bladeLimit(P.x, P.y, start) : start, x1 = bound ? bladeLimit(P.x, P.y, end) : end;
  const n = smite(x0, x1, P.y - (a.airy ? 50 : 46), P.y + (a.airy ? 26 : 3), s, h.w || a.w || 1, seen, { full: !!(a.heavy || a.art) }); if (n) { freeze(a.heavy || a.big ? .045 : .026); shake(a.heavy ? 1.8 : 1); kick(s * 1.6, 0); buzz('tap'); } trim(bound ? (P.x + x0) * .5 : P.x - s * 4, x1, P.y - 26, P.y + 4, s); }

/* ---------- обломки ---------- */
/* на что ляжет кусок: ближайший снизу уступ, земля или дно провала */
const under = (x, y) => { const p = DEEP && pitAt(x); let g = p ? rim(p) + p.deep - 6 : DEEP ? 900 : bed(x); for (const l of LEDGES) if (!l.hung && !l.off && x > l.x0 - 3 && x < l.x1 + 3) { const q = -hOf(l, x); if (q >= y - 3 && q < g) g = q; } return g; };
let clackT = 0; const clack = (n, x, v) => { if (n && G.t - clackT > .05) { clackT = G.t; snd(n, x, v); } };
function updBits(dt) {
  for (const q of G.bits) {
    q.t += dt; if (q.hot && q.t < 2.2 && Math.random() < .5) part(q.x, q.y, rnd(-6, 6), rnd(-40, -10), rnd(.2, .6), pick(C.ember), { g: -10, glow: true, floor: false });
    if (q.still) { if (q.prop && G.mode === 'play' && !P.air && Math.abs(q.x - P.x) < 7 && Math.abs(q.y - P.y) < 9 && Math.abs(P.vx) > 60 && Math.random() < .2) { q.still = false; q.vx = P.vx * rnd(.3, .8); q.vy = -rnd(24, 70); q.va = rnd(-8, 8); } continue; }
    if (q.cloth) { q.vy = Math.min(34, q.vy + 150 * dt); q.vx = q.vx * Math.exp(-2 * dt) + Math.sin(q.t * 4 + q.x) * 50 * dt; q.va *= Math.exp(-2 * dt); } else q.vy += 640 * dt; const y0 = q.y; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt;
    const deep = q.deep && q.x > BRIDGE.x0 && q.x < BRIDGE.x1; if (deep) { if (q.y > RIVER) { q.t = 99; for (let i = 0; i < 7; i++) part(q.x + rnd(-3, 3), RIVER, rnd(-24, 24), rnd(-110, -30), rnd(.3, .7), pick(C.water), { g: 420, floor: false }); clack('splash', q.x, .4); } continue; }
    const g = under(q.x, y0) - (q.prop ? q.r : q.r * .6);
    if (q.y > g && q.vy > 0) { q.y = g; if (q.vy > 90) { q.vy *= -.34; q.vx *= .62; q.va *= .5; if (Math.random() < .5) FX.dust(q.x, 1, 3, 14); if (q.vy < -50) q.prop ? clack(MAT[q.prop].tap, q.x, .5) : snd('bone', q.x, .5); } else { q.vy = 0; q.vx *= .8; q.va *= .7; let ok = true; if (q.prop) { const to = Math.round((q.a - q.flat) / Math.PI) * Math.PI + q.flat; q.va = 0; q.a += (to - q.a) * Math.min(1, dt * 16); if (Math.abs(to - q.a) < .06) q.a = to; else ok = false; } if (ok && Math.abs(q.vx) < 6) q.still = true; } }
  }
  for (const q of G.bits) if (!q.prop && q.t > q.life && Math.random() < .12) FX.embers(q.x, q.y - 2, 1, 14);
  G.bits = G.bits.filter(q => q.t < q.life + .8);
}

/* ---------- живое на предметах: огонь, свет ---------- */
function lampFire(p, x, y, dt, shakeX=0) { if (p.s !== 'ok') return; p.fire = 1; const d = p.dir || 1, lx = x + d * 13, ly = y - 60 + 14, k = Math.sin(G.t * 12 + p.x), f = k > .4 ? 1 : 0; g.fillStyle = '#ff9433'; g.fillRect(lx - 1, ly - 1 - f, 3, 5 + f); g.fillStyle = '#ffe9a8'; g.fillRect(lx, ly - f, 1, 3 + f); addLight(p.x + shakeX + d * 13, p.y - 46, 92, '#ffb45a', .85 + k * .05, .3); }
function candelaFire(p, x, y, dt, shakeX=0) { if (p.s !== 'ok' || p.arena && !hallLit()) return; for (const [d, t] of [[-11, 4], [-6, 8], [0, 7], [7, 8], [12, 4]]) { const l = [6, 5, 8, 6, 5][[-11, -6, 0, 7, 12].indexOf(d)], k = Math.sin(G.t * 10 + d + p.x) > .2 ? 1 : 0, X0 = x + d, Y0 = y - 42 + t - l; g.fillStyle = '#ff9433'; g.fillRect(X0, Y0 - 3 - k, 1, 3 + k); g.fillStyle = '#ffeeb0'; g.fillRect(X0, Y0 - 2, 1, 2); } addLight(p.x + shakeX, p.y - 44, 72, '#ff9448', .66 + Math.sin(G.t * 9 + p.x) * .05, .26); }
const hallLit = () => G.met || G.bossDead, hotHall = () => G.foes.some(f => f.boss && f.phase === 2 && !f.dead);
function bowlFire(p, x, y, dt, shakeX=0) {
  if (p.s !== 'ok') return;
  p.fire = p.arena ? hallLit() : p.lit;
  if (!p.fire) return;
  const big = p.arena && hotHall(), F = big ? fireBig : fireSm, r = p.arena ? big ? 150 : 124 : 92;
  // У северной треноги подошва языка утоплена в угли, над передней кромкой чаши.
  const H = LAND.north ? (p.o.h || 26) : p.h0 || (p.stone ? p.o.h : 26), wx = p.x + shakeX, yb = p.y - H;
  if (LAND.north) {
    F.put(x, y - H - 2, p.x * .23);
    for (const d of [-1, 1]) {
      g.fillStyle = Math.sin(G.t * 7 + p.x + d) > 0 ? '#f39338' : '#c2511c';
      g.fillRect(x + d * 8, y - H - 3, 2, 1);
    }
  } else g.drawImage(F.at(p.x), x - (F.w >> 1), y - H - F.h + 6);
  addLight(wx, yb - 9, r, '#ff9a48', .92 + Math.sin(G.t * 11 + p.x) * .07, p.arena ? .28 : .22);
  if (Math.random() < dt * 3) part(wx + rnd(-6, 6), yb - 10, rnd(-8, 8), rnd(-46, -20), rnd(.6, 1.5), pick(C.ember), { g: -8, glow: true, floor: false });
}
/* сквозь трещины тянет пылью и светом */
function wallDraft(p, x, y, dt) { if (p.s !== 'ok') return; if (Math.random() < dt * 2.4) part(p.x + rnd(-5, 5), p.y - rnd(8, 36), rnd(-8, 8), rnd(4, 14), rnd(.8, 1.6), pick(C.dust), { g: 8, drag: 1 }); const k = .5 + .5 * Math.sin(G.t * 1.6); g.globalAlpha = .25 + k * .35; g.fillStyle = '#e0a452'; for (const [i, j] of [[-1, -31], [2, -24], [0, -17], [1, -9], [-6, -26], [6, -20]]) g.fillRect(x + i, y + j, 1, 2); g.globalAlpha = 1; }

/* ---------- на экране ---------- */
function drawProps(X, Y, w, row, dt) {
  if (!G.props) return;
  for (const p of G.props) {
    // У северных помостов p.on — низ стоек, а не ярус поклажи.
    // Их подкосы проходят за утварью и молодыми деревьями на земле.
    const front = !(p.roadDeck && p.k === 'deck') && (p.K.low || p.on || p.x > 1064);
    if (p.s === 'gone' && !p.K.flag || (front ? 1 : 0) !== row) continue;
    // Широкая площадка ещё видна, когда её середина далеко за краем.
    const x = X(p.x), margin = LAND.north && p.K.deck ? Math.max(90, p.ax) : 90;
    if (x < -margin || x > w + margin) continue;
    const y = Y(p.y), sh = p.sh > 0 ? (p.sh * 60 | 0) % 2 ? 1 : -1 : 0;
    if (p.K.flag) { const T = G.t, n = p.cut || 66; for (let i = 0; i < 66; i += 2) { const o = Math.round((Math.sin(T * 1.3 + i * .09 + p.x) + wind(p.x, T) * .6) * i * .035); if (i < n - 8) g.drawImage(SPR.banner, 0, i, 24, 2, x - 12 + o, y - 66 + i, 24, 2); else if (i < n) for (let q = 0; q < 24; q += 2) if (i < n - (hash2(q >> 1, n, 6) * 8 | 0)) g.drawImage(SPR.banner, q, i, 2, 2, x - 12 + o + q, y - 66 + i, 2, 2); } continue; }
    if (p.stub && (p.s === 'fall' || p.s === 'felled')) g.drawImage(p.stub, x - p.ax, y - p.ay); if (p.s === 'felled') { g.drawImage(p.log, x - p.logX, y - 39); continue; }
    if (p.a) { const o = p.K.spring ? 0 : pivot(p), a = Math.round(p.a / (1.5 * RAD)) * 1.5 * RAD; g.save(); g.translate(x + o, y); g.rotate(a); g.drawImage(p.cv, -p.ax - o, -p.ay); g.restore(); } else g.drawImage(p.cv, x - p.ax + sh, y - p.ay);
    if (p.fuse) { const k = 1 - p.fuse / p.K.fuse, on = Math.sin(G.t * (18 + k * 40)) > 0; if (on) { g.globalAlpha = .35 + k * .4; g.globalCompositeOperation = 'lighter'; g.drawImage(p.cv, x - p.ax, y - p.ay); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; } addLight(p.x, p.y - p.h, 60 + k * 50, '#ff7a2a', .8 + k * .3, .4 + k * .3); }
    if (p.K.live) {
      const first=lights.length;
      p.K.live(p, x + sh, y, dt, LAND.north ? sh : 0);
      if (LAND.north&&p.lit) p.propLight=lights[first];
    }
  }
}
/* Один излом настила может захватить сразу несколько несмежных
   щепок. У лежащего обломка опускаем каждую до первого касания
   склона или настила. Радиус отскока и сам рисунок в полёте прежние. */
function restingWood(q) {
  const {w,h,d}=q.rb,x=rn(q.x)-(w>>1),y=rn(q.y)-(h>>1);
  const old=q.rest;
  if(old&&old.x===x&&old.y===y&&old.key===q.ck)return old.parts;
  const left=d.slice(),floor=Array.from({length:w},(_,i)=>rn(under(x+i,q.y))-1-y);
  const parts=[];
  for(let i=0;i<left.length;i++){
    // Полупрозрачная кромка не склеивает соседние доски.
    if((left[i]>>>24)<128)continue;
    const cells=[i];left[i]=0;
    let a=w,z=0,u=h,v=0,gap=Infinity;
    for(let j=0;j<cells.length;j++){
      const k=cells[j],X=k%w,Y=k/w|0;
      a=Math.min(a,X);z=Math.max(z,X);u=Math.min(u,Y);v=Math.max(v,Y);
      gap=Math.min(gap,floor[X]-Y);
      for(let b=Math.max(0,Y-1);b<=Math.min(h-1,Y+1);b++){
        for(let r=Math.max(0,X-1);r<=Math.min(w-1,X+1);r++){
          const n=b*w+r;
          if((left[n]>>>24)>=128){cells.push(n);left[n]=0;}
        }
      }
    }
    parts.push({cells,a,z,u,v,down:Math.max(0,gap)});
  }
  const sprites=[];
  if(parts.length<2||!parts.some(p=>p.down)){
    sprites.push([q.cv,0,parts[0]?.down||0]);
  }else for(const {cells,a,z,u,v,down} of parts){
    const b=new Buf(z-a+5,v-u+5);
    for(const k of cells)b.set(k%w-a+2,(k/w|0)-u+2,d[k]);
    sprites.push([b.outline(EDGE).canvas(),a-2,u-2+down]);
  }
  q.rest={x,y,key:q.ck,parts:sprites};
  return sprites;
}
function drawScrap(q,x,y) {
  const c=spunArt(q,q.a),u=clamp((q.t-q.life)/.8,0,1);
  if(u)g.globalAlpha=1-u;
  x-=c.width>>1;y-=c.height>>1;
  if(q.still&&q.prop==='wood'){
    for(const [cv,dx,dy] of restingWood(q))g.drawImage(cv,x+dx,y+dy);
  }else g.drawImage(c,x,y);
  if(u)g.globalAlpha=1;
}
