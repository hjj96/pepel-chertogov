'use strict';
/* Мир отвечает на стихии: огонь съедает паутину и стога, иней схватывает топь. Лёд и льдины — в element.js, здесь всё, что горит. */

/* ---------- паутина ---------- */
/* сеть горит по нитям: кромка огня бежит от места, где занялась, и язычки сидят на самих нитях */
const WEBF = [], WEBT = .7;
function webPix(p) { const d = p.o?.dir || p.dir || 1, b = new Buf(44, 34), L = []; webArt(b, 22 - 13 * d, 4, d, 26); for (let y = 0; y < 34; y++) for (let x = 0; x < 44; x++) { const c = b.get(x, y); if (c) L.push([x - 22, y - 32, css(c), hash2(x, y, 88)]); } return L; }
/* занялась одна — огонь перекидывается на соседние */
function burnWebs(x0, x1, y = 1e9, h = 90) { if (!G.props) return 0; let n = 0; for (const p of G.props) if (p.K.web && p.s === 'ok' && p.x > x0 && p.x < x1 && Math.abs(p.y - Math.min(y, p.y + h)) < h) { p.s = 'gone'; const m = clamp((x0 + x1) / 2 - p.x, -13, 13); WEBF.push({ p, L: webPix(p), ox: m, oy: -6, t: 0 }); n++; } if (n) snd('flame', (x0 + x1) / 2, .5); return n; }
function stepWebs(dt) {
  for (const q of WEBF) { const p = q.p, was = q.t; q.t += dt; if (Math.random() < dt * 30) { const i = pick(q.L); if (i) part(p.x + i[0], p.y + i[1], rnd(-10, 10), rnd(-50, -14), rnd(.3, .9), pick(C.ember), { g: -20, glow: true, floor: false }); } if (was < .3 && q.t >= .3) burnWebs(p.x - 54, p.x + 54, p.y, 60); if (q.t > WEBT) { q.gone = 1; for (let i = 0; i < 9; i++) part(p.x + rnd(-11, 11), p.y - rnd(4, 26), rnd(-8, 8), rnd(-20, 6), rnd(.8, 1.7), pick([C.ash[0], C.ash[1], C.ember[1]]), { g: 14, drag: 2, floor: false }); } }
  if (WEBF.length) WEBF.splice(0, WEBF.length, ...WEBF.filter(q => !q.gone));
}
function drawWebs(SX, SY) {
  for (const q of WEBF) {
    const p = q.p, X0 = Math.round(SX(p.x)), Y0 = Math.round(SY(p.y)), r = q.t / WEBT * 46, T = G.t * 14 | 0; for (const [x, y, c, h] of q.L) { const d = r - Math.hypot(x - q.ox, y - q.oy) - h * 7; if (d > 9) continue; if (d < 0) { g.fillStyle = c; g.fillRect(X0 + x, Y0 + y, 1, 1); continue; } g.fillStyle = d < 2 ? '#fff5cc' : d < 4.5 ? '#fbb044' : d < 7 ? '#ec7c24' : '#8f2a10'; g.fillRect(X0 + x, Y0 + y, 1, 1); if (d < 6 && h < .34) { const n = 2 + (hash2(x, T, 5) * 5 | 0); g.fillStyle = '#ec7c24'; g.fillRect(X0 + x, Y0 + y - n, 1, n); g.fillStyle = '#ffdc82'; g.fillRect(X0 + x, Y0 + y - (n >> 1), 1, n >> 1); } }
    addLight(p.x, p.y - 16, 70, '#ff8a3a', Math.sin(clamp(q.t / WEBT, 0, 1) * Math.PI), .26);
  }
}

/* ---------- стога в Хольме ---------- */
/* горит снизу вверх, жжёт всех, кто рядом; наутро остаётся чёрная копна */
const RICKS = [{ id: 'rick0', x: 3074, w: 62, h: 58, seed: 1802 }, { id: 'rick1', x: 3118, w: 40, h: 38, seed: 1803 }], RICKT = 6.4, RICKCH = ramp('#090607 #0e0a09 #140e0c #1c1512 #281e19 #382b24 #4b3d33');
for (const q of RICKS) q.t = 0;
const rickArt = q => made('rick' + q.id, () => { const w = q.w + 20, h = q.h + 24, b = new Buf(w, h), s = new Buf(w, h), hot = new Buf(w, h), F = h - 4; hayrick(s, w / 2, F, q.w, q.h, q.seed); hayrick(b, w / 2, F, q.w, q.h, q.seed, { r: RICKCH }); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (b.get(x, y)) { const n = vnoise(x / 3.4, y / 2.6, q.seed + 9); if (n > .78 && y > h * .3) hot.set(x, y, HOLM.ember[n > .9 ? 3 : n > .84 ? 2 : 1]); } return { cv: b.canvas(), hot: hot.canvas(), top: Array.from({ length: w }, (_, x) => { for (let y = 0; y < h; y++) if (s.get(x, y)) return y; return h; }), w, h }; });
function lightRick(q) { if (q.t > 0 || G.taken[q.id] || LAND.id !== 'holm') return; q.t = .001; snd('flame', q.x, 1.3); if (!G.seen.rick) { G.seen.rick = 1; later(1.6, () => { if (LAND.id === 'holm') solvSay(G.taken.goat ? 'Сначала козёл, теперь стога…' : 'Сено-то тебе что сделало?', 4.2, 'nEars', 1.8); }); } }
const rickHot = (q, x, r) => Math.abs(x - q.x) < q.w / 2 + r;
function stepRicks(dt) {
  if (LAND.id !== 'holm') return; for (const q of RICKS) {
    if (G.taken[q.id]) { q.t = 0; continue; } if (!(q.t > 0)) { if (Math.abs(P.x - q.x) < 420 && (G.patches.some(p => rickHot(q, p.x, 6)) || G.flames.some(f => rickHot(q, f.x, 0)) || G.bombs.some(b => rickHot(q, b.x, 0) && b.y > ground(q.x) - q.h) || G.foes.some(f => f.burnT > 0 && !f.dead && rickHot(q, f.x, -6)))) lightRick(q); continue; }
    const was = q.t, k = (q.t += dt) / RICKT, g0 = ground(q.x); if (Math.random() < dt * 34) part(q.x + rnd(-q.w, q.w) * .4, g0 - q.h * rnd(.2, 1.1), rnd(-14, 34), rnd(-100, -36), rnd(.7, 2), pick(C.ember), { g: -18, glow: true, floor: false, s: Math.random() < .3 ? 2 : 1 }); if (Math.floor(q.t * 1.8) !== Math.floor(was * 1.8)) snd('flame', q.x, .4); if (was < 1.3 && q.t >= 1.3) for (const o of RICKS) if (o !== q && Math.abs(o.x - q.x) < 80) lightRick(o);
    if (k > .08 && k < .94) { for (const f of G.foes) if (foeAlive(f) && rickHot(q, f.x, f.r) && Math.abs(f.y - g0) < 40) soakEl(f, 'fire', dt * 1.1); if (rickHot(q, P.x, 4) && Math.abs(P.y - g0) < 34 && !(P.inv > 0) && P.state !== 'die') soakEl(P, 'fire', dt * .9); }
    if (k >= 1) { q.t = 0; q.at = G.t; G.taken[q.id] = 1; FX.dust(q.x, 12, 24, 60); FX.embers(q.x, g0 - q.h * .6, 24, 110); }
  }
}
function drawRicks(X, Y, w) {
  for (const q of RICKS) {
    const done = G.taken[q.id]; if (!done && !(q.t > 0)) continue; const x = X(q.x), y0 = Y(ground(q.x)); if (x < -60 || x > w + 60) continue; const A = rickArt(q), k = done ? 1 : q.t / RICKT, L = x - A.w / 2, T = y0 - A.h + 4;
    if (done) { g.drawImage(A.cv, L, T); const c = q.at === undefined ? 0 : 1 - (G.t - q.at) / 14; if (c > 0) { g.globalAlpha = c * (.8 + .2 * Math.sin(G.t * 3 + q.x)); g.drawImage(A.hot, L, T); g.globalAlpha = 1; addLight(q.x, ground(q.x) - 10, 50, '#ff7a30', .5 * c, .14 * c); } continue; }
    const line = i => clamp(A.h - (k * 1.25 - .05) * A.h + (vnoise(i / 9, 2, q.seed) - .5) * 22 + Math.sin(G.t * 5 + i * .3) * 1.6, A.top[i], A.h) | 0; for (let i = 0; i < A.w; i += 2) { const c = line(i); if (c < A.h) { g.drawImage(A.cv, i, c, 2, A.h - c, L + i, T + c, 2, A.h - c); g.drawImage(A.hot, i, c, 2, A.h - c, L + i, T + c, 2, A.h - c); } }
    for (let i = 7, n = 0; i < A.w - 6; i += 9, n++) { const c = line(i); if (c < A.h - 3 && (c > A.top[i] || k < .9)) (n % 3 === 1 && q.w > 50 ? fireMid : fireSm).put(L + i, T + c + 5, n * 1.7, (.66 + .2 * Math.sin(G.t * 7 + n * 2)) * clamp((1 - k) * 7, 0, 1)); } addLight(q.x, ground(q.x) - q.h * clamp(k * 1.1, .2, 1), 130, '#ff8a34', clamp((1 - k) * 6, .3, 1), .26);
  }
}

/* клинок и взрыв трогают не только врагов */
function worldEl(x0, x1, y1, w, o) {
  const g0 = ground((x0 + x1) / 2); if (o.blast || o.burns || P.burn > 0 || arm().hot) { burnWebs(x0 - 10, x1 + 10, y1); if (LAND.id === 'holm') for (const q of RICKS) if (x1 > q.x - q.w / 2 && x0 < q.x + q.w / 2 && y1 > ground(q.x) - q.h) lightRick(q); }
  if (P.coat && P.coat.k === 'ice' && LAND.slog && y1 > g0 - 12) for (const x of [x0 + 4, (x0 + x1) / 2, x1 - 4]) if (freezeMire(x)) break;
}
{ const smite0 = smite; smite = function (x0, x1, y0, y1, dir, w, seen, o = {}) { if (!o.foe) worldEl(Math.min(x0, x1), Math.max(x0, x1), y1, w, o); return smite0(x0, x1, y0, y1, dir, w, seen, o); }; }
