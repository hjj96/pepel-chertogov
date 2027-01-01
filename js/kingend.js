'use strict';
/* Ночь, когда пал Чертог: начало, встреча у престола, проигрыш, редкая победа и дорога назад, к костру. */

const KF = { on: false, over: false, s: '', t: 0, all: 0, cue: 0, k: null, lives: 2, won: false, z: 0, bars: 0, leaving: false, skip: 0, sg: [] };
function resetKing() { clearKing(); if (LAND.id === 'fall') LAND.glare = null; Object.assign(KF, { on: false, over: false, s: '', t: 0, all: 0, cue: 0, k: null, lives: 2, won: false, z: 0, bars: 0, leaving: false, skip: 0, sg: [], rise: 0, pose: null, bare: false }); KFX.k = null; KFX.fold = null; KSAY.t = 99; KGSOCK.fill(0); document.body.classList.remove('scene'); }
const kfAt = (n, t, f) => { if (KF.t >= t && KF.cue < n) { KF.cue = n; f(); } }, kfStage = s => { KF.s = s; KF.t = 0; KF.cue = 0; };

/* ---------- встреча ---------- */
/* двери раскрываются, а король уже там: стоит спиной и смотрит в огонь */
function kingWaits() { const k = KF.k = new RuneKing(2062, { face: 1 }); G.foes.push(k); NIGHT.king = { get x() { return k.x; }, get y() { return k.y - 46; }, took: () => { k.litT = Math.max(k.litT, .3); } }; }
function meetKing() { KF.on = true; LAND.glare = '#3d2470'; kfStage('meet'); NRUN.quiet = 0; G.inBoss = true; AU.music(null); snd('grind', FPOS.door, 1.1); P.mood = 'keen'; G.tip = null; I.buf.roll = I.buf.jump = -9; }
function stepMeet(dt) {
  const k = KF.k; if (NIGHT.door > 0) { NIGHT.door = Math.max(0, NIGHT.door - dt * .8); NIGHT.glow = 0; if (NIGHT.door === 0) { snd('boom', FPOS.door, .6); shake(2.6); FX.dust(FPOS.door + 12, 10, 10, 40); } }
  kfAt(1, .9, () => k.say('Опоздал, страж.', { dur: 2 })); kfAt(2, 2.9, () => k.set('turn')); kfAt(3, 3.75, () => { k.say('Я уже прочёл, чем это кончится.', { dur: 3 }); k.set('wake'); });
}
/* писало ударило в пол: началось */
KF.begin = k => { kfStage('fight'); castPulse(k.x, k.y, 250, { soft: true }); AU.music('king1'); shake(6); NIGHT.dip = .8; P.mood = null; G.glare = Math.max(G.glare || 0, .16); later(1, () => { if (KF.s === 'fight' && !G.tip) hint('Бей, пока он чертит', 'Сорванная руна бьёт по нему самому.', 6); }); };

/* ---------- смерть в бою с королём ---------- */
/* руна жизни держит героя ещё дважды, потом король берёт своё */
function lastRune() {
  if (!KF.on) return false; if (KF.over) return true; const k = KF.k; if (KF.lives <= 0) { takeRunes(); return true; }
  KF.lives--; clearKing(); if (k.state !== 'wrath') { k.plan = []; k.wr = k.stored = k.queue = null; k.arm = null; k.gTo = 0; if (k.state !== 'soar') { k.lift = 0; k.fade = 1; k.set('idle'); k.cool = 1.9; k.vx = -k.toP() * 250; } } const s = KF.lives ? 'Вот она. Руна жизни.' : 'Догорает. Больше не поднимет.'; later(.5, () => { if (KF.s === 'fight') k.say(s, { gap: 0, dur: 2.6 }); }); return false;
}

/* ---------- проигрыш: три руны уходят к королю ---------- */
const TK = {
  reel: pose({ ln: -6, hx: -3, hy: 1.4, hdx: -1, nod: 16, jaw: .6, ax: 1, ay: 9, wa: 108, bx: 10, by: 1, op2: 1, f1x: 6, f1y: -1, f2x: -5 }),
  knee: pose({ ln: 5, hx: 0, hy: 7.6, hdx: 2, hdy: 2, nod: 22, ax: 7, ay: 9.6, ab: 4, wa: 66, bx: 6, by: 9.4, bb: 4, op2: .7, f1x: 5, f2x: -8, f1p: -.7, f2p: -.9, kn: 6 }),
  look: pose({ ln: 2, hx: 0, hy: 7.4, hdx: 1, hdy: .6, nod: -16, ax: 6, ay: 10, ab: 4, wa: 70, bx: 3, by: 11, bb: 4, op2: .7, f1x: 5, f2x: -8, f1p: -.7, f2p: -.9, kn: 6 }),
  up: pose({ ln: -4, hx: 0, hy: -1, hdx: -1, nod: -16, ax: -6, ay: 9, ab: 4, bx: 2, by: 10.4, bb: 4, op1: 1, op2: 1, f1x: 3, f1y: -2, f1p: -.7, f2x: -3, f2y: -1, f2p: -.9 }),
  jerk: pose({ ln: 8, hx: -4, hy: -2.4, hdx: -4, hdy: .6, nod: -34, jaw: .9, ax: -12, ay: 1, ab: 5, bx: -9, by: 3, bb: 4, op1: 1, op2: 1, f1x: -2, f1y: -3, f1p: -.9, f2x: -7, f2y: -3.6, f2p: -1 }),
  hang: pose({ ln: 3, hx: 0, hy: 0, hdx: 2.6, hdy: 2.6, nod: 28, ax: 1, ay: 12.4, ab: 2, bx: 3, by: 12, bb: 2, op1: .8, op2: .8, f1x: 1, f1y: -2, f1p: -.9, f2x: -2, f2y: -1.4, f2p: -1 }),
};
const TKRUNES = ['hp', 'st', 'str'], TKSOCK = { hp: 0, str: 1, st: 2 }, TKSAY = ['Жизнь.', 'Дыхание.', 'Сила.'], TKAT = [1.7, 2.95, 4.2];
function takeRunes() {
  const k = KF.k, F = k.toP(); clearKing(); clearField(); DAWNS.length = 0; Object.assign(KF, { over: true, all: 0, F, sg: [], rise: 0, y0: P.y, bare: false }); kfStage('take'); AU.music(null); AU.muffle?.(2.2); snd('dead'); G.slow = .8; freeze(.2); shake(7); G.lesson = G.tip = null; P.hp = P.chip = 1; P.rally = 0; P.might = 0; P.gulp = false; pSet('ride'); P.vx = P.vy = 0; P.air = false; P.inv = 99; P.face = -F; P.mood = 'pain';
  k.reset9('claim'); k.fade = 1; k.lift = Math.min(0, k.lift); if (k.dist() > 104) { krGhost(k, .6, .8); snd('kingBlink', k.x, .9); k.x = clamp(P.x - F * 92, ARENA.x0 + k.pad, ARENA.x1 - k.pad); } k.goal = clamp(P.x - F * 39, ARENA.x0 + k.pad, ARENA.x1 - k.pad); if (Math.abs(k.goal - P.x) < 30) k.goal = P.x + F * 39;
}
/* каждая руна висит рядом с героем, пока до неё не дотянется рука */
function sceneRune(i, dt) {
  const q = KF.sg[i], k = KF.k, at = TKAT[i] + .56, u = KF.t - at, X0 = P.x + [0, -25, 25][i], Y0 = P.y - [66, 44, 44][i] + Math.sin(G.t * 2.2 + i * 2) * 1.6, hx = k.hand ? k.wx(k.hand[0]) : k.x, hy = k.hand ? k.wy(k.hand[1]) : k.y - 50, bx = k.x + k.face * 3, by = k.y - 33;
  if (u < 0) { const e = clamp((u + .3) / .3, 0, 1), j = e * 2.4; q.x = X0 + rnd(-j, j); q.y = Y0 + rnd(-j, j); if (e > 0 && Math.random() < dt * 70) { const v = Math.random(); part(lerp(q.x, hx, v), lerp(q.y, hy, v), rnd(-8, 8), rnd(-8, 8), rnd(.15, .35), RUNELIT[q.k][pick([4, 5, 6])], { g: 0, glow: true, floor: false }); } return; }
  if (!q.torn) { q.torn = 1; P.jolt?.(-KF.F, 1.2); shake(6); freeze(.09); snd('runeBreak', P.x, .9); snd(i ? 'hurt' : 'hitBig', P.x, .8); buzz('big'); G.redness = .5; FX.ring(q.x, q.y, 46, css(RUNELIT[q.k][5]), .34); lamp(q.x, q.y, 130, '#ffd0b0', .24); for (let n = 0; n < 26; n++) { const a = rnd(TAU), v = rnd(20, 130); part(q.x, q.y, Math.cos(a) * v, Math.sin(a) * v, rnd(.3, .9), RUNELIT[q.k][pick([3, 4, 5, 6])], { g: 60, glow: true, floor: true, s: Math.random() < .3 ? 2 : 1 }); } KF.k.say(TKSAY[i], { gap: 0, dur: 1.15, big: true }); G.slow = Math.max(G.slow, .16); P.mood = i === 2 ? 'dim' : 'pain'; q.fx = q.x; q.fy = q.y; if (i === 0) P.hp = P.chip = 0; if (i === 1) P.st = 0; if (i === 2) P.might = 0; }
  const v = smooth(clamp(u / .16, 0, 1)), z = smooth(clamp((u - .42) / .3, 0, 1)); q.x = lerp(lerp(q.fx, hx, v), bx, z); q.y = lerp(lerp(q.fy, hy, v), by, z) - Math.sin(z * Math.PI) * 5; if (Math.random() < dt * 90) part(q.x + rnd(-4, 4), q.y + rnd(-6, 6), rnd(-10, 10), rnd(-10, 26), rnd(.2, .6), RUNELIT[q.k][pick([4, 5, 6])], { g: 20, glow: true, floor: false });
  if (z >= 1 && !q.set) { q.set = 1; q.t = q.d; KGSOCK[TKSOCK[q.k]] = 1; snd('gem' + (i + 2), k.x, .8); snd('runeSet', k.x, .7); lamp(bx, by, 90, ['#ff6a50', '#a8e070', '#ffc060'][i], .22); FX.ring(bx, by, 26, css(RUNELIT[q.k][5]), .24); }
}
/* герой в чужой власти: колени, свет, три рывка */
function takenRide(dt) {
  const q = KF, gy = ground(P.x); P.vx = 0; P.inv = 99; P.st = q.s === 'rip' && !(q.sg[1] && q.sg[1].torn) ? lerp(P.st, maxSt(), 1 - Math.exp(-5 * dt)) : q.sg[1]?.torn ? 0 : P.st; if (q.s === 'rip' && !(q.sg[0] && q.sg[0].torn) && q.t > .3) P.hp = P.chip = lerp(P.hp, maxHp(), 1 - Math.exp(-4 * dt)); if (q.s === 'rip') P.might = q.sg[2]?.torn ? 0 : Math.min(1, (P.might || 0) + dt * .9);
  if (q.s === 'take' || q.s === 'won') P.y += (gy - P.y) * (1 - Math.exp(-9 * dt)); else if (q.s === 'rip') { const u = smooth(clamp((q.t - .35) / .95, 0, 1)); q.rise = u; P.y = gy - 21 * u + Math.sin(G.t * 2.6) * 1.2 * u; } else if (q.s === 'drop') { q.vy = (q.vy || 0) + 900 * dt; P.y = Math.min(gy, P.y + q.vy * dt); if (P.y >= gy && !q.down) { q.down = 1; q.t = 0; snd('fall', P.x, 1.1); FX.dust(P.x, 14, 18, 60); shake(4); kick(0, 4); buzz('fall'); } }
}
function takenPose() {
  const q = KF, t = q.t; let p; if (q.s === 'take') p = t < .22 ? mixPose(P_IDLE, TK.reel, smooth(t / .22)) : t < .62 ? mixPose(TK.reel, TK.knee, smooth((t - .22) / .4)) : mixPose(TK.knee, TK.look, smooth((t - 1.1) / .5));
  else if (q.s === 'rip') { p = mixPose(TK.look, TK.up, smooth((t - .2) / .7)); for (let i = 0; i < 3; i++) { const u = t - TKAT[i] - .5; if (u > 0 && u < 1.1) p = mixPose(p, TK.jerk, u < .1 ? easeOut(u / .1) : 1 - smooth((u - .3) / .75)); } if (t > TKAT[2] + .9) p = mixPose(p, TK.hang, smooth((t - TKAT[2] - .9) / .6)); }
  else if (q.s === 'drop') { if (!q.down) p = mixPose(TK.hang, sample('dieBack', .12), smooth(t / .16)); else p = sample('lie', Math.min(t, .27)); } else p = sample('dieBack', Math.min(t, .62));
  p = { ...p }; if (q.bare) p.bare = true; if (p.lid === undefined || p.lid === 1) p.lid = q.s === 'drop' && q.down ? clamp(1 - t * .8, 0, 1) : 1; return p;
}
/* меч выскальзывает из пальцев */
function dropDawn() { if (KF.bare) return; KF.bare = true; const W = WEAPON.dawn, b = new Buf(W.b.w, W.b.h); b.d.set(W.b.d); const h = P.hand || [P.ox, P.oy - 24]; G.bits.push({ buf: b, flip: P.face < 0, x: P.wx(h[0]), y: P.wy(h[1]), vx: -P.face * 26, vy: -46, a: P.wa || 0, va: 4.4, t: 0, life: 40, r: 3, prop: 'metal', ...lie(b) }); snd('foil', P.x, .5); }
function stepTake(dt) {
  const k = KF.k, q = KF;
  if (q.s === 'take') { if (NIGHT.vio < 1) NIGHT.vio = Math.min(1, NIGHT.vio + dt * .5); kfAt(1, .75, () => k.say('Рано. Они нужны мне целыми.', { gap: 0, dur: 2.7 })); q.z = Math.min(.14, q.z + dt * .06); if (q.t > 2.1 && (Math.abs(k.x - k.goal) < 5 || q.t > 4)) { kfStage('rip'); k.face = k.toP(); k.set('hold'); snd('runeWrite', k.x, .9); snd('pillarWarn', undefined, .5); } return; }
  if (q.s === 'rip') {
    q.z = Math.min(.22, q.z + dt * .04); if (q.t > .45) dropDawn(); if (Math.random() < dt * 26 * (1 - (q.sg[2]?.set ? 1 : 0))) krSpark(P.x + rnd(-15, 15), ground(P.x) - rnd(0, 6), rnd(-4, 4), rnd(-70, -26), rnd(.5, 1), { g: -10 });
    for (let i = 0; i < 3; i++) { if (q.t > .7 + i * .22 && !q.sg[i]) { const s = q.sg[i] = { k: TKRUNES[i], x: P.x, y: P.y - 60, t: 0, d: 40, z: i ? .8 : .9, seed: i * 17 + 3, in: .012, many: true }; G.signs.push(s); snd('gem' + (i + 1), P.x, .6); } if (q.sg[i] && !q.sg[i].set) sceneRune(i, dt); if (q.t > TKAT[i] && !(q.ripped > i)) { q.ripped = i + 1; k.set('rip'); snd('lightSwing', k.x, .7); } }
    if (q.ripped === 3 && k.state === 'rip' && k.t > 1.28) k.set('hold'); kfAt(9, 5.75, () => k.say('Всё, как написано.', { gap: 0, dur: 2.5 })); if (q.t > 7.1) { q.vy = 0; q.down = 0; kfStage('drop'); k.set('claim'); k.goal = k.x; } return;
  }
  if (q.s === 'drop') { P.hp = P.chip = 0; P.st = 0; if (q.down) { P.mood = 'dim'; kfAt(1, .55, () => { k.face = -k.toP(); k.set('away'); }); q.z = Math.max(0, q.z - dt * .08); kfAt(2, 1.5, () => nightEnd(false)); } }
}

/* ---------- победа: такое бывает редко ---------- */
KF.win = k => { Object.assign(KF, { won: true }); kfStage('won'); KFX.chain = null; P.inv = 99; for (const f of ['hurt', 'downed']) if (P.state === f) P.t += .2; };
function stepWon(dt) {
  const k = KF.k, q = KF; P.inv = 9; q.z = Math.min(.1, q.z + dt * .03);
  /* кольцо рун гаснет и осыпается */ for (let i = 0; i < k.ringN; i++) if (q.s === 'won' && q.t > .5 + i * .09 && !(q.fell > i)) { q.fell = i + 1; const a = -Math.PI / 2 + i / k.ringN * TAU + k.ringA; k.ring = Math.max(0, 1 - (i + 1) / k.ringN); shatterRune(Object.keys(KRN)[i], k.x + Math.cos(a) * 36, k.y - 46 + Math.sin(a) * 36, 5); snd('gem' + (1 + i % 5), k.x, .35); }
  NIGHT.vio = Math.max(0, NIGHT.vio - dt * .5); if (q.cue < 4) NIGHT.tree = Math.max(0, NIGHT.tree - dt * .35);
  kfAt(1, 1.3, () => { k.feel = 'wow,0,0'; k.say('Этого… не было… написано.', { gap: 0, dur: 3.4 }); P.mood = 'star'; }); kfAt(2, 4.4, () => { P.mood = 'doubt'; }); kfAt(3, 4.9, () => { k.feel = null; k.set('crash'); k.say('Тогда я перепишу.', { gap: 0, dur: 2.4, big: true }); snd('kingWord', k.x, 1.1); AU.muffle?.(1); });
  if (q.t > 5.3 && q.t < 6.3) { const u = (q.t - 5.3) / 1; if (Math.random() < u * 1.4) { const a = rnd(TAU), h = k.hand2; if (h) { const x = k.wx(h[0]), y = k.wy(h[1]); part(x + Math.cos(a) * 60, y + Math.sin(a) * 60, -Math.cos(a) * 120, -Math.sin(a) * 120, .48, FALLVIO[pick([2, 3, 4, 5])], { g: 0, glow: true, floor: false, s: 2 }); lamp(x, y, 60 + 90 * u, '#a878ff', .06); } } shake(1 + u * 3); }
  kfAt(4, 6.32, () => { NIGHT.vio = 1; NIGHT.tree = 1; NIGHT.dip = 1; shake(16); kick(0, 9); freeze(.16); G.slow = .5; G.glare = .8; snd('kingPulse', k.x, 1.2); snd('pillarUp', undefined, 1.2); snd('boom'); buzz('big'); FX.ring(k.x, k.y - 40, 260, '#e6ccff', .7, .7); Object.assign(KF, { over: true, down: 1, bare: false }); G.tip = null; const F = k.toP(); P.face = -F; pSet('ride'); P.vx = 0; P.air = false; P.mood = 'pain'; for (let i = 0; i < 5; i++) later(.1 + i * .16, () => dropBeam(clamp(P.x + (i - 2) * 62 + rnd(-10, 10), ARENA.x0 + 10, ARENA.x1 - 10))); });
  if (q.cue >= 4) { q.z = Math.min(.18, q.z + dt * .1); shake(3.4); if (Math.random() < dt * 26) { const x = P.x + rnd(-160, 160); FX.stone(x, -rnd(120, 200), 3, 30); FX.dust(x, 2, 8, 20); } for (let i = 0; i < 3; i++) { const t0 = 6.6 + i * .12; if (q.t > t0) { if (!q.sg[i]) { q.sg[i] = { k: TKRUNES[i], x: P.x, y: P.y - 20, t: 0, d: 40, z: .9, seed: i * 17 + 3, in: .004, many: true, x0: P.x, y0: P.y - 20 }; G.signs.push(q.sg[i]); snd('gem' + (i + 2), P.x, .7); if (i === 0) P.hp = P.chip = 0; if (i === 1) P.st = 0; if (i === 2) P.might = 0; } const s = q.sg[i], u = smooth(clamp((q.t - t0) / .8, 0, 1)), h = k.hand2 || [k.ox, k.oy]; s.x = lerp(s.x0, k.wx(h[0]), u); s.y = lerp(s.y0, k.wy(h[1]), u) - Math.sin(u * Math.PI) * 46; if (u >= 1 && !s.set) { s.set = 1; s.t = s.d; KGSOCK[TKSOCK[s.k]] = 1; } } } P.st = q.sg[1] ? 0 : P.st; kfAt(5, 7.2, () => nightEnd(false)); }
}

/* ---------- каждый миг ---------- */
function stepKF(dt) {
  stepSay(dt); if (!G.fall && LAND.id !== 'fall') return; const q = KF; q.t += dt; if (!q.k && NRUN.quiet > 1.2) kingWaits(); if (q.k && !q.on && P.x > 1838 && P.state !== 'ride') meetKing(); if (!q.on) return;
  if (q.s === 'meet') stepMeet(dt); stepKFX(dt); const scene = q.over || q.won && q.t > 4.8; q.bars += clamp((scene || q.s === 'meet' ? 1 : 0) - q.bars, -dt * 2, dt * 1.6);
  if (q.over && !q.won) { q.all += dt; stepTake(dt); } else if (q.won) { stepWon(dt); if (q.over) q.all += dt; } const cam = scene ? (P.x + q.k.x) / 2 : 0; q.k.camTo = cam || undefined; if (q.z > .01) zoom((P.x + q.k.x) / 2, -36, q.z); document.body.classList.toggle('scene', q.over);
  /* пропустить: первый тычок спрашивает, второй пропускает */ if (q.over && !q.leaving) { q.skip = Math.max(0, q.skip - dt); if (q.all > 2.2 && (q.tap || Object.keys(I.buf).some(a => I.has(a)))) { if (q.skip > 0) nightEnd(true); q.skip = 2.6; } q.tap = 0; I.clear?.(); }
}
addEventListener('pointerdown', () => { if (KF.over) KF.tap = 1; });
/* экран: полосы сцены, голос, «пропустить» */
function drawKingOver(w, h) {
  if (KF.bars > .01) { const n = Math.round((V.land ? 15 : 30) * smooth(KF.bars)); g.fillStyle = '#040305'; g.fillRect(0, 0, w, n); g.fillRect(0, h - n, w, n + 1); } drawSay(w); if (KF.skip > 0 && !KF.leaving) drawText(g, 'Ещё раз — пропустить', V.w / 2, V.h - (V.land ? 13 : 22), hex('#a79ac0'), .5, INK, Math.min(1, KF.skip * 2));
}
/* фиолетовый свет из щели раскрытых дверей */
function drawDoorGlow(SX, SY) {
  const k = NIGHT.glow; if (!(k > .01)) return; const x = SX(FPOS.door), y = SY(0); if (x < -200 || x > V.w + 200) return; const p = .8 + .2 * Math.sin(G.t * 2.3); krHalo(x, y - 46, 128, .34 * k * p); g.globalCompositeOperation = 'lighter'; const n = 74; for (let i = 0; i < n; i++) { const u = i / n, len = 1 - u; g.globalAlpha = .16 * k * len * p; g.fillStyle = '#8a5cf0'; g.fillRect(farX(x - 8 - i * 1.6), farY(y - 1), 2, 2 + (u * 3 | 0)); } for (let i = 0; i < 7; i++) { const a = -.5 + i * .17 + Math.sin(G.t * .4 + i) * .04; g.globalAlpha = .05 * k * p; g.fillStyle = '#b494ff'; g.save(); g.translate(x, y - 40); g.rotate(Math.PI + a); g.fillRect(6, -2, 120, 5); g.restore(); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}

/* ---------- начало и конец ночи ---------- */
/* from: 'new' — новая игра; 'title' — с заставки, запись цела */
function nightStart(from) {
  const keep = from !== 'new'; if (!keep) { try { localStorage.removeItem(KEY); } catch (e) {} saved = null; } P.nine = 0; P.rope = null; timers.length = 0; apply(null); G.fall = { from, keep }; refit(); document.body.classList.add('night');
  return enterLand('fall', true).then(() => {
    Object.assign(G, { parts: [], orbs: [], waves: [], bits: [], spots: [], lesson: null, tip: null, lessons: 0, tips: 0, hint: 0, slow: 0, stop: 0, redness: 0, noLesson: false }); P.x = P.safe = 112; P.y = ground(112); P.face = 1; P.hp = P.chip = maxHp(); P.st = maxSt(); P.flasks = 0; P.might = 1; P.mightT = 0; P.vx = P.vy = P.lag = P.rally = P.drag = P.brink = 0; P.air = false; P.spiked = P.skip = null; P.inv = 0; P.flash = 0; if (P.cape) P.cape.on = P.plume.on = false; pSet('cast'); P.act = 'nightVow'; NRUN.open = .01; G.cam.x = camAt(P.x); G.cam.h = P.camH = heightAt(P.x);
    setMode('play'); AU.music('fall'); G.banner = { s: LAND.title, short: LAND.short, sub: V.w < 330 ? '' : LAND.sub, c: 'area', t: 0, dur: 3.4 };
  });
}
/* «Много зим спустя»: черный экран, потом костёр */
function nightEnd(fast) {
  if (KF.leaving || !G.fall) return; KF.leaving = true; const { keep } = G.fall, won = KF.won; setMode('play');
  trans(async () => {
    const learnt = { parry: G.taken.parry, jump: G.taken.jump }; document.body.classList.remove('scene', 'night'); AU.music(null); G.banner = { s: 'МНОГО ЗИМ СПУСТЯ', short: ['МНОГО ЗИМ', 'СПУСТЯ'], c: 'area', t: 0, dur: fast ? 2 : 3.6 }; await new Promise(r => setTimeout(r, fast ? 1100 : 3000)); resetRun(); G.fall = null; P.mood = P.gaze = null; G.noLesson = false; G.zoom = 0; const d = keep ? readSave() : null; if (!keep) saved = null; await begin(d); G.banner = { s: FIRES[G.lastFire].banner || LANDS[FIRES[G.lastFire].land].title, c: 'area', t: -.6, dur: 3 };
    if (!keep) for (const k in learnt) if (learnt[k]) G.taken[k] = learnt[k]; G.taken.night = 1; const prize = won && !G.taken.crown; if (prize) { G.taken.crown = 1; later(2.2, () => gain('crown')); } saveGame(); saved = readSave();
    if (LAND.id === 'road' && G.lastFire === 0) later(2.6, () => bark(0, won ? 'Ты смеялся во сне. Лучше бы кричал.' : 'Опять кричал во сне. Всё про короля.')); else later(1.6, () => { FX.text(P.x, P.y - 62, 'Всё тот же сон…', C.ash?.[4] ?? CREAM); longer(1); });
  }, '#040305', fast ? .5 : 1.4);
}

/* ---------- осколок короны: память о ночи, которой не было в рунах ---------- */
CHARMS.crown = { name: 'Осколок короны', what: 'Сильный удар с полного замаха пускает волну света. Не такую, как у «Рассвета», но враги впереди её запомнят.', mod: { dawn: 1 } }; MOD.dawn = MOD0.dawn = 0;
HOWTO.crown = 'В ночь, когда пал Чертог, король всё-таки может проиграть. На заставке есть «Ночь падения».';
PITICON.crown = b => { const A = KG.gold; b.poly([3, 18, 19, 15, 19, 11, 3, 14], (x, y) => A[y > 15 ? 2 : x > 12 ? 4 : 3]); b.path([3, 14, 19, 11], A[5]); b.path([3, 18, 19, 15], A[1]); b.poly([3, 14, 5, 4, 8, 13.4], A[3]); b.path([5, 4, 8, 13], A[5]); b.poly([9, 13, 12.4, 1, 14.4, 12.4], A[4]); b.path([12.4, 1, 14.2, 12], A[5]); b.poly([15.4, 12, 18.4, 6, 19, 11.4], A[3]); b.set(5, 3, KLIT[4]); b.set(12, 0, KLIT[5]); b.set(12, 1, KLIT[4]); b.rect(10, 13, 4, 4, A[1]); b.rect(11, 13, 2, 4, KLIT[2]); b.set(11, 13, KLIT[4]); b.set(12, 14, KLIT[3]); /* излом */ b.path([19, 11, 17.6, 12.6, 19, 13.4, 17.8, 15], A[1]); };
