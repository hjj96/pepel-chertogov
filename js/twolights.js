'use strict';
/* Бой Соль и Мани — «Два светила». Брат и сестра бьются по очереди: днём впереди Соль, ночью Мани.
   Оба помнят, когда клинок другого коснётся рыцаря, и не требуют прыгнуть и перекатиться в один миг.
   У каждого часа свой главный удар. «Полдень»: светило встаёт над двором, и горит всё, кроме тени за спиной Мани.
   «Полночь»: стужа идёт от стен, и не мёрзнет только тот, кто стоит у меча Соль.
   Бывает, что они перекидываются солнцем, как мячом. Мяч можно отбить.
   Кто останется один, берёт клинок павшего во вторую руку, и его светило чернеет или наливается кровью.
   Тогда оживает каменный волк со стелы: ему обещали это светило, и на рыцаря ему наплевать. */
{
  const T = sagaLordArt.tools, { step, unit, orb, dot, stroke, sparkle, wisps } = T, ART = sagaLordArt.lords, PI = Math.PI;
  const sun = f => f.saga === 'sol', hot = f => f.phase >= 2, gy = x => ground(x), SOL = POSE_OF.sol, MANI = POSE_OF.mani;
  const blend = (p, q, k) => { for (const n in q) p[n] = lerp(p[n] ?? 0, q[n], k); }, ks = (n, rows, b = SOL) => sagaLordArt.keyframes(n, b, rows), km = (n, rows, b = MANI) => sagaLordArt.keyframes(n, b, rows);

  /* ---------- стойки ---------- */
  /* на колене: Соль держится за меч, Мани упёрся ладонью в камень */
  const KNEEL = {
    sol: { hx: -1, hy: 8.2, ln: 9, ax: 15, ay: -2, wa: 84, bx: 4, by: 12, op2: .2, two: 0, tw: .2, f1x: 8, f2x: -8, f2p: -1.2, nod: 20, hdy: 1 },
    mani: { hx: -2, hy: 8.6, ln: 17, ax: 7, ay: 12.6, wa: 12, bx: 13, by: 13, bb: 1, op2: 1, two: 0, tw: -.5, f1x: 7, f2x: -9, f2p: -1.2, nod: 22 } };
  /* клинок отбит: рука улетела назад вместе с ним */
  const FOIL = { ln: -11, hx: -4, hy: 2.6, tw: -1, ax: -9, ay: -8, wa: -152, bx: 13, by: 1, bb: 1, op2: 1, two: 0, f1x: 3, f2x: -9, nod: -13 };
  /* Мани спиной к сестре: ладонь козырьком, плащ поднят */
  const SHADE = { hy: 4.4, hx: -1, ln: 10, ax: 3, ay: 12, wa: 34, bx: 13, by: -5.4, bb: 1, op2: 1, tw: -.6, f1x: 7, f2x: -7, nod: 14 };
  const SCORCH = { hy: 5, hx: 2, ln: 15, ax: 10, ay: 11, wa: 30, bx: -9, by: 12, bb: -1, op2: 1, tw: .5, f1x: 8, f2x: -4, nod: 4 };
  /* Соль держит меч факелом, потом стоит без сил */
  const TORCH = { hy: 3, hx: -1, ln: 3, ax: 14, ay: -6.4, wa: -84, bx: 8, by: 3, bb: 1, op2: 1, tw: .3, f1x: 7, f2x: -7, nod: -3 };
  const SPENT = { hy: 4, hx: 1, ln: 12, ax: 15, ay: 2, wa: 82, bx: 7, by: 6, bb: 1, op2: 0, tw: 0, f1x: 7, f2x: -6, nod: 19 };
  /* наследник держит оба клинка: свой впереди, чужой сзади у земли */
  const HEIR = { sol: { ln: 4, hy: 1.8, ax: 12, ay: 4, wa: -48, bx: -9, by: 9, oa: 152, op2: 0, tw: .2, f1x: 7, f2x: -6 }, mani: { ln: 2, hy: 1.6, ax: 11, ay: 9, wa: 14, bx: -9, by: 4, oa: -128, op2: 0, tw: .2, f1x: 6, f2x: -6 } };

  /* оба клинка длинные: на низком развороте они укорачиваются, а не уходят под плиты */
  LOOK.sol.squat = LOOK.mani.squat = true;

  /* ---------- движения Соль ---------- */
  ks('tlSunBack', [[0, { ln: 5, hx: 7, hy: 3, tw: .9, ax: 15, ay: 11, wa: 62, bx: -10, by: 6, f1x: 13, f2x: -6 }], [.2, { ln: 8, hx: 4, hy: 4.4, tw: -.5, ax: 4, ay: 13, wa: 108, bx: 9, by: 8, f1x: 12, f2x: -7, nod: 6 }], [.34, { ln: 9, hx: 3, hy: 4.8, tw: -.7, ax: 1, ay: 13, wa: 122, bx: 11, by: 7, f1x: 12, f2x: -7, nod: 5 }], [.43, { ln: -1, hx: 9, hy: 2, tw: 1, hdx: 1, ax: 19, ay: -2, wa: -26, bx: -11, by: 3, f1x: 15, f2x: -6, f2p: -.5 }, whip], [.62, { ln: -5, hx: 8, hy: 1.4, tw: .9, ax: 13, ay: -11, wa: -92, bx: -10, by: 5, f1x: 15, f2x: -6, f2p: -.5 }], [1.05, {}]]);
  /* укол с выпадом — третий удар зари */
  ks('tlSunLunge', [[0, { ln: -5, hx: 8, hy: 1.4, tw: .9, ax: 12, ay: -9, wa: -80, bx: -10, by: 5, f1x: 14, f2x: -6 }], [.24, { ln: 2, hx: -3, hy: 4.4, tw: -1, ax: -8, ay: 3, wa: -4, bx: 14, by: 2, bb: 1, op2: 1, f1x: 6, f2x: -9, nod: 3 }], [.36, { ln: 3, hx: -4, hy: 4.8, tw: -1, ax: -10, ay: 3, wa: -3, bx: 15, by: 2, bb: 1, op2: 1, f1x: 6, f1y: -3, f2x: -9, nod: 3 }], [.45, { ln: 15, hx: 10, hy: 5, tw: 1, hdx: 1, ax: 21, ay: 1, wa: -2, bx: -13, by: 2, f1x: 17, f2x: -9, f2p: -.9, nod: -10 }, whip], [.66, { ln: 14, hx: 10, hy: 5.2, tw: 1, hdx: 1, ax: 20, ay: 2, wa: 1, bx: -12, by: 4, f1x: 17, f2x: -9, f2p: -.9, nod: -9 }], [1.15, {}]]);
  const up = { hy: -1, ln: -6, ax: 12, ay: -10.6, wa: -84, bx: -13, by: -9.4, bb: -1, op2: 1, f1x: 2, f1y: -1, f1p: -1.1, f2x: -4, f2y: -4, f2p: -1.4, nod: -18 }, open = { hy: -.4, ln: -11, ax: 13, ay: -9, wa: -52, bx: -14, by: -8, bb: -1, op2: 1, f1x: 4, f1y: -2, f1p: -1.1, f2x: -6, f2y: -5, f2p: -1.4, nod: -24, jaw: .8 };
  ks('tlNoon', [[0, {}], [.24, { hy: 5.8, ln: 10, ax: 7, ay: 11, wa: -30, bx: 4, by: 12, op2: .5, nod: 12, f1x: 6, f2x: -6 }], [.4, { ...up, ln: -4, nod: -12 }], [1, up], [1.1, open, whip], [1.7, { ...open, jaw: .5 }], [2.1, { hy: 6.4, ln: 13, ax: 12, ay: 8, wa: 62, bx: 8, by: 11, op2: .4, f1x: 8, f2x: -6, nod: 20 }], [2.9, { hy: 4, ln: 11, ax: 12, ay: 8, wa: 70, bx: 6, by: 10, nod: 17 }], [3.3, {}]]);
  /* мяч: сверху, от плеча */
  ks('tlServe', [[0, {}], [.3, { hx: -2, hy: 2.6, ln: -3, tw: .6, ax: -7, ay: 9, wa: 140, bx: 12, by: -3, bb: 1, op2: 1, nod: -8, f1x: 6, f2x: -7 }], [.52, { hx: -4, hy: 3.2, ln: -10, tw: 1, ax: -7, ay: 10, wa: 146, bx: -2, by: -13, bb: 1, op2: 1, f1x: 6, f1y: -4, f2x: -8, nod: -12 }], [.62, { hx: 5, hy: 2, ln: 9, tw: -.8, ax: -9, ay: 8, wa: 150, bx: 19, by: -4, bb: 1, op2: 1, f1x: 13, f2x: -6, f2p: -.6, nod: 0 }, whip], [.84, { hx: 5, hy: 2.6, ln: 11, tw: -.8, ax: -8, ay: 9, wa: 140, bx: 15, by: 5, bb: 1, op2: .8, f1x: 13, f2x: -6, f2p: -.6, nod: 2 }], [1.25, {}]]);
  ks('tlCatch', [[0, {}], [.1, { hx: 3, hy: 2, ln: 3, tw: -.6, ax: -6, ay: 9, wa: 130, bx: 18, by: -3, bb: 1, op2: 1, f1x: 9, f2x: -6 }], [.2, { hx: -3, hy: 3, ln: -5, tw: -.2, ax: -7, ay: 9, wa: 136, bx: 9, by: -4, bb: 1, op2: .6, f1x: 6, f2x: -8, nod: -5 }], [.34, { hx: -4, hy: 3.2, ln: -10, tw: 1, ax: -7, ay: 10, wa: 146, bx: -2, by: -13, bb: 1, op2: 1, f1x: 6, f1y: -4, f2x: -8, nod: -12 }], [.44, { hx: 5, hy: 2, ln: 9, tw: -.8, ax: -9, ay: 8, wa: 150, bx: 19, by: -4, bb: 1, op2: 1, f1x: 13, f2x: -6, f2p: -.6, nod: 0 }, whip], [.66, { hx: 5, hy: 2.6, ln: 11, tw: -.8, ax: -8, ay: 9, wa: 140, bx: 15, by: 5, bb: 1, op2: .8, f1x: 13, f2x: -6, f2p: -.6, nod: 2 }], [1.05, {}]]);

  /* ---------- движения Мани ---------- */
  /* фазы: серп снизу, косой сверху, полный круг двумя руками */
  km('tlMoonTwo', [[0, { ln: -4, hx: 8, hy: .4, tw: 1, ax: 14, ay: -11, wa: -74, bx: -9, by: 9, f1x: 14, f2x: -6 }], [.18, { ln: -6, hx: 2, hy: 1.6, tw: -.7, ax: -3, ay: -12, wa: -132, bx: 12, by: 3, f1x: 10, f2x: -7, nod: -4 }], [.3, { ln: -7, hx: 1, hy: 2, tw: -.9, ax: -6, ay: -11, wa: -142, bx: 13, by: 2, f1x: 10, f1y: -3, f2x: -7, nod: -4 }], [.39, { ln: 8, hx: 9, hy: 3.6, tw: 1, hdx: 1, ax: 19, ay: 8, wa: 40, bx: -11, by: 4, f1x: 16, f2x: -7, f2p: -.5 }, whip], [.58, { ln: 9, hx: 9, hy: 4, tw: 1, hdx: 1, ax: 16, ay: 11, wa: 62, bx: -10, by: 6, f1x: 16, f2x: -7, f2p: -.5, nod: 5 }], [1, {}]]);
  km('tlMoonThree', [[0, { ln: 9, hx: 9, hy: 4, tw: 1, ax: 15, ay: 11, wa: 66, bx: -10, by: 6, f1x: 15, f2x: -7 }], [.24, { ln: -3, hx: -2, hy: 1, tw: -.6, ax: 4, ay: -13, wa: -96, two: 1, f1x: 6, f2x: -8, nod: -8 }], [.42, { ln: -9, hx: -4, hy: 1.4, tw: -.9, ax: -4, ay: -13, wa: -140, two: 1, f1x: 6, f1y: -5, f2x: -9, nod: -10 }], [.52, { ln: 13, hx: 10, hy: 6, tw: .8, hdx: 1, ax: 18, ay: 9, wa: 34, two: 1, f1x: 18, f2x: -8, f2p: -.9, nod: 8 }, whip], [.78, { ln: 13, hx: 10, hy: 6.4, tw: .8, hdx: 1, ax: 16, ay: 11, wa: 44, two: 1, f1x: 18, f2x: -8, f2p: -.9, nod: 12 }], [1.25, {}]]);
  /* лунная дорожка: чертит остриём, ложится низко и скользит */
  const glide = { hx: 2, hy: 8, ln: 24, ax: 17, ay: 9, wa: 13, bx: -13, by: 4, tw: 1, f1x: 14, f2x: -13, f2p: -1, nod: -16 };
  km('tlMoonPath', [[0, {}], [.24, { hx: -2, hy: 3, ln: 6, ax: 12, ay: 10, wa: 30, bx: -8, by: 7, tw: .4, nod: 2 }], [.44, { hx: -3, hy: 5, ln: 10, ax: 16, ay: 10, wa: 24, bx: -11, by: 5, tw: .7, f1x: 8, f2x: -9, nod: -4 }], [.74, { hx: -5, hy: 6.8, ln: 14, ax: -3, ay: 12, wa: 26, bx: 13, by: 8, tw: -.9, f1x: 6, f2x: -10, nod: -8 }], [.84, glide, whip], [1.3, { ...glide, ln: 22 }], [1.48, { hx: -2, hy: 6, ln: -6, ax: 15, ay: 4, wa: -20, bx: -11, by: 8, tw: .6, f1x: 11, f2x: -5, nod: 6 }], [1.95, {}]]);
  /* прилив: ладонь тянет на себя, потом сабля */
  km('tlTide', [[0, {}], [.26, { hx: -1, hy: 1.4, ln: -2, ax: -5, ay: 12, wa: 148, bx: 16, by: -3, bb: 1, op2: 1, tw: -.6, nod: -4 }], [.5, { hx: 1, hy: 1, ln: 3, ax: -6, ay: 12, wa: 150, bx: 18, by: -4, bb: 1, op2: 1, tw: -.8, nod: -6 }], [.98, { hx: -4, hy: 4, ln: -5, ax: -9, ay: 11, wa: 156, bx: 7, by: 1, bb: 1, op2: .1, tw: -1, f1x: 6, f2x: -9, nod: 2 }], [1.08, { hx: 9, hy: 3, ln: 6, ax: 19, ay: 5, wa: 14, bx: -11, by: 5, tw: 1, hdx: 1, f1x: 16, f2x: -7, f2p: -.5, nod: 0 }, whip], [1.3, { hx: 8, hy: 2.6, ln: 0, ax: 15, ay: -6, wa: -46, bx: -10, by: 7, tw: 1, f1x: 16, f2x: -7, f2p: -.5 }], [1.75, {}]]);
  const highM = { hy: -1, ln: -6, ax: 12.6, ay: -9.6, wa: -92, bx: -13, by: -8, bb: -1, op2: 1, f1x: 2, f1y: -1, f1p: -1.1, f2x: -4, f2y: -3, f2p: -1.3, nod: -16 }, wideM = { hy: 0, ln: -9, ax: 14, ay: -4, wa: -24, bx: -15, by: -3, bb: -1, op2: 1, f1x: 4, f1y: -2, f1p: -1.1, f2x: -6, f2y: -4, f2p: -1.3, nod: -20, jaw: .6 };
  km('tlNight', [[0, {}], [.24, { hy: 5.4, ln: 9, ax: 8, ay: 12, wa: 30, bx: 5, by: 12, op2: .5, nod: 12, f1x: 6, f2x: -6 }], [.4, { ...highM, ln: -4, nod: -10 }], [1, highM], [1.1, wideM, whip], [1.7, { ...wideM, jaw: .3 }], [2.1, { hy: 6.2, ln: 13, ax: 9, ay: 12, wa: 26, bx: 8, by: 11, op2: .4, f1x: 8, f2x: -6, nod: 20 }], [2.9, { hy: 4, ln: 11, ax: 9, ay: 12, wa: 28, bx: 6, by: 10, nod: 17 }], [3.3, {}]]);
  /* мяч: понизу, как по льду */
  km('tlBowl', [[0, {}], [.3, { hx: -2, hy: 2.6, ln: 0, tw: .6, ax: -8, ay: 8, wa: 130, bx: 12, by: 1, bb: 1, op2: 1, nod: -4, f1x: 6, f2x: -7 }], [.52, { hx: -4, hy: 4, ln: 8, tw: 1, ax: -6, ay: 9, wa: 140, bx: -12, by: 9, bb: -1, op2: 1, f1x: 6, f2x: -8, nod: -2 }], [.62, { hx: 5, hy: 7, ln: 22, tw: -.8, ax: -10, ay: 4, wa: 168, bx: 16, by: 13, bb: 1, op2: 1, f1x: 14, f2x: -9, f2p: -1, nod: -14 }, whip], [.84, { hx: 5, hy: 6.4, ln: 18, tw: -.8, ax: -9, ay: 6, wa: 160, bx: 18, by: 4, bb: 1, op2: 1, f1x: 14, f2x: -9, f2p: -1, nod: -10 }], [1.25, {}]]);
  km('tlCatchLow', [[0, {}], [.1, { hx: 3, hy: 2, ln: 3, tw: -.6, ax: -7, ay: 9, wa: 130, bx: 18, by: -3, bb: 1, op2: 1, f1x: 9, f2x: -6 }], [.2, { hx: -3, hy: 3.4, ln: 0, tw: 0, ax: -7, ay: 9, wa: 134, bx: 8, by: 2, bb: 1, op2: .6, f1x: 6, f2x: -8 }], [.34, { hx: -4, hy: 4, ln: 8, tw: 1, ax: -6, ay: 9, wa: 140, bx: -12, by: 9, bb: -1, op2: 1, f1x: 6, f2x: -8, nod: -2 }], [.44, { hx: 5, hy: 7, ln: 22, tw: -.8, ax: -10, ay: 4, wa: 168, bx: 16, by: 13, bb: 1, op2: 1, f1x: 14, f2x: -9, f2p: -1, nod: -14 }, whip], [.66, { hx: 5, hy: 6.4, ln: 18, tw: -.8, ax: -9, ay: 6, wa: 160, bx: 18, by: 4, bb: 1, op2: 1, f1x: 14, f2x: -9, f2p: -1, nod: -10 }], [1.05, {}]]);

  /* ---------- движения наследника: два клинка ---------- */
  const two = f => ({ ...(f === 'sol' ? SOL : MANI), ...HEIR[f] });
  for (const id of ['sol', 'mani']) {
    const B = two(id), kf = id === 'sol' ? ks : km, N = id === 'sol' ? 'Sun' : 'Moon';
    /* сутки: верх, низ, верх, низ */
    kf('tl' + N + 'Day', [[0, {}], [.2, { ln: -6, hx: -3, hy: 2.4, tw: -1, ax: -9, ay: -10, wa: -164, bx: 11, by: 6, oa: 40, f1x: 5, f2x: -8 }], [.34, { ln: -8, hx: -4, hy: 2.6, tw: -1, ax: -11, ay: -10, wa: -176, bx: 12, by: 6, oa: 46, f1x: 5, f1y: -4, f2x: -8 }],
      [.46, { ln: 6, hx: 7, hy: 2.8, tw: 1, hdx: 1, ax: 19, ay: 4, wa: 30, bx: -12, by: 11, oa: 156, f1x: 14, f2x: -6 }, whip], [.6, { ln: 9, hx: 6, hy: 5, tw: .8, ax: 12, ay: 9, wa: 74, bx: -11, by: 13, oa: 168, f1x: 14, f2x: -7, nod: 8 }],
      [.74, { ln: 12, hx: 9, hy: 7, tw: -1, hdx: 1, ax: -2, ay: 12, wa: 122, bx: 19, by: 12, oa: 8, f1x: 17, f2x: -9, f2p: -.7, nod: -4 }, whip], [.9, { ln: 8, hx: 8, hy: 5, tw: -.9, ax: -5, ay: 12, wa: 132, bx: 14, by: 3, oa: -34, f1x: 16, f2x: -8, nod: -2 }],
      [1.02, { ln: 1, hx: 10, hy: 2.4, tw: 1, hdx: 1, ax: 19, ay: -3, wa: -30, bx: -9, by: 9, oa: 140, f1x: 17, f2x: -6, f2p: -.5 }, whip], [1.16, { ln: 3, hx: 8, hy: 4, tw: .7, ax: 9, ay: -10, wa: -100, bx: -12, by: 12, oa: 166, f1x: 16, f2x: -7 }],
      [1.3, { ln: 18, hx: 11, hy: 8, tw: -1, hdx: 1, ax: 4, ay: -6, wa: -128, bx: 20, by: 12, oa: 6, f1x: 19, f2x: -11, f2p: -1, nod: -10 }, whip], [1.6, { ln: 16, hx: 10, hy: 7.6, tw: -.9, hdx: 1, ax: 4, ay: -3, wa: -120, bx: 18, by: 10, oa: -6, f1x: 19, f2x: -11, f2p: -1, nod: -8 }], [2.15, {}]], B);
    /* корона: оба клинка в камень крест-накрест */
    kf('tl' + N + 'Crown', [[0, {}], [.3, { hy: 5, ln: 9, ax: 8, ay: 11, wa: 40, bx: -5, by: 11, oa: 130, nod: 10 }], [.56, { hy: -.6, ln: -6, ax: 12, ay: -10.4, wa: -72, bx: -13, by: -9, oa: -112, f1x: 4, f1y: -3, f2x: -5, f2y: -4, nod: -12 }], [.66, { hy: 8, ln: 15, ax: 12, ay: 8, wa: 74, bx: 3, by: 10, oa: 104, f1x: 9, f2x: -8, f2p: -1, nod: 14 }, whip], [1.5, { hy: 7.4, ln: 13, ax: 12, ay: 8, wa: 74, bx: 3, by: 10, oa: 104, f1x: 9, f2x: -8, f2p: -1, nod: 10 }], [2, {}]], B);
    /* косой крест */
    kf('tl' + N + 'Cross', [[0, {}], [.3, { ln: -7, hx: -4, hy: 3, tw: -.3, ax: -9, ay: -9, wa: -150, bx: -13, by: -6, oa: -146, f1x: 5, f2x: -9, nod: -10 }], [.5, { ln: -10, hx: -5, hy: 3.4, tw: -.3, ax: -11, ay: -9, wa: -160, bx: -14, by: -6, oa: -156, f1x: 5, f1y: -5, f2x: -9, nod: -13 }], [.6, { ln: 15, hx: 11, hy: 4.6, tw: .2, hdx: 1, ax: 18, ay: 8, wa: 34, bx: 18, by: 5, oa: 12, f1x: 18, f2x: -9, f2p: -.9, nod: 4 }, whip], [.86, { ln: 15, hx: 10, hy: 5, tw: .2, hdx: 1, ax: 15, ay: 11, wa: 54, bx: 14, by: 10, oa: 34, f1x: 18, f2x: -9, f2p: -.9, nod: 8 }], [1.35, {}]], B);
    /* свет и тьма: клинки посылают дугу поверху и волну понизу */
    kf('tl' + N + 'Both', [[0, {}], [.3, { hx: -3, hy: 2, ln: -5, tw: -.8, ax: -7, ay: -8, wa: -140, bx: 12, by: 8, oa: 30, nod: -6 }], [.5, { hx: -4, hy: 2.4, ln: -7, tw: -1, ax: -9, ay: -9, wa: -152, bx: 13, by: 8, oa: 34, nod: -8, f1x: 5, f2x: -8 }], [.6, { hx: 6, hy: 2.4, ln: 5, tw: 1, ax: 18, ay: 3, wa: 14, bx: -12, by: 10, oa: 150, f1x: 13, f2x: -6 }, whip], [.84, { hx: 4, hy: 4, ln: 8, tw: .8, ax: 11, ay: 9, wa: 66, bx: -12, by: 12, oa: 166, f1x: 13, f2x: -6, nod: 5 }], [.96, { hx: 8, hy: 6.4, ln: 14, tw: -1, ax: -3, ay: 11, wa: 120, bx: 19, by: 11, oa: 10, f1x: 16, f2x: -8, f2p: -.7, nod: -4 }, whip], [1.3, { hx: 7, hy: 5, ln: 10, tw: -.8, ax: -2, ay: 11, wa: 116, bx: 16, by: 6, oa: -12, f1x: 16, f2x: -8, f2p: -.7 }], [1.8, {}]], B);
  }
  /* приёмы ложатся на клипы: имя клипа, конец замаха, касание, задержка */
  const pair = id => { const N = id === 'sol' ? 'Sun' : 'Moon'; return { sutki: ['tl' + N + 'Day', .34, .46, 1.6, { flow: true }], crown: ['tl' + N + 'Crown', .56, .66, 1.5], cross: ['tl' + N + 'Cross', .5, .6, .86], storm: ['tl' + N + 'Both', .5, .6, 1.3, { flow: true }] }; };
  duelClips('sol', { swing: ['soCut', .52, .63, .9], back: ['tlSunBack', .34, .43, .62], lunge: ['tlSunLunge', .36, .45, .66], rise: ['sgSunDrive', .65, .78, 1.08], zenith: ['sgSunFall', .71, .88, 1.1], cast: ['sgSunArc', .71, .82, 1.12], noon: ['tlNoon', 1, 1.1, 1.7], serve: ['tlServe', .52, .62, .84], toss: ['tlCatch', .34, .44, .66], ...pair('sol') });
  duelClips('mani', { swing: ['maCut', .5, .579, .9], two: ['tlMoonTwo', .3, .39, .58], three: ['tlMoonThree', .42, .52, .78], path: ['tlMoonPath', .74, .84, 1.3], cast: ['sgMoonFrost', .71, .85, 1.12], drop: ['sgMoonDrop', .71, .88, 1.1], tide: ['tlTide', .98, 1.08, 1.3], night: ['tlNight', 1, 1.1, 1.7], serve: ['tlBowl', .52, .62, .84], toss: ['tlCatchLow', .34, .44, .66], ...pair('mani') });

  /* ---------- облик ---------- */
  /* рукоять серпа обмотана серебром: между кулаком и месяцем больше нет тёмной щели */
  const grip = (W, A, c0, c1, back = 9) => { const b = new Buf(W.b.w, W.b.h), y = rn(W.py - .5), x0 = Math.max(0, rn(W.px) - back), x1 = rn(W.px) + 5; b.blit(W.b, 0, 0); b.rect(x0, y - 1, x1 - x0, 4, c0); b.rect(x0, y - 1, x1 - x0, 3, A[2]); b.rect(x0, y - 1, x1 - x0, 1, A[4]); for (let x = x0 + 1; x < x1; x += 3) { b.set(x, y - 1, c1); b.set(x, y, A[1]); b.set(x + 1, y + 1, A[0]); } return { ...W, b }; };
  /* второй клинок в дальней руке: тот же, что выпал у павшего */
  { const wide = (W, n) => { const b = new Buf(W.b.w + n, W.b.h); b.blit(W.b, n, 0); return { ...W, px: W.px + n, b }; }; for (const [n, A] of [['sunblade', GD.gold], ['moonblade', GD.sil]]) { const k = n === 'sunblade' ? 'tlSun' : 'tlMoon'; WEAPON[k] = grip(wide(WEAPON[n], 3), A, INK, A[5], 3); GRIP[k] = GRIP[n]; TRAIL[k] = TRAIL[n]; } }
  /* чёрное солнце: диск ночи, белая кромка и языки короны, что тянутся и рвутся */
  const NEWMOON = ramp('#0c1228 #131b3a #1b274e #253567 #6a88c6 #bcd3f6'), BLUEMOON = ramp('#182349 #223162 #2e437f #3f599c #8fade6 #dbe9ff');
  function corona(b, q, r) {
    const x = rn(q.cx + 1.2 * q.k), y = rn(q.cy - 9.8 * q.k), t = G.t, h = r.heat || 0, S = GD.sun, R = 11.6;
    for (let v = -25; v <= 25; v++) for (let u = -25; u <= 25; u++) {
      const d = Math.hypot(u, v); if (d > 25) continue; if (d <= R) { const l = (-u * .8 + v * .6) / R, n = vnoise((u + 31) / 3.4, (v + 17) / 3.4, 58); b.set(x + u, y + v, BLUEMOON[d > R - 2.8 && l > .42 ? (d > R - 1.5 || l > .74 ? 5 : 4) : clamp(1 + rn(.7 + l * 1.1) + (n > .62 ? 1 : n < .34 ? -1 : 0), 0, 3)]); continue; }
      const c = u / d, z = v / d, n = .62 * vnoise(c * 2.4 + 5, z * 2.4 + t * .55, 41) + .38 * vnoise(c * 6 + 9 - t * .4, z * 6 + d * .12, 42), L = R + 2 + 15 * Math.max(0, n - .24) ** 1.35 * (1 + .5 * h); if (d > L) continue;
      const k = (d - R) / (L - R); b.set(x + u, y + v, d < R + 1.35 ? hex('#fff7d8') : k < .34 ? S[5] : k < .58 ? S[4] : k < .82 ? S[3] : S[1]); }
  }
  /* кровавая луна: полный круг в морях, за ним тонкий венец сестры */
  const BLOOD = ramp('#1a0a10 #35121a #5c1f20 #8a3328 #b85237 #e29560');
  function blood(b, q, r) {
    const x = rn(q.cx + 1.4 * q.k), y = rn(q.cy - 10.4 * q.k), t = G.t, h = r.heat || 0, R = 14.4, S = GD.sun;
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + t * .16, c = Math.cos(a), z = Math.sin(a), l = R + (i & 1 ? 3 : 4.8) + h * 3 + .8 * Math.sin(t * 4 + i * 2); b.poly([x + .5 + c * R - z * 1.7, y + .5 + z * R + c * 1.7, x + .5 + c * l, y + .5 + z * l, x + .5 + c * R + z * 1.7, y + .5 + z * R - c * 1.7], S[i & 1 ? 2 : 3]); }
    for (let v = -15; v <= 15; v++) for (let u = -15; u <= 15; u++) { const d = Math.hypot(u, v); if (d > R + .2) continue; if (d > R - 1) { b.set(x + u, y + v, -u - v > 4 ? S[4] : S[2]); continue; } const z = Math.sqrt(1 - (d / R) ** 2), l = clamp((-u * .46 - v * .56) / R + z * .62, 0, 1), n = vnoise((u + 41) * .21, (v + 9) * .21, 7), lit = -(u * .814 + v * -.581) > Math.sqrt(Math.max(0, R * R - (u * -.581 + v * .814) ** 2)) * Math.cos(Math.max(r.moon ?? 1, .2) * PI); b.set(x + u, y + v, lit ? BLOOD[clamp(1 + rn(l * 3.5) - (n > .56 ? 1 : 0), 0, 5)] : BLOOD[hash2(u, v, 94) > .97 ? 4 : 0]); }
  }
  /* у наследника один глаз свой, второй — павшего; прядь у виска тоже чужая */
  for (const day of [true, false]) {
    const m = day ? GD.gold : GD.sil, c = day ? GD.sun : GD.night, o = day ? GD.night : GD.sun;
    headArt(day ? 'tlDay' : 'tlNight', [day ? '.....d..dD.....' : '.....dddd......', day ? '...ddDdDDEd....' : '...ddDDDDdd....', '..dDDDEEEEEd...', '.dDDDEE5DEEED..', '.dDD34555554D..', 'dDDD11245432D..', 'dDDDSsS44ssSE..', 'dDEDSbbbsbbbs..', 'dDDSbvvbbwwbs..', 'dOOSbvvbbwwbs..', 'dOODSsssfSSs...', '.OoDSSsssssS...', '.dOoDSsttsS....', '..dOo.SsSS.....'],
      { d: c[1], D: c[2], E: c[3], 1: m[0], 2: m[1], 3: m[2], 4: m[3], 5: m[5], O: o[2], o: o[3], S: hex(day ? '#9c4931' : '#4c577f'), s: hex(day ? '#df8651' : '#879dc2'), f: hex(day ? '#ffc38b' : '#cbdbf3'), b: hex(day ? '#3a1d21' : '#0e122c'), w: day ? EYE_SOL : EYE_MANI, v: day ? EYE_MANI : EYE_SOL, t: hex(day ? '#6a3024' : '#343e60') }, [12, 7, 8]);
  }
  /* одежда наследника: плащ и клинок павшего */
  function crowned(f, r) { const L = r.a.L, day = sun(f); L.head = day ? 'tlDay' : 'tlNight'; L.cape = day ? [GD.night[0], GD.night[1], GD.night[3]] : [GD.sun[0], GD.sun[1], GD.sun[2]]; L.off = day ? 'tlMoon' : 'tlSun'; const h0 = L.fx.back; L.fx = { ...L.fx, back: (b, q) => r.legacy > .5 ? (day ? corona : blood)(b, q, r) : h0(b, q) }; r.crowned = true; }
  function dress(f, r, s, p) {
    if (!sun(f)) { const to = s.going && ['swing', 'two', 'three'].includes(f.action) ? [0, .2, .5, 1][f.phases || 2] : .28 + s.light * .64 + .05 * Math.sin(r.time * .8); r.moon = lerp(r.moon ?? to, to, 1 - Math.exp(-11 * (r.dt || .016))); }
    const u = s.u, t = f.t || 0, act = s.going ? f.action : '', k0 = f.saga;
    if (!r.gripped && r.dressed) { r.gripped = true; if (!sun(f)) { const L = r.a.L, W = grip(L.fx.tool(), GD.sil, INK, GD.sil[5]); L.fx.tool = () => W; } }
    if (f.inherits && !r.crowned && (f.state !== 'change' || u > .5)) crowned(f, r);
    if (f.inherits && !s.going && ['move', 'hurt', 'kneel'].includes(f.state)) { const B = HEIR[k0], w = Math.sin(r.time * 1.7) * .5; for (const n in B) if (n !== 'f1x' && n !== 'f2x' || Math.abs(r.a.vx) < 3) p[n] = B[n] + (n === 'ay' || n === 'by' ? w : 0) + (p[n] - (k0 === 'sol' ? SOL : MANI)[n] || 0) * .5; }
    if (f.state === 'kneel') { const k = step(0, .11, u) * (1 - step(.86, 1, u)), w = Math.sin(t * 5.2) * Math.exp(-t * .4); blend(p, KNEEL[k0], k); if (f.inherits) p.oa = lerp(p.oa ?? 0, 40, k); p.hdy += .7 * w * k; p.sy = (p.sy || 0) + .6 * w * k; p.stepping = true; p.face = t < .3 ? 'pain,1,0' : t < 1 ? 'tired,0,1' : sun(f) ? 'mad,1,0' : 'doubt,1,0'; p.jaw = .34 * k * (1 + w); p.smear = null; }
    if (f.state === 'hurt') { const how = f.ache || 'foil', B = how === 'scorch' ? SCORCH : how === 'spent' ? SPENT : FOIL, k = step(0, how === 'foil' ? .12 : .1, u) * (1 - step(how === 'foil' ? .5 : .8, 1, u)); blend(p, B, k); p.stepping = true; if (how === 'scorch') { p.hx += Math.sin(t * 27) * .8 * k; p.by += Math.sin(t * 23) * 1.6 * k; p.face = 'wow,1,0'; p.jaw = .8 * k; } else if (how === 'spent') { p.hx += Math.sin(t * 40) * .4 * k; p.face = 'tired,0,1'; p.jaw = .3 * k; } else p.face = 'pain,1,0'; }
    if (f.state === 'shade') { const k = step(0, .09, t / 3) ; blend(p, SHADE, k); p.stepping = true; p.face = 'doubt,1,0'; p.hx += Math.sin(t * 31) * .5 * (f.scorched ? 1 : .2); if (f.scorched) { p.face = 'pain,1,0'; p.ln += 4; p.hy += 1.4; } }
    if (f.state === 'torch') { const k = step(0, .3, t); blend(p, TORCH, k); p.stepping = true; p.by += Math.sin(t * 3) * .8; p.ay += Math.sin(t * 2.3) * .5; p.face = 'keen,0,-1'; }
    if (s.hit && !s.ranged) { if (k0 === 'sol' && act !== 'swing') { p.gk = ['rise', 'zenith'].includes(act) ? p.gk : 0; if (act === 'rise') { p.g1x = 25; p.g1y = -19; } else if (act === 'zenith') { p.g1x = 35.7; p.g1y = -16; } } if (['rise', 'zenith', 'drop'].includes(act) && u < .44) p.stepping = true; }
    if (f.state === 'vault' || f.state === 'hop') { Object.assign(p, sample(k0 === 'sol' ? 'sgSunCross' : 'sgMoonCross', f.state === 'hop' ? lerp(.2, .9, u) : u)); p.stepping = true; p.face = 'keen,1,0'; if (f.inherits) p.oa = lerp(150, 40, u); }
    if (f.state === 'catch') { const w = Math.sin(r.time * 7) * .6; blend(p, { hx: 1, hy: 3, ln: 4, tw: -.4, ax: -4, ay: 10, wa: k0 === 'sol' ? 128 : 134, bx: 15, by: (k0 === 'sol' ? 3 : -2) + w, bb: 1, op2: 1, f1x: 9, f2x: -7, nod: -3 }, step(0, .2, t)); p.hy += w * .4; p.face = 'glad,1,0'; }
    if (act === 'noon' || act === 'night') { p.stepping = true; if (f.lift < -4) { const w = Math.sin(r.time * 3.1); p.f1y += .8 * w; p.f2y -= .8 * w; p.hy += .5 * w; } p.face = s.w ? 'keen,0,-1' : s.hit ? 'fury,0,0' : 'tired,0,1'; }
    if (act === 'path' && s.hit) { p.stepping = true; p.face = 'mad,1,0'; }
    if (['sutki', 'cross', 'crown', 'storm'].includes(act)) p.face = s.w ? 'keen,1,0' : s.hit ? 'fury,1,0' : '';
  }
  for (const id of ['sol', 'mani']) { const pose0 = ART[id].pose; ART[id].pose = (e, r, s, p) => { pose0(e, r, s, p); dress(e, r, s, p); }; }

  /* ---------- распорядок двоих ---------- */
  /* Оба записывают миг, когда клинок коснётся рыцаря, и держат полшага между касаниями.
     Ближний бьёт связкой, дальний бросает огонь или лёд. С часом они меняются ролями. */
  const GAP = .52, AIRY = ['shade', 'torch', 'vault', 'hop'];
  const other = f => twinsOther(f), down = f => ['kneel', 'hurt', 'change'].includes(f.state), night = () => !!(northR().turn % 2);
  const fresh = () => ({ clock: 0, beats: [], rest: .6, left: 3, far: 1.3, at: 7, did: 0, main: null, game: null, want: null, bag: ['ball', 'cut'], cue: null, wolf: 5.2, dog: null, hour2: 9.5, relic: null });
  const duo = () => northR().duo ??= fresh(), lead = f => { const o = other(f); return !o || down(o) || sun(f) === !night(); };
  const touches = (f, key, wind, dur) => { const W = DUEL[f.saga], m = W.moves[key], w = dur ?? (wind ?? m.wind) * (duelHot(f) ? W.quick : 1), a = duelVal(m.act ?? .5, f); return m.beat ? m.beat(f, w, a) : (m.hits || DUEL_HIT).map(h => w + (h.at ?? .295) * a); };
  const clear = (f, key, wind) => { const D = duo(); return touches(f, key, wind).every(t => D.beats.every(b => b.f === f || Math.abs(b.t - D.clock - t) > GAP)); };
  const flying = s => s.skyfire.some(q => !q.hit && !q.passed && (P.x - q.x) * q.dir > -10), tell = (k, t, sub, d = 4.2) => { const q = G.taken.twinTold ??= {}; if (!q[k]) { q[k] = 1; hint(t, sub, d); } };
  const tip = f => { const t = sagaLordArt.rig(f)?.tip; return t ? [f.x + f.face * t[0], f.y + t[1]] : [f.x + f.face * 20, f.y - 26]; };
  function hush(f) {
    const s = northR(), D = duo(), o = other(f); if (s.turnT > 0 || D.main || D.game || P.state === 'riposte') return true; if (!o) return D.hour2 < .4;
    if (D.want || D.cue || D.rest > 0 || D.left <= 0 || (D.did ? s.day > D.did + 1.7 : s.day > D.at - .8)) return true; if (o.state === 'kneel' && o.t < .7) return true; if (!o.fly && Math.abs(o.x - f.x) < 30) return true; return !lead(f) && D.clock < D.far;
  }
  /* двое не стоят друг в друге: свободный отходит на полтора шага, зажатый перелетает рыцаря */
  const free = (x, o, m = 60) => x > ARENA.x0 + 30 && x < ARENA.x1 - 36 && Math.abs(x - o.x) > m;
  function vault(f, x, t = .84) { f.fromX = f.x; f.toX = x; f.face = Math.sign(x - f.x) || f.face; f.begin('vault', t); snd('whirlS', f.x, .6); FX.dust(f.x, 7, 10, 40); }
  function apart(D, [a, b], dt) {
    const d = b.x - a.x, n = Math.abs(d), k = Math.sign(d) || 1, m = 46; D.close = n < 30 && !a.fly && !b.fly ? (D.close || 0) + dt : 0; if (n >= m || a.fly || b.fly) return;
    for (const [f, q] of [[a, -k], [b, k]]) if (f.state === 'move') f.x = northArenaX(f.x + q * Math.min(150 * dt, (m - n) * .6), 22);
    if (D.close < .4) return; const f = [b, a].find(f => f.state === 'move'), o = f && other(f), x = o && [P.x - 118, P.x + 118].filter(x => free(x, o)).sort((p, q) => Math.abs(q - o.x) - Math.abs(p - o.x))[0]; if (x) { D.close = 0; vault(f, x); }
  }
  /* впереди на рывок никого своего */
  const ahead = (f, n) => { const o = other(f), d = o ? (o.x - f.x) * f.face : -1; return d < 8 || d > n; };
  /* место укрытия: с одной стороны поместится тень или тепло, с другой — светило */
  const berth = (f, o) => { const even = !night(); return sun(f) ? clamp(o.x, ARENA.x0 + (even ? 136 : 104), ARENA.x1 - (even ? 104 : 136)) : clamp(o.x, ARENA.x0 + (even ? 70 : 136), ARENA.x1 - (even ? 136 : 70)); };
  /* и не приземляется на второго: перелетает рыцаря или встаёт рядом */
  function landing(f) { const o = other(f); if (!o || o.fly || Math.abs(f.aimX - o.x) >= 46) return; const x = 2 * P.x - f.aimX; f.aimX = free(x, o, 44) ? x : northArenaX(o.x + (Math.sign(f.fromX - o.x) || 1) * 48, 30); }
  /* связка кончилась: ближний дышит, дальний опускает руку. Это черёд рыцаря */
  function breathe(D, live, t) { const f = live.find(lead) || live[0]; D.rest = t; D.left = Math.round(rnd(3.5, 5.5)); f.puffT = f.puff = f.cd = t; f.puffs = 0; D.far = Math.max(D.far, D.clock + t + .1); if (!D.bag.length) D.bag = pick([['', 'ball', 'cut'], ['cut', '', 'ball'], ['ball', 'cut', '']]); D.want = D.bag.shift() || null; }
  function hour(s, live, dt) {
    const D = duo(); D.clock += dt; D.rest -= dt; D.beats = D.beats.filter(b => b.t > D.clock - .25 && (b.fly || !b.f.dead && (b.f.state === 'wind' || b.f.state === 'attack')));
    if (D.main) { mainStep(s, D, dt); return; } if (D.game) { gameStep(D); return; } if (live.length < 2) { if (live[0]) lone(s, D, live[0], dt); return; }
    s.day += dt; s.wheel = Math.min(1, s.day / D.at); s.readyTurn = D.did ? .34 : smooth((s.day - D.at + 1.5) / 1.5); apart(D, live, dt); if (D.cue && down(D.cue.f)) D.cue = null;
    if (!live.every(f => f.state === 'move') || flying(s) || P.state === 'riposte' || D.cue) return;
    if (!D.did && s.day >= D.at) { const f = live.find(f => sun(f) === !night()), o = other(f), x = berth(f, o); if (Math.abs(x - o.x) > 24) vault(o, x, .62); else mainStart(s, D, f, o); return; }
    if (D.did && s.day >= D.did + 2.2 && D.rest <= 0) { twinsCrossStart(s, live); return; }
    if (D.left <= 0) breathe(D, live, rnd(.95, 1.2)); else if (D.want && D.rest <= 0) joint(D, live);
  }
  const ease = (s, t) => { const D = duo(); D.rest = Math.max(D.rest, t); for (const f of twinsAlive(s)) f.cd = Math.max(f.cd, t * .8); }, dawn = () => Object.assign(duo(), { did: 0, at: rnd(8.4, 9.8), rest: .2, left: Math.round(rnd(2.6, 4.4)), want: null, cue: null });

  /* ---------- вдвоём ---------- */
  /* если оба по одну сторону, дальний перелетает рыцаря */
  function joint(D, live) {
    const a = live.find(lead) || live[0], b = other(a), sa = Math.sign(a.x - P.x) || 1, sb = Math.sign(b.x - P.x) || -1, kind = D.want;
    if (sa === sb) { const x = P.x - sa * 122; if (x < ARENA.x0 + 30 || x > ARENA.x1 - 36) { D.want = null; D.bag.push(kind); return; } vault(b, x); return; }
    D.want = null; if (kind === 'ball') { D.game = { n: 0, a, b, ball: null }; b.begin('catch', 9); duelGo(a, 'serve'); lordSpeak(a, 'ball'); tell('ball', 'Близнецы играют в мяч', 'отбей его клинком'); return; }
    /* ножницы: Соль поверху, Мани понизу, с двух сторон подряд */
    const k = f => sun(f) ? 'rise' : 'path', d = touches(a, k(a))[0] + .62 - touches(b, k(b))[0], [p, q] = d >= 0 ? [a, b] : [b, a]; D.cue = { f: q, key: k(q), at: D.clock + Math.abs(d) }; duelGo(p, k(p)); lordSpeak(p, 'cut');
  }
  function gameEnd(D, rest) { const q = D.game; D.game = null; D.rest = rest; for (const f of [q.a, q.b]) if (f.state === 'catch') { f.begin('move', 1); f.cd = rest; } if (q.ball && !q.ball.done) q.ball.fizz = true; }
  function gameStep(D) { const q = D.game; if (q.a.dead || q.b.dead || down(q.a) || down(q.b) || q.ball?.done || q.a.state === 'move' && q.b.state === 'move') gameEnd(D, .7); }
  const SPIN = 8, ballArt = (day, i) => made('tlBall' + +day + i, () => {
    const b = new Buf(29, 29), a0 = i / SPIN * TAU, S = day ? GD.sun : GD.sil, c = 14; if (day) for (let j = 0; j < 9; j++) { const a = a0 + j / 9 * TAU, l = j & 1 ? 10.4 : 13.4, h = .25; b.poly([c + .5 + Math.cos(a - h) * 7, c + .5 + Math.sin(a - h) * 7, c + .5 + Math.cos(a) * l, c + .5 + Math.sin(a) * l, c + .5 + Math.cos(a + h) * 7, c + .5 + Math.sin(a + h) * 7], S[j & 1 ? 2 : 3]); }
    const R = day ? 7.4 : 9; for (let v = -10; v <= 10; v++) for (let u = -10; u <= 10; u++) { const d = Math.hypot(u, v); if (d > R) continue; const z = Math.sqrt(1 - (d / (R + .3)) ** 2), l = clamp((-u * .4 - v * .6) / R + z * .7, 0, 1), x = u * Math.cos(a0) + v * Math.sin(a0), y = v * Math.cos(a0) - u * Math.sin(a0), n = vnoise((x + 30) * .3, (y + 30) * .3, day ? 5 : 93); b.set(c + u, c + v, d > R - 1 ? S[day ? 3 : 2] : S[clamp((day ? 4 : 2) + rn(l * 2.2) - (n > .58 ? 1 : 0), 0, S.length - 1)]); }
    if (!day) b.outline(GD.night[1]); return b.canvas(); });
  const FLY = [184, 208, 236, 268];
  /* мяч: от Соль летит на уровне груди, от Мани катится по камню */
  function ball(from, to, n) {
    const day = sun(from), d = Math.sign(to.x - from.x) || from.face, x0 = from.x + d * 17, span = Math.max(40, Math.abs(to.x - x0)); snd(day ? 'flame' : 'iceUp', x0, .8); snd('swing2', x0, .6);
    return duelPut({ tag: 'ball', x: x0, y: ground(x0) - 27, d, v: FLY[n] ?? 268, day, from, to, trail: [], fade: 1,
      box: q => [q.x, 12, day ? 12 : -2, day ? 44 : 24],
      cut(q) { if (q.home || q.fizz || q.t < .05) return false; send(q); return true; },
      step(q, dt) {
        if (q.fizz) { q.fade -= dt * 4; q.x += q.d * q.v * .4 * dt; return q.fade <= 0; } q.x += q.d * q.v * dt; const u = clamp(Math.abs(q.x - x0) / span, 0, 1), h = q.home ? 26 : day ? 26 + 9 * Math.sin(u * PI) : lerp(18, 9, Math.min(1, u * 5)); q.y = ground(q.x) - h; q.trail.push([q.x, q.y]); if (q.trail.length > 15) q.trail.shift();
        if (Math.random() < dt * 30) part(q.x - q.d * 6, q.y + rnd(-5, 5), -q.d * rnd(10, 50), rnd(-30, 20), rnd(.25, .6), pick(day ? C.ember : MERIDIAN.moon.slice(3)), { g: day ? -30 : 120, drag: 1.5, floor: false, glow: true });
        const at = q.to; if (q.home ? Math.abs(q.x - at.x) < 15 : (q.x - at.x) * q.d > -15 && (q.x - at.x) * q.d < 12) { if (q.home) { q.done = true; home(q, at); return true; } if (at.state === 'catch') { q.caught = true; caught(at, q); return true; } }
        if (q.x < ARENA.x0 - 8 || q.x > ARENA.x1 + 8) { q.done = true; puff(q); return true; }
        if (!q.home && !q.passed && duelIn(q.x, 9, day ? 15 : -3, day ? 40 : 19)) { const D = duo(); D.spare = true; const r = duelBurn(from, day ? 'fire' : 'ice', { x: q.x - q.d * 14, dmg: 19, stam: 32, push: 92, low: !day, parry: true, it: q }); D.spare = false; if (r === 'parry') send(q); else if (r === 'dodge') q.passed = true; else if (r !== 'none') { q.done = true; puff(q); return true; } }
        return false;
      },
      threat: q => !q.home && !q.fizz && !q.passed && (P.x - q.x) * q.d > -4 && (P.x - q.x) * q.d < q.v * .17 + 16 ? { key: 'w', how: day ? 'roll' : 'jump', dir: -q.d } : null,
      front(q, X, Y) {
        const A = g.globalAlpha, K = day ? GD.sun : GD.sil; q.trail.forEach(([x, y], i) => { const k = i / q.trail.length, r = rn(k * (day ? 6 : 5)); if (r < 1) return; g.globalAlpha = A * k * .5 * q.fade; g.fillStyle = css(K[clamp(rn(k * 3) + 1, 0, 5)]); g.fillRect(X(x) - r, Y(y) - r, r * 2, r * 2 - 1); });
        g.globalAlpha = A * Math.max(0, q.fade); const i = ((Math.floor(q.t * (day ? 11 : q.v / 9)) * q.d % SPIN) + SPIN) % SPIN; g.drawImage(ballArt(day, i), X(q.x) - 14, Y(q.y) - 14); g.globalAlpha = A; },
      glow(q, SX, SY) { glowAt(g, SX(q.x), SY(q.y), q.home ? 46 : 36, day ? '255,168,70' : '150,205,255', .55 * q.fade); } });
  }
  const puff = q => { snd(q.day ? 'sizzle' : 'iceBrk', q.x, .7); if (q.day) FX.embers(q.x, q.y, 16, 90); else iceBurst(q.x, q.y, 12, 90); FX.ring(q.x, q.y, 26, q.day ? '#ffb349' : '#a5dcff', .26); };
  /* отбит: летит обратно к тому, кто бросил */
  function send(q) { q.home = true; q.d = Math.sign(q.from.x - q.x) || -q.d; q.to = q.from; q.v = 410; q.passed = true; snd('parry', q.x, .8); snd('clash', q.x, .5); freeze(.05); shake(2); FX.ring(q.x, q.y, 30, q.day ? '#ffd27a' : '#cdeeff', .24); FX.sparks(q.x, q.y, q.d, 12); lordSpeak(q.from, 'fault'); }
  function home(q, f) { puff(q); if (f.dead) return; snd('hitBig', f.x, .7); shake(3); f.lift = 0; f.hurt({ dmg: f.hpMax * .045, poise: 999, heavy: true }); if (!f.dead) FX.text(f.x, f.y - 66, 'Свой же мяч!', C.gold[2]); }
  /* после четвёртого броска мяч не удержать */
  function caught(f, q) { const D = duo(), G0 = D.game; if (!G0) return; if (G0.n >= 3) { puff(q); q.done = true; f.ache = 'scorch'; f.begin('hurt', 1.15); f.ache = 'scorch'; lordSpeak(f, 'drop'); gameEnd(D, 1.1); return; } G0.n++; snd(q.day ? 'hiss' : 'moonRing', f.x, .5); duelGo(f, 'toss'); if (G0.n === 1) lordSpeak(f, 'catch'); }

  /* ---------- «Полдень» и «Полночь» ---------- */
  /* o — кто укрывает: напарник, а у наследника — светило павшего, что торчит из камня */
  const SHADE0 = 6, SHADE1 = 82, WARM = 47;
  const safe = m => m.noon ? (P.x - m.o.x) * m.d > -SHADE0 && (P.x - m.o.x) * m.d < SHADE1 : Math.abs(P.x - m.o.x) < WARM;
  function mainStart(s, D, f, o) {
    const noon = sun(f), m = D.main = { f, o, noon, key: noon ? 'noon' : 'night', hit: false, d: 1, x: o.x }, room = (k, n) => { const x = o.x + k * n; return x > ARENA.x0 + 16 && x < ARENA.x1 - 22; };
    /* каждый поднимается к своему светилу, и тень ложится в другую сторону от него. Упёрлись в стену — наоборот */
    const side = (s.turn % 2 ? 1 : -1) * (noon ? 1 : -1); m.d = room(-side, 80) ? -side : side;
    if (o.saga) { o.face = noon ? m.d : Math.sign(P.x - o.x) || 1; o.scorched = false; o.begin(noon ? 'shade' : 'torch', 9); }
    m.to = northArenaX(o.x + (noon ? -m.d : room(side, 118) ? side : -side) * (noon ? 104 : 118), 30); m.from = f.x; duelGo(f, m.key); f.poise = Math.min(f.poise, f.poiseMax * .55); sky(f, m); lordSpeak(f, o.saga ? noon ? 'noon' : 'night' : 'eclipse');
    tell(m.key, noon ? 'Полдень' : 'Полночь', noon ? o.saga ? 'спрячься в тени Мани' : 'спрячься за упавшей луной' : o.saga ? 'грейся у меча Соль' : 'грейся у упавшего солнца');
  }
  function mainStep(s, D, dt) {
    const m = D.main, f = m.f, o = m.o; s.readyTurn = 1; s.wheel = 1; if (f.dead || o.saga && o.dead) { D.main = null; return; } if (f.state === 'wind' || f.state === 'attack') return;
    const done = f.state === 'recover'; D.main = null; D.did = s.day || .01; D.rest = done ? 1.25 : 1; D.left = Math.round(rnd(2.6, 3.6)); D.hour2 = rnd(13, 16);
    if (!o.saga) return; if (o.state !== 'shade' && o.state !== 'torch') return; if (done) { o.ache = m.noon ? 'scorch' : 'spent'; o.begin('hurt', m.noon ? 1.3 : 1.25); lordSpeak(o, m.noon ? 'scorch' : 'spent'); } else { o.begin('move', 1); o.cd = .9; lordSpeak(o, 'foiled'); }
  }
  /* общий взлёт: присел, поднялся и завис. Из воздуха его можно сбить */
  const RISE = { noon: 42, night: 32 };
  const hover = (f, u, dt) => { const m = duo().main; if (!m) return; const k = smooth((u - .24) / .2); f.lift = -RISE[m.key] * k + Math.sin(f.duelT * 3.1) * 1.4 * k; f.fly = f.lift < -18; f.x = northArenaX(lerp(m.from, m.to, smooth((u - .2) / .5)), 24); f.face = Math.sign(m.o.x - f.x) || f.face; };
  function blaze(f, m) {
    if (m.hit || P.inv > 0 || P.state === 'die' || safe(m)) return; const s = northR(), kind = m.noon ? 'fire' : 'ice'; if (twinsCatch(s, kind, P.x + 10)) { m.hit = true; return; }
    const r = duelBurn(f, kind, { x: f.x, dmg: m.noon ? 36 : 33, stam: 64, push: 128, unblock: true }); if (r !== 'none' && r !== 'dodge') m.hit = true;
  }
  const mainMove = (noon) => ({ joint: true, link: true, near: [0, 999], wind: 2.3, act: .78, cool: 1.5, dim: true, unblock: true, mute: true, fixed: true, hits: [{ at: .97, free: true }], beat: (f, w) => [w + .1],
    start: f => { snd('lightGrow', f.x, .9); snd(noon ? 'seidrHigh' : 'seidrLow', f.x, .8); },
    winding(f, u, dt) { hover(f, u, dt); const was = u - dt / f.dur; if (was < .78 && u >= .78) { FX.glint(f.x, f.y - 52, noon ? true : 'cold'); f.warning = G.glints.at(-1); snd('tense', f.x, .8); } },
    go(f) { const m = duo().main; f.lift = -RISE[noon ? 'noon' : 'night']; f.fly = true; snd('dawnWave', f.x, 1.2); snd(noon ? 'flame' : 'iceBrk', f.x, 1.2); shake(4.4); kick(0, 4); if (m?.o.saga) m.o.scorched = true; },
    move(f, u) { const m = duo().main; f.lift = -RISE[noon ? 'noon' : 'night'] * (1 - smooth((u - .7) / .3)); f.fly = f.lift < -18; if (m && u > .07 && u < .72) blaze(f, m); if (u < .7) shake(.7); },
    done(f) { f.lift = 0; f.fly = false; FX.dust(f.x, 8, 11, 44); } });
  const SUNSIGN = ['..1.1..', '.1...1.', '1.222.1', '..232..', '1.222.1', '.1...1.', '..1.1..'], MOONSIGN = ['..222..', '.22....', '22.....', '22.....', '22.....', '.22....', '..222..'], sign = (R, x, y, c) => R.forEach((r, j) => [...r].forEach((z, i) => { if (z !== '.') { g.fillStyle = c[z - 1]; g.fillRect(x + i - 3, y + j - 3, 1, 1); } }));
  /* картина часа: сумрак, лучи, метка укрытия на камне и сам удар */
  function sky(f, m) {
    const noon = m.noon, o = m.o, seed = Math.random() * 40;
    return duelPut({ tag: 'hour', k: 0, b: 0, u: 0, x: f.x,
      step(q, dt) {
        const on = duo().main === m && !f.dead, hit = on && f.state === 'attack'; if (on) q.u = f.state === 'wind' ? f.anim : 1; q.x = f.x; q.hy = f.y - 40; q.k = clamp(q.k + (on ? dt / .8 : -dt / .55), 0, 1); q.b = clamp(q.b + (hit && f.anim < .72 ? dt / .09 : -dt / .24), 0, 1); q.age = hit ? f.t : (q.age || 0) + dt;
        if (q.k > .02) G.dusk = { t: .3, d: 1, a: .62 * q.k * (1 - .55 * q.b), c: noon ? '#6b4f3c' : '#33456e' };
        if (on && Math.random() < dt * 46) { const a = rnd(0, TAU), r = rnd(40, 120), x = f.x + Math.cos(a) * r, y = q.hy + Math.sin(a) * r * .7; part(x, y, (f.x - x) * 1.7, (q.hy - y) * 1.7, .5, pick(noon ? C.ember : MERIDIAN.moon.slice(3)), { drag: .4, floor: false, glow: true }); }
        if (!noon && on && Math.random() < dt * 40) { const e = Math.random() < .5 ? ARENA.x0 : ARENA.x1, x = lerp(e, o.x, rnd(0, .7)); part(x, ground(x) - rnd(2, 30), (o.x - x) * .5, rnd(-20, 10), rnd(.5, 1), pick(MERIDIAN.moon.slice(4)), { drag: .8, floor: false }); }
        return !on && q.k <= 0 && q.b <= 0;
      },
      front(q, X, Y, w) {
        const A = g.globalAlpha, k = smooth(q.k), T = G.ft, ox = X(o.x), fl = x => Y(ground(x)), lit = smooth((q.u - .12) / .3) * q.k; if (k < .02) return;
        if (noon) {
          const a = Math.min(m.d * -SHADE0, m.d * SHADE1), b = Math.max(m.d * -SHADE0, m.d * SHADE1), x0 = ox + a, x1 = ox + b, y = fl(o.x);
          /* камень накаляется везде, кроме тени */
          for (let x = Math.max(0, X(ARENA.x0) - 30); x < Math.min(w, X(ARENA.x1) + 30); x += 3) { if (x > x0 - 2 && x < x1 + 1) continue; const n = hash2(x + rn(V.ex), rn(T * 9), 21), v = q.u * .9 + q.b - n * .55; if (v < .12) continue; g.globalAlpha = A * clamp(v, 0, 1) * k; g.fillStyle = v > .8 ? '#ffe7a8' : v > .5 ? '#ffb04e' : '#b9551f'; g.fillRect(x, y + (n > .5 ? 1 : 0), 2, 1); if (v > .45) g.fillRect(x + 1, y - 1 - rn(n * 3 * q.b), 1, 1); }
          if (q.b > .05) for (let x = Math.ceil(X(ARENA.x0) / 15) * 15 - 15; x < Math.min(w + 15, X(ARENA.x1) + 15); x += 15) { if (x < -15 || x > x0 - 7 && x < x1 + 7) continue; const n = hash2(x + rn(V.ex / 15) * 15, 7, 33); fireSm.put(x + rn(n * 6), y + 3, n * 9 + T * 1.1, (.34 + .34 * n) * q.b); }
          /* тень: холодная полоса с месяцем и двумя межами */
          g.globalAlpha = A * .62 * lit; g.fillStyle = '#0a1024'; g.fillRect(x0, y + 1, x1 - x0, 8); g.globalAlpha = A * .34 * lit; g.fillRect(x0 + 3, y + 9, x1 - x0 - 6, 3); g.globalAlpha = A * (.6 + .25 * Math.sin(T * 6)) * lit; g.fillStyle = '#8fb6ff'; g.fillRect(x0, y + 1, x1 - x0, 1); for (const x of [x0, x1 - 1]) for (let j = 0; j < 5; j++) g.fillRect(x, y - 2 - j * 6 - rn(T * 14 % 6), 1, 2);
          g.globalAlpha = A * lit; sign(MOONSIGN, rn((x0 + x1) / 2), y + 5, ['#5d7fc4', '#cfe2ff', '#ffffff']);
        } else {
          const y = fl(o.x), reach = smooth((q.u - .1) / .82), age = q.b > 0 || q.u >= 1 ? q.age : -1;
          /* иней ползёт от стен, в нём дремлют кристаллы. Потом все встают разом, волной от круга к стенам */
          for (const [e, d] of [[ARENA.x0 - 24, 1], [ARENA.x1 + 24, -1]]) { const to = o.x - d * (WARM + 3), edge = lerp(e, to, reach); g.globalAlpha = A * k * .8; for (let x = e; (edge - x) * d > 0; x += 2 * d) { const n = hash2(rn(x), 5, 47), sx = X(x); if (sx < 0 || sx > w) continue; g.fillStyle = n > .6 ? '#dff4ff' : '#86b7e2'; g.fillRect(sx, y + 1 - (n > .8 ? 1 : 0), 2, n > .5 ? 2 : 1); if (n > .86) g.fillRect(sx, y + 5, 2, 1); }
            for (let i = 0; i < 60; i++) { const x = e + d * (8 + i * 12.5 + 5 * hash2(i, d, 3)); if ((to - x) * d < 2) break; const sx = X(x); if (sx < -14 || sx > w + 14 || (edge - x) * d < 4) continue; const n = hash2(i, d, 11), cv = icicle(i % 3), a = age - Math.abs(x - to) * .0011, up = age >= 0 && a > 0 ? easeOut(Math.min(1, a / .09)) * (1 - smooth((a - .34) / .3)) : 0, h = rn(Math.min(5 + 4 * n, (edge - x) * d * .2) + (cv.height - 7) * up); g.globalAlpha = A * k; g.drawImage(cv, 0, 0, cv.width, h, sx - 10, y + 3 - h, cv.width, h); } }
          /* тёплый круг у меча */
          const x0 = ox - WARM, x1 = ox + WARM; g.globalAlpha = A * .34 * lit; g.fillStyle = '#a4501c'; g.fillRect(x0, y + 1, x1 - x0, 7); g.globalAlpha = A * (.65 + .2 * Math.sin(T * 7)) * lit; g.fillStyle = '#ffc46a'; g.fillRect(x0, y + 1, x1 - x0, 1); for (const x of [x0, x1 - 1]) for (let j = 0; j < 5; j++) g.fillRect(x, y - 2 - j * 6 - rn(T * 14 % 6), 1, 2); g.globalAlpha = A * lit; for (const u of [-30, 30]) sign(SUNSIGN, ox + u, y + 5, ['#d77a26', '#ffcf72', '#fffbe0']);
        }
        g.globalAlpha = A;
      },
      glow(q, SX, SY, w) {
        const k = smooth(q.k), u = q.u, x = SX(q.x), y = SY(q.hy), T = G.ft, ox = SX(o.x), fy = SY(ground(o.x)), H = V.h; if (k < .02) return; g.globalCompositeOperation = 'lighter';
        if (noon) {
          const R = 30 + 210 * u * u; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + T * .13 + seed, l = R * (i & 1 ? .7 : 1) * (.9 + .1 * Math.sin(T * 3 + i * 2)), z = .05 + .035 * u; g.fillStyle = 'rgba(255,' + (i & 1 ? 170 : 205) + ',110,' + (.05 + .09 * u) * k * (1 - .5 * q.b) + ')'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a - z) * l, y + Math.sin(a - z) * l); g.lineTo(x + Math.cos(a + z) * l, y + Math.sin(a + z) * l); g.fill(); }
          if (q.b > .01) { const d = m.d; g.fillStyle = 'rgba(255,188,104,' + (G.calm ? .2 : .34) * q.b + ')'; g.beginPath(); g.rect(-2, -2, w + 4, H + 4); g.moveTo(ox - d * 7, fy + 60); g.lineTo(ox - d * 8, fy - 62); g.lineTo(ox + d * 8, fy - 70); g.lineTo(ox + d * (SHADE1 + 2), fy - 50); g.lineTo(ox + d * (SHADE1 + 8), fy + 60); g.closePath(); g.fill('evenodd'); }
          glowAt(g, x, y, 60 + 70 * u + 70 * q.b, '255,190,104', k * (.26 + .34 * u + .2 * q.b));
        } else {
          for (const [e, d] of [[ARENA.x0, 1], [ARENA.x1, -1]]) { const edge = lerp(e, o.x - d * WARM, smooth((u - .1) / .82)); glowAt(g, SX(edge), fy - 8, 46, '120,190,255', .3 * k); }
          if (q.b > .01) { const c = 'rgba(104,168,255,', z = g.createRadialGradient(ox, fy - 18, WARM - 12, ox, fy - 18, WARM + 26); z.addColorStop(0, c + '0)'); z.addColorStop(1, c + (G.calm ? .16 : .28) * q.b + ')'); g.fillStyle = z; g.fillRect(-2, -2, w + 4, H + 4); }
          glowAt(g, x, y, 50 + 60 * u, '170,212,255', k * (.24 + .3 * u)); glowAt(g, ox, fy - 30, 64 + 8 * Math.sin(T * 9), '255,170,80', k * .52);
        }
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1;
      } });
  }

  /* ---------- то, что остаётся на камне ---------- */
  /* лунная дорожка ложится впереди Мани ещё до рывка: по ней он и проскользит */
  function lane(f, len) {
    return duelPut({ tag: 'lane', k: 0, x: f.x, d: f.face, step(q, dt) { const on = !f.dead && f.action === 'path' && (f.state === 'wind' || f.state === 'attack'); if (f.state === 'wind' && on) { q.x = f.x; q.d = f.face; q.u = f.anim; } q.k = clamp(q.k + (on ? dt / .2 : -dt / .35), 0, 1); return !on && q.k <= 0; },
      front(q, X, Y) { const A = g.globalAlpha, L = len * smooth((q.u - .18) / .44), T = G.ft; for (let i = 8; i < L; i += 2) { const x = q.x + q.d * i; if (x < ARENA.x0 - 4 || x > ARENA.x1 + 4) break; const n = hash2(i >> 2, rn(T * 7), 9), y = Y(ground(x)), e = clamp((L - i) / 26, .2, 1); g.globalAlpha = A * q.k * e * (.5 + .5 * n); g.fillStyle = n > .7 ? '#f4f8ff' : '#9dbcf0'; g.fillRect(X(x), y + 2 + (i >> 1) % 3, 2, 1); g.globalAlpha = A * q.k * e * .38; g.fillStyle = '#5f86cc'; g.fillRect(X(x), y + 1, 2, 5); } const ex = q.x + q.d * L; if (L > 30 && ex > ARENA.x0 && ex < ARENA.x1) { g.globalAlpha = A * q.k; sign(MOONSIGN, X(ex), Y(ground(ex)) + 4, ['#5d7fc4', '#cfe2ff', '#ffffff']); } g.globalAlpha = A; },
      glow(q, SX, SY) { const L = len * smooth((q.u - .18) / .44); for (let i = 20; i < L; i += 46) glowAt(g, SX(q.x + q.d * i), SY(ground(q.x) - 2), 26, '150,190,255', .2 * q.k); } });
  }
  /* прилив: камень вокруг Мани течёт к нему, и рыцаря несёт вместе с водой */
  function tide(f) {
    return duelPut({ tag: 'tide', k: 0, x: f.x, step(q, dt) {
      const on = !f.dead && f.action === 'tide' && f.state === 'wind'; q.k = clamp(q.k + (on ? dt / .3 : -dt / .4), 0, 1); q.x = f.x; if (!on) return q.k <= 0; const d = P.x - f.x;
      if (P.state !== 'die' && !P.air && P.state !== 'roll' && Math.abs(d) > 30 && Math.abs(d) < 200) P.x = clamp(P.x - Math.sign(d) * 82 * smooth((f.anim - .16) / .3) * dt, ARENA.x0, ARENA.x1 - 6); if (Math.random() < dt * 26) { const x = f.x + f.face * rnd(40, 170); part(x, ground(x) - rnd(0, 5), -f.face * rnd(60, 130), rnd(-30, -6), rnd(.3, .6), pick(MERIDIAN.moon.slice(3)), { g: 90 }); } return false; },
      front(q, X, Y) { const A = g.globalAlpha, T = G.ft; for (const d of [-1, 1]) { const k = q.k * (d === f.face ? 1 : .35); for (let i = 0; i < 9; i++) { const r = 22 + ((i * 23 - T * 96) % 207 + 207) % 207, x = q.x + d * r, e = k * Math.min(1, (229 - r) / 60) * Math.min(1, r / 40); if (x < ARENA.x0 - 4 || x > ARENA.x1 + 4 || e <= 0) continue; const X0 = X(x), y = Y(ground(x)); g.globalAlpha = A * e * .8; g.fillStyle = '#5f8fd0'; g.fillRect(X0 - 6, y + 1, 13, 2); g.fillStyle = '#dff0ff'; g.fillRect(X0 - d * 5 - 1, y - 1, 3, 2); g.fillRect(X0 - d * 3, y, 5, 1); g.globalAlpha = A * e * .5; g.fillRect(X0 - 4, y + 5, 9, 1); } } g.globalAlpha = A; } });
  }
  const icicle = i => made('tlIce' + i, () => { const b = new Buf(20, 30), C = ramp('#12234a #2f568f #5f93cf #a9d4f4 #f2fdff'), h = [26, 21, 17][i]; for (const [x, k, w] of [[10, 1, 4.4], [5, .62, 2.6], [15, .54, 2.6]]) { const H = h * k, a = (x - 10) * .5; b.poly([x - w, 29, x + w, 29, x + a, 29 - H], C[2]); b.poly([x - w, 29, x - .4, 29, x + a, 29 - H], C[3]); b.line(rn(x - w * .3), 27, rn(x + a), rn(30 - H), C[4]); } b.outline(hex('#0b1430')); return b.canvas(); });
  const frost = (f, x, wait, i = 0, dmg = 15) => x > ARENA.x0 + 6 && x < ARENA.x1 - 8 && duelSpike(f, { x, wait, art: icicle(i), w: 9, dmg, kind: 'ice', low: true, unblock: true, snd: 'iceBrk', stay: .34, stam: 24, push: 60, dust: MERIDIAN.moon.slice(3), mark: '#8fb6ff' });
  const wave = (f, x, d, cold, far, dmg = 15) => duelWave(f, cold ? { x, d, v: 172, far, dmg, kind: 'ice', n: 5, big: .92, put: fireCold.put.bind(fireCold), glow: '120,190,255', sparks: MERIDIAN.moon.slice(3), stam: 26 } : { x, d, v: 190, far, dmg, kind: 'fire', n: 5, big: 1, stam: 26 });

  /* ---------- светило павшего ---------- */
  /* обруч скатывается с плеч, катится, звенит и встаёт в щель между плитами */
  const RB = new Buf(66, 66), LBC = { cv: null };
  function relic(f, dead) {
    const moon = !sun(dead), to = clamp(dead.x + Math.sign(LAND.axis - dead.x || 1) * rnd(54, 92), ARENA.x0 + 104, ARENA.x1 - 110), x0 = dead.x, R = moon ? 17 : 17, T = 1.25;
    return duelPut({ tag: 'relic', x: x0, moon, rest: 0, life: 1,
      step(q, dt) { if (f.dead) { q.life -= dt / 1.4; return q.life <= 0; } const u = clamp((q.t - .5) / T, 0, 1); q.x = lerp(x0, to, easeOut(u)); q.a = (q.x - x0) / R; if (u >= 1 && !q.rest) { q.rest = 1; q.at = q.t; snd('thunk', q.x, 1); snd(moon ? 'moonRing' : 'flame', q.x, .8); FX.stone(q.x, ground(q.x) - 2, 9, 90); shake(2); } if (!moon && Math.random() < dt * 9) part(q.x + rnd(-14, 14), ground(q.x) - rnd(14, 36), rnd(-6, 6), rnd(-50, -20), rnd(.4, .9), pick(C.ember), { g: -20, drag: 1.3 }); return false; },
      back(q, X, Y) {
        if (q.t < .12) return; const fall = clamp((q.t - .12) / .34, 0, 1), h = lerp(38, R, fall * fall) + (q.t > .46 && q.t < .9 ? 7 * Math.abs(Math.sin((q.t - .46) / .44 * PI)) : 0), w = q.rest ? Math.exp(-4 * (q.t - q.at)) * Math.sin((q.t - q.at) * 30) * .2 : 0, a = q.rest ? .16 + w : q.a, sink = q.rest ? 5 * smooth((q.t - q.at) / .1) : 0, x = X(q.x), y = Y(ground(q.x) - h + sink), A = g.globalAlpha; g.globalAlpha = A * clamp(q.life, 0, 1);
        if (moon) { const cv = made('tlDisc', () => { const b = new Buf(40, 40), S = GD.sil; for (let v = -17; v <= 17; v++) for (let u = -17; u <= 17; u++) { const d = Math.hypot(u, v); if (d > 17.3) continue; const z = Math.sqrt(Math.max(0, 1 - (d / 17.4) ** 2)), l = clamp((-u * .4 - v * .6) / 17 + z * .7, 0, 1), n = vnoise((u + 40) / 4.2, (v + 40) / 4.2, 93); b.set(20 + u, 20 + v, d > 16.1 ? S[3] : d > 15 ? S[1] : S[clamp(1 + rn(l * 3.4) + (n < .32 ? 1 : n > .64 ? -1 : 0), 0, 5)]); } b.path([11, 14, 17, 20, 15, 27, 20, 33], S[0]); b.outline(GD.night[0]); return b.canvas(); }); g.save(); g.translate(x, y); g.rotate(a); g.drawImage(cv, -20, -20); g.restore(); }
        else { const b = RB.clear(); nimbusSun(b, { cx: 33 - 1.2, cy: 33 + 9.6, k: 1 }); b.outline(hex('#4a1a0c')); LBC.cv = b.canvas(LBC.cv); g.save(); g.translate(x, y); g.rotate(a); g.drawImage(LBC.cv, -33, -33); g.restore(); }
        g.globalAlpha = A; },
      front(q, X, Y) { if (!q.rest) return; const x = X(q.x), y = Y(ground(q.x)), A = g.globalAlpha; g.globalAlpha = A * clamp(q.life, 0, 1); for (let i = -11; i <= 11; i++) { const h = rn(3 * (1 - Math.abs(i) / 12) + 2 * hash2(i, 3, 5)); g.fillStyle = hash2(i, 9, 5) > .5 ? '#3b3430' : '#5a5048'; g.fillRect(x + i, y + 2 - h, 1, h + 1); } g.globalAlpha = A; },
      glow(q, SX, SY) { glowAt(g, SX(q.x), SY(ground(q.x) - 15), moon ? 40 : 54, moon ? '150,195,255' : '255,160,64', (moon ? .22 : .4) * clamp(q.life, 0, 1)); } });
  }

  /* ---------- волк со стелы ---------- */
  /* тень, в которой видно ночное небо. Гонится за последним светилом, рыцарь для него кочка */
  const NIGHTW = ramp('#04050c #090c1b #10162e #1b2446'), STAR = [hex('#5a76b8'), hex('#aecbff'), hex('#ffffff')];
  function starry(b, eye) {
    const { d, w, h } = b; for (let y = 0, o = 0; y < h; y++) for (let x = 0; x < w; x++, o++) { const c = d[o]; if (!c || c === eye) continue; const l = (c & 255) * .3 + (c >> 8 & 255) * .59 + (c >> 16 & 255) * .11, edge = !y || !d[o - w], n = hash2(x, y, 77); d[o] = edge ? hex('#4a63a8') : n > .985 ? STAR[n > .996 ? 2 : n > .991 ? 1 : 0] : NIGHTW[l < 40 ? 0 : l < 96 ? 1 : l < 150 ? 2 : 3]; }
  }
  { const fur = ramp('#1a2244 #2c3a6c #5670b0'); for (const [n, eye] of [['skoll', '#ffb44a'], ['hati', '#c9e6ff']]) { WARG[n] = { ...WARG.white, k: 1.28, mane: fur, chain: fur, eyeHex: hex(eye), tuft: vmat(Object.assign([0, 0, 1, 1, 2, 2].map(i => fur[i]), { thin: true })), leash: vmat([0, 0, 1, 1, 2, 2].map(i => fur[i])) }; pelt(n, eye); } }
  const RUN = 318, OMEN = 1.3;
  function wolf(f, d) {
    const look = sun(f) ? 'skoll' : 'hati', w = new Warg(0, { look, k: 1.28, hpMax: 1, souls: 0, dims: [190, 116, 92, 96] }), eye = WARG[look].eyeHex, x0 = d > 0 ? ARENA.x0 - 46 : ARENA.x1 + 46, D = duo(), beat = { t: 99, f: null, fly: true }; D.beats.push(beat);
    Object.assign(w, { face: d, pf: d, state: 'chase', aware: true, vx: d * RUN, ph: rnd(6), x: x0, y: ground(x0) }); w.sift = b => starry(b, eye); snd('howl', x0, 1); lordSpeak(f, 'wolf'); tell('wolf', sun(f) ? 'Сколль гонится за солнцем' : 'Хати гонится за луной', 'перепрыгни волка');
    return duelPut({ tag: 'wolf', x: x0, d, v: RUN, hit: false,
      step(q, dt) {
        beat.t = D.clock + Math.max(0, OMEN - q.t) + Math.max(0, (P.x - q.x) * d - 24) / RUN; if (q.hit || (P.x - q.x) * d < -20) beat.t = -9; if (f.dead && q.t < OMEN) return true; if (q.t < OMEN) { if (q.t > OMEN - .45 && !q.gr) { q.gr = true; snd('growl', x0, 1); } return false; }
        q.x += d * RUN * dt; Object.assign(w, { x: q.x, y: ground(clamp(q.x, ARENA.x0, ARENA.x1)), vx: d * RUN }); w.t += dt; w.ph += RUN * dt * TAU / cycWolf(RUN / 1.28) / 1.28; w.simCloth(dt); if (Math.random() < dt * 50) part(q.x - d * rnd(20, 60), ground(clamp(q.x, ARENA.x0, ARENA.x1)) - rnd(4, 40), -d * rnd(20, 90), rnd(-16, 16), rnd(.4, .9), pick(STAR), { drag: 1.2, g: 0, floor: false, glow: true });
        if ((q.pace = (q.pace || 0) - dt) <= 0) { q.pace = .19; snd('deepKnock', q.x, .5); shake(.9); }
        if (!q.hit && duelIn(q.x + d * 18, 15, -3, 25)) { const r = duelBurn(f, 'ice', { x: q.x - d * 24, dmg: 22, stam: 48, push: 150, low: true }); if (r === 'none') { q.over = true; } else q.hit = true; }
        const to = (f.x - q.x) * d; if (!q.seen && !f.dead && to < 78 && to > 0 && f.state === 'move' && !(f.puff > .25)) { q.seen = true; f.begin('hop', .6); } if (!q.bit && !f.dead && Math.abs(to - 20) < 14) { q.bit = true; if (f.lift > -14 && (['kneel', 'hurt', 'recover'].includes(f.state) || f.puff > .25)) bite(f, q); }
        return (q.x - (d > 0 ? ARENA.x1 : ARENA.x0)) * d > 120; },
      threat: q => q.t > OMEN && !q.hit && (P.x - q.x) * d > 6 && (P.x - q.x) * d < RUN * .17 + 30 ? { key: 'w', how: 'jump' } : null,
      front(q, X, Y, W) {
        const A = g.globalAlpha; if (q.t < OMEN) { /* глаза в темноте у края двора */ const ex = clamp(X(x0) + d * 30, 13, W - 14), y = Y(ground(clamp(x0, ARENA.x0, ARENA.x1))) - 44, k = smooth(q.t / .3), bl = q.t > .7 && q.t < .8 ? .2 : 1; g.globalAlpha = A * k * .7; g.fillStyle = '#05060d'; for (let i = 0; i < 12; i++) g.fillRect(ex - d * 30 + (d < 0 ? -2 : 0) - 6 + i * 3, y - 10 + Math.abs(i - 6) * 2, 4, 30 - Math.abs(i - 6) * 3); g.globalAlpha = A * k * bl; for (const u of [-5, 5]) { g.fillStyle = css(eye); g.fillRect(ex + u - 2, y, 4, 3); g.fillStyle = '#ffffff'; g.fillRect(ex + u - 1, y + 1, 2, 1); } g.globalAlpha = A; return; }
        const sx = X(q.x), y = Y(w.y); if (sx < -130 || sx > W + 130) return; w.draw(); g.save(); g.translate(sx - w.rx * d, y - w.ry); g.scale(d, 1); g.drawImage(w.cv, 0, 0); g.restore();
        for (let i = 0; i < 12; i++) { const u = (G.ft * 2.1 + i * .37) % 1, l = 8 + 16 * hash2(i, 6, 8), h = 8 + 38 * hash2(i, 4, 8); g.globalAlpha = A * Math.sin(u * PI) * .5; g.fillStyle = i % 3 ? '#1b2446' : '#5a76b8'; g.fillRect(rn(sx - d * (22 + 70 * u) - (d > 0 ? l : 0)), rn(y - h), rn(l), 1); } g.globalAlpha = A;
      },
      glow(q, SX, SY, W) { const c = sun(f) ? '255,180,74' : '180,216,255'; if (q.t < OMEN) glowAt(g, clamp(SX(x0) + d * 30, 13, W - 14), SY(ground(clamp(x0, ARENA.x0, ARENA.x1)) - 43), 30, c, .5 * smooth(q.t / .3)); else glowAt(g, SX(q.x + d * 40), SY(w.y - 42), 16, c, .5); } });
  }
  function bite(f, q) { snd('chomp', f.x, 1); snd('yelp', f.x, .01); shake(2.6); f.hp = Math.max(1, f.hp - rn(f.hpMax * .05)); f.flash = FLASH; FX.cut(f.x, f.y - 22, .3, 26, '#ffffff'); FX.sparks(f.x, f.y - 24, q.d, 14); lordSpeak(f, 'bitten'); if (f.state !== 'kneel') { f.ache = 'scorch'; f.begin('hurt', .95); f.cd = .5; } }
  function lone(s, D, f, dt) {
    s.eclipse = Math.min(1, (s.eclipse || 0) + dt / 3.4); D.hour2 -= dt; s.wheel = clamp(1 - D.hour2 / 13, 0, 1); s.readyTurn = smooth((1.4 - D.hour2) / 1.4); if (D.dog?.gone) { D.dog = null; D.wolf = rnd(8, 10.5); }
    if (D.hour2 <= 0 && f.state === 'move' && !D.dog && !flying(s) && P.state !== 'riposte' && D.relic?.rest) { f.puff = 0; mainStart(s, D, f, D.relic); return; }
    if (!D.dog && (D.wolf -= dt) <= 0 && D.hour2 > 2.6 && D.relic?.rest) { D.side = D.side ? -D.side : sun(f) ? 1 : -1; D.dog = wolf(f, D.side); }
  }
  /* остался один: всё общее гаснет, у камня встаёт чужое светило */
  function heir(s, dead, f) { for (const q of s.things || []) if (q.tag !== 'flame') q.gone = true; G.dusk = null; s.things = []; s.duo = Object.assign(fresh(), { clock: duo().clock }); s.duo.relic = relic(f, dead); f.surge = 0; f.airy = false; s.hunt = sun(f) ? 1 : 2; }

  /* ---------- приёмы ---------- */
  const shine = (f, m) => { const [x, y] = tip(f); FX.glint(x, y, m.low || m.cold ? 'cold' : !!f.unblock); f.warning = G.glints.at(-1); };
  const spell = (f, other) => { f.inheritedCast = !!other; f.spell = sun(f) !== !!other ? 'fire' : 'ice'; };
  const cast = { near: [84, 420], fly: true, cd: 1.6, wind: .96, act: .54, cool: .42, unblock: true, mute: true, hits: [{ at: .29, free: true }], beat: (f, w, a) => [w + .29 * a + Math.max(0, f.dist() - 30) / (sun(f) !== !!f.inheritedCast ? 225 : 205)],
    start(f) { f.far2 = !f.far2; spell(f, hot(f) && f.inherits && f.far2); }, on: f => twinsCast(f), done: f => { f.spell = null; f.inheritedCast = false; } };
  const common = {
    cast, serve: { joint: true, link: true, near: [0, 999], fly: true, wind: .86, act: .44, cool: .5, dim: true, hits: [{ at: .28, free: true }], beat: () => [], on: f => throwIt(f), done: f => { if (duo().game) f.begin('catch', 9); } },
    toss: { joint: true, link: true, near: [0, 999], fly: true, wind: .44, act: .42, cool: .5, dim: true, hits: [{ at: .28, free: true }], beat: () => [], on: f => throwIt(f), done: f => { if (duo().game) f.begin('catch', 9); } },
    /* наследник: четыре касания, верх и низ по очереди */
    sutki: { hot: true, near: [0, 98], cd: 8, w: 2.8, wind: .78, act: 2.05, cool: .66, dmg: 20, stam: 28, push: 64, lo: -10, hi: 82, hits: [{ at: .095 }, { at: .317, low: true }, { at: .54 }, { at: .762, low: true, dmg: 25, push: 126, stam: 40 }], dash: [[0, .1, 20], [.2, .32, 24], [.42, .54, 26], [.64, .77, 30]], on(f, i) { const c = (i & 1) === +sun(f); (c ? iceBurst : FX.embers)(f.x + f.face * 46, f.y - (i & 1 ? 6 : 26), 7, 70); } },
    cross: { hot: true, near: [30, 128], cd: 6, w: 2, wind: .82, act: .56, cool: .74, dmg: 29, stam: 60, unblock: true, heavy: true, push: 150, lo: -6, hi: 86, dash: [[0, .3, 66]], hits: [{ at: .29 }], on(f) { const x = f.x + f.face * 50; FX.embers(x, f.y - 20, 12, 120); iceBurst(x, f.y - 20, 10, 110); shake(2.4); } },
    storm: { hot: true, near: [96, 420], cd: 4, w: 4, fly: true, wind: .92, act: 1.05, cool: .5, unblock: true, mute: true, hits: [{ at: .125, free: true }, { at: .6, free: true }], beat: (f, w, a) => { const d = Math.max(0, f.dist() - 30); return [w + .125 * a + d / 245, w + .6 * a + d / 225]; }, start: f => spell(f), on(f, i) { const day = sun(f) === !i; f.spell = day ? 'fire' : 'ice'; f.targetX = P.x; twinsCast(f, f.spell); snd('swing2', f.x, .7); }, done: f => { f.spell = null; } },
    crown: { hot: true, near: [0, 170], cd: 11, w: 1.7, wind: 1.02, act: 1.55, cool: .6, cold: true, unblock: true, hits: [{ at: .295, free: true }], beat: (f, w, a) => { const t = w + .295 * a, d = f.dist(); return [t + d / 190, t + 1.02 + Math.max(0, 196 - d) / 172]; },
      on(f) { const x = f.x + f.face * 14; snd('slam', x, 1); shake(3.4); FX.stone(x, f.y - 2, 9, 100); for (const d of [-1, 1]) wave(f, f.x + d * 20, d, !sun(f), 190); const at = [-1, 1].map(d => clamp(f.x + d * 212, ARENA.x0 + 8, ARENA.x1 - 10)), c = f.x; duelPut({ tag: 'back', step(q) { if (f.dead) return true; if (Math.random() < .5) for (const u of at) part(u + rnd(-8, 8), ground(u) - rnd(0, 6), rnd(-10, 10), rnd(-70, -20), .5, pick(sun(f) ? MERIDIAN.moon.slice(3) : C.ember), { g: -20, floor: false, glow: true }); if (q.t < 1.02) return false; for (const u of at) { const d = Math.sign(c - u); if (Math.abs(c - u) > 60) wave(f, u, d, sun(f), Math.abs(c - u) - 14); } snd(sun(f) ? 'iceUp' : 'flame', c, .8); return true; } }); } } };
  const throwIt = f => { const D = duo(), o = other(f); if (D.game && o) D.game.ball = ball(f, o, D.game.n); };
  const copy = L => Object.fromEntries(Object.entries(L).map(([k, m]) => [k, { ...m }]));
  const body = {
    hush, kind: '', music: 'twolights', power: 1.09, sting: 1.08, regen: 7, quick: .92, haste: 1.16, ownGlint: true, surge: [[99, 99], [3, 5]], puff: [1.2, 1.15], gap: [.28, .2], sip: [.7, .85],
    immune: f => f.state === 'vault', soft: f => f.state === 'shade' || f.state === 'torch' ? .6 : f.ache === 'scorch' || f.ache === 'spent' ? 1.25 : 1, foiled: () => !!duo().spare, spark: tip,
    far: (f, d) => clear(f, 'cast') ? 'cast' : null, thirst: (f, d) => { const k = d < 92 ? 'swing' : d < 190 && lead(f) ? (sun(f) ? 'rise' : 'path') : 'cast'; return clear(f, k, .5) ? [k, .5] : null; },
    tick(f) { const D = duo(); if (other(f)) f.surge = 99; if (f.state !== 'hurt') f.ache = null; f.airy = AIRY.includes(f.state) || f.state === 'attack' && !!DUEL[f.saga].moves[f.action]?.through; if (D.cue?.f === f && f.state === 'move' && D.clock >= D.cue.at) { const k = D.cue.key; D.cue = null; duelGo(f, k); lordSpeak(f, 'paper'); } },
    states: {
      catch(f) { if (!duo().game) { f.begin('move', 1); return; } f.face = Math.sign((other(f)?.x ?? P.x) - f.x) || f.face; f.y = ground(f.x); },
      shade(f) { f.y = ground(f.x); if (!duo().main) f.begin('move', 1); }, torch(f) { f.y = ground(f.x); if (!duo().main) f.begin('move', 1); },
      vault(f) { const u = f.anim, k = smooth(u); f.x = lerp(f.fromX, f.toX, k); f.lift = -Math.sin(PI * u) * 70; f.fly = f.lift < -18; f.y = ground(f.x) + f.lift; if (u >= 1) { f.lift = 0; f.fly = false; f.face = f.toP(); f.begin('move', 1); f.cd = .1; FX.dust(f.x, 6, 9, 36); } },
      hop(f) { const u = f.anim; f.lift = -Math.sin(PI * u) * 46; f.fly = f.lift < -18; f.y = ground(f.x) + f.lift; if (u >= 1) { f.lift = 0; f.fly = false; f.begin('move', 1); f.cd = .12; FX.dust(f.x, 5, 7, 30); } } } };
  DUEL.sol = { ...body, kind: 'fire', breath: ['#b58b5a', '#e2bd82', '#f6e2b6'], keep: [f => lead(f) ? [34, 54] : [124, 178], [36, 58]], hour, ease, dawn, heir,
    moves: { ...copy(common), noon: mainMove(true),
      swing: { near: [0, 92], w: f => lead(f) ? 5 : 0, wind: .6, act: .46, cool: .4, dmg: 20, stam: 30, push: 92, lo: -8, hi: 80, step: 118, stop: 46, hang: [.7, .26, .16, .32], next: [['back', .76], ['rise', .3, (f, d) => d > 62]], cut: .9 },
      back: { link: true, near: [0, 98], quick: .44, wind: .5, act: .44, cool: .44, dmg: 20, stam: 30, lo: -12, hi: 82, step: 80, stop: 46, next: [['lunge', .62], ['zenith', .22, f => hot(f)]], cut: .9 },
      lunge: { link: true, near: [0, 140], quick: .56, wind: .6, act: .5, cool: .6, dmg: 24, stam: 40, push: 126, lo: -4, hi: 88, dash: [[0, .3, 50]], hang: [.8, .3, .14, .3] },
      rise: { near: [70, 196], w: f => lead(f) ? 3 : 1.4, cd: 4.6, when: f => ahead(f, 190), wind: .78, act: .62, cool: .52, dmg: 23, stam: 44, push: 122, lo: -10, hi: 72, dash: [[0, .5, 146]], hits: [{ at: .07, win: .28 }], beat: (f, w, a) => [w + a * (.05 + .42 * clamp((f.dist() - 72) / 146, 0, 1))], start: f => { f.trail2 = f.x; }, move(f, u) { if (u < .55 && Math.abs(f.x - f.trail2) > 22) { f.trail2 = f.x; duelFlame(f, { x: f.x - f.face * 12, wait: .05, life: 1.5, dmg: 9, big: .74 }); } } },
      zenith: { near: [56, 270], w: f => lead(f) ? 2 : 1.6, cd: 7, wind: .86, act: .94, cool: .66, dmg: 25, unblock: true, stam: 50, push: 130, leap: [.02, .3, 64, 34], go: landing, hits: [{ at: .3, lo: -44, hi: 80 }], beat: (f, w, a) => [w + .3 * a, w + .3 * a + .34], on(f) { const x = f.x + f.face * 30; snd('slam', x, .9); shake(3); kick(0, 4); FX.embers(x, f.y - 4, 16, 110); FX.stone(x, f.y - 2, 7, 80); for (const d of [-1, 1]) wave(f, x + d * 16, d, false, 128, 14); } } } };
  DUEL.mani = { ...body, kind: 'ice', breath: ['#7f9cc4', '#b4d0ee', '#e6f4ff'], keep: [f => lead(f) ? [36, 56] : [124, 178], [38, 60]],
    moves: { ...copy(common), night: mainMove(false),
      swing: { near: [0, 90], w: f => lead(f) ? 5 : 0, wind: .58, act: .47, cool: .4, dmg: 18, stam: 28, push: 84, low: true, lo: -8, hi: 80, step: 112, stop: 46, cut: .88, next: [['two', 9, f => f.phases > 1]], start: f => { f.phases = f.nextPh || 2; f.nextPh = pick(hot(f) ? [2, 3, 3] : [1, 2, 2, 3, 3]); }, beat: (f, w, a) => { const n = f.state === 'wind' ? f.phases : f.nextPh || 2; return [w + .295 * a, ...n > 1 ? [w + .88 * a + .42 + .13] : [], ...n > 2 ? [w + .88 * a + .42 + .39 + .56 + .15] : []]; } },
      two: { link: true, near: [0, 104], quick: .42, wind: .42, act: .44, cool: .44, dmg: 19, stam: 30, lo: -10, hi: 82, step: 70, stop: 46, cut: .88, next: [['three', 9, f => f.phases > 2]], beat: () => [] },
      three: { link: true, near: [0, 124], quick: .56, wind: .56, act: .52, cool: .72, dmg: 26, stam: 48, push: 140, lo: -6, hi: 86, heavy: true, dash: [[0, .3, 30]], beat: () => [], on(f) { const x = f.x + f.face * 48; iceBurst(x, f.y - 4, 12, 110); shake(2.2); if (hot(f)) for (let i = 0; i < 3; i++) frost(f, x + f.face * (20 + i * 24), .2 + i * .1, i); } },
      path: { near: [74, 236], w: f => lead(f) ? 3 : 1.6, cd: 5, when: f => ahead(f, 236), wind: .9, act: .64, cool: .6, dmg: 21, low: true, unblock: true, through: true, stam: 36, push: 80, lo: -12, hi: 76, dash: [[0, .68, 196]], hits: [{ at: .04, win: .42 }], beat: (f, w, a) => [w + a * (.06 + .5 * clamp((f.dist() - 76) / 196, 0, 1))], start: f => lane(f, 196), move(f, u, dt) { if (u < .66 && Math.random() < dt * 60) iceBurst(f.x - f.face * 8, f.y - 2, 1, 60); } },
      tide: { near: [44, 196], w: 1.7, cd: 11, wind: 1.24, act: .5, cool: .64, dmg: 24, stam: 52, push: 130, lo: -12, hi: 90, start: f => { tide(f); snd('seidrLow', f.x, .7); snd('rumble', f.x, .4); }, next: [['two', .35, f => hot(f)]] },
      drop: { near: [60, 270], w: f => lead(f) ? 2 : 1.6, cd: 7, wind: .86, act: .94, cool: .66, dmg: 24, unblock: true, stam: 50, push: 120, leap: [.02, .3, 68, 34], go: landing, hits: [{ at: .3, lo: -44, hi: 80 }], beat: (f, w, a) => [w + .3 * a, w + .3 * a + .36], on(f) { const x = f.x + f.face * 30; snd('slam', x, .8); snd('iceBrk', x, .8); shake(2.6); kick(0, 3); iceBurst(x, f.y - 4, 14, 110); for (const d of [-1, 1]) for (let i = 0; i < 3; i++) frost(f, x + d * (26 + i * 23), .24 + i * .12, i); } } } };
  for (const id of ['sol', 'mani']) { const W = DUEL[id]; for (const key in W.moves) {
    const m = W.moves[key], { when, start, winding, next } = m; m.when = (f, d) => (!when || when(f, d)) && clear(f, key); m.start = f => { const D = duo(); start?.(f); f.shone = false; for (const t of touches(f, key, 0, f.dur + f.wait)) D.beats.push({ f, t: D.clock + t, fly: !!m.fly }); if (!m.joint) D.left--; if (!lead(f)) D.far = D.clock + rnd(1.4, 2.2); };
    const dim = m.dim; m.dim = true; m.winding = (f, u, dt) => { winding?.(f, u, dt); if (!dim && f.state === 'wind' && !f.shone && !(f.wait > 0) && u >= f.glintU) { f.shone = true; shine(f, m); } };
    if (next) m.next = next.map(([k, p, w, wind]) => [k, p, (f, d) => (!w || w(f, d)) && clear(f, k, wind ?? W.moves[k].quick), wind]); } }
  DUEL.sol.end = DUEL.mani.end = f => { G.dusk = null; gulp(f); }; DUEL.sol.heaven = (...v) => heaven(...v); DUEL.sol.beast = (...v) => beast(...v); DUEL.sol.encore = DUEL.mani.encore = 4.3;

  /* ---------- небо наследника ---------- */
  /* светило павшего догоняет живое и закрывает его. После победы волк глотает последний свет */
  const moonDisc = R => made('tlNew' + R, () => { const b = new Buf(64, 64); for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) { const d = Math.hypot(u, v); if (d > R + .3) continue; const l = (-u * .8 + v * .6) / R, n = vnoise((u + 44) / 5, (v + 23) / 5, 58); b.set(32 + u, 32 + v, NEWMOON[clamp(rn(.5 + l * .9) + (n > .64 ? 1 : 0), 0, 3)]); } return b.canvas(); });
  const redDisc = R => made('tlRed' + R, () => { const b = new Buf(64, 64); for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) { const d = Math.hypot(u, v); if (d > R + .3) continue; const z = Math.sqrt(Math.max(0, 1 - (d / (R + .3)) ** 2)), l = clamp((-u * .46 - v * .56) / R + z * .62, 0, 1), n = vnoise((u + 41) / 6, (v + 19) / 6, 7); b.set(32 + u, 32 + v, d > R - .9 ? hex('#8d4a34') : BLOOD[clamp(rn(.6 + l * 2.7) - (n > .56 ? 1 : 0), 0, 3)]); } return b.canvas(); });
  function crownSky(c, x, y, live, k, t) {
    const A = c.globalAlpha; c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + .05 * Math.sin(t * .5 + i * 1.7), n = hash2(i, 3, live ? 9 : 4), l = (live ? 24 : 27) + (live ? 7 : 19) * n * (1 + .16 * Math.sin(t * (.7 + n) + i * 2.1)), h = .1 + .05 * n; c.globalAlpha = k * (live ? .32 : .42); c.fillStyle = live ? '#7a3a20' : i & 1 ? '#8a5a2a' : '#b98a44'; c.beginPath(); c.moveTo(x + Math.cos(a - h) * 18, y + Math.sin(a - h) * 18); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.lineTo(x + Math.cos(a + h) * 18, y + Math.sin(a + h) * 18); c.fill(); }
    c.restore(); c.globalAlpha = k; if (!live) { c.drawImage(made('tlRing', () => { const b = new Buf(64, 64); for (let v = -24; v <= 24; v++) for (let u = -24; u <= 24; u++) { const d = Math.hypot(u, v); if (d > 21.6 || d < 17) continue; b.set(32 + u, 32 + v, hex(d < 19.4 ? '#fbe7b4' : d < 20.6 ? '#d79a4a' : '#8a4b22')); } return b.canvas(); }), x - 32, y - 32); c.drawImage(moonDisc(18), x - 32, y - 32); } else c.drawImage(redDisc(18), x - 32, y - 32); c.globalAlpha = A;
  }
  /* голова волка из самого неба: звёзды сквозь шерсть, линии созвездия, живая пасть.
     Морда смотрит вверх, шея уходит за горы, проглоченный свет ползёт по горлу */
  const SKB = new Buf(190, 250), SKW = { cv: null, at: -1 }, JX = 92, JY = 104, TILT = 1.2;
  function skyWolf(q, t) {
    if (SKW.at === t && SKW.cv) return SKW.cv; SKW.at = t; const b = SKB.clear(), T0 = TILT + (q.sway || 0), N0 = hex('#05070f'), N1 = hex('#0a0e1d'), N2 = hex('#111831'), rim = hex('#4a629f'), hotC = hex(q.day ? '#ff9a3c' : '#a9d4ff');
    const at = (x, y, a = 0) => { const c = Math.cos(a), z = Math.sin(a), X = x * c - y * z, Y = x * z + y * c, C = Math.cos(T0), Z = Math.sin(T0); return [JX + X * C - Y * Z, JY + X * Z + Y * C]; }, [lx, ly] = at(lerp(-34, 104, q.lump), lerp(6, 14, q.lump));
    const poly = (P0, a, c) => b.poly(P0.flatMap(([x, y]) => at(x, y, a)), c), sky = base => (x, y) => { const k = q.fire * clamp(1.15 - Math.hypot(x - lx, y - ly) / 19, 0, 1), n = hash2(rn(x), rn(y), 77), c = n > .988 ? STAR[n > .997 ? 2 : 1] : base; return k > .04 ? mix(c, hotC, rn(k * 7) / 7 * .86) : c; };
    const up = .34 * q.jaw, lo = -.6 * q.jaw, ear = q.ear || 0;
    /* шея и грива: шерсть торчком вдоль загривка */
    poly([[-6, -12], [6, -32], [26, -42], [27, -34], [44, -45], [45, -36], [62, -47], [63, -38], [82, -48], [84, -39], [104, -49], [150, -50], [150, 60], [96, 52], [84, 45], [70, 46], [60, 38], [44, 38], [34, 30], [18, 27], [6, 18]], 0, sky(N1));
    /* пасть изнутри */
    { const A = at(-48, 2, up), B = at(-42, 13, lo), C = at(2, 4); b.poly([...C, ...A, ...B], sky(hex('#190b14'))); const D0 = at(-4, 8, lo * .7), E0 = at(-34, 9, lo * .84), F0 = at(-38, 13, lo * .9), G0 = at(-6, 15, lo * .8); if (q.jaw > .2) b.poly([...D0, ...E0, ...F0, ...G0], hex('#5d2434')); }
    poly([[4, 0], [-8, 9], [-38, 10], [-50, 11], [-52, 15], [-46, 20], [-30, 22], [-12, 24], [6, 24], [14, 10]], lo, sky(N2)); for (const [x, h] of [[-45, 9], [-36, 5], [-29, 4], [-22, 5], [-15, 4]]) { const s = at(x - 1.8, 11, lo), e = at(x + 1.8, 11, lo), z = at(x - .5, 11 - h, lo); b.poly([...s, ...e, ...z], hex('#c9d8f2')); }
    /* верх: лоб, переносица, нос, губа */
    poly([[16, 12], [-2, 8], [-22, 5], [-42, 6], [-56, 5], [-62, -1], [-61, -8], [-52, -11], [-36, -14], [-24, -20], [-14, -28], [0, -33], [18, -36], [30, -22], [26, 0]], up, sky(N2)); for (const [x, h] of [[-52, 11], [-44, 5], [-36, 5], [-29, 4], [-22, 5]]) { const s = at(x - 2, 4.4, up), e = at(x + 2, 4.4, up), z = at(x + .8, 4.4 + h, up); b.poly([...s, ...e, ...z], hex('#dbe6fa')); }
    poly([[-56, -9], [-63, -6], [-62, 1], [-55, -2]], up, N0);
    /* уши прижимаются, когда жжётся */
    poly([[4, -32], [-3 + 30 * ear, -60 + 18 * ear], [24, -36]], up, sky(N2)); poly([[9, -34], [2 + 27 * ear, -52 + 15 * ear], [20, -36]], up, N0); poly([[17, -35], [20 + 20 * ear, -62 + 17 * ear], [34, -30]], up, sky(N1));
    /* баки */
    for (const [x, y] of [[6, 20], [16, 12], [24, 2], [30, -9], [33, -20]]) poly([[x - 5, y - 6], [x + 13, y + 7], [x + 4, y - 10]], up * .4, sky(N2));
    b.outline(rim, 1);
    /* созвездие поверх */
    const S0 = [at(-59, -4, up), at(-17, -15, up), at(-2, -56 + 18 * ear, up), at(20, -36, up), at(46, -30), at(84, -34), at(120, -38)], J0 = [at(8, 8), at(-20, 17, lo), at(-47, 15, lo)], K0 = [at(8, 8), at(40, 26), at(80, 34), at(122, 40)], line = P0 => { for (let i = 1; i < P0.length; i++) { const [x0, y0] = P0[i - 1], [x1, y1] = P0[i], n = Math.hypot(x1 - x0, y1 - y0); for (let d = 4; d < n - 3; d += 3) b.set(rn(lerp(x0, x1, d / n)), rn(lerp(y0, y1, d / n)), STAR[0]); } for (const [x, y] of P0) { b.set(rn(x), rn(y), STAR[2]); for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) b.set(rn(x) + u, rn(y) + v, STAR[1]); } }; line(S0); line(J0); line(K0);
    /* глаз */ const [ex, ey] = at(-17, -15, up); b.ellipse(ex, ey, q.wide ? 4.4 : 2.6, q.wide ? 4.4 : 2.6, hex('#04060d')); b.ellipse(ex, ey, q.wide ? 3.6 : 2, q.wide ? 3.6 : 2, hex(q.day ? '#ffb44a' : '#c9e6ff')); b.set(rn(ex), rn(ey), hex(q.wide ? '#04060d' : '#ffffff')); if (!q.wide) poly([[-27, -15], [-12, -24], [-8, -18], [-22, -13]], up, N2);
    return SKW.cv = b.canvas(SKW.cv);
  }
  /* зовётся при рисовании обеих половин неба: x, y — место живого светила */
  function heaven(c, x, y, n, E, w, gy) {
    const s = northR(), q = s.gulp, t = G.calm ? 0 : G.ft, live = (s.hunt || q?.hunt || 1) - 1; if (E > .78 && !(q && q.t > q.bite)) crownSky(c, x, y, live, smooth((E - .78) / .22), t);
  }
  function beast(c, x, y, w) {
    const q = northR().gulp, t = G.calm ? 0 : G.ft; if (!q) return;
    /* глоток: морда встаёт из-за гор прямо под светилом */
    const rise = easeOut(clamp(q.t / 1.1, 0, 1)) * (1 - smooth((q.t - q.spit - .55) / .8)); if (rise <= .01) return; const d = x > w - 66 ? -1 : 1, C = Math.cos(TILT), Z = Math.sin(TILT), mx = -44 * C - 8 * Z, my = -44 * Z + 8 * C, cv = skyWolf(q, t); c.save(); c.translate(rn(x - d * mx), rn(y - my + lerp(190, 0, rise) - 10 * smooth((q.t - q.bite + .16) / .14) * (q.t < q.spit ? 1 : 0) + (q.shake || 0))); c.scale(d, 1); c.drawImage(cv, -JX, -JY); c.restore();
  }
  /* через миг после победы: проглотил, обжёгся, выплюнул */
  function gulp(f) {
    const s = northR(), day = sun(f), z = s.gulp = { t: -1.15, bite: 1.7, spit: 3.45, jaw: 0, fire: 0, lump: 0, ear: 0, day, hunt: day ? 1 : 2 }; s.eclipse = Math.max(s.eclipse || 0, .9);
    const say = s => FX.text(P.x, P.y - 62, s, C.gold[2]); duelPut({ tag: 'sky', step(q, dt) {
      const was = z.t; z.t += dt; const u = z.t, at = T0 => was < T0 && u >= T0, B = z.bite, E = z.spit; if (u < 0) return false; if (at(0) || was < 0) { snd('howl', P.x, .9); snd('rumble', P.x, .6); }
      z.sway = .05 * Math.sin(u * 2.3); z.jaw = u < B ? smooth((u - .35) / .7) * (1 - easeOut(clamp((u - B + .1) / .1, 0, 1))) : u < E - .1 ? 0 : easeOut(clamp((u - E + .1) / .1, 0, 1)) * (1 - .55 * smooth((u - E - .35) / .4));
      z.fire = u < B ? 0 : smooth((u - B) / .15) * (1 - smooth((u - E) / .25)); z.lump = u < E - .3 ? smooth((u - B - .1) / .85) : 1 - smooth((u - E + .3) / .3); z.wide = u > B + .8; z.ear = smooth((u - B - .75) / .16); z.shake = u > B + .85 && u < E ? 1.5 * Math.sin(u * 46) : 0;
      const dark = smooth((u - B) / .1) * (1 - smooth((u - E) / .35)); if (dark > 0) G.dusk = { t: .3, d: 1, a: .72 * dark, c: '#20253f' };
      if (at(B)) { snd('chomp', P.x, 1); snd('slam', P.x, .6); shake(3.4); } if (at(B + .08)) say('Проглотил.'); if (at(B + .5)) snd('deepKnock', P.x, .8); if (at(B + .82)) { snd('sizzle', P.x, 1); snd('yelp', P.x, .9); } if (at(B + 1)) say('Обжёгся.');
      if (at(E)) { s.eclipse = 0; s.hunt = 0; s.fly = 0; snd('dawnWave', P.x, 1); snd('moonRing', P.x, .8); snd('yelp', P.x, .7); shake(2.4); say('Выплюнул.'); } if (u > E) s.fly = Math.min(1, (s.fly ?? 0) + dt / 1.15); if (u > E + 1.5) { s.gulp = null; s.fly = null; return true; } return false; } });
  }

  /* ---------- музыка ---------- */
  /* И. С. Бах, двухголосная инвенция № 4 ре минор. Верхний голос — Соль, нижний — Мани.
     Пал один — его голос молчит четыре такта, потом второй берёт обе строки себе. */
  const read = s => { const o = []; let i = 0; for (const w of s.split(' ')) { const [n, l] = w.split('*'), d = +(l || 1); if (n !== '-') o[i] = [+n, d]; i += d; } o.len = i; return o; };
  const HIGH = read('62 64 65 67 69 70 61 70 69 67 65 64 65*2 69*2 74*2 67*2 73*2 76*2 74 76 77 79 81 82 73 82 81 79 77 76 77 74 76 77 79 81 70 81 79 77 76 74 76 72 74 76 77 79 69 79 77 76 74 72 74 76 77 74 76 77 67*2 -*2 -*2 72 74 76 72 74 76 65*2 -*2 70*4 69*2 67*2 72 70 69 67 65 64 65 67 67*3 65 65*2 72*2 72*2 72*19 70 69 67 65 64 72 62 64 66 67 69 70 69 67 65 64 62 70 60 62 64 65 67 69 71 72 74 76 77 68 77 76 74 72 71 72 71 74 72 71 69 68 69 68 66 64 62 60 62 64 66 68 69 62 72 71 69 68 66 64 66 68 69 71 72 66 76 74 72 71 69 68 69 71 72 74 76 69 77 76 74 72 71 81 80 78 76 81*3 74 71*3 69 69*3 69 70 72 62*2 66*2 69*2 70 67 69 70 72 74 64 74 72 70 69 67 69*2 77 76 77*2 67*2 76*2 -*2 74 76 77 79 81 82 73 82 81 79 77 76 77*2 74*2 67*3 74 73 76 69 73 74 71 73*3 74 74 72 70 69 67 65 70 61 62 64 65 67 69 74 65*2 64 62 62*6');
  const LOW = read('-*6 -*6 50 52 53 55 57 58 49 58 57 55 53 52 53*2 57*2 62*2 52*2 55*2 61*2 50*2 62*2 53*2 55*2 57*2 58*2 48*2 60*2 52*2 53*2 55*2 57*2 58 55 57 58 60 62 52 62 60 58 57 55 57 53 55 57 58 60 50 60 58 57 55 53 52 48 50 52 53 55 45 55 53 52 50 48 50 46 48*2 36*2 41 43 45 46 48 50 40 50 48 46 45 43 45 46 48 50 52 53 43 53 52 50 48 46 45 46 48 45 46 48 42*2 -*2 -*2 43 45 46 43 45 46 40*2 -*2 -*2 41*2 53*2 50*2 47*2 44*2 40*2 45 44 45 47 48 50 52*32 64*2 62*2 60*2 59*2 57*2 62*2 64*2 65*2 62*2 64*2 52*2 57 45 46 48 50 51 42 51 50 48 46 45 43*3 43 45 46 36*2 43*2 48*2 53 55 57 59 61 62 52 62 61 59 57 55 53*2 57*2 62*2 52*2 55*2 61*2 50 52 53 55 57 58 49 58 57 55 53 52 53 55 57*2 45*2 46*3 48 46 45 43 58 57 55 53 52 53 55 57*2 45*2 38*6');
  const M = y => 440 * 2 ** ((y - 69) / 12); let tune = null;
  MUSIC.twolights = (a, t, i) => {
    const b = a.mus, pair = G.foes.filter(q => q.dual), alive = pair.filter(q => !q.dead), low = pair.length ? clamp(1 - alive.reduce((v, q) => v + q.hp / q.hpMax, 0) / 2, 0, 1) : 0, one = alive.length === 1 ? alive[0] : null, D = northR()?.duo, main = !!D?.main;
    if (!i || !tune) tune = { k: 0, dt: .15, solo: 0 }; if (one && !tune.solo) tune.solo = 24; const k = tune.k; tune.k = (k + 1) % HIGH.len; if (tune.solo > 1) tune.solo--; tune.dt += (lerp(.15, .122, low) - tune.dt) * .05; const dt = tune.dt, p = k % 6, bar = k / 6 | 0, V = main ? .5 : 1.2, grow = .8 + .4 * low;
    /* огонь: светлый щипок с острым верхом. лёд: стеклянный колокольчик с длинным хвостом */
    const warm = (y, n, v) => { const d = Math.min(1.5, n * dt * .92 + .05); a.o({ at: t, w: 'sawtooth', f: M(y), d: Math.min(.5, d), a: .004, v: v * .5, lp: 1500 + 1500 * low, bus: b, echo: .1 }); a.o({ at: t, w: 'triangle', f: M(y), d, a: .003, v, bus: b }); a.o({ at: t, w: 'triangle', f: M(y) * 2.003, d: d * .45, a: .002, v: v * .28, bus: b }); };
    const cold = (y, n, v) => { const d = Math.min(1.8, n * dt + .26); a.o({ at: t, f: M(y), d, a: .002, v: v * 1.1, bus: b, echo: .26 }); a.o({ at: t, w: 'triangle', f: M(y), d: d * .7, a: .002, v: v * .55, bus: b }); a.o({ at: t, f: M(y) * 2.76, d: d * .36, a: .002, v: v * .2, bus: b }); if (y < 56) a.o({ at: t, w: 'sawtooth', f: M(y), d: d * .5, a: .004, v: v * .3, lp: 700 + 500 * low, bus: b }); };
    const drum = (v, F) => { a.o({ at: t, f: F, f2: F * .46, d: .24, v, bus: b }); a.n({ at: t, type: 'lowpass', f: 300, d: .05, v: v * .3, bus: b }); };
    const h = HIGH[k], l = LOW[k], sol = !one || sun(one), mani = !one || !sun(one), both = one && tune.solo <= 1, acc = p ? p % 2 ? .8 : .92 : 1.16;
    if (h && (sol || both)) (one && !sun(one) ? cold : warm)(h[0], h[1], .105 * acc * V * grow); if (l && (mani || both)) (one && sun(one) ? warm : cold)(l[0], l[1], .15 * acc * V * grow);
    /* наследник гудит сквозь обе строки */
    if (both && !p) { const y = (l || LOW[k - 1] || [50])[0]; for (const z of [-6, 7]) a.o({ at: t, w: 'sawtooth', f: M(y > 50 ? y - 12 : y), det: z, d: dt * 6.2, a: .05, v: .05 * V, lp: 420 + 420 * low, bus: b }); a.o({ at: t, f: M(y > 45 ? y - 24 : y - 12), d: dt * 6, a: .02, v: .17 * V, bus: b }); }
    /* часы двора: тик, так */
    if (p % 2 === 0) a.n({ at: t, type: 'bandpass', f: p === 0 ? 1500 : 2300, q: 9, d: .035, v: (main ? .3 : .11) * (p ? .7 : 1.1), bus: b }); if (!p && (bar & 1 || low > .25)) drum((bar & 1 ? .2 : .3) * (one && !both ? .3 : 1) * V * grow, 70); if (p === 4 && low > .5) drum(.15 * V, 92); if (p === 0 && bar % 4 === 0) drum(.34 * V, 58);
    return dt;
  };

  Object.assign(T, { lights: { KNEEL, FOIL, SHADE, SCORCH, TORCH, SPENT, HEIR, blend, corona, blood } });
}
