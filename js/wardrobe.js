'use strict';
/* Гардероб: каждая вещь — это то, что видно на герое, и то, что она меняет в бою.
   Доспех, сапоги, плащ и щит — части облика LOOK.hero, шлем — голова куклы, оружие — спрайт в WEAPON. */

/* ---------- краски ---------- */
Object.assign(HEADPAL, {
  D: hex('#232628'), G: hex('#3f4344'), l: hex('#62665f'), L: hex('#8f9184'),            // волчий мех
  x: hex('#0a0d15'), X: hex('#161c2b'), Y: hex('#2a364f'), Z: hex('#4a5d7e'),            // вороново крыло
  C: hex('#34190f'), O: hex('#6e361b'), P: hex('#a85c2a'), Q: hex('#df964c'),            // двергская медь
  V: hex('#24504a'), W: hex('#4a8a77'), i: hex('#363c3f'), I: hex('#6f787a'),            // окись, кольца бармицы
  j: hex('#58c4cc'), J: hex('#23707c'),
});
const CLOTH = {
  iron: ramp('#1b1e20 #343a3d #5b6466 #8c9694 #c6cdc2'), brass: ramp('#3f2a12 #6b4a1e #a5782e #d9b35c #f3dc94'), copper: ramp('#2a130c #552716 #8f4a23 #c87a38 #f0b468'), oxide: ramp('#173630 #2b5a50 #4f917c #86bda2'),
  hide: ramp('#24150c #432a18 #6b4728 #94683c #bd9058'), suede: ramp('#1f2114 #363a22 #535633 #777a4c #9c9d6a'), bear: ramp('#150d09 #2a1a11 #44301f #654a31 #8a6a48'), wool: ramp('#4a4334 #7a6f55 #aa9d7c #d6c9a4 #f0e6c6'),
  raven: ramp('#07090f #111622 #1e283b #33435f #58708f'), rune: ramp('#10111f #1d2038 #2f3558 #4a5280 #7780ac'), red: ramp('#2a0c0a #521713 #842720 #b5402f #dc6f4c'), sail: ramp('#5b5140 #8c7e62 #b9aa86 #ddd0a9 #f3ead0'), ash: ramp('#0c0b0b #1a1817 #2b2826 #433e3a #655d55'),
};

/* жар: тот же, что у углей */
const GLOW = ramp('#7a1f0c #d2491a #ff9433 #ffe08a');

/* ---------- головы ---------- */
Object.assign(HEAD, {
  wolf: ['...D......D......', '..DGD....DGD.....', '..DGlD..DGlD.....', '..DGlLGGGlLD.....', '..DGGlllllllG....', '.DGGlllLLlllLGG..', '.DGlllkklllLLLLG.', 'DGGllllllllLLLLkk', 'DGGlllllGGGGGGGkk', 'DGGllGtktktktktk.', 'DGGlGSkkkkSkkkk..', 'DGGlGSkwwkSkwwk..', 'DGGlGSkwwkSkwwk..', 'DGGlGSssssSssss..', 'DGGGGbSssssSsss..', '.DGGGbbbbbbbbb...', '.DGGGbBkkkkBbb...', '..DGGGbBBBBBb....', '..DDGG.bbBBb.....', '...DDG...........'],
  raven: ['......xxX.......', '....xxXXYY......', '...xXXXYYYY.....', '..xXXXXXYYYZ....', '..xXXXXXXYYYZ...', '.xXXXXXXXXXYYZ..', '.xXXXkkkkkkkYYZ.', 'xxXXkkkkkkkkkkYZ', 'xxXXkkwwkkkwwk.Z', 'xxXXkkwwkkkwwk..', 'xxXXkkkkkkkkkk..', 'xxXXXkSsssSss...', '.xXXXkbbbbbbb...', '.xxXXkbBkkBb....', '..xXXXkbBBb.....', '..xxXXXkbb......', '...xxXX.........'],
  mask: ['.....CCCC......', '...COPPPPQC....', '..COPPPPPQQC...', '.COPPPPPPPQQC..', '.COVVVVVVVWWC..', '.CVWVWVWVWVWC..', '.COPPPPPPPQQC..', '.COkkkkPkkkkC..', '.COkwwkPkwwkC..', '.COkwwkPkwwkC..', '.COOkkPPPkkQC..', '.COPPPPQPPPQC..', '.CPQPQPQPQPQC..', '.COPOPOPOPOPC..', '..CPOPOPOPOC...', '..COPOPOPOPC...', '...CPOPOPOC....', '....CQ.Q.QC....', '.....2.2.2.....'],
  spect: ['......g.......', '....dffgg.....', '...ddeffgg....', '..ddee3ffgg...', '..ddee3fffgg..', '.ddeee3ffffg..', '.d23333343334.', '.dd3333333334.', '.dd3kwwk3kwwk3', '.dd3kwwk3kwwk3', '.di3333343333.', '.iiIiIi3iIiIi.', '.iIiIiIiIiIiI.', '.iiIiIiIiIiIi.', '.iIiIiIiIiIi..', '..iIiIiIiIiI..', '..iiIiIiIiI...', '...i.i.i.i....'],
  crown: ['..4....4....4..', '..4....4....4..', '..34...4...34..', '.2334334433443.', '.1233jJ33jJ334.', '.B2222222222n..', 'bBBnnnnnnnnn...', 'bBBSkkkkskkkk..', 'bBBSkwwkskwwk..', 'bBBSkwwkskwwk..', 'bBBSSssssssss..', 'bBBBSsssSsss...', '.bBBbbbbbbbb...', '.bBBbkkkkBBb...', '..bBBBBBBBb....', '...bBBBBBb.....', '.....bBBb......', '......bb.......'],
  horn: ['t.................t', 'tt...............tt', '.tt.............tt.', '.Htt...eeff....ttH.', '..Htt.deefffg.ttH..', '..HHtddeefffggtHH..', '...HHddeeefffgHH...', '....ddeeeffffgg....', '...3444444444443...', '...dddkkkk3kkkk....', '...dddkwwk3kwwk....', '...dddkwwk3kwwk....', '....ddSsss3ssss....', '....ddSssssSsss....', '....dbbbbbbbbb.....', '.....bBkkkkBb......', '.....bBBBBBBb......', '.......bbBBb.......'],
  great: ['...ddeefffg...', '..ddeeefffgg..', '..deeeeffffg..', '.ddeeeefffffg.', '.ddeeee3ffffg.', '.ddeeee3ffffg.', '.133333333334.', '.ddkkkk3kkkkg.', '.ddkwwk3kwwkg.', '.ddkwwk3kwwkg.', '.ddkkkk3kkkkg.', '.ddeeee3ffffg.', '.ddekek3fkfkg.', '.ddeeee3ffffg.', '..dekek3fkfg..', '..ddeee3ffg...', '....ddeeff....'],
});

/* ---------- ткань доспеха ---------- */
/* r — краска, i — тон круглого тела (0 тень, 1 основной, 2 свет), lx и ly — место на груди, u — от спины к груди, v — от пояса (0) к плечам (1) */
const WEAVE = {
  leather: (r, i, lx, ly, u, v) => { const c = lx - 65; if (v > .05 && Math.abs(c) < 2) return (ly + (c > 0 ? 1 : 0)) % 3 === 0 ? CLOTH.wool[2] : r[0]; if (v < -.02) return r[clamp(i + (lx % 4 === 0 ? -1 : 0), 0, 4)]; return r[clamp(i + 1 - (vnoise(lx / 3, ly / 4, 3) > .68 ? 1 : 0), 0, 4)]; },
  lamel: (r, i, lx, ly) => { const row = Math.floor(ly / 3), y = ly - row * 3, x = (lx + (row & 1) * 2) % 4; if (y === 2) return x === 1 ? CLOTH.red[3] : r[0]; if (x === 0) return r[Math.max(0, i)]; return r[clamp(i + 1 + (y === 0 ? 1 : 0), 0, 4)]; },
  plate: (r, i, lx, ly, u, v) => { if (v < -.02) return ly % 3 === 0 ? r[0] : r[clamp(i + 1, 0, 4)]; if (v > .96) return r[4]; if (Math.abs(u - .12) < .09) return r[1]; if (v < .16) return CLOTH.oxide[clamp(i + 1, 0, 3)]; return r[clamp(i + 1 + (u > .22 && u < .66 && v > .3 ? 1 : 0) - (Math.floor(ly / 4) & 1 && ly % 4 === 0 ? 1 : 0), 1, 4)]; },
  fur: (r, i, lx, ly) => { const n = vnoise(lx / 1.5, ly / 2.7, 9); return r[clamp(i + (n > .58 ? 2 : 1), 1, 4)]; },
  robe: (r, i, lx, ly, u, v) => { const f = Math.sin(lx * .95 + v * 1.2); if (Math.abs(u - .14) < .1) return CLOTH.brass[v < 0 ? 2 : 3]; return r[clamp(i + 1 + (f > .75 ? 1 : f < -.6 ? -1 : 0), 0, 4)]; },
};

/* ---------- отделка: наплечники, голенища, ворот ---------- */
const TRIM = {
  cap: (r, s = 1) => (b, x, y, k) => { b.ellipse(x, y, 4 * k * s, 3.4 * k * s, r[1]); b.ellipse(x + .2, y - .8, 3.2 * k * s, 2.3 * k * s, r[2]); b.rect(x - 1.6 * k, y - 2.4 * k * s, rn(3 * k), 1, r[3]); b.set(x, y + 1, r[4]); },
  /* три пластины внахлёст */
  tiers: r => (b, x, y, k) => { for (let i = 2; i >= 0; i--) { const w = (4.2 - i * .2) * k, Y = y - 2.4 * k + i * 2.3 * k; b.ellipse(x + .2, Y + 1, w, 1.9 * k, r[0]); b.ellipse(x + .3, Y + .4, w - .5, 1.5 * k, r[2]); b.rect(x - 1.4 * k, Y - k * .8, rn(3.6 * k), 1, r[4]); } b.set(x - 2, y + 3, CLOTH.red[3]); b.set(x + 1, y + 3, CLOTH.red[3]); },
  /* кованый купол с ободом и заклёпками */
  dome: r => (b, x, y, k) => { b.ellipse(x, y + .4, 6 * k, 5 * k, r[0]); b.ellipse(x + .3, y - .2, 5.2 * k, 4.2 * k, r[2]); b.ellipse(x + 1.2, y - 1.6, 3.2 * k, 2.2 * k, r[3]); b.rect(x, y - 3.8 * k, rn(3 * k), 1, r[4]); for (let i = -4; i < 6; i++) b.set(x + i, y + 3 + (Math.abs(i) > 3 ? -1 : 0), CLOTH.oxide[i & 1 ? 2 : 1]); b.set(x - 3, y, r[4]); b.set(x + 3, y + 1, r[4]); },
  /* клок меха */
  tuft: r => (b, x, y, k) => { for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, l = (4.4 + hash2(i, 3, 5) * 2.4) * k; b.path([x + Math.cos(a) * 2, y + Math.sin(a) * 1.6, x + Math.cos(a) * l, y + Math.sin(a) * l * .8 + .8], r[1 + (Math.sin(a) < -.1 ? 2 : Math.cos(a) > 0 ? 1 : 0)], 2); } b.ellipse(x + .6, y - .6, 2.6 * k, 1.8 * k, r[3]); b.set(x + 1, y - 2, r[4]); b.set(x - 1, y - 1, r[4]); },
};
/* точка на голени: 0 — колено, 1 — щиколотка */
const shinAt = (M, E, t) => [lerp(M[0], E[0], t), lerp(M[1], E[1], t)];
const SHOE = {
  wraps: r => (b, M, E, an, far, k) => { for (let i = 0; i < 4; i++) { const [x, y] = shinAt(M, E, .18 + i * .24), c = r[far ? 1 : i & 1 ? 2 : 3]; b.line(x - 2 * k, y - .6, x + 1.8 * k, y + .6, c); } },
  fur: r => (b, M, E, an, far, k) => { const [x, y] = shinAt(M, E, .22); for (let i = -3; i <= 3; i++) { const h = 2 + hash2(i, 4, 7) * 2 | 0; for (let j = 0; j < h; j++) b.set(x + i, y - 1 + j, r[far ? 1 : i > 0 ? 3 : 2]); } if (!far) { b.set(x + 1, y - 1, r[4]); b.set(x + 2, y, r[4]); } if (Math.abs(an) < 8) for (const q of [-1, 1, 3]) b.set(E[0] + q, E[1] + rn(3 * k), CLOTH.iron[4]); },
  iron: r => (b, M, E, an, far, k) => { b.ellipse(M[0] + .8, M[1], 2.6 * k, 2.4 * k, r[far ? 0 : 1]); if (far) return; b.ellipse(M[0] + 1.2, M[1] - .4, 1.8 * k, 1.6 * k, r[3]); b.set(M[0] + 2, M[1] - 1, r[4]); const [x, y] = shinAt(M, E, .5); b.rect(x + .6, y - 2, 1, 4, r[4]); if (Math.abs(an) < 8) b.rect(E[0] + rn(1.6 * k), E[1], rn(2.4 * k), 1, r[4]); },
  cuff: r => (b, M, E, an, far, k) => { const [x, y] = shinAt(M, E, .12); b.rect(x - 2.6 * k, y - 1, rn(5.4 * k), 3, r[far ? 1 : 2]); if (!far) { b.rect(x - 2.6 * k, y - 1, rn(5.4 * k), 1, r[3]); b.set(x + 1, y + 1, CLOTH.brass[3]); } },
  wing: r => (b, M, E, an, far) => { if (far) return; const x = E[0] - 2, y = E[1] - 1; for (const [i, l] of [[0, 5], [1, 4], [2, 3]]) b.path([x, y + i, x - l, y - 3 + i * 2], r[4 - i]); },
};
/* меховой ворот */
const ruff = r => (b, q) => { for (let i = -7; i <= 7; i++) { const x = q.cx + i * .92 * q.k, y = q.cy - 1 + Math.abs(i) * .34, h = 3 + hash2(i, 5, 3) * 3; for (let j = 0; j < h; j++) b.set(x, y + j - 1, r[clamp((i > 2 ? 3 : i > -3 ? 2 : 1) + (j === 0 ? 1 : 0) - (j > h - 2 ? 1 : 0), 0, 4)]); } };

/* ---------- плащи ---------- */
/* c — узлы полотна от плеч к подолу */
const alongCape = (c, x, y) => { let best = 1e9, at = 0; for (let i = 0; i < c.length; i++) { const d = Math.hypot(x - c[i].x, y - c[i].y); if (d < best) { best = d; at = i; } } return [at / (c.length - 1), x - c[at].x]; };
const DRAPE = {
  feather: (c, k, q) => (x, y) => { const [t, s] = alongCape(c, x, y), row = Math.floor((y + (rn(s) & 1)) / 4), f = (y + (Math.abs(rn(s) + row * 2) % 4 < 2 ? 1 : 0)) % 4; if (t > .9 && hash2(x, 3, 5) > .5) return 0; return q[f === 0 ? 3 : f === 3 ? 0 : hash2(rn(s) >> 1, row, 4) > .7 ? 2 : 1]; },
  shag: (c, k, q) => (x, y) => { const [t] = alongCape(c, x, y); if (t > .9 && hash2(x, 1, 5) > .6) return 0; const n = vnoise(x / 1.6, y / 3.4, 7); return q[n > .66 ? 3 : n > .42 ? 2 : n > .24 ? 1 : 0]; },
  stripes: (c, k, q) => (x, y) => { const [t, s] = alongCape(c, x, y); if (t > .85 && hash2(x >> 1, 2, 5) > .62) return 0; const red = (Math.floor((s + 40) / 3)) & 1, n = vnoise(x / 4, y / 6, 3); return red ? CLOTH.red[n > .55 ? 2 : 1] : q[n > .62 ? 3 : n < .3 ? 1 : 2]; },
  cinder: (c, k, q) => (x, y) => { const [t, s] = alongCape(c, x, y), e = t + (hash2(x, 6, 2) - .5) * .3; if (e > 1) return 0; if (e > .82 && hash2(x, y >> 1, 3) > .5) return GLOW[e > .92 ? 2 : 1]; return q[(Math.abs(rn(s)) % 4 === 0) ? 0 : t < .3 ? 2 : 1]; },
};

/* ---------- щиты ---------- */
/* sf — насколько щит развёрнут к нам: 1 — лицом, .3 — ребром */
const GUARD = {
  buckler: (b, x, y, r, sf, c) => { const R = r * .68, w = Math.max(2, R * sf); b.ellipse(x, y, w, R, CLOTH.iron[1]); b.ellipse(x - .3, y - .3, w - .7, R - .7, CLOTH.hide[2]); b.ellipse(x, y, w - 1.6, R - 1.6, CLOTH.hide[3]); b.ellipse(x + (1 - sf) * 1.6, y, Math.max(1.6, w * .52), R * .5, CLOTH.iron[2]); b.ellipse(x + (1 - sf) * 1.6 + .4, y - .6, Math.max(1, w * .3), R * .28, CLOTH.iron[4]); },
  spike: (b, x, y, r, sf, c) => { const w = Math.max(2, r * sf), i = CLOTH.iron; b.ellipse(x, y, w, r, i[1]); b.ellipse(x - .4, y - .4, w - .7, r - .7, i[3]); b.ellipse(x, y, w - 1.6, r - 1.6, (X, Y) => { const u = (X + .5 - x) / w, v = (Y + .5 - y) / r; return Math.abs(u) < .13 || Math.abs(v) < .1 ? i[2] : Math.hypot(u, v) > .56 && Math.hypot(u, v) < .68 ? i[2] : CLOTH.red[u * .5 - v > .1 ? 2 : 1]; }); const sx = x + (1 - sf) * 2; b.ellipse(sx, y, Math.max(1.6, w * .3), r * .3, i[2]); b.poly([sx, y - 2, sx + 3 + (1 - sf) * 8, y, sx, y + 2.4], i[4]); b.set(sx, y - 1, i[4]); },
  tower: (b, x, y, r, sf, c) => { const w = Math.max(3, r * .98 * sf), h = r * 1.62, a = y - h * .82, z = y + h * .9, P = (e, q) => [x - w + e, a + 3 + e, x - w * .5, a + e, x + w * .5, a + e, x + w - e, a + 3 + e, x + w - e, y + h * .3, x + q, z - e * 1.6, x - w + e, y + h * .3], m = CLOTH.copper; b.poly(P(0, 0), m[1]); b.poly(P(1, 0), m[3]); b.poly(P(2, 0), (X, Y) => { const u = (X + .5 - x) / w; return Math.abs(u) < .12 ? m[4] : u > .1 ? CLOTH.oxide[1] : CLOTH.oxide[0]; }); for (const q of [-.42, .02, .4]) { b.rect(x - w + 1, y + h * q, rn(w * 2) - 2, 1, m[2]); b.set(x - w * .6, y + h * q, m[4]); b.set(x + w * .6, y + h * q, m[4]); } b.path([x - w * .4, y - h * .18, x, y - h * .34, x + w * .4, y - h * .18, x, y - h * .02, x - w * .4, y - h * .18], m[4]); },
  moon: (b, x, y, r, sf, c) => { const w = Math.max(2, r * sf), q = ramp('#2c3a4c #56708a #8fb0c0 #cfe6e6 #ffffff'); b.ellipse(x, y, w, r, q[0]); b.ellipse(x - .3, y - .3, w - .7, r - .7, q[3]); b.ellipse(x, y, w - 1.6, r - 1.6, (X, Y) => { const u = (X + .5 - x) / w, v = (Y + .5 - y) / r, d = Math.hypot(u, v), e = Math.hypot(u - .3, v + .1); return d < .62 && e > .5 ? q[4] : u * .7 - v > .5 ? q[2] : u * .7 - v < -.55 ? q[0] : q[1]; }); b.set(x + w * .35, y - r * .1, q[4]); },
  ember: (b, x, y, r, sf, c) => { const w = Math.max(2, r * sf), i = CLOTH.iron; b.ellipse(x, y, w, r, i[0]); b.ellipse(x - .3, y - .3, w - .7, r - .7, i[2]); b.ellipse(x, y, w - 1.8, r - 1.8, (X, Y) => { const u = (X + .5 - x) / w, v = (Y + .5 - y) / r, d = Math.hypot(u, v), n = vnoise(X / 2, Y / 2, 8); return Math.abs(((X - rn(x)) % 4 + 4) % 4) === 2 || Math.abs(((Y - rn(y)) % 4 + 4) % 4) === 2 ? i[1] : GLOW[clamp((d < .3 ? 3 : d < .55 ? 2 : 1) - (n < .35 ? 1 : 0), 0, 3)]; }); b.ellipse(x, y, Math.max(1.4, w * .24), r * .24, i[3]); b.set(x, y - 1, i[4]); },
};

/* ---------- оружие: остриём вправо, хват в точке px, py ---------- */
{
  const w = PAL.wood, s = ramp('#4b5355 #7f898a #b9c0b6 #eef0e2'), br = CLOTH.brass, ir = CLOTH.iron, cu = CLOTH.copper;
  const haft = (b, x0, x1, y, t = 1) => { b.rect(x0, y, x1 - x0, 1, w[5]); b.rect(x0, y + 1, x1 - x0, t, w[2]); };
  /* парный топорик */
  { const b = new Buf(26, 16); haft(b, 0, 21, 5); for (let i = 0; i < 3; i++) b.rect(2 + i * 3, 5, 1, 2, w[6]); b.poly([15, 6, 20, 6, 21, 9, 24, 11, 22, 14, 17, 15, 12, 13, 11, 10, 14, 9], (x, y) => y > 13 || x < 12 && y > 9 || x > 22 ? s[3] : y > 11 ? s[2] : y < 8 ? s[0] : s[1]); b.rect(15, 3, 5, 4, s[1]); b.rect(15, 3, 5, 1, s[2]); b.set(17, 9, br[3]); WEAPON.hatchet = { b, px: 4, py: 6, len: 20, hw: 7 }; }
  /* двуручный меч */
  { const L = 42, b = new Buf(L + 16, 13); b.rect(0, 4, 3, 5, br[2]); b.rect(0, 4, 3, 1, br[4]); b.rect(3, 5, 9, 3, w[2]); for (let i = 0; i < 5; i++) b.rect(3 + i * 2, 5, 1, 3, w[5]); b.rect(12, 0, 2, 13, br[2]); b.rect(12, 0, 1, 13, br[3]); b.rect(11, 0, 3, 2, br[3]); b.rect(11, 11, 3, 2, br[1]); for (let i = 0; i < L; i++) { const x = 14 + i, e = L - i, h = e > 7 ? 2 : e > 4 ? 1.4 : e > 1 ? .8 : 0; for (let y = Math.round(6 - h); y <= Math.round(6 + h); y++) b.set(x, y, y < 6 ? s[3] : y === 6 ? (i < L * .72 ? s[0] : s[2]) : y > 6 + h - 1 ? s[2] : s[1]); } WEAPON.great = { b, px: 8, py: 6.5, len: L + 7, hw: 2.5 }; }
  /* двергский молот */
  { const b = new Buf(50, 26); haft(b, 0, 34, 12, 2); for (let i = 0; i < 5; i++) b.rect(3 + i * 3, 12, 1, 3, w[6]); b.rect(0, 11, 2, 5, cu[2]); const g = HUE.carve; b.rect(33, 3, 14, 20, ir[1]); b.rect(33, 3, 14, 20, (x, y) => y < 5 ? ir[4] : y > 20 ? ir[1] : x > 44 ? ir[3] : x < 35 ? ir[1] : ir[2]); b.rect(33, 7, 14, 2, cu[3]); b.rect(33, 7, 14, 1, cu[4]); b.rect(33, 17, 14, 2, cu[3]); b.rect(33, 18, 14, 1, cu[1]); b.path([37, 11, 40, 10, 43, 13, 40, 15, 37, 13], GLOW[2]); b.set(40, 12, GLOW[3]); WEAPON.maul = { b, px: 8, py: 13.5, len: 39, hw: 10, hb: 10 }; }
  /* скрамасакс */
  { const b = new Buf(26, 8); b.rect(0, 2, 2, 4, br[2]); b.rect(1, 3, 7, 2, CLOTH.wool[3]); b.rect(1, 4, 7, 1, CLOTH.wool[1]); b.rect(4, 3, 1, 2, br[3]); b.rect(8, 2, 1, 4, br[3]); for (let i = 0; i < 16; i++) { const x = 9 + i, top = i > 10 ? 2 + (i - 10) * .6 : 2; for (let y = Math.round(top); y < 6; y++) b.set(x, y, y === Math.round(top) ? s[0] : y === 5 ? s[3] : s[2]); } b.rect(11, 3, 6, 1, br[2]); WEAPON.seax = { b, px: 5, py: 4, len: 19, hw: 2 }; }
  /* глефа */
  { const b = new Buf(72, 17); haft(b, 0, 52, 8, 1); for (let i = 0; i < 4; i++) b.rect(14 + i * 3, 8, 1, 2, w[6]); b.rect(0, 7, 3, 4, ir[3]); b.rect(48, 6, 5, 6, br[2]); b.rect(48, 6, 5, 1, br[4]); b.poly([52, 7, 58, 5, 66, 3, 71, 0, 70, 6, 65, 12, 58, 14, 53, 12], (x, y) => { const t = (x - 52) / 19, low = 12.6 - Math.max(0, t - .3) * 14; return y > low - 1.4 + Math.sin(t * 3) * 1.4 ? s[3] : y < 8 - t * 5 ? s[0] : s[1]; }); b.path([54, 9, 60, 8, 66, 5], s[2]); b.poly([53, 7, 51, 2, 55, 5], s[2]); b.path([49, 12, 47, 16], CLOTH.red[3], 2); b.path([50, 12, 50, 16], CLOTH.red[2]); WEAPON.glaive = { b, px: 17, py: 9, len: 53, hw: 5 }; }
  /* гарпун: зубцы и смотанный линь */
  { const b = new Buf(68, 13); haft(b, 0, 53, 6, 1); b.rect(50, 5, 4, 4, ir[2]); b.poly([53, 7, 60, 5, 68, 6.6, 68, 7.6, 60, 9], (x, y) => y < 7 ? s[3] : s[1]); b.path([62, 5, 57, 1], s[2]); b.path([61, 5, 57, 2], s[0]); b.path([62, 9, 57, 12], s[1]); b.path([58, 8, 54, 11], s[0]); for (let i = 0; i < 6; i++) { b.rect(22 + i * 2, 4, 1, 6, CLOTH.wool[3]); b.rect(23 + i * 2, 4, 1, 6, CLOTH.wool[1]); } b.path([34, 9, 38, 11, 43, 9, 48, 8], CLOTH.wool[2]); WEAPON.harpoon = { b, px: 17, py: 7, len: 50, hw: 2 }; }
  /* сердце великана: глыба с горящей трещиной на древке */
  { const b = new Buf(52, 28), g = HUE.rock; haft(b, 0, 34, 13, 2); for (let i = 0; i < 6; i++) b.rect(2 + i * 3, 13, 1, 3, CLOTH.wool[2]); b.poly([31, 8, 35, 2, 43, 1, 50, 6, 51, 14, 48, 23, 41, 27, 33, 23, 30, 16], g[3]); b.poly([35, 2, 43, 1, 50, 6, 44, 10, 36, 9], g[5]); b.poly([50, 6, 51, 14, 48, 23, 44, 18, 44, 10], g[4]); b.poly([31, 8, 36, 9, 34, 17, 30, 16], g[2]); b.path([36, 2, 43, 1, 49, 5], g[7]); b.path([36, 13, 39, 15, 38, 18, 42, 21, 41, 25], GLOW[1], 2); b.path([36, 13, 39, 15, 38, 18, 42, 21], GLOW[2]); b.ellipse(40, 14, 3.4, 3, GLOW[2]); b.ellipse(40.4, 13.6, 2, 1.7, GLOW[3]); WEAPON.heart = { b, px: 8, py: 14.5, len: 42, hw: 12 }; }
  /* меч Сурта: чёрный эфес, лезвие в огне */
  { const L = 40, b = new Buf(L + 17, 19), e = ramp('#1a0e0b #3a1d14 #6b3a24 #a8642e'); b.rect(0, 7, 3, 5, e[1]); b.rect(0, 7, 3, 1, e[3]); b.rect(3, 8, 9, 3, e[0]); for (let i = 0; i < 5; i++) b.rect(3 + i * 2, 8, 1, 3, e[2]); b.poly([11, 3, 14, 5, 15, 9, 14, 14, 11, 16, 12, 9], e[1]); b.path([11, 3, 13, 6, 13, 13, 11, 16], e[3]); b.ellipse(13.5, 9.5, 1.7, 1.7, GLOW[3]);
    for (let i = 0; i < L; i++) { const x = 15 + i, k = 1 - i / L, h = (5.4 + Math.sin(i * .75) * 1.3 + Math.sin(i * .31 + 1) * 1.1) * Math.min(1, k * 2.4) * (i < 3 ? .7 : 1); for (let y = Math.round(9.5 - h); y <= Math.round(9.5 + h * .82); y++) { const v = Math.abs(y - 9.5) / (h + .3); b.set(x, y, v < .22 && k > .16 ? hex('#fff6d2') : v < .48 ? GLOW[3] : v < .78 ? GLOW[2] : GLOW[1]); } } WEAPON.surt = { b, px: 8, py: 9.5, len: L + 7, hw: 4 }; }
  /* серп Ран: крюк в жемчуге */
  { const b = new Buf(40, 26), q = ramp('#1d4644 #3f7a72 #86bda2 #dff2e0'); b.rect(0, 17, 13, 2, CLOTH.wool[2]); for (let i = 0; i < 6; i++) b.rect(1 + i * 2, 17, 1, 2, q[1]); b.rect(0, 16, 2, 4, br[3]); b.rect(12, 15, 3, 6, br[2]); b.rect(12, 15, 3, 1, br[4]); b.ellipse(13.5, 18, 1.6, 1.6, q[3]);
    for (let y = 0; y < 26; y++) for (let x = 13; x < 40; x++) { const o = Math.hypot((x + .5 - 24) / 14.5, (y + .5 - 13) / 12.4), n = Math.hypot((x + .5 - 21) / 13.4, (y + .5 - 15) / 11); if (o > 1 || n < 1 || x < 17 && y < 12 || y > 19) continue; b.set(x, y, o > .92 ? q[3] : n < 1.1 ? q[0] : o > .82 ? q[2] : q[1]); } b.poly([14, 16, 22, 16, 30, 19, 33, 21, 24, 20, 14, 20], q[1]); b.path([14, 16, 23, 16, 30, 18], q[2]); WEAPON.hook = { b, px: 6, py: 18, len: 30, hw: 9 }; }
}
Object.assign(GRIP, { great: [-6.5, -3, -5], surt: [-6.5, -3, -5], maul: [-6.5, 10, -6], glaive: [-9, 16, 13], harpoon: [-9, 14, 11], heart: [-6.5, 9, -6] });
Object.assign(TRAIL, { hatchet: TRAIL.axe, great: TRAIL.sword, maul: TRAIL.stone, seax: TRAIL.sword, glaive: TRAIL.spear, harpoon: TRAIL.spear, heart: TRAIL.fire, hook: [[214, 250, 232], [90, 158, 146]], surt: TRAIL.fire });

/* ---------- каталог ----------
   look — что меняется на герое, what — свойство, wt — вес, def — защита, at и how — где и как достать */
const WEAR = {
  head: {
    wander: { name: 'Шлем странника', what: 'Простой надёжный шлем, без особых свойств.', wt: 2, def: 4, at: 'start', how: '', look: { head: 'hero', headY: 4 } },
    wolf: { name: 'Волчья голова', what: 'После кувырка в последний миг следующий удар в полтора раза сильнее.', wt: 1, def: 3, at: 'road', how: 'Уна шьёт из шкур варгов', look: { head: 'wolf', headY: 4, headX: 0, plume: null } },
    great: { name: 'Глухой шлем', what: 'Крепче всех, но силы возвращаются медленнее.', wt: 4, def: 8, at: 'road', how: 'в сундуке', look: { head: 'great', headY: 4, plume: ramp('#6b1012 #a81c1a #dc4030') } },
    raven: { name: 'Капюшон ворона', what: 'Спящие не слышат шагов, а удар врасплох ещё сильнее.', wt: 1, def: 2, at: 'road', how: 'в тайнике', look: { head: 'raven', headY: 4, headX: -1, plume: null } },
    horn: { name: 'Рогатый шлем', what: 'Удар с разбега сбивает с ног.', wt: 3, def: 5, at: 'pass', how: 'с ледяных драугров', look: { head: 'horn', headY: 4, plume: null } },
    spect: { name: 'Шлем с бармицей', what: 'Стрелы и гарпуны ранят вдвое слабее.', wt: 2, def: 5, at: 'coast', how: 'с рулевого без лица', look: { head: 'spect', headY: 4, plume: ramp('#8c7e62 #ddd0a9 #f3ead0') } },
    mask: { name: 'Двергская личина', what: 'Огонь и жар почти не ранят.', wt: 3, def: 6, at: 'forge', how: 'с двергов-латников', look: { head: 'mask', headY: 4, plume: null } },
    crown: { name: 'Венец кургана', what: 'Каждый убитый враг возвращает здоровье, зато рог лечит вдвое слабее.', wt: 2, def: 4, at: 'road', how: 'в кургане', look: { head: 'crown', headY: 4, plume: null } },
  },
  body: {
    mail: { name: 'Кольчуга странника', what: 'Держит удар и не мешает кувыркаться.', wt: 4, def: 10, at: 'start', how: '', look: {} },
    scout: { name: 'Куртка следопыта', what: 'Силы возвращаются почти в полтора раза быстрее.', wt: 2, def: 6, at: 'road', how: 'в сундуке', look: { torso: { r: CLOTH.hide, weave: WEAVE.leather }, sleeve: ramp('#2b2e1a #484c2b #676b40'), cuff: ramp('#24150c #4d3119 #7a552e'), legs: ramp('#26241b #3c3a2a #57543c'), belt: [CLOTH.hide[0], CLOTH.brass[3]], collar: ramp('#2b2e1a #484c2b #676b40'), pauldron: ramp('#432a18 #6b4728 #94683c'), hem: 4.6, strap: 1 } },
    lamel: { name: 'Пластинчатый доспех', what: 'Раз в полминуты гасит один удар целиком.', wt: 5, def: 13, at: 'coast', how: 'в трюме корабля', look: { torso: { r: CLOTH.iron, weave: WEAVE.lamel }, sleeve: ramp('#3a0f0c #64201a #8c3527'), cuff: ramp('#1b1e20 #5b6466 #a9b0a8'), legs: ramp('#231a1a #3b2a28 #57403a'), belt: [CLOTH.red[1], CLOTH.brass[3]], collar: ramp('#521713 #842720 #b5402f'), fx: { shoulder: TRIM.tiers(CLOTH.iron) }, hem: 5.4 } },
    plate: { name: 'Двергские латы', what: 'Удары врагов не сбивают твой замах.', wt: 8, def: 20, at: 'forge', how: 'Орм собирает из двергской меди', look: { torso: { r: CLOTH.copper, weave: WEAVE.plate }, sleeve: ramp('#173630 #2b5a50 #4f917c'), cuff: ramp('#552716 #a85c2a #f0b468'), legs: ramp('#1b1e20 #2f3537 #4c5455'), belt: [CLOTH.iron[0], CLOTH.brass[4]], collar: ramp('#552716 #8f4a23 #c87a38'), fx: { shoulder: TRIM.dome(CLOTH.copper) }, w: 7, hem: 4.4 } },
    bear: { name: 'Медвежья шкура', what: 'Чем меньше здоровья, тем сильнее удары.', wt: 4, def: 9, at: 'pass', how: 'в логове тролля', look: { torso: { r: CLOTH.bear, weave: WEAVE.fur }, sleeve: skinMan, cuff: ramp('#24150c #6b4728 #94683c'), legs: ramp('#2b2018 #443424 #5d4a33'), belt: [CLOTH.hide[0], CLOTH.wool[3]], collar: null, fx: { shoulder: TRIM.tuft(CLOTH.bear), chest: ruff(CLOTH.bear) }, hem: 5 } },
    rune: { name: 'Рубаха рунного мастера', what: 'Отбитый удар немного лечит и толкает волной всех вокруг.', wt: 1, def: 5, at: 'road', how: 'Эйнар даёт за прочитанные рунные камни', look: { torso: { r: CLOTH.rune, weave: WEAVE.robe }, sleeve: ramp('#1d2038 #2f3558 #4a5280'), cuff: ramp('#6b4a1e #a5782e #f3dc94'), legs: ramp('#1a1b22 #2b2d38 #42455a'), belt: [CLOTH.red[1], CLOTH.brass[3]], collar: ramp('#6b4a1e #a5782e #d9b35c'), pauldron: ramp('#1d2038 #2f3558 #7780ac'), hem: 7.4 } },
  },
  feet: {
    road: { name: 'Дорожные сапоги', what: 'Удобные сапоги, без особых свойств.', wt: 1, def: 2, at: 'start', how: '', look: {} },
    scout: { name: 'Сапоги следопыта', what: 'Бег на четверть быстрее, и враги замечают тебя позже.', wt: 1, def: 2, at: 'road', how: 'в сундуке', look: { boots: ramp('#1f2114 #40442a #676b40'), bootTop: .2, fx: { boot: SHOE.wraps(CLOTH.wool) } } },
    iron: { name: 'Кованые сапоги', what: 'Удар в падении бьёт волной по земле.', wt: 3, def: 5, at: 'road', how: 'куёт Орм', look: { boots: ramp('#1b1e20 #4a5254 #8c9694'), bootTop: .04, fx: { boot: SHOE.iron(CLOTH.iron) } } },
    falcon: { name: 'Соколиные сапоги', what: 'Второй прыжок в воздухе. Открывает тайники, до которых раньше было не достать.', wt: 1, def: 1, at: 'pass', how: 'в гнезде на вершине', look: { boots: ramp('#432a18 #94683c #d0a56a'), bootTop: .3, fx: { boot: SHOE.wing(CLOTH.wool) } } },
    ice: { name: 'Ледоступы', what: 'Не скользят на льду и не вязнут в снегу.', wt: 2, def: 3, at: 'pass', how: 'Уна шьёт из меха и железа', look: { boots: ramp('#24150c #4d3119 #7a552e'), bootTop: .3, fx: { boot: SHOE.fur(CLOTH.wool) } } },
    miner: { name: 'Сапоги горняка', what: 'Можно идти по раскалённым углям.', wt: 2, def: 3, at: 'forge', how: 'в сундуке', look: { boots: ramp('#17110f #33251f #5a4236'), bootTop: .12, fx: { boot: SHOE.cuff(CLOTH.copper) } } },
  },
  cape: {
    wander: { name: 'Плащ странника', what: 'Простой плащ, без особых свойств.', wt: 1, def: 1, at: 'start', how: '', look: {} },
    raven: { name: 'Вороний плащ', what: 'Раскрывается в прыжке: планируешь и перелетаешь широкие пропасти.', wt: 1, def: 1, at: 'coast', how: 'на мачте корабля', look: { cape: CLOTH.raven, capeW: 8.4, fx: { cape: DRAPE.feather } } },
    fur: { name: 'Меховой плащ', what: 'Клыки и когти вязнут в меху: звери ранят на треть слабее.', wt: 2, def: 3, at: 'road', how: 'Уна шьёт из шкур варгов', look: { cape: CLOTH.bear, capeW: 8.6, fx: { cape: DRAPE.shag } } },
    sail: { name: 'Парус Нагльфара', what: 'Вода и встречный ветер не замедляют.', wt: 1, def: 1, at: 'coast', how: 'Уна шьёт из найденного паруса', look: { cape: CLOTH.sail, capeW: 8.2, fx: { cape: DRAPE.stripes } } },
    ash: { name: 'Плащ пепла', what: 'Кувырок оставляет за собой огненный след.', wt: 1, def: 2, at: 'root', how: 'в сундуке', look: { cape: CLOTH.ash, capeW: 7.6, fx: { cape: DRAPE.cinder } } },
  },
  shield: {
    round: { name: 'Круглый щит', what: 'Держит удар и отбивает его. Середина во всём.', wt: 3, def: 0, at: 'start', how: '', look: {} },
    buckler: { name: 'Кулачный щит', what: 'Отбить удар намного проще, но в глухой защите быстро устаёшь.', wt: 1, def: 0, at: 'road', how: 'в сундуке', look: { shield: { r: 8.6, art: GUARD.buckler } } },
    spike: { name: 'Щит с шипом', what: 'Ранит каждого, кто бьёт в щит.', wt: 4, def: 0, at: 'road', how: 'куёт Орм', look: { shield: { r: 8.8, art: GUARD.spike } } },
    tower: { name: 'Башенный щит', what: 'Держит даже удары великанов, но очень тяжёлый.', wt: 7, def: 0, at: 'forge', how: 'с двергов-латников', look: { shield: { r: 9.4, art: GUARD.tower } } },
    moon: { name: 'Лунный щит', what: 'Стрелы летят обратно, даже если просто закрыться щитом.', wt: 3, def: 0, at: 'coast', how: 'в тайнике, открытом в отлив', look: { shield: { r: 8.8, art: GUARD.moon } } },
    ember: { name: 'Щит-жаровня', what: 'Отбитый удар поджигает врага.', wt: 5, def: 0, at: 'root', how: 'с пепельных хускарлов', look: { shield: { r: 8.8, art: GUARD.ember } } },
  },
};
/* новое оружие: kin — чьи приёмы пока берёт, pips — урон, длина, скорость */
const NEWARMS = {
  hatchet: { name: 'Парные топорики', what: 'Самые быстрые серии с двух рук, но без щита.', kin: 'sword', off: 'hatchet', hold: { idle: { ax: 7, ay: 11, ab: 5, wa: -24, bx: 12, by: 4, bb: 3, oa: -84 }, run: { ax: -6, ay: 8, ab: 5, wa: -150, bx: 7, by: 7, oa: -118 }, block: { ax: 9, ay: 3, ab: 6, wa: -58, bx: 13, by: 1, oa: -122 } }, pips: [2, 2, 5], wt: 3, at: 'road', how: 'в сундуке' },
  great: { name: 'Двуручный меч ярла', what: 'Широкие дуги задевают всех вокруг.', kin: 'axe', pips: [4, 5, 2], wt: 6, at: 'road', how: 'за победу над Торгримом' },
  seax: { name: 'Скрамасакс', what: 'Длинный нож. Быстрее меча, а удар в спину втрое сильнее.', kin: 'sword', pips: [2, 1, 5], wt: 1, at: 'road', how: 'на берегу Мёртвого озера' },
  heart: { name: 'Сердце Хрунгнира', what: 'Молот из сердца великана. Каждый третий удар пускает волну по земле.', kin: 'axe', pips: [5, 3, 1], wt: 7, at: 'road', how: 'за победу над Хрунгниром' },
  flail: { name: 'Кистень надсмотрщика', what: 'Перехлёстывает через поднятый щит.', kin: 'sword', pips: [3, 3, 3], wt: 4, at: 'forge', how: 'с надсмотрщика' },
  maul: { name: 'Молот Брокка', what: 'Долгий замах, зато валит с ног почти любого.', kin: 'axe', pips: [5, 3, 1], wt: 8, at: 'forge', how: 'за победу над Брокком' },
  harpoon: { name: 'Гарпун китобоя', what: 'Бросок на верёвке: лёгкого врага тянет к тебе, а тебя тянет к уступу.', kin: 'spear', pips: [3, 5, 3], wt: 4, at: 'coast', how: 'с гарпунщиков' },
  hook: { name: 'Серп Ран', what: 'Цепляет край щита и открывает врага для удара.', kin: 'sword', pips: [3, 3, 4], wt: 3, at: 'coast', how: 'за победу над Ран' },
  glaive: { name: 'Глефа охотника', what: 'Длинные размахи держат стаю на расстоянии.', kin: 'spear', pips: [4, 5, 3], wt: 5, at: 'pass', how: 'в сундуке' },
  bow: { name: 'Лук Скади', what: 'Бьёт издалека. Полностью натянутый пробивает двоих.', kin: 'bow', pips: [3, 5, 2], wt: 2, at: 'pass', how: 'за победу над Скади' },
  surt: { name: 'Меч Сурта', what: 'Горит сам. Сильный удар сжигает всё перед тобой.', kin: 'axe', pips: [5, 4, 2], wt: 6, at: 'root', how: 'за победу над Суртом' },
};
/* лук: левая рука держит дугу, правая тянет тетиву; щит за спиной */
const BOWKIN = { back: true, hold: { idle: { ln: 1, hdx: 1, bx: 10, by: 7, bb: 3, ax: 3, ay: 11, ab: 3, wa: 24 }, run: { ax: -1, ay: 11, ab: 3, bx: 9, by: 9, wa: 46 }, block: {} },
  pull: (p, s, t) => { p.draw = s === 'atk1' ? smooth((t * 1.35 - .25) / .5) : 0; },
  mv: { ...SWORD, atk1: { anim: 'aDraw', rate: 1.35, from: 9, to: 9, reach: 0, chain: .82, roll: .3, dash: [9, 9, 0], next: 'atk2' }, atk2: { anim: 'aLoose', from: 9, to: 9, reach: 0, chain: .46, roll: .3, dash: [9, 9, 0], next: 'atk1' } } };
/* новое оружие берёт приёмы родича */
for (const k in NEWARMS) { const a = NEWARMS[k], q = a.kin === 'bow' ? BOWKIN : ARMS[a.kin]; ARMS[k] = { ...q, ...a, look: k, back: a.kin === 'bow' || !!a.off }; }
for (const [k, w] of Object.entries({ sword: 3, spear: 3, axe: 5, brand: 3 })) Object.assign(ARMS[k], { wt: w, at: k === 'sword' ? 'start' : 'have' });
/* облик героя в этих вещах */
function dressed(o, base = LOOK.hero) {
  const L = { ...base, fx: {} };
  for (const s of ['body', 'feet', 'cape', 'shield', 'head']) { const it = WEAR[s][o[s]]; if (it) { const { fx, ...r } = it.look; Object.assign(L, r); if (fx) Object.assign(L.fx, fx); } }
  if (o.arm) { L.weapon = ARMS[o.arm].look; L.off = ARMS[o.arm].off || null; if (L.weapon === 'flail' && typeof heroChain !== 'undefined') { L.fx.blade = heroChain; L.chain = { n: 4, k: .9 }; } ARMS[o.arm].gear?.(L); } return L;
}

/* плащ виден и в покое: полотно отходит от спины и шире книзу */
const MANTLE = { ...CAPE, rest: [34, 27, 20, 13, 7] };

/* ---------- комплекты ---------- */
const SETS = {
  wander: { name: 'Странник', gear: { head: 'wander', body: 'mail', feet: 'road', cape: 'wander', shield: 'round', arm: 'sword' } },
  scout: { name: 'Следопыт', gear: { head: 'wolf', body: 'scout', feet: 'scout', cape: 'fur', shield: 'buckler', arm: 'hatchet' } },
  dwarf: { name: 'Дверг', gear: { head: 'mask', body: 'plate', feet: 'miner', cape: 'fur', shield: 'tower', arm: 'maul' } },
  sailor: { name: 'Мореход', gear: { head: 'spect', body: 'lamel', feet: 'iron', cape: 'sail', shield: 'moon', arm: 'harpoon' } },
  hunter: { name: 'Зимний охотник', gear: { head: 'horn', body: 'bear', feet: 'ice', cape: 'fur', shield: 'spike', arm: 'glaive' } },
  raven: { name: 'Ворон', gear: { head: 'raven', body: 'rune', feet: 'falcon', cape: 'raven', shield: 'moon', arm: 'seax' } },
  king: { name: 'Хозяин кургана', gear: { head: 'crown', body: 'lamel', feet: 'iron', cape: 'ash', shield: 'ember', arm: 'heart' } },
};
