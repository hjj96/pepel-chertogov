'use strict';
/* Бой Полудницы — «Полуденная жатва». Косит низом, и через косу надо прыгать; цепляет крюком того,
   кто держится подальше; водит хоровод; бросает косу солнцем и остаётся без оружия; сеет огонь.
   После затмения у трёх одинаковых фигур одна тень на всех. */
{
  const B = POSE_OF.noon, kf = (n, rows) => sagaLordArt.keyframes(n, B, rows);
  /* ---------- движения ---------- */
  /* коса идёт плашмя над землёй: за спиной → мимо зрителя → перед собой */
  kf('nyMow', [[0, {}], [.22, { ln: 4, hx: -2, hy: 2, tw: -.6, ax: 2, ay: 4, wa: -128, f1x: 4, f2x: -5 }], [.5, { ln: 9, hx: -4, hy: 4, tw: -1, hdx: .6, hdy: .6, nod: 4, ax: -9, ay: 9, ab: -4, wa: -182, flat: .9, f1x: 5, f2x: -8 }, easeOut], [.66, { ln: 10, hx: -4.6, hy: 4.4, tw: -1, hdx: .8, hdy: .8, nod: 5, ax: -10, ay: 9.6, ab: -4, wa: -188, flat: .94, f1x: 5, f1y: -2, f2x: -8 }], [.8, { ln: 11, hx: 6, hy: 4.4, tw: 1, hdx: 1.2, hdy: .6, nod: 7, ax: 17, ay: 10, ab: 3, wa: -344, flat: .94, f1x: 12, f2x: -7, f2p: -.5 }, whipL], [1.02, { ln: 10, hx: 6.4, hy: 4.4, tw: .9, hdx: 1, hdy: .6, nod: 6, ax: 16, ay: 10, ab: 3, wa: -353, flat: .9, f1x: 12, f2x: -7 }], [1.36, { ln: 4, hx: 2, hy: 2, tw: .2, ax: 13, ay: 8, wa: -400, flat: .3, f1x: 9, f2x: -5 }], [1.8, { wa: -442 }]]);
  /* отмашка: лезвие из травы вверх, через рыцаря, за голову */
  kf('nyBack', [[0, { ln: 10, hx: 6, hy: 4.4, tw: .9, hdx: 1, nod: 6, ax: 16, ay: 10, ab: 3, wa: 6, flat: .7, f1x: 12, f2x: -7 }], [.24, { ln: 8, hx: 1, hy: 5, tw: .9, hdx: .6, hdy: .6, nod: 3, ax: 6, ay: 13, ab: 4, wa: 24, f1x: 10, f2x: -6 }, easeOut], [.34, { ln: 8, hx: .4, hy: 5.4, tw: 1, hdx: .6, hdy: .7, nod: 2, ax: 5, ay: 13, ab: 4, wa: 26, f1x: 11, f1y: -2, f2x: -6 }], [.46, { ln: 1, hx: 6, hy: 1, tw: -.5, hdx: .2, nod: -8, ax: 17, ay: -4, ab: 3, wa: -44, f1x: 13, f2x: -6, f2p: -.5 }, whip], [.64, { ln: -5, hx: 4.6, hy: .4, tw: -1, hdx: -.6, nod: -12, ax: 3, ay: -13, ab: 3, wa: -126, f1x: 12, f2x: -6 }, easeOut], [.86, { ln: -4, hx: 3, hy: 1, tw: -.8, nod: -6, ax: 2, ay: -9, ab: 4, wa: -118, f1x: 10, f2x: -5 }], [1.3, {}]]);
  /* крюк: лезвие падает позади цели и тянет её к ногам хозяйки */
  kf('nyHook', [[0, {}], [.4, { ln: -7, hx: -4, hy: 1.4, tw: -1, hdx: -1, nod: -4, ax: -5, ay: -13, ab: -5, wa: -156, f1x: 5, f1y: -2, f2x: -7 }, easeOut], [.74, { ln: -9, hx: -5, hy: 2, tw: -1, hdx: -1, nod: -7, ax: -7, ay: -13, ab: -5, wa: -170, f1x: 7, f1y: -5, f2x: -8 }], [.88, { ln: 11, hx: 11, hy: 4, tw: 1, hdx: 1.6, nod: 9, ax: 21, ay: 1, ab: 2, wa: -18, f1x: 17, f2x: -8, f2p: -.7 }, whip], [.98, { ln: 11, hx: 11, hy: 4.4, tw: 1, hdx: 1.6, nod: 10, ax: 21, ay: 4, ab: 2, wa: -14, f1x: 17, f2x: -8, f2p: -.7 }], [1.24, { ln: -7, hx: -2, hy: 4, tw: -.9, hdx: -.6, nod: 2, ax: 2, ay: 6, ab: 6, wa: -12, f1x: 15, f1p: .3, f2x: -7 }, easeOut], [1.46, { ln: -6, hx: -2.4, hy: 4, tw: -.9, hdx: -.4, nod: 4, ax: 1, ay: 6, ab: 6, wa: -15, f1x: 12, f2x: -7 }], [1.9, {}]]);
  /* бросок: вся спина в замах, рука остаётся вытянутой — зовёт косу обратно */
  kf('nyHurl', [[0, {}], [.34, { ln: 1, hx: -2, hy: 2, tw: -.6, ax: -2, ay: -2, ab: -4, wa: -140, two: .6, bx: 13, by: 4, f1x: 5, f2x: -6 }, easeOut], [.7, { ln: -5, hx: -5, hy: 3.4, tw: -1, hdx: -.6, nod: -3, ax: -13, ay: 3, ab: -4, wa: -186, two: 0, bx: 15, by: 0, op2: .7, f1x: 8, f1y: -4, f2x: -8 }], [.82, { ln: 10, hx: 8, hy: 3, tw: 1, hdx: 1.4, nod: 4, ax: 20, ay: -1, ab: 2, wa: -12, two: 0, bx: -9, by: 4, op1: 1, op2: .6, f1x: 15, f2x: -8, f2p: -.7 }, whip], [1.1, { ln: 6, hx: 6, hy: 2.4, tw: .8, hdx: 1, nod: -3, ax: 18, ay: -3, ab: 2, wa: -18, two: 0, bx: -8, by: 5, op1: 1, op2: .5, f1x: 13, f2x: -7 }], [1.3, { ln: -4, hx: 1, hy: 2.6, tw: -.2, ax: 9, ay: 0, ab: 4, wa: -96, two: .5, f1x: 9, f2x: -6 }, easeOut], [1.7, {}]]);
  /* севец: ладонь к поясу — и широкий полукруг зерна */
  kf('nySow', [[0, {}], [.3, { ln: 4, hx: -1, hy: 1.4, tw: -.4, hdy: .6, nod: 9, ax: -7, ay: 4, ab: 4, wa: -99, two: 0, bx: 3, by: 11, bb: 5, op2: 0 }, easeOut], [.56, { ln: -4, hx: -3, hy: 1.6, tw: -.9, hdx: -.4, nod: -2, ax: -8, ay: 3, ab: 4, wa: -102, two: 0, bx: -7, by: 7, bb: -4, op2: 0, f1x: 5, f2x: -6 }], [.7, { ln: 7, hx: 5, hy: 1.8, tw: .9, hdx: 1.2, nod: 0, ax: -9, ay: 4, ab: 4, wa: -100, two: 0, bx: 19, by: -5, bb: 2, op2: 1, f1x: 12, f2x: -7, f2p: -.5 }, whipL], [.98, { ln: 5, hx: 5, hy: 1.8, tw: 1, hdx: 1, nod: -4, ax: -9, ay: 4, ab: 4, wa: -99, two: 0, bx: 15, by: -12, bb: 3, op2: 1, f1x: 12, f2x: -7 }], [1.5, {}]]);
  /* зов солнца: коса в небо, голова запрокинута */
  kf('nyCall', [[0, {}], [.5, { ln: -5, hx: -.6, hy: -.4, hdx: -.8, nod: -18, ax: 6, ay: -14, ab: 3, wa: -93, two: 0, bx: -10, by: 3, bb: -4, op2: 1, jaw: .3 }, easeOut], [.8, { ln: -6, hx: -.6, hy: -.6, hdx: -1, nod: -23, ax: 6, ay: -15, ab: 3, wa: -91, two: 0, bx: -12, by: 0, bb: -4, op2: 1, jaw: .6 }], [.92, { ln: 4, hx: 2, hy: 2, hdx: 1, nod: 6, ax: 12, ay: 2, ab: 4, wa: -84, two: 0, bx: 16, by: 2, bb: 3, op2: 1, f1x: 8, f2x: -5 }, stab], [1.2, { ln: 3, hx: 2, hy: 1.8, hdx: 1, nod: 3, ax: 12, ay: 3, ab: 4, wa: -84, two: 0, bx: 16, by: 1, bb: 3, op2: 1, f1x: 8, f2x: -5 }], [1.7, {}]]);
  /* последний сноп: серп над головой, потом плашмя в землю */
  kf('nySheaf', [[0, {}], [.5, { ln: -7, hx: -3, hy: .4, tw: -.8, hdx: -1, nod: -12, ax: -2, ay: -15, ab: -4, wa: -140, f1x: 4, f1y: -3, f2x: -6 }, easeOut], [.9, { ln: -8, hx: -3.4, hy: .6, tw: -.9, hdx: -1, nod: -14, ax: -3, ay: -15, ab: -4, wa: -146, f1x: 5, f1y: -4, f2x: -6 }], [1.02, { ln: 11, hx: 7, hy: 5, tw: .8, hdx: 1.6, hdy: .6, nod: 12, ax: 18, ay: 8, ab: 3, wa: -18, f1x: 14, f2x: -7, f2p: -.6 }, whip], [1.3, { ln: 10, hx: 7, hy: 5, tw: .8, hdx: 1.4, hdy: .6, nod: 11, ax: 17, ay: 9, ab: 3, wa: -18, f1x: 14, f2x: -7 }], [1.8, {}]]);
  VORTEX.noon = { t0: .5, t1: 1.72, end: 2.2, turns: 3, from: pose({ ...B, wa: 278 }), y: -3, hy: 2.6, r: 12, len: 51, ry: 11, two: 1, to: pose(B) };

  /* хоровод: коса уходит назад через голову, дальше крутится вокруг неё. Углы держим без скачка через ноль: за спиной всегда отрицательные */
  const COIL = { ...vortexOf('noon', .5), wa: -184 }, whirl = t => { if (t <= .5) return mixPose(pose(B), COIL, easeOut(t / .5)); const p = vortexOf('noon', t); if (p.wa > 88) p.wa -= 360; if (p.ring) p.ring.th = .62; return p; };
  /* ---------- коса, которая летает ---------- */
  const SPINS = 24, wheel = i => made('noonwheel' + i, () => { const W = sagaLordArt.tools.harvestTool(), b = new Buf(104, 104); b.blitRot(W.b, 52, 52, W.px + 40, W.py + 9, i / SPINS * TAU); b.outline(EDGE); return b.canvas(); });
  /* следы лезвия: две дуги света позади острия */
  const wheelArc = (x, y, a, v) => { for (let k = 0; k < 2; k++) for (let i = 0; i < 16; i++) { const q = a - i * .085 - k * .06, r = 27 - k * 6; g.globalAlpha = (1 - i / 16) * (k ? .22 : .5) * v; g.fillStyle = k ? '#ffb64a' : '#fff3c4'; g.fillRect(rn(x + Math.cos(q) * r), rn(y + Math.sin(q) * r), 2, 2); } g.globalAlpha = 1; };
  const bladeDraw = (q, X, Y) => { const a = q.a % TAU, x = X(q.x), y = Y(q.y), i = ((rn(a / TAU * SPINS) % SPINS) + SPINS) % SPINS; /* черенок уходит в рожь, а не под землю */ g.save(); g.beginPath(); g.rect(x - 60, -40, 120, rn(Y(ground(q.x))) + 43); g.clip(); wheelArc(x, y, a + .5, 1); g.drawImage(wheel(i), x - 52, y - 52); g.restore(); };
  const bladeGlow = (q, SX, SY) => glowAt(g, SX(q.x), SY(q.y), q.stuck ? 22 : 38, '255,196,92', q.stuck ? .22 : .42);
  function hurl(f) {
    const d = f.face, hot = duelHot(f), far = clamp(Math.abs(P.x - f.x) + 62, 120, 236), to = clamp(f.x + d * far, ARENA.x0 + 8, ARENA.x1 - 12);
    f.armless = true; snd('axeCatch', f.x, .7);
    f.disc = duelPut({ tag: 'disc', x: f.x + d * 34, y: f.y - 24, x0: f.x + d * 34, x1: to, d, a: 0, legs: 0, n: 0, out: .62 + Math.abs(to - f.x) / 420, whirr: 0, hung: 0,
      step(q, dt) {
        if (f.dead) return true; if (q.stuck) { q.life += dt; return !f.armless; }
        q.a += dt * 21 * q.d; if ((q.whirr -= dt) < 0) { q.whirr = .15; snd('swing', q.x, .42); }
        const was = q.x;
        if (!q.home) { const u = clamp(q.t / q.out, 0, 1); q.x = lerp(q.x0, q.x1, 1 - (1 - u) * (1 - u)); q.y = ground(q.x) - lerp(24, 15, u); if (u >= 1) { q.hung += dt; if (q.hung > (hot ? .1 : .2)) { q.home = true; q.beat = 1; f.beat++; snd('swing2', q.x, .8); q.v = 60; } } }
        else { q.v = Math.min(330, q.v + dt * 760); const dx = f.x - q.x, n = Math.sign(dx) * Math.min(Math.abs(dx), q.v * dt); q.x += n; q.y = ground(q.x) - lerp(15, 25, smooth(1 - Math.abs(dx) / 120)); if (Math.abs(f.x - q.x) < 15) { f.armless = false; f.disc = null; snd('axeCatch', f.x); FX.sparks(f.x + f.face * 12, f.y - 26, f.face, 6); if (f.state === 'attack') f.begin('recover', .46); return true; } }
        ryeMow(northR(), Math.min(was, q.x) - 16, Math.max(was, q.x) + 16, q.y - 6, q.y + 24, Math.sign(q.x - was) || q.d, { foe: true });
        if (Math.random() < dt * 30) part(q.x + rnd(-18, 18), q.y + rnd(-14, 14), rnd(-20, 20), rnd(-30, 6), rnd(.3, .7), pick(C.ember), { g: -12, drag: 2 });
        if (q.hitN === (q.home ? 1 : 0) || Math.abs(P.x - q.x) > 20) return false;
        /* вперёд летит над самой травой — можно перепрыгнуть; обратно — на уровне груди */
        const r = duelBurn(f, 'fire', { x: q.x - Math.sign(q.x - was || q.d) * 14, dmg: rn((q.home ? 24 : 22) * (hot ? 1.1 : 1)), stam: 26, push: 90, parry: true, low: !q.home, cut: 4 });
        if (r === 'none') return false; q.hitN = q.home ? 1 : 0; if (r === 'parry') ground0(f, q); return false;
      },
      front: bladeDraw, glow: bladeGlow });
  }
  /* отбитая коса втыкается в землю: хозяйка бежит за ней с пустыми руками */
  function ground0(f, q) {
    const d = Math.sign(q.x - f.x) || 1; q.stuck = true; q.life = 0; const to = clamp(P.x + d * 46, ARENA.x0 + 14, ARENA.x1 - 16); q.x = to; q.y = ground(to) - 19; q.a = (d > 0 ? .9 : Math.PI - .9); q.front = bladeStuck; FX.stone(to, ground(to) - 2, 8, 60); FX.ring(to, q.y, 30, '#ffe08a', .3); snd('boltStick', to); snd('clang', to, .8); shake(2);
    f.poise -= 20; f.begin('fetch', 4); lordSpeak(f, 'empty');
  }
  const bladeStuck = (q, X, Y) => { const x = X(q.x), y = Y(q.y), i = ((rn(q.a / TAU * SPINS) % SPINS) + SPINS) % SPINS, w = Math.sin(q.life * 34) * Math.exp(-q.life * 5) * 2; g.drawImage(wheel(i), x - 52 + rn(w), y - 52); };

  /* ---------- горящее зерно ---------- */
  const SEED = ['#ffe9a6', '#ffb648', '#f0762a', '#a8401e'];
  function grainFall(f, d, n, gap, from, hot) {
    for (let i = 0; i < n; i++) { const x = f.x + d * (from + i * gap); if (x < ARENA.x0 + 4 || x > ARENA.x1 - 4) continue; const T = .34 + i * .07, x0 = f.x + d * 18, y0 = f.y - 42, seed = hash2(i, f.beat, 71);
      duelPut({ tag: 'flame', x, lit: 0, seed, T, x0, y0, hitT: 0, life: hot ? 2.7 : 2.2,
        step(q, dt) {
          if (f.dead) return true; if (q.t < q.T) return false; if (!q.lit) { q.lit = 1; snd('flame', x, .32); ryeMow(northR(), x - 5, x + 5, ground(x) - 12, ground(x), d, { foe: true }); for (let j = 0; j < 5; j++) part(x + rnd(-4, 4), ground(x) - 3, rnd(-26, 26), rnd(-70, -16), rnd(.3, .6), pick(C.ember), { g: 120 }); }
          const age = q.t - q.T; if (age > q.life) return true; q.hitT -= dt; if (age > .3 && age < q.life - .25 && q.hitT <= 0 && duelIn(x, 6, -2, 15)) { q.hitT = .6; duelBurn(f, 'fire', { x: x - Math.sign(P.x - x || 1) * 2, dmg: 13, stam: 16, push: 46, unblock: true, low: true }); }
          return false;
        },
        front(q, X, Y) {
          if (q.t < q.T) { const u = q.t / q.T, px = lerp(q.x0, x, u), py = lerp(q.y0, ground(x), u) - Math.sin(u * Math.PI) * 34; for (let j = 0; j < 4; j++) { g.globalAlpha = 1 - j * .24; g.fillStyle = SEED[j]; const v = u - j * .05; if (v > 0) { const a = lerp(q.x0, x, v), b = lerp(q.y0, ground(x), v) - Math.sin(v * Math.PI) * 34; g.fillRect(rn(X(a)), rn(Y(b)), j ? 1 : 2, j ? 1 : 2); } } g.globalAlpha = 1; return; }
          const age = q.t - q.T, k = smooth(age / .34) * (1 - smooth((age - q.life + .4) / .4)), x1 = X(x), y1 = Y(ground(x)) + 2; if (k > .04) fireSm.put(x1, y1, q.seed * 9, k * (.62 + .3 * q.seed));
        },
        glow(q, SX, SY) { const age = q.t - q.T; if (age < 0) return; const k = smooth(age / .34) * (1 - smooth((age - q.life + .4) / .4)); glowAt(g, SX(x), SY(ground(x) - 8), 26, '255,138,52', .34 * k * (.85 + .15 * Math.sin(G.ft * 17 + q.seed * 9))); } });
    }
  }
  /* ---------- полуденный луч ---------- */
  function sunbeam(f) {
    const hot = duelHot(f), d = P.x > (ARENA.x0 + ARENA.x1) / 2 ? -1 : 1, x0 = d > 0 ? ARENA.x0 + 16 : ARENA.x1 - 16; snd('gem1', f.x); snd('flame', x0, .6);
    duelPut({ tag: 'ray', x: x0, v: 0, hitT: 0, life: 5.2, w: 13, trail: 0,
      step(q, dt) {
        if (f.dead || q.t > q.life) return true; const dir = Math.sign(P.x - q.x) || 1, top = hot ? 84 : 72; q.v = clamp(q.v + dir * dt * 92, -top, top); if (q.t > .7) q.x = clamp(q.x + q.v * dt, ARENA.x0 + 4, ARENA.x1 - 4); q.hitT -= dt;
        if (Math.floor(q.x / 9) !== q.trail && q.t > .7) { q.trail = Math.floor(q.x / 9); ryeMow(northR(), q.x - 4, q.x + 4, ground(q.x) - 12, ground(q.x), dir, { foe: true, burns: true }); }
        if (Math.random() < dt * 26) part(q.x + rnd(-9, 9), ground(q.x) - rnd(1, 5), rnd(-10, 10), rnd(-46, -14), rnd(.4, .9), pick(C.ember), { g: -20, drag: 1.4 });
        if (q.t > .8 && q.t < q.life - .3 && q.hitT <= 0 && Math.abs(P.x - q.x) < q.w - 1) { q.hitT = .55; duelBurn(f, 'fire', { x: q.x - dir * 3, dmg: 14, stam: 18, push: 60, unblock: true }); } return false;
      },
      back(q, X, Y) { const k = this.k(q), x = X(q.x), y = Y(ground(q.x)); if (k < .02) return; const w = q.w * k; for (let i = 0; i < 3; i++) { const r = w * [1, .66, .3][i]; g.globalAlpha = [.15, .2, .27][i] * k; g.fillStyle = ['#ffb04a', '#ffd27a', '#fff1c0'][i]; g.beginPath(); g.moveTo(rn(x - r - 16 - i * 4), -2); g.lineTo(rn(x + r - 30 + i * 2), -2); g.lineTo(rn(x + r), y + 2); g.lineTo(rn(x - r), y + 2); g.fill(); } g.globalAlpha = 1; },
      k(q) { return smooth(q.t / .7) * (1 - smooth((q.t - q.life + .4) / .4)) * (.94 + .06 * Math.sin(G.ft * 13)); },
      front(q, X, Y) { const k = this.k(q), x = X(q.x), y = Y(ground(q.x)) + 2; for (const i of [-1, 1, 0]) if (k > .05) fireSm.put(x + i * 7, y, i * .31 + .5, k * (i ? .34 : .5)); for (let i = 0; i < 7; i++) { const u = (G.ft * .22 + hash2(i, 5, 7)) % 1; g.globalAlpha = k * Math.sin(u * Math.PI) * .8; g.fillStyle = '#ffe3a0'; g.fillRect(rn(x - 9 + 18 * hash2(i, 9, 2) - u * 9 + 4), rn(y - 110 + u * 96), 1, 1); } g.globalAlpha = 1; },
      glow(q, SX, SY) { const k = this.k(q), x = SX(q.x), y = SY(ground(q.x)); for (let i = 0; i < 5; i++) glowAt(g, x - i * 5, y - 8 - i * 34, 30 + i * 3, '255,190,96', (i ? .22 : .42) * k); } });
  }

  /* ---------- марево ---------- */
  /* уходит в марево и выходит с той стороны, куда рыцарь не смотрит */
  const slip = f => { const hot = duelHot(f), back = northArenaX(P.x - P.face * 52, 25), x = Math.abs(back - P.x) < 34 ? northArenaX(P.x + P.face * 54, 25) : back; f.x = x; f.y = ground(x); f.face = f.toP(); f.targetX = P.x; f.vx = 0; snd('swing', x, .8); for (const a of f.copies || []) a.wrap = G.ft; if (hot) duelTwist(f); };
  const duelTwist = f => { for (const a of f.copies || []) a.face = 0; };
  const sliding = (f, u) => { const at = .34; if (!f.slipped && u >= at) { f.slipped = true; slip(f); } f.haze = u < at ? smooth(u / at) : 1 - smooth((u - at) / .24); };

  /* ---------- последний сноп: три косы бьют в землю по очереди ---------- */
  const SHEAF = [.16, .5, .84], sheafT = 1.94;
  function sheafStart(f) { f.order = [0, 1, 2].sort(() => Math.random() - .5); f.waves = 0; }
  /* чья очередь: 0 — сама, 1 и 2 — миражи */
  const sheafOf = (f, i) => SHEAF[f.order ? f.order[i] : i] * sheafT, sheafClip = (f, i) => { if (f.state === 'wind') return f.anim * .9; const tau = f.t - sheafOf(f, i); return tau < 0 ? .9 : tau < .12 ? lerp(.9, 1.02, tau / .12) : lerp(1.02, 1.3, clamp((tau - .12) / .4, 0, 1)); };
  function sheafMove(f) {
    const who = [f, ...(f.copies || [])];
    for (let i = 0; i < who.length; i++) { const T = sheafOf(f, i), a = who[i], bit = 1 << i, pre = 8 << i; if (!(f.waves & pre) && f.t > T - .34) { f.waves |= pre; a.glowT = f.t; snd('glint', a.x, .9); } if (!(f.waves & bit) && f.t > T + .1) { f.waves |= bit; const d = Math.sign(P.x - a.x) || 1, x = a.x + d * 44; snd('slam', x, .5); shake(1.6); FX.dust(x, 8, 14, 50); f.beat++; duelWave(f, { x, d, v: 216, dmg: rn(21 * DUEL.noon.sting) }); ryeMow(northR(), Math.min(a.x, x), Math.max(a.x, x), a.y - 12, a.y, d, { foe: true, burns: true }); } }
  }

  /* ---------- таблица ---------- */
  const mow = (f, i, h) => { const a = f.x + f.face * 12, b = f.x + f.face * (h.hi ?? 72); ryeMow(northR(), Math.min(a, b), Math.max(a, b), f.y - 15, f.y, f.face, { foe: true }); };
  const inHot = f => duelHot(f) > 0;
  DUEL.noon = {
    music: 'noonday', kind: 'steel', power: 1.15, sting: 1.22, regen: 7, quick: .92, haste: 1.14, ownGlint: true, breath: ['#8a7a5c', '#b7a47c', '#d8c8a0'],
    surge: [[2, 4], [3, 5]], puff: [1.12, .92], gap: [.14, .07], sip: [.62, .74], keep: [[44, 70], [42, 66]],
    moves: {
      reap: { near: [0, 84], w: 2.6, wind: .66, quick: .44, act: .5, cool: .42, dmg: 26, low: true, stam: 26, lo: -18, hi: 74, step: 88, stop: 52, gap: 27, dash: [[.02, .3, 20]], cut: .74, warn: .3, on: mow, next: [['back', .62], ['hook', .24, f => f.dist() > 44 || inHot(f)]] },
      back: { near: [0, 78], w: .5, wind: .5, quick: .36, act: .46, cool: .4, dmg: 23, stam: 28, lo: -6, hi: 72, gap: 27, dash: [[.05, .3, 12]], cut: .82, warn: .24, next: [['reap', .34, inHot], ['whirl', .22, inHot]] },
      hook: { near: [40, 98], w: f => f.dist() > 56 ? 1.7 : .7, wind: .94, quick: .62, act: .78, cool: .62, unblock: true, dmg: 17, stam: 30, hits: [{ at: .2, win: .2, lo: 34, hi: 90 }], push: -210, dash: [[.02, .26, 16]], warn: .34, hang: [.72, .22, .18, .34], cut: .86, on: mow, after: (f, i, r) => { f.caught = r === 'hit'; if (f.caught) { P.air || (P.vx = Math.sign(f.x - P.x) * 210); snd('hookCast', P.x, .7); } }, next: [['reap', .94, f => f.caught, .46], ['back', .4, null, .4]] },
      whirl: { near: [0, 128], cd: 9, w: f => .9 + duelHot(f) * .5, wind: .72, quick: .58, act: 1.24, cool: .7, dmg: 15, stam: 24, lo: -60, hi: 66, round: true, push: 70, hits: [{ at: .22 }, { at: .45 }, { at: .68 }, { at: .97, dmg: 26, stam: 38, push: 150, heavy: true, hi: 70 }], dash: [[.08, .92, 118]], gap: 24, warn: .32, on: (f, i, h) => { mow(f, i, h); ryeMow(northR(), f.x - 60, f.x + 60, f.y - 15, f.y, f.face, { foe: true }); } },
      disc: { near: [84, 999], cd: 8, w: 1.6, wind: .74, quick: .5, act: 4, cool: .5, hits: [], warn: .32, start: f => { f.disc = null; }, move: (f, u, dt) => { if (!f.disc && f.t > .12 && !f.threw) { f.threw = true; hurl(f); } if (f.threw && !f.disc && !f.armless && f.t > .3) f.begin('recover', .46); }, go: f => { f.threw = false; } },
      /* тает и собирается в дальнем углу: оттуда бросает косу и сеет */
      flit: { near: [0, 100], cd: 8, w: 1.5, wind: .44, act: .2, cool: .2, hits: [], dim: true, mute: true, fixed: true, start: f => { f.slipped = false; snd('swift', f.x, .5); }, winding: (f, u) => { f.haze = smooth(u / .86); }, go: f => { const far = s => clamp(P.x + s * rnd(128, 168), ARENA.x0 + 30, ARENA.x1 - 30), a = far(1), b = far(-1); f.x = Math.abs(a - P.x) > Math.abs(b - P.x) ? a : b; f.y = ground(f.x); f.face = f.toP(); for (const q of f.copies || []) q.wrap = G.ft; }, move: (f, u) => { f.haze = 1 - smooth(u); }, done: f => { f.haze = 0; }, next: [['disc', .5, f => f.lastDisc !== f.beat, .56], ['grain', .6, null, .5], ['disc', 1, null, .56]] },
      grain: { near: [30, 250], cd: 8, w: 1.1, wind: .6, quick: .5, act: .5, cool: .36, hits: [{ at: .28, free: true }], dim: true, on: f => { const hot = duelHot(f); snd('straw', f.x, .8); snd('flame', f.x, .5); grainFall(f, f.face, hot ? 7 : 6, 29, 36, hot); if (hot) grainFall(f, -f.face, 4, 31, 30, hot); }, next: [['reap', .5, (f, d) => d < 92]] },
      mirage: { near: [0, 999], cd: 6.4, w: 1.5, wind: .98, quick: .78, act: .5, cool: .42, dmg: 27, stam: 34, lo: -22, hi: 76, lock: .8, warn: .3, start: f => { f.slipped = false; snd('swift', f.x, .5); }, winding: sliding, go: f => { f.haze = 0; }, on: mow, cut: .8, next: [['back', .46], ['mirage', .3, inHot, .78]] },
      high: { near: [58, 190], cd: 5, w: 1.2, wind: .86, quick: .7, act: .78, cool: .6, unblock: true, dmg: 32, stam: 44, leap: [0, .3, 59, 30], hits: [{ at: .295, lo: -46, hi: 84, heavy: true }], fell: true, warn: .36, hang: [.66, .2, .16, .3], on: mow, cut: .9, next: [['whirl', .34, inHot, .6]] },
      ray: { near: [0, 999], cd: 15, cold: true, when: f => f.hp < f.hpMax * .84, w: 3, wind: .84, act: .5, cool: .3, hits: [{ at: .28, free: true }], dim: true, on: f => { sunbeam(f); f.surge = 3; } },
      sheaf: { near: [0, 999], cd: 13, hot: true, w: 2.1, wind: .8, act: sheafT, cool: .7, hits: [], dim: true, mute: true, fixed: true, start: sheafStart, move: sheafMove },
    },
    thirst: (f, d) => d < 96 && d > 34 ? ['hook', .5] : d <= 34 ? ['reap', .42] : inHot(f) ? ['mirage', .7] : ['disc', .46],
    far: (f, d) => d > 150 ? 'mirage' : 'high',
    states: {
      /* бежит за косой */
      fetch(f, dt) { const q = f.disc; if (!q) { f.armless = false; f.begin('move', 1); return; } const dx = q.x - f.x; f.face = Math.sign(dx) || f.face; if (f.t > .42) { f.vx = lerp(f.vx || 0, f.face * 104, 1 - Math.exp(-9 * dt)); f.x = northArenaX(f.x + Math.sign(dx) * Math.min(Math.abs(dx), Math.abs(f.vx) * dt), 12); } f.y = ground(f.x); if (Math.abs(dx) < 11 || f.t > 3.9) { f.armless = false; f.disc = null; snd('axeCatch', f.x); FX.dust(q.x, 6, 8, 40); f.face = f.toP(); duelGo(f, 'back', .5); } },
    },
    tick(f) { if (f.state !== 'wind' && f.haze) f.haze = Math.max(0, f.haze - .08); if (f.armless && !f.disc) f.armless = false; },
    end(f) { f.armless = false; },
    /* миражи повторяют её, но в последнем снопе у каждого свой черёд */
    double(a, e) { if (e.action === 'sheaf' && (e.state === 'attack' || e.state === 'wind')) a.turn3 = 1 + Math.max(0, e.copies.indexOf(a)); else a.turn3 = 0; a.haze = e.haze; a.armless = e.armless; a.order = e.order; },
  };
  duelClips('noon', {
    reap: ['nyMow', .66, .8, 1.02], back: ['nyBack', .34, .46, .64], hook: ['nyHook', .74, .88, 1.3, { map: u => u < .2 ? lerp(.74, .88, u / .2) : u < .36 ? lerp(.88, .98, (u - .2) / .16) : lerp(.98, 1.4, (u - .36) / .64) }],
    whirl: ['nyWhirl', VORTEX.noon.t0, 1, VORTEX.noon.t1, { flow: true, len: VORTEX.noon.end, pose: whirl }], disc: ['nyHurl', .7, .82, 1.1, { map: (u, e) => e.t < .12 ? lerp(.7, .82, e.t / .12) : lerp(.82, 1.1, smooth((e.t - .12) / .3)) }],
    grain: ['nySow', .56, .7, .98], mirage: ['noReap', .72, .86, 1.15], high: [sagaLordArt.lords.noon.leap[0], .86, 1.06, 1.4], ray: ['nyCall', .8, .92, 1.2],
    sheaf: ['nySheaf', .9, 1.02, 1.3, { map: (u, e) => sheafClip(e, e.turn3 || 0) }],
  });

  /* ---------- жатвенная песня: шесть восьмых, бубен и ладоши, голос зовёт, хор отвечает ---------- */
  const LINE = [[0, 69, 5], [5, 67, 1], [6, 65, 3], [9, 64, 3], [12, 62, 5], [17, 60, 1], [18, 62, 6], [24, 65, 3], [27, 67, 3], [30, 69, 5], [35, 72, 1], [36, 70, 3], [39, 69, 3], [42, 67, 6], [48, 69, 3], [51, 70, 3], [54, 69, 3], [57, 67, 3], [60, 65, 3], [63, 64, 3], [66, 62, 6], [72, 60, 3], [75, 62, 3], [78, 57, 6], [84, 62, 10]], ROOT = [38, 38, 34, 36, 38, 38, 31, 33, 38, 41, 34, 36, 31, 33, 38, 38];
  MUSIC.noonday = (a, t, i) => {
    const b = a.mus, f = G.foes.find(q => q.saga === 'noon'), hot = f ? f.phase >= 2 : false, k = i % 96, s = i % 6, bar = k / 6 | 0, R = ROOT[bar], dt = hot ? .137 : .169;
    const drum = (v, F = 92, d = .32) => { a.o({ at: t, f: F, f2: F * .46, d, v, bus: b, echo: .16 }); a.n({ at: t, type: 'lowpass', f: 720, d: .05, v: v * .34, bus: b }); };
    /* колёсная лира гудит без остановки */
    if (s === 0 && bar % 2 === 0) for (const [m, v] of [[38, .085], [45, .05], [50, .026]]) for (const d of [-6, 7]) a.o({ at: t, w: 'sawtooth', f: M(m), det: d, d: dt * 14, a: dt * 2, v, lp: m > 44 ? 620 : 300, bus: b });
    if (s === 0) drum(.74); if (s === 3) drum(.46, 124, .24); if (hot ? s === 2 || s === 5 : s === 5 && bar % 2) drum(.24, 168, .13);
    /* ладоши и коса по траве */
    if (s === 3 && (hot || bar % 4 > 1)) for (const j of [0, .012, .023]) a.n({ at: t + j, f: 1900, q: 1.4, d: .05, v: .1, bus: b, echo: .25 });
    if (s === 0 && bar % 2 || hot && s === 3 && !(bar % 2)) a.n({ at: t, f: 5200, f2: 1500, q: 1.6, d: .26, a: .06, v: .075, bus: b });
    /* кузнечики в полдень; в затмение смолкают */
    if (!hot) a.n({ at: t, f: 6400, q: 9, d: dt * .6, a: dt * .3, v: .016 + .01 * Math.sin(i * .13), bus: b }); else for (const m of [0, 7, 12, 7, 15, 12].slice(s, s + 1)) a.o({ at: t, w: 'triangle', f: M(R + 24 + m), d: .2, v: .06, bus: b, echo: .3 });
    if (s === 0 || s === 3 || hot && s === 5) for (const d of [-7, 7]) a.o({ at: t, w: 'sawtooth', f: M(R + (s === 5 ? 7 : 0)), det: d, d: dt * (s ? 1.6 : 2.4), v: .08, lp: hot ? 760 : 480, bus: b });
    const q = LINE.find(e => e[0] === k), two = hot || (i / 96 | 0) % 2;
    if (q) { const v = .088; a.o({ at: t, w: 'triangle', f: M(q[1]), d: dt * q[2] * 1.15, a: .05, v, bus: b, echo: .5 }); for (const d of [-8, 8]) a.o({ at: t, w: 'sawtooth', f: M(q[1]), det: d, d: dt * q[2], a: .06, v: v * .3, lp: 1500, bus: b, echo: .3 }); if (two && q[2] > 2) for (const d of [-5, 6]) a.o({ at: t, w: 'sawtooth', f: M(q[1] - (q[1] % 12 === 9 || q[1] % 12 === 4 ? 4 : 5)), det: d, d: dt * q[2], a: .08, v: .034, lp: 1000, bus: b, echo: .3 }); }
    /* хор в затмение: низкий рог и выкрик на исходе строки */
    if (hot && s === 0 && bar % 4 === 0) for (const m of [R, R + 7, R + 12]) for (const d of [-9, 9]) a.o({ at: t, w: 'sawtooth', f: M(m), det: d, d: dt * 11, a: .12, v: .05, lp: 720, bus: b, echo: .3 });
    if (hot && s === 3 && bar % 4 === 3) { a.n({ at: t, f: 980, q: 2.4, d: .2, a: .02, v: .14, bus: b, echo: .5 }); for (const m of [57, 62]) a.o({ at: t, w: 'sawtooth', f: M(m), f2: M(m - 2), d: .22, a: .02, v: .05, lp: 1300, bus: b, echo: .5 }); }
    return dt;
  };
}
