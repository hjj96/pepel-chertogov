'use strict';
/* Провалы: обломанный настил, стенки в перспективе, темнота и колья на дне.
   Дальняя половина рисуется в W.back (за героем), ближняя — в W.front (перед ним). */
const BANK = 5, WALL = 8; /* дальний край выше ближнего на BANK точек, боковая стенка видна на WALL точек */

/* пусто ли здесь на передней кромке. d — глубина от верха; плита скалывается косо, кладка ниже — целыми камнями */
/* где у провала дно */
const pitFloor = (p, x) => p.deep + 15 + Math.round(vnoise(x / 7, 3, p.x0) * 4);
function hollow(x, d, stone) {
  for (const p of PITS) {
    if (x < p.x0 - 9 || x > p.x1 + 9) continue; const l = x < (p.x0 + p.x1) / 2, e = l ? x - p.x0 : p.x1 - 1 - x, s = l ? 1 : 2; let w; if (p.id !== 'bridge' && d > pitFloor(p, x)) return false; /* ниже дна опять земля */
    if (stone) w = d < 12 ? 2 - d * .42 + (hash2(d >> 1, s, p.x0) - .5) * 2.6 : hash2((d - 12) / 13 | 0, s, p.x0) * 5 - ((d - 12) % 13 < 1 ? 1 : 0);
    else w = d < 6 ? 2 - d * .7 : (vnoise(d / 8, s, p.x0) - .3) * 9;
    return e >= w;
  } return false;
}

/* кол: заострён топором, светлый срез справа. x — середина основания, y — низ, h — высота, k — наклон */
function stake(b, x, y, h, k, w = 6, o = {}) {
  const r = o.r || HUE.wood, tip = w * 1.9, W2 = w / 2, X = x + k, t = y - h, at = u => lerp(x, X, u), n = Math.ceil(h);
  for (let j = 0; j < n; j++) { const u = j / h, c = at(u), hw = j > h - tip ? W2 * Math.max(.12, (h - j) / tip) : W2, a = Math.round(c - hw), z = Math.max(a + 1, Math.round(c + hw)), cut = j > h - tip; for (let q = a; q < z; q++) { const v = (q + .5 - a) / (z - a); b.set(q, Math.round(y - j), cut ? r[v < .4 ? 4 : v < .75 ? 6 : 7] : r[v < .22 ? 1 : v < .5 ? 3 : v < .85 ? 4 : 6]); } if (j > h - tip - 1 && j < h - tip + 1) for (let q = a; q < z; q++) b.set(q, Math.round(y - j), r[2]); }
  if (o.rope) { const q = at(o.rope); for (const d of [0, 2]) { b.rect(Math.round(q - W2) - 1, Math.round(y - h * o.rope) + d, w + 2, 1, hex('#a08a58')); b.rect(Math.round(q - W2) - 1, Math.round(y - h * o.rope) + d + 1, w + 2, 1, hex('#4a3c22')); } } b.set(Math.round(X), Math.round(t), r[7]);
}
/* железный шип: гранёный, ржавый у основания, остриё блестит */
function spike(b, x, y, h, w = 9, o = {}) {
  const m = HUE.iron, ru = HUE.rust, n = Math.ceil(h); for (let j = 0; j < n; j++) { const u = j / h, hw = w / 2 * Math.pow(1 - u, .82) + .3, a = Math.round(x - hw), z = Math.max(a + 1, Math.round(x + hw)); for (let q = a; q < z; q++) { const v = (q + .5 - x) / hw; let c = v < -.45 ? m[1] : v < .05 ? m[2] : v < .4 ? m[5] : m[3]; if (u < .3 && vnoise(q / 2.4, j / 2.4, x) > .55) c = ru[v < 0 ? 0 : 1]; b.set(q, Math.round(y - j), c); } } b.set(Math.round(x), Math.round(y - h), hex('#d8ddd2')); b.set(Math.round(x), Math.round(y - h) + 1, hex('#b4bbb0'));
  if (o.foot !== 0) { b.rect(Math.round(x - w / 2) - 1, y - 2, w + 2, 3, m[1]); b.rect(Math.round(x - w / 2) - 1, y - 2, w + 2, 1, m[3]); }
}
/* каменный клык посреди реки */
function fang(b, x, base, w, h, seed, o = {}) {
  const r = o.r || HUE.rock, R = rng(seed), lean = R.range(-.16, .16) * h, moss = HUE.moss; for (let j = 0; j < h; j++) { const u = j / h, st = Math.floor(j / 7), hw = w / 2 * Math.pow(1 - u, .7) * (.86 + hash2(st, 1, seed) * .3), cx = x + lean * u + (hash2(st, 2, seed) - .5) * 3 * (1 - u), rg = cx + (hash2(Math.floor(j / 11), 3, seed) - .62) * hw * .7, a = Math.round(cx - hw), z = Math.max(a + 1, Math.round(cx + hw)), y = Math.round(base - j); for (let q = a; q < z; q++) { let c = q < rg ? (q === a ? 1 : 2) + (vnoise(q / 5, y / 7, seed) > .66 ? 1 : 0) : (q === z - 1 ? 6 : 4) + (vnoise(q / 5, y / 7, seed + 1) > .62 ? 1 : 0); if (Math.abs(q - rg) < .6) c = 6; b.set(q, y, r[clamp(c, 0, 7)]); } if (u > .35 && vnoise(j / 5, 9, seed) > .55) b.set(a + 1, y, moss[2]); } b.set(Math.round(x + lean), Math.round(base - h), r[7]);
}
/* кости: череп смотрит на нас */
function skull(b, x, y) { const c = ramp('#4a4436 #857c60 #bdb393 #e0d8ba'); b.ellipse(x, y, 4.2, 3.8, c[1]); b.ellipse(x + .6, y - .6, 3.4, 3, c[2]); b.ellipse(x + 1.4, y - 1.6, 1.8, 1.3, c[3]); b.rect(x - 3, y, 2, 2, hex('#14110b')); b.rect(x + 1, y, 2, 2, hex('#14110b')); b.set(x, y + 2, c[0]); b.rect(x - 2, y + 3, 5, 2, c[1]); b.set(x - 1, y + 4, c[0]); b.set(x + 1, y + 4, c[0]); }

function pitBack(b, p, Y) {
  const y0 = Y(p.x0), a = p.x0, z = p.x1, low = y0 + p.deep, black = hex('#050504'); if (p.id === 'bridge') { riverTeeth(b, p, y0); return; }
  const stone = p.stone || p.id === 'fall', C = HUE.carve, S = HUE.soil, W = HUE.wood, gr = HUE.grass, R = rng(a);
  const mat = stone ? (u, d, k) => { if (d < 8) return C[clamp((d < 1 ? 6 : d < 2 ? 5 : d > 6 ? 1 : hash2(u / 23 | 0, 1, 7) > .6 ? 4 : 3) + k, 0, 7)]; const q = d - 8, w = q / 12 | 0, ry = q % 12, v = u + (w & 1) * 13 + 260, bx = v % 27; return ry === 11 || bx > 25.5 ? C[0] : C[clamp((hash2(v / 27 | 0, w, 9) > .62 ? 3 : 2) + (ry === 0 ? 1 : 0) + k, 0, 7)]; }
    : (u, d, k) => { if (d < 3) return gr[clamp(5 - d + k, 0, 7)]; if (d < 7) return S[clamp(1 + (vnoise(u / 3, d / 2, 4) > .6 ? 1 : 0) + k, 0, 5)]; const q = d - 7, w = q / 9 | 0, ry = q % 9; return ry === 8 ? W[0] : W[clamp((ry < 1 ? 5 : ry < 4 ? 4 : 3) - (vnoise(u / 7, w * 3, 4) > .68 ? 1 : 0) + k, 0, 7)]; };
  for (let x = a - 11; x < z + 11; x++) {
    const l = clamp((x - a) / WALL, 0, 1), r = clamp((z - 1 - x) / WALL, 0, 1), top = y0 - Math.round(BANK * Math.min(l, r)), side = l < 1 ? 1 : r < 1 ? -1 : 0;
    for (let y = y0 - BANK - 3; y < low + 36; y++) { if (y < top) { if (!side) b.set(x, y, stone ? C[y < top - 2 ? 3 : 4] : gr[y < top - 2 ? 3 : 4]); continue; } const d = y - top, c = mat(side ? 520 + (side > 0 ? l : r) * WALL * 2.8 | 0 : x, d, side > 0 ? 1 : side < 0 ? -2 : -1); b.set(x, y, mix(c, black, clamp(Math.pow(d / (p.deep * .74), 1.1) * (side > 0 ? .86 : 1), 0, .95))); }
  }
  for (const x of [a + WALL, z - 1 - WALL]) for (let y = y0 - BANK + 1; y < low; y++) b.set(x, y, mix(b.get(x, y) || black, black, .5));
  /* дёрн на дальнем краю: пряди свисают, травинки торчат */
  if (!stone) for (let x = a - 11; x < z + 11; x++) { const l = clamp((x - a) / WALL, 0, 1), k = clamp((z - 1 - x) / WALL, 0, 1), top = y0 - Math.round(BANK * Math.min(l, k)), n = vnoise(x / 3.4, 1, 23), up = 1 + (vnoise(x / 6, 2, 23) * 3 | 0), dn = 2 + (n * 6 | 0); for (let j = -up; j < dn; j++) b.set(x, top + j, gr[clamp((j === -up ? 6 : j < 1 ? 5 : j < 3 ? 4 : 3) - (hash2(x >> 1, 2, 24) < .3 ? 1 : 0) - (k < 1 ? 1 : 0), 1, 6)]); if (hash2(x, 5, 23) > .66) { const h = 2 + hash2(x, 6, 23) * 4 | 0, s = hash2(x, 7, 23) > .5 ? 1 : -1; for (let j = 0; j < h; j++) b.set(x + (j > h * .6 ? s : 0), top - up - j, gr[j > h * .6 ? 6 : 5]); } }
  /* стойки обшивки рва, корни */
  if (!stone) { for (const x of [a + 12, z - 17]) for (let y = y0 - 3; y < low; y++) for (let q = 0; q < 5; q++) b.set(x + q, y, mix(W[q < 1 ? 1 : q > 3 ? 6 : 4], black, clamp((y - y0 + 4) / (p.deep * .8), 0, .92))); for (const [x, l] of [[a + 9, 13], [a + 22, 9], [z - 11, 16]]) for (let j = 0; j < l; j++) b.set(x + Math.sin(j / 3 + x) * 1.6, y0 - 1 + j, mix(HUE.bark[1], black, j / l * .5)); }
  /* дальний ряд уже в полумраке */
  const n = stone ? 6 : 5, tone = c => mix(c, black, .42), q = new Buf(z - a + 20, 80); for (let i = 0; i < n; i++) { const x = 10 + lerp(6, z - a - 6, (i + .5) / n); if (stone) spike(q, Math.round(x), 74, 30 + (i & 1) * 5, 7, { foot: 0 }); else stake(q, x, 74, 32 + R.int(0, 9), R.int(-3, 3), 5); } b.blit(q, a - 10, low + 12 - 74, false, tone);
  skull(b, stone ? a + 14 : z - 15, low - (stone ? 22 : 24)); const bn = hex('#8f8768'); b.path([stone ? a + 20 : z - 25, low - 2, stone ? a + 31 : z - 34, low - 5], bn); b.path([stone ? a + 20 : z - 25, low - 1, stone ? a + 31 : z - 34, low - 4], hex('#c3ba98'));
}
/* река под мостом: обломки арки, клыки и колья */
function riverTeeth(b, p, y0) {
  const wy = WORLD_UP + RIVER, wet = hex('#22332f'), m = (p.x0 + p.x1) / 2, q = new Buf(150, 130), ox = m - 75, oy = wy - 84; fang(q, 34, 100, 30, 50, 3); fang(q, 118, 100, 34, 58, 8); fang(q, 100, 100, 18, 34, 5); fang(q, 50, 100, 16, 30, 12);
  boulderOf(q, 76, 98, 40, 26, 57, { r: HUE.carve, moss: .4 }); for (const [x, h, k, w, r] of [[56, 50, -9, 6], [66, 40, -3, 5], [78, 62, 3, 7, .5], [88, 44, 5, 5], [98, 54, 10, 6, .46]]) stake(q, x, 100, h, k, w, r ? { rope: r } : {}); /* обрывок знамени на колу */ { const r = HUE.red; for (let x = 0; x < 13; x++) for (let y = 0, l = 9 + Math.sin(x * .9) * 2 + (hash2(x, 1, 9) * 5 | 0) - x * .3; y < l; y++) q.set(81 + x, 50 + y + Math.round(Math.sin(x / 3) * 1.2), r[clamp(2 + (x % 5 === 0 ? -1 : 0) + (x % 5 === 2 ? 1 : 0) - (y > l - 2 ? 1 : 0), 0, 4)]); }
  /* под водой всё темнеет, у кромки — пена */
  const line = wy + 6 - oy; for (let y = line; y < q.h; y++) for (let x = 0; x < q.w; x++) { const c = q.get(x, y); if (c) q.set(x, y, y > line + 9 ? 0 : mix(c, wet, .5 + (y - line) * .05)); } for (let y = line + 10; y < q.h; y++) for (let x = 0; x < q.w; x++) q.d[y * q.w + x] = 0;
  for (let x = 1; x < q.w - 1; x++) { const on = q.get(x, line - 1), nb = q.get(x - 1, line - 1) || q.get(x + 1, line - 1); if (on) { if (hash2(x, 1, 3) > .25) q.set(x, line, hex('#c4d4ca')); if (hash2(x >> 1, 2, 3) > .5) q.set(x, line + 2, hex('#7f988e')); } else if (nb) q.set(x, line, hex('#dfeae2')); } skull(q, 80, 100 - 63); b.blit(q, ox, oy);
}

function pitFront(f, p, FY) {
  const y0 = FY(p.x0 - 12), low = y0 + p.deep, a = p.x0, z = p.x1, black = hex('#050504'), C = HUE.carve, S = HUE.soil, blood = ramp('#2e0b08 #54140f #7f2018 #a63022');
  if (p.id === 'bridge') { const wy = FRONT_UP + RIVER, q = new Buf(60, 80); stake(q, 12, 70, 40, -6, 7, { rope: .5 }); stake(q, 31, 70, 31, 1, 6); stake(q, 47, 70, 44, 7, 7, { rope: .5 }); for (let y = 58; y < 80; y++) for (let x = 0; x < 60; x++) { const c = q.get(x, y); if (c) q.d[y * 60 + x] = y > 66 ? 0 : mix(c, hex('#22332f'), .55); } for (const x of [8, 26, 43]) q.rect(x, 58, 10, 1, hex('#c4d4ca')); f.blit(q, Math.round((a + z) / 2) - 30, wy + 12 - 58); return; }
  const stone = p.stone || p.id === 'fall', n = stone ? 5 : 4, bedY = x => y0 + pitFloor(p, x) + 1, under = []; for (let x = a - 9; x < z + 9; x++) { const col = []; for (let y = bedY(x); y < low + 40; y++) col.push(f.get(x, y)); under.push(col); }
  for (let i = 0; i < n; i++) { const x = lerp(a + 2, z - 2, (i + .5) / n); if (stone) spike(f, Math.round(x), low + 18, 30 + (i & 1) * 6, 11); else stake(f, x, low + 22, 31 + (i & 1) * 7, (i - (n - 1) / 2) * 2, 7, { rope: .42 }); }
  if (!stone) { board(f, a + 2, low + 6, z - a - 4, 4, 4, 9); }
  for (const i of [0, n - 2]) { const x = Math.round(lerp(a + 2, z - 2, (i + .5) / n)), y = low + (stone ? 18 - 30 - (i & 1) * 6 : 22 - 31 - (i & 1) * 7), k = stone ? 0 : (i - (n - 1) / 2) * 2; for (let q = 1; q < 13; q++) { if (hash2(q, i, 5) > .22 + q * .03) f.set(x + Math.round(k * (1 - q / 34)), y + q, blood[q < 4 ? 3 : q < 8 ? 2 : 1]); if (q > 3 && q < 9) f.set(x + 1 + Math.round(k * (1 - q / 34)), y + q, blood[2]); } }
  /* дно: колья вбиты в него, ниже та же земля, что и вокруг */
  under.forEach((col, i) => { const x = a - 9 + i, t = bedY(x), open = x >= a && x < z; col.forEach((c, j) => { if (!open && j < 2) return; f.set(x, t + j, open && j < 6 ? mix((stone ? [C[4], C[3], C[2], C[2], C[1], C[1]] : [S[4], S[3], S[2], S[2], S[1], S[2]])[j], black, .28) : c); }); });
  for (let i = 0; i < 9; i++) { const x = Math.round(lerp(a + 2, z - 5, hash2(i, 4, a))), w = 2 + (hash2(i, 5, a) * 4 | 0), t = bedY(x); f.rect(x, t - 1 - (w > 3 ? 1 : 0), w, 2, stone ? C[3] : S[3]); f.rect(x, t - 1 - (w > 3 ? 1 : 0), w, 1, stone ? C[5] : S[5]); }
  /* скол по кромке: левая стенка смотрит на свет, правая в тени */
  for (const k of [0, 1]) for (let d = 0; d < 46; d++) { const s = k ? 1 : -1; let q = k ? z - 14 : a + 13, i = 0; while (!f.get(q, y0 + d) && i++ < 26) q += s; if (i > 25) continue; f.set(q, y0 + d, k ? (stone ? C[1] : S[0]) : mix(stone ? C[d < 9 ? 7 : 5] : S[d < 6 ? 5 : 4], black, clamp(d / 60, 0, .7))); if (!k) f.set(q - 1, y0 + d, mix(stone ? C[d < 9 ? 5 : 4] : S[3], black, clamp(d / 60, 0, .7))); else f.set(q + 1, y0 + d, stone ? C[2] : S[1]); }
  if (stone) for (const [x, s] of [[a, -1], [z, 1]]) { f.path([x + s * 3, y0, x + s * 7, y0 + 4, x + s * 6, y0 + 9], C[1]); f.path([x + s * 8, y0 + 2, x + s * 15, y0 + 5, x + s * 17, y0 + 8], C[2]); }
  else { for (const [x, s, l] of [[a + 1, 1, 12], [a - 1, 1, 8], [z, -1, 7]]) for (let j = 0; j < l; j++) f.set(x + s * Math.sin(j / l * 1.7) * 3.4, y0 + 1 + j, HUE.grass[j < l * .4 ? 5 : j < l * .75 ? 4 : 3]); }
}
