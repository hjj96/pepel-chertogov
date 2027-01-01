'use strict';
/* Усыпальница: кто в ней остался. Огни предков и взгляд каменного ярла, бронзовая заслонка, спящие в нишах и зарытые в золото,
   кто где стоит, что где лежит, надписи, утварь, ближний план перед камерой. */

/* ---------- огни предков ---------- */
/* три чаши. Зажжёшь — далеко внизу каменный ярл откроет глаз, а в чаше у порога вспыхнет такой же огонь */
const VIGIL = ['t1', 't2', 't3'], litOf = i => !!G.taken[VIGIL[i]], litAll = () => VIGIL.filter(id => G.taken[id]).length, BRONZE = ramp('#17110a #2e2212 #4d3a1e #70562c #967640 #b8965a #dcc088');
const VIGILH = 37, chillArt = () => made('chill', () => {
  const b = new Buf(46, 60), r = HUE.carve, m = BRONZE, X = 23, y0 = 54; /* цоколь в две ступени */
  b.rect(X - 14, y0 - 5, 29, 5, wash(r, 4, 9, 4, 3)); b.rect(X - 14, y0 - 5, 29, 1, r[7]); b.rect(X + 14, y0 - 4, 1, 4, r[6]); b.rect(X - 14, y0 - 1, 29, 1, r[0]); b.rect(X - 10, y0 - 9, 21, 4, wash(r, 4, 8, 4, 4)); b.rect(X - 10, y0 - 9, 21, 1, r[6]); b.rect(X - 10, y0 - 9, 2, 4, r[2]);
  /* столб в узлах, капитель */
  b.rect(X - 6, y0 - 26, 13, 17, (x, y) => r[x < X - 4 ? 2 : x > X + 4 ? 6 : 4]); chisel(b, X - 4, y0 - 24, 9, 13, 'knot', r, 4, 1); b.rect(X - 9, y0 - 29, 19, 3, r[4]); b.rect(X - 9, y0 - 29, 19, 1, r[7]); b.rect(X - 9, y0 - 27, 19, 1, r[1]);
  /* чаша на птичьих лапах, по краю бегут знаки */
  for (const q of [-7, 0, 7]) { b.path([X + q * .6, y0 - 29, X + q, y0 - 33], m[2], 2); b.set(X + q, y0 - 30, m[5]); } for (let y = -44; y < -31; y++) { const t = (y + 44) / 13, w = 17 * Math.sqrt(Math.max(0, 1 - t * t * .86)); for (let x = -w; x <= w; x++) { const u = x / w; b.set(X + x, y0 + y, m[clamp((t < .1 ? 5 : t < .2 ? 1 : 3) + (u > .5 ? 1 : u < -.5 ? -1 : 0) + (vnoise(x / 4, y / 3, 8) > .7 ? 1 : 0), 0, 6)]); } }
  b.rect(X - 18, y0 - 45, 37, 2, m[5]); b.rect(X + 4, y0 - 45, 14, 1, m[6]); b.rect(X - 18, y0 - 43, 37, 1, m[1]); for (let i = 0; i < 5; i++) rune9(b, X - 12 + i * 5, y0 - 41, i * 2 % 9, m[1]); for (const q of [-1, 1]) { b.path([X + q * 17, y0 - 44, X + q * 21, y0 - 49, X + q * 18, y0 - 51], m[4], 2); b.set(X + q * 17, y0 - 51, m[6]); }
  for (let i = 0; i < 11; i++) b.rect(X - 14 + i * 2.7, y0 - 46 - (i & 1), 2, 1, [hex('#1b1614'), hex('#23343c')][i & 1]); return b.outline(EDGE).canvas();
});
function bowlOf(q, x, y, dt) {
  g.drawImage(chillArt(), x - 23, y - 9); if (G.taken[q.id]) { fireWide.put(x, y + 3, q.x); g.drawImage(chillArt(), 5, 10, 37, 3, x - 18, y + 1, 37, 3); addLight(q.x, -q.h - 14, 132, CHILLF, .98 + Math.sin(G.t * 9 + q.x) * .06, .3); if (Math.random() < dt * 4) part(q.x + rnd(-6, 6), -q.h - 14, rnd(-7, 7), rnd(-44, -18), rnd(.7, 1.6), pick(FROSTY), { g: -8, glow: true, floor: false }); return; }
  /* под пеплом тлеет искра */
  const k = .5 + .5 * Math.sin(G.t * 1.7 + q.x); g.globalAlpha = .35 + .5 * k; g.fillStyle = '#7fd4ec'; g.fillRect(x - 1, y - 2, 2, 1); g.fillRect(x + 4, y - 1, 1, 1); g.globalAlpha = 1; addLight(q.x, -q.h - 4, 40, CHILLF, .4 + .25 * k, .2);
}
/* сила огней наверху и внизу: 0–1 */
const EMBW = 18, EMBLEM = [0, 0, 0], VISAGE = { i: -1, t: 0, d: 3.5 }, WAKES = [['ЛЕВЫЙ ГЛАЗ ОТКРЫТ', ['ЛЕВЫЙ ГЛАЗ', 'ОТКРЫТ']], ['ПРАВЫЙ ГЛАЗ ОТКРЫТ', ['ПРАВЫЙ ГЛАЗ', 'ОТКРЫТ']], ['КЛИНОК ПРОСНУЛСЯ', ['КЛИНОК', 'ПРОСНУЛСЯ']]];
function kindleCold(q, n) {
  const y = -q.h, i = VIGIL.indexOf(q.id); snd('flame', q.x, 1.2); snd('hall', q.x); FX.ring(q.x, y - 8, 54, '#bfeefa', .55); lamp(q.x, y - 12, 168, '#8fe0f2', .9); shake(1.8); buzz('hard'); for (let k = 0; k < 44; k++) part(q.x + rnd(-10, 10), y - rnd(4, 18), rnd(-60, 60), rnd(-170, -30), rnd(.6, 1.8), pick(FROSTY), { g: -14, drag: 1.5, glow: true, floor: false, s: Math.random() < .3 ? 2 : 1 });
  if (P.flasks < flaskMax()) { P.flasks++; later(.2, () => snd('heal')); } P.inv = 4; later(.7, () => { VISAGE.i = i; VISAGE.t = 0; snd('rumble', undefined, .8); }); later(1.5, () => { snd('jarl', undefined, .4); snd('flame', undefined, .8); }); later(1.9, () => { G.banner = { s: WAKES[i][0], short: WAKES[i][1], c: 'fire', t: 0, dur: 2.5, sub: n < 3 ? `Огонь ${n} из 3` : 'Внизу, у порога, сдвинулась бронза' }; });
}
/* лицо ярла выступает из темноты; края тают */
function visageArt(k) {
  return made('visage' + k, () => { const L = VIEWS.chasm[1], src = k < 0 ? L.cv : L.glow[k], w = 280, h = 216, y0 = k === 2 || k === -2 ? 226 : 10, c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); q.drawImage(src, JARL.X - w / 2, y0, w, h, 0, 0, w, h); q.globalCompositeOperation = 'destination-in'; q.translate(w / 2, h / 2); q.scale(1, h / w); const G2 = q.createRadialGradient(0, 0, w * .2, 0, 0, w * .5); G2.addColorStop(0, '#000'); G2.addColorStop(.62, 'rgba(0,0,0,.86)'); G2.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = G2; q.fillRect(-w / 2, -w / 2, w, w); return c; });
}
function drawVisage(w, h, dt) {
  const q = VISAGE; if (q.i < 0) return; q.t += dt; if (q.t > q.d || !VIEWS.chasm) { q.i = -1; return; } const a = smooth(q.t / .5) * smooth((q.d - q.t) / .7), low = q.i === 2, x = w - 280 >> 1, y = (h - 216 >> 1) - 4 - Math.round((1 - smooth(q.t / 3)) * 9 * (low ? -1 : 1)); g.globalAlpha = a * .88; g.fillStyle = '#03060a'; g.fillRect(0, 0, w, h);
  g.globalAlpha = a; g.drawImage(visageArt(low ? -2 : -1), x, y); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { if (low !== (i === 2)) continue; const k = i === q.i ? smooth((q.t - .9) / .5) * (.86 + .14 * Math.sin(q.t * 11)) : LAMPLIT[i]; if (k > .01) { g.globalAlpha = a * k; g.drawImage(visageArt(i), x, y); } } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}

/* ---------- бронзовая заслонка ---------- */
const BARD = { k: 0, on: false, t: 0, said: 0 };
function updBard(dt) {
  const near = Math.abs(P.x - SEAL.x) < 130 && level(-F4, 40); for (let i = 0; i < 3; i++) { const lit = litOf(i); LAMPLIT[i] += clamp((lit && !(VISAGE.i === i && VISAGE.t < 1) ? 1 : 0) - LAMPLIT[i], -dt, dt * .8); if (lit && EMBLEM[i] < 1 && (near || EMBLEM[i] > 0)) { const was = EMBLEM[i]; if (!was && i && litOf(i - 1) && EMBLEM[i - 1] < .8) continue; EMBLEM[i] = Math.min(1, was + dt * 1.7); if (!was) { snd('flame', SEAL.x, .9); const x = SEAL.x + (i - 1) * EMBW; FX.ring(x, -F4 - 98, 18, '#bfeefa', .4); lamp(x, -F4 - 98, 60, '#8fe0f2', .5); } } }
  const q = BARD; if (q.k >= 1) return; const n = litAll();
  if (!q.on) { if (near && n === 3 && EMBLEM[2] >= 1 && P.state !== 'die') { q.on = true; q.t = 0; snd('rumble', 2636, 1.2); snd('hall', 2636); G.sealShake = true; } else if (P.x > 2598 && level(-F4, 40) && P.x < FOGX && n < 3 && q.said <= 0) { q.said = 9; snd('knock', 2620, .8); FX.text(P.x, P.y - 62, n ? `Горит огней: ${n} из 3` : 'Три чаши пусты', C.ember[3]); } q.said -= dt; return; }
  /* уходит в пол рывками */
  q.t += dt; const v = .3 + .5 * Math.max(0, Math.sin(q.t * 5.2)); q.k = Math.min(1, q.k + v * dt * .62); if (Math.random() < dt * 14) { part(rnd(2612, 2660), -F4 - rnd(60, 150), rnd(-8, 8), 20, 1.2, pick(C.dust), { g: 300, floor: false }); } if (Math.floor(q.t / .34) !== Math.floor((q.t - dt) / .34)) { snd('grind', 2636, .9); shake(1.6); FX.dust(rnd(2612, 2656), 4, 12, 40, -F4); }
  if (q.k >= 1) { G.sealShake = false; G.taken.seal = 1; snd('slam', 2636, 1.1); shake(4); kick(0, 4); FX.dust(2636, 16, 22, 70, -F4); G.banner = { s: 'ПОРОГ ОТКРЫТ', short: ['ПОРОГ', 'ОТКРЫТ'], c: 'fire', t: 0, dur: 2.4 }; saveGame(); }
}
function drawEmblems(X, Y, w) {
  for (let i = 0; i < 3; i++) { const k = EMBLEM[i], wx = SEAL.x + (i - 1) * EMBW, wh = F4 + (i === 1 ? 96 : 90), x = X(wx), y = Y(-wh); if (k < .02 || !onScreen(x, w)) continue; fireWee.put(x, y + 1, i * .3, k); addLight(wx, -wh - 6, 46, CHILLF, .8 * k + Math.sin(G.t * 8 + i * 2) * .06, .3); }
}

/* ---------- погребальные огни ---------- */
/* когда ярл отдаёт себя мёртвым, вдоль борта встаёт холодный огонь, а в темноте за ладьёй открывает глаза дружина */
const PYRE = { k: 0 };
function updPyre(dt) { const b = G.foes.find(f => f.id === 'jarl'), was = PYRE.k, to = b && !b.dead && b.phase === 2 && b.lit ? 1 : G.bossDead ? .34 : 0; PYRE.k += clamp(to - PYRE.k, -dt * .5, dt * .8); if (to === 1 && was < 1) SHIPRAIL.forEach(([x, h], i) => { const t = .06 + i * .07; if (was < t && PYRE.k >= t) { snd('flame', x, .5); FX.ring(x, -h - 6, 16, '#bfeefa', .3); for (let j = 0; j < 7; j++) part(x + rnd(-4, 4), -h - 4, rnd(-22, 22), rnd(-90, -30), rnd(.4, 1.1), pick(FROSTY), { g: -14, drag: 1.4, glow: true, floor: false }); } }); }
/* огонь встаёт сплошной стеной за бортом: снизу его скрывают щиты, сверху бегут языки. SHIPTOP — верх борта и щитов по точкам */
const PYREH = 40, pyreAt = { b: null, cv: null };
function drawPyre(X, Y, w) {
  if (PYRE.k < .02 || !SHIPTOP.y) return; const { x0, y: top, k: mask } = SHIPTOP, n = top.length, X0 = X(x0); if (X0 > w || X0 + n < 0) return; const q = pyreAt; let lo = 1e9, hi = -1e9; for (const v of top) { if (v < lo) lo = v; if (v > hi) hi = v; } const H = Math.ceil(hi - lo) + PYREH, T = G.t; if (!q.b || q.b.w !== n || q.b.h !== H) { q.b = new Buf(n, H); q.cv = document.createElement('canvas'); } const b = q.b.clear(), low = PYRE.k < .4 ? .55 : 1;
  flameBed(b, 0, n, x => top[clamp(x | 0, 0, n - 1)] - lo + PYREH, x => { const i = clamp(x | 0, 0, n - 1); return smooth((PYRE.k - i / n * .62) / .24) * low * mask[i]; }, T, { h: 33, step: 5, r: 6, seed: 9 });
  b.canvas(q.cv); g.drawImage(q.cv, X0, Y(lo) - PYREH + 1); SHIPRAIL.forEach(([x, h], i) => { const k = smooth((PYRE.k - i * .07) / .22) * low; if (k > .02 && onScreen(X(x), w)) addLight(x, -h - 10, 84, CHILLF, .74 * k + Math.sin(T * 9 + x) * .05, .2); });
}
function hostStare(x0, x1, y, q, mx, mid) { const k = smooth((PYRE.k - .3) / .6); if (k < .03) return; const c = q.cv, o = ((mx - mid) * q.k % c.width + c.width) % c.width; g.fillStyle = '#9fe6f6'; for (let x = (V.w / 2 - o) % c.width - c.width; x < V.w; x += c.width) for (const [ex, ey, s, h] of HOSTEYES) { const X = farX(x + ex); if (X < -6 || X > V.w + 6) continue; const a = clamp(k * 1.8 - h * .8, 0, 1) * (s < .85 ? .6 : 1); if (a <= 0 || (G.t * .4 + h * 9) % 1.9 < .06) continue; g.globalAlpha = a; g.fillRect(X - 2, farY(y + ey - 1), 2, 2); g.fillRect(X + 2, farY(y + ey - 1), 2, 2); } g.globalAlpha = 1; }

/* ---------- факелы, что вспыхивают сами ---------- */
let DARKS = [];
function resetDarks() { DARKS = SCONCES.filter(s => -s[1] > F1 && s[0] > 330 && s[0] < 1010).map(s => ({ s, on: !!G.taken.torches })); for (const q of DARKS) q.s[2] = q.on ? 1 : 0; }
function updDarks(dt) { for (const q of DARKS) { if (!q.on && Math.abs(P.x - q.s[0]) < 86 && level(-F1, 90)) { q.on = true; snd('flame', q.s[0], 1.1); FX.embers(q.s[0], q.s[1] - 8, 26, 90); lamp(q.s[0], q.s[1] - 8, 150, '#ffb45a', .5); if (DARKS.every(d => d.on)) G.taken.torches = 1; } q.s[2] += clamp((q.on ? 1 : 0) - q.s[2], -dt, dt * 2.6); } }

/* ---------- спящие в нишах ---------- */
/* лежит в нише с мечом на груди. Одни встают навстречу, другие — когда ты уже прошёл */
class Laid extends Draugr {
  constructor(x, o = {}) { super(x, { ...o, sleep: true }); this.bed = o.bed ?? 18; this.lift = -this.bed; this.y = this.floor(x) + this.lift; this.face = o.face || 1; this.fade = .72; this.sight = 74; }
  rise() { if (this.state !== 'sleep') return; this.set('rise'); this.aware = true; snd('bones', this.x, .8); snd('stone', this.x, .5); FX.dust(this.x, 8, 26, 20, this.y); for (let i = 0; i < 12; i++) part(this.x + rnd(-24, 24), this.y - rnd(0, 8), rnd(-16, 16), rnd(-30, 0), rnd(.5, 1.1), pick(C.dust), { g: 200 }); }
  comes() { const d = P.x - this.x, by = level(this.floor(this.x), 30) && P.state !== 'die'; return by && (this.after ? d * this.after > 30 && d * this.after < 90 : Math.abs(d) < earshot(38)); }
  update(dt) {
    const s = this.state; if (s !== 'sleep' && s !== 'rise') { if (this.dead) this.lift = this.down1 ? 0 : Math.min(0, this.lift); return super.update(dt); }
    if (s === 'sleep') { this.lift = -this.bed; this.base(dt); this.vx = 0; if (!this.dead && this.comes()) this.rise(); return; }
    /* глаза зажглись, рывком сел, спрыгнул */
    const u = clamp((this.t - .5) / .34, 0, 1); this.lift = -this.bed * (1 - u * u) - Math.sin(u * Math.PI) * 5; this.fade = lerp(.72, 1, smooth((this.t - .2) / .4)); this.base(dt); this.vx = 0; if (this.dead || this.limp(dt)) return; if (this.t > .3 && !this.said) { this.said = 1; snd('groan', this.x, 1.1); this.alarm(); }
    if (u >= 1 && !this.down1) { this.down1 = true; this.lift = 0; snd('land', this.x, .9); FX.dust(this.x, 10, 12, 40); shake(1.2); this.face = this.toP(); } if (this.t > 1.02) { this.lift = 0; this.fade = 1; this.cool = .1; this.set('chase'); }
  }
  hurt(o) { if (this.state === 'sleep' || this.state === 'rise') { this.lift = 0; this.down1 = true; this.fade = 1; } return super.hurt(o); }
  draw() {
    const s = this.state; if (s !== 'sleep' && s !== 'rise' || this.dead) return super.draw(); const t = this.t; let p;
    if (s === 'sleep') { p = { ...P_LAID }; const b = Math.sin(G.t * .9 + this.home); p.hy += Math.max(0, b) * .25; this.paint(p, 'laid'); this.eyes = []; return; }
    if (t < .42) { p = { ...P_LAID, lid: t > .12 ? 1 : 0, nod: -3 - 9 * smooth((t - .1) / .2) + Math.sin(t * 60) * 1.5 * smooth(t / .2), jaw: smooth((t - .2) / .2) }; this.paint(p, 'laid2'); if (t < .12) this.eyes = []; } else { p = sample('dgetup', t - .42); this.paint(p, 'laid3'); }
  }
}
/* зарыт в золото: встаёт, когда взяли чужое */
class Buried extends Draugr {
  constructor(x, o = {}) { super(x, { ...o, sleep: true }); this.sink = this.deep = 52; this.hid = true; }
  called() { } alarm() { if (!this.hid) super.alarm(); }
  rise() { if (this.state !== 'sleep') return; this.hid = false; this.set('rise'); this.aware = true; this.face = this.toP(); snd('chainTick', this.x, 1.3); snd('rubble', this.x, .6); snd('groan', this.x); shake(1.4); }
  hurt(o) { return this.hid ? 'none' : super.hurt(o); }
  update(dt) {
    const s = this.state; if (s !== 'sleep' && s !== 'rise') { if (this.sink) this.sink = Math.max(0, this.sink - 160 * dt); return super.update(dt); } this.base(dt); this.vx = 0; if (s === 'sleep' || this.dead || this.limp(dt)) return;
    this.sink = this.deep * (1 - smooth(clamp((this.t - .1) / .85, 0, 1))); if (this.t < 1.1 && Math.random() < .8) { const c = pick(C.gold); part(this.x + rnd(-14, 14), this.y - rnd(2, 16), rnd(-46, 46), rnd(-130, -30), rnd(.5, 1.1), c, { g: 420, s: Math.random() < .4 ? 2 : 1 }); if (Math.random() < .12) snd('chainTick', this.x, .6); } if (this.t > 1.25) { this.sink = 0; this.cool = rnd(.1, .5); this.set('chase'); }
  }
  draw() { if (this.state === 'rise' && !this.dead) { this.paint(sample('bRise', this.t), 'dig'); return; } super.draw(); if (this.hid) this.eyes = []; }
}

/* ---------- кто где ---------- */
function tombFoes() {
  resetGrave(); resetDarks(); resetMere(); resetGuests(); BARD.k = G.taken.seal ? 1 : 0; BARD.on = false; BARD.said = 0; G.sealShake = false; VISAGE.i = -1; for (let i = 0; i < 3; i++) { LAMPLIT[i] = litOf(i) ? 1 : 0; EMBLEM[i] = litOf(i) && G.taken.seal ? 1 : 0; }
  const F = [
    /* зал спящих: один шатается, трое ждут в нишах */
    new Draugr(602, { look: 'draugrRed', on: F1, keepTo: [470, 740] }), new Laid(488, { look: 'draugrMane', on: F1 }), new Laid(721, { look: 'draugrOld', on: F1, after: 1, face: -1 }), new Laid(954, { helm: 1, on: F1, after: 1 }),
    /* лестница: сюда скатится валун */
    new Levy(1392, { on: WAY1B.at(1392) }), new Archer(1428, { on: WAY1B.at(1428) }), new Draugr(1516, { look: 'draugrBand', on: WAY1B.at(1516) }),
    /* дно провала: на двоих упадёт ладья */
    new Draugr(2076, { sleep: 1, on: F4 }), new Draugr(2214, { look: 'draugrOld', sleep: 1, on: F4 }), new Berserk(2350, { on: F4 }),
    /* башня */
    new Archer(2462, { on: F2 }), new Archer(2526, { on: F2 }), new Levy(2520, { on: TW3 }),
    /* кладовая и сокровищница */
    new Draugr(944, { look: 'draugrMane', sleep: 1, on: F2 }), new Mimic(612, { on: F2 }), new Huscarl(252, { on: F2, keepTo: [126, 372] }),
    ...(G.taken.cup ? [] : [new Buried(346, { look: 'draugrRed', on: F2 }), new Buried(452, { helm: 1, on: F2 }), new Buried(520, { look: 'draugrBand', on: F2 })]),
    /* плакальщицы, секиры */
    new Wail(520, { on: F3 }), new Draugr(664, { look: 'draugrMane', on: F3 }), new Draugr(1055, { look: 'draugrBand', on: F3, keepTo: [970, 1290] }), new Draugr(1267, { helm: 1, on: F3, keepTo: [1176, 1466] }),
    /* берега */
    new Bog(1584, { on: F4, deep: 30 }), new Bog(306, { on: F4, deep: 30 }),
  ];
  if (!G.bossDead) F.push(new Torgrim(THRONEX, { prize: [['great', 1], ['head:crown', 1]], on: F4 })); return F;
}

/* ---------- что лежит ---------- */
Object.assign(CHARMS, {
  band: { name: 'Витой браслет', what: 'Пока здоровье полное, удары на четверть сильнее.', mod: { proud: .25 } },
  tear: { name: 'Слеза плакальщицы', what: 'Рог возвращает в полтора раза больше.', mod: { horn: .5 } },
  konung: { name: 'Костяной конунг', what: 'Чем меньше здоровья, тем сильнее удары.', mod: { brave: .5 } },
});
const TOMBLOOT = {
  CHESTS: [{ id: 'k1', x: 2494, h: F2, loot: 'head:great' }, { id: 'k2', x: 196, h: F2, loot: 'band' }, { id: 'k3', x: 226, h: F4, loot: 'seax' }],
  FINDS: [{ id: 'kf1', x: 1294, h: 593, loot: 'embers', n: 150 }, { id: 'kf2', x: 812, h: F1 + 46, loot: 'pot', n: 2 }, { id: 'kf3', x: 1130, h: F3, loot: 'embers', n: 90 }, { id: 'kf4', x: 2476, h: TW3, loot: 'cake', n: 2 }, { id: 'kf5', x: 974, h: F2, loot: 'rime', n: 2 }, { id: 'kf6', x: 1938, h: F4, loot: 'embers', n: 110 }],
};
for (const k in TOMBLOOT) for (const q of TOMBLOOT[k]) LOOTIDS.push(q.id);
/* on — высота пола, h — от пола до знаков */
const TOMBSIGNS = [
  { x: 270, on: F1, h: 40, s: 'Вошли трое с лопатами. Вышел один и рыть больше не нанимался.' },
  { x: 372, on: F1, h: 50, cold: 1, s: 'Здесь спят сорок воинов Торгрима. Тридцать семь спят крепко.' },
  { x: 1470, on: F3, h: 58, cold: 1, s: 'Ход секир. Стой на светлой плите. Беги за лезвием, а не от него.' },
  { x: 852, on: F3, h: 58, cold: 1, s: 'Ход секир. Кто бежал, лежит у стены по частям.' },
  { x: 1548, on: F4, h: 66, cold: 1, s: 'Мёртвое озеро. Паромщик возит всех. Обратно просятся не все.' },
  { x: 372, on: F4, h: 56, cold: 1, s: 'Они просили у ярла земли. Он дал каждому по три локтя.' },
  { x: 2560, on: F4, h: 128, cold: 1, s: 'Три огня горят над ярлом: у спящих, у золота, у плакальщиц. Погаснут — порог закроется. Зажгутся — откроется.' },
];
const TOMBSTUFF = [
  /* лаз и зал спящих */
  ['crate', 228, F1 + 6], ['sack', 262, F1], ['barrel', 286, F1], ['urn', 342, F1], ['urn', 358, F1], ['amphora', 414, F1], ['candela', 556, F1, { lit: 1 }], ['jar', 654, F1], ['bones', 676, F1], ['urn', 786, F1], ['candela', 1000, F1, { lit: 1 }], ['web', 330, F1, { dir: 1 }],
  /* лестница и зал свечей */
  ['urn', 1038, F1], ['bones', 1600, F2], ['amphora', 1622, F2], ['candela', 1768, F2, { lit: 1 }],
  /* сокровищница, кладовая */
  ['urn', 128, F2], ['jar', 152, F2, { loot: 8 }], ['urn', 300, F2, { loot: 6 }], ['amphora', 664, F2, { loot: 8 }], ['jar', 722, F2], ['amphora', 794, F2], ['jar', 816, F2, { loot: 4 }], ['crate', 840, F2], ['jar', 990, F2], ['web', 994, F2, { dir: -1 }],
  /* плакальщицы, секиры, лебёдочная */
  ['urn', 124, F3], ['bones', 232, F3], ['urn', 590, F3], ['urn', 604, F3], ['amphora', 814, F3], ['web', 116, F3, { dir: 1 }], ['bones', 1134, F3], ['bones', 900, F3], ['barrel', 1522, F3], ['crate', 1548, F3], ['barrel', 1688, F3], ['tar', 1842, F3],
  /* башня, озеро, порог */
  ['barrel', 2444, F2], ['crate', 2574, F2], ['jar', 2560, TW3], ['barrel', 1494, F4], ['crate', 1470, F4], ['sack', 1692, F4], ['bones', 1752, F4], ['urn', 268, F4], ['bones', 430, F4], ['urn', 2444, F4], ['urn', 2526, F4], ['candela', 2606, F4, { lit: 1 }],
];
/* ---------- леса грабителей в четвёртом пролёте ---------- */
const SCAF = [{ id: 'sc1', x0: 772, x1: 842, h: F1 + 46, wood: true }, { id: 'sc2', x0: 792, x1: 904, h: F1 + 90, wood: true }];
function scaffold(b) {
  const U = WORLD_UP, f = U - F1, w = HUE.wood; for (const x of [800, 894]) { pole(b, x, f - 104, f - 90, 4); } strut(b, [776, f - 4, 834, f - 44], 3); strut(b, [840, f - 48, 894, f - 88], 3); strut(b, [898, f - 6, 850, f - 86], 2); b.rect(794, f - 101, 106, 3, w[4]); b.rect(794, f - 101, 106, 1, w[6]);
  for (const [x, t] of [[776, 46], [832, 46], [798, 90], [892, 90]]) { pole(b, x, f - t, f, 6); b.rect(x - 2, f - 3, 10, 3, HUE.carve[3]); b.rect(x - 2, f - 3, 10, 1, HUE.carve[6]); bind(b, x - 1, f - t + 8, 8); } deckArt(b, 772, 842, f - 46, 5); deckArt(b, 792, 904, f - 90, 9);
  /* верёвка с крюком и ведро */
  b.path([846, f - 90, 846, f - 62], hex('#8a7448')); b.path([847, f - 90, 847, f - 62], hex('#4c3e24')); b.poly([840, f - 62, 853, f - 62, 851, f - 50, 842, f - 50], w[3]); b.rect(840, f - 62, 13, 2, HUE.iron[4]); b.rect(841, f - 55, 11, 1, HUE.iron[2]); b.path([841, f - 62, 846, f - 68, 852, f - 62], HUE.iron[3]);
}
/* надпись грабителей в лазе и вход в ход секир */
{ const hall = PAINTROOM.hall, mouth = PAINTROOM.mouth; PAINTROOM.hall = (b, r) => { hall(b, r); scaffold(b); }; PAINTROOM.mouth = (b, r) => { mouth(b, r); boardSign(b, 270, WORLD_UP - F1); }; }

/* ---------- ближний план ---------- */
/* камера смотрит из-под соседней аркады: тёмные столбы проходят перед ней быстрее зала и гаснут вместе с ним */
const NEARS = { hall: [430, 34, 164], weep: [390, 26, 112], vault: [420, 28, 112], axes: [470, 26, 104], ship: [520, 40, 220] };
const nearArt = (id, W1, pw, H) => made('near' + id, () => {
  const h = H + 130, b = new Buf(W1, h), D = ramp('#05070a #0a0f13 #121920 #1c2730 #2c3a45'), y0 = h - 40, c0 = W1 / 2, T = y0 - H, tone = u => u < -.72 ? 0 : u < -.2 ? 1 : u < .62 ? 2 : u < .86 ? 3 : 4;
  /* своды расходятся от капители в обе стороны; по нижнему краю — клинчатые камни */
  for (let x = 0; x < W1; x++) { const d = Math.abs(x + .5 - c0), u = (d - pw / 2) / (W1 / 2 - pw / 2), arch = u <= 0 ? 0 : Math.sqrt(Math.max(0, 1 - Math.pow(1 - u, 2.2))), t = T - 14 - arch * 62, w = Math.floor((arch * 62 + d * .8) / 15); for (let y = 0; y < t; y++) { const e = t - y; b.set(x, y, D[e < 2 ? 4 : e < 15 ? (Math.floor((arch * 62 + d * .8) % 15) === 0 ? 0 : hash2(w, 3, 5) > .5 ? 2 : 1) + (x > c0 ? 1 : 0) : e < 17 ? 0 : (Math.floor(y / 14) + Math.floor((x + (Math.floor(y / 14) & 1) * 17) / 34)) % 3 === 0 ? 1 : 0]); } }
  const course = (y, n, w, k = 0) => { for (let j = 0; j < n; j++) for (let x = Math.round(c0 - w / 2); x < c0 + w / 2; x++) { const u = (x + .5 - c0) / (w / 2); b.set(x, y + j, D[clamp(tone(u) + (j === 0 ? 1 : j === n - 1 ? -2 : 0) + k, 0, 4)]); } };
  /* ствол чуть сужается кверху, швы между барабанами */
  for (let y = T; y < h; y++) { const w = pw * lerp(.86, 1, (y - T) / H), q = (y - T) % 30; for (let x = Math.round(c0 - w / 2); x < c0 + w / 2; x++) { const u = (x + .5 - c0) / (w / 2); b.set(x, y, D[clamp(tone(u) - (q === 0 ? 2 : 0) + (q === 1 && u > -.3 ? 1 : 0), 0, 4)]); } }
  for (let y = T + 6; y < y0 - 30; y += 30) chisel(b, Math.round(c0 - 7), y, 14, 20, ['knot', 'weave', 'rune'][(y / 30 | 0) % 3], [D[0], D[0], D[1], D[2], D[2], D[3], D[4], D[4]], 1, 1);
  course(T - 14, 5, pw + 20); course(T - 9, 5, pw + 13); course(T - 4, 4, pw + 7); course(T, 3, pw + 2, 1); course(y0 - 19, 4, pw + 5, 1); course(y0 - 15, 6, pw + 11); course(y0 - 9, 60, pw + 18);
  return soften(b.canvas(), 1);
});
/* столбы у самой камеры. Когда за столбом герой, столб тает, чтобы ничего не заслонять; на время боя с ярлом они уходят совсем */
let NEARK = 1; function updNears(dt) { NEARK += clamp((G.inBoss ? 0 : 1) - NEARK, -dt * 1.2, dt * .6); }
function drawNears(ex, eh, w, h, gy) {
  const mx = ex + V.w / 2, K = 1.34, hx = PX(V.w / 2 + (P.x - mx)); for (const r of ROOMS) { const n = NEARS[r.id], k = r.k ?? 1; if (!n || k < .02) continue; const X = x => farX(V.w / 2 + (x - mx)), x0 = X(r.x0), x1 = X(r.x1), y0 = PX(gy + eh - r.top), y1 = PX(gy + eh - r.bot); if (x1 < 0 || x0 > w || y1 < 0 || y0 > h) continue;
    const [W1, pw, H] = n, c = nearArt(r.id, W1, pw, H), o = (((mx - r.x0) * K + W1 * .22) % W1 + W1) % W1, y = farY(gy + (eh - r.bot) * 1.08 + 12) - (H + 90); g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
    for (let x = V.w / 2 - o - W1; x < w; x += W1) if (x + W1 > x0 && x < x1) {
      const centre = x + W1 / 2, d = Math.abs(centre - hx) - pw / 2;
      let fade = lerp(.2, 1, smooth((d - 14) / 58));
      if (LAND.north) {
        /* У люка шлем может зайти за свод, хотя ствол колонны далеко.
           Берём нижнюю кромку клиньев nearArt у ближнего плеча и границы
           видимого пролёта. По другую сторону люка свод снова темнеет. */
        const feet = PX(gy + eh + P.y), u = clamp((d - 11) * 2 / (W1 - pw), 0, 1);
        const arch = y + 76 - 62 * Math.sqrt(1 - Math.pow(1 - u, 2.2));
        const side = Math.max(x0 - hx, hx - x1, x - hx, hx - x - W1) - 11;
        const gap = Math.max(side, y0 - arch, y0 - feet, feet - 51 - Math.min(y1, arch));
        fade = Math.min(fade, lerp(.2, 1, smooth(gap / 25)));
        /* Ближняя колонна проходит и перед кладью. Проверяем её видимую
           ось с учётом параллакса и только на ярусе самого сундука. */
        for (const q of G.chests) {
          const up = -yOf(q);
          if (q.x < r.x0 || q.x > r.x1 || up < r.bot || up > r.top) continue;
          const gap = Math.abs(centre - X(q.x)) - pw / 2 - 20;
          fade = Math.min(fade, lerp(.12, 1, smooth(gap / 32)));
        }
      }
      g.globalAlpha = Math.min(1, .3 + k) * fade * (r.id === 'ship' ? NEARK : 1);
      g.drawImage(c, farX(x), y);
    }
    g.globalAlpha = 1; g.restore();
  }
}

/* ---------- всё вместе ---------- */
function updDwell(dt) { updNears(dt); updBard(dt); updDarks(dt); updPyre(dt); }
{
  const T = LANDS.tomb, was = T.tables, back = T.back, front = T.front;
  Object.assign(T, {
    spawn: tombFoes, eyeX: ormEye, bowl: bowlOf, kindle: kindleCold, gaze: 4, barred: () => BARD.k < .97, over: drawVisage,
    tables: () => { const t = was(); return { ...t, LEDGES: [...t.LEDGES, ...SCAF.map(l => ({ ...l })), ...MERELEDGES()], CHESTS: TOMBLOOT.CHESTS, FINDS: TOMBLOOT.FINDS, SIGNS: TOMBSIGNS, NPCS: tombFolk(), PLACES: TOMBSTUFF.map(([k, x, on, o], i) => [k, x, { seed: 40 + i, on, ...o }]),
      BEACONS: [{ id: 't1', x: 870, h: F1 + 90 + VIGILH, on: F1 + 90, cold: 1 }, { id: 't2', x: 144, h: F2 + VIGILH, on: F2, cold: 1 }, { id: 't3', x: 466, h: F3 + VIGILH, on: F3, cold: 1 }], RATS: [[272, F1], [640, F1], [742, F2], [690, F3], [1704, F3], [1600, F4]], MISTS: [[1880, 2400, F4 + 2, 40, .42, -6, 70], [120, 800, F3 + 2, 30, .3, 5, 60], [330, 1000, F1 + 1, 24, .24, -4, 70]] }; },
    upd: dt => { updGrave(dt); updDwell(dt); updMere(dt); updGuests(dt); },
    smite: (...a) => smiteGrave(...a) + smiteMere(...a) + smiteGuests(...a), prompt: () => liftPrompt() || merePrompt() || guestPrompt(),
    back: (X, Y, w, dt, SX, SY) => { drawGrave(X, Y, w, dt, SX, SY); drawGlims(X, Y, w); drawEmblems(X, Y, w); drawSeal(X, Y, BARD.k); drawPyre(X, Y, w); drawMereBack(X, Y, w, dt, SX, SY); drawGuests(X, Y, w, dt, SX, SY); },
    front: (X, Y, w, dt, SX, SY, show, vis) => { front(X, Y, w, dt, SX, SY); drawMereFront(X, Y, w, dt, SX, SY, show, vis); }, fore: drawNears,
  });
}
