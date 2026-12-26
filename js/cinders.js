'use strict';
/* Зольник: тот, кто не ушёл из Хольма. Весь из пепла, а держит его один уголёк в груди. Разобьёшь простым ударом —
   рассыплется в кучу и скоро соберётся снова. Сильный удар разносит насовсем; а можно просто затоптать уголёк. */

const EYE_CIN = hex('#ffcf70'), SMOUL = GLOW.concat([hex('#fff3c4')]); LIT.add(EYE_CIN); for (const c of SMOUL) LIT.add(c);
headArt('ashen', [
  '......e..E.....',
  '..d..eE.eE.....',
  '..ddeeEEeEEe...',
  '.cddeeeeeEEEe..',
  '.cddeeeeeeEEE..',
  'ccdddeeeoeeeeE.',
  'cccd44444o4444.',
  'cccd4ww44e4ww4.',
  'cccd4ww44e4ww4.',
  'cccdd44eoee44e.',
  '.ccdddde44eee..',
  '.cccd44444444..',
  '.ccd4oyyoyyo4..',
  '..ccd4oooooo4..',
  '...ccddddddd...',
], { 4: hex('#120b09'), c: hex('#2b211d'), d: hex('#54453d'), e: hex('#8b7a6c'), E: hex('#bdad99'), o: GLOW[1], y: GLOW[3], k: hex('#120b09'), w: EYE_CIN }, [12, 5, 12]);

/* корка пепла: тёмная, в серых чешуях, а в трещинах жар */
const clinker = (r, i, lx, ly, u, v) => { const n = Math.abs(vnoise(lx / 4.2, ly / 3.6, 5) - .5), m = vnoise(lx / 1.9, ly / 2.3, 9); return n < .035 ? GLOW[2] : n < .075 ? GLOW[1] : r[clamp(i + (m > .66 ? 1 : m < .28 ? -1 : 0), 0, r.length - 1)]; };
/* уголёк в груди: дыра, а в ней свет. k — как он разгорелся */
const coalHeart = (b, q) => { const x = rn(q.cx + q.w * (.2 - q.tw * .5)), y = rn(q.cy + 3.4 * q.k), p = .5 + .5 * Math.sin(G.t * 4.2 + q.cx * .3); b.ellipse(x + .5, y + .5, 3.4 * q.k, 3.2 * q.k, hex('#120b09')); b.ellipse(x + .5, y + .5, 2.4 * q.k, 2.2 * q.k, GLOW[1]); b.rect(x - 1, y - 1, 3, 3, GLOW[2]); b.rect(x, y, p > .4 ? 2 : 1, p > .7 ? 2 : 1, SMOUL[4]); for (const [dx, dy, ex, ey] of [[-3, -2, -5, -4], [3, 2, 4, 5], [3, -3, 4, -5]]) b.path([x + dx, y + dy, x + ex, y + ey], GLOW[1]); };
/* обгорелые вилы: два зубца, концы ещё тлеют */
{
  const b = new Buf(68, 15), w = ramp('#17100d #2e211b #4d3a2f #735a49 #a08670'), ir = ramp('#2a2422 #56493f #8d7b69 #c9b69c'); b.rect(0, 6, 50, 1, w[3]); b.rect(0, 7, 50, 1, w[2]); b.rect(0, 8, 50, 1, w[0]); for (const x of [5, 13, 14, 27, 39]) b.rect(x, 6, 1, 2, w[1]); for (const x of [9, 21, 33, 44]) b.rect(x, 6, 2, 1, w[4]); b.rect(46, 5, 5, 5, ir[1]); b.rect(46, 5, 5, 1, ir[2]);
  for (const s of [-1, 1]) { b.path([49, 7, 50, 7 + s * 5, 53, 7 + s * 6], ir[s < 0 ? 2 : 0], 1); b.rect(52, 7 + s * 6, 13, 1, ir[s < 0 ? 3 : 1]); b.rect(52, 7 + s * 6 + (s < 0 ? 1 : -1), 9, 1, ir[s < 0 ? 1 : 2]); b.rect(62, 7 + s * 6, 2, 1, GLOW[2]); b.rect(64, 7 + s * 6, 2, 1, SMOUL[3]); } b.rect(51, 7, 14, 1, ir[3]); b.rect(51, 8, 10, 1, ir[1]); b.rect(63, 7, 2, 1, GLOW[2]); b.rect(65, 7, 2, 1, SMOUL[3]);
  WEAPON.hayfork = { b, px: 19, py: 7.5, len: 47, hw: 4 }; GRIP.hayfork = [-14, 15, 13]; TRAIL.hayfork = TRAIL.spear;
}
const TR_SOOT = ramp('#0e0a09 #2b211d #5a4a40'), skinCinder = ramp('#2b211d #54453d #8b7a6c');
/* у лоскутов тлеет край */
const emberEnd = (b, q) => { b.set(rn(q.x), rn(q.y), GLOW[2]); b.set(rn(q.x) - 1, rn(q.y), GLOW[1]); };
LOOK.ashen = corpse({ head: 'ashen', headY: 3, torso: { r: ramp('#2b211d #52443b #85745f #b09c88'), weave: clinker }, sleeve: ramp('#33271f #6a5a4e #a08e7e'), cuff: ramp('#1f1713 #403229 #66564a'), legs: ramp('#2b211d #52443b #7d6c5e'), boots: ramp('#1f1713 #45372e #75655a'), belt: [hex('#120b09'), GLOW[1]], skin: skinCinder, weapon: 'hayfork', w: 6.3, arm: 2.3, fx: { chest: coalHeart }, tails: [strip(-1.4, 1, 3.2, TR_SOOT, { end: emberEnd }), strip(1.4, 1, 2.6, TR_SOOT, { rest: [2, 0, 0], end: emberEnd }), tress(-5, 3, 3, TR_SOOT, { rest: [30, 40, 60], end: emberEnd })], seed: 33 });

/* ---------- движения ---------- */
const ASH_IDLE = pose({ ln: 8, hx: -1, hy: 3, hdx: 2.4, hdy: 2.4, ax: 2, ay: 10, ab: 6, wa: -20, two: 1, nod: 4, jaw: .25, f1x: 6, f2x: -6 });
Object.assign(ANIM, {
  ashAlert: [[0, ASH_IDLE], K(.16, { ...ASH_IDLE, ln: 14, hy: 6, nod: 18, jaw: 0, wa: 6 }), K(.34, { ln: -5, hx: -2, hy: 1, hdx: -1, hdy: -1, ax: 5, ay: 4, ab: 4, wa: -58, two: 1, nod: -22, jaw: 1.1, f1x: 6, f2x: -6 }, easeOut), K(.52, { ln: -3, hx: -2, hy: 1.4, ax: 5, ay: 5, ab: 4, wa: -52, two: 1, nod: -18, jaw: .9, f1x: 6, f2x: -6 }), [.74, ASH_IDLE]],
  /* встаёт из кучи: сперва спина, потом голова */
  ashRise: [K(0, { ln: 27, hx: -2, hy: 10, hdx: 5, hdy: 7, ax: 8, ay: 12, ab: 5, wa: 14, two: 1, nod: 34, jaw: 0, f1x: 8, f2x: -8 }), K(.34, { ln: 24, hx: -2, hy: 9, hdx: 5, hdy: 6, ax: 7, ay: 11, ab: 5, wa: 4, two: 1, nod: 32, f1x: 8, f2x: -8 }), K(.72, { ln: 12, hx: -1, hy: 5, hdx: 3, hdy: 3, ax: 4, ay: 10, ab: 6, wa: -30, two: 1, nod: 16, jaw: .1, f1x: 7, f2x: -7 }), K(.9, { ln: -4, hx: -2, hy: 1, hdx: -1, ax: 5, ay: 5, ab: 4, wa: -56, two: 1, nod: -20, jaw: 1, f1x: 6, f2x: -6 }, easeOut), [1.16, ASH_IDLE]],
  /* рассыпается: колени подогнулись, голова упала */
  ashSag: [[0, ASH_IDLE], K(.14, { ln: -6, hx: -2, hy: 4, nod: -16, jaw: .9, ax: 6, ay: 8, ab: 6, wa: -8, two: .4, f1x: 7, f2x: -7 }, easeOut), K(.5, { ln: 22, hx: -1, hy: 9, hdx: 5, hdy: 6, nod: 36, jaw: .4, ax: 9, ay: 11, ab: 5, wa: 34, f1x: 9, f2x: -9 }), K(.9, { ln: 26, hx: -1, hy: 10, hdx: 6, hdy: 8, nod: 40, ax: 10, ay: 12, wa: 40, f1x: 9, f2x: -9 })],
  /* вилами в грудь */
  ashStab: [[0, ASH_IDLE], K(.16, { ln: 4, hx: -2, hy: 3.4, tw: -.4, hdx: 1, hdy: 1, ax: -3, ay: 9, ab: 7, wa: -10, two: 1, nod: 6, f1x: 6, f2x: -7 }), K(.36, { ln: -5, hx: -5, hy: 4.4, tw: -.9, hdx: -1, ax: -11, ay: 7, ab: 7, wa: -4, two: 1, nod: -6, jaw: .5, f1x: 6, f1y: -2, f1p: .2, f2x: -10 }), K(.5, { ln: -7, hx: -6, hy: 4.8, tw: -1, hdx: -1, ax: -13, ay: 7, ab: 7, wa: -2, two: 1, nod: -8, jaw: .8, f1x: 7, f1y: -4, f1p: .4, f2x: -10 }), K(.58, { ln: 14, hx: 9, hy: 4, tw: 1, hdx: 3, hdy: 1, ax: 17, ay: 4, ab: 2, wa: 1, two: 1, nod: 6, jaw: 1, f1x: 19, f2x: -11, f2p: -.7 }, stab), K(.7, { ln: 14, hx: 9, hy: 4.4, tw: 1, hdx: 3, hdy: 1, ax: 16, ay: 5, ab: 2, wa: 3, two: 1, nod: 8, jaw: .5, f1x: 19, f2x: -11, f2p: -.7 }), K(.9, { ln: 8, hx: 3, hy: 3.6, tw: .2, hdx: 2, hdy: 2, ax: 6, ay: 8, ab: 5, wa: -10, two: 1, nod: 6, f1x: 12, f1y: -1.6, f2x: -8 }), [1.12, ASH_IDLE]],
  /* поддел, как сено: зубцы у самой земли, потом всё вверх */
  ashToss: [[0, ASH_IDLE], K(.2, { ln: 13, hx: 0, hy: 6, tw: -.3, hdx: 3, hdy: 3, ax: 3, ay: 12.4, ab: 6, wa: 13, two: 1, nod: 12, f1x: 8, f2x: -8 }), K(.42, { ln: 16, hx: 0, hy: 7.4, tw: -.6, hdx: 3, hdy: 4, ax: 1, ay: 13.6, ab: 6, wa: 15, two: 1, nod: 10, jaw: .4, f1x: 9, f2x: -10 }), K(.56, { ln: 17, hx: 0, hy: 7.8, tw: -.7, hdx: 3, hdy: 4, ax: 0, ay: 14, ab: 6, wa: 15, two: 1, nod: 8, jaw: .8, f1x: 9, f2x: -10 }), K(.68, { ln: -4, hx: 6, hy: .6, tw: .8, hdx: 0, hdy: -1, ax: 14, ay: -6, ab: 3, wa: -52, two: 1, nod: -16, jaw: 1.1, f1x: 14, f2x: -8, f2p: -.5 }, whip), K(.82, { ln: -11, hx: 4, hy: 0, tw: .6, hdx: -1, hdy: -1, ax: 9, ay: -10, ab: 4, wa: -92, two: 1, nod: -22, jaw: .8, f1x: 14, f2x: -8, f2p: -.4 }, easeOut), K(1.02, { ln: 0, hx: 1, hy: 2, ax: 6, ay: 2, ab: 5, wa: -56, two: 1, nod: -4, f1x: 10, f2x: -7 }), [1.26, ASH_IDLE]],
  /* выдох: втянул воздух, уголь вспыхнул — и дунул */
  ashPuff: [[0, ASH_IDLE], K(.22, { ln: 1, hx: -2, hy: 2, hdx: 0, hdy: 0, ax: 0, ay: 10, ab: 6, wa: -40, two: 1, nod: -12, jaw: .2, f1x: 6, f2x: -7 }), K(.6, { ln: -12, hx: -5, hy: 1, hdx: -2, hdy: -1, ax: -3, ay: 8, ab: 6, wa: -58, two: 1, nod: -34, jaw: .9, f1x: 6, f1y: -1.5, f2x: -9 }), K(.7, { ln: 17, hx: 6, hy: 4, hdx: 5, hdy: 1, ax: 2, ay: 5, ab: 6, wa: -52, two: 1, nod: 4, jaw: 1.5, f1x: 14, f2x: -10, f2p: -.4 }, easeOut), K(1.2, { ln: 19, hx: 6, hy: 4.6, hdx: 5, hdy: 2, ax: 2, ay: 5.6, ab: 6, wa: -48, two: 1, nod: 8, jaw: 1.4, f1x: 14, f2x: -10, f2p: -.4 }), [1.56, ASH_IDLE]],
});
reacts('ash', ASH_IDLE, (q, n) => ({ two: n === 'getup' ? 0 : .8, wa: clamp(((q.wa + 540) % 360) - 180, -120, 60) - 10 }));

/* ---------- кто он в бою ---------- */
const SV = {
  stab: { anim: 'ashStab', near: 36, from: .52, to: .63, glint: .24, reach: 68, dmg: 17, stam: 25, push: 110, dash: [.46, .58, 170], reachy: true, cut: 2, thrust: true, link: .86 },
  toss: { anim: 'ashToss', near: 32, from: .585, to: .7, glint: .34, reach: 60, dmg: 19, stam: 38, push: 120, fell: true, big: true, dash: [.5, .64, 130], reachy: true, cut: -74, link: 9, smear: { t0: .57, t1: .76 } },
  puff: { anim: 'ashPuff', near: 30, from: .72, to: 1.16, glint: .42, reach: 58, dmg: 11, stam: 0, push: 70, unblock: true, parry: false, hot: .8, cut: 0, link: 9, on: (f, r) => { if (r === 'hit') scorch(1.3); } },
};
const HEAPW = 46, heapArt = s => made('heap' + s, () => { const b = new Buf(HEAPW, 18); drift(b, HEAPW / 2, 17, 40, 12, 3300 + s, { hot: .16 }); for (let i = 0; i < 3; i++) { const x = 12 + hash2(i, s, 3301) * 20; b.path([x, 9 + i, x + 4 + i * 2, 6 + i], TR_SOOT[1 + (i & 1)], 1); } b.outline(rgb(16, 10, 8, 190)); return b.canvas(); });
class Ashen extends Wild {
  constructor(x, o = {}) {
    super('ashen', x, 'ashen', Object.assign({ hpMax: 60, souls: 58, speed: 38, poiseMax: 12, sight: 170, gore: C.ash, mid: 24, voice: 'ashMoan', deathVoice: 'crumble', alertT: .72, lives: 1, crum: 0, heap: 0, puffT: rnd(1, 3), acts: { alert: 'ashAlert' }, steps: { sa: 1.6, sb: 1.4, sway: 2, lift: 2, limp: true }, breath: 2.4 }, o));
    this.kind = Math.floor(Math.abs(x)) % 3; if (o.pile) { this.state = 'sleep'; this.crum = 1; this.heap = 1; this.sight = 80; }
  }
  own() { return 'ash'; }
  called() { if (this.state === 'sleep') { if (!this.spent) this.gather(); } else super.called(); }
  /* пепел стягивается к углю */
  gather() { this.spent = false; this.set('rise'); this.aware = true; this.face = this.toP(); snd('ashRise', this.x); snd('flame', this.x, .5); this.alarm(); }
  crumble(o) {
    this.lives--; this.hp = 1; this.barHp = 0; this.bar = 0; this.spent = true; this.aware = true; this.plan = []; this.vx = o.dir * 40; this.face = -o.dir; this.set('sag'); snd('crumble', this.x); snd('ashRise', this.x, .5); this.flash = FLASH; this.alt = 0; this.vz = 0; this.lift = 0;
    if (!G.seen.ashen) { G.seen.ashen = 1; later(.7, () => shout(this, 'Уголёк ещё тлеет: затопчи!', C.gold[2])); }
  }
  /* затоптан, залит или добит */
  snuff(dir = 0, wet) {
    if (this.dead) return; this.dead = true; this.hp = 0; this.gone = true; spill(this.x, this.y, Math.round(this.souls * MOD.embers)); dropLoot(this); snd('sizzle', this.x, wet ? 1.1 : .8); snd('crunch', this.x, .7); shake(1.2); FX.dust(this.x, 14, 22, 60); FX.embers(this.x, this.y - 5, 14, 90); FX.ring(this.x, this.y - 5, 26, '#ffb060', .24);
    for (let i = 0; i < 18; i++) part(this.x + rnd(-14, 14), this.y - rnd(1, 9), dir * rnd(10, 70) + rnd(-50, 50), rnd(-110, -20), rnd(.5, 1.2), pick(C.ash), { g: 120, drag: 2, s: Math.random() < .3 ? 2 : 1 }); lamp(this.x, this.y - 8, 70, '#ff9a4a', .25);
  }
  update(dt) {
    this.base(dt); const s = this.state, d = this.dist();
    /* куча: пока лежит — ни рук, ни ног */
    if (s === 'sleep' && !this.dead) {
      this.vx = 0; this.crum = 1; this.heap = Math.min(1, this.heap + dt * 3); if (this.spent) { this.emb = (this.emb ?? 3.6) - dt; if (d < 11 && !P.air && Math.abs(P.y - this.y) < 8 && P.state !== 'die' && P.state !== 'downed') { this.tread = (this.tread || 0) + dt; if (this.tread > .09 || P.state === 'roll' || P.state === 'land') { this.snuff(P.face); return; } } if (Math.random() < dt * (8 - this.emb * 1.6)) part(this.x + rnd(-24, 24), this.y - rnd(0, 6), 0, rnd(-14, 4), rnd(.3, .6), pick(Math.random() < .5 ? C.ash : C.ember), { g: -10, glow: Math.random() < .5, floor: false }); if (this.emb <= 0) { this.emb = undefined; this.tread = 0; this.hp = Math.round(this.hpMax * .6); this.barHp = this.hp; this.gather(); } }
      else if (d < earshot(46) && P.state !== 'die' && !this.far()) this.gather(); return;
    }
    if (s === 'sag' && !this.dead) { this.vx *= Math.exp(-6 * dt); this.crum = clamp((this.t - .1) / .55, 0, 1); this.heap = clamp((this.t - .2) / .5, 0, 1); if (this.t < .7) for (let i = 0; i < 2; i++) part(this.x + rnd(-9, 9), this.y - (1 - this.crum) * 44 + rnd(-3, 5), rnd(-18, 18), rnd(-10, 30), rnd(.3, .7), pick(Math.random() < .2 ? C.ember : C.ash), { g: 220, glow: false }); if (this.t > .76) { this.set('sleep'); this.emb = 3.6; } return; }
    if (s === 'rise' && !this.dead) { this.vx = 0; this.crum = 1 - smooth(clamp((this.t - .08) / .72, 0, 1)); this.heap = 1 - smooth(clamp((this.t - .5) / .5, 0, 1)); if (this.t < .85 && Math.random() < .7) { const a = rnd(-1, 1) * 30; part(this.x + a, this.y - rnd(0, 8), -a * 1.8, rnd(-80, -20), rnd(.25, .5), pick(Math.random() < .3 ? C.ember : C.ash), { g: -40, floor: false }); } if (this.t > 1.16) { this.crum = this.heap = 0; this.rest(.05, .4); } return; }
    if (this.dead) { this.heap = 0; return; } this.crum = Math.max(0, this.crum - dt * 4); this.heap = Math.max(0, this.heap - dt * 4); if (this.limp(dt) || this.quiet()) return; this.puffT -= dt;
    if (Math.random() < dt * 5) part(this.x + rnd(-7, 7), this.y - rnd(8, 40), rnd(-6, 6) - this.vx * .1, rnd(-6, 14), rnd(.5, 1.1), pick(Math.random() < .3 ? C.ember : C.ash), { g: 30, drag: 1 });
    if (s === 'chase') {
      const free = token(this) && !this.far(); this.keep(free ? 40 : 68, this.far() ? 70 : free ? 58 : 88, .6); if (this.cool > 0 || !free || P.state === 'downed') return;
      if (d < 54 && this.puffT <= 0) { this.puffT = rnd(4, 7); this.begin(SV.puff); } else if (d < 72) { const r = Math.random(); r < .46 ? this.begin(SV.stab) : r < .72 && !this.green ? this.begin(SV.stab, SV.toss) : this.begin(SV.toss); }
    } else if (s === 'atk') {
      const a = this.atk; this.attackTick(a); if (this.state !== 'atk') return;
      if (a === SV.puff) this.blow(dt); else if (a === SV.toss && this.t > .56 && this.t < .72) { const x = this.x + this.face * lerp(30, 58, (this.t - .56) / .16); part(x, this.y - 3, this.face * rnd(0, 60), rnd(-190, -60), rnd(.4, .8), pick(Math.random() < .4 ? C.ember : C.ash), { g: 330, s: Math.random() < .3 ? 2 : 1 }); }
      if (this.follow(74)) return; if (this.over()) this.rest(a === SV.puff ? .7 : .35, 1);
    }
  }
  /* вдох тянет искры к лицу, выдох — струя пепла */
  blow(dt) {
    const x = this.x + this.face * 15, y = this.y - 33; if (this.t < .2 && !this.inh) { this.inh = 1; snd('ashIn', this.x); } if (this.t > .2 && this.t < .62) { if (Math.random() < .7) { const a = rnd(-1, 1), r = rnd(16, 34); part(x + this.face * r, y + a * 18, -this.face * r * 2.6, -a * 44, .34, pick(C.ember), { g: 0, glow: true, floor: false }); } addLight(this.x, this.y - 22, 30 + this.t * 50, '#ff8a3a', .5 + this.t * .7, .2); }
    if (this.t > .69 && this.t < 1.18) { if (this.inh !== 2) { this.inh = 2; snd('ashOut', this.x); shake(1.2); } for (let i = 0; i < 3; i++) { const a = rnd(-.3, .34), v = rnd(120, 230); part(x + rnd(-2, 2), y + rnd(-2, 2), this.face * Math.cos(a) * v, Math.sin(a) * v + 8, rnd(.25, .46), pick(i ? C.ash : C.ember), { g: 26, drag: 2.2, glow: !i, floor: false, s: Math.random() < .5 ? 2 : 1 }); } for (let i = 0; i < 2; i++) FX.puff?.(x + this.face * rnd(10, 46), y + rnd(-4, 14)); } else if (this.t > 1.2) this.inh = 0;
  }
  hurt(o) {
    if (this.dead) return 'none'; if (this.state === 'sleep') { const fresh = !this.aware; this.snuff(o.dir); if (fresh) shout(this, 'Затоптан', C.spark[1]); return 'kill'; } if (this.state === 'sag') return 'immune';
    if (this.state !== 'fend' && this.lives > 0 && this.hp - o.dmg <= 0 && !(o.crit || o.heavy || o.fell || (o.w || 1) >= 1.9) && this.alt <= 0) { this.crumble(o); return 'hit'; } return super.hurt(o);
  }
  stance() { return ASH_IDLE; }
  stride(p) { p.hy += Math.max(0, -Math.cos(this.ph)) * 1.2; }
  draw() { if (this.crum >= 1) { if (!this.blank) { this.blank = true; this.buf.clear().canvas(this.cv); this.eyes = []; this.cut = 0; } return; } this.blank = false; const s = this.state; if (s === 'sag') this.paint(sample('ashSag', this.t), s); else if (s === 'rise') this.paint(sample('ashRise', this.t), s); else super.draw(); if (this.crum > .4) this.eyes = []; }
  /* осыпается сверху вниз: рваный край, по нему бежит жар */
  tone(b) {
    if (this.crum > 0) { const k = this.crum, foot = b === this.buf ? this.oy : this.lowY, H = 52; b.map((c, x, y) => { const h = (foot - y) / H, cut = 1 - k * 1.16 + (vnoise(x / 3.2, y / 5, 3310) - .5) * .3; return h > cut ? 0 : h > cut - .035 ? GLOW[3] : h > cut - .08 ? GLOW[1] : h > cut - .16 ? mix(c, C.ash[1] || C.ash[0], .5) : c; }); }
    super.tone(b);
  }
  /* куча рисуется под телом и растёт из земли, а уголёк светит изнутри */
  behind(X, Y) {
    if (this.heap <= 0 || this.dead) return; const x = X(this.x), y = Y(this.y), h = Math.round((1 - this.heap) * 15); g.drawImage(heapArt(this.kind), x - (HEAPW >> 1), y - 16 + h); const hot = this.spent ? 1 : .34, u = this.spent && this.state === 'sleep' ? clamp(1 - (this.emb ?? 3.6) / 3.6, 0, 1) : .3, p = .5 + .5 * Math.sin(G.t * (3 + u * 13) + this.x), r = 1.6 + p * (this.spent ? 1.6 : .6);
    if (this.state === 'sleep' || this.state === 'sag' && this.t > .5) { g.globalAlpha = hot * (.6 + .4 * p); g.fillStyle = '#d2491a'; g.fillRect(x - Math.round(r) - 1, y - 8 + h, Math.round(r) * 2 + 2, 3); g.fillStyle = '#ffb04a'; g.fillRect(x - Math.round(r), y - 8 + h, Math.round(r) * 2, 2); if (this.spent) { g.fillStyle = '#fff3c4'; g.fillRect(x - 1, y - 8 + h, 2, 1); } g.globalAlpha = 1; addLight(this.x, this.y - 8, this.spent ? 34 + u * 26 : 18, '#ff8a3a', this.spent ? .7 + p * .3 : .3 + p * .2, .24); }
  }
}
Object.assign(LOUD, { ashMoan: 1.6, ashRise: 1.5, ashIn: 1.4, ashOut: 1.5 }); Object.assign(VARY, { ashMoan: .12, ashRise: .08 });
Object.assign(SFX, {
  ashMoan: (v, p, a) => { a.n({ f: 420, f2: 190, d: .6, a: .08, v: .34 * v, q: 5, pan: p }); a.o({ w: 'sawtooth', f: 96, f2: 58, d: .62, a: .06, v: .1 * v, lp: 420, trem: 17, pan: p }); a.n({ f: 2600, f2: 1400, d: .4, a: .05, v: .06 * v, q: 1, pan: p }); },
  ashRise: (v, p, a) => { a.n({ f: 300, f2: 1500, d: .8, a: .3, v: .3 * v, q: 1.1, pan: p }); a.n({ f: 3200, f2: 5200, d: .7, a: .2, v: .09 * v, q: .8, pan: p }); a.o({ w: 'sine', f: 60, f2: 104, d: .7, a: .2, v: .2 * v, pan: p }); },
  ashIn: (v, p, a) => { a.n({ f: 700, f2: 2400, d: .46, a: .3, v: .26 * v, q: 2.4, pan: p }); a.o({ w: 'sine', f: 90, f2: 190, d: .44, a: .3, v: .12 * v, pan: p }); },
  ashOut: (v, p, a) => { a.n({ f: 1500, f2: 340, d: .56, a: .02, v: .5 * v, q: .9, pan: p }); a.n({ f: 5200, f2: 2600, d: .4, a: .02, v: .12 * v, q: .7, pan: p }); a.o({ w: 'sawtooth', f: 70, f2: 48, d: .5, v: .1 * v, lp: 300, trem: 31, pan: p }); },
});
