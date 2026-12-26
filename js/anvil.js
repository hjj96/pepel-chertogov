'use strict';
/* Бой с Брокком. Кузня дерётся вместе с ним: металл плещет из жёлоба, решётки плюют огнём, а муха не даёт покоя никому.
   Правило то же, что во всех больших боях: каждый удар виден заранее, на каждый есть свой ответ, после большого удара есть миг для своего. */

/* ---------- голос, железо и муха ---------- */
Object.assign(SFX, {
  /* рык из самого живота: два голоса рядом и сиплый воздух */
  brokk: (v, p, a) => { for (const [f, d] of [[98, 0], [101, 9], [147, -7], [49, 0]]) a.o({ w: 'sawtooth', f: f * 1.16, f2: f * .74, ft: .8, det: d, d: .95, a: .06, v: .22 * v, lp: 640, trem: 23, pan: p, echo: .3 }); a.n({ f: 640, f2: 330, d: .8, a: .07, v: .34 * v, q: 1.7, pan: p, echo: .25 }); a.n({ f: 1500, f2: 800, d: .4, a: .05, v: .1 * v, q: 1, pan: p }); },
  /* «хха!» на замахе */
  brokkH: (v, p, a) => { for (const d of [-8, 7]) a.o({ w: 'sawtooth', f: 126, f2: 74, d: .2, a: .02, det: d, v: .17 * v, lp: 700, trem: 29, pan: p }); a.n({ f: 900, f2: 380, d: .22, a: .02, v: .26 * v, q: 1.2, pan: p }); },
  /* наковальня: по работе — коротко, со всей силы — гудит вся кузня */
  ting: (v, p, a) => { for (const [f, k, d] of [[1174, 1, .5], [1772, .6, .36], [2790, .4, .24], [4180, .22, .14]]) a.o({ w: 'triangle', f, f2: f * .996, d, v: .11 * v * k, pan: p, echo: .3 }); a.n({ type: 'highpass', f: 5200, d: .025, v: .2 * v, pan: p }); a.o({ f: 210, f2: 90, d: .08, v: .25 * v, pan: p }); },
  bong: (v, p, a) => { for (const [f, k, d] of [[196, 1, 2.3], [293, .7, 1.9], [523, .8, 1.6], [831, .5, 1.2], [1244, .4, .9], [1980, .25, .5]]) for (const q of [-4, 5]) a.o({ w: 'triangle', f, f2: f * .994, det: q, d, v: .085 * v * k, pan: p, echo: .5 }); a.o({ f: 92, f2: 34, d: .5, v: .8 * v, pan: p }); a.n({ type: 'highpass', f: 3600, d: .06, v: .3 * v, pan: p }); a.n({ type: 'lowpass', f: 1800, f2: 160, d: .3, v: .4 * v, pan: p }); },
  buzz: (v, p, a) => { a.o({ w: 'sawtooth', f: 208, f2: 236, d: .5, a: .1, v: .05 * v, lp: 1900, trem: 37, pan: p }); a.o({ w: 'square', f: 416, f2: 470, d: .46, a: .1, v: .014 * v, lp: 2600, pan: p }); },
  slap: (v, p, a) => { a.n({ f: 1900, d: .04, v: .7 * v, q: .7, pan: p }); a.n({ type: 'lowpass', f: 1100, f2: 200, d: .12, v: .6 * v, pan: p }); a.o({ w: 'triangle', f: 240, f2: 90, d: .11, v: .5 * v, pan: p }); },
  /* решётка: сперва гудит под полом, потом бьёт столбом */
  grateLow: (v, p, a) => { a.n({ type: 'lowpass', f: 160, f2: 620, d: .3, a: .72, v: .5 * v, pan: p }); a.o({ w: 'sawtooth', f: 52, f2: 104, d: .25, a: .75, v: .14 * v, lp: 340, trem: 17, pan: p }); },
  grateUp: (v, p, a) => { a.n({ f: 320, f2: 2300, d: .55, a: .03, v: .6 * v, q: .6, pan: p }); a.n({ type: 'lowpass', f: 700, f2: 180, d: .6, v: .6 * v, pan: p }); a.o({ f: 104, f2: 38, d: .4, v: .6 * v, pan: p }); },
  plop: (v, p, a) => { for (let i = 0; i < 3; i++) a.o({ f: 210 + i * 60, f2: 520 + i * 90, d: .08, v: .26 * v, dl: i * .05, pan: p }); a.n({ f: 700, f2: 1800, d: .16, a: .02, v: .3 * v, pan: p, q: 1.4 }); },
  sizzle: (v, p, a) => { a.n({ type: 'highpass', f: 3200, f2: 1500, d: .55, a: .01, v: .22 * v, pan: p }); a.n({ f: 900, f2: 300, d: .12, v: .3 * v, pan: p }); },
});
Object.assign(VARY, { brokk: .06, brokkH: .12, ting: .03, slap: .08, plop: .1, sizzle: .14, grateUp: .08, buzz: .06 });

/* ---------- песня молотов ---------- */
/* двенадцать восьмых: тяжёлый удар, на отскоке — наковальня, артель тянет «хэй — хо». Когда молот раскалён, песня та же, но почти бегом */
function forgeSong(a, t, i, hot) {
  const b = a.mus, s = i % 12, bar = i / 12 | 0, dt = hot ? .112 : .145, R = [38, 38, 41, 36, 38, 38, 43, 45][bar & 7], drum = (v, f) => { a.o({ at: t, f, f2: 40, d: .25, v, bus: b }); a.n({ at: t, type: 'lowpass', f: 640, d: .07, v: v * .36, bus: b }); };
  const ping = (m, v) => { for (const [q, k] of [[1, 1], [1.51, .55], [2.74, .3]]) a.o({ at: t, w: 'triangle', f: M(m) * q, f2: M(m) * q * .996, d: .5 / q, v: v * k, bus: b, echo: .3 }); a.n({ at: t, type: 'highpass', f: 5600, d: .018, v: v * .9, bus: b }); };
  if (s === 0) drum(.85, 112); if (s === 6) drum(.62, 100); if (hot ? s === 3 || s === 9 || s === 11 : s === 10 && bar & 1) drum(.36, 148);
  if (s === 3 || s === 9) ping(86, .07); if (s === 5 || s === 11) ping(86, .032); if (hot && (s === 1 || s === 7)) ping(93, .024);
  if (s === 0 || s === 6) { const m = R + (s ? -5 : 0); for (const d of [-9, 0, 8]) a.o({ at: t, w: 'sawtooth', f: M(m) * .95, f2: M(m), ft: .09, det: d, d: dt * 4.4, a: .05, v: .082, lp: hot ? 680 : 460, bus: b, echo: .18 }); a.n({ at: t, f: s ? 420 : 560, d: .16, a: .04, v: .07, q: 3, bus: b }); }
  if (s === 0 && bar & 1) a.n({ at: t, type: 'lowpass', f: 240, f2: 760, d: dt * 5, a: dt * 3, v: hot ? .16 : .09, bus: b }); /* вдох мехов */
  { const m = (hot ? [0, 12, 7, 0, 10, 12, 0, 12, 7, 5, 3, 2] : [0, -1, 7, 0, -1, 12, 0, -1, 7, 0, -1, 5])[s]; if (m >= 0) for (const d of [-6, 6]) a.o({ at: t, w: 'sawtooth', f: M(R + m), det: d, d: hot ? .12 : .17, v: .085, lp: hot ? 980 : 640, bus: b }); }
  if (bar >= 4 || hot) { const L = [[0, 62], [3, 65], [6, 64], [9, 60], [12, 62], [18, 57], [24, 60], [27, 64], [30, 65], [33, 67], [36, 64], [42, 62]], n = L.find(q => q[0] === i % 48); if (n) for (const d of [-6, 6]) a.o({ at: t, w: 'sawtooth', f: M(n[1] - (hot ? 0 : 12)), det: d, d: dt * (n[0] % 12 === 6 && n[0] % 24 !== 6 ? 5.6 : 2.6), a: .03, v: .07, lp: hot ? 1500 : 980, bus: b, echo: .35 }); }
  return dt;
}
Object.assign(MUSIC, { brokk: (a, t, i) => forgeSong(a, t, i, false), brokk2: (a, t, i) => forgeSong(a, t, i, true) });

/* ---------- металл из жёлоба ---------- */
const slagArt = h => {
  const b = h.buf0 || (h.buf0 = new Buf(34, 34)), d = Math.atan2(h.vy, h.vx), c = Math.cos(d), s = Math.sin(d), k = h.s || 1; b.clear(); /* капля тянется по ходу полёта, сзади остывает */
  for (let i = 5; i >= 0; i--) b.ellipse(17 - c * i * 2.3, 17 - s * i * 2.3, (4.2 - i * .56) * k, (4.2 - i * .56) * k, HEATS[2 + (i > 3 ? 0 : 3 - i)]); b.ellipse(17 + c * .8, 17 + s * .8, 2.6 * k, 2.6 * k, HEATS[6]); b.ellipse(17 + c * 1.4, 16.4 + s * 1.4, 1.3 * k, 1.3 * k, HEATS[7]); return b.canvas(h.cv0 || (h.cv0 = document.createElement('canvas')));
};
/* летящие клещи с поковкой: те же, что были в руке */
const tongsArt = () => forged('tongs', () => { const b = new Buf(82, 26), m = BR.i, y = 13; for (const s of [-1, 1]) { b.path([4, y + s * 7, 16, y + s * 4, 32, y + s, 45, y - s * 3.4, 55, y - s * 6, 63, y - s * 4], m[1], 4); b.path([4, y + s * 7, 16, y + s * 4, 32, y + s, 45, y - s * 3.4, 55, y - s * 6, 63, y - s * 4], m[s < 0 ? 5 : 3], 2); } b.rect(31, y - 3, 5, 6, m[4]); b.poly([56, y - 5, 74, y - 6, 78, y, 74, y + 5, 56, y + 5], HEATS[5]); b.poly([58, y - 4, 73, y - 4, 75, y - 1, 58, y - 1], HEATS[7]); b.outline(EDGE); return b; });
Object.assign(HURL, {
  slag: { r: 6, burn: 1.1, hit: { dmg: 13, stam: 18, push: 60, cut: 60, hot: .8 }, light: '#ffa048', art: slagArt, trail: h => { if (Math.random() < .55) part(h.x - Math.sign(h.vx) * 3, h.y, rnd(-14, 14), rnd(-24, 12), rnd(.15, .45), pick(C.ember), { glow: true, g: 160 }); },
    land: h => { const g = hurlBed(h); snd('sizzle', h.x, .7); FX.embers(h.x, g - 4, 7, 70); for (let i = 0; i < 6; i++) part(h.x, g - 3, rnd(-80, 80), rnd(-120, -30), rnd(.2, .5), pick(HEATS.slice(3)), { glow: true, g: 420 }); if (!h.met && !G.patches.some(q => Math.abs(q.x - h.x) < 20 && q.t < 1.4)) G.patches.push({ x: h.x, t: .9, a: 0, foul: true, dim: true, h: -g }); } },
  tongs: { r: 11, wall: true, burn: 1.6, hit: { dmg: 20, stam: 42, push: 180, fell: true, cut: 8, hot: 1 }, light: '#ffb45c', art: h => spunArt(Object.assign(h, { buf: tongsArt() }), h.a), trail: h => { if (Math.random() < .7) part(h.x, h.y, rnd(-20, 20), rnd(-20, 20), rnd(.15, .4), pick(C.ember), { glow: true, g: 40 }); },
    met: h => { if (h.src && h.src.rebuke && Math.abs(h.x - h.src.x) < 44) h.src.rebuke(); }, land: h => { const g = hurlBed(h); snd('clang', h.x, 1.1); snd('sizzle', h.x, .8); FX.sparks(h.x, Math.min(h.y, g - 4), -Math.sign(h.vx) || 1, 18); FX.embers(h.x, g - 6, 14, 90); if (!h.met) G.bits.push({ buf: tongsArt(), flip: false, x: h.x, y: Math.min(h.y, g - 6), vx: -Math.sign(h.vx) * 46, vy: -120, a: h.a, va: -Math.sign(h.vx) * 7, t: 0, life: 9, dirt: C.dust, r: 7 }); } },
});
/* aim — вокруг какого места падать, wide — на какую ширину ложатся капли */
function splashSlag(f, n, wide, aim = P.x + P.vx * .25) {
  const x = f.x + f.face * 108, y = f.y - 22; snd('plop', x); lamp(x, y, 90, '#ffa048', .22); for (let i = 0; i < 9; i++) part(x, y, f.face * rnd(10, 130), rnd(-170, -40), rnd(.3, .7), pick(HEATS.slice(3)), { glow: true, g: 420, s: Math.random() < .3 ? 2 : 1 });
  for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : .5, to = clamp(aim + (u - .5) * wide + rnd(-7, 7), ARENA.x0 + 10, ARENA.x1 - 10), T = rnd(.8, .92) + Math.abs(u - .5) * .24, g = 640; G.hurls.push({ kind: 'slag', x, y, vx: (to - x) / T, vy: (ground(to) - 4 - y) / T - g * T / 2, g, t: 0, a: 0, va: 0, src: f, aim: to, T, s: rnd(.85, 1.2) }); }
}
const hotWave = (f, x, dir = f.face) => { G.waves.push({ x, dir, t: 0, hot: true }); lamp(x, ground(x) - 10, 110, '#ff9a4a', .24); snd('flame', x, .7); };

/* ---------- решётки над поддувалами ---------- */
/* t < 0 — гудит и светится, предупреждая; потом столб огня. До боя и после него молчат */
const GRF = GRATES.map((x, i) => ({ x, i, t: 9, hit: false, up: false, on: false })), GRWARN = .95, GRLIVE = .8;
const GRFX = { cd: 5, turn: 0 };
function fireGrate(q, dl = 0) { if (q.t < GRLIVE + .3) return; q.t = -(GRWARN + dl); q.hit = q.up = q.on = false; }
/* по его приказу — от ближней к дальней; сами — та, что ближе к герою, а потом соседняя */
const callGrates = (f, gap = .3) => GRF.slice().sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x)).forEach((q, i) => fireGrate(q, .15 + i * gap));
function updGrates(dt, f) {
  if (f && !f.dead && f.phase === 2 && ['idle', 'atk', 'recoil'].includes(f.state)) { GRFX.cd -= dt; if (GRFX.cd <= 0) { GRFX.cd = rnd(6.2, 8.4); const L = GRF.slice().sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x)); fireGrate(L[0]); if (++GRFX.turn % 2) fireGrate(L[1], .5); } }
  for (const q of GRF) {
    if (q.t > GRLIVE + .4) continue; q.t += dt; const g = -M3; if (q.t < -GRWARN) continue;
    if (q.t < 0) { if (!q.on) { q.on = true; snd('grateLow', q.x, .8); } if (Math.random() < dt * 34) part(q.x + rnd(-17, 17), g - 1, rnd(-5, 5), rnd(-60, -16), rnd(.2, .5), pick(C.ember), { g: -30, glow: true, floor: false }); continue; }
    if (!q.up) { q.up = true; snd('grateUp', q.x); shake(2); lamp(q.x, g - 40, 130, '#ff9a4a', .34); FX.embers(q.x, g - 30, 18, 90); for (let i = 0; i < 12; i++) part(q.x + rnd(-15, 15), g - rnd(10), rnd(-26, 26), rnd(-260, -90), rnd(.3, .8), pick(C.ember), { g: 60, glow: true, s: Math.random() < .4 ? 2 : 1 }); smite(q.x - 20, q.x + 20, g - 60, g + 3, 1, 1.6, null, { from: q.x }); }
    if (q.t > GRLIVE * .75) continue; if (!q.hit && Math.abs(P.x - q.x) < 23 && P.y > g - 74) { const r = strikePlayer({ dmg: 19, stam: 30, x: q.x - P.face, push: 70, unblock: true, fell: true, cut: -80, hot: 1 }); if (r !== 'dodge') q.hit = true; if (r === 'hit') scorch(1.2); }
    if (f && !f.dead && Math.abs(f.x - q.x) < 26 && f.lift > -30) f.toast?.();
  }
}
/* столб огня во всю ширину решётки: пять языков, крайние ниже */
const GRTONGUES = [[0, 1, 11], [-9, .74, 8], [9.6, .8, 8.4], [-15.4, .46, 5.4], [15.8, .5, 5.4], [-4, .9, 8]];
function drawGrates(X, Y, SX, w) {
  const y = Y(-M3); for (const q of GRF) {
    if (q.t > GRLIVE + .4 || q.t < -GRWARN) continue; const sx = SX(q.x); if (sx < -40 || sx > w + 40) continue; const k = q.t < 0 ? 1 + q.t / GRWARN : 0;
    if (q.t < 0) { g.globalAlpha = .35 + .5 * k; for (let i = -16; i < 18; i += 5) { g.fillStyle = css(HEATS[clamp(3 + (k * 3.4 + Math.sin(G.t * 30 + i) * .6 | 0), 0, 7)]); g.fillRect(sx + i + 2, y - 7, 3, 5); } g.globalAlpha = 1; addLight(q.x, -M3 - 8, 46 + 34 * k, '#ff8a3a', .4 + .6 * k, .1 + .16 * k); }
    const u = q.t < 0 ? .13 * k * k : q.t < .09 ? lerp(.13, 1, easeOut(q.t / .09)) : 1 - smooth((q.t - GRLIVE * .72) / (GRLIVE * .28 + .3)); if (u < .04) continue;
    const b = q.buf || (q.buf = new Buf(64, 112)), h = 98 * u * (1 + .05 * Math.sin(G.t * 23)); b.clear(); fire(b, GRTONGUES.map(([o, l, r], i) => ({ q: [0, 1, 2, 3, 4].map(j => ({ x: 32 + o * (1 - j * .12) + Math.sin(G.t * 10 + i * 2 + j * .9 + q.i) * j * .7, y: 110 - h * l * j / 4 })), w: r * Math.min(1, .35 + u), seed: q.i * 3 + i * 1.7 })), 14); g.drawImage(b.canvas(q.cv || (q.cv = document.createElement('canvas'))), Math.round(sx) - 32, y - 114); if (q.t >= 0) addLight(q.x, -M3 - 44, 112, '#ff9a48', .85 * u, .1 * u);
  }
  /* куда упадёт капля, видно заранее: пятно света на плитах */
  for (const h of G.hurls) if (h.aim !== undefined && !h.gone) { const u = clamp(h.t / h.T, 0, 1), r = Math.round(3 + 6 * u), x = X(h.aim); g.globalAlpha = .3 + .45 * u; g.fillStyle = '#d2491a'; g.fillRect(x - r, y - 1, r * 2, 2); g.fillStyle = '#ffb454'; g.fillRect(x - (r >> 1), y - 1, r, 1); g.globalAlpha = 1; }
}

/* ---------- муха ---------- */
/* Та самая, с каменной картины у входа. Садится на того, кто дольше стоит смирно: на нос — хозяину, на шлем — герою.
   s: work — кружит у горна, to — летит к цели, sit — сидит, flee — удирает, roam — просто мешает жить, door — у двери */
const FLY = { x: 3500, h: M3 + 96, s: 'work', t: 0, cd: 12, who: '', trail: [], buzz: 0, mb: 0, mp: 0, seed: 0, slow: 0 };
const noseOf = f => { const n = f.lastP && f.lastP.nose; return n ? [f.wx(n[0]), -f.wy(n[1])] : [f.x + f.face * 34, -f.y + 84]; };
const helmOf = () => P.head ? [P.wx(P.head[0]) - P.face, -P.wy(P.head[1]) + 9] : [P.x, -P.y + 46];
const flySet = (s, who = FLY.who) => { FLY.s = s; FLY.t = 0; FLY.who = who; };
const smithNow = () => G.foes.find(f => f.id === 'brokk');
function flySpot(f) { const q = FLY; if (q.who === 'helm') return helmOf(); if (f) return noseOf(f); return [q.x, q.h]; }
function flyGoal(f, T) {
  const q = FLY; if (q.s === 'work') return [HEARTHX + 66 + Math.sin(T * 1.7) * 26, M3 + 104 + Math.sin(T * 2.9) * 14]; if (q.s === 'flee') return [q.x0 + Math.sin(T * 5) * 30, Math.min(q.h0 + 90, M3 + 190)];
  if (q.s === 'to' || q.s === 'sit') { const [x, h] = flySpot(f), r = q.s === 'sit' ? 0 : Math.max(0, 34 - q.t * 26); return [x + Math.sin(T * 8.4) * r, h + Math.cos(T * 10.6) * r * .6]; } if (q.s === 'door') return [EXITX - 6, M3 + 46]; if (q.s === 'out') return [EXITX, M3 + 46];
  const m = f ? f.dead ? STONEX - 4 : (f.x + P.x) / 2 : P.x; return [m + Math.sin(T * .9) * 74 + Math.sin(T * 2.3) * 20, M3 + 108 + Math.sin(T * 1.7) * 26];
}
function updFly(dt, f) {
  const q = FLY, T = G.t + q.seed; if (q.s === 'away' || q.s === 'gone') return; q.t += dt; const [gx, gh] = flyGoal(f, T), sit = q.s === 'sit', j = sit ? 0 : q.s === 'door' ? 2 : 9, k = 1 - Math.exp(-(sit ? 30 : q.s === 'to' ? 5.5 : q.s === 'flee' || q.s === 'out' ? 4.4 : 3.2) * dt);
  /* летит рывками, как и положено мухе */
  q.x += (gx + (vnoise(T * 5, 1, 9) - .5) * j * 4 - q.x) * k; q.h += (gh + (vnoise(T * 6, 2, 9) - .5) * j * 3 - q.h) * k; if (sit) { q.x = gx; q.h = gh; } q.trail.push([q.x, q.h]); if (q.trail.length > 34) q.trail.shift();
  q.buzz -= dt; if (q.buzz <= 0 && !sit && onRoom('forge')) { q.buzz = rnd(.4, .5); const d = Math.hypot(q.x - P.x, q.h + P.y - 30); snd('buzz', q.x, clamp(1.3 - d / 220, .16, 1) * (q.s === 'to' ? 1.5 : 1)); }
  if (q.s === 'flee' && q.t > .8) flySet('roam', ''); if (!f || f.dead) return;
  q.mb = lerp(q.mb, Math.abs(f.vx) + (f.state === 'atk' ? 50 : 0), 1 - Math.exp(-dt / 2.2)); q.mp = lerp(q.mp, Math.abs(P.vx) + (ATK[P.state] || P.state === 'roll' || P.air ? 60 : 0), 1 - Math.exp(-dt / 2.2));
  const busy = !['idle', 'atk', 'recoil', 'slap'].includes(f.state) || P.state === 'die';
  if (q.s === 'roam') { q.cd -= busy ? 0 : dt; if (q.cd <= 0 && !busy) flySet('to', q.last === 'helm' || q.last !== 'nose' && q.mb <= q.mp ? 'nose' : 'helm'); }
  else if (q.s === 'to') {
    const [x, h] = flySpot(f), near = Math.hypot(q.x - x, q.h - h) < 7; if (busy || q.t > 6) { q.cd = 5; flySet('roam', ''); return; } if (q.t < 1.2 || !near || f.state !== 'idle') return;
    if (q.who === 'nose') { q.last = 'nose'; q.cd = rnd(17, 23); flySet('sit'); f.pester(); } else if (!P.air && ['move', 'block', 'ward'].includes(P.state) && Math.abs(P.x - f.x) < 210) { q.last = 'helm'; q.cd = rnd(17, 23); flySet('sit'); f.aimFly(); }
  } else if (sit && q.who === 'helm' && (P.air || ['roll', 'hop', 'hurt', 'downed'].includes(P.state))) { flyOff(); f.lostFly?.(); }
}
function flyOff() { const q = FLY; q.x0 = q.x; q.h0 = q.h; flySet('flee'); snd('buzz', q.x, 1.6); for (let i = 0; i < 3; i++) part(q.x, -q.h, rnd(-30, 30), rnd(-40, 10), .3, hex('#cfd8d8'), { g: 0, floor: false }); }
/* тушка с отливом, красный глаз, слюдяные крылья. up, down — два взмаха; sit, rub — сидит и потирает лапки.
   Рисуется поверх света: в рыжем зареве кузни чёрная муха должна оставаться чёрной */
const FLYROWS = {
  up: ['..wv.wv...', '..wwvwwv..', '...wwww...', '.bBBbbhh..', 'bBTTBbhrr.', 'bbBBbbhrr.', '..bbbbhh..'],
  down: ['..........', '..........', 'vwww.wwwv.', '.vBBbbhvw.', 'bBTTBbhrr.', 'bbBBbbhrr.', '..bbbbhh..'],
  sit: ['..........', '.vwwwv....', 'vwwwwwbhh.', 'bBTTBbhrr.', 'bbBBbbhrr.', '.lbbblhlh.', '.l..l..l..'],
  rub: ['..........', '.vwwwv....', 'vwwwwwbhh.', 'bBTTBbhrr.', 'bbBBbbhrrl', '.lbbblhll.', '.l..l.....'],
}, flyPal = { b: hex('#11151d'), B: hex('#25374a'), T: hex('#5f8aa0'), h: hex('#1b1820'), r: hex('#e2482c'), l: hex('#11151d'), w: rgb(214, 232, 238, 205), v: rgb(170, 200, 214, 150) };
const flyArt = (n, left) => forged('fly' + n + left, () => { const q = Buf.art(FLYROWS[n], flyPal), b = left ? new Buf(q.w, q.h) : q; if (left) b.blit(q, 0, 0, true); return b.canvas(); });
function drawFly(SX, SY, w, f) {
  const q = FLY; if (q.s === 'gone' || q.s === 'away') return; if (q.s === 'sit') { const [x, h] = flySpot(f); q.x = x; q.h = h; } if (!onScreen(SX(q.x), w, 30)) return; const x = Math.round(SX(q.x)), y = Math.round(SY(-q.h)), sit = q.s === 'sit' || q.s === 'stone', o = q.trail[Math.max(0, q.trail.length - 6)] || [q.x]; g.globalCompositeOperation = 'source-over';
  if (Math.abs(q.x - o[0]) > 1.5) q.left = q.x < o[0]; if (sit) q.left = q.who === 'helm' ? P.face < 0 : f ? f.face < 0 : false;
  if (!sit) for (let i = q.trail.length - 6; i > 0; i -= 4) { g.globalAlpha = .6 * i / 34; g.fillStyle = '#d9d2b4'; g.fillRect(SX(q.trail[i][0]), SY(-q.trail[i][1]), 1, 1); }
  g.globalAlpha = 1; g.drawImage(flyArt(sit ? (G.t * 1.3 % 1) < .45 && (G.t * 14 | 0) & 1 ? 'rub' : 'sit' : (G.t * 34 | 0) & 1 ? 'up' : 'down', q.left ? 1 : 0), x - 5, y - (sit ? 6 : 4)); g.globalCompositeOperation = 'lighter';
}
const onRoom = id => !!ROOM && ROOM.id === id;

/* ---------- удары ---------- */
const knockAt = (f, x, k, name = 'ting') => { snd(name, x, k); FX.sparks(x, ground(x) - 4, f.face, 8 + 8 * k | 0); shake(1 + k); }, warnAt = red => f => { const q = f.spark(); FX.glint(q[0], q[1], red); G.glints[G.glints.length - 1].big = true; };
const BRA = {
  /* в одной руке холодный молот, в другой клещи */
  swing: { anim: 'bkSwing', glint: .54, from: .83, to: .99, lo: -8, hi: 156, dmg: 28, stam: 44, push: 190, cut: 44, reach: 84, dash: [[.76, .92, 270]], smear: [.8, 1.06], next: 1.28, rest: [.35, .8] },
  back: { anim: 'bkBack', glint: .28, from: .55, to: .69, lo: -8, hi: 134, dmg: 27, stam: 42, push: 180, cut: -48, reach: 80, lock: .42, dash: [[.5, .64, 250]], smear: [.52, .8], next: 1.02, rest: [.35, .8] },
  forge: { anim: 'bkForge', glint: .4, hits: [{ from: .57, to: .68, k: .6, hi: 146 }, { from: 1.01, to: 1.12, k: .6, hi: 146 }, { from: 1.83, to: 1.96, k: 1.3, cut: 76, fell: true, hi: 164 }], lo: -4, hi: 126, dmg: 25, stam: 36, push: 110, cut: 62, reach: 80, lock: 1.56, dash: [[.5, .62, 150], [.96, 1.06, 150], [1.75, 1.88, 280]], smears: [[.54, .72], [.98, 1.16], [1.78, 2]], cues: [[.61, f => knockAt(f, f.x + f.face * 136, .7)], [.84, warnAt()], [1.05, f => knockAt(f, f.x + f.face * 136, .8)], [1.56, warnAt()], [1.88, f => { slamAt(f, f.x + f.face * 152, 1, 16); snd('bong', f.x, .5); }]], rest: [.6, 1.1] },
  over: { anim: 'bkOver', glint: .74, from: 1.12, to: 1.26, lo: -8, hi: 164, dmg: 36, stam: 56, push: 200, cut: 72, heavy: true, reach: 86, dash: [[1.04, 1.16, 250]], hang: [1, .35, .16, .44], smear: [1.06, 1.28], cues: [[1.18, f => { const x = f.x + f.face * 152; slamAt(f, x, 1.1, 18); G.waves.push({ x: x + 8 * f.face, dir: f.face, t: .2, hot: false }); }]], rest: [.4, .85] },
  poke: { anim: 'bkPoke', glint: .24, from: .47, to: .6, lo: 4, hi: 122, dmg: 18, stam: 24, push: 110, cut: 2, thrust: true, hot: 1, lock: .34, reach: 76, dash: [[.42, .56, 300]], next: .82, rest: [.25, .6] },
  scoop: { anim: 'bkScoop', glint: .5, from: .84, to: 1, lo: -10, hi: 150, dmg: 24, stam: 40, push: 160, cut: -52, hot: .5, reach: 88, dash: [[.78, .92, 180]], smear: [.81, 1.1], cues: [[.93, f => splashSlag(f, 3, 104)]], rest: [.4, .9] },
  stomp: { anim: 'bkStomp', glint: .28, from: .68, to: .82, lo: 0, hi: 56, round: true, dmg: 20, stam: 34, push: 210, cut: 70, unblock: true, fell: true, low: true, mute: true, lock: .1, cues: [[.7, f => { const x = f.x + f.face * 24; shake(3); kick(0, 4); snd('stompB', x, 1.3); snd('slam', x, .5); FX.dust(x, 16, 34, 90); FX.stone(x, ground(x), 8, 90); }]], rest: [.15, .45] },
  leap: { anim: 'bkLeap', glint: .42, from: 1.49, to: 1.63, lo: -12, hi: 160, dmg: 38, unblock: true, fell: true, cut: 74, heavy: true, lock: .7, leap: [.76, 1.5, 78, 104], smear: [1.42, 1.66], cues: [[1.51, f => { const x = f.x + f.face * 152; slamAt(f, x, 1.4, 24); for (const d of [-1, 1]) G.waves.push({ x: x + d * 10 * f.face, dir: d * f.face, t: .1, hot: false }); }]], rest: [.6, 1.1], growl: .7 },
  /* обе руки на рукояти, молот белый от жара */
  cross: { anim: 'bk2Cross', glint: .32, hits: [{ from: .53, to: .66 }, { from: 1.02, to: 1.15, cut: -44, hi: 136 }, { from: 1.58, to: 1.72, k: 1.5, fell: true, cut: 74, hi: 168 }], lo: -10, hi: 152, dmg: 23, stam: 38, push: 140, cut: 48, hot: .6, reach: 84, lock: 1.42, dash: [[.48, .62, 240], [.98, 1.12, 240], [1.5, 1.66, 290]], smears: [[.5, .76], [.98, 1.24], [1.54, 1.78]], cues: [[.82, warnAt()], [1.36, warnAt()], [1.66, f => { const x = f.x + f.face * 124; slamAt(f, x, 1.2, 18); hotWave(f, x + 8 * f.face); }]], rest: [.45, .9] },
  over2: { anim: 'bk2Over', glint: .6, from: .97, to: 1.1, lo: -8, hi: 160, dmg: 37, stam: 56, push: 200, cut: 72, heavy: true, hot: 1, reach: 86, dash: [[.9, 1.02, 280]], hang: [.86, .4, .14, .42], smear: [.92, 1.14], cues: [[1.03, f => { const x = f.x + f.face * 152; slamAt(f, x, 1.2, 20); FX.embers(x, ground(x) - 6, 24, 120); hotWave(f, x + 8 * f.face); callGrates(f); f.bark('Поддай жару!', 14); }]], rest: [.35, .75] },
  low2: { anim: 'bk2Low', glint: .5, from: .84, to: .98, lo: -16, hi: 164, dmg: 26, stam: 40, push: 170, cut: 4, low: true, hot: .6, reach: 88, dash: [[.78, .92, 260]], smear: [.8, 1.04], cues: [[.84, f => { for (let i = 0; i < 5; i++) { const x = f.x + f.face * (20 + i * 26); FX.sparks(x, ground(x) - 3, f.face, 5, C.ember); } FX.dust(f.x + f.face * 80, 12, 40, 60); }]], next: 1.34, rest: [.3, .7] },
  golf: { anim: 'bk2Golf', glint: .56, from: .92, to: 1.08, lo: -10, hi: 148, dmg: 29, stam: 46, push: 200, fell: true, cut: -64, hot: .8, reach: 96, dash: [[.88, 1, 160]], smear: [.88, 1.14], cues: [[1, f => splashSlag(f, 5, 200)]], rest: [.4, .8] },
  spin: { spin: 'brokk', glint: .34, hits: [{ from: .86, to: .95 }, { from: 1, to: 1.08, side: -1 }, { from: 1.14, to: 1.23 }, { from: 1.29, to: 1.37, side: -1 }, { from: 1.43, to: 1.52 }, { from: 1.57, to: 1.66, side: -1 }, { from: 1.78, to: 1.92, fell: true, k: 1.3 }], lo: 0, hi: 124, dmg: 19, stam: 28, push: 130, cut: 4, hot: .5, lock: .55, dash: [[.62, 1.82, 92]], rest: [0, 0] },
  leap2: { anim: 'bkLeap2', glint: .42, from: 1.49, to: 1.63, lo: -12, hi: 160, dmg: 39, unblock: true, fell: true, hot: 1, cut: 74, heavy: true, lock: .7, leap: [.76, 1.5, 84, 104], smear: [1.42, 1.66], cues: [[1.51, f => { const x = f.x + f.face * 152; slamAt(f, x, 1.5, 24); FX.embers(x, ground(x) - 6, 30, 140); hotWave(f, x + 8 * f.face); hotWave(f, x - 30 * f.face, -f.face); }]], rest: [.55, 1], growl: .7 },
};
/* муха на твоём шлеме: он замирает с поднятым молотом, целится — и бьёт так, что молот уходит в пол */
{ const swat = (a, at, hit) => ({ ...a, unblock: true, fell: true, dmg: 42, glint: 9, lock: at - .06, hang: [at, 1, 1.05, 1.5], swat: at, rest: [.3, .6], cues: [[hit, f => { const x = f.x + f.face * 152; slamAt(f, x, 1.6, 26); if (FLY.s === 'sit') flyOff(); }], [hit + .1, f => f.missed()]] }); BRA.swat = swat(BRA.over, 1, 1.18); BRA.swat2 = swat(BRA.over2, .86, 1.03); }

/* ---------- Брокк ---------- */
/* у наковальни он стоит на дубовой приступке: без неё не достаёт, и говорить об этом при нём не стоит */
const WORKX = 3440, STEPH = 16, STEP = { on: false, x: WORKX }, STONEX = 3556, THROWX = 3474, BRKW = 1.96;
const stepWood = () => forged('smithstep', () => { const b = new Buf(52, 22), r = TIMB; for (const [x, k] of [[8, 3], [36, 4]]) { b.rect(x, 6, 8, 14, r[k]); b.rect(x, 6, 1, 14, r[1]); b.rect(x + 7, 6, 1, 14, r[k + 2]); b.rect(x, 19, 8, 1, r[0]); } b.rect(4, 11, 44, 3, r[2]); b.rect(4, 11, 44, 1, r[4]); b.rect(2, 2, 48, 6, (px, py) => r[clamp(4 + (vnoise(px / 9, py / 1.4, 3) > .62 ? 1 : 0) - (vnoise(px / 9, py / 1.4, 3) < .3 ? 1 : 0), 0, 7)]); b.rect(2, 2, 48, 1, r[7]); b.rect(2, 7, 48, 1, r[1]); for (const x of [6, 26, 45]) b.rect(x, 4, 2, 2, HUE.iron[4]); b.outline(EDGE); return b; });
function breakStep(dir = -1) { if (!STEP.on) return; STEP.on = false; const s = stepWood(), x = STEP.x, y = -M3; snd('crack', x, 1.2); FX.dust(x, 10, 20, 50); for (const [a, z, v] of [[0, 17, -70], [17, 35, 12], [35, 52, 86]]) { const q = new Buf(z - a, 22); for (let j = 0; j < 22; j++) for (let i = a; i < z; i++) q.d[j * q.w + i - a] = s.d[j * 52 + i]; G.bits.push({ buf: q, flip: false, x: x - 26 + (a + z) / 2, y: y - 9, vx: v + dir * 20, vy: -rnd(90, 160), a: 0, va: rnd(-7, 7), t: 0, life: 14, prop: 'wood', dirt: C.dust, r: 6, flat: 0 }); } }

class Brokk extends Champion {
  constructor(x, o = {}) {
    super('brokk', x, 'brokk', Object.assign({ title: 'Брокк, хозяин кузни', fell: ['БРОКК', 'ОКАМЕНЕЛ'], voice: 'brokk', hpMax: 1480, poiseMax: 168, r: 24, mid: 40, tall: 100, pad: 40, souls: 1500, eyeC: '#ffc070', kneelT: [.42, 2.75, 3.4], recoilT: 1.2, reelT: 1.06, gore: C.blood }, o), [440, 330, 200, 270]);
    this.cyc = v => cycOf(v, 3.1); this.slow = 1.25; this.gap = 92; this.heat = 0; this.sore = 0; this.stage = 0; this.barkT = 0; this.stoneK = undefined; this.lift = this.state === 'sleep' ? -STEPH : 0;
  }
  pace() { return this.state === 'atk' ? this.phase === 2 ? 1.1 : 1.02 : 1; }
  shownBar() { return !this.dead && !['sleep', 'wait', 'wake'].includes(this.state) || this.state === 'last' && this.t < 1.8; }
  awake() { return !['sleep', 'stone'].includes(this.state); }
  /* gap — сколько секунд молчать перед следующей репликой */
  say(s, c = hex('#ffd9a0')) { FX.text(this.x + this.face * 8, this.y - this.tall - 18, s, c); this.barkT = G.t; }
  bark(s, gap = 10) { if (G.t - this.barkT < gap || this.dead) return; this.say(s); }
  greet() { this.set('roar'); this.brief = true; breakStep(1); }
  hurt(o) {
    /* не дал договорить — разговор окончен */
    if (this.state === 'wake' && !this.dead) { if (this.t > .5 && this.t < 5.4) { this.say('Куда без очереди?!'); this.lift = Math.min(0, this.lift); breakStep(1); flyOff(); this.set('roar'); } return 'immune'; }
    return super.hurt(o);
  }
  turning() { if (this.phase === 1 && this.hp < this.hpMax * .55) { this.phase = 2; this.plan = []; this.lift = 0; this.stage = 0; this.poise = this.poiseMax; this.set('cast'); return true; } return false; }
  /* свои же клещи обратно */
  rebuke() { if (this.dead) return; this.hp = Math.max(1, this.hp - 60); this.dmgT = G.t; this.lastDmg = 60; this.flash = FLASH; this.stage = 9; this.set('kneel'); snd('clang', this.x, 1.2); snd('sizzle', this.x); shake(6); FX.sparks(this.x, this.y - 60, -this.face, 30); this.say('Горячо! Горячо!', C.gold[2]); }
  parried() { super.parried(); this.bark(pick(['Ишь ты!', 'Крепкая сталь!', 'Чья работа?']), 9); }
  scored() { this.bark(pick(['Мягковат!', 'Вот так куют!', 'Ещё разок!']), 9); }
  /* наступил на собственную решётку */
  toast() { if (this.dead || this.footT > G.t - 6 || !['idle', 'atk', 'recoil', 'dizzy'].includes(this.state) || this.lift < -4) return; this.footT = G.t; this.plan = []; this.hp = Math.max(1, this.hp - 16); this.lastDmg = 16; this.dmgT = G.t; this.flash = FLASH; this.poise -= 34; this.vx = 0; this.set('burn'); this.say('Ай! Пятки!'); snd('sizzle', this.x); snd('brokkH', this.x); }
  /* муха */
  pester() { this.set('slap'); this.vx = 0; this.say('Опять эта муха!'); }
  aimFly() { this.say('Не шевелись…'); this.begin(this.phase === 2 ? BRA.swat2 : BRA.swat); }
  lostFly() { if (this.state !== 'atk' || !this.atk.swat || this.wait <= .3 && this.t >= this.atk.swat) return; this.set('idle'); this.cool = 1.5; this.say('Эх! Спугнул!'); }
  missed() { if (this.done || this.state !== 'atk') { if (this.done) this.say('Попал! …А муха где?'); return; } this.set('stuck'); this.say('Застряла!'); }
  choose(d) {
    const p = Math.random(), L = [], add = (w, a, ...n) => L.push([a, w, n]), S = BRA;
    if (this.phase === 1) {
      if (d < 50) { add(3.4, S.stomp); add(1.2, S.swing, S.back); add(1, S.poke); }
      else if (d < 90) { add(3, S.swing, ...(p < .55 ? [S.back] : [])); add(2.3, S.forge); add(2, S.poke, ...(p < .4 ? [S.swing] : [])); add(1.4, S.over); }
      else if (d < 156) { add(3, S.swing, ...(p < .45 ? [S.back] : [])); add(2.8, S.over); add(1.6, S.forge); add(1.8, S.scoop); add(1.4, S.poke); }
      else { add(3, S.leap); add(3.2, S.scoop); add(1, S.over); }
    } else if (d < 50) { add(2.6, S.spin); add(2, S.stomp); add(1.4, S.cross); }
    else if (d < 90) { add(3, S.cross); add(2.4, S.low2, ...(p < .45 ? [S.over2] : [])); add(2, S.spin); add(1.3, S.over2); }
    else if (d < 156) { add(2.8, S.cross); add(3, S.over2); add(2, S.low2, ...(p < .4 ? [S.over2] : [])); add(1.6, S.golf); add(1.2, S.spin); }
    else { add(3, S.leap2); add(3, S.golf); add(1.2, S.over2); }
    const q = this.draw1(L); return [q[0], ...q[2]];
  }
  after(a) { if (a.spin) { this.cool = .3; this.set('dizzy'); return; } super.after(a); }
  /* пока он целится в муху, блик приходит за миг до удара */
  mood(dt) {
    const a = this.atk; if (this.state === 'atk' && a.swat && this.wait > 0 && this.wait < .36 && !this.g1) { this.g1 = true; warnAt(true)(this); }
    this.heatTo = this.heatTo || 0; this.heat += clamp(this.heatTo - this.heat, -dt * .5, dt * 1.6);
    if (this.heat > .6 && !this.noMaul && this.tip && Math.random() < dt * 16 && this.state !== 'stone') { const u = rnd(.62, 1), x = this.wx(lerp(this.hand[0], this.tip[0], u)), y = this.wy(lerp(this.hand[1], this.tip[1], u)); part(x + rnd(-8, 8), y + rnd(-8, 8), rnd(-8, 8), rnd(-46, -12), rnd(.3, .8), pick(C.ember), { g: -20, glow: true, floor: false }); }
  }
  /* что происходит один раз за движение: mark(миг) */
  mark(...L) { while (this.cue < L.length && this.t >= L[this.cue][0]) { const f = L[this.cue++][1], s = this.state; f(); if (this.state !== s) return; } }
  act(s, dt, d) {
    const F = this.face, anvil = (k, name) => { const x = 3336; snd(name, x, k * near2(x, M3 + 48, 520)); if (near2(x, M3, 420) > .1) { FX.sparks(x + 4, -M3 - 50, 1, name === 'bong' ? 34 : 7 + k * 8 | 0); FX.sparks(x, -M3 - 50, -1, name === 'bong' ? 26 : 5); lamp(x, -M3 - 54, name === 'bong' ? 150 : 64, '#ffd08a', .14); } };
    if (s === 'sleep' || s === 'wait') {
      /* работает: два звонких, один вполсилы */
      this.vx = 0; this.lift = -STEPH; this.face = -1; const u = this.t % BRKW; if (u < (this.wu || 0)) this.sw = 0; this.wu = u; for (const [i, [q, k]] of [[.7, .9], [1.4, 1], [1.66, .4]].entries()) if (u >= q && this.sw <= i) { this.sw = i + 1; anvil(k, 'ting'); } return;
    }
    if (s === 'wake') {
      this.vx = 0; this.lift = -STEPH * (1 - smooth((this.t - 2.24) / .2)); if (this.t > 1.7 && FLY.s === 'work') flySet('to', 'nose'); if (FLY.s === 'to' && this.t > 2.9) flySet('sit', 'nose');
      this.mark([.66, () => this.say('Кузня закрыта.')], [2.1, () => this.say('Обед.')], [2.4, () => { breakStep(1); snd('stompB', this.x, 1.1); shake(2.4); }], [3.86, () => { this.sore = 1; snd('slap', this.x, 1.3); shake(2); lamp(this.x, this.y - 84, 60, '#ffe2c0', .1); flyOff(); }], [4.06, () => { this.say('Ай!'); snd('brokkH', this.x); }], [4.95, () => { this.say('Твоя муха?!', hex('#ffb07a')); snd('brokk', this.x, .7); }], [6.02, () => { this.set('roar'); this.brief = false; }]);
    } else if (s === 'roar') {
      this.vx = 0; if (this.t < .3) this.face = Math.abs(this.x - WORKX) < 60 ? -1 : this.toP(); if (FLY.s === 'work') flySet('roam', '');
      this.mark([.46, () => { anvil(1.2, 'bong'); shake(5); kick(0, 5); FX.ring(3336, -M3 - 50, 110, '#ffe2a8', .4, .8); for (const q of GRF) { FX.embers(q.x, -M3 - 6, 9, 70); snd('flame', q.x, .4); lamp(q.x, -M3 - 16, 80, '#ff9a4a', .3); } HEARTH.k = Math.min(1, HEARTH.k + .35); AU.music('brokk'); }], [1, () => { snd('brokk', this.x, 1.3); shake(5); FX.ring(this.x + F * 10, this.y - 80, 100, '#ffd0a0', .4, .7); if (d < 80) P.vx = this.toP() * 200; }], [2.16, () => { this.cool = .3; FLY.cd = 13; this.set('idle'); }]);
    } else if (s === 'cast') this.kindle(dt, d);
    else if (s === 'slap') { this.vx = 0; this.mark([.7, () => { this.sore = 1; snd('slap', this.x, 1.4); shake(2.6); this.hp = Math.max(1, this.hp - 20); this.dmgT = G.t; this.lastDmg = 20; this.flash = FLASH; flyOff(); }], [.86, () => snd('brokkH', this.x, 1.2)], [3.04, () => { this.cool = .3; this.set('idle'); }]); }
    else if (s === 'stuck') { this.vx = 0; this.mark([.6, () => { snd('creak', this.x, 1.3); snd('brokkH', this.x); }], [1.08, () => { snd('creak', this.x, 1.5); snd('brokkH', this.x, 1.2); }], [1.98, () => { const x = this.x + F * 118; snd('stone', x, 1.3); snd('crack', x, .8); shake(3); FX.stone(x, -M3, 14, 130); FX.dust(x, 12, 14, 70); }], [2.64, () => { this.cool = .35; this.set('idle'); }]); }
    else if (s === 'burn') { this.vx *= Math.exp(-6 * dt); if (Math.random() < dt * 22) part(this.x + rnd(-16, 16), this.y - rnd(2, 16), rnd(-14, 14), rnd(-50, -20), rnd(.3, .7), pick(C.ember), { glow: true, g: -20, floor: false }); this.mark([.24, () => snd('stompB', this.x, .7)], [.74, () => snd('stompB', this.x, .8)], [1.06, () => { this.cool = .4; this.set('idle'); this.checkPoise(); }]); }
    else if (s === 'dizzy') { this.vx = 0; this.mark([.1, () => this.bark('Ух… закружился…', 6)], [1.36, () => { this.cool = .25; this.set('idle'); }]); }
    else if (s === 'idle') {
      if (P.state === 'die') { this.vx *= .9; this.bark('Подметать теперь…', 20); return; } if (d > 12) this.face = this.toP(); const two = this.phase === 2, v = two ? 50 : 36, near = this.cool > 0 ? this.gap : 74; this.vx = lerp(this.vx, d > near + 8 ? this.face * v * (d > 180 ? 1.35 : 1) : d < near - 28 && this.cool > .25 ? -this.face * v * .6 : 0, 1 - Math.exp(-4.6 * dt));
      if (FLY.s === 'to' && FLY.t > 1 && FLY.t < 4) { this.cool = Math.max(this.cool, .12); } /* заслушался: муха рядом */
      if (this.cool <= 0 && P.state !== 'downed' && !(P.state === 'drink' && this.cool > -.2)) { if (d < 142 || this.cool < -.9 || Math.random() < dt * (d > 156 ? 2.4 : .8)) { this.gap = rnd(84, 128); const L = this.choose(d); this.begin(...L); if (L[0] !== BRA.stomp && L[0] !== BRA.poke) snd('brokkH', this.x, .8); } }
    } else this.finale(s, dt, d);
  }
  /* перелом: клещи — в героя, молот — в горн, и обратно он выходит белым */
  kindle(dt, d) {
    const st = this.stage, side = this.x < HEARTHX ? -1 : 1;
    if (st === 0) { this.vx = 0; if (this.t < .6) this.face = this.toP(); this.mark([.1, () => { this.say('Ну всё! Сам напросился!', hex('#ffb07a')); snd('brokk', this.x); }], [.56, () => warnAt()(this)], [.78, () => { this.stage0 = 1; const x = this.x + this.face * 66, y = this.y - 74, v = 340; G.hurls.push({ kind: 'tongs', x, y, vx: this.face * v, vy: (P.y - 24 - y) / Math.max(.2, Math.abs(P.x - x) / v) * .85, g: 0, t: 0, a: 0, va: this.face * 15, src: this }); snd('swing2', this.x, 1.3); }], [1.58, () => { this.stage = 1; this.set('cast'); }]); }
    else if (st === 1) { const to = HEARTHX + side * 86, dx = to - this.x; if (Math.abs(dx) < 5 || this.t > 4) { this.x = Math.abs(dx) < 5 ? to : this.x; this.vx = 0; this.face = -side; this.stage = 2; this.set('cast'); return; } this.face = Math.sign(dx); this.vx = lerp(this.vx, this.face * 104, 1 - Math.exp(-6 * dt)); }
    else { this.vx = 0; const x = this.x + this.face * 118; if (this.t > .46 && this.t < 1.74 && Math.random() < dt * 60) FX.embers(x + rnd(-16, 16), this.y - 44 - rnd(20), 2, 60);
      this.mark([.42, () => { HEARTH.to = 1; snd('sizzle', x, 1.2); snd('flame', x, 1.2); shake(3); FX.embers(x, this.y - 50, 30, 130); lamp(x, this.y - 50, 170, '#ffa048', .5); }], [.7, () => { this.heatTo = 1; snd('grateLow', x, 1.2); }], [1.1, () => snd('flame', x, .9)], [1.62, () => { snd('grateUp', x, 1.2); lamp(x, this.y - 60, 220, '#ffc070', .5); }], [1.8, () => { this.heat = this.heatTo = 1; shake(7); snd('brokk', undefined, 1.4); AU.music('brokk2'); FX.ring(this.x + this.face * 20, this.y - 90, 140, '#ffb060', .5, .8); FX.embers(this.x + this.face * 30, this.y - 120, 40, 160); if (d < 110) { P.vx = this.toP() * 260; if (strikePlayer({ dmg: 8, stam: 26, x: this.x, push: 220, hot: 1, unblock: true, cut: -50 }) === 'hit') scorch(1); } for (const q of GRF) fireGrate(q, .1 + Math.abs(q.i - 1) * .3); }], [2.74, () => { this.cool = .25; GRFX.cd = 5; this.set('idle'); }]); }
  }
  /* сбили посреди закалки или до неё: молот всё равно будет горячим */
  fallen() { if (this.phase === 2 && this.stage < 9) this.stage = 9; if (this.phase === 2) { this.heatTo = 1; HEARTH.to = 1; if (AU.mode === 'brokk') AU.music('brokk2'); } }
  look() { return LOOK[this.noMaul ? 'brokkNone' : this.phase === 1 || this.state === 'cast' && this.stage === 0 && !this.stage0 ? 'brokk' : this.heat > .5 ? 'brokkHot' : 'brokkBare']; }
  draw() {
    if (this.frozen) return; const s = this.state, t = this.t, two = this.phase === 2 && !(s === 'cast' && this.stage === 0), a = this.atk, S2 = two ? '2' : ''; let p, key = s; this.L = this.look();
    if (s === 'atk') { key += a.anim || a.spin; p = a.spin ? vortexOf(a.spin, t) : sample(a.anim, t); if (a.spin) { p = { ...BK_FACE, ...p, jaw: .8 }; if (p.ring) p.ring.c = 'fire'; } const m = (a.smears || (a.smear ? [a.smear] : [])).find(m => t > m[0] && t < m[1]); if (m) p.smear = { floor: this.oy + 1 - rn(this.lift), life: .12, c: this.heat > .5 ? 'brokkHot' : 'brokkMaul' }; }
    else if (s === 'sleep' || s === 'wait') p = sample('bkWork', t % BRKW); else if (s === 'cast') { key += this.stage; p = this.stage === 0 ? sample('bkFury', t) : this.stage === 1 ? gait(pose(BK_TWO), this.ph, this.vx, 3.1, { sa: .8, sb: .5, sway: 1.2, lift: 3 }) : sample('bkHeat', t); }
    else if (s === 'go' || s === 'near') { p = pose(s === 'go' ? BK_TWO : BK_FREE); p.brow = s === 'go' ? -1 : 1; if (Math.abs(this.vx) > 5) { key += 'w'; gait(p, this.ph, this.vx, 3.1, { sa: .8, sb: .5, sway: 1.1, lift: 3 }); } }
    else if (s !== 'idle') { const n = { die: 'bkLast', wake: 'bkWake', roar: 'bkRoar', slap: 'bkSlap', stuck: 'bkStuck' + S2, burn: 'bkHot' + S2, dizzy: 'bkDizzy', recoil: 'bkRecoil' + S2, kneel: 'bkKneel' + S2, reel: 'bkReel' + S2, last: 'bkLast', hurl: 'bkHurl', shade: 'bkShade', stone: 'bkShade' }[s]; p = sample(n, t); }
    else { p = pose(two ? BK_TWO : BK_IDLE); if (Math.abs(this.vx) > 5) { key += 'w'; gait(p, this.ph, this.vx, 3.1, two ? { sa: .8, sb: .5, sway: 1.1, lift: 3 } : { sa: 1, sb: .5, sway: 1.2, lift: 3 }); } }
    p.heat = this.heat; p.sore = this.sore; const stone = this.stoneK !== undefined; if (stone && this.stoneK > .3) p = sample('bkShade', 1.4);
    const q = G.t * (s === 'kneel' || s === 'last' ? 4 : two ? 2.5 : 1.7), b = Math.sin(q), b2 = Math.sin(q - .7), calm = stone ? 0 : s === 'idle' ? 1 : s === 'kneel' || s === 'last' ? 1.5 : s === 'sleep' ? .2 : .35; p.sy += b * .4 * calm; p.ln += b * .4 * calm; p.ay += b2 * .4 * calm; p.by += b2 * .45 * calm; p.hdy += b2 * .2 * calm; p.nod += b2 * 1.4 * calm;
    /* муха у самого уха: косит глазом и ведёт головой */
    if (s === 'idle' && FLY.s === 'to' && FLY.who === 'nose' && FLY.t > .6) { p.nod += Math.sin(G.t * 7) * 5; p.brow = .8; }
    const dt = clamp(G.ft - (this.gT ?? 0), 0, .05); this.gT = G.ft; const see = ['idle', 'atk', 'recoil', 'roar'].includes(s), to = see ? clamp(Math.atan2(P.y - 34 - (this.y - 82), Math.max(20, (P.x - this.x) * this.face)) / RAD * .4, -10, 18) : 0; this.gz += (to - this.gz) * (1 - Math.exp(-5 * dt)); p.nod += this.gz * (s === 'atk' ? .4 : 1);
    const z = s === 'atk' && this.wait > 0 && t >= a.hang[0] ? .35 : s === 'cast' && this.stage === 2 && t > 1.8 && t < 2.5 || s === 'roar' && t > 1 && t < 1.7 ? .3 : 0; if (z) { const w = G.ft * 60; p.ax += Math.sin(w * 1.3) * z; p.ay += Math.sin(w * 1.7) * z; p.nod += Math.sin(w * .9) * z * 2; }
    this.paint(p, key + this.cuts); if (stone && this.stoneK > .8) this.eyes = []; if (this.stoneK >= 1) this.frozen = true; /* камень больше не шевелится */
  }
  /* камень поднимается от сапог к шлему */
  tone(b) { if (this.stoneK !== undefined) { const y0 = b === this.low ? this.lowY : this.oy, k = this.stoneK * 1.24; b.map((c, x, y) => (y0 - y) / 118 + (hash2(x >> 2, y >> 2, 9) - .5) * .06 < k ? petra(c) : c); } super.tone(b); }
  /* чем он светит: поковкой в клещах или самим молотом */
  glim() {
    if (this.stoneK !== undefined || this.noMaul || !this.hand || !this.tip) return null; if (this.L.tongs) { const h = this.hand2, a = ((this.lastP.tg ?? -56)) * RAD; return h ? [this.wx(h[0] + Math.cos(a) * 50), this.wy(h[1] + Math.sin(a) * 50), 44, '#ffb45c', .75, .16] : null; }
    return this.heat > .1 ? [this.wx(lerp(this.hand[0], this.tip[0], .8)), this.wy(lerp(this.hand[1], this.tip[1], .8)), 56 + 34 * this.heat, '#ff9a48', .8 * this.heat, .11 * this.heat] : null;
  }
}
/* всё в кузне возвращается к началу дня */
function resetForge() { const won = G.bossDead; HEARTH.k = HEARTH.to = won ? .3 : .5; for (const q of GRF) q.t = 9; Object.assign(GRFX, { cd: 5, turn: 0 }); STEP.on = !won; Object.assign(FLY, { x: HEARTHX + 66, h: M3 + 100, s: 'work', t: 0, cd: 13, who: '', last: '', trail: [], mb: 0, mp: 0 }); }
const forgeFoes = () => [G.bossDead ? stoneSmith() : new Brokk(WORKX, { on: M3 })];
function updForge(dt) {
  if (P.x < 2400 || P.y > -M3 + 60 || P.y < -M3 - 190) return; const f = smithNow(); HEARTH.k += clamp(HEARTH.to - HEARTH.k, -dt * .25, dt * .7); if (f && !f.dead && G.inBoss && f.phase === 1 && f.state !== 'sleep') HEARTH.to = .55; updGrates(dt, f); updFly(dt, f);
}
function drawForgeBack(X, Y, SX, SY, w) { if (STEP.on && onScreen(X(STEP.x), w, 40)) { const c = forged('smithstepcv', () => stepWood().canvas()); g.drawImage(c, X(STEP.x) - 26, Y(-M3) - 19); } }
function drawForge(X, Y, SX, SY, w) {
  if (X(3150) > w + 40 || X(3716) < -40 || Y(-M3) < -20 || Y(-M3) - 200 > V.h) return; const f = smithNow(); drawGrates(X, Y, SX, w);
  /* молот в углях: пламя обнимает болванку */
  if (f && f.state === 'cast' && f.stage === 2 && f.t > .42 && f.t < 1.46 && f.tip) { const x = f.wx(lerp(f.hand[0], f.tip[0], .8)), y = f.wy(lerp(f.hand[1], f.tip[1], .8)); for (const [o, k] of [[-17, .8], [15, .86], [-2, 1]]) fireMid.put(SX(x + o), SY(y) + 22, o, k); addLight(x, y, 100, '#ff9a48', .9, .14); }
}
const glowForge = (SX, SY, w) => { if (onRoom('forge') || P.x > 3090 && P.y > -M3 - 200 && P.y < -M3 + 40) drawFly(SX, SY, w, smithNow()); };
