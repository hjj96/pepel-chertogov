'use strict';
/* Торгрим, ярл под холмом. Мёртвый вождь в позолоченном шлеме-личине: та же кукла, что и герой, вдвое крупнее.
   Здесь облик; бой — в файле jarl.js. */
const JR = { i: ramp('#15191d #262d32 #3f4a50 #64737a #93a3a5 #cbd5cf'), g: ramp('#3b2610 #74501d #b58a34 #e6c566 #fff0b4'), r: ramp('#3f0d10 #8a1f20 #d04a35'), c: ramp('#120d1c #241a35 #3a2b52 #594573'), b: ramp('#6b6f68 #9fa399 #d0d2c4 #f2f1e2'), l: ramp('#17120f #2b221c #45382d #66543f'), f: ramp('#3b3d42 #63656a #92938f #c1c0b4') };
const EYE_JARL = hex('#d9f1ff'); LIT.add(EYE_JARL);
/* могильный огонь: тот же, что синие огни на курганах */
const GRAVE = ramp('#0d2f4a #1f6a94 #4fb4cf #a8ecec #f2ffff');
{
  const b = new Buf(48, 56), { i, g, r } = JR, K = HEADPAL.k;
  /* назатыльник и купол */
  b.poly([4, 26, 10, 24, 14, 40, 12, 49, 5, 46, 2, 36], i[1]); b.path([5, 30, 6, 44], i[2]); b.path([9, 28, 10, 46], i[2]);
  b.poly([5, 27, 7, 16, 14, 9, 25, 7, 35, 11, 41, 19, 42, 27], i[3]); b.poly([5, 27, 7, 16, 14, 9, 19, 8, 13, 18, 12, 27], i[1]); b.poly([28, 8, 35, 11, 41, 19, 42, 27, 35, 27, 34, 17], i[4]);
  /* рельефные пластины на куполе: всадник и волк прочерчены двумя штрихами */
  for (const [x, y, w] of [[10, 17, 7], [20, 16, 7], [32, 17, 6]]) { b.rect(x, y, w, 7, i[x > 30 ? 3 : 2]); b.rect(x, y, w, 1, g[1]); b.rect(x, y + 6, w, 1, g[1]); b.path([x + 1, y + 4, x + 3, y + 2, x + w - 2, y + 4], g[2]); }
  /* гребень-змей от затылка до бровей, на лбу его голова */
  b.poly([3, 25, 5, 13, 13, 5, 26, 2, 34, 5, 33, 9, 25, 6.6, 15, 9.6, 8, 16, 6, 26], K); b.poly([4, 24, 6, 14, 13.6, 6.4, 25.6, 3.2, 33, 5.6, 32, 8, 25, 5.6, 14.6, 8.6, 7.4, 16, 5.6, 24], g[2]); b.path([7, 13, 14, 6.6, 25, 3.6, 32, 6], g[3]); for (let j = 0; j < 7; j++) { const u = j / 6, x = lerp(6.4, 29, u), y = 16.6 - Math.sin(Math.min(1, u * 1.25) * Math.PI / 2) * 12; b.set(rn(x), rn(y + 1), g[0]); }
  b.poly([28, 4, 35, 4, 39, 10, 36, 14, 30, 12], K); b.poly([29, 5, 34.6, 5, 38, 10, 35.6, 12.8, 31, 11], g[3]); b.set(33, 7, r[2]); b.set(34, 7, r[2]); b.path([35, 11, 37, 9], g[0]);
  /* лицо под личиной: тёмная глубина */
  b.poly([12, 27, 41, 27, 40, 42, 35, 51, 20, 51, 13, 43], i[0]);
  /* глаза и золотые брови: в них гранаты, на концах вепри */
  gaze(b, 18, 29, EYE_JARL); gaze(b, 33, 29, EYE_JARL);
  b.poly([10, 24, 16, 21, 26, 25, 27, 28, 16, 26.6, 11, 28], K); b.poly([41, 23, 36, 21.6, 28, 25, 28, 28, 36, 26.4, 41, 27], K); b.poly([11, 24.6, 16, 22, 25.6, 25.6, 26, 27, 16, 25.6, 11, 27], g[3]); b.poly([40.4, 23.6, 36, 22.4, 28.6, 25.6, 28.6, 27, 36, 25.4, 40.4, 26], g[3]); for (const x of [14, 17, 20]) b.rect(x, 24, 2, 1, r[2]); for (const x of [32, 35]) b.rect(x, 24, 2, 1, r[2]);
  /* нос и усы: одна золочёная птица, крылья — брови, хвост — усы */
  b.poly([25, 26, 30, 26, 32, 38, 23, 38], K); b.poly([26, 26, 29, 26, 31, 37, 24, 37], g[2]); b.poly([28, 26, 29, 26, 31, 37, 28, 37], g[3]); b.path([26, 27, 25, 36], g[1]);
  b.poly([15, 42, 20, 38, 27, 38.6, 35, 38, 39.6, 42, 35, 41.4, 27.6, 42.6, 20, 41.6], K); b.poly([17, 41, 20.6, 39, 27, 39.6, 34.6, 39, 38, 41, 34, 40.4, 27.6, 41.4, 21, 40.6], g[3]);
  /* щёки-пластины */
  b.poly([6, 27, 13, 27, 17, 34, 18, 45, 14, 52, 8, 47, 5, 37], K); b.poly([7, 28, 12, 28, 16, 35, 17, 44, 13.6, 50, 9, 46, 6.4, 37], i[2]); b.poly([10, 28, 12, 28, 16, 35, 17, 44, 14, 48.6, 13, 38], i[3]); b.path([7, 28, 12, 28, 16, 35, 17, 44, 13.6, 50], g[2]); b.rect(10, 37, 3, 3, r[1]); b.set(11, 37, r[2]);
  b.poly([42, 27, 39, 33, 38, 43, 40, 47, 42, 40, 43, 32], i[4]); b.path([42, 27, 39, 33, 38, 43, 40, 47], g[2]);
  /* рот: тёмная щель, зубы */
  b.rect(20, 43, 17, 4, K); for (let x = 21; x < 36; x += 3) b.rect(x, 43, 2, 2, JR.b[2]);
  /* борода от подбородка: дальше идут живые косы */
  b.poly([17, 47, 38, 46, 36, 53, 30, 56, 22, 56, 18, 52], JR.b[1]); b.poly([28, 46.6, 38, 46, 36, 53, 30, 56, 28, 56], JR.b[2]); for (const x of [21, 25, 30, 34]) b.path([x, 48, x + (x < 27 ? 1 : -1), 55], JR.b[0]);
  _heads.jarl = b; THIN.add('jarl'); MOUTH.jarl = [45, 20, 36, 6];
}
/* меч ярла: широкий клинок с дорожкой рун, крестовина — два змея */
{
  const { g, l } = JR, st = ramp('#2f3a42 #56666e #8b9ba0 #c4d0cd #f4f8ee'), L = 66, b = new Buf(L + 26, 21), Y = 10; b.ellipse(4, Y + .5, 4, 5, g[0]); b.ellipse(4, Y + .4, 3.2, 4.2, g[2]); b.ellipse(4.4, Y - .6, 1.8, 2, g[4]); b.rect(7, Y - 1, 13, 4, l[1]); for (let x = 8; x < 20; x += 3) { b.rect(x, Y - 1, 1, 4, l[3]); b.set(x + 1, Y - 1, g[2]); }
  b.poly([20, 1, 24, 0, 25, 6, 25, 15, 24, 21, 20, 20, 21, 10], g[1]); b.poly([21, 2, 23.6, 1, 24.4, 7, 24.4, 11, 22, 10], g[3]); b.set(22, 3, JR.r[2]); b.set(22, 18, JR.r[2]);
  const h = x => { const t = x - 25; return t > L - 12 ? 5.4 * Math.sqrt(Math.max(0, (L - t) / 12)) : 5.4 - t * .012; }; for (let x = 25; x < L + 25; x++) { const e = h(x); for (let y = Math.round(Y + .5 - e); y <= Math.round(Y - .5 + e); y++) { const v = (y - Y) / e, chip = hash2(x >> 1, 5, 9) > .86 && Math.abs(v) > .72; if (chip) continue; b.set(x, y, v < -.7 ? st[4] : v < -.3 ? st[3] : v < .16 ? (x < L + 6 ? st[0] : st[2]) : v < .3 ? st[1] : v < .74 ? st[2] : st[1]); } }
  for (let j = 0; j < 7; j++) { const x = 31 + j * 6; b.rect(x, Y - 1, 1, 3, GRAVE[2]); b.set(x + 1, Y - 1 + j % 3, GRAVE[3]); if (j & 1) b.set(x - 1, Y + 1 - j % 2, GRAVE[2]); }
  WEAPON.jarl = { b, px: 13, py: Y + .5, len: L + 11, hw: 5 }; GRIP.jarl = [-9, -5, -7.5]; TRAIL.jarl = [[238, 248, 246], [134, 168, 184]]; TRAIL.jarlFire = [[226, 255, 255], [58, 150, 190]];
}
{
  const { i, g, r, c, l, f } = JR, K = HEADPAL.k;
  /* пластинчатый доспех: ряды с красной шнуровкой, ниже пояса — стёганый подол */
  const lames = (q, j, lx, ly, u, v) => { let t = u < -.5 ? 1 : u < .3 ? 2 : 3; if (v < -.03) { const n = ((lx % 7) + 7) % 7; if (v < -.42) return g[clamp(t - 1, 0, 3)]; return l[clamp(t - (n === 0 ? 2 : 0) + (n === 2 ? 1 : 0), 0, 3)]; } const row = Math.floor(ly / 6), y = ((ly % 6) + 6) % 6, x = ((lx + (row & 1) * 2) % 5 + 5) % 5; if (y === 5) return x === 2 ? r[1] : i[0]; if (x === 0) return i[Math.max(0, t - 1)]; return y === 0 ? g[clamp(t, 1, 3)] : i[clamp(t + (y === 1 ? 1 : 0), 0, 4)]; };
  /* кольца на руках: мёртвому ярлу оставили всё золото */
  const rings = (b, S, E, H, k0, kind, far, k) => {
    if (kind === 'arm') { for (const [a, z, u] of [[S, E, .62], [E, H, .46], [E, H, .62], [E, H, .78]]) { const x = lerp(a[0], z[0], u), y = lerp(a[1], z[1], u), dx = z[0] - a[0], dy = z[1] - a[1], m = Math.hypot(dx, dy) || 1, X = -dy / m * k0 * 1.02, Y = dx / m * k0 * 1.02; b.capsule(x - X, y - Y, .75 * k, x + X, y + Y, .75 * k, g[0]); b.capsule(x - X, y - Y, .5 * k, x + X, y + Y, .5 * k, g[far ? 1 : 2]); if (!far) { const q = X * Y > 0 ? -1 : 1; b.set(rn(x - X * .4 * q), rn(y - Y * .4 * q - .5), g[4]); } } }
    else { const p = (u, v = 0) => [lerp(E[0], H[0], u) + v * k, lerp(E[1], H[1], u)], A = p(.12), B = p(.86); b.capsule(A[0], A[1], 2.6 * k, B[0], B[1], 2.3 * k, i[far ? 0 : 1]); if (!far) { b.capsule(A[0] + .7 * k, A[1], 1.7 * k, B[0] + .7 * k, B[1], 1.4 * k, i[3]); b.capsule(A[0] + 1.2 * k, A[1], .7 * k, B[0] + 1.1 * k, B[1], .5 * k, i[4]); for (const u of [.16, .84]) { const q = p(u); b.rect(rn(q[0] - 1.9 * k), rn(q[1]), rn(4.6 * k), 2, g[2]); } } }
  };
  /* наплечник: волчья голова из железа и золота */
  const pad = (b, x, y, k) => { const P = (...a) => a.map((v, j) => j & 1 ? y + v * k : x + v * k); b.poly(P(-5.6, 3.6, -5.6, -1, -3, -4, 1.6, -4.4, 5, -2.4, 6, 1.4, 4.4, 4, -1, 4.8), K); b.poly(P(-5, 3, -5, -.8, -2.8, -3.4, 1.4, -3.8, 4.4, -2, 5.4, 1.2, 4, 3.4, -1, 4.2), i[2]); b.poly(P(-1.4, -3.6, 1.4, -3.8, 4.4, -2, 5.2, 1, 1.6, .6), i[4]); b.path(P(-5, 2.6, -1, 3.8, 4, 3, 5.2, 1), g[2], 2); b.path(P(-4.6, -.4, -2, -1.4, 1, -1.2, 4.6, -.4), g[1]); for (const u of [-3.4, -.8, 2]) b.rect(rn(x + u * k), rn(y + .9 * k), 2, 2, g[3]); };
  /* волчий мех на плечах, пряжка-сердце кургана и пояс с подвесками */
  const regalia = (b, q) => {
    const { cx, cy, hx, hy, w, k, tw } = q; for (let row = 0; row < 2; row++) for (let j = 0; j < 9; j++) { const u = (j - 4) / 4, x = cx + u * w * (1.02 - row * .08) + (row ? .5 * k : 0), y = cy + (-1.6 + Math.abs(u) * 1.8 - (row ? 1.6 : 0)) * k, h = (4.2 + hash2(j, row, 7) * 2.2 - row) * k, a = u * .5; b.poly([x - 1.5 * k, y, x + 1.6 * k, y - .2 * k, x + a * h * .3 + .3 * k, y + h], f[clamp((u > .4 ? 3 : u > -.4 ? 2 : 1) - (row ? 0 : 1) + (hash2(j, row, 3) > .6 ? 1 : 0), 0, 3)]); }
    const X = hx + w * (.16 + tw * .2), Y = hy + .2 * k; b.ellipse(X, Y, 2.9 * k, 2.6 * k, K); b.ellipse(X, Y, 2.4 * k, 2.1 * k, g[2]); b.ellipse(X + .3 * k, Y - .3 * k, 1.6 * k, 1.3 * k, g[3]); b.ellipse(X, Y, 1 * k, .9 * k, r[1]); b.set(rn(X), rn(Y - .4 * k), r[2]);
  };
  const braid = (b, q, t, k) => { const n = q.length - 1; for (let j = 0; j < n; j++) { const a = q[j], d = q[j + 1], w = lerp(t.w[0], t.w[1], j / n) * k, x = (a.x + d.x) / 2, y = (a.y + d.y) / 2, l = Math.hypot(d.x - a.x, d.y - a.y) * .62; b.ellipse(x, y, w, l, JR.b[0]); b.ellipse(x + (j & 1 ? -.3 : .3) * k * .5, y - .4, w * .78, l * .72, JR.b[1]); b.ellipse(x + (j & 1 ? -.4 : .5) * k * .5, y - 1, w * .4, l * .4, JR.b[2]); } const e = q[n]; b.rect(rn(e.x - 1.2 * k), rn(e.y - 1 * k), rn(2.4 * k), rn(1.3 * k), g[2]); b.rect(rn(e.x - 1.2 * k), rn(e.y - 1 * k), rn(2.4 * k), 1, g[4]); b.poly([e.x - 1 * k, e.y + .3 * k, e.x + 1 * k, e.y + .3 * k, e.x, e.y + 2.6 * k], JR.b[1]); };
  /* могильный огонь бежит по клинку во второй половине боя */
  const grave = (b, H, a, sc, k, top) => { const co = Math.cos(a), si = Math.sin(a), L = 77 * sc, at = u => [H[0] + co * u * L, H[1] + si * u * L]; if (top) { for (let j = 0; j < 5; j++) { const h = (G.t * (.8 + j * .07) + j * .31) % 1, p = at(.25 + hash2(j, 5, 3) * .7); b.rect(p[0] + Math.sin(G.t * 4 + j) * 3 * h, p[1] - 8 - 20 * h, h < .5 ? 2 : 1, h < .5 ? 2 : 1, GRAVE[h < .4 ? 4 : h < .7 ? 3 : 2]); } return; }
    const list = [], n = 9, up = Math.abs(co), sd = co >= 0 ? -1 : 1; for (let j = 0; j < n; j++) { const e = j / (n - 1), p = at(.24 + e * .78), l = (17 + Math.sin(G.t * 7 + j * 2.3) * 4 + (j % 3) * 4) * (1 - e * .2) * (1 + (1 - up) * .35); list.push({ w: 6.6 - e * 1.4 + (1 - up) * 2.2, seed: j * 1.7, q: [0, 1, 2, 3, 4].map(m => ({ x: p[0] - co * l * m * .08 + si * -sd * -m * l * .1 * (1 - up) + Math.sin(G.t * 5 + j + m) * m * .4, y: p[1] - m * l / 4 })) }); } fire(b, list, 9, GRAVE); };
  /* щит: крашеные доски, ворон, золотой умбон */
  GUARD.jarl = (b, x, y, r0, sf) => { const w = Math.max(3, r0 * sf), sx = x + (1 - sf) * 4; b.ellipse(x, y, w + 1, r0 + 1, K); b.ellipse(x, y, w, r0, g[1]); b.ellipse(x - .4, y - .5, w - .6, r0 - .8, g[3]); b.ellipse(x, y, w - 2.4, r0 - 2.4, (X, Y) => { const u = (X + .5 - x) / w, v = (Y + .5 - y) / r0, d = Math.floor((u + 1) * 4.5), e = ((u + 1) * 4.5) % 1; if (e < .12 / Math.max(.3, sf)) return c[0]; const z = Math.abs(v + u * u * .55 - .06), bird = z < .15 - Math.abs(u) * .1 && Math.abs(u) < .74 || Math.abs(u) < .1 && v > -.45 && v < .55; return bird ? g[2] : c[clamp((v < -.3 ? 3 : 2) - (d & 1 ? 1 : 0) + (u < -.55 ? -1 : 0), 0, 3)]; });
    b.ellipse(sx, y, Math.max(2.4, w * .3), r0 * .3, K); b.ellipse(sx, y, Math.max(2, w * .26), r0 * .26, g[2]); b.ellipse(sx + .6, y - r0 * .07, Math.max(1.2, w * .15), r0 * .14, g[4]); for (let j = 0; j < 8; j++) { const a = j / 8 * TAU; b.rect(rn(x + Math.cos(a) * (w - 1.4)), rn(y + Math.sin(a) * (r0 - 1.4)), 1, 1, g[0]); } };
  const base = { k: 2, w: 7.4, sh: 1.5, shod: true, arm: 2.9, thigh: 3.3, palm: 1.02, head: 'jarl', headY: 13, headX: 3, neckY: 14, torso: { r: i, weave: lames }, collar: null, sleeve: [i[0], i[1], i[2]], legs: [l[0], l[1], l[2]], boots: [l[0], l[1], l[3]], foot: [l[0], l[1], l[2], l[3], l[0]], belt: [l[0], g[3]], skin: [DEAD[5], DEAD[6], DEAD[7], DEAD[9]], cape: c, capeW: 8.2, mantle: 5, trimC: g[1], weapon: 'jarl', shield: { r: 10.6, art: GUARD.jarl }, hem: 5.4, rag: .7, eye: '170,222,255', fx: { limb: rings, shoulder: pad, chest: regalia },
    tails: [{ at: 'head', big: true, x: -1, y: 12.4, len: 2, w: [1.9, 1.2], c: JR.b, paint: braid, z: 'front', rest: [6, 3, 0, -2], k: [.2, .17, .14, .12], air: .4, lead: .5, lo: -.6, hi: 1, chin: true }, { at: 'head', big: true, x: 3.4, y: 12.2, len: 1.8, w: [1.7, 1.1], c: JR.b, paint: braid, z: 'front', rest: [-6, -3, 0, 0], k: [.2, .17, .14, .12], air: .4, lead: .5, lo: -.6, hi: 1, chin: true },
      { at: 'hip', x: -2.4, y: 1, len: 2.8, c: ramp('#3f0d10 #7a1c1d #ad3428'), w: [2.6, 1.9], rest: [8, 5, 3], k: [.2, .16, .12], z: 'front', air: .45, lead: .5, bend: .5, lo: -.6, hi: 1.2, flag: true, trim: [g[1], g[3]] }], seed: 50 };
  LOOK.jarl = base; LOOK.jarlFire = { ...base, shield: null, fx: { ...base.fx, blade: grave } };
}
