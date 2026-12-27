'use strict';
/* Поминки. Пятеро сидят за столом с той самой ночи: вода по колено, а они всё пьют. Выпьешь с ними трижды — отдадут чашу
   и расскажут про гостя с фонарём. Полезешь за чашей без спроса — встанут трое. */

for (const n of ['draugr', 'draugrMane', 'draugrBand']) if (!_heads[n + '<']) { const s = headSprite(n), m = new Buf(s.w, s.h), M = MOUTH[n]; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) m.d[y * s.w + x] = s.d[y * s.w + s.w - 1 - x]; _heads[n + '<'] = m; MOUTH[n + '<'] = [M[0], s.w - 1 - M[2], s.w - 1 - M[1]]; }
/* одежда мокрая, в тине */
{ const wet = r => ({ ...r, r: toned(r.r, hex('#1f3a2c'), .34) }), W0 = (from, o) => { const L = LOOK[from]; return { ...L, torso: wet(L.torso), sleeve: toned(L.sleeve, hex('#1f3a2c'), .34), weapon: 'mug', ...o }; };
  Object.assign(LOOK, { wake0: W0('draugrBand', { seed: 91 }), wake1: W0('draugrOld', { seed: 92 }), wake2: W0('draugrMane', { seed: 93, k: 1.12 }), wake3: W0('draugr', { seed: 94 }), wake4: W0('draugrRed', { seed: 95 }) }); }
{
  const S = o => pose({ ln: 6, hx: -2, hy: 3, hdx: 1.4, hdy: .4, nod: 6, ax: 12, ay: 6.4, ab: 4, wa: 0, bx: 10, by: 8.4, bb: 4, op2: .5, f1x: 3.6, f2x: 6.4, kn: 7, ...o });
  Object.assign(ANIM, {
    /* сидит, качается, прихлёбывает */
    wkSit: [[0, S()], [1.7, S({ ln: 8, nod: 10, hx: -1.4 })], [3.2, S({ ln: 4, nod: 3, hx: -2.6 })], [4, S({ ln: 2, nod: 0, ax: 8, ay: 2, ab: 6 })], [4.5, S({ ln: -2, nod: -12, ax: 6.4, ay: .4, ab: 6, wa: -34 })], [5.4, S({ ln: -3, nod: -15, ax: 6.2, ay: .2, ab: 6, wa: -48 })], [6, S({ ln: 5, nod: 6, ax: 12, ay: 5.8 })], [6.14, S({ ln: 7, nod: 9, ax: 12, ay: 6.8 })], [8, S()]],
    /* говорит, стучит кружкой */
    wkTalk: [[0, S({ ln: 3, nod: 0, bx: 13, by: 3, op2: 1 })], [.4, S({ ln: 1, nod: -4, bx: 14, by: -2, op2: 1 })], [.9, S({ ln: 7, nod: 8, ax: 12.6, ay: 2.4 })], [1.04, S({ ln: 9, nod: 10, ax: 12.4, ay: 6.8 })], [1.5, S({ ln: 4, nod: 2, bx: 13, by: 4, op2: 1 })], [2, S({ ln: 3, nod: 0, bx: 13, by: 3, op2: 1 })]],
    /* кружку вверх, залпом, об стол */
    wkSkol: [[0, S()], K(.24, S({ ln: 9, nod: 10, ax: 11, ay: 7 })), K(.5, S({ ln: -4, nod: -16, hy: .4, ax: 10, ay: -14, ab: 2, wa: 6, jaw: 1, bx: 12, by: 4, op2: 1 }), easeOut), [.92, S({ ln: -3, nod: -12, hy: .6, ax: 10, ay: -13, ab: 2, wa: -6, jaw: .8, bx: 12, by: 5, op2: 1 })], [1.2, S({ ln: -4, nod: -16, ax: 6.4, ay: -.6, ab: 6, wa: -50 })], [1.9, S({ ln: -7, nod: -24, ax: 6, ay: -1.4, ab: 6, wa: -78 })], K(2.2, S({ ln: 2, nod: 0, ax: 11, ay: -1 })), K(2.34, S({ ln: 11, nod: 12, ax: 12.6, ay: 7 }), stab), [2.9, S()]],
    /* голова на руках, кружка опрокинута */
    wkDoze: [[0, S({ ln: 20, nod: 30, hx: -3, hy: 3.4, hdx: 1, hdy: 2, ax: 15, ay: 6.8, wa: 74, bx: 13, by: 8, op2: .3 })], [1.8, S({ ln: 21, nod: 32, hx: -3, hy: 3.2, hdx: 1, hdy: 1.4, ax: 15, ay: 6.8, wa: 74, bx: 13, by: 8, op2: .3 })], [3.6, S({ ln: 20, nod: 30, hx: -3, hy: 3.4, hdx: 1, hdy: 2, ax: 15, ay: 6.8, wa: 74, bx: 13, by: 8, op2: .3 })]],
    /* глядит в упор: кто тронул чашу */
    wkGlare: [[0, S({ ln: 12, nod: 2, ax: 11, ay: 6.8, bx: 12, by: 8, op2: 0 })], [.3, S({ ln: 15, nod: -4, hy: 1.6, ax: 11, ay: 6.8, bx: 12, by: 8, op2: 0 })], [9, S({ ln: 15, nod: -4, hy: 1.6, ax: 11, ay: 6.8, bx: 12, by: 8, op2: 0 })]],
  });
}
const WAKEH = 20, WAKE = { s: 'sit', t: 0, was: false, talkT: 3, line: 0, cup: 0 };
class Feaster extends Folk {
  constructor(i, x, dir) { super({ who: 'wake' + i, x, on: WAKEH, name: '', side: dir, mute: true, mum: true, sits: true, tall: 52, up: 0, say: ['…'] }); Object.assign(this, { i, dir, face: dir, y: -WAKEH, act2: 'wkSit', at: i * 1.9, lk2: dir, lkT: 0, bub: rnd(2, 5) }); }
  play(a, t = 0) { if (this.act2 !== a) { this.act2 = a; this.at = t; } }
  draw() {
    const T = G.ft, dt = clamp(T - (this.dT ?? T), 0, .05), q = WAKE; this.dT = T; this.at += dt; const done = (G.taken.skol | 0) > 2, d = P.x - this.x; let a = 'wkSit', loop = true;
    if (q.s === 'skol') { a = 'wkSkol'; loop = false; } else if (q.s === 'glare') { a = 'wkGlare'; loop = false; } else if (this.talk > .3) a = 'wkTalk'; else if (done && WAKE.calm > 2 + this.i * .7) a = 'wkDoze';
    this.play(a, a === 'wkSkol' ? -this.i % 3 * .09 : 0); const doze = a === 'wkDoze'; if (!doze && Math.abs(d) > 9 && (this.lkT += dt) > .3 + this.i * .11) { if (this.face !== Math.sign(d)) { this.face = Math.sign(d); } this.lkT = 0; }
    const p = sample(this.act2, Math.max(0, this.at), loop), t = this.t + this.x, b = Math.sin(t * 1.4); p.sy += b * .5; p.hdy += Math.sin(t * 1.4 - .5) * .25; p.sway = b * .6; p.lid = doze ? 0 : (t + this.x * .37) % 5.3 < .16 ? 0 : 1; const j = speaks(this); if (j) { p.jaw = j; p.nod += Math.sin(T * 5.1) * 2; }
    this.paint(p, 'wake' + this.act2); if (doze) this.eyes = [];
  }
}
const WAKERS = [[0, 1416, 1], [1, 1444, 1], [2, 1477, 1], [3, 1510, -1], [4, 1538, -1]].map(a => new Feaster(...a)), CUPW = 1476;
const inFeast = () => HOMES[0].k > 0, atTable = (a, b) => P.x > a && P.x < b && !P.air && P.y > -14;
const wakeSay = (i, s, T = 4.4) => { for (const n of WAKERS) n.talk = Math.min(n.talk, .2); const n = WAKERS[i]; n.bark = s; n.talk = T; WAKE.who = n; WAKE.txT = 0; };
const TOASTS = [[1, 'За гостя! Чтоб у него фонарь погас!'], [4, 'За сухие сапоги!'], [2, 'За тебя. Ты первый, кто с нами допил.']], WAKETALK = [[0, 'Дверь закрой. Дует.'], [1, 'Дверь под водой, Кнут.'], [3, 'Живой! Садись, наливай своё. Наше прокисло.'], [2, 'Постучал, с фонарём. Мы и впустили.'], [1, 'Свет был хороший. Зелёный.'], [2, 'Посидел в хозяйском месте. Следом вошла вода.'], [4, 'Кто трогает чашу без спроса, тот платит.'], [0, 'Который день пируем?'], [1, 'Третий. Всё ещё третий.']];
function wakePrompt() {
  if (inFeast() && hornAtWake() && atTable(CUPW - 20, CUPW + 20)) return { s: 'Взять рог', x: CUPW, up: 46, run: takeHorn3 }; if (!inFeast() || WAKE.s !== 'sit') return null; if (G.taken.bowl) return null;
  if (atTable(CUPW - 17, CUPW + 17)) return { s: 'Взять чашу', x: CUPW, up: 46, run: grabBowl };
  if (atTable(1390, CUPW - 17) || atTable(CUPW + 17, 1560)) return { s: 'Выпить со всеми', x: P.x, up: 56, run: () => { if (P.flasks < 1) { snd('no'); wakeSay(3, 'Пустой рог? Плохая примета.', 3); return; } P.face = Math.sign(CUPW - P.x) || 1; pSet('drink'); } }; return null;
}
function grabBowl() {
  P.face = 1; pSet('cast'); P.inv = 1.5; snd('clang', CUPW, .5); later(.4, () => { G.taken.bowl = 1; WAKE.s = 'glare'; WAKE.t = 0; for (const n of WAKERS) n.lkT = 9; gain('brim'); snd('hall', CUPW, .6); wakeSay(2, 'Поставь. На место.', 2.2); }); later(.8, () => { if (P.state === 'cast') pSet('move'); });
}
/* трое сползают под стол и встают уже по эту сторону */
function wakeRise() {
  WAKE.s = 'empty'; shake(3); snd('stone', CUPW, 1.2); [0, 3, 4].forEach((i, n) => { const w = WAKERS[i]; later(n * .28, () => { w.gone = true; snd('splash', w.x, 1); const x = [1424, 1522, 1546][n], f = new Draugr(x, { look: ['draugrBand', 'draugr', 'draugrRed'][n] }); f.aware = f.raised = true; f.set('rise'); f.face = f.toP(); G.foes.push(f); plashAt(x, 2.6); FX.splash(x); snd('groan', x); }); }); for (const i of [1, 2]) WAKERS[i].talk = 0;
}
function updWake(dt) {
  const q = WAKE; q.t += dt; q.txT = (q.txT || 0) + dt; if (!G.taken.bowl) for (const w of WAKERS) w.gone = false; else if (q.s === 'sit') { const by = (G.taken.skol | 0) > 2; for (const w of WAKERS) w.gone = !by && [0, 3, 4].includes(w.i); q.s = by ? 'rest' : 'empty'; } if (!G.taken.bowl && ['empty', 'rest'].includes(q.s)) q.s = 'sit'; if (q.s === 'rest') q.calm = (q.calm || 0) + dt; else q.calm = 0;
  if (!inFeast()) { q.talkT = 1.2; q.hail = 0; return; } for (const w of WAKERS) { w.t += dt; w.talk = Math.max(0, w.talk - dt); if ((w.bub -= dt) < 0 && !w.gone) { w.bub = w.talk > 0 ? rnd(.1, .3) : rnd(1.4, 5); const e = w.head || [w.rx + 4, w.ry - 34]; part(w.x + w.face * 7 + rnd(-2, 2), w.y - 30, rnd(-5, 5), rnd(-16, -8), rnd(.6, 1.3), pick(C.water), { g: -12, drag: 1, floor: false }); } }
  /* пьёт герой — пьют все */
  const drink = P.state === 'drink' && atTable(1384, 1566); if (drink && !q.was && q.s === 'sit') { q.s = 'skol'; q.t = 0; q.hit = 0; const n = Math.min(2, G.taken.skol | 0); G.taken.skol = n + 1; wakeSay(TOASTS[n][0], TOASTS[n][1], 3.4); snd('groan', CUPW, .7); later(.3, () => { snd('jarl', CUPW, .5); shake(1); }); } q.was = drink;
  if (q.s === 'skol') { if (!q.hit && q.t > 2.3) { q.hit = 1; snd('thunk', CUPW, 1.2); snd('clang', CUPW, .4); shake(1.6); for (const w of WAKERS) for (let i = 0; i < 4; i++) part(w.x + w.face * 13, w.y - 16, rnd(-40, 40), rnd(-80, -20), rnd(.3, .6), pick(WETC), { g: 420, wet: true }); } if (q.t > 3) { const n = G.taken.skol; if (n > 2) { q.s = 'give'; q.t = 0; wakeSay(2, 'Бери чашу. Нам хватит. А его зовут Нёкк.', 5); } else { q.s = 'sit'; saveGame(); } } }
  else if (q.s === 'give') { q.cup = smooth(q.t / 1.1); if (q.t > 1.15) { G.taken.bowl = 1; G.taken.nokkname = 1; q.s = 'rest'; q.calm = -3.5; q.cup = 0; gain('brim'); spill(CUPW, -26, 220); lamp(CUPW, -30, 90, '#ffd36a', .5); snd('win'); saveGame(); } }
  else if (q.s === 'glare') { if (q.t > 1.7) wakeRise(); }
  else if (q.s === 'sit' && !WAKERS.some(w => w.talk > 0) && !G.foes.some(f => f.aware && !f.dead) && (q.talkT -= dt) < 0) { q.talkT = rnd(2.5, 5); const l = WAKETALK[q.line++ % WAKETALK.length]; wakeSay(l[0], l[1]); snd('groan', WAKERS[l[0]].x, .22); }
}
const showFig = (a, X, Y, SX, SY) => { a.draw(); const F = a.face < 0 ? -1 : 1, cv = a.cv; g.save(); g.translate(SX(a.x - a.rx * F), SY(a.y + (a.lag || 0) - a.ry)); g.scale(F, 1); g.drawImage(cv, 0, 0); g.restore(); };
/* чаша: серебро с позолотой, внутри плещется */
const brimCup = () => made('wakebowl', () => { const b = new Buf(22, 20), r = ramp('#4a4438 #8a8270 #c8c0a4 #f4eed2'), G0 = HUE.gold; b.poly([2, 3, 20, 3, 17, 10, 13, 12, 9, 12, 5, 10], (x, y) => r[x < 6 ? 1 : x > 14 ? 3 : 2]); b.rect(2, 2, 18, 2, G0[4]); b.rect(2, 2, 18, 1, G0[5]); b.ellipse(11, 3, 7.4, 1.2, hex('#4a1a1e')); b.rect(10, 12, 3, 3, r[1]); b.rect(6, 15, 11, 2, G0[3]); b.rect(6, 15, 11, 1, G0[5]); for (const x of [5, 10, 15]) b.rect(x, 7, 2, 2, G0[4]); return b.outline(EDGE).canvas(); });
function drawWake(X, Y, w, SX, SY) {
  if (!inFeast() || X(1370) > w + 40 || X(1580) < -40) return; for (const n of [1, 3, 0, 4, 2]) if (!WAKERS[n].gone) showFig(WAKERS[n], X, Y, SX, SY);
  const T0 = Y(ground(1475)) - 50, L = X(FEAST.table[0]) - 10; g.drawImage(feastTable(), L, T0 + 1); for (const [x, h] of [[39, 6], [43, 9], [133, 9], [137, 6]]) fireTip.put(L + x + 1, T0 + 17 - h, x); for (const x of [41, 135]) addLight(FEAST.table[0] - 10 + x, ground(1475) - 50 + 6, 58, '#8fd8e8', .8 + Math.sin(G.t * 8 + x) * .06, .24);
  if (hornAtWake()) { const q = made('wakehorn', () => { const b = new Buf(22, 22); PITICON.horn3(b); return b.outline(EDGE).canvas(); }); g.drawImage(q, X(CUPW) - 11, Y(ground(1475) - 34) - 18); if ((G.t % 2.6) < .22) { g.fillStyle = '#fffbe0'; g.fillRect(X(CUPW) + 5, Y(ground(1475)) - 50, 1, 3); g.fillRect(X(CUPW) + 4, Y(ground(1475)) - 49, 3, 1); } }
  if (!G.taken.bowl) { const k = WAKE.cup, bx = lerp(CUPW, P.x + P.face * 8, k), by = lerp(ground(1475) - 34, P.y - 26, k) - Math.sin(k * Math.PI) * 14; g.drawImage(brimCup(), X(bx) - 11, Y(by) - 17); if ((G.t % 2.6) < .22) { g.fillStyle = '#fffbe0'; g.fillRect(X(bx) + 5, Y(by) - 16, 1, 3); g.fillRect(X(bx) + 4, Y(by) - 15, 3, 1); } }
}
const wakeVoices = () => inFeast() ? WAKERS.filter(n => n.talk > 0) : [];

/* чаша утонувших */
{ const more = { sip: 0, wade: 0 }; Object.assign(MOD, more); Object.assign(MOD0, more); }
CHARMS.brim = { name: 'Чаша утонувших', what: 'Из рога пьёшь на ходу и вдвое быстрее.', mod: { sip: 1 } };
PITICON.brim = b => { const r = ramp('#4a4438 #8a8270 #c8c0a4 #f4eed2'), A = HUE.gold; b.poly([3, 6, 21, 6, 18, 13, 14, 15, 10, 15, 6, 13], x => r[x < 7 ? 1 : x > 15 ? 3 : 2]); b.rect(3, 5, 18, 2, A[4]); b.rect(3, 5, 18, 1, A[5]); b.ellipse(12, 6, 7.4, 1.3, hex('#4a1a1e')); b.rect(11, 15, 3, 3, r[1]); b.rect(7, 18, 11, 2, A[3]); b.rect(7, 18, 11, 1, A[5]); for (const x of [6, 11, 16]) b.rect(x, 10, 2, 2, A[4]); for (const [x, y] of [[8, 2], [14, 1], [17, 3]]) b.set(x, y, hex('#bfe0e0')); };
HOWTO.brim = 'В утонувшем чертоге Топи. Можно попросить, можно взять.'; PRIZES.push('brim');
