'use strict';
/* Приманки Топи: рыболов без улова, три бога и мост из огней, кочка с глазами, пир, который никак не кончится,
   огонь, который молчит. Каждая — шутка с одним правдивым намёком: кто смотрит под ноги и в воду, тот не обманется. */

/* ---------- рыболов на обломанном краю гати ---------- */
const HATP = { p: hex('#6d5526'), P: hex('#a5853f'), O: hex('#d2b266'), R: hex('#6b1f16'), Q: hex('#98382a'), V: hex('#4f6a2a') };
headArt('angler', [
  '......pPPp.......',
  '.....pPOPPp......',
  '....pPOPPPPp.....',
  '....RQQQRRRRV....',
  '.pPPOOPOOPPOPPPp.',
  'pPPOPPPOPPPOPPPPp',
  '.ppA66777777888p.',
  '..aA6kkkk6kkkk7..',
  '..aA5kwwk6kwwk7..',
  '..aA6kwwk6kwwk7..',
  '..aAA667766k88...',
  '..aAA566777kk7...',
  '..aA5tttttttt....',
  '..aA5tktktktk....',
  '...a56tTtTtT6....',
  '.....667776......',
], { ...FLESH, ...PALE, ...HATP }, [14, 5, 12]);
{ const n = 'angler', s = headSprite(n), m = new Buf(s.w, s.h), M = MOUTH[n]; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) m.d[y * s.w + x] = s.d[y * s.w + s.w - 1 - x]; _heads[n + '<'] = m; MOUTH[n + '<'] = [M[0], s.w - 1 - M[2], s.w - 1 - M[1]]; }
/* удилище: ореховый прут, обмотка у рук, кончик в один пиксель */
{ const b = new Buf(62, 5), w = HUE.wood; b.rect(0, 1, 26, 2, w[4]); b.rect(0, 1, 26, 1, w[6]); b.rect(26, 1, 20, 1, w[5]); b.rect(26, 2, 10, 1, w[2]); b.rect(46, 1, 16, 1, w[6]); for (let i = 0; i < 3; i++) b.rect(5 + i * 3, 1, 2, 2, w[1]); b.rect(0, 1, 2, 2, w[1]); WEAPON.rod = { b, px: 9, py: 2, len: 53, hw: 1 }; GRIP.rod = [-6, 4, 2]; }
LOOK.angler = { ...LOOK.draugrOld, head: 'angler', headY: 4, headX: 0, torso: cloth(ramp('#262a1b #3f452a #5b6239'), 'rag'), legs: ramp('#1f1d1a #35302a #4d463c'), weapon: 'rod', cape: null, tails: null, seed: 83 };
const ANGX = 445, ANGY = -12, ANG_IDLE = pose({ ln: 7, hx: -2, hy: 10.6, hdx: 1.4, hdy: .4, nod: 6, ax: 11, ay: 7.4, ab: 5, wa: -22, two: 1, bx: 7, by: 9, bb: 5, f1x: 8.4, f1y: 8, f1p: .5, f2x: 5.4, f2y: 9, f2p: .7, kn: 5 });
{
  const A = o => ({ ...ANG_IDLE, ...o });
  Object.assign(ANIM, {
    /* сидит, болтает ногами, ведёт кончиком удилища за поплавком */
    fIdle: [[0, ANG_IDLE], [1.4, A({ wa: -20, f1x: 9.6, f2x: 4.2, nod: 8 })], [2.8, A({ ln: 8, wa: -24, f1x: 7.6, f2x: 6.6, nod: 5 })], [4.2, A({ ln: 6, wa: -21, f1x: 9.4, f2x: 4.4, nod: 9, hdy: .9 })], [5.6, ANG_IDLE]],
    /* говорит вполголоса: рыбу жалко */
    fTalk: [[0, A({ ln: 4, nod: 2, two: 0, bx: 12, by: 3, bb: 4, op2: .8 })], [.6, A({ ln: 5, nod: 6, two: 0, bx: 13, by: -1, bb: 3, op2: 1 })], [1.3, A({ ln: 6, nod: 3, two: 0, bx: 12, by: 5, bb: 4, op2: .6 })], [2, A({ ln: 4, nod: 2, two: 0, bx: 12, by: 3, bb: 4, op2: .8 })]],
    /* подсёк: удилище к небу, сам откинулся */
    fPull: [[0, A({ ln: 10, wa: -10, nod: 10 })], K(.22, A({ ln: 13, wa: 4, nod: 12, hy: 10 })), K(.42, A({ ln: -9, wa: -84, nod: -12, ax: 7, ay: -3, jaw: .8 }), easeOut), [.9, A({ ln: -6, wa: -74, nod: -8, ax: 8, ay: 0, jaw: .4 })], [1.5, A({ ln: 2, wa: -40, nod: 0 })], [2.1, ANG_IDLE]],
  });
}
const ANG = { s: 'wait', t: 0, bite: 5, n: 0, dip: 0, haul: null, boots: 5, tug: 0 }, FLOATX = 478;
class Angler extends Folk {
  constructor() { super({ who: 'angler', x: ANGX, on: -ANGY, name: 'Рыболов', side: 1, tall: 44, up: 0, sits: true, mute: true, say: ['…'] }); this.act2 = 'fIdle'; this.at = 0; this.gz = 0; }
  tell(s, T = 4.8) { this.bark = s; this.talk = T; this.cd = 7; }
  draw() {
    const T = G.ft, dt = clamp(T - (this.dT ?? T), 0, .05); this.dT = T; this.at += dt; this.face = 1; const pull = this.pullT > 0, say = speaks(this), act = pull ? 'fPull' : this.talk > .4 && this.gz > .4 ? 'fTalk' : 'fIdle'; if (act !== this.act2) { this.act2 = act; this.at = 0; } if (pull) this.pullT -= dt;
    const p = sample(act, this.at, act !== 'fPull'), t = this.t + 3, b = Math.sin(t * 1.5); p.sy += b * .45; p.hdy += Math.sin(t * 1.5 - .5) * .25; p.lid = t % 5.7 < .16 ? 0 : 1; const d = P.x - this.x, want = Math.abs(d) < 74 && Math.abs(P.y - this.y) < 30 && this.talk > 0 && d < -4 ? 1 : 0; this.gz += clamp(want - this.gz, -dt * 5, dt * 5); if (this.gz > .5) { p.look = -1; p.hdx = -p.hdx - 1; p.nod = 2; }
    p.wa += ANG.dip * 11 + Math.sin(t * 9) * ANG.dip * 3; if (say) { p.jaw = say; p.nod += Math.sin(T * 5.1) * 2; } this.paint(p, 'folk' + act); this.eyes = [];
  }
}
const ANGLER = new Angler();
/* сапоги стоят в ряд, все левые */
const BOOTC = ['#1d130c #4a3220 #7a5636 #a87f52', '#17190f #35401f #586a33 #86995a', '#1c1210 #4c2320 #7d3a30 #ad6350'].map(ramp), bootArt = i => made('leftboot' + i % 3, () => { const b = new Buf(15, 17), r = BOOTC[i % 3]; b.poly([2, 2, 8, 2, 8, 9, 13, 11, 13, 15, 2, 15], (x, y) => r[x < 4 ? 1 : x > 6 && y > 9 ? 3 : 2]); b.rect(1, 1, 8, 3, r[3]); b.rect(1, 3, 8, 1, r[0]); b.rect(2, 14, 12, 1, r[0]); b.path([6, 6, 4, 8, 6, 10], r[0]); if (i === 1) b.rect(3, 6, 2, 3, r[0]); return b.outline(EDGE).canvas(); });
const kettleArt = () => made('caughtpot', () => { const b = new Buf(18, 18), r = HUE.iron; b.ellipse(9, 11, 7.4, 6, (x, y) => r[clamp(2 + (x > 11 ? 1 : 0) - (y > 13 ? 1 : 0) + (y < 8 ? 1 : 0), 0, 5)]); b.ellipse(9, 6.4, 7, 1.8, r[4]); b.ellipse(9, 6.8, 5.4, 1.2, hex('#120d08')); b.path([3, 6, 5, 1, 13, 1, 15, 6], r[3]); return b.outline(EDGE).canvas(); });
function hookNow() {
  const q = ANG; if (q.s !== 'wait') return; P.face = 1; strollTo(ANGX - 31, () => { P.face = 1; pSet('cast'); P.inv = 2; ANGLER.pullT = 2.1; ANGLER.at = 0; ANGLER.act2 = ''; q.s = 'pull'; q.t = 0; snd('creak', ANGX, .7); later(.4, () => { snd('splash', FLOATX, 1); plashAt(FLOATX, 2.2); const n = G.taken.ang | 0; q.haul = { k: ['boot', 'pot', 'bog'][n] || 'boot', t: 0, x: FLOATX, y: 0 }; G.taken.ang = Math.min(9, n + 1); }); later(1.1, () => { if (P.state === 'cast') pSet('move'); }); });
}
const anglerLines = () => { const n = G.taken.ang | 0; return n === 0 ? ['Тш-ш. Рыбу распугаешь.', 'Сто зим сижу. Клюют одни сапоги.', 'И все левые. Вот ведь.', 'Подсеки ты, а? Я дёрну — рука отвалится.'] : n === 1 ? ['Левый. Я и не надеялся.', 'Давай ещё. Чую, крупная!'] : n === 2 ? ['Теперь точно рыба. Тяжёлая!', 'Она на меня смотрит. Подсекай!'] : BAG.arms.includes('harpoon') ? ['Гарпун береги. На него и щука шла, и лодка.', 'Сапоги? Не отдам. Вдруг правые пойдут.', 'Скрипача слышишь? Не подпевай. Он этого ждёт.'] : ['Гарпун-то мой торчал! Сто зим искал.', 'Забирай. Мне и сапог хватает.']; };
function anglerPrompt() {
  if (ANGLER.gone || Math.abs(P.x - ANGX + 12) > 30 || Math.abs(P.y - ANGY) > 14 || ANG.s !== 'wait') return null; const n = G.taken.ang | 0, L = anglerLines(), ready = n < 3 && (ANGLER.n | 0) > (n ? 0 : 1);
  return ready ? { s: 'Подсечь', x: ANGX, up: 36, run: hookNow } : { s: ANGLER.n ? 'Послушать' : 'Заговорить', x: ANGX, up: 36, run: () => { P.face = Math.sign(ANGX - P.x) || 1; ANGLER.tell(L[(ANGLER.n | 0) % L.length]); ANGLER.n = (ANGLER.n | 0) + 1; snd('bone', ANGX, .5); } };
}
function updAngler(dt) {
  const q = ANG; if (Math.abs(P.x - ANGX) > 460) return; q.t += dt; if (q.s === 'wait') { q.bite -= dt; if (q.bite < 0) { q.bite = rnd(4, 8); q.tug = 1.1; } } if (q.tug > 0) { q.tug -= dt; if (Math.random() < dt * 7) { ripple(FLOATX, .8); snd('plash', FLOATX, .2); } } q.dip += ((q.tug > 0 ? .5 + Math.sin(G.t * 11) * .5 : 0) - q.dip) * Math.min(1, dt * 9);
  const h = q.haul; if (!h) { if (q.s === 'pull' && q.t > 2.4) { q.s = 'wait'; q.t = 0; } return; } h.t += dt; const T = h.k === 'bog' ? .62 : h.k === 'pot' ? 1 : .8, u = Math.min(1, h.t / T), x1 = h.k === 'bog' ? ANGX - 74 : h.k === 'boot' ? bootAt(ANG.boots) : POTX, y1 = ANGY; h.x = lerp(FLOATX, x1, u); h.y = lerp(0, y1, u) - Math.sin(u * Math.PI) * 58; h.r = u * 7; if (Math.random() < dt * 40) part(h.x, h.y, rnd(-20, 20), rnd(-10, 30), rnd(.3, .6), pick(WETC), { g: 400, wet: true });
  if (u < 1 || h.done) return; h.done = true; q.haul = null; q.s = 'wait'; q.bite = 5; ANGLER.n = 0; snd('tapWood', h.x, 1.2); shake(1.6); saveGame();
  if (h.k === 'boot') { later(.5, () => ANGLER.tell(G.taken.ang > 1 ? 'Опять левый!' : 'Сапог! Левый. Шестой уже.')); }
  else if (h.k === 'pot') { snd('clang', h.x, .8); spill(h.x, y1 - 8, 130); FX.embers(h.x, y1 - 10, 20, 70); later(.5, () => ANGLER.tell('Котелок! С углями. Бери, я сытый.')); }
  else { const f = speared(h.x, { hide: false }); f.ledge = ledge('g1'); f.face = 1; f.aware = true; f.lo = f.ledge.x0 + 10; f.hi = ANGX - 20; f.y = ANGY; f.set('alert'); G.foes.push(f); snd('gurgle', h.x, 1.3); shake(4); FX.splash(h.x); later(.3, () => ANGLER.tell('Не клади его! Клади! Кидай обратно!')); }
}
/* болотник с гарпуном в спине: пока гарпун не взят, он ждёт под поплавком */
const speared = (x, o) => Object.assign(new Bog(x, o), { gift: 'harpoon', spear: true });
const bootAt = i => ANGX - 44 - i * 14, POTX = ANGX - 134;
function drawAngler(X, Y, w) {
  const x = X(ANGX); if (x < -160 || x > w + 160) return; const n = ANG.boots + ((G.taken.ang | 0) > 0 ? 1 : 0); for (let i = 0; i < n; i++) g.drawImage(bootArt(i), X(bootAt(i)) - 7, Y(ANGY) - 15); if ((G.taken.ang | 0) > 1) g.drawImage(kettleArt(), X(POTX) - 9, Y(ANGY) - 16);
}
function drawLine(X, Y, w) {
  const a = ANGLER; if (!a.tip || X(ANGX) < -160 || X(ANGX) > w + 160) return; const h = ANG.haul, x0 = X(a.wx(a.tip[0])), y0 = Y(a.wy(a.tip[1])), x1 = X(h ? h.x : FLOATX), y1 = Y(h ? h.y - 8 : 0) + (h ? 0 : Math.round(ANG.dip * 4)), sag = h ? 2 : 9 * (1 - ANG.dip), n = Math.max(8, Math.abs(x1 - x0), Math.abs(y1 - y0) >> 1); g.fillStyle = 'rgba(226,232,206,.62)'; for (let i = 0; i <= n; i++) { const u = i / n; g.fillRect(Math.round(lerp(x0, x1, u)), Math.round(lerp(y0, y1, u) + Math.sin(u * Math.PI) * sag), 1, 1); }
  if (!h) { const s = Math.round(ANG.dip * 3); if (s < 3) { g.fillStyle = '#d8d2b4'; g.fillRect(x1 - 1, y1 - 3 + s, 3, 3 - s); g.fillStyle = '#b4382a'; g.fillRect(x1 - 1, y1 - 5 + s, 3, 2); g.fillStyle = '#e06a4c'; g.fillRect(x1 - 1, y1 - 5 + s, 1, 2); } }
  else { const c = h.k === 'boot' ? bootArt(ANG.boots) : h.k === 'pot' ? kettleArt() : null; if (c) g.drawImage(c, Math.round(x1 - c.width / 2), Y(h.y) - c.height + 1); }
}

/* ---------- три бога и листья, которые держат огоньки ---------- */
/* поднёс угли — у богов по очереди открываются глаза, из глаз вылетают огоньки и поднимают из омута листья кувшинок: по ним и ступай */
const GODS = { cost: 60, t: 0, run: 0, cam: 0 }, PADS = [[952, 52], [1005, 88], [1058, 121]].map(([x, h], i) => ({ i, x, h, s: 0, v: 0, l: { id: 'pad' + i, x0: x - 16, x1: x + 16, wood: true, solid: true, off: true } }));
for (const q of PADS) { q.l.h = q.h; q.l.at = () => q.h - q.s; }
const godAt = i => G.taken.gods ? smooth(clamp((GODS.t - .5 - i * .55) / .35, 0, 1)) : 0, padAt = i => G.taken.gods ? clamp((GODS.t - 2.7 - i * .42) / 1.05, 0, 1) : 0;
const godsPrompt = () => !G.taken.gods && Math.abs(P.x - BOWLX) < 26 && level(ground(BOWLX)) ? { s: `Поднести ${GODS.cost} углей`, x: BOWLX, up: 34, run: offerGods } : null;
function offerGods() {
  if (G.embers < GODS.cost) { snd('no'); FX.text(P.x, P.y - 60, 'Углей мало', C.ember[2]); return; } const s = Math.sign(P.x - BOWLX) || -1, gy = ground(BOWLX);
  strollTo(BOWLX + s * 25, () => {
    P.face = -s; P.inv = 6.4; pSet('cast'); later(.45, () => { G.embers -= GODS.cost; snd('ember'); for (let i = 0; i < 26; i++) later(i * .022, () => part(P.x - s * 12, P.y - 24 + rnd(-3, 3), -s * rnd(24, 50), rnd(-46, 10), rnd(.5, .9), pick(C.ember), { g: 24, glow: true, floor: false, s: Math.random() < .4 ? 2 : 1 })); });
    later(1.1, () => { G.taken.gods = 1; GODS.t = 0; GODS.run = 1; snd('flame', BOWLX); lamp(BOWLX, gy - 26, 90, '#ffb45a', .5); saveGame();
      IDOLS.forEach((q, i) => later(.5 + i * .55, () => { snd('stone', q.x, 1.1); snd('groan', q.x, .5); shake(1.6 + i * .6); for (const [ex, ey] of idolEyes(q)) { FX.embers(ex, ground(q.x) - ey, 5, 26); lamp(ex, ground(q.x) - ey, 48, '#ffd36a', .4); } for (let n = 0; n < 14; n++) part(q.x + rnd(-14, 14), ground(q.x) - rnd(q.H * .5, q.H + 20), rnd(-10, 10), rnd(-4, 20), rnd(.6, 1.4), pick(C.sap), { g: 120, leaf: true }); }));
      PADS.forEach((q, i) => { later(2.7 + i * .42, () => { snd('splash', q.x, .9); snd('gem' + [0, 2, 4][i], q.x, .9); plashAt(q.x, 2.2); lamp(q.x, 0, 70, '#8ff0c8', .4); }); }); });
    later(3.4, () => { if (P.state === 'cast') pSet('move'); P.inv = .3; }); });
}
function updGods(dt) {
  const q = GODS, on = !!G.taken.gods; if (!on) q.t = q.run = 0; else if (q.run) q.t += dt; else q.t = 99; q.cam += clamp((q.run && q.t > 1.9 && q.t < 5 && Math.abs(P.vx) < 20 ? 1 : 0) - q.cam, -dt * 1.6, dt * 1.6); if (q.t > 6) q.run = 0;
  for (const p of PADS) { const k = padAt(p.i), under = !P.air && P.y < -p.h + 9 && Math.abs(P.x - p.x) < 18 && k >= 1; p.l.off = k < .82; if (under && !p.was) p.v += clamp((P.fallV || 0) / 7, 8, 60); p.was = under; p.v += ((under ? 3 : 0) - p.s) * 150 * dt; p.v *= Math.exp(-9 * dt); p.s += p.v * dt; if (k > 0 && k < 1 && Math.random() < .7) part(p.x + rnd(-15, 15), padY(p) + 3, rnd(-4, 4), rnd(0, 20), rnd(.3, .7), pick(WETC), { g: 420, wet: true }); else if (k >= 1 && Math.random() < dt * .8) part(p.x + rnd(-13, 13), padY(p) + 4, 0, 0, 1.6, pick(WETC), { g: 300, wet: true }); }
}
const padY = p => lerp(16, -p.h + p.s, easeOut(padAt(p.i))) + (padAt(p.i) >= 1 && !p.was ? Math.sin(G.t * 1.6 + p.i * 2) * .9 : 0);
/* лист кувшинки сбоку: светлый верх с жилками, загнутый край, тёмный испод просвечивает огнём */
const padArt = k => made('godpad' + k, () => {
  const b = new Buf(46, 22), L = ramp('#1d3a1c #30572a #4a7a35 #6f9f45 #9cc65c #d2ea92'), U = ramp('#123026 #1f5040 #37806a #74c8a0'), c = 23;
  for (let x = -18; x <= 18; x++) { const u = x / 18, w = Math.sqrt(Math.max(0, 1 - u * u)), t = 8 - Math.round(w * 2.6), m = 8 + Math.round(w * 2.4), e = m + 1 + Math.round(w * 3.4 + (vnoise(x / 4, k, 71) - .5) * 1.4); for (let y = t; y <= m; y++) b.set(c + x, y, L[clamp(3 + (y === t ? 1 : 0) + (y === m ? 1 : 0) + ((x + 40 + (y - t) * 2) % 7 === 0 ? -1 : 0) + (u > .3 ? 1 : 0) - (u < -.6 ? 1 : 0), 0, 5)]); for (let y = m + 1; y < e; y++) b.set(c + x, y, U[clamp(2 + (Math.abs(x) < 7 ? 1 : 0) - (y > e - 2 ? 1 : 0) - ((x + 40) % 6 === 0 ? 1 : 0), 0, 3)]); }
  /* вырез листа, корешок, цветок на среднем */
  for (let i = 0; i < 6; i++) b.rect(c + 13 - i, 9 - (i >> 1), 3 - (i >> 2), 1, U[0]); b.path([c - 2, 14, c - 4, 18, c - 2, 21], hex('#4a5a2a'), 1);
  if (k === 1) lilyDab(b, c - 9, 5);
  return b.outline(EDGE).canvas();
});
const flitBuf = new Buf(30, 38), flitCv = document.createElement('canvas');
/* огонёк-носильщик: живое пламя с двумя глазами, как у всех здешних */
function flit(sx, sy, seed, lid = 1) {
  const b = flitBuf.clear(), X = 15, Y = 27, T = G.t + seed * 3.1, q = Array.from({ length: 5 }, (_, i) => ({ x: X + Math.sin(T * 5 - i * .9) * i * .5, y: Y - i * 4.4 })); fire(b, [{ q, w: 6.6, seed }, { q: q.map((p, i) => ({ x: p.x - 3.6 + i * .5, y: p.y + 2 + i * 1.6 })), w: 3.8, seed: seed + 1 }, { q: q.map((p, i) => ({ x: p.x + 3.6 - i * .5, y: p.y + 2 + i * 1.6 })), w: 3.8, seed: seed + 2 }], 6.6, COLD);
  b.ellipse(X, Y + 1, 6.2, 5.6, (x, y) => Math.hypot((x + .5 - X) / 6.2, (y + .5 - Y - 1) / 5.6) > .84 ? COLD[2] : COLD[3]); b.ellipse(X, Y + 1.4, 4.8, 4, COLD[1]); for (const d of [-4, 1]) { b.rect(X + d, Y, 3, 3, WISP.dark); if (lid && (T % 3.7) > .12) b.rect(X + d + 1, Y, 2, 2, WISP.eye); } b.canvas(flitCv); g.drawImage(flitCv, Math.round(sx) - X, Math.round(sy) - Y);
}
function drawGods(X, Y, w) {
  const q = GODS; if (X(690) > w + 60 || X(1090) < -60) return; const by = Y(ground(BOWLX)) + 1 - 27;
  if (G.taken.gods) { const k = clamp(q.t / .4, 0, 1); if (k > .05) { fireSm.put(X(BOWLX), by + 3, 2, k); addLight(BOWLX, ground(BOWLX) - 36, 96, '#ff9d4c', .85 * k, .22); }
    IDOLS.forEach((d, i) => { const e = godAt(i); if (e <= .02) return; for (const [ex, ey, s] of idolEyes(d)) { const x = Math.round(X(ex) - s / 2), y = Math.round(Y(ground(d.x)) + 1 - ey - s / 2), n = Math.max(1, Math.round(s * e)); g.fillStyle = '#ffd36a'; g.fillRect(x, y + ((s - n) >> 1), s, n); if (e > .7) { g.fillStyle = '#fff6cf'; g.fillRect(x + 1, y + 1, Math.max(1, s - 2), Math.max(1, s - 2)); } addLight(ex, ground(d.x) - ey, 34, '#ffc85a', .7 * e, .34); } }); }
  for (const p of PADS) { const k = padAt(p.i), T0 = 1.75 + p.i * .42, u = G.taken.gods ? (q.t - T0) / 1 : -1;
    if (u > 0 && u < 1 && q.run) { const d = IDOLS[p.i], [ex, ey] = idolEyes(d)[1], x0 = ex, y0 = ground(d.x) - ey, e = smooth(u), x = lerp(x0, p.x, e), y = lerp(y0, 6, e) - Math.sin(e * Math.PI) * 46; flit(X(x), Y(y), p.i, 1); addLight(x, y, 56, '#6ff0c8', .8, .34); if (Math.random() < .5) part(x, y, rnd(-8, 8), rnd(-10, 14), rnd(.3, .7), pick(COLD.slice(2)), { g: -8, glow: true, floor: false }); }
    if (k <= 0) continue; const y = padY(p), sx = X(p.x), sy = Y(y), up = clamp(k * 3, 0, 1); flit(sx + Math.sin(G.t * 1.3 + p.i) * 1.2, sy + 23 + Math.sin(G.t * 2.1 + p.i * 2) * .8, p.i); g.globalAlpha = up; g.drawImage(padArt(p.i), sx - 23, sy - 6); g.globalAlpha = 1; addLight(p.x, y + 18, 62, '#6ff0c8', .75 * k, .3); }
}

/* ---------- кочка с глазами ---------- */
/* в самой трясине есть одна твёрдая кочка. Постоишь на ней — откроет глаза, подождёт, не слезешь ли, и подбросит до самого гнезда */
const TOAD = { x: 1185, h: 15, s: 'nap', t: 0, eye: 0, sq: 0, v: 0, dip: 0, fly: 0, jaw: 0, belly: 0 }; TOAD.l = { id: 'toad', x0: 1165, x1: 1205, h: 15, solid: true, at: x => TOAD.h - TOAD.dip * 40 - TOAD.sq - Math.pow(Math.abs(x - 1185) / 20, 3) * 4 };
const toadSay = s => FX.text(TOAD.x, ground(TOAD.x) - 44, s, C.sap[2]);
function updToad(dt) {
  const q = TOAD; if (Math.abs(P.x - q.x) > 420) { q.s = 'nap'; q.dip = q.fly = 0; q.l.off = false; return; } q.t += dt; const on = !P.air && Math.abs(P.x - q.x) < 21 && P.y < ground(q.x) - 2 && !q.l.off && P.state !== 'die', set = s => { q.s = s; q.t = 0; }; let sq = Math.sin(G.t * 1.5) * .6, eye = 0, jaw = 0, dip = 0;
  if (q.s === 'nap') { if (on) sq = 2; if (on && q.t > .4) { if (!q.up) snd('croak', q.x, .5); q.up = 1; } else if (!on) { q.t = 0; q.up = 0; } if (on && q.t > .35) { eye = smooth((q.t - .35) / .2); if (q.t > .55 && q.t < .6) FX.glint(q.x - 9, ground(q.x) - 22, false); } if (on && q.t > .95) set('wind'); }
  else if (q.s === 'wind') { eye = 1; sq = 7 * smooth(q.t / .22); if (!on) set('nap'); else if (q.t > .26) { set('spring'); G.taken.toad = 1; Object.assign(P, { air: true, vy: -560, vx: 113, leapV: 113, face: 1, slashed: false, skip: null, left: null, coyote: 0 }); pSet('jump'); q.fly = .74; q.v = -210; snd('croakBig', q.x, 1.2); snd('jump'); shake(2.4); buzz('hit'); toadSay('Ква!'); plashAt(q.x, 1); for (let i = 0; i < 16; i++) part(q.x + rnd(-22, 22), ground(q.x), rnd(-70, 70), rnd(-150, -30), rnd(.3, .8), pick(C.sap), { g: 420, wet: true, s: Math.random() < .4 ? 2 : 1 }); } }
  else if (q.s === 'spring') { eye = 1; sq = -9 * Math.exp(-q.t * 5) * Math.cos(q.t * 15); jaw = clamp(1 - q.t * 1.4, 0, 1); if (q.t > 1.1) { set('dive'); snd('gurgle', q.x, .8); } }
  else if (q.s === 'dive') { eye = q.t < .3 ? 1 : 0; dip = smooth(q.t / .7); if (Math.random() < dt * 14) bubble(q.x + rnd(-14, 14), rnd(1, 7)); if (q.t > 4.2 && Math.abs(P.x - q.x) > 26) { set('back'); snd('gurgle', q.x, .5); } }
  else if (q.s === 'back') { dip = 1 - smooth(q.t / .8); if (q.t > .8) set('nap'); }
  q.sq += (sq - q.sq) * Math.min(1, dt * 22); q.eye += clamp(eye - q.eye, -dt * 7, dt * 9); q.jaw += (jaw - q.jaw) * Math.min(1, dt * 18); q.dip = dip; q.l.off = q.dip > .3; q.belly = q.s === 'nap' ? Math.max(0, Math.sin(G.t * .9)) : 0; if (q.fly > 0) { q.fly -= dt; if (!P.air || P.state !== 'jump') q.fly = 0; }
}
/* пока жаба несёт, руль ей не мешает */
const toadHold = x => TOAD.fly > 0 && P.air ? (P.vx = 113, P.face = 1, P.x + 113 / 60) : x;
const TOADC = ramp('#10190b #1c2a10 #2c4116 #415c1e #5b7a29 #7c9b38 #a6bf58 #d4e08c'), toadBuf = new Buf(72, 52), toadCv = document.createElement('canvas');
function toadArt(b, X, Y, q) {
  const T = TOADC, sq = q.sq, H = 17 - sq * .9 + q.belly * .8, W2 = 22 + sq * .55, top = x => H * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / W2, 2.4)), .55), lump = x => (vnoise(x / 3.4 + 9, 2, 511) - .5) * 2.2;
  /* задние лапы по бокам, тело, брюхо светлее, бородавки */
  for (const s of [-1, 1]) { b.ellipse(X + s * (W2 - 3), Y - 4, 7.4, 6.4, (x, y) => T[clamp(3 + (y < Y - 7 ? 1 : 0) - (y > Y - 2 ? 2 : 0) + (s > 0 ? 1 : 0), 0, 7)]); if (sq < -1) b.capsule(X + s * 13, Y - 8, 3.4, X + s * 16, Y + 1, 2.4, T[s > 0 ? 4 : 3]); }
  for (let x = -W2; x <= W2; x++) { const h = top(x) + lump(x) * (Math.abs(x) < W2 - 4 ? 1 : 0); for (let j = 0; j < h; j++) { const u = x / W2, v = j / H, wart = hash2((x + 60) / 3 | 0, (j + 3) / 3 | 0, 77) > .86; b.set(X + x, Y - 1 - j, T[clamp(Math.round(3.2 + u * 1.3 + v * 1.6 - (j < 3 ? 1 : 0) + (h - j < 1.6 ? 1 : 0) + (wart ? 1 : 0)), 1, 7)]); } }
  /* рот до ушей */
  const m = q.jaw * 9, my = Y - 7 + sq * .3; if (m > 1) { b.ellipse(X, my + m * .3, 13, m * .62 + .8, hex('#170b0c')); b.ellipse(X, my + m * .52, 8, Math.max(1, m * .3), hex('#c4606a')); } for (let x = -14; x <= 14; x++) { const c = Math.pow(Math.abs(x) / 14, 2) * 3.4; b.set(X + x, Math.round(my - c - m * .34), T[1]); if (m <= 1) b.set(X + x, Math.round(my - c + 1), T[5]); }
  /* глаза-бугры: пока спит, это два замшелых камешка */
  for (const s of [-1, 1]) { const ex = X + s * 15, ey = Math.round(Y - H + 3.5 - q.eye * 7); if (q.eye > .2) b.capsule(ex - s * 2, ey + 8, 5, ex, ey + 2, 5, T[4]); b.ellipse(ex, ey, 5.2, 4.8, (x, y) => T[clamp(4 + (x > ex ? 1 : 0) + (y < ey - 2 ? 1 : 0) - (y > ey + 2 ? 1 : 0), 0, 7)]); if (q.eye > .12) { const h = Math.max(1, Math.round(4 * q.eye)), y0 = ey - (h >> 1); b.rect(ex - 3, y0 - 1, 6, 1, T[1]); b.rect(ex - 3, y0, 6, h, EYE_TOAD); if (h > 2) { b.rect(ex - 2, y0 + 1, 4, h - 2, hex('#1a1206')); b.set(ex - 2, y0 + 1, hex('#fff3c8')); } } else b.rect(ex - 3, ey + 1, 6, 1, T[2]); }
  /* мох и осока на спине — та самая зелень, на которую не наступают */
  for (let i = 0; i < 26; i++) { const x = (hash2(i, 1, 523) - .5) * 26, h = top(x) + lump(x), l = 2 + hash2(i, 2, 523) * 5, k = Math.sin(G.t * 1.7 + i) * .6; if (Math.abs(Math.abs(x) - 14) < 6 && q.eye > .1) continue; b.line(X + x, Y - h, X + x + (hash2(i, 3, 523) - .5) * 3 + k, Y - h - l, MIRE.moss[clamp(4 + (hash2(i, 4, 523) * 4 | 0), 0, MIRE.moss.length - 1)]); }
}
const EYE_TOAD = hex('#ffc23a'); LIT.add(EYE_TOAD);
function drawToad(X, Y, w) {
  const q = TOAD, x = X(q.x); if (x < -60 || x > w + 60 || q.dip >= .99) return; const b = toadBuf.clear(), gy = Y(ground(q.x)); toadArt(b, 36, 46, q); b.outline(EDGE); b.canvas(toadCv); const o = Math.round(q.dip * 34) + 3; g.save(); g.beginPath(); g.rect(x - 40, gy - 60, 80, 63); g.clip(); g.drawImage(toadCv, x - 36, gy - 46 + o); g.restore(); if (q.eye > .5) addLight(q.x, ground(q.x) - 20, 38, '#ffc23a', .4 * q.eye, .2);
}

/* ---------- огонь, который молчит ---------- */
/* с виду очаг как очаг. Но он не трещит, искр не бросает и воду не золотит */
const FALSE = { x: 2690, k: 1 }, falsePrompt = () => !G.taken.lie && Math.abs(P.x - FALSE.x) < 27 && level(ground(FALSE.x)) ? { s: 'Отдохнуть', x: FALSE.x, run: () => unmask(false) } : null;
function unmask(struck) {
  if (G.taken.lie) return; const go = () => { G.taken.lie = 1; const y = ground(FALSE.x); snd('wisp', FALSE.x, 1.4); snd('shriek', FALSE.x, .25); lamp(FALSE.x, y - 16, 130, '#8ff0c8', .5); FX.ring(FALSE.x, y - 16, 60, '#8ff0c8', .4, .8); for (let i = 0; i < 40; i++) part(FALSE.x + rnd(-8, 8), y - rnd(4, 26), rnd(-90, 90), rnd(-120, 10), rnd(.4, 1.1), pick(COLD.slice(2)), { g: -30, drag: 2, glow: true, floor: false });
    [-1, 0, 1].forEach((d, i) => { const f = new Wisp(FALSE.x + d * 34, { high: 40 + (i & 1) * 16 }); f.aware = true; f.set('chase'); f.cool = struck ? 1.8 + i * .7 : 1 + i * .8; if (struck && i === 1) { G.foes.push(f); f.die({ dir: P.face, w: 1 }); return; } G.foes.push(f); }); FX.text(P.x, P.y - 62, struck ? 'Не огонь!' : 'Обманка!', C.water[2]); G.loot.push({ x: FALSE.x + 4, h: 0, loot: 'embers', n: 90, t: 0, id: 'bf5' }); saveGame(); };
  if (struck) return go(); strollTo(FALSE.x + (P.x < FALSE.x ? -18 : 18), () => { P.face = Math.sign(FALSE.x - P.x) || 1; pSet('cast'); later(.55, () => { go(); shake(2); }); later(.8, () => { if (P.state === 'cast') pSet('move'); }); });
}
function drawFalse(X, Y, w) { const x = X(FALSE.x); if (x < -140 || x > w + 140) return; const y = Y(ground(FALSE.x)); g.drawImage(SPR.camp, x - 23, y - 17); if (!G.taken.lie) { g.drawImage(fireMid.at(2.2), x - 13, y - 33); addLight(FALSE.x, ground(FALSE.x) - 16, 104, '#d8d060', .7, .24); } }

/* ---------- лягушки ---------- */
/* поют, пока рядом тихо. Замолчали и вытаращились — значит, под водой кто-то ждёт */
const FROGS = [[306, 13], [398, 13], [508, 14], [612, 14], [690, 16], [874, 16], [1100, 133], [1310, 0], [1886, 10], [2030, 10], [2534, 13], [2662, 8], [2776, 13], [2902, 0]].map(([x, h], i) => ({ x, x0: x, h, h0: h, s: 'sit', t: i * 1.7, sing: 0, next: 1 + i * .9, i, f: i & 1 ? 1 : -1 }));
SFX.croak = (v, p, a) => { for (const dl of [0, .19]) a.o({ w: 'sawtooth', f: 330, f2: 262, d: .13, a: .012, v: .1 * v, lp: 1500, trem: 46, dl, pan: p }); };
SFX.croakBig = (v, p, a) => { a.o({ w: 'sawtooth', f: 128, f2: 74, d: .5, a: .02, v: .3 * v, lp: 900, trem: 30, pan: p, echo: .3 }); a.o({ f: 96, f2: 52, d: .4, v: .3 * v, pan: p }); };
Object.assign(LOUD, { croak: 1.6, croakBig: 1.6 }); Object.assign(VARY, { croak: .16, croakBig: .06 });
const frogHush = q => G.foes.some(f => !f.dead && Math.abs(f.x - q.x) < 74 && (f.type === 'bog' && f.state === 'sleep' || f.aware));
function updFrogs(dt) {
  for (const q of FROGS) {
    const d = Math.abs(P.x - q.x), near = d < 420; q.t += dt; if (!near) { if (q.s !== 'sit') Object.assign(q, { s: 'sit', x: q.x0, h: q.h0 }); continue; } q.hush = frogHush(q);
    if (q.s === 'sit') { q.sing = Math.max(0, q.sing - dt * 2.2); if (!q.hush && (q.next -= dt) < 0) { q.next = rnd(1.6, 5); q.sing = 1; snd('croak', q.x, .5); } const loud = P.sprint || P.state === 'roll' || P.state in ATK; if (d < (loud ? 46 : Math.abs(P.vx) > 60 ? 30 : 15) && Math.abs(P.y + q.h) < 34 && !q.hush) { const k = Math.sign(q.x - P.x) || q.f; Object.assign(q, { s: 'hop', t: 0, f: k, vx: k * rnd(70, 105), vy: rnd(130, 170), h1: 0 }); snd('croak', q.x, .7); } }
    else if (q.s === 'hop') { q.x += q.vx * dt; q.vy -= 620 * dt; q.h += q.vy * dt; const wet = wetHere(q.x), b = wet ? 0 : Math.max(0, heightAt(q.x)); if (q.vy < 0 && q.h <= b) { if (wet || mireOf(q.x)) { plashAt(q.x, .9); snd('plash', q.x, .5); q.s = 'gone'; q.t = 0; } else { q.h = b; q.vy = rnd(110, 150); if (q.t > 1.2) { q.s = 'gone'; q.t = 0; } } } }
    else if (q.s === 'gone' && q.t > 9 && Math.abs(P.x - q.x0) > 130) Object.assign(q, { s: 'sit', x: q.x0, h: q.h0, t: 0 });
  }
}
const FROGC = ramp('#17240f #2f4a1a #50762a #7fa53e #b6d066'), frogArt = (sing, hop, lid) => made('frog' + sing + hop + lid, () => { const b = new Buf(16, 14), T = FROGC, y = 12; if (hop) { b.capsule(6, y - 5, 2.6, 11, y - 7, 2.4, T[2]); b.path([5, y - 5, 1, y - 3, 0, y], T[1], 2); b.path([10, y - 5, 14, y - 4], T[1]); b.rect(10, y - 11, 3, 3, T[3]); b.set(12, y - 10, EYE_TOAD); } else { b.ellipse(6, y - 3, 4.6, 3.2, (x, Y0) => T[x > 7 ? 3 : Y0 < y - 4 ? 3 : 2]); b.ellipse(10, y - 5, 3.2, 2.8, T[3]); b.rect(9, y - 10, 3, 3, T[3]); if (!lid) { b.rect(10, y - 9, 2, 2, hex('#0f0d08')); b.set(11, y - 9, EYE_TOAD); } else b.rect(10, y - 8, 2, 1, T[1]); b.rect(2, y - 1, 5, 1, T[1]); b.rect(9, y - 2, 1, 2, T[2]); b.rect(9, y - 1, 3, 1, T[3]); if (sing) b.ellipse(12, y - 3, 1 + sing, 1 + sing * .8, hex('#e2e6b0')); } return b.outline(EDGE).canvas(); });
function drawFrogs(X, Y, w) { for (const q of FROGS) { const x = X(q.x); if (q.s === 'gone' || x < -20 || x > w + 20) continue; const hop = q.s === 'hop' ? 1 : 0, sing = hop ? 0 : q.sing > .55 ? 2 : q.sing > .15 ? 1 : 0, cv = frogArt(sing, hop, !hop && !q.hush && (G.t + q.i) % 4.1 < .15 ? 1 : 0), y = Y(-q.h) - 13; if (q.f > 0) g.drawImage(cv, x - 8, y); else { g.save(); g.translate(x + 8, y); g.scale(-1, 1); g.drawImage(cv, 0, 0); g.restore(); } } }

/* торчит из спины, качается вместе с телом, с конца свисает обрывок верёвки */
const barbArt = () => made('stuckharpoon', () => { const s = WEAPON.harpoon.b, b = new Buf(44, 40); b.blitRot(s, 42, 38, 46, 7, 218 * RAD, 1, 1); b.path([9, 13, 7, 20, 9, 26, 7, 32], CLOTH.wool[2]); return b.outline(EDGE).canvas(); });
function drawBarbs(SX, SY) { for (const f of G.foes) { if (!f.spear || f.dead || f.sink > 6 || !f.cv) continue; const c = barbArt(), n = f.neck || [f.rx - 3, f.ry - 24], x = SX(f.wx(n[0] - 1)), y = SY(f.wy(n[1] + 7) + (f.lag || 0)); g.save(); g.translate(x, y); g.scale(f.face, 1); g.drawImage(c, -42, -38); g.restore(); } }

/* ---------- всё вместе ---------- */
const lurePrompt = () => G.foes.some(f => f.aware && !f.dead && Math.abs(f.x - P.x) < 150) ? null : godsPrompt() || anglerPrompt() || falsePrompt();
function lureUpd(dt) { updAngler(dt); updGods(dt); updToad(dt); updFrogs(dt); }
function lureBack(X, Y, w) { drawAngler(X, Y, w); drawGods(X, Y, w); drawToad(X, Y, w); drawFalse(X, Y, w); drawFrogs(X, Y, w); }
function lureSmite(x0, x1, y1, w, o, y0) { let n = 0; const hit = (x, y, r) => x1 > x - r && x0 < x + r && y1 > y - r && y0 < y + r; if (!G.taken.lie && !o.foe && hit(FALSE.x, ground(FALSE.x) - 14, 14)) { unmask(true); n++; } if (!o.foe && TOAD.dip < .2 && TOAD.s !== 'dive' && hit(TOAD.x, ground(TOAD.x) - 8, 18) && !(P.y < ground(TOAD.x) - 2)) { TOAD.s = 'dive'; TOAD.t = 0; snd('croakBig', TOAD.x); toadSay('Ква.'); n++; } return n; }
