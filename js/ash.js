'use strict';
/* Воздух Хольма: дым столбами, пепел хлопьями, огонь на доме, следы в золе. Всё считается заново каждый кадр — заготовленных кадров здесь нет.
   Здесь же дома встают на свои места: передние стены, которые тают, когда входишь. */

/* ---------- дым ---------- */
/* Столб дыма: клубы поднимаются по одной дороге, растут и рвутся наверху в клочья. Сначала рисуются все тёмные стороны, потом все средние, потом свет —
   поэтому у столба один общий силуэт, а не гирлянда из шаров */
const SMOKEC = { fire: ['#1c1210', '#2f1d18', '#4a2b21', '#74432d'], grey: ['#241c1b', '#332825', '#4a3a33', '#6e5547'], haze: ['#3a2a26', '#46322b', '#563d32', '#6e4e3a'] };
const _clubs = new Map();
/* клуб — круг с парой щербин, чтобы край не был циркульным */
function club(r, c) { const k = c * 40 + r; let q = _clubs.get(k); if (!q) { const b = new Buf(r * 2 + 3, r * 2 + 3); for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const a = Math.atan2(y, x), e = r * (1 - .1 * (.5 + .5 * Math.sin(a * 5 + r)) - .05 * Math.sin(a * 3 + r * 2)); if (x * x + y * y * 1.12 <= e * e + .4) b.set(x + r + 1, y + r + 1, c); } _clubs.set(k, q = b.canvas()); } return q; }
class Plume {
  constructor(x, h, o = {}) { Object.assign(this, { x, h, H: 210, n: 34, r0: 4, r1: 16, lean: 62, v: .05, k: .88, c: SMOKEC.grey, sway: 6, p: 1, seed: Math.round(x * 7.3) % 89 }, o); this.c = this.c.map(hex); this.w = Math.ceil(Math.abs(this.lean) + this.r1 * 2 + this.sway * 2 + 22); this.ox = this.lean < 0 ? this.w - Math.ceil(this.r1 * .6) - 12 : Math.ceil(this.r1 * .6) + 12; this.ht = Math.ceil(this.H + this.r1 * 1.7 + 6); this.cv = null; this.at = -1; }
  paint(T, dir) {
    if (!this.cv) { this.cv = document.createElement('canvas'); this.cv.width = this.w; this.cv.height = this.ht; this.q = this.cv.getContext('2d'); } const { q, n, H, r0, r1, lean, v, seed, sway, ox, ht, c } = this, P0 = []; q.clearRect(0, 0, this.w, ht);
    for (let i = 0; i < n; i++) { const u = (T * v + (i + hash2(i, 1, seed) * .7) / n) % 1, r = lerp(r0, r1, Math.pow(u, .6)) * (.78 + .44 * hash2(i, 2, seed)) * smooth(u * 14) * (1 - smooth((u - .6) / .4) * .9); P0.push([ox + lean * Math.pow(u, 1.45) + Math.sin(u * 6.6 + i * 2.1 + T * .33) * (1 + u * sway) + Math.sin(u * 4.2 - T * .8) * u * sway * .7, ht - 5 - u * H, r]); }
    for (let p = 0; p < c.length; p++) { const s = [1, .84, .6, .32][p], d = [0, .14, .34, .56][p]; for (const [x, y, r] of P0) { const R = Math.round(r * s); if (R < 1 || p > 2 && r < 5) continue; const a = club(R, c[p]); q.drawImage(a, Math.round(x + dir * r * d) - R - 1, Math.round(y - r * d * .62) - R - 1); } }
  }
  put(sx, sy, w, T) { if (sx - this.ox > w || sx - this.ox + this.w < 0) return; const f = (T * 30 | 0) + (this.seed & 1) * .5; if (this.p === 1 || this.at !== f) { this.at = f; this.paint(T, sx > w * .5 ? -1 : 1); } g.globalAlpha = this.k; g.drawImage(this.cv, sx - this.ox, sy - this.ht + 5); g.globalAlpha = 1; }
}
/* дымы в далях идут со своим рядом домов, дымы улицы — от труб и пожарища */
const FARSMOKE = [[232, 116, 3, { H: 190, r1: 12, lean: 74, k: .5 }], [742, 96, 3, { H: 220, r1: 15, lean: 92, k: .46 }], [1290, 104, 3, { H: 200, r1: 13, lean: 80, k: .5 }], [1770, 92, 3, { H: 230, r1: 16, lean: 96, k: .46 }], [2320, 110, 3, { H: 190, r1: 12, lean: 76, k: .5 }], [300, 92, 1, { H: 170, r1: 9, lean: 70, k: .42 }], [560, 84, 1, { H: 150, r1: 8, lean: 60, k: .42 }]].map(([x, h, i, o]) => new Plume(x, h, { c: SMOKEC.haze, n: 34, v: .03, sway: 5, ...o, p: i }));
const STREETSMOKE = [new Plume(1338, 138, { H: 130, r0: 4, r1: 10, n: 30, lean: 44, k: .72 }), new Plume(1500, 74, { H: 130, r0: 4, r1: 11, n: 28, lean: 50, k: .66 }), new Plume(2306, 116, { H: 140, r0: 4, r1: 10, n: 32, lean: 48, k: .72 }), new Plume(2608, 122, { c: SMOKEC.fire, H: 260, r0: 9, r1: 27, n: 34, lean: 96, v: .062, k: .94 }), new Plume(2736, 100, { c: SMOKEC.fire, H: 230, r0: 7, r1: 22, n: 32, lean: 84, v: .066, k: .9, sway: 8 }), new Plume(3688, 186, { H: 160, r0: 5, r1: 14, n: 32, lean: 58, k: .78 })];
function holmFarSmoke(ex, eh, w, gy) { const L = LAND.lays; for (const s of FARSMOKE) { const [p, off] = L[s.p]; s.put(farX(s.x - ex * p), farY(gy - s.h + off + eh * p), w, G.t); } }

/* ---------- пепел в воздухе ---------- */
/* три плана: дальние точки, хлопья рядом с героем и размытые — у самых глаз. Хлопок качается и поворачивается то ребром, то плашмя */
const flakeArt = (i, k) => made('flake' + i + k, () => { const b = new Buf(11, 9), c = [hex('#d9c0a6'), hex('#f1dcc2'), hex('#b8967e')]; if (i < 3) { const w = [2, 3, 4][i], h = k ? 1 : [2, 2, 3][i]; b.rect(4, 3, k ? w + 1 : w, h, c[0]); b.set(4, 3, c[1]); if (h > 1) { b.set(4 + w - 1, 3 + h - 1, c[2]); if (i > 1) b.set(4, 3 + h - 1, 0); } } else { const r = 4, m = hex('#2c1c18'); for (let y = -r; y <= r; y++) for (let x = -r - 1; x <= r + 1; x++) { const d = Math.hypot(x / (r + 1), y / (k ? r * .5 : r)); if (d < 1) b.set(5 + x, 4 + y, (m & 0xffffff | (d < .5 ? 110 : d < .8 ? 62 : 24) << 24) >>> 0); } } return b.canvas(); });
/* plane: 0 — за домами, 1 — рядом с героем, 2 — у объектива */
function drawFlakes(w, h, ex, eh, plane) {
  if (inCellar() || G.calm && plane) return; const T = G.t, [n0, par, v0, v1] = [[34, .55, 9, 15], [22, 1, 15, 26], [7, 1.55, 34, 52]][plane], n = Math.round(n0 * w / 427), H = h + 30, W1 = w + 60, inn = homeAt(P.x), k = inn ? inn.k || 0 : 0; if (plane > 1 && k > .9) return;
  for (let i = 0; i < n; i++) { const a = hash2(i, plane, 2601), b = hash2(i, plane, 2602), c = hash2(i, plane, 2603), d = T * lerp(v0, v1, c), y = (a * 9973 + d + eh * par) % H, gust = Math.sin(T * .33 + b * 9) * 14, x = ((b * 8311 - ex * par + d * .34 + Math.sin(T * (.7 + c) + i) * (7 + c * 9) + gust) % W1 + W1) % W1 - 30, yy = (y + H) % H - 15; if (plane === 1 && inn && k > .3) { const wx = x + ex; if (wx > inn.x0 - 14 && wx < inn.x1 + 14) continue; } const t = Math.sin(T * (1.3 + c * 1.7) + i * 2.7) > .1 ? 1 : 0; g.globalAlpha = plane > 1 ? 1 - k : plane ? .82 : .5; const s = plane > 1 ? 3 : plane ? (c > .7 ? 2 : c > .34 ? 1 : 0) : 0; g.drawImage(flakeArt(s, t), farX(x), farY(yy)); } g.globalAlpha = 1;
}

/* ---------- следы ---------- */
const TREADS = [];
const ashy = x => x > 944 && x < 1286 || x > 1524 && x < 1972 || x > 2220 && x < 2256 || x > 2452 && x < 2506 || x > 2784 && x < 3436 || x > 4000;
const floorSound = x => surfaceAt(x) === 'grass' ? 'stepAsh' : surfaceAt(x) === 'bridge' ? 'stepWood' : 'stepStone';
SFX.stepAsh = (v, p, a) => { a.n({ type: 'lowpass', f: 520, f2: 240, d: .09, v: .2 * v, pan: p }); a.n({ f: 2600 + Math.random() * 900, d: .05, v: .035 * v, pan: p }); }; LOUD.stepAsh = 9;
SFX.stepWood = (v, p, a) => { a.o({ f: 150 + Math.random() * 40, f2: 84, d: .07, v: .2 * v, pan: p }); a.n({ type: 'lowpass', f: 900, d: .04, v: .1 * v, pan: p }); }; LOUD.stepWood = 6.5;
/* шаг: на улице из-под сапога поднимается зола и остаётся след */
function holmTread(x, y, ashBed = ashy) { const low = Math.abs(y - ground(x)) < 3; if (!low) return P.y < -40 ? 'stepWood' : 'stepStone'; if (ashBed(x)) { TREADS.push({ x: Math.round(x), f: P.face, t: 0, o: TREADS.length & 1 }); if (TREADS.length > 60) TREADS.shift(); const n = P.sprint ? 4 : 2; for (let i = 0; i < n; i++) part(x - P.face * rnd(0, 5), y - 1, -P.face * rnd(4, 26), rnd(-24, -8), rnd(.4, .9), pick(C.dust), { g: 26, drag: 2, floor: false }); return surfaceAt(x) === 'stone' ? 'stepStone' : 'stepAsh'; } return floorSound(x); }
function drawTreads(X, Y, w) { for (const q of TREADS) { const x = X(q.x); if (x < -8 || x > w + 8) continue; const y = Y(ground(q.x)) - 2 - q.o; g.globalAlpha = .8 * clamp((16 - q.t) / 6, 0, 1); g.fillStyle = '#4a3a36'; g.fillRect(x - 2, y, 5, 1); g.fillRect(x - 1 + q.f, y + 1, 3, 1); g.fillStyle = '#d3bca6'; g.fillRect(x - 2 - q.f, y + 1, 2, 1); } g.globalAlpha = 1; }

/* ---------- дома на своих местах ---------- */
const lifted = (a, h) => a.up || (a.up = { cv: a.cv, x: a.x, y: a.y - h, b: a.b });
HOMES.push(
  { id: 'loom', land: 'holm', x0: LOOMH.x0, x1: LOOMH.x1, under: x => loomRidge(x) + HBASE.loom - 16, face: () => lifted(loomFace(), HBASE.loom), near: () => lifted(loomNear(), HBASE.loom) },
  { id: 'tav', land: 'holm', x0: TAV.x0, x1: TAV.x1, under: x => tavRidge(x) - 16, face: tavFace, near: tavNear },
  { id: 'burn', land: 'holm', x0: BURN.x0, x1: BURN.x1, under: x => roofless() ? 90 : burnRidge(x) + HBASE.burn - 16, face: () => lifted(burnFace(roofless()), HBASE.burn), near: () => lifted(burnNear(), HBASE.burn) },
  { id: 'hall', land: 'holm', x0: MEDV.x0, x1: MEDV.x1, under: x => medvRidge(x) + HBASE.hall - 16, face: () => lifted(hallFace(), HBASE.hall), near: () => lifted(hallNear(), HBASE.hall) },
);
const houseOf = id => HOMES.find(q => q.id === id);

/* ---------- огонь на доме ---------- */
/* полыхает волнами: то один край крыши, то другой */
const blaze = (x, i) => clamp(.62 + .3 * Math.sin(G.t * .7 + x * .021) + .16 * Math.sin(G.t * 1.9 + i * 2.3), .25, 1);
function drawBlaze(X, Y, w, dt) {
  const q = houseOf('burn'), k = 1 - smooth(q.k || 0), x0 = X(BURN.x0); if (x0 > w + 120 || X(BURN.x1) < -120) return; const h0 = HBASE.burn;
  if (k > .02) { g.globalAlpha = k; (roofless() ? BARELIT : BURNAT).forEach(([x, h, s], i) => { const v = blaze(x, i), sy = Y(-h - h0) + 5, F0 = [fireSm, fireMid, fireBig][s]; F0.put(X(x), sy, x * .13, v); if (s === 2) fireSm.put(X(x + 13), sy + 3, x, v * .8); }); g.globalAlpha = 1; }
  for (const [x, h, r, a] of [[2574, 116, 120, .8], [2668, 96, 150, 1], [2746, 90, 130, .9]]) addLight(x, -h, r, '#ff7a2c', a * (.82 + .1 * Math.sin(G.t * 9 + x) + .08 * Math.sin(G.t * 23 + x)), .2); addLight(2645, -26, 170, '#ff8a3a', .7, .1);
  if (Math.random() < dt * 26) { const [x, h] = pick(roofless() ? BARELIT : BURNAT); part(x + rnd(-10, 10), -h - h0 - 10, rnd(-6, 34), rnd(-90, -34), rnd(1, 2.6), pick(C.ember), { g: -14, glow: true, floor: false, s: Math.random() < .2 ? 2 : 1 }); }
}
/* тёплые места: угли в сугробах, печь, горн, очаг, свечи в погребе */
const HOTAT = [[880 - 0, 0, 0, 0], [1330, 26, 62, .8], [1580, 8, 34, .5], [2244, 8, 30, .5], [2306, 42, 92, .95], [2500, 10, 46, .7], [2796, 9, 36, .55], [3624, 28, 90, .8], [3686, 28, 104, .9], [3748, 28, 90, .8]].slice(1);
function holmGlow(w) {
  const T = G.t, cx = G.cam.x; for (const [x, h, r, a] of HOTAT) if (Math.abs(x - cx) < w / 2 + r) addLight(x, -h, r, '#ff8a3c', a * (.86 + .1 * Math.sin(T * 6.3 + x) + .06 * Math.sin(T * 17 + x * 2)), .16);
  if (!inCellar(cx)) return; const lit = G.taken.waxout ? 0 : 1; if (lit) for (const [x, h, l] of CELWAX) addLight(x, -h - l - 3, 58, '#ffb868', .62 + .06 * Math.sin(T * 8 + x), .15); addLight(96, -120, 110, '#cfa184', .7, .1); addLight(96, -20, 70, '#c79a80', .8, .12);
}
const fireWax = new Fire(5, 9, 9);
function drawWax(X, Y, w) { if (!inCellar(G.cam.x)) return; for (const [x, h, l] of CELWAX) { const sx = X(x); if (sx > -10 && sx < w + 10) g.drawImage(fireWax.at(x * .7, .8), sx - (fireWax.w >> 1), Y(-h - l) - fireWax.h + 1); } }

/* ---------- что рисуется перед и за героем ---------- */
function holmBack(X, Y, w, dt, SX, SY) {
  for (const s of STREETSMOKE) if (s.x < 3600 || (houseOf('hall').k || 0) < .5) s.put(X(s.x), Y(-s.h), w, G.t); drawFlakes(w, V.h, V.ex, V.eh, 0); drawTreads(X, Y, w); holmGlow(w); drawWax(X, Y, w);
}
function holmMid(X, Y, w, dt, SX, SY) { const f = lifted(forgFace(), HBASE.forg); if (X(f.x) < w && X(f.x) + f.cv.width > 0) g.drawImage(f.cv, X(f.x), Y(f.y)); drawHomes(X, Y, w); drawBlaze(X, Y, w, dt); }
function holmFront(X, Y, w, dt, SX, SY) { drawGlints(X, Y, w, x => x > 700 && x < 940, { h: 0, L: 74, c: ['#e88a4c', '#ffd08a'], n: 5 }); if (G.fires[FIRES.findIndex(f => f.land === 'holm')]) glowPath(X, Y, 880, '#ffb45a', .8, { w: 8, n: 14, h: -4 }); drawFlakes(w, V.h, V.ex, V.eh, 1); }
function holmUpd(dt) { stepHomes(dt); if (inCellar() || P.x > TAV.x0 - 260 && P.x < BURN.x1 + 260) fireWax.step(dt); for (const q of TREADS) q.t += dt; while (TREADS.length && TREADS[0].t > 16) TREADS.shift(); }
