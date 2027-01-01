'use strict';
/* Рудник: то, что в нём движется и светит. Роспись палат об этом не знает: всё живёт в updPit и рисуется поверх. */

/* ---------- солнце под землёй ---------- */
/* столб света: сверху от x0 до x1 на высоте h1, вниз до h0, внизу сдвинут на dx. k — насколько открыт створ */
const RAYS = [{ id: 'adit', x0: 339, x1: 381, h0: M0, h1: 1058, dx: -20, k: 1 }];
const rayAt = (r, h) => { const u = (r.h1 - h) / (r.h1 - r.h0); return [r.x0 + r.dx * u, r.x1 + r.dx * u]; };
/* стоит ли точка на солнце */
const sunlit = (x, h, m = 0) => RAYS.find(r => r.k > .6 && h >= r.h0 - 6 && h < r.h1 && x > rayAt(r, h)[0] - m && x < rayAt(r, h)[1] + m);
const rayArt = r => forged('ray' + r.id + r.dx, () => { const H = Math.round(r.h1 - r.h0), W2 = r.x1 - r.x0, pad = Math.abs(r.dx) + 14, b = new Buf(W2 + pad * 2, H); for (let y = 0; y < H; y++) { const u = y / H, a0 = pad + r.dx * u, e = .55 + .45 * smooth((1 - u) * 5) - .25 * u; for (let x = -10; x < W2 + 10; x++) { const s = x / W2, q = clamp(Math.min(x + 10, W2 + 10 - x) / 14, 0, 1), st = .62 + .38 * Math.sin(s * 17 + 1) * Math.sin(s * 7.3 + 2), v = Math.round(q * q * e * st * 9) / 9; if (v > 0) b.set(a0 + x, y, rgb(250, 240, 200, Math.min(255, v * 118))); } } const c = b.canvas(); c.pad = pad; return c; });
function rayBeam(lg, X, Y, w, h) { for (const r of RAYS) { if (r.k < .02 || X(r.x1) < -160 || X(r.x0) > w + 160 || Y(-r.h1) > h || Y(-r.h0) < 0) continue; const room = roomAt((r.x0 + r.x1) / 2 + r.dx, r.h0 + 12), k = r.k * (room && room !== ROOM ? Math.max(.35, room.k ?? 1) : 1); for (const [m, a] of [[9, .3], [4, .3], [0, .5]]) { lg.globalAlpha = a * k; lg.fillStyle = '#e8dfb8'; lg.beginPath(); lg.moveTo(X(r.x0 - m), Y(-r.h1)); lg.lineTo(X(r.x1 + m), Y(-r.h1)); lg.lineTo(X(r.x1 + r.dx + m), Y(-r.h0 + 5)); lg.lineTo(X(r.x0 + r.dx - m), Y(-r.h0 + 5)); lg.fill(); } } lg.globalAlpha = 1; }
function rayGlow(SX, SY, w) {
  g.globalCompositeOperation = 'lighter'; for (const r of RAYS) { if (r.k < .02) continue; const c = rayArt(r), x = SX(r.x0) - c.pad, y = SY(-r.h1); if (x > w || x + c.width < 0 || y > V.h || y + c.height < 0) continue; g.globalAlpha = r.k * (.5 + .06 * Math.sin(G.t * .7)); g.drawImage(c, x, y);
    /* пылинки медленно тонут в луче */
    const H = r.h1 - r.h0; g.fillStyle = '#fff6d8'; for (let i = 0; i < 34; i++) { const v = 5 + hash2(i, 1, 71) * 7, h = r.h1 - (G.t * v + hash2(i, 2, 71) * H) % H; if (SY(-h) < 0 || SY(-h) > V.h) continue; const [a, z] = rayAt(r, h), u = (hash2(i, 3, 71) + Math.sin(G.t * .23 + i * 2.1) * .12 + 1) % 1, k = .35 + .65 * Math.max(0, Math.sin(G.t * .9 + i * 3.7)); g.globalAlpha = r.k * k * .8 * Math.sin(u * Math.PI); g.fillRect(SX(lerp(a, z, u)), SY(-h), 1, 1); } } g.globalAlpha = 1;
}

/* ---------- водяное колесо ---------- */
/* k — как сильно раскручено (0–1), a — угол, run — докуда добежала вода по жёлобу, s — ход череды */
const MILL = { k: 0, a: 0, run: 0, s: 0, tick: 0, splash: 0 }, millOn = () => !!G.taken.sluice;
const FLUMEL = Math.hypot(FLUME[0] - FLUME[2], FLUME[1] - FLUME[3]), RUNW = 44 + FLUMEL + 30; /* путь воды: из пасти в жёлоб, по жёлобу, на колесо */
function updMill(dt) {
  const q = MILL, on = millOn(); q.run = on ? Math.min(RUNW, q.run + 190 * dt) : 0; const to = on && q.run >= RUNW ? 1 : 0; q.k += clamp(to - q.k, -dt * .5, dt * .42); q.a = (q.a + q.k * .62 * dt) % TAU; q.s += q.k * UPV * dt; if (q.k <= 0) return;
  const d = near2(WHEELX, WHEELH - 60, 420); q.tick += dt * q.k * 3.2; if (q.tick > 1) { q.tick = 0; if (d > .05) snd('creak', WHEELX, .16 * d); } q.splash += dt; if (d > .05 && q.splash > .5) { q.splash = 0; snd('plash', WHEELX + 80, .22 * d); }
}
/* колесо: обод из досок с косыми ковшами, восемь спиц, железные стяжки, медная ступица с клеймом */
const millArt = () => forged('wheel', () => {
  const R = WHEELR, S = R * 2 + 12, c = S / 2, b = new Buf(S, S), r = TIMB, m = HUE.iron, N = 24; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = x + .5 - c, dy = y + .5 - c, d = Math.hypot(dx, dy); if (d > R + 1) continue; const a = (Math.atan2(dy, dx) + TAU) % TAU; let k = null;
    if (d > 80) { const seg = a / TAU * 12, f = seg - Math.floor(seg), n = vnoise(a * 24, d / 3, 5), q = Math.floor(seg); if (d > R) k = 0; else if (d > R - 7) k = d > R - 1.6 ? 5 : d < R - 5.6 ? 2 : 4 + (n > .66 ? 1 : n < .3 ? -1 : 0); else if (d > 87) { const t = (a + (R - 7 - d) * .009) / TAU * N, u = Math.abs(t - Math.round(t)) * TAU / N * d; k = u < 1.5 ? 6 : u < 2.8 ? 1 : 2 + (n > .62 ? 1 : 0); } else k = d < 81.4 ? 1 : d > 85.6 ? 1 : 4 + (n > .66 ? 1 : n < .3 ? -1 : 0); if (f < .012 && (d > R - 7 || d < 87)) k = 0; if (Math.abs(f - .5) < .035 && (d > R - 9 || d < 89)) { b.set(x, y, m[Math.abs(f - .5) < .012 ? 4 : 2]); continue; } }
    else { for (let i = 0; i < 4; i++) { const A = i * Math.PI / 4, v = -dx * Math.sin(A) + dy * Math.cos(A), u = Math.abs(dx * Math.cos(A) + dy * Math.sin(A)), w = i & 1 ? 3.6 : 5; if (Math.abs(v) < w && u > 8) { k = Math.abs(v) > w - 1 ? 1 : 4 + (vnoise(u / 13, v / 2 + i * 9, 7) > .62 ? 1 : 0) - (v > w * .4 ? 1 : 0); if (Math.abs(u - 70) < 3 || Math.abs(u - 26) < 2.4) { b.set(x, y, m[Math.abs(v) > w - 1.4 ? 1 : 3]); k = -1; } } } if (k === null && d < 47 && d > 41) k = d > 46 || d < 42 ? 1 : 3; }
    if (k !== null && k >= 0) b.set(x, y, r[clamp(k, 0, 7)]); }
  b.ellipse(c, c, 20, 20, r[1]); b.ellipse(c, c, 18.6, 18.6, r[4]); b.ellipse(c, c, 14, 14, m[1]); b.ellipse(c, c, 12.8, 12.8, MINE.copper[2]); b.ellipse(c, c, 10.6, 10.6, MINE.copper[1]); b.ellipse(c, c, 9.4, 9.4, MINE.copper[3]); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; b.rect(c + Math.cos(a) * 16.4 - 1, c + Math.sin(a) * 16.4 - 1, 2, 2, m[5]); } hammerSign(b, c - .5, c - 1, 1, [MINE.copper[0], MINE.copper[0], MINE.copper[0], MINE.copper[1], MINE.copper[1]]); return b.canvas();
});
/* звезда с зубьями — для цепей и ремней */
const cogWheel = (R, n, kind = 0) => forged('cog' + R + '.' + n + '.' + kind, () => { const S = R * 2 + 10, c = S / 2, b = new Buf(S, S), m = kind ? MINE.copper : HUE.iron; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const dx = x + .5 - c, dy = y + .5 - c, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), t = Math.cos(a * n); if (d > R + 3 || d > R - 2 && t < (d - R + 2) / 5 - .1) continue; let k = d > R - 2 ? 3 : d > R - 6 ? (d > R - 3 ? 4 : 2) : null; if (k === null) { if (d < R * .3) k = d < R * .13 ? 0 : d < R * .22 ? 4 : 2; else { const s = Math.abs(((a / TAU * 5 + 5.5) % 1) - .5) / 5 * TAU * d; if (s < Math.max(1.6, R * .1)) k = s < 1 ? 4 : 2; } } if (k !== null) b.set(x, y, m[Math.min(5, k)]); } return b.outline(EDGE).canvas(); });
/* падающая вода: полосы бесшовные по высоте */
const fallTile = () => forged('fall', () => { const w = 40, h = 128, b = new Buf(w, h), r = ramp('#41605f #6a8b88 #9dbab3 #d8e8df'); for (let x = 0; x < w; x++) { const e = Math.sin((x + .5) / w * Math.PI); for (let y = 0; y < h; y++) { const f = s => lerp(vnoise(x / 1.9, y / 19, s), vnoise(x / 1.9, (y - h) / 19, s), smooth(y / h)), n = f(5); if (n < .46 - e * .5) continue; b.d[y * w + x] = r[clamp(n * 5.2 - 1 | 0, 0, 3)]; } } return b.canvas(); });
function pourAt(x, y0, y1, w, v, a, sx = 0) { if (y1 <= y0) return; const o = G.t * v % 128, c = fallTile(); g.globalAlpha = a; for (let y = y1 - (Math.ceil((y1 - y0) / 128) + 1) * 128 + o; y < y1; y += 128) { const a0 = Math.max(0, y0 - y), hh = Math.min(128, y1 - y) - a0; if (hh > 0) g.drawImage(c, sx, a0, w, hh, x, y + a0, w, hh); } g.globalAlpha = 1; }
/* клочья пены у воды и на ободе */
function spume(x, y, r, n, s, a = 1) { for (let i = 0; i < n; i++) { const u = (G.t * (.8 + i * .07) + i * .37 + s) % 1, k = Math.round((1 - u) * 4) + 1; g.globalAlpha = (1 - u) * .5 * a; g.fillStyle = '#d6e4da'; g.fillRect(x + Math.sin(i * 7.3 + s) * (r + u * 9) - k / 2, y - u * 10 - 1, k, k > 3 ? 3 : 2); } g.globalAlpha = 1; }
function drawMill(X, Y, SX, SY, w) {
  const q = MILL, cx = SX(WHEELX), cy = SY(-WHEELH); if (cx > -260 && cx < w + 380) {
    /* ремень от ступицы к башне череды */
    const bx = SX(828), T = [['#0c0a08', 1], ['#4a3422', 0]]; if (bx < w + 20) for (const [c, o] of T) { g.fillStyle = c; for (const [d, dir] of [[-13, 1], [13, -1]]) for (let x = Math.max(-2, bx | 0); x < Math.min(w, cx); x += 2) { const u = (x - bx) / (cx - bx), sag = Math.sin(u * Math.PI) * (d > 0 ? 7 : 4) + Math.sin(G.t * 9 + u * 21) * .5 * q.k; g.fillRect(x, cy + d + sag + o, 2, 2); } } if (bx > -40) whirl(cogWheel(13, 8, 1), bx, cy, q.a * 9.3);
    if (bx < w + 20) { g.fillStyle = '#a87a4a'; const L = cx - bx; for (let i = 0; i < 12; i++) { const u = ((q.a * WHEELR * .12 / L + i / 12) % 1 + 1) % 1; g.fillRect(bx + L * u, cy - 13 + Math.sin(u * Math.PI) * 4, 5, 1); g.fillRect(bx + L * (1 - u), cy + 13 + Math.sin(u * Math.PI) * 7, 5, 1); } }
    whirl(millArt(), cx, cy, q.a);
    if (q.k > .01 || q.run > RUNW - 34) { const k = q.k; /* вода в ковшах правого бока, потом сходит вниз */
      g.fillStyle = '#7fa8a4'; for (let i = 0; i < 24; i++) { const a = ((q.a + i / 24 * TAU) % TAU + TAU) % TAU, z = a > Math.PI ? a - TAU : a; if (z < -1.1 || z > 1.05) continue; const R = WHEELR - 9, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R, f = smooth((z + 1.1) / .3) * (1 - smooth((z - .3) / .8)); g.globalAlpha = .75 * f; g.fillRect(x - 6, y - 3, 11, 4); g.globalAlpha = .5 * f; g.fillRect(x + 1, y + 1, 4, 7); }
      g.globalAlpha = 1; const y1 = SY(-POOLH - 5); pourAt(SX(WHEELX + 74), cy + 46, y1, 26, 230, .62 * k, 4); pourAt(SX(WHEELX + 84), cy + 30, y1, 13, 260, .8 * k, 12); pourAt(SX(WHEELX + 52), cy + 82, y1, 12, 210, .4 * k, 22); spume(SX(WHEELX + 88), y1 + 3, 18, 15, 2, k); spume(SX(WHEELX + 58), y1 + 2, 10, 7, 5, k * .7); }
  }
  drawFlume(SX, SY, w);
}
const whirl = (c, x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); g.drawImage(c, -c.width / 2, -c.height / 2); g.restore(); };
function drawFlume(SX, SY, w) {
  const q = MILL, n = q.run; if (n <= 0 || SX(FLUME[0] + 30) < 0 || SX(FLUME[2] - 30) > w) return; const y0 = SY(-SPOUTH + 24), y1 = SY(-FLUME[1] + 1); pourAt(SX(SPOUTX - 9), y0, Math.min(y1, y0 + n * 1.4), 19, 250, .95, 9); if (n > 30) spume(SX(SPOUTX), y1, 11, 8, 1);
  /* поверх борта бежит светлая кромка */
  const L = Math.min(FLUMEL, n - 36); if (L > 0) { const ax = SX(FLUME[0] - 22), ay = SY(-flumeH(FLUME[0] - 22)), c = (FLUME[2] - FLUME[0]) / FLUMEL, s = (FLUME[1] - FLUME[3]) / FLUMEL; for (let l = 0; l < L - 22; l += 2) { const x = ax + c * l, y = ay + s * l, z = Math.sin(l * .23 - G.t * 17) + Math.sin(l * .071 - G.t * 11); g.fillStyle = z > .9 ? '#e4efe6' : z > -.2 ? '#9dbab3' : '#6a8b88'; g.fillRect(x, y - 2 - (z > 1.2 ? 1 : 0), 2, 3); g.fillStyle = '#41605f'; g.fillRect(x, y - 3 - (z > 1.2 ? 1 : 0), 2, 1); } }
  if (n > FLUMEL + 38) { const x = SX(FLUME[2]), y = SY(-FLUME[3]), k = Math.min(1, (n - FLUMEL - 38) / 30), H = SY(-WHEELH - 96) - y; for (let j = 0; j < H * k; j += 2) { const u = j / H, X = x - 3 - u * 11 - u * u * 3, W2 = 11 + u * 4; g.globalAlpha = .9; g.fillStyle = Math.sin(j * .5 - G.t * 26) > .3 ? '#e4efe6' : '#9dbab3'; g.fillRect(X - W2 / 2, y + j, W2, 2); g.globalAlpha = .7; g.fillStyle = '#6a8b88'; g.fillRect(X - W2 / 2 + (j * 3 % 7), y + j, 3, 2); } g.globalAlpha = 1; if (k >= 1) spume(x - 17, SY(-WHEELH - 98), 13, 10, 3); }
}

/* ---------- помост над колесом ---------- */
const GANTRY = [880, 1370]; const gantryArt = () => forged('gantry', () => { const [x0, x1] = GANTRY, b = new Buf(x1 - x0 + 24, 70), o = 12, y = 40; for (const x of [58, 178, 300, 410]) { b.rect(o + x - 2, 2, 4, y, (px, py) => TIMB[px === o + x + 1 ? 5 : px === o + x - 2 ? 1 : 3]); beam(b, o + x, 6, o + x + 13, 6, 3, x, { k: 4 }); beam(b, o + x + 1, 14, o + x + 8, 7, 2, x, { k: 3 }); } handrail(b, o + 3, o + x1 - x0 - 4, y - 5, 651, { step: 50, k: 3 }); deck(b, o, o + x1 - x0, y, 652, { over: 8, t: 9 }); for (const x of [20, 104, 378, 466]) cramp(b, o + x - 5, y + 5, 11, 8); return b.canvas(); });
function litGantry() { for (const x of [58, 178, 300, 410]) MLAMP.push([GANTRY[0] + x + 12, -M2 - 33, 3, x, 0, 0]); }

/* ---------- канатный мост ---------- */
/* доски лежат на канатах: провисают, проседают под каждым, кто идёт, и волна бежит в обе стороны */
const SPAN = { x0: 760, x1: 1330, n: 60, y: new Float32Array(61), v: new Float32Array(61), sag: 17, hot: 0 }, spanRest = x => { const u = (x - SPAN.x0) / (SPAN.x1 - SPAN.x0); return SPAN.sag * 4 * u * (1 - u); };
const spanOff = x => { const u = clamp((x - SPAN.x0) / (SPAN.x1 - SPAN.x0) * SPAN.n, 0, SPAN.n - .001), i = u | 0; return lerp(SPAN.y[i], SPAN.y[i + 1], u - i); }, spanH = x => M0 - spanRest(x) - spanOff(x);
function updSpan(dt) {
  const q = SPAN, n = q.n, W2 = (q.x1 - q.x0) / n, F = q.F || (q.F = new Float32Array(n + 1)); F.fill(0); let any = false; const push = (x, w) => { const u = (x - q.x0) / W2, i = Math.floor(u); if (i < 1 || i >= n - 1) return; F[i] += w * (1 - u + i); F[i + 1] += w * (u - i); any = true; };
  const onIt = (o, m) => o.x > q.x0 && o.x < q.x1 && Math.abs(-o.y - spanH(o.x)) < 3; if (!P.air && onIt(P)) { const step = Math.abs(P.vx) > 30 ? 1 + .32 * Math.sin(P.ph * 2) : 1; push(P.x, 250 * step); if (!q.was) for (let i = 0; i <= n; i++) { const d = Math.abs(q.x0 + i * W2 - P.x); if (d < 46) q.v[i] += (P.hard ? 88 : 46) * (1 - d / 46); } q.was = true; } else q.was = false; for (const f of G.foes) if (!f.dead && !f.fly && onIt(f)) push(f.x, f.huge || f.heavyBody ? 420 : 230);
  if (any) q.hot = 4; else if ((q.hot -= dt) <= 0) { if (q.hot > -1) { q.y.fill(0); q.v.fill(0); q.hot = -2; } return; }
  for (let s = 0; s < 2; s++) { const h = dt / 2, y = q.y, v = q.v; for (let i = 1; i < n; i++) v[i] += ((y[i - 1] + y[i + 1] - 2 * y[i]) * 2600 - y[i] * 15 + F[i] * 3.2 - v[i] * 3.4) * h; for (let i = 1; i < n; i++) y[i] = clamp(y[i] + clamp(v[i], -150, 170) * h, -5, 13); }
}
const plankArt = i => forged('plank' + (i % 7), () => { const b = new Buf(11, 14), r = TIMB, s = i % 7, k = [5, 4, 5, 6, 4, 5, 3][s]; for (let j = 0; j < 7; j++) b.rect(j * .34 | 0, 6 - j, 8, 1, r[k - (j > 4 ? 1 : 0)]); if (s !== 2) b.rect(2, 3, 5, 1, r[k - 1]); if (s === 4) for (let j = 0; j < 3; j++) b.d[(6 - j) * b.w] = 0; b.rect(0, 7, 8, 3, (x, y) => r[y === 7 ? k + 1 : k - 2]); b.rect(0, 10, 8, 1, r[0]); b.set(1, 8, HUE.iron[4]); return b.canvas(); });
function drawSpan(X, Y, SX, SY, w, near) {
  const q = SPAN, W2 = (q.x1 - q.x0) / q.n; if (SX(q.x1 + 30) < 0 || SX(q.x0 - 30) > w || SY(-M0 - 80) > V.h || SY(-M0 + 40) < 0) return; const A = [q.x0 - 14, M0 + 47], B = [q.x1 + 14, M0 + 47], rope = u => { const x = lerp(A[0], B[0], u); return [x, lerp(A[1], B[1], u) - 4 * u * (1 - u) * 34 - spanOff(clamp(x, q.x0, q.x1)) * .8]; }, dx = near ? 0 : 2, up = near ? 0 : 6, C = near ? ['#1c130c', '#8a6c44', '#c0a06c'] : ['#130e0a', '#5a4630', '#7c6340'];
  const line = (f, a, z, t = 1) => { for (let x = Math.max(-1, SX(a) | 0); x < Math.min(w, SX(z)); x += 1) { const wx = a + (x - SX(a)), y = SY(-f(wx)); g.fillStyle = C[0]; g.fillRect(x, y + t, 1, 1); g.fillStyle = (Math.floor(wx) + (near ? 0 : 1)) % 4 < 2 ? C[1] : C[2]; g.fillRect(x, y, 1, t); } };
  if (!near) { g.fillStyle = '#120d09'; for (let i = 0; i < q.n; i += 6) { const x = SX(q.x0 + i * W2), y = SY(-spanH(q.x0 + i * W2)); if (x > -60 && x < w) g.fillRect(x, y + 11, W2 * 6 + 1, 2); } line(x => spanH(x) + 7.4, q.x0, q.x1); for (let i = 0; i < q.n; i++) { const wx = q.x0 + (i + .1) * W2, x = SX(wx); if (x < -14 || x > w) continue; g.drawImage(plankArt(i * 5 + (i >> 2)), x, SY(-spanH(wx + 4)) - 7); } }
  const hr = x => { const u = clamp((x - A[0]) / (B[0] - A[0]), 0, 1); return rope(u)[1] + up; }; for (let i = 0; i <= q.n; i += 4) { const wx = q.x0 + i * W2, x = SX(wx + dx), y0 = SY(-hr(wx)), y1 = SY(-spanH(wx) - (near ? 0 : 7)); if (x < -2 || x > w) continue; g.fillStyle = C[0]; g.fillRect(x + 1, y0, 1, y1 - y0); g.fillStyle = C[1]; g.fillRect(x, y0, 1, y1 - y0); g.fillStyle = C[2]; g.fillRect(x - 1, y0 - 1, 3, 3); g.fillRect(x - 1, y1 - 2, 3, 3); } line(hr, A[0], B[0], 2);
}

/* ---------- череда ---------- */
/* бесконечная цепь с полками: слева везёт вверх, справа вниз; через верхнюю звезду можно и перевалить */
const UPV = 46, LOOPR = 28, LOOPB = M4 + LOOPR, LOOPT = 640, LOOPC = 828, LOOPN = 12, LOOPL = (LOOPT - LOOPB) * 2 + TAU * LOOPR, SHELFW = 44;
function loopAt(s) { s = ((s % LOOPL) + LOOPL) % LOOPL; const H = LOOPT - LOOPB, q = Math.PI * LOOPR; if (s < H) return [LOOPC - LOOPR, LOOPB + s]; s -= H; if (s < q) { const a = s / LOOPR; return [LOOPC - Math.cos(a) * LOOPR, LOOPT + Math.sin(a) * LOOPR]; } s -= q; if (s < H) return [LOOPC + LOOPR, LOOPT - s]; s -= H; const a = s / LOOPR; return [LOOPC + Math.cos(a) * LOOPR, LOOPB - Math.sin(a) * LOOPR]; }
const SHELFS = Array.from({ length: LOOPN }, (_, i) => { const l = { id: 'shelf' + i, i, x0: 0, x1: 0, h: 0, up: 0, off: true, shelf: true }; l.at = () => l.h; return l; }), shelfUnder = () => P.air || P.state === 'ladder' ? null : SHELFS.find(l => !l.off && P.x > l.x0 && P.x < l.x1 && Math.abs(-P.y - l.h) < 3);
function setShelves() { for (const l of SHELFS) { const [x, h] = loopAt(MILL.s + l.i / LOOPN * LOOPL); l.x0 = x - SHELFW / 2; l.x1 = x + SHELFW / 2; l.h = h; } }
function updLoop(dt) {
  const on = shelfUnder(), x0 = on && on.x0, hang = P.state === 'climb' && P.pull && P.pull.l.shelf ? P.pull.l : null, hx = hang && hang.x0; const was = MILL.s; setShelves(); if (on) { P.y = -on.h; P.x += on.x0 - x0; } if (hang) { P.y = -hang.h; P.pull.x0 += hang.x0 - hx; P.pull.x1 += hang.x0 - hx; }
  for (const l of SHELFS) { l.up = clamp(l.up + (MILL.k > .12 ? dt * 1.6 : -dt * 2), 0, 1); l.off = l.up < .7; } if (MILL.k > .05 && Math.floor(was / 12) !== Math.floor(MILL.s / 12)) { const d = near2(LOOPC, clamp(-P.y, M4, LOOPT), 170); if (d > .05) snd('chainTick', LOOPC, .22 * d); }
  /* через верх: круг почёта */
  if (on && on.h > LOOPT + LOOPR - 3 && !G.taken.loop) { G.taken.loop = 1; FX.text(P.x, P.y - 64, 'Круг почёта!', C.gold[3]); snd('got'); spill(P.x, P.y - 10, 60); FX.text(P.x, P.y - 78, '+60', C.gold[1]); saveGame(); }
}
const shelfArt = () => forged('shelf', () => { const b = new Buf(SHELFW + 8, 26), o = 4, y = 9, m = HUE.iron; deck(b, o, o + SHELFW, y, 661, { beam: 0, dep: 6 }); b.rect(o - 1, y + 4, SHELFW + 2, 3, m[2]); b.rect(o - 1, y + 4, SHELFW + 2, 1, m[4]); for (const s of [0, SHELFW - 6]) { b.rect(o + s, y + 1, 6, 6, MINE.copper[2]); b.rect(o + s, y + 1, 6, 1, MINE.copper[4]); b.set(o + s + 3, y + 4, MINE.copper[5]); } const c = o + SHELFW / 2; b.path([c - 13, y + 7, c, y + 15, c + 13, y + 7], m[2], 3); b.path([c - 13, y + 6, c, y + 14, c + 13, y + 6], m[4]); b.rect(c - 3, y - 6, 6, 24, m[1]); b.rect(c - 2, y - 6, 4, 23, m[3]); b.rect(c + 1, y - 6, 1, 23, m[5]); return b.outline(EDGE).canvas(); });
function drawLoop(X, Y, SX, SY, w) {
  const x = SX(LOOPC); if (x < -90 || x > w + 90) return; const T = Math.max(-8, SY(-LOOPT)), B = Math.min(V.h + 8, SY(-LOOPB)), c = pitChain(), off = ((MILL.s % 6) + 6) % 6;
  if (B > T) for (const [d, o] of [[-LOOPR, 6 - off], [LOOPR, off]]) { const base = SY(-LOOPT), k0 = Math.floor((T - base) / 6) * 6 + base; for (let y = k0 - 6 + (d < 0 ? 6 - off : off); y < B; y += 414) { const a = Math.max(0, T - y), n = Math.min(414, B - y) - a; if (n > 0) g.drawImage(c, 0, a, 5, n, x + d - 2.5, y + a, 5, n); } }
  const A = MILL.s / LOOPR; whirl(cogWheel(LOOPR - 1, 14), x, SY(-LOOPT), A); if (SY(-LOOPB) < V.h + 40) whirl(cogWheel(LOOPR - 1, 14), x, SY(-LOOPB), A);
  const s = shelfArt(); for (const l of SHELFS) { const px = SX((l.x0 + l.x1) / 2), py = SY(-l.h); if (py < -40 || py > V.h + 40) continue; const f = (1 - smooth(l.up)) * 1.36 * (l.x0 < LOOPC - SHELFW / 2 ? -1 : 1); if (Math.abs(f) < .01) g.drawImage(s, px - s.width / 2, py - 10); else { g.save(); g.translate(px, py); g.rotate(f); g.drawImage(s, -s.width / 2, -10); g.restore(); } }
}

/* ---------- пруд ---------- */
const WETX = [939, 1247], inPool = o => o.x > WETX[0] && o.x < WETX[1] && -o.y < POOLH - 2 && -o.y > -4; const poolWave = x => Math.sin(x / 19 + G.t * 1.3) * .7 + Math.sin(x / 7.7 - G.t * 2.1) * .4 + MILL.k * Math.exp(-Math.abs(x - WHEELX - 86) / 60) * Math.sin(x / 5 - G.t * 9) * 1.6 + PONDR.reduce((n, r) => { const d = Math.abs(x - r.x) - r.t * 70; return Math.abs(d) < 26 ? n + r.a * Math.cos(d / 4.4) * Math.exp(-d * d / 150 - r.t * 2) : n; }, 0);
const PONDR = []; function pondRing(x, a = 1) { PONDR.push({ x, t: 0, a: 2.4 * a }); if (PONDR.length > 10) PONDR.shift(); }
function pondSplash(x, a = 1) { pondRing(x, a); snd('splash', x, .5 + a * .5); for (let i = 0; i < 12 * a; i++) part(x + rnd(-8, 8), -POOLH, rnd(-60, 60) * (.5 + a * .5), rnd(-190, -50) * (.4 + a * .5), rnd(.3, .9), pick(C.water), { g: 430, floor: false, s: Math.random() < .3 ? 2 : 1 }); }
function updPond(dt) {
  for (const r of PONDR) r.t += dt; while (PONDR.length && PONDR[0].t > 1.6) PONDR.shift(); const wet = inPool(P); if (wet && Math.abs(P.vx) > 24 && !P.air) { PONDS.t += Math.abs(P.vx) * dt; if (PONDS.t > 26) { PONDS.t = 0; pondRing(P.x, .5); snd('splash', P.x, .28); for (let i = 0; i < 4; i++) part(P.x + rnd(-6, 6), -POOLH, P.vx * .3 + rnd(-20, 20), rnd(-80, -30), .4, pick(C.water), { g: 420, floor: false }); } }
}
const PONDS = { t: 0 };
function drawPond(X, Y, SX, SY, w, near) {
  const a = Math.max(0, SX(WETX[0] - 4) | 0), z = Math.min(w, SX(WETX[1] + 4)); if (z <= 0 || a >= w || SY(-POOLH - 20) > V.h) return; const E = G.cam.x - V.w / 2; if (!near) { /* гладь, уходящая к дальнему берегу */ for (let x = a; x < z; x += 2) { const wx = x + E, e = Math.min(wx - WETX[0] + 4, WETX[1] + 4 - wx), d = Math.min(13, 3 + e * .8), y = SY(-POOLH) + poolWave(wx) * .5; g.fillStyle = '#1c2f30'; g.fillRect(x, y - d, 2, d + 1); g.fillStyle = '#2c4847'; g.fillRect(x, y - d * .45, 2, d * .45 + 1); const s = Math.sin(wx * .31 + G.t * 1.9) + Math.sin(wx * .13 - G.t * 1.2); if (s > 1.15) { g.fillStyle = '#6f9490'; g.fillRect(x, y - d * (.2 + hash2(wx >> 1, 3, 8) * .6), 2, 1); } g.fillStyle = '#0e1717'; g.fillRect(x, y - d - 1, 2, 1); } return; }
  for (let x = a; x < z; x += 1) { const wx = x + E, b = Math.max(14, LOWWAY.at(wx)), y = SY(-POOLH) + poolWave(wx), y1 = SY(-b) + 1; if (y1 <= y) continue; g.globalAlpha = .46; g.fillStyle = '#27484a'; g.fillRect(x, y, 1, y1 - y); g.globalAlpha = .34; g.fillStyle = '#0d1c20'; g.fillRect(x, y + (y1 - y) * .45, 1, (y1 - y) * .55); g.globalAlpha = .85; g.fillStyle = Math.sin(wx * .21 + G.t * 2.3) > .2 ? '#a9c9c0' : '#5f8986'; g.fillRect(x, y, 1, 1); } g.globalAlpha = 1;
}
