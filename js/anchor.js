'use strict';
/* Якорь с корабля, который не вернулся. Самое тяжёлое, что герой может поднять: в бою он волочит его за собой, в пути несёт на плече.
   Лапы вгрызаются в землю и вырывают из неё мёрзлые комья, под ударом встаёт лёд. От кольца к поясу идёт цепь.
   Приём «Отдать якорь!»: раскрутил, бросил на всю цепь, лёд кольцом — и рывком обратно вместе со всеми, кого зацепило. */

/* ---------- облик ---------- */
/* слева направо: кольцо, дубовый шток торцом, веретено в смолёной верёвке, пятка и две лапы дугой с широкими рогами.
   Лёд нарос на пятке гребнем и дальше по лапам тонкой коркой */
const ANKP = { W: 78, H: 47, px: 22, cy: 23, st: ramp('#0d1216 #1b252b #304047 #51656a #81958f #c3ccba'), ru: ramp('#2c1a12 #4e2f1e #714832'), oak: ramp('#20160d #412c19 #67492a #92703f'), tar: ramp('#17120f #35291c #574430 #7d684a'), ice: ramp('#123f5c #2878a0 #5fb6d6 #a9e2f2 #ecfbff'), sh: ramp('#5f5b4b #97927a #cbc6ab') };
const ankPaint = frost => {
  const { W, H, cy, st, ru, oak, tar, ice, sh } = ANKP, b = new Buf(W, H), q = new Buf(W, H), R = new Buf(W, H), N = 40, C = cy + .5;
  /* силуэт одним куском: пятка толще всего, лапы к рогам сужаются */
  const arm = (s, u) => { const a = u * 1.42; return [66 - (1 - Math.cos(a)) * 24, C + s * Math.sin(a) * 16.6]; };
  for (const s of [-1, 1]) { let p = null; for (let i = 0; i <= N; i++) { const u = i / N, [x, y] = arm(s, u), r = lerp(4.6, 2.5, smooth(u)); if (p) q.capsule(p[0], p[1], p[2], x, y, r, st[3]); p = [x, y, r]; } }
  q.poly([54, C - 3, 62, C - 5, 69, C - 4.4, 72.6, C, 69, C + 4.4, 62, C + 5, 54, C + 3], st[3]); q.rect(8, cy - 3, 54, 7, st[3]);
  for (const s of [-1, 1]) q.poly([36.6, C + s * 22, 42, C + s * 13.4, 49.6, C + s * 9.6, 56.4, C + s * 15.4, 51.6, C + s * 20.6, 44, C + s * 22.8], st[3]);
  /* объём: свет сверху и спереди, снизу тень; у рогов ещё и ребро посередине */
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (q.get(x, y)) {
    let u = 0, d = 0, l = 0, r = 0; while (u < 9 && q.get(x, y - u - 1)) u++; while (d < 9 && q.get(x, y + d + 1)) d++; while (l < 9 && q.get(x - l - 1, y)) l++; while (r < 9 && q.get(x + r + 1, y)) r++;
    const t = u / (u + d + 1); let k = u === 0 ? 4 : t < .34 ? 3.4 : t < .68 ? 2.4 : 1.4; if (d === 0) k = .6; if (r === 0 && x > 40) k += .8; if (l === 0 && x > 36) k -= .7; const horn = x < 57 && Math.abs(y - C) > 9; if (horn && u > 0 && d > 0) { const e = (x - 36.6) * .52 + Math.abs(y - C) - 22.6; k = e < -2.4 ? 3.4 : e < 0 ? 4 : e < 3 ? 2.2 : 1.4; if (y > C) k -= .5; } k += (vnoise(x / 3.4, y / 2.8, 9) - .5) * .9; b.set(x, y, st[clamp(rn(k), 0, 5)]);
    if (vnoise(x / 5, y / 4.4, 29) > (horn ? .8 : .68) && u > 1 && d > 0) b.set(x, y, ru[clamp(rn(k - 1.4), 0, 2)]);
  }
  /* кольцо, в него продета цепь */ for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, x = 4.4 + Math.cos(a) * 3.8, y = C + Math.sin(a) * 4.8, s = Math.sin(a + .6); b.rect(x - .5, y - .5, 2, 2, st[s < -.2 ? 4 : s < .5 ? 2 : 1]); }
  /* шток виден с торца */ b.rect(10, cy - 6, 5, 13, (x, y) => oak[clamp((y < cy - 4 ? 3 : y < cy + 2 ? 2 : 1) - (x === 14 ? 1 : 0), 0, 3)]); b.rect(10, cy - 2, 5, 5, (x, y) => st[y < cy - 1 ? 4 : y < cy + 1 ? 3 : 1]); b.set(12, cy, st[0]); b.set(11, cy - 4, oak[0]); b.set(12, cy + 4, oak[0]);
  /* смолёная верёвка под ладонями */ for (let x = 16; x < 36; x++) for (let y = cy - 3; y < cy + 4; y++) { const m = (x + y + 60) % 5; b.set(x, y, tar[clamp((m === 0 ? 0 : m < 3 ? 2 : 1) + (y === cy - 3 ? 1 : 0) - (y > cy + 1 ? 1 : 0), 0, 3)]); } for (const x of [15, 36]) { b.rect(x, cy - 4, 1, 9, tar[1]); b.set(x, cy - 4, tar[3]); b.set(x, cy + 4, tar[0]); }
  /* ракушки: тесной кучкой, без тёмной середины, чтобы не глядели */ for (const [x, y, r] of [[59, cy + 9, 1], [56, cy + 11, .6], [61, cy + 12, .6], [43, cy + 1, .7], [46, cy + 2, .5]]) { b.ellipse(x + .5, y + .6, r + .7, r + .7, sh[0]); b.ellipse(x + .3, y + .2, r, r, sh[1]); b.set(x, y - (r > .8 ? 1 : 0), sh[2]); }
  if (!frost) return b;
  /* наледь: тонкая корка по наружной кромке лап, гуще к пятке */ for (let y = 0; y < H; y++) for (let x = 50; x < W; x++) if (q.get(x, y) && (!q.get(x + 1, y) || !q.get(x, y - 1) && y < C)) { const n = vnoise(x / 4, y / 4, 31); if (n < .74 - (x - 50) * .022) continue; b.set(x, y, ice[3]); if (q.get(x - 1, y)) b.set(x - 1, y, ice[2]); }
  /* гребень на пятке: три кристалла из одного корня */
  const spike = (x, y, a, h, w) => { const c = Math.cos(a), s = Math.sin(a), P = (u, v) => [x + c * u - s * v, y + s * u + c * v]; b.poly([...P(-1, -w), ...P(h * .5, -w * .82), ...P(h, 0), ...P(-1, 0)], ice[3]); b.poly([...P(-1, 0), ...P(h, 0), ...P(h * .5, w * .82), ...P(-1, w)], ice[1]); const [x0, y0] = P(-1, 0), [x1, y1] = P(h - 1, 0); b.line(rn(x0), rn(y0), rn(x1), rn(y1), ice[2]); b.set(rn(x1), rn(y1), ice[4]); };
  spike(67, C - 5.4, -.74, 8.6, 2.6); spike(67, C + 5.6, .7, 7.6, 2.6); spike(69, C, -.04, 9, 3);
  return b;
};
const ankSprite = made0('ankor', () => ({ b: ankPaint(1), px: ANKP.px, py: ANKP.cy + .5, len: 49, hw: 7, hb: 7 }));
WEAPON.anchor = ankSprite; GRIP.anchor = [-11, 10, -9]; TRAIL.anchor = [[226, 246, 250], [74, 128, 150]];

QUIVER.push('anchor'); PRIZES.push('anchor'); HOWTO.anchor = 'Лежит на дне у пристани Хольма, и держат его крепко.';

/* ---------- цепь ---------- */
/* up — якорь поднят на плечо (1) или лежит на земле (0), v — с какой скоростью падает; rope — звенья цепи в мире, belt — где она пристёгнута */
const ANK = { up: 1, v: 0, drag: 0, belt: [70, 86], rope: null, tail: null, out: false }, ANKLINK = 9, ANKLEN = 42;
/* звенья вдоль ломаной: открытое звено видно плашмя, закрытое — ребром. put(x, y, тон 0…3) */
function linkLine(pts, put, ph = 0) {
  let s = ph; for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], d = Math.hypot(x1 - x0, y1 - y0); if (d < .01) continue; const ux = (x1 - x0) / d, uy = (y1 - y0) / d, sg = uy * ux < 0 || Math.abs(ux) > Math.abs(uy) ? 1 : -1, nx = -uy * sg, ny = ux * sg;
    for (let t = 0; t < d; t += .8, s += .8) { const m = s % 6.6, x = x0 + ux * t, y = y0 + uy * t; if (m < 4.2) { const r = 1.15; put(x + nx * r, y + ny * r, 1); put(x - nx * r, y - ny * r, 3); if (m < .8 || m > 3.4) put(x, y, 2); } else { put(x, y + 1, 0); put(x, y, m > 4.8 && m < 6 ? 3 : 2); } }
  } return s;
}
const ANKTONE = [ANKP.st[0], ANKP.st[2], ANKP.st[3], ANKP.st[4]], ANKCSS = ANKTONE.map(css);
const ankRing = (H, wa, s) => { const r = (ANKP.px - 4.4) * s; return [H[0] - Math.cos(wa) * r, H[1] - Math.sin(wa) * r]; };
/* цепь висит между кольцом и поясом: оба конца держат тело и рука, середина летает сама */
function ankSwing(dt) {
  const q = ANK; if (!P.hand || !P.tip || q.bare) { q.rope = null; return; } const a = Math.atan2(P.tip[1] - P.hand[1], P.tip[0] - P.hand[0]), r = ankRing(P.hand, a, Math.max(.3, Math.hypot(P.tip[0] - P.hand[0], P.tip[1] - P.hand[1]) / WEAPON.anchor.len)), A = [P.wx(r[0]), P.wy(r[1])], B = [P.wx(q.belt[0]), P.wy(q.belt[1])], n = ANKLINK; let R = q.rope;
  if (!R || Math.hypot(R[0].x - A[0], R[0].y - A[1]) > 70) R = q.rope = Array.from({ length: n + 1 }, (_, i) => { const u = i / n, x = lerp(A[0], B[0], u), y = lerp(A[1], B[1], u) + Math.sin(u * Math.PI) * 9; return { x, y, px: x, py: y }; });
  const h = dt / 2, seg = Math.max(ANKLEN, Math.hypot(A[0] - B[0], A[1] - B[1])) / n, fl = floorY(P.x, P.y - 6) - 1.5;
  for (let k = 0; k < 2; k++) {
    for (let i = 1; i < n; i++) { const p = R[i], vx = (p.x - p.px) * .975, vy = (p.y - p.py) * .975; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + 900 * h * h; if (p.y > fl) { p.y = fl; p.px = lerp(p.px, p.x, .4); } }
    for (let it = 0; it < 7; it++) { R[0].x = A[0]; R[0].y = A[1]; R[n].x = B[0]; R[n].y = B[1]; for (let i = 1; i <= n; i++) { const a = R[i - 1], b = R[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, e = (d - seg) / d * .5; if (d <= seg) continue; if (i > 1) { a.x += dx * e; a.y += dy * e; } if (i < n) { b.x -= dx * e; b.y -= dy * e; } } }
  }
}
/* рисуется при якоре: у героя — живая, у куклы и на стойке — просто провисает */
function ankChain(b, H, wa, s, k, phase, p, L) {
  if (!phase || p.spinning) return; const q = ANK, E = ankRing(H, wa, s), own = L === P.L && b === P.buf, B = own ? q.belt : L.ankBelt || q.belt, live = own && q.rope; let pts;
  if (live) { const R = q.rope, n = R.length - 1, lx = r => P.rx + (r.x - P.x) * P.face, ly = r => P.ry + r.y - P.y, d0 = [E[0] - lx(R[0]), E[1] - ly(R[0])], d1 = [B[0] - lx(R[n]), B[1] - ly(R[n])]; pts = R.map((r, i) => { const u = i / n; return [lx(r) + lerp(d0[0], d1[0], u), ly(r) + lerp(d0[1], d1[1], u)]; }); }
  else { const d = Math.hypot(E[0] - B[0], E[1] - B[1]), sag = Math.sqrt(Math.max(0, ANKLEN * ANKLEN - d * d)) * .42; pts = Array.from({ length: 9 }, (_, i) => { const u = i / 8; return [lerp(E[0], B[0], u), lerp(E[1], B[1], u) + Math.sin(u * Math.PI) * sag]; }); }
  linkLine(pts, (x, y, t) => b.set(rn(x), rn(y), ANKTONE[t]));
}
/* на поясе — два витка цепи; там же она и пристёгнута */
function ankBelt(b, q, L) { const y = q.hy - 1.6, x0 = q.hx - q.w * .98, x1 = q.hx + q.w * .98; if (!ANK.out) linkLine([[x0, y], [x1, y + .6]], (x, v, t) => b.set(rn(x), rn(v), ANKTONE[t]), 1); }
/* у костра он стоит, как и положено якорю: лапы в земле, кольцо наверху, цепь лежит рядом */
function ankRack(sh) {
  const b = new Buf(84, 78), G = 74, x = 40, a = 101 * RAD, W = WEAPON.anchor, L = W.px + W.len - 9, E = [x - Math.cos(a) * L, G - Math.sin(a) * L]; if (sh) drawShield(b, x + 17, G - 9, 8.6, .9, P.L);
  spin(b, W.b, E[0] + Math.cos(a) * W.px, E[1] + Math.sin(a) * W.px, W.px, W.py, a, 1); for (let y = G; y < b.h; y++) for (let i = 0; i < b.w; i++) b.set(i, y, 0); b.outline(EDGE);
  const R = [E[0] + Math.cos(a) * 4.4, E[1] + Math.sin(a) * 4.4], pts = [R]; for (let i = 1; i <= 12; i++) { const u = i / 12; pts.push([R[0] + 9 * Math.sin(u * 1.5) + u * 3, lerp(R[1], G - 2, u * u * .35 + u * .65)]); } for (let i = 1; i <= 16; i++) { const v = i / 16 * TAU * 1.4; pts.push([R[0] + 12 - 8 * (1 - Math.cos(v)) * .5 + i * .3, G - 2 - Math.max(0, Math.sin(v)) * 1.6]); } linkLine(pts, (X, Y, t) => b.set(rn(X), Math.min(G - 1, rn(Y)), ANKTONE[t]));
  for (let i = 0; i < 26; i++) { const X = x - 26 + i * 2 + rn(hash2(i, 3, 5) * 2), h = 1 + rn(hash2(i, 7, 2) * 2); if (b.get(X, G - 2)) for (let j = 0; j < h; j++) b.set(X, G - 1 - j, FKR.boot[j ? 1 : 0]); }
  const o = b.canvas(); o.oy = G; o.ox = 32; return o;
}
/* цепь в мире: от рук до брошенного якоря */
function drawAnkLine(SX, SY, x0, y0, x1, y1, sag, wave, ph, slip = 0) {
  const d = Math.hypot(x1 - x0, y1 - y0); if (d < 3) return; const n = Math.max(3, Math.ceil(d / 9)), nx = -(y1 - y0) / d, ny = (x1 - x0) / d, pts = []; for (let i = 0; i <= n; i++) { const u = i / n, e = 4 * u * (1 - u), w = Math.sin(u * 9 - ph) * wave * e; pts.push([x0 + (x1 - x0) * u + nx * w, y0 + (y1 - y0) * u + ny * w + sag * e]); }
  linkLine(pts, (x, y, t) => { g.fillStyle = ANKCSS[t]; g.fillRect(SX(x), SY(y), 1, 1); }, ((slip % 6.6) + 6.6) % 6.6);
}

/* ---------- стойки ---------- */
/* низкая: якорь лежит позади, лапа пашет землю; высокая: на плече; глухая: поднят перед собой, кольцо упёрто у пояса */
const AN_LOW = pose({ ln: 9, hx: 2, hy: 3, tw: -.7, ax: -5, ay: 11, ab: 6, wa: -196, two: 1, f1x: 10, f2x: -8, dig: 14 }), AN_HIGH = pose({ ln: 5, hx: 1, hy: 1.4, tw: .1, ax: 10, ay: 8, ab: 6, wa: -152, two: 1, f1x: 6, f2x: -6 }), AN_BLOCK = pose({ ln: 1, hx: -1, hy: 4, tw: -.2, ax: 10, ay: 5, ab: 6, wa: -56, two: 1, f1x: 10, f2x: -9 }), AN_STUCK = { ln: 13, hx: 7, hy: 6, tw: .8, hdx: 1, hdy: 1.4, ax: 13, ay: 13, ab: 4, wa: 12, two: 1, f1x: 17, f2x: -11, f2p: -.4, dig: 16 };
const AN_BACK = pose({ ln: -12, hx: -5, hy: 2.6, tw: -1, hdx: -1.4, hdy: -.6, ax: -8, ay: -14, ab: -5, wa: -172, two: 1, f1x: 10, f1y: -1, f2x: -9 }), AN_OVER = { ln: -4, hx: 2, hy: 1, tw: -.3, hdx: -.8, ax: 2, ay: -14, ab: -4, wa: -118, two: 1, f1x: 11, f2x: -7 }, AN_L0 = { ...AN_LOW, wa: 164 };
Object.assign(ANIM, {
  /* из-за спины через голову — и лапой в землю. Он там и остаётся, пока его не вырвут */
  anSlam: [[0, AN_LOW], K(.13, { ln: 12, hx: 3, hy: 5.4, tw: -1, hdx: .6, ax: -7, ay: 12, ab: 6, wa: -199, two: 1, f1x: 11, f2x: -8, dig: 14 }, easeOut), K(.29, { ln: -12, hx: -5, hy: 1.4, tw: -1, hdx: -1.2, ax: -8, ay: -12, ab: -5, wa: -166, two: 1, f1x: 9, f1y: -5, f2x: -9 }, easeOut), K(.385, { ln: -7, hx: -1, hy: -2, tw: -.4, hdx: -1, hdy: -1, ax: 5, ay: -19, ab: -4, wa: -104, two: 1, f1x: 14, f1y: -11, f1p: .3, f2x: -7, f2p: -.5 }), K(.46, { ln: 17, hx: 8, hy: 7.4, tw: 1, hdx: 2, hdy: 2.4, ax: 14, ay: 13, ab: 3, wa: 15, two: 1, f1x: 19, f2x: -12, f2p: -.7, dig: 18 }, whip), K(.52, { ln: 12, hx: 7, hy: 5.4, tw: .8, hdx: 1, hdy: 1, ax: 13, ay: 11, ab: 4, wa: 11, two: 1, f1x: 18, f2x: -11, f2p: -.6, dig: 16 }, easeOut), K(.62, AN_STUCK), K(.86, AN_STUCK), K(1, { ln: -6, hx: 3, hy: 5, tw: 0, hdx: -.6, ax: 11, ay: 8, ab: 5, wa: 2, two: 1, f1x: 14, f1p: .2, f2x: -8, dig: 12 }), K(1.15, AN_OVER), [1.36, AN_HIGH]],
  /* вырвал: упёрся, откинулся, и лапа выходит с комом мёрзлой земли */
  anRip: [K(0, AN_STUCK), K(.1, { ln: -2, hx: 3, hy: 7.4, tw: .4, hdx: .4, ax: 14, ay: 13, ab: 4, wa: 11, two: 1, f1x: 17, f1p: .25, f2x: -6, dig: 16 }, easeOut), K(.2, { ln: -17, hx: -2, hy: 5.8, tw: .2, hdx: -1.6, hdy: -.4, ax: 13, ay: 10, ab: 5, wa: 7, two: 1, f1x: 16, f1p: .5, f2x: -8, dig: 14 }), K(.29, { ln: -12, hx: 4, hy: .6, tw: .9, hdx: -1.2, ax: 14, ay: -9, ab: 4, wa: -48, two: 1, f1x: 17, f1p: .2, f2x: -7, f2p: -.6 }, whip), K(.36, { ln: -12, hx: 4, hy: -1.4, tw: .6, hdx: -1.4, hdy: -1.2, ax: 5, ay: -18, ab: -4, wa: -104, two: 1, f1x: 16, f1p: .1, f2x: -8, f2p: -.6 }, easeOut), K(.47, { ln: -10, hx: 1, hy: .4, tw: -.2, hdx: -1.2, ax: -4, ay: -15, ab: -5, wa: -150, two: 1, f1x: 13, f2x: -8 }, easeOut), K(.6, { ln: -8, hx: 0, hy: 1.4, tw: -.3, hdx: -.8, ax: -2, ay: -11, ab: -5, wa: -158, two: 1, f1x: 11, f2x: -8 }), [.94, AN_HIGH]],
  /* с разбега: якорь и так волочился — нога в упор, и он летит понизу сам, поднимая землю */
  anRun: [K(0, { ...AN_L0, ln: 13, hx: 3, hy: 2, ax: -7, f1x: 9 }), K(.11, { ln: 5, hx: 3, hy: 3.6, tw: -1, hdx: .4, ax: -10, ay: 10, ab: 6, wa: 170, two: 1, f1x: 18, f1y: -4, f1p: .3, f2x: -8, f2p: -.3, dig: 14 }, easeOut), K(.2, { ln: -1, hx: 3, hy: 6, tw: -.9, ax: -9, ay: 12, ab: 6, wa: 160, two: 1, f1x: 19, f1p: .1, f2x: -8, dig: 14 }), K(.3, { ln: 7, hx: 9, hy: 3.4, tw: 1, hdx: 1, ax: 16, ay: 3, ab: 3, wa: -4, two: 1, f1x: 20, f2x: -11, f2p: -.7, dig: 8 }, whip), K(.37, { ln: -9, hx: 8, hy: -1, tw: 1, hdx: -1, hdy: -1.2, ax: 8, ay: -15, ab: 3, wa: -84, two: 1, f1x: 19, f1y: -1, f2x: -9, f2p: -.8 }, easeOut), K(.48, { ln: -14, hx: 5, hy: .2, tw: .3, hdx: -1.6, hdy: -.6, ax: -2, ay: -16, ab: -5, wa: -146, two: 1, f1x: 17, f2x: -9, f2p: -.4 }, easeOut), K(.64, { ln: -9, hx: 3, hy: 2, tw: 0, hdx: -.8, ax: 0, ay: -10, ab: -5, wa: -156, two: 1, f1x: 14, f2x: -8 }), [.98, AN_HIGH]],
  /* из кувырка: лапой за ноги и рывок на себя */
  anHook: [K(0, { ln: 14, hx: 2, hy: 8, tw: -.9, ax: -7, ay: 11, ab: 6, wa: 168, two: 1, f1x: 11, f2x: -9, dig: 14 }), K(.09, { ln: 10, hx: 1, hy: 8.4, tw: -1, ax: -10, ay: 11, ab: 6, wa: 173, two: 1, f1x: 13, f2x: -10, dig: 14 }, easeOut), K(.185, { ln: 17, hx: 7, hy: 8.6, tw: 1, hdx: 1.8, hdy: 1.4, ax: 18, ay: 11, ab: 2, wa: 3, two: 1, f1x: 18, f2x: -13, f2p: -.7, dig: 12 }, whip), K(.23, { ln: 14, hx: 6, hy: 8, tw: .9, hdx: 1.4, hdy: 1, ax: 17, ay: 11, ab: 3, wa: 6, two: 1, f1x: 18, f2x: -12, f2p: -.6, dig: 14 }, easeOut), K(.33, { ln: -11, hx: 0, hy: 6.4, tw: -.4, hdx: -1, ax: 3, ay: 10, ab: 6, wa: 7, two: 1, f1x: 15, f1p: .4, f2x: -8, dig: 14 }, easeOut), K(.44, { ln: -9, hx: 0, hy: 4, tw: -.3, hdx: -.8, ax: 4, ay: 3, ab: 6, wa: -22, two: 1, f1x: 14, f1p: .2, f2x: -8 }), K(.58, AN_OVER), [.82, AN_HIGH]],
  /* пяткой в грудь: наледь колет */
  anRam: [K(0, AN_BLOCK), K(.1, { ln: -4, hx: -4, hy: 3.6, tw: -.8, ax: -4, ay: 5, ab: 6, wa: -8, two: 1, f1x: 6, f2x: -9 }, easeOut), K(.195, { ln: 12, hx: 8, hy: 4.4, tw: 1, hdx: 2, ax: 14, ay: 4, ab: 4, wa: -5, two: 1, f1x: 18, f2x: -11, f2p: -.6 }, stab), K(.3, { ln: 10, hx: 7, hy: 4.4, tw: .9, hdx: 1.6, ax: 12, ay: 5, ab: 4, wa: -4, two: 1, f1x: 18, f2x: -11, f2p: -.6 }), [.66, AN_BLOCK]],
  anAir: [K(0, { ln: -3, hx: -2, tw: -.8, hdx: -.6, ax: -8, ay: -9, ab: -5, wa: -176, two: 1, f1x: 7, f1y: -9, f1p: .2, f2x: -5, f2y: -5, f2p: -1 }), K(.13, { ln: -14, hx: -3, tw: -1, hdx: -1.4, hdy: -.6, ax: -8, ay: -16, ab: -5, wa: -160, two: 1, f1x: 11, f1y: -12, f1p: .3, f2x: -6, f2y: -7, f2p: -1.1 }, easeOut), K(.24, { ln: 16, hx: 3, tw: 1, hdx: 2, hdy: 2, ax: 15, ay: 7, ab: 3, wa: 34, two: 1, f1x: 3, f1y: -6, f1p: -.2, f2x: -9, f2y: -8, f2p: -1.3 }, whip), K(.35, { ln: 15, hx: 2, tw: 1, hdx: 2, hdy: 3, ax: 13, ay: 12, ab: 3, wa: 72, two: 1, f1x: 4, f1y: -5, f2x: -9, f2y: -7, f2p: -1.2 }, easeOut), K(.64, { ln: 8, hdy: 2, ax: 10, ay: 12, ab: 4, wa: 36, two: 1, f1x: 6, f1y: -2, f2x: -5, f2y: -4, f2p: -.6 })],
  /* вниз — верхом на якоре */
  adUp: [K(0, { ln: 2, tw: -.5, ax: -2, ay: 4, ab: 5, wa: 138, two: 1, f1x: 6, f1y: -7, f2x: -4, f2y: -4, f2p: -.8 }), K(.13, { ln: 1, hx: 0, hy: -3, tw: 0, hdx: .4, ax: 8, ay: -8, ab: 5, wa: 92, two: 1, f1x: 7, f1y: -14, f1p: -.2, f2x: -5, f2y: -12, f2p: -.6 }, easeOut)],
  adDown: [K(0, { ln: 1, hx: 0, hy: -3, tw: 0, hdx: .4, ax: 8, ay: -8, ab: 5, wa: 92, two: 1, f1x: 7, f1y: -14, f1p: -.2, f2x: -5, f2y: -12, f2p: -.6 }), K(.1, { ln: 6, hx: 0, hy: -2, tw: .2, hdx: 1, hdy: 1.6, ax: 9, ay: -10, ab: 5, wa: 89, two: 1, f1x: 8, f1y: -12, f1p: -.4, f2x: -6, f2y: -12, f2p: -1 }, easeOut)],
  adHit: [K(0, { ln: 16, hx: 1, hy: 7.4, tw: .4, hdx: 2, hdy: 4, ax: 13, ay: -2, ab: 5, wa: 84, two: 1, f1x: 11, f2x: -11, f2p: -.8, dig: 60 }), K(.06, { ln: 12, hx: 1, hy: 6, tw: .4, hdx: 1.6, hdy: 3, ax: 12, ay: -4, ab: 5, wa: 82, two: 1, f1x: 11, f2x: -11, f2p: -.8, dig: 60 }, easeOut), K(.16, { ln: 15, hx: 1, hy: 7, tw: .4, hdx: 1.6, hdy: 3.6, ax: 13, ay: -2, ab: 5, wa: 83, two: 1, f1x: 11, f2x: -11, f2p: -.7, dig: 60 }), K(.42, { ln: -10, hx: -1, hy: 5, tw: .1, hdx: -1, ax: 11, ay: -2, ab: 5, wa: 72, two: 1, f1x: 13, f1p: .3, f2x: -9, dig: 60 }), K(.58, { ln: -8, hx: 2, hy: 1, tw: .3, hdx: -1, ax: 12, ay: -7, ab: 4, wa: -30, two: 1, f1x: 13, f2x: -8 }), K(.68, AN_OVER), [.9, AN_HIGH]],
  /* копит удар: якорь поднят за спиной и тянет назад */
  anWind: [[0, AN_LOW], K(.13, { ln: 11, hx: 3, hy: 5, tw: -1, hdx: .6, ax: -7, ay: 12, ab: 6, wa: -199, two: 1, f1x: 10, f2x: -8, dig: 14 }), [.34, AN_BACK]],
  anSmash: [[0, AN_BACK], K(.085, { ln: -15, hx: -4, hy: -2.4, tw: -1, hdx: -2, hdy: -1, ax: -2, ay: -20, ab: -5, wa: -128, two: 1, f1x: 15, f1y: -14, f1p: .3, f2x: -8, f2y: -4, f2p: -.7 }, easeOut), K(.18, { ln: 18, hx: 9, hy: 8, tw: 1, hdx: 2, hdy: 2.8, ax: 15, ay: 14, ab: 3, wa: 18, two: 1, f1x: 21, f2x: -13, f2p: -.8, dig: 22 }, whip), K(.24, { ln: 13, hx: 8, hy: 6, tw: .9, hdx: 1.4, hdy: 1.4, ax: 14, ay: 12, ab: 4, wa: 13, two: 1, f1x: 20, f2x: -12, f2p: -.7, dig: 20 }, easeOut), K(.36, { ...AN_STUCK, hx: 8, hy: 7, f1x: 19 }), K(.64, { ...AN_STUCK, hx: 8, hy: 7, f1x: 19 }), K(.8, { ln: -6, hx: 3, hy: 5, tw: 0, hdx: -.6, ax: 11, ay: 8, ab: 5, wa: 2, two: 1, f1x: 15, f1p: .2, f2x: -8, dig: 12 }), K(.95, AN_OVER), [1.16, AN_HIGH]],
  /* добивание: через голову на того, кто стоит на коленях */
  anDoom: [K(0, { ln: -7, hx: -3, hy: 1, tw: -1, ax: -7, ay: -12, ab: -5, wa: -168, two: 1, f1x: 7, f2x: -8 }), K(.17, { ln: -14, hx: -4, hy: -1.6, tw: -.9, hdx: -2, hdy: -1, ax: 1, ay: -20, ab: -5, wa: -124, two: 1, f1x: 11, f1y: -11, f1p: .2, f2x: -8, f2p: -.5 }), K(.245, { ln: 17, hx: 9, hy: 7.6, tw: 1, hdx: 2, hdy: 2.4, ax: 14, ay: 12, ab: 3, wa: 13, two: 1, f1x: 19, f2x: -12, f2p: -.7, dig: 18 }, whip), K(.31, { ln: 13, hx: 8, hy: 6, tw: .9, hdx: 1.4, hdy: 1.4, ax: 13, ay: 11, ab: 4, wa: 9, two: 1, f1x: 18, f2x: -12, f2p: -.6, dig: 16 }, easeOut), K(.4, { ...AN_STUCK, f1x: 18 }), K(.58, { ...AN_STUCK, f1x: 18 }), K(.72, { ln: -5, hx: 3, hy: 4, tw: 0, ax: 11, ay: 6, ab: 5, wa: -8, two: 1, f1x: 14, f1p: .2, f2x: -8 }), K(.86, AN_OVER), [1.04, AN_HIGH]],
});
VORTEX.anchor = { t0: .24, t1: .92, end: 1.5, turns: 1, from: { ...AN_LOW, wa: 176 }, y: 5, hy: 5.4, r: 13, len: 49, ry: 13, two: 1, to: AN_HIGH };

/* ---------- лёд под ударом ---------- */
/* кольцо льда: от места удара в обе стороны встают глыбы, чем дальше, тем ниже. Кого задело, того бьёт и морозит */
function iceRing(x, y, R, k, o = {}) {
  const n = Math.max(1, Math.round((R - 8) / 19)), seen = o.seen || new Set(); FX.ring(x, y - 1, R, '#c9f4ff', .3, .22); lamp(x, y - 10, 66 + 50 * k, '#6fc8ec', .2); iceBurst(x, y, 5 + k * 12 | 0, 80 + k * 50); snd('iceUp', x, .5 + k * .6); if (k > .5) { crackAt(x, y, R * .62, 6, 'frost'); FX.ring(x, y - 1, R * .6, '#ffffff', .2, .2); }
  for (const s of [-1, 1]) { let stop = false, yy = y; for (let i = 0; i < n; i++) later(.025 + i * .045, () => {
    if (stop) return; const X = x + s * (13 + i * 19), Y = floorY(X, yy - 14); if (Math.abs(X - P.x) < 9 && Math.abs(Y - P.y) < 20) return; if (LAND.slog && freezeMire(X)) { stop = true; return; } if (inPit(X) || nearPit(X) || DEEP && walled(x, X, y - 10) || Math.abs(Y - yy) > 24) { stop = true; return; } yy = Y; const h = (.36 + .42 * k) * (1 - i / n * .4), v = (i * 2 + (s > 0 ? 1 : 0) + (x | 0)) % 4;
    putFx({ x: X, y: Y, F: s, k: h, v, d: .46 + .34 * k + i * .02, [Math.abs(X - P.x) < 30 ? 'back' : 'front']: drawIce, glow: glowIce, step(q) { if (q.t > q.d - .02 && !q.brk) { q.brk = 1; iceBurst(q.x, q.y, 5 + h * 9 | 0, 100); if (i % 2 === 0) snd('iceBrk', q.x, .3 + k * .4); lamp(q.x, q.y - 10, 34, '#8fdcf4', .1); } } });
    FX.stone(X, Y, 2, 70); if (i) snd('iceUp', X, .3 + k * .3, i); smite(X - 10, X + 10, Y - 28, Y + 3, s, 1.4, null, { from: X - s * 4 });
    for (const f of G.foes) if (foeAlive(f) && !seen.has(f) && !(f.fly && f.y < Y - 34) && Math.abs(f.x - X) < 11 + f.r && Math.abs(f.y - Y) < (f.boss ? 70 : 26)) {
      seen.add(f);
      const dir = Math.sign(f.x - x) || s, w = 1.1 + k * .8, heavy = k > .7;
      const r = f.hurt({ dmg: Math.round((7 + 12 * k) * power()), poise: 12 + 26 * k, dir, w, heavy, fell: heavy, crash: heavy });
      if (r !== 'none') steelImpact(f, r, { id: 'anchor', x: f.x, y: f.y - 8, dir, w, heavy, cut: -78,
        thrust: true, shot: true, element: 'ice', volume: .75, own: false });
      soakEl(f, 'ice', .16 + .34 * k); iceBurst(f.x, f.y - 8, 5, 90);
    }
  }); }
}
const ankMark = (d = 64) => { const x = P.x + P.face * d; return [x, floorY(x, P.y - 14)]; };
const ankBite = (d, k) => { const [x, y] = ankMark(d); snd('anClang', x, .7); FX.stone(x, y, 8, 120); FX.dust(x, 10, 12, 60, y); iceRing(x, y, 32, k, { seen: new Set(P.hits && P.hits[0]) }); };
/* мёрзлый ком: вырван вместе с лапой и летит вперёд */
const ANKCLOD = i => made0('ankclod' + i, () => { const b = new Buf(19, 19), E = ramp('#110d0a #261b13 #42301f #5f4830'), c = Math.cos(i / 8 * TAU), s = Math.sin(i / 8 * TAU); for (let y = 0; y < 19; y++) for (let x = 0; x < 19; x++) { const u = (x - 9) * c + (y - 9) * s, v = -(x - 9) * s + (y - 9) * c, a = Math.atan2(v, u), r = 6.2 + Math.sin(a * 3 + 1) * 1.1 + Math.sin(a * 5) * .7; if (Math.hypot(u, v * 1.15) > r) continue; const l = clamp(rn(1.9 - (y - 9) / 6 * 1.3 - (x - 9) * .05 + (vnoise(u / 2 + 9, v / 2 + 9, 5) - .5) * 1.6), 0, 3); b.set(x, y, E[l]); if (vnoise(u / 2.4 + 20, v / 2.4, 8) > .66) b.set(x, y, ANKP.ice[y < 9 ? 3 : 2]); } b.outline(hex('#0a0806')); return b.canvas(); });
function ankClod() {
  const F = P.face, x0 = P.x + F * 56, y0 = P.y - 8, pw = power(), seen = new Set(P.hits && P.hits[0]); snd('anClang', x0, .45); snd('stone', x0, 1); FX.stone(x0, P.y, 12, 170); FX.dust(x0, 12, 14, 80, P.y); iceBurst(x0, P.y, 9, 140); shake(3); kick(F * 3, -4);
  for (let i = 0; i < 3; i++) { const main = !i; putFx({ x: x0 + F * i * -5, y: y0 - i * 3, vx: F * (240 - i * 62), vy: -(150 + i * 44), a: i * 3, z: main ? 1 : .6 - i * .1, d: 2.2, step(q, dt) {
    const w = q.x; q.vy += 640 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += F * dt * (9 + i * 3); if (Math.random() < dt * 26) part(q.x, q.y, rnd(-10, 10), rnd(-10, 20), rnd(.2, .4), pick(C.dust), { g: 160 });
    for (const f of G.foes) if (foeAlive(f) && !seen.has(f) && Math.abs(f.x - q.x) < f.r + 8 && q.y > f.y - (f.boss ? 100 : (f.mid || 22) * 2 + 6) && q.y < f.y + 4) {
      seen.add(f);
      const weight = main ? 1.6 : 1;
      const r = f.hurt({ dmg: Math.round((main ? 15 : 7) * pw), poise: main ? 26 : 10, dir: F, w: weight, fell: main });
      if (r !== 'none') steelImpact(f, r, { id: 'anchor', x: f.x - F * f.r * .7, y: q.y, dir: F, w: weight,
        cut: Math.atan2(q.vy, Math.abs(q.vx)) / RAD, blunt: true, shot: true, element: 'ice', volume: main ? .94 : .58, own: false });
      soakEl(f, 'ice', main ? .18 : .08); this.burst(q); return;
    }
    smite(Math.min(w, q.x) - 4, Math.max(w, q.x) + 4, q.y - 5, q.y + 5, F, 1.4, null, { from: q.x - F * 6 }); if (q.vy > 0 && q.y > floorY(q.x, q.y - 12) - 4 || DEEP && rockAt(q.x, -q.y)) this.burst(q);
  }, burst(q) { q.gone = true; FX.stone(q.x, q.y, main ? 7 : 3, 100); FX.dust(q.x, 5, 7, 40, q.y); iceBurst(q.x, q.y + 4, main ? 5 : 2, 90); snd('stone', q.x, main ? .6 : .3); }, front(q, u, SX, SY) { const c = ANKCLOD(((Math.round(q.a / TAU * 8) % 8) + 8) % 8), s = Math.round(19 * q.z); g.drawImage(c, SX(q.x) - (s >> 1), SY(q.y) - (s >> 1), s, s); } }); }
}

/* ---------- оружие ---------- */
{
  const Q = { blunt: true, big: true, breaks: true, room: true, crash: true };
  ARMS.anchor = {
    name: 'Якорь', what: 'Тяжелее не бывает. Валит с ног даже хускарла, троллей ставит на колено. Под ударом встаёт лёд.', look: 'anchor', rack: ankRack, hue: 'elice', pips: [5, 4, 1], wt: 9, sling: true, el: ['ice', .24], sch: 'axe', wind: 'anWind', dive: 'ad', rip: 'anDoom', ripAt: .245, reach: 62,
    press: (x, y) => { FX.ring(x, y - 2, 46, '#c9f4ff', .3, .24); FX.stone(x, y, 10, 120); FX.dust(x, 14, 14, 80, y); lamp(x, y - 8, 80, '#6fc8ec', .18); snd('slam', x, .8); snd('anClang', x, .9); kick(P.face * 2, 7); shake(5); iceRing(x, y, 46, .5, { seen: new Set([P.target]) }); },
    gear(L) { const was = L.fx.chest, back = L.fx.back; L.fx.back = (b, q) => { back?.(b, q); L.ankBelt = q.J([q.hx - q.w * .1, q.hy - .5]); if (L === P.L && b === P.buf) ANK.belt = L.ankBelt; }; L.fx.chest = (b, q) => { was?.(b, q); ankBelt(b, q, L); }; L.fx.blade = (b, H, wa, s, k, phase, p) => ankChain(b, H, wa, s, k, phase, p, L); },
    hold: { idle: { ...AN_LOW }, run: { ax: -6, ay: 11, ab: 6, wa: -196, two: 1, dig: 14 }, block: { ...AN_BLOCK } },
    mv: {
      atk1: { ...Q, anim: 'anSlam', from: .435, to: .5, reach: 62, dmg: 46, poise: 54, st: 33, chain: .72, roll: .66, dash: [.2, .44, 170], next: 'atk2', cut: 70, w: 2.2, gap: 50, at: 64, thud: .462, smear: { t0: .355, t1: .5 }, wave: () => ankBite(64, .22) },
      atk2: { ...Q, anim: 'anRip', hits: [{ from: .235, to: .33, fell: true }], from: .235, to: .33, reach: 63, dmg: 40, poise: 58, st: 32, chain: .62, roll: .56, dash: [.21, .3, 90], next: 'atk3', cut: -66, w: 2.1, gap: 48, smear: { t0: .232, t1: .37 }, wave: ankClod },
      atk3: { ...Q, spin: 'anchor', hits: [{ from: .46, to: .53, k: .8, cut: 6, fell: true }, { from: .645, to: .715, k: .8, side: -1, cut: 6, fell: true }, { from: .86, to: .93, k: 1.3, w: 2.4, cut: -8, fell: true }], from: .46, to: .93, reach: 64, dmg: 37, poise: 44, st: 38, chain: 1.04, roll: .98, dash: [.26, .88, 92], next: 'atk1', cut: 6, w: 2, gap: 48 },
      poke: { anim: 'anRam', blunt: true, room: true, crash: true, from: .15, to: .24, reach: 68, dmg: 20, poise: 40, st: 18, chain: .36, roll: .3, dash: [.09, .2, 130], next: 'poke', cut: 2, w: 1.4, gap: 54, thrust: true, push: 270 },
      lunge: { ...Q, anim: 'anRun', hits: [{ from: .275, to: .355, fell: true }], from: .275, to: .355, reach: 64, dmg: 52, poise: 62, st: 35, chain: .7, roll: .62, dash: [.02, .29, 236], next: 'atk1', cut: -58, w: 2.4, gap: 48, smear: { t0: .245, t1: .4 }, wave: () => { ankClod(); } },
      rise: { ...Q, anim: 'anHook', hits: [{ from: .155, to: .215, k: .6 }, { from: .24, to: .31, k: .7, fell: true, push: -95 }], from: .155, to: .31, reach: 66, dmg: 36, poise: 48, st: 26, chain: .5, roll: .44, dash: [.06, .19, 150], next: 'atk1', cut: 4, w: 1.8, gap: 46, smear: { t0: .13, t1: .22 } },
      counter: { ...Q, anim: 'anSlam', rate: 1.34, hits: [{ from: .325, to: .375, fell: true }], from: .325, to: .375, reach: 62, dmg: 58, poise: 72, st: 32, chain: .54, roll: .5, dash: [.06, .33, 150], next: 'atk2', cut: 70, w: 2.4, gap: 50, at: 64, shove: .05, thud: .345, smear: { t0: .265, t1: .375 }, wave: () => ankBite(64, .32) },
      air: { ...SWORD.air, ...Q, anim: 'anAir', from: .21, to: .32, reach: 62, dmg: 52, poise: 54, st: 26, w: 2.3, gap: 38, smear: { t0: .14, t1: .32 } },
      plunge: { ...SWORD.plunge, ...Q, reach: 40, back: 30, dmg: 78, poise: 92, st: 34, w: 2.8, at: 14, wave: h => { const [x, y] = ankMark(13); snd('anClang', x, 1); shake(3 + h * 3); iceRing(x, y, 48 + h * 34, .5 + h * .4, { seen: new Set(P.hits && P.hits[0]) }); } },
      smash: { ...SWORD.smash, ...Q, anim: 'anSmash', wind: .52, from: .155, to: .22, reach: 65, dmg: 72, poise: 86, st: 44, chain: .72, roll: .66, dash: [0, .17, 240], w: 2.7, gap: 50, at: 68, land: .18, next: 'atk2', smear: { t0: .085, t1: .225 }, wave: () => { const [x, y] = ankMark(68), c = P.charge; snd('anClang', x, .8 + c * .4); iceRing(x, y, 44 + c * 50, .4 + c * .6, { seen: new Set(P.hits && P.hits[0]) }); } },
    },
    tick(dt) {
      const q = ANK, s = P.state, calm = (P.ease || 0) > .02 && (s === 'move' || s === 'stroll' || s === 'enter') || ['rest', 'wake', 'pet', 'open', 'ladder', 'climb', 'ride'].includes(s), was = q.up, run = s === 'move' && !P.air && Math.abs(P.vx) > 20; q.bare = P.state === 'art' && !!P.art?.fly;
      if (ATK[s] || s === 'art' || s === 'charge' || s === 'riposte') { q.up = 1; q.v = 0; } else if (calm) { q.up = Math.min(1, q.up + dt * 2.2); q.v = 0; } else if (q.up > 0) { q.v += dt * 34; q.up = Math.max(0, q.up - q.v * dt); if (!q.up && was > 0 && !P.air) { const x = P.x - P.face * 44; snd('anDrop', x, .8); FX.dust(x, 7, 9, 40, P.y); FX.stone(x, P.y, 3, 60); shake(1); buzz('tap'); } }
      /* волочится: борозда искр и пыли, скрежет */
      if (run && !q.up) { const v = Math.abs(P.vx), x = P.x - P.face * 47, y = floorY(x, P.y - 10); q.drag -= dt * v / 90; if (Math.random() < dt * v * .22) part(x + rnd(-4, 6) * P.face, y - 1, -P.face * rnd(10, 60), rnd(-90, -20), rnd(.2, .5), pick(C.dust), { g: 360, s: Math.random() < .3 ? 2 : 1 }); if (Math.random() < dt * v * .07) part(x, y - 2, -P.face * rnd(20, 90), rnd(-70, -10), rnd(.12, .3), pick(C.spark), { g: 300, glow: true }); if (q.drag <= 0) { q.drag = .16; snd('anDrag', x, clamp(v / 130, .3, 1)); } }
      if (Math.random() < dt * 5 && P.tip && !q.bare) part(P.wx(P.tip[0]) + rnd(-7, 7), P.wy(P.tip[1]) + rnd(-7, 7), rnd(-6, 6), rnd(2, 14), rnd(.5, 1), pick(['#5fb6d6', '#a9e2f2']), { g: 8, drag: 2 }); ankSwing(dt);
    },
    sway(p, s, t) {
      const q = ANK, k = smooth(q.up); if (s === 'move' || s === 'enter' || s === 'stroll') { if (k > .001) { if (Math.abs(P.vx) <= 10) { const sy = p.sy; Object.assign(p, mixPose(p, AN_HIGH, Math.min(k, .999))); p.sy = sy; } else for (const n of ['ax', 'ay', 'ab', 'wa', 'dig', 'tw']) p[n] = lerp(p[n], AN_HIGH[n], k); } if (Math.abs(P.vx) > 10) p.ln += 3 * (1 - k); }
      if (s === 'art' && P.art?.fly && P.art.fly < 5) p.bare = true;
    },
  };
}

/* ---------- приём: отдать якорь ---------- */
/* раскрутил вокруг себя, отпустил, цепь побежала; упал — встал лёд; рывок — и якорь пашет землю обратно вместе со всеми, кто был впереди */
const ANCHO = { spin: .2, go: .62, fly: .3, pull: 1.16, drag: .4, len: 184 };
VORTEX.anArt = { t0: ANCHO.spin, t1: ANCHO.go + .02, end: 1.4, turns: 1, from: { ...AN_LOW, wa: 176 }, y: 1, hy: 5, r: 13, len: 53, ry: 15, two: 1, to: AN_HIGH };
const AN_CAST = pose({ ln: 15, hx: 9, hy: 4.6, tw: 1, hdx: 2.6, hdy: .6, ax: 19, ay: -2, ab: 2, wa: 0, bx: 13, by: 1, bb: 4, f1x: 21, f2x: -14, f2p: -.8, op1: .8, op2: .8 }), AN_HOLD = pose({ ln: -7, hx: -1, hy: 5.6, tw: .5, hdx: -.8, ax: 15, ay: 2, ab: 4, wa: 0, bx: 8, by: 6, bb: 5, f1x: 17, f1p: .25, f2x: -10, nod: -2 }), AN_HEAVE = pose({ ln: -24, hx: -7, hy: 7.4, tw: -1, hdx: -2, hdy: .8, ax: -7, ay: 2, ab: 7, wa: 0, bx: 7, by: 3, bb: 5, f1x: 15, f1p: .5, f2x: -11, nod: -8 }), AN_REACH = pose({ ln: 2, hx: 2, hy: 6, tw: .7, ax: 16, ay: 4, ab: 4, wa: 0, bx: 2, by: 5, bb: 5, f1x: 17, f1p: .3, f2x: -10, nod: -3 });
/* брошенный якорь: готовые повороты, низ обрезан по земле */
const ankPic = deg => { const i = ((Math.round(deg / 3) % 120) + 120) % 120; return made0('ankpic' + i, () => { const b = new Buf(124, 124); spin(b, WEAPON.anchor.b, 62.5, 62.5, WEAPON.anchor.px + WEAPON.anchor.len, WEAPON.anchor.py, i * 3 * RAD, 1, null, 1); b.outline(EDGE); return b.canvas(); }); };
function drawAnk(SX, SY, x, y, a, F, fl) {
  const X = SX(x), Y = SY(y), h = fl === undefined ? 124 : clamp(SY(fl) + 2 - (Y - 62), 0, 124), c = ankPic(a / RAD); if (h < 1) return; g.save(); g.translate(X, 0); g.scale(F, 1); g.drawImage(c, 0, 0, 124, h, -62, Y - 62, 124, h); g.restore();
}
const ankEye = q => [q.x - q.F * Math.cos(q.an) * (WEAPON.anchor.len + ANKP.px - 4.4), q.y - Math.sin(q.an) * (WEAPON.anchor.len + ANKP.px - 4.4)];
function drawCastAnk(o, u, SX, SY) {
  const q = o.q; if (P.art !== q || !q.fly || q.fly >= 5) return; const [ex, ey] = ankEye(q), hx = handX(), hy = handY(), d = Math.hypot(ex - hx, ey - hy), tight = q.fly === 1 ? .15 : q.fly === 2 ? .5 : 1;
  drawAnkLine(SX, SY, hx, hy, ex, ey, (1 - tight) * (8 + d * .1), q.fly === 1 ? 4 : q.tug * 4, G.ft * 50, q.fly === 1 ? -d : d); { const bx = P.wx(ANK.belt[0]), by = P.wy(ANK.belt[1]); drawAnkLine(SX, SY, hx, hy + 1, bx, by, 5 + 9 * clamp(1 - d / 190, 0, 1), 0, 0); }
  drawAnk(SX, SY, q.x, q.y, q.an, q.F, q.fly > 1 ? q.gy : undefined); addLight(q.x, q.y - 8, 44, '#5fb6d6', .7, .12);
}
ARTS.anchor = {
  name: 'Отдать якорь!', what: 'Якорь летит на всю цепь, кругом встаёт лёд. Рывок, и всех волочит к твоим ногам.', st: 32, dur: 2.12, out: 1.74, next: 'atk2', dmg: 44, poise: 60, w: 2.4, cut: 60, heavy: true, breaks: true, big: true, blunt: true, crash: true, art: true, light: '#7fd2ee', firm: [.12, 1.6], el: ['ice', .5],
  go(t, dt, dir, q) {
    const C0 = ANCHO, F = P.face; P.vx *= Math.exp(-(t < C0.go ? 6 : 13) * dt); if (Math.abs(dir) > .5 && t < .16) P.face = Math.sign(dir); q.tug = Math.max(0, (q.tug || 0) - dt * 3.2);
    if (t > .1 && !q.s0) { q.s0 = 1; snd('chain', undefined, .7); } if (t > C0.spin && t < C0.go) { if (!q.s1) { q.s1 = 1; snd('swing2', undefined, 1.2); } if (t > .42 && !q.s2) { q.s2 = 1; snd('swing2', undefined, 1.3); } if (Math.random() < dt * 60) FX.dust(P.x - P.face * 20, 1, 20, 30);
      /* по дороге задевает стоящих вплотную */ if (t > .3) for (const f of G.foes) if (foeAlive(f) && !f.boss && !(q.near ??= new Set()).has(f) && Math.abs(f.x - P.x) < 40 + f.r && level(f.y, 24) && !(f.fly && f.y < P.y - 50)) { q.near.add(f); land(f, this, { k: .4, own: 1, vol: .7, side: (Math.sign(f.x - P.x) || F) * F, push: 190, el: ['ice', .1] }); } }
    if (t >= C0.go && !q.fly) {
      const x = P.x + F * 60, y = P.y - 24; let L = C0.len, T = null; for (const f of G.foes) if (foeAlive(f) && !f.fly && level(f.y, 40)) { const d = (f.x - P.x) * F; if (d > 60 && d < C0.len + 24 && (!T || d > T.d)) T = { d, f }; } if (T) L = clamp(T.d + 10, 96, C0.len); L = Math.min(L, V.w * .62); if (DEEP) for (let d = 30; d <= L; d += 6) if (walled(P.x, P.x + F * d, P.y - 24) || rockAt(P.x + F * d, 26 - P.y)) { L = Math.max(66, d - 8); break; }
      const x1 = P.x + F * L; Object.assign(q, { fly: 1, t1: t, x0: x, y0: y, x, y, x1, gy: floorY(x1, P.y - 30), F, L, an: -.5, tug: 0, hits2: new Set(), haul: [], ahead: new Set(G.foes.filter(f => (f.x - P.x) * F > 8)) }); if (Math.abs(q.gy - P.y) > 90) q.gy = P.y; P.jolt?.(F, .5); snd('chainRun', undefined, 1); snd('hookCast', undefined, .8); kick(F * 5); buzz('hard'); FX.dust(P.x - F * 9, 8, 8, 50); airHoop(P.x + F * 50, y, 15, F * 30, '#d8ecf0'); q.fx = putFx({ d: 9, q, front: drawCastAnk, step(o) { if (P.art !== q) { o.gone = true; ANK.out = false; } } }); ANK.out = true;
    }
    /* никто не перелетает герою за спину: кто был впереди, впереди и ляжет */
    if (q.fly >= 2) for (const f of q.ahead) if (!f.dead && !f.boss && (f.x - P.x) * F < 32 + f.r && (f.x - P.x) * F > -20 && f.vx * F < 0) { f.vx = 0; f.x = Math.max((f.x - P.x) * F, 20 + f.r) * F + P.x; }
    if (q.fly === 1) {
      const u = clamp((t - q.t1) / C0.fly, 0, 1), px = q.x; q.x = lerp(q.x0, q.x1, u); q.y = lerp(q.y0, q.gy + 5, u * u * .8 + u * .2) - Math.sin(u * Math.PI) * 26; q.an = lerp(-.5, 1.12, u); if (Math.random() < dt * 60) part(q.x, q.y, -F * rnd(10, 40), rnd(-10, 10), rnd(.2, .4), pick(FROSTK.slice(2)), { g: 40, glow: true });
      smite(Math.min(px, q.x) - 6, Math.max(px, q.x) + 6, q.y - 12, q.y + 6, F, 2.2, q.swept || (q.swept = new Set()));
      if (u >= 1) {
        q.fly = 2; q.t2 = t; q.y = q.gy + 7; q.an = 1.12; q.tug = 1; const x = q.x, y = q.gy; shake(6); kick(F * 2, 8); buzz('big'); snd('slam', x, 1); snd('anClang', x, 1.1); snd('rumble', x, .6); FX.stone(x, y, 14, 160); FX.dust(x, 18, 18, 90, y); duskIt(.6, .34, '#33465a'); lamp(x, y - 12, 130, '#6fc8ec', .3);
        const seen = new Set(); for (const f of G.foes) if (foeAlive(f) && Math.abs(f.x - x) < 26 + f.r && Math.abs(f.y - y) < (f.boss ? 70 : 30) && !(f.fly && f.y < y - 40)) { seen.add(f); q.hits2.add(f); const r = land(f, this, { own: 1, fell: true, side: 1 }); if ((f.x - x) * F < 4 && typeof f.fell === 'function' && !f.boss && !f.dead) f.vx *= .25; if ((r === 'hit' || r === 'kill') && steelSurface(f, r) === 'flesh') FX.gash(f.x, f.y - 12, F, 70, f.gore, 2); } freeze(seen.size ? .09 : .05); iceRing(x, y, 88, 1, { seen });
      }
    }
    if (q.fly >= 1 && q.fly < 3 && t >= C0.pull) {
      q.fly = 3; q.t3 = t; q.x3 = q.x; q.tug = 1; snd('chainRun', undefined, .8); snd('swing2', undefined, 1); snd('stone', q.x, 1); shake(3); kick(-F * 7); buzz('big'); FX.stone(q.x, q.gy, 10, 150); FX.dust(P.x + F * 12, 8, 9, 50); P.jolt?.(-F, .5);
    }
    if (q.fly === 3) {
      const u = clamp((t - q.t3) / C0.drag, 0, 1), px = q.x, x9 = P.x + F * 62; q.x = lerp(q.x3, x9, u * u * (2.2 - 1.2 * u)); q.gy = floorY(q.x, P.y - 24); q.y = lerp(q.y, q.gy - 6, 1 - Math.exp(-14 * dt)); q.an = lerp(q.an, .16, 1 - Math.exp(-13 * dt));
      if (Math.random() < dt * 90) { FX.stone(q.x, q.gy, 1, 120); part(q.x + rnd(-6, 6), q.gy - 2, F * rnd(10, 90), rnd(-170, -40), rnd(.3, .6), pick(C.dust.concat(FROSTK.slice(3))), { g: 480, s: Math.random() < .4 ? 2 : 1 }); } if (Math.floor(u * 6) !== Math.floor((u - dt / C0.drag) * 6)) { snd('anDrag', q.x, 1); FX.dust(q.x, 4, 8, 46, q.gy); }
      /* всё, что между лапами и героем, едет вместе с якорем */
      for (const f of G.foes) { if (!foeAlive(f) || f.fly || Math.abs(f.y - q.gy) > (f.boss ? 70 : 34)) continue; const d = (f.x - q.x) * F; if (d > 14 + f.r || (f.x - P.x) * F < 20) continue; if (d < -22 - f.r) continue; if (!(q.pull ??= new Set()).has(f)) { q.pull.add(f); const big = f.boss || f.huge || typeof f.fell !== 'function' || f.type === 'drown', r = land(f, this, { k: big ? .8 : .45, side: -1, own: 1, vol: .8, el: ['ice', .16] }); iceBurst(f.x, f.y - 10, 6, 120); if (!big && r === 'hit' && foeAlive(f)) { if (f.sink) f.sink = 0; f.fell(-F, 60, 70); f.lieFor = 1.3; q.haul.push(f); } } }
      for (const f of q.haul) if (!f.dead) { const tx = Math.max((q.x - P.x) * F - 14, 34 + f.r); f.vx = clamp((P.x + F * tx - f.x) / Math.max(dt, .008), -620, 620); f.lieT = 0; }
      if (u >= 1) { q.fly = 5; q.t4 = t; ANK.out = false; for (const f of q.haul) if (!f.dead) { f.vx = 0; f.cool = Math.max(f.cool || 0, .8); } snd('anDrop', undefined, 1); shake(2); buzz('hit'); if (q.haul.length > 2) FX.text(P.x, P.y - 74, 'Все на борт!', C.gold[2]); }
    }
  },
  off(q) { ANK.out = false; },
  pose(t, q) {
    const C0 = ANCHO; if (t < C0.go) return vortex(t, VORTEX.anArt); const f = q.fly || 1, e = t - (q.t1 ?? C0.go); let p;
    if (f < 3) p = e < .07 ? mixPose(vortex(C0.go - .001, VORTEX.anArt), AN_CAST, easeOut(e / .07)) : e < .26 ? AN_CAST : mixPose(AN_CAST, AN_HOLD, smooth((e - .26) / .16));
    else if (f === 3) { const w = (t - q.t3) / C0.drag; p = w < .3 ? mixPose(AN_HOLD, AN_HEAVE, easeOut(w / .3)) : w < .5 ? mixPose(AN_HEAVE, AN_REACH, smooth((w - .3) / .2)) : w < .78 ? mixPose(AN_REACH, AN_HEAVE, easeOut((w - .5) / .28)) : mixPose(AN_HEAVE, pose({ ...AN_STUCK, ln: 4 }), smooth((w - .78) / .22) * .8); }
    else { const w = t - q.t4; p = w < .3 ? mixPose(pose({ ...AN_STUCK, ln: 4 }), pose(AN_STUCK), smooth(w / .1)) : sample('anSlam', .86 + (w - .3)); }
    p = Object.assign({}, p); if (f < 5 && q.fly) { p.bare = true; if (f === 2) p.hx += Math.sin(t * 90) * .3 * q.tug; } return p;
  },
};
ANIM.arAnchor = [[0, AN_LOW], [ANCHO.go, AN_HIGH]];

/* ---------- звук ---------- */
Object.assign(SFX, {
  /* якорь — это ещё и колокол: низкий, треснутый, с долгим хвостом */
  anClang: (v, p, a) => { a.o({ f: 118, f2: 40, d: .24, v: .7 * v, pan: p }); a.n({ type: 'lowpass', f: 700, f2: 120, d: .16, v: .6 * v, pan: p }); for (const [f, d, k] of [[146, 1.1, .2], [233, .8, .12], [391, .5, .08], [612, .3, .06]]) a.o({ w: 'triangle', f, f2: f * .985, d, v: k * v, trem: f < 200 ? 7 : 0, pan: p, echo: .25 }); a.n({ f: 2600, d: .03, v: .3 * v, q: 1.4, pan: p }); },
  anDrop: (v, p, a) => { a.o({ f: 96, f2: 38, d: .16, v: .6 * v, pan: p }); a.n({ type: 'lowpass', f: 420, f2: 120, d: .12, v: .5 * v, pan: p }); a.o({ w: 'triangle', f: 176, f2: 170, d: .4, v: .1 * v, pan: p }); for (let i = 0; i < 4; i++) a.o({ w: 'triangle', f: 1200 + Math.random() * 600, d: .04, v: .06 * v, dl: .03 + i * .04, pan: p }); },
  /* лапа скребёт по земле */
  anDrag: (v, p, a) => { a.n({ f: 520 + Math.random() * 200, f2: 380, d: .15, a: .02, v: .3 * v, q: 1.6, pan: p }); a.n({ f: 2300 + Math.random() * 900, d: .07, a: .01, v: .08 * v, q: 4, pan: p }); a.o({ w: 'sawtooth', f: 74 + Math.random() * 16, d: .12, v: .08 * v, lp: 320, pan: p }); },
  /* цепь бежит из рук */
  chainRun: (v, p, a) => { for (let i = 0; i < 16; i++) { const t = i * .018 + Math.random() * .006; a.o({ w: 'triangle', f: 900 + Math.random() * 1100, f2: 760, d: .035, v: .13 * v * (1 - i / 22), dl: t, pan: p }); a.n({ f: 3400 + Math.random() * 1800, d: .012, v: .12 * v, dl: t, q: 4, pan: p }); } a.n({ f: 700, f2: 1500, d: .3, a: .03, v: .16 * v, q: 1.2, pan: p }); },
}); Object.assign(VARY, { anClang: .05, anDrop: .07, anDrag: .1, chainRun: .05 });

/* ---------- значок ---------- */
PITICON.anchor = b => { const { st, ice, tar } = ANKP, at = (u, v) => [2.4 + (u + v) * Math.SQRT1_2, 19.6 + (v - u) * Math.SQRT1_2]; const L = (u0, v0, u1, v1, c, w) => { const a = at(u0, v0), z = at(u1, v1); b.path([rn(a[0]), rn(a[1]), rn(z[0]), rn(z[1])], c, w); }; { const [x, y] = at(0, 0); b.ellipse(x + .5, y + .5, 2.6, 2.6, st[4]); b.ellipse(x + .5, y + .5, 1.2, 1.2, 0); }
  L(3, 0, 20, 0, st[1], 3); L(3, -.6, 20, -.6, st[4]); L(3, .4, 20, .4, st[3]); L(6, 0, 11, 0, tar[2], 2); L(6, -.8, 11, -.8, tar[3]); L(5, -3, 5, 3, ANKP.oak[2], 2); for (const s of [-1, 1]) { let p = null; for (let i = 0; i <= 14; i++) { const a = i / 14 * 1.42, q = at(20.5 - (1 - Math.cos(a)) * 9, s * Math.sin(a) * 7); if (p) b.capsule(p[0], p[1], 1.5, q[0], q[1], 1.3, st[s < 0 ? 3 : 2]); p = q; } const t = [at(9.6, s * 9.4), at(12.4, s * 5), at(16, s * 6.6), at(13, s * 9.6)]; b.poly(t.flat(), st[s < 0 ? 4 : 2]); } for (const [u, v] of [[23.4, 0], [22, -3.4], [22, 3.4]]) { const [x, y] = at(u, v); b.rect(rn(x) - 1, rn(y), 2, 2, ice[2]); b.set(rn(x), rn(y), ice[4]); } };
refit();
