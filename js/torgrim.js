'use strict';
/* Торгрим, ярл под холмом: одно тело в железе, мехе и шерсти. Пластины доспеха лежат на груди, а не висят отдельными досками,
   волчий мех переходит с плеч на руки, плащ огибает спину, а щит — настоящая выпуклая доска: он поворачивается вместе с рукой */
const TR = {
  i: ramp('#10151a #222b31 #3a474e #5a6c73 #82959a #afbfbe #dfe8df'), g: ramp('#21140a #472c11 #78511f #a87c33 #d1aa52 #f1d68c #fff5c8'), c: ramp('#0d0917 #191128 #281c3b #392a51 #4d3b69 #665484'),
  r: ramp('#1a090b #330f12 #571a1b #7d2822 #a23c2c #c2583b'), b: ramp('#3a3c38 #5f625b #8c8f84 #b5b8a8 #d9dac9 #f5f4e4'), l: ramp('#110c09 #211710 #372819 #523c26 #70573a #917651'),
  f: ramp('#17181b #2a2b2f #434449 #636468 #888987 #b0aea5 #d6d2c4'), d: ramp('#151c1e #293536 #435352 #627573 #889a93 #b1c0b2'), k: ramp('#060708 #0e1012 #181b1d'), w: ramp('#141011 #241c1b #3a2e29 #54443a #6f5c4c #8a7560'), o: ramp('#1c130c #33241a #503a27 #6e5337 #8d6e4a #a98a62'), h: ramp('#120c0b #281a16 #432d22 #624533 #846247 #aa8661'),
};
const TJ = {}; for (const n in TR) TJ[n] = vmat(TR[n]);
TJ.e = vmat(Object.assign(ramp('#1f6a94 #4fb4cf #a8ecec #f2ffff'), { lit: true }));
/* пластинчатый доспех: ряды с красной шнуровкой */
const trLames = volMap(72, 80, [TR.i, TR.g, TR.r, TR.l], (b, c) => {
  for (let y = 0; y < 80; y++) for (let x = 0; x < 72; x++) { const Y = y + 2 - Math.round(((x - 36) / 36) ** 2 * 5), r = Math.floor(Y / 6), v = Y - r * 6, u = ((x + (r & 1) * 3) % 6 + 6) % 6; b.set(x, y, v === 5 ? u === 3 ? c(2, .5) : c(0, -2) : u === 0 ? c(0, -1) : v === 0 ? c(0, 1) : c(0, 0)); }
});
/* кольчуга: короткие штрихи через один ряд */
const trMail = volMap(96, 96, [TR.i], (b, c) => { for (let y = 0; y < 96; y++) for (let x = 0; x < 96; x++) { const r = y / 3 | 0; b.set(x, y, c(0, y % 3 === 2 && (x + (r & 1) * 3) % 6 < 3 ? -1 : 0)); } });
/* щит: крашеные доски, ворон раскинул крылья вокруг умбона, следы ударов */
const trBoard = volMap(68, 68, [TR.c, TR.g, TR.o, TR.b, TR.k], (b, c) => {
  b.ellipse(34, 34, 34, 34, c(0, 0)); for (let i = 0; i < 6; i++) { const x = 8 + i * 10.4 | 0; for (let y = 0; y < 68; y++) if (b.get(x, y)) { b.set(x, y, c(4, 0)); b.set(x + 1, y, c(4, 0)); b.set(x + 2, y, c(0, 1)); } }
  const m = (a, k) => { b.poly(a, k); b.poly(a.map((v, i) => i & 1 ? v : 68 - v), k); }, G = c(3, -.4), D = c(3, -1.7);
  m([30, 25, 21, 20, 12, 20, 4, 28, 3, 36, 9, 34, 10, 43, 16, 39, 18, 47, 24, 41, 30, 41], G); m([28, 27, 20, 24, 12, 26, 20, 28, 28, 32], D); m([14, 33, 21, 32, 28, 37, 21, 36], D);
  b.poly([28, 44, 40, 44, 45, 61, 39, 57, 34, 64, 29, 57, 23, 61], G); b.path([34, 48, 34, 60], D, 2); b.poly([28, 24, 28, 12, 33, 6, 40, 8, 42, 14, 40, 24], G); b.poly([29, 10, 19, 14, 29, 17], c(1, .6)); b.rect(33, 11, 3, 3, c(4));
  b.path([46, 50, 57, 40], c(2, 1), 2); b.path([48, 10, 53, 21], c(2, 1), 2);
});
const texOf = (r, T) => vmat(Object.assign(r.slice(), { tex: T, fr: [0, 0, 1, 0, 0, 1] }));
TJ.a = texOf(TR.i, trLames); TJ.m = texOf(TR.i, trLames); TJ.m1 = texOf(TR.i, trMail); TJ.s = texOf(TR.c, trBoard);
const trFrame = (m, x, y, ux, uy, sx = 1, sy = 1) => { VMAT[m].fr = [x, y, ux * sx, uy * sx, -uy * sy, ux * sy]; };

/* башмак: мягкая кожа, ремень с пряжкой, подмётка */
function trBoot(c, l, z, v) {
  const { k, R } = c, E = R.J(l.e), an = (-l.pitch * 42 + R.rot) * RAD, cs = Math.cos(an), sn = Math.sin(an), q = (u, w) => [E[0] + (u * cs - w * sn) * k, E[1] + (u * sn + w * cs) * k];
  volSlab([q(-3.2, 1.6), q(-2.7, -2.6), q(1.9, -2.8), q(3.1, -.9), q(4.4, .3), q(4.9, 1.9), q(4.6, 3), q(-3.3, 3)], z + .8 * k, 2.8 * k, 1.1 * k, TJ.l, { v: v + .5 });
  volPoly([q(-3.4, 2.4), q(4.9, 2.4), q(4.7, 3.1), q(-3.4, 3.1)].map(p => [p[0], p[1], z + 3 * k]), TJ.l, .3); { const a = q(-2.9, -.9), e = q(2.7, .1); volStrand([a[0], a[1], z + 3.6 * k], [e[0], e[1], z + 3.6 * k], .62 * k, .62 * k, TJ.l, v - .8); const g = q(.7, -.3); volSlab([[g[0] - .8 * k, g[1] - .7 * k], [g[0] + .8 * k, g[1] - .7 * k], [g[0] + .8 * k, g[1] + .7 * k], [g[0] - .8 * k, g[1] + .7 * k]], z + 4 * k, .4 * k, .3 * k, TJ.g, { v }); }
}
/* меч: клинок — две наклонные грани и дол с рунами, поэтому в размахе по нему бежит свет */
function trSword(c, H, a, wl, z) {
  const cs = Math.cos(a), s = Math.sin(a), L = c.R.W.len, P = (u, v, w = 0) => [H[0] + cs * u * wl - s * v, H[1] + s * u * wl + cs * v, z + 3 + w], e = [[13, 5], [27, 4.9], [28.4, 3.6], [30, 4.8], [44, 4.6], [45, 3.8], [46.6, 4.5], [L - 14, 4.1], [L - 5, 2.6], [L, 0]], f = [[13, 5], [36, 4.8], [37, 3.8], [38.8, 4.7], [55, 4.4], [56, 3.6], [57.4, 4.3], [L - 14, 4.1], [L - 5, 2.4], [L, 0]], up = Math.cos(a) >= 0 ? -1 : 1;
  const face = d => { const t = volTone(P(13, 5 * d), P(40, 5 * d), P(13, 0, 1.6), P(30, 0, -9)); return t === t ? t : 3; }, hot = c.L.fire;
  for (const [E, d] of [[e, up], [f, -up]]) { const v = clamp(face(d) + (d === up ? .7 : -.5), 1.4, 5.4); for (let i = 0; i + 1 < E.length; i++) { const A = E[i], B = E[i + 1]; volPoly([P(A[0], A[1] * d), P(B[0], B[1] * d), P(B[0], 0, 1.6), P(A[0], 0, 1.6)], TJ.i, v); volLine([P(A[0], (A[1] - .5) * d, 1), P(B[0], (B[1] - .5) * d, 1)], TJ.i, d === up ? 6 : v + 1, 2); } }
  volPoly([P(13, -1.5, 2.4), P(L - 22, -1.2, 2.4), P(L - 16, 0, 2.4), P(L - 22, 1.2, 2.4), P(13, 1.5, 2.4)], TJ.i, 1.7);
  for (let i = 0; i < 5; i++) { const u = 19 + i * 6.6, m = hot ? TJ.e : TJ.g, v = hot ? 2 + Math.sin(G.t * 6 + i) : 3; volLine([P(u, -.8, 3), P(u, .8, 3)], m, v, 2); if (hot) volLine([P(u, i & 1 ? -.6 : .6, 3), P(u + 1.4, i & 1 ? .4 : -.4, 3)], m, v, 2); }
  /* крестовина — два змея, рукоять в коже с золотой нитью, навершие */
  volBar(P(-13, 0), P(12, 0), 2.1, 2.1, TJ.l, { v: .6 }); for (let i = 0; i < 6; i++) volLine([P(-11 + i * 4, -1.8, 2.4), P(-9.6 + i * 4, 1.8, 2.4)], TJ.g, 3.6);
  volBar(P(11, 0, 1), P(14.6, -8.4, 1), 2.3, 1.5, TJ.g, {}); volBar(P(11, 0, 1), P(14.6, 8.4, 1), 2.3, 1.5, TJ.g, {}); for (const d of [-1, 1]) volSlab([[13.2, 7.4], [16.6, 8], [16.4, 10.4], [13, 10.2]].map(([u, v]) => P(u, v * d)), z + 4, 1.6, .8, TJ.g, { v: .5 }); volSlab([[9.6, -2.8], [13.6, -2.8], [13.6, 2.8], [9.6, 2.8]].map(([u, v]) => P(u, v)), z + 4.6, 1.4, .8, TJ.g, { v: .4 });
  volSlab([[-12.4, -2.8], [-15.6, -4], [-18.6, -1.9], [-18.6, 1.9], [-15.6, 4], [-12.4, 2.8]].map(([u, v]) => P(u, v)), z - 5, 2.2, 1.4, TJ.g, { v: .3 });
}
/* щит: выпуклый круг на дальней руке. Угол к нам берётся от руки: спереди видна роспись, отведённый назад показывает доски и скобу */
function trShield(c) {
  const { k, p, R, L } = c, w2 = smooth(R.two), H = [lerp(R.H2[0], lerp(R.E2[0], R.H2[0], .4), w2), lerp(R.H2[1], lerp(R.E2[1], R.H2[1], .4), w2)], r = L.shield.r * k, cf0 = clamp(p.sf ?? .8, 0, 1) * (2 * inv01(p.bx, -7, 3) - 1), cf = Math.sign(cf0 || 1) * Math.max(.1, Math.abs(cf0)), sf = Math.sqrt(1 - cf * cf), tl = clamp((p.bb || 3) - 3, -4, 4) * .03 + (R.rot || 0) * RAD, ct = Math.cos(tl), st = Math.sin(tl), X = H[0] + (cf > 0 ? 1.6 : -1) * k * sf, Y = H[1], zc = c.zh2 + (cf > 0 ? lerp(3.4, -9, w2) : -3.4) * k, S = (a, q, d) => { const x = a * cf + d * sf; return [X + x * ct - q * st, Y + x * st + q * ct, zc - a * sf + d * cf]; };
  const N = 20, ring = (q, d) => ({ c: S(0, 0, d - 30), p: Array.from({ length: N }, (_, i) => S(Math.cos(i / N * TAU) * r * q, Math.sin(i / N * TAU) * r * q, d)) }), back = cf < 0;
  if (!back) { const f = 34 / 1.06 / r; VMAT[TJ.s].fr = [X + ct * sf * 2.4, Y, ct / cf * f, st / cf * f, -st * f, ct * f]; }
  volLoft([ring(1, -1.6), ring(1.02, 0), ring(.97, 1.3), ring(.89, 1.2)], TJ.g, { round: false, v: back ? -1 : 0 }); volLoft([ring(.9, 1), ring(.6, 2.2), ring(.3, 2.8)], back ? TJ.o : TJ.s, { v: back ? -.8 : .1 });
  if (back) { const q = ring(.3, 2.8); for (let i = 1; i + 1 < N; i++) volFace(q.p[0], q.p[i], q.p[i + 1], null, TJ.o, { v: -.8 }); for (const x of [-.55, -.18, .2, .56]) volLine([S(x * r, -r * .8, 1), S(x * r, r * .8, 1)], TJ.o, .4, 2.5); volBar(S(0, -r * .72, -1), S(0, r * .72, -1), 1.1 * k, 1.1 * k, TJ.i, { v: -.6 }); return; }
  volLoft([ring(.34, 2.6), ring(.32, 3.6), ring(.26, 3.8)], TJ.i, { v: .2 }); const o = [ring(.25, 3.4), ring(.23, 6.4), ring(.15, 9), ring(.05, 10)]; volLoft(o, TJ.g, { round: true }); volPoly(o[3].p, TJ.g, 5.4);
  for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU, q = S(Math.cos(a) * r * .94, Math.sin(a) * r * .94, 1.4), x = q[0] | 0, y = q[1] | 0; volLine([q, q], TJ.g, 1, 2); volLine([[x, y - 1, q[2]], [x, y - 1, q[2]]], TJ.g, 6, 2); }
}
/* одежда: кольчужный подол поверх шерстяной рубахи, пояс, меховая накидка с пряжкой, плащ */
function trDress(c) {
  const { B, k, p, sim, R, U, body } = c, rear = p.rear, t = sim && sim.tails && sim.tails[2], sway = t ? [(t[2].x - t[0].x) * .8, 0] : [0, 0], px = -U[1], py = U[0];
  { const o = B(.5, 5.4, 0); trFrame(TJ.a, o[0], o[1], px, py); const h = B(0, 4, 0); trFrame(TJ.m, h[0], h[1] + 2, 1, 0); const d = [R.E1[0] - R.S1[0], R.E1[1] - R.S1[1]], l = Math.hypot(d[0], d[1]) || 1; trFrame(TJ.m1, R.S1[0], R.S1[1], d[1] / l, -d[0] / l); }
  volCape(c, TJ.c, { w: [4.6, 8.6], d: [7.4, 8.4], from: [112, 76], trim: TJ.g, rag: 1, seed: 6 });
  volKilt(c, TJ.r, { t: -.02, r: [4.9, 5.1, 6.2], len: 7.6, long: .8, mid: .3, wide: .3, rag: 1.6, seed: 9, sway, n: 16, thigh: 3.7, v: -.5 });
  volKilt(c, TJ.m, { t: 0, r: [5.4, 5.6, 6.8], len: 4.9, long: .6, mid: .34, wide: .34, rag: 1.1, seed: 5, sway: [sway[0] * .7, 0], n: 14, thigh: 4.4, v: .15, hem: -.8, fold: .3, rows: [0, .34, .68, 1] });
  /* пояс: широкая кожа, золотые бляхи и пряжка */
  const band = (t0, q) => ({ c: B(t0, 0, 0), p: RING8.map(([f, s]) => B(t0, (q[0] - q[1]) / 2 + (q[0] + q[1]) / 2 * f, q[2] * s)) }); volLoft([band(-.1, [5.2, 5.4, 6.6]), band(-.08, [5.7, 5.9, 7.1]), band(.08, [5.6, 5.8, 7]), band(.1, [5.1, 5.3, 6.5])], TJ.l, { round: true, v: .3 });
  if (!rear) { const at = (a, z) => { const f = Math.cos(a), s = Math.sin(a), q = B(0, -.1 + 5.75 * f, 7.05 * s); q[2] += z; return q; }, plate = (a, w, h, m, v) => { const q = at(a, .6 * k); volSlab([[q[0] - w * k, q[1] - h * k], [q[0] + w * k, q[1] - h * k], [q[0] + w * k, q[1] + h * k], [q[0] - w * k, q[1] + h * k]], q[2], .5 * k, .35 * k, m, { v }); return q; }; for (const a of [1.15, 1.75, 2.35]) plate(a, .75, .8, TJ.g, .2 - (a - 1) * .9); const q = plate(.45, 1.5, 1.35, TJ.g, .5), g = [q[0], q[1], q[2] + 1.4 * k]; volPoly([[g[0] - .7 * k, g[1] - .6 * k, g[2]], [g[0] + .7 * k, g[1] - .6 * k, g[2]], [g[0] + .7 * k, g[1] + .6 * k, g[2]], [g[0] - .7 * k, g[1] + .6 * k, g[2]]], TJ.r, 3.8); }
  trFur(c); if (!rear) trBrooch(c);
}
/* волчий мех: клочья ложатся рядами с шеи на плечи и дальше на обе руки, нижний ряд рваный */
function trFur(c) {
  const { body, k, U, p, arm1, arm2 } = c, n = body.length, ringAt = u => { const i = clamp(u | 0, 0, n - 2), f = u - i; return { c: [0, 1, 2].map(m => lerp(body[i].c[m], body[i + 1].c[m], f)), p: body[i].p.map((q, j) => [0, 1, 2].map(m => lerp(q[m], body[i + 1].p[j][m], f))) }; };
  const grow = (R0, o) => ({ c: R0.c, p: R0.p.map(q => [0, 1, 2].map(m => R0.c[m] + (q[m] - R0.c[m]) * o)) }); volLoft([grow(ringAt(n - 3.5), 1.02), grow(ringAt(n - 2.9), 1.12), grow(ringAt(n - 1.9), 1.16), grow(ringAt(n - 1), 1.1)], TJ.f, { round: true, v: -.9 });
  const tuft = (q, o, len, r, seed, v) => { const l = Math.hypot(o[0], o[1], o[2]) || 1, ox = o[0] / l, oy = o[1] / l, oz = o[2] / l; if (oz < -.45) return; const h = hash2(seed, 4, 8), dx = -U[0] * .8 + ox * .5 + (h - .5) * .5, dy = -U[1] * .8 + .35 + oy * .3, m = Math.hypot(dx, dy) || 1, L = len * (.8 + h * .5) * k, z = Math.min(q[2] + oz * 1.1 * k + 1, c.Q.headZ * k - 6); volStrand([q[0] - dx / m * .7 * k, q[1] - dy / m * .7 * k, z], [q[0] + dx / m * L, q[1] + dy / m * L, z + oz * .6 * k], r * k, .3 * k, TJ.f, v + (hash2(seed, 9, 2) - .5) * 1.1 + (ox * SUN3[0] + oy * SUN3[1] + oz * .5) * 1.5, { hi: 4.1, lo: 2.5, u: .2 }); };
  for (let r = 0; r < 3; r++) { const R0 = grow(ringAt(n - 3.1 + r * .85), 1.1), m = 17 - r * 2; for (let i = 0; i < m; i++) { const u = (i + (r & 1) * .5) / m * 8, j = u | 0, f = u - j, A = R0.p[j % 8], B0 = R0.p[(j + 1) % 8], q = [0, 1, 2].map(e => lerp(A[e], B0[e], f)); q[2] += r * 1.6; tuft(q, [q[0] - R0.c[0], q[1] - R0.c[1], q[2] - R0.c[2]], 3.5 - r * .4, 1.75, i * 7 + r * 31, r * .25); } }
  for (const [A, s, v] of [[arm2, 60, -1], [arm1, 90, .1]]) for (let r = A === arm2 ? 1 : 0; r < 2; r++) { const Q = A[2 - r], O = Q.c; for (let j = 0; j < 5; j++) { const q = Q.p[j].slice(0, 3); if (A === arm2 && q[1] > O[1] + .8 * k) continue; q[2] += 1.4 + r * 1.6; tuft(q, [q[0] - O[0], q[1] - O[1], q[2] - O[2]], 3.2, 1.8, s + j * 3 + r * 17, v); if (j < 4) { const e = Q.p[j + 1], w = [0, 1, 2].map(i => (q[i] + e[i]) / 2); w[2] += 1; tuft(w, [w[0] - O[0], w[1] - O[1], w[2] - O[2]], 3.5, 1.8, s + j * 5 + r * 13 + 2, v + .2); } } }
}
/* голова: шлем с гребнем-змеем, полумаска с золотыми бровями, мёртвое лицо, усы и борода в две косы */
function trHead(c) {
  const { at, plate: P, p, k, sim, L } = c, I = TJ.i, g = TJ.g, S = TJ.d, jaw = clamp(p.jaw || 0, 0, 1) * 5, open = (p.lid ?? 1) >= .3, rear = p.rear;
  if (rear) { P([-15, 4, -15, -5, -10, -13, -2, -16.5, 6, -16, 12, -11, 15, -3, 15, 6, 12, 14, -12, 14], I, 2.2); P([2, -17, 8, -15.6, 13, -10, 15, -2, 15, 6, 8, 8, 4, -4], I, 3.6, .5); P([-15, 4, 15, 4, 15, 7, -15, 7], g, 2.6, 1); P([-2, -19, 3, -19, 4, 6, -3, 6], g, 3.4, 1.5); P([-1, -19, 1, -19, 1.4, 6, -.6, 6], g, 5, 2); P([-14, 7, 14, 7, 15, 17, 6, 20, -8, 20, -15, 16], TJ.m, 2.6); return; }
  /* бармица и щёки */
  P([-15, 4, -6, 5, -5, 14, -9, 21, -16, 18, -17, 9], TJ.m, 2.7); P([-9, 5, 15, 4, 14.6, 12, 11, 17, -3, 18, -8, 13], S, 3.5, 1); P([-9, 5, -3, 6, -4, 16, -8, 13], S, 2, 1.4); P([-6, 11.4, 2, 12.4, 1, 14.6, -5, 15.6], S, 2.4, 1.6); P([10, 11.6, 14.6, 10, 13.4, 13.6, 10, 14.4], S, 4.8, 1.6);
  /* купол: четыре пластины, между ними золотые рёбра */
  P([-15.4, 2, -15, -4.6, -11.6, -10.2, -5, -13.6, -6.4, -6, -7, 0], I, 2.3, 3); P([-5, -13.6, 3, -14.8, 5.6, -7, 6, -.6, -7, 0, -6.4, -6], I, 3.7, 3.6); P([3, -14.8, 9, -12.8, 13.2, -8, 15, -1.6, 14.6, .6, 6, -.6, 5.6, -7], I, 4.8, 3.4); P([-15, -4.6, -11.6, -10.2, -9, -11.8, -11.4, -4, -12, 1.2, -15.4, 2], I, 1.4, 3.2); P([10, -12, 13.2, -8, 15, -1.6, 13, -5], I, 6, 3.8);
  volLine([at(-5, -13.6, 4), at(-6.4, -6, 4.4), at(-7, 0, 4.4)], g, 3.6, 1.6); volLine([at(-4, -13.6, 4), at(-5.4, -6, 4.4), at(-6, 0, 4.4)], g, 2, 1.6); volLine([at(5, -13.8, 4), at(6.6, -7, 4.4), at(7, -.6, 4.4)], g, 5, 1.6); volLine([at(6, -13.6, 4), at(7.6, -7, 4.4), at(8, -.6, 4.4)], g, 3, 1.6);
  /* гребень: змей от затылка до лба, по хребту — короткие шипы, голова нависает над бровями */
  { const A = [[-16.4, 0], [-15, -6], [-11.6, -10.8], [-6.6, -13.8], [-1, -15.4], [4.4, -15.6], [9, -14.4]]; for (let i = 0; i < 6; i++) { const [x, y] = A[i], [X, Y] = A[i + 1], dx = X - x, dy = Y - y, l = Math.hypot(dx, dy), nx = dy / l, ny = -dx / l, h = 2 + i * .32, m = .55; P([x + nx * .6, y + ny * .6, x + dx * m + nx * h - dx * .28, y + dy * m + ny * h - dy * .28, X + nx * .6, Y + ny * .6], g, 3.2 + i * .28, 5); P([x + nx * 1.2, y + ny * 1.2, X + nx * 1.2, Y + ny * 1.2, X - nx * 1.7, Y - ny * 1.7, x - nx * 1.7, y - ny * 1.7], g, 2.6 + i * .32, 5.6); volLine([at(x + nx * .8, y + ny * .8, 6), at(X + nx * .8, Y + ny * .8, 6)], g, 4 + i * .3, 2); } }
  P([7.6, -16.4, 13, -16, 17, -11, 15.6, -9, 11.6, -10, 8, -12.6], g, 3.4, 6.2); P([7.6, -16.4, 13, -16, 17, -11, 12.6, -13.2, 8.4, -14.4], g, 5.2, 6.6); P([10.6, -14.2, 12.6, -13.8, 12.2, -12.2, 10.4, -12.4], TJ.r, 4.6, 7.2);
  /* обод и надбровье: золотая полумаска, глаза в глубине */
  P([-16, 1.4, -7, -.8, 6, -1.4, 15.4, -.2, 15.4, 2.8, 6, 2, -7, 2.6, -16, 4.8], g, 3.7, 6); P([-16, 1.4, -7, -.8, -7, 2.6, -16, 4.8], g, 2.2, 6.2); P([6, -1.4, 15.4, -.2, 15.4, 2.8, 8, 2.2], g, 4.7, 6.2); volLine([at(-15, 1.6, 6.4), at(-7, -.6, 6.4), at(6, -1.2, 6.4), at(15, 0, 6.4)], g, 5.6);
  for (const [u, v, t] of [[-11.4, 2, 2.6], [-1, .6, 3.8], [11.4, 1.2, 4.6]]) P([u - 1.1, v - 1, u + 1.1, v - 1, u + 1.1, v + 1, u - 1.1, v + 1], TJ.r, t, 7);
  P([-9.6, 2.4, 4, 1.6, 4.6, 10, 1, 11.6, -6, 11.2, -9.6, 8], g, 2.8, 4.4); P([6, 1.6, 15.6, 1.8, 15.2, 8.4, 12, 11, 7.6, 10.4], g, 4.4, 4.4); P([-7.8, 3.6, 2.6, 3, 2.8, 8.8, .4, 9.8, -5, 9.6, -7.8, 7.4], TJ.k, 0, 5); P([7.8, 3, 14.2, 3, 13.8, 7.6, 11.6, 9.4, 8.4, 9], TJ.k, 0, 5);
  P([3, -.6, 8, -.6, 8.4, 6, 10.2, 13, 3, 13.4, 4, 6], g, 3.2, 7); P([6, -.6, 8, -.6, 8.4, 6, 10.2, 13, 7, 13.2, 6.4, 6], g, 4.8, 7.4); P([3, 13.4, 10.2, 13, 9.4, 14.6, 4, 14.8], S, .8, 6);
  if (open) c.eyes.push([...at(-2.2, 6.2).slice(0, 2), 4, 4, at(0, 0, 5)[2], EYE_JARL], [...at(11, 6).slice(0, 2), 4, 4, at(0, 0, 5)[2], EYE_JARL]);
  /* нащёчник */
  P([-15.6, 4.6, -8.6, 3.6, -6.4, 9, -6.8, 15.6, -11, 20, -15.6, 14.6], g, 1.9, 7); P([-14.4, 5.6, -9.4, 4.8, -7.6, 9.4, -8, 15, -11.2, 18.2, -14.4, 14], I, 3, 7.6); P([-11, 5.2, -9.4, 4.8, -7.6, 9.4, -8, 15, -10.4, 17.4, -10, 10], I, 4.2, 8);
  /* рот */
  if (jaw > .8) P([1, 15.6, 12, 15.2, 11.4, 16 + jaw, 2, 16.6 + jaw], TJ.k, 0, 7);
  /* борода и усы */
  const lock = (u, v, u1, v1, z, r, t, r1 = .7) => { const A = at(u, v, z), E = at(u1, v1, z - 1), M = [(A[0] + E[0]) / 2 + (E[1] - A[1]) * .06, (A[1] + E[1]) / 2, z + A[2] * 0 + (A[2] + E[2]) / 2 + .6]; volStrand(A, M, r, r * .95, TJ.b, t, { lo: 2 }); volStrand(M, E, r * .95, r1, TJ.b, t - .3, { lo: 2 }); }, j = jaw;
  lock(-7, 15, -8, 24 + j, 6, 2.6, -1.4); lock(13, 13.6, 13, 22 + j, 6, 2.2, .1); lock(-3, 17 + j * .6, -4, 26 + j, 7, 3, -.7); lock(10.6, 17 + j * .6, 10, 26 + j, 7.4, 2.8, .1); lock(1, 18.5 + j * .8, 1.4, 30 + j, 8, 3.2, -.2); lock(6, 18.8 + j * .8, 5, 31 + j, 8.6, 3.2, .2);
  const w = (x, y, u1, v1, u2, v2, t) => { volStrand(at(x, y, 10), at(u1, v1, 10), 1.6, 2.4, TJ.b, t + .3); volStrand(at(u1, v1, 10), at(u2, v2 + j * .3, 8), 2.4, .5, TJ.b, t); }; w(5, 13.8, -.6, 16, -7, 20.6, -.3); w(8, 13.6, 11.6, 15, 15.4, 19, .5);
  trBraids(c, j);
}
/* косы: звенья через одно светлее, на концах золотые кольца */
function trBraids(c, j) {
  const { sim, k, at } = c; if (!sim || !sim.tails) return;
  for (const [n, u, v, z, t] of [[1, 9.4, 21, 10, .2], [0, -1.4, 22, 11, -.2]]) {
    const A = at(u, v + j * .8, z), q = hangFrom(sim.tails[n], A), m = q.length - 1, zz = A[2]; for (let i = 0; i < m; i++) for (let h = 0; h < 2; h++) { const a = q[i], b = q[i + 1], x0 = lerp(a.x, b.x, h / 2), y0 = lerp(a.y, b.y, h / 2), x1 = lerp(a.x, b.x, (h + 1) / 2), y1 = lerp(a.y, b.y, (h + 1) / 2), l = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = (b.y - a.y) / l, ny = -(b.x - a.x) / l, s = (i * 2 + h & 1 ? 1 : -1) * 1, r = lerp(2.9, 2, (i * 2 + h) / (m * 2)); volStrand([x0 - nx * s, y0 - ny * s, zz + (h ? .6 : 0)], [x1 + nx * s, y1 + ny * s, zz + (h ? .6 : 0)], r, r * .8, TJ.b, t + (h ? .3 : -.1), { lo: 1.9 }); }
    const e = q[m], d = q[m - 1], l = Math.hypot(e.x - d.x, e.y - d.y) || 1, ux = (e.x - d.x) / l, uy = (e.y - d.y) / l, pt = f => [e.x + ux * f, e.y + uy * f, zz + 1]; volStrand(pt(1), pt(6), 2, .5, TJ.b, t); volBar(pt(-1.4), pt(1.8), 2.7, 2.7, TJ.g, { v: .5 });
  }
}
/* пряжка плаща под ближним плечом */
function trBrooch(c) {
  const { B, k, U } = c, q = B(.9, 3.4, 7.4), x = q[0], y = q[1], z = Math.min(Math.max(volZ(x, y), q[2]) + 1.2, c.Q.headZ * k - 4), R0 = r => Array.from({ length: 8 }, (_, i) => [x + Math.cos((i + .5) / 8 * TAU) * r * k, y + Math.sin((i + .5) / 8 * TAU) * r * k]);
  volSlab(R0(2), z, .9 * k, .6 * k, TJ.g, { v: .4 }); volPoly(R0(.95).map(q => [...q, z + 1.6 * k]), TJ.r, 3); volPoly(R0(.5).map(q => [q[0] + .3 * k, q[1] - .3 * k, z + 1.8 * k]), TJ.r, 5);
}
/* могильный огонь бежит по клинку: язычки позади железа, искры поверх */
function trFlames(c, top) {
  if (!c.L.fire) return; const { b, R } = c, H = R.H1, a = R.wa, wl = R.wl, co = Math.cos(a), si = Math.sin(a), L = R.W.len * wl, at = u => [H[0] + co * u * L, H[1] + si * u * L];
  if (top) { for (let j = 0; j < 5; j++) { const h = (G.t * (.8 + j * .07) + j * .31) % 1, p = at(.25 + hash2(j, 5, 3) * .7); b.rect(p[0] + Math.sin(G.t * 4 + j) * 3 * h, p[1] - 8 - 20 * h, h < .5 ? 2 : 1, h < .5 ? 2 : 1, GRAVE[h < .4 ? 4 : h < .7 ? 3 : 2]); } return; }
  const list = [], n = 9, up = Math.abs(co), sd = co >= 0 ? -1 : 1; for (let j = 0; j < n; j++) { const e = j / (n - 1), p = at(.24 + e * .78), l = (17 + Math.sin(G.t * 7 + j * 2.3) * 4 + (j % 3) * 4) * (1 - e * .2) * (1 + (1 - up) * .35); list.push({ w: 6.6 - e * 1.4 + (1 - up) * 2.2, seed: j * 1.7, q: [0, 1, 2, 3, 4].map(m => ({ x: p[0] - co * l * m * .08 + si * sd * m * l * .1 * (1 - up) + Math.sin(G.t * 5 + j + m) * m * .4, y: p[1] - m * l / 4 })) }); } fire(b, list, 9, GRAVE);
}
WEAPON.jarl.len = 70; GRIP.jarl = [-11, -7, -9.5]; _heads.jarlS = new Buf(32, 36); MOUTH.jarlS = [28, 14, 24, 5];
{
  const mesh = {
    seed: 3, jag: .03, jit: 0, round: true, yaw: .34, span: 14, sw: 6, armZ: 7.4, hipZ: 3.2, headZ: 10.6, handZ: 9, farZ: 6.4, headS: 1.02, neck: [1.02, 4.4, 4.2, -2, 8], neckM: TJ.f, skin: TJ.a, hand: TJ.h, foot: trBoot, gap: 4, lift: 6,
    body: [[-.34, 3.4, 3.6, 4], [-.1, 4.9, 5, 6], [.18, 5, 4.9, 6.2], [.5, 5.6, 5.4, 6.9], [.8, 6, 6, 7.8], [1, 5.2, 6.4, 8.4], [1.16, 3.4, 5.8, 7], [1.3, 1.8, 4.2, 4.6]],
    arm: [[-.3, 2.4, 2.6, 1.8], [-.1, 3.9, 3.9, 3.4], [.16, 3.9, 3.7, 3.5], [.6, 3.1, 3, 3], [.88, 3.4, 3.3, 3.2], [.93, 2.6, 2.6, 2.5], [1.1, 2.6, 2.7, 2.6], [1.2, 2.9, 2.9, 2.8], [1.3, 2.9, 2.9, 2.9], [1.7, 2.5, 2.5, 2.5], [1.8, 2.5, 2.5, 2.4], [1.83, 2, 2, 1.9], [2.02, 1.9, 1.9, 1.8]],
    leg: [[-.2, 4, 4.2, 3.6], [.2, 4.2, 4.2, 3.8], [.7, 3.3, 3.3, 3.2], [1, 3.1, 2.8, 3], [1.12, 2.9, 2.9, 2.9], [1.3, 2.7, 3.2, 3], [1.5, 2.6, 3.1, 2.9], [1.7, 2.3, 2.7, 2.5], [1.88, 2.2, 2.3, 2.2], [2.04, 2.3, 2.4, 2.3]],
    armSkin: (i, j, s) => i < 4 ? s === 35 ? TJ.m1 : TJ.i : i === 4 || i === 7 || i === 9 ? TJ.g : i < 7 ? TJ.r : i === 8 ? TJ.i : TJ.h, legSkin: (i) => i < 4 ? TJ.w : i < 8 ? (i & 1 ? TJ.o : TJ.l) : TJ.l,
    dress: trDress, guard: trShield, tool: trSword, head: trHead, mid: c => trFlames(c, 0), last: c => trFlames(c, 1),
  };
  const jarl = o => ({ ...LOOK.jarl, solid: true, mesh, draw: drawBulk, k: 2.6, sh: 1.8, palm: .96, head: 'jarlS', headX: 0, headY: 8, neckY: 10, cape: [0, 0, 0], mantle: 0, shield: { r: 8, art: GUARD.jarl }, fx: null, tails: [{ at: 'head', x: -.6, y: 9.6, len: 2, big: true, chin: true, w: [1, 1], c: [0, 0, 0], rest: [6, 3, 0, -2], k: [.2, .17, .14, .12], air: .4, lead: .5, lo: -.6, hi: 1 }, { at: 'head', x: 4.2, y: 9.2, len: 1.8, big: true, chin: true, w: [1, 1], c: [0, 0, 0], rest: [-6, -3, 0, 0], k: [.2, .17, .14, .12], air: .4, lead: .5, lo: -.6, hi: 1 }, { at: 'hip', x: 0, y: 0, len: 2.6, w: [1, 1], c: [0, 0, 0], rest: [0, 0, 0], air: .5, k: [.2, .17, .14], lo: -.9, hi: 1.1 }], ...o });
  LOOK.jarl = jarl({}); LOOK.jarlFire = jarl({ shield: null, fire: true });
}
