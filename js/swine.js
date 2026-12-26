'use strict';
/* Вепри: лесной и Сэхримнир. Свой четвероногий скелет, как у варга, только тяжелее спереди: горб лопаток, щетина дыбом,
   короткие ноги и голова клином. Глаза такие же, как у героя; у великана — вдвое крупнее. */

const SWINE = {
  wood: { k: 1, far: ramp('#17110e #2a1f19'), fur: ramp('#2a1d16 #4a3427 #6e513a #977454'), mane: ramp('#120d0b #241a15 #3d2c21'), skin: ramp('#5a3a31 #8a5d4c #b98570'), eye: hex('#ffe27a') },
  dusk: { k: 2.35, big: true, far: ramp('#120f12 #221c20'), fur: ramp('#1d1719 #372a2a #58433c #83664f #ac8c68'), mane: ramp('#0d0a0c #1f181b #3a2c2b #6d5140'), skin: ramp('#3f2a2a #6e4a43 #9c6f5e #c79a80'), eye: hex('#ffd98a') },
};
SWINE.ember = { ...SWINE.dusk, fur: ramp('#120c0b #241715 #3d2620 #5e3a2a #8a5a3a'), mane: ramp('#4a120a #c23a10 #f5821f #ffc24a'), eye: hex('#fff1b8'), hot: 1 };
for (const n in SWINE) LIT.add(SWINE[n].eye);
{
  const L = SWINE.wood, f = L.fur, pal = { ...HEADPAL, 1: f[0], 2: f[1], 3: f[2], 4: f[3], n: L.skin[1], N: L.skin[2], m: L.skin[0], y: L.eye, t: hex('#efe8cd') };
  _heads.swinewood = Buf.art([
    '...1111...............',
    '..112222111...........',
    '.1122222222211........',
    '11222222222222211.....',
    '112222233333322221....',
    '112222kkkkk333333222..',
    '112222kkyykk3333333.NN',
    '1122222kyykkk33333nNNN',
    '.112222kkkkk333333nNkN',
    '.111222222333k3333nNNN',
    '..1112222233333333mnkN',
    '...11122222333333mmnn.',
    '....1111kkkkkkkkkkk...',
  ], pal);
  _heads.jawwood = Buf.art(['.kktktktktkk..', '1222233333322.', '.1122222222...', '...11111......'], pal);
  _heads.tuskwood = Buf.art(['...t', '..tt', '..tt', '.ttt', 'tttk', 'ttk.'], pal); THIN.add('swinewood'); LIDS.swinewood = [f[1], HEADPAL.k];
}
/* голова великого вепря: клин из ровных пятен, шрамы, кольцо в носу, руна на лбу */
function swineHead(n) {
  const L = SWINE[n], f = L.fur, s = L.skin, b = new Buf(70, 50), K = HEADPAL.k, hot = L.hot, g = BLAZE;
  b.poly([5, 20, 11, 9, 23, 4, 34, 7, 44, 15, 57, 20, 65, 23, 67, 35, 62, 41, 47, 43, 28, 47, 13, 43, 5, 33], f[1]); b.poly([5, 20, 11, 9, 16, 7, 12, 20, 14, 33, 26, 46, 13, 43, 5, 33], f[0]);
  /* лоб и переносье на свету */
  b.poly([15, 8, 23, 4, 34, 7, 44, 15, 57, 20, 64, 22, 62, 25, 48, 22, 38, 16, 27, 12, 17, 13], f[3]); b.poly([14, 14, 27, 12, 38, 16, 48, 22, 62, 25, 60, 30, 46, 29, 38, 26, 26, 22, 14, 24], f[2]); b.path([18, 6, 24, 4, 34, 7, 44, 15, 57, 20], f[4]);
  /* щека: длинная жёсткая шерсть */
  for (const [x, y, l] of [[10, 34, 9], [15, 37, 10], [21, 39, 9], [27, 39, 8]]) b.poly([x - 3, y - 3, x + 3, y - 2, x - 1, y + l], f[x < 14 ? 1 : 2]); for (const [x, y, l] of [[13, 34, 7], [19, 37, 7], [25, 38, 6]]) b.poly([x - 1, y - 2, x + 2, y - 2, x, y + l], f[3]);
  /* рыло: голая кожа, складки, пятак */
  b.poly([42, 23, 56, 24, 60, 30, 60, 39, 48, 41, 41, 36], s[1]); b.poly([44, 24, 56, 24, 60, 29, 50, 30, 44, 29], s[2]); for (const x of [44, 48, 52]) b.path([x, 23, x + 2, 28, x + 1, 32], s[0]);
  b.poly([57, 20, 65, 21, 69, 26, 69, 35, 65, 41, 58, 40, 56, 31], K); b.poly([58, 21, 64, 22, 68, 26, 68, 34, 64, 40, 59, 39, 57, 31], s[2]); b.poly([59, 21.6, 64, 22, 67, 25, 62, 26], s[3]); b.rect(61, 28, 2, 4, K); b.rect(65, 29, 2, 4, K); b.path([58, 36, 63, 38], s[0]);
  /* глаза под тяжёлым надбровьем */
  gaze(b, 21, 21, L.eye); gaze(b, 36, 21, L.eye); b.poly([15, 15, 28, 17, 29, 21, 27, 20, 16, 18.6], f[0]); b.poly([42, 15, 32, 17, 31, 21, 33, 20, 43, 18.6], f[0]);
  /* шрам через щёку, руна вечера на лбу */
  b.path([27, 30, 33, 35, 36, 40], s[0], 2); b.path([28, 30, 34, 35], s[2]); b.path([28, 7, 27, 12, 31, 10, 30, 15], hot ? g[1] : s[0], 2); b.path([28, 7, 27, 12, 31, 10, 30, 15], hot ? g[4] : hex('#c9a86a'));
  if (hot) { for (const c of [[12, 26, 17, 31, 15, 37], [44, 17, 47, 21, 51, 22], [31, 38, 38, 39, 42, 43]]) { b.path(c, g[1], 2); b.path(c, g[3]); } }
  b.poly([22, 43, 42, 40, 58, 40, 57, 43, 40, 44, 24, 47], K); _heads['swine' + n] = b; THIN.add('swine' + n);
  /* нижняя челюсть с зубами и клык с золотым кольцом */
  const j = new Buf(44, 17); j.poly([2, 3, 40, 2, 43, 6, 38, 11, 20, 15, 6, 13], f[0]); j.poly([4, 5, 40, 4, 42, 6, 37, 9, 20, 12, 7, 10], f[2]); j.poly([22, 5, 40, 4, 42, 6, 37, 8, 24, 9], s[1]); for (let x = 8; x < 36; x += 5) j.poly([x, 5, x + 3, 5, x + 1.5, 1], hex('#d8cfa8')); if (hot) j.rect(6, 4, 30, 1, g[2]); _heads['jaw' + n] = j;
  const t = new Buf(26, 34); horned(t, [[5, 30], [13, 27], [18, 18], [16, 7], [11, 2]], 4.4, .8, ramp('#6b5f45 #b7a77e #e3d8b2 #fbf6de')); t.poly([10, 23, 14, 21, 21, 25, 18, 29], K); t.poly([10.6, 23.4, 14, 21.8, 20, 25, 17.4, 28], hex('#b58a34')); t.path([13, 22, 19, 25], hex('#fff0b4')); _heads['tusk' + n] = t;
}
swineHead('dusk'); swineHead('ember');
/* повёрнутая деталь с запасом: у великана шаг мельче */
const _bits = new Map(), partAt = (name, deg) => { const s = headSprite(name), st = s.w > 20 ? 2 : 4, a = rn(deg / st) * st, key = name + a; let o = _bits.get(key); if (!o) { o = a ? shearSpin(s, a, true) : s; _bits.set(key, o); } return o; };

/* шаг, рысь и галоп: ноги короткие, корпус качается, как бочка */
const cycBoar = (v, k = 1) => clamp(13 + Math.abs(v) / k * .36, 18, 60) * k;
function boarGait(p, ph, v, k = 1) {
  v = Math.abs(v) / k; const g = clamp((v - 62) / 30, 0, 1), d = lerp(.56, .32, g), a = Math.min(10, d * cycBoar(v) / 2), lift = lerp(3.4, 6.6, g), u = ph / TAU, w = clamp(v / 26, 0, 1), c = q => Math.cos((u - q) * TAU);
  [['h1', 0, 0], ['h2', .5, .09], ['f1', .5, .47], ['f2', 0, .56]].forEach(([n, t, l], i) => { const f = footAt(u - lerp(t, l, g), d, a * w, lift * w, g * .7); p[n + 'x'] += f[0] + (i < 2 ? -g : g * 2); p[n + 'y'] += f[1]; p[n + 'p'] += f[2]; });
  const bob = Math.cos((u - .13) * TAU * 2) * .8; p.arch += g * c(.93) * .7; p.px += g * c(.93) * 2.2; p.cx -= g * c(.93) * 1.2; p.py += lerp(c(.12) * .3 + bob, c(.17) * 2.2 - .4, g) * w; p.cy += lerp(bob, c(.62) * 2.4 - .5, g) * w; p.na += (-c(.5) * 7 * g + bob * 1.6 * (1 - g)) * w; p.hd += c(.5) * 4 * g; p.tl += (g * 34 + c(.4) * 8) * w; p.stepping = true; return p;
}
const VTAIL = { rest: [58, 34, 20, 10], k: [.3, .24, .19, .15], air: .5, lead: .45, bend: .6, lo: -.9, hi: 1.5 };
/* голова не уходит под землю: шея сама поднимает её настолько, насколько рыло или щека опустились бы ниже */
const SNOUT = { wood: [[15, 5], [8, 8], [-2, 8]], dusk: [[17, 8], [9, 12], [-3, 10]] };
const headLow = (hd, k) => { const a = hd * RAD, s = Math.sin(a), c = Math.cos(a); let m = -99; for (const [u, v] of k > 1.6 ? SNOUT.dusk : SNOUT.wood) m = Math.max(m, u * s + v * c); return m * k; };
const boarPhase = (p, k) => { if (k > 1.6) return [0, 0]; const a = (10 + p.na) * RAD, l = (8.4 + p.nl) * k, x = (7 + p.cx + 5) * k + Math.cos(a) * l, y = Math.min((-18 + p.cy - 1) * k + Math.sin(a) * l, -1 - headLow(p.hd, k)); return [rn(x) - x, rn(y) - y]; };
function drawBoar(b, X, Y, p, look, sim) {
  if (SWINE[look].solid) return drawSehr(b, X, Y, p, look, sim); /* великий вепрь — цельным телом */
  const L = SWINE[look], k = L.k, F = L.fur, big = L.big, hot = L.hot, rot = p.rot || 0, cs = Math.cos(rot * RAD), sn = Math.sin(rot * RAD), oy = Y - 13 * k, J = rot ? (x, y) => [X + (x - X) * cs - (y - oy) * sn, oy + (x - X) * sn + (y - oy) * cs] : (x, y) => [x, y];
  const hx = X + qz((-13 + p.px) * k), hy = Y + qz((-14.4 + p.py) * k), cx = X + qz((7 + p.cx) * k), cy = Y + qz((-18 + p.cy) * k), mx = (hx + cx) / 2, my = (hy + cy) / 2 + (1 - p.arch * 2.6) * k, sub = p.sub || 0, top = F.length - 1;
  const leg = (n, back, far) => {
    const jx = back ? hx - 1 * k + (far ? 3 * k : 0) : cx - 1.4 * k + (far ? 3.4 * k : 0), jy = back ? hy + 1.6 * k : cy + 5 * k, x0 = (back ? -14 + (far ? 4 : 0) : 5.6 + (far ? 4.6 : 0)) * k, pt = p[n + 'p'], l1 = (back ? 7 : 6.6) * k, l2 = (back ? 6.4 : 5.8) * k, m = (back ? 3.6 : 3) * k, al = back ? .34 + pt * .55 : .08 + pt * .7;
    let fx = X + x0 + p[n + 'x'] * k + sub, fy = Y - 1 + p[n + 'y'] * k; if (p.tread && p[n + 'y'] > -1) fy += p.tread(fx - X); const ox = -Math.sin(al) * m, ay = -Math.cos(al) * m, R = (l1 + l2) * .985, dy = fy + ay - jy, h = Math.sqrt(Math.max(1, R * R - dy * dy)); fx = qz(clamp(fx + ox, jx - h, jx + h) - ox); fy = rn(fy);
    const kx = fx + ox, ky = fy + ay, e = bones(jx, jy, kx, ky, l1, l2, back ? -1 : 1, (back ? 3.6 : 2.6) * k), A = J(jx, jy), E = J(qz(e[0]), qz(e[1])), Q = J(qz(kx), qz(ky)), Z = J(fx, fy), c = far ? L.far[0] : F[1], q = far ? L.far[1] : F[2];
    const W = (back ? [5.8, 3.4, 2.9, 1.7] : [4.8, 3.1, 2.6, 1.7]).map(v => v * k); if (!far) { b.capsule(A[0], A[1], W[0] + .8, E[0], E[1], W[1] + 1, overShade); b.capsule(E[0], E[1], W[2] + 1, Q[0], Q[1], W[3] + .8, overShade); }
    b.capsule(A[0], A[1], W[0], E[0], E[1], W[1], c); b.capsule(E[0], E[1], W[2], Q[0], Q[1], W[3], c); b.capsule(Q[0], Q[1], 1.6 * k, Z[0], Z[1] - 1 * k, 1.4 * k, far ? L.far[0] : F[0]);
    if (!far) { b.capsule(A[0] + .5 * k, A[1] - 1 * k, W[0] - 2.2 * k, E[0] + .6 * k, E[1], W[1] - 1.6 * k, q); b.capsule(E[0] + .5 * k, E[1], .9 * k, Q[0] + .4 * k, Q[1], .7 * k, q); if (big) for (let i = 0; i < 4; i++) { const f = i / 4, u = lerp(A[0], E[0], f), v = lerp(A[1], E[1], f); b.poly([u - W[0] * .7, v - 1 * k, u - W[0] * .1, v, u - W[0] * .7, v + 3.4 * k], F[0]); } }
    /* копыто: две половинки */
    if (Math.abs(rot) > 60) b.ellipse(Z[0], Z[1], 1.9 * k, 1.6 * k, hex('#1a1412')); else { const w = rn(4.4 * k), hh = rn(2.4 * k), x = rn(Z[0] - 1.6 * k), y = rn(Z[1]) + 1 - hh; b.poly([x + .8 * k, y, x + w - 1 * k, y, x + w, y + hh, x, y + hh], far ? hex('#141010') : hex('#2b211d')); if (!far) { b.rect(x + 1, y + hh - 1, w - 2, 1, hex('#54433a')); b.rect(x + rn(w * .55), y + rn(hh * .4), 1, rn(hh * .6), hex('#0f0b0a')); if (hot) b.rect(x, y - 1, w, 1, BLAZE[2]); } }
    return Z;
  };
  const Z = [leg('h2', true, true), leg('f2', false, true)];
  /* хвост с кисточкой */
  const root = J(hx - 6 * k, hy - 3 * k); if (sim && sim.tail) { const q = attach(sim.tail, root), n = q.length - 1; for (let i = 1; i <= n; i++) b.capsule(q[i - 1].x, q[i - 1].y, lerp(1.5, .9, i / n) * k, q[i].x, q[i].y, lerp(1.5, .9, i / n) * k, F[1]); const e = q[n], d = q[n - 1]; b.capsule(e.x, e.y, 1.7 * k, e.x + (e.x - d.x) * .7, e.y + (e.y - d.y) * .7, .5 * k, L.mane[hot ? 2 : 1]); }
  /* туша: бочка, утолщённая к лопаткам; тон считается поперёк хребта */
  const RD = t => lerp(lerp(6.8, 7.2, smooth(clamp(t * 2, 0, 1))), 10, smooth(clamp(t * 2 - 1, 0, 1))) * k, ys = t => { const u = 1 - t; return u * u * hy + 2 * u * t * (2 * my - (hy + cy) / 2) + t * t * cy; }, back = rot ? (x, y) => { const u = x + .5 - X, v = y + .5 - oy; return [X + u * cs + v * sn, oy - u * sn + v * cs]; } : (x, y) => [x + .5, y + .5];
  const flank = (t, w) => { /* бок, срезанный до рёбер: его ели каждый вечер */
    if (t < .16 || t > .72) return 0; const e = Math.hypot((t - .44) / .3, (w - .16) / .62) + (vnoise(t * 14, w * 4, 5) - .5) * .3; if (e > 1) return 0; if (e > .86) return L.skin[0]; const s = ((t * 7.4 + w * w * .5 + 10) % 1 + 1) % 1; if (hot) return s < .4 ? (s < .1 ? hex('#d8cfa8') : hex('#8f8560')) : BLAZE[clamp(Math.floor(2.6 + Math.sin(G.t * 5 + t * 9) * .9 - Math.abs(w) * 1.6), 0, 4)]; return s < .42 ? (s < .12 ? hex('#e3d8b2') : s < .3 ? hex('#b7a77e') : hex('#7d6f50')) : s > .84 ? hex('#2a1315') : hex('#54201f'); };
  const paint = (x, y) => { const [u, v] = back(x, y), t = clamp((u - hx) / (cx - hx || 1), -.4, 1.5), c = clamp(t, 0, 1), r = RD(c), w = (v - ys(c)) / r, z = big ? 3 : 2, j = hash2(Math.floor((u - X) / z), 3, 5) * .3; if (big) { const f = flank(t, w); if (f) return f; const n = vnoise((u - X) / 3.2, (v - Y) / 9, 11); return w < -.62 + j ? L.mane[hot ? 0 : 1] : w < -.18 + j * .7 ? F[n > .62 ? 3 : 2] : w < .42 + j * .5 ? F[n > .7 ? 2 : 1] : t > .8 && w < .74 ? F[1] : F[0]; } return w < -.56 + j ? L.mane[1] : w < -.02 + j * .5 ? F[2] : w < .44 ? F[1] : F[0]; };
  { const P = [], n = 9; for (let i = 0; i <= n; i++) { const t = i / n; P.push([lerp(hx, cx, t), ys(t), RD(t)]); } for (let i = 0; i < n; i++) { const A = J(P[i][0], P[i][1]), B = J(P[i + 1][0], P[i + 1][1]); b.capsule(A[0], A[1], P[i][2], B[0], B[1], P[i + 1][2], paint); } }
  const na = (10 + p.na) * RAD, nx = cx + 5 * k, ny = cy - 1 * k, nl = (8.4 + p.nl) * k, gx = nx + Math.cos(na) * nl, gy = rot ? ny + Math.sin(na) * nl : Math.min(ny + Math.sin(na) * nl, Y - 1 - headLow(p.hd, k)), N = J(nx, ny), G0 = J(gx, gy), hd = p.hd + rot, ha = hd * RAD, hc = Math.cos(ha), hs = Math.sin(ha), at = (u, v) => [G0[0] + (u * hc - v * hs) * k, G0[1] + (u * hs + v * hc) * k];
  /* в спине обломки копий: каждый охотник оставлял своё */
  const lag = p.lag || 0; if (big) for (const [t, a, l, c] of [[.22, -128, 17, 0], [.46, -104, 21, 1], [.7, -118, 15, 0]]) { const r = RD(t), x = lerp(hx, cx, t), y = ys(t) - r * .8, w = (a - lag * 1.4 + Math.sin(G.t * 1.9 + t * 9) * 1.4) * RAD, A = J(x, y), B = J(x + Math.cos(w) * l * k, y + Math.sin(w) * l * k), m = J(x + Math.cos(w) * l * k * .6, y + Math.sin(w) * l * k * .6); b.capsule(A[0], A[1], .8 * k, B[0], B[1], .7 * k, HEADPAL.k); b.capsule(A[0], A[1], .5 * k, B[0], B[1], .45 * k, hex('#6b4d31')); b.path([A[0], A[1] - 1, B[0], B[1] - 1], hex('#a9875a')); if (c) { b.poly([m[0], m[1], m[0] - 6 * k, m[1] + (2 + Math.sin(G.t * 4) * 1.2) * k, m[0] - 5 * k, m[1] + (5 + Math.sin(G.t * 4 + 1) * 1.2) * k, m[0] - 1.4 * k, m[1] + 4 * k], hex('#6b2420')); b.poly([m[0], m[1], m[0] - 6 * k, m[1] + (2 + Math.sin(G.t * 4) * 1.2) * k, m[0] - 5.4 * k, m[1] + (3.4 + Math.sin(G.t * 4) * 1.2) * k, m[0] - 1 * k, m[1] + 2 * k], hex('#a23a2e')); } else b.poly([B[0] - 1 * k, B[1] + .6 * k, B[0] - .2 * k, B[1] - 2.4 * k, B[0] + 1 * k, B[1] - .2 * k], hex('#c9ab7a')); }
  /* гребень щетины: от крестца до лба, выше всего на лопатках */
  const tuft = (x, y, h, i, c, w = 2.4) => { const s = (-2.2 - lag * .55 + Math.sin(G.t * 2.3 + i * 1.9) * .5 + p.hk * 1.8) * k, A = J(x - w * k, y + 2.6 * k), B = J(x + s, y - (h + p.hk * 2.6) * k), C = J(x + w * 1.05 * k, y + 2.6 * k); b.poly([...A, ...B, ...C], c); };
  if (hot) { const list = [], q = (x, y, l, i) => { const o = []; for (let m = 0; m < 5; m++) { const v = J(x - (1.4 + lag * .6) * m * k + Math.sin(G.t * 6 + i + m) * m * .3 * k, y - m * l * .25 * k); o.push({ x: v[0], y: v[1] }); } list.push({ q: o, w: 3.2 * k, seed: i * 1.3 }); }; for (let i = 0; i < 8; i++) { const t = .12 + i * .125, c = Math.min(1, t); q(lerp(hx, cx, t), ys(c) - RD(c) * .78, 8 + i * .9 + p.hk * 3, i); } q(gx - 5 * k, gy - 6 * k, 11 + p.hk * 3, 9); fire(b, list, 8); }
  else { const n = big ? 11 : 9; for (let r = 0; r < 2; r++) for (let i = r; i < n; i += 1) { const t = .06 + i * (1.02 / n), c = Math.min(1, t), x = lerp(hx, cx, t) + r * .8 * k; tuft(x, ys(c) - RD(c) + (1 + r * 1.4) * k, 1.2 + smooth(t) * 4.2 - r * 1.6, i + r * 5, L.mane[big ? (r ? 2 + (i & 1) : i & 1) : r ? 2 : i & 1]); } }
  Z.push(leg('h1', true, false), leg('f1', false, false));
  /* шея — продолжение горба */
  b.capsule(N[0], N[1], 9 * k, G0[0] - 1 * k, G0[1], 6 * k, (x, y) => { const [u, v] = back(x, y), dx = gx - nx, dy = gy - ny, l = Math.hypot(dx, dy) || 1, w = (-(u - nx) * dy + (v - ny) * dx) / l / k, j = hash2(Math.floor((u - X) / (big ? 3 : 2)), 8, 5) * 2; return w < -4 + j ? L.mane[hot ? 0 : 1] : w < 0 + j * .6 ? F[2] : w > 5 ? F[0] : F[1]; });
  if (!hot) for (let i = 0; i < (big ? 6 : 4); i++) { const n = big ? 6 : 4, t = i / n, x = lerp(nx - 4 * k, gx - 1 * k, t), y = lerp(ny - 8 * k, gy - 6 * k, t); tuft(x, y, 5.4 - t * 2.4, i + 9, L.mane[i & 1 ? 1 : 2]); }
  for (const [u, v, l, i] of [[1, 8.4, 5, 0], [4.6, 7.4, 5.4, 1], [8, 5.4, 4, 2]]) { const s = Math.sin(G.t * 2.1 + i) * .4 - lag * .4, A = J(nx + (u - 2.2) * k, ny + v * k), B = J(nx + (u - 1.6 + s) * k, ny + (v + l) * k), C = J(nx + (u + 2.6) * k, ny + (v - 1) * k); b.poly([...A, ...B, ...C], F[i & 1 ? 2 : 1]); }
  /* уши, пасть, голова, клыки */
  const ear = (u, v, c, d, tag) => { const a = -(2.1 + p.ear * .95), q = (r, w) => at(u + Math.cos(a) * r - Math.sin(a) * w, v + Math.sin(a) * r + Math.cos(a) * w); b.poly([...q(-1, -2.4), ...q(4, -2.6), ...q(7.4, .4), ...q(3.6, 2.2), ...q(-1, 2.4)], c); b.poly([...q(.4, -1.2), ...q(4.6, .2), ...q(.4, 1.4)], d); if (tag) { const t = q(4.4, 1.6); b.ellipse(t[0], t[1], 1 * k, 1 * k, hex('#e6c566')); b.ellipse(t[0], t[1], .5 * k, .5 * k, c); } };
  ear(1, -5.4, L.mane[hot ? 0 : 1], L.mane[0]);
  const jaw = clamp(p.jaw, 0, 1) * 26, hinge = at(-4, 4.6), ja = (hd + jaw) * RAD, jc = Math.cos(ja), js = Math.sin(ja), jat = (u, v) => [hinge[0] + (u * jc - v * js) * k, hinge[1] + (u * js + v * jc) * k]; if (jaw > 4) { const e = at(11, 5), l = jat(14, -1), m = jat(10, -.6); b.poly([...hinge, ...e, ...l], hot ? BLAZE[1] : hex('#4a1518')); b.capsule(...jat(4, -.4), 1.1 * k, m[0], m[1], 1.2 * k, hot ? BLAZE[3] : hex('#a8443c')); }
  { const s = partAt('jaw' + look, hd + jaw), q = jat(big ? 8.6 : 7, .9); b.blit(s, q[0] - s.w / 2, q[1] - s.h / 2); }
  const H = headAt('swine' + look, hd, 0, p.lid, p.face), hq = at(4.4, .4), x0 = rn(hq[0] - H.ox), y0 = rn(hq[1] - H.oy); b.blit(H.b, x0, y0); { const s = partAt('tusk' + look, hd + jaw), q = jat(big ? 13.4 : 13, big ? -5.4 : -2.4); b.blit(s, q[0] - s.w / 2, q[1] - s.h / 2); }
  ear(-4.6, -5.2, F[1], L.skin[0], big);
  const eyes = []; if (p.lid >= .3) for (let i = 0; i < H.eyes.length; i += 2) if (litEye(b.get(x0 + H.eyes[i], y0 + H.eyes[i + 1]))) eyes.push(x0 + H.eyes[i], y0 + H.eyes[i + 1]);
  return { eyes, head: G0, tip: at(16, -3), nose: at(17, 1), root, feet: Z, body: J(mx, my), chest: J(cx, cy), hip: J(hx, hy) };
}
/* живой вепрь для показа и проб */
class Hog {
  constructor(look) { const k = SWINE[look].k; Object.assign(this, { look, k, ox: rn(58 * k), oy: rn(54 * k) }); this.buf = new Buf(rn(112 * k), rn(60 * k)); this.cv = document.createElement('canvas'); this.tail = new Chain(2.4 * k, { ...VTAIL }); this.root = [this.ox - 19 * k, this.oy - 17 * k]; this.eyes = []; }
  act(p, dt) { const X = 1000, Y = ground(1000); this.tail.step(X + this.root[0] - this.ox, Y + this.root[1] - this.oy, 1, 0, dt); const m = drawBoar(this.buf.clear(), this.ox, this.oy, p, this.look, { tail: this.tail.p.map(q => ({ x: q.x - X + this.ox, y: q.y - Y + this.oy })) }); Object.assign(this, { root: m.root, eyes: m.eyes, head: m.head }); this.buf.outline(EDGE); this.buf.canvas(this.cv); }
}
