'use strict';
/* Бьярки, берсерк Хольма: бой в трёх частях. Облик и движения — в bjarki.js и bruin.js, здесь то, как они дерутся.
   Сон. Хозяин храпит в кресле, а вместо него дерётся медведь, который ему снится. Медведь сложен из пепла и собирается снова,
   поэтому бить надо спящего. Медведь кидается на выдохе: храп подсказывает, когда он ударит.
   Явь. Разбудили. Медведя больше нет, зато есть очень большой и очень невыспавшийся человек с секирой.
   Ярость. Медведь встаёт у него за спиной и бьёт вторым: раз — секира, два — лапа. */

/* ---------- голоса ---------- */
Object.assign(SFX, {
  /* храп: вдох рокочет и ползёт вверх, выдох присвистывает */
  snoreIn: (v, p, a) => { for (const [f, d, k] of [[50, 0, 1], [53, 8, .8], [101, -6, .42]]) a.o({ w: 'sawtooth', f, f2: f * 1.44, det: d, d: 1.36, a: .5, v: .2 * k * v, lp: 380, trem: 21, pan: p, echo: .25 }); a.n({ f: 330, f2: 760, d: 1.3, a: .6, v: .18 * v, q: 1.6, pan: p, echo: .2 }); },
  snoreOut: (v, p, a) => { a.n({ type: 'lowpass', f: 760, f2: 240, d: .86, a: .08, v: .32 * v, pan: p, echo: .2 }); a.o({ w: 'sawtooth', f: 82, f2: 50, d: .7, a: .06, v: .13 * v, lp: 300, trem: 13, pan: p }); a.o({ f: 920, f2: 640, d: .62, a: .2, v: .026 * v, dl: .12, pan: p, echo: .4 }); a.n({ f: 2300, f2: 1500, d: .6, a: .2, v: .045 * v, dl: .1, q: 3, pan: p }); },
  /* поперхнулся храпом */
  snortB: (v, p, a) => { a.o({ w: 'square', f: 88, f2: 156, d: .15, v: .15 * v, lp: 700, trem: 33, pan: p }); a.n({ f: 500, f2: 1500, d: .16, a: .02, v: .3 * v, q: 1.4, pan: p }); a.n({ type: 'lowpass', f: 900, f2: 200, d: .3, a: .02, v: .3 * v, dl: .2, pan: p }); },
  mumble: (v, p, a) => { let t = 0; for (const [f, h, d] of [[96, 84, .15], [112, 90, .2], [88, 70, .13], [102, 70, .28]]) { a.o({ w: 'sawtooth', f, f2: h, d, a: .04, v: .15 * v, lp: 520, trem: 9, pan: p, dl: t }); a.n({ f: 420, f2: 300, d, a: .04, v: .06 * v, q: 2, dl: t, pan: p }); t += d + .05; } },
  yawnB: (v, p, a) => { a.o({ w: 'sawtooth', f: 70, f2: 150, d: .9, a: .4, v: .15 * v, lp: 520, pan: p }); a.o({ w: 'sawtooth', f: 152, f2: 60, d: 1.15, a: .1, v: .19 * v, lp: 640, trem: 7, dl: .8, pan: p, echo: .25 }); a.n({ f: 300, f2: 900, d: .9, a: .4, v: .16 * v, q: 1.2, pan: p }); a.n({ f: 900, f2: 260, d: 1.1, a: .1, v: .2 * v, q: 1, dl: .8, pan: p }); },
  bjarki: (v, p, a) => { for (const [f, d] of [[84, 0], [87, 8], [126, -6], [42, 0]]) a.o({ w: 'sawtooth', f: f * 1.12, f2: f * .62, ft: .95, det: d, d: 1.25, a: .08, v: .23 * v, lp: 570, trem: 19, pan: p, echo: .4 }); a.n({ f: 520, f2: 260, d: 1.1, a: .09, v: .36 * v, q: 1.5, pan: p, echo: .3 }); a.n({ f: 1250, f2: 640, d: .5, a: .06, v: .1 * v, q: 1, pan: p }); },
  bjarkiH: (v, p, a) => { for (const d of [-8, 7]) a.o({ w: 'sawtooth', f: 104, f2: 58, d: .24, a: .02, det: d, v: .18 * v, lp: 620, trem: 25, pan: p }); a.n({ f: 760, f2: 300, d: .26, a: .02, v: .28 * v, q: 1.1, pan: p }); },
  /* медведь вблизи: сперва вверх, потом обвалом вниз */
  bearN: (v, p, a) => { for (const [f, d] of [[66, 0], [69, 8], [99, -6], [132, 5]]) { a.o({ w: 'sawtooth', f: f * .86, f2: f * 1.24, det: d, d: .5, a: .1, v: .17 * v, lp: 640, trem: 27, pan: p }); a.o({ w: 'sawtooth', f: f * 1.24, f2: f * .6, det: d, d: 1.1, a: .02, v: .2 * v, lp: 560, trem: 24, dl: .46, pan: p, echo: .4 }); } a.n({ f: 480, f2: 240, d: 1.5, a: .14, v: .4 * v, q: 1.3, pan: p, echo: .35 }); a.n({ type: 'highpass', f: 2400, f2: 1300, d: .9, a: .2, v: .05 * v, dl: .3, pan: p }); },
  bearG: (v, p, a) => { for (const d of [-9, 6]) a.o({ w: 'sawtooth', f: 88, f2: 50, d: .32, a: .03, det: d, v: .2 * v, lp: 520, trem: 31, pan: p }); a.n({ f: 640, f2: 250, d: .32, a: .03, v: .3 * v, q: 1.2, pan: p }); },
  /* пепел собирается и осыпается */
  ashGather: (v, p, a) => { a.n({ f: 260, f2: 1700, d: 1.2, a: .6, v: .3 * v, q: 1.1, pan: p }); a.n({ type: 'highpass', f: 3000, f2: 6200, d: 1.1, a: .5, v: .1 * v, pan: p }); a.o({ f: 46, f2: 92, d: 1.1, a: .5, v: .26 * v, pan: p }); },
  ashDrop: (v, p, a) => { a.n({ type: 'lowpass', f: 2200, f2: 160, d: 1.1, a: .01, v: .4 * v, pan: p }); a.n({ f: 5200, f2: 1800, d: .9, a: .02, v: .12 * v, q: .8, pan: p }); for (let i = 0; i < 7; i++) a.n({ f: 600 + Math.random() * 1600, d: .03, v: .16 * v, dl: .1 + Math.random() * .8, q: 2, pan: p }); },
});
Object.assign(VARY, { snoreIn: .03, snoreOut: .04, mumble: .08, bjarki: .05, bjarkiH: .1, bearN: .06, bearG: .1, ashGather: .06, ashDrop: .08 });
Object.assign(LOUD, { snoreIn: 1.6, snoreOut: 1.7, snortB: 2, mumble: 2.2, yawnB: 1.7, bjarki: 1.9, bjarkiH: 2.2, bearN: 1.7, bearG: 2.2, ashGather: 1.6, ashDrop: 1.6 });

/* ---------- колыбельная ---------- */
/* шесть восьмых, ми минор. Во сне её едва слышно: лира, гул и сердце медведя, а два такта — ровно один вдох с выдохом.
   Наяву ту же песню трубит рог. В ярости она бежит и каждый удар бьёт дважды */
const LULL = [[0, 64, 2], [2, 67, 1], [3, 71, 2], [5, 69, 1], [6, 67, 2], [8, 66, 1], [9, 64, 3], [12, 62, 2], [14, 64, 1], [15, 67, 2], [17, 66, 1], [18, 64, 6], [24, 67, 2], [26, 69, 1], [27, 71, 2], [29, 74, 1], [30, 72, 2], [32, 71, 1], [33, 69, 3], [36, 67, 2], [38, 66, 1], [39, 64, 2], [41, 62, 1], [42, 64, 6]], LULLR = [40, 40, 38, 40, 43, 45, 38, 40];
function hallSong(a, t, i, k) {
  const b = a.mus, s = i % 12, h = i % 6, bar = (i / 6 | 0) & 7, R = LULLR[bar], n = LULL.find(q => q[0] === i % 48), dt = [.2833, .15, .134][k], drum = (v, f, d = .3) => { a.o({ at: t, f, f2: 38, d, v, bus: b, echo: .16 }); a.n({ at: t, type: 'lowpass', f: 560, d: .08, v: v * .36, bus: b }); };
  if (!k) {
    if (h === 0) drum(.62, 70, .36); if (h === 1) drum(.3, 62, .3); if (s === 9 && bar & 1) drum(.24, 96, .2);
    if (s === 0) for (const [m, v] of [[R - 12, .15], [R, .1], [R + 7, .055]]) for (const d of [-6, 6]) a.o({ at: t, w: 'sawtooth', f: M(m), det: d, d: 3.3, a: 1.5, v, lp: 300, bus: b }); /* гул дышит вместе с хозяином */
    if (s === 6) a.n({ at: t, type: 'lowpass', f: 420, f2: 160, d: 1.3, a: .2, v: .1, bus: b });
    if (n && i >= 12) { a.o({ at: t, w: 'triangle', f: M(n[1]), d: 1.5, v: .13, bus: b, echo: .55 }); a.o({ at: t, w: 'sawtooth', f: M(n[1]), d: .26, v: .034, lp: 1500, bus: b }); if (i >= 60) a.o({ at: t, w: 'triangle', f: M(n[1] - 12) * .985, f2: M(n[1] - 12), ft: .16, d: dt * n[2] * 1.05, a: .12, v: .1, lp: 700, bus: b, echo: .4 }); }
    return dt;
  }
  const hot = k > 1; if (s === 0) drum(.92, 108); if (s === 6) drum(.7, 96); if (hot ? s === 2 || s === 8 : s === 9 && bar & 1 || s === 4 && !(bar & 1)) drum(hot ? .62 : .36, hot ? 92 : 140, .24); if (hot && (s === 4 || s === 11)) drum(.34, 150, .16);
  if (h === 3) a.n({ at: t, type: 'highpass', f: 5200, d: .03, v: .07, bus: b });
  { const m = (hot ? [0, 12, 0, 7, 12, 0, 0, 12, 0, 10, 7, 3] : [0, -1, 12, 0, -1, 7, 0, -1, 12, 0, 3, 2])[s]; if (m >= 0) for (const d of [-7, 6]) a.o({ at: t, w: 'sawtooth', f: M(R + m), det: d, d: hot ? .13 : .16, v: .088, lp: hot ? (s % 3 ? 820 : 1300) : 680, bus: b }); }
  if (h === 0) for (const [m, v] of [[R - 12, .1], [R + 7, .05]]) for (const d of [-6, 6]) a.o({ at: t, w: 'sawtooth', f: M(m), det: d, d: dt * 5.8, a: .05, v, lp: hot ? 520 : 360, bus: b });
  if (n && (i >= 12 || hot)) { const m = n[1] + (hot ? 7 : 0) - 12; for (const [d, q] of [[-6, 1], [7, 1], [0, .6]]) a.o({ at: t, w: 'sawtooth', f: M(m) * .97, f2: M(m), ft: .1, det: d, d: dt * n[2] * .98 + .05, a: .03, v: .076 * q, lp: hot ? 1450 : 1000, bus: b, echo: .34 }); if (hot) a.o({ at: t, w: 'triangle', f: M(m + 12), d: dt * n[2], a: .03, v: .05, bus: b, echo: .4 }); }
  if (hot && i % 48 === 42) for (const d of [-8, 0, 9]) a.o({ at: t, w: 'sawtooth', f: 58, f2: 92, det: d, d: dt * 6, a: dt * 4, v: .1, lp: 420, trem: 25, bus: b });
  return dt;
}
Object.assign(MUSIC, { bjarki: (a, t, i) => hallSong(a, t, i, 0), bjarki2: (a, t, i) => hallSong(a, t, i, 1), bjarki3: (a, t, i) => hallSong(a, t, i, 2) });

/* ---------- зал ---------- */
/* in — сколько воздуха он набрал: от этого горят угли и трещины медведя. dream — насколько зал во сне, fury — насколько он в огне */
const BJSEAT = 3890, SEATH = 7, COALS = [3608, 3764], DREAM = { motes: [], heap: null, flakes: [], in: 0, dream: 0, fury: 0, lit: -1, toll: 0, tolls: 0, hits: 0, den: null };
const bjNow = () => G.foes.find(f => f.id === 'bjarki'), onCoals = x => x > COALS[0] && x < COALS[1];
function resetDream() { Object.assign(DREAM, { motes: [], heap: null, flakes: [], in: 0, dream: 0, fury: 0, lit: -1, toll: 0, tolls: 0, hits: 0, den: null }); }
/* пепел летит по дуге из одного места в другое. to — куда, каждый кадр заново: цель может двигаться */
function ashTo(x, y, to, n, o = {}) {
  const w = o.w ?? 40, h = o.h ?? 50, r = o.r ?? 8, A = o.arc || [20, 90];
  for (let i = 0; i < n && DREAM.motes.length < 300; i++) DREAM.motes.push({ x: x + rnd(-w, w), y: y - rnd(0, h), to, tx: rnd(-r, r), ty: rnd(-r, r), bx: rnd(-46, 46), by: -rnd(A[0], A[1]), t: -rnd(0, o.spread ?? .7), T: rnd(.7, 1.2) * (o.T || 1), hot: Math.random() < (o.fire ?? .34), s: Math.random() < .35 ? 2 : 1, q: 3 + Math.random() * 4 | 0 });
}
const moteAt = (m, u) => { const [bx, by] = m.B, k = u * u * (1.5 - .5 * u), i = 1 - k, cx = (m.x + bx) / 2 + m.bx, cy = Math.min(m.y, by) + m.by; return [i * i * m.x + 2 * i * k * cx + k * k * (bx + m.tx), i * i * m.y + 2 * i * k * cy + k * k * (by + m.ty)]; };
/* облако пепла: то, что было зверем, оседает на пол */
function ashBurst(x, y, n, w, h, dir = 0, v = 60) { for (let i = 0; i < n; i++) part(x + rnd(-w, w), y - rnd(0, h), rnd(-v, v) + dir * rnd(10, v * 1.4), rnd(-v * .9, 14), rnd(.5, 1.5), pick(Math.random() < .3 ? C.ember : HOLM.ash), { g: Math.random() < .4 ? 130 : 20, drag: 1.8, glow: Math.random() < .26, floor: false, s: Math.random() < .4 ? 2 : 1 }); }

/* ---------- угли из очага ---------- */
const coalLump = i => made('coal' + i, () => { const b = new Buf(15, 15), E = HOLM.ember, c = 7; for (let y = 0; y < 15; y++) for (let x = 0; x < 15; x++) { const a = Math.atan2(y - c, x - c), r = 4.6 + (vnoise(a * 1.3 + 9, i, 5101) - .5) * 3.4, d = Math.hypot(x - c, y - c); if (d > r) continue; const n = vnoise(x / 2.4, y / 2.4, 5102 + i), l = (c - y + c - x) * .12; b.set(x, y, n > .46 && n < .62 ? E[3 + (n > .54 ? 1 : 0)] : HOLM.burnt[clamp(Math.round(1.4 + l + n * 1.6), 0, HOLM.burnt.length - 1)]); } b.outline(rgb(120, 40, 12, 200)); return b; });
HURL.coal = {
  r: 5, burn: 1, hit: { dmg: 17, stam: 18, push: 70, cut: 60, hot: .8 }, light: '#e07a34', lit: .6, halo: .16, art: h => spunArt(Object.assign(h, { buf: coalLump(h.i % 4) }), h.a),
  trail: h => { if (Math.random() < .6) part(h.x - Math.sign(h.vx) * 3, h.y, rnd(-14, 14), rnd(-24, 12), rnd(.2, .5), pick(Math.random() < .6 ? C.ember : HOLM.ash), { glow: true, g: 60, floor: false }); },
  land: h => { const g = hurlBed(h); snd('sizzle', h.x, .6); snd('stone', h.x, .3); FX.embers(h.x, g - 4, 8, 80); FX.dust(h.x, 4, 8, 40); if (!h.met && !G.patches.some(q => Math.abs(q.x - h.x) < 20 && q.t < 1.4)) G.patches.push({ x: h.x, t: .9, a: 0, foul: true, dim: true, h: -g }); },
};
const throwCoal = (src, x, y, to, T) => { to = clamp(to, ARENA.x0 + 10, ARENA.x1 - 10); const g = 640; G.hurls.push({ kind: 'coal', x, y, vx: (to - x) / T, vy: (ground(to) - 4 - y) / T - g * T / 2, g, t: 0, a: rnd(6), va: rnd(-9, 9), src, aim: to, T, i: Math.random() * 4 | 0 }); };
/* горсть углей: aim — вокруг какого места, wide — на какую ширину */
function flingCoals(src, x, y, n, aim, wide, T = .86) { snd('flame', x, .5); FX.embers(x, y, 10, 120); for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) - .5 : 0; throwCoal(src, x + rnd(-6, 6), y + rnd(-6, 6), aim + u * wide + rnd(-7, 7), T + Math.abs(u) * .22 + rnd(0, .06)); } }

/* ---------- движения, которых ещё не было ---------- */
{
  const Z = BI_SEAT, bj = (n, a) => { ANIM[n] = a.map(([t, p, e]) => [t, pose({ ...BI_FACE, ...p }), ...(e ? [e] : [])]); ANIM[n].ch = [...CH, ...Object.keys(BI_FACE)]; };
  /* не просыпаясь, отмахнулся свободной рукой: занёс её за ухо, шлёпнул, уронил на колено */
  bj('bjSwat', [[0, Z], [.2, { ...Z, ln: -4, hdx: -1, nod: -10, jaw: .2, brow: .9, bx: 1, by: -4, bb: -5, op2: 1 }], [.42, { ...Z, ln: -5.4, hdx: -1.4, nod: -14, jaw: .5, brow: 1, bx: -5, by: -11, bb: -5, op2: 1, up2: 1 }], [.52, { ...Z, ln: 6, hdx: 1.6, hdy: 1, nod: 6, jaw: .6, brow: -.6, tw: -.5, bx: 17, by: -1, bb: 1, op2: 1, up2: .8 }, whip], [.62, { ...Z, ln: 8, hdx: 1.8, hdy: 1.6, nod: 14, jaw: .3, brow: -.4, tw: -.5, bx: 13, by: 11, bb: 3, op2: 1, up2: .4 }, easeOut], [.94, { ...Z, ln: 2, hdx: .6, hdy: 1, nod: 2, jaw: .2, brow: .2, bx: 9, by: 12, bb: 4, op2: .6 }], [1.34, Z]]);
  /* сидит на полу и спит, обняв древко */
  { const R = ANIM.bjEnd[ANIM.bjEnd.length - 1][1]; bj('bjRest', [[0, R], [1.5, { ...R, ln: R.ln - 1.6, hdy: R.hdy - .7, nod: R.nod - 7, jaw: .55, ay: R.ay - .4, by: R.by - .4 }], [1.9, { ...R, ln: R.ln - 1.5, hdy: R.hdy - .6, nod: R.nod - 6, jaw: .45, ay: R.ay - .4, by: R.by - .4 }], [2.8, { ...R, ln: R.ln + .5, hdy: R.hdy + .2, nod: R.nod + 1.6, jaw: .1 }], [3.6, R]]); }
  /* зевает посреди боя: рот не слушается, глаза закрылись, свободная рука тянется к потолку */
  { const I = BI_IDLE; bj('bjYawn', [[0, I], [.4, { ...I, ln: 3, hdx: 1, nod: -2, jaw: .2, brow: .6, lid: .6, two: .3, bx: 6, by: 4, bb: 3 }], [.9, { ...I, ln: -5, hx: -1.4, hy: 2, hdx: -1.4, hdy: -.4, nod: -22, jaw: 1, brow: 1, lid: 0, two: 0, ax: -11, ay: 7, wa: 168, bx: 8, by: -13, bb: -4, op2: 1, up2: .3 }], [1.5, { ...I, ln: -7, hx: -1.8, hy: 1.6, hdx: -1.8, hdy: -.6, nod: -27, jaw: 1, brow: 1, lid: 0, two: 0, ax: -11, ay: 7, wa: 170, bx: 7, by: -15, bb: -4, op2: 1, up2: .3 }], [1.9, { ...I, ln: 4, hdx: 1.2, hdy: 1, nod: 10, jaw: .2, brow: .6, lid: 0, two: .2, bx: 8, by: 6, bb: 5, op2: .3 }], [2.1, { ...I, ln: 8, hdx: 1.8, hdy: 1.8, nod: 14, jaw: 0, brow: 1, lid: 1, two: .8 }, easeOut], [2.4, I]]); }

  const ur = (n, a) => { a.ch = WCH; ANIM[n] = a; }, up = o => ({ ...UR_UP, ...o }), low = o => ({ ...UR_LOW, ...o }), sq = u => u * u, fall = u => Math.pow(u, 1.8);
  /* встал на дыбы и сразу пошёл бить: два движения одним куском */
  ur('urRear', [...ANIM.urStand.slice(0, -1), ...ANIM.urMaul.map(([t, p, e]) => e ? [t + .64, p, e] : [t + .64, p])]);
  /* по одному удару с дыбов: ближняя лапа, дальняя, обе. После удара он снова нависает */
  ur('urPawA', [[0, UR_UP], WK(.2, up({ px: 1, cx: -16, cy: -19.6, na: -58, hd: 4, jaw: .4, f1x: -11, f1y: -43, f1p: -2, f2x: 4, f2y: -29 })), WK(.34, up({ px: 1, cx: -15.4, cy: -19.4, na: -56, hd: 2, jaw: .6, f1x: -12, f1y: -43, f1p: -2.1, f2x: 4, f2y: -29 })), WK(.42, up({ px: 3, cx: -10, cy: -17.6, na: -34, hd: 6, jaw: .9, f1x: 12, f1y: -39, f1p: -1, f2x: 0, f2y: -28, h1x: 2 }), sq), WK(.48, up({ px: 4, cx: -6.4, cy: -15, na: -22, hd: 10, jaw: .8, f1x: 16, f1y: -20, f1p: .1, f2x: -3, f2y: -30, h1x: 4 }), linear), WK(.58, up({ px: 4, cx: -6.4, cy: -14, na: -20, hd: 14, jaw: .5, f1x: 11, f1y: -9, f1p: 1, f2x: -4, f2y: -30, h1x: 4 }), easeOut), [.98, UR_UP]]);
  ur('urPawB', [[0, UR_UP], WK(.2, up({ px: 1, cx: -14, cy: -19.4, na: -54, hd: 4, jaw: .5, f1x: 2, f1y: -25, f2x: -9, f2y: -43, f2p: -2 })), WK(.32, up({ px: 1, cx: -13.6, cy: -19.4, na: -54, hd: 3, jaw: .6, f1x: 2, f1y: -25, f2x: -11, f2y: -45, f2p: -2.1 })), WK(.4, up({ px: 3, cx: -8, cy: -17, na: -32, hd: 6, jaw: .9, f1x: 0, f1y: -26, f2x: 13, f2y: -40, f2p: -1, h2x: 5 }), sq), WK(.46, up({ px: 4, cx: -5, cy: -15, na: -22, hd: 10, jaw: .8, f1x: -2, f1y: -27, f2x: 18, f2y: -22, f2p: 0, h2x: 7 }), linear), WK(.56, up({ px: 4, cx: -5, cy: -14, na: -20, hd: 14, jaw: .5, f1x: -3, f1y: -28, f2x: 14, f2y: -11, f2p: .9, h2x: 7 }), easeOut), [.98, UR_UP]]);
  ur('urPawC', [[0, UR_UP], WK(.3, up({ px: 0, cx: -14, cy: -20.6, py: -3.2, na: -62, hd: -14, jaw: 1, hk: 1.1, ear: 1, f1x: -4, f1y: -47, f1p: -2, f2x: 0, f2y: -50, f2p: -2 })), WK(.48, up({ px: 0, cx: -14.4, cy: -20.8, py: -3.2, na: -64, hd: -16, jaw: 1, hk: 1.1, ear: 1, f1x: -6, f1y: -48, f1p: -2, f2x: -2, f2y: -51, f2p: -2 })), WK(.62, { px: 3, py: -2, cx: 4, cy: -1, arch: .7, na: 22, nl: 1, hd: 12, jaw: .8, hk: 1, ear: 1, f1x: 11, f1p: .1, f2x: 13, f2p: .1, h1p: .5, h2x: 3, h2p: .4 }, fall), WK(.76, { px: 3, py: .4, cx: 4, cy: 3, arch: 1, na: 32, hd: 18, jaw: .4, hk: .9, ear: 1, f1x: 11, f2x: 13, h1p: .3, h2x: 3, h2p: .2 }, easeOut), WK(1, low({ cx: 1, cy: 0, na: 22, f1x: 5, f2x: 6 })), [1.42, UR_UP]]);
}
/* медведь ярости крупнее того, что снился: тот же пепел, глаза краснее */
UR.fury = { ...UR.ash, k: 2.75, eye: hex('#ff8a4a') }; LIT.add(UR.fury.eye);

/* ---------- медведь ---------- */
/* rakes — когда за какими лапами остаётся след когтей: 1 — ближняя, 2 — дальняя; wakes — насколько этот удар будит хозяина, если пришёлся по креслу */
const URB = {
  swipe: { anim: 'urSwipe', glint: .2, from: .5, to: .62, lo: 0, hi: 90, dmg: 33, stam: 38, push: 150, cut: 58, reach: 72, dash: [[.44, .58, 240]], next: .67, rakes: [[.49, .66, 1]], rest: [.35, .8] },
  hook: { anim: 'urHook', glint: .14, from: .35, to: .47, lo: 0, hi: 90, dmg: 33, stam: 38, push: 170, cut: -46, lock: .24, reach: 72, dash: [[.3, .44, 200]], rakes: [[.32, .52, 2]], rest: [.5, 1] },
  bite: { anim: 'urBite', glint: .2, from: .46, to: .58, lo: 16, hi: 112, dmg: 39, stam: 36, push: 120, cut: 10, thrust: true, reach: 98, dash: [[.42, .54, 270]], wakes: 22, cues: [[.55, f => snd('chomp', f.x + f.face * 90, 1.1)]], rest: [.45, .95] },
  slam: { anim: 'urSlam', glint: .44, from: .95, to: 1.06, lo: -6, hi: 98, dmg: 46, stam: 52, push: 190, cut: 76, unblock: true, fell: true, heavy: true, reach: 70, wakes: 44, dash: [[.86, .99, 210]], cues: [[.98, f => { const x = f.x + f.face * 58; slamAt(f, x, 1.2, 14); ashBurst(x, ground(x), 26, 26, 14, 0, 90); }]], rest: [.6, 1.1], growl: .7 },
  /* на дыбах: правой, левой, обеими — и между ударами шагает вперёд */
  rear: { anim: 'urRear', glint: .8, hits: [{ from: 1.05, to: 1.14, hi: 66 }, { from: 1.49, to: 1.58, hi: 78, cut: 50 }, { from: 2.23, to: 2.35, hi: 104, k: 1.4, fell: true, cut: 76 }], lo: -8, hi: 72, dmg: 32, stam: 34, push: 110, cut: 58, reach: 54, lock: 2, wakes: 26, dash: [[.98, 1.12, 230], [1.42, 1.56, 260], [2.1, 2.28, 280]], rakes: [[1.04, 1.2, 1], [1.48, 1.64, 2]], cues: [[1.24, f => f.wink()], [1.92, f => f.wink()], [2.28, f => { const x = f.x + f.face * 62; slamAt(f, x, 1.3, 18); ashBurst(x, ground(x), 30, 28, 16, 0, 100); }]], rest: [.7, 1.2], growl: 1 },
  shake: { anim: 'urShake', glint: .42, from: 9, to: 9, lo: 0, hi: 0, dmg: 0, mute: true, lock: .3, cues: [[.76, f => f.shower(1)], [.96, f => f.shower(-1)]], rest: [.5, 1], growl: .6 },
};
/* удары из-за спины хозяина */
const URK = {
  A: { anim: 'urPawA', glint: .1, from: .4, to: .51, lo: -8, hi: 82, dmg: 27, stam: 30, push: 140, cut: 58, lock: 0, rakes: [[.4, .58, 1]], cues: [[.5, f => f.pat(56, .6)]] },
  B: { anim: 'urPawB', glint: .1, from: .38, to: .49, lo: -8, hi: 88, dmg: 27, stam: 30, push: 140, cut: 50, lock: 0, rakes: [[.38, .56, 2]], cues: [[.48, f => f.pat(62, .6)]] },
  C: { anim: 'urPawC', glint: .16, from: .57, to: .69, lo: -12, hi: 104, dmg: 39, stam: 46, push: 190, cut: 76, fell: true, heavy: true, lock: 0, cues: [[.61, f => { f.pat(60, 1.1); f.pat(24, .5); }]] },
};
class AshBear extends Champion {
  constructor(f, x, o = {}, dims = [226, 184, 92, 172]) {
    super('ashbear', x, null, Object.assign({ boss: false, huge: true, heavyBody: true, noname: true, aware: true, bar: 0, souls: 0, mate: f, type: 'dreambear', voice: 'bearN', hpMax: 1e5, poiseMax: 116, regen: 3, r: 32, mid: 36, tall: 82, pad: 56, gore: C.ember, recoilT: 1.2, state: 'void', under: true, apart: true, fell: undefined }, o), dims);
    Object.assign(this, { look: 'ash', slow: 1.5, form: 0, heat: .4, claws: [[], []], raking: 0, back: 0, gap: 96, eye: 0 }, o); this.k = UR[this.look].k; this.cyc = v => cycBear(v, this.k);
  }
  stunned() { return false; } rouse() { } shownBar() { return false; } awake() { return this.form > .5; }
  /* пока не собрался и пока рассыпается, бить нечего */
  solid() { return !this.kin && !['void', 'sag'].includes(this.state) && !(this.state === 'form' && this.t < .7); }
  immune() { return !this.solid() || this.state === 'roar'; }
  set(s) { super.set(s); this.raking = 0; }
  wink(red) { const q = this.spark(this.atk || {}); FX.glint(q[0], q[1], red); (this.gl = G.glints[G.glints.length - 1]).big = true; }
  /* блик держится на лапе, пока она идёт на замах */
  stick() { const q = this.gl; if (!q) return; if (!G.glints.includes(q)) { this.gl = null; return; } const p = this.spark(this.atk || {}); q.x = p[0]; q.y = p[1]; }
  spark(a) { const n = (a || this.atk || {}).anim, q = this.pawAt && (n === 'urHook' || n === 'urPawB' ? this.pawAt[1] : n === 'urBite' ? this.tip : this.pawAt[0]) || [this.ox, this.oy - 60]; return [this.wx(q[0]), Math.min(this.wy(q[1]), this.y - 10)]; }
  strike(dt, d) { const g = this.g1; super.strike(dt, d); if (this.g1 && !g) this.gl = G.glints[G.glints.length - 1]; this.stick(); }
  /* из него сыплются угли: горсть вперёд, горсть назад */
  shower(d) { const y = this.y - 74, x = this.x; shake(1.6); snd('ashOut', x, .8); ashBurst(x, this.y - 40, 26, 34, 40, 0, 110); flingCoals(this.mate, x, y, 3, d > 0 ? P.x + P.vx * .3 : (P.x + x) / 2, d > 0 ? 92 : 130, .9); }
  pat(off, k) { const x = this.x + this.face * off; if (k > 1) slamAt(this, x, k, 14); else { snd('stompB', x, .9); shake(1.6); FX.dust(x, 8, 14, 60); } ashBurst(x, ground(x), Math.round(18 * k), 20, 12, 0, 80); }
  hurt(o) {
    if (this.kin || !this.solid()) return 'none'; if (this.state === 'roar') return 'immune'; const n = Math.max(1, Math.round(o.dmg * .35)), f = this.mate;
    this.hp -= n; this.flash = FLASH; this.jolt(o.dir, .16 + (o.w || 1) * .16, o.cut); this.poise -= o.poise; ashBurst(this.x - o.dir * 14, this.y - 26, 8, 14, 22, o.dir, 80); f.dreamt(n);
    if (!G.seen.dreambear && ++DREAM.hits > 4) { G.seen.dreambear = 1; hint('Он из пепла: соберётся снова', 'Буди того, кому он снится.', 5); }
    if (this.poise <= 0) this.crumble(6.4); else if (this.state === 'idle') this.cool -= .1; return 'hit';
  }
  /* отбитая лапа рассыпается до плеча: два отбива подряд — и медведя нет */
  parried() { this.plan = []; this.lift = 0; if (this.kin) { this.thrown(); return; } this.poise -= 62; ashBurst(this.x + this.face * 50, this.y - 40, 26, 18, 30, this.face, 90); if (this.poise <= 0) this.crumble(6.4); else { this.set('recoil'); this.vx = -this.face * 120; snd('bearG', this.x, 1.2); FX.dust(this.x, 10, 20, 60); } }
  checkPoise() { if (this.poise <= 0 && this.solid()) this.crumble(6.4); }
  /* осыпался в кучу. T — сколько секунд собирается заново */
  crumble(T, say = 'Рассыпался') {
    if (this.state === 'sag' || this.state === 'void') { this.back = Math.max(this.back, T); return; } this.plan = []; this.vx = 0; this.poise = this.poiseMax; this.set('sag'); this.back = T; snd('ashDrop', this.x, 1.3); snd('bearN', this.x, .5); shake(3); G.waves = G.waves.filter(w => w.hot); if (say) FX.text(this.x, this.y - 96, say, C.gold[2]);
  }
  /* где собираться: в очаге, подальше от героя */
  place() { const L = [3640, 3700, 3748, 3590], ok = L.filter(x => Math.abs(x - P.x) > 104); return ok.length ? ok.reduce((a, x) => Math.abs(x - 3700) < Math.abs(a - 3700) ? x : a) : P.x > 3680 ? 3590 : 3760; }
  gather(x = this.place(), t = 0) { this.x = x; this.y = ground(x); this.under = this.apart = false; this.form = 0; this.poise = this.poiseMax; this.face = this.toP(); this.set('form'); this.t = t; this.pf = undefined; snd('ashGather', x, 1.3); DREAM.heap = null; }
  choose(d) {
    const p = Math.random(), L = [], add = (w, a, ...n) => L.push([a, w, n]), S = URB, guard = BJSEAT - P.x < 110;
    if (d < 72) { add(3.2, S.swipe, ...(p < .6 ? [S.hook] : [])); add(1.5, S.slam); add(1.4, S.rear); add(.9, S.bite); add(guard ? 3.2 : .7, 'paw'); }
    else if (d < 122) { add(2.6, S.bite); add(2.4, S.swipe, ...(p < .7 ? [S.hook] : [])); add(1.8, S.slam); add(1.6, S.rear); add(guard ? 3.2 : .9, 'paw'); }
    else if (d < 190) { add(3, 'paw'); add(1.8, S.shake); add(1.2, S.bite); if (guard) add(2.4, 'paw'); }
    else { add(3, 'paw'); add(2.4, S.shake); }
    const q = this.draw1(L); return [q[0], ...q[2]];
  }
  after(a) { super.after(a); if (this.kin) { this.cool = 0; return; } this.gap = rnd(84, 118); }
  mark(...L) { while (this.cue < L.length && this.t >= L[this.cue][0]) { const f = L[this.cue++][1], s = this.state; f(); if (this.state !== s) return; } }
  /* не дальше кресла: там спит хозяин */
  bounds(x) { return this.kin ? x : clamp(x, ARENA.x0 + this.pad, BJSEAT - 104); }
  update(dt) {
    if (this.kin) { this.follow(dt); return; } super.update(dt); const s = this.state, f = this.mate; this.heat = lerp(this.heat, .25 + DREAM.in * .75, 1 - Math.exp(-6 * dt));
    if (['idle', 'atk', 'recoil', 'back', 'paw', 'rush', 'skid', 'roar'].includes(s)) { const to = lerp(.8, 1, clamp(this.poise / this.poiseMax, 0, 1)); this.form += (to - this.form) * (1 - Math.exp(-5 * dt)); this.shed(dt, 1.2); }
    /* удар пришёлся по креслу */
    if (s === 'atk' && this.atk.wakes && f.seated && !this.knocked) { const a = this.atk, t = this.t; for (const h of a.hits || [a]) if (t >= h.from && t <= h.to && this.x + this.face * (h.hi ?? a.hi) > BJSEAT - 22) { this.knocked = true; f.nudgedBy(a.wakes); break; } }
    if (s !== 'atk') this.knocked = false;
    const R = s === 'atk' && this.atk.rakes && this.atk.rakes.filter(q => this.t > q[0] && this.t < q[1]); this.raking = R && R.length ? R.reduce((a, q) => a | q[2], 0) : 0;
  }
  act(s, dt, d) {
    const F = this.face, f = this.mate;
    if (s === 'void') { this.vx = 0; this.form = 0; if (!f.seated || f.state === 'omen') return; this.back -= dt * f.brv; if (this.back < 1 && DREAM.heap && Math.random() < dt * 60) { const h = DREAM.heap; part(h.x + rnd(-40, 40), ground(h.x) - rnd(2, 12), rnd(-10, 10), rnd(-60, -14), rnd(.4, .9), pick(Math.random() < .4 ? C.ember : HOLM.ash), { g: -20, glow: Math.random() < .4, floor: false }); } if (this.back <= 0 && P.state !== 'die') { const x = this.place(), h = DREAM.heap; if (h && Math.abs(h.x - x) > 30) ashTo(h.x, ground(h.x) - 4, () => [this.x, this.y - 30], 50, { w: 44, h: 10, arc: [30, 90], spread: .3, T: .7, r: 26 }); this.gather(x); } }
    else if (s === 'form') { this.vx = 0; this.form = smooth(clamp(this.t / 1.05, 0, 1)); if (this.t < .9 && Math.random() < dt * 70) { const a = rnd(-1, 1); part(this.x + a * 70, this.y - rnd(0, 40), -a * 90, rnd(-40, 0), .6, pick(Math.random() < .4 ? C.ember : HOLM.ash), { g: 0, drag: .6, glow: Math.random() < .4, floor: false }); } this.mark([.84, () => { snd('bearG', this.x, 1.1); shake(1.6); FX.dust(this.x, 10, 26, 60); }], [1.24, () => { this.cool = rnd(.2, .5); this.set('idle'); }]); }
    else if (s === 'sag') { this.vx *= Math.exp(-6 * dt); this.form = 1 - smooth(clamp((this.t - .26) / .8, 0, 1)); if (Math.random() < dt * 60) ashBurst(this.x, this.y - 10, 3, 40, 50, 0, 40); this.mark([.42, () => { if (this.back < 50) DREAM.heap = { x: this.x, t: 0 }; }], [1.1, () => { this.set('void'); this.under = this.apart = true; }]); }
    else if (s === 'roar') { this.vx = 0; this.mark([.12, () => snd('sniff', this.x, .6)], [.62, () => { snd('bearN', this.x, 1.5); shake(6); kick(0, 4); FX.ring(this.x + F * 30, this.y - 110, 130, '#ffb060', .5, .8); lamp(this.x, this.y - 70, 170, '#ff9a4a', .3); ashBurst(this.x, this.y - 40, 40, 40, 90, 0, 90); if (d < 100) P.vx = this.toP() * 240; }], [2.1, () => { this.cool = .35; this.set('idle'); }]); }
    /* пятится, не сводя глаз: сейчас бросится */
    else if (s === 'back') { this.face = this.toP(); this.vx = lerp(this.vx, -this.face * 168, 1 - Math.exp(-7 * dt)); this.mark([.05, () => { snd('bearG', this.x, 1); FX.dust(this.x + F * 30, 8, 14, 50); }]); if (d > 184 || this.t > 1.05 || this.x < ARENA.x0 + this.pad + 4 || P.state === 'die') this.set('paw'); }
    else if (s === 'paw') { this.vx *= Math.exp(-8 * dt); if (this.t < .7) this.face = this.toP(); this.mark([.38, () => { snd('grind', this.x + F * 30, .7); FX.dust(this.x + F * 20, 8, 12, 60); }], [.5, () => { const q = this.head ? [this.wx(this.head[0]), this.wy(this.head[1])] : [this.x, this.y - 60]; FX.glint(q[0], q[1], true); G.glints[G.glints.length - 1].big = true; }], [.72, () => { snd('grind', this.x + F * 30, .8); FX.dust(this.x + F * 20, 9, 12, 70); snd('bearG', this.x, 1.3); }], [.94, () => { this.set('rush'); this.hitP = false; this.from = this.x; }]); }
    else if (s === 'rush') this.charge(dt, d);
    else if (s === 'skid') { this.vx *= Math.exp(-5 * dt); if (Math.random() < dt * 40) FX.dust(this.x + F * 34, 1, 10, 40); this.mark([.7, () => { this.cool = rnd(.5, .95); this.set('idle'); }]); }
    else if (s === 'idle') this.stalk(dt, d);
  }
  /* ходит вокруг и бьёт на выдохе. Герой у кресла — бросает всё и мчится туда */
  stalk(dt, d) {
    if (P.state === 'die') { this.vx *= .9; return; } if (d > 14) this.face = this.toP(); const F = this.face, f = this.mate, guard = BJSEAT - P.x < 120, near = this.cool > 0 && !guard ? this.gap : 76, v = guard && d > 130 ? 200 : d > 200 ? 130 : 56;
    this.vx = lerp(this.vx, d > near + 8 ? F * v : d < near - 32 && this.cool > .3 ? -F * 44 : 0, 1 - Math.exp(-(v > 100 ? 7 : 4.6) * dt)); if (this.cool > 0 || P.state === 'downed' || P.state === 'drink' && this.cool > -.2) return;
    const out = f.br > .4 && f.br < .8; if ((out || d < 68 || this.cool < (guard ? -.35 : -1)) && (d < 200 || this.cool < -.5)) { const L = this.choose(d); if (L[0] === 'paw') { this.set(d < 132 ? 'back' : 'paw'); this.last = 'paw'; } else this.begin(...L); snd('bearG', this.x, .7); }
  }
  /* бросок: бежит туда, где был герой, и дальше. Увернулся у кресла — медведь влетает в хозяина */
  charge(dt, d) {
    const F = this.face, run = Math.abs(this.x - this.from); this.vx = lerp(this.vx, F * 350, 1 - Math.exp(-11 * dt)); if (Math.floor(run / 34) !== Math.floor((run - Math.abs(this.vx) * dt) / 34)) { snd('stompB', this.x, .8); shake(1.4); FX.dust(this.x - F * 20, 6, 18, 60); }
    if (!this.hitP && d < 50 && P.y > this.y - 70) { const r = strikePlayer({ dmg: 40, stam: 60, x: this.x - F * 20, push: 250, unblock: true, fell: true, cut: -26, src: this }); if (r === 'hit' || r === 'broken') { this.hitP = true; this.stopAt = this.t + .16; } else if (r === 'block') { this.hitP = true; this.stopAt = this.t + .05; } }
    if (this.mate.seated && F > 0 && this.x > BJSEAT - 107 && !(this.stopAt > 0)) { this.crash(); return; } const past = (this.x - P.x) * F; if (this.stopAt > 0 && this.t > this.stopAt || past > 110 && !(F > 0 && BJSEAT - this.x < 230) || this.t > 1.5 || F < 0 && this.x < ARENA.x0 + this.pad + 8 || F > 0 && !this.mate.seated && this.x > ARENA.x1 - 70) { this.stopAt = 0; this.set('skid'); snd('grind', this.x, .7); }
  }
  crash() { this.stopAt = 0; const x = BJSEAT - 26; shake(9); kick(7, 4); freeze(.1); snd('slam', x, 1.3); snd('crack', x, 1.1); snd('hitBig', x, .8); FX.stone(x, ground(x) - 24, 16, 150); FX.dust(x, 20, 26, 90); FX.ring(x, ground(x) - 40, 70, '#ffd9a0', .3); ashBurst(this.x + 50, this.y, 60, 40, 80, 0, 150); this.mate.nudgedBy(72, true); this.crumble(6.8, ''); this.form = .7; }

  /* ---- за спиной хозяина ---- */
  ready() { return this.kin && this.form > .6 && (this.state === 'idle' || this.state === 'atk' && this.t > .7); }
  lair() { const f = this.mate; return f.x - f.face * 22; }
  blow(a, x, face) { this.plan = []; this.atk = a; this.last = a; this.set('atk'); this.swept = new Set(); this.wait = 0; this.face = face; this.x0 = this.x; this.x1 = x; this.at = (a.hits || [a])[0].from; }
  cancel() { if (this.kin && this.state === 'atk' && this.t < this.at) this.set('idle'); }
  thrown() { this.set('thrown'); this.vx = 0; snd('bearG', this.x, 1.3); ashBurst(this.x + this.face * 40, this.y - 70, 40, 24, 50, -this.face, 120); FX.text(this.x, this.y - 150, 'Лапа отбита', C.gold[2]); const f = this.mate; if (!f.dead && !f.immune()) { f.poise -= 34; f.checkPoise(); } }
  /* развеять: колокол, конец боя */
  scatter(T = 9) { if (this.state === 'void') { this.back = Math.max(this.back, T); return; } this.plan = []; this.set('out'); this.back = T; snd('ashDrop', this.x, 1.3); ashBurst(this.x, this.y - 20, 70, 44, 120, 0, 90); }
  /* бежит по следам хозяина */
  trample(x, face) { this.set('run'); this.x = x; this.face = face; this.hitP = false; this.from = x; snd('bearG', x, 1.1); }
  follow(dt) {
    const f = this.mate, F = f.face, s = this.state, ease = k => 1 - Math.exp(-k * dt); this.t += dt * (s === 'atk' ? 1.05 : 1); this.eye = 1; this.heat = lerp(this.heat, s === 'atk' ? 1 : .55 + .2 * Math.sin(G.t * 2.4), ease(6)); this.vx = 0; const x0 = this.x, down = f.state === 'kneel' || f.state === 'reel' || f.state === 'yawn';
    if (s === 'form') { this.x = this.lair(); this.face = F; this.form = smooth(clamp(this.t / 1.1, 0, 1)); if (this.t > 1.24) this.set(this.first ? 'roar' : 'idle'); }
    else if (s === 'roar') { this.x = lerp(this.x, this.lair(), ease(6)); this.form = 1; if (this.t > 2.1) { this.first = false; this.set('idle'); } }
    else if (s === 'idle') { this.x = lerp(this.x, this.lair(), ease(9)); this.face = F; this.form += ((down ? .56 : 1) - this.form) * ease(4); }
    else if (s === 'atk') { const u = this.t / this.at; this.x = u < 1 ? lerp(this.x0, this.x1, smooth(clamp((u - .12) / .8, 0, 1))) : this.x; this.strike(dt * 0, this.dist()); if (this.state !== 'atk') return; if (this.t > this.at + .26) this.x = lerp(this.x, this.lair(), ease(5)); }
    else if (s === 'thrown') { this.x = lerp(this.x, this.lair() - F * 16, ease(6)); this.form = lerp(this.form, .5, ease(5)); if (this.t > 1.1) this.set('idle'); }
    else if (s === 'run') { this.x += this.face * 350 * dt; this.vx = this.face * 350; const run = Math.abs(this.x - this.from); if (!this.hitP && Math.abs(P.x - this.x) < 48 && P.y > this.y - 80) { const r = strikePlayer({ dmg: 36, stam: 60, x: this.x - this.face * 20, push: 230, unblock: true, fell: true, cut: -26, src: this }); if (r === 'hit' || r === 'broken' || r === 'block') this.hitP = true; } if (Math.floor(run / 34) !== Math.floor((run - 350 * dt) / 34)) { snd('stompB', this.x, .8); shake(1.2); FX.dust(this.x, 5, 18, 60); } if (this.t > .5) this.form = 1 - clamp((this.t - .5) / .3, 0, 1); if (this.t > .8 || this.x < ARENA.x0 + 20 || this.x > ARENA.x1 - 20) { ashBurst(this.x, this.y - 10, 50, 40, 60, this.face, 100); this.set('void'); this.back = .5; this.apart = true; } }
    else if (s === 'out') { this.form = 1 - smooth(clamp(this.t / .7, 0, 1)); if (this.t > .8) { this.set('void'); this.apart = true; } }
    else if (s === 'void') { this.form = 0; this.x = this.lair(); if (!f.dead && !down && f.state !== 'recoil' && (this.back -= dt) <= 0) { this.apart = false; this.x = this.lair(); this.face = F; this.pf = undefined; this.set('form'); snd('ashGather', this.x, 1); } }
    this.vx = this.vx || (this.x - x0) / dt * .3; this.ph += Math.abs(this.x - x0) * TAU / this.cyc(this.vx) * (Math.sign(this.x - x0) === this.face ? 1 : -1); const deep = s === 'run' || s === 'atk' && this.atk === URK.C && this.t > .44 && this.t < 1.06 ? 0 : 20; this.dip = lerp(this.dip ?? 20, deep, ease(deep ? 7 : 16)); this.y = ground(this.x) + this.dip + Math.min(0, f.lift) * .7; this.stick(); const R = s === 'atk' && this.atk.rakes && this.atk.rakes.filter(q => this.t > q[0] && this.t < q[1]); this.raking = R && R.length ? R.reduce((a, q) => a | q[2], 0) : 0;
    if (this.form > .3) this.shed(dt, 2);
  }
  draw() {
    const s = this.state, t = this.t; let p, key = s, act = null; if (this.form <= .01) { if (!this.blank) { this.blank = true; this.buf.clear().canvas(this.cv); this.cut = 0; } this.eyes = []; return; } this.blank = false;
    if (s === 'atk') { act = this.atk.anim; p = sample(act, t); key += act; } else if (s === 'form') p = this.kin ? { ...UR_UP } : sample('urForm', t); else if (s === 'sag') p = sample('urSag', t); else if (s === 'roar') p = this.kin ? { ...sample('urRoar', clamp(t + .5, .56, 2.1)) } : sample('urRoar', t); else if (s === 'recoil') p = sample('urHurt', t * .5); else if (s === 'paw') p = sample('urPaw', t); else if (s === 'skid') p = sample('urSkid', t); else if (s === 'thrown') p = { ...UR_UP, cx: -18, cy: -20, na: -74, hd: -30, jaw: 1, f1x: -10, f1y: -40, f1p: -2, f2x: -6, f2y: -42, f2p: -2 };
    else if (s === 'rush' && t < .16) p = sample('urBolt', t); else if (s === 'rush' || s === 'run') { p = { ...UR_RUN }; bearGait(p, this.ph, this.vx, this.k); key = 'rush2'; } else { p = { ...(this.kin ? UR_UP : UR_LOW) }; if (!this.kin && Math.abs(this.vx) > 4) { bearGait(p, this.ph, this.vx, this.k); key += 'w'; } }
    const q = G.t * (this.kin ? 2.6 : 1.7), b = Math.sin(q), calm = act || s === 'sag' ? .2 : 1; p.cy += b * .6 * calm; p.na += Math.sin(q - .6) * 1.6 * calm; if (this.kin) { p.cx += Math.sin(q * .5) * .8 * calm; p.stepping = true; if (s === 'idle') { p.jaw = .3 + .2 * b; p.f1y += Math.sin(q - 1) * .8; p.f2y += Math.sin(q - 1.4) * .8; } }
    bearFrame(this, p, key, s === 'atk' ? .09 : .13); if (this.form < .4 || s === 'sag') this.eyes = [];
  }
  /* за спиной хозяина он наполовину дым: ног не видно, по краю бежит жар */
  tone(b) {
    if (!this.kin || this.state === 'run') { Bruin.prototype.tone.call(this, b); return; } const foot = b === this.low ? this.lowY : this.oy, k = 1 - this.form, up = G.ft * 34;
    b.map((c, x, y) => { const h = (foot - y) / 60, n = vnoise(x / 8, (y + up) / 11, 3411), cut = (.16 + this.dip / 60 + n * .74) * (1 - clamp((x - this.ox - 22) / 30, 0, 1)); if (h < cut) return h > cut - .035 ? GLOW[1] : 0; if (k > 0) { const e = 2.9 - k * 3.6 + (n - .5) * .9; if (h > e) return 0; if (h > e - .06) return GLOW[2]; if (h > e - .16) return GLOW[0]; } return h < cut + .16 ? mix(c, HOLM.ash[2], .5) : c; }); Actor.prototype.tone.call(this, b);
  }
  glim() { return this.form > .3 && !this.apart ? [this.x, this.y - (this.kin ? 80 : 44), this.kin ? 96 : 74, '#ff9a4a', (.3 + this.heat * .5) * this.form, .1 * this.form] : null; }
}
AshBear.prototype.simCloth = Bruin.prototype.simCloth; AshBear.prototype.shed = Bruin.prototype.shed;

/* ---------- хозяин ---------- */
const wakeAt = (f, x, k = 1) => { slamAt(f, x, 1.05 * k, 18); if (f.phase === 3) hotWave(f, x + 8 * f.face); else G.waves.push({ x: x + 8 * f.face, dir: f.face, t: .2, hot: false }); };
const BJK = {
  swat: { anim: 'bjSwat', glint: .2, from: .47, to: .6, lo: 0, hi: 68, dmg: 22, stam: 30, push: 250, cut: 24, lock: 0, rest: [0, 0] },
  /* секира вязнет в полу: пока он её тащит, можно бить самому */
  chop: { anim: 'bjChop', glint: .6, from: 1.012, to: 1.12, lo: -8, hi: 172, dmg: 51, stam: 54, push: 200, cut: 72, heavy: true, reach: 104, dash: [[.92, 1.03, 270]], hang: [.88, .4, .16, .48], smear: [.93, 1.13], cues: [[1.035, f => { wakeAt(f, f.x + f.face * 166); f.second('A', 66); }], [1.34, f => snd('creak', f.x + f.face * 150, .8)]], rest: [.2, .55] },
  low: { anim: 'bjLow', glint: .44, from: .835, to: .925, lo: -14, hi: 176, dmg: 38, stam: 42, push: 170, cut: 4, low: true, reach: 100, dash: [[.78, .9, 260]], smear: [.78, 1], cues: [[.87, f => f.rakeCoals()], [.93, f => f.second('B', 58)]], next: 1.5, rest: [.3, .7] },
  cross: { anim: 'bjCross', glint: .28, hits: [{ from: .5, to: .575, cut: -52, hi: 158 }, { from: .995, to: 1.08 }, { from: 1.755, to: 1.86, hi: 184, k: 1.45, fell: true, cut: 74 }], lo: -10, hi: 172, dmg: 34, stam: 36, push: 130, cut: 46, reach: 100, lock: 1.6, dash: [[.46, .56, 230], [.92, 1.03, 240], [1.66, 1.79, 320]], smears: [[.46, .64], [.93, 1.12], [1.69, 1.9]], cues: [[.72, warnAt()], [1.48, warnAt()], [1.785, f => { wakeAt(f, f.x + f.face * 176, 1.1); f.second('C', 46); }]], rest: [.45, .9] },
  /* отпустил древко и рвёт рукой */
  claw: { anim: 'bjClaw', glint: .18, from: .43, to: .53, lo: 0, hi: 92, dmg: 30, stam: 30, push: 130, cut: 54, reach: 62, dash: [[.35, .47, 270]], next: .72, cues: [[.45, f => f.second('A', 14)]], rest: [.2, .55] },
  ram: { anim: 'bjRam', glint: .34, from: .7, to: 1.34, lo: -26, hi: 62, dmg: 45, stam: 60, push: 250, unblock: true, fell: true, through: true, cut: -20, lock: .6, dash: [[.68, 1.32, 430]], cues: [[.68, f => { snd('bjarki', f.x, .8); if (f.phase === 3) { const x = f.x, F = f.face; later(.34, () => { if (!f.dead && f.kinB && f.kinB.ready()) f.kinB.trample(x, F); }); } }], [.86, f => FX.sparks(f.x - f.face * 70, ground(f.x) - 3, -f.face, 8)], [1.04, f => FX.sparks(f.x - f.face * 70, ground(f.x) - 3, -f.face, 8)]], rest: [.45, .85] },
  leap: { anim: 'bjLeap', glint: .44, from: 1.495, to: 1.6, lo: -10, hi: 176, dmg: 57, unblock: true, fell: true, cut: 74, heavy: true, lock: .72, leap: [.78, 1.47, 62, 118], smear: [1.4, 1.62], cues: [[1.49, f => { const x = f.x + f.face * 170; slamAt(f, x, 1.4, 24); for (const d of [-1, 1]) if (f.phase === 3) hotWave(f, x + d * 10 * f.face, d * f.face); else G.waves.push({ x: x + d * 10 * f.face, dir: d * f.face, t: .1, hot: false }); f.second('C', 10, -1); }]], rest: [.55, 1], growl: .8 },
  /* носком по очагу */
  kick: { anim: 'bjKick', glint: .26, from: .54, to: .66, lo: 0, hi: 64, dmg: 26, stam: 34, push: 260, cut: -40, lock: .4, cues: [[.58, f => f.kickCoals()]], rest: [.3, .7] },
  spin: { spin: 'bjarki', glint: .36, hits: [{ from: .82, to: .92 }, { from: .97, to: 1.07, side: -1 }, { from: 1.12, to: 1.22 }, { from: 1.27, to: 1.36, side: -1 }, { from: 1.41, to: 1.51 }, { from: 1.55, to: 1.65, side: -1 }, { from: 1.72, to: 1.9, k: 1.3, fell: true, hi: 158 }], lo: 0, hi: 128, dmg: 28, stam: 28, push: 130, cut: 4, lock: .5, dash: [[.66, 1.84, 100]], cues: [[1.9, f => f.second('C', 34)]], rest: [.2, .5] },
};
const MURMUR = ['…ещё чуть-чуть…', '…отстань…', '…пять минут…', '…рыбу не трогай…', '…я не сплю…', '…кто храпит?..', '…дует откуда-то…', '…скажи им, что я ушёл…', '…не щекочи…'];
class Bjarki extends Champion {
  constructor(x, o = {}) {
    super('bjarki', x, 'bjarki', Object.assign({ title: 'Бьярки, берсерк Хольма', fell: ['БЬЯРКИ', 'УСНУЛ'], voice: 'bjarki', hpMax: 2000, poiseMax: 170, r: 22, mid: 38, tall: 92, pad: 40, souls: 1700, eyeC: '#ffd27a', kneelT: [.42, 2.75, 3.4], recoilT: 1.24, reelT: 1.1, gore: C.blood }, o), [540, 400, 260, 320]);
    Object.assign(this, { slow: 1.2, gap: 104, heat: 0, heatTo: 0, br: .5, brv: 1, itch: 0, itchT: 9, swatT: 0, saidT: -9, barkT: -9, said: 0, bear: null, kinB: null, yawnT: 14 }, o); this.cyc = v => cycOf(v, 3.2); this.sit();
  }
  /* пока сидит в кресле: пол для него — ступень помоста */
  get seated() { return !this.dead && (['sleep', 'wait', 'omen', 'dream', 'flinch', 'nudged'].includes(this.state) || this.state === 'atk' && this.atk === BJK.swat); }
  sit() { if (this.seated) { this.floor = x => ground(x) - SEATH; this.x = BJSEAT; this.lift = -SEATH; this.face = -1; this.vx = 0; this.drop = 0; this.y = ground(BJSEAT) - SEATH; } else this.floor = null; }
  pace() { return this.state === 'atk' && !this.seated ? this.phase === 3 ? 1.07 : 1.02 : 1; }
  awake() { return !this.seated && !['last', 'rest'].includes(this.state) && !(this.state === 'wake' && this.t < .6); }
  shownBar() { return !this.dead && !['sleep', 'wait', 'omen', 'wake'].includes(this.state) || this.state === 'last' && this.t < 1.8; }
  immune() { return ['sleep', 'wait', 'omen', 'wake', 'roar', 'cast'].includes(this.state); }
  /* где блеснёт перед ударом: у секиры — на лезвии, у голой руки — на когтях, у пинка — на носке */
  spark(a) { const n = (a || this.atk || {}).anim, q = n === 'bjClaw' || n === 'bjSwat' ? this.hand2 : null; if (n === 'bjKick') return [this.x - this.face * 20, this.y - 12]; return q ? [this.wx(q[0]), this.wy(q[1])] : super.spark(a); }
  /* реплики: сонные — шёпотом и у самого кресла, бодрые — громко */
  say(s, c) { if (this.line) this.line.t = 99; FX.text(this.x + this.face * (this.seated ? 74 : 8), this.y - this.tall + (this.seated ? 24 : -18), s, c || (this.seated ? hex('#b9b2a4') : hex('#ffd9a0'))); longer(this.seated ? .5 : .9); this.line = G.floats[G.floats.length - 1]; this.barkT = G.t; }
  bark(s, gap = 10) { if (G.t - this.barkT < gap || this.dead) return; this.say(s); }
  murmur(gap = 3) { if (G.t - this.saidT < gap) return; this.saidT = G.t; this.say(MURMUR[this.said++ % MURMUR.length]); snd('mumble', this.x, .8); }

  /* ---- начало ---- */
  rouse() {
    const b = this.bear = new AshBear(this, 3700); G.foes.push(b); if (!G.taken.bjarkiMet) { G.taken.bjarkiMet = 1; this.br = .9; this.set('omen'); pSet('cast'); P.act = 'heroHark'; } else { this.set('dream'); this.br = .1; b.gather(3700, .25); AU.music('bjarki'); } saveGame();
  }
  /* храп: вдох тянет к нему искры и пепел со всего зала, выдох гонит обратно */
  breathe(dt, vol = 1) {
    const was = this.br, br = this.br = (this.br + dt * this.brv / 3.4) % 1, on = u => was < u ? br >= u : br < was && br >= u, k = vol * clamp(1.15 - Math.abs(P.x - this.x) / 520, 0, 1); if (on(.02) && k > .03) snd('snoreIn', this.x, k);
    if (on(.53)) { if (k > .03) snd('snoreOut', this.x, k); const h = this.head; if (h && vol > .5) for (let i = 0; i < 16; i++) part(this.wx(h[0]) + this.face * 9, this.wy(h[1]) + 5, this.face * rnd(30, 130), rnd(-26, 16), rnd(.6, 1.4), pick(Math.random() < .2 ? C.ember : HOLM.ash), { g: 8, drag: 1.7, glow: Math.random() < .2, floor: false }); }
    return br < .46 ? smooth(br / .46) : 1 - smooth((br - .5) / .26);
  }
  /* ---- во сне его бьют, и сон становится тоньше ---- */
  lose(n) { this.hp -= n; this.flash = FLASH; this.lastDmg = (this.dmgT > G.t - 1.4 ? this.lastDmg || 0 : 0) + n; this.dmgT = G.t; this.brv = lerp(1.5, 1, clamp((this.hp / this.hpMax - .68) / .32, 0, 1)); if (this.hp <= this.hpMax * .68) { this.hp = Math.max(1, this.hp); this.wakeUp(); } }
  dreamt(n) { if (this.seated && this.state !== 'omen') this.lose(n); }
  nudgedBy(n, big) { if (!this.seated || this.state === 'omen') return; snd('hitHard', this.x); this.jolt(1, big ? 1.4 : .7); FX.sparks(this.x - 14, this.y - 34, -1, big ? 14 : 7); FX.text(this.x + 24, this.y - 108, big ? 'Сам себя разбудил!' : 'Задел хозяина', C.gold[2]); if (big && this.state !== 'atk') this.set('flinch'); if (big) might(MIGHT.crit); this.lose(n); }
  hurt(o) {
    if (this.dead) return 'none'; if (!this.seated) { if (this.state === 'yawn') return this.yawned(o); return super.hurt(o); } if (this.immune()) return 'immune';
    const n = Math.round(o.dmg * (this.state === 'nudged' ? 1.65 : 1.35)); this.jolt(o.dir, .2 + (o.w || 1) * .2, o.cut); this.itch += o.w >= 1.4 ? 1.5 : 1; this.itchT = 0; if (this.state !== 'atk' && this.state !== 'nudged') this.set('flinch'); this.murmur(); this.lose(n); return 'hit';
  }
  parried() { if (!this.seated) { this.kinB?.cancel(); super.parried(); this.bark(pick(['Ловко.', 'Ишь.', 'Проворный.']), 9); return; } this.plan = []; this.set('nudged'); this.itch = -2; this.swatT = 5; this.say('…ай…'); snd('mumble', this.x, 1); ashBurst(this.x - 30, this.y - 40, 14, 12, 20, -1, 80); }
  /* разбудили: медведь осыпается, и весь его пепел возвращается хозяину */
  wakeUp() {
    if (!this.seated) return; const b = this.bear; this.plan = []; this.phase = 2; this.poise = this.poiseMax; this.again = !!G.taken.bjarkiUp; G.taken.bjarkiUp = 1; clearField(); AU.music(null); G.slow = Math.max(G.slow, .5); freeze(.12); this.set('wake'); this.t = this.again ? .3 : 0; this.camTo = undefined;
    if (b) { const on = !b.apart, x = on ? b.x : DREAM.heap ? DREAM.heap.x : 3700; if (on) { b.crumble(99, ''); } ashTo(x, ground(x), () => [this.x + this.face * 4, this.y - 40], 150, { w: 54, h: on ? 90 : 14, arc: [30, 120], spread: 1.1, T: 1.05, r: 10 }); DREAM.heap = null; b.back = 99; later(1.4, () => { b.gone = true; }); }
  }
  yawned(o) { o = { ...o, dmg: Math.round(o.dmg * 1.5) }; this.set('idle'); const r = super.hurt(o); if (r === 'hit' && this.state === 'idle') { this.set('recoil'); this.vx = o.dir * 50; this.say('Не дал зевнуть.'); } return r; }
  /* перелом: хватит с него, медведь теперь наяву */
  turning() { if (this.phase === 2 && this.hp < this.hpMax * .34) { this.phase = 3; this.plan = []; this.lift = 0; this.poise = this.poiseMax; this.set('cast'); return true; } return false; }
  fallen() { this.kinB?.cancel(); }
  /* секира ударила — следом бьёт лапа. off — где перед хозяином встанет медведь, turn −1 — за спиной */
  second(kind, off = 60, turn = 1) { const b = this.kinB; if (this.phase === 3 && b && !this.dead && P.state !== 'die' && b.ready()) b.blow(URK[kind], clamp(this.x + this.face * off * turn, ARENA.x0 + 10, ARENA.x1 - 10), this.face * turn); }
  /* лезвие прошло по очагу: угли летят веером */
  rakeCoals() { const F = this.face, a = this.x + F * 30, z = this.x + F * 172, hit = Math.min(a, z) < COALS[1] && Math.max(a, z) > COALS[0], x = clamp(this.x + F * 120, COALS[0], COALS[1]); if (hit) { ashBurst(x, ground(x) - 4, 26, 50, 8, F, 130); flingCoals(this, x, ground(x) - 12, this.phase === 3 ? 4 : 3, P.x + P.vx * .3 + F * 30, 120, .8); shake(2); } else for (let i = 0; i < 5; i++) { const q = this.x + F * (30 + i * 30); FX.sparks(q, ground(q) - 3, F, 4); } FX.dust(this.x + F * 100, 12, 44, 60); }
  kickCoals() { const F = this.face, x = this.x + F * 40; snd('kick', x); if (onCoals(x) || onCoals(this.x)) { flingCoals(this, x, ground(x) - 14, this.phase === 3 ? 5 : 4, P.x + P.vx * .24, 104, .74); ashBurst(x, ground(x) - 4, 22, 20, 10, F, 150); shake(2.4); } else FX.dust(x, 12, 14, 80); }
  strike(dt, d) { const g = this.g1; super.strike(dt, d); if (this.g1 && !g) this.gl = G.glints[G.glints.length - 1]; AshBear.prototype.stick.call(this); }
  start(a) { super.start(a); this.last = a; if (this.phase === 3 && !this.seated) this.atk = { ...a, hot: .5 }; }
  after(a) { if (a === BJK.swat) { this.set('dream'); this.itch = 0; this.swatT = 3; return; } if (a.spin && this.phase === 2 && this.yawnT < 0) { this.yawnT = rnd(15, 24); this.set('yawn'); return; } super.after(a); }
  choose(d) {
    const p = Math.random(), L = [], add = (w, a, ...n) => L.push([a, w, n]), S = BJK, hot = this.phase === 3, fire = onCoals(this.x + this.face * 40) || onCoals(this.x);
    if (d < 58) { add(3, S.claw, ...(p < .35 ? [S.low] : p < .65 ? [S.chop] : [])); add(2, S.kick); add(1.8, S.spin); add(1.2, S.cross); }
    else if (d < 112) { add(3, S.cross); add(2.4, S.low, ...(p < .4 ? [S.chop] : [])); add(1.7, S.claw, ...(p < .6 ? [S.chop] : [])); add(1.6, S.chop); add(1.7, S.spin); if (fire) add(1.2, S.kick); }
    else if (d < 180) { add(2.8, S.chop); add(2.2, S.cross); add(2, S.low, ...(p < .3 ? [S.chop] : [])); add(1.7, S.ram); add(hot ? 1.4 : .7, S.leap); if (fire) add(1.8, S.kick); }
    else { add(3, S.leap); add(2.8, S.ram); if (fire) add(2.6, S.kick); add(.6, S.chop); }
    const q = this.draw1(L); return [q[0], ...q[2]];
  }
  mark(...L) { while (this.cue < L.length && this.t >= L[this.cue][0]) { const f = L[this.cue++][1], s = this.state; f(); if (this.state !== s) return; } }
  look2(k) { const far = V.w / 2 - 48; this.camTo = clamp(lerp(P.x, this.x, k), P.x - far, P.x + far); }
  mood(dt) {
    if (!this.seated && this.state !== 'cast' && this.state !== 'roar') this.camTo = undefined; this.heat += clamp(this.heatTo - this.heat, -dt * .5, dt * 1.6); this.yawnT -= dt; this.itchT += dt; if (this.itchT > 1.2) this.itch = Math.max(0, this.itch - dt * .5); this.swatT -= dt;
    if (this.heat > .6 && this.tip && this.hand && Math.random() < dt * 18) { const u = rnd(.7, 1); part(this.wx(lerp(this.hand[0], this.tip[0], u)) + rnd(-7, 7), this.wy(lerp(this.hand[1], this.tip[1], u)) + rnd(-7, 7), rnd(-8, 8), rnd(-46, -12), rnd(.3, .8), pick(C.ember), { g: -20, glow: true, floor: false }); }
  }
  update(dt) {
    super.update(dt); this.sit(); const a = this.atk;
    /* разогнался и влетел в стену */
    if (this.state === 'atk' && a.anim === 'bjRam' && this.t > .8 && this.t < 1.3 && (this.x <= ARENA.x0 + this.pad + 1 && this.face < 0 || this.x >= ARENA.x1 - this.pad - 1 && this.face > 0)) { const x = this.x + this.face * 34; shake(8); kick(this.face * 6, 3); snd('slam', x, 1.2); snd('crack', x, 1); FX.stone(x, this.y - 40, 18, 140); FX.dust(x, 16, 20, 80); this.plan = []; this.vx = -this.face * 90; this.poise -= 40; this.set('recoil'); this.say('Стена. Помню.'); this.checkPoise(); }
  }
  act(s, dt, d) {
    const F = this.face;
    if (s === 'sleep' || s === 'wait') { this.breathe(dt); return; }
    if (s === 'omen') {
      /* он ещё не знает, что к нему пришли. Выдохнул — и пепел в очаге встал на четыре лапы */
      this.brv = 1; DREAM.in = this.breathe(dt); const b = this.bear, t = this.t; if (t < 3.6 && P.state !== 'cast' && P.state !== 'die') { pSet('cast'); P.act = 'heroHark'; } this.camTo = t < 1.9 ? BJSEAT - 46 : t < 3.9 ? 3706 : undefined;
      this.mark([.3, () => this.say('…хр-р-р…')], [2.02, () => { const h = this.head; ashTo(h ? this.wx(h[0]) - 10 : BJSEAT - 20, h ? this.wy(h[1]) : this.y - 70, () => [3704, ground(3704) - 10], 80, { w: 5, h: 8, arc: [6, 40], spread: .6, T: .75, r: 30 }); }], [2.62, () => b.gather(3700, 0)], [3.62, () => { if (P.act === 'heroHark' && P.state === 'cast') pSet('move'); }], [3.9, () => { b.set('roar'); AU.music('bjarki'); }], [4.9, () => { this.set('dream'); hint('Медведь — его сон', 'Бей не медведя: буди хозяина.', 6); }]);
      return;
    }
    if (s === 'dream' || s === 'flinch' || s === 'nudged') {
      DREAM.in = this.breathe(dt); this.vx = 0; if (s === 'flinch' && this.t > 1.7) this.set('dream'); if (s === 'nudged' && this.t > 2.9) this.set('dream'); if (this.state !== 'nudged' && this.itch >= 3 && this.swatT <= 0 && d < 72 && this.itchT < 1.1 && this.itchT > .16) { this.say(pick(['…брысь…', '…кыш, муха…', '…а ну, лежать…'])); snd('mumble', this.x, .9); this.begin(BJK.swat); }
      const b = this.bear, far = V.w / 2 - 48, to = b && !b.apart ? b.x : BJSEAT - 40; this.camTo = clamp(lerp(P.x, to, BJSEAT - P.x < 170 ? .3 : .42), P.x - far, P.x + far); return;
    }
    if (s === 'wake') {
      const t = this.t, k = smooth(clamp((t - 2.7) / .5, 0, 1)); this.vx = 0; this.camTo = undefined; this.x = BJSEAT - 34 * k; this.lift = -SEATH * (1 - k); DREAM.in = Math.max(0, DREAM.in - dt * 2); if (t < 1.7 && Math.random() < dt * 40) part(this.x + rnd(-24, 24), this.y - rnd(10, 60), rnd(-8, 8), rnd(-30, -6), rnd(.3, .7), pick(C.ember), { g: -20, glow: true, floor: false });
      this.mark([.04, () => { snd('snortB', this.x, 1.2); shake(2); }], [.72, () => this.say(this.again ? 'Опять ты.' : 'Кто.')], [1.36, () => snd('yawnB', this.x, 1)], [2.3, () => this.say(this.again ? 'Опять.' : 'Меня.')], [2.98, () => { snd('stompB', this.x, 1.2); shake(3); FX.dust(this.x, 14, 26, 60); }], [3.16, () => { this.say('Разбудил.', hex('#ffb07a')); snd('bjarkiH', this.x, 1.1); }], [3.9, () => { this.face = this.toP(); this.set('roar'); this.brief = false; }]);
    } else if (s === 'roar') {
      this.vx = 0; this.look2(.5); if (this.t < .4) this.face = this.toP(); this.mark([.66, () => { snd('bjarki', this.x, 1.5); shake(6); kick(0, 5); FX.ring(this.x + F * 14, this.y - 80, 120, '#ffd0a0', .45, .8); for (const x of [3640, 3690, 3740]) { FX.embers(x, ground(x) - 6, 12, 90); snd('flame', x, .4); lamp(x, ground(x) - 14, 90, '#ff9a4a', .3); } AU.music('bjarki2'); if (d < 96) P.vx = this.toP() * 240; }], [2.1, () => { this.cool = .25; this.set('idle'); }]);
    } else if (s === 'cast') this.rage(dt, d);
    else if (s === 'yawn') { this.vx *= Math.exp(-8 * dt); this.mark([.3, () => snd('yawnB', this.x, 1.1)], [.5, () => this.bark('А-а-ах…', 1)], [2.4, () => { this.cool = .3; this.set('idle'); }]); }
    else if (s === 'idle') {
      if (P.state === 'die') { this.vx *= .9; this.bark('Тише… Спят же все.', 20); return; } if (d > 12) this.face = this.toP(); const hot = this.phase === 3, v = hot ? 62 : 46, near = this.cool > 0 ? this.gap : 80; this.vx = lerp(this.vx, d > near + 8 ? this.face * v * (d > 180 ? 1.4 : 1) : d < near - 30 && this.cool > .25 ? -this.face * v * .6 : 0, 1 - Math.exp(-4.6 * dt));
      if (this.cool <= 0 && P.state !== 'downed' && !(P.state === 'drink' && this.cool > -.2) && (d < 150 || this.cool < -.8 || Math.random() < dt * (d > 170 ? 2.6 : .9))) { this.gap = rnd(88, 136); const L = this.choose(d); this.begin(...L); snd('bjarkiH', this.x, .8); }
    } else this.finale(s, dt, d);
  }
  scored(a) { if (a !== BJK.swat) this.bark(pick(['Баю-бай.', 'Ложись. Спи.', 'Глазки закрыл.']), 9); }
  /* разозлился по-настоящему: из спины бьёт пепел, над плечами поднимается медведь, и ревут они уже вдвоём */
  rage(dt, d) {
    this.vx = 0; this.look2(.62); if (this.t < .4) this.face = this.toP(); const F = this.face; if (this.t > .5 && this.t < 1.7) for (let i = 0; i < 3; i++) part(this.x - F * rnd(2, 22), this.y - rnd(20, 76), -F * rnd(10, 90), rnd(-130, -30), rnd(.5, 1.2), pick(Math.random() < .5 ? C.ember : HOLM.ash), { g: -10, drag: 1.4, glow: Math.random() < .5, floor: false, s: Math.random() < .4 ? 2 : 1 });
    this.mark([.02, () => { AU.music(null); clearField(); this.say('Ну всё.', hex('#ffb07a')); snd('bjarkiH', this.x, 1.3); }], [.62, () => { this.heatTo = 1; snd('bjarki', this.x, 1.5); shake(6); snd('ashGather', this.x, 1.4); const k = this.kinB = new AshBear(this, this.x - F * 22, { kin: true, first: true, rear: true, look: 'fury', state: 'form', apart: false, face: F }, [276, 226, 112, 210]); k.y = ground(k.x); G.foes.push(k); if (d < 100) P.vx = this.toP() * 240; }], [1.98, () => { snd('bearN', undefined, 1.5); shake(8); kick(0, 6); AU.music('bjarki3'); FX.ring(this.x, this.y - 110, 170, '#ff9a4a', .55, .8); lamp(this.x, this.y - 90, 210, '#ff8a3a', .4); FX.embers(this.x, this.y - 100, 40, 160); if (d < 120) P.vx = this.toP() * 300; if (!G.seen.kinbear) { G.seen.kinbear = 1; hint('Раз — секира, два — лапа', 'Отбей лапу, и хозяина качнёт.', 5); } }], [2.9, () => { this.cool = .2; this.set('idle'); }]);
  }

  /* ---- колокол ---- */
  belled() {
    if (this.dead) return; if (this.seated) { this.bear?.crumble(7.4); this.brv = Math.min(1.6, this.brv + .15); this.say('…выключите колокол…'); if (this.state === 'dream') this.set('flinch'); }
    else if (this.phase === 3 && this.kinB) { this.kinB.scatter(8.5); this.bark('Да хватит звонить!', 2); }
    if (!this.seated && !this.immune() && this.state !== 'kneel') { this.kinB?.cancel(); this.plan = []; this.lift = Math.min(0, this.lift); if (this.lift >= -2) { this.lift = 0; this.set('recoil'); this.vx = 0; this.poise -= 30; if (this.phase === 2) this.bark('Ай, голова!', 2); this.checkPoise(); } }
  }

  /* ---- конец ---- */
  fall(o) {
    this.dead = true; this.plan = []; this.vx = 0; this.lift = 0; this.heatTo = 0; this.camTo = undefined; G.taken.bjarki = 1; this.lay = clamp(this.x, ARENA.x0 + (this.face < 0 ? 128 : 84), ARENA.x1 - (this.face > 0 ? 128 : 84)); G.taken.bjAt = Math.round(this.lay) * 2 + (this.face > 0 ? 1 : 0); G.bossDead = true; G.mercy = 0; saveGame(); G.slow = 1.1; freeze(.25); shake(9); snd('hitBig'); snd('bjarki', undefined, 1.2); AU.music(null); clearField(); const k = this.kinB; if (k) { k.scatter(99); later(1.2, () => { k.gone = true; }); } this.set('last'); return 'kill';
  }
  finale(s, dt) {
    this.vx = 0; if (s === 'rest') { DREAM.in = this.breathe(dt, .4) * .4; this.brv = .94; return; } const F = this.face; if (this.t < .7) this.x = lerp(this.x, this.lay, 1 - Math.exp(-7 * dt)); if (this.t > 5.6) this.breathe(dt, .4); else this.br = 0;
    this.mark([.3, () => { snd('stompB', this.x, 1.1); shake(3); }], [.6, () => { snd('slam', this.x, .7); FX.dust(this.x, 16, 24, 70); shake(4); }], [2.05, () => this.say('Тихо-то как…')], [2.66, () => { snd('slam', this.x, .5); FX.dust(this.x, 14, 24, 60); shake(2.4); }], [3.1, () => { DREAM.den = new Denbear(this); G.foes.push(DREAM.den); snd('bearFar', this.x, .5); }], [3.6, () => this.say('Теперь и поспать можно.')], [4.6, () => { this.paid = 1; spill(this.x, this.y - 30, this.souls); snd('ashDrop', this.x, .5); }], [5.7, () => this.won()]);
  }
  won() { this.prize = null; super.won(); if (!hasWear('body:bear')) G.loot.push({ x: clamp(this.x - this.face * 62, ARENA.x0 + 24, ARENA.x1 - 24), h: 0, loot: 'body:bear', n: 1, t: 0 }); this.set('rest'); this.cue = 1; }

  look() { return LOOK[this.heat > .5 ? 'bjarkiHot' : 'bjarki']; }
  draw() {
    const s = this.state, t = this.t, a = this.atk, hot = this.phase === 3; let p, key = s; this.L = this.look();
    if (s === 'atk') { key += a.anim || a.spin; p = a.spin ? { ...BI_FACE, ...vortexOf(a.spin, t), jaw: .8 } : sample(a.anim, t); if (p.ring) p.ring.c = this.heat > .5 ? 'fire' : 'bjarki'; const m = (a.smears || (a.smear ? [a.smear] : [])).find(m => t > m[0] && t < m[1]); if (m) p.smear = { floor: this.oy + 1 - rn(this.lift), life: .12, c: this.heat > .5 ? 'brokkHot' : 'bjarki' }; }
    else if (['sleep', 'wait', 'omen', 'dream', 'nudged'].includes(s)) { p = s === 'nudged' && t < 1.2 ? sample('bjFlinch', t) : sample('bjSleep', this.br * 3.4); key = s === 'nudged' && t < 1.2 ? 'nudged' : 'dream'; }
    else if (s === 'last') { p = t > 5.6 ? sample('bjRest', this.br * 3.6) : sample('bjEnd', t); key = t > 5.6 ? 'rest' : s; } else if (s === 'rest') p = sample('bjRest', this.br * 3.6);
    else if (s !== 'idle') p = sample({ flinch: 'bjFlinch', wake: 'bjWake', roar: 'bjRoar', cast: 'bjRoar', yawn: 'bjYawn', recoil: 'bjRecoil', kneel: 'bjKneel', reel: 'bjReel' }[s], s === 'cast' && t > 1.1 && t < 2.5 ? 1.1 + Math.min(.4, (t - 1.1) * .3) : s === 'cast' && t >= 2.5 ? t - .9 : t);
    else { p = { ...BI_IDLE }; if (Math.abs(this.vx) > 5) { key += 'w'; gait(p, this.ph, this.vx, 3.2, { sa: .5, sb: .4, sway: 1.2, lift: 3 }); } }
    p.heat = this.heat; const quiet = this.seated || s === 'last' || s === 'rest', q = G.t * (s === 'kneel' ? 4 : hot ? 2.7 : 1.7), b = Math.sin(q), b2 = Math.sin(q - .7), calm = quiet ? 0 : s === 'idle' ? 1 : s === 'kneel' ? 1.5 : .3; p.sy += b * .4 * calm; p.ln += b * .4 * calm; p.ay += b2 * .4 * calm; p.by += b2 * .45 * calm; p.hdy += b2 * .2 * calm; p.nod += b2 * 1.4 * calm;
    const dt = clamp(G.ft - (this.gT ?? 0), 0, .05); this.gT = G.ft; const see = ['idle', 'atk', 'recoil', 'roar'].includes(s) && !quiet, to = see ? clamp(Math.atan2(P.y - 34 - (this.y - 82), Math.max(20, (P.x - this.x) * this.face)) / RAD * .4, -10, 18) : 0; this.gz += (to - this.gz) * (1 - Math.exp(-5 * dt)); p.nod += this.gz * (s === 'atk' ? .4 : 1);
    const z = s === 'atk' && this.wait > 0 && a.hang && t >= a.hang[0] ? .35 : (s === 'cast' || s === 'roar') && t > .66 && t < 1.7 ? .32 : 0; if (z) { const w = G.ft * 60; p.ax += Math.sin(w * 1.3) * z; p.ay += Math.sin(w * 1.7) * z; p.nod += Math.sin(w * .9) * z * 2; }
    if (!quiet && !['wake', 'yawn'].includes(s)) p.lid = (G.t + 2) % 4.3 < .12 ? 0 : 1; this.paint(p, key + this.cuts); if ((p.lid ?? 1) < .3) this.eyes = [];
  }
  glim() { return this.heat > .3 && this.tip && !this.dead ? [this.wx(this.tip[0]), Math.min(this.wy(this.tip[1]), -4), 84, '#ff9a4a', this.heat * .8, .2 * this.heat] : null; }
}
/* герой замер и слушает: щит у груди, голова поднята, дышит через раз */
ANIM.heroHark = [[0, P_IDLE], K(.3, { ln: 3, hx: 1, hy: 1.6, hdx: .8, hdy: .4, nod: -4, ax: 6, ay: 8, ab: 5, wa: -36, bx: 9, by: 4, bb: 4, f1x: 6.4, f2x: -5.4 }), K(1.1, { ln: 4.4, hx: 1.2, hy: 2, hdx: 1.4, hdy: .4, nod: -9, ax: 6.4, ay: 8, ab: 5, wa: -30, bx: 9.4, by: 3.4, bb: 4, f1x: 6.6, f2x: -5.4 }), K(2, { ln: 3.6, hx: 1, hy: 1.7, hdx: 1, hdy: .3, nod: -6, ax: 6, ay: 7.6, ab: 5, wa: -34, bx: 9, by: 3.8, bb: 4, f1x: 6.6, f2x: -5.4 }), K(2.7, { ln: -2, hx: -1, hy: 1.8, hdx: -.6, hdy: 0, nod: -2, jaw: .5, ax: 5, ay: 6.6, ab: 5, wa: -48, bx: 10, by: 2, bb: 4, f1x: 6.6, f2x: -6 }, easeOut), K(3.6, { ln: 1, hx: 0, hy: 2, hdx: .2, hdy: .2, nod: -3, ax: 6, ay: 7.4, ab: 5, wa: -40, bx: 9.4, by: 3, bb: 4, f1x: 6.4, f2x: -5.8 })];

/* ---------- медведь, который настоящий ---------- */
/* выходит из темноты, обнюхивает хозяина, косится на героя и ложится рядом. Двое теперь стерегут */
class Denbear extends Champion {
  constructor(f, o = {}) {
    super('denbear', f.x, null, Object.assign({ boss: false, huge: true, noname: true, bar: 0, souls: 0, mate: f, type: 'denbear', voice: 'bearG', hpMax: 1, r: 40, mid: 34, tall: 70, state: 'come', under: true, rear: true, fell: undefined }, o), [226, 184, 92, 172]);
    Object.assign(this, { look: 'brown', slow: 1.5, form: 1, heat: 0, claws: null, k: UR.brown.k, lidK: 1, pets: 0 }, o); this.cyc = v => cycBear(v, this.k); const F = this.face = f.face; this.bed = f.x + F * 20; this.by = f.x - F * 74; if (this.state === 'come') { this.x = this.by - F * 150; this.fade = 0; } else this.x = this.bed; this.y = ground(this.x);
  }
  stunned() { return false; } hurt() { return 'none'; } rouse() { } awake() { return this.state !== 'doze'; }
  update(dt) {
    this.t += dt; const s = this.state, f = this.mate; this.eye = 1; this.vx = 0; this.lidK += ((s === 'doze' && !(this.peek > 0) ? 0 : 1) - this.lidK) * (1 - Math.exp(-7 * dt)); this.peek = Math.max(0, (this.peek || 0) - dt);
    if (s === 'come' || s === 'pass') { if (s === 'come') this.fade = clamp(this.t / 1.6, 0, 1); const dx = ((s === 'come' ? this.by : this.bed) - this.x) * f.face; if (dx < 4) { this.fade = 1; this.set(s === 'come' ? 'smell' : 'lie'); } else { this.vx = f.face * clamp(dx * 1.6, 24, 62); if (Math.floor(this.ph / Math.PI) !== this.st) { this.st = Math.floor(this.ph / Math.PI); snd('stompB', this.x, .28); } } }
    else if (s === 'smell') { if (this.t > .5 && !this.g1) { this.g1 = true; snd('sniff', this.x, 1); } if (this.t > 2.6) { snd('bearG', this.x, .4); this.set('pass'); } }
    else if (s === 'lie') { if (this.t > 1 && !this.g1) { this.g1 = true; snd('fall', this.x, .4); FX.dust(this.x, 10, 34, 34); } if (this.t > 2) this.set('doze'); }
    this.x += this.vx * dt; this.ph += Math.abs(this.vx * dt) * TAU / this.cyc(this.vx); this.y = ground(this.x);
  }
  draw() {
    const s = this.state, t = this.t; let p, key = s; if (s === 'smell') p = sample('urSniff', t); else if (s === 'lie') p = sample('urLie', t); else if (s === 'doze') { p = wpose({ ...UR_LAIN }); const b = Math.sin(G.t * 1.5); p.cy -= .5 + b * .5; p.py -= .3 + b * .3; p.na += Math.sin(G.t * 1.5 - .7) * 1.2; if (this.peek > 0) { const k = smooth(clamp(this.peek * 3, 0, 1)) * smooth(clamp((2.2 - this.peek) * 4, 0, 1)); p.na -= 12 * k; p.hd -= 6 * k; p.ear = lerp(p.ear, 0, k); } } else { p = { ...UR_IDLE }; if (Math.abs(this.vx) > 4) { bearGait(p, this.ph, this.vx, this.k); key += 'w'; } }
    if (s === 'doze' || s === 'lie') p.lid = Math.min(p.lid ?? 1, s === 'doze' ? this.lidK : 1); bearFrame(this, p, key, .2); if ((p.lid ?? 1) < .4) this.eyes = [];
  }
  /* погладили: приоткрыл глаз, фыркнул и решил, что сойдёт */
  petted() { this.peek = 2.2; this.pets++; snd('bearG', this.x, .5); later(.8, () => { snd('puff', this.x, .7); G.floats.push({ x: this.x + this.face * 60, y: this.y - 56, s: '♥', c: hex('#e0604a'), t: 0 }); }); if (!G.taken.bearpet) { G.taken.bearpet = 1; later(1.6, () => hint('Медведь тебя запомнил', 'Больше он тебе не приснится.', 4.6)); saveGame(); } }
}
Denbear.prototype.simCloth = Bruin.prototype.simCloth;
/* погладить можно с той стороны, где голова */
const denPrompt = () => { const b = DREAM.den; if (!b || b.state !== 'doze' || b.peek > 0 || G.inBoss || P.air || Math.abs(P.x - b.x - b.face * 52) > 54) return null; return { s: 'Погладить медведя', x: b.x + b.face * 46, up: 52, run: () => strollTo(b.x + b.face * 95, () => { P.face = -b.face; pSet('pet'); later(.3, () => b.petted()); }) }; };
/* кто сидит в зале, если всё уже кончилось */
function restPair() {
  const at = G.taken.bjAt | 0, x = at ? at >> 1 : 3720, f = new Bjarki(x, { dead: true, paid: 1, state: 'rest', brv: .94, eye: 0, face: at && !(at & 1) ? -1 : 1 }); f.x = x; f.y = ground(x); f.t = 9; f.cue = 1; f.floor = null; const d = DREAM.den = new Denbear(f, { state: 'doze', lidK: 0 }); d.t = 9; return [f, d];
}
const lordOfHolm = () => { resetDream(); return G.bossDead ? restPair() : [new Bjarki(BJSEAT)]; };

/* ---------- каждый кадр ---------- */
/* колокол звонит трижды за бой, по разу в каждой части. Слышно, что далеко, — а медведь всё равно рассыпается */
function ringDream(f) { DREAM.tolls++; if (!G.seen.tolled) { G.seen.tolled = 1; hint('Сольвейг звонит', 'Колокол будит хозяина и гонит медведя.', 5); } for (let i = 0; i < 3; i++) later(i * 1.05, () => { snd('toll', clamp(BELL.x, P.x - 200, P.x - 120), .9 - i * .16); FX.text(P.x, P.y - 74 - i * 9, 'Бом-м…', hex('#ffe6a8')); shake(1.2); if (!i) f.belled(); }); }
function updDream(dt) {
  const f = bjNow(), q = DREAM; if (P.x < 2700 && !G.inBoss) return; const live = f && !f.dead, asleep = !!f && f.seated, on = G.inBoss && live;
  if (on && asleep && f.state !== 'omen' && P.x > BJSEAT - 29) P.x = BJSEAT - 29; /* мимо кресла не пройти */
  if (live && ['sleep', 'wait'].includes(f.state) && P.x < 3500) { const k = f.br; if (Math.abs(P.x - f.x) > 520) { const v = clamp(1 - (f.x - P.x) / 1250, 0, 1) * .5; if (v > .02 && k < .06 && q.snT !== 1) { q.snT = 1; snd('snoreIn', clamp(f.x, P.x - 170, P.x + 170), v); } if (v > .02 && k > .53 && q.snT === 1) { q.snT = 0; snd('snoreOut', clamp(f.x, P.x - 170, P.x + 170), v); } } }
  if (on && tongueAt() > 1 && !['omen', 'wake', 'roar', 'cast', 'kneel'].includes(f.state)) { q.toll += dt; const part1 = f.phase - 1; if (q.tolls <= part1 && q.toll > (part1 ? 13 : 19)) { q.toll = 0; q.tolls = part1 + 1; ringDream(f); q.tolls = part1 + 1; } } else if (on && f.state === 'roar') q.toll = 0;
  for (const m of q.motes) { m.t += dt; m.B = m.to(); if (m.t > m.T) { m.off = true; if (m.hot && Math.random() < .3) part(m.B[0] + m.tx, m.B[1] + m.ty, rnd(-20, 20), rnd(-30, 0), .3, C.ember[2], { glow: true, g: -10, floor: false }); } } if (q.motes.length) q.motes = q.motes.filter(m => !m.off);
  if (q.heap) { const h = q.heap; h.t += dt; if (Math.random() < dt * 5) part(h.x + rnd(-36, 36), ground(h.x) - rnd(4, 14), rnd(-6, 6), rnd(-26, -8), rnd(.6, 1.3), pick(C.ember), { g: -8, glow: true, floor: false }); }
  /* воздух зала: на вдохе плывёт к нему, на выдохе прочь */
  const want = on && asleep ? 1 : 0; q.dream = clamp(q.dream + (want ? dt / 1.6 : -dt / 1.1), 0, 1); q.fury = clamp(q.fury + (on && f.phase === 3 ? dt / 1.4 : -dt / 3), 0, 1); if (!on && !(f && f.state === 'rest') && q.in > 0) q.in = Math.max(0, q.in - dt);
  if (q.dream > .02 || q.fury > .02) { if (!q.flakes.length) for (let i = 0; i < 44; i++) q.flakes.push({ x: rnd(ARENA.x0, BJSEAT), h: rnd(3, 120), v: 0, s: rnd(.6, 1.4), p: rnd(9), c: Math.random() < .16 }); for (const k of q.flakes) { const pull = asleep ? f.br < .46 ? 62 * q.in + 8 : f.br < .8 ? -86 * (1 - Math.abs(f.br - .62) / .18) : -6 : rnd(-60, 60); k.v = lerp(k.v, pull * k.s, 1 - Math.exp(-2.6 * dt)); k.x += k.v * dt; k.h += (Math.sin(G.t * .8 + k.p) * 5 - 4 + (q.fury > .4 ? 26 * k.s : 0)) * dt; if (k.x > BJSEAT - 6) k.x = ARENA.x0 + rnd(60); if (k.x < ARENA.x0) k.x = BJSEAT - 10 - rnd(60); if (k.h < 1) k.h = 116; if (k.h > 124) k.h = 2; } }
  const lv = q.dream + q.fury * 2 + q.in * .5 * q.dream; if (Math.abs(lv - q.lit) > .05 || lv !== q.lit && (q.dream === 0 || q.dream === 1) && q.fury % 1 === 0 && Math.abs(lv - q.lit) > .02) { q.lit = lv; LBASE.key = ''; }
}
/* свет: сон холодный и серый, ярость красная. Яркости от этого не прибавляется */
{ const was = airAt; airAt = x => {
  const a = was(x), at = LAND && LAND.id === 'holm' && x > 3400 ? smooth((x - 3400) / 90) : 0, k = DREAM.dream * at, r = DREAM.fury * at; if (k <= 0 && r <= 0) return a; const m = { ...a, mul: mix(a.mul, hex('#7f8896'), k * .72), low: mix(a.low, hex('#4c5462'), k * .7), sun: mix(a.sun, hex('#080a10'), k), dark: Math.max(a.dark, k) };
  return r > 0 ? { ...m, mul: mix(m.mul, hex('#b87a62'), r * .6), low: mix(m.low, hex('#6e3c30'), r * .6), sun: mix(m.sun, hex('#2a0c06'), r) } : m;
}; }

/* ---------- рисунок ---------- */
const bearHeap = () => made('bearheap', () => {
  const b = new Buf(140, 44), E = new Set(HOLM.ember), Q = ramp('#17110f #382c28 #5e4e46 #8b7a6e'), dark = hex('#1a1412'); drift(b, 70, 43, 126, 21, 5201, { hot: .5 }); drift(b, 48, 43, 62, 15, 5202, { hot: .4 }); drift(b, 96, 43, 56, 13, 5203, { hot: .4 });
  b.map((c, x, y) => !(c >>> 24) ? 0 : E.has(c) ? c : mix(c, dark, .5 + .12 * vnoise(x / 9, y / 5, 5204))); const top = x => { for (let y = 0; y < 44; y++) if (b.get(x, y) >>> 24) return y; return 43; };
  /* от спины остались иглы: торчат, как прутья из прогоревшего костра */
  for (const [x, a, l] of [[30, -118, 9], [41, -104, 14], [50, -122, 11], [58, -96, 17], [66, -110, 13], [75, -84, 18], [84, -98, 12], [91, -70, 15], [101, -78, 10], [110, -62, 11]]) { const y = top(x) + 4, c = Math.cos(a * RAD), s = Math.sin(a * RAD), X = x + c * l, Y = y + s * l; b.poly([x - 3, y + 1, x + 3, y + 1, X + 1, Y, X, Y], (px, py) => Q[clamp(Math.round(1.2 + (px - lerp(x, X, clamp((y - py) / Math.max(1, y - Y), 0, 1))) * .7 + (y - py) / l), 0, 3)]); }
  /* жар между ними */
  for (const [x, w] of [[38, 7], [55, 12], [72, 9], [88, 11], [104, 6]]) { const y = top(x) + 7; for (let i = 0; i < w; i++) { const k = hash2(i, x, 5205); b.set(x + i - (w >> 1), y + Math.round(vnoise(i / 3, x, 5206) * 4), GLOW[k > .7 ? 2 : k > .3 ? 1 : 0]); } }
  b.outline(rgb(14, 9, 8, 200)); return b.canvas();
});
/* за спинами: куча пепла и угли, которые раздувает храп */
function drawDreamBack(X, Y, w) {
  const q = DREAM; if (G.cam.x < 3300) return; const y = Y(ground(3700));
  if (q.in > .03 && G.t) { const k = q.in; for (let x = COALS[0]; x < COALS[1]; x += 3) { const n = hash2(x, 7, 5301), a = k * (.25 + .6 * vnoise(x / 13, G.t * 1.7, 5302)); if (n < .4) continue; g.globalAlpha = clamp(a, 0, 1); g.fillStyle = n > .82 ? '#ffd27a' : n > .6 ? '#ff9a3c' : '#c8421a'; g.fillRect(X(x), y - 5 - Math.round(n * 4), n > .7 ? 2 : 3, 1); } g.globalAlpha = 1; for (const x of [3636, 3690, 3742]) addLight(x, ground(x) - 10, 60 + 34 * k, '#ff8a3c', .55 * k, .1 * k); }
  if (q.heap) { const h = q.heap, k = easeOut(clamp(h.t / .7, 0, 1)), r = Math.round((1 - k) * 40), hy = Y(ground(h.x)) + 1; g.save(); g.beginPath(); g.rect(0, 0, w, hy); g.clip(); g.drawImage(bearHeap(), X(h.x) - 70, hy - 43 + r); g.restore(); addLight(h.x, ground(h.x) - 8, 46, '#ff8a3a', .25 + .4 * q.in, .08); }
}
/* перед бойцами: летящий пепел, воздух зала и метки там, куда упадут угли */
function drawDream(X, Y) {
  const q = DREAM; if (G.cam.x < 3200) return;
  for (const h of G.hurls) if (h.kind === 'coal' && h.aim !== undefined && !h.gone && !h.back) { const u = clamp(h.t / h.T, 0, 1), r = Math.round(3 + 6 * u), x = X(h.aim), y = Y(ground(h.aim)); g.globalAlpha = .34 + .5 * u; g.fillStyle = '#d2491a'; g.fillRect(x - r, y - 1, r * 2, 2); g.fillStyle = '#ffb454'; g.fillRect(x - (r >> 1), y - 1, r, 1); } g.globalAlpha = 1;
  const a = Math.max(q.dream, q.fury); if (a > .02) for (const k of q.flakes) { g.globalAlpha = a * (.3 + .3 * hash2(k.p * 9 | 0, 3, 5303)); g.fillStyle = k.c || q.fury > .5 && k.s > 1 ? '#ff9a4a' : '#8d8f94'; g.fillRect(X(k.x), Y(ground(k.x) - k.h), 1, 1); } g.globalAlpha = 1;
  for (const m of q.motes) { if (m.t <= 0 || !m.B) continue; const u = m.t / m.T, [x, y] = moteAt(m, u), [x1, y1] = moteAt(m, Math.max(0, u - .07)), A = Math.min(1, m.t * 6) * Math.min(1, (1 - u) * 6); g.globalAlpha = A * .4; g.fillStyle = m.hot ? '#a8380e' : css(HOLM.ash[m.q - 1]); g.fillRect(X(x1), Y(y1), m.s, m.s); g.globalAlpha = A * .95; g.fillStyle = m.hot ? u > .6 ? '#ffd27a' : '#ff9a3c' : css(HOLM.ash[m.q]); g.fillRect(X(x), Y(y), m.s, m.s); } g.globalAlpha = 1;
}
