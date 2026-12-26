'use strict';
/* Мёртвое озеро. Гладь уходит вдаль, а спереди вода видна в разрезе до самого дна: там стоят утонувшие и открывают глаза, когда над ними идёт ладья.
   Ладья возит с берега на берег; за борт цепляются. Под серединой лежит то, что паромщик просит не будить. */

const WATERH = 40, BEDH = F4 - 80, LAKEX = [520, 1440], DOCK = [562, 1398], DECKH = F4 + 2, BOATW = 44, WYRMX = 982;
const MERE = { x: DOCK[1], dx: 0, side: 1, to: 1, s: 'moor', v: 0, t: 0, bob: 0, ph: 0, foot: DOCK[1] - 40, amp: 0, sway: 0, rings: [], bub: [], trip: 0, plan: [], wet: 0, wide: 0, done: {} };
const DEEPC = ramp('#04090d #071118 #0b1a23 #112631 #193642 #244854 #355f69 #4c7c84'), GLASS = [rgb(66, 128, 134, 70), rgb(44, 100, 110, 92), rgb(30, 78, 90, 112), rgb(20, 58, 72, 132), rgb(14, 42, 55, 152), rgb(9, 29, 40, 172)];

/* ---------- волна ---------- */
const swell = x => { const t = G.t; let y = Math.sin(x / 23 + t * 1.15) * .8 + Math.sin(x / 8.3 - t * 1.9) * .4 + MERE.amp * (Math.sin(x / 41 - t * 2.3) * 2.1 + Math.sin(x / 17 + t * 3.1) * .8); for (const r of MERE.rings) { const d = Math.abs(x - r.x) - r.t * 76; if (Math.abs(d) < 34) y += r.a * Math.cos(d / 4.6) * Math.exp(-d * d / 190 - r.t * 1.7); } return y; };
/* всплеск: брызги, круг по воде, пузыри */
function plop(x, a = 1, voice = 'plash') { MERE.rings.push({ x, t: 0, a: 2.6 * a }); if (MERE.rings.length > 14) MERE.rings.shift(); snd(voice, x, .5 + a * .5); for (let i = 0; i < 9 * a; i++) part(x + rnd(-7, 7), -WATERH - 1, rnd(-46, 46) * (.5 + a * .5), rnd(-150, -40) * (.4 + a * .5), rnd(.3, .8), pick(C.water), { g: 420, floor: false, s: Math.random() < .3 ? 2 : 1 }); }
const bubbles = (x, h, n, w = 6) => { for (let i = 0; i < n && MERE.bub.length < 90; i++) MERE.bub.push({ x: x + rnd(-w, w), h: h + rnd(-4, 4), v: rnd(18, 44), r: Math.random() < .3 ? 2 : 1, p: rnd(6) }); };

/* ---------- кто стоит на дне ---------- */
/* те же мертвецы, что и наверху, на том же живом скелете; вода поднимает им волосы и руки */
const D_FLOAT = pose({ ln: 3, hx: 0, hy: 1, hdx: .6, hdy: .4, nod: 10, ax: 7, ay: 9, ab: 4, bx: 11, by: 7, bb: 4, op1: 1, op2: 1, f1x: 3, f2x: -3, f2p: .3 }), D_REACH = pose({ ln: -3, hx: 0, hy: -1.4, hdx: -.4, hdy: -.6, nod: -27, ax: 6, ay: -14, ab: -3, bx: 11, by: -12, bb: -3, op1: 1, op2: 1, jaw: .5, f1x: 2, f1p: .5, f2x: -4, f2p: .7 });
const afloat = a => { if (a.tails) for (const c of a.tails) { c.rest = c.rest.map((r, i) => 96 + i * 20); c.lo = -1; c.hi = 1; c.blow = .45; c.air = .8; } if (a.cape) { a.cape.rest = a.cape.rest.map((r, i) => 34 + i * 9); a.cape.blow = .3; } return a; };
class Drown extends Actor {
  constructor(x, look, face, i) { super(x, look, 140, 128, 66, 104); this.y = -BEDH; this.face = face; this.i = i; this.wake = 0; this.air = true; this.off = 0; afloat(this); }
  floor() { return -BEDH; }
  draw() {
    const t = G.t * .8 + this.i * 2.3, k = smooth(this.wake), p = mixPose(D_FLOAT, D_REACH, k), s = Math.sin(t), c = Math.sin(t * .63 + 1); p.stepping = true; p.bare = p.noShield = true; p.ln += s * 2.6; p.hx += s * 1.3 + c * .6; p.hy += c * .7; p.hdx += Math.sin(t - .6) * .7; p.nod += Math.sin(t - .8) * 5; p.ax += Math.sin(t - .5) * 2.2; p.ay += c * 2.4; p.bx += Math.sin(t - .9) * 2.4; p.by += Math.sin(t * .8 + 2) * 2.6;
    p.f1y = -Math.max(0, c) * 1.2 * (1 - k) - k * 2; p.lid = k > .22 ? 1 : 0; this.paint(p, 'float'); if (k <= .22) this.eyes = [];
  }
}
/* где стоят: у середины пусто — рядом с тем, что там лежит, не стоит никто */
const HOST = [[608, 'draugrMane', 1], [656, 'draugrBand', -1], [702, 'draugr2', 1], [756, 'draugrOld', 1], [806, 'draugr', -1], [1150, 'draugrRed', 1], [1196, 'draugr', -1], [1246, 'draugr2', -1], [1292, 'draugrMane', 1], [1338, 'draugrBand', -1]];
let DROWNS = null; const drowns = () => DROWNS || (DROWNS = HOST.map(([x, l, f], i) => new Drown(x, l, f, i)));

/* ---------- тот, кто хватается за борт ---------- */
const M_HOLD = { ln: 5, hx: 0, hy: 0, hdx: 1.4, hdy: 0, nod: -6, ax: 9, ay: -3, ab: -4, bx: 3, by: -3, bb: 4, op1: 0, op2: 0, f1x: 2, f1p: .5, f2x: -3, f2p: .7 };
Object.assign(ANIM, {
  mSwim: [K(0, { ln: 8, nod: -20, ax: 8, ay: -15, ab: -3, bx: 13, by: -13, bb: -3, op1: 1, op2: 1, f1x: 2, f1y: -2, f1p: .9, f2x: -5, f2y: 0, f2p: .8 }), K(.3, { ln: 12, nod: -24, ax: 13, ay: -8, ab: 4, bx: 9, by: -15, bb: -3, op1: 1, op2: 1, f1x: -4, f1y: 0, f1p: .8, f2x: 1, f2y: -3, f2p: 1 }), K(.6, { ln: 8, nod: -20, ax: 8, ay: -15, ab: -3, bx: 13, by: -13, bb: -3, op1: 1, op2: 1, f1x: 2, f1y: -2, f1p: .9, f2x: -5, f2y: 0, f2p: .8 })],
  mHold: [K(0, M_HOLD), K(.7, { ...M_HOLD, hy: 1.6, nod: 2, jaw: .3 }), K(1.4, { ...M_HOLD, hy: -.6, nod: -10 }), K(2, M_HOLD)],
  mSwipe: [K(0, M_HOLD), K(.2, { ...M_HOLD, ln: 2, hy: -3, nod: -8, ax: 2, ay: -12, ab: -5, op1: 1, jaw: .4 }), K(.42, { ...M_HOLD, ln: -4, hy: -7, nod: -16, ax: -7, ay: -16, ab: -5, op1: 1, jaw: 1 }), K(.7, { ...M_HOLD, ln: -6, hy: -8, nod: -18, ax: -9, ay: -16, ab: -5, op1: 1, jaw: 1 }), K(.8, { ...M_HOLD, ln: 18, hx: 4, hy: -5, hdx: 3, nod: 12, ax: 18, ay: 2, ab: 2, op1: 1, jaw: .7 }, whip), K(.98, { ...M_HOLD, ln: 20, hx: 3, hy: -3, hdx: 3, hdy: 1, nod: 16, ax: 14, ay: 6, ab: 3, op1: .7, jaw: .3 }, easeOut), K(1.36, M_HOLD)],
  mDrop: [K(0, { ln: -8, nod: -24, jaw: 1, ax: 8, ay: -13, ab: -4, bx: 12, by: -12, bb: -4, op1: 1, op2: 1, f1x: 3, f2x: -3 }), K(.3, { ln: -16, nod: -34, jaw: 1, ax: 12, ay: -14, ab: -3, bx: 9, by: -15, bb: -3, op1: 1, op2: 1, f1x: 6, f1y: -3, f1p: -.6, f2x: 2, f2y: -2, f2p: -.4 }), K(1.2, { ln: -10, nod: -22, jaw: .4, ax: 10, ay: -11, ab: -3, bx: 12, by: -10, bb: -3, op1: 1, op2: 1, f1x: 7, f1y: -5, f1p: -.5, f2x: 3, f2y: -3, f2p: -.3 })],
});
const MD_SWIPE = { anim: 'mSwipe', near: 60, from: .76, to: .88, glint: .34, reach: 38, back: -17, dmg: 13, stam: 24, push: 60, low: true, cut: 14, link: 9 }, GRIPY = 26; /* на сколько он ниже палубы, когда держится за борт */
class Clinger extends Wild {
  constructor(d, u, o = {}) {
    super('cling', d.x, d.L === LOOK.draugr2 ? 'draugr2' : HOST[d.i][1], { hpMax: 26, souls: 14, speed: 0, poiseMax: 3, r: 9, mid: 26, voice: 'gurgle', deathVoice: 'gurgle', ...o }); this.d = d; this.u = u; this.noname = true; this.ledge = null; this.lo = 0; this.hi = 9999; this.dep = { x: d.x, y: d.y }; this.face = Math.sign(MERE.x + u - d.x) || 1; this.set('swim'); this.aware = true; this.fore = true; this.air = true; this.n = 0; this.y = d.y; this.lift = d.y + DECKH; d.off = 1; afloat(this); bubbles(this.x, BEDH + 20, 8);
  }
  floor() { return -DECKH - MERE.bob; } side() { } called() { } alarm() { } sees() { return true; } far() { return P.air ? false : this.dist() > 90; }
  fell(dir) { this.vx = 0; this.let(); } parried() { super.parried(); this.vx = 0; }
  /* руки сорвались */
  let() { if (this.state === 'drop' || this.dead) return; this.set('drop'); plop(this.x, 1.2, 'splash'); bubbles(this.x, 20, 14); }
  hurt(o) { if (this.state === 'swim' || this.state === 'drop') return 'none'; return super.hurt({ ...o, poise: Math.max(o.poise || 0, 4), fell: false }); }
  die(o) { super.die(o); this.vx = this.vz = this.alt = 0; this.sinkV = 8; this.set('die'); plop(this.x, 1.5, 'splash'); bubbles(this.x, 26, 20, 9); }
  update(dt) {
    const s = this.state, M = MERE, x = M.x + this.u; this.base(dt); this.vx = 0; if (this.d.off) this.d.back = 0;
    if (this.dead || s === 'drop') { this.sinkV = Math.min(70, (this.sinkV || 0) + 90 * dt); this.lift += this.sinkV * dt; if (s === 'drop' && this.lift > 74) { this.gone = true; this.d.off = 0; this.d.wake = 0; } if (Math.random() < dt * 14) bubbles(this.x, -this.y + 30, 1); return; }
    if (s === 'swim') { const T = 1.25, u = Math.min(1, this.t / T), e = u * u * (3 - 2 * u); this.x = lerp(this.dep.x, x, e) + Math.sin(u * Math.PI) * 6 * this.face; this.lift = lerp(this.dep.y + DECKH, GRIPY, e); this.y = this.floor() + this.lift; if (Math.random() < dt * 22) bubbles(this.x, -this.y + 40, 1); if (!this.up && u > .8) { this.up = 1; plop(this.x, 1.1, 'splash'); } if (u >= 1) { this.set('chase'); this.cool = rnd(.25, .5); snd('knock', this.x, .8); snd('gurgle', this.x); shake(.8); } return; }
    this.x = x; this.lift = GRIPY; this.y = this.floor() + GRIPY; if (M.wide > .3 && s !== 'atk') { this.let(); return; } if (this.limp(dt)) { this.x = x; return; }
    if (s === 'chase') { this.face = this.toP(); if (this.t > 3.4 && this.n > 1 || M.s === 'moor') { this.let(); return; } if (this.cool <= 0 && this.dist() < 70 && P.state !== 'die' && token(this)) { this.n++; this.begin(MD_SWIPE); } }
    else if (s === 'atk') { this.attackTick(this.atk); this.vx = 0; if (this.state !== 'atk') return; if (this.t > .76 && !this.thud) { this.thud = 1; snd('knock', this.x + this.face * 20); shake(1.2); } if (this.over()) { this.thud = 0; this.cool = rnd(.7, 1.2); this.set('chase'); } }
  }
  limpKey() { return this.dead ? 'die' : super.limpKey(); }
  draw() {
    if (this.apart) return; const s = this.state; let p; const G1 = [8, -DECKH - 8 - MERE.bob - this.y], hold = Math.min(1, s === 'swim' ? 0 : 1);
    if (this.dead || s === 'drop') p = sample('mDrop', this.t); else if (s === 'swim') p = sample('mSwim', this.t, true); else if (s === 'atk') { p = sample('mSwipe', this.t); } else if (s === 'hurt' || s === 'stun') { p = { ...M_HOLD, ln: -10, nod: -22, jaw: 1 }; p = Object.assign(sample('mHold', 0), p); } else p = sample('mHold', this.t, true);
    if (hold && !this.dead && s !== 'drop') { p.gk = 1; p.g2x = -6; p.g2y = G1[1]; if (s !== 'atk' || this.t < .06 || this.t > 1.3) { p.g1x = G1[0]; p.g1y = G1[1]; } } p.stepping = true; p.bare = p.noShield = true; this.paint(p, s === 'atk' ? 'atkS' : s); if (this.dead) this.eyes = [];
  }
}

/* ---------- паромщик ---------- */
headArt('ferry', [
  '.....IIJJ......',
  '...HIIIIJJJ....',
  '..HIIIIIIJJJ...',
  '.HIIIIIIIIJJJ..',
  '.HIIIkkkkkkIJ..',
  'HHIIkkTTTTTkJ..',
  'HHIIkTTtttttk..',
  'HHIkTkkktkkkt..',
  'HHIkTkwwtkwwt..',
  'HHIkTkwwtkwwt..',
  'HHIkTTkkttkkt..',
  'HHIIkTTtkttt...',
  '.HHIkkTktktk...',
  '.HHIIkkTtTt....',
  '..HHIIkkkk.....',
  '...HHIII.......',
], { ...DEAD, w: EYE_DEAD, k: HEADPAL.k, H: hex('#0c141c'), I: hex('#1c2c38'), J: hex('#34495a'), t: hex('#d9d0b0'), T: hex('#97906f') }, [12, 6, 11]);
const FERRYR = ramp('#0a1118 #14202a #21323f #344a59 #4d6676'), WEED = ramp('#16241a #274031 #42644a #6a8c62');
LOOK.ferry = { k: 1.08, head: 'ferry', headY: 4, torso: cloth(three(FERRYR)), sleeve: three(FERRYR), legs: three(FERRYR, 0), boots: three(FERRYR, 0), belt: [hex('#1d130c'), hex('#8a8468')], skin: BONEHAND, cape: three(FERRYR, 0), capeW: 8.8, hang: { rest: [10, 9, 8, 6, 4] }, w: 6.4, arm: 2.4, seed: 61,
  tails: [{ at: 'chest', x: 3.4, y: 2, len: 3.4, c: WEED.slice(0, 3), w: [1.4, .7], rest: [4, 2, 0], z: 'front', air: .5, lead: .4, lo: -.6, hi: 1.1, bend: .5 }, { at: 'chest', x: -3, y: 3, len: 4, c: WEED.slice(1), w: [1.2, .6], rest: [8, 4, 0], z: 'front', air: .5, lead: .4, lo: -.6, hi: 1.1, bend: .5 }],
  fx: { limb: bellSleeve(FERRYR, hex('#5f7884')), chest(b, q) {
    const { cx, cy, hx, hy, w } = q, R = FERRYR, at = gown(b, q, R, { w0: .96, w1: 9.4, lift: 1, lines: [-.62, -.16, .32, .78] }); seam(b, at, .96, -.92, .92, R[0]); seam(b, at, .9, -.9, .9, hex('#5f7884')); /* по подолу — тина */
    for (const [u, l, s] of [[-.7, 5, 0], [-.3, 8, 1], [.12, 4, 2], [.5, 7, 0], [.84, 5, 1]]) { const p = at(u, .9); b.rect(p[0], p[1] - l + 2, 2, l, WEED[1]); b.rect(p[0] + 1, p[1] - l + 2, 1, l, WEED[2 + (s & 1)]); }
    b.rect(hx - w * .95, hy - 2, rn(w * 1.9), 2, hex('#2e2416')); b.rect(hx - w * .95, hy - 2, rn(w * 1.9), 1, hex('#8a7448')); for (const [x, l] of [[w * .1, 9], [w * .34, 6]]) { b.rect(hx + x, hy, 2, l, hex('#8a7448')); b.rect(hx + x + 1, hy, 1, l, hex('#4c3e24')); }
    /* монеты на шнуре: плата за перевоз */
    for (let i = 0; i < 5; i++) { const u = i / 4, x = cx + lerp(-w * .7, w * .86, u), y = cy + 3 + Math.sin(u * Math.PI) * 5; b.rect(x - 1, y, 3, 3, hex('#6d4d1c')); b.rect(x, y, 2, 2, hex('#d8a94c')); }
  } } };
const F_STAND = pose({ ln: 3, hx: 0, hy: 1, hdx: 1, hdy: .6, nod: 4, ax: 10, ay: 2, ab: 4, bx: 9, by: 8, bb: 4, wa: -90, f1x: 5, f2x: -5 });
const FERRYTALK = {
  first: ['Садись ровно. И не шуми: они спят чутко.', 'Плата вперёд. Шучу. Мёртвым незачем.', 'Тебя везти или утопить? Привычка, извини.'],
  back: ['Обратно? Обратно обычно не просятся.', 'Опять ты. Уже почти постоянный гость.', 'На тот берег. Знаю, знаю.'],
  mid: ['Не смотри вниз.', 'Тише. Дышать можно. Медленно.'], orm1: ['Не дёргайся. Он близорукий.', 'Опять принюхивается.'], orm2: ['Опять он. С подарком.'], orm3: ['Двести лет ходит к моей носовой.', 'Смотри, как глядит. На доску.'], orm4: ['Говорил я ему: она дубовая.', 'А она ни слова. Кремень, а не дуб.'], gift: ['Это не тебе. Но она не против.'], yawn: ['Зевает. Значит, признал.', 'И так двести лет. Каждый раз — как в первый.'], ormhit: ['Ты чего? Он же здоровался.', 'Обиделся. Неделю пузыри пускать будет.'], after: ['Это было не дно.', 'Видишь? Даже мёртвые туда не лезут.'],
  hands: ['Руки за борт не высовывать. Это я им.', 'Бей по пальцам!', 'Они не злые. Просто скучно лежать.'], land: ['Приехали. На чай не беру — некуда лить.', 'Берег. Смотри под ноги, не вверх.', 'Дальше сам. Я только вожу.'], wet: ['Выловил. В другой раз поплывёшь сам.', 'Опять мокро. Плати за сушку.', 'Говорил же: ровно сидеть.'], call: ['Иду, иду. Двести лет никуда не спешил.'],
};
const sayF = k => { const L = FERRYTALK[k], n = FERRY; if (!n) return; const i = MERE.done[k] = (MERE.done[k] ?? -1) + 1; n.bark = L[i % L.length]; n.talk = 4.6; n.cd = 9; };
let FERRY = null;
class Ferryman extends Folk {
  constructor() { super({ who: 'ferry', x: MERE.x - 35, name: 'Паромщик', side: 1, tall: 60, up: 14, mute: true, say: ['…'], win: ['Ярл уснул? Ну, теперь порыбачу.'] }); this.on = DECKH; this.slow = 1.6; this.seat = drawPole; }
  floor() { return -DECKH - MERE.bob; }
  draw() {
    const T = G.t, dt = clamp(G.ft - (this.dT ?? G.ft), 0, .05), M = MERE, sail = M.s === 'sail', go = M.to ? 1 : -1; this.dT = G.ft; const want = sail ? go : Math.sign(P.x - this.x) || 1; if (this.face !== want && G.ft - (this.turnT ?? -9) > .4) this.face = want;
    const p = { ...F_STAND }, q = poleOf(this), u = sail ? M.ph : 0, push = sail ? smooth(u / .16) * smooth((.86 - u) / .2) : 0, b = Math.sin(T * 1.6), talk = this.talk > .5 && this.g > .1; this.gz = lerp(this.gz || 0, sail ? 1 : 0, 1 - Math.exp(-6 * dt));
    p.ln += push * lerp(-3, 13, u) + this.gz * 2; p.hx += push * lerp(-1, 4, u); p.hy += push * 1.4; p.nod += b * 1.4 + push * lerp(-2, 7, u); p.sy += b * .5; p.hdy += Math.sin(T * 1.6 - .5) * .3; p.sway = Math.sin(T * .8) * .9 + push * 2; p.f1x = 6 + push * 3; p.f2x = -6 - push * 2; p.f2p = -push * .3 * u;
    p.gk = 1; p.g1x = (q.h1[0] - this.x) * this.face; p.g1y = q.h1[1] - this.y; p.g2x = (q.h2[0] - this.x) * this.face; p.g2y = q.h2[1] - this.y; if (talk) { const s = Math.sin(T * 13.1) * .55 + Math.sin(T * 7.3) * .45; p.jaw = Math.sin(T * 1.3) > -.75 ? clamp(.35 + s * .8, 0, 1) : 0; p.nod += Math.sin(T * 5.1) * 2; }
    this.paint(p, 'ferry'); this.eyes = []; for (let i = 0; i < 2; i++) { const h = this.head; if (h) addLight(this.x + this.face * (3 + i * 5), this.y - 44, 9, '#9fe6f4', .55, .16); }
  }
}
/* шест: пятка стоит на дне, верх идёт вместе с ладьёй; руки держат его там, где он сейчас проходит */
function poleOf(n) { const M = MERE, f = n.face, c = [n.x + f * 12, n.y - 29], lift = M.s === 'sail' && M.ph > .74 ? Math.sin((M.ph - .74) / .26 * Math.PI) * 16 : 0, a = [M.foot, -BEDH + 2 - lift], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1, d = [dx / l, dy / l]; return { a, d, top: [c[0] + d[0] * 32, c[1] + d[1] * 32], h1: [c[0] - d[0] * 6, c[1] - d[1] * 6], h2: [c[0] + d[0] * 7, c[1] + d[1] * 7] }; }
function drawPole(X, Y) { const n = this, q = poleOf(n), E = G.cam, x0 = X(0), y0 = Y(0), A = q.a, B = q.top, len = Math.hypot(B[0] - A[0], B[1] - A[1]); g.fillStyle = '#17100b'; const N = Math.ceil(len), step = (c, w, o) => { g.fillStyle = c; for (let i = 0; i <= N; i++) { const u = i / N; g.fillRect(PX(x0 + lerp(A[0], B[0], u) + o), PX(y0 + lerp(A[1], B[1], u)), w, 1.4); } }; step('#1a120c', 4, -1.6); step('#5e462c', 2, -.6); step('#92734a', .8, .4); }

/* ---------- ладья ---------- */
const BOATR = ramp('#0e0b09 #1c1510 #30241a #4a3827 #6b5239 #8d6f4e #ae8f68 #cfb48a'), BOATV = { w: 250, h: 146, ox: 125, oy: 110 };
const BOATO = { L: 76, H: 31, stem: 36, flat: .42, planks: 6, s: .78, up: 60, dir: -1, seed: 7, eye: hex('#ffce6a') }, boatEdge = i => 7 + (BOATO.stem + BOATO.up * .3 - BOATO.H) * Math.pow(Math.min(1, Math.abs(i) / BOATO.L), 3);
/* near — ближний борт с резьбой; без него — дальний борт изнутри, скамьи, рёбра */
const boatArt = near => made('boat' + near, () => {
  const { w, h, ox, oy } = BOATV, b = new Buf(w, h), r = BOATR, put = (x, y, k) => b.set(ox + x, oy - y, r[clamp(k, 0, 7)]);
  if (!near) { for (let i = -70; i <= 70; i++) { const t = boatEdge(i) + 5; for (let y = Math.min(0, t - 12) | 0; y < t; y++) { const f = (t - y) % 5; put(i, y, t - y < 1.6 ? 5 : f < 1 ? 0 : 2 - (y < 3 ? 1 : 0) + (hash2(i / 31 | 0, (t - y) / 5 | 0, 4) > .6 ? 1 : 0)); } if (i % 17 === 0 && Math.abs(i) < 60) for (let y = 0; y < t - 1; y++) { put(i, y, 1); put(i + 1, y, 4); } }
    for (const x of [-22, 24]) { b.rect(ox + x - 9, oy - 9, 20, 3, r[5]); b.rect(ox + x - 9, oy - 9, 20, 1, r[7]); b.rect(ox + x - 9, oy - 6, 20, 1, r[0]); b.rect(ox + x - 6, oy - 6, 3, 6, r[2]); b.rect(ox + x + 5, oy - 6, 3, 6, r[2]); } b.rect(ox - 58, oy - 2, 116, 2, r[3]); b.rect(ox - 58, oy - 2, 116, 1, r[5]);
    /* связка весла, верёвка бухтой */
    b.ellipse(ox + 38, oy - 4, 7, 4, r[1]); b.ellipse(ox + 38, oy - 5, 6, 3, hex('#8a7448')); b.ellipse(ox + 38, oy - 5, 3, 1.4, r[1]); return b.outline(EDGE).canvas(); }
  drakkar(b, ox, oy + 24, r, BOATO);
  /* по верхнему поясу бежит змей */
  for (let i = -54; i <= 54; i++) { const t = boatEdge(i), y = t - 6.4 + Math.sin(i / 4.6) * 1.4; put(i, y, 6); put(i, y - 1, 1); if (Math.abs(i % 29) === 14) put(i, y + 1, 7); }
  /* тина по ватерлинии */
  for (let i = -60; i < 60; i += 5) { const l = 3 + hash2(i, 1, 6) * 7; if (hash2(i, 2, 6) > .34) { b.rect(ox + i, oy + 7, 2, l, WEED[1]); b.rect(ox + i + 1, oy + 7, 1, l, WEED[2]); } }
  return b.outline(EDGE).canvas();
});
const lanternArt = () => made('lantern', () => { const b = new Buf(15, 20), m = HUE.iron; b.path([7, 0, 7, 4], m[2]); b.path([4, 6, 7, 3, 10, 6], m[4]); b.rect(3, 6, 9, 2, m[3]); b.rect(3, 6, 9, 1, m[5]); b.rect(4, 8, 7, 8, hex('#d9802a')); b.rect(5, 8, 5, 8, hex('#ffb84a')); b.rect(6, 10, 3, 5, hex('#fff0b8')); for (const x of [3, 7, 11]) b.rect(x, 8, 1, 8, m[1]); b.rect(3, 16, 9, 2, m[2]); b.rect(3, 16, 9, 1, m[4]); b.rect(6, 18, 3, 1, m[1]); return b.outline(EDGE).canvas(); });

/* ---------- вода: рисунок ---------- */
const deepArt = () => made('mereDeep', () => {
  const W = 640, H = 90, b = new Buf(W, H), r = DEEPC, w2 = f => x => lerp(f(x), f(x - W), smooth(x / W)), n1 = (x, y) => lerp(vnoise(x / 54, y / 12, 8), vnoise((x - W) / 54, y / 12, 8), smooth(x / W)); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) b.d[y * W + x] = r[clamp(5.6 - y / H * 5.2 + (n1(x, y) - .5) * 1.5 | 0, 0, 7)];
  /* затонувший зал: обломанные столпы, арка, цепи */
  const col = (x, h, bw, k) => { for (let y = 0; y < h; y++) for (let i = -bw; i <= bw; i++) { const e = y > h - 5 ? (hash2(i, 3, x) * 6 | 0) : 0; if (y < h - e) b.set((x + i + W) % W, H - 1 - y, r[clamp(k + (i > bw - 2 ? 1 : i < -bw + 2 ? -1 : 0) + (y % 17 === 0 ? -1 : 0), 0, 7)]); } }; for (const [x, h, bw, k] of [[40, 66, 8, 2], [96, 38, 8, 2], [214, 74, 10, 2], [300, 74, 10, 2], [390, 30, 9, 2], [470, 58, 8, 2], [556, 48, 9, 2]]) col(x, h, bw, k);
  for (let x = 204; x <= 310; x++) { const u = (x - 257) / 53, t = 16 + (1 - Math.sqrt(Math.max(0, 1 - u * u))) * 18; for (let y = 6; y < t; y++) if (vnoise(x / 6, y / 5, 5) > .16) b.set(x, y, r[y > t - 2 ? 1 : 2]); }
  for (const x of [130, 340, 430, 598]) for (let y = 0; y < 60; y++) if (y % 6 < 4) b.rect(x + Math.round(Math.sin(y / 17 + x) * 2), y, y % 12 < 6 ? 3 : 1, 1, r[2]); const lo = w2(x => 9 + fbm(x / 40, 1, 6, 2) * 15); for (let x = 0; x < W; x++) for (let y = 0, t = lo(x); y < t; y++) b.set(x, H - 1 - y, r[y > t - 2 ? 3 : 1]); return b.canvas();
});
const glassArt = () => made('mereGlass', () => { const W = 256, H = 90, b = new Buf(W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const n = lerp(vnoise(x / 40, y / 9, 3), vnoise((x - W) / 40, y / 9, 3), smooth(x / W)); b.d[y * W + x] = GLASS[clamp(y / 78 * 5.6 + (n - .5) * 1.3 | 0, 0, 5)]; } return b.canvas(); });
const causticArt = () => made('mereCaustic', () => { const W = 256, H = 46, b = new Buf(W, H), c = [rgb(150, 210, 205, 60), rgb(190, 235, 225, 96)]; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = facet(x + Math.sin(y / 5) * 3, y * 2.4, 32, 22, 12), v = 1 - y / H; if (q.e < .055 * v + .01 && hash2(x >> 2, y >> 1, 4) < v * 1.1) b.d[y * W + x] = c[y < 9 ? 1 : 0]; } return b.canvas(); });
/* отражение: строки дальнего рисунка сверху вниз наоборот, каждая чуть сдвинута волной */
function mirrorRows(c, base, yw, n, squash, a, x0, x1, off, amp, w) { for (let j = 0; j < n; j++) { const s = base - 2 - Math.round(j * squash); if (s < 0) break; g.globalAlpha = a * (1 - j / n * .7); const o = Math.sin(j * .9 - G.t * 2.1) * amp * (.4 + j / n) + Math.sin(j * .37 + G.t * 1.2) * amp * .7; for (let x = (V.w / 2 - off) % c.width - c.width; x < w; x += c.width) if (x + c.width > x0 && x < x1) g.drawImage(c, 0, s, c.width, 1, farX(x + o), yw + j, c.width, 1); } g.globalAlpha = 1; }
function mereFar(x0, x1, y0, y1, mx, eh, w, h, gy, mid) {
  const c = VIEWS.lake[0].cv, yn = farY(gy + eh - WATERH), yh = farY(gy + (eh - F4) * .2 - 21), H = yn - yh; if (H <= 0) return; const B = ['#2b434b', '#253b44', '#1f333c', '#1a2b34', '#15242d']; for (let i = 0; i < 5; i++) { const a = Math.round(H * Math.pow(i / 5, 1.5)); g.fillStyle = B[i]; g.fillRect(x0, yh + a, x1 - x0, H - a); } mirrorRows(c, 193, yh, Math.min(H, 46), 2.1, .62, x0, x1, ((mx - mid) * .14 % c.width + c.width) % c.width, 2.4, w);
  g.fillStyle = '#5f868d'; g.globalAlpha = .7; g.fillRect(x0, yh, x1 - x0, 1); for (let i = 0; i < 54; i++) { const u = hash2(i, 1, 9), k = lerp(.16, .96, u), W = 620, x = ((hash2(i, 2, 9) * W + G.t * (3 + u * 5) - mx * k) % W + W) % W, s = Math.sin(G.t * (.9 + hash2(i, 3, 9)) + i * 2.4), y = yh + 1 + H * Math.pow(u, 1.5); if (s < .1 || y > yn - 1) continue; g.globalAlpha = s * .5; g.fillStyle = u > .5 ? '#8fb6b8' : '#6d949a'; const l = Math.round(lerp(3, 24, u) * (.5 + s * .5)); for (let X = x - W; X < w; X += W) if (X + l > 0) g.fillRect(farX(X), farY(y), l, 1); } g.globalAlpha = 1;
}
function mereShips(x0, x1, y0, y1, mx, eh, w, h, gy, mid) { const c = VIEWS.lake[1].cv, yw = farY(gy + (eh - F4) * .5), yn = farY(gy + eh - WATERH), n = Math.min(26, yn - yw); if (n > 0) mirrorRows(c, 200, yw, n, 1.6, .5, x0, x1, ((mx - mid) * .42 % c.width + c.width) % c.width, 2, w); }
function mereDeep(x0, x1, y0, y1, mx, eh, w, h, gy) { const yn = farY(gy + eh - WATERH); if (yn > y1) return; const c = deepArt(), o = ((mx * .78) % c.width + c.width) % c.width; for (let x = -o; x < w; x += c.width) if (x + c.width > x0 && x < x1) g.drawImage(c, farX(x), yn); }

function drawMereBack(X, Y, w, dt, SX, SY) {
  if (!DROWNS && !level(-F4, 260)) return; const y = Y(-WATERH); if (y > V.h + 40 || Y(-BEDH) < -20) return; drawOrm(X, Y, w); g.globalAlpha = 1;
  for (const a of drowns()) { const x = SX(a.x); if (a.off || x < -60 || x > w + 60) continue; if (!a.drawnT || G.ft - a.drawnT > .02) { a.draw(); a.drawnT = G.ft; } const F = a.face; g.save(); g.translate(SX(a.x - a.rx * F), SY(a.y - a.ry)); g.scale(F, 1); g.drawImage(a.cv, 0, 0); g.restore(); if (a.wake > .3 && a.head) addLight(a.x + F * 4, a.y - 44, 26, '#7fd8ee', .7 * a.wake, .34); }
  /* дальний борт, скамьи, фонарь на носу */
  const M = MERE, bx = SX(M.x), by = SY(-DECKH - M.bob); if (bx > -120 && bx < w + 120) { g.drawImage(boatArt(''), bx - BOATV.ox, by - BOATV.oy); }
}
function drawMereFront(X, Y, w, dt, SX, SY, show, vis) {
  const M = MERE, xa = Math.max(0, X(LAKEX[0] - 3)), xb = Math.min(w, X(LAKEX[1] + 3)), yw = Y(-WATERH), yb = Y(-BEDH); if (xb <= xa || yw > V.h + 60 || yb < -20) return;
  const bx = SX(M.x), by = SY(-DECKH - M.bob), T = G.t, inb = bx > -120 && bx < w + 120;
  if (inb) { g.drawImage(boatArt('near'), bx - BOATV.ox, by - BOATV.oy); /* фонарь на шее дракона: качается */ const a = Math.sin(T * 1.7) * .1 + clamp(-M.v * M.go0 * .0016, -.16, .16) + Math.sin(T * 1.1) * .05 + M.sway * Math.sin(T * 5.4), lx = M.x - 84, ly = -DECKH - M.bob - 62; g.save(); g.translate(SX(lx), SY(ly)); g.rotate(a); g.drawImage(lanternArt(), -7, 0); g.restore(); const fl = .94 + Math.sin(T * 9) * .04 + Math.sin(T * 5.3) * .03; addLight(lx, ly + 12, 134, '#ffb45a', fl, .3); }
  for (const f of G.foes) if (f.fore && !f.apart && Math.abs(X(f.x) - w / 2) < w / 2 + 60 && show(f)) vis.push(f);
  /* толща: темнеет ко дну, по верхней трети бегают блики. Берег её обрезает */
  g.save(); g.beginPath(); g.moveTo(X(LAKEX[0] - 3), yw - 6); g.lineTo(X(LAKEX[0] + 7), yw + 1); g.lineTo(X(LAKEX[0] + 73), yb + 1); g.lineTo(X(LAKEX[1] - 73), yb + 1); g.lineTo(X(LAKEX[1] - 7), yw + 1); g.lineTo(X(LAKEX[1] + 3), yw - 6); g.closePath(); g.clip();
  const tile = (c, k, v, dy, a) => { const o = (((G.cam.x * k + T * v) % c.width) + c.width) % c.width; g.globalAlpha = a; for (let x = -o; x < w; x += c.width) g.drawImage(c, farX(x), yw + dy); g.globalAlpha = 1; }; { const c = glassArt(), o = ((G.cam.x % 256) + 256) % 256; for (let x = -Math.round(o); x < w; x += 256) g.drawImage(c, 0, 3, 256, 87, x, yw + 3, 256, 87); }
  /* верх толщи идёт по волне */
  let run = xa, last = null; const top = [], flush = x => { if (last !== null && x > run) top.push([run, x - run, last]); }; for (let x = Math.floor(xa); x <= xb; x += 2) { const v = PX(clamp(swell(x + G.cam.x - w / 2), -5, 5)); if (v !== last) { flush(x); run = x; last = v; } } flush(xb); g.fillStyle = 'rgba(66,128,134,.28)'; for (const [x, l, v] of top) g.fillRect(x, yw + v, l, 3 - v);
  g.globalCompositeOperation = 'lighter'; tile(causticArt(), 1, 7, 2, .42 + .1 * Math.sin(T)); tile(causticArt(), 1, -11, 3, .3); g.globalCompositeOperation = 'source-over';
  /* отражение фонаря столбиком */
  if (inb) { const lx = SX(M.x - 84); for (let j = 0; j < 30; j++) { const s = Math.sin(j * 1.3 + T * 4) * (1 + j * .1), l = Math.round((9 - j * .22) * (.6 + .4 * Math.sin(j * 2.1 - T * 5))); if (l < 1) continue; g.globalAlpha = .5 * (1 - j / 30); g.fillStyle = j < 8 ? '#ffd890' : '#e8923a'; g.fillRect(PX(lx + s - l / 2), yw + 1 + j, l, 1); } g.globalAlpha = 1; }
  for (const q of M.bub) { const x = SX(q.x + Math.sin(q.p + T * 5) * 1.5), y = SY(-q.h); g.globalAlpha = .75; g.fillStyle = '#a9d2d4'; g.fillRect(x, y, q.r, q.r); if (q.r > 1) { g.fillStyle = '#e8f6f0'; g.fillRect(x, y, 1, 1); } } g.globalAlpha = 1; g.restore();
  /* кромка: светлая черта рвётся, под ней — тень */
  for (const [x, l, v] of top) { g.globalAlpha = .34; g.fillStyle = '#0d242c'; g.fillRect(x, yw + v + 1, l, 1); g.globalAlpha = .72; g.fillStyle = '#86b4b6'; g.fillRect(x, yw + v, l, 1); } g.fillStyle = '#d6ece4'; for (let i = Math.floor((G.cam.x - w / 2) / 19); i < (G.cam.x + w / 2) / 19 + 1; i++) { const n = hash2(i, 5, 2), s = Math.sin(T * (1 + n) + i * 1.9); if (s < .05) continue; const wx = i * 19 + n * 13, l = 3 + n * 9 * s; if (wx < LAKEX[0] + 4 || wx + l > LAKEX[1] - 4) continue; g.globalAlpha = s * .8; g.fillRect(PX(X(0) + wx), yw + PX(clamp(swell(wx), -5, 5)), PX(l), 1); } g.globalAlpha = 1;
  /* пена у бортов и у берегов */
  if (inb) { const v = Math.min(1, Math.abs(M.v) / 70), d = M.go0; for (let i = 0; i < 16; i++) { const u = (T * (.7 + (i % 5) * .13) + i * .31) % 1, side = i & 1 ? 1 : -1, x = M.x + side * 50 - d * u * (14 + 46 * v), k = (1 - u) * (.2 + .8 * v); if (x < LAKEX[0] || x > LAKEX[1]) continue; g.globalAlpha = k * .7; g.fillStyle = '#dcefe8'; g.fillRect(SX(x), yw + PX(clamp(swell(x), -4, 4)) - (i % 3 === 0 ? 1 : 0), 2 + (i % 4) * (1 - u) * 2, 1); } g.globalAlpha = 1; }
}

/* ---------- ход ---------- */
const MERELEDGES = () => [{ id: 'boat', x0: MERE.x - BOATW, x1: MERE.x + BOATW, h: DECKH, solid: true, at: () => DECKH + MERE.bob }], boatLedge = () => LEDGES.find(l => l.id === 'boat'), aboardBoat = () => Math.abs(P.x - MERE.x) < BOATW && level(-DECKH - MERE.bob, 7) && !P.air;
function resetMere() { const M = MERE, w = P.x < LAKEX[0] + 30 && level(-F4, 60) ? 0 : 1; M.x = DOCK[w]; M.side = M.to = w; M.s = 'moor'; M.v = M.dx = 0; M.go0 = -1; M.ph = 0; M.foot = M.x - 24; M.wide = M.amp = M.wet = M.sway = 0; resetOrm(); M.rings = []; M.bub = []; M.plan = []; M.trip = 0; M.done.hands = undefined; if (DROWNS) for (const a of DROWNS) a.off = a.wake = 0; const l = boatLedge(); if (l) { l.x0 = M.x - BOATW; l.x1 = M.x + BOATW; } if (FERRY) { FERRY.x = M.x - 35; FERRY.y = -DECKH; FERRY.talk = 0; FERRY.bark = null; } }
/* пассажиров двигает вместе с палубой: и тело, и точки, где стоят ступни */
const carry = (a, dx) => { a.x += dx; if (a.ft2) for (const f of a.ft2) { if (f.x !== undefined) f.x += dx; if (f.x0 !== undefined) f.x0 += dx; } };
function castOff(empty) {
  const M = MERE; M.to = 1 - M.side; M.s = 'sail'; M.t = 0; M.ph = 0; M.empty = !!empty; M.go0 = M.to ? 1 : -1; M.foot = FERRY.x + M.go0 * 8; snd('creak', M.x); plop(M.x + M.go0 * -60, .7); if (!empty) { sayF(M.trip ? 'back' : 'first'); M.trip++; const D = M.go0, at = (x, u) => ({ x, u, on: false }); M.plan = M.trip === 1 ? (D < 0 ? [at(1262, -14), at(1140, 22), at(804, -22), at(790, 24), at(676, 4)] : [at(676, -14), at(790, 20), at(1150, -22), at(1168, 24), at(1290, 4)]) : [at(rnd(1140, 1260), rnd(-20, 20)), at(rnd(670, 790), rnd(-20, 20))]; }
}
function merePrompt() {
  const M = MERE; if (G.mode !== 'play' || M.wet || M.s !== 'moor') return null; if (aboardBoat()) return { s: 'Отчалить', x: M.x, run: () => castOff() };
  for (const i of [0, 1]) { const x = i ? 1452 : 508; if (M.side !== i && Math.abs(P.x - x) < 26 && level(-F4, 14)) return { s: 'Позвать ладью', x, run: () => { sayF('call'); snd('bell' in SFX ? 'bell' : 'clang', x, .6); castOff(true); } }; } return null;
}
const smiteMere = (x0, x1, y1, w = 1, o = {}, y0 = y1 - 40) => hitOrm(x0, x1, y0, y1);
function updMere(dt) {
  const M = MERE, near = level(-F4, 230) && P.x < 1980; for (const r of M.rings) r.t += dt; M.rings = M.rings.filter(r => r.t < 2.4); for (const q of M.bub) { q.h += q.v * dt; q.v = Math.min(60, q.v + 26 * dt); } M.bub = M.bub.filter(q => q.h < WATERH - 1); if (!near) return; const l = boatLedge(), T = G.t; if (!l) return;
  /* гроб утонувшей добычи: кто тут погиб, чьи угли упали — их найдут на берегу */
  if (G.stain && G.stain.land === 'tomb' && G.stain.x > 524 && G.stain.x < 1436 && G.stain.h < 130) { G.stain.h = F4; G.stain.x = G.stain.x < 980 ? 500 : 1460; }
  const was = -DECKH - M.bob, on = aboardBoat() || M.rode && P.air && Math.abs(P.x - M.x) < BOATW + 40; M.bob = Math.sin(T * 1.4) * .9 + M.amp * Math.sin(T * 2.3) * 2.2 + (M.dip || 0); M.dip = (M.dip || 0) * Math.exp(-3 * dt); if (aboardBoat() && !M.rode) M.dip = -2.4; M.rode = aboardBoat() || M.rode && P.air;
  let dx = 0; if (M.s === 'sail') {
    const D = M.go0, goal = DOCK[M.to], left = (goal - M.x) * D, slow = !M.empty && Math.abs(M.x - WYRMX) < 96 ? .42 : 1, top = (M.empty ? 150 : 84) * slow; M.t += dt; M.ph += dt / (M.empty ? 1 : 1.55 / Math.max(.6, slow)); if (M.ph >= 1) { M.ph -= 1; snd('plash', M.x, .25); } const push = M.ph < .74 ? .84 + .3 * Math.sin(M.ph / .74 * Math.PI) : .86, held = ORM.hold && !M.empty, want = held ? clamp((WYRMX + 58 - M.x) * 1.1, -26, 26) : Math.min(top * push, 10 + left * 1.7) * D; if (held) M.ph = 0; M.v = lerp(M.v, want, 1 - Math.exp(-2.2 * dt)); dx = M.v * dt; if (dx * D > left) dx = left * D;
    /* шест: стоит в дне, пока ладья идёт мимо, потом переставлен вперёд */
    { const plant = FERRY.x + dx + D * 12; if (held) M.foot = lerp(M.foot, FERRY.x + 14 * D, 1 - Math.exp(-3 * dt)); else if (M.ph > .74) M.foot = lerp(M.foot, plant + D * 26, 1 - Math.exp(-11 * dt)); }
    M.x += dx; if (left < 1) { M.s = 'moor'; M.side = M.to; M.v = 0; M.ph = 0; snd('knock', M.x); snd('creak', M.x, .7); plop(M.x + D * 64, .6); shake(1); if (!M.empty) { sayF('land'); if (M.to === 0) G.taken.ferry = 1; } }
    if (Math.random() < dt * 6) M.rings.push({ x: M.x - D * 66, t: 0, a: .7 });
  } else M.foot = lerp(M.foot, FERRY ? FERRY.x + 14 * FERRY.face : M.x, 1 - Math.exp(-3 * dt));
  l.x0 = M.x - BOATW; l.x1 = M.x + BOATW; if (FERRY) { carry(FERRY, M.x - 35 - FERRY.x); FERRY.y = -DECKH - M.bob; } if (on && dx) { carry(P, dx); if (P.safe !== undefined) P.safe = P.x; } if (on && !P.air) P.y = -DECKH - M.bob;
  /* на ходу с палубы не сходят шагом: только прыжком */
  if (M.s === 'sail' && on && !P.air) P.x = clamp(P.x, M.x - BOATW + 6, M.x + BOATW - 6);
  /* утонувшие просыпаются под ладьёй и тянутся к ней */
  const sail = M.s === 'sail' && !M.empty; for (const a of drowns()) { const d = Math.abs(a.x - M.x), to = a.off ? 0 : sail ? smooth((104 - d) / 60) : 0; a.wake += clamp(to - a.wake, -dt * .8, dt * 1.7); if (Math.abs(a.x - P.x) < V.w / 2 + 70) { if (sail && d > 8 && a.wake > .2) a.face = Math.sign(M.x - a.x); a.simCloth(dt); if (Math.random() < dt * .35 * (1 + a.wake * 4)) bubbles(a.x + a.face * 5, BEDH + 46, 1, 2); } }
  if (sail && aboardBoat()) for (const q of M.plan) if (!q.on && (q.x - M.x) * M.go0 < 66) { q.on = true; const f = drowns().filter(a => !a.off).sort((a, b) => Math.abs(a.x - q.x) - Math.abs(b.x - q.x))[0]; if (f && Math.abs(f.x - M.x) < 170) { G.foes.push(new Clinger(f, q.u, { souls: M.trip === 1 ? 16 : 0 })); if (M.done.hands === undefined) later(1.5, () => sayF('hands')); } }
  /* середина: озёрный змей (orm.js) */
  updOrm(dt, sail); { const c = ORM.s === 'sleep' || ORM.s === 'doze' ? 0 : 1; M.wide += clamp(c - M.wide, -dt * .9, dt * .8); M.amp += (M.wide * .8 - M.amp) * Math.min(1, dt * 1.6); M.sway *= Math.exp(-1.1 * dt); } for (const l of G.loot) if (l.boat) { l.x = M.x - 28; l.h = DECKH + M.bob; }
  for (const f of G.foes) if (!f.dead && !f.fore && !f.fly && f.x > LAKEX[0] + 6 && f.x < LAKEX[1] - 6 && f.y > -WATERH + 8 && f.y < 60 && !f.wetT) { f.wetT = 1; plop(f.x, 1.8, 'splash'); bubbles(f.x, 26, 24, 10); FX.text(f.x, -WATERH - 24, 'Ко дну!', C.gold[2]); f.hp = 1; f.hurt({ dmg: 999, poise: 0, dir: Math.sign(f.vx) || 1, w: 1 }); }
  /* сам упал в воду: вода держит, тянет, потом кто-то выуживает шестом */
  if (!M.wet && P.state !== 'die' && P.x > LAKEX[0] + 4 && P.x < LAKEX[1] - 4 && P.y > -WATERH + 13 && P.y < 40 && !aboardBoat()) { M.wet = .001; M.shore = P.x < 980 ? 0 : 1; plop(P.x, 2.4, 'splash'); bubbles(P.x, 24, 34, 10); shake(3); kick(0, 4); buzz('fall'); P.air = true; pSet('downed'); P.did = false; P.inv = 9; P.hp = Math.max(0, P.hp - Math.round(maxHp() * .25)); P.rally = 0; G.redness = .7; }
  if (M.wet) { M.wet += dt; P.vy = Math.min(P.vy, lerp(90, 26, Math.min(1, M.wet))); P.vx *= Math.exp(-4 * dt); P.y = Math.min(P.y, -BEDH - 12); if (Math.random() < dt * 30) bubbles(P.x, -P.y + 26, 1); if (!M.cut && M.wet > .62) { M.cut = 1; if (P.hp <= 0) { M.wet = M.cut = 0; killPlayer(P.face); return; } trans(() => { const w = M.shore; P.x = w ? 1462 : 498; P.y = -F4; P.vx = P.vy = 0; P.air = false; P.inv = 1.6; P.skip = P.left = null; P.camH = F4; G.cam.x = P.x; pSet('wake'); P.t = .5; M.wet = M.cut = 0; for (const f of G.foes) if (f.fore) f.gone = true; if (M.s === 'sail') { M.empty = true; if (M.to !== w) { M.to = w; M.go0 = w ? 1 : -1; M.side = 1 - w; } } later(.7, () => { sayF('wet'); for (let i = 0; i < 16; i++) part(P.x + rnd(-8, 8), P.y - rnd(4, 34), rnd(-20, 20), rnd(-20, 30), rnd(.5, 1.1), pick(C.water), { g: 360 }); }); }, '#04090d', .35); } }
}
