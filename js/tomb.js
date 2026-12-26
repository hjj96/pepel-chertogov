'use strict';
/* Усыпальница под курганом: спуск, зал спящих, обвал, ход под секирами, зал свечей, сокровищница, зал плакальщиц и пещера с ладьёй.
   Здесь только рисунок. Камень тот же, что на тракте, но холодный: резьба, столпы и саркофаги рисуются прежними руками в другом тоне. */

const TOMB = {
  stone: ramp('#11151a #1d242a #2c353b #3e494e #556163 #707c79 #929b90 #bbbfa9'),
  warm: ramp('#15110e #231c16 #362b20 #4c3d2c #65523b #80694b #a08760 #c6ae82'),
  blue: ramp('#0e131a #18212b #25323e #354754 #4a5f6a #64797f #869894 #b0bba9'),
  lichen: ramp('#18231f #263831 #38513f #506c50 #71875f'),
  deep: hex('#06080a'), air: ramp('#0a0e12 #111920 #1a262e #25353e #33474f #435a60 #577072 #6f8984'),
};
/* на время рисования резной камень и мох берут другой тон */
const inTone = (r, fn) => { const a = HUE.carve.slice(), m = HUE.moss.slice(), put = (t, s) => s.forEach((v, i) => { t[i] = v; }); put(HUE.carve, r); put(HUE.moss, TOMB.lichen); try { return fn(); } finally { put(HUE.carve, a); put(HUE.moss, m); } };
const pal = (r, k) => r[clamp(k | 0, 0, r.length - 1)];

/* ---------- стены и своды ---------- */
/* длинные тёсаные блоки: у каждого камня одно пятно, швы мягкие, ряби нет */
function blocks(b, x0, x1, y1, y0, seed, o = {}) {
  const r = HUE.carve, lo = o.lo ?? 2; let y = y1;
  for (let row = 0; y > y0; row++) {
    const h = 15 + (hash2(row, 1, seed) * 3 | 0) * 3, yT = y - h; let x = x0 - (hash2(row, 2, seed) * 44 | 0);
    while (x < x1) {
      const w = 34 + (hash2(x, row, seed) * 44 | 0), q = hash2(x, row, seed + 1), k = lo + (q > .8 ? 1 : q < .22 ? -1 : 0), lit = hash2(x, row, seed + 2) > .5;
      for (let j = Math.max(0, y0 - yT); j < h; j++) for (let i = Math.max(0, x0 - x); i < w; i++) {
        const px = x + i, py = yT + j; if (px >= x1) break; if (o.clip && !o.clip(px, py)) continue; let c = k;
        if (j === h - 1 || i === w - 1 || (i < 1 || i > w - 3) && (j < 1 || j > h - 3)) c = lo - 2; else if (j === 0) c = k + (lit ? 1 : 0); else if (i === w - 2) c = k + (lit ? 1 : 0); else if (vnoise(px / 14, py / 6, seed + 3) > .72) c = k + 1;
        b.set(px, py, pal(r, Math.max(0, c)));
      } x += w;
    } y = yT;
  }
}
/* стоячие плиты у пола: каждая своей высоты, левый бок в тени, на иных выбит знак */
function slabs(b, x0, x1, base, h, seed, o = {}) {
  const r = HUE.carve, R = rng(seed), lo = o.lo ?? 3;
  for (let x = x0, n = 0; x < x1; n++) {
    let w = R.int(26, 42); if (x1 - x - w < 18) w = x1 - x; const t = base - h + R.int(-6, 4), k = lo + (R() > .7 ? 1 : 0), L = R.int(2, 5), q = R.int(3, 7), s = R.int(1, 999), sign = R();
    for (let i = 0; i < w - 1; i++) { const e = Math.min(i, w - 2 - i), top = Math.round(t + (e < q ? q - Math.sqrt(Math.max(0, q * q - (q - e) * (q - e))) : 0) + (vnoise(i / 8, 1, s) - .5) * 3); for (let y = top; y < base; y++) { if (o.clip && !o.clip(x + i, y)) continue; const v = vnoise((x + i) / 12, y / 17, s); b.set(x + i, y, pal(r, i < L ? k - 2 : y - top < 2 ? k + 2 - (y - top) : i > w - 4 ? k + 1 : k + (v > .68 ? 1 : v < .24 ? -1 : 0))); } }
    for (let y = t + 5; y < base; y++) if (!o.clip || o.clip(x + w - 1, y)) b.set(x + w - 1, y, r[0]);
    if (!o.plain && w > 28 && sign < .42 && (!o.clip || o.clip(x + w / 2, base - h * .6))) { const cx = x + w / 2 + 1 | 0, cy = base - h * .58 | 0; if (sign < .14) volute(b, cx, cy, 8, r, k); else if (sign < .28) shipSign(b, cx - 11, cy - 5, r, k); else for (let j = 0; j < 3; j++) { rune9(b, cx + 1, cy - 11 + j * 9, s + j * 4, r[k + 2]); rune9(b, cx, cy - 11 + j * 9, s + j * 4, r[Math.max(0, k - 3)]); } }
    x += w;
  }
}
/* завиток и ладья: знаки, что выбиты на плитах */
function volute(b, x, y, n, r, k) { const p = [], q = []; for (let a = 0; a < 13.2; a += .34) { const d = 1 + a / 13.2 * n; p.push(Math.round(x + Math.cos(a) * d), Math.round(y + Math.sin(a) * d)); q.push(Math.round(x + Math.cos(a) * d) + 1, Math.round(y + Math.sin(a) * d) + 1); } b.path(q, pal(r, k + 1)); b.path(p, pal(r, k - 3)); }
function shipSign(b, x, y, r, k) { const L = [[0, 0, 2, 6, 6, 9, 17, 9, 21, 6, 23, -1], [2, 6, 21, 6], [11, 9, 11, -5], [5, -4, 18, -4, 18, 3, 5, 3, 5, -4]]; for (const p of L) b.path(p.map((v, i) => i % 2 ? y + v + 1 : x + v + 1), pal(r, k + 1)); for (const p of L) b.path(p.map((v, i) => i % 2 ? y + v : x + v), pal(r, k - 3)); }
/* каменный пояс: полка со светлым верхом и тенью под ней */
function beltCourse(b, x0, x1, y, h, seed, o = {}) { const r = HUE.carve, k = o.lo ?? 3; b.rect(x0, y, x1 - x0, h, wash(r, k, 22, 6, seed)); b.rect(x0, y, x1 - x0, 1, r[k + 3]); b.rect(x0, y + 1, x1 - x0, 1, r[k + 1]); b.rect(x0, y + h - 1, x1 - x0, 1, r[0]); b.rect(x0, y + h, x1 - x0, 2, r[1]); if (o.runes) for (let x = x0 + 7; x < x1 - 6; x += 9) { if (hash2(x, 3, seed) < .16) continue; const n = hash2(x, 4, seed) * 9 | 0; rune9(b, x + 1, y + 3, n, r[k + 2]); rune9(b, x, y + 3, n, r[0]); } if (o.weave) for (let x = x0 + 2; x + 22 < x1; x += 24) chisel(b, x, y + 2, 21, h - 4, 'weave', r, k, 1); }
/* ложный свод: ряды плит нависают друг над другом. y — нижний край, выше — земля и чернота */
function corbels(b, x0, x1, y, seed, o = {}) {
  const r = HUE.carve, n = o.n || 4, D = TOMB.deep; b.rect(x0, 0, x1 - x0, Math.max(0, y - n * 10), (x, yy) => { const u = (y - n * 10 - yy) / 60, c = vnoise(x / 15, yy / 9, seed) > .58 ? r[1] : r[0]; return mix(c, D, clamp(u, .2, 1)); });
  for (let i = n - 1; i >= 0; i--) { const yb = y - i * 10; for (let x = x0 - (hash2(i, 1, seed) * 40 | 0); x < x1;) { const w = 40 + (hash2(x, i, seed) * 50 | 0), k = (hash2(x, i, seed + 1) > .6 ? 3 : 2) - (i > 1 ? 1 : 0), drop = hash2(x, i, seed + 2) > .8 ? 2 : 0; for (let e = Math.max(0, x0 - x); e < w && x + e < x1; e++) { const px = x + e; for (let j = 0; j < 11 + drop; j++) b.set(px, yb - 11 + j, pal(r, j > 9 + drop ? 0 : e === w - 1 ? 0 : j === 9 + drop ? k + 1 : j < 1 ? k - 1 : k)); b.set(px, yb + drop, r[0]); } x += w; } }
}
/* чем выше, тем темнее: у свода остаются только очертания */
function duskUp(b, x0, x1, Y, h0, h1, k = .95) { for (let x = Math.max(0, x0); x < x1; x++) { const base = Y(x), t = Math.max(0, base - h0 + 20); for (let y = 0; y < t; y++) { const i = y * b.w + x, c = b.d[i]; if (!c) continue; const u = (base - y - h0) / (h1 - h0) + (vnoise(x / 26, y / 15, 811) - .5) * .22; if (u > 0) b.d[i] = mix(c, TOMB.deep, Math.min(1, Math.round(clamp(u, 0, 1) * 9) / 9) * k); } } }
/* корни из свода: висят плетьми, у концов тоньше */
function rootsUp(b, x, y, len, seed) { const R = rng(seed), r = ramp('#1d1712 #35291e #54422e #7a6344'); const go = (px, py, l, w, a) => { for (let i = 0; i < l; i++) { const u = i / l, q = Math.max(1, Math.round(w * (1 - u))); a += (R() - .5) * .5 - a * .12; px += a; b.rect(px - q / 2, py + i, q + 1, 1, r[0]); b.rect(px - q / 2 + 1, py + i, q, 1, r[1 + (u < .5 ? 1 : 0)]); if (q > 1) b.set(px + q / 2, py + i, r[3]); if (l > 18 && R() < .05) go(px, py + i, l * (1 - u) * .5, w * .5, R.pick([-1, 1]) * .7); } }; go(x, y, len, R.range(2, 4), R.range(-.3, .3)); }
/* сводчатый проём: за ним видна даль. low — высота ограды внизу */
function openArch(b, x, base, w, h, seed, o = {}) {
  const r = HUE.carve, hw = w / 2, rise = hw * (o.rise ?? .86), sp = base - h + rise, low = o.low ?? 16, d = (px, py) => py > sp ? Math.abs(px + .5 - x) - hw : (Math.hypot((px + .5 - x) / hw, (py + .5 - sp) / rise) - 1) * Math.min(hw, rise), R = 11;
  for (let y = Math.floor(base - h - R - 3); y < base; y++) for (let px = Math.floor(x - hw - R - 2); px < x + hw + R + 2; px++) {
    const e = d(px, y); if (e >= R) continue; const left = px < x;
    if (e < 0) { if (e > -7 && left && y > sp - rise * .6 || e > -4 && y < sp && px < x + hw * .5) b.set(px, y, r[e > -2 ? 0 : 1]); else if (y > base - low) b.set(px, y, pal(r, y - base + low < 1 ? 6 : y - base + low < 2 ? 5 : y - base + low > low - 2 ? 0 : 2 + (hash2((px + (y > base - low * .5 ? 9 : 0)) / 19 | 0, y > base - low * .5 ? 1 : 0, seed) > .55 ? 1 : 0) - ((px + (y > base - low * .5 ? 9 : 0)) % 19 === 0 ? 2 : 0))); else if (y >= 0 && y < b.h && px >= 0 && px < b.w) b.d[y * b.w + px] = 0; }
    else if (y > sp) { const row = (y - sp) / 13 | 0, ry = (y - sp | 0) % 13; b.set(px, y, ry === 12 || e > R - 1.2 ? r[0] : pal(r, (left ? 3 : 4) + (ry === 0 ? 1 : 0) + (e < 1 && !left ? 1 : 0) + (hash2(row, left ? 1 : 2, seed) > .6 ? 1 : 0))); }
    else { const n = Math.max(7, Math.round(w * 1.7 / 13) | 1), a = Math.atan2((sp - y) / rise, (px + .5 - x) / hw) / Math.PI * n, i = Math.floor(a), t = a - i, key = i === n >> 1; b.set(px, y, t < .09 || e > R - 1.2 ? r[0] : e < 1.2 ? r[1] : pal(r, (px > x ? 4 : 3) + (i & 1) + (key ? 1 : 0) + (e > R - 3 && px > x ? 1 : 0))); }
  }
}
/* ниша для мёртвого: полка, стойки и притолока. x — середина, y — верх полки */
function berth(b, x, y, w, h, seed, o = {}) {
  const r = HUE.carve, a = Math.round(x - w / 2), t = y - h, D = TOMB.deep; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const e = Math.min(i, w - 1 - i), q = 8, cut = j < q && e < q && Math.hypot(q - e - .5, q - j - .5) > q; if (cut) continue; const u = j / h; b.set(a + i, t + j, i < 5 ? r[u < .3 ? 0 : 1] : i > w - 4 ? r[2] : mix(r[u > .72 ? 1 : 0], D, u < .3 ? .75 : u < .6 ? .5 : .25)); }
  for (const s of [-1, 1]) { const px = s < 0 ? a - 7 : a + w; b.rect(px, t + 4, 7, h - 4, wash(r, s < 0 ? 3 : 4, 7, 13, seed + s)); b.rect(px + (s < 0 ? 6 : 0), t + 6, 1, h - 6, r[s < 0 ? 5 : 1]); b.rect(px + (s < 0 ? 0 : 6), t + 4, 1, h - 4, r[s < 0 ? 0 : 6]); }
  b.rect(a - 10, t - 7, w + 20, 11, wash(r, 4, 19, 6, seed + 5)); b.rect(a - 10, t - 7, w + 20, 1, r[7]); b.rect(a - 10, t - 6, w + 20, 1, r[5]); b.rect(a - 10, t + 3, w + 20, 1, r[0]); b.rect(a - 10, t - 7, 2, 11, r[2]); for (let i = 0; i < 5; i++) { const px = Math.round(lerp(a + 4, a + w - 6, i / 4)), n = hash2(i, seed, 5) * 9 | 0; rune9(b, px + 1, t - 4, n, r[6]); rune9(b, px, t - 4, n, r[1]); }
  b.rect(a - 10, y, w + 20, 7, wash(r, 4, 23, 5, seed + 6)); b.rect(a - 10, y, w + 20, 1, r[7]); b.rect(a - 10, y + 1, w + 20, 1, r[6]); b.rect(a - 10, y + 6, w + 20, 1, r[0]); b.rect(a - 6, y + 7, w + 12, 3, r[1]); for (let i = 0; i < w - 8; i += 11) b.path([a + 6 + i, y + 5, a + 9 + i, y + 3, a + 12 + i, y + 5], r[1]);
}

/* ---------- мёртвые ---------- */
/* уложен по обычаю: на спине, руки на груди, клинок вдоль тела. Отвёрнутый лежит на боку, видна только спина */
const P_LAID = pose({ ln: -1, hdy: .6, ax: 5.4, ay: 5.4, ab: 4, wa: 76, bx: 5, by: 3.4, bb: 4, f1x: 2.6, f1p: .3, f2x: .4, f2p: .1, nod: -3, lid: 0, rot: -89 });
function laidArt(look, o = {}) { const q = new Buf(120, 74), p = pose({ ...P_LAID, ...(o.pose || {}) }); if (o.rear) p.rear = 1; drawHuman(q, 60, 62, p, { ...LOOK[look], cape: null, tails: [], ...(o.bare ? { weapon: null } : {}) }, null); q.outline(EDGE); return q; }
function layDead(b, x, y, look, o = {}) { const q = laidArt(look, o), D = TOMB.deep, k = o.dark ?? .42; b.blit(q, Math.round(x) - 60, Math.round(y) - 62 + (o.dy || 0), !!o.flip, c => mix(c, D, k)); }

/* ---------- утварь ---------- */
/* факел на стене: железная лапа и просмолённая голова. Пламя живёт отдельно */
const SCONCES = [];
function sconce(b, x, y, o = {}) { const m = HUE.iron, w = HUE.wood; b.rect(x - 3, y + 6, 6, 9, m[1]); b.rect(x - 3, y + 6, 6, 1, m[4]); b.rect(x + 2, y + 7, 1, 7, m[3]); b.path([x, y + 11, x + 6, y + 8, x + 7, y + 1], m[2], 2); b.path([x + 1, y + 11, x + 7, y + 8], m[4]); b.path([x + 5, y + 9, x + 8, y - 5], w[2], 3); b.path([x + 6, y + 9, x + 9, y - 5], w[5]); b.rect(x + 5, y - 8, 7, 5, hex('#1b1410')); b.rect(x + 5, y - 8, 7, 1, hex('#4a2a18')); b.rect(x + 4, y - 1, 7, 2, m[3]); SCONCES.push([x + 8, y - 8 - WORLD_UP, o.k || 1]); }
/* тканый полог: полосы, ладья с щитами, низ истлел */
function tapestry(b, x, y, w, h, seed, o = {}) {
  const C = o.c || ramp('#2a0e10 #4d191a #742a24 #974036'), G = ramp('#5c4a2a #8d7440 #c0a263'), a = Math.round(x - w / 2), wd = HUE.wood; b.rect(a - 5, y - 4, w + 10, 3, wd[4]); b.rect(a - 5, y - 4, w + 10, 1, wd[6]); b.rect(a - 5, y - 2, w + 10, 1, wd[1]); for (const q of [a - 7, a + w + 4]) { b.rect(q, y - 5, 3, 5, G[1]); b.set(q + 1, y - 5, G[2]); }
  for (let i = 0; i < w; i++) { const f = Math.sin(i / w * Math.PI * 5 + seed), cut = h - 5 + (vnoise(i / 4, 2, seed) * 16 | 0) - (Math.abs(i / w - .5) < .36 ? 0 : 5); for (let j = 0; j < cut; j++) { if (vnoise(i / 5, j / 6, seed + 3) > .86 && j > h * .4) continue; let c = C[clamp(1 + (f > .35 ? 1 : f < -.5 ? -1 : 0) + (j < 3 ? -1 : 0), 0, 3)]; if (i < 2 || i > w - 3 || j === 5 || j === 6 || j === h - 14 || j === h - 13) c = G[f > 0 ? 1 : 0]; b.set(a + i, y + j, c); } }
  const g1 = G[2], cx = x, cy = y + h * .44 | 0, S = w / 40; const P = (p, c) => b.path(p.map((v, i) => Math.round(i % 2 ? cy + v * S : cx + v * S)), c); b.poly([-15, 0, -12, 6, -7, 9, 7, 9, 12, 6, 15, 0].map((v, i) => i % 2 ? cy + v * S : cx + v * S), G[1]); P([-15, 0, -16, -7, -13, -9], g1); P([15, 0, 16, -7, 13, -10, 11, -8], g1); P([0, 0, 0, -18], g1); b.rect(Math.round(cx - 9 * S), Math.round(cy - 17 * S), Math.round(18 * S), Math.round(12 * S), (px, py) => ((px - cx) / S / 4.5 | 0) & 1 ? G[2] : C[3]); for (const q of [-9, -3, 3, 9]) b.ellipse(cx + q * S, cy + 1, 2.4, 2.4, g1); for (let i = -14; i < 15; i += 7) P([i - 3, 13, i, 11, i + 3, 13, i + 6, 11], G[0]);
}
/* груда золота: пятно, по нему монеты, кубки и цепи */
function hoard(b, x, base, w, h, seed) {
  const g0 = HUE.gold, R = rng(seed), top = i => { const u = i / (w / 2); return h * Math.pow(Math.max(0, 1 - u * u), .8) * (.86 + vnoise((x + i) / 6, 1, seed) * .28); };
  for (let i = -w / 2 | 0; i <= w / 2; i++) { const t = Math.round(top(i)); for (let j = 0; j < t; j++) { const u = j / Math.max(1, t), n = vnoise((x + i) / 4.2, (base - j) / 3, seed + 1), k = (i > 0 ? 3 : 2) + (u > .8 ? 1 : 0) - (u < .2 ? 1 : 0) + (n > .7 ? 1 : n < .3 ? -1 : 0); b.set(x + i, base - 1 - j, pal(g0, clamp(k, 0, 5))); } }
  for (let i = 0; i < w * .8; i++) { const q = R.range(-.46, .46) * w, t = top(q), y = base - R() * t; if (t < 3) continue; const c = R() > .4 ? g0[5] : g0[4]; b.rect(x + q, y, R() < .3 ? 3 : 2, 1, c); b.set(x + q, y + 1, g0[1]); } for (let i = 0; i < w / 14; i++) { const q = R.range(-.44, .44) * w; b.rect(x + q, base - 1, 3, 1, g0[4]); }
  const at = u => [x + u * w * .5, base - top(u * w * .5)]; if (w > 34) { const [cx, cy] = at(R.range(-.3, .1)); b.poly([cx - 4, cy - 9, cx + 4, cy - 9, cx + 2, cy - 4, cx + 1, cy - 2, cx + 1, cy + 1, cx - 1, cy + 1, cx - 1, cy - 2, cx - 2, cy - 4], g0[4]); b.rect(cx - 4, cy - 9, 8, 1, g0[5]); b.rect(cx + 2, cy - 8, 1, 4, g0[2]); b.rect(cx - 3, cy + 1, 6, 1, g0[3]); const [sx, sy] = at(.42); swordGrave(b, sx | 0, sy + 5 | 0, 3); }
}
/* щит на стене */
function wallShield(b, x, y, r0, a, c, seed = 0) { const w = HUE.wood, m = HUE.iron; b.ellipse(x - 1, y + 2, r0 + 1, r0 + 1, hex('#0b0d10')); b.ellipse(x, y, r0 + .5, r0 + .5, w[1]); b.ellipse(x, y, r0 - .6, r0 - .6, (px, py) => { const u = px + .5 - x, v = py + .5 - y, q = u * v > 0, sh = u * .5 - v > r0 * .2 ? 1 : u * .5 - v < -r0 * .5 ? -1 : 0, R = q ? a : c; return R[clamp(1 + sh, 0, R.length - 1)]; }); for (let i = -2; i < 3; i++) b.rect(x + i * r0 * .36, y - Math.sqrt(1 - (i * .36) ** 2) * r0 * .9, 1, Math.sqrt(1 - (i * .36) ** 2) * r0 * 1.8, (px, py, k) => k ? mix(k, INK, .32) : 0); b.ellipse(x, y, r0 * .3, r0 * .3, m[1]); b.ellipse(x + .5, y - .6, r0 * .22, r0 * .22, m[4]); if (seed & 1) { b.path([x + r0 * .2, y - r0 * .9, x + r0 * .5, y - r0 * .2, x + r0 * .4, y + r0 * .3], w[0]); } }
const PAINT = { red: ramp('#4a1614 #7a2620 #a33c2c'), blue: ramp('#1d3340 #2d5262 #467787'), ochre: ramp('#6a4e22 #9a7a36 #c6a556'), bone: ramp('#6b6350 #9c927a #c8bfa2'), black: ramp('#15171a #262a2e #3c4246') };
/* восковой наплыв: десятки огарков срослись */
function waxHeap(b, x, base, w, n, seed) { const R = rng(seed), W3 = ramp('#6b5d40 #98875f #c4b387 #e8dcb6'); for (let i = -w / 2 | 0; i < w / 2; i++) { const u = i / (w / 2), t = Math.round((1 - u * u) * 5 * (.6 + vnoise((x + i) / 4, 1, seed) * .8)); for (let j = 0; j < t; j++) b.set(x + i, base - 1 - j, W3[j === t - 1 ? 3 : j > t - 3 ? 2 : 1]); if (hash2(i, 2, seed) > .8) for (let j = 0; j < 3 + hash2(i, 3, seed) * 6; j++) b.set(x + i, base + j, W3[1]); } candles(b, x, base - 3, n, seed); }

/* ---------- даль ---------- */
/* дымка подземного зала: у пола светлее, к своду чернота */
function gloom(w, h, seed) { const r = TOMB.air, b = new Buf(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const e = smooth(x / w), f = q => vnoise(q / 90, y / 34, seed) * .7 + vnoise(q / 31, y / 13, seed + 1) * .3, n = lerp(f(x), f(x - w), e), t = clamp((y / h - .12) / .88, 0, 1); b.d[y * w + x] = r[clamp(Math.pow(t, 1.25) * 7.4 + (n - .5) * 2.6 | 0, 0, 7)]; } return calm(b, 2); }
/* стена с рядами проёмов: два яруса, в нишах огоньки */
function arcade(w, h, base, o) {
  const b = new Buf(w, h), r = o.r, R = rng(o.seed), P = []; for (let x = -R.int(0, 30); x < w + 60;) { const s = R.range(o.step[0], o.step[1]); P.push([x, s]); x += s; } const top = o.top;
  b.rect(0, 0, w, base, (x, y) => { const u = clamp((base - y - top * .62) / (h * .55), 0, 1); return mix(r[vnoise(x / 26, y / 15, o.seed) > .62 ? 2 : 1], r[0], Math.round(u * 6) / 6); });
  const hole = (x, y0, ww, hh) => { const hw = ww / 2, sp = y0 - hh + hw; for (let y = Math.floor(y0 - hh); y < y0; y++) for (let px = Math.floor(x - hw - 3); px <= x + hw + 3; px++) { const e = (y > sp ? Math.abs(px + .5 - x) : Math.hypot(px + .5 - x, y + .5 - sp)) - hw; if (e < 0) { if (px >= 0 && px < w && y >= 0) b.d[y * w + px] = 0; } else if (e < 2.4) b.set(px, y, px > x || y < sp - hw * .4 ? r[4] : r[3]); } };
  for (const [x, s] of P) { if (o.gap && o.gap(x + s / 2)) continue; hole(x + s / 2, base + 2, s - o.w, top * .6); if (o.two) { const c = s > 60 ? 2 : 1; for (let i = 0; i < c; i++) hole(x + s * (i + .5) / c, base - top * .74, s * .2, top * .22); } }
  for (const [x, s] of P) { if (o.gap && (o.gap(x + s / 2) && o.gap(x - 10))) continue; const pw = o.w; b.rect(x - pw / 2, base - top * .62, pw, top * .62 + 2, (px, y) => { const u = (px + .5 - x) / pw + .5; return r[u < .3 ? 1 : u < .74 ? 2 : 4]; }); b.rect(x - pw / 2 - 3, base - top * .42, pw + 6, 4, r[3]); b.rect(x - pw / 2 - 3, base - top * .42, pw + 6, 1, r[5]); b.rect(x - pw / 2 - 3, base - 8, pw + 6, 10, r[2]); b.rect(x - pw / 2 - 3, base - 8, pw + 6, 1, r[4]); }
  b.rect(0, base - top * .7, w, 3, (x, y, c) => c ? r[y < base - top * .7 + 1 ? 4 : 3] : 0); b.rect(0, base, w, h - base, r[1]); b.rect(0, base, w, 1, r[4]); if (o.gap) for (let x = 0; x < w; x++) if (o.gap(x)) for (let y = 0; y < base; y++) b.d[y * w + x] = 0; return calm(b);
}
/* завалы вдали: глыбы, обломанные столпы, мечи и сидящие короли */
function ruins(w, h, base, o) {
  const b = new Buf(w, h), r = o.r, R = rng(o.seed), hr = Array.from({ length: 8 }, (_, i) => pal(r, i * r.length / 8)); for (let x = 0; x < w; x++) { const t = base - 5 - vnoise(x / 60, 1, o.seed) * o.hill - vnoise(x / 17, 2, o.seed) * 4; b.rect(x, t, 1, h - t, r[1]); b.set(x, Math.round(t), r[3]); }
  for (let x = R.range(0, 40); x < w; x += R.range(o.step[0], o.step[1])) { const y = base - vnoise(x / 60, 1, o.seed) * o.hill * .8, q = R(); if (o.gap && o.gap(x)) continue; if (q < .34) for (let i = 0; i < R.int(2, 4); i++) boulderOf(b, x + R.range(-20, 20), y + 2, R.range(18, 38), R.range(10, 24), R.int(1, 900), { r: hr, moss: 0 }); else if (q < .62) { const ph = R.range(o.th[0], o.th[1]), pw = R.range(12, 20); b.rect(x - pw / 2, y - ph, pw, ph, (px, py) => py < y - ph + 5 + vnoise(px / 3, 1, 7) * 9 - 6 ? 0 : r[px < x - pw * .2 ? 1 : px < x + pw * .28 ? 2 : 4]); b.rect(x - pw / 2 - 3, y - 7, pw + 6, 7, r[2]); b.rect(x - pw / 2 - 3, y - 7, pw + 6, 1, r[4]); } else if (q < .8) { for (let i = 0; i < 3; i++) { const X = x + i * 11 + R.range(-3, 3), l = R.range(16, 28), k = R.range(-4, 4); b.path([X, y, X + k, y - l], r[4], 2); b.path([X + k - 4, y - l + 5, X + k + 4, y - l + 5], r[4]); } } else liege(b, x, y + 2, R.range(o.th[0], o.th[1] * 1.2) | 0, R.int(1, 99), { r: hr, moss: 0 }); }
  return calm(b);
}
/* ближние столпы: тёмные, с холодной кромкой, между ними цепи и корни */
function pillarsNear(w, h, base, o) {
  const b = new Buf(w, h), r = o.r, R = rng(o.seed); b.rect(0, base, w, h - base, r[1]); b.rect(0, base, w, 1, r[3]);
  for (let x = R.range(10, 60); x < w; x += R.range(o.step[0], o.step[1])) { if (o.gap && o.gap(x)) continue; const pw = R.range(o.w[0], o.w[1]); b.rect(x - pw / 2, 0, pw, base, (px, y) => { const u = (px + .5 - x) / pw + .5, k = u < .34 ? 0 : u < .8 ? 1 : u < .95 ? 2 : 4; return mix(r[k], r[0], clamp((base - y - 190) / 160, 0, 1)); }); for (const y of [base - 12, base - 96, base - 178]) { b.rect(x - pw / 2 - 5, y, pw + 10, 7, r[1]); b.rect(x - pw / 2 - 5, y, pw + 10, 1, r[3]); b.rect(x + pw * .2, y, pw * .3 + 5, 1, r[5]); b.rect(x - pw / 2 - 5, y + 6, pw + 10, 1, r[0]); } chisel(b, Math.round(x - pw * .1), base - 84, Math.round(pw * .52), 62, 'knot', r, 1, 1); if (R() < .5) { const cx = Math.round(x + pw + R.range(8, 40)), l = R.range(120, 250) | 0; for (let y = 0; y < l; y++) if (y % 5 < 4) b.rect(cx - (y % 10 < 5 ? 1 : 0), y + h - base - 40, y % 10 < 5 ? 3 : 1, 1, r[y % 5 ? 2 : 4]); } }
  for (let i = 0; i < w / 40; i++) { const x = R.range(0, w); if (o.gap && o.gap(x)) continue; const l = R.range(50, 170), k = R.range(1, 3); let px = x; for (let y = 0; y < l; y++) { px += Math.sin(y / 17 + x) * .3; b.rect(px, y, Math.max(1, k * (1 - y / l)), 1, r[1]); } } return calm(b);
}
