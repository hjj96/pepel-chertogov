'use strict';
/* Сэхримнир: одна шкура от крупа до рыла. Кости и движения те же, что у всех вепрей (deeds.js), а поверх натянута цельная
   оболочка: бедро и лопатка вырастают из бока, горб уходит в шею, стык шеи с головой закрывает грива. На бедре —
   ритуальная спираль, как на камнях круга. Когда он встаёт из углей, она тлеет, шкура идёт трещинами, а бок прогорел до рёбер */
const SR = {
  f: ramp('#120d0c #241915 #3c2b23 #5a4433 #7b5f46 #9e805e #c4a67f'), m: ramp('#0b090a #181213 #2c2121 #463532 #665148 #8d7564'), p: ramp('#241b17 #42332a #655242 #8c745b #b39b7b #d6c1a0'),
  s: ramp('#1c0f0e #35211e #553833 #7a5449 #9f7665 #c59f8a'), t: ramp('#2a2118 #5f5039 #95825e #c6b389 #e9dcb6 #fdf8e4'), h: ramp('#0a0807 #17110e #291f19 #43352a #65513f #8b735a'),
  y: ramp('#4e4029 #857148 #b9a26d #e2cf9a'), k: ramp('#050405 #0e0a0b #1a1314'), v: ramp('#180709 #3a1012 #641f1c #8f3a2e #b45a45'), w: ramp('#1c130c #3a291a #5c432a #80603e #a68459 #c9a97c'),
  b: ramp('#160d0a #3a261b #6e4f38 #a2805a #d0b083 #efdcb0'),
  f2: ramp('#0b0808 #171110 #291b18 #42291f #65402d #8f5f3e #ba895b'), m2: ramp('#070506 #120c0c #241513 #40231b #6b3a25 #a05c33'), p2: ramp('#150e0d #2c1d19 #493126 #6d4d3a #95704f #bd9670'),
};
const SJ = {}; { const lit = (r, o) => vmat(Object.assign(ramp(r), { lit: true }, o)); for (const n in SR) SJ[n] = vmat(SR[n]); SJ.g = vmat(ramp('#21140a #472c11 #78511f #a87c33 #d1aa52 #f1d68c #fff5c8')); SJ.r = vmat(ramp('#1f0a0a #45130f #74221a #a33a2a #c9604a')); SJ.e = lit('#3a0f08 #7a1f0c #c23a10 #f5821f #ffc24a #fff1b8'); }
/* короткая шерсть: редкие пряди, все легли назад и вниз */
const seFur = (r, seed) => volMap(240, 140, [r], (b, c) => { for (let i = 0; i < 230; i++) { const x = hash2(i, 1, seed) * 240, y = hash2(i, 2, seed) * 140, l = 4 + hash2(i, 3, seed) * 7, u = hash2(i, 4, seed) > .55, m = c(0, u ? .7 : -.8); b.line(x, y, x - l, y + l * .5, m); if (l > 7) b.line(x - 1, y + 1, x - l * .7, y + l * .4 + 1, m); } });
SJ.fx = vmat(Object.assign(SR.f.slice(), { tex: seFur(SR.f, 5), fr: [0, 0, 1, 0, 0, 1] })); SJ.fx2 = vmat(Object.assign(SR.f2.slice(), { tex: seFur(SR.f2, 5), fr: [0, 0, 1, 0, 0, 1] }));
/* бочка: [место на хребте (0 — таз, 1 — лопатки, 2 — затылок), вверх, вниз, вбок] в долях k */
const SEBODY = [[-.44, 1.6, 2.4, 1.8], [-.36, 4.2, 5, 4], [-.2, 6.3, 7.2, 5.8], [.04, 7.2, 7.8, 6.8], [.3, 7.5, 8, 7.2], [.56, 8.7, 8.4, 7.6], [.8, 10.8, 9, 8], [1, 12.3, 9.6, 8.2], [1.3, 11.8, 9.8, 7.9], [1.62, 9.6, 8.6, 7], [2, 7.6, 7.2, 6]];
const SEANG = [-16, 10, 34, 58, 82, 106, 130, 156, 188].map(v => v * RAD);

/* хребет зверя: дуга от таза до лопаток, дальше шея. at(t): t = 0 — таз, 1 — лопатки, 2 — затылок; .p(угол, доля) — точка на шкуре */
function spineAt([hx, hy], my, [cx, cy], [nx, ny], [gx, gy], body, k) {
  const prof = t => { let i = 0; while (i < body.length - 2 && t > body[i + 1][0]) i++; const A = body[i], B = body[i + 1], u = clamp((t - A[0]) / (B[0] - A[0]), 0, 1); return [lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)]; };
  return t => { let x, y, dx, dy; if (t <= 1) { const s = Math.max(0, t), u = 1 - s; dx = cx - hx; dy = 2 * u * (my - hy) + 2 * s * (cy - my); x = lerp(hx, cx, t); y = u * u * hy + 2 * u * s * my + s * s * cy + (t < 0 ? dy * t : 0); } else { const s = t - 1, u = 1 - s; dx = 2 * u * (nx - cx) + 2 * s * (gx - nx); dy = 2 * u * (ny - cy) + 2 * s * (gy - ny); x = u * u * cx + 2 * u * s * nx + s * s * gx; y = u * u * cy + 2 * u * s * ny + s * s * gy; } const l = Math.hypot(dx, dy) || 1, T = [dx / l, dy / l], N = [T[1], -T[0]], r = prof(t); return { x, y, T, N, p: (a, o = 1) => { const q = Math.cos(a), e = q * (q > 0 ? r[0] : r[1]) * k * o; return [x + N[0] * e, y + N[1] * e, Math.sin(a) * r[2] * k * o]; } }; };
}
/* лёжа туша приминается о землю */
const seFlat = (R, y) => { for (const r of R) for (const q of r.p) if (q[1] > y) q[1] = y; return R; };
/* нога: лопатка или окорок начинаются внутри бока, поэтому шва нет; копыто раздвоено */
function seLeg(c, n, back, far) {
  const { X, Y, p, k, M, hip: [hx, hy], chest: [cx, cy] } = c, jx = back ? hx + (far ? 2 : -1) * k : cx + (far ? 2 : -1.4) * k, jy = back ? hy + 1.6 * k : cy + 5 * k, x0 = (back ? -14 + (far ? 4 : 0) : 5.6 + (far ? 4.6 : 0)) * k, pt = p[n + 'p'], l1 = (back ? 7 : 6.6) * k, l2 = (back ? 6.4 : 5.8) * k, m = (back ? 3.6 : 3) * k, al = back ? .34 + pt * .55 : .08 + pt * .7;
  let fx = X + x0 + p[n + 'x'] * k + (p.sub || 0), fy = Y - 1 + p[n + 'y'] * k; if (p.tread && p[n + 'y'] > -1) fy += p.tread(fx - X); const ox = -Math.sin(al) * m, ay = -Math.cos(al) * m, R = (l1 + l2) * .985, dy = fy + ay - jy, h = Math.sqrt(Math.max(1, R * R - dy * dy)); fx = clamp(fx + ox, jx - h, jx + h) - ox;
  const kx = fx + ox, ky = fy + ay, e = bones(jx, jy, kx, ky, l1, l2, back ? -1 : 1, (back ? 3.6 : 2.6) * k), z = (far ? -4.6 : back ? 4.4 : 5) * k, v = far ? -1.35 : 0, P = [[back ? hx + .8 * k : cx - 1 * k, back ? hy - 3 * k : cy - 3.6 * k, z - .4 * k], [jx, jy, z], [e[0], e[1], z + .5 * k], [kx, ky, z], [fx, fy - 1 * k, z]];
  const prof = back ? [[0, 5.4, 5, 2.6], [.55, 6.8, 6, 4], [1, 6.9, 6, 4.5], [1.5, 5.6, 5, 4], [2, 3.9, 3.8, 3.4], [2.5, 2.7, 3, 2.6], [3, 2.1, 2.8, 2.2], [3.5, 1.7, 1.9, 1.8], [4, 2, 2, 1.9]] : [[0, 5, 5.2, 2.4], [.5, 6, 5.8, 3.6], [1, 5.4, 5, 4.2], [1.55, 4.4, 4, 3.8], [2, 3.3, 3.6, 3.2], [2.5, 2.9, 2.8, 2.7], [3, 2.6, 2.2, 2.4], [3.5, 1.9, 1.9, 1.9], [4, 2.1, 2.1, 2]];
  const r = seFlat(pathRings(P, prof, k, { seed: n.charCodeAt(1) * 3 + (back ? 1 : 9) }), Y + 1); volHide(r, (i) => i > 5 ? M.m : M.f, { open: true, v, tone: (i, j) => (hash2(i, j, 31) - .5) * .5 });
  /* копыто */
  const a = clamp(pt, -.5, 2) * 38 * RAD, cs = Math.cos(a), sn = Math.sin(a), gr = Y - 1 + (p.tread ? p.tread(fx - X) : 0) + k, q = (u, w) => [fx + (u * cs - w * sn) * k, Math.min(gr, fy + (u * sn + w * cs) * k)];
  volSlab([q(-1.4, -1.6), q(1, -1.7), q(2.3, 1), q(-1.7, 1)], z - .9 * k, 1.6 * k, .7 * k, SJ.h, { v: v + .1 }); volSlab([q(-2.2, -1.5), q(.1, -1.6), q(1.2, 1), q(-2.5, 1)], z + 1 * k, 1.7 * k, .7 * k, SJ.h, { v: v + .6 }); volStrand([...q(-2, -2.6), z + 1.4 * k], [...q(-2.9, -1.2), z + 1.6 * k], .6 * k, .25 * k, SJ.h, v);
  /* щётка над копытом */
  if (!far) for (let i = 0; i < 3; i++) volStrand([...q(-1.6 + i * 1.3, -3), z + 2 * k], [...q(-2.3 + i * 1.3, -1.1), z + 2.4 * k], .8 * k, .2 * k, M.f, v + (i - 1) * .4);
  if (far) c.far.push(P); else c[back ? 'ham' : 'arm'] = P; return [fx, fy];
}
/* прядь шерсти: лежит по поверхности, кончик загибается */
let SEFLOOR = 1e9;
function seTuft(q, d, l, r, m, v, z1 = 0, bend = .35) { const n = Math.hypot(d[0], d[1]) || 1, x = d[0] / n * l, y = d[1] / n * l, a = [q[0] + x * .52, q[1] + y * .52, q[2] + z1 * .6], e = [a[0] + (x - y * bend * .4) * .48, a[1] + (y + x * bend * .4) * .48, q[2] + z1]; for (const o of [a, e]) if (o[1] > SEFLOOR) { o[0] -= (o[1] - SEFLOOR) * .8; o[1] = SEFLOOR; } volStrand(q, a, r, r * .85, m, v); volStrand(a, e, r * .85, r * .12, m, v + .35); }
function seMane(c) {
  const { at, k, M, lag, hk, hot } = c, wind = i => Math.sin(G.t * 2.1 + i * .8) * .1;
  /* гребень: три ряда щетины, выше всего на лопатках; вздыбленный встаёт прямо */
  for (const [th, z, n, t0, t1, len, r, v] of [[-12, -2, 21, -.12, 2.06, 1.16, 1.45, -1.1], [6, .6, 23, -.2, 2.04, 1, 1.35, -.1], [24, 2, 20, -.05, 1.98, .74, 1.3, .55]]) for (let i = 0; i < n; i++) {
    const h = hash2(i, th + 40, 3), t = lerp(t0, t1, (i + h * .5) / n), S = at(t), q = S.p(th * RAD, .93), l = (1.6 + 6.4 * smooth(clamp((t + .1) / 1, 0, 1)) * (t > 1.15 ? lerp(1, .6, (t - 1.15) / .9) : 1)) * len * (.78 + h * .42) * (1 + .22 * hk) * (hot ? .5 : 1) * k, w = .5 + .42 * hk - lag * .05 + wind(i), g = .9 - .28 * hk + lag * .05;
    seTuft([q[0], q[1], q[2] + z * k], [S.N[0] * w - S.T[0] * g, S.N[1] * w - S.T[1] * g], l, r * k * (hot ? .85 : 1), i % 3 === 2 && th > 0 && !hot ? M.f : M.m, v + (h - .5) * 1, z * .3 * k);
  }
  /* космы на плечах и шее: ложатся рядами вниз и назад, как черепица */
  for (const [th, t0, t1, n, l0, v] of [[112, .62, 1.82, 9, 3.6, -.9], [84, .5, 1.76, 10, 4.4, -.1], [56, .56, 1.78, 10, 4.4, .5]]) for (let i = 0; i < n; i++) {
    const h = hash2(i, th, 6), t = lerp(t0, t1, (i + .3 + h * .4) / n), S = at(t), q = S.p(th * RAD, 1), s = Math.sin(th * RAD), e = (.55 + s * .5) * (1 - hk * .25); seTuft([q[0], q[1], q[2] + .5 * k], [-S.N[0] * e - S.T[0] * (.62 + lag * .05), -S.N[1] * e - S.T[1] * .62 + .25 + wind(i) * .5], l0 * (.8 + h * .45) * (hot ? .75 : 1) * k, 1.75 * k, h > .62 ? M.m : M.f, v + (h - .5) * .9, .5 * k);
  }
  /* бахрома под грудью и брюхом */
  for (let i = 0; i < 12; i++) { const h = hash2(i, 4, 8), t = lerp(.12, 1.5, (i + h * .5) / 12), S = at(t), q = S.p(142 * RAD, .97); seTuft([q[0], q[1], q[2] + 1 * k], [-.5 - lag * .06, 1 + wind(i)], (1.6 + 2 * smooth(t)) * (.8 + h * .4) * k, 1.3 * k, M.m, -.4 + (h - .5)); }
}
/* спираль краской: ложится на ту поверхность, что видна */
function seSpiral(c, x, y, z, r, turns, a0, dir) {
  const { k, hot } = c, m = hot ? SJ.e : SJ.y, n = Math.round(turns * 18); let was = null; for (let i = 0; i <= n; i++) { const u = i / n, a = a0 + dir * u * turns * TAU, l = lerp(.5, r, u) * k, X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l * .94, Z = volZ(X, Y), q = Math.abs(Z - z) < 7 * k ? [X, Y, Z] : null; if (q && was) { const v = hot ? 2 + Math.sin(G.t * 4 - u * 7) * 1.2 : hash2(i, 3, 7) > .86 ? .8 : 2.2 + (1 - u) * .9; volLine([was, q], m, v, 1); volLine([[was[0], was[1] + 1, was[2]], [q[0], q[1] + 1, q[2]]], m, hot ? v - 1 : v - .9, 1); } was = q; }
}
/* бок, прогоревший до рёбер */
function seRibs(c) {
  const { at, k } = c, N = 18, P = (t, th, z = 0) => { const a = at(t).p(th * RAD, 1); return [a[0], a[1], a[2] + z * k]; }, blob = (g, dt = 0, dth = 0) => Array.from({ length: N }, (_, i) => { const a = i / N * TAU, j = 1 + (hash2(i, 3, 12) - .5) * .26; return [.33 + dt + Math.cos(a) * .35 * g * j, 88 + dth + Math.sin(a) * 41 * g * j]; }), fill = (L, z, m, v) => { let t = 0, th = 0; for (const q of L) { t += q[0] / N; th += q[1] / N; } const o = P(t, th, z), q = L.map(e => P(e[0], e[1], z)); for (let i = 0; i < N; i++) volTri(o, q[i], q[(i + 1) % N], m, v); };
  const g = Math.sin(G.t * 4.4) * .06; fill(blob(1), .5, SJ.k, .8); fill(blob(.84 + g * .4, .01, 4), .6, SJ.e, .1); fill(blob(.68 + g, .015, 9), .7, SJ.e, 1.2); fill(blob(.5 + g, .02, 13), .8, SJ.e, 2.3); fill(blob(.27 + g * 1.4, .02, 17), .9, SJ.e, 3.3);
  /* рёбра дугой, верх уходит под шкуру */
  for (let i = 0; i < 4; i++) { const t0 = .06 + i * .155, q = [44, 60, 76, 92, 108, 122].map(th => P(t0 + .055 * Math.cos((th - 74) / 40 * 1.4), th, 1.4)), n = i === 3 ? 4 : 5; for (let j = 0; j < n; j++) volBar(q[j], q[j + 1], lerp(.98, .5, j / n) * k, lerp(.98, .5, (j + 1) / n) * k, SJ.b, { v: -.7 - (j === 0 ? 1.2 : 0) }); }
  /* край шкуры: сверху свисают пряди, снизу обугленная кромка */
  const L = blob(1.02); for (let i = 0; i < N; i++) { const q = P(...L[i], 1.6), r = P(...L[(i + 1) % N], 1.6), up = Math.sin((i + .5) / N * TAU) < -.1; if (!up) volBar(q, r, .62 * k, .62 * k, c.M.f, { v: .9 }); }
  for (let i = 0; i < 11; i++) { const a = Math.PI * (1.02 + i / 10 * .96), h = hash2(i, 2, 9), q = P(.33 + Math.cos(a) * .36, 88 + Math.sin(a) * 45, 1.7); seTuft(q, [-.45 - c.lag * .06, 1], (1.7 + h * 1.5) * k, 1.4 * k, h > .5 ? c.M.m : c.M.f, .3 + (h - .5) * 1.4, .5 * k); }
  const o = P(.34, 98); c.warm = [o[0], o[1], 17 * k, .5 + g, rgb(255, 120, 36), o[2]];
}
/* тлеющие трещины: ломаные по шкуре от прогоревшего бока к плечу, к шее и к бедру */
const SECRACK = [[[.7, 72], [.84, 58], [.9, 66], [1.08, 50], [1.2, 58], [1.36, 46]], [[.9, 66], [.98, 82], [.93, 96], [1.04, 112]], [[1.2, 58], [1.27, 74], [1.21, 86]], [[-.02, 62], [-.1, 48], [-.2, 54], [-.28, 40]]];
function seCracks(c) {
  for (let n = 0; n < SECRACK.length; n++) { const L = SECRACK[n], g = Math.sin(G.t * 3.1 + n * 1.7) * .6, q = []; for (let i = 0; i < L.length; i++) { if (i) q.push([(L[i][0] + L[i - 1][0]) / 2 + (hash2(n, i, 3) - .5) * .05, (L[i][1] + L[i - 1][1]) / 2 + (hash2(n, i, 4) - .5) * 9]); q.push(L[i]); }
    const P = q.map(([t, a]) => { const o = c.at(t).p(a * RAD, 1); return [o[0], o[1], volZ(o[0], o[1])]; }); volLine(P.map(a => [a[0], a[1] + 1, a[2]]), SJ.k, 1, 3); volLine(P.map(a => [a[0] + 1, a[1], a[2]]), SJ.e, .8 + g * .5, 3); volLine(P, SJ.e, 2.9 + g, 4); }
}
/* обломки копий: каждый охотник оставлял своё */
function seSpears(c) {
  const { at, k, lag } = c; for (const [t, a, l, f] of [[.1, -126, 15, 0], [.44, -106, 19, 1], [.72, -122, 13, 0]]) {
    const S = at(t), q = S.p(16 * RAD, .8), w = (a - lag * 1.6 + Math.sin(G.t * 1.9 + t * 9) * 1.2) * RAD, x = Math.cos(w), y = Math.sin(w), P = (u, v = 0, z = 0) => [q[0] + x * u * k - y * v * k, q[1] + y * u * k + x * v * k, q[2] + (1.6 + z) * k];
    volBar(P(0), P(l), .85, .85 * k, SJ.w, { v: .2 }); volStrand(P(l - .4, .3, .2), P(l + 2, .5, .2), .5 * k, .1, SJ.w, 1); volStrand(P(l - .4, -.3, .2), P(l + 1, -.5, .2), .5 * k, .1, SJ.w, -.4); volBar(P(5.2, 0, .3), P(6.8, 0, .3), 1.1 * k, 1.1 * k, SJ.r, { v: -.3 });
    if (f) { const s = Math.sin(G.t * 3.6), e = Math.sin(G.t * 3.6 + 1.2), A = P(l * .92, 0, .5), B = P(l * .58, 0, .5), C = [A[0] - (5.4 + lag * .4) * k, A[1] + (1.4 + s) * k, A[2]], D = [B[0] - (4.4 + lag * .4) * k, B[1] + (1 + e * .9) * k, B[2]], E = [(C[0] + D[0]) / 2 + 1.6 * k, (C[1] + D[1]) / 2, A[2]], N = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2 - .5 * k, A[2]], R = [(B[0] + D[0]) / 2, (B[1] + D[1]) / 2, A[2]]; volPoly([A, N, R, B], SJ.r, 2.6); volPoly([N, C, E, R], SJ.r, 3.4); volPoly([R, E, D], SJ.r, 1.6); }
  }
}
/* голова: клин в три четверти к нам. at(u, v, z) — клетки головы в долях k, H(a, h, s) — настоящие вперёд, вверх, вбок */
const SEHEAD = [[-9, 4.6, 5, 4.2], [-5.6, 7.4, 7, 6], [-1.6, 8.5, 7.4, 6.6], [2, 7, 7, 6], [5, 4.8, 6.1, 4.9], [8.6, 3.4, 5.1, 4], [12.4, 2.8, 4.5, 3.5], [15.8, 2.8, 4.2, 3.4]], SESEC = [[0, 1], [.5, .92], [.9, .5], [1, 0], [.86, -.55], [.45, -.95], [-.45, -.95], [-.86, -.55], [-1, 0], [-.9, .5], [-.5, .92]], SEYAW = 28 * RAD;
function seHead(c) {
  const { p, k, M, hot, lag, G: [gx, gy] } = c, hd = p.hd * RAD, hc = Math.cos(hd), hs = Math.sin(hd), cy = Math.cos(SEYAW), sy = Math.sin(SEYAW), S = SJ.s, open = (p.lid ?? 1) >= .3, jaw = clamp(p.jaw, 0, 1) * 27;
  const at = c.pt = (u, v, z = 0) => [gx + (u * hc - v * hs) * k, gy + (u * hs + v * hc) * k, z * k], H = (a, h, s) => at(a * cy - s * sy, -h, a * sy + s * cy), PL = (a, m, v, z = 9) => { const q = []; for (let i = 0; i < a.length; i += 2) q.push(at(a[i], a[i + 1], z)); volPoly(q, m, v); };
  const ring = ([a, up, dn, w]) => ({ c: H(a, 0, 0), p: SESEC.map(([s, h]) => H(a, h * (h > 0 ? up : dn), s * w)) });
  /* череп и рыло */
  volHide(SEHEAD.map(ring), (i, j) => i >= 6 ? S : i === 5 ? (j > 2 && j < 8 ? S : M.f) : j > 2 && j < 8 ? M.p : M.f, { tone: (i, j) => (hash2(i, j, 13) - .5) * .5 });
  /* пятак: широкий диск, ноздри, влажный блик */
  { const q = [[15.7, 2.8, 4.2, 3.4], [16.2, 3.7, 4.9, 4.3], [17.8, 3.8, 5, 4.4], [18.7, 3.2, 4.4, 3.8]].map(ring); volHide(q, S, { v: .1 }); const f = q[3], o = f.c; for (let j = 0; j < 11; j++) volTri(o, f.p[j], f.p[(j + 1) % 11], S, 3.5 + (j < 3 || j > 8 ? .8 : j > 4 && j < 7 ? -.9 : 0)); for (const s of [1.7, -1.5]) { const n = [[-.75, .2], [-.1, 1.2], [.7, .7], [.75, -.7], [0, -1.3], [-.75, -.8]].map(([x, y]) => { const a = H(18.75, y - .5, s + x * .95); a[2] += .5 * k; return a; }); volPoly(n, SJ.k, .5); } volLine([H(18.8, 2.6, 1.8), H(18.8, 2.9, -.4)].map(a => [a[0], a[1], a[2] + 2]), S, 5.6, 3); }
  /* складки на переносье */
  for (const [u, v0, v1] of [[8.2, -3, .6], [10.2, -2.7, .2], [12.1, -2.5, -.4]]) { const q = [at(u, v0), at(u + .9, (v0 + v1) / 2), at(u + .3, v1)].map(a => [a[0], a[1], volZ(a[0], a[1])]); volLine(q, S, 1.2, 1); volLine(q.map(a => [a[0] + 1, a[1], a[2]]), S, 4.4, 1); }
  /* нижняя челюсть ходит на петле у щеки */
  const ja = jaw * RAD, jc = Math.cos(ja), js = Math.sin(ja), JP = (d, h, s) => { const x = d + 2, y = h + 4.4; return H(-2 + x * jc + y * js, -4.4 - x * js + y * jc, s); }, jr = ([d, up, dn, w]) => ({ c: JP(d, (up + dn) / 2, 0), p: SESEC.map(([s, h]) => JP(d, (up + dn) / 2 + h * (up - dn) / 2, s * w)) });
  volHide([[-5, -2, -7.6, 4.8], [0, -3, -8.4, 5.2], [5, -4.1, -8, 4.3], [10, -4.4, -7.4, 3.5], [14.2, -4.3, -7, 3.1], [16.6, -4.3, -6.6, 2.5], [17.8, -4.5, -5.6, 1.3]].map(jr), (i) => i > 3 ? S : M.p, { v: -.4, tone: (i, j) => (hash2(i, j, 17) - .5) * .5 });
  if (jaw > 4) { const m = hot ? SJ.e : SJ.v, q = [H(1.6, -4.2, 3.4), H(8, -4.2, 3), H(15.4, -3.8, 2.2), JP(15, -4.6, 2), JP(8, -4.6, 2.8), JP(1.6, -4.4, 3.4)]; volPoly(q, m, hot ? 1.4 : 1); volStrand(JP(4, -4.2, 3.2), JP(13.6, -3.8 + jaw * .03, 2.8), 1.5 * k, .9 * k, hot ? SJ.v : SJ.s, hot ? .4 : -.6); for (let i = 0; i < 5; i++) { const d = 4.6 + i * 2.1, w = lerp(4.2, 2.8, i / 4); volPoly([JP(d - .7, -4.3, w), JP(d + .7, -4.3, w), JP(d, -2.7, w)].map(a => [a[0], a[1], a[2] + .4 * k]), SJ.t, 3.6); volPoly([H(d - .6, -4.4, w), H(d + .8, -4.4, w), H(d + .1, -5.7, w)].map(a => [a[0], a[1], a[2] + .5 * k]), SJ.t, 3); } }
  else { const q = [H(3.4, -5.4, 5.4), H(8.6, -4.6, 4.2), H(13, -4.3, 3.7), H(16, -4, 3.5)].map(a => [a[0], a[1], Math.max(a[2], volZ(a[0], a[1]))]); volLine(q, SJ.k, .5, 2); volLine(q.map(a => [a[0], a[1] + 1, a[2]]), M.p, 3.6, 2); }
  /* глазница, надбровье глыбой и веко лежат на самой голове: дальняя сторона прячется за переносьем */
  const skin = volSkin(H, SEHEAD, SESEC), ON = (L, m, v, e, d) => volPoly(L.map(([a, q]) => skin(a, q * d, e)), m, v), br = c.hk * .22 + clamp(p.jaw, 0, 1) * .16; for (const d of [-1, 1]) {
    ON([[.7, 1.9], [1.5, 1.2], [3, 1], [4.6, 1.16], [5.7, 1.66], [5, 2.12], [3.3, 2.34], [1.5, 2.3]], SJ.k, .6, .9, d); volLine([skin(5.4, 1.8 * d, .6), skin(7.6, 2.1 * d, .4)], SJ.k, .8, 1.4);
    if (open) { const e = skin(3.2, 1.72 * d, 1.3); if (d > 0) c.eyes.push([e[0], e[1], 4, 4, e[2], SWINE[c.look].eye]); } else { ON([[.7, 1.9], [1.5, 1.2], [3, 1], [4.6, 1.16], [5.6, 1.66], [3.4, 1.96]], M.f, 3, 1.1, d); volLine([skin(1, 2 * d, 1.2), skin(3.3, 2.16 * d, 1.2), skin(5.4, 1.8 * d, 1.2)], SJ.k, .4, 1.6); }
    ON([[-1.6, 1.3], [.6, .74], [3, .5], [5.4, .66 + br], [7, 1.12 + br], [5.4, 1.1 + br], [3.2, .98 + br * .4], [.6, 1.2]], M.p, 4, 1.4, d); ON([[.6, 1.2], [3.2, .98 + br * .4], [5.4, 1.1 + br], [7, 1.12 + br], [5.4, 1.3 + br], [3.4, 1.18 + br * .4], [.9, 1.4]], M.f, 1.2, 1.3, d); }
  /* шрам через щёку */
  { const q = [at(1.8, 1), at(4.4, 2.6), at(6.2, 5)].map(a => [a[0], a[1], Math.max(volZ(a[0], a[1]), -99)]); volLine(q, hot ? SJ.e : S, hot ? 2 : 4.6, 2); volLine(q.map(a => [a[0], a[1] + 1, a[2]]), hot ? SJ.e : S, hot ? 1 : 1, 2); }
  /* щека: длинная жёсткая шерсть лежит по самой голове и закрывает стык с шеей, глаз остаётся открытым */
  const D = (a, h, s) => { const u = a * cy - s * sy; return [u * hc + h * hs - lag * .05, u * hs - h * hc]; };
  for (const [a, q, l, m, t] of [[-6.2, 1.1, 4.6, M.m, -.4], [-6.4, 1.9, 5, M.f, -.3], [-6, 2.7, 5.2, M.m, -.2], [-4.6, 3.5, 5, M.f, -.1], [-3.4, 2.3, 4, M.f, .3], [-2.2, 3, 4.4, M.p, .1], [-1.8, 3.9, 4.6, M.p, -.5], [.4, 4.3, 3.8, M.p, -.6], [1, 3.2, 3.6, M.p, .2], [3.2, 4.3, 3, M.p, -.7]]) { const o = D(-.95, -.55, .1); seTuft(skin(a, q, .6), [o[0], o[1] + .25], l * k, 1.7 * k, m, t, .8 * k); }
  /* чуб между ушами */
  for (let i = 0; i < 6; i++) { const h = hash2(i, 5, 5), o = D(.7 + h * .3, .35 + h * .3 + c.hk * .3, 0); seTuft(skin(-5 + i * 1.1, (i % 3 - 1) * .6, .4), [o[0], o[1] + .35], (2.8 + h * 1.2) * k, 1.25 * k, M.m, .1 + (h - .5) * 1.2, .8 * k); }
  /* клыки: растут из нижней челюсти, выгибаются вперёд и вверх; на ближнем золотое кольцо */
  const TK = (u, v, z) => { const x = u + 1.8, y = v - 4.4; return at(-1.8 + x * jc - y * js, 4.4 + x * js + y * jc, z); }, horn = (a, z, v) => { for (let i = 0; i + 1 < a.length; i++) volBar(TK(a[i][0], a[i][1], z), TK(a[i + 1][0], a[i + 1][1], z), a[i][2] * k, a[i + 1][2] * k, SJ.t, { v, top: .3 }); };
  horn([[12.6, 4.8, 1.2], [15, 6.4, 1.4], [17.8, 4.7, 1.25], [19, 1.3, .95], [18.6, -2.1, .12]], -1, -.9);
  horn([[6.4, 4.4, 1.4], [7.8, 6.8, 1.75], [10.2, 7.5, 1.75], [12.4, 5.4, 1.5], [13.4, 2, 1.2], [13.1, -1.6, .8], [11.6, -4.8, .12]], 15, .5); volBar(TK(8.2, 7.3, 16), TK(10, 7.7, 16), 2.15 * k, 2.15 * k, SJ.g, { v: .3 });
  /* уши */
  const ear = (u, v, z, l, w, t, tag) => { const a = -(1.95 + p.ear * .8 - Math.sin(G.t * 1.7 + u) * .04), ca = Math.cos(a), sa = Math.sin(a), q = (r, s, d = 0) => at(u + ca * r - sa * s, v + sa * r + ca * s, z + d), A = [q(-1.2, -w * .34), q(l * .22, -w * .6), q(l * .56, -w * .5), q(l, w * .06), q(l * .6, w * .42), q(l * .2, w * .5), q(-1.2, w * .36)];
    volPoly(A, M.f, t); volPoly([q(.4, -w * .1, .8), q(l * .3, -w * .32, 1), q(l * .58, -w * .24, 1), q(l * .86, w * .06, .8), q(l * .52, w * .2, 1), q(.4, w * .24, .8)], SJ.k, 1.4); volPoly([q(.8, 0, 1), q(l * .34, -w * .04, 1.2), q(l * .62, w * .06, 1.2), q(l * .34, w * .2, 1.2)], S, 1.6);
    for (let i = 0; i < 4; i++) seTuft(q(l * (.12 + i * .24), w * .42 - (i > 2 ? w * .3 : 0), 1), [ca * 1 - sa * .5, sa * 1 + ca * .5], (1.7 + (i & 1) * .5) * k, .7 * k, M.m, t - 3 + (i & 1) * .8); if (tag) { const e = q(l * .34, -w * .56, 1.6); for (let i = 0; i < 7; i++) { const b = i / 7 * TAU, d = (i + 1) / 7 * TAU, R = 1.05 * k; volBar([e[0] + Math.cos(b) * R, e[1] + Math.sin(b) * R, e[2]], [e[0] + Math.cos(d) * R, e[1] + Math.sin(d) * R, e[2]], .4 * k, .4 * k, SJ.g, { v: .4 }); } } };
  ear(1.2, -6.4, -2, 6, 4, 2.8); ear(-4.4, -5.6, 9.6, 7, 4.8, 3.8, true);
}
/* нижняя точка головы: рыло и клыки с учётом раскрытой пасти */
function seLow(p) { const a = p.hd * RAD, s = Math.sin(a), c = Math.cos(a), j = clamp(p.jaw, 0, 1) * 27 * RAD, js = Math.sin(j), jc = Math.cos(j); let m = -99; for (const [u, v] of SNOUT.dusk) m = Math.max(m, u * s + v * c); for (const [u, v] of [[7.8, 8.6], [10.4, 9.2], [15, 7.6], [2, 8]]) { const x = u + 1.8, y = v - 4.4, U = -1.8 + x * jc - y * js, V = 4.4 + x * js + y * jc; m = Math.max(m, U * s + V * c); } return m; }
function drawSehr(b, X, Y, p, look, sim) {
  const k = SWINE[look].k, hot = !!SWINE[look].hot, M = hot ? { f: SJ.f2, m: SJ.m2, p: SJ.p2, x: SJ.fx2 } : { f: SJ.f, m: SJ.m, p: SJ.p, x: SJ.fx }, hx = X + (-13 + p.px) * k, hy = Y + (-14.4 + p.py) * k, cx = X + (7 + p.cx) * k, cy = Y + (-18 + p.cy) * k, my = hy + cy + (2 - p.arch * 5.2) * k - (hy + cy) / 2;
  const na = (10 + p.na) * RAD, nl = (8.4 + p.nl) * k, nx = cx + 5 * k, ny = cy - k, gx = nx + Math.cos(na) * nl, gy = Math.min(ny + Math.sin(na) * nl, Y - 1 - seLow(p) * k);
  const at = spineAt([hx, hy], my, [cx, cy], [nx, ny], [gx, gy], SEBODY, k);
  const c = { b, X, Y, p, k, look, hot, M, at, lag: p.lag || 0, hk: p.hk || 0, eyes: [], far: [], hip: [hx, hy], chest: [cx, cy], G: [gx, gy], warm: null, sim }; SEFLOOR = Y - 2; volBegin(b);
  const Z = [seLeg(c, 'h2', true, true), seLeg(c, 'f2', false, true)]; { const m = at(.5); VMAT[M.x].fr = [m.x, m.y, m.T[0], m.T[1], -m.T[1], m.T[0]]; }
  volHide(seFlat(SEBODY.map(q => { const S = at(q[0]); return { c: [S.x, S.y, -k], p: SEANG.map(a => S.p(a)) }; }), Y + 1), (i, j) => j < 2 ? M.m : M.x, { open: true, tone: (i, j) => (hash2(i, j, 21) - .5) * .6 - (j === 0 ? .6 : 0) });
  Z.push(seLeg(c, 'h1', true, false), seLeg(c, 'f1', false, false));
  /* хвост с кистью */
  const S0 = at(-.4), root = [S0.x - S0.T[0] * k, S0.y + S0.N[1] * 2.4 * k]; if (sim && sim.tail) { const q = hangFrom(sim.tail, root), n = q.length - 1; for (let i = 1; i <= n; i++) volStrand([q[i - 1].x, q[i - 1].y, 1 * k], [q[i].x, q[i].y, 1 * k], lerp(1.15, .62, (i - 1) / n) * k, lerp(1.15, .62, i / n) * k, M.f, 0); const e = q[n], d = q[n - 1]; for (let i = 0; i < 5; i++) seTuft([e.x, e.y, (1.4 - i * .2) * k], [e.x - d.x + (i - 2) * .5 * k, e.y - d.y + 1 * k + Math.abs(i - 2) * -.2 * k], (3.6 + (i & 1)) * k, 1 * k, M.m, .2 + (i - 2) * .3); }
  /* спираль на бедре */
  { const A = c.ham; seSpiral(c, lerp(A[0][0], A[1][0], .5) - .6 * k, lerp(A[0][1], A[1][1], .62), 7.5 * k, 4.6, 2.1, 2.2, 1); }
  if (hot) seRibs(c); seMane(c); if (hot) seCracks(c); if (!hot) seSpears(c); seHead(c); volLight({ gap: 5, warm: c.warm });
  if (hot) { const list = []; for (let i = 0; i < 9; i++) { const t = -.05 + i * .24, S = at(t), q = S.p(0, .86), l = (7.4 + 5 * smooth(clamp(t, 0, 1)) - Math.max(0, t - 1.2) * 4 + c.hk * 3) * k, o = []; for (let m = 0; m < 5; m++) o.push({ x: q[0] - (1.4 + c.lag * .6) * m * k + Math.sin(G.t * 6 + i + m) * m * .3 * k, y: q[1] - m * l * .25 }); list.push({ q: o, w: 3.3 * k, seed: i * 1.3 }); } fire(b, list, 8); }
  volPut(b); const eyes = volEyes(b, c.eyes, 1.2 * k, p.face);
  return { eyes, head: [gx, gy], tip: c.pt(16, -3), nose: c.pt(17, 1), root, feet: Z, body: [(hx + cx) / 2, my], chest: [cx, cy], hip: [hx, hy] };
}
SNOUT.dusk = [[17.5, 5.6], [9, 8.2], [-2, 8]]; SWINE.dusk.solid = SWINE.ember.solid = true;
