'use strict';
/* Предметы мира. Рисуются крупными ровными пятнами: у каждой плоскости свой тон, свет всегда справа сверху,
   у каждого предмета ровное дно, которым он стоит на земле. */

const HUE = {
  carve: ramp('#171a18 #262a26 #383c36 #4b4f46 #606458 #777a69 #92937d #b0ae95'),   // тёсаный серо-зелёный камень
  earth: ramp('#15110f #221a17 #312621 #41342d #52433a #64554a #7a6a5b #94836f'),   // бурый камень арок
  rock: ramp('#121310 #1f211c #2e3029 #404238 #545546 #6b6a58 #858270 #a19d86'),    // валуны
  moss: ramp('#1a2b15 #28401a #3a5822 #52762c #74963d'),
  grass: ramp('#141a0d #1f2811 #2d3817 #3e4b1d #546324 #6f7c30 #8f9a42 #b0b65c'),
  soil: ramp('#0c0907 #17100c #251a12 #35261a #483625 #5e4933'),
  wood: ramp('#120d0a #21160f #342318 #4a3423 #664a30 #866541 #a9875a #c9ab7a'),
  pine: ramp('#08110d #0f1d15 #183120 #25482a #37662f #528738 #78a648'),
  teal: ramp('#091113 #0e1a1b #152726 #1f3733 #2d4b43 #446658 #688a70'),
  olive: ramp('#0e110a #171c10 #232a16 #343c1d #4a5228 #687038 #8d9250'),
  gold: ramp('#2c220d #4b3813 #74561c #9c7828 #c19b3b #dcbf62'),
  rust: ramp('#26110c #451b11 #6e2c17 #97451f #bd682d #d9954a'),
  bark: ramp('#23241f #45463d #747464 #9c9a88 #bdbaa6 #d8d5c0'),
  iron: ramp('#0f1110 #1d201f #303433 #4a504d #6d7470 #9aa19a'),
  red: ramp('#210908 #3f100e #641a16 #8b2a21 #b14232'),
  ash: ramp('#131211 #211f1d #32302c #46433d #5c5850 #75705f #8f8975'),
};
/* краска большими пятнами: основной тон, пятна светлее и темнее. Края у пятен мягкие, ряби нет */
const wash = (r, k, sx, sy, seed, o = {}) => (x, y) => {
  const X = x + (o.skew || 0) * y, n = vnoise(X / sx, y / sy, seed) * .7 + vnoise(X / sx * 2.3 + 7, y / sy * 2.3, seed + 5) * .3; return r[clamp(k + (n > (o.hi ?? .66) ? 1 : n < (o.lo ?? .33) ? -1 : 0), 0, r.length - 1)];
};
/* убрать одиночные точки: пиксель, у которого нет ни одного соседа своего цвета, берёт цвет соседей. Тонкие линии целы */
function calm(b, times = 1) {
  const { w, h, d } = b; for (let n = 0; n < times; n++) { const o = d.slice(); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, c = o[i]; if (!c) continue; const l = o[i - 1], r = o[i + 1], u = o[i - w], v = o[i + w]; if (c === l || c === r || c === u || c === v || c === o[i - w - 1] || c === o[i - w + 1] || c === o[i + w - 1] || c === o[i + w + 1]) continue; if (l === r || l === u || l === v) d[i] = l || c; else if (r === u || r === v) d[i] = r || c; else if (u === v) d[i] = u || c; } } return b;
}
/* светлая кромка там, где над камнем пусто; тёмная — под нависающим краем */
function edged(b, hi, lo) { const { w, h, d } = b, o = d.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!o[i]) continue; if (hi && (!y || !o[i - w])) d[i] = typeof hi === 'function' ? hi(o[i], x, y) : hi; else if (lo && (y === h - 1 || !o[i + w])) d[i] = typeof lo === 'function' ? lo(o[i], x, y) : lo; } return b; }

/* ---------- ель ---------- */
/* лист хвои: каплевидный палец от корня к острию */
function quill(b, x, y, a, l, w, c) { const cs = Math.cos(a), sn = Math.sin(a), p = (u, v) => [x + cs * l * u - sn * w * v, y + sn * l * u + cs * w * v]; b.poly([...p(-.08, -.32), ...p(-.08, .32), ...p(.4, .52), ...p(.78, .3), ...p(1, 0), ...p(.78, -.3), ...p(.4, -.52)], c); }
/* лапа: опущенная ветвь из пальцев. Свет лежит на верхних пальцах, низ уходит в тень */
function paw(b, x0, y0, dir, L, sag, th, r, k, R, twig) {
  const n = Math.max(2, Math.round(L / Math.max(3, th * .52))), F = [], q = i => r[clamp(i, 0, r.length - 1)];
  for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + dir * L * u, y = y0 + sag * u * u - L * .07 * Math.sin(u * Math.PI), l = th * (1.1 + .55 * Math.sin(Math.min(1, .15 + u) * Math.PI)) * R.range(.82, 1.14), a = Math.PI / 2 - dir * (.2 + u * 1.02 + R.range(-.1, .1)); F.push([x, y, a, l, th * .5, u, R(), R()]); }
  // При боковом освещении верхние ветви видны сквозь редкую хвою.
  if (twig) b.path([x0 - dir, y0 + 1, ...F.flatMap(f => [f[0], f[1] + 1])], twig);
  for (const f of F) quill(b, f[0], f[1] + 2, f[2], f[3] * 1.12, f[4] * 1.2, q(k - 2));
  for (const f of F) quill(b, f[0], f[1], f[2], f[3] * .94, f[4] * 1.06, q(k - 1));
  for (const f of F) quill(b, f[0] + dir * .5, f[1] - 1.2, f[2] - dir * .06, f[3] * .66, f[4] * .82, q(f[6] < .16 ? k - 1 : k));
  for (const f of F) if (f[7] < .6 && f[5] > .12) quill(b, f[0] + dir, f[1] - 2, f[2] - dir * .1, f[3] * .36, f[4] * .5, q(k + 1));
}
/* ярусы снизу вверх. Свет лежит большими пятнами: слева и внизу лапы сливаются в тёмную массу, рисунок хвои виден только там, куда падает солнце */
function fir(b, x, y, h, seed, o = {}) {
  const r = o.r || HUE.pine, R = rng(seed), W = h * (o.wide ?? .25), n = Math.max(5, Math.round(h / (h > 120 ? 14 + (seed % 5) : 10))), bk = o.bark || HUE.wood, bare = o.bare ?? .1, tw = Math.max(1.3, h * .021), K = o.k ?? 3, soft = o.soft ? 1 : 0;
  const lit = (px, py, u) => { const v = vnoise((px - x) / (h * .11) + 9, py / (h * .085), seed + 3) + (px - x) / W * .32 + (u - .5) * .16; return K - 2 + (v > .74 ? 2 : v > .42 ? 1 : 0); };
  b.poly([x - tw, y, x - .7, y - h * .95, x + .7, y - h * .95, x + tw, y], (px) => bk[px < x - tw * .2 ? 1 : px > x + tw * .4 ? 3 : 2]);
  if (h > 70) for (const s of [-1, 1]) b.poly([x + s * tw * .6, y - h * .045, x + s * tw * 2, y + 1, x, y + 1], bk[s < 0 ? 1 : 2]);
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), yy = y - h * (bare + (1 - bare) * Math.pow(u, .94)) + (i && i < n - 2 ? R.range(-.3, .3) * h / n : 0), L = Math.max(2.5, W * Math.pow(1 - u, .8) * (i ? 1 : .86)), th = clamp(L * .36, 2.8, 12), sag = L * (.2 + (1 - u) * .12), Q = () => L * (R() < .16 && i > 1 ? .55 : R.range(.84, 1.16)), lim = (y - yy) / 1.5;
    if (u > .98) { const e = clamp(h * .09, 6, 18); b.poly([x - e * .2, yy + e, x - .5, yy - 3, x + .6, yy - 3, x + e * .2, yy + e], (px) => r[px < x ? K - 2 : K - 1]); b.line(x, yy - Math.min(5, h * .035), x, yy, r[K - 1]); continue; }
    const l = Q(), q = Q(), twig = o.sprigs ? bk[1] : 0;
    if (twig) b.line(x - L * .42, yy + 1, x + L * .42, yy + 1, twig);
    paw(b, x - 1, yy, -1, l, sag, Math.min(th, lim), r, lit(x - l * .6, yy, u) - (R() < .5 ? 1 : 0), R, twig);
    paw(b, x + 1, yy + R.range(-2, 2), 1, q, sag, Math.min(th, lim), r, lit(x + q * .6, yy, u), R, twig);
    const m = Math.max(2, Math.round(L / th * 1.1)); for (let q = 0; q < m; q++) { const v = m > 1 ? q / (m - 1) * 2 - 1 : 0, X = x + v * L * .42, yq = yy + Math.abs(v) * L * .05 + 1, a = Math.PI / 2 - v * .5, l = Math.min(th * R.range(1.25, 1.7), lim * 1.5), k = lit(X, yq, u); quill(b, X, yq + 2, a, l * 1.1, th * .6, r[clamp(k - 2, 0, 6)]); quill(b, X, yq, a, l, th * .54, r[clamp(k - 1, 0, 6)]); if (k >= K - 1) quill(b, X + .6, yq - 1, a, l * .62, th * .36, r[clamp(k, 0, 6)]); }
  }
}
/* сосна: голый рыжий ствол и плоские облака хвои в вышине */
function scots(b, x, y, h, seed, o = {}) {
  const R = rng(seed), r = o.r || HUE.olive, bk = o.bark || ramp('#1b1410 #33251c #523a2a #7d5236 #a8703f #c98f55'), w0 = Math.max(2, h * .021), ln = o.lean ?? R.range(-.05, .05), at = u => [x + ln * h * u + Math.sin(u * 2.6 + seed) * h * .018, y - h * u], C = [];
  for (let i = 0; i < 7; i++) { const u = lerp(.6, .96, i / 6), s = (i + seed) & 1 ? 1 : -1, [bx, by] = at(u - .05), l = h * lerp(.17, .05, i / 6) * R.range(.75, 1.2), ex = bx + s * l, ey = by - l * R.range(.12, .5); b.path([bx, by, lerp(bx, ex, .5), lerp(by, ey, .3), ex, ey], bk[2], h > 90 ? 2 : 1); C.push([ex, ey, h * lerp(.105, .06, i / 6) * R.range(.85, 1.2)]); if (i % 2) C.push([lerp(bx, ex, .3), ey - h * .012, h * .06]); }
  for (let j = 0; j <= h; j++) { const u = j / h, [tx, ty] = at(u), w = lerp(w0, .7, u) + (u < .04 ? (1 - u / .04) * w0 * .8 : 0), warm = u > .26 + vnoise(tx / 2, j / 9, seed + 4) * .12 ? 1 : 0; for (let i = Math.floor(tx - w); i <= tx + w; i++) { const v = (i + .5 - tx) / w; if (Math.abs(v) > 1.05) continue; const f = vnoise(i / 1.6, ty / 7, seed + 2) > .66 ? -1 : 0; b.set(i, y - j, bk[clamp((v < -.3 ? 1 : v < .4 ? 2 : 3) + warm + f, 0, 5)]); } }
  for (let i = 0; i < 4; i++) { const u = R.range(.3, .56), [bx, by] = at(u), s = R() < .5 ? -1 : 1, l = h * R.range(.02, .05); b.line(bx, by, bx + s * l, by - l * .2, bk[2]); }
  const top = at(1); C.push([top[0], top[1] + h * .02, h * .07], [top[0] + h * .03, top[1] + h * .05, h * .08]); C.sort((p, q) => q[1] - p[1]);
  for (const [cx, cy, rx] of C) { const ry = rx * .42, s2 = R.int(0, 9999); for (let py = Math.floor(cy - ry - 2); py <= cy + ry * .7 + 2; py++) for (let px = Math.floor(cx - rx - 2); px <= cx + rx + 2; px++) { const dx = (px + .5 - cx) / rx, dy = (py + .5 - cy) / (py > cy ? ry * .62 : ry), d = Math.hypot(dx, dy) + (vnoise(px / 3.4, py / 2.2, s2) - .5) * .6; if (d > 1) continue; const v = 2.1 + dx * .9 - dy * 1.5 + (vnoise(px / 7, py / 3.4, s2 + 3) - .5) * 1.7; b.set(px, py, r[clamp(v | 0, 0, 5)]); } }
}
/* сухостой: прямой ствол, обломанные сучья, бороды лишайника */
function deadFir(b, x, y, h, seed, o = {}) {
  const R = rng(seed), r = o.r || HUE.ash, w0 = Math.max(1.6, h * .02), li = o.moss || ramp('#2c3428 #46513b #667255'), ln = o.lean ?? R.range(-.03, .03); for (let j = h * .14; j < h * .96; j += R.range(3, 8) * Math.max(1, h / 150)) { const u = j / h, s = R() < .5 ? -1 : 1, l = h * (.05 + .12 * (1 - u) * R()) + 2, x0 = x + ln * j, ex = x0 + s * l, ey = y - j + l * R.range(.1, .42); b.path([x0, y - j, lerp(x0, ex, .6), lerp(y - j, ey, .5), ex, ey], r[s > 0 ? 3 : 2]); if (R() < .5) for (let i = 0; i < 3; i++) { const q = R.range(.3, 1), hx = lerp(x0, ex, q) | 0, hy = lerp(y - j, ey, q) | 0, d = R.int(3, 9); for (let e = 0; e < d; e++) b.set(hx + (e > d * .6 && i & 1 ? 1 : 0), hy + e, li[e < 2 ? 2 : e < d * .6 ? 1 : 0]); } }
  for (let j = 0; j <= h; j++) { const u = j / h, tx = x + ln * j, w = lerp(w0, .6, u) + (u < .04 ? (1 - u / .04) * w0 : 0); for (let i = Math.floor(tx - w); i <= tx + w; i++) { const v = (i + .5 - tx) / w; if (Math.abs(v) <= 1.05) b.set(i, y - j, r[v < -.3 ? 1 : v < .35 ? 3 : 5]); } }
}
/* ---------- берёза ---------- */
function birch(b, x, y, h, seed, o = {}) {
  const R = rng(seed), r = o.bark || HUE.bark, lf = o.leaf || HUE.gold, w0 = Math.max(2.4, h * .026), lean = o.lean ?? R.range(-.06, .06), at = u => [x + lean * h * u + Math.sin(u * 3 + seed) * h * .012, y - h * u];
  const boughs = []; for (let i = 0; i < 9; i++) { const u = lerp(.42, .97, i / 8), [bx, by] = at(u), s = i & 1 ? 1 : -1, l = h * lerp(.2, .06, i / 8) * R.range(.8, 1.2), a = -Math.PI / 2 + s * R.range(.5, .9), ex = bx + Math.cos(a) * l, ey = by + Math.sin(a) * l; boughs.push([ex, ey, l, s]); b.line(bx, by, ex, ey, r[1], l > 16 ? 2 : 1); }
  for (let j = 0; j <= h; j++) { const u = j / h, [tx, ty] = at(u), w = lerp(w0, .8, u); for (let i = Math.floor(tx - w); i <= tx + w; i++) { const v = (i + .5 - tx) / w; if (Math.abs(v) > 1.05) continue; b.set(i, y - j, r[v < -.45 ? 2 : v < .35 ? 4 : 5 - (v > .8 ? 1 : 0)]); } }
  /* чёрточки и тёмный комель */
  for (let j = 2; j < h * .86; j += R.int(3, 7)) { const u = j / h, [tx, ty] = at(u), w = lerp(w0, .8, u), l = R.int(1, Math.max(1, w * 1.3 | 0)), s = R() < .5; b.rect(s ? tx - w : tx + w - l + 1, ty, l, u < .12 || R() < .2 ? 2 : 1, r[R() < .6 ? 0 : 1]); }
  for (let j = 0; j < h * .05; j++) { const [tx, ty] = at(j / h); for (let i = -w0 - 1; i <= w0 + 1; i++) if (hash2(tx + i | 0, j >> 1, seed) > j / (h * .05) * .8) b.set(tx + i, y - j, r[i < 0 ? 0 : 1]); }
  if (o.leaf === null) return;
  /* крона: облачка листвы, у каждого тёмный низ и светлый верх справа */
  const puff = (cx, cy, rx, ry) => { const s2 = R.int(0, 9999); for (let py = Math.floor(cy - ry - 2); py <= cy + ry + 3; py++) for (let px = Math.floor(cx - rx - 2); px <= cx + rx + 2; px++) { const dx = (px + .5 - cx) / rx, dy = (py + .5 - cy) / ry, d = Math.hypot(dx, dy) + (vnoise(px / 3.2, py / 2.6, s2) - .5) * .62; if (d > 1) continue; const v = 2.3 + dx * .9 - dy * 1.4 + (vnoise(px / 5.5, py / 3.4, s2 + 3) - .5) * 1.5; b.set(px, py, lf[clamp(v | 0, 0, lf.length - 1)]); } };
  const top = at(1); boughs.sort((p, q) => q[1] - p[1]); for (const [ex, ey, l, s] of boughs) { puff(ex, ey + 1, l * R.range(.52, .7) + 3, l * R.range(.34, .46) + 2.4); if (l > 12) puff(ex + s * l * .4, ey + l * .28, l * .42 + 2, l * .26 + 2); } puff(top[0], top[1] + h * .03, h * .055 + 3, h * .045 + 3);
}

/* ---------- камни ---------- */
/* валун — пересечение плоскостей: каждая грань одного тона, ребро к свету светлое, впадина тёмная */
const RAY = [.5, -.7, .5];
function stoneFaces(seed, n, o = {}) {
  const R = rng(seed), F = [], add = (nx, ny, nz, d) => { const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l; F.push([nx, ny, Math.max(nz, .02), d, nx * RAY[0] + ny * RAY[1] + nz * RAY[2]]); };
  for (let i = 0; i < n; i++) { const a = (i + R.range(-.3, .3)) / n * TAU + 1.1; add(Math.cos(a), Math.sin(a), R.range(0, .14), R.range(.84, 1)); }
  for (let i = 0; i < (o.faces ?? n); i++) { const a = i * 2.4 + R() * 1.2, z = R.range(.45, 1.5); add(Math.cos(a), Math.sin(a) * .9 - .12, z, R.range(.7, .92)); } return F;
}
function boulderOf(b, x, base, w, h, seed, o = {}) {
  const r = o.r || HUE.rock, m = r.length, F = stoneFaces(seed, o.n || 6, o), rx = w / 2, ry = h * .6, cy = base - h * .4, moss = o.moss ?? .4, M = o.mossy || HUE.moss, lift = o.lift ?? 0;
  for (let y = Math.max(0, base - h - 4 | 0); y < Math.min(b.h, base + (o.sink ?? 0)); y++) for (let px = Math.max(0, x - rx - 3 | 0); px < Math.min(b.w, x + rx + 3); px++) {
    const u = (px + .5 - x) / rx, v = (y + .5 - cy) / ry; let z1 = 1e9, z2 = 1e9, f1 = null, f2 = null; for (const f of F) { const z = (f[3] - f[0] * u - f[1] * v) / f[2]; if (z < z1) { z2 = z1; f2 = f1; z1 = z; f1 = f; } else if (z < z2) { z2 = z; f2 = f; } } if (z1 <= 0) continue;
    const g = Math.hypot((f1[0] / f1[2] - f2[0] / f2[2]) / rx, (f1[1] / f1[2] - f2[1] / f2[2]) / ry), e = (z2 - z1) / g; let t = 2.6 + f1[4] * 2.7 + lift, n = vnoise(px / 13 + y * .03, y / 6, seed + 5); if (n > .72) t += .7; else if (n < .22) t -= .7;
    if (e < .95) t += f1[4] > f2[4] ? 1 : -1; if (y > base - h * .16) t -= .9; let c = r[clamp(Math.round(t), 0, m - 1)];
    if (moss) { const q = -f1[1] * .7 + (vnoise(px / 11, y / 7, seed + 3) - .5) * 1.3 + (vnoise(px / 4, y / 3, seed + 4) - .5) * .4; if (q > 1.04 - moss * .8) c = M[clamp(Math.round(1.4 + f1[4] * 1.6 + (e < .95 ? .8 : 0)), 0, 4)]; }
    b.d[y * b.w + px] = o.tint ? o.tint(c) : c;
  }
}
/* глыба с ровным верхом, на который встают. x0–x1 — где стоят ступни, top — их уровень; камень чуть шире, чтобы у края нога не висела */
function shelf(b, x0, x1, top, base, seed, o = {}) {
  const R = rng(seed), r = o.r || HUE.rock, a = x0 - 5, z = x1 + 5, mx = (a + z) / 2, hw = (z - a) / 2, H = base - top, fl = o.flare ?? .16, fr = o.flareR ?? fl, F = [], add = (nx, ny, nz, d) => { const l = Math.hypot(nx, ny, nz); d = Math.max(d, Math.abs(nx) - ny + .03); F.push([nx / l, ny / l, nz / l, d / l, (nx * RAY[0] + ny * RAY[1] + nz * RAY[2]) / l]); };
  add(-1, -fl / 2, .1, 1 + fl / 2); add(1, -fr / 2, .1, 1 + fr / 2);
  const n = o.n || 6; for (let i = 0; i < n; i++) { const c = lerp(-1, 1, (i + .5) / n) + R.range(-.12, .12), v = R.range(-.55, .5); add(c * 1.05, v, R.range(.7, 1.3), R.range(.78, 1.02) + Math.abs(c) * .12); } add(R.range(-.3, .3), .8, .8, R.range(.95, 1.2)); add(R.range(-.4, .4), -.9, .9, R.range(1.12, 1.3));
  for (let y = top; y < base + (o.sink ?? 0); y++) for (let px = Math.floor(a - hw * fl - 2); px <= z + hw * fr + 2; px++) {
    const u = (px + .5 - mx) / hw, v = (y - top) / H * 2 - 1; let z1 = 1e9, z2 = 1e9, f1 = null, f2 = null; for (const f of F) { const q = (f[3] - f[0] * u - f[1] * v) / f[2]; if (q < z1) { z2 = z1; f2 = f1; z1 = q; f1 = f; } else if (q < z2) { z2 = q; f2 = f; } } if (z1 <= 0) continue;
    const g = Math.hypot((f1[0] / f1[2] - f2[0] / f2[2]) / hw, (f1[1] / f1[2] - f2[1] / f2[2]) / (H / 2)), e = (z2 - z1) / g; let t = 2.5 + f1[4] * 2.9 + (o.lift || 0), m = vnoise(px / 14 + y * .03, y / 6, seed + 5); if (m > .72) t += .7; else if (m < .22) t -= .7; if (e < .95) t += f1[4] > f2[4] ? 1 : -1; if (y > base - 6) t -= .9; b.set(px, y, r[clamp(Math.round(t), 0, 6)]);
  }
  /* верхняя плоскость видна полоской: ступни стоят внутри неё */
  b.poly([a + 4, top - 3, z - 4, top - 3, z, top + 2, a, top + 2], (px, y) => r[y < top - 1 ? 5 : 6]); b.line(a, top + 2, z - 1, top + 2, r[7]); for (let px = a | 0; px < z; px++) if (hash2(px >> 2, 3, seed) > .3) b.set(px, top + 3, r[1]);
  if (o.moss !== 0) mossCap(b, a, z, top, seed, o.moss ?? .45);
}
/* мох на ровной кромке: подушки сверху и языки вниз */
function mossCap(b, x0, x1, top, seed, amt = .45, dy = 3) {
  const M = HUE.moss; for (let x = x0 | 0; x < x1; x++) { const n = vnoise(x / 15, 1, seed + 3) * .8 + vnoise(x / 4.2, 2, seed + 4) * .2, k = clamp((n - (1 - amt)) / amt * 1.5, 0, 1) * Math.min(1, (x - x0 + 1) / 4, (x1 - x) / 4); if (k <= .04) continue; const up = Math.round(k * 1.4), dn = 1 + Math.round(k * 8 * vnoise(x / 2.7, 5, seed)), li = vnoise(x / 6, 9, seed), h0 = -Math.min(dy, 1 + Math.round(k * 4)) - up; for (let j = h0; j < dn; j++) b.set(x, top + j, M[j === h0 ? (li > .45 ? 4 : 3) : j < 0 ? (li > .6 ? 3 : 2) : j < dn - 2 ? 2 : j < dn - 1 ? 1 : 0]); }
}
/* осыпь и трава у подножия: предмет врастает в землю, а не лежит на ней */
function rubble(b, x0, x1, base, seed, o = {}) { const R = rng(seed), r = o.r || HUE.rock; for (let x = x0; x < x1; x += R.range(4, 11)) { if (o.sides && x > x0 + o.sides && x < x1 - o.sides) continue; const w = R.int(3, 7), h = R.int(2, Math.max(2, w * .7 | 0)), k = R.int(2, 4); b.poly([x, base, x + 1, base - h * .7, x + w * .4, base - h, x + w - 1, base - h * .6, x + w, base], (px, y) => r[y < base - h * .6 ? Math.min(7, k + 1) : px < x + w * .4 ? k - 1 : k]); } }

/* ---------- резной камень ---------- */
/* врезанная линия: тёмная бороздка и светлая кромка с той стороны, куда падает свет */
const groove = (b, p, r, k, t = 2) => { b.path(p.map((v, i) => i % 2 ? v + t : v), r[Math.min(7, k + 2)], 1); b.path(p, r[Math.max(0, k - 2)], t); };
const flipX = (p, w, s) => s > 0 ? p : p.map((v, i) => i % 2 ? v : w - 1 - v);
/* узоры в клетке 0–1: половина, вторая — отражением */
const CARVE = {
  oct: { full: [[.26, 0, .74, 0, 1, .22, 1, .78, .74, 1, .26, 1, 0, .78, 0, .22, .26, 0]], half: [[.06, .8, .5, .42]], thin: [[.3, 1, .5, .72]] },
  knot: { quad: [[0, 1, 0, .3, .38, 0, .9, 0, .9, 1], [.26, 1, .26, .76, .5, .56, .26, .38, .5, .2, .66, .2, .66, .84, .48, .84, .48, .72]] },
  weave: { quad: [[0, 1, 0, 0, 1, 0], [.24, 1, .24, .5, .6, .22, 1, .22], [.24, .22, .6, .5, .6, 1], [1, .52, .82, .68, .82, 1]] },
  rune: { half: [[0, 0, .44, 0, .44, .44, 0, .44, 0, 0], [0, .56, .44, .56, .44, 1, 0, 1, 0, .56]], thin: [[.1, .1, .34, .34], [.1, .66, .34, .9], [.34, .1, .1, .34]] },
  wolf: { half: [[0, .5, .2, .2, .5, .06], [.06, 1, .06, .62, .3, .36, .5, .3], [.22, 1, .22, .72, .4, .54, .5, .54]], thin: [[.34, 1, .34, .84, .5, .74]] },
};
function chisel(b, x, y, w, h, kind, r, k, t = 2) { const C = CARVE[kind], put = (p, s) => p.map((v, i) => i % 2 ? Math.round(y + v * (h - 1 - (t - 1))) : Math.round(s > 0 ? x + v * (w - 1) : x + w - 1 - v * (w - 1)) + (t > 1 && s < 0 ? 1 : 0)); for (const p of C.full || []) groove(b, put(p, 1), r, k, t); if (C.quad) { const g = w > 40 ? 1.5 : 1, q = (p, sx, sy, d) => p.map((v, i) => i % 2 ? Math.round((sy > 0 ? y + v * (h / 2 - g) : y + h - 1 - v * (h / 2 - g)) - (t > 1 && sy < 0 ? 1 : 0)) + d : Math.round((sx > 0 ? x + v * (w / 2 - g) : x + w - 1 - v * (w / 2 - g)) + (t > 1 && sx < 0 ? 1 : 0))); for (const p of C.quad) for (const a of [1, -1]) for (const c of [1, -1]) b.path(q(p, a, c, t), r[Math.min(7, k + 2)], 1); for (const p of C.quad) for (const a of [1, -1]) for (const c of [1, -1]) b.path(q(p, a, c, 0), r[Math.max(0, k - 2)], t); } for (const p of C.half || []) for (const s of [1, -1]) groove(b, put(p, s), r, k, t); for (const p of C.thin || []) for (const s of [1, -1]) groove(b, put(p, s), r, k, 1); }
/* столп: теневая грань слева, освещённая справа, кольца, резные панели, расклешённое основание.
   w — ширина ствола, h — высота до верха, o.side — теневая грань, o.kinds — узоры снизу вверх, o.cap — капитель, o.cut — обломан на высоте h */
function column(B, X, Base, w, h, seed, o = {}) {
  const r = o.r || HUE.carve, side = o.side ?? Math.round(w * .32), M = Math.max(10, Math.round(w * .26)), b = new Buf(w + M * 2, h + 26), x = M, base = b.h - 1, top = base - h, L = wash(r, 4, 24, 13, seed), D = wash(r, 2, 20, 13, seed + 1), kinds = o.kinds || ['oct'];
  /* плита с выступом ex: свет на верхней грани, тень под ней */
  const slab = (y, hh, ex, up = 1) => { b.rect(x - ex, y, side + ex, hh, r[2]); b.rect(x + side, y, w - side + ex, hh, r[5]); if (up) { b.rect(x - ex, y, side + ex, 1, r[3]); b.rect(x + side, y, w - side + ex, 1, r[7]); } b.rect(x - ex, y + hh - 1, side + ex, 1, r[0]); b.rect(x + side, y + hh - 1, w - side + ex, 1, r[2]); };
  /* раструб: от e0 внизу до e1 вверху */
  const flare = (y0, y1, e0, e1) => { for (let y = y1; y < y0; y++) { const u = (y - y1) / (y0 - y1), e = lerp(e1, e0, u * u), k = e0 > e1 ? 1 : -1; b.span(Math.round(x - e), x + side - 1, y, wash(r, 2 + (k > 0 ? 0 : -1), 18, 9, seed + 3)); b.span(x + side, Math.round(x + w - 1 + e), y, wash(r, 4 + k, 18, 9, seed + 4)); } };
  b.rect(x, top, side, h, D); b.rect(x + side, top, w - side, h, L); let y = base;
  const e = o.flare ?? Math.round(w * .2); slab(y - 7, 7, e + 2); y -= 7; if (o.foot) { b.rect(x - e, y - o.foot, side + e, o.foot, D); b.rect(x + side, y - o.foot, w - side + e, o.foot, L); chisel(b, x + side + 1, y - o.foot + 4, w - side + e - 6, o.foot - 8, o.footKind || 'wolf', r, 4); y -= o.foot; slab(y - 2, 3, e + 1); y -= 2; }
  flare(y, y - e * 1.6 | 0, e, 0); y -= e * 1.6 | 0; slab(y - 4, 4, 2); y -= 7; slab(y - 1, 3, 1); y -= 3;
  const ph = o.panel ?? Math.round((w - side) * 1.1), cap = o.cap ? Math.round(w * .5) : 0; let i = 0;
  while (y - ph > top + cap - (o.cut ? ph : 0)) { const kd = kinds[i % kinds.length], fx = x + side + 4, fw = w - side - 8; b.rect(x + side, y - ph - 1, 1, ph, r[5]); chisel(b, fx, y - ph + 1, fw, ph - 4, kd, r, 4, w > 30 ? 2 : 1); if (side > 12) chisel(b, x + 3, y - ph + 1, side - 6, ph - 4, kd === 'knot' && side < 20 ? 'oct' : kd, r, 2, side > 18 && w > 40 ? 2 : 1); y -= ph + 1; slab(y - 1, 2, 0); y -= 3; slab(y - 3, 4, 2); y -= 6; slab(y - 1, 2, 0); y -= 2; i++; }
  if (o.cap) { const ct = top + cap; b.rect(x, top, side, cap, D); b.rect(x + side, top, w - side, cap, L); flare(ct, top + 6, 0, Math.round(w * .2)); slab(top, 7, Math.round(w * .2) + 3); slab(ct - 1, 3, 1); }
  b.rect(x + w - 1, top, 1, base - top - 7 - e * 1.6 | 0, (px, py, c) => c ? mix(c, r[7], .45) : 0);
  /* редкие сколы и трещины */
  const R = rng(seed + 9); for (let q = 0; q < (o.wear ?? h / 60); q++) { let cx = x + side + 3 + R() * (w - side - 6), cy = top + 10 + R() * (h - 40); const n = R.int(7, 16); for (let j = 0; j < n; j++) { b.set(cx, cy, r[1]); b.set(cx + 1, cy, r[6]); cy++; if (R() < .4) cx += R.int(-1, 1); } }
  if (o.cut) for (let px = 0; px < b.w; px++) { const s = clamp((px - x) / w, 0, 1), c = top + (o.flat ? 0 : (o.tilt ?? 10) * (1 - s) + [0, 5, 2, 8, 3][(s * 4.99) | 0] + vnoise(px / 3, 1, seed) * 3) | 0; for (let py = 0; py < c; py++) b.d[py * b.w + px] = 0; if (b.get(px, c)) { b.set(px, c, r[7]); b.set(px, c + 1, r[px < x + side ? 4 : 6]); b.set(px, c + 2, r[px < x + side ? 3 : 5]); } }
  const mo = o.moss ?? .4; if (mo) for (let py = 1; py < b.h; py++) for (let px = 0; px < b.w; px++) { const c = b.get(px, py); if (!c) continue; const n = vnoise(px / 9, py / 6, seed + 7) * .75 + vnoise(px / 3.5, py / 3, seed + 8) * .25 + smooth((py - base + h * .3) / (h * .5)) * .22 - .14; if (n > 1.06 - mo * .6) b.d[py * b.w + px] = HUE.moss[clamp((px < x + side ? 0 : 1) + ((n - 1.06 + mo * .6) * 9 | 0), 0, 3)]; }
  if (o.tint) b.map(o.tint); B.blit(b, X - M, Base - base);
}
/* кладка: крупные ровные камни, у каждого свой тон; верх обрывается по камням */
function ashlar(b, x0, x1, base, top, seed, o = {}) {
  const r = o.r || HUE.carve, lo = o.lo ?? 2, H = o.row || 11, W = o.w || 24; let y = base;
  for (let row = 0; row < 80; row++) { const hh = H + (hash2(row, 1, seed) * 3 | 0) - 1, yT = y - hh; let any = 0, x = x0 - (hash2(row, 2, seed) * W | 0);
    while (x < x1) { const w = W * (.65 + hash2(x, row, seed) * .8) | 0, t = top(x + w / 2); if (yT + hh * .5 > t && !(o.hole && o.hole(x + w / 2, yT + hh / 2, w))) { any = 1; const k = hash2(x, row, seed + 1), q = lo + (k > .8 ? 1 : k < .2 ? -1 : 0); for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) { const px = x + i, py = yT + j; if (px < x0 || px >= x1 || o.clip && !o.clip(px, py)) continue; let c = q; if (j === hh - 1 || i === w - 1) c = Math.max(0, lo - 2); else if (j === 0) c = q + 1; else if (i === w - 2 && j < hh - 2) c = q + (k > .5 ? 1 : 0); else if (vnoise(px / 9, py / 5, seed + 3) > .74) c = q + 1; if ((i < 1 || i > w - 3) && (j < 1 || j > hh - 3)) c = Math.max(0, lo - 2); b.set(px, py, r[clamp(c, 0, 7)]); } } x += w; }
    y = yT; if (!any) break; } }

/* ---------- бурая арка ---------- */
/* x0–x1 — где ходят по балке, top — уровень ступней, c1 и c2 — середины опор */
function archway(b, x0, x1, top, base, c1, c2, seed) {
  const r = HUE.earth, a = x0 - 6, z = x1 + 6, F = wash(r, 4, 34, 9, seed, { hi: .6, lo: .3 }), S = wash(r, 2, 26, 15, seed + 1), TH = 20, by = top + 3 + TH, uy = by + 8, cw = 42;
  /* свод: тело между опорами и светлая кромка */
  const l = c1 + cw / 2 - 2, q = c2 - cw / 2 + 2, m = (l + q) / 2, R = (q - l) / 2; for (let x = l | 0; x <= q; x++) { const u = (x + .5 - m) / R, yb = uy + 7 + (1 - Math.sqrt(Math.max(0, 1 - u * u))) * 56; for (let y = uy - 2; y < yb; y++) { const d = yb - y; b.set(x, y, d < 1.5 ? r[u < 0 ? 6 : 1] : d < 5 ? r[u < 0 ? 4 : 2] : d < 6.4 ? r[1] : S(x, y)); } }
  for (const [c, k] of [[c1, 0], [c2, 1]]) {
    const xa = c - cw / 2, side = 11; b.rect(xa, uy - 2, side, base - uy + 2, S); b.rect(xa + side, uy - 2, cw - side, base - uy + 2, F); b.rect(xa + side, uy - 2, 1, base - uy + 2, r[5]); b.rect(xa + cw - 1, uy - 2, 1, base - uy - 6, r[6]);
    /* шестигранники один в другом, как гербовый щит под балкой */
    for (let i = 0; i < 3; i++) { const w = 13 - i * 4, d = 34 - i * 7, cx = xa + side + (cw - side) / 2; b.path([cx - w + 1, uy + 1, cx - w + 1, uy + d, cx + .5, uy + d + w * .9, cx + w + 1, uy + d, cx + w + 1, uy + 1], r[i === 1 ? 6 : 5], 1); b.path([cx - w, uy, cx - w, uy + d, cx, uy + d + w * .9, cx + w, uy + d, cx + w, uy], r[i === 1 ? 1 : 2], 1); }
    /* пята: две ступени */
    for (let i = 0; i < 2; i++) { const e = 7 - i * 4, y = base - 7 - i * 6; b.rect(xa - e, y, side + e, 7, r[2]); b.rect(xa + side, y, cw - side + e, 7, r[4]); b.rect(xa + side, y, cw - side + e, 1, r[7]); b.rect(xa - e, y, side + e, 1, r[3]); b.rect(xa - e, y + 6, cw + e * 2, 1, r[1]); }
  }
  /* исподняя балка: тень с рваным краем */
  b.poly([a + 9, by - 2, z - 7, by - 2, z - 17, uy, a + 17, uy], S); for (let x = a + 17 | 0; x < z - 17; x++) b.set(x, uy - 1, r[0]);
  /* сама балка: верхняя грань, лицо, тень снизу */
  b.poly([a + 5, top - 4, z - 6, top - 4, z, top + 3, z - 2, by - 8, z - 9, by, a + 9, by, a + 1, by - 7, a, top + 3], F); for (let x = a; x < z; x++) { const d = 4 + vnoise(x / 13, 1, seed + 6) * 7 + vnoise(x / 4, 2, seed + 7) * 2 | 0; for (let y = by - d; y < by; y++) if (b.get(x, y) && y > top + 5 && !(x > z - 9 && y > by - (x - z + 18))) b.set(x, y, r[y > by - 3 ? 1 : 2]); }
  b.poly([a + 5, top - 4, z - 6, top - 4, z, top + 2, a, top + 2], (px, y) => r[y < top - 1 ? 5 : 6]); b.line(a + 1, top + 2, z - 1, top + 2, r[7]);
  b.poly([a, top + 3, a + 6, top + 3, a + 11, by - 1, a + 9, by, a + 1, by - 7], r[2]); b.line(a + 6, top + 3, a + 11, by - 1, r[5]); b.poly([z - 9, top + 3, z, top + 3, z - 2, by - 8, z - 9, by], r[5]); b.line(z - 9, top + 3, z - 9, by - 1, r[6]);
  /* стыки глыб */
  for (const [u, k] of [[.2, 1], [.44, 0], [.68, 1], [.86, 0]]) { const x = Math.round(lerp(a, z, u)); b.path([x, top + 3, x, top + 9, x + (k ? 2 : -2), top + 15, x + (k ? 1 : -1), by], r[0], k ? 2 : 1); b.path([x + 2, top + 3, x + 2, top + 9, x + (k ? 4 : 0), top + 15], r[6]); b.path([x - 1, top - 4, x, top + 2], r[2]); }
  mossCap(b, a + 6, z - 6, top, seed + 4, .4, 4);
}
/* ---------- телега ---------- */
function wheelArt(b, cx, cy, R, o = {}) {
  const w = HUE.wood, dk = o.dark ? 1 : 0; for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const d = Math.hypot(x, y); if (d > R + .3) continue; const li = (x - y) / R; let c = 0; if (d > R - 2.6) c = d > R - .8 ? 1 : li > .5 ? 5 : li > -.4 ? 4 : 3; else if (d < 2.4) c = d < 1 ? 1 : 5; else { const a = Math.atan2(y, x) / (Math.PI / 4), n = Math.abs(a - Math.round(a)) * d; if (n < .95) c = li > 0 ? 4 : 3; } if (c) b.set(cx + x, cy + y, w[Math.max(0, c - dk)]); else if (d > R - 3.6 && y < 0) b.set(cx + x, cy + y, w[0]); }
}
const board = (b, x, y, w, h, k, seed = 1) => { const r = HUE.wood; b.rect(x, y, w, h, (px, py) => r[clamp(k + (py === y ? 1 : py === y + h - 1 ? -2 : vnoise(px / 9, py * 3, seed) > .72 ? -1 : 0), 0, 7)]); };
const stud = (b, x, y0, y1, k = 4, t = 4) => { const r = HUE.wood; b.rect(x, y0, t, y1 - y0, (px) => r[px === x ? k - 2 : px === x + t - 1 ? k + 1 : k]); b.rect(x, y0, t, 1, r[Math.min(7, k + 2)]); };
function wagon(b, x, base) {
  const r = HUE.wood; wheelArt(b, x + 40, base - 10, 10, { dark: 1 }); wheelArt(b, x + 96, base - 10, 10, { dark: 1 });
  b.rect(x + 2, base - 19, 106, 3, r[1]);
  /* низкий кузов слева */
  for (let i = 0; i < 3; i++) board(b, x, base - 34 + i * 5, 62, 5, 3 + (i === 0 ? 1 : 0), i); for (const q of [0, 29, 57]) stud(b, x + q, base - 38, base - 17, 4);
  /* высокий ящик справа с раскосом */
  for (let i = 0; i < 6; i++) board(b, x + 60, base - 49 + i * 5, 46, 5, 3, 7 + i); b.path([x + 65, base - 47, x + 81, base - 21], r[5], 3); b.path([x + 65, base - 46, x + 81, base - 20], r[2], 1); b.path([x + 101, base - 47, x + 85, base - 21], r[5], 3); b.path([x + 101, base - 46, x + 85, base - 20], r[2], 1);
  for (const q of [59, 81, 103]) stud(b, x + q, base - 54, base - 17, 4); board(b, x + 58, base - 51, 50, 3, 5, 20); board(b, x - 1, base - 20, 110, 3, 4, 21);
  /* опущенный борт */
  b.poly([x + 107, base - 24, x + 128, base - 13, x + 129, base - 9, x + 107, base - 20], r[4]); b.path([x + 107, base - 25, x + 128, base - 14], r[6]); b.path([x + 107, base - 20, x + 129, base - 9], r[1]);
  wheelArt(b, x + 13, base - 13, 13); wheelArt(b, x + 74, base - 13, 13);
  /* поклажа: мешки, свёрнутая шкура */
  const sack = (cx, cy, rx, ry, c) => { b.ellipse(cx, cy, rx, ry, (px, py) => c[(px - cx) / rx - (py - cy) / ry > .5 ? 2 : (px - cx) / rx - (py - cy) / ry > -.6 ? 1 : 0]); }, cl = ramp('#3b3320 #5c5136 #7f7250'); sack(x + 14, base - 38, 9, 6, cl); sack(x + 32, base - 39, 10, 7, cl); b.rect(x + 30, base - 47, 4, 3, cl[2]); b.rect(x + 30, base - 44, 4, 1, hex('#8a3a24')); b.capsule(x + 66, base - 55, 4, x + 98, base - 55, 4, (px, py) => ramp('#2c1d13 #49321f #6b4c30')[py < base - 56 ? 2 : py < base - 53 ? 1 : 0]); for (const q of [74, 90]) b.rect(x + q, base - 59, 2, 8, hex('#a9875a'));
}

/* ---------- стоянка ---------- */
const HIDE = ramp('#211810 #3a2b1c #57422b #74593a #92754d #b09468');
/* шатёр из шкур: теневой скат слева, вход справа */
function hideTent(b, x, base, o = {}) {
  const r = HIDE, w = HUE.wood, p = a => a.map((v, i) => i % 2 ? base - v : x + v);
  b.path(p([24, 40, 12, 58]), w[3], 2); b.path(p([22, 40, 34, 57]), w[4], 2); b.path(p([60, 44, 50, 61]), w[3], 2); b.path(p([60, 44, 72, 60]), w[5], 2);
  b.poly(p([0, 0, 23, 46, 61, 49, 42, 0]), wash(r, 2, 15, 13, 3)); b.poly(p([42, 0, 61, 49, 84, 0]), wash(r, 4, 13, 12, 4));
  /* швы, заплаты, складки */
  for (const [q0, q1] of [[10, 33], [21, 43], [32, 53]]) { b.path(p([q0, 0, q1, 47]), r[1]); b.path(p([q0 + 1, 0, q1 + 1, 47]), r[3]); } b.poly(p([14, 9, 20, 21, 29, 20, 24, 8]), r[3]); b.path(p([14, 9, 20, 21, 29, 20, 24, 8, 14, 9]), r[1]); b.path(p([67, 6, 60, 45]), r[3]); b.path(p([76, 6, 63, 44]), r[5]);
  b.path(p([23, 46, 61, 49]), r[5]); b.path(p([61, 49, 84, 0]), r[5]); b.path(p([61, 49, 42, 0]), r[1]); b.path(p([0, 0, 23, 46]), r[3]);
  /* вход: тёмное нутро, откинутый полог, внутри шкура и огонёк */
  b.poly(p([53, 0, 61, 34, 72, 0]), hex('#0d0a08')); b.poly(p([56, 0, 61, 12, 67, 0]), hex('#2a150c')); b.poly(p([72, 0, 61, 34, 66, 24, 78, 2]), r[2]); b.path(p([61, 34, 53, 0]), r[5]); b.path(p([61, 34, 72, 0]), r[1]);
  /* край, прижатый камнями; оттяжка */
  for (let i = 0; i < 40; i++) { const q = i, h = 1 + hash2(i, 3, 7) * 2 | 0; b.rect(x + 1 + q, base - h, 1, h, r[1]); } for (const q of [4, 17, 33, 46, 80]) boulderOf(b, x + q, base + 1, 9, 5, 40 + q, { moss: 0 }); b.path(p([23, 46, -12, 0]), hex('#8f7a50')); b.path(p([61, 49, 94, 0]), hex('#b59c66')); b.rect(x - 13, base - 4, 2, 5, w[5]); b.rect(x + 93, base - 4, 2, 5, w[5]);
}
/* котёл на треноге */
function tripod(b, x, base) {
  const w = HUE.wood, m = HUE.iron; b.path([x - 20, base, x + 1, base - 50], w[3], 2); b.path([x + 5, base - 2, x + 1, base - 50], w[2], 2); b.path([x + 20, base, x, base - 50], w[5], 2); for (let i = 0; i < 3; i++) b.rect(x - 3, base - 47 + i * 2, 6, 1, hex(i & 1 ? '#6a5636' : '#b59c66'));
  for (let y = base - 42; y < base - 32; y++) b.set(x + (y >> 1 & 1), y, m[4]); b.path([x - 8, base - 30, x - 5, base - 34, x + 5, base - 34, x + 8, base - 30], m[3]);
  b.poly([x - 10, base - 31, x + 10, base - 31, x + 11, base - 26, x + 7, base - 19, x - 7, base - 19, x - 11, base - 26], (px, y) => m[px > x + 5 && y < base - 22 ? 3 : px > x - 2 ? 2 : 1]); b.rect(x - 11, base - 32, 22, 2, m[4]); b.rect(x + 4, base - 28, 2, 5, m[4]); b.rect(x - 9, base - 32, 18, 1, hex('#6b4a2a'));
}
/* указатель */
function signpost(b, x, base) { const r = HUE.wood; stud(b, x - 2, base - 40, base, 4, 4); b.poly([x - 13, base - 37, x + 13, base - 38, x + 20, base - 33, x + 13, base - 27, x - 13, base - 28], wash(r, 5, 9, 3, 5)); b.path([x - 13, base - 38, x + 13, base - 39, x + 20, base - 34], r[7]); b.path([x - 13, base - 28, x + 13, base - 27, x + 20, base - 33], r[2]); b.poly([x + 9, base - 25, x - 10, base - 24, x - 16, base - 20, x - 10, base - 15, x + 9, base - 16], wash(r, 4, 9, 3, 6)); b.path([x - 10, base - 25, x + 9, base - 26], r[6]); b.path([x - 16, base - 20, x - 10, base - 15, x + 9, base - 16], r[2]); for (const [q, y] of [[-8, 35], [-3, 35], [2, 35], [7, 35]]) { b.rect(x + q, base - y, 1, 5, r[1]); b.set(x + q + 1, base - y + 1, r[1]); b.set(x + q + 2, base - y + 2, r[1]); } for (const q of [-6, -1, 4]) { b.rect(x + q, base - 23, 1, 5, r[1]); b.set(x + q + 1, base - 21, r[1]); } b.set(x - 1, base - 33, HUE.iron[4]); b.set(x, base - 21, HUE.iron[4]); }

/* ---------- поле павших ---------- */
/* рунный камень: змей по краю, руны столбцом. runes — куда лечь свечению */
function rune9(b, x, y, k, c) { const P = [[0, 0, 0, 6, 0, 0, 3, 2], [0, 0, 0, 6, 0, 1, 3, 3, 0, 5], [0, 0, 0, 6, -2, 2, 2, 4], [0, 0, 0, 6, 0, 0, 3, 1, 3, 3, 0, 4], [-2, 6, 0, 0, 2, 6], [0, 0, 0, 6, 0, 0, 3, 0, 0, 3, 3, 6], [-2, 0, 2, 6, 2, 0, -2, 6], [0, 6, 0, 0, 3, 3], [0, 0, 0, 6, 0, 3, 3, 0, 0, 3, 3, 6]][k % 9]; if (k % 9 === 2) { b.path([x, y, x, y + 6], c); b.path([x - 2, y + 2, x + 2, y + 4], c); } else if (k % 9 === 6) { b.path([x - 2, y, x + 2, y + 6], c); b.path([x + 2, y, x - 2, y + 6], c); } else b.path(P.map((v, i) => i % 2 ? y + v : x + v), c); }
function rstone(b, x, base, w, h, seed, o = {}) {
  const r = o.r || HUE.carve, R = rng(seed), l = R.range(.7, .86), q = R.range(.12, .3), p = [x - w / 2, base, x - w / 2 - 1, base - h * .5, x - w * .42, base - h * l, x - w * q, base - h, x + w * .2, base - h * .97, x + w * .46, base - h * .74, x + w / 2, base - h * .4, x + w / 2 + 1, base];
  b.poly(p.map((v, i) => i % 2 ? v : v - 4), r[2]); b.poly(p, wash(r, 4, 14, 11, seed)); b.path([x - w * .42, base - h * l, x - w * q, base - h, x + w * .2, base - h * .97, x + w * .46, base - h * .74], r[7]); b.path([x + w * .46, base - h * .74, x + w / 2, base - h * .4, x + w / 2 + 1, base], r[6]);
  /* змеиная лента */
  const band = (d, c, t) => b.path([x - w / 2 + d, base - 5, x - w * .42 + d, base - h * l + 2, x - w * q + 1, base - h + d, x + w * .2 - 1, base - h * .97 + d, x + w * .46 - d, base - h * .74 + 2, x + w / 2 - d, base - 5], c, t); band(5, r[2], 2); band(4, r[6], 1); band(9, r[2], 1);
  const n = o.rows ?? Math.floor((h - 26) / 10), cols = o.cols ?? Math.max(1, Math.floor((w - 18) / 7)), X0 = x - (cols - 1) * 3.5; for (let i = 0; i < n; i++) for (let j = 0; j < cols; j++) { const X = Math.round(X0 + j * 7), Y = Math.round(base - h * .74 + i * 10 + 2), k = R.int(0, 8); rune9(b, X + 1, Y, k, r[6]); rune9(b, X, Y, k, o.glow || r[1]); if (o.runes) o.runes.push([X, Y, k]); }
  if (o.moss !== 0) for (let px = x - w / 2 - 5 | 0; px < x + w / 2 + 2; px++) { const k = vnoise(px / 5, 3, seed) * (o.moss ?? 12); for (let j = 0; j < k; j++) if (b.get(px, base - 1 - j)) b.set(px, base - 1 - j, HUE.moss[j > k - 2 ? 3 : j > k - 4 ? 2 : 1]); }
}
/* саркофаг: крышка — ровная площадка, на боку плетение */
function tomb(b, x0, x1, top, base, seed) {
  const r = HUE.carve, a = x0 - 5, z = x1 + 5; b.rect(a + 5, top + 8, z - a - 10, base - top - 8, wash(r, 3, 18, 8, seed)); b.rect(a + 5, top + 8, z - a - 10, 2, r[1]); b.rect(a - 1, base - 5, z - a + 2, 5, r[4]); b.rect(a - 1, base - 5, z - a + 2, 1, r[6]); b.rect(a - 1, base - 1, z - a + 2, 1, r[1]);
  const n = Math.round((z - a - 14) / 18), w = (z - a - 14) / n; for (let i = 0; i < n; i++) chisel(b, Math.round(a + 7 + i * w) + 1, top + 11, Math.round(w) - 3, base - top - 18, i % 2 ? 'oct' : 'weave', r, 3, 1); b.rect(z - 6, top + 9, 1, base - top - 14, r[5]);
  b.poly([a + 3, top - 3, z - 3, top - 3, z + 1, top + 2, a - 1, top + 2], (px, y) => r[y < top - 1 ? 5 : 6]); b.rect(a - 1, top + 2, z - a + 3, 6, wash(r, 5, 16, 4, seed + 1)); b.rect(a - 1, top + 2, z - a + 3, 1, r[7]); b.rect(a - 1, top + 7, z - a + 3, 1, r[1]); b.path([lerp(a, z, .62), top - 3, lerp(a, z, .6), top + 2, lerp(a, z, .63), top + 7], r[1]); mossCap(b, a, z, top, seed, .34);
}
/* могилы: каменная плита, деревянный крест, меч в насыпи */
function headstone(b, x, base, w, h, seed, o = {}) { const r = HUE.carve, t = o.lean || 0, R = rng(seed); b.poly([x - w / 2, base, x - w / 2 + t * h, base - h * .7, x - w * .24 + t * h, base - h, x + w * .24 + t * h, base - h, x + w / 2 + t * h, base - h * .7, x + w / 2, base].map((v, i) => i % 2 ? v : v - 2), r[1]); b.poly([x - w / 2, base, x - w / 2 + t * h, base - h * .7, x - w * .24 + t * h, base - h, x + w * .24 + t * h, base - h, x + w / 2 + t * h, base - h * .7, x + w / 2, base], wash(r, 4, 9, 7, seed)); b.path([x - w * .24 + t * h, base - h, x + w * .24 + t * h, base - h, x + w / 2 + t * h - 1, base - h * .7], r[7]); if (w > 9) rune9(b, Math.round(x + t * h * .5), Math.round(base - h * .74), R.int(0, 8), r[2]); }
function crossGrave(b, x, base, h, lean = 0) { const r = HUE.wood; b.path([x, base, x + lean, base - h], r[3], 3); b.path([x + 1, base, x + lean + 1, base - h], r[5]); b.path([x + lean * .7 - 6, base - h * .7 + lean * .4, x + lean * .7 + 7, base - h * .7 - lean * .4], r[4], 2); b.path([x + lean * .7 - 6, base - h * .7 - 1 + lean * .4, x + lean * .7 + 7, base - h * .7 - 1 - lean * .4], r[6]); b.rect(x + lean * .7 - 1, base - h * .7 - 2, 4, 4, hex('#8f7a50')); }
function swordGrave(b, x, base, lean = 0) { const m = HUE.iron, w = HUE.wood; b.path([x, base, x + lean, base - 21], m[2], 3); b.path([x, base, x + lean, base - 21], m[4]); b.path([x + 1, base, x + lean + 1, base - 21], m[5]); b.path([x + lean - 5, base - 21 + lean * .3, x + lean + 6, base - 21 - lean * .3], hex('#8a6528'), 2); b.path([x + lean - 5, base - 22 + lean * .3, x + lean + 6, base - 22 - lean * .3], hex('#c79b48')); b.path([x + lean, base - 23, x + lean * 1.3, base - 28], w[4], 2); b.rect(x + lean * 1.3 - 1, base - 30, 3, 3, hex('#c79b48')); }
/* насыпь с дерниной */
function moundArt(b, x, base, w, h, seed) { const g0 = HUE.grass; for (let i = 0; i < w; i++) { const u = i / (w - 1), t = Math.sin(u * Math.PI) ** .7 * h * (.9 + vnoise(i / 6, 1, seed) * .2) | 0; for (let j = 0; j < t; j++) b.set(x - w / 2 + i, base - 1 - j, j > t - 2 ? g0[5] : j > t - 4 ? g0[4] : j < 2 ? HUE.soil[2] : g0[vnoise(i / 5, j / 3, seed) > .6 ? 3 : 2]); } }
/* ---------- старый дуб ---------- */
/* ствол, ветви и корни сперва складываются в один силуэт, и только потом он делится на ровные тона: у ветки нет собственной тени,
   поэтому нет и шва там, где она растёт из ствола. limbs — оси из точек [x, y, полутолщина] */
function timber(b, limbs, r, seed, o = {}) {
  const { w, h } = b, M = new Uint8Array(w * h), at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && M[(y | 0) * w + (x | 0)]; let x0 = w, x1 = 0, y0 = h, y1 = 0;
  for (const S of limbs) for (let i = 0; i + 1 < S.length; i++) {
    const [ax, ay, aw] = S[i], [bx, by, bw] = S[i + 1], dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, m = Math.max(aw, bw) + 1, xa = Math.max(0, Math.floor(Math.min(ax, bx) - m)), xb = Math.min(w - 1, Math.ceil(Math.max(ax, bx) + m)), ya = Math.max(0, Math.floor(Math.min(ay, by) - m)), yb = Math.min(h - 1, Math.ceil(Math.max(ay, by) + m)); x0 = Math.min(x0, xa); x1 = Math.max(x1, xb); y0 = Math.min(y0, ya); y1 = Math.max(y1, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const px = x + .5 - ax, py = y + .5 - ay, t = clamp((px * dx + py * dy) / l2, 0, 1); if (Math.hypot(px - dx * t, py - dy * t) <= Math.max(.7, lerp(aw, bw, t))) M[y * w + x] = 1; }
  }
  /* сколько дерева между точкой и светом и сколько за ней */
  const go = (x, y, s) => { let k = 0; while (k < 44 && at(x + .5 + s * .6 * (k + 1), y + .5 - s * .8 * (k + 1))) k++; return k; }, shade = o.shade || (() => 0);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (!M[y * w + x]) continue;
    const a = go(x, y, 1), z = go(x, y, -1), n = a + z + 1, k = (a + .5) / n + (vnoise(x / 4, y / 13, seed) - .5) * .34 + shade(x, y);
    b.set(x, y, o.moss && o.moss(x, y, a, n) || r[n < 5 ? (a ? 1 : 2) : k > .5 ? 1 : a < 1 ? 4 : k < .2 ? 3 : 2]); }
}
/* листва комьями: три больших тона, рваный край, тёмный испод. Ком — [x, y, полуширина, полувысота]; ближние идут последними */
function leafage(b, L, r, seed, lo = 0) {
  L.forEach(([cx, cy, rx, ry], i) => { const s = seed + i * 17; for (let y = Math.floor(cy - ry - 5); y <= cy + ry + 4; y++) for (let x = Math.floor(cx - rx - 6); x <= cx + rx + 6; x++) {
    const dx = (x + .5 - cx) / rx, dy = (y + .5 - cy) / ry, d = Math.hypot(dx, dy) + (vnoise(x / 7, y / 6, s) - .5) * .4 + (vnoise(x / 2.4, y / 2.2, s + 3) - .5) * .2; if (d > 1) continue;
    const v = dx * .4 - dy * .95 + (vnoise(x / 11, y / 6.5, s + 5) - .5) * .95; b.set(x, y, r[clamp((v > .5 ? 3 : v > -.2 ? 2 : v > -.75 ? 1 : 0) - lo, 0, r.length - 1)]); } });
}
/* плавная ось: кривая через заданные точки */
function bough(S) {
  const out = [], n = S.length - 1, q = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) out.push([0, 1, 2].map(k => q(S[Math.max(0, i - 1)][k], S[i][k], S[i + 1][k], S[Math.min(n, i + 2)][k], j / 5))); out.push(S[n]); return out;
}
/* коренастый ствол, пять ветвей и плотная крона. Всё задано от руки: x вправо, y вверх, высота 215 */
const OAK = {
  limbs: [[[0, -4, 20], [1, 5, 15.5], [4, 18, 12.4], [5, 36, 10.8], [1, 54, 10.4], [-1, 70, 10]],
    [[2, 46, 9], [-16, 67, 8], [-42, 76, 6.2], [-60, 93, 4.8], [-82, 100, 3.4], [-98, 116, 2]], [[-40, 76, 4.8], [-52, 97, 3.6], [-49, 122, 2.2]],
    [[-1, 66, 9.4], [-9, 89, 7.4], [1, 110, 5.6], [-8, 130, 4], [-8, 148, 2]], [[-1, 104, 5], [16, 121, 3.4], [17, 138, 2]],
    [[2, 60, 8.8], [20, 83, 7.2], [43, 91, 5.6], [58, 111, 4.2], [80, 118, 2.8], [92, 132, 1.8]],
    [[-9, 5, 8], [-26, 0, 4.6], [-42, -6, 2.6]], [[10, 5, 8], [26, 1, 4.6], [41, -6, 2.6]], [[-2, 4, 7], [-9, -7, 6]]],
  /* у голого дерева ветви не кончаются в листве, а сходят на нет */
  bare: [[[-60, 93, 4.6], [-84, 101, 3.4], [-102, 118, 2.2], [-108, 138, 1.2]], [[-84, 101, 2.8], [-98, 99, 1.9], [-114, 106, 1.1]], [[-52, 97, 3.5], [-49, 122, 2.6], [-60, 146, 1.3]],
    [[1, 110, 5.4], [-8, 132, 4.2], [-3, 158, 3], [-14, 182, 1.9], [-11, 200, 1.1]], [[-8, 132, 3.2], [-25, 146, 2.3], [-31, 164, 1.2]], [[16, 121, 3.5], [16, 141, 2.6], [26, 160, 1.8], [22, 180, 1.1]], [[58, 111, 4], [80, 118, 3], [95, 136, 2], [111, 141, 1.1]], [[58, 111, 3.2], [61, 132, 2.3], [75, 150, 1.2]]],
  deep: [[-68, 124, 42, 18], [-26, 132, 44, 20], [24, 121, 38, 21], [62, 124, 42, 18], [-34, 158, 54, 26], [30, 160, 54, 26]],
  lit: [[-22, 190, 34, 18], [20, 194, 36, 19], [50, 180, 30, 17], [-54, 172, 32, 19], [-6, 170, 38, 20], [70, 160, 30, 18], [36, 164, 32, 18], [-74, 150, 33, 18], [-34, 150, 34, 18], [8, 147, 33, 17], [52, 144, 33, 18], [-98, 130, 26, 14], [94, 134, 25, 15], [-62, 130, 26, 13], [74, 127, 25, 12]],
};
function oldOak(b, x, base, h, seed, o = {}) {
  const k = h / 215, f = o.flip ? -1 : 1, r = o.r || ramp('#17130f #2a241c #40382c #5a5040 #796c55'), lf = o.leaf === undefined ? ramp('#121a14 #1f2c1c #334422 #4b5e2c') : o.leaf, M = HUE.moss, cloud = L => L.map(([cx, cy, rx, ry]) => [x + cx * k * f, base - cy * k, rx * k, ry * k]);
  if (lf) leafage(b, cloud(OAK.deep), lf, seed, 1);
  timber(b, (lf ? OAK.limbs : [...OAK.limbs, ...OAK.bare]).map(S => bough(S).map(([px, py, w]) => [x + px * k * f, base - py * k, w * k])), r, seed, { shade: lf ? (px, y) => (base - y) / k > 92 ? .3 : 0 : null, moss: (px, y, a, n) => n > 6 && vnoise(px / 9, y / 6, seed + 40) + (n > 12 ? .06 : 0) - a * .05 > .66 ? M[a < 1 ? 3 : a < 3 ? 2 : 1] : 0 });
  if (lf) leafage(b, cloud(OAK.lit), lf, seed + 90);
}

/* ---------- кусты, папоротник, утёс ---------- */
/* куст: облачка мелкой листвы, у каждого тёмный испод и светлая макушка справа */
function thicket(b, x, base, w, h, seed, o = {}) {
  const R = rng(seed), r = o.r || HUE.moss.concat(hex('#96b552')), n = Math.max(3, Math.round(w / 11)), P = []; for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, e = Math.sqrt(1 - u * u * .8); P.push([x + u * w * .4, base - h * R.range(.28, .46) * e, w / n * R.range(.95, 1.35), h * R.range(.36, .5) * (.6 + e * .4), R.int(0, 9999)]); } for (let i = 0; i < n * .7; i++) P.push([x + R.range(-.24, .24) * w, base - h * R.range(.55, .74), w / n * R.range(.8, 1.2), h * R.range(.24, .36), R.int(0, 9999)]);
  P.sort((p, q) => p[1] - q[1]); for (const [cx, cy, rx, ry, s] of P) for (let py = Math.floor(cy - ry - 2); py <= Math.min(base, cy + ry + 2); py++) for (let px = Math.floor(cx - rx - 2); px <= cx + rx + 2; px++) { const dx = (px + .5 - cx) / rx, dy = (py + .5 - cy) / ry, d = Math.hypot(dx, dy) + (vnoise(px / 3, py / 2.4, s) - .5) * .66; if (d > 1) continue; const v = 1.7 + dx * .7 - dy * 1.25 + (vnoise(px / 3.6, py / 2.6, s + 3) - .5) * 2.4; b.set(px, py, r[clamp(v | 0, 0, r.length - 1)]); }
  if (o.berry) for (let i = 0; i < w / 5; i++) { const px = x + R.range(-.4, .4) * w | 0, py = base - R.range(.2, .8) * h | 0; if (b.get(px, py)) { b.set(px, py, hex('#c2412c')); b.set(px + 1, py, hex('#8a2418')); } }
}
/* утёс: глыбы одна на другой, уходят за верх кадра */
function bluff(b, x, base, w, top, seed, o = {}) { const R = rng(seed), L = []; for (let y = base + 8; y > top; y -= R.range(46, 66)) L.push([x + R.range(-.16, .16) * w - (base - y) * (o.lean || 0), y, w * R.range(.9, 1.15), R.range(84, 116), R.int(0, 999)]); for (const [cx, y, ww, h, s] of L.reverse()) boulderOf(b, cx, y, ww, h, s, { n: 7, moss: o.moss ?? .32, r: o.r, tint: o.tint, sink: 0 }); }

/* ---------- кладка заставы ---------- */
/* зубчатая стена. top — высота верха, gaps — где стена обвалилась */
function rampart(b, x0, x1, base, top, seed, o = {}) {
  const r = o.r || HUE.carve, lo = o.lo ?? 2, T = x => top + (o.fall ? o.fall(x) : 0), arch = o.arch || [], inA = (x, y, e = 0) => arch.some(a => { const d = Math.abs(x + .5 - a.x), hw = a.w / 2 + e, yt = base - a.h + a.w / 2; return y > yt ? d < hw : Math.hypot(d, y - yt) < hw; });
  ashlar(b, x0, x1, base, T, seed, { r, lo, clip: (x, y) => !inA(x, y), hole: null });
  /* проём: глубина, арочные камни */
  for (const a of arch) { const yt = base - a.h + a.w / 2, dk = o.dark || ramp('#0a0b09 #0f110e #161914'); for (let y = base - a.h; y < base; y++) for (let x = a.x - a.w / 2 | 0; x < a.x + a.w / 2; x++) if (inA(x, y)) b.set(x, y, dk[x > a.x + a.w * .28 && y > yt ? 2 : y < yt - a.w * .3 ? 0 : 1]); const n = Math.max(7, Math.round(a.w * 1.9 / 11) | 1); for (let i = 0; i < n; i++) { const p = i / n * Math.PI, q = (i + 1) / n * Math.PI, ri = a.w / 2, ro = a.w / 2 + (i === n >> 1 ? 13 : 10), P = (g, e) => [a.x - Math.cos(g) * e, yt - Math.sin(g) * e], k = i > n * .55 ? 6 : i > n * .3 ? 5 : 4; b.poly([...P(p, ri), ...P(p, ro), ...P(q, ro), ...P(q, ri)], r[k]); b.line(...P(p, ri), ...P(p, ro), r[1]); b.line(...P(p, ro), ...P(q, ro), r[Math.min(7, k + 1)]); b.line(...P(p, ri), ...P(q, ri), r[2]); }
    for (let y = yt; y < base; y += 11) for (const s of [-1, 1]) { const w = ((y - yt) / 11 | 0) & 1 ? 12 : 8, X = s < 0 ? a.x - a.w / 2 - w : a.x + a.w / 2, hh = Math.min(11, base - y), k = s < 0 ? 4 : 5; b.rect(X, y, w, hh, r[k]); b.rect(X, y, w, 1, r[k + 1]); b.rect(X, y + hh - 1, w, 1, r[1]); b.rect(s < 0 ? X : X + w - 1, y, 1, hh, r[1]); if (s < 0) b.rect(X + w - 1, y, 1, hh, r[6]); } }
  /* пояс под зубцами и сами зубцы */
  if (o.merlon) { const m = o.merlon, st = m.step || 24, w = m.w || 14, h = m.h || 13; for (let x = x0; x < x1; x++) { const t = Math.round(T(x)); if (t > top + 3) continue; b.set(x, t, r[lo + 4]); b.set(x, t + 1, r[lo + 3]); b.set(x, t + 2, r[lo + 2]); b.set(x, t + 3, r[lo + 2]); b.set(x, t + 4, r[0]); if (((x - x0) / 7 | 0) & 1) for (let j = 5; j < 9; j++) b.set(x, t + j, r[j === 8 ? 0 : lo + 1]); } for (let x = x0 + (m.at || 0), i = 0; x < x1 - w * .6; x += st, i++) { if (T(x + w / 2) > top + 3 || (m.skip || []).includes(i)) continue; const hh = h - (hash2(i, 3, seed) > .7 ? 5 : 0), y = top - hh, ww = Math.min(w, x1 - x); b.rect(x, y, ww, hh, wash(r, lo + 1, 9, 7, seed + i)); b.rect(x - 1, y - 2, ww + 2, 3, r[lo + 2]); b.rect(x - 1, y - 2, ww + 2, 1, r[Math.min(7, lo + 5)]); b.rect(x + ww - 1, y + 1, 1, hh, r[lo + 3]); b.rect(x, y + 1, 2, hh - 1, r[lo]); b.rect(x - 1, y + 1, ww + 2, 1, r[0]); } }
}
/* плющ: плеть с листьями парами */
function vine(b, x, y, len, seed, o = {}) { const R = rng(seed), r = HUE.moss; let px = x; for (let j = 0; j < len; j++) { if (R() < .16) px += R() < .5 ? -1 : 1; const k = 1 - j / len; if (j % 3 === 0 && R() < .92) { const w = 1 + Math.round(k * 2.4 * R.range(.6, 1.2)); for (const s of [-1, 1]) if (R() < .8) { b.rect(s > 0 ? px + 1 : px - w, y + j, w, 2, r[s > 0 ? (R() < .3 ? 4 : 3) : 2]); b.rect(s > 0 ? px + 1 : px - w, y + j + 2, w, 1, r[1]); } } b.set(px, y + j, r[j & 1 ? 1 : 0]); } }
const drape = (b, x0, x1, y, seed, len = 40) => { const R = rng(seed); for (let x = x0; x < x1; x += R.range(3, 9)) vine(b, x | 0, y + R.int(0, 2), R.range(.25, 1) * len * (.5 + vnoise(x / 14, 1, seed)), R.int(0, 9999)); };
/* балюстрада: цоколь, столбики-бочонки, перила */
function railing(b, x0, x1, base, h, seed, o = {}) {
  const r = o.r || HUE.carve, lo = o.lo ?? 3; for (let x = x0; x < x1; x++) { if (o.gap && o.gap(x)) continue; const u = ((x - x0) % 10 + 10) % 10; b.rect(x, base - 5, 1, 5, r[lo]); b.set(x, base - 5, r[lo + 2]); b.set(x, base - 1, r[0]); b.rect(x, base - h, 1, 5, r[lo + 1]); b.set(x, base - h, r[Math.min(7, lo + 4)]); b.set(x, base - h + 4, r[lo - 2]); if (u < 6) for (let y = base - h + 5; y < base - 5; y++) { const v = (y - base + h - 5) / (h - 11), e = .9 + 2.1 * Math.sin(Math.min(1, v * 1.15) * Math.PI) ** .7 * .9, d = u + .5 - 3; if (Math.abs(d) < e) b.set(x, y, r[d > e * .3 ? lo + 2 : d < -e * .3 ? lo - 1 : lo + 1]); } }
  for (const x of o.posts || []) { b.rect(x - 7, base - h - 3, 14, h + 3, wash(r, lo + 1, 9, 9, seed + x)); b.rect(x - 7, base - h - 3, 4, h + 3, r[lo - 1]); b.rect(x + 6, base - h - 3, 1, h + 3, r[lo + 3]); b.rect(x - 9, base - h - 6, 18, 4, r[lo + 2]); b.rect(x - 9, base - h - 6, 18, 1, r[Math.min(7, lo + 4)]); b.rect(x - 9, base - h - 2, 18, 1, r[0]); b.rect(x - 8, base - 4, 16, 4, r[lo + 1]); b.rect(x - 8, base - 4, 16, 1, r[lo + 3]); postMark(b, x - 2, base - h + 1, 7, h - 8, r, lo); }
}
/* знак на столбике: утопленная доска, на ней ромб с хвостом — тот же, что на знамёнах */
function postMark(b, x, y, w, h, r, lo) {
  b.rect(x, y, w, h, r[lo]); b.rect(x, y, w, 1, r[lo - 2]); b.rect(x, y, 1, h, r[lo - 2]); b.rect(x + w - 1, y + 1, 1, h - 1, r[Math.min(7, lo + 3)]); b.rect(x + 1, y + h - 1, w - 1, 1, r[Math.min(7, lo + 3)]);
  const c = x + (w >> 1), t = y + 3; for (let i = 0; i < 5; i++) { const e = 2 - Math.abs(i - 2); b.set(c - e, t + i, r[Math.min(7, lo + 3)]); b.set(c + e, t + i, r[i < 2 ? Math.min(7, lo + 3) : lo + 2]); } b.set(c, t + 2, r[lo - 2]); if (h > 12) { b.rect(c, t + 6, 1, h - 11, r[Math.min(7, lo + 3)]); b.rect(c + 1, t + 6, 1, h - 11, r[lo - 2]); }
}
/* каменные ступени: у каждой светлая проступь и подступенок в тени */
function stairway(b, x0, n, w, base, up, r = HUE.carve) { for (let i = 0; i < n; i++) { const x = x0 + i * w, y = base - up * (i + 1); b.rect(x, y, w, b.h - y, r[3]); } }

/* ---------- леса каменщиков ---------- */
/* настил: x0–x1 — где ходят, top — уровень ступней; видна верхняя плоскость, торец доски и тень под ней */
function deckArt(b, x0, x1, top, seed) { const r = HUE.wood, a = x0 - LIP, z = x1 + LIP; for (let x = a; x < z;) { const l = Math.min(z - x, 17 + (hash2(x, seed, 3) * 15 | 0)), k = hash2(x, seed, 5) > .6 ? 1 : 0, j = z - x - l < 6 ? z - x : l; b.rect(x, top - 2, j, 3, r[5 + k]); b.rect(x, top - 2, j, 1, r[6 + k]); b.rect(x, top + 1, j, 4, r[3 + k]); b.rect(x, top + 1, j, 1, r[4 + k]); b.rect(x + j - 1, top - 2, 1, 7, r[1]); b.set(x + 2, top + 3, r[1]); b.set(x + j - 4, top + 3, r[1]); x += j; } b.rect(a, top + 5, z - a, 1, r[0]); for (let x = a + 7; x < z - 6; x += 21) { b.rect(x, top + 5, 5, 5, r[2]); b.rect(x + 1, top + 6, 3, 3, r[5]); } }
function pole(b, x, y0, y1, k = 5) { const r = HUE.wood; b.rect(x, y0, k, y1 - y0, (px, py) => r[clamp((px === x ? 2 : px === x + k - 1 ? 5 : 4) - (vnoise(px, py / 9, x) > .8 ? 1 : 0), 0, 7)]); b.rect(x, y0, k, 1, r[6]); }
const strut = (b, p, t = 3) => { const r = HUE.wood; b.path(p, r[3], t); b.path(p.map((v, i) => i % 2 ? v - (t >> 1) : v), r[5]); };
const bind = (b, x, y, k = 7) => { for (let i = 0; i < 5; i++) b.rect(x, y + i, k, 1, hex(i === 4 ? '#3a2e1c' : i & 1 ? '#8a7448' : '#b59c66')); };
function rungs(b, x, y0, y1) { const r = HUE.wood; b.rect(x, y0, 2, y1 - y0, r[3]); b.rect(x + 1, y0, 1, y1 - y0, r[5]); b.rect(x + 11, y0, 2, y1 - y0, r[3]); b.rect(x + 12, y0, 1, y1 - y0, r[5]); for (let y = y1 - 5; y > y0 + 1; y -= 7) { b.rect(x + 2, y, 9, 2, r[5]); b.rect(x + 2, y + 1, 9, 1, r[2]); } }

/* ---------- гора ---------- */
/* базальтовые столпы: ряд за рядом, свет на правой грани, у каждого ровный скол */
function organ(b, x0, x1, base, top, seed, o = {}) {
  const r = o.r || HUE.rock, R = rng(seed), rows = o.rows || 4; for (let q = 0; q < rows; q++) { const e = q / Math.max(1, rows - 1); for (let x = x0 - R.int(0, 20); x < x1;) { const w = R.int(17, 34), h = top(x + w / 2) + e * (o.drop || 90) + R.range(-26, 26), lo = Math.round(lerp(o.far ?? 1, o.near ?? 2, e)), m = Math.round(w * R.range(.34, .5)); if (h < base) { const y = Math.round(h), a = Math.max(x0, x), z = Math.min(x1, x + w), L = wash(r, lo, 9, 46, R.int(0, 999)), D = wash(r, Math.max(0, lo - 1), 9, 46, R.int(0, 999)); b.rect(a, y, Math.max(0, Math.min(z, x + m) - a), base - y, D); if (x + m < z) b.rect(Math.max(a, x + m), y, z - Math.max(a, x + m), base - y, L); b.rect(a, y, 1, base - y, r[0]); if (x + m > a) b.rect(x + m, y, 1, base - y, r[Math.min(7, lo + 1)]); if (x >= x0 && x + w <= x1 + 2) b.poly([x, y, x + m * .7, y - 4, x + w - 1, y - 3, x + w - 1, y + 1, x + m, y + 3], r[Math.min(7, lo + 2)]); if (x >= x0) for (let yy = y + R.int(18, 60); yy < base; yy += R.int(34, 90)) { b.path([x + 1, yy - 1, x + m, yy + 2, x + w - 2, yy], r[0]); b.path([x + m, yy + 3, x + w - 2, yy + 1], r[Math.min(7, lo + 1)]); } } x += w; } } }
/* балка-ледж: резной антаблемент с ровным верхом. a, z — где ходят */
function lintel(B, a, z, Top, h, seed, o = {}) {
  const r = HUE.carve, ox = a - LIP - 2, b = new Buf(z - a + LIP * 2 + 4, h + 20), top = 10, x0 = 2, x1 = b.w - 2, W = x1 - x0; b.rect(x0 + 3, top + 6, W - 6, h - 6, wash(r, 4, 26, 8, seed)); b.rect(x0 + 3, top + h - 5, W - 6, 5, r[3]); b.rect(x0 + 3, top + h - 5, W - 6, 1, r[1]); b.rect(x0 + 3, top + h - 1, W - 6, 1, r[0]);
  const n = Math.max(1, Math.round((W - 14) / 27)), w = (W - 14) / n; for (let i = 0; i < n; i++) chisel(b, Math.round(x0 + 7 + i * w) + 1, top + 10, Math.round(w) - 3, h - 18, i % 2 ? 'oct' : 'weave', r, 4, 1);
  b.poly([x0 + 4, top - 3, x1 - 4, top - 3, x1, top + 2, x0, top + 2], (px, y) => r[y < top - 1 ? 5 : 6]); b.rect(x0, top + 2, W, 5, wash(r, 5, 18, 4, seed + 1)); b.rect(x0, top + 2, W, 1, r[7]); b.rect(x0, top + 6, W, 1, r[1]); b.rect(x0 + 3, top + 7, W - 6, 1, r[2]);
  for (const [s, on] of [[-1, o.bl], [1, o.br]]) if (on) for (let y = top + 7; y < top + h + 1; y++) { const c = 2 + vnoise(y / 5, 2, seed + s) * 9 * smooth((y - top - 6) / 8) | 0; for (let i = 0; i < c + 3; i++) { const px = s < 0 ? x0 + 3 + i : x1 - 4 - i; if (i < c) b.d[y * b.w + px] = 0; else b.set(px, y, r[s < 0 ? 2 : 6]); } }
  for (const u of o.cracks || []) { const x = Math.round(lerp(x0, x1, u)); b.path([x, top - 3, x - 1, top + 2, x + 2, top + 10, x, top + h], r[0]); b.path([x + 1, top + 2, x + 3, top + 10, x + 1, top + h - 5], r[6]); } mossCap(b, x0 + 6, x1 - 6, top, seed + 5, o.moss ?? .36); B.blit(b, ox, Top - top);
}
/* упавший барабан колонны с ровным верхом */
function drumBlock(b, a, z, top, base, seed) { const r = HUE.carve, x0 = a - LIP, x1 = z + LIP, W = x1 - x0; b.rect(x0 + 2, top + 5, W - 4, base - top - 5, wash(r, 4, 18, 12, seed)); b.rect(x0 + 2, top + 5, Math.round(W * .3), base - top - 5, wash(r, 2, 14, 12, seed + 1)); const m = x0 + 2 + Math.round(W * .3); const n = Math.max(1, Math.round((base - top - 8) / 32)), h = Math.floor((base - top - 10) / n); for (let i = 0; i < n; i++) { const y = top + 8 + i * h; chisel(b, m + 4, y + 2, x1 - m - 10, h - 6, i & 1 ? 'oct' : 'knot', r, 4, 1); chisel(b, x0 + 4, y + 2, m - x0 - 7, h - 6, 'oct', r, 2, 1); b.rect(x0 + 1, y + h - 2, W - 2, 3, r[5]); b.rect(x0 + 1, y + h - 2, W - 2, 1, r[7]); b.rect(x0 + 1, y + h, W - 2, 1, r[1]); b.rect(x0 + 1, y + h - 2, m - x0 - 1, 2, r[3]); } b.poly([x0 + 4, top - 3, x1 - 4, top - 3, x1, top + 2, x0, top + 2], (px, y) => r[y < top - 1 ? 5 : 6]); b.rect(x0, top + 2, W, 4, r[5]); b.rect(x0, top + 2, W, 1, r[7]); b.rect(x0, top + 5, W, 1, r[1]); b.rect(x1 - 3, top + 6, 1, base - top - 6, r[6]); b.rect(x0 - 1, base - 4, W + 2, 4, r[4]); b.rect(x0 - 1, base - 4, W + 2, 1, r[6]); mossCap(b, x0 + 3, x1 - 3, top, seed + 2, .4); }

/* ---------- врата Чертога ---------- */
function hallGate(b, base) {
  const G0 = GATE, r = HUE.carve, L = G0.x - G0.w / 2, R = G0.x + G0.w / 2, T = base - G0.h;
  /* лик над порталом: глазницы пусты — огонь в них зажигает сердце стража */
  gateVisage(b, G0.x, base - 236, ramp('#0c0d0b #171813 #24251f #33342c #45463b #59594b #6f6e5c #88866f'));
  /* четыре исполинских столпа и карниз над ними */
  for (const [x, s] of [[2716, 1], [2894, 2]]) column(b, x, base, 40, 288, 550 + s, { side: 12, kinds: ['oct', 'knot'], cap: 1, moss: .1, wear: 2 });
  for (const [x, s] of [[2562, 3], [3044, 4]]) column(b, x, base, 46, 330, 550 + s, { side: 15, kinds: ['knot', 'oct', 'rune'], cap: 1, moss: .3, wear: 3 });
  /* портал: рамы одна в другой, наружная выступает сильнее */
  for (let i = 2; i >= 0; i--) { const e = 9 + i * 10, up = 12 + i * 15, k = [4, 3, 2][i]; b.rect(L - e, T - up, G0.w + e * 2, G0.h + up, wash(r, k, 30, 15, 510 + i)); b.rect(L - e, T - up, G0.w + e * 2, 2, r[k + 3]); b.rect(L - e, T - up + 2, G0.w + e * 2, 1, r[1]); b.rect(R + e - 1, T - up, 1, G0.h + up, r[k + 3]); b.rect(R + e - 3, T - up + 2, 1, G0.h + up, r[k - 1]); b.rect(L - e, T - up + 2, 3, G0.h + up, r[k - 2]); b.rect(L - e + 3, T - up + 3, 1, G0.h + up, r[k + 1]); }
  for (let i = 0; i < 9; i++) chisel(b, L - 26 + i * 19, T - 39, 17, 12, i & 1 ? 'oct' : 'weave', r, 3, 1);
  for (let i = 0; i < 24; i++) { rune9(b, L - 14 + i * 6, T - 24, i * 5 + 2, r[6]); rune9(b, L - 15 + i * 6, T - 24, i * 5 + 2, r[0]); }
  for (const k of [-1, 1]) for (let i = 0; i < 6; i++) { const x = k < 0 ? L - 17 : R + 3; chisel(b, x, T + 2 + i * 28, 14, 25, i & 1 ? 'oct' : 'knot', r, k < 0 ? 3 : 4, 1); }
  /* замковый камень: пустое гнездо под сердце */
  b.poly([G0.x - 19, T - 18, G0.x + 19, T - 18, G0.x + 13, T + 8, G0.x - 13, T + 8], r[4]); b.poly([G0.x + 4, T - 18, G0.x + 19, T - 18, G0.x + 13, T + 8, G0.x + 3, T + 8], r[5]); b.path([G0.x - 19, T - 18, G0.x + 19, T - 18, G0.x + 13, T + 8], r[7]); b.path([G0.x - 19, T - 18, G0.x - 13, T + 8, G0.x + 13, T + 8], r[1]); b.poly([G0.x - 8, T - 12, G0.x + 8, T - 12, G0.x, T + 3], r[0]); b.path([G0.x + 8, T - 13, G0.x, T + 3], r[6]);
  /* створки: чернёная бронза, на каждой плетение и щит */
  const D = ramp('#10120f #1a1d19 #252a24 #323830 #434a3e #5a6150 #7a8068');
  b.rect(L, T, G0.w, G0.h, wash(D, 2, 24, 26, 520));
  for (const k of [0, 1]) {
    const dx = L + k * G0.w / 2, dw = G0.w / 2, put = (y, h, kd, t) => { const W = dw - 13; chisel(b, dx + 7, y, W, h, kd, D, 2, t); };
    b.path([dx + 3, base - 1, dx + 3, T + 5, dx + dw - 4, T + 5, dx + dw - 4, base - 1], D[4]); b.path([dx + 4, base - 1, dx + 4, T + 6, dx + dw - 5, T + 6], D[0]); put(T + 11, 62, 'knot', 2); put(T + 92, 66, 'weave', 2);
    for (const y of [T + 80, T + 163]) { b.rect(dx + 1, y, dw - 2, 5, D[3]); b.rect(dx + 1, y, dw - 2, 1, D[5]); b.rect(dx + 1, y + 4, dw - 2, 1, D[0]); for (let i = 5; i < dw - 4; i += 9) { b.rect(dx + i, y + 1, 2, 2, D[6]); b.set(dx + i, y + 3, D[1]); } }
  }
  b.rect(G0.x - 1, T, 2, G0.h, D[0]); b.rect(G0.x + 1, T, 1, G0.h, D[4]); b.rect(L, T, G0.w, 5, r[0]); b.rect(L, T, 3, G0.h, r[0]); b.rect(R - 1, T, 1, G0.h, r[0]);
  for (const k of [-1, 1]) { b.ellipse(G0.x + k * 11, base - 74, 6.5, 7.5, D[0]); b.ellipse(G0.x + k * 11, base - 75, 5.5, 6.5, D[5]); b.ellipse(G0.x + k * 11, base - 75, 3.2, 4.2, D[1]); b.ellipse(G0.x + k * 11, base - 82, 3, 2.6, D[6]); }
  /* ступень перед входом */
  b.rect(L - 32, base - 3, G0.w + 64, 3, r[5]); b.rect(L - 32, base - 3, G0.w + 64, 1, r[7]);
}
/* постамент стража: x0–x1 — где ходят */
function plinth(b, x0, x1, top, base, seed) { const r = HUE.carve, H = base - top; for (let i = 0; i < 3; i++) { const e = LIP + 7 - i * 3.5 | 0, y = i === 2 ? top - 2 : base - (i + 1) * 8, y1 = base - i * 8, w = x1 - x0 + e * 2; b.rect(x0 - e, y, w, y1 - y, wash(r, 4, 20, 5, seed + i)); b.rect(x0 - e, y, w, i === 2 ? 3 : 2, r[6]); b.rect(x0 - e, y, w, 1, r[7]); b.rect(x0 - e, y1 - 1, w, 1, r[1]); b.rect(x0 - e, y + 2, 4, y1 - y - 3, r[2]); } for (let i = 0; i < 9; i++) rune9(b, x0 + 6 + i * 8, base - 15, i * 7 + seed, r[1]); }
