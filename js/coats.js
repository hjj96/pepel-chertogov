'use strict';
/* Масла для клинка: могильный иней, жабья желчь и янтарь бури. Меняется сам металл: он седеет, зеленеет или берётся искрами,
   а дерево и кожа рукояти остаются как были. */

const COATS = { rime: 'ice', bile: 'venom', amber: 'storm' }, COATT = 40;
Object.assign(GOODS, {
  rime: { name: 'Могильный иней', what: '40 секунд удары копят лёд. Скованного льдом расколет тяжёлый удар.', verb: 'намазать' },
  bile: { name: 'Жабья желчь', what: '40 секунд удары копят яд. Отравленный бьёт слабее и быстро выдыхается.', verb: 'намазать' },
  amber: { name: 'Янтарь бури', what: '40 секунд удары копят грозу. Молния скачет на соседей, а по воде бьёт всех.', verb: 'натереть' },
});
Object.assign(HOWTO, { rime: 'Растёт на камнях Усыпальницы. Ещё его роняют плакальщицы.', bile: 'Её много на Топи, а носят её утопцы.', amber: 'Лежит там, куда бьёт молния. А после шторма море выносит его на берег.' });
/* мелкие вещи в ладони */
WEAPON.rime = Buf.art(['..www..', '..wbw..', '.wcdcw.', 'wcedccw', 'cedcccb', 'cdcccbb', '.cccbb.'], { w: ELC.ice[4], e: ELC.ice[4], d: ELC.ice[3], c: ELC.ice[2], b: ELC.ice[1] });
WEAPON.bile = Buf.art(['...tt..', '..tttt.', '...oo..', '.aabbc.', 'abeebbc', 'abebbcc', '.bbbcc.'], { t: hex('#6d5638'), o: hex('#3a2c1c'), a: ELC.venom[3], b: ELC.venom[2], c: ELC.venom[1], e: ELC.venom[4] });
WEAPON.amber = Buf.art(['..aab..', '.awabb.', 'awaabbc', 'aaswbbc', 'aabsbcc', '.bbbcc.', '..ccc..'], { a: hex('#f0b040'), b: hex('#c87a1e'), c: hex('#8a4a12'), w: ELC.storm[4], s: hex('#fff6c8') });
/* значки 22×22 для сумки и кнопки */
Object.assign(PITICON, {
  rime: b => {
    const T = ELC.ice, bone = ramp('#6a6350 #a79c80 #d9d0b2'); b.poly([7, 12, 15, 12, 17, 15, 16, 20, 6, 20, 5, 15], bone[1]); b.poly([12, 12, 15, 12, 17, 15, 16, 20, 12, 20], bone[0]); b.rect(6, 12, 10, 1, bone[2]); b.path([7, 16, 9, 18, 12, 16, 14, 18], bone[0]);
    for (const [x, y, X, Y, w] of [[8, 12, 5, 4, 1.6], [11, 12, 11, 1, 2], [14, 12, 17, 5, 1.6]]) { b.poly([x - w, y, X, Y, x + w, y], T[2]); b.poly([x - w, y, X, Y, x - w * .2, y], T[3]); b.path([X, Y + 1, x - w * .4, y - 1], T[4]); }
    for (const [x, y] of [[3, 9], [19, 10], [18, 2]]) b.set(x, y, T[4]);
  },
  bile: b => {
    const T = ELC.venom, L = ramp('#2a2116 #4a3924 #6d5638 #8f744c'); b.ellipse(11, 14, 6.8, 6, (x, y) => T[y < 11 ? 3 : x > 14 ? 1 : 2]); for (const [x, y] of [[7, 13], [13, 11], [10, 17], [15, 15]]) { b.rect(x, y, 2, 2, T[3]); b.set(x, y, T[4]); } b.poly([8, 9, 9, 5, 7, 2, 11, 3, 15, 2, 13, 5, 14, 9], L[2]); b.poly([12, 9, 12, 4, 15, 2, 13, 5, 14, 9], L[1]); b.rect(8, 7, 6, 2, L[0]); b.rect(8, 7, 6, 1, L[3]);
    b.path([5, 18, 4, 21], T[3]); b.set(4, 21, T[4]); b.rect(8, 12, 1, 3, T[4]);
  },
  amber: b => {
    const A = ramp('#5a2a0c #8a4a12 #c87a1e #f0b040 #ffdc82'), Z = ELC.storm; b.poly([6, 6, 11, 2, 17, 5, 19, 12, 15, 19, 8, 19, 3, 13], A[2]); b.poly([13, 3, 17, 5, 19, 12, 15, 19, 11, 19, 14, 11], A[1]); b.poly([6, 6, 11, 2, 12, 6, 7, 11, 3, 13], A[3]); b.path([6, 7, 10, 3], A[4]);
    b.path([13, 5, 9, 11, 13, 11, 9, 18], Z[4], 1.4); b.path([14, 5, 10, 11], Z[3]); b.path([4, 14, 8, 18], A[1]);
  },
});

/* ---------- металл под маслом ---------- */
const _coated = new WeakMap(), COATPAL = { ...ELC, fire: ramp('#5a1a0a #c9481a #ec7c24 #fbb044 #ffecb0') };
/* сталь — серая или голубая; тёплое — дерево, кожа, латунь */
const isSteel = c => { const r = c & 255, q = c >> 8 & 255, b = c >> 16 & 255; return r - b < 30 && Math.max(r, q, b) > 46; };
function coatArt(src, k) {
  let M = _coated.get(src); if (!M) _coated.set(src, M = {}); if (M[k]) return M[k]; const w = src.w, h = src.h, b = new Buf(w, h), T = COATPAL[k]; b.d.set(src.d); let n = 0; for (const c of src.d) if (c && isSteel(c)) n++; const own = n > 14 ? c => isSteel(c) : (c, x) => x > w * .45;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = src.get(x, y); if (!c || !own(c, x)) continue; const l = elLum(c), v = vnoise(x / 3.1, y / 2.3, 71), top = !src.get(x, y - 1), low = !src.get(x, y + 1);
    if (k === 'ice') { b.set(x, y, mix(c, T[clamp(l * 4.2 + v * 1.4 - .3, 1, 4) | 0], .8)); if ((top || low) && hash2(x, y, 72) < .3) b.set(x, top ? y - 1 : y + 1, T[hash2(x, y, 73) < .5 ? 4 : 3]); }
    else if (k === 'venom') { b.set(x, y, v > .36 ? T[clamp(l * 3.6 + v * 1.2 - .3, 0, 4) | 0] : mix(c, T[1], .4)); if (low && hash2(x, 5, 74) < .2) { b.set(x, y + 1, T[3]); if (hash2(x, 6, 74) < .5) b.set(x, y + 2, T[4]); } }
    else if (k === 'storm') b.set(x, y, top || low ? T[top ? 4 : 3] : mix(c, T[2], v > .6 ? .85 : .42));
    else b.set(x, y, top ? T[hash2(x >> 1, y, 75) < .5 ? 4 : 3] : low ? T[2] : mix(c, T[v > .52 ? 3 : 1], .3 + v * .35));
  } return M[k] = b;
}
COATB = W => { const k = P.coat ? P.coat.k : P.burn > 0 ? 'fire' : ''; return k ? coatArt(W.b, k) : W.b; };
ARMS.brand.el = ['fire', .2]; /* угли в клинке греют и без смолы */
/* цвет того, чем мажут */
const smearRamp = () => COATS[P.item] ? ELC[COATS[P.item]].slice(1) : C.ember;
/* клинок намазан */
function coatOn(id) {
  const k = COATS[id], T = ELC[k], g0 = ground(P.x); P.burn = 0; P.coat = { k, t: COATT }; lamp(P.x + P.face * 14, g0 - 30, 84, css(T[3]), .36); snd(k === 'ice' ? 'elIce' : k === 'venom' ? 'elVenom' : 'zap', P.x, .6);
  for (let i = 0; i < 18; i++) { const u = Math.random(); part(P.tip ? lerp(P.wx(P.hand[0]), P.wx(P.tip[0]), .2 + u * .8) : P.x + P.face * 20, P.tip ? lerp(P.wy(P.hand[1]), P.wy(P.tip[1]), .2 + u * .8) : g0 - 30, rnd(-26, 26), rnd(-44, 10), rnd(.3, .8), pick(T.slice(2)), { g: k === 'venom' ? 160 : 30, glow: k !== 'venom', floor: false }); }
}
Object.assign(SFX, { zap: (v, p, a) => { a.n({ f: 5600, f2: 2200, d: .05, a: .002, v: .4 * v, q: 1.2, pan: p }); a.n({ f: 3400, f2: 5200, d: .04, a: .002, v: .3 * v, q: 2, dl: .06, pan: p }); a.o({ w: 'square', f: 96, f2: 180, d: .09, v: .1 * v, lp: 1200, pan: p }); } }); VARY.zap = .12; LOUD.zap = 1.6;
