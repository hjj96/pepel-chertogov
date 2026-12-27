'use strict';
/* Клинок о клинок.
   Короткое нажатие щита — это не щит, а оружие: клинок идёт навстречу чужому, встречает его и уводит в сторону.
   Три черты: сверху, прямо и понизу. Черту герой выбирает сам, глядя, откуда летит удар.
   Враги умеют то же самое: кто понял ритм серии, подставит свой клинок и сразу ответит — а его ответ снова можно отбить.
   Сталь встречается ровно в одной точке: оба оружия подводятся к ней, и из неё летят искры. */

/* ---------- школа: как какое оружие защищается ---------- */
const schoolOf = A => A.sch ? A.sch : A.off ? 'twin' : A.over ? 'knife' : A.pull ? '' : A.look === 'seax' ? 'knife' : A.look === 'great' ? 'great' : A.sling ? 'axe' : A.wind === 'pikeWind' ? 'pike' : 'sword';
/* черта удара: hi — рубят сверху, md — колют или бьют прямо, lo — понизу или снизу вверх */
const lineOf = (cut, thrust, low) => low ? 'lo' : thrust ? 'md' : (cut ?? 40) > 30 ? 'hi' : (cut ?? 40) < -28 ? 'lo' : 'md';
/* где герой хочет встретить чужой клинок: вперёд от ступней и вверх */
const MEET = { hi: [31, -42], md: [29, -28], lo: [31, -11] };
/* какой долей длины встречает оружие: меч — серединой, древко — у рук */
const BIND = { sword: .44, knife: .55, great: .4, axe: .42, pike: .36, twin: .5 };
{
  /* wd — клинок навстречу, tn — после касания: протолкнул и отвёл */
  const lay = (n, idle, block, L, KK = K) => { for (const l in L) { const [w, a, b] = L[l], soft = { ...w, ln: w.ln * .8, ax: w.ax - .8, ay: w.ay + .8, wa: w.wa - 3 }; if (w.oa !== undefined) soft.oa = w.oa + 3; ANIM['wd' + n + l] = [[0, idle], KK(.045, w, easeOut), KK(.125, soft), [.23, block]]; ANIM['tn' + n + l] = [KK(0, w), KK(.05, a, easeOut), KK(.13, b, easeOut), KK(.25, { ...b, ln: b.ln * .7, hy: b.hy + .4, wa: b.wa + (b.wa < a.wa ? -7 : 5) }), [.42, idle]]; } };
  /* меч: щит прижат к груди, клинок один на один. Сверху — крыша над головой, прямо — отвес, понизу — остриём к земле */
  lay('sword', P_IDLE, P_BLOCK, {
    hi: [{ ln: 2, hx: 4, hy: 2.8, tw: .5, hdy: 1, ax: 13, ay: -11, ab: 4, wa: -26, bx: 6, by: 4, bb: 4, sf: .6, f1x: 11, f2x: -7 }, { ln: 6, hx: 8, hy: 1.2, tw: .9, hdy: -1, ax: 15, ay: -13, ab: 4, wa: -70, bx: 0, by: 7, sf: .5, f1x: 15, f2x: -9, f2p: -.5 }, { ln: 1, hx: 8, hy: 1.4, tw: .2, hdy: -1, ax: 2, ay: -16, ab: -4, wa: -154, bx: 8, by: 5, sf: .6, f1x: 15, f2x: -8, f2p: -.3 }],
    md: [{ ln: 1, hx: 2, hy: 1.8, tw: .7, hdx: .6, ax: 15, ay: 2, ab: 4, wa: -78, bx: 5, by: 6, bb: 4, sf: .5, f1x: 9, f2x: -8 }, { ln: 6, hx: 3, hy: 2.4, tw: 1, hdx: 1, ax: 18, ay: 3, ab: 2, wa: -8, bx: -4, by: 6, sf: .45, f1x: 11, f2x: -10, f2p: -.3 }, { ln: -3, hx: -3, hy: 3, tw: .9, hdy: 1, ax: 13, ay: 11, ab: 3, wa: 58, bx: -7, by: 4, sf: .45, f1x: 9, f1p: .2, f2x: -12 }],
    lo: [{ ln: 5, hx: 3, hy: 5, tw: .6, hdx: .6, hdy: 1, ax: 15, ay: 7, ab: 3, wa: 42, bx: 3, by: 6, bb: 4, sf: .5, f1x: 11, f2x: -9 }, { ln: 6, hx: 8, hy: 2, tw: .8, ax: 17, ay: -3, ab: 3, wa: -34, bx: -3, by: 7, sf: .45, f1x: 15, f2x: -9, f2p: -.5 }, { ln: -1, hx: 8, hy: .8, tw: .4, hdy: -1, ax: 7, ay: -15, ab: 4, wa: -122, bx: -5, by: 6, sf: .45, f1x: 15, f2x: -8, f2p: -.4 }],
  });
  /* нож: коротко, у самой гарды, одной кистью */
  lay('knife', P_IDLE, P_BLOCK, {
    hi: [{ ln: 3, hx: 4, hy: 2.6, tw: .6, hdy: 1, ax: 14, ay: -12, ab: 4, wa: -36, bx: 10, by: -2, bb: 3, sf: .7, f1x: 10, f2x: -7 }, { ln: 6, hx: 7, hy: 1.6, tw: .9, ax: 17, ay: -10, ab: 3, wa: -92, bx: 8, by: 2, sf: .7, f1x: 13, f2x: -8, f2p: -.4 }, { ln: 4, hx: 7, hy: 1.8, tw: .4, ax: 8, ay: -9, ab: 4, wa: -150, bx: 12, by: 2, sf: .8, f1x: 13, f2x: -8 }],
    md: [{ ln: 2, hx: 3, hy: 2, tw: .8, hdx: .6, ax: 17, ay: 1, ab: 3, wa: -86, bx: 9, by: 4, bb: 4, sf: .7, f1x: 9, f2x: -8 }, { ln: 6, hx: 3, hy: 2.4, tw: 1, hdx: 1, ax: 18, ay: 3, ab: 2, wa: -16, bx: 4, by: 4, sf: .6, f1x: 11, f2x: -9, f2p: -.3 }, { ln: -2, hx: -2, hy: 3, tw: .9, hdy: 1, ax: 12, ay: 9, ab: 4, wa: 64, bx: 2, by: 4, sf: .6, f1x: 9, f1p: .2, f2x: -11 }],
    lo: [{ ln: 7, hx: 4, hy: 5.4, tw: .6, hdx: .6, hdy: 1, ax: 14, ay: 10, ab: 3, wa: 36, bx: 8, by: 4, bb: 4, sf: .7, f1x: 11, f2x: -9 }, { ln: 6, hx: 7, hy: 2.6, tw: .9, ax: 17, ay: 0, ab: 3, wa: -40, bx: 6, by: 4, sf: .6, f1x: 14, f2x: -8, f2p: -.4 }, { ln: 0, hx: 7, hy: 1.4, tw: .4, ax: 7, ay: -12, ab: 4, wa: -118, bx: 8, by: 4, sf: .7, f1x: 14, f2x: -8 }],
  });
  /* двуручный меч: обе руки на рукояти, клинок — широкий навес, отвод — целый круг плечами */
  lay('great', GS_IDLE, pose({ ...A_BLOCK, wa: -58 }), {
    hi: [{ ln: -1, hx: 3, hy: 3, tw: -.1, ax: 9, ay: -12, ab: 4, wa: -20, two: 1, f1x: 10, f2x: -8 }, { ln: 5, hx: 8, hy: 1.6, tw: .6, hdy: -1, ax: 13, ay: -13, ab: 4, wa: -62, two: 1, f1x: 15, f2x: -10, f2p: -.5 }, { ln: 0, hx: 8, hy: 1.6, tw: 0, hdy: -1, ax: 3, ay: -14, ab: -4, wa: -146, two: 1, f1x: 15, f2x: -9, f2p: -.3 }],
    md: [{ ln: 1, hx: 2, hy: 2.2, tw: .4, hdx: .6, ax: 13, ay: 2, ab: 4, wa: -74, two: 1, f1x: 10, f2x: -9 }, { ln: 6, hx: 3, hy: 2.8, tw: .8, hdx: 1, ax: 15, ay: 4, ab: 3, wa: -6, two: 1, f1x: 12, f2x: -10, f2p: -.3 }, { ln: -2, hx: -3, hy: 3.4, tw: .8, hdy: 1, ax: 11, ay: 11, ab: 4, wa: 46, two: 1, f1x: 9, f1p: .2, f2x: -12 }],
    lo: [{ ln: 5, hx: 3, hy: 5, tw: .4, hdx: .6, hdy: 1, ax: 13, ay: 5, ab: 3, wa: 38, two: 1, f1x: 11, f2x: -10 }, { ln: 6, hx: 9, hy: 2.4, tw: .8, ax: 15, ay: -3, ab: 3, wa: -30, two: 1, f1x: 16, f2x: -10, f2p: -.5 }, { ln: -1, hx: 8, hy: 1, tw: .3, hdy: -1, ax: 6, ay: -13, ab: 4, wa: -116, two: 1, f1x: 15, f2x: -9, f2p: -.4 }],
  });
  /* секира: ловит древком, цепляет чужое оружие бородой и дёргает на себя */
  lay('axe', A_IDLE, A_BLOCK, {
    hi: [{ ln: -1, hx: 3, hy: 3.2, tw: 0, ax: 11, ay: -12, ab: 4, wa: -14, two: 1, f1x: 10, f2x: -8 }, { ln: 6, hx: 8, hy: 2, tw: .7, ax: 15, ay: -10, ab: 3, wa: -44, two: 1, f1x: 15, f2x: -10, f2p: -.5 }, { ln: -5, hx: 3, hy: 3.6, tw: -.3, hdx: -1, hdy: 1, ax: 5, ay: 6, ab: 5, wa: -18, two: 1, f1x: 15, f1p: .3, f2x: -9 }],
    md: [{ ln: 6, hx: 5, hy: 2, tw: .3, ax: 14, ay: 3, ab: 3, wa: -80, two: 1, f1x: 12, f2x: -8 }, { ln: 9, hx: 8, hy: 2.4, tw: .8, ax: 17, ay: 1, ab: 2, wa: -44, two: 1, f1x: 15, f2x: -9, f2p: -.5 }, { ln: -7, hx: 1, hy: 4, tw: -.5, hdx: -1, hdy: 1, ax: 4, ay: 8, ab: 6, wa: -8, two: 1, f1x: 14, f1p: .4, f2x: -10 }],
    lo: [{ ln: 5, hx: 3, hy: 5, tw: .4, hdy: 1, ax: 13, ay: 6, ab: 3, wa: 38, two: 1, f1x: 11, f2x: -10 }, { ln: 6, hx: 8, hy: 2.8, tw: .8, ax: 15, ay: -2, ab: 3, wa: -22, two: 1, f1x: 15, f2x: -9, f2p: -.5 }, { ln: -4, hx: 5, hy: 2, tw: 0, hdy: -1, ax: 6, ay: -10, ab: 5, wa: -104, two: 1, f1x: 15, f2x: -8 }],
  });
  /* копьё: принимает древком, обводит чужое оружие и остаётся остриём в грудь */
  { const idle = pose(ARMS.spear.hold.idle), block = P_SPEAR; lay('pike', idle, block, {
    hi: [{ ln: -1, hx: 3, hy: 3, tw: 0, ax: 3, ay: -10, ab: 4, wa: -18, two: 1, sf: .5, f1x: 10, f2x: -8 }, { ln: 6, hx: 8, hy: 1.8, tw: .5, ax: 8, ay: -11, ab: 4, wa: -46, two: 1, sf: .5, f1x: 15, f2x: -9, f2p: -.5 }, { ln: 4, hx: 7, hy: 2.6, tw: -.2, ax: -2, ay: 1, ab: 6, wa: -10, two: 1, sf: .5, f1x: 15, f2x: -9 }],
    md: [{ ln: 5, hx: 5, hy: 2.2, tw: .2, ax: 6, ay: 5, ab: 5, wa: -60, two: 1, sf: .5, f1x: 12, f2x: -8 }, { ln: 10, hx: 8, hy: 3, tw: .6, ax: 10, ay: 3, ab: 4, wa: 14, two: 1, sf: .5, f1x: 15, f2x: -9, f2p: -.5 }, { ln: 9, hx: 7, hy: 3.8, tw: 0, ax: 0, ay: 4, ab: 6, wa: 4, two: 1, sf: .5, f1x: 15, f2x: -9 }],
    lo: [{ ln: 8, hx: 5, hy: 4.4, tw: .2, hdy: 1, ax: 4, ay: 0, ab: 5, wa: 28, two: 1, sf: .5, f1x: 12, f2x: -8 }, { ln: 7, hx: 8, hy: 2.6, tw: .6, ax: 9, ay: 2, ab: 4, wa: -26, two: 1, sf: .5, f1x: 15, f2x: -9, f2p: -.5 }, { ln: 6, hx: 7, hy: 3, tw: 0, ax: 0, ay: 4, ab: 6, wa: -4, two: 1, sf: .5, f1x: 15, f2x: -9 }],
  }); }
  /* два топора: ловит чужой клинок в крест рукоятей, раскрывает крест — и клинка между ними уже нет */
  lay('twin', TW_IDLE, TW_BLOCK, {
    hi: [{ ln: 2, hx: 4, hy: 3, hdy: 1, ax: 12, ay: -11, ab: 4, wa: -40, bx: 17, by: -12, bb: 3, oa: -140, f1x: 11, f2x: -7 }, { ln: 4, hx: 8, hy: 1.4, tw: -.2, hdy: -1, ax: 3, ay: -14, ab: -4, wa: -116, bx: 19, by: -10, bb: 3, oa: -44, f1x: 15, f2x: -9, f2p: -.4 }, { ln: 1, hx: 8, hy: 1.8, tw: -.2, hdy: -1, ax: -5, ay: -12, ab: -4, wa: -152, bx: 19, by: -8, bb: 3, oa: -18, f1x: 15, f2x: -8 }],
    md: [{ ln: 7, hx: 6, hy: 2, hdx: 1, ax: 13, ay: 0, ab: 5, wa: -46, bx: 18, by: -1, bb: 3, oa: -134, f1x: 11, f2x: -7 }, { ln: 5, hx: 9, hy: 1.8, tw: -.2, hdy: -1, ax: 2, ay: -8, ab: 5, wa: -112, bx: 20, by: -4, bb: 2, oa: -36, f1x: 16, f2x: -9, f2p: -.4 }, { ln: 1, hx: 8, hy: 1.8, tw: -.2, hdy: -1, ax: -5, ay: -11, ab: -4, wa: -150, bx: 19, by: -2, bb: 3, oa: 2, f1x: 15, f2x: -8 }],
    lo: [{ ln: 11, hx: 6, hy: 5, hdx: 1, hdy: 2, ax: 12, ay: 9, ab: 4, wa: 24, bx: 18, by: 7, bb: 3, oa: 150, f1x: 12, f2x: -8 }, { ln: 6, hx: 9, hy: 2.8, tw: -.1, ax: 6, ay: 4, ab: 5, wa: -28, bx: 19, by: 0, bb: 3, oa: 40, f1x: 16, f2x: -9, f2p: -.4 }, { ln: 0, hx: 8, hy: 1.6, tw: -.1, hdy: -1, ax: -3, ay: -9, ab: -4, wa: -120, bx: 17, by: -9, bb: 3, oa: -56, f1x: 15, f2x: -8 }],
  }, K2);
  for (const n of ['hi', 'md', 'lo']) ANIM['wdtwin' + n].ch = ANIM['tntwin' + n].ch = CH2;

  /* чужой клинок отбросил мой: руку с оружием уносит назад, щит сам выходит вперёд */
  const back = (n, idle, a, b, KK = K) => { ANIM['rb' + n] = [KK(0, a), KK(.05, b[0], easeOut), KK(.14, b[1], easeOut), KK(.3, b[2]), [.46, idle]]; };
  back('sword', P_IDLE, { ln: 8, hx: 6, hy: 2.4, tw: .7, hdx: 1, ax: 16, ay: 2, ab: 3, wa: -30, bx: -2, by: 7, sf: .5, f1x: 13, f2x: -8 }, [
    { ln: -3, hx: 1, hy: 1.4, tw: -.4, hdx: -2, ax: 2, ay: -14, ab: -4, wa: -140, bx: 8, by: 4, sf: .7, f1x: 9, f1y: -3, f1p: .3, f2x: -8 }, { ln: -9, hx: -2, hy: 2.6, tw: -.9, hdx: -2, ax: -10, ay: -10, ab: -4, wa: -190, bx: 13, by: 1, bb: 3, sf: .85, f1x: 8, f1y: -4, f1p: .4, f2x: -10 }, { ln: -1, hx: -1, hy: 2.6, tw: -.4, ax: -7, ay: 3, ab: 4, wa: -150, bx: 12, by: 4, bb: 3, sf: .75, f1x: 6, f2x: -8 }]);
  ANIM.rbknife = ANIM.rbsword;
  for (const [n, idle] of [['great', GS_IDLE], ['axe', A_IDLE], ['pike', pose(ARMS.spear.hold.idle)]]) back(n, idle, { ln: 8, hx: 6, hy: 2.6, tw: .6, hdx: 1, ax: 14, ay: 3, ab: 3, wa: -34, two: 1, f1x: 13, f2x: -8 }, [
    { ln: -3, hx: 1, hy: 1.6, tw: -.4, hdx: -2, ax: 6, ay: -11, ab: 4, wa: -96, two: 1, f1x: 9, f1y: -3, f1p: .3, f2x: -8 }, { ln: -9, hx: -2, hy: 2.8, tw: -.8, hdx: -2, ax: -1, ay: -11, ab: -4, wa: -134, two: 1, f1x: 8, f1y: -4, f1p: .4, f2x: -10 }, { ln: -2, hx: -1, hy: 2.8, tw: -.4, ax: 3, ay: 0, ab: 5, wa: -108, two: 1, f1x: 6, f2x: -8 }]);
  back('twin', TW_IDLE, { ln: 8, hx: 6, hy: 2.4, tw: .3, hdx: 1, ax: 15, ay: 1, ab: 4, wa: -34, bx: 18, by: 3, bb: 3, oa: -60, f1x: 13, f2x: -8 }, [
    { ln: -3, hx: 1, hy: 1.4, tw: -.3, hdx: -2, ax: -1, ay: -13, ab: -4, wa: -140, bx: 13, by: -8, bb: 3, oa: -104, f1x: 9, f1y: -3, f1p: .3, f2x: -8 }, { ln: -9, hx: -2, hy: 2.6, tw: -.6, hdx: -2, ax: -10, ay: -9, ab: -4, wa: -186, bx: 8, by: -12, bb: 3, oa: -126, f1x: 8, f1y: -4, f1p: .4, f2x: -10 }, { ln: -1, hx: -1, hy: 2.6, tw: -.3, ax: -4, ay: 4, ab: 5, wa: -136, bx: 13, by: 0, bb: 4, oa: -92, f1x: 6, f2x: -8 }], K2); ANIM.rbtwin.ch = CH2;
}
Object.assign(BLEND, { ward: .03, parry: 0, rebuff: 0, fend: .05, foil: .05 }); busyRegen.rebuff = 1;
Object.assign(BUZZ, { foil: [[44, 22, 26], .9], clash: [[20, 14, 26], .7] });

/* ---------- точка касания ---------- */
/* чужое оружие в мире: кисть и остриё. second — оружие дальней руки */
function bladeAt(f, second) { const h = second ? f.hand2 : f.hand, t = second ? f.tip2 : f.tip; return h && t && f.L && f.L.weapon && f.L.weapon !== 'bow' && Math.hypot(t[0] - h[0], t[1] - h[1]) > 8 ? [f.wx(h[0]), f.wy(h[1]), f.wx(t[0]), f.wy(t[1])] : null; }
/* точка на чужом клинке, ближайшая к той, где его хотят встретить. Далёкий клинок сам пройдёт через неё: его довернёт armTo */
function meetAt(a, line, B, f) {
  const F = a.face, k = (a.L && a.L.k) || 1, X = a.x + F * MEET[line][0] * k, Y = a.y + MEET[line][1] * k; if (!B) return [X, Y];
  const dx = B[2] - B[0], dy = B[3] - B[1], u = clamp(((X - B[0]) * dx + (Y - B[1]) * dy) / (dx * dx + dy * dy || 1), .3, 1), qx = B[0] + dx * u, qy = B[1] + dy * u, d = Math.hypot(qx - X, qy - Y), m = f.boss || f.huge ? 11 : 4, q = d < m ? 1 : m / d; return [lerp(X, qx, q), lerp(Y, qy, q)];
}
/* подвести оружие к точке M: кисть встаёт так, чтобы M пришлась на долю at клинка, угол — точно через неё. turn — на сколько градусов можно довернуть */
function armTo(f, p, M, at, turn = 180, near) {
  const k = f.L.k || 1, [, , cx, cy] = spineOf(p, k, !!f.L.solid, f.L.bone), mx = (M[0] - f.x) * f.face, my = M[1] - f.y, len = toolOf(f.L).len * (f.L.wk || k), a = p.wa * RAD; let hx = (mx - Math.cos(a) * len * at - cx) / k, hy = (my - Math.sin(a) * len * at - cy) / k;
  { const r = Math.hypot(hx, hy), m = 15.6; if (r > m) { hx *= m / r; hy *= m / r; } hx = Math.max(hx, 4); } if (near) { const d = Math.hypot(hx - p.ax, hy - p.ay), m = 7; if (d > m) { hx = p.ax + (hx - p.ax) * m / d; hy = p.ay + (hy - p.ay) * m / d; } }
  const vx = mx - cx - hx * k, vy = my - cy - hy * k, w = Math.atan2(vy, vx) / RAD, d = clamp(((w - p.wa) % 360 + 540) % 360 - 180, -turn, turn), r = Math.min(Math.hypot(vx, vy), len * .94), c = Math.cos((p.wa + d) * RAD), s = Math.sin((p.wa + d) * RAD); p.ax = hx; p.ay = hy; p.wa += d; return [f.x + (cx + hx * k + c * r) * f.face, f.y + cy + hy * k + s * r];
}
/* Враг замирает ровно в тот миг, когда его оружие остановили: корпус ещё не провалился за клинком, и клинок лежит на моём.
   Великана не согнёшь: у него доворачивается только оружие */
/* Большого зверя клинок останавливает на полпути: шея сжата, клыки лежат на лезвии. tip — вынос клыков в этой позе, at — где их держит герой */
const tweak = (p, d) => { for (const k in d) p[k] = (p[k] || 0) + d[k]; return p; }, CLAMP = {
  lord: { line: 'hi', at: [31, -47], tip: 37, pose: () => tweak(sample('wSnap', .24), { na: 10, jaw: .2 }) },
  tusk: { line: 'lo', at: [31, -14], tip: 57, pose: () => tweak(sample('vGore', .3), { jaw: .3 }) },
  jowl: { line: 'hi', at: [30, -46], tip: 69, pose: () => tweak(sample('vHook', .26), { na: 50, hd: 36, cx: -4, nl: -2 }) },
};
const clampOf = (f, from) => !f || f.face !== -from ? null : f.lord && f.type === 'warg' ? CLAMP.lord : f.id === 'swine' && f.state === 'atk' && !f.atk.side ? f.atk.cut > 0 ? CLAMP.jowl : CLAMP.tusk : null;
function holdAt(f, M, second, J) {
  const s = f && f.shown; if (!s) return; if (J) { f.lock = J.pose(); return; } if (hound(f)) { f.lock = sample(f.type === 'boar' ? 'vStun' : 'wStun', 0); return; } /* зверя поменьше клинок ловит в пасть и вскидывает на дыбы */ const p = { ...s }, big = f.boss || f.huge; if (M && p.wa !== undefined && !p.flip && !p.ring && !p.rot && bladeAt(f, second)) {
    if (!big) { p.ln = Math.min(p.ln, 3); p.hx = Math.min(p.hx, 0); p.hy = Math.min(p.hy, 4); p.hdx = Math.min(p.hdx, 1); p.hdy = Math.min(p.hdy, 2); p.nod = Math.min(p.nod, 6); p.f1x = Math.min(p.f1x, 10); }
    const at = f.L.k > 2 ? .7 : .62, T = big ? 50 : 90; if (second) { const q = { ...p, wa: p.oa ?? p.wa, ax: p.bx, ay: p.by }; armTo(f, q, M, at, T, true); p.oa = q.wa; p.bx = q.ax; p.by = q.ay; } else armTo(f, p, M, at, T, big); }
  f.lock = p;
}
/* ---------- сталь о сталь ---------- */
/* Сами клинки в этот миг должны быть видны, поэтому вместо шара света — тонкая звезда: её лучи бегут вдоль обоих лезвий.
   Искры живут своей жизнью: медленно летят, даже пока мир стоит, оставляют хвост и отскакивают от земли */
const COLDSPARK = ['#f4fbff', '#a9dcf4', '#4a8ab0'], STEELS = [ramp('#ffffff #fff3b8 #ffc24a #f07a1e #a02c10'), ramp('#ffffff #dff4ff #9fdcff #4c9fd0 #20506e')]; G.shower = [];
function steel(M, dir, w, f, cold) {
  const [x, y] = M, ang = (a, h, t) => h && t ? Math.atan2(a.wy(t[1]) - a.wy(h[1]), a.wx(t[0]) - a.wx(h[0])) : null, a2 = f && f.L ? ang(f, f.hand, f.tip) : null; G.bursts.push({ x, y, steel: true, k: w, n: 0, seed: Math.random() * 99 | 0, a1: ((P.face > 0 ? P.meetA : 180 - P.meetA) || 0) * RAD, a2, c: cold ? COLDSPARK : HOT });
  const n = Math.round(15 * w); for (let i = 0; i < n; i++) { const u = i / n, a = u < .55 ? rnd(-1.15, .5) : u < .8 ? rnd(-2.4, -.7) : rnd(2.4, 3.7), v = rnd(90, 330) * (u < .8 ? 1 : .6) * (.7 + w * .25); const o = rnd(3, 11); G.shower.push({ x: x + Math.cos(a) * o * dir, y: y + Math.sin(a) * o, vx: Math.cos(a) * v * dir, vy: Math.sin(a) * v, t: 0, life: rnd(.24, .72), r: cold && u < .75 ? 1 : 0, b: 0 }); } if (G.shower.length > 260) G.shower.splice(0, G.shower.length - 260);
}
function stepShower(dt) {
  { const q = G.slip; if (q) { q.t += dt; const u = clamp(q.t / .06, 0, 1); q.f.x = lerp(q.x0, q.x1, 1 - (1 - u) ** 2); if (u >= 1 || q.f.dead) G.slip = null; } } /* зверя сносит назад, пока мир стоит */
  if (G.shower.length) { for (const q of G.shower) { q.t += dt; q.vy += 620 * dt; q.vx *= 1 - 1.3 * dt; q.x += q.vx * dt; q.y += q.vy * dt; const g = DEEP ? P.y : ground(q.x); if (q.y > g && q.vy > 0) { q.y = g; q.vy *= -.38; q.vx *= .6; if (++q.b > 2) q.t = 9; } } G.shower = G.shower.filter(q => q.t < q.life); }
  if (G.hush) { G.hush.t += dt; if (G.stop <= 0) G.hush.k -= dt * 3.4; if (G.hush.k <= 0) G.hush = null; }
}
function drawShower(X, Y) { for (const q of G.shower) { const u = q.t / q.life, R = STEELS[q.r], n = clamp(Math.round(Math.hypot(q.vx, q.vy) / 46 * (1 - u * .5)), 1, 7), c = clamp(u * 4.4, 0, 4) | 0, v = Math.hypot(q.vx, q.vy) || 1; for (let i = 0; i < n; i++) { g.fillStyle = css(R[Math.min(4, c + (i > 0 ? 1 : 0) + (i > n * .5 ? 1 : 0))]); g.fillRect(X(q.x - q.vx / v * i), Y(q.y - q.vy / v * i), 1, 1); } } }
/* звезда: четыре луча вдоль лезвий и веер тонких игл; ядро маленькое */
function drawSteel(c, x, y) {
  const u = c.n / 9; if (u >= 1) return; const H = c.c, k = c.k, ray = (a, L, th, from = 0) => { const cs = Math.cos(a), sn = Math.sin(a); for (let i = from; i < L; i++) { const v = i / L, w = v < .3 ? th : 1; g.fillStyle = H[v < .4 ? 0 : v < .75 ? 1 : 2]; g.fillRect(Math.round(x + cs * i - (w >> 1)), Math.round(y + sn * i - (w >> 1)), w, w); } };
  const grow = smooth(u * 5), fade = 1 - smooth((u - .25) / .75), L1 = 30 * k * grow * fade, from = u > .3 ? (u - .3) * 34 * k : 0;
  for (const [a, q] of [[c.a1, 1], [c.a1 + Math.PI, .62], [c.a2 ?? c.a1 + 1.7, .9], [(c.a2 ?? c.a1 + 1.7) + Math.PI, .6]]) ray(a, L1 * q, u < .22 ? 2 : 1, from * q);
  for (let i = 0; i < 9; i++) { const h = hash2(i, c.seed, 3), a = i / 9 * TAU + h * .6, L = 15 * k * (.4 + h) * grow * fade; ray(a, L, 1, 3 + from * .8); }
  const r = u < .1 ? 4 : u < .3 ? 3 : u < .55 ? 2 : u < .8 ? 1 : 0; g.fillStyle = H[0]; for (let j = -r; j <= r; j++) { const w = r - Math.abs(j); g.fillRect(x - w, y + j, w * 2 + 1, 1); }
}
/* мир на миг темнеет по краям: остаются двое и звезда между ними */
let _hush = null;
function drawHush(X, Y, w, h) {
  const q = G.hush; if (!q || G.calm) return; if (!_hush) { _hush = document.createElement('canvas'); _hush.width = _hush.height = 256; const c = _hush.getContext('2d'), r = c.createRadialGradient(128, 128, 12, 128, 128, 128); r.addColorStop(0, 'rgba(6,7,5,0)'); r.addColorStop(.32, 'rgba(6,7,5,.22)'); r.addColorStop(1, 'rgba(6,7,5,.72)'); c.fillStyle = r; c.fillRect(0, 0, 256, 256); }
  const x = X(q.x), y = Y(q.y), R = Math.hypot(w, h) * .8; g.globalAlpha = clamp(q.k, 0, 1) * smooth(q.t * 40 + .5); g.drawImage(_hush, x - R, y - R, R * 2, R * 2); g.globalAlpha = 1;
}
/* пока клинки расходятся, один скребёт по другому */
function scrape(dt) { const q = P.grind; if (!q) return; q.t += dt; if (q.t > .1 || !P.tip || !P.hand) { P.grind = null; return; } const u = lerp(.5, 1, q.t / .1), x = P.wx(lerp(P.hand[0], P.tip[0], u)), y = P.wy(lerp(P.hand[1], P.tip[1], u)); for (let i = 0; i < 2; i++) G.shower.push({ x, y, vx: rnd(-40, 130) * P.face, vy: rnd(-170, 10), t: 0, life: rnd(.14, .36), r: 0, b: 0 }); }

/* ---------- герой ---------- */
/* мера: защищаясь, герой сам отступает или подступает так, чтобы клинки встретились серединой. Возвращает скорость или null, если мерить не с кем */
const hound = f => f.type === 'warg' || f.type === 'boar', muzzle = f => 31 + 30 * (f.k || 1);
function measure(f) { const a = f && !f.dead && f.state === 'atk' && f.atk; if (!a || Math.sign(f.x - P.x) !== P.face) return null; const d = Math.abs(f.x - P.x); if (f.id === 'swine') return d > 112 || a.side || a.unblock ? null : clamp((d - a.hi + 9) * 15, -220, 0); if (f.boss || f.huge || !f.L && !hound(f)) return null; return d > 84 ? null : clamp((d - (f.L ? clamp(a.reach || 42, 36, 52) : (a.reach || 36) - 3) + 1) * 15, -190, 60); /* отступить дальше его досягаемости нельзя: тогда нечего отбивать */ }
/* сталь встретилась — тела расходятся на длину рук */
function stepApart(f, from, J) {
  if (J) { const need = clamp(J.at[0] + J.tip - Math.abs(f.x - P.x), -16, 46), own = clamp(need * .3, 0, 9), px = P.x - from * own; if (own && !nearPit(px, 6)) P.x = px; const x1 = f.x + from * (need - own); G.slip = { f, x0: f.x, x1: f.bounds ? f.bounds(x1, 1) : clamp(x1, Math.min(f.x, f.lo), Math.max(f.x, f.hi)), t: 0 }; FX.dust(f.x, 8, 14, 60); return; }
  if (!f || f.boss || f.huge || !f.L && !hound(f)) return; const W = f.L && toolOf(f.L), k = f.L ? clamp(53 + clamp(((W && W.len || 24) * (f.L.wk || f.L.k || 1) - 24) * .3, 0, 9) - Math.abs(f.x - P.x), 0, 15) : clamp(muzzle(f) - Math.abs(f.x - P.x), 0, 30); if (!k) return; const fx = f.x + from * k * (f.L ? .6 : .72), px = P.x - from * k * (f.L ? .4 : .28);
  f.x = DEEP ? blocked(f.x, fx, f.y, Math.min(12, f.r), 24) : clamp(fx, Math.min(f.x, f.lo), Math.max(f.x, f.hi)); if (DEEP) P.x = blocked(P.x, px, P.y, 8, 38, 13); else if (!nearPit(px, 6)) P.x = px;
}
/* летящее клинок встречает на вытянутой руке, а не у груди */
const bladeOut = q => P.state === 'ward' && P.wardT > .03 && P.wardT < P.wardW && !P.air && (q.x - P.x) * P.face > 0 && q.vx * P.face < 0 ? 33 : 0;
/* поза защиты: черта выбирается в миг нажатия */
function wardPose(A, t) { const n = schoolOf(A); if (!n) return sample('ward', t); const p = sample('wd' + n + (P.line || 'md'), t); if (P.wardT < P.wardW) p.gleam = 1 - P.wardT / Math.max(.01, P.wardW); return p; }
function turnPoseOf(A, t) { const n = schoolOf(A); if (!n) return sample('parry', t); const p = sample('tn' + n + (P.line || 'md'), t); unbend(p, t, .08); return p; }
function rebuffPose(A, t) { const n = schoolOf(A) || 'sword', p = sample('rb' + n, t * (P.brief ? 1.5 : 1)); unbend(p, t, .05); return p; }
/* поправка, с которой оружие встретило чужое, сходит на нет, пока клинок уводит его */
function unbend(p, t, T) { const m = P.meet; if (!m) return; const k = 1 - smooth(t / T); if (k <= 0) return; p.ax += m[0] * k; p.ay += m[1] * k; p.wa += m[2] * k; if (p.oa !== undefined) { p.bx += m[0] * k; p.by += m[1] * k; } }
/* сталь встретилась: возвращает точку. name — движение героя с этого мига */
function crossBlades(f, from, name, line, own, it) {
  const J = own ? null : clampOf(f, from); if (J) line = J.line; stepApart(f, from, J); const A = arm(), n = schoolOf(A) || 'sword', a = f && f.atk, two = !own && !!(a && a.smear2 && !a.smear), B = f && bladeAt(f, two); P.line = line; let M = J ? [P.x + P.face * J.at[0], P.y + J.at[1]] : it ? [P.x + P.face * clamp(Math.abs(it.x - P.x), 24, 36), P.y + clamp(it.y - P.y, MEET[line][1] - 10, MEET[line][1] + 9)] : meetAt(P, line, B, f);
  const p = sample(name + n + (name === 'rb' ? '' : line), 0), ax = p.ax, ay = p.ay, wa = p.wa; if (name === 'rb') { const [u, w] = STOPT[line]; p.ay += u; if (A.off) p.by += u; else p.wa += n === 'pike' && line === 'md' ? -10 : w; } /* мой удар остановили там, где он шёл */
  if (A.off) { const [, , cx, cy] = spineOf(p, 1), x = cx + (p.ax + p.bx) / 2, y = cy + (p.ay + p.by) / 2 - (line === 'lo' ? -7 : 9), dx = clamp((M[0] - P.x) * P.face - x, -4, 4), dy = clamp(M[1] - P.y - y, -5, 5); P.meet = [dx, dy + p.ay - ay, 0]; M = [P.x + (x + dx) * P.face, P.y + y + dy]; } /* крест рукоятей подходит к клинку целиком */
  else { M = armTo(P, p, M, BIND[n]); P.meet = [p.ax - ax, p.ay - ay, p.wa - wa]; }
  if (name === 'rb') { P.lock = { ...p }; if (A.off) { P.lock.ax += P.meet[0]; P.lock.bx += P.meet[0]; P.lock.ay += P.meet[1] - (p.ay - ay); P.lock.by += P.meet[1] - (p.ay - ay); } }
  P.meetA = p.wa + (A.off ? 90 : 0); if (f) { holdAt(f, B && M, two, J); if (f.lock) f.lock.smear = f.lock.smear2 = null; f.arc = []; f.arcL = []; } P.arc = []; P.arcL = []; /* следы замахов гаснут: в этот миг видны сами клинки */ P.grind = { t: 0 }; return M;
}
/* где клинок героя застала чужая сталь: поправка высоты кисти и угла */
const STOPT = { hi: [-11, 8], md: [0, 14], lo: [7, 62] };
/* клинки сшиблись: оба ударили разом, никто не ранен, обоих откинуло */
/* простой удар сшибается с простым, сильный — с тяжёлым. Кого мой удар всё равно бы не сбил, с тем клинки сойдутся чуть раньше: это лучше, чем обменяться ранами */
const crossed = (f, a, h) => !a.over && !f.boss && !f.huge && !h.side && !G.lesson && !(f.metT > G.t - 2.6) && f.state === 'atk' && f.atk && !a.airy && !!(a.heavy || a.breaks) === !!f.atk.big && f.face === -P.face && f.done !== true && !f.atk.unblock && f.atk.parry !== false && !f.atk.spin && f.dist() < f.atk.reach + 8 && f.t > f.atk.from - (f.poise > a.poise ? .13 : .085) && f.t < f.atk.to && !!bladeAt(f, !!(f.atk.smear2 && !f.atk.smear));
function clashWith(f, a) {
  const dir = P.face, big = !!f.atk.big, M = crossBlades(f, dir, 'rb', lineOf(a.cut, a.thrust)); f.done = true; f.metT = G.t; f.poise -= a.poise * .5; pSet('rebuff'); P.brief = !big; P.vx = -dir * (big ? 170 : 120); P.st -= 5; P.stLock = .5; f.set('hurt'); f.re = 'dReel'; f.hurtDur = big ? .6 : .48; f.plan = []; f.lift = 0; f.vx = dir * (f.heavyBody ? 74 : 120); f.cool = rnd(.3, .65);
  steel(M, dir, big ? 1.7 : 1.2, f); if (big) { steel(M, -dir, 1.1, f); G.bursts.pop(); G.hush = { x: M[0], y: M[1], t: 0, k: .7 }; FX.dust(P.x - dir * 6, 6, 8, 50); FX.dust(f.x + dir * 6, 6, 8, 50); } FX.ring(M[0], M[1], big ? 44 : 30, '#fff3c4', .2); G.rings[G.rings.length - 1].thin = 7; lamp(M[0], M[1], big ? 104 : 84, '#b9803a', .2); snd('clash', M[0], big ? 1.3 : 1); buzz('clash'); freeze(G.calm ? .06 : big ? .15 : .1); shake(big ? 4 : 2.2); zoom(M[0], M[1], .04); G.jit = null; G.clashes = (G.clashes | 0) + 1;
}
/* враг отбил мой клинок */
function rebuffed(f, a, dir) {
  const M = crossBlades(f, dir, 'rb', lineOf(a.cut, a.thrust, a.low), true); pSet('rebuff'); P.brief = false; P.vx = -dir * 105; P.st -= 10; P.stLock = .6; P.jolt(-dir, .5);
  steel(M, -dir, 1.3, f, true); G.hush = { x: M[0], y: M[1], t: 0, k: .6 }; FX.ring(M[0], M[1], 38, '#d8f0ff', .22); G.rings[G.rings.length - 1].thin = 3; lamp(M[0], M[1], 90, '#4f8fb8', .24); snd('foil', M[0]); buzz('foil'); freeze(G.calm ? .07 : .12); shake(2.4); kick(-dir * 5); zoom(M[0], M[1], .05); shout(f, 'Отбил!', hex('#bfe4ff')); G.floats[G.floats.length - 1].t = .08; G.foiled = (G.foiled | 0) + 1;
  if (!G.seen.foil) { G.seen.foil = 1; hint(V.touch ? 'Он ответит. Жми щит!' : 'Он ответит — ' + (I.pad ? 'LB' : 'L'), 'его удар тоже можно отбить', 3.4); }
}
/* короткая подсказка над героем: одна и та же рамка, что у прыжка */
function hint(s, sub, dur = 5) { if (G.lesson) return; G.tip = { t: 0, s, sub, dur }; }


/* ---------- враги ---------- */
/* Стойка: клинок стоит между нами, свободная ладонь у обуха, колени согнуты. Отвод: клинок уносит мой удар вверх и сам
   оказывается за плечом — оттуда же начинается ответ */
{
  const fend = (n, idle, w, b, KK = K) => { ANIM[n + 'Fend'] = [[0, idle], KK(.06, w, easeOut), KK(.16, { ...w, hy: w.hy + .6, ax: w.ax - 1 })]; ANIM[n + 'Foil'] = [KK(0, w), KK(.055, b[0], easeOut), KK(.16, b[1], easeOut), KK(.24, { ...b[1], ax: b[1].ax - 1 })]; };
  fend('d', D_IDLE, { ln: 3, hx: -1, hy: 3, tw: .3, hdx: 1, hdy: 1, ax: 14, ay: 0, ab: 5, wa: -76, bx: 13, by: -7, bb: 4, nod: 2, jaw: .2, op2: .6, f1x: 8, f2x: -8 }, [
    { ln: 8, hx: 5, hy: 2, tw: .9, hdx: 1, ax: 17, ay: -8, ab: 3, wa: -34, bx: 1, by: 2, nod: 0, jaw: .8, op2: 1, f1x: 14, f2x: -8, f2p: -.5 }, { ln: -2, hx: 0, hy: 2, tw: -.6, ax: -6, ay: -12, ab: -5, wa: -140, bx: 13, by: 1, nod: -4, jaw: .5, op2: 1, f1x: 10, f2x: -8 }]);
  fend('r', R_IDLE, { ln: 3, hx: -1, hy: 3.4, tw: .1, hdx: .6, hdy: 1, ax: 12, ay: 1, ab: 5, wa: -72, two: 1, nod: 0, jaw: .3, f1x: 9, f2x: -8 }, [
    { ln: 9, hx: 5, hy: 2.4, tw: .8, hdx: 1, ax: 16, ay: -7, ab: 3, wa: -30, two: 1, nod: 0, jaw: .9, f1x: 15, f2x: -9, f2p: -.5 }, { ln: -4, hx: -1, hy: 1.6, tw: -.6, ax: -3, ay: -13, ab: -5, wa: -146, two: 1, nod: -6, jaw: .8, f1x: 9, f2x: -8 }]);
  fend('z', Z_IDLE, { ln: 4, hx: 0, hy: 3.4, hdx: .6, hdy: 1, ax: 12, ay: -1, ab: 5, wa: -50, bx: 16, by: -2, bb: 4, oa: -130, nod: 0, jaw: .4, f1x: 9, f2x: -8 }, [
    { ln: 7, hx: 6, hy: 2, tw: -.1, hdx: 1, ax: 5, ay: -10, ab: 4, wa: -104, bx: 19, by: -7, bb: 3, oa: -44, nod: 0, jaw: 1, f1x: 15, f2x: -8, f2p: -.5 }, { ln: 0, hx: 4, hy: 3, tw: -.2, ax: -8, ay: -9, ab: -5, wa: -148, bx: 5, by: -10, bb: -5, oa: -130, nod: -6, jaw: .8, f1x: 16, f2x: -9 }], K2);
  ANIM.zFend.ch = ANIM.zFoil.ch = CH2;
  fend('j', J_FIRE, { ln: 3, hx: -.6, hy: 2.8, tw: .1, hdx: .8, hdy: .8, ax: 10.5, ay: 1, ab: 4, wa: -70, two: 1, nod: 1, f1x: 8.4, f2x: -7 }, [
    { ln: 8, hx: 4, hy: 2.6, tw: .7, hdx: 1, ax: 14, ay: -4, ab: 3, wa: -32, two: 1, nod: 2, jaw: .7, f1x: 12, f2x: -8, f2p: -.4 }, { ln: 0, hx: -1, hy: 3, tw: -.6, hdx: .2, ax: -5, ay: -3, ab: 5, wa: -144, two: 1, nod: 0, jaw: .6, f1x: 7.6, f2x: -7.4 }]);
}
/* read — после скольких моих ударов подряд он ловит ритм; skill — как часто успевает; wait — как часто сам встаёт и ждёт; after — как часто закрывается клинком сразу после своей связки; reply — чем отвечает [удар, с какого мига] */
const FENCE = {
  draugr: f => f.green || f.raised ? null : f.helm ? { read: 2, skill: .7, wait: .55, after: .34, reply: [DR.slash, .33] } : { read: 2, skill: .4, wait: .16, after: .16, reply: [DR.slash, .3] },
  huscarl: f => f.raged ? { read: 2, skill: .6, wait: .5, after: .42, reply: [HU.hew, .27] } : null,
  berserk: () => ({ read: 2, skill: .6, wait: .24, after: .2, reply: [BZ.cross, .2] }),
};
Object.assign(Foe.prototype, {
  /* каждый кадр: не пора ли подставить клинок. Возвращает true, если подставил */
  ponder(dt) {
    const rage = !!this.raged; if (this.wits === undefined || this.witsOf !== rage) { this.witsOf = rage; this.wits = FENCE[this.type] ? FENCE[this.type](this) : null; this.waitT = rage ? rnd(0, 1) : rnd(.7, 2.2); } const q = this.wits; if (!q || !this.aware || this.dead || P.state === 'die' || G.lesson || !(G.taken.parry || G.lessons || G.noLesson || LAND.id !== 'road')) return false; /* сперва герой учится сам */
    this.read = Math.max(0, (this.read || 0) - dt * .34); this.waitT -= dt; const s = this.state, a = ATK[P.state], F = this.toP(), d = this.dist(), done = this.was0 === 'atk'; this.was0 = s; if (this.alt > 0 || this.far() || s !== 'chase' && !(s === 'hurt' && this.t > .1)) return false;
    /* удар уже идёт: узнал ритм — встретит */
    if (a && !a.heavy && !a.breaks && !a.airy && P.hits && this.tried !== P.hits && this.read >= q.read && P.face === -F && d < a.reach + this.r + 8 && P.t > .02 && P.t < (a.hits || [a])[0].from - .02) { this.tried = P.hits; if (Math.random() < q.skill) { this.face = F; this.fend(.36); return true; } return false; }
    /* отбил своё и закрылся: рубить в ответ наотмашь уже поздно */
    if (s === 'chase' && done && d > 22 && d < 66 && P.face === -F && Math.random() < q.after) { this.waitT = rnd(4, 7); this.face = F; this.fend(rnd(.6, 1.05), true); return true; }
    if (s === 'chase' && this.waitT <= 0 && d > 26 && d < 60 && this.cool < .4 && token(this)) { this.waitT = rnd(4, 7.5); if (Math.random() < q.wait) { this.face = F; this.fend(rnd(.95, 1.45), true); return true; } }
    return false;
  },
  /* поднял клинок. long — встал сам и ждёт: тогда виден холодный блик */
  fend(T, long) { this.set('fend'); this.fendT = T; this.long = !!long; this.plan = []; this.lift = 0; snd('wardB', this.x, long ? 1 : .6); if (long && !G.seen.fend) { G.seen.fend = 1; hint('Синий блик — ждёт удара', 'бей сильно, обойди или пережди', 4.6); } },
  fending(dt) {
    const d = this.dist(), F = this.toP(), tick = (this.t - .1) / .44; this.vx = this.long && d > 38 && F === this.face ? lerp(this.vx, this.face * 15, .1) : this.vx * .8; if (this.t < .22) this.face = F;
    if (this.long && this.tip && Math.floor(tick) !== Math.floor(tick - dt / .44)) FX.glint(this.wx(this.tip[0]), this.wy(this.tip[1]), 'cold');
    if (this.t > this.fendT || F !== this.face && this.t > .3 || d > 96) { this.cool = this.long ? rnd(0, .2) : rnd(.1, .4); this.set('chase'); }
  },
  /* отбил: клинок героя в сторону, и сразу ответ */
  foil(o) { this.set('foil'); this.read = 0; this.vx = o.dir * 30; this.bar = Math.max(this.bar, 1.5); this.waitT = rnd(4, 7); },
  foiling() { this.vx *= .8; if (this.t < .15) return; const q = this.wits; if (q && !this.far() && this.dist() < 84) { this.start(q.reply[0]); this.t = q.reply[1]; } else { this.cool = .2; this.set('chase'); } },
  /* сильный удар сносит поднятый клинок */
  beaten(o) { this.set('stun'); this.stunDur = 1.6; this.trip = false; this.read = 0; this.plan = []; this.vx = o.dir * 90; shout(this, 'Стойка сбита', C.spark[1]); snd('blockBig', this.x); FX.sparks(this.x - o.dir * 14, this.y - 30, -o.dir, 14); },
  /* чьими движениями защищается: своими у каждого */
  fencePose() {
    const n = this.raged ? 'r' : this.L.off ? 'z' : 'd', p = sample(n + (this.state === 'foil' ? 'Foil' : 'Fend'), this.t); if (this.state === 'fend') { const b = Math.sin(G.t * 3.4 + this.home); p.ay += b * .4; p.wa += b * 1.8; p.sy += b * .3; if (Math.abs(this.vx) > 5) gait(p, this.ph, this.vx, 1, { sa: 0, sb: 0 }); }
    else if (this.t < .13) p.smear = { floor: this.oy + 1, life: .09, c: this.L.weapon }; p.nod += this.gaze || 0; return p;
  },
  paint(p, key) {
    if (this.state === 'fend' || this.state === 'foil') { const q = this.fencePose(); if (p.noShield) q.noShield = true; p = q; key = this.state; }
    else if (this.state === 'stun' && this.flung && !this.trip && this.t < .12 && this.L.weapon && WEAPON[this.L.weapon]) p.smear = { floor: this.oy + 1, life: .09, c: this.L.weapon }; /* отбитое оружие улетает со следом */
    Actor.prototype.paint.call(this, p, key);
  },
});

/* ---------- Торгрим без щита: огромный меч стоит стеной ---------- */
{
  const act = Torgrim.prototype.act, guard = Torgrim.prototype.guard, draw = Torgrim.prototype.draw;
  Object.assign(Torgrim.prototype, {
    act(s, dt, d) {
      if (s === 'fend') {
        const F = this.toP(), tick = (this.t - .16) / .46; this.vx = d > 74 ? lerp(this.vx, this.face * 20, .1) : this.vx * .84; if (this.t < .3) this.face = F; if (this.tip && Math.floor(tick) !== Math.floor(tick - dt / .46)) { FX.glint(this.wx(this.tip[0]), this.wy(this.tip[1]), 'cold'); G.glints[G.glints.length - 1].big = true; }
        if (this.t > this.fendT || F !== this.face && this.t > .4 || d > 130) { this.cool = rnd(0, .15); this.set('idle'); } return;
      }
      if (s === 'foil') { this.vx *= .84; if (this.t > .2) { this.begin(JA.cross); this.t = .2; } return; }
      if (s === 'idle' && this.phase === 2 && P.state !== 'die') { this.waitT = (this.waitT ?? rnd(4, 7)) - dt; this.read = Math.max(0, (this.read || 0) - dt * .3); if (this.cool > 0 && d < 92 && (this.waitT <= 0 || this.read >= 3 && this.cool > .1)) { this.waitT = rnd(7, 12); this.read = 0; this.face = this.toP(); this.set('fend'); this.fendT = rnd(1, 1.5); snd('wardB', this.x, 1.4); if (!G.seen.fend) { G.seen.fend = 1; hint('Синий блик — ждёт удара', 'бей сильно, обойди или пережди', 4.6); } return; } }
      act.call(this, s, dt, d);
    },
    guard(o) {
      if (this.state !== 'fend' || o.crit || o.dir !== -this.face) { if (this.phase === 2 && !o.heavy) this.read = (this.read || 0) + 1; return guard.call(this, o); } this.dmgT = Math.max(this.dmgT, G.t - 1.3);
      if (o.heavy || !o.blade) { this.poise -= o.poise * 1.5; this.plan = []; snd('blockBig', this.x); FX.sparks(this.x + this.face * 26, this.y - 40, -o.dir, 18); this.hp = Math.max(1, this.hp - Math.round(o.dmg * .5)); this.checkPoise(); if (this.state !== 'kneel') { this.set('recoil'); this.vx = o.dir * 70; FX.text(this.x, this.y - this.tall - 12, 'Стойка сбита', C.spark[1]); } return 'hit'; }
      this.set('foil'); this.read = 0; this.vx = o.dir * 20; return 'parry';
    },
    draw() { const s = this.state; if (s !== 'fend' && s !== 'foil') return draw.call(this); this.L = LOOK[this.lit ? 'jarlFire' : 'jarlBare']; const p = sample(s === 'foil' ? 'jFoil' : 'jFend', this.t), b = Math.sin(G.t * 2.6); if (s === 'fend') { p.sy += b * .3; p.ay += b * .3; p.wa += b; if (Math.abs(this.vx) > 5) gait(p, this.ph, this.vx, 2.6, { sa: 0, sb: 0, sway: 1, lift: 3 }); } else if (this.t < .16) p.smear = { floor: this.oy + 1, life: .11, c: this.lit ? 'jarlFire' : 'jarl' }; this.paint(p, s); },
  });
}

/* ---------- блеск на лезвии ---------- */
/* тёплая искра бежит по моему клинку, пока он ещё может отбить; холодная — по чужому, пока он ждёт моего */
function drawGleams(X, Y, vis) {
  const run = (a, h, t, u, c, core) => { if (!h || !t) return; const x0 = a.wx(h[0]), y0 = a.wy(h[1]), dx = a.wx(t[0]) - x0, dy = a.wy(t[1]) - y0, n = Math.hypot(dx, dy); if (n < 6) return; for (let i = -5; i <= 5; i++) { const q = lerp(.2, 1, u) + i / n; if (q < .16 || q > 1.02) continue; g.globalAlpha = 1 - Math.abs(i) / 6; g.fillStyle = Math.abs(i) < 2 ? core : c; g.fillRect(X(x0 + dx * q), Y(y0 + dy * q), 1, 1); } g.globalAlpha = 1; };
  if (P.state === 'ward' && P.wardT < P.wardW && schoolOf(arm())) { const u = P.wardT / Math.max(.05, P.wardW); run(P, P.hand, P.tip, u, '#ffd98a', '#fffdf0'); if (P.tip2) run(P, P.hand2, P.tip2, u, '#ffd98a', '#fffdf0'); }
  for (const f of vis) if (f.state === 'fend' && !f.dead) { const u = (f.t * 1.7) % 1; run(f, f.hand, f.tip, u, '#8fd4f4', '#f4fbff'); if (f.tip2) run(f, f.hand2, f.tip2, u, '#8fd4f4', '#f4fbff'); }
}
