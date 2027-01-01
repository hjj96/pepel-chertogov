'use strict';
/* Враги: связки ударов, реакции тел, падения и гибель. */

/* бьют не разом: второй замахивается, когда первый уже на середине своего удара */
const STRIKES = new Set(['crouch', 'leap', 'paw', 'rush', 'dive', 'dart', 'aim', 'flare']), striking = f => f.state === 'atk' && f.melee || STRIKES.has(f.state);
/* в большой толпе на броде очередь короче: там бьют втроём */
const token = me => { let n = 0; const gap = me.fordTroop ? .25 : .4, most = me.fordTroop ? 2 : 1; for (const f of G.foes) if (f !== me && !f.dead && striking(f) && Math.abs(f.x - P.x) < 140 && (f.t < gap && !(f.trick && f.trick.on) || ++n > most)) return false; return true; };
/* как тело отвечает на удар: сверху — кланяется, снизу — запрокидывается, от укола — складывается */
const reactTo = o => o.thrust ? 'dFold' : (o.cut || 0) > 24 ? 'dBow' : (o.cut || 0) < -24 ? 'dReel' : 'dHurt';
class Foe extends Actor {
  constructor(type, x, look, o) {
    super(x, look, ...(o.dims || [])); Object.assign(this, { type, home: x, state: 'idle', hpMax: 50, souls: 40, speed: 36, poiseMax: 10, sight: 160, gore: C.ichor, mid: 22, cool: rnd(.2, .7), callT: 0, melee: true, bar: 0, barHp: 0, aware: false, alt: 0, vz: 0, plan: [] }, o);
    window.hardy?.(this); this.hp = this.barHp = this.hpMax; this.poise = this.poiseMax; this.face = o.face || -1; if (DEEP) onFloor(this); if (this.lo === undefined) this.side(); if (this.ledge && !DEEP) { this.lo = this.ledge.x0 + 8; this.hi = this.ledge.x1 - 8; this.y = -this.ledge.h; }
  }
  set(s) { this.state = s; this.t = 0; this.done = false; this.g1 = false; }
  stunned() { return this.state === 'stun'; }
  hold() { this.stunDur = 9; }
  /* line — где встретились клинки: прямой удар сбивают вниз, и его несёт вперёд; остальные отбрасывают вверх */
  parried(line) { this.lift = 0; this.set('stun'); this.stunDur = 2.1; this.plan = []; this.trip = line === 'md'; this.flung = !!line; this.vx = -this.face * (this.trip ? 24 : 130); if (this.heavyBody) this.vx *= .6; }
  /* земля под ним: уступ, пока с него не сбросили */
  floor(x) { return this.ledge ? -hOf(this.ledge, x) : DEEP ? -tierAt(x, (this.on ?? -P.y) + 30) : ground(x); }
  /* докуда можно дойти по своей стороне пролома */
  side() { if (this.minion && LAND.north && G.inBoss && !DEEP) { this.lo = ARENA.x0 + 7; this.hi = ARENA.x1 - 9; return; } this.lo = 40; this.hi = FOGX - 40; if (DEEP) { fence(this); return; } if (this.ledge && LAND.north) { this.lo = this.ledge.x0 + 8; this.hi = this.ledge.x1 - 8; return; } if (this.fly) return; for (const p of PITS) if (p.mire && this.swims) continue; else if (this.x > (p.x0 + p.x1) / 2) this.lo = Math.max(this.lo, p.x1 + 15); else this.hi = Math.min(this.hi, p.x0 - 15); LAND.fence?.(this); }
  split() { return !this.ledge && !this.fly && !this.swims && !!pitBetween(this.x, P.x); }
  /* герой там, где его не достать */
  far() { return !level(this.y - (this.lift || 0), 50) && !P.air || this.melee && this.split() && this.dist() > 62; }
  dist() { return Math.abs(P.x - this.x) + (DEEP && Math.abs(P.y - this.y) > 96 ? 900 : 0); }
  toP() { return Math.sign(P.x - this.x) || 1; }
  sees() { return P.state !== 'die' && !frozenStill() && this.dist() < (this.toP() === this.face ? this.sight : 62) * MOD.sight && Math.abs(P.y - this.y) < (this.melee ? 60 : 150) && P.x < FOGX && !(DEEP && walled(this.x, P.x, this.y, P.y)); }
  base(dt) {
    this.watch(dt); this.t += dt; this.cool -= dt; this.bar = Math.max(0, this.bar - dt); this.barHp += (this.hp - this.barHp) * Math.min(1, dt * 5); this.poise = Math.min(this.poiseMax, this.poise + dt * this.poiseMax * .25);
    if (this.callT > 0 && (this.callT -= dt) <= 0 && !this.aware && !this.dead) this.called();
    /* полёт: летит, бьётся о землю, может подскочить */
    if (this.alt > 0 || this.vz > 0) { this.vz -= 900 * dt; this.alt += this.vz * dt; if (this.alt <= 0) { const v = -this.vz; this.alt = 0; this.vz = 0; if ((this.ledge || !inPit(this.x)) && (this.state === 'down' || this.dead)) { if (!this.hitG) { this.hitG = true; this.hitT = this.t; if (this.wading && wetAt(this.x)) { plashAt(this.x, 2.1); snd('splash', this.x, .6); } else { FX.dust(this.x, 9, 13, 50); snd(this.heavyBody ? 'slam' : 'fall', this.x, .8); } shake(this.heavyBody ? 3 : 1.6); if (v > 120) this.vz = v * .26; if (this.drop) { const n = this.drop; this.drop = 0; this.hp -= n; this.bar = 4; this.lastDmg = n; this.dmgT = G.t; shake(3); snd('crunch', this.x); if (!this.dead && this.hp <= 0) this.die({ dir: Math.sign(this.vx) || 1, w: 1.8, crit: true }); } } this.vx *= .55; } } this.lift = -this.alt; }
    if (this.dead) {
      const air = this.alt > 0; this.dis = clamp((this.t - (this.lying || .9)) / 1.1, 0, 1); if (!air) this.vx *= Math.exp(-7 * dt); if (!this.apart && this.dis > .05 && this.dis < .9 && Math.random() < .5) FX.embers(this.x, this.y - 12, 1, 24); if (this.dis >= 1 || this.apart && this.t > .3) this.gone = true;
    }
    const loose = this.dead || ['hurt', 'down', 'stun'].includes(this.state), x = loose ? DEEP ? blocked(this.x, this.x + this.vx * dt, this.y, Math.min(12, this.r), 24) : this.minion && G.inBoss ? clamp(this.x + this.vx * dt, ARENA.x0 + 5, ARENA.x1 - 5) : clamp(this.x + this.vx * dt, 40, FOGX - 36) : clamp(this.x + this.vx * dt, Math.min(this.x, this.lo), Math.max(this.x, this.hi)), d = Math.abs(x - this.x); this.x = x;
    /* столкнули с помоста — летит вниз; столкнули в провал — пропал */
    if (this.ledge && (x < this.ledge.x0 || x > this.ledge.x1)) { const was = this.ledge, top = DEEP ? hOf(was, clamp(x, was.x0, was.x1)) : was.h; this.ledge = DEEP || LAND.north ? floorFor(x, top - 3, was) : null; const h = top - (this.ledge ? hOf(this.ledge, x) : heightAt(x)); this.side(); if (!this.dead) { this.set('down'); this.plan = []; this.lieT = 0; this.lieFor = .7; } this.hitG = false; this.alt = h; this.vz = Math.max(0, this.vz); this.lift = -h; this.drop = 30; }
    if (!this.ledge && inPit(x) && this.alt <= 0 && !this.sunk && !(this.swims && pitAt(x).mire) && !(DEEP && Math.abs(this.y - rim(pitAt(x))) > 40) && this.state !== 'over' && !(this.fly && !this.dead && this.state !== 'down')) { this.sunk = .001; this.vx *= .5; snd(this.deathVoice || 'groan', x); if (!this.dead) { this.dead = true; this.hp = 0; this.set('die'); this.back = true; this.hitG = false; spill(brink(x, 8), ground(x), Math.round(this.souls * MOD.embers)); dropLoot(this); FX.text(x, ground(x) - 40, pitAt(x).mire ? 'Засосало' : 'На колья!', C.gold[2]); G.slow = Math.max(G.slow, .2); } }
    if (this.sunk) { const p = this.hole || (this.hole = pitAt(x)), low = p.deep - 8; if (p.mire) { this.dis = 0; this.sunk += dt; this.vx *= Math.exp(-6 * dt); this.lift = 16 * this.sunk + 9 * this.sunk * this.sunk; this.x = clamp(this.x, p.x0 + 9, p.x1 - 9); if (Math.random() < dt * 14) bubble(this.x + rnd(-12, 12)); if (this.lift > 66) this.gone = true; } else if (!this.nail) { this.dis = 0; this.sunk += dt; this.lift = Math.min(low, 60 * this.sunk + 460 * this.sunk * this.sunk); this.x = clamp(this.x, p.x0 + 8, p.x1 - 8); if (this.lift >= low) { this.nail = .001; this.vx = 0; snd('crunch', x); snd('hitBig', x, .6); if (p.id === 'bridge') { snd('splash', x, .6); FX.splash(x); } for (const c of [-78, -96]) FX.gash(x, ground(x) + low - 6, c < -88 ? 1 : -1, c, this.gore || C.blood, 1.4); shake(3); } } else { this.nail += dt; this.vx = 0; this.lift = low; this.dis = clamp((this.nail - 1.3) / 1.2, 0, 1); if (this.dis >= 1) this.gone = true; } }
    this.y = this.floor(x) + (this.lift || 0);
    if (d > .05 && this.alt <= 0) this.ph += d * TAU / (this.cyc ? this.cyc(this.vx) : this.L ? cycOf(this.vx, this.L.k) : cycWolf(this.vx)) * (Math.sign(this.vx) === this.face ? 1 : -1);
  }
  /* общее для всех: сбит с ног, оглушён, насажен на клинок. Возвращает true, если тело сейчас не слушается */
  limp(dt) {
    if (this.ponder?.(dt)) return true; const s = this.state; if (s === 'fend') { this.fending(dt); return true; } if (s === 'foil') { this.foiling(dt); return true; }
    if (s === 'down') { if (this.alt <= 0 && this.hitG) { this.vx *= Math.exp(-9 * dt); this.lieT += dt; if (this.lieT > this.lieFor + .54) { this.cool = rnd(.15, .5); this.set('chase'); } } return true; }
    if (s === 'impaled') { if (this.t > 1.2) this.set('chase'); return true; }
    if (s === 'hurt') { this.vx *= .87; if (this.t > this.hurtDur) this.set('chase'); return true; }
    if (s === 'stun') { this.vx *= .88; if (this.t > this.stunDur) this.set('chase'); return true; }
    if (this.itch > 0) { this.itch -= dt; this.vx *= Math.exp(-10 * dt); return true; } /* на носу муха */
    return false;
  }
  fell(dir, v = 140, up = 150) { this.set('down'); this.plan = []; this.face = -dir; this.vx = dir * v; this.vz = up; this.alt = Math.max(this.alt, .5); this.hitG = false; this.lieT = 0; this.lieFor = rnd(.5, .85); this.aware = true; snd(this.voice || 'groan', this.x, .6); }
  wake() { if (!this.aware) { this.aware = true; this.set('alert'); snd(this.voice || 'groan', this.x); this.alarm(); } }
  /* шум поднимает соседей, каждого со своей задержкой */
  alarm() { for (const f of G.foes) if (f !== this && !f.boss && !f.aware && !f.dead && !f.callT && Math.abs(f.x - this.x) < 112 && !(DEEP && (Math.abs(f.y - this.y) > 74 || walled(this.x, f.x, this.y, f.y)))) f.callT = rnd(.15, .45) + (f.state === 'sleep' ? .5 : 0); }
  called() { if (this.state === 'idle' || this.state === 'back') { this.face = this.toP(); this.wake(); } }
  guardBroken(o) { this.set('stun'); this.stunDur = 1.7; this.trip = this.flung = false; this.vx = o.dir * 80; shout(this, 'Щит пробит', C.spark[1]); snd('blockBig', this.x); }
  hurt(o) {
    if (this.dead) return 'none';
    const front = o.dir === -this.face, w = o.w || 1, down = this.state === 'down';
    if (o.over && this.guarding && this.guarding() && front && !o.crit) { overGuard(this); o = { ...o, dmg: Math.round(o.dmg * .75), poise: o.poise * .7 }; } /* шар перелетел через щит, но задел его цепью */ else if (this.guarding && this.guarding() && front && !o.crit) { if (!o.heavy) { this.jolt(o.dir, .8); this.bar = Math.max(this.bar, 1.5); this.bump = (this.bump || 0) + 1; this.vx = o.dir * 46; if (this.bump >= 2 && this.cool < .8) { this.bump = 0; this.cool = 0; this.wantBash = true; } return 'guard'; } this.guardBroken(o); o = { ...o, dmg: Math.round(o.dmg * .6), poise: 0 }; }
    /* клинок поднят навстречу: простой удар отбит, сильный сносит стойку */
    if (this.state === 'fend' && front && o.blade && !o.crit) { if (!o.heavy) { this.foil(o); return 'parry'; } this.beaten(o); o = { ...o, dmg: Math.round(o.dmg * .6), poise: 0 }; } if (o.blade && !o.heavy && !o.crit) this.read = (this.read || 0) + 1;
    const sky = (this.state === 'over' || this.state === 'leap' || this.state === 'atk' && this.airy && this.atk.hop) && this.lift < -5 || !!this.aloft && this.aloft(); if (sky) this.alt = Math.max(this.alt, -this.lift);
    const wasStun = this.state === 'stun'; this.hp -= o.dmg; this.flash = FLASH; this.bar = 4; this.lastDmg = (this.dmgT > G.t - 1.2 ? this.lastDmg || 0 : 0) + o.dmg; this.dmgT = G.t;
    if (this.hp <= 0) { this.die(o); return 'kill'; }
    if (!this.aware) { this.aware = true; this.alarm(); }
    if (sky) { this.fell(o.dir, 90 + w * 34, 60 + w * 30); this.side(); return 'hit'; } /* сбит на лету */
    if (o.crit) { this.set('hurt'); this.re = 'dFold'; this.hurtDur = .7; this.vx = o.dir * 110; return 'hit'; }
    if (down) { this.jolt(o.dir, .9, o.cut); if (this.alt <= 0) { this.vx += o.dir * 60; if (o.heavy) { this.vz = 120; this.alt = .5; this.hitG = false; } } else this.vz = Math.max(this.vz, 70); return 'hit'; }
    this.poise -= o.poise;
    if (this.poise <= 0 && !(wasStun && !o.heavy)) {
      this.poise = this.poiseMax; this.lift = 0; this.plan = []; this.cool = Math.max(this.cool, .25);
      if ((!this.heavyBody || o.crash && !this.huge) && (o.fell || o.heavy && w >= 1.7)) { this.fell(o.dir, 90 + w * 36, 110 + w * 34); return 'hit'; }
      this.set('hurt'); this.re = reactTo(o); this.hurtDur = o.heavy ? .62 : w >= 1.4 ? .46 : .36; this.vx = o.dir * (o.heavy ? 175 : 100 + w * 32) * (this.heavyBody ? .55 : 1);
    } else { this.jolt(o.dir, .75 + w * .34, o.cut); this.vx += o.dir * (this.heavyBody ? 34 : 80); } /* стойкость цела, но тело удар чувствует */
    return 'hit';
  }
  die(o) {
    const w = o.w || 1, dir = o.dir; this.dead = true; this.hp = 0; this.lift = -this.alt; spill(this.x, this.y, Math.round(this.souls * MOD.embers)); snd(this.deathVoice || 'crumble', this.x); dropLoot(this); if (this.type === 'draugr' && !this.raised && (DEEP || !this.ledge)) G.fallen.push({ x: this.x, t: G.t, look: this.look, helm: this.helm, on: DEEP && this.ledge ? hOf(this.ledge, this.x) : undefined });
    if (this.L && !this.whole && this.lastP && (o.crit || w >= 1.6 || Math.random() < .3)) { breakUp(this, dir, w); this.apart = true; this.eyes = []; this.set('die'); return; } /* мёртвая плоть не держится вместе */
    this.set('die'); this.back = (!!this.L && !this.whole || this.type === 'warg' || this.type === 'boar') && (dir !== this.face) && (w > 1.2 || this.alt > 0 || Math.random() < .5); this.hitG = false; if (this.back) { this.face = -dir; this.vx = dir * (100 + w * 30); this.vz = 90 + w * 30; this.alt = Math.max(.5, this.alt); } else this.vx = dir * 90;
  }
  /* общий ход атаки: блик-предупреждение, окно касания, рывок */
  attackTick(a) {
    if (!this.g1 && this.t >= a.glint) { this.g1 = true; const tp = a.smear2 && !a.smear && this.tip2 || this.tip || [this.ox + 10, this.oy - 24]; FX.glint(this.wx(tp[0]), this.wy(tp[1]), a.unblock); }
    this.vx = a.dash && this.t > a.dash[0] && this.t < a.dash[1] ? this.face * a.dash[2] * (a.reachy ? clamp((this.dist() - 26) / 40, .3, 1.5) : 1) : this.vx * (a.plant && this.t > a.plant ? .6 : .82);
    if (a.dash && !a.through && this.dist() < this.r + (a.near || 24) && this.toP() === this.face) this.vx = Math.min(Math.abs(this.vx), 10) * this.face;
    if (a.hop) { const u = (this.t - a.hop[0]) / (a.hop[1] - a.hop[0]); this.lift = u > 0 && u < 1 ? -Math.sin(u * Math.PI) * a.hop[2] : 0; }
    if (this.t > a.from - .05 && !this.sw) { this.sw = true; snd(a.big ? 'swing2' : a.thrust ? 'thrust' : 'swing', this.x, .8); }
    const hs = a.hits || [a], near = (h, m = 0) => { const dx = (P.x - this.x) * this.face * (h.side || 1); return dx > (a.back ?? -8) && dx < a.reach + 5 + m && Math.abs(P.y - this.y) < 52; };
    if (a.parry !== false && !a.unblock && this.t > a.from - .1 && this.t < a.from && near(hs[0], 10) && !G.lesson) lesson(this, a);
    hs.forEach((h, i) => { if (this.done !== true && !(this.done > i) && this.t >= h.from && this.t <= h.to && near(h)) { const r = strikePlayer({ dmg: Math.round(a.dmg * (h.k || 1)), stam: a.stam, x: this.x, push: a.push, unblock: a.unblock, parry: a.parry !== false, fell: a.fell, cut: a.cut, low: a.low, hot: a.hot, src: this }); this.metShield(r); a.on && a.on(this, r); if (r === 'parry') this.done = true; else if (r !== 'dodge' && r !== 'none') this.done = hs.length > 1 ? i + 1 : true; } });
    for (const h of hs) if (this.t >= h.from && this.t <= h.to) { const d = this.face * (h.side || 1); smite(this.x - d * 4, this.x + d * a.reach, this.y - 44, this.y + 3, d, a.big || a.slam ? 1.7 : 1, this.swept, { foe: 1 }); }
    if (a.slam && this.t >= a.slam && !this.boomed) { this.boomed = true; const x = this.x + this.face * (a.reach - 6); shake(a.big ? 2.6 : 1.4); kick(0, a.big ? 4 : 2); FX.dust(x, 9, 8, 60); FX.stone(x, ground(x), 5, 70); snd('stone', x); }
  }
  start(a) { this.atk = a; this.swept = new Set(); this.sw = this.boomed = false; this.set('atk'); this.face = this.toP(); }
  /* связка: следующий удар начинается, как только прошлый это позволяет, если герой ещё рядом */
  follow(reach) { const a = this.atk; if (!this.plan.length || this.t < a.link) return false; const n = this.plan[0]; if (this.dist() > reach) { this.plan = []; return false; } this.plan.shift(); this.start(n); return true; }
  smearOf(a, p) { const m = a.smear; if (m && this.t > m.t0 && this.t < m.t1) p.smear = { floor: this.oy + 1 - rn(this.lift || 0), life: a.big ? .115 : .095, c: this.L.weapon }; }
  /* поза тела, которое не слушается */
  limpPose() {
    const s = this.state, t = this.t, own = this.own ? this.own() : '', fall = this.dead || s === 'down'; let p;
    if (this.dead) p = this.back ? (this.alt > 0 || !this.hitG ? sample('flung', t) : Object.assign(sample('lie', t - (this.hitT || 0)), { lid: 0 })) : sample('die', t * 1.25);
    else if (s === 'down') p = this.alt > 0 && !this.hitG ? sample('flung', t) : this.lieT < this.lieFor ? sample('lie', this.lieT) : sample((own || 'd') + 'getup', this.lieT - this.lieFor);
    else if (s === 'impaled') { p = sample('impaled', t); p.hx += Math.sin(t * 46) * Math.max(0, .5 - t) * 2; }
    else if (s === 'stun') { p = sample(own + (this.trip ? 'dTrip' : 'dStun'), t); if (t > .5) { const k = Math.min(1, (t - .5) * 4), w = G.t * 3.1 + this.home; p.ln += Math.sin(w) * 2 * k; p.hdx += Math.sin(w + .8) * 1.2 * k; p.nod += Math.sin(w - .9) * 9 * k; p.ax += Math.sin(w - .5) * 1.4 * k; p.bx += Math.sin(w - .7) * 1.6 * k; } }
    else p = sample(own + (this.re || 'dHurt'), t);
    /* каждый падает по-своему: руки и ноги ложатся не так, как у соседа, а на скольжении тянутся следом */
    if (fall) { const up = s === 'down' && this.lieT > this.lieFor ? 1 - Math.min(1, (this.lieT - this.lieFor) * 3) : Math.min(1, t * 3), v = (n) => (hash2(this.home | 0, n, this.type.length) - .5) * 2 * up, drag = clamp(Math.abs(this.vx) * .035, 0, 5) * (p.rot ? 1 : 0) * up; p.nod += v(1) * 9; p.ax += v(2) * 2.4; p.ay += v(3) * 2 + drag * .8; p.bx += v(4) * 3; p.by += v(5) * 2.4 + drag; p.f1x += v(6) * 2; p.f2x += v(7) * 1.8; p.ln += v(8) * 1.4; }
    return p;
  }
  /* глаза на герое: выше он или ниже — голова поворачивается за ним с опозданием */
  watch(dt) { const far = Math.max(26, this.dist()), up = (P.y - 32) - (this.y - 34 * ((this.L && this.L.k) || 1)), want = this.aware && P.state !== 'die' && !this.dead ? clamp(Math.atan2(up, far) / RAD, -34, 26) : 0; this.gaze = (this.gaze || 0) + (want - (this.gaze || 0)) * Math.min(1, dt * 7); }
  /* дышит, иногда дёргает головой: у каждого свой черёд */
  life(p, rate, k = 1) { const t = G.t + this.home * 1.7, b = Math.sin(t * rate); p.sy += b * .5 * k; p.ay += b * .45 * k; p.by += Math.sin(t * rate - .5) * .5 * k; p.hdx += Math.sin(t * rate * .5) * .5 * k; const c = Math.floor(t / 2.7), u = t / 2.7 - c, h = hash2(c, this.home | 0, 3); if (h > .45 && u < .16) { const q = Math.sin(u / .16 * Math.PI); p.nod += (h > .7 ? -16 : 14) * q; p.jaw = Math.max(p.jaw, q * .7); } p.nod += this.gaze || 0; }
  limpNow() { return this.dead || ['down', 'impaled', 'stun', 'hurt'].includes(this.state); }
  limpKey() { const s = this.state; return this.dead ? 'die' + !!this.hitG : s === 'down' ? s + (this.alt > 0 && !this.hitG ? 0 : this.lieT < this.lieFor ? 1 : 2) : s === 'hurt' ? s + this.re : s; }
}
/* Упираясь плечом в толпе у решётки, нельзя вытолкнуть соседа
   в следующую камеру. Для старых дорог сохраняется их прежний шаг. */
function jostle(f,d){
  if(DEEP&&LAND.north)f.x=blocked(f.x,f.x+d,f.y,Math.min(f.r||8,12),28,5);
  else f.x+=d;
}
/* живые не стоят друг в друге */
function spread(dt) {
  const L = G.foes.filter(f => !f.dead && !f.boss && !f.fly && !f.under && !still(f) && !['rise', 'leap', 'over', 'down', 'impaled', 'rush', 'flee'].includes(f.state));
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], m = a.r + b.r + 9, dx = b.x - a.x; if (Math.abs(dx) >= m || DEEP && Math.abs(a.y - b.y) > 40) continue; const k = (m - Math.abs(dx)) * (dx < 0 ? -1 : 1) * Math.min(1, dt * 7), h = a.heavyBody ? .1 : b.heavyBody ? .9 : .5; jostle(a,-k*h); jostle(b,k*(1-h)); }
}

/* ---------- тело рассыпается ---------- */
/* последний кадр режется по костям: каждый кусок — ровно то, что было видно, и дальше летит сам */
function breakUp(f, dir, w) {
  const p = Object.assign({}, f.lastP, { bare: true, noShield: true, slung: false, smear: null, ring: null, two: 0, item: 'none', flip: false }), b = new Buf(f.buf.w, f.buf.h), m = drawHuman(b, f.ox, f.oy, p, { ...f.L, cape: null, weapon: null }, null), k = f.L.k || 1, B = m.bone;
  const rad = { head: 8, body: 7, arm1: 3, arm2: 3, leg1: 3.4, leg2: 3.4 }, ids = Object.keys(B), box = ids.map(() => [1e9, 1e9, -1, -1]), own = new Int8Array(b.d.length).fill(-1);
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { if (!b.d[y * b.w + x]) continue; let bi = 0, bd = 1e9; ids.forEach((n, i) => { const q = B[n]; for (let j = 0; j + 1 < q.length || j === 0; j++) { const [ax, ay] = q[j], [cx, cy] = q[j + 1] || q[j], dx = cx - ax, dy = cy - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1), d = Math.hypot(x - ax - dx * t, y - ay - dy * t) / (rad[n] * k); if (d < bd) { bd = d; bi = i; } if (j + 2 >= q.length) break; } }); own[y * b.w + x] = bi; const z = box[bi]; z[0] = Math.min(z[0], x); z[1] = Math.min(z[1], y); z[2] = Math.max(z[2], x); z[3] = Math.max(z[3], y); }
  const fly = (buf, lx, ly, a, hot = 1) => { const up = clamp((f.oy - ly) / 40, 0, 1.2); G.bits.push({ buf, flip: f.face < 0, x: f.wx(lx), y: f.wy(ly), vx: dir * rnd(30 + w * 22, 90 + w * 62) * (.6 + up * .6) + rnd(-30, 30), vy: -rnd(60, 120 + w * 44) * (.5 + up * .8), a, va: rnd(-13, 13) * hot, t: rnd(0, .25), life: rnd(1.3, 2), dirt: f.gore, r: Math.max(2, Math.min(buf.w, buf.h) * .4) }); };
  ids.forEach((n, i) => { const z = box[i]; if (z[2] < 0) return; const q = new Buf(z[2] - z[0] + 3, z[3] - z[1] + 3); for (let y = z[1]; y <= z[3]; y++) for (let x = z[0]; x <= z[2]; x++) if (own[y * b.w + x] === i) q.d[(y - z[1] + 1) * q.w + x - z[0] + 1] = b.d[y * b.w + x]; q.outline(EDGE); fly(q, (z[0] + z[2]) / 2, (z[1] + z[3]) / 2, 0); });
  if (f.L.weapon && WEAPON[f.L.weapon]) { const W = WEAPON[f.L.weapon], q = new Buf(W.b.w, W.b.h); q.d.set(W.b.d); fly(q, f.hand[0], f.hand[1], (f.face > 0 ? f.wa : Math.PI - f.wa) || 0, .8); }
  if (f.L.shield && !f.bareArm) { const r = f.L.shield.r * k, q = new Buf(Math.ceil(r * 2) + 2, Math.ceil(r * 2) + 2); drawShield(q, q.w / 2, q.h / 2, r, 1, f.L); fly(q, f.ox + 8, f.oy - 26, 0, .7); }
  for (let i = 0; i < 14; i++) part(f.x + rnd(-6, 6), f.y - rnd(8, 40), dir * rnd(10, 90) + rnd(-40, 40), rnd(-130, -20), rnd(.4, 1), pick(C.ash), { g: 200, drag: 1.4, s: Math.random() < .3 ? 2 : 1 }); FX.embers(f.x, f.y - 22, 10, 80); snd('bones', f.x);
}

/* ---------- драугр ---------- */
/* у каждого удара свой ритм: рубка, ответный снизу, выпад, прыжок с долгим замахом, подсечка над землёй */
const DR = {
  slash: { anim: 'dSlash', near: 29, from: .645, to: .745, glint: .36, reach: 42, dmg: 17, stam: 24, push: 105, dash: [.58, .7, 130], cut: 50, link: .92, smear: { t0: .595, t1: .76 } },
  back: { anim: 'dBack', near: 29, from: .43, to: .52, glint: .15, reach: 42, dmg: 15, stam: 22, push: 105, dash: [.36, .48, 130], cut: -46, link: .68, smear: { t0: .38, t1: .57 } },
  lunge: { anim: 'dLunge', near: 32, from: .515, to: .68, glint: .2, reach: 45, dmg: 18, stam: 26, push: 130, dash: [.46, .65, 330], cut: 2, thrust: true, link: 9 },
  chop: { anim: 'dChop', from: .862, to: .95, glint: .5, reach: 44, dmg: 25, stam: 38, push: 150, dash: [.7, .86, 190], reachy: true, hop: [.69, .872, 17], near: 32, cut: 62, big: true, slam: .885, plant: .87, link: 9, smear: { t0: .81, t1: .97 } },
  low: { anim: 'dLow', near: 29, from: .53, to: .62, glint: .27, reach: 45, dmg: 14, stam: 26, push: 90, dash: [.47, .6, 150], cut: -8, low: true, link: .8, smear: { t0: .48, t1: .66 } },
};
class Draugr extends Foe {
  constructor(x, o = {}) { super('draugr', x, o.helm ? 'draugr2' : o.look || 'draugr', Object.assign({ hpMax: o.helm ? 76 : 56, souls: o.helm ? 52 : 40, speed: 45, poiseMax: o.helm ? 16 : 10, mail: !!o.helm, lungeT: rnd(.2, 2) }, o)); if (o.sleep) { this.state = 'sleep'; this.sight = 74; } }
  rise() { this.set('rise'); this.aware = true; this.face = this.toP(); snd('groan', this.x); FX.dust(this.x, 10, 14); this.alarm(); }
  called() { if (this.state === 'sleep') this.rise(); else super.called(); }
  /* что задумал: первый враг учит простому, в шлеме бьют длиннее */
  think() {
    const r = Math.random(); if (this.green) return r < .65 ? [DR.slash] : [DR.slash, DR.back];
    if (this.helm) return r < .34 ? [DR.slash, DR.back, DR.chop] : r < .6 ? [DR.slash, DR.back] : r < .8 ? [DR.low, DR.back] : [DR.chop];
    return r < .34 ? [DR.slash] : r < .62 ? [DR.slash, DR.back] : r < .8 ? [DR.low] : [DR.chop];
  }
  update(dt) {
    this.base(dt); if (this.dead || this.limp(dt)) return; const s = this.state, d = this.dist(); this.lungeT -= dt;
    if (s === 'sleep') { this.vx = 0; if (d < earshot(62) && P.state !== 'die') this.rise(); return; }
    if (s === 'rise') { if (this.t > 1.15) this.set('chase'); return; }
    if (s === 'idle') { this.vx *= .8; if (this.aware) this.set('chase'); else if (this.sees()) this.wake(); else { const w = Math.sin(G.t * .5 + this.home); if (Math.abs(w) > .75) { this.face = Math.sign(w); this.vx = this.face * 12; if (Math.abs(this.x - this.home) > 26) { this.vx = Math.sign(this.home - this.x) * 12; this.face = Math.sign(this.vx); } } } }
    else if (s === 'alert') { this.face = this.toP(); this.vx *= .8; if (this.t > .4) this.set('chase'); }
    else if (s === 'chase') {
      if (P.state === 'die' || Math.abs(this.x - this.home) > 330 && d > 120) { this.aware = false; this.set('back'); return; }
      this.face = this.toP(); const free = token(this) && !this.far(), rng = this.far() ? 58 : free ? 40 : 64; /* пока бьёт другой, держится вторым рядом */
      if (d > rng) this.vx = lerp(this.vx, this.face * this.speed * (d > 90 ? 1.35 : 1), .12); else if (this.cool > .15 && d < rng - 4) this.vx = lerp(this.vx, -this.face * (free ? 20 : 32), .1); else this.vx *= .8;
      if (this.cool <= 0 && free && P.state !== 'downed') { if (d < 57) { this.plan = this.think(); this.start(this.plan.shift()); } else if (d > 66 && d < 114 && this.lungeT <= 0) { this.lungeT = rnd(3.5, 6.5); this.plan = []; this.start(!this.green && Math.random() < .3 ? DR.chop : DR.lunge); } }
    } else if (s === 'back') { const k = Math.sign(this.home - this.x); this.vx = k * 26; this.face = k || this.face; if (Math.abs(this.home - this.x) < 5) this.set('idle'); if (this.sees()) this.wake(); }
    else if (s === 'atk') { const a = this.atk; this.attackTick(a); if (this.state !== 'atk') return; if (a === DR.lunge && this.t > .47 && this.t < .7) FX.dust(this.x - this.face * 6, 1, 4, 18); if (a === DR.low && this.t > .48 && this.t < .62) FX.dust(this.x + this.face * lerp(-10, 40, (this.t - .48) / .14), 1, 3, 20); if (this.follow(64)) return; if (this.t > animLen(a.anim) * .92) { this.lift = 0; this.cool = rnd(.25, .85); this.set('chase'); } }
  }
  draw() {
    const s = this.state, v = Math.abs(this.vx); let p, key; if (this.apart) return;
    if (this.limpNow()) { p = this.limpPose(); key = this.limpKey(); } else if (s === 'sleep') p = sample('dRise', 0); else if (s === 'rise') p = sample('dRise', this.t); else if (s === 'alert') p = sample('dAlert', this.t);
    else if (s === 'atk') { p = sample(this.atk.anim, this.t); p.nod += (this.gaze || 0) * .6; this.smearOf(this.atk, p); }
    else { /* бежит — припадает и волочит клинок за спиной, свободная рука тянется вперёд */
      const r = smooth((v - 44) / 16) * (Math.sign(this.vx) === this.face ? 1 : 0); this.run = lerp(this.run || 0, r, .14); p = mixPose(D_IDLE, D_RUN, this.run); this.life(p, 1.8 + this.run * 2);
      if (v > 5) { gait(p, this.ph, this.vx, 1, { sa: 2.4, sb: lerp(4, 1.6, this.run), sway: 1.5, wa: 4, limp: this.run < .4 }); p.tw += -Math.cos(this.ph + .25) * .4; }
    }
    this.paint(p, key); if (s === 'sleep' || this.dead) this.eyes = [];
  }
}

/* ---------- лучник: держит дистанцию, вблизи бьёт луком и отпрыгивает ---------- */
const AR = { kick: { anim: 'aKick', from: .39, to: .47, glint: .1, reach: 40, dmg: 10, stam: 18, push: 150, dash: [.33, .44, 90], near: 27, cut: 6 } };
class Archer extends Foe {
  own() { return 'a'; }
  constructor(x, o = {}) { super('archer', x, 'archer', Object.assign({ hpMax: 38, souls: 45, sight: 250, speed: 40, melee: false, poiseMax: 6 }, o)); }
  update(dt) {
    this.base(dt); if (this.dead || this.limp(dt)) return; const s = this.state, d = this.dist();
    if (s === 'idle') { this.vx *= .8; if (this.aware) this.set('chase'); else if (this.sees()) this.wake(); }
    else if (s === 'alert') { this.face = this.toP(); if (this.t > .45) this.set('chase'); }
    else if (s === 'chase') {
      if (P.state === 'die' || d > 420) { this.aware = false; this.set('idle'); return; }
      this.face = this.toP(); const room = Math.abs(this.x - this.home) < 70, far = Math.min(235, V.w * .5 + 20); /* не стреляет из-за края экрана */
      if (d < 44 && this.cool < .5 && !this.far()) { this.start(AR.kick); return; }
      if (d < 95 && room && this.cool > 0) this.vx = lerp(this.vx, -this.face * this.speed, .12); else if (d > far - 18 && room) this.vx = lerp(this.vx, this.face * this.speed, .12); else this.vx *= .8;
      if (this.cool <= 0 && d < far) { this.quick = false; this.set('draw'); snd('draw', this.x); }
    } else if (s === 'draw') {
      const k = this.quick ? .46 : 0; /* вторую стрелу иногда пускает сразу */
      this.vx *= .8; if (this.t < .8 - k) this.face = this.toP(); if (!this.g1 && this.t > .82 - k) { this.g1 = true; const tp = this.tip || [this.ox + 24, this.oy - 24]; FX.glint(this.wx(tp[0]), this.wy(tp[1])); }
      if (this.t > 1.1 - k) { snd('bow', this.x); const y = this.y - 24, tx = Math.abs(P.x - this.x) / 270; G.shots.push({ x: this.x + this.face * 20, y, vx: this.face * 270, vy: ((P.y - 21) - y) / Math.max(.15, tx) - 60 * tx * .5, t: 0, src: this }); this.set('loose'); }
    } else if (s === 'loose') { if (this.t > .3 && !this.quick && !this.asked) { this.asked = true; if (Math.random() < .34 && d > 60) { this.quick = true; this.set('draw'); snd('draw', this.x); return; } } if (this.t > .55) { this.asked = false; this.cool = rnd(.7, 1.4); this.set('chase'); } }
    else if (s === 'atk') { this.attackTick(this.atk); if (this.state !== 'atk') return; if (this.t > .7) { if (!this.ledge && Math.abs(this.x - this.face * 60 - this.home) < 110) { this.set('spring'); this.vz = 190; this.alt = .5; this.vx = -this.face * 150; FX.dust(this.x, 5); snd('step', this.x, 1.6); } else { this.cool = rnd(.7, 1.1); this.set('chase'); } } }
    else if (s === 'spring') { if (this.alt <= 0) { this.vx *= .8; if (this.t > .5) { this.cool = rnd(.1, .4); this.set('chase'); } } }
  }
  draw() {
    const s = this.state, v = Math.abs(this.vx); let p, key, aim = 0; if (this.apart) return;
    if (this.limpNow()) { p = this.limpPose(); key = this.limpKey(); }
    else if (s === 'draw') { const k = this.quick ? .46 : 0, t = this.quick ? this.t + k * smooth(this.t / .24) : this.t; p = sample('aDraw', t); p.draw = smooth((t - .56) / .24); p.arrow = t < .27 ? 0 : t < .5 ? 1 : 2; p.aa = lerp(-118, 0, smooth((t - .33) / .17)); aim = smooth((t - .3) / .25); if (t > .78) { const q = (t - .78) * 2.4; p.ax += Math.sin(t * 61) * .35 * q; p.by += Math.sin(t * 47) * .3 * q; } }
    else if (s === 'loose') { p = sample('aLoose', this.t); aim = 1 - smooth((this.t - .1) / .2); } else if (s === 'atk') { p = sample('aKick', this.t); p.nod += (this.gaze || 0) * .6; }
    else if (s === 'spring') p = sample('aSpring', this.t); else if (s === 'alert') p = sample('aAlert', this.t);
    else { p = Object.assign({}, AR_IDLE); this.life(p, 2); if (v > 5) { p.hy += 1.4; p.ln += 2 * Math.sign(this.vx) * this.face; p.bx -= 1; p.by -= 2; gait(p, this.ph, this.vx, 1, { sa: 2.6, sb: 1 }); p.tw += Math.cos(this.ph + .25) * .3; } }
    /* целится всем телом: руки и лук поворачиваются вокруг груди на героя */
    if (aim) { const a = (this.gaze || 0) * aim, c = Math.cos(a * RAD), z = Math.sin(a * RAD), turn = (x, y) => { const X = p[x], Y = p[y] + 1; p[x] = X * c - Y * z; p[y] = X * z + Y * c - 1; }; turn('ax', 'ay'); turn('bx', 'by'); p.wa += a; p.ln += a * .16; p.nod += a * .7; }
    this.paint(p, key); if (this.dead) this.eyes = [];
  }
}

/* ---------- варг: кружит, приседает и прыгает; в стае один перемахивает герою за спину ---------- */
const WG = { snap: { snap: true, from: .32, to: .42, glint: .04, reach: 32, dmg: 13, stam: 18, push: 80, dash: [.28, .38, 150], near: 13, cut: 10 } };
class Warg extends Foe {
  constructor(x, o = {}) { super('warg', x, null, Object.assign({ hpMax: 44, souls: 38, sight: 190, speed: 106, poiseMax: 9, r: 13, mid: 16, gore: C.blood, voice: 'growl', deathVoice: 'yelp', dims: [132, 100, 62, 82], k: 1, nip: WG.snap, bite: 36, pounce: 128, gape: 27, maul: 19 }, o)); const k = this.k; this.look = o.look || (hash2(x | 0, 7, 1) > .5 ? 'grey' : 'brown'); this.tail = new Chain(4.2 * k, { ...WTAIL, rest: [...WTAIL.rest] }); this.chain = new Chain(2.6 * k, WCHAIN); this.root = [this.ox - 18 * k, this.oy - 20 * k]; this.collar = [this.ox + 18 * k, this.oy - 20 * k]; if (k !== 1) this.cyc = v => cycWolf(v / k) * k; }
  update(dt) {
    this.base(dt); if (this.dead) return; if (this.state === 'hurt' && this.t + dt > this.hurtDur) this.cool = rnd(.25, .7); if (this.limp(dt)) return; const s = this.state, d = this.dist();
    if (s === 'idle') { this.vx *= .8; if (this.aware) this.set('chase'); else if (this.sees()) this.wake(); }
    else if (s === 'alert') { this.face = this.toP(); this.vx *= .8; if (this.t > .5) this.set('chase'); }
    else if (s === 'chase') {
      if (P.state === 'die') { this.aware = false; this.set('idle'); return; }
      this.face = this.toP(); this.orbit ??= rnd(70, 104) + this.bite - 36; const w = d - this.orbit; this.vx = lerp(this.vx, Math.abs(w) < 9 ? 0 : Math.sign(w) * this.face * this.speed * (w > 40 ? 1.25 : .7), .1);
      const x1 = P.x + this.face * rnd(64, 88), mate = this.t > .3 && this.cool > .1 && d > 40 && d < 118 && x1 > this.lo && x1 < this.hi && G.foes.find(f => f !== this && f.type === 'warg' && foeAlive(f) && f.aware && f.state !== 'over' && Math.sign(f.x - P.x) === -this.face && Math.abs(f.x - P.x) < d);
      /* пролом варгу не помеха: перемахивает его одним прыжком */
      if (this.split() && this.cool <= 0 && this.t > .5 && d < 220) { const k = this.face, gap = pitBetween(this.x, P.x), edge = k < 0 ? gap.x0 - 20 : gap.x1 + 20, near = P.x - k * 56, to = (near - edge) * k >= 0 ? near : P.x + k * rnd(46, 62); if (Math.abs(to - this.x) < 200) { this.x0 = this.x; this.x1 = clamp(to, 50, FOGX - 30); this.set('over'); snd('bark', this.x); FX.dust(this.x, 8); return; } }
      if (mate) { this.x0 = this.x; this.x1 = x1; this.set('over'); snd('growl', this.x, .7); FX.dust(this.x, 6); return; }
      if (d < this.bite && this.cool < .3 && !this.far() && token(this)) { this.again = Math.random() < .45; this.start(this.nip); this.orbit = null; }
      else if (this.cool <= 0 && d < this.pounce && !this.far() && token(this)) { this.set('crouch'); snd('growl', this.x); this.orbit = null; }
      if (this.t > 2.6) { this.t = 0; this.orbit = rnd(60, 110) + this.bite - 36; }
    } else if (s === 'over') { const u = Math.min(1, this.t / .6); this.vx = 0; this.x = lerp(this.x0, this.x1, u); this.lift = -Math.sin(u * Math.PI) * (54 + (this.k - 1) * 30); if (u >= 1) { this.lift = 0; this.side(); this.face = this.toP(); this.set('land'); this.soft = true; this.cool = Math.max(this.cool, rnd(.2, .6)); FX.dust(this.x, 7); snd('step', this.x, 2); } }
    else if (s === 'crouch') { this.face = this.toP(); this.vx = -this.face * 14; if (!this.g1 && this.t > .34) { this.g1 = true; FX.glint(this.x + this.face * 22 * this.k, this.y - 15 * this.k); } if (this.t > .56) { this.set('leap'); this.lv = clamp(d * 2.3 + 40, 190, 320 + (this.k - 1) * 60); snd('bark', this.x); FX.dust(this.x, 6); } }
    else if (s === 'leap') { const u = this.t / .46; this.vx = this.face * this.lv; this.lift = -Math.sin(Math.min(1, u) * Math.PI) * (this.k > 1.4 ? 5 : 14); /* низко и длинно, к горлу */ const dx = (P.x - this.x) * this.face; if (!this.done && this.t > .06 && dx > -12 && dx < this.gape && Math.abs(P.y - this.y) < 36) { const r = strikePlayer({ dmg: this.maul, stam: 26, x: this.x, push: 130, parry: true, cut: 14, src: this }); if (this.state !== 'leap') return; if (r !== 'dodge' && r !== 'none') { this.done = true; if (r === 'block') this.lv = -60; } } if (u >= 1) { this.lift = 0; this.soft = false; this.set('land'); FX.dust(this.x, 7); snd('step', this.x, 2); } }
    else if (s === 'land') { this.vx *= .88; if (this.t > (this.soft ? .2 : .62)) { if (!this.soft) this.cool = rnd(.5, 1.15); this.set('chase'); } }
    else if (s === 'atk') { this.attackTick(this.atk); if (this.state !== 'atk') return; if (this.again && this.t > .5 && d < this.bite + 20) { this.again = false; this.start(this.nip); this.t = .12; return; } if (this.t > .72) { this.again = false; this.cool = rnd(.4, .9); this.set('chase'); } }
  }
  /* отбитый в прыжке летит кубарем */
  parried() { const air = this.lift < -4; super.parried(); if (air) { this.fell(-this.face, 150, 150); this.lieFor = 1.7; this.open = true; } }
  stunned() { return this.state === 'stun' || this.state === 'down' && this.open; }
  set(s) { super.set(s); if (s !== 'down') this.open = false; }
  hurt(o) { const r = super.hurt(o); if (r === 'hit') snd('yelp', this.x, .7); return r; }
  simCloth(dt) {
    if (this.jk) { this.jt += dt; if (this.jt > .45) this.jk = 0; } const q = this.lastP || W_IDLE, wag = Math.sin(G.t * (this.aware ? 6 : 2.4) + this.home) * (this.dead ? 0 : this.aware ? 5 : 9);
    this.tail.rest = WTAIL.rest.map((r, i) => r + q.tl * (1 - i * .13) + wag * (i + 1) / 5); this.tail.step(this.wx(this.root[0]), this.wy(this.root[1]), this.face, (q.rot || 0) * RAD, dt); this.chain.step(this.wx(this.collar[0]), this.wy(this.collar[1]), this.face, 0, dt);
  }
  draw() {
    const s = this.state, t = this.t; let p, key = s, dur = .1;
    if (this.dead) { if (!this.back) p = sample('wDie', t * 1.15); else if (this.alt > 0 && !this.hitG) { p = sample('wFlung', t); p.rot = -t * (this.k > 1.4 ? 64 : 520); } else p = sample('wLie', t - (this.hitT || 0)); key += !!this.hitG; dur = .04; }
    else if (s === 'down') { if (this.alt > 0 && !this.hitG) { p = sample('wFlung', t); p.rot = -t * (this.k > 1.4 ? 64 : 520); } else if (this.lieT < this.lieFor) p = sample('wLie', this.lieT); else p = sample('wGetup', this.lieT - this.lieFor); key += this.alt > 0 && !this.hitG ? 0 : this.lieT < this.lieFor ? 1 : 2; dur = .05; }
    else if (s === 'impaled') { p = sample('wPinned', t); p.px += Math.sin(t * 46) * Math.max(0, .5 - t) * 2; dur = .03; }
    else if (s === 'hurt') { p = sample('wHurt', t * (.62 / Math.max(.3, this.hurtDur || .5))); dur = .03; }
    else if (s === 'stun') { p = sample('wStun', t); if (t > .4) { const w = Math.sin(G.t * 3 + this.home); p.hd += w * 7; p.na += Math.cos(G.t * 3 + this.home) * 4; p.cx += w; } dur = .04; }
    else if (s === 'atk') { p = sample('wSnap', t); p.na += (this.gaze || 0) * .5; p.hd += (this.gaze || 0) * .5; dur = .06; }
    else if (s === 'crouch') { p = sample('wCrouch', t); const q = clamp((t - .2) * 3, 0, 1); p.px += Math.sin(t * 52) * .4 * q; p.tl += Math.sin(t * 17) * 14 * q; p.hd += (this.gaze || 0) * .6; }
    else if (s === 'leap') { p = sample('wLeap', t); if (this.k > 1.4) { const q = Math.sin(clamp(t / .46, 0, 1) * Math.PI); p.cy += 4.6 * q; p.na += 27 * q; p.hd += 9 * q; p.f1y += 3 * q; p.f2y += 2 * q; } } else if (s === 'over') p = sample('wOver', t); else if (s === 'land') { p = sample('wLand', this.soft ? t * 1.5 : t); dur = .03; }
    else if (s === 'alert') p = sample('wAlert', t);
    else {
      p = { ...(this.aware ? W_STALK : W_IDLE) }; const q = G.t + this.home * 1.7, b = Math.sin(q * (this.aware ? 5 : 2.2)); p.cy += b * .5; p.na += b * 1.2 + (this.gaze || 0) * .5; p.hd += (this.gaze || 0) * .5; if (this.aware) p.jaw = Math.max(p.jaw, .16 + b * .1);
      const c = Math.floor(q / 2.3), u = q / 2.3 - c, h = hash2(c, this.home | 0, 5); if (h > .4 && u < .14) p.ear += Math.sin(u / .14 * TAU) * .5; if (!this.aware && h < .3) { const k = smooth(clamp(Math.min(u, 1 - u) * 5, 0, 1)); p.na += 44 * k; p.hd += (14 + Math.sin(q * 9) * 3) * k; p.cy += 3 * k; } /* принюхивается к земле */
      if (Math.abs(this.vx) > 6) { key += 'w'; wolfGait(p, this.ph, this.vx / this.k); }
    }
    wolfFrame(this, p, key, dur);
  }
}
/* поза готова: плавность, рывок от удара, разворот, лапы на земле, хвост и сам рисунок */
function wolfFrame(f, p, key, dur) {
  p = f.flow(p, key, flowPose, dur); const j = f.joltNow(); if (j) p = wolfJolt(p, j);
  if (f.pf !== f.face) { if (f.pf) f.turnT = G.ft; f.pf = f.face; } const u = 1 - (G.ft - (f.turnT ?? -9)) / .15; if (u > 0 && u <= 1) p = wolfTurn(p, u);
  p = { ...p }; if (f.steelHit) steelPose(f, p);
  feelOf(f, p); const k = f.k || 1, r = Math.sqrt(k), art = WARG[f.look].draw || drawWolf; f.plantFeet(p, f.face, LEGS4); const [ox, oy, N] = f.spring(f.x * f.face + p.cx * k, f.y + p.cy * k, p.rot, 3 * r); p.nl += clamp(ox * .8 / k, -2, 2); p.na += oy * 3 / r; p.hd = f.steady(N, p.hd + (ox * 4 + oy * 2) / r, k > 1.4 ? 1 : 4); p.lag = clamp(f.vx * f.face / 26, -3, 6);
  p.tread = p.rot || f.lift || Math.abs(ground(f.x) - f.y) >= 1 ? null : v => clamp(-treadAt(f.x + v * f.face) - f.y, -7, 7); f.lastP = p;
  { const [dx, dy] = p.rot || k > 1.4 ? [0, 0] : wolfPhase(p); f.rx = f.ox + dx; f.ry = f.oy + dy; } const sim = { tail: f.loc(f.tail), chain: f.loc(f.chain) }, m = art(f.buf.clear(), f.rx, f.ry, p, f.look, sim); f.root = m.root; f.collar = m.collar; f.tip = m.tip; f.head = m.head; f.eyes = f.dead ? [] : m.eyes; f.finish();
  f.stand(p, k, 4, ['h1x', 'h2x', 'f1x', 'f2x'], sim, (b, y, q, s) => art(b, f.ox, y, q, f.look, s));
}

/* ---------- хускарл: закрыт щитом; без щита берёт секиру двумя руками и звереет ---------- */
const HU = {
  chop: { anim: 'hChop', from: .862, to: .95, glint: .53, reach: 52, dmg: 32, stam: 46, push: 160, dash: [.8, .92, 150], near: 39, plant: .88, big: true, fell: true, cut: 58, slam: .885, link: 1.12, smear: { t0: .8, t1: .97 } },
  bash: { anim: 'hBash', from: .4, to: .5, glint: .1, reach: 40, dmg: 13, stam: 44, push: 210, parry: false, dash: [.36, .48, 210], near: 22, big: true, cut: 0 },
  sweep: { anim: 'hSweep', from: .645, to: .76, glint: .325, reach: 56, dmg: 25, stam: 36, push: 150, dash: [.58, .7, 130], near: 39, big: true, cut: 6, link: 9, smear: { t0: .59, t1: .78 } },
  charge: { anim: 'hCharge', from: .5, to: 1.06, glint: .2, reach: 30, back: -4, dmg: 17, stam: 48, push: 230, parry: false, dash: [.46, 1.05, 215], big: true, through: true, fell: true, cut: 0 },
  /* двумя руками */
  hew: { anim: 'rChop', from: .53, to: .62, glint: .26, reach: 54, dmg: 29, stam: 44, push: 160, dash: [.46, .58, 190], near: 40, plant: .54, reachy: true, big: true, cut: 58, slam: .55, link: .74, smear: { t0: .465, t1: .64 } },
  rip: { anim: 'rBack', from: .41, to: .5, glint: .15, reach: 55, dmg: 26, stam: 40, push: 150, dash: [.35, .46, 180], near: 40, reachy: true, big: true, cut: -44, link: .66, smear: { t0: .345, t1: .56 } },
  whirl: { spin: 'rage', hits: [{ from: .66, to: .74, k: .7 }, { from: .78, to: .85, k: .7, side: -1 }, { from: .89, to: .97, k: .8 }, { from: 1.12, to: 1.22, k: 1.2 }], from: .66, to: 1.22, glint: .24, reach: 54, dmg: 24, stam: 34, push: 170, dash: [.55, 1.15, 105], big: true, through: true, cut: 6, link: 9 },
};
class Huscarl extends Foe {
  constructor(x, o = {}) { super('huscarl', x, 'huscarl', Object.assign({ hpMax: 160, souls: 170, sight: 170, speed: 34, poiseMax: 46, r: 10, mid: 26, heavyBody: true, mail: true, chargeT: rnd(1, 3) }, o)); }
  guarding() { return !this.bareArm && (['idle', 'alert', 'chase'].includes(this.state) || this.state === 'atk' && (this.t < .3 && this.atk !== HU.sweep || this.atk === HU.charge && this.t < 1.05)); }
  /* щит разлетается, дальше бьётся без него */
  guardBroken(o) { super.guardBroken(o); this.cracks = (this.cracks | 0) + 1; if (this.cracks > 1 || o.heavy && this.hp < this.hpMax * .7) this.splinter(o.dir); }
  splinter(dir) { if (this.bareArm) return; this.bareArm = true; const L = this.L, r = L.shield.r * L.k, full = new Buf(Math.ceil(r * 2) + 2, Math.ceil(r * 2) + 2); drawShield(full, full.w / 2, full.h / 2, r, 1, L); for (let i = 0; i < 4; i++) { const q = new Buf(full.w >> 1, full.h >> 1), x0 = i & 1 ? full.w >> 1 : 0, y0 = i & 2 ? full.h >> 1 : 0; for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) q.d[y * q.w + x] = full.get(x + x0, y + y0); q.outline(EDGE); G.bits.push({ buf: q, flip: false, x: this.x + this.face * 14 + (x0 ? 6 : -6), y: this.y - 32 + (y0 ? 6 : -6), vx: dir * rnd(20, 130), vy: rnd(-190, -60), a: 0, va: rnd(-14, 14), t: 0, life: rnd(1.6, 2.6), r: 4 }); } snd('bones', this.x); FX.dust(this.x, 8, 12); }
  rage() { this.splinter(-this.face); this.raged = true; this.speed = 50; this.poiseMax = this.poise = 60; this.set('rage'); this.face = this.toP(); this.plan = []; }
  think(d) {
    const r = Math.random(); if (this.raged) return r < .38 ? [HU.hew, HU.rip] : r < .6 ? [HU.hew, HU.rip, HU.hew] : r < .8 ? [HU.rip, HU.hew] : [HU.whirl];
    if (d < 36) return r < .5 ? [HU.bash] : [HU.sweep]; return r < .4 ? [HU.chop] : r < .7 ? [HU.chop, HU.sweep] : [HU.sweep];
  }
  update(dt) {
    this.base(dt); if (this.dead) return; if (this.limp(dt)) { this.q = false; if (this.state === 'chase' && this.cool < .3) this.cool = .3; return; } const s = this.state, d = this.dist(); this.chargeT -= dt;
    if (!this.raged && this.aware && s === 'chase' && (this.bareArm || this.hp < this.hpMax * .45)) { this.rage(); return; }
    if (s === 'idle') { this.vx *= .8; if (this.aware) this.set('chase'); else if (this.sees()) this.wake(); }
    else if (s === 'alert') { this.face = this.toP(); const n = this.t > .4 ? 2 : this.t > .22 ? 1 : 0; if (n > (this.knock | 0)) { this.knock = n; snd('block', this.x, .7); FX.sparks(this.x + this.face * 15, this.y - 36, this.face, 4); } if (this.t > .62) { this.knock = 0; this.set('chase'); } }
    else if (s === 'rage') { this.vx *= .8; if (this.t > .62 && !this.q) { this.q = true; snd('roarS', this.x); shake(3); FX.ring(this.x, this.y - 40, 50, '#c9c1a0', .35, .8); } if (this.t > 1.3) { this.q = false; this.cool = 0; this.set('chase'); } }
    else if (s === 'chase') {
      if (P.state === 'die' || d > 330) { this.aware = false; this.set('idle'); return; }
      this.face = this.toP(); this.vx = lerp(this.vx, d > 50 ? this.face * this.speed * (d > 110 ? 1.7 : 1) : d < 36 ? -this.face * 18 : 0, .1);
      if (this.wantBash && d < 56 && !this.bareArm && !this.far()) { this.wantBash = false; this.plan = []; this.start(HU.bash); }
      else if (this.cool <= 0 && token(this) && !this.far() && P.state !== 'downed') { if (d < 62) { this.plan = this.think(d); this.start(this.plan.shift()); } else if (!this.raged && d > 92 && d < Math.min(180, V.w * .5 - 8) && this.chargeT <= 0) { this.chargeT = rnd(5, 8); this.plan = []; this.start(HU.charge); } }
    } else if (s === 'atk') {
      const a = this.atk; this.attackTick(a); if (this.state !== 'atk') return;
      if (a === HU.charge && this.t > .46 && this.t < 1.05) { FX.dust(this.x - this.face * 8, 1, 6, 24); if (Math.floor(this.t / .13) !== Math.floor((this.t - dt) / .13)) snd('stompB', this.x, .6); if (this.done) this.t = 1.05; }
      if (a === HU.whirl && this.t > .5 && this.t < 1.2) { FX.dust(this.x, 1, 10, 40); if (Math.floor(this.t / .18) !== Math.floor((this.t - dt) / .18)) snd('swing2', this.x, .7); }
      if (a === HU.bash && this.done && this.t > .66 && P.state === 'broken') { this.start(HU.chop); this.t = .3; return; }
      if (this.follow(78)) return; if (this.t > (a.spin ? VORTEX[a.spin].end : animLen(a.anim)) * .95) { this.cool = this.raged ? rnd(.25, .7) : rnd(.4, 1); this.set('chase'); }
    }
  }
  own() { return this.bareArm ? 'r' : 'h'; }
  draw() {
    const s = this.state; let p, key; if (this.apart) return;
    if (this.limpNow()) { p = this.limpPose(); key = this.limpKey(); }
    else if (s === 'atk') { const a = this.atk; p = a.spin ? vortexOf(a.spin, this.t) : sample(a.anim, this.t); key = s + (a.spin || a.anim); this.smearOf(a, p); if (a.spin) p.jaw = 1; else p.nod += (this.gaze || 0) * .5; if (a === HU.charge && this.t > .5 && this.t < 1.05) gait(p, this.ph, 90, 1, { sa: 1, sb: 0 }); }
    else if (s === 'rage') p = sample('hRage', this.t); else if (s === 'alert') p = sample('hAlert', this.t);
    else { p = Object.assign({}, this.raged ? R_IDLE : H_IDLE); this.life(p, this.raged ? 3.4 : 1.7, .8); if (this.raged) { const b = Math.sin(G.t * 3.4 + this.home * 1.7); p.ln += b * 1.2; p.jaw = .35 + b * .2; } if (Math.abs(this.vx) > 5) { gait(p, this.ph, this.vx, 1, { sa: 1.4, sb: 1, sway: 1.1, wa: 3, lift: 4 }); p.tw = -Math.cos(this.ph + .25) * .3; } }
    if (this.bareArm) p.noShield = true; this.paint(p, key); if (this.dead) this.eyes = [];
  }
}
