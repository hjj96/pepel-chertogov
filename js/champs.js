'use strict';
/* Большие бои Старого тракта: Торгрим, ярл под холмом, и вепрь Сэхримнир.
   Облик и движения — в barrow.js, jarl.js, swine.js и deeds.js. Здесь то, как они думают и бьют.
   Правило одно: каждый удар виден заранее, на каждый есть свой ответ (щит, отбив, прыжок, перекат, шаг за спину),
   а после большого удара всегда есть миг, когда можно бить самому. */

Object.assign(G, { graves: [], brands: [] });

/* ---------- общее ---------- */
/* Запись удара: anim или spin; glint — блик; from, to или hits — окно касания; lo, hi — откуда и докуда достаёт;
   lock — после этого мига уже не поворачивается; dash — рывки [с, по, скорость]; hang — замах может зависнуть [миг, вероятность, от, до];
   leap — прыжок [с, по, высота, где встать от героя]; cues — что случается по ходу; next — миг, с которого идёт следующий удар связки */
class Champion extends Actor {
  constructor(id, x, look, o, dims) {
    super(x, look, ...dims); Object.assign(this, { id, home: x, boss: true, flesh: true, type: 'boss', state: 'sleep', face: -1, phase: 1, hot: 0, heart: 0, eye: 0, gz: 0, cool: 1, cuts: 0, lift: 0, cue: 0, bump: 0, wait: 0, plan: [], swept: new Set(), gore: C.ichor, r: 18, mid: 34, pad: 34, souls: 900, hpMax: 800, poiseMax: 110, regen: 4, weak: 1.35, kneelT: [.3, 2.7, 3.3], recoilT: 1, reelT: 1, dieT: 3.2, dmgT: -9, title: '', downText: 'Стойка сбита' }, o);
    this.hp = this.barHp = this.hpMax; this.poise = this.poiseMax; this.x = x; this.y = this.on === undefined ? ground(x) : -this.on;
  }
  set(s) { this.state = s; this.t = 0; this.done = this.g1 = this.b1 = this.sw = false; this.cue = 0; }
  dist() { return Math.abs(P.x - this.x); }
  toP() { return Math.sign(P.x - this.x) || this.face; }
  hold() { }
  stunned() { return this.state === 'kneel' && this.t > this.kneelT[0] && this.t < this.kneelT[1]; }
  /* полоса жизни видна, пока идёт бой */
  shownBar() { return !['sleep', 'wait', 'wake'].includes(this.state) && !(this.dead && this.t > 2.4); }
  /* герой вошёл: первый раз — пробуждение целиком, дальше сразу к делу */
  rouse() { if (!G.taken[this.id + 'Met']) { G.taken[this.id + 'Met'] = 1; this.set('wake'); } else this.greet(); saveGame(); }
  greet() { this.set('roar'); this.brief = true; }
  parried() { this.plan = []; this.lift = 0; this.poise -= 56; this.checkPoise(); if (this.state !== 'kneel') { this.set('recoil'); this.vx = -this.face * 60; FX.dust(this.x, 10, 20, 60); snd('stompB', this.x, 1); } }
  checkPoise() {
    if (this.poise > 0 || ['roar', 'cast', 'die', 'kneel', 'wake'].includes(this.state)) return; this.poise = this.poiseMax; this.plan = []; this.set('kneel'); this.vx = 0; this.fallen?.();
    snd('slam', this.x, .5); snd(this.voice, this.x, .9); shake(4); FX.dust(this.x, 14, 26, 70); FX.text(this.x, this.y - this.tall - 12, this.downText, C.ember[3]);
  }
  hurt(o) {
    if (this.dead) return 'none'; if (this.immune()) return 'immune'; const g = this.guard?.(o); if (g) return g;
    const k = o.crit ? 1 : this.state === 'kneel' ? this.weak : 1, n = Math.round(o.dmg * k); this.hp -= n; this.flash = FLASH; this.jolt(o.dir, .2 + (o.w || 1) * .22, o.cut); this.lastDmg = (this.dmgT > G.t - 1.4 ? this.lastDmg || 0 : 0) + n; this.dmgT = G.t; if (this.state === 'idle') this.cool -= .08;
    if (this.hp <= 0) { this.hp = 0; return this.fall(o); }
    if (o.crit) { this.set('reel'); this.vx = -this.face * 60; } else if (this.state !== 'kneel') this.poise -= o.poise;
    if (this.turning()) return 'hit'; this.checkPoise(); return 'hit';
  }
  immune() { return ['sleep', 'wait', 'wake', 'roar', 'cast'].includes(this.state); }
  turning() { return false; }
  fall() { this.die(); return 'kill'; }
  die() {
    this.dead = true; this.plan = []; this.set('die'); this.vx = 0; G.taken[this.id] = 1; G.bossDead = true; G.mercy = 0; saveGame(); G.slow = 1.1; freeze(.25); shake(9); snd('hitBig'); snd(this.voice, undefined, 1.2); AU.music(null); clearField();
  }
  /* ---- удар ---- */
  begin(...plan) { this.plan = plan; this.start(this.plan.shift()); }
  start(a) { this.atk = a; this.last = a; this.set('atk'); this.swept = new Set(); this.wait = a.hang && Math.random() < a.hang[1] ? rnd(a.hang[2], a.hang[3]) : 0; if (Math.abs(P.x - this.x) > 8) this.face = this.toP(); if (a.growl) snd(this.voice, this.x, a.growl); }
  over() { const a = this.atk; return this.t > (a.end || (a.spin ? VORTEX[a.spin].end : animLen(a.anim)) * .97); }
  strike(dt, d) {
    const a = this.atk; if (this.wait > 0 && this.t > a.hang[0]) { this.wait -= dt; this.t = a.hang[0]; } const t = this.t, hs = a.hits || [a];
    if (t < (a.lock ?? hs[0].from - .36) && d > 10) this.face = this.toP(); const F = this.face;
    if (!this.g1 && t >= a.glint) { this.g1 = true; const q = this.spark(a); FX.glint(q[0], q[1], a.unblock); G.glints[G.glints.length - 1].big = true; }
    const q = a.dash && a.dash.find(q => t > q[0] && t < q[1]); if (q) { const v = q[2] * (a.reach ? clamp((d - a.reach) / 46 + .25, 0, 1.5) : 1); this.vx = v < 0 || a.through || d > this.r + 26 || this.toP() !== F ? F * v : F * Math.min(v, 14); } else this.vx *= Math.exp(-(a.slide || 10) * dt);
    if (a.leap) { const [t0, t1, h, gap] = a.leap; if (t < t0) { this.x0 = this.x; const far = clamp(P.x + P.vx * .22 - F * gap - this.x, -150, 210 * F < 0 ? 0 : 210); this.x1 = clamp(this.x + clamp((P.x + P.vx * .2 - F * gap - this.x) * F, -20, 230) * F, ARENA.x0 + this.pad, ARENA.x1 - this.pad); this.lift = 0; } else if (t < t1) { const u = (t - t0) / (t1 - t0); this.x = lerp(this.x0, this.x1, u * u * (1.6 - .6 * u)); this.lift = -4 * u * (1 - u) * h; this.vx = 0; if (!this.b1) { this.b1 = true; snd('swing2', this.x, 1.1); FX.dust(this.x0, 14, 20, 80); shake(2); } } else this.lift = 0; }
    while (a.cues && this.cue < a.cues.length && t >= a.cues[this.cue][0]) { a.cues[this.cue++][1](this); if (this.state !== 'atk') return; }
    hs.forEach((h, i) => { if (t > h.from - .07 && !(this.sw > i)) { this.sw = i + 1; if (!a.mute) snd(a.thrust ? 'thrust' : 'swing2', this.x, a.thrust ? 1.1 : 1); } });
    for (let i = 0; i < hs.length; i++) {
      const h = hs[i]; if (t < h.from || t > h.to) continue; const lo = h.lo ?? a.lo, hi = h.hi ?? a.hi, side = h.side || 1, A = this.x + F * side * lo, Z = this.x + F * side * hi; smite(Math.min(A, Z), Math.max(A, Z), this.y - 64, this.y + 4, F * side, a.heavy ? 2.4 : 1.8, this.swept);
      if (this.done === true || this.done > i) continue; const dx = (P.x - this.x) * F, u = a.round ? Math.abs(dx) : dx * side; if (u < lo || u > hi || P.y < this.y - this.tall) continue;
      const r = strikePlayer({ dmg: Math.round((h.dmg ?? a.dmg) * (h.k || 1)), stam: a.stam || 30, x: this.x, push: a.push || 170, unblock: a.unblock, parry: !a.unblock, fell: h.fell ?? a.fell, cut: h.cut ?? a.cut, low: a.low, hot: a.hot, src: this }); if (this.state !== 'atk') return; if (r !== 'dodge' && r !== 'none') this.done = hs.length > 1 ? i + 1 : true; if (r === 'hit' || r === 'broken') this.scored?.(a);
    }
    if (this.plan.length && t > (a.next || 9)) { const n = this.plan.shift(); if (d < (n.from0 || 150) && P.state !== 'downed') { const p = this.plan; this.start(n); this.plan = p; return; } this.plan = []; }
    if (this.over()) { this.lift = 0; this.plan = []; this.after(a); }
  }
  after(a) { this.cool = a.rest ? rnd(a.rest[0], a.rest[1]) : rnd(.35, .8); this.set('idle'); }
  spark() { const q = this.tip || [this.ox, this.oy - 60]; return [this.wx(q[0]), this.wy(q[1])]; }
  /* выбор удара: у каждого свой вес, повтор подряд маловероятен */
  draw1(L) { let s = 0; for (const q of L) s += q[1] *= q[0] === this.last ? .28 : 1; s *= Math.random(); for (const q of L) if ((s -= q[1]) <= 0) return q; return L[0]; }
  update(dt) {
    this.t += dt * this.pace(); this.cool -= dt; this.barHp += (this.hp - this.barHp) * Math.min(1, dt * 3); this.poise = Math.min(this.poiseMax, this.poise + dt * this.regen); const s = this.state, d = this.dist();
    this.eye += ((this.awake() ? 1 : 0) - this.eye) * Math.min(1, dt * 6); this.mood?.(dt);
    if (s === 'atk') this.strike(dt, d); else if (s === 'recoil') { this.vx *= Math.exp(-5 * dt); if (this.t > this.recoilT) { this.cool = .2; this.set('idle'); } } else if (s === 'reel') { this.vx *= Math.exp(-4 * dt); if (this.t > this.reelT) { this.cool = .15; this.set('idle'); } } else if (s === 'kneel') { this.vx = 0; if (this.t > this.kneelT[2]) { this.cool = .2; this.set('idle'); } } else if (s === 'die') this.dying(dt); else this.act(s, dt, d);
    if (this.lift < 0 && !['atk', 'wake'].includes(this.state)) { this.drop = (this.drop || 0) + 1100 * dt; this.lift += this.drop * dt; if (this.lift >= 0) { this.lift = 0; shake(5); kick(0, 5); snd('slam', this.x, .8); FX.dust(this.x, 18, 26, 80); } } else this.drop = 0;
    const x = this.bounds(this.x + this.vx * dt, dt); this.ph += Math.abs(x - this.x) * TAU / this.cyc(this.vx) * (Math.sign(this.vx) === this.face ? 1 : -1); this.x = x; this.y = ground(x) + this.lift;
  }
  bounds(x) { return clamp(x, ARENA.x0 + this.pad, ARENA.x1 - this.pad); }
  pace() { return 1; } awake() { return !['sleep'].includes(this.state) && !this.dead; }
  dying(dt) {
    this.vx = 0; const a = this.dieT; if (this.t > a) { this.dis = clamp((this.t - a) / 2.2, 0, 1); if (Math.random() < .9) FX.embers(this.x + rnd(-this.r, this.r), this.y - rnd(this.tall * .8), 2, 40); }
    if (this.t > a + .1 && !this.g1) { this.g1 = true; snd('crumble', this.x); spill(this.x, this.y - 30, this.souls); } if (this.t > a + 1.4 && !this.b1) { this.b1 = true; this.won(); } if (this.dis >= 1) this.gone = true;
  }
  won() { G.inBoss = false; snd('win'); G.banner = { s: this.fell[0] + ' ' + this.fell[1], short: this.fell, c: 'win', t: 0, dur: 5 }; if (this.prize) for (const [i, [id, n]] of this.prize.entries()) G.loot.push({ x: this.x + (i - (this.prize.length - 1) / 2) * 26, h: 0, loot: id, n, t: 0 }); saveGame(); later(4.2, () => { if (!G.inBoss) AU.music('calm'); }); this.farewell?.(); }
  thump(x) { snd('stompB', x, .5); shake(.8); FX.dust(x, 3, 12); }
}
/* всё, что летит, горит и ждёт под плитами, гаснет вместе с хозяином */
function clearField() { G.rocks = []; G.waves = []; G.graves = []; G.brands = []; G.hurls = []; G.patches = []; }

/* ---------- Торгрим, ярл под холмом ---------- */
LOOK.jarlBare = { ...LOOK.jarl, shield: null };
const slamAt = (f, x, k, n = 16) => { shake(3.4 * k); kick(0, 5 * k); snd('slam', x, .8 * k); FX.stone(x, ground(x), n, 110); FX.dust(x, 14, 18, 80); smite(x - 30, x + 30, ground(x) - 60, ground(x) + 4, f.face, 2.6, null, { from: x }); };
const coldWave = (f, x, dir = f.face) => { G.waves.push({ x, dir, t: 0, hot: true, cold: true }); lamp(x, ground(x) - 10, 110, '#7ad0ff', .24); snd('flame', x, .7); };
/* огонь из-под плит: рядом от клинка или следом за героем */
function openGraves(f, kind) {
  const F = f.face, L = kind === 'row' ? Array.from({ length: 9 }, (_, i) => [f.x + F * (54 + i * 37), .5 + i * .085]) : kind === 'both' ? Array.from({ length: 12 }, (_, i) => [f.x + (i & 1 ? 1 : -1) * (54 + (i >> 1) * 40), .55 + (i >> 1) * .1]) : [0, 1, 2, 3].flatMap(i => [[null, .6 + i * .44]]);
  for (const [x, t] of L) if (x === null || x > ARENA.x0 + 6 && x < ARENA.x1 - 6) G.graves.push({ x, t: -t, seed: Math.random() * 50 | 0, w: rnd(.9, 1.12) });
}
const JA = {
  chop: { anim: 'jChop', glint: .52, from: .985, to: 1.1, lo: -8, hi: 140, dmg: 28, stam: 48, push: 190, cut: 66, heavy: true, reach: 82, dash: [[.92, 1.03, 300]], hang: [.86, .35, .16, .42], smear: [.93, 1.13], cues: [[1.05, f => slamAt(f, f.x + f.face * 126, .8, 12)]], rest: [.3, .8] },
  slash: { anim: 'jSlash', glint: .34, from: .765, to: .86, lo: -12, hi: 136, dmg: 21, stam: 38, cut: 48, reach: 80, dash: [[.66, .8, 250]], smear: [.68, .9], next: 1.06, rest: [.4, .9] },
  back: { anim: 'jBack', glint: .16, from: .475, to: .58, lo: -12, hi: 120, dmg: 21, stam: 38, cut: -46, reach: 74, lock: .3, dash: [[.4, .52, 250]], smear: [.42, .64], next: .86, rest: [.35, .8] },
  low: { anim: 'jLow', glint: .46, from: .82, to: .935, lo: -14, hi: 140, dmg: 20, stam: 36, cut: 6, low: true, reach: 80, dash: [[.76, .88, 260]], smear: [.77, 1], cues: [[.84, f => FX.dust(f.x + f.face * 90, 12, 26, 60)]], rest: [.35, .85] },
  bash: { anim: 'jBash', glint: .16, from: .42, to: .53, lo: 0, hi: 70, dmg: 12, stam: 42, push: 230, cut: 0, mute: true, lock: .3, reach: 42, dash: [[.38, .52, 330]], cues: [[.4, f => snd('swing2', f.x, .8)]], next: .72, rest: [.3, .6] },
  lunge: { anim: 'jLunge', glint: .5, from: .82, to: 1, lo: 0, hi: 148, dmg: 28, stam: 48, push: 220, cut: 2, thrust: true, fell: true, reach: 98, dash: [[.76, .93, 760]], hang: [.72, .3, .14, .36], rest: [.45, .95] },
  leap: { anim: 'jLeap', glint: .5, from: 1.33, to: 1.46, lo: -10, hi: 140, dmg: 32, unblock: true, fell: true, cut: 74, heavy: true, lock: .66, leap: [.7, 1.34, 62, 100], smear: [1.28, 1.48], cues: [[1.35, f => { const x = f.x + f.face * 124; slamAt(f, x, 1.3, 22); G.waves.push({ x: x + 8 * f.face, dir: f.face, t: .2, hot: false }); }]], rest: [.6, 1.1], growl: .8 },
  /* двумя руками, синий огонь */
  chop2: { anim: 'j2Chop', glint: .42, from: .82, to: .935, lo: -8, hi: 138, dmg: 30, stam: 52, push: 200, cut: 66, heavy: true, reach: 82, dash: [[.76, .87, 320]], hang: [.7, .4, .14, .4], smear: [.77, .97], cues: [[.88, f => { const x = f.x + f.face * 124; slamAt(f, x, 1); coldWave(f, x + 8 * f.face); }]], rest: [.25, .6] },
  cross: { anim: 'j2Cross', glint: .26, hits: [{ from: .5, to: .59 }, { from: .885, to: .98, cut: -44, hi: 120 }, { from: 1.375, to: 1.48, k: 1.5, fell: true, cut: 64, hi: 146 }], lo: -12, hi: 126, dmg: 17, stam: 34, cut: 46, reach: 78, lock: 1.2, dash: [[.42, .53, 230], [.82, .95, 230], [1.28, 1.42, 280]], smears: [[.42, .62], [.83, 1.05], [1.31, 1.52]], rest: [.4, .85] },
  low2: { anim: 'j2Low', glint: .36, from: .69, to: .805, lo: -14, hi: 138, dmg: 21, stam: 38, cut: 6, low: true, reach: 80, dash: [[.63, .75, 280]], smear: [.64, .87], next: 1.02, rest: [.3, .65] },
  spin: { spin: 'jarl', glint: .36, hits: [{ from: .71, to: .8 }, { from: .83, to: .91, side: -1 }, { from: .945, to: 1.03 }, { from: 1.06, to: 1.14, side: -1 }, { from: 1.18, to: 1.29 }], lo: 0, hi: 108, dmg: 16, stam: 30, cut: 4, lock: .5, dash: [[.56, 1.28, 96]], rest: [.4, .8] },
  lunge2: { anim: 'jLunge2', glint: .5, from: .82, to: 1, lo: 0, hi: 148, dmg: 30, stam: 50, push: 230, cut: 2, thrust: true, fell: true, reach: 98, dash: [[.76, .94, 860]], hang: [.72, .4, .12, .34], cues: [[.84, f => { for (let i = 0; i < 5; i++) G.brands.push({ x: f.x - f.face * i * 22, t: -i * .05, seed: i }); }]], rest: [.35, .75] },
  leap2: { anim: 'jLeap2', glint: .5, from: 1.33, to: 1.46, lo: -10, hi: 140, dmg: 32, unblock: true, fell: true, cut: 74, heavy: true, lock: .66, leap: [.7, 1.34, 66, 100], smear: [1.28, 1.48], cues: [[1.35, f => { const x = f.x + f.face * 124; slamAt(f, x, 1.4, 22); coldWave(f, x + 8 * f.face); coldWave(f, f.x - 14 * f.face, -f.face); }]], rest: [.5, 1], growl: .8 },
  grave: { anim: 'jGrave', glint: .5, from: 9, to: 9, lo: 0, hi: 0, dmg: 0, unblock: true, mute: true, lock: .7, cues: [[.88, f => { const x = f.x + f.face * 26; slamAt(f, x, 1.1, 18); FX.ring(x, ground(x) - 8, 70, '#a8ecec', .34); lamp(x, ground(x) - 14, 170, '#7ad0ff', .4); snd('rumble', x); openGraves(f, f.kind = pick(f.dist() < 60 ? ['both', 'foot'] : ['row', 'row', 'foot'])); }]], rest: [.3, .7], growl: 1.1 },
};
class Torgrim extends Champion {
  constructor(x, o = {}) { super('jarl', x, 'jarl', Object.assign({ title: 'Торгрим, ярл под холмом', fell: ['ТОРГРИМ', 'УПОКОЕН'], voice: 'jarl', hpMax: 1380, poiseMax: 190, r: 22, mid: 36, tall: 92, souls: 1100, eyeC: '#bfe4ff', kneelT: [.3, 2.7, 3.3], recoilT: 1.02, reelT: .98, gore: ramp('#1b2226 #42545a #8fa4a4') }, o), [330, 250, 150, 206]); this.cyc = v => cycOf(v, 2.6); this.lit = 0; this.gap = 84; }
  pace() { return this.state === 'atk' ? this.phase === 2 ? 1.12 : 1.04 : 1; }
  /* поднятый щит держит всё, что спереди: лёгкий удар гаснет, тяжёлый сносит щит в сторону */
  guarding() { const s = this.state, a = this.atk; return this.phase === 1 && !this.thrown && (s === 'idle' && this.cool < 9 || s === 'atk' && (this.t < .3 && a !== JA.leap && a !== JA.back || a === JA.bash && this.t < .6)); }
  guard(o) {
    if (o.crit || !this.guarding() || o.dir !== -this.face) return null; if (o.over) { o.dmg = Math.round(o.dmg * .62); o.poise *= .6; overGuard(this); return null; } this.dmgT = Math.max(this.dmgT, G.t - 1.3);
    if (o.heavy || o.breaks) { this.poise -= o.poise * 1.2; this.hp = Math.max(1, this.hp - Math.round(o.dmg * .4)); this.plan = []; snd('blockBig', this.x); FX.sparks(this.x + this.face * 26, this.y - 40, -o.dir, 18); this.checkPoise(); if (this.state !== 'kneel') { this.set('recoil'); this.vx = o.dir * 70; FX.text(this.x, this.y - this.tall - 12, 'Щит отбит', C.spark[1]); } return 'hit'; }
    this.jolt(o.dir, .35); this.poise -= o.poise * .3; this.vx += o.dir * 26; if (++this.bump >= 2 && this.cool < 1.1 && this.state === 'idle') { this.bump = 0; this.cool = 0; this.wantBash = true; } this.checkPoise(); return 'guard';
  }
  turning() { if (this.phase === 1 && this.hp < this.hpMax * .55) { this.phase = 2; this.plan = []; this.lift = 0; this.set('cast'); this.poise = this.poiseMax; return true; } return false; }
  /* отбитый щит прилетает обратно хозяину */
  rebuke() { if (this.state !== 'cast' || this.dead) return; this.hp = Math.max(1, this.hp - 60); this.dmgT = G.t; this.lastDmg = 60; this.flash = FLASH; this.poise = this.poiseMax; this.lit = 1; this.set('kneel'); snd('blockBig', this.x); shake(6); FX.sparks(this.x, this.y - 50, -this.face, 30); FX.text(this.x, this.y - this.tall - 12, 'Своим же щитом!', C.gold[2]); }
  choose(d) {
    const p = Math.random(), L = [], add = (w, a, ...n) => L.push([a, w, n]);
    if (this.phase === 1) {
      if (d < 72) { add(3, JA.slash, ...(p < .55 ? [JA.back] : p < .8 ? [JA.back, JA.bash] : [])); add(2.4, JA.bash, JA.chop); add(2, JA.low); add(1.4, JA.chop); }
      else if (d < 142) { add(3.4, JA.slash, ...(p < .6 ? [JA.back] : [])); add(2.6, JA.chop); add(2.2, JA.low, ...(p < .3 ? [JA.back] : [])); add(1.2, JA.lunge); }
      else { add(3.4, JA.lunge); add(2.8, JA.leap); }
    } else if (d < 72) { add(3, JA.cross); add(2.4, JA.low2, ...(p < .4 ? [JA.chop2] : [])); add(2.4, JA.spin); add(1.4, JA.chop2); add(1, JA.grave); }
    else if (d < 142) { add(3, JA.cross); add(3, JA.chop2); add(2, JA.low2, ...(p < .5 ? [JA.spin] : [])); add(1.6, JA.grave); add(1.4, JA.lunge2); }
    else { add(3, JA.leap2); add(2.6, JA.lunge2); add(this.last === JA.grave ? 0 : 2.8, JA.grave); add(1.4, JA.chop2); }
    const q = this.draw1(L); return [q[0], ...q[2]];
  }
  greet() { this.set('roar'); this.brief = true; this.t = .8; this.b1 = false; }
  act(s, dt, d) {
    if (s === 'sleep' || s === 'wait') { this.vx = 0; return; }
    if (s === 'wake') {
      this.vx = 0; if (this.t > .5 && !this.b1) { this.b1 = true; snd('rumble'); snd('jarl', this.x, .5); FX.dust(this.x, 10, 24, 24); for (let i = 0; i < 16; i++) part(this.x + rnd(-26, 26), this.y - rnd(30, 86), rnd(-8, 8), rnd(6, 40), rnd(.8, 1.8), pick(C.dust), { g: 40, drag: 1 }); }
      if (this.t > 1.62 && !this.g1) { this.g1 = true; snd('stompB', this.x, 1.2); shake(3); FX.dust(this.x, 10, 20, 50); } if (this.t > 1.2 && this.t < 2.3) this.vx = this.face * 22; if (this.t > 2.8) { this.set('roar'); this.brief = false; }
    } else if (s === 'roar') {
      this.vx = 0; for (const [i, q] of [.31, .61, .91].entries()) if (this.t > q && !(this.sw > i)) { this.sw = i + 1; snd('blockBig', this.x, .6 + i * .2); shake(1.4 + i); FX.sparks(this.x + this.face * 30, this.y - 46, this.face, 8); }
      if (this.t > 1.32 && !this.b1) { this.b1 = true; snd('jarl', this.x, 1.3); shake(5); AU.music('jarl'); FX.ring(this.x, this.y - 60, 90, '#cfe6ff', .4, .7); } if (this.t > 2.25) { this.cool = .3; this.set('idle'); }
    } else if (s === 'cast') {
      this.vx *= .8; if (this.t < .6) this.face = this.toP(); if (this.t > .5 && !this.g1) { this.g1 = true; const q = [this.x + this.face * 6, this.y - 54]; FX.glint(q[0], q[1]); G.glints[G.glints.length - 1].big = true; }
      if (this.t > .955 && !this.thrown) { this.thrown = true; const x = this.x + this.face * 40, y = this.y - 34, v = 330; G.hurls.push({ kind: 'disc', x, y, vx: this.face * v, vy: (P.y - 24 - y) / Math.max(.2, Math.abs(P.x - x) / v) * .8, g: 0, t: 0, a: 0, va: this.face * 26, src: this }); snd('swing2', this.x, 1.4); snd('jarl', this.x, .7); }
      if (this.t > 1.5 && !this.lit) { this.lit = 1; snd('flame', this.x, 1.3); lamp(this.x, this.y - 60, 170, '#7ad0ff', .5); for (let i = 0; i < 40; i++) part(this.x + rnd(-20, 20), this.y - rnd(20, 90), rnd(-40, 40), rnd(-90, -20), rnd(.5, 1.3), pick(GRAVE.slice(1)), { g: -30, drag: 1.4, glow: true, floor: false }); AU.music('jarl2'); }
      if (this.t > 1.98 && !this.b1) { this.b1 = true; snd('jarl', undefined, 1.4); shake(7); FX.ring(this.x, this.y - 56, 130, '#a8ecec', .5, .8); if (d < 90) P.vx = Math.sign(P.x - this.x || 1) * 240; } if (this.t > 3.05) { this.cool = .2; this.set('idle'); }
    } else if (s === 'idle') {
      if (P.state === 'die') { this.vx *= .9; return; } this.face = d > 10 ? this.toP() : this.face; const two = this.phase === 2, v = two ? 48 : 36, near = this.cool > 0 ? this.gap : 70; this.vx = lerp(this.vx, d > near + 8 ? this.face * v * (d > 170 ? 1.35 : 1) : d < near - 26 && this.cool > .25 ? -this.face * v * .6 : 0, 1 - Math.exp(-5 * dt));
      if (this.wantBash && d < 72) { this.wantBash = false; this.begin(JA.bash, JA.chop); return; } this.wantBash = this.wantBash && d < 90;
      if (this.cool <= 0 && P.state !== 'downed' && !(P.state === 'drink' && this.cool > -.2)) { if (d < 136 || this.cool < -.9 || Math.random() < dt * (d > 150 ? 2.4 : .8)) { this.gap = rnd(76, 122); this.begin(...this.choose(d)); } }
    }
  }
  fallen() { if (this.phase === 2) { this.lit = 1; this.thrown = true; } }
  draw() {
    const s = this.state, t = this.t, two = this.phase === 2 && s !== 'cast', a = this.atk; let p, key = s;
    this.L = LOOK[this.dead ? this.phase === 2 ? 'jarlBare' : 'jarl' : this.lit ? 'jarlFire' : this.thrown ? 'jarlBare' : 'jarl'];
    if (s === 'atk') { key += a.anim || a.spin; p = a.spin ? vortexOf(a.spin, t) : sample(a.anim, t); const m = (a.smears || (a.smear ? [a.smear] : [])).find(m => t > m[0] && t < m[1]); if (m) p.smear = { floor: this.oy + 1 - rn(this.lift), life: .12, c: this.lit ? 'jarlFire' : 'jarl' }; }
    else if (s === 'sleep') p = sample('jSeat', 0); else if (s === 'wake') p = sample('jWake', t); else if (s === 'roar') p = sample('jRoar', t); else if (s === 'cast') p = sample('jCast', t); else if (s === 'die') p = sample('jDie', t);
    else if (s === 'recoil' || s === 'kneel' || s === 'reel') p = sample({ recoil: 'jRecoil', kneel: 'jKneel', reel: 'jReel' }[s] + (two ? '2' : ''), t);
    else { p = pose(two ? J_FIRE : J_IDLE); if (Math.abs(this.vx) > 5) { key += 'w'; gait(p, this.ph, this.vx, 2.6, two ? { sa: .8, sb: .5, sway: 1, lift: 3 } : { sa: 1.2, sb: .5, sway: 1.1, lift: 3 }); } }
    const q = G.t * (s === 'kneel' ? 4 : two ? 2.6 : 1.7), b = Math.sin(q), b2 = Math.sin(q - .7), calm = s === 'idle' || s === 'wait' ? 1 : s === 'kneel' ? 1.5 : s === 'sleep' || this.dead ? 0 : .3; p.sy += b * .4 * calm; p.ln += b * .35 * calm; p.ay += b2 * .4 * calm; p.by += b2 * .45 * calm; p.hdy += b2 * .2 * calm; p.nod += b2 * 1.4 * calm;
    const dt = clamp(G.ft - (this.gT ?? 0), 0, .05); this.gT = G.ft; const see = ['idle', 'atk', 'recoil', 'roar'].includes(s), to = see ? clamp(Math.atan2(P.y - 34 - (this.y - 74), Math.max(20, (P.x - this.x) * this.face)) / RAD * .4, -10, 18) : 0; this.gz += (to - this.gz) * (1 - Math.exp(-5 * dt)); p.nod += this.gz * (s === 'atk' ? .4 : 1);
    const z = s === 'atk' && this.wait > 0 && t >= a.hang[0] ? .35 : s === 'cast' && t > 1.95 && t < 2.7 || s === 'roar' && t > 1.3 && t < 1.8 ? .3 : 0; if (z) { const w = G.ft * 60; p.ax += Math.sin(w * 1.3) * z; p.ay += Math.sin(w * 1.7) * z; p.nod += Math.sin(w * .9) * z * 2; }
    this.paint(p, key + this.cuts); if (s === 'sleep') this.eyes = [];
  }
  farewell() { }
}

/* ---------- вепрь Сэхримнир ---------- */
/* времена у движений малого вепря растянуты: rate — во сколько раз туша медленнее */
const HO = {
  gore: { anim: 'vGore', rate: .66, glint: .1, from: .36, to: .47, lo: 0, hi: 96, dmg: 24, stam: 44, push: 200, cut: -60, fell: true, lock: .2, reach: 66, slide: 7, dash: [[.3, .42, 300]], next: .6, rest: [.4, .9] },
  hook: { anim: 'vHook', rate: .66, glint: .08, from: .32, to: .45, lo: 0, hi: 98, dmg: 22, stam: 42, push: 190, cut: 58, lock: .16, reach: 64, slide: 7, dash: [[.26, .38, 280]], rest: [.4, .9] },
  rear: { anim: 'vRear', glint: .56, from: 1, to: 1.12, lo: -20, hi: 82, dmg: 28, unblock: true, fell: true, cut: 74, heavy: true, lock: .7, low: false, cues: [[.5, f => snd(f.voice, f.x, .8)], [1.02, f => { const x = f.x + f.face * 46; slamAt(f, x, 1.4, 22); for (const d of [-1, 1]) G.waves.push({ x: x + d * 20, dir: d, t: 0, hot: f.phase === 2 }); if (f.phase === 2) FX.embers(x, ground(x) - 6, 30, 120); }]], rest: [.5, 1] },
  kick: { anim: 'vKick', glint: .22, from: .425, to: .54, side: -1, lo: 24, hi: 88, dmg: 26, stam: 48, push: 260, cut: -30, fell: true, lock: 0, noturn: true, rest: [.3, .7] },
  shake: { anim: 'vShake', glint: .5, from: 9, to: 9, lo: 0, hi: 0, dmg: 0, mute: true, lock: .6, cues: [.76, .95, 1.14].map((t, i) => [t, f => bristle(f, i)]), rest: [.3, .7], growl: .9 },
};
/* встряхнулся: горящая щетина летит навесом, часть — туда, где герой */
function bristle(f, i) { snd('flame', f.x, .8); snd('flap', f.x, 1.2); for (let j = 0; j < 4; j++) { const x = f.x + f.face * rnd(-20, 24), y = f.y - rnd(58, 74), aim = j === 0 ? P.x + P.vx * .4 : f.x + (j & 1 ? 1 : -1) * rnd(50, 230), T = rnd(.75, 1.05), g = 560; G.hurls.push({ kind: 'quill', x, y, vx: (aim - x) / T, vy: (ground(aim) - y) / T - g * T / 2, g, t: 0, a: 0, va: rnd(-9, 9), src: f, i }); } }
class Seahrimnir extends Champion {
  constructor(x, o = {}) {
    super('swine', x, null, Object.assign({ title: 'Сэхримнир, вечерний вепрь', fell: ['СЭХРИМНИР', 'НАСЫТИЛСЯ'], voice: 'boar', hpMax: 680, poiseMax: 130, mid: 34, pad: 52, tall: 74, souls: 1300, eyeC: '#ffb060', gore: C.blood, weak: 1.3, kneelT: [.3, 2.7, 3.2], recoilT: 1.05, reelT: .9, dieT: 3, downText: 'Рухнул на колени', look: 'dusk', k: SWINE.dusk.k, slow: 1.7 }, o), [330, 200, 150, 172]);
    this.tail = new Chain(2.4 * this.k, { ...VTAIL, rest: [...VTAIL.rest] }); this.root = [this.ox - 19 * this.k, this.oy - 17 * this.k]; this.cyc = v => cycBoar(v, this.k); this.runs = 0; this.side0 = 1; this.daze = 0;
  }
  /* туша длинная: спереди она кончается рылом, сзади — крупом */
  /* рыло упирается в стену раньше, чем круп; на развороте у стены отходит плавно */
  bounds(x, dt) { const F = this.face, lo = ARENA.x0 + (F < 0 ? 84 + this.brace(-1) : 48), hi = ARENA.x1 - (F > 0 ? 84 + this.brace(1) : 48), m = 150 * dt; return x < lo ? Math.min(lo, Math.max(x, this.x + m)) : x > hi ? Math.max(hi, Math.min(x, this.x - m)) : x; }
  /* у края круга стоит камень: пока он цел, рыло упирается в него */
  brace(s) { return G.stay?.(s) || 0; }
  atWall() { return this.face < 0 ? this.x <= ARENA.x0 + 86 + this.brace(-1) : this.x >= ARENA.x1 - 86 - this.brace(1); }
  get r() { return (P.x - this.x) * this.face > 0 ? 58 : 40; } set r(v) { }
  pace() { return this.state === 'atk' ? (this.atk.rate || 1) * (this.phase === 2 ? 1.1 : 1) : this.state === 'paw' ? (this.runs > 0 ? 1.5 : .84) * (this.phase === 2 ? 1.12 : 1) : 1; }
  stunned() { return super.stunned() || this.state === 'crash' && this.t > .35 && this.t < 2.3 + this.daze; }
  immune() { return super.immune() || ['fallen', 'rise'].includes(this.state); }
  simCloth(dt) { if (this.jk) { this.jt += dt; if (this.jt > .45) this.jk = 0; } const q = this.lastP || V_IDLE; this.tail.rest = VTAIL.rest.map((r, i) => r + q.tl * (1 - i * .13) + Math.sin(G.t * 4 + 2) * (this.dead ? 0 : 6) * (i + 1) / 4); this.tail.step(this.wx(this.root[0]), this.wy(this.root[1]), this.face, 0, dt); }
  /* вечером его съедают, утром он цел: первая смерть — не последняя */
  fall(o) { if (this.phase === 2) { this.die(); return 'kill'; } this.phase = 1.5; this.plan = []; this.lift = 0; this.vx = 0; this.set('fallen'); clearField(); G.slow = 1; freeze(.2); shake(8); snd('hitBig'); snd('boar', undefined, 1.1); AU.music(null); return 'hit'; }
  parried() { this.runs = 0; super.parried(); }
  crash(edge) { this.runs = 0; this.daze = 0; this.set('crash'); this.vx = -this.face * 150; const x = this.x + this.face * 74; snd('slam', x, 1.1); snd('boar', this.x, 1); shake(9); kick(this.face * 8, 3); freeze(.06); FX.stone(x, this.y - 30, 26, 170); FX.dust(x, 22, 16, 110); lamp(x, this.y - 30, 110, '#ffe2a8', .16); FX.text(this.x, this.y - this.tall - 14, 'Врезался!', C.gold[2]); this.poise = Math.min(this.poiseMax, this.poise + 20); (G.onCrash || (() => { }))(edge ? this.face : 0, x); }
  choose(d) {
    const L = [], add = (w, a, ...n) => L.push([a, w, n]), hot = this.phase === 2, back = (P.x - this.x) * this.face < 0;
    if (back && d < 92) add(5, HO.kick); if (!back && d < 100) { add(3.4, HO.gore, ...(Math.random() < (hot ? .7 : .45) ? [HO.hook] : [])); add(2, HO.rear); add(1, HO.hook); } if (d < 150 && !back) add(1.2, HO.rear); if (hot && d > 60) add(1.6, HO.shake); add(d > 130 ? 6 : 2.2, 'run'); return this.draw1(L);
  }
  act(s, dt, d) {
    if (s === 'sleep' || s === 'wait') { this.vx = 0; return; } const F = this.face, hot = this.phase === 2;
    if (s === 'wake') {
      this.vx = 0; if (this.t > .7 && !this.b1) { this.b1 = true; snd('grunt', this.x); snd('rumble'); FX.dust(this.x, 14, 40, 30); } if (this.t > 1.5 && !this.g1) { this.g1 = true; snd('stompB', this.x, 1.4); shake(4); FX.dust(this.x, 16, 40, 70); } if (this.t > 2.5) this.set('roar');
    } else if (s === 'roar') {
      this.vx = 0; this.face = this.toP(); if (this.t > .66 && !this.b1) { this.b1 = true; snd('boar', undefined, 1.4); shake(7); FX.ring(this.x + F * 50, this.y - 50, 110, hot ? '#ffb060' : '#e8d9b0', .4, .8); AU.music(hot ? 'boar2' : 'boar'); if (d < 120) P.vx = Math.sign(P.x - this.x || 1) * 240; if (hot) FX.embers(this.x, this.y - 40, 60, 170); } if (this.t > .7 && this.t < 1.7) shake(1.8); if (this.t > (this.brief ? 1.7 : 2.1)) { this.brief = false; this.cool = .1; this.runs = 0; this.set('idle'); this.eager = true; }
    } else if (s === 'idle') {
      if (P.state === 'die') { this.vx *= .9; return; } const back = (P.x - this.x) * F < 0; if (this.eager && this.cool <= 0) { this.eager = false; this.charge(hot ? 2 : 1); return; }
      if (back && d > 24 && (this.cool > 0 || d > 92)) { this.turnW = (this.turnW || 0) + dt; if (this.turnW > .28) { this.face = this.toP(); this.turnW = 0; } } else this.turnW = 0;
      const v = hot ? 62 : 46, to = !back && d > 96 ? F * v : !back && d < 58 && this.cool > .2 ? -F * 24 : 0; this.vx = lerp(this.vx, to, 1 - Math.exp(-4 * dt));
      if (this.cool <= 0 && P.state !== 'downed') { const q = this.choose(d); if (q[0] === 'run') this.charge(hot ? 1 + (Math.random() < .75) + (Math.random() < .5) : 1 + (Math.random() < .35)); else if (q[0] === HO.kick || d < 110 || q[0] !== HO.gore && q[0] !== HO.hook) { const f = this.face; this.begin(q[0], ...q[2]); if (q[0].noturn) this.face = f; } }
    } else if (s === 'trot') { /* отходит на разбег */
      this.vx = lerp(this.vx, F * 150, 1 - Math.exp(-5 * dt)); if (d > 200 || this.atWall() || this.t > 1.8) { this.face = this.toP(); this.set('paw'); snd('grunt', this.x); }
    } else if (s === 'paw') {
      this.vx *= .8; if (this.t < .55) this.face = this.toP(); const n = this.t > .53 ? 2 : this.t > .22 ? 1 : 0; if (n > (this.dug | 0)) { this.dug = n; FX.dust(this.x + F * 18, 12, 9, 80); FX.stone(this.x + F * 18, this.y - 3, 4, 70); snd('stone', this.x, .7); }
      if (!this.g1 && this.t > .56) { this.g1 = true; const q = this.tip || [this.ox + 70, this.oy - 40]; FX.glint(this.wx(q[0]), this.wy(q[1]), true); G.glints[G.glints.length - 1].big = true; } if (this.t > .9) { this.dug = 0; this.set('rush'); snd('boar', this.x, 1.1); FX.dust(this.x - F * 30, 16, 14, 110); shake(2.4); this.runTo = P.x + F * (hot ? 130 : 150); this.trail = this.x; }
    } else if (s === 'rush') {
      this.vx = lerp(this.vx, F * (hot ? 372 : 322), 1 - Math.exp(-9 * dt)); if (Math.floor(this.t / .11) !== Math.floor((this.t - dt) / .11)) { FX.dust(this.x - F * 30, 6, 10, 60); snd('stompB', this.x, .7); shake(1.8); }
      if (hot && Math.abs(this.x - this.trail) > 30) { this.trail = this.x; G.patches.push({ x: this.x - F * 44, t: rnd(0, .4), a: 0, foul: true, dim: true }); }
      const dx = (P.x - this.x) * F; if (!this.done && this.t > .08 && dx > 16 && dx < 92 && P.y > this.y - 58) { const r = strikePlayer({ dmg: 32, stam: 60, x: this.x, push: 270, unblock: true, fell: true, cut: -40, src: this }); if (r !== 'dodge' && r !== 'none') this.done = true; } if (dx < 0) this.passed = true;
      /* за рылом у самой стены не спрятаться: прижмёт */
      if (!this.done && this.atWall() && dx > 0 && dx < 132 && P.y > this.y - 58) { const r = strikePlayer({ dmg: 26, stam: 60, x: this.x, push: 60, unblock: true, fell: true, cut: -40, src: this }); if (r !== 'dodge' && r !== 'none') this.done = true; }
      if (this.atWall()) { if (Math.abs(this.vx) > 210) this.crash(true); else this.set('skid'); this.passed = false; return; } if ((this.x - this.runTo) * F > 0 || this.t > 2.2) { this.passed = false; this.set('skid'); }
    } else if (s === 'skid') { this.vx *= Math.exp(-4.2 * dt); if (Math.random() < .8) FX.dust(this.x + F * 34, 3, 9, 60); if (this.t > .72) { if (--this.runs > 0 && P.state !== 'die') { this.face = this.toP(); this.set('paw'); snd('grunt', this.x); } else { this.cool = rnd(.3, .8); this.set('idle'); } } }
    else if (s === 'crash') { this.vx *= Math.exp(-6 * dt); if (this.t > 2.6 + this.daze) { this.cool = .2; this.set('idle'); } }
    else if (s === 'fallen') {
      this.vx = 0; this.barHp = Math.max(0, this.barHp); if (this.t > .62 && !this.b1) { this.b1 = true; shake(7); snd('slam', this.x); FX.dust(this.x, 26, 44, 90); } if (this.t > 1.9 && Math.random() < dt * 60 * smooth((this.t - 1.9) / 1.6)) part(this.x + rnd(-54, 54), this.y - rnd(4, 40), rnd(-8, 8), rnd(-46, -14), rnd(.5, 1.2), pick(C.ember), { g: -20, glow: true, floor: false, s: Math.random() < .3 ? 2 : 1 });
      if (this.t > 2.3 && !this.g1) { this.g1 = true; snd('flame', this.x, .7); snd('heart', this.x); FX.text(this.x, this.y - 60, 'Он ещё дышит…', C.ember[3]); } if (this.t > 3.6) { this.phase = 2; this.hpMax = Math.round(this.hpMax * .86); this.hp = 1; this.barHp = 0; this.poise = this.poiseMax; this.title = 'Сэхримнир, вставший из углей'; this.set('rise'); snd('flame', undefined, 1.4); snd('rumble'); lamp(this.x, this.y - 30, 200, '#ff9a4a', .6); FX.embers(this.x, this.y - 24, 70, 190); shake(5); }
    } else if (s === 'rise') { this.vx = 0; this.hp = Math.max(1, Math.round(this.hpMax * smooth(this.t / 1.3))); this.barHp = this.hp; if (Math.random() < .8) FX.embers(this.x + rnd(-44, 44), this.y - rnd(40), 1, 60); if (this.t > 1.35) { this.hp = this.hpMax; this.set('roar'); } }
  }
  /* n разбегов подряд; если герой рядом — сперва отбегает */
  charge(n) { this.runs = n; if (this.dist() < 130) { const room = d => d > 0 ? ARENA.x1 - this.x : this.x - ARENA.x0; let k = -this.toP(); if (room(k) < 130) k = -k; this.face = k; this.set('trot'); } else { this.face = this.toP(); this.set('paw'); snd('grunt', this.x); } }
  spark() { const q = this.tip || [this.ox + 80, this.oy - 40]; return this.atk === HO.kick ? [this.x - this.face * 60, this.y - 20] : [this.wx(q[0]), this.wy(q[1])]; }
  draw() {
    const s = this.state, t = this.t, a = this.atk; let p, key = s, dur = .13; this.look = this.phase === 2 && !(s === 'rise' && t < .16 && Math.sin(t * 90) > 0) ? 'ember' : 'dusk';
    if (s === 'sleep' || s === 'fallen') { p = s === 'sleep' ? sample('vLie', 9) : sample('vDie', t * .62); if (s === 'fallen') { p.cy -= Math.max(0, Math.sin(t * 2.4)) * smooth((t - 2) * .8) * .9; dur = .04; } } else if (s === 'die') p = sample('vDie', t * .58);
    else if (s === 'wake' || s === 'rise') { const u = s === 'wake' ? (t - .5) * .32 : t * .46; p = sample('vGetup', u); } else if (s === 'roar') p = sample('vRoar', t * (this.brief ? 1.2 : 1)); else if (s === 'atk') { p = sample(a.anim, t); key += a.anim; dur = .08; }
    else if (s === 'paw') p = sample('vPaw', t); else if (s === 'skid') { p = sample('vSkid', t * .8); dur = .06; } else if (s === 'crash') { const u = t - this.daze; p = u < 2.05 ? sample('vCrash', t * .78) : mixPose(sample('vCrash', 9), { ...V_LOW }, smooth((u - 2.05) / .5), ANIM.vCrash.ch); if (t > .7 && u < 2.1) { p.hd += Math.sin(G.t * 3.4) * 6; p.na += Math.cos(G.t * 3.4) * 3; } dur = .03; }
    else if (s === 'recoil') { p = sample('vHurt', t * .56); dur = .04; } else if (s === 'reel') { p = sample('vHurt', t * .62); dur = .03; } else if (s === 'kneel') p = sample('vKneel', t);
    else if (s === 'rush') { p = t < .2 ? sample('vBolt', t) : { ...V_RUSH }; dur = .08; if (t > .1) boarGait(p, this.ph, this.vx, this.k); }
    else { p = { ...V_LOW }; if (Math.abs(this.vx) > 8) { key += 'w'; if (s === 'trot') { p.na -= 6; p.cy -= 1; } boarGait(p, this.ph, this.vx, this.k); } }
    const q = G.t * (s === 'kneel' || s === 'crash' ? 5 : this.phase === 2 ? 3.6 : 2.4), b = Math.sin(q), calm = s === 'sleep' ? 0 : s === 'idle' || s === 'wait' ? 1 : s === 'kneel' || s === 'crash' ? 1.4 : this.dead || s === 'fallen' ? 0 : .3; p.cy += b * .5 * calm; p.na += Math.sin(q - .6) * 1.3 * calm; if (s === 'idle') p.jaw = Math.max(p.jaw, .1 + b * .08);
    if (s === 'sleep') p.lid = 0; if (s === 'roar' && t > .7 && t < 1.7) { const w = G.ft * 60; p.hd += Math.sin(w * .9) * 1.2; p.cx += Math.sin(w * 1.3) * .3; }
    hogFrame(this, p, key, dur / this.slow * 1.2); if (s === 'sleep') this.eyes = [];
  }
  farewell() { }
}

/* ---------- летящий щит, горящая щетина, могильный огонь ---------- */
/* щит летит ребром: вращается так быстро, что видна полоса с бегущим бликом */
function discArt(h) {
  const b = h.buf0 || (h.buf0 = new Buf(48, 48)), r = 20, a = h.a, sq = .22 + .1 * Math.sin(a * .5); b.clear(); const c = JR.c, g = JR.g; b.ellipse(24, 24, r + 1, r * sq + 1.6, HEADPAL.k); b.ellipse(24, 24, r, r * sq + .8, g[1]); b.ellipse(24, 23.4, r - .6, r * sq, g[3]); b.ellipse(24, 23.6, r - 2.6, Math.max(1.4, r * sq - 1.4), c[2]);
  for (let i = 0; i < 6; i++) { const w = a + i / 6 * TAU, x = 24 + Math.cos(w) * (r - 5), y = 23.6 + Math.sin(w) * (r * sq - 1.6); b.rect(rn(x), rn(y), 2, 1, c[Math.sin(w) > 0 ? 3 : 1]); } b.ellipse(24, 22.6, 5, 3, HEADPAL.k); b.ellipse(24, 22.2, 4.2, 2.4, g[2]); b.ellipse(25, 21.6, 2, 1, g[4]); return b.canvas(h.cv0 || (h.cv0 = document.createElement('canvas')));
}
function quillArt(h) { const b = h.buf0 || (h.buf0 = new Buf(30, 30)), d = Math.atan2(h.vy, h.vx), c = Math.cos(d), s = Math.sin(d); b.clear(); fire(b, [{ q: [0, 1, 2, 3, 4].map(i => ({ x: 17 - c * i * 3, y: 15 - s * i * 3 - i * .4 })), w: 3.6, seed: h.vx }], 11); b.line(15 - c * 4, 15 - s * 4, 15 + c * 6, 15 + s * 6, hex('#2a120c'), 2); return b.canvas(h.cv0 || (h.cv0 = document.createElement('canvas'))); }
Object.assign(HURL, {
  disc: { r: 15, wall: true, hit: { dmg: 22, stam: 46, push: 200, fell: true, cut: 4 }, met: h => { if (h.src && h.src.rebuke && Math.abs(h.x - h.src.x) < 40) h.src.rebuke(); }, land: h => { const g = bed(h.x), y = Math.min(h.y, g - 4); snd('crack', h.x, 1.2); snd('blockBig', h.x, .8); shake(3.4); FX.sparks(h.x, y, -Math.sign(h.vx), 18); for (let i = 0; i < 20; i++) part(h.x + rnd(-10, 10), y + rnd(-6, 6), -Math.sign(h.vx) * rnd(10, 130) + rnd(-50, 50), rnd(-170, -20), rnd(.5, 1.1), pick([...JR.c.slice(1), JR.g[2], JR.l[2]]), { g: 460, s: Math.random() < .5 ? 3 : 2 }); }, trail: h => { if (Math.random() < .6) part(h.x - Math.sign(h.vx) * 16, h.y + rnd(-4, 4), rnd(-20, 20), rnd(-20, 20), rnd(.1, .3), pick(C.spark), { glow: true, g: 60 }); }, art: discArt },
  quill: { r: 5, hit: { dmg: 11, stam: 18, push: 60, cut: 60 }, land: h => { const g = bed(h.x); snd('flame', h.x, .35); FX.embers(h.x, g - 4, 7, 60); if (!nearPit(h.x) && !G.patches.some(q => Math.abs(q.x - h.x) < 20 && q.t < 1.4)) G.patches.push({ x: h.x, t: 1.1, a: 0, foul: true }); }, trail: h => { if (Math.random() < .5) part(h.x, h.y, rnd(-10, 10), rnd(-20, 6), rnd(.15, .4), pick(C.ember), { glow: true, g: -20, floor: false }); }, art: quillArt, light: '#ff9a48' },
});
const GRAVE_LIVE = .5;
function updChamps(dt) {
  for (const q of G.graves) {
    q.t += dt; if (q.x === null) { if (q.t < -.62) continue; q.x = clamp(P.x + P.vx * .18, ARENA.x0 + 10, ARENA.x1 - 10); } const g = ground(q.x);
    if (q.t < 0) { if (!q.warn) { q.warn = true; snd('flame', q.x, .25); } if (Math.random() < .5) part(q.x + rnd(-9, 9), g - 1, rnd(-4, 4), rnd(-46, -14), rnd(.2, .5), pick(GRAVE.slice(2)), { g: -20, glow: true, floor: false }); continue; }
    if (!q.up) { q.up = true; snd('flame', q.x, .8); snd('stone', q.x, .7); shake(1.8); FX.stone(q.x, g, 6, 120); FX.dust(q.x, 5, 9, 60); lamp(q.x, g - 34, 96, '#7ad0ff', .3); smite(q.x - 12, q.x + 12, g - 50, g + 3, 1, 1.6, null, { from: q.x }); for (let i = 0; i < 10; i++) part(q.x + rnd(-8, 8), g - rnd(10), rnd(-20, 20), rnd(-210, -70), rnd(.3, .7), pick(GRAVE.slice(1)), { g: 60, glow: true, s: Math.random() < .4 ? 2 : 1 }); }
    if (!q.hit && q.t < GRAVE_LIVE * .7 && Math.abs(P.x - q.x) < 15 && P.y > g - 62) { const r = strikePlayer({ dmg: 20, stam: 30, x: q.x - P.face, push: 60, unblock: true, fell: true, cut: -80 }); if (r !== 'dodge') q.hit = true; }
  }
  G.graves = G.graves.filter(q => q.t < GRAVE_LIVE + .25);
  for (const q of G.brands) { q.t += dt; if (q.t > 0 && Math.random() < .35) part(q.x + rnd(-8, 8), ground(q.x) - 2, rnd(-6, 6), rnd(-50, -16), rnd(.2, .5), pick(GRAVE.slice(1)), { g: -20, glow: true, floor: false }); } G.brands = G.brands.filter(q => q.t < 1);
}
/* столб могильного огня: сперва светится щель в полу, потом пламя бьёт вверх и опадает */
function drawChamps(X, Y, SX) {
  const w = V.w; for (const q of G.graves) {
    if (q.x === null) continue; const sx = SX(q.x); if (sx < -30 || sx > w + 30) continue; const g0 = ground(q.x), y = Y(g0), k = q.t < 0 ? clamp((q.t + .62) / .62, 0, 1) : 0;
    if (q.t < 0) { const hw = 5 + 9 * k; g.fillStyle = css(GRAVE[1]); g.fillRect(Math.round(sx - hw), y, Math.round(hw * 2), 2); g.fillStyle = css(GRAVE[Math.sin(G.t * 34) > 0 ? 4 : 3]); g.fillRect(Math.round(sx - hw * .6), y, Math.round(hw * 1.2), 1); g.globalAlpha = .3 * k; g.fillStyle = css(GRAVE[3]); g.fillRect(Math.round(sx - hw * .7), y - Math.round(12 * k), Math.round(hw * 1.4), Math.round(12 * k)); g.globalAlpha = 1; addLight(q.x, g0 - 6, 40 + 30 * k, '#7ad0ff', .5 * k, .16); }
    const u = q.t < 0 ? .16 * k : q.t < .1 ? lerp(.16, 1, easeOut(q.t / .1)) : 1 - smooth((q.t - GRAVE_LIVE * .7) / (GRAVE_LIVE * .3 + .25)); if (u < .05) continue;
    const b = q.buf || (q.buf = new Buf(46, 92)), h = 80 * u * q.w; b.clear(); fire(b, [[0, 1, 9.5], [-6, .62, 6], [6.4, .7, 6.4], [-2, .84, 7]].map(([o, l, r], i) => ({ q: [0, 1, 2, 3, 4].map(j => ({ x: 23 + o * (1 - j * .1) + Math.sin(G.t * 9 + i * 2 + j * .9 + q.seed) * j * .5, y: 90 - h * l * j / 4 })), w: r * Math.min(1, .4 + u), seed: q.seed + i * 1.7 })), 13, GRAVE); g.drawImage(b.canvas(q.cv || (q.cv = document.createElement('canvas'))), sx - 23, y - 89); if (q.t >= 0) addLight(q.x, g0 - 34, 84, '#5fb8e0', .8 * u, .12);
  }
  for (const q of G.brands) { if (q.t < 0) continue; const sx = SX(q.x); if (sx < -20 || sx > w + 20) continue; const u = 1 - q.t, b = q.buf || (q.buf = new Buf(24, 34)); b.clear(); fire(b, [{ q: [0, 1, 2, 3].map(j => ({ x: 12 + Math.sin(G.t * 8 + j + q.seed) * j * .5, y: 33 - 26 * u * j / 3 })), w: 6 * Math.min(1, u * 2), seed: q.seed * 2 }], 10, GRAVE); g.drawImage(b.canvas(q.cv || (q.cv = document.createElement('canvas'))), sx - 12, Y(ground(q.x)) - 33); addLight(q.x, ground(q.x) - 8, 50, '#7ad0ff', u, .26); }
}
