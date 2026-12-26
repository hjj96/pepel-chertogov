'use strict';
/* Летучие: ворон-падальщик и блуждающий огонь. Те же светящиеся квадраты глаз, что у героя, живые крылья, хвост и пламя. */

const GOR = { f: ramp('#08090c #14181f #232b37 #38434f #566473'), beak: ramp('#2a2620 #57503f #8d846a'), leg: ramp('#1d1a16 #4a4335'), eye: hex('#ff6a42') };
LIT.add(GOR.eye);
/* open — крылья раскрыты, up — взмах (1 — верх), tip — отставание кисти, fold — сложены назад в пике, tilt — наклон тела (больше — клювом вниз),
   hd — клюв вниз, nx, ny — вынос головы, caw — пасть, legs — лапы вперёд, fan — раскрыт хвост, sway — хвост отстаёт, bend — перья гнутся навстречу взмаху */
const GORB = { open: 1, up: 0, tip: 0, tilt: 0, fold: 0, nx: 0, ny: 0, hd: 0, caw: 0, legs: 0, lid: 1, fan: .5, sway: 0, bend: 0, stand: 0, dy: 0, puff: 0 }, GCH = Object.keys(GORB), gorPose = o => ({ ...GORB, ...o });
const mixGor = (a, b, u) => { const o = {}; for (const k of GCH) o[k] = lerp(a[k], b[k], u); return o; };
function drawGor(b, X, Y, p) {
  const K = GOR.f, a = p.tilt * RAD, c = Math.cos(a), s = Math.sin(a), oy = Y + p.dy, R = (u, v) => [X + u * c - v * s, oy + u * s + v * c], mix2 = (A, B, u) => [lerp(A[0], B[0], u), lerp(A[1], B[1], u)];
  const wing = far => {
    const z = far ? -1 : 1, q = p.up * 58 + 8, t1 = q * RAD, t2 = (q + p.tip * .5 + 6) * RAD, t3 = (q + p.tip * 1.1) * RAD, d = (t, r) => (-Math.sin(t) + z * Math.cos(t) * .32) * r;
    const S0 = [3, -3 + z * .7], E0 = [S0[0] - 3, S0[1] + d(t1, 9)], W0 = [E0[0] + 4.4, E0[1] + d(t2, 9)], T0 = [W0[0] - 11 - Math.abs(p.tip) * .02, W0[1] + d(t3, 16)];
    const Sf = [3, -3 + z * .7], Ef = [-2.6, -7 + z * 1.4], Wf = [-1, -9.4 + z * 2.4], Tf = [-25, -10 + z * 4.4], Sc = [2.4, -2.6], Ec = [-3.4, -4], Wc = [1.4, .4], Tc = [-17, 4.6];
    const at = (O, F, C) => mix2(C, mix2(O, F, p.fold), p.open), S = at(S0, Sf, Sc), E = at(E0, Ef, Ec), W = at(W0, Wf, Wc), T = at(T0, Tf, Tc), k0 = far ? 0 : 1, g = (u, v) => R(u, v);
    if (far && p.open < .2) return;
    /* маховые: у каждого своё начало на кости и свой конец; крайние длинные и рваные, ближние к телу короче */
    const n = 9, tip = [T[0] - W[0], T[1] - W[1]], tl = Math.hypot(tip[0], tip[1]) || 1, out = Math.min(1, p.open * 1.2), arm = u => u < .5 ? mix2(S, E, u * 2) : mix2(E, W, u * 2 - 1);
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), prim = i >= 4, base = prim ? mix2(W, T, (u - .5) * .5) : arm(.1 + u * 1.8), k = prim ? (u - .5) * 2 : 0, bx = lerp(-1, tip[0] / tl, prim ? smooth(.25 + k * .75) : .1), by = lerp(.16, tip[1] / tl, prim ? smooth(.25 + k * .75) : .1), bl = Math.hypot(bx, by) || 1;
      const len = lerp(prim ? lerp(14, tl * .82, k) : lerp(9, 13, u * 2), prim ? 11 : 8, 1 - out) * (i % 2 ? .93 : 1), ex = base[0] + bx / bl * len, ey = base[1] + by / bl * len + p.bend * (1.2 + u * 2.6) * out, nx = -by / bl, ny = bx / bl, w = prim ? 1.7 : 2.2, m = [lerp(base[0], ex, .62) + p.bend * .1, lerp(base[1], ey, .56)];
      b.poly([...g(base[0] + nx * w, base[1] + ny * w), ...g(m[0] + nx * w * 1.1, m[1] + ny * w * 1.1), ...g(ex, ey), ...g(m[0] - nx * w * .9, m[1] - ny * w * .9), ...g(base[0] - nx * w, base[1] - ny * w)], K[far ? 0 : i % 2 ? 1 : 0]);
      if (!far && i % 2) { const A = g(base[0], base[1]), B = g(lerp(base[0], ex, .7), lerp(base[1], ey, .7)); b.path([...A, ...B], K[2]); }
    }
    /* кроющие перья и плечо */
    const A = g(...S), B = g(...E), C = g(...W), D = g(...mix2(W, T, .42)); b.capsule(A[0], A[1], 2.9, B[0], B[1], 2.5, K[k0]); b.capsule(B[0], B[1], 2.5, C[0], C[1], 2.2, K[k0]); b.capsule(C[0], C[1], 2.1, D[0], D[1], .9, K[k0]);
    if (!far) { b.capsule(A[0], A[1] - .6, 1.7, B[0], B[1] - .5, 1.4, K[2]); b.capsule(B[0], B[1] - .5, 1.4, C[0], C[1] - .5, 1.2, K[2]); b.path([A[0], A[1] - 2, B[0], B[1] - 2, C[0], C[1] - 1.6], K[3]); }
  };
  wing(true);
  /* хвост веером: пять перьев, крайние темнее */
  for (const i of [-2, 2, -1, 1, 0]) { const w = i * (3 + p.fan * 9) * RAD + p.sway * (.7 + Math.abs(i) * .1) * RAD, l = 14 - Math.abs(i) * 1.2, ux = -Math.cos(w), uy = Math.sin(w) + .1, A = R(-6, -.4 + i * .5), M = R(-6 + ux * l * .7, -.4 + i * .5 + uy * l * .7), B = R(-6 + ux * l, i * .5 + uy * l); b.capsule(A[0], A[1], 1.5, M[0], M[1], 1.9, K[Math.abs(i) > 1 ? 0 : i ? 1 : 0]); b.capsule(M[0], M[1], 1.9, B[0], B[1], .6, K[Math.abs(i) > 1 ? 0 : i ? 1 : 0]); if (!i) b.path([...A, ...B], K[1]); }
  /* лапы: поджаты, вперёд когтями или стоят */
  const claw = far => { const L = GOR.leg, c0 = far ? L[0] : L[1], o = far ? 2 : 0, H = R(-1 + o, 3.6), ks = p.stand, F = mix2(mix2(R(-6 + o, 6.6), R(7 + o, 9.4), p.legs), [X + 1 + o * 1.6, Y + 11], ks), M = mix2(mix2(R(-4 + o, 5.4), R(2 + o, 7.6), p.legs), [X - .6 + o * 1.4, Y + 6.6 + p.dy * .5], ks); b.capsule(H[0], H[1], 1.7, M[0], M[1], 1.1, K[far ? 0 : 1]); b.capsule(M[0], M[1], .8, F[0], F[1], .7, c0); const f = ks > .5 ? [[3.4, 0], [2.4, -.2], [-2, 0]] : p.legs > .4 ? [[3, 1.4], [2.4, 2.8], [-.4, 2.8]] : [[-2.4, .8], [-2, 1.8]]; for (const [u, v] of f) { b.capsule(F[0], F[1], .6, F[0] + u, F[1] + v, .3, c0); if (p.legs > .4 && ks < .5) b.set(rn(F[0] + u), rn(F[1] + v), GOR.beak[2]); } };
  claw(true);
  /* тело: ровное брюхо, светлая спина */
  const h0 = R(-5, .4), h1 = R(4.4, -.2), pf = 1 + p.puff * .12; b.capsule(h0[0], h0[1], 4.2 * pf, h1[0], h1[1], 5.8 * pf, (x, y) => { const v = -(x + .5 - X) * s + (y + .5 - oy) * c, j = hash2((x - X) >> 1, 3, 9) * 1.2; return v < -3 + j ? K[3] : v < .4 + j ? K[2] : v < 3.4 ? K[1] : K[0]; });
  claw(false);
  /* шея, борода из перьев, голова; клюв держится ровнее тела */
  const n0 = R(5, -2.6), hx = X + (11 + p.nx) * lerp(1, c, .6) + 2 * s * -1, hy = oy + (11 + p.nx) * s * .7 - 6.4 + p.ny, ha = (p.hd + p.tilt * .45) * RAD, hc = Math.cos(ha), hs = Math.sin(ha), at = (u, v) => [hx + u * hc - v * hs, hy + u * hs + v * hc];
  b.capsule(n0[0], n0[1], 4.6, hx - 1, hy + .6, 4.2, (x, y) => K[y + .5 < lerp(n0[1], hy, clamp((x - n0[0]) / (hx - n0[0] || 1), 0, 1)) - 1.4 ? 2 : 1]);
  for (const [u, v, l] of [[-3.4, 3.4, 4.4], [-.6, 4, 4.8], [2, 3.6, 3.6]]) { const A = at(u - 1.4, v - 1), B = at(u - 1.8, v + l + p.puff), C = at(u + 1.6, v - 1); b.poly([...A, ...B, ...C], K[u < -2 ? 1 : 0]); }
  /* клюв: верхний тяжёлый, с горбинкой, нижний откидывается */
  const m = clamp(p.caw, 0, 1) * 30 * RAD, jx = Math.cos(ha + m), jy = Math.sin(ha + m), J = at(3.4, 2); if (m > .06) { const T = at(9, 1.6); b.poly([...J, T[0], T[1], J[0] + jx * 7, J[1] + jy * 7], hex('#5a1a18')); } b.capsule(J[0], J[1], 1.5, J[0] + jx * 7, J[1] + jy * 7, .5, GOR.beak[0]);
  b.capsule(...at(3, -.8), 2.3, ...at(8.4, -.2), 1.4, GOR.beak[1]); b.capsule(...at(8.4, -.2), 1.4, ...at(11.4, 1.8), .4, GOR.beak[1]); b.path([...at(3, -2.4), ...at(7.6, -1.6), ...at(10.4, .2)], GOR.beak[2]);
  b.ellipse(hx, hy, 5.2, 4.7, (x, y) => { const v = -(x + .5 - hx) * hs + (y + .5 - hy) * hc; return v < -2.4 ? K[3] : v < .8 ? K[2] : K[1]; });
  for (const [u, l] of [[-3, 3], [-1, 3.6], [1.2, 2.6]]) { const A = at(u - 1.2, -3.4), B = at(u - 2.6 - p.puff, -4.2 - l * (.4 + p.puff * .5)), C = at(u + 1.2, -3.8); b.poly([...A, ...B, ...C], K[2]); }
  const e = at(1.4, -.6), x = rn(e[0]) - 1, y = rn(e[1]) - 1; b.rect(x - 1, y - 1, 4, 3, HEADPAL.k); const eyes = []; if (p.lid > .3) { b.rect(x, y, 2, 2, GOR.eye); eyes.push(x, y); }
  wing(false); return { eyes, head: [hx, hy], tip: at(11.4, 1.8), body: [X, oy], claw: R(8, 10) };
}
/* взмах: вниз быстро и с напором, вверх мягче; кисть отстаёт, перья гнутся навстречу, тело подскакивает на гребке */
function gorFlap(p, ph, k = 1) { const u = ph + Math.sin(ph) * .3, c = Math.cos(u), s = Math.sin(u); p.up += c * k; p.tip += (s * 44 - 8) * k; p.bend += -s * 1.1 * k; p.dy += -c * 2.2 * k; return p; }

/* ---------- блуждающий огонь ---------- */
/* огонь утопшего: лицо в языках холодного пламени, под ним кованое кольцо и обрывок цепи с крюком от фонаря */
const COLD = ramp('#0c3a3a #17706a #35b39a #8ff0c8 #e9fff2'), WISP = { eye: hex('#f4fff6'), dark: hex('#0a2224'), iron: ramp('#1b1f20 #474f50 #87928f') };
LIT.add(WISP.eye); for (const c of COLD.slice(2)) LIT.add(c);
/* hot — распалён (0…1), wide — раздулся, lid, jaw, lx, ly — куда смотрит; q — цепочка языка пламени, снизу вверх */
function drawWisp(b, X, Y, p, sim) {
  const T = G.t, G4 = p.hot > .02 ? COLD.map((c, i) => mix(c, [hex('#1d5a66'), hex('#4fb8c8'), hex('#a8f0f4'), hex('#ffffff'), hex('#ffffff')][i], p.hot)) : COLD, w = 7.4 * (1 + p.wide * .34), q = sim && sim.flame ? sim.flame : Array.from({ length: 6 }, (_, i) => ({ x: X, y: Y + 5 - i * 5 }));
  /* цепь с крюком */
  if (sim && sim.chain) { const c = attach(sim.chain, [X, Y + 9]); drawChain(b, c, WISP.iron); const e = c[c.length - 1], d = c[c.length - 2], a = Math.atan2(e.y - d.y, e.x - d.x), k = (u, v) => [e.x + u * Math.cos(a) - v * Math.sin(a), e.y + u * Math.sin(a) + v * Math.cos(a)]; b.path([...k(0, 0), ...k(3, 0), ...k(5, 1.6), ...k(4.4, 4), ...k(2.4, 4)], WISP.iron[1]); }
  const side = (sx, l, sd) => ({ q: Array.from({ length: 5 }, (_, i) => { const u = i / 4, e = q[Math.min(q.length - 1, Math.round(u * (q.length - 1)))]; return { x: X + sx * (1 - u * .35) + (e.x - X) * u * .9, y: Y + 3 - u * l }; }), w: w * .55, seed: sd });
  fire(b, [side(-5.4, 13, 1.3), side(5.4, 12, 2.7), { q, w: w * 1.12, seed: 0 }], 6.4 + p.hot * 5, G4);
  b.ellipse(X, Y + 1, w, w * .96, (x, y) => { const d = Math.hypot((x + .5 - X) / w, (y + .5 - Y - 1) / (w * .96)); return d > .9 ? G4[2] : G4[3]; });
  /* лицо темнее пламени: оно в тени внутри огня, поэтому светятся именно глаза */
  b.ellipse(X + p.lx * .5, Y + 1.2, w * .84, w * .78, (x, y) => { const u = (x + .5 - X - p.lx * .5) / w, v = (y + .5 - Y - 1.2) / w; return v < -.42 + u * u * .5 ? G4[2] : u * .5 + v > .56 ? G4[2] : G4[1]; });
  /* лицо: две квадратные глазницы и рот, как у всех */
  const ex = rn(X + p.lx), ey = rn(Y - 1 + p.ly), eyes = []; for (const d of [-5, 1]) { b.rect(ex + d, ey - 1, 4, 4, WISP.dark); if (p.lid > .3) { const x = ex + d + 1, y = ey + (p.lid < .7 ? 1 : 0), h = p.lid < .7 ? 1 : 2; b.rect(x, y, 2, h, WISP.eye); } }
  const mh = rn(1 + p.jaw * 4), mw = rn(4 + p.jaw * 2); b.rect(ex - (mw >> 1), ey + 5, mw, mh, WISP.dark); if (mh > 2) { b.set(ex - (mw >> 1), ey + 5, G4[1]); b.set(ex + mw - (mw >> 1) - 1, ey + 5, G4[1]); b.rect(ex - (mw >> 1) + 1, ey + 5 + mh - 2, mw - 2, 1, G4[3]); }
  /* кованый обод под огнём */
  const r = rn(Y + 8 + p.wide); b.rect(rn(X) - 6, r, 12, 2, WISP.iron[1]); b.rect(rn(X) - 6, r, 12, 1, WISP.iron[2]); b.rect(rn(X) - 7, r - 2, 2, 3, WISP.iron[1]); b.rect(rn(X) + 5, r - 2, 2, 3, WISP.iron[1]); b.rect(rn(X) - 1, r + 2, 2, 2, WISP.iron[0]);
  return { eyes, head: [X, Y], tip: [X, Y - 8] };
}
const WFLAME = { rest: [180, 180, 180, 180, 180], k: [.34, .26, .2, .16, .13], air: 1.1, lead: .4, bend: .7, lo: -1.3, hi: 1.3, rigid: false }, WISPCH = { rest: [0, 0, 0, 0, 0], k: [.3, .26, .22, .18, .16], air: .8, lead: .35, bend: 1, lo: -1.6, hi: 1.6 };
