'use strict';
/* Белый волк, вожак стаи. Кости и движения те же, что у варгов (beast.js), но он почти вдвое крупнее, и поверх скелета
   натянута одна шкура: от хвоста до носа ни одного стыка. На хребте тёмное седло, горло и брюхо светлые; на шее —
   обрывок красной привязи, которой его когда-то держали, а в лопатке — чужая стрела */
const LO = {
  f: ramp('#23282b #3e474a #626d6e #87928e #adb4aa #cfd2c5 #ecebdf'), m: ramp('#15191c #2a3135 #465053 #657070 #87928d #abb3a9 #d0d3c6'), p: ramp('#30373a #555f61 #7f8a87 #a8b0a7 #cbcec1 #e5e4d7 #faf7ea'),
  s: ramp('#060607 #0f0e10 #1c1a1e #302d32 #4b464c #726a6e #a39a99'), v: ramp('#1a0809 #43181a #7c3231 #b45a50 #d98a78'), i: ramp('#1a1614 #3b322c #665a4e #938472 #c0b199 #e6dabf'),
};
const LJ = {}; for (const n in LO) LJ[n] = vmat(LO[n]); for (const n of ['f', 'm', 'p']) LJ[n + 't'] = vmat(Object.assign(LO[n].slice(), { thin: true })); LJ.fx = vmat(Object.assign(LO.f.slice(), { tex: seFur(LO.f, 23), fr: [0, 0, 1, 0, 0, 1] }));
/* бочка: [место на хребте, вверх, вниз, вбок]. Подтянутый живот, глубокая грудь, широкая шея */
const LOBODY = [[-.42, 1, 1.8, 1.4], [-.35, 3.4, 4, 3.2], [-.2, 5.3, 6, 4.9], [.02, 6.1, 6.7, 5.6], [.26, 5.9, 5.7, 5.3], [.48, 6.2, 5.6, 5.4], [.72, 7.7, 7.7, 6.4], [.98, 8.7, 9.3, 7], [1.26, 8.7, 9.2, 7.1], [1.6, 7.6, 7.7, 6.5], [2, 6, 6, 5.4]];
/* череп: [вперёд, вверх, вниз, вбок]. Лоб обрывается к переносью уступом, под ним по сторонам сидят глаза */
const LOHEAD = [[-7.8, 4.4, 4.8, 4.2], [-5.2, 6.6, 6, 6], [-2.4, 7.2, 6, 6.6], [.2, 6.9, 5.7, 6.4], [2, 5.7, 5.3, 5.7], [3.5, 3.9, 4.8, 4.6], [5.2, 2.9, 4, 3.7], [7.6, 2.5, 3.4, 3.1], [10.2, 2.2, 2.9, 2.8], [12.4, 1.8, 2.3, 2.3]];

/* клок шерсти: широкий, мягкий, без резкой тени на соседей */
function loTuft(q, d, l, r, m, v, z1 = 0) {
  const n = Math.hypot(d[0], d[1]) || 1, x = d[0] / n * l, y = d[1] / n * l, a = [q[0] + x * .5, q[1] + y * .5, q[2] + z1 * .6], e = [a[0] + (x - y * .16) * .5, a[1] + (y + x * .16) * .5, q[2] + z1]; for (const o of [a, e]) if (o[1] > SEFLOOR - r * .4) { o[0] -= (o[1] - SEFLOOR + r * .4) * .8; o[1] = SEFLOOR - r * .4; } if (q[1] > SEFLOOR - r) q = [q[0], SEFLOOR - r, q[2]];
  volStrand(q, a, r, r * .92, m, v, LOSOFT); volStrand(a, e, r * .92, r * .1, m, v + .2, LOSOFT);
}
const LOSOFT = { u: .1, d: .5, hi: 3.9, lo: 3.05 };
/* нога: бедро и лопатка начинаются внутри бока; лапа широкая, три пальца с когтями */
function loLeg(c, n, back, far) {
  const { X, Y, p, k, hip: [hx, hy], chest: [cx, cy] } = c, jx = back ? hx + (far ? 2.4 : -1) * k : cx + (far ? 2.4 : -1) * k, jy = back ? hy + 1.6 * k : cy + 3.4 * k, x0 = (back ? -15 + (far ? 4 : 0) : 7 + (far ? 5 : 0)) * k, pt = p[n + 'p'], l1 = (back ? 8.4 : 7.8) * k, l2 = (back ? 8 : 7.4) * k, m = (back ? 5 : 3.8) * k, al = back ? .42 + pt * .55 : .12 + pt * .7;
  let fx = X + x0 + p[n + 'x'] * k + (p.sub || 0), fy = Y - 1 + p[n + 'y'] * k; if (p.tread && p[n + 'y'] > -1) fy += p.tread(fx - X); const ox = -Math.sin(al) * m, ay = -Math.cos(al) * m, R = (l1 + l2) * .985, dy = fy + ay - jy, h = Math.sqrt(Math.max(1, R * R - dy * dy)); fx = clamp(fx + ox, jx - h, jx + h) - ox;
  const kx = fx + ox, ky = fy + ay, e = bones(jx, jy, kx, ky, l1, l2, back ? -1 : 1, (back ? 4.8 : 3.6) * k), z = (far ? -4 : back ? 3.6 : 4.2) * k, v = far ? -1.5 : 0, P = [[back ? hx + .8 * k : cx - .6 * k, back ? hy - 2.8 * k : cy - 3.4 * k, z - .5 * k], [jx, jy, z], [e[0], e[1], z + .5 * k], [kx, ky, z], [fx, fy - 1.2 * k, z]];
  const prof = back ? [[0, 4.6, 4.4, 2.2], [.5, 5.9, 5.3, 3.5], [1, 5.9, 5.2, 4], [1.45, 4.7, 4.3, 3.5], [1.9, 3.2, 3, 2.7], [2.4, 2.1, 2.2, 2.1], [3, 1.6, 2.3, 1.8], [3.5, 1.5, 1.6, 1.6], [4, 1.9, 1.8, 1.8]] : [[0, 4.4, 4.4, 2.2], [.5, 5.2, 5, 3.2], [1, 4.6, 4.2, 3.6], [1.5, 3.6, 3.2, 3.1], [2, 2.7, 2.7, 2.6], [2.5, 2.3, 2.2, 2.3], [3, 2, 1.9, 2.1], [3.5, 1.7, 1.7, 1.8], [4, 2.1, 1.9, 2.1]];
  volHide(seFlat(pathRings(P, prof, k, { seed: n.charCodeAt(1) * 5 + (back ? 2 : 7) }), Y + 1), i => i > 5 ? LJ.p : LJ.f, { open: true, v, tone: (i, j) => (hash2(i, j, 33) - .5) * .4 });
  /* лапа: подошва и три пальца */
  const a = clamp(pt, -.5, 2) * 38 * RAD, cs = Math.cos(a), sn = Math.sin(a), gr = Y - 1 + (p.tread ? p.tread(fx - X) : 0) + k, q = (u, w, d = 0) => [fx + (u * cs - w * sn) * k, Math.min(gr, fy + (u * sn + w * cs) * k), z + d * k];
  volSlab([q(-2, -1.9), q(1.4, -2.2), q(2.9, .2), q(2.8, 1), q(-2.1, 1)], z - .6 * k, 1.7 * k, .8 * k, LJ.f, { v: v + .3 });
  for (const [u, d, w] of [[2.6, -1, -.5], [2.9, 1.1, .1], [1.2, 2.2, .5]]) { volBar(q(u - 1.7, -.5, d), q(u + .5, 0, d), 1.25 * k, .95 * k, LJ.p, { v: v + w, top: .5 }); volStrand(q(u + 1, .1, d + .3), q(u + 2.3, .9, d + .2), .48 * k, .12 * k, LJ.s, v + 1.4); }
  if (!far) for (let i = 0; i < (back ? 6 : 4); i++) { const u = back ? .8 + i * .24 : 1.2 + i * .34, [o, tx, ty] = onPath(P, u), r = (back ? 5 - i * .5 : 3.3 - i * .3) * k, h = hash2(i, back ? 3 : 4, 27); loTuft([o[0] - ty * r * .82, o[1] + tx * r * .82, o[2] + k], [tx * .7 - ty * .55 - c.lag * .05, ty * .7 + tx * .55 + .5], (back ? 3.6 : 2.6) * (.8 + h * .45) * k, 1.35 * k, h > .55 ? LJ.pt : LJ.ft, -.5 + (h - .5) * .8); }
  c[(back ? 'h' : 'f') + (far ? 2 : 1)] = P; return [fx, fy];
}
/* хвост: начинается внутри крупа, дальше пушистая труба по звеньям цепи, снизу бахрома */
function loTail(c, root) {
  const { k, sim, at } = c; if (!sim || !sim.tail) return; const q = hangFrom(sim.tail, root), n = q.length - 1, A = at(-.12), P = [[A.x + A.N[0] * 2 * k, A.y + A.N[1] * 2 * k, 1.6 * k], ...q.map((o, i) => [o.x, Math.min(o.y, c.Y - 1), (1.2 - i * .1) * k])], m = P.length - 1;
  volHide(seFlat(pathRings(P, [[0, 3, 3.4, 3], [.6, 3.1, 3.3, 3.3], [1, 2.9, 3, 3], [1.5, 3.2, 3.4, 3.1], [2.3, 4, 4.5, 3.8], [3.2, 4.4, 5.1, 4.1], [4.1, 4, 4.7, 3.6], [5, 2.7, 3.4, 2.6], [5.6, 1.5, 1.8, 1.5], [m, .3, .3, .3]], k, { seed: 14, jag: .05 }), c.Y + 1), (i, j) => i > 6 ? LJ.m : j < 2 ? LJ.m : j > 3 ? LJ.p : LJ.f, { open: true, tone: (i, j) => (hash2(i, j, 34) - .5) * .4 });
  for (const [g, mt, len, v, u0] of [[1, LJ.pt, 4.6, -.7, 1.5], [.55, LJ.ft, 4, -.1, 1.8], [-.6, LJ.mt, 3.4, .1, 1.6]]) for (let i = 0; i < 6; i++) { const h = hash2(i, len * 10, 28), u = u0 + i * (m - u0 - .5) / 5.4, [o, tx, ty] = onPath(P, u), r = [3, 3, 3.6, 4.8, 4.8, 3.4, 1.6][clamp(Math.round(u), 0, 6)] * .84 * k; loTuft([o[0] - ty * r * g, o[1] + tx * r * g, o[2] + (g === 1 ? 1 : 3.4) * k], [tx * 1.2 - ty * Math.sign(g) * .5, ty * 1.2 + tx * Math.sign(g) * .5], len * (.8 + h * .4) * k, 1.9 * k, mt, v + (h - .5) * .7); }
  const e = P[m], d = P[m - 1]; for (let i = 0; i < 3; i++) loTuft([d[0] + (e[0] - d[0]) * (.1 + i * .16), d[1] + (e[1] - d[1]) * (.1 + i * .16), d[2] + (2 - i * .3) * k], [e[0] - d[0] + (i - 1) * .9 * k, e[1] - d[1] + Math.abs(i - 1) * k * .3], (5 + (i & 1)) * k, 1.9 * k, LJ.mt, .5 - i * .4);
}
/* шерсть крупными клоками: гребень по хребту, воротник на шее и груди, подшёрсток. Каждый ряд накрывает корни следующего */
function loCoat(c) {
  const { at, k, lag, hk } = c, wind = i => Math.sin(G.t * 1.9 + i * .9) * .08;
  for (const [th, t0, t1, n, l0, m, v] of [[150, .86, 1.5, 4, 5, LJ.pt, -1.4], [126, .8, 1.56, 5, 5.6, LJ.pt, -.8], [100, .76, 1.6, 6, 5.8, LJ.pt, -.3], [74, .76, 1.64, 6, 5.6, LJ.ft, .1], [50, .8, 1.66, 6, 5, LJ.ft, .5]]) for (let i = 0; i < n; i++) {
    const h = hash2(i, th, 26), t = lerp(t0, t1, (i + .3 + h * .3) / n), S = at(t), q = S.p(th * RAD, 1), s = Math.sin(th * RAD), e = (.42 + s * .4 + (th > 110 ? .35 : 0)) * (1 - hk * .2);
    loTuft([q[0], q[1], q[2] + .5 * k], [-S.N[0] * e - S.T[0] * (.7 + lag * .05), -S.N[1] * e - S.T[1] * .7 + .22 + wind(i) * .5], l0 * (.85 + h * .35) * k, 2.5 * k, m, v + (h - .5) * .7 + i * .06, .6 * k);
  }
  for (const [th, z, n, t0, t1, len, r, v] of [[-8, -1.6, 12, .02, 1.72, 1.1, 1.9, -.9], [16, 1.2, 13, -.06, 1.74, .9, 1.9, .2]]) for (let i = 0; i < n; i++) {
    const h = hash2(i, th + 50, 23), t = lerp(t0, t1, (i + h * .4) / n), S = at(t), q = S.p(th * RAD, .92), l = (2.2 + 3.4 * smooth(clamp(t / 1.1, 0, 1))) * len * (.8 + h * .4) * (1 + .5 * hk) * k, w = .3 + .8 * hk - lag * .05 + wind(i), g = 1 - .45 * hk + lag * .05;
    loTuft([q[0], q[1], q[2] + z * k], [S.N[0] * w - S.T[0] * g, S.N[1] * w - S.T[1] * g], l, r * k, WARG[c.look].tuft??LJ.mt, v + (h - .5) * .8, z * .3 * k);
  }
  for (let i = 0; i < 6; i++) { const h = hash2(i, 4, 29), t = lerp(.22, .86, (i + h * .4) / 6), S = at(t), q = S.p(144 * RAD, .97); loTuft([q[0], q[1], q[2] + 1 * k], [-.7 - lag * .06, .8 + wind(i)], (1.6 + 2 * smooth(t)) * (.85 + h * .3) * k, 1.8 * k, LJ.pt, -1.1 + (h - .5) * .5); }
}
/* обрывок привязи: красная плетёная лента с бляхами и куском цепи */
function loLeash(c) {
  const { at, k, lag, sim } = c, S = [at(1.5), at(1.62)], th = [-20, 2, 24, 46, 68, 90, 112, 132, 150], row = S.map((s, i) => th.map(a => { const q = s.p(a * RAD, a > 120 ? 1.06 : 1.12); return [q[0], q[1], q[2] + 2.2 * k]; })), up = row.map(L => L.map((q, i) => [q[0], q[1], q[2]])); volHide([{ c: [S[0].x, S[0].y, -k], p: up[0].map(q => [q[0], q[1], q[2] - k]) }, { c: [S[0].x, S[0].y, -k], p: up[0] }, { c: [S[1].x, S[1].y, -k], p: up[1] }, { c: [S[1].x, S[1].y, -k], p: up[1].map(q => [q[0], q[1], q[2] - k]) }], WARG[c.look].leash??SJ.r, { open: true, v: .3 });
  for (const j of [2, 4]) { const a = row[0][j], b = row[1][j], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2] + .8 * k], R = 1.35 * k, q = Array.from({ length: 8 }, (_, i) => [m[0] + Math.cos(i / 8 * TAU) * R, m[1] + Math.sin(i / 8 * TAU) * R]); volSlab(q, m[2], .9 * k, .5 * k, SJ.g, { v: .2 }); }
  const e = [(row[0][6][0] + row[1][6][0]) / 2, (row[0][6][1] + row[1][6][1]) / 2]; c.collar = e; if (!sim || !sim.chain) return; const q = hangFrom(sim.chain, e), Z = row[0][6][2] + 1.2 * k;
  for (let i = 1; i < q.length; i++) { const a = q[i - 1], b = q[i], x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l; if (i & 1) { const L = 1.75 * k, W = 1.15 * k, o = Array.from({ length: 8 }, (_, j) => { const t = j / 8 * TAU; return [x + ux * Math.cos(t) * L - uy * Math.sin(t) * W, y + uy * Math.cos(t) * L + ux * Math.sin(t) * W, Z]; }); for (let j = 0; j < 8; j++) volBar(o[j], o[(j + 1) % 8], .5 * k, .5 * k, LJ.i, { v: .5 }); } else volBar([x - ux * 1.7 * k, y - uy * 1.7 * k, Z + .4 * k], [x + ux * 1.7 * k, y + uy * 1.7 * k, Z + .4 * k], .55 * k, .55 * k, LJ.i, { v: .9 }); }
}
/* обломок рогатины в лопатке: качается вместе с телом */
function loShaft(c) {
  const { at, k, lag } = c, S = at(.74), q = S.p(22 * RAD, .84), w = (-124 - lag * 1.6 + Math.sin(G.t * 2.1) * 1.2) * RAD, x = Math.cos(w), y = Math.sin(w), P = (u, v = 0, z = 0) => [q[0] + x * u * k - y * v * k, q[1] + y * u * k + x * v * k, q[2] + (2 + z) * k];
  volBar(P(0), P(9.4), .8 * k, .8 * k, SJ.w, { v: .5 }); volStrand(P(9, .3, .2), P(11.6, .5, .2), .5 * k, .1, SJ.w, 1.2); volStrand(P(9, -.3, .2), P(10.3, -.5, .2), .5 * k, .1, SJ.w, -.2); volBar(P(4.6, 0, .3), P(6, 0, .3), 1.05 * k, 1.05 * k, SJ.r, { v: -.2 });
}
/* голова: лоб, переносье и морда — одна оболочка, челюсть на петле, щёки в густой шерсти. В покое она чуть повёрнута к нам,
   а когда пасть раскрывается, уходит в чистый профиль; дальний глаз всё это время честно спрятан за переносьем */
function loHead(c) {
  const { p, k, lag, G: [gx, gy] } = c, hd = p.hd * RAD, hc = Math.cos(hd), hs = Math.sin(hd), yaw = (LOTURN.a + Math.sin(G.t * .7) * 2.5 - LOTURN.b * smooth(clamp(p.jaw * 1.6 - .16, 0, 1))) * RAD, cy = Math.cos(yaw), sy = Math.sin(yaw), S = LJ.s, open = (p.lid ?? 1) >= .3, jaw = clamp(p.jaw, 0, 1) * 34, snarl = clamp(Math.max(p.jaw * 1.4, p.hk), 0, 1);
  const at = c.pt = (u, v, z = 0) => [gx + (u * hc - v * hs) * k, gy + (u * hs + v * hc) * k, z * k], H = (a, h, s) => at(a * cy - s * sy, -h, a * sy + s * cy), D = (a, h, s) => { const u = a * cy - s * sy; return [u * hc + h * hs - lag * .05, u * hs - h * hc]; }, skin = volSkin(H, LOHEAD, SESEC), ON = (L, m, v, e, d) => volPoly(L.map(([a, q]) => skin(a, q * d, e)), m, v);
  const ring = ([a, up, dn, w]) => ({ c: H(a, 0, 0), p: SESEC.map(([s, h]) => H(a, h * (h > 0 ? up : dn), s * w)) }), lift = (a, z) => [a[0], a[1], a[2] + z * k];
  volHide(LOHEAD.map(ring), (i, j) => j === 0 || j === 10 ? i > 4 ? LJ.f : LJ.m : j === 1 || j === 9 ? i < 4 ? LJ.f : LJ.p : LJ.p, { tone: (i, j) => (hash2(i, j, 35) - .5) * .4 });
  /* тёмный клин сходится со лба на переносье */
  volPoly([[-1, -1], [-1, 1], [1.6, .9], [3.4, .42], [5, .2], [5, -.2], [3.4, -.42], [1.6, -.9]].map(([a, q]) => skin(a, q, .22)), LJ.m, 2.9);
  /* мочка носа */
  { const q = [[12, 2.1, .5, 2.1], [12.9, 2.5, .9, 2.4], [13.9, 2.1, .8, 1.9], [14.4, 1.1, .3, .8]].map(ring); volHide(q, S, { v: -.1 }); volLine([H(13.4, 2.5, 1.2), H(13.6, 2.4, -.8)], S, 5.2, 3); for (const d of [1, -1]) { const n = H(14.1, 1.1, 1.5 * d); volLine([n, [n[0], n[1] + 1, n[2]]], S, .3, 1.6); } }
  /* челюсть */
  const ja = jaw * RAD, jc = Math.cos(ja), js = Math.sin(ja), JP = (d, h, s) => { const x = d + 3, y = h + 2.6; return H(-3 + x * jc + y * js, -2.6 - x * js + y * jc, s); }, jr = ([d, up, dn, w]) => ({ c: JP(d, (up + dn) / 2, 0), p: SESEC.map(([s, h]) => JP(d, (up + dn) / 2 + h * (up - dn) / 2, s * w)) });
  volHide([[-5.4, -1.6, -6, 4.6], [-1.4, -2.4, -6.6, 4.9], [2.4, -3, -6.1, 4], [6, -3, -5.6, 3.2], [9.4, -2.7, -5, 2.6], [11.4, -2.5, -4.2, 1.9], [12.2, -2.5, -3.4, 1]].map(jr), LJ.p, { v: -.7, tone: (i, j) => (hash2(i, j, 36) - .5) * .4 });
  const fang = (a, b, r, v = 3.8) => volStrand(lift(a, .7), lift(b, .5), r * k, .1, SJ.t, v - 4);
  if (jaw > 4) {
    volPoly([H(.6, -2.6, 4.4), H(5, -3, 3.6), H(11.6, -2.2, 2.2), JP(11, -2.7, 1.8), JP(6, -3.1, 3.1), JP(.6, -2.7, 4.4)], LJ.v, 1); volStrand(JP(1.6, -2.5, 2.4), JP(9.8 + p.jaw, -2.1 + jaw * .02, 1.8), 1.35 * k, .85 * k, LJ.v, -.7);
    volLine([H(.4, -3.1, 4.9), H(3.4, -3.5, 4.4), H(6.6, -3.1, 3.5), H(9.8, -2.7, 3), H(12.2, -2.1, 2.3)].map(a => lift(a, .8)), S, 1.6, 3);
    for (const d of [1, -1]) { for (let i = 0; i < 4; i++) { const a = 2.8 + i * 1.8, w = lerp(4, 3.1, i / 3) * d; fang(H(a, -3.1, w), H(a + .2, -4.6, w), .62, 3.4); fang(JP(a + .7, -2.9, w - .4 * d), JP(a + .6, -1.6, w - .4 * d), .6, 3); } fang(H(10.4, -2.6, 2.8 * d), H(9.9, -6.1, 2.9 * d), .95); fang(H(11.9, -2.2, 1.8 * d), H(11.9, -3.6, 1.8 * d), .5, 3.4); fang(JP(10.7, -2.7, 2.1 * d), JP(11.2, .3, 2.2 * d), .85, 3.4); }
  } else { for (const L of [[[2.6, -3.6, 4.8], [5, -3.3, 4], [7.6, -2.9, 3.4], [10.4, -2.4, 3], [12.4, -1.9, 2.4], [13.3, -1.5, .9]], [[13.3, -1.5, -.6], [12.4, -1.9, -2.4], [10.4, -2.4, -3]]]) { const q = L.map(a => H(...a)); volLine(q, S, 1.3, 2.4); volLine(q.map(a => [a[0], a[1] + 1, a[2]]), LJ.p, 3.1, 1.6); } for (const d of [1, -1]) fang(H(10.6, -2.4, 3 * d), H(10.3, -4.4, 3 * d), .7, 3.7); }
  /* складки оскала через переносье */
  if (snarl > .35) for (const a of [6.6, 8.2, 9.8]) volLine([-1.8, -.9, 0, .9, 1.8].map(q => skin(a + Math.abs(q) * .5, q, .3)), LJ.p, 2.5, 1.2);
  /* глаза: тёмные раскосые глазницы по обе стороны переносья; светлые брови хмурятся тем ниже, чем злее */
  const br = snarl * .34; for (const d of [-1, 1]) {
    ON([[.1, 1.9], [.7, 1.1], [2.4, .92], [4, 1.14], [5.2, 1.7], [4.6, 2.24], [3, 2.5], [1.2, 2.5]], S, 1.5, .62, d); volLine([skin(4.9, 1.8 * d, .4), skin(7, 2.05 * d, .3)], S, 2.2, 1.2);
    if (open) { const e = skin(2.75, 1.78 * d, .8), a = skin(1.9, 1.78 * d, .8), z = skin(3.7, 1.78 * d, .8); if (d > 0) c.eyes.push([e[0], e[1], clamp(Math.round(Math.hypot(z[0] - a[0], z[1] - a[1])), 2, 3), 3, e[2], WARG[c.look].eyeHex??hex('#ff9a3a')]); } else volLine([skin(.7, 1.9 * d, .6), skin(2.7, 2.15 * d, .6), skin(4.6, 1.8 * d, .6)], LJ.p, 3.4, 2);
    ON([[-2, 1.3], [0, .66], [2.2, .5], [4.4, .7 + br], [5.2, 1.04 + br], [3.6, .96 + br], [2, .86], [.2, 1.04]], LJ.p, 4.8, .8, d); }
  /* щёки и горло: густая шерсть закрывает стык с шеей */
  for (const [a, q, l, m, t] of [[-5.8, 1.3, 4.6, LJ.mt, .3], [-5.6, 2, 5.4, LJ.ft, -.1], [-5, 2.8, 6, LJ.ft, -.5], [-3.8, 3.8, 5.6, LJ.pt, -1.1], [-3.4, 2.2, 5, LJ.pt, -.2], [-2.2, 3, 5.4, LJ.pt, .1], [-.6, 4, 4.6, LJ.pt, -.9], [1, 3.4, 3.6, LJ.pt, -.3]]) { const o = D(-1, -.42, .1); loTuft(skin(a, q, .6), [o[0], o[1] + .15], l * k, 2.3 * k, m, t, .8 * k); }
  /* уши: полые, стоят торчком и смотрят вперёд, на оскале прижаты назад; у ближнего вырван край */
  for (const d of [-1, 1]) { const t = .14 + p.ear * 1.2 - Math.sin(G.t * 1.6 + d) * .03, st = Math.sin(t), ct = Math.cos(t), l = d > 0 ? 7.6 : 7.2, ps = 20 * RAD, cp = Math.cos(ps), sp = Math.sin(ps), q = (r, w, n) => H(-2.6 - st * r - d * sp * w + cp * ct * n, 5.2 + ct * r + st * cp * n, d * 4 + d * .24 * r + cp * w + d * sp * n), W = [[-1.6, 2.8], [1.4, 3], [l * .42, 2.6], [l * .66, 1.8], [l * .86, .84], [l, .1]], nib = i => d > 0 && i === 3 ? .35 : 1;
    volHide(W.map(([r, w], i) => ({ c: q(r, 0, -.3 * w), p: Array.from({ length: 8 }, (_, j) => { const a = j / 8 * TAU, x = Math.cos(a); return q(r, x * w * (x < 0 ? nib(i) : 1), (Math.sin(a) - .5) * w * .5); }) })), LJ.f, { v: d > 0 ? .5 : -.6 });
    if (p.ear < .75) { volPoly([[.2, -.62], [l * .3, -.7], [l * .6, -.5 * nib(3)], [l * .84, 0], [l * .6, .5], [l * .3, .7], [.2, .62]].map(([r, w]) => { let i = 0; while (i < 4 && W[i + 1][0] < r) i++; const R = lerp(W[i][1], W[i + 1][1], (r - W[i][0]) / (W[i + 1][0] - W[i][0])); return q(r, w * R, .34 * R); }), LJ.v, 1.4); for (let i = 0; i < 3; i++) { const o = D(-st * .9 + .15, ct, d * (.1 + i * .1)); loTuft(q(-.3 + i * .5, -1 + i * .9, 1.1), o, (3.2 - i * .3) * k, .85 * k, LJ.pt, -.2 + i * .3); } } }
  for (let i = 0; i < 5; i++) { const h = hash2(i, 6, 37); loTuft(skin(-3.4 + i * 1.3, (i % 3 - 1) * .7, .5), D(-1, .3 + h * .25, .15), (2.8 + h) * k, 1.6 * k, LJ.mt, .5 + (h - .5) * .8, .6 * k); }
}
const LOTURN = { a: 24, b: 12 };
/* нижняя точка головы с учётом раскрытой пасти: морда не уходит под землю */
function loLow(p) { const a = p.hd * RAD, s = Math.sin(a), c = Math.cos(a), j = clamp(p.jaw, 0, 1) * 34 * RAD, js = Math.sin(j), jc = Math.cos(j); let m = -99; for (const [u, v] of [[11.6, 2.2], [4, 5]]) m = Math.max(m, u * s + v * c); for (const [u, v] of [[10, 5], [3, 6.4]]) { const x = u + 2.7, y = v - 2.6; m = Math.max(m, (-2.7 + x * jc - y * js) * s + (2.6 + x * js + y * jc) * c); } return m; }
let _loTmp = null;
function drawLord(b, X, Y, p, look, sim) {
  const k = WARG[look].k;
  if (p.rot) { /* в полёте тело чуть заваливается: рисуется прямо, потом поворачивается целиком */
    const a = p.rot * RAD, cs = Math.cos(a), sn = Math.sin(a), oy = Y - 15 * k, F = (x, y) => [X + (x - X) * cs - (y - oy) * sn, oy + (x - X) * sn + (y - oy) * cs], B = o => ({ x: X + (o.x - X) * cs + (o.y - oy) * sn, y: oy - (o.x - X) * sn + (o.y - oy) * cs }), T = _loTmp && _loTmp.w === b.w && _loTmp.h === b.h ? _loTmp.clear() : _loTmp = new Buf(b.w, b.h), s = {}; for (const n in sim) s[n] = sim[n] && sim[n].map(B); const m = drawLord(T, X, Y, { ...p, rot: 0, tread: null }, look, s); b.blitRot(T, X, oy, X, oy, a); for (const n of ['head', 'tip', 'root', 'collar', 'body', 'chest', 'hip']) m[n] = F(...m[n]); m.eyes = []; return m;
  }
  const hx = X + (-13 + p.px) * k, hy = Y + (-17 + p.py) * k, cx = X + (8 + p.cx) * k, cy = Y + (-19 + p.cy) * k, my = (hy + cy) / 2 + (1.2 - p.arch * 6) * k, na = (-30 + p.na) * RAD, nl = (11.5 + p.nl) * k, nx = cx + 4 * k, ny = cy - 3 * k, gx = nx + Math.cos(na) * nl, gy = Math.min(ny + Math.sin(na) * nl, Y - 1 - loLow(p) * k);
  const at = spineAt([hx, hy], my, [cx, cy], [nx, ny], [gx, gy], LOBODY, k), c = { b, X, Y, p, k, look, at, lag: p.lag || 0, hk: p.hk || 0, eyes: [], hip: [hx, hy], chest: [cx, cy], G: [gx, gy], sim }; SEFLOOR = Y - 1; volBegin(b);
  const Z = [loLeg(c, 'h2', true, true), loLeg(c, 'f2', false, true)], S0 = at(-.38), root = [S0.x - S0.T[0] * k, S0.y - S0.N[1] * -1.2 * k]; loTail(c, root); { const m = at(.5); VMAT[LJ.fx].fr = [m.x, m.y, m.T[0], m.T[1], -m.T[1], m.T[0]]; }
  volHide(seFlat(LOBODY.map(q => { const S = at(q[0]); return { c: [S.x, S.y, -k], p: SEANG.map(a => S.p(a)) }; }), Y + 1), (i, j) => j < 2 ? LJ.m : j > 5 ? LJ.p : LJ.fx, { open: true, tone: (i, j) => (hash2(i, j, 38) - .5) * .5 });
  Z.push(loLeg(c, 'h1', true, false), loLeg(c, 'f1', false, false)); loCoat(c); if (look==='white') loShaft(c); loLeash(c); loHead(c); volLight({ gap: 4 }); volPut(b);
  const eyes = volEyes(b, c.eyes, 1.1 * k, p.face);
  return { eyes, head: [gx, gy], tip: c.pt(12, 1), root, collar: c.collar, feet: Z, body: [(hx + cx) / 2, my], chest: [cx, cy], hip: [hx, hy] };
}
