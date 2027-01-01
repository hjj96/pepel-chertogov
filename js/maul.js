'use strict';
/* Молот Брокка в руках героя. Он ниже ростом, и молот ему под стать, но всё равно велик: замах тянет тело назад,
   удар бросает вперёд, а от земли болванка отскакивает. Кто устоял под ударом, того валит земля. */

QUIVER.push('maul'); PRIZES.push('maul', 'fly');
HOWTO.maul = 'Отдаст только сам Брокк. То есть не отдаст.';

/* тот же молот, что у хозяина кузни: два медных пояса, золотая руна, рукоять в коже с медным яблоком */
WEAPON.clout = WEAPON.maul; GRIP.clout = GRIP.maul; TRAIL.clout = TRAIL.maul; LOOK.copperman.weapon = 'clout'; /* медный страж остаётся при своём */
{
  const b = new Buf(54, 30), m = HUE.iron, c = MINE.copper, w = PAL.wood, l = DV.leather; b.rect(1, 14, 34, 1, w[5]); b.rect(1, 15, 34, 2, w[2]); for (let i = 0; i < 6; i++) { b.rect(4 + i * 4, 14, 2, 3, l[1]); b.rect(4 + i * 4, 14, 2, 1, l[3] || l[2]); }
  b.rect(0, 13, 3, 5, c[2]); b.rect(0, 13, 3, 1, c[5]); b.rect(0, 17, 3, 1, c[0]); b.rect(30, 12, 5, 7, c[2]); b.rect(30, 12, 5, 1, c[5]); b.rect(30, 18, 5, 1, c[0]);
  b.poly([35, 1, 36, 0, 50, 0, 51, 1, 51, 29, 50, 30, 36, 30, 35, 29], (x, y) => y < 1 ? m[5] : y < 3 ? m[4] : y > 27 ? m[1] : x < 36 ? m[1] : x < 38 ? m[2] : x > 49 ? m[5] : x > 47 ? m[4] : m[3]);
  for (const y of [5, 21]) { b.rect(34, y, 18, 4, (x, q) => c[q === y ? 5 : q === y + 3 ? 1 : x < 37 ? 2 : x > 48 ? 4 : 3]); for (const x of [37, 42, 47]) b.set(x, y + 1, c[5]); }
  const gd = ramp('#6a4712 #b98a30 #f2cf6a #fff2c0'); b.path([38, 12, 48, 12], m[1], 2); b.path([38, 13, 40.6, 18, 43, 13, 45.4, 18, 48, 13], m[1], 2); b.path([38, 11, 48, 11], gd[2]); b.path([38, 12, 40.4, 17, 43, 12, 45.4, 17, 48, 12], gd[2]); b.set(48, 11, gd[3]); b.set(43, 12, gd[3]); b.set(38, 11, gd[1]);
  WEAPON.maul = { b, px: 9, py: 15.5, len: 40, hw: 13, hb: 13, squat: true }; /* squat: болванка не проходит сквозь пол, а проносится сбоку и видна короче */
}
GRIP.maul = [-6.5, 8, -5];

const ML_IDLE = pose({ ln: -1, hy: .8, ax: 5, ay: 10, ab: 6, wa: -130, two: 1, f1x: 6, f2x: -6 }), ML_BLOCK = pose({ hy: 2.6, ln: -1, tw: -.3, ax: 9, ay: 8, ab: 5, wa: -66, two: 1, f1x: 7, f2x: -8 });
{
  /* болванка на земле: рукоять почти лежит, спина согнута */
  const M1 = { ln: 13, hx: 6, hy: 6, tw: .8, hdx: 1, hdy: 1.6, ax: 13, ay: 12, ab: 4, wa: 8, two: 1, f1x: 16, f2x: -11, f2p: -.4 }, M2 = { ln: -8, hx: 5, hy: .4, tw: .6, hdx: -1.4, ax: 0, ay: -14, ab: -4, wa: -160, two: 1, f1x: 15, f2x: -8, f2p: -.3 }, MW = pose({ ln: -9, hx: -4, hy: 2.8, tw: -1, hdx: -1.4, hdy: -.6, ax: -6, ay: -17, ab: -5, wa: -188, two: 1, f1x: 9, f2x: -9 });
  Object.assign(ANIM, {
    /* сверху оземь: плечо, спина, шаг — и отскок */
    mlSlam: [[0, ML_IDLE], K(.16, { ln: -7, hx: -3, hy: 1.8, tw: -.7, ax: -4, ay: -12, ab: -5, wa: -156, two: 1, f1x: 6, f1y: -2, f2x: -8 }, easeOut), K(.285, { ln: -13, hx: -6, hy: .6, tw: -1, hdx: -2, hdy: -.6, ax: -8, ay: -16, ab: -5, wa: -206, two: 1, f1x: 10, f1y: -11, f1p: .3, f2x: -9, f2p: -.5 }, easeOut), K(.38, { ln: 15, hx: 7, hy: 6.4, tw: 1, hdx: 2, hdy: 2, ax: 14, ay: 11, ab: 3, wa: 8, two: 1, f1x: 17, f2x: -11, f2p: -.7 }, whip), K(.43, { ln: 11, hx: 6, hy: 4.8, tw: .9, hdx: 1, hdy: 1, ax: 13, ay: 6, ab: 4, wa: -9, two: 1, f1x: 17, f2x: -11, f2p: -.6 }, easeOut), K(.52, M1), K(.7, M1), K(.86, { ln: 6, hx: 4, hy: 3.6, tw: .2, ax: 9, ay: 9, ab: 5, wa: -34, two: 1, f1x: 13, f2x: -9 }), [1.12, ML_IDLE]],
    /* снизу вверх: отвёл за спину, закрутился всем телом и подбросил */
    mlGolf: [K(0, M1), K(.13, { ln: 7, hx: 3, hy: 6, tw: -.5, ax: -2, ay: 13, ab: 5, wa: 138, wl: .7, two: 1, f1x: 13, f2x: -9 }, easeOut), K(.25, { ln: 2, hx: -2, hy: 6.4, tw: -1, hdx: -1.2, ax: -12, ay: 9, ab: 5, wa: 184, two: 1, f1x: 11, f1y: -4, f2x: -11 }, easeOut), K(.35, { ln: 5, hx: 8, hy: 2, tw: 1, hdx: 1, ax: 16, ay: -2, ab: 3, wa: -24, two: 1, f1x: 18, f2x: -9, f2p: -.7 }, whip), K(.43, { ln: -7, hx: 7, hy: -.8, tw: 1, hdx: -1, hdy: -1, ax: 5, ay: -16, ab: 4, wa: -120, two: 1, f1x: 17, f1y: -1, f2x: -8, f2p: -.7 }, easeOut), K(.55, M2, easeOut), K(.7, { ...M2, ln: -4, hx: 4, wa: -150, ay: -10, ax: 2 }), [1.04, ML_IDLE]],
    /* с разбега: прыжок, молот тянет вперёд сильнее, чем ноги */
    mlRun: [K(0, { ln: 6, hx: 2, hy: 1, ax: 5, ay: 8, ab: 6, wa: -134, two: 1, f1x: 9, f2x: -7 }), K(.11, { ln: -3, hx: 1, hy: -2, tw: -.8, ax: -5, ay: -13, ab: -5, wa: -164, two: 1, f1x: 13, f1y: -9, f2x: -6, f2y: -5 }, easeOut), K(.22, { ln: -12, hx: 2, hy: -5, tw: -1, hdx: -1, ax: -8, ay: -16, ab: -5, wa: -208, two: 1, f1x: 16, f1y: -14, f1p: .3, f2x: -7, f2y: -10, f2p: -.8 }, easeOut), K(.315, { ln: 17, hx: 9, hy: 7, tw: 1, hdx: 2, hdy: 2.6, ax: 14, ay: 11, ab: 3, wa: 8, two: 1, f1x: 20, f2x: -14, f2p: -.8 }, whip), K(.365, { ln: 13, hx: 8, hy: 5.6, tw: 1, hdx: 1.6, hdy: 1.4, ax: 13, ay: 6, ab: 4, wa: -9, two: 1, f1x: 20, f2x: -14, f2p: -.7 }, easeOut), K(.46, { ...M1, hx: 8, f1x: 19, f2x: -13 }), K(.68, { ...M1, hx: 8, f1x: 19, f2x: -13 }), [1.14, ML_IDLE]],
    /* болванкой в грудь, как тараном */
    mlRam: [K(0, { ...ML_BLOCK }), K(.1, { ln: -5, hx: -4, hy: 2.8, tw: -.8, ax: -6, ay: 4, ab: 6, wa: -5, two: 1, f1x: 5, f2x: -9 }, easeOut), K(.19, { ln: 11, hx: 7, hy: 4, tw: 1, hdx: 2, ax: 11, ay: 4, ab: 4, wa: -4, two: 1, f1x: 17, f2x: -11, f2p: -.6 }, stab), K(.29, { ln: 10, hx: 7, hy: 4, tw: 1, hdx: 2, ax: 10, ay: 4, ab: 4, wa: -4, two: 1, f1x: 17, f2x: -11, f2p: -.6 }), [.6, { ...ML_BLOCK }]],
    mlAir: [K(0, { ln: -4, hx: -2, tw: -.8, hdx: -.6, ax: -6, ay: -13, ab: -5, wa: -160, two: 1, f1x: 7, f1y: -9, f1p: .2, f2x: -5, f2y: -5, f2p: -1 }), K(.125, { ln: -13, hx: -3, tw: -1, hdx: -1.4, hdy: -.6, ax: -9, ay: -16, ab: -5, wa: -212, two: 1, f1x: 10, f1y: -11, f1p: .3, f2x: -6, f2y: -7, f2p: -1.1 }, easeOut), K(.225, { ln: 15, hx: 3, tw: 1, hdx: 2, hdy: 2, ax: 14, ay: 7, ab: 3, wa: 30, two: 1, f1x: 3, f1y: -6, f1p: -.2, f2x: -9, f2y: -8, f2p: -1.3 }, whip), K(.33, { ln: 14, hx: 2, tw: 1, hdx: 2, hdy: 3, ax: 13, ay: 13, ab: 3, wa: 66, two: 1, f1x: 4, f1y: -5, f2x: -9, f2y: -7, f2p: -1.2 }, easeOut), K(.58, { ln: 8, hdy: 2, ax: 9, ay: 12, ab: 4, wa: 30, two: 1, f1x: 6, f1y: -2, f2x: -5, f2y: -4, f2p: -.6 })],
    /* обрушение */
    mdUp: [K(0, { ln: -1, tw: -.5, ax: 0, ay: -11, ab: -5, wa: -134, two: 1, f1x: 6, f1y: -7, f2x: -4, f2y: -4, f2p: -.8 }), K(.12, { ln: -11, hx: -2, hy: -2, tw: -1, hdx: -1.4, hdy: -1, ax: -7, ay: -17, ab: -5, wa: -196, two: 1, f1x: 10, f1y: -11, f1p: .3, f2x: -5, f2y: -9, f2p: -1 }, easeOut)],
    mdDown: [K(0, { ln: 4, tw: 0, hdx: 1, hdy: 1, ax: 7, ay: -16, ab: -3, wa: -96, two: 1, f1x: 1, f1y: -9, f1p: -.4, f2x: -7, f2y: -7, f2p: -1.2 }), K(.1, { ln: 13, hy: -1, tw: .4, hdx: 2, hdy: 3, ax: 14, ay: -4, ab: 3, wa: 12, two: 1, f1x: 2, f1y: -9, f1p: -.4, f2x: -8, f2y: -7, f2p: -1.2 }, easeOut)],
    mdHit: [K(0, { ln: 16, hx: 1, hy: 7, tw: .8, hdx: 2, hdy: 4, ax: 14, ay: 12, ab: 3, wa: 8, two: 1, f1x: 11, f2x: -11, f2p: -.8 }), K(.05, { ln: 14, hx: 1, hy: 6.4, tw: .8, hdx: 2, hdy: 3.4, ax: 13, ay: 7, ab: 3, wa: -7, two: 1, f1x: 11, f2x: -11, f2p: -.8 }, easeOut), K(.14, { ln: 15, hx: 1, hy: 7, tw: .8, hdx: 1.4, hdy: 4, ax: 13, ay: 12, ab: 3, wa: 9, two: 1, f1x: 11, f2x: -11, f2p: -.7 }), K(.36, { ln: 13, hx: 1, hy: 6, tw: .6, hdy: 3, ax: 12, ay: 12, ab: 3, wa: 8, two: 1, f1x: 10, f2x: -10, f2p: -.6 }), [.68, ML_IDLE]],
    /* копит удар: руки над головой, молот за спиной */
    mlWind: [[0, ML_IDLE], K(.19, { ln: -6, hx: -3, hy: 2, tw: -.7, ax: -3, ay: -13, ab: -5, wa: -152, two: 1, f1x: 6, f1y: -2, f2x: -8 }), [.34, MW]],
    mlSmash: [[0, MW], K(.07, { ln: -14, hx: -4, hy: -1.4, tw: -1, hdx: -2, hdy: -1, ax: -8, ay: -17, ab: -5, wa: -212, two: 1, f1x: 14, f1y: -12, f1p: .3, f2x: -9, f2y: -2, f2p: -.7 }, easeOut), K(.16, { ln: 17, hx: 8, hy: 7.4, tw: 1, hdx: 2, hdy: 2.6, ax: 14, ay: 12, ab: 3, wa: 8, two: 1, f1x: 19, f2x: -13, f2p: -.8 }, whip), K(.215, { ln: 13, hx: 7, hy: 5.6, tw: 1, hdx: 1.6, hdy: 1.4, ax: 13, ay: 5, ab: 4, wa: -13, two: 1, f1x: 19, f2x: -13, f2p: -.7 }, easeOut), K(.32, { ...M1, hx: 7, hy: 7, f1x: 18, f2x: -12 }), K(.58, { ...M1, hx: 7, hy: 7, f1x: 18, f2x: -12 }), [1.02, ML_IDLE]],
    /* добивание стоящего на коленях: через плечо, с приседом */
    mlRip: [K(0, { ln: -5, hx: -2, hy: 1, tw: -1, ax: -5, ay: -14, ab: -5, wa: -160, two: 1, f1x: 6, f2x: -7 }), K(.175, { ln: -13, hx: -5, hy: 0, tw: -1, hdx: -2, ax: -8, ay: -17, ab: -5, wa: -208, two: 1, f1x: 8, f1y: -9, f2x: -9 }), K(.245, { ln: 16, hx: 8, hy: 7.4, tw: 1, hdx: 2, hdy: 2.4, ax: 14, ay: 11, ab: 3, wa: 8, two: 1, f1x: 18, f2x: -12, f2p: -.7 }, whip), K(.3, { ln: 13, hx: 7, hy: 6, tw: 1, hdx: 1.4, hdy: 1.4, ax: 13, ay: 7, ab: 4, wa: -7, two: 1, f1x: 18, f2x: -12, f2p: -.6 }, easeOut), K(.38, { ...M1, hx: 7, f1x: 17, f2x: -11 }), K(.56, { ...M1, hx: 7, f1x: 17, f2x: -11 }), K(.74, { ln: 5, hx: 4, hy: 3.4, tw: .1, ax: 9, ay: 8, ab: 5, wa: -46, two: 1, f1x: 13, f2x: -8 }), [1, ML_IDLE]],
  });
  VORTEX.maul = { t0: .24, t1: .96, end: 1.5, turns: 2, from: { ...M2, wa: 200 }, y: 4, hy: 4.6, r: 13, len: 40, ry: 11, two: 1, to: ML_IDLE };
  const Q = { blunt: true, big: true, breaks: true, room: true }; /* room — замахиваясь, отступает, чтобы пришлось болванкой, а не рукоятью */
  Object.assign(ARMS.maul, {
    name: 'Молот Брокка', what: 'Долгий замах, зато валит с ног почти любого. Кто устоял, под тем вздрогнет земля.', look: 'maul', pips: [5, 3, 1], sling: true, rip: 'mlRip', press: (x, g) => { FX.ring(x, g - 2, 46, '#ffe2a0', .3, .24); FX.stone(x, g, 10, 120); FX.dust(x, 14, 14, 80, g); lamp(x, g - 8, 80, '#ffc46a', .16); snd('slam', x, .8); snd('bong', x, .4); kick(P.face * 2, 7); shake(5); }, wind: 'mlWind', dive: 'md', reach: 54,
    hold: { idle: { ...ML_IDLE }, run: { ax: 6, ay: 10, ab: 6, wa: -138, two: 1 }, block: { ...ML_BLOCK } },
    mv: {
      atk1: { ...Q, anim: 'mlSlam', from: .36, to: .42, reach: 52, dmg: 42, poise: 42, st: 27, chain: .62, roll: .58, dash: [.17, .37, 175], next: 'atk2', cut: 68, w: 2, gap: 42, at: 60, thud: .38, smear: { t0: .29, t1: .42 }, wave: () => tremor(60, 44, .6, .023) },
      atk2: { ...Q, anim: 'mlGolf', hits: [{ from: .33, to: .4, fell: true }], from: .33, to: .4, reach: 54, dmg: 38, poise: 46, st: 26, chain: .6, roll: .56, dash: [.16, .33, 190], next: 'atk3', cut: -66, w: 2, gap: 42, smear: { t0: .328, t1: .45 } },
      atk3: { ...Q, spin: 'maul', hits: [{ from: .4, to: .468, k: .6, cut: 6 }, { from: .516, to: .584, k: .6, side: -1, cut: 6 }, { from: .633, to: .7, k: .7, cut: 6 }, { from: .749, to: .817, k: .7, side: -1, cut: 6 }, { from: .9, to: .985, k: 1.25, w: 2.3, cut: -8, fell: true }], from: .4, to: .985, reach: 53, dmg: 34, poise: 34, st: 32, chain: 1.08, roll: 1, dash: [.2, .92, 96], next: 'atk1', cut: 6, w: 1.8, gap: 40 },
      poke: { anim: 'mlRam', blunt: true, room: true, from: .15, to: .235, reach: 60, dmg: 17, poise: 34, st: 16, chain: .32, roll: .28, dash: [.09, .19, 120], next: 'poke', cut: 2, w: 1.3, gap: 48, thrust: true, push: 250 },
      lunge: { ...Q, anim: 'mlRun', hits: [{ from: .295, to: .36, fell: true }], from: .295, to: .36, reach: 54, dmg: 50, poise: 54, st: 30, chain: .66, roll: .6, dash: [.02, .3, 262], next: 'atk2', cut: 68, w: 2.2, gap: 44, at: 64, thud: .315, smear: { t0: .23, t1: .36 }, wave: () => tremor(64, 52, .8, .02) },
      rise: { ...Q, anim: 'mlGolf', rate: 1.3, hits: [{ from: .254, to: .315, fell: true }], from: .254, to: .315, reach: 53, dmg: 36, poise: 42, st: 24, chain: .46, roll: .42, dash: [.03, .25, 160], next: 'atk1', cut: -66, w: 1.9, gap: 42, smear: { t0: .254, t1: .35 } },
      counter: { ...Q, anim: 'mlSlam', rate: 1.3, hits: [{ from: .277, to: .325, fell: true }], from: .277, to: .325, reach: 53, dmg: 54, poise: 62, st: 26, chain: .5, roll: .46, dash: [.03, .28, 140], next: 'atk2', cut: 68, w: 2.2, gap: 42, at: 60, shove: .05, thud: .292, smear: { t0: .223, t1: .325 }, wave: () => tremor(60, 48, .7, .018) },
      air: { ...SWORD.air, ...Q, anim: 'mlAir', from: .2, to: .3, reach: 52, dmg: 44, poise: 44, st: 23, w: 2.1, gap: 30, smear: { t0: .13, t1: .3 } },
      plunge: { ...SWORD.plunge, ...Q, reach: 58, back: 20, dmg: 68, poise: 78, st: 30, w: 2.6, at: 54, wave: h => tremor(54, 58 + h * 26, .9 + h * .5, .02) },
      smash: { ...SWORD.smash, ...Q, anim: 'mlSmash', wind: .48, from: .14, to: .205, reach: 55, dmg: 62, poise: 70, st: 40, chain: .64, roll: .6, dash: [0, .15, 230], w: 2.5, gap: 44, at: 62, land: .16, smear: { t0: .07, t1: .21 }, wave: () => earthRun(P.charge) },
    },
  });
}

/* ---------- земля вздрагивает ---------- */
/* рядом с местом удара: слабый толчок всем, кого не задела болванка */
function tremor(dx, R, k, wait) {
  const face = P.face; later(wait, () => {
    if (!ATK[P.state]) return; const x = P.x + face * dx, g = P.y, hit = P.hits && P.hits[0]; FX.ring(x, g - 1, R, '#e8e2c8', .28, .2); snd('maulGround', x, hit?.size ? .42 : .8); snd('rumble', x, hit?.size ? .13 : .22); for (const s of [-1, 1]) for (let i = 1; i < 4; i++) later(i * .03, () => { const u = x + s * i * R / 4; FX.dust(u, 3, 8, 36); if (i & 1) FX.stone(u, g, 2, 80); });
    for (const f of G.foes) if (foeAlive(f) && !f.fly && !f.ledge && !(hit && hit.has(f)) && Math.abs(f.x - x) < R + f.r * .5 && Math.abs(f.y - g) < 22) {
      const dir = Math.sign(f.x - P.x) || face;
      const r = f.hurt({ dmg: Math.round(9 * k * power()), poise: 30 * k, dir, w: 1 });
      if (r !== 'none') steelImpact(f, r, { id: 'maul', x: f.x, y: f.y - 7, dir, cut: -70, w: .6 + .4 * k,
        blunt: true, shot: true, volume: .58, own: false });
      if (!f.boss) f.vx = dir * (f.heavyBody ? 30 : 80);
    }
  });
}
/* накопленный удар: трещина бежит вперёд и подбрасывает плиты */
function earthRun(c) {
  const F = P.face, g = P.y, x0 = P.x + F * 62, n = 3 + Math.round(c * 7), swingHits = P.hits?.[0], seen = new Set(swingHits), k = .45 + c * .55; later(.02, () => { FX.ring(x0, g - 1, 46 + 26 * c, '#ffe2a0', .3, .2); snd('rumble', x0, .4 + c * .5); if (c > .6) { shake(5); snd('slam', x0, .7); } });
  for (let i = 0; i < n; i++) later(.04 + i * .034, () => {
    const x = x0 + F * i * 15; if (walled(x0, x, g) || Math.abs(ground(x) - g) > 26) return; const y = ground(x); FX.stone(x, y, 3 + (c * 4 | 0), 120); FX.dust(x, 4, 8, 50); if (c > .6) { for (let j = 0; j < 3; j++) part(x + rnd(-5, 5), y - 2, rnd(-10, 10), rnd(-150, -60), rnd(.2, .5), pick(C.gold), { g: 300, glow: true }); lamp(x, y - 6, 46, '#ffd27a', .14); } if (!(i & 1)) snd('stone', x, .35);
    for (const f of G.foes) if (foeAlive(f) && !f.fly && !f.ledge && !seen.has(f) && Math.abs(f.x - x) < 10 + f.r && Math.abs(f.y - y) < 24) {
      seen.add(f); swingHits?.add(f);
      const r = f.hurt({ dmg: Math.round(30 * k * power()), poise: 48 * k, dir: F, w: 1.7, fell: !f.boss && !f.heavyBody, over: true });
      if (r !== 'none') steelImpact(f, r, { id: 'maul', x: f.x, y: f.y - 8, dir: F, cut: -80, w: 1 + .85 * c,
        blunt: true, heavy: c > .6, shot: true, volume: .85, own: false });
      if (!f.boss) f.vx = F * (f.heavyBody ? 40 : 110);
    }
    smite(x - 8, x + 8, y - 26, y + 3, F, 1.4, null, { from: x - F * 4 });
  });
}

/* ---------- значки ---------- */
Object.assign(PITICON, {
  maul: b => {
    const w = PAL.wood, m = HUE.iron, c = MINE.copper, S = Math.SQRT1_2, X = 14, Y = 8, at = (u, v) => [X + (u + v) * S, Y + (u - v) * S], box = (u, v, u1 = -u, v1 = -v) => [...at(u, v), ...at(u1, v), ...at(u1, v1), ...at(u, v1)], uv = f => (x, y) => { const p = (x + .5 - X) * S, q = (y + .5 - Y) * S; return f(p + q, p - q); };
    b.path([2, 20, 11, 11], w[1], 4); b.path([2, 19, 11, 10], w[5], 2); for (const i of [0, 1, 2]) b.path([3 + i * 2, 17 - i * 2, 5 + i * 2, 19 - i * 2], DV.leather[1]); b.rect(0, 19, 3, 3, c[3]); b.rect(0, 19, 3, 1, c[5]);
    b.poly(box(-9.6, -5.4, 9.6, 5.4), uv((u, v) => m[u < -8 ? 5 : u > 8 ? 1 : v < -4 ? 1 : v > 4 ? 5 : 3])); for (const u of [-5.6, 5.6]) b.poly(box(u - 1.7, -5.6, u + 1.7, 5.6), uv((q, v) => c[q < u - .7 ? 5 : q > u + .7 ? 1 : v > 3 ? 4 : 3]));
    const z = [[-3, 2.6], [-1.4, -2.4], [0, 1.6], [1.4, -2.4], [3, 2.6]].flatMap(([u, v]) => at(u, v)); b.path(z.map((v, i) => i & 1 ? v + 1 : v), m[0]); b.path(z, hex('#ffd66e'));
  },
  fly: b => {
    const d = ramp('#141c1c #23322f #37504a #5f8a76 #a6d2b0'), g = ramp('#6d7d80 #9db3b4 #d2e2de'), e = ramp('#4a120e #8e2a1c #d2553a #ffb08a');
    for (const s of [-1, 1]) for (const [y, l] of [[9, -2], [12, 1], [15, 4]]) b.path([11 + s * 4, y, 11 + s * 8, y + l * .4, 11 + s * 9.6, y + l + 2], d[0]);
    b.ellipse(11, 14.4, 4.8, 6, (x, y) => d[y % 3 === 0 ? 0 : x < 10 ? 3 : x > 13 ? 1 : 2]); b.ellipse(11, 9, 4.6, 3.6, (x, y) => d[x < 10 ? 2 : 1]); b.set(9, 13, d[4]); b.set(9, 16, d[4]);
    for (const s of [-1, 1]) { b.poly([11 + s, 8, 11 + s * 6, 9, 11 + s * 9, 14, 11 + s * 8, 18.6, 11 + s * 4.6, 17], (x, y) => g[(x * s + y) % 5 < 1 ? 0 : 1]); b.path([11 + s * 1.6, 8, 11 + s * 6, 9.6, 11 + s * 8.4, 15], g[2]); b.path([11 + s * 2, 9, 11 + s * 6.4, 17], g[0]); }
    b.ellipse(11, 4.8, 5, 3.4, d[1]); for (const s of [-1, 1]) { b.ellipse(11 + s * 3.4, 4.6, 2.7, 2.9, e[1]); b.ellipse(11 + s * 3.6, 5, 1.8, 1.9, e[2]); b.path([11 + s * 1.2, 4, 11 + s * 5.4, 2.4], d[0], 2); b.set(rn(11 + s * 3.4 - .5), 5, INK); } b.set(8, 6, e[3]); b.set(15, 6, e[3]); b.path([11, 7, 11, 9], d[0]);
  },
});
CHARMS.fly = CHARMS.fly || { name: 'Подозрительная муха', what: 'Время от времени садится врагу на нос, и тот забывает, зачем пришёл. На имя Локи не отзывается. Делает вид.', mod: { fly: 1 } };
refit();
