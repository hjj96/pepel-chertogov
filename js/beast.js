'use strict';
/* Звери: четвероногий скелет. Таз, хребет, грудь, шея и голова — кости, лапы сами находят суставы,
   хвост, загривок и цепь на ошейнике живут по физике. Голова — рисунок, как у людей, с такими же глазами. */

const WB = { px: 0, py: 0, cx: 0, cy: 0, arch: 0, na: 0, nl: 0, hd: 0, jaw: 0, ear: 0, lid: 1, tl: 0, hk: 0, rot: 0, h1x: 0, h1y: 0, h1p: 0, h2x: 0, h2y: 0, h2p: 0, f1x: 0, f1y: 0, f1p: 0, f2x: 0, f2y: 0, f2p: 0 };
const WCH = Object.keys(WB), wpose = o => ({ ...WB, ...o }), WK = (t, o, e) => e ? [t, wpose(o), e] : [t, wpose(o)];
/* px, py — таз, cx, cy — грудь, arch — горб спины, na — подъём шеи (больше — ниже), nl — вытянутая шея, hd — наклон головы (больше — носом вниз),
   tl — подъём хвоста, hk — вздыбленный загривок; h — задние лапы, f — передние, 1 — ближняя, 2 — дальняя */

const WARG = {
  grey: { far: ramp('#1b1c21 #2b2d34'), fur: ramp('#2f3138 #50545b #787c80 #a8a698'), mane: ramp('#1d1e23 #34363e #50535b'), chain: ramp('#4a2a16 #8a5628 #c98a48') },
  brown: { far: ramp('#1d1613 #30251f'), fur: ramp('#33271f #5b4739 #86705c #b8a58a'), mane: ramp('#1c1411 #38291f #58432f'), chain: ramp('#3a3d3f #6d7475 #b0b7b0') },
};
const WOLFHEAD = [
  '....11111............',
  '..11122222211........',
  '.1122222222332.......',
  '11222222333333.......',
  '1122222kkkk3333......',
  '1122222kyyk333333....',
  '1122222kyykk333333nn.',
  '11222222kk3k333333nnn',
  '.11222233333k33444nnn',
  '.1112223334444444444n',
  '..11122344444444444..',
  '...1112kkkkkkkkkkkk..',
], WOLFJAW = ['.ttktktktk.t.', '1333333333331', '.11333333331.', '...111111....'];
LIT.add(hex('#ffd35a'));
const pelt = (n, eye = '#ffd35a') => { const f = WARG[n].fur, pal = { ...HEADPAL, 1: f[0], 2: f[1], 3: f[2], 4: f[3], n: hex('#17151a'), t: hex('#efe8cd'), y: hex(eye) }; _heads['wolf' + n] = Buf.art(WOLFHEAD, pal); THIN.add('wolf' + n); LIDS['wolf' + n] = [f[1], HEADPAL.k]; _heads['jaw' + n] = Buf.art(WOLFJAW, pal); };
for (const n in WARG) pelt(n);
const _jaws = new Map(), jawAt = (n, deg) => { const a = rn(deg / 4) * 4, key = n + a; let o = _jaws.get(key); if (!o) { const s = headSprite('jaw' + n); _jaws.set(key, o = a ? shearSpin(s, a, true) : s); } return o; };

const cycWolf = v => clamp(14 + Math.abs(v) * .44, 22, 74);
/* шаг, рысь и галоп: в галопе спина сжимается и распрямляется, голова качается навстречу */
function wolfGait(p, ph, v) {
  v = Math.abs(v); const g = clamp((v - 74) / 26, 0, 1), d = lerp(.54, .3, g), a = Math.min(12.5, d * cycWolf(v) / 2), lift = lerp(4.2, 8, g), u = ph / TAU, w = clamp(v / 34, 0, 1), c = q => Math.cos((u - q) * TAU);
  [['h1', 0, 0], ['h2', .5, .1], ['f1', .5, .46], ['f2', 0, .56]].forEach(([n, t, l], i) => { const f = footAt(u - lerp(t, l, g), d, a * w, lift * w, g * .7); p[n + 'x'] += f[0] + (i < 2 ? -g : g * 2); p[n + 'y'] += f[1]; p[n + 'p'] += f[2]; });
  const bob = Math.cos((u - .13) * TAU * 2) * .8; p.arch += g * c(.93) * 1.1; p.px += g * c(.93) * 3; p.cx -= g * c(.93) * 1.6; p.py += lerp(c(.12) * .3 + bob, c(.17) * 2.2 - .6, g); p.cy += lerp(bob, c(.62) * 2.2 - .8, g);
  p.na += -c(.5) * 9 * g + bob * 2 * (1 - g); p.hd += c(.5) * 6 * g; p.tl += g * 30 + c(.4) * 9; p.stepping = true; return p;
}

/* звенья цепи: через одно — ребром */
function drawChain(b, q, r) { for (let i = 1; i < q.length; i++) { const x = rn((q[i - 1].x + q[i].x) / 2), y = rn((q[i - 1].y + q[i].y) / 2); if (i & 1) { b.rect(x - 1, y - 1, 3, 3, r[1]); b.set(x, y, r[0]); b.rect(x - 1, y - 1, 2, 1, r[2]); } else b.rect(x, y - 1, 1, 3, r[2]); } }
const WTAIL = { rest: [74, 60, 44, 32, 26], k: [.3, .24, .19, .15, .12], air: .5, lead: .45, bend: .5, lo: -.9, hi: 1.3 }, WCHAIN = { rest: [0, 0, 0, 0], k: [.3, .26, .22, .18], air: .8, lead: .35, bend: 1, lo: -1.5, hi: 1.7 };

/* как у людей: конец шеи — на целых клетках холста, дробь уходит в место показа */
function wolfPhase(p) { const a = (-30 + p.na) * RAD, l = 11.5 + p.nl, x = qz(p.cx) + Math.cos(a) * l, y = qz(p.cy) + Math.sin(a) * l; return [rn(x) - x, rn(y) - y]; }
/* шкура тлеет изнутри: каждая прогоревшая ложбинка дышит сама по себе; у мёртвого угли гаснут (b.cold) */
function smoulder(b, E, J, hx, cx, ys) {
  const live = 1 - (b.cold || 0); if (live <= .02) return;
  for (let i = 0; i < 9; i++) { const t = .04 + i * .115, y0 = ys(Math.min(1, t)) + (hash2(i, 2, 77) - .62) * 7, x0 = lerp(hx, cx, t), q = (.5 + .5 * Math.sin(G.t * (1.5 + i % 3 * .55) + i * 2.4)) * live, n = 2 + (hash2(i, 4, 77) * 3 | 0); for (let j = 0; j < n; j++) { const k = q - Math.abs(j - (n - 1) / 2) * .24; if (k < .12) continue; const A = J(x0 + j * .8, y0 + j * (i & 1 ? 1 : -.7)); b.set(rn(A[0]), rn(A[1]), E[k > .74 ? 2 : k > .4 ? 1 : 0]); } }
}
function drawWolf(b, X, Y, p, look, sim) {
  const L = WARG[look] || WARG.grey, F = L.fur, rot = p.rot || 0, cs = Math.cos(rot * RAD), sn = Math.sin(rot * RAD), oy = Y - 15, J = rot ? (x, y) => [X + (x - X) * cs - (y - oy) * sn, oy + (x - X) * sn + (y - oy) * cs] : (x, y) => [x, y];
  const hx = X - 13 + qz(p.px), hy = Y - 17 + qz(p.py), cx = X + 8 + qz(p.cx), cy = Y - 19 + qz(p.cy), mx = (hx + cx) / 2, my = (hy + cy) / 2 + .6 - p.arch * 3, sub = p.sub || 0;
  /* лапа: сзади бедро, голень, плюсна; спереди плечо, предплечье, пясть */
  const leg = (n, back, far) => {
    const jx = back ? hx - 1 + (far ? 3.4 : 0) : cx - 1 + (far ? 3.4 : 0), jy = back ? hy + 1.6 : cy + 3.4, x0 = back ? -15 + (far ? 4 : 0) : 7 + (far ? 5 : 0), pt = p[n + 'p'], l1 = back ? 8.4 : 7.8, l2 = back ? 8 : 7.4, m = back ? 5 : 3.8, al = back ? .42 + pt * .55 : .12 + pt * .7;
    let fx = X + x0 + p[n + 'x'] + sub, fy = Y - 1 + p[n + 'y']; if (p.tread && p[n + 'y'] > -1) fy += p.tread(fx - X); const ox = -Math.sin(al) * m, ay = -Math.cos(al) * m, R = (l1 + l2) * .985, dy = fy + ay - jy, h = Math.sqrt(Math.max(1, R * R - dy * dy)); fx = qz(clamp(fx + ox, jx - h, jx + h) - ox); fy = rn(fy);
    const kx = fx + ox, ky = fy + ay, e = bones(jx, jy, kx, ky, l1, l2, back ? -1 : 1, back ? 4.8 : 3.6), A = J(jx, jy), E = J(qz(e[0]), qz(e[1])), K = J(qz(kx), qz(ky)), Z = J(fx, fy), c = far ? L.far[0] : F[1], q = far ? L.far[1] : F[2];
    const W = back ? [4.9, 3, 2.7, 1.8] : [4, 2.7, 2.4, 1.8]; if (!far) { b.capsule(A[0], A[1], W[0] + .7, E[0], E[1], W[1] + 1, overShade); b.capsule(E[0], E[1], W[2] + 1, K[0], K[1], W[3] + .7, overShade); }
    b.capsule(A[0], A[1], W[0], E[0], E[1], W[1], c); b.capsule(E[0], E[1], W[2], K[0], K[1], W[3], c); b.capsule(K[0], K[1], 1.7, Z[0], Z[1] - 1, 1.5, c);
    if (!far) { b.capsule(A[0] + .4, A[1] - 1, W[0] - 1.8, E[0] + .5, E[1], W[1] - 1.4, q); b.capsule(E[0] + .5, E[1], .9, K[0] + .4, K[1], .7, q); }
    if (Math.abs(rot) > 60) b.ellipse(Z[0], Z[1], 2.2, 1.8, far ? L.far[1] : F[3]); else { const x = rn(Z[0]) - 1, y = rn(Z[1]) - 1; b.rect(x, y - 1, 4, 3, c); b.rect(x + 1, y, 4, 2, far ? L.far[1] : F[2]); if (!far) b.rect(x + 3, y + 1, 2, 1, F[3]); }
    return Z;
  };
  const Z = [leg('h2', true, true), leg('f2', false, true)];
  /* хвост: пушистая прядь на пяти звеньях */
  const root = J(hx - 5, hy - 3.4); if (sim && sim.tail) { const q = attach(sim.tail, root), R = [2.2, 3.3, 3.7, 3.3, 2.2, .7]; for (let i = 1; i < q.length; i++) b.capsule(q[i - 1].x, q[i - 1].y, R[i - 1], q[i].x, q[i].y, R[i], i > 3 ? L.mane[0] : F[0]); for (let i = 1; i < q.length - 1; i++) b.capsule(q[i - 1].x + .6, q[i - 1].y - 1, R[i - 1] - 1.6, q[i].x + .6, q[i].y - 1, R[i] - 1.6, F[1]); }
  /* корпус: хребет — кривая через таз, поясницу и грудь; тон считается поперёк неё */
  const ys = t => { const u = 1 - t; return u * u * hy + 2 * u * t * (2 * my - (hy + cy) / 2) + t * t * cy; }, back = rot ? (x, y) => { const u = x + .5 - X, v = y + .5 - oy; return [X + u * cs + v * sn, oy - u * sn + v * cs]; } : (x, y) => [x + .5, y + .5];
  const paint = (x, y) => { const [u, v] = back(x, y), t = clamp((u - hx) / (cx - hx || 1), -.4, 1.5), k = clamp(t, 0, 1), r = lerp(lerp(6.4, 5.4, clamp(k * 2, 0, 1)), 8.4, clamp(k * 2 - 1, 0, 1)), w = (v - ys(k)) / r, j = hash2(Math.floor(u - X) >> 1, 3, 5) * .26; return w < -.5 + j ? L.mane[1] : w < .34 ? F[1] : t > .72 && w < .8 ? F[2] : F[0]; };
  { const P = [], n = 8, q = []; for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(hx, cx, t), r = lerp(lerp(6.4, 5.2, clamp(t * 2, 0, 1)), 8.4, smooth(clamp(t * 2 - 1, 0, 1))); P.push([x, ys(t), r]); } for (let i = 0; i < n; i++) { const A = J(P[i][0], P[i][1]), B = J(P[i + 1][0], P[i + 1][1]); b.capsule(A[0], A[1], P[i][2], B[0], B[1], P[i + 1][2], paint); } }
  /* шея и голова */
  const na = (-30 + p.na) * RAD, nx = cx + 4, ny = cy - 3, nl = 11.5 + p.nl, gx = nx + Math.cos(na) * nl, gy = ny + Math.sin(na) * nl, N = J(nx, ny), G0 = J(gx, gy), hd = p.hd + rot, ha = hd * RAD, hc = Math.cos(ha), hs = Math.sin(ha), at = (u, v) => [G0[0] + u * hc - v * hs, G0[1] + u * hs + v * hc];
  /* загривок: клочья сидят на хребте, встают дыбом и клонятся от встречного ветра */
  const lag = p.lag || 0, tuft = (x, y, h, i, c) => { const s = -1.6 - lag * .5 + Math.sin(G.t * 2.3 + i * 1.9) * .5 + p.hk * 1.4, A = J(x - 2.6, y + 2.4), B = J(x + s - 1.4, y - h - p.hk * 2.4), C = J(x + 2.8, y + 2.4); b.poly([...A, ...B, ...C], c); };
  for (let i = 0; i < 7; i++) { const t = .18 + i * .13, k = Math.min(1, t), x = lerp(hx, cx, t), r = lerp(lerp(6.4, 5.2, clamp(k * 2, 0, 1)), 8.4, clamp(k * 2 - 1, 0, 1)); tuft(x, ys(k) - r + 1, 1 + i * .5, i, L.mane[i & 1 ? 1 : 2]); }
  if (L.coal) smoulder(b, L.coal, J, hx, cx, ys);
  Z.push(leg('h1', true, false), leg('f1', false, false));
  b.capsule(N[0], N[1], 7.4, G0[0], G0[1], 5, (x, y) => { const [u, v] = back(x, y), dx = gx - nx, dy = gy - ny, l = Math.hypot(dx, dy), w = (-(u - nx) * dy + (v - ny) * dx) / l; return w < -2 ? L.mane[1] : w > 3 ? F[2] : F[1]; });
  for (let i = 0; i < 4; i++) { const t = i / 3.4, x = lerp(nx - 3, gx - 4, t), y = lerp(ny - 6.4, gy - 4.4, t); tuft(x, y, 2.8 - t * 1.2, i + 7, L.mane[i & 1 ? 2 : 1]); }
  { const q = (x, y, l, i) => { const s = Math.sin(G.t * 2.1 + i) * .4 - lag * .4, A = J(x - 2, y), B = J(x - 1.4 + s, y + l), C = J(x + 2.4, y - 1); b.poly([...A, ...B, ...C], F[i & 1 ? 2 : 3]); }; q(nx + 1, ny + 7, 5, 0); q(nx + 4.4, ny + 5.4, 5, 1); q(nx + 7.2, ny + 3.4, 4, 2); }
  /* железный ошейник и обрывок цепи */
  const col = J(lerp(nx, gx, .5), lerp(ny, gy, .5)), cw = [-Math.sin(na + rot * RAD), Math.cos(na + rot * RAD)], c0 = [col[0] - cw[0] * 5.4, col[1] - cw[1] * 5.4], c1 = [col[0] + cw[0] * 6, col[1] + cw[1] * 6]; b.capsule(c0[0], c0[1], 1.4, c1[0], c1[1], 1.4, L.chain[1]); b.capsule(c0[0] + .4, c0[1] + .5, .5, lerp(c0[0], c1[0], .5), lerp(c0[1], c1[1], .5), .5, L.chain[2]);
  if (sim && sim.chain) drawChain(b, attach(sim.chain, c1), L.chain);
  /* уши: дальнее, потом пасть, голова и ближнее */
  const ear = (u, v, c, d) => { const a = -(1.9 + p.ear * 1.05), q = (r, w) => at(u + Math.cos(a) * r - Math.sin(a) * w, v + Math.sin(a) * r + Math.cos(a) * w); b.poly([...q(-1, -2.6), ...q(6.6, .2), ...q(-1, 2.6)], c); b.poly([...q(0, -1), ...q(4, .3), ...q(0, 1.4)], d); };
  ear(2.6, -4.6, L.mane[1], L.mane[0]);
  const jaw = clamp(p.jaw, 0, 1) * 34, hinge = at(-3, 3.6), ja = (hd + jaw) * RAD; if (jaw > 5) { const e = at(8, 4.4), l = [hinge[0] + Math.cos(ja) * 9 - Math.sin(ja) * 1.4, hinge[1] + Math.sin(ja) * 9 + Math.cos(ja) * 1.4]; b.poly([...hinge, ...e, ...l], hex('#54181a')); const m = [lerp(hinge[0], l[0], .74), lerp(hinge[1], l[1], .74)]; b.capsule(hinge[0] + Math.cos(ja) * 3, hinge[1] + Math.sin(ja) * 3, 1, m[0], m[1] - 1, 1, hex('#a8443c')); }
  { const s = jawAt(look, hd + jaw), dx = 6, dy = 2 - 1; b.blit(s, hinge[0] + dx * Math.cos(ja) - dy * Math.sin(ja) - s.w / 2, hinge[1] + dx * Math.sin(ja) + dy * Math.cos(ja) - s.h / 2); }
  if (jaw > 5) for (const u of [2, 4.4, 6.6, 8]) { const t = at(u, 4.6); b.rect(rn(t[0] - .5), rn(t[1]), 1, u > 6 ? 3 : 2, hex('#efe8cd')); }
  const H = headAt('wolf' + look, hd, 0, p.lid, p.face), x0 = rn(G0[0] + 4 * hc - H.ox), y0 = rn(G0[1] + 4 * hs - H.oy); b.blit(H.b, x0, y0); ear(-2.4, -4.4, F[1], hex('#7a4a40'));
  const eyes = []; if (p.lid >= .3) for (let i = 0; i < H.eyes.length; i += 2) eyes.push(x0 + H.eyes[i], y0 + H.eyes[i + 1]);
  return { eyes, head: G0, tip: at(12, 2), root, collar: c1, feet: Z, body: J(mx, my), chest: J(cx, cy), hip: J(hx, hy) };
}

/* ---------- движения варга ---------- */
/* Те же правила, что у людей: замах, удар, провал, возврат; числа позы идут по гладким кривым */
const W_IDLE = wpose({ na: 4, hd: 2 }), W_STALK = wpose({ py: 1, cy: 1.6, na: 19, nl: 1, hd: -9, hk: .35, ear: .15, tl: -8 });
{
  const def = (n, a) => { a.ch = WCH; ANIM[n] = a; }, st = o => ({ ...W_STALK, ...o }), snapE = u => 1 - Math.pow(1 - u, 2.4);
  /* вскинул морду, прижал уши, загривок дыбом, зарычал */
  def('wAlert', [[0, W_IDLE], WK(.09, { na: -16, nl: 1.4, hd: -8, ear: -.35, tl: 14, cy: -1 }), WK(.18, { na: -14, nl: 1.2, hd: -6, ear: -.3, tl: 14, cy: -.6 }), WK(.34, { px: -2, py: 2, cx: -3, cy: 5, arch: .5, na: 24, hd: -18, ear: .9, hk: 1, jaw: .62, tl: 8, f1x: 2, f2x: -1 }), [.5, st({ cy: 4, py: 1.6, na: 24, hd: -16, ear: .7, hk: 1, jaw: .4 })]]);
  /* короткий бросок шеей, щелчок зубов и рывок головой */
  def('wSnap', [[0, W_STALK], WK(.13, { px: -2.6, py: 3, cx: -4, cy: 1.6, arch: .5, na: 2, nl: -1.4, hd: -8, jaw: .25, ear: .8, hk: .9, tl: 10 }), WK(.26, { px: -4, py: 4.4, cx: -6.4, cy: .6, arch: .9, na: -18, nl: -2.6, hd: -12, jaw: .9, ear: 1, hk: 1, tl: 18, f1x: -1 }), WK(.345, { px: 4, py: -.6, cx: 8.6, cy: 1.4, arch: -.5, na: 21, nl: 5, hd: -5, jaw: 1, ear: 1, hk: .8, tl: 26, h1x: -3, h1p: .6, h2x: -4, h2p: .5, f1x: 9, f2x: 5 }, snapE), WK(.385, { px: 4.6, py: 0, cx: 9, cy: 2.4, arch: -.3, na: 28, nl: 5, hd: 5, jaw: 0, ear: 1, hk: .8, tl: 22, h1x: -3, h1p: .5, h2x: -4, h2p: .4, f1x: 9, f2x: 5 }, easeOut), WK(.45, { px: 3, py: 1, cx: 6, cy: 3, na: 22, nl: 2, hd: -14, jaw: .08, ear: .9, hk: .8, tl: 6, h1x: -2, h2x: -3, f1x: 9, f2x: 4 }), WK(.51, { px: 2, py: 1.4, cx: 4, cy: 3.4, na: 28, nl: 1, hd: 14, jaw: .1, ear: .8, hk: .7, tl: 0, f1x: 8, f2x: 3 }), WK(.58, { px: 1, py: 1.6, cx: 2, cy: 3, na: 20, nl: 1, hd: -10, jaw: .3, ear: .5, hk: .6, f1x: 5, f2x: 2 }), [.72, W_STALK]]);
  /* припал к земле: зад дрожит от напряжения, хвост стелется */
  def('wCrouch', [[0, W_STALK], WK(.17, { px: -3, py: 5.6, cx: -4, cy: 7, na: 24, hd: -20, ear: .9, hk: .9, jaw: .2, tl: -18, h1x: 3, h2x: 2, f1x: 2, f2x: 3 }), WK(.4, { px: -6, py: 7, cx: -7, cy: 8.8, arch: .5, na: 25, nl: -1, hd: -23, ear: 1, hk: 1, jaw: .6, tl: -24, h1x: 3, h2x: 2, f1x: 2, f2x: 3 }), WK(.56, { px: -8, py: 7.4, cx: -9, cy: 9, arch: .9, na: 23, nl: -2, hd: -22, ear: 1, hk: 1, jaw: .8, tl: -16, h1x: 3, h2x: 2, f1x: 2, f2x: 3 })]);
  /* прыжок: задние выстрелили, передние поджаты; вытянулся; передние ищут землю, задние догоняют */
  const fly = (T, up) => [WK(0, { px: 1, py: 1, cx: 3, cy: -3, na: 8, nl: 1, hd: -10, jaw: .7, ear: 1, hk: .6, tl: 20, h1x: -9, h1y: 0, h1p: 1, h2x: -12, h2y: 0, h2p: .9, f1x: 2, f1y: -11, f1p: 1.2, f2x: 5, f2y: -9, f2p: 1.1 }), WK(T * .18, { px: -1, py: up, cx: 5, cy: -6, arch: -.7, na: 8, nl: 3, hd: -12, jaw: .9, ear: 1, tl: 34, h1x: -14, h1y: -4, h1p: 1.3, h2x: -16, h2y: -2, h2p: 1.2, f1x: 6, f1y: -13, f1p: .9, f2x: 9, f2y: -11, f2p: .8 }), WK(T * .48, { px: -2, py: -3, cx: 6, cy: -4, arch: -.6, na: 14, nl: 5, hd: -13, jaw: 1, ear: 1, tl: 30, h1x: -12, h1y: -9, h1p: 1.2, h2x: -10, h2y: -10, h2p: 1.1, f1x: 13, f1y: -10, f1p: -.2, f2x: 15, f2y: -8, f2p: -.2 }), WK(T * .78, { px: 2, py: -5, cx: 4, cy: 1, arch: .9, na: 6, nl: 2, hd: -3, jaw: .6, ear: .8, tl: 18, h1x: 2, h1y: -9, h1p: .5, h2x: 5, h2y: -10, h2p: .5, f1x: 11, f1y: -3, f1p: -.2, f2x: 13, f2y: -2, f2p: -.2 }), WK(T, { px: 4, py: -4, cx: 3, cy: 6, arch: 1.2, na: 0, nl: 0, hd: 6, jaw: .4, ear: .8, tl: 26, h1x: 9, h1y: -6, h1p: .3, h2x: 12, h2y: -5, h2p: .3, f1x: 7, f2x: 9 })];
  def('wLeap', fly(.46, 0)); def('wOver', fly(.6, -1));
  /* сел на передние, зад догнал, проехал и отряхнулся */
  def('wLand', [WK(0, { px: 4, py: -3, cx: 3, cy: 7, arch: 1.2, na: 0, hd: 10, jaw: .3, ear: .8, tl: 28, h1x: 9, h1y: -5, h1p: .3, h2x: 12, h2y: -4, h2p: .3, f1x: 7, f2x: 9 }), WK(.08, { px: 3, py: 3, cx: 3, cy: 7.4, arch: 1.3, na: 4, hd: 14, jaw: .1, ear: .8, tl: 10, h1x: 9, h2x: 12, f1x: 7, f2x: 9 }), WK(.19, { px: 0, py: 5.4, cx: 2, cy: 5, arch: .5, na: 14, hd: 4, jaw: .2, ear: .6, tl: -8, h1x: 7, h2x: 9, f1x: 6, f2x: 8 }), WK(.36, { px: -1, py: 3, cx: 0, cy: 2.4, na: 8, hd: -6, jaw: .3, ear: .3, hk: .4, tl: 0, h1x: 3, h2x: 4, f1x: 3, f2x: 4 }), [.62, W_STALK]]);
  def('wHurt', [WK(0, { px: -3, cx: -5, cy: -3, arch: .3, na: -20, nl: -2, hd: -30, jaw: .9, ear: 1, tl: 20, lid: 0, f1x: -2, f1y: -4, f1p: .6 }), WK(.07, { px: -4, py: 1, cx: -7, cy: -1, arch: .8, na: -14, nl: -3, hd: -20, jaw: 1, ear: 1, tl: 4, lid: 0, f1x: -4, f1y: -5, f1p: .7 }), WK(.18, { px: -4, py: 4, cx: -6, cy: 4.6, arch: 1.1, na: 20, nl: -2, hd: 24, jaw: .5, ear: 1, tl: -20, f1x: -4, f2x: -3 }), WK(.36, { px: -2, py: 3, cx: -3, cy: 4, arch: .4, na: 24, hd: 4, jaw: .3, ear: .9, hk: .6, tl: -14 }), [.62, W_STALK]]);
  /* отбит: осел на зад, морда к земле, водит головой */
  def('wStun', [WK(0, { px: -4, py: 1, cx: -7, cy: -7, arch: -.4, na: -22, nl: 1, hd: -34, jaw: 1, ear: 1, tl: 30, lid: 0, f1x: -1, f1y: -9, f1p: .9, f2x: 3, f2y: -7, f2p: .8 }), WK(.14, { px: -5, py: 5, cx: -8, cy: -2, arch: .4, na: -6, hd: -16, jaw: .8, ear: 1, tl: 4, lid: 0, f1x: -2, f1y: -4, f1p: .5, f2x: 2 }), WK(.32, { px: -5, py: 8, cx: -5, cy: 5, arch: .9, na: 26, hd: 22, jaw: .4, ear: 1, tl: -24, f1x: -1, f2x: 3, h1x: 3, h2x: 4 }), WK(.6, { px: -4, py: 7.4, cx: -4, cy: 5.6, arch: .7, na: 32, hd: 16, jaw: .28, ear: 1, tl: -28, f1x: -1, f2x: 3, h1x: 3, h2x: 4 })]);
  def('wPinned', [WK(0, { px: -2, cx: -4, cy: -5, arch: .6, na: -24, nl: -1, hd: -34, jaw: 1, ear: 1, tl: 10, lid: 0, f1x: -2, f1y: -8, f1p: .8, f2x: 2, f2y: -6, f2p: .7 }), WK(.14, { px: -3, py: 3, cx: -5, cy: -2, arch: 1.1, na: 4, nl: -2, hd: 6, jaw: .7, ear: 1, tl: -18, f1x: -3, f1y: -3, f1p: .5, f2x: 1, f2y: -1, h1x: 3, h2x: 4 }), WK(.6, { px: -3, py: 5, cx: -4, cy: 1, arch: 1, na: 22, nl: -1, hd: 22, jaw: .5, ear: 1, tl: -30, f1x: -2, f2x: 2, h1x: 3, h2x: 4 }), WK(1.2, { px: -3, py: 6, cx: -4, cy: 3, arch: .8, na: 32, hd: 26, jaw: .4, ear: 1, tl: -30, f1x: -2, f2x: 2, h1x: 3, h2x: 4 })]);
  /* гибель: подломились передние, осел зад, голова легла последней */
  const LAID = { px: -2, py: 9.4, cx: 1, cy: 9.6, arch: -.2, na: 60, nl: 0, hd: 4, ear: .8, lid: 0, tl: -26, h1x: -9, h1p: 1.1, h2x: -8, h2p: 1, f1x: 11, f2x: 13 };
  def('wDie', [WK(0, { px: -2, cx: -4, cy: -4, na: -22, hd: -32, jaw: 1, ear: 1, tl: 18, lid: 0, f1x: -1, f1y: -5, f1p: .7 }), WK(.12, { px: -1, py: 2, cx: 0, cy: 4, arch: .6, na: 6, hd: 4, jaw: .8, ear: 1, tl: 0, lid: 0, f1x: 4, f2x: 3 }), WK(.26, { px: 0, py: 4, cx: 3, cy: 9.6, arch: .7, na: 34, hd: 14, jaw: .5, ear: .9, tl: -10, lid: 0, h1x: -3, h1p: .6, h2x: -3, h2p: .5, f1x: 10, f2x: 12 }), WK(.4, { ...LAID, na: 42, hd: -6, jaw: .3, py: 9 }), WK(.52, { ...LAID, jaw: .22 }), WK(.6, { ...LAID, na: 55, hd: 0, jaw: .2 }), WK(.7, { ...LAID, jaw: .18 })]);
  def('wFlung', [WK(0, { cx: -3, cy: -3, arch: .8, na: -10, hd: -26, jaw: 1, ear: 1, tl: 30, lid: 0, h1x: 3, h1y: -6, h1p: .8, h2x: 7, h2y: -8, h2p: .7, f1x: -4, f1y: -9, f1p: .8, f2x: 0, f2y: -7, f2p: .9 }), WK(.3, { cx: -2, cy: -1, arch: -.4, na: 6, hd: 12, jaw: .7, ear: 1, tl: 10, lid: 0, h1x: -8, h1y: -7, h1p: 1, h2x: -5, h2y: -9, h2p: 1, f1x: 6, f1y: -8, f1p: .3, f2x: 9, f2y: -10, f2p: .4 })]);
  def('wLie', [WK(0, { ...LAID, py: 7, cy: 10, na: 30, hd: 20, jaw: .7 }), WK(.14, { ...LAID, py: 9.8, cy: 8.6, na: 66, hd: -8, jaw: .4 }), WK(.32, { ...LAID, jaw: .2 })]);
  /* поднимается: передние, зад, встряхнулся от морды к хвосту */
  def('wGetup', [WK(0, { ...LAID, jaw: .2 }), WK(.14, { px: -2, py: 9, cx: 0, cy: 6, arch: .3, na: 24, hd: 2, jaw: .3, ear: .8, tl: -20, h1x: -3, h2x: -2, f1x: 4, f2x: 6 }), WK(.28, { px: -1, py: 3, cx: 0, cy: 3, arch: .8, na: 14, hd: 10, jaw: .2, ear: .5, tl: -8, f1x: 2, f2x: 3 }), WK(.36, { py: 2, cy: 2, na: 14, hd: -14, ear: 1, tl: 14 }), WK(.44, { py: 1.6, cy: 2, na: 18, hd: 12, ear: .2, tl: -14, hk: .6 }), [.54, W_STALK]]);
}
/* рывок от удара: тело отбрасывает, голова мотается */
const wolfJolt = (p, j) => { const q = { ...p }, a = Math.abs(j); q.px += j * 3; q.cx += j * 5; q.na += j * -9; q.hd += j * 20; q.arch += a * .8; q.py += a * 1.4; q.jaw = Math.max(q.jaw, a * .6); q.ear = Math.min(1, q.ear + a); return q; };
/* разворот: корпус на миг короче, передние лапы поджаты */
const wolfTurn = (p, u) => { const q = { ...p }, e = u * u; q.px += 7.5 * e; q.cx -= 6 * e; q.cy -= 2 * e; q.arch += .7 * e; q.h1x += 5 * e; q.h2x += 4 * e; q.f1x -= 6 * e; q.f2x -= 6 * e; q.f1y -= 3 * Math.sin(u * Math.PI); q.f2y -= 4 * Math.sin(u * Math.PI); q.na -= 8 * e; q.hd -= 6 * e; return q; };
