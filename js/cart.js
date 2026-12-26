'use strict';
/* Вагонетка. Верхним путём через грот и скелет Фафнира до тупика, там щёлкает стрелка, и задом наперёд вниз, в плавильню.
   Управление обычное: прыжок — подбросить вагонетку, щит, кувырок или «вниз» — пригнуться, удар — по мешку. Насмерть не разбиться. */
const CARTX = 1436, CARTEND = 2352, CARTOP = 3088, CARTFLOOR = 19;
const CART = {}; const cartRest = () => Object.assign(CART, { s: 'rest', x: CARTX, v: 0, h: M0, vy: 0, air: false, a: 0, ph: 0, t: 0, duck: 0, duckT: 9, dip: 0, dv: 0, bad: 0, cutT: 9, gate: 0, sw: 0, look: 1, note: 0, clack: 0, seen: {}, hide: false });
const railOf = x => CART.s === 'rest' || CART.s === 'in' || x > 3000 || CART.s === 'go' || CART.s === 'turn' ? RAILA.at(x) : RAILB.at(x);
/* что висит над путём: k — чем бьёт, u — качание */
const SNAGS = [{ x: 1962, k: 'beam' }, { x: 2100, k: 'fang' }, { x: 2446, k: 'rib' }, { x: 2744, k: 'sack' }, { x: 2816, k: 'beam' }].map(q => ({ ...q, a: 0, w: 0, off: false }));
const SNAGLOW = { beam: 47, fang: 46, rib: 47, sack: 38 };
/* доски со стрелками: заранее видно, прыгать или пригнуться */
const BOARDS = [[1650, 'up', 0], [1850, 'dn', 0], [2002, 'dn', 0], [2328, 'dn', 0], [2512, 'up', 0], [2694, 'dn', 0], [2736, 'up', 1]];
const riding = () => P.state === 'ride';
cartRest();

function boardCart() {
  strollTo(CARTX - 29, () => { P.face = 1; P.inv = 9; pSet('ride'); Object.assign(CART, { s: 'in', t: 0, bad: 0, look: 1, seen: {} }); for (const q of SNAGS) { q.a = q.w = 0; q.off = false; } snd('jump'); });
}
const cartPrompt = () => {
  const q = CART; if (q.s !== 'rest' || P.air || Math.abs(P.x - CARTX) > 30 || !level(-M0, 8)) return null;
  return { s: 'Сесть в вагонетку', x: CARTX, run: () => { if (!millOn() || MILL.k < .3) { snd('no'); FX.text(P.x, P.y - 62, 'Ворота держит колесо', C.ember[3]); return; } boardCart(); } };
};
/* подпись клавиши под то, чем играют */
const keyFor = (t, p, k) => V.touch ? t : I.pad ? p : k;
function cartTip(s, sub) { if (G.taken.ride) return; G.tip = { t: 0, s, sub, dur: 1.5 }; }
function cartBang(n, s, o = {}) {
  const q = CART; q.bad++; P.hp = Math.max(1, P.hp - n); P.chip = P.hp; P.lastHit = 0; P.flash = FLASH; G.redness = Math.max(G.redness || 0, .5); snd('hurt'); snd(o.snd || 'hitBig', undefined, .8); shake(4.5); kick(-Math.sign(q.v) * 4, 3); buzz('hard'); freeze(.05); FX.text(P.x, P.y - 66, s, C.ember[4] || C.ember[3]); if (o.sparks) FX.sparks(q.x + Math.sign(q.v) * 14, -q.h + 1, -Math.sign(q.v), 16);
}
/* ход: скорость держится сама — разгон, спуск, подъём к тупику */
function cartPace(q) {
  const x = q.x; if (q.s === 'go') return x < 1700 ? 70 + (x - CARTX) * .52 : x < 2230 ? 206 : x < 2874 ? 224 : Math.max(30, 224 * Math.sqrt(clamp((CARTOP - x) / 214, 0, 1)));
  return x > 3000 ? -(26 + (CARTOP - x) * 1.7) : x > 2560 ? -232 : -Math.max(36, 226 * Math.sqrt(clamp((x - CARTEND) / 208, 0, 1)));
}
function rideCart(dt) {
  const q = CART; q.t += dt; q.cutT += dt; q.duckT += dt; P.inv = 9; P.vx = P.vy = 0; P.air = false; P.st = Math.min(maxSt(), P.st + 30 * dt); P.sprint = false; const dir = q.s === 'back' || q.s === 'out' ? -1 : 1;
  if (q.s === 'in') { const u = Math.min(1, q.t / .42), k = smooth(u); P.x = lerp(CARTX - 29, CARTX, k); P.y = -(M0 + CARTFLOOR * k + Math.sin(u * Math.PI) * 27); if (u >= 1) { q.s = 'go'; q.t = 0; q.dv = -70; snd('knock', q.x, .9); snd('tapIron', q.x); FX.dust(q.x, 6, 16, 20, -M0); later(.15, () => { snd('chain', 1492); snd('creak', 1492); }); } return; }
  if (q.s === 'out') { const u = Math.min(1, q.t / .46), k = smooth(u); P.face = -1; P.x = lerp(CARTEND, 2312, k); P.y = -(430 + CARTFLOOR * (1 - k) + Math.sin(u * Math.PI) * 25); if (u >= 1) { P.y = -430; P.inv = .5; pSet('move'); q.s = 'end'; snd('land'); FX.dust(P.x, 5, 8, 30, P.y); cartPraise(); } return; }
  if (q.s === 'turn') { q.v = 0; if (q.t > .62 && !q.sw) { q.sw = .01; snd('clang', 3000, .7); snd('chainTick', 3000); shake(1.2); FX.sparks(3004, -RAILA.at(3000) - 4, 1, 8); } if (q.sw) q.sw = Math.min(1, q.sw + dt * 5); q.look = lerp(q.look, q.t > .7 ? -1 : 1, 1 - Math.exp(-5 * dt)); if (q.t > 1.25) { q.s = 'back'; q.t = 0; snd('creak', q.x); P.face = -1; FX.text(P.x, P.y - 66, 'Задним ходом!', C.gold[2]); } }
  if (q.s === 'go' && q.t < .35) { q.v = 0; }
  else if (q.s === 'go' || q.s === 'back') {
    const w = cartPace(q); q.v += clamp(w - q.v, -260 * dt, (q.s === 'go' ? 130 : 260) * dt); const was = q.x; q.x += q.v * dt; q.look = lerp(q.look, dir, 1 - Math.exp(-5 * dt)); P.face = dir;
    const gaps = q.s === 'go' ? GAPSA : GAPSB, g = gaps.find(g => q.x > g[0] + 3 && q.x < g[1] - 3), rail = railOf(q.x);
    if (!q.air) { if (g) { q.air = true; q.vy = Math.min(0, (rail - railOf(was)) / dt * .4); q.fell = g; } else { q.h = rail; if (I.take('jump')) { q.air = true; q.vy = 238; q.fell = null; snd('jump'); snd('tapIron', q.x); FX.dust(q.x, 5, 14, 26, -q.h); G.tip = null; } } }
    else {
      q.vy -= 800 * dt; q.h += q.vy * dt; if (g) { if (q.h < rail) q.fell = g; }
      else if (q.fell && q.h < rail - 2 && q.vy < 60) { const gold = q.s === 'go' && q.fell === GAPSA[1] && !G.taken.scoop; q.vy = 205; q.fell = null; cartBang(9, gold ? 'Зачерпнул золота! +40' : 'Мимо рельсов!', { sparks: 1, snd: 'clang' }); FX.stone(q.x, -rail, 10, 110); if (gold) { G.taken.scoop = 1; spill(q.x, -rail + 10, 40); } }
      else if (q.h <= rail && q.vy <= 0) { const v = -q.vy; q.h = rail; q.air = false; q.fell = null; q.dv = -v * .3; if (v > 60) { snd('land', undefined, .8); snd('tapIron', q.x, 1.2); FX.sparks(q.x - 12, -rail, -1, 5); FX.sparks(q.x + 12, -rail, 1, 5); shake(1.6); buzz('hit'); } q.vy = 0; }
    }
    if (q.s === 'go' && q.x >= CARTOP) { q.x = CARTOP; q.v = 0; q.s = 'turn'; q.t = 0; q.sw = 0; q.dv = -40; snd('thunk', q.x); snd('straw', q.x); shake(1.6); FX.dust(q.x + 20, 8, 8, 40, -q.h - 12); }
    if (q.s === 'back' && q.x <= CARTEND) { q.x = CARTEND; q.v = 0; q.h = 430; q.air = false; q.s = 'out'; q.t = 0; q.dv = -60; snd('slam', q.x, .5); snd('clang', q.x, .6); shake(2.6); FX.dust(q.x - 20, 10, 10, 50, -430); snd('jump'); P.hits = null; return; }
    /* колёса стучат на стыках, кристаллы отзываются */
    const beat = Math.floor(q.x / 46); if (beat !== q.clack) { q.clack = beat; if (!q.air) { snd('tapIron', q.x, .34); snd('tapWood', q.x, .3); q.dv -= 9; } } if ((q.roll = (q.roll || 0) + dt) > .16) { q.roll = 0; if (!q.air) snd('cart', undefined, clamp(Math.abs(q.v) / 210, .15, 1)); }
    if (q.s === 'go' && q.x > 1560 && q.x < 2060) { const n = Math.floor((q.x - 1560) / 62); if (n >= q.note) { q.note = n + 1; snd('gem' + [0, 2, 3, 5, 3, 4, 6, 7][n % 8], undefined, .55); } } if (q.s !== 'go') q.note = 0;
    if (!q.air && Math.abs(q.v) > 150 && Math.random() < dt * 9) FX.sparks(q.x - dir * 12, -q.h, -dir, 2);
    snagCheck(q, was, dir); cartHints(q);
  }
  /* пригнуться можно и коротким нажатием */
  if (I.take('block') || I.take('roll') || I.take('drop')) { q.duckT = 0; if (q.s === 'go' || q.s === 'back') G.tip = null; } const low = q.duckT < .5 || I.down.block || I.down.roll || I.down.drop; q.duck += clamp((low ? 1 : 0) - q.duck, -dt * 6, dt * 9.5);
  if (I.take('light') || I.take('heavy')) { if (q.cutT > .3) { q.cutT = 0; q.cutHit = false; snd('swing'); } } for (const k of ['use', 'heal', 'item', 'arm', 'jump']) if (k !== 'jump' || q.s === 'turn') I.take(k);
  q.dv += (-q.dip * 420 - q.dv * 19) * dt; q.dip = clamp(q.dip + q.dv * dt, -5, 4); q.ph += q.v * dt / 6; { const s = q.air ? clamp(q.vy / 900, -.24, .24) * dir : Math.atan2(railOf(q.x + 13) - railOf(q.x - 13), 26); q.a = lerp(q.a, s, 1 - Math.exp(-(q.air ? 5 : 16) * dt)); }
  const up = CARTFLOOR + q.dip * .5; P.x = q.x - Math.sin(q.a) * up; P.y = -(q.h + Math.cos(q.a) * up); P.camH = q.h + 8;
}
function snagCheck(q, was, dir) {
  if (q.s !== 'go') return; for (const o of SNAGS) {
    const rail = RAILA.at(o.x), top = q.h - rail + 62 - q.duck * 20; if (o.k === 'sack' && !o.off && q.cutT > .05 && q.cutT < .24 && o.x - q.x > -14 && o.x - q.x < 74) { o.off = true; snd('rip', o.x); snd('got', undefined, .6); spill(o.x, -rail - 44, 45); FX.text(o.x + 60, -rail - 84, 'Чьи-то сбережения! +45', C.gold[3]); for (let i = 0; i < 20; i++) part(o.x + rnd(-8, 8), -rail - rnd(34, 56), rnd(-60, 120), rnd(-110, -10), rnd(.5, 1.1), pick(STRAW), { g: 380 }); freeze(.03); shake(2); G.tip = null; continue; }
    if (o.off || (was - o.x) * (q.x - o.x) > 0 || was === q.x) continue; if (o.k === 'sack') { if (top > SNAGLOW.sack) { o.w = 6; snd('puff', o.x); FX.dust(o.x, 9, 9, 40, -rail - 40); FX.text(P.x, P.y - 62, 'Пфф!', CREAM); q.dv -= 10; } continue; }
    if (top <= SNAGLOW[o.k]) { o.w = .5; snd('swing', undefined, .5); continue; } o.w = o.k === 'fang' ? 5 : 3.4; cartBang(8, HELMED() ? 'Дзынь!' : 'Бом!', { snd: HELMED() ? 'clang' : 'knock' }); FX.stone(o.x, -rail - 44, 5, 70); q.head = .4;
  }
}
const HELMED = () => BAG.on.head !== "wolf" && BAG.on.head !== "raven";
function cartHints(q) {
  const say = (k, x, s, sub) => { if (!q.seen[k] && (q.s === 'go' ? q.x > x && q.x < x + 90 : q.x < x && q.x > x - 90)) { q.seen[k] = 1; cartTip(s, sub); } }; const J = keyFor('Джойстик вверх — прыжок', 'A — прыжок', 'W — прыжок'), D = keyFor('Держи щит — пригнись', 'Держи LB — пригнись', 'Держи L или S — пригнись');
  if (q.s === 'go') { say('j1', 1640, J, 'дальше рельсов нет'); say('d1', 1846, D, 'впереди низкая балка'); say('d2', 2002, D, 'зубы Фафнира'); say('d3', 2310, D, 'ребро поперёк хода'); say('j2', 2500, J, 'пол провалился'); say('s1', 2664, keyFor('Удар — по мешку', 'RB — по мешку', 'J — по мешку'), 'в нём что-то звенит'); } else say('j3', 2734, J, 'снова разрыв');
}
function cartPraise() {
  const q = CART, first = !G.taken.ride; G.taken.ride = 1; if (!q.bad && !G.taken.rideok) { G.taken.rideok = 1; spill(P.x, P.y - 10, 80); snd('got'); FX.text(P.x, P.y - 66, 'Ни царапины! +80', C.gold[3]); later(.9, () => handOver('mg3')); } else FX.text(P.x, P.y - 66, q.bad ? first ? 'Приехали' : 'Опять с синяками' : 'Как по маслу', C.gold[2]); saveGame();
}
/* пустая вагонетка возвращается к началу, когда герой ушёл от неё */
function updCart(dt) {
  const q = CART; for (const o of SNAGS) { o.w += (-Math.sin(o.a) * 26 - o.w * 1.5) * dt; o.a += o.w * dt; } q.gate = clamp(q.gate + ((q.s === 'go' && q.x < 1600 ? 1 : 0) - q.gate > 0 ? dt * 2.6 : -dt * 1.8), 0, 1); q.head = Math.max(0, (q.head || 0) - dt);
  if (q.s !== 'rest' && !riding()) { if (q.s !== 'end') cartRest(); else if (Math.abs(P.x - CARTEND) > V.w * .5 + 60 || Math.abs(P.y + 430) > V.h * .7) { cartRest(); if (near2(CARTX, M0, 500) > .1) snd('chain', CARTX, .4); } }
}
const cartEye = tx => { if (!riding()) return tx; const q = CART, e = q.x + q.look * (V.w * .2 + Math.abs(q.v) * .23); return q.look > 0 ? Math.min(e, Math.max(q.x - V.w * .3, 3148 - V.w / 2)) : e; }; /* за тупиком смотреть не на что */

/* палата, в которую вот-вот въедет вагонетка, светла заранее */
const cartSees = q => { if (!riding() || CART.s === 'in' && CART.t < .2) return false; const x = CART.x + CART.look * V.w * .62, h = railOf(clamp(x, 1400, CARTOP)) + 20; return x >= q.x0 && x < q.x1 && h > q.lo(x) - 8 && h < q.hi(x) + 4; };

/* ---------- поза ---------- */
const P_CART = pose({ ln: 7, hy: 1, hdx: 1, ax: -5, ay: 9, ab: 5, wa: -146, bx: 14, by: 12, bb: 3, sf: .6, f1x: 7, f2x: -7 }), P_CARTLOW = pose({ ln: 30, hx: -3, hy: 11, hdx: 3, hdy: 4, nod: 18, ax: 1, ay: 12, ab: 6, wa: -168, bx: 14, by: 7, bb: 4, sf: .6, f1x: 9, f2x: -9 }), P_CARTUP = pose({ ln: -5, hy: -1, hdx: -1, nod: -8, ax: -9, ay: 1, ab: 6, wa: -118, bx: 13, by: 11, bb: 4, sf: .6, f1x: 6, f2x: -6, f1y: -2, f2y: -2 }), P_CARTOW = pose({ ln: -13, hx: -3, hy: 3, hdx: -3, nod: -20, ax: -7, ay: 2, ab: 6, wa: -120, bx: 12, by: 4, bb: 5, sf: .6, f1x: 8, f2x: -8 });
function ridePose() {
  const q = CART; if (q.s === 'in' || q.s === 'out') { const u = clamp(q.t / .44, 0, 1); return mixPose(airPose(arm().hold), q.s === 'in' ? P_CART : pose({}), smooth((u - .72) / .28)); }
  const acc = clamp((q.v - (q.pv ?? q.v)) * .35, -1, 1); q.pv = q.v; q.lean = lerp(q.lean || 0, acc * 30 * P.face, .08); let p = { ...P_CART }; p.ln -= q.lean + q.a * P.face * 26; p.hy += -q.dip * .5; p.sy = Math.sin(q.ph * 1.7) * .5 * Math.min(1, Math.abs(q.v) / 120); p.by += Math.sin(q.ph * 1.7 + 1) * .6;
  const up = q.air ? clamp(q.vy / 200, -.5, 1) : 0; if (up) p = mixPose(p, P_CARTUP, Math.abs(up) * .8); if (q.duck > 0) p = mixPose(p, P_CARTLOW, smooth(q.duck)); if (q.head > 0) p = mixPose(p, P_CARTOW, smooth(q.head / .2)); if (q.cutT < .4 && !(arm().sling)) { const c = sample('atk1', q.cutT), k = 1 - smooth((q.cutT - .28) / .12); p = mixPose(p, { ...c, hx: 1, hy: p.hy, f1x: 7, f1y: 0, f2x: -7, f2y: 0, f1p: 0, f2p: 0 }, k); if (q.cutT > .085 && q.cutT < .22) p.smear = { floor: P.oy + 1, life: .09, c: arm().look }; } return p;
}

/* ---------- рисунок ---------- */
const cartArt = part => forged('cart' + part, () => { const b = new Buf(64, 52); cartTub(b, 32, 47, part ? { back: 0, wheels: 0 } : { front: 0 }); if (part) { const m = HUE.iron; b.rect(54, 17, 6, 1, m[4]); b.rect(59, 17, 1, 3, m[3]); } return b.canvas(); });
const cartWheelArt = () => forged('cartwheel', () => { const b = new Buf(15, 15); cartWheel(b, 7, 7.5); return b.canvas(); });
function withCart(SX, SY, f) { const q = CART; g.save(); g.translate(SX(q.x), SY(-q.h - q.dip * .4)); g.rotate(-q.a); f(q); g.restore(); }
function drawCartBack(X, Y, SX, SY, w) {
  drawBoards(X, Y, w); drawSwitch(X, Y, w); drawCartGate(X, Y, w); if (onScreen(SX(CART.x), w, 60)) withCart(SX, SY, () => g.drawImage(cartArt(0), -32, -47));
}
function drawCartFront(X, Y, SX, SY, w) {
  if (onScreen(SX(CART.x), w, 60)) { withCart(SX, SY, q => { g.drawImage(cartArt(1), -32, -47); for (const s of [-1, 1]) { g.save(); g.translate(s * 12 + .5, -6); g.rotate(q.ph); g.drawImage(cartWheelArt(), -7.5, -7.5); g.restore(); } g.drawImage(cartLamp(), 24, -29); }); const q = CART, c = Math.cos(q.a), s = Math.sin(q.a); addLight(q.x + 28 * c - 24 * s, -q.h - 28 * s - 24 * c, 74, MINE.lamp, .95 + Math.sin(G.t * 9) * .04, .3); }
  drawSnags(X, Y, SX, SY, w);
}
const cartLamp = () => forged('cartlamp', () => { const b = new Buf(9, 13), c = MINE.copper; b.rect(4, 0, 1, 3, HUE.iron[4]); b.rect(1, 3, 7, 2, c[3]); b.rect(1, 3, 7, 1, c[4]); b.rect(2, 5, 5, 5, hex('#ffb040')); b.rect(3, 6, 3, 3, hex('#ffe9a0')); b.rect(1, 5, 1, 5, c[2]); b.rect(7, 5, 1, 5, c[2]); b.rect(1, 10, 7, 2, c[2]); return b.outline(EDGE).canvas(); });
/* ворота в грот: щит из плах на двух цепях */
const gateArt2 = () => forged('cartgate', () => { const b = new Buf(16, 92), r = TIMB, m = HUE.iron; for (let i = 0; i < 6; i++) b.rect(3, i * 15 + 1, 10, 14, (x, y) => r[clamp((x < 5 ? 2 : x > 10 ? 6 : 4) + (vnoise(x / 3, y / 9, 90 + i) > .66 ? 1 : 0) - ((y - 1) % 15 === 13 ? 2 : 0) + ((y - 1) % 15 === 0 ? 1 : 0), 0, 7)]); for (const y of [4, 34, 64, 82]) { b.rect(1, y, 14, 5, m[2]); b.rect(1, y, 14, 1, m[5]); b.rect(1, y + 4, 14, 1, m[0]); b.set(4, y + 2, m[5]); b.set(11, y + 2, m[5]); } b.rect(2, 88, 12, 3, m[1]); return b.outline(EDGE).canvas(); });
function drawCartGate(X, Y, w) { const x = X(1487), k = smooth(CART.gate), n = Math.round(88 * k); if (!onScreen(x, w, 40)) return; g.drawImage(gateArt2(), 0, n, 16, 92 - n, x - 8, Y(-M0) - 91, 16, 92 - n); }
/* доска: стрелка вверх или вниз, белилами */
const arrowBoard = k => forged('board' + k, () => {
  const b = new Buf(30, 74), r = TIMB, w = hex('#efe2b8'), d = hex('#b8a47c'); b.rect(13, 20, 4, 54, (x, y) => r[x === 13 ? 2 : x === 16 ? 6 : 4]); b.poly([3, 3, 27, 2, 28, 21, 2, 22], r[1]); b.rect(4, 4, 23, 8, r[4]); b.rect(4, 12, 23, 1, r[1]); b.rect(4, 13, 23, 7, r[3]); b.rect(4, 4, 23, 1, r[6]); for (const [x, y] of [[5, 7], [25, 7], [5, 17], [25, 17]]) b.set(x, y, HUE.iron[5]);
  const f = k === 'up' ? y => y : y => 23 - y; for (let i = 0; i < 6; i++) b.rect(15 - i, f(5 + i), i * 2 + 1, 1, i > 4 ? d : w); for (let i = 0; i < 6; i++) b.rect(13, f(11 + i), 5, 1, w); if (k === 'dn') { b.rect(7, 4, 17, 2, hex('#c8553a')); } else { b.rect(6, 18, 5, 2, hex('#c8553a')); b.rect(20, 18, 5, 2, hex('#c8553a')); } return b.outline(EDGE).canvas();
});
function drawBoards(X, Y, w) { for (const [x, k, b] of BOARDS) { const sx = X(x); if (!onScreen(sx, w, 40)) continue; const h = (b ? RAILB : RAILA).at(x); if (!onDeck(h, 80)) continue; g.drawImage(arrowBoard(k), sx - 15, Y(-h) - 78); addLight(x, -h - 62, 34, '#ffdf9a', .75, .12); } }
const onDeck = (h, m) => Math.abs(h - G.cam.h) < V.h + m;
/* стрелка: рычаг с грузом у развилки */
const switchArt = () => forged('swlever', () => { const b = new Buf(9, 28), m = HUE.iron; b.rect(3, 4, 3, 22, m[2]); b.rect(4, 4, 1, 22, m[5]); b.ellipse(4.5, 5, 4, 4, MINE.copper[2]); b.ellipse(4, 4.4, 2.4, 2.4, MINE.copper[4]); return b.outline(EDGE).canvas(); });
function drawSwitch(X, Y, w) { const x = X(3010); if (!onScreen(x, w, 40)) return; const y = Y(-RAILA.at(3010)) - 9, k = CART.s === 'back' || CART.s === 'out' || CART.s === 'end' ? 1 : easeOut(CART.sw || 0); g.fillStyle = '#0c0908'; g.fillRect(x - 6, y - 4, 12, 6); g.fillStyle = css(HUE.iron[2]); g.fillRect(x - 5, y - 3, 10, 4); g.save(); g.translate(x, y - 1); g.rotate(lerp(-.7, .7, k)); g.drawImage(switchArt(), -5, -27); g.restore(); }

/* балка на верёвках, зуб, ребро, мешок */
const snagArt = k => forged('snag' + k, () => {
  if (k === 'sack') { /* торба из мешковины: перетянута верёвкой, на боку заплата, из дыры видны монеты */
    const b = new Buf(30, 40), r = BURLAP, rp = STRAW, sh = y => y < 9 ? 3.2 + Math.abs(y - 7) * .9 : 5 + 8.2 * Math.pow(Math.sin(clamp((y - 8) / 31, 0, 1) * Math.PI * .94), .58); for (let y = 3; y < 38; y++) for (let x = Math.round(15 - sh(y)); x < 15 + sh(y); x++) { const u = (x + .5 - 15) / sh(y), n = vnoise(x / 4, y / 6, 31), fold = y < 17 ? Math.sin(u * 7 + 1) * .7 : 0; b.set(x, y, r[clamp(2.4 + u * 1.7 + fold + (n > .68 ? 1 : n < .26 ? -1 : 0) - (y > 33 ? 1.2 : 0) | 0, 0, r.length - 1)]); }
    b.rect(11, 7, 9, 3, rp[1]); b.rect(11, 7, 9, 1, rp[4]); b.path([12, 9, 9, 15], rp[3]); b.poly([8, 19, 16, 18, 17, 26, 9, 27], r[0]); b.poly([9, 20, 15, 19, 16, 25, 10, 26], HUE.wood[4]); for (const [x, y] of [[9, 18], [13, 18], [17, 21], [17, 25], [12, 27], [8, 23]]) b.set(x, y, rp[5]); b.rect(18, 29, 5, 3, r[0]); b.rect(19, 29, 2, 2, hex('#ffd36a')); b.set(21, 30, hex('#e0a030')); return b.outline(EDGE).canvas(); }
  if (k === 'fang') { const b = new Buf(26, 48), r = IVORY; b.poly([3, 0, 23, 0, 20, 18, 13, 45, 7, 20], (x, y) => { const u = (x - 3 - y * .16) / Math.max(4, 20 - y * .38); return r[clamp((u < .22 ? 1 : u < .55 ? 3 : u < .84 ? 5 : 4) + (vnoise(x / 3, y / 13, 5) > .7 ? -1 : 0), 0, r.length - 1)]; }); b.rect(4, 13, 17, 3, hex('#8a2a1c')); b.rect(4, 13, 17, 1, hex('#c8553a')); b.poly([18, 15, 24, 26, 20, 25, 17, 17], hex('#a8382a')); return b.outline(EDGE).canvas(); }
  const b = new Buf(74, 54); if (k === 'rib') { const r = IVORY; for (const x of [13, 58]) { b.rect(x, 0, 2, 40, STRAW[2]); b.rect(x, 0, 1, 40, STRAW[4] || STRAW[3]); } horned(b, [[2, 47], [18, 41], [38, 40], [58, 43], [72, 50]], 5.6, 3.6, r.slice(0, 6)); b.ellipse(5, 46, 5.5, 5, r[2]); b.ellipse(4.6, 45, 4, 3.6, r[4]); }
  else { for (const x of [13, 58]) { b.rect(x, 0, 2, 40, STRAW[2]); b.rect(x, 0, 1, 40, STRAW[4] || STRAW[3]); } beam(b, 3, 44, 71, 44, 10, 501, { k: 4 }); for (let i = 0; i < 5; i++) { const x = 9 + i * 13; b.poly([x, 48, x + 5, 48, x + 9, 40, x + 4, 40], hex(i & 1 ? '#c8553a' : '#e8dcb8')); } for (const x of [11, 56]) { b.rect(x, 38, 6, 11, STRAW[2]); b.rect(x, 40, 6, 1, STRAW[4] || STRAW[3]); b.rect(x, 44, 6, 1, STRAW[4] || STRAW[3]); } } return b.outline(EDGE).canvas();
});
function drawSnags(X, Y, SX, SY, w, sack) {
  for (const o of SNAGS) { if ((o.k === 'sack') !== !!sack) continue; const x = SX(o.x); if (!onScreen(x, w, 60)) continue; const rail = RAILA.at(o.x); if (!onDeck(rail, 60)) continue; const c = snagArt(o.k), low = SNAGLOW[o.k], H = o.k === 'fang' ? 54 : o.k === 'sack' ? 62 : 88; if (o.k === 'sack' && o.off) { g.fillStyle = css(STRAW[3]); g.fillRect(x, SY(-rail - low - H), 1, 26); continue; }
    g.save(); g.translate(x, SY(-rail - low - H)); g.rotate(-o.a * .5); if (o.k === 'sack') { g.fillStyle = css(STRAW[3]); g.fillRect(0, 0, 1, H - 34); g.drawImage(c, -15, H - 39); } else if (o.k === 'fang') { g.drawImage(c, -13, H - 47); } else { g.fillStyle = css(STRAW[2]); g.fillRect(-23, 0, 2, H - 50); g.fillRect(22, 0, 2, H - 50); g.drawImage(c, -37, H - 52); } g.restore(); addLight(o.x, -rail - low - 8, 44, '#ffd9a0', .55, .06); }
}
/* глазницы Фафнира теплеют, когда мимо проезжают */
function fafStir() { const q = CART, k = riding() && q.s === 'go' ? smooth((q.x - 1900) / 120) * (1 - smooth((q.x - 2240) / 90)) : 0; return k; }
/* новые звуки: шум колёс и голоса кристаллов */
SFX.cart = (v, p, a) => { a.n({ type: 'lowpass', f: 340, f2: 250, d: .24, a: .05, v: .34 * v, q: 1.2 }); a.n({ f: 1250, d: .16, a: .04, v: .035 * v, q: 3 }); };
[62, 66, 69, 71, 74, 78, 81, 86].forEach((m, i) => { SFX['gem' + i] = (v, p, a) => { const f = 440 * Math.pow(2, (m - 69) / 12); a.o({ f: f * 2, d: 1.5, v: .12 * v, pan: p, echo: .7 }); a.o({ f: f * 4.02, d: .7, v: .035 * v, pan: p, echo: .5 }); a.o({ w: 'triangle', f, d: .8, v: .05 * v, pan: p, echo: .4 }); }; });
