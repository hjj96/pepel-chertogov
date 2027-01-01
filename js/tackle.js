'use strict';
/* Снасть Топи в деле: гарпун на верёвке, вороний плащ, шлем с бармицей, лунный щит и узда водяного коня. */

/* dart — доля раны от стрел и копий, mirror — щит возвращает стрелы, wing — плащ раскрывается крыльями */
{ const more = { dart: 1, mirror: 0, wing: 0 }; Object.assign(MOD, more); Object.assign(MOD0, more); }
Object.assign(PERK, { 'head:spect': { dart: -.5 }, 'shield:moon': { mirror: 1 }, 'cape:raven': { wing: 1 } });
RACK.head.push('spect'); RACK.cape.push('raven'); RACK.shield.push('moon'); QUIVER.push('harpoon'); PRIZES.push('harpoon', 'shield:moon');
Object.assign(HOWTO, {
  'head:spect': 'Сундук на полатях чертога, что утонул в Топи.', 'cape:raven': 'Над Топью есть большое гнездо. Допрыгнуть поможет жаба.', 'shield:moon': 'Щит лежит на дне омута. Его стережёт хозяин топи.',
  harpoon: 'Рыболов на краю Топи сто зим ловит одни сапоги. Подсеки за него.',
});
Object.assign(WEAR.cape.raven, { what: 'Держи прыжок, пока падаешь: плащ раскроется крыльями, и ты спланируешь.' });
Object.assign(LOUD, { hookCast: 1.6, twang: 1.5, ropeRun: 1.4, wingOpen: 1.6, moonRing: 1.3 });
Object.assign(SFX, {
  hookCast: (v, p, a) => { a.n({ f: 700, f2: 3600, d: .15, a: .015, v: .34 * v, q: 1.2, pan: p }); a.n({ f: 3400, f2: 1700, d: .34, a: .04, v: .09 * v, q: 3, pan: p }); a.o({ w: 'triangle', f: 210, f2: 90, d: .1, v: .2 * v, pan: p }); },
  twang: (v, p, a) => { a.o({ w: 'triangle', f: 172, f2: 104, d: .26, v: .3 * v, pan: p }); a.o({ w: 'sawtooth', f: 344, f2: 330, d: .12, v: .06 * v, lp: 900, pan: p }); a.n({ f: 1200, f2: 400, d: .06, v: .2 * v, q: 1.5, pan: p }); },
  ropeRun: (v, p, a) => { a.n({ f: 420, f2: 2600, d: .32, a: .05, v: .24 * v, q: 1.1, pan: p }); for (let i = 0; i < 5; i++) a.o({ w: 'square', f: 120 + i * 18, d: .02, v: .05 * v, lp: 700, dl: i * .05, pan: p }); },
  wingOpen: (v, p, a) => { a.n({ f: 260, f2: 900, d: .2, a: .03, v: .4 * v, q: .8, pan: p }); a.n({ f: 1500, f2: 700, d: .14, a: .01, v: .14 * v, q: 1, dl: .03, pan: p }); a.o({ w: 'sine', f: 110, f2: 62, d: .16, v: .24 * v, pan: p }); },
  moonRing: (v, p, a) => { for (const [f, t] of [[1318, 0], [1976, .02], [2637, .05]]) a.o({ w: 'sine', f, d: .5, v: .1 * v, dl: t, pan: p }); },
});

/* ---------- гарпун: приёмы ---------- */
/* Несут на плече, колют из-за плеча. Второй удар цепляет зубцом и дёргает врага к себе, сильный — бросок на верёвке */
const HP_IDLE = pose({ ln: 0, ax: 8, ay: 7.4, ab: 5, wa: -158, bx: 8, by: 9 }), HP_RUN = { ax: 5, ay: 5.4, ab: 5, wa: -163 }, HP_BLOCK = { ax: -8, ay: -11, ab: -5, wa: 7 };
const HP_AIM = { ln: -10, hx: -5, hy: 3, tw: -1, hdx: -1, ax: -11, ay: -12, ab: -5, wa: 0, bx: 16, by: -2, bb: 1, sf: .55, f1x: 10, f2x: -10 };
{
  const E1 = { ln: 11, hx: 7, hy: 3.4, tw: .7, hdx: 1, hdy: .6, ax: 15, ay: 5, ab: 2, wa: 3, bx: -7, by: 6, f1x: 16, f2x: -11, f2p: -.5 }, E2 = { ln: -7, hx: -1, hy: 3.4, tw: -.5, hdx: -1, ax: 1, ay: 6, ab: 6, wa: -8, two: 1, f1x: 18, f2x: -7 }, end = (n, t) => ANIM[n].slice(0, -1).concat([[t, HP_IDLE]]);
  Object.assign(ANIM, {
    /* с плеча древко ложится над плечом — и укол сверху вниз */
    hp1: [[0, HP_IDLE], K(.07, { ln: -3, hx: -2, hy: 1.4, tw: -.6, ax: -7, ay: -9, ab: -5, wa: -34, bx: 13, by: 3, sf: .75, f1x: 5, f1y: -2, f2x: -7 }, easeOut), K(.115, { ln: -8, hx: -4, hy: 2.2, tw: -1, hdx: -1, ax: -12, ay: -10, ab: -5, wa: 4, bx: 15, by: 2, sf: .8, f1x: 7, f1y: -5, f1p: .2, f2x: -8 }, easeOut), K(.185, { ln: 13, hx: 9, hy: 3.2, tw: 1, hdx: 2, hdy: .6, ax: 19, ay: 2.2, ab: 0, wa: 0, bx: -9, by: 5, f1x: 18, f2x: -11, f2p: -.7 }, stab), K(.26, { ln: 12, hx: 8, hy: 3.2, tw: .9, hdx: 1.4, ax: 17, ay: 3, ab: 1, wa: 1, bx: -8, by: 5, f1x: 17, f2x: -11, f2p: -.6 }, easeOut), K(.34, E1), [.62, HP_IDLE]],
    /* низкий укол, зубец зацепил — рывок всем телом назад */
    hp2: [K(0, E1), K(.06, { ln: 2, hx: 0, hy: 4, tw: -.7, ax: -9, ay: 8, ab: 7, wa: -2, bx: 12, by: 4, f1x: 11, f1y: -3, f2x: -9 }, easeOut), K(.09, { ln: 0, hx: -1, hy: 4.4, tw: -1, ax: -12, ay: 8, ab: 7, wa: 0, bx: 13, by: 3, f1x: 12, f1y: -6, f2x: -10 }, easeOut), K(.155, { ln: 14, hx: 11, hy: 4.4, tw: 1, hdx: 2.6, ax: 18, ay: 4, ab: 1, wa: 0, two: 1, f1x: 22, f2x: -13, f2p: -.8 }, stab), K(.215, { ln: 13, hx: 10.6, hy: 4.4, tw: 1, hdx: 2, ax: 17, ay: 4, ab: 1, wa: -1, two: 1, f1x: 22, f2x: -13, f2p: -.7 }), K(.305, { ln: -11, hx: -2, hy: 3.8, tw: -.8, hdx: -1.4, ax: -1, ay: 6, ab: 6, wa: -9, two: 1, f1x: 19, f1p: .25, f2x: -7 }, easeOut), K(.4, E2), [.68, HP_IDLE]],
    /* конец серии: обеими руками из-за головы, с шагом */
    hp3: [K(0, E2), K(.09, { ln: -8, hx: -3, hy: 1.4, tw: -.8, ax: -6, ay: -11, ab: -5, wa: -26, two: 1, f1x: 10, f1y: -6, f2x: -8 }, easeOut), K(.165, { ln: -12, hx: -4, hy: .4, tw: -1, hdx: -1.4, ax: -10, ay: -14, ab: -5, wa: 12, two: 1, f1x: 12, f1y: -10, f1p: .3, f2x: -8, f2y: -1, f2p: -.5 }, easeOut), K(.24, { ln: 16, hx: 12, hy: 4.8, tw: 1, hdx: 3, hdy: 1, ax: 18, ay: 3.8, ab: 1, wa: 5, two: 1, f1x: 24, f2x: -14, f2p: -.8 }, stab), K(.44, { ln: 14, hx: 11, hy: 4.6, tw: .9, hdx: 2, hdy: 1, ax: 16, ay: 5.4, ab: 2, wa: 7, two: 1, f1x: 23, f2x: -13, f2p: -.7 }), [.76, HP_IDLE]],
    /* с разбега: древко слетает с плеча вперёд */
    hpRun: [K(0, { ln: 6, hx: 2, hy: 1, hdx: .6, ...HP_RUN, f1x: 9, f2x: -7 }), K(.06, { ln: 0, hx: 0, hy: 1, tw: -.8, ax: -9, ay: -10, ab: -5, wa: -24, bx: 13, by: 2, f1x: 12, f1y: -5, f2x: -8, f2p: -.3 }, easeOut), K(.1, { ln: -5, hx: 0, hy: -1, tw: -1, ax: -13, ay: -11, ab: -5, wa: 3, bx: 15, by: 1, f1x: 16, f1y: -10, f1p: .3, f2x: -8, f2y: -3, f2p: -.8 }, easeOut), K(.17, { ln: 16, hx: 12, hy: 4.4, tw: 1, hdx: 3, hdy: 1, ax: 21, ay: 2.4, ab: 0, wa: 0, bx: -13, by: 3, f1x: 24, f2x: -15, f2p: -.8 }, stab), K(.34, { ln: 14, hx: 11, hy: 4.2, tw: 1, hdx: 2, hdy: 1, ax: 19, ay: 4.4, ab: 1, wa: 2, bx: -11, by: 4, f1x: 23, f2x: -15, f2p: -.7 }), [.66, HP_IDLE]],
    hpRise: end('pike2', .54),
    hpPoke: [[0, { ...P_BLOCK, ...HP_BLOCK }], K(.05, { ...P_BLOCK, ln: -4, hx: -2, tw: -.8, ax: -12, ay: -11, ab: -5, wa: 5, f1y: -2 }, easeOut), K(.085, { ...P_BLOCK, ln: -5, hx: -2, tw: -1, ax: -14, ay: -11, ab: -5, wa: 6, f1y: -3 }, easeOut), K(.145, { ...P_BLOCK, ln: 8, hx: 6, hy: 2.8, tw: .8, bx: 11, by: 5, ax: 18, ay: 2, ab: -1, wa: 3, f1x: 14, f2x: -9, f2p: -.4 }, stab), K(.23, { ...P_BLOCK, ln: 6, hx: 5, hy: 2.4, tw: .6, bx: 11, by: 5, ax: 16, ay: 2.6, ab: -1, wa: 4, f1x: 13, f2x: -9 }), [.4, { ...P_BLOCK, ...HP_BLOCK }]],
    /* в воздухе — вниз и вперёд */
    hpAir: [K(0, { ln: -3, hx: -1, tw: -.7, ax: -6, ay: -11, ab: -5, wa: -40, bx: 13, by: 1, f1x: 6, f1y: -8, f1p: .2, f2x: -5, f2y: -4, f2p: -.9 }), K(.075, { ln: -9, hx: -2, tw: -1, hdx: -1, ax: -11, ay: -13, ab: -5, wa: 22, bx: 14, by: 0, f1x: 7, f1y: -9, f1p: .2, f2x: -6, f2y: -5, f2p: -1 }, easeOut), K(.145, { ln: 15, hx: 4, tw: 1, hdx: 2, hdy: 1.4, ax: 15, ay: 11, ab: 1, wa: 34, bx: -10, by: 3, f1x: 3, f1y: -6, f1p: -.3, f2x: -9, f2y: -7, f2p: -1.2 }, stab), K(.27, { ln: 13, hx: 3, tw: .9, hdx: 2, hdy: 2, ax: 13, ay: 12.6, ab: 2, wa: 37, bx: -9, by: 4, f1x: 4, f1y: -5, f2x: -8, f2y: -6, f2p: -1.1 }), K(.46, { ln: 6, hdy: 2, ax: 8, ay: 5, ab: 4, wa: -20, bx: 2, by: 7, f1x: 6, f1y: -2, f2x: -5, f2y: -4, f2p: -.6 })],
    /* замах: древко над плечом, щит указывает цель; бросок всем телом */
    hpWind: [[0, HP_IDLE], K(.17, { ln: -4, hx: -3, hy: 2, tw: -.6, ax: -7, ay: -11, ab: -5, wa: -36, bx: 13, by: 1, bb: 2, sf: .7, f1x: 7, f1y: -2, f2x: -8 }), K(.34, HP_AIM)],
    hpCast: [K(0, HP_AIM), K(.03, { ln: -11, hx: -2, hy: 1, tw: -1, hdx: -1, ax: -13, ay: -12, ab: -5, wa: 0, bx: 16, by: -2, bb: 1, sf: .5, f1x: 15, f1y: -7, f1p: .2, f2x: -11, f2p: -.4 }, easeOut), K(.085, { ln: 15, hx: 10, hy: 3.8, tw: 1, hdx: 2.4, hdy: .8, ax: 19, ay: -4, ab: 0, wa: 2, bx: -10, by: 5, sf: .4, f1x: 21, f2x: -13, f2p: -.7 }, stab), K(.3, { ln: 13, hx: 9, hy: 3.8, tw: .8, hdx: 2, ax: 17, ay: -1, ab: 1, wa: 4, bx: -8, by: 6, sf: .4, f1x: 20, f2x: -12, f2p: -.6 })],
    hpSky: [K(0, { ln: -7, hx: -1, tw: -1, hdx: -1, ax: -10, ay: -13, ab: -5, wa: -20, bx: 15, by: -3, bb: 1, sf: .5, f1x: 6, f1y: -7, f1p: .1, f2x: -5, f2y: -4, f2p: -.8 }), K(.06, { ln: 12, hx: 3, tw: 1, hdx: 2, ax: 17, ay: -9, ab: 0, wa: -20, bx: -9, by: 5, sf: .4, f1x: 3, f1y: -5, f1p: -.4, f2x: -8, f2y: -6, f2p: -1.1 }, stab), K(.3, { ln: 9, hx: 3, tw: .8, hdx: 2, ax: 16, ay: -8, ab: 0, wa: -16, bx: -7, by: 6, sf: .4, f1x: 3, f1y: -5, f2x: -7, f2y: -5, f2p: -1 })],
  });
  const T = { thrust: true };
  Object.assign(ARMS.harpoon, {
    name: 'Гарпун китобоя', what: 'Сильный удар бросает его на верёвке: лёгкого врага тянет к тебе, а тебя — к великану или на уступ.', pips: [3, 5, 3], wt: 4, rip: 'pikeRip', wind: 'hpWind', reach: 58, rope: true,
    hold: { idle: { ...HP_IDLE }, run: { ...HP_RUN }, block: { ...HP_BLOCK } },
    sway: (p, s, t) => hookSway(p, s, t),
    mv: {
      atk1: { ...T, anim: 'hp1', from: .165, to: .24, reach: 68, dmg: 19, poise: 14, st: 14, chain: .3, roll: .27, dash: [.1, .18, 185], next: 'atk2', cut: 8, w: 1.2, gap: 39 },
      atk2: { ...T, anim: 'hp2', hits: [{ from: .14, to: .205, k: .8, cut: 2 }, { from: .24, to: .3, k: .6, reach: 78, cut: -24, w: 1.3, push: -205 }], from: .14, to: .3, reach: 70, dmg: 17, poise: 12, st: 16, chain: .36, roll: .33, dash: [.08, .16, 190], next: 'atk3', cut: 2, w: 1.1, gap: 42 },
      atk3: { ...T, anim: 'hp3', hits: [{ from: .215, to: .3, fell: true }], from: .215, to: .3, reach: 70, dmg: 34, poise: 34, st: 21, chain: .5, roll: .45, dash: [.12, .235, 260], next: 'atk1', cut: 16, w: 1.9, gap: 41, big: true },
      poke: { ...T, anim: 'hpPoke', from: .13, to: .205, reach: 62, dmg: 14, poise: 10, st: 13, chain: .27, roll: .24, dash: [.09, .15, 60], next: 'poke', cut: 9, gap: 35 },
      lunge: { ...T, anim: 'hpRun', from: .155, to: .26, reach: 74, dmg: 29, poise: 29, st: 20, chain: .44, roll: .38, dash: [.02, .165, 330], next: 'atk2', cut: 8, w: 1.7, gap: 42 },
      rise: { ...T, anim: 'hpRise', rate: 1.2, from: .115, to: .185, reach: 68, dmg: 21, poise: 18, st: 14, chain: .27, roll: .24, dash: [.02, .13, 190], next: 'atk1', cut: -8, w: 1.2, gap: 39 },
      counter: { ...T, anim: 'hpRise', rate: 1.05, from: .135, to: .215, reach: 70, dmg: 31, poise: 34, st: 17, chain: .38, roll: .34, dash: [.03, .165, 205], next: 'atk3', cut: -4, w: 1.7, gap: 40, shove: .04 },
      air: { ...SWORD.air, ...T, anim: 'hpAir', from: .13, to: .26, reach: 60, dmg: 25, poise: 23, gap: 34, cut: 34, smear: null },
      plunge: { ...SWORD.plunge, reach: 40, back: 28, dmg: 43 },
      smash: { ...T, anim: 'hpCast', wind: .26, from: .06, to: .06, reach: 40, dmg: 22, poise: 22, st: 20, chain: 9, roll: 9, dash: [0, .06, 120], next: 'atk1', cut: 2, w: 1.6, gap: 60, wave: () => castHook() },
    },
  });
}

/* ---------- верёвка ---------- */
/* Гарпун летит прямо и тянет линь. fly — летит, bite — вошёл, верёвка натянулась; дальше pull — враг летит к герою,
   zip — герой летит по верёвке, home — гарпун возвращается в руку */
const HOOK = { s: '', t: 0 }, LINE = [132, 200], HOOKV = 700, HOOKLEN = 50; busyRegen.haul = 1; Object.assign(BLEND, { haul: .05 });
const handX = () => P.hand ? P.wx(P.hand[0]) : P.x + P.face * 14, handY = () => P.hand ? P.wy(P.hand[1]) : P.y - 34;
/* пройдёт ли тело по прямой: в подземелье мешает порода и закрытые двери, снаружи — склон */
function clearLine(x0, y0, x1, y1, tall) {
  const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 8)); if (!DEEP) { for (let i = 1; i < n; i++) { const u = i / n; if (lerp(y0, y1, u) > ground(lerp(x0, x1, u)) + 1) return false; } return true; }
  for (const q of WALLS) if (!q.off && (x0 < q.x0) !== (x1 < q.x0)) { const h = -lerp(y0, y1, (q.x0 - x0) / (x1 - x0)); if (h + 30 > q.h0 && h < q.h1) return false; }
  for (let i = 1; i < n; i++) { const u = i / n, x = lerp(x0, x1, u), h = -lerp(y0, y1, u); if (rockAt(x, h + 2) || tall && (rockAt(x, h + 20) || rockAt(x, h + 36))) return false; } return true;
}
/* во что полетит гарпун: сперва враг впереди, потом край уступа. sky — бросок из прыжка */
function hookAim(k = 1, sky = false) {
  const F = P.face, X = P.x + F * 8, Y = P.y - 36, R = lerp(LINE[0], LINE[1], k); let best = null, bs = 1e9;
  for (const f of G.foes) {
    if (!foeAlive(f) || f.state === 'chest' || (f.sink || 0) > 18 || (f.fade ?? 1) < .4) continue; const y = f.y - (f.boss ? 44 : f.state === 'down' ? 8 : f.mid || 22), dx = (f.x - X) * F, dy = y - Y; if (dx < 14 || dx > R + f.r || Math.abs(dy) > dx * 1.1 + 24) continue;
    if (DEEP && !clearLine(P.x, P.y - 30, f.x, y)) continue; const q = Math.hypot(dx, dy) + (f.aware ? 0 : 30); if (q < bs) { bs = q; best = { f, x: f.x, y }; }
  }
  if (best && !sky) return best; let edge = null; bs = 1e9; const h0 = -P.y, lo = G.inBoss ? ARENA.x0 + 10 : 46, hi = G.inBoss ? ARENA.x1 - 12 : G.bossDead ? LAND.hi || ARENA.x1 - 12 : FOGX - 40;
  for (const l of LEDGES) {
    if (l.off || l.slip) continue; const e = F > 0 ? l.x0 : l.x1, dx = (e - P.x) * F; if (dx < -4 || dx > R || e < lo || e > hi || l.x1 - l.x0 < 14) continue; const h = hOf(l, e + F * 2), up = h - h0; if (up > 158 || up < (sky ? -14 : 30) && !(dx > 86 && up > -24)) continue;
    const d = Math.hypot(dx, up - 34); if (d > R + 6) continue; if (LEDGES.some(q => q !== l && !q.off && e - F * 5 > q.x0 && e - F * 5 < q.x1 && Math.abs(hOf(q, e - F * 5) - h) < 9) || !DEEP && heightAt(e - F * 7) > h - 22) continue;
    if (DEEP && (rockAt(e + F * 7, h + 9) || rockAt(e + F * 7, h + 34) || !clearLine(P.x, P.y - 4, e - F * 8, -h + 16, true))) continue; if (!DEEP && !clearLine(P.x, P.y - 20, e - F * 8, -h + 10)) continue;
    const q = d - Math.min(up, 90) * .35; if (q < bs) { bs = q; edge = { l, e, x: e, y: -h + 1 }; }
  }
  return sky ? edge || best : edge;
}
function castHook(sky) {
  const F = P.face, T = hookAim(sky ? 1 : P.charge, sky), x = P.x + F * 10, y = P.y - (sky ? 34 : 35), a = T ? Math.atan2(T.y - y, (T.x - x) * F) : -.03, c = Math.cos(a), s = Math.sin(a);
  Object.assign(HOOK, { s: 'fly', t: 0, F, a, x: x + c * 24 * F, y: y + s * 24, px: x, py: y, R: T ? Math.hypot(T.x - x, T.y - y) + (T.f ? 34 : 8) : lerp(LINE[0], LINE[1], P.charge), T, k: sky ? .3 : P.charge, n: 0, f: null, l: null, loot: null, seen: new Set(), z: null, sky, tug: 0 });
  pSet('haul'); snd('hookCast'); buzz('hit'); if (!sky) FX.dust(P.x - F * 8, 4, 5, 30); if (!G.seen.hook) { G.seen.hook = 1; saveGame(); }
}
/* гарпун выдернут и летит обратно в руку, что бы ни делал герой */
function hookHome(q = 0) { HOOK.s = 'home'; HOOK.t = -q; HOOK.x0 = HOOK.x; HOOK.y0 = HOOK.y; }
function hookOff() { HOOK.s = ''; HOOK.f = HOOK.l = HOOK.loot = HOOK.T = null; }
/* удар брошенным гарпуном */
function hookStruck(f) {
  const H = HOOK, a = { shot: true, x: H.x - H.F * 5, y: H.y, dmg: 22, poise: H.k > .5 ? 30 : 20, thrust: true, cut: H.a / RAD, w: 1.6 + H.k * .4, heavy: H.k > .45, airy: true, from: 0, to: 0 }, hp = f.hp, c = P.charge, F = P.face; P.charge = H.k; P.face = H.F; P.hits = [new Set([f])]; land(f, a); P.face = F; P.charge = c; P.vx = 0; P.drag = 0;
  if (f.dead || f.hp === hp) { hookHome(.05); return; } snd('twang', f.x); H.s = 'bite'; H.t = 0; H.f = f; H.dx = H.x - f.x; H.dy = H.y - f.y; H.tug = 1; f.aware = true;
}
/* полёт и верёвка: идёт каждый шаг, в каком бы состоянии ни был герой */
function stepHook(dt) {
  const H = HOOK; if (!H.s) return; if (BAG.arm !== 'harpoon' || P.state === 'die') { hookOff(); return; } H.t += dt; H.tug = Math.max(0, H.tug - dt * 3.4); const f = H.f, mine = P.state === 'haul'; if (!mine && H.s !== 'home') { hookHome(); return; }
  if (H.s === 'fly') {
    const c = Math.cos(H.a) * H.F, s = Math.sin(H.a), v = HOOKV * dt; const x0 = H.n ? H.x : H.px, y0 = H.n ? H.y : H.py; H.n++; H.x += c * v; H.y += s * v; const D = Math.hypot(H.x - H.px, H.y - H.py), a = Math.min(x0, H.x), b = Math.max(x0, H.x);
    for (const q of G.foes) if (foeAlive(q) && b > q.x - q.r - 4 && a < q.x + q.r + 4 && (q.sink || 0) < 18) { const X = clamp(q.x - H.F * q.r * .5, a, b), Y = b > a ? lerp(y0, H.y, Math.abs(X - x0) / (Math.abs(H.x - x0) || 1)) : H.y, top = q.y - (q.boss ? 104 : (q.mid || 22) * (q.state === 'down' ? .8 : 2)); if (Y > top && Y < q.y + 3) { H.x = X + H.F * 5; H.y = Y; hookStruck(q); return; } }
    smite(a, b, Math.min(y0, H.y) - 3, Math.max(y0, H.y) + 3, H.F, 1.3, H.seen);
    const loot = G.loot.find(l => l.t > .5 && !l.gone && l.x > a - 8 && l.x < b + 8 && Math.abs(yOf(l) - 9 - H.y) < 15); if (loot) { H.loot = loot; snd('pick', loot.x); hookHome(.04); return; }
    if (H.T && H.T.l && D >= H.R - 9) { const l = H.T.l; H.l = l; H.e = H.T.e; H.x = H.e + H.F * 3; H.y = -hOf(l, H.e + H.F * 2) + 1; H.s = 'bite'; H.t = 0; H.tug = 1; snd('thunk', H.x); snd('twang', H.x); FX.stone(H.x, H.y, 4, 60); FX.ring(H.x, H.y, 16, '#ffe2a8', .16); return; }
    const wall = DEEP ? rockAt(H.x, -H.y) || !clearLine(x0, y0, H.x, H.y) : H.y > ground(H.x) - 2; if (wall) { if (!DEEP) H.y = ground(H.x) - 2; snd('thunk', H.x, .8); FX.sparks(H.x, H.y, -H.F, 5); FX.stone(H.x, H.y, 3, 60); hookHome(.07); return; }
    if (D > H.R + 30 || !H.T && D > H.R) { H.tug = .6; snd('twang', H.x, .35); hookHome(.03); }
  } else if (H.s === 'bite') {
    if (f) { if (f.dead) { hookHome(.05); return; } H.x = f.x + H.dx; H.y = f.y + H.dy; if (!f.boss) f.vx = 0; }
    if (H.t < (f && f.boss ? .13 : .085)) return;
    if (H.l) { const F = H.F, e = H.e, y1 = -hOf(H.l, e + F * 2) + 15, x1 = e - F * 7, d = Math.hypot(x1 - P.x, y1 - P.y); H.z = { x0: P.x, y0: P.y, x1, y1, T: clamp(d / 470, .15, .46), d }; hookFly(); }
    else if (f.boss) {
      const dir = -H.F, cut = -H.a / RAD;
      const r = f.hurt({ dmg: Math.round(9 * power()), poise: 12, dir, w: 1.2, cut });
      if (r !== 'none') steelImpact(f, r, { id: 'harpoon', x: H.x, y: H.y, dir, cut, w: 1.2,
        thrust: true, shot: true, volume: .85, own: false });
      P.jolt(dir, .7); hookHome();
    }
    else if (f.fly || typeof f.fell !== 'function' || f.type === 'drown') hookHome();
    else if (f.heavyBody || f.huge) { const F = H.F, x1 = f.x - F * (f.r + 17), y1 = f.y - (f.huge ? 26 : 8), d = Math.hypot(x1 - P.x, y1 - P.y); H.z = { x0: P.x, y0: P.y, x1, y1, T: clamp(d / 480, .12, .4), d }; hookFly(); }
    else { /* рывок: враг летит спиной к герою */ const F = H.F, tx = P.x + F * (f.r + 37), d = Math.abs(f.x - tx), up = clamp(120 + d * .55, 130, 205), T = up * 2 / 900; if (f.sink) f.sink = 0; f.fell(-F, clamp(d / T, 40, 420), up); f.lieFor = .75; H.s = 'pull'; H.t = 0; H.tx = tx; snd('ropeRun', P.x); snd('swing2', P.x, .8); shake(1.6); kick(-F * 4); buzz('hard'); FX.dust(P.x + F * 10, 6, 8, 44); P.jolt(-F, .6); if (!G.seen.tow) { G.seen.tow = 1; shout(f, 'Ко мне!', C.gold[2]); } }
  } else if (H.s === 'pull') {
    H.x = f.x + H.dx * .5; H.y = f.y + H.dy * .8; if (!f.dead && f.alt > 0) { const d = H.tx - f.x; f.vx = Math.sign(d) * -H.F < 0 ? f.vx * Math.exp(-14 * dt) : f.vx; }
    if (f.dead || f.gone || f.alt <= 0 && H.t > .12 || H.t > .75) { if (!f.dead && !f.sunk && !f.ledge) { f.side(); FX.dust(f.x, 6, 10, 40); } hookHome(); }
  } else if (H.s === 'zip') { if (f) { H.x = f.x + H.dx; H.y = f.y + H.dy; } }
  else if (H.s === 'home') { const d = Math.hypot(H.x0 - P.x, H.y0 - P.y), T = clamp(d / 900, .07, .22), u = smooth(clamp(H.t / T, 0, 1)); H.x = lerp(H.x0, handX() + Math.cos(H.a) * HOOKLEN * H.F, u); H.y = lerp(H.y0, handY() + Math.sin(H.a) * HOOKLEN, u) - Math.sin(u * Math.PI) * Math.min(12, d * .08); if (H.loot && !H.loot.gone) { H.loot.x = H.x - H.F * 6 * u; H.loot.sink = 0; H.loot.h = -(H.y + 7) || .01; } if (H.t >= T) { if (H.loot && !H.loot.gone) { H.loot.x = P.x; H.loot.h = -P.y || .01; } hookOff(); snd('swap', undefined, .7); if (mine) { pSet(P.air ? 'jump' : 'move'); if (P.air) P.t = .3; } } }
}
function hookFly() { const H = HOOK; H.s = 'zip'; H.t = 0; P.air = true; P.skip = P.left = null; P.coyote = 0; snd('ropeRun', P.x, 1.1); snd('jump'); FX.dust(P.x, 7, 8, 44); buzz('hit'); }
/* герой: держит верёвку или летит по ней. true — шаг уже сделан, обычная ходьба не нужна */
function updHaul(dt) {
  const H = HOOK; if (!H.s) { pSet(P.air ? 'jump' : 'move'); return false; }
  if (H.s !== 'zip') { if (P.air) { P.vx *= Math.exp(-4 * dt); if (H.sky && H.s !== 'home') P.vy = Math.min(P.vy, 14) - JUMP.g * dt * .8; } else P.vx *= Math.exp(-13 * dt); if (H.s === 'home' && H.t > .02 && !P.air && (I.has('roll') || I.has('block') || I.has('light')) || H.s === 'pull' && H.t > .2 && (I.has('light') || I.has('roll') || I.has('block'))) { P.state = 'move'; } return false; }
  const z = H.z, u = clamp(H.t / z.T, 0, 1), k = Math.pow(u, 1.32), x = lerp(z.x0, z.x1, k), y = lerp(z.y0, z.y1, k) + Math.sin(u * Math.PI) * z.d * .05, ox = P.x, oy = P.y; if (H.f && !H.f.dead) { z.x1 = H.f.x - H.F * (H.f.r + 17); }
  P.vx = (x - ox) / dt; P.vy = (y - oy) / dt; P.x = x; P.y = y; P.air = true; if (Math.random() < .5) part(x - H.F * rnd(4, 12), y - rnd(8, 40), -H.F * rnd(20, 70), rnd(-10, 10), rnd(.12, .28), pick(C.dust), { g: 0, floor: false });
  if (u < 1) return true;
  if (H.l) { const l = H.l, e = H.e; hookOff(); P.face = H.F; P.y = z.y1; grab(l, e + H.F * 2); shake(1); return true; }
  /* долетел до тяжёлого: пинок обеими ногами, гарпун выходит, героя отбрасывает назад */
  const f = H.f, F = H.F;
  if (f && !f.dead) {
    const r = f.hurt({ dmg: Math.round(17 * power()), poise: 40, dir: F, heavy: true, w: 2 });
    if (r !== 'none') {
      const x = P.x + F * 14, y = P.y - 16;
      steelImpact(f, r, { id: 'harpoon', x, y, dir: F, cut: 0, w: 2, blunt: true,
        heavy: true, shot: false, volume: 1, own: true });
      FX.ring(x, y, 30, '#ffe9b0', .2); snd('kick', P.x, .7);
    }
  }
  hookHome(); pSet('jump'); P.air = true; P.t = .16; P.vy = -215; P.vx = -F * 118; P.leapV = JUMP.walk; P.slashed = false; return true;
}

/* ---------- позы на верёвке ---------- */
const P_CAST = pose({ ln: 14, hx: 9.4, hy: 3.8, tw: .9, hdx: 2.2, hdy: .6, ax: 18, ay: -3, ab: 0, bx: -9, by: 6, sf: .4, f1x: 20.6, f2x: -12.6, f2p: -.66, op1: .8 });
const P_TAUT = pose({ ln: 7, hx: 6, hy: 4.6, tw: .8, hdx: 1.8, hdy: .4, ax: 17, ay: 1, ab: 2, bx: 3, by: 6, sf: .4, f1x: 20, f2x: -12, f2p: -.5 });
const P_YANK = pose({ ln: -15, hx: -5, hy: 4.6, tw: -1, hdx: -1.4, hdy: .6, ax: -8, ay: 2, ab: 7, bx: 12, by: 3, sf: .5, f1x: 14, f1p: .4, f2x: -9 });
const P_ZIP = pose({ ln: 14, hx: -1, hy: -2, tw: .9, hdx: 1.4, hdy: -.6, ax: 14, ay: -12, ab: -1, bx: -7, by: 7, sf: .45, f1x: 1, f1y: -5, f1p: -.7, f2x: -8, f2y: -2, f2p: -1.2 });
const P_KICK = pose({ ln: -20, hx: -2, hy: -1, tw: -.4, hdx: 1, hdy: .4, ax: 10, ay: -4, ab: 3, bx: -6, by: 6, sf: .5, f1x: 21, f1y: -15, f1p: .7, f2x: 17, f2y: -9, f2p: .5 });
const P_CATCH = pose({ ln: 2, hx: 1, hy: 1.6, hdx: .6, ax: 14, ay: 0, ab: 3, bx: 4, by: 8, sf: .6, f1x: 8, f2x: -7, op1: .9 });
function haulPose() {
  const H = HOOK, t = H.t, s = H.s; let p;
  if (s === 'fly') p = H.sky ? sample('hpSky', .06 + t) : mixPose(P_CAST, P_TAUT, smooth((t - .06) / .2));
  else if (s === 'bite') p = H.sky ? sample('hpSky', .3) : mixPose(P_TAUT, { ...P_TAUT, ln: 10, hx: 7.4, ax: 18, hy: 5.4 }, smooth(t / .08));
  else if (s === 'pull') p = mixPose(P_TAUT, P_YANK, easeOut(clamp(t / .15, 0, 1)));
  else if (s === 'zip') { const u = clamp(t / H.z.T, 0, 1); p = mixPose({ ...P_ZIP, hy: 3, f1y: 0, f2y: 0, f1x: 6, f2x: -8 }, P_ZIP, smooth(u * 5)); if (H.f) p = mixPose(p, P_KICK, smooth((u - .55) / .4)); p.airy = true; }
  else p = P.air ? airPose(null) : mixPose(P_TAUT, P_CATCH, smooth((t + .06) / .1));
  /* рука тянется вдоль верёвки */
  if (s === 'zip' || s === 'bite' || s === 'fly' && t > .1) { const hx = (H.x - P.x) * P.face, a = Math.atan2(H.y - (P.y - 30), Math.max(6, hx)), k = s === 'zip' ? (H.f ? .6 : 1) : .7; p = Object.assign({}, p); p.ax = lerp(p.ax, 2 + Math.cos(a) * 17, k); p.ay = lerp(p.ay, 1 + Math.sin(a) * 17, k); if (s === 'zip' && !H.f) { p.nod = clamp(a / RAD * .3, -16, 10); p.ln += Math.cos(a) * 8; } }
  return p;
}
/* замах нацеливает древко: выше уступ — круче наклон. Пока гарпун в полёте, рука пуста */
function hookSway(p, s, t) {
  if (HOOK.s) { p.bare = true; if (s !== 'haul') p.op1 = Math.max(p.op1 || 0, HOOK.s === 'home' ? .8 : 0); return; }
  if (s === 'charge') { const T = hookAim(P.charge), k = smooth((t - .06) / .16), a = T ? clamp(Math.atan2(T.y - (P.y - 36), Math.abs(T.x - P.x)) / RAD, -62, 30) : -2; HOOK.lean = lerp(HOOK.lean ?? a, a, .24); p.wa = lerpAng(p.wa, HOOK.lean, k); p.ln += Math.min(0, HOOK.lean) * .1 * k; p.by += HOOK.lean * .1 * k; p.nod = HOOK.lean * .24 * k; } else HOOK.lean = undefined;
  if (s === 'smash' && t < .12) { const T = hookAim(P.charge), a = T ? clamp(Math.atan2(T.y - (P.y - 36), Math.abs(T.x - P.x)) / RAD, -62, 30) : -2; p.wa = a; }
}

/* ---------- рисунок ---------- */
const HOOKN = 120, hookArt = q => made('hookfly' + q, () => { const b = new Buf(146, 146), a = q / HOOKN * TAU; b.blitRot(WEAPON.harpoon.b, 73, 73, 66.5, 7, a, 1, Math.cos(a) < 0 ? -1 : 1); return b.outline(EDGE).canvas(); });
const ROPEC = [CLOTH.wool[3], CLOTH.wool[3], CLOTH.wool[2], CLOTH.wool[1]].map(css);
/* верёвка от руки до древка: в полёте вьётся, натянувшись — звенит, на обратном пути провисает */
function drawRope(SX, SY, x0, y0, x1, y1, sag, wave, ph) {
  const d = Math.hypot(x1 - x0, y1 - y0); if (d < 3) return; const n = Math.ceil(d * 1.15), nx = -(y1 - y0) / d, ny = (x1 - x0) / d; let lx, ly;
  for (let i = 0; i <= n; i++) { const u = i / n, e = 4 * u * (1 - u), w = Math.sin(u * 11 - ph) * wave * e, X = SX(x0 + (x1 - x0) * u + nx * w), Y = SY(y0 + (y1 - y0) * u + ny * w + sag * e); if (X === lx && Y === ly) continue; lx = X; ly = Y; g.fillStyle = '#17140f'; g.fillRect(X, Y + 1, 1, 1); g.fillStyle = ROPEC[i >> 1 & 3]; g.fillRect(X, Y, 1, 1); }
}
function drawHook(SX, SY) {
  const T = G.ft;
  /* цель броска: четыре уголка и зубец */
  if (arm().rope && !HOOK.s && (P.state === 'charge' && P.t > .1 || P.state === 'jump' && P.t > .06 && P.vy > -230)) {
    const q = hookAim(P.state === 'charge' ? P.charge : 1, P.state === 'jump'); if (q && (P.state === 'charge' || q.l)) {
      const x = SX(q.x), y = SY(q.y) - (q.l ? 1 : 0), r = Math.round(6 + Math.sin(T * 9) * 1.2), hx = P.x + P.face * 16, hy = P.y - 36, n = Math.floor(Math.hypot(q.x - hx, q.y - hy) / 9);
      if (P.state === 'charge') for (let i = 1; i < n; i++) { const u = (i + T * 5 % 1) / n; if (u < .94) { g.globalAlpha = .2 + u * .6; g.fillStyle = '#ffe2a0'; g.fillRect(SX(lerp(hx, q.x, u)), SY(lerp(hy, q.y, u)), 1, 1); } } g.globalAlpha = 1;
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const X = x + sx * r, Y = y + sy * r; g.fillStyle = '#1a1206'; g.fillRect(X - 1, Y - 1, 3, 3); g.fillRect(X - sx * 3 - (sx > 0 ? 0 : 1), Y - 1, 2, 3); g.fillRect(X - 1, Y - sy * 3 - (sy > 0 ? 0 : 1), 3, 2); g.fillStyle = '#ffd76a'; g.fillRect(Math.min(X, X - sx * 3), Y, 4, 1); g.fillRect(X, Math.min(Y, Y - sy * 3), 1, 4); }
      addLight(q.x, q.y, 34, '#ffcf6a', .5, .2);
    }
  }
  const H = HOOK; if (!H.s) return; const c = Math.cos(H.a) * H.F, s = Math.sin(H.a), hx = handX(), hy = handY(); let tx = H.x - c * 62, ty = H.y - s * 62; const near = (H.x - hx) * H.F * Math.cos(H.a) + (H.y - hy) * s < 64;
  const taut = H.s === 'bite' || H.s === 'zip' || H.s === 'pull', d = Math.hypot(tx - hx, ty - hy); if (!near) drawRope(SX, SY, hx, hy, tx, ty, taut ? 0 : H.s === 'fly' ? 3 + d * .05 : 5 + d * .12, H.s === 'fly' ? 2.6 : H.tug * 3.4, T * (taut ? 60 : 30));
  /* запас верёвки висит от кулака к поясу и тает, пока линь уходит */
  if (H.s !== 'zip') { const left = clamp(1 - d / 170, .15, 1), bx = P.x - H.F * 3, by = P.y - 17; drawRope(SX, SY, hx, hy + 1, bx, by, 4 + 9 * left, 0, 0); }
  const an = Math.atan2(s, c), q = ((Math.round(an / TAU * HOOKN) % HOOKN) + HOOKN) % HOOKN, X = SX(H.x), Y = SY(H.y); g.drawImage(hookArt(q), X - 73, Y - 73);
}

/* ---------- вороний плащ ---------- */
/* Два крыла на живых костях: плечо, локоть, кисть. o — раскрыты ли, beat — волна по перьям. Сложенные висят как плащ */
function quillAt(b, x, y, a, len, w, c, k) { const C0 = Math.cos(a), S0 = Math.sin(a), q = []; for (const [u, v] of [[0, -.3], [len * .5, -.52], [len * .9, -.36], [len, .1], [len * .82, .5], [len * .4, .46], [0, .34]]) q.push(x + C0 * u - S0 * v * w, y + S0 * u + C0 * v * w); b.poly(q, c); if (k !== undefined) b.line(rn(x + C0 * len * .12 - .5), rn(y + S0 * len * .12 - .5), rn(x + C0 * len * .84 - .5), rn(y + S0 * len * .84 - .5), k); }
function ravenWing(b, x, y, F, o, ph, q, far) {
  const L = (a, z) => lerp(a, z, o), w = Math.sin(ph) * 1.7 * o, w2 = Math.sin(ph - .7) * 2.4 * o, E = [x + F * L(far ? -4 : -1, 9.5), y + L(6, -6.5) + w * .5], W = [x + F * L(far ? -6 : 0, 21), y + L(far ? 9 : 12, -10.5) + w], A = d => { const r = d * RAD; return F > 0 ? r : Math.PI - r; }, sz = far ? lerp(.4, 1, o) : 1, c = far ? i => mix(q[i], q[Math.max(0, i - 1)], .62) : i => q[i];
  /* маховые от кисти, второстепенные от предплечья, кроющие поверх */
  for (let i = 0; i < 6; i++) { const u = i / 5, a = L(84 + i * 2, -16 + i * 19) + w2 * (1.7 - u) * 1.6; quillAt(b, W[0] - F * i * .5, W[1] + i * .5, A(a), L(12, [19, 21, 21, 19, 17, 15][i]) * sz, 4.6, c(i & 1 ? 0 : 1), c(2)); }
  for (let i = 0; i < 5; i++) { const u = (i + .6) / 5, a = L(88, 80 + i * 6) + w2 * .7; quillAt(b, lerp(W[0], E[0], u), lerp(W[1], E[1], u), A(a), L(12, 15 - i * .4) * sz, 4.8, c(i & 1 ? 1 : 0), c(2)); }
  for (let i = 0; i < 4; i++) { const u = (i + .4) / 4, a = L(92, 98 + i * 5) + w2 * .3; quillAt(b, lerp(E[0], x, u), lerp(E[1], y, u), A(a), L(14, 14 - i * 1.6) * sz, 5, c(i & 1 ? 0 : 1), c(2)); }
  for (let i = 0; i < 9; i++) { const u = i / 8, P0 = u < .55 ? [lerp(W[0], E[0], u / .55), lerp(W[1], E[1], u / .55)] : [lerp(E[0], x, (u - .55) / .45), lerp(E[1], y, (u - .55) / .45)], a = L(88, lerp(24, 100, Math.min(1, u * 1.5))) + w2 * .5; quillAt(b, P0[0], P0[1], A(a), L(7, 8.4), 4.6, c(i & 1 ? 2 : 1), c(3)); }
  b.capsule(x, y, 2.2, E[0], E[1], 1.9, c(2)); b.capsule(E[0], E[1], 1.9, W[0], W[1], 1.3, c(2)); b.path([rn(x), rn(y - 1), rn(E[0]), rn(E[1] - 1), rn(W[0]), rn(W[1] - 1)], c(3)); if (!far) b.path([rn(E[0]), rn(E[1] - 2), rn(lerp(E[0], W[0], .7)), rn(lerp(E[1], W[1], .7) - 2)], c(4));
}
WEAR.cape.raven.look.wings = (b, r, p, L) => { const o = clamp(p.wing, 0, 1), k = o < 1 ? easeOut(o) : 1, ph = G.ft * 5.4, q = L.cape, up = r.J([r.cx, r.cy + 2]); ravenWing(b, up[0] + 2, up[1] - 1, 1, k, ph + .5, q, true); ravenWing(b, up[0] - 2, up[1], -1, k, ph, q, false); };
const P_GLIDE = pose({ ln: 24, hx: -2, hy: -2, tw: .1, hdx: 2.4, hdy: .4, ax: -10, ay: 7, ab: 5, wa: 158, bx: 14, by: 0, bb: 2, sf: .55, f1x: -6, f1y: -4, f1p: -1, f2x: -11, f2y: -5, f2p: -1.3 });
/* держит прыжок в падении — плащ раскрыт. Парит, пока хватает сил */
const GLIDE = { v: 46, run: 136, cost: 13 };
function glide(dt, d) {
  const on = MOD.wing > 0 && I.down.jump && P.st > 0 && P.vy > (P.gliding ? -60 : 10) && !P.slashed && (P.gliding || floorY(P.x) - P.y > 9); if (!on) { if (P.gliding) { P.gliding = false; snd('capeSnap', P.x, .4); } return; }
  if (!P.gliding) { P.gliding = true; snd('wingOpen', P.x); P.st -= 3; P.top = P.y; for (let i = 0; i < 7; i++) part(P.x + rnd(-12, 12), P.y - rnd(18, 36), rnd(-50, 50), rnd(-20, 40), rnd(.8, 1.7), pick(CLOTH.raven.slice(1)), { g: 50, drag: 2, leaf: true }); FX.ring(P.x, P.y - 26, 26, '#8fa9c4', .22, .6); if (!G.seen.wing) { G.seen.wing = 1; saveGame(); } }
  P.vy = lerp(P.vy, GLIDE.v, 1 - Math.exp(-11 * dt)) - JUMP.g * dt; P.vx = lerp(P.vx, d ? d * GLIDE.run : P.face * 74, 1 - Math.exp(-(d ? 3.4 : 1.2) * dt)); P.st -= GLIDE.cost * dt; P.stLock = .3; P.top = P.y;
  if (Math.random() < dt * 3) part(P.x - P.face * rnd(10, 26), P.y - rnd(20, 40), -P.face * rnd(10, 30), rnd(4, 20), rnd(.8, 1.6), pick(CLOTH.raven.slice(1)), { g: 34, drag: 1.4, leaf: true });
}
/* раскрытие плавное в обе стороны */
function stepWings(dt) { const on = P.gliding && P.state === 'jump' && P.air; if (!on) P.gliding = false; P.wing = clamp((P.wing || 0) + (on ? dt / .17 : -dt / .12), 0, 1); }
if (!SFX.capeSnap) { SFX.capeSnap = (v, p, a) => a.n({ f: 500, f2: 240, d: .1, a: .01, v: .3 * v, q: .9, pan: p }); }

/* ---------- лунный щит ---------- */
/* стрела, пойманная щитом, уходит обратно к стрелку */
function mirrorShot(a) {
  const f = a.src && !a.src.dead ? a.src : null, x = P.x + P.face * 13, y = P.y - 25; a.vx = -a.vx * 1.25; const T = f ? Math.max(.12, Math.abs(f.x - x) / Math.abs(a.vx)) : 1; a.x = x + Math.sign(a.vx) * 4; a.vy = f ? (f.y - (f.mid || 24) - a.y) / T - 30 * T : -24; a.back = true;
  snd('moonRing', P.x); FX.ring(x, y, 24, '#dff4ff', .24, .9); FX.ring(x, y, 13, '#ffffff', .14); lamp(x, y, 78, '#bfe6ff', .28); for (let i = 0; i < 9; i++) part(x, y + rnd(-6, 6), Math.sign(a.vx) * rnd(30, 150), rnd(-60, 60), rnd(.2, .5), pick([hex('#cfe6e6'), hex('#ffffff'), hex('#8fb0c0')]), { g: 0, drag: 3, glow: true, floor: false });
}

/* ---------- значок в сумке ---------- */
PITICON.harpoon = b => {
  const st = ramp('#59615f #8d9692 #d3d8c8 #f4f5e4'), w = PAL.wood, q = CLOTH.wool;
  /* хвост верёвки свисает петлёй, витки лежат поперёк древка */
  b.path([5, 18, 9, 20, 13, 19, 15, 16, 13, 14], q[1], 2); b.path([5, 18, 9, 20, 13, 19, 15, 16, 13, 14], q[q.length - 2]);
  b.path([2, 20, 13, 9], w[2], 2); b.path([2, 19, 12, 9], w[6]);
  for (const [x, y] of [[4, 16], [6, 14], [8, 12]]) { b.path([x, y, x + 2, y + 2], q[1], 2); b.path([x, y, x + 2, y + 2], q[q.length - 1]); }
  b.poly([11.5, 8, 14, 10.5, 21, 1], st[1]); b.poly([11.5, 7.6, 13, 9, 21, 1], st[3]); b.poly([13, 7, 10.4, 3.4, 16, 5], st[2]); b.poly([14.6, 8.6, 18.6, 11.4, 17, 6], st[1]); b.path([13, 9, 19, 3], st[0]); b.path([10, 9, 12, 11], hex('#c79b48'));
};
