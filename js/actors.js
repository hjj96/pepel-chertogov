'use strict';
/* Общее для боя: состояние игры, удары по камере, частицы, ткань, кукла персонажа.
   Координата y — экранная, вверх отрицательная; земля в точке x — ground(x). */

const G = {
  mode: 'load', t: 0, ft: 0, time: 0, deaths: 0, stop: 0, slow: 0, shake: 0, kx: 0, ky: 0, zoom: 0, zx: 0, zy: 0, calm: false, god: false,
  foes: [], shots: [], parts: [], orbs: [], floats: [], rocks: [], waves: [], glints: [], bursts: [], rings: [], cuts: [], bits: [], spots: [], lamps: [], banner: null, fade: 0, fadeTo: 0,
  embers: 0, shown: 0, lv: { hp: 0, st: 0, str: 0 }, fires: [true, false], lastFire: 0, stain: null, won: {}, known: {}, rests: 0, travel: null, ended: false,
  cam: { x: 240, h: 0 }, prompt: null, gateOpen: 0, heart: null, lit: 0, seen: {},
  loot: [], chests: [], bombs: [], patches: [], flames: [], cards: [], offer: null, taken: {}, horn: 0, jit: null, lesson: null, hush: 0,
};
/* у каждой земли свой хозяин: «пал ли он» и «видел ли его герой» спрашивают про ту землю, где герой сейчас */
for (const [k, box] of [['bossDead', 'won'], ['met', 'known']]) Object.defineProperty(G, k, { get: () => !!G[box][LAND.id], set: v => { G[box][LAND.id] = !!v; } });
/* очаги всех земель одним списком: номер очага лежит в записи, поэтому новые добавляются только в конец */
const FIRES = [{ x: 214, name: 'Стоянка у телеги', land: 'road' }, { x: 2352, name: 'Порог Чертога', land: 'road', banner: 'ПОРОГ ЧЕРТОГА' }];
let FOGX = 2523; const FLASKS = 3;
const ground = x => -heightAt(x);
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const panOf = x => clamp((x - G.cam.x) / 260, -1, 1), volOf = x => clamp(1.25 - Math.abs(x - G.cam.x) / 420, 0, 1);
const snd = (n, x, v = 1) => AU.play(n, v * (x === undefined ? 1 : volOf(x)), x === undefined ? 0 : panOf(x));
/* отдача в руки: телефон и геймпад. Длительности в мс (звук, пауза, звук…) и сила. На iPhone вибрации в браузере нет,
   там пробуем щелчок системного переключателя — сработает не везде и ничего не ломает */
const BUZZ = { tap: [[8], .15], hit: [[16], .45], hard: [[34], .8], big: [[30, 24, 62], 1], block: [[24], .55], parry: [[16, 34, 78], 1], hurt: [[58], .85], fall: [[80, 40, 40], 1], crit: [[26, 60, 96], 1], heart: [[22, 100, 26], .3] };
const Hand = { on: true, el: null, pad: null };
function buzz(n) {
  if (!Hand.on || typeof navigator === 'undefined') return; const [ms, k] = BUZZ[n];
  try {
    if (Hand.pad) { const len = ms.reduce((a, b) => a + b, 0); Hand.pad.vibrationActuator?.playEffect?.('dual-rumble', { duration: len + 40, strongMagnitude: k, weakMagnitude: Math.min(1, k * .7 + .2) }); return; }
    if (!V.touch) return; if (navigator.vibrate) { navigator.vibrate(ms); return; }
    if (!Hand.el) { const l = Hand.el = document.createElement('label'), i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); l.style.display = 'none'; l.append(i); document.head.append(l); }
    let t = 0; ms.forEach((d, i) => { if (i % 2 === 0) for (let q = 0; q < Math.max(1, Math.round(d / 40)); q++) setTimeout(() => Hand.el.click(), t + q * 34); t += d; });
  } catch (e) {}
}
const shake = a => { G.shake = Math.max(G.shake, G.calm ? a * .25 : a); };
const freeze = s => { G.stop = Math.max(G.stop, s); };
/* камера: толчок по ходу удара и короткое приближение */
const kick = (x, y = 0) => { if (!G.calm) { G.kx = x; G.ky = y; } };
const zoom = (x, y, k) => { if (!G.calm && k > G.zoom) { G.zoom = k; G.zx = x; G.zy = y; } };
const lamp = (x, y, r, c, d) => G.lamps.push({ x, y, r: Math.round(r / 16) * 16, c, t: 0, d });
/* момент касания: dir — куда бьём, cut — наклон клинка в градусах, w — вес от 1 (лёгкий) до 2.6 (добивание) */
const HOT = ['#fffbe6', '#ffd98a', '#e08a3a'], RED = ['#ffe9d8', '#ff8a62', '#a82a1e'];
function impact(x, y, dir, cut, w, c = HOT, light = '#ffe2a8', pause = .03 + w * .035) {
  if (w > 1.6) FX.ring(x, y, 9 + w * 9, c[1], .16 + w * .02);
  G.bursts.push({ x, y, dir, a: cut * RAD, k: .7 + w * .32, n: 0, seed: Math.random() * 99 | 0, c });
  if (!G.lamps.some(l => l.t === 0 && Math.abs(l.x - x) < 70)) lamp(x, y, 44 + w * 26, light, .09 + w * .035); /* один взмах — одна вспышка света, сколько бы врагов он ни задел */ freeze(pause); kick(dir * (1.5 + w * 3), w > 1.7 ? 5 : 0); if (w > 1.3) zoom(x, y, .028 * w);
}

/* ---------- частицы ---------- */
const C = { ember: ramp('#7a1f0c #d2491a #ff9433 #ffe08a'), spark: ramp('#c98a3a #ffd98a #fff8df'), dust: ramp('#5d5a47 #7f7b64 #9d997f'), blood: ramp('#4a0c0c #8a1a16 #b32d22'), ichor: ramp('#16211e #2c4540 #4d7a70'), stone: ramp('#33342e #5a5b51 #8a8b7a'), ash: ramp('#3a3b36 #6a6b62 #9a9b8e'), leaf: ramp('#4a5a2a #7a8a3a #a8863a'), life: ramp('#d8402a #ff6a4a #ffc2a0'), gold: ramp('#e0a83a #ffd975 #fff3c4'), sap: ramp('#6f8a2a #a9c84a #e2f0a0'), water: ramp('#5f7f86 #9fbcc0 #dfeeea') };
function part(x, y, vx, vy, life, c, o = {}) { if (G.parts.length < 520) G.parts.push({ x, y, vx, vy, t: 0, life, c, g: o.g ?? 260, s: o.s || 1, leaf: o.leaf, drag: o.drag || 0, glow: !!o.glow, floor: o.floor !== false, home: o.home, wet: o.wet, x0: x, y0: y }); }
const FX = {
  sparks(x, y, dir, n = 10, r = C.spark) { for (let i = 0; i < n; i++) { const a = rnd(-1.1, 1.1), v = rnd(60, 210); part(x, y, Math.cos(a) * v * dir, Math.sin(a) * v - 40, rnd(.12, .4), pick(r), { glow: true, g: 420 }); } },
  gore(x, y, dir, r, n = 12) { for (let i = 0; i < n; i++) part(x + rnd(-3, 3), y + rnd(-6, 6), dir * rnd(10, 130) + rnd(-25, 25), rnd(-120, 10), rnd(.25, .7), pick(r), { g: 420, s: Math.random() < .3 ? 2 : 1, wet: true }); },
  dust(x, n = 6, w = 8, v = 30, at) { const g = at ?? (Math.abs(x - P.x) < 34 && !P.air && P.floor ? Math.min(P.y, ground(x)) : ground(x)); for (let i = 0; i < n; i++) part(x + rnd(-w, w), g - rnd(3), rnd(-v, v), rnd(-26, -4), rnd(.25, .6), pick(C.dust), { g: -12, drag: 3, s: Math.random() < .5 ? 2 : 1 }); },
  stone(x, y, n = 14, v = 120) { for (let i = 0; i < n; i++) part(x + rnd(-6, 6), y, rnd(-v, v), rnd(-v * 1.5, -20), rnd(.4, .9), pick(C.stone), { g: 480, s: Math.random() < .35 ? 3 : 2 }); },
  embers(x, y, n = 8, v = 40) { for (let i = 0; i < n; i++) part(x + rnd(-8, 8), y + rnd(-8, 8), rnd(-v, v), rnd(-v * 1.6, -8), rnd(.5, 1.5), pick(C.ember), { g: -26, drag: 1.4, glow: true, floor: false }); },
  glint(x, y, red) { G.glints.push({ x, y, t: 0, red }); snd(red === 'cold' ? 'glintCold' : red ? 'glintRed' : 'glint', x); },
  /* слова рядом не ложатся друг на друга: новое встаёт этажом выше */
  text(x, y, s, c) { for (let i = 0; i < 3; i++) { const q = G.floats.find(f => f.t < .85 && Math.abs(f.x - x) < 64 && Math.abs(f.y - y) < 10); if (!q) break; y = q.y - 11; } G.floats.push({ x, y, s, c, t: 0 }); },
  /* расходящееся кольцо; рана по ходу клинка: сперва светлая черта, потом из неё брызжет */
  ring(x, y, r, c = '#ffd98a', d = .22, k = 1) { G.rings.push({ x, y, r, c, d, k, t: 0 }); },
  cut(x, y, a, len, c) { G.cuts.push({ x, y, a, len, c, t: 0 }); },
  gash(x, y, dir, cut, r, w) { const a = cut * RAD, c = Math.cos(a) * dir, s = Math.sin(a), L = 7 + w * 4; for (let i = 0; i < 6 + w * 7; i++) { const u = rnd(-1, 1), v = rnd(30, 120 + w * 50); part(x + c * u * L, y + s * u * L, (c * .75 + dir * .45) * v + rnd(-22, 22), s * v * .8 - rnd(20, 90), rnd(.3, .75), pick(r), { g: 460, s: Math.random() < .28 ? 2 : 1, wet: true }); } },
  /* искры узким снопом по ходу клинка */
  spray(x, y, dir, cut, w) { for (let i = 0; i < 4 + w * 4; i++) { const a = cut * RAD * .45 + rnd(-.55, .55), v = rnd(130, 240 + w * 60); part(x, y, Math.cos(a) * v * dir, Math.sin(a) * v - 20, rnd(.1, .28), pick(C.spark), { glow: true, g: 320, drag: 3 }); } },
  /* всплеск на реке под мостом */
  splash(x) { G.splash = { x, t: 0 }; for (let i = 0; i < 26; i++) part(x + rnd(-5, 5), RIVER, rnd(-50, 50), rnd(-190, -40), rnd(.4, .9), pick(C.water), { g: 420, floor: false, s: Math.random() < .3 ? 2 : 1 }); },
  /* сила возвращается к герою */
  back(x, y, n) { for (let i = 0; i < n; i++) part(x + rnd(-4, 4), y + rnd(-8, 8), rnd(-26, 26), rnd(-30, 6), rnd(.3, .55), pick(C.life), { glow: true, home: true }); },
};
/* кровь остаётся на земле */
function spot(x, c, s, y) { G.spots.push({ x: Math.round(x), y, c, s, t: 0, d: Math.random() * 3 | 0 }); if (G.spots.length > 220) G.spots.shift(); }
function updParts(dt) {
  for (const q of G.spots) q.t += dt; if (G.spots.length && G.spots[0].t > 26) G.spots.shift();
  for (const p of G.parts) { p.t += dt; if (p.home) { const u = Math.min(1, p.t / p.life), k = u * u, b = Math.sin(u * Math.PI); p.x = lerp(p.x0, P.x, k) + p.vx * b; p.y = lerp(p.y0, P.y - 22, k) + p.vy * b; continue; } p.vy += p.g * dt; if (p.leaf) p.x += Math.sin(p.t * 3.1 + p.y0) * 22 * dt; if (p.drag) { const k = Math.exp(-p.drag * dt); p.vx *= k; p.vy *= k; } p.x += p.vx * dt; p.y += p.vy * dt; if (p.floor && p.vy > 0 && (DEEP ? p.y > (p.g0 = under(p.x, p.y0 - 4)) : p.y > ground(p.x) && p.y > bed(p.x))) { p.y = DEEP ? p.g0 : bed(p.x); if (p.wet) { if (!inPit(p.x)) spot(p.x, p.c, p.s, DEEP ? p.g0 : undefined); p.t = 9; continue; } p.vy *= -.25; p.vx *= .5; } }
  G.parts = G.parts.filter(p => p.t < p.life);
  for (const f of G.floats) { f.t += dt; f.y -= dt * 16 * Math.max(0, 1 - f.t); } G.floats = G.floats.filter(f => f.t < 1.1);
  for (const f of G.glints) f.t += dt; G.glints = G.glints.filter(f => f.t < .26);
  /* угли летят к герою */
  for (const o of G.orbs) { o.t += dt; const dx = P.x - o.x, dy = P.y - 20 - o.y, d = Math.hypot(dx, dy) || 1, k = clamp((o.t - .35) * 3, 0, 1); o.vx += (dx / d * 900 * k - o.vx * 2.2) * dt; o.vy += (dy / d * 900 * k - o.vy * 2.2 - (1 - k) * 40) * dt; o.x += o.vx * dt; o.y += o.vy * dt; if (k > .5 && d < 13 && P.state !== 'die') { G.embers += o.n; o.dead = true; snd('ember'); FX.embers(P.x, P.y - 20, 1, 20); } else if (o.t > 6 && P.state !== 'die') { G.embers += o.n; o.dead = true; } }
  G.orbs = G.orbs.filter(o => !o.dead);
}
function spill(x, y, total) { if (!(total > 0)) return; const n = clamp(Math.round(total / 9), 4, 26); let left = total; for (let i = 0; i < n; i++) { const q = i === n - 1 ? left : Math.round(total / n); left -= q; G.orbs.push({ x, y: y - 16, vx: rnd(-90, 90), vy: rnd(-130, -20), n: q, t: rnd(-.15, .1) }); } }

/* ---------- ткань ---------- */
/* цепочка звеньев постоянной длины. У каждого звена свой угол: 0 — вниз, 90° — назад, 180° — вверх.
   Угол тянется к направлению встречного ветра и к соседу выше, поэтому ткань идёт волной и не комкается.
   rest — углы в покое, k — упругость, bend — предел сгиба между соседями, lo и hi — насколько можно отойти от покоя вперёд и вверх */
const angOf = d => { d %= TAU; return d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d; };
class Chain {
  constructor(len, o) { Object.assign(this, o, { len, on: false, vx: 0, vy: 0, face: 1 }); this.p = Array.from({ length: o.rest.length + 1 }, () => ({ x: 0, y: 0 })); this.a = o.rest.map(q => q * RAD); this.w = o.rest.map(() => 0); }
  step(ax, ay, face, turn, dt, flare = 0) {
    const p = this.p, a = this.a, w = this.w, n = a.length; let vx = (ax - p[0].x) * face, vy = ay - p[0].y;
    if (!this.on || Math.hypot(vx, vy) > 70) { for (let i = 0; i < n; i++) { a[i] = this.rest[i] * RAD; w[i] = 0; } vx = vy = this.vx = this.vy = 0; this.on = true; this.face = face; }
    if (this.face !== face) { this.face = face; for (let i = 0; i < n; i++) { a[i] = -a[i]; w[i] = -w[i]; } vx = 0; this.vx = 0; }
    this.vx += (vx - this.vx) * .5; this.vy += (vy - this.vy) * .4; const run = Math.min(3, Math.hypot(this.vx, this.vy)), wind = Math.sin(G.t * 1.7 + ax * .02) * .06 + Math.sin(G.t * 4.1) * .03;
    for (let i = 0; i < n; i++) {
      const r = lerp(this.rest[i], 74 - i * 5, this.rigid ? 0 : flare) * RAD + (this.rigid ? turn : 0); let t = Math.atan2(Math.sin(r) + this.vx * this.air, Math.cos(r) - this.vy * this.air * .6);
      if (i) t += angOf(a[i - 1] + (this.rest[i] - this.rest[i - 1]) * RAD - t) * this.lead; t += wind + Math.sin(G.t * 13 - i * 1.2) * run * .05 * (i + 1) / n; if (this.blow) t += this.blow * (i + 1) / n * (Math.sin(G.t * 1.3 - i * .8 + this.len) * .6 + Math.sin(G.t * 2.9 - i * 1.3) * .4); /* blow — ветер или вода треплют прядь волной */
      w[i] = w[i] * .76 + angOf(t - a[i]) * this.k[i]; a[i] += clamp(w[i], -.5, .5);
      { const off = angOf(a[i] - r), m = turn && !this.rigid ? off : clamp(off, this.lo, this.hi); a[i] = r + off + (m - off) * .45; if (m !== off) w[i] *= .5; }
      if (i) { const q = (this.rest[i] - this.rest[i - 1]) * RAD, d = angOf(a[i] - a[i - 1] - q), m = clamp(d, -this.bend, this.bend); a[i] += m - d; }
    }
    p[0].x = ax; p[0].y = ay; const gy = (LAND.abyss && LAND.abyss(ax) ? 9e4 : floorY(ax, ay, null)) - 1 - (this.drop || 0); for (let i = 0; i < n; i++) { p[i + 1].x = p[i].x - Math.sin(a[i]) * this.len * face; p[i + 1].y = Math.min(gy, p[i].y + Math.cos(a[i]) * this.len); }
  }
}
const CAPE = { rest: [14, 12, 9, 7, 5], k: [.2, .15, .12, .1, .085], air: .66, lead: .5, bend: .62, lo: -.3, hi: 1.6 };
const HAIR = { rest: [24, 14, 6], k: [.26, .2, .15], air: .6, lead: .4, bend: .7, lo: -.7, hi: 1.7 };
const PLUME = { rest: [155, 111, 71, 41], k: [.5, .34, .24, .18], air: .5, lead: .3, bend: .5, lo: -.9, hi: .5, rigid: true };

/* ---------- общее для всех кукол ---------- */
/* сколько секунд поза перетекает в новую */
const BLEND = { jump: .06, land: .03, climb: .03, ladder: .1, air: .035, plunge: .04, lost: .05, atk1: .06, atk2: .06, atk3: .06, atk4: .06, lunge: .06, rise: .05, counter: .05, poke: .05, smash: .06, roll: .075, hop: .055, block: .075, ward: .055, parry: .045, hurt: .03, broken: .035, riposte: .05, downed: .03, charge: .08, stun: .025, down: .03, impaled: .02, die: .05, atk: .08, folk: .17, throw: .06, move: .12, chase: .13, open: .12, swap: .06, oil: .1 };
const GAIT = { idle: 1, chase: 1, back: 1 }, FLASH = .032; /* вспышка — два кадра, дальше видно саму реакцию */
/* отклонение x со скоростью v сходит на нет за время T, как груз на тугой пружине: ни скачка, ни рывка скорости */
const subside = (x, v, T, t) => { const w = 5.5 / T; return (x + (v + w * x) * t) * Math.exp(-w * t); };
const LEGS2 = [['f1x', 'f1y', 'f1p'], ['f2x', 'f2y', 'f2p']], LEGS4 = [['h1x', 'h1y', 'h1p'], ['h2x', 'h2y', 'h2p'], ['f1x', 'f1y', 'f1p'], ['f2x', 'f2y', 'f2p']];
class Actor {
  constructor(x, look, w = 150, h = 124, ox = 70, oy = 100) {
    this.x = x; this.y = ground(x); this.vx = 0; this.face = 1; this.t = 0; this.ph = rnd(6); this.flash = 0; this.dis = 0; this.r = 8;
    this.buf = new Buf(w, h); this.cv = document.createElement('canvas'); this.ox = this.rx = ox; this.oy = this.ry = oy; this.cut = 0; this.eyes = []; this.tip = null; this.arc = [];
    if (look) { this.L = LOOK[look]; const k = this.L.k || 1; if (this.L.cape) this.cape = new Chain(4.4 * k, { ...CAPE, ...this.L.hang }); if (this.L.plume) this.plume = new Chain(4.3, PLUME); if (this.L.tails) { this.tails = this.L.tails.map(t => new Chain(t.len * k, { ...HAIR, ...t })); this.roots = this.L.tails.map(() => [ox, oy - 30 * k]); } this.neck = [ox - 3, oy - 24 * k]; this.crest = [ox, oy - 40 * k]; }
  }
  /* rx и ry — где на холсте точка опоры: рядом с ox и oy, но с дробью */
  wx(lx) { return this.x + (lx - this.rx) * this.face; } wy(ly) { return this.y + ly - this.ry; }
  simCloth(dt) { if (this.jk) { this.jt += dt; if (this.jt > .45) this.jk = 0; } const a = (this.turn || 0) * RAD; const f = this.flare ? this.face * (this.lastP.flip ? -1 : 1) : this.face; if (this.cape) this.cape.step(this.wx(this.neck[0]), this.wy(this.neck[1]), f, a, dt, this.flare || 0); if (this.plume) this.plume.step(this.wx(this.crest[0]), this.wy(this.crest[1]), this.face, a, dt); if (this.tails) this.tails.forEach((c, i) => c.step(this.wx(this.roots[i][0]), this.wy(this.roots[i][1]), f, a * (this.L.tails[i].turn ?? 0), dt)); if (this.L && this.L.chain) flailStep(this, dt); }
  /* Новое движение начинается с последней показанной позы и с её скорости: разница между ними гаснет сама,
     поэтому тело не дёргается, а доносит начатое. key — что считать новым движением */
  flow(p, key, mixer, dur) {
    /* сталь встретилась: пока мир стоит, тело держит позу касания, потом движение начинается с неё */
    if (this.lock) { if (G.stop > 0) { p = Object.assign({}, this.lock); this.was = this.shown = this.lock; this.shownT = this.wasT = G.ft; this.fk = 'lock'; return p; } this.lock = null; }
    if (this.fk !== key) {
      const s = this.shown && G.ft - this.shownT < .12 ? this.shown : null, was = this.was; this.fk = key; this.f0 = G.ft - 1 / 60; this.fd = dur; this.from = this.ease_ = null;
      if (s && mixer === flowPose) { const E = this.ease_ = {}, T = dur + 1 / 60, dt = Math.max(1 / 60, this.shownT - (this.wasT ?? 0)); for (const k in s) { if (typeof s[k] !== 'number' || typeof p[k] !== 'number') continue; let x = s[k] - p[k], v = was && typeof was[k] === 'number' && dt < .05 ? (s[k] - was[k]) / dt : 0; if (TURNS[k]) { x = ((x % 360) + 540) % 360 - 180; if (Math.abs(v) > 900) v = Math.sign(v) * 900; } if (Math.abs(x) < .01 && Math.abs(v) < 1) continue; if (x * v > 0) v *= .5; E[k] = [x, v, T]; } }
      else this.from = s;
    }
    const t = G.ft - this.f0;
    if (this.ease_) { let on = false; p = Object.assign({}, p); for (const k in this.ease_) { const [x, v, T] = this.ease_[k]; if (t >= T * 1.5 || p[k] === undefined) continue; on = true; p[k] += subside(x, v, T, t); } if (!on) this.ease_ = null; }
    else if (this.from) { const u = t / (this.fd + 1 / 60); if (u >= 1) this.from = null; else p = mixer(this.from, p, easeOut(u)); }
    if (this.shownT !== G.ft) { this.was = this.shown; this.wasT = this.shownT; } this.shown = p; this.shownT = G.ft; return p;
  }
  /* отдача: тело отбрасывает сразу, пружина возвращает. Атаку это не прерывает */
  jolt(dir, k, cut = 0) { this.steelHit = null; this.jd = dir; this.jk = k; this.jt = 0; this.jc = cut; }
  joltNow() { return this.jk ? this.jk * this.jd * this.face * Math.exp(-this.jt * 10) * Math.cos(this.jt * 22) : 0; }
  /* голова держится на шее пружиной: рывок тела она догоняет, на остановке кивает. Угол меняется ступенью, без дрожи */
  spring(ax, ay, reset, m = 3) {
    const dt = clamp(G.ft - (this.nkT ?? 0), 0, .05), q = this.nk; this.nkT = G.ft;
    if (!q || q.f !== this.face || reset || Math.abs(ax - q.ax) > 30 || !dt) { if (!q || dt) this.nk = { f: this.face, ax, ay, x: ax, y: ay, vx: 0, vy: 0, n: q ? q.n : 0 }; }
    else { const n = Math.ceil(dt / .008), h = dt / n, ux = (ax - q.ax) / dt, uy = (ay - q.ay) / dt; for (let i = 1; i <= n; i++) { const X = lerp(q.ax, ax, i / n), Y = lerp(q.ay, ay, i / n); q.vx += (-900 * (q.x - X) - 30 * (q.vx - ux)) * h; q.vy += (-1100 * (q.y - Y) - 34 * (q.vy - uy)) * h; q.x += q.vx * h; q.y += q.vy * h; } q.x = ax + clamp(q.x - ax, -m, m); q.y = ay + clamp(q.y - ay, -m * .7, m * .7); q.ax = ax; q.ay = ay; }
    const N = this.nk; return [clamp(N.x - ax, -m, m), clamp(N.y - ay, -m * .7, m * .7), N]; /* мир на миг замер, а поза сменилась: пружина не растягивается */
  }
  /* угол головы меняется ступенью и с запасом, чтобы не дрожал на границе */
  steady(N, a, s = 4) { if (Math.abs(a - N.n) > s * .68) N.n = rn(a / s) * s; return N.n; }
  neckSpring(p) {
    const k = this.L.k || 1, r = Math.sqrt(k), [ox, oy, N] = this.spring(this.x * this.face + (p.hx + p.ln * .9) * k, this.y + (p.hy * .8 + p.hdy * .2) * k, p.rot, 3 * r);
    p.hdx += ox * .55 / k; p.hdy += oy * .5 / k; p.nod = this.steady(N, (p.nod || 0) + (ox * 5 + oy * 2) / r, k > 1.6 ? 1 : 4);
  }
  /* Ступня, стоящая на земле, стоит в мире: тело уходит вперёд, а она остаётся. Когда не дотянуться — короткий шаг вдогонку */
  plantFeet(p, F, legs = LEGS2) {
    const k = this.L ? this.L.k || 1 : this.k || 1, free = !!(p.stepping || p.rot || this.lift || this.air || this.state === 'climb' || this.state === 'ladder' || p.spinning || p.tuck), dt = clamp(G.ft - (this.ftT ?? 0), 0, .05), S = this.ft2 || (this.ft2 = legs.map(() => ({}))); this.ftT = G.ft; this.firm = !free;
    for (let i = 0; i < legs.length; i++) {
      const [X, Y, Q] = legs[i], f = S[i], to = this.x + F * p[X] * k;
      if (free || f.F !== F || f.x === undefined || Math.abs(to - f.x) > 34 * Math.sqrt(k)) { f.F = F; f.x = to; f.go = 0; f.off = 0; f.up = p[Y]; continue; }
      if (p[Y] < -.7) { if (f.up >= -.7) f.off = f.x - to; f.off *= Math.exp(-14 * dt); f.x = to + f.off; f.go = 0; } /* ногу несёт само движение */
      else if (f.go) { f.t += dt / f.T; const u = Math.min(1, f.t), e = smooth(u); f.x = lerp(f.x0, to, e); p[Y] -= Math.sin(u * Math.PI) * f.h; p[Q] += Math.sin(u * TAU) * -.55; if (u >= 1) { f.go = 0; if (this.thump) this.thump(f.x); } }
      else { const d = Math.abs(to - f.x) / k, other = S[i ^ 1]; if (d > (i & 1 ? 5 : 3.4) && !(other.go && other.t < .45)) { f.go = 1; f.t = 0; f.x0 = f.x; f.T = clamp(.075 + d * .008, .09, .17) * (this.slow || 1); f.h = clamp(1.2 + d * .2, 1.6, 4); } else { const s = (f.x - to) * F / k; if (s < -2) p[Q] = Math.min(p[Q], (s + 2) * .16); } }
      f.up = p[Y]; p[X] = (f.x - this.x) * F / k;
    }
  }
  loc(ch) { return ch && ch.p.map(q => ({ x: this.rx + (q.x - this.x) * this.face, y: this.ry + q.y - this.y })); }
  /* Фигура плывёт по долям клетки, а ступня, стоящая на земле, должна стоять. Поэтому низ рисуется ещё раз,
     уже по клеткам мира: cut — строка, ниже которой виден он. draw(холст, строка земли, поза, ткань) рисует фигуру */
  stand(p, k, foot, legs, sim, draw) {
    this.cut = 0; const F = this.face, fx = (this.x - rn(this.x)) * F, fy = this.y - rn(this.y), sx = this.ox - this.rx + fx, sy = this.oy - this.ry + fy; if (!this.firm || this.dis > 0 || V.q < 2 || Math.abs(sx) + Math.abs(sy) < .02) return;
    if (!this.low) { this.lowY = Math.ceil(foot * k) + 9; this.low = new Buf(this.buf.w, this.lowY + this.buf.h - this.oy); this.lowCv = document.createElement('canvas'); }
    const up = this.lowY - this.oy + sy, at = u => p.tread ? p.tread(u) : 0, q = { ...p, sub: fx, low: u => p.low(u - fx) + fy, tread: p.tread && (u => p.tread(u - fx) + fy), hold: p.hold && p.hold.map(v => v + fx) }, move = c => c && c.map(o => ({ x: o.x + sx, y: o.y + up }));
    for (const n of ['smear', 'smear2']) if (p[n]) q[n] = { ...p[n], floor: p[n].floor + up, pts: p[n].pts && p[n].pts.map(o => [o[0] + sx, o[1] + up, ...o.slice(2)]) };
    for (const n of ['flail', 'comet']) if (p[n]) q[n] = move(p[n]);
    const s = {}; for (const n in sim) s[n] = n === 'tails' ? sim[n] && sim[n].map(move) : move(sim[n]); draw(this.low.clear(), this.lowY, q, s); this.tone(this.low); this.low.canvas(this.lowCv);
    this.cut = Math.max(2 - this.lowY, Math.floor(Math.min(0, ...legs.map(n => at(p[n] * k))) + fy) - rn(foot * k));
  }
  /* опора под каждой ступнёй: на ступенях и склонах ноги стоят на разной высоте, у края уступа — на самой кромке */
  foothold(p, F) {
    p.tread = p.hold = null; if (p.rot || this.lift || this.air || this.state === 'climb' || this.state === 'ladder') return; const l = this === P ? ledgeAt(this.x, this.y) : this.ledge;
    if (l) { const a = (l.x0 - LIP - this.x) * F, b = (l.x1 + LIP - this.x) * F; p.hold = [Math.min(a, b) + 3, Math.max(a, b) - 4]; if (l.tread) p.tread = u => clamp(-l.tread(clamp(this.x + u * F, l.x0, l.x1)) - this.y, -7, 7); } else if (Math.abs(ground(this.x) - this.y) < 1) p.tread = u => clamp(-treadAt(this.x + u * F) - this.y, -7, 7);
  }
  /* путь хвата в мире, по нему тянется след лезвия */
  trailIn(p) { const at = A => A.map(q => [this.rx + (q[0] - this.x) * this.face + .5, this.ry + q[1] - this.y + .5, this.face > 0 ? q[2] : Math.PI - q[2], q[3], q[4]]); if (p.smear) p.smear.pts = at(this.arc); else this.arc = this.arc.slice(-1); if (p.smear2) p.smear2.pts = at(this.arcL || []); else if (this.arcL) this.arcL = this.arcL.slice(-1); }
  trailOut(m) { const put = (A, h, a, l) => { if (A.length && A[A.length - 1][3] >= G.ft) A.pop(); A.push([this.wx(h[0]), this.wy(h[1]), this.face > 0 ? a : Math.PI - a, G.ft, l]); if (A.length > 14) A.shift(); }; if (m.wa !== undefined) put(this.arc, m.hand, m.wa, m.wl); if (m.oa !== undefined) put(this.arcL || (this.arcL = []), m.hand2, m.oa, m.ol ?? 1); }
  paint(p, key) {
    p = this.flow(p, key || this.state + (this.atk ? this.atk.anim : '') + (GAIT[this.state] && Math.abs(this.vx) > 5 ? 'w' : ''), flowPose, (BLEND[this.state] || .1) * (this.slow || 1)); const j = this.joltNow(); if (j) p = joltPose(p, j, this.jc); if (this.itch > 0) p = itchPose(p, this.itch);
    /* разворот: на миг тело встаёт прямо, ноги сходятся */
    if (this.pf !== this.face) { if (this.pf) this.turnT = G.ft; this.pf = this.face; } const u = 1 - (G.ft - (this.turnT ?? -9)) / (.1 * (this.slow || 1)); if (u > 0 && u <= 1) p = turnPose(p, u);
    p = Object.assign({}, p); const back = p.flip ? -1 : 1, ox = this.ox, mir = a => a && [2 * ox - a[0], a[1]]; /* в вихре фигура бывает повёрнута спиной к ходу: рисуется отражённой */
    if (this === P && this.steelGrip) p = steelGripPose(p);
    if (this.steelHit) steelPose(this, p);
    const F = this.face * back; p.low = u => (this.floor ? this.floor(this.x + u * F) : ground(this.x + u * F)) - this.y; this.plantFeet(p, F); this.neckSpring(p); this.foothold(p, F); this.turn = p.rot || 0; this.flare = p.spinning ? .8 : 0; this.lastP = p;
    { const [dx, dy] = p.rot || back < 0 ? [0, 0] : headPhase(p, this.L); this.rx = ox + dx; this.ry = this.oy + dy; if (p.smear) p.smear.floor += dy; if (p.smear2) p.smear2.floor += dy; }
    if (!this.sewn && (this.cape || this.tails || this.plume)) { this.sewn = true; const m = (this.L.draw || drawHuman)(this.buf.clear(), this.rx, this.ry, p, this.L, null); this.neck = m.neck; this.crest = m.crest; this.roots = m.tails; for (const c of [this.cape, this.plume, ...(this.tails || [])]) if (c) c.on = false; this.simCloth(1 / 60); }
    const sim = { cape: this.loc(this.cape), plume: this.loc(this.plume), tails: this.tails && this.tails.map(c => this.loc(c)) }; if (back < 0) for (const n in sim) if (sim[n]) { const f = q => ({ x: 2 * ox - q.x, y: q.y }); sim[n] = n === 'tails' ? sim[n].map(c => c.map(f)) : sim[n].map(f); }
    this.trailIn(p); this.rigging?.(p); /* цепь и шар висят в мире, а рисуются вместе с телом */ const draw = this.L.draw || drawHuman, m = draw(this.buf.clear(), this.rx, this.ry, p, this.L, sim);
    this.steelRig = m.bone; /* грудь и локоть с уже решённым сгибом, до отражения */
    if (back < 0) { this.buf.mirror(ox); for (const n of ['tip', 'hand', 'hand2', 'neck', 'crest', 'head']) m[n] = mir(m[n]); m.eyes = []; m.wa = Math.PI - m.wa; }
    if (back < 0) m.tails = m.tails.map(mir); this.neck = m.neck; this.crest = m.crest; this.roots = m.tails; this.tip = m.tip; this.tip2 = m.hand2 && this.L.off ? [m.hand2[0] + Math.cos(m.oa) * WEAPON[this.L.off].len * (this.L.wk || 1) * (m.ol ?? 1), m.hand2[1] + Math.sin(m.oa) * WEAPON[this.L.off].len * (this.L.wk || 1) * (m.ol ?? 1)] : null; this.hand = m.hand; this.hand2 = m.hand2; this.head = m.head; if (m.heart) this.heartAt = m.heart; this.eyes = p.rear ? [] : m.eyes; this.wa = m.wa; this.bladeK = m.wl ?? 1; this.trailOut(m); this.finish();
    this.stand(p, this.L.k || 1, 5.4, ['f1x', 'f2x'], sim, (b, y, q, s) => draw(b, ox, y, q, this.L, s));
  }
  /* контур и вспышка */
  tone(b) {
    b.outline(EDGE);
    if (this.flash <= 0) return;
    // Сохраняем рисунок кольчуги и лица за следом оружия.
    const m = this.steelHit?.material;
    const c = m === 'armor' ? rgb(203, 234, 255) : rgb(255, 246, 222);
    const k = G.calm ? .27 : this.boss ? .34 : m ? (m === 'armor' ? .34 : .42) : .64;
    b.map(p => mix(p, c, k));
  }
  finish() {
    const b = this.buf; this.tone(b);
    if (this.dis > 0) { const k = this.dis; b.map((c, x, y) => { const h = hash2(x >> 1, y >> 1, 5) * .7 + (1 - y / b.h) * .3 * .9; return h < k ? 0 : h < k + .07 ? C.ember[2] : h < k + .13 ? C.ember[0] : mix(c, C.ash[0], Math.min(1, k * 2)); }); }
    this.sift?.(b); /* готовый рисунок ещё может унести ветром */
    b.canvas(this.cv);
  }
}

