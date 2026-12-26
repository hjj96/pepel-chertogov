'use strict';
/* Нёкк, хозяин топи. Олений череп, рога в красных лоскутах, на плечах мох и мокрый мех, плащ до самой воды.
   В руке посох с живым огнём: на этот огонёк и сворачивают с гати. Одно тело на том же скелете, что у героя. */

/* ---------- краски ---------- */
const NR = {
  b: ramp('#2b2117 #5b4934 #8f7a5a #bea67c #ddcb9e #f0e4c2 #fffaea'), a: ramp('#1b120c #38271a #5b422c #816140 #a88762 #ccae85 #ecd8b4'), g: ramp('#0b120b #172213 #28361d #3f502a #5d6f38 #84914d #b9bd7e'),
  f: ramp('#06080a #0f1416 #1a2124 #2a3438 #41504f #61716d #8c9c92'), c: ramp('#060b0f #0b171e #13262e #1d3940 #2a4e52 #3e6766 #5f877f'), r: ramp('#090b09 #141913 #23291f #363d2e #4e5742 #6b7459 #909877'),
  h: ramp('#120b07 #251810 #3e2a1a #5d4329 #7f5e3c #a37f54 #c9a77b'), s: ramp('#15100d #2b221b #4a3c2f #6c5a45 #8f7b60 #b19c7d #d5c3a2'), w: ramp('#0f0a08 #1f150f #362519 #523a27 #725339 #96734f #bd9a71'),
  i: ramp('#090b0d #171b1e #2a3135 #434d51 #637074 #8b9999 #c1ccc7'), d: ramp('#1b0707 #370e0f #5e1718 #8c2521 #b73d2b #d75f3f #f09470'), k: ramp('#040506 #090b0c #111416'), o: ramp('#0a0909 #191614 #2d2723 #453d37 #625850 #857a6c #ada18f'),
};
const NJ = {}; for (const n in NR) NJ[n] = vmat(NR[n]);
NJ.e = vmat(Object.assign(ramp('#17706a #35b39a #8ff0c8 #e9fff2'), { lit: true })); /* холодный огонь — тот же, что у блуждающих огоньков */
NJ.y = vmat(Object.assign(ramp('#a8521a #ea942e #ffcf6a #fff6d0'), { lit: true })); /* тёплый — у фонаря, который остался без хозяина */
const NKSEE = {}, NKGOLD = ramp('#a8521a #ea942e #ffc24e #ffe08a #fff6d0'); /* где в последнем рисунке крюк, огонь, рукоять */

const EYE_OMUT = hex('#8dffbe'); LIT.add(EYE_OMUT);

/* ---------- голова ---------- */
/* рог: от венчика вверх и назад, отростки вперёд и наружу. d — ближний (1) или дальний (-1) */
const NKHORN = {
  1: [[[-5, -12, 3.3], [-9.6, -18.6, 3], [-16.6, -24.4, 2.8], [-23, -32, 2.5], [-25.6, -41, 2.2], [-22.6, -50, 1.8], [-16.6, -57.4, .6]], [[-9.6, -18.6, 2.3], [-6.6, -26, 2], [-3.6, -33.4, .6]], [[-20.6, -29, 2.2], [-15.4, -36, 1.9], [-13, -44.6, .6]], [[-25.2, -39.6, 2], [-32, -45, 1.7], [-36, -53, .5]]],
  [-1]: [[[5, -12.4, 3], [10.4, -18, 2.8], [17.6, -23, 2.6], [24, -30.4, 2.3], [27, -39.4, 2], [25, -48.4, 1.6], [20, -55.6, .5]], [[10.4, -18, 2.1], [9.6, -25.6, 1.8], [11.6, -33, .5]], [[21.4, -27.4, 2], [17, -34.6, 1.7], [16.6, -43, .5]], [[26.6, -37.8, 1.8], [33.4, -42, 1.5], [38, -49.4, .5]]],
};
function nkHorn(c, d) {
  const { at } = c, z0 = d > 0 ? 3 : -7, lit = c.p.glow || 0;
  NKHORN[d].forEach((L, n) => { for (let i = 0; i + 1 < L.length; i++) { const [x, y, r] = L[i], [X, Y, R] = L[i + 1], v = (d > 0 ? .1 : -1.1) + (i & 1 ? .25 : -.15) + (n ? .2 : 0) + i * .1; volStrand(at(x, y, z0 - n * .3), at(X, Y, z0 - n * .3), r, R, NJ.a, v, { u: .35, hi: 4.2, lo: 2 }); } });
  if (c.p.burn > .02) { c.tines = c.tines || []; NKHORN[d].forEach((L, n) => L.forEach(([u, v, r], i) => { if (i && (n || i > 1)) { const q = at(u, v, 0); c.tines.push([q[0], q[1], r]); } })); }
  for (const [u, v, l, t] of c.L.fire ? [] : d > 0 ? [[-13, -21.6, 8, -.2], [-20.4, -28.6, 11, .3], [-24.6, -37, 7, 0], [-28.6, -42.4, 9, -.3]] : [[14, -20.4, 8, -1], [22, -28, 10, -.8], [27, -40, 8, -.8]]) { const w = Math.sin(G.t * 1.5 + u) * 1.2; volStrand(at(u, v + .8, z0 + .6), at(u + w, v + l, z0 + .4), 1.5, .4, NJ.g, t); }
  if (d > 0) nkRag(c, 0, at(-17.4, -25.4, z0 + 1.4), 2.5, 1); else nkRag(c, 1, at(24.4, -31, z0 + 1), 2.3, 4);
  const L = NKHORN[d][0]; volStrand(at(L[0][0] + .4, L[0][1] + 2.4, z0 + 1), at(L[0][0] - .4 * d, L[0][1] - .8, z0 + 1), 4.6, 4.2, NJ.a, d > 0 ? .3 : -.9, { u: .35 });
}
/* красный лоскут: их вяжут на рога и на посох те, кто просит топь отпустить. Полотно живое, концы рваные */
function nkRag(c, n, root, w, seed) {
  const t = c.sim && c.sim.tails && c.sim.tails[n]; if (!t) return; const q = hangFrom(t, root), m = q.length - 1, z = root[2], E = q.map((a, i) => { const o = q[Math.min(m, i + 1)], e = q[Math.max(0, i - 1)], l = Math.hypot(o.x - e.x, o.y - e.y) || 1, r = w * (.72 + .28 * Math.sin(G.t * 2.3 + i * 1.2 + seed)); return [[a.x + (o.y - e.y) / l * r, a.y - (o.x - e.x) / l * r, z], [a.x - (o.y - e.y) / l * r, a.y + (o.x - e.x) / l * r, z]]; });
  for (let i = 0; i < m; i++) { const v = 3.2 + Math.cos(G.t * 2.3 + i * 1.2 + seed) * 1.1 + (seed > 3 ? -.8 : 0); if (i < m - 1) volPoly([E[i][0], E[i + 1][0], E[i + 1][1], E[i][1]], NJ.d, v); else { const M = [(E[i][0][0] + E[i][1][0]) / 2, (E[i][0][1] + E[i][1][1]) / 2, z]; volPoly([E[i][0], E[m][0], M], NJ.d, v + .3); volPoly([E[i][1], [E[m][1][0], E[m][1][1] - 1.6, z], M], NJ.d, v - .5); } }
  volStrand([root[0] - w * .8, root[1], z + .6], [root[0] + w * .8, root[1] + .6, z + .6], 1.9, 1.7, NJ.d, .4);
}
/* со спины: темя, затылочный гребень и грива из мха, что тянется с черепа на плечи */
function nkNape(c) {
  const { at, plate: P } = c, B = NJ.b, M = NJ.g, sw = i => Math.sin(G.t * 2 + i * .7) * .5;
  P([-14, 6, -15.4, -3, -12, -10, -5, -14, 5, -14, 12, -10, 15, -3, 14, 6, 8, 11, -8, 11], B, 2.5); P([-14, 5, -15.4, -3, -12, -10, -8.4, -8, -10.6, -1, -10, 6], B, 1.4, .3); P([-3, -14, 5, -14, 12, -10, 13.4, -5, 6, -6.4, -4, -6.8, -9, -8.6], B, 4.4, .4); P([1, -13.6, 5, -13.4, 11, -9.6, 5, -9, -1, -9.8], B, 5.5, .5);
  P([-11, -5.6, -4, -6.6, 6, -6.2, 13.6, -4.6, 13.8, -2.6, 5, -3.6, -4, -4, -11.4, -3], B, 1.7, .6); volLine([at(-1.6, -13.4, 1), at(.6, -10.6, 1), at(-1.4, -8.4, 1), at(0, -6.4, 1)], B, 1.3, 2); volLine([at(6.4, -2.6, 1), at(8, .4, 1), at(6.6, 3, 1)], B, 1.3, 2);
  for (const [n, u0, u1, v0, len, r, t, z] of [[9, -13, 13, 4.6, 13, 2.4, -1.5, .8], [10, -14, 13.4, .4, 11, 2.3, -.7, 1.4], [7, -9.6, 9.4, -3.4, 9.4, 2.2, -.1, 2], [4, -4.6, 5, -8.6, 8.4, 2, .5, 2.6]]) for (let i = 0; i < n; i++) { const q = i / (n - 1), u = lerp(u0, u1, q), h = hash2(i, n, 12), v = v0 + Math.abs(q - .5) * 2.4 + (h - .5) * 1.4; volStrand(at(u, v, z), at(u * 1.06 + (h - .5) * 3 + sw(i + n), v + len * (.76 + h * .5), z + .3), r, .5, M, t + (hash2(i, 5, n) - .5) * .9 + (q - .4) * .8, { hi: 4.1, lo: 2.4, u: .2 }); }
}
function nkHead(c) {
  const { at, plate: P, p } = c, B = NJ.b, K = NJ.k, j = clamp(p.jaw || 0, 0, 1) * 8, open = (p.lid ?? 1) >= .3;
  nkHorn(c, -1);
  if (p.rear) { nkNape(c); nkHorn(c, 1); return; }
  /* нижняя челюсть висит под черепом и отвисает в рёве */
  P([-9.4, 5, -4.6, 8, -3, 12.4 + j * .3, 6, 16 + j * .7, 16, 18 + j, 25.4, 17.4 + j, 26.4, 19.6 + j, 22.4, 22 + j, 10, 21.6 + j, 0, 18.6 + j * .6, -7.4, 13], B, 2.3, 1); P([-3, 12.4 + j * .3, 6, 16 + j * .7, 16, 18 + j, 25.4, 17.4 + j, 25.8, 18.6 + j, 15.6, 19.4 + j, 5, 17.6 + j * .7, -3.6, 14 + j * .3], B, 3.6, 1.2);
  P([3, 11, 26.6, 13.4, 25.4, 18 + j, 16, 18.6 + j, 5, 16.4 + j * .7], K, .2, 1.1); for (let i = 0; i < 5; i++) { const u = 8.4 + i * 2.5, v = 16.6 + i * .3 + j * (.75 + i * .06); P([u, v - 2.2, u + 1.5, v - 2, u + 1.7, v + .8, u - .2, v + .7], B, 4.3 - (i & 1) * .5, 1.5); }
  /* череп: затылок в тени, темя к свету, длинная морда */
  P([-13, 5, -15.2, -2, -13, -8.4, -8, -12.8, -1, -14.4, 6, -13, 10.8, -8.8, 17.4, -3.8, 23.4, 1.8, 28.2, 7.4, 29.4, 12.4, 26.4, 15.4, 17, 14, 7, 12, -1, 12, -8, 9.8], B, 3.5, 2);
  P([-13, 5, -15.2, -2, -13, -8.4, -10.4, -10.8, -11, -3, -9.6, 4, -10.6, 7.6], B, 1.9, 2.2); P([-13, -8.4, -8, -12.8, -1, -14.4, 6, -13, 10.8, -8.8, 5, -5.8, -5, -7, -11.6, -4.6], B, 4.7, 2.3); P([-7, -12.4, -1, -13.8, 5.4, -12.4, 9, -9.2, 2.6, -9.4, -4.6, -10], B, 5.7, 2.5);
  /* спинка носа и бок морды */
  P([10.8, -8.8, 17.4, -3.8, 23.4, 1.8, 28.2, 7.4, 26.4, 8.8, 20.4, 5.4, 14, 1, 8.8, -3.4, 7, -6.4], B, 5.6, 2.8); P([8.8, -3.4, 14, 1, 20.4, 5.4, 21, 10.4, 14.6, 8.4, 7.4, 6.4], B, 4.1, 2.6); P([7, 7, 14.6, 8.8, 25, 13, 26.4, 15.4, 17, 14, 7, 12], B, 2.7, 2.6);
  P([21, 5.8, 26, 8.8, 28.4, 12, 25, 13, 21.6, 10.6], K, .3, 3); P([26.2, 12.4, 29, 10.6, 29.6, 12.8, 26.6, 15.4, 24, 14.6], B, 4.8, 3.2); volLine([at(9.4, -2.8, 3), at(14.4, 1.4, 3), at(20.4, 5.6, 3)], B, 2.6, 2);
  /* зубы верхней челюсти */
  P([7, 12.2, 17.6, 14, 17.6, 14.9, 7, 13.1], K, .6, 2.9); for (let i = 0; i < 5; i++) { const u = 7.2 + i * 2.2, v = 12.4 + i * .4; P([u, v - .4, u + 1.6, v - .1, u + 1.5, v + 2.7, u + .1, v + 2.5], B, 5.3 - (i & 1) * .6, 3.1); }
  /* скула и глазницы: верхний край срезан бровью, поэтому взгляд тяжёлый */
  P([-10.6, 5, -5.4, 8.2, 2, 8.8, 8, 7, 8.4, 9, 2, 11.2, -5.6, 10.6, -11, 7.6], B, 4.6, 3); P([-9.2, -3, -3.4, -5.4, 4.8, -2.8, 7, .8, 5.8, 5.4, 1.4, 8.6, -4.6, 8.2, -9, 4], B, 3.2, 3); P([-7.6, -2, -3, -3.2, 3.6, -.8, 5.2, 1.4, 4.4, 4.8, .8, 7, -4.2, 6.6, -7.6, 3.2], K, 0, 3.4);
  P([-10.4, -3.2, -4, -6.8, 4.8, -4.2, 8.4, .2, 7, 1.4, 3.8, -1.6, -3.4, -4, -8.8, -1.4], B, 5.5, 4); P([7.6, -13, 11.6, -13.8, 15.6, -12, 18, -8.4, 18, -4, 13.4, -6.4, 9.6, -9.4], B, 3.4, 2.4); P([10.2, -11.6, 14, -11.6, 16.6, -8.6, 16.4, -5.6, 13.4, -6.8, 10.8, -9], K, 0, 2.6); P([7.6, -13, 11.6, -13.8, 15.6, -12, 14, -11.8, 10, -11.8], B, 5.2, 2.7); /* дальняя глазница выступает за лоб */
  if (open) c.eyes.push([...at(-.8, 1.9).slice(0, 2), 5, 4, at(0, 0, 4)[2], EYE_OMUT], [...at(13.6, -8.7).slice(0, 2), 3, 3, at(0, 0, 3)[2], EYE_OMUT]);
  volLine([at(-1.4, -13.6, 2.6), at(.8, -10.6, 2.6), at(-2.4, -8.6, 2.6), at(-1, -6.4, 2.6)], B, 1.5, 2); volLine([at(12.6, 9, 2.6), at(15, 11, 2.6), at(14, 12.6, 2.6)], B, 1.4, 2);
  nkHorn(c, 1);
  /* мох набился между рогами и свисает на висок */
  P([-10, -11, -6.6, -14.6, 0, -16, 6.4, -14.6, 8.6, -11.6, 3.6, -12.2, 0, -11, -3.6, -12, -7, -8.8, -10.4, -5.6, -12.6, -7.6], NJ.g, 3.1, 4.6); P([-6.6, -14.6, 0, -16, 6.4, -14.6, 3, -13.6, -3, -13.4], NJ.g, 4.6, 5);
  for (const [u, v, u1, v1, t] of [[-10.6, -8, -13.4, 1, -.5], [-12.4, -6.6, -16, 4, -1], [-8.4, -9.8, -9.8, -2.4, .1]]) volStrand(at(u, v, 5), at(u1, v1, 4), 1.7, .4, NJ.g, t);
  /* борода: мокрый мох тянется с челюсти на грудь */
  const lock = (u, v, u1, v1, r, t, m = NJ.g) => { const w = Math.sin(G.t * 1.7 + u) * .8, A = at(u, v, 1), E = at(u1 + w, v1 + j * .5, -2), M = [(A[0] + E[0]) / 2 - .8, (A[1] + E[1]) / 2, (A[2] + E[2]) / 2 + 1]; volStrand(A, M, r, r * .95, m, t, { lo: 2 }); volStrand(M, E, r * .95, .5, m, t - .3, { lo: 2 }); };
  lock(-7, 10, -11, 25, 2.5, -1.5, NJ.f); lock(-3, 14, -5, 31 + j, 2.8, -1); lock(2, 17 + j * .5, .6, 37 + j, 3, -.6); lock(7.4, 19 + j * .7, 7, 41 + j, 3.1, -.3); lock(12.6, 20.6 + j * .9, 13, 36 + j, 2.8, -.1); lock(18, 21 + j, 19, 30 + j, 2.2, .1);
}

/* ---------- плечи: мох и мокрый мех одной горой ---------- */
function nkMantle(c) {
  const { B, k, U, arm1, arm2, p } = c, H = [[.3, 5.4, 6.8, 7.8], [.52, 6, 8.4, 9.6], [.78, 6, 9.6, 10.6], [1, 5.2, 9.6, 10], [1.2, 3.6, 7.8, 7.6], [1.34, 1.8, 4.8, 4.6]].map(([t, F, K, S]) => ({ c: B(t, (F - K) / 2, 0), p: RING8.map(([f, s]) => B(t, (F - K) / 2 + (F + K) / 2 * f, S * s)) })), n = H.length;
  volLoft(H, i => i > 2 ? NJ.g : NJ.f, { round: true, v: -1 });
  const ringAt = u => { const i = clamp(u | 0, 0, n - 2), f = u - i; return { c: [0, 1, 2].map(m => lerp(H[i].c[m], H[i + 1].c[m], f)), p: H[i].p.map((q, j) => [0, 1, 2].map(m => lerp(q[m], H[i + 1].p[j][m], f))) }; }, zm = c.Q.headZ * k - 7;
  const tuft = (q, o, len, r, seed, v, m) => { const l = Math.hypot(o[0], o[1], o[2]) || 1, ox = o[0] / l, oy = o[1] / l, oz = o[2] / l; if (oz < -.45) return; const h = hash2(seed, 4, 8), dx = -U[0] * .8 + ox * .55 + (h - .5) * .5, dy = -U[1] * .8 + .4 + oy * .3, e = Math.hypot(dx, dy) || 1, L = len * (.78 + h * .55) * k, z = Math.min(q[2] + oz * 1.1 * k + 1, zm); volStrand([q[0] - dx / e * .7 * k, q[1] - dy / e * .7 * k, z], [q[0] + dx / e * L, q[1] + dy / e * L, z + oz * .6 * k], r * k, .3 * k, m, v + (hash2(seed, 9, 2) - .5) * 1.1 + (ox * SUN3[0] + oy * SUN3[1] + oz * .5) * 1.5, { hi: 4.1, lo: 2.4, u: .2 }); };
  const rows = [[.3, 21, 6.6, 1.5, NJ.f, -.5], [.9, 22, 5.8, 1.5, NJ.f, -.1], [1.6, 21, 5.4, 1.5, NJ.g, -.8], [2.3, 20, 4.6, 1.5, NJ.g, -.3], [3, 18, 4, 1.5, NJ.g, .1], [3.7, 16, 3.4, 1.4, NJ.g, .5], [4.35, 13, 3, 1.4, NJ.g, .3], [4.9, 9, 2.8, 1.4, NJ.g, 0]];
  rows.forEach(([u, m, len, r, mat, v], row) => { const R0 = ringAt(u); for (let i = 0; i < m; i++) { const w = (i + (row & 1) * .5) / m * 8, j = w | 0, f = w - j, A = R0.p[j % 8], E = R0.p[(j + 1) % 8], q = [0, 1, 2].map(e => lerp(A[e], E[e], f)); q[2] += row * 1.3; tuft(q, [q[0] - R0.c[0], q[1] - R0.c[1], q[2] - R0.c[2]], len, r, i * 7 + row * 31, v, mat); } });
  for (const [A, s, v] of [[arm2, 60, -1.1], [arm1, 90, 0]]) for (let r = A === arm2 ? 1 : 0; r < 4; r++) { const Q = A[3 - r], O = Q.c, mat = r > 1 ? NJ.g : NJ.f; for (let i = 0; i < 9; i++) { const a = Q.p[i >> 1], e = Q.p[Math.min(4, (i >> 1) + (i & 1))], q = [0, 1, 2].map(m => (a[m] + e[m]) / 2); if (A === arm2 && q[1] > O[1] + .8 * k) continue; q[2] += 1.4 + r * 1.6; tuft(q, [q[0] - O[0], q[1] - O[1], q[2] - O[2]], 4.4 - r * .5, 1.7, s + i * 3 + r * 17, v - (r > 1 ? .2 : 0), mat); } }
}

/* ---------- одежда ---------- */
function nkDress(c) {
  const { B, k, p, sim } = c, t = sim && sim.tails && sim.tails[3], sway = t ? [(t[2].x - t[0].x) * .8, 0] : [0, 0];
  volCape(c, NJ.c, { w: [6.6, 11], d: [8.6, 10], from: [112, 74], rag: 1.8, seed: 6 });
  volKilt(c, NJ.r, { t: -.04, r: [5.2, 5.6, 6.8], len: 11.6, long: .7, mid: .34, wide: .34, rag: 2.4, seed: 9, sway, n: 20, thigh: 3.6, v: -.7, hem: 1, hang: true });
  volKilt(c, NJ.h, { t: 0, r: [5.8, 6, 7.2], len: 6.8, long: 1.6, mid: .3, wide: .3, rag: 2.6, seed: 4, sway: [sway[0] * .7, 0], n: 13, thigh: 4.2, v: -.2, arc: [-.1, .72], hang: true });
  const band = (t0, q) => ({ c: B(t0, 0, 0), p: RING8.map(([f, s]) => B(t0, (q[0] - q[1]) / 2 + (q[0] + q[1]) / 2 * f, q[2] * s)) });
  for (const [a, m, v] of [[-.09, NJ.w, .4], [.03, NJ.w, .9]]) volLoft([band(a - .05, [5.6, 5.8, 7]), band(a - .02, [6.4, 6.6, 7.8]), band(a + .02, [6.4, 6.6, 7.8]), band(a + .05, [5.6, 5.8, 7])], m, { round: true, v });
  if (!p.rear) nkCharms(c, sway); nkMantle(c);
}
/* на поясе — погасший фонарь и череп тех, кто пошёл на огонёк */
function nkCharms(c, sway) {
  const { B, k } = c, fl = c.Y + c.R.lowY(0), at = (a, d) => { const q = B(-.06, -.1 + 6.5 * Math.cos(a), 7.7 * Math.sin(a)); return [q[0] + sway[0] * d * .2, Math.min(q[1] + d * k, fl - 5.2 * k), q[2] + 5 * k]; };
  { const a = at(1.24, 0), e = at(1.24, 2.6), S = (u, v) => [e[0] + u * k * .5, e[1] + v * k * .5]; volStrand(a, [e[0], e[1], e[2]], .5 * k, .5 * k, NJ.w, .8); volSlab([S(-3.4, 1), S(-2, -1), S(2, -1), S(3.8, 1.2), S(3.8, 4.4), S(2.6, 5.8), S(2.2, 8), S(-1.6, 8), S(-2, 6), S(-3.6, 4.6)], e[2], 1.1 * k, .5 * k, NJ.b, { v: -.4 }); for (const u of [-1.5, 2]) volPoly([S(u - 1, 2.4), S(u + 1, 2.4), S(u + .9, 4.6), S(u - .9, 4.6)].map(q => [...q, e[2] + 1.6 * k]), NJ.k, 0); for (const u of [-.6, .5, 1.6]) volLine([[...S(u, 6.6), e[2] + 1.2 * k], [...S(u, 7.8), e[2] + 1.2 * k]], NJ.k, .4, 3); }
  { const a = at(.6, 0), e = at(.6, 4.4), S = (u, v) => [e[0] + u * k * .5, e[1] + v * k * .5]; volStrand(a, e, .45 * k, .45 * k, NJ.w, .9); volSlab([S(-3.4, 2), S(0, -1.6), S(3.4, 2)], e[2], .9 * k, .4 * k, NJ.i, { v: .2 }); volSlab([S(-2.7, 2), S(2.7, 2), S(2.4, 8), S(-2.4, 8)], e[2] - .2 * k, .8 * k, .4 * k, NJ.k, { v: .4 }); for (const u of [-2.4, 0, 2.4]) volBar([...S(u, 2), e[2] + .7 * k], [...S(u * .9, 8), e[2] + .7 * k], .3 * k, .3 * k, NJ.i, {}); volSlab([S(-3.2, 7.8), S(3.2, 7.8), S(3, 9.4), S(-3, 9.4)], e[2], 1 * k, .4 * k, NJ.i, { v: .1 }); }
}
/* копыто: раздвоенное, над ним мокрая щётка */
function nkHoof(c, l, z, v) {
  const { k, R } = c, E = R.J(l.e), an = (-l.pitch * 42 + R.rot) * RAD, cs = Math.cos(an), sn = Math.sin(an), pts = [[-1.9, -1.2], [1, -1.5], [2.5, .2], [3.5, 3], [-2.1, 3]]; let up = 0; for (const [u, w] of pts) { const x = E[0] + (u * cs - w * sn) * k, y = E[1] + (u * sn + w * cs) * k; up = Math.max(up, y - (c.Y + R.lowY(x - c.X))); }
  const q = (u, w) => [E[0] + (u * cs - w * sn) * k, E[1] + (u * sn + w * cs) * k - up]; volSlab(pts.map(a => q(...a)), z + .8 * k, 2 * k, .8 * k, NJ.o, { v }); volLine([[...q(1.4, -.6), z + 3 * k], [...q(1.9, 3), z + 3 * k]], NJ.k, .5, 3); for (let i = 0; i < 4; i++) { const u = -2 + i * 1.05; volStrand([...q(u, -2.6), z + 2.6 * k], [...q(u + .1, .3 + (i & 1) * .7), z + 2.8 * k], .8 * k, .2 * k, NJ.f, v + .1 + i * .18); }
}

/* ---------- посох и фонарь ---------- */
/* древко — кривая чёрная ольха, верх загнут крюком, на крюке фонарь: он висит на цепочке и качается сам */
const NKPOLE = [[-66, 0, 1.8], [-30, 1.2, 2.1], [-14, -.4, 2.3], [2, .8, 2.2], [18, -.7, 2.4], [34, .9, 2.4], [48, -.5, 2.8], [57, -1, 3.1], [65, 1, 3], [71, 6, 2.7], [73, 13, 2.3], [69.4, 19, 1.9], [63.6, 20.6, 1.2]], NKHOOK = [68.6, 19.6];
function nkStaff(c, H, a, wl, z) {
  Object.assign(NKSEE, { H: [H[0], H[1]], a, wl }); if (c.p.bare) { NKSEE.lamp = NKSEE.hook = null; return; }
  const { p, k } = c, cs = Math.cos(a), sn = Math.sin(a), Z = z + 3, P = (u, v, w = 0) => [H[0] + cs * u * wl - sn * v, H[1] + sn * u * wl + cs * v, Z + w], W = NJ.w, fl = c.Y + c.R.lowY(0) - .5;
  /* посох стоит на дне: пятка сама находит землю, если та близко */
  const uf = sn < -.05 ? (fl - H[1]) / (sn * wl) : -999, up = clamp((-sn - .72) / .18, 0, 1), end = uf > -34 ? Math.min(uf, -8) : lerp(-34, uf > -64 ? uf : lerp(-64, -46, clamp((-64 - uf) / 26, 0, 1)), up);
  for (let i = 0; i + 1 < NKPOLE.length; i++) { const [u, v, r] = NKPOLE[i], [U, V, R] = NKPOLE[i + 1]; if (U <= end) continue; const A = P(Math.max(u, end), v), E = P(U, V); volBar(A, E, r, R, W, { v: (i & 1 ? .2 : -.2) + .2 }); if (i > 6) volStrand(A, E, r * .9, R * .9, W, .3 + (i & 1) * .2); }
  /* сучок, ремни у хвата, железная пятка */
  volStrand(P(26, .6, 1), P(31, -5, 1), 1.8, .8, W, .5); for (let i = 0; i < 5; i++) volStrand(P(-7 + i * 3.6, -2.7, 2), P(-5.6 + i * 3.6, 2.8, 2), 1.5, 1.5, NJ.h, i & 1 ? .7 : 0); for (let i = 0; i < 3; i++) volStrand(P(50 + i * 2.7, -3.2, 2.4), P(51 + i * 2.7, 3, 2.4), 1.3, 1.3, NJ.d, .3 + i * .3);
  volBar(P(end, 0, 1), P(end + 7, .3, 1), 2.2, 2.6, NJ.i, { v: .2 });
  nkRag(c, 2, P(53, -2.4, 3), 2.4, 2); const O = P(NKHOOK[0], NKHOOK[1], 2); c.hook = O; c.lanA = p.lan ?? 0; NKSEE.hook = [O[0], O[1]]; NKSEE.lamp = null; if (!c.L.fire) { if (c.lost) { NKSEE.lamp = [O[0], O[1] + 6]; return; } nkLantern(c, O, c.lanA); NKSEE.lamp = [c.lamp[0], c.lamp[1]]; return; }
  const heat = clamp(p.burn || 0, 0, 1);
  /* обрывок цепи и коса: серп холодного огня на месте фонаря */
  for (let i = 0; i < 2; i++) volStrand(P(66 - i * 2, 21 + i * 2, 2), P(64.6 - i * 2, 23 + i * 2, 2), .9, .9, NJ.i, .8 + i * .6); if (heat < .06) return; c.reap = NKREAP.map(([u, v, w]) => [...P(u, v, 3), w * heat]);
  for (let i = 0; i + 1 < c.reap.length; i++) { const A = c.reap[i], E = c.reap[i + 1]; volStrand([A[0], A[1], A[2]], [E[0], E[1], E[2]], A[3], E[3], NJ.e, 1.2 - i * .1, { lo: .4 }); } const m = c.reap[2]; NKSEE.lamp = [m[0], m[1]]; c.warm = [m[0], m[1], 76, .95 * heat, rgb(120, 240, 190), m[2] - 4];
}
/* лезвие: от крюка вперёд и вниз, к концу сходит на нет */
const NKREAP = [[70, 8, 3.6], [71, 20, 4.4], [67, 32, 4], [58, 43, 3], [46, 50, 1.8], [36, 53, .6]];
/* пламя живёт поверх тела: язычки на рогах и рваный край косы */
function nkBlaze(c) {
  const { b, p } = c, T = G.t, on = p.burn || 0, L = []; if (c.reap) c.reap.slice(0, 5).forEach(([x, y, z, w], i) => { if (volZ(x, y) > z + 8) return; const d = Math.sin(T * 9 + i * 1.7) * 2; L.push({ w: w * .95, seed: i * 1.3, q: [0, .34, .7, 1].map(u => ({ x: x + d * u - (c.fx || 0) * u * 9, y: y + 2 - u * (9 + w * 2.2) })) }); });
  if (on > .02 && c.tines) c.tines.forEach(([x, y, r], i) => { const h = (7 + r * 2.4 + Math.sin(T * 7 + i * 2.1) * 2) * on, d = Math.sin(T * 5 + i) * 1.6 - (c.fx || 0) * 7; L.push({ w: (1.5 + r * .72) * on, seed: i, q: [0, .34, .7, 1].map(u => ({ x: x + d * u, y: y + 1.6 - h * u })) }); }); if (L.length) fire(b, L, 9, COLD);
}
/* фонарь: крыша шатром, четыре прута, за ними живой огонь */
function nkLantern(c, O, f) {
  const cs = Math.cos(f), sn = Math.sin(f), S = (x, y, w = 0) => [O[0] + cs * x - sn * y, O[1] + sn * x + cs * y, O[2] + w], I = NJ.i, D = (a, w) => a.map(([x, y]) => S(x, y, w)), dim = clamp(c.p.dim || 0, 0, 1), fl = c.p.flare || 0, dead = dim > .6, E = c.lit || NJ.e;
  for (let i = 0; i < 3; i++) { const y = i * 2.6; volStrand(S(i & 1 ? -.9 : .9, y), S(i & 1 ? .9 : -.9, y + 2.4), .9, .9, I, 1 + (i & 1) * .8); }
  volPoly(D([[-6, 15], [6, 15], [5, 29], [-5, 29]], .4), dead ? NJ.k : E, .6 + fl * .8); if (!dead) { volPoly(D([[-4, 18], [4, 18], [3.6, 28.6], [-3.6, 28.6]], .8), E, 1.6); volPoly(D([[-2.4, 20.4], [2.4, 20.4], [2.6, 28.4], [-2.6, 28.4]], 1), E, 2.6); }
  volSlab([[-8.6, 14.6], [-2, 7.6], [2, 7.6], [8.6, 14.6]].map(q => S(...q)), O[2] + 1, 2.6, 1.6, I, { v: .5 }); volSlab([[-8.4, 13.8], [8.4, 13.8], [7.6, 16.4], [-7.6, 16.4]].map(q => S(...q)), O[2] + 1.6, 1.6, 1, I, { v: 0 });
  for (const [x, t] of [[-5.8, -.4], [-.2, .5], [5.8, .9]]) volBar(S(x, 16, 1.8), S(x * .86, 28.6, 1.8), 1.05, 1.05, I, { v: t }); volSlab([[-6.8, 28], [6.8, 28], [5.8, 31.6], [-5.8, 31.6]].map(q => S(...q)), O[2] + 1.4, 1.8, 1, I, { v: .2 }); volSlab([[-2.2, 31.2], [2.2, 31.2], [0, 35]].map(q => S(...q)), O[2] + 1, 1.2, .8, I, { v: .4 });
  const L = S(0, 22, 4); c.lamp = L; if (!dead) c.warm = [L[0], L[1], 58 + fl * 22, .95 * (1 - dim), c.lit ? rgb(255, 196, 110) : rgb(120, 240, 190), L[2] - 4]; }
/* огонь за прутьями живой: язычки рисуются поверх готового тела, но не вылезают за стекло */
function nkGlow(c) {
  const { b, p } = c; if (c.L.fire) nkBlaze(c); if (!c.lamp || (p.dim || 0) > .6 || volZ(c.lamp[0], c.lamp[1]) > c.lamp[2] + 1) return; const f = c.lanA, z = 1 + (p.flare || 0) * .9, [x, y] = c.lamp, T = G.t, up = h => ({ x: x + Math.sin(f) * h * .35 + Math.sin(T * 6 + h) * .4, y: y + 6 - h * z }); fire(b, [{ w: 4.6 * (1 - (p.dim || 0) * .5) * (1 + (p.flare || 0) * .3), seed: 1, q: [0, 3.5, 7, 10.5, 13].map(up) }], 8, c.pal || COLD);
}

/* ---------- вид ---------- */
WEAPON.nokkStaff = { b: new Buf(8, 8), px: 2, py: 2, len: 70, hw: 3, hb: 3 }; GRIP.nokkStaff = [-22, 26, 18]; TRAIL.nokkStaff = [[233, 255, 242], [84, 200, 170]]; TRAIL.nokkHot = [[244, 255, 250], [70, 214, 172]];
_heads.nokkS = new Buf(30, 30); MOUTH.nokkS = [22, 16, 10, 7];
const NKBONE = { hip: 13.8, spine: 13.6, up: 8.2, fore: 9.6, thigh: 7.6, shin: 7.6 };
{
  const mesh = {
    seed: 4, jag: .04, jit: 0, round: true, yaw: .36, span: 14, sw: 6.4, armZ: 8.4, hipZ: 3.2, headZ: 13.4, handZ: 8.6, farZ: 7, headS: 1, skin: NJ.r, hand: NJ.s, foot: nkHoof, claw: true, gap: 4, lift: 6,
    body: [[-.34, 3.6, 3.8, 4.2], [-.1, 5, 5.2, 6.2], [.18, 5.2, 5.4, 6.6], [.5, 5.6, 6.2, 7.6], [.8, 5.6, 7, 8.6], [1, 5, 7, 8.6], [1.16, 3.4, 6, 6.8], [1.3, 1.8, 4.2, 4.6]],
    arm: [[-.3, 2.8, 3, 2.2], [-.1, 4.2, 4.2, 3.8], [.16, 4.2, 4, 3.8], [.6, 3.8, 3.7, 3.5], [.92, 3.9, 4.4, 3.8], [1.18, 3.9, 5.2, 4.2], [1.38, 3.5, 5.4, 4], [1.41, 2, 2.2, 1.9], [1.56, 2.1, 2.1, 2], [1.82, 1.8, 1.8, 1.7], [2.02, 1.7, 1.7, 1.6]],
    leg: [[-.2, 4, 4.2, 3.6], [.2, 4, 4.2, 3.8], [.7, 3, 3.1, 2.9], [1, 2.6, 2.4, 2.5], [1.15, 2.1, 2.4, 2.1], [1.4, 1.6, 2, 1.8], [1.7, 1.2, 1.4, 1.3], [1.9, 1.3, 1.4, 1.3], [2.04, 1.5, 1.6, 1.5]],
    armSkin: i => i < 4 ? NJ.f : i < 6 ? NJ.c : i === 6 ? NJ.k : NJ.s, legSkin: () => NJ.f, dress: nkDress, tool: nkStaff, head: nkHead, last: nkGlow,
  };
  const rag = (at, x, y, len, rest) => ({ at, x, y, len, w: [1, 1], c: [0, 0, 0], rest, k: [.22, .18, .14, .11], air: .7, lead: .5, lo: -1.2, hi: 1.6, blow: .16 });
  const look = o => ({ ...LOOK.jarl, solid: true, mesh, draw: drawBulk, k: 2.8, w: 7.6, sh: 2.2, palm: 1.12, bone: NKBONE, weapon: 'nokkStaff', off: null, shield: null, head: 'nokkS', headX: 8, headY: 6, neckY: 8, cape: [0, 0, 0], hang: { rest: [20, 17, 14, 11, 9, 8], k: [.2, .16, .13, .11, .1, .09] }, mantle: 0, fx: null, trail: null,
    tails: [rag('head', -16.6, -24.4, 1.9, [10, 6, 3, 0]), rag('head', 24, -30.4, 1.7, [14, 8, 4, 0]), rag('staff', 54, 2, 1.8, [8, 5, 2, 0]), { at: 'hip', x: 0, y: 0, len: 2.6, w: [1, 1], c: [0, 0, 0], rest: [0, 0, 0], air: .5, k: [.2, .17, .14], lo: -.9, hi: 1.1 }], ...o });
  LOOK.nokk = look({}); LOOK.nokkHot = look({ fire: true });
}

/* ---------- движения ---------- */
/* burn — рога горят (вторая половина), dim — огонь в фонаре пригашен, flare — вспыхнул */
const NK_X = { burn: 0, dim: 0, flare: 0 };
/* опирается на посох, огонь висит перед лицом */
const NK_IDLE = pose({ ...NK_X, ln: 4, hx: -.6, hy: 1.6, tw: .3, hdx: 2.4, hdy: .4, nod: 3, ax: 14.6, ay: 7.4, ab: 5, wa: -75, bx: 8.4, by: 13, bb: 5, op2: .5, f1x: 5.8, f2x: -5.8 });
/* фонарь разбит: посох в двух руках у плеча, как коса, голова ниже плеч */
const NK_FURY = pose({ ...NK_X, burn: 1, ln: 8, hx: .4, hy: 3, tw: .1, hdx: 2.8, hdy: 1.4, nod: 7, ax: 11.4, ay: 9.6, ab: 5, wa: -58, two: 1, bx: 6, by: 9, bb: 5, f1x: 7, f2x: -6.6 });
/* под длинной полой широкий шаг не нужен: задняя нога остаётся под тканью */
const nkAnim = (n, L) => { ANIM[n] = L.map(([t, p, e]) => { const q = pose({ ...NK_X, ...p }); if (q.f2x < -6.6) q.f2x = -6.6 + (q.f2x + 6.6) * .35; q.f2p *= .7; return e ? [t, q, e] : [t, q]; }); ANIM[n].ch = [...CH, ...Object.keys(NK_X)]; };
/* из воды торчат рога да коряга с огоньком: так он и ждёт */
const NK_WAIT = pose({ ...NK_X, ln: 6, hx: -.4, hy: 2.4, hdx: 2.2, hdy: .4, nod: 6, lid: 0, ax: 13, ay: -9.6, ab: 3, wa: -84, bx: 8, by: 13, bb: 5, op2: .3, f1x: 5.8, f2x: -5.8 });
{
  const I = NK_IDLE;
  nkAnim('nkWait', [[0, NK_WAIT], K(1.9, { ...NK_WAIT, nod: 8, ay: -9.2, wa: -83 }), [3.8, NK_WAIT]]); ANIM.nkWait.loop = true;
  /* поднимается сам собой, вода стекает; подаёт фонарь вперёд, как руку, и только потом показывает зубы */
  nkAnim('nkWake', [[0, NK_WAIT], K(1.1, { ...NK_WAIT, nod: 14, ln: 8 }), K(2.3, { ...NK_WAIT, ln: 7, nod: 15, lid: 0 }), K(2.7, { ...NK_WAIT, ln: 5, nod: 2, lid: 1, hdy: 0 }), K(3.3, { ln: 7, hx: 0, hy: 2, tw: .5, hdx: 3, hdy: 1, nod: 8, ax: 14, ay: 6, ab: 5, wa: -46, bx: 9, by: 12, op2: .6, f1x: 6.6, f2x: -6 }), K(4.6, { ln: 8, hx: .4, hy: 2.2, tw: .6, hdx: 3.2, hdy: 1.2, nod: 11, ax: 15, ay: 6.6, ab: 4, wa: -43, bx: 9, by: 12, op2: .7, f1x: 6.8, f2x: -6 }), [5.1, I]]);
  /* рёв гона: голова запрокинута, рога на спине; потом пятка посоха бьёт в дно */
  nkAnim('nkRoar', [[0, I], K(.34, { ln: 9, hx: .4, hy: 3.6, tw: .2, hdx: 3, hdy: 2, nod: 20, ax: 12, ay: 9, ab: 5, wa: -80, bx: 9, by: 12, op2: .4, f1x: 6.4, f2x: -6.4 }), K(.72, { ln: -6, hx: -2, hy: .6, tw: -.2, hdx: -.4, hdy: -2, nod: -34, jaw: .9, ax: 13.6, ay: -1, ab: 4, wa: -84, bx: 13, by: 3, bb: 2, op2: 1, f1x: 6.6, f2x: -7.4 }, easeOut), K(1.36, { ln: -7.4, hx: -2.4, hy: .8, tw: -.3, hdx: -.8, hdy: -2.4, nod: -38, jaw: 1, ax: 13.8, ay: -3.4, ab: 4, wa: -86, bx: 14, by: 1, bb: 2, op2: 1, f1x: 6.6, f2x: -7.6 }), K(1.52, { ln: 9, hx: 1.6, hy: 3.6, tw: .4, hdx: 3, hdy: 1.6, nod: 14, jaw: .7, ax: 13, ay: 8.6, ab: 5, wa: -78, bx: 9, by: 11, op2: .7, f1x: 7.4, f2x: -7 }, whipL), K(1.86, { ln: 7, hx: 1, hy: 3, tw: .3, hdx: 2.8, hdy: 1, nod: 8, jaw: .4, ax: 13.4, ay: 8, ab: 5, wa: -77, bx: 9, by: 12, op2: .6, f1x: 7, f2x: -6.6 }), [2.3, I]]);

  /* фонарём сверху: посох уходит за спину, тело падает вслед за крюком */
  nkAnim('nkCut', [[0, I], K(.2, { ln: 7, hx: -.6, hy: 3, tw: -.2, hdx: 2.8, hdy: 1.4, nod: 10, ax: 8, ay: 6, ab: 6, wa: -108, bx: 10, by: 10, op2: .4, f1x: 6, f2x: -6.6 }), K(.48, { ln: -2, hx: -2.8, hy: 1.8, tw: -.8, hdx: 1.2, hdy: 0, nod: -7, jaw: .4, ax: -6, ay: -8, ab: -4, wa: -146, bx: 14, by: 4, bb: 4, op2: .9, f1x: 7, f1y: -2, f2x: -8 }), K(.78, { ln: -5.4, hx: -3.8, hy: 2, tw: -1, hdx: .6, hdy: -.6, nod: -15, jaw: 1, ax: -9, ay: -12, ab: -5, wa: -176, bx: 15, by: 1, bb: 3, op2: 1, f1x: 8, f1y: -5, f1p: .5, f2x: -8.4 }), K(.895, { ln: 13, hx: 6, hy: 4.8, tw: 1, hdx: 3, hdy: 1.8, nod: 14, jaw: .8, ax: 16.4, ay: 7, ab: 2, wa: 14, bx: -6, by: 7, op2: .6, f1x: 15, f2x: -8.4, f2p: -.6 }, whip), K(.98, { ln: 14, hx: 6.4, hy: 6, tw: 1, hdx: 3, hdy: 2.8, nod: 25, jaw: .3, ax: 14.6, ay: 9.6, ab: 3, wa: 22, bx: -7, by: 6, op2: .5, f1x: 15, f2x: -8.4, f2p: -.7 }, easeOut), K(1.2, { ln: 12, hx: 6, hy: 5.4, tw: .8, hdx: 2.8, hdy: 2, nod: 13, jaw: .5, ax: 15, ay: 9, ab: 3, wa: 20, bx: -3, by: 9, op2: .4, f1x: 15, f2x: -8.4, f2p: -.4 }), K(1.5, { ln: 7, hx: 3, hy: 4, tw: .3, hdx: 2.6, hdy: 1, nod: 5, jaw: .4, ax: 14, ay: 7, ab: 4, wa: -30, bx: 5, by: 11, op2: .4, f1x: 12, f2x: -7 }), [1.86, I]]);
  /* и обратно, снизу вверх, с шагом */
  nkAnim('nkBack', [K(0, { ln: 12, hx: 6, hy: 5.4, tw: .8, hdx: 2.8, hdy: 2, nod: 13, jaw: .5, ax: 15, ay: 9, ab: 3, wa: 20, bx: -3, by: 9, op2: .4, f1x: 15, f2x: -8.4, f2p: -.4 }), K(.24, { ln: 10, hx: 3, hy: 5.4, tw: .3, hdx: 2.6, hdy: 2, nod: 10, jaw: .6, ax: 2, ay: 12.4, ab: 5, wa: 92, bx: 2, by: 9, op2: .5, f1x: 12, f2x: -7.4 }), K(.42, { ln: 9, hx: 2, hy: 6, tw: 0, hdx: 2.6, hdy: 2, nod: 5, jaw: 1, ax: -6, ay: 11, ab: 5, wa: 126, bx: 7, by: 8, op2: .7, f1x: 12, f1y: -3, f1p: .4, f2x: -7.4 }), K(.52, { ln: 2, hx: 6, hy: 2.4, tw: 1, hdx: 2, hdy: 0, nod: -5, jaw: .8, ax: 16.6, ay: -2, ab: 2, wa: -20, bx: -9, by: 7, op2: .6, f1x: 16, f2x: -7.6, f2p: -.6 }, whip), K(.62, { ln: -1, hx: 6, hy: 1.6, tw: 1, hdx: 1.4, hdy: -.4, nod: -14, jaw: .4, ax: 9, ay: -10, ab: 3, wa: -78, bx: -10, by: 7, op2: .5, f1x: 16, f2x: -7.6, f2p: -.5 }, easeOut), K(.84, { ln: 0, hx: 5, hy: 1.8, tw: .7, hdx: 1.8, hdy: 0, nod: -6, jaw: .3, ax: 7, ay: -7, ab: 4, wa: -100, bx: -5, by: 9, op2: .4, f1x: 15, f2x: -7.4 }), K(1.12, { ln: 5, hx: 2, hy: 2.8, tw: .3, hdx: 2.6, hdy: .8, nod: 5, ax: 11, ay: 3, ab: 5, wa: -88, bx: 4, by: 11, f1x: 9, f1y: -1.6, f2x: -6 }), [1.44, I]]);
  /* рогами: припал к воде, роет копытом, сорвался — и вскинул голову */
  nkAnim('nkGore', [[0, I], K(.26, { ln: 13, hx: -1, hy: 4, tw: -.2, hdx: 2.6, hdy: 2.6, nod: 22, jaw: .3, ax: 1, ay: 9, ab: 6, wa: -140, bx: 8, by: 11, op2: .4, f1x: 7, f2x: -7 }), K(.5, { ln: 19, hx: -3, hy: 6, tw: -.4, hdx: 3, hdy: 3, nod: 42, jaw: .6, ax: -7, ay: 7, ab: 5, wa: -166, bx: 6, by: 11, bb: 4, op2: .7, f1x: 6, f1y: -3, f1p: -.5, f2x: -9 }), K(.8, { ln: 21, hx: -4.6, hy: 7, tw: -.5, hdx: 3, hdy: 3.4, nod: 52, jaw: .8, ax: -9, ay: 6, ab: 5, wa: -172, bx: 5, by: 11, bb: 4, op2: .8, f1x: 8, f2x: -10, f2p: -.3 }), K(.93, { ln: 25, hx: 6, hy: 5, tw: .3, hdx: 4.4, hdy: 2.8, nod: 56, jaw: .7, ax: -10, ay: 4, ab: 5, wa: -178, bx: -6, by: 7, bb: 4, op2: .8, f1x: 15, f2x: -11, f2p: -.9 }, stab), K(1.1, { ln: 23, hx: 6, hy: 5, tw: .3, hdx: 4.4, hdy: 2.4, nod: 50, jaw: .8, ax: -10, ay: 5, ab: 5, wa: -178, bx: -7, by: 7, bb: 4, op2: .8, f1x: 9, f1y: -4, f1p: -.4, f2x: -4, f2p: -.5 }), K(1.24, { ln: 1, hx: 7, hy: 2, tw: .2, hdx: 2.6, hdy: -1.4, nod: -32, jaw: 1, ax: -8, ay: 6, ab: 5, wa: -164, bx: 4, by: 8, bb: 4, op2: 1, f1x: 16, f2x: -8, f2p: -.5 }, whipL), K(1.46, { ln: 2, hx: 6, hy: 2.4, tw: .2, hdx: 2.4, hdy: -.6, nod: -18, jaw: .6, ax: -5, ay: 7, ab: 5, wa: -150, bx: 6, by: 10, op2: .7, f1x: 14, f2x: -7.4 }), K(1.76, { ln: 6, hx: 2, hy: 3, tw: .2, hdx: 2.6, hdy: .8, nod: 6, jaw: .3, ax: 8, ay: 6, ab: 6, wa: -104, bx: 8, by: 12, op2: .5, f1x: 9, f1y: -1.4, f2x: -6 }), [2.06, I]]);
  /* когтями наотмашь дальней рукой: коротко и быстро */
  nkAnim('nkClaw', [[0, I], K(.2, { ln: 3, hx: -1.6, hy: 2.8, tw: .6, hdx: 2.4, hdy: .8, nod: 6, jaw: .4, ax: 12, ay: 8, ab: 5, wa: -82, bx: -3, by: 1, bb: 5, op2: 1, f1x: 6, f2x: -7 }), K(.36, { ln: 0, hx: -2.4, hy: 3, tw: 1, hdx: 2, hdy: 0, nod: 0, jaw: .8, ax: 11, ay: 8, ab: 5, wa: -86, bx: -7, by: -6, bb: 4, op2: 1, f1x: 7, f1y: -3, f1p: .4, f2x: -7.6 }), K(.45, { ln: 12, hx: 5, hy: 3.6, tw: -.9, hdx: 3, hdy: 1.4, nod: 10, jaw: .8, ax: 6, ay: 8, ab: 6, wa: -96, bx: 18.6, by: 5, bb: 1, op2: 1, f1x: 14, f2x: -7.6, f2p: -.5 }, whip), K(.54, { ln: 14, hx: 5.4, hy: 4.4, tw: -1, hdx: 3, hdy: 2, nod: 16, jaw: .5, ax: 5, ay: 8, ab: 6, wa: -98, bx: 11, by: 13, bb: 3, op2: 1, f1x: 14, f2x: -7.6, f2p: -.6 }, easeOut), K(.74, { ln: 10, hx: 4, hy: 4, tw: -.6, hdx: 2.8, hdy: 1.4, nod: 8, jaw: .4, ax: 8, ay: 7.6, ab: 5, wa: -90, bx: 9, by: 14, bb: 4, op2: .8, f1x: 13, f2x: -7 }), [1.1, I]]);
  /* трижды пяткой посоха в дно: от каждого удара по омуту бежит волна */
  { const U = { ln: 0, hx: -1, hy: .8, tw: 0, hdx: 1.6, hdy: -.6, nod: -8, jaw: .4, ax: 13, ay: -6.4, ab: 4, wa: -88, bx: 11, by: 6, bb: 4, op2: .8, f1x: 6.4, f2x: -6.4 }, D = { ln: 10, hx: 1, hy: 4.4, tw: .3, hdx: 3, hdy: 1.8, nod: 17, jaw: .6, ax: 13, ay: 7.6, ab: 5, wa: -84, bx: 8, by: 12, op2: .5, f1x: 7, f2x: -7 }; nkAnim('nkKnock', [[0, I], K(.3, { ln: 7, hy: 3, hdx: 2.8, hdy: 1.2, nod: 12, ax: 13, ay: 8, wa: -82, bx: 9, by: 11, f1x: 6, f2x: -6 }), K(.62, U), K(.74, D, whipL), K(.86, { ...D, hy: 4, nod: 12 }), K(1.1, U), K(1.22, D, whipL), K(1.34, { ...D, hy: 4, nod: 12 }), K(1.66, { ...U, ay: -9, ln: -3, nod: -16, jaw: 1 }), K(1.78, { ...D, hy: 5.4, ln: 12, nod: 22, jaw: .8 }, whipL), K(2.04, { ...D, nod: 10, jaw: .3 }), [2.4, I]]); }
  /* раскручивает фонарь над головой: из него вылетают огоньки */
  nkAnim('nkWisp', [[0, I], K(.26, { ln: 7, hy: 2.8, hdx: 2.6, hdy: 1, nod: 10, ax: 9, ay: 6, wa: -92, bx: 10, by: 10, op2: .6, f1x: 6, f2x: -6.4 }), K(.6, { ln: -3, hx: -1.6, hy: 1, tw: -.4, hdx: 1, hdy: -1, nod: -14, jaw: .6, ax: 5, ay: -11, ab: -4, wa: -112, flare: 1, bx: 14, by: 2, bb: 3, op2: 1, f1x: 6.4, f2x: -7 }), K(.82, { ln: 1, hx: 0, hy: 1.6, tw: .2, hdx: 1.8, hdy: -.6, nod: -8, jaw: .8, ax: 9, ay: -11, ab: -3, wa: -70, flare: 1, bx: 13, by: 1, bb: 3, op2: 1, f1x: 6.6, f2x: -7 }), K(1.04, { ln: -3, hx: -1.6, hy: 1, tw: -.4, hdx: 1, hdy: -1, nod: -13, jaw: .8, ax: 5, ay: -11.4, ab: -4, wa: -114, flare: 1, bx: 14, by: 2, bb: 3, op2: 1, f1x: 6.4, f2x: -7 }), K(1.26, { ln: 1, hx: 0, hy: 1.6, tw: .2, hdx: 1.8, hdy: -.6, nod: -8, jaw: .8, ax: 9, ay: -11, ab: -3, wa: -68, flare: 1, bx: 13, by: 1, bb: 3, op2: 1, f1x: 6.6, f2x: -7 }), K(1.5, { ln: 6, hx: .6, hy: 2.8, tw: .4, hdx: 2.6, hdy: .6, nod: 8, jaw: .4, ax: 13, ay: 2, ab: 4, wa: -64, flare: .3, bx: 10, by: 9, op2: .8, f1x: 7, f2x: -6.6 }), [1.9, I]]);
  /* подносит фонарь к пасти и задувает. Дальше — темнота и огни */
  nkAnim('nkHush', [[0, I], K(.3, { ln: 1, hx: -.8, hy: 1.8, tw: .1, hdx: 1.8, hdy: -.4, nod: -8, jaw: .4, ax: 12, ay: 6, ab: 6, wa: -92, bx: 11, by: 6, op2: 1, f1x: 6, f2x: -6.4 }), K(.7, { ln: 2, hx: -.6, hy: 2, tw: .1, hdx: 1.8, hdy: -.4, nod: -12, jaw: .9, ax: 8.6, ay: 11, ab: 6, wa: -84, flare: .6, bx: 12, by: 5, bb: 4, op2: 1, f1x: 6, f2x: -6.4 }), K(.86, { ln: 11, hx: 1, hy: 3, tw: .3, hdx: 3.4, hdy: 1.4, nod: 14, jaw: .5, ax: 8.6, ay: 11.4, ab: 6, wa: -82, dim: 1, bx: 11, by: 8, bb: 4, op2: 1, f1x: 7, f2x: -6.6 }, easeOut), K(1.2, { ln: 12, hx: 1, hy: 3.4, tw: .3, hdx: 3.4, hdy: 1.8, nod: 18, jaw: .2, lid: 0, ax: 9, ay: 11, ab: 6, wa: -82, dim: 1, bx: 9, by: 11, op2: .5, f1x: 7, f2x: -6.6 }), K(1.7, { ln: 12, hx: 1, hy: 3.6, tw: .3, hdx: 3.4, hdy: 2, nod: 20, jaw: .1, lid: 0, ax: 9, ay: 11, ab: 6, wa: -82, dim: 1, bx: 9, by: 11, op2: .4, f1x: 7, f2x: -6.6 })]);
  /* зовёт коня: рёв вполоборота, фонарь высоко */
  nkAnim('nkCall', [[0, I], K(.28, { ln: 7, hy: 3, hdx: 2.6, hdy: 1.4, nod: 14, ax: 12, ay: 8, wa: -82, bx: 9, by: 11, f1x: 6, f2x: -6.4 }), K(.62, { ln: -5, hx: -1.8, hy: .8, tw: -.3, hdx: .2, hdy: -1.8, nod: -30, jaw: 1, ax: 12, ay: -9, ab: 3, wa: -80, flare: .8, bx: 14, by: 0, bb: 2, op2: 1, f1x: 6.6, f2x: -7.2 }, easeOut), K(1.3, { ln: -6, hx: -2, hy: 1, tw: -.3, hdx: 0, hdy: -2, nod: -33, jaw: .9, ax: 12, ay: -10, ab: 3, wa: -78, flare: .8, bx: 14, by: -1, bb: 2, op2: 1, f1x: 6.6, f2x: -7.4 }), [1.8, I]]);
}
{
  const I = NK_IDLE, F = NK_FURY, B = o => ({ ...o, burn: 1 });
  /* уходит под воду: складывается, прижимает рога к спине */
  const S1 = { ln: 9, hx: -.4, hy: 5, hdx: 2.6, hdy: 2, nod: 18, jaw: .4, ax: 10, ay: 8, ab: 5, wa: -96, bx: 9, by: 10, op2: .6, f1x: 6, f2x: -6 }, S2 = { ln: 13, hx: -.6, hy: 9, hdx: 2.8, hdy: 2.6, nod: 8, jaw: .2, ax: 7, ay: 9, ab: 5, wa: -118, bx: 8, by: 10, op2: .4, f1x: 6, f2x: -6 };
  /* и обратно, рогами вперёд: голова снизу вверх, как у зверя, который поддел и подбросил */
  const R0 = { ln: 24, hx: 0, hy: 7, hdx: 4, hdy: 3, nod: 50, jaw: .5, ax: -8, ay: 6, ab: 5, wa: -164, bx: 5, by: 11, bb: 4, op2: .8, f1x: 7, f2x: -6.6 }, R1 = { ln: 22, hx: 1, hy: 5, hdx: 4, hdy: 2.4, nod: 46, jaw: .7, ax: -9, ay: 5, ab: 5, wa: -168, bx: 4, by: 11, bb: 4, op2: .9, f1x: 8, f2x: -6.6 }, R2 = { ln: -5, hx: 3, hy: 0, tw: .2, hdx: .4, hdy: -2.4, nod: -36, jaw: 1, ax: -9, ay: 3, ab: 5, wa: -150, bx: 13, by: -3, bb: 3, op2: 1, f1x: 9, f2x: -6 }, R3 = { ln: -1, hx: 2.6, hy: 1.4, tw: .2, hdx: 1.6, hdy: -1, nod: -20, jaw: .6, ax: -5, ay: 5, ab: 5, wa: -136, bx: 12, by: 4, op2: .9, f1x: 9, f2x: -6 };
  for (const [k, Z, W] of [['', I, o => o], ['2', F, B]]) {
    nkAnim('nkSink' + k, [[0, Z], K(.2, W(S1), easeOut), K(.5, W(S2)), K(.9, W({ ...S2, hy: 10 }))]);
    nkAnim('nkRise' + k, [K(0, W(R0)), K(.2, W(R1)), K(.34, W(R2), whipL), K(.5, W({ ...R2, nod: -30, hy: .6 }), easeOut), K(.8, W(R3)), K(1.14, W({ ln: 6, hx: 1, hy: 3, hdx: 2.6, hdy: .8, nod: 6, jaw: .3, ax: 8, ay: 6, ab: 6, wa: -100, bx: 9, by: 11, op2: .5, f1x: 7, f2x: -6 })), [1.46, Z]]);
    /* удар отбит: посох увело вверх, голову мотнуло */
    nkAnim('nkRecoil' + k, [K(0, W({ ln: 4, hx: 4, hy: 2.4, tw: .6, hdx: 2, hdy: .4, nod: -2, jaw: .8, ax: 14, ay: 2, ab: 3, wa: -30, bx: -2, by: 9, op2: .8, f1x: 11, f2x: -6.6 })), K(.1, W({ ln: -6, hx: -1, hy: 1.4, tw: -.6, hdx: -.6, hdy: -1.4, nod: -28, jaw: 1, ax: 3, ay: -11, ab: -4, wa: -112, bx: 14, by: -2, bb: -3, op2: 1, f1x: 9, f1y: -3, f1p: .5, f2x: -6.6 }), easeOut), K(.28, W({ ln: -8, hx: -4, hy: 2.4, tw: -1, hdx: -.8, hdy: -1.4, nod: -20, jaw: .9, ax: -8, ay: -7, ab: -4, wa: -152, bx: 15, by: -3, bb: -3, op2: 1, f1x: 7, f2x: -8.6, f2y: -2 })), K(.5, W({ ln: -1, hx: -3.4, hy: 4.4, tw: -.5, hdx: 1, hdy: 0, nod: 8, jaw: .6, ax: -7, ay: 6, ab: 5, wa: -150, bx: 13, by: 6, op2: .8, f1x: 7, f2x: -8.4 })), K(.78, W({ ln: 8, hx: -1, hy: 3.6, hdx: 2.8, hdy: 1.4, nod: 16, jaw: .4, ax: 7, ay: 8, ab: 6, wa: -106, bx: 11, by: 10, op2: .5, f1x: 6, f2x: -6.6 })), [1.1, Z]]);
    /* стойка сбита: висит на посохе, рога тянут голову вниз */
    { const N = { ln: 13, hx: 1, hy: 7.6, hdx: 3.6, hdy: 3, nod: 32, jaw: .5, ax: 14, ay: 1, ab: 4, wa: -80, bx: 9, by: 14, bb: 4, op2: .8, f1x: 8, f2x: -7, f2p: -.6, kn: 1.4 }; nkAnim('nkKneel' + k, [K(0, W({ ln: -6, hx: -2, hy: .8, hdx: -.4, hdy: -1.4, nod: -24, jaw: 1, ax: -4, ay: -5, ab: 4, wa: -138, bx: 14, by: -2, bb: -3, op2: 1, f1x: 6.4, f2x: -7 })), K(.22, W({ ln: 3, hx: -.6, hy: 4, hdx: 1.6, hdy: .4, nod: 4, jaw: .8, ax: 9, ay: -3, ab: 5, wa: -88, bx: 12, by: 6, op2: 1, f1x: 8, f2x: -7 })), K(.46, W({ ...N, hy: 8.4, nod: 40, hdy: 3.6 })), K(.68, W({ ...N, nod: 26, hdy: 2.4 })), K(1.6, W({ ...N, nod: 36, hdy: 3.2 })), K(2.6, W({ ...N, nod: 24, hdy: 2.4 })), K(3, W({ ln: 9, hx: .8, hy: 4.4, hdx: 2.8, hdy: 1.4, nod: 14, jaw: .4, ax: 13, ay: 3, ab: 5, wa: -78, bx: 10, by: 11, op2: .5, f1x: 7, f2x: -6.6 })), [3.4, Z]]); }
    nkAnim('nkReel' + k, [K(0, W({ ln: 11, hx: 0, hy: 6, hdx: 3, hdy: 2, nod: 26, jaw: 1, ax: 11, ay: 7, ab: 5, wa: -60, bx: 9, by: 11, op2: 1, f1x: 7.4, f2x: -7 })), K(.12, W({ ln: -8, hx: -3, hy: 2, tw: .4, hdx: -.8, hdy: -1.6, nod: -32, jaw: 1, ax: -3, ay: -6, ab: -4, wa: -128, bx: 14, by: -4, bb: -4, op2: 1, f1x: 7, f1y: -3, f1p: .5, f2x: -7.4 }), easeOut), K(.36, W({ ln: -5, hx: -4, hy: 3, tw: .2, hdx: 0, hdy: -.8, nod: -10, jaw: .8, ax: -6, ay: 3, ab: 4, wa: -146, bx: 13, by: 2, bb: -2, op2: 1, f1x: 6.4, f2x: -8.6 })), K(.7, W({ ln: 8, hx: -1, hy: 3.6, hdx: 2.8, hdy: 1.6, nod: 20, jaw: .4, ax: 8, ay: 8, ab: 6, wa: -96, bx: 10, by: 11, op2: .6, f1x: 6, f2x: -6.6 })), [1.04, Z]]);
  }
  /* те же приёмы с горящими рогами: начало и конец — в другой стойке */
  for (const n of ['nkGore', 'nkKnock', 'nkCall', 'nkRoar']) { const A = ANIM[n]; ANIM[n + '2'] = A.map((q, i) => i === 0 || i === A.length - 1 ? [q[0], F] : [q[0], { ...q[1], burn: 1 }, ...(q[2] ? [q[2]] : [])]); ANIM[n + '2'].ch = A.ch; }

  /* перелом: смотрит на свой огонь, вскидывает посох и разбивает фонарь о собственные рога */
  nkAnim('nkCast', [K(0, { ln: -6, hx: -2.4, hy: 1.6, tw: .3, hdx: -.4, hdy: -1.4, nod: -24, jaw: .9, ax: 9, ay: -2, ab: 4, wa: -100, bx: 14, by: 0, bb: -2, op2: 1, f1x: 6, f2x: -7 }), K(.4, { ln: 8, hx: -.8, hy: 3.4, hdx: 2.8, hdy: 1.6, nod: 20, jaw: .3, ax: 12, ay: 8, ab: 5, wa: -78, bx: 9, by: 12, op2: .5, f1x: 6, f2x: -6.6 }), K(.78, { ln: 5, hx: -.8, hy: 3, hdx: 2.4, hdy: .6, nod: 2, jaw: .5, ax: 12, ay: 5, ab: 5, wa: -84, two: .8, flare: .5, bx: 9, by: 8, f1x: 6, f2x: -6.6 }), K(1.1, { ln: -4, hx: -1.6, hy: .8, hdx: 1, hdy: -1, nod: -8, jaw: .8, ax: 9, ay: -12, ab: -4, wa: -82, two: 1, flare: 1, f1x: 6.4, f2x: -6.8 }), K(1.24, { ln: 4, hx: 0, hy: 3, hdx: 2, hdy: .2, nod: -4, jaw: 1, ax: 9, ay: 0, ab: 4, wa: -112, two: 1, flare: 1, f1x: 6.6, f2x: -6.6 }, whip), K(1.4, { ln: 10, hx: .4, hy: 5, hdx: 3, hdy: 2.4, nod: 26, jaw: .6, ax: 9, ay: 5, ab: 5, wa: -96, two: 1, burn: .5, f1x: 7, f2x: -6.6 }, easeOut), K(1.8, { ln: 11, hx: .4, hy: 5.4, hdx: 3, hdy: 2.8, nod: 32, jaw: .3, ax: 10, ay: 7, ab: 5, wa: -80, two: 1, burn: .8, f1x: 7, f2x: -6.6 }), K(2.2, { ln: -7, hx: -2.4, hy: .6, tw: -.2, hdx: -.6, hdy: -2.4, nod: -38, jaw: 1, ax: 11, ay: -4, ab: 4, wa: -74, burn: 1.5, bx: 14, by: -2, bb: 2, op2: 1, f1x: 6.8, f2x: -7.4 }, easeOut), K(2.9, { ln: -8, hx: -2.6, hy: .8, tw: -.3, hdx: -.8, hdy: -2.6, nod: -41, jaw: 1, ax: 11.4, ay: -6, ab: 4, wa: -72, burn: 1.6, bx: 15, by: -4, bb: 2, op2: 1, f1x: 6.8, f2x: -7.4 }), [3.4, F]]);

  /* косой сверху: берёт посох в обе руки и рушит дугу огня */
  nkAnim('nkCut2', [[0, F], K(.18, B({ ln: 8, hx: -.6, hy: 3.6, tw: -.3, hdx: 2.8, hdy: 1.6, nod: 11, ax: 6, ay: 6, ab: 6, wa: -96, two: 1, f1x: 6.6, f2x: -6.6 })), K(.44, B({ ln: -4, hx: -2.8, hy: 1.8, tw: -.7, hdx: .8, hdy: -.6, nod: -11, jaw: .5, ax: 1, ay: -11, ab: -4, wa: -128, two: 1, f1x: 7.4, f1y: -1.4, f2x: -7 })), K(.68, B({ ln: -6.6, hx: -3.6, hy: 1.8, tw: -.9, hdx: .2, hdy: -1, nod: -18, jaw: 1, ax: -3, ay: -12.4, ab: -5, wa: -156, two: 1, f1x: 8, f1y: -5, f1p: .5, f2x: -7 })), K(.79, B({ ln: 13, hx: 6, hy: 5, tw: .8, hdx: 3, hdy: 2, nod: 17, jaw: .8, ax: 14, ay: 8, ab: 3, wa: 6, two: 1, f1x: 14, f2x: -7, f2p: -.5 }), whip), K(.88, B({ ln: 15, hx: 6.4, hy: 6.4, tw: .8, hdx: 3, hdy: 2.8, nod: 28, jaw: .3, ax: 12.4, ay: 10, ab: 3, wa: 14, two: 1, f1x: 14, f2x: -7, f2p: -.6 }), easeOut), K(1.1, B({ ln: 13, hx: 6, hy: 5.6, tw: .7, hdx: 2.8, hdy: 2, nod: 14, jaw: .5, ax: 13, ay: 9.6, ab: 3, wa: 12, two: 1, f1x: 14, f2x: -7, f2p: -.4 })), K(1.38, B({ ln: 9, hx: 3, hy: 4.2, tw: .2, hdx: 2.8, hdy: 1.4, nod: 6, jaw: .3, ax: 12, ay: 8, ab: 4, wa: -30, two: 1, f1x: 11, f2x: -6.6 })), [1.7, F]]);
  nkAnim('nkBack2', [K(0, B({ ln: 13, hx: 6, hy: 5.6, tw: .7, hdx: 2.8, hdy: 2, nod: 14, jaw: .5, ax: 13, ay: 9.6, ab: 3, wa: 12, two: 1, f1x: 14, f2x: -7, f2p: -.4 })), K(.22, B({ ln: 10, hx: 3, hy: 5.6, tw: .3, hdx: 2.6, hdy: 2, nod: 10, jaw: .7, ax: 1, ay: 12, ab: 5, wa: 88, two: 1, f1x: 12, f2x: -7 })), K(.38, B({ ln: 9, hx: 2, hy: 6, tw: 0, hdx: 2.6, hdy: 2, nod: 4, jaw: 1, ax: -4, ay: 11, ab: 5, wa: 122, two: 1, f1x: 12, f1y: -3, f1p: .4, f2x: -7 })), K(.48, B({ ln: 1, hx: 6.4, hy: 2.4, tw: .9, hdx: 1.8, hdy: -.4, nod: -5, jaw: .8, ax: 14.6, ay: -2, ab: 2, wa: -24, two: 1, f1x: 15, f2x: -7, f2p: -.5 }), whip), K(.58, B({ ln: -3, hx: 6, hy: 1.6, tw: .4, hdx: .8, hdy: -1, nod: -15, jaw: .5, ax: 6, ay: -11, ab: -3, wa: -92, two: 1, f1x: 15, f2x: -7, f2p: -.4 }), easeOut), K(.8, B({ ln: -1, hx: 5, hy: 1.8, tw: 0, hdx: 1.4, hdy: -.4, nod: -8, jaw: .3, ax: 4, ay: -8, ab: 4, wa: -108, two: 1, f1x: 14, f2x: -7 })), K(1.06, B({ ln: 6, hx: 2, hy: 3, tw: 0, hdx: 2.6, hdy: 1, nod: 6, ax: 8, ay: 4, ab: 5, wa: -80, two: 1, f1x: 9, f1y: -1.6, f2x: -6 })), [1.36, F]]);
  /* жатва: у самой воды, от края до края. Косу перепрыгивают */
  nkAnim('nkReap', [[0, F], K(.24, B({ ln: 9, hx: -1, hy: 5, tw: -.6, hdx: 2.8, hdy: 2, nod: 14, ax: -3, ay: 8, ab: 5, wa: -140, two: .8, bx: 5, by: 10, f1x: 7, f2x: -7 })), K(.52, B({ ln: 10, hx: -3, hy: 6.6, tw: -1, hdx: 2.8, hdy: 2.2, nod: 8, jaw: .6, ax: -12, ay: 8, ab: 4, wa: -174, flat: 1, two: .4, bx: 13, by: 7, f1x: 8, f2x: -7 })), K(.76, B({ ln: 9, hx: -4, hy: 7, tw: -1, hdx: 2.8, hdy: 2.2, nod: 2, jaw: 1, ax: -14.6, ay: 8, ab: 4, wa: -188, flat: 1, two: .2, bx: 14, by: 6, f1x: 9, f1y: -3, f1p: .4, f2x: -7 })), K(.89, B({ ln: 14, hx: 6, hy: 6.2, tw: 1, hdx: 3, hdy: 2.4, nod: 14, jaw: .8, ax: 17, ay: 12, ab: 1, wa: -352, flat: 1, bx: -8, by: 8, f1x: 15, f2x: -7, f2p: -.6 }), whip), K(1, B({ ln: 9, hx: 6.4, hy: 4.6, tw: 1, hdx: 2.6, hdy: 1.4, nod: 0, jaw: .4, ax: 14, ay: 2, ab: 3, wa: -404, flat: .4, bx: -9, by: 8, f1x: 15, f2x: -7, f2p: -.5 }), easeOut), K(1.24, B({ ln: 5, hx: 5, hy: 3.4, tw: .5, hdx: 2.2, hdy: .6, nod: 0, jaw: .3, ax: 8, ay: -5, ab: 4, wa: -446, two: .3, bx: 3, by: 6, f1x: 14, f2x: -7 })), K(1.5, B({ ln: 6, hx: 2, hy: 3, tw: 0, hdx: 2.6, hdy: 1, nod: 6, ax: 9, ay: 4, ab: 5, wa: -438, two: .9, f1x: 9, f1y: -1.6, f2x: -6.4 })), [1.8, { ...F, wa: F.wa - 360 }]]);
  /* конец: огни уходят с рогов по одному, хозяин оседает на посох и смотрит им вслед */
  { const N = { ln: 13, hx: 1, hy: 8, hdx: 3.4, hdy: 3, nod: 30, jaw: .4, ax: 14, ay: -1, ab: 4, wa: -84, two: .6, bx: 10, by: 6, f1x: 8, f2x: -7, f2p: -.6, kn: 1.6 }; nkAnim('nkDie', [K(0, B({ ln: -8, hx: -2.4, hy: .6, hdx: -.8, hdy: -2, nod: -32, jaw: 1, ax: -2, ay: -6, ab: 4, wa: -126, bx: 15, by: -4, bb: -4, op2: 1, f1x: 7, f2x: -7 })), K(.5, B({ ln: -9, hx: -3, hy: .8, hdx: -1, hdy: -2.2, nod: -36, jaw: 1, ax: -4, ay: -4, ab: 4, wa: -134, bx: 14, by: -3, bb: -4, op2: 1, f1x: 7, f2x: -7 })), K(1, { burn: .9, ln: 3, hx: -.6, hy: 3, hdx: 1.6, hdy: 0, nod: 4, jaw: .7, ax: 9, ay: -6, ab: 4, wa: -88, two: .3, bx: 10, by: 3, op2: .8, f1x: 7.4, f2x: -7 }), K(1.5, { ...N, burn: .7, hdy: 3.6, nod: 38 }), K(1.9, { ...N, burn: .5, hdy: 2.6, nod: 26 }), K(2.6, { ...N, burn: .2, hdy: 1.6, nod: 6, ln: 10, jaw: .3 }), K(3.3, { ...N, burn: 0, hdy: 1.2, nod: -12, ln: 8, jaw: .2 }), K(4, { ...N, burn: 0, hdy: 1.4, nod: -10, ln: 9, jaw: .15 }), K(5, { ...N, burn: 0, ln: 14, hdy: 3.8, nod: 36, jaw: .3, lid: 0 })]); }
}
{
  const W = { ln: 3, hx: -1, hy: 3, tw: .1, hdx: 2, hdy: .4, nod: 2, ax: 14, ay: 2, ab: 4, wa: -63, two: 1, f1x: 8, f2x: -6.6 }, HIT = { ln: 8, hx: 4, hy: 2.6, tw: .6, hdx: 2.8, hdy: .6, nod: 4, jaw: .7, ax: 16, ay: -4, ab: 3, wa: -34, two: 1, f1x: 12, f2x: -7 }, UP = { ln: -1, hx: -1.4, hy: 2.4, tw: -.6, hdx: 1.2, hdy: 0, nod: -5, jaw: .6, ax: -2, ay: -6, ab: 4, wa: -136, two: .3, bx: 13, by: 2, op2: .8, f1x: 8, f2x: -7 };
  for (const [k, Z, q] of [['', NK_IDLE, o => o], ['2', NK_FURY, o => ({ ...o, burn: 1 })]]) { nkAnim('nkFend' + k, [[0, Z], K(.12, q(W), easeOut), K(.3, q({ ...W, hy: 3.4, ax: 13.4 }))]); nkAnim('nkFoil' + k, [K(0, q(W)), K(.06, q(HIT), easeOut), K(.22, q(UP), easeOut), K(.32, q({ ...UP, ax: -3 }))]); }
}
/* обман: стоит в тумане, глаз не видно, вперёд выставлен один огонь */
const NK_LURE = pose({ ...NK_X, ln: 7, hx: -.4, hy: 2.4, tw: .2, hdx: 2.8, hdy: 1, nod: 10, lid: 0, ax: 12, ay: 3, ab: 5, wa: -86, bx: 9, by: 12, bb: 5, op2: .5, f1x: 5.8, f2x: -5.8 });
/* вихрь: плащ колесом, огонь на вытянутой руке */
VORTEX.nokk = { t0: .52, t1: 1.12, end: 1.72, turns: 2, from: NK_IDLE, y: 5, hy: 3.6, r: 13, len: 50, ry: 10, to: NK_IDLE };
VORTEX.nokk2 = { t0: .5, t1: 1.34, end: 1.9, turns: 3, from: NK_FURY, y: 6, hy: 4, r: 12, len: 52, ry: 11, two: 1, to: NK_FURY };

/* ---------- посох без хозяина ---------- */
/* тот же рисунок, только держит его дно. o: a — наклон, h — высота хвата, lan — качание фонаря, lost — фонаря ещё нет, один огонёк на крюке */
const NKPOST = { w: 150, h: 170, x: 44, y: 160 };
function postStaff(o) {
  const q = NKPOST, b = (q.b || (q.b = new Buf(q.w, q.h))).clear(), c = { b, X: q.x, Y: q.y, k: 2.8, p: { lan: o.lan, dim: 0, flare: 0, burn: 0 }, L: {}, R: { lowY: () => 0 }, sim: o.sim, lit: NJ.y, pal: NKGOLD, lost: o.lost };
  volBegin(b); nkStaff(c, [q.x, q.y - o.h], o.a, 1, 0); volLight({ gap: 4, warm: c.warm }); volPut(b); if (o.lost) { const [x, y] = NKSEE.lamp, T = G.t; fire(b, [{ w: 3.4 * o.lost, seed: 2, q: [0, .34, .7, 1].map(u => ({ x: x + Math.sin(T * 5 + u * 3) * u, y: y + 3 - 12 * u * o.lost })) }], 8, NKGOLD); } else nkGlow(c); b.outline(EDGE); q.lamp = [NKSEE.lamp[0], NKSEE.lamp[1]]; q.rag = [c.hook[0], c.hook[1]]; return b.canvas(q.cv || (q.cv = document.createElement('canvas')));
}
