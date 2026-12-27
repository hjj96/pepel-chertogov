'use strict';
/* Добыча рудника: кистень с живой цепью, двергские латы, личина, башенный щит, сапоги горняка и четыре оберега в деле. */

/* fire — доля ожогов, steady — удар не сбивает замах, coals — угли под ногами не жгут, bulwark — щит держит и то, что щитом не держат */
{ const more = { fire: 1, steady: 0, coals: 0, bulwark: 0 }; Object.assign(MOD, more); Object.assign(MOD0, more); }
Object.assign(PERK, { 'head:mask': { fire: -.75 }, 'body:plate': { steady: 1 }, 'feet:miner': { coals: 1 }, 'shield:tower': { bulwark: 1, guard: -.2 } });
RACK.head.push('mask'); RACK.body.push('plate'); RACK.feet.push('miner'); RACK.shield.push('tower'); QUIVER.push('flail'); PRIZES.push('flail', 'head:mask', 'body:plate', 'shield:tower');
Object.assign(HOWTO, {
  'head:mask': 'Её носят щитоносцы в руднике цвергов. Отдаст не первый.', 'shield:tower': 'С таким ходят щитоносцы в руднике цвергов.', 'body:plate': 'Медный страж рудника весь из меди. Орм знает, что с ней делать.', 'feet:miner': 'Сундук на дне рудника, где раньше стояла вода.',
  flail: 'У надсмотрщика в спальне рудника. Он будет против.', draupnir: 'Сундук в руднике, за семью молотами.', whisker: 'Поговори с Альвисом в руднике, пока светит солнце.', pillow: 'В руднике кто-то спит на работе.', wheel: 'Прокатись в руднике на вагонетке и ни разу не ударься.',
});

/* ---------- кистень ---------- */
/* Рукоять ведёт рука, а шар летит сам: он опаздывает за ней, догоняет и бьёт, когда рука уже остановилась.
   Поэтому у каждого удара сперва видна рукоять, потом — шар, и касание считается по шару */
WEAPON.flail = WEAPON.flailhaft; GRIP.flail = [-3, 8, 5]; TRAIL.flail = TRAIL.axe;
const heroChain = (b, H, wa, s, k, phase, p) => chainAt(b, H, wa, s, k * .9, phase, p);
const FL_IDLE = pose({ ax: 11, ay: 8, ab: 5, wa: -48 }), FL_RUN = { ax: -3, ay: 5, ab: 5, wa: -150 }, FL_BLOCK = { ax: -6, ay: 4, ab: 5, wa: -126 };
const FL_WIND = pose({ ln: -4, hx: -3, hy: 2.4, tw: -.6, hdy: -.6, ax: 1, ay: -15, ab: -4, wa: -84, bx: 13, by: 3, bb: 3, sf: .8, f1x: 8, f2x: -8 });
{
  const F1 = { ln: 10, hx: 7, hy: 3.2, tw: .8, hdy: 1, ax: 15, ay: 9, ab: 3, wa: 28, bx: -5, by: 7, f1x: 15, f2x: -9, f2p: -.3 }, F2 = { ln: -2, hx: 7, hy: 0, tw: .7, hdy: -1, ax: 10, ay: -9, ab: 4, wa: -58, bx: -6, by: 7, f1x: 16, f2x: -7, f2p: -.4 };
  Object.assign(ANIM, {
    /* захлёст: рукоять замирает на уровне груди, шар перелетает через неё */
    fl1: [[0, FL_IDLE], K(.07, { ln: -2, hx: -2, hy: 1.6, tw: -.5, ax: -1, ay: -10, ab: -5, wa: -118, bx: 11, by: 5, sf: .7, f1x: 5, f1y: -2, f2x: -6 }, easeOut), K(.13, { ln: -7, hx: -4, hy: 1.6, tw: -1, hdx: -1.2, ax: -9, ay: -12, ab: -5, wa: -188, bx: 13, by: 3, sf: .8, f1x: 7, f1y: -6, f1p: .3, f2x: -8, f2p: -.2 }, easeOut), K(.2, { ln: 9, hx: 7, hy: 2.8, tw: 1, hdx: 2, hdy: .6, ax: 18, ay: -2, ab: 2, wa: -10, bx: -7, by: 6, f1x: 16, f2x: -9, f2p: -.6 }, whip), K(.27, { ln: 12, hx: 8, hy: 3.6, tw: 1, hdx: 1, hdy: 1.6, ax: 17, ay: 6, ab: 2, wa: 24, bx: -9, by: 5, f1x: 16, f2x: -10, f2p: -.5 }, easeOut), K(.38, F1), [.68, FL_IDLE]],
    /* обратный: шар волочится назад по земле и взлетает под подбородок */
    fl2: [K(0, F1), K(.075, { ln: 7, hx: 2, hy: 4.6, tw: -.5, hdy: 1, ax: -2, ay: 14, ab: 5, wa: 122, bx: 11, by: 5, f1x: 13, f2x: -8 }, easeOut), K(.135, { ln: 4, hx: 0, hy: 5, tw: -1, hdx: -.6, ax: -12, ay: 8, ab: 5, wa: 178, bx: 13, by: 3, f1x: 12, f1y: -3, f2x: -9, f2p: -.2 }, easeOut), K(.21, { ln: 6, hx: 10, hy: .8, tw: 1, hdx: 1, ax: 18, ay: 3, ab: 2, wa: 6, bx: -9, by: 7, f1x: 18, f2x: -8, f2p: -.7 }, whip), K(.28, { ln: -1, hx: 9, hy: -.4, tw: 1, hdy: -1, ax: 15, ay: -7, ab: 4, wa: -44, bx: -9, by: 7, f1x: 17, f2x: -7, f2p: -.6 }, easeOut), K(.4, F2), [.7, FL_IDLE]],
    /* конец серии: полный круг и обеими руками оземь */
    fl4: [[0, FL_IDLE], K(.09, { ln: -3, hx: -1, hy: 1.4, tw: -.6, ax: -2, ay: -13, ab: -5, wa: -128, two: 1, f1x: 7, f1y: -2, f2x: -7 }, easeOut), K(.19, { ln: -11, hx: -3, hy: -1, tw: -1, hdx: -1.4, ax: -8, ay: -14, ab: -5, wa: -204, two: 1, f1x: 11, f1y: -10, f1p: .3, f2x: -7, f2y: -2, f2p: -.7 }, easeOut), K(.275, { ln: 13, hx: 10, hy: 4.2, tw: 1, hdx: 2, hdy: 1.2, ax: 18, ay: 1, ab: 2, wa: -4, two: 1, f1x: 21, f2x: -12, f2p: -.8 }, whip), K(.35, { ln: 17, hx: 10, hy: 5.6, tw: 1, hdx: 1.4, hdy: 2.6, ax: 16, ay: 10, ab: 2, wa: 40, two: 1, f1x: 20, f2x: -12, f2p: -.6 }, easeOut), K(.56, { ln: 14, hx: 9, hy: 5, tw: .8, hdy: 2, ax: 15, ay: 10, ab: 3, wa: 36, two: 1, f1x: 19, f2x: -11, f2p: -.4 }), [.9, FL_IDLE]],
    /* с разбега: шар тянулся следом и летит вперёд во всю длину */
    flRun: [K(0, { ln: 7, hx: 2, hy: 1, hdx: .6, ...FL_RUN, f1x: 9, f2x: -7 }), K(.06, { ln: 2, hx: 0, hy: 2, tw: -.8, ax: -10, ay: -3, ab: 5, wa: -178, bx: 12, by: 4, f1x: 12, f1y: -4, f2x: -8 }, easeOut), K(.1, { ln: -2, hx: 1, hy: 0, tw: -1, hdx: -.6, ax: -11, ay: -8, ab: -5, wa: -196, bx: 13, by: 3, f1x: 15, f1y: -9, f1p: .3, f2x: -8, f2y: -3, f2p: -.8 }, easeOut), K(.175, { ln: 15, hx: 12, hy: 4, tw: 1, hdx: 3, hdy: 1, ax: 20, ay: -1, ab: 1, wa: -6, bx: -12, by: 3, f1x: 23, f2x: -14, f2p: -.8 }, whip), K(.27, { ln: 14, hx: 12, hy: 4.4, tw: 1, hdx: 2, hdy: 1.4, ax: 19, ay: 3, ab: 2, wa: 9, bx: -11, by: 4, f1x: 23, f2x: -14, f2p: -.7 }, easeOut), K(.44, { ln: 11, hx: 10, hy: 4, tw: .8, hdy: 1.4, ax: 16, ay: 7, ab: 3, wa: 20, bx: -7, by: 6, f1x: 20, f2x: -12, f2p: -.5 }), [.76, FL_IDLE]],
    flRise: [K(0, { ln: 7, hy: 6, hdy: 3, ax: -4, ay: 13, ab: 5, wa: 150, bx: 9, by: 8, f1x: 7, f2x: -6 }), K(.05, { ln: 4, hx: -1, hy: 6.6, tw: -1, hdy: 1, ax: -12, ay: 9, ab: 5, wa: 182, bx: 12, by: 5, f1x: 8, f2x: -8 }, easeOut), K(.125, { ln: 3, hx: 9, hy: -1, tw: 1, ax: 17, ay: -1, ab: 3, wa: -6, bx: -9, by: 8, f1x: 15, f2x: -7, f2p: -.8 }, whip), K(.19, { ln: -5, hx: 8, hy: -2.4, tw: .8, hdy: -1, ax: 12, ay: -12, ab: 4, wa: -60, bx: -10, by: 8, f1x: 14, f1y: -1, f2x: -5, f2p: -.7 }, easeOut), K(.31, { ln: -1, hx: 6, tw: .4, ax: 9, ay: -7, ab: 4, wa: -70, bx: -4, by: 8, f1x: 12, f2x: -6 }), [.56, FL_IDLE]],
    /* щитом в грудь, и сразу шар через плечо */
    flCtr: [K(0, { ...P_BLOCK, ...FL_BLOCK }), K(.06, { ln: 8, hx: 6, hy: 2, tw: -.6, bx: 19, by: 1, bb: 1, sf: .95, ax: -9, ay: -5, ab: -5, wa: -152, f1x: 13, f2x: -7 }, easeOut), K(.12, { ln: -2, hx: 3, hy: 2.6, tw: -1, hdx: -1, bx: 14, by: 0, sf: .9, ax: -10, ay: -12, ab: -5, wa: -196, f1x: 12, f1y: -5, f2x: -7 }, easeOut), K(.195, { ln: 13, hx: 12, hy: 4.6, tw: 1, hdx: 2, hdy: 1, ax: 18, ay: 0, ab: 2, wa: -6, bx: -10, by: 6, f1x: 22, f2x: -11, f2p: -.6 }, whip), K(.265, { ln: 15, hx: 12, hy: 5.6, tw: 1, hdx: 2, hdy: 2, ax: 16, ay: 8, ab: 2, wa: 30, bx: -11, by: 6, f1x: 22, f2x: -11, f2p: -.5 }, easeOut), K(.42, { ln: 12, hx: 10, hy: 5, tw: .8, hdy: 1.6, ax: 15, ay: 9, ab: 3, wa: 28, bx: -7, by: 7, f1x: 20, f2x: -11 }), [.72, FL_IDLE]],
    flAir: [K(0, { ln: -3, hx: -2, tw: -.8, hdx: -.6, ax: -6, ay: -12, ab: -5, wa: -140, bx: 13, by: 1, f1x: 7, f1y: -8, f1p: .2, f2x: -5, f2y: -4, f2p: -.9 }), K(.075, { ln: -8, hx: -3, tw: -1, hdx: -1, ax: -10, ay: -12, ab: -5, wa: -198, bx: 14, by: 0, f1x: 8, f1y: -9, f1p: .2, f2x: -6, f2y: -5, f2p: -1 }, easeOut), K(.155, { ln: 13, hx: 4, tw: 1, hdx: 2, hdy: 1.4, ax: 17, ay: 1, ab: 2, wa: 6, bx: -10, by: 4, f1x: 4, f1y: -6, f1p: -.2, f2x: -8, f2y: -7, f2p: -1.2 }, whip), K(.25, { ln: 13, hx: 3, tw: 1, hdx: 2, hdy: 2.4, ax: 14, ay: 10, ab: 3, wa: 50, bx: -10, by: 4, f1x: 4, f1y: -4, f2x: -8, f2y: -6, f2p: -1.1 }, easeOut), K(.44, { ln: 6, hdy: 2, ax: 9, ay: 10, ab: 4, wa: 10, bx: 2, by: 7, f1x: 6, f1y: -2, f2x: -5, f2y: -4, f2p: -.6 })],
    /* обрушение: шар летит первым */
    flUp: [K(0, { ln: 0, tw: -.4, ax: 0, ay: -11, ab: -5, wa: -122, two: 1, f1x: 5, f1y: -6, f2x: -4, f2y: -4, f2p: -.8 }), K(.12, { ln: -7, hx: -2, hy: -1, tw: -.8, hdx: -1, hdy: -1, ax: -5, ay: -16, ab: -5, wa: -168, two: 1, f1x: 8, f1y: -10, f1p: .3, f2x: -5, f2y: -8, f2p: -1 }, easeOut)],
    flDown: [K(0, { ln: 5, tw: 0, hdx: 1, hdy: 2, ax: 9, ay: -13, ab: -3, wa: -70, two: 1, f1x: 1, f1y: -9, f1p: -.4, f2x: -7, f2y: -7, f2p: -1.2 }), K(.09, { ln: 11, hy: -1, tw: .4, hdx: 2, hdy: 3, ax: 15, ay: -5, ab: 2, wa: 46, two: 1, f1x: 2, f1y: -9, f1p: -.4, f2x: -8, f2y: -7, f2p: -1.2 }, easeOut)],
    flHit: [K(0, { ln: 17, hx: 2, hy: 6, tw: .8, hdx: 2, hdy: 4, ax: 16, ay: 6, ab: 2, wa: 30, two: 1, f1x: 10, f2x: -10, f2p: -.8 }), K(.06, { ln: 18, hx: 2, hy: 7, tw: .8, hdx: 2, hdy: 5, ax: 15, ay: 10, ab: 3, wa: 38, two: 1, f1x: 10, f2x: -11, f2p: -.9 }, easeOut), K(.3, { ln: 14, hx: 2, hy: 6, tw: .6, hdy: 3, ax: 14, ay: 10, ab: 3, wa: 30, two: 1, f1x: 9, f2x: -10, f2p: -.6 }), [.54, FL_IDLE]],
    /* раскрутка над головой: рукоять ведёт по кругу sway */
    flWind: [[0, FL_IDLE], K(.17, { ln: -2, hx: -2, hy: 1.6, tw: -.4, ax: -1, ay: -12, ab: -4, wa: -112, bx: 12, by: 4, bb: 3, sf: .75, f1x: 6, f1y: -2, f2x: -7 }), [.34, FL_WIND]],
    flSmash: [[0, FL_WIND], K(.055, { ln: -10, hx: -2, hy: -1.6, tw: -1, hdx: -1, ax: -8, ay: -14, ab: -5, wa: -190, two: 1, f1x: 13, f1y: -9, f1p: .3, f2x: -8, f2p: -.6 }, easeOut), K(.13, { ln: 14, hx: 11, hy: 4.6, tw: 1, hdx: 2, hdy: 1.4, ax: 18, ay: 1, ab: 2, wa: -2, two: 1, f1x: 22, f2x: -12, f2p: -.8 }, whip), K(.2, { ln: 18, hx: 11, hy: 6, tw: 1, hdx: 2, hdy: 3, ax: 18, ay: 7, ab: 2, wa: 14, two: 1, f1x: 21, f2x: -12, f2p: -.6 }, easeOut), K(.3, { ln: 18, hx: 11, hy: 6.2, tw: 1, hdx: 2, hdy: 3, ax: 17, ay: 9, ab: 2, wa: 26, two: 1, f1x: 21, f2x: -12, f2p: -.6 }), K(.5, { ln: 15, hx: 9, hy: 5.4, tw: .8, hdy: 2, ax: 15, ay: 10, ab: 3, wa: 32, two: 1, f1x: 19, f2x: -11, f2p: -.4 }), [.82, FL_IDLE]],
    /* добивание: шар в живот, цепь обвила, рывок и пинок */
    flRip: [K(0, { ln: -5, hx: -2, hy: 2, tw: -.8, ax: -8, ay: -9, ab: -5, wa: -156, bx: 13, by: 1, f1x: 6, f2x: -7 }), K(.105, { ln: -10, hx: -5, hy: 2, tw: -1, hdx: -1, ax: -12, ay: -6, ab: -5, wa: -202, bx: 15, by: 0, f1x: 7, f1y: -6, f2x: -9 }), K(.185, { ln: 14, hx: 11, hy: 5, tw: 1, hdx: 3, ax: 19, ay: 2, ab: 1, wa: 0, bx: 6, by: 4, f1x: 20, f2x: -11, f2p: -.7 }, whip), K(.42, { ln: 4, hx: 9, hy: 4.4, tw: .3, hdx: 0, ax: 13, ay: 3, ab: 4, wa: -10, bx: 11, by: 3, f1x: 19, f2x: -10, f2p: -.5 }), K(.52, { ln: -8, hx: 4, hy: 1, tw: -.6, hdx: -1, ax: 0, ay: 1, ab: 6, wa: -46, bx: 10, by: 3, f1x: 21, f1y: -13, f1p: .6, f2x: -4 }, easeOut), K(.62, { ln: -5, hx: 4, hy: 1, tw: -.5, ax: 0, ay: 3, ab: 6, wa: -60, bx: 9, by: 4, f1x: 20, f1y: -11, f1p: .5, f2x: -4 }), K(.8, { ln: 4, hx: 4, hy: 2, ax: 6, ay: 7, wa: -54, f1x: 13, f2x: -6 }), [1, FL_IDLE]],
  });
  VORTEX.flail = { t0: .12, t1: .62, end: 1.02, turns: 2, from: F2, y: 0, hy: 3.6, r: 12, len: 32, ry: 11, to: FL_IDLE };
  const M = { over: true, blunt: true };
  Object.assign(ARMS.flail, {
    name: 'Кистень надсмотрщика', what: 'Шар перелетает через поднятый щит и мимо чужого клинка. Чем дольше крутишь, тем страшнее удар.', look: 'flail', pips: [3, 4, 3], over: true, rip: 'flRip', wind: 'flWind', dive: 'fl', reach: 54,
    hold: { idle: { ...FL_IDLE }, run: { ...FL_RUN }, block: { ...FL_BLOCK } },
    /* копит удар: рука описывает малый круг, шар — большой */
    sway: (p, s, t) => { if (s === 'charge' && t > .1) { const k = smooth((t - .1) / .14), w = P.whirl || 0; p.ax += Math.cos(w) * 1.8 * k; p.ay += Math.sin(w) * .8 * k; p.wa += Math.cos(w) * 22 * k; p.ln += Math.cos(w) * 1.2 * k; p.hx -= Math.cos(w) * .8 * k; } },
    mv: {
      atk1: { ...M, anim: 'fl1', from: .208, to: .29, reach: 54, dmg: 22, poise: 17, st: 16, chain: .37, roll: .33, dash: [.07, .19, 220], next: 'atk2', cut: 48, w: 1.35, gap: 36 },
      atk2: { ...M, anim: 'fl2', from: .226, to: .29, reach: 55, dmg: 22, poise: 17, st: 16, chain: .37, roll: .33, dash: [.07, .19, 220], next: 'atk3', cut: -48, w: 1.35, gap: 36 },
      atk3: { ...M, spin: 'flail', hits: [{ from: .225, to: .285, k: .6, cut: 6 }, { from: .31, to: .365, k: .6, side: -1, cut: 6 }, { from: .39, to: .445, k: .75, cut: 6 }, { from: .475, to: .53, k: .75, side: -1, cut: 6 }, { from: .555, to: .64, k: 1.15, w: 1.9, cut: -8 }], from: .225, to: .64, reach: 53, dmg: 20, poise: 17, st: 23, chain: .72, roll: .66, dash: [.12, .56, 100], next: 'atk4', cut: 6, w: 1.3 },
      atk4: { ...M, anim: 'fl4', hits: [{ from: .275, to: .36, fell: true }], from: .275, to: .36, reach: 55, dmg: 34, poise: 34, st: 22, chain: .56, roll: .5, dash: [.13, .265, 270], next: 'atk1', cut: 64, w: 1.9, gap: 36, big: true, thud: .312 },
      lunge: { ...M, anim: 'flRun', from: .178, to: .27, reach: 60, dmg: 29, poise: 28, st: 20, chain: .44, roll: .38, dash: [.01, .165, 340], next: 'atk2', cut: 20, w: 1.7, gap: 38 },
      rise: { ...M, anim: 'flRise', from: .14, to: .2, reach: 54, dmg: 24, poise: 22, st: 15, chain: .32, roll: .28, dash: [.02, .125, 210], next: 'atk1', cut: -60, w: 1.4, gap: 35 },
      counter: { ...M, anim: 'flCtr', from: .196, to: .28, reach: 54, dmg: 33, poise: 36, st: 18, chain: .44, roll: .4, dash: [.02, .185, 185], next: 'atk2', cut: 50, w: 1.8, gap: 36, shove: .05 },
      air: { ...SWORD.air, ...M, anim: 'flAir', from: .155, to: .265, reach: 53, dmg: 28, poise: 26, st: 16, w: 1.6, gap: 30, smear: null },
      plunge: { ...SWORD.plunge, ...M, reach: 46, back: 24, dmg: 42, poise: 48, st: 22, w: 2.3 },
      smash: { ...SWORD.smash, ...M, anim: 'flSmash', wind: .3, from: .128, to: .23, reach: 57, dmg: 40, poise: 40, st: 30, chain: .54, roll: .5, dash: [0, .125, 245], w: 2.2, gap: 37, land: .165, smear: null },
    },
  });
}
/* Цепь за рукоятью у героя и у куклы в сумке */
function flailStep(A, dt) {
  const c = A.L.chain, p = A.lastP || {}; if (!A.tip || !A.hand) { A.rope = null; A.comet = null; return; }
  const me = A === P, s = me ? P.state : '', seg = FLS * c.k, n = c.n, ax = A.wx(A.tip[0]), ay = A.wy(A.tip[1]), old = A.rope && A.rope.length === n + 1 ? A.rope[n] : null; let spin = null, pin = null;
  if (p.ring) { /* в вихре цепь натянута: отсюда шар и полетит дальше */
    const L = WEAPON.flail.len, u = (ax - A.wx(A.hand[0])) / L, v = (ay - A.wy(A.hand[1])) / L, R = old ? A.rope : null; A.rope = Array.from({ length: n + 1 }, (_, i) => { const x = ax + u * i * seg, y = ay + v * i * seg; return { x, y, px: R ? R[i].x : x, py: R ? R[i].y : y }; }); A.ropeH = dt; A.comet = [];
    if (me) { const k = Math.floor((P.t * (ATK[s]?.rate || 1) - VORTEX.flail.t0) / .25); if (k !== A.whN && k >= 0 && k < 2) snd('whirlS', P.x, 1); A.whN = k; } return;
  }
  if (me) {
    if (s === 'charge' && P.t > .08) { const w = A.whirl = (A.whirl ?? Math.PI) + dt * TAU * (2.2 + 2.2 * P.charge), k = Math.floor(w / TAU); spin = { w, m: smooth((P.t - .08) / .14) }; if (k !== A.whN) { A.whN = k; snd('whirlS', P.x, .45 + .6 * P.charge); } }
    /* карусель: цепь вытянута силой руны, шар ходит по кругу вокруг всего тела */
    else if (s === 'art' && P.art && P.art.wheel) { const W = P.art.wheel; if (W.pin) pin = W.pin; else spin = { w: W.w, m: W.m, r: 33 * W.k, dy: 25 * W.k, ry: 8.5, tail: 58 }; }
    /* замах кончился: шар доходит до спины и оттуда летит вперёд */
    else if (s === 'smash' && P.t < .06 && A.whirl !== undefined) { if (A.whTo === undefined) { A.whFr = A.whirl; A.whTo = Math.ceil((A.whirl - Math.PI) / TAU) * TAU + Math.PI; } spin = { w: lerp(A.whFr, A.whTo, clamp(P.t / .05, 0, 1)), m: 1 }; }
    else { A.whirl = A.whTo = undefined; const f = P.target; if (s === 'riposte' && f && !f.dead && P.t > .17 && P.t < .5) pin = [f.x - P.face * f.r * .5, f.boss && f.heartAt ? f.wy(f.heartAt[1]) : f.y - (f.mid || 22)]; else if (s === 'plunge' && !P.did && P.t > .14) pin = [ax + P.face * 5, ay + seg * n * .9]; }
  }
  const busy = !me || !!ATK[s] || s === 'charge' || s === 'riposte' || s === 'art', from = old && { x: old.x, y: old.y }, wheel = me && s === 'art' && P.art && P.art.wheel, long = A.chainL = wheel ? 1 + 1.15 * wheel.k : Math.max(1, (A.chainL || 1) - dt * 6), T = swingRope(A, dt, { n, k: c.k, spin, pin, slick: busy, calm: !busy, long }); if (!T) return; if (!busy) A.comet.splice(0, 13);
  /* рывок натянутой цепи слышно; горящий шар сыплет искрами */
  const q = A.rope[n]; if (from) { const vx = (q.x - from.x) / T, vy = (q.y - from.y) / T, V0 = A.ballV || [0, 0], j = Math.hypot(vx - V0[0], vy - V0[1]); A.ballV = [vx, vy]; if (me && j > 260 && !(A.clinkT > G.t) && s !== 'charge') { A.clinkT = G.t + .22; snd('chainTick', q.x, clamp(j / 900, .25, .8)); } }
  if (me && P.burn > 0 && Math.random() < .7) part(q.x + rnd(-3, 3), q.y + rnd(-3, 2), rnd(-14, 14), rnd(-46, -8), rnd(.2, .5), pick(C.ember), { g: -20, glow: true, floor: false });
}
Actor.prototype.rigging = function (p) { const c = this.L && this.L.chain; if (!c) return; p.links = c.n; p.hot = this === P && P.burn > 0; if (p.ring) return; p.flail = this.rope && this.rope.length === c.n + 1 ? this.loc({ p: this.rope }) : null; p.comet = this.comet && this.comet.length > 1 ? this.loc({ p: this.comet }) : null; };
/* у костра кистень воткнут рукоятью в землю, а шар свисает сбоку */
function hungBall(b, x, y) { const m = HUE.iron, q = bend([[x, y], [x - 3, y - 2], [x - 6, y + 1], [x - 6.4, y + 7]], 0, 1.6); for (let i = 2; i < q.length; i += 2) { b.path([q[i - 2], q[i - 1], q[i], q[i + 1]], m[1], 2); if (i % 4) b.set(q[i], q[i + 1], m[4]); } flailBall(b, x - 6.4, y + 11, .9, 1.57); }
/* щит или клинок не помог: один раз сказать об этом */
function overGuard(f) { if (f.overT > G.t) return; f.overT = G.t + 20; shout(f, 'Через щит', C.spark[1]); snd('chain', f.x, .6); }

/* ---------- обереги ---------- */
/* Капля Драупнира: восемь попаданий копят капли, девятое бьёт втрое. Пропуск, промах или рана — всё сначала */
const nineK = () => MOD.ninth && P.nine >= 8 ? 3 : 1;
function nineHit(x, y) {
  if (!MOD.ninth) { P.nine = 0; return; } if (P.nine >= 8) { P.nine = 0; P.nineT = G.t; FX.ring(x, y, 58, '#ffd95a', .34); FX.ring(x, y, 34, '#fff3c4', .2); lamp(x, y, 130, '#ffcf5a', .4); FX.text(x, y - 44, 'Девятый!', C.gold[3] || C.gold[2]); snd('gem7', x, 1); snd('gem4', x, .8); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; part(x + Math.cos(a) * 8, y + Math.sin(a) * 8, Math.cos(a) * 120, Math.sin(a) * 90 - 40, rnd(.5, .9), pick(C.gold), { g: 240, glow: true, s: 2 }); } return; }
  P.nine = (P.nine | 0) + 1; P.nineT = G.t; snd('gem' + Math.min(7, P.nine - 1), x, .28 + P.nine * .03);
}
function nineLost() { if (!(P.nine > 0)) return; for (let i = 0; i < P.nine; i++) G.spilt.push({ i, t: 0 }); if (P.nine > 3) snd('tapClay', P.x, .5); P.nine = 0; }
G.spilt = [];
/* взмах кончился: если шёл до касания и никого не нашёл, это промах */
function nineWas() { const a = ATK[P.state]; if (a && P.hits && P.t >= (a.hits || [a])[0].to && !P.hits.some(h => h.size)) nineLost(); }
/* капли под полосой сил: золотые — собраны, пустые — ждут; сорвался — осыпаются */
function drawNine(x, y, dt) {
  if (!MOD.ninth) return; const gold = ['#8a5f1e', '#ffcf5a', '#fff3c4'], n = P.nine | 0, full = n >= 8, on = clamp(1 - (G.t - (P.nineT ?? -9)) / .3, 0, 1);
  for (let i = 0; i < 8; i++) { const X = x + i * 5, up = full ? Math.round(Math.sin(G.t * 7 - i * .7) * .8) : 0, lit = i < n; g.fillStyle = '#0b0c08'; g.fillRect(X - 1, y - 1 - up, 4, 6); g.fillStyle = lit ? gold[1] : '#3a3322'; g.fillRect(X, y + 1 - up, 2, 3); if (lit) { g.fillRect(X, y - up, 1, 1); g.fillStyle = gold[2]; g.fillRect(X, y + 1 - up, 1, i === n - 1 && on > 0 || full ? 2 : 1); g.fillStyle = gold[0]; g.fillRect(X + 1, y + 3 - up, 1, 1); } }
  for (const q of G.spilt) { q.t += dt; g.fillStyle = gold[q.t < .15 ? 1 : 0]; g.fillRect(x + q.i * 5, Math.round(y + 1 + q.t * 14 + q.t * q.t * 160), 1, 2); } if (G.spilt.length) G.spilt = G.spilt.filter(q => q.t < .42);
}
/* Колесо вагонетки: удар с хода */
const rushK = () => MOD.rush && (P.state === 'lunge' || P.state === 'air' || P.state === 'plunge') ? 1 + MOD.rush : 1;
/* Подушка лежебоки: стоит и отдыхает */
function napping(dt) { const on = MOD.nap && P.state === 'move' && Math.abs(P.vx) < 8; if (!on) { P.napT = 0; return 1; } if (P.st < maxSt() - 1) { P.napT = (P.napT || 0) + dt; if (P.napT > .5) { P.napT = -.35; FX.text(P.x + P.face * 7, P.y - 50, 'z', hex('#cfe0e6')); } } return 1 + MOD.nap; }

/* ---------- значки ---------- */
{
  const gold = ramp('#5a3a10 #9a6a1e #d9a33a #ffd975 #fff6d0'), w = () => PAL.wood;
  Object.assign(PITICON, {
    flail: b => { const m = HUE.iron; b.path([2, 20, 9, 8], w()[2], 4); b.path([2, 19, 8, 8], w()[5], 2); for (const [x, y] of [[4, 17], [5, 14], [7, 11]]) b.path([x - 1, y - 1, x + 2, y + 1], DV.leather[0]); b.rect(7, 4, 5, 5, m[1]); b.rect(7, 4, 4, 4, m[3]); b.rect(7, 4, 5, 1, m[5]); b.path([12, 5, 14, 4], m[4], 2); b.ellipse(16, 5, 1.8, 1.4, m[4]); b.set(16, 5, INK); b.path([17, 6, 17, 9], m[4], 2); flailBall(b, 15.4, 14.6, .94, .5); b.ellipse(15.4, 14, 3.2, 3, m[3]); b.ellipse(16.2, 13, 1.7, 1.5, m[5]); b.path([12, 15.6, 18.6, 14.4], MINE.copper[3]); },
    draupnir: b => { for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, x = 11 + Math.cos(a) * 6.4, y = 8 + Math.sin(a) * 5.2; b.ellipse(x, y, 1.9, 1.7, gold[Math.sin(a) > .35 ? 0 : 1]); } for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, x = 11 + Math.cos(a) * 6.4, y = 7.5 + Math.sin(a) * 5.2; b.set(rn(x - .5), rn(y - .5), gold[i % 6 < 2 ? 3 : 2]); } b.path([7, 3, 10, 2], gold[4]); for (const [x, y, r] of [[5, 16.4, 1.5], [17, 16.4, 1.5], [11, 18.4, 2.3]]) { b.poly([x - r, y, x, y - r * 2.2, x + r, y], gold[2]); b.ellipse(x, y, r, r, gold[2]); b.set(rn(x - .8), rn(y - .6), gold[4]); b.set(rn(x + r * .4), rn(y + r * .4), gold[1]); } },
    whisker: b => { const c = ramp('#6f7672 #a9aea2 #dcdccb #fbf8e8'), q = bend([[3, 17], [8, 18], [13, 14], [15, 9], [13, 5], [9, 5], [8, 8], [11, 9]], 0, 1.2); b.path(q, c[0], 5); b.path(q, c[1], 4); b.path(q.map((v, i) => i & 1 ? v - .7 : v), c[2], 2); b.path(q.slice(0, (q.length * .31 | 0) * 2).map((v, i) => i & 1 ? v - 1 : v), c[3]); b.path([4, 14, 7, 21], hex('#8a2f20'), 2); b.path([4, 14, 6, 19], hex('#c65a3a')); b.path([6, 20, 9, 21], hex('#8a2f20')); },
    pillow: b => { const c = ramp('#5a4a3a #a08a6a #d4c29a #f3e8c8'), P0 = [3, 6, 8, 4.6, 14, 4.6, 19, 6, 18.4, 11, 19, 17, 14, 18.4, 8, 18.4, 3, 17, 3.6, 11]; b.poly(P0, c[0]); b.poly(P0.map((v, i) => i & 1 ? 11 + (v - 11) * .84 - .4 : 11 + (v - 11) * .88), (x, y) => (x + 1) % 5 === 0 ? hex('#a5533a') : c[y < 9 ? 3 : y > 14 ? 1 : 2]); b.rect(12, 11, 5, 5, hex('#5f7d6a')); b.rect(12, 11, 5, 1, hex('#8fb09a')); for (const [x, y] of [[11, 11], [11, 14], [17, 12], [14, 16]]) b.set(x, y, c[3]); for (const [x, y] of [[2, 5], [19, 5], [2, 17], [19, 17]]) b.rect(x, y, 2, 2, hex('#a5533a')); b.path([15, 3, 18, 1], c[3]); b.path([17, 3, 19, 2], c[2]); },
    wheel: b => { const m = HUE.iron, r = MINE.rust; b.ellipse(11, 11, 9.6, 9.6, m[0]); b.ellipse(11, 11, 9, 9, (x, y) => m[x + y < 16 ? 4 : x + y > 28 ? 1 : 2]); b.ellipse(11, 11, 6.6, 6.6, 0); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - .3; b.path([11, 11, 11 + Math.cos(a) * 7.4, 11 + Math.sin(a) * 7.4], m[1], 3); b.path([11, 10.6, 11 + Math.cos(a) * 7.2, 10.6 + Math.sin(a) * 7.2], m[3]); } b.ellipse(11, 11, 3, 3, m[1]); b.ellipse(10.8, 10.7, 2.3, 2.3, m[4]); b.rect(10, 10, 2, 2, INK); for (const [x, y] of [[4, 15], [16, 17], [18, 8]]) b.set(x, y, r[2]); b.path([5, 5, 8, 3], m[5]); },
    copper: b => { const c = MINE.copper, P0 = [4, 4, 9, 6, 13, 6, 18, 4, 19, 10, 17, 17, 11, 20, 5, 17, 3, 10]; b.poly(P0, c[1]); b.poly(P0.map((v, i) => i & 1 ? 11.6 + (v - 11.6) * .86 : 11 + (v - 11) * .86), (x, y) => c[x < 8 ? 4 : x > 14 ? 2 : 3]); b.path([11, 7, 11, 18], c[1]); b.path([10, 7, 10, 17], c[5]); for (const [x, y] of [[6, 7], [16, 7], [5, 12], [17, 12], [8, 17], [14, 17]]) { b.rect(x, y, 2, 2, c[1]); b.set(x, y, c[5]); } b.path([5, 10, 8, 10], VERDI[2] || c[2]); b.path([14, 14, 16, 13], VERDI[2] || c[2]); },
  });
}
refit();
