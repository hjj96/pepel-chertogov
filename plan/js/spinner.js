'use strict';
/* Пряха — павшая норна: сверху дева нашего роста, снизу паучиха. Брюшко с узором прялочного колеса, ноги кончаются стальными спицами,
   за головой нимб из паутины, в руке веретено. Низ и верх рисуются на одном холсте под одним контуром: это одно тело. */
const SPD = { c: ramp('#070506 #130d0e #221919 #382a29 #55413e #7d645c #ad9484'), r: ramp('#1a0508 #3e0b11 #6e151c #a12a2b #cb513e #e2906f #eecba8'), n: ramp('#343a4a #717d90 #b3c0cc #e8f0f3 #ffffff'), s: ramp('#7b5b66 #b28f92 #e0c4bd #f8e8dc'), h: ramp('#080708 #151213 #262021 #40363a #63555a') };
const SPJ = {}; for (const n of ['c', 'r', 'n']) SPJ[n] = vmat(SPD[n]); SPJ.d = vmat(SPD.c.map(c => mix(c, hex('#05040a'), .42)));
const EYE_SPIN = hex('#ff5566'); LIT.add(EYE_SPIN);
headArt('spinner', [
  '......hhhh.....',
  '...hhHHHHHhh...',
  '..hHHHhHHHHHh..',
  '.hHHHhHHHIIHHh.',
  '.hHHh2222222HH.',
  'hHHH2r4r4r4r42.',
  'hHHHhsssssssss.',
  'hHHHskkkkskkkk.',
  'hHHHskwwkskwwk.',
  'hHHHskwwkskwwk.',
  'hHHHsSsssSSss..',
  '.hHHhSsssssss..',
  '.hHHHhSsmmsS...',
  '..hHHH.SSSS....',
], { h: SPD.h[1], H: SPD.h[2], I: SPD.h[4], 2: SPD.n[1], 4: SPD.n[3], r: SPD.r[4], S: SPD.s[1], s: SPD.s[2], w: EYE_SPIN, m: SPD.r[3] }, [12, 8, 9]);
{ /* веретено: ось, пряслице и намотанная алая нить */
  const b = new Buf(46, 13), y = 6, n = SPD.n, r = SPD.r, w = HUE.wood; b.rect(0, y, 34, 1, w[5]); b.rect(0, y + 1, 34, 1, w[2]); b.poly([33, y - .4, 46, y + .8, 33, y + 2], (x, v) => v <= y ? n[4] : n[2]); b.rect(12, y - 4, 3, 10, n[1]); b.rect(12, y - 4, 3, 1, n[3]); b.rect(12, y - 3, 1, 8, n[2]); b.poly([15, y - 1, 19, y - 3, 25, y - 2.4, 31, y, 31, y + 1.6, 25, y + 4, 19, y + 5, 15, y + 3], (x, v) => r[clamp((v < y - 1 ? 4 : v < y + 2 ? 3 : 2) - ((x + v) % 3 === 0 ? 1 : 0), 1, 5)]); WEAPON.spindle = { b, px: 6, py: y + 1, len: 38, hw: 3 }; GRIP.spindle = [-4, 4, 0]; TRAIL.spindle = [[255, 214, 190], [190, 40, 60]];
}
const SPN = { a: null };
/* нимб — круглая паутина: нити от середины и петли между ними, на петлях роса */
function webHalo(b, x, y, R, o = {}) { const n = 14, c0 = o.c0 || hex('#a7a3c0'), c1 = o.c1 || hex('#f0eef8'), a0 = -.1, P = i => a0 + i * TAU / n, q = (i, r) => [x + Math.cos(P(i)) * r, y + Math.sin(P(i)) * r]; for (let i = 0; i < n; i++) { const e = q(i, R * (i & 1 ? .96 : 1.1)); b.path([x, y, e[0], e[1]], c0); } for (let j = 2; j < 6; j++) for (let i = 0; i < n; i++) { const r = R * (.18 + j * .165), A = q(i, r), B = q(i + 1, r), M = q(i + .5, r * .9); b.path([A[0], A[1], M[0], M[1], B[0], B[1]], j === 5 ? c1 : c0); } for (let i = 0; i < n; i += 1) { const e = q(i, R * (.18 + (3 + i % 3) * .165)); if (Math.sin(G.t * 2.3 + i * 2.1) > -.3) b.set(rn(e[0]), rn(e[1]), hex('#ffffff')); } }
/* узор брюшка: прялочное колесо — обод, спицы, втулка */
const whorl = (b, x, y, rx, ry, a) => { const D = b.d, ca = Math.cos(a), sa = Math.sin(a), R = SPD.r; for (let j = -Math.ceil(ry); j <= ry; j++) for (let i = -Math.ceil(rx * 1.1); i <= rx * 1.1; i++) { const X = rn(x + i), Y = rn(y + j); if (X < 0 || Y < 0 || X >= b.w || Y >= b.h) continue; const o = Y * b.w + X; if (VOL.m[o] !== SPJ.c) continue; const u = (i * ca + j * sa) / rx, v = (-i * sa + j * ca) / ry, r = Math.hypot(u, v), t = Math.atan2(v, u); if (r > 1) continue; const sp = Math.abs(((t / (TAU / 8)) % 1 + 1) % 1 - .5) > .5 - .085 / Math.max(.2, r); if (!(r < .17 || r > .56 && r < .7 || r > .17 && r <= .56 && sp || r > .78 && r < .86 && ((t / (TAU / 16)) % 1 + 1) % 1 > .5)) continue; const lit = u * SUN3[0] + v * SUN3[1] + Math.sqrt(1 - r * r) * SUN3[2]; D[o] = R[clamp(2 + Math.floor(lit * 3.2), 1, 5)]; } };
class Spinner extends Actor {
  constructor(x) { super(x, 'spinner', 264, 190, 138, 156); this.legs = [[-1, 60], [-1, 36], [1, 30], [1, 58], [-1, 48], [-1, 22], [1, 42], [1, 74]].map(([s, d], i) => ({ s, d: s * d, near: i > 3, x: x + s * d, y: 0, go: 0, t: 0, x0: 0, up: 0, tx: 0, ty: 0 })); this.lt = 0; this.turnOff = 1; }
  /* каждая нога стоит в мире, пока тело не уйдёт слишком далеко; тогда — быстрый шаг */
  walk(dt) { const L = this.legs, busy = L.filter(l => l.go).length; let n = busy; for (let i = 0; i < 8; i++) { const l = L[i], to = this.x + l.d * this.face + this.vx * .16; if (l.go) { l.t += dt / .15; const u = Math.min(1, l.t); l.x = lerp(l.x0, to, smooth(u)); l.y = -Math.sin(u * Math.PI) * 9; if (u >= 1) { l.go = 0; l.y = 0; if (this.onStep) this.onStep(l); } } else if (Math.abs(to - l.x) > 11 + (i % 3) * 3 && n < 3 && l.up < .1) { l.go = 1; l.t = 0; l.x0 = l.x; n++; } } }
  /* ногой i — в точку (x, y): w — насколько она слушается удара, а не земли */
  aim(i, x, y, w) { const l = this.legs[i]; l.tx = x; l.ty = y; l.up = w; }
  paint(p, key) { SPN.a = this; super.paint(p, key); }
}
const spLeg = (b, q, l, i) => {
  const a = SPN.a, k = q.k, X = v => a.rx + (v - a.x) * a.face, fx = lerp(X(l.x), X(l.tx), l.up), fy = lerp(a.ry + l.y, a.ry + l.ty, l.up), z = l.near ? 17 : -15, M = l.near ? SPJ.c : SPJ.d, v = l.near ? 0 : -.5, side = Math.sign(l.d) * a.face, idx = i & 3, ox = [-7, -3, 4, 8][idx], H = [q.hx + ox * k, q.hy + 5 * k + (idx === 1 || idx === 2 ? 2 : 0), z * .4], F = [fx, fy, z];
  const dx = F[0] - H[0], dy = F[1] - H[1], d = Math.hypot(dx, dy), L1 = 34, L2 = 34, L3 = 18, sd = Math.abs(dx) < 4 ? side : Math.sign(dx), A = [F[0] - sd * 5.5 - dx * .05, F[1] - L3 * (1 - l.up * .35), z]; let ex = A[0] - H[0], ey = A[1] - H[1], e = Math.min(L1 + L2 - 1, Math.hypot(ex, ey) || 1); const u = (L1 * L1 - L2 * L2 + e * e) / (2 * e), h = Math.sqrt(Math.max(4, L1 * L1 - u * u)), nx = ex / Math.hypot(ex, ey), ny = ey / Math.hypot(ex, ey), s = nx > 0 ? 1 : -1, K = [H[0] + nx * u + ny * h * s, H[1] + ny * u - nx * h * s, z * 1.1], B = [lerp(H[0], K[0], .5) - nx * 0, lerp(H[1], K[1], .5) + 1.4, z * .8];
  wyTube([H, B, K], [2.5, 2.9, 1.7], M, { v, n: 8, seed: i + 3 }); wyTube([K, [lerp(K[0], A[0], .45) + s * 1.6, lerp(K[1], A[1], .45), z], A], [1.9, 1.9, 1.2], M, { v, n: 8, seed: i + 5 });
  volBar(A, F, 1.35, .12, SPJ.n, { v: l.near ? .3 : -1.2 }); /* суставы — алые кольца */ for (const [P, r] of [[K, 2.4], [A, 1.8]]) { const g = [0, 1, 2, 3, 4, 5].map(j => { const t = j / 6 * TAU; return [P[0] + Math.cos(t) * r, P[1] + Math.sin(t) * r, P[2] + 2]; }); volPoly(g, SPJ.r, l.near ? 3.2 : 1.6); volPoly([[P[0] - r * .5, P[1] - r * .7, P[2] + 3], [P[0] + r * .6, P[1] - r * .7, P[2] + 3], [P[0] + r * .2, P[1] + .2, P[2] + 3]], SPJ.r, l.near ? 4.6 : 2.6); }
  l.k = K; l.f = F;
};
LOOK.spinner = {
  k: 1.2, head: 'spinner', headY: 4, torso: cloth([SPD.c[1], SPD.c[2], SPD.c[3]]), sleeve: [SPD.c[1], SPD.c[2], SPD.c[3]], cuff: [SPD.r[1], SPD.r[2], SPD.r[4]], legs: [0, 0, 0], boots: [0, 0, 0], belt: [SPD.n[1], SPD.n[3]], skin: [SPD.s[0], SPD.s[1], SPD.s[2]], weapon: 'spindle', w: 5.6, arm: 2, seed: 211,
  tails: [tress(-5.2, 3, 7.4, [SPD.h[1], SPD.h[2], SPD.h[3]], { w: [2.8, .8], rest: [14, 6, 2] }), tress(-4, 6, 6.6, [SPD.h[0], SPD.h[1], SPD.h[2]], { w: [2.4, .7], rest: [6, 2, -2] }), tress(-4.8, 1, 5.6, [SPD.n[1], SPD.n[2], SPD.n[3]], { w: [1.1, .5], rest: [22, 10, 4] })],
  fx: {
    back(b, q) {
      const a = SPN.a, k = q.k, T = G.t, br = Math.sin(T * 1.7) * .5; webHalo(b, q.cx + 1.2 * k, q.cy - 10.6 * k, 17.4);
      volBegin(b); for (let i = 0; i < 4; i++) spLeg(b, q, a.legs[i], i);
      /* брюшко: от талии назад и вверх, на конце сосочки */ const sw = clamp(a.vx * .02, -3, 3) * a.face, P = [[q.hx - 1, q.hy + 5, 0], [q.hx - 13, q.hy + 1, 0], [q.hx - 30 - sw, q.hy - 6 + br, 0], [q.hx - 48 - sw * 2, q.hy - 9 + br * 2, 0], [q.hx - 60 - sw * 2, q.hy - 3 + br * 2, 0]], W = [[0, 5, 6, 5], [.5, 4, 4.6, 4.4], [.9, 5, 5.4, 5], [1.25, 11, 10, 11], [1.7, 16.4, 14, 15], [2.2, 19, 16.4, 17], [2.7, 18.6, 16, 16.6], [3.15, 15, 13.4, 13.6], [3.5, 9.4, 9, 9], [3.8, 4.4, 4.6, 4.4], [4, 1.4, 1.4, 1.4]];
      volHide(pathRings(P, W, 1, { seed: 9, jag: .015, soft: .5 }), SPJ.c, { open: true, tone: (i, j) => (hash2(i, j, 91) - .5) * .25 });
      /* щетинки по гребню */ for (let i = 0; i < 10; i++) { const t = (-168 + i * 13.5) * RAD, x = q.hx - 38 - sw + Math.cos(t) * 20, y = q.hy - 8 + br + Math.sin(t) * 16.6, l = 3.6 + (i * 7 % 3); volStrand([x, y + 1, 1], [x + Math.cos(t - .5) * l, y + Math.sin(t - .5) * l, 1], .9, .1, SPJ.c, .3); }
      /* головогрудь */ wyTube([[q.hx - 12 * k, q.hy + 6, 0], [q.hx - 1, q.hy + 6 * k, 1], [q.hx + 12 * k, q.hy + 5, 0]], [4.6, 8.6, 4.8], SPJ.c, { n: 10, seed: 7 }); volLight({ gap: 3 }); volPut(b); whorl(b, q.hx - 37 - sw, q.hy - 8 + br, 17.6, 15.4, .12);
      { const e = P[4]; b.path([e[0], e[1], e[0] - 3, e[1] + 2], SPD.r[4]); a.spin = [e[0] - 3, e[1] + 2]; }
    },
    limb: bellSleeve(SPD.c.slice(0, 5), SPD.r[4]), shoulder: plate([SPD.n[0], SPD.n[1], SPD.n[2], SPD.n[4]]),
    chest(b, q) {
      const { cx, cy, hx, hy, w, k } = q, D = SPD.c, R = SPD.r, N = SPD.n, a = SPN.a;
      /* юбка лежит на головогруди и расходится зубцами, под ней — кружево */ const L = [], n = 9, sw = (q.p.sway || 0) * .3; const at = (u, t) => { const W = lerp(w * .95, w * 1.95, Math.pow(t, .8)), dip = Math.sqrt(1 - Math.min(1, u * u) * .75); return [lerp(hx, hx + 1 + sw, t) + u * W, hy + t * (4.6 + 5.4 * dip) * k]; };
      for (let i = 0; i <= n; i++) { const u = -1 + i / n * 2, a0 = at(u, 1.14), a1 = at(Math.min(1, u + 1 / n), 1.34); L.push(a0[0], a0[1]); if (i < n) L.push(a1[0], a1[1]); } b.poly([...at(-1, .2), ...at(1, .2), ...at(1, 1), ...L.reduceRight((r, v, i) => i & 1 ? r : (r.push(L[i], L[i + 1]), r), []), ...at(-1, 1)], (x, y) => N[(x + rn(y)) & 1 ? 2 : 3]);
      b.poly([...at(-1, 0), ...at(1, 0), ...at(1, .5), ...at(1, .96), ...at(.5, 1), ...at(0, 1), ...at(-.5, 1), ...at(-1, .96), ...at(-1, .5)], (x) => { const u = (x + .5 - hx - 1) / (w * 1.8); return D[u > .5 ? 4 : u > .16 ? 3 : u > -.3 ? 2 : 1]; }); for (const u of [-.72, -.4, .56, .8]) { const p = at(u * .8, .15), r = at(u, .98); b.path([p[0], p[1], r[0], r[1]], D[u > 0 ? 2 : 1]); } { const A = []; for (let i = 0; i <= 8; i++) A.push(...at(-1 + i / 4, .84)); b.path(A, R[3]); }
      /* алый передник с крестиками */ b.poly([...at(-.04, 0), ...at(.56, 0), ...at(.5, 1.06), ...at(.02, 1.1)], (x) => R[x > hx + w * .5 ? 3 : 2]); for (const t of [.34, .74]) { const e = at(.27, t); b.rect(e[0] - 1, e[1], 3, 1, R[5]); b.rect(e[0], e[1] - 1, 1, 3, R[5]); }
      /* ворот-паутинка и нитка бус */ b.poly([cx - w * .86, cy - .4, cx - w * .3, cy - 2.4, cx + w * .7, cy - 2.4, cx + w * .98, cy + .4, cx + w * .5, cy + 4.6, cx + w * .1, cy + 6.6, cx - w * .5, cy + 4], (x, y) => (x + y) % 3 === 0 || (x - y + 300) % 4 === 0 ? N[3] : N[1]); b.poly([cx - w * .34, cy - 2, cx + w * .64, cy - 2, cx + w * .16, cy + 2.6], SPD.s[2]); for (let i = 0; i < 5; i++) b.set(rn(cx - w * .3 + i * w * .26), rn(cy + 1.4 + (i === 2 ? 1.6 : i & 1 ? 1 : 0)), R[4]);
      b.rect(hx - w * .95, hy - 1, rn(w * 1.9), 2, N[1]); b.rect(hx - w * .95, hy - 1, rn(w * 1.9), 1, N[3]);
      /* ближние ноги — поверх */ volBegin(b); for (let i = 4; i < 8; i++) spLeg(b, q, a.legs[i], i); volLight({ gap: 3 }); volPut(b);
    },
  },
};
{
  const B = { ln: 2, hy: -19, hdx: .6, nod: 2, ax: 10, ay: 9, ab: 4, wa: 26, bx: 12, by: -4, bb: 5, op2: .3, f1x: 3, f2x: -3 }, k = (t, o = {}, e) => K(t, { ...B, ...o }, e); POSE_OF.spinner = B;
  ANIM.spIdle = [k(0), k(1.6, { hy: -18, by: -2.6, ay: 9.6, nod: 4, ln: 1 }), k(3.2)];
  /* дёрнула нить: рука вверх, рывок к груди — нити натянулись и покраснели */
  ANIM.spPull = [k(0), k(.42, { ln: -4, hy: -20, nod: -6, bx: 14, by: -14, op2: 1, ax: 4, ay: 12, wa: 60 }, easeOut), k(.62, { ln: -5, hy: -20.4, nod: -7, bx: 14, by: -15, op2: 0, ax: 3, ay: 12, wa: 64 }), k(.76, { ln: 8, hy: -15, nod: 8, bx: 6, by: 5, op2: 0, ax: 3, ay: 12, wa: 70, hdx: 1.4 }, stab), k(1.1, { ln: 7, hy: -15.4, nod: 7, bx: 6, by: 6, op2: 0, ax: 3, ay: 12, wa: 70, hdx: 1.4 }), k(1.7)];
  /* встаёт на дыбы и бьёт передними спицами */
  ANIM.spStab = [k(0), k(.5, { ln: -12, hx: -7, hy: -26, nod: -10, hdx: -1, ax: -8, ay: -6, wa: -120, bx: 14, by: -8, op2: 1, jaw: .5 }, easeOut), k(.72, { ln: -13, hx: -8, hy: -27, nod: -11, hdx: -1, ax: -9, ay: -7, wa: -124, bx: 14, by: -9, op2: 1, jaw: .7 }), k(.84, { ln: 20, hx: 9, hy: -12, nod: 10, hdx: 3, ax: 17, ay: 8, wa: 30, bx: 16, by: 6, op2: 1, jaw: .6 }, whip), k(1.3, { ln: 18, hx: 8, hy: -12.6, nod: 9, hdx: 3, ax: 16, ay: 9, wa: 34, bx: 15, by: 7, op2: .6 }), k(2)];
}
