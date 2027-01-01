'use strict';
/* Хрунгнир, снаряды, волны и расстановка врагов. */

/* ---------- босс ---------- */
const BO = {
  slam: { from: 1.02, to: 1.13, glint: .64, lo: 16, hi: 130, dmg: 35, unblock: true, fell: true, cut: 70, end: 2.25, two: true, boom: 1.03, at: 116, big: 7 },
  sweep: { low: true, from: .8, to: .91, glint: .44, lo: -14, hi: 128, dmg: 25, stam: 40, cut: 5, end: 1.75, dash: [.72, .86, 130] },
  back: { from: .56, to: .65, glint: .21, lo: 4, hi: 128, dmg: 27, stam: 44, fell: true, cut: 64, end: 1.7, two: true, boom: .58, at: 114, big: 5, dash: [.46, .58, 120] },
  stomp: { low: true, from: .63, to: .72, glint: .27, lo: -56, hi: 60, dmg: 22, unblock: true, end: 1.35, boom: .63, at: 14, big: 5 },
  leap: { from: 1.48, to: 1.58, glint: .52, lo: -8, hi: 128, dmg: 35, unblock: true, fell: true, cut: 70, end: 2.75, two: true, boom: 1.49, at: 113, big: 9 },
  quake: { from: 9, to: 9, glint: .6, lo: 0, hi: 0, dmg: 0, unblock: true, end: 2.2, two: true, boom: .92, at: 56, big: 7 },
}; /* точило и жернов — в ire1.js */
class Boss extends Actor {
  constructor() { super(2980, 'giant', 320, 230, 150, 200); Object.assign(this, { slow: 1.6, boss: true, type: 'boss', state: 'statue', face: -1, r: 26, mid: 40, gore: C.stone, hpMax: 1440, hp: 1440, barHp: 1440, poiseMax: 140, poise: 140, phase: 1, hot: 0, heart: 0, eye: 0, gz: 0, cool: 1, lift: -24, souls: 1500, combo: 0, cuts: 0 }); this.y += this.lift; }
  set(s) { this.state = s; this.t = 0; this.done = this.g1 = this.b1 = this.sw = false; }
  stunned() { return this.state === 'kneel' && this.t > .3 && this.t < 2.8; }
  hold() { }
  parried() { this.cq = false; this.poise -= 52; this.checkPoise(); if (this.state !== 'kneel') { this.set('recoil'); this.vx = -this.face * 46; FX.dust(this.x, 14, 26, 70); snd('stompB', this.x, 1.2); } }
  checkPoise() { if (this.poise <= 0 && !['roar', 'die', 'kneel'].includes(this.state)) { this.poise = this.poiseMax; this.cq = false; this.set('kneel'); this.vx = 0; snd('crumble', this.x); snd('slam', this.x, .5); shake(5); FX.dust(this.x, 18, 30, 80); FX.text(this.x, this.y - 128, 'Сердце открыто', C.ember[3]); } }
  hurt(o) {
    if (this.dead) return 'none'; if (this.state === 'roar') return 'immune';
    const k = this.state === 'kneel' ? 1.35 : 1; this.hp -= Math.round(o.dmg * (o.crit ? 1 : k)); this.flash = FLASH; this.jolt(o.dir, .14 + (o.w || 1) * .18); this.lastDmg = (this.dmgT > G.t - 1.4 ? this.lastDmg || 0 : 0) + o.dmg; this.dmgT = G.t;
    if (o.crit) { this.set('reel'); this.vx = -this.face * 46; } else if (this.state !== 'kneel') { this.poise -= o.poise; }
    if (this.hp <= 0) { this.hp = 0; this.die(); return 'kill'; }
    if (this.phase === 1 && this.hp < this.hpMax * .52) { this.phase = 2; this.set('roar'); return 'hit'; }
    this.checkPoise(); return 'hit';
  }
  die() { this.dead = true; this.set('die'); G.bossDead = true; G.mercy = 0; saveGame(); G.slow = 1.1; freeze(.25); shake(10); snd('hitBig'); snd('roar', undefined, .8); AU.music(null); G.rocks = []; G.waves = []; }
  choose(d) {
    const p2 = this.phase === 2, L = this.last, opt = []; const add = (n, w) => { if (w > 0) opt.push([n, n === L ? w * .3 : w]); };
    if (d < 46) { add('stomp', 3.4); add('slam', 3.2); add('sweep', 3); add('back', 1); add('leap', .7); if (p2) add('quake', 1); } else if (d < 112) { add('slam', 4); add('sweep', 5); add('stomp', d < 58 ? 2 : 0); add('leap', 1); if (p2) add('quake', 1.4); } else { add('leap', 5); if (p2) add('quake', 3); }
    if (BO.hone && d > 84 && !(this.honeT > G.t)) add('hone', d > 130 ? 5 : 2); if (BO.mill && p2 && d < 150 && !(this.millT > G.t)) add('mill', 3);
    let s = opt.reduce((a, o) => a + o[1], 0) * Math.random(); for (const o of opt) { s -= o[1]; if (s <= 0) return o[0]; } return 'sweep';
  }
  begin(n) { this.last = n; this.swept = new Set(); this.wait = n === 'slam' && Math.random() < (this.phase === 2 ? .4 : .2) ? rnd(.28, .5) : 0; this.atk = BO[n]; this.atkName = n; this.face = Math.sign(P.x - this.x) || this.face; this.set('atk'); if (n === 'leap' || n === 'quake') snd('growl', this.x, 1.4); }
  update(dt) {
    const fast = this.phase === 2 && this.state === 'atk' ? 1.13 : 1; this.t += dt * fast; this.cool -= dt; this.barHp += (this.hp - this.barHp) * Math.min(1, dt * 3); this.poise = Math.min(this.poiseMax, this.poise + dt * 3.5);
    const s = this.state, d = Math.abs(P.x - this.x), beat = .5 + .5 * Math.sin(G.t * (this.phase === 2 ? 7 : 3.4));
    this.heart = s === 'statue' ? 0 : s === 'kneel' ? 1 : lerp(this.heart, (this.phase === 2 ? .75 : .3) + beat * .25, .1); this.eye = s === 'statue' ? 0 : s === 'wake' ? clamp(this.t * 1.4 - .3, 0, 1) : this.dead ? clamp((2.5 - this.t) * 2.4, 0, 1) * (this.t > 1.9 && Math.sin(this.t * 47) > .3 ? .2 : 1) : 1; this.hot = this.phase === 2 && !(s === 'roar' && this.t < .9 && Math.sin(this.t * 60) > 0) ? 1 : 0;
    if (s === 'wake') { if (this.t > 1.05 && this.t < 2.05) { const u = (this.t - 1.05) / 1; this.x = lerp(2980, 2922, smooth(u)); this.lift = -24 * (1 - smooth(u * 1.3 - .3)) - Math.sin(Math.min(1, u) * Math.PI) * 6; } if (this.t > .25 && !this.b1) { this.b1 = true; snd('rumble'); FX.stone(this.x, this.y - 80, 20, 60); } if (this.t > 2.05 && !this.g1) { this.g1 = true; this.lift = 0; shake(7); snd('slam', this.x); FX.dust(this.x, 24, 34, 90); } if (this.t > 2.7) { this.set('roar'); this.first = true; } }
    else if (s === 'roar') { this.vx = 0; if (this.t > .8 && !this.b1) { this.b1 = true; snd('roar'); shake(8); if (!this.first) { FX.embers(this.x, this.y - 60, 60, 160); if (d < 130) { P.vx = Math.sign(P.x - this.x || 1) * 260; } AU.music('boss2'); } else AU.music('boss'); } if (this.t > .8 && this.t < 2) shake(2.4); if (this.t > (this.first ? 2.3 : 2.7)) { this.first = false; this.cool = .5; this.set('idle'); } }
    else if (s === 'idle') {
      if (P.state === 'die') { this.vx *= .9; } else { this.face = Math.sign(P.x - this.x) || this.face; const v = this.phase === 2 ? 52 : 38; this.vx = lerp(this.vx, d > 86 ? this.face * v : d < 26 ? -this.face * 14 : 0, .07);
        const a = this.ph; this.ph += Math.abs(this.vx) * dt * TAU / cycBoss(this.vx) * (Math.sign(this.vx) === this.face ? 1 : -1); if (Math.abs(this.vx) > 9 && Math.floor(a / Math.PI) !== Math.floor(this.ph / Math.PI)) { snd('stompB', this.x); shake(1.6); FX.dust(this.x, 5, 18); }
        if (this.cool <= 0 && P.state !== 'downed' && (d < 112 || this.cool < -.9)) this.begin(this.choose(d)); }
    } else if (s === 'atk') this.attack(dt, d);
    else if (s === 'recoil') { this.vx *= .9; if (this.t > 1) { this.cool = .2; this.set('idle'); } }
    else if (s === 'reel') { this.vx *= .93; if (this.t > .95) { this.cool = .15; this.set('idle'); } }
    else if (s === 'kneel') { this.vx = 0; if (this.t > 3.35) { this.cool = .2; this.set('idle'); } }
    else if (s === 'die') { this.vx = 0; if (this.t > 1.9 && !this.b1) { this.b1 = true; shake(8); snd('slam', this.x); FX.dust(this.x, 26, 40, 90); } if (this.t > 2.6) { this.dis = clamp((this.t - 2.6) / 2, 0, 1); if (Math.random() < .8) { FX.embers(this.x + rnd(-30, 30), this.y - rnd(90), 2, 40); if (Math.random() < .3) FX.stone(this.x + rnd(-30, 30), this.y - rnd(80), 1, 40); } } if (this.t > 2.7 && !this.g1) { this.g1 = true; snd('crumble', this.x); spill(this.x, this.y - 40, this.souls); G.heart = { x: this.x + 6 * this.face, y: this.y - 48, t: 0, x0: this.x, y0: this.y - 48 }; } if (this.dis >= 1) this.gone = true; }
    /* сбитый в прыжке падает всей тушей */
    if (this.lift < 0 && !['atk', 'wake', 'statue'].includes(this.state)) { this.fall = (this.fall || 0) + 1100 * dt; this.lift += this.fall * dt; if (this.lift >= 0) { this.lift = 0; shake(7); kick(0, 6); snd('slam', this.x); FX.dust(this.x, 24, 34, 95); FX.stone(this.x, ground(this.x), 14, 120); } } else this.fall = 0;
    this.x = clamp(this.x + this.vx * dt, ARENA.x0 + 30, ARENA.x1 - 20); this.y = ground(this.x) + this.lift;
  }
  attack(dt, d) {
    if (this.wait > 0 && this.t > .56) { this.wait -= dt; this.t = .56; this.face = Math.sign(P.x - this.x) || this.face; }
    const a = this.atk, n = this.atkName, t = this.t, hot = this.phase === 2; if (!this.g1 && t >= a.glint) { this.g1 = true; const tp = a.spot && a.spot(this) || this.tip || [this.ox, this.oy - 90]; FX.glint(this.wx(tp[0]), this.wy(tp[1]), a.unblock); G.glints[G.glints.length - 1].big = true; }
    this.vx = a.dash && t > a.dash[0] && t < a.dash[1] ? this.face * a.dash[2] : this.vx * .84; if (a.act) { a.act(this, t, dt, d); if (this.state !== 'atk' || this.atk !== a) return; }
    if (n === 'leap') { if (t < .7) { this.x0 = this.x; this.tx = clamp(P.x - this.face * 90, ARENA.x0 + 30, ARENA.x1 - 20); } else if (t < 1.47) { const u = (t - .7) / .77; this.x = lerp(this.x0, this.tx, smooth(u)); this.lift = -Math.sin(u * Math.PI) * 74 * (u > .5 ? 1 : 1); this.vx = 0; if (!this.sw) { this.sw = true; snd('swing2', this.x, 1.3); FX.dust(this.x, 16, 24, 80); shake(3); } } else this.lift = 0; }
    else if (!this.sw && t > a.from - .08 && n !== 'quake' && !a.act) { this.sw = true; snd('swing2', this.x, 1.4); }
    if (n === 'sweep' && t > .73 && t < .88) { const x = this.x + this.face * lerp(-50, 70, (t - .73) / .15); FX.sparks(x, ground(x) - 2, this.face, 3, hot ? C.ember : C.spark); FX.dust(x, 2, 5, 40); }
    if (a.boom && !this.b1 && t >= a.boom) {
      this.b1 = true; const x = this.x + this.face * a.at; shake(a.big * .7); kick(0, a.big); lamp(x, ground(x) - 10, 60 + a.big * 8, hot ? '#ff9a4a' : '#d8d2b8', .2); snd('slam', x, a.big / 8); FX.stone(x, ground(x), n === 'stomp' ? 10 : 20, 130); FX.dust(x, 20, 22, 100); if (hot) FX.embers(x, ground(x) - 6, 26, 110); smite(x - 46, x + 46, ground(x) - 70, ground(x) + 4, this.face, 3, null, { from: x });
      if (n === 'leap' || hot && n === 'slam') { G.waves.push({ x: x + 10 * this.face, dir: this.face, t: 0, hot }); if (n === 'leap') G.waves.push({ x: this.x - 10 * this.face, dir: -this.face, t: 0, hot }); }
      if (n === 'quake') { const m = 7; for (let i = 0; i < m; i++) G.rocks.push({ x: i === 0 ? P.x : clamp(P.x + rnd(-150, 150), ARENA.x0 + 10, ARENA.x1 - 20), t: -.25 - i * .17, s: rnd(.8, 1.2), seed: Math.random() * 99 | 0 }); snd('rumble'); }
    }
    if (t >= a.from && t <= a.to) smite(this.x + this.face * a.lo, this.x + this.face * a.hi, this.y - 70, this.y + 4, this.face, 2.4, this.swept || (this.swept = new Set()));
    if (!this.done && t >= a.from && t <= a.to) { const dx = (P.x - this.x) * this.face; if (dx > a.lo && dx < a.hi) { const r = strikePlayer({ dmg: a.dmg, stam: a.stam, x: this.x, push: 190, unblock: a.unblock, parry: !a.unblock, fell: a.fell, cut: a.cut, low: a.low, src: this }); if (this.state !== 'atk') return; if (r !== 'dodge' && r !== 'none') this.done = true; } }
    if (n === 'sweep' && t > 1.06 && !this.cq && this.state === 'atk') { this.cq = true; if (Math.random() < (hot ? .8 : .45) && d < 130 && !(P.state === 'parry')) { this.cq = false; this.last = 'back'; this.begin('back'); return; } }
    if (n === 'back' && hot && t > 1.05 && !this.cq) { this.cq = true; if (Math.random() < .4) { this.cq = false; this.begin(d > 70 ? 'slam' : 'stomp'); return; } }
    if (this.state === 'atk' && t > a.end) { this.cq = false; this.lift = 0; this.cool = hot ? rnd(.18, .45) : rnd(.35, .75); this.set('idle'); }
  }
  /* тяжёлый шаг слышно и видно */
  thump(x) { snd('stompB', x, .7); shake(1.2); FX.dust(x, 4, 14); }
  draw() {
    const s = this.state, t = this.t, n = this.atkName, walk = s === 'idle' && Math.abs(this.vx) > 6; let p; this.L = LOOK[this.hot ? 'giantHot' : 'giant'];
    if (s === 'atk') { p = this.atk.spin ? vortexOf(this.atk.spin, t) : sample(GA[n], t); this.atk.deck?.(p, t, this); const m = SMEAR[n]; if (m && t > m[0] && t < m[1]) p.smear = { floor: this.oy + 2, from: .5, life: .13, c: this.hot ? 'fire' : 'stone' }; }
    else p = s === 'idle' ? pose(G_IDLE) : sample(GA[s], t);
    /* дыхание: грудь поднимается, плечи и молот — следом */
    const q = G.t * (s === 'kneel' ? 4.4 : this.phase === 2 ? 2.7 : 1.8), br = Math.sin(q), b2 = Math.sin(q - .7), calm = s === 'idle' ? 1 : s === 'kneel' ? 1.5 : s === 'statue' ? 0 : .3; p.sy += br * .45 * calm; p.ln += br * .35 * calm; p.ay += b2 * .4 * calm; p.by += b2 * .5 * calm; p.hdy += b2 * .2 * calm; p.nod += b2 * 1.4 * calm; if (s === 'kneel') p.jaw += Math.max(0, br) * .35;
    if (walk) giantGait(p, this.ph, this.vx, 2.9);
    /* взгляд держит героя: чем он ближе, тем ниже голова */
    const dt = clamp(G.ft - (this.gT ?? 0), 0, .05); this.gT = G.ft; const see = s === 'idle' || s === 'atk' || s === 'recoil', to = see ? clamp(Math.atan2(P.y - 34 - (this.y - 92), Math.max(20, (P.x - this.x) * this.face)) / RAD * .3, -8, 18) : 0; this.gz += (to - this.gz) * (1 - Math.exp(-5 * dt)); p.nod += this.gz * (s === 'atk' ? .4 : 1);
    p.lid = this.eye; p.heart = this.heart;
    /* дрожь: камень сыплется, пока он просыпается; замерший замах не стоит мёртво; рёв трясёт всё тело */
    const z = s === 'wake' && t < 1 ? smooth(t) * .5 : s === 'atk' && this.wait > 0 && t >= .56 ? .35 : s === 'roar' && t > .8 && t < 2.1 ? .3 : 0; if (z) { const w = G.ft * 60; p.hx += Math.sin(w * 1.1) * z * .5; p.ax += Math.sin(w * 1.3) * z; p.ay += Math.sin(w * 1.7) * z; p.bx += Math.sin(w * 1.5) * z; p.nod += Math.sin(w * .9) * z * 2; }
    this.paint(p, s + (s === 'atk' ? n : walk ? 'w' : '') + this.cuts);
  }
}
function startBoss() { G.inBoss = true; const b = G.foes.find(f => f.boss); if (!b) return; if (b.rouse) { b.rouse(); return; } if (!G.met) { G.met = true; b.set('wake'); } else { b.x = 2900; b.lift = 0; b.set('roar'); b.first = true; b.t = .55; } saveGame(); }

/* ---------- снаряды, волны, камнепад ---------- */
function updShots(dt) {
  for (const a of G.shots) {
    a.t += dt; if (a.stuck) continue; a.vy += 60 * dt; a.x += a.vx * dt; a.y += a.vy * dt;
    if (Math.abs(a.x - P.x) < Math.max(9, bladeOut(a)) && a.y > P.y - 40 && a.y < P.y + 2 && !a.back) { const r = strikePlayer({ dmg: 14, stam: 16, x: a.x - Math.sign(a.vx) * 30, push: 60, parry: true, it: a }); if (r === 'parry') { const f = a.src && !a.src.dead ? a.src : null; a.vx *= -1.2; const T = f ? Math.max(.12, Math.abs(f.x - a.x) / Math.abs(a.vx)) : 1; a.vy = f ? (f.y - 24 - a.y) / T - 30 * T : -10; a.back = true; } else if (r === 'block' && MOD.mirror) mirrorShot(a); else if (r === 'block') { a.dead = true; snd('thunk', a.x); } else if (r === 'hit' || r === 'broken') a.dead = true; }
    if (!a.dead && smite(a.x - 3, a.x + 3, a.y - 3, a.y + 3, Math.sign(a.vx), .7, null, { soft: true })) a.dead = true;
    if (a.back) for (const f of G.foes) if (foeAlive(f) && Math.abs(f.x - a.x) < 12 && Math.abs(f.y - 22 - a.y) < 34 && !a.dead) { a.dead = true; f.hurt({ dmg: 30, poise: 30, dir: Math.sign(a.vx), heavy: true, w: 1.8, thrust: true, fell: true, cut: 2 }); FX.gore(f.x, f.y - 22, Math.sign(a.vx), f.gore, 10); impact(f.x, f.y - 22, Math.sign(a.vx), 4, 1.5); G.jit = f; snd('hitHard', f.x); }
    if (DEEP) { const g = under(a.x, a.y - 8); if (a.y > g - 1 || rockAt(a.x, -a.y)) { a.stuck = true; a.y = Math.min(a.y, g); a.t = 0; snd('thunk', a.x, .5); } } else if (a.y > bed(a.x) - 1) { a.stuck = true; a.y = bed(a.x); a.t = 0; snd('thunk', a.x, .5); }
  }
  G.shots = G.shots.filter(a => !a.dead && !(a.stuck && a.t > 4) && a.t < 6);
  for (const w of G.waves) {
    w.t += dt; const px = w.x; w.x += w.dir * (w.hot ? 205 : 165) * dt; if (Math.floor(px / 11) !== Math.floor(w.x / 11)) { const g = w.bed ?? ground(w.x); if (w.hot) { for (let i = 0; i < 5; i++) part(w.x + rnd(-5, 5), g, rnd(-14, 14), rnd(-150, -50), rnd(.25, .55), pick(w.cold ? GRAVE.slice(1) : C.ember), { g: 90, glow: true, s: Math.random() < .5 ? 2 : 1 }); } FX.stone(w.x, g, 2, 70); FX.dust(w.x, 3, 5, 26, g); }
    const floor=w.bed ?? ground(w.x);
    smite(w.x - 7, w.x + 7, floor - 16, floor + 2, w.dir, 1.4, null, { soft: !w.hot });
    if (!w.hit && Math.abs(w.x - P.x) < 11 && (w.bed == null || Math.abs(P.y-floor)<23)) { const r = strikePlayer({ dmg: w.hot ? 17 : 13, stam: 28, x: w.x - w.dir * 20, push: 110, cut: -50, hot: w.hot && !w.cold ? 1 : 0, low: true }); if (r !== 'dodge') w.hit = true; }
  }
  G.waves = G.waves.filter(w => w.t < (w.hot ? 1.25 : .85) && (w.free ? !inPit(w.x) : w.x > ARENA.x0 - 10 && w.x < ARENA.x1 + 10));
  for (const r of G.rocks) { r.t += dt; if (!r.hit && r.t > .85) { r.hit = true; const g = ground(r.x); shake(2.5); snd('stone', r.x, 1.2); snd('stompB', r.x, 1.2); FX.stone(r.x, g, 12, 110); FX.dust(r.x, 8, 10, 50); smite(r.x - 15, r.x + 15, g - 50, g + 3, 1, 2, null, { from: r.x }); if (Math.abs(r.x - P.x) < 16) strikePlayer({ dmg: 19, x: r.x, push: 80, unblock: true, cut: 80 }); } }
  G.rocks = G.rocks.filter(r => !r.hit);
}

/* пал вместе с героем: угли всё равно его */
function payDead() { const won = G.foes.find(f => f.boss && f.dead && !f.g1 && !f.paid); if (won) { won.paid = 1; G.embers += won.souls; } }
function spawnFoes() { regrow(); payDead(); G.rests++;
  G.shots = []; G.rocks = []; G.waves = []; G.inBoss = false; G.heart = null; stockWorld(); G.foes = LAND.spawn(); circleGuard(G.foes);
}
function roadFoes() {
  /* один на пробу, дальше группами: поднявшиеся с двух сторон, застава с лучником, стая, хускарл с подручным */
  const F = [new Draugr(640, { green: true }), new Draugr(872, { sleep: true, face: -1, look: 'draugrOld' }), new Draugr(948, { sleep: true, face: -1, look: 'draugrMane' }), new Draugr(1216, { helm: true }), new Draugr(1252, { look: 'draugrRed' }), new Archer(1340, { ledge: ledge('deck2') }), new Warg(1692), new Warg(1734), new Huscarl(2020), new Draugr(2076, { look: 'draugrBand' }), new Levy(2178, { sight: 170 }), new Archer(2216)];
  if (!BAG.arms.includes('brand')) F.push(new Mimic(MIMICX));
  if (!G.bossDead) { const b = new Boss(); if (G.met) { b.x = 2900; b.lift = 0; b.y = ground(2900); } F.push(b); } return F;
}
