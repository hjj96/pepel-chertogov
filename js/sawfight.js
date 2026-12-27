'use strict';
/* Бой с Пильщиком. Зал — его второе оружие. Широкие взмахи вязнут в столбах: стань так, чтобы столб был между вами, и он повиснет на своей пиле.
   Каждый столб выручает раз: пропиленный насквозь больше не держит. На половине жизни он дёргает рычаг, и по прорези в полу начинает бегать большая пила.
   Ей всё равно, кого резать. Он не умирает: когда всё вокруг наконец ложится ровно, он ложится сам — и засыпает, впервые за семь дней */

Object.assign(TALL, { sawyer: 62 }); TAINT.sawyer = ['blood', .2]; Object.assign(BLEND, { rev9: .08, run9: .1, work: .1 });
GUILE.sawyer = { hold: .2, feint: .05, greed: .9 }; CRUSH.sawyer = () => smMan()?.L.saw.to ? SYA.gnaw : SYA.kick;
/* где он держится: от поленницы до двери */
const SYROOM = [76, 564], SYMET = (f, r) => { if (MET.has(r)) f.met = r; };
const SYA = {
  /* тесак */
  chop1: { anim: 'syChop1', near: 28, from: .505, to: .575, glint: .235, reach: 54, dmg: 21, stam: 28, push: 110, dash: [.44, .55, 190], reachy: true, cut: 40, link: .66, smear: { t0: .475, t1: .64 }, on: SYMET },
  chop2: { anim: 'syChop2', near: 28, from: .335, to: .405, glint: .1, reach: 52, dmg: 18, stam: 26, push: 120, dash: [.28, .39, 170], reachy: true, cut: -42, link: .5, smear: { t0: .3, t1: .46 }, on: SYMET },
  out: { anim: 'syOut', near: 40, from: .645, to: .745, glint: .335, reach: 78, dmg: 26, stam: 38, push: 170, dash: [.6, .7, 150], reachy: true, cut: -8, wide: 1, saw: [.32, 1], big: true, link: 9, smear: { t0: .6, t1: .8 }, on: SYMET },
  scythe: { anim: 'syScythe', near: 30, from: .12, to: .2, glint: 0, reach: 58, dmg: 22, stam: 30, push: 120, dash: [.05, .2, 150], cut: 4, low: true, link: 9, smear: { t0: .1, t1: .26 }, on: SYMET },
  kick: { anim: 'syKick', near: 18, from: .35, to: .43, glint: .1, reach: 35, dmg: 11, stam: 46, push: 230, dash: [.26, .4, 190], cut: 0, parry: false, link: .62, on: SYMET },
  /* пила */
  over: { anim: 'syOver', near: 44, from: .765, to: .84, glint: .5, reach: 78, hits: [{ from: .765, to: .84 }, { from: 1.03, to: 1.11, k: .42 }], dmg: 30, stam: 40, push: 90, dash: [.7, .8, 160], reachy: true, cut: 60, big: true, slam: .815, plant: .84, link: 9, smear: { t0: .72, t1: .88 }, on: (f, r) => { SYMET(f, r); /* зубья тянут за собой */ if (f.t > 1 && (r === 'hit' || r === 'block')) P.vx = -f.face * 130; } },
  sweep: { anim: 'sySweep', near: 44, from: .59, to: .67, glint: .3, reach: 80, dmg: 23, stam: 34, push: 150, dash: [.54, .64, 160], reachy: true, cut: -8, wide: 1, link: .8, smear: { t0: .55, t1: .73 }, on: SYMET },
  sweep2: { anim: 'sySweep2', near: 44, from: .39, to: .47, glint: .16, reach: 78, dmg: 23, stam: 34, push: 140, dash: [.34, .45, 150], reachy: true, cut: 44, link: 9, smear: { t0: .35, t1: .52 }, on: SYMET },
  gnaw: { anim: 'syGnaw', near: 34, from: .45, to: 1.1, glint: .26, reach: 70, hits: [{ from: .45, to: .5 }, { from: .56, to: .62 }, { from: .69, to: .74 }, { from: .8, to: .86 }, { from: .93, to: .98 }, { from: 1.02, to: 1.1, k: 1.7 }], dmg: 9, stam: 15, push: 12, dash: [.36, .5, 170], reachy: true, cut: 4, link: 9, smear: { t0: 1.0, t1: 1.14 }, on: (f, r) => { SYMET(f, r); if (r === 'hit' || r === 'block') { const x = f.x + f.face * 40, y = f.y - 24; snd('sawBite', x, .6); FX.sparks(x, y, -f.face, r === 'block' ? 7 : 3); if (r === 'hit') f.L.saw.wet = Math.min(1, f.L.saw.wet + .2); } } },
  up: { anim: 'syUp', near: 44, from: .155, to: .24, glint: 0, reach: 76, dmg: 26, stam: 38, push: 110, dash: [.06, .22, 170], cut: -60, fell: true, big: true, link: 9, smear: { t0: .12, t1: .3 }, on: SYMET },
  /* поднялся с пола: сперва скребёт полотном за спиной, потом бьёт */
  rise: { anim: 'syRise', near: 44, from: .395, to: .48, glint: .13, reach: 76, dmg: 26, stam: 38, push: 110, dash: [.3, .46, 180], cut: -60, fell: true, big: true, link: 9, smear: { t0: .36, t1: .54 }, on: SYMET },
  spin: { spin: 'sySpin', near: 46, from: .68, to: 1.33, glint: .3, reach: 74, back: 4, hits: [{ from: .68, to: .75 }, { from: .815, to: .875, side: -1 }, { from: .94, to: 1.01 }, { from: 1.07, to: 1.13, side: -1 }, { from: 1.26, to: 1.33 }], dmg: 18, stam: 26, push: 140, dash: [.62, 1.3, 74], cut: 6, big: true, wide: 1, link: 9, smear: { t0: .55, t1: 1.36 }, on: SYMET },
  fold: { anim: 'syFold', near: 28, from: .395, to: .47, glint: .12, reach: 54, dmg: 23, stam: 36, push: 120, dash: [.34, .45, 190], reachy: true, cut: 62, saw: [.2, 0], big: true, link: .66, smear: { t0: .36, t1: .52 }, on: SYMET },
};

class Sawyer extends Dwarf {
  constructor(x, o = {}) {
    super('sawyer', o.slept ? x : SMT.x + 64, 'sawyer', Object.assign({ on: MS, title: 'Бильд, безумный Пильщик', noname: true, mini: true, whole: true, soul: 'bold', hpMax: 1120, souls: 760, speed: 66, poiseMax: 78, staMax: 230, sight: 120, r: 10, mid: 27, heavyBody: true, shade: 24, keepTo: SYROOM, alertT: .2, dims: [236, 164, 108, 118], acts: { aim9: 'syAim', sight9: 'sySight', hop9: 'syHop', greet9: 'syGreet', yank9: 'syFree', crank9: 'syCrank', crash9: 'syCrash' }, steps: SYSTEP, breath: 2.2 }, o));
    this.v0 = this.speed; this.L = { ...LOOK.sawyer, saw: { k: 1, to: 1, v: 0, spin: 0, a: 0, wet: 0 } }; this.L.fx = { ...LOOK.sawyer.fx, blade: (b, H, wa, s, k, ph, p) => { this.stick(b, H, ph); sawDiscOf(this.L.saw, b, H, wa, s, k, ph, p); } };
    /* жизнь видна на камне внизу, а не полоской над шляпой */ Object.defineProperty(this, 'bar', { get: () => 0, set() { } });
    this.met = ''; this.n9 = 0; this.away = 0; this.fight9 = 0; this.wild9 = 0; this.last9 = null; this.jobT = 0; this.sa9 = this.sb9 = 0;
    if (o.slept) { this.dead = true; this.hp = 0; this.lying = 1e9; this.aware = false; this.slept = 1; this.state = 'lie9'; this.t = 60; this.face = x < 316 ? -1 : 1; this.hitG = true; this.L.saw.k = this.L.saw.to = 0; } else { this.state = 'work'; this.job = 'saw'; this.leg = 1; this.face = -1; }
  }
  own() { return 'sy'; }
  shownBar() { return !!this.fight9 && !(this.dead && this.t > 2.4); }
  start(a) { super.start(a); this.met = ''; this.last9 = this.atk; }
  set(s) { if (this.bite && s !== 'bite9') { this.bite.bit = 0; this.bite = null; } if (this.lift && !['hop9', 'crank9'].includes(s)) this.lift = 0; if (this.L?.saw && s !== 'rev9') this.L.saw.spin = 0; super.set(s); this.tug = 0; }
  stunned() { return super.stunned() || this.state === 'bite9' && this.t > .1 && this.t < 1.7; }
  hold() { super.hold(); this.pin = .5; }
  /* сбитый с ног не залёживается: вскакивает и сразу бьёт снизу */
  fell(dir, v = 140, up = 150) { super.fell(dir, v * .7, up * .75); this.lieFor = Math.min(this.lieFor || .3, .3); this.sore9 = 1; }
  alarm() { }
  fold9(to) { const q = this.L.saw; if (q.to === to) return; q.to = to; snd(to ? 'sawOut' : 'sawIn', this.x, 1); const h = this.hand, x = this.wx(h ? h[0] : this.ox + 10), y = this.wy(h ? h[1] : this.oy - 24); FX.sparks(x + this.face * 12, y, this.face, 5); lamp(x + this.face * 14, y, 40, '#ffd08a', .1); }
  /* одно парирование его только качнёт; третье подряд ломает стойку */
  parried(line) {
    this.lift = 0; this.plan = []; const F = this.face; if (pressStance(this, this.staMax * .42, -F)) return; this.set('hurt'); this.re = line === 'md' ? 'dFold' : 'dReel'; this.hurtDur = .86; this.vx = -F * 84; foeFeels(this, 'wow', .5, 6);
  }
  hurt(o) {
    if (this.dead) return 'none'; const s = this.state; if (s === 'work' || s === 'back') this.begin9(s === 'work' ? 'Ай! Кто там кривой?!' : '');
    /* пока висит на пиле или на рычаге, его не сдвинуть, но больно ему как всем */ if (['bite9', 'crank9', 'rev9'].includes(s) && !o.crit) o = { ...o, poise: 0 }; /* рычаг он всё равно дожмёт */ if (['run9', 'crank9'].includes(s)) o = { ...o, dmg: Math.max(1, Math.round(o.dmg * .4)) };
    const r = super.hurt(o); if (this.hp > 0 && r === 'hit' && Math.random() < .2) this.say(pick(['Мимо шва!', 'Криво бьёшь!', 'Ай!']), C.dust[2], 5); return r;
  }
  /* бой начался: камень жизни, песня пилы */
  begin9(line) { if (this.fight9) return; this.fight9 = 1; this.aware = true; this.away = 0; smTableFall(); if (this.wild9 > 1) smStart(); AU.music(this.wild9 ? 'saws2' : 'saws'); if (line) this.say(line, C.spark[1], 0); }
  end9() { if (!this.fight9) return; this.fight9 = 0; if (AU.mode === 'saws' || AU.mode === 'saws2') AU.music(LAND.music); }

  /* ---------- до боя: ровняет стол ---------- */
  work(dt, d) {
    if (this.hp < this.hpMax) this.hp = Math.min(this.hpMax, this.hp + this.hpMax * .05 * dt); /* работает, только когда есть кому смотреть: иначе стол кончился бы раньше, чем герой спустится */ if (!level(this.y, 120)) { this.vx = 0; return; } const q = SMT, front = this.toP() === this.face; this.jobT += dt; const T = this.jobT;
    if (this.aware || P.state !== 'die' && level(this.y, 40) && P.x < 580 && (d < earshot(48) || front && d < 108 * MOD.sight && !frozenStill())) { this.aware = true; this.plan = []; this.face = this.toP(); this.set('greet9'); if (G.taken.sawMet) this.t = 1.3; G.taken.sawMet = 1; snd(this.voice, this.x, .8); return; }
    const go = j => { this.job = j; this.jobT = 0; };
    if (this.job === 'saw' || this.job === 'floor') {
      this.vx = 0; const n = Math.floor(T / .22); if (n !== this.beat9) { this.beat9 = n; const x = this.x + this.face * 48, y = this.y - 9; snd('syStroke', this.x, n & 1 ? .9 : .6); if (n & 1) for (let i = 0; i < 4; i++) part(x + rnd(-4, 4), y + rnd(-1, 3), -this.face * rnd(8, 60), rnd(-60, -8), rnd(.4, .9), pick(SMDUST), { g: 320, s: 1 }); }
      if (this.job === 'floor') { if (T > 5) go('look'); return; } const i = this.leg, was = q.k[i]; q.k[i] = Math.min(1, was + dt / 2.1); if (q.k[i] >= 1) { q.k[i] = 0; q.to[i] = Math.max(4, q.to[i] - 7); { const n = q.bits.length; q.bits.push([this.leg ? 18 + n * 5 % 14 : -24 - n * 5 % 13, n > 4 ? 1 : 0, n]); } snd('tapWood', this.x, .9); snd('creak', this.x, .5); go('look'); }
    } else if (this.job === 'look') {
      this.vx = 0; const even = Math.max(...q.to) < 5;
      if (T > .7 && !this.told9) { this.told9 = 1; this.say(even ? pick(['Ровный… Нет. Это пол кривой.', 'Пол. Всё дело в полу.']) : pick(['Кривой…', 'Ещё чуть-чуть…', 'Опять кривой!', 'Вот так… нет.', 'На волосок…']), C.dust[2], 0); }
      if (T > 2.05) { this.told9 = 0; if (even) go('floor'); else { this.leg = q.to[0] > q.to[1] ? 0 : 1; go('walk'); } }
    } else { const x = q.x + (this.leg ? 64 : -64), k = Math.sign(x - this.x); this.vx = lerp(this.vx, k * 40 * syLurch(this.ph), .14); this.face = k || this.face; if (Math.abs(x - this.x) < 2) { this.vx = 0; this.x = x; this.face = this.leg ? -1 : 1; go('saw'); } }
  }

  /* ---------- пила в столбе ---------- */
  /* первый стоящий столб на пути полотна */
  postAhead() { const F = this.face; let b = null; for (const p of SMP) { const u = (p.x - this.x) * F; if (p.s !== 'cut' && u > 16 && u < 64 && (!b || u < (b.x - this.x) * F)) b = p; } return b; }
  bitePost(p) {
    const F = this.face; p.side = -F; p.h = 20 + p.i % 2 * 2; if (p.k > .4) { smCut(p, F); return false; }
    this.plan = []; this.set('bite9'); this.bite = p; p.k = .56; p.bit = 1; this.vx = 0; this.pin = 0; this.said9 = 0; const x = p.x - F * 5, y = this.y - p.h; snd('sawBite', p.x, 1.2); snd('smThud', p.x, 1); shake(3.4); kick(F * 4, 1); FX.sparks(x, y, -F, 6); crumbs(x, y, 'wood', 12, -F, 1.1); smShock(p.x, 1); foeFeels(this, 'wow', .8, 6);
    if (!G.seen.post) { G.seen.post = 1; later(.5, () => hint('Пила вязнет в столбах', 'Стань за столб и дождись широкого взмаха', 4.6)); } return true;
  }
  stuck(dt) {
    const p = this.bite, F = this.face, t = this.t; this.vx = 0; if (!p) { this.rest(.1, .3); return; } if (t < .16) this.x += (clamp(p.x - F * 44, this.lo, this.hi) - this.x) * (1 - Math.exp(-24 * dt)); if (this.pin > 0) { this.pin -= dt; this.t = Math.min(t, 1.2); }
    const q = [.66, 1, 1.34]; if (this.tug < 3 && t > q[this.tug]) { this.tug++; snd('creak', p.x, .7); snd('tapWood', this.x, .5); shake(.8); smShock(p.x, .3); this.say(['Э…', 'Отдай!', pick(['Дай сюда, полено!', 'Да чтоб тебя!'])][this.tug - 1], C.spark[1], 0); }
    if (t > 1.62) { const n = Math.floor((t - 1.62) / .135); if (n !== this.beat9) { this.beat9 = n; p.k = Math.min(1, p.k + .1); snd('sawBite', p.x, .55); crumbs(p.x, this.y - p.h, 'wood', 4, n & 1 ? F : -F, .6); smShock(p.x, .16); } }
    if (t > 2.26) { p.bit = 0; this.bite = null; smCut(p, F); this.set('yank9'); this.vx = -F * 70; this.say(pick(['Вот так-то!', 'Ровнёхонько!']), C.spark[1], 0); }
  }
  /* полотно внутри столба не видно: кусок между краями пропадает, остриё торчит с другой стороны */
  stick(b, H, phase) { const p = this.bite; if (!p || phase !== 1 || b !== this.buf || this.t < .02) return; const x0 = rn(this.ox + (p.x - this.x) * this.face - 5.5); for (let y = Math.max(0, rn(H[1]) - 14); y < Math.min(b.h, rn(H[1]) + 14); y++) for (let x = Math.max(0, x0); x < Math.min(b.w, x0 + 11); x++) b.d[y * b.w + x] = 0; }

  /* ---------- большая пила задела хозяина ---------- */
  sawn(dt) {
    const q = SMB; if (q.s !== 'run' || !smNear(740) || this.gap9 > 0 || Math.abs(q.x - this.x) > 60) return false; const near = (this.x - q.x) * q.dir, s = this.state;
    if (near > 4 && near < 50 && ['chase', 'aim9', 'back'].includes(s)) { this.set('hop9'); this.vx = 0; return true; }
    if (Math.abs(this.x - q.x) > 13 || (this.lift || 0) < -14 || ['hop9', 'lie9'].includes(s)) return false;
    this.gap9 = 6; q.ink = 1; const n = Math.round(this.hpMax * .08); this.hp = Math.max(1, this.hp - n); this.lastDmg = n; this.dmgT = G.t; this.flash = FLASH; snd('sawBite', this.x, 1.3); snd('hitBig', this.x, .9); FX.gore(this.x, this.y - 14, q.dir, this.gore, 16); FX.gash(this.x, this.y - 18, q.dir, -60, this.gore, 1.4); shake(4); freeze(.07);
    this.plan = []; this.set('stun'); this.stunDur = 2.4; this.broke = q.dir; this.brokeT = G.t; this.vx = q.dir * 90; this.say('Ай! Своя же!', C.spark[1], 0); return true;
  }

  /* ---------- шаг за шагом ---------- */
  update(dt) {
    if (this.dead) { this.base(dt); this.slumber(dt); return; } if (this.gap9 > 0) this.gap9 -= dt; if (this.sawn(dt)) return; const q = this.L.saw; q.wet = Math.max(0, q.wet - dt * .08); this.speed = this.v0 * syLurch(this.ph) * (this.wild9 > 1 ? 1.14 : 1);
    if (this.dim(dt)) return; const s = this.state, d = this.dist(); this.tread();
    if (s === 'work') { this.work(dt, d); return; }
    if (s === 'greet9') { this.greet(dt); return; }
    if (s === 'bite9') { this.stuck(dt); return; }
    if (s === 'yank9') { this.vx *= Math.exp(-5 * dt); if (this.t > .6) this.rest(.1, .4); return; }
    if (s === 'hop9') { const u = clamp((this.t - .13) / .36, 0, 1); this.vx = 0; this.lift = -Math.sin(u * Math.PI) * 31; if (this.t > .5 && !this.tug) { this.tug = 1; snd('tapWood', this.x, .8); FX.dust(this.x, 4, 8, 30, this.y); } if (this.t > .64) this.rest(0, .2); return; }
    if (s === 'crank9') { this.crank(dt); return; }
    if (s === 'run9') { /* к рычагу, не глядя на героя */ const x = SMLEV - 9, k = Math.sign(x - this.x) || 1; this.face = k; this.vx = lerp(this.vx, k * 190, .16); if (Math.abs(x - this.x) < 5) { this.x = x; this.vx = 0; this.face = 1; this.set('crank9'); } return; }
    if (this.lost(dt, d)) return;
    if (s === 'sight9') { this.vx *= Math.exp(-9 * dt); if (this.t > .5 && !this.tug) { this.tug = 1; this.say(pick(['Кривовато…', 'Волосок влево…', 'Полотно повело…']), C.dust[2], 0); } if (this.t > 1.76) this.rest(0, .25); return; }
    if (s === 'aim9') { this.face = this.toP(); this.vx *= .8; if (this.t > .6) { this.set('dash9'); this.way = this.face; snd('swing2', this.x, .7); FX.dust(this.x, 7, 9, 60, this.y); } return; }
    if (s === 'dash9') { this.dash9(d); return; }
    if (s === 'rev9') { this.rev(dt, d); return; }
    if (s === 'crash9') { this.vx *= Math.exp(-6 * dt); if (this.t > .3) { const F = this.face; this.set('stun'); this.stunDur = 1.9; this.broke = -F; this.brokeT = G.t; } return; }
    if (s === 'back') { this.home9(dt); return; }
    if (s === 'idle' || s === 'alert') { this.set('chase'); return; }
    if (s === 'chase') {
      if (P.state === 'die') { this.vx *= .8; if (!this.mourn) { this.mourn = 1; later(1, () => { if (!this.dead) { this.set('sight9'); this.tug = 1; this.say('Вот теперь ровно.', C.dust[2], 0); } }); } return; }
      /* половина жизни: всё криво! */ if (this.wild9 < 1 && this.hp < this.hpMax * .54) { this.wild9 = 1; this.say('Всё криво!', C.spark[1], 0); this.fold9(1); this.set('run9'); return; }
      const open = q.to, lo = open ? 46 : 30, hi = open ? 82 : 52; this.keep(this.cool > 0 ? lo + 14 : lo, this.cool > 0 ? hi + 18 : hi, .72, .12); if (this.cool > 0 || this.far() || P.state === 'downed' && d < 70) return; this.choose(d);
    } else if (s === 'atk') {
      const a = this.atk, F = this.face; if (a.saw && this.t >= a.saw[0]) this.fold9(a.saw[1]); if (a.anim === 'syRise' && this.t < .38 && Math.random() < .5) this.scrape(2);
      /* широкий взмах: столб между ними принимает удар на себя */
      if (a.wide && this.t >= a.from - .02 && this.t < a.to && !this.met) { const p = this.postAhead(); if (p && ((P.x - this.x) * F > (p.x - this.x) * F - 4 || (P.x - this.x) * F < -6) && this.bitePost(p)) return; }
      this.attackTick(a); if (this.state !== 'atk') return;
      if (a.wide && this.t > a.to && !this.met) { this.met = 'air'; const p = this.postAhead(); if (p && this.bitePost(p)) return; }
      if (this.follow(a.reach + 34)) return; if (this.over()) this.after9(a);
    }
  }
  /* что дальше: вес, повтор подряд маловероятен */
  choose(d) {
    if (this.sore9) { this.sore9 = 0; if (d < 80) { this.begin(this.L.saw.to ? SYA.rise : SYA.kick, this.L.saw.to ? SYA.sweep : SYA.chop1); return; } }
    const A = SYA, L = [], W = this.wild9 > 1, up = P.state === 'block', open = this.L.saw.to, add = (w, ...p) => L.push([w * (p[0] === this.last9 ? .4 : 1), p]);
    if (!open) {
      if (d < 62) { add(up ? .5 : 1.1, A.chop1, A.chop2); add(W ? 1.8 : 1.2, A.chop1, A.chop2, A.out); add(up ? 2 : .45, A.kick, A.out); add(up ? 1 : .3, A.kick, A.chop1); add(.5, A.out); } else if (d < 100) { add(1, A.out); add(.8, 'aim'); } else add(1, 'aim');
    } else {
      if (d < 60 && this.n9 >= (W ? 5 : 3)) add(3.4, A.fold, A.chop2); if (d < 96) { add(1, A.over); if (W) add(1.1, A.over, A.sweep2); add(1.1, A.sweep, A.sweep2); if (W) add(1, A.sweep, A.sweep2, A.over); add(W ? .9 : .55, A.spin); if (d < 76) add(up ? 1.8 : .6, A.gnaw); if (W) add(.7, 'rev'); } else if (W) { add(1, 'rev'); add(.8, 'aim'); } else add(1, 'aim');
    }
    let s = Math.random() * L.reduce((m, q) => m + q[0], 0), k = L[0]; for (const q of L) if ((s -= q[0]) <= 0) { k = q; break; } const p = k[1]; this.last9 = p[0];
    if (p[0] === 'aim') { this.set('aim9'); if (Math.random() < .5) this.say(pick(['Прикинем…', 'Так-так…', 'На глазок…']), C.dust[2], 3); return; } if (p[0] === 'rev') { this.set('rev9'); this.g9 = 0; return; } this.n9 += open ? p.length : 0; this.begin(...p);
  }
  after9(a) { const W = this.wild9 > 1; if (a === SYA.fold || !this.L.saw.to) this.n9 = 0; if (MET.has(this.met) && this.met !== 'block' && Math.random() < .34) this.say(pick(['Ровно!', 'Ещё снять?', 'Вот и подровняли.']), C.spark[1], 5); else if (Math.random() < .14) this.say('Криво!', C.dust[2], 6);
    if (this.L.saw.to && (a === SYA.spin || a === SYA.sweep2) && Math.random() < (W ? .3 : .5)) { this.set('sight9'); return; } this.rest(W ? .06 : .16, W ? .32 : .56); }
  /* разбег: мерка снята, теперь по прямой. Тесак косит низом, пила рвёт снизу вверх */
  dash9(d) {
    const F = this.face, open = this.L.saw.to, u = (P.x - this.x) * F; this.vx = lerp(this.vx, F * (open ? 214 : 236), .22); if (open && Math.random() < .6) this.scrape(2); if (this.t > .1 && Math.random() < .3) FX.dust(this.x - F * 6, 1, 5, 40, this.y);
    const wall = F > 0 ? this.x > this.hi - 4 : this.x < this.lo + 4; if (u < (open ? 60 : 54) || this.t > 1.25 || wall) { this.plan = []; const a = open ? SYA.up : SYA.scythe; this.start(a); this.face = F; }
  }
  /* пилорама: полотно вертится диском, он бежит за ним до самой стены */
  rev(dt, d) {
    const q = this.L.saw, t = this.t, F = this.face; if (t < .84) { if (t < .62) this.face = this.toP(); this.vx *= .84; if (t > .28 && !this.tug) { this.tug = 1; snd('sawSpin', this.x, 1.4); this.say(pick(['Сниму лишнее!', 'Под корень!']), C.spark[1], 0); } if (t > .46 && !this.g1) { this.g1 = true; const x = this.x + F * 40, y = this.y - 26; FX.glint(x, y, true); } q.spin = clamp((t - .26) / .3, 0, 1); q.a += dt * lerp(2, 9, q.spin); this.n9 = 0; return; }
    if (this.tug < 2) { this.tug = 2; this.way = F; this.hit9 = 0; snd('sawSpin', this.x, 1.6); } q.spin = 1; q.a += dt * 9.4; this.face = this.way; this.vx = lerp(this.vx, F * 224, .14); const x = this.x + F * 40, y = this.y;
    if (Math.random() < .8) { FX.sparks(x + rnd(-6, 6), y - 2, -F, 1); if (Math.random() < .3) FX.dust(x - F * 8, 1, 6, 40, y); } addLight(x, y - 12, 44, '#ff9a50', .4, .18); this.humT = (this.humT || 0) - dt; if (this.humT <= 0) { this.humT = .16; snd('sawTeeth', this.x, .8); }
    const u = (P.x - this.x) * F; if (!this.hit9 && u > 8 && u < 66 && Math.abs(P.y - y) < 44) { const r = strikePlayer({ dmg: 28, stam: 50, x: this.x, push: 230, unblock: true, parry: false, fell: true, cut: -20, src: this }); if (r === 'hit' || r === 'broken') { this.hit9 = 1; this.met = 'hit'; q.wet = 1; snd('sawBite', x, 1.2); shake(4); } }
    smite(this.x + F * 10, this.x + F * 64, y - 46, y + 3, F, 1.8, this.swept9 ||= new Set(), { foe: 1 });
    const wall = F > 0 ? this.x > this.hi - 26 : this.x < this.lo + 26; if (!wall) return; this.swept9 = null; q.spin = 0; q.k = 1; snd('smThud', this.x, 1.3); snd('clang', this.x, .9); snd('sawIn', this.x, .5); FX.sparks(this.x + F * 52, y - 24, -F, 18); FX.stone(this.x + F * 52, y - 20, 8, 110); shake(5); kick(-F * 5, 1); smShock(this.x + F * 40, .8); this.set('crash9'); this.vx = -F * 110; this.say('Ох…', C.dust[2], 0);
  }
  /* рычаг: тугой, приходится повиснуть */
  crank(dt) {
    const t = this.t, S = SMV; this.vx = 0; const [hx] = smHandle(); this.face = 1;
    if (t < .14) this.lift = -9 * smooth(t / .14); else if (t < .82) { this.lift = -9 - Math.sin(t * 9) * 1.2; S.to = .16 + .14 * Math.sin((t - .14) * 9.4) + (t - .14) * .16; this.x = hx - 9; if (Math.floor(t / .19) !== this.beat9) { this.beat9 = Math.floor(t / .19); snd('creak', this.x, .6); } }
    else if (this.tug < 1) { this.tug = 1; S.to = 1; S.snap = 1; snd('smLever', this.x, 1); shake(3); smStart(); FX.sparks(SMLEV, this.y - 34, 1, 8); } else this.lift = Math.min(0, (this.lift || 0) + dt * 90); if (t > .82 && t < 1) this.x += (hx - 12 - this.x) * .2;
    if (t > 1.2 && this.tug < 2) { this.tug = 2; this.lift = 0; this.say('ВСЁ РАСПИЛЮ!', C.ember[3], 0); snd(this.voice, this.x, 1.3); shake(2.4); AU.music('saws2'); foeFeels(this, 'fury', 1.2, 6); } if (t > 1.8) { this.lift = 0; this.wild9 = 2; this.rest(.1, .3); }
  }
  greet(dt) {
    const t = this.t; this.face = this.toP(); this.vx *= .8; if (t > .5 && this.tug < 1) { this.tug = 1; if (t < 1.2) this.say('Ты тоже кривой.', C.spark[1], 0); } if (t > 1.5 && this.tug < 2) { this.tug = 2; this.say('Сейчас поправим.', C.spark[1], 0); smTableFall(); }
    if (t > 2.04 && this.tug < 3) { this.tug = 3; this.fold9(0); } if (t > 2.12 && this.tug < 4) { this.tug = 4; snd('smThud', this.x, .9); snd('tapWood', this.x, 1.2); shake(2.2); FX.dust(this.x + this.face * 16, 7, 9, 50, this.y); this.begin9(); } if (t > 2.6) this.rest(.05, .2);
  }
  /* герой ушёл из зала: подождал, плюнул и вернулся к делу */
  lost(dt, d) {
    const out = P.state !== 'die' && (P.x > 584 || !level(this.y - (this.lift || 0), 64) && !P.air); if (!out) { this.away = 0; return false; } this.away += dt; if (this.away < 2.4 || ['atk', 'back'].includes(this.state)) return this.state === 'back' ? false : (this.vx *= .8, this.state !== 'atk');
    this.end9(); if (this.wild9 > 1) smStop(); this.plan = []; this.L.saw.spin = 0; this.set('back'); this.say('Вот и ровняй таких…', C.dust[2], 0); return true;
  }
  home9(dt) {
    if (this.away <= 0 && this.dist() < 200) { this.begin9('Вернулся. Кривой, как был.'); this.rest(.2, .4); return; } this.hp = Math.min(this.hpMax, this.hp + this.hpMax * .05 * dt);
    /* к столу с ближнего края. Стол лежит ровно, а Бильду всё криво: теперь виноват пол */ const side = this.x < SMT.x ? 0 : 1, x = SMT.x + (side ? 64 : -64), k = Math.sign(x - this.x);
    if (Math.abs(x - this.x) > 3) { this.face = k; this.vx = lerp(this.vx, k * this.speed * .8, .12); } else { this.vx = 0; this.x = x; this.face = side ? -1 : 1; SMT.to = [3, 3]; this.leg = side; this.fold9(1); this.aware = false; this.told9 = 0; this.job = 'look'; this.jobT = 0; this.set('work'); }
  }
  /* деревяшка стучит, сапог шаркает, раскрытое полотно чертит по полу */
  tread() {
    const u = this.ph / TAU, a = Math.floor(u), b = Math.floor(u + .5), v = Math.abs(this.vx); if (a !== this.sa9) { this.sa9 = a; if (v > 12 && !this.lift) { snd('syPeg', this.x, clamp(v / 90, .5, 1.2)); if (this.L.saw.to && this.state !== 'dash9') this.scrape(3); } } if (b !== this.sb9) { this.sb9 = b; if (v > 12 && !this.lift) { snd('step', this.x, clamp(v / 130, .3, .9)); if (this.L.saw.to && this.state !== 'dash9') this.scrape(1); } }
  }
  scrape(n) { const q = this.tip; if (!q || this.L.saw.k < .7) return; const x = this.wx(q[0]) + this.face * 8, y = this.y - 1; if (this.wy(q[1]) < this.y - 14) return; FX.sparks(x, y, -this.face, n); if (n > 1) snd('syDrag', this.x, .5); }

  /* ---------- ровно ---------- */
  die(o) {
    this.dead = true; this.hp = 0; this.plan = []; this.lying = 1e9; this.lift = 0; this.set('lie9'); this.hitG = true; this.vx = (o.dir || 1) * 46; this.barHp = Math.max(this.barHp, 1); G.slow = Math.max(G.slow, .7); freeze(.2); shake(7); snd('hitBig'); snd(this.deathVoice, this.x); FX.gore(this.x, this.y - 28, o.dir || 1, this.gore, 14);
    AU.music(null); smStop(); smThrow(this); G.taken.sawyer = Math.round(clamp(this.x, 130, 520)); this.want9 = G.taken.sawyer; saveGame();
  }
  slumber(dt) {
    const t = this.t; if (this.slept) { this.snore(dt); return; } this.vx *= Math.exp(-6 * dt); if (t > .4 && t < 2.4) { const e = this.want9 - this.x; this.x += clamp(e, -26 * dt, 26 * dt); }
    if (t > 1.0 && this.tug < 1) { this.tug = 1; this.face = this.x < 316 ? -1 : 1; } if (t > 1.5 && this.tug < 2) { this.tug = 2; this.say('Вот теперь…', C.dust[2], 0); } if (t > 2.3 && this.tug < 3) { this.tug = 3; this.say('…ровно.', C.gold[2], 0); }
    if (t > 3.1 && this.tug < 4) { this.tug = 4; snd('smThud', this.x, 1.2); shake(2.4); FX.dust(this.x - this.face * 14, 16, 26, 60, this.y); smShock(this.x, .5); } if (t > 4.1 && this.tug < 5) { this.tug = 5; spill(this.x, this.y, Math.round(this.souls * MOD.embers)); snd('win'); G.banner = { s: 'ПИЛЬЩИК УСНУЛ', short: ['ПИЛЬЩИК', 'УСНУЛ'], c: 'win', t: 0, dur: 4 }; } if (t > 6.4) { this.slept = 1; this.t = 60; this.fight9 = 0; if (!AU.mode) AU.music(LAND.music); }
  }
  snore(dt) { this.vx = 0; this.zz = (this.zz ?? 1.4) - dt; if (this.zz > 0) return; this.zz = rnd(3.4, 5); if (Math.abs(P.x - this.x) < 230 && level(this.y, 60)) { snd('sySnore', this.x, .8); FX.text(this.x - this.face * 26, this.y - 20, Math.random() < .3 ? pick(['…ровно…', '…волосок…', '…под корень…']) : 'Хр-р…', C.dust[2]); } }

  /* ---------- облик в движении ---------- */
  simCloth(dt) { super.simCloth(dt); const q = this.L.saw; sawSwing(q, dt); }
  stance() { return shade(this, this.L.saw.to ? SY_DRAG : SY_LOW); }
  stride(p) { syStride(p, this.ph, this.vx); }
  smearOf(a, p) { super.smearOf(a, p); if (p.smear) p.smear.c = this.L.saw.k < .5 ? 'sawShut' : 'saw'; }
  glim() { const c = this.tails && this.tails[5], n = c && c.p && c.p[c.p.length - 1]; return n ? [n.x, n.y + 5, 54, '#ffb45c', (this.slept ? .55 : .8) + Math.sin(G.t * 12 + 1) * .06, .26] : null; }
  draw() {
    const s = this.state, t = this.t; let p, key = s;
    if (this.dead) { if (this.slept) { p = sample('syLie', 9); p.sy += Math.sin(G.t * 1.5) * .7; p.ay += Math.sin(G.t * 1.5) * .7; p.by += Math.sin(G.t * 1.5) * .7; } else { p = t < 2.5 ? sample('syFall', t) : sample('syLie', t - 2.5); key = t < 2.5 ? 'fall9' : 'lie9'; } p.bare = true; if (t > 1.35 && t < 2.3) p.item = 'syThumb'; p.face = this.slept || t > 3 ? 'shut' : t < .9 ? 'dizzy' : t < 2.3 ? 'wink' : 'glad'; if (this.slept || t > 3.2) p.lid = 0; this.tails[0].rest = this.slept || t > 2.9 ? SYLAID : SYHANG; this.paint(p, key); if (this.slept) this.eyes = []; return; }
    if (s === 'work' && this.job !== 'walk') { p = this.job === 'look' ? sample('sySquint', this.jobT) : sample('sySaw', this.jobT, true); key = s + this.job; if (this.job === 'look' && this.jobT > .5 && this.jobT < 1.86) { p.item = 'syThumb'; p.face = 'wink'; } }
    else if (s === 'dash9' || s === 'run9') { p = { ...(this.L.saw.to ? SY_HAUL : SY_RUSH) }; gait(p, this.ph, this.vx, 1, { sa: 1, sb: 2.2, sway: 1.4, wa: 3 }); p.nod += (this.gaze || 0) * .6; }
    else if (s === 'bite9') p = this.bitePose();
    else if (s === 'rev9') { if (t < .84) p = sample('syRev', t); else { p = { ...SY_DISC }; gait(p, this.ph, this.vx, 1, { sa: 0, sb: 0, sway: 1 }); key = 'rev9b'; } const j = Math.sin(G.ft * 71) * .6 + Math.sin(G.ft * 43) * .5, k = this.L.saw.spin; p.ax += j * .8 * k; p.ay += Math.cos(G.ft * 57) * .7 * k; p.wa += j * 1.6 * k; }
    else return super.draw();
    this.trim(p, s); this.paint(p, key);
  }
  trim(p, s) {
    const t = this.t; if (s === 'aim9' && t > .08 || s === 'greet9' && t > .5 && t < 1.55) { p.item = 'syThumb'; p.face = 'wink'; } if (s === 'sight9' && t > .3 && t < 1.4) p.face = 'wink';
    if (s === 'crank9' && t > .06 && t < 1.0) { const [x, y] = smHandle(), k = smooth(t / .14) * (1 - smooth((t - .92) / .08)); p.gk = k; p.g2x = (x - this.x) * this.face; p.g2y = y - this.y; }
  }
  /* кисти держит столб, а тело вокруг них мечется */
  bitePose() {
    const q = this.bite, t = this.t, F = this.face, rip = t > 1.62, p = rip ? sample('syRip', t - 1.62, true) : sample('syTug', t); if (!q) return p; const m = rip ? Math.sin((t - 1.62) / .27 * TAU) * 6 : t < .3 ? Math.sin(t * 70) * (.3 - t) * 6 : 0, x = (q.x - F * (28 + m) - this.x) * F, y = -q.h + 1;
    p.wa = (t < .5 ? Math.sin(t * 60) * (.5 - t) * 6 : 0) - 1; p.face = t < .56 ? 'wow' : rip ? 'fury' : t > 1.3 ? 'pain' : 'mad'; p.gk = smooth(t / .06); p.g1x = x; p.g1y = y; p.g2x = x - 6.5; p.g2y = y + 1.4; /* плечо не дальше руки */ const k = this.L.k; for (let i = 0; i < 3; i++) { const [, , cx, cy] = spineOf(p, k), dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy), m1 = 15 * k; if (r <= m1) break; p.hx += dx * (1 - m1 / r) / k; } return p;
  }
}
const SYHANG = [2, 0, 0], SYLAID = [-80, -86, -90];
