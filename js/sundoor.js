'use strict';
/* Конец боя. Муха летит на свет из щели каменной двери, молот — в муху, и в кузню впервые за триста лет входит день.
   Цверг на солнце каменеет, поэтому последнее его слово так и осталось недосказанным. */

/* громкость звуков рудника вровень со старыми: голоса цвергов, хозяин кузни, окаменение, самоцветы */
Object.assign(LOUD, { clang: 1.7, tapStone: 2.4, gruff: 2, gruffD: 2.4, petri: 1.8, whirlS: 2.4, coalHop: 2.2, coalPop: 2, cgWake: 2, cgFall: 2, snore: 1.3, gemhit: 2.4, gemtap: 2.2, gemsnap: 2.2, brokk: 2, brokkH: 2.2, ting: 2, bong: 1.4, buzz: 1.4, slap: 2.2, grateLow: 1.7, grateUp: 1.7, plop: 1.3, sizzle: 1.8, doorOut: 1.3, dayIn: 1.4, stoneSay: 2.2, shrink: 1.6 }); for (let i = 0; i < 8; i++) LOUD['gem' + i] = 1.6;
Object.assign(SFX, {
  /* дверь вылетает: удар, треск плиты и низкий гул по всей горе */
  doorOut: (v, p, a) => { a.o({ f: 84, f2: 24, d: 1.5, v: .95 * v, pan: p, echo: .4 }); a.o({ w: 'triangle', f: 210, f2: 60, d: .3, v: .6 * v, pan: p }); a.n({ type: 'lowpass', f: 2600, f2: 120, d: 1.1, v: .95 * v, pan: p, echo: .4 }); for (let i = 0; i < 9; i++) a.n({ f: 700 + Math.random() * 1700, d: .05, v: .5 * v * (1 - i * .08), dl: .05 + i * .07 + Math.random() * .05, q: .8, pan: p }); },
  /* вода и ветер разом врываются в тишину */
  dayIn: (v, p, a) => { a.n({ type: 'lowpass', f: 300, f2: 2100, d: 2.6, a: .5, v: .42 * v, pan: p, echo: .3 }); a.n({ f: 900, f2: 1700, d: 2.2, a: .4, v: .16 * v, q: .5, pan: p }); for (const [f, k] of [[392, 1], [587, .7], [784, .55], [1175, .3]]) a.o({ w: 'triangle', f, f2: f * 1.003, d: 2.8, a: .7, v: .07 * v * k, pan: p, echo: .5 }); },
  /* из камня: глухо и сипло */
  stoneSay: (v, p, a) => { a.n({ type: 'lowpass', f: 300, f2: 150, d: .5, a: .09, v: .5 * v, pan: p, echo: .4 }); a.o({ w: 'sawtooth', f: 72, f2: 58, d: .55, a: .08, v: .14 * v, lp: 260, trem: 17, pan: p, echo: .4 }); },
  shrink: (v, p, a) => { for (let i = 0; i < 7; i++) a.o({ w: 'triangle', f: 220 * Math.pow(1.19, i), f2: 236 * Math.pow(1.19, i), d: .2, v: .13 * v, dl: i * .055, pan: p, echo: .3 }); a.n({ type: 'highpass', f: 1800, f2: 6200, d: .5, a: .1, v: .13 * v, pan: p }); },
});
Object.assign(VARY, { doorOut: .02, dayIn: .02, stoneSay: .12, shrink: .02 });

/* ---------- дверь ---------- */
const SDW = 40, SDH = 72, SDY = M3 + 8, SDX = EXITX - SDW / 2;
/* k — сколько дня вошло, open — дверь выбита, t — давно ли */
const DAWN = { k: 0, open: 0, t: 0, drip: 0 };
const inDoor = (px, py) => { const X = Math.abs(px + .5 - SDW / 2), Y = SDH - py - .5, c = SDW * .26; return Math.max(X - SDW / 2, Y - SDH, (X - SDW / 2 + c) * .707 + (Y - SDH + c) * .707) < 0; };
const doorCut = b => b.map((c, x, y) => inDoor(x, y) ? c : 0);
/* две створки, медные пояса, засов; молот мастера разрезан щелью, а из щели уже светит */
const sdoorArt = () => forged('sundoor', () => {
  const W = SDW, H = SDH, b = new Buf(W, H), r = HUE.carve, c = MINE.copper, m = HUE.iron; b.rect(0, 0, 20, H, wash(r, 2, 8, 15, 1501)); b.rect(20, 0, 20, H, wash(r, 3, 8, 15, 1502));
  for (const x of [0, 20]) { b.rect(x, 0, 1, H, r[0]); b.rect(x + 1, 0, 1, H, r[1]); b.rect(x + 18, 0, 1, H, r[x ? 6 : 5]); b.rect(x + 3, 30, 14, 1, r[5]); b.rect(x + 3, 31, 14, 1, r[0]); }
  for (const y of [14, 62]) { b.rect(0, y, W, 6, (x, py) => c[clamp((x < 12 ? 1 : x > 29 ? 3 : 2) + (py === y ? 2 : py === y + 5 ? -1 : 0), 0, 5)]); b.rect(0, y + 6, W, 1, r[0]); for (const x of [4, 11, 27, 34]) { b.rect(x, y + 2, 2, 2, c[5]); b.set(x + 1, y + 3, c[1]); } }
  hammerSign(b, 19, 34, 3, [c[0], r[0], c[1], c[3], c[4]]);
  /* засов в скобах */
  b.rect(3, 48, 34, 6, (x, y) => m[y === 48 ? 5 : y === 53 ? 1 : x % 13 === 0 ? 2 : 3]); for (const x of [6, 31]) { b.rect(x, 45, 4, 12, m[2]); b.rect(x, 45, 1, 12, m[4]); b.rect(x, 45, 4, 1, m[5]); }
  for (let y = 0; y < H; y++) if (y < 47 || y > 54) { b.set(19, y, r[0]); b.set(20, y, hash2(1, y >> 2, 77) > .38 ? hex('#e4ecc6') : r[1]); } doorCut(b); return b;
});
/* за дверью — изнанка водопада: солнце стоит прямо за водой, лес сквозь неё только угадывается, внизу мокрые камни */
const dayArt = () => forged('sunday', () => {
  const W = SDW, H = SDH, b = new Buf(W, H), G0 = ramp('#f6efc2 #efe7b0 #e2e0a2 #cbd394 #adc188 #89a97b #678c70 #4c7363'); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.hypot((x - 23) / 24, (y - 24) / 58), n = vnoise(x / 3.4, y / 30, 1511) * .8 + vnoise(x / 6, y / 11, 1512) * .5 - .6, t = d * 4.2 + n * 1.2; b.set(x, y, G0[clamp(t | 0, 0, 7)]); }
  /* стволы и ветви против солнца */
  for (const [x, w, y0, y1, k] of [[8, 3, 4, 64, .5], [31, 2, 12, 60, .42], [35, 4, 0, 64, .55], [15, 1, 34, 60, .34]]) for (let y = y0; y < y1; y++) for (let i = 0; i < w; i++) { const X = x + i + Math.round(Math.sin(y / 17 + x) * .8), c = b.get(X, y); if (c && hash2(X, y >> 2, 1513) > .16) b.set(X, y, mix(c, hex('#5f8a5e'), k)); }
  for (let y = 46; y < H; y++) for (let x = 0; x < W; x++) if (y > 52 + vnoise(x / 5, 3, 1517) * 9) { const c = b.get(x, y); if (c) b.set(x, y, mix(c, hex(y > 62 ? '#4f7d5c' : '#7ba46a'), .55)); }
  /* камни у порога и блеск на них */
  for (const [x, w, h, s] of [[3, 15, 13, 5], [37, 17, 17, 8], [21, 15, 6, 9]]) boulderOf(b, x, H + 1, w, h, 1514 + s, { r: ramp('#1d2824 #2f3f37 #455a4c #647d64 #8ba283 #bccb9f #f2f3cc'), moss: .3 });
  /* толща стены: левый откос на солнце */
  { const r = HUE.carve; for (let y = 0; y < H; y++) { const e = y < 14 ? 14 - y : 0; for (let x = 0; x < 5 + e * .3; x++) if (inDoor(x, y)) b.set(x, y, x < 1 ? r[2] : pal(r, 5 + (vnoise(x, y / 7, 1515) > .6 ? 1 : 0) + (x > 3 ? 1 : 0))); } }
  doorCut(b); return b;
});
/* вода против солнца: длинные прозрачные струи, полоса бесшовна по высоте */
const sunTile = () => forged('suntile', () => {
  const W = 40, H = 96, b = new Buf(W, H), C0 = [[255, 255, 246], [246, 250, 226], [214, 232, 204], [255, 252, 224]], R = rng(1561), A = new Float32Array(W * H), I = new Uint8Array(W * H); for (let i = 0; i < 74; i++) { const x = R.int(0, W - 1), y = R.int(0, H - 1), L = R.int(9, 38), w = R() < .28 ? 2 : 1, k = R.int(0, 3), v = R.range(.3, .95); for (let j = 0; j < L; j++) for (let q = 0; q < w; q++) { const o = ((y + j) % H) * W + (x + q) % W, a = Math.pow(Math.sin((j + .5) / L * Math.PI), .7) * v; if (a > A[o]) { A[o] = a; I[o] = k; } } }
  for (let o = 0; o < W * H; o++) if (A[o] > .08) { const c = C0[I[o]]; b.d[o] = rgb(c[0], c[1], c[2], Math.round(A[o] * 5) / 5 * 235); } return b.canvas();
});
function sunFall(x, y, h, v, a, sx = 0) { const c = sunTile(), o = Math.round(G.t * v) % 96; g.globalAlpha = a; for (let q = o - 96; q < h; q += 96) { const t = Math.max(0, -q), n = Math.min(96, h - q) - t; if (n > 0) { g.drawImage(c, sx, t, 40 - sx, n, x, y + q + t, 40 - sx, n); if (sx) g.drawImage(c, 0, t, sx, n, x + 40 - sx, y + q + t, sx, n); } } g.globalAlpha = 1; }
/* что осталось на петлях */
const hingeArt = () => forged('sunhinge', () => {
  const W = SDW, H = SDH, b = new Buf(W, H), s = sdoorArt(), r = HUE.carve; for (let y = 0; y < H; y++) { const a = 3.4 + vnoise(y / 5, 1, 1521) * 6 + (y > 58 ? (y - 58) * .5 : 0) + (y < 12 ? (12 - y) * .5 : 0) + (Math.abs(y - 17) < 4 ? 3 : 0), z = 2.4 + vnoise(y / 6, 2, 1522) * 5 + (Math.abs(y - 65) < 4 ? 3.4 : 0) + (y < 9 ? (9 - y) * .4 : 0); for (let x = 0; x < W; x++) { const on = x < a || x > W - 1 - z; if (!on) continue; const c = s.get(x, y); if (!c) continue; const edge = x >= a - 1.2 || x <= W + .2 - z; b.set(x, y, edge ? r[x < 20 ? 7 : 1] : x < 20 ? mix(c, r[1], .35) : mix(c, r[0], .4)); } }
  doorCut(b); return b;
});
/* обломки по сторонам порога: крупное у косяков, посередине проход */
const sdRubble = () => forged('sunrubble', () => {
  const b = new Buf(120, 34), r = HUE.carve, L = 32; for (const [x, w, h, s, sh] of [[88, 22, 14, 3, 1], [104, 20, 19, 5, 0], [34, 17, 12, 7, 0], [50, 15, 9, 8, 1], [22, 11, 6, 9, 0], [70, 9, 5, 10, 0], [112, 12, 8, 11, 0], [62, 6, 3, 12, 0]]) boulderOf(b, x, L, w, h, 1530 + s, { r, moss: 0, flat: sh, lift: .6 });
  /* погнутый медный пояс и половинка засова */
  b.path([78, L - 3, 86, L - 13, 97, L - 15, 101, L - 10], MINE.copper[1], 4); b.path([78, L - 4, 86, L - 14, 97, L - 16, 101, L - 11], MINE.copper[4], 2); b.poly([26, L - 6, 47, L - 13, 48, L - 9, 28, L - 2], HUE.iron[2]); b.path([26, L - 6, 47, L - 13], HUE.iron[5]); b.outline(EDGE); return b;
});
/* плиты, вздыбленные молотом: кладутся поверх его головы */
const sdCrack = () => forged('suncrack', () => {
  const b = new Buf(92, 26), r = HUE.carve, L = 22; for (const p of [[8, L, 14, L - 7, 27, L - 9, 30, L], [28, L, 25, L - 12, 38, L - 9, 42, L], [40, L, 44, L - 6, 54, L - 8, 57, L], [54, L, 60, L - 12, 71, L - 9, 69, L], [68, L, 74, L - 6, 84, L - 4, 86, L]]) { const x0 = p[0], k = x0 > 40 ? 4 : 3; b.poly(p, (x, y) => r[clamp(k + (vnoise(x / 6, y / 4, x0) > .6 ? 1 : 0), 0, 7)]); b.path([p[2], p[3], p[4], p[5]], r[7]); b.path([p[4], p[5], p[6], p[7]], r[k + 2]); b.path([p[0], p[1], p[2], p[3]], r[1]); }
  b.rect(2, L, 88, 2, r[1]); for (const q of [[2, L + 1, 12, L + 3], [88, L + 1, 78, L + 3], [46, L + 1, 44, L + 3]]) b.path(q, r[0]); b.outline(EDGE); return b;
});
/* столб света из проёма: веером внутрь, полосами, к полу плотнее */
const DCW = 262, DCH = 156, coneArt = () => forged('suncone', () => {
  const b = new Buf(DCW, DCH); for (let y = 0; y < DCH; y++) for (let x = 0; x < DCW; x++) { const dx = DCW - x, h = DCH - y, top = 82 + dx * .24, q = clamp((top - h) / 16, 0, 1) * Math.pow(1 - dx / DCW, .8); if (q <= 0) continue; const s = (h - 40) / (dx + 46), st = .66 + .34 * Math.sin(s * 21 + 1) * Math.sin(s * 8.3 + 2), v = Math.round(q * q * (3 - 2 * q) * st * 9) / 9; if (v > 0) b.d[y * DCW + x] = rgb(250, 243, 204, v * 112); } return b;
});

/* ---------- большой молот ---------- */
/* s: none — у хозяина, fly — летит в дверь, fall — отскочил, stand — стоит в проломленном полу, take — берут, gone — взяли. Точка (x, h) — над шейкой болванки */
const BIGM = { s: 'none', x: 0, h: 0, a: 0, t: 0, heat: 0, k: 1 }, BMU = 55, BMX = 3622, BMH = M3 + 20, BMA = 81;
const HOTQ = [0, .2, .5, .75, 1], bigMaul = (deg, q) => forged('bigmaul' + deg + '.' + q, () => { const b = new Buf(200, 200), a = deg * RAD; volBegin(b); bkMaul({ p: { heat: HOTQ[q] }, L: {} }, [100 - Math.cos(a) * BMU, 100 - Math.sin(a) * BMU], a, 1, 0); volLight({ gap: 5 }); volPut(b); return b.outline(EDGE); });
const heatStep = h => h < .08 ? 0 : h < .34 ? 1 : h < .62 ? 2 : h < .88 ? 3 : 4;
function throwMaul(f) { const p = f.hand && [f.wx(f.hand[0]), -f.wy(f.hand[1])] || [f.x + 60, M3 + 76]; Object.assign(BIGM, { s: 'fly', t: 0, x0: p[0] + 40, h0: p[1] + 4, x: p[0] + 40, h: p[1] + 4, a: -.35, heat: f.phase === 2 ? 1 : 0, k: 1 }); snd('swing2', f.x, 1.7); }
function updBigMaul(dt) {
  const q = BIGM; if (q.s === 'none' || q.s === 'gone') return; q.t += dt;
  if (q.s === 'fly') { const u = Math.min(1, q.t / .3); q.x = lerp(q.x0, SDX + 8, u); q.h = lerp(q.h0, M3 + 44, u) + Math.sin(u * Math.PI) * 9; q.a = -.35 + u * TAU * 1.12; if (Math.random() < .8) part(q.x + rnd(-14, 14), -q.h + rnd(-14, 14), rnd(-30, 10), rnd(-30, 10), rnd(.2, .5), pick(q.heat > .5 ? C.ember : C.spark), { glow: true, g: 60 }); if (u >= 1) { q.s = 'fall'; q.t = 0; q.a0 = q.a; doorBurst(); } }
  else if (q.s === 'fall') { const u = Math.min(1, q.t / .62), a1 = BMA * RAD + TAU; q.x = lerp(SDX + 8, BMX, u); q.h = lerp(M3 + 44, BMH, u) + Math.sin(u * Math.PI) * 46; q.a = lerp(q.a0, a1, u); if (u >= 1) { q.s = 'stand'; q.t = 0; q.a = BMA * RAD; snd('slam', q.x, 1.2); snd('stompB', q.x, 1.3); snd('bong', q.x, .5); shake(8); kick(0, 6); FX.dust(q.x, 22, 34, 120); FX.stone(q.x, -M3, 18, 150); FX.sparks(q.x, -M3 - 4, -1, 16); } }
  else if (q.s === 'stand') { if (q.heat > 0) { q.heat = Math.max(0, q.heat - dt * .085); if (Math.random() < dt * 9 * q.heat) FX.embers(q.x + rnd(-24, 24), -M3 - rnd(8, 36), 1, 26); if (Math.random() < dt * 3) part(q.x + rnd(-24, 24), -M3 - 34, rnd(-5, 5), rnd(-24, -12), rnd(.8, 1.5), rgb(190, 196, 184, 130), { g: -6, s: 2, floor: false }); } }
}
/* молот задел дверь: створки внутрь и наружу, вода и день — следом */
function doorBurst() {
  DAWN.open = 1; DAWN.t = 0; DAWN.k = 0; G.taken.bdoor = 1; const y = -SDY, b = new Buf(SDW, SDH); b.d.set(sdoorArt().d); shatter(b, SDW / 2, SDH, EXITX, y, 'stone', 16, -1, 2.3); for (const q of G.bits.slice(-16)) { if (Math.random() < .4) q.vx = Math.abs(q.vx) * .5; q.vy -= 40; }
  snd('doorOut', undefined, 1.25); snd('dayIn', EXITX, 1.3); freeze(.17); shake(15); kick(9, 5); zoom(EXITX, y - 40, .05); buzz('big'); G.glare = .85; lamp(EXITX, y - 40, 260, '#fff4cc', .7); FX.ring(EXITX - 8, y - 38, 120, '#fff4cc', .5); FX.dust(EXITX - 20, 34, 40, 150, -M3); FX.stone(EXITX - 12, y - 30, 26, 210);
  for (let i = 0; i < 46; i++) part(EXITX - rnd(0, 18), y - rnd(2, 66), -rnd(30, 260), rnd(-120, 40), rnd(.5, 1.2), pick(C.water), { g: 380, s: Math.random() < .3 ? 2 : 1 }); if (FLY.s !== 'gone') { flySet('out', ''); snd('buzz', FLY.x, 1.6); } LANDS.mine.water = [SDX, SDX + SDW];
}

/* ---------- последние шаги ---------- */
const longer = (s = .9) => { const f = G.floats[G.floats.length - 1]; if (f) f.t = -s; };
Object.assign(Brokk.prototype, {
  fall() {
    this.dead = true; this.plan = []; this.vx = 0; G.taken.brokk = 1; G.bossDead = true; G.mercy = 0; saveGame(); G.slow = 1.1; freeze(.25); shake(9); snd('hitBig'); snd('brokk', undefined, 1.35); AU.music(null); clearField(); for (const q of GRF) q.t = 9; if (FLY.s === 'sit') flyOff(); breakStep(1); if (this.phase === 2) this.heatTo = 1; this.set('last'); return 'kill';
  },
  finale(s, dt) {
    const go = (x, v) => { const dx = x - this.x; if (Math.abs(dx) < 4) { this.vx = 0; return true; } this.face = Math.sign(dx); this.vx = lerp(this.vx, this.face * Math.min(v, Math.abs(dx) * 5 + 26), 1 - Math.exp(-5 * dt)); return this.t > 6; };
    if (s === 'last') {
      this.vx = 0; this.mark([.96, () => { snd('slam', this.x, .9); snd('stompB', this.x, 1.2); shake(6); kick(0, 5); FX.dust(this.x + this.face * 14, 18, 30, 80); this.paid = 1; spill(this.x, this.y - 40, this.souls); }], [1.34, () => { this.say('Кха…'); if (FLY.s !== 'gone') flySet('door', ''); }], [2.44, () => { snd('buzz', EXITX, 2.2); this.say('Жужжит…'); longer(.3); }], [3.44, () => this.set('go')]);
    } else if (s === 'go') { this.camTo = lerp(this.x, 3560, smooth(this.t / 1.2)); if (go(THROWX, 118)) { this.x = Math.abs(this.x - THROWX) < 5 ? THROWX : this.x; this.face = 1; this.set('hurl'); } }
    else if (s === 'hurl') {
      this.vx = 0; this.camTo = lerp(3560, 3580, smooth(this.t)); this.mark([.04, () => { this.say('Опять! Эта! МУХА!', hex('#ffb07a')); longer(.5); snd('brokk', this.x, 1.4); }], [.5, () => warnAt()(this)], [.8, () => { snd('brokkH', this.x, 1.4); throwMaul(this); this.noMaul = true; this.heatTo = 0; }], [1.78, () => this.set('near')]);
    } else if (s === 'near') { this.camTo = 3590; this.mark([.3, () => { this.say('А?.. Светло…'); longer(.3); }]); if (go(STONEX, 52)) { this.x = STONEX; this.face = 1; this.set('shade'); } }
    else if (s === 'shade') {
      this.vx = 0; this.camTo = 3590; if (this.t > .8) this.stoneK = clamp((this.t - .8) / 1.9, 0, 1); if (this.stoneK > 0 && this.stoneK < 1 && Math.random() < dt * 30) part(this.x + rnd(-30, 30), this.y - this.stoneK * 104 + rnd(-6, 6), rnd(-10, 10), rnd(4, 30), rnd(.5, 1), pick(C.stone), { g: 160 });
      this.mark([.34, () => { this.say('Кто не закрыл две…', hex('#ffd9a0')); longer(1.1); }], [.8, () => snd('petri', this.x, 1.3)], [1.4, () => snd('petri', this.x, 1.5)], [2, () => snd('petri', this.x, 1.6)], [2.72, () => { this.stoneK = 1; snd('crumble', this.x, 1.1); snd('stone', this.x, 1.2); shake(4); FX.dust(this.x, 20, 34, 60); FX.stone(this.x, this.y - 60, 14, 80); this.set('stone'); }]);
    } else if (s === 'stone') { this.vx = 0; if (this.t < 3) this.camTo = 3590; this.mark([1.1, () => { if (G.inBoss) this.won(); }]); }
  },
  won() { this.camTo = undefined; Champion.prototype.won.call(this); for (const [x, loot] of [[3508, 'oil'], [3530, 'cake']]) G.loot.push({ x, h: M3, loot, n: 2, t: 0 }); G.taken.bstone = 1; saveGame(); FLY.cd = 6; },
});
/* хозяин кузни на своём последнем месте */
function stoneSmith() { const f = new Brokk(STONEX, { on: M3 }); Object.assign(f, { dead: true, paid: 1, noMaul: true, stoneK: 1, heat: 0, heatTo: 0, face: 1, eye: 0, lift: 0 }); f.set('stone'); f.t = 9; f.cue = 1; return f; }
/* после отдыха и загрузки: дверь помнит, молот помнит, муха тоже */
function resetDawn() {
  const on = G.bossDead; Object.assign(DAWN, { k: on ? 1 : 0, open: on ? 1 : 0, t: on ? 9 : 0 }); Object.assign(BIGM, { s: !on ? 'none' : G.taken.bmaul ? 'gone' : 'stand', x: BMX, h: BMH, a: BMA * RAD, t: 9, heat: 0, k: 1 }); LANDS.mine.water = on ? [SDX, SDX + SDW] : undefined;
  if (on) { const n = G.taken.bfly | 0; Object.assign(FLY, { s: n > 3 ? 'gone' : 'sit', who: 'nose', x: STONEX + 30, h: M3 + 84 }); }
}
function updDawn(dt) {
  const q = DAWN; if (q.open) { q.t += dt; q.k = Math.min(1, q.k + dt * (q.k < .7 ? 2.6 : .5)); if (onRoom('forge')) { if (Math.random() < dt * 20) part(SDX + rnd(4, 38), -SDY - rnd(0, 8), rnd(-26, 14), rnd(-40, -8), rnd(.3, .8), pick(C.water), { g: 240 }); q.drip -= dt; if (q.drip <= 0) { q.drip = rnd(.5, 1.1); snd('splash', EXITX, .12 * near2(EXITX, M3, 260)); } } }
  updBigMaul(dt); updLegacy(dt);
}

/* ---------- рисунок ---------- */
const doorClip = (x, y) => { g.beginPath(); const c = SDW * .26; g.rect(x, y + 11, SDW, SDH - 11); for (let i = 0; i < 11; i++) { const o = Math.ceil(c - i - .4); g.rect(x + o, y + i, SDW - o * 2, 1); } g.clip(); };
/* позади бойцов: дверь или день в проёме, обломки, стоящий молот */
function drawDawn(X, Y, SX, SY, w) {
  const x = X(SDX), y = Y(-SDY) - SDH, q = DAWN; if (!onScreen(x, w, 150) || Y(-M3) < -20 || Y(-M3) - 160 > V.h) return; const S = (k, f) => forged(k + 'cv', () => f().canvas());
  if (!q.open) { g.drawImage(S('sundoor', sdoorArt), x, y); addLight(EXITX, -SDY - 30, 22, '#e6ecc0', .5, .05); return; }
  g.drawImage(S('sunday', dayArt), x, y); g.save(); doorClip(x, y); sunFall(x, y, SDH - 3, 190, .3, 13); sunFall(x, y, SDH - 3, 264, .52, 0); spume(x + 20, y + SDH - 3, 17, 15, 5, 1); g.restore();
  g.drawImage(S('sunhinge', hingeArt), x, y); g.drawImage(S('sunrubble', sdRubble), X(3612) + 0, Y(-M3) - 33);
  if (BIGM.s === 'stand' || BIGM.s === 'take') drawStuck(X, Y, SX, SY);
  addLight(EXITX, -SDY - 38, 104, '#fbeebc', .8 * q.k, .1 * q.k); addLight(EXITX - 60, -M3 - 34, 130, '#efe2ac', .8 * q.k, 0);
}
/* молот в полу: дрожит, когда его тянут */
function drawStuck(X, Y, SX, SY) {
  const q = BIGM, j = q.pull > 0 || q.ring > 0 ? Math.round(Math.sin(G.ft * 74) * (q.pull > 0 ? 1 : Math.min(1.4, q.ring * 3))) : 0; if (q.k < 1) return; const h = heatStep(q.heat), c = forged('bigstuck' + h, () => bigMaul(BMA, h).canvas()); g.drawImage(c, X(q.x) - 100 + j, Y(-q.h) - 100); g.drawImage(forged('suncrackcv', () => sdCrack().canvas()), X(BMX) - 46, Y(-M3) - 21); if (q.heat > .3) addLight(q.x, -M3 - 20, 60 + 40 * q.heat, '#ff9a48', .8 * q.heat, .1 * q.heat);
}
/* над бойцами: летящий молот */
function drawFlung(SX, SY, w) {
  const q = BIGM; if (q.s !== 'fly' && q.s !== 'fall') return; const s = q.sp || (q.sp = {}), h = heatStep(q.heat); if (s.h !== h) { s.h = h; s.ck = undefined; s.rb = null; s.buf = bigMaul(0, h); } const c = spunArt(s, q.a); g.drawImage(c, SX(q.x) - (c.width >> 1), SY(-q.h) - (c.height >> 1)); if (q.heat > .3) addLight(q.x, -q.h, 100, '#ffb060', 1, .14);
}
/* карта света и сам столб */
function dawnBeam(lg, X, Y, w) {
  const q = DAWN, k = q.k; if (k < .02 || X(SDX - 300) > w || X(SDX + 60) < 0) return; const poly = (L, up, a) => { lg.globalAlpha = a * k; lg.fillStyle = '#efe6bf'; lg.beginPath(); lg.moveTo(X(SDX + 34), Y(-SDY - SDH)); lg.lineTo(X(SDX - L), Y(-SDY - SDH - up)); lg.lineTo(X(SDX - L), Y(-M3 + 6)); lg.lineTo(X(SDX + 34), Y(-M3 + 6)); lg.fill(); }; poly(210, 42, .16); poly(150, 26, .2); poly(96, 12, .24); poly(44, 2, .2); lg.globalAlpha = 1;
}
function dawnGlow(SX, SY, w) {
  const q = DAWN, k = q.k; if (k < .02 || SX(SDX - 270) > w || SX(SDX + 50) < 0) return; const x = SX(SDX + 2), y = SY(-M3), T = G.t; g.globalCompositeOperation = 'lighter'; g.globalAlpha = k * (.6 + .06 * Math.sin(T * 1.3) + .04 * Math.sin(T * 3.7)); g.drawImage(forged('sunconecv', () => coneArt().canvas()), x - DCW, y - DCH);
  /* вода перед солнцем — лучи дышат порознь */
  g.fillStyle = '#efe8bc'; for (let i = 0; i < 5; i++) { const s = -.16 + i * .115 + Math.sin(T * .31 + i * 2) * .03, a = k * (.03 + .045 * Math.max(0, Math.sin(T * (.7 + i * .13) + i * 1.9))), L = 236; g.globalAlpha = a; g.beginPath(); g.moveTo(x, y - 34 - i * 11); g.lineTo(x, y - 41 - i * 11); g.lineTo(x - L, y - 60 - i * 13 - s * L); g.lineTo(x - L, y - 32 - i * 11 - s * L); g.fill(); }
  g.fillStyle = '#fff8dc'; for (let i = 0; i < 26; i++) { const v = 4 + hash2(i, 1, 81) * 7, u = ((T * v * .012 + hash2(i, 2, 81)) % 1), dx = u * 220, h = 8 + ((hash2(i, 3, 81) * 92 + Math.sin(T * .5 + i * 2.3) * 6)), a = Math.sin(u * Math.PI) * (.35 + .65 * Math.max(0, Math.sin(T * .9 + i * 3.1))); if (h > 80 + dx * .2) continue; g.globalAlpha = k * a * .8; g.fillRect(SX(SDX - dx), SY(-M3 - h), 1, 1); }
  /* светлая дорожка на плитах */
  for (let i = 0; i < 9; i++) { g.globalAlpha = k * .16 * (1 - i / 9); g.fillRect(x - 24 - i * 20, y - 4 + (i & 1), 22, 2); } g.globalAlpha = 1;
}
