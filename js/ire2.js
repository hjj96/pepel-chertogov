'use strict';
/* Новые удары Торгрима и Брокка.
   Торгрим: дважды бьёт клинком о щит и идёт тараном через весь зал. Во второй половине поднимает горящий меч и зовёт дружину: гребцы его ладьи встают из-под плит и по одному бьют копьями.
   Брокк: звонит по наковальне так, что волна идёт в обе стороны. А раскалённый молот он бросает, и молот возвращается в руку: такой же он сделал одному рыжему. */

/* ---------- у приёма владыки может быть своё дело (act), своя правка позы (deck) и своё место для блика (spot) ---------- */
{ const paint1 = Champion.prototype.paint; Champion.prototype.paint = function (p, key) { const a = this.state === 'atk' && this.atk; if (a && a.deck) a.deck(p, this.t, this); return paint1.call(this, p, key); }; }
{ const strike1 = Champion.prototype.strike; Champion.prototype.strike = function (dt, d) { const a = this.atk; if (a.act) { a.act(this, this.t, dt, d); if (this.state !== 'atk' || this.atk !== a) return; } return strike1.call(this, dt, d); }; }
{ const spark1 = Champion.prototype.spark; Champion.prototype.spark = function (a) { const q = a && a.spot && a.spot(this); return q || spark1.call(this, a); }; }

/* ---------- волна по полу ---------- */
/* бьёт — значит, видна: плиты (а в лесу и в поле — комья земли) по очереди вздымаются и оседают. От наковальни вдобавок бегут дуги звона */
const RIDGE = { stone: ramp('#1a1c19 #3b3e36 #5c5f53 #868775 #b0ad96'), soil: ramp('#17120d #35291c #52412b #776343 #9c875e') }, RIDGEH = [6, 12, 9, 5, 2], RIDGEB = new Map();
function ridgeArt(kind, i, seed, left) {
  const key = kind + i + seed + left; let c = RIDGEB.get(key); if (c) return c; const h = RIDGEH[i], r = RIDGE[kind], b = new Buf(18, 20), F = left ? -1 : 1, x = 9, y = 18, t = (seed - 1) * 1.4 + F * 2.4, w = kind === 'soil' ? 4.4 : 5.4;
  b.poly([x - w, y, x - w + t, y - h * .82, x - 1 + t, y - h - 1, x + w - 1 + t, y - h * .7, x + w, y], (px, py) => r[clamp(2 + (py < y - h * .55 ? 1 : 0) - ((px - x) * F < -2 ? 1 : 0) + (hash2(px, py, seed) > .8 ? 1 : 0), 1, 3)]); if (h > 3) b.path([x - w + t, y - h * .82, x - 1 + t, y - h - 1, x + w - 1 + t, y - h * .7], r[4]); b.outline(r[0]); c = b.canvas(); RIDGEB.set(key, c); return c;
}
const TOLLC = ramp('#d98a35 #ffd27a #fff6d6'); let TOLLB = null;
const tollArt = () => TOLLB || (TOLLB = [0, 1].map(left => [[19, 8, 2], [15, 7, 1], [10, 5, 1]].map(([H, R, n], i) => { const b = new Buf(12, 22), F = left ? -1 : 1; for (let j = 0; j <= H; j++) { const x = Math.sqrt(1 - (j / H) ** 2) * R; for (let q = 0; q < n; q++) b.rect(Math.round(6 + F * (x - 4 - q)), 20 - j, 1, 1, TOLLC[i ? 1 : 2 - q]); } return b.canvas(); })));
function drawRidges(X, Y) {
  const kind = DEEP || !LAND.id || LAND.id === 'road' ? 'stone' : 'soil';
  for (const v of G.waves) {
    const k = Math.min(1, v.t * 16) * clamp(((v.hot ? 1.25 : .85) - v.t) / .14, 0, 1); if (k <= 0) continue; const c0 = Math.floor(v.x / 11);
    if (!v.hot) for (let i = RIDGEH.length - 1; i >= 0; i--) { const c = c0 - v.dir * (i - 1), x = c * 11 + 5; if ((x - v.x) * v.dir > 13) continue; g.drawImage(ridgeArt(kind, i, ((c % 3) + 3) % 3, v.dir < 0 ? 1 : 0), X(x) - 9, Y(v.bed ?? ground(x)) - 18 + Math.round((1 - k) * 8)); }
    if (v.toll) { const A = tollArt()[v.dir < 0 ? 1 : 0]; for (let i = 2; i >= 0; i--) { g.globalAlpha = k * [1, .7, .45][i]; g.drawImage(A[i], X(v.x - v.dir * (i * 8 - 3)) - 6, Y(ground(v.x)) - 21); } g.globalAlpha = 1; addLight(v.x, ground(v.x) - 9, 46, '#ffc870', k * .9, .34); }
  }
}

/* ---------- Торгрим: щит вперёд ---------- */
{
  const hit = o => ({ ln: 4, hx: .4, hy: 2.4, tw: .5, hdx: 1, ax: 9.4, ay: 3, ab: 5, wa: -68, bx: 12.4, by: 4, sf: .92, nod: 8, jaw: .5, f1x: 6, f2x: -6, ...o }), up = o => ({ ln: -1.4, hx: -.8, hy: 1.6, tw: -.3, ax: 3, ay: -3, ab: 6, wa: -130, bx: 13, by: 4, sf: .92, nod: -6, jaw: .3, f1x: 6, f2x: -6, ...o });
  /* бежит за щитом: видны только шлем, глаза и сапоги */
  const run = { ln: 16, hx: 2.4, hy: 3.2, tw: -.8, hdx: 1.8, hdy: 1.4, ax: -13, ay: 7.4, ab: 5, wa: -205, bx: 14.6, by: 4.6, bb: 4, sf: 1, nod: -9, jaw: .8, f1x: 7, f2x: -8 };
  Object.assign(ANIM, {
    jRam: [[0, J_IDLE], K(.14, up()), K(.23, hit(), stab), K(.38, up({ nod: -10, jaw: .5 })), K(.47, hit({ hy: 2.8, nod: 10, jaw: .8 }), stab), K(.74, { ln: 12, hx: -1.6, hy: 6, tw: -.4, hdx: 1.4, hdy: 2, ax: -11, ay: 8, ab: 5, wa: -198, bx: 12.4, by: 5, bb: 5, sf: 1, nod: -8, jaw: .5, f1x: 7.6, f2x: -9, f2p: -.4 }), K(.86, { ...run, hx: 1 }), K(.96, run), K(1.5, run),
      K(1.6, { ln: 9, hx: 7.4, hy: 3, tw: -1, hdx: 1.2, bx: 18.8, by: -3, bb: 1, sf: 1, ax: -12, ay: 3, ab: 5, wa: -172, nod: -2, jaw: 1, f1x: 15.4, f2x: -8.6, f2p: -.7 }, stab), K(1.76, { ln: 10, hx: 6.4, hy: 4, tw: -.6, hdx: 1.4, bx: 16.4, by: 1, bb: 2, sf: .95, ax: -8, ay: 5, ab: 5, wa: -156, nod: 6, jaw: .5, f1x: 15, f2x: -7.8, f2p: -.5 }), [2.16, J_IDLE]],
    /* отскок под щитом: присел, оттолкнулся обеими ногами, приземлился уже к бегу */
    jAway: [[0, J_IDLE], K(.13, { ln: 9, hx: 1.6, hy: 6, hdx: 1.4, hdy: 1.6, ax: -7, ay: 7.4, ab: 6, wa: -140, bx: 13, by: 4, bb: 4, sf: 1, nod: 4, f1x: 7, f2x: -6 }), K(.24, { ln: 3, hx: -2, hy: -1.4, tw: -.3, ax: -9, ay: 3, ab: 6, wa: -160, bx: 14.6, by: 1.4, bb: 3, sf: 1, nod: -4, jaw: .4, f1x: 9, f1y: -7, f1p: .5, f2x: -3, f2y: -5, f2p: .5 }, easeOut), K(.4, { ln: 5, hx: -2.4, hy: 1, tw: -.3, ax: -10, ay: 5, ab: 6, wa: -170, bx: 14, by: 2.4, bb: 3, sf: 1, nod: -4, jaw: .4, f1x: 10, f1y: -5, f1p: .4, f2x: -7, f2y: -1 }), K(.5, { ln: 12, hx: -1.6, hy: 7, hdx: 1.4, hdy: 2, ax: -10, ay: 8, ab: 5, wa: -188, bx: 12.6, by: 5, bb: 5, sf: 1, nod: -6, jaw: .4, f1x: 8.6, f2x: -9.4, f2p: -.4 }, stab), [.95, J_IDLE]],
    /* клинок к своду — крик — остриём на героя: взять его */
    jCall: [[0, J_FIRE], K(.24, { ln: 6, hx: -.4, hy: 3.6, tw: -.2, hdx: 1, hdy: 1.4, ax: 1, ay: 6, ab: 6, wa: -96, two: 1, nod: 12, jaw: .2, f1x: 6.6, f2x: -6.4 }), K(.56, { ln: -4, hx: -1.6, hy: .6, tw: .1, hdx: -1, hdy: -.6, ax: 5, ay: -14.6, ab: -3, wa: -91, two: 1, nod: -20, jaw: .8, f1x: 7, f2x: -7 }, whipL), K(.72, { ln: -6, hx: -2, hy: .4, tw: .1, hdx: -1.4, hdy: -1, ax: 5, ay: -16, ab: -3, wa: -90, two: 1, nod: -28, jaw: 1, f1x: 7, f2x: -7 }, easeOut), K(1.24, { ln: -5.4, hx: -1.8, hy: .6, tw: .1, hdx: -1.3, hdy: -.8, ax: 5, ay: -15.6, ab: -3, wa: -90, two: 1, nod: -24, jaw: .9, f1x: 7, f2x: -7 }),
      K(1.46, { ln: 9, hx: 4, hy: 3.6, tw: 1, hdx: 1.6, hdy: .6, ax: 17.4, ay: -1, ab: 1, wa: -3, two: 0, bx: -9, by: 7, bb: 4, nod: 2, jaw: 1, f1x: 13, f2x: -8.4, f2p: -.5 }, whip), K(1.94, { ln: 8, hx: 3.6, hy: 3.4, tw: .9, hdx: 1.4, hdy: .6, ax: 16.6, ay: -.4, ab: 1, wa: -1, two: 0, bx: -8, by: 7.6, bb: 4, nod: 1, jaw: .5, f1x: 13, f2x: -8, f2p: -.4 }), [2.36, J_FIRE]],
  });
  const clang = k => f => { const h = f.hand2, x = h ? f.wx(h[0]) + f.face * 6 : f.x + f.face * 34, y = h ? f.wy(h[1]) : f.y - 44; snd('blockBig', x, .7 + k * .25); snd('clang', x, .5); shake(1.4 + k); FX.sparks(x, y, f.face, 9 + k * 5); if (k > .5) { snd('jarl', f.x, .9); FX.ring(x, y, 44, '#cfe6ff', .26); } };
  JA.ram = {
    anim: 'jRam', from0: 420, glint: .64, from: .97, to: 1.56, lo: 0, hi: 56, dmg: 21, stam: 62, push: 300, fell: true, cut: 0, mute: true, lock: .82, through: true, dash: [[.86, 1.52, 350]], cues: [[.21, clang(0)], [.45, clang(1)], [.86, f => { snd('growl', f.x, .9); FX.dust(f.x - f.face * 20, 12, 14, 90); shake(2); }]], next: 1.8, rest: [.3, .7],
    spot: f => f.hand2 && [f.wx(f.hand2[0]) + f.face * 8, f.wy(f.hand2[1]) - 16],
    act(f, t, dt) {
      f.ramT = G.t + 9; if (t < .9 || t > 1.5) return; const F = f.face, n = Math.floor(t / .115); if (n !== f.ramN) { f.ramN = n; snd('stompB', f.x, .8); shake(1.9); FX.dust(f.x - F * 16, 5, 10, 70); }
      /* меч волочится следом и чертит по плитам */
      const x = f.tip ? f.wx(f.tip[0]) : f.x - F * 96; for (let i = 0; i < 2; i++) if (Math.random() < dt * 50) part(x - F * rnd(0, 6), ground(x) - 2, -F * rnd(20, 130), -rnd(20, 100), rnd(.2, .5), pick(C.spark), { glow: true, g: 260 });
      const dx = (P.x - f.x) * F, wall = F > 0 ? f.x > ARENA.x1 - f.pad - 3 : f.x < ARENA.x0 + f.pad + 3; if (wall) { snd('blockBig', f.x, 1); shake(5); kick(F * 6, 2); FX.stone(f.x + F * 40, f.y - 30, 12, 130); FX.dust(f.x + F * 40, 12, 14, 90); }
      if (dx < -26 || wall || f.done && t > 1.02) { f.t = 1.505; f.vx *= .3; if (dx < -26) f.plan = []; }
    },
    deck(p, t, f) { if (t > .88 && t < 1.52) { gait(p, f.ph, Math.max(60, Math.abs(f.vx) * .5), 2.6, { sa: 0, sb: .2, sway: 1.6, lift: 4.4 }); const w = G.ft * 60; p.by += Math.sin(w * 1.5) * .35; } },
  };
  JA.away = { anim: 'jAway', glint: 9, from: 9, to: 9, lo: 0, hi: 0, dmg: 0, mute: true, noturn: true, lock: .12, dash: [[.14, .44, -330]], next: .5, rest: [.2, .4], cues: [[.14, f => { snd('step', f.x, 1.2); FX.dust(f.x, 14, 12, 60); snd('swing2', f.x, .6); }], [.46, f => { snd('stompB', f.x, .9); shake(2.2); FX.dust(f.x, 14, 16, 70); }]] };
  /* за бегущим щитом его не достать спереди */
  const guard0 = Torgrim.prototype.guarding; Torgrim.prototype.guarding = function () { return guard0.call(this) || this.phase === 1 && !this.thrown && this.state === 'atk' && this.atk === JA.ram && this.t < 1.52; };
}

/* ---------- гребцы ладьи ---------- */
/* скелет и копьё те же, что у живых копейщиков, но сложены из могильного огня: ноги тают в пламени, глаза белые */
const OARC = [...GRAVE], OARJ = { ...LV.jab, dmg: 11, stam: 26, glint: .2, link: undefined }, OARL = { ...LV.low, dmg: 10, stam: 24, link: undefined };
class Oarsman extends Levy {
  constructor(f, x, face, low) {
    super(x); Object.assign(this, { id: 'oar', type: 'oarsman', mate: f, noname: true, bar: 0, souls: 0, hpMax: 1, hp: 1, staMax: 0, aware: true, state: 'up', t: 0, face, home: x, fade: 0, sink: 44, a0: low ? OARL : OARJ, guile: { hold: 0, feint: 0, greed: 0, nerve: 0 }, seed: Math.random() * 40 | 0, y: f.on === undefined ? ground(x) : f.y - (f.lift || 0) }); this.y0 = this.y;
  }
  guarding() { return false; } stunned() { return false; } awake() { return true; }
  update(dt) {
    this.t += dt; const s = this.state, f = this.mate; this.eye = 1; if ((!f || f.dead || ['kneel', 'reel'].includes(f.state)) && s !== 'out') { this.set('out'); return; }
    if (s === 'up') { const u = clamp(this.t / .44, 0, 1); this.sink = 44 * (1 - easeOut(u)); this.fade = .92 * Math.min(1, u * 1.6); this.vx = 0; if (Math.random() < dt * 40) part(this.x + rnd(-9, 9), this.y - rnd(0, 20 * u), rnd(-10, 10), rnd(-70, -20), rnd(.3, .7), pick(GRAVE.slice(1)), { g: -26, glow: true, floor: false }); if (this.t > .5) { this.sink = 0; this.face = this.toP(); this.start(this.a0); } }
    else if (s === 'atk') { if (this.t < .24) this.face = this.toP(); this.attackTick(this.atk); if (this.state !== 'atk') return; if (this.t > (this.atk.to || .6) + .26) this.set('out'); }
    else if (s === 'out') { this.vx = 0; this.fade = .92 * (1 - clamp(this.t / .42, 0, 1)); this.sink = 16 * smooth(this.t / .42); if (Math.random() < dt * 50) part(this.x + rnd(-8, 8), this.y - rnd(4, 40), rnd(-8, 8), rnd(-60, -20), rnd(.3, .8), pick(GRAVE.slice(1)), { g: -26, glow: true, floor: false }); if (this.t > .42) this.gone = true; }
    this.x = clamp(this.x + this.vx * dt, ARENA.x0 + 8, ARENA.x1 - 8); this.y = this.y0;
  }
  hurt(o) { if (this.gone || this.state === 'out') return 'immune'; this.burst(o.dir); return 'hit'; }
  parried() { this.burst(-this.face); const f = this.mate; if (f && !f.dead && !f.immune()) { f.poise -= 26; f.checkPoise(); } }
  burst(dir = 1) { if (this.gone) return; this.gone = true; snd('wispPop', this.x, .9); snd('flame', this.x, .6); FX.ring(this.x, this.y - 24, 34, '#a8ecec', .22); lamp(this.x, this.y - 24, 70, '#7ad0ff', .16); for (let i = 0; i < 34; i++) part(this.x + rnd(-9, 9), this.y - rnd(2, 48), rnd(-40, 40) + dir * rnd(10, 110), rnd(-90, 20), rnd(.3, .8), pick(GRAVE.slice(1)), { g: 60, drag: 1.6, glow: true, floor: false, s: Math.random() < .3 ? 2 : 1 }); }
  glim() { return null; }
  /* огонь, на котором он держится */
  behind(X, Y) { const k = this.fade; if (k < .05) return; g.globalAlpha = Math.min(1, k); for (const [dx, s] of [[-7, 0], [6, 1.7], [0, 3.1]]) fireWee.put(X(this.x + dx), Y(this.y) + 2, s + this.seed, Math.min(1, k * 1.1)); g.globalAlpha = 1; addLight(this.x, this.y - 22, 54, '#5fc0e8', k * .7, .26); }
  draw() { const s = this.state; let p; if (s === 'atk') { p = sample(this.atk.anim, this.t); this.smearOf(this.atk, p); if (p.smear) p.smear.c = 'jarlFire'; } else { p = pose(L_IDLE); if (s === 'up') { p.hy += 3 * (1 - clamp(this.t / .5, 0, 1)); p.nod += 14 * (1 - clamp(this.t / .5, 0, 1)); } p.sy += Math.sin(G.t * 4 + this.seed) * .5; } this.paint(p, s === 'atk' ? 'atk' + this.atk.anim : 'idle'); }
  /* тень, подсвеченная снизу: тело тёмное, горит только контур, копьё и глаза; ниже пояса тает языками */
  tone(b) {
    const y0 = b === this.low ? this.lowY : this.oy, W = b.w, d = b.d, T = G.ft, s = this.seed, E = this.eyes;
    for (let y = 0, i = 0; y < b.h; y++) { const m = clamp((24 - y0 + y) / 24, 0, 1); for (let x = 0; x < W; x++, i++) if (d[i] && m > 0 && vnoise(x / 3.4 + s, (y + T * 30) / 5.2, 7) < m * .74) d[i] = 0; }
    for (let y = 1, i = W; y < b.h - 1; y++) { const m = clamp((26 - y0 + y) / 26, 0, 1); for (let x = 0; x < W; x++, i++) { const c = d[i]; if (!c) continue; const L = ((c & 255) * .3 + (c >> 8 & 255) * .55 + (c >> 16 & 255) * .15) / 255, e = !d[i - 1] || !d[i + 1] || !d[i - W]; const n = e ? L > .5 ? 4 : 3 : Math.min(2, L * 1.9 + m * 1.3 | 0); d[i] = OARC[n] & 0xffffff | (e ? 255 : n ? 236 : 214) << 24; } }
    if (b === this.buf && E) for (let k = 0; k < E.length; k += 2) { const x = rn(E[k]), y = rn(E[k + 1]); b.rect(x, y, 2, 2, OARC[4]); }
  }
}
/* встают по одному: то перед героем, то за спиной */
function callOar(f, i) {
  let side = (i & 1 ? 1 : -1) * (f.hostS || 1), x = P.x + P.vx * .26 + side * rnd(56, 64); if (x < ARENA.x0 + 12 || x > ARENA.x1 - 12) { side = -side; x = P.x + side * 58; } x = clamp(x, ARENA.x0 + 12, ARENA.x1 - 12);
  G.foes.push(new Oarsman(f, x, -side, i > 1 && Math.random() < .3)); snd('flame', x, .7); snd('stone', x, .7); FX.stone(x, ground(x), 6, 90); lamp(x, ground(x) - 16, 80, '#7ad0ff', .24);
}
JA.call = {
  anim: 'jCall', glint: 9, from: 9, to: 9, lo: 0, hi: 0, dmg: 0, unblock: true, mute: true, lock: 1.4, rest: [.5, .9],
  cues: [[.5, f => { snd('swing2', f.x, .9); }], [.62, f => { const n = f.hp < f.hpMax * .24; f.hostT = G.t + rnd(17, 23); f.say(n ? 'Все на вёсла!' : 'Дружина, ко мне!', hex('#cfe6ff')); snd('jarl', undefined, 1.4); shake(6); FX.ring(f.x, f.y - 96, 130, '#a8ecec', .5, .8); lamp(f.x, f.y - 100, 210, '#7ad0ff', .5); for (let i = 0; i < 26; i++) part(f.x + f.face * 10 + rnd(-6, 6), f.y - rnd(80, 130), rnd(-60, 60), rnd(-110, -10), rnd(.5, 1.2), pick(GRAVE.slice(1)), { g: -20, drag: 1.4, glow: true, floor: false }); f.host = { n: n ? 7 : 5, i: 0, t: -.32, gap: n ? .44 : .54 }; f.hostS = Math.random() < .5 ? 1 : -1; }], [1.4, f => snd('thrust', f.x, 1)]],
};
Object.assign(Torgrim.prototype, {
  say(s, c = hex('#cfe6ff')) { FX.text(this.x + this.face * 6, this.y - this.tall - 16, s, c); longer(.5); },
  mood(dt) { this.phaseT2 = this.phase === 2 && this.state !== 'cast' ? (this.phaseT2 || 0) + dt : 0; const q = this.host; if (!q) return; if (this.dead || ['kneel', 'reel', 'cast'].includes(this.state)) { this.host = null; return; } q.t += dt; if (q.t >= q.i * q.gap) { callOar(this, q.i++); if (q.i >= q.n) this.host = null; } },
});
{
  const choose0 = Torgrim.prototype.choose; Torgrim.prototype.choose = function (d) {
    if (this.phase === 1 && !(this.ramT > G.t)) {
      if (d > 118 && Math.random() < (d > 170 ? .55 : .34)) return [JA.ram, JA.chop];
      /* вплотную таранить не с чего: сперва отскочить */
      const back = this.x - ARENA.x0 - this.pad, fore = ARENA.x1 - this.pad - this.x, room = this.face > 0 ? back : fore; if (d < 90 && room > 96 && this.t0fight > 6 && Math.random() < .3) return [JA.away, JA.ram, JA.chop];
    }
    if (this.phase === 2 && !(this.hostT > G.t) && !this.host && this.phaseT2 > 3 && Math.random() < .5) return [JA.call]; return choose0.call(this, d); };
  /* замах сверху, а бьёт по ногам; или замах вблизи, а выпад вдогонку */
  SHAMS.set(JA.chop, [.46, .26, (f, d) => d < 96 ? JA.low : JA.lunge]); SHAMS.set(JA.chop2, [.37, .26, (f, d) => d < 96 ? JA.low2 : JA.lunge2]);
  THIRST.jarl = (f, d) => { if (f.phase === 1) { if (d > 190 && !(f.ramT > G.t)) f.begin(JA.ram, JA.chop); else if (d > 74) f.begin(JA.lunge); else f.begin(JA.bash, JA.chop); } else if (d > 74) f.begin(JA.lunge2); else f.begin(JA.cross); return true; };
  BACKS.jarl = f => { f.face = f.toP(); f.begin(f.phase === 1 ? JA.back : JA.low2, ...(f.phase === 1 ? [JA.bash] : [])); };
}

/* ---------- Брокк: наковальня ---------- */
const ANVILX = 3336;
{
  const P0 = BK_IDLE, up = { ln: -3.4, hx: -2, hy: 2.2, tw: -.7, ax: -4, ay: -11.4, ab: -4, wa: -140, bx: 12.6, by: 8, bb: 4, nod: -8, jaw: .6, f1x: 6.8, f2x: -6.8 }, dn = { ln: 8.4, hx: 2.4, hy: 4, tw: .4, hdx: 1.4, hdy: 1.6, ax: 10.4, ay: 2.6, ab: 3, wa: 1, bx: 11, by: 10, bb: 4, nod: 14, jaw: .9, f1x: 7.4, f2x: -7 };
  const mk = (A, two) => { const a = A.map(([t, p, e]) => [t, pose({ ...BK_FACE, ...p, ...(two && t > 0 ? { two: 1 } : {}) }), ...(e ? [e] : [])]); a.ch = [...CH, ...Object.keys(BK_FACE)]; return a; };
  const ring = I => [[0, I], [.56, { ...up, ln: 1, ay: -4, wa: -124, nod: 2, jaw: .3 }, easeOut], [.9, { ...up, ln: -5, ay: -13, wa: -152, nod: -14, jaw: 1 }, linear], [1, dn, whip], [1.12, { ...dn, ln: 6, hy: 3.4, ay: .4, wa: -14, nod: 8 }, easeOut], [1.46, { ...up, ln: -5, ay: -13, wa: -154, nod: -14, jaw: 1 }, linear], [1.56, { ...dn, ln: 9.4, hy: 4.6 }, whip], [1.7, { ...dn, ln: 7, hy: 3.8, ay: .6, wa: -12 }, easeOut], [2.2, I]];
  ANIM.bkRing = mk(ring(BK_IDLE)); ANIM.bkRing2 = mk(ring(BK_TWO), true);
  /* звон: искры столбом, волна по полу в обе стороны; кто стоит вплотную, того глушит */
  const toll = n => f => {
    const x = ANVILX, y = -M3 - 50, hot = f.phase === 2; snd('bong', x, 1 + n * .15); shake(6); kick(0, 6); freeze(.04); lamp(x, y - 4, 190, '#ffd08a', .24); FX.sparks(x + 4, y, 1, 30); FX.sparks(x - 4, y, -1, 30); FX.ring(x, y, 120, '#ffe2a8', .42, .9); FX.ring(x, y + 20, 70, '#ffb060', .3, .7); for (const q of GRF) FX.embers(q.x, -M3 - 6, 5, 60);
    for (const s of [-1, 1]) G.waves.push({ x: x + s * 26, dir: s, t: 0, hot, toll: true }); if (Math.abs(P.x - x) < 40 && P.y > -M3 - 70) strikePlayer({ dmg: 14, stam: 40, x, push: 240, unblock: true, cut: -40, src: f }); HEARTH.k = Math.min(1, HEARTH.k + .2);
  };
  const near = f => { const s = Math.sign(f.x - ANVILX) || 1; return ANVILX + s * 122; };
  BRA.ring = {
    anim: 'bkRing', glint: .62, from: 9, to: 9, lo: 0, hi: 0, dmg: 0, mute: true, lock: 0, unblock: true, rest: [.3, .6], end: 2.14, cues: [[.88, f => snd('swing2', f.x, 1)], [.995, toll(0)], [1.45, f => snd('swing2', f.x, 1.1)], [1.555, toll(1)]],
    act(f, t, dt) { f.ringT = G.t + 15; const to = near(f), dx = to - f.x; f.face = Math.sign(ANVILX - f.x) || f.face; f.vx = t < .58 ? clamp(dx * 7, -190, 190) : 0; if (t < .1 && !f.b2) { f.b2 = true; f.bark('Слышишь? Чистый звон!', 8); } if (t > .2) f.b2 = false; },
    deck(p, t, f) { if (t < .56 && Math.abs(f.vx) > 12) gait(p, f.ph, f.vx, 3.1, { sa: 0, sb: 0, sway: .8, lift: 3 }); },
    spot: f => [ANVILX, -M3 - 54],
  };
  BRA.ring2 = { ...BRA.ring, anim: 'bkRing2' };
}

/* ---------- Брокк: молот, который возвращается ---------- */
/* s: 0 — летит, 1 — завис на развороте, 2 — идёт обратно в руку, 3 — отбит и летит хозяину в живот */
const MJOLY = 15;
HURL.mjol = {
  r: 17, light: '#ff9a4a', lit: 1, halo: .5, hit: { dmg: 26, stam: 44, push: 170, cut: 22, hot: .7 },
  art: h => { const q = heatStep(h.src.heat); if (h.hq !== q) { h.hq = q; h.ck = undefined; h.rb = null; h.buf = bigMaul(0, q); } return spunArt(h, h.a); },
  land() { },
  tick(h, dt) {
    const f = h.src, F = h.F; h.t += dt; h.st += dt; h.a += h.va * dt; if (!f || f.dead) { h.gone = true; return; } const [tx, ty] = mjolHand(f);
    if (Math.random() < .9) part(h.x + rnd(-12, 12), h.y + rnd(-12, 12), -h.vx * .1 + rnd(-14, 14), rnd(-40, 10), rnd(.25, .6), pick(C.ember), { glow: true, g: -10, floor: false });
    const n = Math.floor(h.a / TAU); if (n !== h.n) { h.n = n; snd('swing', h.x, .8); }
    if (h.s === 0) { const u = Math.min(1, h.st / h.T), e = 1 - Math.pow(1 - u, 1.9), x = lerp(h.x0, h.x1, e); h.vx = (x - h.x) / dt || F; h.x = x; h.y = lerp(h.y0, h.y1, smooth(u)); if (u >= 1) { h.s = 1; h.st = 0; snd('parry', h.x, .4); FX.ring(h.x, h.y, 34, '#ffb060', .22); } }
    else if (h.s === 1) { h.y += Math.sin(h.st * 20) * .3 + 12 * dt; h.vx = -F * 10; h.va = lerp(h.va, -F * 20, 1 - Math.exp(-10 * dt)); if (h.st > .24) { h.s = 2; h.st = 0; h.v = 90; h.met = false; snd('swing2', h.x, 1.4); FX.glint(h.x, h.y); G.glints[G.glints.length - 1].big = true; } }
    else if (h.s === 2) { h.v = Math.min(540, h.v + 1150 * dt); const dx = tx - h.x, s = Math.sign(dx) || 1; h.vx = s * h.v; h.x += h.vx * dt; h.y = lerp(h.y, Math.abs(dx) > 74 ? ground(h.x) - MJOLY : ty, 1 - Math.exp(-(Math.abs(dx) > 74 ? 8 : 16) * dt)); if (Math.abs(dx) < h.v * dt + 10) { h.gone = true; mjolCatch(f, s); return; } }
    else { h.vx = (tx - h.x0) / h.T; h.x += h.vx * dt; h.y = lerp(h.y0, f.y - 40, h.st / h.T) - Math.sin(Math.min(1, h.st / h.T) * Math.PI) * 26; if (h.st >= h.T) { h.gone = true; mjolBonk(f, Math.sign(h.vx) || 1); return; } }
    if (h.s !== 3 && !h.met && h.t > .05 && Math.abs(h.x - P.x) < Math.max(25, bladeOut(h)) && h.y > P.y - 56 && h.y < P.y + 8) {
      const r = strikePlayer({ ...this.hit, x: h.x - Math.sign(h.vx) * 24, parry: true, it: h }); if (r === 'parry') { h.s = 3; h.st = 0; h.x0 = h.x; h.y0 = h.y; h.T = clamp(Math.abs(tx - h.x) / 430, .24, .6); h.va = Math.sign(tx - h.x) * 26; } else if (r !== 'dodge' && r !== 'none') h.met = true;
    }
    smite(h.x - 20, h.x + 20, h.y - 20, h.y + 22, Math.sign(h.vx) || 1, 2, h.seen, { from: h.x });
  },
};
const mjolHand = f => f.hand ? [f.wx(f.hand[0]), f.wy(f.hand[1])] : [f.x + f.face * 40, f.y - 60];
/* рука дотянулась: масса молота толкает его назад */
function mjolCatch(f, s) {
  f.noMaul = false; if (f.dead) return; const [x, y] = mjolHand(f); snd('clang', f.x, 1.2); snd('blockBig', f.x, 1); snd('stompB', f.x, .8); shake(4.4); kick(s * 4, 2); FX.sparks(x, y, s, 22, C.ember); lamp(x, y, 130, '#ffb060', .18);
  if (f.state === 'kneel' || f.state === 'reel') { f.hp = Math.max(1, f.hp - 24); f.lastDmg = 24; f.dmgT = G.t; f.say('Ох! Рано!'); return; } if (f.state !== 'atk' || f.atk !== BRA.hurl) return;
  FX.dust(f.x - f.face * 16, 10, 12, 60); f.vx = s * 90; f.bark(pick(['Сам возвращается!', 'Работа с гарантией!', 'Рыжему такой же ковал!']), 12); f.begin(BRA.grab, ...(Math.random() < .6 ? [f.dist() < 84 ? BRA.low2 : BRA.over2] : []));
}
/* отбитый молот находит хозяина */
function mjolBonk(f, s) {
  f.noMaul = false; if (f.dead) return; f.plan = []; f.hp = Math.max(1, f.hp - 70); f.lastDmg = 70; f.dmgT = G.t; f.jolt(s, .9); snd('bong', f.x, 1.2); snd('hitBig', f.x); shake(7); freeze(G.calm ? .05 : .09); FX.sparks(f.x, f.y - 44, -s, 34, C.ember); FX.ring(f.x, f.y - 44, 70, '#ffb060', .3); f.poise = f.poiseMax; f.stage = 9; f.set('kneel'); f.vx = 0; f.say('Кха! Своим же!', C.gold[2]); feels('glad', 1.2, 4); if (!G.taken.mjol) { G.taken.mjol = 1; hint('Молот вернулся в живот', 'он ловит рукой, если ты не помешаешь', 5); }
}
{
  const F0 = BK_TWO, reach = { ln: 4, hx: 2, hy: 3, tw: .8, hdx: 1.2, ax: 16.6, ay: -4.4, ab: 1, wa: -10, bx: -4, by: 10, bb: 4, nod: -4, jaw: .6, brow: -.4, op1: 1, op2: .4, f1x: 11, f2x: -7.4 }, mk = A => { const a = A.map(([t, p, e]) => [t, pose({ ...BK_FACE, ...p }), ...(e ? [e] : [])]); a.ch = [...CH, ...Object.keys(BK_FACE)]; return a; };
  const H = ANIM.bkHurl; ANIM.bkCast = [...H.filter(k => k[0] < 1.05)]; ANIM.bkCast.push(...mk([[1.36, { ...reach, ln: 7, ay: 1, nod: 4 }], [1.6, reach], [2.4, { ...reach, ln: 2.6, ax: 17, ay: -5, nod: -7, jaw: .8 }]])); ANIM.bkCast.ch = H.ch;
  ANIM.bkGrab = mk([[0, { ...reach, op1: 0 }], [.07, { ...reach, ln: -7, hx: -2.4, hy: 3.4, tw: .2, hdx: -1.6, ax: 8, ay: -9, ab: 3, wa: -58, bx: 3, by: 6, nod: -18, jaw: 1, brow: 1, op1: 0, f1x: 9, f1y: -3, f1p: .4, f2x: -9 }, easeOut], [.3, { ...F0, ln: -3, hx: -2, ax: -4, ay: -6, wa: -146, nod: -6, jaw: .8, brow: -.6 }], [.62, F0]]);
  BRA.hurl = {
    anim: 'bkCast', from0: 420, glint: .5, from: 9, to: 9, lo: 0, hi: 0, dmg: 0, mute: true, lock: .74, end: 4.4, rest: [.4, .8], cues: [[.3, f => snd('swing2', f.x, .7)], [.5, f => { if (!G.seen.mjol) { G.seen.mjol = 1; f.say('Такой же сделал Тору!', hex('#ffd9a0')); longer(.4); } }], [.8, f => {
      const [x, y] = mjolHand(f), F = f.face, x1 = clamp(P.x + F * 74, ARENA.x0 + 16, ARENA.x1 - 16), y1 = ground(x1) - 30; snd('swing2', f.x, 1.7); snd('brokkH', f.x, 1.3); shake(3); f.noMaul = true; f.hurlT = G.t + rnd(12, 16);
      G.hurls.push({ kind: 'mjol', s: 0, st: 0, F, x: x + F * 20, y, x0: x + F * 20, y0: y, x1, y1, T: clamp(Math.abs(x1 - x) / 390, .4, .78), vx: F * 300, vy: 0, g: 0, t: 0, a: F > 0 ? -.35 : Math.PI + .35, va: F * 19, src: f, seen: new Set() }); }]],
    act(f, t) { if (t > 1.1 && f.noMaul && !G.hurls.some(h => h.kind === 'mjol')) { f.noMaul = false; f.set('idle'); f.cool = .3; } else if (t > 1.1 && f.noMaul) { const h = G.hurls.find(h => h.kind === 'mjol'); if (h && h.s < 3 && Math.abs(h.x - f.x) > 30) f.face = Math.sign(h.x - f.x) || f.face; } },
  };
  BRA.grab = { anim: 'bkGrab', glint: 9, from: 9, to: 9, lo: 0, hi: 0, dmg: 0, mute: true, lock: 0, noturn: true, next: .34, rest: [.4, .8] };
  const fall0 = Brokk.prototype.fall; Brokk.prototype.fall = function (o) { this.noMaul = false; return fall0.call(this, o); };
  const choose0 = Brokk.prototype.choose; Brokk.prototype.choose = function (d) {
    const two = this.phase === 2, a = Math.abs(this.x - ANVILX); if (!(this.ringT > G.t) && a > 66 && a < 190 && Math.random() < .34) return [two ? BRA.ring2 : BRA.ring];
    if (two && !(this.hurlT > G.t)) { if (d > 104 && Math.random() < (d > 160 ? .62 : .42)) return [BRA.hurl]; if (d < 62 && Math.random() < .3) return [BRA.shoo, BRA.hurl]; }
    return choose0.call(this, d); };
  /* топнул — отлетел — получай молотом вслед */
  BRA.shoo = { ...BRA.stomp, push: 330, next: 1.02 };
  /* молот над головой, а в ход идёт сапог; или размах вместо удара сверху */
  SHAMS.set(BRA.over, [.66, .26, (f, d) => d < 58 ? BRA.stomp : d < 110 ? BRA.poke : null]); SHAMS.set(BRA.over2, [.52, .26, (f, d) => d < 60 ? BRA.stomp : BRA.low2]); SHAMS.set(BRA.swing, [.46, .14, (f, d) => d < 60 ? BRA.stomp : null]);
  THIRST.brokk = (f, d) => { const two = f.phase === 2; if (d < 54) f.begin(BRA.stomp); else if (d < 118) f.begin(two ? BRA.low2 : BRA.poke, ...(two ? [] : [BRA.swing])); else if (two && !(f.hurlT > G.t + 4)) f.begin(BRA.hurl); else f.begin(d > 150 ? two ? BRA.leap2 : BRA.leap : two ? BRA.over2 : BRA.swing); return true; };
  BACKS.brokk = f => { if (f.dist() < 56) f.begin(BRA.stomp); else { f.face = f.toP(); f.begin(f.phase === 2 ? BRA.low2 : BRA.back); } };
}
