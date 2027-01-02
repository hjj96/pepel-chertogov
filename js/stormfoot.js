'use strict';
/* Бой Хлоррити: таблица приёмов, седок и пеший бог.
   На земле он одного роста с рыцарем. Колет копьём в три шага, метёт древком по ногам и бьёт сверху, перелетает на копье через голову.
   Мечет копьё за спину рыцарю и зовёт гром по имени — сам летит к копью молнией: сруби копьё, и он придёт в себя лицом в туче.
   Считает: вспышка, «Раз… два… гром!» — гром идёт по всей туче, и каждый раз счёт короче: гроза всё ближе. Зовёт брата и проносится на нём */
{
  const R = STORMY, { hot, env, gy, edge, roomy, plash, along, swim, surface, crossing, home, sideOf, discharge } = R, T = sagaLordArt.tools, { step, unit, D, orb, stroke, sparkle } = T, L = sagaLordArt.lords.thunder, MESH = LOOK.sgThunder.mesh, PI = Math.PI;
  const BOLT = { ...WEAPON.bolt, len: 73, hw: 4.7 }, K0 = { ...POSE_OF.storm }, kf = (n, rows) => sagaLordArt.keyframes(n, K0, rows), blend = (p, q, k) => { if (k > 0) for (const n in q) p[n] = lerp(p[n] ?? 0, q[n], k); };
  LOOK.sgThunder.squat = true; L.walk = true; TRAIL.storm = [[226, 244, 255], [92, 142, 206]];
  const STABS = { jab: 1, jab2: 1, jab3: 1, vault: 1 };
  /* держит длину копья: если рыцарь вплотную, на замахе отходит */
  const slip = want => (f, u, dt) => { const d = Math.abs(P.x - f.x); if (d < want && u < .86) f.x = northArenaX(f.x - f.face * Math.min(136 * dt, want - d), 14); };
  /* копьё бывает брошено: рука пуста, пока не вернулось */
  const tool0 = MESH.tool; MESH.tool = (c, ...a) => { if (c.p.empty) return; tool0(c, ...a); };

  /* ---------- движения пешего ---------- */
  const STAND = { hx: -1, hy: 2.6, ln: 6, ax: 2, ay: 6, wa: -24, two: 1, tw: -.3, nod: -3, f1x: 8, f2x: -7 };
  const J1 = { hx: 9, hy: 4.4, ln: 13, ax: 17, ay: 4, wa: 1, two: .7, tw: 1, f1x: 18, f2x: -8, f2p: -.7, nod: -6 }, J2 = { hx: 12, hy: 5, ln: 15, ax: 18, ay: 2, wa: -3, two: .6, tw: 1, f1x: 22, f2x: -4, f2p: -.7, nod: -7 }, J3 = { hx: 16, hy: 7.5, ln: 20, ax: 20, ay: 3, wa: 3, two: 0, tw: 1.1, bx: -12, by: 2, f1x: 27, f2x: -12, f2p: -.9, nod: -11 };
  kf('stJabA', [[0, STAND], [.2, { ...STAND, hx: -3, hy: 3, ax: -4, ay: 5, wa: -10, tw: -.5 }], [.42, { hx: -6, hy: 5.5, ln: 9, ax: -11, ay: 5, wa: -3, two: 1, tw: -.9, f1x: 8, f2x: -10, nod: -6 }], [.52, J1, stab], [.72, { ...J1, ax: 15, hx: 8 }], [1.05, STAND]]);
  kf('stJabB', [[0, J1], [.16, { hx: 2, hy: 4, ln: 8, ax: -6, ay: 3, wa: -6, two: 1, tw: -.6, f1x: 16, f2x: -2, nod: -5 }], [.25, J2, stab], [.44, { ...J2, ax: 16 }], [.8, STAND]]);
  kf('stJabC', [[0, J2], [.26, { hx: -3, hy: 6, ln: 4, ax: -13, ay: 4, wa: -4, two: 1, tw: -1, f1x: 10, f2x: -10, nod: -2 }], [.37, J3, stab], [.66, { ...J3, hx: 15, hy: 8, ax: 18, wa: 6 }], [1.15, STAND]]);
  const DUCK = { hx: -4, hy: 8, ln: 17, ax: -11, ay: 9, wa: 172, two: .5, tw: -1, f1x: 12, f2x: -12, nod: -12 }, LOW = { hx: 5, hy: 9, ln: 19, ax: 14, ay: 11, wa: 9, two: .4, tw: 1, f1x: 14, f2x: -12, f2p: -.5, nod: -10 };
  kf('stReap', [[0, STAND], [.24, { hx: -3, hy: 5, ln: 8, ax: -6, ay: 2, wa: -60, two: .8, tw: -.7, f1x: 9, f2x: -9, nod: -6 }], [.46, DUCK], [.52, { ...DUCK, ax: 2, wa: 92, tw: 0 }], [.58, LOW], [.74, { ...LOW, wa: -18, ax: 16 }], [1.1, STAND]]);
  const OVER = { hx: -3, hy: 0, ln: -9, ax: -8, ay: -14, wa: -158, two: 1, tw: -.6, f1x: 8, f2x: -8, nod: -8 }, DOWN = { hx: 10, hy: 8, ln: 21, ax: 18, ay: 8, wa: 13, two: 1, tw: .9, f1x: 16, f2x: -8, f2p: -.6, nod: 6 };
  kf('stSlam', [[0, STAND], [.26, { ...OVER, wa: -128, ay: -10 }], [.46, OVER], [.56, DOWN, whip], [.86, { ...DOWN, hy: 8.4 }], [1.35, STAND]]);
  kf('stVault', [[0, STAND], [.24, { hx: 2, hy: 5, ln: 12, ax: 15, ay: 1, wa: 52, two: 1, f1x: 12, f2x: -5, nod: -4 }], [.4, { hx: 4, hy: 7.4, ln: 17, ax: 15, ay: 0, wa: 58, two: 1, f1x: 12, f2x: -4, nod: -8 }], [.6, { hx: 0, hy: -2, ln: 10, ax: 12, ay: 6, wa: 70, two: 1, f1x: -2, f1y: -4, f2x: 6, f2y: -7 }], [1.02, { hx: 0, hy: -1, ln: 16, ax: 2, ay: 8, wa: 120, two: 1, f1x: 4, f1y: -3, f2x: -3, f2y: -5 }], [1.12, { hx: -2, hy: 8, ln: 12, ax: -12, ay: 8, wa: 178, two: .7, tw: -1, f1x: 13, f2x: -10, nod: 4 }], [1.2, { hx: -8, hy: 7, ln: -2, ax: -20, ay: 6, wa: 180, two: .2, tw: -1.1, bx: 8, by: 6, f1x: 12, f2x: -14, nod: 10 }], [1.45, { hx: -7, hy: 7, ln: 0, ax: -18, ay: 6, wa: 178, two: .2, tw: -1, f1x: 12, f2x: -14, nod: 8 }], [1.85, STAND]]);
  kf('stVaultB', [[0, { hx: 7, hy: 7, ln: 2, ax: 19, ay: 6, wa: 2, two: 0, tw: 1, bx: -8, by: 6, f1x: 15, f2x: -12, nod: -4 }], [.16, { hx: 4, hy: 6, ln: 4, ax: 13, ay: 6, wa: -4, two: .6, tw: .5, f1x: 13, f2x: -10, nod: -4 }], [.5, STAND]]);
  const AIM = { hx: -6, hy: 4, ln: -9, ax: -13, ay: -9, wa: -4, tw: -1.1, bx: 17, by: -3, op2: 1, f1x: 10, f2x: -10, nod: -2 }, CAST = { hx: 8, hy: 3, ln: 17, ax: 17, ay: -4, wa: 14, tw: 1, bx: -9, by: 6, f1x: 15, f2x: -8, f2p: -.7, nod: -4 };
  kf('stThrow', [[0, STAND], [.3, { ...AIM, ax: -8, ay: -7, wa: -14, ln: -5 }], [.54, AIM], [.63, CAST, whip], [1.05, { hx: 4, hy: 4, ln: 8, ax: 14, ay: -2, wa: 0, tw: .6, bx: 15, by: 0, op2: .9, f1x: 12, f2x: -8, nod: -4 }], [1.5, STAND]]);
  const PLANT = { hx: 1, hy: 3, ln: 4, ax: 12, ay: 4, wa: -89, tw: .1, bx: 13, by: -10, op2: .6, f1x: 8, f2x: -7, nod: -6 };
  kf('stTally', [[0, STAND], [.36, { hx: -1, hy: -.6, ln: -6, ax: 11, ay: -9, wa: -89, bx: -8, by: 2, nod: -16, f1x: 6, f2x: -5 }], [.52, { ...PLANT, hy: 5, ln: 8 }], [.7, PLANT], [1.4, PLANT], [1.9, STAND]]);
  kf('stHail', [[0, STAND], [.34, { hx: -1, hy: .6, ln: -7, ax: 9, ay: 3, wa: -82, bx: 7, by: -14, op2: 1, nod: -20, jaw: .2, f1x: 6, f2x: -5 }], [.5, { hx: -1, hy: -.4, ln: -10, ax: 9, ay: 2, wa: -86, bx: 8, by: -17, op2: 1, nod: -26, jaw: .9, f1x: 6, f2x: -5 }], [1.3, { hx: -1, hy: 1, ln: -6, ax: 9, ay: 3, wa: -84, bx: 8, by: -15, op2: 1, nod: -20, jaw: .5, f1x: 6, f2x: -5 }], [1.7, STAND]]);
  const FALL = { hx: 0, hy: -1, ln: 22, ax: 9, ay: 3, wa: 78, two: 1, f1x: -7, f1y: -7, f1p: -.6, f2x: -1, f2y: -12, f2p: -.8, nod: -8 }, STUCK = { hx: 3, hy: 9.4, ln: 23, ax: 13, ay: 4, wa: 74, two: 1, f1x: 12, f2x: -9, f2p: -.5, nod: 10 };
  kf('stRide', [[0, {}], [1, {}], [2, {}]]);
  duelClips('thunder', { jab: ['stJabA', .42, .52, .72], jab2: ['stJabB', .16, .25, .44], jab3: ['stJabC', .26, .37, .66], reap: ['stReap', .46, .58, .74], slam: ['stSlam', .46, .56, .86], vault: ['stVault', .4, 1.2, 1.45, { flow: 1 }], name: ['stThrow', .54, .63, 1.05], tally: ['stTally', .52, .7, 1.4], brother: ['stHail', .5, .7, 1.3], ...Object.fromEntries(['fang', 'snap', 'chew', 'plough', 'tail', 'dive', 'bolt', 'soar', 'coil'].map(k => [k, ['stRide', 1, 1.2, 1.5]])) });

  /* ---------- копьё, которое летит, торчит и зовёт ---------- */
  const shaft = a => { const k = rn((((a * 57.2958) % 360) + 360) % 360 / 6) % 60; return made('hlSpear' + k, () => {
    const b = new Buf(150, 150), A = k * 6 * RAD, c = Math.cos(A), s = Math.sin(A), P = (u, v) => [75 + c * u - s * v, 75 + s * u + c * v], bar = (u0, u1, w, col) => { const [x0, y0] = P(u0, 0), [x1, y1] = P(u1, 0); b.capsule(x0, y0, w, x1, y1, w, hex(col)); }, W = ['#3c2119', '#834429', '#b97543'];
    bar(-62, 30, 1.5, W[0]); bar(-62, 30, .9, W[1]); for (const u of [-58, -50, -12, 2, 16, 26]) bar(u, u + 1.2, 1.9, '#bf8040'); bar(28, 36, 2.1, '#5d7389');
    for (const d of [-1, 1]) { b.poly([...P(32, 0), ...P(36, 5.6 * d), ...P(36, 2.4 * d), ...P(43, 3.9 * d), ...P(42, 1.2 * d), ...P(52, 0)], hex(d * c < 0 ? '#eab959' : '#86502e')); } bar(34, 49, .6, '#e4f8ff'); b.outline(SWINK); return b.canvas(); }); };
  /* y — высота над тучей. Летит за спину рыцарю и встаёт в тучу наискось */
  function javelin(f, x0, y0, x1) {
    const d = Math.sign(x1 - x0) || 1, L0 = Math.abs(x1 - x0), v = 660, T0 = L0 / v, at = u => [lerp(x0, x1 - d * 8, u), lerp(y0, 20, u) + Math.sin(u * PI) * 7];
    return duelPut({ tag: 'spear', x: x0, tx: x1, d, a: 0, stuck: false, cuts: 0, sore: 0,
      step(q, dt) {
        q.sore = Math.max(0, q.sore - dt * 5); if (f.dead) return q.t > .1; const u = Math.min(1, q.t / T0);
        if (!q.stuck) { const [x, y] = at(u), px = q.x; q.x = x; q.y = y; q.a = Math.atan2(-(at(Math.min(1, u + .03))[1] - y), d * L0 * .03); if (!q.hit && (P.x - px) * d > -4 && (P.x - x) * d < 8 && duelIn(P.x, 20, y - 7, y + 7)) { const r = duelBurn(f, 'storm', { x: P.x - d * 12, dmg: 16, stam: 22, push: 60, unblock: false, parry: true }); if (r !== 'none') q.hit = true; } if (u >= 1) { q.stuck = true; q.t1 = q.t; q.x = x1; snd('thunk', x1, 1); plash(x1, .7, 0, true); shake(1.4); } }
        return q.off > (q.felled ? .3 : .03) || q.off >= 0 && (q.off += dt, false);
      },
      box: () => [x1 - d * 8, 12, -2, 46], cut(q) { if (!q.stuck || q.felled || q.off >= 0) return false; q.felled = true; q.sore = 1; snd('parry', x1, .8); FX.sparks(x1, gy(x1) - 20, -d, 14); FX.text(x1, gy(x1) - 62, 'Копьё выбито!', C.gold[2]); return true; },
      front(q, X, Y) {
        const a = q.felled ? lerp(d > 0 ? .95 : PI - .95, d > 0 ? .06 : PI - .06, easeOut(unit((q.fa = (q.fa || 0) + .04)))) : q.stuck ? (d > 0 ? .95 : PI - .95) + Math.sin((q.t - q.t1) * 60) * .1 * Math.exp(-(q.t - q.t1) * 7) : q.a, c = shaft(a), h = q.stuck ? q.felled ? 4 : 30 : q.y, x = q.stuck ? x1 - d * (q.felled ? 20 : 17) : q.x; g.globalAlpha = q.off >= 0 ? q.felled ? Math.max(0, 1 - q.off / .3) : 0 : 1;
        if (q.stuck && !q.felled) { g.save(); g.beginPath(); g.rect(X(x) - 90, -400, 180, Y(gy(x1)) + 404); g.clip(); g.drawImage(c, X(x) - 75, Y(gy(x1) - h) - 75); g.restore(); } else g.drawImage(c, X(x) - 75, Y(gy(x1) - h) - 75); g.globalAlpha = 1;
        if (!q.stuck && !G.calm) discharge([X(x) - d * 60, Y(-h)], [X(x) + d * 46, Y(-h)], q.t, 9);
        if (q.live > 0 && !q.felled) { const r = sagaLordArt.rig(f), A = [X(f.x) + f.face * 12, Y(gy(f.x) - 24)], B = [X(x1 - d * 14), Y(gy(x1) - 26)]; g.globalAlpha = .35 + .65 * q.live; if (!G.calm) { discharge(A, B, q.t, 16); if (q.live > .5) discharge(A, B, q.t + 3.1, 13); } else northLine(...A, ...B, '#8fd0ff'); g.globalAlpha = 1; orb(...B, 20 + 8 * q.live, '#8fd0ff', .5 * q.live); } },
      glow(q, SX, SY) { glowAt(g, SX(q.stuck ? x1 : q.x), SY(gy(x1) - (q.stuck ? 24 : q.y)), 34, '130,190,255', q.felled ? .1 : .35 + .4 * (q.live || 0)); } });
  }
  /* стал молнией: след от места до копья держится миг */
  const streak = (x0, x1) => duelPut({ tag: 'streak', x: (x0 + x1) / 2, step: q => q.t > .3, front(q, X, Y) { const a = 1 - q.t / .3, n = Math.ceil(Math.abs(x1 - x0) / 15), S = q.t * 30 | 0; for (const [w, c, k] of [[7, '#406fde', .4], [3, '#8fd0ff', .9], [1, '#ffffff', 1]]) { g.globalAlpha = a * k; let px = X(x0), py = Y(-24); for (let i = 1; i <= n; i++) { const x = X(lerp(x0, x1, i / n)), y = Y(-24 + (i < n ? (hash2(i, S, 5) - .5) * 26 : 0)); northLine(px, py - (w >> 1), x, y - (w >> 1), c, w); px = x; py = y; } } g.globalAlpha = 1; }, glow(q, SX, SY) { for (let i = 0; i < 5; i++) glowAt(g, SX(lerp(x0, x1, i / 4)), SY(-24), 46, '150,205,255', .6 * (1 - q.t / .3)); } });

  /* ---------- «Раз… два… гром!» ---------- */
  const COUNT = ['РАЗ', 'ДВА', 'ТРИ'], BEAT = .44;
  /* счёт вырезан рунами над остриём: его видно, даже если глядеть только под ноги */
  const call = (s, X, Y, age, last) => { const k = age < .08 ? 4 - age * 50 : 0, a = Math.min(1, age / .03) * (1 - step(.3, .43, age)); if (a <= 0) return; const c = made('hlWord' + s, () => runeSprite(s, 2, 2, last ? '#fff8df #ffe9a8 #e0b04a #9a5f24' : '#f4fbff #b9dcf6 #6f9fd0 #3c5f92')), x = rn(X - c.width / 2), y = rn(Y - c.height - k); g.globalAlpha = a; g.drawImage(c, x, y); g.globalAlpha = 1; };
  /* гром идёт по всей туче: кто стоит на ней, того и бьёт */
  function boom(f, T) {
    return duelPut({ tag: 'boom', x: f.x, T,
      step(q, dt) { if (f.dead || f.state === 'stun' || f.state === 'kneel' || f.state === 'change') { if (!q.rung) return true; } if (!q.rung && q.t >= T) { q.rung = q.t; snd('thunder', f.x, 1); snd('slam', f.x, .7); shake(4); kick(0, 5); G.glare = G.calm ? .05 : .14; for (let i = 0; i < (G.calm ? 10 : 26); i++) R.part_(rnd(ARENA.x0, ARENA.x1), Math.random() < .5 ? 1 : -1); if (gy(P.x) - P.y < 7) duelBurn(f, 'storm', { x: f.x, dmg: 23, stam: 30, push: 40, unblock: true, low: true }); } return q.rung && q.t - q.rung > .5; },
      threat: q => !q.rung && T - q.t < .15 ? { key: 'b', how: 'jump' } : null,
      front(q, X, Y) {
        const k = Math.floor(q.t / BEAT) - 1, top = Y(gy(f.x)) - 103; if (!f.dead && (f.state === 'tally' || q.rung)) { const x = clamp(X(f.x + f.face * 14), 36, V.w - 36); if (q.rung) call('ГРОМ', x, top, q.t - q.rung, true); else if (k >= 0 && COUNT[k]) call(COUNT[k], x, top, q.t - BEAT * (k + 1)); }
        const B = puffs(R.MIST), y = Y(0); if (!q.rung) { const u = unit(1 - (T - q.t) / BEAT); if (u > 0) { g.globalAlpha = .25 + .5 * u; for (let x = Math.max(ARENA.x0, V.ex); x < Math.min(ARENA.x1, V.ex + V.w); x += 13) { const h = hash2(x | 0, q.t * 14 | 0, 3); if (h < u * .8) northPixel(X(x), y - 2 - rn(h * 3), 5, 1, h < .3 ? '#e4f8ff' : '#6fa9ea'); } g.globalAlpha = 1; } return; }
        const a = q.t - q.rung, u = a / .5; for (let x = Math.floor(Math.max(ARENA.x0, V.ex - 20) / 17) * 17; x < Math.min(ARENA.x1, V.ex + V.w + 20); x += 17) { const d = Math.abs(x - f.x) / 1500, k = clamp((a - d) / .34, 0, 1); if (k <= 0 || k >= 1) continue; const h = Math.sin(k * PI) * (13 + 8 * hash2(x, 5, 1)); puffAt(B, X(x), y + 2 - h, 3.4 + 1.6 * k, .74 * (1 - k * .5), (x / 17 | 0) % 3); if (!G.calm && k < .6 && (x / 17 | 0) % 2) { g.globalAlpha = .9 * (1 - k); discharge([X(x - 8), y - 2 - h], [X(x + 10), y - 3 - h], q.t + x, 6); g.globalAlpha = 1; } } g.globalAlpha = 1; },
      glow(q, SX, SY) { const u = q.rung ? 1 - unit((q.t - q.rung) / .3) : .3 * unit(1 - (T - q.t) / BEAT); if (u > .02) for (let x = Math.max(ARENA.x0, V.ex); x < Math.min(ARENA.x1, V.ex + V.w); x += 60) glowAt(g, SX(x), SY(0), 52, '140,198,255', .5 * u); } });
  }

  /* ---------- приёмы ---------- */
  const near = (a, b) => (f, d) => d > a && d < b, cold = { cold: true, fixed: true, mute: true, dim: true }, tipOf = f => { const r = sagaLordArt.rig(f); return r?.tip ? [f.x + f.face * r.tip[0], f.y + r.tip[1]] : [f.x + f.face * 30, f.y - 30]; };
  const weak = (f, k) => f.hp < f.hpMax * k;
  function hurl(f) { const q = R.saddle(f), x = q ? q[0] + f.face * 26 : f.x, y = gy(f.x) - (q ? q[1] + 34 : 60); northAtP(f, 'storm', 330, rn(20 * DUEL.thunder.power), 0, { x, y, fromX: x, fromY: y }); FX.ring(x, y, 18, '#a2f9ff', .23); lamp(x, y, 70, '#82c4ff', .5); snd('thunder', x, .5); snd('whirlS', x, .7); f.emptyT = .42; }
  const hoverUp = (f, part, u, dt) => R.hover(f, dt, { h: R.nest().h + 16 * (part === 'wind' ? step(0, .5, u) : 1 - step(.5, 1, u) * (part === 'recover')), still: true, jaw: part === 'attack' ? .6 : .2, hd: .34, pupil: .2 });
  /* отбитая молния находит бога и в дальних облаках: сбивает его оттуда вместе со змеем */
  function chase(f) {
    const w = f.serpent, up = f.state === 'soar' && ['down', 'far', 'edge'].includes(f.dive?.s); for (const b of northR().bolts) if (b.friend && b.kind === 'storm' && !b.dead && (b.target === f || b.target?.sky === f)) {
      b.age = Math.min(b.age, 1); if (!up) { if (b.target.sky) b.target = f; continue; } const q = f.dive; q.n = 3; if (q.s === 'far') q.t = Math.min(q.t, 2.8); /* ряд разомкнут: новых молний не зовёт */ if (!b.target.sky) b.target = { sky: f, x: clamp(b.x + (roomy(b.x, 1, 90) ? 70 : -70), ARENA.x0, ARENA.x1), y: -184, mid: 0, dead: false };
      if (Math.hypot(b.x - b.target.x, b.y - b.target.y) > 14) continue; b.dead = true; FX.ring(b.x, b.y, 46, NORTH_COL.storm, .26); snd('hitBig'); northR().sheet = .3;
      const d = R.crash(f), room = f.phase < 2 ? Math.max(1, (f.hp - f.hpMax * .5 - 2) / 1.35) : 1e6; f.fellDown = true; /* перелом ждёт земли */ northWound(f, Math.min(b.dmg, room), { poise: 61, w: 1.6, heavy: true, dir: d }); if (ELC.storm) soakEl(f, 'storm', .74); if (!f.dead && !hot(f)) f.reboundUntil = G.ft + .52;
    }
  }
  DUEL.thunder = {
    music: 'tempest', kind: 'storm', power: .9, sting: 1.08, regen: 8, quick: .92, haste: 1.18, mute: false, breath: ['#8fa9c0', '#b9d0de', '#e2f1f6'], surge: [[2, 3], [3, 4]], puff: [1.05, 1], gap: [.34, .2], sip: [.75, .85], keep: [[60, 180], [66, 118]],
    spark: f => hot(f) ? tipOf(f) : R.FANG(f), muzzle: f => !hot(f) && f.serpent?.mouth ? [f.serpent.mouth[0], gy(f.x) - f.serpent.mouth[1]] : null,
    moves: {
      /* клык: отвёл голову, раскрыл пасть, сомкнул. До трёх раз подряд, потом голова лежит у ног */
      fang: { ...cold, dim: false, near: [0, 260], w: 1.5, wind: .74, act: .42, cool: f => .84, dmg: 23, stam: 34, push: 130, top: 62, lo: -12, hi: 31, hits: [{ at: .42, win: .055 }], rein: (f, p, u, dt) => R.bite(f, p, u, dt, { back: 34, up: 26, tilt: .1, arc: 10 }), start(f) { snd('growlB', f.x, .6); }, go(f) { snd('swing2', f.x, .9); f.lunge = null; }, after(f, i, r) { R.snapFx(f, r); }, next: [['snap', .62, near(0, 120), .36], ['plough', .3, (f, d) => d < 130, .5]] },
      snap: { ...cold, dim: false, link: true, near: [0, 140], wind: .36, act: .34, cool: .8, warn: .2, dmg: 18, stam: 28, push: 90, top: 60, lo: -12, hi: 31, hits: [{ at: .42, win: .055 }], rein: (f, p, u, dt) => R.bite(f, p, u, dt, { low: true, back: 42, up: 16, tilt: -.5, arc: -4, lock: .66 }), go(f) { snd('swing', f.x, .9); f.lunge = null; }, after(f, i, r) { R.snapFx(f, r); }, next: [['chew', .55, near(0, 120), .5]] },
      chew: { ...cold, dim: false, link: true, near: [0, 150], wind: .5, act: .4, cool: 1.02, warn: .26, hang: [.72, .5, .14, .34], dmg: 25, stam: 38, push: 150, top: 64, lo: -12, hi: 31, hits: [{ at: .42, win: .055 }], rein: (f, p, u, dt) => R.bite(f, p, u, dt, { low: true, back: 50, up: V.w > 350 ? 27 : 44, tilt: .2, arc: 8, hd: -.24 }), go(f) { snd('roarS', f.x, .6); f.lunge = null; }, after(f, i, r) { R.snapFx(f, r); } },
      /* борозда низом: перепрыгнуть */
      plough: { ...cold, dim: false, near: [0, 240], w: .8, cd: 5, when: f => roomy(P.x, f.serpent.dir, 60), wind: .78, act: .6, cool: .92, unblock: true, low: true, dmg: 21, stam: 30, push: 130, top: 26, lo: -30, hi: 34, hits: [{ at: .06, win: .5 }], spark: f => [f.serpent.x + f.serpent.dir * 50, gy(f.x) - 12], rein: R.plough, go(f) { f.lunge = null; } },
      /* хвост из тучи за спиной */
      tail: { ...cold, near: [0, 300], w: f => f.lashes?.some(q => !q.gone) ? 0 : 1.15, cd: 5.5, wind: .5, act: .5, cool: .1, hits: [{ at: .1, free: true }], start(f) { snd('growl', f.x, .6); }, rein: (f, p, u, dt) => R.hover(f, dt, { still: true, h: R.nest().h + 10, hd: .5, jaw: .3, lx: -.4 }), on(f) { const s = f.serpent.dir, x = P.x + s * 52, ok = roomy(P.x, s, 64), a = ok ? x : P.x - s * 60, q = R.tail(f, edge(a, 14), ok ? -s : s, .78); f.lashes = [q]; if (weak(f, .8)) later(.74, () => { if (!f.dead && !hot(f) && G.inBoss && P.state !== 'die') { const d = Math.random() < .5 ? 1 : -1; f.lashes.push(R.tail(f, edge(P.x + d * 46, 14), -d, .66)); } }); } },
      /* нырок: гребень кружит, туча вздувается — бросок вверх */
      dive: { ...cold, near: [0, 400], w: f => f.duelT > 7 ? 1.3 : .2, cd: 13, wind: .5, act: .1, cool: .1, hits: [{ at: .5, free: true }], rein: (f, p, u, dt) => R.hover(f, dt, { still: true, h: R.nest().h + 24 * step(0, .8, u), hd: lerp(.3, -.3, step(0, .5, u)) + .9 * step(.6, 1, u), jaw: .5 * step(.2, .6, u), e: 12 }), start(f) { snd('roar', f.x, .5); }, on(f) { f.dive = { s: 'down', t: 0, T: 1.35, a: 0, n: weak(f, .74) ? 2 : 1 }; R.plunge(f, 440); f.begin('deep', 99); } },
      /* копьё с седла: отбей его */
      bolt: { ...cold, dim: false, near: [30, 420], w: (f, d) => d > 120 ? 1.5 : .9, cd: 3.4, wind: .72, act: .62, cool: .2, warn: .32, spark: tipOf, hits: [{ at: .14, free: true }, { at: .7, free: true }], rein: hoverUp, start(f) { f.pair = weak(f, .82); }, on(f, i) { if (!i || f.pair) hurl(f); } },
      /* к дальним облакам: три молнии, потом из-за края */
      soar: { ...cold, near: [0, 400], w: f => f.duelT > 12 ? 1.6 : 0, cd: 21, wind: .6, act: .1, cool: .1, hits: [{ at: .5, free: true }], rein: (f, p, u, dt) => R.hover(f, dt, { still: true, h: R.nest().h + 20, hd: -.3, jaw: .7 * env(u, .1, .4, .7, 1), e: 10 }), start(f) { lordSpeak(f, 'fly'); snd('growlB', f.x, .8); }, on(f) { f.dive = { s: 'down', t: 0, n: 0 }; R.plunge(f, 470); f.begin('soar', 99); } },
      /* кольцо: уходит под тучу и встаёт обручем над рыцарем */
      coil: { ...cold, near: [0, 400], w: f => weak(f, .84) ? 2.2 : 0, cd: 24, when: () => P.x > ARENA.x0 + R.hoopR() + 24 && P.x < ARENA.x1 - R.hoopR() - 24, wind: .58, act: .1, cool: .1, hits: [{ at: .5, free: true }], rein: (f, p, u, dt) => R.hover(f, dt, { still: true, h: R.nest().h + 24 * step(0, .7, u), hd: lerp(.5, -.3, step(0, .5, u)) + .8 * step(.6, 1, u), jaw: .2, e: 10 }), start(f) { lordSpeak(f, 'ring'); }, on(f) { const r = R.hoopR(), cx = edge(P.x + clamp(P.vx * .3, -26, 26), r + 18), a = -f.serpent.dir, d = roomy(cx, a, r + 84) ? a : -a; f.dive = { s: 'down', t: 0, hoop: R.hoop(f, cx, d) }; R.plunge(f, 520); f.begin('hold', 99); } },

      /* ---- пеший ---- */
      jab: { hot: true, near: [20, 158], w: 1.5, wind: .5, act: .34, cool: .36, lo: 6, hi: 106, dmg: 18, stam: 30, push: 90, dash: [[.02, .3, 44]], gap: 88, winding: slip(112), hits: [{ at: .29, win: .06 }], next: [['jab2', .85, near(0, 150)]] },
      jab2: { link: true, near: [0, 160], wind: .24, act: .3, cool: .4, warn: .16, lo: 6, hi: 111, dmg: 16, stam: 26, push: 80, dash: [[.02, .3, 46]], gap: 92, winding: slip(114), hits: [{ at: .3, win: .06 }], next: [['jab3', .7, near(0, 190)], ['reap', .4, near(0, 110), .4]] },
      jab3: { link: true, near: [0, 210], wind: .4, act: .42, cool: .78, warn: .22, hang: [.66, .45, .12, .3], lo: 6, hi: 117, dmg: 25, stam: 40, push: 160, dash: [[.02, .28, 92]], gap: 96, winding: slip(132), hits: [{ at: .28, win: .08 }] },
      reap: { hot: true, near: [0, 124], w: 1.1, wind: .52, act: .42, cool: .3, low: true, lo: -30, hi: 101, top: 18, dmg: 17, stam: 26, push: 70, dash: [[.05, .3, 30]], gap: 82, winding: slip(96), hits: [{ at: .3, win: .09 }], next: [['slam', .9, near(0, 170), .42]] },
      slam: { hot: true, near: [30, 146], w: .6, wind: .62, act: .46, cool: .74, warn: .26, heavy: true, lo: -4, hi: 111, dmg: 26, stam: 46, push: 130, dash: [[.02, .28, 40]], gap: 90, winding: slip(108), hits: [{ at: .29, win: .06 }], on(f) { const x = f.x + f.face * 104; snd('slam', x, .9); shake(2.6); plash(x, .8, f.face * .5, true); runner(f, x, f.face); if (weak(f, .3)) runner(f, x, -f.face); } },
      vault: { hot: true, near: [40, 150], w: 1, cd: 6, when: f => roomy(P.x, f.face, 92), wind: .44, act: .96, cool: .52, mute: true, through: true, leap: [.1, .66, 82, -84], lo: -6, hi: 98, dmg: 22, stam: 34, push: 130, warn: .24, hits: [{ at: .79, win: .07, side: -1 }], go(f) { snd('creak', f.x, .8); snd('swing2', f.x, .8); f.soft0 = false; }, move(f, u) { f.airy = u > .1 && u < .66; if (u > .66 && !f.soft0) { f.soft0 = true; snd('land' in SFX ? 'land' : 'thunk', f.x, .8); plash(f.x, .5, 0, true); } if (u > .68 && u < .75) { const back = -f.toP(); f.face = back; } }, done(f) { f.airy = false; f.face = -f.face; } },
      /* зовёт гром по имени: копьё за спину рыцарю — и сам к нему молнией */
      name: { hot: true, near: [44, 320], w: f => f.duelT > 2 ? 1.5 : .6, cd: 8, when: f => roomy(P.x, f.toP(), 70), wind: .66, act: .36, cool: .1, warn: .3, mute: true, hits: [{ at: .3, free: true }], start(f) { lordSpeak(f, 'name'); }, on(f) { const r = sagaLordArt.rig(f), x = edge(P.x + f.face * rnd(92, 116), 12), y = 42; f.spear = javelin(f, f.x + f.face * 22, y, x); snd('whirlS', f.x, 1); f.callsN ??= 0; f.begin('call', .2 + Math.abs(x - f.x) / 660 + (weak(f, .28) ? .36 : .46)); } },
      /* счёт */
      tally: { hot: true, near: [0, 400], w: f => f.duelT - (f.footAt || 0) > 5 ? 1.7 : 0, cd: 17, wind: .74, act: .1, cool: .1, dim: true, mute: true, hits: [{ at: .5, free: true }], start(f) { lordSpeak(f, 'count'); f.songHp = f.hp; }, on(f) { f.count = { n: [2, 1, 0], i: 0, t: 0, k: -1 }; f.begin('tally', 99); } },
      /* брат подхватывает его на бегу */
      brother: { hot: true, near: [0, 400], w: f => weak(f, .4) ? 2.4 : 0, cd: 19, wind: .72, act: .1, cool: .1, dim: true, mute: true, hits: [{ at: .5, free: true }], start(f) { lordSpeak(f, 'tide'); snd('skyHorn', f.x, .7); }, on(f) { gallop(f); } },
    },
    far: (f, d) => hot(f) ? d > 190 ? 'name' : 'jab' : 'bolt',
    thirst: (f, d) => hot(f) ? d < 150 ? ['jab', .3] : ['name', .42] : d < 200 ? ['fang', .42] : ['bolt', .44],
    hush: f => !hot(f) && f.serpent.mix < .7, moored: f => !hot(f),
    lead: f => hot(f) ? null : (DUEL.thunder.moves[f.action]?.spark || R.FANG)(f),
    soft: f => (f.touched?.k ?? 1) * (f.state === 'stun' ? 1.25 : f.state === 'tally' ? 1.1 : 1),
    immune: f => f.state === 'zip' && !f.bared || f.state === 'call' && f.t > f.dur - .02,
    foiled(f) { if (f.state === 'zip') { f.foil = true; return true; } return false; },
    tick(f, dt) {
      chase(f); northR().skyline?.step(dt); f.cryT = Math.max(0, (f.cryT || 0) - dt); f.emptyT = Math.max(0, (f.emptyT || 0) - dt); if (!f.serpent) return;
      if ((f.reboundUntil || 0) > (f.reb || 0)) { f.reb = f.reboundUntil; if (!f.dead && !['change', 'wake', 'kneel'].includes(f.state)) { lordSpeak(f, 'ground'); for (const q of northR().things) if (q.tag === 'hoop') q.end = true; snd('roar', f.x, .8); f.serpent.hit = 1; f.begin('stun', hot(f) ? 1.1 : f.fellDown ? 3.3 : 1.9); f.fellDown = false; } }
      if (!hot(f)) { f.airy = true; R.ride(f, dt); } else foot(f, dt);
    },
    states: {
      /* змей */
      bank(f, dt) { const h = f.serpent.h; if (f.dive.s === 'down') { if (along(f, dt)) { f.dive.s = 'up'; surface(f, sideOf(f), 520); } } else if (along(f, dt)) home(f, .14); crossing(f, h); },
      deep(f, dt) {
        const q = f.dive, w = f.serpent, h = w.h; q.t += dt;
        if (q.s === 'down') { if (along(f, dt)) { q.s = 'hunt'; q.t = 0; q.a = w.x > P.x ? 0 : PI; w.swim = 2; } }
        else if (q.s === 'hunt') { R.circle(f, dt, q); if (q.t >= q.T) { q.s = 'mark'; q.t = 0; q.x = edge(P.x + clamp(P.vx * .2, -26, 26), 30); R.swell(f, q.x, .58); } }
        else if (q.s === 'mark') { w.h = lerp(w.h, -96, 1 - Math.exp(-6 * dt)); if (q.t >= .58) { q.s = 'burst'; q.t = 0; R.launch(f, q.x); } }
        else if (q.s === 'burst') {
          const end = along(f, dt), up = w.v.h > 0, top = gy(P.x) - P.y; w.q.jaw = up && w.h < 120 ? .95 : .1; w.q.fr = 1;
          if (up && !q.hit && w.h > -30 && Math.abs(P.x - w.x) < 31 && top < w.h + 60) { const r = duelBurn(f, 'steel', { x: w.x - w.dir * 4, dmg: 31, stam: 46, push: 130, unblock: true, fell: true }); if (r !== 'none') q.hit = true; }
          if (!up && !q.fell && w.h < 30) { q.fell = true; snd('slam', w.x, .9); shake(3); plash(w.x + w.dir * 24, 1.3, w.dir * .5); if (Math.abs(P.x - w.x - w.dir * 20) < 34 && top < 40) duelBurn(f, 'steel', { x: w.x - w.dir * 10, dmg: 18, stam: 30, push: 130, unblock: true }); }
          if (end) { if (--q.n > 0) { q.s = 'mark'; q.t = 0; q.x = edge(P.x + clamp(P.vx * .24, -30, 30), 30); R.swell(f, q.x, .58); } else { q.s = 'up'; surface(f, sideOf(f)); } }
        } else if (along(f, dt)) home(f, .34);
        crossing(f, h);
      },
      soar(f, dt) {
        const q = f.dive, w = f.serpent, h = w.h; q.t += dt;
        if (q.s === 'down') { if (along(f, dt)) { q.s = 'far'; q.t = 0; q.d = roomy(P.x, 1, 330) ? roomy(P.x, -1, 330) && Math.random() < .5 ? -1 : 1 : -1; q.chain = {}; swim(f, [[w.x, w.h, 0, w.dir], [w.x + w.dir * 80, -150, 0, w.dir], [w.x + w.dir * 720, -160, 0, w.dir]], 480); } }
        else if (q.s === 'far') { if (f.way && along(f, dt)) { f.way = null; w.on = false; } if (q.t > .7 && !q.sky) { q.sky = true; R.skyline(f, q.d, 2.5); snd('growlB', P.x, .3); } const at = [1.15, 1.62, 2.09]; if (q.n < 3 && q.t > at[q.n]) { q.n++; f.cryT = .3; const x = edge(P.x + clamp(P.vx * .5, -44, 44), 12); northOmen('storm', x, .92, 19, { dmg: 23, src: f, chain: q.chain }); snd('glint', x, .7); northR().sheet = .16; } if (q.t > 3.2) { q.s = 'edge'; q.t = 0; verge(f, -q.d); } }
        else if (q.s === 'edge') { if (q.t > .66) { q.s = 'rush'; R.rush(f, -q.d); } }
        else if (q.s === 'rush') {
          const end = along(f, dt); w.q.jaw = .55; w.q.fr = .2; w.to('roll', 0, 6, dt, w.q); const x = w.x + w.dir * 40; if (!q.hit && (P.x - x) * w.dir < 12 && (P.x - w.x) * w.dir > -16 && gy(P.x) - P.y < 46) { const r = duelBurn(f, 'steel', { x: w.x, dmg: 30, stam: 44, push: 190, unblock: true, fell: true }); if (r !== 'none') q.hit = true; } if (Math.random() < dt * 50) R.part_(x, w.dir);
          if (end) { q.s = 'up'; surface(f, sideOf(f), 560); }
        } else if (along(f, dt)) home(f, .3);
        crossing(f, h);
      },
      /* обруч: нырнул, вырвался по одну сторону, перелетел над головой, ушёл в тучу по другую и глядит снаружи */
      hold(f, dt) {
        const q = f.dive, w = f.serpent, h = w.h, o = q.hoop, d = o.d, r = R.hoopR(), top = gy(P.x) - P.y; q.t += dt;
        if (q.s === 'down') { if (along(f, dt)) { q.s = 'under'; q.t = 0; w.shape(true); } }
        else if (q.s === 'under') { w.h = Math.min(w.h, -110); if (q.t > .2) { q.s = 'rise'; q.t = 0; R.hoopWay(f, o.x, d); snd('roar', o.x - d * r, .9); } }
        else if (q.s === 'rise') {
          const e = f.way, end = along(f, dt), hit = (x, k) => { if (Math.abs(P.x - x) < 27 && top < 70) duelBurn(f, 'steel', { x: x - k * 4, dmg: 24, stam: 34, push: 120, unblock: true }); }; w.q.jaw = e.s < e.out ? .5 : .12; w.q.fr = 1;
          if (!o.legs[0] && e.s > e.in) { o.legs[0] = 1; snd('swift', o.x, 1); shake(2); hit(o.x - d * r, d); } if (!o.legs[1] && e.s > e.out - 26) { o.legs[1] = 1; snd('slam', o.x + d * r, .9); shake(3); hit(o.x + d * r, -d); if (Math.abs(P.x - o.x) < r - 8) o.shut = true; else o.end = o.miss = true; }
          if (end) { q.s = 'grip'; f.way = null; }
        } else w.ease({ hd: .4 + .05 * Math.sin(f.t * 1.9), roll: .1 * Math.sin(f.t * 1.5), yaw: .5, jaw: .12 + .1 * Math.sin(f.t * 2.4) + .3 * o.heat, fr: .7 + .3 * o.heat, pupil: .2, lx: .5, ly: .5 }, 6, dt);
        crossing(f, h);
        if (o.shut && o.grip <= 0) { o.end = true; o.shut = false; lordSpeak(f, 'free'); snd('roar', f.x, 1); FX.text(o.x, gy(o.x) - 92, 'Кольцо прорублено!', C.gold[2]); w.hit = .7; f.begin('stun', 2.3); }
        else if (o.shut && o.age >= o.T) { o.end = true; o.shut = false; R.smite(f, o.x); home(f, .7); } else if (o.miss && q.s === 'grip' && q.t > 1.5) home(f, .4);
      },
      /* оглушён: голова на туче. Пеший — лицом вниз */
      stun(f, dt) { if (hot(f)) { f.y = gy(f.x); f.lift = 0; } if (f.anim >= 1) { f.begin('move', 1); f.cd = .2; } },

      /* пеший: копьё стоит за спиной рыцаря, между ними трещит воздух */
      call(f, dt) { const q = f.spear; f.face = Math.sign(q.tx - f.x) || f.face; f.y = gy(f.x); if (q) q.live = q.stuck ? step(0, .8, (q.t - q.t1) / .46) : 0; if (q?.stuck && !f.hissed) { f.hissed = true; snd('elFire' in SFX ? 'pulse' : 'pulse', f.x, .8); } if (f.anim >= 1) { f.hissed = false; f.zipX = f.x; f.zipHit = false; f.foil = false; f.begin('zip', .13); snd('thunder', f.x, .9); streak(f.x, q.tx - q.d * 14); G.glare = G.calm ? .04 : .1; } },
      zip(f, dt) {
        const q = f.spear, a = f.x, to = q.tx - q.d * 14; f.x = lerp(f.zipX, to, smooth(f.anim)); f.y = gy(f.x); f.fade = 0; f.airy = true;
        if (!f.zipHit && (P.x - a) * q.d > -8 && (P.x - f.x) * q.d < 8 && gy(P.x) - P.y < 40) { f.bared = true; /* щит в этот миг его достаёт */ const r = northDamage('storm', { src: f, x: P.x - q.d * 16, dmg: rn(25 * DUEL.thunder.power * DUEL.thunder.sting), stam: 34, push: 100, parry: true }); duelLearn(f, r); f.bared = false; if (r !== 'none') f.zipHit = true; }
        if (f.anim >= 1 || f.foil) { f.fade = 1; f.airy = false; f.x = f.foil ? edge(P.x + q.d * 34, 14) : northArenaX(to, 14); f.face = f.toP(); if (!q.felled || f.foil) q.off = 0; q.live = 0; plash(f.x, .7, 0, true); FX.ring(f.x, f.y - 20, 34, '#a8defa', .28); shake(2);
          if (f.foil) { f.foil = false; f.poise -= 50; if (f.poise <= 0) f.breakGuard(); else f.begin('stun', 1.15); f.spear = null; } else if (q.felled) { lordSpeak(f, 'fall'); f.begin('stun', 1.75); } else { f.callsN++; f.action = 'name'; f.begin('recover', .46); if (weak(f, .5) && f.callsN % 2 && roomy(P.x, f.toP(), 70)) { duelGo(f, 'name', .44); } f.spear = null; } }
      },
      /* вспышка — счёт — гром. Каждый раз короче */
      tally(f, dt) {
        const q = f.count; f.y = gy(f.x); f.face = f.toP(); q.t += dt; const n = q.n[q.i];
        if (f.hp < (f.songHp ?? f.hp) - f.hpMax * .075) { for (const t of northR().things) if (t.tag === 'boom' && !t.rung) t.gone = true; lordSpeak(f, 'lost'); FX.text(f.x, f.y - f.tall - 10, 'Сбился со счёта!', C.gold[2]); f.songHp = f.hp; f.begin('stun', 1.25); return; }
        if (q.k < 0) { q.k = 0; northR().sheet = .3; G.glare = G.calm ? .05 : .16; snd('glintCold', f.x, 1); boom(f, BEAT * (n + 1)); }
        else if (q.k < n && q.t >= BEAT * (q.k + 1)) { snd('courtBell' + Math.min(6, 1 + q.k * 2), f.x, .7); q.k++; }
        else if (q.k === n && q.t >= BEAT * (n + 1)) q.k++;
        if (q.t > BEAT * (n + 1) + .52) { q.t = 0; q.k = -1; if (++q.i >= q.n.length) { f.action = 'tally'; f.begin('recover', .7); } }
      },
      /* на брате через всю арену, потом прыжок сверху */
      gallop(f, dt) { const w = f.serpent, q = f.dive, h = w.h; f.airy = true; const end = along(f, dt); w.q.jaw = .6; w.q.fr = .25; w.dir = q.d;
        if (!f.mounted) { f.face = q.d; f.y = gy(f.x); const s = R.seatAt(w); if ((s[0] - f.x) * q.d > -12 && s[1] > 12) { f.mounted = true; snd('swift', f.x, .8); } }
        else { const s = R.seatAt(w); f.x = clamp(s[0], ARENA.x0 - 60, ARENA.x1 + 60); f.face = q.d; f.y = gy(f.x);
          const x = w.x + q.d * 40; if (!q.hit && (P.x - x) * q.d < 14 && (P.x - w.x) * q.d > -16 && gy(P.x) - P.y < 46) { const r = duelBurn(f, 'storm', { x: w.x, dmg: 29, stam: 44, push: 190, unblock: true, fell: true }); if (r !== 'none') q.hit = true; }
          if ((f.x - (q.d > 0 ? ARENA.x1 : ARENA.x0)) * q.d > -70 || end) { f.mounted = false; f.dropFrom = [edge(f.x, 20), Math.max(20, s[1])]; f.x = f.dropFrom[0]; f.dropX = null; f.begin('drop', 1.06); snd('swing2', f.x, .9); } } if (Math.random() < dt * 50) R.part_(w.x + q.d * 44, q.d); crossing(f, h); },
      drop(f, dt) {
        const u = f.anim, [x0, h0] = f.dropFrom; f.airy = true; if (f.dropX === null || u < .56) f.dropX = lerp(f.dropX ?? P.x, edge(P.x, 16), 1 - Math.exp(-9 * dt)); if (!f.dropMark && u > .2) f.dropMark = target(f); f.face = Math.sign(f.dropX - x0) || f.face;
        const k = unit(u / .78), e = smooth(k); f.x = lerp(x0, f.dropX, e); const fall = step(.6, .78, u); f.lift = -(lerp(h0, 118, easeOut(unit(u / .42))) * (1 - fall * fall)); f.y = gy(f.x) + f.lift;
        if (u >= .78) { f.lift = 0; f.y = gy(f.x); f.airy = false; f.dropMark = null; snd('slam', f.x, 1); snd('thunder', f.x, .5); shake(4); plash(f.x, 1.2); FX.ring(f.x, f.y - 5, 46, '#a8defa', .3); if (Math.abs(P.x - f.x) < 27 && gy(P.x) - P.y < 44) duelBurn(f, 'storm', { x: f.x, dmg: 30, stam: 44, push: 130, unblock: true, fell: true }); for (const d of [-1, 1]) runner(f, f.x + d * 14, d, 150); f.begin('pinned', 1.05); }
      },
      pinned(f, dt) { f.y = gy(f.x); f.lift = 0; if (f.anim >= 1) { f.begin('move', 1); f.cd = .16; } },
    },
    wake(f, again) {
      const w = f.serpent = new Stormwyrm(), s = northR(); w.rear = again ? 1 : 0; f.parts = (_, a, h) => R.parts(f, a, h); f.openAt = () => hot(f) ? [f.x + f.face * 7, f.y - 17] : w.eye ? [w.eye[0], gy(w.x) - w.eye[1]] : null; f.veiled = () => !hot(f) && (!w.on || w.h < -8); f.lashes = []; f.spear = null; f.mounted = false; f.offSaddle = f.landed = false; f.airy = true; f.reb = f.reboundUntil || 0; f.callsN = 0; s.once.echo = false; s.drift = []; s.marks = []; s.bolts = s.bolts.filter(q => q.src?.boss); s.skyline = null;
      lull_(0); R.shown(f); w.on = false; w.put(P.x + 210, -130); w.dir = w.d = -1; f.face = -1; f.begin('wake', again ? 1.5 : 3.1); f.dive = { s: again ? 'up' : 'far', t: 0 }; if (again) { surface(f, -1, 560); R.swell(f, f.way.upX, .3); } else { R.skyline(f, -1, 1.9); snd('growlB', P.x, .5); }
    },
    half(f) { f.footAt = f.duelT; f.offSaddle = false; f.landed = false; f.leap0 = null; for (const q of northR().things) if (q.tag === 'hoop') q.end = true; else if (q.tag === 'swell') q.gone = true; northR().marks = northR().marks.filter(m => m.src !== f || m.done); northR().skyline = null; snd('roar', f.x, 1); const w = f.serpent, far = Math.abs(w.x - P.x) > 220; f.crashing = 0; if (far) { w.dir = w.d = roomy(P.x, 1, 150) ? -1 : 1; w.way = null; } if (far || !w.on || w.h < 20) { w.on = true; w.home = true; w.put(far ? P.x - w.dir * 110 : w.x, 30); } },
    end(f) { farewell(f); }, encore: 6.6, stays: true,
  };

  /* вход: сперва далёкий змей у самых туч, потом он же рядом */
  const ride0 = R.ride; R.ride = (f, dt) => { if (f.state === 'wake') { const w = f.serpent, q = f.dive, h = w.h; q.t += dt; if (q.s === 'far' && q.t > 1.5) { q.s = 'swell'; R.swell(f, R.post(f, -1) + 90, .5); } if (q.s === 'swell' && q.t > 1.95) { q.s = 'up'; surface(f, -1, 560); } if (q.s === 'up' && f.way && along(f, dt)) { f.way = null; w.home = true; } if (q.s === 'up') { if (!f.way) R.hover(f, dt, { still: true, h: R.nest().h + 16, hd: -.28 * env(f.anim, .7, .8, .9, 1) + .1, jaw: .95 * env(f.anim, .68, .78, .9, .99), fr: 1, e: 11 }); if (!f.cried && f.anim > .72) { f.cried = true; snd('roar', w.x, 1); shake(3); northR().sheet = .3; } crossing(f, h); w.step(dt); } R.place(f); if (f.anim >= 1) { f.cried = false; w.home = true; f.way = null; } return; } ride0(f, dt); };

  /* край арены, откуда он примчится: туча кипит, на рогах блик */
  function verge(f, d) { const x = d > 0 ? ARENA.x0 + 6 : ARENA.x1 - 6; snd('rumble', x, 1); snd('growlB', x, 1); hint('Он за краем', 'Перекат навстречу — сквозь него', 1.4); return duelPut({ tag: 'verge', x, step(q, dt) { if (Math.random() < dt * 60) R.part_(x, d); if (!q.g1 && q.t > .32) { q.g1 = 1; snd('glintRed', x); } return q.t > .7; }, threat: q => null, front(q, X, Y, w) { const B = puffs(R.MIST), sx = clamp(X(x), 10, w - 10), u = q.t / .7; for (let i = 0; i < 12; i++) puffAt(B, sx + d * (i * 3 - 8) + Math.sin(q.t * 20 + i) * 2, Y(0) + 2 - hash2(i, 4, 7) * 46 * u, 2.4 + 3 * hash2(i, 5, 7), .3 + .5 * u, i % 3); g.globalAlpha = 1; const a = rn(sx + d * 20), y = Y(-30); g.globalAlpha = .5 + .5 * Math.sin(q.t * 26); for (const k of [0, 9, 18]) { northLine(a + d * k, y - 6, a + d * (k + 6), y, '#ff7a52', 2); northLine(a + d * (k + 6), y, a + d * k, y + 6, '#ff7a52', 2); } g.globalAlpha = 1; } }); }
  /* искра бежит по туче от удара: перепрыгнуть */
  function runner(f, x, d, far = 190) { return duelWave(f, { x, d, v: 250, dmg: 14, kind: 'storm', far, hi: 17, w: 8, glow: '130,190,255', sparks: ['#8fd0ff', '#e4f8ff'].map(hex), put: (X, Y, p, k) => { const t = G.calm ? 1 : G.ft, n = rn(13 * k); for (let i = 0; i < 3; i++) { const a = hash2(i, t * 22 | 0, 3); northLine(X + (i - 1) * 4, Y - 1, X + (i - 1) * 4 + rn((a - .5) * 9), Y - 2 - rn(n * (.5 + .5 * a)), i === 1 ? '#f3fdff' : '#7fbef5', i === 1 ? 2 : 1); } } }); }
  const target = f => duelPut({ tag: 'target', x: f.dropX, step(q) { q.x = f.dropX ?? q.x; return f.state !== 'drop' || f.dead; }, threat: q => f.anim > .66 && f.anim < .8 && Math.abs(P.x - q.x) < 30 ? { key: 'd', how: 'roll', dir: roomy(P.x, 1, 70) ? 1 : -1 } : null, front(q, X, Y) { const u = unit((f.anim - .2) / .56), x = X(q.x), y = Y(0), r = rn(lerp(34, 17, u)); for (const d of [-1, 1]) { northLine(x + d * r, y - 1, x + d * (r - 7), y - 1, u > .6 ? '#ff7a52' : '#8fd0ff', 2); northLine(x + d * r, y - 2, x + d * r, y - 7, u > .6 ? '#ff7a52' : '#8fd0ff', 2); } } });
  /* брат проходит у ног, бог вскакивает в седло */
  function gallop(f) { const d = f.toP(), w = f.serpent, a = f.x; w.put(a - d * 190, -120); w.dir = w.d = d; w.saddled = true; f.face = d; f.mounted = false; f.dive = { d, hit: false }; snd('roar', a - d * 150, .9); R.swell(f, edge(a - d * 110, 4), .22, .8); const b = d > 0 ? ARENA.x1 + 110 : ARENA.x0 - 110; swim(f, [[a - d * 190, -120, 0, d], [a - d * 130, -44, 0, d], [a - d * 84, 16, 2, d], [a, 24, 2, d], [a + d * 90, 20, 2, d], [(a + b) / 2, 19, 2, d], [b - d * 60, 14, 0, d], [b, -50, 0, d], [b + d * 60, -130, 0, d], [b + d * 700, -150, 0, d]], k => 430 + 210 * smooth(k * 4), { wave: 2.5 }); f.begin('gallop', 99); }

  /* вторая половина: прыжок с седла; змей уходит дугой над рыцарем и под тучу */
  function foot(f, dt) {
    const w = f.serpent, s = f.state, h = w.h; f.camTo = s === 'change' ? P.x - w.dir * 34 : s === 'gallop' && !f.mounted ? P.x - f.dive.d * 64 : null;
    if (s === 'change') {
      const u = f.anim; f.airy = true;
      if (!f.offSaddle) { w.on = true; R.hover(f, dt, { still: true, h: R.nest().h + 34, hd: -.4, jaw: 1, fr: 1, w: 7, e: 12 }); f.x = clamp(w.x + w.dir * 26, ARENA.x0 + 20, ARENA.x1 - 20); f.face = w.dir; f.y = gy(f.x); f.lift = 0;
        if (u > .24) { const q = R.saddle(f) || [w.x - w.dir * 60, w.h + 40]; f.offSaddle = true; f.leap0 = [q[0], q[1]]; f.leapX = edge(P.x - w.dir * 104, 30); f.leapD = w.dir; snd('swing2', q[0], .9); const d = w.dir, x = w.x, y = w.h; swim(f, [[x, y, 6, d], [x + d * 60, y + 30, 4, d], [x + d * 140, y + 6, 0, d], [x + d * 196, y * .4, 0, d], [x + d * 214, -40, 0, d], [x + d * 220, -130, 0, d], [x + d * 860, -150, 0, d]], 470); } }
      else { const k = unit((u - .24) / .46), [a, b] = f.leap0; f.x = lerp(a, f.leapX, smooth(k)); f.face = f.leapD; f.lift = k < 1 ? -(b * (1 - k * k) + 42 * Math.sin(k * PI)) : 0; f.y = gy(f.x) + f.lift; if (k >= 1 && !f.landed) { f.landed = true; f.airy = false; f.lift = 0; f.y = gy(f.x); snd('slam', f.x, .8); snd('thunder', f.x, .5); shake(3); plash(f.x, 1.1); FX.ring(f.x, f.y - 5, 43, '#a8defa', .28); } }
    } else if (!['attack', 'zip', 'gallop', 'drop'].includes(s)) f.airy = false;
    if (s !== 'zip') f.fade = 1; if (s !== 'call' && s !== 'zip' && f.spear && !(f.spear.felled && (s === 'stun' || s === 'kneel' || s === 'hurt'))) { if (!(f.spear.off >= 0)) f.spear.off = 0; f.spear = null; } if (s !== 'gallop') f.mounted = false; if (s !== 'drop') f.dropMark = null;
    if (w.on) { if (s !== 'gallop' && f.way) { const end = along(f, dt); crossing(f, h); w.q.jaw = lerp(w.q.jaw, .1, .1); if (end) { f.way = null; w.on = false; } } w.q.lid = 1; R.unwind(f, dt); w.step(dt); }
    if (s === 'gallop' || s === 'change' && !f.offSaddle) return; f.seat = null;
  }

  /* гроза уходит: дождь редеет вместе с ней */
  const lull_ = k => { for (const a of AIR) { a.rain0 ??= a.rain; a.rain = a.rain0 * (1 - .86 * k); } };
  /* ---------- концовка: брат поднимает его и уносит домой ---------- */
  function farewell(f) {
    const w = f.serpent || new Stormwyrm(), s = northR(), x0 = f.x, x1 = clamp(x0, ARENA.x0 + 124, ARENA.x1 - 84), d = Math.sign(P.x - x1) || f.face, wide = V.w > 350, left = !owns('bolt'); s.skyline = null; f.lift = 0; f.y = gy(x0); f.fade = 1; f.mounted = false; f.spear = null; f.carry = null; f.lifted = 0; f.bare0 = false; f.touchy = 0;
    if (w.on && w.h < 30) w.on = false; w.saddled = true; w.noose = null; w.sag = 0; const q = R.shown(f), ax = x1 - d * (wide ? 230 : 192), bow = x1 - d * 92; let st = 'wait', t = 0, lull = 0, nud = 0, ans = 0;
    q.tag = 'brother'; const front = q.front; q.front = (_, X, Y, W) => { front(_, X, Y, W); const a = env(t, 3.1, 3.3, 5.1, 5.4); if (a > 0) drawText(g, 'Отвези меня домой, брат.', rn(clamp(X(x1), 84, V.w - 84)), Y(gy(x1)) - 92, hex('#a9eaff'), .5, hex('#0a1120'), a); };
    q.step = (_, dt) => {
      t += dt; const h = w.h; lull_(smooth(unit(t / 5))); f.camTo = st === 'fly' ? null : clamp(x1 - d * (wide ? 72 : 50), P.x - V.w / 2 + 44, P.x + V.w / 2 - 44);
      if (t < .7) { f.x = lerp(x0, x1, easeOut(unit(t / .7))); f.y = gy(f.x); } else f.x = x1;
      if (!f.bare0 && t > 1.02) { f.bare0 = true; lying(f, left); }
      if (lull < 4 && t > 1.5 + lull * .36) { snd('nestTone' + lull, x1, .8); lull++; }
      if (st === 'wait') { if (w.on && f.way) { if (along(f, dt)) { f.way = null; w.on = false; } crossing(f, h); } if (t > 1) { st = 'rise'; w.shape(false); w.rear = 0; w.put(ax - d * 40, -130); w.dir = w.d = d; w.on = true; w.home = false; w.mix = 0; w.swim = 0; snd('growlB', ax, .5); swim(f, [[ax - d * 40, -130, 0, d], [ax - d * 12, -90, 0, d], [ax, -30, 0, d], [ax + d * 12, 60, 3, d], [ax + d * 52, 112, 5, d], [lerp(ax, bow, .68), 92, 6, d], [bow - d * 8, 48, 6, d]], k => 400 * (1 - .62 * smooth(k))); } }
      else if (st === 'rise') { if (along(f, dt)) { st = 'nudge'; nud = t; f.way = null; w.ax = ax; w.neckLen = wide ? 250 : 262; f.face = -d; } crossing(f, h); }
      else if (st === 'nudge') {
        const a = t - nud, poke = env(a, .5, .62, .7, .86) + env(a, .95, 1.07, 1.15, 1.32); w.home = true; w.ax = ax; w.to('x', bow + d * 9 * poke, 9, dt); w.to('h', 27 - 5 * poke, 5, dt); w.ease({ hd: .24 - .06 * poke, jaw: .02, lid: .6, roll: .09 * Math.sin(a * 2.2), yaw: .5, fr: .1, lx: .7, ly: .6, pupil: .44, sniff: poke }, 6, dt);
        if (poke > .5 && !f.poked) { f.poked = true; snd('sniff', w.x, .8); } if (poke < .2) f.poked = false; f.touchy = step(1.2, 1.7, a) * (1 - step(2.7, 3.05, a)); if (ans < 3 && a > 1.75 + ans * .34) { snd('nestTone' + (4 + ans), w.x, .8); ans++; }
        if (a > 2.9) { const k = unit((a - 2.9) / .78), p = w.seat; if (!f.lifted) { f.lifted = 1; snd('swift', x1, .6); } if (p) f.carry = [lerp(x1, p[0], smooth(k)), lerp(0, p[1], easeOut(k)) + 30 * Math.sin(k * PI), k, 0]; f.face = k > .4 ? d : -d;
          if (k >= 1) { st = 'fly'; const a0 = w.x, b0 = w.h; snd('passGust', w.x, .9); snd('skyHorn', w.x, .5); swim(f, [[a0, b0, 5, d], [a0 + d * 46, b0 + 30, 3, d], [a0 + d * 118, 128, 0, d], [a0 + d * 214, 260, -10, d], [a0 + d * 320, 450, -20, d], [a0 + d * 420, 800, -30, d], [a0 + d * 460, 1200, -30, d]], k => 150 + 420 * k, { wave: 3 }); } } }
      else if (along(f, dt)) w.on = false; else if (w.seat) f.carry = [w.seat[0], w.seat[1], 1, w.seat[2]];
      w.q.lid = Math.min(w.q.lid, st === 'fly' ? .8 : .6); w.step(dt); if (st === 'fly' && !w.on) { f.fade = 0; return true; } return false;
    };
  }
  /* копьё выпало: его трофей остаётся на туче, пока рыцарь не возьмёт. Если у рыцаря уже есть такое — вернётся в руку хозяина */
  function lying(f, left) {
    const r = sagaLordArt.rig(f), d = f.face, xa = f.x + d * (r?.tip ? r.tip[0] : 74) - d * 50, x = xa + d * 24, c = shaft(d > 0 ? .05 : PI - .05), T = 6 + DUEL.thunder.encore - 1.02;
    duelPut({ tag: 'relic', x, step(q, dt) { if (!left && f.lifted && !q.back0) { q.back0 = 1; f.bare0 = false; snd('whirlS', x, .7); streak(x, f.x); } if (left && q.t > T - .5 && !q.took) { q.took = q.t; snd('glintCold', x, 1); FX.ring(x, gy(x) - 6, 40, '#a8defa', .3); for (let i = 0; i < 26; i++) part(x + rnd(-50, 50), gy(x) - 4, rnd(-10, 10) + (P.x - x) * .9, rnd(-70, -20), .8, hex(pick(['#8fd0ff', '#e4f8ff'])), { glow: 1, drag: 1.2 }); } return !left ? !!q.back0 : q.took && q.t - q.took > .3; },
      back(q, X, Y) { const a = q.took ? 1 - unit((q.t - q.took) / .3) : 1, u = easeOut(unit(q.t / .4)); g.globalAlpha = a; g.drawImage(c, rn(X(lerp(xa, x, u))) - 75, rn(Y(gy(x)) - 4 + Math.sin(q.t * 1.6) * .6) - 75); g.globalAlpha = 1; },
      front(q, X, Y) { const a = q.took ? 1 - unit((q.t - q.took) / .3) : 1, y = Y(gy(x)) - 4; const B = puffs(R.MIST); for (let i = -4; i < 5; i++) puffAt(B, X(x + i * 13) + Math.sin(q.t + i) * 2, Y(gy(x)) + 4, 3 + 1.4 * hash2(i, 3, 5), .5 * a, (i + 9) % 3); g.globalAlpha = 1; if (!G.calm && (q.t * 1.7 | 0) % 3 === 0 && !q.took) { g.globalAlpha = .7; discharge([X(x + d * 14), y - 1], [X(x + d * 50), y - 3], q.t, 5); g.globalAlpha = 1; } },
      glow(q, SX, SY) { glowAt(g, SX(x + d * 40), SY(gy(x) - 6), 30, '130,190,255', (q.took ? 1 - unit((q.t - q.took) / .3) : 1) * (.42 + .1 * Math.sin(q.t * 3))); } });
  }

  /* ---------- всадник ---------- */
  const SIT = { lean: .14, back: 5, hx: -1, hy: 3, ln: 1, sy: 0, tw: -.1, nod: 3, hdx: 0, hdy: 0, ax: 8, ay: 7, ab: 3, wa: -20, bx: 12, by: 10, bb: 3, two: 0, f1x: 4, f1y: 4, f1p: .25, f2x: 4, f2y: 3, f2p: .25, op1: 0, op2: 0 };
  L.sit = SIT; const PRONE = { ln: 34, hx: -3, hy: 4.6, nod: -26, ax: 13, ay: 7, wa: -6, bx: 15, by: 9 }, LEVEL = { ln: 18, hx: 1, hy: 3.4, nod: -11, ax: 14, ay: 5, wa: 8, bx: 13, by: 9, tw: .5 }, REAR = { ln: -9, hx: -3, hy: 2.6, nod: 9, ax: 2, ay: 1, wa: -48, bx: 14, by: 8 }, LIFTED = { ln: -6, hx: -1, hy: 1.4, nod: -14, ax: 9, ay: -14, wa: -62, bx: 9, by: 8 }, SLUMP = { ln: 27, hx: 2, hy: 5, nod: 27, ax: 11, ay: 12, wa: 24, bx: 13, by: 13 };
  const seated = (e, r, s, p) => {
    const u = e.anim, act = e.action, st = e.state, t = r.time; for (const k in p) if (typeof p[k] === 'number' && !(k in SIT) && k !== 'wl') p[k] = 0; Object.assign(p, SIT); delete p.lean; delete p.back; p.hy += .5 * Math.sin(t * 2.3); p.wa += 2 * Math.sin(t * 1.4); p.ay += .5 * Math.sin(t * 2.3 + 1); p.stepping = true; p.smear = null; p.lid = s.w || s.hit ? 1 : (t + 1.1) % 4 < .09 ? 0 : 1;
    const w = st === 'wind', a = st === 'attack', c = st === 'recover';
    if (['fang', 'snap', 'chew', 'plough'].includes(act) && (w || a || c)) { blend(p, REAR, w ? step(.05, .7, u) : a ? 1 - step(0, .3, u) : 0); blend(p, act === 'plough' ? PRONE : LEVEL, a ? step(.05, .36, u) : c ? 1 - step(.3, .8, u) : 0); p.face = w ? 'mad,1,0' : 'glad,1,0'; }
    if (act === 'bolt' && (w || a || c)) { const B = { ln: -9, hx: -3, hy: 2.6, tw: -1, nod: 4, ax: -10, ay: -9, wa: 16, bx: 16, by: -2, op2: 1 }, F = { ln: 18, hx: 2, hy: 3, tw: 1, nod: -6, ax: 17, ay: 1, wa: 34, bx: -6, by: 6 }, k = a ? (e.pair ? env(u, .06, .14, .3, .46) + env(u, .62, .7, .88, 1) : env(u, .06, .14, .5, .9)) : 0; blend(p, B, w ? step(.05, .55, u) : a ? 1 - k : 1 - step(0, .6, u)); blend(p, F, k); p.charge = w ? step(.2, .9, u) : 1 - k; p.face = 'mad,1,1'; p.jaw = .5 * k; }
    if ((act === 'coil' || act === 'soar' || act === 'dive' || act === 'tail') && (w || a) || st === 'hold' && !e.way) { const heat = st === 'hold' ? e.dive?.hoop?.heat || 0 : 0; blend(p, LIFTED, st === 'hold' ? 1 : w ? step(.05, .6, u) : 1); p.charge = st === 'hold' ? .3 + .7 * heat : .4; p.face = heat > .5 ? 'glad,1,1' : 'keen,1,1'; p.jaw = st === 'hold' ? .5 * step(.8, .95, heat) : .5 * env(u, .2, .4, .8, 1); }
    { const a = e.duelT - (e.feltAt ?? -9); if (st === 'move' && a >= 0 && a < .9) { const k = env(a / .9, 0, .2, .6, 1); if (e.feeling === 'hit') { blend(p, { ln: -5, nod: -10, ay: -6, wa: -58, jaw: .5 }, k); p.face = 'glad,1,0'; } else if (e.feeling === 'wound' || e.feeling === 'parried') { blend(p, { ln: 9, nod: 12, bx: 15, by: 12 }, k); p.face = 'mad,1,0'; } } }
    if (st === 'bank' || st === 'deep' || st === 'soar' || st === 'gallop' || (st === 'wake' || st === 'hold') && e.way) { blend(p, st === 'gallop' ? LEVEL : PRONE, 1); p.face = 'keen,1,0'; p.hy += Math.sin(t * 21) * .5; }
    if (st === 'wake' && !e.way) { blend(p, LIFTED, env(u, .6, .74, .9, 1)); p.face = 'mad,1,0'; p.jaw = .6 * env(u, .7, .78, .88, .96); }
    if (st === 'hurt') { const k = env(u, 0, .12, .5, 1); blend(p, { ln: -14, nod: 20, ax: 2, ay: 0, wa: -96, by: 4, jaw: .6 }, k); p.face = 'pain,1,0'; }
    if (st === 'kneel' || st === 'stun') { const k = step(0, .12, u) * (1 - step(.84, 1, u)); blend(p, SLUMP, k); p.lid = 1 - .8 * k; p.face = u < .2 ? 'pain,1,0' : 'dizzy,1,0'; p.nod += 3 * Math.sin(t * 3) * k; }
    if (st === 'change') { blend(p, { ln: 2, hy: 7, nod: -8, ax: 4, ay: -6, wa: -100, f1y: 1, f2y: 0 }, step(0, .2, u)); p.face = 'mad,1,0'; p.jaw = .6; }
    if (st === 'die') { blend(p, SLUMP, 1); p.lid = .1; p.ln = 34; }
    if (e.emptyT > 0) { p.empty = 1; } p.rot = clamp(-(e.seat?.[2] || 0) * 57.3 * (SIT.lean ?? .62), -44, 44); p.pivot = 9;
  };
  L.pose = (e, r, s, p) => {
    p.arm9 = BOLT; p.charge = s.light; p.empty = 0; p.rot = 0; if (e.seat) { seated(e, r, s, p); return; }
    const u = s.u, st = e.state, act = s.going ? e.action : '', t = r.time;
    if (!s.going && !s.die && st !== 'change') { const k = 1; for (const n of ['hx', 'hy', 'ln', 'ax', 'ay', 'wa', 'two', 'tw', 'nod']) p[n] = lerp(p[n] ?? 0, STAND[n] ?? 0, k); if (Math.abs(r.a.vx) < 4) { p.f1x = STAND.f1x; p.f2x = STAND.f2x; } p.hy += .5 * Math.sin(t * 2.6); p.ay += .6 * Math.sin(t * 2.6 + .6); p.wa += 1.6 * Math.sin(t * 1.9); }
    if (p.smear) { if (STABS[act]) p.smear = null; else { p.smear.c = 'storm'; p.smear.from = .7; } }
    if (act === 'vault' && s.cool) Object.assign(p, sample('stVaultB', u * .5));
    if (act === 'vault') { const a = s.hit ? u : 0, k = s.hit ? step(.1, .42, a) * (1 - step(.42, .68, a)) : 0; p.airy = s.hit && a < .68; p.rot = -118 * k; p.pivot = 20; p.stepping = s.hit && a < .68; }
    if (act === 'reap' && s.hit) { const k = env(u, .02, .12, .16, .28); p.wl = 1 - .62 * k; }
    if (act === 'name') { p.smear = null; if (s.hit && u > .3) p.empty = 1; p.charge = s.w ? step(.1, .8, u) : 0; p.face = 'mad,1,0'; }
    if (st === 'call') { Object.assign(p, sample('stThrow', .63 + .42 * step(0, .7, u))); p.empty = 1; p.face = 'keen,1,0'; p.jaw = .5 * step(.5, .8, u); const j = Math.sin(t * 60) * step(.4, 1, u) * .6; p.hx += j; p.charge = step(.3, 1, u); }
    if (act === 'tally' || st === 'tally') { const q = e.count, n = st === 'tally' ? q.n[q.i] : 0, x = st === 'tally' ? q.t / BEAT : 0; if (st === 'tally') { Object.assign(p, PLANT); const b = Math.exp(-((x % 1) * 7)), g0 = x > n + .9 ? Math.exp(-Math.abs(x - n - 1) * 5) : 0; p.nod += 9 * b - 6; p.by += 3 * b; p.hy += 3.4 * g0; p.ln += 7 * g0; p.charge = .4 + .6 * b; p.jaw = .5 * b; p.hdy += b; } p.face = 'glad,1,0'; p.smear = null; }
    if (act === 'brother') { p.face = 'glad,1,1'; p.smear = null; }
    if (e.spear?.felled) p.empty = 1;
    /* попал — доволен, получил — злится */
    { const a = e.duelT - (e.feltAt ?? -9); if (!s.die && a >= 0 && a < .8 && (!s.going || s.cool)) { const k = env(a / .8, 0, .2, .6, 1); if (e.feeling === 'hit') { p.nod -= 11 * k; p.face = 'glad,1,0'; p.jaw = .35 * k; } else if (e.feeling === 'wound' || e.feeling === 'parried') { p.nod += 7 * k; p.face = 'mad,1,0'; } } }
    if (st === 'gallop') { Object.assign(p, sample('stHail', 1.2)); p.face = 'keen,1,0'; }
    if (st === 'drop') { Object.assign(p, K0, FALL); p.airy = true; p.stepping = true; p.charge = step(.2, .7, u); p.hy += 1; p.face = 'fury,1,1'; if (u < .3) { p.wa = lerp(-70, 78, smooth(u / .3)); } }
    if (st === 'pinned') { const k = 1 - step(.72, 1, u); blend(p, STUCK, k); const j = Math.sin(t * 17) * env(u, .3, .4, .6, .7); p.ay += j; p.ln -= 3 * j; p.face = u < .3 ? 'mad,1,1' : u < .72 ? 'grim,1,1' : ''; p.charge = 0; }
    if (st === 'change') { const k = unit((u - .24) / .46), q = step(.68, .74, u) * (1 - step(.8, 1, u)); Object.assign(p, K0, STAND); blend(p, { ...FALL, wa: -140, ax: -4, ay: -12, two: .6 }, env(k, 0, .12, .8, 1)); blend(p, { hx: 3, hy: 9, ln: 18, ax: 12, ay: -2, wa: -78, two: 0, bx: 4, by: 14, op2: 1, f1x: 11, f2x: -9, nod: 12 }, q); p.airy = k < 1; p.stepping = k < 1; p.face = u < .7 ? 'mad,1,1' : 'mad,1,0'; }
    if (st === 'kneel' || st === 'stun') { const k = step(0, .14, u) * (1 - step(.74, 1, u)), flat = st === 'stun'; blend(p, flat ? { hx: 4, hy: 9.6, ln: 34, ax: 15, ay: 13, wa: 12, two: 0, bx: 11, by: 15, bb: 1, f1x: 8, f2x: -12, f2p: -1, nod: 20 } : { hx: 1, hy: 9, ln: 15, ax: 12, ay: 2, wa: -78, two: 0, bx: 6, by: 14, f1x: 9, f2x: -9, f2p: -.8, nod: 22 }, k); p.lid = 1 - .7 * k; p.nod += 2.5 * Math.sin(t * 3.4) * k; p.face = u < .24 ? 'pain,1,1' : 'dizzy,1,1'; p.charge = 0; }
    if (s.die) { p.face = s.die < .5 ? 'pain,1,1' : 'tired,1,1'; p.charge = 0; r.a.dis = 0; if (s.die > .5) { p.lid = .12; } if (e.touchy > 0) { blend(p, { hx: 2, hy: 7.2, sy: 0, ln: 13, nod: -3, ax: 7, ay: 12, bx: 18, by: -4, bb: -2, op2: 1, f1x: 10, f2x: -9, f2p: -.8 }, e.touchy); p.lid = lerp(p.lid, .7, e.touchy); p.face = 'glad,1,1'; } if (e.bare0) p.empty = 1; if (e.carry) { const k = e.carry[2], j = env(k, 0, .2, .6, 1); blend(p, { ln: 17, hx: -1, hy: 3, nod: 3, ax: 14, ay: 8, wa: -30, two: 0, bx: 12, by: 10, op1: .2, op2: 0, f1x: 4, f1y: 4, f1p: .25, f2x: 4, f2y: 3, f2p: .25 }, smooth(k)); blend(p, { f1y: -5, f2y: -8, f1x: 5, f2x: -3, ax: 12, ay: -12, by: -8 }, j); p.airy = true; p.stepping = true; p.rot = clamp(-(e.carry[3] || 0) * 36, -44, 44); p.pivot = 9; p.lid = .5; p.face = 'tired,1,0'; } }
  };
  /* где рисовать: в седле — там, где седло; всё, что ниже тучи, она скрывает */
  L.rider = (e, r, s, man) => {
    let q = null; if (e.carry) q = [e.carry[0], e.carry[1], 0]; else if (!hot(e) || e.state === 'change' && !e.offSaddle || e.mounted) q = R.saddle(e); e.seat = e.carry ? null : q; if (!q && !hot(e)) return false;
    if (!q) { man(0, 0); return; } const dx = (q[0] - e.x) * r.face - (e.carry ? 0 : SIT.back ?? 5), dy = -q[1] + (e.carry ? 9 * e.carry[2] : 9) + (e.y > 0 ? 0 : -(e.lift || 0)); g.save(); g.beginPath(); g.rect(-1400, -1400, 2800, 1402 - (e.lift || 0)); g.clip(); man(dx, dy); g.restore();
  };
  L.front = (e, r, s) => {
    if (!r.tip || s.die) return; const t = r.time, [x, y] = r.tip, k = e.state === 'hold' ? e.dive?.hoop?.heat || .2 : s.going || e.state === 'call' || e.state === 'tally' ? r.a.p9 ?? s.light : 0, v = e.emptyT > 0 || e.state === 'call' ? 0 : Math.max(.12, k); if (e.state === 'zip' || e.fade === 0) return;
    if (v > .05) orb(x, y, 12 + 15 * v, '#88bdff', .2 + .4 * v); if (k > .4 && !G.calm && v) { const [a, b] = r.hand; for (const d of [-1, 1]) discharge([x, y], [lerp(a, x, .3) + d * 4, lerp(b, y, .3) + d * 3], t + d * .23, 9); }
    /* укол: тонкая прямая вспышка вдоль древка */
    if (STABS[e.action] && s.hit) { const a = e.action === 'vault' ? .78 : .26, q = s.u - a, v1 = q < 0 ? 0 : 1 - unit(q / .2); if (v1 > 0) { const [a0, b0] = r.hand, dx = x - a0, dy = y - b0, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, out = 16 * easeOut(unit(q / .06)); for (const [w, c, al, s0] of [[5, '#406fde', .4, .5], [3, '#8fd0ff', .75, .3], [1, '#ffffff', 1, .1]]) { g.globalAlpha = al * v1; northLine(a0 + dx * (s0 + .5 * (1 - v1)), b0 + dy * (s0 + .5 * (1 - v1)) - (w >> 1), x + ux * out * (w === 1 ? 1 : .5), y + uy * out * (w === 1 ? 1 : .5) - (w >> 1), c, w); } g.globalAlpha = 1; orb(x + ux * 6, y + uy * 6, 24, '#b9e2ff', .8 * v1); } }
    if (e.state === 'hold' && !G.calm && k > .2) discharge([x, y], [x + 26 * Math.sin(t * 9), y - 46 * k], t, 10);
    if (e.state === 'call') { const [a, b] = r.off; orb(a, b, 16, '#8fd0ff', .5 * s.u); if (!G.calm && s.u > .4) for (let i = 0; i < 3; i++) discharge([0, -6 - i * 13], [(i - 1) * 9, -14 - i * 12], t + i, 7); }
    if (e.state === 'stun' && !G.calm) for (let i = 0; i < 2; i++) if ((t * 9 + i | 0) % 3 === 0) { const [a, b] = r.head; discharge([a - 8, b + 4 * i], [a + 9, b - 3 + 5 * i], t + i, 6); }
  };
}

/* Буря: Вивальди, «Лето», третья часть. Пока бог в седле, гремит начало пьесы: гамма рушится на всех струнах разом,
   потом гроза переводит дух, и в этой тишине слышна колыбельная из четырёх нот. Вторая половина боя: самая тёмная страница,
   где бас сползает по полутонам, и конец пьесы. Чем меньше у бога жизни, тем скорее смычки */
{
  const rep = n => Array(12).fill(n), ped = (a, b) => [a, ...Array(11).fill(b)], tri = (a, b) => [a, b, b, b, a, b, b, b, a, b, b, b], halt = (a, b) => [a, b, b, b, b, b, b, b, b, 0, 0, 0], thrice = (...q) => [...q, ...q, ...q], duo = (a, b) => [a, b, a, b, a, b, a, b, a, b, a, b], turn = (a, b, c) => [a, a, a, a, b, b, b, b, c, c, c, c], up = (...q) => [0, ...q, 0, 0, 0], eight = n => duo(n, 0), low12 = q => q.map(y => y && y - 12);
  const G7 = [55, 62, 70], C7 = [60, 63, 67], E7 = [58, 63, 67], D7 = [62, 66, 69], DOWN = [0, 74, 72, 70, 69, 67, 66, 64, 62, 60, 58, 57], FALL = thrice(67, 62, 58, 55);
  /* такт: скрипки, басы, валторны [ноты, на сколько тактов, с какой шестнадцатой] */
  const uni = (q, h) => [q, low12(q), h], rush = [[rep(55), eight(43), [G7, 1.9]], [[55, 79, 77, 75, 74, 72, 70, 69, 67, 65, 63, 62], eight(43)], [rep(60), eight(48), [C7, 1.9]], [[60, 82, 81, 79, 77, 75, 74, 72, 70, 69, 67, 65], eight(48)], [rep(63), eight(51), [E7, 1.9]], [[63, 86, 84, 82, 81, 79, 78, 76, 74, 72, 70, 69], eight(51)], [rep(67), eight(55), [[55, 62, 67], 1.9]]];
  const wave = (q, b, h) => [up(...q), duo(50, b), [h, .3, 8]], A1 = [69, 70, 72, 74, 76, 78, 79, 81], A2 = [70, 72, 74, 75, 78, 79, 81, 82], A3 = [74, 76, 78, 79, 81, 82, 84, 86];
  const RIDE = [uni(ped(67, 55)), uni(ped(65, 55)), uni(ped(63, 55)), uni(halt(62, 55)), 'calm', uni(ped(74, 62)), uni(ped(72, 62)), uni(ped(70, 62)), uni(halt(69, 62)), [DOWN, null],
    ...rush, [[67, 86, 84, 82, 81, 79, 78, 76, 74, 72, 70, 69], eight(55)], [rep(67), eight(55), [G7, 1.9]], uni(tri(74, 67)),
    wave(A1, 62, D7), wave(A1, 60, [60, 66, 69]), wave(A2, 58, [58, 62, 67]), wave(A3, 57, [57, 62, 66]), wave(A3, 62, D7), wave(A1, 60, [60, 66, 69]), wave(A2, 58, [58, 62, 67]), wave(A3, 57, [57, 62, 66]),
    [thrice(82, 79, 74, 70), eight(43), [G7, 2.9]], [thrice(74, 70, 67, 62), eight(43)], [FALL, eight(43)]];
  const WALK = ['calm', uni(ped(87, 60)), uni(tri(68, 60), [[56, 68], .95]), uni(rep(59)), uni(tri(67, 58), [[55, 67], .95]), uni(rep(57)), uni(tri(65, 56), [[53, 65], .95]), uni([55, ...Array(11).fill(67)]), uni(tri(75, 67), [[51, 63], .95]), uni(rep(66)), uni(tri(74, 65), [[50, 62], .95]), uni(rep(64)), uni(tri(72, 63), [[48, 60], .95]),
    [[62, 62, 62, 62, 66, 62, 62, 62, 69, 62, 62, 62], duo(50, 38), [[50, 57], 3.9]], [[70, 62, 62, 62, 72, 62, 62, 62, 74, 62, 62, 62], duo(50, 38)], [[75, 62, 62, 62, 78, 62, 62, 62, 79, 62, 62, 62], duo(50, 38)], [[81, 62, 62, 62, 82, 62, 62, 62, 84, 62, 62, 62], duo(50, 38)], [[86, ...DOWN.slice(1)], null],
    ...rush, [[74, 67, 69, 70, 72, 74, 76, 78, 79, 81, 82, 81], null], [[79, 77, 75, 74, 72, 70, 69, 67, 66, 64, 62, 60], null], uni(duo(58, 55)), [[63, 62, 66, 64, 67, 66, 69, 67, 70, 69, 72, 70], rep(38)], [[74, 72, 75, 74, 77, 76, 79, 78, 81, 79, 82, 81], rep(38)],
    [rep(62), [50, 62, 60, 58, 57, 58, 57, 55, 54, 52, 50, 48], [D7, .9]], [FALL, rep(46), [[58, 62, 67], .9]], [rep(67), rep(48), [C7, .9]], [rep(66), rep(50), [D7, .9]], [FALL, [43, 43, 43, 43, 46, 46, 46, 46, 46, 46, 46, 46], [[58, 62, 67], .9]], [rep(67), rep(48), [C7, .9]], [rep(66), rep(50), [D7, .9]], [turn(67, 70, 74), duo(43, 55), [G7, 2.9]], [turn(79, 82, 79), duo(43, 55)], [turn(74, 70, 67), duo(43, 55)]];
  const HUSH = [62, 65, 69, 67]; let tune = null;
  MUSIC.tempest = (a, t, i) => {
    const b = a.mus, f = G.foes.find(q => q.saga === 'thunder'), low = f ? clamp(1 - f.hp / f.hpMax, 0, 1) : 0, foot = !!(f && f.phase >= 2); if (!i || !tune) tune = { n: 0, k: 0, dt: .112, page: RIDE }; if (foot && tune.page !== WALK) Object.assign(tune, { page: WALK, n: 0, k: 0 });
    const q = tune, page = q.page, bar = page[q.n], k = q.k; q.dt += (lerp(.114, .09, low) - q.dt) * .04; if (++q.k >= 12) { q.k = 0; if (++q.n >= page.length) q.n = page === WALK ? 1 : 0; }
    const roll = (v, d, F = 210) => { a.n({ at: t, type: 'lowpass', f: F, f2: 60, q: .8, d, a: .03, v, bus: b, echo: .2 }); a.o({ at: t, f: 52, f2: 31, d: d * .7, a: .01, v: v * .8, bus: b }); }, drum = (v, F = 74) => { a.o({ at: t, f: F, f2: F * .48, d: .25, v, bus: b }); a.n({ at: t, type: 'lowpass', f: 340, d: .05, v: v * .34, bus: b }); };
    /* гроза переводит дух */
    if (bar === 'calm') { const dt = .15; if (!k) { roll(.42, 1.6); a.n({ at: t, type: 'bandpass', f: 300, f2: 900, q: 1, d: 1.9, a: .9, v: .07, bus: b }); a.o({ at: t, f: M(26), d: 1.9, a: .05, v: .2, bus: b }); } if (k === 7) roll(.2, .9, 150); if (k % 3 === 0) { const y = HUSH[k / 3]; for (const [z, v] of [[0, .13], [12, .045], [-12, .05]]) a.o({ at: t, w: z ? 'sine' : 'triangle', f: M(y + z), d: k === 9 ? .9 : .5, a: .02, v, bus: b, echo: .5 }); } return dt; }
    const dt = q.dt, [hi, lo, h] = bar, y = hi[k], first = !k, beat = k % 4 === 0, back = k ? hi[k - 1] : 0, hit = first || beat && y !== hi[k - 4] || k > 0 && y && !hi[k + 1] && back && Math.abs(y - back) < 4 && k === 8, grow = .82 + .36 * low;
    if (y) { const same = y === back, v = (hit ? .145 : same ? .062 : beat ? .1 : .082) * grow, d = hit ? dt * 1.9 : dt * 1.25;
      a.o({ at: t, w: 'triangle', f: M(y), d, a: .002, v, bus: b, echo: hit ? .14 : 0 }); a.o({ at: t, w: 'sawtooth', f: M(y), det: k & 1 ? 5 : -5, d: d * .7, a: .003, v: v * .42, lp: 1500 + 1700 * low + (hit ? 700 : 0), bus: b }); if (hit) { a.o({ at: t, w: 'triangle', f: M(y + 12), d: d * .6, a: .002, v: v * .3, bus: b }); a.n({ at: t, type: 'bandpass', f: 2700, q: 1.6, d: .03, v: .1 * grow, bus: b }); } }
    const z = lo?.[k]; if (z) { const acc = first ? 1.3 : beat ? 1.05 : .78; a.o({ at: t, w: 'triangle', f: M(z), d: dt * (lo[k + 1] === 0 ? 1.7 : 1.15), a: .003, v: .17 * acc * grow, bus: b }); a.o({ at: t, w: 'sawtooth', f: M(z), d: dt * .95, a: .004, v: .05 * acc * grow, lp: 640 + 560 * low, bus: b }); if (first) a.o({ at: t, f: M(z - (z > 45 ? 12 : 0)), d: dt * 5, a: .01, v: .17 * grow, bus: b }); }
    if (h && k === (h[2] || 0)) for (const n of h[0]) for (const e of [-6, 6]) a.o({ at: t, w: 'sawtooth', f: M(n), det: e, d: dt * 12 * h[1], a: h[1] < .5 ? .006 : .05, v: .034 * grow, lp: 620 + 700 * low, bus: b, echo: .18 });
    /* литавры и раскаты */
    if (first) drum(.3 * grow, 70); else if (k === 8 && (h || lo)) drum(.2 * grow, 88); if (foot && lo && k === 4) drum(.13 * grow, 96); if (!lo && k > 7) drum(.08 + .03 * (k - 8), 92); if (first && q.n % 8 === (foot ? 2 : 0)) roll(.2, 1.3);
    return dt;
  };
}
