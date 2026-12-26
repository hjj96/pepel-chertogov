'use strict';
/* Добыча усыпальницы: двуручный меч ярла и скрамасакс со своими приёмами, глухой шлем, венец кургана и три оберега. */

Object.assign(MOD, { proud: 0, horn: 0, brave: 0, feast: 0 }); Object.assign(MOD0, { proud: 0, horn: 0, brave: 0, feast: 0 });
Object.assign(PERK, { 'head:great': { regen: -.2 }, 'head:crown': { horn: -.5, feast: 9 } });
RACK.head.push('great', 'crown'); QUIVER.push('seax', 'great'); PRIZES.push('great', 'head:crown');
Object.assign(HOWTO, {
  'head:great': 'Сундук в сторожевой башне усыпальницы, за провалом.', 'head:crown': 'Венец носит Торгрим, ярл под холмом.', great: 'Меч ярла Торгрима. Отдаст только с боем.', seax: 'Сундук на дальнем берегу Мёртвого озера.',
  band: 'Сундук в сокровищнице под курганом.', tear: 'В усыпальнице каменные девы плачут по-настоящему.', konung: 'Двое мёртвых в усыпальнице играют на него в тафл.',
});
/* каждый убитый возвращает здоровье тому, кто в венце */
function feast(f) { if (!MOD.feast || f.boss || P.state === 'die' || P.hp >= maxHp()) return; P.hp = Math.min(maxHp(), P.hp + MOD.feast); P.chip = Math.max(P.chip, P.hp); FX.back(f.x, f.y - 24, 7); snd('rally'); }

/* ---------- двуручный меч ---------- */
/* клинок в рост человека. Стоит у плеча, в беге тянется следом, рубит широко — достаёт и тех, кто сзади */
const GS_IDLE = pose({ ln: 1, hx: -.6, hy: 1.6, tw: -.2, ax: 5, ay: 7.4, ab: 5, wa: -112, two: 1, f1x: 6, f2x: -6 });
{
  const G1 = { ln: 9, hx: 8, hy: 4, tw: .9, hdy: 1, ax: 1, ay: 14, ab: 5, wa: 118, two: 1, f1x: 17, f2x: -10, f2p: -.4 }, G2 = { ln: -5, hx: 8, hy: 1.4, tw: .7, hdx: -1, ax: -1, ay: -13, ab: -4, wa: -152, two: 1, f1x: 16, f2x: -8, f2p: -.3 }, RUN = { ax: -4, ay: 11.4, ab: 5, wa: 167, two: 1 };
  Object.assign(ANIM, {
    /* с плеча наискось и вниз; клинок проходит у земли и уходит за спину */
    gs1: [[0, GS_IDLE], K(.09, { ln: -4, hx: -3, hy: 2, tw: -.7, ax: -4, ay: -9, ab: -5, wa: -156, two: 1, f1x: 5, f1y: -2, f2x: -7 }, easeOut), K(.155, { ln: -8, hx: -5, hy: 2.4, tw: -1, hdx: -1.4, ax: -9, ay: -11, ab: -5, wa: -198, two: 1, f1x: 7, f1y: -6, f1p: .2, f2x: -8, f2p: -.3 }, easeOut), K(.24, { ln: 11, hx: 9, hy: 3.8, tw: 1, hdx: 2, hdy: 1, ax: 17, ay: 6, ab: 2, wa: 18, two: 1, f1x: 18, f2x: -11, f2p: -.6 }, whip), K(.29, { ln: 11, hx: 9, hy: 4.2, tw: 1, hdx: 1, hdy: 1.6, ax: 10, ay: 13, ab: 4, wa: 76, two: 1, f1x: 18, f2x: -11, f2p: -.5 }, easeOut), K(.38, G1, easeOut), K(.48, { ...G1, wa: 122 }), [.78, { ...GS_IDLE, wa: 248 }]],
    /* от земли вверх: подсекает, поднимает и кладёт клинок за плечо */
    gs2: [K(0, G1), K(.08, { ln: 5, hx: 3, hy: 4.4, tw: -.4, ax: -7, ay: 12.4, ab: 5, wa: 156, two: 1, f1x: 13, f1y: -2, f2x: -9 }, easeOut), K(.135, { ln: 2, hx: 1, hy: 4.6, tw: -1, hdx: -1, ax: -11, ay: 9, ab: 5, wa: 180, two: 1, f1x: 12, f1y: -4, f1p: .2, f2x: -10 }, easeOut), K(.22, { ln: 7, hx: 11, hy: 2.4, tw: 1, hdx: 1, ax: 18, ay: -1, ab: 3, wa: -20, two: 1, f1x: 20, f2x: -9, f2p: -.7 }, whip), K(.29, { ln: -2, hx: 10, hy: .4, tw: 1, hdx: -1, ax: 6, ay: -13, ab: 4, wa: -118, two: 1, f1x: 19, f2x: -8, f2p: -.5 }, easeOut), K(.42, G2), [.74, GS_IDLE]],
    /* с разбега: клинок из-за спины описывает полный круг над головой */
    gsRun: [K(0, { ln: 8, hx: 2, hy: 1.4, hdx: 1, ...RUN, f1x: 9, f2x: -7 }), K(.07, { ln: 2, hx: 1, hy: 2, tw: -.8, ax: -10, ay: 3, ab: 6, wa: 196, two: 1, f1x: 12, f1y: -4, f2x: -8 }, easeOut), K(.13, { ln: -6, hx: 2, hy: -2, tw: -.9, hdx: -1, ax: -6, ay: -13, ab: -5, wa: 226, two: 1, f1x: 15, f1y: -9, f1p: .3, f2x: -8, f2y: -3, f2p: -.8 }, easeOut), K(.215, { ln: 13, hx: 12, hy: 4.2, tw: 1, hdx: 3, hdy: 1, ax: 18, ay: 8, ab: 2, wa: 392, two: 1, f1x: 23, f2x: -14, f2p: -.8 }, whip), K(.28, { ln: 13, hx: 12, hy: 4.8, tw: 1, hdx: 2, hdy: 2, ax: 13, ay: 13, ab: 3, wa: 418, two: 1, f1x: 22, f2x: -13, f2p: -.7 }, easeOut), K(.46, { ln: 11, hx: 10, hy: 4.4, tw: .8, hdy: 1.4, ax: 12, ay: 13, ab: 4, wa: 420, two: 1, f1x: 20, f2x: -12, f2p: -.5 }), [.8, { ...GS_IDLE, wa: 248 }]],
    gsUp: [K(0, { ln: 0, tw: -.4, ax: 3, ay: -11, ab: -4, wa: -110, two: 1, f1x: 5, f1y: -6, f2x: -4, f2y: -4, f2p: -.8 }), K(.12, { ln: -4, hx: -1, hy: -1, tw: -.4, hdx: -1, hdy: -1, ax: 7, ay: -15, ab: -4, wa: 92, two: 1, f1x: 8, f1y: -10, f1p: .3, f2x: -5, f2y: -8, f2p: -1 }, easeOut)],
    gsDown: [K(0, { ln: 6, hy: -1, tw: .2, hdx: 2, hdy: 2, ax: 11, ay: -8, ab: 3, wa: 86, two: 1, f1x: 1, f1y: -9, f1p: -.4, f2x: -7, f2y: -7, f2p: -1.2 }), K(.08, { ln: 9, hy: -1, tw: .3, hdx: 2, hdy: 3, ax: 12, ay: -4, ab: 3, wa: 84, two: 1, f1x: 2, f1y: -8, f1p: -.4, f2x: -8, f2y: -7, f2p: -1.2 }, easeOut)],
    gsHit: [K(0, { ln: 14, hx: 2, hy: 5, tw: .4, hdx: 2, hdy: 4, ax: 15, ay: -6, ab: 3, wa: 78, two: 1, f1x: 9, f2x: -10, f2p: -.8 }), K(.06, { ln: 15, hx: 2, hy: 5.6, tw: .4, hdx: 2, hdy: 4.6, ax: 15, ay: -4, ab: 3, wa: 76, two: 1, f1x: 9, f2x: -11, f2p: -.9 }, easeOut), K(.34, { ln: 12, hx: 2, hy: 5, tw: .3, hdx: 1, hdy: 3, ax: 14, ay: -5, ab: 3, wa: 74, two: 1, f1x: 9, f2x: -10, f2p: -.6 }), [.62, { ...GS_IDLE, wa: -112 }]],
  });
  VORTEX.great = { t0: .13, t1: .72, end: 1.16, turns: 2, from: G2, y: 4, hy: 3.6, r: 12, len: 47, ry: 12, two: 1, to: GS_IDLE };
  ARMS.great = {
    name: 'Двуручный меч ярла', what: 'Широкие дуги задевают всех вокруг. Щит за спиной.', look: 'great', pips: [4, 5, 2], rip: 'axeRip', sling: true, reach: 58, dive: 'gs', hold: { idle: { ...GS_IDLE }, run: { ...RUN }, block: { ...A_BLOCK, wa: -58 } },
    mv: {
      atk1: { anim: 'gs1', hits: [{ from: .208, to: .29 }, { from: .29, to: .36, side: -1, k: .5, reach: 40 }], from: .208, to: .29, reach: 60, dmg: 25, poise: 19, st: 18, chain: .4, roll: .36, dash: [.1, .24, 200], next: 'atk2', cut: 50, w: 1.5, gap: 34, big: true, smear: { t0: .165, t1: .34 } },
      atk2: { anim: 'gs2', hits: [{ from: .19, to: .27 }, { from: .3, to: .37, side: -1, k: .5, reach: 38 }], from: .19, to: .27, reach: 61, dmg: 25, poise: 20, st: 18, chain: .4, roll: .36, dash: [.09, .22, 200], next: 'atk3', cut: -44, w: 1.5, big: true, smear: { t0: .145, t1: .34 } },
      atk3: { spin: 'great', hits: [{ from: .268, to: .335, k: .55, cut: 6 }, { from: .365, to: .43, k: .55, side: -1, cut: 6 }, { from: .46, to: .53, k: .7, cut: 6 }, { from: .56, to: .625, k: .7, side: -1, cut: 6 }, { from: .655, to: .74, k: 1.15, w: 2.1, cut: -8 }], from: .268, to: .74, reach: 58, dmg: 23, poise: 20, st: 27, chain: .82, roll: .76, dash: [.13, .66, 105], next: 'atk1', cut: 6, w: 1.4, big: true },
      lunge: { anim: 'gsRun', hits: [{ from: .172, to: .25 }], from: .172, to: .25, reach: 62, dmg: 35, poise: 34, st: 23, chain: .47, roll: .42, dash: [.03, .2, 290], next: 'atk2', cut: 56, w: 1.9, gap: 36, big: true, smear: { t0: .12, t1: .285 } },
      rise: { anim: 'gs2', rate: 1.3, from: .146, to: .21, reach: 60, dmg: 26, poise: 24, st: 17, chain: .31, roll: .28, dash: [.02, .16, 190], next: 'atk1', cut: -44, w: 1.5, big: true, smear: { t0: .11, t1: .262 } },
      counter: { anim: 'gs1', rate: 1.25, from: .166, to: .235, reach: 60, dmg: 37, poise: 40, st: 20, chain: .36, roll: .32, dash: [.02, .19, 170], next: 'atk2', cut: 50, w: 1.9, gap: 34, big: true, shove: .05, smear: { t0: .13, t1: .275 } },
      air: { ...SWORD.air, rate: .9, from: .146, to: .28, reach: 58, dmg: 31, poise: 30, st: 18, w: 1.8, gap: 30, big: true, smear: { t0: .078, t1: .25 } },
      plunge: { ...SWORD.plunge, reach: 48, back: 34, dmg: 50, poise: 54, st: 24, w: 2.4 },
      smash: { ...SWORD.smash, rate: .92, wind: .34, from: .085, to: .165, reach: 62, dmg: 46, poise: 44, st: 32, chain: .52, roll: .48, w: 2.2, gap: 38, land: .1, smear: { t0: .013, t1: .19 } },
    },
  };
}

/* ---------- скрамасакс ---------- */
/* короткий нож: тот же меч, только вдвое живее. Кто стоит спиной — уже мёртв */
{
  const quick = (a, r, o) => { const q = { ...a, rate: (a.rate || 1) * r }; for (const k of ['from', 'to', 'chain', 'roll', 'shove', 'land']) if (a[k] !== undefined && a[k] < 9) q[k] = a[k] / r; q.dash = [a.dash[0] / r, a.dash[1] / r, a.dash[2]]; if (a.smear) q.smear = { t0: a.smear.t0 / r, t1: a.smear.t1 / r }; if (a.hits) q.hits = a.hits.map(h => ({ ...h, from: h.from / r, to: h.to / r })); return { ...q, ...o }; }, S = SWORD;
  ARMS.seax = {
    name: 'Скрамасакс', what: 'Длинный нож. Быстрее меча, а удар в спину втрое сильнее.', look: 'seax', pips: [2, 1, 5], reach: 36, rear: 3,
    mv: {
      atk1: quick(S.atk1, 1.42, { reach: 36, dmg: 13, poise: 7, st: 8, gap: 21, w: .8 }), atk2: quick(S.atk2, 1.42, { reach: 37, dmg: 13, poise: 7, st: 8, w: .8 }), atk3: quick(S.atk4, 1.6, { anim: 'atk4', reach: 45, dmg: 18, poise: 12, st: 10, gap: 23, w: 1.1, next: 'atk4' }), atk4: quick(S.atk3, 1.4, { reach: 35, dmg: 13, poise: 9, st: 13, next: 'atk1' }),
      lunge: quick(S.lunge, 1.25, { reach: 46, dmg: 23, poise: 18, st: 14, gap: 23 }), rise: quick(S.rise, 1.35, { reach: 37, dmg: 17, poise: 12, st: 9, gap: 22 }), counter: quick(S.counter, 1.25, { reach: 39, dmg: 25, poise: 24, st: 12, gap: 24 }),
      air: quick(S.air, 1.25, { reach: 36, dmg: 18, poise: 14, st: 9, chain: 9, roll: 9, gap: 18 }), plunge: { ...S.plunge, reach: 34, back: 20, dmg: 38, st: 15 }, smash: quick(S.smash, 1.15, { reach: 40, dmg: 31, poise: 26, st: 20, gap: 24 }),
    },
  };
}
refit();
