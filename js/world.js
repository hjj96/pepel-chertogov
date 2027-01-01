'use strict';
/* Мир: рельеф, слои параллакса и все декорации уровня. */

const PAL = {
  stone: ramp('#24251f #30312a #3e3f37 #4c4d44 #5a5b51 #696a5e #7c7d70'),   // резной серо-зелёный камень
  brown: ramp('#1b1612 #27201a #342c25 #423a32 #4e463d #5c544a #70685c'),   // бурый камень арок
  cliff: ramp('#15140f #1f1d17 #2a2820 #37342b #454237 #544f43 #686253'),
  rock: ramp('#15150f #212119 #302f26 #413f34 #535044 #686354 #817a66'),    // гранёные валуны
  grass: ramp('#171b0d #232911 #323818 #41491d #525c24 #67732d #86913b'),
  moss: ramp('#2c4418 #3e5f1d #527a25 #6f9a34'),
  wood: ramp('#130c0a #241814 #35251c #4a3425 #654930 #876640 #b08f5a'),
  soil: ramp('#100b08 #1c130e #2a1d15 #3a2a1d'),
  pine: ramp('#0f160d #17220f #213516 #2f4d1c #437026 #5d8d33'),
};

/* ---------- рельеф ---------- */
/* ровные площадки, а между ними короткие склоны: всё, что стоит, стоит на ровном */
let LEVEL_W = 3160;
const HPTS = [[0, 0], [735, 0], [765, 6], [796, 6], [820, 14], [892, 14], [916, 6], [1072, 6], [1168, 42], [1800, 42], [1816, 48], [3160, 48]];
const STAIRS = { x0: 1080, x1: 1176, h0: 6, h1: 42, n: 6, w: 16 }; let SILL = 1808;
const BRIDGE = { x0: 1430, x1: 1790 };
const ARENA = { x0: 2556, x1: 3090 };
/* ---------- ярусы ---------- */
/* В подземелье полы лежат друг над другом. Каждый пол — сплошной уступ {id, x0, x1, h, solid}; у пола со ступенями есть at(x) для тела и tread(x) для ступней.
   «Землёй» там считается пол того яруса, где сейчас герой. Всё, что не воздух, — камень: W.rock хранит его по точкам, тем же рисунком, что на экране.
   WALLS — двери и завалы, которые можно открыть; LADDERS — лестницы и цепи; ROOMS — палаты: свет, имя, воздух */
let DEEP = false; const WALLS = [], LADDERS = [], ROOMS = [];
const hOf = (l, x) => l.at ? l.at(x) : l.h;
const tierAt = (x, top) => { let b = HPTS[0][1]; for (const l of LEDGES) if (l.solid && !l.off && x > l.x0 && x < l.x1) { const q = hOf(l, x); if (q > b && q <= top) b = q; } return b; };
/* по этой высоте идёт тело: на лестнице — плавно, через середины ступеней */
const heightAt = x => {
  if (DEEP) return tierAt(x, 30 - P.y);
  if (x <= HPTS[0][0]) return HPTS[0][1];
  for (let i = 1; i < HPTS.length; i++) if (x < HPTS[i][0]) {
    const [xa, ha] = HPTS[i - 1], [xb, hb] = HPTS[i], t = (x - xa) / (xb - xa);
    return xa === STAIRS.x0 - 8 ? lerp(ha, hb, t) : lerp(ha, hb, smooth(t));
  }
  return HPTS[HPTS.length - 1][1];
};
/* а по этой ставятся ступни: у лестницы настоящие ступени. Кромка чуть скруглена, чтобы нога на переносе не прыгала */
const treadAt = x => {
  if (x > STAIRS.x0 - 4 && x < STAIRS.x1) { const u = (x - STAIRS.x0) / STAIRS.w, i = Math.floor(u), k = (u - i) * STAIRS.w; return clamp(STAIRS.h0 + 6 * (k > STAIRS.w - 4 ? i + 1 + (k - STAIRS.w + 4) / 4 : i + 1), STAIRS.h0, STAIRS.h1); }
  if (x > SILL - 12 && x < SILL + 12) return lerp(42, 48, clamp((x - SILL + 4) / 4, 0, 1)); return heightAt(x);
};
/* второй ярус. На уступ запрыгивают снизу и спрыгивают вниз сквозь него; h — высота верха в мерках heightAt.
   Рисунок каждого уступа на пять точек шире этих границ, чтобы у самого края под ногой был камень */
const LEDGES = [
  { id: 'rock1', x0: 647, x1: 698, h: 42 }, { id: 'rock2', x0: 596, x1: 652, h: 82 }, { id: 'arch', x0: 338, x1: 594, h: 122 },
  { id: 'tomb', x0: 958, x1: 1016, h: 32 },
  { id: 'deck1', x0: 1286, x1: 1332, h: 80, wood: true }, { id: 'deck2', x0: 1304, x1: 1386, h: 118, wood: true },
  { id: 'block', x0: 2110, x1: 2160, h: 76 }, { id: 'stump', x0: 2062, x1: 2114, h: 112 }, { id: 'cradle', x0: 2004, x1: 2052, h: 148, wood: true, hung: true }, { id: 'beam', x0: 1832, x1: 2000, h: 184 }, { id: 'liege', x0: 1748, x1: 1807, h: 115 },
  { id: 'plinth1', x0: 2602, x1: 2678, h: 72 }, { id: 'plinth2', x0: 2932, x1: 3008, h: 72 },
];
const ledge = id => LEDGES.find(l => l.id === id), LIP = 5;
/* провалы: внизу колья, упасть — значит погибнуть. deep — на какой глубине острия */
const PITS = [{ id: 'moat', x0: 1028, x1: 1076, deep: 48 }, { id: 'bridge', x0: 1582, x1: 1638, deep: 66 }, { id: 'fall', x0: 2276, x1: 2328, deep: 52 }], PIT = PITS[1];
const here = p => !(p.lava && (p.ice || p.grate)) && (p.h === undefined || Math.abs(p.h + P.y) < 96), rim = p => p.h === undefined ? -heightAt(p.x0) : -p.h;
const pitAt = x => PITS.find(p => x > p.x0 && x < p.x1 && here(p)), inPit = x => !!pitAt(x), voidAt = x => { const p = pitAt(x); return !!p && !p.mire; }, /* трясина держит, пока не засосёт */ nearPit = (x, m = 0) => PITS.some(p => x > p.x0 - m && x < p.x1 + m && here(p));
/* провал между двумя точками, ближний к первой; место у края, если точка над провалом */
/* куда падает мелочь: на землю, а над провалом — на его дно */
const bed = x => { const p = pitAt(x); return p ? rim(p) + p.deep - 6 : -heightAt(x); };
const pitBetween = (a, b) => PITS.filter(p => { if (!here(p)) return false; const m = (p.x0 + p.x1) / 2; return (a - m) * (b - m) < 0; }).sort((p, q) => Math.abs(p.x0 - a) - Math.abs(q.x0 - a))[0];
const brink = (x, m = 13) => { const p = PITS.find(p => x > p.x0 - m && x < p.x1 + m && here(p)); return p ? x < (p.x0 + p.x1) / 2 ? p.x0 - m : p.x1 + m : x; };
let surfaceAt = x => x < 1064 ? 'grass' : x < BRIDGE.x0 - 14 ? 'stone' : x < BRIDGE.x1 + 14 ? 'bridge' : 'stone';

/* ---------- краски ---------- */
const cluster = (r, sx, sy, seed, o = 3, skew = 0, bias) => (x, y) => {
  let v = (fbm((x + skew * y) / sx, y / sy, seed, o) - .27) / .46; if (bias) v += bias(x, y);
  return r[clamp(v * r.length | 0, 0, r.length - 1)];
};
/* гранёная порода: ячейки со сдвигом тона и тёмными швами */
function facet(x, y, sx, sy, seed) {
  const gx = Math.floor(x / sx), gy = Math.floor(y / sy); let d1 = 1e9, d2 = 1e9, id = 0, cx = 0, cy = 0;
  for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
    const a = gx + i, b = gy + j, px = (a + .15 + .7 * hash2(a, b, seed)) * sx, py = (b + .15 + .7 * hash2(a, b, seed + 1)) * sy;
    const d = Math.abs(x - px) / sx * .9 + Math.abs(y - py) / sy + ((x - px) * (hash2(a, b, seed + 3) - .5)) / sx * .7;
    if (d < d1) { d2 = d1; d1 = d; id = hash2(a, b, seed + 2); cx = px; cy = py; } else if (d < d2) d2 = d;
  }
  return { id, e: d2 - d1, u: (x - cx) / sx, v: (y - cy) / sy };
}
const rockPaint = (r, sx, sy, seed, bias) => (x, y) => {
  const f = facet(x + (fbm(x / 9, y / 9, seed + 9, 2) - .5) * 5, y, sx, sy, seed);
  let v = .18 + f.id * .5 - f.u * .28 - f.v * .3 + (fbm(x / 14, y / 7, seed + 5, 2) - .5) * .35 + (bias ? bias(x, y) : 0);
  if (f.e < .05) v -= .22;
  return r[clamp(v * r.length | 0, 0, r.length - 1)];
};

/* ячейка каменного излома: [номер, до шва, шов сверху-слева, где внутри по высоте] */
const _c = [0, 0, 0, 0];
function cell(x, y, sx, sy, seed) {
  const gx = Math.floor(x / sx), gy = Math.floor(y / sy); let d1 = 1e9, d2 = 1e9, a1 = 0, b1 = 0, x1 = 0, y1 = 0, x2 = 0, y2 = 0;
  for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
    const a = gx + i, q = gy + j, px = a + .08 + .84 * hash2(a, q, seed), py = q + .08 + .84 * hash2(a, q, seed + 1), dx = x / sx - px, dy = y / sy - py, d = dx * dx + dy * dy;
    if (d < d1) { d2 = d1; x2 = x1; y2 = y1; d1 = d; a1 = a; b1 = q; x1 = px; y1 = py; } else if (d < d2) { d2 = d; x2 = px; y2 = py; }
  }
  _c[0] = hash2(a1, b1, seed + 2); _c[1] = Math.sqrt(d2) - Math.sqrt(d1); _c[2] = (x2 - x1) * .6 + (y2 - y1) < 0 ? 1 : 0; _c[3] = y1 - y / sy;
}
/* скала крупными изломами: тон держится на грани, свет лежит на верхних рёбрах, тень — под нижними */
const crag = (r, sx, sy, seed, bias) => (x, y) => {
  const wx = x + (vnoise(x / 11, y / 11, seed + 9) - .5) * 5; cell(wx, y, sx, sy, seed); const id = _c[0], e = _c[1] * sx, up = _c[2], hy = _c[3];
  cell(wx, y, sx * .36, sy * .4, seed + 31); let v = .2 + id * .4 + hy * .2 + (_c[0] - .5) * .24 + (fbm(x / 15, y / 8, seed + 5, 2) - .5) * .3 + (bias ? bias(x, y) : 0);
  if (e < 2.2) v += up ? .15 : -.24; else if (_c[1] * sx * .36 < 1.2) v += _c[2] ? .09 : -.12;
  return r[clamp(v * r.length | 0, 0, r.length - 1)];
};
/* гранёный валун. Тело — пересечение плоскостей, каждая грань освещена целиком, как на отколотом камне.
   flat — ровный верх, на который можно встать */
const SUN = [-.5, -.72, .48];
function boulder(b, x, base, w, h, seed, o = {}) {
  const R = rng(seed), r = o.r || PAL.rock, k = r.length, rx = w / 2, ry = h * .6, cy = base - h * .4, F = [], moss = o.moss ?? .5, tint = o.tint;
  const add = (nx, ny, nz, d) => { const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l; F.push([nx, ny, Math.max(nz, .02), d, .44 + (nx * SUN[0] + ny * SUN[1] + nz * SUN[2]) * .5 + (R() - .5) * .1]); };
  const n = o.n || 7; for (let i = 0; i < n; i++) { const a = (i + R.range(-.3, .3)) / n * TAU + 1.1; add(Math.cos(a), Math.sin(a), R.range(0, .16), R.range(.8, 1)); }
  for (let i = 0; i < n + 1; i++) { const a = i * 2.4 + R() * 1.2, z = R.range(.5, 1.5); add(Math.cos(a), Math.sin(a) * .9 - .1, z, R.range(.72, .9)); }
  if (o.flat) { for (const f of F) if (f[1] < -.2) f[3] = Math.max(f[3], 1.02 + -f[1] * .12); add(.04, -1, .3, .955); }
  for (let y = Math.max(0, base - h - 4 | 0); y < Math.min(b.h, base + 4); y++) for (let px = Math.max(0, x - rx - 3 | 0); px < Math.min(b.w, x + rx + 3); px++) {
    const u = (px + .5 - x) / rx, v = (y + .5 - cy) / ry; let z1 = 1e9, z2 = 1e9, f1 = null, f2 = null;
    for (const f of F) { const z = (f[3] - f[0] * u - f[1] * v) / f[2]; if (z < z1) { z2 = z1; f2 = f1; z1 = z; f1 = f; } else if (z < z2) { z2 = z; f2 = f; } }
    if (z1 <= 0) continue;
    const g = Math.hypot((f1[0] / f1[2] - f2[0] / f2[2]) / rx, (f1[1] / f1[2] - f2[1] / f2[2]) / ry), e = (z2 - z1) / g; let t = f1[4];
    if (e < 1.05) t += f1[4] > f2[4] ? .15 : -.12; t += (fbm(px / 9, y / 6, seed + 5, 2) - .5) * .26 + (hash2(px, y, seed) - .5) * .05 - Math.max(0, (y - base + 7) / 7) * .16;
    let c = r[clamp(t * k | 0, 0, k - 1)];
    if (moss) { const m = -f1[1] * .55 + (fbm(px / 9, y / 7, seed + 3, 3) - .5) * 1.7 + (y > base - 5 ? .25 : 0); if (m > 1.02 - moss) c = PAL.moss[clamp(((t - .3) * 5 + (hash2(px, y >> 1, seed) - .5) * 1.6) | 0, 0, 3)]; }
    b.d[y * b.w + px] = tint ? tint(c) : c;
  }
  for (let q = 0; q < (o.cracks ?? w / 34); q++) { let px = x + R.range(-.3, .3) * w, y = base - h * R.range(.4, .85); for (let j = 0, m = R.int(7, 20); j < m; j++) { if (b.get(px, y)) { b.set(px, y, r[0]); if (j & 1) b.set(px + 1, y, r[Math.min(k - 1, 4)]); } y++; px += R.int(-1, 1); } }
}
/* кладка: ряды разной высоты, у каждого камня свой тон, свет сверху и скол. top(x) — верх стены, рвётся по камням */
function masonry(b, x0, x1, base, top, seed, o = {}) {
  const r = o.r || PAL.stone, lo = o.lo ?? 1; let y = base;
  for (let row = 0; row < 60; row++) {
    const hh = 8 + (hash2(row, 1, seed) * 5 | 0), yT = y - hh; let any = 0, x = x0 - (hash2(row, 2, seed) * 14 | 0);
    while (x < x1) {
      const w = 12 + (hash2(x, row, seed) * 18 | 0), t = top(x + w / 2);
      if (yT + hh * .45 > t && !(o.hole && o.hole(x + w / 2, yT + hh / 2))) {
        any = 1; const k = hash2(x, row, seed + 1), out = hash2(x, row, seed + 2) > .84 ? 1 : 0, tone = lo + (k > .74 ? 2 : k > .24 ? 1 : 0) + out;
        for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) {
          const px = x + i, py = yT + j; if (px < x0 || px >= x1) continue; const n = vnoise(px / 5, py / 3, seed + 3); let c = tone + (n > .74 ? 1 : n < .22 ? -1 : 0);
          if (j === hh - 1 || i === w - 1) c = 0; else if (j === 0) c = tone + 2; else if (i === 0) c = tone + 1; else if (j === hh - 2) c = tone - 1;
          if ((i < 2 || i > w - 4) && (j < 2 || j > hh - 4) && hash2(x + (i < 2), row + (j < 2), seed + 4) > .7) c = 0; b.set(px, py, r[clamp(c, 0, r.length - 1)]);
        }
      } x += w;
    }
    y = yT; if (!any) break;
  }
}
/* мох шапками по верхним кромкам и подтёками вниз */
function overgrow(b, x0, y0, x1, y1, seed, amt = .5, r = PAL.moss) {
  for (let x = Math.max(0, x0 | 0); x < Math.min(b.w, x1); x++) { let run = 0; const k = (fbm(x / 17, 1, seed, 3) - 1 + amt) * 26; for (let y = Math.max(1, y0 | 0); y < Math.min(b.h, y1); y++) { const c = b.d[y * b.w + x]; if (!c) { run = 1; continue; } if (run) { const d = run - 1; if (d < k + hash2(x >> 1, y, seed) * 2) { b.d[y * b.w + x] = r[d < 1 ? 3 : hash2(x, y, seed + 1) > .7 ? 2 : d < k * .5 ? 1 : 0]; run++; } else run = 0; } } }
}
/* плющ: стебель вниз и листья по сторонам */
function ivy(b, x, y, len, seed, r = PAL.moss) {
  const R = rng(seed); let px = x; for (let j = 0; j < len; j++) { b.set(px, y + j, r[0]); if (R() > .8) px += R.int(-1, 1); const k = 1 - j / len; if (R() < .34 + k * .3) { const s = R() > .5 ? 1 : -1, q = r[R() > .72 ? 3 : R() > .4 ? 2 : 1]; b.set(px + s, y + j, q); b.set(px + s * 2, y + j, q); b.set(px + s, y + j + 1, r[1]); if (R() < k * .6) { b.set(px - s, y + j - 1, r[2]); b.set(px - s * 2, y + j, r[1]); } } }
}
/* резная лента: плиты сверху и снизу, между ними плетение */
function frieze(b, x0, x1, y, h, seed, r = PAL.stone, unit = 30) {
  b.rect(x0, y, x1 - x0, h, cluster([r[2], r[3], r[3]], 22, 9, seed)); b.rect(x0, y, x1 - x0, 1, r[6]); b.rect(x0, y + 1, x1 - x0, 2, r[5]); b.rect(x0, y + 3, x1 - x0, 1, r[0]); b.rect(x0, y + h - 4, x1 - x0, 1, r[5]); b.rect(x0, y + h - 3, x1 - x0, 2, r[3]); b.rect(x0, y + h - 1, x1 - x0, 1, r[0]);
  for (let x = x0 + 3, i = 0; x + unit - 2 < x1; x += unit, i++) mirrored(b, x, y + 5, (unit - 3) / 2, (h - 10) / 2, i % 3 === 1 ? LATTICE : KNOT, r[1], 1, r[5]);
}

/* ---------- дальние слои ---------- */
function skyBuf(w, h, stops, seed) {
  const b = new Buf(w, h), n = stops.length;
  const cl = mix(stops[n - 1], hex('#ffffff'), .12);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const t = clamp((y / h - .3) / .7, 0, 1), e = smooth(x / w), wrap = f => lerp(f(x), f(x - w), e), wob = (wrap(q => fbm(q / 70, y / 9, seed, 3)) - .5) * .16;
    let c = stops[clamp((t + wob) * n | 0, 0, n - 1)];
    const k = wrap(q => fbm(q / 95 + y / 60, y / 17, seed + 40, 4)) + (t - .5) * .12;
    if (k > .6) c = mix(c, cl, .3); else if (k > .54) c = mix(c, cl, .15); else if (k < .37) c = mix(c, stops[0], .28);
    b.d[y * w + x] = c;
  }
  return b;
}
function mountains(w, h, base, o) {
  const b = new Buf(w, h), r = o.ramp, n = r.length, ridge = new Float32Array(w + 40);
  for (let x = 0; x < w + 40; x++) {
    const a = 1 - Math.abs(2 * vnoise(x / o.pw, .5, o.seed) - 1), k = 1 - Math.abs(2 * vnoise(x / o.pw * 2.7, .5, o.seed + 1) - 1);
    ridge[x] = base - o.lo - o.amp * (a * .72 + k * .28) - fbm(x / 9, .5, o.seed + 2, 3) * o.rough;
  }
  for (let x = 0; x < w; x++) {
    for (let y = Math.max(0, ridge[x + 20] | 0); y < h; y++) {
      const d = y - ridge[x + 20], wx = clamp(x + 20 + (fbm(x / 22, y / 22, o.seed + 3, 3) - .5) * 46, 8, w + 30) | 0;
      const slope = (ridge[Math.min(w + 39, wx + 8)] - ridge[Math.max(0, wx - 8)]) / 16;
      const st = fbm((x + d * (slope > 0 ? -.9 : .9)) / 15, d / 42, o.seed + 4, 3) - .5;
      let v = .5 - slope * .55 + st * 1.5 - d / 420;
      let c = r[clamp(v * n | 0, 0, n - 1)];
      if (o.snow && d < 10 + st * 60 + (o.amp - (base - o.lo - ridge[x + 20])) * -.16 && v > .38) c = v > .62 ? o.snow[1] : o.snow[0];
      if (d < 1.2) c = mix(c, r[n - 1], .5);
      b.d[y * w + x] = c;
    }
  }
  return b;
}
function pine(b, x, y, h, seed, r = PAL.pine, wide = .3) {
  const R = rng(seed), n = Math.max(4, Math.round(h / 8.5)), W = h * wide, k = r.length;
  b.poly([x - 1 - h * .018, y, x - .8, y - h * .7, x + .8, y - h * .7, x + 1 + h * .022, y], (px) => px < x ? PAL.wood[2] : PAL.wood[1]);
  for (let i = n - 1; i >= 0; i--) {
    const t = (i + .4) / n, top = y - h + t * h * .86 - 2, L = W * (.1 + .9 * Math.pow(t, .85)) * R.range(.82, 1.12), Rr = W * (.1 + .9 * Math.pow(t, .85)) * R.range(.82, 1.12), th = h / n * 1.75, s2 = R.int(0, 9999);
    for (let dx = -Math.ceil(L); dx <= Rr; dx++) {
      const m = dx < 0 ? -dx / L : dx / Rr, col = Math.round(x + dx);
      const yt = top + Math.pow(m, .8) * th * .7, jag = hash2(col >> 1, s2, 3) * 3 + (hash2(col, s2, 5) > .72 ? 2 : 0);
      const yb = top + th * (.86 + .3 * Math.sin(m * 2.4)) + jag - m * m * th * .12;
      for (let yy = Math.round(yt); yy <= yb; yy++) {
        const u = (yy - yt) / Math.max(1, yb - yt);
        let v = .62 - u * .7 + (dx < 0 ? .16 : -.1) + (fbm((col + yy * (dx < 0 ? 1 : -1)) / 5, yy / 6, seed, 2) - .5) * .9 + m * .12;
        b.set(col, yy, r[clamp(v * k | 0, 0, k - 1)]);
      }
    }
  }
}
function hills(w, h, base, o) {
  const b = new Buf(w, h), P = cluster(o.ramp, 46, 13, o.seed + 5, 4, .5), top = new Float32Array(w);
  for (let x = 0; x < w; x++) top[x] = base - o.lo - o.amp * fbm(x / o.pw, .5, o.seed, 2) - vnoise(x / 6, .5, o.seed + 3) * 1.6;
  const R = rng(o.seed);
  if (o.trees) for (let i = 0; i < w * o.trees; i++) { const x = R() * w | 0; if (fbm(x / 60, 3, o.seed + 8, 2) > .47) pine(b, x, top[x] + 3, R.range(o.th[0], o.th[1]), R.int(0, 1e6), o.pine, .27); }
  for (let x = 0; x < w; x++) for (let y = Math.max(0, top[x] | 0); y < h; y++) {
    const d = y - top[x], bias = d < 3 ? .22 : -d / (o.fall || 260);
    let v = (fbm((x + d) / 46, d / 12, o.seed + 5, 4) - .27) / .46 + bias; b.d[y * w + x] = o.ramp[clamp(v * o.ramp.length | 0, 0, o.ramp.length - 1)];
  }
  b.top = top; return b;
}

/* ---------- резьба ---------- */
function mirrored(b, x, y, w, h, lines, c, t, hi) {
  for (const p of lines) for (const sx of [1, -1]) for (const sy of [1, -1]) {
    const q = p.map((v, i) => i % 2 ? (sy > 0 ? y + v * h : y + h * 2 - 1 - v * h) : (sx > 0 ? x + v * w : x + w * 2 - 1 - v * w));
    if (hi) b.path(q.map((v, i) => i % 2 ? v + 1 : v), hi, t);
  }
  for (const p of lines) for (const sx of [1, -1]) for (const sy of [1, -1])
    b.path(p.map((v, i) => i % 2 ? (sy > 0 ? y + v * h : y + h * 2 - 1 - v * h) : (sx > 0 ? x + v * w : x + w * 2 - 1 - v * w)), c, t);
}
const KNOT = [[0, 1, 0, .3, .4, 0, .92, 0, .92, 1], [.24, 1, .24, .74, .5, .55, .24, .36, .5, .18, .72, .18, .72, .82, .5, .82, .5, .7]];
const LATTICE = [[0, 1, 0, 0, 1, 0], [.22, 1, .22, .5, .6, .2, 1, .2], [.22, .2, .6, .5, .6, 1], [1, .5, .8, .66, .8, 1]];
function octPanel(b, x, y, w, h, c, t) {
  const k = Math.min(w, h) * .24, x2 = x + w - 1, y2 = y + h - 1, m = x + (w - 1) / 2;
  b.path([x, y + k, x + k, y, x2 - k, y, x2, y + k, x2, y2 - k, x2 - k, y2, x + k, y2, x, y2 - k, x, y + k], c, t);
  b.path([x + 1, y2 - k, m, y + h * .38, x2 - 1, y2 - k], c, t);
  b.path([m - w * .2, y2 - 1, m, y + h * .72, m + w * .2, y2 - 1], c, 1);
}
function runeRow(b, x, y, n, c, seed, u = 1, gap = 6) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) {
    const X = x + i * gap, k = R.int(0, 6);
    b.path([X, y, X, y + 6 * u], c);
    if (k < 2) b.path([X, y, X + 2 * u, y + 2 * u], c); if (k === 1 || k === 3) b.path([X, y + 2 * u, X + 2 * u, y + 4 * u], c);
    if (k === 2) b.path([X + 2 * u, y, X, y + 3 * u, X + 2 * u, y + 6 * u], c); if (k === 4) b.path([X, y, X + 3 * u, y + 3 * u, X, y + 6 * u], c);
    if (k > 4) b.path([X - 1, y + 2 * u, X + 2 * u, y + 4 * u], c);
  }
}

/* ---------- декорации ---------- */
/* резной столп; side — ширина теневой грани слева */
function pillar(B, X, Base, w, h, seed, o = {}) {
  const r = PAL.stone, side = o.side ?? Math.round(w * .3), R = rng(seed), M = 16, b = new Buf(w + M * 2, h + 2), x = M, base = h, top = 0, gx = X - M, gy = Base - h;
  const face = cluster([r[3], r[4], r[4], r[5]], 26, 15, seed, 3), dark = cluster([r[1], r[2], r[2]], 18, 14, seed + 1, 3);
  const slab = (y, hh, ex, lit) => { // горизонтальная плита с выступом ex
    b.rect(x - ex, y, side + ex, hh, () => lit ? r[2] : r[1]); b.rect(x + side, y, w - side + ex, hh, (px, py) => lit ? r[py === y ? 6 : 5] : r[2]);
  };
  b.rect(x, top, side, h, dark); b.rect(x + side, top, w - side, h, face); b.rect(x + side, top, 1, h, r[5]); b.rect(x + w - 1, top, 1, h, r[2]);
  let y = base; const st = o.steps ?? 4;
  for (let i = 0; i < st; i++) { y -= 5; const ex = Math.round((st - i) * w * .055); slab(y, 5, ex, true); b.rect(x - ex, y + 4, w + ex * 2, 1, r[2]); }
  const ph = o.panel ?? Math.round((w - side) * 1.05); let i = 0;
  while (y > top - ph) {
    const py = y - ph - 3, fw = w - side - 8, px = x + side + 4;
    if ((i + (o.first || 0)) % 3 === 1 && w > 46) mirrored(b, px, py, fw / 2, ph / 2, KNOT, r[2], 2, r[5]); else octPanel(b, px, py, fw, ph, r[2], 2);
    if (side > 10) octPanel(b, x + 2, py, side - 4, ph, r[0], 1);
    y = py - 4; slab(y - 2, 3, 1, false); y -= 2; slab(y - 5, 5, 3, true); y -= 5; slab(y - 3, 3, 1, false); y -= 5; i++;
  }
  /* износ: сколы, трещины, мох снизу */
  for (let k = 0; k < h / 40; k++) { let cx = x + side + R() * (w - side), cy = top + R() * h; for (let j = 0; j < R.int(6, 18); j++) { b.set(cx, cy, r[1]); b.set(cx + 1, cy, r[3]); cy++; cx += R.int(-1, 1); } }
  for (let k = 0; k < h / 34; k++) { const left = R() < .5, cy = R() * h | 0, n = R.int(3, 7); for (let j = 0; j < n; j++) { const d = Math.round(Math.sin(j / n * Math.PI) * R.range(1, 3)); for (let q = 0; q < d; q++) b.d[clamp(cy + j, 0, b.h - 1) * b.w + (left ? x + q : x + w - 1 - q)] = 0; b.set(left ? x + d : x + w - 1 - d, cy + j, r[left ? 3 : 1]); } }
  for (let py = 0; py < base; py++) for (let px = 0; px < b.w; px++) { if (!b.d[py * b.w + px]) continue; const n = fbm((px + gx) / 7, (py + gy) / 7, seed + 7, 3); if (o.moss !== 0 && n + (py - base) / 130 > (o.moss || .6)) b.d[py * b.w + px] = PAL.moss[clamp((n - .5) * 9 | 0, 0, 2)]; }
  if (o.broken) for (let px = 0; px < b.w; px++) { const cut = 6 + Math.abs(px - x - w * (o.peak ?? .4)) / w * 26 + (fbm(px / 5, 1, seed, 3) - .5) * 26 | 0; for (let py = 0; py < cut; py++) b.d[py * b.w + px] = 0; for (let j = 0; j < 5; j++) if (b.get(px, cut + j)) b.set(px, cut + j, r[hash2(px >> 1, j, seed) > .6 ? 3 : j < 2 ? 6 : 5]); }
  B.blit(b, gx, gy);
}
/* поваленный барабан столпа */
function drum(b, x, base, w, h, seed) {
  const r = PAL.stone, P = cluster([r[2], r[3], r[4]], 16, 9, seed);
  b.rect(x, base - h, w, h, (px, py) => { const t = (py - base + h) / h; return t < .1 ? r[6] : t < .3 ? r[5] : t > .8 ? r[1] : t > .6 ? r[2] : P(px, py); });
  for (let i = 1; i < w / 12; i++) b.rect(x + i * 12, base - h + 1, 1, h - 1, r[2]);
  b.ellipse(x, base - h / 2, h * .32, h / 2, r[3]); b.ellipse(x, base - h / 2, h * .22, h / 2 - 3, r[4]); b.ellipse(x, base - h / 2, h * .1, h * .2, r[2]);
}
function rock(b, x, base, w, h, seed, r = PAL.cliff, moss = .5) {
  const R = rng(seed), p = [x - w / 2, base + 3]; const n = 7;
  for (let i = 0; i <= n; i++) { const a = Math.PI * (1 - i / n), k = R.range(.8, 1.08); p.push(x + Math.cos(a) * w / 2 * k, base - Math.pow(Math.sin(a), .75) * h * k); }
  p.push(x + w / 2, base + 3);
  const P = rockPaint(r, Math.max(9, w * .3), Math.max(8, h * .42), seed, (px, py) => .3 - (py - base + h) / h * .42 - (px - x) / w * .3);
  b.poly(p, P);
  if (moss) b.poly(p, (px, py) => { const n = fbm(px / 8, py / 5, seed + 3, 3) + (base - py) / h * .16; return n > 1.12 - moss ? PAL.moss[clamp((n - 1.12 + moss) * 14 | 0, 0, 2)] : 0; });
}
function bush(b, x, base, w, h, seed, r = PAL.grass) {
  const R = rng(seed), m = r.length;
  for (let i = 0; i < 6; i++) {
    const cx = x + R.range(-.36, .36) * w, rx = w * R.range(.16, .28), ry = h * R.range(.35, .55), cy = base - ry * R.range(.6, 1.1);
    for (let y = Math.floor(cy - ry - 2); y < base + 2; y++) for (let px = Math.floor(cx - rx - 2); px < cx + rx + 2; px++) {
      const d = Math.hypot((px - cx) / rx, (y - cy) / ry) + (hash2(px >> 1, y, seed) - .5) * .35; if (d > 1 && !(y > cy && Math.abs(px - cx) < rx * .8)) continue;
      const v = .55 - (y - cy) / ry * .3 - (px - cx) / rx * .14 + (hash2(px >> 1, y >> 1, seed + i) - .5) * .5; b.set(px, y, r[clamp(v * m | 0, 0, m - 1)]);
    }
  }
}
function tuft(b, x, y, h, seed, r = PAL.grass) {
  const R = rng(seed), n = R.int(3, 6);
  for (let i = 0; i < n; i++) { const l = R.range(-.6, .6), hh = h * R.range(.5, 1), c = r[R.int(2, r.length - 2)]; for (let j = 0; j < hh; j++) b.set(x + (i - n / 2) + l * j * j / h, y - j, j > hh - 2 ? r[Math.min(r.length - 1, 5)] : c); }
}
/* гигантская бурая арка */
function arch(b, x, base, w, h, seed) {
  const r = PAL.brown, P = cluster([r[2], r[3], r[3], r[4]], 40, 16, seed, 3), D = cluster([r[0], r[1], r[1], r[2]], 24, 20, seed + 1, 3);
  const top = base - h, th = 25, c1 = x + w * .24, c2 = x + w * .76, cw = 38, ay = top + th;
  const col = (cx, wd) => {
    b.rect(cx - wd / 2 - 10, ay, 12, h - th, D); b.rect(cx - wd / 2, ay, wd, h - th, P);
    b.rect(cx + wd / 2 - 6, ay, 6, h - th, D); b.rect(cx + wd / 2 - 7, ay + 26, 1, h - th - 26, r[5]);
    for (let i = 0; i < 3; i++) { const k = wd / 2 - 5 - i * 5; b.path([cx - k, ay + 2, cx - k, ay + 26 - i * 5, cx, ay + 26 - i * 5 + k, cx + k, ay + 26 - i * 5, cx + k, ay + 2], i === 1 ? r[1] : r[5]); b.path([cx - k + 1, ay + 2, cx - k + 1, ay + 26 - i * 5, cx, ay + 25 - i * 5 + k], r[1]); }
  };
  /* свод между колоннами */
  const a0 = c1 + cw / 2, a1 = c2 - cw / 2, am = (a0 + a1) / 2, ar = (a1 - a0) / 2;
  for (let px = Math.round(a0 - 2); px <= a1 + 2; px++) { const u = (px - am) / ar, yb = ay + 6 + (1 - Math.sqrt(Math.max(0, 1 - u * u))) * 62; b.rect(px, ay, 1, Math.round(yb - ay), D); b.rect(px, Math.round(yb) - 1, 1, 2, u < 0 ? r[1] : r[4]); if (u > 0) b.rect(px, Math.round(yb - 9), 1, 8, r[2]); }
  col(c1, cw); col(c2, cw + 6);
  /* перемычка с обломанными концами */
  b.poly([x + 6, top, x + w - 14, top, x + w - 2, top + 8, x + w - 6, top + 17, x + w - 20, ay + 6, x + 14, ay + 6, x, ay - 6, x + 1, top + 6], P);
  b.poly([x + 3, ay - 3, x + w - 14, ay - 3, x + w - 20, ay + 6, x + 14, ay + 6], D);
  b.poly([x + 6, top, x + 11, top + 5, x + 12, ay, x + 4, ay - 2, x, ay - 6, x + 1, top + 6], r[1]);
  b.rect(x + 8, top, w - 24, 1, r[5]);
  for (const k of [.38, .62]) b.path([x + w * k, top + 1, x + w * k + 1, top + 12, x + w * k - 1, ay + 5], r[0]);
  const R = rng(seed); for (let i = 0; i < 26; i++) { const gx = x + R() * w | 0; tuft(b, gx, top + 1, R.range(2, 5), seed + i, PAL.grass); }
  for (let i = 0; i < 5; i++) { let vx = x + R.range(.08, .9) * w, vy = ay + 4; const L = R.int(10, 34); for (let j = 0; j < L; j++) { b.set(vx, vy + j, PAL.moss[j % 5 === 0 ? 2 : 0]); if (j % 4 === 1) b.set(vx + (j % 8 < 4 ? 1 : -1), vy + j, PAL.moss[1]); if (hash2(j, i, seed) > .8) vx += R.int(-1, 1); } }
}
function cart(b, x, base) {
  const w = PAL.wood;
  const wheel = (cx, cy, R) => {
    b.ellipse(cx, cy, R, R, w[1]); b.ellipse(cx, cy, R - .8, R - .8, (px, py) => (px - cx) + (py - cy) < -R * .5 ? w[5] : w[3]); 
    const hole = new Buf(R * 2 + 2, R * 2 + 2); 
    for (let y = -R; y <= R; y++) for (let q = -R; q <= R; q++) { const d = Math.hypot(q, y); if (d < R - 3) { const a = Math.atan2(y, q) / (Math.PI / 4), n = Math.abs(a - Math.round(a)) * d; b.set(cx + q, cy + y, d < 2.6 ? w[4] : n < .95 ? w[2] : hex('#1a1a12')); } }
  };
  const plank = (px, py, pw, ph, s) => { b.rect(px, py, pw, ph, (q, y) => w[clamp(2 + (y === py ? 2 : 0) - (y === py + ph - 1 ? 1 : 0) + (hash2(q >> 3, y, s) > .8 ? -1 : 0), 0, 6)]); };
  b.path([x - 22, base - 4, x - 2, base - 15], w[3], 2); b.path([x - 22, base - 5, x - 2, base - 16], w[5]);
  wheel(x + 62, base - 9, 10);
  for (let i = 0; i < 4; i++) plank(x, base - 32 + i * 5, 74, 5, i);
  for (const q of [0, 24, 48, 71]) { b.rect(x + q, base - 37, 4, 26, w[2]); b.rect(x + q, base - 37, 4, 1, w[6]); b.rect(x + q, base - 36, 1, 24, w[4]); }
  b.path([x + 5, base - 31, x + 22, base - 14], w[4], 2); b.path([x + 45, base - 31, x + 29, base - 14], w[4], 2);
  b.rect(x - 2, base - 13, 80, 3, w[1]);
  b.poly([x + 74, base - 14, x + 96, base - 3, x + 94, base, x + 74, base - 9], w[3]); b.path([x + 74, base - 14, x + 96, base - 3], w[6]);
  wheel(x + 14, base - 9, 10);
  /* мешки и бочонок */
  b.ellipse(x + 34, base - 36, 9, 6, hex('#5b5138')); b.ellipse(x + 32, base - 38, 6, 4, hex('#786b4a')); b.rect(x + 56, base - 45, 11, 13, (q, y) => y === base - 43 || y === base - 35 ? hex('#6e6a5c') : w[q < x + 60 ? 5 : 3]);
}
function graveSword(b, x, base, k = 0) {
  const s = ramp('#3b3f3c #6a6f69 #a4a898');
  b.path([x + k * 2, base - 20, x, base], s[1], 2); b.path([x + k * 2, base - 20, x, base], s[2]);
  b.path([x + k * 2 - 4, base - 20, x + k * 2 + 4, base - 20 + k], PAL.wood[4], 1); b.rect(x + k * 2, base - 25, 2, 5, PAL.wood[3]);
}
function runestone(b, x, base, w, h, seed, glow) {
  const r = PAL.stone, P = cluster([r[2], r[3], r[4]], 12, 10, seed);
  const p = [x - w / 2, base + 2, x - w / 2 + 1, base - h * .7, x - w * .22, base - h, x + w * .2, base - h * .96, x + w / 2 - 1, base - h * .66, x + w / 2, base + 2];
  b.poly(p.map((v, i) => i % 2 ? v : v - 2), r[1]); b.poly(p, P); b.path([x - w * .22, base - h, x + w * .2, base - h * .96], r[6]);
  b.path([x - w * .3, base - 4, x - w * .3, base - h * .62, x, base - h * .82, x + w * .3, base - h * .62, x + w * .3, base - 4], r[1]);
  for (let i = 0; i < (h - 16) / 9; i++) runeRow(b, x - w * .14, base - h * .66 + i * 9, Math.max(1, w / 12 | 0), glow || r[1], seed + i, 1, 5);
}
/* череп под любым наклоном: свод, квадратные глазницы как у героя, нос, зубы, отвисшая челюсть */
const OSS = ramp('#2e291e #5a523c #8a8062 #b3a982 #d2c9a3 #e9e2c4'), BONEDARK = hex('#0f0e0b');
function skullAt(b, x, y, an = 0, o = {}) {
  const c0 = Math.cos(an), s0 = Math.sin(an), K = o.k || 0, r = o.r || OSS, z = o.z || 1, gap = o.jaw ?? .8; for (let Y = Math.floor(y - 10 * z); Y <= y + 10 * z; Y++) for (let X = Math.floor(x - 9 * z); X <= x + 9 * z; X++) {
    const px = X + .5 - x, py = Y + .5 - y, u = (px * c0 + py * s0) / z, v = (-px * s0 + py * c0) / z, d = Math.hypot(u / 5.7, (v + 1.6) / 5), face = Math.abs(u - .3) < 3.9 && v > 0 && v < 4.7, jaw = Math.abs(u - .3) < 3.3 && v > 4.7 + gap && v < 6.7 + gap; if (d > 1 && !face && !jaw) continue; if (o.base !== undefined && Y >= o.base) continue;
    let k = 3 + px / z * .16 - py / z * .24 - (d > .88 && v < 0 ? .8 : 0); if (v > 1.4 && Math.abs(u) > 3.2) k -= 1; let c = r[clamp(Math.round(k + K), 0, 5)];
    if ((Math.abs(u + 2) < 1.3 || Math.abs(u - 2.4) < 1.3) && v > -1.1 && v < 1.6) c = BONEDARK; else if (Math.abs(u - .2) < .55 && v > 1.5 && v < 3) c = r[0]; else if (face && v > 3.4) c = Math.floor(u + 20) % 2 ? r[clamp(4 + K, 0, 5)] : r[1]; else if (jaw && v < 5.4 + gap) c = Math.floor(u + 20) % 2 ? r[clamp(3 + K, 0, 5)] : r[1]; if (v < -2.4 && Math.abs(u + 1.6 + Math.sin(v * 1.7) * .8) < .42) c = r[1]; b.set(X, Y, c); }
}
/* останки: как упал, так и лежит. x — череп (лежит) или таз (сидит), f — куда смотрит макушка (лежит) или лицо (сидит) */
function skeleton(b, x, base, f = 1, o = {}) {
  const r = OSS, K = o.k || 0, sd = o.seed ?? Math.abs(Math.round(x)), tone = k => r[clamp(Math.round(k + K), 0, 5)], R = rng(sd * 13 + 5), rag = o.rag || ramp('#1d1711 #31261a #4a3a27 #675238');
  const bone = (x0, y0, x1, y1, w = .9, k = 0) => { const L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = (y1 - y0) / L, ny = -(x1 - x0) / L, up = ny < 0 || !ny && nx > 0 ? 1 : -1; b.capsule(x0, y0, w, x1, y1, w, (X, Y) => tone(2.7 + k + clamp(((X + .5 - x0) * nx + (Y + .5 - y0) * ny) * up, -1.2, 1.2))); for (const [q, v] of [[x0, y0], [x1, y1]]) b.ellipse(q, v, w + .8, w + .6, (X, Y) => tone(Y + .5 < v ? 3.8 + k : 2.2 + k)); };
  const curve = (p, k) => { let X = p[0], Y = p[1]; for (let i = 1; i <= 7; i++) { const t = i / 7, q = 1 - t, nx = q * q * p[0] + 2 * q * t * p[2] + t * t * p[4], ny = q * q * p[1] + 2 * q * t * p[3] + t * t * p[5]; b.line(X, Y, nx, ny, tone(k + (t > .25 && t < .75 ? 1 : 0))); X = nx; Y = ny; } };
  const boot = (q, y, d) => { const c = ramp('#17110c #2b2017 #443324 #5e4833'); b.rect(d > 0 ? q - 2 : q - 1, y - 5, 4, 4, c[1]); b.rect(d > 0 ? q - 2 : q - 4, y - 2, 7, 2, c[2]); b.rect(d > 0 ? q - 2 : q - 4, y - 3, 6, 1, c[3]); b.rect(q - 1, y - 6, 3, 1, c[3]); };
  if (o.sit) {
    /* спиной к стене: дальняя нога вытянута, ближняя в колене, голова упала на грудь */
    const h = base - 3; bone(x + f * 2, h, x + f * 12, h - 1, .8, -.8); bone(x + f * 12, h - 1, x + f * 22, base - 2, .7, -.8); b.ellipse(x - f * 1, h - 13, 5.6, 7.4, r[0]); b.ellipse(x - f * .4, h - 13, 4, 6, BONEDARK);
    curve([x - f * 1, h, x - f * 5, h - 9, x - f * 3, h - 21], 2); for (let i = 0; i < 5; i++) { const y = h - 7.4 - i * 2.7, w = [4.4, 5.8, 6.2, 5.8, 4.4][i]; curve([x - f * 4, y - 1.4, x + f * w * .6, y - 3.2, x + f * (w - 1.2), y + 1.4], 2.6); } b.line(x + f * 3.6, h - 18, x + f * 4.4, h - 8, tone(3));
    b.poly([x - f * 6, base, x - f * 5, h - 4, x + f, h - 6, x + f * 6, h - 3, x + f * 10, base - 3, x + f * 8, base], (X, Y) => rag[clamp(Math.round(2 - (Y - h) * .16 + (vnoise(X / 2, Y / 3, sd) - .5) * 2), 0, 3)]); b.path([x - f * 5, h - 4, x + f, h - 6, x + f * 6, h - 3], rag[3]);
    bone(x + f * 2, h - 1, x + f * 11, h - 9, 1, 0); bone(x + f * 11, h - 9, x + f * 17, base - 3, .9, 0); boot(Math.round(x + f * 22), base, f); boot(Math.round(x + f * 17), base, f);
    bone(x - f * 1, h - 19, x + f * 3, h - 11, .8, 0); bone(x + f * 3, h - 11, x + f * 10, h - 9, .7, .2); for (let i = 0; i < 3; i++) b.set(x + f * (12 + (i & 1)), h - 10 + i, tone(4)); skullAt(b, x + f * 1.4, h - 24, f * .42, { k: K, jaw: .4 });
  } else {
    /* на спине: позвоночник по земле, клетка рёбер дугами, одна нога согнута, рука вытянута за голову */
    const y = base - 2, n = -f, X = q => x + n * q; b.ellipse(X(16), base - 5, 9, 5, r[0]); b.ellipse(X(16), base - 4.4, 7.6, 3.8, BONEDARK); curve([X(6), y - 1, X(16), y + 1.6, X(27), y - 1], 1.4);
    bone(X(8), y - 3, X(1), y - 1, .7, -.6); for (let i = 0; i < 5; i++) { const q = 9.6 + i * 3.2, h = [7.4, 9.2, 9.8, 8.8, 6.6][i]; curve([X(q), y - .4, X(q - 3.2), y - h - 1.6, X(q + 3), y - h + .6], 2.4); } b.line(X(10), y - 8, X(24), y - 7, tone(3)); if (sd % 3 === 0) { b.path([X(15), y - 9, X(17), y - 6], 0); }
    b.poly([X(23), base, X(25), y - 5, X(31), y - 6, X(36), y - 3, X(35), base], (q, v) => rag[clamp(Math.round(2.2 - (v - y) * .2 + (vnoise(q / 2.2, v / 3, sd) - .5) * 2.2), 0, 3)]); bone(X(30), y - 1.4, X(40), y - .4, .9, -.7); bone(X(40), y - .4, X(48), y, .8, -.7); bone(X(30), y - 3, X(37), y - 10, 1, .2); bone(X(37), y - 10, X(42), y - 1.4, .9, .2); boot(Math.round(X(43)), base, n); if (sd & 1) boot(Math.round(X(50)), base, n);
    bone(X(9), y - 6, X(14), y - 1, .8, .3); bone(X(14), y - 1, X(21), y, .7, .3); skullAt(b, X(0), base - 6, f * (.5 + R() * .3), { k: K, jaw: 1 + R() * .8, base }); for (let i = 0; i < 4; i++) b.set(X(23 + i), base - 1 - (i & 1), tone(3));
  }
}
function brazierArt(b, x, base) {
  const m = ramp('#14130f #26241d #3d3a2f #5d5846');
  b.path([x - 6, base, x - 2, base - 16], m[1], 2); b.path([x + 6, base, x + 2, base - 16], m[1], 2); b.rect(x - 1, base - 16, 2, 14, m[2]);
  b.poly([x - 9, base - 24, x + 9, base - 24, x + 5, base - 16, x - 5, base - 16], m[1]); b.rect(x - 9, base - 24, 18, 2, m[3]); b.path([x - 7, base - 21, x - 4, base - 17], m[2]);
}

/* леса каменщиков: стойки, настил, раскосы, верёвочная вязка */
const ROPE = ramp('#5a4a30 #8a7448 #b59c66');
function post(b, x, y0, y1, k = 4) { const w = PAL.wood; b.rect(x, y0, k, y1 - y0, (px, py) => w[px === x ? 5 : px === x + k - 1 ? 2 : hash2(px, py >> 2, x) > .82 ? 3 : 4]); b.rect(x, y0, k, 1, w[6]); }
function lash(b, x, y, k = 6) { b.rect(x, y, k, 1, ROPE[2]); b.rect(x, y + 1, k, 1, ROPE[1]); b.rect(x, y + 2, k, 1, ROPE[2]); b.rect(x, y + 3, k, 1, ROPE[0]); }
/* настил: y — где стоят ступни */
function planks(b, x0, x1, y, seed) { const w = PAL.wood; for (let x = x0; x < x1;) { const l = Math.min(x1 - x, 15 + (hash2(x, seed, 3) * 16 | 0)), d = hash2(x, seed, 4) > .7 ? 1 : 0; b.rect(x, y - 3 + d, l, 4, (px, py) => w[py === y - 3 + d ? 6 : hash2(px >> 2, py, seed) > .74 ? 4 : 5]); b.rect(x, y + 1 + d, l, 3, (px, py) => w[py === y + 3 + d ? 1 : hash2(px >> 3, py, seed) > .6 ? 2 : 3]); b.rect(x, y - 3 + d, 1, 7, w[1]); b.set(x + 2, y + 2 + d, w[1]); b.set(x + l - 3, y + 2 + d, w[1]); x += l; } }
function ladder(b, x, y0, y1, ln = 0) { const w = PAL.wood, n = Math.floor((y1 - y0) / 6); for (let i = 0; i < n; i++) { const y = y1 - 4 - i * 6, q = x + ln * (y1 - y) / (y1 - y0); b.rect(q, y, 9, 1, w[6]); b.rect(q, y + 1, 9, 1, w[2]); } b.path([x, y1, x + ln, y0], w[5], 1); b.path([x + 1, y1, x + 1 + ln, y0], w[3], 1); b.path([x + 9, y1, x + 9 + ln, y0], w[4], 1); b.path([x + 10, y1, x + 10 + ln, y0], w[2], 1); }
/* сухое дерево */
function snag(b, x, base, h, seed, r = ramp('#0e0c0a #1b1713 #2a241d #3d352a #544a3a')) {
  const R = rng(seed), arm = (x0, y0, a, l, w) => { let px = x0, py = y0; const n = Math.ceil(l / 5); for (let i = 0; i < n; i++) { const q = a + R.range(-.24, .24), x1 = px + Math.cos(q) * 5, y1 = py + Math.sin(q) * 5, k = Math.max(.5, w * (1 - i / n)); b.capsule(px, py, k, x1, y1, Math.max(.5, k * .9), (X, Y) => r[X < px ? 3 : 1]); px = x1; py = y1; if (w > 1.2 && R() < .5) arm(px, py, a + (R() < .5 ? -1 : 1) * R.range(.5, 1), l * R.range(.24, .5), k * .55); a = q * .7 + a * .3; } };
  arm(x, base + 2, -Math.PI / 2 + R.range(-.1, .1), h, h * .045); b.poly([x - h * .09, base + 3, x - h * .03, base - h * .12, x + h * .03, base - h * .12, x + h * .1, base + 3], (px) => r[px < x ? 2 : 1]);
}
/* брошенный щит, копьё, шлем: след чужих боёв. Щит — настоящий диск под наклоном: стоит на ребре, привалился и врос нижним краем */
const RELICS = [[ramp('#34110f #5e2019 #86331f #ad5436'), ramp('#4a4030 #796b4e #a7966c #cdbd8e')], [ramp('#122029 #213d4b #37606f #5b8790'), ramp('#4a4030 #796b4e #a7966c #cdbd8e')], [ramp('#15161a #26292d #3a4044 #545c5f'), ramp('#523a17 #7f5d27 #a9813a #cfaa58')]];
function fallen(b, x, base, seed, o = {}) {
  const kind = o.kind || 'shield', m = HUE.iron, w = HUE.wood, R = rng(seed * 7 + 3), dir = o.dir || 1, gone = (X, Y) => Y >= base - (vnoise(X / 2.4, 3, seed + 5) > .5 ? 1 : 0);
  if (kind === 'shield') {
    const r = o.r || 11, lean = o.lean ?? .6, ky = Math.cos(lean), kx = o.turn ?? .9, roll = o.roll ?? dir * .3, cy = base - r * ky + 2.4, c0 = Math.cos(roll), s0 = Math.sin(roll), [A, B] = RELICS[seed % 3], ph = seed * .7;
    const at = (X, Y, dy) => { const px = X + .5 - x, py = Y + .5 - cy - dy; return [(px * c0 + py * s0) / (r * kx), (-px * s0 + py * c0) / (r * ky)]; };
    /* тень на том, к чему прислонён */
    for (let Y = Math.floor(cy - r - 2); Y < base; Y++) for (let X = Math.floor(x - r - 4); X <= x + r + 3; X++) { const [u, v] = at(X + dir * 3, Y - 1, 0); if (u * u + v * v < 1.04 && b.get(X, Y)) b.set(X, Y, mix(b.get(X, Y), hex('#0b0d0c'), .42)); }
    for (let Y = Math.floor(cy - r - 2); Y < base + 1; Y++) for (let X = Math.floor(x - r - 3); X <= x + r + 3; X++) {
      if (gone(X, Y)) continue; const [u, v] = at(X, Y, 0), d = Math.hypot(u, v); if (d > 1) { const [u1, v1] = at(X, Y, 1.7); if (u1 * u1 + v1 * v1 <= 1) b.set(X, Y, w[v1 > .5 ? 1 : 2]); continue; }
      const li = u * .45 - v * .75; let c; if (d > .86) c = m[clamp(Math.round(3 + li * 2.2), 1, 5)];
      else if (d < .3) { const q = d / .3; c = m[clamp(Math.round(3.2 + li * 5 / .5 * .5 + (q < .5 ? .6 : 0) - (q > .86 ? 1.6 : 0)), 1, 5)]; }
      else { const an = (Math.atan2(v, u) + ph + d * 1.15) / TAU, pal = ((Math.floor((an + 2) * 6) % 2) ? A : B), sl = (u * r) / 3.6 + 40, f = sl - Math.floor(sl); let k = 1.35 + li * 1.1 + (hash2(Math.floor(sl), seed, 3) - .5) * .7; if (f < .24) k -= 1; if (d > .78 || d < .36) k -= .7; const wear = vnoise(X / 2.6, Y / 2.2, seed + 9); c = wear > .77 ? w[clamp(Math.round(2.6 + k), 1, 6)] : pal[clamp(Math.round(k), 0, 3)]; }
      b.set(X, Y, c);
    }
    /* зарубка и стрела в доске */
    const P = (u, v) => { const px = u * r * kx, py = v * r * ky; return [x + px * c0 - py * s0, cy + px * s0 + py * c0]; }; b.path([...P(-.62, -.62), ...P(-.44, -.34), ...P(-.5, -.12)], w[0]);
    if (o.arrow) { const [ax, ay] = P(.42, -.3); b.path([ax, ay, ax + dir * 9, ay - 11], w[5]); b.path([ax + dir * 7, ay - 10, ax + dir * 10, ay - 14], hex('#c9bfa0')); b.path([ax + dir * 8, ay - 8, ax + dir * 12, ay - 12], hex('#8f866c')); b.set(ax, ay, w[0]); }
  } else if (kind === 'spear') {
    /* копьё лежит, древко переломлено, на втулке обрывок ленты */
    const L = 21, y1 = base - 2, y0 = base - 7; b.path([x - dir * L, y1 + 1, x + dir * 2, base - 3], w[1]); b.path([x - dir * L, y1, x + dir * 2, base - 4], w[4]); b.path([x + dir * 3, base - 5, x + dir * 6, base - 4], w[2]); b.path([x + dir * 5, base - 2, x + dir * 17, y0 + 1], w[1]); b.path([x + dir * 5, base - 3, x + dir * 17, y0], w[4]); b.path([x + dir * 4, base - 4, x + dir * 7, base - 5], w[6]);
    const hx = x + dir * 17, tip = (q, v) => [hx + dir * q, y0 - q * .24 + v]; b.poly([...tip(0, -1.4), ...tip(4, -2.6), ...tip(13, 0), ...tip(4, 2.4), ...tip(0, 1.4)], m[2]); b.poly([...tip(1, -1), ...tip(4, -2), ...tip(12, 0), ...tip(1, 0)], m[4]); b.path([...tip(1, 0), ...tip(12, 0)], m[5]);
    const cl = RELICS[0][0]; b.poly([hx - dir * 1, y0, hx - dir * 4, y0 + 1, hx - dir * 7, base, hx - dir * 3, base, hx - dir * 2, base - 2], cl[1]); b.path([hx - dir * 2, y0 + 1, hx - dir * 5, base - 1], cl[2]);
  } else {
    /* шлем врос набок: купол с гребнем, обод, наглазья с тёмными глазницами, кольчатая бармица */
    const an = dir * .42, c0 = Math.cos(an), s0 = Math.sin(an), cx = x, cy = base - 6, gd = HUE.gold; for (let Y = base - 17; Y < base; Y++) for (let X = Math.floor(cx - 12); X <= cx + 12; X++) { if (gone(X, Y)) continue; const px = X + .5 - cx, py = Y + .5 - cy, u = px * c0 + py * s0, v = -px * s0 + py * c0, au = Math.abs(u); let c;
      if (v < 0) { const d = Math.hypot(u / 7.2, v / 8); if (d > 1) continue; const li = px * .05 - py * .12; c = au < .9 ? gd[clamp(Math.round(2.6 + li * 2), 1, 5)] : m[clamp(Math.round(1.9 + li * 1.9 - (d > .9 ? 1 : 0) - (Math.abs(au - 3.9) < .5 ? 1 : 0)), 0, 5)]; }
      else if (v < 1.9) { if (au > 7.6) continue; c = gd[v < 1 ? 4 : 2]; }
      else { const e = Math.hypot(au - 3, v - 3.6); if (au < 1 && v < 7) c = gd[u > 0 ? 3 : 2]; else if (e < 2.9 && e > 1.7 && v < 7) c = gd[px > 0 ? 4 : 2]; else if (e <= 1.7) c = hex('#0a0b0b'); else if (au < 7 && au > 4.6 && v < 8.4) c = m[(X + Y & 1) ? 2 : 1]; else if (au < 5 && v < 4) c = hex('#121413'); else continue; }
      b.set(X, Y, c); }
  }
  if (o.grass !== 0) for (let i = 0; i < 4; i++) tuft(b, Math.round(x + R.range(-11, 11)), base + 1, R.range(2, 4), seed + i, o.g || PAL.grass);
}
/* свечи на камне: только воск, огоньки живут отдельно */
const CANDLES = [];
function candles(b, x, base, n, seed) { const R = rng(seed); for (let i = 0; i < n; i++) { const q = Math.round(x + (i - (n - 1) / 2) * 5 + R.range(-1, 1)), h = R.int(3, 8); b.rect(q, base - h, 2, h, hex('#b9ab84')); b.rect(q, base - h, 1, h, hex('#d9cda4')); b.set(q + 2, base - 1, hex('#8f8360')); b.set(q - 1, base - 1, hex('#b9ab84')); CANDLES.push([q + 1, base - h - WORLD_UP]); } }
/* опорный зуб: капитель столпа и перекладина, по которой можно идти. y — где стоят ступни */
function architrave(b, x0, x1, y, seed, o = {}) {
  const r = PAL.stone, T = y - 4, H = 26; frieze(b, x0, x1, T, H, seed); b.rect(x0, T + H, x1 - x0, 3, r[2]); b.rect(x0, T + H + 3, x1 - x0, 1, r[0]);
  for (const [e, dir] of [[x0, 1], [x1, -1]]) if (dir > 0 ? o.b0 : o.b1) for (let py = T; py < T + H + 4; py++) { const c = 3 + fbm(py / 6, 2, seed + dir, 3) * 15 | 0; for (let i = 0; i < c; i++) { const px = dir > 0 ? e + i : e - 1 - i; if (px >= 0) b.d[py * b.w + px] = 0; } for (let i = 0; i < 3; i++) b.set(dir > 0 ? e + c + i : e - 1 - c - i, py, r[i ? 3 : dir > 0 ? 6 : 1]); }
  for (let x = x0 + 34; x < x1 - 10; x += 47) b.path([x, T + 1, x + 1, T + 12, x - 1, T + H], r[0]);
}
function capital(b, x, w, y) { const r = PAL.stone, sd = 16; for (let i = 0; i < 4; i++) { const e = 2 + i * 3, yy = y + 15 - i * 5; b.rect(x - e, yy, sd + e, 5, r[1]); b.rect(x + sd, yy, w - sd + e, 5, r[4]); b.rect(x + sd, yy, w - sd + e, 1, r[6]); b.rect(x - e, yy, sd + e, 1, r[2]); b.rect(x - e, yy + 4, w + e * 2, 1, r[1]); } }
/* котёл над огнём */
function kettle(b, x, base) { const w = PAL.wood, m = ramp('#0f0f0d #1d1e1a #34362f #565a4e'); b.path([x - 17, base, x + 1, base - 45], w[3], 2); b.path([x - 17, base, x + 1, base - 46], w[5]); b.path([x + 17, base, x - 1, base - 45], w[2], 2); b.path([x + 17, base - 1, x - 1, base - 46], w[4]); b.path([x, base - 42, x, base - 33], m[3]); b.poly([x - 7, base - 32, x + 7, base - 32, x + 8, base - 27, x + 5, base - 22, x - 5, base - 22, x - 8, base - 27], m[1]); b.rect(x - 8, base - 33, 16, 2, m[3]); b.path([x - 6, base - 29, x - 5, base - 24], m[2]); }
/* навес из шкур */
function tent(b, x, base) {
  const w = PAL.wood, h = ramp('#241c14 #3a2d1f #54432e #6f5b3e #8a7450');
  b.poly([x, base, x + 22, base - 42, x + 60, base - 42, x + 74, base], (px, py) => h[clamp(1 + (fbm(px / 9, py / 7, 9, 3) > .52 ? 1 : 0) + (px < x + 26 ? 1 : 0) + ((px - x) % 19 < 1 ? -1 : 0), 0, 4)]); b.poly([x + 26, base, x + 38, base - 32, x + 50, base], (px, py) => h[0]); b.path([x + 26, base, x + 38, base - 32, x + 50, base], h[4]); b.path([x + 22, base - 42, x + 60, base - 42], h[4]); b.path([x, base, x + 22, base - 42], h[4]); b.path([x + 24, base - 40, x + 15, base - 51], w[4], 2); b.path([x + 58, base - 40, x + 66, base - 50], w[3], 2);
  for (let i = 0; i < 26; i++) { const q = x + 3 + i * 2.8; b.rect(q, base - 2 - hash2(i, 1, 4) * 3, 2, 4, h[hash2(i, 2, 4) > .5 ? 2 : 3]); }
}

const GATE = { x: 2805, w: 118, h: 170 };
/* дальний чертог в горе: огни в окнах видно с моста */
function hallFar(b, x, base) {
  const r = ramp('#2b332f #353e38 #414a42 #4d574d'), lit = ramp('#c8762a #f0b060 #ffe0a0');
  b.poly([x - 70, base, x - 62, base - 62, x - 44, base - 70, x - 40, base - 96, x - 20, base - 104, x, base - 128, x + 20, base - 104, x + 40, base - 96, x + 44, base - 70, x + 62, base - 62, x + 70, base], (px, py) => r[clamp(2 - (px - x) / 46 + (fbm(px / 9, py / 7, 12, 2) - .5) * 2 | 0, 0, 3)]);
  for (const [q, h, w] of [[-52, 74, 9], [-30, 104, 10], [30, 104, 10], [52, 74, 9]]) { b.rect(x + q - w / 2, base - h, w, h, (px) => r[px < x + q ? 3 : 1]); b.poly([x + q - w / 2 - 2, base - h, x + q, base - h - 12, x + q + w / 2 + 2, base - h], r[0]); for (let i = 0; i < h / 16 - 1; i++) if (hash2(q, i, 5) > .35) b.rect(x + q - 1, base - h + 7 + i * 14, 2, 3, lit[hash2(q, i, 6) > .6 ? 1 : 0]); }
  b.poly([x - 13, base, x - 13, base - 40, x, base - 54, x + 13, base - 40, x + 13, base], r[0]); b.poly([x - 8, base, x - 8, base - 34, x, base - 44, x + 8, base - 34, x + 8, base], lit[0]); b.rect(x - 1, base - 42, 2, 42, r[0]); for (const [q, h] of [[-20, 60], [20, 60], [-8, 72], [8, 72], [0, 92]]) b.rect(x + q - 1, base - h, 2, 4, lit[1]);
}
const RIVER = 30; /* гладь реки в мировых мерках (вниз положительно) */
/* ущелье за сводами моста: стены, водопад, тень */
function buildGorge(W) {
  const w = 460, h = 170, b = new Buf(w, h), cp = crag(ramp('#101613 #18201b #212b24 #2b362d #364237 #434f42'), 44, 36, 95, (x, y) => .12 - Math.abs(x - 230) / 700 - y / 520), hz = hex('#5f7068');
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = cp(x, y), n = fbm(x / 50, y / 16, 96, 3); b.d[y * w + x] = n > .56 ? mix(c, hz, .16) : c; }
  for (let x = 0; x < w; x++) { const lip = Math.max(...[[126, 156], [304, 323]].map(([p, q]) => smooth(1 - Math.max(0, p - x, x - q) / 18))), c = lerp(74 + fbm(x / 21, 2, 93, 3) * 26, 73, lip) | 0; /* водопады падают с ровных уступов */ for (let y = 0; y < c; y++) b.d[y * w + x] = 0; for (let y = c; y < c + 3; y++) b.d[y * w + x] = mix(b.d[y * w + x], hz, .3); } overgrow(b, 0, 0, w, 112, 94, .6, ramp('#22331a #2f4722 #42602a #5a7c36'));
  W.gorge = b.canvas();
  /* дальняя стена тонет в дымке, по кромке ели */
  const f = new Buf(520, 110), fp = crag(ramp('#3a4943 #42524b #4a5b53 #53645b #5c6d63'), 40, 30, 98, (x, y) => .1 - y / 420); for (let x = 0; x < f.w; x++) { const c = 26 + fbm(x / 26, 4, 99, 3) * 24 | 0; for (let y = c; y < f.h; y++) f.d[y * f.w + x] = y < c + 2 ? hex('#66786d') : mix(fp(x, y), hex('#64766c'), clamp((y - 40) / 90, 0, .6)); }
  for (let i = 0; i < 26; i++) { const x = i * 20 + hash2(i, 1, 5) * 14 | 0, t = 9 + hash2(i, 2, 5) * 13 | 0; let y0 = 0; while (y0 < f.h - 1 && !f.get(x, y0)) y0++; for (let j = 0; j < t; j++) { const q = Math.round(j / t * t * .26 + (j % 3 === 2 ? 1 : 0)); f.rect(x - q, y0 - t + j + 2, q * 2 + 1, 1, hex(j & 1 ? '#40504a' : '#394842')); } }
  W.gorgeFar = f.canvas();
  /* отражение: небо и берег вниз головой */
  const q = new Buf(560, 46), r = ramp('#1a2624 #22312e #2d403b #3b524b #50695f #6f877a'); for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) { const e = smooth(x / q.w), n = lerp(fbm(x / 26, y / 4, 97, 3), fbm((x - q.w) / 26, y / 4, 97, 3), e); q.d[y * q.w + x] = r[clamp((n - .2) * 7 + (y < 7 ? 1.2 - y * .17 : 0) - y / 30 | 0, 0, 5)]; } W.river = q.canvas();
}
