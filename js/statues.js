'use strict';
/* ---------- изваяния ---------- */
/* Камень лепится тем же способом, что и тела боссов: кольца складок, трубки рук, пряди и пальцы ложатся в общий буфер глубины.
   Поэтому рукав бросает тень на платье, покрывало и правда огибает голову, а свет на всех один. Мера — точки, y — вверх от подножия, z — к нам. */
const SMATS = new Map();
/* краска по списку тонов; одинаковые дважды не заводятся */
function stoneMat(r, o) { const key = r.join() + (o ? JSON.stringify(o) : ''); if (!SMATS.has(key)) SMATS.set(key, vmat(Object.assign(r.slice(), o))); return SMATS.get(key); }
/* рама фигуры: at(вперёд, вверх, вбок). yaw 90° — лицом к нам, 0 — боком; d — в какую сторону смотрит */
function clay(X, B, yaw, d = 1, k = 1) { const c = Math.cos(yaw * RAD), n = Math.sin(yaw * RAD); return { X, B, d, k, at: (f, y, s) => [X + d * (c * f - n * s) * k, B - y * k, (n * f + c * s) * k] }; }
/* рама головы на шее: наклон, поворот и крен; k — мера головы */
function clayHead(c, f0, y0, s0, k, bow = 0, turn = 0, roll = 0) {
  const cb = Math.cos(bow * RAD), sb = Math.sin(bow * RAD), ct = Math.cos(turn * RAD), st = Math.sin(turn * RAD), cr = Math.cos(roll * RAD), sr = Math.sin(roll * RAD);
  return { d: c.d, k: c.k * k, at: (f, y, s) => { const f1 = f * ct - s * st, s1 = f * st + s * ct, y1 = y * cr - s1 * sr, s2 = y * sr + s1 * cr; return c.at(f0 + (f1 * cb + y1 * sb) * k, y0 + (y1 * cb - f1 * sb) * k, s0 + s2 * k); } };
}
/* складка: широкий круглый гребень и узкая впадина. u — номер складки, 0…1 */
const pleat = u => { const w = Math.abs(u - Math.floor(u) - .5) * 2; return 1 - Math.pow(w, 1.9); };
/* кольцо на высоте y: середина (f, s), полуоси вперёд, назад и вбок; g(a) — множитель. a0…a1 — часть круга для полотна */
function clayRing(c, y, f, s, rf, rb, rs, N, g, a0, a1) {
  const open = a0 !== undefined; return { c: c.at(f, y, s), p: Array.from({ length: open ? N + 1 : N }, (_, j) => { const a = open ? lerp(a0, a1, j / N) * RAD : j / N * TAU, q = g ? g(a, y) : 1, co = Math.cos(a); return c.at(f + co * (co > 0 ? rf : rb) * q, y, s + Math.sin(a) * rs * q); }) };
}
/* трубка по суставам: рука, палец, коса, жгут. prof — [место, радиус, второй радиус] */
function clayTube(P, prof, m, o = {}) {
  const N = o.n || 10, soft = o.soft ?? .36, n = P.length - 1, R = prof.map(([u, r, r2 = r]) => {
    const [c] = onPath(P, u, soft), [a] = onPath(P, Math.max(0, u - .06), soft), [b] = onPath(P, Math.min(n, u + .06), soft); let x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2]; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    let px = y, py = -x; const q = Math.hypot(px, py); if (q < .05) { px = 1; py = 0; } else { px /= q; py /= q; } const X = -z * py, Y = z * px, Z = x * py - y * px;
    return { c, p: Array.from({ length: N }, (_, j) => { const e = j / N * TAU, g = o.g ? o.g(e, u) : 1, v = Math.cos(e) * r * g, w = Math.sin(e) * r2 * g; return [c[0] + px * v + X * w, c[1] + py * v + Y * w, c[2] + Z * w]; }) }; });
  volHide(R, m, o); return R;
}
const vunit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, vdiff = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], vcross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/* кисть: W — запястье, a — вдоль пальцев, t — к большому пальцу. Тыльная сторона — туда, куда смотрит n.
   curl — сгиб пальцев, fan — насколько разведены, th — где большой палец; длинные кости у женских рук тоньше (slim) */
function clayHand(W, a, t, n, k, m, o = {}) {
  a = vunit(a); { const q = a[0] * t[0] + a[1] * t[1] + a[2] * t[2]; t = vunit([t[0] - a[0] * q, t[1] - a[1] * q, t[2] - a[2] * q]); } { const c = vunit(vcross(a, t)); n = c[0] * n[0] + c[1] * n[1] + c[2] * n[2] < 0 ? c.map(v => -v) : c; }
  const P = (u, c, h) => [0, 1, 2].map(i => W[i] + (a[i] * u + t[i] * c + n[i] * h) * k), sl = o.slim || 1, v = o.v || 0, pr = (u, w, h) => ({ c: P(u, 0, 0), p: Array.from({ length: 8 }, (_, j) => { const q = j / 8 * TAU; return P(u, Math.cos(q) * w * sl, Math.sin(q) * h); }) });
  volHide([pr(-1.6, 1.25, 1.05), pr(-.2, 1.35, 1.05), pr(1, 2.1, 1.1), pr(2.5, 2.45, .95), pr(3.5, 2.35, .7), pr(3.9, 2, .3)], m, { v });
  const seg = (A, B, r0, r1, q) => k * r0 > 2.1 ? clayTube([A, B], [[0, r0 * k * .7], [.12, r0 * k], [.88, r1 * k], [1, r1 * k * .6]], m, { n: 8, v: v + q }) : volStrand(A, B, r0 * k, r1 * k, m, v + q + .15, { lo: o.lo ?? 1.6, hi: o.hi ?? 4.4, u: .34 });
  const curl = o.curl ?? .4, fan = o.fan ?? .06; for (let j = 0; j < 4; j++) {
    const c = (1.5 - j) * 1.24 * sl, L = [2.5, 2.8, 2.65, 2.1][j] * (o.long || 1), q = (Array.isArray(curl) ? curl[j] : curl), e = (1.5 - j) * fan, pt = (b, l, th) => { const x = Math.cos(th) * l, h = -Math.sin(th) * l; return [b[0] + x * Math.cos(e), b[1] + x * Math.sin(e), b[2] + h]; };
    const A = [3.3 - Math.abs(j - 1.2) * .14, c, .15], B = pt(A, L * .56, q * .8), C = pt(B, L * .5, q * 2.1), D = pt(C, L * .3, q * 3); seg(P(...A), P(...B), .66 * sl, .65 * sl, .2); seg(P(...B), P(...C), .65 * sl, .6 * sl, 0); if (o.tips !== 0) seg(P(...C), P(...D), .58 * sl, .4 * sl, -.2);
  }
  if (o.th !== null) { const [x, y, z] = o.th || [2.4, 3.3, -.5], A = P(.4, 1.6 * sl, -.2), B = P(lerp(.4, x, .55), lerp(1.6 * sl, y, .7), lerp(-.2, z, .4)), C = P(x, y, z); seg(A, B, .95 * Math.sqrt(sl), .82 * Math.sqrt(sl), .1); seg(B, C, .8 * Math.sqrt(sl), .5 * Math.sqrt(sl), .1); }
}
/* время на камне: крупные пятна тона, потёки, стёртые места */
function stoneAge(seed, o = {}) { const { w: W, m: M, v: V, x0, y0, x1, y1 } = VOL, a = o.amp ?? .5, sx = o.sx || 17, sy = o.sy || 13; for (let y = y0; y <= y1; y++) for (let x = x0, i = y * W + x0; x <= x1; x++, i++) if (M[i] && !VMAT[M[i]].lit) { const n = vnoise(x / sx, y / sy, seed) * .7 + vnoise(x / sx * 2.3 + 7, y / sy * 2.3, seed + 5) * .3; V[i] += n > .64 ? a : n < .34 ? -a : 0; } }
/* изваяние целиком: fn лепит, потом время, свет, мох, тень на стене и посадка на место.
   shade — тень на стене за спиной [сдвиг вбок, вниз, сила]; free — за спиной пусто (дальний план); bare — и контура не надо */
function sculpt(b, x, base, w, h, fn, o = {}) {
  const q = new Buf(w, h + 6), B = h + 2, r = o.r || HUE.carve; volBegin(q); const post = fn(w / 2, B, stoneMat(r), q); stoneAge(o.seed || 1, o.age); volLight({ gap: o.gap ?? 3.6, rim: o.rim ?? .8 }); volPut(q); if (post) post(q);
  if (typeof o.cut === 'function') o.cut(q, B); else if (o.cut) breakOff(q, B, h * o.cut, r, o.seed || 1); if (o.moss) mossOver(q, o.moss, o.seed || 1);
  const X0 = Math.round(x - w / 2), Y0 = Math.round(base - B), S = o.shade === undefined ? [-5, 3, .4] : o.shade, dk = o.dark || TOMB.deep;
  if (!o.free) for (let y = -2; y < q.h + 6; y++) for (let i = -12; i < w + 4; i++) { if (q.get(i, y)) continue; const X = X0 + i, Y = Y0 + y; if (Y >= base) continue; const c = b.get(X, Y); if (!(c >>> 24)) continue; if (q.get(i - 1, y) || q.get(i + 1, y) || q.get(i, y - 1) || q.get(i, y + 1)) b.set(X, Y, mix(c, dk, .62)); else if (S && q.get(i - S[0], y - S[1])) b.set(X, Y, mix(c, dk, S[2])); }
  else if (!o.bare) { const e = r[0], d = q.d.slice(), on = (i, y) => i >= 0 && y >= 0 && i < w && y < q.h && d[y * w + i]; for (let y = 0; y < q.h; y++) for (let i = 0; i < w; i++) if (!on(i, y) && (on(i - 1, y) || on(i + 1, y) || on(i, y - 1) || on(i, y + 1))) q.d[y * w + i] = e; }
  b.blit(q, X0, Y0, false, o.tint); return q;
}
/* верх отбит: рваный светлый излом */
function breakOff(q, B, H, r, seed) { for (let x = 0; x < q.w; x++) { const c = B - H - (fbm(x / 6, 1, seed, 3) - .5) * H * .34 + Math.abs(x - q.w * .55) * .1 | 0; for (let y = 0; y < c; y++) if (y >= 0) q.d[y * q.w + x] = 0; for (let j = 0; j < 4; j++) if (q.get(x, c + j)) q.set(x, c + j, r[hash2(x >> 1, j, seed) > .5 ? 6 : 4]); } }
/* мох: садится сверху, на плечи и складки, книзу гуще */
function mossOver(q, k, seed) { const o = q.d.slice(), W = q.w; for (let y = 1; y < q.h; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!o[i]) continue; const n = vnoise(x / 8, y / 7, seed + 3) * .72 + vnoise(x / 3.2, y / 3, seed + 9) * .28 + (o[i - W] ? 0 : .16) + (y > 3 && !o[i - W * 3] ? .07 : 0) + y / q.h * .12, e = 1.02 - k * .24; if (n > e) q.d[i] = HUE.moss[clamp((n - e) * 16 + (x > W / 2 ? 1 : 0) | 0, 0, 4)]; } }

/* ---------- лицо из камня ---------- */
/* Девичья голова: мера — 20 от подбородка до темени. Веки опущены. o: open — глаза открыты, hair — пробор и пряди из-под покрывала */
const MAIDFACE = [[0, 5, 1, .8, 1.3], [.7, 6.4, 3.4, .2, 2.7], [1.7, 7.1, 6.3, -.6, 3.9], [2.7, 7, 6.6, -1.8, 4.7], [3.5, 7, 6.7, -2.9, 5.3], [4.3, 7.1, 6.9, -3.8, 5.7], [5.2, 7, 7, -4.7, 6.1], [6.2, 6.9, 7, -5.8, 6.5], [7, 6.9, 7, -6.4, 6.8], [7.9, 6.8, 7, -7, 7], [8.9, 6.7, 7, -7.6, 7.1], [9.8, 6.6, 7, -8, 7.2], [10.7, 6.7, 7.1, -8.3, 7.3], [11.8, 7, 7.3, -8.5, 7.4], [13.4, 7, 7.2, -8.6, 7.4], [15.2, 6.7, 6.7, -8.4, 7.1], [17, 5.7, 5.7, -7.6, 6.2], [18.6, 4, 4, -6, 4.6], [19.6, 2, 2, -4, 2.8], [20, .4, .4, -1.6, .8]];
function maidHead(H, m, o = {}) {
  const N = 40, bump = (y, y0, h) => Math.max(0, 1 - Math.abs(y - y0) / h), bell = (x, w) => Math.exp(-x * x / (w * w)), surf = (y, a) => { /* расстояние от оси до кожи под углом a */
    let i = 0; while (i < MAIDFACE.length - 2 && MAIDFACE[i + 1][0] < y) i++; const A = MAIDFACE[i], B = MAIDFACE[i + 1], u = clamp((y - A[0]) / (B[0] - A[0]), 0, 1), ff = lerp(A[2], B[2], u), bk = -lerp(A[3], B[3], u), sd = lerp(A[4], B[4], u), c = Math.cos(a), s = Math.sin(a), e = c > 0 ? .86 : 1; let f = Math.sign(c) * Math.pow(Math.abs(c), e) * (c > 0 ? ff : bk), q = Math.sign(s) * Math.pow(Math.abs(s), c > 0 ? .92 : 1) * sd;
    if (c > 0) { const w = Math.abs(q); f += 2.5 * bell(w, 1.15) * clamp((y - 6) / .9, 0, 1) * clamp((11.6 - y) / 4.4, 0, 1) - 1.15 * bell(w - 3.3, 1.5) * bell(y - 9.9, 1.15) + .62 * bell(w - 3.3, 1.4) * bell(y - 9.5, 1) + .55 * bell(w - 3, 2.2) * bell(y - 11.7, .8) + .5 * bell(w - 4, 1.6) * bell(y - 7.3, 1.3) + .75 * bell(w, 1.7) * (bump(y, 4.8, .8) + bump(y, 3.7, .7)) - .5 * bell(w, 2.2) * bell(y - 2.9, .6); } return [f, q]; };
  volHide(MAIDFACE.map(q => ({ c: H.at(-.5, q[0], 0), p: Array.from({ length: N }, (_, j) => { const [f, s] = surf(q[0], j / N * TAU); return H.at(f, q[0], s); }) })), m, { v: o.v ?? .55 });
  /* линии ложатся по самой поверхности */
  const on = (s, y, e = .35) => { let a = Math.asin(clamp(s / 7.2, -1, 1)); for (let i = 0; i < 5; i++) { const q = surf(y, a); a += (s - q[1]) / 8; } return H.at(surf(y, a)[0] + e, y, s); }, line = (P, v, bias = 2.4) => volLine(P, m, v, bias);
  if (o.face !== 0) { for (const d of [-1, 1]) { line([[1.7, 9.35], [2.6, 8.75], [3.7, 8.7], [4.8, 9.2]].map(([s, y]) => on(s * d, y)), .4); line([[4.8, 9.2], [5.5, 9.7]].map(([s, y]) => on(s * d, y)), 1); line([[2, 11.7], [3.2, 12.1], [4.4, 11.9], [5.4, 11.3]].map(([s, y]) => on(s * d, y)), 2.4); } line([[-1.5, 4.25], [0, 4.1], [1.5, 4.25]].map(([s, y]) => on(s, y)), 1); line([[-.9, 6.1], [.9, 6.1]].map(([s, y]) => on(s, y)), 1.4); }
  return { surf, on, line };
}

/* ---------- плачущие девы ---------- */
/* Платье до пола: складки собраны у пояса и расходятся к подолу. lean — насколько корпус подан вперёд к плечам */
function maidGown(c, m, o = {}) {
  const seed = o.seed || 1, n = o.folds || 8, ph = o.ph ?? hash2(seed, 5, 1), lean = o.lean || 0, A = [[0, 0, 16.4, 18, .17], [1.4, 0, 16, 17.4, .17], [4.4, 0, 13.4, 15, .17], [11, .2, 11.4, 13, .16], [20, .4, 10.4, 12, .14], [29, .6, 9.6, 11.2, .11], [35, .7, 8.6, 10, .075], [39, .8, 7, 8.2, .04], [41, .9, 6.6, 7.8, .02], [44, 1.2, 7.2, 8.6, .04], [48.5, 1.8, 8.2, 9.8, .04], [52, 1.8, 7.4, 10.6, .03], [55, 1.5, 5.6, 9.8, 0], [57.4, 1.4, 3.8, 5.8, 0], [59.4, 1.8, 3.1, 3.5, 0], [63, 2.8, 2.9, 3.1, 0]];
  const uOf = (a, y) => a / TAU * n + ph + (vnoise(a * 1.4 + 3, y / 34, seed) - .5) * 1.1 * (1 - y / 70), size = u => .62 + hash2((Math.floor(u) % n + n) % n, 2, seed) * .7, N = n * 9;
  const R = A.map(([y, f, rf, rs, amp]) => clayRing(c, y, f + lean * Math.pow(y / 60, 1.7), 0, rf, rf * 1.04, rs, N, (a, yy) => { const u = uOf(a, yy); return 1 + amp * size(u) * (pleat(u) - .62) * 1.6; }));
  volHide(R, m, { v: o.v || 0, tone: (i, j) => { const [y, , , , amp] = A[i], u = uOf(j / N * TAU, y), q = pleat(u); return amp * 8 * (q - .62) * size(u) - (q < .42 ? amp * 7 : 0); } });
  /* пояс жгутом, концы висят до колен */
  const at = (a, y, e) => { let i = 0; while (A[i + 1][0] < y) i++; const u = (y - A[i][0]) / (A[i + 1][0] - A[i][0]), g = q => lerp(A[i][q], A[i + 1][q], u); return c.at(g(1) + lean * Math.pow(y / 60, 1.7) + Math.cos(a) * (g(2) + e), y, Math.sin(a) * (g(3) + e)); };
  for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; volStrand(at(a, 39.2, .8), at(a + .34, 41.4, .8), 1.3 * c.k, 1.2 * c.k, m, i & 1 ? .7 : 0, { lo: 1.6 }); }
  if (o.cord !== 0) for (const [a0, l, w] of o.cord || [[.2, 25, .1], [-.12, 21, -.12]]) { let P = at(a0, 39, 1.4); for (let i = 1; i <= 7; i++) { const y = 39 - l * i / 7, Q = at(a0 + w * i / 7 * 1.6, y, 1.8 + (i > 5 ? .4 : 0)); volStrand(P, Q, (i === 7 ? 1.5 : 1) * c.k, (i === 7 ? 1.9 : 1) * c.k, m, i & 1 ? .9 : .3, { lo: 1.8 }); P = Q; } }
  return { at, A };
}
/* Покрывало: с темени по спине до пола. Верхние ряды держит голова, нижние — плечи и пол. Последнее число ряда — половина просвета спереди, в градусах */
const VEILTOP = [[21, .6, .5, .6, 0], [20.5, 3.4, 4.4, 3.6, 0], [19.2, 5.9, 7.2, 6.3, 2], [17.4, 7.8, 9.1, 8.1, 34], [14.4, 8.7, 10.2, 9.2, 49], [11, 8.9, 10.4, 9.5, 51], [7.6, 9, 10.2, 9.7, 52]], VEILLOW = [[57.5, -.8, 9.4, 9.4, 11.8, 66], [52, -1.4, 10, 11, 14.2, 92], [45, -1.6, 10.4, 12, 15.4, 108], [34, -1.8, 11.4, 13, 16.2, 114], [22, -2, 13, 14.6, 17.6, 116], [10, -2.4, 15, 17, 19.6, 117], [2, -3, 17, 20, 22, 117], [0, -3.4, 17.6, 21.4, 23, 117]], VEILAMP = [0, 0, .01, .012, .02, .03, .05, .07, .09, .11, .13, .15, .165, .17, .17];
function maidVeil(c, H, m, o = {}) {
  const seed = o.seed || 7, nf = o.folds || 8, N = 64, lean = o.lean || 0, L = y => lean * Math.pow(y / 60, 1.7), body = o.body || VEILLOW, open = o.open || 0, uOf = (a, i) => a * nf / TAU + hash2(seed, 1, 1) + (vnoise(a * 1.2, i / 3, seed) - .5) * 1.1, size = u => .55 + hash2(Math.floor(u) + 40, 3, seed) * .75, amp = i => VEILAMP[i];
  const fold = i => a => { const u = uOf(a, i); return 1 + amp(i) * size(u) * (pleat(u) - .6) * 1.7; }, R = [...VEILTOP.map(([y, rf, rb, rs, g], i) => clayRing(H, y, -.4, 0, rf, rb, rs, N, fold(i), g ? g + open : 0, g ? 360 - g - open : 360)), ...body.map(([y, f, rf, rb, rs, g], i) => clayRing(c, y, f + L(y), 0, rf, rb, rs, N, fold(i + 7), g + open, 360 - g - open))];
  volHide(R, m, { open: true, two: -1.9, v: o.v ?? .15, tone: (i, j) => { const G = i < 7 ? VEILTOP[i][4] : body[i - 7][5], a = lerp(G, 360 - G, j / N) * RAD, u = uOf(a, i), q = pleat(u); return amp(i) * 8 * (q - .62) * size(u) - (q < .42 ? amp(i) * 6 : 0) + (j === 0 || j === N ? .7 : 0); } });
  for (const j of [0, N]) for (let i = 2; i + 1 < R.length; i++) { const A = R[i].p[j], B = R[i + 1].p[j]; volStrand([A[0], A[1], A[2] + .5], [B[0], B[1], B[2] + .5], .95 * c.k, .95 * c.k, m, .5, { lo: 2.4, hi: 4.7, d: .5 }); }
  return R;
}
/* волосы: пробор, пряди к вискам и две косы на грудь */
function maidHair(H, F, c, m, o = {}) {
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const u = i / 3, P = [[.3 + u * .3, 18.6 - u * 3.8], [2 + u * 1.4, 17.4 - u * 4], [4.4 + u * 1.6, 15 - u * 4.4], [6.4 + u * .5, 11.8 - u * 4.8], [7.1 + u * .1, 8.6 - u * 4.8]].map(([q, y]) => { const a = Math.asin(clamp(q / 7.4, -1, 1)), f = F.surf(y, a)[0]; return H.at(f + 1 + (1 - u) * .3, y, q * s); }); for (let j = 0; j < 4; j++) volStrand(P[j], P[j + 1], (1.5 - u * .3) * H.k, (1.5 - u * .3) * H.k, m, (i & 1 ? .1 : -.4) + (o.v || 0), { lo: 1.5, hi: 3.7 }); }
  if (o.braid) for (const [s, end] of [[1, o.braid[0]], [-1, o.braid[1]]]) { if (!end) continue; const A = H.at(4.6, 2.6, s * 6.6), E = c.at(...end), n = 7, P = i => { const u = i / n, x = lerp(A[0], E[0], smooth(u)), y = lerp(A[1], E[1], u), z = Math.max(lerp(A[2], E[2], Math.min(1, u * 1.6)), volZ(x, y) > -1e8 && u > .1 ? volZ(x, y) + .8 : -1e9); return [x, y, z]; };
    for (let i = 0; i < n; i++) { const a = P(i), b = P(i + 1), q = i & 1 ? 1 : -1, r = lerp(2.1, 1.6, i / n) * c.k; volStrand([a[0] - q * .5, a[1], a[2] + .5], [b[0] + q * .6, b[1], b[2] + .5], r, r * .86, m, (i & 1 ? .5 : -.3) + (o.bv || 0), { lo: 1.7 }); } const e = P(n); volBar([e[0], e[1] - 1.2, e[2] + 1], [e[0], e[1] + 1.2, e[2] + 1], 2 * c.k, 2 * c.k, m, { v: .9 }); volStrand([e[0], e[1] + 1, e[2] + .8], [e[0], e[1] + 4.4 * c.k, e[2] + .6], 1.6 * c.k, .5, m, .2); }
}
/* рука в широком рукаве: плечо, локоть, запястье; край рукава сползает и висит складками. hang — длина */
function maidArm(c, m, S, E, W, o = {}) {
  const P = [S, E, W].map(p => c.at(...p)), k = c.k, w = (o.w || 1) * k, v = o.v || 0, cuff = o.cuff ?? 1.62; clayTube(P, [[0, 4.2 * w], [.4, 4.2 * w], [.8, 4 * w], [1.05, 4.2 * w], [1.35, 4.2 * w], [cuff - .04, 4.5 * w], [cuff + .04, 3.2 * w]], m, { n: 16, v, g: (e, u) => 1 + .1 * Math.sin(e * 4 + u * 4) * clamp(u - .2, 0, 1) });
  clayTube(P, [[cuff - .16, 1.9 * k], [cuff + .1, 1.85 * k], [2.02, 1.5 * k]], m, { n: 9, v: v + .3 });
  if (o.hang) { const n = 8, len = o.hang * k, T = [], K = [], u0 = o.from ?? .98; for (let i = 0; i <= n; i++) { const t = i / n, u = lerp(u0, cuff + .02, t), [p] = onPath(P, u), l = len * (o.drop ? o.drop(t) : .5 + .5 * Math.sin(Math.min(1, t * 1.2) * Math.PI * .6)), z = i & 1 ? 1.1 : -.6; T.push([p[0], p[1] + .6, p[2] + 2.8 * k + z * .3]); K.push([p[0] + (o.lag || 0) * k, p[1] + l + (i & 1 ? .9 : 0), p[2] + 2.4 * k + z]); }
    for (let i = 0; i < n; i++) { const t = v + 3 + (i & 1 ? .9 : -.8) + (c.d > 0 ? i / n : 1 - i / n) * .8, g = o.under ? -1.2 : 0; volTri(T[i], T[i + 1], K[i + 1], m, t + .5 + g, t + .5 + g, t - .3 + g); volTri(T[i], K[i + 1], K[i], m, t + .5 + g, t - .3 + g, t - .3 + g); } for (let i = 0; i < n; i++) volStrand([K[i][0], K[i][1] - .4, K[i][2] + .6], [K[i + 1][0], K[i + 1][1] - .4, K[i + 1][2] + .6], .8 * k, .8 * k, m, .7 + v, { lo: 2.6, d: .4 }); }
  return P;
}
/* круглый постамент: валики и гладкий пояс, на нём резьба. y — верх под ногами, h — высота */
function clayPlinth(c, m, r, h, o = {}) { const N = 36, P = [[0, r * .97], [-.7, r], [-2.6, r], [-3.2, r * .93], [-h + 4, r * .92], [-h + 3.4, r], [-h + .6, r * 1.02], [-h, r * 1.02]]; for (let i = 0; i + 1 < P.length; i++) volHide([P[i], P[i + 1]].map(([y, q]) => clayRing(c, y, 0, 0, q, q, q, N)), m, { v: (i === 1 || i === 5 ? .7 : i === 3 ? -.5 : 0) + (o.v || 0) }); const n = o.runes || 0; for (let i = 0; i < n; i++) { const a = lerp(-1, 1, (i + .5) / n) * 1.05, q = c.at(0, 0, 0), x = q[0] + Math.sin(a) * r * .92, y = q[1] + (h - 4 + 3.2) / 2 * c.k; (o.marks = o.marks || []).push([x, y, a]); } return o.marks; }
/* направление в раме: из точки a в точку b */
const wayTo = (R, a, b) => vdiff(R.at(...b), R.at(...a));
const MAIDS = {
  /* лицо в ладонях: видны только лоб и подбородок */
  hands: { yaw: 74, w: 72, fig(c, m, o) {
    const H = clayHead(c, 5, 58.5, 0, 1.3, 30, 0, 3), F = maidGown(c, m, { lean: 3, seed: o.seed }) && maidHead(H, m, { face: 0 }); maidHair(H, F, c, m, {}); maidVeil(c, H, m, { lean: 3, seed: o.seed + 3 });
    for (const s of [-1, 1]) { const near = s > 0, W = [15.6, 54, s * 5.6]; maidArm(c, m, [3.4, 52.5, s * 9.8], [10.4, 38.5, s * 10.4], W, { hang: 14, v: near ? 0 : -.5, lag: (near ? -1 : 1) * c.d, cuff: 1.56 }); clayHand(c.at(...W), wayTo(H, [8, 3, s * 4], [9.4, 13, s * 3.6]), wayTo(H, [9, 9, s * 4], [9, 9, 0]), wayTo(H, [4, 9, s * 2], [12, 8, s * 3]), 2.05 * c.k, m, { curl: .12, fan: .02, long: 1.1, th: [2.3, 2.7, -.3], v: near ? .3 : 0 }); }
    return { tear: H.at(10.6, 5.4, 1.2) };
  } },
  /* ладонь на сердце, в опущенной руке венок */
  heart: { yaw: 66, w: 76, fig(c, m, o) {
    const H = clayHead(c, 3.6, 59, 0, 1.3, 21, -4, 5), G = maidGown(c, m, { lean: 1.4, seed: o.seed, cord: [[.5, 22, .1], [.18, 17, .1]] }), F = maidHead(H, m, {}); maidHair(H, F, c, m, { braid: [null, [9.6, 37, -6.4]] }); maidVeil(c, H, m, { lean: 1.4, seed: o.seed + 3, open: 3 });
    /* дальняя рука держит венок у бедра */
    { const C = [13.4, 20.5, -11], q = c.at(...C), n = 9, k = c.k, R0 = 6.4 * k, on = (a, r, z) => [q[0] + Math.cos(a) * r * .94, q[1] + Math.sin(a) * r, q[2] + z]; for (let i = 0; i < 16; i++) volStrand(on(i / 16 * TAU, R0, 0), on((i + 1.1) / 16 * TAU, R0, 0), 1.5 * k, 1.5 * k, m, -.9); for (let i = 0; i < n; i++) for (const g of [1, 0]) { const a = (i + g * .5) / n * TAU, A = on(a, R0 + (g ? .6 : -.6), 1), M = on(a + .34, R0 + (g ? 2.1 : -1), 2.4), E = on(a + .72, R0 + (g ? 3.6 : -1.4), 1.4), v = g ? .1 : .5; volStrand(A, M, .9 * k, 1.9 * k, m, v, { lo: 1.4 }); volStrand(M, E, 1.9 * k, .3, m, v, { lo: 1.4 }); }
      const W = [11.4, 32, -12.6]; maidArm(c, m, [1.6, 53, -10], [3.6, 40.5, -13.8], W, { hang: 13, from: 1.1, cuff: 1.5, v: -.4, lag: 1 * c.d }); clayHand(c.at(...W), wayTo(c, W, [13.4, 26, -11.4]), wayTo(c, [0, 0, 0], [1, .2, .7]), wayTo(c, [0, 0, 0], [.5, .1, -1]), 1.85 * c.k, m, { curl: .75, fan: .02, th: [2.2, 2.4, -1.4] }); }
    { const W = [12.6, 45.6, 5.4]; maidArm(c, m, [2, 53, 10.2], [6.8, 38.6, 13.6], W, { hang: 15, cuff: 1.52, lag: -1 * c.d }); clayHand(c.at(...W), wayTo(c, W, [12.6, 50.6, -3.4]), wayTo(c, [0, 0, 0], [.2, 1, .5]), wayTo(c, [0, 0, 0], [1, 0, .3]), 1.95 * c.k, m, { curl: .16, fan: .07, th: [1.9, 3, -.2], v: .3 }); }
    return { tear: F.on(3.4, 8.2, .6) };
  } },
  /* чаша у груди: слёзы капают в воду */
  bowl: { yaw: 76, w: 76, fig(c, m, o) {
    const H = clayHead(c, 4.4, 58.8, 0, 1.3, 25, 3, -5), F = (maidGown(c, m, { lean: 2, seed: o.seed, cord: [[.1, 20, .06], [-.3, 24, -.08]] }), maidHead(H, m, {})); maidHair(H, F, c, m, { braid: [null, null] }); maidVeil(c, H, m, { lean: 2, seed: o.seed + 3, open: 2 });
    const y0 = 33.5, f0 = 14.6, bw = [[0, .4], [.4, 3.6], [1.4, 4.2], [2.2, 3], [3, 4], [4.6, 7.4], [6.6, 9.4], [8.6, 10.2], [9.6, 10.6], [9.9, 10.1], [9, 9.4], [7, 7.6]]; volHide(bw.map(([y, q]) => clayRing(c, y0 + y, f0, 0, q, q, q, 28)), m, { v: .35 }); volPoly(Array.from({ length: 20 }, (_, i) => { const a = i / 20 * TAU; return c.at(f0 + Math.cos(a) * 9.5, y0 + 9.2, Math.sin(a) * 9.5); }), m, 6); for (let i = 0; i < 13; i++) { const a = lerp(-1.45, 1.45, i / 12), p = (y, q) => c.at(f0 + Math.cos(a) * q, y0 + y, Math.sin(a) * q); volLine([p(5.6, 8.6), p(8, 10.1)], m, i & 1 ? 1 : 5.4, 2.4); }
    for (const s of [1, -1]) { const near = s > 0, W = [12.2, 35.2, s * 11.6]; maidArm(c, m, [2.4, 53, s * 10.2], [2.2, 40, s * 13.4], W, { hang: 15, cuff: 1.54, v: near ? 0 : -.4, lag: (near ? -1 : 1) * c.d, from: 1.02 }); clayHand(c.at(...W), wayTo(c, [12, 34, s * 11], [17.6, 36.4, s * 5.4]), wayTo(c, [0, 0, 0], [.1, 1, s * .5]), wayTo(c, [0, 0, 0], [.6, -.5, s * .8]), 1.9 * c.k, m, { curl: .34, fan: .04, th: [2.2, 3.1, -.6], v: .3 }); }
    return { tear: F.on(2.6, 8.2, .6), pool: c.at(f0, y0 + 9.6, 0), r: 9.4 * c.k };
  } },
  /* обе ладони на навершии меча, у ног шлем павшего */
  sword: { yaw: 70, w: 78, fig(c, m, o) {
    const H = clayHead(c, 6, 57.6, 0, 1.3, 32, 0, 0), F = (maidGown(c, m, { lean: 4, seed: o.seed, cord: [[.5, 22, .1]] }), maidHead(H, m, {})); maidHair(H, F, c, m, {}); maidVeil(c, H, m, { lean: 4, seed: o.seed + 3, open: 2 });
    const f0 = 17, S = (y, s, e = 0) => c.at(f0 + e, y, s), tone = (a, b, d) => volTone(a, b, d) || 3; /* меч стоит остриём в плите */
    for (const d of [-1, 1]) { const v = d * c.d < 0 ? 5.2 : 2.6; volPoly([S(31, d * 2.8), S(8, d * 2.5), S(2.4, d * 1.9), S(-.4, 0, .4), S(2.4, 0, 1), S(31, 0, 1)], m, v); volLine([S(31, d * 2.6, .6), S(3, d * 1.8, .6)], m, d * c.d < 0 ? 6.4 : 4, 2); } volPoly([S(31, -.7, 1.3), S(31, .7, 1.3), S(12, .5, 1.3), S(9, 0, 1.3), S(12, -.5, 1.3)], m, 1.3);
    clayTube([S(31, -8.6, .8), S(32.6, 0, 1.4), S(31, 8.6, .8)], [[0, 1.6 * c.k], [.2, 1.3 * c.k], [1, 1.5 * c.k], [1.8, 1.3 * c.k], [2, 1.6 * c.k]], m, { n: 8, v: .3 }); clayTube([S(32, 0, 1), S(43, 0, 1)], [[0, 1.5 * c.k], [1, 1.5 * c.k]], m, { n: 8 }); for (let i = 0; i < 4; i++) volLine([S(34 + i * 2.2, -1.6, 2.4), S(35 + i * 2.2, 1.6, 2.4)], m, 1.4, 2);
    volHide([[42.6, .8], [43.4, 2.4], [44.8, 3], [46.2, 2.4], [47, .6]].map(([y, q]) => clayRing(c, y, f0 + 1, 0, q, q, q, 12)), m, { v: .4 });
    for (const s of [-1, 1]) { const near = s > 0, W = [13.4, near ? 46.8 : 45.4, s * 6]; maidArm(c, m, [3.4, 52.6, s * 9.8], [6.6, 40.4, s * 12.8], W, { hang: 14, cuff: 1.52, v: near ? 0 : -.4, lag: (near ? -1 : 1) * c.d }); clayHand(c.at(...W), wayTo(c, [13.4, 46, s * 6], [18.6, 47.4, s * -1.4]), wayTo(c, [0, 0, 0], [.7, .7, s * .2]), wayTo(c, [0, 0, 0], [.1, 1, s * .3]), 1.9 * c.k, m, { curl: near ? .3 : .36, fan: .03, th: [2.2, 2.8, -.8], v: near ? .4 : -.1 }); }
    /* шлем: купол с полумаской, лежит у подола */
    { const g = clay(c.at(9, 0, 13)[0], c.B, 74, c.d, c.k * 1.12), Q = [[0, 6.2, 6], [2, 6.8, 6.6], [5, 7, 6.6], [8, 5.6, 5.4], [10.4, 3.2, 3], [11.6, .5, .5]]; volHide(Q.map(([y, a, b]) => { const R0 = clayRing(g, y, 0, 0, a, a, b, 22); return { c: [R0.c[0], R0.c[1], R0.c[2] + 20], p: R0.p.map(q => [q[0], q[1], q[2] + 20]) }; }), m, { v: .2 }); const p = (f, y, s, z = 0) => { const q = g.at(f, y, s); q[2] += 20 + z; return q; }; for (const s of [-1, 1]) volPoly([p(7, 4.4, s * 1.3, 1.4), p(5.8, 4.4, s * 4.4, 1.4), p(5.8, 2, s * 4.2, 1.4), p(7, 1.6, s * 1.6, 1.4)], m, .3); volPoly([p(7.6, 6, -.9, 2.4), p(7.6, 6, .9, 2.4), p(8, 1, 1, 2.4), p(8, 1, -1, 2.4)], m, 5); for (const [y, v] of [[5.6, 5.4], [6.6, 4.6]]) volLine([p(1, y, 6.6), p(4.6, y, 5.2), p(7, y, 0), p(5.2, y, -4.8)], m, v, 2.6); clayTube([p(-6.4, 6, 0), p(-3, 11.6, 0), p(3.6, 11, 0), p(7.4, 6, 0)], [[0, .9], [1, 1.2], [2, 1.2], [3, .8]], m, { n: 6, v: .8 }); }
    return { tear: F.on(2.8, 8.1, .6) };
  } },
};
/* дева в нише на круглом постаменте: kind — поза; возвращает место слезы и чаши в точках картинки */
function weeper(b, x, base, kind, o = {}) {
  const K = MAIDS[kind], d = o.flip ? -1 : 1, w = K.w || 76, up = o.up ?? 12, h = 96 + up; let got = null, marks; sculpt(b, x, base, w, h, (X, B, m, q) => { const c = clay(X - d * (K.dx ?? 1), B - up, K.yaw, d, o.k || 1.06); got = K.fig(c, m, { seed: o.seed || 3 }, q); marks = clayPlinth(clay(X, B - up, 90, 1, 1), m, 25, up, { runes: 7 }); return z => { calm(z); const r = HUE.carve; marks.forEach(([mx, my], i) => { const X0 = Math.round(mx) - 1, Y0 = Math.round(my) - 2; rune9(z, X0, Y0, (i * 5 + (o.seed || 0)) % 9, r[1]); }); }; }, { seed: o.seed || 3, age: { amp: .3, sx: 21, sy: 16 }, ...o });
  const at = q => q && [Math.round(x - w / 2) + q[0], Math.round(base - h - 2) + q[1]]; return { tear: at(got.tear), pool: at(got.pool), r: got.r, base: base - up };
}

/* ---------- каменный ярл над провалом ---------- */
/* длинная тень для больших изваяний: руки падают на грудь, шлем — на лицо, перекрестье — на клинок */
function stoneCast(len = 40, k = 1, step = 3) { const { w: W, h: Hh, z: Z, m: M, v: V, x0, y0, x1, y1 } = VOL, dx = .541, dy = -.841, dz = .57, out = new Float32Array(W * Hh); for (let y = y0; y <= y1; y++) for (let x = x0, i = y * W + x0; x <= x1; x++, i++) { if (!M[i]) continue; const z = Z[i]; for (let s = 10; s <= len; s += step) { const X = Math.round(x + dx * s), Y = Math.round(y + dy * s); if (X >= W || Y < 0) break; const j = Y * W + X; if (M[j] && Z[j] > z + dz * s + 3) { out[i] = k * (s < len * .7 ? 1 : .55); break; } } } for (let i = 0; i < out.length; i++) if (out[i]) V[i] -= out[i]; }
/* клочья меха или пряди по ряду: P(u) — точка на поверхности, D(u) — куда ложится */
function stoneTufts(m, n, P, D, len, r, o = {}) { for (let i = 0; i < n; i++) { const u = (i + (o.off || 0)) / n, h = hash2(i, o.seed || 1, 6), A = P(u), d = vunit(D(u)), l = len * (.82 + h * .4), v = (o.v || 0) + (hash2(i, o.seed || 1, 9) - .5) * 1.1, M = [A[0] + d[0] * l * .5, A[1] + d[1] * l * .5, A[2] + d[2] * l * .5 + r * .5], E = [A[0] + d[0] * l + (h - .5) * r, A[1] + d[1] * l, A[2] + d[2] * l]; volStrand(A, M, r * .8, r, m, v, { lo: o.lo ?? 1.8, hi: o.hi ?? 4.2, u: .25 }); volStrand(M, E, r, .4, m, v - .1, { lo: o.lo ?? 1.8, hi: o.hi ?? 4.2, u: .25 }); } }
/* полотно за спиной: ряды [y, f, вперёд, назад, вбок, просвет] */
function stoneCloak(c, m, rows, o = {}) { const N = o.n || 96, nf = o.folds || 12, seed = o.seed || 4, uOf = (a, i) => a * nf / TAU + hash2(seed, 1, 1) + (vnoise(a * 1.4, i / 2.4, seed) - .5) * .8, size = u => .6 + hash2(Math.floor(u) + 40, 3, seed) * .7, amp = i => (o.amp ?? .1) * (.35 + .65 * i / (rows.length - 1)); const R = rows.map(([y, f, rf, rb, rs, g], i) => clayRing(c, y, f, 0, rf, rb, rs, N, a => { const u = uOf(a, i); return 1 + amp(i) * size(u) * (pleat(u) - .6) * 1.6; }, g, 360 - g)); volHide(R, m, { open: true, two: -1.3, v: o.v || 0, tone: (i, j) => { const u = uOf(lerp(rows[i][5], 360 - rows[i][5], j / N) * RAD, i), q = pleat(u); return amp(i) * 9 * (q - .6) * size(u) - (q < .42 ? amp(i) * 8 : 0); } }); return R; }
/* резьба по камню, что едет по телу: кольчуга рядами и пластины доспеха */
function stoneTex(m, kind, X, Y) { const key = kind + m + ',' + X + ',' + Y; if (SMATS.has(key)) return SMATS.get(key); const r = VMAT[m].slice(), W = 260, H = 240, T = volMap(W, H, [r], (b, c) => { const arc = [4, 2, 1, 0, 0, 1, 2, 4]; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let o = 0; if (kind === 'mail') { const q = y / 6 | 0, v = y % 6, e = arc[(x + (q & 1) * 4) % 8]; o = v === e ? -1.2 : v === e + 1 ? .5 : 0; } else { const q = y / 13 | 0, v = y % 13, u = (x + (q & 1) * 6) % 12, low = u < 2 || u > 10 ? 10 : 12; o = v >= low ? -1.8 : u === 0 ? -1.4 : v === 0 ? .8 : u === 11 ? .6 : (u === 4 || u === 8) && (v === 3 || v === 4) ? -1.2 : 0; } b.set(x, y, c(0, o)); } }); r.tex = T; r.fr = [X, Y, 1, 0, 0, 1]; const id = vmat(r); SMATS.set(key, id); return id; }
const JARL = { w: 330, h: 452, X: 165, B: 446, eyes: [], order: [3, 8, 0, 6, 1, 5, 2, 7, 4] };
function jarlStatue(c, m, q) {
  const at = c.at, S = (x, y, z = 0) => at(z, y, -x), rows = (P, n, g) => P.map(([y, f, rf, rb, rs]) => clayRing(c, y, f, 0, rf, rb, rs, n, g)), box = (x0, y0, x1, y1, z, h, bev, v = 0) => volSlab([S(x0, y1), S(x1, y1), S(x1, y0), S(x0, y0)].map(p => [p[0], p[1]]), z, h, bev, m, { v });
  /* постамент в два уступа */
  box(-140, 0, 140, 9, 52, 9, 3, .3); box(-132, 8, 132, 30, 44, 8, 2.5, 0); box(-136, 28, 136, 35, 48, 8, 2.5, .5); box(-118, 34, 118, 43, 42, 7, 2.5, .3);
  /* плащ до постамента */
  stoneCloak(c, m, [[310, -8, 30, 26, 62, 60], [296, -10, 34, 34, 92, 66], [268, -12, 34, 40, 104, 70], [220, -14, 34, 42, 106, 70], [170, -16, 34, 44, 108, 68], [110, -18, 34, 46, 114, 64], [66, -18, 36, 48, 120, 60], [42, -18, 38, 50, 124, 58]], { folds: 15, amp: .12, seed: 11, v: -.5 });
  /* сапоги: голенище в обмотках, носок к нам, меховой отворот */
  for (const d of [-1, 1]) { const x = d * 31; clayTube([S(x, 46, -4), S(x, 78, -2), S(d * 29, 108, 0)], [[0, 17], [.5, 17.5], [1, 19.5], [1.6, 21], [2, 21]], m, { n: 28 }); volHide([[-6, 58, 17, 15], [10, 57, 18, 14.4], [24, 55, 19, 13], [36, 52.6, 18.4, 11], [45, 50.4, 14.6, 8.4], [50, 49, 8, 5], [51.5, 48.4, .8, .6]].map(([f, y, rx, ry]) => ({ c: S(x + d * f * .13, y, f), p: Array.from({ length: 28 }, (_, j) => { const a = j / 28 * TAU; return S(x + d * f * .13 + Math.cos(a) * rx, Math.max(43, y + Math.sin(a) * ry), f); }) })), m, { v: .5 }); for (const e of [-1, 1]) volLine([S(x + d * 2 + e * 14, 62, 30), S(x + d * 4 + e * 6, 60, 44), S(x + d * 5, 57, 50)], m, 1.2, 12);
    for (let i = 0; i < 4; i++) { const y = 66 + i * 9.4, r = 18.6 + i * .8, n = 12, tilt = d * (i & 1 ? 2.6 : -2.6), P = e => { const a = lerp(-1.4, 1.4, e / n); return S(x - d * i * .5 + Math.sin(a) * r, y + Math.sin(a) * tilt, Math.cos(a) * r + 1); }; for (let e = 0; e < n; e++) volStrand(P(e), P(e + 1), 4.1, 4.1, m, (e / n - .5) * 1.6 + .1, { lo: 1.6, hi: 3.9, u: .3 }); }
    stoneTufts(m, 11, u => { const a = lerp(-1.5, 1.5, u); return S(d * 29 + Math.sin(a) * 22, 106, Math.cos(a) * 22); }, u => { const a = lerp(-1.5, 1.5, u); return vdiff(S(Math.sin(a) * .5, -1, .3), S(0, 0, 0)); }, 15, 5, { seed: 20 + d, off: .5 }); }
  /* рубаха и кольчуга с зубчатым подолом */
  { const N = 120, g = (n, k, sd) => (a, y) => { const u = a / TAU * n + sd; return 1 + k * (pleat(u) - .6) * 1.5 * clamp((206 - y) / 80, .2, 1); }; const R = rows([[196, 0, 36, 34, 54], [170, 0, 40, 36, 60], [140, 1, 44, 38, 66], [116, 2, 47, 40, 71], [105, 2, 49, 41, 74]], N, g(17, .11, .3)); volHide(R, m, { v: -.1, tone: (i, j) => (pleat(j / N * 17 + .3) < .42 ? -.9 : .1) });
    const Z = rows([[202, 0, 39, 36, 57], [178, 1, 43, 38, 63], [152, 2, 47, 40, 69], [130, 3, 50, 42, 73]], N, (a, y) => 1 + .035 * Math.sin(a * 13)); { const L = Z[3], n = 30; for (let j = 0; j < N; j++) { const t = Math.abs((j / N * n) % 1 - .5) * 2; L.p[j][1] += (1 - t) * 9; } } volHide(Z, stoneTex(m, 'mail', c.X, c.B - 160), { v: .3 }); }
  /* пояс с бляхами */
  volHide(rows([[190, 1, 41, 37, 58], [191, 1, 44, 39, 61], [205, 1, 43, 38, 60], [206, 1, 40, 36, 57]], 80), m, { v: .5 }); for (const a of [-1.25, -.95, -.62, .62, .95, 1.25]) { const p = S(Math.sin(a) * 61, 198, Math.cos(a) * 45 + 1); volSlab([[-5, -5], [5, -5], [5, 5], [-5, 5]].map(([x, y]) => [p[0] + x * Math.cos(a * .8), p[1] + y]), p[2], 2.4, 1.6, m, { v: .6 }); }
  /* грудь в пластинах */
  volHide(rows([[204, 1, 40, 36, 57], [230, 2, 44, 38, 63], [258, 3, 48, 40, 70], [284, 2, 44, 38, 74], [302, 0, 34, 32, 62], [314, 0, 24, 24, 40]], 80), stoneTex(m, 'lames', c.X, c.B - 240), { v: .1 });
  /* руки: рукав кольчуги, наруч, запястье; локти разведены */
  for (const d of [-1, 1]) { const P = [S(d * 80, 280, 2), S(d * 93, 218, 14), S(d * 31, 240, 36)], ml = stoneTex(m, 'mail', c.X + d * 86, c.B - 230); clayTube(P, [[0, 25], [.4, 25], [.8, 23.5], [1.02, 23]], ml, { n: 26, v: .2 }); clayTube(P, [[1, 24.5], [1.03, 25], [1.12, 24], [1.13, 19]], m, { n: 26, v: .5 }); clayTube(P, [[1.06, 19], [1.3, 19], [1.6, 17.5], [1.86, 16.5]], m, { n: 24, v: 0 });
    for (const [u, r, v] of [[1.24, 20.6, .7], [1.5, 19.6, .7], [1.8, 18.6, .8]]) clayTube(P, [[u - .045, r - 1.6], [u - .035, r], [u + .035, r], [u + .045, r - 1.6]], m, { n: 24, v }); clayTube(P, [[1.82, 13.5], [2.04, 12.5]], m, { n: 18, v: .1 }); }
  /* меч остриём в камень */
  const face = d => volTone(S(d * 15, 174, 60), S(d * 14, 60, 60), S(0, 174, 66), at(0, 120, 0)) || 3; for (const d of [-1, 1]) { const v = clamp(face(d) + (d > 0 ? .5 : -.4), 1.6, 5.8); volPoly([S(d * 15, 180, 60), S(d * 14, 70, 60), S(d * 11, 56, 60), S(0, 41, 60), S(0, 56, 65), S(0, 180, 66)], m, v); volLine([S(d * 14.4, 178, 61), S(d * 13.4, 70, 61), S(d * 10.6, 56, 61), S(d * .5, 42, 61)], m, d > 0 ? 6.9 : 4.4, 3); } volPoly([S(-5, 178, 67), S(5, 178, 67), S(4.4, 80, 67), S(0, 70, 67), S(-4.4, 80, 67)], m, 1.9); volLine([S(5, 178, 68), S(4.4, 80, 68), S(0, 70, 68)], m, 5.6, 2); volLine([S(-5, 178, 68), S(-4.4, 80, 68), S(0, 70, 68)], m, .8, 2);
  clayTube([S(-52, 171, 62), S(-27, 177, 64), S(0, 179, 65), S(27, 177, 64), S(52, 171, 62)], [[0, 3], [.12, 8], [.5, 7], [1.4, 7.4], [2, 8.4], [2.6, 7.4], [3.5, 7], [3.88, 8], [4, 3]], m, { n: 18, v: .4 }); volSlab([S(-9, 187), S(9, 187), S(11.6, 179), S(9, 171), S(-9, 171), S(-11.6, 179)].map(p => [p[0], p[1]]), 70, 5, 2.6, m, { v: .5 }); clayTube([S(0, 184, 60), S(0, 240, 60)], [[0, 9], [1, 8.4]], m, { n: 16, v: -.2 }); for (let i = 0; i < 9; i++) volStrand(S(-9, 188 + i * 5, 66), S(9, 192 + i * 5, 66), 1.7, 1.7, m, .8, { lo: 2 });
  /* меховая накидка */
  { const F = [[328, 0, 22, 24, 34], [316, 0, 34, 32, 58], [302, 1, 42, 38, 82], [286, 2, 46, 42, 100], [270, 2, 46, 44, 109], [260, 1, 42, 42, 109]]; volHide(rows(F, 80), m, { v: -.8 }); const pt = (r, u, out) => { const i = clamp(r | 0, 0, F.length - 2), e = r - i, A = F[i], B0 = F[i + 1], g = k => lerp(A[k], B0[k], e), a = lerp(-1.62, 1.62, u); return S(Math.sin(a) * (g(4) + out), g(0), g(1) + Math.cos(a) * (g(2) + out)); }; for (let r = 4; r >= 0; r--) stoneTufts(m, [0, 13, 17, 21, 25][r] || 9, u => pt(r * .98 + .1, u, 3 + (4 - r) * .8), u => { const a = lerp(-1.62, 1.62, u); return vdiff(S(Math.sin(a) * .62, -1, .22), S(0, 0, 0)); }, [15, 20, 23, 25, 26][r], [5, 5.6, 6.2, 6.6, 6.8][r], { seed: 31 + r, off: r & 1 ? .5 : 0, v: .15 }); }
  { const c2 = { ...c, at: (f, y, s) => c.at(f, y + 11, s) }; JARL.eyes = jarlHead(c2, m, (x, y, z = 0) => S(x, y + 11, z)); }
  /* ладони на навершии: левая снизу, правая сверху, пальцы свисают к нам */
  const D = (x, y, z) => vdiff(S(x, y, z), S(0, 0, 0)); for (const [d, x, y, z, v] of [[1, 19, 238, 30, -.3], [-1, -11, 248, 36, .35]]) clayHand(S(x, y, z), D(-d * .22, -.06, 1), D(-d, 0, 0), D(0, 1, 0), 8.4, m, { curl: [.5, .54, .56, .58], fan: .05, th: [2.4, 3.3, -1], v });
}
/* голова ярла: шлем с гребнем и венцом, полумаска, усы и борода с косами. S(x, y, z) — прямо лицом к нам */
function jarlHead(c, m, S, K = 1, o = {}) {
  const tube = (P, prof, mm, o) => clayTube(P, prof.map(([u, x, y = x]) => [u, x * K, y * K]), mm, o), strand = (A, B, x, y, ...r) => volStrand(A, B, x * K, y * K, ...r), eyes = [];
  const rows = (P, n, g) => P.map(([y, f, rf, rb, rs]) => clayRing(c, y, f, 0, rf, rb, rs, n, g)), on = (a, y, r, f = 8) => S(Math.sin(a) * r * 1.04, y, f + Math.cos(a) * r);
  volHide(rows([[296, 6, 20, 24, 24], [304, 7, 32, 30, 33], [318, 8, 39, 36, 40], [336, 8, 42, 40, 43], [360, 8, 42, 42, 44]], 48), m, { v: -.3 });
  /* волосы за нащёчниками */
  for (const d of [-1, 1]) for (let i = 0; i < 4; i++) tube([S(d * (44 + i * 3), 346, 6 - i * 5), S(d * (49 + i * 4), 318, 10 - i * 5), S(d * (50 + i * 6), 290 - i * 3, 18 - i * 6)], [[0, 5], [1, 7], [1.6, 6], [2, 1]], m, { n: 10, v: (i & 1 ? .3 : -.5) - (d < 0 ? .2 : 0) });
  /* купол из пластин, рёбра с заклёпками, гребень */
  volHide(rows([[358, 8, 46, 44, 49], [372, 8, 47, 44, 50], [384, 8, 45, 42, 47.5], [395, 7, 39, 37, 41], [404, 6, 28, 28, 30], [410, 5, 15, 16, 16], [412.6, 4, 2, 2, 2]], 72), m, { v: .1 });
  const dome = (a, o = 0) => [[372, 49], [384, 46.5], [395, 40.5], [404, 30], [410.5, 17]].map(([y, r]) => on(a, y + o * .4, r + o)); for (const a of [-1.12, 1.12, -.56, .56]) { const P = dome(a, 1); tube(P, [[0, 3.6, 2], [2, 3.2, 2], [4, 2.4, 1.6]], m, { n: 8, v: .6 }); }
  { const P = [S(0, 366, 62), S(0, 385, 58), S(0, 400, 48), S(0, 412, 32), S(0, 417, 10)]; tube(P, [[0, 5.5], [1, 6], [2, 5.6], [3, 5], [4, 4]], m, { n: 14, v: .6 }); for (let i = 0; i < 6; i++) strand(S(-4.6, 376 + i * 6, 64 - i * i * .55), S(4.6, 378 + i * 6, 64 - i * i * .55), 1.2, 1.2, m, -1.4, { lo: 1 }); }
  /* венец: широкие зубцы */
  for (const a of [-1.42, -.84, -.3, .3, .84, 1.42]) { const h = 23 - Math.abs(a) * 4, A = on(a - .19, 370, 51), B = on(a + .19, 370, 51), T = on(a, 372 + h, 54), M = on(a, 370, 57), o = on(a, 378, 20); volFace(A, M, T, o, m, { v: .3 }); volFace(M, B, T, o, m, { v: .3 }); volLine([M, T], m, 6.6, 2); }
  /* обод с заклёпками */
  volHide(rows([[356, 8, 50, 46, 53], [358, 8, 53, 48, 55.5], [370, 8, 53, 48, 55.5], [372.5, 8, 50, 46, 53]], 72), m, { v: .6 }); for (const a of [-1.36, -1.02, -.7, -.38, .38, .7, 1.02, 1.36]) { const p = on(a, 364, 54), w = 3.2 * Math.cos(a * .7); volSlab([[-w, -3], [w, -3], [w, 3], [-w, 3]].map(q => [p[0] + q[0] * K, p[1] + q[1] * K]), p[2] + 1, 2 * K, 1.2 * K, m, { v: .5 }); }
  /* полумаска: глазницы — глубокие прорези, над ними тяжёлые брови */
  for (const d of [-1, 1]) {
    volSlab([S(d * 2, 358), S(d * 44, 357), S(d * 43, 340), S(d * 34, 330), S(d * 15, 328), S(d * 5, 334)].map(p => [p[0], p[1]]), 46 * K, 8 * K, 3 * K, m, { v: .2 });
    const E = [[7, 353], [36, 354], [37, 343], [31, 335], [14, 334], [7, 340]]; volPoly(E.map(([x, y]) => S(d * x, y, 55)), m, 0); volLine([...E, E[0]].map(([x, y]) => S(d * x, y - .5, 55.5)), m, .4, 2); volLine([[37, 343], [31, 334.4], [14, 333.4], [7, 340]].map(([x, y]) => S(d * x, y - 1, 56)), m, 6.2, 3); volPoly([[-6, 6], [6, 6], [6, -6], [-6, -6]].map(([x, y]) => S(d * 20.5 + x, 345 + y, 57)), m, o.eye ?? 1.3); eyes[d < 0 ? 0 : 1] = S(d * 20.5, 345, 56).slice(0, 2).map(Math.round);
    tube([S(d * 3, 350, 60), S(d * 16, 359, 62), S(d * 33, 363, 55), S(d * 50, 353, 36)], [[0, 3.4], [.3, 5.4], [1, 6], [2, 5.4], [2.7, 4], [3, 1.4]], m, { n: 14, v: .7 }); for (let i = 0; i < 5; i++) { const x = 13 + i * 6.4, y = 361.4 + Math.sin(i / 4 * 2.6) * 2.6 - i * .4; volLine([S(d * x, y + 3, 66), S(d * (x + 2.4), y - 3.4, 66)], m, 1.4, 6); }
    /* нащёчник с каймой */
    const cheek = [[45, 356], [54, 352], [55, 328], [47, 305], [36, 296], [30, 306], [34, 322], [37, 334]]; volSlab(cheek.map(([x, y]) => S(d * x, y)).map(p => [p[0], p[1]]), 34 * K, 9 * K, 3 * K, m, { v: .3 }); volLine([[47, 350], [50.6, 346], [51, 329], [44.6, 308], [37, 301], [34, 307], [38, 321], [41, 334], [47, 350]].map(([x, y]) => S(d * x, y, 44)), m, 1.2, 3); volLine([[45, 340], [47, 330], [42, 315], [40, 322], [45, 340]].map(([x, y]) => S(d * x, y, 44)), m, 1.4, 3);
  }
  /* наносник и нос под ним */
  tube([S(0, 334, 58), S(0, 324, 64), S(0, 319, 60)], [[0, 6], [.7, 8.6], [1.3, 9.6], [2, 5]], m, { n: 16, v: .2 }); for (const d of [-1, 1]) volLine([S(d * 4.6, 318.6, 70), S(d * 7, 319.4, 68)], m, .4, 8);
  volHide([[358, 5.4, 0], [346, 5.6, 1], [334, 6.4, 3], [327, 7.4, 4.5], [324, 5, 4]].map(([y, w, z]) => ({ c: S(0, y, 50), p: [[-w, 56], [-w * .8, 63], [0, 66], [w * .8, 63], [w, 56]].map(([x, e]) => S(x, y, e + z)) })), m, { open: true, v: .5 }); volLine([S(0, 358, 66), S(0, 334, 69), S(0, 326, 70)], m, 6.4, 3);
  /* борода: тяжёлые пряди, две косы в кольцах */
  for (const [i, v] of [[-4, -.5], [4, -.1], [-2, .1], [2, .3], [-3, -.2], [3, .1], [-1, -.3], [1, 0], [0, .4]]) { const n = Math.abs(i), x = i * 7.8; tube([S(x * .82, 316 + n, 46 - n * 2.4), S(x, 296 - (4 - n) * 1.6, 56 - n * 2.6), S(x * .84 + (i ? Math.sign(i) * 2 : 0), 274 - (4 - n) * 2.4, 60 - n * 2.4), S(x * .62, 258 - (4 - n) * 2.4, 62 - n * 1.8)], [[0, 6], [.6, 8.4], [1.5, 8.6], [2.3, 7], [3, 1.4]], m, { n: 12, v }); }
  for (const d of [-1, 1]) { const P = [S(d * 25, 304, 56), S(d * 30, 288, 64), S(d * 31, 268, 68), S(d * 29, 252, 70)]; for (let i = 0; i < 7; i++) { const a = onPath(P, i / 7 * 3)[0], b = onPath(P, (i + 1) / 7 * 3)[0], q = i & 1 ? 1 : -1; tube([[a[0] - q * 2.6, a[1], a[2] + (i & 1)], [(a[0] + b[0]) / 2 + q * 1.6, (a[1] + b[1]) / 2, a[2] + 2], [b[0] + q * 2.4, b[1] + 1, b[2] + (i & 1)]], [[0, 3.4], [1, 5.6], [2, 3.4]], m, { n: 10, v: i & 1 ? .5 : -.1 }); } const e = P[3]; tube([[e[0], e[1] - 3, e[2]], [e[0], e[1] + 5, e[2]]], [[0, 5], [.1, 7], [.9, 7], [1, 5]], m, { n: 14, v: .8 }); tube([[e[0], e[1] + 4, e[2]], [e[0] - d * 1, e[1] + 11, e[2]], [e[0] - d * 2, e[1] + 19, e[2] - 1]], [[0, 4.6], [.8, 6], [2, .8]], m, { n: 10, v: .1 }); }
  /* усы */
  for (const d of [-1, 1]) for (const [dy, v, r] of [[-5, -.5, .8], [0, .4, 1]]) tube([S(d * 3, 316 + dy, 64), S(d * 18, 313 + dy, 68), S(d * 34, 302 + dy * 1.4, 60), S(d * 45, 284 + dy * 1.4, 50)], [[0, 5 * r], [.8, 8 * r], [1.7, 7.4 * r], [2.5, 4.6 * r], [3, .8]], m, { n: 14, v });
  return eyes;
}
/* изваяние для дальнего плана: r — тона камня в дымке */
function carveJarl(r) {
  const J = JARL, b = new Buf(J.w, J.h); sculpt(b, J.w / 2, J.B, J.w, J.B - 4, (X, B, m, q) => { jarlStatue(clay(X, B, 90, 1, 1), m, q); stoneCast(42, .95); return z => { for (let i = 0; i < 24; i++) { const x = J.X - 118 + i * 10.4 | 0, k = i * 7 % 9; rune9(z, x + 1, B - 22, k, r[6]); rune9(z, x, B - 23, k, r[0]); } for (let i = 0; i < 9; i++) { rune9(z, X + 1, B - 163 + i * 10, J.order[i], r[5]); rune9(z, X, B - 163 + i * 10, J.order[i], r[0]); } }; }, { r, seed: 9, free: 1, gap: 6, rim: .7, age: { sx: 40, sy: 30, amp: .45 } });
  calm(b); JARL.eyes = JARL.eyes.map(e => [e[0], e[1] + 2]); return b;
}
/* то, что загорается на изваянии с каждой лампой: левый глаз, правый глаз, руны на клинке. Свет ложится и на сам камень вокруг */
function jarlGlows(b, r) {
  const J = JARL, c = GRAVE, cold = ramp('#04121c #08263a #0e3f5c #1a6286 #3490b4'), lum = q => r.indexOf(q), near = (d, R) => { const z = new Buf(J.w, J.h); for (let y = 0; y < J.h; y++) for (let x = 0; x < J.w; x++) { const k = lum(b.get(x, y)); if (k < 1) continue; const e = 1 - d(x, y) / R; if (e <= 0) continue; const v = e * e * 3.4 + e * k * .42 + (hash2(x >> 2, y >> 2, 3) - .5) * .3; if (v > .7) z.d[y * J.w + x] = cold[Math.min(4, v - .7 | 0)]; } return z; };
  const eye = i => { const [X, Y] = J.eyes[i], z = near((x, y) => Math.hypot((x - X) * .8, (y - Y) * (y < Y ? 1.3 : .8)), 46); z.rect(X - 7, Y - 6, 13, 13, c[1]); z.rect(X - 6, Y - 5, 11, 11, c[2]); z.rect(X - 5, Y - 4, 9, 9, c[3]); z.rect(X - 3, Y - 3, 5, 6, c[4]); return z.canvas(); };
  const X = J.X, B = J.B, blade = near((x, y) => Math.hypot(Math.max(0, Math.abs(x - X) - 13), Math.max(0, B - 172 - y, y - B + 42)), 52); for (let i = 0; i < 9; i++) { const k = J.order[i], y = B - 163 + i * 10; for (const [q, v] of [[-1, 2], [1, 2], [0, 4]]) rune9(blade, X + q, y, k, c[v]); } for (const d of [-1, 1]) blade.path([X + d * 14, B - 168, X + d * 13, B - 70, X + d * 10, B - 56, X, B - 42], c[2]);
  return [eye(0), eye(1), blade.canvas()];
}

/* ---------- каменные короли ---------- */
/* Мера — сто точек от подошв до венца. S(x, y, z): x — вправо, y — вверх, z — к нам. Поза: axe — ладони на рукояти секиры, cup — чаша на ладонях */
function kingHead(c, m, S, o = {}) {
  const k = c.k, rows = (P, n = 40) => P.map(([y, f, rf, rb, rs]) => clayRing(c, y, f, 0, rf, rb, rs, n)), on = (a, y, r, f = 1) => S(Math.sin(a) * r * 1.05, y, f + Math.cos(a) * r), T = (P, prof, v = 0, n = 10) => clayTube(P, prof.map(([u, a, b = a]) => [u, a * k, b * k]), m, { n, v }), eyes = [];
  volHide(rows([[66, 0, 6, 6, 7], [70, 1, 9.4, 8.4, 9.6], [75, 1, 10.6, 9.6, 11], [80, 1, 11, 10.4, 11.6], [90, 1, 11, 10.6, 11.6]]), m, { v: .35 });
  /* волосы за скулами */
  for (const d of [-1, 1]) for (let i = 0; i < 3; i++) T([S(d * (11.4 + i), 86, 2 - i * 2), S(d * (13.4 + i * 1.1), 77, 3 - i * 2), S(d * (13 + i * 1.6), 67 - i, 5 - i * 2)], [[0, 1.4], [1, 2.1], [2, .5]], i & 1 ? .4 : -.5, 8);
  /* купол, обод и зубцы венца */
  volHide(rows([[88, 1, 12.4, 11.6, 12.8], [92, 1, 12, 11.2, 12.4], [94.4, .8, 9.6, 9, 10], [96, .6, 5.4, 5, 5.6], [96.6, .5, .6, .6, .6]]), m, { v: -2.6 });
  volHide(rows([[84.6, 1, 12.6, 11.6, 12.9], [85.2, 1, 13.6, 12.4, 13.9], [89.6, 1, 13.6, 12.4, 13.9], [90.2, 1, 12.6, 11.6, 12.9]], 48), m, { v: .5 });
  for (const a of [-1.3, -.66, 0, .66, 1.3]) { const h = 9.4 - Math.abs(a) * 1.2 + (a ? 0 : 1.8), w = .27, A = on(a - w, 89.4, 13), B = on(a + w, 89.4, 13), M = on(a, 89.4, 14.4), E = on(a, 89.8 + h, 13.6), q = on(a, 92, 4); volFace(A, M, E, q, m, { v: .1 }); volFace(M, B, E, q, m, { v: .7 }); volLine([M, E], m, 6.6, 1.4); volLine([B, E], m, .6, 1.2); const g = on(a, 87.4, 14.6), s = 1.15 * k * Math.cos(a * .8); volPoly([[0, -1.5 * k], [s, 0], [0, 1.5 * k], [-s, 0]].map(p => [g[0] + p[0], g[1] + p[1], g[2] + 1]), m, 1.2); volLine([[0, -1.5 * k], [s, 0]].map(p => [g[0] + p[0], g[1] + p[1], g[2] + 1.6]), m, 6.4, 1); }
  /* глазницы и пустые квадратные глаза под тяжёлыми бровями */
  for (const d of [-1, 1]) { volPoly([[1.9, 82.4], [9.4, 83.4], [9.2, 77.4], [2.6, 77]].map(([x, y]) => S(d * x, y, 12.4)), m, .2); const e = S(d * 5.2, 80, 13), s = Math.max(1.5, 1.72 * k); volPoly([[-s, -s], [s, -s], [s, s], [-s, s]].map(p => [e[0] + p[0], e[1] + p[1], e[2] + 1]), m, 5.1); volLine([[-s, -s + .4], [s - .4, -s + .4]].map(p => [e[0] + p[0], e[1] + p[1], e[2] + 1.6]), m, 2.2, 1); eyes.push([e[0], e[1], s]);
    T([S(d * 1, 81.4, 14), S(d * 5.4, 83.6, 14.6), S(d * 11.6, 83.6, 9.6)], [[0, 1.5], [.7, 1.8], [1.6, 1.5], [2, .6]], 1); T([S(d * 10.6, 77.4, 8.6), S(d * 7, 75.6, 12), S(d * 3.4, 75.4, 12.6)], [[0, .6], [1, 1.5], [2, .7]], .1, 8); }
  volHide([[84, 1.5, 0], [80.6, 1.5, 1], [77.4, 2.1, 2.4], [75.4, 2.7, 3.2], [74.2, 1.6, 2]].map(([y, w, z]) => ({ c: S(0, y, 9), p: [[-w, 11.4], [-w * .7, 13.6], [0, 14.6], [w * .7, 13.6], [w, 11.4]].map(([x, e]) => S(x, y, e + z * .8)) })), m, { open: true, v: .7 }); volLine([S(.4, 83, 15), S(.5, 79, 16.4), S(.5, 76, 17.6)], m, 6.6, 1.4);
  /* борода прядями, две косы в кольцах, усы */
  const end = o.beard ?? 53; for (const [i, v] of [[-2, -.3], [2, .2], [-1, .1], [1, .4], [0, .6]]) { const n = Math.abs(i), x = i * 3.3, l = 74 - end; T([S(x * .9, 73 - n * .4, 11.4 - n * .5), S(x, 72 - l * .4, 14 - n * .7), S(x * .8, 71 - l * .72 + n, 15 - n * .5), S(x * .42, end + n * 2.4, 15.4)], [[0, 2.2], [.7, 3.1], [1.8, 2.7], [3, .4]], v); }
  for (const d of [-1, 1]) { const P = [S(d * 9.4, 71, 11), S(d * 11, 64, 14.8), S(d * 10.8, 57, 17)]; for (let i = 0; i < 6; i++) { const a = onPath(P, i / 6 * 2)[0], b = onPath(P, (i + 1) / 6 * 2)[0], q = i & 1 ? 1 : -1; volStrand([a[0] - q * .7 * k, a[1], a[2]], [b[0] + q * .7 * k, b[1] + .4, b[2]], 1.6 * k, 1.5 * k, m, i & 1 ? .6 : -.2, { lo: 1.6 }); } const e = P[2]; volBar([e[0], e[1] - .9 * k, e[2] + .6], [e[0], e[1] + 1.1 * k, e[2] + .6], 1.9 * k, 1.9 * k, m, { v: .9 }); volStrand([e[0], e[1] + 1 * k, e[2]], [e[0] - d * .4, e[1] + 5.4 * k, e[2]], 1.6 * k, .4, m, 0, { lo: 1.6 }); }
  for (const d of [-1, 1]) T([S(d * .6, 74, 14.8), S(d * 4.6, 73.4, 15.8), S(d * 9, 70.6, 13.6), S(d * 12, 66.2, 11)], [[0, 1.4], [.8, 2.2], [1.8, 1.8], [3, .4]], .5);
  return eyes;
}
function kingBody(c, m, o = {}) {
  const k = c.k, S = (x, y, z = 0) => c.at(z, y, -x), rows = (P, n = 64, g) => P.map(([y, f, rf, rb, rs]) => clayRing(c, y, f, 0, rf, rb, rs, n, g)), T = (P, prof, v = 0, n = 12) => clayTube(P, prof.map(([u, a, b = a]) => [u, a * k, b * k]), m, { n, v }), seed = o.seed || 3, cup = o.pose === 'cup';
  /* плащ, носки сапог, одеяние с каймой по подолу */
  stoneCloak(c, m, [[75, -3, 9, 8, 17, 60], [67, -4, 10, 11, 27, 68], [50, -5, 10, 13, 29, 74], [30, -5.6, 10.5, 14.5, 31, 70], [12, -6, 11, 15.5, 33, 66], [0, -6.4, 12, 16.6, 35.4, 62]], { folds: 13, amp: .11, seed: seed + 8, v: -.5, n: 84 });
  for (const d of [-1, 1]) T([S(d * 8.4, 3.4, 8), S(d * 9.4, 3.8, 16), S(d * 10.2, 3, 21)], [[0, 4, 3], [1, 4.2, 3], [1.7, 3.4, 2.2], [2, 1, .8]], .3);
  { const n = 9, N = 81, ph = hash2(seed, 4, 1), uOf = a => a / TAU * n + ph, size = u => .6 + hash2((Math.floor(u) % n + n) % n, 2, seed) * .7, A = [[1.4, 0, 16.6, 15, 27.4, .15], [3, 0, 16.2, 14.8, 26.8, .15], [12, 0, 14.2, 13, 23.4, .14], [26, 0, 12.4, 11.6, 19.8, .11], [40, 0, 11, 10.4, 17, .06], [47, 0, 10.6, 10, 16, .03]], amp = y => { let i = 0; while (i < A.length - 2 && A[i + 1][0] < y) i++; const u = clamp((y - A[i][0]) / (A[i + 1][0] - A[i][0]), 0, 1); return lerp(A[i][5], A[i + 1][5], u); }, g = (a, y) => 1 + amp(y) * size(uOf(a)) * (pleat(uOf(a)) - .62) * 1.6, R = A.map(([y, f, rf, rb, rs]) => clayRing(c, y, f, 0, rf, rb, rs, N, g)); volHide(R, m, { tone: (i, j) => { const u = uOf(j / N * TAU), q = pleat(u); return A[i][5] * 8 * (q - .62) * size(u) - (q < .42 ? A[i][5] * 7 : 0); } });
    for (const [y, rf, rs, v] of [[4.2, 16.4, 26.6, 1.2], [5, 16.3, 26.4, 5.6], [9.4, 15.2, 24.4, 1.2]]) { const P = clayRing(c, y, 0, 0, rf, 13, rs, N, g).p; volLine(P.slice(N * .72 | 0).concat(P.slice(0, N * .28 | 0)), m, v, 1.8); } for (let i = 0; i < 17; i++) { const a = lerp(-1.3, 1.3, i / 16), p = e => clayRing(c, e, 0, 0, 15.9, 13, 25.6, 1, () => g(a, e) * 1.01, a / RAD, a / RAD).p[0]; volLine([p(6.2), p(8.2)], m, i & 1 ? 1.4 : 5.4, 2); } }
  /* пояс, грудь, перевязь с фибулами */
  volHide(rows([[44, 0, 11.4, 10.6, 17.2], [44.6, 0, 12.4, 11, 18.2], [48.4, 0, 12.2, 11, 17.8], [49, 0, 11.2, 10.4, 16.8]]), m, { v: .6 }); for (const a of [-1.1, -.72, .72, 1.1]) { const p = S(Math.sin(a) * 18.2, 46.5, Math.cos(a) * 12.4), w = 1.5 * k * Math.cos(a * .7); volSlab([[-w, -1.6 * k], [w, -1.6 * k], [w, 1.6 * k], [-w, 1.6 * k]].map(q => [p[0] + q[0], p[1] + q[1]]), p[2] + .6, 1, .8, m, { v: .6 }); }
  volHide(rows([[48, 0, 11, 10, 16.4], [56, .4, 12.4, 10.8, 18.4], [66, .4, 12, 10.6, 19.6], [73, 0, 9, 8.6, 15], [77, 0, 6, 6, 8]]), m, { v: .1 });
  /* руки */
  const D = (x, y, z) => vdiff(S(x, y, z), S(0, 0, 0)); for (const d of [-1, 1]) {
    const W = cup ? [d * 11.6, 40, 15.6] : [d * 7.6, d > 0 ? 46 : 48.4, 13.4], P = [S(d * 21, 69, 1), S(d * 26.4, cup ? 49 : 47, 6), S(...W)]; T(P, [[0, 6.6], [.5, 6.4], [.96, 6], [1.24, 6.4], [1.3, 5]], 0, 16); T(P, [[1.22, 4.4], [1.5, 4.4], [1.86, 3.7]], .1, 14); for (const [u, r] of [[1.38, 5], [1.62, 4.8], [1.86, 4.3]]) T(P, [[u - .05, r - .8], [u - .03, r], [u + .03, r], [u + .05, r - .8]], .8, 14); T(P, [[1.84, 2.9], [2.04, 2.7]], .2, 10);
    if (cup) clayHand(S(...W), D(-d, .06, .42), D(0, 1, .1), D(d * .3, 0, 1), 2.35 * k, m, { curl: .26, fan: .03, th: [2.6, 3.2, .4], v: d > 0 ? .3 : 0, lo: 1 });
  }
  if (!cup) { /* секира остриями вниз, рукоять в ладонях */
    for (const d of [-1, 1]) { const v = d > 0 ? 4.4 : 3.2, Q = (a, z, t) => volPoly(a.map(([x, y]) => S(d * x, y, z)), m, t), L = (a, t, z = 22.4) => volLine(a.map(([x, y]) => S(d * x, y, z)), m, t, 1.6), top = [[2.4, 17], [6, 17.4], [10.4, 21], [14.6, 26.6]], bot = [[14.6, 1], [10.4, 5.4], [6, 8.8], [2.4, 9.2]], edge = [[14.6, 26.6], [18.4, 20.6], [19.8, 13.8], [18.4, 7], [14.6, 1]], inner = [[14.6, 26.6], [15.4, 20.4], [16, 13.8], [15.4, 7.2], [14.6, 1]];
      Q([[0, 18.6], [6, 19], [10, 22.8], [14.8, 29], [20, 21.4], [21.4, 13.8], [20, 6.2], [14.8, -1], [10, 3.6], [6, 7.2], [0, 7.6]], 20.2, .5); Q([...top, ...inner.slice(1), ...bot.slice(1)], 21, v); Q([...edge, ...inner.slice(1, -1).reverse()], 21.4, v + 1.5); L(top, 6.6); L(bot, 1); L(inner, 1.4); L([[7, 15.4], [11.6, 13.2], [7, 11]], 1); L([[7.6, 16.4], [12.8, 13.8]], v + 1.4); }
    volPoly([S(-2.8, 47, 19), S(2.8, 47, 19), S(2.8, 18, 20.4), S(-2.8, 18, 20.4)], m, .5);
    T([S(0, 2.4, 21.6), S(0, 26, 21.6), S(0, 48, 19.4)], [[0, 1.9], [1, 1.8], [2, 1.8]], .9, 10); for (let i = 0; i < 5; i++) volLine([S(-1.7, 23.4 + i * 4.4, 25), S(1.7, 25 + i * 4.4, 25)], m, 1.6, 1.4); volBar(S(0, 20, 22), S(0, 6, 22), 3 * k, 3 * k, m, { v: .5 }); for (const y of [18.4, 8]) volLine([S(-3, y, 27), S(3, y, 27)], m, 1, 1.6);
    for (const [d, x, y, z, v] of [[1, 5.4, 47.6, 12.4, -.2], [-1, -3, 50.6, 13.6, .5]]) clayHand(S(x, y, z), D(-d * .22, -.06, 1), D(-d, 0, 0), D(0, 1, 0), 2.4 * k, m, { curl: [.5, .54, .56, .58], fan: .05, th: [2.4, 3.3, -1], v, lo: 1.2 }); }
  /* оплечье плаща: тяжёлая ткань, две круглые фибулы и цепь между ними */
  { const N = 60, nf = 13, ph = hash2(seed, 9, 2), F = [[80.4, 0, 7.4, 7, 7, 40, 0], [78.4, 0, 9.4, 8.6, 13, 36, .01], [75.4, .2, 11, 10, 18.6, 33, .02], [71, .3, 12.2, 11, 23.6, 33, .04], [65, .4, 13, 11.6, 27, 35, .055], [59, .6, 13.4, 12, 29, 40, .07], [54.6, .6, 13.4, 12.2, 30, 45, .08]], uOf = a => a * nf / TAU + ph, R = F.map(([y, f, rf, rb, rs, g, k2]) => clayRing(c, y, f, 0, rf, rb, rs, N, a => 1 + k2 * (pleat(uOf(a)) - .6) * 1.6, g, 360 - g)); volHide(R, m, { open: true, two: -1.6, v: .35, tone: (i, j) => { const q = pleat(uOf(lerp(F[i][5], 360 - F[i][5], j / N) * RAD)); return F[i][6] * 9 * (q - .6) - (q < .42 ? F[i][6] * 8 : 0); } });
    { const L = R[F.length - 1].p; volLine(L.map(p => [p[0], p[1] - .6, p[2]]), m, 6, 1.8); volLine(L.map(p => [p[0], p[1] - 2.4 * k, p[2]]), m, 1.6, 1.8); } for (const j of [0, N]) for (let i = 1; i + 1 < R.length; i++) volStrand([...R[i].p[j].slice(0, 2), R[i].p[j][2] + .4], [...R[i + 1].p[j].slice(0, 2), R[i + 1].p[j][2] + .4], 1 * k, 1 * k, m, .8, { lo: 2.2 });
    for (const d of [-1, 1]) { const p = S(d * 17.4, 68, 13.6); volHide([[0, 3.1], [1.4, 2.9], [2, 1.9], [2.4, .4]].map(([z, r]) => ({ c: [p[0], p[1], p[2] + z], p: Array.from({ length: 14 }, (_, j) => { const a = j / 14 * TAU; return [p[0] + Math.cos(a) * r * k, p[1] + Math.sin(a) * r * k, p[2] + z]; }) })), m, { v: 1 }); volPoly([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => [p[0] + x * .8 * k, p[1] + y * .8 * k, p[2] + 4]), m, 1.2); } }
  return kingHead(c, m, S, { beard: cup ? 51 : 58 });
}
/* король в нише или на мосту. Возвращает места глаз — [x, y, половина стороны] в точках картинки */
function liege(b, x, base, h, seed, o = {}) {
  const w = Math.ceil(h * .78) + 4; let E = null; sculpt(b, x, base, w, h, (X, B, m) => { E = kingBody(clay(X, B, 90, 1, h / 101), m, { seed, pose: o.pose }); if (h > 90) stoneCast(h * .12, .8, 2); return z => calm(z); }, { seed, r: o.r, moss: o.moss ?? .5, cut: o.cut, tint: o.tint, free: o.tint ? 1 : 0, gap: 3, rim: .7, shade: o.shade, age: { amp: .32, sx: 17, sy: 13 } });
  return E.map(([a, c, s]) => [Math.round(x - w / 2) + a, Math.round(base - h - 2) + c, s]);
}

/* голова рухнувшего великана: ушла в землю по усы, крен ang */
function fallenHead(b, x, base, K, ang, o = {}) {
  const w = Math.ceil(170 * K) + 30, h = Math.ceil(132 * K), co = Math.cos(ang), sn = Math.sin(ang); sculpt(b, x, base, w, h, (X, B, m) => {
    const S = (u, v, z = 0) => { const a = u * K, e = (v - (o.sink ?? 304)) * K; return [X + a * co + e * sn, B - e * co + a * sn, z * K]; }; jarlHead({ at: (f, y, s) => S(-s, y, f) }, m, S, K, { eye: 4.6 }); stoneCast(26 * K, .9, 2);
    return z => { calm(z); const r = o.r || HUE.carve, L = (p, k, t) => z.path(p.flatMap(([u, v]) => S(u, v).slice(0, 2)), r[k], t); /* трещины */ for (const [p, t] of [[[[-14, 408], [-20, 392], [-13, 380], [-22, 366], [-18, 357]], 2], [[[46, 352], [38, 338], [44, 326], [36, 312]], 1], [[[24, 396], [31, 386], [27, 377]], 1]]) { L(p, 0, t); L(p.map(([u, v]) => [u + 2, v]), 6, 1); } };
  }, { seed: 17, moss: .7, gap: 4, rim: .8, shade: null, age: { amp: .4, sx: 22, sy: 16 }, ...o });
}

/* ---------- каменный страж у дороги ---------- */
/* Приземистый воин с молотом, ростом с героя: большая голова в шлеме, квадратные глаза, ладони на рукояти */
function wardArt(b, x, y, seed, o = {}) {
  sculpt(b, x, y, 36, 56, (X, B, m) => {
    const c = clay(X, B, 90, 1, 1), S = (u, v, z = 0) => c.at(z, v, -u), rows = (P, n = 24, g) => P.map(([v, f, rf, rb, rs]) => clayRing(c, v, f, 0, rf, rb, rs, n, g)), box = (x0, y0, x1, y1, z, h, bev, v = 0) => volSlab([S(x0, y1), S(x1, y1), S(x1, y0), S(x0, y0)].map(p => [p[0], p[1]]), z, h, bev, m, { v });
    box(-14, 0, 14, 2.4, 12, 3, 1, .3); box(-12.6, 2, 12.6, 8, 10, 3, .8, -.1); box(-14, 7.6, 14, 10, 12, 3, 1, .7);
    /* плащ, рубаха складками, сапоги */
    stoneCloak(c, m, [[37, -2, 6, 5, 8, 50], [33, -2, 7, 6, 12, 60], [24, -2.4, 7, 7, 12.6, 70], [16, -2.6, 7, 7.6, 13.2, 66], [10, -2.8, 7.4, 8, 14, 60]], { folds: 9, amp: .1, seed: seed + 5, v: -.6, n: 48 });
    for (const d of [-1, 1]) clayTube([S(d * 4.6, 12, 4), S(d * 5.2, 12, 10)], [[0, 3, 2], [.7, 3, 2], [1, 1.4, 1]], m, { n: 8, v: .3 }); { const u = a => a / TAU * 7 + .3, g = (a, v) => 1 + .1 * (pleat(u(a)) - .6) * clamp((26 - v) / 12, 0, 1.4); volHide(rows([[12, 0, 8.4, 7, 10.4], [18, 0, 7.6, 6.6, 9.2], [24, 0, 7, 6, 8], [30, 0, 7.4, 6, 9.4], [35, 0, 6, 5, 7]], 42, g), m, { tone: (i, j) => i < 2 && pleat(u(j / 42 * TAU)) < .45 ? -1.1 : 0 }); } volHide(rows([[23.6, 0, 7.6, 6.6, 8.8], [26, 0, 7.6, 6.6, 8.8]]), m, { v: -1 });
    /* наплечники и руки к рукояти */
    for (const d of [-1, 1]) { clayTube([S(d * 10, 33, 1), S(d * 12.2, 27, 4), S(d * 4, d > 0 ? 22.6 : 25.6, 9.6)], [[0, 3.4], [.6, 3.2], [1, 3], [1.9, 2.3]], m, { n: 10, v: .1 }); volHide([[-3.4, .5], [-2.6, 3], [0, 4.6], [2.4, 4], [3.8, 1.6], [4.2, .3]].map(([v, r]) => clayRing(c, 33.4 + v, 1.4, -d * 10.4, r, r, r, 14)), m, { v: .5 }); }
    /* молот: брусок с огранкой и рукоять */
    clayTube([S(0, 12, 12), S(0, 28, 11)], [[0, 1.5], [1, 1.5]], m, { n: 8, v: .6 }); box(-8, 11.4, 8, 20, 10.6, 4, 1.6, .2); volLine([S(-3.6, 19, 16), S(-3.6, 12, 16)], m, 1, 2); volLine([S(3.6, 19, 16), S(3.6, 12, 16)], m, 1, 2); volPoly([S(0, 17.8, 16.4), S(1.8, 15.8, 16.4), S(0, 13.8, 16.4), S(-1.8, 15.8, 16.4)], m, 1.4);
    /* кулаки: по четыре пальца */
    for (const [d, v, q] of [[1, 22.6, .1], [-1, 26, .6]]) { box(-3.2, v - 1.7, 3.2, v + 1.7, 13, 2.4, 1.1, .5 + q); volLine([S(d * 1, v + .2, 17), S(d * 2.4, v + .2, 17)], m, 2, 1.6); } volLine([S(-2.8, 24.2, 17.4), S(2.8, 24.2, 17.4)], m, .6, 1.6);
    /* голова: щёки, глазницы, нос; борода; шлем с ободом и наносником */
    volHide(rows([[33, 1, 5, 5, 5], [35, 1.4, 6.6, 6, 6.6], [39, 1.4, 7, 6.4, 7.2], [43, 1.4, 7, 6.4, 7.2]], 22), m, { v: .3 });
    for (const d of [-1, 1]) { volPoly([S(d * .9, 41.2, 9.4), S(d * 5.6, 41.2, 9.4), S(d * 5.2, 37.6, 9.4), S(d * 1.2, 37.6, 9.4)], m, .1); volPoly([S(d * 1.8, 40.4, 10), S(d * 4.2, 40.4, 10), S(d * 4.2, 38.2, 10), S(d * 1.8, 38.2, 10)], m, 5.4); }
    for (const [i, v] of [[-2, -.7], [2, 0], [-1, -.2], [1, .4], [0, .7]]) { const n = Math.abs(i); clayTube([S(i * 2.1, 35.8 - n * .3, 7.6 - n * .4), S(i * 2.2, 31, 10 - n * .5), S(i * 1.5, 30.4 + n * .8, 10.6), S(i * .9, 28 + n * 1.6, 10.8)], [[0, 1.6], [.8, 2], [2, 1.5], [3, .4]], m, { n: 8, v }); } for (const d of [-1, 1]) clayTube([S(d * .3, 36.4, 10.4), S(d * 3.4, 35.6, 10.6), S(d * 6, 32.6, 8.6)], [[0, 1], [1, 1.5], [2, .4]], m, { n: 8, v: .9 });
    volHide(rows([[42, 1.4, 7.6, 7, 7.8], [46, 1.2, 7.2, 6.6, 7.4], [49.6, .8, 5.4, 5, 5.6], [52.4, .4, 2.6, 2.4, 2.6], [54.4, 0, .5, .5, .5]], 24), m, { v: 0 }); volHide(rows([[41, 1.4, 8.4, 7.6, 8.8], [41.4, 1.4, 9, 8, 9.4], [43.4, 1.4, 9, 8, 9.4], [44, 1.4, 8, 7.2, 8.4]], 28), m, { v: .7 }); for (const d of [-1, 1]) volLine([S(d * 4.6, 44, 8.4), S(d * 3.4, 49.4, 6.4), S(0, 54, 1.4)], m, d > 0 ? 1.8 : .9, 2); volStrand(S(0, 53.6, 2), S(0, 43.6, 10), .9, 1.1, m, 1.1); box(-1.3, 36.6, 1.3, 43, 10.6, 1.6, .7, .8);
    return z => { for (let i = 0; i < 3; i++) rune9(z, X - 7 + i * 6 | 0, B - 7, (i * 3 + seed) % 9, HUE.carve[1]); };
  }, { seed, moss: o.moss ? .9 : 0, free: 1, bare: 1, gap: 2, rim: .6, age: { amp: .3, sx: 12, sy: 9 } });
}

/* ---------- лик над вратами ---------- */
/* Лицо горного великана растёт прямо из базальта: венец — каменные столбы, усы расходятся над порталом. y — вверх от F0, глаза на (±32, 88) */
function gateVisage(b, X0, F0, r) {
  sculpt(b, X0, F0 + 40, 196, 262, (X, B, m) => {
    const c = clay(X, B - 40, 90, 1, 1), S = (x, y, z = 0) => c.at(z, y, -x), rows = (P, n = 64) => P.map(([y, f, rf, rb, rs]) => clayRing(c, y, f, 0, rf, rb, rs, n));
    /* столбы венца: три видимые грани и скол сверху */
    const prism = (x, y0, y1, q, z, v) => { const L = S(x - q, y0, z), A = S(x - q * .5, y0, z + q * .86), C = S(x + q * .5, y0, z + q * .86), R = S(x + q, y0, z), up = p => [p[0], p[1] - (y1 - y0), p[2]], f = (a, e, t) => volPoly([a, e, up(e), up(a)], m, t + v); f(L, A, 1.6); f(A, C, 3); f(C, R, 4.7); const T = [L, A, C, R].map(up); volPoly([...T, [T[3][0] - q * .5, T[3][1] - 3, z - q], [T[0][0] + q * .5, T[0][1] - 3, z - q]], m, 5.6 + v); volLine([T[1], T[2]], m, 6.4, 1); volLine([up(C), C], m, 5.6 + v, 1); for (let i = 0; i < 3; i++) { const e = y0 + (y1 - y0) * (.24 + i * .27 + hash2(x, i, 5) * .1), h = p => [p[0], p[1] - (e - y0), p[2]]; if (hash2(x, i, 8) > .3) volLine([h(L), h(A), h(C), h(R)], m, .8, 1); } };
    for (const [x, h, z] of [[-76, 150, 14], [76, 156, 14], [-61, 176, 24], [62, 170, 24], [-46, 196, 32], [47, 200, 32], [-31, 186, 37], [31, 180, 37], [-15.5, 206, 40], [16, 213, 40], [0, 194, 42]]) prism(x, 128, h, 9, z, hash2(x, 3, 3) * .8 - .4);
    /* череп, волосы по краям, обруч с резьбой */
    volHide(rows([[-34, 0, 34, 10, 54], [20, 0, 40, 10, 62], [50, 0, 46, 10, 68], [78, 0, 48, 10, 71], [104, 0, 48, 10, 73], [130, 0, 49, 10, 75], [138, 0, 47, 10, 73]]), m, { v: -.1 });
    for (const d of [-1, 1]) for (let i = 0; i < 4; i++) clayTube([S(d * (66 + i * 4), 124, 26 - i * 6), S(d * (74 + i * 4), 84, 26 - i * 6), S(d * (76 + i * 5), 36, 26 - i * 6), S(d * (70 + i * 5), -20, 26 - i * 6)], [[0, 7], [1, 9], [2, 9], [3, 4]], m, { n: 10, v: i & 1 ? .4 : -.6 });
    volHide(rows([[121, 0, 50, 10, 76], [123, 0, 55, 10, 80], [138, 0, 55, 10, 80], [141, 0, 50, 10, 76]], 80), m, { v: .5 }); for (const y of [126, 135.4]) { const P = clayRing(c, y, 0, 0, 55.4, 10, 80.4, 80).p; volLine(P.slice(58).concat(P.slice(0, 23)), m, 1, 3); } for (let i = 0; i < 9; i++) { const a = (i - 4) * .3, x = Math.sin(a) * 80, z = Math.cos(a) * 55 + 1, w = 4.4 * Math.cos(a * .8), q = [[0, 4], [w, 0], [0, -4], [-w, 0], [0, 4]].map(([u, v]) => S(x + u, 130.7 + v, z)); volPoly(q.slice(0, 4), m, 1); volLine(q.slice(0, 2), m, 6, 2); }
    /* глазницы, веки, брови глыбами */
    for (const d of [-1, 1]) {
      volPoly([[10, 96], [30, 103], [54, 98], [55, 82], [42, 76], [18, 77]].map(([x, y]) => S(d * x, y, 47)), m, .2); clayTube([S(d * 12, 80, 50), S(d * 28, 74.6, 53), S(d * 46, 76, 47), S(d * 57, 84, 34)], [[0, 2], [1, 4.4], [2, 4.2], [3, 1.6]], m, { n: 12, v: .9 });
      clayTube([S(d * 5, 99, 58), S(d * 22, 108, 63), S(d * 48, 113, 54), S(d * 76, 101, 24)], [[0, 7], [.5, 11], [1.6, 11.4], [2.4, 9], [3, 4]], m, { n: 18, v: .5, g: (e, u) => 1 + .09 * Math.sin(e * 3 + u * 5) }); for (let i = 0; i < 6; i++) { const x = 16 + i * 9; volLine([S(d * x, 118 - Math.abs(x - 40) * .1, 72), S(d * (x + 3), 104 - Math.abs(x - 40) * .1, 72)], m, 1.2, 12); }
      /* скулы, складка от носа */
      clayTube([S(d * 17, 62, 52), S(d * 40, 65, 53), S(d * 64, 58, 34), S(d * 72, 40, 20)], [[0, 6], [1, 10.4], [2, 10], [3, 5]], m, { n: 16, v: .2 }); volLine([S(d * 17, 60, 66), S(d * 24, 50, 66), S(d * 30, 44, 66)], m, .8, 8);
    }
    /* нос: широкий, с горбом; ноздри */
    volHide([[112, 5, 0], [98, 6.4, 5], [84, 8, 9], [70, 11, 14], [59, 15, 18], [52, 14, 15], [48, 8, 6]].map(([y, w, z]) => ({ c: S(0, y, 46), p: [[-w, 50], [-w * .8, 57], [-w * .34, 61], [w * .34, 61], [w * .8, 57], [w, 50]].map(([x, e]) => S(x, y, e + z)) })), m, { open: true, v: .3 }); for (const d of [-1, 1]) { clayTube([S(d * 11, 60, 58), S(d * 16, 55, 60), S(d * 13, 49, 60)], [[0, 3], [1, 5.6], [2, 3]], m, { n: 12, v: .2 }); volPoly([S(d * 4, 51, 82), S(d * 10, 53, 80), S(d * 11, 49.6, 80), S(d * 5, 48.4, 82)], m, .3); } volLine([S(1, 110, 66), S(2, 84, 74), S(2, 64, 82)], m, 6.4, 6);
    /* борода и усы */
    for (const [i, v] of [[-5, -.8], [5, -.3], [-3, .1], [3, .3], [-4, -.4], [4, 0], [-1, -.1], [1, .2], [-2, -.5], [2, -.1], [0, .5]]) { const n = Math.abs(i), x = i * 11.6; clayTube([S(x * .8, 42 - n * 1.4, 50 - n * 3), S(x, 14, 58 - n * 3.4), S(x * 1.04, -14, 58 - n * 3.4), S(x, -40, 54 - n * 3)], [[0, 7], [1, 10], [2, 10], [3, 6]], m, { n: 12, v }); }
    for (const d of [-1, 1]) { for (const [dy, v, q] of [[-8, -.6, .8], [0, .5, 1]]) clayTube([S(d * 2, 42 + dy, 62), S(d * 24, 40 + dy, 69), S(d * 49, 24 + dy, 60), S(d * 66, -2 + dy, 48), S(d * 63, -22 + dy, 44)], [[0, 6 * q], [.8, 11 * q], [1.8, 11 * q], [3, 7 * q], [4, 1.4]], m, { n: 16, v }); for (let i = 0; i < 3; i++) volLine([S(d * (10 + i * 3), 44 - i * 4, 82), S(d * (30 + i * 3), 39 - i * 5, 80), S(d * (50 + i * 2), 22 - i * 4, 74)], m, 1.4, 9); }
    stoneCast(34, .9);
    return z => { calm(z); for (const [p, t] of [[[[52, 118], [44, 104], [50, 90], [42, 70], [48, 56]], 2], [[[-28, 176], [-24, 158], [-31, 144], [-26, 126]], 1], [[[-60, 66], [-50, 52], [-54, 38]], 1]]) { const L = p.flatMap(([u, v]) => S(u, v).slice(0, 2)); z.path(L, r[0], t); z.path(L.map((v, i) => i & 1 ? v : v + t), r[5], 1); } };
  }, { seed: 31, r, gap: 6, rim: .7, shade: [-7, 4, .5], dark: hex('#070706'), moss: 0, age: { amp: .5, sx: 34, sy: 22 } });
}

/* ---------- деревянный бог в дупле ели-матери ---------- */
/* Вырезан из одного ствола: колпак с кольцом, брови крышей, квадратные глаза, борода по грудь, руки держат рог. На шее клыки, у ног лента и кора */
function woodGod(b, x, base, seed = 1) {
  sculpt(b, x, base, 40, 56, (X, B, m) => {
    const c = clay(X, B, 90, 1, 1), S = (u, v, z = 0) => c.at(z, v, -u), rows = (P, n = 26, g) => P.map(([v, f, rf, rb, rs]) => clayRing(c, v, f, 0, rf, rb, rs, n, g)), groove = (P, v, e = 2) => volLine(P.map(q => S(...q)), m, v, e);
    /* комель с корой и ствол-рубаха */
    volHide(rows([[-1, 0, 11, 9, 13.4], [2, 0, 10, 8.6, 12], [5, 0, 9, 8, 10.4], [6.4, 0, 8.6, 7.6, 9.8]], 30, a => 1 + .07 * Math.sin(a * 9 + seed)), m, { v: -1.3, tone: (i, j) => j % 5 === 0 ? -1.2 : 0 });
    volHide(rows([[6, 0, 7.4, 6.6, 8.2], [14, 0, 7.4, 6.6, 8], [22, 0, 7.6, 6.6, 8.6], [27, 0, 7.4, 6.4, 9.6], [30, 0, 6, 5.4, 7.4]]), m, { v: .1 }); for (const d of [-1, 1]) for (const [q, v] of [[2, -.7], [4.4, -.9], [6.4, -.8]]) groove([[d * q, 13, 8], [d * (q + .5), 7, 8]], v);
    volHide(rows([[12.6, 0, 8.2, 7, 8.9], [15, 0, 8.2, 7, 8.9]]), m, { v: -.8 }); volPoly([S(-1.6, 15.2, 9.4), S(1.6, 15.2, 9.4), S(1.6, 12.4, 9.4), S(-1.6, 12.4, 9.4)], m, 2.6);
    /* голова: скулы, глазницы, нос клином */
    volHide(rows([[27, 1, 5.4, 5, 6], [30, 1.6, 7, 6, 7.6], [36, 1.6, 7.4, 6.4, 8.2], [41, 1.2, 7, 6.2, 7.8]]), m, { v: .5 });
    for (const d of [-1, 1]) { volPoly([S(d * 1.1, 38.6, 9.6), S(d * 6.6, 37.6, 9.2), S(d * 6.2, 33.2, 9.2), S(d * 1.4, 33.2, 9.6)], m, -3.4); clayTube([S(d * .4, 38, 9.4), S(d * 3.4, 39.6, 9.8), S(d * 7.4, 37.6, 7.4)], [[0, 1.4], [1, 1.9], [2, .8]], m, { n: 8, v: .8 }); }
    clayTube([S(0, 39, 9.2), S(0, 35, 10.8), S(0, 32.4, 11.4)], [[0, 1.2], [1, 1.5], [2, 2.1]], m, { n: 8, v: 1.1 });
    /* борода прядями, усы */
    for (const [i, v] of [[-3, -1], [3, -.3], [-2, -.5], [2, .2], [-1, -.1], [1, .5], [0, .7]]) { const n = Math.abs(i); clayTube([S(i * 2, 31.6 - n * .2, 7.4 - n * .5), S(i * 2.1, 26.6, 10 - n * .6), S(i * 1.7, 22 + n * .9, 10.4 - n * .3), S(i * 1.2, 18.6 + n * 1.6, 10)], [[0, 1.5], [.8, 2], [2, 1.6], [3, .4]], m, { n: 8, v }); }
    for (const d of [-1, 1]) clayTube([S(d * .4, 31.4, 10.8), S(d * 3.6, 30.6, 11), S(d * 6.6, 27, 9)], [[0, 1.1], [1, 1.7], [2, .4]], m, { n: 8, v: 1.1 });
    /* руки: рукава, четыре пальца на роге */
    for (const d of [-1, 1]) { clayTube([S(d * 8.6, 26.6, 1.6), S(d * 10, 19.4, 4.6), S(d * 5, d > 0 ? 14.6 : 18.6, 9.8)], [[0, 3], [.7, 2.9], [1, 2.8], [1.9, 2.1]], m, { n: 10, v: .2 }); }
    /* колпак: кольцо, конус со складкой, шишка */
    volHide(rows([[39.4, .8, 8, 7, 8.8], [40, .8, 8.6, 7.6, 9.6], [42.2, .8, 8.6, 7.6, 9.6], [42.8, .8, 7.8, 7, 8.6]], 30), m, { v: 1.1 }); volHide(rows([[42, .8, 7.4, 6.6, 8.2], [46, .4, 5.8, 5.2, 6.4], [50, 0, 3.4, 3.2, 3.6], [53, 0, 1.3, 1.3, 1.3], [54, 0, .3, .3, .3]], 24), m, { v: .2 }); for (const q of [-5.4, -1.8, 1.8, 5.4]) volPoly([S(q, 42.1, 10), S(q + 1, 41.1, 10), S(q, 40.1, 10), S(q - 1, 41.1, 10)], m, -2.4); groove([[2.6, 44, 7.6], [1.6, 48.6, 5]], -1); groove([[-3, 44, 7.6], [-1.8, 48.6, 5]], -1);
    return z => { const e = X - .5, y = B; for (const d of [-1, 1]) { const u = Math.round(e + d * 3.8) - 1; z.rect(u - 1, y - 38, 5, 4, HUE.wood[0]); z.rect(u, y - 37, 3, 3, hex('#ffd98a')); z.rect(u + 1, y - 36, 1, 1, hex('#fff6d8')); }
      /* рог с медовухой: костяной, с золотым ободом; пальцы обхватывают его спереди */
      { const I = IVORY, W = HUE.wood, P = [[-7.4, 23.4, 2.7], [-4, 19.6, 2.5], [0, 17, 2], [4, 15.8, 1.4], [7.6, 16.6, .6]], K = W[0]; for (const [q, col, dx, dy] of [[1, K, 0, 0], [0, I[1], 0, 0], [-.7, I[3], .3, -.5]]) for (let i = 0; i < 4; i++) { const A = P[i], D = P[i + 1]; if (A[2] + q > .3) z.capsule(e + .5 + A[0] + dx, y - A[1] + dy, A[2] + q, e + .5 + D[0] + dx, y - D[1] + dy, Math.max(.3, D[2] + q), col); } z.path([e - 9.4, y - 22.6, e - 5.4, y - 25.6], HUE.gold[4], 2); z.path([e - 9.4, y - 21.6, e - 5.4, y - 24.6], HUE.gold[2]);
        for (const [u, v, k] of [[-4.6, 19.2, 0], [3.4, 15.4, 1]]) for (let i = 0; i < 4; i++) { const px = Math.round(e + u + (i - 1.5) * 1.5 + (k ? 0 : i * .2)), py = Math.round(y - v - 1.4 + (k ? i * -.1 : i * .7)); z.rect(px, py, 1, 4, W[i & 1 ? 5 : 6]); if (i < 3) z.set(px + 1, py + 1, W[2]); } }
      /* ожерелье из клыков и красная лента с узлом */
      for (let i = -3; i <= 3; i++) if (Math.abs(i) > 1) { const u = Math.round(e + i * 2.7), v = Math.round(y - 25 + Math.abs(i) * -.8); z.rect(u, v, 2, 2, IVORY[3]); z.set(u + (i < 0 ? 1 : 0), v + 2, IVORY[2]); }
      const L = HUE.red; for (let i = -8; i <= 8; i++) { const v = Math.round(y - 9.4 + Math.cos(i / 8 * 1.3) * 1.6); z.rect(Math.round(e + i), v, 1, 2, L[i > 4 ? 4 : i > -4 ? 3 : 2]); } for (const [u, h] of [[4, 8], [6, 6]]) z.path([e + u, y - 8, e + u + 1, y - 8 + h * .5, e + u, y - 8 + h], L[3], 1); };
  }, { r: HUE.wood, seed, moss: .35, gap: 2.2, rim: .7, age: { amp: .34, sx: 5, sy: 22 }, dark: hex('#120d08') });
}
