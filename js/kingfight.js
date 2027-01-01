'use strict';
/* Рунный король: бой. Он никогда не бежит: идёт, чертит руну на ходу, и только потом бьёт.
   По руне видно, каким будет удар; ударишь, пока он пишет, — руна сорвётся. */

/* ---------- удары ---------- */
const kgRow = f => snd('lightSwing', f.x, 1);
const KRA = {
  cutA: { anim: 'kgCutA', mute: true, glint: .46, from: .665, to: .76, lo: -4, hi: 99, dmg: 50, stam: 38, push: 120, cut: 34, reach: 80, lock: .56, dash: [[.55, .72, 215]], smear: [.6, .8], next: 1.0, from0: 170, cues: [[.6, kgRow]], rest: [.5, .9] },
  cutB: { anim: 'kgCutB', mute: true, glint: .28, from: .405, to: .49, lo: -4, hi: 97, dmg: 50, stam: 38, push: 120, cut: -52, reach: 80, lock: .34, dash: [[.33, .47, 205]], smear: [.37, .58], next: .8, from0: 170, cues: [[.37, kgRow]], rest: [.5, .9] },
  /* третий удар нарочно медлит: кто нажал заранее, тот открылся */
  cutC: { anim: 'kgCutC', mute: true, glint: .44, from: .575, to: .68, lo: -4, hi: 100, dmg: 70, stam: 52, push: 190, cut: 74, reach: 82, lock: .5, heavy: true, hang: [.5, .72, .12, .52], dash: [[.5, .62, 240]], smear: [.53, .7], cues: [[.54, kgRow], [.6, f => { const x = f.x + f.face * 92; shake(3); FX.sparks(x, ground(x) - 3, f.face, 10); krGlass(x, ground(x) - 4, 8, 90); }]], next: 1.16, rest: [.75, 1.15] },
  wave: { anim: 'kgWave', mute: true, glint: .5, from: .655, to: .72, lo: -4, hi: 97, dmg: 46, stam: 40, push: 150, cut: -60, lock: .58, smear: [.61, .84], cues: [[.62, kgRow], [.7, f => castWave(f, 1.05)]], next: 1.12, from0: 400, rest: [.5, .9] },
  thrust: { anim: 'kgThrust', mute: true, glint: .5, from: .71, to: .86, lo: 4, hi: 121, dmg: 56, stam: 44, push: 170, cut: 2, thrust: true, reach: 104, lock: .64, dash: [[.66, .8, 470]], cues: [[.68, f => { kgRow(f); krGhost(f, .3, .5); }], [.74, f => krGhost(f, .3, .4)]], next: 1.0, from0: 170, rest: [.55, .95] },
  sweep: { anim: 'kgSweep', mute: true, glint: .38, from: .575, to: .7, lo: -8, hi: 110, dmg: 44, stam: 40, push: 130, cut: 6, low: true, reach: 96, lock: .46, dash: [[.5, .62, 170]], smear: [.5, .78], cues: [[.5, kgRow]], rest: [.6, 1] },
  hail: { anim: 'kgThrow', mute: true, glint: .5, from: 9, to: 9, lo: 0, hi: 0, dmg: 0, unblock: true, lock: 0, cues: [[.7, f => f.skyward()]], rest: [.2, .5] },
  slam: { anim: 'kgSlam', mute: true, glint: .7, from: 1.005, to: 1.1, lo: 4, hi: 106, dmg: 76, stam: 70, push: 220, cut: 78, fell: true, heavy: true, reach: 84, lock: .92, hang: [.92, .5, .1, .4], dash: [[.93, 1.04, 200]], smear: [.95, 1.1], cues: [[.96, kgRow], [1.045, f => f.quake()]], next: 1.5, from0: 190, rest: [.6, 1] },
  lift: { anim: 'kgLift', mute: true, glint: .34, from: .455, to: .56, lo: 0, hi: 104, dmg: 52, stam: 46, push: 200, cut: -72, fell: true, heavy: true, lock: .42, dash: [[.42, .56, 180]], smear: [.45, .66], cues: [[.45, kgRow]], next: .86, from0: 190, rest: [.6, 1] },
  /* молот уже наверху: второй удар сразу */
  slam2: { anim: 'kgSlam', t0: .68, mute: true, glint: .74, from: 1.005, to: 1.1, lo: 4, hi: 106, dmg: 76, stam: 70, push: 220, cut: 78, fell: true, heavy: true, reach: 84, lock: .92, dash: [[.93, 1.04, 210]], smear: [.95, 1.1], cues: [[.96, kgRow], [1.045, f => f.quake(1.15)]], rest: [.8, 1.2] },
  bow: { anim: 'kgBow', mute: true, glint: .46, from: 9, to: 9, lo: 0, hi: 0, dmg: 0, lock: 2.16, cues: [[.66, f => castArrow(f)], [1.1, warnAt()], [1.3, f => castArrow(f)], [1.98, warnAt()], [2.225, f => castArrow(f, true)]], rest: [.3, .6] },
  chain: { anim: 'kgChain', mute: true, glint: .34, from: 9, to: 9, lo: 0, hi: 0, dmg: 0, unblock: true, lock: .56, cues: [[.585, f => castChain(f)]], rest: [.7, 1.1] },
  pull: { anim: 'kgPull', mute: true, glint: .62, from: .935, to: 1.03, lo: -4, hi: 98, dmg: 66, stam: 60, push: 190, cut: 74, fell: true, heavy: true, lock: .84, smear: [.88, 1.04], cues: [[.88, kgRow], [.95, f => { const x = f.x + f.face * 90; shake(3.4); FX.sparks(x, ground(x) - 3, f.face, 12); }]], rest: [.7, 1.1] },
  /* лёд: стоит, закрыв глаза, и ждёт удара */
  stance: { anim: 'kgStance', mute: true, glint: 9, from: 9, to: 9, lo: 0, hi: 0, dmg: 0, lock: 9, cues: [[.2, f => { FX.glint(f.x + f.face * 10, f.y - 74, 'cold'); G.glints[G.glints.length - 1].big = true; snd('glint', f.x, .7); }]], rest: [.35, .7] },
  iai: { anim: 'kgIai', mute: true, glint: .1, from: .265, to: .37, lo: -4, hi: 105, dmg: 64, stam: 50, push: 170, cut: -4, reach: 84, lock: .2, dash: [[.2, .32, 420]], smear: [.23, .44], cues: [[.22, kgRow]], rest: [.7, 1.1] },
  ward: { anim: 'kgWard', mute: true, glint: 9, from: 9, to: 9, lo: 0, hi: 0, dmg: 0, lock: 9, rest: [.1, .3] },
  pulse: { anim: 'kgPulse', mute: true, glint: .2, from: 9, to: 9, lo: 0, hi: 0, dmg: 0, lock: 9, cues: [[.45, f => castPulse(f.x, f.y, 70)]], rest: [.3, .6] },
  sow: { anim: 'kgSow', mute: true, glint: 9, from: 9, to: 9, lo: 0, hi: 0, dmg: 0, lock: .4, cues: [[.46, f => f.scatter()]], rest: [0, .1] },
};
for (const k in KRA) KRA[k].id = k;
const KGNEW = { sword: 1, spear: 2, maul: 3, road: 4 };

/* ---------- кольцо рун за спиной ---------- */
const KRING = document.createElement('canvas'); KRING.width = 136; KRING.height = 136;
class RuneKing extends Champion {
  constructor(x, o = {}) {
    super('king', x, 'runeking', Object.assign({ title: 'Рунный король', fell: ['КОРОЛЬ', 'НА КОЛЕНЯХ'], voice: 'kingHm', hpMax: 2400, poiseMax: 150, regen: 6, weak: 1.15, r: 13, mid: 34, tall: 66, pad: 24, souls: 0, eyeC: '#34197a', eyeR: 5, gore: C.ichor, kneelT: [.3, 2.2, 3], recoilT: 1, reelT: 1.2, state: 'back', downText: 'Стойка сбита', shade: 17 }, o), [300, 196, 150, 160]);
    this.L = { ...LOOK.runeking }; Object.assign(this, { arm: null, g: 0, gTo: 0, wr: null, stored: null, ring: 0, ringA: 0, ringN: 4, lit: null, litT: 0, rule: 0, firm: 0, hits: 0, hitT: 9, near: 0, far: 0, said: {}, sayT: -9, parries: 0, calls: 0, dawnT: 0, casts: 0, hx: 0, hy: 0, reads: {} }, o); this.cyc = v => cycOf(v, 1.34); KFX.k = this;
  }
  pace() { return this.state === 'atk' ? [1, 1.05, 1.12][this.phase - 1] : 1; }
  awake() { return !this.dead && !['back'].includes(this.state); }
  shownBar() { return !KF.over && (!this.dead && !['back', 'turn', 'wake'].includes(this.state) || this.state === 'beaten' && this.t < 1.6); }
  immune() { return ['back', 'turn', 'wake', 'wrath', 'out', 'in', 'soar', 'claim', 'hold', 'rip', 'away'].includes(this.state); }
  /* первая встреча ведётся сценой, а не общим порядком: в ночь ничего не сохраняется */
  rouse() { this.set('turn'); }
  say(s, o = {}) { if (o.once) { if (this.said[s]) return false; this.said[s] = 1; } if (G.t - this.sayT < (o.gap ?? 0)) return false; this.sayT = G.t; kingSays(s, o.dur, o.big); return true; }

  /* ---- что значит удар по нему ---- */
  guard(o) {
    const a = this.atk, front = o.dir * this.face < 0;
    /* в покое прямой удар отводит писалом. Открыт, пока чертит, после своего удара и со спины; сильный удар выбивает руку */
    if ((this.state === 'idle' || this.state === 'fend') && front && !o.crit) { if (!o.heavy) return this.fend(o); this.fends = 0; this.poise -= 10; this.set('recoil'); this.recoilT = .55; this.vx = o.dir * 60; snd('foil', this.x, .8); return null; }
    if (this.state !== 'atk') return null;
    if (a === KRA.stance && this.t > .2 && this.t < 1.08) { snd('foil', this.x, .8); FX.sparks(this.x + this.face * 12, this.y - 40, this.face, 10); this.riposteFrom(o); return 'guard'; }
    if (a === KRA.ward && this.t > .12 && this.t < .8 && o.dir * this.face < 0) { FX.ring(this.x + this.face * 20, this.y - 36, 30, '#d2abff', .2); krGlass(this.x + this.face * 22, this.y - 36, 6, 90); this.vx = o.dir * 30; return 'guard'; }
    return null;
  }
  fend(o) {
    const again = G.t - (this.fendT ?? -9) < 1.6; this.fendT = G.t; this.fends = again ? (this.fends | 0) + 1 : 1; this.set('fend'); this.vx = o.dir * 38; const x = this.x + this.face * 18, y = this.y - 46; FX.ring(x, y, 17, '#d2abff', .16); krGlass(x, y, 6, 90); lamp(x, y, 70, '#b98cff', .12); snd('kingArrow', this.x, .35); this.poise -= o.poise * .12;
    if (this.fends === 1) this.say(pick(['Слышно. За версту.', 'Не туда.']), { once: true, gap: 6 }); return 'guard';
  }
  /* отвёл дважды — отвечает: клинок прыгает из писала сам, без руны */
  counter() {
    this.fends = 0; this.wr = null; const p = Math.random(), sw = () => { this.arm = 'rksword'; this.g = Math.max(this.g, .55); this.gTo = 1; this.form = 'sword'; snd('lightGrow', this.x, .8); }; if (this.phase > 1 && p < .34) { this.blink(P.x - P.face * 64, [KRA.iai], .1); return; } if (p > .78) { this.arm = null; this.gTo = 0; this.begin(KRA.pulse); return; } sw(); this.begin(...(this.phase > 1 || p < .4 ? [KRA.cutB, KRA.cutC] : [KRA.cutB]));
  }
  riposteFrom() { this.plan = []; krGhost(this, .5, .5, '#5474c4'); G.slow = Math.max(G.slow, .22); this.blink(P.x - P.face * 62, [KRA.iai], .08); this.say(pick(['Нет.', 'Медленно.']), { gap: 14 }); }
  /* золотая волна героя: успел — поставил круг и вернул */
  wave(q) {
    if (this.dead) return false; if (this.state === 'atk' && this.atk === KRA.ward && this.t > .06 && this.t < .8) { this.fed = true; this.absorb(q); return true; } if (this.immune()) return true;
    const can = ['idle', 'write'].includes(this.state) && (P.x - this.x) * this.face > 0; if (can && Math.random() < [.3, .55, .7][this.phase - 1]) { this.wr = null; this.stored = null; this.arm = null; this.gTo = 0; this.begin(KRA.ward); this.t = .16; this.fed = true; this.absorb(q); return true; } return false;
  }
  absorb(q) { const x = this.x + this.face * 24, y = this.y - 38; snd('runeSet', x, 1.2); FX.ring(x, y, 40, '#ffe9b0', .3); FX.ring(x, y, 28, '#d2abff', .4); lamp(x, y, 130, '#e8c0ff', .26); for (let i = 0; i < 16; i++) part(q.x, y + rnd(-20, 20), -q.dir * rnd(10, 80), rnd(-40, 40), rnd(.2, .5), DAWNC[pick([1, 2, 3])], { g: 0, glow: true, floor: false }); later(.34, () => { if (!this.dead && this.state === 'atk' && this.atk === KRA.ward) { castWave(this, .95, 300); krGhost(this, .3, .4); } }); }
  hurt(o) {
    if (this.dead || this.done9) return 'none'; if (this.state === 'back') this.say('Не так быстро.', { once: true }); const w = this.wr, writing = this.state === 'write' && w && w.u > .12, r = super.hurt(o); if (r !== 'hit') return r; this.hits += o.w >= 1.4 ? 1.6 : 1; this.hitT = 0; if (this.dead) return r;
    if (writing && this.state === 'write' && !(this.firm > 0)) { this.breakRune(o); return r; }
    if (['idle', 'write'].includes(this.state) && this.hits >= (this.phase === 1 ? 4 : 3)) this.slip(); return r;
  }
  /* сорванная руна бьёт по тому, кто её не дописал */
  breakRune(o) {
    const w = this.wr, [x, y] = this.spot(); shatterRune(w.k, x, y, 10); snd('runeBreak', x, 1); this.wr = null; this.stored = null; this.arm = null; this.gTo = 0; this.g = 0; this.plan = []; this.firm = 7; this.poise -= 36; this.hits = 0; G.slow = Math.max(G.slow, .32); shake(3); kick(o.dir * 4, 0); FX.text(x, y - 26, 'Руна сорвана!', C.gold[2]); this.breaks = (this.breaks | 0) + 1; might(MIGHT.parry);
    this.checkPoise(); if (this.state !== 'kneel') { this.set('recoil'); this.recoilT = .95; this.vx = o.dir * 70; } if (this.breaks === 1) later(.6, () => this.say('Не смей.', { gap: 1 })); else if (this.breaks === 3) later(.6, () => this.say('Дай. Мне. Дописать.', { gap: 1 }));
  }
  /* зажали: круг света от себя или шаг сквозь свет */
  slip() { this.hits = 0; this.wr = null; this.stored = null; this.plan = []; if (this.phase === 1 || Math.random() < .45) { this.arm = null; this.gTo = 0; this.begin(KRA.pulse); } else this.blink(P.x + (Math.random() < .5 ? -1 : 1) * rnd(104, 140), null, .1); }
  parried() {
    this.parries++; if (this.g > .3) { const t = this.tip; krGlass(this.x + this.face * 40, this.y - 40, 26, 170); if (t) krGlass(this.wx(t[0]), this.wy(t[1]), 10, 110); snd('runeBreak', this.x, .7); } this.wr = null; this.stored = null; this.arm = null; this.gTo = 0; this.g = 0; this.recoilT = 1.05; super.parried();
    if (this.parries === 1) later(.35, () => this.say('Хм.', { gap: 0, dur: 1.4 })); else if (this.parries === 4) later(.35, () => this.say('Ты и это прочёл?', { gap: 2 }));
  }
  stung() { this.wr = null; if (this.state !== 'kneel') { this.set('recoil'); this.recoilT = .8; } }
  fallen() { this.wr = null; this.stored = null; this.arm = null; this.gTo = 0; this.lift = Math.min(0, this.lift); KFX.chain = null; }
  turning() {
    if (this.phase === 1 && this.hp < this.hpMax * .6 && !this.stunned()) { this.phase = 2; this.reset9('wrath'); return true; }
    if (this.phase === 2 && this.hp < this.hpMax * .27 && !this.stunned()) { this.phase = 3; this.reset9('soar'); this.first3 = true; return true; } return false;
  }
  reset9(s) { this.plan = []; this.wr = this.stored = null; this.arm = null; this.gTo = 0; this.lift = 0; this.poise = this.poiseMax; this.hits = 0; KFX.chain = null; this.set(s); }

  /* ---- письмо ---- */
  /* где висит руна: перед лицом, на длине руки с писалом */
  spot(i = 0) { return [this.x + this.face * (27 + i * 3), this.y - 52 - i * 24]; }
  write(q) {
    const w = this.wr = { k: q.k, plan: q.plan, u: 0, t: 0, T: [.66, .48, .24][this.phase - 1] * (this.firm > 0 ? .72 : 1) * (q.k === 'dawn' ? 1.8 : 1), set: 0 }; this.set('write'); snd('runeWrite', this.x, .9); this.lit = q.k; this.litT = 3; const n = this.reads[q.k] = (this.reads[q.k] | 0) + 1; w.name = n === 1;
  }
  stepWrite(dt, d) {
    const w = this.wr; if (!w) { this.set('idle'); return; } if (d > 12 && w.u < .6) this.face = this.toP(); const v = d > 66 ? 30 : d < 40 ? 0 : 14; this.vx = lerp(this.vx, this.face * v, 1 - Math.exp(-5 * dt)); w.t += dt; w.u = clamp(w.t / w.T, 0, 1); const [x, y] = this.spot(), q = krTip(w.k, w.u);
    if (Math.random() < dt * (w.echo ? 29 : 70) && w.u < 1) {
      const px = x + (w.fixedInk ? 1 : this.face) * q[0] * 10, py = y + q[1] * 10;
      if (w.echo) part(px, py, rnd(-18, 18), rnd(-24, 12), rnd(.12, .32), KRTONE[3][1], {g: 40, floor: false});
      else krSpark(px, py, rnd(-20, 20), rnd(-20, 30), rnd(.2, .6));
    }
    if (w.u >= 1 && !w.set) {
      w.set = .001; snd('runeSet', x, .8);
      FX.ring(x, y, 24, w.echo ? '#ffdc85' : '#d2abff', .2);
      lamp(x, y, 90, w.echo ? '#ffac48' : '#a878ff', .16);
      if (w.name) { FX.text(x, y - (this.stored ? 40 : 26), KRN[w.k].s, w.echo ? KRTONE[3][2] : KLIT[4]); longer(.7); }
    }
    if (w.set) { w.set += dt; const hold = this.queue ? .05 : [.16, .1, .05][this.phase - 1]; if (w.set > hold) { if (this.queue) { this.stored = { k: w.k, plan: w.plan, t: 0 }; const q = this.queue; this.queue = null; this.write(q); return; } this.fire(w); } }
  }
  /* руна сжимается в кулак, и из писала растёт свет */
  fire(w) { const arm = KRN[w.k].arm; this.wr = null; KFX.fold = { k: w.k, echo: w.echo, x: this.spot()[0], y: this.spot()[1], t: 0, f: this }; if (arm) { this.arm = arm; this.g = 0; this.gTo = 1; snd('lightGrow', this.x, .9); } else { this.arm = null; this.gTo = 0; } this.form = w.k; if (w.k === 'dawn') { this.set('soar'); return; } this.begin(...w.plan); }
  begin(...plan) { super.begin(...plan); }
  start(a) { super.start(a); if (a.t0) this.t = a.t0; if (a === KRA.stance || a === KRA.ward) this.face = this.toP(); }
  /* удар дошёл до конца: вторая написанная руна загорается сразу */
  after(a) {
    if (a === KRA.sow && this.stored === null && this.next2) { const q = this.next2; this.next2 = null; this.fire(q); return; }
    if (this.stored && !this.dead) { const q = this.stored; this.stored = null; if (this.dist() > 190 && q.k !== 'bow' && q.k !== 'hail' && q.k !== 'road') { this.fireAt = q; this.blink(P.x + (this.x > P.x ? 1 : -1) * 78, null, .06); return; } this.fire(q); return; }
    super.after(a); this.linger = 1.1; const k = [1, .78, .55][this.phase - 1]; this.cool *= k; if (G.t - this.sayT > 16 && Math.random() < .25 && P.state !== 'die') this.say(pick(['Встань. Дай рассмотреть.', 'Ты читаешь по слогам.', 'Дальше там одно слово.', 'Ты дрожишь. Это не от холода.']));
  }

  /* ---- особые руны ---- */
  skyward() { const s = this.tip ? [this.wx(this.tip[0]), this.wy(this.tip[1])] : [this.x, this.y - 90]; this.arm = null; this.gTo = 0; this.g = 0; KFX.arr.push({ x: s[0], y: s[1], vx: this.face * 120, vy: -900, t: 0, up: 1, hit: true }); snd('kingArrow', this.x, 1.2); shake(2); const n = [5, 6, 8][this.phase - 1], live = () => !this.dead && (G.fall || LAND.id === 'throne' && G.inBoss && KFX.k === this); for (let i = 0; i < n; i++) later(.2 + i * .26, () => { if (!live()) return; castHail(i % 3 === 2 ? P.x + P.vx * .5 + rnd(-10, 10) : P.x + P.vx * .22, .86); if (this.phase === 3) castHail(P.x + (i & 1 ? 1 : -1) * rnd(40, 70), .95); }); later(.2 + n * .26 + .3, () => { if (live()) { castHail(P.x + P.vx * .3, 1.05, 1.35); } }); }
  quake(k = 1) { const x = this.x + this.face * 88, y = ground(x); slamAt(this, x, 1.05 * k, 16); krGlass(x, y - 6, 18, 170); lamp(x, y - 12, 150, '#a878ff', .3); FX.ring(x, y - 6, 60, '#d2abff', .3, .3); snd('mineBoom', x, .6); castQuake(x + this.face * 14, this.face, k); castQuake(x - this.face * 14, -this.face, k); }
  caught() { if (this.state === 'atk' && this.atk === KRA.chain) { this.start(KRA.pull); } }
  scatter() { const n = [3, 4, 5][this.phase - 1]; for (let i = 0; i < n; i++) castSeed(P.x + (i - (n - 1) / 2) * 44 + rnd(-8, 8), .75 + i * .08); snd('runeSet', this.x, .6); }
  /* шаг сквозь свет: был здесь — стал там */
  blink(x, plan, wait = .12) { const lo = ARENA.x0 + this.pad, hi = ARENA.x1 - this.pad; x = clamp(x, lo, hi); if (Math.abs(x - P.x) < 46) x = clamp(P.x + (Math.sign(x - P.x) || 1) * 62, lo, hi); if (Math.abs(x - P.x) < 40) x = clamp(P.x - (Math.sign(x - P.x) || 1) * 70, lo, hi); this.to = { x, plan, wait }; this.lift = 0; this.vx = 0; this.set('out'); snd('kingBlink', this.x, .9); krGhost(this, .45, .6); }

  /* ---- выбор ---- */
  choose(d) {
    const A = KRA, ph = this.phase, p = Math.random(), L = [], add = (w, k, ...n) => L.push([k, w, n]); this.rule++;
    /* первые четыре руны всегда одни и те же: их и учат */
    if (ph === 1 && this.rule <= 4) return [null, { k: 'sword', plan: [A.cutA, A.cutB, A.cutC] }, { k: 'spear', plan: [A.thrust] }, { k: 'maul', plan: [A.slam] }, { k: 'road', plan: [A.wave] }][this.rule];
    const S3 = p < .5 ? [A.cutA, A.cutB, A.cutC] : p < .78 ? [A.cutA, A.cutB, A.wave] : [A.cutA, A.cutC], SP = p < .45 ? [A.thrust, A.sweep] : p < .7 && ph > 1 ? [A.thrust, A.thrust] : [A.thrust], ML = ph > 1 && p < .6 ? [A.slam, A.lift, A.slam2] : [A.slam], RD = ph === 1 ? [A.wave] : p < .55 ? [A.wave, A.wave] : [A.wave, A.wave, A.wave];
    if (d < 58) { add(3, 'sword', ...S3); add(1.7, 'maul', ...ML); add(1.1, 'spear', ...SP); if (ph > 1) { add(1.7, 'ice', A.stance); add(.9, 'seed', A.sow); } }
    else if (d < 122) { add(2.6, 'sword', ...S3); add(2.3, 'spear', ...SP); add(1.7, 'maul', ...ML); add(1, 'road', ...RD); if (ph > 1) { add(1.7, 'need', A.chain); add(1.1, 'ice', A.stance); add(.7, 'hail', A.hail); add(.7, 'seed', A.sow); } }
    else { add(2.4, 'spear', ...SP); add(2.4, 'road', ...RD); if (ph > 1) { add(2.6, 'bow', A.bow); add(2, 'hail', A.hail); add(d < 176 ? 1.9 : 0, 'need', A.chain); add(1.2, 'seed', A.sow); } else add(.8, 'sword', ...S3); }
    for (const q of L) if (q[0] === this.lastK) q[1] *= .25; let s = L.reduce((n, q) => n + q[1], 0) * Math.random(); const q = L.find(q => (s -= q[1]) <= 0) || L[0]; return { k: q[0], plan: q[2] };
  }
  decide(d) {
    /* раз в полминуты последней части — рассвет */
    if (this.phase === 3 && this.dawnT <= 0) { this.write({ k: 'dawn', plan: [] }); return; }
    /* вплотную не пишет: сперва шаг сквозь свет */ if (d < 58 && this.rule > 3 && Math.random() < [.4, .6, .75][this.phase - 1] && G.t - (this.awayT ?? -9) > 2.4) { this.awayT = G.t; this.blink(P.x + (this.x > P.x ? 1 : -1) * rnd(112, 146), null, .08); return; }
    const q = this.choose(d); this.lastK = q.k; if (KRN[q.k].arm && KRN[q.k].arm === this.arm && this.g > .6 && this.phase > 1 && Math.random() < .5) { this.form = q.k; this.linger = 0; this.lit = q.k; this.litT = 1; this.begin(...q.plan); return; }
    /* со второй части — две руны подряд */
    if (this.phase > 1 && Math.random() < (this.phase === 2 ? .5 : .72)) { let b = this.choose(d), n = 0; while ((b.k === q.k || b.k === 'ice' || b.k === 'seed') && n++ < 9) b = this.choose(d); if (b.k !== q.k) { this.lastK = b.k; this.queue = b; } } if (this.queue) { /* первой висит та, что ударит второй */ const b = this.queue; this.queue = { k: q.k, plan: q.plan }; this.write(b); } else this.write(q);
  }

  /* ---- каждый миг ---- */
  mood(dt) {
    this.firm -= dt; this.hitT += dt; this.litT -= dt; this.dawnT -= dt; if (this.hitT > 1.1) this.hits = Math.max(0, this.hits - dt * 3); this.g += clamp(this.gTo - this.g, -dt / .22, dt / .17); if (this.gTo < .5 && this.g <= .02) this.arm = null; if (this.linger > 0 && this.state === 'idle' && (this.linger -= dt) <= 0) this.gTo = 0;
    if (this.stored) this.stored.t += dt; const r = ['back', 'turn'].includes(this.state) || this.dead ? 0 : this.state === 'wake' ? smooth((this.t - .4) / 1.5) : 1; this.ring += clamp(r - this.ring, -dt * .8, dt * 1.6); this.ringA += dt * [.34, .62, 1.1][this.phase - 1]; this.ringN = [6, 9, 11][this.phase - 1];
    if (!this.dead && this.state !== 'back') NIGHT.tree += clamp((this.phase === 3 ? 1 : this.phase === 2 ? .34 : .12) - NIGHT.tree, -dt * .3, dt * .5); if (KFX.fold && (KFX.fold.t += dt) > .17) KFX.fold = null;
  }
  update(dt) { super.update(dt); if (this.state === 'atk' && this.atk === KRA.stance && this.t > 1.08 && this.plan.length) this.plan = []; }
  act(s, dt, d) {
    const F = this.face;
    if (s === 'back' || s === 'hold' || s === 'rip') { this.vx = 0; return; } if (s === 'claim') { this.fade = 1; const to = this.goal ?? this.x, q = to - this.x; this.vx = lerp(this.vx, Math.abs(q) < 3 ? 0 : Math.sign(q) * Math.min(58, Math.abs(q) * 3 + 12), 1 - Math.exp(-6 * dt)); return; } if (s === 'away') { this.vx = lerp(this.vx, this.face * 27, 1 - Math.exp(-3 * dt)); return; }
    if (s === 'turn') { this.vx = 0; if (this.t > .2 && !this.g1) { this.g1 = true; this.face = this.toP(); snd('puff', this.x, .8); snd('swing2', this.x, .4); } return; }
    if (s === 'wake') { this.vx = 0; if (!this.g1 && this.t > .5) { this.g1 = true; snd('runeWrite', this.x, 1); } for (let i = 0; i < 6; i++) if (this.cue === i && this.t > .6 + i * .2) { this.cue++; snd('gem' + (1 + i % 5), this.x, .4); } if (this.cue === 6 && this.t > 2.39) { this.cue++; KF.begin(this); } if (this.t > 3.1) { this.cool = .35; this.set('idle'); } return; }
    if (s === 'write') { this.stepWrite(dt, d); return; }
    if (s === 'fend') { this.vx *= Math.exp(-7 * dt); if (this.fends > 1 && this.t > .14) { this.counter(); return; } if (this.t > .36) { this.cool = Math.min(this.cool, .25); this.set('idle'); } return; }
    if (s === 'out') { this.fade = clamp(1 - this.t / .13, 0, 1); if (this.t > .13 + this.to.wait) { const q = this.to, x0 = this.x; this.x = q.x; this.face = this.toP(); this.y = ground(this.x); this.set('in'); for (let i = 0; i < 12; i++) krSpark(lerp(x0, this.x, i / 11), this.y - rnd(6, 60), (this.x - x0) * .3, rnd(-14, 14), rnd(.15, .4), { g: 0 }); snd('kingBlink', this.x, .6); lamp(this.x, this.y - 30, 110, '#a878ff', .2); } return; }
    if (s === 'in') { this.fade = clamp(this.t / .12, 0, 1); if (this.t > (this.to.plan ? .06 : .26)) { this.fade = 1; const p = this.to.plan; if (this.fireAt) { const q = this.fireAt; this.fireAt = null; this.fire(q); } else if (p) { this.arm = 'rksword'; this.g = Math.max(this.g, .7); this.gTo = 1; this.form = 'ice'; this.begin(...p); } else { this.cool = .1; this.set('idle'); } } return; }
    if (s === 'wrath') { this.wrath(dt, d); return; } if (s === 'soar') { this.soar(dt, d); return; }
    if (s !== 'idle') return; this.fade = 1;
    if (P.state === 'die' || KF.over) { this.vx *= .9; return; } if (d > 10) this.face = this.toP(); this.near = d < 40 ? this.near + dt : Math.max(0, this.near - dt * 2); this.far = d > 210 ? this.far + dt : 0;
    const want = d > 92 ? 1 : d > 62 && this.cool < .2 ? .7 : 0; this.vx = lerp(this.vx, this.face * [34, 38, 46][this.phase - 1] * want, 1 - Math.exp(-5 * dt)); if (this.near > 1.5 && this.phase < 3 && Math.random() < dt * 1.6) { this.near = 0; this.begin(KRA.pulse); return; }
    if (this.cool <= 0 && P.state !== 'downed' && !KFX.pil.length) { if (this.far > 1 && Math.random() < .5) { this.far = 0; if (this.phase > 1 && Math.random() < .5) this.blink(P.x - P.face * 66, [KRA.iai], .14); else this.blink(P.x + (this.x > P.x ? 1 : -1) * 96, null, .12); return; } this.decide(d); }
  }
  /* в рунах было не так */
  wrath(dt, d) {
    this.vx = 0; if (this.t < .3) this.face = this.toP(); const at = (t, f) => { if (this.t > t && this.cue < f[0]) { this.cue = f[0]; f[1](); } };
    at(.02, [1, () => { AU.hush?.(2); clearKing(); clearField(); snd('kingHm', this.x, 1.2); }]); at(.45, [2, () => this.say('Этого в рунах не было.', { gap: 0, dur: 2.2 })]); at(1.7, [3, () => { castPulse(this.x, this.y, 120, { soft: d > 118, dmg: 10, push: 340 }); snd('kingWord', this.x, .8); shake(6); G.glare = Math.max(G.glare || 0, .2); AU.music('king2'); NIGHT.dip = .8; }]); at(1.9, [4, () => { this.ring = 1; for (const k in KRN) krSpark(this.x + rnd(-40, 40), this.y - rnd(20, 90), rnd(-60, 60), rnd(-90, 0), 1); }]); if (this.t > 2.9) { this.cool = 0; this.rule = 9; this.set('idle'); }
  }
  /* рассвет: поднимается над полом, и пол вспыхивает полосами. Стоять можно только в тёмном */
  soar(dt, d) {
    const t = this.t, first = this.first3; this.vx = 0; this.drop = -1100 * dt; if (t < .3) this.face = this.toP(); this.lift = -26 * smooth(clamp((t - .4) / .7, 0, 1)) * (1 - smooth(clamp((t - 5.1) / .4, 0, 1))) + Math.sin(t * 2.4) * 1.6 * smooth((t - 1) / .5) * (1 - smooth((t - 4.8) / .4)); const at = (n, x, f) => { if (t > x && this.cue < n) { this.cue = n; f(); } };
    at(1, .02, () => { KFX.chain = null; if (first) { clearKing(); clearField(); AU.music(null); AU.hush?.(2); this.say('Кто вписал тебя?!', { gap: 0, dur: 2.4, big: true }); } else this.say(pick(['Рассвет — моя руна.', 'Гори.']), { gap: 12 }); snd('kingWord', this.x, first ? 1.1 : .6); });
    at(2, .95, () => { NIGHT.vio = 1; NIGHT.dip = first ? 1 : .5; if (first) { AU.music('king3'); shake(7); FX.ring(this.x, this.y - 50, 200, '#d2abff', .6, .8); G.glare = Math.max(G.glare || 0, .22); } lamp(this.x, this.y - 40, 240, '#a878ff', .5); });
    const o = this.off ??= rnd(0, 58); at(3, 1.2, () => { castPillars(o % 58, 1.05); }); at(4, 2.45, () => { castPillars((o + 29) % 58, .92); }); at(5, 3.55, () => { castPillars((o + 6) % 58, .84); }); at(6, 4.5, () => { castPillars((o + 36) % 58, .78); });
    if (t > 5.55) { this.lift = 0; this.first3 = false; this.off = null; this.dawnT = 21; shake(3); snd('stompB', this.x, .8); FX.dust(this.x, 10, 20, 60); this.cool = 1.25; this.arm = null; this.gTo = 0; this.set('idle'); this.tiredT = 1.2; }
  }
  /* ---- конец: побеждён, но не убит ---- */
  fall(o) { this.dead = true; this.done9 = true; this.plan = []; this.wr = this.stored = this.queue = null; this.arm = null; this.gTo = 0; this.vx = 0; this.lift = Math.min(0, this.lift); G.slow = 1.2; freeze(.28); shake(9); snd('hitBig'); snd('kingWord', this.x, 1.2); AU.music(null); clearField(); clearKing(); this.set('beaten'); this.eye = 1; KF.win?.(this); return 'kill'; }
  dying() { }
  won() { }

  /* ---- рисунок ---- */
  draw() {
    const s = this.state, t = this.t, a = this.atk, ph = this.phase; let p, key = s;
    if (s === 'atk') { p = sample(a.anim, t); key += a.anim; if (a.smear && t > a.smear[0] && t < a.smear[1] && this.g > .5) p.smear = { floor: this.oy + 1 - rn(this.lift), life: .13, c: this.arm || 'rksword' }; if (a === KRA.bow) p.arrow = p.draw > .05; }
    else if (s === 'back') p = sample('kgBack', G.ft % 4.4, true); else if (s === 'turn') { p = t < .24 ? { ...sample('kgBack', 0), ln: -3 * smooth(t / .24), hy: 1.4 * smooth(t / .24) } : mixPose(pose({ ...KG0, ln: 3, hy: 2.6, tw: -.9, nod: 8, bx: -4, by: 8 }), pose(KG0), smooth((t - .24) / .6)); key += t < .24; }
    else if (s === 'wake') p = t < 2.3 ? sample('kgPulse', Math.min(t * .55, .36)) : sample('kgPulse', .36 + (t - 2.3)); else if (s === 'wrath') p = sample('kgWrath', t); else if (s === 'soar') p = t > 5 ? mixPose(sample('kgSoar', 1.4), pose({ ...KG0, ln: 3, hy: 5, nod: 12, f1x: 7, f2x: -7 }), smooth((t - 5) / .4)) : sample('kgSoar', Math.min(t, 1) + (t > 1 ? (t - 1) % 3 : 0) * (t > 1 ? 1 : 0));
    else if (s === 'out') p = sample('kgOut', t); else if (s === 'in') p = sample('kgIn', t); else if (s === 'recoil') p = sample('kgRecoil', t); else if (s === 'fend') p = sample('kgFend', t); else if (s === 'reel') p = sample('kgReel', t); else if (s === 'kneel') p = sample('kgKneel', t);
    else if (s === 'beaten') p = sample('kgBeaten', Math.min(t, 3.4)); else if (s === 'crash') p = sample('kgCrash', Math.min(t, 3.38)); else if (s === 'hold') p = sample('kgHold', t < .5 ? t : .5 + (t - .5) % 2); else if (s === 'rip') p = sample('kgRip', Math.min(t, 1.29));
        else p = { ...sample('kgStand', G.ft % 3.8) };
    if (['idle', 'write', 'claim', 'away'].includes(s) && Math.abs(this.vx) > 4) { key += 'w'; gait(p, this.ph, this.vx, 1.16, { sa: .8, sb: .7, sway: .4, lift: 1.7 }); p.hy *= .6; }
    const T = G.ft, dt = clamp(T - (this.gT ?? 0), 0, .05); this.gT = T; if (this.tiredT > 0) { this.tiredT -= dt; const k = Math.min(1, this.tiredT * 3); p.ln += 3 * k; p.nod += 10 * k; p.hdy += 1.4 * k; p.sy += Math.sin(T * 9) * k; }
    /* рука с писалом ведёт черту: перо в точности там, где кончается написанное */
    const w = s === 'write' && this.wr; this.wk = clamp((this.wk || 0) + (w ? dt / .1 : -dt / .14), 0, 1); if (w) { const q = krTip(w.k, w.u), e = 1 - Math.exp(-34 * dt); this.hx += (27 + q[0] * 10 - this.hx) * (this.wk < .2 ? 1 : e); this.hy += (-52 + q[1] * 10 - this.hy) * (this.wk < .2 ? 1 : e); } if (this.wk > .01) { const c = spineOf(p, this.L.k, false, this.L.bone), k = this.L.k, wa = -16 + (this.hy + 52) * 1.2, ax = (this.hx - 11 * Math.cos(wa * RAD) - c[2]) / k, ay = (this.hy - 11 * Math.sin(wa * RAD) - c[3]) / k, m = smooth(this.wk); p.ax = lerp(p.ax, ax, m); p.ay = lerp(p.ay, ay, m); p.ab = lerp(p.ab, 4, m); p.wa = lerp(p.wa, wa, m); p.tw = lerp(p.tw, .5, m); p.nod = lerp(p.nod, clamp((this.hy + 52) * .5, -6, 6), m); p.bx = lerp(p.bx, 6, m); p.by = lerp(p.by, 9, m); }
    if (s === 'atk' && this.wait > 0 && a.hang && t >= a.hang[0]) { const z = .3, W = T * 60; p.ax += Math.sin(W * 1.3) * z; p.ay += Math.sin(W * 1.7) * z; p.wa += Math.sin(W * 1.1) * z * 2; }
    if (['idle', 'write', 'atk', 'soar', 'wrath', 'wake'].includes(s)) { const to = clamp(Math.atan2(P.y - 34 - (this.y - 58), Math.max(24, (P.x - this.x) * this.face)) / RAD * .4, -10, 12); this.gz += (to - this.gz) * (1 - Math.exp(-5 * dt)); p.nod += this.gz * (s === 'atk' ? .3 : .8); }
    if (p.lid === undefined || p.lid === 1) p.lid = !['beaten', 'crash', 'hold', 'rip'].includes(s) && (G.t + 1.3) % 5.2 < .11 ? 0 : 1; if (this.feel) p.face = this.feel;
    this.L.weapon = this.arm && this.g > .3 && this.arm !== 'rkbow' ? this.arm : 'rkpen'; Object.assign(KGPOS, { x: this.x, y: this.y, f: this.face, arm: this.arm, g: this.arm ? easeOut(this.g) : 0 }); this.paint(p, key);
  }
  /* свет от него самого и от клинка: кладётся до карты света */
  behind() {
    if (this.fade < .1) return; addLight(this.x, this.y - 40, 104, '#a878ff', (.34 + .4 * this.ring) * (this.state === 'back' ? .5 : 1), .1 * this.ring); if (this.arm && this.g > .1 && this.hand && this.tip) for (const u of [.4, .95]) addLight(this.wx(lerp(this.hand[0], this.tip[0], u)), Math.min(-4 + ground(this.x), this.wy(lerp(this.hand[1], this.tip[1], u))), 72, '#b08aff', .8 * this.g, .24);
    const w = this.wr; if (w) { const [x, y] = this.spot(); addLight(x, y, 56, '#a878ff', .9 * w.u, .24); }
  }
  /* кольцо рун стоит за спиной: где король — там его не видно */
  halo(SX, SY) {
    const r0 = this.ring; if (r0 > .02 && !(this.fade < .3) && this.cv) {
      const c = KRING.getContext('2d'), R = 38 + 1.6 * Math.sin(G.ft * 1.3) + (this.phase === 3 ? 4 : 0), keys = Object.keys(KRN), n = this.ringN, cx = 68, cy = 68, oyR = -46, back = 7 * this.face, near = this.wr || this.stored ? 1 : 0; this.ringD = lerp(this.ringD ?? 0, near, .12); const spX = cx + back + this.face * 27, spY = cy - oyR - 52; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, 136, 136); c.globalAlpha = 1;
      for (let i = 0; i < 96; i++) { if (i / 96 > r0) break; const a = -Math.PI / 2 + i / 96 * TAU - this.ringA * .5; if (i % 8 > 5) continue; c.fillStyle = KCSS[i % 8 === 2 ? 4 : 2]; c.fillRect(Math.round(cx + Math.cos(a) * (R - 10)), Math.round(cy + Math.sin(a) * (R - 10)), 1, 1); c.fillStyle = KCSS[1]; c.fillRect(Math.round(cx + Math.cos(-a) * (R + 10)), Math.round(cy + Math.sin(-a) * (R + 10)), 1, 1); }
      for (let i = 0; i < n; i++) { if ((i + .5) / n > r0) break; const k = keys[i], a = -Math.PI / 2 + i / n * TAU + this.ringA, px = cx + Math.cos(a) * R, py = cy + Math.sin(a) * R, on = this.lit === k && this.litT > 0 && !near, dim = 1 - this.ringD * .9 * clamp((34 - Math.hypot(px - spX, py - spY)) / 12, 0, 1), q = krArt(k, on ? 6.6 : 5.4, on ? 2 : 1, 2); c.globalAlpha = (on ? 1 : .92) * dim * (this.state === 'soar' ? .3 : 1); c.drawImage(q, Math.round(px - q.width / 2), Math.round(py - q.height / 2)); } c.globalAlpha = 1;
      if (this.state === 'soar' && this.t > .5) { const k = clamp(Math.min((this.t - .5) * 1.6, (5.5 - this.t) * 3), 0, 1), b = (this.db ||= new Buf(84, 100)).clear(), W = v => (vnoise(v, G.ft * 7, 6310) * 2 - 1) * .45; for (const l of KRN.dawn.l) for (let i = 0; i + 3 < l.length; i += 2) { const x0 = 42 + l[i] * 40, y0 = 50 + l[i + 1] * 44, x1 = 42 + l[i + 2] * 40, y1 = 50 + l[i + 3] * 44, n = 60; for (let j = 0; j <= n * k; j++) { const v = j / n, x = lerp(x0, x1, v) + W(j / 5 + i), y = lerp(y0, y1, v), z = 2.4 + W(j / 3 + i * 7); b.ellipse(x, y, z + 1, z + 1, KLIT[0]); } for (let j = 0; j <= n * k; j++) { const v = j / n; b.ellipse(lerp(x0, x1, v) + W(j / 5 + i), lerp(y0, y1, v), 1.5, 1.5, KLIT[v * n % 9 < 5 ? 3 : 2]); } for (let j = 0; j <= n * k; j++) { const v = j / n; b.set(Math.round(lerp(x0, x1, v) + W(j / 5 + i)), Math.round(lerp(y0, y1, v)), KLIT[5]); } } b.canvas(this.dcv ||= document.createElement('canvas')); c.globalAlpha = .9 * k; c.drawImage(this.dcv, cx - 42, cy - 50 - 6); c.globalAlpha = 1; } c.globalCompositeOperation = 'destination-out'; c.save(); c.translate(cx + back, cy - oyR); c.scale(this.face < 0 ? -1 : 1, 1); c.drawImage(this.cv, -(this.rx ?? this.ox), -(this.ry ?? this.oy)); c.restore(); g.globalAlpha = (this.fade ?? 1) * .95; g.drawImage(KRING, SX(this.x) - 68 - back, SY(this.y + oyR) - 68); g.globalAlpha = 1; krHalo(SX(this.x) - back, SY(this.y + oyR), 64, .06 * r0);
    }
    const w = this.wr; if (w) { const [x, y] = this.spot(), b = (this.wb ||= new Buf(44, 48)).clear(), v = w.echo ? 3 : w.set ? 2 : 1; krInk(b, w.k, 21.5, 23.5, 10, w.u, v); b.canvas(this.wcv ||= document.createElement('canvas'));
      if (w.echo) krHalo(SX(x), SY(y), 24, .12 + .2 * w.u, '#ff9625');
      else krHalo(SX(x), SY(y), 32, .2 + .5 * w.u);
      g.drawImage(this.wcv, SX(x - 22), SY(y - 24)); const q = krTip(w.k, w.u); if (w.u < 1) { g.fillStyle = '#ffffff'; g.fillRect(SX(x + q[0] * 10) - 1, SY(y + q[1] * 10) - 1, 3, 3); krHalo(SX(x + q[0] * 10), SY(y + q[1] * 10), w.echo ? 8 : 14, w.echo ? .38 : .9, w.echo ? '#ffe892' : '#e6ccff'); } }
    if (this.stored) { const q = this.stored, u = easeOut(Math.min(1, q.t * 4)), x = this.x + this.face * lerp(27, 8, u), y = this.y - lerp(52, 92, u) + Math.sin(G.ft * 5) * 1.5; krHalo(SX(x), SY(y), 26, .5); krPut(q.k, SX(x), SY(y), 7, 2); }
    const q = KFX.fold; if (q && q.f === this && this.hand) { const u = smooth(q.t / .17), x = lerp(q.x, this.wx(this.hand[0]), u), y = lerp(q.y, this.wy(this.hand[1]), u); krHalo(SX(x), SY(y), 28, q.echo ? .32 : .8, q.echo ? '#ffa336' : undefined); krPut(q.k, SX(x), SY(y), Math.max(2, Math.round(10 * (1 - u))), q.echo ? 3 : 2); }
    if (this.state === 'atk' && this.atk === KRA.ward && this.t > .08 && this.t < .95) { const k = clamp(Math.min((this.t - .08) * 9, (.95 - this.t) * 6), 0, 1), x = SX(this.x + this.face * 26), y = SY(this.y - 40); g.globalAlpha = k; for (let i = 0; i < 70; i++) { const a = i / 70 * TAU + G.ft * 3; g.fillStyle = KCSS[i % 7 === 0 ? 5 : i & 1 ? 3 : 2]; g.fillRect(farX(x + Math.cos(a) * 10), farY(y + Math.sin(a) * 28), 2, 1); } krPut('ward', x, y, 11, 2); g.globalAlpha = 1; krHalo(x, y, 44, .7 * k); }
    if (this.state === 'atk' && this.atk === KRA.stance && this.t > .2 && this.t < 1.08) { const x = SX(this.x + this.face * 8), y = SY(this.y - 66); krHalo(x, y, 44, .3 + .14 * Math.sin(G.ft * 9), '#6fb4ff'); }
    if (this.state === 'soar' && this.t > .5) krHalo(SX(this.x), SY(ground(this.x) - 72), 100, .2 * clamp(Math.min((this.t - .5) * 1.6, (5.5 - this.t) * 3), 0, 1));
  }
  glim() { return null; }
}


/* ---------- музыка короля ---------- */
/* медленный шаг: низкий хор, колокол и струны; во второй части — барабаны, в третьей поют рога */
const KTUNE = [[0, 62, 4], [4, 69, 4], [8, 70, 3], [11, 69, 1], [12, 65, 4], [16, 63, 4], [20, 62, 2], [22, 60, 2], [24, 61, 8], [32, 62, 4], [36, 69, 4], [40, 74, 3], [43, 72, 1], [44, 70, 4], [48, 69, 3], [51, 67, 1], [52, 65, 4], [56, 61, 4], [60, 62, 4]], KROOT = [38, 38, 34, 38, 39, 38, 33, 33, 38, 38, 34, 31, 29, 34, 33, 38];
function kingSong(a, t, i, lv) {
  const b = a.mus, dt = [.23, .19, .158][lv - 1], s = i % 4, bar = (i >> 2) % 16, R = KROOT[bar], drum = (v, f, d = .3) => { a.o({ at: t, f, f2: 38, d, v, bus: b, echo: .2 }); a.n({ at: t, type: 'lowpass', f: 560, d: .08, v: v * .34, bus: b }); };
  if (s === 0) for (const [m, v] of [[R - 12, .13], [R, .06], [R + 7, .045]]) for (const d of [-7, 6]) a.o({ at: t, w: 'sawtooth', f: M(m), det: d, d: dt * 4.1, a: .08, v, lp: 380 + lv * 60, bus: b });
  if (s === 0) for (const m of [R + 24, R + (R === 38 || R === 33 ? 27 : 28), R + 31]) for (const d of [-10, 0, 9]) a.o({ at: t, w: 'sawtooth', f: M(m) * .995, f2: M(m), ft: .2, det: d, d: dt * 4.3, a: dt * .8, v: .017 + lv * .003, lp: 760 + lv * 140, bus: b, echo: .45 });
  if (i % 16 === 0) for (const [f, v] of [[1, .13], [2.76, .06], [5.4, .03]]) a.o({ at: t, w: 'sine', f: M(50) * f, d: 3.2, a: .003, v, bus: b, echo: .5 });
  { const m = R + 12 + [0, 7, 12, 7][s] + (bar % 4 === 3 && s === 3 ? 1 : 0); a.o({ at: t, w: 'triangle', f: M(m), d: dt * .9, a: .01, v: .05, bus: b, echo: .3 }); if (lv > 1) for (const k of [0, .5]) a.o({ at: t + dt * k, w: 'sawtooth', f: M(m + (k ? 12 : 0)), d: dt * .46, a: .008, v: .034, lp: 1500, bus: b, echo: .16 }); }
  if (s === 0) drum(lv > 1 ? .8 : .5, 92); if (lv > 1 && s === 2) drum(.5, 104); if (lv > 1 && (s === 3 || lv > 2 && s === 1)) drum(.32, 140, .18); if (lv > 1) a.n({ at: t, type: 'highpass', f: 5200, d: .03, v: s & 1 ? .03 : .055, bus: b }); if (lv > 2 && bar % 4 === 3) { drum(.36, 170, .14); a.o({ at: t + dt / 2, f: 160, f2: 44, d: .14, v: .3, bus: b }); }
  const n = KTUNE.find(q => q[0] === i % 64); if (n && (lv > 1 || (i >> 6) % 2)) { const m = n[1] + (lv > 2 ? 0 : 0); for (const d of [-7, 7]) a.o({ at: t, w: 'sawtooth', f: M(m) * .985, f2: M(m), ft: .08, det: d, d: dt * n[2] * .97, a: .05, v: [.026, .042, .056][lv - 1], lp: [700, 1050, 1500][lv - 1], bus: b, echo: .42 }); if (lv > 1) a.o({ at: t, w: 'triangle', f: M(m + 12), d: dt * n[2], a: .06, v: .03, bus: b, echo: .4 }); if (lv > 2) a.o({ at: t, w: 'sawtooth', f: M(m - 12), d: dt * n[2], a: .05, v: .04, lp: 800, bus: b }); }
  return dt;
}
Object.assign(MUSIC, { king1: (a, t, i) => kingSong(a, t, i, 1), king2: (a, t, i) => kingSong(a, t, i, 2), king3: (a, t, i) => kingSong(a, t, i, 3) });
