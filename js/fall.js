'use strict';
/* Земля «Ночь, когда пал Чертог»: что где стоит, дали, живой пожар, отражения в полу. Роспись — в fallhall.js, ход пролога — в fallrun.js. */
/* живое состояние ночи: door — насколько распахнуты золотые двери, vio — власть короля над огнём, roof — рухнувший свод */
const NIGHT = { door: 0, vio: 0, tree: 0, glow: 0, t: 0 };

/* ---------- пожар ---------- */
/* стена живых языков: одна на несколько мест, каждое берёт её со своим сдвигом */
class Blaze {
  constructor(w, h, seed, o = {}) { this.b = new Buf(w, h + 6); this.cv = document.createElement('canvas'); this.w = w; this.h = h; this.o = { step: 9, r: 9, seed, ...o }; this.n = 0; this.t = seed * 1.7; }
  step(dt) { this.t += dt; if (this.n++ % 2) return; const { w, h, o } = this, m = w / 2, pal = NIGHT.vio > .5 ? FALLVIO : FALL.fire; flameBed(this.b.clear(), 4, w - 4, () => h, x => (1 - .55 * Math.pow(Math.abs(x - m) / m, 2.2)) * (.74 + .26 * Math.sin(this.t * 1.3 + x * .05)), this.t, { pal, step: o.step, h: h * .92 * (1 - .62 * (NIGHT.dip || 0)), r: o.r, seed: o.seed, under: 6, sway: .055 }); this.b.canvas(this.cv); }
}
const FALLVIO = ['#2a1450', '#5a2f9a', '#8a55d8', '#b98cf2', '#dcc4ff', '#f8f0ff'].map(hex);
const BLAZE1 = new Blaze(118, 60, 5101), BLAZE2 = new Blaze(76, 48, 5102, { step: 8, r: 8 }), BLAZE3 = new Blaze(46, 34, 5103, { step: 7, r: 7 }), BLAZES = [BLAZE1, BLAZE2, BLAZE3];
/* куча горящей мебели у дальней стены: тёмные обломки, по краям жар */
const burnHeap = k => made0('burnheap' + k, () => { const w = [112, 74, 46][k], h = [30, 24, 16][k], b = new Buf(w + 30, h + 14); hallWreck(b, w / 2 + 15, h + 8, w, h, 5110 + k, { hot: .5 }); b.outline(rgb(6, 4, 3, 200)); return b.canvas(); });

/* где горит: x — в точках своего слоя (доля хода .55), k — которое пламя */
const AISLE = [[86, 1], [214, 0], [352, 2], [470, 0], [628, 1], [752, 0], [905, 1]], THFIRE = [[-318, 0], [-214, 2], [214, 2], [318, 0]];
/* отсвет большого огня за столбами */
function backGlow(x, y, r, a) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.drawImage(lightSprite(r, NIGHT.vio > .5 ? '#6a3fc0' : '#a8481a'), farX(x) - r, farY(y) - r); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
function fireAt(sx, sy, k, i, ex) {
  const f = BLAZES[k], T = G.t, h = burnHeap(k); if (sx < -90 || sx > V.w + 90) return; backGlow(sx, sy - 26, [104, 84, 64][k], .5 + .06 * Math.sin(T * 7 + i * 2)); g.save(); g.translate(farX(sx), farY(sy)); if (i & 1) g.scale(-1, 1); g.drawImage(f.cv, -(f.w >> 1), -f.h - [8, 6, 4][k]); g.drawImage(h, -(h.width >> 1), -h.height + 6); g.restore();
  addLight(sx + ex, -(V.gy + V.eh - sy) - 24, [150, 120, 90][k], NIGHT.vio > .5 ? '#a878ff' : '#ff9048', .74 + .06 * Math.sin(T * 8 + i), .14);
}
/* бой в глубине зала: тёмные фигуры на фоне огня */
const SHADES = [];
function nightFar(ex, eh, w, gy) {
  const H = W.hall, xg = X => Math.round(X - ex), a = xg(FPOS.gate - 26), z = xg(FPOS.door - 30); const lay = (c, p, ox) => g.drawImage(c, farX(ox), farY(gy - FHUP + eh * p)); const smoke = (y, v, al, p) => { g.globalAlpha = al; const o = ((G.t * v + ex * p) % 512 + 512) % 512; for (let x = -o; x < w; x += 512) g.drawImage(W.fog, farX(x), farY(y + eh * p)); g.globalAlpha = 1; };
  /* пиршественный зал */
  if (a < w && z > 0) { const at = p => (FPOS.gate - 60 - ex) * p; g.save(); g.beginPath(); g.rect(Math.max(0, a), 0, Math.min(w, z) - Math.max(0, a), V.h + 1); g.clip(); lay(H.wall, .42, at(.42)); smoke(gy - 96, 6, .5, .45); AISLE.forEach(([x, k], i) => fireAt(at(.55) + x, gy - 17 + eh * .55, k, i, ex)); drawShades(at(.62), gy - 13 + eh * .62, 0, ex); lay(H.cols, .72, at(.72)); smoke(gy - 74, -9, .42, .75); if (gy > 260) { smoke(gy - 300, 5, .7, .5); smoke(gy - 350, -4, .95, .5); smoke(gy - 400, 7, 1, .5); } g.restore(); }
  /* тронный зал */
  if (z < w) { const mid = p => (FPOS.seat - ex - w / 2) * p + w / 2; g.save(); g.beginPath(); g.rect(Math.max(0, z), 0, w, V.h + 1); g.clip(); lay(H.twall, .42, mid(.42) - H.twall.width / 2); if (NIGHT.tree > .01) { const q = NIGHT.tree * (.8 + .2 * Math.sin(G.t * 3)); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, q); lay(H.lit, .42, mid(.42) - H.twall.width / 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } smoke(gy - 96, 6, .45, .45); THFIRE.forEach(([x, k], i) => fireAt(mid(.55) + x, gy - 17 + eh * .55, k, i + 1, ex)); lay(H.tcols, .72, mid(.72) - H.tcols.width / 2); smoke(gy - 74, -9, .38, .75); if (gy > 260) { smoke(gy - 350, -4, .8, .5); smoke(gy - 400, 7, 1, .5); } g.restore(); }
}

/* ---------- у самого объектива ---------- */
/* тёмные обломки пира: опрокинутые скамьи, щиты, копья в полу, люстра */
function darkFeast(W) {
  const w = 720, h = 170, c = ramp('#1d1410 #150e0b #0e0907 #080504'), b = new Buf(w, h), R = rng(5201), put = (x, y, q) => b.set((Math.round(x) % w + w) % w, y, q); const line = (x0, y0, x1, y1, t, q) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4); for (let i = 0; i <= n; i++) { const X = lerp(x0, x1, i / n), Y = lerp(y0, y1, i / n); for (let e = -t / 2; e < t / 2; e++) for (let f = -t / 2; f < t / 2; f++) put(X + e, Y + f, q); } };
  for (let l = 0; l < 3; l++) { const y0 = 44 + l * 30, base = x => y0 + Math.sin(x / w * TAU * (2 + l) + l * 2) * 6; for (let i = 0; i < 8; i++) { const x = R() * w, y = base((x + w) % w) + 6, k = R(); if (k < .3) { const L = R.range(50, 90), a = R.range(-.35, .35); line(x, y - 14, x + L, y - 14 - a * L, 7, c[l]); line(x + 10, y - 14, x + 4, y + 8, 5, c[l]); line(x + L - 12, y - 14 - a * L, x + L - 4, y + 6, 5, c[l]); } else if (k < .62) { const r = R.range(13, 21); for (let q = 0; q < 700; q++) { const A = R() * TAU, d = Math.sqrt(R()) * r; put(x + Math.cos(A) * d, y - r * .5 + Math.sin(A) * d * .9, c[l]); } line(x - r, y - r * .5, x + r, y - r * .5, 2, c[Math.min(3, l + 1)]); } else if (k < .86) { const s = R() < .5 ? -1 : 1, H = R.range(40, 66); line(x, y, x + s * H * .3, y - H, 4, c[l]); line(x + s * H * .3 - 3, y - H, x + s * H * .3 + 2, y - H - 11, 5, c[l]); } else { for (let q = 0; q < 160; q++) { const A = q / 160 * TAU; for (let e = 0; e < 5; e++) put(x + Math.cos(A) * (34 - e), y - 12 + Math.sin(A) * (15 - e * .5), c[l]); } line(x - 32, y - 12, x + 32, y - 14, 4, c[l]); line(x, y - 25, x + 2, y + 2, 4, c[l]); } }
    for (let x = 0; x < w; x++) { const t = base(x) | 0; b.rect(x, t, 1, h - t, c[l]); if (vnoise(x / 11, l, 5202) > .6) b.set(x, t, mix(c[Math.max(0, l - 1)], FALL.ember, .16)); } }
  return soften(b.canvas(), 1.4);
}
/* великий столп прямо перед объективом: проплывает тёмной полосой */
function foreFeast() { if (foreArt.fpost) return; const r = ramp('#040302 #070504 #0b0706 #110a08 #1a100c #26170f'); foreArt.fpost = [0, 1].map(k => { const b = new Buf(74, 560), w = 52; for (let y = 0; y < 560; y++) for (let i = 0; i < w; i++) { const v = i / w; b.set(11 + i, y, tn(r, Math.sin(Math.pow(v, 1.2) * Math.PI) * 3.6 + (i > w - 3 ? 1.6 : 0))); } for (const y of [90, 230, 372]) { b.rect(7, y, w + 8, 18, r[2]); b.rect(7, y, w + 8, 2, hex('#2e1d0e')); b.rect(7, y + 16, w + 8, 2, hex('#1e1209')); } for (let j = 0; j < 900; j++) { const y = j * .62, a = y / 64 * TAU + k; if (Math.cos(a) < -.1) continue; const x = 37 + Math.sin(a) * w / 2; b.rect(x - 4, y, 8, 5, hex(j % 3 ? '#2a1a0d' : '#1a0f08')); } return soften(b.canvas(), 2.4); }); }

/* ---------- отражение в натёртом полу ---------- */
/* обстановка перевёрнута один раз, заранее; живые фигуры ложатся в отражение каждый кадр. Читать готовый кадр для этого не нужно: это дорого */
const MIRH = 13;
function bakeMirror(W) { const c = document.createElement('canvas'); c.width = W.back.width; c.height = MIRH; const m = c.getContext('2d'); m.fillStyle = '#2a170d'; m.fillRect(0, 0, c.width, MIRH); m.translate(0, MIRH); m.scale(1, -1); m.drawImage(W.back, 0, WORLD_UP - MIRH, c.width, MIRH, 0, 0, c.width, MIRH); return c; }
function floorMirror(X, Y, w, SX, SY, vis) {
  const y = Y(0), l = X(FPOS.gate + 34), r = X(FALLW), b0 = X(FPOS.burn[0]) - 1, b1 = X(FPOS.burn[1]) + 1; if (l >= w || y > V.h) return; g.save(); g.beginPath(); for (const [p, z] of [[l, b0], [b1, r]]) { const a = Math.max(-2, p), e = Math.min(w + 2, z); if (e > a) g.rect(a, y + 1, e - a, MIRH); } g.clip(); g.globalAlpha = .2; const x0 = X(0), a = Math.max(0, -x0), n = Math.min(W.mirror.width - a, w + 2); if (n > 0) g.drawImage(W.mirror, a, 0, n, MIRH, x0 + a, y + 1, n, MIRH);
  for (const f of [...vis, P]) { if (!f.cv || f.apart || f.y < -MIRH - 30 || f.fade !== undefined && f.fade < .5) continue; const F = f.face < 0 ? -1 : 1, e = SY(f.y); if (f.x < FPOS.gate) continue; g.save(); g.translate(SX(f.x - f.rx * F), e * 2 + 1 - SY(f.y + (f.lag || 0) - f.ry)); g.scale(F, -1); g.drawImage(f.cv, 0, 0); g.restore(); } g.restore();
}

/* ---------- передний и средний план ---------- */
function fallBackDraw(X, Y, w, dt, SX, SY) {
  const T = G.t, at = (c, x, dx, dy) => g.drawImage(c, X(x) - dx, Y(0) - dy);
  /* огонь в чашах и в длинном очаге */ for (const [x, h] of [[53, 45], [FPOS.seat - 196, 44], [FPOS.seat + 196, 44]]) { const s = X(x); if (s < -60 || s > w + 60) continue; const v = NIGHT.vio > .5 && x > 1700; (v ? fireVio : fireBig).put(s, Y(-h) + 3, x * .01, 1); addLight(x, -h - 14, 118, v ? '#a878ff' : '#ff9d4c', .95 + Math.sin(T * 9 + x) * .06, .3); if (Math.random() < dt * 5) part(x + rnd(-6, 6), -h - 20, rnd(-8, 8), rnd(-60, -26), rnd(.7, 1.8), v ? FALLVIO[3] : pick(C.ember), { g: -10, glow: true, floor: false }); }
  { const [a, z] = FPOS.hearth, s = X((a + z) / 2); if (s > -150 && s < w + 150) { for (const [x, k] of [[a + 26, 1], [a + 82, 0], [z - 24, 1]]) { const f = BLAZES[k]; g.drawImage(f.cv, X(x) - (f.w >> 1), Y(-6) - f.h + (k ? 8 : 0)); } g.drawImage(hearthRim(), X(a) - 18, Y(1) - 18); for (const x of [a + 30, z - 30]) addLight(x, -26, 126, '#ff9d4c', .8 + Math.sin(T * 8 + x) * .06, .2); } }
  if (X(FPOS.gate) > -90 && X(FPOS.gate) < w + 90) at(W.gate.far, FPOS.gate, FGW.ox, FGW.oy); if (X(FPOS.door) > -90 && X(FPOS.door) < w + 90) { at(W.door.far, FPOS.door, FGW.ox, FGW.oy); drawLeaf(0, NIGHT.door, X(FPOS.door), Y(0)); if (NIGHT.door < .3) drawLeaf(1, NIGHT.door, X(FPOS.door), Y(0)); }
  /* престол: свечи и столб дымного света из круглого окна */ { const s = X(FPOS.seat); if (s > -260 && s < w + 260) { for (const [d, h, l] of SEATWAX) fireWax.put(s + d + 1, Y(-h - l) + 1, d * .13, 1); const v = NIGHT.vio > .5; for (const d of [-72, 72]) addLight(FPOS.seat + d, -26, 70, '#ffb060', .85 + Math.sin(T * 7 + d) * .05, .2); addLight(FPOS.seat, -104, 128, v ? '#a07ae8' : '#c89a68', .62, .1); addLight(FPOS.seat, -34, 96, v ? '#a07ae8' : '#b88a5c', .5, .06); } }
  /* внизу, в прогоревшем подклете */ { const m = (FPOS.burn[0] + FPOS.burn[1]) / 2, s = X(m); if (s > -120 && s < w + 120) { g.save(); g.beginPath(); g.rect(X(FPOS.burn[0]) + 1, 0, FPOS.burn[1] - FPOS.burn[0] - 2, V.h + 1); g.clip(); for (const [d, k, y] of [[-26, 1, 70], [20, 0, 72], [-4, 2, 66]]) { const f = BLAZES[k]; g.drawImage(f.cv, s + d - (f.w >> 1), Y(y) - f.h); } g.restore(); addLight(m, 26, 150, '#ff8a3a', 1 + Math.sin(T * 9) * .07, .34); addLight(m, -20, 110, '#ff8a3a', .6, .12); if (Math.random() < dt * 16) part(m + rnd(-34, 34), rnd(0, 30), rnd(-8, 8), rnd(-110, -46), rnd(.8, 1.7), pick(C.ember), { g: -14, glow: true, floor: false }); } }
}
function fallFrontDraw(X, Y, w, dt, SX, SY, show, vis) {
  floorMirror(X, Y, w, SX, SY, vis || []); const at = (c, x) => g.drawImage(c, X(x) - FGW.ox, Y(0) - FGW.oy); if (X(FPOS.gate) > -90 && X(FPOS.gate) < w + 90) at(W.gate.near, FPOS.gate); if (X(FPOS.door) > -90 && X(FPOS.door) < w + 90) at(W.door.near, FPOS.door);
}

/* ---------- вся земля ---------- */
const fireVio = new Fire(28, 40, 61, FALLVIO);
async function bakeNight(step) {
  const W = {}, U = WORLD_UP, Y = x => U - Math.round(heightAt(x)), FY = x => FRONT_UP - Math.round(heightAt(x)), none = () => { const c = new Buf(4, 4).canvas(); c.base = 0; return c; };
  W.sky = W.skyDusk = soften(fallSky(5001).canvas(), 2); await step(.1); W.far = soften(fallCity(900, 360, 300, 5002, { lo: 34, amp: 26, step: [16, 34], s: 26, hot: .5, r: ramp('#241514 #1b1010 #3a211b #6b3820') }).canvas(), 1.6); W.far.base = 300; W.near = soften(fallCity(1240, 360, 300, 5003, { lo: 6, amp: 18, step: [40, 86], s: 52, hot: .4, r: ramp('#120b0b #0e0808 #2a1712 #7a3f20') }).canvas(), 1.3); W.near.base = 300; W.hill = none(); W.mid = none(); await step(.2);
  const H = W.hall = {}, L = {}; H.wall = soften(fallWall(1020, 4101, { fires: AISLE.map(([x, k]) => [x * .9 + 10, [1, .8, .55][k]]), holes: [[236, 176, 62, 34, 7], [640, 120, 52, 30, 11], [880, 214, 36, 20, 13]] }), 1.25); await step(.36); H.cols = fallCols(1280, 156, 60, 4111, {}); await step(.48); H.twall = soften(throneWall(860, L), 1.2); H.lit = L.cv; await step(.62); H.tcols = throneCols(880); await step(.7);
  W.gate = hallDoorway(4201, { crest: 5, lit: 1 }); W.door = hallDoorway(4202, { crest: 2, lit: 1 }); const B = new Buf(LEVEL_W, U + 100); fallBack(B, Y); calm(B); B.outline(rgb(6, 4, 3, 180)); W.back = B.canvas(); W.mirror = bakeMirror(W); await step(.84);
  const f = new Buf(LEVEL_W, FRONT_H); fallFront(f, FY); W.front = calm(f).canvas(); W.tufts = none(); W.fog = smogArt(); await step(.94); W.dark = W.dark2 = darkFeast(); foreFeast(); goldLeaf(0); goldLeaf(1); return W;
}

addLand({
  id: 'fall', name: 'Чертог', title: 'НОЧЬ, КОГДА', short: ['НОЧЬ, КОГДА', 'ПАЛ ЧЕРТОГ'], sub: 'пал Чертог', music: 'fall', indoor: true, hush: () => 0, dusk: () => 0, dark: () => 1, marks: [], tip: NONE, lays: [[.1, 0], [.26, 0], [0, 0], [0, 0]],
  exits: [], spawn: () => nightFoes(), saves: (...a) => runeOfLife(...a), smite: (...a) => nightSmite(...a), ride: dt => KF.over ? takenRide(dt) : nightRide(dt), ridePose: () => KF.over ? takenPose() : nightRidePose(), last: () => lastRune(), hold: x => NIGHT.door < .92 && !KF.on ? Math.min(x, FPOS.door - 24) : x, blaze: [[53, 220], [300, 240], [600, 260], [822, 320], [1100, 260], [1284, 320], [1500, 260], [1894, 220], [2286, 220]], fires: [], nums: { LEVEL_W: FALLW, FOGX: 9e4, surfaceAt: x => x < FPOS.gate ? 'stone' : 'wood' }, things: { ARENA: { x0: 1790, x1: 2396 } },
  tables: () => ({
    HPTS: [[0, 0], [FALLW, 0]], PITS: [{ id: 'burn', x0: FPOS.burn[0], x1: FPOS.burn[1], deep: 64 }],
    AIR: [{ x: 0, mul: '#8c7a74', low: '#7d5d4c', sun: '#22130c', rain: 0, dark: .85 }, { x: 180, mul: '#87756c', low: '#745848', sun: '#1c100a', rain: 0, dark: .9 }, { x: 330, mul: '#6f6156', low: '#5d4a40', sun: '#0f0805', rain: 0, dark: 1 }, { x: 1500, mul: '#6d5f57', low: '#594742', sun: '#0e0806', rain: 0, dark: 1 }, { x: 1800, mul: '#7a6a68', low: '#5f4c4e', sun: '#0c0708', rain: 0, dark: 1 }, { x: FALLW, mul: '#7a6a68', low: '#5f4c4e', sun: '#0c0708', rain: 0, dark: 1 }],
    FORE: [[176, 'fpost', 0], [1728, 'fpost', 1]], NPCS: [KARI], PLACES: [['barrel', 268], ['crate', 292], ['keg', 936], ['crate', 1010], ['jar', 1150], ['barrel', 1382], ['jar', 1540], ['amphora', 1556], ['crate', 1586]],
  }),
  far: (...a) => nightFar(...a), back: (X, Y, w, ...a) => { fallBackDraw(X, Y, w, ...a); drawLustres(X, Y, w); if (KF.k) { kfxFloor(X, Y); kfxLights(); } }, mid: (X, Y) => drawBeams(X, Y), front: (...a) => fallFrontDraw(...a), glow: (SX, SY, w) => { g.globalCompositeOperation = 'source-over'; drawDoorGlow(SX, SY); if (KF.k) { KF.k.halo(SX, SY); drawKFX(SX, SY, w); } drawDawns(SX, SY); drawLost(SX, SY); g.globalAlpha = 1; g.globalCompositeOperation = 'lighter'; /* дальше светятся глаза */ }, over: (w, h) => drawKingOver(w, h), upd: dt => { updRun(dt); stepKF(dt); for (const f of BLAZES) f.step(dt); fireVio.step(dt); fireWax.step(dt); }, build: bakeNight,
});
