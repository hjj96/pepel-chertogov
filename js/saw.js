'use strict';
/* Рудничная пила цвергов. Полотно сидит на латунном шарнире: сложенное лежит вдоль рукояти гладким обухом наружу —
   это тесак, короткий и скорый; раскрытое выносит вперёд зубья — это пила, длинная и злая. Облик меняет «Сильный»,
   прямо посреди связки. Ни одного готового кадра: полотно поворачивается само, а рисунок складывается на ходу */

/* ---------- полотно и рукоять ---------- */
/* H — где шарнир на рукояти, Q — шаг поворота полотна в градусах, shut — на сколько оно складывается, len — длина полотна от шарнира */
const SAWP = { px: 8, py: 7, H: 30, Q: 6, shut: 165, len: 30, st: ramp('#15191b #283034 #434d50 #667170 #98a29b #d3d9c8'), br: ramp('#2c1a08 #65421a #a3762a #dcae4e #ffe79a'), ru: ramp('#33180d #6a3216 #97502a #c07638'), hide: ramp('#24130a #55311a #8d5a30 #b98350') };
/* рукоять: ясень в коже, латунное яблоко с ремешком; гнездо шарнира на конце */
const sawHaft = () => made0('sawhaft', () => {
  const b = new Buf(36, 20), y = 5, { br, hide, st } = SAWP, w = PAL.wood; b.rect(3, y, 26, 3, w[2]); b.rect(3, y, 26, 1, w[5]); b.rect(3, y + 2, 26, 1, w[1]);
  for (let x = 4; x < 17; x++) for (let j = 0; j < 3; j++) { const s = (x + j) % 3; b.set(x, y + j, hide[clamp((s === 0 ? 0 : s === 1 ? 2 : 1) + (j === 0 ? 1 : j === 2 ? -1 : 0), 0, 3)]); }
  b.rect(17, y - 1, 1, 5, br[2]); b.set(17, y - 1, br[4]); b.set(17, y + 3, br[0]); b.rect(0, y - 1, 3, 5, br[2]); b.rect(0, y - 1, 3, 1, br[4]); b.rect(0, y + 3, 3, 1, br[0]);
  b.path([1, y + 4, 0, y + 8, 2, y + 11], hide[1]); b.path([2, y + 4, 4, y + 8, 3, y + 10], hide[2]); b.set(2, y + 12, br[3]); b.set(3, y + 11, br[3]);
  b.poly([22, y, 28, y - 2, 33, y, 33, y + 3, 28, y + 5, 22, y + 3], (x, v) => st[v < y ? 4 : v < y + 2 ? 3 : 2]); return b;
});
/* полотно лежит остриём вправо, шарнир в точке 6,11. Верхняя кромка — гладкий обух, им рубит тесак; нижняя — зубья */
const sawPlate = () => made0('sawplate', () => {
  const b = new Buf(40, 20), { st, br, ru } = SAWP, X0 = 1, X1 = 35, top = x => x < 5 ? 7 - (x - 1) * 1.1 : 2.6 - Math.sin(clamp((x - 5) / 20, 0, 1) * Math.PI) * .9 + Math.pow(Math.max(0, x - 15) / 20, 1.5) * 7, bot = x => 13.4 - Math.max(0, x - 31) * .9 - x * .02;
  for (let x = X0; x <= X1; x++) { const a = rn(top(x)), z = rn(bot(x)); for (let y = a; y <= z; y++) { const v = (y - a) / Math.max(1, z - a), n = vnoise(x / 3, y / 2, 8), d = y - a; let k = d === 0 ? 5 : d === 1 ? 4 : v < .55 ? 3 : 2; if (d > 1) k += n > .7 ? .6 : n < .28 ? -.8 : 0; let c = st[clamp(rn(k), 0, 5)]; if (v > .6 && n > .56) c = ru[n > .74 ? 2 : 1]; b.set(x, y, c); } }
  /* дол и три руны мастера */ b.rect(11, 9, 17, 1, st[1]); for (const [x, q] of [[13, [0, 0, 0, 3, 2, 1]], [18, [0, 3, 0, 0, 2, 2]], [23, [0, 0, 0, 3, 2, 0]]]) b.path(q.map((v, i) => i & 1 ? 5 + v : x + v), br[2]);
  /* зубья крупные, наклонены к рукояти: тянут на себя */
  for (let i = 0; i < 7; i++) { const xa = 4.6 + i * 4.2, ya = 13.4; b.poly([xa, ya, xa + 4, ya, xa - .4, ya + 4], (x, y) => st[x < xa + .8 ? 4 : y > ya + 1.6 ? 3 : 2]); b.set(rn(xa - .4), rn(ya + 2.8), st[5]); } return b;
});
/* сборка: угол полотна к рукояти идёт ступенями, каждая рисуется один раз. Холст обрезан по рисунку */
const SAWART = new Map();
function sawArt(k) {
  const P0 = SAWP, a = rn((1 - clamp(k, 0, 1.04)) * P0.shut / P0.Q) * P0.Q; let o = SAWART.get(a); if (o) return o;
  const n = 92, c = new Buf(n, n), h = sawHaft(), cx = 46, cy = 46, y0 = cy - 6; spin(c, sawPlate(), cx + .5, cy + .5, 6, 11, a * RAD); c.blit(h, cx - P0.H, y0);
  const { br } = P0; c.ellipse(cx + .5, cy + .5, 3.3, 3.3, br[0]); c.ellipse(cx + .2, cy + .2, 2.5, 2.5, (x, y) => br[x + y < cx * 2 ? 4 : x + y < cx * 2 + 2 ? 3 : 1]); c.set(cx, cy, br[0]);
  for (let i = 0; i < 3; i++) { const q = (i / 3 * 360 + a) * RAD; c.set(rn(cx + Math.cos(q) * 3.4), rn(cy + Math.sin(q) * 3.4), br[3]); }
  let x0 = n, x1 = 0, y1 = 0, y2 = n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (c.d[y * n + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y2 = Math.min(y2, y); y1 = Math.max(y1, y); }
  const b = new Buf(x1 - x0 + 1, y1 - y2 + 1); b.blit(c, -x0, -y2); const u = clamp(1 - a / P0.shut, 0, 1), arm = P0.H - P0.px; o = { b, px: cx - P0.H + P0.px - x0, py: cy - y2 + .5, len: arm + lerp(4, P0.len - 1, u), hw: lerp(6, 6, u), hb: lerp(4, 7, u) }; SAWART.set(a, o); return o;
}

/* ---------- облик ---------- */
/* form — чем герой бьёт сейчас: 0 тесак, 1 пила. k — насколько полотно раскрыто, to — куда идёт. spin — раскручено в диск, a — оборот диска, wet — кровь на зубьях */
const SAW = { form: 0, k: 0, to: 0, v: 0, spin: 0, a: 0, wet: 0, due: null }, SAWHAFT = { b: sawHaft(), px: SAWP.px, py: SAWP.py, len: SAWP.H - SAWP.px, hw: 5, hb: 5 };
const sawTool = (p, L) => L.saw.spin > .02 ? SAWHAFT : sawArt(L.saw.k);
WEAPON.saw = sawArt(1); WEAPON.sawShut = sawArt(0); TRAIL.saw = TRAIL.sawShut = [[250, 244, 226], [184, 150, 120]]; GRIP.saw = GRIP.sawShut = [-6, 14, 8];
QUIVER.push('saw'); PRIZES.push('saw'); HOWTO.saw = 'Её не выпускает из рук рудокоп, который пилит всё подряд.';
/* полотно пошло: щелчок упора, искры с шарнира, а набор ударов сменится со следующим движением */
function sawTurn(to, q = SAW) {
  if (q.to === to) return; q.to = to; snd(to ? 'sawOut' : 'sawIn');
  if (q !== SAW) return;
  q.due = to; P.leave = sawSet; buzz('hit');
  // Ось латунного шарнира в последней видимой позе перед щелчком.
  const h = P.hand, t = P.tip;
  if (!h || !t) return;
  const u = (SAWP.H + .5 - SAWP.px) / sawArt(q.k).len;
  const x = P.wx(lerp(h[0], t[0], u)), y = P.wy(lerp(h[1], t[1], u));
  FX.sparks(x, y, P.face, 6); lamp(x, y, 40, '#ffd08a', .1);
}
function sawSet() { const q = SAW; if (q.due === null) return; q.form = q.due; q.due = null; if (BAG.arm === 'saw' && !G.fall) { for (const n in ATK) delete ATK[n]; Object.assign(ATK, arm().mv); } }
/* шарнир с упором: полотно долетает, чуть отскакивает и встаёт */
function sawSwing(q, dt) { q.v += ((q.to - q.k) * 1500 - q.v * 46) * dt; q.k += q.v * dt; if (q.to && q.k > 1.03) { q.k = 1.03; q.v *= -.3; } else if (!q.to && q.k < -.03) { q.k = -.03; q.v *= -.3; } if (Math.abs(q.to - q.k) < .004 && Math.abs(q.v) < .3) { q.k = q.to; q.v = 0; } }

/* ---------- движения ---------- */
/* тесак рубит от локтя, коротко, как мясник. Пила ложится на врага всей длиной, а потом её тянут на себя — рвут зубья, а не взмах */
const SO_IDLE = pose({ ln: 1, hx: -.4, hy: 1.6, tw: -.3, ax: 5, ay: 8, ab: 6, wa: -132, two: 1, f1x: 6, f2x: -7 }), SO_BLOCK = pose({ hy: 2.6, ln: -1, tw: -.3, ax: 9, ay: 8, ab: 5, wa: -64, two: 1, f1x: 7, f2x: -8 });
{
  const C1 = { ln: 11, hx: 7, hy: 3.6, tw: .9, hdx: 1, hdy: 2, ax: 14, ay: 11, ab: 3, wa: 58, bx: -6, by: 7, f1x: 14, f2x: -9, f2p: -.3 }, C2 = { ln: 1, hx: 7, hy: .4, tw: .6, hdy: -.6, ax: 8, ay: -13, ab: 4, wa: -104, bx: -8, by: 8, f1x: 14, f2x: -6, f2p: -.3 }, C3 = { ln: 15, hx: 9, hy: 5, tw: 1, hdx: 2, hdy: 3, ax: 14, ay: 12, ab: 3, wa: 62, bx: -9, by: 6, f1x: 17, f2x: -10, f2p: -.4 };
  const W1 = { ln: 13, hx: 9, hy: 5.6, tw: 1, hdx: 2, hdy: 2, ax: 18, ay: 6, ab: 1, wa: 14, two: 1, f1x: 19, f2x: -12, f2p: -.6 }, W1b = { ln: -4, hx: 3, hy: 5, tw: -.5, hdx: -1, hdy: 1, ax: 0, ay: 9, ab: 6, wa: 16, two: 1, f1x: 18, f1p: .3, f2x: -11 }, W2 = { ln: -9, hx: 0, hy: 3.4, tw: -.8, hdx: -2, ax: -6, ay: 1, ab: 6, wa: -14, two: 1, f1x: 17, f1p: .35, f2x: -10 };
  Object.assign(ANIM, {
    /* ---- тесак ---- */
    sc1: [[0, P_IDLE], K(.045, { ln: -3, hx: -2, hy: 1.6, tw: -.7, hdx: -.6, ax: -5, ay: -11, ab: -5, wa: -148, bx: 12, by: 4, sf: .6, f1x: 5, f1y: -3, f2x: -7 }, easeOut), K(.07, { ln: -5, hx: -2, hy: 1.8, tw: -1, hdx: -1, ax: -7, ay: -13, ab: -5, wa: -172, bx: 13, by: 3, sf: .6, f1x: 7, f1y: -5, f2x: -8 }, easeOut), K(.125, { ln: 13, hx: 8, hy: 4, tw: 1, hdx: 2, hdy: 2, ax: 17, ay: 5, ab: 2, wa: 34, bx: -8, by: 6, f1x: 15, f2x: -9, f2p: -.6 }, whip), K(.17, { ln: 14, hx: 8, hy: 4.8, tw: 1, hdx: 2, hdy: 3, ax: 14, ay: 11, ab: 3, wa: 62, bx: -9, by: 6, f1x: 15, f2x: -9, f2p: -.5 }, easeOut), K(.25, C1), [.44, P_IDLE]],
    /* наотмашь снизу, со всем корпусом: обух тесака идёт первым и выбивает щит из рук */
    sc2: [K(0, C1), K(.045, { ln: 9, hx: 4, hy: 5, tw: -.5, ax: 0, ay: 14, ab: 5, wa: 118, bx: 11, by: 5, f1x: 12, f2x: -8 }, easeOut), K(.07, { ln: 7, hx: 2, hy: 5.6, tw: -1, ax: -6, ay: 13, ab: 5, wa: 152, bx: 13, by: 3, f1x: 11, f2x: -9 }, easeOut), K(.13, { ln: 4, hx: 9, hy: 0, tw: 1, hdy: -1, ax: 17, ay: -5, ab: 3, wa: -36, bx: -9, by: 9, f1x: 17, f2x: -7, f2p: -.7 }, whip), K(.175, { ln: -3, hx: 8, hy: -1.4, tw: .8, hdx: -1, hdy: -1, ax: 8, ay: -15, ab: 4, wa: -112, bx: -10, by: 8, f1x: 16, f2x: -6, f2p: -.6 }, easeOut), K(.26, C2), [.46, P_IDLE]],
    /* тук-тук: два удара с одного замаха, второй глубже */
    sc3: [K(0, C2), K(.05, { ln: -2, hx: 5, hy: 0, tw: -.4, hdx: -.6, ax: 2, ay: -15, ab: -4, wa: -140, bx: 8, by: 5, f1x: 13, f1y: -2, f2x: -7 }, easeOut), K(.105, { ln: 12, hx: 8, hy: 3.6, tw: .8, hdx: 2, hdy: 2, ax: 16, ay: 3, ab: 2, wa: 26, bx: -4, by: 7, f1x: 14, f2x: -8, f2p: -.4 }, whip), K(.14, { ln: 9, hx: 7, hy: 3, tw: .5, hdx: 1, hdy: 1, ax: 15, ay: -2, ab: 3, wa: -6, bx: -3, by: 7, f1x: 14, f2x: -8 }, easeOut), K(.185, { ln: 2, hx: 6, hy: .6, tw: -.7, hdy: -.6, ax: 5, ay: -14, ab: -4, wa: -126, bx: 7, by: 5, f1x: 15, f1y: -6, f2x: -8 }, easeOut), K(.235, { ln: 16, hx: 11, hy: 5.4, tw: 1, hdx: 2, hdy: 3, ax: 16, ay: 7, ab: 2, wa: 44, bx: -10, by: 6, f1x: 19, f2x: -11, f2p: -.7 }, whip), K(.28, C3, easeOut), K(.37, C3), [.58, P_IDLE]],
    /* с двух рук через голову, с подскоком */
    sc4: [K(0, C3), K(.075, { ln: 1, hx: 3, hy: 2, tw: -.6, hdx: -1, ax: -2, ay: -14, ab: -5, wa: -136, two: 1, f1x: 11, f1y: -3, f2x: -8 }, easeOut), K(.15, { ln: -10, hx: 3, hy: -4, tw: -1, hdx: -1.6, hdy: -1, ax: -7, ay: -17, ab: -5, wa: -192, two: 1, f1x: 14, f1y: -12, f1p: .3, f2x: -6, f2y: -8, f2p: -.8 }, easeOut), K(.225, { ln: 18, hx: 11, hy: 7, tw: 1, hdx: 2, hdy: 3, ax: 15, ay: 9, ab: 2, wa: 46, two: 1, f1x: 21, f2x: -13, f2p: -.7 }, whip), K(.27, { ln: 19, hx: 11, hy: 7.8, tw: 1, hdx: 2, hdy: 4, ax: 13, ay: 13, ab: 3, wa: 66, two: 1, f1x: 21, f2x: -13, f2p: -.6 }, easeOut), K(.44, { ln: 16, hx: 10, hy: 6.6, tw: .8, hdy: 3, ax: 13, ay: 12, ab: 3, wa: 60, two: 1, f1x: 20, f2x: -12 }), [.68, P_IDLE]],
    /* с разбега вдогонку: низко, мимо щита, по ногам */
    scRun: [K(0, { ln: 6, hx: 2, hy: 1, ax: -4, ay: 10, ab: 5, wa: 96, bx: 10, by: 6, f1x: 9, f2x: -7 }), K(.055, { ln: 5, hx: -1, hy: 5, tw: -.9, ax: -11, ay: 9, ab: 6, wa: 158, bx: 13, by: 3, f1x: 11, f1y: -3, f2x: -10 }, easeOut), K(.09, { ln: 5, hx: -1, hy: 6.4, tw: -1, ax: -13, ay: 8, ab: 6, wa: 176, bx: 14, by: 3, f1x: 14, f1y: -4, f2x: -11 }, easeOut), K(.16, { ln: 17, hx: 11, hy: 7.4, tw: 1, hdx: 3, hdy: 2, ax: 19, ay: 7, ab: 1, wa: 12, bx: -12, by: 4, f1x: 23, f2x: -15, f2p: -.8 }, whip), K(.21, { ln: 12, hx: 11, hy: 6, tw: 1, hdx: 2, hdy: 1, ax: 17, ay: 1, ab: 2, wa: -30, bx: -13, by: 5, f1x: 23, f2x: -15, f2p: -.7 }, easeOut), K(.36, { ln: 9, hx: 9, hy: 4.8, tw: .7, hdx: 1, ax: 13, ay: 2, ab: 3, wa: -40, bx: -8, by: 7, f1x: 21, f2x: -13, f2p: -.5 }), [.6, P_IDLE]],
    /* ---- пила ---- */
    /* сверху наискось — и на себя */
    so1: [[0, SO_IDLE], K(.09, { ln: -6, hx: -3, hy: 1.4, tw: -.8, ax: -4, ay: -11, ab: -5, wa: -156, two: 1, f1x: 6, f1y: -2, f2x: -8 }, easeOut), K(.145, { ln: -11, hx: -4, hy: 1, tw: -1, hdx: -1.6, ax: -8, ay: -14, ab: -5, wa: -184, two: 1, f1x: 10, f1y: -9, f1p: .2, f2x: -9, f2p: -.4 }, easeOut), K(.235, { ln: 15, hx: 9, hy: 5, tw: 1, hdx: 2, hdy: 2, ax: 18, ay: 4, ab: 1, wa: 18, two: 1, f1x: 19, f2x: -12, f2p: -.7 }, whip), K(.27, W1, easeOut), K(.35, W1b), K(.43, { ...W1b, ln: -6, ax: -2 }), K(.56, { ln: -2, hx: 2, hy: 3, tw: -.5, ax: 0, ay: 4, ab: 6, wa: -50, two: 1, f1x: 14, f2x: -9 }), [.86, SO_IDLE]],
    /* туда и обратно: полотно лежит на враге, работают спина и ноги */
    so2: [K(0, W1b), K(.05, { ...W1b, ln: -7, hx: 1, tw: -.9, ax: -5 }, easeOut), K(.14, { ln: 15, hx: 10, hy: 5.6, tw: 1, hdx: 3, hdy: 1, ax: 19, ay: 6, ab: 1, wa: 9, two: 1, f1x: 20, f2x: -13, f2p: -.8 }, stab), K(.23, { ln: -5, hx: 4, hy: 5.4, tw: -.7, hdx: -1, hdy: 1, ax: -1, ay: 8, ab: 6, wa: 12, two: 1, f1x: 19, f1p: .3, f2x: -11 }), K(.31, { ln: 16, hx: 11, hy: 6, tw: 1, hdx: 3, hdy: 1, ax: 19, ay: 6, ab: 1, wa: 10, two: 1, f1x: 21, f2x: -13, f2p: -.8 }, stab), K(.4, { ln: -10, hx: 2, hy: 3.8, tw: -1, hdx: -2, ax: -8, ay: 3, ab: 6, wa: -6, two: 1, f1x: 19, f1p: .4, f2x: -10 }, easeOut), K(.5, W2), [.8, SO_IDLE]],
    /* бегом, полотно впереди над самой землёй */
    soRun: [K(0, { ln: 7, hx: 2, hy: 2, ax: 2, ay: 9, ab: 6, wa: -70, two: 1, f1x: 10, f2x: -8, f2y: -3, f2p: -.6 }), K(.07, { ln: 10, hx: 3, hy: 4, tw: .4, hdx: 1, ax: 10, ay: 9, ab: 4, wa: 6, two: 1, f1x: 2, f2x: 8, f2y: -6 }, easeOut), K(.13, { ln: 14, hx: 6, hy: 5, tw: .9, hdx: 2, hdy: 1, ax: 16, ay: 9, ab: 2, wa: 14, two: 1, f1x: -8, f1p: -.7, f2x: 15, f2y: -1 }), K(.22, { ln: 13, hx: 6, hy: 4.4, tw: .8, hdx: 2, hdy: 1, ax: 15, ay: 9, ab: 2, wa: 11, two: 1, f1x: 8, f1y: -6, f2x: 0 }, linear), K(.3, { ln: 14, hx: 7, hy: 5, tw: .9, hdx: 2, hdy: 1, ax: 16, ay: 9, ab: 2, wa: 14, two: 1, f1x: 16, f1y: -1, f2x: -9, f2p: -.7 }, linear), K(.39, { ln: 13, hx: 7, hy: 4.4, tw: .8, hdx: 2, hdy: 1, ax: 15, ay: 9, ab: 2, wa: 11, two: 1, f1x: 4, f2x: 9, f2y: -6 }, linear), K(.47, { ln: 16, hx: 10, hy: 6, tw: 1, hdx: 3, hdy: 1, ax: 18, ay: 8, ab: 1, wa: 12, two: 1, f1x: -11, f1p: -.8, f2x: 19 }, linear), K(.56, { ln: -4, hx: 8, hy: 2, tw: .6, hdx: -1, hdy: -1, ax: 8, ay: -10, ab: 4, wa: -78, two: 1, f1x: -8, f1p: -.6, f2x: 18, f2p: .2 }, whip2), K(.7, { ln: -2, hx: 5, hy: 2, tw: .2, ax: 5, ay: -4, ab: 5, wa: -112, two: 1, f1x: 9, f2x: -7 }), [.96, SO_IDLE]],
    /* из-под ног вверх: полотно чиркает по камню и уходит в небо */
    soUp: [K(0, { ln: 9, hx: 3, hy: 6, tw: -.6, ax: -3, ay: 13, ab: 5, wa: 148, two: 1, f1x: 11, f2x: -9 }), K(.075, { ln: 5, hx: 0, hy: 7, tw: -1, hdx: -1, ax: -10, ay: 10, ab: 5, wa: 180, two: 1, f1x: 10, f1y: -3, f2x: -11 }, easeOut), K(.16, { ln: 8, hx: 10, hy: 3, tw: 1, hdx: 1, ax: 18, ay: -1, ab: 3, wa: -20, two: 1, f1x: 19, f2x: -10, f2p: -.7 }, whip), K(.225, { ln: -4, hx: 9, hy: 0, tw: 1, hdx: -1, hdy: -1, ax: 6, ay: -13, ab: 4, wa: -114, two: 1, f1x: 18, f2x: -8, f2p: -.6 }, easeOut), K(.36, { ln: -3, hx: 7, hy: 1, tw: .6, ax: 5, ay: -11, ab: 4, wa: -126, two: 1, f1x: 16, f2x: -8 }), [.64, SO_IDLE]],
    /* ---- перемена облика посреди связки ---- */
    /* взмах от бедра: полотно вылетает само, и второй половиной взмаха бьёт уже пила */
    sfOut: [K(0, C1), K(.06, { ln: 8, hx: 2, hy: 5, tw: -.7, ax: -5, ay: 12, ab: 5, wa: 140, two: .5, f1x: 12, f2x: -9 }, easeOut), K(.11, { ln: 6, hx: 0, hy: 5.8, tw: -1, hdx: -1, ax: -11, ay: 10, ab: 5, wa: 176, two: 1, f1x: 12, f1y: -3, f2x: -10 }, easeOut), K(.2, { ln: 11, hx: 11, hy: 4, tw: 1, hdx: 2, hdy: 1, ax: 19, ay: 2, ab: 1, wa: -4, two: 1, f1x: 21, f2x: -12, f2p: -.7 }, whip), K(.27, { ln: 0, hx: 10, hy: 1.6, tw: 1, hdx: -1, ax: 9, ay: -9, ab: 4, wa: -86, two: 1, f1x: 20, f2x: -10, f2p: -.6 }, easeOut), K(.42, { ln: -2, hx: 7, hy: 1.6, tw: .5, ax: 5, ay: -6, ab: 5, wa: -112, two: 1, f1x: 17, f2x: -9 }), [.72, SO_IDLE]],
    /* пила взлетает над головой и падает уже тесаком: полотно захлопывается о врага */
    sfIn: [K(0, W1b), K(.07, { ln: -3, hx: 2, hy: 2, tw: -.6, hdx: -1, ax: -2, ay: -13, ab: -5, wa: -120, two: 1, f1x: 14, f1y: -2, f2x: -9 }, easeOut), K(.125, { ln: -11, hx: 1, hy: -.6, tw: -1, hdx: -2, hdy: -.8, ax: -7, ay: -16, ab: -5, wa: -178, two: 1, f1x: 15, f1y: -10, f1p: .3, f2x: -8, f2y: -3, f2p: -.7 }, easeOut), K(.21, { ln: 17, hx: 11, hy: 6.4, tw: 1, hdx: 2, hdy: 3, ax: 16, ay: 7, ab: 2, wa: 40, two: 1, f1x: 21, f2x: -13, f2p: -.7 }, whip), K(.255, { ln: 19, hx: 11, hy: 7.4, tw: 1, hdx: 2, hdy: 4, ax: 13, ay: 12, ab: 3, wa: 62, two: 1, f1x: 21, f2x: -13, f2p: -.6 }, easeOut), K(.4, { ln: 15, hx: 10, hy: 6, tw: .8, hdy: 3, ax: 13, ay: 12, ab: 3, wa: 58, two: .7, f1x: 19, f2x: -12 }), [.66, P_IDLE]],
    /* накопленный удар, что раскрывает: через голову на всю длину, и рывок на себя */
    sfBig: [K(0, { ln: -9, hx: -4, hy: 3.4, tw: -1, hdx: -1, ax: -8, ay: -14, ab: -5, wa: -166, two: 1, f1x: 8, f2x: -9 }), K(.045, { ln: -12, hx: 0, hy: -2, tw: -1, hdx: -1.6, hdy: -.6, ax: -8, ay: -17, ab: -5, wa: -196, two: 1, f1x: 14, f1y: -11, f1p: .3, f2x: -8, f2y: -2, f2p: -.7 }, easeOut), K(.145, { ln: 18, hx: 11, hy: 6.4, tw: 1, hdx: 3, hdy: 2, ax: 19, ay: 7, ab: 1, wa: 16, two: 1, f1x: 23, f2x: -14, f2p: -.8 }, whip), K(.2, { ln: 19, hx: 11, hy: 7.4, tw: 1, hdx: 3, hdy: 3, ax: 18, ay: 9, ab: 1, wa: 17, two: 1, f1x: 23, f2x: -14, f2p: -.7 }, easeOut), K(.31, { ln: -8, hx: 3, hy: 5, tw: -.9, hdx: -2, hdy: 1, ax: -5, ay: 9, ab: 6, wa: 14, two: 1, f1x: 21, f1p: .4, f2x: -11 }), K(.44, { ...W1b, ln: -8, ax: -5 }), [.8, SO_IDLE]],
    /* добивание: зубья на плечо, рывок, рывок — и ногой прочь */
    swRip: [K(0, { ln: -5, hx: -2, hy: 1, tw: -1, ax: -5, ay: -13, ab: -5, wa: -156, two: 1, f1x: 6, f2x: -7 }), K(.18, { ln: -11, hx: -4, hy: 0, tw: -1, hdx: -2, ax: -7, ay: -15, ab: -5, wa: -186, two: 1, f1x: 7, f1y: -7, f2x: -9 }), K(.245, { ln: 15, hx: 11, hy: 6, tw: 1, hdx: 2, hdy: 1, ax: 17, ay: 0, ab: 2, wa: 8, two: 1, f1x: 20, f2x: -10, f2p: -.7 }, whip), K(.32, { ln: 1, hx: 7, hy: 5, tw: -.5, hdx: 0, ax: 4, ay: 3, ab: 5, wa: 8, two: 1, f1x: 20, f2x: -10, f2p: -.3 }), K(.39, { ln: 15, hx: 11, hy: 6, tw: 1, hdx: 2, hdy: 1, ax: 17, ay: 1, ab: 2, wa: 10, two: 1, f1x: 20, f2x: -10, f2p: -.7 }, stab), K(.47, { ln: -3, hx: 6, hy: 4, tw: -.7, hdx: -1, ax: 0, ay: 3, ab: 6, wa: 4, two: 1, f1x: 20, f1y: -4, f2x: -9 }), K(.54, { ln: -8, hx: 5, hy: 2, tw: -.6, hdx: -1, ax: 0, ay: 0, ab: 5, wa: -24, two: 1, f1x: 21, f1y: -13, f1p: .6, f2x: -5 }, easeOut), K(.64, { ln: -6, hx: 4, hy: 2, tw: -.5, ax: 0, ay: 2, ab: 5, wa: -40, two: 1, f1x: 19, f1y: -9, f1p: .4, f2x: -5 }), [.98, SO_IDLE]],
  });
  VORTEX.saw = { t0: .17, t1: .56, end: 1.08, turns: 1, from: { ...W2, wa: -14 }, y: 4, hy: 4.4, r: 12, len: 51, ry: 12, two: 1, to: SO_IDLE };
}

/* ---------- удары ---------- */
/* turn — с какого мига полотно начинает менять облик; flip — каким ударом отвечает на «Сильный» посреди связки */
const SAWMV = [{
  atk1: { anim: 'sc1', from: .098, to: .165, reach: 41, dmg: 17, poise: 13, st: 12, chain: .21, roll: .19, dash: [.045, .12, 235], next: 'atk2', cut: 58, w: 1.1, gap: 25, smear: { t0: .07, t1: .18 } },
  atk2: { anim: 'sc2', from: .1, to: .165, reach: 42, dmg: 17, poise: 14, st: 12, chain: .215, roll: .19, dash: [.045, .12, 235], next: 'atk3', cut: -42, w: 1.1, smear: { t0: .07, t1: .185 } },
  atk3: { anim: 'sc3', hits: [{ from: .08, to: .125, k: .75 }, { from: .21, to: .265, k: 1.05, w: 1.4 }], from: .08, to: .265, reach: 42, dmg: 16, poise: 14, st: 17, chain: .32, roll: .29, dash: [.03, .24, 105], next: 'atk4', cut: 60, w: 1.1, smear: { t0: .055, t1: .275 } },
  atk4: { anim: 'sc4', from: .195, to: .265, reach: 44, dmg: 30, poise: 34, st: 19, chain: .42, roll: .38, dash: [.08, .22, 250], next: 'atk1', cut: 74, w: 1.8, gap: 27, big: true, breaks: true, smear: { t0: .155, t1: .28 } },
  lunge: { anim: 'scRun', from: .125, to: .2, reach: 48, dmg: 25, poise: 26, st: 18, chain: .34, roll: .3, dash: [.03, .19, 300], next: 'atk2', cut: 8, w: 1.5, gap: 27, smear: { t0: .1, t1: .22 } },
  rise: { anim: 'sc2', rate: 1.05, from: .095, to: .16, reach: 42, dmg: 19, poise: 18, st: 13, chain: .23, roll: .21, dash: [.02, .11, 215], next: 'atk1', cut: -42, w: 1.2, smear: { t0: .065, t1: .175 } },
  counter: { anim: 'counter', from: .185, to: .265, reach: 44, dmg: 31, poise: 36, st: 17, chain: .42, roll: .38, dash: [.02, .2, 200], next: 'atk2', cut: 60, w: 1.7, gap: 28, shove: .05, breaks: true, smear: { t0: .135, t1: .275 } },
  air: { ...SWORD.air, reach: 42, dmg: 24, poise: 24, st: 14, gap: 22 },
  plunge: { ...SWORD.plunge, reach: 40, back: 22, dmg: 40, poise: 48 },
  flip: { anim: 'sfOut', turn: .115, hits: [{ from: .176, to: .21, k: .6, reach: 50 }, { from: .213, to: .28, k: .8 }], from: .176, to: .28, reach: 64, dmg: 27, poise: 26, st: 20, chain: .4, roll: .36, dash: [.08, .2, 220], next: 'atk2', cut: -14, w: 1.6, gap: 34, big: true, el: ['blood', .13], smear: { t0: .125, t1: .3 } },
  smash: { ...SWORD.smash, anim: 'sfBig', turn: .055, hits: [{ from: .11, to: .19, k: 1 }, { from: .24, to: .32, k: .42, w: 1.3, push: -70 }], from: .11, to: .19, reach: 66, dmg: 38, poise: 40, st: 30, chain: .5, roll: .46, dash: [0, .13, 230], next: 'atk2', cut: 70, w: 2.1, gap: 38, land: .142, at: 56, el: ['blood', .16], smear: { t0: .05, t1: .2 } },
}, {
  atk1: { anim: 'so1', hits: [{ from: .2, to: .265, k: .62 }, { from: .285, to: .36, k: .6, cut: 4, push: -60 }], from: .2, to: .36, reach: 64, dmg: 25, poise: 18, st: 19, chain: .42, roll: .38, dash: [.1, .23, 195], next: 'atk2', cut: 54, w: 1.5, gap: 38, big: true, smear: { t0: .15, t1: .29 } },
  atk2: { anim: 'so2', hits: [{ from: .1, to: .15, k: .42 }, { from: .175, to: .235, k: .42, push: -40 }, { from: .27, to: .32, k: .46 }, { from: .345, to: .405, k: .62, w: 1.5, push: -90 }], from: .1, to: .405, reach: 65, dmg: 24, poise: 16, st: 21, chain: .48, roll: .43, dash: [.05, .14, 170], next: 'atk3', cut: 3, w: 1.2, gap: 40, big: true, smear: { t0: .08, t1: .42 } },
  atk3: { spin: 'saw', hits: [{ from: .285, to: .345, k: .55, cut: 6 }, { from: .375, to: .44, k: .85, side: -1, cut: 6 }, { from: .46, to: .56, k: 1.1, w: 2, cut: -8 }], from: .285, to: .56, reach: 65, dmg: 27, poise: 26, st: 26, chain: .68, roll: .62, dash: [.16, .5, 110], next: 'atk1', cut: 6, w: 1.6, gap: 40, big: true },
  lunge: { anim: 'soRun', hits: [{ from: .12, to: .17, k: .36 }, { from: .2, to: .25, k: .36 }, { from: .29, to: .34, k: .36 }, { from: .38, to: .43, k: .36 }, { from: .49, to: .57, k: .72, w: 1.8, cut: -64, fell: true }], from: .12, to: .57, reach: 66, dmg: 29, poise: 26, st: 25, chain: .66, roll: .6, dash: [.02, .47, 205], next: 'atk1', cut: 4, w: 1.1, gap: 40, big: true, smear: { t0: .47, t1: .6 } },
  rise: { anim: 'soUp', from: .115, to: .19, reach: 63, dmg: 27, poise: 26, st: 18, chain: .34, roll: .3, dash: [.02, .15, 185], next: 'atk1', cut: -52, w: 1.6, gap: 38, big: true, smear: { t0: .09, t1: .24 } },
  counter: { anim: 'so1', rate: 1.22, hits: [{ from: .164, to: .217, k: .8 }, { from: .234, to: .295, k: .55, cut: 4, push: -60 }], from: .164, to: .295, reach: 64, dmg: 34, poise: 36, st: 20, chain: .37, roll: .33, dash: [.02, .19, 170], next: 'atk2', cut: 54, w: 1.8, gap: 38, big: true, shove: .05, smear: { t0: .123, t1: .238 } },
  air: { ...SWORD.air, rate: .9, from: .146, to: .28, reach: 61, dmg: 31, poise: 28, st: 18, w: 1.8, gap: 32, big: true, smear: { t0: .078, t1: .25 } },
  plunge: { ...SWORD.plunge, reach: 50, back: 32, dmg: 48, poise: 52, st: 23, w: 2.3 },
  flip: { anim: 'sfIn', turn: .14, from: .17, to: .235, reach: 46, dmg: 41, poise: 44, st: 21, chain: .38, roll: .34, dash: [.05, .2, 245], next: 'atk2', cut: 74, w: 2, gap: 27, big: true, breaks: true, thud: .21, at: 40, smear: { t0: .14, t1: .26 } },
  smash: { ...SWORD.smash, turn: .045, reach: 48, dmg: 50, poise: 54, st: 30, chain: .48, roll: .44, next: 'atk2', cut: 76, w: 2.3, gap: 29, breaks: true, land: .1 },
}];
ARMS.saw = {
  name: 'Рудничная пила', what: '«Сильный» меняет облик прямо посреди ударов: тесак рубит быстро, пила достаёт далеко и рвёт до крови.', look: 'saw', pips: [3, 5, 3], el: ['blood', .1], reach: 46,
  gear(L) { L.saw = SAW; L.fx.tool = sawTool; L.fx.blade = sawDisc; },
  get mv() { return SAWMV[SAW.form]; }, ripAt: .24, get hold() { return SAWHOLD[SAW.form]; }, get sch() { return SAW.form ? 'axe' : 'sword'; }, get dive() { return SAW.form ? 'gs' : undefined; }, get stake() { return SAW.form ? 'saw' : 'sawShut'; }, get rip() { return 'swRip'; },
  tick(dt) {
    const q = SAW, a = ATK[P.state]; if (a && a.turn && P.t >= a.turn && q.due === null && q.to === q.form) sawTurn(1 - q.form); if (P.state !== 'art' && q.spin) q.spin = 0; sawSwing(q, dt); q.wet = Math.max(0, q.wet - dt * .06);
    /* Добивание пилой. На металле зубья высекают искры. */ if (P.state === 'riposte') { if (P.t < .1) { if (!q.form && q.due === null) sawTurn(1); P.saws = 0; } const f = P.target, n = P.saws | 0; if (n < 2 && P.t > [.3, .41][n] && f && !P.air) { P.saws = n + 1; const x = P.x + P.face * 38, y = P.y - (f.mid || 22) - 6; if (steelSurface(f, 'hit') === 'flesh') { FX.gore(x, y, -P.face, f.gore, 9); FX.gash(x, y, -P.face, 4, f.gore, 1.3); q.ink = f.gore; q.wet = 1; } else FX.sparks(x, y, -P.face, 6); snd('sawBite', x, 1); shake(2); buzz('hard'); } }
  },
};
const SAWHOLD = [{ idle: { ln: 2, hy: .6, tw: .1, ax: 9, ay: 9, ab: 5, wa: -30, bx: 9, by: 8, sf: .58 }, run: { ax: -7, ay: 10, ab: 5, wa: 158 }, block: { ax: -8, ay: 8, ab: 5, wa: 154 } }, { idle: { ...SO_IDLE }, run: { ax: 0, ay: 9, ab: 6, wa: -146, two: 1 }, block: { ...SO_BLOCK } }];

/* ---------- приём: пилорама ---------- */
/* упор сброшен, полотно вертится на шарнире так быстро, что становится диском. Герой ведёт его перед собой; каждое нажатие подкручивает */
const MILLSAW = { on: .26, base: .8, add: .2, max: 2.5, tick: .092, R: 21 };
/* диск рисуется каждый раз заново: зубья, вороная сталь, латунная ступица, руны, смазанные в кольцо */
const sawDisc = (...a) => sawDiscOf(SAW, ...a);
function sawDiscOf(q, b, H, wa, s, k, phase, p) {
  if (phase !== 1 || q.spin < .02 || !p) return; const L = (SAWP.H - SAWP.px) * s, cx = H[0] + .5 + Math.cos(wa) * L, cy = H[1] + .5 + Math.sin(wa) * L, R = MILLSAW.R * (.55 + .45 * Math.min(1, q.spin)), { st, br, ru } = SAWP, N = 12, B = q.ink || C.blood, w = Math.min(.42, q.wet * .5);
  for (let y = Math.max(0, Math.floor(cy - R - 1)); y <= Math.min(b.h - 1, cy + R + 1); y++) for (let x = Math.max(0, Math.floor(cx - R - 1)); x <= Math.min(b.w - 1, cx + R + 1); x++) {
    const dx = x + .5 - cx, dy = y + .5 - cy, r = Math.hypot(dx, dy); if (r > R) continue; const a = Math.atan2(dy, dx) / TAU, T = ((a * N - q.a * N) % 1 + 1) % 1, edge = R - 3.6 * T; if (r > edge) continue; const u = r / R; let c;
    if (u < .1) c = br[0]; else if (u < .19) c = br[(a + q.a * .5 + 9) % 1 < .5 ? 4 : 2]; else if (u < .23) c = st[0];
    else { const g0 = Math.cos((a - q.a * .37) * TAU * 2), n = vnoise(((a - q.a) % 1 + 2) * 14, u * 5, 3); let v = 2 + (g0 > .82 ? 2 : g0 > .55 ? 1 : 0) + (n > .66 ? 1 : n < .3 ? -1 : 0) - (dy > R * .35 ? 1 : 0); c = st[clamp(v, 0, 5)]; if (u > .47 && u < .54) c = br[n > .5 ? 3 : 1]; else if (u > .66 && u < .7) c = st[0]; else if (u > .72 && u < .8 && n > .45) c = ru[n > .62 ? 2 : 1]; if (r > edge - 1.2 || u > .9) c = T < .3 ? st[5] : st[3]; if (w > .1 && u > .6 && vnoise(((a - q.a) % 1 + 2) * 9, u * 3, 11) < w) c = B[clamp(rn((g0 > .55 ? 1 : 0) + n * 1.2), 0, B.length - 1)]; }
    b.set(x, y, c);
  }
}
const SAWGRIP = pose({ ln: 9, hx: 3, hy: 4.4, tw: .55, hdx: 1.4, hdy: 1, ax: 12, ay: 6, ab: 4, wa: -8, two: 1, f1x: 12, f2x: -11, f2p: -.3, nod: 3 });
ANIM.arSaw = [[0, SO_IDLE], K(.1, { ln: -7, hx: -3, hy: 2.4, tw: -.8, hdx: -1, ax: -4, ay: -8, ab: -5, wa: -128, two: 1, f1x: 8, f1y: -2, f2x: -9 }, easeOut), K(.24, SAWGRIP, whip2), K(.3, SAWGRIP)];
ANIM.arSawEnd = [K(0, SAWGRIP), K(.09, { ln: 6, hx: 0, hy: 6.6, tw: -.8, ax: -3, ay: 13, ab: 5, wa: 128, two: 1, f1x: 12, f2x: -10 }, easeOut), K(.19, { ln: 7, hx: 11, hy: 2, tw: 1, hdx: 1, ax: 18, ay: -4, ab: 3, wa: -30, two: 1, f1x: 20, f2x: -10, f2p: -.7 }, whip), K(.26, { ln: -7, hx: 9, hy: -.6, tw: 1, hdx: -1, hdy: -1, ax: 5, ay: -15, ab: 4, wa: -124, two: 1, f1x: 19, f2x: -8, f2p: -.6 }, easeOut), K(.42, { ln: -5, hx: 7, hy: .6, tw: .6, ax: 4, ay: -12, ab: 4, wa: -134, two: 1, f1x: 16, f2x: -8 }), [.68, SO_IDLE]];
ARTS.saw = {
  name: 'Пилорама', what: 'Полотно вертится диском. Жми «Удар», и оно вгрызается всё глубже.', st: 18, dur: 9, out: 9, next: 'atk1', dmg: 6, poise: 8, w: .9, cut: 4, el: ['blood', .075], big: true, art: true, light: '#ffb878', firm: [.08, 9],
  go(t, dt, dir, q) {
    const M = MILLSAW, F = P.face, S = SAW; if (Math.abs(dir) > .5 && t < .12) P.face = Math.sign(dir); if (!q.end) { q.end = M.on + M.base; q.n = 0; q.next = M.on; S.a = 0; }
    if (q.t1 === undefined) {
      const up = clamp((t - .1) / .16, 0, 1); if (t > .1 && !q.go) { q.go = 1; if (S.form === 0) { S.due = 1; P.leave = sawSet; } S.to = 1; snd('sawOut'); snd('sawSpin', undefined, 1); } S.spin = up; S.a += dt * lerp(3, 8.4 + q.n * .35, up);
      if ((I.has('light') || I.has('heavy')) && t > .2) { I.take('light'); I.take('heavy'); if (P.st > 0 && q.end < M.on + M.max) { q.n++; q.end = Math.min(M.on + M.max, Math.max(q.end, t) + M.add); P.st -= 4; P.stLock = .5; q.kick = 1; snd('sawSpin', undefined, .7 + q.n * .04); buzz('tap'); } }
      q.kick = Math.max(0, (q.kick || 0) - dt * 5); P.vx = lerp(P.vx, t < M.on ? 0 : F * (q.bite > 0 ? 34 : 62) + dir * 26, 1 - Math.exp(-9 * dt)); q.bite = (q.bite || 0) - dt; if (I.has('roll') && P.st > 0 && t > M.on) { I.take('roll'); dodge(dir); return; }
      const cx = P.x + F * 38, cy = P.y - 25;
      if (t >= M.on) {
        if (Math.random() < dt * 34 && !P.air) FX.sparks(cx + rnd(-6, 6), P.y - 2, -F, 1); if (Math.random() < dt * 12) FX.dust(cx - F * 8, 1, 6, 40); addLight(cx, cy + 14, 40, '#ff9a50', .3 + .3 * q.kick, .16);
        if (t >= q.next) {
          q.next += M.tick; snd('sawTeeth', undefined, .5); smite(cx - 22, cx + 22, cy - 22, cy + 22, F, 1.1, q.n % 2 ? null : new Set()); let hit = 0;
          for (const f of G.foes) if (foeAlive(f) && Math.abs(f.x - cx) < 20 + f.r && (f.x - P.x) * F > -8 && level(f.y, f.boss ? 90 : 34)) { const gn = q.gnaw ||= new Map(), r = land(f, (gn.get(f) || 0) > 3 ? this.thru2 : this, { own: 1, vol: .25, k: 1 + Math.min(.9, q.n * .07), push: 34 }); if (r === 'hit' || r === 'kill') { hit++; const x = f.x - F * f.r * .6, y = f.y - (f.boss ? 30 : f.mid || 22) + rnd(-7, 7); if (steelSurface(f, r) === 'flesh') { S.ink = f.gore; S.wet = Math.min(1, S.wet + .1); FX.gore(x, y, -F * .7, f.gore, 5); if (Math.random() < .5) FX.gash(x, y, -F, rnd(-24, 24), f.gore, .9); } f.flash *= .4; } else if (r === 'guard') { /* щит держится четыре оборота, на пятом распилен */ gn.set(f, (gn.get(f) || 0) + 1); q.bite = .16; FX.sparks(f.x - F * f.r, cy, -F, 8); for (let i = 0; i < 3; i++) part(f.x - F * f.r, cy + rnd(-8, 6), -F * rnd(20, 90), rnd(-90, -20), rnd(.4, .8), PAL.wood[rn(rnd(2, 5))], { g: 420, s: 1 }); snd('sawBite', cx, .7); } }
          if (hit) { q.bite = .16; q.got = 1; snd('sawBite', cx, .8); shake(1.5); kick(F * 1.4); buzz('hit'); freeze(.012); }
        }
      }
      if (t < q.end && P.st > -10) return; q.t1 = t; snd('sawIn', undefined, .7); return;
    }
    const e = t - q.t1; S.spin = Math.max(0, 1 - e / .1); S.a += dt * 6; if (S.spin <= 0 && S.k < 1) S.k = 1; P.vx = e > .1 && e < .2 ? F * 190 : P.vx * Math.exp(-14 * dt); if (e > .08 && !q.sw) { q.sw = 1; snd('swing2', undefined, 1.2); }
    if (e >= .16 && !q.fin) {
      q.fin = 1; let n = 0; for (const f of G.foes) if (foeAlive(f) && slotHit(P, { reach: 66 }, {}, f)) { const r = land(f, this.last, { fell: !f.boss, own: 1 }); if (r === 'hit' || r === 'kill') { n++; const x = f.x - F * 4, y = f.y - (f.mid || 22); const soft = steelSurface(f, r) === 'flesh'; slashAt(x, y, -62 * RAD * F, 34, 3, soft ? 'blood' : 'steel', { d: .22 }); if (soft) FX.gore(x, y, F, f.gore, 16); FX.spray(x, y, F, -60, 2); } }
      slashAt(P.x + F * 44, P.y - 30, -58 * RAD * F, 40, 2.4, 'steel', { d: .18 }); smite(P.x + F * 10, P.x + F * 66, P.y - 56, P.y + 4, F, 2, new Set()); shake(3.6); if (n) { freeze(.09); duskIt(.24, .3); snd('sawBite', undefined, 1.3); }
    }
    if (e > .3) { q.out = 0; q.dur = q.t1 + .6; }
  },
  get thru2() { return this._t2 ||= Object.assign({}, { dmg: this.dmg, poise: 18, w: 1.2, cut: 4, el: this.el, big: true, art: true, breaks: true }); },
  last: { dmg: 24, poise: 44, w: 2.1, cut: -60, heavy: true, breaks: true, big: true, art: true, el: ['blood', .3] },
  pose(t, q) {
    if (q.t1 !== undefined) { const e = t - q.t1, p = sample('arSawEnd', e); if (e > .1 && e < .28) p.smear = { floor: P.oy + 1, life: .1, c: 'saw' }; return p; } if (t < .24) return sample('arSaw', t);
    const j = Math.sin(G.ft * 71) * .6 + Math.sin(G.ft * 43) * .5, b = q.bite > 0 ? 1 : 0, K1 = q.kick || 0, p = Object.assign({}, SAWGRIP); p.ax += j * (.5 + b) + K1 * 2.4; p.ay += Math.cos(G.ft * 57) * (.4 + b * .6); p.wa += j * 1.6 - K1 * 4; p.ln += b * 3 + K1 * 3; p.hdx += j * .3; if (Math.abs(P.vx) > 10) gait(p, P.ph, P.vx, 1, { sa: 0, sb: 0 }); p.ln += 5; return p;
  },
  off() { SAW.spin = 0; if (SAW.to) SAW.k = Math.max(SAW.k, .9); },
};

/* ---------- звук ---------- */
Object.assign(SFX, {
  /* полотно вылетело и встало на упор */
  sawOut: (v, p, a) => { a.n({ f: 2400, f2: 5200, d: .09, a: .02, v: .22 * v, pan: p, q: 1.2 }); for (const [f, k, dl] of [[740, .2, .075], [1180, .16, .08], [2360, .1, .085]]) a.o({ w: 'triangle', f, f2: f * .97, d: .3, v: k * v, dl, pan: p, echo: .2 }); a.o({ f: 170, f2: 80, d: .1, v: .4 * v, dl: .075, pan: p }); a.n({ f: 3400, d: .03, v: .4 * v, dl: .075, pan: p, q: 1.4 }); },
  /* захлопнулось */
  sawIn: (v, p, a) => { for (let i = 0; i < 4; i++) a.n({ f: 2100 - i * 260, d: .014, v: .26 * v, dl: i * .017, pan: p, q: 3 }); a.o({ w: 'triangle', f: 520, f2: 480, d: .16, v: .24 * v, dl: .066, pan: p }); a.o({ f: 140, f2: 60, d: .14, v: .55 * v, dl: .066, pan: p }); a.n({ f: 1500, d: .05, v: .4 * v, dl: .066, pan: p, q: .9 }); },
  /* зубья вошли */
  sawBite: (v, p, a) => { for (let i = 0; i < 6; i++) a.n({ f: 900 + (i & 1) * 700, d: .02, v: (.36 - i * .03) * v, dl: i * .017, pan: p, q: 1.6 }); a.n({ f: 420, f2: 240, d: .13, v: .3 * v, pan: p, q: .8 }); a.o({ w: 'sawtooth', f: 180, f2: 120, d: .12, v: .1 * v, lp: 700, trem: 46, pan: p }); },
  sawTeeth: (v, p, a) => { a.n({ f: 3100, f2: 2600, d: .05, v: .14 * v, pan: p, q: 2.4 }); a.o({ w: 'triangle', f: 1720 + Math.random() * 160, d: .06, v: .05 * v, pan: p }); },
  /* диск набирает ход */
  sawSpin: (v, p, a) => { a.o({ w: 'sawtooth', f: 96, f2: 236, d: .5, a: .06, v: .1 * v, lp: 1100, trem: 30, pan: p }); a.n({ f: 1400, f2: 3800, d: .42, a: .05, v: .13 * v, pan: p, q: 1.8 }); },
}); Object.assign(VARY, { sawBite: .16, sawTeeth: .1, sawSpin: .06, sawIn: .05, sawOut: .05 });

/* ---------- значок ---------- */
PITICON.saw = b => {
  const { st, br, ru, hide } = SAWP, w = PAL.wood; b.path([2, 20, 9, 13], w[1], 4); b.path([2, 19, 9, 12], w[4], 2); for (const i of [0, 1]) b.path([3 + i * 3, 17 - i * 3, 5 + i * 3, 19 - i * 3], hide[0]); b.rect(0, 19, 3, 3, br[2]); b.rect(0, 19, 3, 1, br[4]);
  b.poly([6, 11, 8, 5, 14, 1, 21, 0, 21, 4, 16, 11, 11, 15], (x, y) => { const d = x + y; return st[d < 13 ? 5 : d < 16 ? 4 : d < 20 ? 3 : 2]; }); b.path([9, 9, 18, 2], st[1]); b.path([10, 12, 19, 5], ru[2]);
  for (let i = 0; i < 4; i++) { const x = 12 + i * 2.5, y = 15 - i * 3; b.poly([x, y - 1, x + 2, y - 3.4, x + 3, y + 1.4], st[5]); } b.ellipse(9.5, 12.5, 2.6, 2.6, br[1]); b.ellipse(9.2, 12.2, 1.8, 1.8, br[3]); b.set(8, 11, br[4]);
};
refit();
