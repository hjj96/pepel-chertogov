'use strict';
/* Цверги. Та же кукла, что и герой: те же глаза, тот же скелет, но ростом ниже, в плечах шире, голова тяжелее.
   Здесь облик: головы, бороды, оружие, снаряжение. Движения — в delving.js, повадки — в brood.js. */

const DV = {
  leather: ramp('#20130c #3d2616 #5f3f24 #855c36 #ab804f'), apron: ramp('#24170f #46301e #6b4c30 #8e6a45 #b08c60'), linen: ramp('#3b372b #665f4a #928a6d #bab190 #d8d1b2'), soot: ramp('#12100e #211d1a #342e29 #4c443c #6a6054'),
  grey: ramp('#38342c #655f51 #938b78 #bdb59f #ddd7c4'), red: ramp('#3c150b #6d2a13 #a0451f #ca6a30 #e59650'), black: ramp('#100e0d #221e1b #38322c #524a40 #6f6557'), straw: ramp('#4a3616 #7c6028 #ae8d42 #d6b868 #efdc9a'),
  skin: ramp('#5f3520 #96603c #c48a5c #e3b182'), iron: CLOTH.iron, copper: CLOTH.copper, brass: CLOTH.brass, wax: ramp('#8a7f5c #cbbf93 #efe6c0'), cloth: ramp('#1c2422 #2f3c38 #475852 #64776e'), wine: ramp('#28100e #4a1c17 #6f2d22 #94452f'),
};
const LITD = hex('#ffb347'); LIT.add(LITD); /* взгляд цверга: янтарь */
const DVPAL = { o: LITD, l: DV.leather[0], L: DV.leather[1], M: DV.leather[2], N: DV.leather[3], O: DV.leather[4], a: DV.skin[0], S: DV.skin[1], s: DV.skin[2], x: DV.skin[3], 1: DV.iron[0], 2: DV.iron[1], 3: DV.iron[2], 4: DV.iron[3], 5: DV.iron[4], c: DV.copper[0], C: DV.copper[1], P: DV.copper[2], Q: DV.copper[3], R: DV.copper[4] };
const beardPal = r => ({ b: r[0], B: r[1], n: r[2], m: r[3], w: r[4] });

/* ---------- головы ---------- */
/* рудокоп: кожаная шапка с железным обручем, косматые брови, нос картошкой, борода */
const MINERHEAD = [
  '.....lLMMN.....',
  '...lLLLMMMNN...',
  '..lLLLLMMMMNN..',
  '.lLLLLMMMMMMNN.',
  '.lLLLLMMMMMMMN.',
  '12233333444445.',
  '.1222222233333.',
  '.bBnmmnxnmmnm..',
  '.bBkkkksxkkkk..',
  '.bBkookxxkook..',
  '.bBkookxxkook..',
  'bBBSssSxxxsssn.',
  'bBnnmmmSsssmmn.',
  'bBnnnnmmmmmmmn.',
  'bBBnnnkkkkknnn.',
  '.bBnnnnnnnnnnB.',
  '.bBBnnnnnnnnB..',
  '..bBBnnnnnnB...',
  '...bbBBBBb.....',
];
for (const [n, r] of [['minerGrey', DV.grey], ['minerRed', DV.red], ['minerBlack', DV.black]]) headArt(n, MINERHEAD, { ...DVPAL, ...beardPal(r) }, [14, 6, 10]);
/* щитоносец: медный шлем с наносником и бармицей, рыжая борода заплетена */
headArt('dvergr', [
  '......cPQ......',
  '....cCPPQQR....',
  '..cCCPPPPQQQ...',
  '.cCCPPPPPPQQQ..',
  '.cCPPPPPPPPQQR.',
  'cPPQQQQQQQQQRRR',
  'cCCCCCCPQCCCCCP',
  '12kkkkkPQkkkkk.',
  '13kkookPQkookk.',
  '12kkookPQkookk.',
  '13aSssSPQsssSn.',
  '12bBnnnmmmnnnn.',
  '13BnnnnnnnnnnmB',
  '12BBnnkkkkknnnB',
  '1.BBnnnnnnnnnB.',
  '..bBBnnnnnnnB..',
  '...bBBnnnnnB...',
  '....bbBBBBb....',
], { ...DVPAL, ...beardPal(DV.red) }, [13, 6, 10]);
/* подрывник: колпак, окуляры в медной оправе, полбороды опалено */
headArt('sapper', [
  '......lLM......',
  '....lLLMMN.....',
  '...lLLMMMMN....',
  '..lLLLMMMMMN...',
  '.lLLLMMMMMMMN..',
  '.lLLLLMMMMMMN..',
  '.lLcPPPPcPPPQ..',
  'lLcPkkkkPkkkkQ.',
  'cCCPkookPkookQ.',
  'lLcPkookPkookQ.',
  '.lLcPPPPcPPPQ..',
  '.lLaSssxxxsss..',
  '.lLaBSsSxssBB..',
  '.lLbBBBBBBBB...',
  '..lbBBkkkkB....',
  '..llbBBBBb.....',
  '...lLbBbB......',
  '....llLL.......',
], { ...DVPAL, ...beardPal(DV.black), S: DV.skin[1] }, [14, 6, 9]);
/* надсмотрщик: кованая личина с медными усами, лысое темя, хвост на затылке */
headArt('warden', [
  '.....aSsss.....',
  '...aSSssssx....',
  '..aSSsssssxx...',
  '.aSSssssssssx..',
  '.lCCPPPPPPQQQR.',
  '.l112222233334.',
  '.l1PPPP2PPPPQ4.',
  '.l1kkkk3kkkk34.',
  '.l1kook3kook34.',
  '.l1kook4kook34.',
  '.l112223432233.',
  '.l112PPP4QPP34.',
  '.l12PCCPPQCCPQ.',
  '..1PC1kkkk1CPQ.',
  '..1C1122233CPP.',
  '..11C1PQQ1C33..',
  '...112PPQ233...',
  '....11PPQ23....',
  '......CPQ......',
], { ...DVPAL });
/* медный страж: литая голова-шлем, в окислах, зубья решётки вместо рта */
headArt('copperman', [
  '.......RQ......',
  '......CPQR.....',
  '....vVVPQWW....',
  '..vVVVVVVWWWZ..',
  '.vVVVVVVVVWWWZ.',
  '.vVVVVVVVVVWWW.',
  'cCPPPPPPPQQQQQR',
  'cCCCCCCCCCPPPPQ',
  'vVkkkkkVVkkkkkW',
  'vVkkookVWkkookW',
  'vVkkookVWkkookW',
  'vVkkkkkVWkkkkkW',
  'cCPPPPPPQQQQQQR',
  'vVkQkQkQkQkQkQW',
  'vVkPkPkPkPkPkPW',
  '.vVkVkVkVkVkVW.',
  '..vvVVVVVVVWW..',
  '....vvvVVVV....',
], { ...DVPAL, v: hex('#173630'), V: hex('#33645a'), W: hex('#5f9c89'), Z: hex('#a4cfb8') });

/* ---------- оружие и снасть ---------- */
{
  const w = PAL.wood, i = DV.iron, c = DV.copper, haft = (b, x0, x1, y, t = 1) => { b.rect(x0, y, x1 - x0, 1, w[5]); b.rect(x0, y + 1, x1 - x0, t, w[2]); };
  /* кайло: длинный клюв вниз по ходу удара, позади — обушок */
  { const b = new Buf(32, 28); haft(b, 0, 25, 11, 1); b.rect(0, 11, 2, 2, w[6]); for (let k = 0; k < 3; k++) b.rect(3 + k * 3, 11, 1, 2, DV.leather[1]);
    b.poly([21, 8.6, 26, 8.6, 26.6, 13, 25.6, 18, 22.4, 23, 17.6, 27, 19.6, 21.4, 20.6, 16.4], (x, y) => x > 24 - (y - 14) * .42 ? i[4] : x > 22 - (y - 14) * .36 ? i[3] : i[2]); b.poly([21, 9, 25.6, 9, 24.4, 5.4, 21.4, 2.4, 18.4, 1, 19.4, 5], (x, y) => x > 22 ? i[3] : i[2]); b.rect(20, 9, 7, 5, i[1]); b.rect(20, 9, 7, 1, i[3]); b.rect(22, 10, 2, 3, c[3]); WEAPON.pick = { b, px: 6, py: 12, len: 19, hw: 12, hb: 9 }; GRIP.pick = [-4, 12, 8]; TRAIL.pick = TRAIL.axe; }
  /* топор хирдмана: широкое медное лезвие со стальной кромкой */
  { const b = new Buf(30, 21); haft(b, 0, 24, 6, 1); b.rect(0, 5, 2, 4, c[2]); for (let k = 0; k < 3; k++) b.rect(3 + k * 3, 6, 1, 2, DV.leather[1]); b.poly([16, 6, 24, 6, 25.4, 10, 28.4, 14, 27, 17.4, 21, 19.6, 14.4, 18.6, 11.6, 15.4, 14.6, 11], (x, y) => { const e = Math.hypot((x - 20.4) / 8.6, (y - 7) / 12.4); return e > .9 ? i[4] : e > .76 ? i[3] : y < 9 ? c[1] : x > 21 ? c[3] : c[2]; }); b.rect(16, 3, 8, 6, c[1]); b.rect(16, 3, 8, 1, c[3]); b.rect(17, 4, 1, 4, c[4]); b.rect(22, 4, 1, 4, c[4]); b.path([18, 12, 20, 14, 22, 12], c[4]); WEAPON.hirdaxe = { b, px: 5, py: 7, len: 21, hw: 11 }; GRIP.hirdaxe = [-3, 9, 6]; TRAIL.hirdaxe = TRAIL.axe; }
  /* рукоять кистеня: цепь и шар живут отдельно, на звеньях */
  { const b = new Buf(24, 7); haft(b, 0, 21, 2, 2); b.rect(0, 1, 3, 5, i[2]); b.rect(0, 1, 3, 1, i[4]); for (let k = 0; k < 4; k++) b.rect(5 + k * 3, 2, 1, 3, DV.leather[0]); b.rect(19, 1, 4, 5, i[1]); b.rect(19, 1, 4, 1, i[4]); b.rect(22, 2, 2, 3, i[3]); WEAPON.flailhaft = { b, px: 5, py: 3.5, len: 18, hw: 2 }; GRIP.flailhaft = [-3, 8, 5]; TRAIL.flailhaft = TRAIL.axe; }
  /* запальник подрывника: палка с тлеющим фитилём */
  { const b = new Buf(26, 9); haft(b, 0, 21, 4); b.rect(0, 4, 2, 2, i[3]); b.path([18, 6, 20, 7, 22, 6, 22, 3, 24, 2], DV.straw[1], 1); b.path([18, 5, 20, 6, 21, 5, 21, 3, 24, 1], DV.straw[2], 1); b.rect(17, 3, 2, 4, c[2]); b.rect(17, 3, 2, 1, c[4]); b.rect(24, 1, 2, 2, GLOW[1]); b.set(25, 1, GLOW[3]); WEAPON.match = { b, px: 5, py: 5, len: 19, hw: 1 }; TRAIL.match = TRAIL.fire; }
  /* бомба: чугунный шар в медном поясе, из горла торчит фитиль */
  { const b = new Buf(13, 16); b.ellipse(6.5, 9.5, 5.6, 5.6, i[0]); b.ellipse(6.8, 9.2, 4.7, 4.7, i[1]); b.ellipse(7.8, 7.8, 2.8, 2.6, i[2]); b.rect(8, 6, 2, 1, i[4]); b.rect(1, 9, 11, 2, c[2]); b.rect(3, 9, 7, 1, c[3]); b.set(4, 10, c[4]); b.set(8, 10, c[4]); b.rect(5, 2, 4, 3, c[2]); b.rect(5, 2, 4, 1, c[4]); b.path([7, 2, 8, 0], DV.wax[1]); b.outline(EDGE); WEAPON.bomb = b; }
}
TRAIL.maul = TRAIL.maul || TRAIL.stone;

/* ---------- снаряжение ---------- */
/* кожаный фартук: нагрудник на лямке, полы ниже подола, прожжённые места */
const apron = (r, o = {}) => (b, q) => {
  const { cx, cy, hx, hy, w, k } = q, A = [cx + w * .16, cy + 2.4 * k], X = hx + w * .34, low = hy + (o.low || 7.4) * k, sw = (q.p.sway || 0) * .6;
  b.path([cx - w * .5, cy - .6, A[0] - w * .3, A[1] + 1], r[0], 2); b.path([cx + w * .62, cy - .6, A[0] + w * .52, A[1] + 1], r[1]);
  b.poly([A[0] - w * .52, A[1], A[0] + w * .66, A[1], hx + w * 1.02, hy, hx + w * 1.06, low - 2 * k, X + w * .5 + sw, low, X - w * .6 + sw, low, hx - w * .5, low - 2.4 * k, hx - w * .42, hy], (x, y) => { const u = (x + .5 - lerp(cx, hx, clamp((y - cy) / (hy - cy), 0, 1.4))) / w, n = vnoise((x - q.X) / 3.4, (y - q.Y) / 3.8, 12); return y < A[1] + 1.4 ? r[4] : n > .74 ? r[0] : r[u > .74 ? 4 : u > .12 ? 3 : 2]; });
  b.rect(hx - w * .9, hy - 1, rn(w * 1.86), 2, r[0]); b.rect(hx + w * .2, hy - 1, 3, 2, DV.copper[4]);
  if (o.tools) { b.rect(hx - w * .16, hy + 1, 3, 4 * k, r[1]); b.rect(hx - w * .16, hy, 1, 3, DV.iron[4]); b.rect(hx - w * .16 + 2, hy - 1, 1, 4, DV.brass[3]); }
};
/* свеча на обруче шапки. Стоит, как голова, а огонёк — всегда вверх и отстаёт от хода. p.wick: 1 — горит, 0 — погасла */
const flicker = (b, x, y, h, lean, c = GLOW) => { for (let i = 0; i < h; i++) { const u = i / h, w = u < .3 ? .9 + u * 2 : 1.5 * (1 - (u - .3) / .7), X = x + lean * u * u + Math.sin(G.t * 12 + u * 5 + x) * u * .8, W = Math.max(1, rn(w * 2)); b.rect(rn(X - W / 2), rn(y - i) - 1, W, 1, u < .28 ? c[2] : u < .62 ? c[3] : c[2]); } };
const candle = (b, on, p, ha) => {
  const a = on(3.6, -5), c = on(4.4, -9.4), w = DV.wax, i = DV.iron; b.path([a[0] - .5, a[1], c[0] - .5, c[1]], w[1], 3); b.path([a[0] + .5, a[1], c[0] + .5, c[1]], w[2], 1); b.set(a[0] - 2, a[1] - 1, w[1]); b.set(a[0] - 2, a[1], w[0]); b.rect(a[0] - 2, a[1] + 1, 5, 1, i[1]); b.rect(a[0] - 2, a[1], 5, 1, i[3]); b.set(c[0], c[1] - 1, i[0]);
  const f = p.wick ?? 1; if (f > .05) flicker(b, c[0] + .5, c[1] - 1, (4.4 + Math.sin(G.t * 17 + a[0]) * .7) * f, clamp(p.drift || 0, -3.4, 3.4)); return c;
};
/* моток верёвки через спину */
const coil = r => (b, q) => { const k = q.k, a = q.J([q.cx - q.w * .98, q.cy + 5 * k]); for (let i = 3; i >= 0; i--) b.ellipse(a[0] - i * .3, a[1], (2.4 + i * .9) * k, (3.4 + i * 1.1) * k, r[i & 1 ? 1 : 3]); b.ellipse(a[0], a[1], 1.4 * k, 2.2 * k, r[0]); };
/* бочонок с порохом за спиной подрывника: обручи, фитиль тлеет */
const powder = (b, q) => {
  const k = q.k, a = q.J([q.cx - q.w * 1.24, q.cy + 1 * k]), c = q.J([q.hx - q.w * 1.2, q.hy - 1 * k]), w = PAL.wood, ux = c[0] - a[0], uy = c[1] - a[1], l = Math.hypot(ux, uy) || 1, X = ux / l, Y = uy / l, R = 5.4 * k;
  b.capsule(a[0], a[1], R, c[0], c[1], R, w[1]); b.capsule(a[0] + .6, a[1], R - 1.2, c[0] + .6, c[1], R - 1.2, w[3]); b.capsule(a[0] + 1.6, a[1], R - 3, c[0] + 1.6, c[1], R - 3, w[4]);
  for (const t of [.02, .5, .98]) { const x = lerp(a[0], c[0], t), y = lerp(a[1], c[1], t); b.path([x - Y * R * .96, y + X * R * .96, x + Y * R * .96, y - X * R * .96], DV.iron[t === .5 ? 3 : 2], 2); }
  const s = [a[0] - X * R, a[1] - Y * R], g1 = Math.sin(G.t * 3 + a[0]) * .8; b.path([s[0], s[1], s[0] - 1 + g1, s[1] - 3 * k, s[0] + 1.6 + g1, s[1] - 5.4 * k], DV.wax[1]); b.set(s[0] + 1.6 + g1, s[1] - 5.4 * k, GLOW[3]); b.set(s[0] + 1.6 + g1, s[1] - 5.4 * k - 1, GLOW[2]);
};
/* топка медного стража: в груди дверца с решёткой, за ней пляшет огонь. p.vent — дверца раскрыта */
const firebox = (b, q) => {
  const { k, p } = q, v = clamp(p.vent || 0, 0, 1), x = rn(lerp(q.cx, q.hx, .46) + q.w * .3), y = rn(lerp(q.cy, q.hy, .42)), r = 4.8 * k, m = DV.copper, T = G.t * 9;
  b.ellipse(x, y, r + 1.4, r + 1.4, m[1]); b.ellipse(x, y, r + .6, r + .6, m[3]); b.ellipse(x, y, r - .4, r - .4, GLOW[0]); const h = (p.heat ?? .4) * .6 + .4;
  b.ellipse(x, y + 1, r - 1, r - 1.6, GLOW[1]); for (let i = -2; i <= 2; i++) { const a = r * (.9 - Math.abs(i) * .2) * h + Math.sin(T + i * 2.1) * .9; b.path([x + i * 1.6, y + r * .6, x + i * 1.5 + Math.sin(T * .7 + i) * .7, y + r * .6 - a], GLOW[Math.abs(i) < 2 ? 3 : 2], 2); }
  if (v < .5) for (let i = -1; i <= 1; i++) b.rect(x + rn(i * r * .5), y - r + 1, 1, rn(r * 2) - 2, m[0]); else { b.ellipse(x - r * 1.5, y, r * .5, r, m[1]); b.ellipse(x - r * 1.5, y, r * .34, r * .8, m[2]); }
};
/* надсмотрщик: перевязь с медными бляхами через грудь */
const strapped = (b, q) => { const { cx, cy, hx, hy, w, k } = q, l = DV.leather, m = DV.copper, x0 = cx - w * .7, y0 = cy, x1 = hx + w * .8, y1 = hy - 1; b.path([x0, y0, x1, y1], l[0], 4); b.path([x0, y0 - 1, x1, y1 - 1], l[2], 2); for (const u of [.3, .56, .82]) { const x = rn(lerp(x0, x1, u)), y = rn(lerp(y0, y1, u)); b.rect(x - 1, y - 1, 2, 2, m[4]); b.set(x, y, m[2]); } b.rect(hx - w * .96, hy - 1, rn(w * 1.92), 3, l[0]); b.rect(hx - w * .96, hy - 1, rn(w * 1.92), 1, l[2]); b.rect(hx + w * .06, hy - 2, 4, 5, m[1]); b.rect(hx + w * .06, hy - 2, 4, 1, m[4]); b.rect(hx + w * .06 + 1, hy, 2, 1, l[0]); };
/* связка ключей на поясе: живая, бренчит на ходу */
const bunch = { at: 'hip', x: 4.4, y: 1.6, len: 1.1, c: [DV.iron[1], DV.iron[2], DV.iron[3]], w: [.6, .5], rest: [2, 0], k: [.3, .22], lo: -.9, hi: 1.1, z: 'cloth', end: (b, e) => { const i = DV.iron, r = DV.brass, x = rn(e.x), y = rn(e.y); b.ellipse(x + .5, y + .5, 2, 2, r[1]); b.set(x, y - 1, r[3]); b.set(x + 1, y - 1, r[3]); b.set(x - 1, y, r[3]); b.set(x, y, DV.wine[0]); for (const [d, l, c] of [[-2, 3, i[2]], [0, 4, r[2]], [2, 3, i[3]]]) { b.rect(x + d, y + 3, 1, l, c); b.rect(x + d + 1, y + 1 + l, 1, 1, c); b.set(x + d + 1, y + 3 + l - 1, c); } } };
/* клёпаные латы стража */
const RIVET = (r, i, lx, ly, u, v) => { if (v < -.02) return ly % 4 === 0 ? r[0] : r[clamp(i + 1, 0, 4)]; if (v > .9) return DV.copper[3]; if (Math.abs(v - .16) < .05) return DV.copper[2]; const n = vnoise(lx / 5, ly / 4, 14); return r[clamp(i + 1 + (n > .7 ? 1 : n < .26 ? -1 : 0), 0, 4)]; };

/* ---------- облики ---------- */
const VERDI = ramp('#12302b #245048 #3a7366 #63a08b #a4cfb8'), DVHAND = [DV.skin[0], DV.skin[1], DV.skin[2], DV.skin[3]];
const plait = (x, y, len, c, o = {}) => ({ at: 'head', x, y, len, c, w: [2, 1.1], rest: [3, 0, -2], z: 'over', lo: -.5, hi: .9, chin: 1, k: [.26, .2, .15], end: (b, e) => { b.rect(e.x - 1, e.y - 1, 3, 2, DV.copper[3]); b.set(e.x, e.y - 1, DV.copper[4]); b.set(e.x, e.y + 1, c[1]); }, ...o });
const digger = (head, beardRamp, shirt, o = {}) => ({ eye: '255,179,71', k: .86, w: 8, arm: 2.9, head, headY: 6, torso: { r: shirt, weave: WEAVE.leather }, sleeve: shirt.slice(0, 3), cuff: DV.skin.slice(0, 3), legs: DV.soot.slice(0, 3), boots: DV.leather.slice(0, 3), bootTop: .12, belt: [DV.leather[0], DV.brass[3]], skin: DVHAND, weapon: 'pick', hem: 4.4, thigh: 3.3,
  tails: [{ at: 'head', x: 1.4, y: 7, len: 3.2, c: [beardRamp[1], beardRamp[2], beardRamp[3]], w: [3.6, 1.4], rest: [4, 0], k: [.24, .18], lo: -.5, hi: .9, z: 'over', chin: 1 }], fx: { chest: apron(DV.apron, { tools: 1 }), shoulder: TRIM.cap(DV.leather, .9), head: candle }, ...o });
Object.assign(LOOK, {
  minerGrey: digger('minerGrey', DV.grey, DV.linen, { seed: 81 }),
  minerRed: digger('minerRed', DV.red, DV.cloth.concat([hex('#8a9c90')]), { seed: 82, fx: { chest: apron(DV.apron), shoulder: TRIM.cap(DV.leather, .9), back: coil(DV.straw), head: candle } }),
  minerBlack: digger('minerBlack', DV.black, DV.wine.concat([hex('#b8704c')]), { seed: 83 }),
  dvergr: { eye: '255,179,71', k: .9, w: 8.8, arm: 3.1, thigh: 3.4, head: 'dvergr', headY: 6, torso: { r: CLOTH.iron, weave: WEAVE.lamel }, sleeve: DV.iron.slice(0, 3), cuff: DV.copper.slice(1, 4), legs: DV.soot.slice(0, 3), boots: DV.iron.slice(0, 3), bootTop: .1, belt: [DV.leather[0], DV.copper[4]], skin: DVHAND, shield: { r: 10.4, art: GUARD.tower }, weapon: 'hirdaxe', fx: { shoulder: TRIM.tiers(CLOTH.copper) }, hem: 5, tails: [plait(-1.2, 8, 3.1, DV.red.slice(1, 4)), plait(4.6, 8, 2.8, DV.red.slice(1, 4), { rest: [2, -2] })], seed: 84 },
  sapper: { eye: '255,179,71', k: .8, w: 7.6, arm: 2.7, thigh: 3.1, head: 'sapper', headY: 5, torso: { r: DV.leather, weave: WEAVE.leather }, sleeve: DV.soot.slice(1, 4), cuff: DV.leather.slice(1, 4), legs: DV.soot.slice(0, 3), boots: DV.leather.slice(0, 3), bootTop: .1, belt: [DV.leather[0], DV.copper[4]], skin: DVHAND, weapon: 'match', hem: 4.6, fx: { back: powder, shoulder: TRIM.cap(DV.leather, .8) }, seed: 85 },
  warden: { eye: '255,179,71', k: 1.1, w: 8.2, arm: 2.9, thigh: 3.3, head: 'warden', headX: 2, headY: 3, neckY: 4, torso: { r: DV.wine.concat([hex('#b8653e')]), weave: WEAVE.leather }, sleeve: DV.soot.slice(1, 4), cuff: DV.copper.slice(1, 4), legs: DV.soot.slice(0, 3), boots: DV.leather.slice(0, 3), bootTop: .12, belt: [DV.copper[1], DV.brass[4]], skin: DVHAND, cape: CLOTH.ash, capeW: 8, collar: DV.copper.slice(1, 4), weapon: 'flailhaft', fx: { cape: DRAPE.cinder, shoulder: TRIM.tiers(CLOTH.copper), chest: strapped }, hem: 6.4, tails: [bunch, tress(-6.4, -1, 3.2, DV.black.slice(1, 4), { w: [1.7, .8], rest: [16, 6, 0] })], seed: 86 },
  copperman: { eye: '255,179,71', k: 1.34, w: 8.6, arm: 3.2, thigh: 3.6, head: 'copperman', headX: 3, headY: 5, torso: { r: VERDI, weave: RIVET }, sleeve: VERDI.slice(0, 3), cuff: DV.copper.slice(1, 4), legs: VERDI.slice(0, 3), boots: VERDI.slice(0, 3), bootTop: .1, belt: [DV.copper[1], DV.copper[4]], skin: VERDI.slice(1), weapon: 'maul', fx: { shoulder: (b, x, y, k) => TRIM.dome(VERDI)(b, x - 1.4, y + .4, k * .84), chest: firebox, boot: SHOE.iron(VERDI) }, hem: 4, seed: 87 },
});

