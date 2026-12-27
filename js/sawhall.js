'use strict';
/* Лесопилка живёт. Спиленный столб оседает, матица ложится следом и тянет за собой фонари; большая пила допиливает бревно и выходит в прорезь.
   Стол, который ровняют седьмой день. Пила, воткнувшаяся в бревно, — и как её оттуда достают. */

/* ---------- стол ---------- */
/* to — длина левой и правой ножки, h — живая, k — пропил, bits — отпиленные куски на полу, ball — медный шарик: он и показывает, что стол кривой */
const SMT = { x: 392, to: [24, 28], h: [24, 28], k: [0, 0], bits: [], ball: 0, bv: 0, tick: 0, fall: 0, ft: 0, out: 0, key: '', cv: null };
const smTableRest = () => Object.assign(SMT, { to: [24, 28], h: [24, 28], k: [0, 0], bits: [[-26, 0, 1], [19, 1, 0], [-31, 1, 2]], ball: 0, bv: 0, fall: 0, ft: 0, out: 0, key: '' });
function smTableFall() { const q = SMT; if (q.fall) return; q.fall = 1; q.ft = 0; q.k = [0, 0]; }
/* шарик катится туда, где ниже, и стучит о бортик */
function updTable(dt) {
  const q = SMT, was = q.ball; if (q.fall) {
    q.ft += dt; const e = clamp(q.ft / .2, 0, 1); q.h = q.to.map((h, i) => lerp(h, 3, clamp((q.ft - i * .05) / .16, 0, 1) ** 2)); if (e >= 1 && q.fall === 1) { q.fall = 2; q.v = [60 * Math.sign(q.ball || 1), -40]; snd('tapWood', q.x, 1); snd('smThud', q.x, .6); FX.dust(q.x, 10, 20, 40, -MS); }
    if (q.fall === 2) { /* шарик ушёл по полу */ q.out += q.v[0] * dt; q.v[0] *= Math.exp(-.7 * dt); } return;
  }
  for (const i of [0, 1]) q.h[i] = q.h[i] > q.to[i] ? Math.max(q.to[i], q.h[i] - 90 * dt) : q.to[i]; const tilt = q.h[1] - q.h[0]; q.bv += (-tilt * 26 - q.bv * 1.1) * dt; q.ball += q.bv * dt; if (Math.abs(q.ball) > 17) { q.ball = 17 * Math.sign(q.ball); if (Math.abs(q.bv) > 9 && Math.abs(was) < 17 && near2(q.x, MS, 190) > 0) snd('syTick', q.x, clamp(Math.abs(q.bv) / 60, .2, .8)); q.bv *= -.24; }
}
const SMTB = new Buf(76, 46);
function smTable() {
  const q = SMT, key = rn(q.h[0] * 2) + ',' + rn(q.h[1] * 2) + ',' + rn(q.k[0] * 7) + ',' + rn(q.k[1] * 7) + ',' + q.bits.length + ',' + q.fall; if (q.key === key) return q.cv; q.key = key; const b = SMTB.clear(), X = 38, B = 43, topAt = x => B - lerp(q.h[0], q.h[1], (x - X + 16) / 32);
  for (const [dx, row, k] of q.bits) { const y = B - 1 - row * 2; b.rect(X + dx, y - 3, 6, 4, TIMB[3 + k % 2]); b.rect(X + dx, y - 3, 6, 1, TIMB[5]); b.rect(X + dx, y, 6, 1, TIMB[1]); b.rect(X + dx + 5, y - 3, 1, 4, SMFRESH[3]); b.rect(X + dx, y - 3, 1, 4, SMFRESH[2]); }
  if (q.fall < 2) { /* дальние ножки, потом ближние: по ним и видно, сколько уже снято */
    for (const [dx, far] of [[-11, 1], [20, 1], [-16, 0], [16, 0]]) { const x = X + dx, y0 = rn(topAt(x)) + 3, z = far ? B - 2 : B, i = dx > 0 ? 1 : 0; for (let y = y0; y < z; y++) for (let j = -2; j < 3; j++) b.set(x + j, y, TIMB[clamp((far ? 1 : 3) + (j < -1 ? -1 : j > 1 ? 1 : 0) + (vnoise((x + j) * .9, y / 6, 851 + dx) > .66 ? 1 : 0), 0, 7)]); if (!far) { b.rect(x - 2, z - 1, 5, 1, SMFRESH[2]); if (q.k[i] > .04) { const n = Math.max(1, rn(5 * q.k[i])); b.rect(i ? x + 3 - n : x - 2, z - 8, n, 1, MINE.deep); b.rect(i ? x + 3 - n : x - 2, z - 9, n, 1, SMFRESH[3]); } } }
  } else for (const [x0, y0, x1, y1] of [[X - 26, B - 1, X - 14, B - 6], [X + 12, B - 2, X + 27, B - 1], [X - 6, B - 1, X + 7, B - 2]]) b.path([x0, y0, x1, y1], (px, py) => TIMB[vnoise(px / 3, py, 5) > .5 ? 4 : 3], 4);
  for (let x = X - 23; x <= X + 23; x++) { const y = rn(topAt(x)), e = x === X - 23 || x === X + 23; for (let j = 0; j < 4; j++) b.set(x, y + j, TIMB[clamp((j === 0 ? 6 : j === 3 ? 1 : 4) + (vnoise(x / 9, j, 857) > .66 ? 1 : 0) - (e ? 1 : 0), 0, 7)]); if (Math.abs(x - X) > 20) b.set(x, y - 1, TIMB[e ? 3 : 5]); } b.outline(EDGE); return q.cv = b.canvas(q.cv || undefined);
}
function drawTable(X, Y) {
  const q = SMT; g.drawImage(smTable(), X(q.x) - 38, Y(-MS - 3) - 43); const x = q.fall > 1 ? q.x + q.ball + q.out : q.x + q.ball, y = q.fall > 1 ? -MS - 4 : -MS - 4 - lerp(q.h[0], q.h[1], (q.ball + 16) / 32) - 2, sx = X(x), sy = Y(y), c = MINE.copper; if (x > 78 && x < 560) { g.fillStyle = css(EDGE); g.fillRect(sx - 2, sy - 2, 5, 5); g.fillStyle = css(c[2]); g.fillRect(sx - 1, sy - 2, 3, 5); g.fillRect(sx - 2, sy - 1, 5, 3); g.fillStyle = css(c[4]); g.fillRect(sx - 1, sy - 1, 2, 2); g.fillStyle = css(c[5] || c[4]); g.fillRect(sx, sy - 1, 1, 1); }
}

/* ---------- столбы и свод ---------- */
const smMan = () => G.foes.find(f => f.type === 'sawyer');
/* удар отдался в крепи: фонари качнулись, сверху посыпалось */
function smShock(x, k = 1) {
  for (const q of SMLP) if (!q.s) q.va += (q.x > x ? 1 : -1) * k * rnd(1.2, 2.6) * clamp(1.4 - Math.abs(q.x - x) / 240, .2, 1.2); const n = rn(5 * k); for (let i = 0; i < n; i++) { const X = x + rnd(-46, 46); part(X, -MS - SMLID + 6 + smSag(X), rnd(-6, 6), rnd(0, 20), rnd(.5, 1.1), pick(Math.random() < .5 ? SMDUST : C.dust), { g: 210, s: Math.random() < .3 ? 2 : 1, home: 1 }); }
}
/* столб пропилен насквозь: верх съехал мимо пня, матица легла ниже */
function smCut(p, dir) {
  if (p.s === 'cut') return; p.s = 'cut'; p.k = 1; p.bit = 0; p.side = -dir; p.to = 13; p.v = 26; p.go = dir * 7; const y = -MS - p.h; snd('smCrack', p.x, 1); later(.12, () => snd('smThud', p.x, 1.3)); shake(4); kick(dir * 3, 3); crumbs(p.x, y, 'wood', 20, dir, 1.4); FX.dust(p.x, 10, 18, 50, -MS); smShock(p.x, 1.6);
  for (const x of [p.x - 30, p.x, p.x + 30]) for (let i = 0; i < 3; i++) part(x + rnd(-12, 12), -MS - SMLID + 14, rnd(-16, 16), rnd(10, 70), rnd(.6, 1.1), pick(C.stone), { g: 420, s: 2 }); if (SMP.every(q => q.s === 'cut')) later(.35, smDown);
}
/* все три спилены: матица легла ровно. Два фонаря не удержались, опилки занялись */
function smDown() { if (LAND.id !== 'mine') return; snd('rumble', 316); shake(5); for (const q of SMLP) if (q.i && !q.s) { q.s = 'fall'; q.fy = 0; q.vy = 20; } for (const x of [120, 200, 300, 380, 470, 530]) FX.dust(x, 5, 24, 40, -MS); smShock(316, 1.6); }
/* набалдашник рычага: за него и хватается Пильщик */
const smHandle = () => { const a = lerp(-.62, .62, SMV.lev); return [SMLEV + Math.sin(a) * 28, -MS - 30 - Math.cos(a) * 28]; };
const SMHEAP = [[262, 0, .9], [392, 0, 1]].map(([x, k, z]) => ({ x, k, z }));

/* ---------- большая пила в прорези ---------- */
/* '' — ждёт в бревне, log — допиливает, run — бежит, sink — уходит под пол, down — под полом, warn — вот-вот поднимется, rise — поднимается, stop — встала навсегда */
const SMSPD = 158, SMWAIT = [4.6, 6.4];
function smStart() {
  const q = SMB; SMV.on = 1; if (q.s === 'halt' || q.s === 'stop') { /* герой уходил, пилу останавливали: уходит под пол и начинает заново */ SMV.to = SMV.snap = 1; snd('smLever', SMLEV, .8); q.u0 = q.u; q.s = 'sink'; q.t = 0; return; }
  if (q.s) return; q.s = 'log'; q.t = 0;
}
function smStop() { SMV.on = 0; SMV.to = 0; const q = SMB; if (['warn', 'down', 'sink'].includes(q.s)) { q.s = 'stop'; q.u = 0; } else if (q.s) q.s = 'halt'; }
function updSlot(dt) {
  const q = SMB, was = q.t, on = s => was < s && q.t >= s; q.t += dt; q.a += q.w * dt * 5.2 * (q.dir || 1); q.ink = Math.max(0, q.ink - dt * .16); q.hum = (q.hum || 0) - dt; const loud = near2(q.x, MS, 420);
  if (q.w > .3 && q.u > .3 && q.hum <= 0) { q.hum = .19; snd('smBuzz', q.x, q.s === 'run' ? .9 : .6); }
  if (q.s === 'log') {
    q.w = clamp(q.t / .6, 0, 1); q.hot = q.w * .6; if (q.t > .5 && q.t < 1.5) { SML.k = (q.t - .5); shake(1.2); if (Math.random() < .8) for (let i = 0; i < 3; i++) part(q.x + rnd(-14, 14), -MS - 30 + rnd(-6, 8), rnd(-90, 20), rnd(-120, -20), rnd(.4, .9), pick(SMDUST), { g: 300, s: Math.random() < .3 ? 2 : 1 }); if (Math.random() < .3) FX.sparks(q.x, -MS - 24, -1, 2); if (Math.floor(q.t * 8) !== Math.floor(was * 8)) snd('sawBite', q.x, .8); }
    if (on(1.5)) { SML.cut = 1; SML.fall = .001; SML.v = 0; snd('smCrack', q.x, .9); shake(3); } if (on(1.75)) { q.s = 'run'; q.t = 0; q.dir = 1; q.hit = 0; } return;
  }
  if (q.s === 'run') {
    q.w = 1; q.u = Math.min(1, q.u + dt * 5); q.hot = lerp(q.hot, .7, dt * 2); const x0 = q.x; q.x += q.dir * SMSPD * dt * smooth(clamp(q.t / .25, .15, 1)); if (loud && Math.random() < .7) FX.sparks(q.x - q.dir * 14, -MS - 1, -q.dir, 1); if (loud && Math.random() < .5) part(q.x - q.dir * 10, -MS - 2, -q.dir * rnd(30, 130), rnd(-90, -20), rnd(.3, .7), pick(SMDUST), { g: 300, s: 1 });
    for (const p of SMP) if (p.s !== 'cut' && (p.x - x0) * (p.x - q.x) <= 0) { p.h = 14; smCut(p, q.dir); }
    q.hit = Math.max(0, q.hit - dt); if (!q.hit && Math.abs(P.x - q.x) < 17 && P.y > -MS - 21 && P.y < -MS + 10 && P.state !== 'die') { const r = strikePlayer({ dmg: 19, stam: 40, push: 190, x: q.x, unblock: true, parry: false, fell: true, low: true, cut: -40 }); if (r === 'hit' || r === 'broken') { q.hit = 1.2; q.ink = 1; snd('sawBite', q.x, 1.2); shake(4); FX.gore(P.x, P.y - 14, q.dir, C.blood, 12); } else if (r === 'dodge') q.hit = .3; }
    if (q.dir > 0 ? q.x > SMSLOT[1] - 14 : q.x < SMSLOT[0] + 14) { q.s = 'sink'; q.t = 0; snd('smSink', q.x, .8); } return;
  }
  if (q.s === 'sink') { q.u = Math.max(0, (q.u0 ?? 1) * (1 - smooth(q.t / .34))); if (q.t > .36) { q.s = 'down'; q.t = 0; q.u = 0; q.u0 = undefined; q.wait = rnd(...SMWAIT); } return; }
  if (q.s === 'down') { q.w = 1; q.u = 0; if (q.t > q.wait) { /* поднимется с того края, что дальше от героя: у него будет время */ q.x = Math.abs(P.x - SMSLOT[0]) > Math.abs(P.x - SMSLOT[1]) ? SMSLOT[0] + 16 : SMSLOT[1] - 16; if (Math.random() < .3) q.x = SMSLOT[0] + SMSLOT[1] - q.x; q.dir = q.x < 300 ? 1 : -1; q.s = 'warn'; q.t = 0; snd('smWhine', q.x, 1.2); } return; }
  if (q.s === 'warn') { const k = q.t / 1.15; if (loud && Math.random() < .25 + k * .7) { FX.sparks(q.x + rnd(-13, 13), -MS - 1, Math.random() < .5 ? 1 : -1, 1); part(q.x + rnd(-15, 15), -MS - 2, rnd(-20, 20), rnd(-150, -40) * (.5 + k * .5), rnd(.4, .8), pick(SMDUST), { g: 340, s: Math.random() < .3 ? 2 : 1 }); } addLight(q.x, -MS - 4, 26 + k * 30, '#ff9a50', .5 * k, .2 * k); if (q.t > 1.15) { q.s = 'rise'; q.t = 0; snd('sawOut', q.x, .7); } return; }
  if (q.s === 'rise') { q.u = easeOut(clamp(q.t / .16, 0, 1)); q.hit = 0; if (q.t > .3) { q.s = 'run'; q.t = 0; } return; }
  if (q.s === 'halt') { /* рычаг отпущен: ещё доезжает и встаёт */ q.w = Math.max(0, q.w - dt * .55); q.hot = Math.max(0, q.hot - dt * .5); if (q.u > 0) { q.u = Math.min(1, Math.max(q.u, .55)); q.x = clamp(q.x + q.dir * SMSPD * q.w * q.w * dt, SMSLOT[0] + 18, SMSLOT[1] - 18); } if (!q.w) q.s = 'stop'; }
}
/* ближняя половина бревна отваливается от дальней и ложится перед кареткой */
function updLog(dt) { const q = SML; if (!q.fall || q.fall >= 1) return; q.v += dt * 9; q.fall = Math.min(1, q.fall + q.v * dt); if (q.fall >= 1) { snd('smThud', 138, 1.1); shake(2.4); FX.dust(138, 12, 40, 50, -MS); } }

/* ---------- пила, которая улетела ---------- */
/* fly — летит по дуге, in — торчит в бревне и дрожит, held — герой уже взялся */
const SMW = { s: '', x: 0, y: 0, x0: 0, y0: 0, t: 0, a: 0, a0: 0, q: 0, dep: 0 }, SMWX = 150, SMWY = -MS - 12, SMDEP = 18;
function smThrow(f) { const t = f.tip || f.hand || [f.ox, f.oy - 30], x = f.wx(t[0]), y = f.wy(t[1]); Object.assign(SMW, { s: 'fly', x, y, x0: x, y0: y, t: 0, a: 0, a0: rnd(0, 360), q: 0, dep: SMDEP, pull: 0 }); snd('sawOut', x, .8); }
const smBladeIn = () => Object.assign(SMW, { s: owns('saw') ? '' : 'in', x: SMWX, y: SMWY, t: 9, a: 0, q: 0, dep: SMDEP, pull: 0 });
const SMWA = 110; /* градусы: полотно в бревне, рукоять кверху и к герою */
function updBlade(dt) {
  const q = SMW; if (!q.s) return; q.t += dt; if (q.s === 'held') { sawSwing(SAW, dt); return; } if (q.s === 'fly') { const T = 1.05, u = Math.min(1, q.t / T); q.x = lerp(q.x0, SMWX, u); q.y = lerp(q.y0, SMWY - (SML.cut ? 0 : 18), u) - Math.sin(u * Math.PI) * 44; q.a = lerp(q.a0 - 900, SMWA, u); if (Math.floor(q.t * 9) !== Math.floor((q.t - dt) * 9)) snd('swing', q.x, .5); if (u >= 1) { q.s = 'in'; q.t = 0; q.q = 1; snd('smThud', q.x, 1); snd('sawBite', q.x, 1); snd('smSing', q.x, 1); crumbs(q.x, q.y, 'wood', 10, 1, 1); FX.sparks(q.x, q.y, 1, 6); shake(2.4); /* недопиленное бревно раскалывается от её удара */ if (!SML.cut) { SML.cut = 1; SML.fall = .001; SML.v = 0; snd('smCrack', q.x, .9); } } } else { q.q = Math.max(0, q.q - dt * .7); q.y = SMWY - 18 * (1 - SML.fall); }
}
/* x, y — где полотно входит в дерево, a — его угол, dep — сколько острия ушло внутрь. Всё, что ниже среза, не видно */
const smBladeA = () => SMW.s === 'in' ? SMWA + Math.sin(SMW.t * 46) * 7 * SMW.q * SMW.q + (SMW.pull || 0) : SMW.a;
function drawBlade(X, Y) {
  const q = SMW; if (!q.s || q.s === 'held') return; const W = sawArt(1), cv = q.cv || (q.cv = W.b.canvas()), a = smBladeA() * RAD, L = W.px + W.len, inn = q.s === 'in', u = clamp(q.t / 1.05, 0, 1), x = X(q.x), y = Y(q.y);
  g.save(); if (inn) { g.beginPath(); g.rect(x - 80, y - 90, 160, 91); g.clip(); } g.translate(x + .5, y + .5); g.rotate(a); g.drawImage(cv, -(inn ? L - q.dep : lerp(L * .6, L - SMDEP, u * u)), -W.py); g.restore();
  if (inn) { g.fillStyle = '#0c0805'; g.fillRect(x - 12, y, 19, 1); g.fillStyle = '#2a1a0c'; g.fillRect(x - 17, y, 5, 1); g.fillRect(x + 7, y, 7, 1); if (q.t > 1.4 && Math.sin(G.t * 2.1) > .97 && !q.pull) FX.glint(q.x - Math.cos(a) * 8, q.y - Math.sin(a) * 8, false); }
}

/* ---------- достать пилу ---------- */
/* одна нога на бревне, две руки на рукояти: раз, два, передохнул — и вылетела */
const SMTUG = [[.42, .54, .64], [.74, .86, .98]], SMOFF = 1.2;
{
  const R = { ln: 6, hx: .8, hy: .4, hdx: .8, hdy: .4, tw: .3, ax: 13, ay: 0, ab: 4, wa: 62, bx: 12, by: 4, bb: 4, f1x: 8, f1y: -12, f1p: -.06, f2x: -6, nod: 5 }, J = (ln, hy, k) => ({ ...R, ln, hx: -2.4 * k, hy, hdx: -.8 * k, hdy: 0, ay: -1, f2x: -7 - k, nod: -7 * k });
  ANIM.heroSaw = [[0, P_IDLE], K(.16, { ln: 4, hx: 1.4, hy: 1.8, tw: .3, ax: 11, ay: 2, ab: 4, wa: 40, bx: 10, by: 5, bb: 4, f1x: 7, f1y: -9, f1p: .1, f2x: -5 }, easeOut), K(.28, R), K(.42, { ...R, hy: 2.2, ln: 7.4 }), K(.54, J(-6, -.4, 1), whip), K(.64, J(-4.6, 0, .85)), K(.74, { ...R, hy: 2.4, ln: 7.8 }), K(.86, J(-9, .2, 1.4), whip), K(.97, J(-7.4, .6, 1.2)), K(1.1, { ...R, hy: 3.2, ln: 9, nod: 9 }), K(1.2, { ...J(-13, 1.4, 2), ax: 9, ay: -9 }, whip),
    /* сорвалось: отлетает на шаг, пила над головой */ K(1.36, { ln: -14, hx: -4.4, hy: 4.4, hdx: -1, tw: -.4, ax: 1, ay: -14, ab: 4, wa: -128, bx: 8, by: -10, bb: 3, f1x: 10, f1y: -3, f1p: .3, f2x: -10, nod: -8 }, easeOut), K(1.6, { ln: -4, hx: -1, hy: 2, tw: -.2, ax: 8, ay: 3, ab: 5, wa: -62, bx: 10, by: 5, bb: 4, f1x: 7, f2x: -7 }, easeOut),
    /* поворачивает, смотрит вдоль полотна */ K(1.8, { ln: -5, hx: -1.4, hy: 1.6, hdx: -1, tw: -.4, ax: 9, ay: -2, ab: 5, wa: -40, bx: 9, by: 7, bb: 4, f1x: 6, f2x: -6, nod: -4 }), K(2.28, { ln: -6, hx: -1.8, hy: 1.6, hdx: -1.2, tw: -.4, ax: 9, ay: -2.4, ab: 5, wa: -44, bx: 9, by: 7, bb: 4, f1x: 6, f2x: -6, nod: -5 }),
    /* щелчок: сложилась */ K(2.48, { ln: 3, hx: .4, hy: 2.6, tw: .4, ax: 12, ay: 6, ab: 4, wa: 22, bx: 9, by: 8, bb: 4, f1x: 7, f2x: -7, nod: 5 }, whip), K(2.78, { ln: 1, hx: 0, hy: 1.4, tw: 0, ax: 11, ay: 7, ab: 4, wa: 4, bx: 8, by: 9, bb: 4, f1x: 5, f2x: -5 }), [3.08, P_IDLE]]; ANIM.heroSaw.free = true;
  ANIM.heroSaw.live = (p, t) => {
    const q = SMW, F = P.face, bump = ([a, b, c]) => smooth((t - a) / (b - a)) * (1 - smooth((t - b - .04) / (c - b))), k = smooth((t - .08) / .16) * (1 - smooth((t - 1.14) / .05)); p.op1 = p.op2 = t < .2 ? .8 : 0;
    if (t < SMOFF) { const last = smooth((t - 1.1) / .1); q.pull = 5 * bump(SMTUG[0]) + 7 * bump(SMTUG[1]) + 9 * last; q.dep = SMDEP - 2 * smooth((t - .46) / .07) - 3 * smooth((t - .78) / .07) - 13 * last * last; p.face = t > .42 && t < .66 || t > .74 && t < 1 || t > 1.08 ? 'shut' : undefined; }
    if (k > 0) { const a = (SMWA + (q.pull || 0)) * RAD, at = d => [(q.x - Math.cos(a) * (d - q.dep) - P.x) * F, q.y - Math.sin(a) * (d - q.dep) - P.y]; [p.g1x, p.g1y] = at(39); [p.g2x, p.g2y] = at(32.5); p.gk = k; for (let i = 0; i < 3; i++) { const [, , cx, cy] = spineOf(p, 1), dx = p.g1x - cx, dy = p.g1y - cy, r = Math.hypot(dx, dy); if (r <= 14.6) break; p.hx += dx * (1 - 14.6 / r) * k; p.hy += dy * (1 - 14.6 / r) * k * .3; } }
    if (t >= SMOFF) { p.bare = false; /* в руке эта пила, какое бы оружие герой ни носил */ p.arm9 = sawArt(clamp(SAW.k, 0, 1)); }
  };
}
const sawPrompt = () => SMW.s === 'in' && SMW.t > 1.6 && Math.abs(P.x - (SMWX + 10)) < 28 && level(-MS, 20) && !G.foes.some(f => f.aware && foeAlive(f) && Math.abs(f.x - P.x) < 170) ? { s: 'Вытащить пилу', x: SMWX, up: 62, run: sawPull } : null;
function sawPull() {
  strollTo(SMWX + 19, () => {
    P.face = -1; pSet('cast'); P.act = 'heroSaw'; SAW.k = SAW.to = 1; SAW.v = 0; const on = f => () => { if (P.state === 'cast' && P.act === 'heroSaw') f(); };
    for (const t of [.48, .8]) later(t, on(() => { snd('creak', SMWX, .9); snd('tapWood', SMWX, .5); shake(1); buzz('tap'); crumbs(SMWX, SMWY, 'wood', 5, 1, .7); FX.dust(SMWX, 2, 10, 14, SMWY); }));
    later(SMOFF, on(() => { SMW.s = 'held'; SMW.pull = 0; SMW.dep = SMDEP; snd('sawOut', undefined, 1); snd('smSing', undefined, .9); snd('sawBite', undefined, .7); shake(2.6); buzz('hit'); crumbs(SMWX, SMWY, 'wood', 12, 1, 1.2); FX.sparks(SMWX, SMWY - 4, 1, 8); feels('star', 1.4, 6); }));
    later(2.36, on(() => { SAW.to = 0; snd('sawIn'); buzz('hit'); FX.sparks(P.x + P.face * 14, P.y - 26, P.face, 6); })); later(3.08, on(() => { SMW.s = ''; G.taken.saw = 1; Object.assign(SAW, { form: 0, k: 0, to: 0, v: 0, due: null }); pSet('move'); gain('saw'); }));
  });
}

/* ---------- сбросить и поставить как было ---------- */
function resetSaws() {
  const t = G.taken, done = t.sawyer; for (const p of SMP) Object.assign(p, done ? { s: 'cut', h: 26, k: 1, side: 1, d: 13, to: 13, v: 0, dx: p.i % 2 ? -6 : 7, go: p.i % 2 ? -6 : 7, bit: 0 } : { s: '', h: 26, k: 0, side: 1, d: 0, to: 0, v: 0, dx: 0, go: 0, bit: 0 });
  for (const q of SMLP) Object.assign(q, { s: done && q.i ? 'gone' : '', a: 0, va: 0, k: 1, fy: 0, vy: 0 }); for (const q of SMHEAP) q.k = done ? .5 : 0; SMR.key = ''; Object.assign(SMB, done ? { x: SMSLOT[1] - 74, u: 1, w: 0, a: .13, hot: 0, s: 'stop', t: 0, dir: 1, ink: .7, hit: 0 } : { x: SMLOG, u: 1, w: 0, a: 0, hot: 0, s: '', t: 0, dir: 1, ink: 0, hit: 0 });
  Object.assign(SMV, { k: 0, lev: done ? 1 : 0, to: done ? 1 : 0, on: 0, snap: 0 }); Object.assign(SML, { cut: done ? 1 : 0, fall: done ? 1 : 0, v: 0, k: 0 }); smTableRest(); if (done) Object.assign(SMT, { fall: 2, ft: 9, h: [3, 3], v: [0, 0], out: 30 }); Object.assign(SMW, { s: '', pull: 0 }); if (done && !t.saw) smBladeIn(); if (AU.mode === 'saws' || AU.mode === 'saws2') AU.music(LANDS.mine.music);
  return new Sawyer(done || 0, done ? { slept: 1 } : {});
}
function updSaws(dt) {
  if (!smNear(760)) return; const S = SMV; S.lev = S.snap ? Math.min(S.to, S.lev + dt * 9) : lerp(S.lev, S.to, 1 - Math.exp(-14 * dt)); if (S.lev >= 1) S.snap = 0; S.k = lerp(S.k, S.on ? 1 : 0, 1 - Math.exp(-(S.on ? 2.4 : 1.2) * dt)); S.a += S.k * dt * 1.5; if (S.k > .3) { S.hum = (S.hum || 0) - dt; if (S.hum <= 0) { S.hum = .42; snd('smBelt', SMLOG, S.k * .6); } }
  for (const p of SMP) { if (p.d !== p.to || p.v) { p.v += 520 * dt; p.d += p.v * dt; if (p.d >= p.to) { p.d = p.to; p.v = Math.abs(p.v) > 50 ? -p.v * .16 : 0; if (!p.v) p.v = 0; } } p.dx += (p.go - p.dx) * (1 - Math.exp(-11 * dt)); if (Math.abs(p.go - p.dx) < .3) p.dx = p.go; }
  for (const q of SMLP) { if (!q.s) { q.va += (-26 * Math.sin(q.a) - q.va * .7) * dt; q.a += q.va * dt; } else if (q.s === 'fall') { q.vy += 640 * dt; q.fy += q.vy * dt; q.a += 2.6 * dt * (q.i - 1.5); const y = SMLID - smSag(q.x) - q.len - 12; if (q.fy >= y - 6) { q.s = 'gone'; const x = q.x; snd('smGlass', x, 1); FX.embers(x, -MS - 6, 18, 90); FX.sparks(x, -MS - 6, 1, 8); lamp(x, -MS - 10, 110, '#ff9a4a', .5); shake(2); const h = SMHEAP[q.i - 1]; later(.25, () => { h.go = 1; snd('flame', h.x, .8); }); } } }
  const live = smMan(), calm = !live || live.dead; for (const q of SMHEAP) if (q.go) { q.k = Math.min(1, q.k + dt * 1.6); if (calm && q.k >= 1) q.go = 0; } else if (q.k > .5) q.k = Math.max(.5, q.k - dt * .1); updTable(dt); updSlot(dt); updLog(dt); updBlade(dt);
}

/* ---------- рисунок ---------- */
function drawSawsBack(X, Y, w) {
  for (const q of SMHEAP) if (q.k > .03) { const F = q.x > 300 ? fireMid : fireSm, sx = X(q.x), sy = Y(-MS - 9 - (q.x > 300 ? 3 : 0)); for (const [dx, o, z] of [[-12, .3, .62], [11, .7, .7], [0, 0, 1]]) (dx ? fireSm : F).put(sx + dx, sy + (dx ? 3 : 0), o + q.x, q.k * z * q.z * .9); const fl = .86 + Math.sin(G.t * 11 + q.x) * .07 + Math.sin(G.t * 17 + q.x) * .05; addLight(q.x, -MS - 22, 118 * q.k * fl, '#ff9040', .82 * q.k, .24 * q.k); if (Math.random() < .12 * q.k) FX.embers(q.x + rnd(-12, 12), -MS - 20, 1, 40); }
  drawTable(X, Y);
}
/* падающий фонарь и упавшая половина бревна */
function drawSawsMid(X, Y) {
  for (const q of SMLP) if (q.s === 'fall') { const y = -MS - SMLID + smSag(q.x) + q.len + q.fy; g.save(); g.translate(X(q.x) + .5, Y(y)); g.rotate(q.a); g.drawImage(pitLamp(0), -8.5, -2); g.restore(); addLight(q.x, y + 10, 100, MINE.lamp, .9, .24); }
}
function drawHalfLog(X, Y) { const q = SML; if (!q.fall) return; const e = q.fall; g.drawImage(smNearArt(clamp(rn(e * 8), 0, 8)), X(92) + rn(e * 2), Y(-MS) - 41 + rn(e * 10)); }

/* ---------- в землю рудника ---------- */
PICTO.saw = ['...kk.k........', '...kk.kk.......', 'r..kk.kk.kk....', 'rr.kk.kk.kk....', '...kkkkkkkk.k..', '...kkkkkkkkkk..', '....kkkkkkk....', '...............', 'zzzzzzzzzzzkkkk', 'zzzzzzzzzzzk..k', 'z.z.z.z.z.zkkkk'];
addPaint('saws', (b, Y) => placardArt(b, 500, Y(MS + 40), 'saw', 17, 2)); MINESIGNS.push({ x: 500, on: MS, h: 62, s: 'Береги пальцы. Осталось семь. Бильд.' });
{
  const L = LANDS.mine, W = { back: L.back, mid: L.mid, upd: L.upd, prompt: L.prompt, spawn: L.spawn }, off = (X, Y, w) => X(600) < -20 || X(40) > w + 20 || Y(-MS + 20) < 0 || Y(-MS - 140) > V.h;
  Object.assign(L, {
    upd: dt => { W.upd?.(dt); updSaws(dt); }, spawn: () => { const l = W.spawn(); l.push(resetSaws()); return l; }, prompt: () => sawPrompt() || W.prompt(),
    back: (X, Y, w, dt, SX, SY) => { W.back(X, Y, w, dt, SX, SY); if (off(X, Y, w)) return; drawSawsBack(X, Y, w); drawHalfLog(X, Y); drawBlade(X, Y); }, mid: (X, Y, w, dt, SX, SY) => { W.mid(X, Y, w, dt, SX, SY); if (!off(X, Y, w)) drawSawsMid(X, Y); },
  });
  HAUNTS.push({ land: 'mine', x: 504, h: MS, h0: MS, s: 'saw', dy: 5, on: () => !G.taken.saw && !!G.taken['r.saws'] });
  TALES.push({ who: 'orm', on: () => !G.taken.sawyer, s: 'У цвергов была лесопилка. Пильщик сошёл с ума, а пила всё поёт.' }, { who: 'orm', on: () => !!G.taken.sawyer, s: 'Пила в руднике смолкла. Ты, что ли, его убаюкал?' });
}

/* ---------- звук ---------- */
Object.assign(SFX, {
  /* ход пилы по дереву: туда — выше, обратно — ниже */
  syStroke: (v, p, a) => { const u = v > .7; a.n({ f: u ? 1500 : 1050, f2: u ? 2300 : 800, d: .15, a: .04, v: .17 * v, pan: p, q: 1.1 }); a.o({ w: 'sawtooth', f: u ? 172 : 140, f2: u ? 196 : 128, d: .13, a: .03, v: .045 * v, lp: 900, trem: 52, pan: p }); },
  syPeg: (v, p, a) => { a.o({ w: 'triangle', f: 330, f2: 170, d: .06, v: .34 * v, pan: p }); a.n({ f: 1200, d: .025, v: .3 * v, pan: p, q: 2 }); },
  syDrag: (v, p, a) => { a.n({ f: 3000, f2: 2300, d: .16, a: .03, v: .1 * v, pan: p, q: 3 }); a.o({ w: 'triangle', f: 1460, f2: 1380, d: .14, a: .03, v: .025 * v, pan: p }); },
  syTick: (v, p, a) => { a.o({ w: 'triangle', f: 1240, f2: 1180, d: .07, v: .2 * v, pan: p }); a.o({ w: 'triangle', f: 520, d: .05, v: .2 * v, pan: p }); },
  /* храп: вдох с дрожью, выдох со свистом */
  sySnore: (v, p, a) => { a.o({ w: 'sawtooth', f: 74, f2: 92, d: .8, a: .3, v: .13 * v, lp: 420, trem: 23, pan: p }); a.n({ type: 'lowpass', f: 420, d: .8, a: .3, v: .1 * v, pan: p }); a.o({ f: 620, f2: 410, d: .7, a: .2, v: .03 * v, dl: 1.25, pan: p }); a.n({ f: 900, f2: 500, d: .7, a: .15, v: .06 * v, dl: 1.25, pan: p, q: 1.4 }); },
  smThud: (v, p, a) => { a.o({ f: 118, f2: 46, d: .22, v: .6 * v, pan: p }); a.n({ type: 'lowpass', f: 900, f2: 200, d: .16, v: .42 * v, pan: p }); a.o({ w: 'triangle', f: 210, f2: 120, d: .1, v: .26 * v, pan: p }); },
  smCrack: (v, p, a) => { for (let i = 0; i < 5; i++) a.n({ f: 1700 - i * 210, d: .03, v: (.5 - i * .06) * v, dl: i * .034 + Math.random() * .012, pan: p, q: 1.2 }); a.o({ w: 'sawtooth', f: 132, f2: 58, d: .5, a: .05, v: .16 * v, lp: 520, trem: 19, dl: .05, pan: p }); a.n({ type: 'lowpass', f: 500, f2: 160, d: .6, a: .06, v: .28 * v, dl: .08, pan: p }); },
  smGlass: (v, p, a) => { for (let i = 0; i < 5; i++) a.o({ w: 'triangle', f: 2100 + Math.random() * 2600, d: .09, v: .09 * v, dl: i * .024, pan: p }); a.n({ type: 'highpass', f: 4200, d: .12, v: .24 * v, pan: p }); a.n({ type: 'lowpass', f: 900, f2: 300, d: .3, a: .04, v: .3 * v, dl: .04, pan: p }); },
  smLever: (v, p, a) => { a.o({ f: 150, f2: 62, d: .18, v: .6 * v, pan: p }); for (const [f, k] of [[640, .22], [980, .14], [1870, .08]]) a.o({ w: 'triangle', f, f2: f * .97, d: .26, v: k * v, dl: .015, pan: p, echo: .3 }); for (let i = 0; i < 6; i++) a.n({ f: 1900, d: .016, v: .2 * v, dl: .1 + i * .055, pan: p, q: 3 }); },
  smBelt: (v, p, a) => { a.n({ type: 'lowpass', f: 300, f2: 200, d: .2, a: .04, v: .16 * v, pan: p }); a.o({ w: 'triangle', f: 96, f2: 84, d: .16, v: .1 * v, pan: p }); },
  smBuzz: (v, p, a) => { a.o({ w: 'sawtooth', f: 148, f2: 156, d: .24, a: .03, v: .075 * v, lp: 1500, trem: 41, pan: p }); a.n({ f: 2700, f2: 3100, d: .22, a: .03, v: .09 * v, pan: p, q: 2.2 }); },
  smSink: (v, p, a) => { a.n({ f: 2600, f2: 500, d: .36, v: .2 * v, pan: p, q: 1.4 }); a.o({ w: 'sawtooth', f: 160, f2: 70, d: .4, v: .09 * v, lp: 900, trem: 33, pan: p }); },
  /* под полом воет всё выше: сейчас поднимется */
  smWhine: (v, p, a) => { a.o({ w: 'sawtooth', f: 120, f2: 440, d: .3, a: .95, ft: 1.2, v: .1 * v, lp: 1700, trem: 36, pan: p }); a.o({ w: 'triangle', f: 480, f2: 1320, d: .25, a: 1, ft: 1.2, v: .06 * v, pan: p }); a.n({ f: 900, f2: 3400, d: .25, a: .95, ft: 1.2, v: .16 * v, pan: p, q: 1.6 }); },
  /* полотно поёт, как поёт согнутая пила */
  smSing: (v, p, a) => { for (const [f, k] of [[587, .11], [1174, .04]]) a.o({ f, f2: f * 1.06, d: 1.5, a: .02, v: k * v, trem: 6.4, pan: p, echo: .4 }); },
}); Object.assign(VARY, { syStroke: .05, syPeg: .08, syDrag: .1, syTick: .08, sySnore: .06, smThud: .06, smCrack: .08, smBuzz: .03, smBelt: .06 });
/* Песня лесопилки. Пила ходит туда-сюда вместо барабана, под ней гудит вал, а поверх поёт согнутое полотно. Во второй половине всё бегом */
function sawSong(a, t, i, hot) {
  const b = a.mus, s = i % 12, bar = i / 12 | 0, dt = hot ? .118 : .152, R = [38, 38, 36, 38, 41, 41, 36, 33][bar & 7], saw = (v, up) => { a.n({ at: t, f: up ? 1300 : 900, f2: up ? 2300 : 640, d: dt * 1.5, a: dt * .5, v: .16 * v, q: 1.1, bus: b }); a.o({ at: t, w: 'sawtooth', f: up ? 150 : 124, f2: up ? 176 : 112, d: dt * 1.3, a: dt * .4, v: .04 * v, lp: 800, trem: 40, bus: b }); };
  if (s % 6 === 0) saw(1, true); if (s % 6 === 3) saw(.7, false); if (s === 0 || s === 6 || hot && (s === 5 || s === 10)) { a.o({ at: t, f: s ? 96 : 112, f2: 42, d: .24, v: s ? .5 : .78, bus: b }); a.n({ at: t, type: 'lowpass', f: 520, d: .06, v: .24, bus: b }); } if (s === 3 || s === 9 || hot && s === 7) { a.o({ at: t, w: 'triangle', f: 320, f2: 190, d: .06, v: .16, bus: b }); a.n({ at: t, f: 1500, d: .02, v: .14, q: 2, bus: b }); }
  if (s === 0) for (const d of [-7, 7]) a.o({ at: t, w: 'sawtooth', f: M(R), det: d, d: dt * 11, a: dt * 1.5, v: .075, lp: hot ? 520 : 360, bus: b, echo: .2 }); { const m = (hot ? [0, 7, 12, 0, 6, 12, 0, 7, 12, 10, 6, 3] : [0, -1, -1, 0, -1, 7, 0, -1, -1, 6, -1, 3])[s]; if (m >= 0) a.o({ at: t, w: 'sawtooth', f: M(R + m), d: hot ? .1 : .16, v: .08, lp: hot ? 900 : 620, bus: b }); }
  if (bar >= 2) { const L = [[0, 62, 5], [6, 65, 4], [11, 68, 6], [18, 67, 5], [24, 62, 4], [29, 60, 3], [33, 57, 8]], n = L.find(q => q[0] === i % 48); if (n) { const f = M(n[1] + (hot ? 12 : 0)); a.o({ at: t, f: f * .92, f2: f, ft: .18, d: dt * n[2], a: .12, v: .085, trem: 6.2, bus: b, echo: .5 }); a.o({ at: t, f: f * 1.84, f2: f * 2.01, ft: .2, d: dt * n[2] * .7, a: .14, v: .022, trem: 6.6, bus: b, echo: .5 }); } }
  return dt;
}
Object.assign(MUSIC, { saws: (a, t, i) => sawSong(a, t, i, false), saws2: (a, t, i) => sawSong(a, t, i, true) });
