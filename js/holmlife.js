'use strict';
/* Жизнь Хольма: Сольвейг на звоннице, колокол без языка, колодец с погребом, кот в саже, соломенный козёл, которого нельзя жечь. */

/* ---------- Сольвейг, звонарь ---------- */
/* на ушах — рукавицы мехом внутрь: рядом с колоколом иначе нельзя. Поэтому половину она не слышит */
const SLV = { coat: ramp('#141a26 #202b3e #30415a #4a5f7a #6d8499'), wool: ramp('#6a5f4c #99896c #c4b592 #e2d6b6 #f7f0da'), hair: ramp('#7a5524 #b0843a #dcb566 #f6dc98'), rope: ramp('#4a3820 #7a6036 #a8894f #d2b676') };
headArt('solv', [
  '....4RR44.....',
  '..334rR4444...',
  '.2333rR44444..',
  '.233rR444h444.',
  '223mMm444444h.',
  '2mMNMm444ss44.',
  'mMNNNMsbbssbb.',
  'mMNNNMswwsswwS',
  'mMMNMmswwsswwS',
  '.mMMMmssssSSzz',
  '.2mmmSszsssss.',
  '.2234.SsssttS.',
  '..234..SssSS..',
], { 2: SLV.hair[0], 3: SLV.hair[1], 4: SLV.hair[2], h: SLV.hair[3], r: hex('#6e2a22'), R: hex('#b54a32'), m: SLV.wool[0], M: SLV.wool[2], N: SLV.wool[4], b: hex('#8a6428'), z: hex('#94664c'), t: hex('#a4503c') }, [11, 10, 11]);
LOOK.nsolv = { head: 'solv', headY: 3, torso: cloth(three(SLV.coat)), sleeve: three(SLV.coat), cuff: three(SLV.wool, 0), legs: three(FKR.boot, 0), boots: three(FKR.boot), belt: [SLV.rope[1], SLV.rope[3]], skin: FKR.skin.slice(1), w: 5.7, arm: 2.2, seed: 28,
  tails: [{ at: 'head', x: -4, y: 6, len: 4.6, c: SLV.hair.slice(1), w: [2.3, 1.9], rest: [-10, 4, 8], k: [.24, .18, .14], lo: -.9, hi: .9, z: 'front', paint: braidArt }],
  fx: { chest(b, q) {
    const { cx, cy, hx, hy, w } = q, D = SLV.coat, F = SLV.wool, O = SLV.rope; const at = gown(b, q, D, { y0: -4, w0: .9, w1: 7.4, lift: 5, lines: [-.62, -.16, .4, .8] }); seam(b, at, .84, -.94, .94, F[2]); seam(b, at, .96, -.94, .94, D[1]);
    /* овчинная душегрейка мехом наружу, застёгнута до ворота */ b.poly([cx - w * 1.08, cy - 1.4, cx + w * .96, cy - 1.8, cx + w * 1.04, cy + 4, hx + w * 1.04, hy + 1.4, hx - w * 1.12, hy + 1.4, cx - w * 1.14, cy + 4], (x, y) => { const u = (x + .5 - cx) / w; return F[clamp(2 + (u > .4 ? 1 : u < -.4 ? -1 : 0) + (vnoise((x - cx) / 1.7, (y - cy) / 2.2, 31) > .62 ? 1 : 0) - (vnoise((x - cx) / 1.9, (y - cy) / 2.6, 32) > .7 ? 1 : 0), 0, 4)]; });
    b.path([cx + w * .3, cy + .6, hx + w * .26, hy + 1], F[0]); for (const u of [.34, .72]) b.rect(lerp(cx + w * .3, hx + w * .26, u) - 1, lerp(cy, hy, u), 3, 2, hex('#7a4a2a'));
    /* вместо пояса — кусок колокольной верёвки, конец с узлом */ for (let j = 0; j < 3; j++) for (let x = -w * 1.02; x <= w; x++) b.set(rn(hx + x), rn(hy - 3 + j), O[clamp((Math.round(x + j * 2 + 30) % 3 === 0 ? 1 : 3) - (j > 1 ? 1 : 0) - (x < -w * .5 ? 1 : 0), 0, 3)]); { const X = hx + w * .5, v = q.p.sway || 0; for (let j = 0; j < 5; j++) b.set(rn(X + v * j * .06), rn(hy + j), O[j & 1 ? 1 : 3]); b.rect(X + v * .3 - 1, hy + 4, 3, 3, O[2]); b.rect(X + v * .3 - 1, hy + 4, 3, 1, O[3]); }
  } } };
{
  const Q0 = pose({ ln: 2, hx: 0, hy: .4, hdx: .6, nod: 2, ax: 4.4, ay: 9.4, ab: 5, bx: 7, by: 9, bb: 5, f1x: 3.4, f2x: -3.2 }), Q = o => ({ ...Q0, ...o });
  Object.assign(ANIM, {
    /* смотрит из-под ладони на длинный дом; зябнет, прячет руки под мышки; снова смотрит */
    nIdle: [[0, Q0], [1.6, Q({ ln: 3, nod: 4 })], K(2.1, Q({ ln: 5, hdx: 1.6, nod: -2, bx: 9, by: -9.6, bb: 6, op2: .2 }), easeOut), [3.4, Q({ ln: 7, hx: .6, hdx: 2, nod: 0, bx: 9.2, by: -9.8, bb: 6, op2: .2 })], [4.7, Q({ ln: 5, hdx: 1.4, nod: -4, bx: 8.8, by: -9.6, bb: 6, op2: .2 })], [5.3, Q({ ln: 1, nod: 3 })], [6, Q({ ln: 4, hy: 1, nod: 8, ax: 5.4, ay: 4, ab: 6, bx: 3.6, by: 5.4, bb: 7 })], [6.5, Q({ ln: 5, hy: 1.4, nod: 9, ax: 6.2, ay: 5, ab: 6, bx: 4.4, by: 4.4, bb: 7 })], [7, Q({ ln: 4, hy: 1, nod: 8, ax: 5.4, ay: 4, ab: 6, bx: 3.6, by: 5.4, bb: 7 })], [7.5, Q({ ln: 5, hy: 1.4, nod: 9, ax: 6.2, ay: 5, ab: 6, bx: 4.4, by: 4.4, bb: 7 })], [8.4, Q0]],
    nTalk: [[0, Q({ ln: 4, bx: 12, by: 2, bb: 4, op2: 1, nod: 0 })], [.45, Q({ ln: 6, bx: 14, by: -1, bb: 3, op2: 1, nod: -4 })], [1, Q({ ln: 5, bx: 12, by: 4, bb: 4, op2: 1, nod: 4 })], [1.5, Q({ ln: 2, ax: 9, ay: 5, ab: 4, op1: 1, bx: 13, by: 2, bb: 4, op2: 1, nod: -3 })], [2.1, Q({ ln: 4, ax: 7, ay: 8, bx: 13, by: 0, bb: 4, op2: 1, nod: 2 })], [2.8, Q({ ln: 4, bx: 12, by: 2, bb: 4, op2: 1, nod: 0 })]],
    /* палец к губам */
    nHush: [[0, Q0], K(.22, Q({ ln: 9, hdx: 2.4, hy: 1.6, bx: 11, by: -1.4, bb: 5, op2: .1, nod: 5 }), easeOut), [1.8, Q({ ln: 10, hdx: 2.6, hy: 1.8, bx: 11.2, by: -1.6, bb: 5, op2: .1, nod: 6 })], [2.2, Q0]],
    /* отгибает наушник: «А? Что?» */
    nWhat: [[0, Q0], K(.3, Q({ ln: 7, hdx: 2, ax: -3, ay: -5.4, ab: -6, op1: .3, nod: 6 }), easeOut), [1.5, Q({ ln: 11, hdx: 3, ax: -2.4, ay: -6, ab: -6, op1: .3, nod: 9 })], [2, Q0]],
    /* звонит: повисла на верёвке всем весом, раз и другой */
    nRing: [[0, Q({ ln: -1, ax: 10, ay: -10, ab: 3, bx: 10, by: -14, bb: 3, nod: -14, op1: 0, op2: 0 })], K(.3, Q({ ln: 13, hx: -3, hy: 6, ax: 10, ay: 5, ab: 4, bx: 10.4, by: 1, bb: 4, nod: 8, kn: 4 }), stab), [.62, Q({ ln: 12, hx: -3, hy: 6.4, ax: 10, ay: 5.6, ab: 4, bx: 10.4, by: 1.6, bb: 4, nod: 10, kn: 4 })], K(1.06, Q({ ln: -3, hy: -1.6, ax: 10, ay: -11, ab: 3, bx: 10, by: -15, bb: 3, nod: -16, f1p: -.4, f2p: -.4 })), [1.2, Q({ ln: -1, ax: 10, ay: -10, ab: 3, bx: 10, by: -14, bb: 3, nod: -14 })]],
    /* прижала наушники ладонями */
    nEars: [[0, Q0], K(.2, Q({ ln: 5, hy: 2, ax: -3, ay: -6, ab: -6, bx: 9, by: -6.4, bb: 6, nod: 8, lid: 0 }), easeOut), [2.2, Q({ ln: 6, hy: 2.4, ax: -3, ay: -5.8, ab: -6, bx: 9, by: -6.2, bb: 6, nod: 10, lid: 0 })], [2.6, Q0]],
    nCheer: [[0, Q({ hy: 2, ax: -7, ay: -7, ab: -4, bx: 12, by: -7, bb: 4, nod: 2 })], [.34, Q({ ln: -3, hy: -1.4, ax: -7, ay: -13, ab: -4, bx: 11, by: -13, bb: 4, nod: -11, jaw: .8, f1p: -.4, f2p: -.4 })], [.74, Q({ ln: 2, hy: 1.8, ax: -8, ay: -6, ab: -4, bx: 12, by: -7, bb: 4, nod: 0, jaw: .4 })], [1.1, Q({ ln: -3, hy: -1.2, ax: -7, ay: -13.4, ab: -4, bx: 11, by: -13, bb: 4, nod: -10, jaw: .8, f1p: -.4, f2p: -.4 })], [1.5, Q({ hy: 2, ax: -7, ay: -7, ab: -4, bx: 12, by: -7, bb: 4, nod: 2 })]],
  });
}
const SOLVX = 1878, BELLH = BELL.h + 2;
/* язык колокола: 0 — висит в погребе, 1 — у героя, 2 — на месте */
const tongueAt = () => G.taken.tongue | 0;
function solvLines() {
  if (G.won.holm || G.bossDead) return ['Тихо-то как. Можно и поспать.', 'Нет, не могу. Привыкла слушать.', 'Он там? Сидит? Ну и пусть сидит. Двое теперь стерегут.', 'Захочешь позвонить — звони. Теперь никого не разбудим.'];
  if (tongueAt() > 1) return ['Иди. Как начнёт драться — позвоню. Он со сна колокола не любит.', 'Слушай, как он храпит. На выдохе медведь бьёт.', 'Спящего не жалей. Пока спит, медведь не кончится.', G.taken.goat ? 'Козла я тебе не забыла.' : 'Козла не трогай. Он тринадцатый.', 'Рукавицы на ушах, чтобы не оглохнуть. Что? Говорю, чтобы не оглохнуть!'];
  if (tongueAt() > 0) return ['Это же язык! Давай сюда, пока не звякнул.'];
  return [...(G.taken.bjarkiMet ? ['Живой? Тогда слушай, как он храпит. На выдохе медведь бьёт.'] : ['Тише. Он спит.']), 'Кто — он? Бьярки. Хозяин. Пока спит, по деревне ходит его медведь.', 'Медведь прогнал мертвецов. Потом тех, с факелами. Потом вошёл во вкус.', 'Язык у колокола сняли, чтобы хозяина не будить. Умные были люди. Были.', 'Язык в погребе, под колодцем. Принесёшь — позвоню. Он проснётся, медведь пропадёт. Наверное.', G.taken.goat ? 'И кто спалил козла? Просто спрашиваю.' : 'Козла видел? Соломенный, у гумна. Огнём рядом не маши.'];
}
class Ringer extends Folk {
  constructor() { super({ who: 'nsolv', x: SOLVX, on: BELLH, name: 'Сольвейг', side: -1, tall: 56, up: 12, say: ['Тише. Он спит.'], win: null }); this.do = null; this.doT = 0; }
  play(a, d) { this.do = a; this.doT = d; this.clock = 0; }
  line() { return this.talk > 0 ? this.bark || this.say[Math.max(0, this.idx) % this.say.length] : ''; }
  draw() {
    const T = G.ft, dt = clamp(T - (this.dT ?? T), 0, .05); this.dT = T; const d = P.x - this.x, near = G.mode === 'play' && Math.abs(d) < 96 && level(this.y, 60), ring = this.do === 'nRing'; if (ring || !near) this.lk = -1; else if (Math.abs(d) > 7) this.lk = Math.sign(d); if (this.face !== this.lk && T - (this.turnT ?? -9) > .4) this.face = this.lk;
    const act = this.do || (G.bossDead && !this.line() ? 'nCheer' : this.line() ? 'nTalk' : 'nIdle'); if (this.act !== act) { this.act = act; this.clock = 0; } this.clock += dt;
    const t = this.t + this.x, p = sample(act, this.clock, !['nHush', 'nWhat', 'nEars'].includes(act)), b = Math.sin(t * 1.9), j = speaks(this); p.sy += b * .5; p.hdy += Math.sin(t * 1.9 - .5) * .25; p.sway = Math.sin(t * .8) * .8 + b * .3; if (act !== 'nEars') p.lid = (t + 3) % 4.1 < .14 ? 0 : 1; if (j) { p.jaw = j; p.nod += Math.sin(t * 5.1) * 2; }
    if (ring) { p.ax += 0; } this.paint(p, act); this.eyes = [];
  }
}
const SOLV = new Ringer();
/* крикнуть сверху: реплика видна и с земли, даже если сама она за краем экрана */
function solvSay(s, T = 5, act = null, d = 0) { SOLV.bark = s; SOLV.talk = T; SOLV.cd = 7; if (act) SOLV.play(act, d); }
function updSolv(dt) {
  const n = SOLV, was = n.say; n.say = solvLines(); if (was.length !== n.say.length || was[0] !== n.say[0]) n.idx = -1; if (n.do && (n.doT -= dt) <= 0) n.do = null;
  { const y = V.gy + (V.eh || 0) + n.y - n.tall - 34; n.barkY = n.talk > 0 && y < 26 ? 26 - y : 0; n.barkX = 0; }
  if (G.inBoss) return; const near = Math.abs(P.x - BELL.x) < 150 && P.x > CEL.x1;
  if (!G.taken.solv0 && P.x > 1600 && P.x < 1900 && near && P.y > -60) { G.taken.solv0 = 1; solvSay('Эй, внизу! Не топай. Он спит.', 5.4, 'nHush', 2.2); }
  /* под звонницей дерутся — она морщится */ if (!n.do && near && G.shake > 3 && n.talk <= 0 && Math.random() < dt * 2) solvSay(pick(['Потише там!', 'Да что ж вы так орёте!', 'Разбудите — сами укладывать будете.']), 2.8, 'nHush', 1.8);
}
const givePrompt = () => tongueAt() === 1 && !P.air && Math.abs(P.x - SOLVX) < 52 && Math.abs(P.y + BELLH) < 10 ? { s: 'Отдать язык колокола', x: SOLVX - 8, up: 74, run: () => strollTo(SOLVX - 27, () => {
  P.face = 1; pSet('cast'); P.act = 'heroOffer'; P.inv = 2; solvSay('Тяжёлый! Ну, держись за уши.', 3.4); later(.9, () => { G.taken.tongue = 2; snd('clang', BELL.x, .7); HB.fit = .8; if (P.state === 'cast') pSet('move'); saveGame(); }); later(2.6, () => { SOLV.talk = 0; tollBell(2, 1.6); }); later(5.6, () => { snd('bearFar', 3700, 1); shake(1.4); }); later(6.8, () => { if (!G.inBoss) solvSay('Слышал? Кажется, мы ему приснились.', 4.6, 'nHush', 2.2); });
}) } : null;

/* ---------- колокол ---------- */
/* качается сам, язык внутри отстаёт и бьёт, когда догоняет */
const HB = { a: 0, v: 0, b: 0, w: 0, t: 0, fit: 0, left: 0, q: 0, side: 0 };
SFX.toll = (v, p, a) => { const f = 174; for (const [m, d, k] of [[.5, 4.2, .34], [1, 3.4, .5], [1.19, 2.6, .3], [1.5, 2, .18], [2, 1.7, .24], [2.74, 1.1, .16], [3.76, .7, .1], [5.4, .4, .07]]) a.o({ f: f * m, f2: f * m * .997, d, v: k * v, pan: p }); a.n({ type: 'bandpass', f: 2600, d: .06, v: .3 * v, q: 1.2, pan: p }); }; LOUD.toll = 1.7; VARY.toll = .01;
SFX.bearFar = (v, p, a) => { a.o({ w: 'sawtooth', f: 74, f2: 46, d: 1.9, a: .3, v: .5 * v, lp: 320, pan: p }); a.o({ w: 'sawtooth', f: 79, f2: 51, d: 1.7, a: .4, v: .36 * v, lp: 260, pan: p }); a.n({ type: 'lowpass', f: 380, f2: 160, d: 1.8, a: .3, v: .4 * v, pan: p }); }; LOUD.bearFar = 2; VARY.bearFar = .05;
function tollBell(n = 2, gap = 1.6) { HB.left = n; HB.gap = gap; HB.q = .3; SOLV.play('nRing', n * 1.2 + .3); }
function strikeToll(k) { snd('toll', BELL.x, k); if (Math.abs(P.x - BELL.x) < 260) { FX.ring(BELL.x, -BELLH - 40, 60 + 60 * k, '#ffe6a8', .5, .8); shake(1.6 * k); lamp(BELL.x, -BELLH - 40, 90, '#ffd68a', .3); } for (const r of RAVENS) if (r.s === 'sit' && Math.abs(r.x0 - BELL.x) < 340) r.near = 1; HB.on?.(k); }
function updBell(dt) {
  const q = HB; q.t += dt; q.fit = Math.max(0, q.fit - dt); if (q.left > 0 && (q.q -= dt) <= 0) { q.left--; q.q = q.gap; q.v -= 3.6; q.peal = 1; snd('creak', BELL.x, .7); }
  q.v += (-19 * Math.sin(q.a) - .42 * q.v) * dt; q.a = clamp(q.a + q.v * dt, -1.1, 1.1); q.w += (-34 * Math.sin(q.b - q.a * .35) - 1.6 * q.w) * dt; q.b += q.w * dt; const rel = q.b - q.a; if (Math.abs(rel) > .46) { if (tongueAt() > 1 && Math.sign(rel) !== q.side && Math.abs(q.w - q.v) > .8) { q.side = Math.sign(rel); strikeToll(clamp(Math.abs(q.w - q.v) / 4.4, .16, 1)); } q.b = q.a + Math.sign(rel) * .46; q.w = q.v * .4; } else if (Math.abs(rel) < .2) q.side = 0;
}
let _bellB = null, _bellW = null, _bellC = null;
function drawBell(X, Y, w) {
  const x = X(BELL.x), y0 = Y(-BELLH) - 66; if (x < -70 || x > w + 70) return; g.drawImage(belfryTop(), x - 47, Y(-BELLH) - 126); const q = HB, still = Math.abs(q.a) < .012 && Math.abs(q.v) < .03;
  /* верёвка: от рычага к руке Сольвейг */ { const pull = SOLV.do === 'nRing' ? 1 : 0, rx = x + 16, top = y0 + 6 - q.a * 9, end = Y(-BELLH) - 16; for (let y = Math.round(top); y < end; y++) { const u = (y - top) / (end - top), dx = Math.round(Math.sin(u * 3 + G.t * 2) * (1 - pull) * u * 1.2); g.fillStyle = y & 1 ? '#8a7046' : '#c2a566'; g.fillRect(rx + dx, y, 1, 1); } g.fillStyle = '#b89a5c'; g.fillRect(rx - 1, end, 3, 3); g.fillStyle = '#5a4a34'; g.fillRect(x - 3, y0 + 3, 20, 2); }
  if (tongueAt() > 1) { const t = tongueArt(true), a = q.b; g.save(); g.translate(x, y0 + 5); g.rotate(-a); g.drawImage(t, 0, 24, 26, 30, -13, 13, 26, 30); g.restore(); }
  if (still) { g.drawImage(bellArt(), x - 17, y0); return; } if (!_bellB) { const c = bellArt(), t = document.createElement('canvas'); t.width = t.height = 34; const k = t.getContext('2d'); k.drawImage(c, 0, 0); _bellB = new Buf(34, 34); _bellB.d.set(new Uint32Array(k.getImageData(0, 0, 34, 34).data.buffer)); _bellW = new Buf(64, 64); _bellC = document.createElement('canvas'); }
  _bellW.clear(); _bellW.blitRot(_bellB, 32, 16, 17, 2, -q.a); _bellW.canvas(_bellC); g.drawImage(_bellC, x - 32, y0 - 14);
}

/* ---------- колодец, погреб, люк ---------- */
/* четыре лестницы в один ярус: спустился по одной — вылез из другой */
const WELLUP = { id: 'wu', x: WELL.x, h0: -160, h1: 28, k: 'chain' }, WELLOW = { id: 'wl', x: 98, h0: 0, h1: 230, k: 'chain' }, HATLOW = { id: 'hl', x: CEL.lad, h0: 0, h1: 230, k: 'wood' }, HATUP = { id: 'hu', x: FORG.hatch, h0: -160, h1: HBASE_FORG(), k: 'wood' };
function HBASE_FORG() { return 5; }
const DOWNLINK = new Map([[WELLUP, WELLOW], [HATUP, HATLOW]]), UPLINK = new Map([[WELLOW, WELLUP], [HATLOW, HATUP]]), HATCH = { k: 0 };
function updHoles(dt) {
  const near = P.state === 'ladder' && (P.lad.l === HATUP || P.lad.l === HATLOW && P.lad.d > 0); HATCH.k = clamp(HATCH.k + (near ? 5 : -2.4) * dt, 0, 1); if (P.state !== 'ladder' || G.trans) return; const q = P.lad, l = q.l, H = l.h1 - l.h0, dn = DOWNLINK.get(l), up = UPLINK.get(l), to = q.d < 0 && dn && q.c < H - 46 ? dn : q.d > 0 && up && q.c > 78 ? up : null; if (!to) return; const d = q.d;
  travel('holm', () => { P.x = to.x; P.face = to === WELLUP ? 1 : -1; climbOn(to, d); P.lad.c = d < 0 ? 104 : to.h1 - to.h0 - 52; P.lad.x = to.x; P.y = -to.h0 - P.lad.c; P.t = .3; if (to === HATUP && !G.taken.hatch) later(.5, () => { G.taken.hatch = 1; snd('clang', to.x, .8); shake(1.4); FX.dust(to.x, 12, 14, 60); FX.text(to.x, -64, 'Крышка поддалась', C.gold[2]); saveGame(); }); if (d < 0 && to === WELLOW) later(.4, () => snd('drip', to.x, .8)); });
}
/* крышка люка в кузне: лежит, а когда лезут — откинута */
const hatchArt = up => made('hatch' + (up ? 1 : 0), () => { const b = new Buf(44, 40), r = HOLM.char, m = HUE.iron; if (up) { b.poly([6, 36, 10, 6, 14, 6, 11, 36], (x, y) => r[clamp((x < 9 ? 2 : 4) + ((y >> 3) & 1), 0, 7)]); b.path([6, 36, 10, 6], r[6]); b.rect(9, 12, 4, 2, m[4]); b.rect(8, 26, 4, 2, m[4]); b.rect(12, 36, 26, 3, hex('#080605')); } else { b.rect(9, 35, 30, 4, (x, y) => r[clamp((y < 36 ? 6 : 4) - ((x - 9) % 8 === 0 ? 2 : 0), 0, 7)]); for (const x of [13, 33]) b.rect(x, 35, 2, 4, m[4]); b.path([22, 35, 23, 33, 26, 33, 27, 35], m[5]); } b.outline(rgb(12, 8, 7, 170)); return b.canvas(); });
function wellPrompt() {
  if (P.air || G.trans) return null;
  if (P.x < CEL.x1) {
    if (Math.abs(P.y) > 6) return null; if (Math.abs(P.x - WELLOW.x) < 17) return { s: 'Подняться по скобам', x: WELLOW.x, up: true, run: () => climbOn(WELLOW, 1) }; if (Math.abs(P.x - CEL.lad) < 15) return { s: 'Подняться к люку', x: CEL.lad, up: true, run: () => climbOn(HATLOW, 1) };
    if (!tongueAt() && Math.abs(P.x - CEL.tongue) < 20) return { s: 'Снять язык колокола', x: CEL.tongue, up: 96, run: takeTongue }; return null;
  }
  if (Math.abs(P.x - WELL.x) < 26) { if (Math.abs(P.y + WELLUP.h1) < 6) return { s: 'Спуститься в колодец', x: WELL.x, down: true, run: () => climbOn(WELLUP, -1) }; if (altOf() < 6 && !(P.soak > 6)) return { s: 'Окатиться водой', x: WELL.x, up: 66, run: () => douse() }; }
  if (Math.abs(P.x - FORG.hatch) < 15 && altOf() < 6) return { s: G.taken.hatch ? 'Спуститься в погреб' : 'Поднять крышку люка', x: FORG.hatch, down: true, run: () => { if (G.taken.hatch) { climbOn(HATUP, -1); return; } snd('no'); snd('thunk', FORG.hatch, .6); FX.text(P.x, P.y - 62, 'Заперто снизу', C.ember[3]); } };
  return null;
}
function takeTongue() { P.face = CEL.tongue < P.x ? -1 : 1; pSet('cast'); P.act = 'heroReach'; P.inv = 1.4; later(.5, () => { G.taken.tongue = 1; snd('clang', CEL.tongue, .35); lamp(CEL.tongue, -70, 70, '#ffd89a', .4); FX.text(CEL.tongue, -104, 'Язык колокола', C.gold[2]); hint('Язык колокола у тебя', 'Звонница посреди деревни. Сольвейг ждёт наверху.', 5); saveGame(); }); later(1, () => { if (P.state === 'cast') pSet('move'); }); }
ANIM.heroReach = [[0, P_IDLE], K(.34, { ln: -5, hx: 0, hy: -1, hdx: 0, hdy: 0, nod: -20, ax: -3, ay: 11, ab: 4, wa: -150, bx: 8, by: -17, bb: 2, op2: 1, f1x: 5, f2x: -5, f1p: -.4, f2p: -.4 }, easeOut), K(.56, { ln: -5, hx: 0, hy: -1.4, hdx: 0, hdy: 0, nod: -22, ax: -3, ay: 11, ab: 4, wa: -150, bx: 8, by: -18, bb: 2, op2: 0, f1x: 5, f2x: -5, f1p: -.5, f2p: -.5 }), K(.86, { ln: 6, hx: 0, hy: 2, hdx: 1, hdy: 0, nod: 10, ax: -4, ay: 11, ab: 4, wa: -150, bx: 8, by: 6, bb: 4, op2: 0, f1x: 5, f2x: -5 }), [1.1, P_IDLE]]; ANIM.heroReach.free = true;
/* ведро на голову. Мокрого огонь не берёт */
{ const b = new Buf(18, 18), w = HOLM.char, m = HUE.iron; b.poly([2, 4, 15, 4, 13, 16, 4, 16], (x, y) => w[clamp((x < 5 ? 3 : x > 11 ? 6 : 5) - ((x + 1) % 4 === 0 ? 1 : 0), 0, 7)]); for (const y of [6, 13]) b.rect(3, y, 12, 1, m[4]); b.rect(2, 3, 14, 2, w[6]); b.rect(4, 4, 10, 1, hex('#9cc4c8')); b.path([2, 4, 4, 1, 13, 1, 15, 4], m[3]); WEAPON.pail = { b: b.outline(EDGE), px: 9, py: 9 }; }
ANIM.heroPour = [[0, P_IDLE], K(.3, { ln: 24, hx: 1, hy: 6, hdx: 3, hdy: 0, nod: 12, ax: 6, ay: 13, ab: 4, wa: -150, bx: 14, by: 12, bb: 3, op2: 0, f1x: 7, f2x: -6 }, easeOut), K(.52, { ln: 22, hx: 1, hy: 6, hdx: 3, hdy: 0, nod: 10, ax: 8, ay: 12, ab: 4, wa: -150, bx: 13, by: 11, bb: 3, op2: 0, f1x: 7, f2x: -6 }), K(.86, { ln: -4, hx: 0, hy: 0, hdx: 0, hdy: 0, nod: 12, ax: 3, ay: -15, ab: 3, wa: -150, bx: 7, by: -18, bb: 3, op2: 0, f1x: 5, f2x: -5 }, easeOut), K(1.5, { ln: -2, hx: 0, hy: 1.4, hdx: 0, hdy: 0, nod: 18, ax: 3, ay: -14, ab: 3, wa: -150, bx: 6, by: -17, bb: 3, op2: 0, f1x: 5, f2x: -5, lid: 0 }), K(1.74, { ln: 8, hx: 0, hy: 4, hdx: 1, hdy: 0, nod: 16, ax: 2, ay: 7, ab: 5, wa: -150, bx: 6, by: 7, bb: 5, op2: 0, f1x: 5, f2x: -5, lid: 0 }), K(1.84, { ln: 8, hx: -1.4, hy: 4, hdx: -2, hdy: 0, nod: 10, ax: 2, ay: 7, ab: 5, wa: -150, bx: 6, by: 7, bb: 5, f1x: 5, f2x: -5, lid: 0 }), K(1.94, { ln: 8, hx: 1.4, hy: 4, hdx: 2.4, hdy: 0, nod: 18, ax: 2, ay: 7, ab: 5, wa: -150, bx: 6, by: 7, bb: 5, f1x: 5, f2x: -5, lid: 0 }), K(2.04, { ln: 7, hx: -1, hy: 3, hdx: -1.6, hdy: 0, nod: 8, ax: 2, ay: 8, ab: 5, wa: -150, bx: 6, by: 8, bb: 5, f1x: 5, f2x: -5, lid: 0 }), [2.3, P_IDLE]]; ANIM.heroPour.free = true;
ANIM.heroPour.live = (p, t) => { if (t > .4 && t < 1.66) { p.item = 'pail'; p.ia = t < .9 ? 0 : lerp(0, -152, smooth((t - .9) / .24)); } };
const SOAKT = 20;
function douse(at = WELL.x) { strollTo(at + (P.x < at ? -22 : 22), () => { P.face = Math.sign(at - P.x) || 1; pSet('cast'); P.act = 'heroPour'; snd('creak', at, .6); later(.4, () => snd('plash', at, .6)); later(1.02, () => { snd('splash', P.x, .9); P.soak = SOAKT; P.singe = 0; if (P.burn > 0) { P.burn = 0; } FX.text(P.x, P.y - 66, 'Мокрый: огонь не страшен', C.water[4] || C.gold[2]); for (let i = 0; i < 34; i++) part(P.x + rnd(-9, 9), P.y - rnd(34, 58), rnd(-50, 50), rnd(-30, 60), rnd(.4, .9), pick(C.water), { g: 520, wet: true, s: Math.random() < .4 ? 2 : 1 }); }); later(1.26, () => snd('plash', P.x, .5)); later(1.7, () => { snd('snort' in SFX ? 'snort' : 'puff', P.x, .5); for (let i = 0; i < 16; i++) part(P.x + rnd(-6, 6), P.y - rnd(20, 48), rnd(-120, 120), rnd(-90, 10), rnd(.25, .5), pick(C.water), { g: 420, wet: true }); }); later(2.3, () => { if (P.state === 'cast') pSet('move'); }); }); }
function updSoak(dt) { if (!(P.soak > 0)) return; P.soak -= dt; if (Math.random() < dt * (P.soak > 8 ? 16 : 7)) part(P.x + rnd(-8, 8), P.y - rnd(2, 40), rnd(-6, 6) - P.vx * .05, rnd(0, 20), rnd(.3, .6), pick(C.water), { g: 380, wet: true }); if (P.soak <= 0) { P.soak = 0; FX.text(P.x, P.y - 62, 'Высох', C.dust[C.dust.length - 1]); } }
/* мокрого огонь только шипит */
function steam(x, y) { snd('sizzle', x, .5); for (let i = 0; i < 10; i++) part(x + rnd(-9, 9), y - rnd(4, 40), rnd(-14, 14), rnd(-60, -20), rnd(.4, .9), pick(C.dust), { g: -30, drag: 1.4, floor: false }); }

/* ---------- кот ---------- */
/* был белым. Три раза погладишь — снова станет */
const CATX = 1311, CATS = ramp('#08070a #131015 #1f1a21 #342d35 #4e454e'), CATW = ramp('#6c6560 #958c82 #b9b0a3 #d5cdbd #ece6d8'), CAT = { t: 0, look: 1, lk: 1, purr: 0, buf: new Buf(44, 36), cv: document.createElement('canvas'), wash: 0 };
/* k — сколько уже отмыто: белое расходится от макушки к хвосту. pet — под ладонью: жмурится и тянется вверх */
function catArt(b, X, Y, o) {
  const T = o.t, br = Math.sin(T * 2.1), F = o.look, pet = o.pet, up = pet ? 1.2 + Math.sin(T * 6) * .5 : 0, dip = o.dip || 0, hx = X + 4.4 + F + dip * 3, hy = Y - 16 - up + dip * 2.6, reach = o.k * 36 - 1; const C2 = (i, x, y) => (Math.hypot(x - hx, (y - hy) * 1.1) + (vnoise((x - X) / 2.2 + 20, (y - Y) / 1.8 + 20, 71) - .5) * 7 < reach ? CATW : CATS)[clamp(i, 0, 4)], fill = i => (x, y) => C2(i, x, y);
  /* хвост: дуга вокруг лап, кончик живёт своей жизнью */ { const P0 = []; for (let i = 0; i <= 8; i++) { const u = i / 8, v = Math.sin(T * 1.5 - u * 3) * u * (pet ? 2.8 : 1.6); P0.push(o.hang ? [X - 6.6 - Math.sin(u * 2.2) * 2.6 + v * 1.5 + (u > .72 ? -(u - .72) * 9 : 0), Y - 3.4 + u * 12 - (u > .72 ? (u - .72) * 16 : 0)] : [X - 7.4 - Math.sin(u * 2.6) * 5.4 + u * u * 4, Y - 2.4 - u * u * (pet ? 14 : 7) - v * .8]); } for (let i = 0; i < 8; i++) b.capsule(P0[i][0], P0[i][1], 1.7, P0[i + 1][0], P0[i + 1][1], i > 6 ? 1.2 : 1.6, (x, y) => C2(y < P0[i][1] - .4 ? 3 : 1, x, y)); }
  b.ellipse(X - 3.4, Y - 5, 6.4, 5.2 + br * .2, (x, y) => C2(y < Y - 7 ? 3 : y > Y - 2 ? 1 : 2, x, y)); b.capsule(X - .8, Y - 7, 4.7, X + 3.4, Y - 12 - up * .5, 3.6, (x, y) => C2(x > X + 3.4 ? 3 : x < X - 2.4 ? 1 : 2, x, y)); b.ellipse(X - 4, Y - 3.4, 4.4, 3.4, (x, y) => C2(y < Y - 5 ? 3 : 2, x, y));
  for (const [dx, i] of [[2.4, 1], [5.2, 3]]) { const l = i > 1 ? o.paw || 0 : 0, fx = X + dx + .3 + l * 6.6, fy = Y - 1.6 - l * 5.4; if (l > .02) { const ex = X + dx + 1.4 + l * 2.4, ey = Y - 6.4 + l * .6; b.capsule(X + dx, Y - 9, 1.9, ex, ey, 1.6, fill(i)); b.capsule(ex, ey, 1.6, fx, fy, 1.4, fill(i)); } else b.capsule(X + dx, Y - 9, 1.8, fx, fy, 1.4, fill(i)); b.ellipse(fx + .6, fy + .6, 2.1, 1.3, fill(i + 1)); } b.ellipse(X - 1, Y - 1, 3.2, 1.3, fill(2));
  /* голова: круглая, уши торчком; глаза такие же квадратные, как у всех */ for (const s of [-1, 1]) { const ex = hx + s * 3.4 + F * .5, tw = Math.sin(T * (s > 0 ? .9 : 1.3)) > .985 ? 1 : 0; b.poly([ex - 2.2, hy - 2, ex + s * 1.2 - tw, hy - 7.6 + tw, ex + 2.2, hy - 2], fill(s * F > 0 ? 3 : 2)); b.poly([ex - .8, hy - 2.6, ex + s * .7, hy - 5.4, ex + 1.1, hy - 2.6], (x, y) => C2(0, x, y) === CATW[0] ? hex('#d99a8c') : hex('#5a3e44')); }
  b.ellipse(hx, hy, 5.3, 4.6, (x, y) => C2(y < hy - 1.6 ? 3 : y > hy + 2.4 ? 1 : 2, x, y)); b.ellipse(hx + F * 1.6, hy + 2, 2.6, 1.8, fill(3)); const e = pet || o.blink; for (const s of [-1, 1]) { const x = Math.round(hx + F * 1.4 + s * 2.4) - (s < 0 ? 1 : 0), y = Math.round(hy - 1.2); if (e) b.rect(x, y + 1, 2, 1, C2(0, x, y)); else if (C2(0, x, y) === CATW[0]) { const i = F > 0 ? 1 : 0; b.rect(x, y - 1, 2, 1, CATW[0]); b.rect(x, y, 2, 2, hex('#c79a24')); b.set(x + 1 - i, y, hex('#f3d860')); b.rect(x + i, y, 1, 2, INK); } else { b.rect(x, y, 2, 2, hex('#e8e25a')); b.set(x + (F > 0 ? 1 : 0), y, hex('#fffbd0')); b.set(x + (F > 0 ? 1 : 0), y + 1, INK); } } b.rect(Math.round(hx + F * 2), Math.round(hy + 1.2), 2, 1, hex('#d98a80'));
}
const washed = () => (G.taken.cat | 0) / 3;
function drawCat(X, Y, w, x0, h, o = {}) { const x = X(x0), q = CAT; if (x < -40 || x > w + 40) return; const T = G.t, pet = q.purr > 0, d = P.x - x0; if (Math.abs(d) > 12 && Math.abs(d) < 150) q.lk = Math.sign(d); q.look = lerp(q.look, q.lk, .12); q.wash = lerp(q.wash, washed(), .06); const b = q.buf.clear(); catArt(b, 22, 33, { t: T, k: q.wash, look: q.look, pet, blink: T % 3.9 < .16 || !pet && T % 17 > 12 }); b.outline(q.wash > .5 ? rgb(40, 28, 24, 220) : EDGE); b.canvas(q.cv); g.drawImage(q.cv, x - 22, Y(-h) - 33); }
function updCat(dt) { const q = CAT; if (q.purr > 0) { const was = q.purr; q.purr -= dt; if (Math.floor(was * 1.6) !== Math.floor(q.purr * 1.6)) snd('purr', CATX, .7); } }
const catPrompt = () => { if (!P.air && G.taken.cat !== 3 && CAT.purr <= 0 && Math.abs(P.x - CATX - 12) < 30 && altOf() < 6) return { s: 'Погладить кота', x: CATX, up: 38, run: petCat }; return null; };
function petCat() { strollTo(CATX + 25, () => { P.face = -1; pSet('pet'); CAT.purr = 2.2; later(.5, () => { const n = G.taken.cat = Math.min(3, (G.taken.cat | 0) + 1); for (let i = 0; i < 26; i++) part(CATX + rnd(-7, 9), -HBASE.loom - rnd(4, 20), rnd(-50, 50), rnd(-46, -6), rnd(.6, 1.5), pick([hex('#2a2427'), hex('#40383b'), hex('#5e5355')]), { g: 30, drag: 2.4, floor: false, s: Math.random() < .4 ? 2 : 1 }); snd('puff', CATX, .7); later(.35, () => FX.text(CATX + 4, -HBASE.loom - 44, ['', 'Сажа!', 'Наполовину белый', 'Да ты белый!'][n], C.gold[2])); if (n > 2) { later(.7, () => { snd('win', undefined, .5); G.floats.push({ x: CATX, y: -HBASE.loom - 30, s: '♥', c: hex('#e0604a'), t: 0 }); }); later(2.6, () => hint('Кот тебя запомнил', 'Говорят, коты сами находят дорогу к тёплому костру.', 4.6)); } saveGame(); }); }); }

/* ---------- йольский козёл ---------- */
/* стоит тринадцатый год. Просили не жечь. Прошлые двенадцать тоже просили */
const GOATF = { on: false, t: 0, D: 5.4 }, GOATH = 14; GIFTS.goathorn = { x: GOAT.x + 50, h: GOATH, loot: 'head:horn', when: () => LAND.id === 'holm' && G.taken.goat }; LOOTIDS.push('goathorn');
const goatBare = () => made('goatbare', () => {
  const b = new Buf(176, 168), F = 160, r = HOLM.burnt, E = HOLM.ember, rod = (p, w, s) => { for (let i = 0; i + 3 < p.length; i += 2) brace(b, p[i], p[i + 1], p[i + 2], p[i + 3], w, 2701 + s * 7 + i, { r: [...r, r[r.length - 1], r[r.length - 1], r[r.length - 1]] }); }; rod([44, F - 78, 38, F], 4, 1); rod([108, F - 78, 112, F], 4, 2); rod([34, F - 78, 30, F], 5, 3); rod([100, F - 78, 104, F], 5, 4); rod([16, F - 84, 118, F - 84], 5, 5); rod([112, F - 84, 128, F - 126, 150, F - 116], 5, 6); rod([18, F - 84, 13, F - 112], 3, 7); /* прут, на котором держался рог */ { const p = [124, F - 126, 114, F - 140, 102, F - 151, 90, F - 153, 78, F - 148, 71, F - 137, 71, F - 122]; b.path(p, r[1], 3); b.path(p, r[4], 1); }
  for (let i = 0; i < 6; i++) { const x = 26 + i * 17, gone = i === 2 || i === 4; for (let a = 0; a < 40; a++) { const q = a / 40 * TAU; if (gone && q > 3.4 && q < 5.4) continue; const X = x + Math.cos(q) * 5, Y = F - 82 + Math.sin(q) * 19; b.rect(X, Y, 2, 2, r[clamp(1 + (Math.cos(q) > 0 ? 2 : 0), 0, r.length - 1)]); if (hash2(a, i, 2702) > .84) b.set(X, Y, E[3]); } } for (let i = 0; i < 26; i++) b.set(18 + hash2(i, 1, 2703) * 130, F - 60 - hash2(i, 2, 2703) * 60, 0);
  drift(b, 70, F + 2, 112, 12, 2704, { hot: 1 }); b.outline(rgb(10, 6, 5, 170)); return b.canvas();
});
function lightGoat() { if (G.taken.goat || GOATF.on) return; GOATF.on = true; GOATF.t = 0; snd('flame', GOAT.x, 1.5); shake(1); later(1.5, () => { if (LAND.id === 'holm') solvSay('Кто спалил козла?!', 4.4, 'nEars', 2.4); }); }
function goatSmite(x0, x1, y1, w, o) { if (G.taken.goat || GOATF.on || x1 < GOAT.x - 62 || x0 > GOAT.x + 62 || P.y < -GOATH - 150) return 0; if (P.burn > 0 || arm().hot) { lightGoat(); return 1; } if (G.t - (GOATF.hit || -9) > .25) { GOATF.hit = G.t; GOATF.jig = .4; snd('straw', GOAT.x, .7); for (let i = 0; i < 8; i++) part((x0 + x1) / 2 + rnd(-14, 14), P.y - rnd(8, 40), rnd(-60, 60), rnd(-90, -10), rnd(.5, 1.1), pick(HAYC.slice(2)), { g: 180, drag: 1, leaf: true }); if (!G.seen.goat) { G.seen.goat = 1; later(.3, () => FX.text(GOAT.x, -GOATH - 150, 'Солома. Сухая', C.gold[2])); } } return 1; }
function updGoat(dt) {
  const q = GOATF; q.jig = Math.max(0, (q.jig || 0) - dt); if (G.taken.goat) { q.on = false; return; } if (!q.on) { if (Math.abs(P.x - GOAT.x) < 500 && (G.patches.some(p => Math.abs(p.x - GOAT.x) < 58) || G.flames.some(f => Math.abs(f.x - GOAT.x) < 60) || G.bombs.some(f => Math.abs(f.x - GOAT.x) < 50 && f.y > -GOATH - 120) || G.hurls.some(h => HURL[h.kind].light && Math.abs(h.x - GOAT.x) < 54 && h.y > -GOATH - 120))) lightGoat(); return; }
  q.t += dt; const k = q.t / q.D; if (Math.random() < dt * 50) part(GOAT.x + rnd(-60, 60), -GOATH - lerp(10, 130, k) - rnd(0, 20), rnd(-16, 40), rnd(-110, -40), rnd(.8, 2.4), pick(C.ember), { g: -18, glow: true, floor: false, s: Math.random() < .3 ? 2 : 1 }); if (Math.floor(q.t * 2) !== Math.floor((q.t - dt) * 2)) snd('flame', GOAT.x, .5);
  if (k >= 1) { q.on = false; G.taken.goat = 1; snd('thump', GOAT.x, 1.2); shake(3); FX.dust(GOAT.x, 20, 30, 80); FX.embers(GOAT.x, -GOATH - 60, 40, 130); G.banner = { s: 'КОЗЁЛ СГОРЕЛ', short: ['КОЗЁЛ', 'СГОРЕЛ'], c: 'area', t: 0, dur: 3 }; later(.7, () => giftDrop('goathorn')); later(3.2, () => solvSay('Тринадцатый год подряд. Тринадцатый!', 4.4)); saveGame(); }
}
function drawGoat(X, Y, w, dt) {
  const x = X(GOAT.x) - 88, y = Y(-GOATH) - 160, q = GOATF; if (x > w || x < -176) return; if (G.taken.goat) { g.drawImage(goatBare(), x, y); addLight(GOAT.x - 10, -GOATH - 6, 60, '#ff7a30', .5 + .08 * Math.sin(G.t * 5), .14); return; } const S = goatArt().cv, jig = q.jig > 0 ? Math.round(Math.sin(q.jig * 60) * 1.4) : 0; if (!q.on) { swaying(S, x + jig, y, 176, 168, wind(GOAT.x, G.t) * .8, 9, G.t, 3, 0); return; }
  /* огонь ползёт снизу вверх: ниже черты уже одни жерди */ const B0 = goatBare(), k = q.t / q.D, line = i => clamp(166 - (k * 1.22 - .04) * 160 + (vnoise(i / 26, 2, 2705) - .5) * 46 + Math.sin(G.t * 5 + i * .2) * 2, 0, 168) | 0; for (let i = 0; i < 176; i += 4) { const c = line(i); if (c > 0) g.drawImage(S, i, 0, 4, c, x + i, y, 4, c); if (c < 168) g.drawImage(B0, i, c, 4, 168 - c, x + i, y + c, 4, 168 - c); }
  /* языки сидят на нижней кромке ещё целой соломы, а не в воздухе */ const D = goatArt().b, low = i => { for (let q = Math.min(163, line(i)); q > 4; q--) if (D.d[q * 176 + i] >>> 24 > 200) return q; return -1; };
  for (const [i, s] of [[14, 0], [24, 1], [36, 2], [50, 1], [62, 1], [78, 2], [92, 1], [104, 1], [116, 2], [128, 1], [140, 1], [152, 0]]) { const c = low(i); if (c > 6 && line(i) - c < 60) [fireSm, fireMid, fireBig][s].put(x + i, y + c + 7, i, .78 + .22 * Math.sin(G.t * 7 + i)); } addLight(GOAT.x, -GOATH - lerp(20, 110, k), 190, '#ff8a34', 1, .3);
}

/* ---------- таблички, полотно и рисунки ---------- */
const tapeLine = () => { const n = ['road', 'forest', 'tomb', 'mine', 'bog'].filter(id => G.won[id] || id === 'road' && G.won.road).length; return G.won.holm ? 'Тебя выткали у дверей длинного дома. Рядом медведь. Он сидит.' : n < 1 ? 'Полотно почти пустое. Нити шевелятся: ждут, кого выткать.' : n < 4 ? 'На полотне те, кого ты одолел. Рядом осталось место. Нити шевелятся.' : 'Полотно показывает тебя. Последний кусок не соткан: нити тянутся к длинному дому.'; };
const HOLMSIGNS = [
  { x: 742, h: 40, s: 'Хольм. Гостям — мёд, ворам — медведь.' },
  { x: 1392, h: 74, get s() { return tapeLine(); } },
  { x: 1936, h: 50, s: 'Правила корчмы. Топоры — на входе. Драться — на улице. Гуннар. (Ниже, другой рукой: «Плевал я на правила. Гуннар».)' },
  { x: 2392, h: 58, s: 'Кузня Орма. Закрыто. Ушёл за железом. Вернусь.' },
  { x: 2872, h: 40, s: 'Козёл соломенный. Стоит с Йоля. НЕ ЖЕЧЬ. (В прошлый раз тоже просили.)' },
  { x: 3166, h: 64, cold: 1, s: 'Бьярки спит сидя. Пока он спит, ходит медведь. Разбудишь — встанет сам. Выбирай.' },
  { x: 352, h: 66, s: 'Мы здесь тринадцать дней. Наверху рычит. Мама говорит, это он нас сторожит.' },
];

/* ---------- живые вещи улицы ---------- */
const hangCv = (cv, x, y, f, st = 2) => { for (let j = 0; j < cv.height; j += st) { const n = Math.min(st, cv.height - j); g.drawImage(cv, 0, j, cv.width, n, x + Math.round(f(j)), y + j, cv.width, n); } };
/* в колодец лезут внутрь сруба, мимо идут перед ним */
const inWell = () => P.state === 'ladder' && P.lad.l === WELLUP || G.trans && P.x === WELL.x;
function holmThings(X, Y, w, dt) {
  const T = G.t, on = (x, r) => X(x) > -r && X(x) < w + r; if (on(BELL.x, 90)) drawBell(X, Y, w); if (on(GOAT.x, 110)) drawGoat(X, Y, w, dt); drawRicks(X, Y, w); drawButt(X, Y, w); if (on(WELL.x, 40) && !inWell()) g.drawImage(wellFront(), X(WELL.x) - 36, Y(ground(WELL.x)) - 31);
  if (on(1392, 70) && (houseOf('loom').k || 0) > .01) g.drawImage(loomArt(), X(1392) - 52, Y(-HBASE.loom) - 92); if (on(CATX, 40)) { if (!(G.taken.cat > 2 && G.taken.catgone)) drawCat(X, Y, w, CATX, HBASE.loom); else if ((houseOf('loom').k || 0) > .3) g.drawImage(catMark(), X(CATX) - 22, Y(-HBASE.loom) - 33); }
  for (const [x, k] of [[3306, 0], [3346, 1]]) if (on(x, 50)) { const v = wind(x, T); hangCv(holmFlag(k), X(x) - 2, Y(ground(x)) - 108, j => (Math.sin(j * .11 - T * 3.4 + k) * 1.7 + v * 5) * j / 66); }
  if (on(FORG.hatch, 40)) g.drawImage(hatchArt(HATCH.k > .4), X(FORG.hatch) - 24, Y(-HBASE.forg) - 38); if (on(CEL.tongue, 40) && !tongueAt()) hangCv(tongueArt(false), X(CEL.tongue) + 4 - 13, Y(-CEL.lid) + 28, j => Math.sin(T * 1.1) * j * .022);
}
function holmNearThings(X, Y, w) {
  const T = G.t, on = (x, r) => X(x) > -r && X(x) < w + r; if (on(1920, 60)) { const a = Math.sin(T * 1.2) * .05 + wind(1920, T) * .09, k = 1 - (houseOf('tav').k || 0); if (k > .02) { g.globalAlpha = k; hangCv(tavSign(), X(TAV.x0 - 70), Y(0) - TAVARM + 4, j => a * j); g.globalAlpha = 1; } } if (on(WELL.x, 40) && inWell()) g.drawImage(wellFront(), X(WELL.x) - 36, Y(ground(WELL.x)) - 31); if (on(1085, 90)) { const q = gateLeaf(); g.drawImage(q.cv, X(q.x), Y(q.y - 10)); }
}
function holmPrompt() { return givePrompt() || wellPrompt() || dicePrompt() || buttPrompt() || catPrompt(); }
function lifeOfHolm(dt) { updSolv(dt); updBell(dt); updHoles(dt); updSoak(dt); updCat(dt); updGoat(dt); updDice(dt); updHoth(dt); }
