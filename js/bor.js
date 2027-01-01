'use strict';
/* Жизнь Чёрного бора: вода и дым, глаза в чаще, капканы ловчего, дар Ели-матери, спящий тролль, стая и круг камней,
   который трескается под вепрем. Сам лес нарисован в forest.js. */

Object.assign(G, { traps: [] });

/* ---------- капканы ---------- */
/* Лежит раскрытым во мху. Наступил — щёлкнул и держит. Щёлкает и под зверем, и от клинка, и под перекатом */
const TRAPAT = [566, 668, 1012, 1668, 2076, 2272], JAWS = ramp('#15110e #3a2a20 #6b4a34 #7f8580 #c4cabb');
const layTraps = () => { G.traps = TRAPAT.map((x, i) => ({ x, i, s: 'set', t: 9, a: 0, v: 0, who: null })); };
function springTrap(q, who) { q.s = 'shut'; q.t = 0; q.who = who; q.v = 9; const g = ground(q.x); snd('clang', q.x, .9); snd('knock', q.x, .8); FX.sparks(q.x, g - 7, 1, 5); FX.sparks(q.x, g - 7, -1, 5); FX.dust(q.x, 4, 8, 30); for (let i = 0; i < 7; i++) part(q.x + rnd(-9, 9), g - 2, rnd(-50, 50), rnd(-120, -40), rnd(.5, 1.3), pick(WOODS.moss.slice(2)), { g: 220, drag: 1.4, leaf: true }); shake(who ? 2.6 : 1); }
/* клинок, прошедший у самой земли, захлопывает капкан впустую */
function tapTraps(x0, x1, y1) { let n = 0; for (const q of G.traps) if (q.s === 'set' && q.x > x0 - 6 && q.x < x1 + 6 && y1 > ground(q.x) - 7) { springTrap(q, null); n++; } return n; }
const TRAPPED = new Set(['chase', 'back', 'alert', 'rush', 'hurt', 'land', 'skid', 'down', 'crouch', 'spring', 'brace', 'idle']);
function updTraps(dt) {
  for (const q of G.traps) {
    q.t += dt; const g = ground(q.x); { const to = q.s === 'set' ? 0 : 1; q.v += ((to - q.a) * 2600 - q.v * 34) * dt; q.a += q.v * dt; if (q.a > 1) { q.a = 1; q.v *= -.25; } }
    if (q.s === 'set') {
      if (!P.air && P.state !== 'die' && Math.abs(P.x - q.x) < 6 && Math.abs(P.y - g) < 4) {
        if (P.inv > 0 || P.state === 'roll') { springTrap(q, null); FX.text(P.x, P.y - 58, 'Мимо!', C.spark[1]); }
        else { springTrap(q, P); strikePlayer({ dmg: 13, stam: 0, x: q.x - P.face * 9, push: 0, unblock: true, cut: -80 }); if (P.state !== 'die') { P.held = { q, t: 1.15 }; FX.text(P.x, P.y - 62, G.taken.trap ? 'Капкан!' : 'Капкан! Дёргай кувырком', C.ember[3]); G.taken.trap = 1; } }
      } else for (const f of G.foes) if (foeAlive(f) && !f.fly && !f.boss && !f.huge && !f.ledge && Math.abs(f.x - q.x) < 7 && (f.lift || 0) > -3 && !(f.alt > 2) && TRAPPED.has(f.state)) { springTrap(q, f); f.hurt({ dmg: 26, poise: 0, dir: -f.face, w: 1.2, cut: -80 }); if (!f.dead) { f.plan = []; f.lift = 0; f.set('stun'); f.stunDur = 2.7; f.vx = 0; f.poise = f.poiseMax; shout(f, 'В капкане!', C.gold[2]); if (!G.taken.snare) { G.taken.snare = 1; saveGame(); later(1.6, () => FX.text(P.x, P.y - 66, 'Ульф это оценит', C.gold[2])); } } break; }
    } else if (q.who && q.who !== P) { const f = q.who; if (f.dead || f.state !== 'stun' || f.alt > 0) q.who = null; else { f.x += (q.x - f.x) * Math.min(1, dt * 20); f.vx = 0; } }
  }
  /* нога зажата: шагу не ступить, но руки свободны */
  if (P.held) { const h = P.held; h.t -= dt; if (h.t <= 0 || P.state === 'die' || h.q.s === 'set' || Math.abs(P.x - h.q.x) > 40) { if (P.state !== 'die') { snd('knock', P.x, .7); FX.dust(P.x, 3, 6, 20); } h.q.who = null; P.held = null; } else { P.x += (h.q.x - P.x) * Math.min(1, dt * 30); P.vx = 0; if (P.air) { P.air = false; P.vy = 0; P.y = ground(P.x); if (P.state === 'jump') pSet('move'); } } }
}
/* рвётся из капкана: каждый рывок ослабляет дужки */
function tugFree() { const h = P.held; h.t -= .24; h.q.v = -14; P.jolt?.(P.face, .5); snd('clang', P.x, .35); FX.dust(h.q.x, 2, 5, 20); }
/* дужки с зубьями сходятся на оси, рядом цепь и колышек. a: 0 — раскрыт, 1 — сомкнут */
function trapArt(b, x, y, a, far) {
  const r = JAWS; if (far) { for (let i = 0; i < 6; i++) b.rect(x + 11 + i * 2, y - 1 - (i & 1), 2, 1, r[i & 1 ? 2 : 1]); b.rect(x + 22, y - 5, 2, 6, r[1]); b.rect(x + 21, y - 6, 4, 1, r[3]); b.rect(x - 4, y - 2, 9, 2, r[1]); b.rect(x - 2, y - 3, 5, 1, r[3]); }
  for (const s of far ? [-1] : [1]) for (const e of [-1, 1]) {
    const an = lerp(5, 83, a) * RAD, L = 12, hx = x + .5 + e * 1.6, hy = y - 2 + (far ? 0 : 1), nx = -e * Math.sin(an), ny = -Math.cos(an), at = u => [hx + e * Math.cos(an) * L * u - nx * Math.sin(u * Math.PI) * 1.8, hy - Math.sin(an) * L * u - ny * Math.sin(u * Math.PI) * 1.8], c = far ? r[1] : r[3];
    b.path([...at(0), ...at(.35), ...at(.7), ...at(1)], c, 2); if (!far) b.path([...at(.3), ...at(.7)], r[4]);
    for (let i = 1; i < 5; i++) { const [px, py] = at(i / 4.6 + (far ? .06 : 0)); b.line(px, py, px + nx * 3.2, py + ny * 3.2, far ? r[2] : r[4]); }
  }
}
const _trap = {}; function trapSprite(a, far) { const k = Math.round(clamp(a, 0, 1) * 10), n = k + (far ? 'f' : 'n'); return _trap[n] || (_trap[n] = (() => { const b = new Buf(56, 22); trapArt(b, 22, 18, k / 10, far); b.outline(EDGE); return b.canvas(); })()); }
function drawTraps(X, Y, w, front) { for (const q of G.traps) { const x = X(q.x), y = Y(ground(q.x)); if (x < -40 || x > w + 40) continue; g.drawImage(trapSprite(q.a, !front), x - 22, y - 17); if (front && q.s === 'set') { const u = (G.t * .5 + q.i * .37) % 1.6; if (u < .16) { const k = Math.round(Math.sin(u / .16 * Math.PI) * 3); g.fillStyle = '#f4f5e4'; g.fillRect(x + 8 - k, y - 6, k * 2 + 1, 1); g.fillRect(x + 8, y - 6 - k, 1, k * 2 + 1); } } } }

/* ---------- ель-мать ---------- */
const MOTHER = { x: 538, cost: 80 };
CHARMS.needle = { name: 'Игла Ели-матери', what: 'Отбитый удар возвращает здоровье.', mod: { mend: 9 } }; MOD.mend = MOD0.mend = 0;
function offerPrompt() { return !G.taken.mother && Math.abs(P.x - MOTHER.x) < 26 && level(ground(MOTHER.x)) ? { s: `Поднести ${MOTHER.cost} углей`, x: MOTHER.x, run: offerEmbers } : null; }
function offerEmbers() {
  if (G.embers < MOTHER.cost) { snd('no'); FX.text(P.x, P.y - 60, 'Углей мало', C.ember[2]); return; } const s = Math.sign(P.x - MOTHER.x) || -1, gy = ground(MOTHER.x);
  strollTo(MOTHER.x + s * 25, () => { P.face = -s; P.inv = 4; pSet('cast'); later(.45, () => { G.embers -= MOTHER.cost; snd('ember'); for (let i = 0; i < 26; i++) later(i * .022, () => part(P.x - s * 12, P.y - 24 + rnd(-3, 3), -s * rnd(24, 50), rnd(-46, 10), rnd(.5, .9), pick(C.ember), { g: 24, glow: true, floor: false, s: Math.random() < .4 ? 2 : 1 })); });
    later(1.15, () => { G.taken.mother = 1; snd('win'); snd('rustle', MOTHER.x, 1.2); shake(2); lamp(MOTHER.x, gy - 26, 170, '#c8f0a0', 1.4); FX.ring(MOTHER.x, gy - 26, 70, '#d8f0a8', .6, .7); for (let i = 0; i < 60; i++) part(MOTHER.x + rnd(-90, 90), gy - rnd(90, 210), rnd(-14, 14), rnd(4, 30), rnd(1.4, 3.4), pick(WOODS.needle.slice(3)), { g: 22, drag: 1.4, leaf: true }); gain('needle'); });
    later(1.7, () => { if (P.state === 'cast') pSet('move'); P.inv = .3; }); });
}

/* ---------- вода, дым, глаза ---------- */
const brookEdge = d => { const u = d / 80; return [BROOK.x0 + 6 - u * 26 + Math.sin(d / 13) * 3, BROOK.x1 - 6 + u * 44 + Math.sin(d / 17 + 2) * 4]; };
const FALLX = 1504, FALLTOP = 64, FALLROCK = 25;
/* полоса падающей воды: ww — ширина, v — скорость */
function waterStrip(x, y0, y1, ww, v, a, sx = 0) { const o = PX(G.t * v) % 128; g.globalAlpha = a; for (let y = y1 - 256 + o; y < y1; y += 128) { const a0 = Math.max(0, y0 - y), hh = Math.min(128, y1 - y) - a0; if (hh > 0) g.drawImage(fallArt, sx, a0, ww, hh, x, y + a0, ww, hh); } g.globalAlpha = 1; }
function foam(x, y, r, n, seed) { for (let i = 0; i < n; i++) { const u = (G.t * (.8 + i * .07) + i * .37 + seed) % 1, k = Math.round((1 - u) * 4) + 1; g.globalAlpha = (1 - u) * .55; g.fillStyle = '#dfeae2'; g.fillRect(x + Math.round(Math.sin(i * 7.3 + seed) * (r + u * 9)) - (k >> 1), y - Math.round(u * 10) - 1, k, k > 3 ? 3 : 2); } g.globalAlpha = 1; }
/* Клубы дыма: край рваный и редкий, свет сверху слева. Соседние клубы сливаются в один хвост.
   Вид 0 — печной дым, 1 — водяная пыль и пар, 2 — бурая гарь. */
const PUFF = [], PUFFTONE = [['#747d77', '#8c958c', '#a8afa2'], ['#8fa09a', '#abbab2', '#cdd6ca'], ['#7d6c5f', '#9a8675', '#b8a48d']];
const puffs = (kind = 0) => PUFF[kind] ||= [3, 4, 5, 7, 9, 11, 13, 15].map((r, i) => [0, 1, 2].map(v => {
  const R = r * 1.34, n = Math.ceil(R) * 2 + 3, c = (n - 1) / 2, b = new Buf(n, n), C = PUFFTONE[kind].map(q => hex(q)), z = Math.max(2.2, r * .62);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const f = 1 - Math.hypot((x - c) * (v === 1 ? .9 : 1), (y - c) * 1.1) / R - (fbm(x / z + v * 7.3, y / z + i * 4.1, 31 + v, 2) - .46) * .95; if (f <= .05) continue;
    const a = f < .16 ? .24 : f < .3 ? .48 : f < .46 ? .74 : 1, l = (-(x - c) * .5 - (y - c)) / R + (vnoise(x / z, y / z, 77 + v) - .5) * .5, q = C[l > .34 ? 2 : l < -.3 ? 0 : 1];
    b.set(x, y, rgb(q & 255, q >> 8 & 255, q >> 16 & 255, Math.round(a * 255)));
  }
  return b.canvas();
}));
/* один клуб в рост q (дробный): два соседних размера переходят друг в друга, поэтому дым пухнет плавно */
function puffAt(P0, x, y, q, a, v) { const j = clamp(q | 0, 0, P0.length - 2), f = clamp(q - j, 0, 1); for (const [c, k] of [[P0[j][v], 1 - f], [P0[j + 1][v], f]]) if (a * k > .004) { g.globalAlpha = Math.min(1, a * k); g.drawImage(c, x - (c.width >> 1), y - (c.height >> 1)); } }
/* дым ползёт из-под конька, разбухает и уходит по ветру */
function smokeAt(X, Y, x, y, n = 13, h = 120, k = .3, kind = 0) { const P0 = puffs(kind); for (let i = 0; i < n; i++) { const u = (G.t * .055 + i / n) % 1; puffAt(P0, X(x + Math.sin(u * 5 + i * 1.7) * (3 + u * 10) + u * u * 46), Y(y - u * h), u * 7, Math.min(1, u * 9) * (1 - u) * k * 1.2, i % 3); } g.globalAlpha = 1; }
/* пары глаз между дальними стволами: смотрят, моргают и гаснут, когда подходишь ближе */
const PEEKERS = [[372, 26, 1, 1], [508, 40, 2, 0], [634, 22, 1, 0], [700, 58, 2, 2], [838, 30, 1, 1], [1010, 24, 1, 0], [1196, 36, 2, 2], [1330, 22, 1, 1], [1398, 50, 1, 0], [1452, 28, 2, 1]], PEEKC = ['#f0dc8c', '#e8a860', '#d8ecb0'];
function drawPeekers(ex, eh, w, gy) { const p = LAND.lays[3][0]; for (const [i, [x, h, k, c]] of PEEKERS.entries()) { const sx = farX(x - ex * p), mid = Math.abs(sx - w * .5); if (sx < -12 || sx > w + 12) continue; const on = smooth((mid - 74) / 50), T = G.t + i * 2.7, bl = T % (3.1 + i * .31) < .14 || (T % 19) < 4 ? 0 : 1; if (!on || !bl) continue; const y = farY(gy + eh * p - h), dx = Math.round(Math.sin(T * .5) * 1.4); g.globalAlpha = on * .85; g.fillStyle = PEEKC[c]; g.fillRect(sx + dx, y, k, k > 1 ? 2 : 1); g.fillRect(sx + dx + k + 2 + (k > 1 ? 1 : 0), y, k, k > 1 ? 2 : 1); g.globalAlpha = 1; } }
/* светящиеся грибы: где растут, там и мягкий отсвет */
const GLIMMER = [[482, 5], [584, 34], [500, 70], [984, 30], [1768, 22], [1934, 26], [1806, 42], [1890, 5]];
function woodBack(X, Y, w, dt) {
  const T = G.t, fx = X(FALLX);
  if (fx > -90 && fx < w + 90) (fallOpen() ? openFall : splitFall)(X, Y, dt);
  { const x = X(1270); if (x > -120 && x < w + 120) { smokeAt(X, Y, 1271, ground(1270) - 92); addLight(1240, ground(1240) - 28, 54, '#ffb45a', .8 + Math.sin(T * 7) * .04, .2); } }
  for (const [x, h] of GLIMMER) { const sx = X(x); if (sx > -40 && sx < w + 40) addLight(x, ground(x) - h, 26, '#9fe0a8', .5 + .16 * Math.sin(T * 1.3 + x), .1); }
  drawCauldron(X, Y, w, dt); drawRingStones(X, Y, w); drawTraps(X, Y, w, false);
}
function woodFront(X, Y, w) {
  const x0 = X(BROOK.x0), x1 = X(BROOK.x1), T = G.t; if (x1 > -70 && x0 < w + 40) for (let i = 0; i < 26; i++) {
    const c = T * (.11 + hash2(i, 1, 71) * .07) + i * .39, u = c % 1, n = Math.floor(c), d = 4 + u * 84, [a, z] = brookEdge(d), r = hash2(n & 255, i, 72), l = 3 + (hash2(n & 255, i, 73) * 9 | 0), x = lerp(a + 8, z - 8 - l, r); g.globalAlpha = Math.sin(u * Math.PI) * (.55 - u * .3); g.fillStyle = r > .6 ? '#a9cfc4' : '#5d8a80'; g.fillRect(X(x), Y(ground(x | 0) + d), l, 1); } g.globalAlpha = 1; drawTraps(X, Y, w, true);
}
/* герой в ручье: брызги и круги от каждого шага */
let wade = 0; function updBrook(dt) { const inn = !P.air && level(ground(P.x)) && P.x > BROOK.x0 + 6 && P.x < BROOK.x1 - 6 && P.state !== 'die'; if (!inn) { wade = 9; return; } if (Math.abs(P.vx) < 16) return; wade += Math.abs(P.vx) * dt; if (wade > 21) { wade = 0; snd('plash', P.x, .55); for (let i = 0; i < 8; i++) part(P.x + rnd(-6, 6), P.y - 1, rnd(-54, 54) + P.vx * .25, rnd(-112, -30), rnd(.25, .5), pick(ramp('#6f8a88 #b4c9c3 #dfeae2')), { g: 420, wet: true }); FX.ring(P.x, P.y + 1, 13, '#b4c9c3', .34, .5); } }
/* лес не молчит: дятел, скрип ствола, вой вдали */
let hushT = 6; function woodVoices(dt) { if (G.inBoss || (hushT -= dt) > 0) return; hushT = rnd(9, 19); const s = P.x + (Math.random() < .5 ? -1 : 1) * rnd(170, 330), r = Math.random(); if (r < .42) for (let i = 0; i < 6; i++) later(i * .075, () => snd('knock', s, .16)); else if (r < .7) snd('creak', s, .22); else if (P.x > 1500 && P.x < 2300 && G.foes.some(f => f.type === 'warg' && !f.dead)) { snd('growl', s, .16); } else snd('rustle', s, .4); }

/* ---------- спящий тролль ---------- */
/* спит, привалившись к стволу, и похож на замшелый валун. Крадущегося не слышит */
const M_SLEEP = pose({ ln: 24, hx: -5, hy: 15.4, hdx: 4, hdy: 7, ax: 12, ay: 17, ab: 6, wa: 16, bx: 13, by: 17, bb: 5, op2: .3, nod: 34, jaw: .18, lid: 0, f1x: 15, f2x: 9, f1p: -.2, f2p: -.1, kn: 7 });
Object.assign(ANIM, { mSnooze: [[0, M_SLEEP], K(1.5, { ...M_SLEEP, ln: 21, hy: 14.6, hdy: 6, nod: 29, jaw: .5, ay: 16.4, by: 16.4 }), K(2.1, { ...M_SLEEP, ln: 21, hy: 14.6, hdy: 6, nod: 29, jaw: .5, ay: 16.4, by: 16.4 }), [3.8, M_SLEEP]], mUp: [K(0, M_SLEEP), K(.4, { ...M_SLEEP, ln: 14, nod: -8, lid: 1, jaw: .4, hdy: 2 }), K(.95, { ln: 18, hx: 0, hy: 9, hdx: 3, hdy: 4, ax: 8, ay: 15, ab: 5, wa: 26, bx: 14, by: 15, op2: 1, nod: 14, jaw: .6, f1x: 9, f2x: -9 }), [1.5, M_IDLE]] });
class SleepTroll extends MossTroll {
  constructor(x, o = {}) { super(x, Object.assign({ title: 'Тролль Чёрного бора', state: 'sleep', face: -1 }, o)); }
  sees() { return this.state !== 'sleep' && super.sees(); }
  called() { if (this.state === 'sleep') this.rouse(); else super.called(); }
  rouse() { if (this.state !== 'sleep') return; this.set('getoff'); this.aware = true; snd('growlB', this.x, 1.2); shake(2.4); FX.dust(this.x, 14, 26, 40); for (let i = 0; i < 26; i++) part(this.x + rnd(-24, 24), this.y - rnd(20, 60), rnd(-30, 30), rnd(-40, 20), rnd(.6, 1.6), pick(WOODS.moss.slice(2)), { g: 130, drag: 1.4, leaf: true }); shout(this, 'Проснулся', C.ember[3]); }
  hurt(o) { const s = this.state === 'sleep'; const r = super.hurt(o); if (s && !this.dead) { if (this.state === 'sleep') this.rouse(); } return r; }
  update(dt) {
    if (this.state === 'sleep') {
      this.base(dt); this.vx = 0; const d = this.dist(), c = this.t % 3.8, near = Math.abs(P.y - this.y) < 50; if (Math.floor(this.t / 3.8) !== Math.floor((this.t - dt) / 3.8) && d < 330) snd('growlB', this.x, .22);
      if (c > 1.6 && c < 2.6 && Math.random() < dt * 9) { const h = this.head || [this.ox + 20, this.oy - 40]; part(this.wx(h[0]) + this.face * 14, this.wy(h[1]) + 6, this.face * rnd(8, 22), rnd(-16, -4), rnd(.7, 1.3), hex('#b9c4b4'), { g: -8, drag: 1.2, floor: false, s: Math.random() < .4 ? 2 : 1 }); }
      /* шум: бег, перекат, прыжок рядом, грохот. Шаг вполсилы он не слышит */
      if (P.state !== 'die') { const loud = noisy(); this.ear = clamp((this.ear || 0) + (near && d < 96 ? loud ? MOD.hush ? 1.2 : 2.6 : Math.abs(P.vx) > 60 && !MOD.hush ? .95 : -.2 : -.3) * dt, 0, 1); if (this.ear >= 1 || near && d < 13 || G.shake > 5 && d < 160) this.rouse(); }
      return;
    }
    if (this.state === 'getoff') { this.base(dt); if (this.dead) return; this.vx = 0; if (this.t > 1.5) this.set('alert'); return; } super.update(dt);
  }
  draw() {
    const s = this.state; if (s !== 'sleep' && s !== 'getoff') return super.draw(); const p = s === 'sleep' ? sample('mSnooze', this.t % 3.8) : sample('mUp', this.t); p.ear = 0; this.paint(p, s); if (s === 'sleep') this.eyes = [];
  }
}

/* ---------- вожак ---------- */
/* белый волк втрое крепче прочих: воет, и стая бросается разом */
WARG.white = { fur: ramp('#4a4f55 #8d9498 #c3c8c4 #eceee6'), mane: ramp('#6d757b #a9b0b0 #f4f5ec'), far: ramp('#5d646a #7b8388'), chain: ramp('#4a1512 #8c2a1e #cf5138'), k: 1.75, draw: drawLord }; pelt('white', '#ff9a3a');
const LORDNIP = { snap: true, from: .32, to: .42, glint: .04, reach: 72, dmg: 17, stam: 24, push: 110, dash: [.28, .38, 170], near: 40, cut: 10 };
class Packlord extends Warg {
  constructor(x, o = {}) { super(x, Object.assign({ hpMax: 230, souls: 260, look: 'white', title: 'Белый волк', poiseMax: 34, high: 74, speed: 118, sight: 230, lord: true, voice: 'growl', k: WARG.white.k, r: 20, mid: 28, dims: [216, 134, 106, 110], nip: LORDNIP, bite: 74, pounce: 184, gape: 66, maul: 23 }, o)); this.howls = 0; }
  update(dt) {
    const h = this.hp / this.hpMax; if (!this.dead && this.aware && (this.state === 'chase' || this.state === 'land') && this.howls < (h < .55 ? 2 : 1) && P.state !== 'die') { this.howls++; this.set('howl'); this.vx = 0; }
    if (this.state !== 'howl') return super.update(dt); this.base(dt); if (this.dead) return; this.vx = 0; this.face = this.toP();
    if (!this.done && this.t > .34) { this.done = true; snd('howl', this.x, 1.3); shake(1.6); FX.ring(this.x + this.face * 18, this.y - 30, 90, '#e8eee6', .5, .7); for (const f of G.foes) if (f !== this && f.type === 'warg' && foeAlive(f)) { f.aware = true; f.cool = rnd(0, .25); if (f.state === 'idle') f.set('chase'); f.orbit = rnd(50, 70); } }
    if (this.t > 1.35) { this.cool = .1; this.set('chase'); }
  }
  draw() { if (this.state !== 'howl') return super.draw(); const t = this.t, k = smooth(t / .3) * smooth((1.3 - t) / .25), p = { ...W_IDLE }; p.na = lerp(p.na, -58, k); p.hd = lerp(p.hd, -46, k); p.nl += 2 * k; p.cy += -1.5 * k; p.py += 2 * k; p.jaw = Math.max(p.jaw || 0, .75 * k + Math.sin(G.t * 26) * .06 * k); p.tl += 16 * k; wolfFrame(this, p, 'howl', .1); }
}

/* ---------- круг камней ---------- */
/* два крайних камня держат круг. Вепрь, что не успел свернуть, бьёт в них лбом: с первого раза камень трескается, со второго верхушка падает на него самого */
const POSTS = [{ x: 2592, dir: -1, w: 38, h: 102, seed: 331 }, { x: 3056, dir: 1, w: 40, h: 108, seed: 338 }], CUT = 46;
const postAt = dir => (G.posts || []).find(p => p.dir === dir && p.n < 2);
const _post = {}; function postArt(p) {
  return _post[p.dir] || (_post[p.dir] = (() => {
    const W = 84, H = p.h + 26, base = H - 6, b = new Buf(W, H); menhir(b, 42, base, p.w, p.h, p.seed, { mark: 'boar', size: 12, moss: .3, tilt: p.dir * .16, at: .7 }); const R = rng(p.seed), br = ramp('#0b0a09 #1c1a16'), hi = WOODS.slab[7], cr = new Buf(W, H); cr.d.set(b.d);
    /* трещина: ломаная из коротких отрезков, у начала шире, нижний край светлее */
    const crack = (x, y, dx, dy, n, wide) => { const at = []; for (let i = 0; i < n; i++) { const l = 3 + (R() * 5 | 0), k = (R() - .5) * 1.5, ex = x + (dx - dy * k) * l, ey = y + (dy + dx * k) * l, m = Math.max(Math.abs(ex - x), Math.abs(ey - y)) | 0; for (let j = 0; j <= m; j++) at.push([Math.round(lerp(x, ex, j / (m || 1))), Math.round(lerp(y, ey, j / (m || 1))), i / n]); x = ex; y = ey; } for (const [px, py] of at) if (b.get(px, py) && b.get(px + 1, py + 1)) cr.set(px + 1, py + 1, WOODS.slab[6]); for (const [px, py, u] of at) if (b.get(px, py)) { cr.set(px, py, br[0]); if (wide && u < wide && b.get(px, py - 1)) cr.set(px, py - 1, br[1]); } return [x, y]; };
    const y0 = base - CUT, s = -p.dir, x0 = 42 - s * p.w * .56; { const [x, y] = crack(x0, y0 + 5, s, -.16, 4, .8); const [u, v] = crack(x, y, s * .9, .3, 3, .3); crack(x, y, s * .35, -1, 5, .4); crack(u, v, s * .5, .9, 2); crack(x0 + s * 9, y0 + 4, s * .3, 1, 4, .3); crack(x + s * 4, y - 15, s, .2, 2); }
    /* линия слома: зубцами поперёк камня */
    const line = x => y0 + Math.round((vnoise(x / 5, 2, p.seed) - .5) * 11 + (x - 42) * p.dir * .16), low = new Buf(W, H), top = new Buf(W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = cr.get(x, y); if (!c) continue; const l = line(x); if (y >= l) low.set(x, y, y < l + 2 ? hi : y < l + 5 ? WOODS.slab[5] : b.get(x, y)); else top.set(x, y, y > l - 3 ? br[1] : c); }
    /* обломки у подножия */
    for (const [dx, w, h] of [[-26, 20, 11], [24, 26, 14], [4, 15, 9]]) boulderOf(low, 42 + dx, base + 3, w, h, p.seed + w, { r: WOODS.slab, moss: .1 }); for (const q of [b, cr, low, top]) q.outline(EDGE); return { whole: b.canvas(), cracked: cr.canvas(), low: low.canvas(), top: top.canvas(), base, ox: 42, cut: y0 };
  })());
}
const layPosts = () => { G.posts = POSTS.map(p => ({ ...p, n: G.bossDead ? 1 : 0, a: 0, v: 0, fall: -1, down: false })); };
function hitPost(dir) {
  const q = (G.posts || []).find(p => p.dir === dir); if (!q || q.n > 1) return; q.n++; q.v += dir * 1.5; const g = ground(q.x); FX.stone(q.x, g - CUT, 18, 130); FX.dust(q.x, 14, 20, 60); snd('rubble', q.x);
  for (let i = 0; i < 14; i++) part(q.x + rnd(-16, 16), g - rnd(20, q.h), rnd(-50, 50), rnd(-90, -10), rnd(.5, 1.3), pick(WOODS.slab.slice(2)), { g: 420, s: Math.random() < .4 ? 3 : 2 }); if (q.n > 1) { q.fall = 0; snd('crack', q.x, 1.2); G.slow = Math.max(G.slow, .5); }
}
function updPosts(dt) {
  for (const q of G.posts || []) {
    q.v += (-q.a * 900 - q.v * 13) * dt; q.a += q.v * dt; if (q.fall < 0 || q.down) continue; q.fall += dt; if (q.fall < .62) continue; q.down = true; const x = q.x - q.dir * 34, g = ground(x), f = G.foes.find(f => f.boss && !f.dead);
    shake(9); kick(0, 9); snd('slam', x, 1.2); snd('rubble', x, 1.2); FX.dust(x, 26, 40, 110); FX.stone(x, g - 20, 40, 190); FX.ring(x, g - 8, 60, '#e8dcc0', .3, .4); for (let i = 0; i < 26; i++) part(x + rnd(-30, 30), g - rnd(8, 54), -q.dir * rnd(-20, 120), rnd(-190, -30), rnd(.7, 1.6), pick(WOODS.slab.slice(1)), { g: 460, s: Math.random() < .5 ? 4 : 3 });
    if (f && Math.abs(f.x - x) < 96 && !f.immune()) { freeze(.09); if (f.hurt({ dmg: 70, poise: 0, dir: -q.dir, w: 3, heavy: true, cut: 80 }) === 'hit' && f.state === 'crash') { f.daze = 1.5; FX.text(f.x, f.y - f.tall - 26, 'Камень рухнул на него!', C.gold[2]); } }
  }
}
function drawRingStones(X, Y, w) {
  for (const q of G.posts || []) {
    const x = X(q.x); if (x < -120 || x > w + 120) continue; const A = postArt(q), y = Y(ground(q.x)) + 2; const at = (cv, a, py) => { if (Math.abs(a) < .002) { g.drawImage(cv, x - A.ox, y - A.base); return; } g.save(); g.translate(x + py[0], y + py[1]); g.rotate(a); g.drawImage(cv, -A.ox - py[0], -A.base - py[1]); g.restore(); };
    if (q.n < 2) at(q.n ? A.cracked : A.whole, q.a, [0, 0]); else { at(A.low, 0, [0, 0]); if (!q.down) at(A.top, -q.dir * Math.pow(q.fall / .62, 2.2) * 1.62, [-q.dir * q.w * .46, A.cut - A.base]); }
  }
}
G.stay = dir => LAND.id === 'forest' && postAt(dir) ? 34 : 0;
G.onCrash = dir => { if (LAND.id === 'forest' && dir) hitPost(dir); };

/* ---------- котёл ---------- */
/* пока вепрь жив, угли под ним мёртвые. Встал из углей — и котёл разгорается; пал — в котле кипит похлёбка */
const STEW = { x: 2822, k: 0 };
CHARMS.tusk = { name: 'Клык Сэхримнира', what: 'Добивание бьёт в полтора раза сильнее.', mod: { crit: .5 } };
function drawCauldron(X, Y, w, dt) {
  const x = X(STEW.x); if (x < -170 || x > w + 170) return; const f = G.inBoss && G.foes.find(f => f.boss), to = G.bossDead && !G.inBoss ? 1 : f && f.phase === 2 && !f.dead ? .85 : 0; STEW.k += (to - STEW.k) * Math.min(1, dt * 1.4); const k = STEW.k, gy = Y(ground(STEW.x)); if (k < .03) return;
  g.globalAlpha = Math.min(1, k * 1.3); for (const [dx, i] of [[-25, 1], [-8, 5], [9, 9], [25, 3]]) g.drawImage((i & 1 ? fireSm : fireMid).at(i), x + dx - 8, gy - 26 + (i & 1 ? 4 : 0)); g.globalAlpha = 1; smokeAt(X, Y, STEW.x - 8, ground(STEW.x) - 62, 9, 84, .36 * k); addLight(STEW.x, ground(STEW.x) - 12, 150, '#ff9a48', k * (.86 + Math.sin(G.t * 9) * .06), .24);
  if (Math.random() < dt * 9 * k) part(STEW.x + rnd(-30, 30), ground(STEW.x) - 4, rnd(-8, 8), rnd(-70, -24), rnd(.6, 1.5), pick(C.ember), { g: -10, glow: true, floor: false }); if (k > .8 && Math.random() < dt * 5) part(STEW.x + rnd(-24, 24), ground(STEW.x) - 63, rnd(-10, 10), rnd(-40, -20), rnd(.25, .5), hex('#e0b070'), { g: 180, floor: false, s: 2 });
}
function stewPrompt() { return G.bossDead && !G.inBoss && !G.taken.stew && Math.abs(P.x - STEW.x) < 44 && level(ground(STEW.x)) ? { s: 'Отведать похлёбки', x: STEW.x, run: tasteStew } : null; }
function tasteStew() { P.face = Math.sign(STEW.x - P.x) || P.face; P.inv = 3; pSet('cast'); snd('splash', STEW.x, .4); later(.5, () => snd('eat')); later(.95, () => { G.taken.stew = 1; P.hp = P.chip = maxHp(); P.flasks = flaskMax(); snd('heal'); snd('win', undefined, .7); lamp(P.x, P.y - 24, 110, '#ffd975', .7); for (let i = 0; i < 26; i++) part(P.x + rnd(-12, 12), P.y - rnd(40), rnd(-8, 8), rnd(-60, -14), rnd(.5, 1.1), pick(C.gold), { g: -20, glow: true }); G.cards.push({ id: 'stew', n: 1, t: 0 }); saveGame(); }); later(1.5, () => { if (P.state === 'cast') pSet('move'); }); }
REST.stew = { name: 'Похлёбка из вепря', what: 'Здоровья стало больше навсегда. Завтра он снова будет цел.' };

/* ---------- ульф, ловчий ---------- */
/* волчья шкура на голове и плечах, рогатина с перекладиной, чтобы зверь не дошёл до рук */
{
  const w = PAL.wood, s = ramp('#4b5355 #7f898a #b9c0b6 #eef0e2'), b = new Buf(62, 13); b.rect(0, 6, 44, 1, w[5]); b.rect(0, 7, 44, 1, w[2]); for (let i = 0; i < 5; i++) b.rect(12 + i * 3, 6, 1, 2, w[6]); b.rect(0, 5, 2, 4, HUE.iron[3]); b.rect(42, 5, 5, 4, HUE.iron[3]); b.rect(42, 5, 5, 1, HUE.iron[5]); b.rect(43, 1, 2, 11, HUE.iron[4]); b.rect(43, 1, 1, 11, HUE.iron[5]);
  b.poly([46, 6.6, 50, 2.6, 55, 3, 62, 6.8, 55, 10.6, 50, 11, 46, 7.4], (x, y) => y < 5 ? s[3] : y < 7 ? s[2] : y === 7 ? s[0] : s[1]); WEAPON.hogspear = { b, px: 17, py: 7, len: 45, hw: 4 }; GRIP.hogspear = GRIP.crook || [-9, 14, 11];
}
headArt('yulf', [
  '..D.......D...',
  '.DGD.....DGD..',
  '.DGlGGGGGlGD..',
  '.DGlllLLlllG..',
  'DGGlLLLLLLllG.',
  'DGGllllllllllG',
  'DGDDDDDDDDDDDG',
  'DGDSsssssssssG',
  'DGDSBBBssBBBsG',
  'DGGSswwssswwS.',
  'DGGSswwssswwS.',
  'DGGBssssSSssB.',
  '.DGBBnnnnnnnB.',
  '.DGGBnkkkknB..',
  '..DGGBnnnnB...',
  '....GGBBBB....',
], {}, [13, 6, 9]);
{ const n = 'yulf', s = headSprite(n), m = new Buf(s.w, s.h), M = MOUTH[n]; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) m.d[y * s.w + x] = s.d[y * s.w + s.w - 1 - x]; _heads[n + '<'] = m; MOUTH[n + '<'] = [M[0], s.w - 1 - M[2], s.w - 1 - M[1]]; }
const WPELT = [HEADPAL.D, HEADPAL.G, HEADPAL.l, HEADPAL.L, hex('#b9baa8')];
LOOK.yulf = { head: 'yulf', headY: 4, torso: cloth(three(FKR.hide)), sleeve: three(FKR.moss), cuff: three(FKR.boot), legs: three(FKR.boot, 0), boots: three(FKR.hide), belt: [FKR.boot[1], FKR.gold[2]], skin: skinMan, weapon: 'hogspear', cape: [WPELT[0], WPELT[1], WPELT[2]], capeW: 8, w: 6.8, arm: 2.6, seed: 24,
  fx: { chest(b, q) {
    const { cx, cy, hx, hy, w } = q, H = FKR.hide; b.poly([hx - w * .96, hy - 1, hx + w * .98, hy - 1, hx + w * 1.02, hy + 6, hx + w * .3, hy + 7.4, hx - w * .4, hy + 6.4, hx - w * 1.04, hy + 7], (x, y) => H[(x === rn(hx - 2) || x === rn(hx + 3)) && y > hy + 1 ? 1 : x > hx + 2 ? 3 : 2]); b.rect(hx - w * .95, hy - 2, rn(w * 1.9), 2, FKR.boot[1]); b.rect(hx - w * .95, hy - 2, rn(w * 1.9), 1, FKR.boot[3]); b.rect(hx + w * .1, hy - 2, 3, 2, FKR.gold[2]);
    /* нож и моток силков на поясе */ b.rect(hx - w * .7, hy, 2, 6, FKR.boot[0]); b.rect(hx - w * .7, hy - 2, 2, 2, FKR.wood[3]); b.ellipse(hx + w * .66, hy + 2, 2.4, 2.6, FKR.linen[1]); b.ellipse(hx + w * .66, hy + 2, 1, 1.2, H[1]);
    /* шкура на плечах, лапы завязаны на груди */ const F = [cx - w * 1.36, cy + 3.6, cx - w * 1.1, cy - 1.6, cx + w, cy - 2, cx + w * 1.36, cy + 3, cx + w * .8, cy + 6, cx + w * .1, cy + 5, cx - w * .8, cy + 6.6]; b.poly(F, furry(WPELT, cx, cy, 6)); b.path([cx - w * .2, cy + 4, cx + w * .2, cy + 9], WPELT[2], 2); b.path([cx + w * .5, cy + 4, cx + w * .3, cy + 8.6], WPELT[3], 2); b.rect(cx + w * .1, cy + 5, 3, 2, FKR.gold[2]);
  } } };
const Y_IDLE = pose({ ln: 1, hx: -.4, hy: .5, hdx: .8, hdy: .4, nod: 0, ax: 12.4, ay: 3, ab: 4, wa: -90, bx: 6, by: 10, bb: 5, op2: .3, f1x: 5, f2x: -4.6 });
{
  const Q = o => ({ ...Y_IDLE, ...o });
  Object.assign(ANIM, {
    /* слушает лес: принюхался, глянул из-под ладони в чащу, поправил шкуру */
    yIdle: [[0, Y_IDLE], [1.9, Q({ hx: .7, ln: 2, nod: 4 })], [3.2, Q({ ln: -2, hdx: 1.6, hdy: -.4, nod: -11 })], [4.4, Q({ ln: -1, hdx: 1.8, hdy: -.2, nod: -8 })], [5, Q({ ln: 4, hdx: 2, bx: 11, by: -4, bb: 5, op2: .9, nod: -2 })], [5.5, Q({ ln: 6, hdx: 2.6, bx: 11.4, by: -10.4, bb: 5, op2: .4, nod: 0 })], [7.4, Q({ ln: 7, hdx: 3, bx: 11.8, by: -10.6, bb: 5, op2: .4, nod: 2 })], [8.2, Q({ ln: 2, bx: 8, by: 6, bb: 5, op2: .6, nod: 4 })], [9.2, Y_IDLE], [10.6, Y_IDLE]],
    /* говорит скупо: ткнул пальцем в чащу, рубанул ладонью, пожал плечом */
    yTalk: [[0, Q({ ln: 3, bx: 11, by: 6, bb: 4, op2: .6, nod: 4 })], [.5, Q({ ln: 5, hdx: 2, bx: 16, by: 0, bb: 1, op2: .2, nod: 0 })], [1.2, Q({ ln: 5, hdx: 2, bx: 15.6, by: .6, bb: 1, op2: .2, nod: 5 })], [1.6, Q({ ln: 2, bx: 11, by: -2, bb: 4, op2: 1, nod: -4 })], [1.85, Q({ ln: 5, bx: 13, by: 7, bb: 3, op2: 1, nod: 7 })], [2.6, Q({ ln: 0, bx: 10, by: 3, bb: 5, op2: 1, nod: -4, hdx: 0 })], [3.3, Q({ ln: 3, bx: 11, by: 6, bb: 4, op2: .6, nod: 4 })]],
    yCheer: [[0, Q({ ln: 1, hy: 2, ax: 10, ay: -2, wa: -90, bx: 11, by: 6, op2: .2, nod: 4 })], [.4, Q({ ln: -3, hy: -1, ax: 7, ay: -12, ab: 5, wa: -92, bx: 12, by: -8, bb: 4, op2: 0, nod: -12, jaw: .8, f1p: -.4, f2p: -.4 })], [.8, Q({ ln: 1, hy: 1.6, ax: 9, ay: -4, wa: -88, bx: 11, by: 2, op2: 0, nod: 0, jaw: .4 })], [1.2, Q({ ln: -3, hy: -1, ax: 6.4, ay: -12.4, ab: 5, wa: -90, bx: 11, by: -9, bb: 4, op2: 0, nod: -12, jaw: .8, f1p: -.4, f2p: -.4 })], [1.7, Q({ ln: 1, hy: 2, ax: 10, ay: -2, wa: -90, bx: 11, by: 6, op2: .2, nod: 4 })]],
  });
}
const YULF = new Folk({ who: 'yulf', x: 1220, name: 'Ульф', side: -1, tall: 60, up: 13, staff: true, say: ['Капканы мои. Наступишь — держит. Поймаешь кого — приходи, угощу.', 'За ручьём спит тролль. Не беги мимо, крадись. Или бей, пока спит.', 'Белый волк зовёт стаю. Сперва его, остальные разбегутся сами.', 'Вепря режут каждый вечер, а утром он цел. Меня там не жди.', 'Упрямый он. Встань перед камнем и отскочи — лбом расшибёт.', 'Ель-мать любит угли. Кто делится, того бор не трогает.'], win: ['Тихо. Впервые за сто зим — тихо.', 'Слышу, котёл кипит. Сходи поешь, заслужил.'] });

/* ---------- кто где ---------- */
function woodFoes() {
  layTraps(); layPosts(); P.held = null; const F = [new Levy(312, { green: true }), new Corbie(337, { high: 133 }), new Corbie(822, { high: 97 }), new Levy(640), new Draugr(812, { look: 'draugrMane' }), new Archer(1004, { ledge: ledge('nest') }), new Levy(990), new Levy(1368, { sight: 125 }), new Torcher(1732, { sight: 104, face: 1 }), new Boar(1700), new Wisp(1700, { high: 34 }), new SleepTroll(1846), new Wisp(1990, { high: 40 }), new Warg(2128, { look: 'grey' }), new Warg(2172, { look: 'brown' }), new Packlord(2216)];
  if (!G.bossDead) F.push(new Seahrimnir(2904, { prize: [['tusk', 1]] })); return F;
}
const woodPrompt = () => offerPrompt() || stewPrompt() || ulfPrompt();
function woodUpd(dt) { updTraps(dt); updBrook(dt); updPosts(dt); woodVoices(dt); }

/* ---------- проход у стоянки ---------- */
/* в утёсе за сундуком — лаз. С той стороны стоит бор: светлая дымка, стволы, папоротник. Над лазом мох и доска с елью */
function woodMouth(b, x, base) {
  const W = 40, H = 74, m = new Buf(W + 20, H + 14), ox = W / 2 + 10, oy = H + 8, hz = hex('#9db096'), R = rng(907), T = (r, k) => r.map(c => mix(c, hz, k)), f1 = T(WOODS.bark, .56), f2 = T(WOODS.bark, .24), nd = T(WOODS.needle, .5), n2 = T(WOODS.needle, .16), sky = ramp('#4d6557 #6b8470 #8ea58a #b3c39e #d3dbb4');
  for (let y = 0; y < m.h; y++) for (let px = 0; px < m.w; px++) m.set(px, y, sky[clamp((y / m.h * 4.4 + (vnoise(px / 11, y / 9, 31) - .5) * 1.6) | 0, 0, 4)]);
  /* дальние ели, стволы, ближний ствол с корнем */
  fir(m, 13, oy - 2, 46, 11, { r: nd, bark: f1, wide: .3, k: 2, bare: .02 }); fir(m, 45, oy - 3, 38, 12, { r: nd, bark: f1, wide: .3, k: 2, bare: .02 }); for (const [px, w] of [[24, 4], [35, 3]]) for (let y = 0; y < oy; y++) for (let i = 0; i < w; i++) m.set(px + i, y, f1[i < 1 ? 2 : i > w - 2 ? 5 : 4]);
  for (let y = 0; y < oy; y++) { const w = 8 + Math.round(6 * Math.exp((y - oy) / 9)); for (let i = 0; i < w; i++) m.set(41 + (w > 8 ? 8 - w : 0) + i, y, f2[clamp((i / w * 5 | 0) + (vnoise(i / 2, y / 13, 33) > .6 ? 1 : 0), 1, 6)]); }
  for (const [px, py, d, l] of [[42, 14, -1, 26], [44, 27, -1, 17], [6, 9, 1, 20]]) limbOf(m, px, py, d, l, 40 + px, { needle: n2 });
  /* тропа уходит вглубь */
  for (let px = 0; px < m.w; px++) { const t = oy - 9 - Math.round(vnoise(px / 9, 2, 35) * 3); for (let y = t; y < m.h; y++) { const u = (y - t) / 12, road = Math.abs(px - 28 + (1 - u) * 5) < 3 + u * 9; m.set(px, y, road ? WOODS.litter[clamp(6 - (u * 2 | 0), 3, 7)] : WOODS.moss[y - t < 1 ? 6 : y - t < 3 ? 5 : 4]); } }
  fernArt(m, 15, oy - 2, 12, 36); fernArt(m, 41, oy - 1, 9, 37);
  /* сам лаз: рваный свод, слева и сверху видна толща скалы */
  const r = HUE.carve, inn = (px, y) => { const v = (oy - y) / H; if (v < 0 || v > 1) return false; const hw = W / 2 * Math.sqrt(Math.max(0, 1 - Math.pow(v, 3.4))) * (1 + (vnoise(y / 7, 3, 38) - .5) * .22), c = ox + v * 3 + (vnoise(y / 13, 5, 39) - .5) * 5; return px + .5 > c - hw && px + .5 < c + hw; };
  for (let y = 0; y < m.h; y++) for (let px = 0; px < m.w; px++) {
    if (!inn(px, y)) continue; const X = x + px - ox, Yy = base + y - oy; if (Yy > base) continue; const deep = !inn(px - 6, y) || !inn(px - 3, y - 5), edge = !inn(px + 1, y) || !inn(px + 2, y - 1);
    b.set(X, Yy, deep ? (!inn(px - 1, y) || !inn(px, y - 1) ? r[0] : !inn(px - 4, y) || !inn(px - 2, y - 3) ? r[1] : r[2]) : edge ? r[2] : m.get(px, y));
  }
  /* светлая грань по правому краю, мох по своду */
  for (let y = 0; y < m.h; y++) for (let px = m.w - 1; px > 0; px--) if (inn(px, y)) { const Yy = base + y - oy; if (Yy < base - 1) { b.set(x + px + 1 - ox, Yy, r[6]); b.set(x + px + 2 - ox, Yy, r[5]); } break; }
  for (let px = 4; px < m.w - 2; px++) { let t = 0; while (t < m.h && !inn(px, t)) t++; if (t > m.h * .5) continue; const k = vnoise(px / 5, 9, 41), Yy = base + t - oy; for (let j = -4; j < 1 + k * 9; j++) b.set(x + px - ox, Yy + j, WOODS.moss[clamp(j < -2 ? 5 : j < 0 ? 4 : j < k * 5 ? 3 : 2, 0, 6)]); }
  /* доска с вырезанной елью */
  { const w = HUE.wood, y = base - H - 16; b.path([x - 13, y - 9, x - 11, y + 1], w[1]); b.path([x + 13, y - 10, x + 12, y + 1], w[1]); b.poly([x - 19, y + 6, x - 12, y - 1, x + 16, y - 2, x + 17, y + 12, x - 12, y + 13], (px, py) => w[clamp(4 + (vnoise(px / 9, py / 2, 43) > .55 ? 1 : 0) - (py > y + 10 ? 1 : 0), 0, 7)]); b.path([x - 19, y + 6, x - 12, y - 1, x + 16, y - 2], w[7]); b.path([x - 19, y + 6, x - 12, y + 13, x + 17, y + 12], w[2]);
    for (const [e, k] of [[0, 1], [2, 2], [4, 3], [6, 4], [8, 1]]) b.rect(x + 3 - k + (k === 1 ? 1 : 0), y + 1 + e, k === 1 ? 1 : k * 2 - 1, 2, w[1]); b.path([x - 13, y + 6, x - 5, y + 6], w[1]); b.path([x - 10, y + 3, x - 13, y + 6, x - 10, y + 9], w[1]); }
}
/* указатель у валуна: кривой столбик, доска стрелой, на ней выжжен вепрь */
function boarPost(b, x, base) {
  const w = HUE.wood, H = 46, lean = y => Math.round((base - y) * -.08), top = base - H; for (let y = top; y <= base + 1; y++) for (let i = 0; i < 4; i++) b.set(x - 2 + i + lean(y), y, w[clamp((i < 1 ? 2 : i > 2 ? 3 : 5) - (y < top + 1 ? -2 : 0) - (vnoise(i, y / 5, 71) > .68 ? 1 : 0), 0, 7)]);
  const X = x + lean(top + 12), y = top + 5, P0 = [X - 15, y + 1, X + 14, y - 1, X + 22, y + 8, X + 15, y + 17, X - 14, y + 18, X - 12, y + 10]; b.poly(P0, (px, py) => w[clamp(4 + (vnoise(px / 9, py / 2.2, 72) > .56 ? 1 : 0) + (py < y + 2 ? 1 : 0) - (py > y + 14 ? 1 : 0), 0, 7)]); b.path([X - 15, y + 1, X + 14, y - 1, X + 22, y + 8], w[7]); b.path([X - 14, y + 18, X + 15, y + 17, X + 22, y + 8], w[1]); b.path([X - 14, y + 11, X - 6, y + 11], w[2]);
  boarMark(b, X - 8, y + 3, [w[0], w[0], w[1], w[2], w[3], w[5], w[6], w[7]]); for (const [px, py] of [[-1, 2], [1, 15]]) b.rect(X + px, y + py, 2, 2, HUE.iron[4]);
  for (let i = -6; i < 7; i++) { const h = Math.round(vnoise((x + i) / 3, 4, 73) * 5) - Math.abs(i) * .5; for (let j = 0; j < h; j++) b.set(x + i, base - j, WOODS.moss[clamp(3 + j, 0, 6)]); }
}
/* из лаза тянет светом и лесной пылью */
function mouthLight(X, Y, w, dt) { const x = X(24); if (x < -90 || x > w + 40) return; const k = Math.sin(G.t * .8) * .08; addLight(26, -26, 58, '#c4dca4', .62 + k, .16); if (Math.random() < dt * 1.6) part(rnd(12, 38), -rnd(10, 50), rnd(3, 12), rnd(-5, 5), rnd(1.4, 3), pick([hex('#d8e4b0'), hex('#a9c088')]), { g: 0, drag: .4, floor: false, glow: true }); }
Object.assign(LANDS.road, { lo: 22, back: mouthLight, prompt: campPrompt }); LANDS.road.exits.push({ x: 25, r: 13, s: 'В Чёрный бор', to: 'forest', at: -14, walk: 72, back: -1, face: 1 }, { x: 716, r: 17, s: 'Тропа к кругу камней', to: 'forest', at: 3066, face: -1, walk: 20, shut: 'Завалено с той стороны', when: () => G.won.forest });
