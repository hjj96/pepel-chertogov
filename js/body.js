'use strict';
/* Тела. Поза говорит, куда тянутся кисти и ступни, а скелет сам находит плечи, локти, бёдра и колени.
   Кости не растягиваются, соседние части держатся за общий сустав и стоят на целых пикселях,
   поэтому фигура не расходится на куски и не дрожит. Все рисуются лицом вправо. */
const rn = Math.round, inv01 = (v, lo, hi) => smooth((v - lo) / (hi - lo));

/* две кости от сустава к цели: дальше своей длины не тянутся, короче — складываются к зрителю */
function bones(x0, y0, x1, y1, l1, l2, side, out) {
  let dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1e-6; const L = (l1 + l2) * .99;
  if (d > L) { dx *= L / d; dy *= L / d; d = L; }
  const a = d * l1 / (l1 + l2), h = Math.min(out, Math.sqrt(Math.max(0, l1 * l1 - a * a))) * side;
  return [x0 + dx / d * a - dy / d * h, y0 + dy / d * a + dx / d * h, x0 + dx, y0 + dy];
}

/* поворот маленького спрайта без рваных краёв: трижды удвоить с угадыванием кромок, повернуть, взять середины */
function twice(s) {
  const o = new Buf(s.w * 2, s.h * 2), W = o.w;
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
    const P = s.get(x, y), A = s.get(x, y - 1), B = s.get(x + 1, y), C = s.get(x - 1, y), D = s.get(x, y + 1), i = y * 2 * W + x * 2;
    o.d[i] = C === A && C !== D && A !== B ? A : P; o.d[i + 1] = A === B && A !== C && B !== D ? B : P;
    o.d[i + W] = D === C && D !== B && C !== A ? C : P; o.d[i + W + 1] = B === D && B !== A && D !== C ? D : P;
  } return o;
}
/* поворот вокруг хвата (px,py) по увеличенной копии: клинок и камни остаются ровными под любым углом */
/* масло на клинке героя: подменяет рисунок оружия, его ставит coats.js */
let COATB = null; const bladeOf = (L, W) => COATB && L === P.L ? COATB(W) : W.b;
/* оружие, у которого меняется облик, само говорит, каково оно сейчас */
const toolOf = L => L.fx?.tool ? L.fx.tool(null, L) : WEAPON[L.weapon];
function spin(b, src, x, y, px, py, ang, sc = 1, tint = null, wl = 1) {
  const q = src.w * src.h > 1100 ? 4 : 8, hi = src.hi || (src.hi = q === 4 ? twice(twice(src)) : twice(twice(twice(src))));
  b.blitRot(hi, x, y, px * q, py * q, ang, sc * wl / q, sc / q, tint);
}
const _turned = new Map();
function turned(name, src, deg) {
  const a = ((rn(deg / 15) * 15) % 360 + 360) % 360, key = name + a; let o = _turned.get(key); if (o) return o;
  const big = twice(twice(twice(src))), n = Math.ceil(Math.hypot(src.w, src.h)) + 1 | 1, c = Math.cos(a * RAD), s = Math.sin(a * RAD); o = new Buf(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = x + .5 - n / 2, dy = y + .5 - n / 2; o.d[y * n + x] = big.get(Math.floor((dx * c + dy * s + src.w / 2) * 8), Math.floor((-dx * s + dy * c + src.h / 2) * 8)); }
  _turned.set(key, o); return o;
}
/* ---------- голова ---------- */
/* Глаза у всех одинаковые: светлый квадрат 2×2 в чёрной глазнице 4×3. Голова кивает вокруг шеи и открывает рот.
   Наклон — сдвиг целых строк и столбцов: рисунок не рвётся и не замыливается, а глазницы ставятся заново и всегда ровные */
const LIDS = {}, LIT = new Set([HEADPAL.w, HEADPAL.c, HEADPAL.y, HEADPAL.o]), litEye = c => LIT.has(c), MOUTH = { hero: [12, 5, 9] }, THIN = new Set(['huscarl', 'draugrHelm']), _faces = {}, _heads2 = new Map();
/* где у головы глаза, и она же без глазниц */
function faceOf(name) {
  if (_faces[name]) return _faces[name]; const H = headSprite(name), bare = new Buf(H.w, H.h), eyes = [], K = HEADPAL.k; bare.d.set(H.d);
  const lit = (x, y) => litEye(H.get(x, y)), run = (x, y, dx, dy) => { let n = 1; while (n < 6 && lit(x + dx * n, y + dy * n)) n++; return n; }; for (let y = 0; y < H.h; y++) for (let x = 0; x < H.w; x++) if (lit(x, y) && !lit(x - 1, y) && !lit(x, y - 1)) { const w = run(x, y, 1, 0), h = run(x, y, 0, 1), m = w > 2 ? w >> 1 : 1; eyes.push({ x: x + m, y: y + m, w, h, m, c: H.get(x, y), soft: H.get(x - 1, y) !== K && H.get(x + w, y) !== K }); }
  /* глазница хранится как сдвиги от середины глаза; под ней — кожа, взятая снизу */
  for (const e of eyes) { const M = e.m, big = M > 1, own = []; for (let y = -M - (big ? 3 : 1); y < M + (big ? 2 : 0); y++) for (let x = -M - (big ? 2 : 1); x < e.w - M + (big ? 2 : 1); x++) if (H.get(e.x + x, e.y + y) === K || lit(e.x + x, e.y + y)) own.push([x, y]); e.hole = own;
    const low = e.y + Math.max(...own.map(q => q[1])) + 1, left = e.x + Math.min(...own.map(q => q[0])) - 1; for (const [x, y] of own) { let c = H.get(e.x + x, low); if (!c || c === K) c = H.get(left, e.y - 1) || K; bare.d[(e.y + y) * H.w + e.x + x] = c; } }
  return _faces[name] = { eyes, bare };
}
LIDS.man = [HEADPAL.S, HEADPAL.B]; /* веко и ресницы */
const eyeSpots = name => faceOf(name).eyes.map(e => [e.x, e.y, e.c]);
/* поворот тремя сдвигами; четверти оборота — без потерь */
function shearSpin(s, deg, fine) {
  const n4 = rn(deg / 90), r = (deg - n4 * 90) * RAD, q = ((n4 % 4) + 4) % 4; let a = s;
  if (q) { a = new Buf(q & 1 ? s.h : s.w, q & 1 ? s.w : s.h); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const [X, Y] = q === 1 ? [s.h - 1 - y, x] : q === 2 ? [s.w - 1 - x, s.h - 1 - y] : [y, s.w - 1 - x]; a.d[Y * a.w + X] = s.d[y * s.w + x]; } }
  const N = Math.ceil(Math.hypot(a.w, a.h)) + 4, o = new Buf(N + (N + a.w & 1), N + (N + a.h & 1)), tx = -Math.tan(r / 2), ty = Math.sin(r), cx = a.w / 2, cy = a.h / 2, OX = o.w / 2, OY = o.h / 2;
  for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) { const c = a.d[y * a.w + x]; if (!c) continue; let X = x + .5 - cx, Y = y + .5 - cy; X += rn(Y * tx); Y += rn(X * ty); X += rn(Y * tx); o.set(Math.floor(X + OX), Math.floor(Y + OY), c); }
  /* одинокие зубцы по краю срезаются, щербины заполняются */
  if (Math.abs(r) > .05 && !fine) { const d = o.d.slice(), W = o.w; for (let y = 1; y < o.h - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x, q = [d[i - 1], d[i + 1], d[i - W], d[i + W]], m = q.reduce((n, v) => n + (v ? 1 : 0), 0); if (d[i] && m < 2) o.d[i] = 0; else if (!d[i] && m > 2) o.d[i] = q.find(v => v); } }
  return o;
}
function headAt(name, deg, jaw, lid, face) {
  const step = headSprite(name).w > 24 ? 1 : 4, a = ((rn(deg / step) * step) % 360 + 360) % 360, M = MOUTH[name], q = M ? M[3] ? rn(clamp(jaw, 0, 1) * M[3] / 2) * 2 : jaw > .8 ? 3 : jaw > .5 ? 2 : jaw > .2 ? 1 : 0 : 0, shut = lid < .3, mood = face && !shut ? face : '', key = name + '|' + a + '|' + q + shut + mood; let o = _heads2.get(key); if (o) return o;
  const H = headSprite(name), F = faceOf(name), K = HEADPAL.k; let src = F.bare, up = 0;
  if (q) { const [my, x0, x1] = M; up = q / 2; src = new Buf(H.w, H.h + q); for (let y = 0; y < H.h + q; y++) for (let x = 0; x < H.w; x++) src.d[y * H.w + x] = y < my ? F.bare.get(x, y) : y < my + q ? (x >= x0 && x <= x1 ? M[4] ? M[4](x - x0, y - my, q, x1 - x0) : K : F.bare.get(x, my)) : F.bare.get(x, y - q); }
  const b = a ? shearSpin(src, a > 180 ? a - 360 : a, THIN.has(name)) : new Buf(src.w, src.h); if (!a) b.d.set(src.d);
  /* середина прежней головы: рот, открываясь, опускает только челюсть */
  const c = Math.cos(a * RAD), z = Math.sin(a * RAD), at = (x, y) => [b.w / 2 + x * c - (y - up) * z, b.h / 2 + x * z + (y - up) * c], [ox, oy] = at(0, 0), n4 = ((rn((a > 180 ? a - 360 : a) / 90) % 4) + 4) % 4; o = { b, ox, oy, eyes: [] };
  for (const e of F.eyes) { const p = at(e.x - H.w / 2, e.y - H.h / 2), x = rn(p[0] - .01), y = rn(p[1] - .01);
    for (const [u, v] of e.hole) { const [X, Y] = n4 === 0 ? [u, v] : n4 === 1 ? [-1 - v, u] : n4 === 2 ? [-1 - u, -1 - v] : [v, -1 - u]; b.set(x + X, y + Y, shut && (e.soft || LIDS[name]) ? (LIDS[name] || LIDS.man)[v < 0 ? 0 : 1] : K); }
    if (!shut) b.rect(x - e.m, y - e.m, e.w, e.h, e.c); o.eyes.push(x, y); }
  /* настроение рисуется поверх обычных глаз теми же точками: шаг от середины глаза поворачивается вместе с головой */
  if (mood) { const spot = F.eyes.map(e => { const p = at(e.x - H.w / 2, e.y - H.h / 2); return [e, rn(p[0] - .01), rn(p[1] - .01)]; }), mark = (x, y) => { let best = null, bd = 1e9; for (const s of spot) { const d = Math.abs(s[0].x - .5 - x) + Math.abs(s[0].y - 1 - y); if (d < bd) { bd = d; best = s; } } if (bd > 4.5) { const p = at(x + .5 - H.w / 2, y + .5 - H.h / 2 + (y >= H.h * .7 ? up : 0)); return [Math.floor(p[0]), Math.floor(p[1])]; } const u = x - best[0].x, v = y - best[0].y, [X, Y] = n4 === 0 ? [u, v] : n4 === 1 ? [-1 - v, u] : n4 === 2 ? [-1 - u, -1 - v] : [v, -1 - u]; return [best[1] + X, best[2] + Y]; }; o.eyes = moodFace(b, name, mark, mood); }
  if (_heads2.size > 2600) _heads2.clear(); _heads2.set(key, o); return o;
}
const darken = (c, t) => mix(c, rgb(10, 9, 8), t);
/* тень от конечности ложится только на то, что под ней уже нарисовано */
const overShade = (x, y, c) => c ? darken(c, .42) : 0;

/* конечность: тень на теле, основной тон, свет сверху */
function limb(b, a, m, e, r0, r1, r2, tone, light, edge, k = 1, dark = 0) {
  if (edge) { b.capsule(a[0], a[1], r0 + .6, m[0], m[1], r1 + 1, overShade); b.capsule(m[0], m[1], r1 + 1, e[0], e[1], r2 + .9, overShade); }
  const big = k > 1.6; if (big && dark) { b.capsule(a[0], a[1], r0, m[0], m[1], r1, dark); b.capsule(m[0], m[1], r1, e[0], e[1], r2, dark); const o = r1 * .17; b.capsule(a[0] + o * .3, a[1] - o, r0 * .86, m[0] + o * .3, m[1] - o, r1 * .84, tone); b.capsule(m[0] + o * .3, m[1] - o, r1 * .84, e[0] + o * .3, e[1] - o, r2 * .86, tone); }
  else { b.capsule(a[0], a[1], r0, m[0], m[1], r1, tone); b.capsule(m[0], m[1], r1, e[0], e[1], r2, tone); }
  if (light) { const q = big ? k * .62 : 1, x = big ? .5 : -.3; b.capsule(a[0] + x * q, a[1] - .7 * q * (big ? 2 : 1), r0 - (big ? r0 * .46 : 1.1), m[0] + x * q, m[1] - .7 * q * (big ? 2 : 1), r1 - (big ? r1 * .5 : 1), light); b.capsule(m[0] + x * q, m[1] - .7 * q * (big ? 2 : 1), r1 - (big ? r1 * .5 : 1), e[0] + x * q, e[1] - .7 * q * (big ? 2 : 1), Math.max(.6, r2 - (big ? r2 * .5 : 1)), light); }
}

const BONE = { hip: 13, spine: 13, up: 7.6, fore: 8.4, thigh: 7.3, shin: 7.1 };

/* ---------- походка ---------- */
/* пикселей пути на полный цикл из двух шагов: чем быстрее, тем шире шаг */
const cycOf = (v, k = 1) => clamp(14 + Math.abs(v) * .42, 17, 74) * k;
/* перенос ноги: доля пути, x в долях шага, высота в долях подъёма, наклон стопы */
const SWING = { walk: [[0, -1, .3, -.8], [.3, -.6, 1, -.6], [.6, .3, .85, 0], [.85, .95, .4, .35], [1, 1, 0, .35]], run: [[0, -1, .3, -.8], [.26, -1.28, .8, -1.5], [.54, -.15, 1, -.9], [.8, .9, .5, .1], [1, 1, 0, .35]] };
function swingAt(keys, s) {
  let i = 1; while (keys[i][0] < s) i++; const A = keys[Math.max(0, i - 2)], B = keys[i - 1], C = keys[i], D = keys[Math.min(keys.length - 1, i + 1)], h = C[0] - B[0], t = (s - B[0]) / h, t2 = t * t, t3 = t2 * t, o = [];
  for (let j = 1; j < 4; j++) { const m0 = (C[j] - A[j]) / Math.max(.01, C[0] - A[0]) * h, m1 = (D[j] - B[j]) / Math.max(.01, D[0] - B[0]) * h; o.push((2 * t3 - 3 * t2 + 1) * B[j] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * C[j] + (t3 - t2) * m1); } return o;
}
/* где стопа в доле цикла u: d — доля опоры, a — полшага. На опоре стопа едет назад ровно со скоростью тела, то есть стоит на земле */
function footAt(u, d, a, lift, run) {
  u -= Math.floor(u); if (u < d) { const q = u / d, e = Math.max(0, (q - .66) / .34); return [a - 2 * a * q, -2.2 * e, q < .16 ? .35 * (1 - q / .16) : -.8 * e]; }
  const s = (u - d) / (1 - d), W = swingAt(SWING.walk, s), R = swingAt(SWING.run, s), m = j => lerp(W[j], R[j], run); return [m(0) * a, -Math.max(0, m(1)) * Math.max(lift, s < .3 ? 2.2 / (1 - s) : 0), m(2)];
}
/* шаг по пройденному пути: таз пружинит, руки идут навстречу ногам.
   o: sa, sb — размах ближней и дальней руки, wa — качание оружия, lift — подъём стопы, limp — волочит дальнюю ногу */
function gait(p, ph, v, k = 1, o = {}) {
  v = Math.abs(v); const run = clamp((v - 45) / 45, 0, 1), fast = clamp((v - 95) / 43, 0, 1), d = lerp(.62, .38, run) - .08 * fast, a = Math.min(11.4, d * cycOf(v) / 2), lift = o.lift ?? lerp(3.4, 7.6, run) + fast * 1.4, mid = 1 - run * 2 - fast;
  const u = ph / TAU, A = footAt(u, d, a, lift, run), B = footAt(u + .5, d, a, o.limp ? lift * .35 : lift, run), c = Math.cos((u - d / 2) * TAU * 2), sw = -Math.cos((u + .04) * TAU), w = clamp(v / 24, 0, 1);
  p.stepping = true; p.f1x = A[0] + mid; p.f1y = A[1]; p.f1p = A[2]; p.f2x = B[0] + mid; p.f2y = B[1]; p.f2p = B[2];
  p.hy += c * lerp(-.6, 1.5, run) * w + run * .8; p.ln += (o.sway || 0) * sw + run * c * .7; p.hdy += run * c * .5;
  p.ax += sw * (o.sa ?? 3) * w; p.ay -= Math.abs(sw) * (o.sa ?? 3) * .25; p.bx -= sw * (o.sb ?? 3) * w; p.by -= Math.abs(sw) * (o.sb ?? 3) * .2; p.wa += sw * (o.wa || 0);
  return p;
}
/* ---------- кисть великана ---------- */
/* Ладонь, четыре пальца из двух фаланг и большой палец. grip — обхватывает древко, идущее под углом wa;
   иначе op ведёт пальцы от кулака (0) к раскрытой ладони (1). c — тона: шов, тень, середина, свет */
function bigHand(b, h, e, k, c, op = 0, wa = 0, grip = false, hang = 0) {
  const a = Math.atan2(h[1] - e[1], h[0] - e[0]), ux = Math.cos(a), uy = Math.sin(a), at = (x, y, d, l) => [x + Math.cos(d) * l, y + Math.sin(d) * l];
  const seg = (p, q, r0, r1, tone, lit) => { b.capsule(p[0], p[1], r0 + .75, q[0], q[1], r1 + .75, c[0]); b.capsule(p[0], p[1], r0, q[0], q[1], r1, tone); if (lit) b.capsule(p[0] + .2, p[1] - r0 * .42, r0 * .42, lerp(p[0], q[0], .8) + .2, lerp(p[1], q[1], .8) - r1 * .42, r1 * .36, lit); };
  if (grip) {
    const sx = Math.cos(wa), sy = Math.sin(wa); let tx = -sy, ty = sx; if (tx * ux + ty * uy < 0) { tx = -tx; ty = -ty; } const on = (i, j) => [h[0] + sx * i * k + tx * j * k, h[1] + sy * i * k + ty * j * k], w = [h[0] - ux * 2.7 * k, h[1] - uy * 2.7 * k];
    b.capsule(w[0], w[1], 2.1 * k, h[0] - tx * .7 * k, h[1] - ty * .7 * k, 2.35 * k, c[2]); b.capsule(w[0] + .3, w[1] - .6 * k, 1 * k, h[0] - tx * .9 * k, h[1] - ty * .9 * k - .5 * k, 1.1 * k, c[3]);
    for (let i = 0; i < 4; i++) { const u = (i - 1.5) * 1.34, l = i === 1 || i === 2 ? 2.25 : 1.9; seg(on(u, -1), on(u, l * .55), .72 * k, .7 * k, c[2], c[3]); seg(on(u, l * .5), on(u * .96, l), .64 * k, .56 * k, c[1]); }
    seg([lerp(w[0], h[0], .35) - sx * 1.5 * k, lerp(w[1], h[1], .35) - sy * 1.5 * k], on(-2.9, -.1), .8 * k, .7 * k, c[2], c[3]); seg(on(-2.9, -.1), on(-2.2, 1.2), .66 * k, .56 * k, c[1]); return;
  }
  const curl = lerp(1.62, .16, smooth(clamp(op, 0, 1))), side = ux >= -.08 ? 1 : -1, px = h[0] + ux * .7 * k, py = h[1] + uy * .7 * k, d0 = a + hang * side;
  /* большой палец позади ладони, когда рука сжата, и в стороне, когда раскрыта */
  const T0 = [px - ux * .9 * k + uy * side * 1.5 * k, py - uy * .9 * k - ux * side * 1.5 * k], ta = d0 - side * lerp(.15, 1.05, op), T1 = at(T0[0], T0[1], ta, 1.9 * k), T2 = at(T1[0], T1[1], ta + side * lerp(1, .3, op), 1.5 * k);
  const F = [0, 1, 2, 3].map(i => { const v = (i - 1.5) * side, sp = v * lerp(.04, .24, op), B = [px + Math.cos(d0) * 1.3 * k - Math.sin(d0) * v * 1.08 * k, py + Math.sin(d0) * 1.3 * k + Math.cos(d0) * v * 1.08 * k], l = [1.7, 2, 1.95, 1.55][i], A1 = d0 + sp + side * curl * .55, M = at(B[0], B[1], A1, l * k), E = at(M[0], M[1], A1 + side * curl * 1.05, l * .82 * k); return [B, M, E]; });
  if (op > .5) { seg(T0, T1, .85 * k, .74 * k, c[1]); seg(T1, T2, .72 * k, .54 * k, c[1]); }
  for (const [B, M, E] of F) { seg(M, E, .66 * k, .5 * k, op > .5 ? c[2] : c[1]); seg(B, M, .78 * k, .7 * k, c[2], c[3]); }
  b.capsule(h[0] - ux * 1.6 * k, h[1] - uy * 1.6 * k, 2 * k, px, py, 2.3 * k, c[2]); b.capsule(h[0] - ux * 1.5 * k + .3, h[1] - uy * 1.5 * k - .6 * k, .9 * k, px + .3, py - .7 * k, 1.1 * k, c[3]);
  if (op <= .5) { seg(T0, T1, .85 * k, .74 * k, c[2], c[3]); seg(T1, T2, .72 * k, .54 * k, c[1]); }
}
/* ступня великана: пятка, подъём и три пальца; an — наклон */
function bigFoot(b, E, an, k, c, far, shod) {
  const s = Math.sin(an * RAD), o = Math.cos(an * RAD), q = (u, v) => [E[0] + (u * o - v * s) * k, E[1] + .5 + (u * s + v * o) * k], f = (...a) => a.flatMap(z => q(z[0], z[1]));
  b.poly(f([-2.7, .2], [-1.8, -1.6], [2, -1.5], [4.6, .5], [5.4, 3], [-3, 3]), far ? c[4] || c[0] : c[1]); if (far) return;
  b.poly(f([-1.6, -1.6], [2, -1.5], [4.4, .6], [3.4, 1.1], [-1.4, .4]), c[2]); b.poly(f([-.8, -1.5], [1.9, -1.4], [3.4, -.2], [-.4, -.4]), c[3]);
  if (shod) { b.poly(f([-3, 2.1], [5.3, 2.1], [5.4, 3], [-3, 3]), c[0]); b.poly(f([.2, -1.5], [1.7, -1.5], [2.1, 2], [.5, 2]), c[0]); b.poly(f([.5, -1.5], [1.3, -1.5], [1.7, 2], [.8, 2]), c[3]); return; } /* сапог: подошва и ремень поперёк подъёма */
  for (let i = 0; i < 3; i++) { const A = q(3.1 + i * .9, 1.5), B = q(3.3 + i * .95, 3); b.path([A[0], A[1], B[0], B[1]], c[0]); } const A = q(-2.9, 2.7), B = q(5.2, 2.7); b.path([A[0], A[1], B[0], B[1]], c[0]);
}
/* след лезвия: у клинка широкий, к хвосту от него остаётся только дуга острия. Цвет — от металла */
const TRAIL = { sword: [[252, 250, 236], [176, 194, 196]], rusty: [[232, 220, 190], [138, 128, 104]], axe: [[246, 246, 232], [160, 168, 160]], spear: [[250, 248, 232], [172, 188, 188]], brand: [[255, 236, 176], [232, 112, 40]], fire: [[255, 232, 168], [238, 104, 30]], stone: [[236, 230, 206], [140, 138, 122]] };
const veil = (d, o, c, al) => { const was = d[o]; d[o] = was >>> 24 > 200 ? mix(was, rgb(c[0], c[1], c[2]), al / 255) : rgb(c[0], c[1], c[2], Math.max(al, was >>> 24)); };
/* лента точно по пути лезвия за последние мгновения. pts — [x, y, угол, время] хвата, последняя точка — сейчас */
let _rib = new Uint8Array(0);
function ribbon(b, s, x, y, a, len, wl = 1) {
  const life = s.life || .085, now = G.ft, L = (s.pts || []).filter(q => now - q[3] < life && now > q[3]); if (!L.length) return; L.push([x, y, a, now, wl]);
  for (let i = 1; i < L.length; i++) L[i][2] = L[i - 1][2] + angOf(L[i][2] - L[i - 1][2]);
  const N = b.w * b.h; if (_rib.length < N) _rib = new Uint8Array(N); const M = _rib, r0 = len * (s.from || .4), r1 = len * 1.04, band = r1 - r0, line = (len > 50 ? 3 : 1.5) / band, fl = Math.min(b.h - 1, s.floor ?? 1e9); let x0 = b.w, x1 = -1, y0 = b.h, y1 = -1;
  const cr = (p, q, r, t, u) => q + .5 * u * (r - p + u * (2 * p - 5 * q + 4 * r - t + u * (3 * (q - r) + t - p)));
  for (let i = 1; i < L.length; i++) {
    const A = L[Math.max(0, i - 2)], B = L[i - 1], C = L[i], D = L[Math.min(L.length - 1, i + 1)], n = Math.ceil((Math.abs(C[2] - B[2]) * r1 + Math.hypot(C[0] - B[0], C[1] - B[1])) / .7) + 1;
    for (let k = 0; k <= n; k++) {
      const u = k / n, q = clamp(1 - (now - lerp(B[3], C[3], u)) / life, 0, 1), px = cr(A[0], B[0], C[0], D[0], u), py = cr(A[1], B[1], C[1], D[1], u), w = cr(A[2], B[2], C[2], D[2], u), z = lerp(B[4] ?? 1, C[4] ?? 1, u), c = Math.cos(w) * z, n1 = Math.sin(w) * z, deep = Math.max(line * (q > .1 ? 1 : .6), Math.pow(q, 1.35));
      for (let r = r1; r > r0; r -= .7) {
        const e = (r1 - r) / band; if (e > deep) break; const edge = e < line, v = edge ? .35 + q * .65 : q * (1 - e * .75) * (.62 + hash2(r | 0, 5, 7) * .5);
        const X = px + c * r | 0, Y = py + n1 * r | 0; if (X < 0 || Y < 0 || X >= b.w || Y > fl) continue; const o = Y * b.w + X, al = clamp(Math.ceil(v * 6), 1, 6) * 2 + (edge || q > .9 && e < .6 ? 1 : 0); if (al > M[o]) M[o] = al;
        if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
      }
    }
  }
  const [hi, lo] = TRAIL[s.c] || TRAIL.sword;
  for (let Y = y0; Y <= y1; Y++) for (let X = x0; X <= x1; X++) { const o = Y * b.w + X, m = M[o]; if (!m) continue; M[o] = 0; const k = m & 1; veil(b.d, o, k ? hi : lo, (m >> 1) * (k ? 40 : 27) | 0); }
}
/* след вихря — кольцо вокруг тела. back — дальняя дуга, её закрывает фигура */
function halo(b, X, Y, r, c, back) {
  const [hi, lo] = TRAIL[c] || TRAIL.sword, n = Math.ceil(r.tail * r.rx / .6); if (r.tail < .05) return;
  for (let i = n; i >= 0; i--) {
    const u = i / n, q = r.a + u * r.tail, s = Math.sin(q); if (s < 0 !== back || r.skip && u * r.tail < r.skip) continue; const c0 = Math.cos(q) * r.f, th = (r.th || .46) * Math.pow(1 - u, 1.2) + .03;
    for (let e = 0; e <= th; e += .6 / r.rx) { const x = X + c0 * r.rx * (1 - e) | 0, y = Y + s * r.ry * (1 - e) | 0; if (x < 0 || y < 0 || x >= b.w || y >= b.h) continue; const edge = e < 1.6 / r.rx, al = (edge ? 70 + 175 * (1 - u) : 130 * (1 - u) * (1 - e / th * .6)) * (back ? .7 : 1); if (al > 14) veil(b.d, y * b.w + x, edge ? hi : lo, al | 0); }
  }
}

/* оружие не проваливается сквозь землю: ложится на неё остриём, а почти отвесное втыкается.
   low(u) — насколько земля ниже ног на u пикселей впереди, hw и hb — сколько торчит от древка в сторону лезвия и обуха */
function laid(deg, y, len, hw, floor, low, hb = 2.5) {
  const c = Math.cos(deg * RAD), fl = floor + low(c * len); if (c < 0) hw = Math.min(hw, hb); if (y + Math.sin(deg * RAD) * len + Math.abs(c) * hw <= fl) return deg;
  const m = (Math.asin(clamp((fl - y) / Math.hypot(len, hw), -.5, 1)) - Math.atan2(hw, len)) / RAD; return lerpAng(deg, c >= 0 ? m : 180 - m, smooth(Math.abs(c) / .5));
}
/* клинок не протыкает пол: на низком развороте он виден короче, словно проносится перед ногами */
function shortBlade(O, h, a, w, wk, X, Y, low) {
  const s = Math.sin(a), room = Y + 1.5 + low(h[0] + Math.cos(a) * O.len * wk - X) - h[1] - Math.abs(Math.cos(a)) * (O.hw || 0) * wk; return s > .1 && s * O.len * wk * w > room ? clamp(room / (s * O.len * wk), O.least ?? .34, w) : w;
}
const flat = () => 0;
/* суставы стоят в четвертях пикселя и никогда — ровно на границе: часть тела едет плавно, а толщина её не мигает */
const qz = v => (Math.floor(v * 4) + .5) / 4, qz4 = qz;
/* куда на древке ложится вторая ладонь: от, до и где удобнее; если туда не дотянуться, она скользит */
const RAGS = [0, 2.4, -.8, 3.2, .4, 2.2, -.6, 1.6]; /* рваный подол */
const GRIP = { sword: [-4.5, -3.5, -4], axe: [-6.5, 9, -6], spear: [-9, 15, 12] };
/* таз и грудь от точки на земле */
function spineOf(p, k, fine, bn = BONE) {
  if (fine) { const x = p.hx * k, y = -(bn.hip - p.hy) * k, vx = p.ln, vy = p.sy - bn.spine, vl = Math.hypot(vx, vy), T = lerp(bn.spine - p.sy, vl, .3) * k; return [x, y, x + vx / vl * T, y + vy / vl * T]; }
  const x = qz(p.hx * k), y = -qz((bn.hip - p.hy) * k), vx = p.ln, vy = p.sy - bn.spine, vl = Math.hypot(vx, vy), T = lerp(bn.spine - p.sy, vl, .3) * k; return [x, y, x + qz(vx / vl * T), y + qz(vy / vl * T)];
}
/* Голова всегда ложится на целые клетки холста, а дробь уходит в место, где холст показан: на вдохе и на шаге лицо
   и плечи плывут, и рисунок их при этом не мигает */
function headPhase(p, L) {
  const k = L.k || 1, [, , cx, cy] = spineOf(p, k, L.solid, L.bone), H = headSprite(L.head), x = cx + (.5 + p.hdx) * k - H.w / 2 + (L.headX || 0), y = cy + p.hdy * k; return [rn(x) - x, rn(y) - y];
}
/* Скелет на холсте: суставы, плечи, хваты, голова и корни прядей. По нему рисуют и человека, и цельное большое тело */
function rigOf(X, Y, p, L) {
  const bn = L.bone || BONE, fine = !!L.solid, qz = fine ? v => v : qz4, rnd1 = fine ? v => v : rn, k = L.k || 1, sub = p.sub || 0, rot = p.rot || 0, w = (L.w || 6.4) * k, tw = clamp(p.tw || 0, -1, 1);
  /* таз, хребет, грудь */
  const [hx0, hy0, cx0, cy0] = spineOf(p, k, fine, L.bone), hx = X + hx0, hy = Y + hy0, cx = X + cx0, cy = Y + cy0, ul = Math.hypot(cx - hx, cy - hy) || 1, ux = (cx - hx) / ul, uy = (cy - hy) / ul;
  let nx = -uy, ny = ux * .7; { const q = Math.hypot(nx, ny) || 1; nx /= q; ny /= q; }
  /* корпус лёжа и в кувырке поворачивается целиком, вместе с суставами */
  const pv = Y - (p.pivot ?? 3), cs = Math.cos(rot * RAD), sn = Math.sin(rot * RAD);
  let dy = 0; const at = rot ? (x, y) => [X + rnd1((x - X) * cs - (y - pv) * sn), pv + dy + rnd1((x - X) * sn + (y - pv) * cs)] : (x, y) => [x, y];
  /* плечи идут за руками и за разворотом корпуса: tw > 0 выносит вперёд плечо бьющей руки, tw < 0 — плечо щита */
  const o1 = clamp(-3.6 + 6.6 * inv01(p.ax, 6, 19) - 1.4 * inv01(-p.ax, 4, 14) + tw * 2.6, -5.4, 3.8) - (L.sh || 0), o2 = (L.sh || 0) * .7 + clamp(3.6 - 7 * inv01(-p.bx, -3, 10) + 1.4 * inv01(p.bx, 9, 17) - tw * 2.6, -4, 5.6);
  const s1 = [cx + qz(nx * o1 * k), cy + qz((ny * o1 + 2.6 - 2.4 * inv01(-p.ay, 2, 13)) * k)], s2 = [cx + qz(nx * o2 * k), cy + qz((ny * o2 + 2.6 - 2.4 * inv01(-p.by, 2, 13)) * k)];
  /* ноги: ступня на земле подъезжает к телу, если до неё не дотянуться */
  const leg = (side, fx, fy, pitch) => {
    const x0 = hx + qz(side * k), y0 = hy + 1, len = (bn.thigh + bn.shin) * k * .985; let x1 = X + fx * k + sub, y1 = Y - 3 * k + fy * k; if (p.hold && fy > -2) x1 = clamp(x1, X + p.hold[0], X + p.hold[1]); if (p.tread) y1 += p.tread(x1 - X); const dy = y1 - y0, m = Math.sqrt(Math.max(1, len * len - dy * dy));
    x1 = qz(clamp(x1, x0 - m, x0 + m)); y1 = rnd1(y1); const q = bones(x0, y0, x1, y1, bn.thigh * k, bn.shin * k, -1, (1.7 + Math.max(0, -fy) * .55 + (p.kn || 0)) * k); return { a: [x0, y0], m: [qz(q[0]), qz(q[1])], e: [x1, y1], pitch: pitch || 0 };
  };
  const l1 = leg(-1.6 + tw * 1.4, p.f1x, p.f1y, p.f1p), l2 = leg(1.8 - tw * 1.4, p.f2x, p.f2y, p.f2p);
  /* повёрнутое тело лежит на земле самой нижней точкой; в воздухе air держит его выше */
  if (rot) { const low = (q, r) => at(q[0], q[1])[1] + r, m = Math.max(low(l1.e, 3 * k), low(l2.e, 3 * k), low(l1.m, 2.4 * k), low(l2.m, 2.4 * k), low([hx - w * .9, hy], 1), low([hx + w * .9, hy], 1), low([cx - nx * w, cy], 1), low([cx + nx * w, cy], 1), low([cx + p.hdx * k, cy - 7 * k + p.hdy * k], 6 * k)); dy = rnd1((Y - m) * Math.min(1, Math.abs(rot) / 24)); }
  const J = o => at(o[0], o[1]), S1 = J(s1), S2 = J(s2), span = (bn.up + bn.fore) * k * .98;
  /* кисть не уходит в землю, даже когда тело лежит */
  const lowY = p.low || flat, arm = (S, T, q) => { const a = bones(S[0], S[1], T[0], rot && !p.airy ? Math.min(T[1], Y + lowY(T[0] - X) - 1.6 * k) : T[1], bn.up * k, bn.fore * k, q < 0 ? -1 : 1, 5 * k); return [[qz(a[0]), qz(a[1])], [qz(a[2]), qz(a[3])]]; };
  /* бьющая рука ведёт оружие, вторая находит на нём свой хват */
  const W = p.arm9 || (L.fx?.tool ? L.fx.tool(p, L) : L.weapon && WEAPON[L.weapon]), armed = W && !p.bare, wk = L.wk || 1, fl = p.flat || 0, fa = (p.wa + rot) * RAD, fc = Math.cos(fa), fs = Math.sin(fa) * (1 - fl * .74), wl0 = clamp((p.wl ?? 1) * (fl > .01 ? Math.hypot(fc, fs) : 1), .2, 1), aim = fl > .01 ? Math.atan2(fs, fc) / RAD : p.wa + rot, low = lowY, gk = p.gk || 0, held = (T, x, y) => gk && x !== undefined ? [lerp(T[0], X + x, gk), lerp(T[1], Y + y, gk)] : T, [E1, H1] = arm(S1, held(at(cx + p.ax * k, cy + p.ay * k), p.g1x, p.g1y), p.ab);
  /* угол оружия идёт мелкой ступенью: чем оно длиннее, тем мельче */
  const st = fine ? .05 : k > 1.6 ? .75 : 1.5, wa = rn((armed ? laid(aim, H1[1], W.len * wk * wl0, (W.hw || .5) * wk, Y + 1.5 + (p.dig || 0) * k, low, W.hb) : p.wa + rot) / st) * st * RAD, two = armed ? clamp(p.two || 0, 0, 1) : 0;
  let wl = armed && (W.squat || L.squat) ? shortBlade(W, H1, wa, wl0, wk, X, Y, low) : wl0;
  let T2 = held(at(cx + p.bx * k, cy + p.by * k), p.g2x, p.g2y);
  if (two > 0) { const c = Math.cos(wa) * wk * wl, s = Math.sin(wa) * wk * wl, [g0, g1, g] = GRIP[L.weapon] || GRIP.sword; let best = g, bd = 1e9; for (let u = g0; u <= g1; u += .5) { const d = Math.max(0, Math.hypot(H1[0] + c * u - S2[0], H1[1] + s * u - S2[1]) - span) * 12 + Math.abs(u - g); if (d < bd) { bd = d; best = u; } } T2 = [lerp(T2[0], H1[0] + c * best, two), lerp(T2[1], H1[1] + s * best, two)]; }
  const [E2, H2] = arm(S2, T2, two > .5 ? 1 : p.bb);

  const away = p.look < 0 && _heads[L.head + '<'], hn = p.rear && HEAD[L.head + 'B'] ? L.head + 'B' : away ? L.head + '<' : L.head, H = headSprite(hn), ux0 = rnd1(cx + (.5 + p.hdx) * k - H.w / 2 + (L.headX || 0)), uy0 = rnd1(cy + p.hdy * k) - H.h + (L.headY ?? 4), nod = p.nod || 0, ha = (rot + nod) * RAD, hc = Math.cos(ha), hs = Math.sin(ha), HT = fine ? { ox: 0, oy: 0 } : headAt(hn, rot + nod, p.jaw || 0, p.lid ?? 1, p.face);
  /* ось кивка — шея */
  const hf0 = away ? -1 : 1, vx0 = ux0 + H.w * (away ? .56 : .44), vy0 = uy0 + H.h - (L.neckY || 3), dx0 = ux0 + H.w / 2 - vx0, dy0 = uy0 + H.h / 2 - vy0, nc = Math.cos(nod * RAD), ns = Math.sin(nod * RAD), gc = at(vx0 + dx0 * nc - dy0 * ns, vy0 + dx0 * ns + dy0 * nc), onHead = (x, y) => [gc[0] + x * hc - y * hs, gc[1] + x * hs + y * hc];
  const crest = onHead(6 - H.w / 2, 1 - H.h / 2), gx = rn(gc[0] - HT.ox), gy = rn(gc[1] - HT.oy), tails = (L.tails || []).map(t => t.at === 'head' ? onHead(t.x * hf0 * (t.big ? k : 1), t.y * (t.big ? k : 1) + (t.chin ? rn(clamp(p.jaw || 0, 0, 1) * (MOUTH[hn]?.[3] || 3)) : 0)) : t.at === 'chest' ? J([cx + t.x * k, cy + t.y * k]) : t.at === 'hand' ? H1 : t.at === 'staff' ? [H1[0] + Math.cos(wa) * t.x - Math.sin(wa) * t.y, H1[1] + Math.sin(wa) * t.x + Math.cos(wa) * t.y] : t.at === 'hand2' ? [lerp(E2[0], H2[0], .72), lerp(E2[1], H2[1], .72)] : t.at === 'fist2' ? H2 : t.at === 'arm1' ? [lerp(E1[0], H1[0], t.u ?? .3), lerp(E1[1], H1[1], t.u ?? .3)] : t.at === 'arm2' ? [lerp(E2[0], H2[0], t.u ?? .3), lerp(E2[1], H2[1], t.u ?? .3)] : J([hx + t.x * k, hy + t.y * k]));
  return { k, sub, rot, w, tw, hx, hy, cx, cy, ux, uy, nx, ny, pv, cs, sn, dy, at, J, o1, o2, S1, S2, E1, H1, E2, H2, l1, l2, lowY, W, armed, wk, fl, wl, st, wa, two, hn, H, HT, ha, onHead, gc, crest, gx, gy, tails, neck: J([cx - rn(2 * k), cy + 1]), qz };
}
/* X и Y — точка на земле под фигурой, может быть и дробной */
function drawHuman(b, X, Y, p, L, sim) {
  const { k, sub, rot, w, tw, hx, hy, cx, cy, nx, ny, pv, cs, sn, dy, at, J, S1, S2, E1, H1, E2, H2, l1, l2, lowY, W, armed, wk, fl, wl, st, wa, two, hn, HT, ha, onHead, gc, crest, gx, gy, tails, neck } = rigOf(X, Y, p, L);
  const poly = (a, c) => { if (rot) { const o = []; for (let i = 0; i < a.length; i += 2) o.push(X + (a[i] - X) * cs - (a[i + 1] - pv) * sn, pv + dy + (a[i] - X) * sn + (a[i + 1] - pv) * cs); a = o; } b.poly(a, c); };
  const wisps = z => { if (sim && sim.tails) L.tails.forEach((t, i) => { if ((t.z || 'mid') === z && sim.tails[i]) drawTail(b, attach(sim.tails[i], tails[i]), t, k, j => attach(sim.tails[i + j], tails[i + j])); }); };
  const cape = () => { if (p.wing > .02 && L.wings) { L.wings(b, { S1, S2, cx, cy, hx, hy, k, J }, p, L); return; } if (L.cape && sim && sim.cape) drawCape(b, attach(sim.cape, neck), J([cx - rn(nx * w * 1.02), cy + 2]), J([cx + rn(nx * w * (.25 + Math.max(0, tw) * .4)), cy]), k, L, p.tread ? x => Y + 1 + p.tread(x - X) : p.hold ? () => Y + 1 : null); };
  if (p.ring) halo(b, cx, cy + p.ring.y, p.ring, p.ring.c || L.weapon, true);
  /* плащ держится за оба плеча; щит за спиной висит поверх него */
  if (!p.rear) { cape(); if (p.slung && L.shield) { const q = J([rn(lerp(cx, hx, .42) - w * 1.02), rn(lerp(cy, hy, .42))]); drawShield(b, q[0], q[1], (L.shield.r || 8.5) * k * .94, .5, L); } }
  if (!p.rear) wisps('back'); if (L.fx?.back) L.fx.back(b, { cx, cy, hx, hy, w, k, tw, J, rear: p.rear, rot });
  /* дальняя рука уходит за корпус; щит в отведённой руке — тоже, а при двуручном хвате он висит на предплечье */
  const behind = p.bx < 0 && two < .5, cuff = L.cuff, ar = (L.arm || 2.5) * k;
  const farArm = () => { limb(b, S2, E2, H2, ar, ar * .92, ar * .78, L.sleeve[0], L.sleeve[1], 0, k); if (L.fx?.limb) L.fx.limb(b, S2, E2, H2, ar, 'arm', true, k); if (cuff) b.capsule(lerp(E2[0], H2[0], .3), lerp(E2[1], H2[1], .3), ar * .86, lerp(E2[0], H2[0], .8), lerp(E2[1], H2[1], .8), ar * .8, cuff[0]); };
  /* кисть: сжатая — квадрат 4×4, раскрытая — ладонь, три пальца веером и большой в сторону */
  const hand = (h, far, op = 0, e = null, grip = false) => {
    const sk = L.skin, G2 = L.grab && (far ? p.gr2 ?? L.grab[1] : p.gr1 ?? L.grab[0]); if (k > 1.6) { const g = !grip && G2 !== undefined && G2 !== null && op < .3; bigHand(b, h, e || (far ? E2 : E1), k * (L.palm || 1), far ? [sk[0], sk[0], sk[1], sk[2]] : sk, op, g ? G2 * RAD : wa, grip || g); return; } if (op > .4 && e) {
      const a = Math.atan2(h[1] - e[1], h[0] - e[0]), px = h[0] + Math.cos(a) * .6 * k, py = h[1] + Math.sin(a) * .6 * k, c = sk[far ? 1 : 2], len = (1.4 + op * 1.9) * k, up = Math.cos(a) >= 0 ? -1 : 1;
      for (let i = -1; i <= 1; i++) { const q = a + i * (.3 + op * .28), r0 = 1.4 * k, x0 = px + Math.cos(q) * r0, y0 = py + Math.sin(q) * r0, x1 = px + Math.cos(q) * (r0 + len), y1 = py + Math.sin(q) * (r0 + len) + (i ? 0 : .3); if (k > 1.6) b.capsule(x0, y0, k * .45, x1, y1, k * .36, c); else b.line(x0 - .5, y0 - .5, x1 - .5, y1 - .5, c); }
      const t = a + up * 1.35; if (k > 1.6) b.capsule(px, py, k * .5, px + Math.cos(t) * 3 * k, py + Math.sin(t) * 3 * k, k * .4, sk[far ? 0 : 1]); else b.line(px - .5, py - .5, px + Math.cos(t) * 2.7 * k - .5, py + Math.sin(t) * 2.7 * k - .5, sk[far ? 0 : 1]);
      b.ellipse(px, py, 1.75 * k, 1.75 * k, c); return;
    }
    const s = rn(4 * k), x = rn(h[0] - s / 2), y = rn(h[1] - s / 2); b.rect(x, y, s, s, sk[far ? 1 : 2]); b.rect(x, y + s - 1, s, 1, sk[far ? 0 : 1]); if (!far) b.rect(x, y, 1, s, sk[1]); };
  /* всё, что ниже земли, скрыто в ней */
  const under = (H, a, len, hw = 0) => { const x1 = H[0] + Math.cos(a) * len, y1 = H[1] + Math.sin(a) * len, m = 8 + hw; if (y1 + hw > Y) for (let x = Math.max(0, rn(Math.min(H[0], x1) - m)), n = Math.min(b.w, rn(Math.max(H[0], x1) + m + 1)); x < n; x++) for (let y = Math.max(0, rn(Y + 2 + lowY(x - X))); y < b.h; y++) b.d[y * b.w + x] = 0; };
  const offA = L.off && !p.noShield && !p.item ? rn(laid((p.oa ?? lerp(p.wa, -30, .5)) + rot, H2[1], WEAPON[L.off].len * wk, WEAPON[L.off].hw || .5, Y + 1, lowY) / st) * st * RAD : undefined; const offL = offA !== undefined && L.squat ? shortBlade(WEAPON[L.off], H2, offA, 1, wk, X, Y, lowY) : 1;
  const shieldAt = () => { if (L.shield?.gun && !L.off) { if (p.noShield || p.slung || p.item) return; L.shield.gun(b, H2, E2, p, L, smooth(two)); if (two < .5) hand(H2, true, 0, E2); return; } if (offA !== undefined) { const O = WEAPON[L.off]; if (p.smear2 && !p.ring) ribbon(b, p.smear2, H2[0] + .5, H2[1] + .5, offA, O.len * wk, offL); spin(b, bladeOf(L, O), H2[0] + .5, H2[1] + .5, O.px, O.py, offA, wk, null, offL); under(H2, offA, O.len * wk * offL, (O.hw || 0) * wk); return; } if (L.shield && !p.noShield && !p.slung && !p.item) { const t = smooth(two); drawShield(b, lerp(H2[0] + .5, lerp(E2[0], H2[0], .4), t), lerp(H2[1] + .5, lerp(E2[1], H2[1], .4), t), (L.shield.r || 8.5) * k * (1 - t * .1), rn(clamp(lerp(p.sf, .4, t), .3, 1) * 8) / 8, L); } };
  const offhand = () => {
    if (two > .5) { hand(H2, true, 0, E2, true); return; } if (k > 1.6 && L.off && !p.noShield) { shieldAt(); hand(H2, true, 0, E2); wisps('chain'); return; } hand(H2, true, L.shield && !p.noShield || L.weapon === 'bow' && !p.bare || L.off || p.item ? 0 : p.op2 || 0, E2);
    if (p.item === 'horn' || p.item === 'hornc') spin(b, WEAPON[p.item], H2[0], H2[1], 6, 4, (p.ia || 0) * RAD);
    else if (p.item) { const s = WEAPON[p.item]; if (s && s.b) spin(b, s.b, H2[0] + .5, H2[1] + .5, s.px, s.py, (p.ia || 0) * RAD); else if (s) b.blit(s, H2[0] - s.w / 2, H2[1] - s.h + 2); }
    else shieldAt(); wisps('chain');
  };
  farArm(); if (two > .5) shieldAt(); const hid = behind || p.wback && two > .5 && !rot; if (hid) offhand();
  /* оружие и бьющая рука: обычно поверх всего, в вихре — и за телом */
  let tip = null;
  const weapon = () => {
    if (armed) {
      if (p.smear && !p.ring) ribbon(b, p.smear, H1[0] + .5, H1[1] + .5, wa, W.len * wk, wl); if (L.fx?.blade && !p.arm9) L.fx.blade(b, H1, wa, wk * wl, k, 0, p); spin(b, p.arm9 ? W.b : bladeOf(L, W), H1[0] + .5, H1[1] + .5, W.px, W.py, wa, wk, null, wl); tip = [H1[0] + Math.cos(wa) * W.len * wk * wl, H1[1] + Math.sin(wa) * W.len * wk * wl]; if (L.fx?.blade && !p.arm9) L.fx.blade(b, H1, wa, wk * wl, k, 1, p);
      under(H1, wa, W.len * wk * wl, (W.hw || 0) * wk);
    }
    if (L.weapon === 'bow' && !p.bare) drawBow(b, H1, H2, wa, wk, p, q => tip = q);
    limb(b, S1, E1, H1, ar + .1, ar * .94, ar * .8, L.sleeve[1], L.sleeve[2], !p.wback, k, L.sleeve[0]); if (L.fx?.limb) L.fx.limb(b, S1, E1, H1, ar, 'arm', false, k);
    if (cuff) { const q = t => [lerp(E1[0], H1[0], t), lerp(E1[1], H1[1], t)], u = q(.28), v = q(.82); b.capsule(u[0], u[1], ar * .92, v[0], v[1], ar * .84, cuff[1]); b.capsule(u[0] - .3, u[1] - .7, ar * .4, v[0] - .3, v[1] - .7, ar * .3, cuff[2]); }
    if (L.fx?.shoulder) L.fx.shoulder(b, S1[0] + .5, S1[1], k);
    else if (L.pauldron) { const x = S1[0] + .5, y = S1[1]; b.ellipse(x, y, 4 * k, 3.4 * k, L.pauldron[0]); b.ellipse(x, y - .8, 3.4 * k, 2.4 * k, L.pauldron[1]); b.rect(x - 2 * k, y - 2.6 * k, rn(3.4 * k), 1, L.pauldron[2]); }
    hand(H1, false, armed ? 0 : p.op1 || 0, E1, armed);
  };
  if (p.wback) weapon();
  /* ноги */
  const drawLeg = (l, far) => {
    const r = L.legs, t = L.boots, A = J(l.a), M = J(l.m), E = J(l.e), an = -l.pitch * 42 + rot; if (L.fx?.leg && L.fx.leg(b, A, M, E, an, far, k)) return; limb(b, A, M, E, (L.thigh || 3) * k, 2.4 * k, 1.9 * k, far ? r[0] : r[1], far ? 0 : r[2], 0, k, far ? 0 : r[0]); if (L.fx?.limb) L.fx.limb(b, A, M, E, 2.4 * k, 'leg', far, k);
    const bt = L.bootTop ?? .45; b.capsule(lerp(M[0], E[0], bt), lerp(M[1], E[1], bt), 2.2 * k, E[0], E[1], 2 * k, t[far ? 0 : 1]); if (!far) b.capsule(lerp(M[0], E[0], bt + .05) - .4, lerp(M[1], E[1], bt + .05) - .4, .9 * k, E[0] - .4, E[1] - .4, .8 * k, t[2]);
    if (k > 1.6) bigFoot(b, E, Math.abs(an) < 5 ? 0 : an, k, L.foot || [t[0], t[0], t[1], t[2]], far, L.shod); else if (Math.abs(an) < 8) { const bw = rn(6 * k), bh = rn(3 * k), x = E[0] - rn(2.2 * k), y = E[1] + rn(3 * k) - bh; b.rect(x, y, bw, bh, t[far ? 0 : 1]); if (!far) b.rect(x + 1, y, bw - 2, 1, t[2]); }
    else { const c = Math.cos(an * RAD), s = Math.sin(an * RAD), q = []; for (const [u, v] of [[-2.4, -.4], [2.6, -.2], [4.4, 1.4], [4.2, 3], [-2.4, 3]]) q.push(E[0] + .5 + (u * c - v * s) * k, E[1] + .5 + (u * s + v * c) * k); b.poly(q, t[far ? 0 : 1]); }
    if (L.fx?.boot) L.fx.boot(b, M, E, an, far, k);
  };
  if (!L.ghost) { drawLeg(l2, true); if (!p.tuck) drawLeg(l1, false); } /* у призрака вместо ног — подол */
  /* подол идёт за бёдрами, корпус — единый многоугольник от плеч до пояса */
  const cl = clothPaint(L.torso, hx, hy, cx, cy, w, k, rot ? (x, y) => [X + (x + .5 - X) * cs + (y + .5 - pv - dy) * sn, pv - (x + .5 - X) * sn + (y + .5 - pv - dy) * cs] : null, tw);
  const kf = Math.max(l1.m[0], l2.m[0]) + 2.4 * k, kb = Math.min(l1.m[0], l2.m[0]) - 2.6 * k, wide = L.ghost ? w * .34 : 0, hf = clamp(lerp(hx + w, kf, .7), hx + w * .95, hx + w * 1.5) + wide * .7, hb = clamp(lerp(hx - w, kb, .7), hx - w * 1.45, hx - w * .95) - wide, hem = hy + (L.hem || 3.6) * k;
  if (L.rag) { const o = [hx - w * .92, hy - 1, hx + w * .92, hy - 1]; RAGS.forEach((d, i) => o.push(lerp(hf, hb, i / 7), hem + (d + Math.sin(G.t * 2.2 + i * 1.7) * .35) * k * L.rag)); poly(o, cl); }
  else poly([hx - w * .92, hy - 1, hx + w * .92, hy - 1, hf, hem - k * .4, lerp(hf, hb, .3), hem + k * .5, lerp(hf, hb, .62), hem - k * .3, hb, hem + k * .2], cl);
  const mx = (cx + hx) / 2, my = (cy + hy) / 2;
  poly([cx - nx * w * 1.04, cy - ny * w + 1.2 * k, cx - nx * w * .55, cy - ny * w * .5 - 1.5 * k, cx + nx * w * .6, cy + ny * w * .5 - 1.5 * k, cx + nx * w * 1.06, cy + ny * w + 1.4 * k, mx + w * 1.02, my, hx + w * .92, hy + .5, hx - w * .92, hy + .5, mx - w * .98, my], cl);
  if (L.collar) poly([cx - nx * w * .92, cy - ny * w + 2.6 * k, cx - nx * w * .5, cy - 2.1 * k, cx + nx * w * .68, cy - 2.1 * k, cx + nx * w * 1.02, cy + ny * w + 2.6 * k, cx + .5 - tw * 2.4 * k, cy + 4.6 * k], (x, y) => L.collar[(hash2(x - S1[0] >> 1, y - S1[1], 3) > .5 ? 1 : 0) + (y < S1[1] - 2 ? 1 : 0)]);
  { const h = Math.max(2, rn(2 * k)), u = .2 - tw * .8; if (rot) poly([hx - w * .94, hy - k, hx + w * .94, hy - k, hx + w * .94, hy - k + h, hx - w * .94, hy - k + h], L.belt[0]); else { b.rect(hx - w * .94, hy - 1, rn(w * 1.88), h, L.belt[0]); if (!p.rear && u > -.5) b.rect(hx + w * Math.min(u, .62), hy - 1, 2, h, L.belt[1]); } }
  if (rot && L.fx?.lay) L.fx.lay(b, { cx, cy, hx, hy, w, k, p, J, inv: (x, y) => [X + (x + .5 - X) * cs + (y + .5 - pv - dy) * sn - .5, pv - (x + .5 - X) * sn + (y + .5 - pv - dy) * cs - .5] });
  if (L.fx?.chest && !rot) L.fx.chest(b, { cx, cy, hx, hy, w, k, tw, hem, hf, hb, nx, ny, p, X: X + sub, Y, rear: p.rear });
  wisps('cloth'); if (L.strap) { const a = at(rn(cx - w * .7), cy + 1), c = at(rn(hx + w * .7), hy - 2); b.path([a[0], a[1], c[0], c[1]], L.belt[0], 2); }
  if (p.tuck && !L.ghost) drawLeg(l1, false);
  if (p.rear) { cape(); if (p.slung && L.shield) { const q = J([rn(lerp(cx, hx, .42)), rn(lerp(cy, hy, .42))]); drawShield(b, q[0], q[1], (L.shield.r || 8.5) * k * .94, .95, L); } }
  /* голова и гребень */
  if (L.plume && sim && sim.plume) drawPlume(b, attach(sim.plume, crest), L.plume);
  wisps('mid'); b.blit(HT.b, gx, gy); const eyes = []; if ((p.lid ?? 1) >= .3) for (let i = 0; i < HT.eyes.length; i += 2) eyes.push(gx + HT.eyes[i], gy + HT.eyes[i + 1]); if (L.fx?.head) L.fx.head(b, onHead, p, ha); wisps('front');
  /* щит, оружие, ближняя рука */
  if (!hid) offhand(); if (!p.wback) weapon(); wisps('over');
  if (p.ring) halo(b, cx, cy + p.ring.y, p.ring, p.ring.c || L.weapon, false);
  /* глаз, закрытый рукой или щитом, не светит */
  for (let i = eyes.length - 2; i >= 0; i -= 2) if (!litEye(b.get(eyes[i], eyes[i + 1]))) eyes.splice(i, 2);
  return { eyes, tip, neck, crest, tails, hand: H1, hand2: H2, oa: offA, ol: offL, wa, wl, head: gc, heart: L.heart && J([lerp(hx, cx, L.heart[1]) + w * (L.heart[0] + tw * .25), lerp(hy, cy, L.heart[1])]), bone: { head: [gc, gc], body: [J([cx, cy + 2]), J([hx, hy])], arm1: [E1, H1, S1], arm2: [E2, H2, S2], leg1: [J(l1.a), J(l1.e), J(l1.m)], leg2: [J(l2.a), J(l2.e), J(l2.m)] } };
}
/* Лук в дальней руке: плечи гнутся вместе с тетивой. p.draw — натяжение, p.arrow — стрела: 1 в руке, под углом p.aa, 2 на тетиве */
const BOW = ramp('#2e1a0c #5e3a1c #8f5d2c #c08c4c'), SHAFT = ramp('#6e5a34 #b9a273 #e4d9b2'), FLETCH = [hex('#a8402c'), hex('#d8cfae')], ARROWHEAD = ramp('#5a625f #dfe4d6');
function drawArrow(b, x, y, c, s, k = 1) { if (k > 1.6) return bigArrow(b, x, y, c, s, k); const L = 17 * k, at = u => [x + c * u, y + s * u], e = at(L), m = at(L - 3); b.path([x, y, m[0], m[1]], SHAFT[1]); for (const u of [1, 2, 3]) { const q = at(u); b.set(rn(q[0] + s), rn(q[1] - c), FLETCH[0]); b.set(rn(q[0] - s), rn(q[1] + c), FLETCH[1]); } b.path([m[0], m[1], e[0], e[1]], ARROWHEAD[1], 2); return e; }
function drawBow(b, H1, H2, wa, wk, p, setTip) {
  if (wk > 1.6) return bigBow(b, H1, H2, wa, wk, p, setTip);
  const c = Math.cos(wa), s = Math.sin(wa), pt = (u, v) => [H2[0] + (u * c - v * s) * wk, H2[1] + (u * s + v * c) * wk], d = clamp(p.draw || 0, 0, 1), on = p.arrow === 2 || d > .05, bend = d * 3.4;
  const up = [pt(-5.4 - bend, -14.6 + d * 2.2), pt(-2.6 - bend * .8, -13 + d), pt(1.6 - bend * .2, -8), pt(2.4, -3)], dn = [pt(-5.4 - bend, 14.6 - d * 2.2), pt(-2.6 - bend * .8, 13 - d), pt(1.6 - bend * .2, 8), pt(2.4, 3)], S = on && d > .02 ? H1 : pt(-4.4, 0), flat = q => [].concat(...q);
  b.path([up[0][0], up[0][1], S[0], S[1], dn[0][0], dn[0][1]], hex('#a9a68c'));
  for (const q of [up, dn]) { b.path(flat(q), BOW[1], 2); b.path(flat(q.slice(1)), BOW[2]); b.set(rn(q[0][0]), rn(q[0][1]), SHAFT[2]); }
  const g0 = pt(2.2, -3), g1 = pt(2.2, 3); b.path([g0[0], g0[1], g1[0], g1[1]], BOW[0], 2); setTip(pt(4, 0));
  if (on) setTip(drawArrow(b, S[0], S[1], c, s, wk)); else if (p.arrow === 1) { const a = (p.aa ?? -100) * RAD; drawArrow(b, H1[0] - Math.cos(a) * 3, H1[1] - Math.sin(a) * 3, Math.cos(a), Math.sin(a), wk); }
}
/* лук великана: плечи толстые, с обмоткой и роговыми концами; стрела с копьё */
function bigArrow(b, x, y, c, s, k) {
  const L = 19 * k, at = (u, v = 0) => [x + c * u * k - s * v * k, y + s * u * k + c * v * k], m = at(16), f = (...a) => a.flatMap(q => at(q[0], q[1])); b.capsule(x, y, .75 * k, m[0], m[1], .75 * k, SHAFT[0]); b.capsule(x, y - .2 * k, .42 * k, m[0], m[1] - .2 * k, .42 * k, SHAFT[2]);
  for (const v of [-1, 1]) b.poly(f([.4, v * .5], [-.4, v * 2.3], [3.6, v * 2.1], [5, v * .5]), v < 0 ? FLETCH[1] : FLETCH[0]); b.poly(f([14.6, -1.9], [19.4, 0], [14.6, 1.9], [15.6, 0]), ARROWHEAD[0]); b.poly(f([14.6, -1.9], [19.4, 0], [15.6, 0]), ARROWHEAD[1]); return at(19.4);
}
function bigBow(b, H1, H2, wa, wk, p, setTip) {
  const c = Math.cos(wa), s = Math.sin(wa), pt = (u, v) => [H2[0] + (u * c - v * s) * wk, H2[1] + (u * s + v * c) * wk], d = clamp(p.draw || 0, 0, 1), on = p.arrow === 2 || d > .05, bend = d * 3.4, k = wk, t = [BOW[0], BOW[1], BOW[2], BOW[3]];
  const up = [pt(-6 - bend, -15.4 + d * 2.2), pt(-3.2 - bend * .8, -13.4 + d), pt(1.6 - bend * .2, -8), pt(2.2, -2.4)], dn = [pt(-6 - bend, 15.4 - d * 2.2), pt(-3.2 - bend * .8, 13.4 - d), pt(1.6 - bend * .2, 8), pt(2.2, 2.4)], S = on && d > .02 ? H1 : pt(-4.8, 0);
  b.path([up[0][0], up[0][1], S[0], S[1], dn[0][0], dn[0][1]], hex('#d3cfb4'));
  for (const q of [up, dn]) { const w = [.7, 1, 1.35, 1.5]; for (const [e, o, col] of [[.36, 0, t[0]], [0, 0, t[1]], [-.4, -.3, t[2]], [-.85, -.55, t[3]]]) for (let i = 0; i < 3; i++) { const r0 = (w[i] + e) * k, r1 = (w[i + 1] + e) * k; if (r0 > .3) b.capsule(q[i][0], q[i][1] + o * k, r0, q[i + 1][0], q[i + 1][1] + o * k, r1, col); } b.capsule(q[0][0], q[0][1], 1 * k, lerp(q[0][0], q[1][0], .3), lerp(q[0][1], q[1][1], .3), .9 * k, SHAFT[1]); b.ellipse(q[0][0] + .2 * k, q[0][1] - .3 * k, .6 * k, .5 * k, SHAFT[2]); const m = q[2]; b.ellipse(m[0], m[1], 1.7 * k, 1.1 * k, FLETCH[0]); }
  const g0 = pt(2.2, -3), g1 = pt(2.2, 3); b.capsule(g0[0], g0[1], 1.35 * k, g1[0], g1[1], 1.35 * k, BOW[0]); setTip(pt(4, 0));
  if (on) setTip(bigArrow(b, S[0], S[1], c, s, wk)); else if (p.arrow === 1) { const a = (p.aa ?? -100) * RAD; bigArrow(b, H1[0] - Math.cos(a) * 3 * k, H1[1] - Math.sin(a) * 3 * k, Math.cos(a), Math.sin(a), wk); }
}
/* краска одежды: тон по месту на теле, узор привязан к груди и не плывёт */
function clothPaint(t, hx, hy, cx, cy, w, k, back, tw = 0) {
  const r = t.r, tex = t.tex, dy = cy - hy || -1, dx = cx - hx;
  return (x, y) => {
    let X = x + .5, Y = y; if (back) { const q = back(x, y); X = q[0]; Y = q[1]; }
    const v = clamp((Y - hy) / dy, -.6, 1.1), u = (X - hx - dx * v) / w; let i = u < -.48 - tw * .2 ? 0 : u > .4 - tw * .24 ? 2 : 1; if (Y > hy + 2 * k && i) i--;
    const lx = Math.floor(X - cx) + 64, ly = Math.floor(Y - cy) + 64;
    if (t.weave) return t.weave(r, i, lx, ly, u, v);
    if (tex === 'mail') { if ((lx + (ly >> 1 & 1) * 2 & 3) === 0) i = Math.max(0, i - 1); else if ((ly & 1) === 0 && i < 2 && u > 0) i++; }
    else if (tex === 'rag' && hash2(lx >> 1, ly >> 1, 4) > .82) i = Math.max(0, i - 1);
    return r[i];
  };
}
/* плащ: верх сшит с плечами, дальше полотно по узлам */
function drawCape(b, c, A, D, k, L, fl) {
  if (L.mantle) return (typeof L.mantle === 'function' ? L.mantle : drawMantle)(b, c, A, D, k, L, fl);
  const n = c.length, W = (L.capeW || 7) * k, l = [D[0], D[1]], r = [], q = L.cape;
  for (let i = 1; i < n; i++) { const a = c[i - 1], d = c[Math.min(n - 1, i + 1)]; let dx = d.x - a.x, dy = d.y - a.y; const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m; const h = lerp(4.6 * k, W, i / (n - 1)), x = rn(c[i].x), y = rn(c[i].y), f = fl ? fl(x) : 999; l.push(x + dy * h, Math.min(f, y - dx * h)); r.unshift(x - dy * h, Math.min(f, y + dx * h)); }
  r.push(A[0], A[1]); b.poly(l.concat(r), L.fx?.cape ? L.fx.cape(c, k, q) : q[1]);
  const x0 = (A[0] + D[0]) / 2, y0 = (A[1] + D[1]) / 2, fold = (s, t) => { const o = [lerp(x0, s > 0 ? D[0] : A[0], Math.abs(s)), lerp(y0, s > 0 ? D[1] : A[1], Math.abs(s))]; for (let i = 1; i < n; i++) { const e = s > 0 ? [l[i * 2], l[i * 2 + 1]] : [r[(n - 1 - i) * 2], r[(n - 1 - i) * 2 + 1]]; o.push(lerp(c[i].x, e[0], Math.abs(s)), lerp(c[i].y, e[1], Math.abs(s))); } b.path(o, q[t]); };
  fold(.4, 0); fold(-.3, 0); fold(-.8, 2);
  if(L.sewnScarlet){
    /* Стежки идут по узлам ткани и повторяют движение свободного края. */
    const edge=l.slice(-4).concat(r.slice(0,4));
    const tint=L.hemColors||COURT_THREADS.red.colors;
    b.path(edge,tint[0],2); b.path(edge,tint[1]);
    for(let i=1;i<4;i++){const j=i*2;b.set(Math.round(edge[j]),Math.round(edge[j+1]),tint[2]);}
  }
}
/* большой плащ великана: то же полотно по узлам, но подол рваный, складки — клинья, по краю остатки каймы */
function drawMantle(b, c, A, D, k, L, fl) {
  const n = c.length, W = (L.capeW || 7) * k, q = L.cape, F = x => fl ? fl(x) : 999, l = [[D[0], D[1]]], r = [[A[0], A[1]]], mid = [[(A[0] + D[0]) / 2, (A[1] + D[1]) / 2]]; let ex = 0, ey = 1;
  for (let i = 1; i < n; i++) { const a = c[i - 1], d = c[Math.min(n - 1, i + 1)]; let dx = d.x - a.x, dy = d.y - a.y; const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m; const h = lerp(4.6 * k, W, i / (n - 1)), { x, y } = c[i]; l.push([x + dy * h, Math.min(F(x), y - dx * h)]); r.push([x - dy * h, Math.min(F(x), y + dx * h)]); mid.push([x, Math.min(F(x), y)]); ex = dx; ey = dy; }
  const at = (t, i) => { const u = Math.min(n - 1, Math.max(0, i)), j = Math.min(n - 2, u | 0), f = u - j, P = z => [lerp(z[j][0], z[j + 1][0], f), lerp(z[j][1], z[j + 1][1], f)], a = P(t < 0 ? r : l), m = P(mid), s = Math.abs(t); return [lerp(m[0], a[0], s), lerp(m[1], a[1], s)]; };
  const S = L.mantle, N = n - 1, o = [], hem = [], put = p => { o.push(p[0], Math.min(F(p[0]), p[1])); };
  for (let i = 0; i <= N; i++) { put(at(1, i)); if (i > 0 && i < N) put(at(1 - .1 - .12 * hash2(i, 3, S), i + .45)); }
  for (let j = 0; j < 6; j++) { const t = 1 - j / 3, u = t - .17, w = t - 1 / 3, d = (.8 + hash2(j, 7, S) * 2.6) * k, z = (1.2 + hash2(j, 9, S) * 3.4) * k, P = (v, e) => { const h = at(v, N); return [h[0] + ex * e, h[1] + ey * e]; }; put(P(t - .02, d * .7)); put(P(u, d)); hem.push([P(t - .05, d * .7 - 2.6 * k), P(u, d - 2.6 * k), P(u, d - 1.3 * k), P(t - .05, d * .7 - 1.3 * k)]); put(P(w + .05, d * .5)); if (j < 5) put(P(w, -z)); }
  for (let i = N; i >= 0; i--) { if (i < N) put(at(-(1 - .08 - .14 * hash2(i, 5, S)), i + .5)); put(at(-1, i)); }
  b.poly(o, q[1]);
  const lane = (s, w, t, from = 0, to = N) => { const a = [], z = []; for (let i = from; i <= to; i += .5) { const f = i / N, g = w * (.25 + f * .75); a.push(at(s - g, i)); z.unshift(at(s + g, i)); } const m = a.concat(z), v = []; for (const p of m) v.push(p[0], Math.min(F(p[0]) - 1, p[1])); b.poly(v, q[t]); };
  lane(.42, .16, 0); lane(-.5, .14, 0, 1); lane(-.06, .12, 2, 1); lane(.84, .08, 2, 1.5);
  if (L.trimC) for (const h of hem) b.poly(h.flatMap(p => [p[0], Math.min(F(p[0]) - 1, p[1])]), L.trimC);
}
/* гребень: толстая прядь, сужается к концу */
function drawPlume(b, q, r) {
  const n = q.length, w = i => 2.7 - i * .34; for (let i = 1; i < n; i++) b.capsule(q[i - 1].x, q[i - 1].y, w(i - 1), q[i].x, q[i].y, w(i), r[0]);
  for (let i = 1; i < n; i++) b.capsule(q[i - 1].x - .3, q[i - 1].y - .7, 1.7 - i * .2, q[i].x - .3, q[i].y - .7, 1.5 - i * .2, r[1]);
  b.path([q[0].x, q[0].y - 2, q[1].x, q[1].y - 2, q[2].x, q[2].y - 2], r[2]);
}
/* прядь волос, бороды, ремня или лоскута: сужается к концу, сверху по ней идёт свет */
function drawTail(b, q, t, k, near) {
  if (t.paint) return t.paint(b, q, t, k, near); if (t.links) return drawLinks(b, q, t.c, k); if (t.flag) return drawFlag(b, q, t, k);
  const n = q.length - 1, w0 = t.w[0] * k, w1 = t.w[1] * k, r = t.c, W = i => lerp(w0, w1, i / n);
  for (let i = 1; i <= n; i++) b.capsule(q[i - 1].x, q[i - 1].y, W(i - 1), q[i].x, q[i].y, W(i), r[1]);
  if (r[0] !== undefined && w0 > 1) for (let i = 1; i <= n; i++) b.capsule(q[i - 1].x - W(i - 1) * .5, q[i - 1].y + .3, W(i - 1) * .42, q[i].x - W(i) * .5, q[i].y + .3, W(i) * .42, r[0]);
  if (r[2] !== undefined) for (let i = 1; i < n; i++) b.line(q[i - 1].x + W(i - 1) * .3, q[i - 1].y, q[i].x + W(i) * .3, q[i].y, r[2]);
  if (t.end) t.end(b, q[n], q[n - 1], k);
}
/* полотнище на поясе: ровная ткань с каймой и знаком, низ оборван */
function drawFlag(b, q, t, k) {
  const n = q.length - 1, r = t.c, L = [], R = [], W = i => lerp(t.w[0], t.w[1], i / n) * k; for (let i = 0; i <= n; i++) { const a = q[Math.max(0, i - 1)], d = q[Math.min(n, i + 1)], m = Math.hypot(d.x - a.x, d.y - a.y) || 1, X = -(d.y - a.y) / m, Y = (d.x - a.x) / m; L.push([q[i].x + X * W(i), q[i].y + Y * W(i)]); R.push([q[i].x - X * W(i), q[i].y - Y * W(i)]); }
  const e = q[n], d = q[n - 1], m = Math.hypot(e.x - d.x, e.y - d.y) || 1, ux = (e.x - d.x) / m, uy = (e.y - d.y) / m, end = [], N = 5; for (let i = 0; i <= N; i++) { const f = i / N, z = (i & 1 ? 2.4 : .4) * k * (t.rag ?? 1); end.push(lerp(L[n][0], R[n][0], f) + ux * z, lerp(L[n][1], R[n][1], f) + uy * z); }
  b.poly([...L.flat(), ...end, ...R.reverse().flat()], r[1]); R.reverse(); const at = (i, f) => [lerp(L[i][0], R[i][0], f), lerp(L[i][1], R[i][1], f)], run = (f, c, w = 1) => { const o = []; for (let i = 0; i <= n; i++) o.push(...at(i, f)); b.path(o, c, w); };
  { const a = [], z = []; for (let i = 0; i <= n; i++) { a.push(...at(i, 0)); z.unshift(...at(i, .3)); } b.poly([...z, ...a], r[2]); } run(.62, r[0]); if (t.trim) { run(.1, t.trim[1]); run(.9, t.trim[0]); } if (t.sign) t.sign(b, (i, f) => { const j = Math.min(n - 1, i | 0), g = i - j, A = at(j, f), B = at(j + 1, f); return [lerp(A[0], B[0], g), lerp(A[1], B[1], g)]; }, t.trim);
}
/* тяжёлая цепь: кольца плашмя и ребром через одно */
function drawLinks(b, q, r, k) {
  for (let i = 1; i < q.length; i++) { const A = q[i - 1], B = q[i], a = Math.atan2(B.y - A.y, B.x - A.x), c = Math.cos(a), s = Math.sin(a), m = [(A.x + B.x) / 2, (A.y + B.y) / 2], l = Math.hypot(B.x - A.x, B.y - A.y) * .62; if (i & 1) { b.capsule(m[0] - c * l * .5, m[1] - s * l * .5, k * .95, m[0] + c * l * .5, m[1] + s * l * .5, k * .95, r[0]); b.capsule(m[0] - c * l * .5 + .3, m[1] - s * l * .5 - .5, k * .55, m[0] + c * l * .5 + .3, m[1] + s * l * .5 - .5, k * .55, r[1]); b.capsule(m[0] - c * l * .3, m[1] - s * l * .3, k * .3, m[0] + c * l * .3, m[1] + s * l * .3, k * .3, r[0]); b.set(rn(m[0] - c * l * .4), rn(m[1] - k * .8), r[2]); } else { b.capsule(m[0] - c * l * .6, m[1] - s * l * .6, k * .42, m[0] + c * l * .6, m[1] + s * l * .6, k * .42, r[1]); b.set(rn(m[0]), rn(m[1] - .5), r[2]); } }
}
/* между расчётом ткани и рисованием тело успело сместиться: первое звено встаёт к шву, остальные тянутся за ним, не растягиваясь */
const attach = (c, a) => hangFrom(c, a).map(q => ({ x: rn(q.x), y: rn(q.y) }));
function hangFrom(c, a) { const o = [{ x: a[0], y: a[1] }], dx = a[0] - c[0].x, dy = a[1] - c[0].y, n = c.length - 1; for (let i = 1; i <= n; i++) { const k = (1 - i / n) ** 1.4, l = Math.hypot(c[i].x - c[i - 1].x, c[i].y - c[i - 1].y), q = o[i - 1]; let x = c[i].x + dx * k - q.x, y = c[i].y + dy * k - q.y; const d = Math.hypot(x, y) || 1, m = d > l ? l / d : 1; o.push({ x: q.x + x * m, y: q.y + y * m }); } return o; }
