'use strict';
/* Знаки приёмов: простой резной рисунок на каждое оружие. Он загорается на кнопке «Сильный», когда щит поднят и руна готова, вспыхивает за спиной в начале приёма и стоит в сумке рядом с его именем. */

const ASN = 26, ASMASK = {
  /* сокол падает камнем: крылья сложены назад */
  sword: b => { b.poly([21, 10.4, 15, 6.6, 2, .6, 6.4, 5.4, 2.6, 5.4, 7.4, 8.8, 4.6, 9.4, 12, 13], 1); b.poly([21, 15.6, 15, 19.4, 2, 25.4, 6.4, 20.6, 2.6, 20.6, 7.4, 17.2, 4.6, 16.6, 12, 13], 1); b.capsule(8, 13, 1.7, 19, 13, 3.1, 1); b.ellipse(20.4, 13, 3.4, 3.1, 1); b.poly([22.6, 11, 26, 13.6, 22.4, 15.4], 1); b.poly([8, 11.4, .6, 10.4, 2.6, 13, .6, 15.6, 8, 14.6], 1); b.rect(20, 11, 2, 2, 0); b.path([15, 9.6, 8, 7], 2); b.path([15, 16.4, 8, 19], 2); },
  /* веер копий из одной руки */
  spear: b => { for (const [a, l] of [[-78, 20], [-58, 23], [-38, 25], [-18, 23], [2, 20]]) { const q = a * RAD, c = Math.cos(q), s = Math.sin(q), x = 3, y = 21, X = x + c * l, Y = y + s * l; b.path([x + c * 4, y + s * 4, X - c * 5, Y - s * 5], 1, a === -38 ? 2 : 1); b.poly([X, Y, X - c * 6 - s * 2.3, Y - s * 6 + c * 2.3, X - c * 4.6, Y - s * 4.6, X - c * 6 + s * 2.3, Y - s * 6 - c * 2.3], 1); } b.ellipse(3.6, 21, 2.6, 2.6, 1); },
  /* медвежья лапа */
  axe: b => { b.poly([6, 17, 8.4, 13.4, 13, 12, 17.6, 13.4, 20, 17, 19.4, 22, 16, 23.6, 13, 22.6, 10, 23.6, 6.6, 22], 1); for (const [x, y, r, h] of [[4.4, 11.4, 2.2, 3], [9.6, 7.8, 2.4, 3.3], [16.4, 7.8, 2.4, 3.3], [21.6, 11.4, 2.2, 3]]) { b.ellipse(x, y, r, h, 1); b.poly([x - 1.3, y - h - .4, x + (x < 13 ? -1 : 1) * .6, y - h - 5, x + 1.3, y - h - .4], 1); } },
  /* язык огня с тремя зубцами */
  brand: b => { b.poly([13.6, .4, 15, 5.4, 19.4, 9, 21.6, 6, 23.6, 13.6, 22.4, 20, 18, 24.4, 13, 25.6, 7.6, 24.4, 3.4, 20.4, 2.4, 14.6, 4.6, 9.6, 6.6, 12.4, 8.6, 11.4, 8.4, 5.6], 1); b.poly([13.4, 11.6, 14.8, 15, 17.6, 17, 17.4, 21, 13, 23.8, 8.8, 21.4, 8.2, 17.6, 10.6, 16.4], 2); b.poly([13, 17.6, 15, 20.4, 13, 22.6, 11, 20.6], 1); },
  /* ледяные зубья из земли */
  great: b => { b.poly([9, 22, 9.6, 8, 13.4, .6, 16.4, 8, 17, 22], 1); b.poly([1.6, 22, 1, 14.4, 3.4, 8.4, 7.4, 14, 8.4, 22], 1); b.poly([17.8, 22, 19, 13, 22.6, 6.4, 24.6, 13.6, 24.6, 22], 1); b.path([13, 3, 13, 21], 2); b.path([4, 11, 4.6, 21], 2); b.path([22, 9.4, 21.4, 21], 2); b.rect(0, 23, 26, 2, 1); },
  /* капюшон с двумя глазами: левая половина уже рассыпается квадратами */
  seax: b => { b.poly([13, .4, 18.6, 3, 22.4, 9, 23, 15, 25.4, 20, 25.4, 25.4, .6, 25.4, .6, 20, 3, 15, 3.6, 9, 7.4, 3], 1); b.poly([13, 6, 17.6, 7.6, 19.4, 12.4, 17.6, 18.4, 13, 20.6, 8.4, 18.4, 6.6, 12.4, 8.4, 7.6], 0); b.rect(8, 12, 3, 3, 1); b.rect(15, 12, 3, 3, 1); for (let y = 0; y < ASN; y++) for (let x = 0; x < 8; x++) { const q = hash2(x >> 1, y >> 1, 5), k = (8 - x) / 8; if (q < k * .92 && !(x >= 8)) b.set(x, y, 0); } for (const [x, y] of [[0, 3], [1, 9], [3, 0], [0, 14]]) b.rect(x, y, 2, 2, 1); b.path([20.6, 16, 21.6, 25], 2); },
  /* две вороньи головы смотрят в разные стороны */
  hatchet: b => { for (const F of [-1, 1]) { const X = u => 13 + F * u; b.poly([X(0), 8, X(2), 5, X(5.4), 4, X(8), 5.2, X(9.4), 7.4, X(13), 11.4, X(9.6), 11, X(7.4), 12, X(6.6), 15.4, X(8), 20, X(5.6), 19.4, X(6), 25, X(3.4), 22.6, X(2.6), 25.6, X(0), 22], 1); b.rect(F > 0 ? 18 : 6, 7, 2, 2, 0); b.path([X(8.6), 9.6, X(11.6), 11.4], 2); } b.rect(12, 6, 2, 20, 0); b.path([13, 1, 13, 4], 1, 2); b.rect(10, 2, 6, 2, 1); },
  /* шар на цепи идёт по кругу */
  flail: b => { let p = null; for (let i = 0; i <= 44; i++) { const u = i / 44, a = -2.5 + u * TAU * .8, r = 9.4, q = [11.6 + Math.cos(a) * r, 13.6 + Math.sin(a) * r]; if (p && i > 2 && i < 38) b.capsule(p[0], p[1], .3 + u * 1.5, q[0], q[1], .3 + u * 1.5, i % 9 < 7 ? 1 : 0); p = q; } const X = 5.6, Y = 6.4; for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .39, c = Math.cos(a), s = Math.sin(a); b.poly([X + c * 7.4, Y + s * 7.4, X + c * 3 - s * 1.7, Y + s * 3 + c * 1.7, X + c * 3 + s * 1.7, Y + s * 3 - c * 1.7], 1); } b.ellipse(X, Y, 4.6, 4.6, 1); b.ellipse(X + .6, Y + .8, 1.6, 1.6, 2); for (const [x, y] of [[9.6, 10], [11.4, 11.8], [13.2, 13.6]]) b.rect(Math.floor(x), Math.floor(y), 2, 2, 1); },
  /* молот над наковальней */
  maul: b => { b.poly([3, 18.4, 21, 18.4, 25.6, 20, 18, 21.6, 16.4, 23, 18.6, 25.4, 7, 25.4, 9.4, 23, 8, 21, 3, 20.4], 1); b.poly([8.4, 5, 19.6, 1.6, 22, 9.6, 10.8, 13], 1); b.path([9.4, 9.4, 1, 12.4], 1, 2); for (const [x, y, X, Y] of [[12, 15.4, 10, 13.6], [15.4, 15.6, 15.4, 13.4], [19, 15, 21, 12.8], [22.6, 16.4, 25, 15.2]]) b.path([x, y, X, Y], 1); b.path([12, 5.6, 18, 3.8], 2); },
  /* рыбина и острога */
  harpoon: b => { b.poly([1, 14, 5, 9.4, 11, 7.6, 16.4, 10, 20.4, 13, 25.4, 8.4, 24, 14.4, 25.4, 20.6, 20.2, 16, 16, 18.8, 10.6, 20.4, 5, 18.4], 1); b.rect(5, 12, 2, 2, 0); b.path([9.4, 10.4, 10.8, 14, 9.4, 17.6], 2); b.path([13, 11, 14, 14, 13, 17], 2); b.path([13, 0, 13, 6.6], 1, 2); b.poly([10.6, 5.6, 13.6, 10, 16.4, 5.6], 1); },
  /* солнце встаёт из-за края */
  dawn: b => { b.ellipse(13, 19, 6.6, 6.6, 1); b.rect(0, 20, 26, 6, 0); b.rect(0, 20, 26, 2, 1); b.rect(4, 23, 18, 1, 1); for (let i = 0; i < 7; i++) { const a = Math.PI + (i + .5) * Math.PI / 7, c = Math.cos(a), s = Math.sin(a), l = i % 2 ? 14 : 17.6; b.path([13 + c * 9, 19 + s * 9, 13 + c * l, 19 + s * l], 1, i % 2 ? 1 : 2); } },
  /* пила рвёт */
  saw: b => { for (let y = 0; y < ASN; y++) for (let x = 0; x < ASN; x++) { const dx = x + .5 - 13, dy = y + .5 - 13, r = Math.hypot(dx, dy), a = (Math.atan2(dy, dx) / TAU * 11 + 11) % 1, R = 8.8 + (1 - a) * 3.8; if (r < R && r > 2.6 && !(r > 4.6 && r < 5.6)) b.set(x, y, 1); } },
  anchor: b => { b.ellipse(13, 3.6, 3, 3, 1); b.ellipse(13, 3.6, 1.2, 1.2, 0); b.rect(12, 6, 3, 17, 1); b.rect(7, 8, 13, 2, 1); let p = null; for (let i = 0; i <= 20; i++) { const a = .16 * Math.PI + i / 20 * Math.PI * .68, q = [13.4 + Math.cos(a) * 10.6, 13 + Math.sin(a) * 10.4]; if (p) b.capsule(p[0], p[1], 1.5, q[0], q[1], 1.5, 1); p = q; } b.poly([.6, 19.6, 3, 12.6, 7.4, 18.6], 1); b.poly([26, 19.6, 23.6, 12.6, 19.2, 18.6], 1); },
  bolt: b => { b.poly([15.6, 0, 6, 13.4, 12, 13.4, 8.4, 26, 20.4, 10.4, 14, 10.4, 19.6, 0], 1); b.path([3, 4, 5, 8], 1); b.path([22, 17, 24, 22], 1); },
};
const _asgn = {};
/* tone: 'on' — горит, 'dim' — чуть теплится */
function artSign(id, tone = 'on') {
  const key = id + tone; if (_asgn[key]) return _asgn[key]; const M = new Buf(ASN, ASN), T = RUNELIT.str, b = new Buf(ASN + 2, ASN + 2); (ASMASK[id] || ASMASK.sword)(M); const d = M.d, at = (x, y) => x < 0 || y < 0 || x >= ASN || y >= ASN ? 0 : d[y * ASN + x];
  for (let y = 0; y < ASN; y++) for (let x = 0; x < ASN; x++) { const m = at(x, y); if (!m) continue; const top = !at(x, y - 1) || !at(x - 1, y), low = !at(x, y + 1) || !at(x + 1, y), r = Math.hypot(x - 13, y - 13) / 13; let k = m === 2 ? 2 : top ? 7 : low ? 4 : r < .5 ? 6 : 5; if (tone === 'dim') k = m === 2 ? 1 : top ? 4 : low ? 2 : 3; b.d[(y + 1) * (ASN + 2) + x + 1] = T[k]; }
  return _asgn[key] = b.outline(INK);
}
/* кнопка с горящим знаком: тёмное дно, свет от резьбы */
function artKey(id) { const n = 50, M = medal(n, { face: 'coal' in KEYFACE ? 'coal' : 'slate' }), s = artSign(id), k = new Buf(n, n + 2), T = RUNELIT.str; for (let y = 5; y < n - 5; y++) for (let x = 5; x < n - 5; x++) { const r = Math.hypot(x - 24.5, y - 24.5); if (r > 19) continue; const c = M.d[y * n + x]; if (c) M.d[y * n + x] = mix(c, T[2], .5 * (1 - r / 21)); } k.blit(s, 11, 11); M.blit(k, 0, 0); return M; }
/* приём под рукой: щит поднят и руны хватает — на «Сильном» горит знак приёма */
const artId = () => G.fall ? 'dawn' : BAG.arm;
const artUpNow = () => P.state === 'art' || I.down.block && !P.held && artReady();
/* та же бляха на компьютере: клетка с оружием меняет рисунок */
const _artCells = new Map();
function artCell(id) { let c = _artCells.get(id); if (!c) { c = medal(34, { face: 'slate', rw: 3, seed: 5 }).canvas(); c.getContext('2d').drawImage(artSign(id).canvas(), 3, 4); _artCells.set(id, c); } return c; }
/* руна налилась до половины: этого уже хватает на приём */
const ARTHOW = () => V.touch ? `Держи «${gunOn() ? 'Выстрел' : 'Щит'}» и бей «Сильным»` : gunOn() ? I.pad ? 'Держи LT и бей тяжёлым RT' : 'Держи L и бей тяжёлым K' : I.pad ? 'Держи щит LT и бей тяжёлым RT' : 'Держи щит L и бей тяжёлым K';
function halfRune() {
  if (!artNow()) return; snd('gem2', undefined, .3); signAt('str', 0, -56, { who: P, z: .42, d: .62 }); if (G.fall || G.taken.art || (G.seen.art | 0) >= 5 || G.lesson || G.tip && G.tip.s) return;
  G.seen.art = (G.seen.art | 0) + 1; hint(ARTHOW(), `Приём «${artNow().name}»`, 7); if (G.tip) G.tip.art = 1;
}
/* знак вспыхивает за спиной в начале приёма и осыпается искрами */
function flashSign(id) {
  const c = artSign(id), cv = c.canvas(), T = RUNELIT.str; putFx({ d: .62, x: P.x, y: P.y - 58, back(q, u, SX, SY) { const a = u < .16 ? u / .16 : 1 - Math.max(0, u - .42) / .58; g.globalAlpha = a * .62; g.drawImage(cv, Math.round(SX(q.x)) - 14, Math.round(SY(q.y - u * 6)) - 14); g.globalAlpha = 1; } });
  if (!G.calm) for (let i = 0; i < 9; i++) part(P.x + rnd(-12, 12), P.y - 58 + rnd(-10, 10), rnd(-12, 12), rnd(-30, -6), rnd(.35, .8), T[pick([4, 5, 6])], { g: -10, glow: true, floor: false });
}
