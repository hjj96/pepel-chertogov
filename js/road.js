'use strict';
/* Новые враги Старого тракта. Та же кукла, что и герой: общий скелет, те же глаза и пропорции.
   Здесь облик: головы, одежда, оружие, пряди. Движения — в deeds.js, поведение — в wilds.js. */

const EYE_BOG = hex('#d6ffc0'), EYE_ASH = hex('#ffe08a'), EYE_WAIL = hex('#e8f2ff'); LIT.add(EYE_BOG); LIT.add(EYE_WAIL); LIT.add(EYE_ASH);
/* ---------- головы ---------- */
/* ополченец Хольма: шапель с широкими полями, лицо в тени */
headArt('levy', [
  '.....deeff......',
  '...ddeefffg.....',
  '..ddeeefffgg....',
  '..ddeeeffffg....',
  '..122333344 4...',
  'cddddeeeeffffggg',
  '.ccccdddddeeeef.',
  '..5Akkkk6kkkk7..',
  '..aAkwwk6kwwk7..',
  '..aAkwwk6kwwk7..',
  '..aA667766k88...',
  '..aA566777kk7...',
  '..1A5tttttttt...',
  '...15tktktktk...',
  '...156tTtTtT6...',
  '.....167776.....',
].map(r => r.replace(' ', '')), { ...DEAD, w: EYE_DEAD, c: hex('#2a2722'), d: hex('#4f443a'), e: hex('#7b6a58'), f: hex('#a59880'), g: hex('#cfc6ab'), 1: hex('#3a2413'), 2: hex('#61401f'), 3: hex('#8a5e2f'), 4: hex('#b58546'), a: hex('#1d1a17'), A: hex('#3f3830') }, [14, 5, 12]);
/* болотник: торфяная кожа, рыжие от болота волосы, на темени мох */
const PEAT = { P: hex('#33231b'), Q: hex('#553a29'), R: hex('#7a5638'), S: hex('#a27a4e'), a: hex('#2a130c'), A: hex('#5a2a16'), e: hex('#8a4524'), m: hex('#26381a'), M: hex('#456128'), N: hex('#6f8c3a'), t: hex('#d8d2a4'), T: hex('#97905f') };
headArt('bog', [
  '.....mMMm......',
  '...mMMNNNMm....',
  '..mMNNMMNNMm...',
  '.aMMeAMMMNMAe..',
  '.aAAeAAeeMAeAe.',
  'aAaAQQRRRReAAe.',
  'aAaAkkkkRkkkkS.',
  'aAaPkwwkRkwwkS.',
  'aAaPkwwkRkwwkS.',
  'aAaPQQRRQkkSS..',
  'aAaPQRRRRkSS...',
  '.aAPkkkkkkkS...',
  'aaAPktktktkR...',
  '.aAPkkkkkkkR...',
  '.aA.QRRRRRR....',
  '.a.aAPQRRm.....',
  '..a..A..m......',
], { ...PEAT, w: EYE_BOG }, [13, 4, 10]);
/* факельщик: мешок на голове, зашитый рот, прорези под глаза обуглены */
headArt('sack', [
  '...BB...BB.....',
  '...BCB.BCD.....',
  '....BCBCD......',
  '.....BCD.......',
  '....RrRrR......',
  '...BCCCDDDE....',
  '..BCCCCCDDDE...',
  '.BBCCCCCDDDDE..',
  '.BxkkkkxkkkkxE.',
  '.BkkwwkkkwwkkE.',
  '.BkkwwkkkwwkkE.',
  '.BxkkkkxkkkkxE.',
  '.BBCkxCCDkxDDE.',
  '.BBxkxkxkxkxkE.',
  '..BBCCCCDDDDE..',
  '..BBCxCCDxDD...',
  '...RrRrRrRr....',
  '..BBCBCDCDEE...',
  '..B.BC.CD.E....',
], { w: EYE_ASH, B: hex('#33271b'), C: hex('#584630'), D: hex('#786241'), E: hex('#9c8256'), x: hex('#1f160e'), r: hex('#4a3a22'), R: hex('#8a7247') });
/* берсерк: медвежья морда вместо шлема, под ней живое лицо в боевой краске */
headArt('bearhood', [
  '...DD........DD...',
  '..DGGD......DGGD..',
  '..DGlGDDDDDDGlGD..',
  '..DDGGGlllllGGDD..',
  '...DGGlllllllllD..',
  '..DGGkkGlllkkllG..',
  '.DDGGkkGlllkkllGG.',
  '.DDGGGGGGllllLLLLG',
  '.DGGGGGGllllLLkkkL',
  '.DGGGGGGGlllLLkkkL',
  '.DGGtGtGtGGtGtGtG.',
  '.DGGStStkkStkktkt.',
  '.DGGkkkkSkkkkS....',
  '.DGGkwwkSkwwkS....',
  '.DGGkwwkSkwwkS....',
  '.DGGrRRRrRRRRR....',
  '.DGGSSssrsskks....',
  '.DGGbBBBBBBBn.....',
  '.DGbBBkkkkkBnn....',
  '.DGbBBBBBBBBn.....',
  '..DGbBBBnBBn......',
  '..DD.bBBnBn.......',
  '......bBBn........',
], { D: hex('#1f130c'), G: hex('#3b2617'), l: hex('#5d3f28'), L: hex('#80593a'), t: hex('#e6dcbc'), r: hex('#6b1712'), R: hex('#a62a1e'), b: hex('#4a2410'), B: hex('#8a4a1f'), n: hex('#bb6f31'), w: hex('#ffffff') }, [18, 6, 10]);
LIDS.bearhood = [HEADPAL.S, HEADPAL.B];
/* плакальщица: мёртвое лицо под тёмным покрывалом, от глаз чёрные дорожки, рот раскрыт в плаче */
headArt('wail', [
  '.....uUUv......',
  '...uUUUUvvv....',
  '..uUUUUUvvvv...',
  '.uUUUUUUUvvvv..',
  '.uUUU5667778vv.',
  'uUUU5667777888v',
  'uUUU5kkkk7kkkkv',
  'uUUU5kwwk7kwwkv',
  'uUUU5kwwk7kwwkv',
  'uUUU5kk6677kk8v',
  'uUUU56k6677k8v.',
  'uUUU56k6kk7k8v.',
  '.uUU5676kk787v.',
  '.uUUU566kk77vv.',
  '.uUUUU56677vv..',
  '..uUUUuuuuvv...',
  '..uUUUuuUUv....',
  '...uUUU.uUv....',
], { 5: hex('#3e4a56'), 6: hex('#6b7a86'), 7: hex('#9cabb2'), 8: hex('#c6d1d2'), u: hex('#15131c'), U: hex('#2a2735'), v: hex('#454056'), w: EYE_WAIL }, [11, 8, 9]);

/* ---------- оружие ---------- */
{
  const w = PAL.wood, ir = CLOTH.iron, st = ramp('#4b5355 #7f898a #b9c0b6 #eef0e2');
  /* ополченское копьё: длинное, перо листом, под ним обмотка */
  { const b = new Buf(74, 9); b.rect(0, 4, 60, 1, w[4]); b.rect(0, 5, 60, 1, w[2]); for (let i = 0; i < 5; i++) b.rect(16 + i * 3, 4, 1, 2, w[6]); b.rect(57, 3, 4, 4, ir[1]); b.rect(57, 3, 4, 1, ir[3]); b.poly([60, 5, 64, 1.6, 74, 4.6, 74, 5.4, 64, 8.4], (x, y) => y < 4 ? st[3] : y === 4 ? st[2] : y === 5 ? st[0] : st[1]); WEAPON.pike = { b, px: 22, py: 5, len: 51, hw: 1.5 }; }
  /* факел: рукоять, железная корзина, пропитанная ветошь. Пламя рисуется живым */
  { const b = new Buf(26, 11); b.rect(0, 5, 17, 1, w[4]); b.rect(0, 6, 17, 1, w[2]); for (let i = 0; i < 3; i++) b.rect(3 + i * 3, 5, 1, 2, w[6]); b.poly([15, 3, 23, 1, 25, 5.5, 23, 10, 15, 8], hex('#2a1c12')); b.poly([16, 4, 22, 2, 23, 5, 16, 6], hex('#5a3a20')); b.rect(16, 2, 1, 8, ir[2]); b.rect(20, 1, 1, 9, ir[1]); b.rect(23, 2, 1, 7, ir[2]); WEAPON.torch = { b, px: 5, py: 6, len: 20, hw: 4 }; }
  /* секира берсерка: лезвие широкое, на обухе шип */
  { const b = new Buf(32, 20); b.rect(0, 6, 26, 1, w[5]); b.rect(0, 7, 26, 1, w[3]); b.rect(0, 8, 26, 1, w[1]); for (let i = 0; i < 4; i++) b.rect(2 + i * 3, 6, 1, 3, hex('#c4b58c')); b.rect(19, 4, 6, 7, st[0]); b.rect(19, 4, 6, 1, st[2]); b.poly([20, 4, 22, 0, 24, 4], st[1]); b.poly([19, 10, 25, 10, 26, 12, 30, 14, 29, 17, 24, 19, 17, 19, 12, 16, 12, 14, 17, 13], (x, y) => { const e = 19 - Math.pow(Math.abs(x - 21) / 9, 2.2) * 3.6 - y; return e < 1.2 ? st[3] : e < 2.6 ? st[2] : x > 25 || y < 12 ? st[0] : st[1]; }); b.path([19, 13, 23, 13], hex('#a62a1e')); WEAPON.cleave = { b, px: 5, py: 7.5, len: 22, hw: 11 }; }
  /* дубина мостового тролля: вырванный столб с остатком перил и железной скобой */
  { const b = new Buf(62, 24), m = GM; b.poly([0, 9, 24, 8, 52, 4, 59, 6, 61, 12, 58, 18, 50, 20, 24, 16, 0, 15], (x, y) => { const v = (y - 12) / 8; return w[v < -.5 ? 5 : v < .05 ? 4 : v < .5 ? 3 : 2]; }); b.ellipse(59, 12, 2.4, 6.4, w[6]); b.ellipse(59, 12, 1.3, 3.8, w[4]); b.path([24, 11, 40, 9, 54, 8], w[2]); b.path([20, 13, 38, 14, 52, 15], w[2]); b.poly([36, 6, 33, 0, 38, 1, 41, 5], w[4]); b.poly([36, 6, 33, 0, 35, 0, 38, 5], w[6]); b.rect(43, 4, 4, 16, ir[1]); b.rect(44, 4, 2, 16, ir[3]); b.rect(43, 4, 4, 1, ir[4]); b.set(44, 8, ir[0]); b.set(44, 15, ir[0]); b.poly([27, 15, 31, 16, 30, 22, 28, 20], m[1]); b.path([22, 8, 30, 7, 40, 5], m[1], 2); b.path([24, 8, 33, 6], m[2]); WEAPON.post = { b, px: 9, py: 12, len: 50, hw: 9 }; }
}
Object.assign(TRAIL, { pike: TRAIL.spear, torch: TRAIL.fire, cleave: TRAIL.axe, post: TRAIL.stone });
Object.assign(GRIP, { pike: [-12, 16, 13], post: [-6, 8, -5] });

/* ---------- ткань и отделка ---------- */
/* стёганка: ряды стежков, внизу истёрта */
const quilt = (r, i, lx, ly, u, v) => { const c = ((lx % 4) + 4) % 4 === 0; if (v < -.02 && hash2(lx >> 1, ly >> 1, 3) > .8) return r[0]; return r[clamp(i + (c ? 0 : 1) - (ly % 6 === 0 && !c ? 1 : 0), 0, r.length - 1)]; };
/* голая торфяная кожа: рёбра и пятна мха */
const peatSkin = (r, i, lx, ly, u, v) => { const n = vnoise(lx / 3, ly / 3.4, 8); if (v > .05 && v < .72 && u > -.3 && (ly + (lx >> 2)) % 4 === 0) return r[clamp(i - 1, 0, r.length - 1)]; if (n > .74) return PEAT[u > 0 ? 'M' : 'm']; return r[clamp(i, 0, r.length - 1)]; };
/* голая грудь: ключицы, грудные мышцы, живот */
const bare = paint => (r, i, lx, ly, u, v) => { if (paint) { const c = paint(lx, ly, u, v); if (c) return c; } if (v < -.02) return r[0]; if (Math.abs(v - .52) < .05 && u > -.35 && u < .8) return r[clamp(i - 1, 0, r.length - 1)]; if (Math.abs(u - .22) < .06 && v < .5) return r[clamp(i - 1, 0, r.length - 1)]; if (v < .42 && v > .05 && ly % 4 === 0 && u > -.1 && u < .6) return r[clamp(i - 1, 0, r.length - 1)]; return r[clamp(i, 0, r.length - 1)]; };
/* камыш и осока за спиной болотника растут прямо из него */
const reeds = (b, q) => { const k = q.k, sway = Math.sin(G.t * 1.6 + q.cx * .1); for (const [u, h, a, c] of [[-.95, 17, -7, 0], [-.6, 22, -3, 1], [-.25, 15, 2, 0], [-1.1, 11, -11, 1]]) { const p = q.J([q.cx + q.w * u, q.cy + 3 * k]), x1 = p[0] + (a + sway * h * .08) * k * .6, y1 = p[1] - h * k; b.path([p[0], p[1], (p[0] + x1) / 2 - .6, (p[1] + y1) / 2, x1, y1], hex(c ? '#4f6a2a' : '#35491f')); if (h > 14) { b.capsule(x1, y1 + 1, 1.2 * k, x1 - (x1 - p[0]) * .22, y1 + h * .24 * k, 1.2 * k, hex('#5a3518')); b.set(rn(x1 + .6), rn(y1 + 2), hex('#8a5a2c')); } } };
/* ряска и тина на плечах */
const moss = (b, x, y, k) => { const m = [PEAT.m, PEAT.M, PEAT.N].map(q => q); b.ellipse(x, y, 4.4 * k, 3.6 * k, m[0]); b.ellipse(x + .3, y - .7, 3.7 * k, 2.6 * k, m[1]); for (const [u, v, l] of [[-3, 1, 5], [-1, 2, 7], [1.6, 2, 4], [3.2, 1, 3]]) b.path([x + u * k, y + v, x + u * k - .4, y + v + l * k], m[l > 5 ? 0 : 1]); b.rect(x - 1.6 * k, y - 2.6 * k, rn(2.4 * k), 1, m[2]); b.set(rn(x + 1.6), rn(y - .6), m[2]); };
/* соломенная накидка: пучки, снизу подпалены */
const straw = (b, q) => { const s = ramp('#3a2a14 #6b5126 #a07d3c #c9a65a'), k = q.k; for (let row = 0; row < 3; row++) for (let i = -5; i <= 5; i++) { const x = q.cx + i * q.w * .21 + (row & 1 ? .8 : 0), y = q.cy - 1.5 * k + row * 3.2 * k + Math.abs(i) * .35, l = (3.6 + hash2(i + 9, row, 5) * 2.4) * k, a = i * .05 + (hash2(i, row, 7) - .5) * .3; b.path([x, y, x + a * l, y + l], s[clamp((i > 1 ? 3 : i > -3 ? 2 : 1) - (hash2(i, row, 3) > .7 ? 1 : 0), 0, 3)], 2); if (hash2(i, row, 11) > .72) b.set(rn(x + a * l), rn(y + l), hex('#1c120a')); } };
/* горшки с маслом на поясе */
const pots = (b, q) => { const p = WEAPON.pot, k = q.k, sw = Math.sin(G.t * 3 + q.hx) * .5; for (const u of [-.62, .5]) { const x = q.hx + q.w * u + sw, y = q.hy + 1.5 * k; b.ellipse(x, y + 3, 2.8, 2.7, hex('#4a2416')); b.ellipse(x + .4, y + 2.6, 2, 1.8, hex('#a85c33')); b.rect(rn(x - 1.4), rn(y - .4), 3, 1, hex('#7a3d22')); b.set(rn(x + .6), rn(y + 1.6), hex('#cf8a52')); } };
/* живое пламя на конце факела: языки тянутся вверх и отстают от движения */
const flameAt = (b, x, y, vx, k, seed = 0) => { const t = G.t * 1.15 + seed, r = GLOW, L = [[r[0], 1.22], [r[1], 1], [r[2], .72], [r[3], .42]]; for (const [c, z] of L) for (const [u, h, w, s] of [[0, 9, 2.7, 0], [-1.5, 6.4, 2, 2.1], [1.5, 5.6, 1.9, 4.2]]) { const f = .8 + Math.sin(t * 13 + s) * .14 + Math.sin(t * 7.3 + s * 2) * .1, H = h * f * k * (.5 + z * .5), W = w * k * z; b.capsule(x + u * k * .8, y, W, x + u * k * .5 + clamp(vx * .4, -4, 4) + Math.sin(t * 9 + s) * .8 * k, y - H, Math.max(.3, W * .2), c); } };
const torchFire = (b, H, wa, z, k, phase) => { if (!phase) return; const x = H[0] + Math.cos(wa) * 17 * z, y = H[1] + Math.sin(wa) * 17 * z, o = torchFire, dx = o.x === undefined ? 0 : o.x - x; flameAt(b, x, y, Math.abs(dx) < 14 ? dx * 1.4 : 0, 1); o.x = x; };
/* шкура на плечах берсерка: клочья меха и медвежья лапа через грудь */
const PELT_BEAR = ramp('#1f130c #3b2617 #5d3f28 #80593a #a67c54');
const bearSkin = (b, q) => { ruff(PELT_BEAR)(b, q); const k = q.k, x = q.cx + q.w * .28, y = q.cy + 2 * k; b.capsule(x - 3 * k, y - 1.4 * k, 2 * k, x + 1.6 * k, y + 5 * k, 1.7 * k, PELT_BEAR[1]); b.capsule(x - 2.8 * k, y - 1.8 * k, 1.2 * k, x + 1.6 * k, y + 4.4 * k, 1 * k, PELT_BEAR[2]); for (let i = -1; i < 2; i++) b.set(rn(x + 1.6 * k + i * 1.5), rn(y + 7 * k), hex('#e6dcbc')); };
/* боевая краска: полосы через грудь, отпечаток ладони */
const warPaint = (lx, ly, u, v) => { const d = lx * .7 + ly; if (v > .12 && v < .86 && u > -.1 && ((d % 9) + 9) % 9 < 2 && hash2(lx, ly >> 1, 4) > .22) return hex(u > .35 ? '#a62a1e' : '#7e1f17'); return 0; };

/* ---------- облики ---------- */
const skinPeat = [PEAT.P, PEAT.Q, PEAT.R], skinWail = ramp('#4a5866 #7f8f9a #b3c0c4'), TR_MOSS = ramp('#1f2a14 #33451f #55702e #7d9a44');
/* пряди мокрых волос и лохмотья плакальщицы */
const wisp = (x, len, c, o = {}) => ({ at: 'hip', x, y: 9, len, c, w: [2.6, .5], rest: [10, 14, 20, 24], k: [.2, .15, .12, .1], z: 'back', air: .5, lead: .5, lo: -.8, hi: 1.4, bend: .5, blow: .22, ...o });
Object.assign(LOOK, {
  levy: corpse({ head: 'levy', headY: 3, torso: { r: ramp('#1d2a33 #33495a #4f6b7c #7690a0'), weave: quilt }, sleeve: ramp('#1d2a33 #33495a #4f6b7c'), cuff: ramp('#24190f #4d3520 #7a5a38'), legs: ramp('#2a2319 #4a3f2c #6d5e42'), boots: ramp('#1c1510 #3b2d20 #5e4a35'), bootTop: .25, belt: [hex('#1d130c'), hex('#a5682f')], weapon: 'pike', shield: { r: 8.8, split: 1, rim: ramp('#2a2620 #6d5a3c #a58c5e'), a: ramp('#31526a #4b7590'), b: ramp('#8b866e #b7b196') }, w: 6.4, arm: 2.3,
    tails: [tress(-4.6, 5, 2.8, TRESS.dark, { rest: [10, 4, 0], w: [1.9, .7] }), { at: 'staff', x: 32, y: 0, len: 3.6, c: ramp('#31526a #4b7590 #7da3b8'), w: [2.6, 1.6], rest: [70, 58, 44, 34], k: [.3, .22, .16, .12], air: .5, lead: .4, lo: -1.4, hi: 1.6, bend: .7, z: 'over', blow: .3 }], seed: 40 }),
  bog: corpse({ k: 1.12, head: 'bog', headY: 4, torso: { r: [PEAT.P, PEAT.Q, PEAT.R, PEAT.S], weave: peatSkin }, sleeve: skinPeat, cuff: null, legs: skinPeat, boots: skinPeat, foot: [PEAT.P, PEAT.P, PEAT.Q, PEAT.R], belt: [hex('#1a230f'), hex('#6f8c3a')], skin: skinPeat, weapon: null, w: 6.8, arm: 2.5, thigh: 3.1, fx: { back: reeds, shoulder: moss }, rag: 1.1, hem: 4.4,
    tails: [tress(-5, 1, 3.6, [PEAT.a, PEAT.A, PEAT.e], { w: [2.6, .9], rest: [16, 6, 2, 0], k: [.2, .16, .13, .1] }), tress(-5.4, 5, 3.4, [PEAT.a, PEAT.A, PEAT.e], { rest: [10, 4, 0], w: [2.2, .7] }), tress(4.8, 6, 2.6, [PEAT.a, PEAT.A, PEAT.e], { rest: [2, 0, 0], w: [1.2, .5], z: 'front' }), strip(-2.4, 1, 3.2, [PEAT.m, PEAT.M, PEAT.N], { w: [2, 1.2] }), strip(1, 1, 3.6, [PEAT.m, PEAT.M, PEAT.N], { w: [1.8, 1], rest: [3, 0, 0] })], seed: 41 }),
  torcher: corpse({ head: 'sack', headY: 4, torso: { r: ramp('#1c1410 #37271c #54402d #75593c'), weave: shroud }, sleeve: ramp('#1c1410 #37271c #54402d'), cuff: ramp('#2a2118 #6d5638 #94784e'), legs: ramp('#1d1712 #382c20 #554532'), boots: ramp('#17110d #32261b #523f2c'), bootTop: .3, belt: [hex('#1d130c'), hex('#8a7247')], skin: ramp('#2b1a14 #55352a #855746'), weapon: 'torch', w: 6.3, arm: 2.2, fx: { chest: (b, q) => { straw(b, q); pots(b, q); }, blade: torchFire }, tails: [strip(-1, 1, 3, TRESS.hemp), strip(1.6, 1, 2.4, TRESS.hemp, { rest: [2, 0, 0] })], seed: 42 }),
  berserk: { k: 1.24, head: 'bearhood', headY: 2, torso: { r: ramp('#8f5d3c #b98055 #e2ad7c #f1c79b'), weave: bare(warPaint) }, sleeve: skinMan, cuff: ramp('#2a1a10 #5a3a1e #8a6528'), legs: ramp('#2a1f17 #4a3827 #6d543a'), boots: ramp('#241710 #4a3220 #6f4e33'), bootTop: .2, belt: [CLOTH.hide[0], CLOTH.brass[4]], skin: skinMan, cape: ramp('#1f130c #3b2617 #5d3f28 #80593a'), capeW: 7.8, weapon: 'cleave', off: 'cleave', w: 7.2, arm: 3, thigh: 3.2, fx: { cape: DRAPE.shag, chest: bearSkin, boot: SHOE.fur(PELT_BEAR), limb: null }, rag: .8, hem: 4.6,
    tails: [tress(2, 9, 2.8, ramp('#4a2410 #8a4a1f #bb6f31'), { rest: [2, -2], w: [2.4, .8], z: 'front', lo: -.5, hi: .8, chin: true }), strip(-1.4, 1, 3.4, ramp('#5a1512 #8a2018 #b3392a'), { w: [2, 1.3] }), strip(1.6, 1, 2.8, ramp('#5a1512 #8a2018 #b3392a'), { rest: [2, 0, 0] })], seed: 43 },
  wail: { k: 1.12, eye: '190,214,255', head: 'wail', headY: 3, torso: { r: ramp('#15131c #2a2735 #454056 #655f7a'), weave: shroud }, sleeve: ramp('#15131c #2a2735 #454056'), cuff: ramp('#3e4a56 #6b7a86 #9cabb2'), legs: ramp('#0f0d15 #191722 #262331'), boots: ramp('#0f0d15 #191722 #262331'), belt: [hex('#0f0d15'), hex('#9cabb2')], skin: skinWail, weapon: null, w: 5.7, arm: 1.9, cape: ramp('#100e17 #211e2b #37334a #4f4a66'), capeW: 7.4, hang: { rest: [10, 13, 17, 21, 25], blow: .2 }, rag: 1.8, hem: 12.4, ghost: true,
    tails: [wisp(-6, 3.4, ramp('#15131c #211e2b #37334a'), { rest: [18, 22, 28, 32] }), wisp(-3.6, 3.2, ramp('#15131c #2a2735 #454056'), { z: 'cloth', w: [3, .5] }), wisp(-.4, 3.6, ramp('#15131c #211e2b #37334a'), { rest: [4, 9, 15, 20], w: [3, .5] }), wisp(2.6, 3, ramp('#15131c #2a2735 #454056'), { rest: [-3, 4, 11, 17], z: 'cloth', w: [2.8, .5] }), wisp(5, 2.8, ramp('#15131c #211e2b #37334a'), { rest: [-6, 2, 9, 15] }), { at: 'head', x: -5.6, y: 4, len: 4, c: ramp('#15131c #2a2735 #454056'), w: [3, 1], rest: [14, 12, 14, 18, 22], k: [.18, .15, .12, .1, .09], z: 'back', air: .5, lead: .5, lo: -.8, hi: 1.5, bend: .5, blow: .25 },
      { at: 'head', x: -2.2, y: 7, len: 3, c: ramp('#7f8a90 #b3bcbc #dfe4dc'), w: [1.5, .6], rest: [6, 8, 12, 16], k: [.2, .16, .13, .11], z: 'front', air: .5, lead: .5, lo: -.7, hi: 1.4, bend: .5, blow: .24 }, { at: 'head', x: 4.8, y: 7, len: 2.8, c: ramp('#7f8a90 #b3bcbc #dfe4dc'), w: [1.3, .5], rest: [-2, 2, 8, 12], k: [.2, .16, .13, .11], z: 'front', air: .5, lead: .5, lo: -.7, hi: 1.4, bend: .5, blow: .24 }], seed: 44 },
});

/* ---------- мостовой тролль: вдвое выше героя, поэтому и глаз вдвое крупнее, и кисти с пальцами ---------- */
{
  const TR = { s: ramp('#1f2a22 #37463a #566852 #7c8d6c #a9b48a #d2d6ab'), m: TR_MOSS, t: ramp('#8f8560 #d9cf9f #f3ecc8'), h: ramp('#241710 #46301f #6b4d31 #93724b') }, eye = hex('#fff2b8'), K = HEADPAL.k; LIT.add(eye);
  const b = new Buf(46, 50), { s, m, t } = TR;
  /* дальнее ухо, череп, скула, тяжёлая челюсть */
  b.poly([36, 22, 45, 17, 44, 26, 37, 31], s[1]);
  b.poly([9, 17, 15, 11, 28, 10, 36, 14, 39, 22, 40, 33, 36, 43, 26, 48, 15, 46, 8, 38, 6, 27], s[2]); b.poly([9, 17, 15, 11, 19, 10, 14, 22, 13, 34, 19, 47, 15, 46, 8, 38, 6, 27], s[1]); b.poly([29, 13, 36, 14, 39, 22, 40, 33, 36, 41, 33, 34, 34, 24], s[3]);
  /* ближнее ухо: длинное, с надорванным краем */
  b.poly([12, 22, 4, 17, 0, 19, 3, 25, 1, 28, 8, 33, 12, 32], s[2]); b.poly([11, 24, 5, 20, 3, 20, 6, 26, 5, 28, 9, 31, 11, 30], s[0]); b.path([12, 22, 4, 17, 0, 19], s[4]);
  /* глазницы, надбровье, нос грушей */
  gaze(b, 17, 24, eye); gaze(b, 33, 24, eye); b.poly([12, 18, 39, 17, 40, 22, 28, 23, 12, 23], s[3]); b.path([13, 18, 38, 17], s[4]); b.rect(14, 23, 10, 1, s[0]); b.rect(31, 23, 8, 1, s[0]);
  b.poly([25, 20, 29, 20, 30.5, 28, 35, 32, 35.4, 36, 32, 39, 25, 39, 22, 35, 23, 30], s[0]); b.poly([25.4, 20, 29, 20, 30, 28.6, 34, 32, 34.4, 35.4, 31, 38, 26, 38, 23, 35, 24, 30], s[3]); b.poly([27, 21, 29, 21, 30, 29, 33.8, 32, 34, 34.6, 30, 34, 27.6, 29], s[4]); b.set(31, 31, s[5]); b.rect(26, 36, 2, 1, s[0]); b.rect(30, 36, 2, 1, s[0]);
  /* пасть и нижние клыки */
  b.poly([12, 40, 24, 41, 37, 39, 36, 42, 25, 44, 14, 43], K); for (const [x, y] of [[15, 41], [32, 41]]) { b.poly([x - 1, y + 3, x, y - 5, x + 2, y - 7, x + 4, y + 3], K); b.poly([x, y + 2, x + 1, y - 4, x + 2, y - 5.6, x + 3, y + 2], t[1]); b.path([x + 2, y - 5, x + 2.6, y + 1], t[2]); }
  /* мох на темени, гриб, берёзка в три листа */
  b.poly([6, 24, 7, 14, 13, 7, 24, 4, 33, 7, 39, 14, 36, 17, 32, 14, 29, 17, 25, 14, 21, 18, 17, 15, 13, 20, 10, 17, 9, 25], m[1]); b.poly([10, 12, 15, 7, 24, 4, 33, 7, 37, 12, 31, 10, 24, 8, 15, 11], m[2]); b.path([14, 8, 24, 5, 31, 7], m[3]); b.path([7, 16, 6, 24], m[0]);
  b.rect(12, 5, 2, 4, t[1]); b.poly([8, 5, 10, 2, 15, 2, 18, 5, 17, 6, 9, 6], hex('#8a3a22')); b.path([10, 2, 15, 2], hex('#c4653a')); b.set(11, 4, t[2]); b.set(14, 3, t[2]);
  _heads.mosstroll = b; MOUTH.mosstroll = [42, 14, 36, 6]; THIN.add('mosstroll');
  /* кожа как речной камень: пятна мха на плечах и боках, складка живота */
  const hide = (r, i, lx, ly, u, v) => { let q = u < -.5 ? 1 : u < .34 ? 2 : 3; const n = fbm(lx / 7, ly / 6, 21, 2); if (v < -.03) return TR.h[clamp(q - 1 + (n > .6 ? 1 : 0), 0, 3)]; if (v > .78 + (n - .5) * .5) return m[n > .56 ? 2 : 1]; if (Math.abs(v - .3 - Math.sin((u + .2) * 2.2) * .06) < .035 && u > -.5) return s[0]; if (Math.abs(v - .62) < .03 && u > -.1 && u < .9) return s[1]; return s[clamp(q + (n > .68 ? 1 : n < .32 ? -1 : 0), 0, 4)]; };
  /* моховая подушка на плече: плоская, с бахромой по краю и двумя листьями папоротника */
  const fern = (b, x, y, k) => { const P = (...a) => a.map((v, i) => i & 1 ? y + v * k : x + v * k), leaf = (u, v, L, a, c) => { const A = a * RAD + Math.sin(G.t * 1.3 + u) * .05, C = Math.cos(A), S = Math.sin(A), sp = []; for (let j = 0; j <= 6; j++) { const f = j / 6; sp.push([x + (u + C * L * f) * k, y + (v + S * L * f + f * f * 2.2) * k]); } b.path(sp.flat(), c, 2); for (let j = 1; j < 6; j++) for (const d of [-1, 1]) { const w = (1.9 - j * .28) * k, a2 = A + d * 1.1; b.path([sp[j][0], sp[j][1], sp[j][0] + Math.cos(a2) * w, sp[j][1] + Math.sin(a2) * w + .5], c); } };
    leaf(-2, -2, 6, -152, m[2]); b.poly(P(-5, 2.4, -4.8, -1.6, -2, -3.8, 2.2, -3.8, 4.8, -1.4, 5, 1.6, 4, 4.4, 2.8, 2.2, 1.4, 5.4, 0, 2.6, -1.6, 4.4, -2.8, 2.2, -4, 4.2), m[0]); b.poly(P(-4.4, 1.4, -4.2, -1.4, -1.8, -3.2, 2, -3.2, 4.2, -1.2, 4.4, .8, 3.4, 2.6, 2.4, 1, 1, 3.4, 0, 1.2, -1.6, 2.6, -2.8, 1), m[1]); b.poly(P(-2.6, -2.2, -1, -3, 2, -3, 4, -1.2, 1.6, -1.4, -.6, -.8), m[2]); b.path(P(-.6, -2.8, 1.8, -2.8, 3, -2), m[3]); leaf(1.6, -2.6, 5, -58, m[3]); };
  /* ожерелье из мостовых гвоздей и черепов */
  const trophies = (b, q) => { const { cx, cy, w, k, tw } = q, P = f => [cx + lerp(-.75, .95, f) * w + tw * k, cy + (.4 + Math.sin(f * Math.PI) * 5.2) * k], L = []; for (let i = 0; i <= 9; i++) L.push(...P(i / 9)); b.path(L.map((v, i) => i & 1 ? v + 1 : v), TR.h[0], 2); b.path(L, TR.h[3]); const [x, y] = P(.55); b.ellipse(x, y + 2 * k, 2.2 * k, 2.1 * k, K); b.ellipse(x, y + 1.9 * k, 1.8 * k, 1.7 * k, t[1]); b.rect(rn(x - 1.1 * k), rn(y + 1.8 * k), 2, 2, K); b.rect(rn(x + .4 * k), rn(y + 1.8 * k), 2, 2, K); b.rect(rn(x - .7 * k), rn(y + 3.2 * k), rn(1.5 * k), 1, K); for (const f of [.28, .8]) { const [X, Y] = P(f); b.poly([X - .8 * k, Y, X + .9 * k, Y, X + .2 * k, Y + 3.4 * k], K); b.poly([X - .4 * k, Y, X + .6 * k, Y, X + .1 * k, Y + 2.8 * k], CLOTH.iron[3]); } };
  LOOK.mosstroll = { k: 1.95, w: 8.8, sh: 2.2, arm: 3.4, thigh: 3.8, palm: 1.06, head: 'mosstroll', headY: 11, headX: 4, neckY: 12, torso: { r: s, weave: hide }, collar: null, sleeve: [s[1], s[2], s[3]], legs: [s[0], s[1], s[2]], boots: [s[0], s[1], s[2]], foot: [s[0], s[1], s[2], s[3], s[0]], belt: [TR.h[0], TR.h[3]], skin: [s[0], s[1], s[2], s[4]], weapon: 'post', wk: 1.32, eye: '255,226,140', hem: 4.8, rag: 1, fx: { shoulder: fern, chest: trophies },
    tails: [{ at: 'head', big: true, x: -.6, y: 11, len: 2.3, c: [m[0], m[1], m[2]], w: [3.4, 1], rest: [4, 1, -2], k: [.2, .16, .13], z: 'front', air: .4, lead: .5, lo: -.6, hi: .9, chin: true }, { at: 'head', big: true, x: 4.6, y: 10.4, len: 1.9, c: [m[0], m[1], m[2]], w: [2.4, .8], rest: [-4, -2, 0], k: [.2, .16, .13], z: 'front', air: .4, lead: .5, lo: -.6, hi: .9, chin: true }, { at: 'head', big: true, x: -8, y: 6, len: 3, c: [m[0], m[0], m[1]], w: [2.6, .8], rest: [12, 6, 2], k: [.18, .15, .12], z: 'back', air: .4, lead: .5, lo: -.6, hi: 1.2 }, strip(-1.6, 1, 2.6, [TR.h[0], TR.h[1], TR.h[2]], { w: [2.4, 1.6] }), strip(2.4, 1, 2.3, [m[0], m[1], m[2]], { w: [1.4, .7], rest: [2, 0, 0] })], seed: 45 };
}
