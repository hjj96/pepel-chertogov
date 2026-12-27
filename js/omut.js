'use strict';
/* Бой в омуте. Хозяин топи дерётся посохом и рогами, гонит волны, спускает с цепи блуждающие огни, уходит под воду
   и гасит свет, а в темноте фонарей вдруг несколько. Врут все, кроме одного: у лжи нет отражения.
   Здесь голос и песня, удары, волны, огни, белый конь, гроза, отражение и конец. Облик и движения — в nokk.js. */

/* ---------- голос, железо, вода ---------- */
Object.assign(SFX, {
  /* рёв оленя в гон: низко, с хрипом, на выдохе сползает вниз */
  nokkV: (v, p, a) => { for (const [f, d, k] of [[118, 0, 1], [121, 11, .8], [177, -8, .5], [59, 0, .9]]) a.o({ w: 'sawtooth', f: f * .8, f2: f * 1.24, ft: .3, det: d, d: 1.15, a: .09, v: .2 * v * k, lp: 820, trem: 27, pan: p, echo: .5 }); a.o({ w: 'sawtooth', f: 236, f2: 131, d: .9, a: .2, v: .07 * v, lp: 1300, trem: 33, dl: .22, pan: p, echo: .4 }); a.n({ f: 700, f2: 340, d: 1.05, a: .1, v: .34 * v, q: 1.6, pan: p, echo: .4 }); a.n({ f: 1900, f2: 900, d: .5, a: .12, v: .09 * v, q: 1.4, dl: .1, pan: p }); },
  /* короткий выдох на замахе */
  nokkH: (v, p, a) => { for (const d of [-9, 8]) a.o({ w: 'sawtooth', f: 148, f2: 82, d: .24, a: .025, det: d, v: .15 * v, lp: 760, trem: 34, pan: p }); a.n({ f: 1100, f2: 420, d: .27, a: .03, v: .26 * v, q: 1.1, pan: p }); },
  /* цепочка и железные прутья: тонкий холодный звон */
  lanRing: (v, p, a) => { for (const [f, k, d] of [[1244, 1, .7], [1867, .55, .5], [2960, .3, .3]]) a.o({ w: 'triangle', f, f2: f * .994, d, v: .07 * v * k, pan: p, echo: .5 }); a.n({ type: 'highpass', f: 5200, d: .02, v: .07 * v, pan: p }); },
  /* задул: выдох, фитиль шипит, и становится тихо */
  lanOut: (v, p, a) => { a.n({ f: 900, f2: 260, d: .42, a: .03, v: .46 * v, q: .8, pan: p }); a.n({ type: 'highpass', f: 3600, f2: 1600, d: .5, a: .02, v: .1 * v, dl: .16, pan: p }); a.o({ f: 96, f2: 38, d: 1.1, a: .05, v: .5 * v, dl: .1 }); },
  /* фонарь занялся сам собой */
  lanLit: (v, p, a) => { a.n({ f: 420, f2: 1900, d: .16, a: .05, v: .26 * v, q: 1, pan: p }); for (const [f, dl] of [[740, .04], [1109, .09], [1480, .15]]) a.o({ f, f2: f * 1.03, d: .55, a: .02, v: .06 * v, dl, pan: p, echo: .6 }); },
  /* стекло и железо о рога */
  lanSmash: (v, p, a) => { a.o({ f: 140, f2: 46, d: .3, v: .7 * v, pan: p }); a.n({ type: 'highpass', f: 2400, d: .16, v: .46 * v, pan: p }); for (let i = 0; i < 11; i++) { const f = 1700 + Math.random() * 3400; a.o({ w: 'triangle', f, f2: f * .97, d: .08 + Math.random() * .2, v: .08 * v, dl: i * .022 + Math.random() * .16, pan: p, echo: .3 }); } a.n({ f: 380, f2: 2400, d: .7, a: .1, v: .34 * v, q: .7, dl: .06, pan: p }); },
  /* посохом в дно: глухо, вода отвечает раскатом */
  deepKnock: (v, p, a) => { a.o({ f: 88, f2: 36, d: .5, v: .95 * v, pan: p }); a.o({ w: 'triangle', f: 210, f2: 84, d: .12, v: .4 * v, pan: p }); a.n({ type: 'lowpass', f: 900, f2: 130, d: .5, v: .5 * v, pan: p, echo: .3 }); a.n({ f: 520, f2: 1300, d: .5, a: .16, v: .16 * v, q: .8, dl: .1, pan: p }); },
  /* огонёк лопнул: обиженный вздох */
  wispPop: (v, p, a) => { a.o({ f: 980, f2: 330, d: .22, a: .01, v: .13 * v, pan: p, echo: .4 }); a.n({ f: 2600, f2: 700, d: .2, a: .01, v: .22 * v, q: 1, pan: p }); },
  /* обман рассыпался, хозяин смеётся где-то рядом */
  nokkLie: (v, p, a) => { for (let i = 0; i < 4; i++) { a.o({ w: 'sawtooth', f: 168 - i * 13, f2: 118 - i * 10, d: .13, a: .015, v: .16 * v, lp: 900, trem: 31, dl: i * .15, pan: p, echo: .6 }); a.n({ f: 820 - i * 80, f2: 420, d: .12, a: .015, v: .16 * v, q: 1.5, dl: i * .15, pan: p, echo: .5 }); } },
  /* огонь ушёл в небо */
  lightUp: (v, p, a) => { for (const [f, dl] of [[587, 0], [880, .06], [1174, .13]]) a.o({ f, f2: f * 1.06, d: .9, a: .05, v: .05 * v, dl, pan: p, echo: .7 }); },
  /* лягушки возвращаются, как только стало тихо */
  frogsong: (v, p, a) => { [[0, 62], [.3, 62], [.46, 60], [.9, 57], [1.5, 62], [1.66, 62], [2.2, 65], [2.5, 62], [3.1, 57], [3.4, 57]].forEach(([dl, m], i) => a.o({ w: 'sawtooth', f: M(m) * 1.12, f2: M(m) * .97, d: .15, a: .012, v: .13 * v, lp: 1400, trem: 44, dl: dl * 1.25, pan: clamp(Math.sin(i * 2.3) * .7, -1, 1) })); },
});
Object.assign(VARY, { nokkV: .05, nokkH: .1, lanRing: .04, lanOut: .04, lanLit: .06, lanSmash: .06, deepKnock: .06, wispPop: .1, nokkLie: .05, lightUp: .1, frogsong: 0 });

/* ---------- песня ---------- */
/* пять четвертей — шаг вброд: удар, тишина, удар. Гудит рог, звенит цепочка фонаря; когда фонарь разбит, песня срывается в бег */
function omutSong(a, t, i, hot) {
  const b = a.mus, s = i % 10, bar = i / 10 | 0, dt = hot ? .122 : .178, R = [38, 38, 34, 36, 38, 39, 34, 33][bar & 7], drum = (v, f) => { a.o({ at: t, f, f2: 38, d: .34, v, bus: b, echo: .2 }); a.n({ at: t, type: 'lowpass', f: 520, d: .09, v: v * .38, bus: b }); };
  if (s === 0) drum(.9, 100); if (s === 6) drum(.62, 88); if (hot && (s === 3 || s === 8)) drum(.42, 132); if (!hot && s === 8 && bar & 1) drum(.3, 80);
  if (s === 3 || s === 5 && hot) a.n({ at: t, f: 1500, f2: 620, d: .11, a: .01, v: hot ? .1 : .055, q: 1.3, bus: b }); /* шлепок по воде */
  if (s === 0) { for (const [m, v] of [[R - 12, .13], [R, .13], [R + 7, .06]]) for (const d of [-6, 6]) a.o({ at: t, w: 'sawtooth', f: M(m), det: d, d: dt * 9.4, a: .22, v, lp: hot ? 460 : 300, bus: b }); if (bar % 4 === 3) a.n({ at: t, type: 'lowpass', f: 180, f2: 620, d: dt * 5, a: dt * 5, v: .16, bus: b }); }
  if (hot) { const m = [0, 0, 12, 0, 7, 0, 13, 12, 7, 5][s]; for (const d of [-7, 6]) a.o({ at: t, w: 'sawtooth', f: M(R + m), det: d, d: .13, v: .088, lp: s % 5 ? 760 : 1200, bus: b }); }
  /* рог: зовёт с одного берега, отвечает с другого */
  const L = hot ? [[0, 62, 3], [4, 65, 1], [5, 63, 4], [10, 62, 3], [14, 58, 5], [20, 57, 4], [25, 62, 4], [30, 66, 5], [36, 65, 2], [38, 62, 2]] : [[0, 50, 6], [7, 53, 3], [10, 51, 8], [20, 45, 7], [30, 50, 4], [35, 54, 4], [40, 53, 5], [46, 51, 4], [50, 50, 9]], n = (bar >= 2 || hot) && L.find(q => q[0] === i % (hot ? 40 : 60)); if (n) for (const [d, k] of [[-6, 1], [7, 1], [0, .6]]) a.o({ at: t, w: 'sawtooth', f: M(n[1]) * .97, f2: M(n[1]), ft: .12, det: d, d: dt * n[2], a: .09, v: .074 * k, lp: hot ? 1250 : 820, bus: b, echo: .45 });
  if (!hot && (s === 4 && bar % 2 === 0 || s === 9 && bar % 4 === 1) || hot && s === 9 && bar & 1) { const m = [86, 89, 85, 81][bar % 4]; for (const [q, k] of [[1, 1], [1.5, .4], [2.38, .24]]) a.o({ at: t, w: 'triangle', f: M(m) * q, f2: M(m) * q * .996, d: .9 / q, v: .034 * k, bus: b, echo: .6 }); }
  return dt;
}
Object.assign(MUSIC, { nokk: (a, t, i) => omutSong(a, t, i, false), nokk2: (a, t, i) => omutSong(a, t, i, true) });

/* ---------- омут ---------- */
const OMUT = { waves: [], shards: [], souls: [], dark: 0, sham: null, hushN: 0, storm: 0, bloom: 0, shade: null, shadeCd: 0, mare: null, post: null, lit: -1, sung: 0 };
const nokkNow = () => G.foes.find(f => f.id === 'nokk'), nkSay = (f, s, c = hex('#c8ffd6')) => FX.text(f.x + f.face * 6, f.y - 118 + Math.min(60, f.sink || 0), s, c), LAMPC = '#6ff0c8';
function resetOmut() { Object.assign(OMUT, { waves: [], shards: [], souls: [], dark: 0, sham: null, hushN: 0, storm: 0, bloom: G.bossDead ? 1 : 0, shade: null, shadeCd: 0, mare: null, post: G.bossDead && G.taken.nokkAt ? standPost(G.taken.nokkAt >> 1, G.taken.nokkAt & 1 ? 1 : -1, 0) : null, sung: 0 }); }
const coldPuff = (x, y, n = 10, v = 90) => { for (let i = 0; i < n; i++) { const a = rnd(TAU), k = rnd(.1, 1) * v; part(x + Math.cos(a) * 4, y + Math.sin(a) * 4, Math.cos(a) * k, Math.sin(a) * k - 20, rnd(.3, .9), pick(COLD.slice(2)), { g: -40, drag: 2, glow: true, floor: false }); } };
const waterUp = (x, n = 14, up = 130, w = 14) => { for (let i = 0; i < n; i++) part(x + rnd(-w, w), -rnd(0, 8), rnd(-70, 70), rnd(-up, -20), rnd(.4, .9), pick(WETC), { g: 420, wet: true, floor: false, s: Math.random() < .25 ? 2 : 1 }); plashAt(x, Math.min(3, n / 6)); };

/* ---- волны: пятка посоха бьёт в дно, и от неё в обе стороны катится вал. Его перепрыгивают ---- */
function sendWave(f, i, hot = false) {
  const x = f.x + f.face * 34; OMUT.waves.push({ x, r: 10, v: 158 + i * 30, t: 0, i, hit: 0, k: 0, hot, dmg: hot ? 17 : 15, seed: rnd(9) }); snd('deepKnock', x, 1); snd('splash', x, .6); waterUp(x, 12, 150, 7); shake(2.6 + i * .6); kick(0, 3); ripple(x, 2.2); if (hot) coldPuff(x, -8, 10, 80);
}
function updWaves(dt) {
  for (const q of OMUT.waves) {
    q.t += dt; q.r += q.v * dt; q.k = Math.min(1, q.t * 6) * clamp((330 - q.r) / 60, 0, 1);
    for (const d of [-1, 1]) {
      const b = d < 0 ? 1 : 2, x = q.x + d * q.r; if (q.k < .3 || x < ARENA.x0 - 4 || x > ARENA.x1 + 4) continue; if (Math.random() < dt * 26) part(x + d * rnd(0, 8), -rnd(8, 17), d * rnd(10, 70), rnd(-60, -10), rnd(.2, .45), pick(WETC), { g: 320, wet: true, floor: false }); if (q.hot && Math.random() < dt * 30) part(x - d * rnd(0, 14), -rnd(8, 16), -d * rnd(0, 20), rnd(-46, -16), rnd(.25, .6), pick(COLD.slice(2)), { g: -30, glow: true, floor: false });
      if (q.hit & b) continue; if (Math.abs(x - P.x) < 11) { const r = strikePlayer({ dmg: q.dmg, stam: 28, x: x - d * 20, push: 130, cut: -50, low: true }); if (r !== 'dodge' && r !== 'none') q.hit |= b; }
    }
  }
  OMUT.waves = OMUT.waves.filter(q => q.r < 330);
}

/* ---- блуждающие огни: вылетают из фонаря, подбираются, вспыхивают — и бросаются. Их бьют клинком, а отбитый летит обратно к хозяину ---- */
function freeWisp(f, o) {
  if (G.hurls.length > 9) return; const [x, y] = f.lampAt || [f.x + f.face * 30, f.y - 96], h = Object.assign({ kind: 'wisp', x, y, vx: 0, vy: 0, g: 0, t: 0, a: 0, va: 0, src: f, s: 'out', n: 0, k: 1, hot: 0, seed: rnd(9), wait: .5, flame: new Chain(5, { ...WFLAME }), buf: new Buf(52, 64), cv: document.createElement('canvas') }, o); G.hurls.push(h); coldPuff(x, y, 7, 70); snd('wisp', x, 1); return h;
}
const wispSay = h => { snd('wispPop', h.x, 1); coldPuff(h.x, h.y, 18, 110); FX.ring(h.x, h.y, 24, '#8ff0c8', .22); lamp(h.x, h.y, 70, LAMPC, .2); h.gone = true; };
HURL.wisp = {
  r: 8, light: LAMPC,
  tick(h, dt) {
    h.n += dt; h.t = Math.min(h.t + dt, 4); h.age = (h.age || 0) + dt; const f = h.src, tx = P.x, ty = P.y - 24, dx = tx - h.x, dy = ty - h.y, d = Math.hypot(dx, dy) || 1, go = (vx, vy, k) => { const u = 1 - Math.exp(-k * dt); h.vx += (vx - h.vx) * u; h.vy += (vy - h.vy) * u; }; let hot = 0;
    if (h.back) { /* отбит: летит домой, и хозяину от этого больно */
      hot = 1; if (!f || f.dead) { wispSay(h); return; } const X = f.x - h.x, Y = f.y - 56 - h.y, D = Math.hypot(X, Y) || 1; go(X / D * 380, Y / D * 380, 14); if (Math.random() < .9) part(h.x, h.y, rnd(-10, 10), rnd(-10, 10), .4, pick(C.gold), { g: 0, glow: true, floor: false }); if (D < 26 || h.n > 2) { if (!f.immune() && !f.apart) { f.hurt({ dmg: 26, poise: 30, dir: Math.sign(h.vx) || 1, w: 1.5, cut: 0 }); impact(h.x, h.y, Math.sign(h.vx) || 1, 0, 1.5); snd('hitHard', h.x); G.jit = f; } wispSay(h); return; }
    } else if (h.s === 'out') { go(h.ox, h.oy, 3.4); if (h.n > h.wait) { h.s = 'seek'; h.n = 0; } }
    else if (h.s === 'seek') { const v = h.v || 86, w = Math.sin(h.age * 3 + h.seed) * 34; go(dx / d * v - dy / d * w, dy / d * v + dx / d * w * .6, 2.6); if (d < 66 && h.n > .3) { h.s = 'flare'; h.n = 0; } else if (h.n > 5) h.s = 'fade'; }
    else if (h.s === 'ring') { const a = h.an + h.age * 1.15, R = 92; /* срываются с рогов и обступают героя кругом */ h.cx = lerp(h.cx, P.x, 1 - Math.exp(-3.2 * dt)); const X = h.cx + Math.cos(a) * R, Y = Math.min(-12, P.y - 40 + Math.sin(a) * 44); go((X - h.x) * 6, (Y - h.y) * 6, h.age < .7 ? 7 : 12); if (h.n > h.wait) { h.s = 'flare'; h.n = 0; } }
    else if (h.s === 'flare') { hot = smooth(h.n / .3); go(-dx / d * 34, -dy / d * 34 - 6, 6); if (!h.g1) { h.g1 = true; FX.glint(h.x, h.y - 9); snd('flame', h.x, .4); } if (h.n > .4) { h.s = 'dart'; h.n = 0; const X = P.x + P.vx * .1 - h.x, D = Math.hypot(X, dy) || 1; h.vx = X / D * 292; h.vy = dy / D * 292; snd('swing', h.x, 1); } }
    else if (h.s === 'dart') { hot = 1; if (Math.random() < .9) part(h.x, h.y, rnd(-14, 14), rnd(-20, 10), rnd(.25, .6), pick(COLD.slice(2)), { g: -20, glow: true, floor: false }); if (h.n > .5) { h.s = 'fade'; h.vx *= .5; h.vy = -30; } }
    if (h.s === 'fade' && !h.back) { h.k -= dt * 2.2; h.vx *= Math.exp(-3 * dt); h.vy = lerp(h.vy, -26, 1 - Math.exp(-3 * dt)); if (h.k <= 0) { h.gone = true; return; } }
    h.hot += (hot - h.hot) * Math.min(1, dt * 12); h.x += h.vx * dt; h.y = Math.min(h.y + h.vy * dt, h.s === 'dart' || h.back ? 0 : -9); h.flame.step(h.x, h.y + 5, 1, 0, dt);
    if (!h.back && h.s !== 'fade' && h.s !== 'out' && h.s !== 'ring' && Math.abs(h.x - P.x) < Math.max(13, bladeOut(h)) && h.y > P.y - 48 && h.y < P.y + 3) {
      const r = strikePlayer({ dmg: h.dmg || 12, stam: 22, x: h.x - Math.sign(h.vx || dx) * 24, push: 60, parry: true, cut: 0, it: h }); if (r === 'parry') { h.back = true; h.n = 0; h.vx = -h.vx * .6; h.vy = -60; FX.text(h.x, h.y - 26, 'К хозяину!', C.gold[2]); } else if (r === 'hit') { P.st = Math.max(-6, P.st - 26); P.stLock = .8; if (G.t - (OMUT.sap ?? -9) > 2.2 || G.t < OMUT.sap) { OMUT.sap = G.t; FX.text(P.x, P.y - 62, 'Силы уходят', COLD[3]); } wispSay(h); } else if (r === 'block' || r === 'broken') wispSay(h);
    }
  },
  art(h) { const b = h.buf.clear(), T = G.t + h.seed; drawWisp(b, 26, 38, { hot: h.hot, wide: h.hot, lid: T % 3.3 < .1 ? 0 : 1, jaw: Math.max(h.hot, .1 + Math.sin(T * 2.3) * .08), lx: clamp(h.vx * .02 + Math.sign(P.x - h.x) * .8, -2, 2), ly: clamp(h.vy * .02, -1, 1) }, { flame: h.flame.p.map(q => ({ x: 26 + q.x - h.x, y: 38 + q.y - h.y })) }); b.outline(EDGE); if (h.k < 1) b.map((c, x, y) => hash2(x, y, 3) < h.k ? c : 0); return b.canvas(h.cv); },
};

/* ---- который из них ---- */
/* Задул фонарь, а в тумане их уже несколько. Стоят одинаково, глаз не видно. Все, кроме одного, — обман:
   под настоящим в чёрной воде дрожат его фигура и огонь, под ложными вода пуста */
function splitLights(f) {
  const n = V.w >= 340 ? 4 : 3, gap = n > 3 ? 112 : 104, half = (n - 1) * gap / 2, cx = clamp(P.x + f.face * 18, ARENA.x0 + 84 + half, ARENA.x1 - 60 - half), real = Math.random() * n | 0;
  OMUT.sham = { s: 'part', t: 0, F: f.face, n: 0, max: 3 + Math.min(2, OMUT.hushN), T: Math.max(.36, .56 - OMUT.hushN * .07), see: 0, k: 1, wait: 5.2, q: Array.from({ length: n }, (_, i) => ({ x0: f.x, x: f.x, x1: cx - half + i * gap, real: i === real, k: i === real ? 1 : 0, z: 0 })) }; OMUT.hushN++; snd('lanLit', f.x, 1.1); for (let i = 1; i < n; i++) later(i * .13, () => OMUT.sham && snd('lanLit', cx - half + i * gap, .9));
}
/* обман кончился: ложные тают, хозяин остаётся один */
function endLights(f) { const S = OMUT.sham; if (!S || S.s === 'end') return; S.s = 'end'; S.t = 0; f.under = f.apart = false; f.x = S.q.find(q => q.real).x; f.vx = 0; f.face = f.toP(); S.q = S.q.filter(q => !q.real); for (const q of S.q) { coldPuff(q.x + S.F * 38, -74, 12, 80); ripple(q.x, 1.6); } }
function updSham(dt) {
  const S = OMUT.sham; if (!S) return; const f = nokkNow(), q = S.q; if (!f) { OMUT.sham = null; return; } S.t += dt;
  if (S.s === 'end') { S.k -= dt * 3.2; if (S.k <= 0) OMUT.sham = null; return; }
  if (S.s === 'part') { const u = smooth(clamp(S.t / .85, 0, 1)); for (const o of q) { o.x = lerp(o.x0, o.x1, u); o.k = Math.max(o.k, clamp(S.t * 2.4, 0, 1)); } if (S.t > 1.05) { S.s = 'mix'; S.t = 0; S.pair = null; } }
  else if (S.s === 'mix') {
    if (!S.pair) { if (S.n >= S.max) { S.s = 'wait'; S.t = 0; return; } S.n++; S.t = 0; const L = q.slice().sort((a, b) => a.x - b.x), i = S.n === 1 ? Math.max(0, Math.min(L.length - 2, L.findIndex(o => o.real))) : Math.random() * (L.length - 1) | 0, j = Math.random() < .35 && i + 2 < L.length ? i + 2 : i + 1; S.pair = [L[i], L[j]]; for (const [a, b, z] of [[L[i], L[j], 1], [L[j], L[i], -1]]) { a.x0 = a.x; a.to = b.x; a.z = z; } snd('swing2', (L[i].x + L[j].x) / 2, .5); snd('lanRing', L[i].x, .7); }
    const u = smooth(clamp(S.t / S.T, 0, 1)); for (const o of S.pair) { o.x = lerp(o.x0, o.to, u); if (Math.random() < dt * 16) ripple(o.x, .7); } if (S.t > S.T + .1) S.pair = null;
  } else if (S.s === 'wait') { S.see = clamp((S.t - .25) / .7, 0, 1); if (S.t > S.wait) { endLights(f); f.strikeOut(); return; } if ((S.ring = (S.ring || 0) - dt) < 0) { S.ring = 1.3; snd('lanRing', pick(q).x, .35); } }
  f.x = q.find(o => o.real).x;
}
/* клинок героя находит в темноте фигуру: свою или пустую */
function omutSmite(x0, x1, y1, w, o, y0) {
  let n = 0; if (o.foe || LAND.id !== 'bog') return 0;
  for (const h of G.hurls) if (h.kind === 'wisp' && !h.back && !h.gone && h.k > .5 && h.x > x0 - 7 && h.x < x1 + 7 && h.y > y0 - 9 && h.y < y1 + 9) { wispSay(h); might(MIGHT.hit * .5); n++; }
  const S = OMUT.sham, f = nokkNow(); if (!S || !f || o.soft || S.s !== 'wait' && S.s !== 'mix') return n; const q = S.q.filter(q => x1 > q.x - 20 && x0 < q.x + 20).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0]; if (!q) return n;
  if (q.real) { endLights(f); f.found(); } else { const x = q.x; endLights(f); FX.ring(x, -52, 54, '#8ff0c8', .3); coldPuff(x, -50, 34, 170); snd('nokkLie', f.x, 1.2); snd('flame', x, .9); lamp(x, -50, 120, LAMPC, .3); shake(2.4); FX.text(x, -112, 'Обман', COLD[3]); strikePlayer({ dmg: 9, stam: 24, x, push: 150, unblock: true, cut: -30 }); if (!G.seen.hush) { G.seen.hush = 1; hint('У лжи нет отражения', 'смотри не на огни, а в воду', 5); } f.strikeOut(); }
  return n + 1;
}

/* ---- белый конь: вскипит у края омута, взовьётся и промчится насквозь ---- */
function callMare(f) {
  const own = G.taken.steed && !f.sold, dir = own ? f.face : P.x - ARENA.x0 > ARENA.x1 - P.x ? 1 : -1, x = own ? clamp(f.x - dir * 170, ARENA.x0 + 36, ARENA.x1 - 36) : dir > 0 ? ARENA.x0 + 34 : ARENA.x1 - 34; const h = new Steed(x); h.y = 0; h.face = dir; h.melt = 1.15; OMUT.mare = { h, dir, s: 'up', t: 0, hit: false, own, hoof: 0 }; if (own) f.sold = 1; waterUp(x, 26, 170); snd('splash', x, 1.2); snd('neigh', x, 1.3);
}
function updMare(dt) {
  const q = OMUT.mare; if (!q) return; const h = q.h, f = nokkNow(); q.t += dt; h.t += dt; h.flash = Math.max(0, h.flash - dt);
  if (q.s === 'up') { h.melt = clamp(1.15 - q.t * 2.6, 0, 1.15); h.vx = 0; if (Math.random() < dt * 30 && h.melt > .1) waterUp(h.x + rnd(-20, 20), 2, 90); if (q.t > .98) { q.s = 'run'; q.t = 0; snd('hoof', h.x, 1.6); waterUp(h.x, 14, 120); } }
  else if (q.s === 'run') {
    h.vx = lerp(h.vx, q.dir * 292, 1 - Math.exp(-7 * dt)); h.x += h.vx * dt; h.ph += Math.abs(h.vx) * dt / cycSteed(h.vx) * TAU; if ((q.hoof -= Math.abs(h.vx) * dt) < 0) { q.hoof = 26; snd('hoof', h.x, 1); waterUp(h.x - q.dir * 18, 4, 90); shake(.7); }
    if (!q.hit && Math.abs(h.x + q.dir * 26 - P.x) < 26 && P.y > -46) { const r = strikePlayer({ dmg: 27, stam: 60, x: h.x - q.dir * 10, push: 260, unblock: true, fell: true, cut: -36 }); if (r !== 'dodge' && r !== 'none') q.hit = true; }
    if (q.own && f && !f.dead && !q.kicked && Math.abs(h.x + q.dir * 24 - f.x) < 26) { q.kicked = true; f.betrayed(q.dir); } if (q.dir > 0 ? h.x > ARENA.x1 - 40 : h.x < ARENA.x0 + 40) { q.s = 'dive'; q.t = 0; waterUp(h.x, 34, 220); snd('splash', h.x, 1.4); snd('neigh', h.x, .5); }
  } else { h.vx *= Math.exp(-5 * dt); h.x += h.vx * dt; h.ph += dt * 5; h.melt = clamp(q.t * 2.4, 0, 1.2); if (h.melt >= 1.15) { OMUT.mare = null; return; } } h.y = 0; h.simCloth(dt);
}

/* ---- посох остался стоять ---- */
/* lost — фонаря ещё нет, на крюке занялся один тёплый огонёк. В следующий раз там уже висит новый фонарь: кто-то с избушкой на ногах постарался */
const standPost = (x, F, lost, a = -84 * RAD, h = 58) => ({ x, y: 4, face: F, a, h, lost, t: 0, rx: NKPOST.x, ry: NKPOST.y, cv: null, lan: 0, flick: 0 });
function updPost(dt) { const q = OMUT.post; if (!q) return; q.t += dt; q.lan = Math.sin(G.t * 1.3) * .07 + Math.sin(G.t * .53) * .05; if (q.fresh) { q.a = lerp(q.a, (q.face > 0 ? -80 : -80) * RAD, 1 - Math.exp(-1.2 * dt)); q.lost = clamp((q.t - 2.4) / 1.6, 0, 1); if (q.t > 2.4 && !q.lit) { q.lit = 1; snd('lightUp', q.x, 1.4); } } if (Math.random() < dt * 5 && q.at && (q.lost > .3 || !q.fresh)) part(q.at[0] + rnd(-3, 3), q.at[1] - 8, rnd(-6, 6), rnd(-34, -12), rnd(.6, 1.4), pick(C.ember), { g: -10, glow: true, floor: false }); }

/* ---------- удары ---------- */
const nkSlap = (f, u, k = 1) => { const x = f.x + f.face * u; waterUp(x, 12 * k, 150 * k, 16); snd('splash', x, .8 * k); shake(2.6 * k); kick(0, 3 * k); smite(x - 20, x + 20, ground(x) - 50, ground(x) + 4, f.face, 2, null, { from: x }); };
const NA = {
  cut: { anim: 'nkCut', glint: .5, from: .87, to: .975, lo: -10, hi: 150, dmg: 23, stam: 40, push: 180, cut: 60, heavy: true, reach: 84, dash: [[.79, .92, 270]], hang: [.75, .3, .14, .36], smear: [.79, 1.04], cues: [[.2, f => snd('nokkH', f.x, 1)], [.93, f => nkSlap(f, 104)]], next: 1.2, rest: [.35, .8] },
  back: { anim: 'nkBack', glint: .2, from: .46, to: .545, lo: -10, hi: 134, dmg: 20, stam: 36, push: 170, cut: -52, reach: 78, lock: .34, dash: [[.42, .54, 250]], smear: [.42, .66], cues: [[.46, f => { waterUp(f.x + f.face * 60, 10, 190, 26); }]], next: .86, rest: [.35, .8] },
  spin: { spin: 'nokk', glint: .24, hits: [{ from: .52, to: .59, side: -1 }, { from: .65, to: .73 }, { from: .75, to: .81, side: -1 }, { from: .85, to: .92 }, { from: .94, to: 1, side: -1 }, { from: 1.04, to: 1.12 }], lo: 0, hi: 118, dmg: 15, stam: 30, cut: 4, lock: .42, dash: [[.5, 1.08, 84]], rest: [.45, .9] },
  gore: { anim: 'nkGore', glint: .54, from: .88, to: 1.24, lo: -4, hi: 90, dmg: 27, stam: 60, push: 240, cut: -62, unblock: true, fell: true, through: true, heavy: true, lock: .78, dash: [[.86, 1.16, 520]], cues: [[.26, f => snd('snort', f.x, 1.2)], [.5, f => { waterUp(f.x + f.face * 14, 9, 120, 8); snd('plash', f.x, 1); }], [.86, f => { snd('nokkH', f.x, 1.2); waterUp(f.x, 18, 150); }], [1, f => waterUp(f.x, 12, 130)], [1.16, f => { waterUp(f.x + f.face * 30, 16, 210); shake(2); }]], rest: [.55, 1.05] },
  claw: { anim: 'nkClaw', glint: .12, from: .41, to: .51, lo: -6, hi: 90, dmg: 15, stam: 26, push: 130, cut: 34, reach: 48, lock: .3, dash: [[.36, .46, 210]], next: .62, rest: [.3, .65] },
  knock: { anim: 'nkKnock', glint: .42, from: 9, to: 9, lo: 0, hi: 0, dmg: 0, unblock: true, mute: true, lock: .5, cues: [[.74, f => sendWave(f, 0, f.phase === 2)], [1.22, f => sendWave(f, 1, f.phase === 2)], [1.78, f => sendWave(f, 2, f.phase === 2)]], rest: [.3, .7] },
  wisp: { anim: 'nkWisp', glint: .3, from: 9, to: 9, lo: 0, hi: 0, dmg: 0, mute: true, lock: .5, cues: [[.5, f => snd('swing2', f.x, .8)], [.74, f => freeWisp(f, { ox: f.face * 40, oy: -34, wait: .9 })], [.96, f => { snd('swing2', f.x, .8); freeWisp(f, { ox: -f.face * 46, oy: -20, wait: 1.2 }); }], [1.18, f => freeWisp(f, { ox: f.face * 84, oy: 4, wait: 1.5 })]], rest: [.6, 1.1] },
  hush: { anim: 'nkHush', glint: 9, from: 9, to: 9, lo: 0, hi: 0, dmg: 0, mute: true, lock: .3, hush: true, end: 1.62, cues: [[.34, f => { if (G.taken.hush1) return; G.taken.hush1 = 1; nkSay(f, 'Который — я?'); }], [.84, f => { snd('lanOut', f.x, 1.3); coldPuff(...(f.lampAt || [f.x, -80]), 14, 60); AU.muffle?.(.8); }]], rest: [0, 0] },
  call: { anim: 'nkCall', glint: .4, from: 9, to: 9, lo: 0, hi: 0, dmg: 0, mute: true, lock: .3, cues: [[.62, f => { snd('nokkV', f.x, 1.2); shake(2); }], [.95, f => { f.cd.call = rnd(16, 24); callMare(f); }]], rest: [.5, .9] },
  rise: { anim: 'nkRise', glint: .02, from: .17, to: .37, lo: -34, hi: 74, dmg: 25, stam: 46, push: 180, cut: -74, unblock: true, fell: true, heavy: true, lock: .02, cues: [[.12, f => { waterUp(f.x + f.face * 14, 34, 250, 24); snd('splash', f.x, 1.5); snd('nokkH', f.x, 1.2); shake(3.4); kick(0, -4); }]], next: .92, rest: [.4, .8] },
}, NB = {};
for (const n of ['cut', 'back', 'gore', 'knock', 'rise', 'call']) NB[n] = { ...NA[n], anim: NA[n].anim + '2', dmg: Math.round(NA[n].dmg * 1.1), rest: NA[n].rest.map(v => v * .75) };
Object.assign(NB.cut, { glint: .42, from: .78, to: .87, dash: [[.68, .8, 290]], hang: [.65, .32, .14, .36], smear: [.68, .94], next: 1.1, cues: [[.18, f => snd('nokkH', f.x, 1)], [.81, f => { nkSlap(f, 104, 1.1); coldPuff(f.x + f.face * 104, -8, 14, 120); }]] });
Object.assign(NB.back, { glint: .18, from: .42, to: .5, dash: [[.38, .5, 270]], smear: [.38, .62], next: .8 });
Object.assign(NB.gore, { cues: NA.gore.cues.concat([[1.17, f => { for (let i = 0; i < 5; i++) coldPuff(f.x - f.face * i * 24, -5, 4, 50); }]]) });
Object.assign(NB, {
  spin: { ...NA.spin, spin: 'nokk2', glint: .22, hits: [{ from: .5, to: .57, side: -1 }, { from: .66, to: .73 }, { from: .75, to: .82, side: -1 }, { from: .85, to: .92 }, { from: .95, to: 1.01, side: -1 }, { from: 1.05, to: 1.11 }, { from: 1.15, to: 1.2, side: -1 }, { from: 1.24, to: 1.32 }], hi: 112, dmg: 15, dash: [[.46, 1.3, 96]], rest: [.45, .85] },
  reap: { anim: 'nkReap', glint: .46, from: .82, to: .92, lo: -16, hi: 152, dmg: 22, stam: 40, push: 170, cut: 5, low: true, reach: 82, lock: .56, dash: [[.77, .9, 260]], hang: [.72, .28, .12, .3], smear: [.77, 1.02], cues: [[.24, f => snd('nokkH', f.x, .9)], [.85, f => { for (let i = 0; i < 6; i++) later(i * .016, () => waterUp(f.x + f.face * (20 + i * 22), 4, 120, 8)); snd('splash', f.x + f.face * 60, .7); }]], rest: [.35, .75] },
  /* круг огней: пятеро встают хороводом и бросаются по одному */
  ring: { anim: 'nkCall2', glint: .4, from: 9, to: 9, lo: 0, hi: 0, dmg: 0, mute: true, song: true, lock: .3, cues: [[.62, f => { snd('nokkV', f.x, 1.2); shake(2.4); }], [.8, f => { f.cd.ring = rnd(13, 19); const a0 = rnd(TAU); for (let i = 0; i < 5; i++) freeWisp(f, { x: f.x + f.face * 6 + (i - 2) * 15, y: f.y - 128 + Math.abs(i - 2) * 9, cx: P.x, an: a0 + i * TAU / 5, s: 'ring', wait: 1.35 + i * .36, dmg: 11 }); }]], rest: [1.3, 1.9] },
});

/* ---------- хозяин топи ---------- */
/* sink — насколько он в воде, brim — строка, ниже которой его не видно: дно. veil — сколько на нём тумана */
class Nokk extends Champion {
  constructor(x, o = {}) {
    const named = G.taken.nokkname; super('nokk', x, 'nokk', Object.assign({ title: named ? 'Нёкк, хозяин топи' : 'Хозяин топи', fell: [named ? 'НЁКК' : 'ХОЗЯИН ТОПИ', 'УГАС'], voice: 'nokkV', hpMax: 1880, poiseMax: 172, r: 20, mid: 42, tall: 92, souls: 1500, eyeC: '#2f8a68', kneelT: [.3, 2.7, 3.4], recoilT: 1.06, reelT: 1, dieT: 5, pad: 40, gore: ramp('#0f2a28 #2f6a5e #9ad8c0') }, o), [460, 360, 220, 290]);
    Object.assign(this, { cyc: v => cycOf(v, 2.8), brim: 6, sink: 96, veil: 0, gap: 100, cd: { hush: 6, call: 12, dive: 7, knock: 2, wisp: 3, ring: 5 }, named: 0, waitT: rnd(6, 9), read: 0, lan: { x: 0, y: 0, vx: 0, vy: 0, on: false }, swing: 0, dim: 0 }); this.x = this.seat();
  }
  seat() { return SEATX - 74; }
  mark(...L) { while (this.cue < L.length && this.t >= L[this.cue][0]) { const f = L[this.cue++][1], s = this.state; f(); if (this.state !== s) return; } }
  thump(x) { if (this.sink > 30) return; ripple(x, 1.5); if (Math.abs(x - P.x) < 300) { snd('plash', x, .5); snd('stompB', x, .3); } for (let i = 0; i < 4; i++) part(x + rnd(-7, 7), -1, rnd(-40, 40), rnd(-90, -26), rnd(.25, .5), pick(WETC), { g: 400, wet: true }); }
  pace() { return this.state === 'atk' && !this.atk.hush ? this.phase === 2 ? 1.08 : 1 : 1; }
  immune() { return super.immune() || this.under || ['sink', 'sham'].includes(this.state); }
  rouse() { this.x = this.seat(); super.rouse(); }
  greet() { this.x = clamp(this.seat(), ARENA.x0 + 60, ARENA.x1 - 60); this.set('roar'); this.brief = true; }
  /* древко против клинка: стойку выдаёт холодный блик, сильный удар её сносит */
  guard(o) {
    if (this.state !== 'fend' || o.crit || o.dir !== -this.face) { if (!o.heavy) this.read++; return null; } this.dmgT = Math.max(this.dmgT, G.t - 1.3);
    if (o.heavy || !o.blade) { this.poise -= o.poise * 1.5; this.plan = []; snd('blockBig', this.x); FX.sparks(this.x + this.face * 30, this.y - 46, -o.dir, 18); this.hp = Math.max(1, this.hp - Math.round(o.dmg * .5)); this.checkPoise(); if (this.state !== 'kneel') { this.set('recoil'); this.vx = o.dir * 70; FX.text(this.x, this.y - this.tall - 12, 'Стойка сбита', C.spark[1]); } return 'hit'; }
    this.set('foil'); this.read = 0; this.vx = o.dir * 20; return 'parry';
  }
  turning() { if (this.phase === 1 && this.hp < this.hpMax * .55) { this.phase = 2; this.plan = []; this.lift = 0; this.set('cast'); this.poise = this.poiseMax; return true; } return false; }
  /* магия рассыпалась: огни гаснут, он на одном колене */
  broken() { this.poise = this.poiseMax; this.dmgT = G.t; this.flash = FLASH; this.plan = []; this.under = this.apart = false; this.sink = 0; this.set('kneel'); this.vx = 0; }
  found() { this.hp = Math.max(1, this.hp - 80); this.lastDmg = 80; this.broken(); this.veil = Math.min(this.veil, .7); snd('hitBig', this.x); snd('lanLit', this.x, 1.3); freeze(.09); shake(6); FX.ring(this.x, -52, 70, '#ffe2a8', .34); coldPuff(this.x, -50, 26, 150); FX.text(this.x, -126, 'Нашёл!', C.gold[2]); might(MIGHT.crit); if (this.hp < this.hpMax * .55 && this.phase === 1) later(2.2, () => { if (!this.dead && this.state === 'kneel') this.turning(); }); }
  strikeOut() { this.cd.hush = rnd(20, 28); this.cd.dive = Math.max(this.cd.dive, 4); if (P.state === 'die') { this.set('idle'); return; } this.begin(this.dist() < 86 ? NA.cut : NA.gore); this.t = .2; }
  callName() { this.named |= this.phase; this.hp = Math.max(1, this.hp - 60); this.lastDmg = 60; if (OMUT.sham) endLights(this); this.broken(); for (const h of G.hurls) if (h.kind === 'wisp') wispSay(h); snd('nokkV', this.x, 1.2); snd('lanLit', this.x, 1); shake(5); FX.ring(this.x, this.y - 50, 110, '#ffe2a8', .4, .7); nkSay(this, this.phase === 1 ? 'Кто сказал тебе моё имя?' : 'Не смей… звать меня…'); }
  betrayed(dir) { if (OMUT.sham) endLights(this); this.hp = Math.max(1, this.hp - 80); this.lastDmg = 80; this.broken(); this.x = clamp(this.x + dir * 24, ARENA.x0 + this.pad, ARENA.x1 - this.pad); snd('hitBig', this.x); freeze(.1); shake(7); kick(dir * 6, 2); waterUp(this.x, 18, 170); nkSay(this, 'Предатель!'); }
  choose(d) {
    const p = Math.random(), L = [], two = this.phase === 2, T = two ? NB : NA, cd = this.cd, ok = n => cd[n] <= 0 ? 1 : 0, add = (w, a, ...n) => { if (w > 0) L.push([a, w, n]); }, k = this.hp / this.hpMax;
    if (!two && ok('hush') && OMUT.hushN < (k < .7 ? 2 : 1) && k < .93) return [NA.hush]; if (two && ok('ring') && !OMUT.shade && k < .5 && p < .4) return [NB.ring];
    if (d < 84) { add(2.6, NA.claw, ...(p < .7 ? [T.cut] : [])); add(3, T.cut, ...(p < .6 ? [T.back] : [])); add(1.5, T.back, ...(p < .4 ? [NA.claw] : [])); add(1.7, T.spin); add(2.2 * ok('dive'), 'sink'); add(two ? 2.2 : 0, NB.reap); add(1.4 * ok('knock'), T.knock); add(two ? 0 : 1.2 * ok('wisp'), NA.wisp); }
    else if (d < 160) { add(3.2, T.cut, ...(p < .6 ? [T.back] : [])); add(2, T.gore); add(1.4 * ok('knock'), T.knock); add(1.5 * ok('wisp'), NA.wisp); add(two ? 2.8 : 0, NB.reap, ...(p < .3 ? [T.cut] : [])); add(ok('dive'), 'sink'); }
    else { add(2.6, T.gore); add(2.4 * ok('knock'), T.knock); add(2.6 * ok('wisp'), NA.wisp); add(2.2 * ok('dive'), 'sink'); add((G.taken.steed && this.sold ? 0 : 2.6) * ok('call') * (OMUT.mare ? 0 : 1), T.call); add(two && !OMUT.shade ? 2 * ok('ring') : 0, NB.ring); }
    if (!two && ok('hush') && OMUT.hushN && d > 60) add(1.6, NA.hush); if (!L.length) add(1, T.cut); const q = this.draw1(L); if (q[0] === T.knock) cd.knock = rnd(6, 9); if (q[0] === NA.wisp) cd.wisp = rnd(8, 12); return [q[0], ...q[2]];
  }
  start(a) { super.start(a); if (a === NA.hush) this.cd.hush = rnd(22, 30); if (this.phase === 2 && OMUT.shade && !this.mirage) OMUT.shade.echo(a); }
  after(a) { if (a.hush) { this.under = this.apart = true; this.set('sham'); splitLights(this); return; } super.after(a); }
  spark() { const a = this.atk; if (a.anim === 'nkRise' || a.anim === 'nkRise2') return [this.x + this.face * 14, -16]; if (a.anim === 'nkGore' || a.anim === 'nkGore2') return this.head ? [this.wx(this.head[0]) + this.face * 10, this.wy(this.head[1]) - 30] : [this.x, -60]; if (a === NA.claw && this.hand2) return [this.wx(this.hand2[0]), this.wy(this.hand2[1])]; const q = this.lampAt; return q ? [clamp(q[0], this.x - 110, this.x + 110), Math.min(q[1], -10)] : super.spark(); }
  update(dt) {
    for (const k in this.cd) this.cd[k] -= dt; super.update(dt); const s = this.state, a = this.atk, rise = s === 'atk' && (a.anim === 'nkRise' || a.anim === 'nkRise2'); if (this.x < this.lx - 40 || this.x > this.lx + 40) this.lan.on = false; this.lx = this.x;
    if (rise) this.sink = lerp(150, 0, smooth(clamp((this.t - .01) / .2, 0, 1))); else if (!['sleep', 'wait', 'wake', 'sink', 'under', 'die'].includes(s)) this.sink = Math.max(0, this.sink - dt * 190);
    const hid = s === 'sham' || s === 'atk' && a.hush && this.t > .9; this.veil += ((hid ? 1 : 0) - this.veil) * (1 - Math.exp(-dt * (hid ? 5 : 3.4))); if (this.veil < .01) this.veil = 0; if (this.look().fire !== this.wasFire) { this.wasFire = this.look().fire; this.lan.on = false; }
    if (this.sink > 4 && this.sink < 140 && Math.random() < dt * 7) ripple(this.x + rnd(-16, 16), rnd(.5, 1.1));
  }
  act(s, dt, d) {
    const F = this.face, two = this.phase === 2;
    if (s === 'sleep' || s === 'wait') { this.vx = 0; this.face = -1; this.x = this.seat(); this.sink = 96 + Math.sin(G.t * .7) * 1.5; return; }
    if (s === 'wake') {
      this.vx = 0; this.sink = 96 * (1 - smooth(clamp((this.t - 1.1) / 1.7, 0, 1))); if (this.t > 1 && this.t < 3 && Math.random() < dt * 40) part(this.x + rnd(-30, 30), -rnd(4, clamp((this.t - 1) * 60, 6, 96)), rnd(-10, 10), rnd(10, 60), rnd(.3, .7), pick(WETC), { g: 300, wet: true });
      this.mark([.2, () => snd('lanRing', this.x, .8)], [.5, () => nkSay(this, 'Заблудился, путник?')], [1.1, () => { snd('gurgle', this.x, .9); snd('splash', this.x, .7); waterUp(this.x, 14, 90, 26); }], [1.9, () => waterUp(this.x, 10, 70, 26)], [3.2, () => { snd('lanRing', this.x, 1); nkSay(this, 'Иди на свет…'); }], [4.9, () => { this.set('roar'); this.brief = false; }]);
    } else if (s === 'roar') {
      this.vx = 0; if (this.t < .5) this.face = this.toP(); this.mark([.05, () => { if (this.brief && this.sink > 20) { snd('splash', this.x, 1); waterUp(this.x, 20, 130, 26); } }], [.72, () => { snd('nokkV', this.x, 1.3); shake(4); lamp(this.x, this.y - 60, 160, LAMPC, .4); }], [1.5, () => { AU.music('nokk'); snd('deepKnock', this.x, 1.1); snd('splash', this.x, .8); waterUp(this.x + F * 34, 18, 190); shake(5); kick(0, 5); ripple(this.x, 2.6); if (d < 90) P.vx = Math.sign(P.x - this.x || 1) * 200; }], [2.2, () => { this.cool = .3; this.set('idle'); }]);
    } else if (s === 'cast') { /* свет больше не нужен: фонарь — вдребезги, огонь — на рога */
      this.vx *= .8; this.mark([.05, () => { AU.music(null); clearField(); OMUT.waves = []; if (OMUT.sham) endLights(this); this.under = this.apart = false; snd('nokkH', this.x, 1.2); }], [.5, () => nkSay(this, 'Хватит света.')], [1.23, () => this.smash()], [1.7, () => { snd('flame', this.x, 1.4); lamp(this.x, this.y - 96, 130, LAMPC, .4); }], [2.2, () => { OMUT.storm = Math.max(OMUT.storm, .01); snd('nokkV', undefined, 1.4); shake(7); FX.ring(this.x, this.y - 80, 150, '#c8ffd6', .5, .8); lamp(this.x, this.y - 80, 190, LAMPC, .5); AU.music('nokk2'); for (let i = 0; i < 6; i++) waterUp(this.x + rnd(-130, 130), 5, 130); if (d < 110) P.vx = Math.sign(P.x - this.x || 1) * 260; }], [2.9, () => raiseShade(this)], [3.35, () => { this.cool = .3; this.set('idle'); }]);
    } else if (s === 'sink') { this.vx *= Math.exp(-8 * dt); this.sink = 110 * smooth(clamp((this.t - .2) / .5, 0, 1)); if (this.t > .2 && Math.random() < dt * 60) waterUp(this.x + rnd(-24, 24), 2, 110); this.mark([.22, () => { snd('splash', this.x, 1.2); snd('gurgle', this.x, .6); waterUp(this.x, 20, 170, 26); shake(2); }], [.76, () => { this.under = true; this.set('under'); this.cd.dive = rnd(9, 14); this.uT = rnd(1, 1.5) * (two ? .85 : 1); this.stop = 0; }]); }
    else if (s === 'under') this.swim(dt);
    else if (s === 'sham') { this.vx = 0; }
    else if (s === 'fend') { const f = this.toP(), k = (this.t - .16) / .46; this.vx = d > 84 ? lerp(this.vx, F * 20, .1) : this.vx * .84; if (this.t < .3) this.face = f; if (this.hand && this.t > .16 && Math.floor(k) !== Math.floor(k - dt / .46)) { FX.glint(this.wx(this.hand[0]) + F * 8, this.wy(this.hand[1]) - 26, 'cold'); G.glints[G.glints.length - 1].big = true; } if (this.t > this.fendT || f !== F && this.t > .4 || d > 140) { this.cool = rnd(0, .15); this.set('idle'); } }
    else if (s === 'foil') { this.vx *= .84; if (this.t > .24) { const T = two ? NB : NA; if (Math.random() < .5) { this.begin(NA.claw, T.cut); this.t = .16; } else { this.begin(T.cut, T.back); this.t = .5; this.g1 = false; } } }
    else if (s === 'idle') this.stalk(dt, d);
  }
  smash() { this.lit = 1; const [x, y] = this.lampAt || [this.x, this.y - 110]; snd('lanSmash', x, 1.5); shake(6); freeze(.08); kick(0, 4); FX.sparks(x, y, 1, 16); FX.sparks(x, y, -1, 16); FX.ring(x, y, 64, '#c8ffd6', .3); lamp(x, y, 150, '#c8ffd6', .3); coldPuff(x, y, 34, 200); for (let i = 0; i < 16; i++) part(x, y, rnd(-150, 150), rnd(-190, 10), rnd(.6, 1.2), pick(i & 1 ? WISP.iron : COLD.slice(3)), { g: 520, s: Math.random() < .5 ? 2 : 1, glow: !(i & 1) }); }
  /* бредёт по дну и всё время держится лицом к герою */
  stalk(dt, d) {
    if (P.state === 'die') { this.vx *= .9; return; } const two = this.phase === 2, v = two ? 64 : 46; this.face = d > 10 ? this.toP() : this.face; const F = this.face, near = this.cool > 0 ? this.gap : 78, wall = (F > 0 ? this.x - ARENA.x0 : ARENA.x1 - this.x) < this.pad + 12; this.vx = lerp(this.vx, d > near + 8 ? F * v * (d > 170 ? 1.4 : 1) : d < near - 26 && this.cool > .2 && !wall ? -F * v * .8 : 0, 1 - Math.exp(-5 * dt));
    this.waitT -= dt; this.read = Math.max(0, this.read - dt * .5); if (this.cool > 0 && d < 100 && d > 30 && (this.waitT <= 0 || this.read >= 3)) { this.waitT = rnd(8, 13); this.read = 0; this.set('fend'); this.fendT = rnd(.9, 1.4); snd('wardB', this.x, 1.3); if (!G.seen.fend) { G.seen.fend = 1; hint('Синий блик — ждёт удара', 'бей сильно, обойди или пережди', 4.6); } return; }
    if (this.cool <= 0 && P.state !== 'downed' && !(P.state === 'drink' && this.cool > -.2)) { if (d < 150 || this.cool < -.8 || Math.random() < dt * (d > 170 ? 2.6 : .9)) { this.gap = rnd(88, 140); const q = this.choose(d); if (q[0] === 'sink') this.set('sink'); else this.begin(...q); } }
  }
  /* под водой: наружу торчат концы рогов, под ними плывёт свет. Рога ушли, вода закипела — сейчас выскочит */
  swim(dt) {
    const go = this.t < this.uT, back = clamp(P.x - P.face * 58, ARENA.x0 + this.pad, ARENA.x1 - this.pad);
    if (go || Math.abs(back - this.x) > 90 && this.t < this.uT + .5) { this.sink = lerp(this.sink, this.phase === 2 ? 86 : 82, 1 - Math.exp(-6 * dt)); this.vx = lerp(this.vx, clamp((back - this.x) * 5, -215, 215), 1 - Math.exp(-7 * dt)); if (Math.abs(this.vx) > 26) this.face = Math.sign(this.vx); if ((this.rp = (this.rp || 0) - dt) < 0) { this.rp = .08; ripple(this.x, .9); if (Math.random() < .6) part(this.x + this.face * rnd(-8, 12), -1, -this.vx * .2 + rnd(-24, 24), rnd(-70, -20), rnd(.25, .5), pick(WETC), { g: 360, wet: true }); } }
    else { this.vx *= Math.exp(-14 * dt); this.sink = Math.min(170, this.sink + dt * 260); if (!this.stop) { this.stop = this.t; this.face = this.toP(); snd('gurgle', this.x, 1.1); } if (Math.random() < dt * 60) { bubble(this.x + rnd(-20, 20), rnd(-5, 3)); part(this.x + rnd(-20, 20), -1, rnd(-14, 14), rnd(-90, -20), rnd(.2, .5), pick(WETC), { g: 320, wet: true }); } if (this.t > this.stop + (this.phase === 2 ? .48 : .58)) { this.under = false; this.face = this.toP(); const T = this.phase === 2 ? NB : NA; this.begin(T.rise, ...(Math.random() < .4 ? [T.cut] : [])); } }
  }
  die() { const F = G.hurls.filter(h => h.kind === 'wisp'); super.die(); for (const h of F) freeSoul(h.x, h.y); this.under = this.apart = false; this.sink = 0; OMUT.waves = []; OMUT.sham = null; if (OMUT.shade) OMUT.shade.burst(1); }
  /* конец: огни уходят с рогов в небо, хозяин смотрит им вслед и ложится обратно в омут. Посох остаётся */
  dying(dt) {
    this.vx = 0; const a = this.dieT, t = this.t, top = this.head || [this.ox, this.oy - 90]; if (t > .8 && t < 3.5 && (this.soT = (this.soT || 0) - dt) < 0) { this.soT = .15; freeSoul(this.wx(top[0]) + rnd(-34, 30), this.wy(top[1]) - rnd(14, 46)); }
    this.mark([1.5, () => { snd('splash', this.x, .9); waterUp(this.x, 14, 110, 24); shake(3); }], [3.4, () => nkSay(this, this.named ? 'Хоть кто-то… запомнил.' : 'Как… светло…')], [a, () => { snd('gurgle', this.x, .8); snd('splash', this.x, .7); this.leave(); }], [a + .4, () => spill(this.x, this.y - 30, this.souls)], [a + 1.6, () => this.won()]);
    if (t > 2.4) OMUT.bloom = Math.min(1, OMUT.bloom + dt / 4.6); if (t > a) { this.sink = 170 * smooth(clamp((t - a) / 2.2, 0, 1)); if (t < a + 2.2 && Math.random() < dt * 30) { bubble(this.x + rnd(-24, 24), rnd(-5, 3)); ripple(this.x + rnd(-20, 20), 1); } } if (t > a + 2.4) this.gone = true;
  }
  leave() { const H = this.staffAt; if (!H) return; const F = this.face; OMUT.post = standPost(H.x, F, .001, H.a, 4 - H.y); Object.assign(OMUT.post, { fresh: true, lost: .001 }); this.bare = true; G.taken.nokkAt = Math.round(H.x) * 2 + (F > 0 ? 1 : 0); saveGame(); }
  farewell() { later(3, () => { snd('frogsong', undefined, 1); OMUT.sung = 6; }); }
  /* ---- фонарь висит на крюке и качается сам: груз на цепочке ---- */
  trailOut(m) { super.trailOut(m); const q = NKSEE, F = this.lastP.flip, mx = x => F ? 2 * this.ox - x : x; this.hookAt = q.hook && [this.wx(mx(q.hook[0])), this.wy(q.hook[1])]; const s = this.sink || 0; this.lampAt = q.lamp && [this.wx(mx(q.lamp[0])), this.wy(q.lamp[1]) + s]; this.staffAt = q.H && { x: this.wx(mx(q.H[0])), y: this.wy(q.H[1]), a: q.a }; }
  simCloth(dt) {
    super.simCloth(dt); const q = this.lan, h = this.hookAt; if (!h) return; const L = 23, n = Math.max(1, Math.ceil(dt / .006)), k = dt / n; if (!q.on || Math.hypot(h[0] - q.hx, h[1] - q.hy) > 90) { q.on = true; q.x = h[0]; q.y = h[1] + L; q.vx = q.vy = 0; q.hx = h[0]; q.hy = h[1]; }
    for (let i = 1; i <= n; i++) { const X = lerp(q.hx, h[0], i / n), Y = lerp(q.hy, h[1], i / n); q.vy += 1350 * k; q.vx *= Math.exp(-1.9 * k); q.vy *= Math.exp(-1.9 * k); let x = q.x + q.vx * k, y = q.y + q.vy * k; const dx = x - X, dy = y - Y, d = Math.hypot(dx, dy) || 1; x = X + dx / d * L; y = Y + dy / d * L; q.vx = clamp((x - q.x) / k, -900, 900); q.vy = clamp((y - q.y) / k, -900, 900); q.x = x; q.y = y; } q.hx = h[0]; q.hy = h[1];
    const back = this.lastP && this.lastP.flip ? -1 : 1, to = clamp(Math.atan2(-(q.x - h[0]) * this.face * back, q.y - h[1]), -2.3, 2.3); this.swing = to;
  }
  glim() { const q = this.lampAt; if (!q || this.sink > 130 || this.dead && this.t > 3.2) return null; const p = this.lastP || {}, fire = this.L.fire, k = fire ? clamp(p.burn || 0, 0, 1.3) : 1 - (p.dim || 0); return k > .03 ? [q[0], Math.min(q[1], -4), Math.round((fire ? 104 : 92) + (p.flare || 0) * 26), LAMPC, k * (.96 + Math.sin(G.t * 11) * .05), .3 * k] : null; }
  /* в тумане видны только очертания и огонь */
  tone(b) { if (this.veil > .02) { const k = this.veil * .84, a = hex('#16292b'), z = hex('#35504e'); b.map((c, x, y) => { if (c >>> 24 < 250) return c; const r = c & 255, G1 = c >> 8 & 255, B = c >> 16 & 255; if (G1 > 140 && G1 > r + 26) return c; return mix(c, mix(a, z, clamp((r + G1 + B) / 620, 0, 1)), k); }); } this.tint?.(b); super.tone(b); }
  look() { return LOOK[this.lit || this.phase === 2 && this.state !== 'cast' ? 'nokkHot' : 'nokk']; }
  draw() {
    const s = this.state === 'up' ? 'idle' : this.state, t = this.t, two = !!this.lit || this.phase === 2 && s !== 'cast', a = this.atk, S2 = two ? '2' : ''; let p, key = s; this.L = this.look();
    if (s === 'atk') { key += a.anim || a.spin; p = a.spin ? { ...NK_X, burn: two ? 1 : 0, ...vortexOf(a.spin, t) } : sample(a.anim, t); if (p.ring) p.ring.c = two ? 'nokkHot' : 'nokkStaff'; const m = (a.smears || (a.smear ? [a.smear] : [])).find(m => t > m[0] && t < m[1]); if (m) p.smear = { floor: this.oy + 1 - rn(this.lift), life: .12, c: two ? 'nokkHot' : 'nokkStaff' }; if (a.hush && t > 1.2) { p = { ...p }; } }
    else if (s === 'sleep' || s === 'wait') p = sample('nkWait', t, true); else if (s === 'under') p = sample('nkSink' + S2, 9); else if (s === 'sham') p = { ...NK_LURE };
    else if (s !== 'idle') { p = sample({ wake: 'nkWake', roar: 'nkRoar' + S2, cast: 'nkCast', sink: 'nkSink' + S2, fend: 'nkFend' + S2, foil: 'nkFoil' + S2, recoil: 'nkRecoil' + S2, kneel: 'nkKneel' + S2, reel: 'nkReel' + S2, die: 'nkDie' }[s], t); if (s === 'foil' && t < .16) p.smear = { floor: this.oy + 1, life: .11, c: two ? 'nokkHot' : 'nokkStaff' }; if (s === 'fend' && Math.abs(this.vx) > 5) gait(p, this.ph, this.vx, 2.8, { sa: 0, sb: 0, sway: 1, lift: 3 }); }
    else { p = { ...(two ? NK_FURY : NK_IDLE) }; if (Math.abs(this.vx) > 5) { key += 'w'; gait(p, this.ph, this.vx, 2.8, two ? { sa: .3, sb: .2, sway: 1, lift: 3 } : { sa: .5, sb: .5, sway: 1.1, lift: 3 }); } }
    const q = G.t * (s === 'kneel' ? 4 : two ? 2.6 : 1.6), b = Math.sin(q), b2 = Math.sin(q - .7), calm = s === 'idle' || s === 'sham' ? 1 : s === 'kneel' ? 1.5 : this.dead ? 0 : .3; p.sy += b * .4 * calm; p.ln += b * .4 * calm; p.ay += b2 * .3 * calm; p.by += b2 * .5 * calm; p.hdy += b2 * .2 * calm; p.nod += b2 * 1.4 * calm;
    const dt = clamp(G.ft - (this.gT ?? 0), 0, .05); this.gT = G.ft; const see = ['idle', 'atk', 'recoil', 'roar', 'fend'].includes(s) && !(s === 'atk' && (a.hush || a.song)), to = see ? clamp(Math.atan2(P.y - 34 - (this.y - 82), Math.max(20, (P.x - this.x) * this.face)) / RAD * .4, -10, 18) : 0; this.gz += (to - this.gz) * (1 - Math.exp(-5 * dt)); p.nod += this.gz * (s === 'atk' ? .4 : 1);
    const z = s === 'atk' && this.wait > 0 && t >= a.hang[0] ? .35 : s === 'cast' && t > 2.2 && t < 3 || s === 'roar' && t > .75 && t < 1.4 ? .3 : 0; if (z) { const w = G.ft * 60; p.ax += Math.sin(w * 1.3) * z; p.ay += Math.sin(w * 1.7) * z; p.nod += Math.sin(w * .9) * z * 2; }
    p.lan = this.swing; if (this.bare) p.bare = true; if (this.sink > 0) p.stepping = true; if (this.dead && !this.lit && two) p.burn = p.burn || 0; this.paint(p, key + this.cuts); if (this.sink > 24 || this.veil > .5) this.eyes = [];
  }
}
/* душа, что горела в его фонаре: сначала холодная, чем выше, тем теплее */
function freeSoul(x, y) { if (OMUT.souls.length < 60) { OMUT.souls.push({ x, y, t: 0, T: rnd(4.4, 6.4), v: rnd(20, 34), s: rnd(9), k: rnd(.7, 1.15) }); if (Math.random() < .5) snd('lightUp', x, .8); } }

/* ---------- отражение ---------- */
/* выходит из воды по другую сторону от героя и повторяет каждый удар с опозданием. Отбей его клинок или задень самого — рассыплется */
class Mirage extends Nokk {
  constructor(f, x) { super(x, { hpMax: 60 }); this.x = this.lx = x; Object.assign(this, { id: 'mirage', boss: false, huge: true, mirage: true, type: 'mirage', aware: true, noname: true, bar: 0, mate: f, phase: 2, state: 'up', sink: 150, next: null, fade: .9, lit: 1, souls: 0, face: Math.sign(P.x - x) || 1 }); }
  stunned() { return false; } immune() { return this.state === 'up'; } guard() { return null; } rouse() { }
  echo(a) { if (this.state === 'idle' && (a.lo || a.hi) && a !== NB.rise) this.next = { a: { ...a, dmg: Math.round(a.dmg * .6), hits: a.hits && a.hits.slice(0, 4), hang: null, cues: a.cues && a.cues.filter(q => a.anim !== 'nkGore2'), rest: [0, 0] }, t: .6 }; }
  hurt(o) { if (this.immune() || this.gone) return 'immune'; this.burst(o.dir); return 'hit'; }
  parried() { this.burst(-this.face); const f = this.mate; if (f && !f.dead && !f.immune()) { f.poise -= 40; f.checkPoise(); } FX.text(this.x, this.y - 104, 'Отражение разбито', C.gold[2]); }
  burst(dir = 1) { if (this.gone) return; this.gone = true; if (OMUT.shade === this) { OMUT.shade = null; OMUT.shadeCd = rnd(10, 14); } for (let i = 0; i < 60; i++) part(this.x + rnd(-22, 22), this.y - rnd(4, 110), rnd(-40, 40) + dir * rnd(0, 90), rnd(-90, 30), rnd(.4, 1), pick(WETC), { g: 420, wet: true, s: Math.random() < .3 ? 2 : 1 }); plashAt(this.x, 3); snd('splash', this.x, 1.3); snd('wispPop', this.x, .9); FX.ring(this.x, this.y - 48, 50, '#c8ffd6', .24); }
  update(dt) {
    this.t += dt * (this.state === 'atk' ? 1.06 : 1); const f = this.mate, d = this.dist(), s = this.state, F = this.toP(); this.eye = 1; if (!f || f.dead) { this.burst(1); return; }
    if (s === 'up') { this.vx = 0; this.sink = 150 * (1 - smooth(clamp(this.t / .8, 0, 1))); if (Math.random() < dt * 26) part(this.x + rnd(-18, 18), -rnd(2, 70), rnd(-10, 10), rnd(-20, 30), rnd(.3, .7), pick(WETC), { g: 260, wet: true }); if (this.t > .85) this.set('idle'); }
    else if (s === 'atk') { this.strike(dt, d); if (this.gone) return; }
    else { /* держится зеркально: сколько до хозяина с одной стороны, столько до него с другой */
      const side = Math.sign(P.x - f.x) || 1, away = clamp(Math.abs(P.x - f.x), 84, 156), want = P.x + side * away, to = want < ARENA.x0 + 34 || want > ARENA.x1 - 34 ? P.x + side * Math.min(away, Math.max(40, side > 0 ? ARENA.x1 - 34 - P.x : P.x - ARENA.x0 - 34)) : want; this.face = F; this.vx = lerp(this.vx, clamp((to - this.x) * 3, -110, 110), 1 - Math.exp(-6 * dt)); if (this.next && (this.next.t -= dt) <= 0) { const a = this.next.a; this.next = null; if (d < 230 && P.state !== 'downed' && P.state !== 'die') { this.plan = []; this.atk = a; this.set('atk'); this.swept = new Set(); this.wait = 0; this.face = F; } }
    }
    const x = clamp(this.x + this.vx * dt, ARENA.x0 + 22, ARENA.x1 - 22); this.ph += Math.abs(x - this.x) * TAU / this.cyc(this.vx) * (Math.sign(this.vx) === this.face ? 1 : -1); this.x = x; this.y = ground(x);
  }
  start(a) { super.start(a); } after() { this.set('idle'); this.vx = 0; }
  look() { return LOOK.nokkHot; } glim() { return null; }
  /* сложен из воды: зелень глубины, и волна всё время ведёт строки вбок */
  tint(b) {
    const T = G.ft, y0 = b === this.low ? this.lowY : this.oy, D = MIRC, W = b.w, d = b.d, row = new Uint32Array(W);
    for (let y = 0; y < b.h; y++) {
      const o = y * W, j = y0 - y, s = Math.round(Math.sin(j * .24 - T * 4.4) * 1.3 + Math.sin(j * .09 + T * 2.3) * .9), lift = Math.sin(j * .24 - T * 4.4 + 1.2) > .72 ? 1 : 0; row.set(d.subarray(o, o + W));
      for (let x = 0; x < W; x++) { const u = x - s, c = u < 0 || u >= W ? 0 : row[u]; if (!c || c >>> 24 < 250) { d[o + x] = c; continue; } const l = ((c & 255) * .3 + (c >> 8 & 255) * .55 + (c >> 16 & 255) * .15) / 255; d[o + x] = mix(D[clamp((l * 7.2 | 0) + lift, 0, 6)], c, .16); }
    }
  }
}
const MIRC = ramp('#04140f #0b2a24 #164a40 #2a7060 #4f9f88 #8fd2b8 #dffbea');
function raiseShade(f) { if (OMUT.shade || f.dead) return; const side = Math.sign(P.x - f.x) || 1, x = clamp(P.x + side * clamp(Math.abs(P.x - f.x), 84, 140), ARENA.x0 + 34, ARENA.x1 - 34), m = new Mirage(f, x); OMUT.shade = m; G.foes.push(m); waterUp(x, 26, 170, 22); snd('splash', x, 1.3); snd('nokkH', x, 1); if (!G.seen.shade) { G.seen.shade = 1; hint('Отражение вторит ему', 'задень или отбей — рассыплется', 4); } }

/* ---------- каждый кадр ---------- */
/* пока его не потревожили, над омутом висит огонёк и звенит цепочкой: слышно издалека */
let nkLull = 2;
function updOmut(dt) {
  const q = OMUT; if (P.x < 2300 && !q.waves.length) return; const f = nokkNow(); updWaves(dt); updSham(dt); updMare(dt); updPost(dt);
  if (f && !f.dead && ['sleep', 'wait'].includes(f.state) && (nkLull -= dt) < 0) { nkLull = rnd(2.4, 4.6); const d = Math.abs(P.x - f.x); if (d < 760 && G.mode === 'play') snd('lanRing', clamp(f.x, P.x - 190, P.x + 190), lerp(.7, .1, d / 760)); }
  for (const o of q.souls) { o.t += dt; o.y -= o.v * dt * (1 + o.t * .22); o.x += Math.sin(o.t * 1.7 + o.s) * 13 * dt; } q.souls = q.souls.filter(o => o.t < o.T);
  const wet = f && !f.dead && f.phase === 2 && q.storm > 0 ? 1 : 0, dim = f && !f.dead && (f.state === 'sham' || f.state === 'atk' && f.atk.hush && f.t > .84) ? 1 : 0, s0 = q.storm + q.dark; q.storm = clamp(q.storm + (wet ? dt / 2.6 : -dt / 5), 0, 1); q.dark = clamp(q.dark + (dim ? dt / .5 : -dt / .9), 0, 1);
  const lv = q.storm + q.dark; if (Math.abs(lv - q.lit) > .03 || lv !== s0 && (lv === 0 || lv % 1 === 0)) { q.lit = lv; LBASE.key = ''; } if (wet && !q.shade && f.state === 'idle' && !G.hurls.some(h => h.s === 'ring') && (q.shadeCd -= dt) <= 0) raiseShade(f); if (q.sung > 0) q.sung -= dt;
}
{ const was = airAt; airAt = x => {
  const a = was(x), at = LAND && LAND.id === 'bog' && x > 2700 ? smooth((x - 2700) / 260) : 0, k = OMUT.storm * at, d = OMUT.dark * at; if (k <= 0 && d <= 0) return a;
  const m = { mul: mix(a.mul, hex('#8fa6b2'), k * .8), low: mix(a.low, hex('#566c78'), k * .8), sun: mix(a.sun, hex('#0c1c22'), k), rain: Math.max(a.rain, k * .9), dark: Math.max(a.dark, k * .8) };
  return d > 0 ? { mul: mix(m.mul, hex('#4c6466'), d * .9), low: mix(m.low, hex('#2c4042'), d * .9), sun: mix(m.sun, hex('#060c0e'), d), rain: m.rain, dark: Math.max(m.dark, d) } : m;
}; }
/* назвать его можно, когда он колдует: огни в тумане или хоровод */
const nokkSpell = f => f && !f.dead && (f.phase === 1 ? OMUT.sham && OMUT.sham.s === 'wait' : G.hurls.some(h => h.kind === 'wisp' && h.s === 'ring'));
const nokkPrompt = () => { const f = nokkNow(); return G.taken.nokkname && nokkSpell(f) && !(f.named & f.phase) ? { s: 'Назвать по имени', x: P.x, up: 66, run: () => { P.face = Math.sign(f.x - P.x) || P.face; pSet('cast'); P.act = 'heroOffer'; P.inv = 1.4; FX.text(P.x, P.y - 64, 'НЁКК!', C.gold[3]); snd('horn', P.x, .5); later(.22, () => { if (!f.dead) f.callName(); }); later(.7, () => { if (P.state === 'cast' && P.act === 'heroOffer') pSet('move'); }); } } : null; };

/* ---------- рисунок ---------- */
/* вал: пологая спина, гребень загибается вперёд, под ним тень, по губе и у подножия пена. С горящими рогами по гребню бежит холодный огонь */
const CREST = { w: 74, h: 58, x: 30, y: 46, pool: [] };
function crestArt(n, H, seed, hot) {
  const q = CREST, o = q.pool[n] || (q.pool[n] = { b: new Buf(q.w, q.h), cv: document.createElement('canvas') }), b = o.b.clear(), W = MIRE.water, T = G.t * 7 + seed, y = q.y, x0 = q.x, wob = i => Math.sin(T + i * 1.3) * .6, S = (u, v) => [x0 + u, y - v * H], P0 = (...a) => a.flat();
  const back = Array.from({ length: 9 }, (_, i) => { const u = i / 8; return S(-26 + u * 24, Math.pow(smooth(u), 1.15) * (1 + Math.sin(T * .8 + i) * .03)); }), lip = [S(3, 1.09), S(8 + wob(1), 1.04), S(12 + wob(2), .86), S(13.6 + wob(3), .62)], under = [S(11, .7), S(7.4, .74), S(3.6, .62), S(1.8, .42), S(3, .2), S(8, 0)];
  b.poly(P0(...back, ...lip, ...under), W[3]); b.poly(P0(...under.slice(1), S(-4, 0), S(-3, .5), S(1, .86)), W[2]); /* изнанка — самая тёмная */
  b.poly(P0(...back.slice(2), ...lip.slice(0, 2), S(4, .92), S(-3, .78), S(-10, .42), S(-20, .04)), W[4]); b.poly(P0(...back.slice(4), S(3, 1.09), S(1, .96), S(-5, .72), S(-12, .34)), W[5]);
  for (let i = 0; i < 5; i++) { const u = ((i / 5 + G.t * .9 + seed) % 1), k = -22 + u * 20, v = Math.pow(smooth((k + 26) / 24), 1.15); const [x, yy] = S(k, v * .72); b.rect(rn(x), rn(yy), 3 + (i & 1), 1, W[6]); } /* блики бегут по спине вверх */
  b.path(P0(...back.slice(5), ...lip), W[7], 2); b.path(P0(...back.slice(6), ...lip), W[8]); for (let i = 0; i < 8; i++) { const u = i / 7, k = Math.min(3.99, u * 4), L = [back[8], ...lip], j = k | 0, f = k - j, x = lerp(L[j][0], L[j + 1][0], f), yy = lerp(L[j][1], L[j + 1][1], f), r = hash2(i, (G.t * 14 | 0) + n, 5); b.rect(rn(x + r * 1.6), rn(yy - r * 1.4), r > .5 ? 2 : 1, r > .3 ? 2 : 1, hex('#eef6e4')); }
  b.outline(hex('#0b1615')); for (let j = 0; j < 3; j++) for (let i = 0; i < q.w; i++) b.set(i, y + 1 + j, 0); /* подошва уходит в воду без черты */
  for (let i = 0; i < 26; i++) { const u = i / 25, k = lerp(-27, 17, u), h = hash2(i, (G.t * 9 + i * .3 | 0), seed | 0), near = smooth(clamp((k + 6) / 14, 0, 1)); if (h > .22 + near * .7) continue; b.rect(rn(x0 + k), y - (near > .5 && h < .3 ? 1 + (h * 9 | 0) % 3 : 0) + (h < .12 ? 1 : 0), 1 + (h * 20 | 0) % 2, 1, near > .4 ? hex('#e6f0da') : W[6]); } if (hot) { const L = []; for (let i = 0; i < 5; i++) { const [x, yy] = i < 3 ? back[4 + i * 2 - (i > 1 ? 0 : 0)] || back[8] : lip[i - 3]; L.push({ w: 3.4 - Math.abs(i - 2) * .4, seed: i * 1.7 + seed, q: [0, .34, .7, 1].map(u => ({ x: x - u * (5 + i) + Math.sin(T * 1.3 + i) * u, y: yy + 2 - u * (10 + Math.sin(T + i * 2) * 3) * Math.min(1, H / 16) })) }); } fire(b, L, 9, COLD); }
  return b.canvas(o.cv);
}
function drawWaves(X, Y, w) {
  let n = 0; for (const q of OMUT.waves) for (const d of [-1, 1]) { const x = q.x + d * q.r, sx = X(x); if (q.k <= 0 || x < ARENA.x0 - 14 || x > ARENA.x1 + 14 || sx < -50 || sx > w + 50) continue; const H = [17, 18, 20][q.i] * q.k * (q.hit & (d < 0 ? 1 : 2) ? .5 : 1), c = crestArt(n++, H, q.seed, q.hot); g.save(); g.translate(sx, Y(0) + 4 - CREST.y); g.scale(d, 1); g.drawImage(c, -CREST.x, 0); g.restore(); addLight(x, -10, q.hot ? 62 : 46, q.hot ? LAMPC : '#9fc8b0', (q.hot ? 1 : .6) * q.k, q.hot ? .32 : .14); if (q.hot) glowPath(X, Y, x, LAMPC, .8 * q.k, { w: 9, n: 8, st: 5 }); }
}
/* лилия на воде: лист, потом чашечка */
const LOTUS = ramp('#5e2f3e #97566a #c98d9c #e9c2c6 #f8e8e2 #fffaf4'), bloomPad = (n, k) => made('nkpad' + n + '_' + k, () => { const W = [15, 19, 25][n], b = new Buf(W + 6, 18), L = MIRE.moss, cx = (W + 6) / 2, u = k / 6, r = W / 2 * Math.min(1, u * 2), y = 13; b.ellipse(cx, y + .6, r, r * .27 + .6, L[0]); b.ellipse(cx, y, r, r * .25 + .4, L[2]); b.ellipse(cx + r * .16, y - .4, r * .66, r * .15 + .3, L[3]); if (r > 5) b.poly([cx, y, cx - r * .5, y + r * .4, cx - r * .1, y + r * .5], 0); if (u > .45) { const s = (u - .4) / .6 * [4.6, 5.6, 7][n], R = LOTUS; for (const [a, l, c] of [[-1.25, 1, 2], [1.25, 1, 3], [-.8, 1.06, 3], [.8, 1.06, 4], [-.36, 1.1, 4], [.36, 1.1, 5], [0, .9, 5]]) { const dx = Math.sin(a), dy = -Math.cos(a) * .86, q = l * s; b.poly([cx - dy * s * .2, y - 1 + dx * s * .1, cx + dx * q, y - 1 + dy * q, cx + dy * s * .2, y - 1 - dx * s * .1, cx, y], R[c]); } b.rect(cx - s * .2, y - 1 - s * .3, Math.max(1, s * .45), Math.max(1, s * .24), hex('#f0b93c')); } b.outline(hex('#0c1a14')); return b.canvas(); });
const NKPADS = Array.from({ length: 19 }, (_, i) => ({ x: 3104 + i * 26 + hash2(i, 1, 88) * 16, d: 6 + hash2(i, 2, 88) ** 1.6 * 46, n: hash2(i, 3, 88) * 3 | 0, s: hash2(i, 4, 88) * .55, p: hash2(i, 5, 88) * 9 }));
function drawPads2(X, Y, w) { const B = OMUT.bloom; if (B <= 0) return; for (const q of NKPADS) { const k = Math.round(clamp((B * 1.6 - q.s) / 1, 0, 1) * 6), x = X(q.x + Math.sin(G.t * .5 + q.p) * 2); if (k < 1 || x < -20 || x > w + 20) continue; const c = bloomPad(q.n, k); g.drawImage(c, x - (c.width >> 1), Y(0) + Math.round(q.d + Math.sin(G.t * 1.1 + q.p) * .8) - 13); if (k > 4 && B < 1 || k > 5 && (G.t * .3 + q.p) % 3 < .2) addLight(q.x, q.d - 6, 26, '#e9f6d8', .4, .1); } }
/* огни уходят вверх: холодная искра с хвостиком теплеет на глазах */
function drawSouls(SX, SY) { for (const o of OMUT.souls) { const u = o.t / o.T, k = Math.min(1, o.t * 3) * clamp((1 - u) * 2.4, 0, 1), warm = smooth(clamp((u - .12) / .4, 0, 1)), c = css(mix(COLD[3], hex('#ffcf6a'), warm)), x = SX(o.x), y = SY(o.y), r = o.k > .95 ? 2 : 1; g.globalAlpha = k * .5; g.fillStyle = css(mix(COLD[2], hex('#ea942e'), warm)); for (let i = 1; i < 6; i++) g.fillRect(x + Math.round(Math.sin(o.t * 6 - i) * i * .3), y + i * 2, 1, 2); g.globalAlpha = k; g.fillStyle = c; g.fillRect(x - r, y - r, r * 2 + 1, r * 2 + 1); g.fillStyle = '#fffbe8'; g.fillRect(x, y - r, 1, r + 1); addLight(o.x, o.y, 30, warm > .5 ? '#ffc870' : LAMPC, .8 * k, .3); } g.globalAlpha = 1; }
/* фигуры в тумане: одна и та же тень с фонарём, сколько бы их ни было. Дно срезает их одинаково */
function drawSham(X, Y, w, SX, SY) {
  const S = OMUT.sham, f = nokkNow(); if (!S || !f || !f.cv) return; const F = S.F, live = S.s !== 'end'; if (live) { f.face = F; f.draw(); } const L = f.lampAt, dx = L ? L[0] - f.x : 0; g.save(); g.beginPath(); g.rect(0, 0, w, Y(6)); g.clip();
  for (const q of S.q.slice().sort((a, b) => a.z - b.z)) { const k = q.k * (live ? 1 : clamp(S.k, 0, 1)); if (k < .02) continue; g.globalAlpha = k; g.save(); g.translate(SX(q.x - f.rx * F), SY(f.y + (f.lag || 0) - f.ry)); g.scale(F, 1); g.drawImage(f.cv, 0, 0); g.restore(); if (L && !(q.real && live)) { let n = 1; for (const o of S.q) if (o !== q) n += o.k * Math.max(0, 1 - Math.abs(o.x - q.x) / 90); addLight(q.x + dx, L[1], 92, LAMPC, k * (.96 + Math.sin(G.t * 11 + q.x1) * .05) / n, .3 * k / n); } } g.restore(); g.globalAlpha = 1;
}
/* туман стелется над омутом, пока фонарь задут */
function drawShroud(X, Y, w, front) { const k = OMUT.dark; if (k < .02) return; const T = G.t, y = Y(0); for (const [v, dy, a] of front ? [[13, -40, .5], [-9, -22, .42]] : [[-6, -96, .5], [8, -66, .55]]) { const o = ((T * v + V.ex * .7) % 512 + 512) % 512; g.globalAlpha = a * k; for (let x = -o; x < w; x += 512) g.drawImage(W.fog, Math.round(x), y + dy); } g.globalAlpha = 1; }
function drawOmutBack(X, Y, w, SX, SY) {
  if (X(ARENA.x0) > w + 60) return; drawShroud(X, Y, w, false); const p = OMUT.post; if (p && Math.abs(X(p.x) - w / 2) < w / 2 + 90) { p.cv = postStaff(p); const l = NKPOST.lamp; p.at = [p.x + (l[0] - p.rx) * p.face, p.y + l[1] - p.ry]; g.save(); g.beginPath(); g.rect(0, 0, w, Y(6)); g.clip(); g.translate(X(p.x), Y(p.y) - p.ry); g.scale(p.face, 1); g.drawImage(p.cv, -p.rx, 0); g.restore(); const k = p.lost ? p.lost : 1; if (k > .02 && (!p.fresh || p.t > 2.4)) addLight(p.at[0], p.at[1], p.fresh ? 62 : 96, '#ffc870', k * (.95 + Math.sin(G.t * 9) * .05), .3 * k); }
  drawSham(X, Y, w, SX, SY);
  const q = OMUT.mare; if (!q) return; const h = q.h; if (Math.abs(X(h.x) - w / 2) > w / 2 + 110) return; let m; if (q.s === 'up') m = sample('hoRear', Math.min(1.2, .16 + q.t * 1.05)); else if (q.s === 'dive') { const u = Math.min(1, q.t / .4); m = wpose({ px: 0, py: 4 * u, cx: 2, cy: 9 * u, na: 26, nl: 3, hd: 40, ear: 1, tl: 60, f1x: 12, f1y: -10, f1p: .5, f2x: 8, f2y: -14, f2p: .8, h1x: -12, h1y: -5, h1p: 1.1, h2x: -10, h2y: -7, h2p: 1 }); m.stepping = true; } else m = { ...H_STAND };
  h.show(m, 'mare' + q.s, .12); g.save(); g.translate(SX(h.x - h.rx * h.face), SY(h.y - h.ry)); g.scale(h.face, 1); g.drawImage(h.cv, 0, 0); g.restore(); if (h.eyes.length) addLight(h.wx(h.eyes[0]), h.wy(h.eyes[1]), 24, '#c8ffd6', .6, .4);
}
/* отражение фонаря: столбик дрожащих полос. Только у настоящего */
function lampTrail(X, Y, x, k) {
  const sx = X(x), y0 = Y(0) + 6; for (let i = 0; i < 17; i++) { const u = i / 16, s = Math.sin(G.t * 3.4 + i * .95), wd = 5 + i * .55 + s * 2, a = k * (1 - u * .72), ox = Math.sin(G.t * 2.3 + i * .8) * (1 + i * .16), y = y0 + i * 3 + (i & 1); g.globalAlpha = a * .8; g.fillStyle = css(COLD[2]); g.fillRect(Math.round(sx + ox - wd / 2), y, Math.round(wd), 2); g.globalAlpha = a; g.fillStyle = css(COLD[i < 9 ? 4 : 3]); g.fillRect(Math.round(sx + ox - wd * .26), y, Math.max(1, Math.round(wd * .5)), 1); } g.globalAlpha = 1; addLight(x, 20, 78, LAMPC, .8 * k, .13 * k);
}
function drawOmut(X, Y, w, dt, SX, SY) {
  if (X(ARENA.x0) > w + 60) return; const y0 = Y(0), S = OMUT.sham, f = nokkNow(), p = OMUT.post; drawPads2(X, Y, w); if (OMUT.mare) mirrorOf(OMUT.mare.h, SX, SY, y0, .44); if (p && p.cv && Math.abs(X(p.x) - w / 2) < w / 2 + 90) { mirrorOf(p, SX, SY, y0, .5); if (p.at && (!p.fresh || p.t > 2.4)) glowPath(X, Y, p.at[0], '#ffc870', p.lost || 1, { w: 6, n: 15 }); }
  /* огонь хозяина дрожит в воде; пока фонарей несколько, дорожка есть только под одним */
  if (f && f.lampAt && !(f.dead && f.t > 3)) { const lie = S && S.s !== 'end', k = lie ? S.see : f.glim() ? 1 : 0; if (k > .02 && f.sink < 130) { if (lie) mirrorOf(f, SX, SY, y0, .8 * k); else glowPath(X, Y, f.lampAt[0], LAMPC, .95 * k * (1 - ((f.lastP || {}).dim || 0)), { w: 8, n: 17 }); } }
  if (f && f.under && !S && !f.dead) { const x = X(f.x + f.face * 12), k = f.stop ? clamp(1 - (f.t - f.stop) * 2, 0, 1) : 1; for (let i = 0; i < 5; i++) { const s = Math.sin(G.t * 4 + i * 1.7); g.globalAlpha = .5 * k; g.fillStyle = COLD.length ? css(COLD[i & 1 ? 2 : 3]) : '#8ff0c8'; g.fillRect(x - 13 + i * 5 + Math.round(s * 2), y0 + 9 + (i * 5 % 11), 7 - (i & 1) * 2, 1); } g.globalAlpha = 1; addLight(f.x + f.face * 12, 8, f.stop ? 56 : 44, LAMPC, .8 * (f.stop ? 1 : k), .3); }
  for (const h of G.hurls) if (h.kind === 'wisp' && h.k > .3) glowPath(X, Y, h.x, h.back ? '#ffe08a' : LAMPC, .7 * h.k, { w: 4, n: 9, st: 4 });
  drawWaves(X, Y, w); drawSouls(SX, SY); drawShroud(X, Y, w, true); if (S && S.s !== 'end' && S.see > .02 && f && f.lampAt) lampTrail(X, Y, f.lampAt[0], S.see);
}

/* ---------- негасимый фитиль ---------- */
Object.assign(MOD, { wick: 0 }); Object.assign(MOD0, { wick: 0 });
CHARMS.wick = { name: 'Негасимый фитиль', what: 'Третий удар подряд вспыхивает холодным огнём: мелкий враг слепнет и замирает, у великана шатается стойка.', mod: { wick: 1 } };
PITICON.wick = b => { const I = WISP.iron, s = hex('#e6d8b0'), t = hex('#a08a5e'); b.path([11, 20, 8, 18, 9, 15, 13, 14, 12, 11], t, 3); b.path([11, 19, 8.6, 17.6, 9.6, 15, 13, 13.6, 12, 11], s, 1); b.rect(6, 18, 11, 3, I[1]); b.rect(6, 18, 11, 1, I[2]); for (const [x, y, w, h, c] of [[8, 5, 7, 7, 1], [9, 3, 5, 9, 2], [10, 5, 3, 6, 3], [11, 7, 1, 3, 4]]) b.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, COLD[c]); b.poly([9, 6, 12, 0, 14, 6], COLD[2]); b.poly([10.4, 6, 12, 2.4, 13, 6], COLD[3]); };
HOWTO.wick = 'Горел в фонаре хозяина топи. Погас фонарь, погас хозяин, а он — нет.'; PRIZES.push('wick');
{ const was = land; land = function (f, a, h) { const hp = f.hp, r = was(f, a, h); if (!MOD.wick || f.hp >= hp) return r; if (G.t - (P.wickT ?? -9) > 2.4) P.wickN = 0; P.wickT = G.t; P.wickN = (P.wickN | 0) + 1; const y = f.y - (f.boss ? 50 : f.mid || 22); coldPuff(f.x, y, 2 + P.wickN * 3, 60); if (P.wickN < 3) return r; P.wickN = 0; snd('lanLit', f.x, 1.2); FX.ring(f.x, y, 34, '#c8ffd6', .26); lamp(f.x, y, 90, LAMPC, .26); coldPuff(f.x, y, 20, 150); shout(f, 'Вспышка!', hex('#c8ffd6')); if (f.dead) return r; if (f.boss || f.huge) { f.poise -= 24; f.checkPoise?.(); } else if (!f.fly && ['chase', 'hurt', 'atk', 'idle'].includes(f.state)) { f.set('stun'); f.stunDur = 1.1; f.trip = false; f.plan = []; } return r; }; }
