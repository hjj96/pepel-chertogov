'use strict';
/* Белый конь. Стоит у коновязи, с гривы течёт, копыта задом наперёд. Кто сядет, того он увезёт под воду.
   Тело — одна оболочка на живом скелете, как у вожака волков; грива и хвост живут по физике. */
const HRS = {
  f: ramp('#1f3335 #43625b #7a978c #a6beaf #cbdccb #e8f0e0 #fdfff6'), p: ramp('#24403f #4c6e66 #83a094 #b0c7b6 #d3e1d0 #eef4e6 #ffffff'), w: ramp('#12282b #1f4244 #336260 #4f857c #76a897 #a5cbb2 #d3e8cd'),
  m: ramp('#0f2020 #1f3d38 #37594c #5b7d66 #89a585 #bacaa8 #e6ecd0'), g: ramp('#0e1c12 #1c3a1e #33592a #55803a #82a850 #b4cd78'), s: ramp('#0c0f10 #1a2022 #2c3536 #46524f #6b7a71 #9aa796'), v: ramp('#22100f #4a1f20 #7c3a38 #ab6058'), l: ramp('#6d5a62 #a88b92 #d8c2c2 #f4ebe4 #ffffff'),
};
const HJ = {}; for (const n in HRS) HJ[n] = vmat(HRS[n]); for (const n of ['m', 'g', 'f']) HJ[n + 't'] = vmat(Object.assign(HRS[n].slice(), { thin: true }));
/* бочка: [место на хребте (0 — круп, 1 — холка, 2 — затылок), вверх, вниз, вбок] */
const HOBODY = [[-.46, 1.4, 2, 1.6], [-.38, 5, 5.4, 4.4], [-.22, 8, 8.8, 7], [0, 9, 10, 8.2], [.24, 8.2, 10.2, 8.2], [.5, 7.6, 10.8, 8.4], [.76, 8.4, 11.2, 8], [1, 9.2, 11.4, 7.4], [1.24, 8.2, 9.8, 6.2], [1.5, 6.4, 7.4, 4.9], [1.76, 5.2, 5.8, 4.1], [2, 4.6, 4.8, 3.8]];
/* череп: [вперёд, вверх, вниз, вбок]: широкая ганаша, узкий храп, мягкие ноздри */
const HOHEAD = [[-7, 3.2, 3.8, 2.8], [-4.8, 5, 6.6, 4.4], [-2, 5.5, 8.2, 5], [1, 5.3, 8, 5], [3.8, 4.6, 6.4, 4.3], [7, 3.8, 4.7, 3.4], [10.4, 3.3, 3.9, 2.9], [13.4, 3.3, 4, 3.2], [15.6, 2.8, 3.8, 3.1], [17, 1.5, 2.6, 2]];
const HOGEO = { hip: [-15.5, -33], chest: [12.5, -34], neck: [6.4, -7], na: -62, nl: 20 };

/* нога: круп и лопатка начинаются внутри бока; от скакательного сустава шерсть уходит в воду */
function hoLeg(c, n, back, far) {
  const { X, Y, p, k, hip: [hx, hy], chest: [cx, cy] } = c, jx = back ? hx + (far ? 3 : -.6) * k : cx + (far ? 3 : -1.4) * k, jy = back ? hy + 4.4 * k : cy + 8.4 * k, x0 = (back ? -19 + (far ? 5.4 : 0) : 11.4 + (far ? 5 : 0)) * k, pt = p[n + 'p'], l1 = (back ? 11.6 : 12) * k, l2 = (back ? 10.8 : 8.8) * k, m = (back ? 11 : 4.8) * k, al = back ? .1 + pt * .6 : -.16 + pt * .95;
  let fx = X + x0 + p[n + 'x'] * k + (p.sub || 0), fy = Y - 1 + p[n + 'y'] * k; if (p.tread && p[n + 'y'] > -1) fy += p.tread(fx - X); const ox = -Math.sin(al) * m, ay = -Math.cos(al) * m, R = (l1 + l2) * .992, dy = fy + ay - jy, h = Math.sqrt(Math.max(1, R * R - dy * dy)); let hx1 = clamp(fx + ox, jx - h, jx + h); if (Math.abs(dy) > R) { const e = Math.sign(dy) * R * .98; fy += e - dy; } fx = hx1 - ox;
  const kx = fx + ox, ky = fy + ay, e = bones(jx, jy, kx, ky, l1, l2, -1, (back ? 3.4 : .6) * k), z = (far ? -4.6 : back ? 4.4 : 4) * k, v = far ? -1.6 : 0, P = [[back ? hx + 1 * k : cx - .4 * k, back ? hy - 3.4 * k : cy - 2 * k, z - .6 * k], [jx, jy, z], [e[0], e[1], z + .6 * k], [kx, ky, z], [fx, fy - 3.4 * k, z]];
  const prof = back ? [[0, 7, 6.6, 3], [.5, 8.2, 7.6, 4.8], [1, 7.9, 7.2, 5.4], [1.4, 5.8, 5.6, 4.7], [1.8, 3.9, 4, 3.6], [2.2, 2.9, 3.1, 2.9], [2.6, 2.2, 2.5, 2.4], [3, 2, 3, 2.4], [3.3, 1.7, 1.9, 1.9], [3.7, 1.6, 1.7, 1.8], [4, 2.3, 2.5, 2.3]] : [[0, 6.4, 6.4, 3], [.5, 6.8, 6.8, 4.4], [1, 5.4, 5.5, 4.6], [1.35, 4.1, 4.3, 3.9], [1.7, 3, 3.1, 3], [2, 2.9, 2.8, 2.9], [2.3, 2.1, 2.1, 2.2], [2.7, 1.8, 1.9, 1.9], [3, 2.2, 2.4, 2.2], [3.5, 1.8, 2, 2], [4, 2.5, 2.6, 2.4]];
  volHide(seFlat(pathRings(P, prof, k, { seed: n.charCodeAt(1) * 7 + (back ? 3 : 6), jag: .03 }), Y + 1), i => i > 6 ? HJ.w : i > 4 ? HJ.p : HJ.f, { open: true, v: v + .1, tone: (i, j) => (hash2(i, j, 41) - .5) * .3 });
  /* копыто смотрит носком назад */
  const a = clamp(pt, -.6, 2) * 42 * RAD, cs = Math.cos(a), sn = Math.sin(a), gr = Y - 1 + (p.tread ? p.tread(fx - X) : 0) + k, q = (u, w) => [fx + (u * cs - w * sn) * k, Math.min(gr, fy + (u * sn + w * cs) * k)];
  volSlab([q(-2, -3.6), q(1.9, -3.4), q(2.5, 1), q(-4.2, 1)], z - .8 * k, 2 * k, .9 * k, HJ.s, { v: v + .9 }); volStrand([...q(-3.9, -.2), z + 1.4 * k], [...q(2.2, -.2), z + 1.4 * k], .4 * k, .3 * k, HJ.s, v + 1.6);
  /* щётки над копытом: мокрая шерсть, с неё капает */
  for (let i = 0; i < (far ? 3 : 5); i++) { const h = hash2(i, n.charCodeAt(1), 43), u = -2.6 + i * 1.15; volStrand([...q(u * .7, -5), z + 1.6 * k], [...q(u * 1.35 - (p.lag || 0) * .12, -1.4 + h * 1.6), z + 2.2 * k], 1.15 * k, .25 * k, far ? HJ.wt || HJ.w : HJ.mt, v - .3 + (h - .5) * .9); }
  return [fx, fy];
}
/* длинная мокрая прядь по звеньям цепи: широкая у корня, на конце тонкая, между ними вода просвечивает зеленью */
function hoLock(q, z, r0, r1, m, v, k, seed) {
  const n = q.length - 1, P = q.map((o, i) => [o.x, Math.min(o.y, SEFLOOR), z - i * .15 * k]); volHide(seFlat(pathRings(P, Array.from({ length: n * 2 + 1 }, (_, i) => { const u = i / (n * 2), w = lerp(r0, r1, u ** 1.3) * (1 + .22 * Math.sin(u * 5 + seed)); return [i / 2, w, w * 1.1, w * .62]; }), k, { seed, jag: .06 }), SEFLOOR + 2), (i, j) => j > 3 ? HJ.gt : HJ[m], { open: true, v, tone: (i, j) => (hash2(i, j, seed) - .5) * 1.1 });
}
function hoTail(c, root) {
  const { k, sim } = c; if (!sim || !sim.tail) return; const q = hangFrom(sim.tail, root); for (const [dx, dz, w, l, v, t, m] of [[-2.6, -.8, 1.9, .86, -1, 47, 'mt'], [2, -.3, 1.8, .92, -.5, 48, 'gt'], [-.6, .4, 2.4, 1.02, .1, 49, 'mt'], [1.2, 1.1, 1.7, .8, .8, 50, 'mt'], [-1.8, 1.4, 1.4, .7, .4, 51, 'mt']])
    hoLock(q.map((o, i) => { const e = Math.min(1, i * .4) + i * .16; return { x: root[0] + (o.x - root[0]) * l + dx * k * e + Math.sin(i * 1.2 + t + G.t * 1.4) * .5 * k * Math.min(1, i / 2), y: root[1] + (o.y - root[1]) * l }; }), (1.4 + dz) * k, w, .25, m, v, k, t);
}
/* грива: пряди растут от холки до ушей и падают на нашу сторону; каждая накрывает корни следующей */
function hoMane(c) {
  const { at, k, sim, lag } = c, M = sim && sim.mane; for (let i = 0; i < 13; i++) {
    const h = hash2(i, 3, 45), u = i / 12, t = lerp(1.98, 1.02, u), S = at(t), a = S.p(-6 * RAD, 1.02), b = S.p(30 * RAD, 1.04), z = (lerp(4.2, 7.4, u) + 1.2 + (i % 3) * .5) * k; let q; if (M) { const f = u * (M.length - 1), j = Math.min(M.length - 2, f | 0), w = f - j, A = M[j], B = M[j + 1]; q = A.map((o, e) => ({ x: lerp(o.x - A[0].x, B[e].x - B[0].x, w), y: lerp(o.y - A[0].y, B[e].y - B[0].y, w) })); } else q = [0, 1, 2, 3].map(e => ({ x: -e * 1.6 * k, y: e * 5 * k }));
    const l = (.86 + h * .34) * (1 - .3 * Math.abs(u - .4)), L = [{ x: a[0], y: a[1] }, ...q.map((o, e) => ({ x: b[0] + o.x * l + (e ? Math.sin(G.t * 1.6 + i * 1.7 + e) * .35 * k : 0), y: b[1] + o.y * l }))]; hoLock(L, z, 1.7 + h * .5, .3, i % 5 === 2 ? 'gt' : 'mt', (h - .5) * 1.5 + (i & 1 ? .5 : -.3), k, 50 + i);
  }
}
/* голова: длинная, храп мягкий; глаз светится болотным огнём. Чуть повёрнута к нам */
function hoHead(c) {
  const { p, k, lag, G: [gx, gy] } = c, hd = p.hd * RAD, hc = Math.cos(hd), hs = Math.sin(hd), yaw = (17 + Math.sin(G.t * .6) * 2) * RAD, cy = Math.cos(yaw), sy = Math.sin(yaw), jaw = clamp(p.jaw, 0, 1) * 26, S = HJ.s;
  const at = c.pt = (u, v, z = 0) => [gx + (u * hc - v * hs) * k, gy + (u * hs + v * hc) * k, z * k], H = (a, h, s) => at(a * cy - s * sy, -h, a * sy + s * cy), skin = volSkin(H, HOHEAD, SESEC), ON = (L, m, v, e, d) => volPoly(L.map(([a, q]) => skin(a, q * d, e)), m, v);
  volHide(HOHEAD.map(([a, up, dn, w]) => ({ c: H(a, 0, 0), p: SESEC.map(([s, h]) => H(a, h * (h > 0 ? up : jaw > 3 && a > 2 ? dn * .62 : dn), s * w)) })), (i, j) => i > 6 ? HJ.w : HJ.p, { v: .1, tone: (i, j) => (hash2(i, j, 44) - .5) * .35 });
  /* нижняя челюсть на петле */
  if (jaw > 3) { const ja = jaw * RAD, jc = Math.cos(ja), js = Math.sin(ja), JP = (d, h, s) => { const x = d + 2, y = h + 3.4; return H(-2 + x * jc + y * js, -3.4 - x * js + y * jc, s); }; volPoly([H(3, -2.4, 3.2), H(9, -2.4, 2.4), H(15.4, -2.4, 2.2), JP(14.4, -2.6, 1.8), JP(8, -3, 2.4), JP(3, -3, 3.2)], HJ.v, 1.2); volHide([[-3, -2, -8, 4.4], [1.4, -2.6, -7.8, 4.4], [5, -2.8, -6.2, 3.5], [9, -2.8, -5.2, 2.7], [13, -2.6, -5, 2.6], [15, -2.7, -4.2, 1.8]].map(([d, up, dn, w]) => ({ c: JP(d, (up + dn) / 2, 0), p: SESEC.map(([s, h]) => JP(d, (up + dn) / 2 + h * (up - dn) / 2, s * w)) })), i => i > 3 ? HJ.w : HJ.p, { v: -.5 }); for (const [a, b] of [[H(14.4, -2.2, 1.9), H(14.2, -3.6, 1.8)], [JP(13.6, -2.8, 1.8), JP(13.7, -1.4, 1.7)]]) volStrand(a, b, 1 * k, .8 * k, HJ.l, .6); }
  else volLine([H(8, -3.1, 3), H(11, -2.9, 2.9), H(14, -2.4, 3), H(16.4, -1.6, 1.8)], S, 1.3, 2.4);
  /* ноздря, скула, впадина над глазом */
  ON([[13.2, 2.4], [14.2, 1.8], [15.4, 2.1], [15, 2.8], [13.8, 3]], S, .6, .5, 1); ON([[13.4, 2.4], [14.4, 2], [15, 2.4], [14, 2.8]], S, 2, .5, -1);
  for (const d of [-1, 1]) { ON([[-2.2, 1.7], [-.6, 1.05], [1.8, 1.05], [3.2, 1.7], [2.2, 2.5], [-.8, 2.55]], HJ.w, 1.7, .55, d); if ((p.lid ?? 1) >= .3) { const e = skin(.6, 1.85 * d, .9); if (d > 0) { c.eyes.push([e[0], e[1] - 1.4, 5, 1, e[2], hex('#1b2c30')], [e[0] - 1.8, e[1] + .2, 1, 3, e[2], hex('#35534f')], [e[0] + .2, e[1] + .6, 3, 3, e[2] + .1, EYE_NOKK], [e[0] + 1.2, e[1] + .6, 1, 2, e[2] + .2, hex('#f6fff2')]); } } else volLine([skin(-1.6, 1.9 * d, .8), skin(.6, 2.2 * d, .8), skin(2.6, 1.8 * d, .8)], HJ.p, 3.2, 2); ON([[-2.8, 1.4], [-.8, .74], [1.8, .74], [3.6, 1.4], [2, 1.1], [-.8, 1.12]], HJ.p, 4.6, .8, d); }
  /* уши */
  for (const d of [-1, 1]) { const t = .1 + p.ear * 1.1 - Math.sin(G.t * 1.3 + d * 2) * .05, st = Math.sin(t), ct = Math.cos(t), l = 6.8, q = (r, w, n) => H(-4.6 - st * r + ct * n, 4.2 + ct * r + st * n, d * 2.6 + d * .1 * r + w), W = [[-1, 1.5], [1.6, 1.9], [3.6, 1.7], [5.4, 1], [l, .1]]; volHide(W.map(([r, w]) => ({ c: q(r, 0, -.4), p: Array.from({ length: 7 }, (_, j) => { const a = j / 7 * TAU; return q(r, Math.cos(a) * w, (Math.sin(a) - .4) * w * .6); }) })), d > 0 ? HJ.p : HJ.f, { v: d > 0 ? .3 : -.9 }); if (p.ear < .8) volPoly([q(.4, -.8, 1), q(3, -.8, .9), q(5.2, 0, .7), q(3, .8, .9), q(.4, .8, 1)], HJ.v, 1.6); }
  /* чёлка и кувшинка за ухом */
  for (let i = 0; i < 4; i++) { const h = hash2(i, 9, 46), a = skin(-4.6 + i * .5, -.6 + i * .5, 1), sw = Math.sin(G.t * 1.7 + i) * .5 - lag * .12, b = H(-2.4 + i * .9 + sw, 6.2 - i * .5, 1 + i * .5), e = H(-.4 + i * 1.5 + sw * 1.6, 5.4 - i * .5 - h, 1.6 + i * .4); volStrand(a, [b[0], b[1], b[2] + 1.6 * k], 1.4 * k, 1.2 * k, i === 2 ? HJ.gt : HJ.mt, (h - .5) * .8 + .2); volStrand([b[0], b[1], b[2] + 1.6 * k], [e[0], e[1], e[2] + 1.8 * k], 1.2 * k, .2 * k, i === 2 ? HJ.gt : HJ.mt, (h - .5) * .8 + .5); }
  c.lily = skin(-5.6, 1.9, 1.4);
}
const EYE_NOKK = hex('#c8ffd6'); LIT.add(EYE_NOKK);
/* кувшинка: пять лепестков и жёлтая середина. Вплетена в гриву коня */
const LILYB = ['..13..', '.3443.', '34yy43', '14yY42', '.2442.', '..21..'], LILYS = ['.33.', '34y3', '2y42', '.21.'];
function lilyDab(b, x, y, s = 1) { const L = HRS.l, A = s < .8 ? LILYS : LILYB, P = { 1: L[1], 2: L[2], 3: L[3], 4: L[4], y: hex('#f0b93c'), Y: hex('#ffdf82') }; x = rn(x) - (A[0].length >> 1); y = rn(y) - (A.length >> 1); A.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') b.set(x + i, y + j, P[r[i]]); }); }
/* тело тает водой: снизу вверх, клочьями, у края — струи */
function meltInto(b, k, y0, h) { if (k <= 0) return; b.map((c, x, y) => { const u = clamp((y0 - y) / h, 0, 1), n = vnoise(x / 3.4, y / 9 - k * 3, 61) * .55 + hash2(x >> 1, y >> 1, 62) * .2 + u * .5, e = n - k * 1.35; return e < 0 ? 0 : e < .1 ? HRS.w[5] : e < .2 ? mix(c, HRS.w[3], .7) : mix(c, HRS.w[4], Math.min(.7, k * 1.2)); }); }

let _hoTmp = null;
function drawSteed(b, X, Y, p, sim, o = {}) {
  const k = o.k || 1, { hip, chest, neck, na: n0, nl: l0 } = HOGEO, hx = X + (hip[0] + p.px) * k, hy = Y + (hip[1] + p.py) * k, cx = X + (chest[0] + p.cx) * k, cy = Y + (chest[1] + p.cy) * k, tilt = Math.atan2(cy - hy, cx - hx) - Math.atan2(chest[1] - hip[1], chest[0] - hip[0]), ct = Math.cos(tilt), st = Math.sin(tilt), my = (hy + cy) / 2 + (1.6 - p.arch * 6) * k, na = (n0 + p.na) * RAD, nl = (l0 + p.nl) * k, nx = cx + (neck[0] * ct - neck[1] * st) * k, ny = cy + (neck[0] * st + neck[1] * ct) * k, gx = nx + Math.cos(na) * nl, gy = ny + Math.sin(na) * nl;
  const at = spineAt([hx, hy], my, [cx, cy], [nx, ny], [gx, gy], HOBODY, k), c = { b, X, Y, p, k, at, lag: p.lag || 0, eyes: [], hip: [hx, hy], chest: [cx, cy], G: [gx, gy], sim }; SEFLOOR = Y - 1; volBegin(b);
  const Z = [hoLeg(c, 'h2', true, true), hoLeg(c, 'f2', false, true)], S0 = at(-.4), root = [S0.x + S0.N[0] * 3 * k, S0.y + S0.N[1] * 3 * k]; hoTail(c, root);
  volHide(seFlat(HOBODY.map(q => { const S = at(q[0]); return { c: [S.x, S.y, -k], p: SEANG.map(a => S.p(a)) }; }), Y + 1), (i, j) => j > 5 ? HJ.w : j < 2 ? HJ.p : HJ.f, { open: true, tone: (i, j) => (hash2(i, j, 42) - .5) * .4 });
  Z.push(hoLeg(c, 'h1', true, false), hoLeg(c, 'f1', false, false)); hoHead(c); hoMane(c); volLight({ gap: 4 }); volPut(b);
  const eyes = volEyes(b, c.eyes, 2.4 * k).slice(4, 6); if (c.lily && !o.plain) lilyDab(b, c.lily[0], c.lily[1], k); if (p.melt) meltInto(b, p.melt, Y, 74 * k);
  const crest = [1.98, 1.66, 1.34, 1.04].map(t => { const q = at(t).p(30 * RAD, 1.04); return [q[0], q[1]]; });
  return { eyes, head: [gx, gy], tip: c.pt(16, 1), root, crest, feet: Z, body: [(hx + cx) / 2, my], chest: [cx, cy], hip: [hx, hy], back: at(.5).p(0, 1) };
}

/* ---------- движения ---------- */
const H_STAND = wpose({ na: 6, hd: 44, ear: .1 });
{
  const def = (n, a) => { a.ch = WCH; ANIM[n] = a; }, st = o => ({ ...H_STAND, ...o }), hk = (t, o, e) => e ? [t, wpose(st(o)), e] : [t, wpose(st(o))];
  /* свеча: осел на зад, взвился, помолотил копытами и рухнул вперёд */
  def('hoRear', [[0, wpose(H_STAND)], hk(.2, { px: 1, py: 4, cx: -2, cy: 3, na: 2, hd: 52, ear: .6 }), hk(.52, { px: 3, py: 7, cx: -11, cy: -20, arch: -.3, na: -10, nl: -2, hd: 26, ear: 1, jaw: .5, f1x: -4, f1y: -34, f1p: 1.5, f2x: 0, f2y: -26, f2p: 1.3, h1x: 3, h2x: 3 }, easeOut), hk(.7, { px: 3, py: 6, cx: -13, cy: -24, arch: -.4, na: -14, nl: -1, hd: 18, ear: 1, jaw: .7, f1x: 2, f1y: -30, f1p: .7, f2x: -5, f2y: -34, f2p: 1.7, h1x: 3, h2x: 3 }), hk(.9, { px: 3, py: 6, cx: -13, cy: -23, arch: -.4, na: -12, nl: -1, hd: 24, ear: 1, jaw: .6, f1x: -4, f1y: -36, f1p: 1.7, f2x: 3, f2y: -28, f2p: .8, h1x: 3, h2x: 3 }), hk(1.08, { px: 2, py: 4, cx: -6, cy: -12, na: -4, hd: 34, ear: .8, jaw: .5, f1x: 3, f1y: -16, f1p: .6, f2x: 2, f2y: -18, f2p: .7, h1x: 2, h2x: 2 }), hk(1.22, { px: 0, py: -1, cx: 2, cy: 4, arch: .3, na: 12, hd: 56, ear: .6 }, stab), [1.6, wpose(H_STAND)]]);
  /* опустил голову к воде и пьёт */
  def('hoDrink', [[0, wpose(H_STAND)], hk(.7, { cy: 3, na: 66, nl: 6, hd: 62, f1x: 4 }), hk(1.4, { cy: 4, na: 98, nl: 9, hd: 66, f1x: 6, ear: .3 }), hk(2.4, { cy: 4, na: 99, nl: 9, hd: 63, f1x: 6, ear: .2 }), hk(3.4, { cy: 4, na: 98, nl: 9, hd: 67, f1x: 6, ear: .4 }), hk(4.2, { cy: 2, na: 40, nl: 4, hd: 50, f1x: 3 }), [4.8, wpose(H_STAND)]]);
  /* поклон: подогнул переднюю, опустил шею */
  def('hoBow', [[0, wpose(H_STAND)], hk(.5, { cx: -2, cy: 9, py: -1, na: 60, nl: 3, hd: 70, f1x: 9, f2x: -8, f2y: -5, f2p: 1.4 }), hk(1.5, { cx: -2, cy: 10, py: -1, na: 64, nl: 3, hd: 72, f1x: 9, f2x: -8, f2y: -5, f2p: 1.4 })]);
}
const cycSteed = v => clamp(30 + Math.abs(v) * .5, 40, 150);
/* шаг, рысь и галоп */
function steedGait(p, ph, v) {
  v = Math.abs(v); const g = clamp((v - 90) / 40, 0, 1), d = lerp(.6, .28, g), a = Math.min(21, d * cycSteed(v) / 2), lift = lerp(6, 16, g), u = ph / TAU, w = clamp(v / 30, 0, 1), c = q => Math.cos((u - q) * TAU);
  [['h1', 0, 0], ['h2', .5, .12], ['f1', .75, .42], ['f2', .25, .54]].forEach(([n, t, l], i) => { const f = footAt(u - lerp(t, l, g), d, a * w, lift * w, g * .7); p[n + 'x'] += f[0] + (i < 2 ? -g * 2 : g * 4); p[n + 'y'] += f[1]; p[n + 'p'] += f[2]; });
  const bob = Math.cos((u - .13) * TAU * 2) * .9; p.arch += g * c(.93) * .9; p.px += g * c(.93) * 4; p.cx -= g * c(.93) * 2; p.py += lerp(bob, c(.17) * 3.4 - 2, g); p.cy += lerp(-bob, c(.62) * 3.4 - 2, g); p.na += c(.5) * -11 * g + bob * 2.4 + g * 18; p.nl += g * 2.4; p.hd += c(.5) * 9 * g - g * 20; p.ear += g * .7; p.tl += g * 52 + c(.4) * 8; p.stepping = true; return p;
}
const HTAIL = { rest: [34, 14, 6, 3, 1, 0], k: [.26, .2, .16, .13, .11, .09], air: .7, lead: .5, bend: .5, lo: -.7, hi: 1.5 }, HMANE = { rest: [26, 14, 8], k: [.28, .2, .15], air: .75, lead: .45, bend: .6, lo: -.8, hi: 1.6 };
class Steed extends Actor {
  constructor(x) { super(x, null, 196, 138, 92, 122); this.k = 1; this.tail = new Chain(5.4, { ...HTAIL, rest: [...HTAIL.rest] }); this.mane = [0, 1, 2, 3].map(i => new Chain(4.9 - i * .35, { ...HMANE })); this.root = [this.ox - 26, this.oy - 40]; this.crest = [[24, -62], [22, -56], [20, -48], [14, -42]].map(([a, b]) => [this.ox + a, this.oy + b]); this.state = 'stand'; this.melt = 0; this.pose = null; this.home = x; }
  set(s) { this.state = s; this.t = 0; this.done = false; }
  simCloth(dt) { if (this.jk) { this.jt += dt; if (this.jt > .45) this.jk = 0; } const q = this.lastP || H_STAND, wag = Math.sin(G.t * 1.7 + this.home) * 7 + (Math.sin(G.t * .53) > .86 ? Math.sin(G.t * 11) * 16 : 0); this.tail.rest = HTAIL.rest.map((r, i) => r + q.tl * (1 - i * .1) + wag * (i + 1) / 6); this.tail.step(this.wx(this.root[0]), this.wy(this.root[1]), this.face, 0, dt); this.mane.forEach((m, i) => m.step(this.wx(this.crest[i][0]), this.wy(this.crest[i][1]), this.face, 0, dt)); }
  /* поза на кадр: стоит, дышит, переступает; бежит — ноги сами */
  show(p, key, dur = .16) {
    p = { ...p }; const q = G.t + this.home, b = Math.sin(q * 1.5); p.cy += b * .5; p.na += b * 1.4; const c = Math.floor(q / 1.9), u = q / 1.9 - c; if (hash2(c, 5, 63) > .45 && u < .16) p.ear += Math.sin(u / .16 * TAU) * .6; p.lid = q % 4.7 < .14 ? 0 : 1;
    if (Math.abs(this.vx) > 6) { key += 'w'; steedGait(p, this.ph, this.vx); } p = this.flow(p, key, flowPose, dur); const j = this.joltNow(); if (j) p = wolfJolt(p, j * .5); if (this.pf !== this.face) { if (this.pf) this.turnT = G.ft; this.pf = this.face; } const w = 1 - (G.ft - (this.turnT ?? -9)) / .22; if (w > 0 && w <= 1) p = wolfTurn(p, w * .9);
    p = { ...p }; this.plantFeet(p, this.face, LEGS4); const [ox, oy, N] = this.spring(this.x * this.face + p.cx, this.y + p.cy, p.rot, 4); p.nl += clamp(ox * .8, -2, 2); p.na += oy * 2.4; p.hd = this.steady(N, p.hd + ox * 3 + oy * 2, 3); p.lag = clamp(this.vx * this.face / 30, -3, 7); p.melt = this.melt; p.tread = this.lift || Math.abs(ground(this.x) - this.y) >= 1 ? null : v => clamp(-treadAt(this.x + v * this.face) - this.y, -7, 7); this.lastP = p;
    this.rx = this.ox; this.ry = this.oy; const sim = { tail: this.loc(this.tail), mane: this.mane.map(m => this.loc(m)) }, m = drawSteed(this.buf.clear(), this.rx, this.ry, p, sim); this.root = m.root; this.crest = m.crest; this.tip = m.tip; this.head = m.head; this.eyes = this.melt > .3 ? [] : m.eyes; this.back = m.back; this.finish();
  }
  /* бег: фаза шага копится от пройденного пути */
  move(dt) { this.x += this.vx * dt; this.ph += Math.abs(this.vx) * dt / cycSteed(this.vx) * TAU; if (!this.lift) this.y = ground(this.x); }
}

/* ---------- у коновязи ---------- */
Object.assign(SFX, {
  neigh: (v, p, a) => { a.o({ w: 'sawtooth', f: 1040, f2: 430, d: .95, a: .05, v: .1 * v, lp: 2300, trem: 15, pan: p, echo: .35 }); a.o({ w: 'triangle', f: 1560, f2: 640, d: .7, a: .06, v: .05 * v, trem: 15, pan: p, echo: .3 }); a.n({ type: 'bandpass', f: 1500, f2: 700, d: .8, a: .06, v: .1 * v, q: 1.4, pan: p }); },
  snort: (v, p, a) => { a.n({ type: 'bandpass', f: 520, f2: 260, d: .34, a: .02, v: .3 * v, q: 1, pan: p }); a.o({ w: 'sawtooth', f: 84, f2: 60, d: .3, a: .02, v: .08 * v, lp: 500, trem: 26, pan: p }); },
  hoof: (v, p, a) => { a.o({ f: 190, f2: 84, d: .09, v: .3 * v, pan: p }); a.n({ type: 'lowpass', f: 900, f2: 300, d: .07, v: .2 * v, pan: p }); },
  deep: (v, p, a) => { a.o({ f: 62, f2: 34, d: 1.6, a: .1, v: .5 * v }); a.n({ type: 'lowpass', f: 260, f2: 90, d: 1.7, a: .12, v: .4 * v }); for (let i = 0; i < 7; i++) a.o({ f: 260 + i * 70, f2: 520 + i * 80, d: .07, v: .05 * v, dl: .3 + i * .17 }); },
});
const STEEDX = 1962, MOUNT = { s: 'stand', t: 0, idle: 4, drink: 0, dark: 0, x0: 0, y0: 0, hoof: 0 }, BECK = new Steed(STEEDX);
const steedSay = (s, c = C.ember[3]) => FX.text(BECK.x + 12 * BECK.face, BECK.y - 84, s, c);
const steedSeat = () => { const h = BECK, b = h.back || [h.rx, h.ry - 41], m = h.lift || 0; return [h.wx(b[0]) - 3 * h.face, h.wy(b[1]) + m + 15]; };
function steedPrompt() {
  const q = MOUNT, h = BECK; if (G.taken.steed || q.s !== 'bow' && q.s !== 'stand' || h.melt > .1 || P.air || Math.abs(P.x - STEEDX) > 34 || Math.abs(P.y - h.y) > 10) return null;
  return G.taken.nokkname ? { s: 'Назвать по имени', x: STEEDX, up: 92, run: nameSteed } : { s: 'Сесть верхом', x: STEEDX, up: 92, run: () => { P.inv = 9; P.face = Math.sign(h.x - P.x) || h.face; pSet('ride'); Object.assign(q, { s: 'mount', t: 0, x0: P.x, y0: P.y, stuck: 0, rode: 0 }); snd('jump'); } };
}
function nameSteed() {
  const q = MOUNT, h = BECK; P.face = Math.sign(h.x - P.x) || 1; if (Math.abs(P.x - h.x) < 24) P.x = h.x - P.face * 24; pSet('cast'); P.act = 'heroOffer'; P.inv = 4; FX.text(P.x, P.y - 62, 'Нёкк!', C.gold[3]); snd('horn', P.x, .3); q.s = 'named'; q.t = 0; q.neigh = 0; h.face = -P.face; later(1.1, () => { if (P.state === 'cast') pSet('move'); });
}
const steedSplash = (x, n = 14, up = 130) => { const y = ground(x); for (let i = 0; i < n; i++) part(x + rnd(-12, 12), y - rnd(0, 8), rnd(-70, 70), rnd(-up, -20), rnd(.4, .9), pick(WETC), { g: 420, wet: true, floor: false }); plashAt(x, Math.min(3, n / 6)); };
function updSteed(dt) {
  const q = MOUNT, h = BECK; q.dark += clamp((q.s === 'under' ? 1 : 0) - q.dark, -dt * 1.5, dt * 2.6); if (G.taken.steed && q.s !== 'named' || Math.abs(P.x - h.x) > 620 && ['stand', 'bow', 'hide'].includes(q.s)) return; q.t += dt; h.t += dt; h.flash = Math.max(0, h.flash - dt); const near = Math.abs(P.x - STEEDX), s = q.s;
  if (s === 'stand' || s === 'bow') {
    h.x = STEEDX; h.y = ground(h.x); h.vx = 0; h.lift = 0; h.sink = 0; h.melt = Math.max(0, h.melt - dt * 1.1); if (near < 240 && near > 12 && !q.drink) h.face = Math.sign(P.x - h.x); const by = near < 58 && Math.abs(P.y - h.y) < 40 && !G.foes.some(f => f.aware && !f.dead && Math.abs(f.x - P.x) < 150);
    if (s === 'stand') { if (by && q.t > .5) { q.s = 'bow'; q.t = 0; q.drink = 0; snd('snort', h.x, .7); } else if (q.drink) { q.drink += dt; if (q.drink > 4.8) { q.drink = 0; q.idle = rnd(5, 11); } } else if ((q.idle -= dt) < 0 && near > 80) { q.drink = .01; } }
    else if (!by && near > 74) { q.s = 'stand'; q.t = 0; }
  } else if (s === 'hide') { h.melt = Math.min(1.2, h.melt + dt * 3.4); if (q.t > 3 && near > 120) { q.s = 'stand'; q.t = 0; } }
  else if (s === 'mount') { const u = Math.min(1, q.t / .48), k = smooth(u), S = steedSeat(); P.x = lerp(q.x0, S[0], k); P.y = lerp(q.y0, S[1], k) - Math.sin(u * Math.PI) * 24; if (u >= 1) { q.s = 'rear'; q.t = 0; q.neigh = 0; snd('land', h.x, .8); h.jolt(1, .4); buzz('hit'); } }
  else if (s === 'rear') { if (h.face > 0 && q.t > .78) { h.face = -1; h.turnT = -9; h.pf = -1; } if (q.t > .62 && !q.neigh) { q.neigh = 1; snd('neigh', h.x, 1.1); shake(1.4); } if (q.t > 1.6 && !q.down) { q.down = 1; snd('hoof', h.x, 1.6); FX.dust(h.x - 16, 10, 18, 40); shake(2.4); } if (q.t > 2) { q.s = 'go'; q.t = 0; q.down = 0; } }
  else if (s === 'go') { h.vx = lerp(h.vx, -(q.t < .3 ? 90 : 235), 1 - Math.exp(-5 * dt)); h.move(dt); if ((q.hoof -= Math.abs(h.vx) * dt) < 0) { q.hoof = 24; snd('hoof', h.x, .9); if (h.x < 1880) steedSplash(h.x - 14, 5, 80); else FX.dust(h.x + 10, 3, 8, 20); } if (h.x < 1888) { q.s = 'leap'; q.t = 0; q.x1 = h.x; q.y1 = h.y; snd('jump', h.x, 1.2); snd('neigh', h.x, .6); } }
  else if (s === 'leap') { const u = Math.min(1, q.t / .56); h.x = lerp(q.x1, 1836, u); h.y = lerp(q.y1, ground(1836), u); h.lift = -Math.sin(u * Math.PI) * 30; h.ph += dt * 4; if (u >= 1) { h.lift = 0; h.vx = 0; q.s = 'dive'; q.t = 0; steedSplash(h.x, 40, 260); steedSplash(h.x - 20, 20, 190); snd('splash', h.x, 1.6); snd('deep'); shake(5); buzz('big'); } }
  else if (s === 'dive') { h.sink = 150 * q.t * q.t + 60 * q.t; h.melt = clamp(q.t * 1.1 - .1, 0, 1); P.sink = Math.max(0, h.sink - 22); if (Math.random() < dt * 40) steedSplash(h.x + rnd(-24, 24), 2, 60); if (q.t > .85) { q.s = 'under'; q.t = 0; P.sink = 160; } }
  else if (s === 'under') { P.sink = 160; if (q.t > 1.9) { q.s = 'stand'; q.t = 0; q.drink = 0; q.idle = 6; h.melt = 1.1; h.face = 1; P.sink = 0; P.x = 1824; P.y = ground(1824); P.face = 1; P.inv = 1.4; P.hp = Math.max(1, Math.round(P.hp - maxHp() * .34)); P.chip = P.hp; P.lastHit = 0; pSet('downed'); P.air = false; P.did = true; P.t1 = P.t - .02; steedSplash(1824, 24, 120); snd('splash', 1824, 1.1); snd('hurt'); FX.text(P.x, P.y - 60, 'Он не возит. Он топит.', C.ember[3]); G.taken.dunked = 1; saveGame(); } }
  else if (s === 'named') { if (q.t > .5 && !q.neigh) { q.neigh = 1; snd('neigh', h.x, 1.2); shake(1.6); } if (q.t > 1.5) { h.melt = clamp((q.t - 1.5) / 1.5, 0, 1.2); if (Math.random() < dt * 60) part(h.x + rnd(-26, 26), h.y - rnd(4, 70) * (1 - h.melt * .7), rnd(-20, 20), rnd(-30, 20), rnd(.5, 1.1), pick(WETC), { g: 260, wet: true }); } if (q.t > 3.1 && !G.taken.steed) { G.taken.steed = 1; steedSplash(h.x, 34, 170); snd('splash', h.x, 1.3); snd('win'); lamp(h.x, h.y - 20, 90, '#c8ffd6', .6); gain('bridle'); saveGame(); q.s = 'gone'; } }
  if (P.state === 'ride' && ['rear', 'go', 'leap', 'dive'].includes(q.s)) { const S = steedSeat(); P.x = S[0]; P.y = S[1]; P.face = h.face; } if (!G.taken.steed) h.simCloth(dt);
}
/* руки приросли к гриве: соскочить нельзя */
function steedRide(dt) { P.inv = 9; P.vx = P.vy = 0; P.air = false; P.st = Math.min(maxSt(), P.st + 30 * dt); for (const k of ['use', 'heal', 'item', 'arm', 'light', 'heavy']) I.take(k); if (['jump', 'roll', 'block', 'drop'].filter(k => I.take(k)).length && ['rear', 'go'].includes(MOUNT.s) && !MOUNT.stuck) { MOUNT.stuck = 1; FX.text(P.x, P.y - 64, 'Руки приросли к гриве!', C.ember[3]); snd('straw', P.x); } }
const P_STEED = pose({ ln: 6, hy: 1, hdx: 1, ax: 9, ay: 6, ab: 5, wa: -132, bx: 13, by: 6, bb: 3, sf: .5, f1x: 5, f1y: 0, f1p: -.2, f2x: 5, f2y: 0, f2p: -.2, kn: 5 }), P_STEEDUP = pose({ ln: 24, hx: 2, hy: 1, hdx: 3, nod: -14, ax: 13, ay: 3, ab: 5, wa: -120, bx: 15, by: 2, bb: 3, sf: .5, f1x: 2, f1y: -1, f2x: 2, f2y: -1, kn: 6 }), P_STEEDFLY = pose({ ln: -10, hx: -2, hy: -2, hdx: -2, nod: -16, ax: 6, ay: -8, ab: 5, wa: -96, bx: 12, by: -6, bb: 3, sf: .5, f1x: 7, f1y: -3, f2x: 7, f2y: -3 });
function steedPose() {
  const q = MOUNT, s = q.s, t = q.t; if (s === 'mount') return mixPose(airPose(arm().hold), P_STEED, smooth((t / .48 - .6) / .4)); let p = { ...P_STEED };
  if (s === 'rear') p = mixPose(P_STEED, P_STEEDUP, smooth((t - .2) / .5) * (1 - smooth((t - 1.36) / .3))); else if (s === 'go') { const b = Math.sin(BECK.ph); p.sy = b * 1.6; p.ln += b * 4 + 5; p.by += b; p.nod = -b * 5; } else if (s === 'leap' || s === 'dive') p = mixPose(P_STEED, P_STEEDFLY, s === 'dive' ? 1 : smooth(t / .3)); return p;
}
function drawBeck(X, Y, w, SX, SY) {
  const q = MOUNT, h = BECK; if (G.taken.steed && q.s !== 'named' || h.melt >= 1.1 || q.s === 'under' || Math.abs(X(h.x) - w / 2) > w / 2 + 110) return; let p, key = q.s, dur = .18; const t = q.t;
  if (q.s === 'bow') p = sample('hoBow', Math.min(t, 1.4)); else if (q.s === 'mount') p = sample('hoBow', 1.4); else if (q.s === 'rear') { p = t < .2 ? { ...H_STAND } : sample('hoRear', (t - .2) * .86); } else if (q.s === 'named') p = t < .3 ? { ...H_STAND } : sample('hoRear', Math.min(1.5, (t - .3) * .9)); else if (q.s === 'leap' || q.s === 'dive') { const u = q.s === 'dive' ? 1 : t / .56, a = 1 - u; p = wpose({ px: 0, py: -3 + 4 * u, cx: 2, cy: -9 * a + 9 * u, na: 26 - 10 * a, nl: 3, hd: 26 + 26 * u, ear: 1, tl: 60, f1x: 14 - 5 * u, f1y: -17 + 6 * u, f1p: .5, f2x: 10, f2y: -21 + 6 * u, f2p: .8, h1x: -13, h1y: -7, h1p: 1.1, h2x: -10, h2y: -9, h2p: 1 }); p.stepping = true; }
  else if (q.drink) p = sample('hoDrink', q.drink); else { p = { ...H_STAND }; const d = Math.abs(P.x - h.x); if (d < 200) { const k = smooth((200 - d) / 90); p.na -= 7 * k; p.hd -= 8 * k; p.ear -= .1 * k; } }
  h.show(p, key, dur); const F = h.face, cv = h.cv; g.save(); if (h.sink > 0) { g.beginPath(); g.rect(0, 0, w, Y(ground(h.x)) + 1); g.clip(); } if (!h.lift && !h.sink && h.melt < .4) { g.globalAlpha = .3; g.fillStyle = '#0a0b07'; g.fillRect(X(h.x) - 27, Y(h.y) - 1, 54, 2); g.fillRect(X(h.x) - 22, Y(h.y) + 1, 44, 1); g.globalAlpha = 1; } g.translate(SX(h.x - h.rx * F), SY(h.y + (h.lift || 0) + (h.sink || 0) - h.ry)); g.scale(F, 1); g.drawImage(cv, 0, 0); g.restore();
  if (h.eyes.length) addLight(h.wx(h.eyes[0]), h.wy(h.eyes[1]), 22, '#c8ffd6', .5, .35);
}
/* под водой темно, вверх бегут пузыри */
function steedOver(w, h) {
  const k = MOUNT.dark; if (k <= 0) return; g.globalAlpha = Math.min(1, k * 1.15); g.fillStyle = '#04100f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 22; i++) { const s = .5 + hash2(i, 1, 64), y = h - ((G.t * 90 * s + hash2(i, 2, 64) * h * 1.3) % (h * 1.3)), x = w * hash2(i, 3, 64) + Math.sin(G.t * 3 * s + i) * 5, r = 1 + (hash2(i, 4, 64) * 3 | 0); g.globalAlpha = k * .5; g.fillStyle = '#5f9484'; g.fillRect(x - r, y - r, r * 2, 1); g.fillRect(x - r, y + r, r * 2, 1); g.fillRect(x - r - 1, y - r + 1, 1, r * 2 - 1); g.fillRect(x + r, y - r + 1, 1, r * 2 - 1); g.fillStyle = '#d3e8cd'; g.fillRect(x - r, y - r + 1, 1, 1); }
  if (MOUNT.t > .5) { g.globalAlpha = k * smooth((MOUNT.t - .5) / .4); for (const d of [-1, 1]) { g.fillStyle = '#c8ffd6'; g.fillRect((w >> 1) + d * 16 - 4, (h * .42) | 0, 8, 8); } } g.globalAlpha = 1;
}
/* сталь проходит сквозь него, как сквозь воду */
function steedSmite(x0, x1, y1, w, o, y0) { const h = BECK, q = MOUNT; if (o.foe || G.taken.steed || !['stand', 'bow'].includes(q.s) || h.melt > .2 || x1 < h.x - 26 || x0 > h.x + 26 || y1 < h.y - 60 || y0 > h.y) return 0; q.s = 'hide'; q.t = 0; q.drink = 0; steedSplash(h.x, 22, 150); snd('splash', h.x, 1); steedSay('Клинок прошёл, как сквозь воду'); return 1; }

/* узда */
CHARMS.bridle = { name: 'Узда водяного коня', what: 'Вода и топь не замедляют шаг. И кувырок по воде длиннее.', mod: { wade: 1 } };
PITICON.bridle = b => { const L = CLOTH.wool, A = HUE.gold; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, x = 11 + Math.cos(a) * 7.4, y = 11 + Math.sin(a) * 7.8; b.rect(x, y, 2, 2, hex(i % 5 ? '#6e4a2c' : '#a87c46')); } b.path([5, 8, 17, 13], hex('#6e4a2c'), 2); b.path([4, 14, 1, 21], hex('#6e4a2c'), 2); b.path([18, 15, 22, 21], hex('#6e4a2c'), 2); for (const [x, y] of [[4, 8], [16, 13], [4, 14], [17, 6]]) { b.rect(x, y, 3, 3, A[4]); b.set(x, y, A[5]); } lilyDab(b, 12, 4, .7); };
HOWTO.bridle = 'Белый конь в Топи отдаст её тому, кто знает его имя.'; PRIZES.push('bridle');
/* погасший фонарь в хозяйском месте: гость оставил его, на донце — имя */
const namePrompt = () => HOMES[0].k > .5 && !G.taken.nokkname && Math.abs(P.x - FEAST.seat) < 22 && !P.air && P.y > -14 ? { s: 'Осмотреть фонарь', x: FEAST.seat, up: 60, run: () => strollTo(FEAST.seat + 14, () => { P.face = -1; pSet('cast'); P.act = 'heroOffer'; P.inv = 2; snd('lanRing', FEAST.seat, 1); later(.8, () => { G.taken.nokkname = 1; FX.text(FEAST.seat, -74, 'На донце нацарапано: НЁКК', C.gold[3]); lamp(FEAST.seat, -34, 80, '#c8ffd6', .7); snd('lanLit', FEAST.seat, .8); saveGame(); }); later(1.2, () => { if (P.state === 'cast') pSet('move'); }); }) } : null;
