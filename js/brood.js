'use strict';
/* Повадки цвергов. Солнце их каменит, и луч для них — стена, которую они видят лучше героя.
   Рудокоп вязнет кайлом в полу, щитоносец идёт стеной, подрывник кидает бомбы, а их можно вернуть; надсмотрщик хлещет поверх щита,
   медный страж перегревается, а «рослый цверг» — это двое в одном плаще. Облик — в dvergar.js, движения — в delving.js. */

Object.assign(SFX, {
  /* окрик, предсмертный хрип, камень, что схватывается на свету */
  gruff: (v, p, a) => { for (const [t, f] of [[0, 172], [.1, 134]]) a.o({ w: 'sawtooth', f, f2: f * .74, d: .13, a: .012, v: .2 * v, dl: t, lp: 800, trem: 27, pan: p, echo: .15 }); a.n({ f: 620, f2: 380, d: .17, a: .02, v: .12 * v, pan: p, q: 1.6 }); },
  gruffD: (v, p, a) => { a.o({ w: 'sawtooth', f: 186, f2: 66, d: .5, a: .02, v: .22 * v, lp: 760, trem: 19, pan: p, echo: .25 }); a.n({ f: 700, f2: 260, d: .42, a: .03, v: .14 * v, pan: p, q: 1.4 }); for (const [t, f] of [[.3, 1310], [.39, 1720], [.47, 980]]) a.o({ w: 'triangle', f, f2: f * .95, d: .1, v: .06 * v, dl: t, pan: p }); },
  petri: (v, p, a) => { a.n({ type: 'lowpass', f: 420, f2: 900, d: .55, a: .1, v: .5 * v, pan: p }); a.o({ w: 'triangle', f: 88, f2: 58, d: .6, v: .4 * v, pan: p }); for (let i = 0; i < 9; i++) a.n({ f: 1500 + Math.random() * 1900, d: .02, v: .3 * v * (1 - i * .06), dl: i * .055 + Math.random() * .03, pan: p, q: 6 }); a.o({ f: 1760, d: .5, v: .03 * v, dl: .5, pan: p, echo: .6 }); },
  /* цепь раскручивают, шар прошёл */
  whirlS: (v, p, a) => { a.n({ f: 480, f2: 1500, d: .17, a: .06, v: .24 * v, pan: p, q: 1.5 }); for (let i = 0; i < 3; i++) a.o({ w: 'triangle', f: 2300 + i * 420, f2: 2100 + i * 380, d: .05, v: .025 * v, dl: .03 + i * .03, pan: p }); },
  /* уголёк подпрыгнул, уголёк погас */
  coalHop: (v, p, a) => { a.o({ w: 'triangle', f: 320, f2: 610, d: .08, v: .14 * v, pan: p }); a.n({ type: 'highpass', f: 3800, d: .05, v: .08 * v, pan: p }); },
  coalPop: (v, p, a) => { a.n({ type: 'highpass', f: 2600, d: .5, a: .01, v: .22 * v, pan: p }); a.n({ type: 'lowpass', f: 1500, f2: 200, d: .16, v: .4 * v, pan: p }); a.o({ w: 'triangle', f: 760, f2: 180, d: .16, v: .16 * v, pan: p }); },
});
Object.assign(TALL, { miner: 47, dvergr: 52, sapper: 45, warden: 62, copper: 74, cinder: 24, coat: 72 });

/* ---------- камень на солнце ---------- */
const PETRA = ramp('#1d1814 #332b24 #4e4439 #6c6050 #8b7d6a #aa9b85 #cbbda6'), petra = c => PETRA[clamp(Math.round(.5 + ((c & 255) * .3 + (c >> 8 & 255) * .55 + (c >> 16 & 255) * .15) / 255 * 7.6), 0, 6)];
class Dwarf extends Wild {
  constructor(type, x, look, o) { super(type, x, look, Object.assign({ gore: C.blood, voice: 'gruff', deathVoice: 'gruffD', breath: 2.3 }, o)); }
  side() { super.side(); this.lo0 = this.lo; this.hi0 = this.hi; }
  called() { if (['work', 'idle', 'back', 'sit'].includes(this.state)) { this.face = this.toP(); this.wake(); } }
  say(s, c = C.dust[2], gap = 4) { if (G.t - (this.sayT ?? -9) < gap || Math.abs(P.x - this.x) > 240 || Math.abs(P.y - this.y) > 90) return false; this.sayT = G.t; shout(this, s, c); return true; }
  /* начало каждого шага у всех цвергов. true — дальше думать не о чем */
  dim(dt) {
    if (this.state === 'statue') { this.statue(dt); return true; } this.base(dt); if (this.dead) return true;
    if (sunlit(this.x, 16 - this.y, -5)) { this.petrify(); return true; } return this.gloom(dt) || this.limp(dt);
  }
  /* луч на моём полу: сам в него не шагнёт. Герой на свету — топчется у края, прикрыв глаза ладонью */
  gloom(dt) {
    this.lo = this.lo0 ?? this.lo; this.hi = this.hi0 ?? this.hi; const s = this.state, h = -this.y + (this.lift || 0), r = RAYS.find(q => q.k > .6 && Math.abs(h - q.h0) < 9); if (!r) { if (s === 'squint') this.set('chase'); return false; }
    const [a, z] = rayAt(r, r.h0 + 16), right = this.x > (a + z) / 2, k = right ? 1 : -1, edge = right ? z + 12 : a - 12; if (right) this.lo = Math.max(this.lo, edge); else this.hi = Math.min(this.hi, edge);
    const lit = (right ? P.x < z + 5 : P.x > a - 5) && Math.abs(P.y - this.y) < 60, off = Math.abs(this.x - edge), d = Math.abs(P.x - this.x);
    if (s === 'chase' && lit && P.state !== 'die' && off < 40 && !this.far()) { this.set('squint'); this.say(pick(['Свет! Убери свет!', 'Жжётся!', 'Выходи сюда, в темноту!'])); return true; } if (s !== 'squint') return false;
    this.face = -k; this.vx = lerp(this.vx, d < 64 && off < 96 ? k * this.speed * .85 : off > 24 && d > 92 ? -k * this.speed * .5 : 0, .12); if (this.t > 4.5) { this.t = 0; this.say(pick(['Не пойду!', 'Там солнце…', 'Я подожду.'])); }
    if (!lit || P.state === 'die' || this.dist() > 330) { this.cool = rnd(.1, .4); this.set('chase'); } return true;
  }
  /* схватился камнем: угли его уже твои, а статую можно разбить ещё за горсть */
  petrify() {
    this.stoneP = { ...(this.lastP || this.stance()), smear: null, smear2: null }; this.air0 = this.alt > 0; this.set('statue'); this.aware = false; this.plan = []; this.bar = 0; this.stoneK = 0; this.pushed = Math.sign(this.vx) || 1; this.vx *= .4; this.r = 10;
    const y = this.y; snd('petri', this.x, 1.2); lamp(this.x, y - 20, 96, '#fff0c0', .6); FX.ring(this.x, y - 20, 34, '#fff3c4', .4); FX.dust(this.x, 10, 12, 34, this.floor(this.x)); spill(this.x, y, Math.round(this.souls * MOD.embers)); dropLoot(this); shout(this, 'Окаменел!', C.gold[2]); G.slow = Math.max(G.slow, .12);
    if (!G.seen.sun) { G.seen.sun = 1; hint('Цверги боятся солнца', 'на свету они каменеют', 5); }
  }
  statue(dt) {
    this.t += dt; this.stoneK = Math.min(1, this.stoneK + dt * 3); if (this.alt > 0) { this.vz -= 900 * dt; this.alt += this.vz * dt; this.x = blocked(this.x, this.x + this.vx * dt, this.y, 8, 24); if (this.alt <= 0) { this.alt = 0; this.lift = 0; this.y = this.floor(this.x); this.shatter(this.pushed, 1.9); return; } this.lift = -this.alt; } else this.vx = 0; this.y = this.floor(this.x) - this.alt;
  }
  /* рассыпается камнем: куски те же, что у тела, только серые */
  shatter(dir, w = 1.8) {
    if (this.gone) return; const n = G.bits.length; this.gore = C.stone; this.stoneK = 1; if (this.L && this.lastP) breakUp(this, dir, w); for (const q of G.bits.slice(n)) q.buf.map(petra); snd('rubble', this.x, .8); snd('stone', this.x, 1.1); FX.stone(this.x, this.y - 18, 16, 130); FX.dust(this.x, 10, 14, 60, this.floor(this.x)); shake(2.2);
    spill(this.x, this.y, Math.max(6, Math.round(this.souls * .35 * MOD.embers))); this.apart = this.gone = true; this.eyes = [];
  }
  tone(b) { if (this.stoneK !== undefined) { const y0 = b === this.low ? this.lowY : this.oy, k = this.stoneK * 1.3; b.map((c, x, y) => (y0 - y) / 60 < k ? petra(c) : c); } super.tone(b); }
  draw() { if (this.state !== 'statue') return super.draw(); this.eyes = []; if (this.cast && !(this.alt > 0)) return; this.paint({ ...this.stoneP }, 'stone'); this.eyes = []; this.cast = this.stoneK >= 1 && this.t > .5; }
}
/* у края света всякий цверг стоит одинаково: ладонь или щит козырьком */
const shade = (f, p) => f.state === 'squint' ? SQUINT : p;
/* удар героя или взрыв достал статую или бомбу */
function smiteBrood(x0, x1, y1, w, o, y0, dir, seen) {
  if (o && o.foe) return 0; let n = 0;
  for (const f of G.foes) if (f.state === 'statue' && f.stoneK > .5 && !f.gone && f.x + 9 > x0 && f.x - 9 < x1 && f.y > y0 && f.y - 44 < y1) { f.shatter(o.from === undefined ? dir : Math.sign(f.x - o.from) || 1, 1.5 + w * .4); n++; }
  for (const h of G.hurls) if (h.kind === 'bomb' && !h.gone && !(h.hitT > G.t - .2) && h.x + 9 > x0 && h.x - 9 < x1 && h.y > y0 - 6 && h.y - 12 < y1 + 4) { if (o.blast) h.f = Math.min(h.f, .1); else batBomb(h, dir); n++; }
  return n;
}

/* ---------- бомба: прыгает по полу, шипит и ждёт. Ударь — улетит обратно ---------- */
HURL.bomb = { r: 6, light: '#ffb45c', art: h => spunArt(Object.assign(h, { buf: WEAPON.bomb }), h.a), tick: tickBomb };
function tickBomb(h, dt) {
  h.t += dt; h.f -= dt; const live = !(h.rest > 0) || h.back; h.vy += h.g * dt; let x = h.x + h.vx * dt; if (rockAt(x, 6 - h.y) || shutAt(h.x, x, 2 - h.y, 10 - h.y)) { h.vx *= -.4; x = h.x; snd('tapIron', h.x, .4); } h.x = x; h.y += h.vy * dt; h.a += h.va * dt;
  const g = hurlBed(h) - 5; if (h.y >= g) { h.y = g; if (h.vy > 70) { snd('tapIron', h.x, clamp(h.vy / 420, .15, .8)); FX.dust(h.x, 2, 4, 16, g + 5); h.vy *= -.36; h.vx *= .55; } else { h.vy = 0; h.vx *= Math.exp(-3.4 * dt); } h.va = h.vx / 6; h.rest = (h.rest || 0) + dt; }
  /* искры из горла; перед самым взрывом фитиль частит */
  if (Math.random() < (h.f < .4 ? .95 : .55)) { const a = h.a - 1.35; part(h.x + Math.cos(a) * 9, h.y + Math.sin(a) * 9, rnd(-26, 26), rnd(-50, -6), rnd(.12, .34), pick(C.ember), { g: 120, glow: true, floor: false }); } h.hiss = (h.hiss || 0) - dt; if (h.hiss <= 0) { h.hiss = h.f < .5 ? .11 : .3; snd('chainTick', h.x, h.f < .5 ? .5 : .22); }
  /* на лету её можно отбить клинком */
  if (!h.back && h.t > .08 && live && bladeOut(h) && Math.abs(h.x - P.x) < bladeOut(h) && h.y > P.y - 48 && h.y < P.y + 2 && strikePlayer({ dmg: 0, stam: 8, x: h.x - Math.sign(h.vx) * 24, push: 20, parry: true, it: h }) === 'parry') batBomb(h, P.face);
  if (h.back) { const f = G.foes.find(f => foeAlive(f) && !(f.dead) && Math.abs(f.x - h.x) < f.r + 9 && h.y > f.y - (f.mid || 22) * 2.2 && h.y < f.y + 8); if (f) h.f = 0; }
  if (h.f <= 0) { h.gone = true; boomAt(h.x, h.y, h.k || 1, h.back ? 'back' : ''); }
}
/* бомба летит к хозяину или к ближайшему, кто стоит в той стороне */
function batBomb(h, dir) {
  const ok = f => foeAlive(f) && (f.x - h.x) * dir > 14 && Math.abs(f.x - h.x) < 300 && Math.abs(f.y - h.y) < 80, s = h.src && ok(h.src) ? h.src : G.foes.filter(ok).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0], dx = s ? s.x - h.x : dir * 170, T = clamp(Math.abs(dx) / 290, .28, .85);
  h.back = true; h.hitT = G.t; h.rest = 0; h.vx = dx / T; h.vy = ((s ? s.y - 16 : h.y - 2) - h.y) / T - h.g * T / 2; h.va = dir * 13; h.f = Math.max(h.f, T + .12); snd('clang', h.x, .7); FX.sparks(h.x, h.y - 4, dir, 9); FX.ring(h.x, h.y - 4, 18, '#ffe2a8', .16); kick(dir * 3); if (!G.seen.bat) { G.seen.bat = 1; FX.text(P.x, P.y - 78, 'Держи обратно!', C.gold[2]); }
}
const SOOT = ramp('#1a1614 #2e2824 #4a423b #6a6056');
function boomAt(x, y, k = 1, how = '') {
  const g = Math.min(under(x, y - 14), y + 12); snd('boom', x, .6 + k * .4); snd('stone', x, .8); shake(2 + k * 2); kick(0, 3 + k * 2); freeze(.03); lamp(x, g - 16, 128 * k, '#ffb060', .42); lamp(x, g - 14, 72, '#fff0b8', .15); G.bursts.push({ x, y: g - 14, dir: 1, a: -90 * RAD, k: 1.1 + k * .5, n: 0, max: 20, seed: Math.random() * 99 | 0, c: HOT }); FX.ring(x, g - 12, 46 * k, '#ffd98a', .22); FX.embers(x, g - 12, 22 * k, 130); FX.stone(x, g, 8, 120); FX.dust(x, 12, 16, 80, g);
  for (let i = 0; i < 16 * k; i++) { const a = rnd(TAU), v = rnd(10, 56); part(x + Math.cos(a) * 8, g - 14 + Math.sin(a) * 8, Math.cos(a) * v, Math.sin(a) * v * .6 - rnd(16, 46), rnd(.7, 1.7), pick(SOOT), { g: -16, drag: 1.7, s: Math.random() < .55 ? 3 : 2, floor: false }); }
  let n = 0; for (const f of G.foes) if (foeAlive(f) && Math.abs(f.x - x) < 34 * k + f.r && Math.abs(f.y - g) < 58) { const r = f.hurt({ dmg: Math.round(34 * k), poise: 60, dir: Math.sign(f.x - x) || 1, heavy: true, w: 2, fell: true, cut: -40 }); if (r !== 'none') n++; }
  if (n && how === 'back') { FX.text(P.x, P.y - 62, n > 1 ? 'Двоих разом!' : 'Возвращено!', C.gold[2]); G.slow = Math.max(G.slow, .16); }
  if (Math.abs(P.x - x) < 32 * k + 7 && P.y > g - 58 && P.y < g + 20) strikePlayer({ dmg: Math.round(22 * k), stam: 50, x: x === P.x ? x - P.face : x, push: 190, cut: -60, fell: k >= 1 });
  smite(x - 38 * k, x + 38 * k, g - 60, g + 6, 1, 2.4, null, { from: x, blast: true }); for (const f of G.foes) if (f.type === 'sapper' && f.duck && !(Math.abs(f.y - g) > 60)) f.duck(x);
}

/* ---------- рудокоп: весь удар в одном взмахе. Увернёшься — кайло уйдёт в пол ---------- */
const MN = {
  over: { anim: 'mnOver', near: 32, from: .68, to: .765, glint: .4, reach: 47, dmg: 22, stam: 36, push: 130, dash: [.54, .69, 175], reachy: true, cut: 64, big: true, slam: .715, plant: .72, link: 9, smear: { t0: .63, t1: .78 }, on: (f, r) => { f.met = r; } },
  hook: { anim: 'mnHook', near: 30, from: .36, to: .435, glint: .16, reach: 45, dmg: 14, stam: 24, push: 90, dash: [.26, .38, 190], reachy: true, cut: 46, link: .6, smear: { t0: .33, t1: .46 } },
  back: { anim: 'mnBack', near: 30, from: .305, to: .375, glint: .08, reach: 44, dmg: 13, stam: 22, push: 110, dash: [.22, .33, 150], cut: -44, link: 9, smear: { t0: .27, t1: .4 } },
};
const HEY = ['Хей-хо…', 'Хей-хо!', 'Ещё разок…', 'Тук. Тук.', 'Вглубь, вглубь…', 'Пятая смена…'], MET = new Set(['hit', 'block', 'broken', 'parry']);
class Miner extends Dwarf {
  constructor(x, o = {}) { super('miner', x, o.look || 'minerGrey', Object.assign({ hpMax: 78, souls: 48, speed: 50, poiseMax: 19, sight: 170, alertT: .54, wick: 1, acts: { alert: 'mnAlert', stuck: 'mnTug', loose: 'mnLoose' }, steps: { sa: 1.4, sb: .6, sway: 2.4, lift: 3.4, wa: 3 } }, o)); if (this.wall) { this.face = this.wall; this.state = 'work'; this.t = o.t ?? rnd(1.8); } }
  own() { return 'mn'; }
  start(a) { super.start(a); this.met = ''; }
  stunned() { return super.stunned() || this.state === 'stuck' && this.t > .12; }
  hold() { super.hold(); this.pin = .5; }
  chip() { const q = this.tip, x = q ? this.wx(q[0]) : this.x + this.face * 34, y = q ? this.wy(q[1]) + 4 : this.y - 18; crumbs(x, y, 'stone', 4, -this.face, .6); FX.sparks(x, y, -this.face, 4); snd('tapStone', this.x, .6); if (Math.random() < .24) this.say(pick(HEY), C.dust[2], 8); }
  update(dt) {
    if (this.dim(dt)) { if (this.dead) this.snuff(); return; } const s = this.state, d = this.dist();
    if (this.hail && riding() && CART.s === 'back' && CART.x - this.x < Math.min(236, V.w * .5 + 14) && this.say('О! Вагонетка!', C.spark[1], 0)) { this.hail = 0; this.face = 1; }
    if (s === 'idle' && this.wall && !this.aware) { this.face = this.wall; this.set('work'); return; }
    if (s === 'work') {
      this.vx *= .6; this.face = this.wall; const c = Math.floor((this.t + 1.9 - .555) / 1.9); if (c !== this.beat) { if (this.beat !== undefined && c > this.beat) this.chip(); this.beat = c; }
      if (this.aware || P.state !== 'die' && level(this.y, 40) && !(DEEP && walled(this.x, P.x, this.y, P.y)) && (d < earshot(40) * MOD.sight || this.toP() === this.face && d < 118 * MOD.sight)) { this.aware = false; this.wake(); } return;
    }
    if (s === 'stuck') {
      this.vx = 0; if (this.pin > 0) { this.pin -= dt; this.t = Math.min(this.t, .9); } const q = [.14, .42, .86]; if (this.tug < 3 && this.t > q[this.tug]) { this.tug++; const x = this.x + this.face * 32; snd('tapStone', this.x, .5); snd('creak', this.x, .4); FX.dust(x, 3, 4, 20, this.y); if (this.tug === 1) this.say(pick(['Застряло!', 'Да чтоб тебя!', 'Ну же!', 'Сейчас, сейчас…']), C.spark[1], 3); }
      if (this.t > 1.14) { this.set('loose'); snd('stone', this.x, .8); crumbs(this.x + this.face * 32, this.y - 4, 'stone', 9, -this.face); } return;
    }
    if (s === 'loose') { this.vx = this.t < .2 ? -this.face * 74 : this.vx * .8; if (this.t > .6) this.rest(.15, .5); return; } if (this.quiet()) return;
    if (s === 'chase') {
      const free = token(this) && !this.far(); this.keep(free ? 33 : 70, this.far() ? 70 : free ? 46 : 98, .7, .12); if (!free || this.cool > 0 || P.state === 'downed') return;
      if (d < 60) { const r = Math.random(); d < 36 && r < .4 || r < .3 ? this.begin(MN.hook) : r < .62 ? this.begin(MN.hook, MN.back) : this.begin(MN.over); }
    } else if (s === 'atk') {
      const a = this.atk; this.attackTick(a); if (this.state !== 'atk') return; if (a === MN.over && this.t > .84 && !MET.has(this.met)) { this.set('stuck'); this.vx = 0; return; } if (this.follow(68)) return; if (this.over()) this.rest(a === MN.over ? .5 : .3, .95);
    }
  }
  set(s) { super.set(s); if (s === 'stuck') this.tug = 0; if (s === 'work') this.beat = undefined; }
  /* свеча на шапке живёт, пока жив хозяин */
  snuff() { if (!this.wick) return; this.wick = 0; const q = this.head ? [this.wx(this.head[0] + 3), this.wy(this.head[1] - 11)] : [this.x, this.y - 46]; for (let i = 0; i < 7; i++) part(q[0] + rnd(-1, 1), q[1] - i * 1.5, rnd(-5, 5), rnd(-26, -10), rnd(.6, 1.3), pick(C.ash), { g: -8, drag: .8, floor: false }); }
  petrify() { this.snuff(); super.petrify(); }
  glim() { return this.wick && this.head && !this.dead ? [this.wx(this.head[0] + 4), this.wy(this.head[1] - 12), 58, MINE.lamp, .86 + Math.sin(G.t * 13 + this.home) * .06, .3] : null; }
  stance() { return shade(this, MN_IDLE); }
  trim(p, s) { if (s === 'work') Object.assign(p, sample('mnWork', this.t, true)); p.wick = this.wick; p.drift = clamp(-this.vx * this.face * .05, -3.4, 3.4); }
}

/* ---------- щитоносец: стена с топором ---------- */
const DG = {
  chop: { anim: 'dgChop', near: 28, from: .585, to: .67, glint: .3, reach: 46, dmg: 20, stam: 30, push: 120, dash: [.48, .6, 170], reachy: true, cut: 54, link: 9, smear: { t0: .55, t1: .69 } },
  bash: { anim: 'dgBash', near: 20, from: .355, to: .45, glint: .08, reach: 39, dmg: 10, stam: 42, push: 210, dash: [.28, .42, 260], reachy: true, cut: 0, parry: false, link: .62 },
  low: { anim: 'dgLow', near: 28, from: .425, to: .51, glint: .2, reach: 47, dmg: 15, stam: 26, push: 90, dash: [.36, .46, 140], cut: -10, low: true, link: .74, smear: { t0: .385, t1: .55 } },
};
class Dvergr extends Dwarf {
  constructor(x, o = {}) { super('dvergr', x, o.look || 'dvergr', Object.assign({ hpMax: 84, souls: 64, speed: 36, poiseMax: 22, sight: 180, mail: true, r: 9, alertT: .7, acts: { alert: 'dgAlert' }, steps: { sa: 1, sb: .6, sway: 1.8, lift: 3.2 } }, o)); }
  own() { return 'dg'; }
  guarding() { return !this.dead && (['alert', 'chase'].includes(this.state) || this.state === 'atk' && this.t < (this.atk === DG.bash ? .46 : this.atk === DG.low ? .4 : .42)); }
  update(dt) {
    if (this.dim(dt) || this.quiet()) return; const s = this.state, d = this.dist();
    if (s === 'chase') {
      const free = token(this) && !this.far(); this.keep(free ? 28 : 62, this.far() ? 70 : free ? 44 : 88, .55, .1); if (!free || P.state === 'downed') return; if (d < 38 && (this.cool < .4 || this.wantBash)) { this.wantBash = false; Math.random() < .5 ? this.begin(DG.bash, DG.chop) : this.begin(DG.bash); return; }
      if (this.cool > 0 || d > 60) return; const r = Math.random(); r < .4 ? this.begin(DG.chop) : r < .7 ? this.begin(DG.low, DG.chop) : r < .85 ? this.begin(DG.low) : this.begin(DG.bash, DG.low);
    } else if (s === 'atk') {
      const a = this.atk; this.attackTick(a); if (this.state !== 'atk') return; if (a === DG.low && this.t > .38 && this.t < .5) { const q = this.tip; if (q && this.wy(q[1]) > this.y - 7) FX.sparks(this.wx(q[0]), this.y - 2, this.face, 2); if (!this.scr) { this.scr = true; snd('clang', this.x, .3); } } if (this.follow(70)) { this.scr = false; return; } if (this.over()) { this.scr = false; this.rest(.35, 1); }
    } else if (s === 'alert') { /* топором о щит */ }
  }
  /* два удара топором о щит слышно раньше, чем видно его самого */
  quiet() { if (this.state === 'alert') for (const [i, q] of [.2, .42].entries()) if (this.t > q && (this.knk | 0) <= i) { this.knk = i + 1; snd('block', this.x, .7); FX.sparks(this.x + this.face * 14, this.y - 24, this.face, 4); } return super.quiet(); }
  set(s) { super.set(s); if (s === 'alert') this.knk = 0; }
  stance() { return shade(this, DG_IDLE); }
}

/* ---------- подрывник ---------- */
const SPA = { poke: { anim: 'spPoke', near: 26, from: .33, to: .41, glint: .12, reach: 47, dmg: 8, stam: 14, push: 110, dash: [.28, .36, 160], cut: 0, thrust: true, hot: .6, link: 9, on: (f, r) => { if (r === 'hit') scorch(1); } } };
class Sapper extends Dwarf {
  constructor(x, o = {}) { super('sapper', x, o.look || 'sapper', Object.assign({ hpMax: 44, souls: 54, speed: 66, poiseMax: 11, sight: 230, melee: false, alertT: .56, tossT: rnd(.2, .8), acts: { alert: 'spAlert', toss: 'spToss', spring: 'spHop', cower: 'spCower' }, steps: { sa: 1.4, sb: 3, sway: 2, wa: 3, lift: 4 }, breath: 3 }, o)); }
  own() { return 'sp'; }
  /* сам грома боится: уши заткнул и присел */
  duck(x) { if (!foeAlive(this) || !['idle', 'chase', 'back', 'alert'].includes(this.state) || Math.abs(this.x - x) > 170) return; this.aware = true; this.set('cower'); }
  update(dt) {
    if (this.state !== 'statue' && this.dead) { this.base(dt); this.burnOut(dt); return; } if (this.dim(dt) || this.quiet()) return; const s = this.state, d = this.dist(); this.tossT -= dt;
    if (s === 'chase') {
      const room = Math.abs(this.x - this.home) < 170; this.melee = d < 58; this.keep(room ? 82 : 0, Math.min(158, V.w * .5 - 30), 1); if (P.state === 'downed') return;
      if (d < 52 && room && this.hopT !== Math.floor(G.t / 1.6)) { this.hopT = Math.floor(G.t / 1.6); this.set('spring'); FX.dust(this.x, 5); return; } if (d < 46 && this.cool <= 0 && !this.far() && token(this)) { this.begin(SPA.poke); return; }
      if (this.tossT <= 0 && d > 48 && d < Math.min(220, V.w * .5 + 14) && Math.abs(P.y - this.y) < 70 && G.hurls.filter(h => h.kind === 'bomb').length < 2) { this.tossT = rnd(2.4, 3.8); this.vx *= .4; this.set('toss'); }
    } else if (s === 'toss') {
      this.vx *= .85; if (this.t < .7) this.face = this.toP(); if (!this.g1 && this.t > .42) { this.g1 = true; snd('fuse', this.x, .7); FX.glint(this.x + this.face * 12, this.y - 34); }
      if (!this.done && this.t >= .88) { this.done = true; const x = this.x + this.face * 14, y = this.y - 34, tx = clamp(P.x + P.vx * .35 - this.face * 6, this.x - 215, this.x + 215), dx = tx - x, T = clamp(Math.abs(dx) / 210, .46, .95), g = 620; G.hurls.push({ kind: 'bomb', x, y, vx: dx / T, vy: (P.y - 6 - y) / T - g * T / 2, g, t: 0, a: 0, va: this.face * 9, f: T + 1.15, src: this }); snd('swing', this.x, 1); this.say(pick(['Лови!', 'Береги бороду!', 'Рванёт!', 'Держи подарок!']), C.spark[1], 5); } if (this.t > 1.24) this.rest(.3, .8);
    } else if (s === 'spring') { this.vx = this.t < .3 ? -this.face * 170 : this.vx * .84; this.lift = this.t < .3 ? -Math.sin(this.t / .3 * Math.PI) * 8 : 0; if (this.t > .52) { this.tossT = Math.min(this.tossT, .15); this.rest(.4, .8); } }
    else if (s === 'cower') { this.vx *= .8; if (this.t > .95) { if (Math.random() < .4) this.say(pick(['Уже всё?', 'Громко…']), C.dust[2], 3); this.rest(.1, .4); } }
    else if (s === 'atk') { this.attackTick(this.atk); if (this.state === 'atk' && this.over()) this.rest(.5, 1); }
  }
  /* бочонок за спиной ещё тлеет */
  burnOut(dt) { if (this.popped || this.sunk) return; if (this.fuse === undefined) { this.fuse = 1.25; snd('fuse', this.x, 1.3); if (Math.abs(P.x - this.x) < 90) FX.text(this.x, this.y - 40, 'Бочонок!', C.ember[3]); } this.fuse -= dt; this.dis = Math.min(this.dis, .02); if (Math.random() < .85) part(this.x - this.face * 8 + rnd(-4, 4), this.y - rnd(8, 16), rnd(-50, 50), rnd(-130, -30), rnd(.15, .4), pick(C.ember), { g: 120, glow: true, floor: false }); if (this.fuse <= 0) { this.popped = true; boomAt(this.x, this.y - 6, 1.35); this.gone = true; } }
  hurt(o) { const r = super.hurt(o); if (this.burnT > 0 && this.dead) this.fuse = .3; return r; }
  glim() { const q = this.tip; return q && !this.dead && this.state !== 'statue' ? [this.wx(q[0]), this.wy(q[1]), 46, '#ff9d4c', .8 + Math.sin(G.t * 11 + this.home) * .08, .3] : null; }
  stance() { return shade(this, SP_IDLE); }
  trim(p, s) { if (s === 'toss' && this.t > .15 && this.t < .88) p.item = 'bomb'; }
}

/* ---------- надсмотрщик: шар на цепи находит тебя и за щитом ---------- */
const WDA = {
  over: { anim: 'wdOver', near: 44, from: .8, to: .9, glint: .44, reach: 66, dmg: 28, stam: 0, push: 150, unblock: true, dash: [.66, .8, 160], reachy: true, cut: 62, big: true, slam: .86, plant: .84, link: 9 },
  lash: { anim: 'wdLash', near: 42, from: .585, to: .69, glint: .3, reach: 68, dmg: 19, stam: 34, push: 130, dash: [.48, .6, 170], reachy: true, cut: 4, link: .86 },
  low: { anim: 'wdLow', near: 42, from: .52, to: .62, glint: .24, reach: 66, dmg: 17, stam: 30, push: 100, dash: [.42, .54, 150], reachy: true, cut: -8, low: true, link: .82 },
};
const FLN = 5, FLS = 3.9; /* звеньев и длина одного */
/* Цепь живёт в мире: первое звено держит рукоять, последнее — тяжёлый шар. Он опаздывает за рукой и догоняет её.
   n — сколько звеньев, k — размер; spin — шар ведёт рука по лежачему кругу над рукоятью: w — где он, m — насколько послушен; pin — шар прижат к точке мира; slick — в ударе шар скользит по земле, а не вязнет;
   calm — рука не бьёт: шар быстро успокаивается и висит с той стороны, где рукоять, а не летает перед лицом */
function swingRope(A, dt, { n, k, spin, pin, slick, calm, long = 1 }) {
  if (!A.tip || !A.L) return 0;
  /* на медленном экране шагов больше, чем кадров: они копятся, пока рука не нарисована заново, и проходятся разом по дуге */
  const T = A.debt = Math.min((A.debt || 0) + dt, 4 / 60 + dt); if (A.tip === A.tipWas || T <= 0) return 0; A.tipWas = A.tip; A.debt = 0;
  const ax = A.wx(A.tip[0]), ay = A.wy(A.tip[1]), seg = FLS * k * long, H = 4 * clamp(Math.round(T * 60), 1, 5), h = T / H; let R = A.rope;
  if (!R || R.length !== n + 1 || Math.hypot(R[0].x - ax, R[0].y - ay) > 80) { R = A.rope = Array.from({ length: n + 1 }, (_, i) => ({ x: ax, y: ay + i * seg, px: ax, py: ay + i * seg })); A.comet = []; A.ropeH = h; A.haft = null; }
  const hx = A.hand ? A.wx(A.hand[0]) : ax, hy = A.hand ? A.wy(A.hand[1]) : ay, now = [hx, hy, Math.atan2(ay - hy, ax - hx), Math.hypot(ax - hx, ay - hy)], was = A.haft || now, turn = Math.atan2(Math.sin(now[2] - was[2]), Math.cos(now[2] - was[2])), w0 = spin ? A.spinW ?? spin.w : 0; A.haft = now; A.spinW = spin ? spin.w : undefined;
  const vk0 = h / (A.ropeH || h), fade = calm ? .968 : .993, gy = A.floor(A.x) - 3.6 * k, tx = (ax - A.x) * A.face, lim = !calm ? 0 : tx > 6 ? -2.5 : tx < -4 ? 2.5 : 0; A.ropeH = h;
  for (let s = 1; s <= H; s++) { const vk = (s === 1 ? vk0 : 1) * fade, u = s / H, a = was[2] + turn * u, L = lerp(was[3], now[3], u), X = lerp(was[0], hx, u) + Math.cos(a) * L, Y = lerp(was[1], hy, u) + Math.sin(a) * L;
    for (let i = 1; i <= n; i++) { const q = R[i], vx = (q.x - q.px) * vk, vy = (q.y - q.py) * vk; q.px = q.x; q.py = q.y; q.x += vx; q.y += vy + 1000 * h * h; }
    if (spin) { const q = R[n], m = spin.m * .3, w = lerp(w0, spin.w, u); q.x += (X + A.face * Math.cos(w) * (spin.r ?? seg * n * .96) - q.x) * m; q.y += (Y + (spin.dy ?? -5 * k) + Math.sin(w) * (spin.ry ?? 4.6 * k) - q.y) * m; }
    if (pin) { const q = R[n]; q.x += (pin[0] - q.x) * .5; q.y += (pin[1] - q.y) * .5; }
    R[0].x = X; R[0].y = Y;
    for (let it = 0; it < 9; it++) for (let i = 1; i <= n; i++) { const A = R[i - 1], B = R[i], dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || .01; if (d <= seg) continue; const e = (d - seg) / d, wa = i === 1 ? 0 : 1, wb = i === n ? .22 : 1, m = e / (wa + wb); A.x += dx * m * wa; A.y += dy * m * wa; B.x -= dx * m * wb; B.y -= dy * m * wb; }
    for (let i = 1; i <= n; i++) { const q = R[i], f = i === n ? gy : gy + 3 * k; if (q.y > f) { if (i === n && q.y - q.py > 2.4 * h * 60 / H * 4 && !(A.clk > G.t)) { A.clk = G.t + .3; snd('tapStone', q.x, .5); FX.dust(q.x, 2, 4, 16, f + 3); } q.y = f; q.py = q.y; q.px = lerp(q.px, q.x, slick && (q.x - q.px) * A.face > 0 ? .05 : .26); } }
    if (lim) for (let i = 1; i <= n; i++) { const q = R[i], d = (q.x - X) * A.face; if (lim < 0 ? d < lim : d > lim) { q.x += (X + lim * A.face - q.x) * .24; q.px = lerp(q.px, q.x, .3); } }
    A.comet.push({ x: R[n].x, y: R[n].y }); while (A.comet.length > (spin && spin.tail || 26)) A.comet.shift();
  }
  return T;
}
class Warden extends Dwarf {
  constructor(x, o = {}) { super('warden', x, 'warden', Object.assign({ hpMax: 225, souls: 230, speed: 54, poiseMax: 38, sight: 190, r: 10, mid: 25, heavyBody: true, mail: true, alertT: .8, dims: [190, 140, 92, 108], acts: { alert: 'wdAlert' }, steps: { sa: 1, sb: 2.4, sway: 1.6, wa: 2 }, breath: 1.9 }, o)); this.rope = null; this.comet = []; if (this.sits) { this.state = 'sit'; this.face = this.sits; } }
  own() { return 'wd'; }
  update(dt) {
    if (this.dim(dt)) return; const s = this.state, d = this.dist();
    if (s === 'sit') { this.vx = 0; this.face = this.sits; if (this.aware || P.state !== 'die' && level(this.y, 40) && d < (this.toP() === this.face ? 176 * MOD.sight : earshot(60)) && !walled(this.x, P.x, this.y, P.y)) { this.aware = false; this.wake(); this.say('Кто не на смене?!', C.spark[1], 0); } return; } if (this.quiet()) return;
    if (s === 'chase') {
      const free = token(this) && !this.far(); this.keep(free ? 40 : 66, this.far() ? 70 : free ? 62 : 92, .7, .11); if (!free || this.cool > 0 || P.state === 'downed' || d > 80) return; const r = Math.random(), up = P.state === 'block';
      up && r < .6 || r < .3 ? this.begin(WDA.over) : r < .55 ? this.begin(WDA.lash) : r < .72 ? this.begin(WDA.low) : r < .88 ? this.begin(WDA.lash, WDA.low) : this.begin(WDA.low, WDA.over);
    } else if (s === 'atk') {
      const a = this.atk; if (a === WDA.over && this.t > .16 && this.t < .7) { const c = Math.floor(this.t / .2); if (c !== this.wh) { this.wh = c; snd('whirlS', this.x, .8); } } this.attackTick(a); if (this.state !== 'atk') return; if (this.follow(84)) return; if (this.over()) this.rest(a === WDA.over ? .7 : .4, 1.15);
    }
  }
  /* раскручивает над головой, а потом бьёт */
  simCloth(dt) { super.simCloth(dt); const a = this.state === 'atk' && this.atk === WDA.over ? this.t : -1; swingRope(this, dt, { n: FLN, k: this.L.k, spin: a > .13 && a < .62 ? { w: (a - .13) * TAU * 3.2, m: smooth((a - .13) / .1) } : null }); }
  rigging(p) { p.flail = this.rope && this.loc({ p: this.rope }); p.comet = this.comet.length > 1 && !this.stoneK ? this.loc({ p: this.comet }) : null; }
  die(o) { super.die(o); if (this.apart && this.rope) { const q = this.rope[FLN], b = new Buf(16, 16); flailBall(b, 8, 8, this.L.k, 0); b.outline(EDGE); G.bits.push({ buf: b, flip: false, x: q.x, y: q.y, vx: o.dir * rnd(50, 110), vy: -rnd(90, 150), a: 0, va: rnd(-9, 9), t: 0, life: 2.2, dirt: this.gore, r: 5 }); } }
  stance() { return shade(this, WD_IDLE); }
  draw() { if (this.state === 'sit') { const p = sample('wdSit', this.t % 4.4); this.life(p, 1.3, .6); this.paint(p, 'sit'); return; } super.draw(); }
}
/* шар с шипами: чугун, медный поясок, блик. a — как повёрнут */
function flailBall(b, x, y, k, a) {
  const m = HUE.iron, c = MINE.copper, r = 4.3 * k; for (let i = 0; i < 8; i++) { const q = a + i * TAU / 8, s = Math.sin(q), u = Math.cos(q); b.capsule(x + u * (r - 1), y + s * (r - 1), 1.1 * k, x + u * (r + 2.3 * k), y + s * (r + 2.3 * k), .4, m[s < -.3 ? 5 : s < .4 ? 4 : 2]); }
  b.ellipse(x, y, r, r, m[1]); b.ellipse(x + .4, y - .5, r - .9, r - .9, m[2]); b.ellipse(x + r * .24, y - r * .3, r * .52, r * .48, m[4]); b.set(x + r * .36, y - r * .46, m[5]); const q = Math.cos(a), s = Math.sin(a); b.path([x - q * r * .92, y - s * r * .92, x + q * r * .92, y + s * r * .92], c[2]); b.set(x + q * r * .3, y + s * r * .3, c[4]);
}
/* след шара: сужается к хвосту, светлая сердцевина и тёмный край — двумя ровными тонами, как у клинков */
let _cm = new Uint8Array(0);
function cometTail(b, t, k, hot) {
  const n = t.length - 1, hi = hot ? [255, 226, 130] : [255, 244, 216], lo = hot ? [238, 104, 30] : [186, 172, 150], got = []; if (n < 2) return; if (_cm.length < b.w * b.h) _cm = new Uint8Array(b.w * b.h); const M = _cm;
  for (let i = 1; i <= n; i++) {
    const A = t[i - 1], B = t[i], d = Math.hypot(B.x - A.x, B.y - A.y), v = clamp((d - 1.5) / 2.4, 0, 1), u = i / n, r = 3.9 * k * Math.pow(u, .85), lv = Math.ceil(v * u * 7); if (lv <= 0 || r < .5) continue;
    for (let j = 0, m = Math.max(1, Math.ceil(d / .8)); j < m; j++) { const x = lerp(A.x, B.x, j / m), y = lerp(A.y, B.y, j / m), R = Math.ceil(r); for (let e = -R; e <= R; e++) for (let f = -R; f <= R; f++) { const q = Math.hypot(e, f); if (q > r) continue; const X = Math.round(x + e), Y = Math.round(y + f); if (X < 0 || Y < 0 || X >= b.w || Y >= b.h) continue; const o = Y * b.w + X, w = q < r * .4 ? 8 + lv : lv; if (w > M[o]) { if (!M[o]) got.push(o); M[o] = w; } } }
  }
  for (const o of got) { const q = M[o], core = q > 8; M[o] = 0; veil(b.d, o, core ? hi : lo, Math.round((core ? q - 8 : q) / 7 * (core ? 165 : 92))); }
}
/* рисуется при рукояти: сперва след шара, поверх рукояти — звенья и шар */
const chainAt = (b, H, wa, s, k, phase, p) => {
  const W = WEAPON.flailhaft, cw = Math.cos(wa), sw = Math.sin(wa), E = [H[0] + cw * W.len * s, H[1] + sw * W.len * s], N = p.links || FLN;
  if (!phase) {
    if (!p.comet) return; const t = p.comet.slice(), n = t.length, A = t[n - 2], B = t[n - 1], q = p.flail && !p.ring ? hangFrom(p.flail, E) : null; /* шар нарисован чуть дальше последней точки пути: след дотягивается до него дугой */
    if (q && n > 1) { const Z = q[q.length - 1], cx = B.x + (B.x - A.x) * 2, cy = B.y + (B.y - A.y) * 2; for (let i = 1; i <= 5; i++) { const u = i / 5, v = 1 - u; t.push({ x: v * v * B.x + 2 * u * v * cx + u * u * Z.x, y: v * v * B.y + 2 * u * v * cy + u * u * Z.y }); } } cometTail(b, t, k, p.hot); return;
  }
  const q = p.ring ? Array.from({ length: N + 1 }, (_, i) => ({ x: E[0] + cw * i * FLS * k * s, y: E[1] + sw * i * FLS * k * s })) : p.flail ? hangFrom(p.flail, E) : Array.from({ length: N + 1 }, (_, i) => ({ x: E[0], y: E[1] + i * FLS * k })), m = HUE.iron, n = q.length - 1; /* в вихре цепь натянута и продолжает рукоять */
  for (let i = 1; i <= n; i++) { const A = q[i - 1], B = q[i], x = (A.x + B.x) / 2, y = (A.y + B.y) / 2; if (i & 1) { b.path([A.x, A.y, B.x, B.y], m[1], 2); b.path([A.x, A.y, B.x, B.y], m[4]); } else { b.ellipse(x + .5, y + .5, 2.2 * k, 2.2 * k, m[1]); b.ellipse(x + .5, y + .2, 1.5 * k, 1.5 * k, m[3]); b.set(x, y, m[0]); } }
  const A = q[n - 1], B = q[n]; flailBall(b, B.x, B.y, k, Math.atan2(B.y - A.y, B.x - A.x));
};
LOOK.warden.fx.blade = chainAt;

/* ---------- медный страж: печь на ногах. Каждый удар разогревает его, а перегревшись, он распахивает топку ---------- */
const CGA = {
  scoop: { anim: 'cgScoop', near: 40, from: .64, to: .745, glint: .32, reach: 70, dmg: 26, stam: 44, push: 170, dash: [.54, .68, 190], reachy: true, cut: -52, fell: true, big: true, link: 9, smear: { t0: .58, t1: .8 } },
  smash: { anim: 'cgSmash', near: 46, from: .935, to: 1.03, glint: .5, reach: 74, dmg: 34, stam: 0, push: 160, unblock: true, dash: [.7, .93, 170], reachy: true, cut: 70, fell: true, big: true, slam: .965, plant: .96, link: 9, smear: { t0: .87, t1: 1.02 } },
};
class Copper extends Wild {
  constructor(x, o = {}) { super('copper', x, 'copperman', Object.assign({ hpMax: 205, souls: 190, speed: 30, poiseMax: 60, r: 14, mid: 31, sight: 185, heavyBody: true, huge: true, mail: true, gore: C.ember, voice: 'cgWake', deathVoice: 'cgFall', heat: .24, alertT: 1.02, leash: 380, dims: [250, 184, 116, 148], acts: { alert: 'cgAlert', vent: 'cgVent', seal: 'cgSeal' }, steps: { sa: .6, sb: 1.8, sway: 2.2, lift: 2.8 }, breath: 1.1, tread0: 0 }, o)); }
  own() { return 'cg'; }
  thump(x) { snd('stompB', x, .4); snd('tapIron', x, .25); shake(.6); FX.dust(x, 3, 8, 26, this.floor(x)); }
  stunned() { return super.stunned() || this.state === 'vent' && this.t > .4; }
  hold() { super.hold(); if (this.state === 'vent') this.t = Math.min(this.t, 1.2); }
  /* точка топки в мире */
  core() { return [this.x + this.face * 3, this.y - 33]; }
  steam(n, up = 1) { const [x, y] = this.core(); for (let i = 0; i < n; i++) part(x + rnd(-14, 14), y + rnd(-22, 12), rnd(-46, 46), rnd(-70, -14) * up, rnd(.5, 1.2), pick(STEAM), { g: -30, drag: 1.7, s: pick([2, 3, 3]), floor: false }); }
  hurt(o) {
    const open = this.state === 'vent' || this.state === 'stun' || o.crit; if (!open && !o.heavy && !this.dead) { o = { ...o, dmg: Math.max(1, Math.round(o.dmg * .5)), poise: o.poise * .5 }; snd('tapIron', this.x, 1); FX.sparks(this.x + -o.dir * 12, this.y - 34, -o.dir, 7); if (!G.seen.copper) { G.seen.copper = 1; hint('Медь клинку не поддаётся', 'бей сильно или жди, пока он перегреется', 5); } } else if (this.state === 'vent' && !o.crit) o = { ...o, dmg: Math.round(o.dmg * 1.3) };
    return super.hurt(o);
  }
  update(dt) {
    this.base(dt); if (this.dead) return; const s = this.state, d = this.dist(); if (Math.abs(this.vx) > 6) { const q = Math.floor(this.ph / Math.PI); if (q !== this.tread0) { this.tread0 = q; this.thump(this.x + this.face * 6); } }
    if (s === 'vent') {
      this.vx *= .8; this.heat = lerp(this.heat, .12, dt * .9); if (!this.blown && this.t > .36) { this.blown = true; snd('hiss', this.x, 1.3); snd('clang', this.x, .8); this.steam(26); const [x, y] = this.core(); FX.ring(x, y, 40, '#ffd9a0', .3); lamp(x, y, 120, '#ff9a4a', .5); this.say('Перегрелся!'); } if (this.blown && Math.random() < .55) this.steam(1, .7);
      if (this.t > 2.5) this.set('seal'); return;
    }
    if (this.limp(dt)) return; if (s === 'seal') { if (!this.shut1 && this.t > .32) { this.shut1 = true; snd('clang', this.x); shake(1); } if (this.t > .62) this.rest(.1, .5); return; } this.heat = Math.max(.22, this.heat - dt * .018); if (this.quiet()) return;
    if (s === 'chase') {
      const free = token(this) && !this.far(); this.keep(free ? 38 : 70, this.far() ? 74 : free ? 64 : 100, .5, .07); if (!free || this.cool > 0 || P.state === 'downed' || d > 84) return; const r = Math.random(); this.begin(r < (P.state === 'block' ? .35 : .58) ? CGA.scoop : CGA.smash);
    } else if (s === 'atk') {
      const a = this.atk; if (a === CGA.scoop && this.t > .3 && this.t < .66 && this.tip && Math.random() < .6) FX.sparks(this.wx(this.tip[0]), this.y - 1, -this.face, 1); this.attackTick(a); if (this.state !== 'atk') return;
      if (a === CGA.smash && this.boomed && !this.wv) { this.wv = true; const x = this.x + this.face * 66; snd('slam', x, .8); shake(4); kick(0, 6); for (const k of [-1, 1]) G.waves.push({ x: x + k * 8, dir: k, t: .3, hot: false, free: true, bed: this.mineBed }); }
      if (this.over()) { this.wv = false; this.heat = Math.min(1, this.heat + (a === CGA.smash ? .42 : .3)); if (this.heat > .93) { this.blown = this.shut1 = false; this.set('vent'); } else this.rest(.45, 1.1); }
    }
  }
  say(s) { if (!G.seen.vent) { G.seen.vent = 1; shout(this, s, C.spark[1]); } }
  /* рассыпается всегда: звон листов, пар, и двое угольков выскакивают из топки */
  die(o) { const on = -this.floor(this.x), x = this.x; super.die({ ...o, crit: true }); snd('clang', x, 1.2); snd('boom', x, .5); this.steam(20); const y = this.y - 30; FX.embers(x, y, 26, 120); lamp(x, y, 130, '#ff9a4a', .5); for (const k of [-1, 1]) later(.06, () => G.foes.push(new Cinder(x + k * 8, { on, spat: [k * rnd(70, 120), -rnd(170, 220)] }))); }
  glim() { if (this.dead) return null; const [x, y] = this.core(), v = this.state === 'vent' ? 1 : 0; return [x, y, 72 + this.heat * 34 + v * 26, '#ff9a4a', .86 + this.heat * .3 + Math.sin(G.t * 12 + this.home) * .07, .34 + this.heat * .16]; }
  stance() { return CG_IDLE; }
  trim(p) { p.heat = this.heat; if (this.state !== 'vent' && this.state !== 'seal') p.vent = 0; }
}
Object.assign(SFX, {
  /* страж проснулся: тяга в топке, лязг пластин; развалился: листы один за другим */
  cgWake: (v, p, a) => { a.n({ type: 'lowpass', f: 300, f2: 900, d: .7, a: .2, v: .4 * v, pan: p }); a.o({ w: 'sawtooth', f: 58, f2: 84, d: .8, a: .1, v: .24 * v, lp: 420, trem: 15, pan: p, echo: .3 }); for (const [t, f] of [[.34, 640], [.42, 910]]) a.o({ w: 'triangle', f, f2: f * .97, d: .24, v: .09 * v, dl: t, pan: p, echo: .3 }); },
  cgFall: (v, p, a) => { for (let i = 0; i < 8; i++) { const f = 420 + Math.random() * 1300, t = i * .07 + Math.random() * .04; a.o({ w: 'triangle', f, f2: f * .95, d: .22, v: .1 * v, dl: t, pan: p, echo: .3 }); a.n({ f: f * 2, d: .04, v: .22 * v, dl: t, pan: p, q: 2 }); } a.o({ f: 110, f2: 38, d: .5, v: .6 * v, pan: p }); },
  snore: (v, p, a) => { a.o({ w: 'sawtooth', f: 74, f2: 96, d: .85, a: .3, v: .13 * v, lp: 420, trem: 24, pan: p }); a.n({ f: 520, f2: 700, d: .8, a: .3, v: .07 * v, pan: p, q: 1.4 }); a.n({ f: 1500, f2: 800, d: .7, a: .2, v: .045 * v, dl: 1.15, pan: p, q: 1 }); },
});

/* ---------- уголёк: выпрыгнул из печи и рад бы кого-нибудь поджечь. Ударишь — полетит, куда ударил ---------- */
const COALR = ramp('#0f0b0a #211815 #372923 #54413a #7a6256');
function drawCoal(b, X, Y, o) {
  const q = o.sq || 0, rx = 6.8 * (1 + q * .24), ry = 6.2 * (1 - q * .28), cy = Y - (o.ball ? 0 : 2.4 - Math.max(0, q) * 1.6) - ry, c = Math.cos(o.a || 0), s = Math.sin(o.a || 0), at = (x, y) => [X + x * c - y * s, cy + x * s + y * c], hot = clamp(o.hot ?? .6, 0, 1), beat = .5 + .5 * Math.sin(G.t * 5 + (o.seed || 0));
  if (!o.ball) for (const [i, f] of [[-2.7, o.f1 || 0], [2.5, o.f2 || 0]]) { const x = X + i + f; b.path([X + i, cy + ry * .6, x, Y - 2], COALR[1], 2); b.rect(x - 1, Y - 2, 4, 2, COALR[0]); b.rect(x - 1, Y - 2, 3, 1, COALR[2]); }
  { const f = at(-1, -ry * .72); flameAt(b, f[0], f[1], o.vx || 0, .42 + hot * .34, o.seed || 0); const e = at(2.6, -ry * .6); flameAt(b, e[0], e[1], o.vx || 0, .26 + hot * .2, (o.seed || 0) + 3); }
  const R = [1, .9, 1.05, .93, 1.03, .88, 1.02, .95, 1.06, .92], pts = []; R.forEach((r, i) => { const a = i / R.length * TAU + .3; pts.push(...at(Math.cos(a) * rx * r, Math.sin(a) * ry * r)); });
  b.poly(pts, (x, y) => { const u = (x + .5 - X) / rx, v = (y + .5 - cy) / ry, t = 2 + (u * .6 - v * .9 > .55 ? 1 : 0) - (u * .5 - v * .7 < -.42 ? 1 : 0) + (vnoise(x - rn(X) + 40, y - rn(cy) + 40, 6) > .8 ? 1 : 0); return COALR[clamp(t, 0, 4)]; });
  for (const [k, l] of [[0, [-5.6, 1, -3.4, -.4, -2.6, 1.8, -.6, 2.4]], [1, [-3.4, -.4, -3, -3, -1.6, -4.6]], [2, [1, 4.8, 2.2, 3, 4.6, 3.6]]]) { const a = []; for (let i = 0; i < l.length; i += 2) a.push(...at(l[i] * rx / 6.8, l[i + 1] * ry / 6.2)); b.path(a, GLOW[1 + rn(hot * .8 + beat * .7 + (k ? 0 : .3))]); }
  const eyes = [], look = clamp(o.look || 0, -1, 1); for (const x of [.6, 4.2]) { const e = at(x + look * .5, -1.2 + (o.gz || 0)), ex = rn(e[0]), ey = rn(e[1]); b.rect(ex - 1, ey - 1, 4, 4, COALR[0]); if (o.lid !== 0) { b.rect(ex, ey, 2, 2, LITD); eyes.push(ex, ey); } else b.rect(ex, ey + 1, 2, 1, COALR[3]); }
  if (o.jaw) { const m = at(3.2, 2.6); b.rect(rn(m[0]) - 1, rn(m[1]), 3, rn(1 + o.jaw * 2), GLOW[3]); } return { eyes, top: at(0, -ry) };
}
class Cinder extends Wild {
  constructor(x, o = {}) {
    super('cinder', x, null, Object.assign({ hpMax: 9, souls: 9, speed: 78, poiseMax: 1, r: 6, mid: 8, sight: 190, gore: C.ember, voice: 'coalHop', deathVoice: 'coalPop', alertT: .3, dims: [72, 72, 36, 54], seed: rnd(TAU), hopT: rnd(.1, .4), sq: 0, sv: 0, sp: 0, hot: .5 }, o));
    if (o.spat) { this.state = 'spat'; this.aware = true; this.vx = o.spat[0]; this.vz = -o.spat[1]; this.alt = 40; this.lift = -40; this.y -= 40; this.face = Math.sign(this.vx) || 1; }
  }
  limp() { return false; } limpNow() { return false; } parried() { this.bat(P.face, 330); shout(this, 'Отбит!', C.gold[1]); }
  /* отлетает огненным мячом и лопается на первом, кто подвернётся */
  bat(dir, v) { this.set('ball'); this.vx = dir * v; this.vz = 170; this.alt = Math.max(this.alt, 3); this.aware = true; this.n = 0; snd('coalHop', this.x, 1.4); FX.embers(this.x, this.y - 6, 9, 80); }
  hurt(o) { if (this.dead) return 'none'; this.flash = FLASH; if (o.poise >= 50 && !o.blade) { this.pop(); return 'kill'; } this.bat(o.dir, 250 + (o.w || 1) * 60); return 'hit'; }
  die() { this.pop(); }
  pop(on) {
    if (this.gone) return; const x = this.x, y = this.y - 7; this.dead = this.gone = true; this.hp = 0; snd('coalPop', x, 1.2); FX.ring(x, y, 24, '#ffd98a', .2); FX.embers(x, y, 18, 110); lamp(x, y, 80, '#ff9a4a', .22); for (let i = 0; i < 6; i++) part(x, y, rnd(-70, 70), rnd(-130, -20), rnd(.4, .9), COALR[1 + (i & 1)], { g: 420, s: 2 }); spill(x, this.y, Math.round(this.souls * MOD.embers));
    if (on) { on.hurt({ dmg: 24, poise: 28, dir: Math.sign(this.vx) || 1, w: 1.5, cut: -30 }); ignite(on, 2); impact(x, y, Math.sign(this.vx) || 1, -20, 1.4); FX.text(x, y - 34, 'Горячо!', C.ember[3]); }
  }
  ballT(dt) {
    this.t += dt; this.flash = Math.max(0, (this.flash || 0) - dt); this.vz -= 900 * dt; this.alt += this.vz * dt; this.sp += this.vx * dt / 6; const to = this.x + this.vx * dt, x = blocked(this.x, to, this.y, 6, 10), l = this.ledge; if (Math.abs(x - to) > .5) { this.x = x; this.pop(); return; } this.x = x;
    if (l && (x < l.x0 || x > l.x1)) { const top = hOf(l, clamp(x, l.x0, l.x1)); this.ledge = floorFor(x, top - 3, l); this.alt += top - (this.ledge ? hOf(this.ledge, x) : heightAt(x)); }
    if (this.alt <= 0) { this.alt = 0; if (++this.n > 2) { this.y = this.floor(x); this.pop(); return; } this.vz = 130; snd('coalHop', x, .7); FX.embers(x, this.floor(x) - 2, 3, 50); } this.lift = -this.alt; this.y = this.floor(x) - this.alt; if (Math.random() < .9) part(x, this.y - 8, rnd(-14, 14), rnd(-40, 0), rnd(.2, .5), pick(C.ember), { g: -30, glow: true, floor: false });
    for (const f of G.foes) if (f !== this && f.type !== 'cinder' && foeAlive(f) && Math.abs(f.x - x) < f.r + 8 && this.y > f.y - (f.mid || 22) * 2.2 && this.y < f.y + 6) { this.pop(f); return; }
  }
  update(dt) {
    if (this.dead) return; if (this.state === 'ball') { this.ballT(dt); return; } const up = this.alt > 0; this.base(dt); const s = this.state, d = this.dist(), air = this.alt > 0; if (up && !air) { this.sv = 9; snd('coalHop', this.x, .25); FX.dust(this.x, 2, 4, 14, this.y); this.hopT = rnd(.09, .24); }
    this.sv += (-this.sq * 260 - this.sv * 15) * dt; this.sq = clamp(this.sq + this.sv * dt, -.6, .8); this.hot += ((s === 'flare' || s === 'dart' ? 1 : .45) - this.hot) * Math.min(1, dt * 9); this.hopT -= dt; if (!air) this.vx *= .7;
    if (s === 'spat') { if (!air) { if (!this.n) { this.n = 1; this.vz = 120; this.alt = .5; this.vx *= .6; } else { this.cool = rnd(.4, 1.2); this.set('chase'); } } return; }
    if (s === 'idle') { if (this.aware || this.sees()) { this.aware = true; this.vz = 150; this.alt = .5; this.set('chase'); snd('coalHop', this.x); } return; }
    if (s === 'chase') {
      if (P.state === 'die' || d > 420) { this.aware = false; this.set('idle'); return; } if (air) return; this.face = this.toP(); if (this.cool <= 0 && d < 98 && d > 14 && !this.far()) { this.set('flare'); return; }
      if (this.hopT <= 0 && !this.far()) { const k = d > 84 ? 1 : d < 44 ? -1.1 : Math.random() < .5 ? .5 : -.5; this.vz = rnd(110, 150); this.alt = .5; this.sv = -7; this.vx = this.face * k * this.speed; }
    } else if (s === 'flare') { this.face = this.toP(); this.sq = lerp(this.sq, .55, .3); this.sv = 0; if (!this.g1 && this.t > .1) { this.g1 = true; FX.glint(this.x + this.face * 5, this.y - 10); } if (this.t > .36) { this.set('dart'); this.vz = 190; this.alt = .5; this.sv = -9; this.vx = this.face * clamp(d * 2.7, 100, 250); snd('flame', this.x, .5); } }
    else if (s === 'dart') {
      if (Math.random() < .8) part(this.x, this.y - 7, rnd(-14, 14), rnd(-30, 4), rnd(.2, .45), pick(C.ember), { g: -30, glow: true, floor: false });
      if (!this.done && Math.abs(P.x - this.x) < Math.max(13, bladeOut(this)) && this.y > P.y - 44 && this.y < P.y + 6) { const r = strikePlayer({ dmg: 8, stam: 14, x: this.x - this.face * 20, push: 50, parry: true, cut: 0, hot: 1, src: this }); if (this.state !== 'dart') return; if (r === 'hit') scorch(1.2); if (r !== 'dodge' && r !== 'none') { this.done = true; this.vx = -this.face * 80; this.vz = 130; this.alt = Math.max(this.alt, 1); } }
      if (!air && this.t > .1) { this.cool = rnd(1, 2.2); this.set('chase'); }
    }
  }
  simCloth() { }
  draw() {
    const s = this.state, w = Math.abs(this.vx), t = G.t + this.seed, ball = s === 'ball' || s === 'spat' && this.alt > 0; this.rx = this.ox; this.ry = this.oy; const sq = this.alt > 0 ? clamp(-Math.abs(this.vz) / 700, -.34, 0) + this.sq * .5 : this.sq + Math.sin(t * 3) * .05;
    const o = drawCoal(this.buf.clear(), this.ox, this.oy, { ball, a: ball ? this.sp * this.face : clamp(this.vx * this.face * .0016, -.2, .3), sq, hot: this.hot, seed: this.seed, vx: clamp(-this.vx * this.face * .02, -4, 4), f1: this.alt > 0 ? -1 : 0, f2: this.alt > 0 ? 1.4 : 0, lid: t % 2.9 < .1 ? 0 : 1, jaw: s === 'flare' || s === 'dart' ? 1 : 0, look: w > 10 ? .8 : Math.sin(t * .8) }); this.eyes = o.eyes; this.tip = [this.ox + 6, this.oy - 8]; this.head = o.top; this.finish(); this.cut = 0;
  }
  glim() { return this.dead ? null : [this.x, this.y - 10, 34 + this.hot * 16, '#ff9a48', .75 + Math.sin(G.t * 14 + this.seed) * .1, .3]; }
}

/* ---------- «рослый цверг»: двое в одном плаще. Верхний машет, нижний ходит, и оба недовольны ---------- */
const COATR = ramp('#15130d #2a271a #44402b #615b3e #827a55 #a79e72'), CLIFT = 24;
const coatSkirt = (b, q) => {
  const { cx, cy, hx, w, k, p, X, Y } = q, r = COATR, t = G.t, lag = clamp((p.drift || 0) * 1.1, -4, 4), mid = rn(Y - 28), m = lerp(hx, X, .7), low = Y - 5;
  /* сапоги нижнего: короткие шажки из-под подола */
  for (const [fx, fy, far] of [[p.f2x, p.f2y, 1], [p.f1x, p.f1y, 0]]) { const x = rn(X + fx * k * .8 - 2.6 * k), y = rn(Y + Math.min(0, fy) * k), h = rn(3.4 * k); b.rect(x, y - h - 4, rn(4.4 * k), 5, DV.soot[far ? 0 : 1]); b.rect(x, y - h, rn(6.6 * k), h, DV.leather[far ? 0 : 1]); if (!far) b.rect(x + 1, y - h, rn(6.6 * k) - 2, 1, DV.leather[2]); }
  const cAt = y => y < mid ? lerp(cx, m, clamp((y - cy) / (mid - cy), 0, 1)) : lerp(m, X + lag, clamp((y - mid) / (low - mid), 0, 1)), hAt = y => w * lerp(1.02, 1.42, clamp((y - cy) / (low - cy), 0, 1)), seam = y => rn(cAt(y) + hAt(y) * .16), wave = i => Math.sin(t * 2.3 + i * 1.9) * .6;
  b.poly([cx - w * .98, cy + 1.4 * k, m - w * 1.2, mid - 6, m - w * 1.32, mid + 5, X - w * 1.4 + lag, low + wave(0), X - w * .7 + lag, low + 1.6 + wave(1), X + lag, low + .4, X + w * .8 + lag, low + 1.8 + wave(2), X + w * 1.46 + lag, low + wave(3), m + w * 1.4, mid + 4, m + w * 1.26, mid - 7, cx + w * 1.02, cy + 2.2 * k], (x, y) => { const u = (x + .5 - cAt(y)) / hAt(y), f = Math.sin(u * 5.4 + (y - mid) * .05 + 1), z = 2 + (u > .46 ? 1 : 0) - (u < -.56 ? 1 : 0) + (y > mid + 6 ? f > .66 ? 1 : f < -.7 ? -1 : 0 : vnoise((x - X) / 4, (y - Y) / 5, 88) > .74 ? 1 : 0); return r[y > low - 1.5 ? 1 : clamp(z, 0, 5)]; });
  /* живот нижнего держится, пояс съехал, заплата, пуговицы: верхняя пришита чужая */
  for (let y = rn(cy + 5 * k); y < low; y++) { b.set(seam(y), y, r[0]); b.set(seam(y) + 1, y, r[3]); } { const y = mid + 10, a = rn(cAt(y) - hAt(y)), z = rn(cAt(y) + hAt(y)); b.rect(a, y, z - a, 2, DV.leather[1]); b.rect(a, y, z - a, 1, DV.leather[3]); b.rect(seam(y) - 1, y - 1, 5, 4, DV.brass[1]); b.rect(seam(y) - 1, y - 1, 5, 1, DV.brass[4]); }
  { const x = rn(X - w * .84 + lag * .8), y = Y - 14; b.rect(x, y, 6, 6, hex('#6e4a34')); b.rect(x, y, 6, 1, hex('#96694a')); for (const i of [0, 2, 4]) { b.set(x + i, y - 1, DV.wax[2]); b.set(x - 1, y + i, DV.wax[1]); } }
  [cy + 6 * k, cy + 13 * k, Y - 11].forEach((y, i) => { b.rect(seam(y) + 2, rn(y), 2, 2, i ? DV.brass[3] : MINE.gem[3]); b.set(seam(y) + 2, rn(y), i ? DV.brass[4] : MINE.gem[4]); });
  /* щель между пуговицами: оттуда глядит нижний, и борода торчит наружу */
  const x = seam(mid) + 1, bl = Math.sin(t * .9) * .5 + Math.sin(t * 2.7) * .5 > .93, sh = p.peepX || 0; b.poly([x - 7, mid, x - 3, mid - 4, x + 4, mid - 4.4, x + 8, mid - .6, x + 5, mid + 3.6, x - 4, mid + 3.4], hex('#0e0b09')); b.path([x - 7, mid, x - 3, mid - 5, x + 4, mid - 5, x + 8, mid - 1], r[4]); b.poly([x - 3, mid + 2, x + 5, mid + 2, x + 4 + wave(5), mid + 8, x + 1 + wave(5), mid + 11, x - 1.6, mid + 7], (px, py) => DV.red[px < x - 1 ? 1 : (px + py) % 4 === 0 ? 2 : 3]); b.rect(x, mid, 3, 2, DV.skin[2]); b.set(x + 2, mid, DV.skin[3]);
  coatSkirt.eyes = []; for (const e of [-3, 3]) { const ex = rn(x + e + sh), ey = mid - 2; if (bl) b.rect(ex, ey + 1, 2, 1, DV.skin[1]); else { b.rect(ex, ey, 2, 2, LITD); coatSkirt.eyes.push(ex, ey); } }
};
/* шляпа, чтобы никто не догадался */
const wideHat = (b, on, p, ha) => { const r = DV.soot, q = (...a) => { const o = []; for (let i = 0; i < a.length; i += 2) o.push(...on(a[i], a[i + 1])); return o; }; b.poly(q(-6.4, -5, -6, -12, -3.4, -14.6, .4, -13.4, 4, -14.8, 6.6, -12, 7.4, -5), (x, y) => { const c = on(0, -9); return r[x > c[0] + 3 ? 3 : x < c[0] - 3 ? 1 : 2]; }); b.poly(q(-6.6, -7.6, 7.2, -7.6, 7.4, -5, -6.6, -5), DV.wine[2]); b.poly(q(-12.6, -4.6, -8, -6.2, 9, -6.2, 13.6, -4.4, 9, -2.6, -8, -2.8), (x, y) => { const c = on(0, -4.6); return y < c[1] - .4 ? r[3] : r[1]; }); };
LOOK.coat = { ...LOOK.minerBlack, ghost: true, w: 7.8, sleeve: COATR.slice(1, 4), cuff: COATR.slice(2, 5), torso: { r: COATR.slice(0, 5), weave: WEAVE.leather }, collar: COATR.slice(2, 5), seed: 88, fx: { chest: coatSkirt, shoulder: TRIM.cap(COATR.slice(1), .95), head: wideHat } };
const CTW = {
  over: { ...MN.over, near: 34, reach: 52, dmg: 22, slam: undefined, plant: .74, dash: [.54, .69, 140] },
  hook: { ...MN.hook, reach: 49, dmg: 14, dash: [.26, .38, 150] },
};
class Coat extends Dwarf {
  constructor(x, o = {}) { super('coat', x, 'coat', Object.assign({ hpMax: 104, souls: 30, speed: 36, poiseMax: 28, sight: 160, mid: 40, r: 9, alertT: .6, high: 72, dims: [170, 150, 78, 122], acts: { alert: 'mnAlert' }, steps: { sa: 1, sb: .6, sway: 3.4, lift: 2.6, wa: 3 }, breath: 1.7 }, o)); }
  own() { return 'mn'; }
  start(a) { super.start(a); this.met = ''; }
  stunned() { return super.stunned() || this.state === 'totter' && this.t > .15; }
  hold() { super.hold(); this.pin = .5; }
  sunder(dir) {
    if (this.gone) return; const x = this.x, on = -this.floor(x), q = { on, hpMax: 40, souls: 36, keepTo: this.keepTo }, a = new Miner(x + dir * 5, { ...q, look: 'minerBlack' }), c = new Miner(x - dir * 6, { ...q, look: 'minerRed' }); this.dead = this.gone = this.apart = true; this.hp = 0; this.eyes = []; spill(x, this.y, Math.round(this.souls * MOD.embers));
    a.aware = c.aware = true; a.fell(dir, 130, 150); a.alt = 24; a.lift = -24; a.y -= 24; c.face = c.toP(); c.set('alert'); c.cool = .5; G.foes.push(a, c); snd('rip', x, 1.1); snd('coat', x); FX.dust(x, 10, 12, 50, -on); shake(2);
    const f = new Buf(30, 38), r = COATR; f.poly([9, 2, 20, 2, 25, 14, 28, 35, 20, 37, 15, 34, 8, 37, 2, 34, 5, 14], (px, py) => r[clamp(2 + (px > 19 ? 1 : px < 8 ? -1 : 0) + (Math.sin(px * .9 + py * .12) > .7 ? 1 : 0), 0, 5)]); f.path([15, 3, 16, 34], r[0]); f.poly([2, 5, 9, 2, 8, 17, 3, 18], r[3]); f.poly([20, 2, 27, 5, 27, 18, 22, 17], r[4]); f.outline(EDGE); const h = new Buf(30, 16); wideHat(h, (px, py) => [14 + px, 16 + py], {}, 0); h.outline(EDGE);
    G.bits.push({ buf: f, flip: false, x, y: this.y - 30, vx: -dir * 26, vy: -120, a: 0, va: -dir * 1.6, t: 0, life: 3.4, dirt: C.dust, r: 6 }, { buf: h, flip: false, x: a.x, y: a.y - 44, vx: dir * 60, vy: -210, a: 0, va: dir * 5, t: 0, life: 3.4, dirt: C.dust, r: 5 });
    later(.45, () => foeAlive(c) && shout(c, 'Говорил же: держи ровно!', C.spark[1])); later(1.7, () => foeAlive(a) && shout(a, 'Это ты чихнул!', C.spark[1]));
  }
  die(o) { this.sunder(o.dir || 1); }
  hurt(o) { if (this.dead) return 'none'; const hp = this.hp, half = this.hpMax * .5; if (o.crit || o.heavy && (o.w || 1) >= 1.4 || hp - o.dmg <= half) { this.flash = FLASH; this.sunder(o.dir); return 'kill'; } return super.hurt(o); }
  update(dt) {
    if (this.dim(dt)) return; const s = this.state, d = this.dist();
    if (s === 'idle' && d < 230 && !this.far() && this.t > 1.2) this.say(['Веди себя как высокий.', 'А я и веду!', 'Не щекочись бородой.', 'Я ничего не вижу!'][this.ln = ((this.ln ?? -1) + 1) % 4], C.dust[2], 3.4);
    if (s === 'totter') { if (this.pin > 0) { this.pin -= dt; this.t = Math.min(this.t, 1.1); } this.vx = lerp(this.vx, Math.sin(this.t * 5.2) * 34, .2); if (!this.g1 && this.t > .2) { this.g1 = true; this.say(pick(['Держи ровно!', 'Левее! Левее!', 'Меня заносит!']), C.spark[1], 1); } if (this.t > 1.6) this.rest(.2, .6); return; } if (this.quiet()) return;
    if (s === 'chase') { const free = token(this) && !this.far(); this.keep(free ? 34 : 70, this.far() ? 70 : free ? 48 : 98, .7, .1); if (free && this.cool <= 0 && P.state !== 'downed' && d < 64) Math.random() < .4 ? this.begin(CTW.hook) : this.begin(CTW.over); }
    else if (s === 'atk') { const a = this.atk; this.attackTick(a); if (this.state !== 'atk') return; if (a === CTW.over && this.t > .86 && !MET.has(this.met)) { this.set('totter'); return; } if (this.over()) this.rest(.4, 1); }
  }
  finish() { super.finish(); if (this.eyes.length && !this.dead && this.state !== 'statue') this.eyes = [...this.eyes, ...coatSkirt.eyes]; }
  stance() { return shade(this, MN_IDLE); }
  trim(p, s) { if (s === 'totter') { const t = this.t, k = Math.min(1, t * 4) * clamp((1.75 - t) * 2, 0, 1); Object.assign(p, sample('mnLoose', Math.min(.3, t))); p.ln = -4 + Math.sin(t * 5.2) * 11 * k; p.hx = Math.sin(t * 5.2) * 4 * k; p.nod = Math.sin(t * 5.2 + .8) * 14 * k; p.ax += Math.cos(t * 9) * 4 * k; p.ay += Math.sin(t * 9) * 5 * k; p.hy = 2; p.jaw = .8; p.f1y = p.f2y = p.f1p = p.f2p = 0; p.f1x = 4 + Math.sin(t * 10) * 3; p.f2x = -4 + Math.sin(t * 10) * 3; } p.hy -= CLIFT; p.drift = clamp(-this.vx * this.face * .05, -3.4, 3.4); p.peepX = this.aware ? .6 : Math.sin(G.t * .8) * 1.2; }
}

/* ---------- спящий на нарах: проснётся от шума ---------- */
class Dozer extends Miner {
  constructor(i, o = {}) { const q = BUNKS[i] || [[310, 21], [310, 55], [404, 21], [404, 55], [498, 21], [498, 55]].map(([x, h]) => [x, M2 + h])[i]; super(q[0] - 4, { on: M2, sight: 60, ...o }); this.bed = q[1] - M2; this.face = 1; this.wick = 0; this.state = 'sleep'; this.lift = -this.bed; this.y = -M2 - this.bed; this.snT = rnd(3); }
  called() { if (this.state === 'sleep') this.rise(); else super.called(); }
  rise() { this.set('rise'); this.aware = true; this.said = false; }
  update(dt) {
    const s = this.state; if (s !== 'sleep' && s !== 'rise') return super.update(dt);
    if (s === 'sleep') { this.lift = -this.bed; this.base(dt); this.vx = 0; if (this.dead) return; if ((this.snT -= dt) < 0) { this.snT = rnd(2.8, 3.8); snd('snore', this.x, .5 * near2(this.x, M2, 240)); } if (level(this.floor(this.x), 30) && P.state !== 'die' && Math.abs(P.x - this.x) < earshot(26)) this.rise(); return; }
    const u = clamp((this.t - .5) / .36, 0, 1); this.lift = -this.bed * (1 - u * u) - Math.sin(u * Math.PI) * 6; this.base(dt); this.vx = 0; if (this.dead) return; if (!this.said && this.t > .22) { this.said = true; this.wick = 1; this.say(pick(['Уже смена?!', 'А? Чужой!', 'Кто топает?!']), C.spark[1], 0); snd('gruff', this.x); this.alarm(); }
    if (u >= 1 && !this.down1) { this.down1 = true; this.lift = 0; snd('land', this.x, .9); FX.dust(this.x, 9, 10, 40, this.y); this.face = this.toP(); } if (this.t > 1.06) { this.lift = 0; this.cool = .2; this.set('chase'); }
  }
  hurt(o) { if (this.state === 'sleep' || this.state === 'rise') { this.lift = 0; this.down1 = true; this.wick = 1; this.y = this.floor(this.x); } return super.hurt(o); }
  tone(b) { if (this.state === 'sleep' && b === this.buf) this.quilt(b); super.tone(b); }
  /* одеяло дышит вместе с ним, из-под него торчит борода */
  quilt(b) { const t = Math.sin(G.t * 1.5 + this.home) * 1.1, x = this.ox, y = this.oy, r = [ramp('#2a1a14 #45291d #663d29 #8a573a #ac7750'), ramp('#1f2624 #333f3a #4c5c53 #687a6c #8b9c88'), ramp('#2c1518 #4a2124 #6d3230 #92493f #b26b57')][(this.home >> 1) % 3]; b.poly([x - 11, y, x - 12, y - 8 - t * .5, x - 6, y - 12 - t, x + 4, y - 12.6 - t, x + 14, y - 9, x + 22, y - 8.4, x + 25, y - 3, x + 25, y], (px, py) => { const f = Math.sin((px - x) * .5 + (py - y) * .2); return r[clamp(2 + (py < y - 9 ? 1 : 0) + (f > .6 ? 1 : f < -.7 ? -1 : 0), 0, 4)]; }); b.path([x - 12, y - 7 - t * .5, x - 6, y - 11 - t], r[4], 2); }
  draw() { if (this.state === 'sleep' && !this.dead) { const p = { ...P_LAID, bare: true, wick: 0 }; this.paint(p, 'laid'); this.eyes = []; return; } if (this.state === 'rise' && !this.dead) { const p = sample('mngetup', Math.min(this.t, .54)); p.wick = this.wick; p.bare = this.t < .3; this.paint(p, 'rise'); return; } super.draw(); }
}

/* ---------- кто где ---------- */
function mineFoes() {
  const F = [
    /* штольня: первый рудокоп бьёт валун у самого луча */
    new Miner(262, { on: M0, wall: 1, keepTo: [96, 476] }),
    /* правый берег раскопа: бомбы летят на верёвочный мост */
    new Sapper(1440, { on: M0, face: -1, sight: 260 }),
    /* рудная жила: двое бьют одну глыбу в очередь */
    new Miner(338, { on: M1, wall: 1, look: 'minerRed', t: 0 }), new Miner(406, { on: M1, wall: -1, look: 'minerBlack', t: .95 }), new Dvergr(548, { on: M1, face: 1 }),
    /* казарма */
    new Warden(116, { on: M2, sits: 1 }), new Dozer(1, { look: 'minerBlack' }), new Dozer(2, { look: 'minerRed' }), new Dvergr(470, { on: M2, face: 1 }),
    /* дно раскопа и затопленный забой */
    new Miner(806, { on: M4, wall: 1 }), new Dvergr(884, { on: M4, face: -1 }), new Bog(118, { on: M4, hide: true }), new Bog(222, { on: M4, hide: true }),
    /* толчея: заманить под пест — дело житейское */
    new Miner(1540, { on: M3, look: 'minerRed', face: -1 }), new Dvergr(2118, { on: M3, face: -1 }),
    /* грот: рослый незнакомец в шляпе */
    new Coat(1880, { on: M2, face: -1 }), new Miner(2064, { on: M2, wall: 1 }),
    /* галерея над плавильней и сама плавильня */
    new Miner(2262, { on: 430, look: 'minerRed', face: 1, sight: 90, hail: 1 }), new Dvergr(2402, { on: M3, face: -1 }), new Sapper(2440, { on: M3, face: -1 }), new Copper(2756, { on: M3, face: -1 }),
  ]; return F;
}
