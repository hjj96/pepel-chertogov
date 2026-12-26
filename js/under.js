'use strict';
/* Толща под ногами: склеп со свечами под колоннадой, сток под заставой, корни, рунный пояс под чертогом, полёгшее на склоне.
   Камень рисуется в передней полосе (W.front), живое — огоньки, вода, жар в рунах — поверх неё, в drawUnder. */
const CRYPT = [], DRAIN = { x: 1255, d: 58 }, BELT = { x0: 2584, x1: 3136, d: 28, k: 0, list: [] };
const CAVE = ramp('#060605 #0c0b09 #14110d #1e1a14 #2a241b');

/* ниша: свод из клиньев, внутри темнота, левая щека ловит свет. x — середина, d — глубина пола */
function niche(f, x, y0, d, w, h, inside, o = {}) {
  const r = HUE.carve, hw = w / 2, m = 12, q = new Buf(w + m * 2, h + m + 8), cx = q.w / 2, base = h + m, sp = base - h + hw, dist = (px, py) => py > sp ? Math.abs(px + .5 - cx) : Math.hypot(px + .5 - cx, py + .5 - sp);
  for (let py = 0; py < q.h; py++) for (let px = 0; px < q.w; px++) {
    const e = dist(px, py) - hw; if (py >= base) { if (e < 8) { const j = py - base; if (j < 5) q.set(px, py, r[j === 0 ? 6 : j === 4 ? 0 : 4]); } continue; }
    if (e < 0) { const u = (px + .5 - cx) / hw, v = (py - (base - h)) / h; q.set(px, py, CAVE[clamp((u < -.72 ? 3 : u < -.5 ? 2 : u > .8 ? 0 : 1) + (v > .82 ? 1 : 0) - (v < .3 ? 1 : 0), 0, 4)]); }
    else if (e < 7) { if (py > sp) { const s = px < cx ? 0 : 1, row = (py - sp) / 9 | 0, ry = (py - sp | 0) % 9; q.set(px, py, r[ry === 8 || e > 6 ? 0 : clamp((s ? 4 : 3) + (ry === 0 ? 1 : 0) + (hash2(row, s, x) > .6 ? 1 : 0), 0, 7)]); } else { const a = Math.atan2(sp - py, px + .5 - cx) / Math.PI * 9, i = Math.floor(a), t = a - i; q.set(px, py, r[t < .13 || e > 6 ? 0 : e < 1 ? 2 : clamp((i & 1 ? 3 : 4) + (px > cx ? 1 : 0), 0, 7)]); } }
  }
  inside(q, cx, base); f.blit(q, x - cx, y0 + d - base, false, (c, i, j) => murk(c, d - base + j, x + i, 46, 150)); for (const c of o.wax || []) CRYPT.push([x + c[0], y0 + d + c[1] - FRONT_UP, c[2] || 1]);
}
/* огарок: воск, светлая сторона справа; пламя рисует drawUnder */
const wax = (q, x, y, h) => { q.rect(x, y - h, 2, h, hex('#8f8160')); q.rect(x + 1, y - h, 1, h, hex('#e3d6ae')); q.rect(x - 1, y - 1, 4, 1, hex('#8f8160')); };
const loft = (q, x, y, w) => { const r = HUE.carve; q.rect(x, y, w, 3, r[3]); q.rect(x, y, w, 1, r[5]); q.rect(x, y + 2, w, 1, r[1]); };
/* кости на полке: ряд длинных, концами к нам */
const shanks = (q, x, y, n, seed) => { for (let i = 0; i < n; i++) { const X = x + i * 4 + (hash2(i, 1, seed) * 2 | 0), Y = y - 2 - (hash2(i, 2, seed) > .5 ? 3 : 0); q.rect(X, Y, 3, 3, hex('#857c60')); q.rect(X + 1, Y, 2, 2, hex('#c9c0a0')); q.set(X, Y + 2, hex('#4a4436')); } };

/* корни: вьются по кладке сверху вниз, ветвятся */
function rootsDown(f, x0, x1, FY, n, len, seed) {
  const R = rng(seed), r = HUE.bark, D = hex('#17130f'), go = (x, y, a, l, w, k, top) => { let px = x, py = y, q = a; const m = Math.ceil(l / 5); for (let i = 0; i < m; i++) { const w0 = w * (1 - i / m * .75), w1 = w * (1 - (i + 1) / m * .75), nx = px + Math.cos(q) * 5, ny = py + Math.sin(q) * 5; if (inPit(nx) || nearPit(nx, 8)) return; const d = py - top; f.capsule(px - .8, py + .6, w0 + .9, nx - .8, ny + .6, w1 + .9, murk(D, d, px | 0)); f.capsule(px, py, w0, nx, ny, w1, murk(mix(r[1], HUE.wood[3], .5), d, px | 0)); if (w0 > .8) f.line(px + w0 * .5, py - w0 * .3, nx + w1 * .5, ny - w1 * .3, murk(mix(r[3], HUE.wood[5], .5), d, px | 0)); if (k < 1 && i > 1 && R() < .13) go(nx, ny, q + R.pick([-1, 1]) * R.range(.4, .9), l * R.range(.35, .6), w1 * .75, k + 1, top); px = nx; py = ny; q += R.range(-.42, .42) + (Math.PI / 2 - q) * .16; } };
  for (let i = 0; i < n; i++) { const x = lerp(x0, x1, (i + R.range(.2, .8)) / n), y = FY(x | 0) + 5; go(x, y, Math.PI / 2 + R.range(-.7, .7), len * R.range(.55, 1.1), R.range(1.6, 3), 0, y - 5); }
}
/* резная плита в кладке: углублённое поле с узором */
function relief(f, x, y0, d, w, h, kind, seed) { const r = HUE.carve, q = new Buf(w, h); q.rect(0, 0, w, h, r[0]); q.rect(1, 1, w - 2, h - 2, wash(r, 3, 17, 9, seed)); q.rect(1, 1, w - 2, 1, r[1]); q.rect(1, h - 2, w - 2, 1, r[5]); q.rect(w - 2, 1, 1, h - 2, r[4]); chisel(q, 6, 5, w - 12, h - 10, kind, r, 3, 2); f.blit(q, x - w / 2, y0 + d, false, (c, i, j) => murk(c, d + j, x + i, 34, 140)); }

/* пояс рун под чертогом: проснётся вместе с хозяином */
function beltArt(f, FY) {
  const r = HUE.carve, B = BELT, R = rng(977); B.list.length = 0; let n = 0; for (let x = B.x0; x < B.x1; x++) { const y = FY(x) + B.d, u = (x - B.x0) % 46, w = wash(r, 4, 22, 6, 971); for (let j = 0; j < 14; j++) f.set(x, y + j, murk(j === 0 ? r[6] : j === 13 ? r[0] : j === 12 ? r[2] : u === 45 ? r[1] : u === 0 ? r[5] : j === 1 || j === 11 ? r[3] : w(x, j), B.d + j, x)); }
  for (let x = B.x0 + 8; x < B.x1 - 8; x += 11.5) { if (((x - B.x0) % 46 | 0) > 42 || R() < .06) { n++; continue; } const X = Math.round(x), y = FY(X) + B.d + 4, k = R.int(0, 8); rune9(f, X + 1, y, k, r[6]); rune9(f, X, y, k, r[0]); B.list.push([X, y - FRONT_UP, k]); n++; }
  const b = new Buf(B.x1 - B.x0, 26); for (const [x, y, k] of B.list) rune9(b, x - B.x0, 10, k, hex('#ffc873')); W_BELT = b.canvas(); W_HALO = soften(W_BELT, 3);
}
let W_BELT = null, W_HALO = null;

/* что осталось на склоне: щит и колесо. Наполовину в земле, снизу — тень и дёрн */
function slopeRelic(f, x, FY, d, kind) {
  const q = new Buf(60, 44), cx = 30, by = 34, m = HUE.iron, w = HUE.wood, g0 = HUE.grass;
  if (kind === 'shield') { q.ellipse(cx, by - 4, 15, 12, w[1]); q.ellipse(cx + 1, by - 5, 14, 11, (px, py) => (px - cx) * .8 + (py - by) > -6 ? hex('#6b2a1e') : hex('#8f8258')); for (const a of [.4, 1.5, 2.6, 3.7]) q.line(cx + 1, by - 5, cx + 1 + Math.cos(a) * 13, by - 5 + Math.sin(a) * 10, w[2]); q.ellipse(cx + 1, by - 5, 4.4, 3.8, m[1]); q.ellipse(cx + 1.6, by - 5.6, 3.2, 2.7, m[4]); q.set(cx + 3, by - 7, m[5]); q.path([cx + 9, by - 15, cx + 6, by - 9, cx + 11, by - 6], w[0]); }
  else wheelArt(q, cx, by - 6, 15);
  /* дёрн закрывает низ */
  for (let px = 2; px < 58; px++) { const t = by + 1 - vnoise(px / 5, 2, x) * 6 + Math.abs(px - cx) * -.05 | 0; let any = 0; for (let y = t; y < 44; y++) if (q.get(px, y)) { q.d[y * 60 + px] = 0; any = 1; } if (any) { q.set(px, t, g0[5]); q.set(px, t - 1, g0[hash2(px, 1, x) > .55 ? 6 : 4]); if (hash2(px, 2, x) > .72) { q.set(px, t - 2, g0[5]); q.set(px, t - 3, g0[6]); } } }
  const y0 = FY(x) + d; for (let i = -19; i < 19; i++) for (let j = 0; j < 5 - Math.abs(i) / 5; j++) { const X = x + i - 2, y = y0 + 1 + j, c = f.get(X, y); if (c) f.set(X, y, mix(c, g0[0], .5)); }
  f.blit(q, x - cx, y0 - by, false, (c, i, j) => murk(mix(c, g0[2], .16), d - by + j, x + i, 24, 116));
}

function underArt(f, FY) {
  CRYPT.length = 0; const S = HUE.carve;
  for (const [x, d, k] of [[474, 42, 'wheel'], [990, 38, 'shield']]) slopeRelic(f, x, FY, d, k);
  /* сток под аркой заставы: решётка, потёки, мох по краям */
  { const y0 = FY(DRAIN.x), D = DRAIN; niche(f, D.x, y0, D.d, 30, 30, (q, cx, b) => { for (let i = -2; i <= 2; i++) { const x = cx + i * 6 - 1; for (let y = b - 30; y < b; y++) if (q.get(x, y) && Math.hypot(x - cx, Math.min(0, y - b + 15)) < 14) { q.set(x, y, HUE.iron[2]); q.set(x + 1, y, HUE.iron[4]); if (hash2(x, y >> 1, 3) > .8) q.set(x, y, HUE.rust[2]); } } for (const y of [b - 18, b - 8]) for (let x = cx - 14; x < cx + 14; x++) { q.set(x, y, HUE.iron[3]); q.set(x, y + 1, HUE.iron[1]); } });
    for (let x = D.x - 17; x < D.x + 17; x++) { const u = 1 - Math.abs(x - D.x) / 17, l = 20 + u * 52 + vnoise(x / 3, 1, 5) * 24; for (let j = 0; j < l; j++) { const y = y0 + D.d + 5 + j, c = f.get(x, y); if (c && vnoise(x / 2.2, j / 17, 8) > .34) f.set(x, y, mix(c, u > .45 ? hex('#1d2a2a') : HUE.moss[1], .5)); } }
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const x = D.x + s * (13 + i * .7), l = 5 + hash2(i, s + 2, 4) * 16; for (let j = 0; j < l; j++) f.set(x, y0 + D.d + 3 + j, murk(HUE.moss[j < 2 ? 3 : j < l * .6 ? 2 : 1], D.d + j, x | 0)); } }
  /* склеп под колоннадой: три ниши и ещё две поодаль */
  const y1 = FY(1900), skulls = (q, cx, b) => { loft(q, cx - 12, b - 13, 24); skull(q, cx - 7, b - 18); skull(q, cx + 3, b - 18); for (const i of [-8, 1, 9]) skull(q, cx + i, b - 5); wax(q, cx + 9, b - 13, 5); };
  niche(f, 1866, y1, 56, 26, 30, skulls, { wax: [[9, -19]] });
  niche(f, 1910, y1, 56, 38, 28, (q, cx, b) => { /* спящий воин: череп, рёбра, меч на груди */ const B = ramp('#4a4436 #857c60 #bdb393 #e0d8ba'); q.rect(cx - 17, b - 5, 34, 5, HUE.carve[3]); q.rect(cx - 17, b - 5, 34, 1, HUE.carve[5]); skull(q, cx - 12, b - 9); q.path([cx - 7, b - 7, cx + 13, b - 7], B[1]); for (let i = 0; i < 5; i++) q.path([cx - 6 + i * 3, b - 7, cx - 5 + i * 3, b - 11 + (i > 3 ? 1 : 0)], B[2]); q.path([cx + 8, b - 7, cx + 15, b - 8], B[2], 2); q.path([cx - 4, b - 13, cx + 13, b - 12], HUE.iron[4]); q.path([cx - 4, b - 12, cx + 13, b - 11], HUE.iron[2]); q.rect(cx - 5, b - 15, 2, 6, HUE.gold[3]); wax(q, cx + 14, b - 5, 4); }, { wax: [[14, -10]] });
  niche(f, 1954, y1, 56, 26, 30, (q, cx, b) => { urnArt(q, cx - 2, b, 13, 17, 5); wax(q, cx + 7, b, 7); wax(q, cx + 10, b, 4); wax(q, cx - 11, b, 3); }, { wax: [[7, -8], [10, -5], [-11, -4, .7]] });
  niche(f, 2140, y1, 56, 26, 30, (q, cx, b) => { q.ellipse(cx - 2, b - 9, 9, 9, HUE.wood[1]); q.ellipse(cx - 2, b - 9, 8, 8, (px, py) => (px - cx + 2) * (py - b + 9) > 0 ? hex('#5a231a') : hex('#24404c')); q.ellipse(cx - 2, b - 9, 3, 3, HUE.iron[3]); q.path([cx + 9, b, cx + 6, b - 22], HUE.iron[4]); q.path([cx + 8, b, cx + 5, b - 22], HUE.iron[2]); q.rect(cx + 3, b - 20, 7, 2, HUE.gold[2]); wax(q, cx - 11, b, 5); }, { wax: [[-11, -6]] });
  niche(f, 2182, y1, 56, 26, 30, (q, cx, b) => { loft(q, cx - 12, b - 13, 24); shanks(q, cx - 12, b - 13, 6, 3); skull(q, cx - 4, b - 21); shanks(q, cx - 12, b, 6, 7); shanks(q, cx - 9, b - 5, 4, 9); });
  rootsDown(f, 2010, 2060, FY, 3, 70, 41);
  /* сухое дерево у порога держится за кладку */
  rootsDown(f, 2434, 2494, FY, 5, 100, 77);
  niche(f, 2384, y1, 56, 30, 28, skulls, { wax: [[9, -19]] });
  beltArt(f, FY); ['oct', 'knot', 'weave', 'oct', 'knot', 'weave', 'oct'].forEach((k, i) => relief(f, 2622 + i * 78, FY(2700), 48, 58, 50, k, 60 + i));
}

/* живое поверх кладки */
function drawUnder(X, Y, w, h) {
  const T = G.t; for (const [cx, cy, k] of CRYPT) { const x = X(cx), y = Y(cy); if (x < -40 || x > w + 40 || y > h) continue; const s = Math.sin(T * 8.3 + cx * 1.7) + Math.sin(T * 13.1 + cx) * .5, t = s > .4 ? 1 : 0; g.fillStyle = '#ff9a3c'; g.fillRect(x, y - 3 - t, 2, 3 + t); g.fillStyle = '#ffe9a6'; g.fillRect(x + (s > 0 ? 1 : 0), y - 2, 1, 2); addLight(cx, cy - 3, 30, '#ffab52', (.62 + s * .05) * k, .3 * k); }
  if (DRAIN.x > 0) { const x = X(DRAIN.x), y0 = Y(-42 + DRAIN.d + 4), n = 86; if (x > -20 && x < w + 20 && y0 < h) { const o = Math.round(T * 104) % 128; for (const [q, ww, a] of [[-7, 14, .5], [-3, 7, .5]]) { g.globalAlpha = a; for (let y = -128 + o; y < n; y += 128) { const a0 = Math.max(0, -y), hh = Math.min(128, n - y) - a0; if (hh > 0) g.drawImage(fallArt, 4, a0, ww, hh, x + q, y0 + y + a0, ww, hh); } } g.globalAlpha = .8; g.fillStyle = '#cfe0dc'; g.fillRect(x - 6, y0 - 1, 12, 1); g.globalAlpha = 1; } }
  const B = BELT; if (B.k > .01 && X(B.x1) > 0 && X(B.x0) < w) { const y = Y(-48 + B.d) - 6, x = X(B.x0); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, B.k); g.drawImage(W_HALO, x, y); g.drawImage(W_HALO, x, y); g.globalAlpha = Math.min(1, B.k * 1.2); g.drawImage(W_BELT, x, y); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; for (let q = B.x0 + 46; q < B.x1; q += 92) addLight(q, -48 + B.d + 6, 64, '#ff9440', B.k * .7, .16 * B.k); }
}
function updUnder(dt) { const b = G.inBoss && G.foes.find(f => f.boss), beat = Math.pow(Math.max(0, Math.sin(G.t * (b && b.hot ? 5.2 : 2.6))), 3), to = G.bossDead ? .5 + .1 * Math.sin(G.t * 1.4) : b && !b.dead ? b.hot ? .62 + beat * .5 : .2 + beat * .16 : 0; BELT.k += (to - BELT.k) * Math.min(1, dt * (to > BELT.k ? 9 : 2.4)); }
