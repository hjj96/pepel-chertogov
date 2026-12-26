'use strict';
/* Корчма. Двое играют в кости с той самой ночи. Обоих зовут Гуннар: проще делить выигрыш.
   Первый раз новичку везёт. Потом кость нет-нет да и перевернётся сама — в этот миг хозяина можно поймать за руку.
   Правило на доске у входа: драться на улице. Но улицы больше нет. */

const GUNB = ramp('#33241a #6a5840 #a4906a #d2c496 #f2e8cc'), GUNEYE = hex('#ffcf5a'); LIT.add(GUNEYE);
{
  const pal = r => ({ 5: GUNB[0], 6: GUNB[1], 7: GUNB[2], 8: GUNB[3], 9: GUNB[4], w: GUNEYE, r: r[0], R: r[1], s: r[2], S: r[3], m: hex('#5c4c36'), M: hex('#a08a64'), N: hex('#d4c096'), t: GUNB[4], T: GUNB[2] });
  /* колпак набок, опушка */
  headArt('gunn0', [
    '.rRR..........',
    'rRRssRRr......',
    'rR.RRsssRRr...',
    '.r.RRRsssSRr..',
    '..mMNMNMNMNNm.',
    '..678888888887',
    '.567kkkk8kkkk7',
    '.567kwwk8kwwk7',
    '.567kwwk7kwwk7',
    '.5677888k8887.',
    '..5667887k777.',
    '...56tktktkt..',
    '...56TTTTTTT..',
    '...57ktktktk..',
    '....67888876..',
  ], pal(ramp('#3c0f12 #6e1c1e #a2332a #cc5a3a')), [13, 5, 11]);
  /* круглая шапка с отворотом и шишкой */
  headArt('gunn1', [
    '......rSr.....',
    '....rRRssSr...',
    '..rRRRRsssSr..',
    '..rRRRRRsssS..',
    '.mMMMMMMMMMMM.',
    '.5NmNmNmNmNmN.',
    '.567kkkk8kkkk7',
    '.567kwwk8kwwk7',
    '.567kwwk7kwwk7',
    '.5677888k8887.',
    '..5667887k777.',
    '...56tktktkt..',
    '...56TTTTTTT..',
    '...57ktktktk..',
    '....67888876..',
  ], pal(ramp('#131d30 #24395a #3f6088 #6f93b4')), [13, 5, 11]);
  for (const n of ['gunn0', 'gunn1']) { const s = headSprite(n), m = new Buf(s.w, s.h), M = MOUTH[n]; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) m.d[y * s.w + x] = s.d[y * s.w + s.w - 1 - x]; _heads[n + '<'] = m; MOUTH[n + '<'] = [M[0], s.w - 1 - M[2], s.w - 1 - M[1]]; }
}
/* рубаха распахнута, а под ней решётка рёбер: дует, но они не жалуются */
const bareRibs = (b, q) => { const x = q.cx + rn(q.w * (.2 - q.tw * .5)), y = q.cy + 1; b.poly([x - 2.4, y - 1, x + 4.6, y - 2, x + 5, y + 8, x + 1, y + 9, x - 2.4, y + 7], hex('#1a100c')); for (let i = 0; i < 4; i++) { const w = rn(6.4 - i * .5); b.rect(x - 1.8 + i * .4, y - 1 + i * 2.2, w, 1, GUNB[i ? 3 : 4]); b.set(rn(x - 1.8 + i * .4 + w), rn(y - 1 + i * 2.2), GUNB[1]); } b.rect(x + .6, y - 1, 1, 8, GUNB[2]); };
/* костяной стаканчик: из него мечут. Ножка от лавки: ею дерутся */
{ const b = new Buf(10, 11), r = ramp('#2a160c #5a3018 #8a4e26 #b8763c #dca45c'); b.poly([1, 2, 9, 2, 8, 10, 2, 10], (x, y) => r[clamp((x < 3 ? 1 : x > 6 ? 3 : 2) + (y === 5 ? 1 : 0), 0, 4)]); b.rect(1, 1, 8, 2, r[4]); b.rect(2, 2, 6, 1, INK); b.rect(2, 8, 6, 1, r[1]); WEAPON.dcup = { b: b.outline(EDGE), px: 5, py: 7, len: 5, hw: 4 }; GRIP.dcup = [4, 5, 4.5]; }
{ const w = HOLM.char, b = new Buf(31, 11); b.poly([0, 4, 12, 3.4, 26, 1.6, 29, 3, 30, 5.6, 28, 8.6, 25, 9, 12, 7, 0, 6.8], (x, y) => w[clamp((y < 4 ? 6 : y > 6 ? 3 : 5) + (vnoise(x / 6, y, 3101) > .66 ? 1 : 0), 0, 7)]); b.rect(5, 3.6, 2, 3, w[3]); b.rect(8, 3.4, 1, 3, w[3]); for (const [x, y] of [[23, 0], [26, 9], [28, 1]]) b.rect(x, y, 2, 2, HUE.iron[5]); b.path([26, 3, 28, 4], w[7]); WEAPON.tleg = { b: b.outline(EDGE), px: 5, py: 5.4, len: 25, hw: 5 }; GRIP.tleg = [-3, 7, 5]; TRAIL.tleg = TRAIL.axe; }
{
  const boned = (n, coat, sash, o = {}) => ({ headY: 3, head: 'gunn' + n, torso: { r: coat, weave: shroud }, sleeve: coat.slice(0, 3), cuff: [GUNB[1], GUNB[2], GUNB[3]], legs: OLDLEGS, boots: OLDBOOT, bootTop: .2, belt: STRAP, skin: [GUNB[1], GUNB[2], GUNB[3]], w: 5.8, arm: 2, rag: 1, fx: { chest: bareRibs }, tails: [strip(-1, 1, 3, sash), strip(1.2, 1, 2.4, sash, { rest: [2, 0, 0] })], ...o });
  const A = ramp('#2c1010 #571d1a #843026 #a84c34'), B = ramp('#141c2a #26364e #3f5672 #5f7b94');
  Object.assign(LOOK, { gunn0: boned(0, A, TRESS.hemp, { weapon: 'dcup', seed: 131 }), gunn1: boned(1, B, TRESS.sash, { weapon: 'dcup', seed: 132 }), gunf0: boned(0, A, TRESS.hemp, { weapon: 'tleg', seed: 133 }), gunf1: boned(1, B, TRESS.sash, { weapon: 'tleg', seed: 134 }) });
}
{
  /* сидят на кегах у торцов стола. Стаканчик — в ближней руке, вторая на столешнице */
  const S = o => pose({ ln: 5, hx: -1, hy: 3, hdx: 1.2, hdy: .4, nod: 5, ax: 11, ay: 6, ab: 4, wa: 0, bx: 12, by: 7, bb: 4, op2: .4, f1x: 3.8, f2x: 6.6, kn: 7, ...o });
  Object.assign(ANIM, {
    gnSit: [[0, S()], [1.6, S({ ln: 7, nod: 9, ax: 11.6 })], [2.7, S({ ln: 4, nod: 2, hx: -1.6, ax: 10, ay: 3, wa: -24 })], [3.3, S({ ln: 4, nod: 3, hx: -1.6, ax: 10.4, ay: 3.4, wa: 22 })], [3.9, S({ ln: 5, nod: 5, ax: 10.4, ay: 3, wa: -18 })], [4.6, S({ ln: 6, nod: 7, ax: 11.4, ay: 6 })], [6.4, S({ ln: 3, nod: 0, hx: -2, hy: 2.6 })], [8, S()]],
    gnTalk: [[0, S({ ln: 4, nod: 0, bx: 13, by: 2, op2: 1 })], [.45, S({ ln: 2, nod: -5, bx: 14, by: -3, op2: 1 })], [1, S({ ln: 7, nod: 8, bx: 14, by: 3, op2: 1 })], [1.6, S({ ln: 4, nod: 0, bx: 12, by: 5, op2: .8 })], [2.2, S({ ln: 4, nod: 0, bx: 13, by: 2, op2: 1 })]],
    /* трясёт стаканчик у самого уха, слушает */
    gnShake: [[0, S({ ln: 2, nod: -7, hx: -2, ax: 7, ay: -8, ab: 7, wa: -34, bx: 11, by: 7 })], [.085, S({ ln: 2, nod: -9, hx: -2, ax: 7.6, ay: -5.4, ab: 7, wa: -10, bx: 11, by: 7 })], [.17, S({ ln: 2, nod: -7, hx: -2, ax: 7, ay: -8, ab: 7, wa: -34, bx: 11, by: 7 })]],
    gnThrow: [[0, S({ ln: 2, nod: -7, hx: -2, ax: 7, ay: -8, ab: 7, wa: -34, bx: 11, by: 7 })], K(.14, S({ ln: 15, nod: 10, hx: .4, hdx: 2.4, ax: 15, ay: 2.6, ab: 3, wa: 104, bx: 12, by: 7 }), whip), [.7, S({ ln: 16, nod: 14, hx: .6, hdx: 2.6, ax: 15, ay: 3.2, ab: 3, wa: 98, bx: 12, by: 7 })], [1.3, S({ ln: 9, nod: 12, ax: 11, ay: 6 })], [1.8, S()]],
    /* сгребает угли к себе */
    gnRake: [[0, S({ ln: 8, nod: 9 })], K(.3, S({ ln: 19, nod: 16, hx: 1, hdx: 3, bx: 19, by: 5.4, bb: 2, op2: 1 }), easeOut), K(.86, S({ ln: 6, nod: 12, hx: -1.4, bx: 10, by: 6.4, bb: 5, op2: .1 })), [1.4, S({ ln: 2, nod: -3, hx: -2 })], [1.9, S()]],
    /* поймали: откинулся, рука с костью — за спину, смотрит в потолок */
    gnFret: [[0, S()], K(.18, S({ ln: -7, nod: -14, hx: -2.6, hy: 2, ax: -4, ay: 5, ab: -4, wa: -110, bx: 9, by: 4, op2: 1 }), easeOut), [1.1, S({ ln: -5, nod: -24, hx: -2.4, hy: 2.2, ax: -4.4, ay: 5.6, ab: -4, wa: -110, bx: 8, by: 6, op2: .6 })], [2.4, S({ ln: -4, nod: -26, hx: -2.4, hy: 2.4, ax: -4.4, ay: 5.6, ab: -4, wa: -110, bx: 8, by: 6, op2: .6 })]],
    /* затаился: ни кости не скрипнет */
    gnStill: [[0, S({ ln: 2, nod: 2 })], K(.2, S({ ln: 11, nod: 18, hx: -.4, hy: 4, hdx: 1.8, ax: 9, ay: 7, bx: 11, by: 7.4 }), easeOut), [9, S({ ln: 11, nod: 18, hx: -.4, hy: 4, hdx: 1.8, ax: 9, ay: 7, bx: 11, by: 7.4 })]],
    /* герой: стаканчик у шлема, встряхнул — и на стол */
    heroDice: [[0, P_IDLE], K(.16, { ln: -2, hx: 0, hy: 0, hdx: 0, hdy: 0, nod: -6, ax: -5, ay: 11, ab: 4, wa: -150, bx: 10, by: -10, bb: 5, op2: 0, f1x: 5, f2x: -5 }, easeOut), ...[.24, .32, .4, .48, .56].map((t, i) => K(t, { ln: -2, hx: 0, hy: .3, hdx: 0, hdy: 0, nod: -6 - (i & 1) * 2, ax: -5, ay: 11, ab: 4, wa: -150, bx: 10 + (i & 1), by: i & 1 ? -10 : -7, bb: 5, op2: 0, f1x: 5, f2x: -5 })), K(.7, { ln: 14, hx: 1, hy: 2, hdx: 2, hdy: 0, nod: 12, ax: -6, ay: 10, ab: 4, wa: -150, bx: 15, by: 3, bb: 3, op2: 0, f1x: 7, f2x: -6 }, whip), K(1.15, { ln: 13, hx: 1, hy: 2, hdx: 2, hdy: 0, nod: 14, ax: -6, ay: 10, ab: 4, wa: -150, bx: 14, by: 4, bb: 3, op2: 0, f1x: 7, f2x: -6 }), [1.5, P_IDLE]],
    /* схватил за рукав через стол */
    heroGrab: [[0, P_IDLE], K(.13, { ln: 20, hx: 3, hy: 3, hdx: 3, hdy: 0, nod: 4, ax: -7, ay: 9, ab: 4, wa: -150, bx: 18, by: 1, bb: 1, op2: 0, f1x: 10, f2x: -7 }, stab), K(1.2, { ln: 19, hx: 3, hy: 3, hdx: 3, hdy: 0, nod: 0, ax: -7, ay: 9, ab: 4, wa: -150, bx: 18, by: .6, bb: 1, op2: 0, f1x: 10, f2x: -7 }), [1.5, P_IDLE]],
  });
  ANIM.heroDice.free = true; ANIM.heroDice.live = (p, t) => { if (t > .08 && t < 1.3) { p.item = 'dcup'; p.ia = t < .58 ? -30 + (Math.floor(t / .08) & 1) * 24 : lerp(-30, 110, smooth((t - .58) / .12)); } }; ANIM.heroGrab.free = true;
}

/* ---------- стол, люди, партия ---------- */
const DTX = (TAV.table[0] + TAV.table[1]) / 2, DTH = 19, GUNX = [TAV.table[0] - 15, TAV.table[1] + 17];
/* s: idle — болтают; pay, mine, his, turn, show, end — партия; caught; brawl; heads */
const DICE = { s: 'idle', t: 0, who: 0, n: 0, bet: 25, pot: 0, D: [], line: 0, talkT: 1.2, sum: [0, 0], show: [0, 0], hits: 0, gap: 0, px: 0, pk: 0, F: [], hail: 0 };
const DBETS = [25, 25, 50, 100];
class Dicer extends Folk {
  constructor(i) { super({ who: 'gunn' + i, x: GUNX[i], on: 0, name: 'Гуннар', side: i ? -1 : 1, tall: 46, up: 0, mute: true, sits: true, say: ['…'] }); this.i = i; this.dir = this.face = i ? -1 : 1; this.act = 'gnSit'; this.at = i * 2.3; this.gaze = 0; }
  play(a, t = 0) { if (this.act !== a) { this.act = a; this.at = t; } }
  seat(X, Y) { g.drawImage(stoolArt(-1), X(this.x - this.dir * 3) - 12, Y(this.y) - 13); }
  tell(s, T = 4) { this.bark = s; this.talk = T; for (const n of GUNS) if (n !== this) n.talk = Math.min(n.talk, .2); DICE.talkT = Math.max(DICE.talkT, T + .5); }
  draw() {
    const T = G.ft, dt = clamp(T - (this.dT ?? T), 0, .05), q = DICE; this.dT = T; this.at += dt; const still = q.eye > 0, once = ['gnThrow', 'gnRake', 'gnFret', 'gnStill'].includes(this.act); if (still) this.play('gnStill'); else if (once && this.at > animLen(this.act) || !once && this.act !== 'gnShake') this.play(this.talk > .3 ? 'gnTalk' : 'gnSit');
    const p = sample(this.act, this.at, !['gnThrow', 'gnRake', 'gnFret', 'gnStill'].includes(this.act)), t = this.t + this.x, b = still ? 0 : Math.sin(t * 1.5), j = still ? 0 : speaks(this); p.sy += b * .4; p.hdy += b * .2; p.sway = b * .4; p.lid = 1; if (j) { p.jaw = j; p.nod += Math.sin(T * 5.1) * 2; }
    const d = P.x - this.x, want = !still && Math.abs(d) < 80 && altOf() < 60 && d * this.dir < -9 && this.act !== 'gnFret' ? 1 : 0; this.gaze += clamp(want - this.gaze, -dt * 6, dt * 6); if (this.gaze > .5) { p.look = -1; p.hdx = -p.hdx; p.nod = 2; } if (this.act === 'gnFret') { p.look = -1; p.hdx = -p.hdx; }
    this.paint(p, 'gun' + this.act);
  }
}
const GUNS = [new Dicer(0), new Dicer(1)];
const tavOpen = () => houseOf('tav').k || 0, inTav = () => LAND.id === 'holm' && P.x > TAV.x0 && P.x < TAV.x1 && P.y > -50, seated = () => !G.taken.dice && DICE.s !== 'brawl';
const DICETALK = [[0, 'Гуннар, твой бросок.'], [1, 'Я только что бросал, Гуннар.'], [0, 'Это был я.'], [1, 'А я тогда кто?'], [0, 'Сквозит.'], [1, 'Это у тебя между рёбер, Гуннар.'], [1, 'Когда всё загорелось, кто выигрывал?'], [0, 'Я.'], [1, 'Вот и доигрывай.'], [0, 'Топоры сдал на входе?'], [1, 'Сдал. И руку заодно. Потом вернули.'], [1, 'Который день играем?'], [0, 'До рассвета, договорились же.'], [1, 'А рассвет когда?'], [0, 'В том-то и дело.']];
const DICEAFTER = [[0, 'Гуннар.'], [1, 'Что?'], [0, 'Ноги чешутся.'], [1, 'Какие ноги?'], [1, 'Кто выиграл?'], [0, 'Он. Поймал за руку.'], [1, 'За чью?'], [0, 'Твой бросок.'], [1, 'Нечем.'], [0, 'И мне. Значит, ничья.'], [1, 'В пользу дома?'], [0, 'В пользу дома.']];
const say2 = (a, b, gap = 2.4, T = 3.4) => { GUNS[a[0]].tell(a[1], T); if (b) later(gap, () => { if (LAND.id === 'holm' && (seated() || G.taken.dice)) GUNS[b[0]].tell(b[1], T); }); };

/* одна кость: летит из руки, дважды подпрыгивает и ложится гранью вверх */
const rollDie = (x0, h0, x1, n, own) => ({ x0, h0, x1, n, own, t: -rnd(0, .07), T: rnd(.78, .92), spin: pick([-3, -2, 2, 3]), f: 1 + Math.random() * 6 | 0, hop: 0, clk: 0 });
function dieAt(d) {
  const u = clamp(d.t / d.T, 0, 1), x = lerp(d.x0, d.x1, 1 - (1 - u) ** 2.2); let h; if (u < .24) h = lerp(d.h0, DTH, (u / .24) ** 2); else if (u < .56) h = DTH + 9 * (1 - ((u - .4) / .16) ** 2); else if (u < .78) h = DTH + 4 * (1 - ((u - .67) / .11) ** 2); else if (u < .9) h = DTH + 1.4 * (1 - ((u - .84) / .06) ** 2); else h = DTH;
  let a = (1 - u) ** 2 * d.spin * TAU / 2; const k = d.hop > 0 ? 1 - d.hop / .34 : 0; if (d.hop > 0) { h += Math.sin(k * Math.PI) * 6; a = k * Math.PI / 2; } const face = d.hop > 0 ? k < .5 ? d.was : d.n : u > .82 ? d.n : 1 + ((Math.abs(Math.round(a / (Math.PI / 2))) + d.f) * 5 % 6); return { x, h: Math.max(DTH, h), a, face };
}
const PIPS = [[], [[1, 1]], [[0, 0], [2, 2]], [[0, 0], [1, 1], [2, 2]], [[0, 0], [2, 0], [0, 2], [2, 2]], [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]]];
/* у героя кости белые, у Гуннаров — из чёрного дуба. На одной грани щербинка: примечай */
const dieArt = (n, dark, big) => made('die' + n + (dark ? 'd' : '') + (big ? 'b' : ''), () => { const s = big ? 14 : 8, b = new Buf(s + 2, s + 2), r = dark ? ramp('#140b08 #37201a #553428 #7a4e38 #e8c488') : ramp('#4a3a28 #b09a74 #dfcfa6 #fbf3da #2a1a12'); b.rect(1, 1, s, s, r[2]); b.rect(1, 1, s, big ? 2 : 1, r[3]); b.rect(1, 1, 1, s, r[3]); b.rect(s, 2, 1, s - 1, r[1]); b.rect(2, s, s - 1, 1, r[1]); if (big) { b.set(1, 1, 0); b.set(s, 1, 0); b.set(1, s, 0); b.set(s, s, 0); } for (const [u, v] of PIPS[n]) big ? b.rect(3 + u * 4, 3 + v * 4, 2, 2, r[4]) : b.rect(2 + u * 2, 2 + v * 2, 1, 1, r[4]); if (dark && n === 6) big ? b.rect(s - 2, s - 1, 3, 2, r[0]) : b.set(s, s, r[0]); b.outline(EDGE); return b.canvas(); });
function drawDie(x, y, d) { const cv = dieArt(d.face, d.own, false), a = ((d.a % TAU) + TAU) % TAU, near = Math.min(a, TAU - a); if (near < .06) { g.drawImage(cv, Math.round(x) - 5, Math.round(y) - 9); return; } g.save(); g.translate(Math.round(x), Math.round(y) - 4); g.rotate(a); g.drawImage(cv, -5, -5); g.restore(); }
/* угли на кону: кучка тлеет и растёт со ставкой */
function drawPot(X, Y) { const q = DICE, n = clamp(Math.round(q.pot / 7), 0, 26); if (n < 1) return; const x = X(q.px), y = Y(-DTH) + 1, E = HOLM.ember; for (let i = 0; i < n; i++) { const row = i < 11 ? 0 : i < 19 ? 1 : 2, k = i - [0, 11, 19][row], w = [11, 8, 5][row], px = x + (k - (w - 1) / 2) * 2, on = hash2(i, Math.floor(G.t * 5 + i), 3102); g.fillStyle = css(E[clamp((on > .6 ? 4 : on > .3 ? 3 : 2) + (row > 0 ? 1 : 0), 0, 5)]); g.fillRect(Math.round(px), y - 3 - row * 2, 2, 2); g.fillStyle = css(E[1]); g.fillRect(Math.round(px), y - 1 - row * 2, 2, 1); } addLight(q.px, -DTH - 6, 34 + n, '#ff9a4a', .75, .24); }

const later2 = (t, fn) => later(t, () => { if (LAND.id === 'holm' && DICE.game) fn(); });
const quiet = () => !G.foes.some(f => f.aware && !f.dead) && !G.inBoss;
function dicePrompt() {
  const q = DICE; if (!inTav() || P.air || altOf() > 6 || !seated() || !quiet() || q.eye > 0 || prowlOn() || tavOpen() < .5) return null; const near = Math.abs(P.x - DTX) < 34;
  if (q.s === 'turn' && q.tip > 0 && Math.abs(P.x - DTX) < 60) return { s: 'Поймать за руку!', x: GUNX[q.who], up: 60, run: catchHim };
  if (q.s === 'idle' && near) { const c = q.bet; return { s: `Бросить кости: ${c}`, x: DTX, up: 60, run: () => { if (G.embers < c) { snd('no'); FX.text(P.x, P.y - 60, 'Углей мало', C.ember[2]); GUNS[0].tell('Без углей не играем. Из принципа.', 3); return; } strollTo(DTX, startDice); } }; } return null;
}
function startDice() {
  const q = DICE, c = q.bet; q.who = q.n & 1; P.face = q.who ? 1 : -1; pSet('cast'); P.act = 'heroDice'; q.s = 'pay'; q.t = 0; q.game = true; q.D = []; q.sum = [0, 0]; q.show = [0, 0]; q.tip = 0; q.flips = 0; q.px = DTX; q.pot = 0; G.embers -= c; snd('ember'); for (let i = 0; i < 12; i++) part(P.x + rnd(-3, 3), P.y - 30, rnd(-26, 26), rnd(-70, -30), .45, pick(C.ember), { g: 300, glow: true, floor: false }); later2(.24, () => { q.pot = c; snd('ember'); });
  later2(.34, () => { q.pot = c * 2; }); for (const t of [.2, .36, .52]) later(t, () => snd('bones', P.x, .22)); const first = !q.n, a = first ? 5 : 1 + Math.random() * 6 | 0, b = first ? 4 : 1 + Math.random() * 6 | 0;
  later2(.68, () => { q.s = 'mine'; q.t = 0; const F = P.face; q.D.push(rollDie(P.x + F * 13, 26, DTX - 13, a, 0), rollDie(P.x + F * 13, 28, DTX - 23, b, 0)); snd('tapWood', DTX, .8); }); later(1.5, () => { if (P.state === 'cast') pSet('move'); });
}
/* его черёд. В первый раз — поддаётся; потом кость слушается хозяина */
function hisThrow() {
  const q = DICE, n = GUNS[q.who], first = !q.n; q.s = 'his'; q.t = 0; n.play('gnShake'); for (let i = 0; i < 5; i++) later2(i * .17, () => snd('bones', n.x, .2));
  later2(.86, () => { n.play('gnThrow'); later2(.1, () => { let a, b; if (first) { a = 3; b = 2; } else do { a = 1 + Math.random() * 6 | 0; b = 1 + Math.random() * 6 | 0; } while (a + b > q.sum[0] || a > 5 && b > 5); q.D.push(rollDie(n.x + n.dir * 14, 26, DTX + 12, a, 1), rollDie(n.x + n.dir * 14, 28, DTX + 23, b, 1)); snd('tapWood', DTX, .8); q.s = 'roll'; q.t = 0; }); });
}
/* одна из костей вздрагивает и ложится шестёркой */
function flipDie() { const q = DICE, d = q.D.slice(2).filter(o => o.n < 6).sort((a, b) => a.n - b.n)[0]; if (!d) return false; d.was = d.n; d.n = 6; d.hop = .34; q.flips++; q.tip = 1.9; q.sum[1] = q.D[2].n + q.D[3].n; snd('chainTick', DTX, .9); snd('tapWood', DTX, .7); G.seen.dieflip = (G.seen.dieflip | 0) + 1; return true; }
function endDice() {
  const q = DICE, [a, b] = q.sum, win = a > b, n = GUNS[q.who], o = GUNS[1 - q.who], c = q.pot; q.s = 'end'; q.t = 0; q.n++; q.tip = 0;
  if (win) { snd('win', undefined, .5); q.pot = 0; spill(DTX, -DTH, c); later2(.4, () => say2([n.i, 'Новичкам везёт.'], [o.i, 'Ещё разок? Удача любит смелых.'])); }
  else { snd('no'); n.play('gnRake'); q.rake = 1; G.taken.dlost = Math.min(999, (G.taken.dlost | 0) + c / 2); later2(.5, () => { const k = q.n % 3; if (a === b) say2([n.i, 'Ничья. В пользу дома.'], [o.i, 'Дома нет, а правило есть.']); else say2([n.i, ['Стол решил.', 'Шесть! Ну надо же.', 'Отыграешься.'][k]], [o.i, ['Стол честный. Дубовый.', 'Который раз подряд, Гуннар?', 'Все так говорят. Мы тоже.'][k]]); }); }
  q.bet = DBETS[Math.min(DBETS.length - 1, q.n)]; saveGame();
}
/* поймал: рукав в кулаке, кость в рукаве */
function catchHim() {
  const q = DICE, n = GUNS[q.who], o = GUNS[1 - q.who]; q.tip = 0; q.s = 'caught'; q.t = 0; G.taken.dlost = (G.taken.dlost | 0) + q.pot / 2; P.face = Math.sign(n.x - P.x) || 1; pSet('cast'); P.act = 'heroGrab'; P.inv = 2; snd('thunk', n.x); snd('bones', n.x, .6); shake(2); kick(P.face * 4); freeze(.08); n.play('gnFret'); n.talk = 0; FX.text(n.x, -62, 'Попался!', C.gold[2]); later(1.3, () => { if (P.state === 'cast') pSet('move'); });
  later2(.6, () => o.tell('Гуннар, он видел.', 1.8)); later2(2.4, () => n.tell('Кость сама. Она живая.', 1.9)); later2(4.3, () => o.tell('Драться — на улице! Правило!', 2)); later2(6.3, () => n.tell('Улица сгорела, Гуннар.', 1.6)); later2(7.9, tavBrawl);
}
/* стол вверх ногами — и начинается */
function tavBrawl() {
  const q = DICE; if (q.s === 'brawl' || G.taken.dice) return; q.s = 'brawl'; q.t = 0; q.D = []; q.game = false; q.pot = 0; q.F = []; snd('timber', DTX); snd('crunch', DTX, 1); shake(5); kick(0, 4);
  const c = tavTable(), b = new Buf(c.width, c.height); { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 0; i < b.d.length; i++) if (d[i * 4 + 3] > 200) b.d[i] = rgb(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]); } shatter(b, c.width / 2, 24, DTX, -DTH + 4, 'wood', 9, 0, 1.7); FX.dust(DTX, 14, 30, 60); for (let i = 0; i < 10; i++) part(DTX + rnd(-20, 20), -DTH, rnd(-90, 90), rnd(-220, -90), rnd(.8, 1.4), pick(C.gold), { g: 520, s: 2 });
  if (Math.abs(P.x - DTX) < 44 && P.state !== 'die' && P.y > -30) { const k = P.x < DTX ? -1 : 1; P.vx = k * 170; P.face = -k; if (P.state === 'cast') pSet('move'); }
  for (const n of GUNS) { n.gone = true; n.talk = 0; const f = new Draugr(n.x, { look: 'gunf' + n.i, hpMax: 78, souls: 34, title: 'Гуннар', speed: 52 }); f.gore = C.dust; f.flesh = false; f.gunnar = 1; f.face = n.dir; f.aware = true; f.cool = n.i ? .9 : .3; f.set('alert'); G.foes.push(f); q.F.push(f); FX.text(n.x, -66 - n.i * 12, n.i ? 'За дом!' : 'За Гуннара!', C.ember[3]); } snd('growl', DTX, 1.2);
}
GIFTS.hdie = { x: DTX, h: 0, loot: 'die', when: () => LAND.id === 'holm' && G.taken.dice }; LOOTIDS.push('hdie');
/* рубанул по столу: раз простят */
function diceSmite(x0, x1, y1) {
  const q = DICE; if (!inTav() || !seated() || q.gap > 0 || q.s === 'caught' || tavOpen() < .5 || y1 < -44 || x1 < TAV.table[0] - 20 || x0 > TAV.table[1] + 20) return 0; q.gap = .5; q.hits++; snd('thunk', DTX, 1.1); shake(1.6); for (let i = 0; i < 7; i++) part(clamp((x0 + x1) / 2, TAV.table[0], TAV.table[1]) + rnd(-6, 6), -DTH, rnd(-70, 70), rnd(-120, -30), rnd(.3, .7), css(HUE.wood[pick([4, 5, 6])]), { g: 420 });
  if (q.hits < 2) { say2([0, 'Эй! Стол не трогай!'], [1, 'Он старше нас обоих.']); if (q.game) { q.game = false; q.s = 'idle'; q.t = 0; q.D = []; if (q.pot) { G.taken.dlost = (G.taken.dlost | 0) + q.pot / 2; q.pot = 0; } } } else tavBrawl(); return 1;
}
function updDice(dt) {
  const q = DICE; q.t += dt; q.gap = Math.max(0, q.gap - dt); q.jolt = Math.max(0, (q.jolt || 0) - dt); const open = tavOpen(), here = open > .5 && P.x > CEL.x1; for (const n of GUNS) { n.mum = !here || !!G.taken.dice || q.s === 'brawl' || q.eye > 0; n.gone = !!G.taken.dice || q.s === 'brawl'; if (!here) n.talk = Math.min(n.talk, 0); n.tall = 46; }
  for (const d of q.D) { const was = d.t; d.t += dt; if (d.hop > 0) { d.hop -= dt; if (d.hop <= 0) { d.hop = 0; snd('tapWood', DTX, .6); } } for (const u of [.24, .56, .78]) if (was < u * d.T && d.t >= u * d.T) snd('tapWood', DTX, .7 - u * .5); }
  if (G.taken.dice) { if (q.s === 'brawl') q.s = 'heads'; HEADSAY.t -= dt; for (const h of GUNHEADS) { h.t += dt; h.talk = Math.max(0, h.talk - dt); if (h.talk <= 0) h.bark = null; } if (here && quiet() && HEADSAY.t < 0) { const l = DICEAFTER[HEADSAY.n++ % DICEAFTER.length]; for (const h of GUNHEADS) h.talk = Math.min(h.talk, .2); const h = GUNHEADS[l[0]]; h.bark = l[1]; h.talk = 3.2; HEADSAY.t = HEADSAY.n % 4 === 0 ? 7 : 3.4; } if (!here) for (const h of GUNHEADS) h.talk = 0; return; }
  if (q.s === 'brawl') { if (q.F.length && q.F.every(f => f.dead && (f.t > 1.1 || !G.foes.includes(f)))) { G.taken.dice = 1; q.s = 'heads'; HEADSAY.t = 2.2; HEADSAY.n = 0; const back = Math.round((G.taken.dlost | 0) * 2); if (back) spill(DTX, -10, back); giftDrop('hdie'); snd('win', undefined, .6); saveGame(); } return; }
  if (q.game && (Math.abs(P.x - DTX) > 92 || P.state === 'die' || !quiet())) { q.game = false; q.D = []; q.tip = 0; if (['pay', 'mine', 'his', 'roll', 'turn'].includes(q.s)) { G.taken.dlost = (G.taken.dlost | 0) + q.pot / 2; q.n++; if (here) GUNS[q.who].tell('Ушёл — проиграл!', 3); } q.pot = 0; q.s = 'idle'; q.t = 0; for (const n of GUNS) if (n.act === 'gnShake') n.play('gnSit'); }
  if (q.s === 'mine' && q.t > 1.05) { q.sum[0] = q.D[0].n + q.D[1].n; if (!q.show[0]) { q.show[0] = 1; snd('gem1' in SFX ? 'gem1' : 'chainTick', DTX, .4); } if (q.t > 1.7) hisThrow(); }
  else if (q.s === 'roll' && q.t > 1.05) { q.sum[1] = q.D[2].n + q.D[3].n; q.show[1] = 1; snd('chainTick', DTX, .5); q.s = 'turn'; q.t = 0; q.wait = .7; }
  else if (q.s === 'turn') { q.tip = Math.max(0, q.tip - dt); if (q.t > q.wait) { const need = q.n > 0 && q.sum[1] < q.sum[0] || q.n > 0 && q.sum[1] === q.sum[0] && q.flips === 0; if (need && q.flips < 2 && q.tip <= .5 && flipDie()) { q.t = 0; q.wait = q.sum[1] < q.sum[0] ? .9 : 1.9; } else if (q.tip <= 0) endDice(); } }
  else if (q.s === 'end') { if (q.rake) { q.px = lerp(DTX, GUNX[q.who], smooth((q.t - .3) / .55)); if (q.t > .86) { q.rake = 0; q.pot = 0; snd('ember', GUNX[q.who], .6); } } if (q.t > 2.6) { q.s = 'idle'; q.t = 0; q.game = false; q.D = []; } }
  /* зазывают, потом болтают о своём */
  if (here && q.s === 'idle' && quiet() && !(q.eye > 0) && G.mode === 'play') { if (!G.seen.dicers) { G.seen.dicers = 1; say2([0, 'О, живой! Подходи. У нас всё честно.'], [1, 'Честно, Гуннар?'], 2.8); later(5.4, () => { if (tavOpen() > .5) GUNS[0].tell('Тише, Гуннар.', 2.4); }); q.talkT = 9; } else if ((q.talkT -= dt) < 0) { const l = DICETALK[q.line++ % DICETALK.length]; GUNS[l[0]].tell(l[1], 3.2); q.talkT = q.line % 3 === 0 ? 8 : 3.7; } }
}
/* доска счёта: чьи кости и сколько */
function drawScore(X, Y) {
  const q = DICE; if (!q.show[0] || !['mine', 'his', 'roll', 'turn', 'end'].includes(q.s) || q.s === 'end' && q.t > 2.2) return; const w = 106, h = 37, x = Math.round(clamp(X(DTX) - w / 2, 4, V.w - w - 4)), y = Math.max(4, Y(-DTH) - 118), T = G.t; plaque(x, y, w, h);
  [['Ты', 0], ['Гуннар', 1]].forEach(([s, k]) => { const x0 = x + 4 + k * 50; drawText(g, s, x0 + 24, y + 3, k ? hex('#c8a078') : CREAM, .5); if (!q.show[k]) { drawText(g, '…', x0 + 24, y + 19, CREAM, .5); return; } for (let i = 0; i < 2; i++) { const d = q.D[k * 2 + i]; if (!d) continue; const cv = dieArt(d.hop > .17 ? d.was : d.n, d.own, true), X0 = x0 + 1 + i * 16, Y0 = y + 15; if (d.hop > 0) { const u = 1 - d.hop / .34; g.save(); g.translate(X0 + 8, Y0 + 8 - Math.round(Math.sin(u * Math.PI) * 5)); g.rotate(u * Math.PI / 2); g.drawImage(cv, -8, -8); g.restore(); } else g.drawImage(cv, X0, Y0); } drawText(g, String(q.sum[k]), x0 + 41, y + 18, q.show[1] && q.sum[k] === Math.max(...q.sum) && q.s !== 'mine' ? C.gold[2] : CREAM, .5); }); g.fillStyle = '#4a3a28'; g.fillRect(x + 52, y + 6, 1, h - 12);
}
/* стол ближе к нам, чем герой: он встаёт за него, как гость */
function drawDice(X, Y, w) {
  const open = tavOpen(); if (open < .02 || X(TAV.x0) > w + 20 || X(TAV.x1) < -20) return; const F = Y(0) - (DICE.jolt > 0 ? Math.round(Math.abs(Math.sin((.4 - DICE.jolt) * 24)) * DICE.jolt * 9) : 0);
  if (G.taken.dice || DICE.s === 'brawl') { g.drawImage(brokenTable(), X(DTX) - 44, F - 33); return; } g.drawImage(tavTable(), X(TAV.table[0]) - 8, F - 39); drawPot(X, Y); for (const d of DICE.D) if (d.t > 0) { const q = dieAt(d); drawDie(X(q.x), Y(-q.h), { ...q, own: d.own }); } fireWax.put(X(DTX + 1), F - DTH - 6, 5); addLight(DTX, -DTH - 14, 74, '#ffb464', (.85 + Math.sin(G.t * 9) * .05) * (1 - .5 * PROWL.cov), .2 * (1 - .5 * PROWL.cov)); g.fillStyle = '#efe3c0'; g.fillRect(X(DTX), F - DTH - 6, 3, 6); g.fillStyle = '#b8a886'; g.fillRect(X(DTX) + 2, F - DTH - 6, 1, 6);
}
const brokenTable = () => made('tavbroke', () => { const b = new Buf(92, 40); toppled(b, 42, 33); for (let i = 0; i < 9; i++) { const x = 8 + hash2(i, 1, 3103) * 74, a = hash2(i, 2, 3103) * 1.2 - .6; b.path([x, 35, x + 9 * Math.cos(a), 34 - 5 * Math.abs(Math.sin(a))], HUE.wood[3 + (i & 1) * 2], 2); } b.outline(EDGE); return b.canvas(); });
/* после драки: две головы на своих кегах. Тела разошлись по делам */
class Gunhead extends Folk { constructor(i) { super({ who: 'gunn' + i, x: GUNX[i], on: 0, name: 'Гуннар', side: i ? -1 : 1, tall: 32, up: 0, mute: true, say: ['…'] }); this.i = i; this.y = 0; this.talk = 0; } }
const GUNHEADS = [new Gunhead(0), new Gunhead(1)], HEADSAY = { t: 1, n: 0 };
function drawGunheads(X, Y, w) {
  if (!G.taken.dice || tavOpen() < .02) return; for (const h of GUNHEADS) { const x = X(h.x), y = Y(0); if (x < -30 || x > w + 30) continue; g.drawImage(stoolArt(-1), x - 12, y - 13); const d = Math.sign(P.x - h.x) || 1, F = Math.abs(P.x - h.x) < 90 ? d : h.side, j = h.talk > .2 && h.talk < 3 ? clamp(.35 + Math.sin(G.t * 13 + h.i) * .5 + Math.sin(G.t * 7.3) * .3, 0, 1) : 0, o = headAt(h.head0 || 'gunn' + h.i, 0, j, (G.t + h.i * 2.1) % 4.7 < .14 ? 0 : 1), cv = headCv(o, h.i); g.save(); g.translate(x, y - 13 - cv.height + 2 - (j > .5 ? 1 : 0)); g.scale(F, 1); g.drawImage(cv, -cv.width / 2 | 0, 0); g.restore(); addLight(h.x, -22, 26, '#ffcf5a', .5, .2); }
}
const _ghc = new Map(); function headCv(o, i) { let c = _ghc.get(o); if (!c) { const b = new Buf(o.b.w + 2, o.b.h + 2); b.blit(o.b, 1, 1); b.outline(EDGE); c = b.canvas(); _ghc.set(o, c); } return c; }
const diceVoices = () => G.taken.dice && tavOpen() > .5 ? GUNHEADS.filter(h => h.talk > 0) : [];
/* долги мелом: каждая проигранная партия — чёрточка */
function drawTally(X, Y) { if (tavOpen() < .02) return; const n = Math.min(20, Math.round((G.taken.dlost | 0) / 25)); for (let i = 0; i < n; i++) { const x = X(2002 + (i / 5 | 0) % 2 * 12 + (i % 5) * 2), y = Y(0) - 35 + (i / 10 | 0) * 10; g.fillStyle = '#d8ccb0'; if (i % 5 < 4) g.fillRect(x, y, 1, 7); else for (let k = 0; k < 9; k++) g.fillRect(x - 8 + k, y + 6 - Math.round(k * .7), 1, 1); } }
function resetDice() { Object.assign(DICE, { s: G.taken.dice ? 'heads' : 'idle', t: 0, n: G.seen.dieflip ? Math.max(1, DICE.n) : 0, pot: 0, D: [], show: [0, 0], F: [], game: false, tip: 0, hits: 0, eye: 0, rake: 0 }); for (const n of GUNS) { n.talk = 0; n.act = 'gnSit'; } }

/* ---------- шулерская кость ---------- */
/* каждый удар — бросок. Она нечестная: шестёрка выпадает чаще, чем должна */
{ const more = { die: 0 }; Object.assign(MOD, more); Object.assign(MOD0, more); }
CHARMS.die = { name: 'Шулерская кость', what: 'Каждый удар бросает кость. Выпала шестёрка — урон вдвое. Выпадает она подозрительно часто.', mod: { die: 1 } };
PITICON.die = b => { const r = ramp('#140b08 #37201a #553428 #7a4e38 #a87450'), p = hex('#f0d49a'); b.poly([4, 8, 11, 4, 19, 7, 12, 11], r[4]); b.poly([4, 8, 12, 11, 12, 20, 4, 16], r[2]); b.poly([12, 11, 19, 7, 19, 16, 12, 20], r[1]); b.path([4, 8, 12, 11, 19, 7], r[4]); for (const [x, y] of [[6, 11], [9, 12], [6, 13.4], [9, 14.6], [6, 15.6], [9, 17]]) b.rect(x, y, 1, 1, p); for (const [x, y] of [[8, 7], [14, 7], [11, 8]]) b.rect(x, y, 2, 1, p); b.rect(15, 12, 2, 2, p); };
HOWTO.die = 'В корчме Хольма. Двое играют честно, пока на них не смотришь.'; PRIZES.push('die');
/* кость, что выпала: взлетает над врагом и гаснет */
G.luck = [];
const luckK = () => { if (!MOD.die) return 1; P.luck = Math.random() < .22 ? 2 : 1; return P.luck; };
function luckHit(x, y) { if (!MOD.die || P.luck !== 2) return; P.luck = 1; G.luck.push({ x, y: y - 30, t: 0 }); snd('gem5', x, .5); snd('tapWood', x, .8); FX.ring(x, y, 26, '#ffd98a', .2); }
function updLuck(dt) { for (const q of G.luck) q.t += dt; if (G.luck.length) G.luck = G.luck.filter(q => q.t < .95); }
function drawLuck(X, Y) { for (const q of G.luck) { const u = clamp(q.t / .3, 0, 1), y = q.y - easeOut(u) * 14, a = (1 - easeOut(u)) * TAU * .75; g.globalAlpha = clamp((.95 - q.t) * 4, 0, 1); g.save(); g.translate(Math.round(X(q.x)), Math.round(Y(y))); if (a > .05) g.rotate(a); g.drawImage(dieArt(a > .9 ? 1 + (q.t * 30 | 0) % 5 : 6, true, true), -8, -8); g.restore(); g.globalAlpha = 1; } }
