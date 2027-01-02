'use strict';
/* Бой Сурта — «Последняя ковка».
   Первая половина: меч ещё заготовка. Каждый удар о пол, волочение по плитам и ковка на колене его греют, лёд остужает.
   Чёрная полоса только бьёт, вишнёвая пускает огонь по полу, белая раскалывает плиты. Но белую сталь можно закалить:
   отбить клинок или достать хозяина морозной волной — полоса с паром чернеет, и кузнец стоит без дела.
   Вторая половина: полоса разбита, из рукояти растёт чистый огонь. Каждый взмах висит в воздухе и догорает вторым ударом.
   Лёд сбивает клинок, и Сурт прикуривает его от собственной бороды.
   Под конец он втыкает огонь в пол: зал горит с двух сторон, и драться приходится врукопашную, пока клинок не погашен. */
{
  const T = sagaLordArt.tools, { step, unit, orb, dot, stroke } = T, N = SURTR.now, { lords } = sagaLordArt, { sin, cos, PI } = Math;
  const hot = f => f.phase >= 2, gy = x => ground(x), H = SURTR.HOT, I = SURTR.IRN, env = (t, a, b, c, d) => step(a, b, t) * (1 - step(c, d, t));
  const blend = (p, q, k) => { for (const n in q) p[n] = lerp(p[n] ?? 0, q[n], k); };
  const S0 = { ln: 1, hx: 0, hy: .6, hdx: .8, hdy: .4, nod: 3, tw: -.55, ax: -8, ay: 11.4, ab: 5, wa: 159, bx: 11, by: 7.4, bb: 5, op2: .5, f1x: 6.4, f2x: -6, two: 0 };
  /* огонь ничего не весит: держит его одной рукой, остриём в рыцаря */
  const BURN = { ...S0, ln: 3, hy: 1.8, tw: .3, ax: 11, ay: 7.6, ab: 4, wa: -31, bx: -8, by: 8, bb: 4, op2: .7, nod: 0 };
  /* в руке обломок, дальняя ладонь прикрывает */
  const DIM = { ...S0, ln: 4, hy: 2.6, tw: -.5, ax: -4, ay: 10, ab: 5, wa: 40, bx: 14, by: 2, bb: 2, op2: 1, nod: 5 };
  /* без клинка: раскалённые кулаки у груди */
  const FISTS = { ...S0, ln: 5, hx: 1, hy: 3, tw: -.3, ax: 7, ay: 4, ab: 6, wa: -40, bx: 13, by: 1.4, bb: 5, op2: 0, nod: 4, f1x: 7, f2x: -7 };
  POSE_OF.surtr = S0;
  const kf = (n, rows) => sagaLordArt.keyframes(n, S0, rows), kh = (n, rows, b = BURN) => sagaLordArt.keyframes(n, b, rows);

  /* ---------- вещи кузнеца ---------- */
  /* ручник: короткий молот, которым он правит полосу */
  { const b = new Buf(25, 15); b.rect(0, 6, 17, 3, SURTR.HID[1]); b.rect(0, 6, 17, 1, SURTR.HID[3]); b.rect(0, 5, 2, 5, I[2]);
    b.rect(14, 1, 8, 13, I[1]); b.rect(14, 1, 7, 12, I[2]); b.rect(14, 1, 7, 2, I[4]); b.rect(15, 3, 2, 9, I[3]); b.rect(14, 12, 8, 2, I[0]); b.rect(22, 3, 2, 9, I[1]); b.set(20, 3, I[5]); b.set(15, 1, I[5]);
    WEAPON.surtmaul = { b, px: 3, py: 7.5, len: 16, hw: 5, hb: 5 }; GRIP.surtmaul = [0, 4, 0]; TRAIL.surtmaul = [[240, 200, 150], [120, 70, 50]]; }
  /* та же полоса в дальней руке, пока он её куёт */
  WEAPON.surtoff = { ...WEAPON.surtslab }; GRIP.surtoff = GRIP.surtslab; TRAIL.surtoff = TRAIL.surthot;
  const stageOf = t => SURTR.stage(clamp(rn(t * 12), 0, 12));

  /* ---------- движения с полосой ---------- */
  kf('srIdle', [[0, {}], [1.5, { hy: 1.4, ay: 12, by: 8.2, nod: 5, ln: 1.8 }], [3, {}]]);
  /* на колене: бедро вместо наковальни, полоса в дальней руке, молот в ближней */
  const FORGE = { ln: 10, hx: -2, hy: 5, hdx: 1, hdy: 1, nod: 13, tw: .15, kn: 6, ax: 14, ay: 6, ab: 4, wa: 20, bx: 0, by: 10, bb: 4, oa: 2, op2: 0, two: 0, f1x: 10, f2x: -10, f2p: -.7 };
  const LIFT = { ...FORGE, ln: 1, hx: -3, hy: 4.2, tw: -.7, ax: -3, ay: -12, wa: -126, nod: 6, hdy: 0 };
  /* сверху двумя руками: полоса виснет за спиной, потом падает и застревает остриём в плите */
  const OVER = { ln: -8, hx: -4, hy: 1.4, tw: -.35, ax: -7, ay: -10.6, ab: 7, wa: 234, two: 1, f1x: 7, f2x: -8, nod: -8 }, DOWN = { ln: 17, hx: 10, hy: 7, tw: .5, hdx: 1, hdy: 1, ax: 16.4, ay: 9.4, ab: 3, wa: 386, two: 1, f1x: 18, f2x: -9, f2p: -.9, nod: 9 };
  kf('srChop', [[0, {}], [.26, { ln: -2, hx: -3, hy: 3.2, tw: -.6, ax: -10, ay: 2, wa: 196, bx: 1, by: 6, two: .5, f1x: 7, f2x: -7, nod: 4 }], [.5, { ...OVER, f1y: -4 }], [.62, { ...OVER, ln: -11, hy: .8, ay: -11.4, wa: 229, f1y: -5, nod: -11 }], [.71, DOWN, whip], [1.02, { ...DOWN, ln: 16, hy: 7.6, nod: 12 }], [1.3, { ln: 8, hx: 3, hy: 4.4, tw: 0, ax: 6, ay: 13, ab: 4, wa: 446, two: .4, f1x: 10, f2x: -7, nod: 8 }], [1.62, { wa: 519 }]]);
  /* вырывает застрявшую полосу вверх */
  kf('srWrench', [[0, { ...DOWN, ln: 16, hy: 7.6, nod: 12 }], [.2, { ...DOWN, ln: 9, hx: 5, hy: 8.4, ax: 15, ay: 11, wa: 382, nod: 4 }], [.3, { ...DOWN, ln: 7, hx: 4, hy: 8.8, ax: 15, ay: 11.6, wa: 384, nod: 2 }], [.39, { ln: -6, hx: 7, hy: 0, tw: .6, hdx: 0, ax: 16, ay: -7, ab: 4, wa: 290, two: 1, f1x: 14, f2x: -6, f2p: -.5, nod: -13 }, whip], [.62, { ln: -10, hx: 5, hy: 0, tw: .3, ax: 12.6, ay: -11, ab: 5, wa: 252, two: 1, f1x: 13, f2x: -6, nod: -12 }], [1.05, { wa: 159 }]]);
  /* вдоль пола одной рукой: вес уносит его за клинком */
  const WIDE = { ln: 10, hx: 9, hy: 4.6, tw: 1, hdx: 1, ax: 18, ay: 5, ab: 3, wa: 364, flat: .74, bx: -11, by: 5, f1x: 16, f2x: -8, f2p: -.6, nod: 3 };
  kf('srSweep', [[0, { flat: 0 }], [.28, { ln: -3, hx: -4, hy: 3.4, tw: -1, ax: -13, ay: 6, wa: 176, flat: .5, bx: 13, by: 4, f1x: 6, f2x: -8, nod: 0 }], [.44, { ln: -6, hx: -5, hy: 3.8, tw: -1, ax: -15, ay: 4, wa: 174, flat: .74, bx: 14, by: 3, f1x: 6, f1y: -4, f2x: -9, nod: -4 }], [.53, WIDE, stab], [.76, { ...WIDE, ln: 8, ax: 6, ay: 8, ab: 5, wa: 452, tw: 1, bx: -12, by: 7, nod: 6 }], [1.3, { wa: 519, flat: 0 }]]);
  /* и обратно, тыльной стороной */
  kf('srBack', [[0, { ...WIDE, ln: 8, ax: 6, ay: 8, ab: 5, wa: 452, bx: -12, by: 7, nod: 6 }], [.22, { ln: 4, hx: 4, hy: 5.4, tw: 1, ax: 1, ay: 9, ab: 7, wa: 486, flat: .8, bx: -11, by: 8, f1x: 14, f2x: -7, nod: 7 }], [.3, { ln: 3, hx: 3, hy: 5.8, tw: 1, ax: 0, ay: 9, ab: 7, wa: 490, flat: .8, bx: -11, by: 8, f1x: 14, f2x: -7, nod: 7 }], [.39, { ln: -2, hx: 9, hy: 3.4, tw: -.2, hdx: 1, ax: 17, ay: 1, ab: 3, wa: 356, flat: .74, bx: -6, by: 7, f1x: 15, f2x: -6, f2p: -.5, nod: -5 }, stab], [.58, { ln: -6, hx: 6, hy: 2.4, tw: -1, ax: -8, ay: -2, ab: 5, wa: 214, flat: .6, bx: 10, by: 6, f1x: 13, f2x: -6, nod: -6 }], [1.05, { wa: 159, flat: 0 }]]);
  /* плечом, железом вперёд */
  kf('srRam', [[0, {}], [.2, { ln: -5, hx: -6, hy: 4, tw: -1, ax: -11, ay: 9, wa: 162, bx: 6, by: 3, f1x: 4, f2x: -10, nod: 6 }], [.28, { ln: -6, hx: -7, hy: 4.6, tw: -1, ax: -12, ay: 8, wa: 164, bx: 6, by: 3, f1x: 4, f1y: -3, f2x: -10, nod: 7 }], [.36, { ln: 18, hx: 12, hy: 4.4, tw: 1, hdx: -1, ax: -3, ay: 11, ab: 6, wa: 156, bx: 0, by: 5, f1x: 17, f2x: -9, f2p: -1, nod: 16 }, stab], [.56, { ln: 15, hx: 11, hy: 5, tw: 1, ax: -3, ay: 12, ab: 6, wa: 156, bx: 1, by: 6, f1x: 17, f2x: -8, f2p: -.8, nod: 12 }], [.95, {}]]);
  /* бежит, волоча остриё по плитам, и бьёт снизу */
  const HAUL = { ln: 15, hx: 3, hy: 3, tw: -1, ax: -12, ay: 10.6, ab: 4, wa: 166, bx: 10, by: 4, nod: -7 };
  kf('srHaul', [[0, {}], [.2, { ln: 6, hx: -2, hy: 5, tw: -1, ax: -12, ay: 11, wa: 164, bx: 12, by: 8, f1x: 7, f2x: -8, nod: 3 }], [.5, { ln: 9, hx: -2, hy: 5.8, tw: -1, ax: -12, ay: 11, wa: 165, bx: 13, by: 8, f1x: 8, f2x: -9, nod: 0 }], [.6, HAUL]]);
  kf('srUpper', [[0, HAUL], [.14, { ln: 9, hx: 2, hy: 6.4, tw: -1, ax: -11, ay: 12, wa: 158, bx: 13, by: 6, f1x: 13, f2x: -7, nod: -7 }], [.24, { ln: 9, hx: 2, hy: 7, tw: -1, ax: -11, ay: 12.4, wa: 155, bx: 14, by: 6, f1x: 13, f2x: -8, nod: -8 }], [.33, { ln: -5, hx: 9, hy: .6, tw: 1, hdx: 0, ax: 17, ay: -4, ab: 3, wa: -36, bx: -11, by: 4, f1x: 17, f2x: -6, f2p: -.6, nod: -14 }, whip], [.52, { ln: -11, hx: 7, hy: .4, tw: .8, ax: 13, ay: -11, ab: 4, wa: -98, bx: -11, by: 5, f1x: 15, f2x: -6, f2p: -.5, nod: -15 }], [1.02, { wa: -201 }]]);
  /* раскрытая ладонь: «дай погляжу на сталь» */
  const OPEN = { ln: 3, hx: 3, hy: 2.4, tw: -1, ax: -11, ay: 10, wa: 163, bx: 18.5, by: -3.4, bb: 1, op2: 1, f1x: 9, f2x: -6, nod: -7 };
  kf('srPalm', [[0, {}], [.22, { ln: -3, hx: -2, hy: 2, tw: -.2, ax: -9, ay: 11, wa: 160, bx: 7, by: 2, op2: .2, nod: -2 }], [.36, OPEN], [1.5, { ...OPEN, ln: 3.6, hx: 3.4, hy: 2.8, bx: 18, by: -2.8, nod: -5 }], [1.9, {}]]);

  /* ---------- движения с огнём ---------- */
  kh('srBurn', [[0, {}], [1.3, { hy: 2.6, ay: 8.4, by: 8.8, wa: -28, ln: 3.8 }], [2.6, {}]]);
  /* три взмаха: вдоль пола, снизу вверх и сверху двумя руками */
  kh('srCutA', [[0, { flat: 0 }], [.2, { ln: -3, hx: -3, hy: 3, tw: -1, ax: -12, ay: 4, wa: -166, flat: .5, bx: 13, by: 4, f1x: 6, f2x: -8, nod: -2 }], [.34, { ln: -5, hx: -4, hy: 3.6, tw: -1, ax: -14.4, ay: 3, wa: -172, flat: .85, bx: 14, by: 3, f1x: 6, f1y: -4, f2x: -9, nod: -4 }], [.42, { ...WIDE, wa: -352, flat: .85 }, stab], [.62, { ...WIDE, ln: 8, ax: 11, ay: 1, ab: 5, wa: -388, flat: .7, bx: -12, by: 7, nod: 3 }], [1.05, { wa: -391, flat: 0 }]]);
  kh('srCutB', [[0, { ...WIDE, ln: 8, ax: 11, ay: 1, ab: 5, wa: -28, flat: .7, bx: -12, by: 7, nod: 3 }], [.18, { ln: 9, hx: 2, hy: 5.6, tw: -1, ax: -9, ay: 12, wa: 128, flat: 0, bx: 13, by: 6, f1x: 12, f2x: -7, nod: -5 }], [.28, { ln: 9, hx: 2, hy: 6.2, tw: -1, ax: -10, ay: 12, wa: 142, flat: 0, bx: 14, by: 6, f1x: 12, f1y: -3, f2x: -8, nod: -6 }], [.36, { ln: -4, hx: 9, hy: .8, tw: 1, ax: 17.6, ay: -4, ab: 3, wa: -44, flat: 0, bx: -11, by: 4, f1x: 16, f2x: -6, f2p: -.6, nod: -12 }, whip], [.56, { ln: -9, hx: 7, hy: .4, tw: .9, ax: 13, ay: -11, ab: 4, wa: -108, flat: 0, bx: -11, by: 5, f1x: 15, f2x: -6, f2p: -.5, nod: -13 }], [1, { flat: 0 }]]);
  const HIGH = { ln: -9, hx: -4, hy: 1, tw: -.35, ax: -6.4, ay: -11, ab: 7, wa: -132, two: 1, f1x: 7, f2x: -8, nod: -9 }, LOW = { ...DOWN, wa: 24 };
  kh('srCutC', [[0, { ln: -9, hx: 7, hy: .4, tw: .9, ax: 13, ay: -11, ab: 4, wa: -108, bx: -11, by: 5, f1x: 15, f2x: -6, nod: -13 }], [.22, { ...HIGH, f1y: -4 }], [.4, { ...HIGH, ln: -11, wa: -138, f1y: -6, nod: -12 }], [.48, LOW, whip], [.8, { ...LOW, ln: 15, hy: 7.8, nod: 12 }], [1.25, {}]]);
  /* колесо: кувырок через голову, клинок описывает круг */
  kh('srWheel', [[0, {}], [.24, { ln: 12, hx: -2, hy: 7.4, tw: -.6, ax: -8, ay: 8, wa: -190, two: 0, bx: 10, by: 9, f1x: 8, f2x: -7, nod: 6 }], [.44, { ln: 15, hx: -2, hy: 8.6, tw: -.8, ax: -9, ay: 7, wa: -194, bx: 11, by: 10, f1x: 8, f2x: -8, nod: 4 }], [.62, { ln: 8, hx: 0, hy: 2, tw: 0, ax: 9, ay: -9, wa: -92, two: 1, f1x: 5, f1y: -7, f2x: -3, f2y: -9, nod: 2 }], [.86, { ln: 4, hx: 0, hy: 2, tw: 0, ax: 9, ay: -10, wa: -98, two: 1, f1x: 6, f1y: -6, f2x: -3, f2y: -8, nod: 0 }], [.94, LOW, whip], [1.26, { ...LOW, ln: 15, hy: 8, nod: 12 }], [1.7, {}]]);
  /* ладонью в пол: горн отвечает жерлами */
  kh('srCrown', [[0, {}], [.3, { ln: -4, hx: -3, hy: 2, tw: .2, ax: -8, ay: 9, wa: -206, bx: 8, by: -12, bb: 1, op2: 1, f1x: 6, f2x: -7, nod: -9 }], [.62, { ln: -8, hx: -4, hy: 2.4, tw: .4, ax: -9, ay: 8, wa: -208, bx: 5, by: -14, bb: 1, op2: 1, f1x: 6, f1y: -4, f2x: -8, nod: -14 }], [.71, { ln: 22, hx: 5, hy: 8.4, tw: -1, ax: -11, ay: 2, wa: -196, bx: 13, by: 14, bb: 1, op2: 1, f1x: 14, f2x: -10, f2p: -1, nod: 2 }, stab], [1.3, { ln: 21, hx: 5, hy: 8.8, tw: -1, ax: -11, ay: 3, wa: -198, bx: 13, by: 14.4, bb: 1, op2: 1, f1x: 14, f2x: -10, f2p: -1, nod: 5 }], [1.75, {}]]);
  /* серп у самого пола и серп поверху */
  kh('srReap', [[0, { flat: 0 }], [.24, { ln: 8, hx: -3, hy: 6, tw: -1, ax: -12, ay: 8, wa: 176, flat: .5, bx: 13, by: 8, f1x: 8, f2x: -9, nod: -4 }], [.42, { ln: 9, hx: -4, hy: 7, tw: -1, ax: -13.6, ay: 8, wa: 178, flat: .6, bx: 14, by: 8, f1x: 8, f1y: -2, f2x: -10, nod: -6 }], [.5, { ln: 15, hx: 8, hy: 7.6, tw: 1, ax: 17, ay: 10, ab: 3, wa: 4, flat: .6, bx: -11, by: 6, f1x: 16, f2x: -10, f2p: -.9, nod: -6 }, stab], [.72, { ln: 12, hx: 8, hy: 7, tw: 1, ax: 10, ay: 9, wa: -62, flat: .6, bx: -11, by: 7, f1x: 16, f2x: -9, f2p: -.8, nod: -4 }], [1.15, { flat: 0 }]]);
  kh('srFan', [[0, { ln: 12, hx: 8, hy: 7, tw: 1, ax: 10, ay: 9, wa: -62, bx: -11, by: 7, flat: .5, f1x: 16, f2x: -9, nod: -4 }], [.24, { ln: -5, hx: -2, hy: 2, tw: -1, ax: -11, ay: -7, wa: -166, flat: .5, bx: 13, by: 4, f1x: 8, f2x: -8, nod: -5 }], [.38, { ln: -7, hx: -3, hy: 2, tw: -1, ax: -12.4, ay: -7, wa: -172, flat: .6, bx: 14, by: 4, f1x: 8, f1y: -4, f2x: -9, nod: -6 }], [.46, { ln: 7, hx: 8, hy: 2.4, tw: 1, hdx: 1, ax: 18.4, ay: -2.6, ab: 3, wa: -4, flat: .7, bx: -11, by: 5, f1x: 15, f2x: -7, f2p: -.6, nod: 2 }, stab], [.66, { ln: 6, hx: 8, hy: 3, tw: 1, ax: 9, ay: 5, wa: 60, flat: .6, bx: -11, by: 7, f1x: 15, f2x: -7, f2p: -.5, nod: 4 }], [1.1, { flat: 0 }]]);
  /* прикуривает обломок от бороды */
  const SIP = { ln: 6, hx: -1, hy: 3.6, hdx: 1, hdy: 1, tw: -.3, ax: 13.4, ay: 9, ab: 6, wa: -126, two: 1, f1x: 6, f2x: -6, nod: 15 };
  kh('srLight', [[0, DIM], [.3, { ...SIP, ln: 7, nod: 18 }], [.95, { ...SIP, ax: 13, ay: 7.4, wa: -120, nod: 12 }], [1.05, { ln: -7, hx: 2, hy: .6, tw: .9, ax: 17, ay: -8, ab: 3, wa: -58, bx: -11, by: 4, op2: 1, f1x: 9, f2x: -7, nod: -14 }, whip], [1.3, { ln: -4, hx: 1, hy: 1.4, tw: .7, ax: 16, ay: -5, wa: -46, bx: -10, by: 6, op2: 1, f1x: 8, f2x: -7, nod: -8 }], [1.7, {}]]);
  /* обломком, накоротке */
  kh('srStub', [[0, {}], [.16, { ln: -3, hx: -3, hy: 3, tw: -1, ax: -9, ay: 4, wa: -6, bx: 13, by: 2, f1x: 6, f2x: -8 }], [.26, { ln: -4, hx: -4, hy: 3.4, tw: -1, ax: -10, ay: 4, wa: -4, bx: 14, by: 2, f1x: 6, f1y: -3, f2x: -8 }], [.33, { ln: 12, hx: 9, hy: 4, tw: 1, hdx: 1, ax: 20, ay: 2, ab: 2, wa: 0, bx: -9, by: 5, f1x: 16, f2x: -8, f2p: -.8 }, stab], [.5, { ln: 10, hx: 8, hy: 4, tw: .9, ax: 17, ay: 4, wa: 4, bx: -8, by: 6, f1x: 16, f2x: -8, f2p: -.7 }], [.85, {}]], DIM);
  /* втыкает огонь в пол по самую гарду */
  const PLANT = { ln: 14, hx: 5, hy: 9, tw: .1, ax: 14, ay: 11, ab: 4, wa: 90, two: 1, f1x: 14, f2x: -9, f2p: -1, nod: 13 };
  kh('srPyre', [[0, {}], [.34, { ln: -5, hx: 0, hy: -.6, tw: -.3, ax: -1, ay: -14.4, ab: 6, wa: 52, two: 1, f1x: 6, f2x: -6, nod: -9 }], [.66, { ln: -9, hx: -1, hy: -1.6, tw: -.3, ax: -2, ay: -15.4, ab: 6, wa: 58, two: 1, f1x: 6, f1y: -4, f2x: -7, nod: -12 }], [.74, PLANT, stab], [1.2, { ...PLANT, ln: 15, hy: 9.4 }], [1.6, FISTS]]);
  /* врукопашную */
  kh('srJab', [[0, {}], [.14, { ln: -1, hx: -3, hy: 3.2, tw: -1, ax: -8, ay: 4, bx: 13, by: 0 }], [.24, { ln: -2, hx: -4, hy: 3.6, tw: -1, ax: -10, ay: 4, bx: 13, by: 0, f1y: -3 }], [.31, { ln: 12, hx: 9, hy: 4, tw: 1, hdx: 1, ax: 20.4, ay: -1, ab: 2, bx: 0, by: 4, f1x: 16, f2x: -8, f2p: -.8, nod: 0 }, stab], [.46, { ln: 10, hx: 8, hy: 4, tw: .8, ax: 16, ay: 1, bx: 3, by: 4, f1x: 16, f2x: -8, f2p: -.7 }], [.8, {}]], FISTS);
  kh('srHook', [[0, { ln: 10, hx: 8, hy: 4, tw: .8, ax: 16, ay: 1, bx: 3, by: 4, f1x: 16, f2x: -8 }], [.16, { ln: 3, hx: 5, hy: 4.6, tw: 1, ax: 9, ay: 3, bx: -10, by: 2, bb: -1, f1x: 14, f2x: -7, nod: 2 }], [.24, { ln: 2, hx: 4, hy: 5, tw: 1, ax: 9, ay: 3, bx: -11, by: 1, bb: -1, f1x: 14, f2x: -7, nod: 2 }], [.32, { ln: 9, hx: 11, hy: 3.6, tw: -1, hdx: 1, ax: -3, ay: 6, bx: 20, by: -4, bb: 2, f1x: 17, f2x: -7, f2p: -.7, nod: -4 }, stab], [.5, { ln: 6, hx: 10, hy: 3.6, tw: -1, ax: -2, ay: 6, bx: 12, by: -6, bb: 3, f1x: 17, f2x: -7, f2p: -.6 }], [.9, {}]], FISTS);
  const SMASH = { ln: 21, hx: 7, hy: 8.4, tw: 0, ax: 13.6, ay: 13.6, ab: 3, bx: 15, by: 13, bb: 3, f1x: 15, f2x: -10, f2p: -1, nod: 8 };
  kh('srSmash', [[0, {}], [.3, { ln: -6, hx: -2, hy: 0, tw: -.4, ax: -6, ay: -13, ab: 6, bx: 12, by: -12.4, bb: 4, f1x: 6, f2x: -7, nod: -8 }], [.5, { ln: -9, hx: -3, hy: -.6, tw: -.4, ax: -7, ay: -13.6, ab: 6, bx: 11, by: -13.6, bb: 4, f1x: 6, f1y: -4, f2x: -8, nod: -11 }], [.58, SMASH, stab], [.9, { ...SMASH, hy: 9, nod: 12 }], [1.35, {}]], FISTS);
  /* ---------- жар и лёд ---------- */
  const WHITE = .84, slab = f => !f.snapped && !(hot(f) && f.state !== 'change'), white = f => slab(f) && f.temp >= WHITE, lit = f => !slab(f) && !f.barehand && f.flame > 0 && (f.brand ?? 0) > .5;
  const mid = f => { const r = sagaLordArt.rig(f); return r?.tip && r.hand ? [f.x + f.face * lerp(r.hand[0], r.tip[0], .6), f.y + lerp(r.hand[1], r.tip[1], .6)] : [f.x + f.face * 30, f.y - 30]; };
  const steam = (x, y, n, w = 16) => { for (let i = 0; i < (G.calm ? n >> 1 : n); i++) part(x + rnd(-w, w), y + rnd(-10, 8), rnd(-26, 26), rnd(-70, -14), rnd(.5, 1.3), hex(pick(['#5d5a63', '#8b8790', '#bdb9bd', '#e6e3e0'])), { g: -16, drag: 1.6, floor: false, s: i % 3 ? 2 : 1 }); };
  function heat(f, v) {
    if (!slab(f)) return; const a = f.temp; f.temp = clamp(a + v, 0, 1); if (a >= WHITE || f.temp < WHITE) return;
    f.temp = 1; const [x, y] = mid(f); snd('lightUp', x, .6); snd('flame', x, .9); lamp(x, y, 104, '#ffe6a8', .34); FX.ring(x, y, 38, '#ffe6a8', .3, .5); FX.embers(x, y, 14, 90); lordSpeak(f, 'white');
    if (!G.seen.surtWhite) { G.seen.surtWhite = 1; hint('Белая сталь', 'Отбей белый клинок или пусти по хозяину морозную волну: сталь треснет от холода.', 5); }
  }
  /* закалка: белая полоса от холода чернеет и трещит, кузнец стоит над ней без дела */
  function temper(f) {
    const [x, y] = mid(f); f.temp = .02; f.tempered = (f.tempered || 0) + 1; f.rimeUntil = G.ft + 1.2; f.ache = 'temper'; steam(x, y, 46, 30); iceBurst(x, y, 20, 120); FX.sparks(x, y, -f.face, 16); FX.ring(x, y, 62, '#d6f2ff', .4, .4); lamp(x, y, 110, '#bfe9ff', .4);
    snd('hiss', x, 1.3); snd('iceBrk', x, .9); snd('clang', x, .8); shake(3); freeze(.08); f.reactTo('parried'); f.surge = 0; f.puff = 0; f.lift = 0; f.y = gy(f.x); f.poise -= 24; if (f.poise <= 0) { f.breakGuard(); return true; }
    f.begin('hurt', 2.4); f.cd = .5; lordSpeak(f, 'temper'); return true;
  }
  /* огонь сбит с рукояти: остаётся чёрный обломок, пока Сурт его не прикурит */
  function douse(f) {
    if (slab(f) || !(f.flame > 0)) return false; const [x, y] = mid(f); f.flame = 0; f.outAt = f.duelT; f.rimeUntil = G.ft + .8; steam(x, y, 30, 26); iceBurst(x, y, 12, 90); snd('hiss', x, 1.2); snd('elIce', x, .5); lamp(x, y, 70, '#bfe9ff', .26); lordSpeak(f, 'out');
    if (!G.seen.surtOut) { G.seen.surtOut = 1; hint('Огонь сбит', 'Пока в руке обломок, Сурт достаёт только вплотную. Не дай ему прикурить от бороды.', 4.6); } return true;
  }
  /* остужает: каждый удар клыком, сильный — втрое */
  function chill(f, v) { if (slab(f)) f.temp = Math.max(.04, f.temp - v); }

  /* ---------- огонь по плитам ---------- */
  const COLUMN = new Fire(30, 92, 37), DEADFIRE = new Fire(26, 56, 41, SURTR.COLD); SURTR.fires = [COLUMN, DEADFIRE]; const out = x => x < ARENA.x0 + 8 || x > ARENA.x1 - 8;
  const quench = (q, x, y = 8) => { q.cold = q.t; northR().stopped = (northR().stopped || 0) + 1; steam(x, gy(x) - y, 12, 10); iceBurst(x, gy(x), 9, 66); lamp(x, gy(x) - 8, 46, '#b9e8ff', .26); snd('hiss', x, .6); };
  /* борозда от волочёной полосы: тлеет и гаснет */
  function groove() { const L = northR().things ??= []; return L.find(q => q.tag === 'groove') || duelPut({ tag: 'groove', x: 0, L: [], step(q, dt) { for (const m of q.L) m[1] += dt; if (q.L.length && q.L[0][1] > 2.2) q.L = q.L.filter(m => m[1] < 2.2); return false; },
    front(q, X, Y, w) { for (const [x, t, h, l] of q.L) { const sx = rn(X(x)); if (sx < -8 || sx > w + 8) continue; const k = h * (1 - t / 2.2), y = rn(Y(gy(x))); g.fillStyle = '#150d0f'; g.fillRect(sx, y, l, 2); if (k > .06) { g.fillStyle = css(H[clamp(rn(k * 7), 0, 8)]); g.fillRect(sx, y, l, 1); } } } }); }
  const scar = (x0, x1, h) => { const q = groove(), a = Math.min(x0, x1), b = Math.max(x0, x1); for (let x = a; x < b; x += 6) q.L.push([x, rnd(0, .3), h, 5 + (hash2(rn(x), 3, 5) * 3 | 0)]); };
  /* волна от удара: низкая, её перепрыгивают; встречная волна мороза её съедает */
  function wave(f, x, d, o = {}) {
    const q = duelWave(f, { x, d, v: 212, dmg: 13, far: 330, big: .95, hi: 17, ...o }); q.cool = (q, px) => { if (q.out === undefined && Math.abs(q.x - px) < 22) { q.out = 0; quench(q, q.x); q.cold = undefined; } }; return q;
  }
  /* жерло: плита светится, потом бьёт столб */
  function vent(f, x, wait, o = {}) {
    if (out(x)) return null; const tall = o.tall ?? 1, r = o.w ?? 12;
    return duelPut({ tag: 'vent', x, T: wait, hit: false, up: 0, cold: 0, crown: o.crown, seed: rnd(0, 9), W: f,
      step(q, dt) {
        if (q.cold) return q.t - q.cold > .5; if (q.t < wait) { if (f.dead) return true; if (Math.random() < dt * (14 + 40 * q.t / wait)) part(x + rnd(-r, r), gy(x) - 1, rnd(-9, 9), rnd(-90, -24), rnd(.25, .6), pick(C.ember), { g: -24, drag: 1.2 }); return false; }
        if (!q.up) { q.up = 1; snd('elFire', x, .5); shake(.9); FX.embers(x, gy(x) - 8, 9, 110); FX.stone(x, gy(x) - 2, 3, 80); }
        if (!q.hit && q.t < wait + .3 && duelIn(x, r, -4, 76 * tall)) { const c = duelBurn(f, 'fire', { x: x - Math.sign(P.x - x || f.face) * 3, dmg: o.dmg ?? 19, stam: 32, push: 70, unblock: true }); if (c !== 'none') q.hit = true; } return q.t > wait + .66;
      },
      threat: q => !q.cold && q.t < wait + .08 && wait - q.t < .2 && Math.abs(P.x - x) < r + 9 ? { key: 'v', how: 'roll', dir: Math.sign(P.x - x) || 1 } : null,
      cool(q, px, d) { if (q.cold || q.up || Math.abs(px - x) > r + 10) return; quench(q, x); const c = q.crown; if (c && ++c.n === 2 && f.action === 'crown' && ['attack', 'recover', 'move'].includes(f.state)) { f.ache = 'palm'; f.surge = 0; f.puff = 0; f.begin('hurt', 1.9); f.cd = .4; f.rimeUntil = G.ft + .9; lordSpeak(f, 'quench'); snd('iceBrk', f.x, .8); FX.ring(f.x + f.face * 24, gy(f.x) - 6, 30, '#b9f1ff', .3); } },
      front(q, X, Y) {
        const sx = rn(X(x)), sy = rn(Y(gy(x))); if (sx < -60 || sx > V.w + 60) return; const u = clamp(q.t / wait, 0, 1);
        if (q.cold) { const k = 1 - unit((q.t - q.cold) / .5); g.fillStyle = '#23465a'; g.fillRect(sx - r, sy, r * 2, 2); DEADFIRE.put(sx, sy + 2, q.seed, .5 * k); return; }
        /* щель раскрывается от середины, края светлеют к извержению */
        const o2 = q.up ? 1 - unit((q.t - wait - .36) / .3) : 1, l = rn(r * easeOut(u)); g.globalAlpha = o2; g.fillStyle = '#1a0b0a'; g.fillRect(sx - l - 1, sy - 1, l * 2 + 3, 4); for (let i = -l; i <= l; i++) { const e = 1 - Math.abs(i) / (r + 1), n = hash2(i, rn(x), 9), v = clamp(u * 1.1 * e + .22 * n + (q.up ? .3 : 0) + .08 * sin(G.ft * 17 + i), .12, .99); g.fillStyle = css(H[Math.floor(v * 8)]); g.fillRect(sx + i, sy + (n > .6 ? 0 : 1) - (v > .6 ? 1 : 0), 1, v > .6 ? 3 : 2); } g.globalAlpha = 1;
        if (!q.up) { fireSm.put(sx, sy + 2, q.seed, .12 + .3 * u * u); return; }
        const a = q.t - wait, k = (a < .09 ? easeOut(a / .09) : 1 - .9 * smooth(unit((a - .34) / .3))) * tall; if (k > .06) { COLUMN.put(sx - 5, sy + 3, q.seed + .4, k * .74); COLUMN.put(sx + 5, sy + 3, q.seed + .9, k * .8); COLUMN.put(sx, sy + 3, q.seed, k); }
      },
      glow(q, SX, SY) { if (q.cold) return; const u = clamp(q.t / wait, 0, 1), a = q.up ? 1 - unit((q.t - wait - .3) / .34) : .5 * u; glowAt(g, SX(x), SY(gy(x) - (q.up ? 30 : 4)), q.up ? 66 : 30, '255,140,48', .5 * a); } });
  }
  /* плита лопается от белого клинка: жерла бегут прочь одно за другим */
  const rift = (f, x, n = 3) => { scar(x, x + f.face * 46 * n, 1); for (let i = 0; i < n; i++) vent(f, x + f.face * (24 + 48 * i), .36 + .13 * i); };
  /* серп огня сорвался с клинка. Низкий перепрыгивают, высокий летит в грудь, стоячий от плеча до пят */
  const MOON = new Buf(112, 86); let moonCv = null;
  function crest(f, x, d, how, o = {}) {
    const [lo, hi, y, rx, ry] = how === 'low' ? [-3, 15, 8, 20, 5] : how === 'high' ? [21, 62, 38, 20, 6] : [2, 52, 27, 12, 23];
    return duelPut({ tag: 'crest', x, d, v: o.v ?? 246, how, hit: false, end: 0, cold: 0, seed: rn(rnd(0, 90)),
      step(q, dt) {
        if (q.end) return q.t - q.end > .24; q.x += d * q.v * dt; if (q.x < ARENA.x0 - 20 || q.x > ARENA.x1 + 20) q.end = q.t; if (Math.random() < dt * 30) part(q.x - d * rnd(4, 20), gy(q.x) - y + rnd(-ry, ry), -d * rnd(10, 50), rnd(-40, 4), rnd(.2, .5), pick(C.ember), { g: -18, drag: 1.8 });
        if (!q.hit && q.t > .05 && duelIn(q.x, 11, lo, hi)) { const r = duelBurn(f, 'fire', { x: q.x - d * 14, dmg: o.dmg ?? 17, stam: 34, push: 90, unblock: false, low: how === 'low' }); if (r !== 'none') { q.hit = true; if (r !== 'dodge') { q.end = q.t; FX.embers(q.x, gy(q.x) - y, 16, 120); snd('elFire', q.x, .4); } } } return false;
      },
      threat: q => !q.end && !q.hit && (P.x - q.x) * d > -4 && (P.x - q.x) * d < q.v * .19 + 14 ? { key: 'm', how: how === 'low' ? 'jump' : 'roll', dir: -d } : null,
      cool(q, px) { if (q.end || how === 'high' || Math.abs(q.x - px) > 22) return; q.end = q.t; quench(q, q.x, y); },
      front(q, X, Y) {
        const sx = rn(X(q.x)), sy = rn(Y(gy(q.x))) - y, k = smooth(q.t / .1) * (q.end ? 1 - unit((q.t - q.end) / .24) : 1); if (sx < -60 || sx > V.w + 60 || k < .05) return; const cx = 66, cy = 46, t = G.ft; SURTR.open(cx, cy + 14);
        for (let i = -8; i <= 8; i++) { const a = i / 8 * 1.5, e = cos(a * .96), px = cx + rx * (cos(a) - .55), py = cy + ry * sin(a); SURTR.lick(px, py, PI - a * (ry > 9 ? .5 : .16), (5 + 15 * e) * k, (1.4 + 3.1 * e) * k, { t, s: q.seed + i, wind: [-1, -.25], bend: .7, sway: .8, heat: 1.02, life: .34, whole: Math.abs(i) < 4 }); SURTR.lick(px + 2.4, py, 0, 1.4, (1 + 2.3 * e) * k, { t, s: i, sway: 0, heat: 1.2, whole: true }); }
        MOON.clear(); SURTR.pour(MOON, q.cold ? SURTR.COLD : SURTR.FIRE); moonCv = MOON.canvas(moonCv); g.save(); g.translate(sx, sy); g.scale(d, 1); g.drawImage(moonCv, -cx, -cy); g.restore();
      },
      glow(q, SX, SY) { const k = q.end ? 1 - unit((q.t - q.end) / .24) : 1; glowAt(g, SX(q.x), SY(gy(q.x) - y), 46, '255,150,56', .5 * k); } });
  }
  /* эхо взмаха: огонь висит там, где прошёл клинок, и догорает вторым ударом */
  const ARCS = { flat: [20, 30, 76, 12, -.35, 3.5, 8, 48], rise: [14, 34, 74, 70, 1.15, -1.75, -3, 92], fall: [14, 34, 74, 70, -1.9, .72, -3, 92] }, AIRB = new Buf(208, 168); let airCv = null;
  function echo(f, kind, wait = .6, dmg = 14) {
    const d = f.face, x0 = f.x, [ox, oy, rx, ry, a0, a1, lo, hi] = ARCS[kind], c = x0 + d * 56, seed = rn(rnd(0, 90));
    return duelPut({ tag: 'echo', x: c, T: wait, kind, up: 0, hit: false, cold: 0,
      step(q, dt) {
        if (q.cold) return q.t - q.cold > .4; if (f.dead && !q.up) return true; if (Math.random() < dt * 26) { const a = lerp(a0, a1, Math.random()); part(x0 + d * (ox + cos(a) * rx), gy(x0) - oy + sin(a) * ry, rnd(-6, 6), rnd(-26, -6), rnd(.3, .6), pick(C.ember), { g: -14, drag: 1.4, floor: false }); }
        if (q.t >= wait && !q.up) { q.up = 1; snd('elFire', c, .45); shake(.7); for (let i = 0; i < 14; i++) { const a = lerp(a0, a1, i / 13); part(x0 + d * (ox + cos(a) * rx), gy(x0) - oy + sin(a) * ry, rnd(-40, 40), rnd(-90, -10), rnd(.3, .7), pick(C.ember), { g: -20, drag: 1.6, glow: 1 }); } }
        if (q.up && !q.hit && q.t < wait + .14 && duelIn(c, 42, lo, hi)) { const r = duelBurn(f, 'fire', { x: x0, dmg, stam: 26, push: 50, unblock: false }); if (r !== 'none') q.hit = true; } return q.t > wait + .4;
      },
      threat: q => !q.cold && !q.hit && q.t < wait + .1 && wait - q.t < .17 && Math.abs(P.x - c) < 50 ? { key: 'e', how: 'roll', dir: Math.sign(P.x - c) || d } : null,
      cool(q, px) { if (q.cold || q.up || Math.abs(px - c) > 50) return; quench(q, px, 20); },
      front(q, X, Y) {
        const sx = rn(X(x0)), sy = rn(Y(gy(x0))) - oy; if (sx < -150 || sx > V.w + 150) return; const a = q.t - wait, grow = q.cold ? .5 * (1 - unit((q.t - q.cold) / .4)) : a < 0 ? .1 + .1 * smooth(q.t / wait) + .1 * step(.66, 1, q.t / wait) : a < .07 ? lerp(.3, 1, a / .07) : 1 - unit((a - .12) / .28); if (grow < .03) return;
        const cx = 90, cy = 92, t = G.ft, n = kind === 'flat' ? 15 : 17; SURTR.open(cx + (kind === 'flat' ? 20 : 30), cy + 8);
        for (let i = 0; i < n; i++) { const u = i / (n - 1), b = lerp(a0, a1, u), px = cx + ox + cos(b) * rx, py = cy + sin(b) * ry, e = sin(PI * (.1 + .8 * u)), nx = cos(b), ny = sin(b) * (kind === 'flat' ? .3 : 1); SURTR.lick(px, py, Math.atan2(ny - .7, nx * .6), (4 + 20 * grow) * e, (.9 + 4.2 * grow) * e, { t, s: seed + i, wind: [0, -1], bend: .9, sway: .8, heat: a < 0 ? .72 + .4 * step(.6, 1, q.t / wait) : 1.06, life: .36, whole: i % 3 > 0 }); }
        AIRB.clear(); SURTR.pour(AIRB, q.cold ? SURTR.COLD : SURTR.FIRE); airCv = AIRB.canvas(airCv); g.save(); g.translate(sx, sy); g.scale(d, 1); g.drawImage(airCv, -cx, -cy); g.restore();
      },
      glow(q, SX, SY) { const a = q.t - wait, k = q.cold ? 0 : a < 0 ? .16 + .16 * q.t / wait : .6 * (1 - unit(a / .36)); glowAt(g, SX(c), SY(gy(c) - 30), 74, '255,150,56', k); } });
  }
  /* язык пламени на плите: жжётся, пока не догорит или пока его не погасит волна */
  const tongue = (f, x, life) => { const q = duelFlame(f, { x, dmg: 8, life, big: .8 }); q.cool = (q, px) => { if (Math.abs(px - x) < 16 && !q.gone) { q.gone = true; quench({}, x); } }; return q; };
  /* капли металла с клинка: летят дугой и горят на полу */
  function drops(f, n) {
    const x0 = f.x + f.face * 40, y0 = gy(f.x) - 54; for (let i = 0; i < n; i++) { const x1 = clamp(f.x + f.face * (86 + i * 44 + rnd(-8, 8)), ARENA.x0 + 10, ARENA.x1 - 10), TT = .5 + i * .09;
      duelPut({ tag: 'drop', x: x0, step(q, dt) { const u = q.t / TT; q.x = lerp(x0, x1, u); q.y = lerp(y0, gy(x1), u) - 130 * u * (1 - u); if (Math.random() < dt * 40) part(q.x, q.y, rnd(-8, 8), rnd(-6, 20), .35, pick(C.ember), { g: 60 }); if (u < 1) return false; snd('sizzle', x1, .3); FX.embers(x1, gy(x1) - 3, 6, 60); tongue(f, x1, 1.7); return true; },
        front(q, X, Y) { if (q.y === undefined) return; const sx = rn(X(q.x)), sy = rn(Y(q.y)); g.fillStyle = '#b33a12'; g.fillRect(sx - 2, sy - 2, 5, 5); g.fillStyle = '#ffbd52'; g.fillRect(sx - 1, sy - 2, 3, 4); g.fillStyle = '#fffae0'; g.fillRect(sx, sy - 1, 1, 2); }, glow(q, SX, SY) { if (q.y !== undefined) glowAt(g, SX(q.x), SY(q.y), 20, '255,170,70', .5); } }); }
  }

  /* ---------- свои состояния: движения ---------- */
  /* встаёт от ковки: ручник за пояс, полосу перед глаза — вдоль неё смотрит на рыцаря — и за плечо */
  const SIGHT = { ln: -2, hx: 0, hy: .6, tw: -.5, ax: 15.4, ay: -3.2, ab: 4, wa: -6, bx: 17, by: 1, bb: 3, op2: 0, two: 0, f1x: 7, f2x: -7, nod: -2 };
  kf('srWake', [[0, FORGE], [.3, { ...FORGE, ln: 8, hy: 4.4, ax: -7, ay: 10, wa: 120, nod: 7 }], [.52, { ...FORGE, ln: 7, hy: 4, ax: 2, ay: 9, wa: 4, nod: 5, kn: 4 }], [.84, { ...SIGHT, kn: 0 }], [1.16, { ...SIGHT, ln: -3, wa: -9, kn: 0, nod: -4 }], [1.55, { wa: -201, kn: 0 }]]);
  /* разбивает полосу: над головой двумя руками — и о плиты */
  const HOIST = { ln: -12, hx: -3, hy: -1, tw: -.3, ax: 1, ay: -16, ab: 6, wa: -112, two: 1, f1x: 8, f2x: -9, nod: -16 };
  const STOOP = { ...DOWN, ln: 20, wa: 26, nod: 16 };
  kf('srBreak', [[0, { wa: -201, ln: -6, nod: -4 }], [.24, { ln: -4, hx: -4, hy: 4, ax: -9, ay: 4, wa: -196, bx: -2, by: 6, two: .5, f1x: 6, f2x: -8, nod: 6 }], [.5, HOIST], [.66, { ...HOIST, ln: -14, ay: -17, wa: -118, f1y: -4, nod: -19 }], [.73, { ...STOOP, wa: 22 }, whip], [1.1, { ...STOOP, ln: 22, hy: 7.8, ax: 15, ay: 10, two: 0, bx: 6, by: 15, op2: 1 }], [1.34, { ...BURN, ln: 9, hy: 5, tw: -.6, ax: 2, ay: 9, wa: -8, bx: -4, by: 9, nod: 14, f1x: 11, f2x: -9 }], [1.46, { ...BURN, ln: -10, hx: 2, hy: -1, tw: .8, ax: 13, ay: -16, ab: 4, wa: -78, bx: -12, by: 2, op2: 1, f1x: 10, f2x: -9, nod: -20 }, whip], [1.84, { ...BURN, ln: -8, hx: 2, hy: -.4, tw: .8, ax: 13, ay: -15, ab: 4, wa: -80, bx: -12, by: 3, op2: 1, f1x: 10, f2x: -9, nod: -17 }], [2.15, BURN]]);
  /* полосу под струю лавы, ладонью заслоняет лицо */
  const SOAK = { ln: -5, hx: -2, hy: 1.4, tw: -.2, ax: 2, ay: -14.6, ab: 6, wa: -27, bx: 15, by: -2, bb: 2, op2: 1, f1x: 9, f2x: -8, nod: -5 };
  /* держит чужой клинок в кулаке, тянет к себе — и лбом */
  kf('srCatch', [[0, { ...OPEN, op2: 0 }], [.16, { ...OPEN, op2: 0, ln: 0, hx: 1, hy: 3, bx: 14, by: -2, nod: 0 }], [.36, { ...OPEN, op2: 0, ln: -9, hx: -3, hy: 2, tw: .1, bx: 7, by: 1, nod: -17, f1x: 11 }], [.44, { ...OPEN, op2: 0, ln: 21, hx: 9, hy: 4, tw: .2, bx: 8, by: 4, nod: 17, hdx: 3, f1x: 16, f2x: -8, f2p: -.7 }, stab], [.66, { ...OPEN, op2: 1, ln: 14, hx: 7, hy: 3.4, bx: 13, by: 2, nod: 10, f1x: 15, f2x: -8, f2p: -.5 }], [1, {}]]);
  /* ладонь прихватило морозом: трясёт рукой */
  const NUMB = { ln: 7, hx: -3, hy: 3, tw: -.9, ax: -9, ay: 11, wa: 160, bx: 11, by: 3, bb: 5, op2: 1, f1x: 6, f2x: -9, nod: 16 };
  /* полоса почернела: подносит к глазам, стучит костяшками */
  const LOOKS = { ln: 3, hx: -1, hy: 2, tw: .5, ax: 9, ay: 2.4, ab: 7, wa: -52, two: 0, bx: 14.4, by: -5, bb: 5, op2: 0, f1x: 6, f2x: -7, nod: 2 };
  /* на колене, опирается на полосу; без неё — кулаком в пол */
  const LEAN = { ln: 15, hx: -2, hy: 9, kn: 5, tw: -.2, ax: 13, ay: -4, ab: 3, wa: 40, two: 0, bx: 7, by: 10, bb: 4, op2: .4, f1x: 9, f2x: -11, f2p: -.9, nod: 23 };
  const PROP = { ...LEAN, ln: 21, tw: .1, ax: 6, ay: 12, wa: 58, bx: 15, by: 13.4, op2: 0 };
  /* остался стоять на колене: руки на рукояти, голова поднята */
  const STONE = { ln: 7, hx: -1, hy: 9.4, hdx: .4, hdy: .4, kn: 5, sy: .6, tw: .1, ax: 13, ay: 4, ab: 4, wa: 88, two: 1, bx: 12, by: 2, bb: 3, op2: 0, f1x: 10, f2x: -11, f2p: -.9, nod: 2, jaw: 0, lid: 0 };
  /* тянет огонь из плит */
  const PULL = { ln: -9, hx: 1, hy: 1, tw: .2, ax: 13, ay: -11, ab: 5, wa: 84, two: 1, f1x: 9, f2x: -7, nod: -12 };

  /* отскок: присел, оттолкнулся, сел на согнутых */
  const CROUCH = { ln: 13, hx: 3, hy: 6.4, nod: -3, f1x: 9, f2x: -7 }, ALOFT = { ln: 17, hx: -3, hy: 1, nod: -9, f1x: 15, f1y: -7, f1p: -.5, f2x: -4, f2y: -10, f2p: .5 }, SETTLE = { ln: 15, hx: 1, hy: 7.4, nod: -2, f1x: 13, f2x: -9 };

  /* ---------- рисунок ---------- */
  /* раскрытая ладонь пальцами вверх: трещины сходятся к жару посередине */
  const PALM = () => made('surtPalm', () => {
    const k = SURTR.BAS, c = { b: k[2], c: k[3], d: k[4], e: k[5], r: H[2], o: H[4], y: H[6], w: H[8] }, b = new Buf(19, 19);
    ['.......ce.........', '...c...ce..ce.....', '...ce..de..ce.....', '...ce..de..de..c..', '...cde.de.cde.ce..', '....de.de.cd..ce..', '....cdddeddd.cde..', '.c...cddddddddd...', '.ce..cddrdrdddc...', '..cddcdrdddrddc...', '...cdddddoddrdb...', '....cddroyorddb...', '.....bcdoywyodb...', '......bddoyodb....', '.......bcddcb.....', '........bccb......'].forEach((q, y) => [...q].forEach((z, x) => { if (c[z] !== undefined) b.set(x, y + 1, c[z]); })); return b.outline(EDGE).canvas();
  });
  /* ковка в уме у рисунка: u — где сейчас молот, 1 — занесён, 0 — на полосе */
  const maul = (p, u, k) => { const q = {}; for (const n in FORGE) q[n] = lerp(FORGE[n], LIFT[n], u); blend(p, q, k); p.arm9 = WEAPON.surtmaul; p.stepping = false; p.wback = u > .5 && k > .9; };
  const beat = q => q < .56 ? smooth(q / .56) : q < .62 ? 1 - (q - .56) / .06 : .16 * sin((q - .62) / .38 * PI) * (q < .8 ? 1 : .6);
  const STEP = 1.5, NAP = t => (t / STEP) % 1; /* один удар во сне */
  const BLOWS = [.84, 1.46, 2.08]; /* удары ковки в бою */
  /* в замахе из-за головы рука и клинок позади него: лицо всегда видно */
  const RAISED = { srChop: [.36, .66], srCutC: [.1, .44], srPyre: [.16, .7], srSmash: [.14, .54], srWheel: [.58, .9] };
  const TORSO = ['hx', 'hy', 'ln', 'sy', 'hdx', 'hdy', 'ax', 'ay', 'ab', 'wa', 'two', 'tw', 'nod', 'bx', 'by', 'bb', 'op2', 'kn'];
  const put = (p, q) => { for (const n in q) if (typeof q[n] === 'number') p[n] = q[n]; };
  /* во второй половине стоек три: с огнём, с обломком и с пустыми руками; между ними он перетекает */
  function stance(e, r, p, t, dt, still) {
    const w = r.fs ??= [0, 0], v = 1 - Math.exp(-10 * dt); w[0] = lerp(w[0], e.barehand || e.flame > 0 ? 0 : 1, v); w[1] = lerp(w[1], e.barehand ? 1 : 0, v);
    const q = sample('srBurn', t % 2.6); for (const n of TORSO) p[n] = lerp(lerp(q[n] ?? 0, DIM[n] ?? 0, w[0]), FISTS[n] ?? 0, w[1]); if (still) { p.f1x = lerp(6.4, 7, w[1]); p.f2x = lerp(-6, -7, w[1]); }
    const b = sin(t * 2.6); p.hy += .5 * b * w[1]; p.ay += .7 * sin(t * 5.2) * w[1]; p.by += .7 * sin(t * 5.2 + 1.6) * w[1];
  }
  function act(e, r, s, p, t, dt) {
    const u = s.u, a = r.a, L = a.L, st = e.state, T = e.t || 0;
    if (st === 'sleep') { L.off = 'surtoff'; maul(p, beat(NAP(t)), 1); p.face = 'keen,0,1'; return; }
    if (st === 'wake') { const q = Math.min(1.55, T * 1.55 / (e.dur || 1.55)); put(p, sample('srWake', q)); p.stepping = false; if (q < .5) { L.off = 'surtoff'; if (q < .34) p.arm9 = WEAPON.surtmaul; else p.bare = true; } p.face = q < .6 ? 'keen,0,1' : 'keen,1,0'; return; }
    if (st === 'forge') {
      const i = BLOWS.findIndex(z => T < z + .05), q = i < 0 ? 0 : i ? unit((T - BLOWS[i - 1] - .05) / (BLOWS[i] - BLOWS[i - 1])) : unit((T - .22) / (BLOWS[0] - .17)), up = i < 0 ? .1 : q < .8 ? smooth(q / .8) * 1 : 1 - unit((q - .8) / .12), down = step(0, .3, T);
      if (T < 2.24) { L.off = 'surtoff'; maul(p, up, down); if (T < .16) p.bare = true; } else put(p, sample('srWake', lerp(.3, 1.3, unit((T - 2.24) / (e.dur - 2.24))))); if (T > 2.24 && T < 2.38) { L.off = 'surtoff'; p.bare = true; } p.stepping = false; p.face = 'keen,0,1'; return;
    }
    if (st === 'seek') { p.nod -= 7; p.face = 'keen,1,1'; return; }
    if (st === 'soak') { { const k = step(0, .24, T) * (1 - step(e.dur - .2, e.dur, T)); blend(p, SOAK, k); p.wback = k > .5; } const j = sin(t * 47) * step(.3, .5, T) * .5; p.ax += j; p.ay += j * .6; p.face = 'grim,1,1'; return; }
    if (st === 'haul') { blend(p, { ln: 15, hx: 3, tw: -1, ax: -12, ay: 10.6, ab: 4, wa: 166, bx: 10, by: 4, nod: -7 }, 1); p.face = 'mad,1,0'; return; }
    if (st === 'hop') { p.stepping = false; blend(p, CROUCH, env(T, 0, .07, .1, .17)); blend(p, ALOFT, env(T, .09, .17, .32, .42)); blend(p, SETTLE, env(T, .34, .42, .46, e.dur)); p.face = 'keen,1,0'; return; }
    if (st === 'caught') { put(p, sample('srCatch', T)); p.stepping = false; p.face = T < .36 ? 'glad,1,0' : 'mad,1,0'; return; }
    if (st === 'change') { const q = T; put(p, sample('srBreak', Math.min(q, 2.15))); p.stepping = false; p.wback = q > .36 && q < .69 || q > 1.42 && q < 1.98; p.face = q < .74 ? 'fury,1,1' : q < 1.3 ? 'mad,0,1' : 'fury,1,1'; p.jaw = Math.max(env(q, .42, .5, .64, .7), env(q, 1.36, 1.44, 1.8, 2)); if (q > .7 && q < .86) p.smear = { floor: a.oy + 1, life: .1, c: 'surthot' }; return; }
    if (st === 'draw') { if (e.hauling) { blend(p, q0(PLANT), 1); blend(p, PULL, step(.3, .46, e.hauling)); p.bare = e.hauling < .3; p.stepping = false; p.face = 'grim,1,1'; } else { p.nod -= 4; p.face = 'keen,1,1'; } return; }
    if (st === 'hurt') {
      const k = env(u, 0, .08, .86, 1);
      if (e.ache === 'temper') {
        const c = step(.3, .62, T) * (1 - step(e.dur - .34, e.dur, T)), kn = env(T, .98, 1.06, 1.1, 1.2) + env(T, 1.3, 1.38, 1.42, 1.52); p.nod += 21 * sin(PI * u) * c; p.ln += 5 * sin(PI * u) * c; p.jaw = .3 * env(T, 0, .1, .3, .6);
        blend(p, LOOKS, c); p.bx -= 2.4 * kn; p.by += 1.4 * kn; const no = step(1.66, 1.8, T) * (1 - step(2.1, 2.3, T)); p.nod += 7 * sin((T - 1.66) * 17) * no; p.face = T < .5 ? 'wow,1,0' : T < 1.6 ? 'doubt,1,0' : 'sad,1,1'; p.stepping = false;
      } else if (e.ache === 'palm') { const c = k; p.nod += 21 * sin(PI * u) * c; p.ln += 5 * sin(PI * u) * c; blend(p, hot(e) ? { ...NUMB, ax: p.ax, ay: p.ay, wa: p.wa, tw: -.4 } : NUMB, c); p.by += 2.4 * sin(t * 30) * c * (1 - step(.5, .9, u)); p.bx += 1.4 * sin(t * 30 + 1) * c; p.face = u < .3 ? 'pain,1,0' : 'sad,1,0'; p.stepping = false; }
      return;
    }
    if (st === 'kneel') {
      const k = step(0, .12, u) * (1 - step(.84, 1, u)), b = sin(t * 3.1); blend(p, e.barehand || !slab(e) ? PROP : LEAN, k); p.ln += b * 1.2 * k; p.nod += b * 2 * k; p.lid = Math.min(p.lid, 1 - .55 * k * step(.14, .3, u)); p.face = u < .18 ? 'pain,1,0' : 'tired,1,0'; p.stepping = false;
    }
    if (s.die) {
      const k = step(.3, .95, T), c = step(0, .1, T) * (1 - step(.3, .6, T)); a.dis = 0; put(p, hot(e) ? BURN : S0); p.f1x = 6.4; p.f2x = -6; p.lid = 1; p.jaw = .5 * env(T, 0, .06, .3, .6);
      blend(p, { ln: -13, hx: -5, hy: 2, nod: 17, ax: 6, ay: 1, wa: -60, bx: -9, by: 3, two: 0 }, c); blend(p, STONE, k); { const look = step(1.05, 1.5, T); p.nod = lerp(p.nod + 24 * k * (1 - look), STONE.nod - 6 * look, look); p.lid = 1 - .6 * k * (1 - look) * step(.5, .8, T); } p.nod += 7 * step(3, 3.9, T); p.ln += 2 * step(3, 3.9, T);
      if (e.ashen > .9) { p.lid = 1; p.nod = STONE.nod + 1; p.ln = STONE.ln + 2; } p.stepping = false; p.face = T < .5 ? 'pain,1,0' : T < 1.2 ? 'tired,0,1' : 'glad,1,0'; p.bare = false;
    }
  }
  const q0 = q => { const o = {}; for (const n of TORSO) if (q[n] !== undefined) o[n] = q[n]; return o; };
  const POISED = new Set(['sleep', 'wake', 'forge', 'caught', 'change', 'die']);
  lords.surt = {
    look: 'surtr', idle: 'srIdle', glow: '#ff8a34', size: [248, 224, 120, 164], lamp: false, swing: ['srIdle', .5, .6, .9],
    pose(e, r, s, p) {
      const a = r.a, L = a.L, t = r.time, dt = r.dt || 1 / 60; a.sift ||= b => SURTR.rim(b, SURTR.lamps([a.ox, a.oy]));
      const two = hot(e), chilled = clamp(((e.rimeUntil || 0) - G.ft) / .3, 0, 1); L.off = undefined; p.oa ??= 0; p.kn ??= 0; p.bare = false;
      if (two && !s.going && !POISED.has(e.state) && !slab(e)) stance(e, r, p, t, dt, Math.abs(a.vx) < 4);
      const R = s.going && RAISED[s.anim]; p.wback = !!R && s.t >= R[0] && s.t < R[1];
      act(e, r, s, p, t, dt); pace(e, r, s, p, t);
      if (two && !slab(e) && e.barehand && !(e.state === 'draw' && e.hauling > .3)) p.bare = true;
      const w = ((p.wa - (r.wa0 ?? p.wa)) % 360 + 540) % 360 - 180; r.wa0 = p.wa; r.whirl = lerp(r.whirl || 0, clamp(w / dt / 1100, -1, 1), 1 - Math.exp(-26 * dt));
      Object.assign(N, { t, temp: e.temp ?? .3, body: .46 + (two ? .4 : 0) + s.light * .2, rage: (two ? .7 : .1) + s.light * (two ? .5 : .25) + (e.stoke || 0), fire: slab(e) ? 0 : (e.brand ?? 0) > .04 ? e.brand : -1, cold: chilled, out: e.ashen || 0, whirl: r.whirl, vx: e.vx || 0 });
      if (N.out > 0) { N.body *= 1 - N.out; N.rage *= 1 - N.out; } if (s.hurt && !chilled) N.rage *= .5; if (e.barehand) N.body = .96; if (L.off) WEAPON.surtoff.b = stageOf(N.temp);
      if (p.smear) { if (e.action === 'palm' || e.action === 'relight' || e.action === 'crown' || e.action === 'pyre' && s.u > .4 || p.bare) p.smear = null; else { p.smear.c = N.fire > .04 ? 'surtfire' : N.fire < 0 ? 'surtslab' : N.temp > .55 ? 'surthot' : 'surtslab'; if (N.fire > .04) p.smear.from = .3; } }
      L.head = N.out > .5 ? 'surtrD' : N.cold > .55 ? 'surtrC' : 'surtr';
    },
    front(e, r, s) {
      foalFront(e); if (!r.head) return; const t = r.time, F = r.face, w = .9 + .1 * sin(t * 13) + .05 * sin(t * 29), hair = 1 - N.out, cold = N.cold > .55;
      if (hair > .05) addLight(e.x + F * (r.head[0] - 2), e.y + r.head[1] - 16, 92 + 24 * N.rage, cold ? '#8fdcf2' : '#ffa552', .6 * hair * w, .24);
      const off = r.a.L.off, h = r.a.lastP?.bare && !off ? 0 : N.fire > .04 ? N.fire : N.fire < 0 ? 0 : Math.max(0, N.temp - .2), a = off ? r.off : r.hand, z = off ? r.a.tip2 && [r.a.tip2[0] - r.a.rx, r.a.tip2[1] - r.a.ry] : r.tip;
      if (h > .05 && a && z) for (const u of [.35, .85]) addLight(e.x + F * lerp(a[0], z[0], u), e.y + lerp(a[1], z[1], u), 60 + 28 * h, N.temp > .8 || N.fire > .04 ? '#ffb765' : '#f0601e', .8 * h * w, .22);
      /* струя ломается о клинок: бугор, ручейки по грани и тяжёлые капли до самых плит */
      if (e.flow > .05 && r.tip && r.hand) {
        const k = e.flow, lx = (e.dip - e.x) * F, at = x => lerp(r.hand[1], r.tip[1], clamp((x - r.hand[0]) / ((r.tip[0] - r.hand[0]) || 1), 0, 1)), c = ['#7d2514', '#d65a1c', '#ffc25e', '#fff0c4'];
        for (let i = -9; i <= 9; i++) { const a = 1 - (i / 9.6) ** 2, y = at(lx + i) - 2, h = Math.max(1, rn(a * (4 + 1.6 * sin(t * 11 + i)) * k)); dot(lx + i, y - h, c[1], 1, h + 1); if (a > .4) dot(lx + i, y - h, c[2], 1, Math.max(1, h - 2)); if (a > .8) dot(lx + i, y - h, c[3], 1, 1); }
        for (let i = 0; i < 5; i++) { const x = lx + [-11, -6, 1, 8, 13][i], y0 = at(x) + 3, q = (t * (.9 + .17 * i) + i * .37) % 1, y = lerp(y0, 0, q * q), l = rn((3 + 9 * q) * k); dot(x, y - l, c[1], i % 2 ? 1 : 2, l); dot(x, y, c[2], 2, 2); if (q > .9) { dot(x - 3, -2, c[1], 2, 1); dot(x + 4, -2, c[1], 2, 1); } }
      }
      /* раскалённые кулаки и раскрытая ладонь светятся сами */
      const palm = e.action === 'palm' && s.going ? env(s.w ? s.u * .4 : s.hit ? .4 + s.u : 2, .2, .4, 1.3, 1.5) : 0, crown = e.action === 'crown' && (s.w || s.hit) ? s.w ? step(.2, .8, s.u) : 1 - s.u : 0;
      if (e.barehand && !N.out) { for (const q of [r.hand, r.off]) if (q) { orb(q[0], q[1], 10 + sin(t * 17), '#ff8a30', .7); dot(q[0], q[1], '#ffe7a8', 2, 2); addLight(e.x + F * q[0], e.y + q[1], 46, '#ff9a48', .6 * w, .2); } }
      else if ((palm || crown) && r.off) { const k = Math.max(palm, crown), q = r.off; orb(q[0] + 1, q[1] - 3, 13 + 8 * k, cold ? '#8fe0f4' : '#ffae52', .8 * k); if (k > .35 && !(s.hit && crown)) g.drawImage(PALM(), rn(q[0]) - 9, rn(q[1]) - 15); orb(q[0] + 1, q[1] - 3, 4 + sin(t * 11), cold ? '#d8f6ff' : '#ffd890', .4 * k); addLight(e.x + F * q[0], e.y + q[1], 54, '#ffb060', .7 * k, .24); }
    }
  };
  /* мелочи приёмов: лица, борода, кувырок */
  function pace(e, r, s, p, t) {
    const u = s.u, A = s.going ? e.action : ''; e.stoke = lerp(e.stoke || 0, 0, .1);
    if (A === 'wheel') { const k = s.hit ? step(.03, .56, u) : 0; p.airy = s.hit && u > .03 && u < .58; p.stepping = p.airy; p.rot = s.hit && u < .58 ? 360 * k : 0; p.pivot = 24; p.face = 'fury,1,1'; }
    if (A === 'relight') { e.stoke = s.w ? step(.2, .8, u) : 0; p.face = s.w ? 'keen,0,1' : 'glad,1,1'; p.jaw = s.w ? .2 + .2 * sin(t * 20) : .6 * (1 - u); }
    if (A === 'pyre') { if (s.hit && u > .32 || s.cool) p.bare = true; p.face = 'fury,1,1'; }
    if (A === 'palm') p.face = s.hit ? 'keen,1,0' : 'doubt,1,0';
    if (A === 'chop' && white(e) || A === 'cutC' || A === 'smash') p.face = 'fury,1,1';
    /* достал — доволен, получил — злится */
    const a = e.duelT - (e.feltAt ?? -9); if (!s.die && a >= 0 && a < .8 && (e.state === 'move' || s.cool)) { const k = env(a / .8, 0, .2, .6, 1); if (e.feeling === 'hit') { p.nod -= 10 * k; p.jaw = Math.max(p.jaw || 0, .45 * k); p.face = 'glad,1,0'; } else if (e.feeling === 'wound' || e.feeling === 'parried') { p.nod += 7 * k; p.face = 'mad,1,0'; } }
  }


  duelClips('surt', {
    chop: ['srChop', .62, .71, 1.02], wrench: ['srWrench', .3, .39, .62], sweep: ['srSweep', .44, .53, .76], back: ['srBack', .3, .39, .58], ram: ['srRam', .28, .36, .56], upper: ['srUpper', .24, .33, .52], drag: ['srHaul', .5, .56, .6], palm: ['srPalm', .36, .5, 1.5, { flow: 1 }],
    cutA: ['srCutA', .34, .42, .62], cutB: ['srCutB', .28, .36, .56], cutC: ['srCutC', .4, .48, .8], wheel: ['srWheel', .44, .94, 1.26, { flow: 1 }], crown: ['srCrown', .62, .71, 1.3], reap: ['srReap', .42, .5, .72], fan: ['srFan', .38, .46, .66],
    stub: ['srStub', .26, .33, .5], relight: ['srLight', .95, 1.05, 1.3], pyre: ['srPyre', .66, .74, 1.2], jab: ['srJab', .24, .31, .46], hook: ['srHook', .24, .32, .5], smash: ['srSmash', .5, .58, .9],
  });
  const near = (a, b) => (f, d) => d > a && d < b;

  /* ---------- свои состояния ---------- */
  const walk = (f, v, dt) => { f.vx = lerp(f.vx || 0, v, 1 - Math.exp(-11 * dt)); f.x = northArenaX(f.x + f.vx * dt, 16); f.y = gy(f.x); };
  const rest = f => { f.y = gy(f.x); f.lift = 0; f.begin('move', 1); };
  const clink = (f, k) => { const r = sagaLordArt.rig(f), x = f.x + f.face * (r?.off ? r.off[0] + 20 : 24), y = f.y - 22; FX.sparks(x, y, 1, rn(7 * k)); FX.sparks(x, y, -1, rn(7 * k)); lamp(x, y, 46 + 30 * k, '#ffb25a', .14); snd(k > 1 ? 'clang' : 'tapIron', x, .5 * k); return [x, y]; };
  /* бежит с полосой по полу: борозда горит, сталь краснеет */
  function haul(f, dt) {
    f.ran = (f.ran ?? 0) + dt; const d = f.dist(), x0 = f.x; f.face = f.ran < .2 ? f.toP() : f.face; walk(f, f.face * (hot(f) ? 270 : 244), dt); heat(f, dt * .46); const bx = f.x - f.face * 46;
    if (Math.abs(bx - (f.scarX ?? 1e9)) > 6) { f.scarX = bx; scar(bx - 3, bx + 3, .4 + .6 * f.temp); } if (Math.random() < dt * 60) FX.sparks(bx, gy(bx) - 2, -f.face, 1); if ((f.ring = (f.ring || 0) + dt) > .12) { f.ring = 0; snd('tapIron', bx, .16); snd('stepStone', f.x, .5); }
    if (d < 62 || (P.x - f.x) * f.face < 0 || f.ran > .95 || Math.abs(f.x - x0) < 20 * dt) { f.ran = undefined; f.vx = 0; duelGo(f, 'upper', .26); }
  }
  /* отскакивает: нужно место, чтобы ковать, греть полосу или пустить огонь издали. Где стоял, остаётся язык пламени */
  const behind = f => f.face > 0 ? f.x - ARENA.x0 : ARENA.x1 - f.x;
  function hop(f) {
    const a = f.t, u = unit((a - .1) / .3); if (f.hopped === undefined && a > .1) { f.hopped = f.x; snd('capeSnap', f.x, .6); snd('stepStone', f.x, .9); FX.dust(f.x + f.face * 8, 8, 14, 54); if (lit(f)) tongue(f, f.x + f.face * 10, 1.3); else FX.sparks(f.x - f.face * 30, gy(f.x) - 2, f.face, 9); }
    if (f.hopped !== undefined) f.x = northArenaX(f.hopped - f.face * 108 * easeOut(u), 16); f.lift = -19 * sin(PI * u); f.y = gy(f.x) + f.lift; if (u >= 1 && !f.perched) { f.perched = true; snd('thunk', f.x, .5); FX.dust(f.x - f.face * 6, 7, 12, 50); }
    if (f.anim >= 1) { f.hopped = undefined; f.perched = false; rest(f); f.cd = .02; }
  }
  /* лава со стены: ближайшая струя, до которой дойдёт, не толкая рыцаря */
  const leak = f => { let b = null, m = 190; for (const [x, h] of HOT_WALL.leaks) { if (h < 120) continue; const d = Math.abs(x - f.x); if (d < m && x > ARENA.x0 + 40 && x < ARENA.x1 - 40 && (x - f.x) * (P.x - f.x) < 0) { m = d; b = x; } } return b; };
  function seek(f, dt) { const d = f.dip - f.x, s = Math.sign(d) || 1; f.face = s; if (Math.abs(d) < 30) { f.vx = 0; f.nicks = 0; f.begin('soak', 1.5); return; } if (f.t > 2.6) { rest(f); return; } walk(f, s * 92, dt); }
  function soak(f, dt) {
    const x = f.dip, y = gy(x) - 62, a = f.t; if (a > .24 && a < f.dur - .2) { heat(f, dt * .86); f.flow = Math.min(1, (f.flow || 0) + dt * 6); if (Math.random() < dt * 90) part(x + rnd(-6, 6), y + rnd(-3, 3), rnd(-70, 70), rnd(-90, 0), rnd(.3, .7), pick(C.ember), { g: 220, glow: 1 }); if ((f.ring = (f.ring || 0) + dt) > .16) { f.ring = 0; snd('sizzle', x, .22); } } else f.flow = Math.max(0, (f.flow || 0) - dt * 8);
    if (f.anim >= 1) { heat(f, 1); f.flow = 0; rest(f); f.cd = .06; f.surge = 2; }
  }
  /* правит полосу на колене: три удара, после каждого по полу бежит огонь в обе стороны */
  function forge(f, dt) {
    const i = f.blows || 0; if (i < 3 && f.t >= BLOWS[i]) { f.blows = i + 1; const [x] = clink(f, 1.4 + .3 * i); heat(f, i < 2 ? .2 : 1); shake(1.6 + i * .5); FX.dust(f.x, 6, 14, 50); for (const d of [-1, 1]) wave(f, f.x + d * 16, d, { v: 176, far: 250, dmg: 11, big: .7 + .14 * i }); snd('thunk', x, .6); }
    if (f.anim >= 1) { rest(f); f.cd = .1; f.surge = 2; }
  }
  /* поймал клинок ладонью: держит, тянет, бьёт лбом */
  function caught(f) {
    const a = f.t, held = P.state === 'rebuff' && a < .42; if (held) { P.t = .06; P.vx = 0; const x = f.x + f.face * 27; P.x = lerp(P.x, clamp(x, ARENA.x0 + 6, ARENA.x1 - 8), .12); }
    if (!f.butt && a >= .42) { f.butt = true; const d = (P.x - f.x) * f.face; if (d > -6 && d < 44 && Math.abs(P.y - f.y) < 40) { northDamage('steel', { src: f, x: f.x, dmg: rn(17 * DUEL.surt.power), stam: 40, push: 210, unblock: true, parry: false, fell: true }); snd('hitBig', P.x, .8); shake(3); } else f.reactTo('miss'); }
    if (f.anim >= 1) rest(f);
  }
  /* вторая половина: полоса вдребезги, в рукояти — огонь */
  function change(f, dt) {
    const a = f.t, x = f.x + f.face * 52, y = gy(x); f.y = gy(f.x) + (f.lift || 0);
    if (a < .7) { f.temp = Math.max(f.temp, unit(a / .6)); f.stoke = .5 * unit(a / .5); } if (!f.b1 && a > .3) { f.b1 = true; snd('roar', f.x, .8); snd('lightUp', f.x, .6); }
    if (!f.snapped && a >= .73) {
      f.snapped = true; f.flame = 0; f.brand = 0; f.temp = .3; const b = new Buf(50, 24); b.blit(SURTR.stage(12), -15, 0); shatter(b, 24, 20, x - f.face * 4, y - 4, 'iron', 15, f.face, 1.5); shake(7); freeze(.1); kick(0, 5); snd('slam', x, 1.2); snd('runeBreak', x, .9); snd('clang', x, 1); snd('thunder', x, .5);
      crackAt(x, y, 62, 9, 'ember'); FX.ring(x, y - 4, 96, '#ffc46a', .4); FX.sparks(x, y - 6, 1, 26); FX.sparks(x, y - 6, -1, 26); FX.embers(x, y - 8, 26, 170); FX.stone(x, y - 2, 9, 120); lamp(x, y - 20, 170, '#ffc878', .5); scar(x - 46, x + 46, 1);
    }
    if (!f.burst && a >= 1.42) { f.burst = true; f.flame = 1; const h = y - 74; snd('elFire', f.x, 1.2); snd('roar', f.x, 1.1); snd('flame', f.x, 1.2); shake(5); FX.ring(f.x + f.face * 14, h, 120, '#ffe0a0', .5); FX.embers(f.x + f.face * 14, h, 34, 190); lamp(f.x + f.face * 14, h, 230, '#ffcf86', .7); FX.dust(f.x, 14, 30, 90); northBanner('ЧИСТЫЙ ОГОНЬ', 1.5); if (f.dist() < 74 && !P.air && P.state !== 'die') { P.vx = -Math.sign(f.x - P.x || -f.face) * 260; } }
    if (foalStrikes(f)) return; if (f.anim >= 1) { rest(f); f.cd = .2; f.surge = 3; f.outAt = f.duelT; }
  }

  /* ---------- горящий зал ---------- */
  const PYRE = { life: 8.6, half: 104 };
  /* Стена пламени — одно полотно на весь видимый пол: языки сливаются, рвутся и растут каждый в свой срок.
     k(x) — сила огня в этом месте мира. Холст пересчитывается через шаг, а стоит на своём месте каждый кадр */
  const WALLS = [0, 1].map(i => ({ b: null, cv: document.createElement('canvas'), n: -9, x: 0, i })), FAR = '#3a110e #6a1e10 #9a3414 #c8541c #e87a2a #f8a444'.split(' ').map(hex), NEAR = '#64190d #a83412 #dc601c #f69034 #ffc05c #ffe09a'.split(' ').map(hex);
  function firewall(i, X, Y, y, k) {
    const q = WALLS[i], H1 = i ? 46 : 92, st = i ? 7 : 11, w = Math.ceil((V.w + 72) / 44) * 44; if (!q.b || q.b.w !== w) { q.b = new Buf(w, H1 + 6); q.cv.width = w; q.cv.height = H1 + 6; q.n = -9; }
    const left = Math.floor((-X(0) - 30) / st) * st; if (COLUMN.n - q.n > 1 || COLUMN.n < q.n || Math.abs(left - q.x) > 24) {
      q.n = COLUMN.n; q.x = left; q.b.clear(); flameBed(q.b, 0, w, x => H1 + Math.round(3.4 * vnoise((left + x) / 9, i * 7, 5)), x => k(left + x), COLUMN.t * (i ? 1 : .82), i ? { pal: NEAR, step: st, h: 46, r: 7.4, seed: 23, i0: left / st, sway: .12 } : { pal: FAR, step: st, h: 96, r: 11.5, seed: 61, i0: left / st, sway: .1 }); q.b.canvas(q.cv);
    }
    g.drawImage(q.cv, rn(X(q.x)), rn(Y(y)) - H1 + (i ? 3 : 1));
  }
  /* огонь с двух краёв: сперва тлеют плиты, потом встают стены. Между ними остаётся круг у воткнутого клинка */
  function burn(f, c) {
    const rows = []; for (const s of [-1, 1]) for (let i = 0; ; i++) { const x = c + s * (PYRE.half + 8 + i * 11); if (out(x)) break; rows.push([x, s, i, hash2(i, s + 2, 71), hash2(i, s + 5, 33)]); }
    /* у самого круга языки низкие, дальше встают в рост; по стене ходит медленная волна */
    const force = (q, x) => { const d = Math.abs(x - c) - PYRE.half; if (d < 3 || out(x)) return 0; return (.34 + .66 * step(4, 46, d)) * (.8 + .2 * sin(x * .021 + q.t * 1.7)); };
    const grown = q => q.off ? 1 - unit((q.t - q.off) / .6) : q.t < q.T ? .2 * step(.3, q.T, q.t) : lerp(.2, 1, easeOut(unit((q.t - q.T) / .34)));
    return duelPut({ tag: 'pyre', x: c, hp: 4, T: .95, off: 0, hitT: 0, seed: rnd(0, 9), cold: 0, home: f,
      step(q, dt) {
        if (f.dead || P.state === 'die') return q.t > .01 && (q.off ||= q.t) && q.t - q.off > .6; if (q.off) return q.t - q.off > .7 && !f.barehand; q.hitT -= dt; const on = q.t > q.T;
        if (!q.lit && on) { q.lit = true; snd('elFire', c, 1); snd('flame', c - 120, 1); snd('flame', c + 120, 1); shake(3); lamp(c, gy(c) - 40, 200, '#ffb25a', .5); }
        if ((q.hum = (q.hum || 0) - dt) < 0) { q.hum = .5; snd('flame', c + (Math.random() < .5 ? -1 : 1) * PYRE.half, .5); }
        if (on && q.hitT <= 0 && Math.abs(P.x - c) > PYRE.half + 3 && P.state !== 'die' && ground(P.x) - P.y < 60) { q.hitT = .55; duelBurn(f, 'fire', { x: P.x + Math.sign(P.x - c) * 10, dmg: 11, stam: 20, push: 150, unblock: true }); }
        if (on && Math.random() < dt * 60) { const r = pick(rows); if (r) part(r[0], gy(r[0]) - rnd(10, 50), rnd(-12, 12), rnd(-90, -30), rnd(.4, 1), pick(C.ember), { g: -30, drag: 1 }); }
        return false;
      },
      box: () => [c, 11, 0, 42],
      cut(q, o) { if (q.off || q.t < q.T) return false; if (o.arm && o.arm !== 'winter' || !o.arm && BAG.arm !== 'winter') { snd('clash', c, .4); return true; } q.hp -= o.full ? 3 : 1; q.bump = q.t; iceBurst(c, gy(c), 8, 70); steam(c, gy(c) - 20, 8, 8); snd('hiss', c, .7); snd('tapIron', c, .5); if (q.hp <= 0) chillPyre(f, q); return true; },
      cool(q, x) { if (q.off || q.t < q.T || Math.abs(x - c) > 14) return; q.hp -= 4; chillPyre(f, q); },
      threat: q => q.off || q.t > q.T && Math.abs(P.x - c) < PYRE.half - 8 ? null : Math.abs(P.x - c) > PYRE.half - 14 ? { key: 'p', how: 'walk', dir: Math.sign(c - P.x) } : null,
      back(q, X, Y) { const a = grown(q); if (a > .22) firewall(0, X, Y, gy(c), x => a * force(q, x)); },
      front(q, X, Y) {
        const u = clamp(q.t / q.T, 0, 1), a = grown(q);
        for (const [x, s, i, r, v] of rows) {
          const sx = rn(X(x)), sy = rn(Y(gy(x))); if (sx < -24 || sx > V.w + 24) continue; const e = clamp(u * 1.7 - v * .5, 0, 1) * (q.off ? a : 1);
          if (e > .05) { g.fillStyle = css(H[clamp(rn(e * 5 + 2 * v + sin(G.ft * 9 + i)), 0, 8)]); g.fillRect(sx - 5, sy + (i % 2), rn(9 * e), 1); }
        }
        if (a > .03) firewall(1, X, Y, gy(c), x => a * force(q, x));
        if (q.off && q.cold < 1 && !f.barehand) return; hiltUp(q, X, Y, f);
      },
      glow(q, SX, SY) { const a = q.off ? 1 - unit((q.t - q.off) / .6) : .3 * clamp(q.t / q.T, 0, 1) + .7 * step(q.T, q.T + .3, q.t); if (a <= 0) return; for (const s of [-1, 1]) for (const d of [10, 70, 130]) { const x = c + s * (PYRE.half + d); if (out(x)) continue; glowAt(g, SX(x), SY(gy(x) - 30), 84, '255,104,34', .2 * a); } glowAt(g, SX(c), SY(gy(c) - 14), 46, '255,150,60', .26 * a); } });
  }
  /* клинок в полу: рукоять торчит вверх, из щели бьёт пламя */
  function hiltUp(q, X, Y, f) {
    if (!f.barehand || f.hauling > .3) return; const sx = rn(X(q.x)), sy = rn(Y(gy(q.x))), t = G.ft, a = q.off ? 1 - unit((q.t - q.off) / .3) : unit(q.t / .2), b = q.bump && q.t - q.bump < .2 ? sin((q.t - q.bump) * 60) * 1.6 : 0;
    g.fillStyle = '#150b0c'; g.fillRect(sx - 9, sy, 19, 2); g.fillStyle = a > .5 ? '#f78f2d' : '#3c4f5c'; g.fillRect(sx - 7, sy, 15, 1); if (a > .1) { fireMid.put(sx - 5, sy + 2, q.seed, .62 * a); fireMid.put(sx + 6, sy + 2, q.seed + .5, .56 * a); fireBig.put(sx, sy + 2, q.seed + .2, .74 * a); }
    g.save(); g.translate(sx + b, sy - 15); g.rotate(PI / 2); g.drawImage(HILT(), -17, -10); g.restore(); if (a > .1) fireSm.put(sx, sy + 2, q.seed + .7, .8 * a);
  }
  const HILT = () => made('surtHilt', () => { const b = new Buf(34, 24); SURTR.hiltArt(b, .9); return b.outline(EDGE).canvas(); });
  /* погашен: стены опали, кузнецу обожгло холодом руки */
  function chillPyre(f, q) { if (q.off) return; q.off = q.t; q.cold = 1; f.flame = 0; f.hallT = 0; f.rimeUntil = G.ft + 1; steam(q.x, gy(q.x) - 18, 40, 20); iceBurst(q.x, gy(q.x), 22, 130); FX.ring(q.x, gy(q.x) - 10, 70, '#d6f2ff', .4); lamp(q.x, gy(q.x) - 20, 120, '#bfe9ff', .4); snd('hiss', q.x, 1.3); snd('iceBrk', q.x, 1); shake(3); if (!f.dead) { f.cd = .3; f.surge = 0; f.begin('kneel', 1.8); f.reactTo('break'); lordSpeak(f, 'choked'); } }
  /* идёт к клинку и вырывает его из плит */
  function draw(f, dt) {
    const q = (northR().things || []).find(q => q.tag === 'pyre'); if (!q) { f.barehand = false; f.hauling = 0; rest(f); return; } const d = q.x - f.face * 13 - f.x;
    if (!(f.hauling > 0)) { f.face = Math.sign(q.x - f.x) || f.face; if (Math.abs(q.x - f.x) < 17 || f.t > 3) { f.hauling = .001; f.vx = 0; f.x = northArenaX(q.x - f.face * 13, 16); } else walk(f, f.face * 150, dt); return; }
    f.hauling += dt; if (f.hauling > .34 && f.barehand) { f.barehand = false; f.brand = .05; if (!q.off) { q.off = q.t; f.flame = 1; snd('elFire', f.x, .9); FX.embers(q.x, gy(q.x) - 12, 20, 140); lamp(q.x, gy(q.x) - 30, 150, '#ffc46a', .4); for (const s of [-1, 1]) wave(f, q.x + s * 14, s, { far: 130 }); } else { f.outAt = f.duelT; snd('tapIron', f.x, .8); FX.sparks(q.x, gy(q.x) - 3, 1, 6); } }
    if (f.hauling > .62) { f.hauling = 0; q.gone = true; f.pyreAt = f.duelT; rest(f); f.cd = .1; }
  }

  /* ---------- корона жерл ---------- */
  function crown(f) { const c = clamp(f.targetX, ARENA.x0 + 20, ARENA.x1 - 20), ring = { n: 0 }; for (let i = -3; i <= 3; i++) vent(f, c + i * 68, .66 + Math.abs(i) * .24, { crown: ring, dmg: 20 }); f.crowns = (f.crowns || 0) + 1; const x = f.x + f.face * 24; snd('rumble', x); snd('slam', x, .7); shake(3); FX.embers(x, gy(x) - 6, 18, 120); FX.ring(x, gy(x) - 2, 40, '#ffb45a', .3); scar(x - 20, x + 20, 1); }

  /* ---------- приёмы ---------- */
  const own = (k, w) => (f, d) => (k === 'slab' ? slab(f) : k === 'lit' ? lit(f) : k === 'out' ? !slab(f) && !f.barehand && !lit(f) : k === 'bare' ? !!f.barehand : k === 'blade' ? !f.barehand : true) && (!w || w(f, d));
  const tip = f => f.x + f.face * 66, hitFloor = (f, x, k = 1) => { FX.stone(x, gy(x) - 2, rn(6 * k), 90); FX.dust(x, 7, 12, 52); shake(2.4 * k); snd('slam', x, .6 * k); };
  DUEL.surt = {
    music: 'requiem', kind: 'steel', sting: 1.05, power: 1, regen: 9, quick: .92, haste: 1.16, breath: ['#5a4038', '#8d5a3c', '#d08a4a'], surge: [[2, 3], [2, 4]], puff: [1.25, .95], gap: [.28, .16], sip: [.7, .85], keep: [[60, 98], f => f.barehand ? [26, 46] : lit(f) ? [64, 106] : [44, 78]], encore: 3.3, stays: true,
    spark: f => HANDS.has(f.action) ? fist(f) : mid(f), lead: f => HANDS.has(f.action) ? fist(f) : null,
    moves: {
      /* полоса */
      chop: { near: [0, 96], w: 1.25, cold: true, when: own('slab'), wind: .74, act: .5, cool: .52, lo: -6, hi: 92, top: 60, dmg: 25, stam: 44, push: 130, heavy: true, dash: [[.04, .28, 30]], gap: 40, next: [['wrench', .5, near(0, 88)]], on(f) { const x = tip(f); hitFloor(f, x); if (white(f)) { rift(f, x); f.temp -= .26; } else { if (f.temp > .46) wave(f, x, f.face); heat(f, .12); } FX.sparks(x, gy(x) - 4, f.face, 12); } },
      wrench: { link: true, cold: true, when: own('slab'), near: [0, 88], wind: .36, act: .42, cool: .42, lo: -4, hi: 78, dmg: 18, stam: 30, push: 90, fell: true, gap: 36, on(f) { if (f.temp > .6) drops(f, white(f) ? 4 : 2); } },
      sweep: { near: [0, 94], w: 1.2, cold: true, when: own('slab'), wind: .58, act: .44, cool: .44, lo: -6, hi: 90, top: 48, dmg: 19, stam: 32, push: 110, dash: [[.04, .26, 24]], gap: 40, next: [['back', .66, near(0, 130)]] },
      back: { link: true, cold: true, when: own('slab'), near: [0, 130], wind: .36, act: .42, cool: .46, lo: -6, hi: 78, top: 48, dmg: 18, stam: 30, push: 110, dash: [[.04, .26, 22]], gap: 34, on(f) { if (white(f)) { f.temp -= .22; snd('elFire', f.x, .5); crest(f, f.x + f.face * 62, f.face, 'high', { dmg: 17 }); } } },
      upper: { link: true, cold: true, when: own('slab'), near: [0, 110], wind: .3, act: .42, cool: .5, lo: -6, hi: 76, dmg: 22, stam: 36, push: 120, fell: true, dash: [[.04, .24, 22]], gap: 32, on(f) { drops(f, white(f) ? 4 : 3); } },
      drag: { near: [96, 400], w: 1.3, cd: 4, cold: true, when: own('slab'), wind: .5, act: .1, dmg: 0, hits: [], mute: true, go(f) { f.ran = 0; f.scarX = undefined; f.begin('haul', 1); } },
      palm: { near: [18, 96], w: f => habitK(f) === 'hit' ? 1.6 : 1.1, cd: 9, when: own('blade', f => slab(f)), cold: true, wind: .42, act: 1.1, cool: .4, dmg: 1, lo: 0, hi: 20, dim: true, mute: true, hits: [{ at: .05, free: true }], start(f) { lordSpeak(f, 'show'); } },
      forge: { near: [40, 400], w: 1.3, cd: 15, cold: true, when: own('slab', f => f.temp < .8 && f.duelT > 6), wind: .1, dmg: 0, start(f) { f.blows = 0; f.nicks = 0; f.begin('forge', 3.05); lordSpeak(f, 'forge'); } },
      dip: { near: [40, 400], w: 1.6, cd: 13, cold: true, when: own('slab', f => f.temp < .5 && f.duelT > 3 && leak(f) !== null), wind: .1, dmg: 0, start(f) { f.dip = leak(f); f.begin('seek', 3); } },
      ram: { near: [0, 40], w: .8, cd: 1.6, wind: .34, act: .36, cool: .42, lo: -8, hi: 30, dmg: 14, stam: 34, push: 230, kind: 'steel', dash: [[.02, .3, 34]], gap: 6 },
      /* место для размаха */
      hop: { near: [0, 72], w: f => f.duelT - (f.used?.hop ?? 0) > 9 ? 1.7 : 1, cd: 5.5, when: f => !f.barehand && behind(f) > 96, wind: .06, dmg: 0, hits: [], mute: true, dim: true, start(f) { f.hopped = undefined; f.begin('hop', .54); } },
      /* огонь */
      cutA: { near: [0, 100], w: 1.25, hot: true, when: own('lit'), wind: .46, act: .4, cool: .4, lo: -6, hi: 104, top: 46, dmg: 18, stam: 30, push: 90, dash: [[.04, .28, 26]], gap: 42, next: [['cutB', .9, near(0, 128)]], on(f) { echo(f, 'flat'); } },
      cutB: { link: true, hot: true, when: own('lit'), near: [0, 128], wind: .32, act: .4, cool: .44, lo: -4, hi: 90, dmg: 18, stam: 30, push: 90, dash: [[.04, .28, 24]], gap: 42, next: [['cutC', .72, near(0, 128)]], on(f) { echo(f, 'rise'); } },
      cutC: { link: true, hot: true, when: own('lit'), near: [0, 128], wind: .5, hang: [.72, .36, .18, .4], act: .5, cool: .62, lo: -6, hi: 106, top: 66, dmg: 24, stam: 42, push: 130, heavy: true, dash: [[.04, .28, 24]], gap: 42, on(f) { const x = tip(f); hitFloor(f, x); scar(x - 26, x + 16, 1); echo(f, 'fall', .66, 16); } },
      wheel: { near: [96, 250], w: 1.35, cd: 6, hot: true, when: own('lit'), wind: .52, act: .92, cool: .62, unblock: true, leap: [.04, .58, 62, 48], hits: [{ at: .61, win: .1, lo: -18, hi: 106, top: 60 }], dmg: 26, stam: 46, push: 150, heavy: true, fell: true, on(f) { const x = tip(f) - f.face * 8; hitFloor(f, x, 1.5); scar(x - 30, x + 30, 1); for (const d of [-1, 1]) { vent(f, x + d * 62, .34); vent(f, x + d * 114, .5); } } },
      crown: { near: [40, 420], w: 1.35, cd: 12, hot: true, when: own('lit'), unblock: true, wind: .74, act: .52, cool: .9, dmg: 0, hits: [{ at: .3, free: true }], mute: true, on: crown },
      reap: { near: [34, 420], w: 1.1, cd: 5, hot: true, when: own('lit'), wind: .5, act: .42, cool: .3, lo: -4, hi: 106, low: true, top: 20, dmg: 16, stam: 30, push: 90, next: [['fan', .8]], on(f) { snd('elFire', f.x, .5); crest(f, f.x + f.face * 58, f.face, 'low'); } },
      fan: { link: true, hot: true, when: own('lit'), near: [0, 420], wind: .44, act: .42, cool: .52, lo: -4, hi: 102, top: 62, dmg: 18, stam: 32, push: 110, on(f) { snd('elFire', f.x, .5); crest(f, f.x + f.face * 62, f.face, 'high'); } },
      pyre: { near: [0, 420], w: 60, hot: true, when: own('lit', f => f.hp < f.hpMax * .34 && f.duelT - (f.pyreAt ?? -99) > 22), unblock: true, wind: .8, act: .56, cool: .2, dmg: 18, lo: -16, hi: 26, hits: [{ at: .3, win: .06 }], on(f) { const x = clamp(f.x + f.face * 15, ARENA.x0 + 60, ARENA.x1 - 60); hitFloor(f, x, 1.6); f.barehand = true; f.hauling = 0; f.hallT = PYRE.life + .95; f.pyreAt = f.duelT; burn(f, x); lordSpeak(f, 'pyre'); } },
      /* обломок и прикуривание */
      stub: { near: [0, 58], w: 1.6, hot: true, when: own('out'), wind: .34, act: .36, cool: .44, lo: -6, hi: 56, top: 44, dmg: 16, stam: 28, push: 90, dash: [[.02, .3, 30]], gap: 28 },
      relight: { near: [0, 420], w: 40, hot: true, when: own('out', f => f.duelT - (f.outAt ?? -9) > (f.steadfast ? .9 : 2)), wind: 1, act: .5, cool: .3, dim: true, mute: true, dmg: 11, kind: 'fire', push: 150, hits: [{ at: .1, lo: -40, hi: 40, round: true, top: 80, unblock: true }], start(f) { lordSpeak(f, 'light'); }, winding(f, u, dt) { if (Math.random() < dt * 60 * u) part(f.x + f.face * rnd(4, 16), f.y - rnd(36, 48), rnd(-30, 30), rnd(-80, -20), rnd(.2, .6), pick(C.ember), { g: -30 }); if ((f.ring = (f.ring || 0) + dt) > .2) { f.ring = 0; snd('flame', f.x, .3 + .3 * u); } }, go(f) { f.flame = 1; f.steadfast = false; const x = f.x + f.face * 20, y = f.y - 50; snd('elFire', x, 1); lamp(x, y, 150, '#ffcf86', .4); FX.ring(x, y, 60, '#ffe0a0', .34); FX.embers(x, y, 18, 130); } },
      /* голыми руками */
      jab: { near: [0, 52], w: 1.5, hot: true, when: own('bare'), wind: .3, act: .32, cool: .28, lo: -6, hi: 38, dmg: 13, stam: 24, push: 70, kind: 'fire', dash: [[.02, .3, 30]], gap: 20, next: [['hook', .8, near(0, 70)]] },
      hook: { link: true, hot: true, when: own('bare'), near: [0, 70], wind: .3, act: .34, cool: .4, lo: -6, hi: 38, dmg: 16, stam: 30, push: 130, kind: 'fire', dash: [[.02, .3, 26]], gap: 20 },
      smash: { near: [0, 92], w: 1.1, cd: 3, hot: true, when: own('bare'), wind: .56, act: .42, cool: .56, unblock: true, lo: -10, hi: 38, dmg: 21, stam: 44, push: 150, kind: 'fire', dash: [[.02, .3, 26]], gap: 20, on(f) { const x = f.x + f.face * 18; hitFloor(f, x, 1.4); for (const s of [-1, 1]) wave(f, x + s * 12, s, { v: 190, far: 120, dmg: 11 }); } },
    },
    states: { haul, hop, seek, soak, forge, caught, change, draw },
    thirst(f, d) { return slab(f) ? d > 90 ? 'drag' : 'chop' : f.barehand ? 'jab' : lit(f) ? d > 104 ? 'reap' : 'cutA' : d < 70 ? 'stub' : null; },
    far(f, d) { return slab(f) ? 'drag' : lit(f) ? d > 230 ? 'reap' : 'wheel' : null; },
    /* пока руки пусты, к концу пожара новых ударов не начинает: идёт за клинком */
    hush: f => f.barehand && !(f.hallT > 0),
    tick(f, dt) {
      const s = f.state, W = DUEL.surt; f.temp ??= .3; f.brand ??= 0; f.flame ??= 0;
      if (slab(f)) { if (!['soak', 'forge', 'haul', 'change'].includes(s)) f.temp = Math.max(.04, f.temp - dt * (white(f) ? .02 : .028)); } else f.brand = f.flame && !f.barehand ? Math.min(1, f.brand + dt * (s === 'change' ? 9 : 6)) : Math.max(0, f.brand - dt * 9);
      W.kind = f.barehand || lit(f) || slab(f) && f.temp >= .6 ? 'fire' : 'steel'; W.power = slab(f) ? .88 + .15 * f.temp : lit(f) || f.barehand ? .96 : .86;
      /* копыта отбросили: едет по плитам на колене */
      if (f.shove) { f.x = northArenaX(f.x + f.shove * dt, 16); f.y = gy(f.x) + (f.lift || 0); f.shove *= Math.exp(-5.4 * dt); if (Math.random() < dt * 40) FX.dust(f.x, 2, 8, 30); if (Math.abs(f.shove) < 8 || s !== 'kneel') f.shove = 0; }
      if (s !== 'hurt') f.ache = null; if (s !== 'caught') f.butt = false; if (s !== 'soak') f.flow = Math.max(0, (f.flow || 0) - dt * 8); if (s !== 'haul') f.ran = undefined; if (s !== 'hop') { f.hopped = undefined; f.perched = false; }
      if (f.barehand && s !== 'kneel') { f.hallT -= dt; if (f.hallT <= 0 && s === 'move') { f.hauling = 0; f.begin('draw', 4); } } if (s !== 'draw') f.hauling = 0;
      if (slab(f) && f.temp > .5 && Math.random() < dt * 9 * f.temp && s !== 'forge') { const [x, y] = mid(f); part(x + rnd(-14, 14), y + rnd(-6, 6), rnd(-8, 8), rnd(-34, -8), rnd(.3, .8), pick(C.ember), { g: -16, drag: 1 }); }
    },
    /* отбитый клинок: белый закаляется, огненный гаснет */
    foiled(f) { if (white(f) && f.action !== 'ram') return temper(f); if (lit(f) && f.action !== 'ram') douse(f); return false; },
    soft: f => f.state === 'hurt' && f.ache === 'temper' ? 1.25 : 1,
    met(f, o) {
      const big = !!o.rimeWave, front = (P.x - f.x) * f.face > 0;
      if (f.action === 'palm' && (f.state === 'attack' || f.state === 'wind' && f.anim > .6)) {
        if (big || o.full) { f.ache = 'palm'; f.surge = 0; f.rimeUntil = G.ft + 1; f.begin('hurt', 2.1); f.cd = .4; lordSpeak(f, 'quench'); snd('iceBrk', f.x, .9); const x = f.x + f.face * 22; iceBurst(x, gy(x) - 14, 14, 90); FX.ring(x, gy(x) - 32, 34, '#b9f1ff', .3); return; }
        if (front) { f.butt = false; f.begin('caught', 1); lordSpeak(f, 'caught'); snd('clang', P.x, .6); f.reactTo('hit'); return 'parry'; }
      }
      if (slab(f)) { if (big && white(f) && f.state !== 'change') { temper(f); return; } chill(f, big ? .26 : o.full ? .1 : .03); } else if (big && lit(f)) { if (douse(f) && ['wind', 'attack', 'move', 'recover'].includes(f.state)) { f.surge = 0; f.begin('hurt', .62); f.cd = .2; } }
      if (f.state === 'forge' || f.state === 'soak') { f.nicks = (f.nicks || 0) + (big || o.full ? 3 : 1); if (f.nicks >= 3) { f.surge = 0; f.begin('hurt', .8); f.cd = .24; snd('clang', f.x, .8); lordSpeak(f, 'spoilt'); } }
      if (f.state === 'wind' && f.action === 'relight' && !f.steadfast) { f.steadfast = true; f.outAt = f.duelT; f.surge = 0; f.begin('hurt', .7); f.cd = .2; snd('hiss', f.x, .7); steam(f.x + f.face * 10, f.y - 44, 10, 8); }
    },
    wake(f) { f.temp = .34; f.brand = 0; f.flame = 0; f.snapped = false; f.barehand = false; f.hauling = 0; f.ashen = 0; },
    half(f) { const s = northR(); s.things = (s.things || []).filter(q => q.tag === 'groove'); f.dur = 2.15; f.b1 = f.burst = false; f.ache = null; foalCall(f); },
    end: farewell,
  };
  const HANDS = new Set(['palm', 'crown', 'jab', 'hook', 'smash', 'ram']), fist = f => { const r = sagaLordArt.rig(f), q = f.action === 'palm' || f.action === 'crown' || f.action === 'hook' ? r?.off : r?.hand; return q ? [f.x + f.face * q[0], f.y + q[1]] : [f.x + f.face * 18, f.y - 30]; };

  /* ---------- литой конь ---------- */
  /* если рыцарь достроил литейную, жеребёнок из формы прилетает и сбивает кузнеца с ног */
  function foalCall(f) { const s = northR(); if (s.once.foal || !G.taken.slagCast || !northTaleDone('forge')) return; const d = f.x < (ARENA.x0 + ARENA.x1) * .5 ? -1 : 1; f.dur = 2.5; s.once.foal = true; s.runFoal = { f, t: 0, d, x: f.x - 48 * d }; snd('slagPipes', f.x, .53); }
  function foalStrikes(f) {
    const a = northR().runFoal; if (!a || a.f !== f || a.struck) return false; a.t = Math.max(0, f.t - .14); if (a.t > .69 && !a.called) { a.called = true; snd('neigh', a.x - a.d * 93, .83); } if (a.t < 1.83) return false;
    a.struck = true; lamp(f.x, f.y - 51, 133, '#bfe9ff', .43); FX.ring(f.x, f.y - 46, 81, '#d6f2ff', .36); FX.sparks(f.x, f.y - 50, a.d, 22); iceBurst(f.x, f.y - 34, 18, 130); steam(f.x + f.face * 14, f.y - 44, 26, 20); FX.dust(f.x, 12, 23, 54, f.y); f.shove = a.d * 250; snd('hitBig', f.x, .9); snd('iceBrk', f.x, .7); snd('hiss', f.x, .8); shake(3); freeze(.09); f.flame = 0; f.outAt = f.duelT + 1.4; f.cd = .37; f.begin('kneel', 1.87); f.stumbled = true; lordSpeak(f, 'foal'); return true;
  }

  /* ---------- концовка ---------- */
  /* на одном колене, руки на рукояти. Смотрит на чужой клинок, хвалит и остывает */
  function farewell(f) {
    const x0 = f.x, x1 = clamp(f.x, ARENA.x0 + 40, ARENA.x1 - 52); f.face = Math.sign(P.x - x1) || f.face; f.flame = 0; f.snapped = true; f.barehand = false; f.hauling = 0; f.rimeUntil = 0; f.ashen = 0; f.lift = 0;
    duelPut({ tag: 'relic', x: x1,
      step(q, dt) {
        f.brand = Math.max(0, (f.brand || 0) - dt * 5); f.camTo = q.t < 4.6 ? clamp((x1 + P.x) / 2, P.x - V.w / 2 + 48, P.x + V.w / 2 - 48) : null; if (q.t < .8) { f.x = lerp(x0, x1, easeOut(unit(q.t / .8))); f.y = gy(f.x); }
        if (!q.hissed) { q.hissed = 1; snd('hiss', f.x, 1); steam(f.x + f.face * 24, f.y - 30, 18, 14); } if (!q.knelt && q.t > .84) { q.knelt = 1; requiemAmen(); snd('thunk', x1, .9); snd('tapIron', x1, .7); FX.dust(x1, 8, 16, 46); shake(1.6); FX.stone(x1 + f.face * 12, gy(x1) - 2, 4, 50); }
        f.ashen = step(3.1, 4.3, q.t); northR().lavaCold = step(2.9, 4.7, q.t); if (q.t > 3.1 && q.t < 4.4) { if (Math.random() < dt * 40) part(x1 + rnd(-12, 12), gy(x1) - rnd(4, 52), rnd(-8, 8), rnd(-46, -14), rnd(.6, 1.5), hex(pick(['#5a4f52', '#857a78', '#c2521a'])), { g: -12, drag: 1, floor: false }); if ((q.tick = (q.tick || 0) - dt) < 0) { q.tick = .22; snd('crunch', x1, .2 + .1 * Math.random()); } }
        if (!q.set && q.t > 4.42) { q.set = 1; G.taken.surtStone = rn(x1); G.taken.surtFace = f.face; f.fade = 0; snd('bong', x1, .5); saveGame(); } return q.t > 4.8;
      },
      front(q, X, Y) { const a = env(q.t, 1.5, 1.75, 3.2, 3.5); if (a > 0) drawText(g, 'Хорошая сталь.', rn(clamp(X(x1), 60, V.w - 60)), rn(Y(gy(x1))) - 82, hex('#ffc48a'), .5, hex('#1a0c0a'), a); } });
  }
  /* чёрная статуя: та же фигура в той же позе, но без единого уголька */
  const STATUE = () => made('surtStatue', () => {
    const was = { ...N }, a = new Actor(0, 'surtr', 248, 224, 120, 164); a.L = { ...a.L, head: 'surtrD' }; a.face = 1; a.floor = () => a.y; const dt = 1 / 60; Object.assign(N, { t: 2, temp: .05, body: 0, rage: 0, fire: -1, cold: 0, out: 1, whirl: 0, vx: 0 });
    for (let i = 0; i < 150; i++) { a.simCloth(dt); a.paint({ ...S0, ...STONE, nod: STONE.nod + 1, ln: STONE.ln + 2, lid: 1, face: '' }, 'stone'); } Object.assign(N, was); const c = document.createElement('canvas'); c.width = a.cv.width; c.height = a.cv.height; c.getContext('2d').drawImage(a.cv, 0, 0); return c;
  });
  globalThis.surtStatue = (X, Y) => { const x = G.taken.surtStone; if (!x || G.foes.some(f => f.saga === 'surt' && !(f.dead && f.fade === 0))) return; const sx = rn(X(x)); if (sx < -130 || sx > V.w + 130) return; g.save(); g.translate(sx, rn(Y(gy(x)))); g.scale(G.taken.surtFace < 0 ? -1 : 1, 1); g.drawImage(STATUE(), -120, -164); g.restore(); };
}
/* морозная волна гасит всё, что горит на полу */
function surtMelt(x, y, d) { if (!G.inBoss || y < ground(x) - 19) return; for (const q of northR().things || []) if (!q.gone) q.cool?.(q, x, d); }
/* пока он спит, он куёт: удар слышно ещё с порога. Конь улетает дальше своим ходом */
function surtClock(s, dt) {
  if (G.inBoss) for (const q of SURTR.fires) q.step(dt);
  /* лавопады разгораются вместе с ним и тускнеют, когда он остыл */
  s.lava = lerp(s.lava || 0, G.inBoss && G.foes.some(f => f.saga === 'surt' && f.snapped && !f.dead) ? 1 : 0, 1 - Math.exp(-2.4 * dt)); if (s.lava < .01) s.lava = 0; else if (s.lava > .99) s.lava = 1;
  if (!G.calm) s.flowT = (s.flowT || 0) + dt * (G.won.forge ? 1 - (s.lavaCold ?? 1) : 1);
  const a = s.runFoal; if (a) foalTrail(a, dt); if (a?.struck) { a.t += dt; if (a.t > 2.91 || !G.inBoss) s.runFoal = null; }
  const f = G.foes.find(f => f.saga === 'surt' && f.state === 'sleep'); if (!f || Math.abs(P.x - f.x) > 620) return; const q = (G.ft / 1.5) % 1, k = f.nap ?? q; f.nap = q; if (!(k < .62 && q >= .62)) return;
  const x = f.x + f.face * 22, y = ground(f.x) - 24; FX.sparks(x, y, 1, 7); FX.sparks(x, y, -1, 7); lamp(x, y, 62, '#ffb25a', .14); snd('clang', x, .34);
}
