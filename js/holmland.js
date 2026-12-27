'use strict';
/* Земля «Хольм»: рельеф, кто где стоит, что где лежит и куда отсюда идут. Рисунок — в steads.js, holm.js и cellar.js, жизнь — в ash.js и holmlife.js. */

const HOLMW = 4096, HBASE = { loom: 10, tav: 0, forg: 5, burn: 5, hall: 18 };
const onto = (fn, h) => x => Math.round(fn(x)) + h;

/* ---------- рисунок всей земли ---------- */
/* трава сгорела: те же стебли, только угольные, с седыми кончиками */
function cinderTufts() { return made('cindertufts', () => { const c = document.createElement('canvas'); c.width = tuftArt.width; c.height = tuftArt.height; const q = c.getContext('2d'); q.drawImage(tuftArt, 0, 0); const I = q.getImageData(0, 0, c.width, c.height), d = new Uint32Array(I.data.buffer), r = [HOLM.burnt[0], HOLM.burnt[1], HOLM.burnt[2], HOLM.burnt[3], HOLM.ash[3], HOLM.ash[5]]; for (let i = 0; i < d.length; i++) { const p = d[i]; if (p >>> 24 < 200) continue; const l = ((p & 255) * .34 + (p >> 8 & 255) * .54 + (p >> 16 & 255) * .12) / 170; d[i] = r[clamp(Math.round(l * 5.4 - .3), 0, 5)]; } q.putImageData(I, 0, 0); return c; }); }
/* тёмное у самого объектива: кучи пепла, обломки кольев и брёвен */
function darkCinders(W) {
  const w = 720, h = 170, cols = ramp('#2b1d1a #201613 #16100e #0c0908'), b = new Buf(w, h), Q = rng(2511); for (let l = 0; l < 4; l++) { const y0 = 34 + l * 25, base = x => y0 + Math.sin(x / w * TAU * (2 + l) + l) * 7 + Math.sin(x / w * TAU * 5 + l * 2) * 3, put = (x, y, c) => b.set((Math.round(x) % w + w) % w, y, c);
    for (let i = 0; i < 7; i++) { const cx = Q() * w, k = Q(), H = Q.range(16, 44), a = Q.range(-.5, .5), ww = Q.range(4, 8); if (k < .55) for (let q = 0; q < 1 + (k * 7 | 0); q++) { const X = cx + q * (ww + 3), hh = H * Q.range(.5, 1.1); for (let j = -12; j < hh; j++) { const t = hh - j < 6 ? (hh - j) / 6 : 1; for (let e = -ww / 2 * t; e < ww / 2 * t; e++) put(X + e + a * j * .3, base((X + w) % w) - j, cols[l]); } } else { const L = Q.range(40, 90), s = a > 0 ? 1 : -1; for (let j = 0; j < L; j++) for (let e = -ww / 2; e < ww / 2; e++) put(cx + s * j * .9, base((cx + w) % w) - j * .42 + e + 5, cols[l]); } }
    for (let x = 0; x < w; x++) { const t = base(x) | 0; b.rect(x, t, 1, h - t, cols[l]); if (vnoise(x / 9, l, 2512) > .5) b.set(x, t, l < 3 ? mix(cols[Math.max(0, l - 1)], HOLM.ash[2], .3) : cols[l]); } }
  W.dark = W.dark2 = soften(b.canvas(), 1.3);
}
/* следы: лапа в две ладони шириной, четыре борозды от когтей */
function pawTrail(B, x0, x1, Y, dir = 1) { const A = HOLM.ash; for (let x = x0, i = 0; x < x1; x += 27, i++) { const y = Y(x) - 3 + (i & 1 ? 2 : 0); for (let e = -5; e <= 5; e++) for (let j = -1; j <= 1; j++) if (e * e / 25 + j * j / 2 < 1.1 && B.get(x + e, y + j)) B.set(x + e, y + j, A[j < 0 ? 1 : 2]); for (let q = 0; q < 3; q++) if (B.get(x + dir * (7 + q), y - 1 + q)) B.set(x + dir * (7 + q % 2), y - 1 + q, A[1]); } }
/* горелое дерево: ствол и сучья, весь уголь */
const cinderTree = (x, h, seed, o = {}) => ({ x, h, seed, kind: 'dead', wide: .22, p: .8, r: [HOLM.burnt[0], HOLM.burnt[1], HOLM.burnt[1], HOLM.burnt[2], HOLM.burnt[3], HOLM.burnt[4], HOLM.burnt[5]], hc: HOLM.haze, haze: .3, ...o });

async function buildHolm(step) {
  const W = {}, U = WORLD_UP, Y = x => U - Math.round(heightAt(x)), FY = x => FRONT_UP - Math.round(heightAt(x)); W.sky = W.skyDusk = soften(holmSky(61).canvas(), 2); await step(.08);
  W.far = soften(holmFar(910, 330, 296).canvas(), 2); W.far.base = 296; await step(.14);
  W.near = soften(yardRow(1240, 420, 372, 2202, { t: .6, s: 46, step: [26, 58], pw: 130, hill: 14, what: 'gglrmjst', hot: .4, smoke: .6 }).canvas(), 1.8); W.near.base = 372; await step(.22);
  W.hill = soften(yardRow(1820, 440, 390, 2203, { t: .4, s: 74, step: [54, 116], pw: 170, hill: 15, what: 'ggrlosjt', hot: .5, smoke: .5 }).canvas(), 1.6); W.hill.base = 390; await step(.31);
  W.mid = soften(yardRow(2860, 460, 414, 2204, { t: .2, s: 104, step: [120, 230], pw: 220, hill: 12, what: 'oogrttsj', hot: .5, smoke: .34 }).canvas(), 1.35); W.mid.base = 414; await step(.42);
  const B = new Buf(LEVEL_W, U + 100); ashBand(B, 936, LEVEL_W, Y, 2521); holmPier(B, Y); holmGate0(B, Y); await step(.5);
  holmStreet(B, Y); wellBack(B, Y(WELL.x)); ladderIn(B, BELL.x - 16, Y(BELL.x), Y(BELL.x) - BELL.h); belfry(B, Y(BELL.x)); ladderIn(B, 1207, Y(1207), Y(1207) - LOOK0.h + 16); pawTrail(B, 2806, 2900, Y); pawTrail(B, 3010, 3150, Y); pawTrail(B, 1640, 1662, Y); holmBarn(B, Y); holmYard(B, Y); await step(.58);
  loomIn(B, U - HBASE.loom); tavIn(B, U - HBASE.tav); await step(.64); forgIn(B, U - HBASE.forg); burnIn(B, U - HBASE.burn); hallIn(B, U - HBASE.hall); await step(.7); holmEnd(B, Y); calm(B);
  holmCellar(B); perch(B, Y); await step(.8);
  const f = new Buf(LEVEL_W, FRONT_H); frontCellar(f, FY); frontPier(f, B, FY); frontSoil(f, 936, 1290, FY, { seed: 2531 }); quayWall(f, FY); frontLogs(f, 1290, 1560, FY, 2532); await step(.86); frontFlags(f, 1560, 1965, FY, 2533); frontLogs(f, 1965, 2800, FY, 2534, { burnt: .4 }); await step(.92);
  frontSoil(f, 2800, 3140, FY, { seed: 2535 }); frontFlags(f, 3140, 3440, FY, 2536); frontHall(f, FY); frontSoil(f, 3998, LEVEL_W, FY, { seed: 2537 }); W.back = B.canvas(); W.front = calm(f).canvas(); W.tufts = cinderTufts(); await step(.97);
  darkCinders(W); W.fog = smogArt(); foreHolm(); [gateFar, gateNear] = holmPortal(); SPR.dawn2 = SPR.dawn2 || gladeLight('#ffb878'); return W;
}
/* мелочи между домами */
function holmStreet(B, Y) {
  charPile(B, 1546, Y(1546), 7, 2541); drift(B, 1580, Y(1580), 54, 11, 2542, { hot: .4 }); drift(B, 1246, Y(1246), 40, 10, 2543); drift(B, 1764, Y(1764), 38, 7, 2544); drift(B, 1934, Y(1934), 46, 9, 2545); drift(B, 2244, Y(2244), 34, 9, 2546, { hot: .5 }); charPile(B, 2484, Y(2484), 6, 2547); drift(B, 2500, Y(2500), 40, 12, 2548, { hot: .8 }); drift(B, 2796, Y(2796), 34, 10, 2549, { hot: .6 }); drift(B, 3008, Y(3008), 50, 8, 2550);
  /* поилка у колодца, доска с правилами, точило у кузни */ { const x = 1752, y = Y(1752), r = HOLM.char; B.rect(x - 24, y - 13, 48, 13, (px, py) => r[clamp([5, 4, 4, 3, 3, 3, 2, 3, 4, 3, 2, 1, 1][py - y + 13] + (vnoise(px / 13, 1, 2551) > .62 ? 1 : 0), 0, 7)]); B.rect(x - 24, y - 13, 48, 1, r[7]); B.rect(x - 21, y - 12, 42, 2, hex('#a8664a')); for (const q of [-19, 15]) B.rect(x + q, y - 3, 6, 4, r[1]); }
  { const x = 1936, y = Y(1936), r = HOLM.char; for (const q of [-17, 17]) stanchion(B, x + q, y, y - 45, 5, 2552 + q, {}); boards(B, x - 22, x + 23, y - 16, y - 41, 2553, { w: 45, k: 1 }); for (let i = 0; i < 5; i++) { const w = [30, 24, 32, 20, 28][i]; for (let q = 0; q < w; q += 3) B.rect(x - 16 + q, y - 37 + i * 4, 2, 2, r[1]); } joist(B, x - 25, x + 26, y - 47, 4, 2554, { k: 1 }); }
}
/* пол длинного дома: широкие доски, под ними камни и земля */
function frontHall(f, FY) { const { x0, x1, fire } = MEDV, r = HOLM.char; frontSoil(f, x0 - 2, x1 + 2, FY, { ash: 1, seed: 2561 }); for (let x = x0 - 2, i = 0; x < x1 + 2; i++) { const w = 44 + (hash2(i, 1, 2562) * 34 | 0); for (let e = 0; e < w && x + e < x1 + 2; e++) for (let j = 0; j < 8; j++) { const X = x + e, y = FY(X); f.set(X, y + j, r[clamp([6, 5, 4, 4, 3, 3, 2, 1][j] + (vnoise(X / 17, j / 1.6, 2563 + i) > .64 ? 1 : 0) - (e < 1 ? 3 : 0), 0, 7)]); if (e > 3 && e < 6 && j === 2) f.set(X, y + j, HUE.iron[4]); } x += w; } for (let x = x0; x < x1; x += 31) { const y = FY(x); for (let e = 0; e < 11; e++) for (let j = 8; j < 17; j++) f.set(x + e, y + j, r[clamp((j < 10 ? 4 : j > 14 ? 1 : 3) + (e > 8 ? 1 : e < 2 ? -1 : 0), 0, 7)]); } for (let x = fire[0] - 6; x < fire[1] + 6; x++) { const y = FY(x); for (let j = 0; j < 6; j++) f.set(x, y + j, HUE.rock[clamp(4 - (j >> 1) + ((x * 7 + (j > 2 ? 9 : 0)) % 19 < 1 ? -3 : 0) + (vnoise(x / 6, j, 2564) > .6 ? 1 : 0), 0, 7)]); } }
/* дымка: та же, что в других землях, но тёплая */
function smogArt() { return made('smog', () => { const w = 512, h = 70, q = new Buf(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = lerp(fbm(x / 60, y / 12, 70, 3), fbm((x - w) / 60, y / 12, 70, 3), smooth(x / w)), k = n * Math.sin(y / h * Math.PI); q.d[y * w + x] = rgb(112, 90, 76, k > .5 ? 78 : k > .42 ? 54 : k > .34 ? 30 : k > .26 ? 13 : 0); } return q.canvas(); }); }
/* у самого объектива: горелый кол, балка, колесо */
function foreHolm() {
  if (foreArt.hbeam) return; const r = ramp('#050303 #0a0706 #110c0a #1a120f #251a15 #33241c'), W2 = (w, h, fn) => { const b = new Buf(w, h); fn(b); return soften(calm(b).canvas(), 2); };
  foreArt.hbeam = [0, 1].map(k => W2(190, 110, b => { const s = k ? -1 : 1, x = k ? 180 : 10; brace(b, x, 108, x + s * 150, 30 + k * 10, 17, 2571 + k, { r: [...r, r[5], r[5]] }); brace(b, x + s * 40, 110, x + s * 96, 58, 12, 2573 + k, { r: [...r, r[5], r[5]] }); for (let i = 0; i < 40; i++) b.ellipse(20 + i * 4, 110, 9, 5 + hash2(i, k, 2575) * 9, r[1]); }));
  foreArt.hstake = [0, 1].map(k => W2(130, 120, b => { for (let i = 0; i < 6; i++) { const x = 12 + i * 20, h = 60 + hash2(i, k, 2576) * 46, w = 13; for (let j = 0; j < h; j++) { const t = Math.min(1, (h - j) / 12); for (let e = -w / 2 * t; e < w / 2 * t; e++) b.set(x + e + j * .04 * (i - 3), 120 - j, r[clamp((e < -2 ? 1 : e > 3 ? 4 : 2) + (vnoise(e, j / 9, i) > .66 ? 1 : 0), 0, 5)]); } } }));
  foreArt.hwheel = [0].map(() => W2(130, 104, b => { const cx = 62, cy = 58, R0 = 44; for (let i = 0; i < 300; i++) { const a = i / 300 * TAU; if (a > .3 && a < 1.1) continue; for (let e = 0; e < 8; e++) b.set(cx + Math.cos(a) * (R0 - e), cy + Math.sin(a) * (R0 - e), r[e < 2 ? 4 : e > 5 ? 1 : 3]); } for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .3; b.path([cx, cy, cx + Math.cos(a) * 39, cy + Math.sin(a) * 39], r[3], 5); } b.ellipse(cx, cy, 10, 10, r[2]); b.ellipse(cx, cy, 5, 5, r[4]); }));
}

/* ---------- кто здесь остался ---------- */
/* псы сбежали в пепел и стали одного с ним цвета, а цепь на шее ещё не остыла */
WARG.ash = { far: ramp('#1a1513 #2a2320'), fur: ramp('#241d1b #453b38 #675b54 #a3978b'), mane: ramp('#2b2523 #837a74 #b8b0a8'), chain: ramp('#6e1c0a #c8481a #f7a24a'), coal: ramp('#a8300e #ff7a26 #ffd07a') }; LIT.add(hex('#ff9a3c')); pelt('ash', '#ff9a3c'); for (const c of WARG.ash.coal) LIT.add(c);
class SootDog extends Warg {
  constructor(x, o = {}) { super(x, { look: 'ash', title: 'Горелый пёс', gore: SOOTGORE, ...o }); this.run = 0; }
  update(dt) {
    super.update(dt); if (this.dead) { this.buf.cold = Math.min(1, (this.buf.cold || 0) + dt * .55); return; }
    /* с боков сыплется зола: чем быстрее бежит, тем гуще */
    const v = Math.abs(this.vx) + (this.lift < -2 ? 120 : 0); this.run += v * dt; if (this.run > 26) { this.run = 0; const hot = Math.random() < .3; part(this.x + rnd(-15, 11), this.y + this.lift - rnd(9, 24), -this.face * rnd(4, 26), rnd(-22, 4), rnd(.5, 1.1), pick(hot ? C.ember.slice(1) : SOOTFLAKE), { g: hot ? -14 : 34, glow: hot, floor: false, drag: 1.6 }); }
    if (this.state === 'land' && this.was !== 'land') FX.dust(this.x, 9, 18, 34); this.was = this.state;
  }
  glim() { return this.dead || !this.head ? null : [this.wx(this.head[0] - 6), this.wy(this.head[1]), 40, '#ff8a3c', .5 + Math.sin(G.t * 9 + this.home) * .06, .1]; }
}
const SOOTGORE = ramp('#3a322f #8d837b #ff9433'), SOOTFLAKE = ramp('#5d5550 #8d837b #b8b0a8'), sootDog = (x, o) => new SootDog(x, o), rickTop = x => 6 + 58 * (.28 + .72 * (1 - Math.pow(Math.min(1, Math.abs(x - 3074) / 31), 1.61)));
function holmFoes() {
  resetDice(); resetHoth(); resetProwl(); if (G.taken.cat > 2) G.taken.catgone = 1; if (G.taken.goat && !G.taken.goathorn) giftDrop('goathorn'); if (G.taken.dice && !G.taken.hdie) giftDrop('hdie');
  return [new Ashen(392, { pile: true }), new Ashen(222, { pile: true }), new Ashen(1056, { pile: true }), new Archer(1180, { ledge: ledge('look'), sight: 180 }), sootDog(1232), sootDog(1270), new Ashen(1604, { pile: true }), new Ashen(1782, { pile: true }), new Torcher(2392, { ledge: ledge('rforg'), sight: 200 }), new Ashen(2232, { pile: true }), new Archer(2872, { ledge: ledge('rbarn'), sight: 210 }), new Corbie(2826, { high: 91 }), new Levy(2905), new Ashen(2990, { pile: true }), new Torcher(3024, { sight: 150 }), new Berserk(3172, { sight: 135 }), ...lordOfHolm()];
}
/* ---------- утварь: тоже побывала в огне ---------- */
const lumOf = c => ((c & 255) * .34 + (c >> 8 & 255) * .54 + (c >> 16 & 255) * .12) / 255;
function sootOn(k, b, seed) {
  if (k === 'web' || k === 'banner' || k === 'bowl') return; const r = HOLM.burnt, A = HOLM.ash; b.map((c, x, y) => { if (c >>> 24 < 250) return c; const n = vnoise(x / 7, y / 9, 2580 + seed), q = clamp((n - .5) * 5, 0, 1); return mix(c, r[clamp(Math.round(1 + lumOf(c) * 7), 0, 7)], .24 + q * .62); });
  if (k !== 'fence') for (let x = 0; x < b.w; x++) for (let y = 1; y < b.h; y++) { if (!(b.get(x, y) >>> 24)) continue; if (b.get(x, y + 5) >>> 24 && y < b.h - 9 && vnoise(x / 3, seed, 2581) > .24) { b.set(x, y, A[6]); if (vnoise(x / 2.4, seed, 2582) > .5) b.set(x, y - 1, A[6]); b.set(x, y + 1, A[4]); } break; }
}
const HOLMSTUFF = [
  /* пристань: улов так и не разобрали */
  ['sack', 716], ['barrel', 760], ['keg', 806, { z: -1 }], ['crate', 912], ['barrel', 934], ['fence', 980],
  /* ворота и вышка */
  ['bones', 1024], ['crate', 1138], ['tar', 1226], ['fence', 1252],
  /* площадь */
  ['bones', 1636], ['jar', 1722], ['fence', 1560], ['urn', 1806], ['barrel', 1906], ['cross', 1824, { lean: -2 }],
  /* корчма, кузня, пожар */
  ['jar', 1994, { loot: 5 }], ['amphora', 2196, { loot: 5 }], ['tar', 2262], ['crate', 2272], ['tar', 2470], ['sack', 2806],
  /* гумно */
  ['sack', 2826], ['sack', 2892, { loot: 4 }], ['barrel', 2906], ['cross', 3146, { lean: 2 }], ['blade', 3176, { lean: -2 }], ['tar', 3330],
];

/* ---------- что где ---------- */
const HOLMFIRES = [{ x: 880, name: 'Пристань Хольма', banner: 'ПРИСТАНЬ ХОЛЬМА' }, { x: 3240, name: 'Двор длинного дома', banner: 'ДВОР ДЛИННОГО ДОМА' }];
addLand({
  id: 'holm', name: 'Хольм', title: 'ХОЛЬМ', music: 'calm', lays: [[.08, 0], [.17, -12], [.33, -26], [.6, -40]], water: [560, 940], hush: x => x < CEL.x1 ? .1 : .7,
  dusk: () => 1, dark: () => 1, sun: [.5, 1900], sunArt: holmSun, fall: x => x > CEL.x1 && !(homeAt(x)) ? ASHFALL : null, gold: NONE, dust: NONE, tip: NONE, spawn: holmFoes, soot: sootOn,
  exits: [],
  marks: [{ x: 1040, k: 'hgate', s: 'ВЫБИТЫЕ ВОРОТА', short: ['ВЫБИТЫЕ', 'ВОРОТА'] }, { x: 1596, k: 'hsquare', s: 'ПЛОЩАДЬ КОЛОКОЛА', short: ['ПЛОЩАДЬ', 'КОЛОКОЛА'] }, { x: 2816, k: 'hbarn', s: 'ГУМНО' }], eyeX: tx => inCellar() ? clamp(tx, V.w / 2, Math.max(V.w / 2, CEL.x1 - V.w / 2)) : Math.max(tx, CEL.x1 + V.w / 2),
  fires: HOLMFIRES, nums: { LEVEL_W: HOLMW, FOGX: 3413, surfaceAt: x => x < 700 ? 'grass' : x < 940 ? 'bridge' : x < 1290 ? 'grass' : x < 1560 ? 'bridge' : x < 1965 ? 'stone' : x < 2800 ? 'bridge' : x < 3140 ? 'grass' : x < 3440 ? 'stone' : x < 3998 ? 'bridge' : 'grass' },
  things: { ARENA: { x0: 3478, x1: 3966 }, PASS: { x0: 3366, x1: 3425, eye: -70, ox: 3336, oy: -196, mid: 3396 } },
  tables: {
    HPTS: [[0, 0], [640, 0], [644, 14], [698, 14], [704, 12], [936, 12], [960, 12], [1000, 10], [1112, 10], [1150, 16], [1212, 16], [1266, 10], [1524, 10], [1572, 3], [1960, 2], [1980, 0], [2226, 0], [2258, 5], [2800, 5], [2816, 6], [2900, 6], [2928, 14], [2978, 14], [3020, 8], [3130, 6], [3160, 8], [3196, 8], [3226, 12], [3340, 12], [3425, 18], [3998, 18], [4016, 10], [4096, 8]],
    PITS: [], LADDERS: [{ id: 'lk', x: 1207, h0: 16, h1: 104, k: 'wood' }, { id: 'lb', x: 1836, h0: 2, h1: 130, k: 'wood' }, { id: 'lo', x: 1457, h0: 10, h1: 78, k: 'wood' }, { id: 'lf', x: BURN.lad, h0: 5, h1: 79, k: 'wood' }],
    LEDGES: [{ id: 'look', x0: 1143, x1: 1217, h: LOOK0.h, wood: true }, { id: 'rloom', x0: 1272, x1: 1430, h: 134, wood: true, solid: true, at: onto(loomRidge, HBASE.loom) }, { id: 'loft', x0: LOOMH.loft[0], x1: LOOMH.loft[1], h: 78, wood: true }, { id: 'rim', x0: WELL.x - 30, x1: WELL.x + 30, h: 28, wood: true }, { id: 'bell', x0: BELL.x - 34, x1: BELL.x + 34, h: BELL.h + 2, wood: true }, { id: 'rtav', x0: 1956, x1: 2234, h: 120, wood: true, solid: true, at: onto(tavRidge, HBASE.tav) }, { id: 'rforg', x0: 2246, x1: 2464, h: 108, wood: true, solid: true, at: onto(forgRidge, HBASE.forg) }, { id: 'rburn', x0: 2494, x1: 2600, h: 143, wood: true, solid: true, at: onto(burnRidge, HBASE.burn) }, { id: 'loft4', x0: BURN.loft[0] - 4, x1: BURN.loft[1], h: BURN.loft[2] + HBASE.burn, wood: true }, { id: 'rbarn', x0: 2798, x1: 2902, h: 98, wood: true, solid: true, at: x => 98 - Math.round(Math.abs(x - 2850) * .1) }, { id: 'rick', x0: 3049, x1: 3099, h: 62, hay: true, at: x => Math.round(rickTop(x)) }],
    AIR: [{ x: 60, mul: '#a8a498', low: '#6c665e', sun: '#0c0a08', rain: 0, dark: 1 }, { x: 600, mul: '#9c9080', low: '#665c52', sun: '#0c0806', rain: 0, dark: 1 }, { x: 660, mul: '#d8c4a8', low: '#947e6c', sun: '#26190e', rain: 0, dark: .56 }, { x: 960, mul: '#d2bca2', low: '#8e7868', sun: '#24170d', rain: 0, dark: .58 }, { x: 1600, mul: '#cdb49a', low: '#887062', sun: '#24150c', rain: 0, dark: .64 }, { x: 2200, mul: '#c8ab90', low: '#826859', sun: '#22130a', rain: 0, dark: .7 }, { x: 2600, mul: '#d0a582', low: '#8a644e', sun: '#30190c', rain: 0, dark: .66 }, { x: 3000, mul: '#d6bc9a', low: '#927662', sun: '#2a1a0e', rain: 0, dark: .56 }, { x: 3300, mul: '#caa88e', low: '#846559', sun: '#20120a', rain: 0, dark: .72 }, { x: 3470, mul: '#b49484', low: '#7c6054', sun: '#1c0e08', rain: 0, dark: .92 }, { x: 3960, mul: '#b89888', low: '#80645a', sun: '#1c0e08', rain: 0, dark: .9 }, { x: 4060, mul: '#c0a48e', low: '#84695c', sun: '#22130b', rain: 0, dark: .74 }],
    TREES: [cinderTree(1010, 214, 41), cinderTree(1262, 246, 42), cinderTree(1560, 230, 43), cinderTree(1640, 190, 44), cinderTree(1792, 262, 45), cinderTree(1940, 214, 46), cinderTree(2476, 236, 47), cinderTree(2920, 250, 48), cinderTree(3024, 206, 49), cinderTree(3190, 268, 50), cinderTree(3330, 226, 51)],
    MISTS: [[660, 960, 0, 40, .4, -6, 80], [1540, 1980, 2, 36, .34, 6, 90], [2790, 3340, 6, 40, .36, -6, 90]], SHAFTS: [], FORE: [[1130, 'hstake', 0], [1420, 'hbeam', 0], [1760, 'hwheel', 0], [2140, 'hstake', 1], [2520, 'hbeam', 1], [2980, 'hstake', 0], [3300, 'hbeam', 0]],
    PUDDLES: [[1722, 26], [1786, 20], [2486, 22]], RAVENS: [[1112, 118], [1950, 49], [2850, 97], [3316, 126]], GLOWS: [], NPCS: [SOLV, ...GUNS], SIGNS: HOLMSIGNS, CHESTS: HOLMLOOT.CHESTS, FINDS: HOLMLOOT.FINDS, PLACES: HOLMSTUFF.map(([k, x, o], i) => [k, x, { seed: 80 + i, ...o }]),
  },
  sow(R, put, free) { const soil = x => x > 944 && x < 1284 || x > 2806 && x < 3134 || x > 4000; for (let x = 948; x < 4030; x += R.range(9, 22)) if (free(x) && soil(x)) put(0, x, R() < .5 ? 7 : R() < .5 ? 8 : R.int(0, 1)); for (let x = 950; x < 4030; x += R.range(22, 60)) if (free(x) && soil(x)) put(1, x, R() < .6 ? 10 : 11); },
  far: holmFarSmoke, back: (X, Y, w, dt, SX, SY) => { drawBehind(X, Y, w); holmBack(X, Y, w, dt, SX, SY); holmThings(X, Y, w, dt); drawTally(X, Y); drawTavBeams(X, Y, w); drawDreamBack(X, Y, w); }, mid: (X, Y, w, dt, SX, SY) => { drawGunheads(X, Y, w); for (const q of PROWL.paws) if (!q.gone && !q.top) drawPaw(q, X, Y, SX, SY); drawDice(X, Y, w); for (const q of PROWL.paws) if (!q.gone && q.top) drawPaw(q, X, Y, SX, SY); drawHoth(X, Y, w); holmMid(X, Y, w, dt, SX, SY); drawDream(X, Y); }, voices: diceVoices, front: (X, Y, w, dt, SX, SY) => { holmFront(X, Y, w, dt, SX, SY); holmNearThings(X, Y, w); }, upd: dt => { holmUpd(dt); lifeOfHolm(dt); updProwl(dt); updDream(dt); }, tread: holmTread,
  prompt: () => denPrompt() || holmPrompt(), hi: 4088, smite: (x0, x1, y1, w, o, y0) => goatSmite(x0, x1, y1, w, o || {}) + (prowlSmite(x0, x1, y1, w, o || {}, y0) || diceSmite(x0, x1, y1)), hold: nx => P.x < CEL.x1 ? clamp(nx, 48, 596) : Math.max(nx, 664), fence: f => { if (f.x < CEL.x1) { f.lo = Math.max(f.lo, 50); f.hi = Math.min(f.hi, 450); } else f.lo = Math.max(f.lo, 960); }, blaze: [[2640, 260], [3686, 170], [2306, 110]], pool: [[0, .72, '#8a5e40'], [1, 1, '#6e4632'], [2, .94, '#543428'], [3, .6, '#3c2620']], poolLit: '#d8a878',
  over: (w, h) => { drawFlakes(w, h, V.ex, V.eh, 2); drawScore(x => Math.round(x - V.ex), y => Math.round(V.gy + V.eh + y)); },
  build: buildHolm,
});
/* пристань — конец Топи; задний двор — бык моста, а по нему верёвочная лестница на тракт */
{
  const H = LANDS.holm, back = H.back; H.back = (X, Y, w, ...r) => { back(X, Y, w, ...r); drawPierRope(X, Y, w); }; H.ride = ropeRide; H.ridePose = ladderPose;
  H.exits.push({ x: 684, r: 22, s: 'Вернуться в Топь', to: 'bog', at: 3690, go: 652, face: -1, back: -1 }, { x: ROPES.holm.x, r: 24, s: 'Подняться на мост', to: 'road', at: ROPEX, walk: .5, face: 1, when: () => G.bossDead && !G.inBoss, step: () => ropeGo(1), then: () => later(.02, () => ropeGo(1)) });
}
