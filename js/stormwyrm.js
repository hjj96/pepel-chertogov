'use strict';
/* Змей Хлоррити. Одна живая кривая: голова идёт, куда ей надо, тело течёт по её следу. Поэтому он ныряет, всплывает
   и обвивает так, как это делает змея, и нигде не стоит на месте готовым рисунком.
   Мерки: x — по миру, h — высота над тучей, z — к нам (плюс) и от нас (минус), dir — куда смотрит морда, u — длина от затылка в клетках */
const SWM = { ...SKJ, h: WJ.h, t: WJ.t, e: WJ.e, p: WJ.p, l: WJ.l,
  s: vmat(ramp('#050c17 #09182b #102a41 #1b4159 #2f5f75 #5b8797 #9bbcc0')), m: vmat(ramp('#040712 #071322 #0c2136 #14334a #224d61 #42717f #7aa6ac')),
  b: vmat(ramp('#131a25 #283345 #435365 #6c8087 #97a297 #bdbba7 #dcd5bf')), f: vmat(ramp('#110808 #33181c #5a281f #7d3d23 #a1672f #c48f47 #e2c488')),
  r: vmat(ramp('#14070b #2c0d13 #4a161a #6a2420 #8a382a #a95f3e #cf9a6a')), g: vmat(ramp('#1c100b #43270f #6d4420 #96692e #bd9244 #dfbf72')) };
const SWFOG = hex('#33415c'), SWINK = hex('#08101d'), SWMIST = hex('#3c4f6b');
/* через точки, с четвёртым числом dir: там, где змей развернулся, тело плавно перекатывается хребтом вверх */
function swPath(C, step = 3) {
  const P = []; for (let i = 0; i + 1 < C.length; i++) { const a = C[Math.max(0, i - 1)], b = C[i], c = C[i + 1], d = C[Math.min(C.length - 1, i + 2)], n = Math.max(1, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step)); for (let j = 0; j < n; j++) { const t = j / n, q = m => .5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t); P.push([q(0), q(1), q(2), lerp(b[3], c[3], t)]); } } P.push(C[C.length - 1]);
  const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { P, S, len: S[S.length - 1] };
}
/* поворот вокруг своей оси в точке u: −π там, где змей идёт влево */
function swTwist(W, k) { const { P, S } = W, n = P.length; return u => { const s = clamp(u * k, 0, W.len - .01); let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = lo + hi >> 1; if (S[m] <= s) lo = m; else hi = m; } return -Math.PI * smooth(clamp((1 - P[lo][3]) / 2, 0, 1)); }; }
/* где на теле лежат кольца, чешуя, щитки и шипы: считается один раз и едет вместе с телом */
function swMarks(L, girth, k, o) { const t = u => girth(u)[2] / 6, run = (a, f) => { const A = []; for (let u = a; u < L; u += f(u)) A.push(u); A.push(L); return A; }; return { U: run(0, u => Math.max(.5, 1.7 * t(u))), X: run(0, u => Math.max(1.1 / k, o.scale * t(u))), B: run(.6, u => Math.max(.8, o.plate * t(u))), F: run(o.fin0 ?? 1.3, u => Math.max(.7, 2.7 * t(u))) }; }
/* кусок тела от a до z: шкура, щитки брюха, чешуя, плавник */
function swTrunk(c, S, Q, a, z, o) {
  const { k, M } = c, T = G.t, tw = o.twist, rows = [], U = [], V = o.v || 0, thick = u => S.at(u).r[2] / 6, full = o.full;
  for (let i = 0; i < Q.U.length; i++) if (Q.U[i] >= a - 2 && Q.U[i] <= z + 2) U.push(i); if (U.length < 2) return;
  for (const i of U) { const u = Q.U[i], p = S.at(u), t = tw(u); rows.push({ c: [p.x, p.y, p.z], p: WYRING.map(f => S(u, f - t)) }); }
  const back = (i, j) => Math.abs(angOf((WYRING[j] + WYRING[Math.min(9, j + 1)]) / 2 - tw(Q.U[U[Math.min(i, U.length - 1)]])));
  volHide(rows, (i, j) => { const f = back(i, j); return f > 108 * RAD ? M.b : f < 30 * RAD ? M.m : M.s; }, { open: true, v: V, tone: (i, j) => (hash2(U[i], j, 45) - .5) * .3 + (back(i, j) > 112 * RAD ? .5 : 0) });
  for (const u of Q.B) { if (u < a || u > z) continue; const bf = full ? [108, 126, 146, 166, 186, 206, 226, 252] : tw(u) < -1.6 ? [252, 234, 214, 194, 174] : [108, 126, 146, 166, 186], L = q => bf.map(f => S(u + q, f * RAD, .12)); volLine(L(0), M.b, 1 + V, 1.4); volLine(L(Math.max(1.05 / k, .34 * thick(u))), M.b, 4.8 + V, 1.2); }
  const df = (o.df || 28) * 1.04 * RAD, X = Q.X;
  for (let i = 0; i + 1 < X.length; i++) {
    if (X[i] < a - 1 || X[i] > z) continue; const w = X[i + 1] - X[i], sd = full ? 0 : tw(X[i]) < -1.6 ? -1 : 1, R0 = sd ? swRows : swRowsFull;
    for (let r = 0; r < R0.length; r++) { const u = X[i] + (r & 1) * .5 * w, f = sd ? R0[r] * sd : R0[r]; if (u > z) continue; wyTile(S, u, f * RAD, w * 1.06, df, Math.abs(f) < 30 ? M.m : M.s, V + (hash2(i, r, 46) - .5) * .6, { lip: .7, h: thick(u) }); }
  }
  /* гребень: шипы с перепонкой, волна бежит от головы к хвосту */
  const P = []; for (const u of Q.F) { if (u < a - 2 || u > z + 2) { P.push(null); continue; } const h = o.fin(u); if (h < .3) { P.push(null); continue; } const p = S.at(u), f = tw(u), c0 = Math.cos(f), s0 = Math.sin(f), w = Math.sin(T * 2.2 - u * .32) * .22, b = S(u, 0, -.4), dx = p.N[0] * c0, dy = p.N[1] * c0; P.push([b, [b[0] + (dx * .82 - p.T[0] * (.62 + w)) * h * k, b[1] + (dy * .82 - p.T[1] * (.62 + w)) * h * k, b[2] + (s0 * h * .8 + w * 2) * k], thick(u)]); }
  for (let i = 0; i + 1 < P.length; i++) { if (!P[i] || !P[i + 1]) continue; const [A, B] = P[i], [D, E] = P[i + 1], m = [lerp((B[0] + E[0]) / 2, (A[0] + D[0]) / 2, .34), lerp((B[1] + E[1]) / 2, (A[1] + D[1]) / 2, .34), (B[2] + E[2]) / 2], x = (p, q, t) => [0, 1, 2].map(j => lerp(p[j], q[j], t)), v = (i & 1 ? 2.6 : 3.1) + V; volPoly([x(A, B, .4), B, m, E, x(D, E, .4)], M.f, v + .5); volPoly([A, x(A, B, .4), x(D, E, .4), D], M.f, v - .8); }
  for (const q of P) if (q) volBar([q[0][0], q[0][1], q[0][2] + .4 * k], [q[1][0], q[1][1], q[1][2] + .4 * k], .62 * k * q[2], .1 * k, M.s, { v: .4 + V });
}
const swRows = wyRows(28, false), swRowsFull = wyRows(28, true);

class Stormwyrm {
  constructor(o = {}) {
    this.k = o.k ?? 3.32; this.L = o.L ?? 188; this.saddled = true; this.dir = -1; this.d = -1; this.x = 0; this.h = -60; this.z = 0; this.ax = 0; this.t = 0; this.mix = 0; this.home = false; this.swim = 0; this.hit = 0; this.glow = 0;
    this.q = { hd: 0, yaw: .42, roll: 0, jaw: .05, fr: .4, lid: 1, lx: .4, ly: .2, pupil: .28, tongue: 0, sniff: 0 }; this.v = {}; this.trail = []; this.C = []; this.wet = [];
    this.sag = 0; this.noose = null; this.shape(false);
  }
  /* облик тела: обычный, с хвостом, или долгий — для обруча, где хвост весь под тучей. Меняют, пока змея не видно */
  shape(long) {
    if (this.long === long) return; this.long = long; const S = this.looks ||= {}; if (!S[long]) { const L = long ? 320 : this.L0 ??= this.L, girth = u => { const q = smooth(u / 22), t = long ? 1 - .3 * clamp((u - 200) / 120, 0, 1) : 1 - Math.pow(clamp((u - L * .5) / (L * .5), 0, 1), 1.5) * .93; return [lerp(4.5, 6, q) * t, lerp(4.5, 5.8, q) * t, lerp(4.8, 6, q) * t]; }; S[long] = { L, girth, fin: u => 5.3 * smooth((u - 1) / 6) * (1 - smooth((u - 10) / 5)) + 4.3 * smooth((u - 26) / 9) + (long ? 0 : 7 * smooth((u - L + 13) / 9)), marks: swMarks(L, girth, this.k, { scale: 3.2, plate: 2.6 }) }; }
    Object.assign(this, S[long]);
  }
  /* ближайший к x кусок тела, до которого достаёт клинок с земли: ни головы, ни дальнего кольца */
  near(x, top = 46) { let best = null; const A = this.C; for (let i = 3; i < A.length; i++) { const [a, h, z] = A[i]; if (h < -4 || h > top || z < -62) continue; const d = Math.abs(a - x); if (d < 60 && (!best || d < best.d)) best = { x: a, h, d }; } return best; }
  /* пружина без перелёта: голова тяжёлая, рывков у неё нет */
  to(key, goal, w, dt, o = this) { const V = this.v, v = V[key] || 0, e = Math.exp(-w * dt), d = o[key] - goal, n = (v + w * d) * dt; o[key] = goal + (d + n) * e; V[key] = (v - w * n) * e; }
  ease(goals, w, dt) { for (const key in goals) this.to(key, goals[key], w, dt, this.q); }
  /* поставить сразу: без пути и без скорости */
  put(x, h, z = 0) { this.x = x; this.h = h; this.z = z; this.v = {}; this.trail = []; }
  /* ---------- кривая ---------- */
  /* шея из тучи: дуга постоянной длины. Тянется вперёд — опускается, отходит — встаёт выше */
  neck() {
    const { x, h, z, dir, ax } = this, hd = this.q.hd, c = Math.cos(hd), s = Math.sin(hd), N = [x, h], B = [x - dir * 84 * c, h + 84 * s], E = [ax, -44], at = (top, u) => { const v = 1 - u, a = v * v * v, b = 3 * v * v * u, e = 3 * v * u * u, f = u * u * u; return [a * N[0] + b * B[0] + e * (ax + dir * 6) + f * E[0], a * N[1] + b * B[1] + e * top + f * E[1]]; };
    let lo = -30, hi = 560; for (let i = 0; i < 9; i++) { const top = (lo + hi) / 2; let l = 0, p = N; for (let j = 1; j <= 12; j++) { const q = at(top, j / 12); l += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; } if (l > (this.neckLen ?? 330)) hi = top; else lo = top; }
    const top = (lo + hi) / 2, A = []; let p = N, l = 0, next = 0; for (let j = 0; j <= 48; j++) { const u = j / 48, q = at(top, u); l += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; if (l >= next) { const w = Math.sin(this.t * 1.7 - l / 52) * 3.6 * Math.sin(Math.PI * u), i = at(top, Math.min(1, u + .02)), dx = i[0] - q[0], dy = i[1] - q[1], m = Math.hypot(dx, dy) || 1; A.push([q[0] - dy / m * w, q[1] + dx / m * w, z - 58 * smooth(u), dir]); next += 11; } }
    /* дальше тело уходит под тучу и показывает вдали ещё одно кольцо */
    const T = this.t, r = this.rear ?? 1; for (const [a, b, e, d] of [[2, -70, -72, 1], [32, -66, -92, 0], [60, -34, -106, -1], [80, 10, -114, -1], [106, 36, -120, -1], [138, 38, -125, -1], [164, 14, -129, -1], [182, -28, -132, -1], [194, -74, -134, -1]]) A.push([ax + dir * a + Math.sin(T * .8 + a / 40) * 3, lerp(-76, b, r) + (b > -20 ? Math.sin(T * 1.1 - a / 34) * 4 : 0), e, dir * d]); return A;
  }
  /* по следу: точки через каждые 11 клеток назад от затылка */
  wake(max) {
    const R = this.trail, A = [[this.x, this.h, this.z, this.d]]; let px = this.x, py = this.h, l = 0, next = 11; const T = this.t;
    for (let i = R.length - 1; i >= 0 && l < max; i--) { const q = R[i]; let dx = q[0] - px, dy = q[1] - py, m = Math.hypot(dx, dy); if (m < .01) continue; while (l + m >= next) { const a = (next - l) / m, w = this.swim ? Math.sin(next / 44 - T * 4.6) * this.swim * smooth(next / 90) : 0; A.push([px + dx * a - dy / m * w, py + dy * a + dx / m * w, q[2], q[3]]); next += 11; } l += m; px = q[0]; py = q[1]; }
    /* sag — тело проседает в тучу, кроме шеи; noose [cx, R, k] — обруч стягивается к середине */
    if (this.noose || this.sag) A.forEach((q, i) => { const l = i * 11; if (this.noose) { const [cx, r, k0] = this.noose, d = Math.abs(q[0] - cx); if (l > 130) q[0] = cx + (q[0] - cx) * lerp(k0, 1, smooth((d - r) / 46)); } if (this.sag) q[1] -= this.sag * smooth((l - (this.sagFrom ?? 120)) / 90); });
    return A;
  }
  /* голову ведут снаружи (x, h, z, dir, hd), здесь догоняет тело */
  step(dt) {
    this.t += dt; this.d = lerp(this.d, this.dir, 1 - Math.exp(-9 * dt)); if (Math.abs(this.d - this.dir) < .02) this.d = this.dir; this.hit = Math.max(0, this.hit - dt * 5);
    const R = this.trail, e = R[R.length - 1]; if (!e || Math.hypot(e[0] - this.x, e[1] - this.h) > 2.5) R.push([this.x, this.h, this.z, this.d]);
    const max = this.L * this.k; this.mix = clamp(this.mix + (this.home ? dt / .5 : -9), 0, 1);
    let W = this.mix < 1 ? this.wake(max) : null; if (this.mix > 0) { const H = this.neck(); if (W && W.length > 1) { const m = smooth(this.mix), n = Math.max(W.length, H.length), at = (A, i) => A[Math.min(i, A.length - 1)]; W = Array.from({ length: n }, (_, i) => { const a = at(W, i), b = at(H, i); return [0, 1, 2, 3].map(j => lerp(a[j], b[j], m)); }); } else W = H; if (this.mix >= 1) this.trail = H.map(p => p.slice()).reverse(); }
    this.C = W; if (R.length > 900) R.splice(0, 300);
  }
  /* ---------- рисунок ---------- */
  /* x0 — левый край окна в мире, w — ширина, up — сколько видно над тучей. cut — глубина, по которой тело делится на «за рыцарем» и «перед ним» */
  paint(x0, w, up, o = {}) {
    const low = 7, H = up + low, k = this.k, q = this.q, b = this.b?.w === w && this.b.h === H ? this.b.clear() : (this.b = new Buf(w, H)), X = x => x - x0, Y = h => up - h, dir = this.dir, hc = Math.cos(q.hd) * Math.cos(q.yaw), hs = Math.sin(q.hd), J = n => [X(this.x - dir * n * k * hc), Y(this.h + n * k * hs), this.z - Math.sin(q.yaw) * n * k, this.d];
    const c = this.c = { k, flip: dir, G: [X(this.x), Y(this.h)], z0: this.z, hd: q.hd, yaw: q.yaw, roll: q.roll, jaw: q.jaw, lid: q.lid, fr: q.fr, look: [q.lx, q.ly], tongue: q.tongue, pupil: q.pupil, sniff: q.sniff, M: this.M || SWM };
    const C = this.C.slice(Math.ceil(13 * k / 11)).map(p => [X(p[0]), Y(p[1]), p[2], p[3]]), W = swPath([J(5), J(10), ...C], 3), S = this.S = wyBody(W, k, this.girth, swTwist(W, k)), tw = swTwist(W, k), P = W.P, end = Math.min(this.L, W.len / k), runs = []; let a = -1;
    for (let i = 0; i < P.length; i++) { const on = P[i][1] < up + 24 && P[i][0] > -34 && P[i][0] < w + 34 && W.S[i] / k < end; if (on && a < 0) a = i; if ((!on || i === P.length - 1) && a >= 0) { runs.push([W.S[a] / k, W.S[i] / k]); a = -1; } }
    volBegin(b); for (const [u0, u1] of runs) { let f = 0; for (let i = 0; i < 5; i++) { const t = tw(lerp(u0, u1, i / 4)); f = Math.max(f, Math.min(-t, Math.PI + t)); } swTrunk(c, S, this.marks, u0, u1, { twist: tw, fin: this.fin, full: f > .12 }); }
    const on = this.h > -52; if (this.saddled && S.len > 30) swSaddle(c, S, tw); if (on) wyHead(c);
    volLight({ gap: 5, warm: this.glow > .03 ? [X(this.gx), Y(this.gh), this.gr || 110, this.glow, rgb(150, 205, 255), this.gz ?? 30] : null });
    { const D = VOL.c, Z = VOL.z, M = VOL.m, n = w * H, fog = this.fog ?? SWFOG, near = this.fogAt ?? -30; for (let i = 0; i < n; i++) if (M[i]) { const f = clamp((near - Z[i]) / 118, 0, .8); if (f > .02) D[i] = mix(D[i], fog, Math.round(f * 7) / 7); }
      /* удар светлит только то место, куда пришёл клинок */
      if (this.hit > .02) { const [hx, hh] = this.hitAt || [this.x + dir * 26, this.h - 16], cx = X(hx), cy = Y(hh), R = 44; for (let y = Math.max(0, cy - R | 0), y1 = Math.min(H, cy + R | 0); y < y1; y++) for (let x = Math.max(0, cx - R | 0), x1 = Math.min(w, cx + R | 0); x < x1; x++) { const i = y * w + x; if (!M[i]) continue; const d = Math.hypot(x - cx, y - cy) / R; if (d < 1) D[i] = mix(D[i], 0xffe8f6ff | 0, Math.round(.72 * this.hit * (1 - d * d) * 6) / 6); } }
      /* у самой тучи тело тонет в тумане */
      for (let y = Math.max(0, up - 30); y < H; y++) { const f = Math.round(.52 * smooth((y - up + 30) / 30) * 8) / 8; if (f > 0) for (let i = y * w, e = i + w; i < e; i++) if (M[i]) D[i] = mix(D[i], SWMIST, f); } }
    if (o.cut !== undefined) { volPut(b, -1e8, o.cut); b.outline(SWINK); this.cv = b.canvas(this.cv); const f = this.f?.w === w && this.f.h === H ? this.f.clear() : (this.f = new Buf(w, H)); volPut(f, o.cut, 1e9); f.outline(SWINK); this.cv2 = f.canvas(this.cv2); } else { volPut(b); b.outline(SWINK); this.cv = b.canvas(this.cv); this.cv2 = null; }
    this.x0 = x0; this.up = up; this.w = w; const at = p => [x0 + p[0], up - p[1]]; this.eye = on && c.eye ? at(c.eye) : null; this.mouth = on ? at(c.JP(15, -4, 0)) : null; this.bite = on ? [at(c.H(16, -1.8, 0)), at(c.JP(15, -3, 0))] : null;
    this.seatT = this.t; if (S.len > 22) { const p = S(21, 0, .7), t = S.at(21).T; this.seat = [...at(p), Math.atan2(-t[1], Math.abs(t[0]) < .05 ? .05 : t[0] * dir)]; } else this.seat = null;
    /* где тело проходит сквозь тучу: там лежит пена */
    this.wet = []; const row = (up + 1) * w, D = b.d; for (let x = 0, s = -1; x <= w; x++) { const f = x < w && (D[row + x] >>> 24 || this.cv2 && this.f.d[row + x] >>> 24); if (f && s < 0) s = x; if (!f && s >= 0) { if (x - s > 4) this.wet.push([x0 + s, x0 + x]); s = -1; } } return this;
  }
}
/* чепрак: красное сукно с золотой каймой лежит на самой чешуе, подпруги уходят под брюхо */
function swSaddle(c, S, tw) {
  const M = c.M, u0 = 16.4, u1 = 25.8, n = 13, sd = tw(21) < -1.6 ? -1 : 1, F = [-34, -12, 12, 36, 60, 80, 90]; for (let i = 0; i < n; i++) for (let j = 0; j + 1 < F.length; j++) { const a = lerp(u0, u1, i / n), b = lerp(u0, u1, (i + 1) / n), dip = x => j + 2 === F.length ? 9 * Math.sin(Math.PI * (x - u0) / (u1 - u0)) : 0, hem = i === 0 || i === n - 1 || j + 2 === F.length, p = [S(a, F[j] * sd * RAD, .75), S(b, F[j] * sd * RAD, .75), S(b, (F[j + 1] + dip(b)) * sd * RAD, .75), S(a, (F[j + 1] + dip(a)) * sd * RAD, .75)], t = volTone(p[0], p[1], p[2], S(a, F[j] * sd * RAD, -4)); if (t === t) volPoly(p, hem ? M.g : M.r, t + (hem ? -.7 : (i + j & 1) * .35 - .2)); }
  for (const u of [u0 + 1.2, u1 - 1.2]) for (let f = 100; f < 188; f += 11) { const p = [S(u - .55, f * sd * RAD, .5), S(u + .55, f * sd * RAD, .5), S(u + .55, (f + 11) * sd * RAD, .5), S(u - .55, (f + 11) * sd * RAD, .5)], t = volTone(p[0], p[1], p[2], S(u, f * sd * RAD, -4)); if (t === t) volPoly(p, M.r, t - 1.4); }
  const z = [[18.6, 34], [21.4, 46], [20.2, 56], [23.4, 72]].map(([u, f]) => S(u, f * sd * RAD, .9)); volLine(z, M.g, 4.4, 3); volLine(z.map(p => [p[0] + 1, p[1], p[2]]), M.g, 3.2, 3);
}
