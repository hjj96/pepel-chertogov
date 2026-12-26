'use strict';
/* Рудник: печь-король, меха, отливка ключа, каменный привратник и медная дверь перед кузней. */
Object.assign(SFX, {
  /* меха: тянут воздух со скрипом кожи и выдыхают в печь */
  bellIn: (v, p, a) => { a.n({ f: 420, f2: 980, d: .4, a: .16, v: .2 * v, pan: p, q: .8 }); a.o({ w: 'sawtooth', f: 92, f2: 128, d: .34, a: .1, v: .07 * v, lp: 620, trem: 19, pan: p }); },
  bellOut: (v, p, a) => { a.n({ type: 'lowpass', f: 1500, f2: 240, d: .52, a: .04, v: .6 * v, pan: p }); a.n({ f: 520, f2: 1700, d: .4, a: .1, v: .26 * v, pan: p, q: .7 }); a.o({ f: 82, f2: 46, d: .3, v: .4 * v, pan: p }); },
  hiss: (v, p, a) => { a.n({ type: 'highpass', f: 3000, d: 1.1, a: .03, v: .22 * v, pan: p }); a.n({ f: 2100, f2: 900, d: .8, a: .05, v: .16 * v, pan: p, q: .8 }); },
});

/* ---------- печь-король ---------- */
/* k — жар от 0 до 1, puff — вздох мехов, open — насколько открыты глаза, look — куда глядят, sn — собирается чихнуть */
const HEATS = ramp('#1a0705 #3d0f07 #701f0b #a93a10 #dc6a1c #f79c36 #ffce6c #fff0bc'), KING = { k: .14, puff: 0, open: .3, look: 0, sn: 0, blink: 4, nose: 0 }, KINGB = new Buf(94, 78), KINGC = document.createElement('canvas'), KEYEB = new Buf(28, 19), KEYEC = [0, 1].map(() => document.createElement('canvas'));
const kingHot = () => !!G.taken.hot, kingMask = () => forged('kmask', () => { const b = new Buf(94, 78), P = p => b.poly(p.map((v, i) => i & 1 ? v + 94 : v + 47), EDGE); P([-41, -34, -45, -64, -37, -84, -22, -92, 22, -92, 37, -84, 45, -64, 41, -34]); P([-11, -34, 11, -34, 7, -17, -7, -17]); return b; });
/* нижние зубы: каменные, стёртые, один сколот */
const KTEETH = [[8, 9, 10], [20, 10, 13], [33, 9, 11], [46, 9, 12], [58, 10, 9], [71, 9, 13]];
function kingFire(t) {
  const b = KINGB.clear(), m = kingMask().d, w = 94, k = clamp(KING.k + KING.puff * .4, 0, 1.3), base = 60, r = MINE.stone, hot = HEATS;
  for (let y = 0; y < base; y++) for (let x = 0; x < w; x++) { if (!m[y * w + x]) continue; const u = (x + .5 - 47) / 45, v = (base - y) / 58, n = vnoise(x / 10 + Math.sin(t * 1.7) * .3, (y + t * 46) / 15, 61); b.d[y * w + x] = hot[clamp((1.04 - v * (1.2 - .5 * k) - u * u * .5 + (n - .5) * .55) * (2 + 4 * k) | 0, 0, 6)]; }
  flameBed(b, 3, 91, () => base, x => (1 - .45 * ((x - 47) / 44) ** 2) * (.3 + .7 * Math.min(1, k)), t, { pal: Fire.pal, step: 8.5, h: lerp(20, 54, Math.min(1, k)), r: lerp(7, 10.5, Math.min(1, k)), seed: 9, under: 4, sway: .062 });
  for (let i = 0; i < 13; i++) { const q = hash2(i, 3, 61), h = .5 + .5 * Math.sin(t * (1.3 + q * 2) + q * 9), x = 7 + i * 6.7, y = base - 1 + q * 2; b.ellipse(x, y, 4.8, 3.4 + q, hot[1 + (h * 1.3 + k * 1.6 | 0)]); b.ellipse(x + .6, y - 1.2, 2.8, 1.7, hot[clamp(3 + (h * 1.4 + k * 2.4 | 0), 0, 7)]); }
  KTEETH.forEach(([x, ww, h], i) => { const y = base + 1 - h; b.poly([x, base + 1, x, y + 2, x + 1, y, x + ww - (i === 4 ? 4 : 1), y, x + ww, y + (i === 4 ? 4 : 2), x + ww, base + 1], (px, py) => r[py < y + 1 ? 4 : px > x + ww - 3 ? 3 : px < x + 2 ? 1 : 2]); b.rect(x, y + 2, 1, h - 2, hot[2 + Math.round(k * 2)]); b.rect(x + ww - 1, y + 3, 1, h - 3, hot[2 + Math.round(k * 2)]); b.rect(x + 1, y, ww - 3, 1, hot[3 + Math.round(k * 2)]); });
  /* лётка: глиняная пробка, по трещинам виден жар; пробитая — светится насквозь */
  if (G.taken.cast || CAST.s) { const on = CAST.s === 'run' && CAST.tail < 1; for (let y = 60; y < 78; y++) for (let x = 34; x < 60; x++) if (m[y * w + x]) b.d[y * w + x] = hot[clamp((on ? 7 : 4.4 * k) - Math.abs(x - 46.5) / 5 - (y - 60) / 12 + vnoise(x / 3, y / 4 - t * 5, 7) * .9 | 0, 0, 7)]; }
  else { const c = ramp('#3a2418 #5a3a26 #7a5236 #96694a'); b.poly([36, 61, 58, 61, 54, 77, 40, 77], (px, py) => c[clamp((px > 50 ? 2 : px < 41 ? 0 : 1) + (vnoise(px / 4, py / 3, 9) > .62 ? 1 : 0), 0, 3)]); b.path([36, 61, 58, 61], c[3]); for (const q of [[44, 62, 47, 67, 44, 71], [47, 67, 52, 69]]) b.path(q, hot[1 + Math.round(k * 4)]); }
  for (let i = 0; i < b.d.length; i++) if (!m[i]) b.d[i] = 0; return b;
}
/* глаз: каменное веко сверху, под ним квадратный зрачок из огня */
function kingEye(b, s, t) {
  b.clear(); const q = KING, k = clamp(q.k + q.puff * .3, 0, 1.2), r = MINE.stone, hot = HEATS, f = .5 + .5 * Math.sin(t * 7 + s * 2) * Math.sin(t * 3.1), lid = Math.round(19 * (1 - q.open)); b.rect(0, 0, 28, 19, hot[0]);
  for (let y = 0; y < 19; y++) for (let x = 0; x < 28; x++) { const e = (y / 19) * 1.5 - Math.abs(x - 14) / 26 + (vnoise(x / 6, (y + t * 9) / 5, 17) - .5) * .6; if (e * (1 + k * 1.7) > 1) b.d[y * 28 + x] = hot[Math.min(3, e * (1 + k * 1.7) | 0)]; }
  const cx = Math.round(14 + q.look * 6), n = 13, x = cx - 6, y = 4; b.rect(x - 1, y - 1, n + 2, n + 2, hot[2 + Math.round(k)]); b.rect(x, y, n, n, hot[3 + Math.round(k * 2)]); b.rect(x + 2, y + 2, n - 4, n - 4, hot[4 + Math.round(k * 2)]); b.rect(x + 4, y + 4, n - 8, n - 8, hot[clamp(5 + Math.round(k * 1.6 + f * .6), 0, 7)]);
  if (lid > 0) { b.rect(0, 0, 28, lid, (px, py) => r[py > lid - 3 ? 4 : px > 22 ? 4 : 3]); b.rect(0, Math.min(18, lid), 28, 1, r[0]); } return b;
}
function updKing(dt) {
  const q = KING, hot = kingHot(), n = hot ? 3 : BEL.n; q.k += clamp([.14, .36, .6, .88][n] - q.k, -dt * .5, dt * .9); q.puff = Math.max(0, q.puff - dt * 1.25); q.blink -= dt; if (q.blink < -.14) q.blink = rnd(2.6, 6.5);
  let o = q.blink < 0 ? .06 : [.3, .5, .8, 1][n]; if (q.sn) { const was = q.sn; q.sn += dt; o = q.sn < 1.05 ? .22 - .16 * smooth(q.sn / 1.05) : 1; if (was < 1.05 && q.sn >= 1.05) kingSneeze(); if (q.sn > 1.7) q.sn = 0; } q.open += clamp(o - q.open, -dt * 8, dt * 6); q.look += (clamp((P.x - KINGX) / 150, -1, 1) - q.look) * Math.min(1, dt * 4);
  const d = near2(KINGX, M3 + 60, 330); if (d < .05) return; q.nose -= dt; if (hot && q.nose < 0) { q.nose = rnd(2.4, 4.2); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) later(i * .07, () => part(KINGX + s * 13, -M3 - 110, s * rnd(8, 18), rnd(4, 14), rnd(.8, 1.3), pick(SMOKE), { g: -46, drag: 1.4, s: pick([2, 3]), floor: false })); }
  if (Math.random() < dt * (1.5 + 7 * q.k)) part(KINGX + rnd(-34, 34), -M3 - rnd(44, 62), rnd(-9, 9), rnd(-46, -18), rnd(.5, 1.1), pick(C.ember), { g: -22, drag: .8, glow: true, floor: false });
}
const SMOKE = ramp('#3a322c #54493f #6d6054');
function kingSneeze() {
  KING.puff = 1.7; snd('flame', KINGX, 1.4); snd('boom', KINGX, .7); shake(4.4); kick(0, 5); freeze(.05); buzz('hit'); lamp(KINGX, -M3 - 58, 208, '#ffb060', .7); FX.text(KINGX, -M3 - 118, 'А-А-АПЧХИ!', C.gold[3]); FX.embers(KINGX, -M3 - 56, 46, 230); for (let i = 0; i < 16; i++) part(KINGX + rnd(-30, 30), -M3 - rnd(40, 80), rnd(-130, 130), rnd(-90, 10), rnd(.5, 1.1), pick(SMOKE), { g: -30, drag: 2, s: pick([2, 3, 4]), floor: false });
  G.taken.hot = 1; saveGame(); sneezeOut(); later(1.7, () => { if (!['die', 'hurt', 'downed'].includes(P.state)) FX.text(P.x, P.y - 62, '— Будь здоров', CREAM); });
}
/* из печи вылетают угольки */
function sneezeOut() { if (typeof Cinder === 'undefined') return; [[-1, 62], [1, 34], [1, 88]].forEach(([s, d], i) => later(.05 + i * .09, () => { const f = new Cinder(KINGX + s * 14, { on: M3, spat: [s * d * 2.1, -190 - i * 30] }); G.foes.push(f); })); }
function drawKing(X, Y, w) {
  const x = X(KINGX), f = Y(-M3), q = KING, k = clamp(q.k + q.puff * .4, 0, 1.4); if (!onScreen(x, w, 130) || f < -10 || f - 240 > V.h) return; g.drawImage(kingFire(G.t).canvas(KINGC), x - 47, f - 94); for (const s of [0, 1]) g.drawImage(kingEye(KEYEB, s, G.t).canvas(KEYEC[s]), x + (s ? 40 : -40) - 14, f - 166);
  addLight(KINGX, -M3 - 52, 110 + 96 * k, '#ff8a3a', .3 + .5 * k, .07 + .15 * k); if (q.open > .2) for (const s of [-1, 1]) addLight(KINGX + s * 40, -M3 - 156, 30 + 22 * k, '#ffa04a', (.4 + .6 * k) * q.open, .16 + .2 * k);
}

/* ---------- меха ---------- */
/* верёвка с рукоятью тянет коромысло, коромысло поднимает верхнюю доску; отпустил — груз выдавливает воздух в печь */
const PULLX = 2746, BEL = { u: 0, n: 0, t: 0, on: false }, PUMP0 = .4, PUMPT = 1.06, PUMPS = 3, BELB = new Buf(98, 88), BELC = document.createElement('canvas');
ANIM.heroPump = (() => {
  const up = { ln: 1, hx: 2, hy: -.4, hdx: 1, hdy: -1, nod: -10, ax: 11, ay: -13, ab: 4, bx: 13, by: -15, bb: 4, f1x: 5, f2x: -5 }, dn = { ln: 13, hx: -1, hy: 6, hdx: 2, hdy: 2, nod: 4, ax: 12, ay: 4, ab: 5, bx: 14, by: 2, bb: 5, f1x: 7, f2x: -8, kn: 2 }, a = [[0, P_IDLE], K(PUMP0, up, easeOut)];
  for (let i = 0; i < PUMPS; i++) { const t = PUMP0 + i * PUMPT; a.push(K(t + .42, dn), K(t + .57, dn), K(t + PUMPT, up)); } a.push(K(PUMP0 + PUMPS * PUMPT + .3, P_IDLE)); a.free = true; return a;
})();
function belPrompt() {
  if (kingHot() || BEL.on || KING.sn || !standsAt(PULLX - 8, M3, 19)) return null;
  return { s: 'Качать меха', x: PULLX, up: 50, run: () => strollTo(PULLX - 13, () => { P.face = 1; pSet('cast'); P.act = 'heroPump'; P.inv = 6; Object.assign(BEL, { on: true, t: 0, n: 0 }); peekAt([[.7, 2688, M3 + 44, 1], [5.6, 2676, M3 + 48, 1], [6.5, PULLX - 13, M3, 0]]); }) };
}
function updBel(dt) {
  const q = BEL; if (!q.on) { q.u += (0 - q.u) * Math.min(1, dt * 9); return; } if (P.state !== 'cast') { q.on = false; return; }
  const was = q.t; q.t += dt; const s0 = (was - PUMP0) % PUMPT, i = Math.floor((q.t - PUMP0) / PUMPT), s = (q.t - PUMP0) % PUMPT; if (q.t < PUMP0) { q.u = 0; return; } if (i >= PUMPS) { q.u = 0; if (q.t > PUMP0 + PUMPS * PUMPT + .26) { q.on = false; pSet('move'); P.inv = .4; KING.sn = .001; snd('rumble', KINGX, .8); } return; }
  q.u = s < .42 ? smooth(s / .42) : s < .57 ? 1 : 1 - smooth((s - .57) / .36); if (s0 < .05 && s >= .05 || was < PUMP0) { snd('bellIn', PULLX + 50); snd('creak', PULLX, .5); }
  if (s0 < .6 && s >= .6) { q.n = i + 1; KING.puff = .8 + i * .2; snd('bellOut', PULLX + 40, 1.1); snd('flame', KINGX, .4 + i * .2); shake(.8 + i * .5); FX.embers(KINGX, -M3 - 60, 8 + i * 6, 90); lamp(KINGX, -M3 - 58, 128, '#ff9a4a', .4); const line = ['М-м-м…', 'Кто там дует?', 'А… а…'][i]; FX.text(KINGX, -M3 - 118, line, C.ember[3]); }
}
function drawBel(X, Y, w) {
  const x = X(PULLX - 2), f = Y(-M3); if (x > w + 10 || x < -110 || f < -10 || f - 90 > V.h) return; const q = BEL, key = Math.round(q.u * 40); if (q.key !== key || !q.done) { q.key = key; q.done = true; paintBel(BELB.clear(), q.u); BELB.canvas(BELC); } g.drawImage(BELC, x, f - 86);
}
function paintBel(b, u) {
  const m = HUE.iron, w = TIMB, L = ramp('#24130d #43261a #653b27 #855437 #a4744e'), a = .24 - .48 * u, S = Math.sin(a), yl = 20 - 46 * S, yr = 20 + 36 * S, yu = 60 - 17 * u, y0 = 70;
  /* цепь к верхней доске */
  for (let y = Math.round(yr) + 2; y < yu; y++) { const k = y % 5; b.rect(k < 3 ? 81 : 82, y, k < 3 ? 3 : 1, 1, m[k === 0 ? 4 : 2]); }
  /* кожа: складки веером от сопла */
  const E = 4, pts = [24, 66]; for (let j = 0; j <= E * 2; j++) pts.push(84 + (j & 1 ? 4 : 0), lerp(yu + 3, y0, j / (E * 2))); pts.push(24, y0); b.poly(pts, (px, py) => { const v = clamp((py - lerp(66, yu + 3, (px - 24) / 60)) / Math.max(1, y0 - lerp(66, yu + 3, (px - 24) / 60)), 0, 1), z = v * E % 1; return L[clamp((z < .22 ? 4 : z < .55 ? 3 : z < .8 ? 2 : 1) - (px < 34 ? 1 : 0) - (v > .75 ? 1 : 0), 0, 4)]; });
  for (let j = 1; j < E; j++) b.path([26, lerp(66, y0, j / E), 84, lerp(yu + 3, y0, j / E)], L[0]);
  /* доски, скобы, груз */
  b.rect(20, y0, 68, 4, (px, py) => w[py === y0 ? 6 : py === y0 + 3 ? 1 : 4]); for (const x of [30, 58, 82]) { b.rect(x, y0 - 1, 4, 6, m[2]); b.rect(x, y0 - 1, 4, 1, m[4]); }
  const at = x => lerp(65, yu, (x - 22) / 64); for (let x = 20; x < 90; x++) { const y = Math.round(at(x)); b.rect(x, y - 3, 1, 4, w[4]); b.set(x, y - 3, w[6]); b.set(x, y, w[1]); if (x > 29 && x < 34 || x > 57 && x < 62 || x > 80 && x < 86) { b.rect(x, y - 4, 1, 6, m[2]); b.set(x, y - 4, m[4]); } }
  { const y = Math.round(at(71)) - 4; b.rect(63, y - 9, 15, 9, (px, py) => m[py < y - 8 ? 5 : px > 75 ? 4 : px < 65 ? 1 : 2]); b.rect(63, y - 1, 15, 1, m[0]); hammerSign(b, 70, y - 5, 1); b.rect(68, y - 11, 5, 2, m[3]); }
  b.poly([26, 59, 26, 71, 15, 67, 15, 61], (px, py) => m[py < 62 ? 4 : py > 67 ? 1 : 3]); b.rect(23, 58, 4, 14, m[2]); b.rect(23, 58, 4, 1, m[5]);
  /* коромысло на кованой стойке, верёвка с рукоятью */
  b.poly([42, 28, 45, 17, 51, 17, 54, 28], m[2]); b.path([51, 17, 54, 28], m[4]); for (let x = 1; x < 86; x++) { const y = Math.round(20 - (48 - x) * S); b.rect(x, y - 3, 1, 5, w[4]); b.set(x, y - 3, w[7]); b.set(x, y + 1, w[1]); if (x < 5 || x > 81 || Math.abs(x - 48) < 4) { b.rect(x, y - 4, 1, 7, m[2]); b.set(x, y - 4, m[4]); } } b.ellipse(48, 20, 2.6, 2.6, m[5]); b.ellipse(48, 20, 1.2, 1.2, m[1]);
  const h = Math.round(yl) + 32; for (let y = Math.round(yl) + 2; y < h; y++) { b.set(2, y, hex(y % 3 ? '#a8915a' : '#7d6a40')); b.set(3, y, hex(y % 3 ? '#7d6a40' : '#cdb67c')); } b.rect(0, h, 8, 3, w[5]); b.rect(0, h, 8, 1, w[7]); b.outline(EDGE);
}

/* ---------- отливка ---------- */
/* металл бежит от лётки по жёлобу в форму; run — голова струи, tail — хвост, fill — сколько налито, cool — остыл ли */
const MOULDX = 2484, RUN0 = 2608, RUN1 = 2512, CAST = { s: '', t: 0, run: 0, tail: 0, fill: 0, cool: 0 };
const runY = x => lerp(-20, -25, (x - RUN1) / (RUN0 - RUN1)); /* высота дна жёлоба над полом, отрицательная — вверх */
/* силуэт ключа в форме: кольцо, стержень, бородка */
const KEYMASK = ['...####.....................', '..######....................', '.###..###...................', '.##....#####################', '.##....#####################', '.###..###..........##..##...', '..######...........##..##...', '...####............##.......'];
const inKey = (x, y) => KEYMASK[y] && KEYMASK[y][x] === '#', KEYW = 28, KEYH = 8;
ANIM.heroTap = [[0, P_IDLE], K(.34, { ln: -8, hx: -5, hy: 2, tw: -1, hdx: -1, ax: -14, ay: 2, ab: 8, wa: -3, bx: 13, by: 3, f1x: 6, f1y: -4, f2x: -9 }, easeOut), K(.46, { ln: 13, hx: 10, hy: 4, tw: 1, hdx: 3, hdy: 1, ax: 21, ay: 4, ab: 1, wa: -2, bx: -8, by: 7, f1x: 18, f2x: -10, f2p: -.6 }, stab), K(.74, { ln: 12, hx: 9, hy: 4, tw: 1, hdx: 3, hdy: 1, ax: 20, ay: 4, ab: 1, wa: -2, bx: -8, by: 7, f1x: 18, f2x: -10, f2p: -.6 }), K(1.1, P_IDLE)];
ANIM.heroHot = (() => { const h = (k, o) => ({ ln: 5, hy: 1, nod: 9, ax: 11, ay: 4 + k * 3, ab: 5, bx: 13, by: 4 - k * 3, bb: 4, f1x: 6, f2x: -5, ...o }), a = [[0, P_IDLE], K(.34, { ln: 26, hx: -4, hy: 9, hdx: 3, hdy: 3, nod: 8, ax: 13, ay: 13, ab: 3, bx: 15, by: 12, bb: 3, f1x: 8, f2x: -9, f2p: -.4, kn: 3 }, easeOut), K(.48, { ln: 26, hx: -4, hy: 9, hdx: 3, hdy: 3, nod: 8, ax: 14, ay: 14, ab: 3, bx: 16, by: 13, bb: 3, f1x: 8, f2x: -9, f2p: -.4, kn: 3 }), K(.8, h(1))]; for (let i = 0; i < 4; i++) a.push(K(1 + i * .2, h(i & 1 ? 1 : -1))); a.push(K(1.85, h(0, { ln: 1, ay: 7, by: 7, nod: 6 })), K(2.2, P_IDLE)); a.free = true; return a; })();
function castPrompt() {
  if (kingHot() && !G.taken.cast && !CAST.s && !KING.sn && standsAt(2588, M3, 19)) return { s: 'Пробить лётку', x: 2606, up: 40, run: () => strollTo(2586, () => { P.face = 1; pSet('cast'); P.act = 'heroTap'; P.inv = 2; snd('swing', P.x, .6); later(.45, () => { Object.assign(CAST, { s: 'run', t: 0, run: 0, tail: 0, fill: 0, cool: 0 }); snd('crunch', KINGX); snd('clang', KINGX, .7); FX.stone(KINGX - 8, -M3 - 24, -1, 60); FX.sparks(KINGX - 8, -M3 - 26, -1, 14); shake(2.4); snd('hiss', KINGX, .8); FX.text(KINGX, -M3 - 118, 'Щекотно!', C.gold[3]); KING.puff = .7; }); later(1.08, () => { if (P.state === 'cast') pSet('move'); }); }) };
  if (G.taken.cast && !G.taken.ckey && standsAt(MOULDX, M3, 22)) return { s: 'Взять ключ', x: MOULDX, up: 34, run: () => strollTo(MOULDX - 14, () => { P.face = 1; pSet('cast'); P.act = 'heroHot'; P.inv = 3; later(.46, () => { G.taken.ckey = 1; snd('clang', MOULDX, .3); snd('hiss', MOULDX, .4); }); later(.86, () => FX.text(P.x, P.y - 62, 'Горячо!', C.ember[3])); later(1.5, () => gain('ckey')); later(2.1, () => { if (P.state === 'cast') pSet('move'); }); }) };
  return null;
}
function updCast(dt) {
  const q = CAST; if (!q.s) return; q.t += dt; const d = near2(MOULDX, M3 + 20, 300);
  if (q.s === 'run') {
    q.run = clamp(q.t / 1.35, 0, 1); q.fill = clamp((q.t - 1.35) / 1.7, 0, 1); q.tail = clamp((q.t - 2.7) / 1, 0, 1); if (Math.random() < dt * 26 && q.tail < 1) { const x = lerp(RUN0, RUN1, lerp(q.tail, q.run, Math.random())); part(x, -M3 + runY(x) - 2, rnd(-14, 14), rnd(-70, -20), rnd(.3, .7), pick(C.ember), { g: 180, glow: true, floor: false }); }
    if (q.t > 3.75) { q.s = 'cool'; q.t = 0; snd('hiss', MOULDX, 1); }
  } else { q.cool = clamp(q.t / 2.8, 0, 1); if (Math.random() < dt * 22 * (1 - q.cool)) part(MOULDX + rnd(-13, 13), -M3 - 19, rnd(-7, 7), rnd(-40, -20), rnd(.7, 1.3), pick(STEAM), { g: -16, drag: .7, s: pick([2, 2, 3]), floor: false }); if (q.cool >= 1) { q.s = ''; G.taken.cast = 1; saveGame(); if (d > .1) { snd('gem7', MOULDX, .6); FX.text(MOULDX, -M3 - 42, 'Ключ остыл. Почти', C.gold[2]); } } }
}
const STEAM = ramp('#8d8a80 #aeaa9e #cfcabb');
function drawCast(X, Y, w) {
  const x = X(MOULDX), f = Y(-M3), q = CAST; if (!onScreen(x + 60, w, 130) || f < -10 || f - 60 > V.h) return; const t = G.t;
  if (q.s === 'run' && q.tail < 1) { const a = lerp(RUN0, RUN1, q.run), z = lerp(RUN0, RUN1, q.tail); for (let i = Math.round(a); i < z; i++) { const n = vnoise((i + t * 60) / 6, t * 2, 5), y = Math.round(f + runY(i)); g.fillStyle = css(HEATS[n > .6 ? 7 : n > .3 ? 6 : 5]); g.fillRect(X(i), y - 2, 1, 2); g.fillStyle = css(HEATS[4]); g.fillRect(X(i), y, 1, 1); }
    if (q.tail <= 0) { g.fillStyle = css(HEATS[6]); g.fillRect(X(RUN0) - 1, f - 28, 9, 3); g.fillStyle = css(HEATS[7]); g.fillRect(X(RUN0) + 1, f - 29, 6, 2); } if (q.run >= 1) { g.fillStyle = css(HEATS[6]); g.fillRect(X(RUN1) - 13, f - 22, 14, 2); g.fillStyle = css(HEATS[7]); g.fillRect(X(RUN1) - 13, f - 22, 14, 1); }
    for (let i = 0; i < 4; i++) { const p = lerp(a, z, (i + .5) / 4); addLight(p, -M3 + runY(p) - 3, 34, '#ffa04a', .75, .22); } }
  if (!q.s && (!G.taken.cast || G.taken.ckey)) return; const done = !q.s, c = MINE.copper, n = done ? KEYW : Math.round(KEYW * q.fill), hot = done ? 0 : 1 - q.cool; for (let j = 0; j < KEYH; j++) for (let i = KEYW - n; i < KEYW; i++) { if (!inKey(i, j)) continue; const lit = !inKey(i, j - 1), k = 7 - q.cool * 5; g.fillStyle = css(hot > .32 ? HEATS[clamp(Math.round(k + (vnoise((i + t * 9) / 4, j, 3) - .5) * 1.6), 2, 7)] : mix(c[lit ? 5 : 3], HEATS[4], hot * 2)); g.fillRect(x - 15 + i, f - 21 + j, 1, 1); } if (hot > .05) addLight(MOULDX, -M3 - 18, 26 + 26 * hot, '#ff9a4a', .85 * hot * Math.max(.2, q.fill), .26 * hot);
}
/* ключ в руках: пока горячий — прыгает из ладони в ладонь */
const keyArt = () => forged('ckey', () => { const b = new Buf(30, 10), c = MINE.copper; for (let j = 0; j < KEYH; j++) for (let i = 0; i < KEYW; i++) if (inKey(i, j)) b.set(i + 1, j + 1, c[!inKey(i, j - 1) ? 5 : !inKey(i, j + 1) ? 2 : 4]); return b.outline(EDGE).canvas(); });
function drawHotKey(SX, SY) { if (P.state !== 'cast' || P.act !== 'heroHot' || P.t < .47 || P.t > 1.9) return; const u = clamp((P.t - .8) / .8, 0, 1), hop = P.t < .8 || u >= 1 ? 0 : Math.abs(Math.sin(u * Math.PI * 4)) * 9, y = P.t < .8 ? lerp(-9, -31, smooth((P.t - .47) / .33)) : -30 - hop; whirl(keyArt(), SX(P.x + P.face * (15 + (P.t < .8 ? 6 * (1 - smooth((P.t - .47) / .33)) : 0) + (u > 0 && u < 1 ? Math.sin(u * Math.PI * 4) * 3 : 0))), SY(P.y + y), P.t < .8 ? 0 : Math.round(Math.sin(u * 15) * 4) / 10); if (P.t < 1.2) addLight(P.x + P.face * 15, P.y + y, 26, '#ff9a4a', .5, .2); }

/* ---------- привратник и медная дверь ---------- */
const LOCK = { on: false, t: 0, eye: 0, look: 0, a: 0 }, CDOOR = { k: 0, tick: 0 };
ANIM.heroKey = (() => { const o = { ln: 5, hx: 1, hdx: 1, nod: -3, ax: 1, ay: 12, ab: 4, bx: 16, by: -9, bb: 2, f1x: 7, f2x: -6 }, a = [[0, P_IDLE], K(.36, o, easeOut), K(.95, o), K(1.16, { ...o, ln: 7, bx: 15, by: -7 }), K(1.4, { ...o, ln: 7, bx: 15, by: -7 }), K(1.75, P_IDLE)]; a.free = true; return a; })();
const doorShut = () => !G.taken.gate || CDOOR.k < .85;
function lockPrompt() {
  if (G.taken.gate || LOCK.on || !standsAt(LOCKX - 4, M3, 22)) return null; const has = G.taken.ckey;
  return { s: has ? 'Вставить ключ' : 'Осмотреть замок', x: LOCKX, up: 56, run: () => {
    if (!has) { snd('no'); FX.text(P.x, P.y - 64, G.taken.askedkey ? 'Ключи льют у печи-короля' : 'Скважина прямо в бороде. Пустая', C.ember[3]); if (!G.taken.askedkey) { G.taken.askedkey = 1; later(1.7, () => FX.text(P.x, P.y - 64, 'Форма ключа была у печи', C.gold[2])); } return; }
    strollTo(LOCKX - 17, () => { P.face = 1; pSet('cast'); P.act = 'heroKey'; P.inv = 4; LOCK.on = true; LOCK.t = 0; });
  } };
}
function updLock(dt) {
  const q = LOCK, d = CDOOR, w = wallBy('cdoor'); if (w) w.off = d.k > .5; q.look += (clamp((P.x - LOCKX) / 60, -1, 1) - q.look) * Math.min(1, dt * 5); if (G.taken.gate && !q.on) { q.eye = 1; q.a = Math.PI / 2; }
  if (q.on) {
    const was = q.t; q.t += dt; const at = s => was < s && q.t >= s; if (at(.42)) { snd('knock', LOCKX, .9); snd('hiss', LOCKX, .3); } if (at(1)) { snd('clang', LOCKX, .6); snd('chainTick', LOCKX); shake(1); } q.a = smooth((q.t - .96) / .2) * Math.PI / 2; q.eye = smooth((q.t - 1.05) / .25); if (at(1.12)) { FX.text(LOCKX, -M3 - 150, '— Ай! Горячий!', C.gold[3]); snd('rumble', LOCKX, .6); lamp(LOCKX, -M3 - 124, 64, '#ffb060', .6); }
    if (at(1.75)) { if (P.state === 'cast') pSet('move'); P.inv = .3; G.taken.gate = 1; saveGame(); snd('chain', 3086, 1.1); } if (q.t > 3.9) { q.on = false; FX.text(LOCKX, -M3 - 150, '— И ноги вытри', C.gold[2]); }
  }
  if (G.taken.gate && d.k < 1) { const was = d.k; d.k = Math.min(1, d.k + dt * .46); if (Math.floor(was * 9) !== Math.floor(d.k * 9)) { snd('chainTick', 3086, .9); snd('grind', 3086, .3); shake(.7); FX.dust(3086, 2, 10, 16, -M3); } if (d.k === 1) { snd('slam', 3086, .6); shake(2); } }
}
function drawKeeper(X, Y, w) {
  const q = LOCK, x = X(LOCKX), f = Y(-M3); if (!onScreen(x, w, 40)) return; if (q.eye > .05) { const o = Math.round(q.look * 1.2), h = Math.max(1, Math.round(4 * q.eye * (Math.sin(G.t * .9) > .995 ? .2 : 1))); for (const e of [-9, 5]) { g.fillStyle = css(HEATS[5]); g.fillRect(x + e, f - 124 - (h >> 1), 4, h); if (h > 2) { g.fillStyle = css(HEATS[7]); g.fillRect(x + e + 1 + o, f - 125, 2, 2); } } addLight(LOCKX, -M3 - 123, 26, '#ffa04a', .7 * q.eye, .24); }
  if (q.on && q.t > .42 || G.taken.gate) { g.save(); g.translate(x + .5, f - 40 + .5); g.rotate(q.a); const c = MINE.copper; g.fillStyle = css(EDGE); g.fillRect(-4, -9, 8, 10); g.fillStyle = css(c[4]); g.fillRect(-3, -8, 6, 6); g.fillStyle = css(c[5]); g.fillRect(-3, -8, 6, 1); g.fillStyle = css(EDGE); g.fillRect(-1, -6, 2, 2); g.fillStyle = css(c[3]); g.fillRect(-1, -2, 2, 3); g.restore(); }
}
/* дверь стоит в проёме в той же перспективе, что и пелена: дальняя половина за героем, ближняя перед ним. Поднимается в перемычку */
const doorFace = () => forged('cdoor', () => {
  const W2 = 35, H = 112, b = new Buf(W2, H), c = MINE.copper, v = ramp('#24453c #3c6a5c #5d9080'), k = (x, y) => clamp((x < 5 ? 1 : x > 29 ? 3 : 2) + (facet(x * 2, y, 34, 26, 91).id > .72 ? 1 : 0) - (y > H - 12 ? 1 : 0), 0, 5); b.rect(0, 0, W2, H, (x, y) => vnoise(x / 5, y / 8, 92) > .74 && (y > H - 34 || y < 20 || x < 7) ? v[vnoise(x / 3, y / 3, 93) > .5 ? 2 : 1] : c[k(x, y)]);
  /* рама с заклёпками, пояса зубцом, щит с молотом */
  for (const y of [0, H - 5]) { b.rect(0, y, W2, 5, c[2]); b.rect(0, y, W2, 1, c[5]); b.rect(0, y + 4, W2, 1, c[0]); } for (const x of [0, W2 - 4]) { b.rect(x, 0, 4, H, (px) => c[px === x ? 4 : px === x + 3 ? 0 : 2]); } for (let y = 8; y < H - 6; y += 11) for (const x of [1, W2 - 3]) { b.rect(x, y, 2, 2, c[5]); b.set(x + 1, y + 2, c[0]); }
  for (const [y, d] of [[14, 1], [84, -1]]) { b.rect(4, y - 3, W2 - 8, 1, c[0]); b.rect(4, y + 10, W2 - 8, 1, c[0]); for (let x = 4; x < W2 - 4; x++) { const z = Math.abs(((x - 4) % 9) - 4.5) / 4.5 * 6; b.rect(x, y + (d > 0 ? z : 6 - z), 1, 2, c[5]); b.set(x, y + 2 + (d > 0 ? z : 6 - z), c[0]); } }
  b.ellipse(17.5, 54, 12.6, 20, c[0]); b.ellipse(17.5, 54, 11.6, 19, c[4]); b.ellipse(17.5, 54, 10, 17, c[1]); b.ellipse(17.8, 54.5, 9.2, 16, c[2]); const F = (p, q) => b.poly(p, q); F([15, 46, 20, 46, 20, 68, 15, 68], c[0]); F([16, 46, 19.4, 46, 19.4, 67, 16, 67], c[4]); F([9.6, 40, 25.6, 40, 25.6, 50, 9.6, 50], c[0]); F([10.4, 41, 25, 41, 25, 49, 10.4, 49], c[5]); F([10.4, 46, 25, 46, 25, 49, 10.4, 49], c[3]); return b;
});
const doorIn = () => PASS.x0 + 13, doorOut = () => Math.round(passX(.79));
function drawCDoor(front, x0, y0, m) {
  const k = smooth(CDOOR.k) * .94, a = doorIn(), n = doorOut() - a, c = forged('cdoorArt', () => { const T = doorFace(), b = new Buf(PASS.w, PASS.h); for (let i = 0; i < n; i++) { const x = a + i, t = passT(x + .5), ya = Math.round(passY(t, .8)), yb = Math.round(passY(t, 0)); for (let y = ya; y < yb; y++) b.set(x - PASS.ox, y - PASS.oy, T.get(Math.min(T.w - 1, i / n * T.w | 0), Math.min(T.h - 1, (y - ya) / (yb - ya) * T.h | 0))); } return b.canvas(); });
  for (let i = 0; i < n; i++) { const lx = a + i - PASS.ox; if (front !== lx >= m) continue; const t = passT(a + i + .5), ya = Math.round(passY(t, .8)) - PASS.oy, yb = Math.round(passY(t, 0)) - PASS.oy, s = Math.round((yb - ya) * k); if (s < yb - ya) g.drawImage(c, lx, ya + s, 1, yb - ya - s, x0 + lx, y0 + ya, 1, yb - ya - s); }
}
Object.assign(REST, { crank: { name: 'Рукоять шлюза', what: 'Железо, а на нём следы зубов. Гнездо для неё — наверху, над каменной пастью.' }, ckey: { name: 'Медный ключ', what: 'Отлит только что. Замок — в бороде каменного привратника.' } });
/* картинки для карточек находок: зовёт ICON из render.js */
const PITICON = {
  ckey: b => { const c = MINE.copper; b.path([8, 13, 19, 2], c[1], 4); b.path([8, 12, 19, 1], c[4], 2); b.path([15, 6, 19, 10], c[2], 3); b.path([18, 3, 21, 6], c[3], 3); b.ellipse(6.5, 15, 5.6, 5.6, c[1]); b.ellipse(6.5, 14.6, 5, 5, c[4]); b.ellipse(6.5, 15, 2.6, 2.6, 0); b.rect(5, 13, 3, 3, INK); b.path([3, 12, 6, 10], c[5]); },
  crank: b => { const m = HUE.iron, w = PAL.wood; b.path([4, 18, 14, 8], m[1], 4); b.path([4, 17, 14, 7], m[4], 2); b.rect(1, 15, 7, 6, m[2]); b.rect(1, 15, 7, 1, m[5]); b.rect(3, 17, 3, 2, INK); b.path([13, 8, 13, 1], w[2], 4); b.path([13, 7, 13, 1], w[5], 2); },
};
