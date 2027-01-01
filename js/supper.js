'use strict';
/* Бой Поварихи — «Званый ужин». Черпаком бьёт сверху и отбивает, как мясо: раз, два и… три. Толкает животом, выставляет
   из кухни плечом, плещет варевом, мечет тарелки, поддевает в котёл. Тяжёлая: пока разворачивается, можно зайти за спину —
   но кто там засидится, на того она сядет. Перец из мельницы висит облаком: рыцарь в нём чихает, и она сама чихает тоже.
   Облако можно разрубить. Прыгнет — с балок сыплются сковороды и окорока; окорок съедобный.
   Отойдёшь далеко — пробует суп и лечится; ударь под руку, и обожжётся.
   Во второй половине черпак горит, а котёл от удара накреняется, и по полу бежит волна. */
{
  const T = sagaLordArt.tools, { step, unit, orb } = T, L = sagaLordArt.lords.cook, K = KITCH, PI = Math.PI;
  const C0 = { hy: 1.6, ln: 4.4, hdx: 1.1, ax: 2.1, ay: 12, wa: -21, bx: 14, by: 10, two: 1, tw: .14, f1x: -6, f2x: 6, nod: 7 }, kf = (n, rows) => sagaLordArt.keyframes(n, C0, rows);
  const hot = f => f.phase >= 2, gy = x => ground(x), env = (u, a, b, c, d) => step(a, b, u) * (1 - step(c, d, u)), SOUP = ['#3d1d10', '#6b3518', '#a65d24', '#d68f38', '#f4c368', '#ffeab0'];

  /* ---------- движения ---------- */
  /* отбивная: раз, два — и третий раз со всего плеча */
  const POUND = { hx: 4, hy: 3.8, ln: 8, tw: .8, ax: 11, ay: 7, wa: 21, nod: 15, f1x: -6, f2x: 9, jaw: .7 };
  kf('ckPound', [[0, {}], [.3, { hx: -2, hy: 1.4, ln: -1, tw: -.3, ax: 3, ay: 1, wa: -88, nod: 2, f1x: -7 }, easeOut], [.5, { hx: -3, hy: 1.6, ln: -3, tw: -.4, ax: 2, ay: -1, wa: -100, nod: 3, f1x: -8, jaw: .4 }], [.67, { ...POUND, hx: 3, ln: 7 }, whip], [.86, { hx: 1, hy: 1.6, ln: 0, tw: .1, ax: 7, ay: 1, wa: -62, nod: 5, f1x: -6, f2x: 8 }, easeOut], [1.03, POUND, whip], [1.27, { hx: -2, hy: .8, ln: -6, tw: -.5, ax: -4, ay: -7, wa: -136, nod: 2, f1x: -8, f2x: 7, f2y: -3, jaw: .7 }, easeOut], [1.37, { hx: -3, hy: .8, ln: -7, tw: -.5, ax: -5, ay: -7, wa: -142, nod: 3, f1x: -8, f2x: 7, f2y: -4, jaw: .8 }], [1.48, { hx: 5, hy: 5.2, ln: 10, tw: 1, ax: 11, ay: 8, wa: 24, nod: 20, f1x: -6, f2x: 11, jaw: .9 }, whip], [1.7, { hx: 5, hy: 5.2, ln: 9, tw: 1, ax: 11, ay: 9, wa: 26, nod: 18, f1x: -6, f2x: 11, jaw: .5 }], [2.2, {}]]);
  /* втянула живот — и животом вперёд */
  kf('ckHip', [[0, {}], [.26, { hx: -6, hy: 3, ln: 12, tw: -.2, ax: 3, ay: 5, wa: -74, nod: 12, f1x: -9, f2x: 5 }, easeOut], [.4, { hx: -7, hy: 3.6, ln: 14, ax: 3, ay: 5, wa: -78, nod: 14, f1x: -10, f2x: 5, jaw: .3 }], [.5, { hx: 12, hy: .8, ln: -13, tw: .2, ax: 0, ay: 3, wa: -100, nod: -8, f1x: -8, f2x: 13, jaw: .9 }, whip], [.7, { hx: 10, hy: 1.6, ln: -9, ax: 1, ay: 4, wa: -94, nod: -4, f1x: -7, f2x: 12, jaw: .5 }], [1.14, {}]]);
  /* подпрыгнула и села. Сидит, охает, встаёт, опираясь на черпак */
  kf('ckSit', [[0, {}], [.26, { hx: 2, hy: 4, ln: 13, ax: 9, ay: 9, wa: -34, nod: 13, f1x: -6, f2x: 7 }, easeOut], [.42, { hx: 3, hy: 5, ln: 15, ax: 10, ay: 8, wa: -40, nod: 15, f1x: -6, f2x: 7, jaw: .3 }], [.56, { hx: -6, hy: -1, ln: 9, ax: 11, ay: 2, wa: -58, nod: -6, f1x: 3, f1y: -6, f2x: 11, f2y: -8, jaw: .8 }, easeOut], [.7, { hx: -11, hy: 11.5, ln: 11, ax: 12, ay: 4, wa: -48, nod: 15, f1x: 6, f2x: 13, jaw: .9 }, whip], [.92, { hx: -11, hy: 11, ln: 5, ax: 12, ay: 6, wa: -42, nod: 2, f1x: 6, f2x: 13, jaw: .5 }], [1.5, { hx: -10, hy: 11.2, ln: 7, ax: 13, ay: 5, wa: -62, nod: 9, f1x: 5, f2x: 12, jaw: .3 }], [1.86, { hx: -2, hy: 5, ln: 13, ax: 14, ay: 4, wa: -74, nod: 12, f1x: -4, f2x: 9, jaw: .4 }], [2.3, {}]]);
  /* плеснула через верх, как из пращи */
  kf('ckFling', [[0, {}], [.38, { hx: -4, hy: 3, ln: 0, tw: -.7, ax: -6, ay: 2, wa: -150, nod: 4, f1x: -9 }, easeOut], [.62, { hx: -5, hy: 3.6, ln: -3, tw: -.8, ax: -7, ay: 1, wa: -160, nod: 5, f1x: -10, f2y: -2, jaw: .4 }], [.76, { hx: 4, hy: 1.6, ln: 6, tw: .9, ax: 13, ay: -3, wa: -46, nod: 2, f2x: 11, jaw: .9 }, whip], [.94, { hx: 5, hy: 2, ln: 8, tw: 1, ax: 14, ay: 1, wa: -18, nod: 6, f2x: 11, jaw: .7 }, easeOut], [1.24, { hx: 3, hy: 2.4, ln: 6, tw: .6, ax: 9, ay: 9, wa: -10, nod: 8, f2x: 9 }], [1.66, {}]]);
  /* мельница с перцем: левая рука трясёт её над рыцарем */
  const shake1 = (t, by, bx = 17) => [t, { two: 0, hx: 1, hy: 1.4, ln: 3, ax: 1, ay: 12, wa: 17, bx, by, bb: 1, nod: -2, tw: .5, jaw: .3 }];
  kf('ckPepper', [[0, {}], [.26, { two: 0, hx: -1, hy: 2.6, ln: 7, ax: 1, ay: 12, wa: 14, bx: 4, by: 12, nod: 14, tw: .3 }, easeOut], [.56, { two: 0, hx: -1, hy: 1, ln: -3, ax: 1, ay: 12, wa: 17, bx: 15, by: -13, bb: -1, nod: -8, tw: .3, jaw: .3 }, easeOut], shake1(.7, -12), shake1(.8, -5), shake1(.95, -13), shake1(1.07, -5), shake1(1.22, -13), shake1(1.34, -4), [1.56, { two: 0, hy: 2, ln: 5, ax: 1, ay: 12, wa: 14, bx: 8, by: 8, nod: 7, tw: .3 }], [1.9, {}]]);
  /* попробовала: чаша у самых губ */
  kf('ckSip', [[0, {}], [.36, { hx: 0, hy: 2, ln: 6, ax: 5, ay: 12, wa: -44, nod: 14 }, easeOut], [.8, { hx: -1, hy: 1, ln: 3, ax: 4, ay: 10, wa: -60, nod: 9, lid: .5 }], [1.1, { hx: -1, hy: 1, ln: 1, ax: 4, ay: 9, wa: -66, nod: 0, jaw: .35 }], [1.9, { hx: -2, hy: .6, ln: -3, ax: 4, ay: 8, wa: -74, nod: -12, jaw: .5 }], [2.3, {}]]);
  /* размахнулась вбок — и по котлу, как в гонг */
  kf('ckBang', [[0, {}], [.4, { hx: -4, hy: 2, ln: -2, tw: -.9, ax: -7, ay: -2, wa: -158, nod: 0, f1x: -9, jaw: .3 }, easeOut], [.66, { hx: -6, hy: 2.6, ln: -4, tw: -1, ax: -9, ay: -2, wa: -168, nod: 1, f1x: -10, f2y: -3, jaw: .5 }], [.79, { hx: 5, hy: 2, ln: 7, tw: 1, ax: 15, ay: 3, wa: -7, nod: 7, f2x: 11, jaw: .9 }, whip], [.92, { hx: 2, hy: 2, ln: 2, tw: .7, ax: 11, ay: 2, wa: -24, nod: 2, f2x: 10, jaw: .7 }, easeOut], [1.2, { hx: 2, hy: 2.4, ln: 4, tw: .5, ax: 9, ay: 6, wa: -18, nod: 5, f2x: 9, jaw: .4 }], [1.7, {}]]);

  /* ---------- утварь: рисунки ---------- */
  /* всё, что висит на балках и падает, когда под хозяйкой дрожит пол */
  const BITS = {
    pan: b => larderPan(b, 32, 14, 11, true),
    skillet: b => larderPan(b, 32, 15, 10, false),
    ham: b => larderHam(b, 35, 11, 7),
    cheese: b => cheeseWheel(b, 32, 32, 13, 5, 1),
    links: b => { const m = K.ham, P0 = [[17, 17], [16, 29], [24, 40], [36, 43], [46, 35], [48, 23]]; for (let i = 0; i < 5; i++) { const [x, y] = P0[i], [u, v] = P0[i + 1]; for (let j = 0; j <= 14; j++) { const t = j / 14, r = 2.2 + 2.9 * Math.sin(PI * Math.min(1, Math.max(0, t))) ** .55, cx = lerp(x, u, t), cy = lerp(y, v, t); b.ellipse(cx, cy, r, r, m[2]); } for (let j = 1; j < 14; j++) { const t = j / 14, r = 1.2 + 2.6 * Math.sin(PI * t) ** .55; b.ellipse(lerp(x, u, t) - .5, lerp(y, v, t) - .6, r, r, m[4]); } for (let j = 4; j < 11; j++) { const t = j / 14; b.set(rn(lerp(x, u, t) - 1.6), rn(lerp(y, v, t) - 1.8), m[j === 6 ? 7 : 6]); } } for (const [x, y] of P0) { b.rect(x - 1, y - 1, 3, 3, K.milk[3]); b.set(x, y - 1, K.milk[6]); } },
    crock: b => { const m = K.pottery, c = K.milk; for (let j = 0; j < 27; j++) { const t = j / 26, w = rn(t < .14 ? 8 : t < .24 ? 7 : 7 + 7 * Math.sin(Math.min(1, (t - .2) / .8) * 2.6) ** .7), v = 46 - 27 + j; for (let i = -w; i <= w; i++) { const u = i / w, l = 4.4 - 2.6 * (u + .3) ** 2 - t * .8 + hash2(i, j, 5) * .7 + (t < .14 ? 1 : 0), band = j === 11 || j === 17, zig = j > 11 && j < 17 && Math.abs(Math.abs(((i + 40) % 8) - 4) - (j - 12)) < 1; b.set(32 + i, v, (band || zig ? c : m)[clamp(rn(l), 1, 7)]); } } b.ellipse(32, 19, 7, 2, m[0]); b.rect(26, 18, 5, 1, m[7]); },
  }, FOOD = { ham: .15, links: .1, cheese: .12 }, WARE = Object.keys(BITS);
  const bitRaw = k => made('ckBit' + k, () => { const b = new Buf(70, 70); BITS[k](b); return b; });
  const bitPic = (k, n) => made('ckBit' + k + '_' + ((n % 16 + 16) % 16), () => { const b = new Buf(76, 76); b.blitRot(bitRaw(k), 38, 38, 32, 33, n / 16 * TAU); return b.outline(EDGE).canvas(); });
  /* лужа варева: плоская, с жирным блеском, пузырями и кусочками овощей */
  const puddle = n => made('ckPool' + n, () => { const b = new Buf(50, 11); b.ellipse(25, 6, 23, 4, hex(SOUP[0])); b.ellipse(25, 5.6, 21, 3.3, hex(SOUP[1])); b.ellipse(24, 5.3, 18, 2.5, hex(SOUP[2])); for (let i = 0; i < 9; i++) { const x = 9 + (i * 23 + n * 5) % 33, y = 4 + (i + n) % 3, w = 2 + (i * 7 + n) % 4; b.rect(x, y, w, 1, hex(SOUP[i % 3 ? 3 : 4])); } const q = (n * .17) % 1; b.ellipse(15, 5, 1 + q * 2, .8 + q, hex(SOUP[4])); b.set(15, 4, hex(SOUP[5])); b.ellipse(33, 6, 3 - q * 2, 1.4 - q * .7, hex(SOUP[3])); b.rect(20, 4, 3, 2, hex('#c9571f')); b.set(20, 4, hex('#f59a4a')); b.rect(29, 4, 2, 1, hex('#8c9a3c')); b.rect(38, 5, 2, 1, hex('#8c9a3c')); return b.canvas(); });
  /* волна из котла. d — куда бежит, q — высота в двенадцатых долях */
  const wavePic = (d, n, q) => made('ckWave' + d + '_' + n + '_' + q, () => {
    const b = new Buf(48, 30), k = q / 12, H = 22 * k, C = SOUP.map(hex), ph = n / 6;
    /* профиль: длинный задний склон, круглый гребень, под ним вогнутая стена. Строим рядами, чтобы гребень нависал */
    for (let j = 0; j < H; j++) {
      const v = (j + .5) / H, back = -23 + 25 * Math.pow(v, .82) + Math.sin(j * .5 - ph * TAU) * .9, front = 15 - 9 * Math.sin(Math.min(1, v / .62) * PI / 2) + (v > .55 ? 7 * Math.sin((v - .55) / .45 * PI * .62) : 0) * k, tip = v > .8 ? 1 - ((v - .8) / .2) ** 2 * .5 : 1, mid = (back + front) / 2, w = Math.max(.6, (front - back) / 2 * tip);
      for (let f = Math.ceil(mid - w); f <= mid + w; f++) { const e0 = f - (mid - w), e1 = mid + w - f, run = Math.sin(f * .36 + j * .62 - ph * TAU); let c = run > .8 ? 3 : run < -.7 ? 1 : 2; if (j < 1.5) c = 1; else if (v > .86 || e0 < 1.6 && v > .2) c = e0 < 1 || H - j < 1.4 ? 5 : 4; else if (e0 < 3.2 && v > .2) c = 3; if (e1 < 1.2 && v < .8) c = v < .5 ? 3 : 1; if (v > .5 && v < .8 && e1 < 3.4 && e1 >= 1.2) c = 1; b.set(24 + d * f, 29 - j, C[c]); }
    }
    /* брызги срываются с гребня, в толще катятся морковь и лук */
    if (k > .5) { for (let i = 0; i < 6; i++) { const u = (ph + hash2(i, 4, 1)) % 1, x = 24 + d * (5 + u * 9 + hash2(i, 2, 6) * 3), y = 29 - H - 2 + u * u * 12 - hash2(i, 8, 2) * 4; if (y > 1) b.rect(rn(x), rn(y), 1 + (i % 2), 1, C[i % 2 ? 5 : 4]); } const y = rn(29 - H * .48 + Math.sin(ph * TAU)); b.ellipse(24 - d * 3, y, 3, 2.6, hex('#7d3312')); b.ellipse(24 - d * 3, y - .4, 2.2, 1.9, hex('#d9642a')); b.set(24 - d * 3 - 1, y - 1, hex('#ffb06a')); b.rect(24 - d * 12 - 2, 24, 5, 2, hex('#54632c')); b.rect(24 - d * 12 - 2, 24, 4, 1, hex('#98ab52')); }
    return b.canvas();
  });
  const millPic = n => made('ckMill' + n, () => { const s = made('ckMillRaw', () => { const b = new Buf(40, 40), m = K.oak, c = K.bronze; for (let j = 0; j < 27; j++) { const t = j / 26, w = t < .15 ? 2.6 : t < .2 ? 1.6 : t < .48 ? 2.4 + 3.2 * Math.sin((t - .2) / .28 * PI) : t < .54 ? 2.6 : 3 + 3.4 * Math.sqrt((t - .54) / .46); for (let i = Math.ceil(-w); i <= w; i++) { const u = i / w; b.set(20 + i, 7 + j, (t < .15 || t > .48 && t < .54 || t > .94 ? c : m)[clamp(rn(4.9 - 3 * (u + .25) ** 2 + hash2(i, j, 3) * .6), 1, 7)]); } } b.set(19, 8, c[8]); return b; }), b = new Buf(44, 44); b.blitRot(s, 22, 22, 20, 21, n / 24 * TAU); return b.outline(EDGE).canvas(); });
  /* облако перца: бурая взвесь с крупинками */
  const CLOUD = 8, cloudPic = n => made('ckCloud' + n, () => {
    const b = new Buf(104, 74), C = ['#4a3b2a', '#66523a', '#87704c', '#a98f62'].map(hex);
    for (let y = 0; y < 74; y++) for (let x = 0; x < 104; x++) { const u = (x - 52) / 50, v = (y - 38) / 34, r = u * u + v * v; if (r > 1.25) continue; const q = n / CLOUD * TAU, f = vnoise(x * .085 + Math.cos(q) * 1.3, y * .1 + Math.sin(q) * 1.3, 21) * .62 + vnoise(x * .2 - Math.sin(q), y * .22 + Math.cos(q), 33) * .38, a = 1.02 - r * .92 + (f - .5) * 1.25; const odd = (x + y) & 1, four = !(x & 1) && !(y & 1); if (a > .62 || a > .36 && odd || a > .16 && four) b.set(x, y, C[clamp(rn(f * 4.4 - .5 - v * .9), 0, 3)]); }
    for (let i = 0; i < 46; i++) { const a = hash2(i, 3, 7) * TAU + n / CLOUD * TAU * (i % 3 ? 1 : -1), r = Math.sqrt(hash2(i, 9, 2)); b.rect(rn(52 + Math.cos(a) * r * 44), rn(38 + Math.sin(a) * r * 28), 1 + (i % 5 === 0), 1, hex(i % 4 ? '#1f1710' : '#d9c08a')); }
    return b.canvas();
  });

  /* ---------- то, что остаётся на полу и летит по воздуху ---------- */
  const splash = (x, y, n, v = 90) => { for (let i = 0; i < (G.calm ? n / 3 : n); i++) part(x + rnd(-6, 6), y, rnd(-v, v), rnd(-v * 1.9, -v * .5), rnd(.3, .6), hex(pick(SOUP.slice(2))), { g: 420, s: 1 + (i % 3 === 0) }); };
  const steam = (x, y, dt, k = 1) => { if (Math.random() < dt * 7 * k) part(x + rnd(-14, 14), y - rnd(2, 5), rnd(-4, 4), rnd(-26, -12), rnd(.6, 1.1), hex(pick(['#8f8271', '#b3a48d', '#6e6456'])), { g: -8, drag: 1, floor: false }); };
  /* лужа: жжёт ноги, пока не остынет */
  function pool(f, x, life = 3) {
    x = clamp(x, ARENA.x0 + 12, ARENA.x1 - 12);
    return duelPut({ tag: 'flame', x, T: 0, life, lit: 1, hitT: .1, n0: rn(rnd(0, 5)),
      step(q, dt) { if (f.dead && q.t < q.life - .4) q.life = q.t + .4; if (q.t > q.life) return true; q.hitT -= dt; steam(x, gy(x), dt); if (q.t > .2 && q.t < q.life - .3 && q.hitT <= 0 && duelIn(x, 15, -3, 9)) { q.hitT = .75; snd('sizzle', x, .4); duelBurn(f, 'fire', { x: x - Math.sign(P.x - x || 1) * 2, dmg: 6, stam: 10, push: 36, unblock: true, low: true }); } return false; },
      front(q, X, Y) { const k = smooth(q.t / .14) * (1 - smooth((q.t - q.life + .5) / .5)); if (k < .05) return; const c = puddle((q.n0 + Math.floor(q.t * 5)) % 6), w = rn(50 * k), a = g.globalAlpha; g.globalAlpha = a * Math.min(1, k * 1.6); g.drawImage(c, 0, 0, 50, 11, rn(X(x)) - (w >> 1), rn(Y(gy(x))) - 5, w, 11); g.globalAlpha = a; },
      glow(q, SX, SY) { glowAt(g, SX(x), SY(gy(x)), 26, '255,170,80', .12 * (1 - smooth((q.t - q.life + .5) / .5))); } });
  }
  /* что пролилось: сперва суп, а когда черпак горит — огонь */
  const spill = (f, x, big) => { splash(x, gy(x) - 4, big ? 20 : 11, big ? 120 : 84); if (hot(f)) { for (const d of big ? [-11, 1, 13] : [0]) duelFlame(f, { x: clamp(x + d, ARENA.x0 + 6, ARENA.x1 - 6), dmg: 9, life: 2 + rnd(0, .4), wait: Math.abs(d) * .006, big: d && big ? .7 : .95 }); } else pool(f, x, big ? 3.4 : 2.6); };
  const bowlAt = f => { const r = sagaLordArt.rig(f), t = r?.hand && r.a ? [r.hand[0] + Math.cos(r.a.wa) * 49, r.hand[1] + Math.sin(r.a.wa) * 49] : [90, -14]; return [f.x + f.face * t[0], f.y + t[1]]; };
  /* комок варева летит дугой */
  function glob(f, x1, T) {
    const [x0, y0] = bowlAt(f), y1 = gy(x1) - 4, h = 30 + Math.abs(x1 - x0) * .16, fire = hot(f), at = u => [lerp(x0, x1, u), lerp(y0, y1, u) - 4 * h * u * (1 - u)];
    return duelPut({ tag: 'glob', x: x0, y: y0, done: false,
      step(q, dt) {
        const u = q.t / T; [q.x, q.y] = at(Math.min(1, u)); if (Math.random() < dt * 30) part(q.x, q.y, rnd(-12, 12), rnd(-10, 20), .4, fire ? pick(C.ember) : hex(pick(SOUP.slice(2, 5))), { g: fire ? -30 : 260 });
        if (!q.done && u > .3 && Math.abs(q.x - P.x) < 15 && q.y > P.y - 46 && q.y < P.y + 4) { const r = duelBurn(f, 'fire', { x: q.x - Math.sign(x1 - x0) * 16, dmg: 13, stam: 20, push: 70 }); if (r !== 'none' && r !== 'dodge') { splash(q.x, q.y, 9, 70); return true; } q.done = true; }
        if (u >= 1) { snd('plash', x1, .4); spill(f, x1, false); return true; } return false;
      },
      threat: q => !q.done && q.t / T > .3 && Math.abs(x1 - P.x) < 26 && T - q.t < .2 ? { key: 'g', how: Math.random() < .5 ? 'block' : 'roll', dir: Math.sign(x1 - x0), face: Math.sign(x0 - P.x) || 1 } : null,
      front(q, X, Y) {
        const u = Math.min(1, q.t / T); for (const [v, r, c, o] of [[u - .09, 3, 1, 0], [u - .05, 4, 2, 0], [u, 6, 1, 0], [u, 5, 2, -.4], [u, 3.2, 3, -1], [u, 1.4, 5, -1.6]]) { if (v < 0) continue; const [x, y] = at(v), R = Math.round(r), sx = rn(X(x) + o), sy = rn(Y(y) + o); g.fillStyle = fire && c < 5 ? ['#7a1f0c', '#a8321a', '#dd5a22', '#ffa63e'][c] : SOUP[c]; for (let j = -R; j <= R; j++) { const w = Math.round(Math.sqrt(R * R + .6 - j * j)); g.fillRect(sx - w, sy + j, w * 2 + 1, 1); } }
        /* где шлёпнется */ const k = smooth(q.t / .2), sx = rn(X(x1)), sy = rn(Y(gy(x1))); g.fillStyle = '#1d0f0a'; g.fillRect(sx - rn(9 * k), sy - 1, rn(18 * k), 2);
      },
      glow(q, SX, SY) { glowAt(g, SX(q.x), SY(q.y), 24, fire ? '255,130,50' : '255,180,90', fire ? .4 : .2); } });
  }
  /* сорвалось с балки. Сперва сыплется труха и на полу растёт тень, потом летит сама вещь */
  function drop(f, x, TT, kind) {
    x = clamp(x, ARENA.x0 + 14, ARENA.x1 - 14); const H = 226, fly = .36, n0 = rn(rnd(0, 15)), turn = pick([-2, 2, 3]), sharp = kind === 'crock';
    return duelPut({ tag: 'drop', x, T: TT, w: 12, kind, hit: false, down: 0, hop: 0,
      step(q, dt) {
        if (!q.down) {
          if (f.dead) return true; if (q.t < TT - fly && Math.random() < dt * 20) part(x + rnd(-9, 9), gy(x) - rnd(150, 210), 0, rnd(30, 80), .9, hex(pick(['#6b5a44', '#8c775a', '#4a3d2f'])), { g: 160 });
          const h = H * (1 - clamp((q.t - TT + fly) / fly, 0, 1) ** 2); if (!q.hit && q.t > TT - .1 && duelIn(x, 11, h - 4, h + 20)) { const r = duelBurn(f, 'rock', { x: P.x + P.face * 6, dmg: 17, stam: 26, push: 50 }); if (r !== 'none') q.hit = true; }
          if (q.t < TT) return false; q.down = q.t; snd(sharp ? 'clay' : FOOD[kind] ? 'thud' in SFX ? 'thud' : 'knock' : 'clang', x, .8); shake(1.1); FX.dust(x, 5, 9, 46);
          if (sharp) { const b = made('ckCrockO', () => { const o = new Buf(70, 70); BITS.crock(o); return o.outline(EDGE); }); shatter(b, 32, 46, x, gy(x), 'clay', 9, Math.random() < .5 ? 1 : -1, .9); return true; } return false;
        }
        const a = q.t - q.down; q.hop = a < .34 ? 15 * Math.sin(a / .34 * PI) : a < .52 ? 4 * Math.sin((a - .34) / .18 * PI) : 0; if (a > .34 && !q.rang) { q.rang = 1; snd(FOOD[kind] ? 'knock' : 'tapIron', x, .5); }
        /* окорок с пола тоже окорок */
        if (FOOD[kind] && a > .5 && !f.dead && Math.abs(P.x - x) < 13 && Math.abs(gy(x) - P.y) < 8 && ['move', 'roll', 'land'].includes(P.state) && P.hp < maxHp()) { P.hp = Math.min(maxHp(), P.hp + rn(maxHp() * FOOD[kind])); snd('eat', P.x); FX.text(P.x, P.y - 54, G.seen.hamBite ? 'Ням' : 'Упало — значит, моё', C.gold[2]); G.seen.hamBite = 1; return true; }
        return a > (FOOD[kind] ? 7 : 2.6);
      },
      front(q, X, Y) {
        const gx = rn(X(x)), y0 = rn(Y(gy(x))), a = q.t - q.down;
        if (!q.down) { const k = clamp(q.t / (TT - fly), 0, 1), w = rn(4 + 10 * k); g.fillStyle = '#0d0807'; g.globalAlpha = .35 + .5 * k; for (const [dy, s] of [[-1, .7], [0, 1], [1, .7]]) g.fillRect(gx - rn(w * s), y0 + dy, rn(w * s) * 2 + 1, 1); if (k > .55 && Math.sin(G.ft * 30) > 0) { g.fillStyle = '#e0a860'; g.fillRect(gx - w - 2, y0, 2, 1); g.fillRect(gx + w + 1, y0, 2, 1); } g.globalAlpha = 1; }
        const u = (q.t - TT + fly) / fly; if (!q.down && u <= 0) return; const n = q.down ? n0 + turn * 3 + rn(Math.min(1, a / .34) * turn) : n0 + rn(u * turn * 3), lie = kind === 'ham' ? 15 : kind === 'links' ? 13 : 12, y = q.down ? y0 - lie - rn(q.hop) : y0 - lie - rn(H * (1 - u * u)), out = FOOD[kind] ? 7 : 2.6, fade = q.down ? 1 - smooth((a - out + .5) / .5) : 1;
        g.globalAlpha = fade; if (q.down) { g.fillStyle = '#0d0807'; g.fillRect(gx - 12, y0 + 1, 25, 1); } g.drawImage(bitPic(kind, n), gx - 38, y - 38); g.globalAlpha = 1;
      } });
  }
  function rattle(f, n, x0, spread) { const W = WARE.slice().sort(() => Math.random() - .5); let food = 0; for (let i = 0; i < n; i++) { let k = W[i % W.length]; if (FOOD[k] && food++) k = pick(['pan', 'skillet', 'crock']); drop(f, x0 + (i ? (i % 2 ? 1 : -1) * Math.ceil(i / 2) * spread + rnd(-9, 9) : 0), .78 + i * .17, k); } }

  /* ---------- перец ---------- */
  function cloud(f, x, d) {
    const big = hot(f) ? 1.12 : 1, life = hot(f) ? 6.2 : 5, k = q => smooth(q.t / .7) * (1 - smooth((q.t - q.life + .7) / .7));
    return duelPut({ tag: 'cloud', x, y: 34, d, life, r: 40 * big, breath: 0, calm: 0,
      step(q, dt) {
        if (f.dead) q.life = Math.min(q.life, q.t + .7); if (q.t > q.life) return true; q.x = clamp(q.x + q.d * dt * (q.v ?? (q.t < .7 ? 34 : 13)), ARENA.x0 + 24, ARENA.x1 - 24); if (q.v) q.v *= Math.exp(-2.4 * dt); q.calm -= dt;
        const inside = k(q) > .6 && Math.abs(P.x - q.x) < q.r - 6 && gy(q.x) - P.y < 66 && P.state !== 'die'; q.breath = clamp(q.breath + (inside && P.inv <= 0 ? dt : -dt * .8), 0, 2);
        if (inside && Math.random() < dt * 9) part(P.x + P.face * 6, P.y - 36, rnd(-14, 14), rnd(-24, -6), .5, hex('#cfe3ee'), { g: 60 });
        if (q.breath > .62 && q.calm <= 0 && !P.air && !['roll', 'hop', 'downed', 'broken'].includes(P.state)) { q.breath = 0; q.calm = 1.5; snd('sneeze', P.x, .9, 1.5); const y = P.y; if (duelBurn(f, 'rock', { x: P.x + P.face * 6, dmg: 5, stam: 30, push: 76, unblock: true }) === 'hit') FX.text(P.x, y - 56, 'Апчхи!', C.gold[2]); for (let i = 0; i < 12; i++) part(P.x + P.face * 8, P.y - 34, P.face * rnd(40, 130), rnd(-40, 16), rnd(.2, .5), hex(pick(['#d9c08a', '#a98f62', '#e6efe9'])), { g: 60, drag: 2 }); }
        return false;
      },
      box: q => [q.x, q.r - 6, 0, 68],
      /* взмах клинка разгоняет взвесь */
      cut(q, o) { if (q.t < .35) return false; q.life = Math.min(q.life, q.t + .5); q.v = 120; q.d = P.face; snd('swing2', q.x, .6); for (let i = 0; i < 26; i++) part(q.x + rnd(-30, 30), gy(q.x) - rnd(6, 62), P.face * rnd(30, 150), rnd(-50, 20), rnd(.3, .8), hex(pick(['#87704c', '#a98f62', '#66523a', '#1f1710'])), { g: 30, drag: 1.8 }); return true; },
      front(q, X, Y) { const a = k(q); if (a < .04) return; const n = (Math.floor(q.t * 7) % CLOUD), w = rn(104 * big * lerp(.55, 1, smooth(q.t / .7)) * (q.v ? 1.25 - .25 * a : 1)), h = rn(74 * big * lerp(.5, 1, smooth(q.t / .7))); g.globalAlpha = .8 * a; g.drawImage(cloudPic(n), rn(X(q.x)) - (w >> 1), rn(Y(gy(q.x))) + 2 - h, w, h); g.globalAlpha = 1; } });
  }
  /* ---------- тарелка ребром по полу ---------- */
  function wheel(f, d) {
    const x0 = f.x + d * 54; return duelPut({ tag: 'wheel', x: x0, d, v: 206, hit: false, a: 0,
      step(q, dt) { const fall = Math.min(1, q.t / .2); q.x += d * q.v * dt; q.a += q.v * dt / 14; if (f.dead || q.x < ARENA.x0 + 4 || q.x > ARENA.x1 - 6) { crash(q); return true; } if (Math.random() < dt * 16) part(q.x - d * 12, gy(q.x) - 1, -d * rnd(10, 40), rnd(-30, -8), .3, hex(pick(['#8c775a', '#b9a98a'])), { g: 160 }); if (!q.hit && fall === 1 && duelIn(q.x, 9, -2, 24)) { const r = duelBurn(f, 'rock', { x: q.x - d * 12, dmg: 15, stam: 24, push: 90, low: true }); if (r !== 'none') { q.hit = true; if (r !== 'dodge') { crash(q); return true; } } } return false; },
      threat: q => !q.hit && (P.x - q.x) * d > -4 && (P.x - q.x) * d < q.v * .2 + 12 ? { key: 'w', how: 'jump' } : null,
      box: q => [q.x, 13, 0, 30], cut(q) { crash(q); return true; },
      front(q, X, Y) { const lift = 44 * (1 - Math.min(1, q.t / .2) ** 2); g.save(); g.translate(rn(X(q.x)), rn(Y(gy(q.x))) - 14 - rn(lift)); g.fillStyle = '#0d0807'; g.fillRect(-9, 14 + rn(lift), 19, 1); g.rotate(d * q.a); g.drawImage(larderPlate(3).cv, -16, -16); g.restore(); } });
  }
  const crash = q => { const { raw } = larderPlate(3); shatter(raw, 16, 31, q.x, gy(q.x), 'clay', 8, q.d, .8); snd('clay', q.x, .8); };

  /* ---------- котёл накренился ---------- */
  /* от удара котёл ложится набок, варево переливается через край и бежит волной */
  function tipOver(f, d) {
    const s = northR(); s.tip = { d, t: 0 }; s.sway = .3; const lipX = KETTLE_X + d * 76, lipH = 52; snd('bong' in SFX ? 'bong' : 'bellIn', KETTLE_X, 1); snd('clang', KETTLE_X, .8); shake(3); FX.sparks(KETTLE_X - d * 50, gy(KETTLE_X) - 50, -d, 10); later(.3, () => { if (!f.dead) snd('splash', lipX, .9); });
    duelPut({ tag: 'pour', x: lipX, gone2: 0,
      step(q, dt) { if (f.dead) return true; if (q.t > .34 && !q.run) { q.run = 1; wave(f, lipX + d * 10, d); } if (q.t > .24 && q.t < .95) { if (Math.random() < dt * 60) part(lipX + d * rnd(4, 18), gy(lipX) - 3, rnd(-60, 60) + d * 30, rnd(-110, -30), rnd(.2, .45), hex(pick(SOUP.slice(2))), { g: 420 }); steam(lipX, gy(lipX) - 30, dt, 3); } return q.t > 1.2; },
      front(q, X, Y) { /* струя через край */
        const k0 = clamp((q.t - .16) / .12, 0, 1), k1 = clamp((q.t - .84) / .16, 0, 1); if (k0 <= 0 || k1 >= 1) return; const y0 = Y(gy(lipX)); for (let j = rn(lipH * k1); j < lipH * k0; j++) { const v = j / lipH, x = rn(X(lipX) + d * (1 + 17 * Math.sqrt(v))), w = rn(5 + 4 * v + Math.sin(j * .5 - G.ft * 34) * 1.1), y = rn(y0 - lipH + j); g.fillStyle = SOUP[1]; g.fillRect(x - w, y, w * 2, 1); g.fillStyle = SOUP[2]; g.fillRect(x - w + 1, y, w * 2 - 2, 1); g.fillStyle = SOUP[3]; g.fillRect(x - rn(w * .4), y, rn(w * .8), 1); if (Math.sin(j * .7 - G.ft * 40) > .2) { g.fillStyle = SOUP[4]; g.fillRect(x - 1, y, 2, 1); } } },
      glow(q, SX, SY) { glowAt(g, SX(lipX), SY(gy(lipX) - 30), 50, '255,170,80', .25 * clamp(q.t / .3, 0, 1) * (1 - clamp((q.t - .8) / .4, 0, 1))); } });
  }
  function wave(f, x, d) {
    duelWave(f, { x, d, v: 214, dmg: 19, kind: 'fire', hi: 18, n: 4, w: 12, stam: 34, push: 130, glow: '255,178,92', sparks: SOUP.slice(2).map(hex), put(px, py, ph, k) { const q = clamp(rn(k * 12), 1, 12), c = wavePic(d, Math.floor(G.ft * 11 + ph * 5) % 6, q); g.drawImage(c, rn(px) - 24, rn(py) - 29); }, trail(q, px) { if (Math.random() < .16) pool(f, px, 1.5); } });
    snd('splash', x, .8);
  }

  /* ---------- приёмы ---------- */
  duelClips('cook', {
    ladle: ['sgCLadle', .82, .98, 1.43], pound: ['ckPound', .5, .7, 1.7, { flow: 1 }], hip: ['ckHip', .4, .5, .7], shove: ['sgCShove', .72, .87, 1.33], fling: ['ckFling', .62, .78, 1.24], shot: ['sgCPlate', .79, .94, 1.42],
    cast: ['sgCScoop', .65, .83, 1.07], pepper: ['ckPepper', .56, .7, 1.4, { flow: 1 }], leap: ['sgCDrop', .87, 1.11, 1.48], sit: ['ckSit', .42, .7, 1.5, { map: u => u < .5 ? lerp(.42, .7, u / .5) : lerp(.7, 1, (u - .5) / .5) }], boil: ['ckBang', .66, .79, 1.2], proba: ['ckSip', .8, 1.1, 1.9, { flow: 1 }],
  });
  const thud = (f, x, k = 1) => { FX.dust(x, 10 * k, 20, 74); snd('slam', x, .55 + .2 * k); shake(1.3 * k); kick(0, 2 * k); };
  const near = (a, b) => (f, d) => d > a && d < b, kettleSide = f => (KETTLE_X - f.x) * f.face;
  /* тарелка уходит с самой ладони, верхняя в стопке */
  const plate = (f, lead = .18) => {
    const s = northR(), n = f.plates || 1, r = sagaLordArt.rig(f); larderFlight(s, f, northArenaX(P.x + P.vx * lead, 12), null, 0, 0); const q = s.dishes.at(-1); f.plates = Math.max(0, n - 1);
    if (q && r?.off) { q.from = q.x = f.x + f.face * (r.off[0] + 3 * (n - 1)); q.top = q.y = f.y + r.off[1] - 9 - 4 * (n - 1); q.dir = Math.sign(q.goal - q.from) || f.face; }
  };
  DUEL.cook = {
    music: 'supper', kind: 'rock', sting: 1.16, power: 1.2, slow: .44, girth: .72, regen: 9, quick: .9, haste: 1.24, breath: ['#7d7060', '#a99b84', '#cdbfa6'], surge: [[2, 3], [3, 4]], puff: [1.3, .95], gap: [.3, .18], sip: [.7, .85], keep: [[56, 96], [50, 86]],
    spark: f => bowlAt(f), hush: () => !!northR().dunk,
    moves: {
      /* черпаком с плеча. Рука может замереть над головой */
      ladle: { near: [22, 112], w: 1.25, wind: .84, act: .52, cool: .5, lo: 4, hi: 100, dmg: 26, stam: 42, push: 130, heavy: true, hang: [.82, .42, .2, .42], on(f) { const x = f.x + f.face * 92; thud(f, x, 1.3); spill(f, x, true); }, next: [['hip', .5, near(0, 62)], ['sit', .6], ['pound', .26, near(40, 96)]] },
      /* отбивная: раз, два и… три */
      pound: { near: [18, 96], w: 1.15, cd: 4, wind: .52, act: 1.2, cool: .52, lo: 2, hi: 92, top: 74, hits: [{ at: .147, dmg: 14, stam: 22, push: 50 }, { at: .447, dmg: 14, stam: 22, push: 50 }, { at: .822, dmg: 22, stam: 40, push: 140, heavy: true }], dash: [[.02, .14, 12], [.28, .44, 18], [.64, .81, 24]], gap: 20, on(f, i) { const x = f.x + f.face * 84; thud(f, x, i === 2 ? 1.3 : .7); if (i === 2) spill(f, x, hot(f)); else splash(x, gy(x) - 5, 6, 60); }, next: [['hip', .45, near(0, 60)], ['sit', .5]] },
      /* животом */
      hip: { near: [0, 60], w: (f, d) => d < 44 ? 1.7 : .8, wind: .42, act: .46, cool: .46, lo: -12, hi: 50, dmg: 15, stam: 40, push: 300, parry: false, hits: [{ at: .24, win: .09 }], dash: [[.04, .26, 30]], gap: 2, on(f) { snd('puff', f.x, .8); FX.dust(f.x, 8, 20, 60); }, next: [['shot', .55, near(104, 999), .5], ['ladle', .4, near(54, 112), .6]] },
      /* «Кыш!» — ребром черпака вперёд, с разбега */
      shove: { near: [76, 196], w: 1, wind: .6, act: .54, cool: .46, lo: -4, hi: 80, top: 70, dmg: 20, stam: 36, push: 170, hits: [{ at: .22, win: .12 }], dash: [[.03, .32, 92]], gap: 20, go(f) { FX.dust(f.x, 9, 18, 60); lordSpeak(f, 'shoo'); }, next: [['hip', .5, near(0, 60)], ['ladle', .36, near(40, 112), .58], ['sit', .5]] },
      /* плеснула: комки варева ложатся веером */
      fling: { near: [70, 250], w: .95, cd: 6, wind: .62, act: .6, cool: .44, hits: [{ at: .28, free: true }], go() { snd('whirlS' in SFX ? 'whirlS' : 'swing2', P.x, .4); }, on(f) { const n = hot(f) ? 4 : 3, d0 = clamp(f.dist() + P.vx * f.face * .3, 74, 230), [x] = bowlAt(f); splash(x, bowlAt(f)[1], 12, 80); for (let i = 0; i < n; i++) { const o = d0 + [0, -46, 48, 92][i]; if (o > 50) glob(f, northArenaX(f.x + f.face * o, 10), .58 + o * .0014 + i * .05); } } },
      /* тарелки одна за другой; во второй половине последняя катится по полу */
      shot: { near: [104, 420], w: (f, d) => d > 190 ? 1.7 : .9, cd: 6, wind: .7, act: f => hot(f) ? 1.36 : 1.02, cool: .34, hits: [{ at: .1, free: true }, { at: .38, free: true }, { at: .66, free: true }], start(f) { f.plates = hot(f) ? 4 : 3; lordSpeak(f, 'dish'); }, on(f) { plate(f); northR().sway = .2; }, after(f, i) { if (i === 2 && hot(f)) later(.3, () => { if (!f.dead && G.inBoss) { f.plates = 0; snd('tapClay', f.x, .9); wheel(f, f.face); } }); } },
      /* черпаком в котёл */
      cast: { near: [26, 100], w: 1, cd: 7, wind: .9, act: .51, cool: f => f.scooped ? 1.31 : .55, unblock: true, lo: -8, hi: 94, top: 29, dmg: 14, stam: 30, push: 60, hits: [{ at: .11, win: .08 }], start(f) { f.scooped = false; f.splashed = false; }, on(f) { f.scoopX = P.x; }, after(f, i, r) { if (r === 'hit' && P.state !== 'die') { kettleCatch(f); lordSpeak(f, 'scoop'); } } },
      /* перчит */
      pepper: { near: [50, 250], w: f => northR().things?.some(q => q.tag === 'cloud') ? 0 : 1.3, cd: 12, wind: .62, act: 1, cool: .4, mute: true, hits: [{ at: .16, free: true }, { at: .44, free: true }, { at: .72, free: true }], start(f) { lordSpeak(f, 'pepper'); }, on(f, i) { const r = sagaLordArt.rig(f)?.off || [50, -60], x = f.x + f.face * (r[0] + 14), y = f.y + r[1]; snd('grind' in SFX ? 'grind' : 'creak', x, .5); for (let j = 0; j < 12; j++) part(x + rnd(-5, 5), y + rnd(0, 8), f.face * rnd(10, 70), rnd(-10, 50), rnd(.4, .9), hex(pick(['#1f1710', '#87704c', '#a98f62'])), { g: 50, drag: 1.6 }); if (!i) { const d = clamp(f.dist() - 10, 74, 150); cloud(f, northArenaX(f.x + f.face * d, 30), f.face); } } },
      /* прыжок всей тушей: с балок сыплется утварь */
      leap: { near: [112, 330], w: 1, cd: 7, wind: .78, act: .84, cool: .62, unblock: true, leap: [.03, .44, 66, 34], dmg: 27, stam: 46, push: 160, fell: true, hits: [{ at: .45, win: .05, round: true, lo: 0, hi: 54, top: 40 }], on(f) { thud(f, f.x, 2); shake(3.4); rattle(f, hot(f) ? 5 : 3, clamp(P.x + P.vx * .3, ARENA.x0 + 30, ARENA.x1 - 30), 54); northR().sway = .8; }, next: [['hip', .34, near(0, 60)], ['sit', .4]] },
      /* кто засиделся за спиной */
      sit: { link: true, near: [0, 74], wind: .44, act: .52, cool: 1.1, unblock: true, dmg: 24, stam: 44, push: 150, fell: true, hits: [{ at: .5, win: .07, side: -1, lo: -14, hi: 66, top: 34 }], dash: [[.06, .5, -34]], start(f) { snd('creak', f.x, .9); }, on(f) { thud(f, f.x - f.face * 26, 1.8); lordSpeak(f, 'sit'); if (hot(f)) rattle(f, 2, f.x - f.face * 60, 50); } },
      /* черпаком по котлу, как в гонг */
      boil: { hot: true, near: [0, 420], w: 1.7, cd: 10, wind: .74, act: .5, cool: .5, when: f => { const q = kettleSide(f); return q > 20 && q < 132; }, lo: 8, hi: 98, dmg: 20, stam: 38, push: 140, start(f) { lordSpeak(f, 'boil'); }, on(f) { tipOver(f, f.face); } },
      /* пробует суп */
      proba: { near: [128, 420], w: f => f.hp < f.hpMax * .84 && (f.sips || 0) < 3 ? 1.5 : 0, cd: 17, wind: .74, act: 1.3, cool: .4, mute: true, dim: true, hits: [{ at: .2, free: true }, { at: .48, free: true }, { at: .76, free: true }], start(f) { f.sips = (f.sips || 0) + 1; f.sipHp = f.hp; }, on(f, i) { const n = rn(f.hpMax * .017), r = sagaLordArt.rig(f)?.head || [20, -80], x = f.x + f.face * (r[0] + 16), y = f.y + r[1] + 6; f.hp = Math.min(f.hpMax, f.hp + n); f.sipHp = f.hp; snd('drink', f.x, .8); FX.text(x, y - 30, '+' + n, hex('#a9d08a')); for (let j = 0; j < 7; j++) part(x + rnd(-8, 8), y + rnd(-4, 8), rnd(-10, 10), rnd(-44, -16), .7, hex(pick(['#a9d08a', '#ffe2a0', '#dff0c0'])), { g: -20, drag: 1 }); if (!i) lordSpeak(f, 'proba'); } },
    },
    far: (f, d) => d > 200 ? 'shot' : 'leap', rear: (f, d) => d < 68 && Math.random() < .66 ? 'sit' : null,
    thirst: (f, d) => (P.x - f.x) * f.face < 0 ? d < 68 ? 'sit' : null : d < 112 ? ['ladle', .48] : d < 196 ? ['shove', .44] : ['shot', .48],
    tick(f, dt) {
      const s = northR();
      /* ударили под руку — обожглась */
      if (f.action === 'proba' && (f.state === 'wind' && f.anim > .4 || f.state === 'attack') && f.hp < (f.sipHp ?? f.hp) - 4) { const [x, y] = bowlAt(f); splash(x, y, 22, 110); snd('sizzle', x, .9); snd('growlB', f.x, .8); f.begin('scald', 1.35); f.puff = 0; lordSpeak(f, 'scald'); FX.text(f.x, f.y - f.tall - 6, 'Обожглась!', C.gold[2]); return; }
      /* и сама не лучше: перец не выбирает */
      const q = s.things?.find(q => q.tag === 'cloud' && q.t > 1.1 && q.t < q.life - .6 && Math.abs(q.x - f.x) < q.r - 4); f.sniff = q && ['move', 'recover', 'wind', 'turn'].includes(f.state) ? (f.sniff || 0) + dt : 0;
      if (q && f.sniff > .32) { f.sniff = 0; f.nose = q; f.begin('sneeze', 1.9); f.blown = false; f.puff = 0; snd('snoreIn', f.x, .9); }
      if (hot(f) && !f.flamed) f.flamed = true;
    },
    states: {
      /* А… А… АПЧХИ! Сносит и перец, и рыцаря */
      sneeze(f, dt) {
        if (!f.blown && f.anim >= .36) { f.blown = true; snd('sneeze', f.x, 1, .6); snd('puff', f.x, 1); shake(2.6); lordSpeak(f, 'sneeze'); const d = f.face; for (const q of northR().things || []) if (q.tag === 'cloud') { q.life = Math.min(q.life, q.t + .5); q.v = 190; q.d = d; } const r = sagaLordArt.rig(f)?.head || [24, -78]; for (let i = 0; i < 34; i++) part(f.x + d * (r[0] + 18), f.y + r[1] + 8, d * rnd(60, 260), rnd(-50, 70), rnd(.25, .7), hex(pick(['#d9c08a', '#a98f62', '#e6efe9', '#87704c'])), { g: 50, drag: 2.2 }); const a = (P.x - f.x) * d; if (a > 0 && a < 130 && P.state !== 'die' && P.inv <= 0) { P.vx = d * 250; FX.dust(P.x, 7, 12, 60); } }
        f.y = gy(f.x); if (f.anim >= 1) { f.begin('move', 1); f.cd = .15; }
      },
      /* прыгает на одной ноге и машет на язык */
      scald(f) { f.y = gy(f.x); if (Math.random() < .25) { const r = sagaLordArt.rig(f)?.head || [24, -78]; part(f.x + f.face * (r[0] + 16), f.y + r[1] + 4, rnd(-10, 10), rnd(-50, -20), .6, hex(pick(['#cfc2ac', '#8f8271'])), { g: -20, drag: 1 }); } if (f.anim >= 1) { f.begin('move', 1); f.cd = .2; } },
    },
    wake(f) { snd('tapIron', f.x, 1); northR().sway = .3; },
    half(f) { const s = northR(); s.heat = .01; s.sway = 1; snd('flame', KETTLE_X, 1); snd('bong' in SFX ? 'bong' : 'bellIn', KETTLE_X, .8); FX.embers(KETTLE_X, gy(KETTLE_X) - 40, 40, 90); shake(3); },
    end(f) { const s = northR(); s.heat = 0; s.tip = null; },
    pose(e, r, s, p) {
      /* разворот: черпак встаёт торчком, она переступает и показывает другой бок. На середине всё стоит по оси */
      if (e.state === 'turn') { const q = e.anim, k = Math.sin(q * PI) ** .7, half = q < .5, step2 = Math.max(0, Math.sin(q * PI * 4)), mid = { hy: 3.4, hx: 0, ln: 1, hdx: 0, hdy: .6, nod: 3, tw: 0, ax: 1.2, ay: 5.5, wa: -90, bx: 2, by: 9, two: 1, f1x: -6, f2x: 6, f1y: 0, f2y: 0 }; for (const n in mid) p[n] = lerp(p[n] ?? 0, mid[n], k); p[half ? 'f2y' : 'f1y'] = -5 * step2 * (half ? q < .25 : q < .75); p.face = 'mad,0,0'; p.stepping = true; p.smear = null; }
      const u = s.u, t = e.t || 0, act = s.going ? e.action : '', h = r.head || [20, -80];
      if (act === 'pepper' || act === 'proba' || act === 'sit' || act === 'hip') p.smear = null;
      if (act === 'shot') { /* полка опустела: рука берёт следующую тарелку */ if (s.hit) { p.gk = 0; const n = e.struck || 0, at = [.1, .38, .66][Math.min(2, n)], v = unit((u - (at - .14)) / .14), back = n < 3 ? Math.sin(PI * v) * (n ? 1 : .2) : 0; p.bx -= 6 * back; p.by -= 9 * back; p.tw += .8 * back; p.ln -= 5 * back; p.op2 = 1 - back; } }
      if (act === 'pepper') { p.face = 'glad,0,0'; p.grin = s.hit ? .8 : 0; }
      if (act === 'hip' || act === 'sit') { p.rollBowl = .67; }
      if (act === 'sit') { const q = s.hit ? step(.3, .5, u) : s.cool ? 1 - step(.5, .8, u) : 0; p.stepping = s.hit && u < .5; p.face = s.cool && u < .55 ? 'pain,0,1' : s.hit ? 'fury,0,0' : 'mad,-1,0'; p.lid = s.cool ? 1 - .5 * env(u, .02, .1, .3, .5) : 1; p.hy += q * .5; }
      if (act === 'proba') { const k = s.w ? step(.45, .95, u) : s.hit ? 1 : 1 - step(0, .3, u), sip = s.hit ? .5 - .5 * Math.cos(u * TAU * 3.55) : 0, a = lerp(-52, -72, sip) * RAD; p.rollBowl = .67 - .5 * sip; p.gk = k; p.g1x = h[0] + 25 - 49 * Math.cos(a); p.g1y = h[1] + 9 - sip * 2 - 49 * Math.sin(a); p.wa = lerp(p.wa, a / RAD, k); p.nod -= 7 * sip; p.lid = 1 - .8 * sip; p.face = 'glad,0,0'; p.boil = .2; }
      if (e.state === 'sneeze') {
        const a = t / (e.dur || 1.9), inh = step(0, .32, a) * (1 - step(.34, .37, a)), hic = inh * (.5 + .5 * Math.sin(a * 62)), blow = step(.34, .38, a) * (1 - step(.5, .74, a)), daze = step(.5, .62, a) * (1 - step(.86, 1, a));
        p.two = 0; p.bx = lerp(p.bx, 9, inh); p.by = lerp(p.by, -14, inh); p.bb = 2; p.nod += -25 * inh - 5 * hic + 30 * blow + daze * (8 + 7 * Math.sin(t * 7)); p.ln += -9 * inh + 15 * blow + 3 * daze; p.hdx += -1.5 * inh + 3 * blow; p.hx += -3 * inh + 5 * blow; p.hy += 1.5 * blow; p.jaw = Math.max(.35 * inh + .3 * hic, blow); p.lid = 1 - step(.1, .3, a) * (1 - step(.56, .7, a)); p.wa += 24 * blow; p.face = a < .36 ? 'pain,0,-1' : blow > .3 ? 'pain,1,0' : 'dizzy,0,0'; if (blow > .2) { p.bx = lerp(p.bx, 16, blow); p.by = lerp(p.by, 4, blow); }
      }
      if (e.state === 'scald') {
        const a = e.anim, k = step(0, .08, a) * (1 - step(.84, 1, a)), hop = Math.abs(Math.sin(t * 8.4)), fan = Math.sin(t * 34);
        p.two = 0; p.bx = lerp(p.bx, 13 + fan * 2, k); p.by = lerp(p.by, -13 + fan * 3, k); p.bb = 2; p.op2 = 1; p.hy -= 3.6 * hop * k; p.f1y = -4.5 * hop * k; p.f2y = -(3 + 4 * (1 - hop)) * k * (Math.sin(t * 4.2) > 0 ? 1 : .2); p.nod += (-15 + 5 * Math.sin(t * 15)) * k; p.ln -= 4 * k; p.jaw = Math.max(p.jaw || 0, .95 * k); p.face = 'pain,0,0'; p.wa += 20 * k; p.stepping = true;
      }
    },
    /* в левой руке мельница, на черпаке огонь */
    over(e, r, s) {
      const act = s.going ? e.action : '';
      if (act === 'pepper' && r.off && !(s.cool && s.u > .5)) { const k = s.w ? step(.14, .34, s.u) : 1, tip = s.w ? lerp(0, 11, step(.3, .9, s.u)) : 11.5 + 1.5 * Math.sin(s.u * 40); g.save(); g.globalAlpha *= k; g.drawImage(millPic(rn(tip)), rn(r.off[0]) - 20, rn(r.off[1]) - 22); g.restore(); }
      if (e.flamed && e.state !== 'die' && r.tip && !(act === 'proba')) { const [x, y] = bowlLocal(r), v = clamp(Math.abs(e.vx || 0) / 60, 0, 1); fireSm.put(x, y + 5, 3.1, .78 + .2 * s.light); fireSm.put(x - 6, y + 5, 5.7, .5 + .14 * s.light); fireSm.put(x + 6, y + 5, 9.3, .46 + .16 * s.light); if (Math.random() < .2) { const q = bowlAt(e); part(q[0] + rnd(-5, 5), q[1] - 6, rnd(-8, 8), rnd(-50, -20), rnd(.3, .7), pick(C.ember), { g: -20, drag: 1.2 }); } }
    },
  };
  const bowlLocal = r => [r.hand[0] + Math.cos(r.a.wa) * 49, r.hand[1] + Math.sin(r.a.wa) * 49];
  const front0 = L.front; L.front = (e, r, s) => { front0(e, r, s); DUEL.cook.over(e, r, s); };
  Object.assign(sagaLordArt.tools, { supper: { bitPic, puddle, wavePic, millPic, cloudPic, WARE, drop } });

  /* ---------- музыка: «В пещере горного короля» Грига (1875), пересказанная кухней. Начинает на цыпочках: фагот да щипок,
     по доске стучит нож. Чем меньше у хозяйки сил, тем быстрее и громче, и под конец грохочут все крышки сразу ---------- */
  const HALL = [0, 2, 3, 5, 7, 3, 7, null, 6, 2, 6, null, 5, 1, 5, null, 0, 2, 3, 5, 7, 3, 7, 12, 10, 7, 3, 7, 10, null, null, null];
  const RISE = [7, 9, 11, 12, 14, 11, 14, null, 15, 11, 15, null, 14, 11, 14, null, 7, 9, 11, 12, 14, 11, 14, null, 15, 11, 15, null, 14, null, null, null];
  /* аккорд на каждую четверть круга: си минор, соскальзывает на полтона вниз и возвращается */
  const UNDER = [[0, [0, 3, 7]], [0, [0, 3, 7]], [2, [2, 6, 9]], [1, [1, 5, 8]], [0, [0, 3, 7]], [0, [0, 3, 7]], [3, [3, 7, 10]], [3, [3, 7, 10]]];
  let pace = .262;
  MUSIC.supper = (a, t, i) => {
    const b = a.mus, f = G.foes.find(q => q.saga === 'cook'), low = f ? clamp(1 - f.hp / f.hpMax, 0, 1) : 0, hot = !!(f && f.phase >= 2), wild = low > .78;
    if (!i) pace = .262; pace += (lerp(.262, .156, low ** .9) - pace) * .05;
    const dt = pace, k = i % 96, up = k >= 32 && k < 64, s = k % 32, e = k % 8, line = up ? RISE : HALL, m = line[s], [root, chord] = up ? [s % 16 > 7 && s % 8 < 4 ? 8 : 7, [7, 11, 14]] : UNDER[s >> 2];
    const chop = (at, v) => { a.n({ at, f: 1900, q: 2.2, d: .028, v, bus: b }); a.o({ at, f: 560, f2: 250, d: .036, v: v * .9, bus: b }); };
    const lid = (at, v, d = .2) => { for (const [z, w] of [[1, 1], [1.47, .7], [2.09, .5], [2.83, .28]]) a.o({ at, f: 742 * z, d: d / z ** .4, v: v * w, bus: b, echo: .2 }); a.n({ at, type: 'highpass', f: 5200, d: d * .55, v: v * 1.5, bus: b }); };
    const pot = (at, v, F = 96) => { a.o({ at, f: F, f2: F * .5, d: .2, v, bus: b }); a.n({ at, type: 'lowpass', f: 520, d: .05, v: v * .35, bus: b }); };
    /* напев */
    if (m !== null) {
      let n = 1; while (s + n < 32 && line[s + n] === null) n++;
      const d = dt * Math.min(n, 3) * (n > 1 ? .72 : .6), y = 47 + m, w = (s % 4 === 0 || n > 1 ? 1 : .8) * lerp(1.4, 1.1, low);
      a.o({ at: t, w: 'sawtooth', f: M(y), d, a: .01, v: .135 * w, lp: 620 + 700 * low, bus: b, echo: .18 });
      a.o({ at: t, w: 'triangle', f: M(y), d: d * 1.5, a: .006, v: .21 * w, bus: b });
      a.o({ at: t, w: 'triangle', f: M(y + 12), d: .17, v: .12 * w, bus: b, echo: .26 });
      if (low > .22) a.o({ at: t, w: 'sawtooth', f: M(y + 12), d: d * .8, a: .008, v: .022 + .016 * low, lp: 1500, bus: b, echo: .2 });
      if (hot) { for (const z of [-8, 7]) a.o({ at: t, w: 'sawtooth', f: M(y + 24), det: z, d: d * 1.1, a: .01, v: .02, lp: 2700, trem: 14, bus: b, echo: .3 }); a.o({ at: t, w: 'square', f: M(y), d, a: .014, v: .026, lp: 980, bus: b }); }
    }
    /* бас на цыпочках, аккорды в промежутках */
    if (e % 2 === 0) { const y = 35 + root + (e % 4 ? 7 : 0) - (root > 5 ? 12 : 0), v = lerp(.27, .25, low); a.o({ at: t, w: 'triangle', f: M(y + 12), d: .2, v: v * .8, bus: b }); a.o({ at: t, f: M(y), d: .28, v, bus: b }); }
    else if (i >= 32 || low > .1) for (const z of chord) a.o({ at: t, w: 'sawtooth', f: M(47 + z), d: .09, v: .026 + .022 * low, lp: 1250, bus: b });
    /* нож по доске, пестик, крышка */
    if (e % 2) chop(t, .075 + .04 * low); if (i >= 32 && s % 16 === 15) for (const j of [1, 2]) chop(t + dt * j / 3, .06 + .03 * low);
    if (e === 0) pot(t, .32 + .14 * low); if (e === 4 && (i >= 32 || low > .1)) pot(t, .2 + .16 * low, 122); if (hot && e % 4 === 3) pot(t + dt * .5, .2, 140);
    if (i >= 32 && e === 4) lid(t, .016 + .012 * low); if (hot && s % 16 === 0) lid(t, .05, .9); if (wild && e % 4 === 0) lid(t, .036, .34);
    /* варево булькает, пока его не разожгли */
    if (!hot && hash2(i, 5, 3) < .34) { const F = 250 + 190 * hash2(i, 2, 9); a.o({ at: t + dt * hash2(i, 7, 1), f: F, f2: F * 1.9, d: .05, v: .03, bus: b, echo: .2 }); }
    /* круг кончился: черпаком по котлу */
    if (k === 0 && i) for (const [z, v, d] of [[1, .07, 2.2], [1.51, .04, 1.6], [2.02, .034, 1.2], [2.74, .018, .8]]) a.o({ at: t, f: 185 * z, d, v: v * (hot ? 1.3 : 1), bus: b, echo: .5 });
    return dt;
  };
}
