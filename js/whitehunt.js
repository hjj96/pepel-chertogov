'use strict';
/* Бой Скади — «Белая охота». Богиня лыжников не ходит, а скользит: за ней по насту тянутся две нитки лыжни.
   Бьёт издалека, проносится насквозь с когтем лука у самых колен, тормозит боком и засыпает снегом, прыгает через голову.
   Стрелы, упавшие сверху, остаются торчать во льду и поют. Дёрнет тетиву — и каждая расцветёт ледяным кустом;
   но стрелу можно срубить раньше, а слушает охотница с закрытыми глазами.
   Отобьёшь её разбег — ляжет на спину лыжами кверху. Тяжёлый удар колет голубой лёд: в полынью она въезжает с разгона.
   Во второй половине поднимается буран. Саму охотницу не видно, видна только лыжня, и по ней — откуда ждать. */
{
  const T = sagaLordArt.tools, { step, unit, D } = T, L = sagaLordArt.lords.skadi, MESH = LOOK.sgSkadi.mesh, PI = Math.PI;
  const K0 = { hy: .65, ln: 2.05, ax: -1, ay: 11, wa: 35, bx: 13, by: 6, f1x: -6.4, f2x: 6.2, nod: 3, edge: 0 }, kf = (n, rows) => sagaLordArt.keyframes(n, K0, rows);
  const hot = f => f.phase >= 2, gy = x => ground(x), env = (u, a, b, c, d) => step(a, b, u) * (1 - step(c, d, u));
  const space = (H, a, z) => { const c = Math.cos(a), s = Math.sin(a); return (u, v, d = 0) => [H[0] + c * u - s * v, H[1] + s * u + c * v, z + d]; };
  const SNOW = FIRN.slice(5, 9), FROST = ['#2f93c4', '#7fd2ee', '#c9f4ff', '#ffffff'].map(hex);

  /* ---------- лыжи ---------- */
  /* берёзовая доска с загнутым носом: медная оковка, красная нить, под стопой полоска меха. Ближняя длиннее, дальняя — толчковая.
     Пятка свободна: нога перекатывается на носок, а доска лежит на снегу. В воздухе идёт за стопой */
  const BIRCH = vmat(ramp('#1f1512 #43291c #72492c #a87544 #d3a66a #f4dfae')), THREAD = vmat(ramp('#2a0f12 #541a1b #8a2c26 #b9493a #dc7a5c #f4b394'));
  function ski(c, l, z, v) {
    const near = z > 0, fa = (c.R.rot - l.pitch * 42) * RAD, own = near ? c.p.s1 : c.p.s2, a = own === undefined ? fa : (c.R.rot - own * 42) * RAD, q = lerp(1, .34, c.p.edge || 0);
    const toe = space(c.R.J(l.e), fa, z)(5.2, 3.3), cs = Math.cos(a), sn = Math.sin(a), at0 = space([toe[0] - cs * 5.2 + sn * 3.3, toe[1] - sn * 5.2 - cs * 3.3], a, z - .5), at = (u, w, d) => at0(u * q, w, d);
    const V = near ? .35 : -1.15, tail = near ? -19 : -14, nose = near ? 25 : 22;
    volBar(at(tail - 3, 3.9), at(tail, 4.6), .5, .95, BIRCH, { v: V }); volBar(at(tail, 4.6), at(1, 4.7), .95, 1.12, BIRCH, { v: V }); volBar(at(1, 4.7), at(nose, 4.6), 1.12, .95, BIRCH, { v: V });
    const tip = [[nose, 4.6, .95], [nose + 4, 3.5, .9], [nose + 6.8, 1, .8], [nose + 7.6, -2, .62], [nose + 6.3, -4.2, .3]];
    for (let i = 1; i < tip.length; i++) volStrand(at(tip[i - 1][0], tip[i - 1][1]), at(tip[i][0], tip[i][1]), tip[i - 1][2] + .1, tip[i][2] + .1, BIRCH, V + .2);
    volBar(at(nose - 2.4, 4.5, .5), at(nose - .2, 4.5, .5), 1.35, 1.3, D.brass, { v: V }); volBar(at(tail + 1, 4.6, .5), at(tail + 2.6, 4.6, .5), 1.25, 1.25, D.brass, { v: V - .4 });
    volStrand(at(nose - 5, 4.1, 1), at(nose - 3.2, 4.1, 1), 1, 1, THREAD, V); volStrand(at(-5.4, 3.2, .8), at(5.8, 3.2, .8), .62, .62, near ? D.wood : D.fur, V);
  }
  const boot = MESH.foot; MESH.foot = (c, l, z, v) => { if (c.p.skis) ski(c, l, z, v); boot(c, l, z, v); };
  /* скользящий шаг: лыжи ходят навстречу друг другу и не отрываются от снега, задняя пятка приподнята */
  const pose0 = L.pose; L.walk = false; L.pose = (e, r, s, p) => {
    pose0(e, r, s, p); p.edge ??= 0; const v = clamp(r.a.vx * r.face / 1.26, -140, 140), go = e.state === 'move' ? step(3, 40, Math.abs(v)) : 0;
    r.glide = (r.glide || 0) + v * (r.dt || 0) / 15; r.pivot = Math.max(0, (r.pivot || 0) - (r.dt || 0) / .17); if (r.look !== r.face) { if (r.look) r.pivot = 1; r.look = r.face; }
    if (go > .01) { const c = Math.sin(r.glide), f = Math.sign(v); p.f1x = lerp(p.f1x, -1 + 9 * c, go); p.f2x = lerp(p.f2x, 1 - 9 * c, go); p.f1p = -.5 * Math.max(0, -c * f) * go; p.f2p = -.5 * Math.max(0, c * f) * go; p.hy += go * (1.5 + 1.2 * Math.abs(c)); p.ln += go * (f > 0 ? 8 : -4); p.nod -= go * (f > 0 ? 6 : -2); p.ax -= 3 * c * go; p.bx += 2.4 * c * go; p.by += go * .8; p.wa += 9 * c * go; }
    /* разворот прыжком: лыжи на миг повёрнуты к нам носами */
    if (r.pivot > 0 && !s.going) { const k = Math.sin(r.pivot * PI); p.edge = Math.max(p.edge, k); p.hy -= 2.6 * k; p.f1y -= 2.6 * k; p.f2y -= 2.6 * k; }
  };
  const shod = (p, e) => { if (e.perch) return; p.skis = 1; const up = y => clamp((-y - 3) / 5, 0, 1); p.s1 = (p.f1p || 0) * up(p.f1y || 0); p.s2 = (p.f2p || 0) * up(p.f2y || 0); p.f1y = (p.f1y || 0) - 2; p.f2y = (p.f2y || 0) - 2; p.hy -= 2; };

  /* ---------- движения ---------- */
  const load = { hx: -4, hy: 5.4, ln: 15, ax: -8, ay: 6, bx: 12, by: 6, wa: 3, tw: -.6, f1x: -9, f2x: 5, nod: -11 }, push = { hx: 2, hy: 3, ln: 24, ax: 3, ay: 8, bx: 0, by: 11, wa: 50, tw: .8, f1x: -11, f1p: -.4, f2x: 8, nod: -17 };
  const tuck = { hx: -2, hy: 5, ln: 25, ax: -10, ay: 4, bx: 15, by: 8.6, wa: 111, tw: -.7, f1x: -5, f2x: 6, nod: -15 }, brake = { hx: 3, hy: 5.6, ln: -13, nod: 8, ax: -9, ay: 0, bx: 14, by: -2, wa: -20, tw: .3, f1x: 5, f2x: 10, edge: 1 };
  const plant = { hx: 1, hy: 2.2, ln: 6, ax: -5, ay: 8, bx: 13, by: 3, wa: -12, tw: -.4, nod: -4 }, tele = { hx: -2, hy: 7.4, ln: 6, nod: -2, ax: -10, ay: 1, bx: 15, by: 3, wa: 20, f1x: -14, f1p: -.9, f2x: 9 };
  /* упёрлась луком, оттолкнулась, пошла в присяде: коготь у самого льда. Потом боком, с веером снега */
  kf('whRide', [[0, {}], [.2, plant], [.46, load], [.6, push], [.74, tuck], [1.3, { ...tuck, ln: 27, by: 9, wa: 113 }], [1.44, brake], [1.72, { ...brake, ln: -9, hy: 5 }], [2.05, {}]]);
  /* то же начало, но коготь вверх: перед рыцарем встанет как вкопанная */
  kf('whStop', [[0, {}], [.2, plant], [.46, load], [.6, push], [.76, { hx: -1, hy: 3.4, ln: 12, ax: -6, ay: 5, bx: 14, by: 1, wa: -24, tw: -.5, f1x: -6, f2x: 6, nod: -7 }], [1.1, { hx: -1, hy: 3.6, ln: 10, ax: -5, ay: 4, bx: 15, by: 0, wa: -22, tw: -.5, f1x: -6, f2x: 6, nod: -6 }], [1.22, brake], [1.5, { ...brake, ln: -10 }], [1.8, {}]]);
  const low = { hx: 4.4, ln: 9, hy: 4.4, bx: 14, by: 9, ax: -7, ay: 8, wa: 122, tw: -1, f1x: -4, f2x: 11, nod: 13 };
  kf('whHook', [[0, low], [.2, { hx: -1, ln: 13, hy: 5.4, bx: 5, by: 11, ax: -9, ay: 7, wa: 152, tw: .7, f1x: -6, f2x: 9, nod: 1 }], [.34, { hx: -2, ln: 14, hy: 5.6, bx: 4, by: 11, ax: -9, ay: 7, wa: 158, tw: .8, f1x: -6, f2x: 9, nod: -2 }], [.42, { hx: 3, ln: 1, hy: 2, bx: 17, by: 0, ax: -8, ay: 9, wa: 70, tw: -.8, f1x: -5, f2x: 10, nod: 0 }], [.56, { hx: 2, ln: -7, hy: .6, bx: 13, by: -9, ax: -9, ay: 9, wa: -14, tw: -1, f1x: -6, f2x: 9, nod: -6 }], [.95, {}]]);
  /* лыжей в грудь */
  kf('whKick', [[0, {}], [.22, { hx: -4, hy: 2.6, ln: -4, ax: -9, ay: 6, bx: 7, by: 7, wa: 52, f1x: -4, f2x: 2, f2y: -6, f2p: .3, nod: 2 }], [.34, { hx: -5, hy: 2.8, ln: -10, ax: -10, ay: 4, bx: 6, by: 7, wa: 58, f1x: -4, f2x: 4, f2y: -12, f2p: .5, nod: 4 }], [.43, { hx: -3, hy: 1.4, ln: -18, ax: -11, ay: 2, bx: 9, by: 7, wa: 62, f1x: -4, f2x: 16, f2y: -17, f2p: .95, nod: 9 }], [.6, { hx: -3, hy: 1.6, ln: -16, ax: -11, ay: 3, bx: 9, by: 7, wa: 60, f1x: -4, f2x: 15, f2y: -16, f2p: .9, nod: 8 }], [.95, {}]]);
  /* приложила лук к уху и слушает */
  const hear = { hx: -1, hy: 1.6, ln: -1, ax: 4, ay: -1, bx: 12.4, by: -1.4, wa: -5, tw: -.3, nod: 9, hdx: 1, f1x: -7, f2x: 6 };
  kf('whHear', [[0, {}], [.4, { ...hear, ax: 1, ay: 3, nod: 4 }], [.66, hear], [.95, { ...hear, ax: -1.5, ay: -.4, nod: 11 }], [1.0, { ...hear, ax: -4, ay: 0, nod: 6, ln: -3 }], [1.3, { ...hear, ax: -3, ay: 2, nod: 8 }], [2.1, { ...hear, ax: -2, ay: 4, nod: 10 }], [2.5, {}]]);
  /* с горки через голову: над рыцарем висит вниз лицом и стреляет */
  const down = { hx: 0, hy: -2, ln: 9, ax: -4, ay: -.6, bx: 19, by: 0, wa: 0, tw: -1, nod: -6, f1x: -6, f1y: -12, f1p: .25, f2x: 3, f2y: -10, f2p: .25 };
  kf('whFlip', [[0, {}], [.3, { hx: -3, hy: 6.6, ln: 14, ax: -8, ay: 7, bx: 10, by: 9, wa: 30, nod: -13, f1x: -7, f2x: 6 }], [.5, { hx: -3, hy: 7.4, ln: 16, ax: -9, ay: 7, bx: 9, by: 10, wa: 34, nod: -15, f1x: -7, f2x: 6 }], [.58, { hx: 1, hy: -2, ln: 3, ax: -6, ay: 1, bx: 14, by: -3, wa: 0, nod: 0, f1x: -8, f1y: -5, f1p: -.5, f2x: 1, f2y: -4, f2p: -.4 }], [.74, down], [1.12, down], [1.3, { hx: 0, hy: -1, ln: 20, ax: 2, ay: 6, bx: 9, by: 7, wa: 40, nod: 6, f1x: -3, f1y: -13, f2x: 4, f2y: -13 }], [1.44, { hx: 0, hy: 1, ln: 2, ax: -9, ay: 0, bx: 15, by: 0, wa: 10, f1x: -9, f1y: -3, f1p: -.5, f2x: 8, f2y: -3 }], [1.52, tele], [2.0, { ...tele, hy: 6.4 }], [2.3, {}]]);
  /* зовёт травлю: лук над головой, лицо к небу */
  kf('whCall', [[0, {}], [.4, { hx: -2, hy: 2, ln: 3, ax: -6, ay: 6, bx: 9, by: -4, wa: -20, nod: 4 }], [.72, { hx: -1, hy: -.6, ln: -11, ax: -10, ay: 3, bx: 7, by: -15, wa: -62, nod: -30, tw: .3 }], [1.9, { hx: -1, hy: -.4, ln: -10, ax: -10, ay: 4, bx: 7, by: -14.6, wa: -58, nod: -27, tw: .3 }], [2.3, {}]]);
  const BACK = { hx: -9, hy: 10.6, ln: -33, nod: 17, ax: -10, ay: 9, bx: -15, by: 6, bb: -3, wa: 82, tw: 0, f1x: 5, f2x: 10, f1y: -12, f2y: -19, f1p: 1.25, f2p: 1.85 }, WET = { hx: 0, hy: 2, ln: 17, ax: 13, ay: 3, bx: 17, by: 4, wa: 84, tw: -.2, nod: -13, f1x: -3, f2x: 3, f1p: 0, f2p: 0 };
  const blend = (p, q, k) => { if (k > 0) for (const n in q) p[n] = lerp(p[n] ?? 0, q[n], k); };

  /* ---------- снег, лёд и стрелы ---------- */
  Object.assign(SFX, {
    skiHiss: (v, p, a) => { a.n({ type: 'bandpass', f: 2900, f2: 2100, q: .9, d: .17, a: .03, v: .1 * v, pan: p }); a.n({ type: 'lowpass', f: 620, d: .14, a: .02, v: .07 * v, pan: p }); },
    skiEdge: (v, p, a) => { a.n({ type: 'highpass', f: 1500, f2: 4200, d: .34, a: .01, v: .2 * v, pan: p }); a.n({ type: 'lowpass', f: 900, f2: 260, d: .26, v: .3 * v, pan: p }); },
    skiString: (v, p, a) => { for (const [z, w, d] of [[1, .3, 1.5], [2.003, .2, 1.1], [3.01, .1, .8], [5.02, .05, .5]]) a.o({ w: z > 2 ? 'sine' : 'triangle', f: M(41) * z, f2: M(41) * z * .985, d, a: .003, v: w * v, pan: p, echo: .5 }); a.n({ type: 'bandpass', f: 1900, q: 3, d: .03, v: .12 * v, pan: p }); },
    skiSing: (v, p, a) => { for (const [z, w] of [[1, .07], [2.76, .03], [5.4, .012]]) a.o({ f: (980 + 620 * v) * z, d: .5 / z ** .5, a: .004, v: w, pan: p, echo: .6 }); },
  });
  const spray = (x, d, n, v = 120) => { for (let i = 0; i < (G.calm ? n / 3 : n); i++) part(x + rnd(-6, 6), gy(x) - rnd(0, 3), d * rnd(.1, 1) * v, rnd(-v * .8, -14), rnd(.22, .55), pick(SNOW), { g: 360, s: Math.random() < .45 ? 2 : 1 }); };
  /* веер снега из-под лыж на торможении: гребень вырастает, осыпается */
  function fan(x, d, k = 1) {
    snd('skiEdge', x, k); spray(x + d * 8, d, 26 * k, 200); passPowder(northR(), x + d * 18, gy(x) - 7, 6); const W = 62 * k, H = 33 * k, z = Math.random() * 40;
    duelPut({ tag: 'fan', x, step: q => q.t > .52, front(q, X, Y) {
      const up = easeOut(clamp(q.t / .13, 0, 1)), fall = smooth(clamp((q.t - .13) / .39, 0, 1)), A = g.globalAlpha;
      /* гребень — рваная дуга: снизу плотный, к верху редеет на хлопья и улетает вперёд */
      const wide = W * (.55 + .45 * up) * (1 + .45 * fall); for (let i = 0; i < wide; i++) { const u = i / wide, h = rn(H * up * (1 - fall * .5) * Math.sin(PI * u ** .58) * (.42 + .9 * vnoise(u * 11 + z, q.t * 7, 3))), px = X(x) + d * (4 + i), y = Y(gy(x + d * i)); for (let j = 0; j < h; j++) { const v = j / h, r = hash2(i, j, rn(z)); if (r < v * v * .7 + fall * (.35 + .9 * v)) continue; g.globalAlpha = A * (.9 - .5 * fall); g.fillStyle = v > .72 ? '#f5f5e1' : r > .62 ? '#dde6df' : v < .3 ? '#8fadbb' : '#b4cad3'; g.fillRect(px + d * rn(v * 9 * fall), y - j - rn(fall * v * 7), 1, 1); } }
      g.globalAlpha = A;
    } });
  }
  /* лыжня: две нитки, по которым её видно и в буран */
  function tracks(f, dt) {
    const s = northR(); if (!s.things?.includes(f.skiLine)) f.skiLine = duelPut({ tag: 'line', L: [], x: f.x, step(q, dt) { for (const a of q.L) a[1] -= dt; while (q.L.length && q.L[0][1] <= 0) q.L.shift(); return false; },
      front(q, X, Y, w) { const A = g.globalAlpha; for (const [x, t, v] of q.L) { const sx = X(x); if (sx < -8 || sx > w + 8) continue; const y = Y(gy(x)); g.globalAlpha = A * clamp(t * .4, 0, .85); g.fillStyle = '#6f8b97'; g.fillRect(sx - 3, y + 2, 6, 1); g.fillRect(sx - 3, y + 6, 6, 1); if (v) { g.fillStyle = '#e9f0ea'; g.fillRect(sx - 3, y + 1, 6, 1); g.fillRect(sx - 3, y + 5, 6, 1); } } g.globalAlpha = A; } });
    const q = f.skiLine, d = f.x - q.x; f.snowX = f.x; if (f.lift < -2 || Math.abs(d) > 60) { q.x = f.x; return; } while (Math.abs(f.x - q.x) >= 6) { q.x += Math.sign(d) * 6; q.L.push([q.x, 6.5, Math.abs(f.skiV || 0) > 150]); if (q.L.length > 190) q.L.shift(); }
  }
  /* стрела, упавшая сверху: торчит во льду, дрожит и тихо поёт, вокруг нарастает иней. Её можно срубить */
  function singer(f, x, d = 1, red) {
    x = clamp(x, ARENA.x0 + 12, ARENA.x1 - 16); const L0 = d * rnd(.1, .26), seed = Math.random() * 9;
    return duelPut({ tag: 'singer', x, life: 10.5, note: rnd(0, 1),
      box: () => [x, 7, 0, 27], cut(q) { if (q.ring < .16) return false; q.gone = true; snd('iceBrk', x, .55); iceBurst(x, gy(x), 9, 80); FX.cut(x, gy(x) - 13, .2, 16, '#dffbff'); part(x, gy(x) - 20, rnd(-60, 60), rnd(-190, -120), .9, hex('#a7d8e8'), { g: 420, s: 2 }); return true; },
      step(q, dt) { if (f.dead) q.life = Math.min(q.life, q.t + .25); if (q.ring !== undefined) { const was = q.ring; q.ring -= dt; if (was > .27 && q.ring <= .27) { snd('skiSing', x, q.note); FX.glint(x, gy(x) - 22); } if (q.ring <= 0) { bloom(f, x); return true; } return false; } return q.t > q.life; },
      threat: q => q.ring < .17 && Math.abs(P.x - x) < 25 ? { key: 'b', how: 'roll', dir: Math.sign(P.x - x) || -P.face } : null,
      front(q, X, Y) {
        const on = q.ring !== undefined && q.ring < .27 ? 1 - q.ring / .27 : 0, hum = q.ring !== undefined ? 1 : .34, a = L0 + Math.exp(-5 * q.t) * Math.sin(q.t * 46) * .22 + Math.sin(G.ft * 61 + seed) * .035 * hum + on * Math.sin(G.ft * 90) * .09, y = gy(x), A = g.globalAlpha; g.globalAlpha = A * clamp((q.life - q.t) * 2, 0, 1);
        /* иней у ног стрелы: чем дольше стоит, тем шире */
        const ice = rn(3 + 7 * smooth(q.t / 2.4)); for (let i = -ice; i <= ice; i++) { const h = rn((1 - Math.abs(i) / (ice + 1)) * (3 + 3 * hash2(i, 3, rn(x)))); g.fillStyle = i % 3 ? '#9ccfdd' : '#e6fbfb'; g.fillRect(X(x) + i, Y(y) + 1 - h, 1, h + 1); }
        passArrow(X, Y, { x: x + Math.sin(a) * 1, y: y - 1, vx: Math.sin(a), vy: Math.cos(a), crack: red });
        /* звук виден: дужки расходятся от древка */
        const t = (G.ft * (1.1 + 2.4 * on) + seed) % 1; g.globalAlpha = A * (.22 + .6 * on) * (1 - t); g.fillStyle = '#c9f4ff'; for (const k of [-1, 1]) for (let j = -3; j <= 3; j++) g.fillRect(X(x) + k * rn(5 + t * 11 - Math.abs(j) * .8), Y(y) - 17 + j * 2, 1, 2); g.globalAlpha = A;
      },
      glow(q, SX, SY) { const on = q.ring !== undefined && q.ring < .27 ? 1 - q.ring / .27 : 0; glowAt(g, SX(x), SY(gy(x) - 14), 20 + 18 * on, '150,222,255', (.2 + .06 * Math.sin(G.ft * 5 + seed) + .6 * on) * clamp((q.life - q.t) * 2, 0, 1)); } });
  }
  /* Ветер уносит готовый рисунок: k от 0 до 1. Край белеет, снимается хлопьями и улетает по ветру */
  const ROW = new Uint32Array(640), FLAKE = [hex('#9fc0ce'), hex('#d5e6e8'), hex('#f5f8ef')];
  function blown(b, k, F) {
    if (k <= .01) return; const { d, w, h } = b; if (k >= 1) { d.fill(0); return; }
    for (let y = 0; y < h; y++) { const o = y * w; ROW.set(d.subarray(o, o + w)); d.fill(0, o, o + w);
      for (let x = 0; x < w; x++) { const c = ROW[x]; if (!c) continue; const n = .6 * vnoise(x * .15, y * .19, 9) + .4 * hash2(x >> 1, y >> 1, 4), e = k * 1.24 - n; if (e > .24) continue; if (e > 0) { const to = x - F * rn(1 + e * 76 * hash2(x, y >> 1, 6)); if (to >= 0 && to < w && hash2(x, y, 11) > .3 + e * 2.6) d[o + to] = FLAKE[(x + y) % 3]; } else d[o + x] = e > -.1 ? mix(c, FLAKE[2], .7) : c; } }
  }
  const singers = () => (northR().things || []).filter(q => q.tag === 'singer' && !q.gone && q.ring === undefined);
  /* ледяной куст: кристаллы веером от корня, светлая грань слева, тёмная справа */
  const BUSH = 3, bush = i => made('whBush' + i, () => {
    const b = new Buf(62, 52), C = ramp('#0c2236 #1b4a66 #34789a #5fa9c6 #a6dbe8 #f0fcff'), R = rng(41 + i * 17), Q = [], lean = (i - 1) * .16; for (let j = 0; j < 8; j++) { const u = j / 7 * 2 - 1 + (R() - .5) * .2, k = 1 - Math.abs(u - lean) * .5; Q.push([u * 1.05, (20 + R() * 26) * k, 2.8 + R() * 3.4 - Math.abs(u), Math.abs(u) + R() * .4]); }
    Q.sort((a, c) => c[3] - a[3]); for (const [u, h, w] of Q) { const a = u * .92, x0 = 31 + u * 9, y0 = 50, dx = Math.sin(a), dy = -Math.cos(a), nx = -dy, ny = dx, x1 = x0 + dx * h, y1 = y0 + dy * h, xs = x0 + dx * h * .62, ys = y0 + dy * h * .62; b.poly([x0 - nx * w * .7, y0 - ny * w * .7, xs - nx * w, ys - ny * w, x1, y1, xs + nx * w, ys + ny * w, x0 + nx * w * .7, y0 + ny * w * .7], C[2]); b.poly([x0 - nx * w * .7, y0 - ny * w * .7, xs - nx * w, ys - ny * w, x1, y1, xs - nx * w * .1, ys - ny * w * .1, x0, y0], C[u < .2 ? 4 : 3]); b.poly([x0 + nx * w * .5, y0 + ny * w * .5, xs + nx * w, ys + ny * w, xs + nx * w * .5, ys + ny * w * .5], C[1]); b.line(rn(x0 - nx * w * .1), rn(y0), rn(x1), rn(y1), C[5]); }
    b.rect(16, 47, 30, 4, C[3]); b.rect(18, 46, 26, 1, C[5]); b.outline(hex('#0b1a2a')); return b.canvas();
  });
  function bloom(f, x) { const q = duelSpike(f, { x, wait: 0, art: bush(rn(Math.abs(x)) % BUSH), w: 17, dmg: 21, kind: 'ice', snd: 'iceBrk', stay: .46, stam: 34, push: 92, dust: FROST, mark: '#1c3551' }); iceBurst(x, gy(x), 12, 100); q.glow = (q, SX, SY) => glowAt(g, SX(x), SY(gy(x) - 16), 44, '150,226,255', .55 * (1 - clamp((q.t - .2) / .7, 0, 1))); return q; }
  /* нота бежит по льду в обе стороны, и каждая стрела отвечает */
  const RINGV = 380;
  function ring(f) {
    const x0 = f.x + f.face * 10; snd('skiString', x0, 1); shake(1.2); for (const q of singers()) q.ring = Math.abs(q.x - x0) / RINGV + .27;
    duelPut({ tag: 'note', x: x0, step: q => q.t * RINGV > 520, front(q, X, Y, w) { const r = q.t * RINGV, A = g.globalAlpha; for (const d of [-1, 1]) for (let i = 0; i < 26; i++) { const x = x0 + d * (r - i * 1.6); if ((x - x0) * d < 0 || x < ARENA.x0 || x > ARENA.x1) continue; const sx = X(x); if (sx < 0 || sx > w) continue; const k = 1 - i / 26, h = rn(k * k * (5 + 3 * Math.sin(i * .9 + q.t * 50))), y = Y(gy(x)); g.globalAlpha = A * k * .8; g.fillStyle = i < 4 ? '#ffffff' : '#9fe4f7'; g.fillRect(sx, y + 1 - h, 2, h + 1); g.fillRect(sx, y + 3 + i % 4, 2, 1); } g.globalAlpha = A; }, glow(q, SX, SY) { const r = q.t * RINGV; for (const d of [-1, 1]) { const x = x0 + d * r; if (x > ARENA.x0 && x < ARENA.x1) glowAt(g, SX(x), SY(gy(x) - 3), 26, '150,226,255', .4 * Math.max(0, 1 - q.t / 1.4)); } } });
  }

  /* ---------- буран ---------- */
  /* завеса за спинами бойцов, косые нитки и клубы позёмки перед ними */
  function storm(f) {
    return duelPut({ tag: 'storm', k: 0,
      step(q, dt) { const on = !f.dead && G.inBoss; q.k = clamp(q.k + (on ? dt / 1.5 : -dt / 1.8), 0, 1); const s = northR(); s.wind = Math.max(s.wind, q.k * (.56 + .14 * Math.sin(q.t * 1.3))); if (on && (q.gust = (q.gust ?? 1) - dt) <= 0) { q.gust = rnd(2.4, 4.4); snd('passGust', P.x + rnd(-90, 90), .5); } return !on && q.k <= 0; },
      back(q, X, Y, w) { const A = g.globalAlpha; g.globalAlpha = A * q.k * .42; g.fillStyle = '#1d2a36'; g.fillRect(0, 0, w, V.h); for (let i = 0; i < 7; i++) { const c = passCloud(3), x = ((i * 97 - G.ft * (46 + i * 7)) % (w + 130) + w + 130) % (w + 130) - 120; g.globalAlpha = A * q.k * .1; g.drawImage(c, rn(x), Y(gy(P.x)) - 64 - (i * 37) % 70); } g.globalAlpha = A; },
      front(q, X, Y, w) {
        const A = g.globalAlpha, H = V.h, y0 = Y(gy(P.x)), T = G.ft, n = G.calm ? 26 : rn(w * .3); g.fillStyle = '#dbe8ea';
        for (let i = 0; i < n; i++) { const h1 = hash2(i, 5, 61), h2 = hash2(i, 9, 61), v = 210 + 260 * h1, x = ((h2 * w * 1.3 - T * v) % (w + 40) + w + 40) % (w + 40) - 20, y = (hash2(i, 2, 61) * H + T * (30 + 60 * h2)) % H, l = rn(3 + 9 * h1); g.globalAlpha = A * q.k * (.2 + .5 * h1); for (let j = 0; j < l; j += 3) g.fillRect(rn(x + j), rn(y - j * .22), 3, 1); }
        for (let i = 0; i < 9; i++) { const c = passCloud(1 + i % 2), v = 120 + 31 * (i % 4), x = ((i * 71 - T * v) % (w + 90) + w + 90) % (w + 90) - 80; g.globalAlpha = A * q.k * (.13 + .05 * (i % 3)); g.drawImage(c, rn(x), y0 - 8 - (i * 11) % 17 + rn(Math.sin(T * 2 + i) * 3), c.width, c.height * .5 | 0); } g.globalAlpha = A;
      } });
  }

  /* ---------- снежная стая ---------- */
  /* те же волки, только из позёмки: один удар — и рассыпались */
  { const fur = ramp('#6d8fa6 #a9c6d2 #f0f8f2'), sh = ([a, b, c]) => [mix(a, INK, .5), mix(a, INK, .22), a, mix(a, b, .5), b, mix(b, c, .5), c]; WARG.blizz = { ...WARG.white, k: 1.2, mane: fur, chain: fur, eyeHex: hex('#8ff2ff'), tuft: vmat(Object.assign(sh(fur), { thin: true })), leash: vmat(sh(fur)) }; pelt('blizz', '#8ff2ff'); }
  /* шкура из снега: пять тонов вместо красок, к хвосту тело редеет и стелется позёмкой */
  const POW = ramp('#2c475c #557a92 #8cafbf #c0d8de #f2f8f1'), WEYE = hex('#8ff2ff');
  function snowy(b, q, w) {
    const { d, w: W, h: H } = b, hx = (w.head ? w.head[0] : W * .7) + 17, t = rn(G.ft * 40), out = q.out === undefined ? 0 : q.out / .26, all = (1 - q.k) * 1.25 + out * 1.35;
    for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < W; x++, o++) { const c = d[o]; if (!c) continue; const u = (hx - x) / 96, n = .74 * vnoise((x + t) * .13, y * .3, 5) + .26 * hash2(x + t, y, 7), gone = all + Math.max(0, u - .42) * 1.02; if (n < gone) { d[o] = 0; continue; } if (c === WEYE && u < .4) continue; const l = (c & 255) * .3 + (c >> 8 & 255) * .59 + (c >> 16 & 255) * .11; d[o] = POW[n < gone + .07 ? 4 : l < 44 ? 0 : l < 104 ? 1 : l < 152 ? 2 : l < 198 ? 3 : 4]; }
  }
  function snowWolf(f, x, d, v = 236) {
    const w = new Warg(x, { look: 'blizz', k: 1.2, hpMax: 1, souls: 0 }); Object.assign(w, { face: d, pf: d, state: 'chase', aware: true, vx: d * v, ph: rnd(6) }); snd('bark', x, .5); spray(x, d, 12);
    const me = duelPut({ tag: 'wolf', x, d, v, k: 0, hit: false,
      box: q => [q.x + d * 8, 19, 0, 31], cut(q) { if (q.out !== undefined) return false; burst(q); return true; },
      step(q, dt) {
        if (q.out !== undefined) return (q.out += dt) > .26; q.k = Math.min(1, q.k + dt * 5); q.x += d * v * dt; Object.assign(w, { x: q.x, y: gy(q.x), vx: d * v }); w.t += dt; w.ph += v * dt * TAU / cycWolf(v / 1.2) / 1.2; w.simCloth(dt); if (Math.random() < dt * 40) spray(q.x - d * 14, -d, 1, 60);
        if (f.dead || (q.x - (d > 0 ? ARENA.x1 - 14 : ARENA.x0 + 10)) * d > 0) { q.out = 0; spray(q.x, d, 10); return false; }
        if (!q.hit && duelIn(q.x + d * 12, 12, -3, 24)) { const r = duelBurn(f, 'ice', { x: q.x - d * 16, dmg: 15, stam: 24, push: 90, low: true }); if (r !== 'none') { q.hit = true; if (r !== 'dodge') burst(q); } } return false;
      },
      threat: q => q.out === undefined && !q.hit && (P.x - q.x) * d > -6 && (P.x - q.x) * d < v * .2 + 20 ? { key: 'w', how: 'jump' } : null,
      front(q, X, Y) {
        const A = g.globalAlpha, sx = X(q.x), y = Y(gy(q.x)); if (sx < -90 || sx > V.w + 90) return; w.draw(); g.save(); g.translate(sx - w.rx * d, y - w.ry); g.scale(d, 1); g.drawImage(w.cv, 0, 0); g.restore();
        /* грива и хвост стелются за ним нитями */
        const a = q.k * (q.out === undefined ? 1 : Math.max(0, 1 - q.out / .2)); for (let i = 0; i < 15; i++) { const u = (G.ft * 2.3 + i * .31) % 1, l = 5 + 9 * hash2(i, 6, 8), h = 5 + 27 * hash2(i, 4, 8) * (1 - u * .45); g.globalAlpha = A * a * Math.sin(u * PI) * .6; g.fillStyle = i % 3 ? '#b9d3da' : '#f2f8f1'; g.fillRect(rn(sx - d * (10 + 50 * u) - (d > 0 ? l : 0)), rn(y - h + Math.sin(u * 9 + i) * 1.4), rn(l), 1); } g.globalAlpha = A;
      },
      glow(q, SX, SY) { if (q.out === undefined) glowAt(g, SX(q.x + d * 26), SY(gy(q.x) - 27), 9, '143,242,255', .3 * q.k); } });
    w.sift = b => snowy(b, me, w); return me;
  }
  function burst(q) { q.out = 0; snd('yelp', q.x, .6); snd('puff', q.x, .7); spray(q.x, q.d, 26, 150); spray(q.x, -q.d, 14, 110); passPowder(northR(), q.x + q.d * 8, gy(q.x) - 13, 9); }

  /* ---------- лыжный ход, падения, полынья ---------- */
  const room = (f, n) => (f.toP() > 0 ? ARENA.x1 - P.x : P.x - ARENA.x0) > n;
  const claw = f => { const r = sagaLordArt.rig(f), t = r?.tip; return t ? [f.x + f.face * t[0], f.y + t[1]] : null; };
  const rush = (f, dt, v) => { f.skiV = v; if (Math.random() < dt * 46) spray(f.x - f.face * 16, -f.face, 2, 90); if ((f.hiss = (f.hiss || 0) - dt) <= 0) { f.hiss = .11; snd('skiHiss', f.x, .9); } };
  const hole = (f, a) => northR().ice?.find(q => q.t >= .63 && q.t < 7.6 && q.fell !== f.beat && (q.x - a) * (q.x - f.x) <= 0 && Math.abs(q.x - f.x) < 60);
  /* в полынью — по пояс. Первый раз не глядит, потом помнит; в буран лунки не видно, попадётся ещё раз */
  function water(f, a) {
    const q = hole(f, a); if (!q) return false; q.fell = f.beat; const n = hot(f) ? 2 : 1;
    if ((f.dips || 0) >= n) { f.hopAt = f.duelT; lordSpeak(f, 'ledge'); return false; }
    f.dips = n; f.x = q.x; melt(f, 0); f.begin('sunk', 2.5); f.airy = false; f.surge = 0; f.puff = 0; f.poise -= 14; snd('splash', f.x, 1.3); snd('iceBrk', f.x, .8); iceBurst(f.x, gy(f.x), 26, 130); shake(2.6); freeze(.05); lordSpeak(f, 'sunk'); f.hp = Math.max(1, f.hp - rn(f.hpMax * .025)); f.flash = FLASH; return true;
  }
  /* k: 0 — вся здесь, 1 — одна метель. Огни и след гаснут в самом конце */
  const melt = (f, k) => { f.melt = k; f.fade = clamp((1 - k) * 3, 0, 1); }, flakes = (f, n) => { for (let i = 0; i < n; i++) part(f.x + rnd(-15, 15), f.y - rnd(3, 50), -rnd(60, 230), rnd(-34, 30), rnd(.25, .7), pick(SNOW), { g: 40, floor: false, s: Math.random() < .3 ? 2 : 1 }); };
  function tumble(f) {
    f.reactTo('parried'); f.poise -= 34; melt(f, 0); f.airy = false; f.lift = 0; FX.sparks(f.x + f.face * 20, f.y - 14, f.face, 12); lordSpeak(f, 'fell'); if (f.poise <= 0) { f.breakGuard(); return true; }
    f.begin('tumble', 1.95); f.slideV = f.face * 236; f.surge = 0; f.puff = 0; snd('skiEdge', f.x, .8); snd('puff', f.x, .8); passPowder(northR(), f.x, f.y - 6, 8); return true;
  }
  const arrow = (f, x, y, vx, vy, dmg, o) => northBolt(f, 'ice', x, y, vx, vy, rn(dmg * DUEL.skadi.power), { hunt: true, ...o });
  /* прямой выстрел; во второй половине бывает двойной: вторая стрела над первой */
  function loose(f) { const [x, y] = huntTip(f), v = hot(f) ? 352 : 318, c = Math.cos(f.aim), s = Math.sin(f.aim); arrow(f, x, y, f.face * v * c, v * s, 18); if (f.pair) arrow(f, x, y, f.face * v * Math.cos(f.aim - .2), v * Math.sin(f.aim - .2), 14); snd('passBow', x, .9); }
  /* залп в небо: стрелы ложатся через шаг и остаются во льду */
  function rain(f) {
    const a = -1.08, [x, y] = huntTip(f, a), n = huntCount(f, true), mid = northArenaX(P.x + P.vx * .4, 30 + (n - 1) * 14), d = Math.random() < .5 ? 1 : -1; snd('passBow', x, 1);
    for (let i = 0; i < n; i++) { const u = clamp(mid + d * (i - (n - 1) / 2) * 57, ARENA.x0 + 14, ARENA.x1 - 18), z = a + (i - (n - 1) / 2) * .084, m = northOmen('ice', u, .8 + i * .15, 15, { dmg: rn(15 * DUEL.skadi.power), low: true, src: f, hail: true, sing: true }); if (hot(f)) m.floe = northR().ice.find(q => !q.t && Math.abs(q.x - u) < 25); m.rx = x; m.ry = y; m.vx = f.face * 380 * Math.cos(z); m.vy = 380 * Math.sin(z); }
  }

  /* ---------- лыжи, воткнутые в снег ---------- */
  /* стоят за ней на карнизе, а после победы падают с неба и остаются на льду. a — наклон доски, нос загнут в сторону d */
  const WOOD = ramp('#1f1512 #43291c #72492c #a87544 #d3a66a #f4dfae');
  const upright = (a, d) => { const k = rn(a * 50); return made('whUp' + k + '_' + d, () => {
    const b = new Buf(68, 72), s = Math.sin(k / 50), c = Math.cos(k / 50), at = (t, w) => [34 + s * t + c * w, 68 - c * t + s * w], seg = (t, w, t1, w1, r, C) => b.capsule(...at(t, w), r, ...at(t1, w1), r, C);
    seg(-3, 0, 49, 0, 1.9, WOOD[2]); const nose = [[49, 0], [53, 1.1], [55.8, 3.6], [56.6, 6.4], [55.2, 8.6]]; for (let i = 1; i < 5; i++) seg(nose[i - 1][0], nose[i - 1][1] * d, nose[i][0], nose[i][1] * d, 1.8 - i * .16, WOOD[i > 2 ? 3 : 2]);
    seg(0, -1, 50, -1, .5, WOOD[4]); seg(0, 1.3, 48, 1.3, .5, WOOD[1]); seg(44.6, -.6, 46.6, -.6, 1.7, hex('#a8823a')); seg(46.4, -1, 46.6, 0, .7, hex('#f0d98a')); seg(39, 0, 41, 0, 1.6, hex('#8a2c26')); seg(40.4, -1, 41, -1, .5, hex('#dc7a5c'));
    /* ремни крепления: петля и болтающийся конец */
    seg(20, -2.4, 25, 2.2, .8, hex('#3b2419')); seg(20, 2.4, 25, -2.2, .8, hex('#5b3a26')); seg(20.5, 2.4, 14, 4.6, .6, hex('#3b2419')); b.outline(hex('#130e10')); return b.canvas();
  }); };
  function skis(X, Y, x, y, o = {}) {
    for (const [i, u, a, d] of [[0, 5, -.13, -1], [1, -5, .16, 1]]) { const h = o.up?.[i] || 0; if (h > 900) continue; const n = h > 4 ? 72 : 67; g.drawImage(upright(a + (o.sway?.[i] || 0), d), 0, 0, 68, n, X(x + u) - 34, Y(y) - 66 - rn(h), 68, n); if (h > 4) { g.fillStyle = '#dbe8ea'; for (let j = 0; j < 3; j++) g.fillRect(X(x + u) - 3 + j * 3, Y(y) - 84 - rn(h) - j % 2 * 9, 1, 18); } }
    for (const [i, u] of [[0, 5], [1, -5]]) if (!(o.up?.[i] > 0)) { g.fillStyle = '#7f9fb0'; g.fillRect(X(x + u) - 4, Y(y), 9, 2); g.fillStyle = '#cfe0e2'; g.fillRect(X(x + u) - 4, Y(y) - 1, 8, 1); g.fillRect(X(x + u) - 2, Y(y) - 2, 4, 1); }
  }
  function relic(x, still) {
    const at = [2.35, 2.62]; return { tag: 'relic', x, t: still ? 9 : 0, down: still ? 2 : 0, step(q) { while (q.down < 2 && q.t >= at[q.down]) { const u = x + (q.down ? -5 : 5); q.down++; snd('crunch', u, .8); snd('thunk', u, .8); passPowder(northR(), u, gy(x) - 5, 6); spray(u, 1, 8, 70); spray(u, -1, 8, 70); shake(1.1); } return false; },
      back(q, X, Y) { const k = at.map(a => q.t - a); if (k[0] < -.3) return; skis(X, Y, x, gy(x), { up: k.map(a => a < -.3 ? 999 : a < 0 ? -a * 1050 : 0), sway: k.map((a, i) => a > 0 && a < 1.6 ? (i ? -1 : 1) * .17 * Math.exp(-3.6 * a) * Math.sin(a * 42) : 0) }); } };
  }

  /* ---------- приёмы ---------- */
  duelClips('skadi', {
    glide: ['whRide', .46, .6, 1.34, { map: (u, e) => u < .16 ? lerp(.46, .6, u / .16) : u < .3 ? lerp(.6, .74, (u - .16) / .14) : lerp(.74, 1.34, (u - .3) / .7) }],
    feint: ['whStop', .46, .6, 1.22, { map: u => u < .2 ? lerp(.46, .6, u / .2) : u < .36 ? lerp(.6, .76, (u - .2) / .16) : u < .64 ? lerp(.76, 1.1, (u - .36) / .28) : lerp(1.1, 1.3, (u - .64) / .36) }],
    swing: ['sgKSwipe', .55, .66, .95], hook: ['whHook', .34, .42, .56], kick: ['whKick', .34, .43, .6], shot: ['sgKDraw', .84, .91, 1.22], cast: ['sgKDraw', .84, .91, 1.22],
    pluck: ['whHear', .95, 1, 1.3], flip: ['whFlip', .5, .6, 1.52, { flow: 1 }], vanish: ['whCall', .72, .8, 1.3], pack: ['whCall', .72, .8, 1.9],
  });
  const near = (a, b) => (f, d) => d > a && d < b;
  /* опора выстрела: куда смотрит древко. После трёх четвертей натяга прицел стоит */
  const aimAt = f => { if (f.anim > .74) return; f.face = f.toP(); f.targetX = P.x + clamp(P.vx * (hot(f) ? .2 : .1), -20, 20); f.aim = clamp(Math.atan2(P.y - 22 - (gy(f.x) - 35), Math.abs(f.targetX - f.x)), -1.32, 1.32); };
  DUEL.skadi = {
    music: 'whitehunt', kind: 'ice', sting: 1.12, power: 1.04, regen: 9, quick: .9, haste: 1.16, floats: true, breath: ['#9dbccb', '#c8dde3', '#eef6f2'], surge: [[2, 3], [3, 4]], puff: [1.3, 1], gap: [.28, .16], sip: [.7, .85], keep: [[100, 164], [90, 150]],
    spark: claw,
    moves: {
      /* лыжный ход насквозь: коготь у самых колен */
      glide: { near: [62, 400], w: (f, d, h) => d > 120 ? 1.7 : 1.1, cd: 2.2, when: f => room(f, 84), wind: .62, act: f => { f.far = clamp(f.dist() + 108, 176, 350); return f.far / 326 + .17; }, cool: .6, warn: .32, lock: .9, through: true, low: true, unblock: false, lo: -8, hi: 50, top: 30, dmg: 20, stam: 36, push: 150, mute: true, hits: [{ at: .12, win: 2 }],
        go(f) { f.rodeX = f.x; snd('skiEdge', f.x, .7); snd('swing2', f.x, .8); spray(f.x - f.face * 14, -f.face, 22, 150); },
        move(f, u, dt) { const a = f.x, p = u < .2 ? .5 * u * u / .2 : .1 + (u - .2), x = f.rodeX + f.face * f.far * p / .9; f.x = northArenaX(x, f.r + 8); rush(f, dt, Math.abs(f.x - a) / dt); water(f, a); },
        done(f) { fan(f.x, f.face, 1); f.slideV = f.face * 150; }, cooling(f, u, dt) { f.slideV *= Math.exp(-7 * dt); f.x = northArenaX(f.x + f.slideV * dt, f.r + 6); f.skiV = 0; }, next: [] },
      /* то же начало, но коготь вверх: встанет боком перед носом, обсыплет снегом и выстрелит в упор */
      feint: { near: [92, 300], w: f => (f.used?.glide ? .95 : .1) * (habitK(f) === 'roll' ? 1.5 : 1), cd: 6, wind: .62, lock: .9, act: f => { f.far = Math.max(20, f.dist() - 42); return f.far / 300 + .36; }, cool: .14, mute: true, lo: 0, hi: 66, top: 46, dmg: 6, stam: 22, push: 54, parry: false, hits: [{ at: .7, win: .08 }],
        go(f) { f.rodeX = f.x; snd('skiEdge', f.x, .6); spray(f.x - f.face * 14, -f.face, 18, 150); }, move(f, u, dt) { const a = f.x, x = f.rodeX + f.face * f.far * smooth(clamp(u / .68, 0, 1)); f.x = northArenaX(x, f.r + 8); if (u < .66) rush(f, dt, Math.abs(f.x - a) / dt); if (water(f, a)) return; if (u >= .62 && !f.fanned) { f.fanned = true; fan(f.x + f.face * 6, f.face, .95); } }, start(f) { f.fanned = false; }, after(f, i, r) { if (r === 'hit') soakEl(P, 'ice', .12); }, next: [['shot', .8, near(24, 120), .5], ['kick', 1, near(0, 54)]] },
      /* когтем лука наотмашь и обратно снизу */
      swing: { near: [0, 66], w: 1.15, wind: .54, act: .46, cool: .36, lo: -8, hi: 57, dmg: 18, stam: 30, push: 96, hits: [{ at: .29, win: .06 }], dash: [[.05, .3, 30]], gap: 18, next: [['hook', .6, near(0, 70)], ['kick', .6, near(0, 50)]] },
      hook: { link: true, near: [0, 66], wind: .32, act: .44, cool: .4, lo: -6, hi: 54, dmg: 15, stam: 28, push: 60, hits: [{ at: .29, win: .06 }], dash: [[.04, .3, 20]], gap: 18, next: [['kick', .55, near(0, 52)]] },
      /* лыжей в грудь, и сразу за стрелу */
      kick: { near: [0, 50], w: (f, d) => d < 34 ? 1.7 : .8, cd: 3, wind: .38, act: .42, cool: .3, lo: -8, hi: 48, dmg: 13, stam: 40, push: 250, hits: [{ at: .28, win: .08 }], dash: [[.05, .28, 16]], gap: 10, next: [['shot', .75, near(54, 400), .56]] },
      /* прицельный выстрел. Пока тянет тетиву, откатывается назад */
      shot: { near: [76, 420], w: (f, d) => d > 200 ? 1.5 : 1, cd: 2.6, wind: .92, act: .44, cool: .3, lock: .74, warn: .26, hang: [.8, .34, .12, .36], dim: false, mute: true, hits: [{ at: .295, free: true }], start(f) { f.aim = 0; f.pair = hot(f) && Math.random() < .5; snd('glintCold', f.x, .5); aimAt(f); f.slideV = f.dist() < 112 ? -f.face * 104 : 0; if (f.slideV) spray(f.x + f.face * 10, f.face, 8, 80); },
        winding(f, u, dt) { const a = f.x; if (f.slideV) { f.slideV *= Math.exp(-2.1 * dt); f.x = northArenaX(f.x + f.slideV * dt, 26); if (water(f, a)) return; } aimAt(f); }, on: loose, next: [['shot', .42, near(70, 420), .6], ['glide', .32, (f, d) => d > 70 && room(f, 84)]] },
      /* поющие стрелы */
      cast: { near: [58, 420], w: f => singers().length < 2 ? 1.5 : 0, cd: 9, wind: .9, act: .44, cool: .4, mute: true, hits: [{ at: .295, free: true }], start(f) { f.pair = false; snd('glintCold', f.x, .6); }, on: rain },
      /* слушает: нота бежит по льду, стрелы цветут */
      pluck: { near: [34, 430], w: f => singers().length > 1 ? 4.5 : 0, cd: 4, wind: 1, act: .5, cool: 1.05, mute: true, dim: true, hits: [{ at: .06, free: true }], start(f) { f.songHp = f.hp; lordSpeak(f, 'sing'); snd('glintCold', f.x, .5); }, on: ring },
      /* через голову: над рыцарем висит вниз лицом и роняет три стрелы */
      flip: { near: [58, 250], w: 1, cd: 8, when: f => room(f, 112), wind: .56, act: 1.05, cool: .86, through: true, mute: true, leap: [.06, .84, 84, -104], hits: [{ at: .33, free: true }, { at: .44, free: true }, { at: .55, free: true }], start(f) { lordSpeak(f, 'flip'); }, go(f) { snd('skiEdge', f.x, .8); snd('swing2', f.x); spray(f.x, -f.face, 24, 130); f.soft0 = false; },
        on(f, i) { const x = f.x + f.face * 4, y = f.y - 20; arrow(f, x, y, (P.x - x) * .9 + (i - 1) * 26, 330, 15, { sing: true }); snd('passBow', x, .7); }, move(f, u) { if (!f.soft0 && u >= .84) { f.soft0 = true; f.airy = false; snd('skiEdge', f.x, .9); fan(f.x, f.face, .6); shake(1.4); f.slideV = f.face * 90; } }, cooling(f, u, dt) { f.slideV *= Math.exp(-6 * dt); const a = f.x; f.x = northArenaX(f.x + f.slideV * dt, f.r + 6); water(f, a); } },
      /* растворяется в буране: видно только лыжню */
      vanish: { hot: true, near: [0, 430], w: 1.9, cd: 15, wind: .56, act: .4, cool: .1, mute: true, dim: true, hits: [{ at: .5, free: true }], start(f) { lordSpeak(f, 'vanish'); snd('passGust', f.x, .9); }, on(f) { f.prowl = { n: Math.random() < .5 ? 3 : 2, s: 'hide', t: 0, d: 1 }; f.begin('prowl', 99); } },
      /* травля: снежная стая проносится волнами, за ней сама */
      pack: { hot: true, near: [84, 430], w: 1.7, cd: 16, wind: .86, act: f => .5 + .46 * (3 + Math.min(2, f.litter || 0)), cool: .26, mute: true, dim: true, hits: [0, 1, 2, 3, 4].map(i => ({ at: .08 + i * .17, free: true })), start(f) { lordSpeak(f, 'pack'); snd('howl', f.x, 1); }, on(f, i) { if (i < 3 + Math.min(2, f.litter || 0)) snowWolf(f, northArenaX(f.x - f.face * 26, 8), f.face, 236 + 14 * (i % 2)); }, next: [['glide', .85, f => room(f, 84), .5]] },
    },
    far: (f, d) => d > 250 && room(f, 84) ? 'glide' : 'shot',
    thirst: (f, d) => d < 50 ? ['kick', .3] : d > 64 && room(f, 84) ? ['glide', .46] : ['shot', .5],
    /* на спине, в воде и над струной — открыта */
    soft: f => f.state === 'tumble' ? 1.35 : f.state === 'sunk' ? 1.4 : f.action === 'pluck' && ['wind', 'attack', 'recover'].includes(f.state) ? 1.2 : 1,
    immune: f => f.state === 'prowl' && (f.melt || 0) > .66,
    foiled: f => (f.state === 'prowl' || f.state === 'attack' && (f.action === 'glide' || f.action === 'kick')) && tumble(f),
    tick(f, dt) {
      const s = northR(), a = f.action, in_ = f.state; f.airy = in_ === 'prowl' || in_ === 'tumble' && f.t < .6 || in_ === 'attack' && (a === 'glide' || a === 'flip' && !f.soft0);
      if (in_ !== 'prowl') melt(f, Math.max(0, (f.melt || 0) - dt * 6)); if (in_ !== 'attack' && in_ !== 'prowl') f.skiV = 0;
      if (in_ === 'move') { const q = s.ice?.find(q => q.t >= .63 && q.t < 7.6 && Math.abs(q.x - f.x) < 34); f.lift = q ? -13 * Math.cos((q.x - f.x) / 34 * PI / 2) : 0; }
      tracks(f, dt);
      for (const m of s.marks) if (m.sing && m.done && !m.sung) { m.sung = true; if (!(m.floe && m.floe.t)) singer(f, m.x, Math.sign(m.vx) || 1); }
      for (const b of s.bolts) if (b.sing && !b.friend && !b.dead && b.y > gy(b.x) - 6) { b.dead = true; FX.stone(b.x, gy(b.x) - 2, 3, 50); snd('crunch', b.x, .4); singer(f, b.x, Math.sign(b.vx) || 1); }
      /* ноту сбили — строй ушёл, стрелы осыпались */
      if (a === 'pluck' && in_ === 'wind' && f.hp < (f.songHp ?? f.hp) - 4) { for (const q of singers()) { q.gone = true; iceBurst(q.x, gy(q.x), 7, 70); } snd('iceBrk', f.x, .7); lordSpeak(f, 'deaf'); FX.text(f.x, f.y - f.tall - 8, 'Строй сбит!', C.gold[2]); f.songHp = f.hp; f.begin('hurt', .7); f.cd = .2; }
      /* свистит очередному волку */
      if (f.hounds > (f.heard || 0)) { f.heard = f.hounds; f.whistle = .7; } f.whistle = Math.max(0, (f.whistle || 0) - dt);
    },
    states: {
      /* отбитая на разгоне: едет на спине, лыжи болтаются в воздухе */
      tumble(f, dt) { f.slideV *= Math.exp(-2.9 * dt); const a = f.x; f.x = northArenaX(f.x + f.slideV * dt, 26); f.y = gy(f.x); f.lift = 0; if (Math.abs(f.slideV) > 40 && Math.random() < dt * 40) spray(f.x + f.face * 8, Math.sign(f.slideV), 2, 90); if (f.anim >= 1) { f.begin('move', 1); f.cd = .16; } },
      /* по пояс в полынье */
      sunk(f, dt) {
        const u = f.anim, out = step(.84, 1, u); f.lift = 17 * step(0, .07, u) * (1 - step(.8, .88, u)) - 22 * Math.sin(clamp((u - .84) / .16, 0, 1) * PI); f.y = gy(f.x) + f.lift; if (u < .8 && Math.random() < dt * 14) part(f.x + rnd(-14, 14), gy(f.x) + 1, rnd(-20, 20), rnd(-70, -20), .4, hex(pick(['#7fd2ee', '#c9f4ff'])), { g: 300 });
        if (u > .84) { if (!f.leapt) { f.leapt = true; f.fromX = f.x; snd('splash', f.x, .9); iceBurst(f.x, gy(f.x), 14, 110); } f.x = northArenaX(f.fromX - f.toP() * 52 * out, 26); } else f.leapt = false; if (u >= 1) { f.lift = 0; f.y = gy(f.x); f.begin('move', 1); f.cd = .1; }
      },
      /* в буране: замирает за краем видимого, загораются глаза — и проносится насквозь */
      prowl(f, dt) {
        const q = f.prowl; q.t += dt; f.y = gy(f.x); f.lift = 0;
        if (q.s === 'hide') { melt(f, Math.min(1, q.t / .46)); if (q.t < .4 && Math.random() < dt * 50) flakes(f, 2); if (q.t - dt <= 0) passPowder(northR(), f.x, f.y - 14, 9); if (q.t > .5) { q.s = 'wait'; q.t = 0; q.d = Math.random() < .5 ? 1 : -1; const gap = q.d > 0 ? P.x - ARENA.x0 : ARENA.x1 - P.x; if (gap < 130) q.d = -q.d; q.hold = q.n > 0 ? .95 : .7; } return; }
        if (q.s === 'wait') { /* держится поодаль, сбоку видны только глаза и лыжня */
          const to = clamp(P.x - q.d * 176, ARENA.x0 + 24, ARENA.x1 - 30); if (q.t < q.hold - .26) f.x = q.t - dt <= 0 ? to : lerp(f.x, to, 1 - Math.exp(-7 * dt)); f.face = q.d; melt(f, 1); if (!q.hinted && q.t > q.hold - .42) { q.hinted = true; snd('glint', f.x, 1.1); FX.glint(f.x + f.face * 8, f.y - 42, false); f.warning = G.glints.at(-1); }
          if (q.t > q.hold) { q.s = 'run'; q.t = 0; q.hinted = false; q.hit = false; q.x0 = f.x; q.v = 120; f.beat++; snd('skiEdge', f.x, .8); snd('swing2', f.x, .8); } return;
        }
        const last = q.n <= 1, a = f.x, m = DUEL.skadi.moves.glide; q.v = Math.min(384, q.v + 1500 * dt); const gone = (f.x - P.x) * q.d; f.x = northArenaX(f.x + q.d * q.v * dt, 22); rush(f, dt, q.v); if (water(f, a)) return;
        melt(f, last && gone > 0 ? 0 : clamp((Math.abs(f.x - P.x) - 52) / 92, 0, 1)); if (Math.random() < dt * 30 * f.melt) flakes(f, 1);
        if (!q.hit) { const r = duelTouch(f, m, { lo: -8, hi: 48, dmg: 21 }); if (f.state !== 'prowl') return; if (r !== 'none') q.hit = true; }
        const wall = Math.abs(f.x - (q.d > 0 ? ARENA.x1 : ARENA.x0)) < 30; if (gone > (last ? 84 : 150) || wall) { q.n--; if (last) { melt(f, 0); fan(f.x, f.face, 1); f.action = 'glide'; f.slideV = f.face * 140; f.surge = 1; f.begin('recover', .7); } else { q.s = 'wait'; q.t = 0; q.hold = rnd(.55, .85); if (Math.random() < .6) q.d = -q.d; const gap = q.d > 0 ? P.x - ARENA.x0 : ARENA.x1 - P.x; if (gap < 130) q.d = -q.d; melt(f, 1); } }
      },
    },
    wake(f) { f.dips = 0; f.heard = 0; f.skiLine = null; melt(f, 0); snd('glintCold', f.x, .7); },
    half(f) { northR().storm = storm(f); northBanner('БУРАН', 1.55); snd('passGust', f.x, 1.2); melt(f, 0); },
    end(f) { const s = northR(), k = s.storm?.k || 0; melt(f, 0); f.airy = false; f.lift = 0; if (k) { const q = storm(f); q.k = k; } if (f.dead) { G.taken.skiMark = rn(clamp(f.x, ARENA.x0 + 30, ARENA.x1 - 34)); Object.assign(duelPut(relic(G.taken.skiMark)), { down: 0 }); } },
  };

  /* ---------- рисунок ---------- */
  DUEL.skadi.pose = (e, r, s, p) => {
    const u = s.u, t = e.t || 0, act = s.going ? e.action : ''; p.stepping = true; r.a.sift ||= b => blown(b, r.gone || 0, r.face); r.gone = e.melt || 0; if (e.state === 'die') { r.a.dis = 0; r.gone = step(.3, .98, s.die); } if (act && act !== 'swing' && act !== 'hook') p.smear = null;
    if (act === 'glide' || act === 'feint') { p.face = s.w ? 'keen,1,0' : s.hit ? 'mad,1,0' : ''; if (s.hit) { const j = Math.sin(r.time * 44) * .5; p.hy += j; p.by += j * .6; } }
    if (act === 'kick') p.face = s.hit ? 'glad,1,0' : 'mad,1,0';
    if (act === 'pluck') { const shut = s.w ? step(.36, .5, u) : s.hit ? 1 : 1 - step(.62, .76, u); p.lid = 1 - shut; p.nock = s.w ? step(.34, .58, u) : 0; p.draw = s.w ? .16 * step(.7, 1, u) : 0; p.vibration = s.w ? Math.sin(r.time * 60) * .25 * shut : (s.hit ? 5.4 : 2 * (1 - u)) * Math.sin(r.time * 74) * Math.exp(-(s.hit ? 2.4 : 3) * u); p.face = s.cool && u > .7 ? 'keen,0,0' : 'glad,0,0'; p.frost = .5 * shut; }
    if (act === 'flip') { const a = s.hit ? u < .3 ? 96 * smooth(unit((u - .08) / .22)) : u < .57 ? lerp(96, 122, (u - .3) / .27) : lerp(122, 360, smooth(unit((u - .57) / .25))) : 0; if (a > 1 && a < 359) { p.rot = a; p.pivot = 27; p.airy = true; } const q = s.hit ? u : 0, n = e.struck || 0, at = [.33, .44, .55][Math.min(2, n)], w = s.hit && u > .18 && n < 3 ? unit((u - (at - .1)) / .09) : 0; p.nock = w; p.draw = w * .7; p.arrow = s.hit && u > .18 && n < 3 ? Math.min(1, w * 1.6) : 0; p.frost = .5 * w; p.ax -= 7 * w; p.face = s.hit && q < .6 ? 'keen,0,0' : s.cool && u < .5 ? 'grim,0,0' : 'glad,1,0'; }
    if (act === 'vanish' || act === 'pack') { p.face = 'mad,0,-1'; if (s.hit || s.w && u > .7) p.jaw = Math.max(p.jaw || 0, act === 'pack' ? .8 : .4); }
    if (act === 'shot' && e.slideV && s.w) { p.ln -= 3 * (1 - u); p.f1x += 2 * (1 - u); }
    /* снежный разлёт: тело ещё здесь, а края уже позёмка */
    if (e.state === 'prowl') { blend(p, tuck, 1); p.face = 'mad,1,0'; p.lid = 1; p.hy += Math.sin(r.time * 40) * .5; }
    if (e.state === 'tumble') { const k = step(0, .09, u) * (1 - step(.82, .97, u)), up = step(.8, .9, u) * (1 - step(.92, 1, u)); blend(p, BACK, k); const w = Math.sin(t * 9) * Math.exp(-t * .5); p.f1p += .3 * w * k; p.f2p -= .34 * w * k; p.f1y += 2.4 * w * k; p.f2y -= 2.6 * w * k; p.nod += 6 * Math.sin(t * 5) * k; p.hy -= 5 * up; p.lid = u < .2 ? .2 : 1 - .6 * env(u % .24, 0, .04, .06, .1); p.face = u < .5 ? 'pain,0,0' : 'dizzy,0,0'; p.jaw = .45 * (1 - step(.3, .6, u)) * k; }
    if (e.state === 'sunk') { const k = step(0, .06, u) * (1 - step(.86, 1, u)), c = Math.sin(t * 46) * step(.12, .2, u) * (1 - step(.7, .8, u)); blend(p, WET, k); p.hx += .5 * c; p.nod += 2.4 * c * k; p.ay += .8 * Math.sin(t * 7) * k; p.jaw = (.3 + .2 * c) * k; p.face = u < .24 ? 'pain,0,0' : u < .7 ? 'mad,0,1' : 'mad,0,0'; }
    /* два пальца в рот: свистит волку */
    if (e.whistle > 0 && e.state === 'move') { const k = step(0, .14, .7 - e.whistle) * step(0, .2, e.whistle); p.ax = lerp(p.ax, 11.5, k); p.ay = lerp(p.ay, -6.4, k); p.nod -= 7 * k; p.jaw = .28 * k; }
    shod(p, e);
  };
  const front0 = L.front; L.front = (e, r, s) => {
    const act = s.going ? e.action : ''; front0(e, r, act && act !== 'swing' && act !== 'hook' && s.hit ? { ...s, hit: false } : s); if (!r.tip) return; const A = g.globalAlpha;
    /* коготь режет наст: светлая черта и ледяная крошка */
    if ((act === 'glide' && s.hit && s.u > .24 || e.state === 'prowl' && e.prowl?.s === 'run') && e.fade > .2) { const [x, y] = r.tip; for (let i = 0; i < 3; i++) { const l = 30 - i * 7; g.globalAlpha = A * (.75 - i * .2); T.stroke(x - 2, y + i * 2 - 2, x - l, y + i * 2 - 3 - i, i ? '#7fd2ee' : '#f2ffff'); } g.globalAlpha = A; if (Math.random() < .5) part(e.x + e.face * x, e.y + y, -e.face * rnd(20, 120), rnd(-120, -30), rnd(.2, .45), pick(FROST), { g: 380 }); }
    /* слышно: от тетивы к уху бегут дужки */
    if (act === 'pluck' && (s.w && s.u > .5 || s.hit || s.cool && s.u < .6) && r.head) { const h = r.off || r.head; for (let i = 0; i < 3; i++) { const q = (r.time * 2.2 + i / 3) % 1; g.globalAlpha = A * .8 * (1 - q) * (s.w ? step(.5, .7, s.u) : 1); g.fillStyle = '#c9f4ff'; for (let j = -3; j <= 3; j++) g.fillRect(rn(h[0] - 5 - q * 10 + Math.abs(j) * .7), rn(h[1] + j * 2), 1, 2); } g.globalAlpha = A; }
    /* с плаща и лыж капает */
    if (e.state === 'tumble' || e.wetT > e.duelT) { /* снежинки кружат над головой */ if (e.state === 'tumble' && s.u === s.u && e.anim > .12 && e.anim < .8 && r.head) for (let i = 0; i < 4; i++) { const a = r.time * 4.4 + i * PI / 2, x = r.head[0] + Math.cos(a) * 12, y = r.head[1] - 14 + Math.sin(a) * 3.4; T.sparkle(x, y, Math.sin(a) > 0 ? '#c9f4ff' : '#6f9fb4', 1); } }
  };
  /* глаза в буране: только они и видны */
  const eyesThing = f => duelPut({ tag: 'eyes', step: () => f.dead, front(q, X, Y) { const h = f.prowl; if (f.state !== 'prowl' || h.s !== 'wait' || h.t < .1) return; const A = g.globalAlpha, k = smooth(clamp((h.t - .1) / .22, 0, 1)), x = X(f.x) + f.face * 7, y = Y(gy(f.x)) - 40 + rn(Math.sin(G.ft * 3)), shut = Math.abs(h.t - h.hold * .45) < .05; g.globalAlpha = A * k; g.fillStyle = '#d8fbff'; for (const d of [0, 6]) g.fillRect(x + f.face * d - 1, y + (shut ? 1 : 0), 3, shut ? 1 : 2); g.globalAlpha = A; }, glow(q, SX, SY) { const h = f.prowl; if (f.state === 'prowl' && h.s === 'wait') glowAt(g, SX(f.x + f.face * 9), SY(gy(f.x) - 39), 22, '136,229,255', .6 * smooth(clamp((h.t - .1) / .22, 0, 1))); } });
  { const wake0 = DUEL.skadi.wake; DUEL.skadi.wake = f => { wake0(f); eyesThing(f); }; }
  /* ---------- музыка: «Зима» Вивальди, первая часть (1725), пересказанная тетивой, ивовой дудкой и льдинками ----------
     Озноб: аккорд нарастает голос за голосом. Страшный ветер: дудка летит сверху вниз. Бегом, притопывая: погоня.
     В буран озноба больше нет, только ветер и погоня, и чем меньше у неё сил, тем быстрее */
  const COLD_ = [[53, 65], [53, 65, 67], [53, 65, 67, 73], [53, 65, 67, 70, 73], [52, 64, 67, 70, 73], [53, 65, 68, 72], [53, 65, 70, 73], [53, 69, 72, 75], [53, 67, 71, 74], [54, 69, 72, 75], [55, 67, 71, 74], [48, 67, 72, 75]];
  const GUST = [72, 84, 84, 79, 79, 75, 75, 72, 72, 84, 84, 79, 79, 75, 75, 72, 72, 84, 82, 80, 79, 77, 75, 74, 72, 84, 82, 80, 79, 77, 75, 74, 75, 87, 87, 84, 84, 79, 79, 75, 75, 87, 87, 84, 84, 79, 79, 75, 75, 87, 86, 84, 82, 80, 79, 77, 79, 91, 89, 87, 86, 84, 83, 79];
  const CHASE = [[48, 76, 79, 64], [41, 80, 72, 65], [46, 73, 77, 65], [39, 79, 73, 63], [44, 72, 75, 63], [37, 77, 72, 61], [43, 70, 73, 61], [36, 76, 70, 60]];
  /* вторая дудка кружит вокруг ступеней аккорда */
  const WHIRL = [[88, 91], [92, 89], [89, 85], [91, 87], [87, 84], [89, 85], [86, 91], [88, 84]], TURN = [0, -1, 0, 1, 0, 1, -1, 0];
  let tune = null;
  MUSIC.whitehunt = (a, t, i) => {
    const b = a.mus, f = G.foes.find(q => q.saga === 'skadi'), low = f ? clamp(1 - f.hp / f.hpMax, 0, 1) : 0, wild = !!(f && f.phase >= 2);
    if (!i || !tune) tune = { k: 0, dt: .154, wild: false }; if (wild && !tune.wild) { tune.wild = true; tune.k = 96; }
    const k = tune.k; if (++tune.k >= 256) tune.k = wild ? 96 : 0; tune.dt += (lerp(.154, .117, low ** .85) - tune.dt) * .06; const dt = tune.dt, s = k & 15;
    const string = (at, y, v, d = .2) => { a.o({ at, w: 'triangle', f: M(y), d, a: .002, v, bus: b, echo: .12 }); a.o({ at, w: 'sawtooth', f: M(y), d: d * .42, a: .002, v: v * .34, lp: 1700 + 1500 * low, bus: b }); };
    const horn = (at, y, d, v) => { for (const z of [-5, 6]) a.o({ at, w: 'sawtooth', f: M(y), det: z, d, a: .045, v: v * .6, lp: 620 + 620 * low, bus: b, echo: .2 }); a.o({ at, w: 'triangle', f: M(y - 12), d, a: .04, v: v * .8, bus: b }); };
    const reed = (at, y, d, v) => { a.o({ at, f: M(y), d, a: .008, v, bus: b, echo: .32 }); a.o({ at, w: 'triangle', f: M(y) * 2.002, d: d * .7, a: .008, v: v * .16, bus: b }); a.n({ at, type: 'bandpass', f: M(y) * 1.5, q: 7, d: d * .8, v: v * .3, bus: b }); };
    const bell = (at, y, v) => { for (const [z, w] of [[1, 1], [2.76, .42], [5.4, .16]]) a.o({ at, f: M(y) * z, d: .95 / z ** .6, a: .002, v: v * w, bus: b, echo: .5 }); };
    const drum = (at, v, F = 74) => { a.o({ at, f: F, f2: F * .48, d: .26, v, bus: b }); a.n({ at, type: 'lowpass', f: 320, d: .06, v: v * .32, bus: b }); };
    if (s === 0) a.n({ at: t, type: 'bandpass', f: 420, f2: 1150 + 500 * low, q: 1.1, d: dt * 16, a: dt * 8, v: k >= 96 && k < 128 ? .15 : .05 + .05 * low, bus: b });
    if (k < 96) {
      /* озноб */
      const c = COLD_[k >> 3], e = k & 7, top = c[c.length - 1], grow = .7 + .5 * (k / 96);
      if (e % 2 === 0) { for (const y of c.slice(1)) string(t, y, .07 * grow * (e ? .82 : 1.1), .19); a.o({ at: t, w: 'triangle', f: M(c[0] - 12), d: .28, v: .25 * (e ? .8 : 1.1), bus: b }); } else for (const z of [0, .5]) string(t + dt * z, top, .036 * grow, .08);
      if (!e) { bell(t, top + 12, .034); drum(t, .34 * grow); } if (e === 3) drum(t, .2 * grow, 62);
      return dt;
    }
    if (k < 128) {
      /* страшный ветер */
      const j = (k - 96) * 2; for (const z of [0, 1]) reed(t + dt * z / 2, GUST[j + z] , dt * .85, (j + z & 7 ? .07 : .115) * (1 + .3 * low)); const e = k & 7;
      if (!e) { const y = [48, 44, 51, 43][k - 96 >> 3]; horn(t, y + 12, dt * 7.4, .085); string(t, y + 24, .07, .5); a.o({ at: t, f: M(y - 12), d: dt * 7, a: .02, v: .2, bus: b }); drum(t, .36); } if (k >= 120) drum(t, .1 + .03 * e, 90);
      return dt;
    }
    /* бегом, притопывая */
    const n = k - 128, r = n >> 3 & 7, p = n & 7, second = n >= 64, [lo, x, y, under] = CHASE[r], v = .1 + .03 * low;
    const say = (at, z, w, d = .15) => { string(at, z, w, d); a.o({ at, w: 'sawtooth', f: M(z - 12), d: d * .9, a: .004, v: w * .34, lp: 900 + 900 * low, bus: b }); };
    if (r & 1) say(t, p & 1 ? y : x, v * (p & 1 ? .7 : 1.05)); else if (!p) say(t, x, v * 1.3, .2); else if (p < 4) for (const z of [0, .5]) say(t + dt * z, y, v * .68, .07); else say(t, y, v * .95);
    a.o({ at: t, w: 'triangle', f: M(p & 1 ? lo + 12 : lo), d: .17, v: p & 1 ? .11 : .19, bus: b }); if (!(p & 1)) a.o({ at: t, f: M(lo - (lo > 42 ? 12 : 0)), d: .2, v: .12, bus: b });
    if (!p) { drum(t, .35 + .05 * low); bell(t, (r & 1 ? x : y) + 12, .02 + .012 * low); } if (p === 4) drum(t, .24, 92); if ((wild || second) && p > 5) drum(t, .13 + .04 * low, 104);
    if (!p && (second || wild)) horn(t, under, dt * 7.2, .075 + .035 * low);
    if (wild && second) { const q = WHIRL[r][p >> 2], j = (p & 3) * 2; for (const z of [0, 1]) { const o = TURN[j + z]; reed(t + dt * z / 2, q + (o < 0 ? -1 : o ? 2 : 0), dt * .7, j + z ? .042 : .07); } }
    return dt;
  };
  Object.assign(sagaLordArt.tools, { hunt: { skis, relic, bush, singer, singers, fan, snowWolf, storm, tumble, BACK, WET } });
}
