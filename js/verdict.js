'use strict';
/* Бой Тюремщика — «Суд идёт». Связка ключей на цепи бьёт сверху, метёт по полу, раскручивается вокруг хозяина.
   Кандалы ловят издали и тянут к ответу: штифт в цепи можно выбить клинком. Клетка ползёт по своду за рыцарем,
   щёлкает и падает. Кто остался под ней, сидит, пока не разобьёт прутья. Попался сам Тюремщик — сидит он.
   Разогнался плечом и промахнулся — влетел шлемом в стену, и шлем гудит, как колокол.
   Во второй половине со свода падают две решётки: выйти нельзя, пока суд идёт. */
{
  const T = sagaLordArt.tools, { step, unit, orb } = T, PI = Math.PI, BASE = 2.04, ROOF = 214;
  const J = { hy: .9, ln: 2, hdx: 1.8, ax: -9, ay: 11, ab: 1, wa: 174, bx: 15, by: 7, bb: 1, f1x: -6, f2x: 7, nod: 5 }, kf = (n, rows) => sagaLordArt.keyframes(n, J, rows);
  const inHot = f => f.phase >= 2, env = (u, a, b, c, d) => step(a, b, u) * (1 - step(c, d, u)), TAUS = TAU;

  /* ---------- движения тела ---------- */
  /* раскрутил связку над головой, откинулся и вложил в удар всю спину */
  const SLAM = { hx: 4, hy: 4.8, ln: 12, tw: .9, ax: 18, ay: 8, wa: 24, bx: -5, by: 11, f1x: -9, f2x: 12, nod: 17 };
  kf('jaKeys', [[0, {}], [.3, { hx: -1, hy: 1.4, ln: -1, tw: .2, ax: 3, ay: -10, wa: -92, bx: 14, by: 8, f1x: -7, nod: 2 }, easeOut], [.76, { hx: -4, hy: 2.6, ln: -7, tw: -.9, ax: -5, ay: -12, wa: -122, bx: 15, by: 4, f1x: -9, f2x: 8, f2y: -2, nod: 0 }], [.86, { ...SLAM, hx: 5, hy: 4.2, ax: 19, ay: 4, wa: 12, nod: 13 }, whip], [1.1, SLAM], [1.32, { hx: 2, hy: 3, ln: 6, ax: 9, ay: 11, wa: 74, bx: 6, by: 10, nod: 10, f2x: 9 }], [1.72, {}]]);
  /* связка ещё лежит впереди: присел, упёрся и вырвал её вверх */
  kf('jaBack', [[0, SLAM], [.3, { hx: 2, hy: 6, ln: 14, tw: 1, ax: 14, ay: 11, wa: 38, bx: -7, by: 10, f1x: -8, f2x: 11, nod: 19 }, easeOut], [.42, { hx: 3, hy: 1.2, ln: -2, tw: -.4, ax: 18, ay: -4, wa: -38, bx: 9, by: 9, f1x: -8, f2x: 10, nod: 0 }, whip], [.62, { hx: 1, hy: .8, ln: -7, tw: -1, ax: 5, ay: -12, wa: -108, bx: 15, by: 7, f1x: -8, f2x: 8, nod: -3 }], [1.16, {}]]);
  /* присел с цепью за спиной и провёл ею по полу вокруг себя */
  kf('jaLow', [[0, {}], [.4, { hx: -3, hy: 6, ln: 10, tw: -.9, ax: -12, ay: 10, wa: 168, bx: 14, by: 8, f1x: -10, f2x: 9, nod: 11 }, easeOut], [.62, { hx: -4, hy: 7.8, ln: 12, tw: -1, ax: -14, ay: 9, wa: 176, bx: 13, by: 8, f1x: -11, f2x: 9, nod: 13 }], [.76, { hx: 2, hy: 8, ln: 14, tw: .7, ax: 18, ay: 10, wa: 4, bx: -8, by: 9, f1x: -10, f2x: 11, nod: 15 }, whip], [.94, { hx: 0, hy: 7, ln: 11, tw: 1, ax: 2, ay: 11, wa: 62, bx: -9, by: 8, f1x: -10, f2x: 10, nod: 12 }], [1.06, { hx: -2, hy: 6, ln: 9, tw: -.5, ax: -12, ay: 9, wa: 172, bx: 12, by: 8, f1x: -9, f2x: 9, nod: 10 }], [1.5, {}]]);
  kf('jaRound', [[0, {}], [.42, { hx: -1, hy: 1.6, ln: 1, ax: 9, ay: -4, wa: -62, bx: 12, by: 7, nod: 3, f1x: -7, f2x: 7 }, easeOut], [.64, { hy: 2, ln: 0, ax: 12, ay: -6, wa: -74, bx: 13, by: 6, nod: 3, f1x: -8, f2x: 8 }], [1.94, { hy: 2.2, ln: 3, ax: 12, ay: -6, wa: -74, bx: 13, by: 6, nod: 5, f1x: -8, f2x: 8 }], [2.24, { hx: 2, hy: 2.6, ln: 7, ax: 10, ay: 6, wa: 30, bx: 2, by: 10, nod: 9, f2x: 9 }], [2.62, {}]]);
  /* откинул голову — и решёткой в лоб */
  kf('jaButt', [[0, {}], [.24, { hx: -3, hy: 2, ln: -10, hdx: -1.6, nod: -17, tw: .2, ax: -9, ay: 10, wa: 150, bx: 13, by: 8, f1x: -8, f2x: 7 }, easeOut], [.34, { hx: -3.4, hy: 2.4, ln: -11, hdx: -2, nod: -19, ax: -9, ay: 10, wa: 150, bx: 13, by: 8, f1x: -8, f2x: 7 }], [.42, { hx: 7, hy: 3, ln: 21, hdx: 5, hdy: 1.6, nod: 25, ax: -13, ay: 7, wa: 178, bx: -6, by: 10, f1x: -9, f2x: 12 }, whip], [.58, { hx: 6, hy: 3.2, ln: 17, hdx: 4, hdy: 1, nod: 20, ax: -12, ay: 8, wa: 176, bx: -4, by: 10, f1x: -9, f2x: 12 }], [1, {}]]);
  /* плечо вперёд, связка волочится и высекает искры */
  kf('jaBolt', [[0, {}], [.5, { hx: -4, hy: 4.6, ln: 9, tw: .9, ax: -12, ay: 9, wa: 170, bx: 6, by: 2, bb: 3, f1x: -10, f2x: 8, nod: 9 }, easeOut], [.7, { hx: -5, hy: 5.6, ln: 11, tw: 1, ax: -13, ay: 9, wa: 174, bx: 6, by: 1, bb: 3, f1x: -11, f2x: 8, nod: 10 }], [.8, { hx: 5, hy: 3.6, ln: 21, tw: 1, ax: -14, ay: 7, wa: 177, bx: 8, by: 0, bb: 4, nod: 2, f1x: -9, f2x: 11 }, whip], [1.24, { hx: 5, hy: 3.6, ln: 20, tw: 1, ax: -14, ay: 7, wa: 177, bx: 8, by: 0, bb: 4, nod: 3, f1x: -9, f2x: 11 }], [1.7, {}]]);
  /* закинул крюк к своду, поймал цепь и дёрнул всем весом */
  kf('jaCage', [[0, {}], [.3, { hx: -1, hy: 3, ln: 6, nod: 6, ax: -10, ay: 11, wa: 160, bx: 6, by: 11, bb: 3, f1x: -7, f2x: 7 }, easeOut], [.44, { hx: 0, hy: -.4, ln: -5, nod: -17, ax: -10, ay: 11, wa: 160, bx: 11, by: -15, bb: -2, op2: 1, f1x: -7, f2x: 7 }, whip], [.8, { hx: -1, hy: .4, ln: -6, nod: -19, ax: -10, ay: 11, wa: 160, bx: 9, by: -17, bb: -2, op2: 0, f1x: -8, f2x: 7 }], [.92, { hx: 2, hy: 6.4, ln: 10, nod: 9, ax: -12, ay: 10, wa: 168, bx: 10, by: 7, bb: 4, op2: 0, f1x: -9, f2x: 9 }, whip], [1.2, { hx: 1, hy: 4.6, ln: 7, nod: 6, ax: -11, ay: 10, wa: 168, bx: 10, by: 5, bb: 4, op2: 0, f1x: -8, f2x: 9 }], [1.56, {}]]);
  /* трижды стучит связкой, как судья */
  kf('jaCourt', [[0, {}], [.36, { hx: 0, hy: -.2, ln: -4, nod: -9, ax: 14, ay: -3, ab: 4, wa: -50, bx: 13, by: 9, f1x: -6, f2x: 7 }, easeOut], [.7, { hx: 0, hy: -.4, ln: -5, nod: -11, ax: 13, ay: -5, ab: 4, wa: -58, bx: 13, by: 9, f1x: -6, f2x: 7 }], [1.9, { hx: 1, hy: 1.4, ln: 3, nod: 5, ax: 16, ay: 2, ab: 4, wa: -16, bx: 12, by: 9, f1x: -7, f2x: 8 }], [2.3, {}]]);

  /* ---------- связка: где она сейчас ---------- */
  const polar = (p, a, R, flat = 0, tight = 1) => { p.keyX = Math.cos(a); p.keyY = Math.sin(a); p.keyR = R; p.keyFlat = flat; p.castKeys = tight; };
  const lay = (p, x, y, z, k) => { p.keyTo = [x, y, z]; p.keyK = k; p.keyLow = k > .3; };
  const spun = e => e.wait0 > 0 ? TAUS * (1 - Math.max(0, e.wait) / e.wait0) : 0;
  const KEYWAY = {
    keys(e, s, p) {
      const u = s.u; if (s.w) polar(p, lerp(BASE, 3.45, smooth(u)) + TAUS * step(.1, .94, u) + spun(e), lerp(29, 40, smooth(u)), .82 * env(u, .12, .4, .8, 1), smooth(u * 3));
      else if (s.hit) { const v = unit(u / .295); polar(p, lerp(3.45, 6.72, Math.pow(v, 1.5)), lerp(40, 52, v)); lay(p, 79, -9 - 8 * Math.sin(PI * unit((u - .295) / .16)), 0, step(.2, .295, u)); }
      else { polar(p, BASE, 29, 0, .2); lay(p, lerp(79, 20, smooth(u / .5)), -9, 0, 1 - step(.1, .55, u)); }
    },
    back(e, s, p) {
      const u = s.u; if (s.w) { polar(p, .5, 46); lay(p, lerp(79, 66, smooth(u)), -9, 0, 1); }
      else if (s.hit) { polar(p, lerp(.55, -2.1, Math.pow(unit(u / .62), .9)), 50); lay(p, 66, -9, 0, 1 - step(0, .14, u)); }
      else polar(p, lerp(-2.1, BASE - TAUS, smooth(u)), lerp(50, 29, u), 0, 1 - u);
    },
    low(e, s, p) {
      const u = s.u; if (s.w) { polar(p, BASE, 29, 0, smooth(u * 2)); lay(p, lerp(-30, -60, smooth(u / .7)), -9, 0, smooth(u / .5)); }
      else if (s.hit) { const a = PI - TAUS * unit(u / .7), c = Math.cos(a); polar(p, BASE, 29); lay(p, c * (c > 0 ? 102 : 62), -9, Math.sin(a) * 36, 1); }
      else { polar(p, BASE, 29, 0, .2); lay(p, lerp(-62, -24, smooth(u)), -9, 0, 1 - step(.2, .6, u)); }
    },
    round(e, s, p) {
      const u = s.u; if (s.w) polar(p, lerp(BASE, PI + TAUS, u * u * .6 + u * .4) + spun(e), lerp(29, 46, u), smooth(u / .6), smooth(u * 3)); else if (s.hit) polar(p, PI + TAUS * 3 * u, lerp(46, 68, smooth(u)), 1); else polar(p, lerp(PI, BASE + TAUS, easeOut(u)), lerp(68, 29, smooth(u / .7)), 1 - smooth(u / .7), 1 - u);
      p.keyTilt = 24; const c = p.keyX, q = s.hit ? 1 : s.w ? smooth(u) : 1 - smooth(u / .4), b = p.keyY; p.tw = lerp(p.tw || 0, .85 * c, q); p.ax += 6 * c * q; p.ay += 1.8 * b * q; p.wa += 24 * c * q; p.hx += 1.6 * c * q; p.ln += 3 * c * q; p.hdx += .8 * c * q; p.bx -= 9 * c * q; p.by += 1.2 * b * q;
    },
    butt(e, s, p) { polar(p, BASE + (s.w ? .5 * smooth(s.u) : s.hit ? .5 - 1 * step(0, .3, s.u) : -.5 * (1 - smooth(s.u))), 29, 0, 0); },
    bolt(e, s, p) { const u = s.u, j = Math.sin(G.ft * 47) * 1.4; polar(p, BASE, 29); if (s.w) lay(p, lerp(-30, -54, smooth(u)), -9, 0, smooth(u / .5)); else if (s.hit) lay(p, -64 + j, -9 + Math.min(0, j), 0, 1); else lay(p, lerp(-64, -26, smooth(u)), -9, 0, 1 - step(.3, .8, u)); },
    cage(e, s, p) { polar(p, BASE + .2 * Math.sin(s.u * 7), 29, 0, 0); p.spread = s.w ? .7 * smooth(s.u * 2) : 0; p.thrown = s.w ? s.u > .56 : s.hit || s.u < .5; },
    court(e, s, p) { const u = s.u; if (s.w) { polar(p, lerp(BASE, TAUS - .9, smooth(u)), lerp(29, 26, u), 0, .6); return; } if (s.cool) { polar(p, lerp(TAUS + .9, TAUS + BASE, smooth(u)), 29, 0, .3); return; } const k = knock(u), a = k.up; polar(p, TAUS + .3, 30); lay(p, 56, lerp(-9, -44, a), 0, step(0, .06, u)); p.ay -= 7 * a; p.wa -= 40 * a; p.ln -= 5 * a; p.nod -= 9 * a; },
  };
  KEYWAY.doom = KEYWAY.keys;
  /* три стука: связка взлетает и падает */
  const KNOCKS = [.16, .42, .68], knock = u => { const i = KNOCKS.findIndex(q => u < q), t1 = i < 0 ? 1.2 : KNOCKS[i], t0 = i > 0 ? KNOCKS[i - 1] : i < 0 ? KNOCKS[2] : -.1, v = unit((u - t0) / (t1 - t0)); return { up: i < 0 ? 0 : Math.sin(PI * Math.pow(v, .7)) }; };

  /* ---------- железо ---------- */
  const cageArt = back => made('jaCage' + back, () => {
    const b = new Buf(58, 82), R = GAOL_BAR, M = GAOL_RUST, cx = 29, dim = back ? 1 : 0, xs = back ? [-15, -5, 5, 15] : [-22, -12, 0, 12, 22], w = 23;
    const rib = x => [cx, 9, cx + x * .5, 12, cx + x * .92, 20, cx + x, 30, cx + x, 78];
    for (const x of xs) b.path(rib(x), R[0], 4); for (const x of xs) { b.path(rib(x), R[3 - dim], 2); b.path(rib(x).map((v, i) => i % 2 ? v : v - 1), R[back ? 3 : 5], 1); }
    for (const [y, h] of [[29, 5], [53, 4], [74, 6]]) { const a = back ? y - 3 : y; for (let x = -w; x <= w; x++) { const c = Math.sqrt(1 - x * x / (w * w + 40)) * (back ? -2 : 3), v = rn(a + c); b.rect(cx + x, v - 1, 1, h + 2, R[0]); b.rect(cx + x, v, 1, h, M[back ? 1 : x < -12 ? 2 : x < 9 ? 3 : 2]); b.rect(cx + x, v, 1, 1, M[back ? 2 : 5]); } if (!back) for (const x of xs) { const v = rn(a + Math.sqrt(1 - x * x / (w * w + 40)) * 3); b.rect(cx + x - 1, v + 1, 3, 2, R[1]); b.set(cx + x, v + 1, R[6]); } }
    /* нижний обод кончается клыками: впивается в плиты */
    for (const x of xs) { b.poly([cx + x - 2, 79, cx + x + 3, 79, cx + x + 1, 82], R[0]); b.set(cx + x, 79, R[4]); b.set(cx + x, 80, R[3]); }
    if (!back) { b.ellipse(cx, 6, 6, 6, R[0]); b.ellipse(cx, 6, 5, 5, R[4]); b.ellipse(cx, 6, 2.6, 2.6, R[0]); b.rect(cx - 7, 9, 15, 5, R[0]); b.rect(cx - 6, 10, 13, 3, M[3]); b.rect(cx - 6, 10, 13, 1, M[5]);
      b.rect(cx - 7, 55, 15, 14, R[0]); b.rect(cx - 6, 56, 13, 12, M[3]); b.rect(cx - 6, 56, 13, 1, M[6]); b.rect(cx - 6, 57, 1, 10, M[4]); b.ellipse(cx, 61, 2, 2, R[0]); b.rect(cx - 1, 61, 2, 5, R[0]); for (const x of [-5, 5]) for (const y of [58, 66]) b.set(cx + x, y, M[6]); }
    return b;
  });
  const cagePic = back => { const b = cageArt(back); return b.cv || (b.cv = b.canvas()); };
  /* решётка во всю высоту зала: катаные прутья, клёпаные пояса, внизу зубья */
  const gratePic = () => made('jaGrate', () => {
    const H = ROOF + 6, b = new Buf(28, H), R = GAOL_BAR, M = GAOL_RUST, xs = [4, 11, 17, 24];
    for (const [i, x] of xs.entries()) { b.rect(x - 2, 0, 5, H - 9, R[0]); b.rect(x - 1, 0, 3, H - 9, R[i < 2 ? 3 : 2]); b.rect(x - 1, 0, 1, H - 9, R[i < 2 ? 5 : 4]); b.poly([x - 3, H - 10, x + 3, H - 10, x, H - 1], R[0]); b.poly([x - 1, H - 10, x + 2, H - 10, x, H - 3], R[4]); b.set(x - 1, H - 9, R[6]); }
    for (let y = H - 17, n = 0; y > 0; y -= 31, n++) { b.rect(0, y, 28, 8, R[0]); b.rect(1, y + 1, 26, 5, M[2]); b.rect(1, y + 1, 26, 1, M[5]); b.rect(1, y + 5, 26, 1, M[1]); for (const x of xs) { b.rect(x - 1, y + 2, 3, 3, R[1]); b.set(x - 1, y + 2, R[6]); } }
    /* ржавые подтёки под поясами */
    for (let i = 0; i < 26; i++) { const x = xs[i % 4] - 1 + (i % 3), y = 20 + rn(hash2(i, 7, 3) * (H - 50)), l = 3 + rn(hash2(i, 2, 9) * 9); for (let j = 0; j < l; j++) if (b.get(x, y + j) >>> 24) b.set(x, y + j, M[3 - (j > l / 2 ? 1 : 0)]); }
    return b.canvas();
  });
  const slotPic = () => made('jaSlot', () => { const b = new Buf(42, 15), R = GAOL_BAR, M = GAOL_RUST; b.rect(0, 0, 42, 15, R[0]); b.rect(1, 1, 40, 11, R[2]); b.rect(1, 1, 40, 1, R[4]); b.rect(6, 7, 30, 8, INK); for (const x of [3, 38]) { b.rect(x - 1, 4, 3, 3, M[3]); b.set(x - 1, 4, M[6]); } return b.canvas(); });
  const cuffPic = n => made('jaCuff' + n, () => { const b = new Buf(17, 21), R = GAOL_BAR, M = GAOL_RUST; b.rect(6, 0, 5, 5, R[0]); b.rect(7, 1, 3, 3, R[4]); b.ellipse(8, 12, 8, 8, R[0]); b.ellipse(8, 12, 7, 7, R[3]); b.ellipse(8, 12, 7, 6, R[4]); b.ellipse(8, 13, 6.4, 6.2, R[3]); b.ellipse(8, 12, 4.4, 4.6, R[0]); b.ellipse(8, 12, 3.6, 3.8, 0); if (n % 3 === 1) b.rect(4, 14, 9, 8, 0); b.rect(0, 10, 4, 5, R[0]); b.rect(1, 11, 2, 3, M[4]); b.rect(13, 10, 4, 5, R[0]); b.rect(14, 11, 2, 3, M[3]); return b.canvas(); });

  /* ---------- клетка ---------- */
  const edges = f => { const q = f.bars; return [q && q.land ? q.a : ARENA.x0, q && q.land ? q.b : ARENA.x1]; };
  function burst(f, q, d = 1) { q.gone = true; if (f.caged === q) f.caged = null; for (const s of [0, 1]) shatter(cageArt(!!s), 29, 78, q.x, ground(q.x), 'iron', s ? 7 : 15, d, 1.1); snd('clang', q.x, 1); snd('clink2' in SFX ? 'clink2' : 'chain', q.x, .8); FX.sparks(q.x, ground(q.x) - 34, d, 14); shake(2.4); freeze(.05); }
  function cage(f, o = {}) {
    const wait = o.wait ?? 0, T0 = 1.34, LOCK = T0 - .5, DROP = T0 - .2, H0 = o.h ?? 94, lane = x => { const [a, b] = edges(f); return clamp(x, a + 32, b - 32); };
    return duelPut({ tag: 'cage', x: lane(o.x ?? f.x + f.face * 60), y: ROOF, hp: 2, tilt: 0, shk: 0, tick: 0,
      step(q, dt) {
        const t = q.t - wait; q.shk = Math.max(0, q.shk - dt); q.tilt = lerp(q.tilt, 0, 1 - Math.exp(-dt * 5)); if (t < 0) return f.dead;
        if (q.up) { q.v = (q.v || 50) + 420 * dt; q.y += q.v * dt; return q.y > ROOF + 20; }
        if (!q.land) {
          if (f.dead || f.state === 'change') { q.up = true; return false; }
          /* ползёт по рельсу над рыцарем, потом щёлкает собачка — и вниз */
          if (t < LOCK) { const to = lane(P.x + (o.dx || 0) + clamp(P.vx * .22, -24, 24)), v = clamp((to - q.x) * 6, -165, 165); q.x += v * dt; q.tilt = lerp(q.tilt, -v * .0016, 1 - Math.exp(-dt * 9)); if ((q.tick -= dt) < 0) { q.tick = .12; snd('chainTick', q.x, .6); } }
          else if (!q.locked) { q.locked = true; snd('glintRed', q.x); snd('latchOut' in SFX ? 'latchOut' : 'tapIron', q.x, 1); q.gl = FX.glint(q.x, ground(q.x) - H0 - 20, true); for (let i = 0; i < 9; i++) part(q.x + rnd(-20, 20), ground(q.x) - H0 - rnd(0, 20), rnd(-6, 6), rnd(10, 60), rnd(.4, .8), pick(C.dust), { g: 260 }); }
          q.y = t < .42 ? lerp(ROOF, H0, easeOut(t / .42)) : t < DROP ? H0 + (q.locked ? Math.sin(t * 90) * .8 : 0) : H0 * (1 - Math.pow(unit((t - DROP) / .2), 2)); if (t >= T0) fell(q); return false;
        }
        if (q.caught) {
          const gap = f.x - q.x; if (Math.abs(gap) < 48 && f.state !== 'attack') f.x = lerp(f.x, q.x + (Math.sign(gap) || 1) * 48, 1 - Math.exp(-9 * dt));
          /* внутри можно махать, прикрываться и крутиться, а выйти нельзя */
          const a = q.x - 10, b = q.x + 10; if (P.x < a || P.x > b) { if (Math.abs(P.vx) > 70 && q.shk <= 0) { q.shk = .18; snd('tapIron', q.x, .8); } P.x = clamp(P.x, a, b); P.vx *= .2; } if (P.air && P.y < ground(q.x) - 15) { P.y = ground(q.x) - 15; P.vy = Math.max(0, P.vy); }
          if (P.state === 'die') { q.caught = false; if (f.caged === q) f.caged = null; }
        }
        if (q.own) f.x = lerp(f.x, q.x, 1 - Math.exp(-14 * dt)); if (q.own && f.state !== 'kneel') { f.ownCage = null; burst(f, q, f.face); return true; }
        if (!q.own && !q.caught && !f.dead && Math.abs(f.x - q.x) < 47) { burst(f, q, f.face); return true; }
        if (!q.own && (q.stay -= dt) <= 0) { q.up = true; q.caught = false; if (f.caged === q) f.caged = null; snd('ropeRun', q.x, .7); snd('chain', q.x, .6); }
        return false;
      },
      box: q => [q.x, 21, 0, 60],
      cut(q, o) { if (!q.land || q.up || q.own) return false; q.hp -= o && (o.heavy || o.w > 1.3) ? 2 : 1; q.shk = .22; if (q.hp <= 0) { burst(f, q, P.face); if (q.caught) FX.text(q.x, ground(q.x) - 74, 'Прутья вылетели', C.gold[2]); } else { snd('clang', q.x, .7); FX.sparks(q.x + P.face * 14, ground(q.x) - 28, P.face, 9); } return true; },
      threat: q => !q.land && !q.up && q.t - wait > LOCK + .06 && Math.abs(P.x - q.x) < 30 ? { key: 'cage', how: 'roll', dir: Math.sign(P.x - q.x) || -P.face } : null,
      back(q, X, Y) {
        if (q.t < wait) return; const x = X(q.x), y = Y(ground(q.x)), k = q.land ? 1 : unit(1 - q.y / ROOF), s = rn(26 * (.35 + .65 * k)); g.fillStyle = '#04060a'; g.globalAlpha = q.up ? .2 : .26 + .4 * k; for (let i = 0; i < 4; i++) { const w = s - [4, 1, 0, 3][i]; g.fillRect(x - w, y - 1 + i, w * 2, 1); } g.globalAlpha = 1;
        const [u, v] = spot(q, X, Y); chainTo(u, v - 80, X(q.x) , Y(ground(q.x)) - ROOF - 6); paintCage(q, X, Y, true);
      },
      front(q, X, Y) { if (q.t >= wait) paintCage(q, X, Y, false); } });
    function fell(q) {
      q.land = true; q.y = 0; const x = q.x, y = ground(x); snd('clang', x, 1); snd('slam', x, .7); shake(3); FX.dust(x - 20, 10, 9, 70); FX.dust(x + 20, 10, 9, 70); FX.stone(x, y - 2, 8, 80); q.stay = 1;
      if (!f.dead && Math.abs(f.x - x) < 33 && !f.immune() && f.state !== 'kneel') { q.own = true; f.ownCage = q; f.breakGuard(); f.dur = 2.5; lordSpeak(f, 'own'); q.stay = 9; return; }
      if (P.state !== 'die' && duelIn(x, 13, -2, 70)) { const r = duelBurn(f, 'steel', { x, dmg: 13, stam: 0, push: 0, unblock: true }); if (r === 'hit' && P.state !== 'die') { q.caught = true; q.stay = 2.7; f.caged = q; P.vx = 0; lordSpeak(f, 'cage'); } }
    }
  }
  const spot = (q, X, Y) => { const j = q.shk > 0 ? rn(Math.sin(q.shk * 90) * 1.6) : 0; return [X(q.x) + j, Y(ground(q.x) - q.y)]; };
  function paintCage(q, X, Y, back) { const [x, y] = spot(q, X, Y), cv = cagePic(back); if (Math.abs(q.tilt) > .02) { g.save(); g.translate(x, y - 78); g.rotate(q.tilt); g.drawImage(cv, -29, -4); g.restore(); } else g.drawImage(cv, x - 29, y - 80); }

  /* ---------- две решётки: зал сжимается до круга суда ---------- */
  function court(f) {
    const half = clamp(Math.abs(f.x - P.x) / 2 + 66, 106, 124), mid = clamp((f.x + P.x) / 2, ARENA.x0 + half + 6, ARENA.x1 - half - 6), T = .66;
    return f.bars = duelPut({ tag: 'bars', a: mid - half, b: mid + half, y: ROOF - 16, hold: 8.4, clink: 0,
      step(q, dt) {
        q.clink = Math.max(0, q.clink - dt);
        if (!q.land) { q.y = q.t < T - .2 ? ROOF - 18 + Math.sin(q.t * 70) * 1.4 : (ROOF - 18) * (1 - Math.pow(unit((q.t - T + .2) / .2), 2)); if (Math.random() < dt * 30) for (const x of [q.a, q.b]) part(x + rnd(-12, 12), ground(x) - ROOF + rnd(0, 12), rnd(-5, 5), rnd(10, 50), rnd(.6, 1.1), pick(C.dust), { g: 240 }); if (q.t >= T) { q.land = true; q.y = 0; for (const x of [q.a, q.b]) { snd('clang', x, .9); FX.dust(x, 12, 9, 80); FX.stone(x, ground(x) - 2, 6, 70); } snd('slam', f.x, .8); shake(3.4); for (const [x, d] of [[q.a, 1], [q.b, -1]]) if (Math.abs(P.x - x) < 15 && P.state !== 'die') duelBurn(f, 'steel', { x: x - d * 9, dmg: 18, stam: 30, push: 90, unblock: true }); } return false; }
        if (q.up) { q.v = (q.v || 14) + 190 * dt; q.y += q.v * dt; return q.y > ROOF; }
        if (f.dead || f.state === 'die' || q.t > T + q.hold) { q.up = true; f.bars = null; for (const x of [q.a, q.b]) snd('ropeRun', x, .6); snd('chain', f.x, .7); return false; }
        const a = q.a + 17, b = q.b - 17; if (P.state !== 'die' && (P.x < a || P.x > b)) { if (Math.abs(P.vx) > 80 && q.clink <= 0) { q.clink = .3; snd('tapIron', P.x, 1); FX.sparks(P.x < a ? q.a + 8 : q.b - 8, P.y - 24, P.x < a ? 1 : -1, 4); } P.x = clamp(P.x, a, b); if ((P.x === a && P.vx < 0) || (P.x === b && P.vx > 0)) P.vx = 0; }
        f.x = clamp(f.x, q.a + 15 + f.r, q.b - 15 - f.r); return false;
      },
      threat: q => !q.land && q.t > .2 && (Math.abs(P.x - q.a) < 22 || Math.abs(P.x - q.b) < 22) ? { key: 'bars', how: 'roll', dir: P.x < (q.a + q.b) / 2 ? 1 : -1 } : null,
      back(q, X, Y) { const cv = gratePic(), H = cv.height; for (const x of [q.a, q.b]) { const sx = X(x), sy = Y(ground(x)), j = q.clink > .2 ? rnd(-1, 1) | 0 : 0, off = rn(q.y); if (off < ROOF) g.drawImage(cv, 0, off, 28, H - off, sx - 14 + j, sy + 4 - H, 28, H - off); g.drawImage(slotPic(), sx - 21, sy - ROOF - 8); if (q.land && !q.up) { g.globalAlpha = .4; g.fillStyle = '#04060a'; g.fillRect(sx - 15, sy, 30, 2); g.globalAlpha = 1; } } } });
  }
  /* со свода спускаются пустые кандалы. Качаются и звенят от каждого удара */
  function hall(f) {
    const n = 10, L = Array.from({ length: n }, (_, i) => ({ x: lerp(ARENA.x0 + 20, ARENA.x1 - 16, (i + .5) / n) + 16 * Math.sin(i * 2.7), h: 108 + 44 * hash2(i, 5, 2), a: 0, v: 0, d: .1 * i % .5, n: i }));
    return duelPut({ tag: 'hall', L, end: 1,
      step(q, dt) { const jolt = shakeNow(); for (const c of q.L) { c.v += (-c.a * 19 + .5 * Math.sin(G.ft * 1.1 + c.n * 2)) * dt; c.v *= 1 - .5 * dt; if (jolt > 1.6 && Math.random() < dt * 9) c.v += rnd(-.9, .9); c.a += c.v * dt; } return f.dead && (q.end -= dt * .5) <= 0; },
      box: q => [P.x, 60, 90, 160], cut: () => false,
      back(q, X, Y, w) { const y0 = Y(ground(f.x)) - ROOF; for (const c of q.L) { const k = smooth((q.t - c.d) / .9) * smooth(q.end), x = X(c.x), l = (ROOF - c.h) * k; if (x < -30 || x > w + 30 || l < 4) continue; const u = x + Math.sin(c.a) * l, v = y0 + Math.cos(c.a) * l; g.globalAlpha = .9; chainTo(u, v, x, y0 - 4); g.drawImage(cuffPic(c.n), rn(u) - 8, rn(v) - 2); g.globalAlpha = 1; } } });
  }
  const shakeNow = () => G.shake || 0;

  /* ---------- удары ---------- */
  const tipAt = f => { const r = sagaLordArt.rig(f), q = r?.tip; return q ? [f.x + f.face * q[0], f.y + q[1]] : [f.x + f.face * 40, f.y - 40]; };
  function slam(f) { const x = f.x + f.face * 79, y = ground(x); snd('clang', x, .85); snd('slam', x, .5); FX.sparks(x, y - 6, f.face, 9); FX.stone(x, y - 2, 6, 64); FX.dust(x, 8, 7, 54); shake(2.4); if (inHot(f)) { FX.embers(x, y - 4, 10, 60); duelWave(f, { x: x + f.face * 6, d: f.face, v: 196, far: 128, dmg: 12, stam: 20, n: 4, big: .74 }); } }
  function ribbon(e, r, s, behind) {
    const L = r.tail; if (!L || L.length < 2 || G.calm || s.ranged) return; const k = s.hit ? 1 : s.w ? step(.45, .9, s.u) * .5 : 1 - s.u * 3; if (k <= .03) return; const n = L.length;
    g.save(); const A = g.globalAlpha * k; for (const [c, w0, a0] of s.hot ? [['#a3330f', 8, .3], ['#f0822a', 5, .5], ['#ffe49a', 2, .8]] : [['#39434a', 8, .34], ['#8d9793', 5, .42], ['#efe3c4', 2, .7]]) {
      g.fillStyle = c; for (let i = 1; i < n; i++) { if (!!L[i][3] !== behind) continue; const x0 = (L[i - 1][0] - e.x) * e.face, y0 = L[i - 1][1] - e.y, x1 = (L[i][0] - e.x) * e.face, y1 = L[i][1] - e.y, m = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2)); for (let j = 0; j < m; j++) { const t = (i - 1 + j / m) / (n - 1), w = Math.max(1, rn(w0 * t)); g.globalAlpha = A * a0 * t * t; g.fillRect(rn(lerp(x0, x1, j / m) - w / 2), rn(lerp(y0, y1, j / m) - w / 2), w, w); } }
    } g.restore();
  }
  /* цепь от кулака к своду: взлетела, зацепилась, натянулась, упала обратно */
  function hookChain(e, r, s) {
    const q = r.off; if (!q) return; const up = s.w ? step(.56, .74, s.u) : s.hit ? 1 : 1 - step(.1, .5, s.u); if (up < .03 || s.w && s.u < .56) return; const pull = s.hit ? Math.sin(r.time * 52) * 1.6 * (1 - s.u) : 0, x1 = q[0] + 7 * up + pull, y1 = lerp(q[1], -ROOF - 6, up);
    chainTo(x1, y1, q[0], q[1]); if (up < .97) g.drawImage(cuffPic(0), rn(x1) - 8, rn(y1) - 10);
  }
  const gone = f => { if (f.caged) { const q = f.caged; if (Math.abs(q.x - f.x) < 120) burst(f, q, f.face); } };
  const scrape = (f, dt) => { const [x] = tipAt(f); if (Math.random() < dt * 60) part(x, ground(x) - 2, -f.face * rnd(20, 90), rnd(-70, -10), rnd(.14, .34), pick(C.ember), { g: 190 }); };
  /* плечом вперёд. Мимо рыцаря — в стену, и шлем звенит */
  function charge(f, u, dt) {
    const v = 352 * env(u, 0, .1, .78, 1) * (f.braked ? .12 : 1), [a, b] = edges(f), wall = f.face > 0 ? b - (f.bars ? 15 : 0) : a + (f.bars ? 15 : 0); scrape(f, dt); f.stepT = (f.stepT || 0) - dt; if (f.stepT < 0 && v > 90) { f.stepT = .13; snd('stepStone', f.x, 1); FX.dust(f.x - f.face * 10, 6, 3, 30); shake(.6); }
    if (!f.braked && u > .05 && Math.abs(wall - f.x) < f.r + 10) { const x = wall; f.x = wall - f.face * (f.r + 5); snd('bong', x, 1); snd('clang', x, 1); shake(5); freeze(.06); FX.ring(f.x + f.face * 12, f.y - 58, 40, '#ffe9b0', .5); FX.stone(x, f.y - 60, 14, 120); if (f.bars) f.bars.clink = .4; lordSpeak(f, 'rung'); f.begin('rung', 1.9); return; }
    duelSlide(f, v * dt, f.moveRec); }
  /* пойман цепью или клеткой: выдох подождёт, сейчас будет приговор */
  function verdictTick(f, dt) {
    const s = northR(), held = s.rope === f && s.snare > .3, jail = !!f.caged; if (f.state !== 'move' || !held && !jail || P.state === 'die') { f.trialT = 0; return; }
    f.puff = 0; f.cd = Math.max(f.cd, .1); if ((f.trialT = (f.trialT || 0) + dt) < .08) return; const d = f.dist();
    if (d < (held ? 156 : 96)) { f.trialT = 0; lordSpeak(f, 'doom'); duelGo(f, 'doom'); } else if (jail) { f.trialT = 0; duelGo(f, 'bolt', .62); }
  }

  DUEL.jailer = {
    music: 'verdict', kind: 'steel', power: 1.1, sting: 1.2, regen: 9, quick: .9, haste: 1.24, breath: ['#5d646b', '#8f979c', '#c3c6c2'],
    surge: [[2, 3], [3, 4]], puff: [1.1, .9], gap: [.17, .08], sip: [.62, .74], keep: [[52, 86], [48, 80]],
    spark: tipAt,
    moves: {
      keys: { near: [0, 94], w: 2.5, wind: .78, quick: .58, act: .58, cool: .5, dmg: 25, stam: 38, push: 130, lo: 2, hi: 90, step: 70, stop: 62, warn: .28, hang: [.74, .3, .3, .46], start: f => { f.wait0 = f.wait; snd('chainRun', f.x, .7); }, on: f => slam(f), cut: .74, next: [['back', .5], ['butt', .55, (f, d) => d < 50], ['low', .36, null, .5]] },
      /* к ответу: только для пойманного */
      doom: { link: true, near: [0, 130], wind: 1.12, act: .62, cool: .6, unblock: true, dmg: 35, stam: 50, push: 170, fell: true, lo: 0, hi: 92, step: 40, stop: 66, warn: .42, start: f => { f.wait0 = 0; snd('chainRun', f.x, 1); }, on: f => { slam(f); shake(4); }, after: gone },
      back: { link: true, near: [0, 92], wind: .36, quick: .32, act: .5, cool: .44, dmg: 20, stam: 30, push: 100, lo: 0, hi: 90, warn: .24, step: 50, stop: 60, hits: [{ at: .24 }], next: [['round', .36], ['keys', .3, null, .7]] },
      low: { near: [0, 112], cd: 4, w: 1.3, wind: .74, quick: .6, act: .78, cool: .5, unblock: true, low: true, fell: true, dmg: 21, stam: 34, push: 120, top: 14, warn: .32, winding: (f, u, dt) => { if (u > .2) scrape(f, dt); }, move: (f, u, dt) => { if (u < .66) scrape(f, dt); }, go: f => { snd('anDrag' in SFX ? 'anDrag' : 'chain', f.x, .8); }, hits: [{ at: .3, win: .1, lo: 10, hi: 110 }, { at: .64, win: .07, side: -1, lo: 0, hi: 70 }], cut: .84, next: [['keys', .5, null, .62], ['butt', .4, (f, d) => d < 48]] },
      round: { near: [0, 120], cd: 6, w: (f, d) => d > 60 ? 1.8 : 1.1, wind: .8, quick: .66, act: 1.62, cool: .62, dmg: 15, stam: 30, round: true, lo: 0, push: 120, warn: .32, hang: [.8, .2, .3, .44], start: f => { f.wait0 = f.wait; snd('chainRun', f.x, 1); }, hits: [{ at: 1 / 6, hi: 82 }, { at: .5, hi: 92 }, { at: 5 / 6, hi: 102, dmg: 22, stam: 40, push: 170 }], on: (f, i) => { snd('chain', f.x, .5); if (inHot(f)) { const [x, y] = tipAt(f); FX.embers(x, y, 7, 70); } }, move: (f, u, dt) => { if (f.dist() > 40) duelSlide(f, 40 * dt, f.moveRec); }, next: [['keys', .4, null, .6], ['shackle', .5, (f, d) => d > 110, .5]] },
      butt: { near: [0, 46], cd: 3, w: (f, d) => d < 40 ? 2.4 : .8, wind: .42, quick: .34, act: .42, cool: .46, dmg: 15, stam: 56, push: 190, lo: 0, hi: 46, parry: false, warn: .22, hits: [{ at: .24 }], spark: f => [f.x + f.face * 14, f.y - 78], after: (f, i, r) => { if (r !== 'none') { snd('bong', f.x, .5); FX.ring(P.x - f.face * 7, P.y - 42, 20, '#ffe9b0', .24); } }, next: [['keys', .55, null, .62], ['round', .3]] },
      bolt: { near: [112, 999], cd: 7, w: (f, d) => d > 150 ? 2.1 : 1.3, wind: .78, quick: .62, act: f => clamp((f.dist() + 120) / 352, .62, 1.3), cool: .5, dmg: 24, stam: 52, push: 210, parry: false, lo: 0, hi: 44, gap: 25, warn: .3, mute: true, start: f => { f.braked = false; }, winding: (f, u, dt) => { if (u > .3) scrape(f, dt); }, go: f => { snd('roar', f.x, .6); f.stepT = 0; }, move: charge, hits: [{ at: .06, win: 1.1 }], after: (f, i, r) => { if (r !== 'none') { f.braked = true; shake(3); snd('slam', f.x, .8); gone(f); } }, next: [['back', .0], ['keys', .45, null, .6]] },
      shackle: { near: [104, 999], cd: 5, w: (f, d) => d > 130 ? 2.2 : 1.1, wind: .74, quick: .58, act: .62, cool: .42, dmg: 13, warn: .32, mute: true, hits: [{ at: .295, free: true }], on: f => { ironsCast(f, 262, rn(13 * 1)); snd('swing', f.x, .8); }, cut: .9, next: [['cast', .5, f => inHot(f) && northR().rope !== f, .46]] },
      /* вторая скоба летит сверху, дугой */
      cast: { link: true, near: [60, 999], wind: .56, act: .6, cool: .4, dmg: 13, warn: .3, mute: true, hits: [{ at: .295, free: true }], on: f => { ironsCast(f, 276, 13); snd('swing', f.x, .8); } },
      cage: { near: [0, 999], cd: 10, w: (f, d) => d > 90 ? 2.2 : 1.7, when: f => !f.caged, wind: .82, quick: .7, act: .5, cool: .4, dim: true, mute: true, hits: [{ at: .24, free: true }], start: f => { f.hook = 0; }, winding: (f, u) => { if (u > .5 && !f.hook) { f.hook = 1; snd('chain', f.x, .9); } }, on: f => { snd('clang', f.x, .5); snd('ropeRun', f.x, .9); cage(f, { x: P.x }); if (inHot(f)) cage(f, { wait: .62, x: P.x }); }, done: f => { f.hook = 0; }, next: [['butt', .8, (f, d) => d < 48], ['bolt', .45, (f, d) => d > 96, .6], ['shackle', .4, (f, d) => d > 104, .6], ['round', .4, null, .7]] },
      court: { hot: true, near: [0, 230], cd: 20, w: 3.4, when: f => !f.bars && !f.caged, wind: .7, act: 1.2, cool: .36, mute: true, warn: .34, hits: KNOCKS.map(at => ({ at, free: true })), on: (f, i) => { const x = f.x + f.face * 56; snd(i < 2 ? 'knock' : 'bong', x, i < 2 ? 1 : .8); snd('clang', x, .5); shake(1.4 + i * .5); FX.dust(x, 8, 5, 44); FX.sparks(x, ground(x) - 5, f.face, 5); if (i === 1) { lordSpeak(f, 'court'); court(f); } } },
    },
    thirst: (f, d) => d < 92 ? ['keys', .46] : ['shackle', .5],
    far: (f, d) => d > 210 ? 'bolt' : 'shackle',
    states: {
      /* шлем гудит: держится за него обеими руками */
      rung(f, dt) { f.y = ground(f.x); f.ringT = (f.ringT ?? 0) - dt; if (f.ringT < 0 && f.anim < .72) { f.ringT = .42; snd('buzz', f.x, .5 * (1 - f.anim)); FX.ring(f.x + f.face * 5, f.y - 60, 20 + 8 * (1 - f.anim), '#ffe9b0', .42); } if (f.anim >= 1) { f.cd = .25; f.surge = 0; f.begin('move', 1); } },
    },
    tick: verdictTick,
    wake(f) { f.caged = f.bars = f.ownCage = null; f.wait0 = 0; },
    end(f) { f.caged = f.bars = f.ownCage = null; },
    half(f) { f.dur = 1.9; f.bars = f.caged = f.ownCage = null; duelClear(); northBanner('СУД ИДЁТ', 1.9); snd('bong', f.x, 1); snd('roar', f.x, .8); later(.5, () => snd('flame', f.x, .9)); hall(f); },
    pose(e, r, s, p) {
      const k = r.a.L.k, q = s.going && KEYWAY[s.act]; if (q) q(e, s, p); else if (!s.ranged || !s.going) p.castKeys = 0;
      if (e.action === 'bolt' && s.hit && !e.braked && s.u < .9 || s.act === 'round' && s.hit) { const v = clamp(r.a.vx * r.face / k, -128, 128); if (Math.abs(v) > 3) gait(p, r.a.ph, v, k, { sa: 0, sb: 0, lift: e.action === 'bolt' ? 6 : 2.6, sway: .5 }); }
      if (s.act === 'cage' && s.hit) { const j = Math.sin(r.time * 31) * (1 - s.u); p.by += 1.5 * j; p.ln += j; }
      if (e.state === 'rung') { const u = s.u, v = env(u, 0, .08, .8, 1), w = Math.sin(r.time * 7.4) * (1 - u * .6), z = Math.sin(r.time * 43) * (1 - unit(u * 2.4)); Object.assign(p, { ln: lerp(p.ln, -3 + 7 * w, v), hx: 2 * w * v, hy: p.hy + 3 * v, nod: lerp(p.nod, 4 + 11 * w + 5 * z, v), hdx: lerp(p.hdx, 1 + z, v), ax: lerp(p.ax, 9, v), ay: lerp(p.ay, -9, v), ab: lerp(p.ab, 6, v), wa: lerp(p.wa, 96, v), bx: lerp(p.bx, 12, v), by: lerp(p.by, -10, v), bb: lerp(p.bb, 5, v), lid: u < .5 ? 0 : 1 }); polar(p, lerp(BASE, 1.57 + .2 * w, v), 24, 0, 0); p.face = 'pain,1,0'; }
      if (e.state === 'kneel' && e.ownCage) { p.ax = lerp(p.ax, 14, .8); p.bx = lerp(p.bx, 15, .8); p.ay = -2; p.by = -3; }
      if (e.state === 'change') { const u = s.u, v = env(u, .05, .3, .78, 1); p.ax = lerp(p.ax, 6, v); p.ay = lerp(p.ay, -12, v); p.wa = lerp(p.wa, -88, v); p.bx = lerp(p.bx, 14, v); p.by = lerp(p.by, 2, v); p.nod = lerp(p.nod, -14, v); p.ln = lerp(p.ln, -7, v); polar(p, BASE + TAUS * 3 * smooth(u), lerp(29, 46, v), v, v); }
    },
    /* след связки: полоса с жаром в голове, к хвосту сходит на нет. Дальняя половина круга ложится под фигуру */
    under(e, r, s) { ribbon(e, r, s, true); },
    over(e, r, s) { ribbon(e, r, s, false); if (e.action === 'cage' && s.going) hookChain(e, r, s); },
  };
  for (const m of Object.values(DUEL.jailer.moves)) { const go = m.go; m.go = f => { f.moveRec = m; go?.(f); }; }
  duelClips('jailer', {
    keys: ['jaKeys', .76, .86, 1.1], doom: ['jaKeys', .76, .86, 1.1], back: ['jaBack', .3, .42, .62], low: ['jaLow', .62, .76, 1.06, { map: u => u < .32 ? lerp(.62, .76, u / .32) : u < .7 ? lerp(.76, 1.06, (u - .32) / .38) : 1.06 }], round: ['jaRound', .64, .8, 1.94, { flow: true }], butt: ['jaButt', .34, .42, .58, { map: u => u < .24 ? lerp(.34, .42, u / .24) : lerp(.42, .58, (u - .24) / .76) }],
    bolt: ['jaBolt', .7, .8, 1.24, { map: u => u < .1 ? lerp(.7, .8, u / .1) : lerp(.8, 1.24, (u - .1) / .9) }], shackle: ['sgJShackle', .68, .82, 1.18], cast: ['sgJCast', .64, .79, 1.1], cage: ['jaCage', .8, .92, 1.2], court: ['jaCourt', .7, .9, 1.9, { flow: true }],
  });

  /* ---------- музыка: тяжёлый шаг караула. Напев — средневековый, о судном дне. Молот судьи бьёт трижды в конце круга,
     на слабую долю звенит наковальня, по плитам волочится цепь. Во второй половине хор поёт в квинту, как пели монахи ---------- */
  const DIES = [[0, 53, 2], [2, 52, 2], [4, 53, 2], [6, 50, 2], [8, 52, 2], [10, 48, 2], [12, 50, 4], [16, 53, 2], [18, 53, 1], [19, 55, 1], [20, 53, 1], [21, 52, 1], [22, 50, 1], [23, 48, 1], [24, 52, 2], [26, 53, 1], [27, 52, 1], [28, 50, 4], [32, 57, 2], [34, 57, 1], [35, 58, 1], [36, 57, 1], [37, 55, 1], [38, 53, 2], [40, 55, 2], [42, 57, 2], [44, 52, 4], [48, 53, 2], [50, 52, 2], [52, 53, 2], [54, 50, 2], [56, 52, 1], [57, 53, 1], [58, 52, 2], [60, 50, 4]], ROOTS = [38, 36, 41, 38, 41, 36, 38, 38];
  MUSIC.verdict = (a, t, i) => {
    const b = a.mus, f = G.foes.find(q => q.saga === 'jailer'), hot = f ? f.phase >= 2 : false, shut = !!(f && f.bars), k = i % 64, s = i % 8, bar = k / 8 | 0, R = ROOTS[bar], dt = hot ? .252 : .312, two = (i / 64 | 0) % 2;
    const drum = (at, v, F = 72, d = .46) => { a.o({ at, f: F, f2: F * .42, d, v, bus: b, echo: .18 }); a.n({ at, type: 'lowpass', f: 480, d: .08, v: v * .4, bus: b }); };
    const gavel = (at, v) => { a.o({ at, f: 232, f2: 118, d: .1, v: v * .7, bus: b, echo: .45 }); a.n({ at, f: 1150, q: 1.5, d: .045, v, bus: b, echo: .4 }); };
    /* шаг: левой… правой */
    if (s === 0) drum(t, .78); if (s === 4) drum(t, .52, 88, .32); if (hot && (s === 3 || s === 7)) drum(t + dt * .5, .3, 104, .2);
    /* наковальня */
    if (s === 2 || s === 6) { for (const [m, v] of [[1, .05], [1.52, .034], [2.71, .016]]) a.o({ at: t, f: 1244 * m, d: .34 / m, v: v * (s === 2 ? 1 : .7), bus: b, echo: .3 }); a.n({ at: t, f: 3400, q: 4, d: .05, v: .1, bus: b }); }
    /* цепь волочится */
    if (s === 5 && bar % 2 || s === 1 && hot) for (let j = 0; j < 5; j++) a.n({ at: t + j * dt * .22, f: 2100 + 900 * hash2(i, j, 31), q: 7, d: .035, v: .05 + .02 * (j % 2), bus: b, echo: .2 });
    /* три стука перед новым кругом */
    if (bar % 4 === 3 && s >= 4 && s < 7) gavel(t, .3 + .05 * (s - 4));
    /* гул подземелья */
    if (s === 0) for (const d of [-6, 7]) { a.o({ at: t, w: 'sawtooth', f: M(R), det: d, d: dt * 8.5, a: dt * .6, v: .085, lp: hot ? 420 : 300, bus: b }); a.o({ at: t, w: 'sawtooth', f: M(R + 7), det: -d, d: dt * 8.5, a: dt * .8, v: .036, lp: 420, bus: b }); }
    if (hot) for (const h of [0, .5]) a.o({ at: t + h * dt, w: 'sawtooth', f: M(R + (h ? 12 : s % 4 === 3 ? 10 : 0)), d: dt * .42, v: .05, lp: 760, bus: b });
    /* напев: сперва одни басы, со второго круга — в квинту, во второй половине — хор */
    const q = DIES.find(e => e[0] === k); if (q) {
      const d = dt * q[2] * 1.04; for (const e of [-7, 6]) a.o({ at: t, w: 'sawtooth', f: M(q[1]), det: e, d, a: .05, v: .062, lp: 560, trem: 4, bus: b, echo: .45 }); a.o({ at: t, w: 'triangle', f: M(q[1] - 12), d, a: .03, v: .13, bus: b });
      if (two || hot) for (const e of [-9, 8]) a.o({ at: t, w: 'sawtooth', f: M(q[1] + 7), det: e, d, a: .09, v: .03, lp: 880, trem: 4.8, bus: b, echo: .55 });
      if (hot) { for (const e of [-8, 9]) a.o({ at: t, w: 'sawtooth', f: M(q[1] + 12), det: e, d, a: .08, v: .034, lp: 1100, trem: 5.2, bus: b, echo: .6 }); a.o({ at: t, w: 'triangle', f: M(q[1] + 19), d, a: .1, v: .026, bus: b, echo: .6 }); }
    }
    /* решётки опущены: над всем бьёт колокол */
    if (s === 0 && (shut || bar === 0)) for (const [m, v, d] of [[.5, .06, 3], [1, .07, 2.4], [1.19, .034, 1.8], [2.01, .03, 1.2], [2.76, .016, .8]]) a.o({ at: t, f: 293.7 * m, d, v, bus: b, echo: .6 });
    return dt;
  };
}
