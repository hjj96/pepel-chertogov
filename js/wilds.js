'use strict';
/* Враги Старого тракта: копейщик, болотник, факельщик, берсерк, плакальщица, тролль моста, вепрь, ворон и блуждающий огонь.
   Каждый учит своему: держать стойку, не стоять на месте, гасить огонь перекатом, наказывать одышку, бить певчего первым. */

Object.assign(BLEND, { brace: .1, toss: .1, scream: .12, raise: .14, pant: .12, howl: .1, reel: .04, spring: .055, emerge: .05, hurl: .12, getup: .12 });
/* общее: ждёт, заметил, потерял, вернулся; поза берётся из движения или из стойки */
class Wild extends Foe {
  constructor(type, x, look, o) { super(type, x, look, Object.assign({ alertT: .5, leash: 340, acts: {} }, o)); }
  quiet() {
    const s = this.state;
    if (s === 'idle') { this.vx *= .8; if (this.aware) this.set('chase'); else if (this.sees()) this.wake(); return true; }
    if (s === 'alert') { this.face = this.toP(); this.vx *= .8; if (this.t > this.alertT) this.set('chase'); return true; }
    if (s === 'back') { const k = Math.sign(this.home - this.x); this.vx = lerp(this.vx, k * this.speed * .7, .1); this.face = k || this.face; if (Math.abs(this.home - this.x) < 6) this.set('idle'); if (this.sees()) this.wake(); return true; }
    if (s === 'chase' && (P.state === 'die' || Math.abs(this.x - this.home) > this.leash && this.dist() > 130)) { this.aware = false; this.set('back'); return true; }
    return false;
  }
  /* держит расстояние: дальше hi подходит, ближе lo пятится */
  keep(lo, hi, back = .7, k = .11) { const d = this.dist(); this.face = this.toP(); this.vx = lerp(this.vx, d > hi ? this.face * this.speed * (d > hi + 60 ? 1.45 : 1) : d < lo ? -this.face * this.speed * back : 0, k); }
  begin(...plan) { this.plan = plan; this.start(this.plan.shift()); }
  over(k = .94) { const a = this.atk; return this.t > (a.spin ? VORTEX[a.spin].end : animLen(a.anim)) * k; }
  rest(lo, hi) { this.lift = 0; this.cool = rnd(lo, hi); this.set('chase'); }
  smearOf(a, p) { super.smearOf(a, p); const m = a.smear2; if (m && this.t > m.t0 && this.t < m.t1) p.smear2 = { floor: this.oy + 1 - rn(this.lift || 0), life: .1, c: this.L.off || this.L.weapon }; }
  stance() { return D_IDLE; }
  draw() {
    if (this.apart) return; const s = this.state; let p, key;
    if (this.limpNow()) { p = this.limpPose(); key = this.limpKey(); }
    else if (s === 'atk') { const a = this.atk; p = a.spin ? vortexOf(a.spin, this.t) : sample(a.anim, this.t); key = s + (a.spin || a.anim); if (!a.spin) p.nod += (this.gaze || 0) * .6; this.smearOf(a, p); }
    else if (this.acts[s]) p = sample(this.acts[s], this.t);
    else { p = { ...this.stance() }; this.life(p, this.breath || 2); if (Math.abs(this.vx) > 5) { gait(p, this.ph, this.vx, 1, this.steps || {}); this.stride?.(p); } }
    this.trim?.(p, s); this.paint(p, key); if (this.dead || s === 'sleep' && !this.peek) this.eyes = [];
  }
}

/* ---------- копейщик: стена щита и жало на два шага длиннее меча ---------- */
const LV = {
  jab: { anim: 'lJab', near: 42, from: .505, to: .6, glint: .2, reach: 77, dmg: 16, stam: 24, push: 110, dash: [.42, .54, 170], reachy: true, cut: 2, thrust: true, link: .74 },
  low: { anim: 'lLow', near: 42, from: .365, to: .46, glint: .08, reach: 77, dmg: 13, stam: 22, push: 90, dash: [.3, .42, 130], cut: 8, thrust: true, low: true, link: 9 },
  gore: { anim: 'lGore', near: 34, from: .085, to: .21, glint: 0, reach: 78, dmg: 24, stam: 40, push: 190, dash: [.02, .16, 120], cut: 2, thrust: true, fell: true, link: 9 },
  shove: { anim: 'lShove', near: 18, from: .295, to: .4, glint: .05, reach: 38, dmg: 8, stam: 30, push: 200, parry: false, dash: [.2, .34, 180], cut: 0, link: 9 },
};
class Levy extends Wild {
  constructor(x, o = {}) { super('levy', x, 'levy', Object.assign({ hpMax: 62, souls: 48, speed: 42, poiseMax: 14, sight: 190, alertT: .54, braceT: rnd(.4, 1.6), acts: { alert: 'lAlert', brace: 'lBrace', spring: 'lHop' }, steps: { sa: 1, sb: .8, sway: .8, lift: 3 } }, o)); }
  own() { return 'l'; }
  guarding() { return !this.dead && (['alert', 'chase', 'brace'].includes(this.state) || this.state === 'atk' && (this.atk === LV.jab && this.t < .34 || this.atk === LV.shove && this.t < .3)); }
  update(dt) {
    this.base(dt); if (this.dead || this.limp(dt) || this.quiet()) return; const s = this.state, d = this.dist(); this.braceT -= dt;
    if (s === 'chase') {
      const free = token(this) && !this.far(); this.keep(free ? 48 : 70, this.far() ? 76 : free ? 64 : 90);
      /* бегущего навстречу ждёт, присев за щитом: копьё уже смотрит в грудь */
      if (this.braceT <= 0 && !this.far() && d > 62 && d < 168 && (P.vx * -this.face > 100 || P.state === 'roll' && P.vx * -this.face > 0)) { this.set('brace'); snd('ward', this.x, .8); FX.dust(this.x, 4, 8); return; }
      if (!free || P.state === 'downed') return; if (d < 34 && (this.cool < .35 || this.wantBash)) { this.wantBash = false; this.begin(LV.shove); } else if (this.cool <= 0 && d < 80) Math.random() < (this.green ? .8 : .45) ? this.begin(LV.jab) : this.begin(LV.jab, LV.low);
    } else if (s === 'brace') {
      this.vx *= .8; if (this.t < .3) this.face = this.toP(); if (!this.g1 && this.t > .34) { this.g1 = true; const q = this.tip || [this.ox + 40, this.oy - 24]; FX.glint(this.wx(q[0]), this.wy(q[1])); }
      const dx = (P.x - this.x) * this.face; if (this.t > .3 && dx > 0 && dx < 74 && !this.far()) { this.begin(LV.gore); return; } if (this.t > 1.5 || dx < -8) { this.braceT = rnd(3, 6); this.cool = .25; this.set('chase'); }
    } else if (s === 'spring') { if (this.t < .3) this.vx = -this.face * 120; else this.vx *= .85; this.lift = this.t < .3 ? -Math.sin(this.t / .3 * Math.PI) * 6 : 0; if (this.t > .52) this.rest(.1, .5); }
    else if (s === 'atk') {
      const a = this.atk; this.attackTick(a); if (this.state !== 'atk') return; if (a === LV.gore && this.t < .1) FX.dust(this.x, 1, 5, 20); if (this.follow(84)) return;
      if (this.over()) { if (a === LV.shove && Math.abs(this.x - this.face * 40 - this.home) < 220) { this.set('spring'); FX.dust(this.x, 4); return; } this.braceT = Math.max(this.braceT, a === LV.gore ? 3 : .6); this.rest(.35, .95); }
    }
  }
  stance() { return this.aware ? L_IDLE : L_REST; }
}

/* ---------- болотник: ждёт под водой, хватает и тянет к себе ---------- */
const BG = {
  claw: { anim: 'bClaw', near: 27, from: .685, to: .79, glint: .32, reach: 50, dmg: 18, stam: 28, push: 110, dash: [.56, .7, 130], cut: 44, link: .92 },
  back: { anim: 'bBack', near: 30, from: .415, to: .52, glint: .1, reach: 52, dmg: 16, stam: 26, push: 130, dash: [.3, .44, 120], cut: -34, link: 9 },
  /* хватка: щит не спасёт, а перекат спасёт. Поймал — подтянул и бьёт с двух рук */
  grab: { anim: 'bGrab', near: 26, from: .755, to: .88, glint: .28, reach: 62, dmg: 7, stam: 0, push: -150, unblock: true, parry: false, dash: [.62, .8, 170], reachy: true, cut: 0, link: 9, on: (f, r) => { if (r === 'hit' && P.state !== 'die') { f.hooked = true; snd('splash', f.x, .7); } } },
  maul: { anim: 'bMaul', near: 24, from: .645, to: .76, glint: .2, reach: 46, dmg: 27, stam: 42, push: 170, fell: true, big: true, slam: .69, plant: .66, cut: 62, link: 9 },
  slam: { anim: 'bSlam', near: 30, from: .885, to: .99, glint: .42, reach: 50, dmg: 28, stam: 46, push: 170, fell: true, big: true, slam: .92, plant: .9, dash: [.7, .88, 120], reachy: true, cut: 70, link: 9 },
};
class Bog extends Wild {
  constructor(x, o = {}) { super('bog', x, 'bog', Object.assign({ hpMax: 88, souls: 62, speed: 24, poiseMax: 24, r: 9, mid: 24, sight: 130, voice: 'gurgle', deathVoice: 'gurgle', alertT: .66, acts: { alert: 'bAlert', rise: 'bRise' }, steps: { sa: 2.6, sb: 2.4, sway: 2, lift: 2.8, limp: true } }, o)); if (o.hide !== false) { this.state = 'sleep'; this.peek = true; this.sink = this.deep = o.deep || 27; } }
  own() { return 'b'; }
  called() { if (this.state === 'sleep') this.emerge(); else super.called(); }
  emerge() { this.set('rise'); this.aware = true; this.face = this.toP(); snd('gurgle', this.x, 1.2); snd('splash', this.x, .7); FX.splash(this.x); FX.dust(this.x, 6, 12); }
  update(dt) {
    this.base(dt); if (this.dead || this.limp(dt)) { if (this.sink) this.sink = Math.max(0, this.sink - 90 * dt); return; } const s = this.state, d = this.dist();
    if (s === 'sleep') { this.vx = 0; this.face = Math.sin(G.t * .3 + this.home) > 0 ? 1 : -1; if (Math.random() < dt * 1.1) snd('plash', this.x, .3); if (d < 52 && !this.far() && P.state !== 'die') this.emerge(); return; }
    if (s === 'rise') { this.sink = this.deep * (1 - smooth(clamp((this.t - .12) / .7, 0, 1))); if (this.t < .9 && Math.random() < .5) part(this.x + rnd(-10, 10), this.y - rnd(4, 22), rnd(-16, 16), rnd(-60, 0), rnd(.3, .7), pick(this.dirt || C.sap), { g: 380, wet: true, s: Math.random() < .4 ? 2 : 1 }); if (this.t > 1.2) { this.sink = 0; this.cool = .05; this.set('chase'); } return; }
    if (this.quiet()) return;
    if (s === 'chase') {
      this.keep(36, this.far() ? 62 : 50, .6, .08); if (this.cool > 0 || !token(this) || this.far() || P.state === 'downed') return; if (d < 66) { const r = Math.random(), guard = P.state === 'block' ? .3 : 0; r < .34 + guard ? this.begin(BG.grab) : r < .72 ? this.begin(BG.claw, BG.back) : r < .84 ? this.begin(BG.claw) : this.begin(BG.slam); } else if (d < 78 && Math.random() < .03) this.begin(BG.grab);
    } else if (s === 'atk') {
      const a = this.atk; this.attackTick(a); if (this.state !== 'atk') return; if (a === BG.slam && this.boomed && !this.sp) { this.sp = true; FX.splash(this.x + this.face * 40); snd('splash', this.x, .8); }
      if (this.hooked && this.t > .98) { this.hooked = false; this.begin(BG.maul); this.t = .1; return; } if (this.follow(70)) return; if (this.over()) { this.sp = this.hooked = false; this.rest(a === BG.slam || a === BG.maul ? .8 : .4, 1.1); }
    }
  }
  set(s) { super.set(s); if (s !== 'atk') this.hooked = false; }
  stance() { return B_IDLE; }
  stride(p) { p.hy += Math.max(0, -Math.cos(this.ph)) * 1.4; }
}

/* ---------- факельщик: масло издали, факел вблизи, а на поясе — ещё два горшка ---------- */
const TC = {
  swing: { anim: 'tSwing', near: 26, from: .475, to: .57, glint: .18, reach: 46, dmg: 12, stam: 20, push: 90, dash: [.37, .5, 160], reachy: true, cut: 50, hot: .4, link: .7, smear: { t0: .42, t1: .6 }, on: (f, r) => { if (r === 'hit') scorch(1.6); } },
  back: { anim: 'tBack', near: 26, from: .31, to: .4, glint: .07, reach: 45, dmg: 12, stam: 20, push: 110, dash: [.22, .34, 150], cut: -46, hot: .4, link: 9, smear: { t0: .25, t1: .43 }, on: (f, r) => { if (r === 'hit') scorch(1.6); } },
};
class Torcher extends Wild {
  constructor(x, o = {}) { super('torcher', x, 'torcher', Object.assign({ hpMax: 36, souls: 46, speed: 66, poiseMax: 7, sight: 230, melee: false, alertT: .6, tossT: rnd(.2, .9), acts: { alert: 'tAlert', toss: 'tToss', spring: 'tHop' }, steps: { sa: 1.4, sb: 3, sway: 1.4, wa: 3 }, breath: 3 }, o)); }
  own() { return 't'; }
  update(dt) {
    this.base(dt); if (this.dead) { this.burnOut(dt); return; } if (this.limp(dt) || this.quiet()) return; const s = this.state, d = this.dist(); this.tossT -= dt;
    if (Math.random() < dt * 9 && this.tip) part(this.wx(this.tip[0]), this.wy(this.tip[1]) - 4, rnd(-8, 8), rnd(-50, -20), rnd(.3, .7), pick(C.ember), { g: -26, glow: true, floor: false });
    if (s === 'chase') {
      const room = Math.abs(this.x - this.home) < 170; this.melee = d < 60; this.keep(room ? 74 : 0, Math.min(150, V.w * .5 - 30), 1); if (P.state === 'downed') return;
      if (d < 50 && this.cool <= 0 && !this.far() && token(this)) { Math.random() < .55 ? this.begin(TC.swing, TC.back) : this.begin(TC.swing); return; }
      if (d < 44 && this.cool > .3 && room && this.hopT !== Math.floor(G.t / 2)) { this.hopT = Math.floor(G.t / 2); this.set('spring'); FX.dust(this.x, 5); snd('step', this.x, 1.5); return; }
      if (this.tossT <= 0 && d > 52 && d < Math.min(210, V.w * .5 + 14)) { this.tossT = rnd(2.2, 3.6); this.vx *= .4; this.set('toss'); snd('fuse', this.x, .5); }
    } else if (s === 'toss') {
      this.vx *= .85; if (this.t < .6) this.face = this.toP(); if (!this.g1 && this.t > .5) { this.g1 = true; FX.glint(this.x - this.face * 8, this.y - 46); }
      if (!this.done && this.t >= .8) { this.done = true; const x = this.x + this.face * 13, y = this.y - 40, tx = clamp(P.x + P.vx * .4, this.x - 215, this.x + 215), dx = tx - x, T = clamp(Math.abs(dx) / 215, .46, .92), g = 620; G.hurls.push({ kind: 'pot', x, y, vx: dx / T, vy: (P.y - 10 - y) / T - g * T / 2, g, t: 0, a: 0, va: this.face * 11, src: this }); snd('swing', this.x, 1.1); }
      if (this.t > 1.18) this.rest(.3, .8);
    } else if (s === 'spring') { this.vx = this.t < .3 ? -this.face * 190 : this.vx * .84; this.lift = this.t < .3 ? -Math.sin(this.t / .3 * Math.PI) * 9 : 0; if (this.t > .5) { this.tossT = Math.min(this.tossT, .1); this.rest(.3, .7); } }
    else if (s === 'atk') { this.attackTick(this.atk); if (this.state !== 'atk') return; if (this.follow(60)) return; if (this.over()) this.rest(.4, 1); }
  }
  /* упал — а горшки на поясе целы. Недолго */
  burnOut(dt) { if (this.popped || this.sunk) return; this.fuse = (this.fuse ?? 1) - dt; if (!this.hiss) { this.hiss = true; snd('fuse', this.x, 1.2); } if (Math.random() < .8) part(this.x + rnd(-6, 6), this.y - rnd(4, 12), rnd(-40, 40), rnd(-120, -30), rnd(.15, .4), pick(C.ember), { g: 120, glow: true, floor: false }); if (this.fuse <= 0) { this.popped = true; burst(this.x, this.y, 1.9); this.t = Math.max(this.t, 1.2); this.gone = this.apart || this.gone; } }
  hurt(o) { const r = super.hurt(o); if (this.burnT > 0 && this.dead) this.fuse = .3; return r; }
  stance() { return mixPose(T_IDLE, T_RUN, this.run = lerp(this.run || 0, smooth((Math.abs(this.vx) - 40) / 24) * (Math.sign(this.vx) === this.face ? 1 : 0), .14)); }
  trim(p, s) { if (s === 'toss' && this.t > .14 && this.t < .8) p.item = 'pot'; }
}

/* ---------- берсерк: не останавливается, пока не выдохнется ---------- */
const BZ = {
  one: { anim: 'zOne', near: 32, from: .495, to: .59, glint: .24, reach: 57, dmg: 18, stam: 26, push: 80, dash: [.38, .52, 210], reachy: true, cut: 52, link: .64, smear: { t0: .42, t1: .6 } },
  two: { anim: 'zTwo', near: 32, from: .275, to: .38, glint: .05, reach: 60, dmg: 17, stam: 26, push: 80, dash: [.17, .3, 210], reachy: true, cut: 50, link: .46, smear2: { t0: .2, t1: .4 } },
  cross: { anim: 'zCross', near: 32, from: .475, to: .58, glint: .16, reach: 60, dmg: 27, stam: 42, push: 150, dash: [.36, .5, 220], reachy: true, big: true, cut: 64, slam: .5, plant: .5, link: 9, smear: { t0: .41, t1: .6 }, smear2: { t0: .41, t1: .6 } },
  leap: { anim: 'zLeap', near: 34, from: .895, to: 1, glint: .44, reach: 58, dmg: 29, stam: 46, push: 170, dash: [.56, .9, 260], reachy: true, hop: [.55, .92, 26], big: true, fell: true, cut: 66, slam: .92, plant: .93, link: 9, smear: { t0: .84, t1: 1.02 }, smear2: { t0: .84, t1: 1.02 } },
  twin: { spin: 'twin', anim: '', hits: [{ from: .475, to: .55, k: .8 }, { from: .655, to: .72, k: .8, side: -1 }, { from: .825, to: .89, k: .8 }, { from: 1.05, to: 1.13, k: 1.1 }], from: .475, to: 1.13, glint: .2, reach: 53, near: 22, dmg: 19, stam: 28, push: 120, dash: [.46, 1.1, 130], big: true, cut: 6, link: 9 },
};
class Berserk extends Wild {
  constructor(x, o = {}) { super('berserk', x, 'berserk', Object.assign({ hpMax: 124, souls: 130, speed: 72, poiseMax: 24, r: 9, mid: 25, sight: 200, gore: C.blood, voice: 'roarS', alertT: 1, leapT: rnd(.6, 2), wind: 3, acts: { alert: 'zAlert', pant: 'zPant', howl: 'zHowl' }, steps: { sa: 3, sb: 3, sway: 1.8 }, breath: 3.2 }, o)); }
  own() { return 'z'; }
  think() { const r = Math.random(); return this.mad ? r < .3 ? [BZ.one, BZ.two, BZ.cross] : r < .5 ? [BZ.one, BZ.two, BZ.one, BZ.two, BZ.cross] : r < .75 ? [BZ.twin] : [BZ.one, BZ.two] : r < .4 ? [BZ.one, BZ.two] : r < .75 ? [BZ.one, BZ.two, BZ.cross] : r < .88 ? [BZ.cross] : [BZ.twin]; }
  update(dt) {
    this.base(dt); if (this.dead || this.limp(dt) || this.quiet()) return; const s = this.state, d = this.dist(); this.leapT -= dt;
    if (!this.mad && this.hp < this.hpMax * .5 && (s === 'chase' || s === 'pant')) { this.mad = true; this.plan = []; this.vx = 0; this.speed *= 1.25; this.poise = this.poiseMax = 34; this.set('howl'); return; }
    if (s === 'howl') { this.vx *= .8; if (!this.done && this.t > .56) { this.done = true; snd('roarS', this.x, 1.2); shake(3); FX.ring(this.x, this.y - 40, 60, '#d8b090', .4, .8); FX.embers(this.x, this.y - 40, 10, 60); } if (this.t > 1.24) { this.wind = 5; this.rest(0, .1); } }
    else if (s === 'pant') { this.vx = this.t < .34 && d < 48 ? -this.face * 74 : this.vx * .85; if (this.t < .3) this.face = this.toP(); if (Math.floor(this.t / .5) !== Math.floor((this.t - dt) / .5)) snd('pant', this.x, .8); if (this.t > (this.mad ? 1.35 : 1.7)) { this.wind = this.mad ? 5 : 3; this.rest(.05, .3); } }
    else if (s === 'chase') {
      const free = token(this) && !this.far(); this.keep(free ? 32 : 60, this.far() ? 60 : free ? 46 : 84, .6, .13); if (this.cool > 0 || !free || P.state === 'downed') return;
      if (d < 62) this.begin(...this.think()); else if (d > 84 && d < 170 && this.leapT <= 0) { this.leapT = rnd(3, 5.5); this.begin(BZ.leap); }
    } else if (s === 'atk') {
      const a = this.atk; if (this.mad) this.t += dt * .16; this.attackTick(a); if (this.state !== 'atk') return;
      if (a.spin) { if (this.t > .44 && this.t < 1.12) { FX.dust(this.x, 1, 10, 40); if (Math.floor(this.t / .17) !== Math.floor((this.t - dt) / .17)) snd('swing2', this.x, .7); } } else if (a === BZ.leap && this.t > .55 && !this.up) { this.up = true; snd('roarS', this.x, .6); FX.dust(this.x, 8, 8, 60); }
      if (this.follow(76)) { this.wind--; return; } if (this.over(a === BZ.cross || a.spin ? .9 : .94)) { this.up = false; this.wind -= a.big ? 2 : 1; this.lift = 0; if (this.wind <= 0) this.set('pant'); else this.rest(this.mad ? .05 : .2, this.mad ? .35 : .7); }
    }
  }
  hurt(o) { if (this.state === 'pant') o = { ...o, dmg: Math.round(o.dmg * 1.25) }; return super.hurt(o); }
  stance() { return mixPose(Z_IDLE, Z_RUN, this.run = lerp(this.run || 0, smooth((Math.abs(this.vx) - 44) / 26) * (Math.sign(this.vx) === this.face ? 1 : 0), .14)); }
  trim(p) { p.oa ??= lerp(p.wa, -30, .5); if (this.mad && !this.dead) p.jaw = Math.max(p.jaw, .35 + Math.sin(G.t * 9) * .1); }
}

/* ---------- плакальщица: держится вдали, крик сушит силы, а мёртвые от него встают ---------- */
const WL = { dash: { anim: 'wDash', near: 0, from: .595, to: .86, glint: .3, reach: 26, back: -16, dmg: 19, stam: 26, push: 90, dash: [.58, .82, 430], through: true, cut: 2, link: 9 } };
class Wail extends Wild {
  constructor(x, o = {}) { super('wail', x, 'wail', Object.assign({ hpMax: 52, souls: 84, speed: 52, poiseMax: 9, r: 8, mid: 26, sight: 220, melee: false, fly: true, gore: ramp('#2a2836 #5a5570 #a8a4c4'), voice: 'sob', deathVoice: 'shriek', alertT: .64, fade: 1, screamT: rnd(.5, 1.5), raises: 2, acts: { alert: 'wAlertW', scream: 'wScream', raise: 'wRaise' }, breath: 1.4 }, o)); }
  own() { return 'w'; }
  floor(x) { return super.floor(x) - (this.dead || this.state === 'down' ? 0 : 7 + Math.sin(G.t * 2.1 + this.home) * 2.4); }
  stepAway() { const k = Math.random() < .6 ? -this.toP() : this.toP(), to = P.x - k * -rnd(88, 124); this.x = clamp(to, this.lo + 4, this.hi - 4); if (Math.abs(this.x - P.x) < 60) this.x = clamp(P.x + (this.x < P.x ? 1 : -1) * 100, this.lo + 4, this.hi - 4); this.face = this.toP(); }
  update(dt) {
    this.base(dt); if (this.dead) return; this.away = this.fade < .4; if (this.limp(dt)) { if (this.state === 'chase' && !this.split()) this.set('veil'); return; } if (this.quiet()) { if (this.state === 'idle' && Math.random() < dt * .22) snd('sob', this.x, .6); return; } const s = this.state, d = this.dist(); this.screamT -= dt;
    if (s === 'veil') { this.vx *= .8; if (!this.done && this.t >= .24) { this.done = true; this.wisps(); this.stepAway(); this.wisps(); snd('sob', this.x, .5); } this.fade = this.t < .24 ? 1 - this.t / .24 : clamp((this.t - .34) / .3, 0, 1); if (this.t > .66) { this.fade = 1; this.rest(.15, .6); } return; }
    if (s === 'chase') {
      this.keep(88, 116, 1, .08); if (this.cool > 0 || P.state === 'downed') return; const body = this.raises > 0 && G.fallen.find(q => Math.abs(q.x - this.x) < 210 && !(DEEP && Math.abs((q.on || 0) + this.y) > 60) && G.t - q.t > 1.6);
      if (body && Math.random() < .7) { this.body = body; this.set('raise'); snd('sob', this.x, 1.1); } else if (this.screamT <= 0 && d < 130) { this.screamT = rnd(4, 6.5); this.set('scream'); snd('sob', this.x, 1); } else if (d < 124 && token(this) && !this.far()) this.begin({ ...WL.dash, dash: [.58, .84, clamp((d + 78) / .26, 330, 760)] }); else this.cool = .3;
    } else if (s === 'scream') {
      this.vx = lerp(this.vx, this.t < .6 && d > 78 ? this.face * 60 : 0, .1); if (this.t < .6) this.face = this.toP(); if (!this.g1 && this.t > .28) { this.g1 = true; FX.glint(this.x + this.face * 4, this.y - 38, true); }
      if (this.t > .68 && this.t < 1.5) {
        if (!this.done) { this.done = true; snd('shriek', this.x, 1.1); shake(2.4); this.ringT = 0; } this.ringT -= dt; if (this.ringT <= 0) { this.ringT = .15; FX.ring(this.x + this.face * 4, this.y - 38, 104, '#b9b2dc', .5, .9); shake(1); }
        /* крик вытягивает силы и отталкивает; кто не ушёл — оглохнет */
        if (d < 100 && Math.abs(P.y - this.y) < 80 && P.inv <= 0 && P.state !== 'die') { P.st -= 66 * dt; P.stLock = Math.max(P.stLock, .5); P.vx -= this.toP() * -120 * dt; G.redness = Math.max(G.redness, .16); if (!this.bit && this.t > .8) { this.bit = true; strikePlayer({ dmg: 9, stam: 0, x: this.x, push: 60, unblock: true, cut: 0, src: this }); } }
      }
      if (this.t > 2) { this.bit = false; this.rest(.4, 1); }
    } else if (s === 'raise') {
      this.vx *= .85; const q = this.body; this.face = Math.sign(q.x - this.x) || this.face; if (Math.random() < .6) part(q.x + rnd(-12, 12), ground(q.x) - rnd(2, 8), rnd(-8, 8), rnd(-60, -16), rnd(.4, .9), pick(this.gore), { g: -20, glow: true, floor: false });
      if (!this.done && this.t > 1.18) { this.done = true; this.raises--; G.fallen = G.fallen.filter(o => o !== q); const f = new Draugr(q.x, { helm: q.helm, look: q.look, on: q.on, hpMax: 34, souls: 6 }); f.raised = f.aware = true; f.set('rise'); f.face = f.toP(); G.foes.push(f); lamp(q.x, ground(q.x) - 16, 90, '#a8a0e0', .4); FX.dust(q.x, 14, 14, 50); snd('groan', q.x, 1.2); shout(f, 'Восстал', this.gore[2]); }
      if (this.t > 1.8) this.rest(.6, 1.2);
    } else if (s === 'atk') { this.attackTick(this.atk); if (this.state !== 'atk') return; if (this.t > .58 && this.t < .84) this.wisps(1); if (this.over(.92)) { this.face = this.toP(); this.rest(.7, 1.5); } }
  }
  wisps(n = 14) { for (let i = 0; i < n; i++) part(this.x + rnd(-8, 8), this.y - rnd(4, 46), rnd(-24, 24), rnd(-40, 10), rnd(.3, .8), pick(this.gore), { g: -14, drag: 1.6, floor: false, s: Math.random() < .4 ? 2 : 1 }); }
  parried() { super.parried(); this.stunDur = 2.4; }
  stance() { return this.aware ? W_FLOAT : { ...W_FLOAT, nod: W_FLOAT.nod + 14, hdy: W_FLOAT.hdy + 1.4 }; }
  stride(p) { p.f1y = p.f2y = 0; p.f1x = W_FLOAT.f1x - this.vx * this.face * .05; p.f2x = W_FLOAT.f2x - this.vx * this.face * .05; p.ln += this.vx * this.face * .1; }
}

/* ---------- тролль моста ---------- */
const MT = {
  smash: { anim: 'mSmash', near: 66, from: 1.215, to: 1.32, glint: .7, reach: 136, dmg: 38, stam: 62, push: 190, dash: [1, 1.2, 160], reachy: true, big: true, fell: true, slam: 1.25, plant: 1.24, cut: 70, link: 9 },
  sweep: { anim: 'mSweep', near: 66, from: .845, to: .95, glint: .36, reach: 132, dmg: 28, stam: 50, push: 200, dash: [.7, .88, 130], big: true, low: true, cut: -6, link: 1.3 },
  kick: { anim: 'mKick', near: 28, from: .595, to: .71, glint: .2, reach: 58, dmg: 19, stam: 48, push: 280, parry: false, dash: [.48, .64, 110], big: true, cut: 0, link: 9 },
};
class MossTroll extends Wild {
  constructor(x, o = {}) { super('mosstroll', x, 'mosstroll', Object.assign({ hpMax: 430, souls: 460, speed: 32, poiseMax: 84, r: 19, mid: 47, sight: 210, heavyBody: true, whole: true, huge: true, title: 'Тролль моста', gore: C.sap, voice: 'growlB', deathVoice: 'roar', alertT: 1.5, slow: 1.35, dims: [312, 206, 142, 180], throwT: 2.4, lying: 2.7, leash: 420, acts: { alert: 'mAlert', hurl: 'mThrow', reel: 'mReel', getup: 'mRise' }, breath: 1.3, melee: true }, o)); }
  thump(x) { snd('stompB', x, .6); shake(1); FX.dust(x, 3, 10); }
  parried() { this.poise -= 46; this.vx = -this.face * 60; this.plan = []; if (this.poise <= 0) { this.poise = this.poiseMax; this.kneel(); } else { this.set('reel'); snd('stompB', this.x, 1.1); FX.dust(this.x, 8, 14, 50); } }
  kneel() { this.lift = 0; this.set('stun'); this.stunDur = 2.7; this.vx = 0; this.plan = []; snd('slam', this.x, .6); snd('growlB', this.x); shake(4); FX.dust(this.x, 14, 22, 70); }
  hurt(o) {
    if (this.dead) return 'none'; const w = o.w || 1, wasStun = this.state === 'stun'; this.hp -= Math.round(o.dmg * (wasStun && !o.crit ? 1.25 : 1)); this.flash = FLASH; this.bar = 4; this.lastDmg = (this.dmgT > G.t - 1.2 ? this.lastDmg || 0 : 0) + o.dmg; this.dmgT = G.t; if (this.hp <= 0) { this.die(o); return 'kill'; }
    if (!this.aware) { this.aware = true; this.alarm(); if (this.state === 'idle') this.set('alert'); } this.jolt(o.dir, .3 + w * .2, o.cut); if (o.crit) { this.set('reel'); this.vx = o.dir * 40; return 'hit'; }
    if (!wasStun) { this.poise -= o.poise * (o.crash ? 1.25 : 1); if (this.poise <= 0) { this.poise = this.poiseMax; this.kneel(); shout(this, 'Сбит на колено', C.gold[2]); } } return 'hit';
  }
  update(dt) {
    this.base(dt); if (this.dead) { if (this.t > 1.86 && !this.fallen) { this.fallen = true; snd('slam', this.x); shake(6); kick(0, 5); FX.dust(this.x, 24, 34, 90); } return; } const s = this.state, d = this.dist(); this.throwT -= dt;
    if (s === 'alert' && !this.done && this.t > .56) { this.done = true; snd('roar', this.x, .7); shake(3.4); } if (s === 'stun') { this.vx = 0; if (this.t > this.stunDur) this.set('getup'); return; } if (s === 'getup') { if (this.t > .7) this.rest(.1, .3); return; } if (s === 'reel') { this.vx *= .9; if (this.t > .76) this.rest(.1, .4); return; } if (this.quiet()) return;
    if (s === 'chase') {
      this.keep(38, 98, .4, .06); if (this.cool > 0 || P.state === 'downed') return; const r = Math.random(), low = P.air ? 0 : 1;
      if (d < 58) this.begin(r < .55 ? MT.kick : r < .8 ? MT.sweep : MT.smash); else if (d < 124) r < .5 * low ? this.begin(MT.sweep, ...(this.hp < this.hpMax * .5 ? [MT.smash] : [])) : this.begin(MT.smash); else if (d > 144 && d < 290 && this.throwT <= 0) { this.throwT = rnd(4, 6); this.set('hurl'); }
    } else if (s === 'hurl') {
      this.vx *= .85; if (this.t < 1.05) this.face = this.toP(); if (!this.g1 && this.t > .34) { this.g1 = true; snd('rubble', this.x, .8); FX.stone(this.x + this.face * 26, this.y, 9, 70); }
      if (!this.done && this.t >= 1.2) { this.done = true; const x = this.x + this.face * 38, y = this.y - 78, dx = P.x + P.vx * .3 - x, T = clamp(Math.abs(dx) / 270, .4, .95), g = 560; G.hurls.push({ kind: 'rock', x, y, vx: dx / T, vy: (P.y - 14 - y) / T - g * T / 2, g, t: 0, a: 0, va: this.face * 7, src: this, seed: Math.random() * 40 | 0 }); snd('swing2', this.x, 1.2); }
      if (this.t > 1.88) this.rest(.3, .8);
    } else if (s === 'atk') {
      const a = this.atk; this.attackTick(a); if (this.state !== 'atk') return;
      if (a === MT.smash && this.boomed && !this.wv) { this.wv = true; const x = this.x + this.face * 118; shake(5); kick(0, 6); snd('slam', x, .9); lamp(x, ground(x) - 8, 90, '#d8d2b8', .16); FX.stone(x, ground(x), 14, 120); FX.dust(x, 16, 20, 90); G.waves.push({ x: x + 8 * this.face, dir: this.face, t: .25, hot: false, free: true }); }
      if (a === MT.sweep && this.t > .74 && this.t < .94) FX.dust(this.x + this.face * lerp(-50, 112, (this.t - .74) / .2), 2, 6, 40);
      if (this.follow(130)) return; if (this.over()) { this.wv = false; this.rest(.3, .9); }
    }
  }
  limpNow() { return this.dead || this.state === 'stun'; } limpKey() { return this.dead ? 'die' : 'stun'; }
  limpPose() { if (this.dead) return sample('mDie', this.t); const p = sample('mStun', Math.min(this.t, 2.45)), k = smooth((this.t - .5) * 2); p.ln += Math.sin(G.t * 3) * 1.2 * k; p.nod += Math.sin(G.t * 3 - .8) * 5 * k; return p; }
  stance() { return M_IDLE; }
  trim(p, s) { if (s === 'hurl' && this.t > .46 && this.t < 1.2) p.rock = true; }
}

/* ---------- вепрь ---------- */
const VP = {
  gore: { anim: 'vGore', near: 14, from: .355, to: .47, glint: .12, reach: 38, dmg: 18, stam: 30, push: 130, dash: [.3, .42, 190], cut: -60, fell: true, link: .6 },
  hook: { anim: 'vHook', near: 14, from: .32, to: .44, glint: .1, reach: 40, dmg: 16, stam: 28, push: 110, dash: [.26, .38, 160], cut: 56, link: 9 },
};
/* один кадр любого вепря: перетекание позы, отдача, разворот, опора под копытами, шея на пружине */
function hogFrame(f, p, key, dur) {
  const k = f.k, slow = f.slow || 1; p = f.flow(p, key, flowPose, dur * slow); const j = f.joltNow(); if (j) p = wolfJolt(p, j * (k > 2 ? .7 : 1));
  if (f.pf !== f.face) { if (f.pf) f.turnT = G.ft; f.pf = f.face; } const u = 1 - (G.ft - (f.turnT ?? -9)) / (.16 * slow); if (u > 0 && u <= 1) p = wolfTurn(p, u);
  p = { ...p }; if (f.steelHit) steelPose(f, p);
  feelOf(f, p); f.plantFeet(p, f.face, LEGS4); const r = Math.sqrt(k), [ox, oy, N] = f.spring(f.x * f.face + p.cx * k, f.y + p.cy * k, p.rot, 3 * r); p.nl += clamp(ox * .5 / k, -1.6, 1.6); p.na += oy * 2 / r; p.hd = f.steady(N, p.hd + (ox * 3 + oy * 2) / r, k > 2 ? 1 : 4); p.lag = clamp(f.vx * f.face / 30, -3, 6);
  p.tread = p.rot || f.lift || Math.abs(ground(f.x) - f.y) >= 1 ? null : v => clamp(-treadAt(f.x + v * f.face) - f.y, -7, 7); f.lastP = p;
  { const [dx, dy] = p.rot ? [0, 0] : boarPhase(p, k); f.rx = f.ox + dx; f.ry = f.oy + dy; } const sim = { tail: f.loc(f.tail) }, m = drawBoar(f.buf.clear(), f.rx, f.ry, p, f.look, sim); f.root = m.root; f.tip = m.nose; f.head = m.head; f.body = m.body; f.eyes = f.dead && f.t > .1 ? [] : m.eyes; f.finish();
  f.stand(p, k, 4, ['h1x', 'h2x', 'f1x', 'f2x'], sim, (b, y, q, s) => drawBoar(b, f.ox, y, q, f.look, s));
}
class Boar extends Wild {
  constructor(x, o = {}) { super('boar', x, null, Object.assign({ hpMax: 78, souls: 64, speed: 46, poiseMax: 16, r: 14, mid: 17, sight: 170, gore: C.blood, voice: 'grunt', deathVoice: 'squeal', dims: [140, 92, 70, 74], look: 'wood', k: 1, alertT: .62, rushT: 0 }, o)); this.tail = new Chain(2.4 * this.k, { ...VTAIL, rest: [...VTAIL.rest] }); this.root = [this.ox - 19, this.oy - 17]; this.cyc = v => cycBoar(v, this.k); }
  simCloth(dt) { if (this.jk) { this.jt += dt; if (this.jt > .45) this.jk = 0; } const q = this.lastP || V_IDLE; this.tail.rest = VTAIL.rest.map((r, i) => r + q.tl * (1 - i * .13) + Math.sin(G.t * 5 + this.home) * (this.dead ? 0 : 7) * (i + 1) / 4); this.tail.step(this.wx(this.root[0]), this.wy(this.root[1]), this.face, (q.rot || 0) * RAD, dt); }
  /* во что врезался на разгоне: край, тупик, телега, валун */
  wall(x) { return x <= this.lo + 6 || x >= this.hi - 6 || !!(this.sm && this.sm.crash); }
  update(dt) {
    this.base(dt); if (this.dead || this.limp(dt) || this.quiet()) return; const s = this.state, d = this.dist(); this.rushT -= dt;
    if (s === 'chase') {
      const wide = this.rushT < .8; this.keep(wide ? 84 : 26, wide ? 150 : 46, 1, .08); if (this.cool > 0 || this.far() || P.state === 'downed' || !token(this)) return;
      if (d < 46) Math.random() < .5 ? this.begin(VP.gore, VP.hook) : this.begin(VP.gore); else if (this.rushT <= 0 && d > 58 && d < 230) { this.set('paw'); snd('grunt', this.x); }
    } else if (s === 'paw') {
      this.vx *= .8; if (this.t < .6) this.face = this.toP(); const n = this.t > .53 ? 2 : this.t > .22 ? 1 : 0; if (n > (this.dug | 0)) { this.dug = n; FX.dust(this.x + this.face * 8, 7, 5, 50); snd('stone', this.x, .35); } if (!this.g1 && this.t > .62) { this.g1 = true; FX.glint(this.x + this.face * 30, this.y - 14); }
      if (this.t > .9) { this.dug = 0; this.set('rush'); snd('squeal', this.x); FX.dust(this.x - this.face * 12, 9, 8, 70); this.runTo = this.x + this.face * (d + 96); this.hit = false; }
    } else if (s === 'rush') {
      this.vx = lerp(this.vx, this.face * 262, .16); if (Math.floor(this.t / .1) !== Math.floor((this.t - dt) / .1)) { FX.dust(this.x - this.face * 14, 3, 6, 40); snd('stompB', this.x, .4); } const dx = (P.x - this.x) * this.face;
      if (!this.hit && this.t > .06 && dx > -14 && dx < 32 && Math.abs(P.y - this.y) < 30) { const r = strikePlayer({ dmg: 24, stam: 46, x: this.x, push: 230, parry: true, fell: true, cut: -40, src: this }); if (this.state !== 'rush') return; if (r === 'block' || r === 'broken') { this.hit = true; this.set('crash'); this.vx = -this.face * 90; snd('kick', this.x); return; } if (r !== 'dodge' && r !== 'none') this.hit = true; }
      if (this.wall(this.x + this.face * 20)) { this.set('crash'); this.vx = -this.face * 120; snd('slam', this.x, .7); snd('squeal', this.x); shake(4); kick(this.face * 4, 2); FX.dust(this.x + this.face * 16, 14, 10, 80); FX.stone(this.x + this.face * 18, this.y - 12, 8, 90); return; }
      if ((this.x - this.runTo) * this.face > 0 || this.t > 1.5) { this.set('skid'); }
    } else if (s === 'skid') { this.vx *= Math.exp(-5.4 * dt); if (Math.random() < .7) FX.dust(this.x + this.face * 14, 2, 5, 40); if (this.t > .58) { this.rushT = rnd(1.6, 3.4); this.rest(.2, .7); } }
    else if (s === 'crash') { this.vx *= Math.exp(-6 * dt); if (this.t > 1.9) { this.rushT = rnd(1.4, 3); this.rest(.1, .5); } }
    else if (s === 'atk') { this.attackTick(this.atk); if (this.state !== 'atk') return; if (this.follow(58)) return; if (this.over()) { this.rushT = Math.min(this.rushT, rnd(.4, 1.6)); this.rest(.4, 1); } }
  }
  stunned() { return super.stunned() || this.state === 'crash' && this.t > .3; }
  limpNow() { return this.dead || ['down', 'impaled', 'stun', 'hurt'].includes(this.state); }
  draw() {
    const s = this.state, t = this.t; let p, key = s, dur = .1;
    if (this.dead) { if (!this.back) p = sample('vDie', t * 1.1); else if (this.alt > 0 && !this.hitG) { p = sample('vFlung', t); p.rot = -t * 420; } else p = sample('vLie', t - (this.hitT || 0)); key += !!this.hitG; dur = .04; }
    else if (s === 'down') { if (this.alt > 0 && !this.hitG) { p = sample('vFlung', t); p.rot = -t * 420; } else if (this.lieT < this.lieFor) p = sample('vLie', this.lieT); else p = sample('vGetup', this.lieT - this.lieFor); key += this.alt > 0 && !this.hitG ? 0 : this.lieT < this.lieFor ? 1 : 2; dur = .05; }
    else if (s === 'impaled') { p = sample('vPinned', t); p.px += Math.sin(t * 46) * Math.max(0, .5 - t) * 2; dur = .03; }
    else if (s === 'hurt') { p = sample('vHurt', t * (.56 / Math.max(.3, this.hurtDur || .5))); dur = .03; }
    else if (s === 'stun' || s === 'crash') { p = sample(s === 'stun' ? 'vStun' : 'vCrash', t); if (t > .5) { const w = Math.sin(G.t * 3 + this.home); p.hd += w * 6; p.na += Math.cos(G.t * 3 + this.home) * 4; p.cx += w * .8; } dur = .03; }
    else if (s === 'atk') { p = sample(this.atk.anim, t); key += this.atk.anim; dur = .06; } else if (s === 'paw') p = sample('vPaw', t); else if (s === 'skid') { p = sample('vSkid', t); dur = .05; } else if (s === 'alert') p = sample('vAlert', t);
    else if (s === 'rush') { p = t < .2 ? sample('vBolt', t) : { ...V_RUSH }; dur = .06; if (t > .08) boarGait(p, this.ph, this.vx, this.k); }
    else {
      p = { ...(this.aware ? V_LOW : V_IDLE) }; const q = G.t + this.home * 1.7, b = Math.sin(q * (this.aware ? 4 : 2)); p.cy += b * .5; p.na += b * 1.2 + (this.gaze || 0) * .3; if (!this.aware) { const c = Math.floor(q / 3.1), u = q / 3.1 - c, h = hash2(c, this.home | 0, 5); if (h < .7) { const z = smooth(clamp(Math.min(u, 1 - u) * 5, 0, 1)); for (const n in V_DIG) p[n] = lerp(p[n], V_DIG[n], z); p.na += Math.sin(q * 7) * 3 * z; p.hd += Math.sin(q * 7 + 1) * 4 * z; } else if (u < .14) p.ear += Math.sin(u / .14 * TAU) * .6; }
      if (Math.abs(this.vx) > 6) { key += 'w'; boarGait(p, this.ph, this.vx, this.k); }
    }
    hogFrame(this, p, key, dur);
  }
}

/* ---------- летучие ---------- */
class Winged extends Foe {
  constructor(type, x, o) { super(type, x, null, Object.assign({ fly: true, thru: true, melee: true, sight: 220 }, o)); this.high = o.high || 0; this.lift = -this.high; this.vy = 0; this.y = ground(x) - this.high; }
  floor(x) { return ground(x); }
  /* позвали соседи — снимается с места сама, без стойки тревоги */
  wake() { if (!this.aware) { this.aware = true; this.alarm(); } }
  /* летит к точке с разгоном и торможением: ни рывков, ни поворотов на месте */
  steer(x, y, v, k, dt) { const dx = x - this.x, dy = y - this.y, d = Math.hypot(dx, dy) || 1, s = Math.min(v, d * 3.2), f = 1 - Math.exp(-k * dt); this.vx += (dx / d * s - this.vx) * f; this.vy += (dy / d * s - this.vy) * f; }
  glide(dt) { this.lift = Math.min(0, this.lift + this.vy * dt + (ground(this.x - this.vx * dt) - ground(this.x))); this.y = ground(this.x) + this.lift; }
}
class Corbie extends Winged {
  constructor(x, o = {}) { super('corbie', x, Object.assign({ hpMax: 22, souls: 26, speed: 120, poiseMax: 4, r: 9, mid: 0, gore: ramp('#0b0c10 #1c2028 #6a1c18'), voice: 'caw', deathVoice: 'caw', dims: [120, 110, 58, 56], phi: rnd(TAU), beat: rnd(TAU) }, o)); this.p0 = gorPose({}); this.roost = this.high; }
  aloft() { return !['idle', 'down', 'stun', 'impaled'].includes(this.state) && !this.dead; }
  update(dt) {
    const y0 = this.lift; this.base(dt); if (this.dead || this.limp(dt)) return; const s = this.state, d = this.dist(); if (this.aloft()) { this.lift = y0; this.beat += dt * TAU * (s === 'dive' ? 0 : s === 'aim' ? 4.4 : this.vy < -20 ? 4 : 2.8) * (s === 'chase' && this.vy > 14 ? .35 : 1); }
    if (s === 'idle') { this.vx = 0; if (this.aware || this.sees() || d < 70 && P.state !== 'die') { this.aware = true; this.set('chase'); this.vy = -150; this.vx = -this.toP() * 40; this.cool = rnd(1, 2); snd('caw', this.x); snd('flap', this.x); for (let i = 0; i < 5; i++) part(this.x + rnd(-6, 6), this.y - 4, rnd(-30, 30), rnd(-30, 20), rnd(.7, 1.6), this.gore[1], { g: 30, drag: 1.4 }); } return; }
    if (s === 'chase') {
      if (P.state === 'die') { this.steer(this.home, ground(this.home) - 170, 90, 2, dt); this.glide(dt); return; }
      /* кружит восьмёркой над головой, лицом по ходу */
      this.phi += dt * 1.25; const tx = clamp(P.x + Math.cos(this.phi) * 92, this.lo - 60, this.hi + 60), ty = Math.min(P.y, ground(P.x)) - 92 + Math.sin(this.phi * 2) * 13; this.steer(tx, ty, this.speed, 2.6, dt); if (Math.abs(this.vx) > 14) this.face = Math.sign(this.vx);
      if (this.cool <= 0 && d > 46 && d < 130 && P.state !== 'downed' && this.lift < -50 && token(this) && !G.foes.some(f => f !== this && f.type === 'corbie' && ['aim', 'dive'].includes(f.state))) { this.set('aim'); snd('caw', this.x, 1.2); }
    } else if (s === 'aim') { this.face = this.toP(); this.steer(this.x - this.face * 14, this.y - 16, 46, 5, dt); if (!this.g1 && this.t > .3) { this.g1 = true; FX.glint(this.x + this.face * 13, this.y - 8); } if (this.t > .58) { this.set('dive'); const dx = P.x + P.vx * .16 - this.x, dy = P.y - 20 - this.y, l = Math.hypot(dx, dy) || 1, v = 330; this.vx = dx / l * v; this.vy = dy / l * v; this.face = Math.sign(dx) || this.face; snd('swing2', this.x, .9); } }
    else if (s === 'dive') {
      if (!this.done && Math.abs(P.x - this.x) < Math.max(17, bladeOut(this)) && this.y > P.y - 48 && this.y < P.y + 2) { const r = strikePlayer({ dmg: 13, stam: 18, x: this.x - this.face * 24, push: 60, parry: true, cut: 60, src: this }); if (this.state !== 'dive') return; if (r === 'hit') { const n = Math.min(60, Math.round(G.embers * .12)); if (n > 4) { G.embers -= n; this.bag = (this.bag || 0) + n; this.souls += n; FX.text(P.x, P.y - 60, '−' + n, C.ember[2]); shout(this, 'Украл угли', C.gold[1]); } } if (r !== 'dodge' && r !== 'none') { this.done = true; this.vx *= -.3; this.vy = -120; } }
      if (this.t > .16 && this.lift > -13 || this.t > .9 || this.done) { this.vy = -Math.abs(this.vy) * .5 - 60; this.vx *= .8; this.cool = rnd(1.4, 2.8); this.phi = Math.atan2(0, this.vx) + .4; this.set('chase'); FX.dust(this.x, 3, 8, 30); snd('flap', this.x); }
    }
    if (this.state !== 'idle') this.glide(dt); if (this.lift > -8) this.lift = -8;
  }
  tumble(o, v) { this.alt = Math.max(1, -this.lift); this.fell(o, v, 40); this.lieFor = 1; }
  parried() { this.tumble(-this.face, 110); this.lieFor = 1.7; this.open = true; }
  stunned() { return this.state === 'down' && this.open && this.alt <= 0; }
  set(s) { super.set(s); if (s !== 'down') this.open = false; if (s === 'chase' && this.lift > -10 && this.aware) { this.lift = -10; this.vy = -140; snd('flap', this.x); } }
  die(o) { this.alt = Math.max(this.alt, -this.lift, .5); super.die({ ...o, crit: false, w: 1 }); this.back = true; this.vx = o.dir * 60; for (let i = 0; i < 12; i++) part(this.x + rnd(-8, 8), this.y + rnd(-8, 8), rnd(-50, 50), rnd(-60, 10), rnd(.8, 1.9), this.gore[i & 1], { g: 36, drag: 1.6, leaf: true }); }
  simCloth(dt) { if (this.jk) { this.jt += dt; if (this.jt > .45) this.jk = 0; } }
  draw() {
    const s = this.state, t = this.t, v = Math.hypot(this.vx, this.vy); let p, dur = .14;
    if (this.dead || s === 'down') { const air = this.alt > 0 && !this.hitG; if (air) { p = gorPose({ up: .5 + Math.sin(t * 17) * .3, tip: -30, tilt: -20 - t * 260, caw: .8, legs: .6, lid: this.dead ? 0 : 1 }); dur = .03; } else { const up = s === 'down' ? clamp((this.lieT - this.lieFor) * 3, 0, 1) : 0, q = this.dead ? 0 : Math.sin(G.t * 13) * .24; p = gorPose({ open: .8, up: -.2 + q, tip: 20 + q * 60, bend: q, tilt: 8, dy: 6, hd: 26, ny: 7, caw: this.dead ? .3 : .5, fan: .8, lid: this.dead ? 0 : 1 }); if (up) p = mixGor(p, gorPose({ up: .8, tilt: -30, caw: 1 }), up); dur = .06; } }
    else if (s === 'impaled') { p = gorPose({ open: .7, up: -.5, tip: 26, tilt: -30, caw: 1, legs: .8, dy: 2 }); dur = .04; }
    else if (s === 'idle') { const q = G.t + this.home, c = Math.floor(q / 1.9), u = q / 1.9 - c, h = hash2(c, this.home | 0, 4), w = Math.sin(clamp(u * 1.6, 0, 1) * Math.PI); p = gorPose({ open: 0, stand: 1, tilt: -24, fan: 0, puff: .3 + Math.sin(q * 2) * .2 }); if (h < .3) { p.hd += 56 * w; p.ny += 9 * w; p.nx += 1.6 * w; p.tilt += 8 * w; } else if (h < .5) { p.caw = w; p.hd -= 12 * w; } else if (h < .75) p.hd += (h < .62 ? 16 : -14) * w; }
    else if (s === 'aim') { p = gorFlap(gorPose({ tilt: -34, legs: smooth(t * 3), caw: clamp(1.4 - t * 2.4, 0, 1), fan: 1, hd: 14, nx: -1 }), this.beat); }
    else if (s === 'dive') { p = mixGor(gorPose({ up: .9, tip: -20, tilt: -20, fan: 1, legs: .3 }), gorPose({ fold: 1, tilt: clamp(Math.atan2(this.vy, Math.abs(this.vx)) / RAD, 10, 70), nx: 2, fan: 0, legs: smooth((t - .2) * 5) }), smooth(t * 8)); dur = .05; }
    else { const sail = this.vy > 14 ? 1 : 0; this.sail = lerp(this.sail || 0, sail, .08); p = gorFlap(gorPose({ tilt: clamp(this.vy * .16 - 4, -30, 20), fan: .4, hd: 10, up: this.sail * .16, tip: -12 * this.sail }), this.beat, 1 - this.sail * .85); }
    /* поза перетекает плавно, угол тела не скачет */
    if (this.kq !== s) { this.kq = s; this.q0 = this.p0; this.qT = G.ft; } const u = clamp((G.ft - this.qT) / dur, 0, 1); if (u < 1 && this.q0) p = mixGor(this.q0, p, easeOut(u)); const j = this.joltNow(); if (j) { p.tilt += j * 26; p.nx += j * 3; } this.p0 = p;
    const fx = this.x - rn(this.x), X = this.ox, Y = this.oy; this.rx = this.ox; this.ry = this.oy + (this.aloft() ? 0 : 11); const m = drawGor(this.buf.clear(), X, Y, p); this.eyes = this.dead ? [] : m.eyes; this.head = m.head; this.tip = m.tip; this.finish(); this.cut = 0;
  }
}

/* огонёк: дразнит, уводит к провалу, а коснётся — выпьет силы */
class Wisp extends Winged {
  constructor(x, o = {}) { super('wisp', x, Object.assign({ hpMax: 14, souls: 22, speed: 70, poiseMax: 1, r: 8, mid: 0, high: 34, gore: COLD.slice(1, 4), voice: 'wisp', deathVoice: 'wisp', dims: [100, 110, 50, 54], sight: 170, phi: rnd(TAU), fade: 1, lamp: '#6ff0c8' }, o)); this.flame = new Chain(5, { ...WFLAME }); this.chain = new Chain(2.6, WISPCH); this.hot = this.wide = 0; }
  parried() { shout(this, 'Погас', C.gold[1]); P.st = maxSt(); this.die({ dir: -this.face, w: 1 }); }
  hurt(o) { const r = super.hurt({ ...o, poise: 0 }); if (r === 'hit') { this.set('blink'); this.puffs(8); } return r; }
  die(o) { this.dead = true; this.hp = 0; spill(this.x, this.y + 16, Math.round(this.souls * MOD.embers)); snd('wisp', this.x, 1.3); dropLoot(this); this.puffs(26); lamp(this.x, this.y, 100, '#8ff0c8', .3); FX.ring(this.x, this.y, 34, '#8ff0c8', .3); this.set('die'); this.gone = true; }
  puffs(n) { for (let i = 0; i < n; i++) { const a = rnd(TAU), v = rnd(10, 90); part(this.x + Math.cos(a) * 5, this.y + Math.sin(a) * 5, Math.cos(a) * v, Math.sin(a) * v - 20, rnd(.3, .9), pick(COLD.slice(2)), { g: -40, drag: 2, glow: true, floor: false }); } }
  update(dt) {
    const y0 = this.lift; this.base(dt); if (this.dead) return; this.lift = y0; const s = this.state, d = this.dist(); this.phi += dt; this.away = this.fade < .5; let hot = 0;
    if (s === 'hurt') this.set('chase'); if (s === 'idle') { this.steer(this.home + Math.sin(this.phi * .6) * 34, ground(this.home) - this.high + Math.sin(this.phi * 1.3) * 7, 26, 1.6, dt); if (Math.abs(this.vx) > 4) this.face = Math.sign(this.vx); if (this.aware || this.sees()) { this.aware = true; this.cool = rnd(.6, 1.6); this.set('chase'); snd('wisp', this.x, .7); } }
    else if (s === 'chase') { this.face = this.toP(); const k = Math.sign(this.x - P.x) || 1, tx = clamp(P.x + k * (74 + Math.sin(this.phi * .9) * 18), this.home - 190, this.home + 190); this.steer(tx, P.y - 34 + Math.sin(this.phi * 1.7) * 12, this.speed, 2, dt); if (P.state === 'die' || Math.abs(P.x - this.home) > 300) { this.aware = false; this.set('idle'); } else if (this.cool <= 0 && d < 120 && token(this)) this.set('flare'); }
    else if (s === 'flare') { this.face = this.toP(); this.steer(this.x - this.face * 10, this.y - 8, 24, 4, dt); hot = smooth(this.t / .5); if (!this.g1 && this.t > .28) { this.g1 = true; FX.glint(this.x, this.y - 10); snd('flame', this.x, .5); } if (this.t > .62) { this.set('dart'); const dx = P.x + P.vx * .1 - this.x, dy = P.y - 22 - this.y, l = Math.hypot(dx, dy) || 1; this.vx = dx / l * 300; this.vy = dy / l * 300; snd('swing', this.x, 1.1); } }
    else if (s === 'dart') { hot = 1; if (Math.random() < .9) part(this.x, this.y, rnd(-14, 14), rnd(-20, 10), rnd(.25, .6), pick(COLD.slice(2)), { g: -20, glow: true, floor: false }); if (!this.done && Math.abs(P.x - this.x) < Math.max(15, bladeOut(this)) && this.y > P.y - 46 && this.y < P.y + 2) { const r = strikePlayer({ dmg: 10, stam: 24, x: this.x - this.face * 22, push: 40, parry: true, cut: 0, src: this }); if (this.dead) return; if (r === 'hit') { P.st = Math.max(-6, P.st - 40); P.stLock = 1; FX.text(P.x, P.y - 62, 'Силы уходят', COLD[3]); } if (r !== 'dodge' && r !== 'none') { this.done = true; this.puffs(10); this.set('blink'); return; } } if (this.t > .5) { this.vx *= .6; this.vy = -40; this.cool = rnd(1.6, 3); this.set('chase'); } }
    else if (s === 'blink') { this.vx *= .8; this.vy *= .8; if (!this.done && this.t > .16) { this.done = true; const k = Math.random() < .5 ? 1 : -1; this.x = clamp(P.x + k * rnd(70, 105), this.home - 200, this.home + 200); this.lift = P.y - 36 - ground(this.x); this.puffs(8); this.flame.on = this.chain.on = false; } this.fade = this.t < .16 ? 1 - this.t / .16 : clamp((this.t - .3) / .3, 0, 1); if (this.t > .62) { this.fade = 1; this.cool = rnd(.7, 1.8); this.set('chase'); } }
    this.hot += (hot - this.hot) * Math.min(1, dt * 12); this.wide = this.hot; this.glide(dt); if (this.lift > -15) { this.lift = -15; this.vy = Math.min(0, this.vy); }
  }
  limp() { return false; } limpNow() { return false; }
  simCloth(dt) { if (this.jk) { this.jt += dt; if (this.jt > .45) this.jk = 0; } this.flame.step(this.x, this.y + 5, 1, 0, dt); this.chain.step(this.x, this.y + 9, 1, 0, dt); }
  draw() { const m = c => c.p.map(q => ({ x: this.ox + (q.x - this.x) * this.face, y: this.oy + q.y - this.y })), t = G.t + this.home, bl = (t % 3.3) < .1 ? 0 : 1; this.rx = this.ox; this.ry = this.oy; const o = drawWisp(this.buf.clear(), this.ox, this.oy, { hot: this.hot, wide: this.wide, lid: bl, jaw: Math.max(this.hot, .1 + Math.sin(t * 2.3) * .08), lx: clamp(this.vx * this.face * .02 + .8, -1.6, 2), ly: clamp(this.vy * .02, -1, 1) }, { flame: m(this.flame), chain: m(this.chain) }); this.eyes = o.eyes; this.tip = o.tip; this.finish(); this.cut = 0; }
}

/* ---------- брошенное врагом: горшок с маслом, камень ---------- */
const HURL = {
  pot: { r: 7, hit: { dmg: 10, stam: 24, push: 90, cut: 30 }, land: h => burst(h.x, h.y, 1), trail: h => { if (Math.random() < .8) part(h.x, h.y - 5, rnd(-12, 12), rnd(-30, 0), rnd(.15, .4), pick(C.ember), { glow: true, g: -30, floor: false }); }, art: h => spunArt(Object.assign(h, { buf: WEAPON.pot }), h.a), light: '#ff9a48' },
  rock: { r: 13, hit: { dmg: 27, stam: 52, push: 190, fell: true, cut: 40 }, land: h => { const g = hurlBed(h); snd('stone', h.x, 1.3); snd('stompB', h.x, 1.2); shake(3.4); kick(0, 4); FX.stone(h.x, g, 18, 130); FX.dust(h.x, 12, 14, 70); smite(h.x - 20, h.x + 20, g - 40, g + 3, Math.sign(h.vx), 2.2, null, { from: h.x }); if (Math.abs(P.x - h.x) < 24 && !h.met) strikePlayer({ dmg: 14, stam: 30, x: h.x, push: 120, cut: -50, low: true }); }, art: h => rockSprite((((h.a / RAD / 7.5) | 0) % 48 + 48) % 48) },
};
/* пол под летящим: на ярусах — тот, что прямо под ним */
const hurlBed = h => DEEP ? under(h.x, h.y - 14) : bed(h.x);
function updHurls(dt) {
  for (const h of G.hurls) {
    const K = HURL[h.kind]; if (K.tick) { K.tick(h, dt); continue; } h.t += dt; h.vy += h.g * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.a += h.va * dt; K.trail && K.trail(h);
    if (!h.back && h.t > .06 && Math.abs(h.x - P.x) < Math.max(K.r + 7, bladeOut(h)) && h.y > P.y - 42 - K.r && h.y < P.y + 4) { const r = strikePlayer({ ...K.hit, x: h.x - Math.sign(h.vx) * 24, parry: true, it: h }); if (r === 'parry') { h.back = true; const s = h.src && !h.src.dead ? h.src : null, dx = s ? s.x - h.x : -h.vx, T = clamp(Math.abs(dx) / 300, .3, .8); h.vx = dx / T; h.vy = -h.g * T / 2 - 20; h.va *= -1.6; } else if (r !== 'dodge' && r !== 'none') { h.gone = true; h.met = true; K.land(h); if (r === 'hit' && (K.burn || h.kind === 'pot')) scorch(K.burn || 2); } }
    if (h.back) { const f = G.foes.find(f => foeAlive(f) && Math.abs(f.x - h.x) < f.r + K.r && h.y > f.y - (f.mid || 22) * 2.2); if (f && K.met && f === h.src) { h.gone = true; K.met(h); K.land(h); } else if (f) { h.gone = true; f.hurt({ dmg: h.kind === 'rock' ? 60 : 34, poise: 60, dir: Math.sign(h.vx), heavy: true, w: 2, fell: true, cut: 40 }); impact(f.x, f.y - (f.mid || 22), Math.sign(h.vx), 40, 2); G.jit = f; K.land(h); } }
    if (!h.gone && K.wall && G.inBoss && (h.x < ARENA.x0 + 4 || h.x > ARENA.x1 - 4)) { h.gone = true; K.land(h); }
    if (!h.gone && (h.y >= hurlBed(h) - 3 || DEEP && rockAt(h.x, 2 - h.y))) { h.gone = true; h.y = Math.min(h.y, hurlBed(h)); K.land(h); }
  }
  G.hurls = G.hurls.filter(h => !h.gone && h.t < 5);
}
/* горшок лопнул: пламя достаётся всем. k — сколько масла */
function burst(x, y, k = 1) {
  const bg = DEEP ? under(x, y - 14) : bed(x), g = Math.min(bg, y + 6 > bg - 30 ? bg : y + 6); snd('boom', x, .5 + k * .35); snd('flame', x, .8); shake(1.6 + k * 1.2); kick(0, 2 + k * 2); lamp(x, g - 14, 110 + k * 24, '#ff9a4a', .4); G.bursts.push({ x, y: g - 12, dir: 1, a: -90 * RAD, k: .9 + k * .35, n: 0, max: 20, seed: Math.random() * 99 | 0, c: HOT }); FX.embers(x, g - 10, 16 + k * 12, 110 + k * 30); FX.dust(x, 8, 14, 60, DEEP ? g : undefined); ruffle(x, 70, 13);
  if (!nearPit(x)) G.patches.push({ x, t: 0, a: 0, foul: true, h: DEEP ? -g : undefined });
  for (const f of G.foes) if (foeAlive(f) && Math.abs(f.x - x) < 18 + k * 9 + f.r && Math.abs(f.y - g) < 56) { f.hurt({ dmg: Math.round(16 * k * k), poise: 20 * k, dir: Math.sign(f.x - x) || 1, heavy: k > 1.5, w: 1 + k * .5 }); ignite(f, 1.6); }
  if (k > 1.4 && Math.abs(P.x - x) < 38 && P.y > g - 50) { if (strikePlayer({ dmg: 22, stam: 44, x, push: 170, cut: -60, hot: 1, fell: true }) === 'hit') scorch(1.8); } smite(x - 20 - k * 12, x + 20 + k * 12, g - 50, g + 5, 1, 1 + k * .6, null, { from: x, blast: true });
}
/* одежда занялась: перекат сбивает пламя */
function scorch(s) { if (P.state === 'die' || G.god) return; if (P.soak > 0) { if (!(G.t - (P.hissT ?? -9) < .5)) { P.hissT = G.t; steam(P.x, P.y); } return; } if (MOD.fire < .5) { s *= .5; if (!G.seen.mask) { G.seen.mask = 1; FX.text(P.x, P.y - 62, 'Личина держит жар', C.gold[2]); } } if (!(P.singe > 0)) P.singeA = 0; P.singe = Math.max(P.singe || 0, s); }
function updScorch(dt) {
  if (!MOD.coals) for (const q of G.patches) if (q.foul && q.t > .1 && q.t < 2.4 && Math.abs(P.x - q.x) < 19 && (q.h === undefined ? P.y > ground(q.x) - 12 : Math.abs(P.y + q.h) < 12) && P.inv <= 0) scorch(.9);
  if (!(P.singe > 0)) return; P.singe -= dt; P.singeA = (P.singeA || 0) + dt; if (Math.random() < .5) part(P.x + rnd(-6, 6), P.y - rnd(4, 34), rnd(-10, 10), rnd(-50, -16), rnd(.25, .6), pick(C.ember), { g: -24, glow: true, floor: false });
  if (P.state === 'roll' && P.t > .1) { P.singe = 0; FX.dust(P.x, 8, 9, 30); snd('puff', P.x); if (!G.seen.singe) { G.seen.singe = 1; FX.text(P.x, P.y - 60, 'Сбил пламя!', C.gold[2]); } return; }
  if (P.singeA > .34 / MOD.fire && G.mode === 'play' && P.state !== 'die') { P.singeA = 0; P.hp -= 3; G.redness = Math.max(G.redness, .22); if (P.hp <= 0) killPlayer(-P.face); }
}
function updWilds(dt) { updHurls(dt); updScorch(dt); if (G.fallen.length) G.fallen = G.fallen.filter(q => G.t - q.t < 60); }
function drawHurls(SX, SY) { for (const h of G.hurls) { const K = HURL[h.kind], q = K.art(h); g.drawImage(q, SX(h.x) - (q.width >> 1), SY(h.y) - (q.height >> 1)); if (K.light) addLight(h.x, h.y - 6, 44, K.light, K.lit ?? .9, K.halo ?? .35); } if (P.singe > 0) addLight(P.x, P.y - 20, 58, '#ff8a3a', clamp(P.singe * 2, 0, .9), .32); }
Object.assign(G, { hurls: [], fallen: [] });
