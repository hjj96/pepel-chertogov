'use strict';
/* Люди у костра и пёс. Тот же живой скелет и тот же рисунок, что у героя; здесь — их облик, неторопливые движения
   и то, чем каждый занят: старик опёрся на посох и гладит бороду, Уна греет ладони о кружку, Орм сидит у огня. */

const FKR = {
  plum: ramp('#1f1428 #33223f #4a3159 #634577 #7f5d93'), navy: ramp('#0a0e1e #121a33 #1b274a #283868 #3a4d84'), fur: ramp('#2d2620 #4b4136 #6f624f #978869 #bcae8d'),
  brick: ramp('#2c1714 #4a2620 #6b3a2f #8a5040 #a96a55'), linen: ramp('#4a4538 #6d6653 #928a72 #b5ac90 #d3cbb0'), moss: ramp('#1e2510 #303b1a #475527 #5f7034 #7d8f48'),
  hide: ramp('#1c140d #30231a #4a3728 #674e38 #87694c'), boot: ramp('#17100b #2a1d13 #43301f #5f472f #7d6043'), wood: ramp('#24170e #432c1a #674529 #8d633b #b38653'), gold: ramp('#5a3f16 #8a6528 #c79b48 #f0cf7a'),
  skin: ramp('#7c4c30 #a8704a #d29a69 #ecb98a'), hound: ramp('#14171b #2a3038 #454e58 #6d767d #9aa09e #c8c9bf #f0ede0'), grey: ramp('#4f524f #7d807a #a9aca1 #d2d2c4 #efece0'), hair: ramp('#7a4a16 #a8712a #d39d3f #f0c766'),
};

/* ---------- головы: поворот тот же, что у героя, глаза на том же месте ---------- */
{
  const Y = FKR.grey, H = FKR.hair;
  headArt('orm', [
    '...bBBnn......',
    '..BBBBnnnnn...',
    '.BBBBBnnnnnn..',
    '.BBBBnnnnnnn..',
    'BBBBnnssssssn.',
    'BBBBsssssssss.',
    'BBBSbbbssbbb..',
    'BBBSswwssswws.',
    'BBBSswwssswws.',
    '.BBBssssSSss..',
    '.bBBnnnnnnnnn.',
    '.bBBBnkkkknnn.',
    '..bBBBnnnnnn..',
    '...bBBBnnnn...',
    '....bbBBn.....',
  ], {}, [11, 6, 9]);
  headArt('una', [
    '....3344......',
    '..23344444....',
    '.2333444444...',
    '.23334444444..',
    '223344ssss444.',
    '2233sssssssS4.',
    '223ssrrsssrrs.',
    '223SswwssswwS.',
    '223SswwssswwS.',
    '223SssssSSss..',
    '.23Sssssssss..',
    '.223SssttsS...',
    '..23.SssSS....',
  ], { 1: H[0], 2: H[0], 3: H[1], 4: H[2], t: hex('#a4503c'), r: hex('#8a5a26') }, [11, 7, 8]);
  headArt('einar', [
    '....34444.....',
    '..334444455...',
    '.23344444555..',
    '.23334sssss5..',
    '2233Sssssslls.',
    '2233Ssssslll..',
    '223S4443s4445.',
    '223SswwssswwS.',
    '223SswwssswwS.',
    '.223ssssSSss..',
    '.23344554445..',
    '.2334kkkk4445.',
    '..23344444444.',
    '...2334444443.',
    '....23344443..',
  ], { 1: Y[0], 2: Y[1], 3: Y[2], 4: Y[3], 5: Y[4], l: hex('#ecb98a') }, [11, 5, 8]);
}
/* та же голова, повёрнутая в другую сторону */
for (const n of ['orm', 'una', 'einar']) { const s = headSprite(n), m = new Buf(s.w, s.h), M = MOUTH[n]; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) m.d[y * s.w + x] = s.d[y * s.w + s.w - 1 - x]; _heads[n + '<'] = m; MOUTH[n + '<'] = [M[0], s.w - 1 - M[2], s.w - 1 - M[1]]; }

/* ---------- одежда ---------- */
/* платье до земли: верх сшит с поясом, низ стоит на месте и чуть колышется. lines — складки, −1…1 от края до края */
function gown(b, q, R, o = {}) {
  const w0 = q.w * (o.w0 ?? .96), w1 = o.w1 ?? 10, y0 = q.hy + (o.y0 ?? -1), y1 = q.Y - (o.lift ?? 2), c0 = q.hx + (o.x0 || 0), c1 = lerp(q.X, q.hx, .4) + (o.x1 || 0) + (q.p.sway || 0) * (o.sway ?? 1), K = o.k ?? 2;
  b.poly([c0 - w0, y0, c0 + w0, y0, lerp(c0 + w0, c1 + w1, .45) + .8, lerp(y0, y1, .45), c1 + w1, y1, c1 - w1, y1, lerp(c0 - w0, c1 - w1, .45) - .8, lerp(y0, y1, .45)], (x, y) => { const t = clamp((y + .5 - y0) / (y1 - y0), 0, 1), h = lerp(w0, w1, t), u = (x + .5 - lerp(c0, c1, t)) / h; let c = K + (u > .5 ? 1 : u < -.45 ? -1 : 0); for (const l of o.lines || []) { const d = (u - l) * h; if (d > -.6 && d <= .4) c--; else if (d > .4 && d <= 1.4) c++; } return R[clamp(c, 0, R.length - 1)]; });
  return (u, t) => [lerp(c0, c1, t) + u * lerp(w0, w1, t), lerp(y0, y1, t)];
}
const seam = (b, at, t, u0, u1, c, h = 1) => { const A = at(u0, t), B = at(u1, t); b.path([A[0], A[1], B[0], B[1]], c, h); };
const furry = (R, X, Y, s) => (x, y) => R[clamp(1 + Math.round(vnoise((x - X) / 1.7, (y - Y) / 2.3, s) * 3.2), 0, 4)];
/* коса: три пряди внахлёст, на конце перевязана */
function braidArt(b, q, t, k) {
  const n = q.length - 1, r = t.c, at = u => { const i = Math.min(n - 1, u * n | 0), f = u * n - i; return [lerp(q[i].x, q[i + 1].x, f), lerp(q[i].y, q[i + 1].y, f)]; }; for (let i = 1; i <= n; i++) b.capsule(q[i - 1].x, q[i - 1].y, 1.9, q[i].x, q[i].y, 1.7, r[1]);
  for (let i = 0; i < 6; i++) { const p = at((i + .4) / 6.6); b.set(rn(p[0] + (i & 1 ? .6 : -1.4)), rn(p[1]), r[0]); b.set(rn(p[0] + (i & 1 ? -.6 : .4)), rn(p[1]) - 1, r[2]); } const e = q[n]; b.rect(e.x - 1, e.y - 1, 3, 2, hex('#b5472f')); b.rect(e.x - 1, e.y + 1, 2, 2, r[1]);
}

/* ---------- вещи ---------- */
{ /* кружка: пена шапкой. Угол 0 — стоит ровно */
  const b = new Buf(11, 13), L = FKR.linen, gl = hex('#d8dccb'), gd = hex('#8e968c'), F = hex('#f4f0de'); b.rect(2, 4, 7, 9, gd); b.rect(2, 4, 6, 8, gl); b.rect(3, 6, 5, 6, hex('#b87a22')); b.rect(5, 6, 2, 5, hex('#dfa53c')); b.set(6, 7, hex('#ffe08a')); b.rect(2, 3, 7, 3, F); b.set(3, 2, F); b.set(6, 2, hex('#ffffff')); b.rect(2, 5, 7, 1, hex('#cfc9b2')); b.rect(0, 6, 2, 1, gd); b.rect(0, 7, 1, 3, gd); b.rect(0, 10, 2, 1, gd);
  WEAPON.mug = { b, px: 2, py: 9, len: 7, hw: 3, hb: 4 }; GRIP.mug = [6, 6.6, 6.2];
}
{ /* посох в рост: наверху завиток */
  const W = FKR.wood, b = new Buf(52, 16); b.rect(0, 9, 43, 1, W[1]); b.rect(0, 10, 43, 1, W[3]); for (const x of [6, 13, 19, 34]) b.set(x, x & 1 ? 9 : 10, W[x & 1 ? 0 : 4]); for (let j = 0; j < 5; j++) b.rect(28 + j * 2, 9, 1, 2, hex(j & 1 ? '#7a3a2a' : '#a3543a'));
  b.path([42, 9, 46, 9, 48, 7, 48, 4, 46, 2, 43, 2], W[1], 2); b.path([42, 10, 46, 10, 49, 7, 49, 4, 46, 1, 43, 1], W[3]); b.set(48, 5, W[4]); WEAPON.crook = { b, px: 17, py: 10, len: 33, hw: 1, hb: 8 };
}
/* бревно, на котором сидит Орм */
const LOG = (() => { const b = new Buf(36, 12), W = FKR.wood; b.poly([3, 3, 32, 3, 34, 4, 34, 10, 32, 11, 3, 11], (x, y) => W[clamp((y < 4 ? 4 : y < 6 ? 3 : y < 9 ? 2 : 1) - (vnoise(x / 6, y * 2, 3) > .7 ? 1 : 0), 0, 4)]); b.ellipse(4, 7, 3, 4, W[4]); b.ellipse(4, 7, 1.9, 2.6, W[3]); b.ellipse(4, 7, .9, 1.2, W[4]); b.outline(EDGE); return b.canvas(); })();

/* ---------- облик ---------- */
const three = (r, i = 1) => [r[i], r[i + 1], r[i + 2]];
/* широкий рукав спадает от запястья */
const bellSleeve = (R, trim) => (b, S, E, H, r, part, far, k) => {
  if (part !== 'arm') return; const c = far ? R[1] : R[2], A = [lerp(E[0], H[0], .3), lerp(E[1], H[1], .3)], B = [lerp(E[0], H[0], .86), lerp(E[1], H[1], .86)], d = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, up = clamp((A[1] - B[1]) / d, -1, 1), drop = lerp(5.2, 3, Math.abs(up)), back = up > 0 ? -up * 2 : 0;
  b.poly([A[0], A[1] - r * .8, B[0], B[1] - r * .9, B[0] + .6, B[1] + r * .5, B[0] - .6 + back, B[1] + drop, lerp(A[0], B[0], .3) + back, lerp(A[1], B[1], .4) + drop * .8, A[0] - .4, A[1] + r * .8], c); b.path([B[0] + .3, B[1] + 1, B[0] - .6 + back, B[1] + drop - .4], trim);
};
Object.assign(LOOK, {
  orm: { head: 'orm', headY: 4, torso: cloth(three(FKR.moss)), sleeve: three(FKR.moss), cuff: three(FKR.boot), legs: three(FKR.hide), boots: three(FKR.boot), belt: [FKR.boot[1], FKR.gold[2]], skin: skinMan, cape: three(FKR.navy), capeW: 5.6, hang: { rest: [38, 30, 20, 8, 0], lo: -.12 }, collar: three(FKR.navy), w: 6.4, arm: 2.5, seed: 21 },
  una: { head: 'una', headY: 3, torso: cloth(three(FKR.brick)), sleeve: three(FKR.brick), legs: three(FKR.boot, 0), boots: three(FKR.boot), belt: [FKR.boot[1], FKR.gold[2]], skin: FKR.skin.slice(1), weapon: 'mug', w: 5.7, arm: 2.2, seed: 22,
    tails: [{ at: 'head', x: -4.4, y: 4, len: 3.7, c: FKR.hair.slice(1), w: [1.9, 1.7], rest: [8, 2, 0], k: [.24, .18, .14], lo: -.5, hi: 1.2, z: 'back', paint: braidArt }, { at: 'head', x: 3.8, y: 5, len: 3.5, c: FKR.hair.slice(1), w: [1.9, 1.7], rest: [6, 2, 0], k: [.24, .18, .14], lo: -.6, hi: 1, z: 'front', paint: braidArt }],
    fx: {
      chest(b, q) {
        const L = FKR.linen, D = FKR.brick, A = FKR.gold, { cx, cy, hx, hy, w } = q; const at = gown(b, q, D, { y0: -4, w0: .88, w1: 8.8, lines: [-.72, -.3, .8] }); seam(b, at, .94, -.92, .92, D[1]);
        /* фартук: верх на двух пряжках */
        const f = gown(b, q, L, { x0: 1, x1: 1.4, y0: -4, w0: .7, w1: 5.8, lift: 5, lines: [-.35, .34], sway: 1.2 }); b.poly([cx - w * .5, cy + 3, cx + w * .86, cy + 3, hx + w * .84, hy - 3, hx - w * .62, hy - 3], (x, y) => L[x > cx + w * .5 ? 3 : x < cx - w * .3 ? 1 : 2]); seam(b, f, .88, -.94, .94, D[3]); seam(b, f, .78, -.94, .94, L[1]);
        for (const x of [cx - w * .42, cx + w * .72]) { b.path([x, cy - 1.4, x, cy + 3], L[2]); b.rect(x - 1, cy + 1.6, 3, 3, A[1]); b.rect(x, cy + 1.6, 2, 2, A[2]); b.set(rn(x), rn(cy + 1.6), A[3]); }
        b.rect(hx - w * .9, hy - 4, rn(w * 1.8), 2, FKR.boot[1]); b.rect(hx - w * .9, hy - 4, rn(w * 1.8), 1, FKR.boot[3]); b.rect(hx - w * .7, hy - 2, 3, 4, FKR.boot[2]); b.rect(hx - w * .7, hy - 2, 3, 1, FKR.boot[4]);
      },
    } },
  einar: { head: 'einar', headY: 4, torso: cloth(three(FKR.plum)), sleeve: three(FKR.plum), legs: three(FKR.boot, 0), boots: three(FKR.boot), belt: [FKR.boot[1], FKR.gold[2]], skin: skinMan, weapon: 'crook', cape: three(FKR.navy), capeW: 9.4, w: 6.6, arm: 2.5, seed: 23,
    tails: [beard(2.4, 3.1, [FKR.grey[1], FKR.grey[2], FKR.grey[4]], { y: 6, w: [3.2, .9], rest: [3, 0, -2], k: [.26, .2, .15], chin: 1, z: 'over' }), { at: 'staff', x: 25.5, y: -7.4, len: 2.2, c: [hex('#8a7446'), hex('#b59c66'), hex('#d8c48c')], w: [.6, .6], rest: [0, 0], z: 'front', air: .7, end: (b, e) => { b.rect(e.x - 1, e.y, 3, 3, FKR.linen[3]); b.rect(e.x, e.y, 2, 2, FKR.linen[4]); b.set(e.x, e.y + 1, hex('#a3543a')); } }],
    fx: {
      limb: bellSleeve(FKR.plum, FKR.gold[2]),
      chest(b, q) {
        const { cx, cy, hx, hy, w, p } = q, N = FKR.navy, P = FKR.plum, A = FKR.gold, G = q.Y; const at = gown(b, q, P, { w1: 10.4, lines: [-.2, .3, .74] }); seam(b, at, .93, -.92, .94, A[1], 1); seam(b, at, .98, -.92, .94, P[1]);
        b.rect(hx - w * .95, hy - 1, rn(w * 1.9), 2, FKR.boot[1]); b.rect(hx - w * .95, hy - 1, rn(w * 1.9), 1, FKR.boot[3]); b.rect(hx + w * .1, hy - 1, 3, 2, A[2]); b.rect(hx + w * .56, hy + 1, 3, 5, FKR.boot[2]); b.rect(hx + w * .56 + 1, hy + 1, 2, 4, FKR.boot[3]);
        /* пола плаща закрывает плечо и спину */
        const s = (p.sway || 0) * .8, X = lerp(q.X, hx, .4); b.poly([cx - w * 1.12, cy + 1, cx - w * .1, cy + 1, cx - w * .28, hy - 2, hx - w * .34, hy + 6, X - 5 + s, G - 2, X - 13 + s, G - 2, hx - w * 1.5, hy + 2], (x, y) => { const t = clamp((y - cy) / (G - cy), 0, 1), u = (x + .5 - lerp(cx - w * .6, X - 9 + s, t)) / lerp(w * .55, 4, t); return N[u > .55 ? 4 : u > .1 ? 3 : u < -.55 ? 1 : 2]; });
        /* меховой ворот */
        const ruff = d => [cx - w * 1.3, cy + 3.4 + d, cx - w * 1.1, cy - 1.4 + d, cx + w, cy - 1.8 + d, cx + w * 1.3, cy + 2.6 + d, cx + w * .7, cy + 5.4 + d, cx - w * .8, cy + 5.8 + d]; b.poly(ruff(1), (x, y, o) => o ? FKR.fur[0] : 0); b.poly(ruff(0), furry(FKR.fur, cx, cy, 5));
      },
    } },
});

/* ---------- движения: медленные, по тем же гладким кривым ---------- */
const E_IDLE = pose({ ln: 5, hx: -.6, hy: .6, hdx: 1.4, hdy: 1.2, nod: 4, ax: 12, ay: 5, ab: 4, wa: -90, bx: 7, by: 11, bb: 4, f1x: 4, f2x: -4 });
const U_IDLE = pose({ ln: 1, hdx: .4, nod: 2, ax: 6.4, ay: 9, ab: 5, wa: 0, two: 1, bx: 10, by: 9, bb: 5, f1x: 3, f2x: -3 });
const O_IDLE = pose({ ln: 6, hx: -4, hy: 3, hdx: 1.4, hdy: 0, nod: 4, ax: 13.4, ay: 8, ab: 4, bx: 15, by: 5, bb: 4, op1: 1, op2: 1, f1x: 3.6, f2x: 6.4, kn: 7 });
{
  const E = o => ({ ...E_IDLE, ...o }), U = o => ({ ...U_IDLE, ...o }), O = o => ({ ...O_IDLE, ...o });
  Object.assign(ANIM, {
    /* переступил, вздохнул, огладил бороду */
    eIdle: [[0, E_IDLE], [2.2, E({ hx: .8, ln: 6, nod: 8, hdy: 1.8 })], [4.2, E({ hx: -1, ln: 3.4, nod: -2, hdy: .6 })], [5.4, E({ ln: 4, bx: 8, by: 5, bb: 5, nod: -2 })], [6, E({ ln: 4, bx: 8.4, by: 3.4, bb: 5, nod: -4 })], [6.9, E({ ln: 5, bx: 8, by: 10, bb: 5, nod: 6 })], [7.5, E({ ln: 4.4, bx: 8.4, by: 3.6, bb: 5, nod: 0 })], [8.5, E({ ln: 5.4, bx: 8, by: 11, bb: 5, nod: 7 })], [9.6, E_IDLE], [11, E_IDLE]],
    eTalk: [[0, E({ bx: 12, by: 4, bb: 3, op2: 1, nod: 0, ln: 3 })], [.5, E({ bx: 14.4, by: 1, bb: 2, op2: 1, nod: -4, ln: 2 })], [1, E({ bx: 13, by: 4.6, bb: 3, op2: 1, nod: 6, ln: 5 })], [1.5, E({ bx: 14.8, by: 2.4, bb: 2, op2: 1, nod: 2, ln: 6 })], [2.2, E({ bx: 11, by: 6, bb: 4, op2: .8, nod: 8, ln: 6 })], [2.8, E({ bx: 13.6, by: 2, bb: 3, op2: 1, nod: -2, ln: 3 })], [3.4, E({ bx: 12, by: 4, bb: 3, op2: 1, nod: 0, ln: 3 })]],
    eCheer: [[0, E({ ln: 0, hy: 2, nod: 4, ax: -9, ay: -8, ab: -5, wa: -88, bx: 12, by: -7, bb: 4, op2: .4 })], [.34, E({ ln: -2, hy: -1.4, nod: -12, jaw: .7, ax: -9, ay: -13, ab: -5, wa: -98, bx: 12, by: -12, bb: 4, op2: 1, f1p: -.5, f2p: -.5 })], [.7, E({ ln: 1, hy: 1.6, nod: 0, jaw: .4, ax: -10, ay: -9, ab: -5, wa: -82, bx: 13, by: -8, bb: 4, op2: 1 })], [1.04, E({ ln: -2, hy: -1.2, nod: -10, jaw: .7, ax: -8, ay: -13.4, ab: -5, wa: -94, bx: 11, by: -12.6, bb: 4, op2: 1, f1p: -.5, f2p: -.5 })], [1.4, E({ ln: 0, hy: 2, nod: 4, ax: -9, ay: -8, ab: -5, wa: -88, bx: 12, by: -7, bb: 4, op2: .4 })]],
    /* качнулась, поднесла кружку к губам, выдохнула */
    uIdle: [[0, U_IDLE], [1.8, U({ hx: .9, ln: 2, nod: 4 })], [3.8, U({ hx: -.7, ln: 0, nod: 0 })], [5, U_IDLE], [5.7, U({ ax: 5.6, ay: 1.6, ab: 6, bx: 9, by: 2, bb: 6, wa: -14, nod: -4 })], [6.2, U({ ax: 5, ay: -.2, ab: 6, bx: 9, by: 0, bb: 6, wa: -40, nod: -14, ln: -1 })], [7.1, U({ ax: 5, ay: -.4, ab: 6, bx: 9, by: 0, bb: 6, wa: -52, nod: -18, ln: -2 })], [7.7, U({ ax: 5.8, ay: 3, wa: -8, nod: 0 })], [8.5, U({ nod: 6, ln: 2 })], [9.6, U_IDLE]],
    /* здоровается: кружку вверх */
    uTalk: [[0, U({ two: 0, ax: 12, ay: 6, ab: 4, wa: 2, bx: 7, by: 11, bb: 4, op2: .6, nod: -2, ln: 0 })], [.5, U({ two: 0, ax: 14.6, ay: 2.6, ab: 3, wa: 8, bx: 6, by: 12, bb: 4, op2: .6, nod: -8, ln: -1, hy: -.4 })], [1.1, U({ two: 0, ax: 13, ay: 5.4, ab: 4, wa: -4, bx: 9, by: 8, bb: 4, op2: .8, nod: 4, ln: 2 })], [1.8, U({ two: 0, ax: 11.6, ay: 7, ab: 4, wa: 0, bx: 14, by: 0, bb: 3, op2: 1, nod: 0, ln: 1 })], [2.4, U({ two: 0, ax: 12, ay: 6.6, ab: 4, wa: 2, bx: 12.4, by: 3.6, bb: 4, op2: 1, nod: 6, ln: 2 })], [3.2, U({ two: 0, ax: 12, ay: 6, ab: 4, wa: 2, bx: 7, by: 11, bb: 4, op2: .6, nod: -2, ln: 0 })]],
    uCheer: [[0, U({ two: 0, hy: 2, ax: -9, ay: -8, ab: -5, wa: -6, bx: 12, by: -7, bb: 4, op2: .4, nod: 4 })], [.3, U({ two: 0, hy: -1.8, ln: -2, ax: -8, ay: -13, ab: -5, wa: 6, bx: 12, by: -12, bb: 4, op2: 1, nod: -10, jaw: 1, f1p: -.7, f2p: -.7 })], [.6, U({ two: 0, hy: 1.6, ax: -10, ay: -9, ab: -5, wa: -12, bx: 13, by: -8, bb: 4, op2: 1, nod: 0, jaw: .6 })], [.9, U({ two: 0, hy: -1.6, ln: -2, ax: -7, ay: -13.4, ab: -5, wa: 4, bx: 11, by: -12.6, bb: 4, op2: 1, nod: -8, jaw: 1, f1p: -.7, f2p: -.7 })], [1.2, U({ two: 0, hy: 2, ax: -9, ay: -8, ab: -5, wa: -6, bx: 12, by: -7, bb: 4, op2: .4, nod: 4 })]],
    /* греет ладони, потирает руки, снова тянет их к огню */
    oIdle: [[0, O_IDLE], [1.8, O({ ln: 7.4, ax: 14, ay: 7, bx: 15.4, by: 6, nod: 6 })], [3.4, O({ ln: 5, ax: 13, ay: 8, bx: 15, by: 4.4, nod: 2 })], [3.9, O({ ln: 5, ax: 11, ay: 8.4, bx: 11.8, by: 8, op1: .2, op2: .2, nod: 6 })], [5.6, O({ ln: 5, ax: 11, ay: 8.2, bx: 11.8, by: 8, op1: .2, op2: .2, nod: 8 })], [6.2, O_IDLE], [7.4, O_IDLE]],
    /* рассказывает руками */
    oTalk: [[0, O({ ln: 3, ax: 11, ay: 8, op1: .6, bx: 13, by: 3, op2: 1, nod: 0 })], [.45, O({ ln: 1, ax: 11, ay: 9, op1: .4, bx: 14, by: -5, bb: 4, op2: 1, nod: -4 })], [.9, O({ ln: 5, ax: 13, ay: 6, op1: 1, bx: 14, by: 2, op2: 1, nod: 8 })], [1.4, O({ ln: 4, ax: 14, ay: 4, op1: 1, bx: 12, by: 6, bb: 5, op2: .6, nod: 0 })], [2, O({ ln: 6, ax: 11, ay: 8, op1: .6, bx: 15, by: -2, op2: 1, nod: 6 })], [2.6, O({ ln: 3, ax: 11, ay: 8, op1: .6, bx: 13, by: 3, op2: 1, nod: 0 })]],
    oCheer: [[0, O({ ln: 2, ax: -8, ay: -7, ab: -5, bx: 13, by: -7, bb: 4, op1: .3, op2: .3, nod: 4 })], [.32, O({ ln: -4, hy: 2, ax: -8, ay: -13, ab: -5, bx: 13, by: -12, bb: 4, nod: -12, jaw: 1 })], [.66, O({ ln: 1, ax: -9, ay: -8, ab: -5, bx: 14, by: -7, bb: 4, op1: .3, op2: .3, nod: 0, jaw: .5 })], [.98, O({ ln: -4, hy: 2.2, ax: -7, ay: -13.4, ab: -5, bx: 12, by: -12.6, bb: 4, nod: -10, jaw: 1 })], [1.3, O({ ln: 2, ax: -8, ay: -7, ab: -5, bx: 13, by: -7, bb: 4, op1: .3, op2: .3, nod: 4 })]],
  });
}

/* ---------- жители стоянки ---------- */
class Folk extends Actor {
  constructor(o) { super(o.x, o.who, 130, 112, 62, 92); Object.assign(this, { talk: 0, idx: -1, g: 0, cd: 0, lk: o.side, look: 1, anim: '', slow: 2.2 }, o); this.state = 'folk'; this.face = this.sits ? 1 : o.side; this.clock = o.x * .37; this.act = ''; }
  draw() {
    const T = G.ft, dt = clamp(T - (this.dT ?? T), 0, .05); this.dT = T; const d = P.x - this.x, near = G.mode === 'play' && Math.abs(d) < 86; if (!near) this.lk = this.side; else if (Math.abs(d) > 7) this.lk = Math.sign(d);
    /* кто стоит — поворачивается весь, кто сидит — только головой */
    if (this.sits) this.look += clamp(this.lk - this.look, -dt * 9, dt * 9); else if (this.face !== this.lk && T - (this.turnT ?? -9) > .4) this.face = this.lk;
    const act = this.anim === 'cheer' ? 'Cheer' : this.g > .1 ? 'Talk' : 'Idle'; if (this.act !== act) { if (act !== 'Idle') this.clock = 0; else if (this.act) this.clock = 0; this.act = act; } this.clock += dt;
    const t = this.t + this.x, p = sample(this.who[0] + act, this.clock, true), says = act === 'Talk' && this.talk > .5 && this.talk < 4.9;
    const b = Math.sin(t * 1.9); p.sy += b * .5; p.hdy += Math.sin(t * 1.9 - .5) * .25; p.ay += b * .3; p.by += b * .3; p.sway = Math.sin(t * .8) * .8 + Math.sin(t * 1.9) * .3; if (act !== 'Cheer') p.lid = (t + this.x * .37) % 4.4 < .13 ? 0 : 1; if (this.sits) { p.look = this.look; p.hdx *= clamp(this.look * 1.6, -1, 1); }
    if (says) { const s = Math.sin(t * 13.1) * .55 + Math.sin(t * 7.3) * .45; p.jaw = Math.sin(t * 1.3) > -.75 ? clamp(.35 + s * .8, 0, 1) : 0; p.nod += Math.sin(t * 5.1) * 2; }
    if ((this.who === 'einar' || this.staff) && act !== 'Cheer') { /* посох стоит на земле; повернулся — переставил */ const u = this.face !== this.pf ? 1 : 1 - (T - (this.turnT ?? -9)) / (.1 * this.slow), up = u > 0 && u <= 1 ? smooth(u) : 0, a = Math.sin(t * .55) * 1.6; p.gk = 1 - up; p.g1x = 13.6 + Math.sin(a * RAD) * 17; p.g1y = -17; p.wa = -90 + a; }
    if (this.who === 'orm' && act === 'Idle' && this.clock % 7.4 > 3.9 && this.clock % 7.4 < 5.6) { const k = Math.sin((this.clock % 7.4 - 3.9) / 1.7 * Math.PI), s = Math.sin(this.clock * 21) * 1.5 * k; p.ax += s; p.bx -= s; }
    this.paint(p, 'folk' + act); this.eyes = [];
  }
}
const NPCS = [
  { who: 'einar', x: 100, name: 'Эйнар', side: 1, tall: 62, up: 14, say: ['Хрунгнир сторожит врата. Сам из камня, а сердце горит.', 'Упадёшь — угли останутся на том же месте. Успей за ними вернуться.', 'Неси угли к очагу. Станешь крепче.', 'Ранили — бей в ответ сразу. Часть здоровья вернётся.'], win: ['Слышишь? Камень молчит!', 'Врата открыты. Иди, мы за тобой.'] },
  { who: 'una', x: 280, name: 'Уна', side: -1, tall: 53, up: 11, say: ['Ещё один дошёл. Погрейся, пока огонь жив.', 'Рог лечит. Только пей, когда враг далеко.', 'Волк припал к земле — значит, сейчас прыгнет.', 'Если сундук дышит, бей первым.'], win: ['Выпьем за живых!', 'За Хрунгнира не пьём. Камню всё равно.'] },
  { who: 'orm', x: 182, name: 'Орм', side: 1, sits: true, tall: 50, up: 8, say: ['Красный блик щитом не держат. Кувыркайся.', 'Встреть удар в самый миг, и клинок отобьёт клинок. Тогда добивай.', 'Синий блик — он сам ждёт твоего удара. Бей сильно или обойди.', 'Щитоносца бей тяжёлым. Второй раз щит не выдержит.', 'Принял удар на щит — сразу бей в ответ.', 'С разбега клинок достаёт дальше.'], win: ['Каменное сердце, а треснуло!', 'Я же говорил: кувыркайся.'] },
].map(o => new Folk(o));
function updNpc(dt) {
  for (const n of NPCS) {
    if (n.gone) continue; n.t += dt; const d = Math.abs(P.x - n.x) + (level(n.foot ?? n.y, 40) ? 0 : 900); if (d < 34 && !n.mute && G.mode === 'play' && !G.banner && !NPCS.some(o => o !== n && o.talk > 0)) { if (n.talk <= 0 && n.cd <= 0 || n.idx < 0) { n.idx++; n.talk = 5.2; n.cd = 7; } }
    n.talk -= dt; if (n.talk <= 0) n.bark = null; n.g = clamp(n.g + (n.talk > .3 && n.anim !== 'cheer' ? 4 : -4) * dt, 0, 1); n.cd -= dt; if (d > 70) n.talk = Math.min(n.talk, .2); if (G.bossDead && !G.inBoss) n.anim = 'cheer';
  }
}

/* ---------- герой у огня ---------- */
/* на колене: греет ладонь, а возле пса — чешет его за ухом */
function atFireside(p, s, t) {
  const T = G.t, b = Math.sin(T * 1.7); p.sy += b * .5; p.hdy += Math.sin(T * 1.7 - .5) * .3; p.lid = T % 4.7 < .13 ? 0 : 1; if (s === 'rest') { p.by += Math.sin(T * .9) * .9; p.bx += Math.sin(T * .7 + 1) * .7; p.nod += Math.sin(T * .43) * 3; }
  if (s === 'pet') { const k = smooth((t - .34) / .26) * smooth((1.98 - t) / .26), w = Math.sin((t - .3) * 11); p.ln += 3 * k; p.bx = lerp(p.bx, 14.6 + w * .8, k); p.by = lerp(p.by, 3 + w * 1.7, k); p.bb = lerp(p.bb, 2, k); p.nod += 2 * k; p.op2 = 1; }
}
/* оружие воткнуто в землю, за ним стоит щит. Пиксели переставлены точно, без поворота */
function stakeArt(look, sh, off) {
  const W = WEAPON[look], q = W.b, G = Math.max(38, q.w + 2), b = new Buf(34, G + 4), c = 13, m = Math.floor(W.py), down = look === 'sword', E = look === 'axe' ? 1 : -1; /* лезвие секиры смотрит от героя */
  if (sh && !off) { drawShield(b, c + 7, G - 9, 8.6, .9, P.L); b.rect(c - 2, G - 1, 18, 1, FKR.boot[0]); }
  const put = (dx, dy, tone) => { for (let i = 0; i < q.w; i++) for (let j = 0; j < q.h; j++) { const v = q.get(i, j), y = (down ? G - 32 + i : G - 1 - i) + dy, x = c + (j - m) * E + dx; if (v && y < G && (!tone || b.get(x, y))) b.set(x, y, tone || v); } };
  if (off && sh) { const s = new Buf(b.w, b.h); for (let i = 0; i < q.w; i++) for (let j = 0; j < q.h; j++) { const v = q.get(i, j), y = G - 1 - i; if (v && y < G) s.set(c + 9 + (j - m), y, mix(v, hex('#14150f'), .22)); } s.outline(EDGE); b.blit(s, 0, 0); } put(1, 0, FKR.boot[0]); put(-1, 0, FKR.boot[0]); put(0, 0); if (look === 'flail') hungBall(b, c, G - W.b.w + 1); b.outline(EDGE); const o = b.canvas(); o.oy = G; return o;
}
const _stakes = new Map();
function drawStake(X, Y) {
  // У лавки под ясенем рыцарь убирает оружие и оставляет щит за спиной.
  if (!unarmed() || (P.state === 'pet' && LAND.id === 'refuge')) return;
  const l = ledgeAt(P.x, P.y); let x = P.x - P.face * 17; if (l) x = clamp(x, l.x0 + 5, l.x1 - 5); else if (inPit(x)) return;
  const e = x - P.face * 16, sh = l ? e > l.x0 && e < l.x1 : !inPit(e), key = (arm().stake || arm().look) + sh + BAG.on.shield; /* у края щиту нет места */ let o = _stakes.get(key); if (!o) _stakes.set(key, o = arm().rack ? arm().rack(sh) : stakeArt(arm().stake || arm().look, sh, arm().off)); const ox = o.ox || 13;
  const y = Y(l ? P.y : ground(x)) - o.oy; if (P.face > 0) { g.save(); g.translate(X(x), 0); g.scale(-1, 1); g.drawImage(o, -ox, y); g.restore(); } else g.drawImage(o, X(x) - ox, y);
}

/* ---------- Гарм: лайка, сидит ---------- */
headArt('garm', [
  '..1331111......',
  '.133322211.....',
  '13333222222....',
  '13332kk2kk22...',
  '13342ww2ww233..',
  '13552ww2ww2555.',
  '.15552552555nn.',
  '..1555566666nn.',
  '..1556666666...',
  '...15556666....',
], { 1: FKR.hound[1], 2: FKR.hound[2], 3: FKR.hound[3], 4: FKR.hound[4], 5: FKR.hound[5], 6: FKR.hound[6], n: hex('#0c0d0f'), w: hex('#c8f0ff') });
LIT.add(hex('#c8f0ff')); LIDS.garm = LIDS['garm<'] = [FKR.hound[2], FKR.hound[0]]; THIN.add('garm'); THIN.add('garm<');
{ const s = headSprite('garm'), m = new Buf(s.w, s.h); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) m.d[y * s.w + x] = s.d[y * s.w + s.w - 1 - x]; _heads['garm<'] = m; }
const HOUND = { x: 138, joy: 0, lk: 1, look: 1, glad: 0, buf: new Buf(56, 50), cv: document.createElement('canvas') };
function updHound(dt) { const d = HOUND; if (d.joy > 0) d.joy -= dt; d.glad += clamp((d.joy > 0 ? 1 : 0) - d.glad, -dt * 4, dt * 6); }
/* тело сидит на земле, грудь дышит, голова на шее ходит плавно, хвост метёт */
function houndArt(b, X, Y, p) {
  const R = FKR.hound, u = p.br, tone = (cx, cy, rx, ry) => (x, y) => { const v = (x + .5 - cx) / rx * .45 - (y + .5 - cy) / ry * .8; return R[v > .5 ? 4 : v > .05 ? 3 : v > -.5 ? 2 : 1]; }, w = p.wag;
  sinew(b, [[X - 6, Y - 3], [X - 10.4, Y - 2.4], [X - 12.6 + w * .8, Y - 6.4 - Math.abs(w)], [X - 11.2 + w * 2.6, Y - 11.4 + Math.abs(w) * .6]], [2, 2.4, 2.2, 1.1], (x, y) => R[y < Y - 9 ? 6 : x < X - 13 ? 2 : y > Y - 4 ? 2 : 4]);
  b.poly([X - 8, Y - 7, X - 5, Y - 13 - u, X - 1, Y - 18 - u, X + 7, Y - 17 - u, X + 8, Y - 9, X + 6, Y - 2, X - 5, Y - 1], tone(X, Y - 9, 9, 9)); b.ellipse(X - 3.5, Y - 5, 6.4, 5.4, tone(X - 3.5, Y - 5, 6.4, 5.4)); b.path([X - 5, Y - 11, X - 1, Y - 10, X + 2, Y - 7, X + 2, Y - 3], R[1]);
  b.rect(X + 6, Y - 10, 2, 9, R[4]); b.rect(X + 6, Y - 2, 4, 2, R[5]);
  b.poly([X, Y - 17 - u, X + 8, Y - 16 - u, X + 9, Y - 11, X + 6, Y - 7, X + 2, Y - 8], x => R[x > X + 5 ? 6 : 5]); b.rect(X + 3, Y - 9, 3, 9, x => R[x < X + 3.6 ? 4 : 6]); b.rect(X + 3, Y - 2, 5, 2, R[6]); b.set(rn(X + 5), Y - 1, R[3]); b.set(rn(X + 7), Y - 1, R[3]); b.rect(X - 5, Y - 2, 7, 2, R[5]); b.rect(X - 5, Y - 1, 7, 1, R[4]); b.set(rn(X - 1), Y - 1, R[2]); b.set(rn(X + 1), Y - 1, R[2]);
  /* шея тянется к голове, на ней ошейник */
  const hx = X + 4 + p.hx, hy = Y - 23 - u + p.hy, F = p.look < 0 ? -1 : 1; b.poly([X - 2, Y - 16 - u, hx - 5 * F - (F < 0 ? 0 : 0), hy + 1, hx + 4.6, hy + 2, hx + 3, hy + 4, X + 8, Y - 14 - u], x => R[x > X + 4 ? 5 : x > X + 1 ? 3 : 2]);
  const c0 = [lerp(X - 2, hx - 4, .3), Y - 17.4 - u], c1 = [lerp(X + 8, hx + 4, .3), Y - 16.4 - u]; b.path([c0[0], c0[1], X + 2, Y - 15.4 - u, c1[0], c1[1]], hex('#7c241c'), 2); b.path([c0[0], c0[1] - 1, X + 2, Y - 16.4 - u, c1[0], c1[1] - 1], hex('#c04a34')); b.rect(X + 4.6, Y - 15 - u, 2, 2, FKR.gold[2]); b.set(rn(X + 5.6), rn(Y - 15 - u), FKR.gold[3]);
  /* уши: дальнее за головой, ближнее поверх */
  const H = headAt(p.look < 0 ? 'garm<' : 'garm', p.nod * F, 0, p.lid), a = p.nod * F * RAD, hc = Math.cos(a), hs = Math.sin(a), at = (x, y) => [hx + x * F * hc - y * hs, hy + x * F * hs + y * hc], ear = (x, y, flat, c, d) => { const L = -1.5 - flat * .9, q = (r, v) => at(x + Math.cos(L) * r - Math.sin(L) * v, y + Math.sin(L) * r + Math.cos(L) * v); b.poly([...q(-1, -2.2), ...q(5.4, .2), ...q(-1, 2.2)], c); b.poly([...q(0, -.9), ...q(3.2, .2), ...q(0, 1)], d); };
  ear(2.4, -4.4, p.ear2, R[1], R[0]); b.blit(H.b, rn(hx - H.ox), rn(hy - H.oy)); ear(-2.4, -4, p.ear, R[2], hex('#7a4a40'));
  if (p.joy > .1) { const m = at(2.4, 4.6), e = at(3.4, 5 + p.joy * 3 + p.pant), k = hex('#d9686a'); b.capsule(m[0], m[1], 1.5, e[0], e[1], 1.3, k); b.set(rn(e[0]), rn(e[1] - 1), hex('#f09a94')); }
}
function drawHound(X, Y, w, SX, SY) {
  const d = HOUND, x = X(d.x); if (x < -50 || x > w + 50) return; const T = G.t, dt = clamp(T - (d.dT ?? T), 0, .05), dx = P.x - d.x, near = G.mode === 'play' && Math.abs(dx) < 92; d.dT = T; if (!near) d.lk = 1; else if (Math.abs(dx) > 9) d.lk = Math.sign(dx);
  d.look += clamp(d.lk - d.look, -dt * 8, dt * 8); d.wagK = (d.wagK || 0) + ((d.glad > .2 ? 1 : near ? .8 : T % 9 > 6.4 ? .6 : .12) - (d.wagK || 0)) * Math.min(1, dt * 5); d.ph = (d.ph || 0) + dt * lerp(3, 24, Math.max(d.glad, d.wagK * .55));
  const j = d.glad, flick = q => Math.max(0, 1 - Math.abs((T + q) % 5.7 - .12) / .12), p = { br: .5 + Math.sin(T * lerp(2.3, 9, j)) * .5, wag: Math.sin(d.ph) * d.wagK * 1.2, look: d.look, hx: clamp(d.look * 1.4, -1, 1) * 2.6 - 1.4, hy: -Math.abs(Math.sin(T * 7)) * j * 1.6 + Math.sin(T * 1.1) * .4, nod: Math.sin(T * .7) * 4 - j * 12 + Math.sin(T * 7) * j * 4, ear: flick(0) * .8 + j * .7, ear2: flick(1.3) * .7 + j * .7, lid: T % 3.9 < .13 || j > .5 && T % 1.3 > .5 ? 0 : 1, joy: j, pant: Math.sin(T * 15) * .8 * j };
  /* якорь — голова: её пиксели не дрожат, а место плывёт долями клетки */
  const b = d.buf.clear(), ox = 24, oy = 40, H = headAt(p.look < 0 ? 'garm<' : 'garm', p.nod * (p.look < 0 ? -1 : 1), 0, p.lid), ax = ox + 4 + p.hx - H.ox, ay = oy - 23 - p.br + p.hy - H.oy, fx = rn(ax) - ax, fy = rn(ay) - ay; houndArt(b, ox + fx, oy + fy, p); b.outline(EDGE); b.canvas(d.cv);
  const y = Y(ground(d.x)); g.globalAlpha = .3; g.fillStyle = '#0a0b07'; g.fillRect(x - 13, y - 1, 27, 2); g.fillRect(x - 9, y + 1, 20, 1); g.globalAlpha = 1; g.drawImage(d.cv, SX(d.x - ox - fx), SY(ground(d.x) - oy - fy));
}
