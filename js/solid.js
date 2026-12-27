'use strict';
/* ---------- цельные тела ---------- */
/* Большая фигура — одна гранёная оболочка, натянутая на те же кости, что и у героя. Все грани ложатся в общий буфер глубины:
   свет на них один, тень от руки падает на грудь, а тёмная черта остаётся только там, где одно и правда заслоняет другое.
   Поэтому плечо перетекает в руку, шея — в спину, и нигде не видно, что тело из чего-то собрано. */
const VOL = { w: 0, h: 0, z: new Float32Array(0), v: new Float32Array(0), m: new Uint8Array(0), c: new Uint32Array(0), x0: 0, y0: 0, x1: -1, y1: -1, dim: 0 };
const SUN3 = [.47, -.73, .495], VMAT = [null];
const vmat = r => { VMAT.push(r); return VMAT.length - 1; };
/* Узор: кольчуга, доски щита, шнуровка. Хранится плоской картой (номер краски и сдвиг тона), а ложится по осям самой части тела
   (r.fr = [x0, y0, ось u, ось v]), поэтому едет вместе с ней и не рябит. art(холст, код) рисует карту обычными фигурами */
function volMap(w, h, ramps, art) { const b = new Buf(w, h); art(b, (i, o = 0) => (0xff000000 | i << 8 | clamp(Math.round(o * 16) + 128, 1, 255)) >>> 0); return { w, h, d: b.d, r: ramps }; }
function volBegin(b) {
  const n = b.w * b.h; if (VOL.z.length < n) { VOL.z = new Float32Array(n); VOL.v = new Float32Array(n); VOL.m = new Uint8Array(n); VOL.c = new Uint32Array(n); }
  VOL.w = b.w; VOL.h = b.h; VOL.m.fill(0, 0, n); VOL.z.fill(-1e9, 0, n); VOL.x0 = b.w; VOL.y0 = b.h; VOL.x1 = VOL.y1 = -1; VOL.dim = 0;
}
/* треугольник: глубина и тон меняются по плоскости; соседние грани сходятся точка в точку */
function volTri(A, B, C, m, va, vb = va, vc = va, m2 = 0) {
  const ax = A[0], ay = A[1], bx = B[0], by = B[1], cx = C[0], cy = C[1], D = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); if (D > -1e-6 && D < 1e-6) return;
  const W = VOL.w, H = VOL.h, zx = ((B[2] - A[2]) * (cy - ay) - (C[2] - A[2]) * (by - ay)) / D, zy = ((bx - ax) * (C[2] - A[2]) - (cx - ax) * (B[2] - A[2])) / D, flat1 = va === vb && va === vc, vx = flat1 ? 0 : ((vb - va) * (cy - ay) - (vc - va) * (by - ay)) / D, vy = flat1 ? 0 : ((bx - ax) * (vc - va) - (cx - ax) * (vb - va)) / D;
  let ga = 0, gx = 0, gy = 0; if (m2) { ga = A[3] || 0; const gb = B[3] || 0, gc = C[3] || 0; if (ga <= .5 && gb <= .5 && gc <= .5) m2 = 0; else { gx = ((gb - ga) * (cy - ay) - (gc - ga) * (by - ay)) / D; gy = ((bx - ax) * (gc - ga) - (cx - ax) * (gb - ga)) / D; } }
  let y0 = Math.ceil(Math.min(ay, by, cy) - .5), y1 = Math.ceil(Math.max(ay, by, cy) - .5) - 1; if (y0 < 0) y0 = 0; if (y1 >= H) y1 = H - 1; const Z = VOL.z, V = VOL.v, M = VOL.m, dim = VOL.dim; let any = false;
  for (let y = y0; y <= y1; y++) {
    const q = y + .5; let l = 1e9, r = -1e9;
    if ((ay <= q) !== (by <= q)) { const x = ax + (q - ay) * (bx - ax) / (by - ay); if (x < l) l = x; if (x > r) r = x; }
    if ((by <= q) !== (cy <= q)) { const x = bx + (q - by) * (cx - bx) / (cy - by); if (x < l) l = x; if (x > r) r = x; }
    if ((cy <= q) !== (ay <= q)) { const x = cx + (q - cy) * (ax - cx) / (ay - cy); if (x < l) l = x; if (x > r) r = x; }
    let x0 = Math.ceil(l - .5), x1 = Math.ceil(r - .5) - 1; if (x0 < 0) x0 = 0; if (x1 >= W) x1 = W - 1; if (x0 > x1) continue;
    let z = A[2] + (x0 + .5 - ax) * zx + (q - ay) * zy, v = va + (x0 + .5 - ax) * vx + (q - ay) * vy - dim, o = y * W + x0;
    if (m2) { let g = ga + (x0 + .5 - ax) * gx + (q - ay) * gy; for (let x = x0; x <= x1; x++, o++, z += zx, v += vx, g += gx) if (z > Z[o]) { Z[o] = z; V[o] = v; M[o] = g > .5 ? m2 : m; } }
    else for (let x = x0; x <= x1; x++, o++, z += zx, v += vx) if (z > Z[o]) { Z[o] = z; V[o] = v; M[o] = m; }
    any = true; if (x0 < VOL.x0) VOL.x0 = x0; if (x1 > VOL.x1) VOL.x1 = x1;
  }
  if (any) { if (y0 < VOL.y0) VOL.y0 = y0; if (y1 > VOL.y1) VOL.y1 = y1; }
}
const V_BASE = 2.7, V_GAIN = 2.9;
/* тон грани по свету; out — точка внутри тела, от неё грань смотрит наружу. NaN — грань отвёрнута от нас */
function volTone(A, B, C, out) {
  const ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], vx = C[0] - A[0], vy = C[1] - A[1], vz = C[2] - A[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz); if (l < 1e-6) return NaN;
  if (out && nx * ((A[0] + B[0] + C[0]) / 3 - out[0]) + ny * ((A[1] + B[1] + C[1]) / 3 - out[1]) + nz * ((A[2] + B[2] + C[2]) / 3 - out[2]) < 0 || !out && nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
  if (nz <= 0) return NaN; return V_BASE + V_GAIN * (nx * SUN3[0] + ny * SUN3[1] + nz * SUN3[2]) / l;
}
/* грань из трёх точек: сама находит свой тон */
function volFace(A, B, C, out, m, o, id) { const v = volTone(A, B, C, out); if (v !== v) return; const t = v + (o.v || 0) + (o.jit ? (hash2(id, o.seed || 1, 77) - .5) * o.jit : 0); volTri(A, B, C, m, t, t, t, o.grow); }
/* оболочка по кольцам: R — [{c: середина, p: [точки]}], грани идут от кольца к кольцу; round — мягкая округлость вместо граней. mat — краска или (кольцо, доля, половина) => краска */
function volLoft(R, mat, o = {}) {
  const f = typeof mat === 'function' ? mat : null, seed = o.seed || 1, T = o.round && R.map(q => q.p.map(P => { const x = P[0] - q.c[0], y = P[1] - q.c[1], z = P[2] - q.c[2]; return V_BASE + V_GAIN * (x * SUN3[0] + y * SUN3[1] + z * SUN3[2]) / (Math.hypot(x, y, z) || 1) + (o.v || 0); }));
  for (let i = 0; i + 1 < R.length; i++) {
    const P = R[i].p, Q = R[i + 1].p, c0 = R[i].c, c1 = R[i + 1].c, n = P.length, mid = [(c0[0] + c1[0]) / 2, (c0[1] + c1[1]) / 2, (c0[2] + c1[2]) / 2];
    for (let j = 0; j < (o.open ? n - 1 : n); j++) {
      const a = P[j], b = P[(j + 1) % n], c = Q[(j + 1) % n], d = Q[j], id = i * 31 + j * 2;
      if (T) { const k = (j + 1) % n; volTri(a, b, c, f ? f(i, j, 0) : mat, T[i][j], T[i][k], T[i + 1][k], o.grow); volTri(a, c, d, f ? f(i, j, 1) : mat, T[i][j], T[i + 1][k], T[i + 1][j], o.grow); continue; }
      if (o.soft) { volTri(a, b, c, f ? f(i, j, 0) : mat, a[3], b[3], c[3]); volTri(a, c, d, f ? f(i, j, 1) : mat, a[3], c[3], d[3]); continue; }
      if (hash2(i, j, seed) > .5) { volFace(a, b, c, mid, f ? f(i, j, 0) : mat, o, id); volFace(a, c, d, mid, f ? f(i, j, 1) : mat, o, id + 1); }
      else { volFace(a, b, d, mid, f ? f(i, j, 0) : mat, o, id); volFace(b, c, d, mid, f ? f(i, j, 1) : mat, o, id + 1); }
    }
  }
}
/* шкура: та же оболочка по кольцам, но свет считается по настоящему изгибу поверхности — бок, круп и лоб переходят друг в друга без граней.
   mat — краска или (кольцо, доля, половина) => краска; tone(i, j) — своя добавка тона в узле; two — полотно видно и с изнанки (насколько она темнее) */
function volHide(R, mat, o = {}) {
  const f = typeof mat === 'function' ? mat : null, n = R[0].p.length, N = R.length, T = R.map((q, i) => q.p.map((P, j) => {
    const a = R[Math.max(0, i - 1)].p[j], b = R[Math.min(N - 1, i + 1)].p[j], c = o.open ? q.p[Math.max(0, j - 1)] : q.p[(j + n - 1) % n], d = o.open ? q.p[Math.min(n - 1, j + 1)] : q.p[(j + 1) % n], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - c[0], vy = d[1] - c[1], vz = d[2] - c[2];
    let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z) || 1; let s = x * (P[0] - q.c[0]) + y * (P[1] - q.c[1]) + z * (P[2] - q.c[2]) < 0 ? -1 : 1, e = 0; if (o.two !== undefined && s * z < 0) { s = -s; e = o.two; } return V_BASE + V_GAIN * s * (x * SUN3[0] + y * SUN3[1] + z * SUN3[2]) / l + e + (o.v || 0) + (o.tone ? o.tone(i, j) : 0); }));
  for (let i = 0; i + 1 < N; i++) for (let j = 0; j < (o.open ? n - 1 : n); j++) { const k = (j + 1) % n, a = R[i].p[j], b = R[i].p[k], c = R[i + 1].p[k], d = R[i + 1].p[j]; volTri(a, b, c, f ? f(i, j, 0) : mat, T[i][j], T[i][k], T[i + 1][k], o.grow); volTri(a, c, d, f ? f(i, j, 1) : mat, T[i][j], T[i + 1][k], T[i + 1][j], o.grow); }
  return T;
}
/* точка и направление на ломаной из любого числа костей, изломы скруглены; u: 0 — начало, 1, 2, 3… — суставы */
function onPath(P, u, soft = .34) {
  const n = P.length - 1, at = (j, q) => [0, 1, 2].map(m => lerp(P[j][m], P[j + 1][m], q)), e = Math.round(u);
  if (e > 0 && e < n && Math.abs(u - e) < soft) { const a = at(e - 1, 1 - soft), b = at(e, soft), M = P[e], s = (u - e + soft) / (2 * soft), i = 1 - s, x = i * (M[0] - a[0]) + s * (b[0] - M[0]), y = i * (M[1] - a[1]) + s * (b[1] - M[1]), l = Math.hypot(x, y) || 1; return [[0, 1, 2].map(m => i * i * a[m] + 2 * i * s * M[m] + s * s * b[m]), x / l, y / l]; }
  const i = clamp(Math.floor(u), 0, n - 1), x = P[i + 1][0] - P[i][0], y = P[i + 1][1] - P[i][1], l = Math.hypot(x, y) || 1; return [at(i, u - i), x / l, y / l];
}
/* нога зверя: prof — [u, вперёд, назад, к нам] в долях k, видимая половина кольца */
function pathRings(P, prof, k, o = {}) { const F = [0, .2, .42, .64, .84, 1].map(v => v * Math.PI); return prof.map((q, i) => { const [c, tx, ty] = onPath(P, q[0], o.soft), nx = ty, ny = -tx; return { c: [c[0], c[1], c[2] - .6 * k], p: F.map((a, j) => { const y = Math.cos(a), g = 1 + (hash2(i, j, o.seed || 1) - .5) * 2 * (o.jag ?? .04), r = (y > 0 ? q[1] : q[2]) * k * y * g; return [c[0] + nx * r, c[1] + ny * r, c[2] + Math.sin(a) * q[3] * k * g]; }) }; }); }
/* плоский многоугольник с готовым тоном: грани лица, накладки. pts — [x, y, z] */
function volPoly(p, m, v) { for (let i = 1; i + 1 < p.length; i++) volTri(p[0], p[i], p[i + 1], m, v); }
/* плита со скошенным краем: P — [x, y], z — край, h — насколько выступает середина, bev — ширина скоса */
function volSlab(P, z, h, bev, m, o = {}) {
  const n = P.length; let cx = 0, cy = 0, A = 0; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; cx += a[0] / n; cy += a[1] / n; A += a[0] * b[1] - b[0] * a[1]; }
  const s = A > 0 ? 1 : -1, I = P.map((q, i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n]; let x0 = q[0] - a[0], y0 = q[1] - a[1], x1 = b[0] - q[0], y1 = b[1] - q[1]; const l0 = Math.hypot(x0, y0) || 1, l1 = Math.hypot(x1, y1) || 1; x0 /= l0; y0 /= l0; x1 /= l1; y1 /= l1; const nx = -(y0 + y1) * s, ny = (x0 + x1) * s, l = Math.hypot(nx, ny) || 1, c = Math.max(.5, l / 2); return [q[0] + nx / l * bev / c, q[1] + ny / l * bev / c, z + h]; }), E = P.map(q => [q[0], q[1], z]), out = [cx, cy, z - 40];
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; volFace(E[i], E[j], I[j], out, m, o, i * 2); volFace(E[i], I[j], I[i], out, m, o, i * 2 + 1); }
  const v = V_BASE + V_GAIN * SUN3[2] + (o.v || 0) + (o.face || 0); for (let i = 1; i + 1 < n; i++) volTri(I[0], I[i], I[i + 1], o.fm || m, v); return I;
}
/* брусок между двумя точками: три грани вдоль, концы сходят на нет. r — полутолщина, d — насколько выпуклый */
function volBar(A, B, r0, r1, m, o = {}) {
  const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l, u = o.top ?? .42, ring = (P, r) => { const d = r * (o.d ?? 1); return { c: [P[0], P[1], P[2] - r], p: [[P[0] + nx * r, P[1] + ny * r, P[2]], [P[0] + nx * r * u, P[1] + ny * r * u, P[2] + d], [P[0] - nx * r * u, P[1] - ny * r * u, P[2] + d], [P[0] - nx * r, P[1] - ny * r, P[2]]] }; };
  volLoft([ring(A, r0), ring(B, r1)], m, { open: true, ...o });
}
/* прядь или палец: всего две грани — широкая к свету и узкая в тени, поэтому и на пяти точках толщины рисунок чистый */
function volStrand(A, B, r0, r1, m, v = 0, o = {}) {
  const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1; let nx = dy / l, ny = -dx / l; if (nx * SUN3[0] + ny * SUN3[1] < 0) { nx = -nx; ny = -ny; }
  const u = o.u ?? .3, d = o.d ?? .8, q = (P, r, s, z) => [P[0] + nx * r * s, P[1] + ny * r * s, P[2] + z], a0 = q(A, r0, 1, 0), a1 = q(A, r0, -u, r0 * d), a2 = q(A, r0, -1, 0), b0 = q(B, r1, 1, 0), b1 = q(B, r1, -u, r1 * d), b2 = q(B, r1, -1, 0), g = (nx * SUN3[0] + ny * SUN3[1]), hi = (o.hi ?? 4.1) + g * .7 + v, lo = (o.lo ?? 2.2) + v;
  volTri(a0, a1, b1, m, hi); volTri(a0, b1, b0, m, hi); volTri(a1, a2, b2, m, lo); volTri(a1, b2, b1, m, lo);
}
/* точка и направление на ломаной из двух костей: у сустава излом скруглён. u: 0 — корень, 1 — сустав, 2 — конец */
function onLimb(A, M, E, u, soft = .3) {
  const at = q => q <= 1 ? [lerp(A[0], M[0], q), lerp(A[1], M[1], q), lerp(A[2], M[2], q)] : [lerp(M[0], E[0], q - 1), lerp(M[1], E[1], q - 1), lerp(M[2], E[2], q - 1)];
  if (u > 1 - soft && u < 1 + soft) { const a = at(1 - soft), b = at(1 + soft), s = (u - 1 + soft) / (2 * soft), i = 1 - s, P = [0, 1, 2].map(n => i * i * a[n] + 2 * i * s * M[n] + s * s * b[n]), x = i * (M[0] - a[0]) + s * (b[0] - M[0]), y = i * (M[1] - a[1]) + s * (b[1] - M[1]), l = Math.hypot(x, y) || 1; return [P, x / l, y / l]; }
  const a = u <= 1 ? A : M, b = u <= 1 ? M : E, x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [at(u), x / l, y / l];
}
/* рука или нога целиком: prof — [u, вперёд, назад, к нам, сдвиг] в долях k; sides — сколько граней видно поперёк */
const PHI = [[0, .34, .66, 1], [0, .42, .74, 1]].map(a => a.map(v => v * Math.PI)), PHI5 = [[0, .22, .5, .78, 1], [0, .3, .56, .82, 1]].map(a => a.map(v => v * Math.PI));
function limbRings(A, M, E, prof, k, o = {}) {
  const F = o.fine ? PHI5 : PHI, seed = o.seed || 1, jag = o.jag ?? .07;
  return prof.map((q, i) => { const [c, tx, ty] = onLimb(A, M, E, q[0], o.soft), nx = ty, ny = -tx, sh = (q[4] || 0) * k; c[0] += nx * sh; c[1] += ny * sh; return { c: [c[0], c[1], c[2] - k], p: F[i & 1].map((a, j) => { const z = Math.sin(a), y = Math.cos(a), g = 1 + (hash2(i, j, seed) - .5) * 2 * jag, r = (y > 0 ? q[1] : q[2]) * k * y * g; return [c[0] + nx * r, c[1] + ny * r, c[2] + z * q[3] * k * g, o.moss ? o.moss(i, j) : 0]; }) }; });
}
/* линия по поверхности: трещина, шов. Точки с глубиной, bias — чтобы лечь поверх грани */
function volLine(p, m, v, bias = 1.5) {
  const W = VOL.w, H = VOL.h; for (let i = 0; i + 1 < p.length; i++) { const A = p[i], B = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(B[0] - A[0]), Math.abs(B[1] - A[1])))); for (let j = 0; j <= n; j++) { const t = j / n, x = Math.floor(lerp(A[0], B[0], t)), y = Math.floor(lerp(A[1], B[1], t)), z = lerp(A[2], B[2], t) + bias; if (x < 0 || y < 0 || x >= W || y >= H) continue; const o = y * W + x; if (VOL.m[o] && z >= VOL.z[o] - 1) { VOL.v[o] = v; if (m) VOL.m[o] = m; } } }
}
/* Свет и тени. Для каждой точки — короткий луч к свету: если его что-то заслонило, тон ниже. У самого края заслонившей
   формы — тёмная черта. warm — [x, y, радиус, сила]: жар сердца на камне вокруг */
const CASTRAY = Array.from({ length: 9 }, (_, i) => { const s = i + 1; return [Math.round(s * .62), -Math.round(s * .86), s * .66]; });
const VTHIN = new Uint8Array(256), VRAYJ = new Int32Array(9);
function volLight(o = {}) {
  const W = VOL.w, H = VOL.h, { z: Z, v: V, m: M, c: C, x0, y0, x1, y1 } = VOL, rim = o.rim ?? .9, gap = o.gap ?? 5, warm = o.warm, N = CASTRAY.length;
  for (let m = 1; m < VMAT.length; m++) VTHIN[m] = VMAT[m].thin ? 1 : 0; for (let q = 0; q < N; q++) VRAYJ[q] = CASTRAY[q][1] * W + CASTRAY[q][0];
  const X0 = CASTRAY.map(R => W - R[0]), D = CASTRAY.map(R => R[2] + 2.4), K = CASTRAY.map(R => -R[1]);
  for (let y = y0; y <= y1; y++) for (let x = x0, i = y * W + x0; x <= x1; x++, i++) {
    const m = M[i]; if (!m) continue; const z = Z[i], r = VMAT[m]; let v = V[i];
    if (!r.lit) {
      for (let q = 0; q < N; q++) { if (x >= X0[q] || y < K[q]) break; const j = i + VRAYJ[q], n = M[j]; if (n && Z[j] > z + D[q] && !VTHIN[n]) { v -= q < 3 ? 1.55 : 1.05; break; } }
      const a = x > 0 ? Z[i - 1] : -1e9, b = x < W - 1 ? Z[i + 1] : -1e9, c = y > 0 ? Z[i - W] : -1e9, d = y < H - 1 ? Z[i + W] : -1e9; let mx = a, e = i - 1; if (b > mx) { mx = b; e = i + 1; } if (c > mx) { mx = c; e = i - W; } if (d > mx) { mx = d; e = i + W; }
      if (mx - z > gap && !VTHIN[M[e]]) v = Math.min(v - 1, 1.2); else if (c < -1e8 && y > 0 || b < -1e8 && v > 2.4) v += rim;
    }
    let q = r; if (r.tex) { const T = r.tex, f = r.fr, X = Math.floor((x + .5 - f[0]) * f[2] + (y + .5 - f[1]) * f[3] + T.w / 2), U = Math.floor((x + .5 - f[0]) * f[4] + (y + .5 - f[1]) * f[5] + T.h / 2); if (X >= 0 && U >= 0 && X < T.w && U < T.h) { const c = T.d[U * T.w + X]; if (c) { q = T.r[c >> 8 & 255]; v = Math.floor(v) + .5 + ((c & 255) - 128) / 16; } } }
    const n = q.length - 1; let col = q[v < 0 ? 0 : v >= n ? n : v | 0]; if (warm && !r.lit) { const X = x - warm[0], Y = (y - warm[1]) * 1.1, U = (z - warm[5]) * .8, e = X * X + Y * Y + U * U, q = e < warm[2] * warm[2] ? Math.sqrt(e) / warm[2] : 1; if (q < 1) col = mix(col, warm[4] || rgb(255, 120, 36), warm[3] * .55 * Math.round((1 - q) * (1 - q) * 9) / 9); } C[i] = col;
  }
}
/* готовые точки — на холст: те, что дальше zmax, или те, что ближе */
function volPut(b, lo = -1e8, hi = 1e9) { const { w: W, z: Z, m: M, c: C, x0, y0, x1, y1 } = VOL, d = b.d; for (let y = y0; y <= y1; y++) for (let x = x0, i = y * W + x0; x <= x1; x++, i++) if (M[i] && Z[i] > lo && Z[i] <= hi) d[i] = C[i]; }
const volZ = (x, y) => { x |= 0; y |= 0; return x < 0 || y < 0 || x >= VOL.w || y >= VOL.h ? -1e9 : VOL.z[y * VOL.w + x]; };
/* точка на шкуре головы: a — вперёд вдоль черепа, q — место на обводе (0 — темя, 5 — горло, минус — дальняя сторона), e — насколько над шкурой.
   Глаза, брови и складки ложатся на саму форму, поэтому сидят верно при любом повороте головы */
const volSkin = (H, rows, sec) => (a, q, e = 0) => { let i = 0; while (i < rows.length - 2 && rows[i + 1][0] < a) i++; const A = rows[i], B = rows[i + 1], t = clamp((a - A[0]) / (B[0] - A[0]), 0, 1), L = n => lerp(A[n], B[n], t), g = Math.abs(q), j = Math.min(4, g | 0), f = g - j, s = lerp(sec[j][0], sec[j + 1][0], f), h = lerp(sec[j][1], sec[j + 1][1], f), n = Math.hypot(s, h) || 1; return H(a, h * (h > 0 ? L(1) : L(2)) + h / n * e, (s * L(3) + s / n * e) * (q < 0 ? -1 : 1)); };
/* глаза ставятся после света: каждый виден только там, где его не закрывает сама голова. e: [x, y, ширина, высота, глубина, цвет] */
/* Чувства крупных: та же речь глаз, что у героя, только квадрат здесь в 3–5 точек, поэтому форма считается долями: u — от виска к переносью, v — сверху вниз */
const VOLGAZE = {
  keen: (u, v) => v > .3 && v < .8, mad: (u, v) => v > .06 + u * .62, fury: (u, v) => v > u * .52 - .02, sad: (u, v) => v > .06 + (1 - u) * .62, tired: (u, v) => v > .5, dim: (u, v) => v > .5,
  pain: (u, v) => Math.abs(Math.abs(v - .5) * 2 - 1 + u) < .2, glad: (u, v) => { const q = v - Math.abs(u - .5) * 1.1; return q > 0 && q < .43; },
  dizzy: (u, v, right) => (Math.atan2(v - .5, u - .5) + TAU * 2 + Math.floor(G.ft * 7 + (right ? 2 : 0)) * Math.PI / 2) % TAU > 1.6, doubt: (u, v, right) => right || v > .45,
}, volDim = c => (c & 255) + (c >> 8 & 255) + (c >> 16 & 255) < 170, VOLPIT = hex('#15110f');
function volMood(b, list, slack, face) {
  const [m, gx, gy] = face.split(','), X = +gx || 0, Y = +gy || 0, F = VOLGAZE[m], out = [], mid = list.reduce((a, e) => a + e[0], 0) / (list.length || 1);
  for (const [ex, ey, w, h, z, c] of list) {
    const x0 = rn(ex - w / 2), y0 = rn(ey - h / 2), right = list.length > 1 && ex > mid; let n = 0, lit = false; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (volZ(x0 + i, y0 + j) <= z + slack) n++; if (n < w * h * .5) continue;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (volZ(x0 + i, y0 + j) <= z + slack && !volDim(b.get(x0 + i, y0 + j))) b.set(x0 + i, y0 + j, VOLPIT);
    const wow = m === 'wow', fear = m === 'fear', col = m === 'fury' ? mix(c, 0xffffffff, .55) : m === 'dim' ? mix(c, VOLPIT, .62) : c;
    for (let j = wow ? -2 : fear ? -1 : 0; j < h + (wow ? 1 : 0); j++) for (let i = fear ? -1 : 0; i < w + (fear ? 1 : 0); i++) { const x = x0 + i + X, y = y0 + j + Y; const c0 = b.get(x, y); if (volZ(x, y) > z + slack || !c0 || !volDim(c0)) continue; const u = (i + .5) / w, v = (j + .5) / h; if (F ? !F(right ? 1 - u : u, v, right) : fear && Math.abs(u - .5) < .3 && Math.abs(v - .5) < .3) continue; b.set(x, y, col); lit = true; }
    if (lit) out.push(x0, y0);
  }
  return out;
}
function volEyes(b, list, slack, face) { if (face) return volMood(b, list, slack, face); const out = []; for (const e of list) { const x = rn(e[0] - e[2] / 2), y = rn(e[1] - e[3] / 2); let n = 0; for (let j = 0; j < e[3]; j++) for (let i = 0; i < e[2]; i++) if (volZ(x + i, y + j) <= e[4] + slack) n++; if (n < e[2] * e[3] * .5) continue; for (let j = 0; j < e[3]; j++) for (let i = 0; i < e[2]; i++) if (volZ(x + i, y + j) <= e[4] + slack) b.set(x + i, y + j, e[5]); out.push(x, y); } return out; }
/* ---------- большое человекоподобное тело ---------- */
/* L.mesh: body — кольца туловища [место на хребте, вперёд, назад, вбок, поросль], arm и leg — профили, skin — краска,
   head, dress, tool, over — что рисует само существо. Позы и суставы — общие со всеми */
const RING8 = [[1, -.42], [1, .42], [.46, 1], [-.5, 1], [-1, .46], [-1, -.46], [-.5, -1], [.46, -1]];
function drawBulk(b, X, Y, p, L, sim) {
  const R = rigOf(X, Y, p, L), Q = L.mesh, { k, tw, J, S1, S2, E1, H1, E2, H2, l1, l2, wa, two, wl, armed, gc, ha } = R, HIP = J([R.hx, R.hy]), CH = J([R.cx, R.cy]), len = Math.hypot(CH[0] - HIP[0], CH[1] - HIP[1]) || 1, ux = (CH[0] - HIP[0]) / len, uy = (CH[1] - HIP[1]) / len, px = -uy, py = ux;
  /* грудь повёрнута к нам на угол psi: он берётся от плеч, так что в замахе разворачивается весь корпус */
  const psi = Math.asin(clamp((Q.yaw ?? .12) + (R.o2 - R.o1) / (Q.span ?? 15), .05, .92)), cp = Math.cos(psi), sp = Math.sin(psi);
  const B = (t, f, s) => [HIP[0] + ux * t * len + px * (cp * f - sp * s) * k, HIP[1] + uy * t * len + py * (cp * f - sp * s) * k, (sp * f + cp * s) * k];
  const c = { b, p, L, Q, R, k, B, psi, cp, sp, sim, HIP, CH, U: [ux, uy], F: [px * cp, py * cp, sp], hot: !!L.hot, eyes: [], warm: null, X, Y };
  const loft = Q.hide ? (r, m, o) => volHide(r, m, { open: o.open, v: o.v, grow: o.grow, tone: (i, j) => (hash2(i, j, o.seed || 1) - .5) * (o.jit ?? .5) }) : volLoft;
  volBegin(b);
  /* туловище: у плеч точки оболочки тянутся за руками, поэтому поднятая рука тянет за собой бок */
  const sw = Q.sw ?? 6, n1 = B(.8, 0, sw), n2 = B(.8, 0, -sw), d1 = [S1[0] - n1[0], S1[1] - n1[1]], d2 = [S2[0] - n2[0], S2[1] - n2[1]], jag = Q.jag ?? .1;
  c.body = Q.body.map((q, i) => { const [t, F, K, S, g = 0] = q, m = (F - K) / 2, h = (F + K) / 2, w = clamp((t - .4) / .5, 0, 1) * clamp((1.6 - t) / .5, 0, 1); return { c: B(t, m, 0), p: RING8.map(([f, s], j) => { const e = 1 + (hash2(i, j, Q.seed) - .5) * jag, v = B(t + (hash2(i, j, Q.seed + 2) - .5) * jag * .4, m + h * f * e, S * s * e), d = s > 0 ? d1 : d2, a = w * smooth(Math.abs(s) * 1.3 - .3) * .8; v[0] += d[0] * a; v[1] += d[1] * a; v.push(g ? g - f * .35 + (hash2(i, j, Q.seed + 4) - .5) * .5 : 0); return v; }) }; });
  loft(c.body, Q.skin, { seed: Q.seed, jit: Q.jit ?? .5, grow: Q.moss, round: Q.round });
  { const e = c.body[c.body.length - 1], f = e.p; for (let i = 1; i + 1 < f.length; i++) volFace(f[0], f[i], f[i + 1], [e.c[0] - ux * 9, e.c[1] - uy * 9, e.c[2] - 9], Q.skin, { grow: Q.moss }, i); }
  const legAt = (l, z, v, seed) => { const A = [...J(l.a), z], M = [...J(l.m), z + .7 * k], E = [...J(l.e), z], r = limbRings(A, M, E, Q.leg, k, { seed, fine: true, jag: jag * .5 }); loft(r, Q.legSkin || Q.skin, { open: true, seed, jit: Q.jit ?? .5, v, round: Q.round }); (Q.foot || volFoot)(c, l, z, v); return r; };
  c.leg2 = legAt(l2, -(Q.hipZ ?? 4.4) * k, -1.1, Q.seed + 21); c.leg1 = legAt(l1, (Q.hipZ ?? 4.4) * k, 0, Q.seed + 22);
  /* руки: ближняя стоит перед боком, дальняя выходит из-за груди, когда тянется вперёд или к рукояти */
  const z1 = (Q.armZ ?? 8) * cp * k, fr = Math.max(two, inv01(p.bx, -2, 9)), z2 = -(Q.armZ ?? 8) * cp * k * .8; c.z1 = z1; c.zh1 = p.wback ? -15 * k : z1 + (Q.handZ ?? 3) * k; c.zh2 = lerp(z2, p.wback ? z2 : Q.farZ === undefined ? c.zh1 : lerp(Q.farZ * k, c.zh1, two), fr); if (p.up2) c.zh2 = lerp(c.zh2, ((Q.headZ ?? 9) + 5.4) * k, p.up2); /* up2 — дальняя кисть выносится перед лицом */
  const armAt = (S, E, H, a, m, h, v, seed) => { const r = limbRings([S[0], S[1], a], [E[0], E[1], m], [H[0], H[1], h], Q.arm, k, { seed, fine: true, jag: jag * .5, moss: Q.armMoss && ((i, j) => Q.armMoss(i, j, seed)) }); loft(r, Q.armSkin ? (i, j) => Q.armSkin(i, j, seed) : Q.skin, { open: true, seed, jit: Q.jit ?? .5, v, grow: Q.moss, round: Q.round }); return r; };
  c.arm2 = armAt(S2, E2, H2, z2, lerp(z2, c.zh1 - 2.4 * k, fr * .7), c.zh2, -1, Q.seed + 31); c.arm1 = armAt(S1, E1, H1, z1, z1 + 2 * k, c.zh1, 0, Q.seed + 32);
  if (Q.dress) Q.dress(c); if (Q.guard && L.shield && !p.noShield) Q.guard(c); if (armed && Q.tool) Q.tool(c, H1, wa, wl, c.zh1);
  const hm = Q.hand || Q.skin, hk = k * (L.palm || 1); volHand(H1, E1, hk, c.zh1, hm, { op: armed ? 0 : p.op1 || 0, grip: armed, wa, back: true, claw: Q.claw }); volHand(H2, E2, hk, c.zh2, hm, { op: two > .5 ? 0 : p.op2 || 0, grip: two > .5 || c.grip2 !== undefined, wa: two > .5 ? wa : c.grip2 ?? wa, v: two > .5 ? -.5 : -.8, claw: Q.claw }); /* grip2 — угол того, что держит дальняя рука */
  /* шея уходит в спину; дальше голова в своих клетках: at(u, v, z) */
  const cs = Math.cos(ha), sn = Math.sin(ha), hz = (Q.headZ ?? 9) * k; const hs = Q.headS || 1; c.at = (u, v, z = 0) => [gc[0] + (u * cs - v * sn) * hs, gc[1] + (u * sn + v * cs) * hs, hz + z]; c.plate = (a, m, v, z = 0) => { const q = []; for (let i = 0; i < a.length; i += 2) q.push(c.at(a[i], a[i + 1], z)); volPoly(q, m, v); };
  if (Q.neck) { const [t, r0, r1, u, v] = Q.neck, a = B(t, 0, 0), e = c.at(u, v); loft(limbRings([a[0], a[1], 2 * k], [lerp(a[0], e[0], .5), lerp(a[1], e[1], .5), 4 * k], [e[0], e[1], 5 * k], [[0, r0, r0, r0 * .8], [1, (r0 + r1) / 2, (r0 + r1) / 2, r1 * .9], [2, r1, r1, r1 * .8]], k, { seed: Q.seed + 12 }), Q.neckM || Q.skin, { open: true, seed: Q.seed + 12, v: -.6 }); }
  if (gc[1] > -70) Q.head(c); if (Q.over) Q.over(c); volLight({ gap: Q.gap ?? 5, warm: c.warm });
  /* след удара ложится между телом и оружием */
  /* круг от вихря идёт ровно по концу оружия */
  const cut = c.zh1 - (Q.lift ?? 6) * k, rr = p.ring && armed && p.ring.r ? p.ring.r * k + R.W.len * R.wk : 0, ring = rr ? { ...p.ring, rx: rr, ry: p.ring.ry * rr / p.ring.rx, y: (p.ring.y - 4) * k + 2, th: .3, skip: R.W.hw > 12 ? R.W.hw * R.wk / rr : 0 } : p.ring; if (ring) halo(b, R.cx, R.cy + ring.y, ring, ring.c || L.weapon, true);
  if (armed && (p.smear && !p.ring || Q.mid)) { volPut(b, -1e8, cut); if (p.smear && !p.ring) ribbon(b, p.smear, H1[0] + .5, H1[1] + .5, wa, R.W.len * R.wk, wl); if (Q.mid) Q.mid(c); volPut(b, cut); } else volPut(b);
  const eyes = p.face ? volMood(b, c.eyes, 3, p.face) : []; if (!p.face) for (const e of c.eyes) { const x = rn(e[0] - e[2] / 2), y = rn(e[1] - e[3] / 2); if (volZ(e[0], e[1]) > e[4] + 3) continue; b.rect(x, y, e[2], e[3], e[5]); eyes.push(x, y); } if (Q.last) Q.last(c); if (ring) halo(b, R.cx, R.cy + ring.y, ring, ring.c || L.weapon, false);
  return { eyes, tip: armed ? [H1[0] + Math.cos(wa) * R.W.len * wl, H1[1] + Math.sin(wa) * R.W.len * wl] : null, neck: R.neck, crest: R.crest, tails: R.tails, hand: H1, hand2: H2, oa: undefined, wa, wl, head: gc, heart: c.heart || CH, bone: { head: [gc, gc], body: [CH, HIP], arm1: [E1, H1, S1], arm2: [E2, H2, S2], leg1: [J(l1.a), J(l1.e), J(l1.m)], leg2: [J(l2.a), J(l2.e), J(l2.m)] } };
}
/* босая ступня: пятка, подъём, три пальца */
function volFoot(c, l, z, v) {
  const { k, R, Q } = c, E = R.J(l.e), an = (-l.pitch * 42 + R.rot) * RAD, cs = Math.cos(an), sn = Math.sin(an), q = (u, w) => [E[0] + (u * cs - w * sn) * k, E[1] + (u * sn + w * cs) * k], m = Q.foot1 || Q.skin;
  volSlab([q(-3.6, 1), q(-3, -2.2), q(1.7, -2.6), q(4.2, -.4), q(4.6, 3.1), q(-3.8, 3.1)], z + .6 * k, 3 * k, 1.3 * k, m, { v, seed: 5, jit: .4 });
  for (let i = 0; i < 3; i++) { const u = 2.9 + i * 1.35, w = .5 + i * .35; volSlab([q(u, w), q(u + 1.3, w + .25), q(u + 1.75, 3.1), q(u - .1, 3.1)], z + (3.1 - i * .5) * k, .9 * k, .42 * k, m, { v: v + .1, seed: i }); }
}
/* кисть: ладонь продолжает предплечье, пальцы из двух фаланг лежат на рукояти или раскрыты веером */
function volHand(h, e, k, z, m, { op = 0, grip = false, wa = 0, v = 0, claw = 0, back = false }) {
  const a = Math.atan2(h[1] - e[1], h[0] - e[0]), ux = Math.cos(a), uy = Math.sin(a);
  if (grip) {
    const sx = Math.cos(wa), sy = Math.sin(wa); let tx = -sy, ty = sx; if (tx * ux + ty * uy < 0) { tx = -tx; ty = -ty; } const on = (i, j, d) => [h[0] + (sx * i + tx * j) * k, h[1] + (sy * i + ty * j) * k, z + d * k];
    volStrand([h[0] - ux * 2.6 * k, h[1] - uy * 2.6 * k, z + .4 * k], on(0, -.6, .8), 2.8 * k, 2.9 * k, m, v, { d: .9 });
    if (back) { /* ближняя рука: видна тыльная сторона, над рукоятью выступают костяшки */
      const q = (i, j, d) => on(i, j, d); volSlab([q(-2.8, -1.9), q(2.7, -1.9), q(3, .3), q(2.5, 1.5), q(-2.5, 1.5), q(-3, .2)], z + .6 * k, 2.1 * k, .9 * k, m, { v: v + .1 });
      for (let i = 0; i < 4; i++) { const u = (i - 1.5) * 1.42; volStrand(on(u * .96, .5, 2.5), on(u, 2.05, 2.1), .7 * k, .76 * k, m, v + .45, { lo: 3, u: .45 }); volStrand(on(u, 2.05, 2.1), on(u, 2.75, .6), .74 * k, .62 * k, m, v - .8, { lo: 2.6, u: .45 }); }
      return; }
    for (let i = 0; i < 4; i++) { const u = (i - 1.5) * 1.46, l = i === 1 || i === 2 ? 2.3 : 1.95; volStrand(on(u, -1.3, 1.8), on(u, l * .5, 2.4), .8 * k, .78 * k, m, v + .3, { lo: 3.1, u: .5 }); volStrand(on(u, l * .5, 2.4), on(u * .97, l, 1.2), .76 * k, .6 * k, m, v - .7, { lo: 3, u: .5 }); }
    volStrand(on(-1.9, -1.3, 1.4), on(-3.2, .2, 2.1), 1 * k, .86 * k, m, v); volStrand(on(-3.2, .2, 2.1), on(-2.8, 1.5, 1), .8 * k, .62 * k, m, v - .5); return;
  }
  const curl = lerp(1.62, .16, smooth(clamp(op, 0, 1))), side = ux >= -.08 ? 1 : -1, x = h[0] + ux * .7 * k, y = h[1] + uy * .7 * k, go = (q, d, l, zz) => [q[0] + Math.cos(d) * l * k, q[1] + Math.sin(d) * l * k, zz];
  volStrand([h[0] - ux * 2.4 * k, h[1] - uy * 2.4 * k, z], [x + ux * 1.4 * k, y + uy * 1.4 * k, z], 2.7 * k, 2.8 * k, m, v, { d: .7 });
  const T0 = [x - ux * .9 * k + uy * side * 1.7 * k, y - uy * .9 * k - ux * side * 1.7 * k, z + 1.6 * k], ta = a - side * lerp(.15, 1.05, op), T1 = go(T0, ta, 1.9, z + 2 * k), T2 = go(T1, ta + side * lerp(1, .3, op), 1.5, z + (op > .5 ? 1 : 2.4) * k); volStrand(T0, T1, 1.05 * k, .92 * k, m, v); volStrand(T1, T2, .88 * k, .6 * k, m, v - .3);
  for (let i = 0; i < 4; i++) { const q = (i - 1.5) * side, d = a + q * lerp(.04, .24, op), b0 = [x + (ux * 1.3 - uy * q * 1.28) * k, y + (uy * 1.3 + ux * q * 1.28) * k, z + .8 * k], l = [1.8, 2.15, 2.1, 1.65][i], a1 = d + side * curl * .55, M = go(b0, a1, l, z + (op > .5 ? .8 : 2) * k), E = go(M, a1 + side * curl * 1.05, l * .85, z + .5 * k); volStrand(b0, M, .92 * k, .82 * k, m, v + .25, { lo: 2.7 }); volStrand(M, E, .8 * k, (claw ? .3 : .6) * k, m, v - .15, { lo: 2.5 }); }
}
/* ткань от пояса вниз. Складки — ровные полосы от пояса до подола, подол ложится на бёдра и рвётся.
   o: t — место пояса, r — [вперёд, назад, вбок], len — длина в k, long — насколько длиннее спереди, sway — ход живой пряди,
   arc — [откуда, докуда] вокруг пояса: 0 — перед, 1 — спина; фартук занимает только переднюю часть,
   hang — тяжёлая ткань: висит от пояса отвесно, и лишь колено, ушедшее вперёд или назад, выносит её за собой */
function volKilt(c, m, o) {
  const { k, B, R, HIP } = c, n = o.n || 18, l1 = R.l1, l2 = R.l2, J = R.J, K1 = J(l1.m), K2 = J(l2.m), tr = (o.thigh || 4.6) * k, [F, Bk, S] = o.r, sway = o.sway || [0, 0], m0 = (F - Bk) / 2, h0 = (F + Bk) / 2, rows = o.rows || [0, .3, .62, .88, 1], P = rows.map(() => []), tone = [];
  const legs = [[J(l1.a), K1, c.leg1, 1.35], [K1, J(l1.e), c.leg1, 1.15], [J(l2.a), K2, c.leg2, 1.35], [K2, J(l2.e), c.leg2, 1.15]], over = (x, y, z) => { for (const [A, M, g, q] of legs) { const dx = M[0] - A[0], dy = M[1] - A[1], t = clamp(((x - A[0]) * dx + (y - A[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1.1), d = Math.hypot(x - A[0] - dx * t, y - A[1] - dy * t), r = tr * q; if (d < r) z = Math.max(z, g[2].c[2] + k + Math.sqrt(r * r - d * d) + 1.1 * k); } return z; };
  const kf = Math.max(K1[0], K2[0]) + tr * .6, kb = Math.min(K1[0], K2[0]) - tr * .75;
  const Tf = B(o.t, F, 0)[0], Tb = B(o.t, -Bk, 0)[0], push = [Math.max(0, kf - Tf) * .85, Math.min(0, kb - Tb) * .85];
  for (let i = 0; i <= n; i++) {
    const a = lerp(o.arc ? o.arc[0] : -.1, o.arc ? o.arc[1] : 1.1, i / n) * Math.PI, u = (a / Math.PI + .1) / 1.2, f = Math.cos(a), s = Math.sin(a), T = B(o.t, m0 + h0 * f, S * Math.max(s, -.4)), q = clamp(1 - Math.abs(u - (o.mid ?? .36)) / (o.wide ?? .2), 0, 1), L = (o.len + (o.long || 0) * smooth(q * 1.4) + (hash2(i, 3, o.seed || 1) - .5) * (o.rag ?? 1.4)) * k, w = Math.sin(G.t * 1.9 + i * .55) * .22 * k, xf = o.hang ? T[0] + (T[0] - HIP[0]) * .2 + push[0] * smooth(clamp((.62 - a / Math.PI) / .55, 0, 1)) + push[1] * smooth(clamp((a / Math.PI - .55) / .5, 0, 1)) : lerp(T[0], lerp(kf, kb, u), clamp(L / (9 * k), .3, .85) * .85), z1 = Math.max(T[2], s * (7.4 * k + tr) * .9) + 1.3 * k, e = (i & 1 ? .34 : -.34) * k;
    rows.forEach((v, j) => { const g = v * (2 - v), x = lerp(T[0], xf, g) + (sway[0] + w) * v * v, y = Math.min(T[1] + L * v, c.Y + 1 + R.lowY(x - c.X)); P[j].push([x, y, over(x, y, lerp(T[2] + .7 * k, z1, g)) + e * v]); });
    /* свет: полоса смотрит вперёд — светлее, к спине темнее, впадины складок — на тон ниже */
    tone.push(3.7 + Math.cos(a * .9 + .1) * .9 + [-.9, .5, .1, .7][(i + (o.seed || 1)) & 3] * (o.fold ?? 1) + (o.v || 0));
  }
  for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < n; i++) { const a = P[j][i], b = P[j][i + 1], d = P[j + 1][i + 1], e = P[j + 1][i], v = tone[i] - (j === 0 ? .7 : 0) - (j === rows.length - 2 ? o.hem ?? .8 : 0); volTri(a, b, d, m, v); volTri(a, d, e, m, v); }
  return P;
}
/* Плащ: полотно огибает спину от ближнего плеча до дальнего и висит на живой цепочке sim.cape.
   o: w — [ширина у плеч, у подола] в k, d — [вынос к нам у плеч, у подола], from — [угол ближнего края у плеч, у подола], rag — рваность, trim — краска каймы */
function volCape(c, m, o) {
  const q = c.sim && c.sim.cape; if (!q) return; const { k, R } = c, a = hangFrom(q, R.neck), n = a.length, N = 12, P = [], fl = x => c.Y + 1 + R.lowY(x - c.X), rear = c.p.rear;
  for (let j = 0; j <= n; j++) {
    const i = Math.min(j, n - 1), A = a[Math.max(0, i - 1)], D = a[Math.min(n - 1, i + 1)], l = Math.hypot(D.x - A.x, D.y - A.y) || 1, dx = (D.x - A.x) / l, dy = (D.y - A.y) / l, u = i / (n - 1), w = lerp(o.w[0], o.w[1], u) * k, d = lerp(o.d[0], o.d[1], u) * k, t0 = lerp(o.from[0], o.from[1], u) * RAD, row = [];
    for (let e = 0; e <= N; e++) { const th = lerp(t0, TAU - t0 * .8, e / N), wave = Math.sin(e * 1.9 + G.t * 1.6 - i * .7) * .35 * k * u, f = Math.cos(th) * w + wave, z = Math.sin(th) * d * (rear ? -1 : 1) + (rear ? 11 * k : 0) + (e & 1 ? .5 : -.5) * k * u, g = j === n ? (.4 + hash2(e, 3, o.seed || 1) * 2.2) * k * (o.rag ?? 1) : 0, x = a[i].x + dy * f + dx * g, y = a[i].y - dx * f + dy * g; row.push([x, Math.min(y, fl(x)), z]); } P.push(row);
  }
  for (let e = 0; e < N; e++) {
    const th = lerp(lerp(o.from[0], o.from[1], .6) * RAD, TAU - 1, (e + .5) / N), out = th < Math.PI, v = (out || rear ? 2.9 + 2.2 * (Math.cos(th) * SUN3[0] + Math.sin(th) * .5) : 1.1) + [-1.05, .5, -.1, .95][e & 3] * (out ? 1 : .5);
    for (let j = 0; j < n; j++) { const A = P[j][e], B = P[j][e + 1], C = P[j + 1][e + 1], D = P[j + 1][e], t = v - (j === 0 ? .8 : 0); volTri(A, B, C, m, t); volTri(A, C, D, m, t); }
  }
  if (o.trim) for (let e = 0; e < N / 2; e++) { const A = P[n - 1][e], B = P[n - 1][e + 1], h = (z, y) => [z[0], Math.min(z[1] + y, fl(z[0])), z[2] + .6]; volPoly([h(A, -1.9 * k), h(B, -1.9 * k), h(B, -.9 * k), h(A, -.9 * k)], o.trim, 2.7 + [-1.05, .5, -.1, .95][e & 3]); }
  if (o.trim) for (let j = 1; j < n; j++) { const A = P[j][0], B = P[j + 1][0], A1 = P[j][1], B1 = P[j + 1][1], h = (p, q, s) => [lerp(p[0], q[0], s), lerp(p[1], q[1], s), p[2] + .8]; volPoly([A, h(A, A1, .7), h(B, B1, .7), B], o.trim, 3); }
}
