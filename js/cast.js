'use strict';
/* Враги в одном стиле с героем: та же кукла и тот же скелет, те же пропорции и такие же глаза.
   Здесь только облик — головы, одежда, оружие, пряди. Движения лежат в acts.js. */

const headArt = (name, rows, pal, mouth) => { _heads[name] = Buf.art(rows, { ...HEADPAL, ...pal }); if (mouth) MOUTH[name] = mouth; };
/* мёртвая плоть, кость, волосы, ржавое железо */
const DEAD = { 5: hex('#26332f'), 6: hex('#4a6157'), 7: hex('#76917f'), 8: hex('#a2b897'), 9: hex('#cbd6b6'), t: hex('#e6e0c2'), T: hex('#a89f7c') };
const RUSTY = { a: hex('#34130b'), A: hex('#75301a'), e: hex('#b4572c') };
const EYE_DEAD = hex('#dffbff'); LIT.add(EYE_DEAD);
const PALE = { a: hex('#4c4a3e'), A: hex('#86836c'), e: hex('#b9b594'), E: hex('#ddd9ba') }, FLESH = { ...DEAD, w: EYE_DEAD }, JAW = [13, 4, 11];
/* лысеющий, с длинными прядями на затылке */
headArt('draugr', [
  '....66778.....',
  '..A67778888...',
  '.aAA6777888A..',
  'aAAAA677788Ae.',
  'aAAA6677788888',
  'aAA66777777888',
  'aAA6kkkk6kkkk7',
  'aAA5kwwk6kwwk7',
  'aAA6kwwk6kwwk7',
  'aAAA667766k88.',
  'aAAA566777kk7.',
  'aAA5tttttttt..',
  'aAA5tktktktk..',
  '.aA56tTtTtT6..',
  '..a..667776...',
], { ...FLESH, ...PALE }, JAW);
/* седая грива */
headArt('draugrMane', [
  '....AAeeE.....',
  '..aAAAeeeEE...',
  '.aAAAeAeeeEE..',
  'aAAAeAAAeeeEe.',
  'aAAAA778AAeee.',
  'aAAA66777888e.',
  'aAA6kkkk6kkkk7',
  'aAA5kwwk6kwwk7',
  'aAA6kwwk6kwwk7',
  'aAAA667766k88.',
  'aAAA566777kk7.',
  'aAA5tttttttt..',
  'aAA5tktktktk..',
  '.aA56tTtTtT6..',
  '..a..667776...',
], { ...FLESH, ...PALE }, JAW);
/* с обручем дружинника */
headArt('draugrBand', [
  '.....eeE......',
  '..aAAeeeEE....',
  '.aAAAAeeeeE...',
  'aAAAAAAeeeeE..',
  'aA333333444444',
  'aA111112222223',
  'aAA6kkkk6kkkk7',
  'aAA5kwwk6kwwk7',
  'aAA6kwwk6kwwk7',
  'aAAA667766k88.',
  'aAAA566777kk7.',
  'aAA5tttttttt..',
  'aAA5tktktktk..',
  '.aA56tTtTtT6..',
  '..a..667776...',
], { ...FLESH, a: hex('#1d1a17'), A: hex('#3f3830'), e: hex('#62584a'), E: hex('#857a66'), 1: hex('#3a2a1a'), 2: hex('#5d4526'), 3: hex('#8a6a35'), 4: hex('#b9954f') }, JAW);
/* старик с бородой */
headArt('draugrOld', [
  '....66778.....',
  '..A67778888...',
  '.aAA6777888A..',
  'aAAAA677788Ae.',
  'aAAA6677788888',
  'aAA66777777888',
  'aAA6kkkk6kkkk7',
  'aAA5kwwk6kwwk7',
  'aAA6kwwk6kwwk7',
  'aAAA667766k88.',
  'aAAAeeeeAeee..',
  '.aAAeeeeeeeE..',
  '.aAAeekkkkeE..',
  '..aAAeeeeeE...',
  '...aAAeeeE....',
], { ...FLESH, ...PALE }, [13, 6, 9]);
headArt('draugrRed', [
  '...aAAAeee....',
  '..aAAAAeeeee..',
  '.aAAAAAAeeeee.',
  'aAAAA7777788e.',
  'aAAA6777788888',
  'aAAA6677777888',
  'aAA5kkkk6kkkk7',
  'aAA5kwwk6kwwk7',
  'aAA6kwwk6kwwk7',
  'aAAA667766k88.',
  'aAAAAA77Akk7..',
  '.aAAAAAAAAAe..',
  '.aAAAkkkkkAe..',
  '..aAAAAAAAe...',
  '...aaAAAAe....',
], { ...DEAD, ...RUSTY, w: EYE_DEAD }, [13, 5, 9]);
headArt('draugrHelm', [
  '......3.......',
  '.....eeg......',
  '....deefg.....',
  '...ddee3fg....',
  '..ddeee3ffg...',
  '..ddeee3fffg..',
  '.dddeee3ffffg.',
  '.1223333334444',
  '.ddkkkk3kkkkg.',
  '.ddkwwk3kwwkg.',
  '.iikwwk3kwwkI.',
  '.iIi677d66k8..',
  '.IiI5677kk7...',
  '.iIi5tttttttt.',
  '.IiI5tktktktk.',
  '..i..6tTtTtT..',
  '.....667776...',
], { ...DEAD, w: EYE_DEAD, d: hex('#3a4144'), e: hex('#667073'), f: hex('#98a29d'), g: hex('#cfd5c8'), 1: hex('#4a2812'), 2: hex('#7d481f'), 3: hex('#ad6d30'), 4: hex('#d69a50'), i: hex('#2b3134'), I: hex('#59636a') }, [15, 5, 12]);
headArt('hood', [
  '.....UUv......',
  '...uUUUvvv....',
  '..uUUUUUvvvv..',
  '.uUUUUUUUvvvv.',
  '.uUUUUkkkkUvv.',
  'uUUUUkkkkkkkUv',
  'uUUUkkkkkkkkkU',
  'uUUUkkwwkkkwwk',
  'uuUUkkwwkkkwwk',
  'uuUUk5667k677k',
  '.uuUk5667kk67.',
  '.uuUUrRRRRRRr.',
  '..uuUrrRRRRr..',
  '...uuUUUUvv...',
  '....uuuUUv....',
], { ...DEAD, w: EYE_DEAD, u: hex('#263116'), U: hex('#465a24'), v: hex('#6f8636'), r: hex('#4a1a12'), R: hex('#86301d') });
headArt('huscarl', [
  't..................t',
  'tt................tt',
  '.tt......44......tH.',
  '.Ttt...deef3g...ttH.',
  '..Tttddee3ffggtttH..',
  '...Ttddeee3ffggtH..',
  '....ddeee3fffgg.....',
  '....ddeee3ffffg.....',
  '...12333333344444...',
  '....d3kkkk3kkkk4....',
  '....d3kwwk3kwwk4....',
  '....d3kwwk3kwwk4....',
  '....dd3333d3334.....',
  '....i6aA78kk8Ei.....',
  '....iaAAEEAEEEi.....',
  '....iaAAAkkkkAE.....',
  '....iaAAAAAAAAE.....',
  '.....aaAAAAAAE......',
  '......aaAAAAE.......',
], { ...DEAD, w: EYE_DEAD, T: hex('#8d8258'), t: hex('#dcd4ac'), H: hex('#6d6342'), d: hex('#30383c'), e: hex('#5d686b'), f: hex('#94a09b'), g: hex('#cdd4c8'), 1: hex('#54371a'), 2: hex('#85602a'), 3: hex('#bd9142'), 4: hex('#ecca78'), i: hex('#23282b'), a: hex('#5d4c2a'), A: hex('#a38a50'), E: hex('#d9c48a') }, [16, 9, 12]);

/* ---------- оружие ---------- */
{ /* бородатый топор: короткое древко, лезвие оттянуто вниз */
  const w = PAL.wood, st = ramp('#4a5250 #7c847f #b9c0b2 #ebeedd'), b = new Buf(30, 18); b.rect(0, 4, 24, 1, w[5]); b.rect(0, 5, 24, 1, w[3]); b.rect(0, 6, 24, 1, w[1]); for (let i = 0; i < 3; i++) b.rect(3 + i * 3, 4, 1, 3, w[6]);
  b.rect(18, 2, 5, 6, st[1]); b.rect(18, 2, 5, 1, st[2]); b.poly([18.4, 7, 22.6, 7, 23, 9.6, 24.6, 11.4, 27, 12.4, 26.4, 14, 23.6, 15.8, 19.6, 16.8, 15.4, 16.6, 12.4, 15, 12.6, 13.6, 15.6, 12.8, 17.6, 10.6], (x, y) => { const e = 16.6 - Math.pow(Math.abs(x - 19) / 8.4, 2.2) * 3.4 - y; return e < 1.1 ? st[3] : e < 2.4 ? st[2] : y < 9 || x > 22.4 ? st[0] : st[1]; });
  WEAPON.skegg = { b, px: 5, py: 5.5, len: 20, hw: 8 }; GRIP.skegg = [-3, 9, 6]; TRAIL.skegg = TRAIL.axe;
}

/* ---------- пряди и лоскуты ---------- */
/* at — к чему пришито: голова (от её середины), грудь или пояс; rest — углы в покое: 0 вниз, 90 назад */
const tress = (x, y, len, c, o = {}) => ({ at: 'head', x, y, len, c, w: [1.9, .6], rest: [26, 12, 4], z: 'back', ...o });
const strip = (x, y, len, c, o = {}) => ({ at: 'hip', x, y, len, c, w: [1.7, 1.3], rest: [8, 5, 3], z: 'front', air: .5, bend: .5, lo: -.6, hi: 1.3, ...o });
const TRESS = { pale: ramp('#4c4a3e #86836c #b9b594'), dark: ramp('#1d1a17 #3f3830 #62584a'), rust: ramp('#34130b #75301a #b4572c'), tar: ramp('#0f0f12 #26262c #474851'), straw: ramp('#5d4c2a #a38a50 #d9c48a'), sash: ramp('#35100f #6a2220 #94392c'), hemp: ramp('#3a3122 #6b5b3e #94835c'), blue: ramp('#141d30 #263a58 #456184') };
/* волосы до лопаток: затылок, прядь за ухом */
const mane = (c, o = {}) => [tress(-4.6, 1, 3.7, c, { w: [2.5, .9], ...o }), tress(-5, 4, 3.2, c, { rest: [14, 6, 0], w: [2.2, .8], ...o }), tress(-2.6, 6, 2.5, c, { rest: [4, 0, -3], w: [1.7, .6], z: 'mid', ...o })];
/* борода клином: качается вместе с челюстью */
const beard = (x, len, c, o = {}) => tress(x, 7, len, c, { rest: [2, -2], w: [2.1, .7], z: 'front', lo: -.5, hi: .8, ...o });

/* ---------- одежда мертвецов ---------- */
/* рубаха истлела: складки, прорехи, а в прорехе — рёбра */
const shroud = (r, i, lx, ly, u, v) => { const n = vnoise(lx / 2.6, ly / 3.4, 6); return r[clamp(i + 1 + (n > .66 ? 1 : n < .3 ? -1 : 0), 0, 3)]; };
const ribs = (b, q) => { const x = q.cx + rn(q.w * (.18 - q.tw * .5)), y = q.cy + 3, k = q.k; b.poly([x - 2 * k, y - 1, x + 4.4 * k, y - 2 * k, x + 5 * k, y + 5 * k, x + 1 * k, y + 6.6 * k, x - 2.6 * k, y + 3 * k], DEAD[5]); for (let i = 0; i < 3; i++) { b.rect(x - 1.6 * k + i * .5, y + i * 2 * k, rn((5.4 - i * .8) * k), 1, DEAD[i ? 7 : 8]); } };
const WRAP = ramp('#1d130c #4a3220 #75553a'), STRAP = [hex('#1d130c'), hex('#8a8468')];
/* колчан за плечом: стрелы торчат над ним и покачиваются */
const quiver = (b, q) => {
  const k = q.k, a = q.J([q.cx - q.w * .6, q.cy - 5 * k]), c = q.J([q.cx - q.w * 1.18, q.cy + 9 * k]), ux = (a[0] - c[0]), uy = (a[1] - c[1]), l = Math.hypot(ux, uy) || 1, X = ux / l, Y = uy / l, sway = Math.sin(G.t * 5 + c[0]) * .3;
  for (const [i, h] of [[-1.6, 5], [0, 6.4], [1.6, 4.6]]) { const x0 = a[0] - Y * i, y0 = a[1] + X * i, x1 = x0 + X * h - Y * sway, y1 = y0 + Y * h; b.path([x0, y0, x1, y1], SHAFT[1]); b.path([x1 - X * 2.4 - Y, y1 - Y * 2.4 + X, x1 - Y, y1 + X], FLETCH[0]); b.path([x1 - X * 2.4 + Y, y1 - Y * 2.4 - X, x1 + Y, y1 - X], FLETCH[1]); }
  b.capsule(c[0], c[1], 2 * k, a[0], a[1], 2.8 * k, WRAP[1]); b.capsule(c[0] + .6, c[1] - .4, .6 * k, a[0] + .8, a[1], 1 * k, WRAP[2]); b.path([a[0] - Y * 2.6, a[1] + X * 2.6, a[0] + Y * 2.6, a[1] - X * 2.6], STRAP[1]);
};
const BONEHAND = [DEAD[6], DEAD[7], DEAD[8]], OLDBOOT = ramp('#1c1712 #3b3126 #5b4d3a'), OLDLEGS = ramp('#231e18 #433a2c #63573f');
const corpse = o => ({ headY: 3, cuff: WRAP, legs: OLDLEGS, boots: OLDBOOT, bootTop: .2, belt: STRAP, skin: BONEHAND, w: 6.2, arm: 2.3, rag: 1, ...o });
Object.assign(LOOK, {
  draugr: corpse({ head: 'draugr', torso: { r: ramp('#241c22 #423540 #64525c #87727a'), weave: shroud }, sleeve: [DEAD[5], DEAD[6], DEAD[7]], weapon: 'rusty', fx: { chest: ribs }, tails: [...mane(TRESS.pale), strip(-1, 1, 3, TRESS.sash), strip(1.4, 1, 2.5, TRESS.sash, { rest: [2, 0, 0] })], seed: 7 }),
  draugrMane: corpse({ head: 'draugrMane', torso: { r: ramp('#33190f #5c2f1c #85492b #a8673d'), weave: shroud }, sleeve: ramp('#33190f #5c2f1c #85492b'), weapon: 'rusty', tails: [...mane(TRESS.pale), strip(0, 1, 3, TRESS.hemp)], seed: 5 }),
  draugrBand: corpse({ head: 'draugrBand', torso: { r: ramp('#17212b #2a3b48 #435967 #637b86'), weave: shroud }, sleeve: ramp('#17212b #2a3b48 #435967'), weapon: 'rusty', fx: { chest: ribs }, tails: [...mane(TRESS.dark), strip(-1, 1, 3, TRESS.hemp), strip(1.4, 1, 2.4, TRESS.hemp, { rest: [2, 0, 0] })], seed: 6 }),
  draugrOld: corpse({ head: 'draugrOld', torso: { r: ramp('#262418 #443f28 #68613d #8b8356'), weave: shroud }, sleeve: ramp('#262418 #443f28 #68613d'), weapon: 'skegg', w: 6.4, tails: [...mane(TRESS.pale), beard(1.6, 2.6, TRESS.pale), strip(-1, 1, 3, TRESS.blue)], seed: 4 }),
  draugrRed: corpse({ head: 'draugrRed', torso: { r: ramp('#23251c #3e4230 #5e6346 #7f8460'), weave: shroud }, sleeve: ramp('#23251c #3e4230 #5e6346'), weapon: 'skegg', w: 6.5, arm: 2.4, tails: [...mane(TRESS.rust), beard(1.4, 2.6, TRESS.rust), strip(-1, 1, 3, TRESS.hemp)], seed: 8 }),
  draugr2: corpse({ head: 'draugrHelm', torso: cloth(ramp('#2a3034 #4b555a #717d80'), 'mail'), sleeve: ramp('#2a3034 #4b555a #717d80'), cuff: ramp('#2a130c #6b3a1c #a5682f'), legs: ramp('#1d2126 #343b45 #505a66'), boots: ramp('#1a1411 #3a2c22 #5c4736'), bootTop: .15, belt: [hex('#1d130c'), hex('#ad6d30')], weapon: 'rusty', cape: ramp('#14202a #22384a #35566c'), capeW: 6.4, collar: ramp('#1b1712 #3d3324 #6a5a3e'), w: 6.5, arm: 2.4, pauldron: ramp('#4a2812 #7d481f #d69a50'), tails: [tress(-5, 5, 3, TRESS.tar, { rest: [10, 4, 0] })], seed: 9 }),
  huscarl: corpse({ k: 1.22, head: 'huscarl', headY: 6, torso: cloth(ramp('#2a3034 #4c565c #7b878b'), 'mail'), sleeve: ramp('#2a3034 #4c565c #7b878b'), cuff: ramp('#3a2010 #7a4c20 #bd9142'), legs: ramp('#231f22 #423c40 #655c5c'), boots: ramp('#1f150f #46301f #705136'), bootTop: .3, belt: [hex('#24140b'), hex('#ecca78')], cape: ramp('#2b0a0c #591517 #8c2a24'), capeW: 7.6, collar: ramp('#2f2418 #5f4c30 #947c52'), shield: { r: 11.5, split: 1, rim: ramp('#3a2f1c #9a7a3c #e0bd6c'), a: ramp('#6e1b17 #a03226'), b: ramp('#2a2c2c #474b48') }, weapon: 'axe', pauldron: ramp('#39424a #6f7b81 #c3cbc4'), w: 7, arm: 2.6, rag: .7,
    tails: [beard(2, 3, TRESS.straw, { y: 8, w: [2.6, 1], end: (b, q) => b.rect(q.x - 1, q.y - 1, 3, 2, hex('#ecca78')) }), beard(5.4, 2.3, TRESS.straw, { y: 8, w: [1.7, .7] }), tress(-6, 6, 3, TRESS.straw, { rest: [12, 4, 0], w: [2.2, .8] })], seed: 13 }),
  archer: corpse({ head: 'hood', torso: { r: ramp('#1c1712 #3b2c1e #5c4630 #7d6242'), weave: shroud }, sleeve: ramp('#263116 #465a24 #6f8636'), bootTop: undefined, weapon: 'bow', cape: ramp('#1d2611 #3a4b1e #5f752f'), capeW: 5.6, strap: 1, fx: { back: quiver }, w: 6, arm: 2.2, seed: 11 }),
});
