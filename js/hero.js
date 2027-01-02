'use strict';
/* Герой: приёмы, защита и парирование, раны, падения, поза. */

/* снаряжение меняет только эти числа, правила боя общие */
const MOD = { dmg: 1, hp: 0, rally: 0, roll: 1, rollInv: 0, parry: .2, guard: 1, surprise: 2, crit: 1, embers: 1, leap: 1, fall: 1, blast: 1 };
const HEARTS = ['c6', 'bc1', 'hc3']; /* сундуки с янтарным сердцем */
const HORN_LIMIT = 8;
const maxHp = () => G.fall ? NIGHTUP.hp : 100 + G.lv.hp * 16 + MOD.hp + HEARTS.reduce((a, k) => a + (G.taken[k] ? 24 : 0), 0) + (G.taken.stew ? 20 : 0), maxSt = () => G.fall ? NIGHTUP.st : 100 + G.lv.st * 10, power = () => G.fall ? NIGHTUP.str : (1 + G.lv.str * .14) * MOD.dmg * (MOD.proud && P.hp >= maxHp() - .5 ? 1 + MOD.proud : 1) * (1 + (MOD.brave || 0) * (1 - clamp(P.hp / maxHp(), 0, 1))) * wrathK(), flaskMax = () => G.fall ? 0 : FLASKS + clamp(G.horn | 0, 0, HORN_LIMIT - FLASKS);
/* Обруч, травница и найденные рога прибавляют глоток в один сосуд.
   Если он уже наибольший, находка восполняет один недостающий глоток. */
function growHorn(fill = false) {
  G.horn = clamp((G.horn | 0) + 1, 0, HORN_LIMIT - FLASKS);
  P.flasks = fill ? flaskMax() : Math.min(flaskMax(), P.flasks + 1);
}
const lvTotal = () => G.lv.hp + G.lv.st + G.lv.str, lvCost = () => Math.round(90 * Math.pow(1.27, Math.max(0, lvTotal() - (G.taken.sealLevels || 0))));
/* приёмы: from–to — окно касания, reach — длина, dash — рывок [с, до, скорость], gap — где он останавливается перед врагом,
   chain и roll — с какого мига можно продолжить или уйти, cut — наклон клинка, w — вес удара.
   hits — несколько касаний одним движением: k — доля урона, side: -1 — за спиной */
const ATK = {
  atk1: { from: .13, to: .2, reach: 46, dmg: 18, poise: 12, st: 14, chain: .25, roll: .23, dash: [.06, .15, 235], next: 'atk2', cut: 52, gap: 28, smear: { t0: .09, t1: .225 } },
  atk2: { from: .13, to: .2, reach: 47, dmg: 18, poise: 12, st: 14, chain: .25, roll: .23, dash: [.06, .15, 235], next: 'atk3', cut: -46, smear: { t0: .09, t1: .23 } },
  /* вихрь: клинок проходит перед героем, за спиной и снова спереди */
  atk3: { hits: [{ from: .165, to: .225, k: .55, cut: 6 }, { from: .235, to: .3, k: .8, side: -1, cut: 6 }, { from: .305, to: .375, k: 1, cut: -8, w: 1.5 }], from: .165, to: .375, reach: 44, dmg: 17, poise: 13, st: 18, chain: .42, roll: .4, dash: [.1, .32, 120], next: 'atk4', cut: 6, w: 1.1, spin: true },
  atk4: { from: .185, to: .28, reach: 58, dmg: 27, poise: 28, st: 18, chain: .44, roll: .38, dash: [.145, .235, 350], next: 'atk1', cut: 3, w: 1.6, gap: 30, thrust: true },
  lunge: { from: .135, to: .25, reach: 56, dmg: 27, poise: 26, st: 20, chain: .42, roll: .36, dash: [.04, .23, 310], next: 'atk2', cut: 4, w: 1.6, gap: 29, thrust: true },
  rise: { from: .105, to: .18, reach: 47, dmg: 20, poise: 18, st: 14, chain: .27, roll: .25, dash: [.02, .12, 210], next: 'atk1', cut: -58, w: 1.2, smear: { t0: .068, t1: .2 } },
  /* ответ после принятого удара: толчок щитом, потом клинок */
  counter: { from: .185, to: .265, reach: 49, dmg: 30, poise: 34, st: 18, chain: .44, roll: .4, dash: [.02, .2, 190], next: 'atk2', cut: 58, w: 1.7, gap: 31, shove: .05, smear: { t0: .135, t1: .275 } },
  smash: { from: .078, to: .15, reach: 50, dmg: 36, poise: 34, st: 28, chain: .48, roll: .44, dash: [.0, .1, 230], heavy: true, next: 'atk1', cut: 74, w: 2, gap: 31, smear: { t0: .012, t1: .175 } },
  /* в прыжке: рубящий на лету и обрушение клинком вниз */
  air: { anim: 'airCut', from: .132, to: .25, reach: 46, dmg: 24, poise: 22, st: 14, chain: 9, roll: 9, dash: [9, 9, 0], next: 'atk1', cut: 58, w: 1.5, gap: 24, airy: true, smear: { t0: .07, t1: .22 } },
  plunge: { from: 9, to: 9, reach: 44, back: 26, dmg: 38, poise: 46, st: 20, cut: 78, w: 2.2, gap: 20, heavy: true, airy: true },
};
/* Нужны 80 точек за спиной для замаха Клыка и 104 перед собой для хлыста, плюс контур. */
const P = new Actor(FIRES[0].x, 'hero', 192, 132, 84, 108);
/* что оружие делает само каждый шаг и что рисует в мире, в чьих бы руках ни был миг */
const HEROSTEP = [], HEROSHOW = [];
Object.assign(P, { state: 'move', hp: 100, st: 100, stLock: 0, inv: 0, flasks: FLASKS, wardT: 9, wardW: .2, guarded: 9, drag: 0, hits: null, charge: 0, chip: 100, rally: 0, lastHit: 9, sprint: false, ranT: 9, rollT: 9, burn: 0, fed: 0, air: false, vy: 0, skip: null, left: null, coyote: 0, lag: 0, safe: 232 });
P.floor = x => floorY(x);
function pSet(s) { if (P.nine > 0) nineWas(); if (P.art) leaveArt(); if (P.leave) { const f = P.leave; P.leave = null; f(); } P.act = null; P.state = s; P.t = 0; P.hits = null; P.did = false; P.drag = 0; if (s !== 'climb') P.lag = 0; }
const busyRegen = { atk1: 1, atk2: 1, atk3: 1, atk4: 1, lunge: 1, rise: 1, counter: 1, poke: 1, smash: 1, charge: 1, roll: 1, hop: 1, broken: 1, riposte: 1, downed: 1, art: 1 };
/* сколько места между телами: ближе они закрывают друг друга, и удара не видно */
const BODY = 15, GAP = 24;
/* на что можно встать: земля или самый высокий уступ, который не выше ступней */
const floorY = (x, y = P.y, skip = P.skip) => { let g = DEEP || voidAt(x) ? 999 : LAND.floorAt?.(x,y) ?? ground(x); for (const l of LEDGES) if (l !== skip && !l.off && x > l.x0 && x < l.x1) { const q = -hOf(l, x); if (q >= y - 3 && q < g) g = q; } return g; };
const ledgeAt = (x, y) => LEDGES.find(l => !l.off && x > l.x0 && x < l.x1 && Math.abs(-hOf(l, x) - y) < 2);
/* где лежит вещь: h — высота уступа, иначе на земле */
const yOf = o => o.h ? -o.h : ground(o.x), level = (y, lim = 24) => Math.abs(P.y - y) < lim;
/* высота ступней над землёй */
const altOf = () => ground(P.x) - P.y;

/* высота подписи над врагом; всплывающие слова — ещё выше, чтобы не лечь на имя */
const TALL = { warg: 38, mimic: 46, huscarl: 70, levy: 62, bog: 56, berserk: 62, wail: 62, mosstroll: 134, boar: 42, corbie: 26, wisp: 28 }, headOf = f => (f.high || TALL[f.type] || 55) - (f.sink || 0), shout = (f, s, c) => FX.text(f.x, f.y - headOf(f) - 24, s, c);
const foeAlive = f => !f.dead && !f.under && f.state !== 'statue' && f.state !== 'wake', still = f => f.state === 'sleep' || f.state === 'chest';
function nearFoe(range, side) { let best = null, bd = range; for (const f of G.foes) { if (!foeAlive(f) || still(f) || !level(f.y, 64)) continue; const dx = f.x - P.x, d = Math.abs(dx) - f.r; if (side && Math.sign(dx) !== side && Math.abs(dx) > 6) continue; if (d < bd) { bd = d; best = f; } } return best; }
function aim(dir) { if (Math.abs(dir) > .3) { P.face = Math.sign(dir); return; } if (!nearFoe(74, P.face)) { const f = nearFoe(66, -P.face); if (f) P.face = -P.face; } }
/* кто уже замахнулся: к нему сам повернётся щит */
const THREAT = new Set(['atk', 'leap', 'crouch', 'draw', 'paw', 'rush', 'aim', 'dive', 'flare', 'dart', 'brace', 'toss', 'hurl']);
const threat = () => { let b = null, bd = 150; for (const f of G.foes) if (foeAlive(f) && THREAT.has(f.state)) { const d = Math.abs(f.x - P.x) - (f.t || 0) * 40; if (d < bd) { bd = d; b = f; } } return b; };

function swing(n) { pSet(n); P.beatAt = null; P.inStep = false; P.hits = (ATK[n].hits || [0]).map(() => new Set()); P.whoosh = 0; P.st -= ATK[n].st; P.stLock = .55 * MOD.lock; P.boom = P.wave = P.shoved = false; P.steelGrip = null; }
/* раскрытого врага добиваем, иначе — приём n */
function strike(dir, n) {
  aim(dir);
  if (arm().ranged) { swing(n); return; }
  const f = G.foes.find(f => !f.dead && f.stunned && f.stunned() && Math.abs(f.x - P.x) < (arm().reach || 46) + 14 + f.r && level(f.y, 30) && Math.sign(f.x - P.x || 1) === P.face && (!arm().northSteel || !walled(P.x, f.x, P.y, f.y)));
  if (f) { pSet('riposte'); P.target = f; P.inv = 1.3; P.stage = 0; f.hold && f.hold(); G.lesson = null; } else swing(n);
}
/* щит навстречу удару. Частые нажатия наугад окно сокращают */
function ward(dir) {
  if (gunOn()) { gunPull(dir); return; }
  const f = threat(); if (f) P.face = Math.sign(f.x - P.x) || P.face; else if (Math.abs(dir) > .5 && !nearFoe(150)) P.face = Math.sign(dir);
  pSet('ward'); P.wardW = P.wardT < .5 ? MOD.parry * .5 : MOD.parry; P.wardT = 0; { const a = f && f.state === 'atk' && f.atk; P.line = a ? lineOf(a.cut, a.thrust, a.low) : 'md'; P.vs = f; } if (schoolOf(arm())) snd('wardB'); snd('ward', undefined, schoolOf(arm()) ? .5 : 1); const L = G.lesson; if (L && L.stage === 'wait') { L.stage = 'go'; P.wardW = .6; P.face = Math.sign(L.f.x - P.x) || P.face; }
}
function pAct(dir) { /* новые действия из свободного состояния */
  if (P.st <= 0 && (I.has('roll') || I.has('light') || I.has('heavy'))) winded();
  if (I.take('roll') && P.st > 0) { dodge(dir); return true; }
  if (LADDERS.length && G.prompt && G.prompt.up === true && Math.abs(dir) < .5 && I.take('jump')) { G.prompt.run(1); return true; }
  if (tryLeap(dir)) return true;
  if (I.take('drop')) { const l = ledgeAt(P.x, P.y); if (l && !l.solid) { P.skip = P.left = l; P.air = true; P.vy = 60; pSet('jump'); P.t = .3; return true; } if (LADDERS.length && G.prompt && G.prompt.down) { G.prompt.run(-1); return true; } if (DEEP) P.peek = 1.4; }
  if (I.take('block')) { ward(dir); return true; }
  if (I.take('light') && P.st > 0) { strike(dir, P.guarded < .75 && ATK.counter ? 'counter' : P.ranT < .28 && Math.sign(dir) === P.face && Math.abs(dir) > .3 ? 'lunge' : P.rollT < .14 ? 'rise' : P.state === 'block' && ATK.poke ? 'poke' : 'atk1'); return true; }
  if (P.st > 0 && I.has('heavy') && tryArt(dir)) return true;
  if (I.take('heavy') && P.st > 0) { aim(dir); pSet('charge'); P.charge = 0; return true; }
  if (I.take('heal')) { if (P.flasks > 0) { pSet('drink'); return true; } snd('no'); }
  if (I.take('item') && startItem()) return true;
  if (I.take('arm')) { if (G.practice) { G.practice.next(); return true; } const n = BAG.arms[(BAG.arms.indexOf(BAG.arm) + 1) % BAG.arms.length]; if (n !== BAG.arm) { drawArm(n); return true; } snd('no'); }
  if (I.take('use') && G.prompt) { G.prompt.run(); return true; }
  return false;
}
function dodge(dir) { if (P.held) { tugFree(); return; } if (P.mud > 6) { leap(dir); return; } if (Math.abs(dir) > .3) { P.face = Math.sign(dir); pSet('roll'); P.skim = MOD.wade > 0 && LAND.water && !P.air && wetHere(P.x, P.y); P.inv = .33 + MOD.rollInv; P.st -= 21 * MOD.roll; snd('roll'); FX.dust(P.x, 5); } else { pSet('hop'); P.inv = .22; P.st -= 13 * MOD.roll; snd('roll', undefined, .6); FX.dust(P.x, 3); } P.stLock = .45; }

/* прыжок: с места — вверх, с шага — дугой, с разбега — далеко. Высота одна и та же, около 47 точек */
const JUMP = { v: 312, g: 1030, st: 12, walk: 122, run: 164 };
// Сначала проверяем дыхание. Нажатие перед приземлением или первым
// тиком восстановления остаётся в очереди до самого отталкивания.
function tryLeap(dir) {
  if (!I.has('jump')) return false;
  if (P.st <= 0) { winded(); return false; }
  const recent = now() - I.buf.jump < .15;
  I.take('jump');
  leap(recent && Math.abs(dir) <= .2 ? I.jumpDir || 0 : dir);
  return true;
}
function leap(dir) {
  if (P.held) { tugFree(); return; }
  const run = P.sprint || P.ranT < .16, d = Math.abs(dir) > .2 ? Math.sign(dir) : 0; if (d) P.face = d;
  P.leapV = run ? JUMP.run * (1 + .24 * MOD.sail) : JUMP.walk; pSet('jump'); P.air = true; P.vy = -JUMP.v * (LAND.heave ? LAND.heave() : 1); P.vx = d ? d * Math.max(P.leapV, Math.abs(P.vx)) : P.vx * .5;
  P.slashed = P.hopped = false; P.coyote = 0; P.skip = P.left = null; P.sprint = false; P.st -= JUMP.st * MOD.leap; P.stLock = .4; snd('jump'); FX.dust(P.x, 6, 6, 34); if (!G.taken.jump) { G.taken.jump = 1; G.tip = null; saveGame(); }
}
function updJump(dt, dir) {
  const d = Math.abs(dir) > .2 ? Math.sign(dir) : 0;
  // Противоход нужен для поправки на узком уступе. Отпущенный
  // стик сохраняет инерцию, высота и скорость разбега не меняются.
  const steer = !d ? 1.6 : d * P.vx < 0 ? 11 : 7.5;
  P.vx = lerp(P.vx, d * (P.leapV || JUMP.walk), 1 - Math.exp(-steer * dt)); if (d && Math.abs(dir) > .6) P.face = gunLock() || d;
  if (P.coyote > 0) { P.coyote -= dt; if (tryLeap(dir)) return; }
  if (P.st > 0 && P.t > .05) { if (!P.slashed && I.has('light')) { I.take('light'); P.slashed = true; aim(dir); swing('air'); } else if (I.has('heavy') && !(arm().ranged && P.slashed)) { I.take('heavy'); aim(dir); if (arm().ranged) { P.slashed = true; P.charge = 0; swing('airCast'); } else if (arm().rope && hookAim(1, true)) castHook(true); else swing('plunge'); } }
  if (P.state === 'jump') glide(dt, d);
}
/* обрушение: миг зависает с клинком над головой, потом падает всем весом */
function updPlunge(dt) {
  const a = ATK.plunge; if (P.did) { P.vx *= Math.exp(-16 * dt); const u = P.t - P.t1; if (u > .26 && (I.has('roll') || I.has('block') || I.has('jump')) || u >= .5) pSet('move'); else if (u > .36 && I.has('light') && P.st > 0) { I.take('light'); strike(0, 'atk1'); } return; }
  if (P.t < .14) { P.vy = Math.min(P.vy, lerp(-70, 0, P.t / .14)); P.vx *= Math.exp(-7 * dt); P.top = P.y; return; }
  P.vy = Math.max(P.vy, 470); if (!P.whoosh) { P.whoosh = 1; snd('swing2', undefined, 1.2); }
  /* великана бьют сверху по плечам и отскакивают */
  if (P.air) { for (const f of G.foes) if (f.boss && foeAlive(f) && !P.hits[0].has(f) && Math.abs(f.x - P.x) < f.r + 20 && P.y > f.y - 104 && P.y < f.y - 26) { P.hits[0].add(f); land(f, a, { k: 1.25 * MOD.fall, w: 2.4 }); pSet('jump'); P.t = .2; P.vy = -210; P.vx = -Math.sign(f.x - P.x || P.face) * 120; P.slashed = true; } return; }
}
function plungeHit() {
  const a = ATK.plunge, h = clamp((P.y - (P.top ?? P.y)) / 110, 0, 1), x = P.x + P.face * (a.at || 20), g = P.y; P.did = true; P.t1 = P.t; P.vx *= .2; ruffle(x, 74, 13); if (Math.abs(g - ground(P.x)) < 3 && !DEEP) mow(x - 24, x + 26);
  shake(3.4 + h * 4); kick(P.face * 2, 6 + h * 4); FX.dust(x, 12, 14, 80); FX.stone(x, g, 6 + h * 8, 100); FX.ring(x, g - 2, 30 + h * 26, '#ffd98a', .26, .3); lamp(x, g - 8, 80, '#ffc46a', .16); snd('stone'); snd('land', undefined, 1.3); snd('slam', undefined, .3 + h * .35); buzz('big'); freeze(.05);
  for (const f of G.foes) if (foeAlive(f) && !P.hits[0].has(f) && slotHit(P, a, {}, f)) { P.hits[0].add(f); land(f, a, { k: (1 + h * .8) * MOD.fall, w: 2.1 + h * .4, fell: true }); }
  if (MOD.quake) quake(P.x, g, P.hits[0]); if (a.wave) a.wave(h);
  const left = arm().northSteel ? bladeLimit(P.x, g, x - 26) : x - 26, right = arm().northSteel ? bladeLimit(P.x, g, x + 28) : x + 28;
  smite(left, right, g - 30, g + 4, P.face, 2.4, P.hits[0], { plunge: true }); trim(left, right, g - 20, g + 4, P.face);
}
/* ухватился за кромку: ладони на краю, нога наверх, выпрямился. Чем ниже достал, тем дольше тянется */
function grab(l, x) { const h = hOf(l, clamp(x, l.x0 + 1, l.x1 - 1)), d = P.y + h; P.pull = { l, d, t: lerp(.17, .31, clamp(d / 18, 0, 1)), x0: x, x1: clamp(x + P.face * 5, l.x0 + 3, l.x1 - 3) }; P.x = x; P.lag = d; P.y = -h; P.air = false; P.vx = P.vy = 0; P.left = P.skip = null; pSet('climb'); snd(l.wood ? 'stepStone' : 'step', undefined, 1.5); FX.dust(x + P.face * 6, 2, 4, 18); }
/* коснулся земли */
function touchDown(v) {
  P.fallV = v; const s = P.state; P.skip = P.left = null; P.coyote = 0; if (s === 'plunge') { plungeHit(); return; } if (s === 'downed' || s === 'die') return;
  const hard = v > 460; if (v > 790 && DEEP && bigFall(v)) return; ruffle(P.x, hard ? 40 : 26, hard ? 9 : 5); snd('land', undefined, hard ? 1.5 : .8); FX.dust(P.x, hard ? 12 : 5, 8, hard ? 56 : 32); if (hard) { shake(2.4); kick(0, 4); buzz('hit'); } if (s === 'jump' || s === 'air') { P.hard = hard; pSet('land'); }
}
/* сорвался в провал — на колья */
function impale(p) {
  if(p.north) return northFall(p);
  if (P.spiked || G.fall && LAND.saves?.(0, false, p)) return; P.spiked = p; P.air = false; P.vx = P.vy = 0; P.y = rim(p) + p.deep - 5; const x = lerp((p.x0 + p.x1) / 2, P.x, .35), y = P.y - 8; P.x = x + P.face * 17; /* тело ложится на спину и остаётся посередине */
  snd('hitBig'); snd('crunch', undefined, 1.2); if (p.id === 'bridge') { snd('splash', x, .6); FX.splash(x); } for (const [dx, cut] of [[-4, -80], [3, -96], [0, -88]]) FX.gash(x + dx, y, dx < 0 ? -1 : 1, cut, C.blood, 1.6); impact(x, y, 1, -90, 1.6, RED, '#ff6a4a'); FX.dust(x, 6, 10, 40); shake(6); kick(0, 7); freeze(.16); G.redness = 1; buzz('fall');
  if (P.state !== 'die') killPlayer(P.face); P.dieAnim = 'spiked'; P.t = 0;
}

/* сменить оружие на ходу */
function drawArm(n) { P.nextArm = n; P.nextWear = null; pSet('swap'); G.offer = null; }

/* свежая рана: часть её ещё можно вернуть ответным ударом, а отбитый удар возвращает её целиком */
const RALLY = { t: 2, keep: .6, gain: .3 };
function wound(n, hint = true) { const was = P.hp; P.hp -= n; P.lastHit = 0; P.chip = Math.max(P.hp, was - n * (1 - RALLY.keep)); P.rally = P.hp > 0 ? RALLY.t : 0; if (hint && P.hp > 0 && !G.seen.rally && G.foes.some(f => !f.dead && Math.abs(f.x - P.x) < 150)) { G.seen.rally = 1; FX.text(P.x, P.y - 80, 'Бей в ответ!', C.life[2]); } }
function regain(dmg, x, y) { if (dmg <= 0 || P.rally <= 0 || P.chip <= P.hp || P.state === 'die') return; const v = Math.min(P.chip - P.hp, dmg * (RALLY.gain + MOD.rally)); P.hp += v; FX.back(x, y, clamp(Math.round(v / 2), 2, 9)); snd('rally'); }

/* каким вихрем крутит это оружие */
const spinOf = a => a.spin === true ? 'sword' : a.spin;
/* у большого зверя рубят то, до чего достал клинок: f.parts(P, a, h) → { x, y, r, k, of } | null */
const slotHit = (P, a, h, f) => { const part = f.parts?.(P, a, h); f.touched = part || null; if (part !== undefined) return !!part && (!arm().northSteel || !walled(P.x, part.x, P.y, part.y)); if (!f.boss && (P.y - (f.fly ? 52 : 34) > f.y + 8 || P.y + (a.airy ? 26 : 12) < f.y - (f.mid || 22) * 1.9)) return false; if (f.boss && P.y < f.y - 112) return false; const dx = (f.x - P.x) * P.face * (h.side || 1); const inside = a.back && dx < 0 ? dx > -a.back - f.r : dx > (h.side ? -4 : -14 - f.r * .5) && dx < (h.reach || a.reach) + f.r;
  return inside && (!arm().northSteel || !walled(P.x, f.x, P.y, f.y));
};
/* спокойная стойка: на стоянке сразу, в пути — если постоять в тишине */
function atEase(dt) {
  if (P.state === 'rest' || P.state === 'wake' || P.state === 'pet') { P.calm = 9; P.ease = 1; return; }
  const quiet = (P.state === 'move' || P.state === 'stroll') && !G.inBoss && !G.foes.some(f => f.aware && !f.dead && Math.abs(f.x - P.x) < 280), still = quiet && Math.abs(P.vx) < 10; P.calm = still ? (P.calm || 0) + dt : 0;
  P.ease = clamp((P.ease || 0) + (still && P.calm > 3 || quiet && (P.x < 330 || LAND.atEase?.()) ? 2.6 : quiet ? -3 : -8) * dt, 0, 1);
}
function updPlayer(dt) {
  if(LAND.id==='prison' && G.taken.inCell)
    for(const k of ['light','heavy','arm','block','item']){ I.buf[k]=-9; I.down[k]=false; }
  atEase(dt); stepHook(dt); stepWings(dt); for (const f of HEROSTEP) f(dt); arm().tick?.(dt);
  const dir = I.axis(); if (P.drag > 0) P.drag -= dt; P.t += P.drag > 0 ? dt * .28 : dt; /* клинок вязнет в теле */
  P.inv = Math.max(0, P.inv - dt); P.lastHit += dt; P.wardT += dt; P.guarded += dt; P.ranT += dt; P.rollT += dt; P.burn = Math.max(0, P.burn - dt); P.fed = Math.max(0, P.fed - dt); P.keen = Math.max(0, (P.keen || 0) - dt); coolMight(dt); if (P.warm > 0) { P.warm -= dt; if (Math.random() < dt * 16) part(P.x + rnd(-8, 8), P.y - rnd(14, 34), rnd(-8, 8), rnd(-36, -12), rnd(.3, .7), pick(C.ember), { g: -20, glow: true, floor: false }); }
  if (P.stLock > 0) P.stLock -= dt; else if (!busyRegen[P.state] && !P.sprint) P.st = Math.min(maxSt(), P.st + (P.state === 'block' ? 20 : 48) * (P.fed > 0 ? 1.6 : 1) * MOD.regen * napping(dt) * (elOn(P, 'ice') > 0 ? .5 : 1) * dt);
  P.st = Math.max(-12, P.st); if (P.rally > 0) P.rally -= dt; else P.chip = Math.max(P.hp, P.chip - 60 * dt);
  if (LAND.id==='burrow'&&northR()?.dunk&&kettleCarry(northR(),dt,dir)) return;
  let want = 0; const s = P.state;
  if (s === 'move' || s === 'block') {
    if (P.sprint) P.ranT = 0; P.sprint = false;
    if (!pAct(dir)) {
      if (I.down.block) { if (s !== 'block') pSet('block'); want = Math.abs(dir) > .25 ? Math.sign(dir) * 38 : 0; if (Math.abs(dir) > .5 && !nearFoe(150)) P.face = Math.sign(dir); }
      else { if (s === 'block') pSet('move'); if (Math.abs(dir) > .2) { const f0 = P.face; P.face = Math.sign(dir); if (f0 !== P.face && Math.abs(P.vx) > 70) FX.dust(P.x + f0 * 5, 4, 3, 26); { const gl = gunLock(); if (gl) { P.face = gl; P.sprint = false; } else P.sprint = I.down.roll && P.st > 0 && Math.abs(dir) > .6; } want = Math.sign(dir) * (P.sprint ? 138 * MOD.run : Math.abs(dir) < .6 || gunLock() ? 48 : 90) * (elOn(P, 'ice') > 0 ? .78 : 1); if (P.sprint) { P.st -= 15 * MOD.roll * dt; P.stLock = .3; } } }
    }
    // Не тормозить импульс прыжка трением о землю в первый кадр.
    if (!P.air) P.vx = P.guarded < .16 ? P.vx * Math.exp(-7 * dt) : lerp(P.vx, want, 1 - Math.exp(-(want * P.vx < 0 ? 25 : want ? 19 : 21) * dt)); /* принятый удар протаскивает по земле */
  } else if (s === 'jump') updJump(dt, dir);
  else if (s === 'land') { const w = Math.abs(dir) > .3 ? Math.sign(dir) * (P.hard ? 20 : 74) : 0; P.vx = lerp(P.vx, w, 1 - Math.exp(-12 * dt)); if (P.t > (P.hard ? .12 : .016) && pAct(dir)) return; if (P.t >= (P.hard ? .3 : .13)) pSet('move'); }
  else if (s === 'climb') { const u = P.t / P.pull.t; P.vx = 0; P.lag = P.pull.d * (1 - smooth((u - .12) / .8)); P.x = lerp(P.pull.x0, P.pull.x1, smooth(u)); if (u > .8 && pAct(dir)) { P.lag = 0; return; } if (u >= 1) { P.lag = 0; pSet('move'); } return; }
  else if (s === 'plunge') updPlunge(dt);
  else if (s === 'ladder') { updLadder(dt, dir); return; }
  else if (s === 'ride') { LAND.ride(dt, dir); return; }
  else if (s === 'haul') { if (updHaul(dt)) return; }
  else if (s === 'ward') { const m = measure(P.vs); P.vx = m !== null ? P.t < .13 ? P.face * m : P.vx * Math.exp(-14 * dt) : P.t < .06 ? P.face * 78 : P.vx * Math.exp(-12 * dt); if (P.t > .14 && pAct(dir)) return; if (P.t >= .22) pSet(I.down.block ? 'block' : 'move'); }
  else if (s === 'roll') {
    const u = P.t / .46; P.vx = P.face * (u < .75 ? 205 : 205 * (1 - u) * 3) * MOD.glide * (P.skim ? 1.42 : 1); P.rollT = 0; if (P.skim && Math.random() < dt * 26) plashAt(P.x, 1.1);
    if (P.t > .37 && P.st > 0 && I.has('light')) { I.take('light'); strike(dir, 'rise'); } else if (P.t > .4 && (I.has('roll') || I.has('block') || I.has('jump'))) P.state = 'move'; else if (P.t >= .46) { pSet('move'); FX.dust(P.x, 3); }
  } else if (s === 'hop') { P.vx = P.t < .2 ? -P.face * 190 : P.vx * Math.exp(-14 * dt); if (P.t >= .34 || P.t > .24 && (I.has('block') || I.has('jump'))) pSet('move'); }
  else if (s === 'art') { updArt(dt, dir); if (P.state === 'art' && P.t > 9) pSet('move'); }
  else if (ATK[s]) {
    const a = ATK[s], hs = a.hits || [a], g = P.y, dashing = P.t > a.dash[0] && P.t < a.dash[1]; if (!a.airy) P.vx = dashing && P.drag <= 0 ? P.face * a.dash[2] : P.vx * Math.exp(-18 * dt); else if (!P.air) P.vx *= Math.exp(-12 * dt);
    if (a.room && !dashing && P.t < a.dash[0]) { const f = nearFoe(60, P.face), lack = f && !f.boss && level(f.y, 36) ? f.r + a.gap - Math.abs(f.x - P.x) : 0; if (lack > 1) P.vx = -P.face * Math.min(190, lack * 15); }
    if (P.whoosh < hs.length && P.t >= hs[P.whoosh].from - .05) { P.whoosh++; snd(a.heavy || a.big ? 'swing2' : a.thrust ? 'thrust' : 'swing', undefined, a.w > 1.4 ? 1.25 : 1); }
    if (s === 'lunge' && dashing || a.spin && P.t < a.to) FX.dust(P.x - P.face * 6, 1, 4, 24);
    if (a.shove && !P.shoved && P.t >= a.shove) { P.shoved = true; for (const f of G.foes) if (foeAlive(f) && !f.boss && slotHit(P, { reach: 26 }, {}, f)) { f.vx = P.face * (f.heavyBody ? 40 : 90); f.jolt(P.face, .9); snd('block', f.x, .7); FX.sparks(P.x + P.face * 18, g - 24, P.face, 5); } }
    hs.forEach((h, i) => { if (P.state !== s || P.t < h.from || P.t > h.to) return; reap(a, h, P.hits[i]); for (const f of G.foes) if (P.state === s && foeAlive(f) && !P.hits[i].has(f) && slotHit(P, a, h, f)) { P.hits[i].add(f); if (crossed(f, a, h)) clashWith(f, a); else land(f, a, h); } });
    if (P.state !== s) return;
    if (!P.boom && !a.ranged && (a.heavy || a.thud) && P.t >= (a.thud || a.land || Math.max(a.from,.09))) {
      P.boom=true;steelGround(a,g);
    }
    if (!P.wave && P.t >= a.from) {
      P.wave = true;
      if (a.heavy && !a.ranged && MOD.dawn && P.charge > .96 && !G.fall && BAG.arm !== 'dawn') sendDawn(.5);
      if (a.wave) a.wave();
    }
    if (P.t >= a.chain && P.st > 0 && I.has('light')) {
      // Повторное нажатие в миг контакта (включая стоп-кадр).
      // Ранний ввод по-прежнему продолжает обычную серию.
      const since = I.buf.light - P.beatAt;
      const link = P.beatAt != null && since >= 0 && since <= .165;
      I.take('light');
      if (Math.abs(dir) > .3) P.face = Math.sign(dir);
      strike(0, a.next);
      if (P.state === a.next) P.inStep = link;
    }
    else if (P.t >= a.chain - .04 && P.st > 0 && I.has('heavy')) { if (tryArt(dir)) return; I.take('heavy'); if (Math.abs(dir) > .3) P.face = Math.sign(dir); if (ATK.flip) { strike(0, 'flip'); return; } pSet('charge'); P.t = .1; P.charge = 0; } /* сильный удар серии замахивается с хода */
    else if (P.t >= a.roll && I.has('block')) { I.take('block'); ward(dir); }
    else if (P.t >= a.roll && (I.has('roll') || I.has('jump') || I.down.block && s !== 'poke')) { P.state = 'move'; }
    else if (P.t >= (a.spin ? VORTEX[spinOf(a)].end : animLen(a.anim || s)) / (a.rate || 1)) { if (P.air) { pSet('jump'); P.t = .3; } else pSet(s === 'poke' && I.down.block ? 'block' : 'move'); }
  } else if (s === 'charge') {
    const w0 = ATK.smash.wind || .28, g = P.y; P.vx *= Math.exp(-14 * dt); if (P.t > w0 + .02) { const c = P.charge; P.charge = clamp((P.t - w0 - .02) / .75, 0, 1); if (Math.floor(c * 4) !== Math.floor(P.charge * 4) && P.charge < 1) buzz('tap'); if (c < 1 && P.charge >= 1) { FX.glint(P.wx(P.tip ? P.tip[0] : 0), P.wy(P.tip ? P.tip[1] : 0)); FX.embers(P.x, g - 40, 8, 40); lamp(P.x, g - 40, 72, '#ffc46a', .2); buzz('hit'); } }
    if ((I.has('roll') || I.has('jump')) && P.t < w0) P.state = 'move'; else if (P.t > w0 && (!I.down.heavy || P.t > w0 + 1.22)) swing('smash');
  } else if (s === 'riposte') updRiposte(dt);
  else if (s === 'drink') {
    const g = P.y, q = MOD.sip ? 1.9 : 1; P.vx = Math.abs(dir) > .3 ? Math.sign(dir) * (MOD.sip ? 66 : 24) : 0; if (P.t > .2 / q && !P.gulp) { P.gulp = true; snd('drink'); }
    if (!P.did && P.t >= .72 / q) { P.did = true; P.flasks--; P.hp = Math.min(maxHp(), P.hp + maxHp() * .45 * Math.max(.2, 1 + (MOD.horn || 0))); P.chip = P.hp; P.rally = 0; snd('heal'); if (elOn(P, 'venom') > 0) { FX.text(P.x, g - 74, 'Яд вымыт', C.gold[2]); } healEl(P, 'venom'); signAt('hp', 0, -62, { who: P, z: .8, d: 1.1 }); lamp(P.x, g - 24, 84, '#ffd975', .4); if (MOD.warm) { P.warm = 6; FX.text(P.x, g - 74, 'Кровь горит', C.ember[3]); } for (let i = 0; i < 16; i++) part(P.x + rnd(-10, 10), g - rnd(36), rnd(-8, 8), rnd(-50, -14), rnd(.4, .9), pick(C.gold), { g: -20, glow: true }); }
    if (P.t >= .98 / q || (P.did && (I.has('roll') || I.has('block')))) { P.gulp = false; P.state = 'move'; P.t = 0; }
  } else if (s === 'throw' || s === 'oil') actItem(s, dt, dir);
  else if (s === 'open') actOpen(dt);
  else if (s === 'swap') { P.vx = lerp(P.vx, Math.abs(dir) > .3 ? Math.sign(dir) * 60 : 0, .2); if (!P.did && P.t >= .13) { P.did = true; if (P.nextWear) donned(P.nextWear); else { BAG.arm = P.nextArm; refit(); } snd('swap'); saveGame(); } if (P.t >= .3 || P.did && (I.has('light') || I.has('roll') || I.has('heavy') || I.has('block'))) pSet('move'); }
  else if (s === 'parry') { P.vx *= Math.exp(-10 * dt); if (P.t > .1 && (I.has('light') || I.has('roll') || I.has('heavy') || I.has('block') || I.has('jump'))) P.state = 'move'; else if (P.t >= .4) pSet('move'); }
  /* мой клинок отбили: сперва вернётся защита, потом перекат, последним — удар */
  else if (s === 'rebuff') { const k = P.brief ? .6 : 1; P.vx *= Math.exp(-7 * dt); if (P.t > .1 * k && I.has('block')) { I.take('block'); ward(dir); } else if (P.t > .16 * k && (I.has('roll') || I.has('jump')) || P.t > .32 * k && (I.has('light') || I.has('heavy'))) P.state = 'move'; else if (P.t >= .46 * k) pSet('move'); }
  else if (s === 'hurt') { P.vx *= Math.exp(-6 * dt); if (P.t >= .34) pSet('move'); }
  else if (s === 'broken') { P.vx *= Math.exp(-6 * dt); if (P.t >= .8) pSet('move'); }
  else if (s === 'downed') updDowned(dt, dir);
  else if (s === 'enter') { P.vx = 46; P.inv = .5; if (P.x >= ARENA.x0 + 18) { pSet('move'); startBoss(); } }
  else if (s === 'cast') { P.vx = 0; } else if (s === 'pet') { P.vx = 0; if (P.t > 2.3) pSet('move'); }
  else if (s === 'stroll') { const q = P.stroll, d = q.x - P.x; if (Math.abs(d) < 1.5 || P.t > 1.4) { if (Math.abs(d) < 1.5) P.x = q.x; P.vx = 0; q.then(); } else { P.face = Math.sign(d); P.vx = P.face * Math.min(66, Math.abs(d) * 8 + 16); } }
  else if (s === 'rest' || s === 'wake') { P.vx = 0; if (s === 'wake' && P.t > .56) pSet('move'); }
  else if (s === 'die') { if (!P.air) P.vx *= Math.exp(-5 * dt); }

  /* движение, стены и тела */
  let nx = P.x + P.vx * dt * (LAND.slog && !P.air ? LAND.slog(P.x) : 1); const lo = G.inBoss ? ARENA.x0 : P.state === 'stroll' ? -40 : LAND.lo || 40, hi = G.inBoss ? ARENA.x1 - 6 : G.bossDead ? (P.state === 'stroll' ? 9e4 : LAND.hi || ARENA.x1 - 6) : P.state === 'enter' ? ARENA.x1 : FOGX - 29;
  if (!['roll', 'die', 'hop', 'downed', 'riposte'].includes(P.state) && !artIs('thru')) for (const f of G.foes) if (foeAlive(f) && !still(f) && !f.fly && !f.kneeling && !f.airy && !['leap', 'over', 'down', 'rush'].includes(f.state) && (f.boss || level(f.y, 36))) { const m = f.r + (f.boss ? 8 : BODY), dx = nx - f.x; if (Math.abs(dx) < m) { const k = (m - Math.abs(dx)) * Math.sign(dx || -P.face); nx += k * Math.min(1, dt * 14); if (!f.boss && !f.heavyBody) jostle(f,-k * Math.min(1, dt * 5)); if (Math.sign(P.vx) === -Math.sign(dx)) nx = P.x + (nx - P.x) * .3; } }
  /* рывок удара кончается на длине клинка, а не внутри врага */
  const mv = ATK[P.state]; if (mv && !mv.ranged) for (const f of G.foes) if (foeAlive(f) && (!f.boss || mv.room) && f.state !== 'down' && level(f.y, 36) && (f.x - P.x) * P.face > 0) { const lim = f.x - P.face * (f.r + (f.boss ? 16 : mv.gap || GAP)); if ((nx - lim) * P.face > 0) nx = (P.x - lim) * P.face > 0 ? P.x : lim; }
  nx = clamp(nx, lo, hi); if (LAND.hold) nx = LAND.hold(nx); if (DEEP) nx = blocked(P.x, nx, P.y, 8, 38, P.air ? 2 : 13);
  const was = P.x;
  if (P.spiked) { P.vx = 0; return; } P.brink = Math.max(0, P.brink - dt * 5);
  if (P.air) {
    /* под кромкой провала: дотянулся до края — ухватится, нет — летит вниз вдоль стены */
    const pit = pitAt(nx) || pitAt(P.x); if (pit && !pit.mire) { const far = nx > (pit.x0 + pit.x1) / 2, e = far ? pit.x1 : pit.x0, k = far ? 1 : -1, dep = P.y - (pit.h === undefined ? ground(e) : -pit.h); if (dep > pit.deep - 5) { P.x = clamp(nx, pit.x0 + 8, pit.x1 - 8); impale(pit); return; } if (dep > 1) { if (P.state === 'jump' && dep < 22 && P.vx * k > 12 && Math.abs(nx - e) < 9) { P.face = k; grab({ x0: far ? e : e - 60, x1: far ? e + 60 : e, h: pit.h ?? -ground(e + k * 6) }, e + k * 3); return; } nx = clamp(nx, pit.x0 + 6, pit.x1 - 6); if (dep > 16) { P.vx *= Math.exp(-5 * dt); nx = lerp(nx, (pit.x0 + pit.x1) / 2, 1 - Math.exp(-7 * dt)); } } }
    const y0 = P.y; let g = floorY(nx, y0); if (LAND.soft) g = LAND.soft(nx, g, 0); P.vy += (P.state === 'downed' || P.state === 'die' ? 980 : JUMP.g) * dt; P.y += P.vy * dt; P.x = nx; if (P.vy < 0 && (DEEP ? rockAt(nx, 45 - P.y) : LAND.lid && LAND.lid(nx, y0, P.y))) { P.vy = 0; P.y = y0; }
    if (P.vy > 0 && P.y >= g) { const v = P.vy; P.y = g; P.air = false; P.vy = 0; touchDown(v); }
    /* чуть не достал до края — подтягивается */
    else if (P.state === 'jump' && P.vy > -70 && P.vy < 260) { const l = LEDGES.find(l => { if (l === P.left || l.off || nx < l.x0 - 9 || nx > l.x1 + 9) return false; const q = P.y + hOf(l, clamp(nx, l.x0 + 1, l.x1 - 1)); return q > 1 && q < 19 && (!l.solid || (nx < l.x0 + 3 ? P.face > 0 : nx > l.x1 - 3 && P.face < 0)); }); if (l) grab(l, nx); }
    if (P.skip && P.y > -hOf(P.skip, P.x) + 4) P.skip = null; if (DEEP && P.y > 200) overboard();
  } else {
    /* с края сходят только шагом: удар и щит останавливаются на кромке, а в провал — только прыжком */
    const free = ['move', 'enter', 'stroll', 'roll', 'hurt', 'broken', 'downed'].includes(P.state), knocked = ['hurt', 'broken', 'downed'].includes(P.state);
    /* шагом и от простого удара удерживается на краю, с разбега срывается; сбитый с ног улетает по воздуху */ const lip = PITS.find(p => !p.mire && nx > p.x0 - 4 && nx < p.x1 + 4 && here(p) && (p.below==null || P.y>=p.below)); if (lip && !P.sprint) {
      const l = P.x < (lip.x0 + lip.x1) / 2, e = l ? lip.x0 - 4 : lip.x1 + 4; if ((nx - e) * (l ? 1 : -1) > 0) { nx = (P.x - e) * (l ? 1 : -1) > 0 ? P.x + clamp(e - P.x, -60 * dt, 60 * dt) : e;
        if (knocked) { if (!P.brink) { snd('step'); FX.stone(e, P.y, 5, 40); } P.vx = 0; P.brink = 1; } else if (P.state === 'move') { P.vx = 0; if (Math.abs(dir) > .2 && dir > 0 === l) { if (!P.brink) { snd('step', undefined, .8); for (let i = 0; i < 5; i++) part(e + P.face * rnd(5, 9), P.y + 1, P.face * rnd(6, 30), rnd(-20, 10), 1.2, pick(C.stone), { g: 420, s: Math.random() < .4 ? 2 : 1 }); } P.brink = Math.min(1, P.brink + dt * 12); } } } } let g = floorY(nx); if (g - P.y > 7 && !free) { nx = P.x; g = floorY(nx); }
    const from = ledgeAt(P.x, P.y); P.x = nx; if (g - P.y > 7) { P.left = from; P.air = true; P.vy = 20; P.leapV = P.sprint ? JUMP.run : JUMP.walk; P.coyote = .13; P.slashed = false; if (P.state === 'move' || P.state === 'roll') { pSet('jump'); P.t = .3; } } else P.y = LAND.soft ? LAND.soft(nx, g, dt) : g;
    if (!P.air && Math.abs(P.y - ground(nx)) < 2) { P.safe = brink(nx, 14); P.safeY = P.y; }
  }
  /* шаги */
  const sp = Math.abs(nx - was); if ((P.state === 'move' || P.state === 'block' || P.state === 'enter' || P.state === 'stroll' || P.state === 'drink') && sp > .15 && P.guarded > .16) { const a = P.ph; P.ph += sp * TAU / cycOf(P.vx) * (Math.sign(nx - was) === P.face ? 1 : -1); if (Math.floor(a / Math.PI) !== Math.floor(P.ph / Math.PI)) { snd(LAND.tread ? LAND.tread(P.x, P.y) : surfaceAt(P.x) === 'grass' ? 'step' : 'stepStone', undefined, P.sprint ? 1.2 : .8); if (P.sprint) FX.dust(P.x - P.face * 4, 3, 3, 20); } }
  if (P.guarded < .2 && sp > .4 && Math.random() < .7) FX.dust(P.x + P.face * rnd(2, 8), 1, 3, 16);
}
/* добивание: клинок входит, враг повисает на нём, удар ногой сбрасывает его с лезвия */
function updRiposte(dt) {
  /* враг висит на острие, а перед пинком герой подшагивает к нему */
  const f = P.target, bulk = f && (f.boss || f.huge), press = arm().press, far = f ? f.r + (press ? bulk ? 36 : 50 : bulk ? 24 : arm().rip === 'pikeRip' ? 48 : arm().over ? 41 : 36) : 0, close = f && !bulk && !press ? f.r + 21 : far, gap = lerp(far, close, smooth((P.t - .4) / .1)), g = P.y;
  P.vx = P.t < .16 && f ? clamp((f.x - P.face * (far + 7) - P.x) * 14, -300, 300) : P.t > .16 && P.t < .22 ? P.face * 120 : P.t > .4 && P.t < .5 ? P.face * (far - close) * 10 : 0;
  if (P.stage === 0 && P.t >= (arm().ripAt || (arm().sling ? .245 : .2))) {
    P.stage = 1; if (f && !f.dead) {
      const big = bulk ? 105 : 82, hp = f.hp, at = f.boss && f.heartAt, x = at ? f.wx(at[0]) : f.x - P.face * f.r * .4, y = at ? f.wy(at[1]) : g - (f.mid || 22); P.doom = !bulk && f.hp <= Math.round(big * power() * MOD.crit);
      FX.ring(x, y, 25, '#ffe9b0', .2);
      let result=P.doom?'kill':'hit';
      if (P.doom) { f.bar = 4; f.lastDmg = f.hp; f.dmgT = G.t; f.hp = 1; f.flash = FLASH; } else result=f.hurt({ arm: BAG.arm, dmg: Math.round(big * power() * MOD.crit), poise: 0, dir: P.face, crit: true, w: 2.6 });
      if (!bulk && !press) f.set('impaled'); regain(hp - (P.doom ? 0 : f.hp), x, y); might(MIGHT.crit); if (gunOn()) xbFeed(.66);
      const id=artId(),blunt=!!press||arm().mv.atk1.blunt;
      steelImpact(f,result,{id,x,y,dir:P.face,cut:press?80:4,w:2.6,heavy:true,crit:true,exact:!!at,
        thrust:!blunt&&!arm().sling&&!arm().off,blunt});
      G.slow = .24; shake(4);
      if (press) { P.stage = 3; const u = P.x + P.face * 60; press(u, g); if (!bulk) { if (P.doom) f.die({ dir: P.face, w: 2.8, crit: true, fell: true }); else f.fell(P.face, 60, 70); } } /* молот не держит врага на острие: он вбивает его в землю */
    }
  }
  if (P.stage === 1 && f && !bulk && !f.dead && f.state === 'impaled') { if (DEEP && LAND.north) jostle(f, P.x + P.face * gap - f.x); else f.x = P.x + P.face * gap; f.face = -P.face; f.vx = 0; if (P.t > .26 && P.t < .48 && steelSurface(f,'hit') === 'flesh' && Math.random() < .5) FX.gore(f.x - P.face * 3, g - (f.mid || 22), -P.face * .3, f.gore, 1); }
  if (P.stage === 1 && P.t >= .5) { P.stage = 2; if (f && !bulk && !f.dead) { const x = f.x, y = g - 18; steelImpact(f,'hit',{id:'bare',x,y,dir:P.face,w:1.75,blunt:true,cut:0}); shake(2.6); if (P.doom) f.die({ dir: P.face, w: 2.4, crit: true, fell: true }); else f.fell(P.face, 190, 170); } }
  if (P.t >= (press ? 1 : .86) || P.t > .66 && (I.has('light') || I.has('roll') || I.has('heavy') || I.has('block'))) pSet('move');
}
/* сбит с ног: полёт, удар о землю, подняться. Кувырок поднимает раньше */
function updDowned(dt, dir) {
  if (P.air) return; if (!P.did) { P.did = true; P.t1 = P.t; snd('fall'); FX.dust(P.x, 12, 12, 60); shake(2.6); kick(0, 4); buzz('fall'); P.vx *= .5; }
  const u = P.t - P.t1; P.vx *= Math.exp(-8 * dt); if (u > .2 && u < .5 && I.has('roll') && P.st > 0) { I.take('roll'); dodge(Math.abs(dir) > .3 ? dir : -P.face); if (P.state === 'hop') pSet('roll'); P.inv = .4; return; }
  if (u > .3 && u - dt <= .3) P.inv = Math.max(P.inv, .55); if (u >= .8) pSet('move');
}
function land(f, a, h = a) {
  const part = f.touched; if (!part) return landOn(f, a, h); const { x, y, r } = f; f.x = part.x; f.y = part.y; f.r = part.r; const out = landOn(f, a, h); f.x = x; f.y = y; f.r = r; f.touched = null; if (out !== 'immune') part.of?.hurt?.(part.of, a); return out;
}
function landOn(f, a, h = a) {
  const keen = (P.keen > 0 ? 1.5 : 1) * (P.warm > 0 ? 1.2 : 1), k = (a.heavy ? 1 + P.charge * .9 : 1) * (h.k || 1) * keen, surprise = !f.boss && (f.state === 'idle' || f.state === 'work' || still(f)) && !f.aware, w = (h.w || a.w || 1) + (a.heavy ? P.charge * .4 : 0), hp = f.hp, fire = P.burn > 0 ? a.art ? 2 : 7 : 0, dir = P.face * (h.side || 1), cut = h.cut ?? a.cut, hy = f.y - (f.boss ? 34 : f.state === 'down' ? 7 : f.mid || 22);
  const rear = arm().rear && !f.boss && !h.side && f.face === dir && !surprise ? arm().rear : 1; /* нож в спину */
  // После hurt щит уже может быть отброшен. При обходе кистенём
  // удар приходится в корпус даже сквозь поднятый щит.
  const braced = (a.heavy || a.breaks) && !a.over && f.face === -dir && f.guarding?.();
  const nine = nineK() * luckK(), rune = a.art ? 1 : runeBlow(a), r = f.hurt({ arm: BAG.arm, dmg: Math.round((a.dmg * k * (surprise ? Math.max(MOD.surprise, arm().rear || 0) : rear) * rushK() + fire) * power() * nine * rune * elBreak(f, a)), poise: a.poise * k * rune * (MOD.ram > 0 && P.state === 'lunge' ? 1.5 : 1), dir, heavy: a.heavy || a.breaks, full: !!(a.heavy || a.art), w, cut, thrust: a.thrust, crash: a.crash, fell: h.fell || nine > 2 || lungeRam(f), blade: !a.airy && !a.over && !a.art, over: a.over });
  if (arm().northSteel && r !== 'hit' && r !== 'kill' && f.el?.ice?.crack) f.el.ice.crack = 0; /* щит принял удар, лёд уцелел */
  if (r === 'none') return r;
  // На один замах приходится одна отдача выносливости, даже если
  // лезвие прошло сквозь ряд или задело соперника несколькими частями.
  const touch = !a.art && !a.airy && !a.heavy && !a.over && (r === 'hit' || r === 'kill');
  const inStep = touch && P.inStep && P.beatAt == null;
  if (touch) P.beatAt = now();
  if (inStep) {
    P.st = Math.min(maxSt(), P.st + 3);
    const x = f.x - dir * f.r * .5;
    FX.glint(x, hy); FX.sparks(x, hy, dir, 5, C.gold);
    snd('runeSet', x, .42);
  }
  if (r === 'hit' || r === 'guard') pressStance(f, a.poise * k * rune * (inStep ? 1.28 : 1), dir, r === 'guard'); /* каждый удар расшатывает стойку */
  const hx = f.x - dir * f.r * .5;
  if (r === 'parry') {
    if (rune > 1) P.might = .5;
    G.jit = f; rebuffed(f, a, dir);
    return;
  }
  if (rune > 1 && r === 'immune') P.might = 1;
  else if (rune > 1) runeStruck(hx, hy, dir);
  const shot = h.shot === true || a.shot === true;
  const id = shot && (h.id || a.id) || (disarmed() ? 'bare' : artId());
  const q = steelImpact(f, r, {
    id, x:h.x ?? a.x ?? hx, y:h.y ?? a.y ?? hy, dir, cut, w, shot,
    element:h.element || a.element || (h.el || a.el)?.[0],
    heavy:a.heavy, charge:P.charge, thrust:h.thrust ?? a.thrust, blunt:h.blunt ?? a.blunt,
    own:h.own, art:a.art, second:a.smear2 && !a.smear,
    broken:braced && (r==='hit'||r==='kill'), linked:inStep, volume:h.vol ?? (w>=1.2?1:.9)
  });
  if (r === 'guard') {
    if (a.art || shot) return r;
    P.vx = -dir * 130;
    P.t = Math.max(P.t, a.to ?? P.t);
    P.st -= 8; P.stLock = .6;
    return;
  }
  if (r === 'immune' || !q) return r;
  nineHit(hx, hy); luckHit(hx, hy);
  if (lungeRam(f)) ramHit(f, hx, hy, dir);
  if (rune === 1 && !a.art) might(MIGHT.hit * a.dmg * k / 18);
  if (fire || a.burns) { FX.embers(hx, hy, 8, 70); ignite(f, a.burns || 1.2); }
  elCracked(f, hx, hy);
  if (r === 'hit') bladeEl(f, a, h, w);
  regain(hp - f.hp, hx, hy);
  { const pu = h.push ?? a.push; if (pu && r === 'hit' && !f.boss) f.vx = dir * pu * (f.heavyBody ? .4 : 1); }
  if (r === 'kill' && !f.boss) { G.slow = Math.max(G.slow, .18); lamp(hx, hy, 112, '#ffb060', .28); FX.embers(f.x, f.y - 22, 14, 90); }
  if (surprise) shout(f, 'Врасплох', C.spark[1]); else if (rear > 1) shout(f, 'В спину', C.spark[1]); if (P.keen > 0) { P.keen = 0; FX.ring(hx, hy, 26, '#ffb060', .2); FX.sparks(hx, hy, dir, 8); } if (gunOn()) xbFeed(r === 'kill' ? .5 : a.art ? .2 : .34); return r;
}

/* ---------- удар по герою ---------- */
/* отбито: мир замирает, оружие врага отлетает, открывается добивание */
function deflect(o, from) {
  const boss = o.src && o.src.boss, it = o.it || (o.src && o.src.fly ? o.src : null), line = it ? it.y < P.y - 37 ? 'hi' : it.y > P.y - 17 ? 'lo' : 'md' : o.low ? 'lo' : o.src && o.src.state === 'atk' ? lineOf(o.cut, o.src.atk && o.src.atk.thrust) : 'md'; pSet('parry'); const [x, y] = crossBlades(o.src, from, 'tn', line, false, it); if (o.it) { o.it.x = x + from * 4; o.it.y = y; } P.inv = .45; P.st = Math.min(maxSt(), P.st + 24); P.vx = -from * (boss ? 70 : 60);
  if (P.rally > 0 && P.chip > P.hp) { FX.back(x, y, 8); P.hp = P.chip; P.rally = 0; }
  if (MOD.mend > 0 && P.hp < maxHp()) { P.hp = Math.min(maxHp(), P.hp + MOD.mend); P.chip = Math.max(P.chip, P.hp); FX.back(x, y, 5); }
  might(MIGHT.parry); if (MOD.gust) gust(x, y, o.src);
  snd('parry', P.x); AU.hush?.(.7); buzz('parry'); freeze(G.calm ? .1 : .16); G.slow = .42; shake(3.4); kick(from * 7, -2); zoom(x, y, .085);
  steel([x, y], from, 1.6, o.src); FX.ring(x, y, 46, '#ffe2a0', .22); G.rings[G.rings.length - 1].thin = 1 + (G.t * 60 | 0) % 97; lamp(x, y, 96, '#c98a3a', .26); G.hush = { x, y, t: 0, k: 1 };
  FX.text(P.x + from * 8, P.y - 74, 'Отбито!', C.gold[2]); G.floats[G.floats.length - 1].t = .08; G.jit = o.src; o.src && o.src.parried && o.src.parried(line); arm().caught?.(o, true); G.parries = (G.parries | 0) + 1;
  const L = G.lesson; if (L) { L.stage = 'strike'; L.t = 0; L.f = o.src; G.taken.parry = 1; saveGame(); } return 'parry';
}
/* возвращает исход */
function strikePlayer(o) {
  if (P.state === 'die' || G.mode !== 'play') return 'none'; if (P.inv > 0 || G.god) { if (P.inv > 0) { scent(); nick(o); if (o.unblock && P.state === 'roll') feels('glad', .8, 4); } return 'dodge'; }
  /* низкий удар и волну по земле можно перепрыгнуть */
  if (o.low && altOf() > (P.air ? 9 : o.src && o.src.boss ? 30 : 9)) { if (P.air && !P.hopped) { P.hopped = true; FX.dust(P.x, 4, 9, 40); snd('rally'); G.slow = Math.max(G.slow, .1); if (!G.seen.over) { G.seen.over = 1; FX.text(P.x, P.y - 60, 'Перепрыгнул!', C.gold[2]); } } return 'none'; }
  const from = Math.sign(o.x - P.x) || -P.face, y = P.y, wall = !!(o.unblock && MOD.bulwark && o.src && P.state === 'block'), front = P.face === from && (!o.unblock || wall) && !P.air && !gunOn(), hard = wall || o.stam > 32; /* башенный щит держит и то, что щитом не держат */
  if (front && o.parry && (P.state === 'ward' && P.wardT < P.wardW || P.state === 'parry' && P.t < .3)) return deflect(o, from);
  if (front && (P.state === 'block' || P.state === 'ward' || P.state === 'parry' || P.state === 'poke' || P.state === 'counter' && P.t < .1)) {
    P.st -= (wall ? Math.max(46, o.stam || 0) : o.stam) * MOD.guard * (o.ks || 1); P.stLock = .7; if (wall) { FX.ring(P.x + P.face * 12, y - 26, 40, '#ffcf8a', .24); FX.dust(P.x + from * 6, 8, 12, 60); if (!G.seen.wall) { G.seen.wall = 1; FX.text(P.x, y - 62, 'Щит держит!', C.gold[2]); } } P.vx = -from * (o.push || 80) * 1.15; P.guarded = 0; if (MOD.thorn && o.src && Math.abs(o.x - P.x) < 72) thorn(o.src); P.jolt(-from, hard ? 1.25 : .9); snd(hard ? 'blockBig' : 'block', P.x); buzz(hard ? 'hard' : 'block'); FX.sparks(P.x + P.face * 11, y - 24, P.face, hard ? 18 : 11); FX.ring(P.x + P.face * 9, y - 24, hard ? 22 : 14, '#ffe2a8', .14); lamp(P.x + P.face * 12, y - 24, hard ? 84 : 60, '#ffd08a', .12); freeze(hard ? .085 : .06); kick(-from * (hard ? 6 : 4), hard ? 2 : 0); shake(hard ? 2.6 : 1.5); G.jit = P;
    if (P.st <= 0) { P.st = 0; wound(o.dmg * .35 * shelter(o)); P.flash = FLASH; pSet('broken'); snd('hitBig', P.x, .7); AU.muffle?.(.6); buzz('hurt'); FX.text(P.x, y - 58, 'Защита пробита', hex('#e06a4a')); if (P.hp <= 0) killPlayer(from); return 'broken'; }
    arm().caught?.(o, false); return 'block';
  }
  if (plated(o, from)) return 'block';
  o = { ...o, dmg: o.dmg * shelter(o) * (G.mercy > 1 ? spare() : 1) * (artIs('firm') ? .6 : 1) };
  const jar = o.dmg / (o.k || 1), fell = o.fell || P.air || o.dmg > maxHp() * .36, k = clamp(1 + jar / 30, 1, 2.4), firm = P.hp > o.dmg && (artIs('firm') || raging() && !P.air || !fell && MOD.steady > 0 && (!!ATK[P.state] || P.state === 'charge')); /* в двергских латах замах не сбить */
  nineLost(); wound(o.dmg,!o.carry); if (o.src && !(o.src.plan && o.src.plan.length)) foeFeels(o.src, 'glad', .95, 6); P.flash = FLASH; if (!firm) { P.vx = -from * (o.push || 90); P.face = from; } P.gulp = false; P.sprint = false; G.jit = P; if (G.lesson) G.lesson = null;
  const hx = P.x + from * 5, hy = y - 24, cut = o.cut ?? -18; FX.gash(hx, hy, -from, cut, C.blood, 1 + k); FX.cut(hx, hy, cut * RAD, -from * 16, '#ffb0a0'); impact(hx, hy, -from, cut, k, RED, '#ff6a4a'); shake(1.8 + jar / 9); freeze(.05 + jar * .0022); G.redness = .5 + jar * .006; snd('hurt'); if (jar > 22) { snd('hitBig', P.x, .75); AU.muffle?.(.35 + jar / 60); } buzz(fell ? 'fall' : 'hurt');
  if (P.hp <= 0 && !scaleSaves()) { killPlayer(from, fell); return 'hit'; }
  if (firm) { P.inv = .32; P.jolt(-from, .8); snd('hitMail'); FX.sparks(hx, hy, from, 9); return 'hit'; }
  if (fell) { P.rally += 1.3; pSet('downed'); P.air = true; P.vy = -200; P.vx = -from * Math.max(130, (o.push || 130) * .95); P.inv = 1.25; } else { pSet('hurt'); P.inv = .5; }
  return 'hit';
}
function killPlayer(from, fell) {
  if (LAND.saves?.(from, fell)) return; /* в ночь падения руна жизни ещё у героя */
  P.hp = 0; P.rally = 0; P.might = 0; pSet('die'); P.dieAnim = fell && from === P.face ? 'dieBack' : 'die'; P.vx = -P.face * (fell ? 130 : 60); G.deaths++; G.mercy = Math.min(6, (G.mercy | 0) + 1); G.slow = .6; snd('dead'); AU.music(null); AU.muffle?.(1.6);
  const sx = nearPit(P.x, 6) ? P.safe : P.x, sl = LEDGES.find(l => !l.off && sx > l.x0 + 4 && sx < l.x1 - 4 && Math.abs(-hOf(l, sx) - (P.air && P.safeY !== undefined && DEEP ? P.safeY : P.y)) < 6);
  G.stain = G.embers > 0 ? { land: LAND.id, x: G.inBoss ? clamp(sx, ARENA.x0 + 20, ARENA.x1 - 30) : clamp(sx, 60, FOGX - 30), n: G.embers, arena: !!G.inBoss, h: sl ? hOf(sl, sx) : DEEP ? -P.safeY : 0 } : null; G.embers = 0; G.orbs = []; G.lesson = null;
  G.banner = { s: 'ВЫ ПОГИБЛИ', c: 'dead', t: 0, dur: 3.4 }; G.deadT = 0; saveGame();
}
/* первый урок: удар почти долетел, время замирает и ждёт щита, потом — добивания */
function lesson(f, a) {
  if (G.taken.parry || G.lesson || G.noLesson || gunOn() || G.mode !== 'play' || G.lessons > 3 || !['move', 'block', 'ward'].includes(P.state)) return;
  if (P.state === 'ward' && P.wardT < .1) return; G.lessons = (G.lessons | 0) + 1; G.lesson = { f, t: 0, stage: 'wait', left: a.from - f.t }; I.buf.block = -9; snd('glint', f.x);
}
/* во сколько раз сейчас замедлено время */
function lessonPace(real) {
  const L = G.lesson; if (!L) return 1; L.t += real; const f = L.f;
  if (L.stage === 'wait') { if (L.t > 4 || I.has('roll') || f.dead || f.state !== 'atk') { G.lesson = null; return 1; } return L.t < .12 ? .3 : .03; }
  if (L.stage === 'go') { if (L.t > 6 || P.state !== 'ward' && P.state !== 'parry') G.lesson = null; return 1; }
  if (!f || f.dead || !f.stunned() || L.t > 5) { G.lesson = null; return 1; } return P.state === 'parry' || G.slow > 0 ? 1 : L.t < 3.4 ? .22 : 1;
}

/* ---------- поза ---------- */
/* кувырок: нырок вперёд, тело свёрнуто клубком, выход в присед */
const P_TEETER = pose({ ln: -7, hx: -3, hy: 2, hdx: -1, ax: -13, ay: -5, ab: -4, wa: -150, bx: 13, by: -4, f1x: 5, f1p: .1, f2x: -6, f2p: -.2 }); /* замер у края, машет руками */
const P_DIVE = pose({ hx: 2, hy: 3, ln: 13, hdx: 2, hdy: 3, ax: 15, ay: 8, ab: 3, wa: 24, bx: 14, by: 9, f1x: 3, f1y: -1, f1p: -.6, f2x: -9, f2y: -3, f2p: -1.2, sf: .45 });
const P_BALL = pose({ hy: 4, ln: 9, sy: 3, hdx: 4, hdy: 7, ax: 8, ay: 13, ab: 5, wa: -160, bx: 8, by: 9, bb: 5, sf: .45, f1x: 11, f1y: -7, f1p: .2, f2x: 7, f2y: -5, f2p: 0 });
const P_LAND = pose({ hy: 5.5, ln: 7, hdx: 1, hdy: 2, ax: 4, ay: 11, ab: 5, wa: -160, bx: 10, by: 7, f1x: 7, f2x: -6, f2p: -.5 });
function rollPose(t) {
  if (t < .05) return Object.assign(mixPose(P_IDLE, P_DIVE, easeOut(t / .05)), { rot: 24 * t / .05 });
  if (t < .345) { const u = (t - .05) / .295, p = mixPose(P_DIVE, P_BALL, smooth(u * 5)), q = mixPose(p, P_LAND, smooth((u - .78) / .22)); q.rot = 24 + 336 * lerp(u, smooth(u), .35); q.pivot = 11; q.tuck = u > .06 && u < .9; return q; }
  return mixPose(P_LAND, P_IDLE, smooth((t - .37) / .13));
}
/* поза в воздухе зависит от скорости: взлёт вытянут, на вершине ноги поджаты, вниз — ступни ищут землю */
function airPose(H) {
  const v = P.vy, k = clamp(Math.abs(P.vx) / 120, 0, 1), up = mixPose(ANIM.jumpUp[0][1], ANIM.jumpUp[1][1], k), top = mixPose(ANIM.jumpTop[0][1], ANIM.jumpTop[1][1], k), dn = mixPose(ANIM.jumpDown[0][1], ANIM.jumpDown[1][1], k);
  const p = v < -60 ? mixPose(up, top, smooth((v + 270) / 210)) : mixPose(top, dn, smooth((v + 60) / 260)); if (H) { p.ax = H.run.ax; p.ay = H.run.ay - 3; p.ab = H.run.ab; p.wa = H.run.wa; p.two = H.run.two || 0; } return p;
}
/* подтягивание: таз поднимается вслед за руками, ближняя нога сразу встаёт на край */
function climbPose(u) {
  const up = P.lag, p = mixPose(ANIM.climb[0][1], ANIM.climb[1][1], smooth(u / .55)), o = mixPose(p, P_IDLE, smooth((u - .66) / .34)), k = 1 - smooth((u - .5) / .3);
  o.f1x = lerp(o.f1x, 7, k); o.f1y = -up * smooth(u / .42); o.f1p = lerp(-.9, 0, smooth(u / .42)); o.f2x = lerp(-5, -4, u); o.f2y = -up * smooth((u - .5) / .4); o.f2p = lerp(-1.2, 0, u); o.gk = k; o.g1x = 9 + P.pull.x1 * P.face - P.x * P.face; o.g1y = -up - 2; o.g2x = o.g1x + 4; o.g2y = -up - 1; o.noShield = false; return o;
}
/* у огня и возле пса: сперва оружие ставят в землю за спиной, потом опускаются на колено.
   k: 0 — стоит спокойно, 1 — рука на рукояти, 2 — на колене; camp считает k по времени от стойки: w — путь к рукояти, z — к земле */
const camp = (t, w, z = .34) => t < w ? clamp(t / w, 0, 1) : clamp(1 + (t - w) / z, 1, 2);
function campPose(H, k) { const wa = H ? -90 : 96, r = pose({ ...REACH, wa }); return k < 1 ? mixPose(H ? pose(H.idle) : P_EASE, r, smooth(k)) : mixPose(r, pose({ ...KNEEL, wa }), smooth(k - 1)); }
const unarmed = () => { const s = P.state, t = P.t; return s === 'rest' ? t > .16 : s === 'wake' ? t < .3 : s === 'pet' ? t > .16 && t < 2.06 : s === 'open' && t > .1 && t < 1.2; };
const disarmed = () => LAND.id === 'prison' && P.L.weapon === 'bareHand';
function heroPose() {
  // Конфискованный клинок остался в сумке. Его хват, подмена модели
  // и огонь у острия не должны возвращаться при шаге и в прыжке.
  const captive = disarmed();
  const s = P.state, t = P.t, a = ATK[s], A = captive ? {} : arm(), H = A.hold, B = H && H.block ? Object.assign({}, P_BLOCK, H.block) : P_BLOCK; let p, key = s;
  if (s === 'move' || s === 'enter' || s === 'stroll') {
    const v = Math.abs(P.vx); key = 'move'; if (v > 10) { const run = clamp((v - 45) / 45, 0, 1), sp = clamp((v - 95) / 43, 0, 1); key = sp > .5 ? 'sprint' : run > .4 ? 'run' : 'walk'; p = pose({ ln: 1 + run * 3 + sp * 4, hdx: run * .6, ax: 8 - run * 8 - sp, ay: 10 - sp, ab: 5, wa: lerp(-40, -146, run) - sp * 30, bx: 8, by: 9 + sp, sf: .55 }); if (H) Object.assign(p, H.run); else if (P.ease > 0) { const k = smooth(P.ease) * (1 - run * .92); p.wa = lerpAng(p.wa, P_EASE.wa, k); for (const n of ['ax', 'ay', 'ab', 'bx', 'by', 'bb']) p[n] = lerp(p[n], P_EASE[n], k); } /* клинок остаётся за спиной и поднимается вместе с бегом */ gait(p, P.ph, v, 1, H ? { sa: 1.6, sb: 3, wa: 2 } : { sa: 2 + run * 2.4, sb: 3 + run * 2, wa: 5 }); p.tw = -Math.cos(P.ph + .25) * (H ? .25 : .5) * run; }
    else { p = pose(H ? H.idle : {}); if (!H && P.ease > 0) { const k = smooth(P.ease); p = mixPose(p, P_EASE, k); p.wl = 1 - .45 * Math.sin(k * Math.PI); /* клинок проходит сбоку и потому виден короче */ } p.sy = Math.sin(G.t * 2.3) * .5 + .3; if (P.brink > .1) { const w = Math.sin(G.t * 17) * 2.6; p = mixPose(p, P_TEETER, smooth(P.brink)); p.ln += w * .8 * P.brink; p.ay += w * P.brink; p.by -= w * P.brink; } if (P.hp < maxHp() * .3) { p.ln += 3; p.hdy += 1; p.hy += 1; p.sy = Math.sin(G.t * 5) * .8; } }
  } else if (s === 'block') { p = Object.assign({}, B); if (Math.abs(P.vx) > 8 && P.guarded > .16) gait(p, P.ph, P.vx, 1, { sa: 0, sb: 0 }); else p.sy = Math.sin(G.t * 2.3) * .4 + .2; }
  else if (s === 'ward') { p = wardPose(A, t); if (!A.off) p = mixPose(p, B, smooth((t - .13) / .1)); if (t < .06 && schoolOf(A)) p.smear = { floor: P.oy + 1, life: .07, c: A.look }; }
  else if (s === 'parry') { p = turnPoseOf(A, t); if (t < .16 && schoolOf(A)) p.smear = { floor: P.oy + 1, life: .09, c: A.look }; }
  else if (s === 'rebuff') { p = rebuffPose(A, t); if (t < .14 && schoolOf(A)) p.smear = { floor: P.oy + 1, life: .08, c: A.look }; }
  else if (s === 'roll') p = rollPose(t);
  else if (s === 'jump') { p = airPose(H); key = 'jump'; if (P.wing > 0) { p = mixPose(p, P_GLIDE, smooth(P.wing)); const w = Math.sin(G.ft * 5.4); p.ln += w * 1.4; p.hy -= w * .8; } }
  else if (s === 'haul') { p = haulPose(); key = 'haul' + HOOK.s; }
  else if (s === 'land') p = sample('landing', P.hard ? t * .55 : t);
  else if (s === 'climb') p = climbPose(t / P.pull.t);
  else if (s === 'ladder') p = ladderPose();
  else if (s === 'ride') p = LAND.ridePose();
  else if (s === 'plunge') { const n = P.did ? 2 : t < .14 ? 0 : 1; p = sample((A.dive || (A.sling ? 'axe' : 'plunge')) + ['Up', 'Down', 'Hit'][n], n > 1 ? t - P.t1 : n ? t - .14 : t); key = s + n; }
  else if (s === 'charge') { p = sample(A.wind || 'charge', t * .34 / (ATK.smash.wind || .28)); if (P.charge > 0) { p.ax += rnd(-.6, .6) * (P.charge + .4); p.ay += rnd(-.6, .6) * (P.charge + .4); } }
  else if (s === 'drink') { const u = t * (MOD.sip ? 1.9 : 1); p = sample('drink', u); p.item = u < .92 ? G.taken.banv ? 'hornc' : 'horn' : null; p.ia = lerp(10, -48, smooth((u - .2) / .25)); if (Math.abs(P.vx) > 14) gait(p, P.ph, P.vx, 1, { sa: 0, sb: 0 }); }
  else if (s === 'throw' || s === 'oil') p = itemPose(s, t);
  else if (s === 'pet' && LAND.id === 'refuge') p = courtKittenPose(t);
  else if (s === 'pet' || s === 'rest' || s === 'wake') { p = campPose(H, s === 'wake' ? camp(.56 - t, .26, .3) : s === 'rest' ? camp(t, .16) : t < 1 ? camp(t, .16) : camp(2.3 - t, .24)); p.bare = p.noShield = unarmed(); atFireside(p, s, t); } else if (s === 'open') { p = sample('open', t); p.bare = p.noShield = unarmed(); }
  else if (s === 'riposte') { p = sample(A.rip || s, t); /* сердце великана выше: клинок идёт снизу вверх */
    const f = P.target; if (f && f.boss && f.heartAt && !A.sling && !A.off) { const q = clamp((P.y - f.wy(f.heartAt[1]) - 14) / 22, 0, 1.3) * smooth((t - .12) / .07) * (1 - smooth((t - .46) / .16)); p.ln -= 6 * q; p.hy -= 2 * q; p.ay -= 8 * q; p.wa -= 22 * q; p.nod = (p.nod || 0) - 12 * q; } }
  else if (s === 'downed') { if (P.air || !P.did) p = sample('flung', t); else { const u = t - P.t1; p = u < .27 ? sample('lie', u) : sample('getup', u - .27); key = u < .27 ? 'lie' : 'getup'; } }
  else if (s === 'die') p = sample(P.dieAnim || 'die', t);
  else if (s === 'art') { p = artPose(t); key = 'art' + (P.art?.key || ''); }
  else if (a && a.spin) { p = vortexOf(spinOf(a), t * (a.rate || 1)); if (p.ring && (P.burn > 0 || a.tint)) p.ring.c = 'fire'; }
  else { const act = s === 'cast' && P.act; p = sample(act || a && a.anim || s, t * (a && a.rate || 1)); if (act && ANIM[act].free) { p.bare = p.noShield = true; p.slung = !!P.L.shield && !unarmed(); } if (act && ANIM[act].live) ANIM[act].live(p, t); }
  if (captive) p.bare = p.noShield = true;
  if ((A.sling || A.back) && !p.bare) p.slung = true; if (A.pull) A.pull(p, s, t); if (A.sway) A.sway(p, s, t); if (P.L.shield?.gun) xbPose(p, s);
  if (a && a.smear) { const m = a.smear; if (t > m.t0 && t < m.t1) p.smear = { floor: P.oy + 1, life: a.heavy || A.sling ? .115 : .095, c: P.burn > 0 ? 'fire' : a.heavy && P.charge > .6 ? A.hue || 'fire' : P.coat ? 'el' + P.coat.k : a.tint || A.look }; }
  if (s === 'plunge' && !A.over && P.did && t - P.t1 < .1) p.smear = { floor: P.oy + 1, life: .12, c: P.burn > 0 ? 'fire' : P.coat ? 'el' + P.coat.k : A.look };
  /* второй топорик: свой след и свой угол даже там, где поза о нём не знает */
  if (A.off) { const m = a && a.smear2 || s === 'plunge' && P.did && { t0: P.t1 - .01, t1: P.t1 + .1 } || s === 'riposte' && { t0: .13, t1: .25 } || (s === 'parry' || s === 'rebuff') && { t0: -1, t1: .14 }; if (m && t > m.t0 && t < m.t1) { p.smear2 = { floor: P.oy + 1, life: .1, c: P.burn > 0 ? 'fire' : A.off }; if (s === 'riposte') p.smear = { ...p.smear2, c: P.burn > 0 ? 'fire' : P.coat ? 'el' + P.coat.k : A.look }; } if (p.oa === undefined) p.oa = p.wa + 14; else if (key === 'run' || key === 'sprint' || key === 'walk') p.oa += Math.sin(P.ph) * 5; }
  if (s === 'riposte' && A.sling && t > .19 && t < .27) p.smear = { floor: P.oy + 1, life: .115, c: A.look };
  if (P.wing > 0) p.wing = P.wing; heroMood(p); P.paint(p, key);
  const t0 = s === 'riposte' && !A.sling && !A.off && !A.over ? .185 : a && a.thrust ? a.from - .02 : 1e9; P.streak = t > t0 && t < t0 + .15 && !(s === 'riposte' && P.target && P.target.boss) ? 1 - (t - t0) / .15 : 0;
}
