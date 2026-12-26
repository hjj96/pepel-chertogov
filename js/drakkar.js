'use strict';
/* Драккар. Киль переходит в штевень, штевень — в шею змея, шея — в голову: одна резная деталь. Борт поднимается по её спине и сходит на нет,
   брюшные щитки начинаются у киля и доходят до самой челюсти. На корме тот же брус свёрнут хвостом.
   Рисунок один на все корабли, меняется только размер. */

/* гнутый брус вдоль кривой C. W(t) — полутолщина; paint(q, s, lit, t) — цвет: q — поперёк от −1 до 1, s — путь от начала, lit — насколько эта сторона повёрнута к свету */
function spar(b, C, W, paint) {
  const n = C.length, S = new Float32Array(n), R = i => W(i / (n - 1)); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; C.forEach(([x, y], i) => { if (i) S[i] = S[i - 1] + Math.hypot(x - C[i - 1][0], y - C[i - 1][1]); const w = R(i) + 2; x0 = Math.min(x0, x - w); x1 = Math.max(x1, x + w); y0 = Math.min(y0, y - w); y1 = Math.max(y1, y + w); });
  x0 = Math.floor(x0); y0 = Math.floor(y0); const w = Math.ceil(x1) - x0 + 1, h = Math.ceil(y1) - y0 + 1, D = new Float32Array(w * h).fill(1e9), I = new Int32Array(w * h);
  for (let i = 0; i < n; i++) { const [cx, cy] = C[i], r = R(i) + 1; for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) { const j = (y - y0) * w + x - x0, d = (x + .5 - cx) ** 2 + (y + .5 - cy) ** 2; if (d < D[j]) { D[j] = d; I[j] = i; } } }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const j = y * w + x; if (D[j] > 1e8) continue; const i = I[j], r = R(i), a = C[Math.max(0, i - 3)], c = C[Math.min(n - 1, i + 3)], dx = c[0] - a[0], dy = c[1] - a[1], m = Math.hypot(dx, dy) || 1, nx = -dy / m, ny = dx / m, q = ((x + x0 + .5 - C[i][0]) * nx + (y + y0 + .5 - C[i][1]) * ny) / r; if (Math.abs(q) > 1 || D[j] > (r + .3) ** 2) continue; const v = paint(q, S[i], q * (nx * .45 - ny * .9), i / (n - 1), r); if (v) b.set(x + x0, y + y0, v); }
  return S[n - 1];
}
const wayOf = P => { const q = bend(P, false, .5), o = []; for (let i = 0; i < q.length; i += 2) o.push([q[i], q[i + 1]]); return o; };
/* накладная резьба: свет по верхней кромке, тень по нижней, вокруг — тёмный шов там, где она лежит на другой (seam: false — без шва) */
function carvedOn(b, pts, r, k, o = {}) {
  const q = bend(pts, true, 1.2), pal = o.tint || r, n = pal.length - 1; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < q.length; i += 2) { x0 = Math.min(x0, q[i]); x1 = Math.max(x1, q[i]); y0 = Math.min(y0, q[i + 1]); y1 = Math.max(y1, q[i + 1]); } x0 = Math.floor(x0) - 2; y0 = Math.floor(y0) - 2; const m = new Buf(Math.ceil(x1) - x0 + 3, Math.ceil(y1) - y0 + 3); m.poly(q.map((v, i) => i & 1 ? v - y0 : v - x0), 1);
  const at = (x, y) => m.get(x, y); if (o.seam !== false) for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (!at(x, y) && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) && b.get(x + x0, y + y0)) b.set(x + x0, y + y0, r[o.seam ?? 0]);
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { if (!at(x, y)) continue; let c = k; if (!o.flat) { if (!at(x, y - 1)) c += 3; else if (!at(x, y - 2)) c += 1; if (!at(x, y + 1)) c -= 2; } if (o.shade) { const v = o.shade(x + x0, y + y0, c); if (v === null) continue; c = v; } b.set(x + x0, y + y0, pal[clamp(Math.round(c), 0, n)]); }
}
/* завиток: лента, что сворачивается к середине. a — откуда входит, turn — сколько оборотов, side — куда крутит */
function scroll(x, y, R0, R1, a, turn, side) { const o = []; for (let i = 0; i <= 60; i++) { const u = i / 60, t = a + side * u * turn * TAU, q = lerp(R0, R1, Math.pow(u, .8)); o.push([x + Math.cos(t) * q, y + Math.sin(t) * q]); } return o; }

const GULLET = ramp('#140707 #2c0d0c #6d2019 #a23a2a'), TUSK = ramp('#6a5d3e #a99a70 #e2d9b2 #fbf5d8');
/* Лицо змея поверх конца шеи. (x, y) — середина черепа, dir — куда смотрит, s — размер; клетки сетки: вперёд и вниз.
   Затылок и горло уже нарисованы шеей, поэтому шва сзади нет — только резная складка за щекой */
function dragonFace(b, x, y, dir, s, r, o = {}) {
  const a = (o.tilt ?? 4) * RAD, c = Math.cos(a), z = Math.sin(a), P = A => A.map(([u, v, k]) => [x + (u * c - v * z) * s * dir, y + (u * z + v * c) * s, k]), F = A => P(A).flatMap(q => [q[0], q[1]]), k = o.k ?? 3, n = r.length - 1, T = v => r[clamp(Math.round(v), 0, n)], fine = s > .95, mid = s > .66, GUL = o.mono ? [r[0], r[0], r[1], r[3]] : GULLET, TSK = o.mono ? [r[3], r[4], r[n - 1], r[n]] : TUSK;
  const gr = (px, py, v) => v + (fine && v === k && vnoise(px / 6, py / 2.2, 7) > .72 ? -1 : 0), part = (A, t, w = {}) => carvedOn(b, P(A), r, t, { shade: gr, ...w }), ribbon = (A, w, t) => spar(b, wayOf(P(A)), w, (q, S, l) => T(t + (l > .15 ? 2.4 : l < -.3 ? -1.4 : .8)));
  /* нижняя челюсть переходит прямо в горло; под ней прядь бороды */
  part([[21, 13], [27.6, 13], [28.6, 18], [25.4, 23.4], [19, 27, 1], [21.4, 21.6], [19, 17.4]], k - 1);
  part([[8, 6], [16, 7.6], [24, 9], [30, 8.8], [34.4, 6.4], [36.6, 3.4, 1], [39, 7.4], [37, 12], [30.6, 15], [22, 16], [14, 17.6], [8, 21], [2, 24], [-1, 14]], k, { seam: false });
  /* пасть: тёмная, без лишних линий */
  b.poly(F([[9, 3], [16, .6], [24, -2.6], [32, -4.4], [39.6, -5.4], [38, 0], [35.4, 4.6], [30, 8], [24, 8.2], [16, 6.8]]), GUL[0]); b.poly(F([[10, 3.4], [17, 2.8], [22, 4.6], [18, 6.8]]), GUL[1]);
  /* язык красный, вьётся наружу */
  if (mid) { spar(b, wayOf(P([[14, 5], [21, 4.6], [28, 3], [34.6, 2.4], [40, 4.4], [45, 3.2], [47.4, -.4]])), t => s * lerp(1.7, .7, t), (q, S, l) => GUL[l > .1 ? 3 : 2]); }
  /* зубы: крупные, редкие */
  const tooth = (u, v, h, w = 1.9) => { b.poly(F([[u - w, v], [u + w, v], [u + .3, v + h]]), TSK[2]); if (fine) b.path(F([[u + w - .6, v], [u + .3, v + h - .8]]), TSK[1]); };
  if (mid) { tooth(33.6, 7.4, -7, 1.7); tooth(26.4, 8.8, -4.4, 1.6); if (fine) tooth(20.4, 8.4, -3.4, 1.5); }
  /* череп и верхняя челюсть: одной линией от темени до носа */
  part([[-7, -6], [-2, -11.4], [4, -13.4], [10, -13.6], [15.6, -11.8], [21, -9.6], [27, -9.2], [32.6, -10.6], [37.4, -13], [42, -12.2], [44.4, -8.4], [42.4, -5.4], [36, -4.4], [29, -3.2], [22, -.8], [16, 2.4], [11.6, 6.6], [9, 12], [2, 14.6], [-4, 10], [-8, 2]], k, { seam: false });
  /* складка за щекой: тень и светлая кромка, загнута к горлу */
  if (mid) { const L = wayOf(P([[-1.6, -9.6], [-5.4, -4], [-5.8, 3], [-2.6, 9], [3.4, 13.6], [9.6, 14.6]])); spar(b, L, () => Math.max(.8, 1.15 * s), (q, S, l) => T(q * dir < 0 ? 0 : k + 2)); }
  if (mid) { tooth(39.4, -5.8, 7.6, 1.9); tooth(32.6, -4.6, 4.6, 1.7); if (fine) tooth(26.6, -3, 4, 1.6); }
  /* губа лентой: от ноздри до щеки, там свёрнута */
  { const [cx, cy] = P([[4.6, 1.4]])[0], a0 = dir > 0 ? .62 : Math.PI - .62, Q = scroll(cx, cy, 6 * s, (fine ? 1 : 2.4) * s, a0, fine ? 1.3 : .7, dir), way = P([[42.6, -6.4], [36, -5.4], [29, -4.2], [22, -1.8], [15.6, 1.6], [10.8, 5]]).map(q => [q[0], q[1]]); const C = wayOf([...way, ...Q.filter((q, i) => i % 5 === 2)]); if (mid) { spar(b, C, () => 1.75 * s, () => T(0)); spar(b, C, () => Math.max(.8, 1.05 * s), (q, S, l) => T(k + (l > -.1 ? 3 : 1))); } else spar(b, wayOf(way), () => .8, () => T(k + 2)); }
  /* ноздря завитком */
  if (mid) { const [hx, hy] = P([[38.8, -9.4]])[0], Q = scroll(hx, hy, 4.2 * s, .9 * s, dir > 0 ? -2.5 : Math.PI + 2.5, 1.02, dir); spar(b, Q, t => lerp(1.2, .9, t) * s, (q, S, l) => T(k + (l > .1 ? 3 : 1))); const m = Math.max(1, Math.round(1.7 * s)); b.rect(Math.round(hx - m / 2), Math.round(hy - m / 2), m, m, T(0)); }
  if (fine) for (const u of [23.4, 27.4, 31.4]) b.path(F([[u - .6, -9], [u + 1, -5.8]]), T(k - 2));
  /* глазница и квадратный глаз */
  b.poly(F([[6, -6.4], [10.4, -10.4], [18, -8.6], [15.4, -4.6], [10, -3.4]]), T(0)); const [ex, ey] = P([[12, -7]])[0]; { const e = o.eye || hex('#f2c14e'), m = Math.max(2, Math.round(2.9 * s)); b.rect(Math.round(ex - m / 2), Math.round(ey - m / 2), m, m, e); }
  /* бровь начинается на переносице и уходит назад рогом */
  { const C = wayOf(P([[25, -8.6], [19.6, -11.4], [13.6, -14.2], [7, -14.8], [0, -14.2], [-7, -15.4], [-14, -19.4], [-20, -25.4], [-23, -32]])), w = t => s * (t < .3 ? lerp(.9, 2.5, smooth(t / .3)) : t < .55 ? lerp(2.5, 3.3, smooth((t - .3) / .25)) : lerp(3.3, .7, (t - .55) / .45)); spar(b, C, t => w(t) + 1, (q, S, l, t) => t < .56 ? T(0) : 0); spar(b, C, w, (q, S, l, t, R) => T(l > .35 ? k + 3 : l > -.3 ? k + 1 : k - 1)); if (mid) for (let i = 0; i < 4; i++) { const p = C[Math.round(C.length * (.6 + i * .085))], q = C[Math.round(C.length * (.6 + i * .085)) + 3], m = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, R = w(.6 + i * .085) - .6; b.path([p[0] - (q[1] - p[1]) / m * R, p[1] + (q[0] - p[0]) / m * R, p[0] + (q[1] - p[1]) / m * R, p[1] - (q[0] - p[0]) / m * R], T(k - 2)); } }
  return [ex, ey];
}
/* грива: завитки растут из хребта один из-под другого, к корпусу мельчают. C — ось шеи снизу вверх, W — её полутолщина */
function maneOn(b, C, W, dir, s, r, o = {}) {
  const N = C.length - 1, S = [0]; for (let i = 1; i <= N; i++) S[i] = S[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1]); const k = o.k ?? 3, n = o.locks ?? 7, end = S[N] - (o.skip ?? 9) * s; let d = 0; const L = []; for (let i = 0; i < n; i++) { const z = s * lerp(1.12, .6, i / Math.max(1, n - 1)); L.push([end - d, z, i]); d += 7.5 * z; }
  for (const [at, z, j] of L.reverse()) { let i = S.findIndex(v => v >= at); if (i < 0) i = N; const a = C[Math.max(0, i - 4)], c = C[Math.min(N, i + 4)], m = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, tx = -(c[0] - a[0]) / m, ty = -(c[1] - a[1]) / m, nx = -dir * ty, ny = dir * tx, w = W(i / N), P = A => A.map(([v, t, q]) => [C[i][0] + nx * (w * .62 + v * z) + tx * t * z, C[i][1] + ny * (w * .62 + v * z) + ty * t * z, q]);
    carvedOn(b, P([[-3, -5], [3, -7], [9, -5.4], [13, -.6], [13.6, 5.4, 1], [10.4, 2.6], [6.4, 2.4], [3.6, 5.4], [-3, 9]]), r, k + (j & 1 ? 0 : 1), { tint: o.tint }); if (z > .72) b.path(bend(P([[1, -2.6], [6, -2.6], [10, .4]]), false, 1.4), (o.tint || r)[Math.max(0, k - 2)]); }
}
/* брус целиком: C — ось снизу вверх, W — полутолщина. Перед в поперечных щитках, бок в чешуе, по хребту светлая кромка. from — где начинается чешуя */
function serpentSpar(b, C, W, dir, s, r, o = {}) {
  const k = o.k ?? 3, n = r.length - 1, T = v => r[clamp(Math.round(v), 0, n)], p = 5.4 * s, bp = 4.4 * s, from = o.from ?? 0, to = o.to ?? 1e9, seed = o.seed || 1;
  return spar(b, C, W, (q, t, l, e, R) => { const f = q * dir, L = l * 1.7, px = 1 / R; /* f: перед +1, хребет −1 */
    if (f > .4) { if (f > 1 - px * 1.05) return T(l > .2 ? k + 3 : 0); if (f < .4 + px * 1.05) return T(0); if (t > from - 26 * s && t < to && ((t + f * 1.6 * s) / bp % 1) < 1 / bp) return T(k - 2); return T(k + 1.3 + L); }
    if (f < -1 + px * 1.05) return T(l > .1 ? k + 3.4 : l > -.4 ? k + 1 : 0);
    if (s > .9 && t > from && t < to) { const u = (f + 1) / 1.4 * 2, row = Math.floor(t / p), d = t / p - row, A = u + (row & 1) * .5, g = (A - Math.floor(A)) * 2 - 1, arc = 1 - Math.sqrt(Math.max(0, 1 - g * g)), gone = smooth((t - from) / (22 * s)); if (hash2(Math.floor(A) + 9, row, seed) < gone * 1.4) { const v = (d - arc * .62) * p; if (v < 0) return T(k - 1 + L * .6); if (v < 1) return T(0); if (v < 2.1) return T(k + 2.4 + L); return T(k + .6 + L); } }
    if (s > .7 && t < from && Math.abs(f + .5) < px * .55) { const v = t % (7.4 * s); if (v < 1) return T(0); if (v < 2) return T(k + 3); }
    return T(k + .2 + L + (vnoise(t / 11, q * 3, seed + 4) > .7 ? -1 : 0)); });
}
/* X — середина, base — низ киля. o: L — полудлина до штевня, H — высота борта, up — высота шеи над бортом, s — размер резьбы, dir — где голова,
   deck — ровная часть палубы, skip(i, h, u) — где доски выпали. Возвращает верх борта: at(u) → [x, y] */
function drakkar(b, X, base, r, o) {
  const { L, H, s = 1, dir = 1, seed = 1, k = 3 } = o, n = r.length - 1, P = o.planks || 7, up = o.up ?? 80 * s, flat = o.flat ?? .56, Hs = o.stem ?? H * 1.12, Hj = Hs + up * .3, T = c => r[clamp(Math.round(c), 0, n)], pw = o.pow || 3, gold = o.gold || HUE.gold;
  const keel = a => { const t = clamp((a / L - flat) / (1 - flat), 0, 1); return Hs * (1 - Math.sqrt(Math.max(0, 1 - t * t))); }, sheer = a => H + (Hj - H) * Math.pow(Math.min(1, a / L), pw), w0 = 5.4 * s, top = u => sheer(Math.abs(u) * L);
  /* обшивка внакрой: пояса от середины плавно поднимаются и сходятся к штевню */
  for (let i = -L; i <= L; i++) { const a = Math.abs(i), x = Math.round(X + i * dir), u = i / L, q = keel(a), t = sheer(a); for (let h = Math.floor(q); h < t; h++) { if (o.skip && o.skip(i, h, u)) continue; const v = (h + .5 - q) / (t - q) * P, row = clamp(Math.floor(v), 0, P - 1), f = v - row, thick = (t - q) / P, j = i + L + row * 37, W = 52 + row % 3 * 7, id = Math.floor(j / W), jt = j % W === 0 && thick > 2.4, m = hash2(id, row, seed); let c = k + (m > .74 ? 1 : m < .18 ? -1 : 0) - (row < 2 ? 1 : 0) + (row === P - 1 ? 1 : 0) - (a > L * .9 ? 1 : 0); if (thick > 2.4) { if (f * thick < 1) c = row ? 0 : 1; else if (f * thick > thick - 1.2) c += 1.4; if (jt) c = 1; else if (thick > 4.4 && Math.abs(f * thick - thick * .5) < .7 && j % 17 === 5) c = 1; else if (thick > 4 && vnoise(j / 9, h * 1.3, seed) > .74) c -= 1; } else c -= row & 1 ? 1 : 0; b.set(x, base - h, T(c)); } }
  /* ось бруса: от плоского киля по дуге вверх. У носа шея выгнута лебедем и наклоняется вперёд, на корме заворачивается внутрь */
  const arc = e => { const o = []; for (let i = 0; i <= 9; i++) { const th = i / 9 * Math.PI / 2; o.push([X + e * (flat * L + (1 - flat) * L * Math.sin(th) - w0 * .5), base - Hs * (1 - Math.cos(th)) - 1.5 * s - w0 * .2]); } return o; }, xe = X + dir * L, xs = X - dir * L, yj = base - Hs;
  const N = wayOf([...arc(dir), [xe + dir * 1.6 * s, yj - up * .26], [xe - dir * 2.4 * s, yj - up * .54], [xe - dir * 9 * s, yj - up * .78], [xe - dir * 9 * s, yj - up * .97], [xe - dir * 1 * s, yj - up * 1.08]]), len = N.length, cut = N.findIndex(q => q[1] < yj - up * .24), c1 = cut / len, NW = t => s * (t < .4 ? lerp(2.6, 6.4, smooth(t / .4)) : t < .66 ? lerp(6.4, 6, smooth((t - .4) / .26)) : t < .84 ? lerp(6, 7, smooth((t - .66) / .18)) : lerp(7, 10.6, smooth((t - .84) / .16)));
  { const z = Math.ceil(flat * L) + 2, d = Math.max(2, Math.round(3.6 * s)); b.rect(X - z, base - d, z * 2, d + 1, (x, y) => T(y === base - d ? k + 2.4 : y >= base - 1 ? 0 : k)); b.rect(X - z, base - d - 1, z * 2, 1, T(0)); }
  let eye = null; const hx = xe - dir * 1 * s, hy = yj - up * 1.08;
  if (o.head !== false) maneOn(b, N, NW, dir, s, r, { k, tint: o.mane, locks: o.locks });
  serpentSpar(b, N, NW, dir, s, r, { k, from: cut * .5 + 6 * s, seed }); if (o.head !== false) eye = dragonFace(b, hx, hy, dir, s * (o.hs ?? 1), r, { k, eye: o.eye, tilt: o.tilt, mono: o.mono });
  /* корма: хвост змея */
  const R0 = 13 * s, cx = xs + dir * 5 * s, cy = yj - up * .74, Q = scroll(cx, cy, R0, 2.4 * s, dir > 0 ? Math.PI : 0, 1.5, dir), C = wayOf([...arc(-dir), [xs - dir * 1 * s, yj - up * .2], [xs - dir * 5 * s, yj - up * .46], ...Q.filter((p, i) => i % 4 === 0)]), TW = t => s * (t < .3 ? lerp(2.6, 6, smooth(t / .3)) : t < .62 ? lerp(6, 4.6, smooth((t - .3) / .32)) : lerp(4.6, 1.5, Math.pow((t - .62) / .38, .8)));
  serpentSpar(b, C, TW, -dir, s, r, { k, from: C.findIndex(q => q[1] < yj - up * .12) * .5, to: C.length * .5 - 34 * s, seed: seed + 3 }); b.ellipse(Q[60][0], Q[60][1], 2.6 * s, 2.6 * s, (px, py) => o.mono ? T(py < Q[60][1] ? n : 2) : gold[py < Q[60][1] ? 5 : 2]);
  /* планширь: светлый брус по верху борта, у штевней поднимается по спине змея и сходит на нет */
  for (const e of [1, -1]) { const M = e > 0 ? N : C, w = e > 0 ? NW : TW, o2 = [], z = L - 7 * s; for (let i = 0; i <= 26; i++) { const a = z * i / 26; o2.push([X + e * dir * a, base - sheer(a) + 1]); } const y1 = base - sheer(z), side = -e * dir; for (const [dy, v] of [[8, .7], [17, .8], [27, .92]]) { const i = M.findIndex(q => q[1] < y1 - dy * s); if (i < 0) continue; o2.push([M[i][0] + side * w(i / M.length) * v, M[i][1]]); } spar(b, wayOf(o2), t => Math.max(.6, s * (t < .84 ? 2 : lerp(2, .5, (t - .84) / .16))), (q, S, l) => T(l > .1 ? k + 3.6 : l > -.5 ? k + 1.6 : 0)); }
  return { top, bot: u => keel(Math.abs(u) * L), at: u => [X + u * L * dir, base - top(u)], eye, neck: [hx, hy] };
}
