'use strict';
/* Кнопки на экране: круглые бляхи — кованый обод, утопленное поле, предмет крупно. Одна точка рисунка равна целому числу точек экрана,
   и все кнопки стоят в одной сетке: ни одна не растянута и не размыта. */
const KEYMETAL = { iron: ramp('#14150f #2a2b26 #45473f #6a6d63 #979a8d #c9ccbc'), bronze: ramp('#1f1207 #4a2f12 #7d5522 #b18338 #dcb35c #fbe6a4') };
const KEYFACE = { red: ramp('#2c0d08 #48160d #641f12 #7f2c18 #9c3f22'), ember: ramp('#24100a #3b1a10 #532516 #6b331c #844425'), moss: ramp('#11170d #1c2714 #29371b #374823 #485c2c'), steel: ramp('#10151a #1a232b #26323c #34434e #455762'), mead: ramp('#1c1208 #30200e #463016 #5d411e #765528'), slate: ramp('#12130f #1e1f1a #2b2c26 #393a33 #4a4b42') };
const KEYSLASH = ramp('#a8431f #d8743a #ffb872 #ffe9c0'), KEYDUST = ramp('#4a5c30 #7d9553 #b9cc8c #ecf3cf');
/* обод: валик со светом слева сверху; поле утоплено: под верхней кромкой тень, у нижней отсвет */
function medal(n, o = {}) {
  const b = new Buf(n, n + 2), M = KEYMETAL[o.metal || 'iron'], F = KEYFACE[o.face || 'slate'], c = n / 2, R = c - 1, rw = o.rw || 4;
  for (let y = 0; y < n + 2; y++) for (let x = 0; x < n; x++) {
    const dx = x + .5 - c, dy = y + .5 - c, d = Math.hypot(dx, dy), i = y * n + x; if (d > c) { if (Math.hypot(dx, dy - 2) <= c) b.d[i] = rgb(5, 6, 4, 150); continue; }
    if (d > R) { b.d[i] = INK; continue; } const L = (dx * -.56 + dy * -.83) / (d || 1);
    if (d > R - rw) { const t = (d - (R - rw)) / rw * 2 - 1, v = L * t * .95 + Math.sqrt(Math.max(0, 1 - t * t)) * .42 + .28; b.d[i] = M[clamp(v * 5 | 0, 0, 5)]; continue; }
    if (d > R - rw - 1) { b.d[i] = INK; continue; }
    const e = R - rw - 1 - d; b.d[i] = F[clamp(Math.round(2 + (e < 2.2 && L > .25 ? -1.4 : 0) + (e < 1.6 && L < -.35 ? .9 : 0) + (fbm(x / 9, y / 7, n + (o.seed | 0), 2) - .5) * 1.3), 0, 4)];
  }
  const rv = o.studs ?? 4; for (let i = 0; i < rv; i++) { const a = (45 + i * 360 / rv) * RAD, x = c + Math.cos(a) * (R - rw / 2 + .2), y = c + Math.sin(a) * (R - rw / 2 + .2); b.ellipse(x, y, 2.6, 2.6, INK); b.ellipse(x, y, 1.7, 1.7, M[3]); b.set(x - .6, y - .8, M[5]); b.set(x + .5, y + .8, M[1]); }
  return b;
}
/* дуга движения вокруг середины бляхи: к голове толще, хвост сходит на нет */
function sweep(b, c, r0, r1, a0, a1, C, pw = .8) {
  const lo = Math.min(a0, a1), hi = Math.max(a0, a1); for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const dx = x + .5 - c, dy = y + .5 - c, r = Math.hypot(dx, dy); if (r > r1 || r < r0) continue; let q = Math.atan2(dy, dx) / RAD; while (q < lo) q += 360; while (q > lo + 360) q -= 360; if (q > hi) continue; const u = (q - a0) / (a1 - a0), w = (r1 - r0) * Math.pow(u, pw), m = r1 - (r1 - r0) * .36 * (1 - u); if (r < m - w || r > m) continue; const v = (r - m + w) / Math.max(1, w); b.set(x, y, C[u < .26 ? 0 : u < .5 ? 1 : v > .62 ? 3 : v > .28 ? 2 : 1]); }
  return b;
}
/* вспышка удара: шесть толстых лучей и белая середина */
function starOf(b, cx, cy, R, C, turn = 0) { for (const [k, c] of [[1, C[1]], [.68, C[2]], [.4, C[3]]]) { const p = []; for (let i = 0; i < 12; i++) { const a = (i * 30 + turn) * RAD, r = (i & 1 ? R * .46 : i % 4 ? R * .82 : R) * k; p.push(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } b.poly(p, c); } }

/* ---------- удары: оружие из руки героя ---------- */
/* во сколько раз крупнее, чем в руке, и какая доля длины приходится на середину бляхи */
const KEYARM = { sword: [1.5, .5], axe: [1.2, .62], spear: [1.2, .76], brand: [1.42, .5], hatchet: [1.6, .56], seax: [1.78, .5], great: [1.04, .54], flail: [1.3, .5], maul: [.98, .68], saw: [.92, .52], sawShut: [1.24, .56], bolt: [1.02, .7], anchor: [.86, .66] };
function armAt(n, id, ang, k = 1, ox = 0, oy = 0) { const w = WEAPON[id], [k0, mid] = KEYARM[id] || [1, .5], K = k0 * k, d = (w.b.w * mid - w.px) * K, a = ang * RAD, q = new Buf(n, n + 2); spin(q, w.b, n / 2 + ox - Math.cos(a) * d, n / 2 + oy - Math.sin(a) * d, w.px, w.py, a, K); return q; }
/* рукоять уходит под обод, а остриё ложится поверх него */
function hafted(q, ang) { const n = q.w, c = n / 2, a = ang * RAD, ca = Math.cos(a), sa = Math.sin(a); q.map((v, x, y) => { const dx = x + .5 - c, dy = y + .5 - c; return Math.hypot(dx, dy) < (dx * ca + dy * sa < 0 ? c - 6 : c + 1) ? v : 0; }); return q.outline(INK); }
function flyBall(b, x, y, bx, by, k) { const m = HUE.iron, mx = (x + bx) / 2 + (by - y) * .22, my = (y + by) / 2 - (bx - x) * .3 - 2, n = 5; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t, X = u * u * x + 2 * u * t * mx + t * t * bx, Y = u * u * y + 2 * u * t * my + t * t * by; b.ellipse(X, Y, 1.7, 1.7, m[i & 1 ? 2 : 4]); b.set(X, Y, m[0]); } flailBall(b, bx, by, k, Math.atan2(by - my, bx - mx)); }
function lightKey(id) {
  const n = 62, M = medal(n, { metal: 'bronze', face: 'red' }), s = new Buf(n, n + 2); if (ARMPIC[id]) { ARMPIC[id](s, n); M.blit(s.outline(INK), 0, 0); return M; }
  if (id === 'spear' || id === 'bolt') { for (const [o, l, d] of [[-8, 17, 0], [8, 17, 0], [13, 9, 4]]) for (let i = 0; i < l; i++) { const q = Math.SQRT1_2, x = 28 - (6 - i - d) * q + o * q, y = 34 + (6 - i - d) * q + o * q; s.rect(x, y, 2, 1, KEYSLASH[i > l - 5 ? 3 : i > l * .45 ? 2 : i > l * .2 ? 1 : 0]); } } else sweep(s, 31, 14, 23.4, 168, 309, KEYSLASH);
  M.blit(s, 0, 0); if (id === 'hatchet') { const q = armAt(n, id, -62, 1, 7, 1), v = new Buf(n, n + 2); v.d.set(q.d); v.mirror(31); M.blit(v.outline(INK), 0, 0); M.blit(q.outline(INK), 0, 0); return M; }
  const q = armAt(n, id, -45, 1, id === 'flail' ? -7 : 0, id === 'flail' ? 7 : 0); if (id === 'flail') flyBall(q, 34.5, 27.5, 43.5, 33, 1.2); M.blit(hafted(q, -45), 0, 0); return M;
}
function heavyKey(id) {
  const n = 50, M = medal(n, { face: 'ember' }), s = new Buf(n, n + 2), A = 45, fl = id === 'flail'; sweep(s, 25, 10, 18.4, -112, 26, KEYSLASH); M.blit(s, 0, 0); const st = new Buf(n, n + 2); starOf(st, 34, 34, 11, KEYSLASH, 15); M.blit(st.outline(INK), 0, 0);
  const q = armAt(n, id, A, fl ? .84 : id === 'hatchet' ? .86 : .8, fl ? -9 : -4.4, fl ? -9 : -4.4); if (fl) flyBall(q, 23, 23, 31.5, 31.5, 1); M.blit(hafted(q, A), 0, 0); if (!fl) { M.ellipse(35, 35, 2.8, 2.8, KEYSLASH[3]); M.ellipse(35, 35, 1.4, 1.4, hex('#ffffff')); } return M;
}

/* ---------- кувырок: герой катится клубком, гребень шлема летит дугой ---------- */
function pen(b, cx, cy, k, rot) {
  const c = Math.cos(rot * RAD) * k, s = Math.sin(rot * RAD) * k, at = (x, y) => [cx + x * c - y * s, cy + x * s + y * c], P = (a, q) => { const o = []; for (let i = 0; i < a.length; i += 2) o.push(...at(a[i], a[i + 1])); b.poly(o, q); };
  return { at, P, oval: (x, y, rx, ry, q, a = 0) => { const ca = Math.cos(a), sa = Math.sin(a), p = []; for (let i = 0; i < 26; i++) { const t = i / 26 * TAU, u = Math.cos(t) * rx, v = Math.sin(t) * ry; p.push(x + u * ca - v * sa, y + u * sa + v * ca); } P(p, q); }, cap: (x0, y0, r0, x1, y1, r1, q) => { const a = at(x0, y0), e = at(x1, y1); b.capsule(a[0], a[1], r0 * k, e[0], e[1], r1 * k, q); },
    ring: (r0, r1, a0, a1, f) => { const m = r1 * k + 1; for (let y = Math.floor(cy - m); y <= cy + m; y++) for (let x = Math.floor(cx - m); x <= cx + m; x++) { const dx = (x + .5 - cx) / k, dy = (y + .5 - cy) / k, r = Math.hypot(dx, dy); if (r < r0 || r > r1) continue; let q = Math.atan2(dy, dx) / RAD - rot; while (q < a0) q += 360; while (q > a0 + 360) q -= 360; if (q > a1) continue; const v = f((q - a0) / (a1 - a0), (r - r0) / (r1 - r0), r); if (v) b.set(x, y, v); } } };
}
const TUMBLE = { gold: ramp('#5a3a14 #8a6424 #b98a38 #dcb45a #f3dc92'), blue: ramp('#0f1638 #18235a #24347a #35499c'), crest: ramp('#5c0f0d #9a1a17 #c8302a #e8604a'), hose: ramp('#2c241c #463a2d #64543f #7f6c50'), boot: ramp('#1c100a #331d11 #4f2f1b #6d4627'), skin: ramp('#a3643f #d99a6c #efbd90'), arm: ramp('#3d2811 #6b4a1e #93692c') };
function tumbler(b, cx, cy, k, rot) {
  const { P, oval, cap, ring } = pen(b, cx, cy, k, rot), T = TUMBLE;
  ring(10, 20, 196, 318, (u, v, r) => { const mid = 14 + (1 - u) * 2, h = 2.6 * Math.pow(Math.min(1, u * 1.5 + .06), .7) * (u > .94 ? .7 : 1), d = r - mid; return Math.abs(d) < h ? T.crest[d > h * .4 ? 3 : d > -h * .35 ? 2 : 1] : 0; });
  oval(-1, 0, 11.6, 11.6, T.blue[1]); ring(5, 11.6, 140, 300, (u, v) => T.blue[v > .8 ? 3 : v > .42 ? 2 : 1]); for (const a of [170, 200, 230, 258]) cap(Math.cos(a * RAD) * 7.4, Math.sin(a * RAD) * 7.4, .45, Math.cos((a - 6) * RAD) * 11, Math.sin((a - 6) * RAD) * 11, .45, T.blue[0]);
  cap(-5.2, 6.4, 4.2, 5.6, 5.2, 3.6, T.hose[1]); cap(-5.4, 5.6, 3.2, 5, 4.4, 2.5, T.hose[2]); cap(6, 6, 3, 1.6, 10.4, 2.4, T.hose[1]); cap(2.8, 10, 2.6, .8, 11.4, 2.5, T.boot[2]); P([-2.4, 9.4, 3.4, 12, 2.6, 14.6, -4, 13.6], T.boot[1]); P([-2.4, 9.4, 3.4, 12, 3, 13, -3, 10.8], T.boot[3]);
  cap(-.4, -4, 3.2, 3.6, 1.4, 2.7, T.arm[1]); cap(-.6, -4.8, 2, 3, .4, 1.6, T.arm[2]); cap(3.6, 1.6, 2.6, 7.4, 6, 2.1, T.arm[1]); P([5.6, 4.6, 9.4, 4.6, 9.4, 8.6, 5.6, 8.6], T.skin[1]); P([5.6, 4.6, 9.4, 4.6, 9.4, 5.6, 5.6, 5.6], T.skin[2]);
  const A = 30 * RAD, h = (a, c) => { const o = []; for (let i = 0; i < a.length; i += 2) o.push(6.4 + a[i] * Math.cos(A) - a[i + 1] * Math.sin(A), -5 + a[i] * Math.sin(A) + a[i + 1] * Math.cos(A)); P(o, c); }, g = T.gold;
  h([-6.2, 0, -5.6, -3.6, -3.4, -6.2, 0, -7, 3.4, -6.2, 5.6, -3.6, 6.2, 0, 6, 5, -4, 5.6, -6, 3.6], g[2]); h([-1, -7, 3.4, -6.2, 5.6, -3.6, 6.2, -.6, 1, -.6], g[3]); h([1, -6.4, 3.6, -5.4, 4.8, -3.4, 2, -3.4], g[4]); h([-6.2, 0, -5.6, -3.6, -3.4, -6.2, -3, -.4], g[1]);
  h([-.4, -.6, 6.4, -.6, 6.2, 5.2, -.4, 5.4], T.skin[1]); h([-5.8, .6, .4, .6, .2, 6, -3.6, 6.2, -5.6, 4], g[1]); h([-6.4, -1.4, 6.6, -1.4, 6.6, .4, -6.4, .4], g[0]); h([-6.4, -1.4, 6.6, -1.4, 6.6, -.6, -6.4, -.6], g[4]); h([.2, .4, 6.6, .4, 6.6, 3.8, .2, 3.8], INK); h([.8, .9, 3, .9, 3, 3.4, .8, 3.4], CREAM); h([4.2, .9, 6.4, .9, 6.4, 3.4, 4.2, 3.4], CREAM);
}
const rollBed = () => { const n = 50, M = medal(n, { face: 'moss' }), s = new Buf(n, n + 2); sweep(s, 25, 14.6, 18.2, 52, 208, KEYDUST, .6); sweep(s, 25, 15.6, 18.2, 292, 402, KEYDUST, .6); M.blit(s, 0, 0); return M; };
function rollKey() { const n = 50, M = rollBed(), t = new Buf(n, n + 2); tumbler(t, 25.4, 25.4, .95, 35); M.blit(t.outline(INK), 0, 0); return M; }

/* ---------- рог: круглое тело вдоль кривой, бронзовые обручи, резной поясок, мёд в устье ---------- */
const HORNART = { bone: ramp('#3a2a1c #6d5738 #a48d60 #d3c08e #efe3bb #fffbe6'), bronze: ramp('#2c1a08 #6a4518 #a8762c #dcae4e #ffe79a'), copper: ramp('#34130a #7a3218 #b8582c #e88a4c #ffc79a'), mead: ramp('#7a4a10 #c98a1e #ffc247 #fff0b0') };
function bigHorn(b, cx, cy, k, o = {}) {
  const Q = [[8.6, -8.8], [10.4, 5.4], [-3.4, 12.4], [-12.2, 1.4]], at = t => { const u = 1 - t, a = u * u * u, c = 3 * u * u * t, d = 3 * u * t * t, e = t * t * t; return [Q[0][0] * a + Q[1][0] * c + Q[2][0] * d + Q[3][0] * e, Q[0][1] * a + Q[1][1] * c + Q[2][1] * d + Q[3][1] * e]; }, M = o.copper ? HORNART.copper : HORNART.bronze, I = HORNART.bone, N = 90; let run = 0;
  const S = Array.from({ length: N + 1 }, (_, i) => { const t = i / N, [x, y] = at(t), [x2, y2] = at(Math.min(1, t + .01)), [x1, y1] = at(Math.max(0, t - .01)), l = Math.hypot(x2 - x1, y2 - y1) || 1; if (i) { const p = at((i - 1) / N); run += Math.hypot(x - p[0], y - p[1]); } return [x, y, (x2 - x1) / l, (y2 - y1) / l, 6.4 * Math.pow(1 - t, .82) + 1, t, run]; }), hoop = t => t < .12 || t > .53 && t < .6 || t > .93;
  for (let Y = 0; Y < b.h; Y++) for (let X = 0; X < b.w; X++) { const x = (X + .5 - cx) / k, y = (Y + .5 - cy) / k; let s = null, bd = 1e9; for (const q of S) { const d = Math.hypot(x - q[0], y - q[1]) - q[4]; if (d < bd) { bd = d; s = q; } } const [sx, sy, tx, ty, r, t, l] = s, B = hoop(t), rr = r + (B ? .5 : 0), dx = x - sx, dy = y - sy, al = dx * tx + dy * ty; if (Math.hypot(dx, dy) > rr || t === 0 && al < 0 || t === 1 && al > .6) continue;
    const w = dx * -ty + dy * tx, v = clamp(w / rr, -1, 1), L = -ty * v * -.55 + tx * v * -.7 + Math.sqrt(1 - v * v) * .5; let c = B ? M[clamp((L * .62 + .42) * 5, 0, 4) | 0] : I[clamp((L * .62 + .5) * 5.4 - Math.max(0, t - .55) * 3.2, 0, 5) | 0]; if (B && t > .1 && t < .12 || t > .53 && t < .545) c = M[0];
    if (!B && t > .17 && t < .5) { const u = (l + al * .6 - 4.4) * k, h = 3.4 * k * .8, p = 5.2, e = Math.abs(((u % p) + p) % p - p / 2) / (p / 2) + Math.abs(w * k) / h; if (u < p * 2 && u > 0 && Math.abs(e - 1) < .24) c = I[1]; else if (u >= p * 2 + .6 && u < p * 2 + 1.7) c = I[2]; } b.set(X, Y, c); }
  /* устье: край, тёмная щель, поверхность мёда */
  const [mx, my, tx, ty, r] = S[0], X0 = cx + mx * k, Y0 = cy + my * k, ux = -ty, uy = tx, A = (r + 1.2) * k, H = 3.1 * k; for (let Y = Math.floor(Y0 - A); Y <= Y0 + A; Y++) for (let X = Math.floor(X0 - A); X <= X0 + A; X++) { const dx = X + .5 - X0, dy = Y + .5 - Y0, u = (dx * ux + dy * uy) / A, v = (dx * tx + dy * ty) / H, e = Math.hypot(u, v); if (e > 1) continue; const f = Math.hypot((dx * ux + dy * uy) / (A - 1.7), (dx * tx + dy * ty + .1) / (H - 1.25)); b.set(X, Y, f > 1 ? M[v < -.1 ? 4 : u * ux < -.3 ? 4 : v > .55 ? 2 : 3] : !o.fill ? f > .1 && v > .25 ? hex('#2b1c10') : INK : v < -.12 ? INK : HORNART.mead[u * ux < -.15 && v < .28 ? 3 : v > .42 ? 1 : 2]); }
  { const [x, y] = S[N], q = 1.9 * k; b.ellipse(cx + (x - .7) * k, cy + (y - .6) * k, q, q, M[2]); b.ellipse(cx + (x - 1) * k, cy + (y - 1) * k, q * .6, q * .6, M[4]); }
}
const ASHEN = ramp('#26261f #35352c #46463b #57574a');
/* рог лепится один раз, потом только поворачивается */
const _figs = {}; function hornFig(full, copper) { const k = (full ? 1 : 0) + (copper ? 2 : 0); if (!_figs[k]) bigHorn(_figs[k] = new Buf(50, 52), 25.6, 24.4, 1.12, { fill: full, copper }); return _figs[k]; }
function hornKey(full, copper) { const n = 50, M = medal(n, { face: full ? 'mead' : 'slate' }), t = new Buf(n, n + 2); t.d.set(hornFig(full, copper).d); t.outline(INK); if (!full) t.map(c => c === INK ? c : ASHEN[clamp(((c & 255) * .3 + (c >> 8 & 255) * .55 + (c >> 16 & 255) * .15) / 62 | 0, 0, 3)]); M.blit(t, 0, 0); return M; }

/* ---------- щит, припас, торба, пауза ---------- */
const domeAt = (dx, dy, R, A, lo = 0, hi = A.length - 1) => { const u = dx / R, v = dy / R, q = u * -.5 + v * -.74 + Math.sqrt(Math.max(0, 1 - u * u - v * v)) * .46; return A[clamp(Math.floor((q + .42) * A.length * .72), lo, hi)]; };
const hoopAt = (dx, dy, r0, r1, A) => { const d = Math.hypot(dx, dy), t = (d - r0) / (r1 - r0) * 2 - 1, v = (dx * -.56 + dy * -.83) / (d || 1) * t * .95 + Math.sqrt(Math.max(0, 1 - t * t)) * .42 + .28; return A[clamp(v * (A.length - 1) | 0, 0, A.length - 1)]; };
const SHIELDART = { steel: ramp('#20282c #39464d #5f6f76 #8b989b #b9c4c2 #e4e8dc'), slate: ramp('#2a3742 #394a56 #4d606d #64798a #7f95a3'), hide: ramp('#3a200f #5f361a #85502a #a96f3d #c98f58'), red: ramp('#3c0d0b #5e1512 #821f1a #a42c24 #c44537') };
/* щиты крупно: те же цвета и та же ковка, что на руке у героя */
function bigShield(b, c, kind) {
  const S = SHIELDART, R = kind === 'buckler' ? 12.6 : 15.6, rw = kind === 'buckler' ? 2.2 : 2.8, A = kind === 'buckler' ? S.hide : kind === 'spike' ? S.red : S.slate, boss = kind === 'buckler' ? 5.6 : kind === 'spike' ? 4.4 : 4.8;
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const dx = x + .5 - c, dy = y + .5 - c, d = Math.hypot(dx, dy); if (d > R) continue; let q; if (d > R - rw) q = hoopAt(dx, dy, R - rw, R, S.steel); else if (d > R - rw - .9) q = S.steel[0]; else { q = domeAt(dx, dy, R * 1.12, A);
      if (kind === 'round') { const u = dx + dy * .08; if (Math.abs(u) < .5 || Math.abs(Math.abs(u) - 6.4) < .5) q = A[0]; else if (u > .5 && u < 1.5) q = mix(q, A[4], .3); } if (kind === 'spike') { const X = Math.abs(dx), Y = Math.abs(dy); if (X < 2.2 || Y < 2.2) q = X < 1.4 || Y < 1.4 ? S.steel[(X < 1.4 ? dx : dy) < -.4 ? 4 : 3] : S.steel[0]; else if (Math.abs(d - 9.4) < 1) q = S.steel[2]; } if (kind === 'buckler' && Math.abs(d - 8.4) < .5 && (Math.atan2(dy, dx) / TAU * 26 + 26) % 1 < .55) q = hex('#e8d08a'); }
    if (d < boss + 1) q = d > boss ? INK : domeAt(dx, dy, boss, S.steel, 1); b.set(x, y, q); }
  const stud = (a, r) => { const x = Math.round(c + Math.cos(a * RAD) * r) - 1, y = Math.round(c + Math.sin(a * RAD) * r) - 1; b.rect(x, y, 2, 2, S.steel[1]); b.set(x, y, S.steel[5]); }; if (kind === 'round') for (let i = 0; i < 8; i++) stud(22.5 + i * 45, 10.6); if (kind === 'spike') for (let i = 0; i < 4; i++) stud(i * 90, 10.4);
  if (kind === 'spike') { b.poly([c - 5, c + 2.4, c - 3.2, c - 9.4, c + 5, c + 1.4, c + .6, c + 5.4], INK); b.poly([c - 4, c + 1.8, c - 2.8, c - 8, c + 4, c + 1, c + .4, c + 4.4], S.steel[3]); b.poly([c - 4, c + 1.8, c - 2.8, c - 8, c - .4, c + 3.6], S.steel[5]); b.poly([c + 4, c + 1, c - 2.8, c - 8, c + 1.4, c + 3.6], S.steel[2]); }
}
function blockKey() {
  const n = 50, M = medal(n, { face: 'steel' }), t = new Buf(n, n + 2); if (arm().off) { const q = new Buf(n, n + 2), w = armAt(n, arm().northSteel ? arm().look : 'hatchet', -58, .84, 5.5, 1); q.d.set(w.d); q.mirror(25); M.blit(q.outline(INK), 0, 0); M.blit(w.outline(INK), 0, 0); return M; }
  const s = BAG.on.shield === 'crossbow' ? 'round' : BAG.on.shield; if (['round', 'buckler', 'spike'].includes(s)) bigShield(t, 25, s); else drawShield(t, 25, 24.6, 14, .97, dressed({ ...BAG.on })); M.blit(t.outline(INK), 0, 0); return M;
}
function bagKey() {
  const n = 36, M = medal(n, { rw: 3 }), b = new Buf(n, n + 2), c = ramp('#2e1b0f #4f3119 #7d5229 #a9743f #cf9d5e'), T = hex('#e8d08a');
  b.poly([12.4, 15, 8.8, 19, 8.2, 24, 11, 28, 25, 28, 27.8, 24, 27.2, 19, 23.6, 15], (x, y) => { const u = (x + .5 - 18) / 9.6, v = (y + .5 - 15) / 13; return c[u > .62 || v > .84 ? 1 : u < -.3 && v < .55 ? 4 : v > .6 || u > .2 ? 2 : 3]; });
  b.poly([13.2, 14, 9.8, 7.6, 14, 9.4, 18, 7, 22, 9.4, 26.2, 7.6, 22.8, 14], (x, y) => c[y < 10 && x < 20 ? 4 : x > 20 ? 2 : 3]); b.path([15, 10, 15, 13], c[1]); b.path([20, 10, 20, 13], c[1]); b.rect(12, 13, 12, 3, c[0]); b.rect(12, 13, 12, 2, T); b.rect(12, 14, 12, 1, hex('#a88a45'));
  b.path([22, 15, 25, 19, 24, 22], T); b.path([21, 15, 21, 19], T); b.rect(23, 22, 2, 2, HORNART.bronze[3]); b.rect(20, 19, 2, 2, HORNART.bronze[3]); b.path([14, 19, 14, 25], c[0]); b.path([14, 19, 17, 22, 14, 25], c[0]); M.blit(b.outline(INK), 0, 0); return M;
}
function pauseKey() { const n = 36, M = medal(n, { rw: 3 }), b = new Buf(n, n + 2), I = HORNART.bone; for (const x of [12, 20]) { b.rect(x, 11, 4, 14, I[4]); b.rect(x, 11, 1, 14, I[5]); b.rect(x + 3, 11, 1, 14, I[3]); b.rect(x, 24, 4, 1, I[2]); } M.blit(b.outline(INK), 0, 0); return M; }
const itemKey = () => medal(42, { rw: 3.4 });

/* ---------- джойстик: обруч с насечками и щитовая шишка под пальцем ---------- */
function ringKey(lit) {
  const n = 84, b = new Buf(n, n), c = n / 2, M = KEYMETAL.iron, chev = (a, col, s) => { const q = a * RAD, X = c + Math.cos(q) * 31, Y = c + Math.sin(q) * 31, p = (u, v) => [X + Math.cos(q) * u - Math.sin(q) * v, Y + Math.sin(q) * u + Math.cos(q) * v]; b.poly([...p(3.6, 0), ...p(-2.4, -s), ...p(-4.4, -s + 2.4), ...p(-.6, 0), ...p(-4.4, s - 2.4), ...p(-2.4, s)], col); };
  if (lit !== undefined) { chev(lit, KEYSLASH[2], lit % 180 ? 5 : 6.4); return b; }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = x + .5 - c, dy = y + .5 - c, d = Math.hypot(dx, dy), i = y * n + x, L = (dx * -.56 + dy * -.83) / (d || 1); if (d > c - .5) continue; if (d > c - 1.5) { b.d[i] = INK; continue; } if (d > c - 4.6) { const t = (d - (c - 4.6)) / 3.1 * 2 - 1, v = L * t * .95 + Math.sqrt(Math.max(0, 1 - t * t)) * .42 + .24; b.d[i] = M[clamp(v * 5 | 0, 0, 4)]; continue; } if (d > c - 5.6) { b.d[i] = INK; continue; } b.d[i] = rgb(16, 17, 12, d > c - 8 && L > .2 ? 214 : d > 24 ? 176 : 150); if (Math.abs(d - 23.4) < .5) b.d[i] = rgb(74, 76, 66, 200); }
  for (const a of [0, 180]) { chev(a, INK, 7.4); chev(a, M[3], 6.4); } for (const a of [-90, 90]) { chev(a, INK, 6); chev(a, M[2], 5); }
  for (const a of [45, 135, 225, 315]) { const x = c + Math.cos(a * RAD) * (c - 3), y = c + Math.sin(a * RAD) * (c - 3); b.ellipse(x, y, 3.2, 3.2, INK); b.ellipse(x, y, 2.2, 2.2, KEYMETAL.bronze[3]); b.set(x - .8, y - 1, KEYMETAL.bronze[5]); b.set(x + .7, y + .9, KEYMETAL.bronze[1]); }
  return b;
}
function knobKey() {
  const n = 42, b = medal(n, { studs: 0, rw: 4 }), c = n / 2, M = KEYMETAL.bronze, F = ramp('#1a1b16 #2d2e28 #45473f #5f6259 #7d8176 #a5a99b'), dome = (dx, dy, R, A, lo, hi) => { const u = dx / R, v = dy / R, q = u * -.5 + v * -.74 + Math.sqrt(Math.max(0, 1 - u * u - v * v)) * .46; return A[clamp(Math.floor((q + .42) * A.length * .72), lo, hi)]; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = x + .5 - c, dy = y + .5 - c, d = Math.hypot(dx, dy), i = y * n + x; if (d < 15) b.d[i] = dome(dx, dy, 15, F, 0, 5); if (d < 7) b.d[i] = d > 6 ? INK : dome(dx, dy, 6, M, 1, 5); }
  for (let i = 0; i < 6; i++) { const a = (i * 60 + 30) * RAD, x = Math.round(c + Math.cos(a) * 10.8) - 1, y = Math.round(c + Math.sin(a) * 10.8) - 1; b.rect(x, y, 3, 3, F[0]); b.rect(x, y, 2, 2, F[4]); b.set(x, y, KEYMETAL.iron[5]); } return b;
}
/* свет в желобке под ободом: загорается под пальцем и гаснет сам; часть круга — запас */
const KEYGLOW = { light: ramp('#ff9a4a #ffe2ae'), heavy: ramp('#ffb04a #fff0c0'), roll: ramp('#a9d65a #eaffb8'), block: ramp('#7fc4e8 #e2f7ff'), heal: ramp('#ffc247 #fff3c0'), item: ramp('#ffc247 #fff3c0'), bag: ramp('#ffc247 #fff3c0'), pause: ramp('#ffc247 #fff3c0') };
function glowKey(n, C, rw = 4) { const b = new Buf(n, n + 2), c = n / 2, r = c - 1 - rw; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const d = Math.hypot(x + .5 - c, y + .5 - c); if (d > r || d < r - 9) continue; const e = r - d, q = C[0]; b.d[y * n + x] = e < 1.2 ? C[1] : e < 2.2 ? C[0] : rgb(q & 255, q >> 8 & 255, q >> 16 & 255, Math.max(0, 120 * (1 - (e - 2.2) / 6.8) ** 1.6 + ((x + y) & 1 ? 8 : 0))); } return b; }

/* ---------- на экран ---------- */
/* глотки — камешки в ободе рога */
const healBed = full => medal(50, { face: full ? 'mead' : 'slate' });
function healKey() { return sipPips(hornKey(P.flasks > 0, !!G.taken.banv)); }
/* янтарные капли по нижнему краю: сколько глотков осталось */
function sipPips(b) { const n = b.w, c = n / 2, m = flaskMax(), st = Math.min(15, 104 / m); for (let i = 0; i < m; i++) { const a = (90 + (m - 1) * st / 2 - i * st) * RAD, x = c + Math.cos(a) * (c - 3.2), y = c + Math.sin(a) * (c - 3.2), on = i < P.flasks; b.ellipse(x, y, 2.7, 2.7, INK); b.ellipse(x, y, 1.9, 1.9, on ? HORNART.mead[2] : hex('#2f2a1c')); if (on) { b.set(x - .8, y - 1, HORNART.mead[3]); b.set(x + .7, y + .8, HORNART.mead[1]); } } return b; }
function goodKey(id) { const b = itemKey(), q = new Buf(22, 22); if (ICON[id]) { ICON[id](q); const t = new Buf(b.w, b.h); t.blit(q, 10, 10); b.blit(t.outline(INK), 0, 0); } countSeat(b, 33, 34); return b; }
/* гнездо для числа: сколько осталось */
function countSeat(b, x, y, r = 8.2) { const M = KEYMETAL.iron; for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) { const d = Math.hypot(i, j) + 8.2 - r; if (d > 8.2) continue; b.set(x + i, y + j, d > 7.2 ? INK : d > 5.9 ? M[clamp(rn(3 - (i + j) * .28), 1, 5)] : d > 5 ? M[0] : KEYFACE.slate[clamp(rn(1 + (i + j) * .06), 0, 2)]); } }
const MEDALS = {};
function keyOn(el, id, b, rw = 4) { el.style.setProperty('--n', b.w); const base = b.canvas(), lit = glowKey(b.w, KEYGLOW[id], rw).canvas(); base.className = 'base'; lit.className = 'lit'; el.prepend(base, lit); MEDALS[id] = { el, base, was: '' }; }
/* перерисовать, только если изменилось то, что на ней */
function keyIs(id, key, draw, label) { const k = MEDALS[id]; if (k.was === key) return; k.was = key; draw().canvas(k.base); if (label) { k.el.setAttribute('aria-label', label); const s = k.el.querySelector('span'); if (s) s.textContent = label.split(' ')[0]; } }
function buildKeys() {
  for (const el of document.querySelectorAll('#btns [data-a]')) { const a = el.dataset.a; keyOn(el, a, a === 'light' ? lightKey('sword') : a === 'heavy' ? heavyKey('sword') : a === 'roll' ? rollKey() : medal(50)); }
  keyOn($('t-item'), 'item', itemKey(), 3.4); keyOn($('b-gear'), 'bag', bagKey(), 3); keyOn($('b-pause'), 'pause', pauseKey(), 3);
  $('ring').append(ringKey().canvas()); for (const [a, c] of [[0, 'r'], [180, 'l'], [-90, 'u'], [90, 'd']]) { const q = ringKey(a).canvas(); q.className = c; $('ring').append(q); } $('knob').append(knobKey().canvas());
}
/* пока герой катится, он катится и на бляхе; пока пьёт — рог наклоняется и капает мёдом */
const TURN3 = { bed: null, a: new Buf(50, 52), b: new Buf(50, 52), horn: null, roll: 0, sip: 0, side: 1 };
function stirKeys() {
  const T = TURN3, s = P.state; if (s === 'roll' || T.roll) {
    const u = s === 'roll' ? clamp(P.t / .44, 0, 1) : 1, on = s === 'roll' && u < 1; if (!T.bed) T.bed = rollBed(); if (on) T.side = P.face; T.a.clear(); tumbler(T.a, 25.4, 25.4, .95, 35 + 360 * smooth(u)); T.a.outline(INK); T.b.d.set(T.bed.d); T.b.blit(T.a, 0, 0, T.side < 0); T.b.canvas(MEDALS.roll.base); T.roll = on ? 1 : 0;
  }
  if (s === 'drink' || T.sip) {
    const t = P.t, on = s === 'drink' && t < .94, k = on ? smooth(clamp(t / .24, 0, 1)) * (1 - smooth(clamp((t - .7) / .24, 0, 1))) : 0, key = P.flasks + (G.taken.banv ? 'м' : ''); if (!on) { T.sip = 0; MEDALS.heal.was = ''; return; }
    if (!T.sip) { T.sip = 1; T.dry = healBed(true); T.horn = hornFig(true, !!G.taken.banv); } T.a.clear(); spin(T.a, T.horn, 25 - k, 25 - k * 3, 25, 25, k * 40 * RAD); T.a.outline(INK); T.b.d.set(T.dry.d); T.b.blit(T.a, 0, 0);
    if (k > .55) for (let i = 0; i < 3; i++) { const v = (t * 3.1 + i / 3) % 1; T.b.rect(rn(40 + i % 2 - v * 2), rn(29 + v * 11), 1, v < .3 ? 2 : 1, HORNART.mead[i ? 2 : 3]); } sipPips(T.b); T.b.canvas(MEDALS.heal.base); MEDALS.heal.was = key;
  }
}
/* подписи под кнопками видны, пока к кнопке не привыкли */
const CAPS = (() => { try { return JSON.parse(localStorage.getItem('chertog-caps')) || {}; } catch (e) { return {}; } })();
function keyKnown(a, add = 1) { if (add) { if ((CAPS[a] | 0) > 3) return; CAPS[a] = (CAPS[a] | 0) + 1; try { localStorage.setItem('chertog-caps', JSON.stringify(CAPS)); } catch (e) {} } MEDALS[a].el.classList.toggle('known', (CAPS[a] | 0) > 3); }
/* прыжок и спуск мигают на обруче джойстика */
let _nudge = 0; function nudge(d) { const r = $('ring'); r.dataset.v = d; clearTimeout(_nudge); _nudge = setTimeout(() => { r.dataset.v = ''; }, 200); }
let _tired = false, _way = '', _hot = false, _artUp = false, _killUp = false;
function syncKeys() {
  const kill = killNow(); const held = arm().stake || BAG.arm, hand = arm().key || held; /* копьё улетело: на «Ударе» ладонь, на «Сильном» само копьё */ keyIs('light', kill ? 'kill' : hand, () => kill ? killKey() : lightKey(hand), kill ? 'Добить' : 'Удар'); if (kill !== _killUp) { _killUp = kill; MEDALS.light.el.classList.toggle('art', kill); } const up = artUpNow(), art = artId(); keyIs('heavy', up ? 'art' + art : held, () => up ? artKey(art) : heavyKey(held), up ? 'Приём' : 'Сильный удар'); if (up !== _artUp) { _artUp = up; MEDALS.heavy.el.classList.toggle('art', up); } const A = arm(); if (gunOn()) keyIs('block', xbKeyId(), xbKey, 'Выстрел'); else keyIs('block', A.off ? BAG.arm : 'щ' + BAG.on.shield, blockKey, A.off ? 'Защита' : 'Щит');
  keyIs('heal', P.flasks + '/' + flaskMax() + (G.taken.banv ? 'м' : ''), healKey); const tired = P.st <= 0; if (tired !== _tired) { _tired = tired; for (const a of ['light', 'heavy', 'roll']) MEDALS[a].el.classList.toggle('no', tired); }
  const hot = P.might >= 1; if (hot !== _hot) { _hot = hot; MEDALS.heavy.el.classList.toggle('hot', hot); }
  stirKeys(); const way = I.stick > .1 ? 'r' : I.stick < -.1 ? 'l' : ''; if (way !== _way) { _way = way; $('ring').dataset.h = way; }
  $('b-gear').classList.toggle('new', fresh.size > 0); const k = BAG.quick, n = k ? BAG.goods[k] : 0, b = $('t-item'); if (b.hidden !== !n) b.hidden = !n; if (!n) return; keyIs('item', k, () => goodKey(k)); if (MEDALS.item.n !== k + n) { MEDALS.item.n = k + n; b.setAttribute('aria-label', `${GOODS[k].name}, ${n}. Держи, чтобы сменить`); $('t-count').textContent = n; }
}

/* ---------- плашки: кнопки меню, вкладки, рамка окон ---------- */
/* кованый край со срезанными углами и заклёпками; середина ровная, чтобы тянуться под любую надпись */
function plaqueArt(metal, face, o = {}) {
  const n = o.n || 24, cut = o.cut ?? 3, rw = o.rw || 2, b = new Buf(n, n + 2), M = KEYMETAL[metal], F = KEYFACE[face], q = n - 1;
  for (let y = 0; y < n + 2; y++) for (let x = 0; x < n; x++) {
    const shape = Y => Math.min(x, Y, q - x, q - Y, Math.min(x + Y, q - x + Y, x + q - Y, q - x + q - Y) - cut), e = shape(y), i = y * n + x; if (e < 0) { if (y > 2 && shape(y - 2) >= 0) b.d[i] = rgb(5, 6, 4, 150); continue; } if (!e) { b.d[i] = INK; continue; }
    const lit = Math.min(y, x) <= Math.min(q - y, q - x), side = lit ? y <= x ? 1 : .55 : q - y <= q - x ? -1 : -.55; if (e <= rw) { const t = rw > 1 ? (e - 1) / (rw - 1) : 0; b.d[i] = M[clamp(Math.round(2.9 + side * (1.7 - t * 2.6)), 1, 5)]; continue; }
    if (e === rw + 1) { b.d[i] = INK; continue; } b.d[i] = e === rw + 2 && side === 1 ? F[1] : e === rw + 2 && side === -1 ? F[3] : F[2];
  }
  if (o.studs !== false) for (const x of [rw + 1.4, n - rw - 1.4]) for (const y of [rw + 1.4, n - rw - 1.4]) { b.ellipse(x, y, 2.5, 2.5, INK); b.ellipse(x, y, 1.7, 1.7, M[3]); b.set(x - .6, y - .8, M[5]); b.set(x + .6, y + .7, M[1]); }
  return b;
}
/* край окна: каменный брус в кованой оковке, в борозде витой шнур, по углам бронзовые бляшки */
function edgeArt() {
  const n = 38, b = new Buf(n, n), q = n - 1, I = KEYMETAL.iron, B = KEYMETAL.bronze, s = PAL.stone, cord = [s[1], s[4], s[5], s[3]];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const e = Math.min(x, y, q - x, q - y), top = Math.min(y, x) <= Math.min(q - y, q - x), i = y * n + x; b.d[i] = e < 1 ? INK : e < 3 ? I[top ? e < 2 ? 4 : 2 : e < 2 ? 1 : 3] : e < 4 ? INK : e < 12 ? e === 4 ? s[top ? 0 : 2] : e === 11 ? s[top ? 2 : 0] : e === 5 || e === 10 ? hex('#12130f') : cord[((x + y) % 4 + 4) % 4] : e < 13 ? INK : 0; }
  for (const x of [7, n - 7]) for (const y of [7, n - 7]) { b.ellipse(x, y, 7, 7, INK); for (let Y = 0; Y < n; Y++) for (let X = 0; X < n; X++) { const dx = X + .5 - x, dy = Y + .5 - y, d = Math.hypot(dx, dy); if (d < 6) b.d[Y * n + X] = d > 3.7 ? hoopAt(dx, dy, 3.7, 6, B) : d > 2.8 ? INK : domeAt(dx, dy, 2.8, B, 1, 5); } }
  return b;
}
/* картинка сразу в точках экрана: браузеру нечего растягивать и размывать */
function dotted(b, z) { const c = document.createElement('canvas'); c.width = b.w * z; c.height = b.h * z; const g2 = c.getContext('2d'); g2.imageSmoothingEnabled = false; g2.drawImage(b.canvas(), 0, 0, c.width, c.height); return `url(${c.toDataURL()})`; }
const _slabs = new Map();
function buildSlabs() {
  const z = Math.max(1, Math.round(V.k * (window.devicePixelRatio || 1))), root = document.documentElement.style; if (_slabs.z === z) return; _slabs.z = z; for (const q of [6, 8, 10, 13]) root.setProperty('--s' + q, q * z);
  for (const [k, f] of [['slab', () => plaqueArt('iron', 'slate')], ['slab-main', () => plaqueArt('bronze', 'red')], ['slab-off', () => plaqueArt('iron', 'slate', { studs: false }).map(c => c === INK || c >>> 24 < 255 ? c : mix(c, hex('#1a1b16'), .62))], ['tab', () => plaqueArt('iron', 'slate', { studs: false, rw: 1, cut: 2, n: 18 })], ['tab-on', () => plaqueArt('bronze', 'red', { studs: false, rw: 1, cut: 2, n: 18 })], ['tab-off', () => plaqueArt('iron', 'slate', { studs: false, rw: 1, cut: 2, n: 18 }).map(c => c === INK || c >>> 24 < 255 ? c : mix(c, hex('#14150f'), .66))], ['frame', edgeArt]]) root.setProperty('--' + k, dotted(f(), z));
}

/* ---------- те же плашки и бляхи на холсте игры ---------- */
const _pc = { iron: KEYMETAL.iron.map(css), bronze: KEYMETAL.bronze.map(css), red: KEYFACE.red.map(css) };
/* кованая плашка со срезанными углами: подсказки, речь, карточки находок */
function plaque(x, y, w, h, m = 'iron', face = '#16170fF0') {
  const M = _pc[m]; g.fillStyle = '#0b0c0888'; g.fillRect(x + 2, y + h, w - 4, 1); g.fillStyle = '#0b0c08'; g.fillRect(x + 2, y, w - 4, 1); g.fillRect(x + 2, y + h - 1, w - 4, 1); g.fillRect(x, y + 2, 1, h - 4); g.fillRect(x + w - 1, y + 2, 1, h - 4); for (const [u, v] of [[1, 1], [w - 2, 1], [1, h - 2], [w - 2, h - 2]]) g.fillRect(x + u, y + v, 1, 1);
  g.fillStyle = face; g.fillRect(x + 2, y + 2, w - 4, h - 4); g.fillStyle = M[4]; g.fillRect(x + 2, y + 1, w - 4, 1); g.fillStyle = M[3]; g.fillRect(x + 1, y + 2, 1, h - 4); g.fillStyle = M[2]; g.fillRect(x + w - 2, y + 2, 1, h - 4); g.fillRect(x + 2, y + h - 2, w - 4, 1); g.fillStyle = M[5]; g.fillRect(x + 2, y + 1, Math.min(9, w >> 2), 1);
}
/* клавиша: красная накладка с бронзовым верхом; пустая — стрелка вверх на геймпаде */
function keycap(x, y, k) {
  const w = textWidth(k || 'W') + 7; g.fillStyle = '#0b0c08'; g.fillRect(x, y, w, 12); g.fillStyle = _pc.red[2]; g.fillRect(x + 1, y + 1, w - 2, 10); g.fillStyle = _pc.bronze[4]; g.fillRect(x + 1, y + 1, w - 2, 1); g.fillStyle = _pc.red[1]; g.fillRect(x + 1, y + 10, w - 2, 1);
  if (k) drawText(g, k, x + 4, y + 1, CREAM); else { g.fillStyle = css(CREAM); const m = x + (w >> 1); g.fillRect(m, y + 6, 1, 4); for (let i = 0; i < 3; i++) g.fillRect(m - i, y + 3 + i, i * 2 + 1, 1); } return w;
}
/* ячейки у левого нижнего края для клавиатуры и геймпада: оружие в руке и припас */
const _cells = new Map();
function cellArt(id, face) { const k = id + face; let c = _cells.get(k); if (!c) { c = medal(34, { face, rw: 3, seed: 5 }).canvas(); const q = c.getContext('2d'); q.drawImage(icon(id), 5, 5); if (GOODS[id] || id === 'shield:crossbow') { const s = new Buf(c.width, c.height); countSeat(s, 26, 28, 7.4); q.drawImage(s.canvas(), 0, 0); } _cells.set(k, c); } return c; }
let _cellLit = null;
function drawCells() {
  if (V.touch || !hasCells()) return; const y = V.h - 41, q = BAG.quick && BAG.goods[BAG.quick] > 0 ? BAG.quick : '', pop = G.t - (G.pickT || -9) < .16 ? 1 : 0; let x = 6; const up = artUpNow(), kill = killNow(); g.drawImage(kill ? artCell('kill') : up ? artCell(artId()) : cellArt(BAG.arm, 'red'), x, y);
  if (P.might >= 1 || up || kill) { g.globalAlpha = .55 + Math.sin(G.t * 4.2) * .4; g.drawImage(_cellLit = _cellLit || glowKey(34, KEYGLOW.heavy, 3).canvas(), x, y); g.globalAlpha = 1; } if (BAG.arms.length > 1) keycap(x - 1, y + 25, I.pad ? '↑' : 'G'); x += 38;
  if (gunOn()) { g.drawImage(cellArt('shield:crossbow', XB.dry > 0 ? 'red' : 'steel'), x, y - (XB.pop > .14 ? 1 : 0)); keycap(x - 1, y + 25, I.pad ? 'LB' : 'L'); drawText(g, XB.n, x + 27, y + 24 - (XB.pop > .14 ? 1 : 0), XB.n ? XB.pop > 0 ? XVEN[3] : CREAM : hex('#d0604a'), .5); x += 38; }
  if (q) { g.drawImage(cellArt(q, 'slate'), x, y - pop); keycap(x - 1, y + 25, I.pad ? 'Y' : 'R'); drawText(g, BAG.goods[q], x + 27, y - pop + 24, CREAM, .5); }
}
/* пламя у счёта углей: живое, чуть выше, когда углей прибыло */
const _fl = new Buf(11, 15), _flCv = document.createElement('canvas');
function drawPurse(ex, y, dt) {
  G.shown += (G.embers - G.shown) * .14; if (Math.abs(G.embers - G.shown) < .6) G.shown = G.embers; const s = String(Math.round(G.shown)), near = Math.abs(G.embers - G.shown) > 1; G.purse = clamp((G.purse || 0) + (near ? 5 : -1.6) * dt, 0, 1); const b = _fl.clear(), t = G.t, T = RUNELIT.str, k = 1 + G.purse * .22;
  for (let j = 0; j < 14; j++) for (let i = 0; i < 11; i++) { const v = (13.6 - j) / (11.4 * k), sway = Math.sin(t * 5.4 - j * .5) * .9 * v, w = v < .3 ? .9 + 3.2 * Math.sqrt(clamp((v - .02) / .26, 0, 1)) : 3.9 * (1.2 - v) + .6, d = Math.abs(i - 5 - sway) / w, h = 1.12 - d - Math.max(0, v - .72) * 1.5 + (vnoise(i / 2.2, (j + t * 15) / 2.6, 6) - .5) * .62 * (.4 + v); if (v > 1.05 || h < .16) continue; b.d[j * 11 + i] = T[clamp(rn(1.9 + h * 4.1 - v * 1.3 + G.purse * 1.6), 2, 7)]; }
  const left=Math.round(ex-textWidth(s)-14),alpha=g.globalAlpha;
  if(G.inBoss&&LAND.purseAlpha)g.globalAlpha*=LAND.purseAlpha(left,ex,y);
  b.outline(EDGE); drawText(g, s, ex, y, CREAM, 1); g.drawImage(b.canvas(_flCv),left,y-3);
  g.globalAlpha=alpha;
}
/* хвостик речи: от плашки к голове */
function tailTo(x, y) { g.fillStyle = '#16170f'; g.fillRect(x - 2, y - 2, 5, 2); g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y + 1, 1, 1); g.fillStyle = '#0b0c08'; for (let i = 0; i < 4; i++) { g.fillRect(x - 3 + i, y - 1 + i, 1, 1); g.fillRect(x + 3 - i, y - 1 + i, 1, 1); } }
/* жизнь врага над головой: та же борозда со светом, только маленькая */
const _bar3 = { hp: [5, 4, 2].map(i => css(RUNELIT.hp[i])), on: css(RUNELIT.hp[7]), chip: [5, 4, 2].map(i => css(RUNELIT.ember[i])) };
function foeBar(x, y, w, v, chip) {
  g.fillStyle = '#0b0c08'; g.fillRect(x - 1, y - 1, w + 2, 5); g.fillRect(x - 2, y, 1, 3); g.fillRect(x + w + 1, y, 1, 3); const n = v > 0 ? Math.max(1, Math.round(w * v)) : 0, c = Math.round(w * chip); for (let i = 0; i < 3; i++) { if (c > n) { g.fillStyle = _bar3.chip[i]; g.fillRect(x + n, y + i, c - n, 1); } if (n) { g.fillStyle = _bar3.hp[i]; g.fillRect(x, y + i, n, 1); } } if (n && n < w) { g.fillStyle = _bar3.on; g.fillRect(x + n - 1, y, 1, 3); }
}
