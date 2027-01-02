'use strict';
/* Великий змей. Голова у него одна на два места: каменная сторожит большую лестницу усыпальницы, живая спит под серединой мёртвого озера.
   Череп, надбровье, рога и воротник из шипов растут из одной поверхности, челюсть ходит на петле, шея продолжает голову без шва.
   Клетки головы: a — вперёд по морде, h — вверх, s — к нам; f на поверхности — угол от темени (0) через нашу щёку (90°) к горлу (180°) */
const WYR = {
  s: ramp('#060f12 #0d2024 #183538 #28504d #3f7067 #67977f #a3c3a0'), m: ramp('#040a0d #0a171c #12282e #1d3d41 #2f5956 #4c7b6a #7fa78c'), b: ramp('#17211f #33433a #5b6d58 #8a9873 #b7bd90 #dcdab0 #f5f0d2'),
  f: ramp('#180608 #380f12 #641c18 #953622 #c45f33 #e89552 #f8c98a'), h: ramp('#1a1410 #3c3027 #6b5b45 #9f8c64 #cdbb8b #efe4c0'), t: ramp('#4a3f2c #8f7f5c #c9ba8e #ece2bd #fffbe8'), v: ramp('#120304 #300a0c #5e1717 #943029 #c65f48 #e39a78'), k: ramp('#010304 #050b0e #0c161a #16252a'),
};
const WJ = {}; for (const n in WYR) WJ[n] = vmat(WYR[n]); WJ.g = SJ.g; WJ.w = SJ.w;
WJ.e = vmat(Object.assign(ramp('#6a3206 #b86410 #f0a021 #ffd15a #fff0b4'), { lit: true })); WJ.p = vmat(Object.assign(ramp('#0a0402'), { lit: true })); WJ.l = vmat(Object.assign(ramp('#fff8d8'), { lit: true }));

/* череп и челюсть: [место, вверх, вниз, вбок] */
const WYSKULL = [[-10, 4.3, 4.2, 4.6], [-7.6, 6.3, 5, 6.8], [-4.4, 7.1, 4.6, 7.6], [-1, 6.8, 3.8, 7], [2.2, 5.5, 3.1, 5.7], [5.6, 4.2, 2.7, 4.7], [9.2, 3.6, 2.4, 4.2], [12.4, 3.8, 2.3, 4.2], [15, 4.1, 2.1, 3.8], [16.9, 3.2, 1.7, 2.8], [17.9, 1.5, .9, 1.2]];
const WYJAW = [[-9, -1, -6.4, 5.2], [-5, -2.4, -7.8, 6.3], [-.6, -3, -7.5, 5.7], [3.8, -3.1, -6.8, 4.6], [8, -2.9, -6.2, 3.9], [11.8, -2.6, -5.7, 3.3], [14.2, -2.3, -4.9, 2.4], [15.3, -2.3, -3.7, 1.1]], WYHINGE = [-6.6, -3];
const wyProf = (T, a) => { let i = 0; while (i < T.length - 2 && a > T[i + 1][0]) i++; const A = T[i], B = T[i + 1], u = clamp((a - A[0]) / (B[0] - A[0]), 0, 1); return [lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)]; };
const wyPow = v => Math.sign(v) * Math.pow(Math.abs(v), .86), WYF = [-38, -12, 12, 36, 60, 84, 108, 132, 158, 184, 212].map(v => v * RAD);

/* роговая пластина на поверхности S(u, f, над ней): свободный край приподнят и лежит на соседней, под ним тень */
function wyTile(S, u, f, du, df, m, dv = 0, o = {}) {
  const q0 = o.h || 1, P = (x, y, z) => S(u + x * du, f + y * df, z * q0), out = S(u, f, -4), A = P(-.5, -.4, .04), B = P(-.5, .4, .04), E = P(.62, 0, .34), t = volTone(A, B, E, out); if (t !== t) return; const v = t + dv, L = P(.1, -.52, .2), R = P(.1, .52, .2), l = P(.46, -.32, .3), r = P(.46, .32, .3);
  volPoly([P(.14, -.62, .1), P(.56, -.4, .18), P(.78, 0, .2), P(.56, .4, .18), P(.14, .62, .1)], m, v - 1.7); volPoly([A, L, l, E, r, R, B], m, v); if (o.lip !== 0) volPoly([P(-.34, -.36, .3), P(.08, -.46, .34), P(.3, -.16, .4), P(-.2, .04, .34)], m, v + (o.lip || .8));
}
/* гнутый брус: рог, ус, язык. P — точки на холсте, r — толщина в каждой */
function wyTube(P, r, m, o = {}) { const n = P.length - 1, W = [], N = o.n || n * 3; for (let i = 0; i <= N; i++) { const u = i / N * n, j = Math.min(n - 1, u | 0), q = lerp(r[j], r[j + 1], u - j); W.push([u, q, q, q * (o.d || .95)]); } volHide(pathRings(P, W, 1, { seed: o.seed || 3, jag: o.jag ?? .02, soft: .5 }), m, { open: true, v: o.v || 0 }); }

/* голова. c: k — размер, G — где сустав шеи, z0 — глубина, hd, yaw, roll — повороты, jaw, lid, fr — пасть, веко, воротник (0…1), look — куда зрачок, M — краски, stone — каменная */
function wyHead(c) {
  const { k, G: [gx, gy], M, stone } = c, z0 = c.z0 || 0, hc = Math.cos(c.hd), hs = Math.sin(c.hd), cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), cr = Math.cos(c.roll || 0), sr = Math.sin(c.roll || 0), T = G.t, fr = c.fr || 0, lid = clamp(c.lid ?? 1, 0, 1), jaw = (clamp(c.jaw || 0, 0, 1) * 42 - 3) * RAD, jc = Math.cos(jaw), js = Math.sin(jaw), fl = c.flip || 1; /* flip −1 — морда смотрит влево, свет остаётся справа */
  const H = c.H = (a, h, s) => { const y = h * cr - s * sr, w = h * sr + s * cr, u = a * cy - w * sy, z = a * sy + w * cy; return [gx + (u * hc + y * hs) * k * fl, gy + (u * hs - y * hc) * k, z0 + z * k]; };
  const JP = c.JP = (d, h, s) => { const x = d - WYHINGE[0], y = h - WYHINGE[1]; return H(WYHINGE[0] + x * jc + y * js, WYHINGE[1] - x * js + y * jc, s); };
  const S = c.S = (a, f, o = 0) => { const [up, dn, w] = wyProf(WYSKULL, a), q = wyPow(Math.cos(f)), e = wyPow(Math.sin(f)); return H(a, q * ((q > 0 ? up : dn) + o), e * (w + o)); };
  const SJw = (d, f, o = 0) => { const [up, dn, w] = wyProf(WYJAW, d), m = (up + dn) / 2, r = (up - dn) / 2, q = wyPow(Math.cos(f)), e = wyPow(Math.sin(f)); return JP(d, m + q * (r + o), e * (w + o)); };
  const patch = (A, m, dv = 0, F = S) => { const q = A.map(([a, f, o]) => F(a, f * RAD, o ?? .22)), t = volTone(q[0], q[1], q[2], F(A[0][0], A[0][1] * RAD, -5)); if (t === t) volPoly(q, m, t + dv); }, flat = (A, m, v, F = S) => volPoly(A.map(([a, f, o]) => F(a, f * RAD, o ?? .3)), m, v), seam = (A, m, v, b = 2, F = S) => volLine(A.map(([a, f]) => F(a, f * RAD, .15)), m, v, b);
  /* челюсть: своя оболочка, горло светлое, щитки поперёк */
  volHide(WYJAW.map(q => ({ c: JP(q[0], (q[1] + q[2]) / 2, 0), p: WYF.map(f => SJw(q[0], f)) })), (i, j) => j < 4 ? M.s : j < 6 ? M.s : M.b, { open: true, v: stone ? -.1 : -.2, tone: (i, j) => (hash2(i, j, 41) - .5) * .3 + (j > 5 ? .9 : 0) });
  for (let i = 0; i < 6; i++) { const d = -3 + i * 2.9; seam([[d, 112], [d - .5, 140], [d - .7, 168]], M.b, 1.4, 2, SJw); seam([[d + .35, 114], [d - .15, 140], [d - .35, 168]], M.b, 4.6, 2, SJw); }
  for (let i = 0; i < 4; i++) wyTile(SJw, 1.6 - i * 2.7, 78 * RAD, -2.9, 32 * RAD, M.s, .1);
  /* пасть: нёбо, язык, зубы */
  const tooth = (A, B, r, v = 0) => { const q = [(A[0] + B[0]) / 2 - (B[1] - A[1]) * .1 * fl, (A[1] + B[1]) / 2 + (B[0] - A[0]) * .1 * fl, (A[2] + B[2]) / 2 + .4 * k]; volStrand([A[0], A[1], A[2] + .5 * k], q, r * k, r * .72 * k, M.t, v, { hi: 3.4, lo: 1.5 }); volStrand(q, [B[0], B[1], B[2] + .4 * k], r * .72 * k, .08 * k, M.t, v + .3, { hi: 3.4, lo: 1.6 }); };
  if (jaw > .05) {
    const op = Math.min(1, jaw / (24 * RAD)), up = a => H(a, wyProf(WYSKULL, a)[1] * -.92, wyProf(WYSKULL, a)[2] * .3), lo = d => JP(d, wyProf(WYJAW, d)[0] - .1, wyProf(WYJAW, d)[2] * .3), web = (e, z) => { const A = [], B = []; for (let i = 0; i <= 5; i++) { A.push(up(lerp(-4.6, e, i / 5))); B.unshift(lo(lerp(-3.4, e - .6, i / 5))); } const a = A[5], b = B[0], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], q = up(e - 7), t = lo(e - 7.6), c = [(q[0] + t[0]) / 2, (q[1] + t[1]) / 2], C = []; for (let i = 1; i < 6; i++) { const u = i / 6, w = Math.sin(u * Math.PI) * .74; C.push([lerp(lerp(a[0], b[0], u), c[0], w), lerp(lerp(a[1], b[1], u), c[1], w), a[2]]); } const P = [...A, ...C, ...B], O = up(-4.6); for (const p of P) p[2] = O[2] + z * k; for (let i = 0; i + 1 < P.length; i++) volTri(O, P[i], P[i + 1], web.m, web.v); };
    web.m = M.v; web.v = .6; web(11.4, -3); web.v = 1.5; web(6.2, -2.2); web.v = 2.4; web(2.2, 1.6 * (1 - op * .2));
    /* язык ходит волной и раздвоен на конце */
    const tl = c.tongue ?? .5, wv = i => stone ? 0 : Math.sin(T * 3.4 - i * 1.1) * .55 * i / 4, A = [[-3, -1.9], [2, -1.3], [7, -1.1], [11, -1.5], [12 + tl * 5, -1.2 - tl * .4]].map(([d, h], i) => JP(d, h + op * i * .34 + wv(i), .6)), e = A[4], dx = e[0] - A[3][0], dy = e[1] - A[3][1], l = Math.hypot(dx, dy) || 1, X = dx / l * k, Y = dy / l * k, fl = 1.6 + tl * 2.2; wyTube(A, [1.5, 1.5, 1.2, .9, .62].map(v => v * k), M.tg || M.v, { v: 1.1, n: 14 });
    for (const q of [-1, 1]) wyTube([e, [e[0] + X * fl * .5 - Y * q * fl * .16, e[1] + Y * fl * .5 + X * q * fl * .16, e[2]], [e[0] + X * fl - Y * q * fl * .5, e[1] + Y * fl + X * q * fl * .5, e[2]]], [.6, .42, .1].map(v => v * k), M.tg || M.v, { v: q > 0 ? .7 : 1.5 });
    for (const [a, h, r] of [[14.6, 3.6, .7], [11, 2.2, .52], [7.6, 1.8, .5]]) { const w = wyProf(WYSKULL, a)[2]; tooth(H(a, -1.4, -w * .7), H(a - .4, -1.6 - h, -w * .74), r, -1.1); } for (const [d, h, r] of [[12.4, 2.6, .62], [8, 1.7, .5]]) { const w = wyProf(WYJAW, d)[2]; tooth(JP(d, -3.2, -w * .7), JP(d + .3, -2.7 + h, -w * .74), r, -1.1); }
  }
  for (const [d, h, r] of jaw > .05 ? [[12.6, 3.4, .8], [9.6, 1.9, .62], [7, 2.3, .66], [4.4, 1.6, .56]] : [[12.6, 2.5, .72], [7.4, 1.6, .56]]) tooth(JP(d, -3.4, wyProf(WYJAW, d)[2] * .92), JP(d + .3, -2.9 + h, wyProf(WYJAW, d)[2] * .94), r, -.2);
  /* череп */
  volHide(WYSKULL.map(q => ({ c: H(q[0], 0, 0), p: WYF.map(f => S(q[0], f)) })), (i, j) => j < 3 ? M.m : M.s, { open: true, tone: (i, j) => (hash2(i, j, 43) - .5) * .35 - (j > 6 ? .5 : 0) });
  /* губа: светлая кромка от носа до щеки, под ней тень */
  { const L = [[17.4, 100], [15.4, 104], [12.4, 107], [9, 108], [5.4, 107], [1.8, 105], [-1.8, 101], [-4.6, 92]]; for (let i = 0; i + 1 < L.length; i++) { const [a, f] = L[i], [b, g] = L[i + 1]; flat([[a, f - 13], [b, g - 13], [b, g + 7], [a, f + 7]], M.b, 3.2 + (i < 2 ? .8 : 0) - i * .12); } seam(L.map(([a, f]) => [a, f - 14]), M.s, 1, 3); }
  for (const [a, h, r] of [[15.6, 5.2, .95], [13, 2.4, .66], [10.4, 3.6, .8], [7.8, 2, .62], [5.2, 2.6, .66], [2.8, 1.6, .55]]) tooth(H(a, -1.2 - (a < 6 ? .4 : 0), wyProf(WYSKULL, a)[2] * .97), H(a - .5, -1.9 - h, wyProf(WYSKULL, a)[2] * .98), r);
  /* щёки в крупной чешуе, темя и переносье в щитках */
  for (const [f, n, a0] of [[84, 4, -1.4], [62, 4, -2.8], [40, 3, -3.6]]) for (let i = 0; i < n; i++) wyTile(S, a0 - i * 2.35, f * RAD, -2.6, 25 * RAD, M.s, (hash2(i, f, 44) - .5) * .7);
  for (let i = 0; i < 6; i++) { const a = 13 - i * 2.9, w = 1.55; patch([[a + w, -26], [a + w, 2], [a + w - .3, 28], [a - w * .7, 34], [a - w * 1.1, 2], [a - w * .7, -30]], M.m, .5 + (i & 1) * .35); seam([[a - w * .7, -30], [a - w * 1.1, 2], [a - w * .7, 34]], M.m, .4); seam([[a + w - .3, 30], [a - w * .7, 36]], M.m, .6); }
  /* ноздря: вздутие и тёмная щель, над ней завиток */
  { const n = c.nose = S(15.7, 58 * RAD, .4), w = c.sniff || 0; flat([[16.9, 60], [16.3, 42 - w * 6], [14.9, 44 - w * 8], [14.5, 62], [15.6, 74 + w * 6]], M.s, 4.6, S); flat([[16.4, 60], [15.9, 50 - w * 5], [15.1, 52 - w * 6], [15, 62], [15.8, 68 + w * 5]], M.k, .4, (a, f) => S(a, f, .5)); if (stone) for (const s of [-1.6, 1.4]) wyTube([[12.8, 2.8], [12.6, 5.6], [14.4, 8.4], [17.4, 8.6], [18.8, 6.4], [17.4, 4.9], [16, 5.8]].map(([a, h]) => H(a, h, s)), [1.7, 1.35, 1.15, 1, .85, .65, .3].map(v => v * k), M.h, { v: s < 0 ? -1.3 : .2, n: 24 }); else for (const s of [-1.3, 1.5]) wyTube([H(13.4, 3.2, s), H(14.8, 4.8, s * 1.1), H(15.2, 6.6, s * 1.2), H(14.7, 8.2, s * 1.3)], [1.15, .95, .6, .08].map(v => v * k), M.h, { v: s < 0 ? -1.2 : 0 }); }
  /* глазница, глаз, веки */
  { const a0 = 2.3, f0 = 50, E = (x, y, o) => { const q = S(a0 + x * 2.5, (f0 + y * 17) * RAD, .3); q[2] += o * k; return q; }, poly = (A, m, v, o) => volPoly(A.map(([x, y]) => E(x, y, o)), m, v); poly([[-1.5, -.2], [-.9, -1.25], [.7, -1.3], [1.6, -.5], [1.5, .7], [.6, 1.35], [-.9, 1.2]], M.k, .6, .15); c.eye = E(0, 0, .5);
    const up = lerp(1, -.92, lid), dn = .95; if (lid > .06) { const [lx, ly] = c.look || [0, 0], X = clamp(lx, -1, 1) * .42, y0 = Math.max(-.92, up); poly([[-1, y0 * .75], [-.72, y0], [.72, y0], [1.05, y0 * .7], [1.05, dn * .6], [.6, dn], [-.7, dn], [-1, dn * .55]], M.e, 1.4, .5); poly([[-.72 + X * .5, y0], [.72 + X * .5, y0], [.8 + X * .4, .3], [.4 + X * .4, .72], [-.5 + X * .4, .72], [-.8 + X * .4, .2]], M.e, 2.5, .8); poly([[-.36 + X, y0], [.4 + X, y0], [.44 + X, .26], [0 + X, .5], [-.44 + X, .2]], M.e, 3.4, 1.1); const pw = c.pupil ?? .2; poly([[-pw * .7 + X, y0 * .94], [pw * .7 + X, y0 * .94], [pw + X, 0], [pw * .6 + X, .86], [-pw * .6 + X, .86], [-pw + X, 0]], M.p, 0, 1.4); poly([[-.62 + X * .6, Math.max(y0, -.62)], [-.3 + X * .6, Math.max(y0, -.62)], [-.3 + X * .6, -.14], [-.62 + X * .6, -.14]], M.l, 0, 1.7); }
    if (lid < .98) { poly([[-1.25, -.3], [-.85, -1.15], [.75, -1.2], [1.35, -.45], [1.05, up * .8], [.6, up], [-.65, up], [-1.05, up * .75]], M.s, 2.6, 2); const q = [[-1.05, up * .75], [-.65, up], [.6, up], [1.05, up * .8]].map(([x, y]) => E(x, y, 2.05)); volLine(q, M.k, .6, 3); } }
  /* надбровье — складка той же кожи с роговыми шипами; рог растёт из затылка дугой, на нём кольца */
  for (const s of [-1, 1]) {
    const z = v => v * s, w = stone ? 0 : Math.sin(T * 1.3 + s) * .2, d = s < 0 ? -1.3 : 0; wyTube([H(9.4, 3.2, z(2.6)), H(6, 4.3, z(4.4)), H(2.4, 6, z(5.9)), H(-1.6, 7.1, z(6.5)), H(-5.4, 7.3, z(6.4)), H(-8.6, 6.4, z(5.8))], [.4, 1, 1.5, 1.7, 1.45, .4].map(v => v * k), M.s, { v: d + .5, n: 20 });
    for (const [a, h, l] of s < 0 ? [[4.2, 5.9, 2], [1, 7.6, 2.7], [-2.6, 8.4, 3]] : [[1, 7.6, 2.7], [-2.6, 8.4, 3]]) wyTube([H(a, h - .7, z(5.6)), H(a - l * .5, h + l * .5, z(6)), H(a - l * 1.15, h + l * .8, z(6.2))], [.85, .6, .06].map(v => v * k), M.h, { v: d - .2 });
    const P = [[-5.4, 6.4, 4.6], [-8.6, 9.8, 5.2], [-12.8, 12.4, 5.8], [-17.6, 13.2 + w, 6.2], [-22, 12 + w * 2, 6.4], [-25.6, 9.6 + w * 3, 6.3]], R = [1.85, 1.7, 1.45, 1.15, .75, .08]; wyTube(P.map(([a, h, q]) => H(a, h, z(q))), R.map(v => v * k), M.h, { v: d, n: 24 });
    if (s > 0) for (let i = 0; i < 6; i++) { const u = .7 + i * .62, j = u | 0, f = u - j, q = m => lerp(P[j][m], P[j + 1][m], f), r = lerp(R[j], R[j + 1], f), dx = P[j + 1][0] - P[j][0], dy = P[j + 1][1] - P[j][1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l; volLine([H(q(0) + nx * r, q(1) + ny * r, q(2)), H(q(0) + dx / l * .5, q(1) + dy / l * .5, q(2) + r), H(q(0) - nx * r, q(1) - ny * r, q(2))], M.h, 1.2, 4); }
  }
  /* воротник: шипы веером, между ними перепонка */
  const fan = (s, dv) => { const n = 6, Q = []; for (let i = 0; i < n; i++) { const q = i / (n - 1), th = (lerp(46, -58, q) + (stone ? 0 : Math.sin(T * 1.7 + i * .7) * 3 * (.4 + fr))) * RAD, l = [8.6, 11.6, 13, 12.2, 10, 7][i] * (.72 + .36 * fr), b = [lerp(-8.4, -5.2, q), lerp(6, -7, q), s * (5.6 - Math.abs(q - .45) * 2.4)], out = s * (1 + 5.4 * fr); Q.push([H(b[0], b[1], b[2]), H(b[0] - Math.cos(th) * l * (1 - .2 * fr), b[1] + Math.sin(th) * l, b[2] + out), i]); }
    for (let i = 0; i + 1 < n; i++) { const [A, B] = Q[i], [D, E] = Q[i + 1], cx = (B[0] + E[0]) / 2, cy2 = (B[1] + E[1]) / 2, m = [lerp(cx, (A[0] + D[0]) / 2, .26), lerp(cy2, (A[1] + D[1]) / 2, .26), (B[2] + E[2]) / 2 - .2 * k], a1 = [lerp(A[0], B[0], .45), lerp(A[1], B[1], .45), lerp(A[2], B[2], .45)], d1 = [lerp(D[0], E[0], .45), lerp(D[1], E[1], .45), lerp(D[2], E[2], .45)], v = (i & 1 ? 2.5 : 3) + dv - i * .16; volPoly([a1, B, m, E, d1], M.f, v + .5); volPoly([A, a1, d1, D], M.f, v - .8); }
    for (const [A, B] of Q) { volBar([A[0], A[1], A[2] + .5 * k], [B[0], B[1], B[2] + .4 * k], .72 * k, .14 * k, M.s, { v: dv + .5 }); } };
  fan(-1, -1.3); fan(1, 0); return c;
}

/* ---------- шея и тело ---------- */
/* кривая через точки: шаг около двух точек холста, дальше всё меряется длиной от затылка */
function wyPath(C, step = 2) {
  const P = []; for (let i = 0; i + 1 < C.length; i++) { const a = C[Math.max(0, i - 1)], b = C[i], c = C[i + 1], d = C[Math.min(C.length - 1, i + 2)], n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step)); for (let j = 0; j < n; j++) { const t = j / n, q = m => .5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t); P.push([q(0), q(1), q(2)]); } } P.push(C[C.length - 1]);
  const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { P, S, len: S[S.length - 1] };
}
/* точка тела: u — от затылка (в клетках), f — угол от хребта через наш бок к брюху, o — над шкурой */
function wyBody(W, k, girth, twist) {
  const memo = new Map(), at = u => { let q = memo.get(u); if (!q) memo.set(u, q = cut(u)); return q; }, cut = u => { const s = clamp(u * k, 0, W.len - .01), S = W.S; let lo = 0, hi = S.length - 1; while (hi - lo > 1) { const m = lo + hi >> 1; if (S[m] <= s) lo = m; else hi = m; } const a = W.P[lo], b = W.P[hi], t = (s - S[lo]) / (S[hi] - S[lo] || 1), i0 = Math.max(0, lo - 2), i1 = Math.min(S.length - 1, hi + 2), dx = W.P[i0][0] - W.P[i1][0], dy = W.P[i0][1] - W.P[i1][1], l = Math.hypot(dx, dy) || 1; return { x: lerp(a[0], b[0], t), y: lerp(a[1], b[1], t), z: lerp(a[2], b[2], t), T: [dx / l, dy / l], N: [dy / l, -dx / l], r: girth(u), tw: twist ? twist(u) : 0 }; };
  const S = (u, f, o = 0) => { const q = at(u), g = f + q.tw, c = Math.cos(g), s = Math.sin(g), e = c * ((c > 0 ? q.r[0] : q.r[1]) + o) * k; return [q.x + q.N[0] * e, q.y + q.N[1] * e, q.z + s * (q.r[2] + o) * k]; }; S.at = at; S.len = W.len / k; return S;
}
/* тело от u0 до u1: шкура, щитки брюха, чешуя рядами, плавник по хребту. o.fin(u) — высота плавника, o.twist(u) — поворот вокруг своей оси.
   К хвосту чешуя мельчает вместе с толщиной */
const WYRING = [-24, -6, 14, 36, 60, 86, 112, 138, 164, 190].map(v => v * RAD), wyRows = (d, full) => { const r = []; for (let f = 98; f > (full ? -104 : -d * .6); f -= d) r.push(f); return r; };
function wyTrunk(c, S, u0, u1, o = {}) {
  const { k, M } = c, T = G.t, tw = o.twist || (() => 0), rows = [], U = [], V = o.v || 0, thick = u => S.at(u).r[2] / 6; u1 = Math.min(u1, S.len);
  for (let u = u0; u < u1; u += Math.max(.5, 1.7 * thick(u))) U.push(u); U.push(u1);
  for (const u of U) { const a = S.at(u), t = tw(u); rows.push({ c: [a.x, a.y, a.z], p: WYRING.map(f => S(u, f - t)) }); }
  const back = (i, j) => Math.abs(angOf((WYRING[j] + WYRING[Math.min(9, j + 1)]) / 2 - tw(U[i])));
  volHide(rows, (i, j) => { const f = back(i, j); return f > 108 * RAD ? M.b : f < 30 * RAD ? M.m : M.s; }, { open: true, v: V, tone: (i, j) => (hash2(i, j, 45) - .5) * .3 + (back(i, j) > 112 * RAD ? .5 : 0) });
  /* брюшные щитки */
  const bf = o.twist ? [108, 126, 146, 166, 186, 206, 226, 252] : [108, 126, 146, 166, 186]; for (let u = u0 + .6, pl = o.plate || 2; u < u1; u += Math.max(.8, pl * thick(u))) { const L = q => bf.map(f => S(u + q, f * RAD, .12)); volLine(L(0), M.b, (o.dark ?? 1) + V, 1.4); volLine(L(Math.max(1.05 / k, .34 * thick(u))), M.b, (o.hi ?? 4.8) + V, 1.2); }
  /* чешуя: ряды со сдвигом, край каждой пластины лежит на соседней */
  const X = []; for (let u = u0; u < u1; u += Math.max(1.1 / k, (o.scale || 2.5) * thick(u))) X.push(u); const df = (o.df || 24) * 1.04 * RAD, R0 = wyRows(o.df || 24, !!o.twist);
  for (let r = 0; r < R0.length; r++) for (let i = 0; i + 1 < X.length; i++) { const w = X[i + 1] - X[i], u = X[i] + (r & 1) * .5 * w; if (u > u1 - .4) continue; wyTile(S, u, R0[r] * RAD, w * 1.06, df, o.mat && o.mat(r, i) || (Math.abs(R0[r]) < 30 ? M.m : M.s), V + (hash2(i, r, 46) - .5) * .6, { lip: .7, h: thick(u) }); }
  /* плавник: шипы с перепонкой, волна бежит от головы */
  if (o.fin) { const Q = []; for (let u = Math.max(u0, 1.3); u < u1; u += Math.max(1, (o.step || 2.7) * thick(u))) { const h = o.fin(u); if (h < .3) { Q.push(null); continue; } const a = S.at(u), f = tw(u), c0 = Math.cos(f), s0 = Math.sin(f), w = c.stone ? 0 : Math.sin(T * 2.2 - u * .32) * .22, b = S(u, 0, -.4), dx = a.N[0] * c0, dy = a.N[1] * c0; Q.push([b, [b[0] + (dx * .82 - a.T[0] * (.62 + w)) * h * k, b[1] + (dy * .82 - a.T[1] * (.62 + w)) * h * k, b[2] + (s0 * h * .8 + w * 2) * k], thick(u)]); }
    for (let i = 0; i + 1 < Q.length; i++) { if (!Q[i] || !Q[i + 1]) continue; const [A, B] = Q[i], [D, E] = Q[i + 1], m = [lerp((B[0] + E[0]) / 2, (A[0] + D[0]) / 2, .34), lerp((B[1] + E[1]) / 2, (A[1] + D[1]) / 2, .34), (B[2] + E[2]) / 2], x = (p, q, t) => [0, 1, 2].map(j => lerp(p[j], q[j], t)), v = (i & 1 ? 2.6 : 3.1) + V; volPoly([x(A, B, .4), B, m, E, x(D, E, .4)], M.f, v + .5); volPoly([A, x(A, B, .4), x(D, E, .4), D], M.f, v - .8); }
    for (const q of Q) if (q) volBar([q[0][0], q[0][1], q[0][2] + .4 * k], [q[1][0], q[1][1], q[1][2] + .4 * k], .62 * k * q[2], .1 * k, M.s, { v: .4 + V }); }
}
