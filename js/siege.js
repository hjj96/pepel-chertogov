'use strict';
/* Бой Осадного великана — «Башня на плечах». Он носит её так давно, что забыл, как стоят прямо. Таран у него под мышкой,
   на спине чужая стража: сверху бьют из луков, а кто зайдёт сзади, тому льют на голову смолу. По удару в камень
   с того берега отвечают катапульты, и валуны остаются лежать: на разбеге великан о них спотыкается, а тараном шлёт обратно.
   Свои тянут канаты. Чем больше достаётся его ногам, тем скорее он встанет на колено — и тогда по лестнице наверх, сбивать скобы.
   Во второй половине стража прыгает в реку, а башня горит прямо на нём: он трясёт её, как мокрый пёс, и мечет щиты с борта. */
{
  const T = sagaLordArt.tools, { step, unit, orb, stroke, dot } = T, L = sagaLordArt.lords.siege, PI = Math.PI;
  const G0 = { hy: 1.3, ln: 3, hdx: 1.5, ax: 2.4, ay: 13, wa: 4, bx: 15, by: 9, two: 1, tw: .14, f1x: -7.9, f2x: 8.2, nod: 7 }, kf = (n, rows) => sagaLordArt.keyframes(n, G0, rows);
  const hot = f => f.phase >= 2, gy = x => ground(x), env = (u, a, b, c, d) => step(a, b, u) * (1 - step(c, d, u)), crew = f => !f.crewGone && (f.lashes || 0) < 2, near = (a, b) => (f, d) => d > a && d < b;
  const DUSTY = ['#8b7c66', '#6b5d4c', '#a8987c', '#4b4036'].map(hex), SMOKE = ['#1b1615', '#2a2321', '#3b312d'].map(hex), WET = ['#8fa6a4', '#c3d2c9', '#5f7d80', '#e8efe2'].map(hex);

  /* ---------- движения ---------- */
  /* «И раз! И два!» — первый толчок короткий, второй со всего шага */
  const BACK = { hx: -6, hy: 4.4, ln: -4.6, tw: -1, ax: -10, ay: 5, wa: 11, nod: 6, f1x: -10, f2x: 6, jaw: .35 }, PUSH = { hx: 4, hy: 3, ln: 6, tw: .8, ax: 10.4, ay: 9, wa: 11, nod: 12, f1x: -6, f2x: 10, jaw: .75 };
  kf('sgHeave', [[0, {}], [.3, { hx: -3, hy: 3, ln: 2, ax: -3, ay: 8, wa: -10, nod: 4, f1x: -8 }, easeOut], [.62, BACK], [.76, PUSH, whip], [.94, { ...PUSH, hx: 3, ln: 5 }], [1.22, { ...BACK, hx: -7, hy: 5.4, ln: -6, ax: -11, wa: 13, f1x: -11, jaw: .5 }, easeOut], [1.34, { ...BACK, hx: -7.4, hy: 5.6, ln: -6.4, ax: -11.4, wa: 13.5, f1x: -11, jaw: .55 }], [1.48, { hx: 7, hy: 4.2, ln: 9, tw: 1, ax: 11.6, ay: 9, wa: 9, nod: 15, f1x: -9, f2x: 13, jaw: 1 }, whip], [1.84, { hx: 6, hy: 4.2, ln: 8, tw: .9, ax: 10.6, ay: 10, wa: 13, nod: 16, f1x: -8, f2x: 12, jaw: .4 }], [2.46, {}]]);
  /* клыком вдоль камня и вверх */
  kf('sgTusk', [[0, {}], [.34, { hx: -3, hy: 4.6, ln: 5, tw: -.5, ax: -4, ay: 11, wa: 40, nod: 13, f1x: -9, jaw: .2 }, easeOut], [.66, { hx: -5, hy: 6.4, ln: 7, tw: -.8, ax: -6, ay: 11, wa: 50, nod: 18, f1x: -11, f2x: 6, jaw: .35 }], [.78, { hx: 2, hy: 5.6, ln: 8, tw: .3, ax: 7, ay: 11, wa: 33, nod: 14, f1x: -9, f2x: 10, jaw: .6 }, whip], [.9, { hx: 5, hy: 1.6, ln: -4, tw: .8, ax: 13, ay: 3, wa: -42, nod: -12, f1x: -7, f2x: 11, jaw: 1 }, easeOut], [1.22, { hx: 4, hy: 1.4, ln: -5, tw: .7, ax: 12, ay: 2, wa: -50, nod: -15, f1x: -7, f2x: 11, jaw: .6 }], [1.95, {}]]);
  /* топот: поднял ногу повыше — и в камень */
  const UP2 = { hx: -4, hy: -.4, ln: -5, tw: -.1, ax: 0, ay: 11, wa: -14, nod: -4, f1x: -6.5, f2x: 8.4, f2y: -13.5, jaw: .4 }, DN2 = { hx: 2.4, hy: 4.6, ln: 7, ax: 4, ay: 13.5, wa: 11, nod: 17, f1x: -7, f2x: 8.8, f2y: 0, jaw: .85 }, UP1 = { hx: 4.4, hy: -.2, ln: 4, tw: .3, ax: 2, ay: 11, wa: -10, nod: -2, f1x: -7.2, f1y: -12.5, f2x: 7, jaw: .4 }, DN1 = { hx: -1, hy: 4.6, ln: 8, ax: 4, ay: 13.5, wa: 11, nod: 18, f1x: -8.4, f1y: 0, f2x: 8, jaw: .85 };
  kf('sgStomp', [[0, {}], [.3, { ...UP2, f2y: -9, hy: .6 }, easeOut], [.5, UP2], [.6, DN2, whip], [.78, { ...DN2, hy: 3.4, nod: 12 }], [1.01, UP1, easeOut], [1.12, DN1, whip], [1.3, { ...DN1, hy: 3.4, nod: 12 }], [1.53, { ...UP2, f2y: -15 }, easeOut], [1.64, { ...DN2, hy: 5.6, ln: 9, nod: 20, jaw: 1 }, whip], [1.86, { ...DN2, hy: 3.8, nod: 14, jaw: .4 }], [2.46, {}]]);
  /* пяткой назад, не глядя */
  kf('sgHeel', [[0, {}], [.24, { hx: 3, hy: 1.8, ln: 9, tw: .2, ax: 5, ay: 12, wa: 10, nod: 13, f1x: -4, f1y: -7, f2x: 6 }, easeOut], [.42, { hx: 4.6, hy: 2, ln: 13, tw: .3, ax: 6, ay: 12, wa: 13, nod: 17, f1x: -1, f1y: -10, f2x: 6, jaw: .3 }], [.53, { hx: 3.4, hy: 1.2, ln: 19, tw: .4, ax: 7, ay: 11, wa: 15, nod: 2, f1x: -21, f1y: -9, f2x: 6, jaw: .95 }, whip], [.72, { hx: 3, hy: 1.4, ln: 17, ax: 7, ay: 11, wa: 14, nod: 4, f1x: -20, f1y: -7, f2x: 6, jaw: .6 }], [1.3, {}]]);
  /* трясёт башню */
  kf('sgShake', [[0, {}], [.34, { hx: -2, hy: 6, ln: 10, ax: 3, ay: 13, wa: 16, nod: 20, f1x: -10, f2x: 10 }, easeOut], [.6, { hx: -2, hy: 7.4, ln: 12, ax: 3, ay: 13, wa: 18, nod: 24, f1x: -10.5, f2x: 10.5, jaw: .3 }], [.72, { hx: 0, hy: 1.6, ln: -4, ax: 5, ay: 11, wa: 6, nod: -10, f1x: -10, f2x: 10.5, jaw: 1 }, whip], [1.8, { hx: 0, hy: 2, ln: -2, ax: 5, ay: 11, wa: 8, nod: -6, f1x: -10, f2x: 10.5, jaw: .8 }], [2.5, {}]]);
  /* левой рукой сорвал щит с борта — и от плеча */
  kf('sgDisc', [[0, {}], [.3, { two: 0, hx: -2, hy: 1.6, ln: -3, tw: -.5, ax: 3, ay: 13, wa: 12, bx: -5, by: -15, bb: 1, nod: -6, op2: 1 }, easeOut], [.44, { two: 0, hx: -2.4, hy: 1.8, ln: -4, tw: -.6, ax: 3, ay: 13, wa: 12, bx: -7, by: -16, bb: 1, nod: -8, op2: 0 }], [.68, { two: 0, hx: -5, hy: 4, ln: -6, tw: -1, ax: 2, ay: 13, wa: 15, bx: -12, by: 2, bb: 1, nod: 2, f1x: -10, jaw: .4, op2: 0 }, easeOut], [.8, { two: 0, hx: 4, hy: 3.6, ln: 9, tw: 1, ax: 1, ay: 14, wa: 19, bx: 21, by: 5, bb: -1, nod: 9, f2x: 11, jaw: .9, op2: 1 }, whip], [1.06, { two: 0, hx: 3.4, hy: 3.4, ln: 8, tw: .8, ax: 1, ay: 14, wa: 18, bx: 18, by: 9, bb: -1, nod: 11, f2x: 10.5, jaw: .4, op2: 1 }], [1.7, {}]]);
  /* покосился через плечо: сейчас будет весело */
  kf('sgPeek', [[0, {}], [.3, { hx: 1, hy: 2, ln: 6, tw: -.5, hdx: -1.6, nod: -4, ax: 2, ay: 13, wa: 7 }, easeOut], [.9, { hx: 1.4, hy: 2.4, ln: 7, tw: -.7, hdx: -2.4, nod: -8, ax: 2, ay: 13, wa: 8, jaw: .4 }], [1.3, { hx: 1, hy: 2, ln: 6, tw: -.5, hdx: -1.6, nod: -3, ax: 2, ay: 13, wa: 7, jaw: .6 }], [1.7, {}]]);
  /* поднимается с колена вместе с башней */
  kf('sgRise', [[0, { hy: 9, ln: 9, ax: 3, ay: 9, wa: 12, nod: 18, f1x: -9, f2x: 11, kn: 1.4 }], [.5, { hy: 4, ln: 1, ax: 3, ay: 11, wa: 8, nod: 0, f1x: -8.5, f2x: 10, jaw: .7 }], [.9, { hy: 1, ln: -3, ax: 2, ay: 12, wa: 2, nod: -7, jaw: .8 }], [1.3, {}]]);

  /* ---------- валуны ---------- */
  /* гранёный ком: при качении грани поворачиваются вместе с камнем, а свет остаётся на месте */
  const FACE = (() => { const R = rng(4177), F = []; for (let i = 0; i < 26; i++) { const z = 1 - 2 * (i + .5) / 26, a = i * 2.39996 + R.range(-.35, .35), q = Math.sqrt(1 - z * z); F.push([Math.cos(a) * q, Math.sin(a) * q, z, R.range(.84, 1), R.range(-.45, .45)]); } return F; })();
  const STONE = ramp('#120f0e #231e1c #39322e #544a42 #766858 #9c8b72'), CINDER = ramp('#120c0a #241511 #3b211a #573126 #7b4632 #a5613d');
  const rockBuf = (n, fire) => made('sgRockB' + n + (fire ? 'f' : ''), () => {
    const b = new Buf(38, 38), R = 14.6, a = n / 24 * TAU, c = Math.cos(a), s = Math.sin(a), C = fire ? CINDER : STONE, F = FACE.map(q => [q[0] * c - q[1] * s, q[0] * s + q[1] * c, q[2], q[3], q[4]]);
    for (let y = 2; y < 36; y++) for (let x = 2; x < 36; x++) {
      const u = (x + .5 - 19) / R, v = (y + .5 - 19) / R; let z1 = 9, z2 = 9, f1 = null, zb = -9, out = false;
      for (const f of F) { const d = f[3] - f[0] * u - f[1] * v; if (f[2] > .05) { const z = d / f[2]; if (z < z1) { z2 = z1; z1 = z; f1 = f; } else if (z < z2) z2 = z; } else if (f[2] < -.05) zb = Math.max(zb, d / f[2]); else if (d < 0) out = true; }
      if (out || !f1 || z1 <= zb) continue; let t = 2.1 + (-.44 * f1[0] - .8 * f1[1] + .4 * f1[2]) * 2.2 + f1[4]; const seam = z2 - z1 < .07; if (seam) t += f1[1] < .1 ? .9 : -.8; if (hash2(x, y, 9 + n) < .08) t -= .8;
      b.set(x, y, fire && seam && vnoise(x * .3, y * .3, n) > .44 ? hex(hash2(x, y, 3) < .4 ? '#ffb347' : '#e0641f') : C[clamp(rn(t), 0, 5)]);
    }
    return b;
  });
  const rockPic = (n, fire) => made('sgRock' + n + (fire ? 'f' : ''), () => { const b = new Buf(38, 38); b.blit(rockBuf(n, fire), 0, 0); return b.outline(EDGE).canvas(); });
  const turn24 = a => ((Math.round(a / TAU * 24) % 24) + 24) % 24;
  function crumble(q, dir = 0) { if (q.gone) return; q.gone = true; const x = q.x, y = gy(x); shatter(rockBuf(turn24(q.a), q.fire), 19, 34, x, y, 'stone', 9, dir || pick([-1, 1]), 1); snd('stone', x, .8); FX.dust(x, 7, 14, 60); for (let i = 0; i < 8; i++) part(x + rnd(-9, 9), y - rnd(4, 18), rnd(-70, 70) + dir * 40, rnd(-120, -30), rnd(.3, .7), pick(DUSTY), { g: 420, s: 1 + i % 2 }); }
  const lying = f => (northR().things || []).filter(q => q.tag === 'boulder' && q.down && !q.v && !q.gone);
  function boulder(f, x, TT, o = {}) {
    x = clamp(x, ARENA.x0 + 20, ARENA.x1 - 20); const H = 262, fly = .42, fire = !!o.fire, fall = q => clamp((q.t - TT + fly) / fly, 0, 1) ** 1.25;
    return duelPut({ tag: 'boulder', x, T: TT, w: 17, fire, a: rnd(0, 6), down: 0, v: 0, hit: false, life: fire ? 5 : 15, spin: pick([-1, 1]),
      step(q, dt) {
        if (!q.down) {
          if (f.dead) return true; q.a += dt * 3 * q.spin; const h = H * (1 - fall(q));
          if (fire && h < 240 && h > 2 && !G.calm) for (let i = 0; i < 2; i++) part(x + rnd(-9, 9), gy(x) - h - rnd(8, 34), rnd(-14, 14), rnd(-70, -10), rnd(.25, .6), pick(C.ember), { g: -10, drag: 2 });
          if (!q.hit && q.t > TT - .08 && duelIn(x, 15, h - 6, h + 26)) { const r = duelBurn(f, fire ? 'fire' : 'rock', { x: P.x + P.face * 6, dmg: fire ? 17 : 24, stam: 34, push: 90, unblock: true, fell: !fire }); if (r !== 'none') { q.hit = true; q.struck = r !== 'dodge'; } }
          if (q.t < TT) return false;
          q.down = q.t; snd('slam', x, .9); snd('stone', x, .8); shake(3); kick(0, 3); FX.dust(x, 9, 20, 84); FX.stone(x, gy(x) - 2, 9, 92);
          const L0 = lying(f); while (L0.length > 2) crumble(L0.shift());
          if (fire) for (const d of [-17, 17]) duelFlame(f, { x: x + d, dmg: 8, life: 1.9, big: .85 });
          return false;
        }
        if (q.v) {
          const d = Math.sign(q.v); q.x += q.v * dt; q.a += q.v * dt / 14; q.v -= d * 26 * dt; if (Math.random() < dt * 30) part(q.x - d * 9, gy(q.x) - 1, -d * rnd(8, 50), rnd(-46, -8), rnd(.2, .5), pick(DUSTY), { g: 200 });
          if ((q.rumT = (q.rumT || 0) - dt) < 0) { q.rumT = .17; snd('stone', q.x, .25); shake(.5); }
          if (!q.hit && duelIn(q.x, 11, -3, 24)) { const r = duelBurn(f, 'rock', { x: q.x - d * 16, dmg: 21, stam: 40, push: 170, low: true, unblock: false }); if (r !== 'none') { q.hit = true; if (r !== 'dodge') { crumble(q, d); return true; } } }
          if (q.x < ARENA.x0 + 10 || q.x > ARENA.x1 - 12) { crumble(q, -d); return true; }
          return false;
        }
        if (q.t - q.down > q.life || f.dead && q.t - q.down > .6) { crumble(q); return true; } return false;
      },
      threat: q => q.v && !q.hit && (P.x - q.x) * q.v > 0 && Math.abs(P.x - q.x) < Math.abs(q.v) * .2 + 16 ? { key: 'roll', how: 'jump' } : null,
      back(q, X, Y) {
        if (!q.down) return; const px = rn(X(q.x)), py = rn(Y(gy(q.x))), a = q.t - q.down, sink = q.v ? 0 : a < .1 ? 0 : 3; g.fillStyle = '#0b0908'; g.fillRect(px - 15, py - 1, 31, 2); g.drawImage(rockPic(turn24(q.a), fire), px - 19, py - 34 + sink);
        if (!q.v) { g.fillStyle = '#0e0b0a'; for (const [u, w] of [[-21, 7], [15, 8], [-12, 4]]) g.fillRect(px + u, py, w, 1); }
        if (fire && a < q.life) { const k = 1 - smooth((a - q.life + .8) / .8); fireSm.put(px - 4, py - 21 + sink, 2.2, .85 * k); fireSm.put(px + 6, py - 17 + sink, 4.9, .6 * k); }
      },
      front(q, X, Y) {
        if (q.down) return; const px = rn(X(x)), y0 = rn(Y(gy(x))), k = clamp(q.t / (TT - fly), 0, 1), w = rn(5 + 12 * k); g.fillStyle = '#0c0807'; g.globalAlpha = .35 + .5 * k; for (const [dy, s] of [[-1, .7], [0, 1], [1, .8], [2, .4]]) g.fillRect(px - rn(w * s), y0 + dy, rn(w * s) * 2 + 1, 1); g.globalAlpha = 1;
        if (k > .4 && Math.sin(G.ft * 30) > 0) { g.fillStyle = fire ? '#ff9440' : '#e6b987'; for (const d of [-1, 1]) { g.fillRect(px + d * (w + 3) - 1, y0 - 1, 3, 1); g.fillRect(px + d * (w + 3), y0 - 3, 1, 2); } }
        const u = (q.t - TT + fly) / fly; if (u <= 0) return; const y = y0 - 15 - rn(H * (1 - fall(q))); if (fire) { fireMid.put(px, y - 2, 1.3, 1.1); } g.drawImage(rockPic(turn24(q.a), fire), px - 19, y - 19);
      },
      glow(q, SX, SY) { if (fire) { const a = q.down ? 1 - smooth((q.t - q.down - q.life + .8) / .8) : unit((q.t - TT + fly) / .1); glowAt(g, SX(q.x), SY(gy(q.x) - (q.down ? 14 : 14 + H * (1 - fall(q)))), 46, '255,140,58', .4 * a); } } });
  }
  /* на разбеге или под тараном: камень, который лежит впереди не дальше hi */
  const ahead = (f, lo, hi) => lying(f).find(q => { const d = (q.x - f.x) * f.face; return d > lo && d < hi; });

  /* ---------- катапульты на том берегу ---------- */
  const ENG = [[706, 0], [812, -3]], engPic = () => made('sgEngine', () => {
    const b = new Buf(66, 50), K = ['#141010', '#221a18', '#382821', '#6e4a31'].map(hex), y0 = 46;
    b.rect(8, y0 - 5, 48, 5, K[0]); b.rect(9, y0 - 5, 46, 1, K[3]); b.rect(9, y0 - 4, 46, 2, K[1]);
    for (const [x0, x1] of [[17, 31], [46, 33]]) { b.line(x0, y0 - 5, x1, 15, K[0], 5); b.line(x0, y0 - 5, x1, 15, K[2], 2); } b.line(23, 31, 41, 31, K[0], 3); b.line(23, 30, 41, 30, K[2]); b.line(31, 14, 34, 14, K[3], 2);
    for (const x of [14, 50]) { b.ellipse(x, y0 - 3, 6.5, 6.5, K[0]); b.ellipse(x, y0 - 3, 4.4, 4.4, K[2]); b.ellipse(x, y0 - 3, 1.6, 1.6, K[3]); b.line(x - 4, y0 - 3, x + 4, y0 - 3, K[0]); b.line(x, y0 - 7, x, y0 + 1, K[0]); }
    b.rect(53, 33, 8, 8, K[0]); b.rect(54, 34, 6, 3, K[2]); return b.canvas();
  }), LOADED = 2.62, THROWN = 5.5, armAt = t => t < 0 ? LOADED : t < .3 ? lerp(LOADED, THROWN, (t / .3) ** 1.7) : t < 1.5 ? THROWN - .2 * Math.sin((t - .3) * 11) * Math.exp(-(t - .3) * 3.4) : lerp(THROWN, LOADED, smooth((t - 1.5) / 4.4));
  const engines = s => s.engines ??= ENG.map(() => ({ t: 99, load: 1 })), HAZE = (i, c) => c;
  /* рисуется вместе с дальним берегом, за туманом и корягами */
  window.siegeBank = (s, ex, eh, w, gyy) => {
    if (!s || s.battle?.active) return; const [rate] = LAND.lays[3], u0 = -ex * rate, base = gyy + HORDE.base + eh * rate + 5;
    engines(s).forEach((q, i) => {
      const [x0, dy] = ENG[i], x = u0 + x0; if (x < -60 || x > w + 60) return; const px = farX(x), py = farY(base + dy), A = armAt(q.t), c = Math.cos(A), n = Math.sin(A), bx = px + 1, by = py - 32, tipX = bx + c * 31, tipY = by + n * 31;
      g.globalAlpha = .9; g.drawImage(engPic(), px - 31, py - 46);
      /* плечо с противовесом: короткий конец вниз, ковш вверх */
      for (const [d, c1, wd] of [[0, '#141010', 4], [0, '#3a2a22', 2]]) northLine(bx - c * 11 - wd / 2, by - n * 11 - wd / 2 + d, tipX - wd / 2, tipY - wd / 2, c1, wd); const cx = rn(bx - c * 11), cy = rn(by - n * 11); northPixel(cx - 6, cy, 12, 11, '#141010'); northPixel(cx - 5, cy + 1, 10, 3, '#3a2a22'); northPixel(cx - 5, cy + 1, 10, 1, '#6e4a31');
      const sag = q.t < .18 && q.t > -9 ? 1 : 0, sx = tipX + (sag ? -c * 2 : c * 7), sy = tipY + (sag ? 4 : n * 7 + 3); northLine(tipX, tipY, sx, sy, '#241a17'); if (q.t < .2 || q.t > 5.9) { northPixel(sx - 2, sy - 1, 5, 4, q.fire && q.t < 1 ? '#ff9a3c' : '#4c4038'); if (q.fire && q.t < 1) glowAt(g, sx, sy, 16, '255,140,58', .5); }
      /* двое у ворота */
      for (const [u, h, p] of [[-25, 12, 0], [31, 13, 2]]) { const work = q.t > 1.5 && q.t < 5.9 ? Math.abs(Math.sin(G.ft * 5 + p)) * 2 : 0, yy = py - 1 + rn(work); northPixel(px + u - 2, yy - h + 4, 5, h - 4, '#171213'); northPixel(px + u - 1, yy - h, 4, 4, '#241b1a'); northPixel(px + u - 1, yy - h - 1, 3, 1, '#6e4a31'); } g.globalAlpha = 1;
      /* камень уходит в небо и по дороге растёт */
      const a = q.t - .2; if (a > 0 && a < .62) { const k = a / .62, X1 = lerp(tipX, lerp(tipX, w * .5, .45), k), Y1 = by - 31 - k * (by + 40) * (1.25 - .25 * k), r = rn(2 + 4 * k); if (q.fire) { glowAt(g, X1, Y1, 16 + r * 3, '255,140,58', .5); for (let j = 1; j < 7; j++) northPixel(X1 - j * .6 * (X1 - tipX) / 40, Y1 + j * 5, Math.max(1, r - j / 2), 3, j < 3 ? '#ffb347' : '#a53d18'); } northPixel(X1 - r, Y1 - r + 1, r * 2, r * 2 - 2, '#1a1413'); northPixel(X1 - r + 1, Y1 - r, r * 2 - 2, r * 2, '#1a1413'); northPixel(X1 - r + 1, Y1 - r + 1, r, 1, q.fire ? '#ffc76a' : '#6b5a4b'); }
    });
  };
  function launch(i, fire) { const q = engines(northR())[i]; q.t = 0; q.fire = fire; snd('creak', P.x + (i ? 120 : -120), .5); later(.2, () => snd('swing2', P.x, .4)); }
  /* ответ с того берега */
  function barrage(f) {
    const at = (x, TT, o) => boulder(f, northArenaX(x, 20), TT, o), x0 = f.targetX = P.x; if (!hot(f)) { launch(0); const q = at(x0, 1.16); if (Math.abs((q.x - f.x) * f.face - SIEGE_TUSK) < 25) f.ramStone = q; later(.62, () => { if (f.dead || f.kneeling || !G.inBoss) return; launch(1); at(P.x + P.vx * .55, 1.1); }); return; }
    launch(0, true); launch(1, true); const d = pick([-1, 1]); [[0, 1.12], [d * 62, 1.3], [-d * 66, 1.46], [d * 128, 1.62]].forEach(([dx, TT], i) => { const q = at(x0 + P.vx * .3 + dx, TT, { fire: i !== 0 }); if (!i && Math.abs((q.x - f.x) * f.face - SIEGE_TUSK) < 25) f.ramStone = q; });
  }

  /* ---------- плиты под ногами ---------- */
  /* от топота плиты подскакивают одна за другой. Сама мостовая, приподнятая над своим местом */
  function slabs(f, x, d, o = {}) {
    const S = 15, q = duelWave(f, { x, d, v: o.v ?? 208, dmg: o.dmg ?? 14, kind: 'rock', hi: 15, w: 11, stam: 26, push: 84, far: o.far ?? 214, bare: true, sparks: DUSTY });
    q.front = (q, X, Y) => {
      const c0 = Math.floor(q.x / S), a = q.out === undefined ? 1 : Math.max(0, 1 - q.out / .3), H = s => s < -14 ? 0 : s < 2 ? smooth((s + 14) / 16) : Math.max(0, 1 - (s - 2) / 34) ** 1.4;
      for (let j = -2; j < 4; j++) {
        /* плита жёсткая: оба её края идут по гребню волны, поэтому она встаёт косо */
        const i = c0 - d * j, cx = i * S, jig = .74 + .26 * hash2(i, 3, 7), l = H((q.x - cx) * d) * 11 * a * jig, m = H((q.x - cx - S) * d) * 11 * a * jig; if (Math.max(l, m) < 1 || (cx + S / 2 - x) * d < 4) continue;
        const px = X(cx), py = Y(gy(cx + S / 2)), w = S - 1;
        for (let n = 0; n < w; n += 2) { const up = rn(lerp(l, m, n / w)), c = Math.min(2, w - n); g.fillStyle = '#1b1512'; g.fillRect(px + n, py - up + 7, c, up); g.drawImage(W.front, cx + n, FRONT_UP, c, 8, px + n, py - up, c, 8); g.fillStyle = '#d9c39a'; g.globalAlpha = .5; g.fillRect(px + n, py - up, c, 1); g.globalAlpha = 1; }
        g.fillStyle = '#0f0b0a'; g.fillRect(px + w, py - rn(m) + 1, 1, 7 + rn(m));
      }
    }; q.step0 = q.step; q.step = (q, dt) => { if (!q.out && !G.calm && Math.random() < dt * 34) part(q.x - d * rnd(0, 12), gy(q.x) - rnd(7, 13), d * rnd(10, 60), rnd(-90, -30), rnd(.25, .6), pick(DUSTY), { g: 380, s: 1 + (Math.random() < .35 ? 1 : 0) }); return q.step0(q, dt); }; return q;
  }
  /* ступня опустилась: пыль, звон, волны в обе стороны */
  function tread(f, x, k = 1, waves = true) { x = clamp(x, ARENA.x0 + 6, ARENA.x1 - 8); snd('slam', x, .6 + .25 * k); shake(2.2 * k); kick(0, 3 * k); FX.dust(x, 11 * k, 24, 76); FX.stone(x, gy(x) - 2, 5, 70); if (waves) for (const d of [-1, 1]) slabs(f, x + d * 13, d, { dmg: hot(f) ? 15 : 13, v: 200 + 16 * k }); for (const q of lying(f)) if (Math.abs(q.x - x) < 24) crumble(q); }

  /* ---------- смола ---------- */
  const PITCH = ['#0a0707', '#1a1210', '#33221a', '#6a4426'].map(hex), tarPic = n => made('sgTar' + n, () => { const b = new Buf(56, 11); b.ellipse(28, 6, 26, 4, PITCH[0]); b.ellipse(28, 5.5, 24, 3.2, PITCH[1]); for (let i = 0; i < 7; i++) { const x = 9 + (i * 17 + n * 3) % 37; b.rect(x, 4 + (i + n) % 3, 3 + (i + n) % 5, 1, PITCH[i % 2 ? 3 : 2]); } b.rect(14 + n % 4, 3, 9, 1, hex('#a7875c')); return b.canvas(); });
  function tar(f, x) {
    x = clamp(x, ARENA.x0 + 12, ARENA.x1 - 14); return duelPut({ tag: 'tar', x, life: 6.5, r: 24,
      step(q, dt) { if (q.t > q.life || f.dead && q.t < q.life - .5 && (q.life = q.t + .5) < 0) return true; if (Math.random() < dt * 3) part(x + rnd(-16, 16), gy(x) - 2, 0, rnd(-26, -10), .5, PITCH[3], { g: 40 }); const lit = hot(f) && (northR().things || []).some(z => z.tag === 'flame' && z.lit && Math.abs(z.x - x) < 26); if (lit && !q.lit) { q.lit = 1; q.life = q.t + .3; snd('flame', x, .8); for (const d of [-16, 0, 16]) duelFlame(f, { x: x + d, dmg: 9, life: 2.4, wait: Math.abs(d) * .008, big: 1.05 }); } return false; },
      front(q, X, Y) { const k = smooth(q.t / .2) * (1 - smooth((q.t - q.life + .5) / .5)), w = rn(56 * k); if (w < 4) return; g.globalAlpha = Math.min(1, k * 1.5); g.drawImage(tarPic(Math.floor(q.t * 2) % 4), 0, 0, 56, 11, rn(X(x)) - (w >> 1), rn(Y(gy(x))) - 5, w, 11); g.globalAlpha = 1; } });
  }
  /* густая струя: у края котла широкая, в полёте тянется в жгут, у земли расплёскивается. Блики бегут вниз вместе со смолой */
  function stream(xa, ya, xb, yb, a, z, t) {
    const H = yb - ya, n0 = rn(H * a), n1 = rn(H * z); g.fillStyle = '#0a0707';
    for (let n = n0; n < n1; n += 2) {
      const u = n / H, x = rn(lerp(xa, xb, Math.sqrt(u)) + Math.sin(n * .05 - t * 9) * 1.2 * u), v = vnoise(n * .07 - t * 13, 3, 5), tail = Math.min(1, (n1 - n) / 9, 1), head = Math.min(1, (n - n0) / 16 + (a <= 0 ? 1 : 0)), w = Math.max(1, rn((lerp(5.4, 2.6, Math.min(1, u * 3)) + 3.4 * Math.max(0, u - .82) / .18 + (v - .4) * 3) * tail * head)), y = rn(ya + n);
      g.fillStyle = '#0a0707'; g.fillRect(x - w - 1, y, w * 2 + 2, 2); g.fillStyle = '#1c1411'; g.fillRect(x - w, y, w * 2, 2); if (w > 1) { g.fillStyle = '#35241b'; g.fillRect(x - w + 1, y, Math.max(1, w - 1), 2); const s = vnoise(n * .11 - t * 15, 9, 8); if (s > .44) { g.fillStyle = s > .6 ? '#e0b57c' : '#8f6740'; g.fillRect(x + w - 2, y, 1, 2); } }
    }
  }
  function pour(f) {
    const r = sagaLordArt.rig(f), [tx, ty] = r?.deck || [-25, -99], d = -f.face, x0 = f.x + f.face * (tx - 35), y0 = f.y + ty - 9, x1 = clamp(f.x + d * clamp((P.x - f.x) * d, 50, 98), ARENA.x0 + 8, ARENA.x1 - 8); f.pourT = 0; snd('splash' in SFX ? 'splash' : 'swing2', x0, .7);
    duelPut({ tag: 'pitch', x: x1, hit: false,
      step(q, dt) { if (f.dead) return true; if (q.t > .2 && !q.pool) { q.pool = 1; snd('sizzle', x1, .9); tar(f, x1); } if (!q.hit && q.t > .15 && q.t < .74 && duelIn(x1, 21, -4, 90)) { const e = duelBurn(f, 'fire', { x: P.x + P.face * 5, dmg: 16, stam: 24, push: 40, unblock: true }); if (e !== 'none') q.hit = true; } if (q.t > .16 && q.t < .8 && Math.random() < dt * 50) part(x1 + rnd(-10, 10), gy(x1) - 3, rnd(-70, 70), rnd(-110, -20), rnd(.2, .5), pick(PITCH), { g: 430 }); return q.t > .95; },
      threat: q => q.t < .16 && Math.abs(P.x - x1) < 30 ? { key: 'p', how: 'roll', dir: f.face } : null,
      front(q, X, Y) {
        const z = clamp(q.t / .17, 0, 1) ** 1.7, a = clamp((q.t - .68) / .24, 0, 1) ** 1.5; if (a >= 1) return; const xa = X(x0), ya = rn(Y(y0)), xb = X(x1), yb = rn(Y(gy(x1))); stream(xa, ya, xb, yb, a, z, q.t);
        if (z >= 1) { const s = 1 - a; for (let i = 0; i < 7; i++) { const e = (q.t * 3.1 + i * .37) % 1, k = i % 2 ? 1 : -1, px = rn(xb + k * (4 + e * (12 + i * 2))), py = rn(yb - Math.sin(e * PI) * (9 + i % 3 * 4) * s), c = e > .8 ? 1 : 2; g.fillStyle = '#0a0707'; g.fillRect(px - 1, py - 1, c + 2, c + 2); g.fillStyle = i % 3 ? '#35241b' : '#8f6740'; g.fillRect(px, py, c, c); } }
      } });
  }

  /* тяжёлое упало в реку: сперва вода встаёт стеной по кругу, потом, когда яма сомкнётся, из середины бьёт столб.
     Тело воды — поле из летящих комков: рядом они сливаются, на излёте рвутся на капли */
  const RIVER = ['#3a4c4e', '#5b7071', '#8a9c94', '#cdd5c6'], RVR = RIVER.map(c => { const v = hex(c); return [v & 255, v >> 8 & 255, v >> 16 & 255]; }), FLW = 184, FLH = 136, FLX = 92, FLY = 122; let FLOOD = null;
  function spout(px, py, t, k = 1, n = 30) {
    if (!FLOOD) { const c = document.createElement('canvas'); c.width = FLW; c.height = FLH; const x = c.getContext('2d'); FLOOD = { c, x, img: x.createImageData(FLW, FLH), f: new Float32Array(FLW * FLH) }; }
    const { f, img, x: pen, c } = FLOOD, q = Math.sqrt(k), fat = k ** .75, d = img.data; f.fill(0); d.fill(0);
    const put = (x, y, r) => { const R = r * 1.9; if (R < 1) return; const x0 = Math.max(0, Math.ceil(x - R)), x1 = Math.min(FLW - 1, x + R | 0), y0 = Math.max(0, Math.ceil(y - R)), y1 = Math.min(FLH - 1, y + R | 0), I = 1 / (R * R); for (let Y = y0; Y <= y1; Y++) for (let X = x0; X <= x1; X++) { const e = 1 - ((X - x) ** 2 + (Y - y) ** 2) * I; if (e > 0) f[Y * FLW + X] += e * e; } };
    /* стена по кругу: ближняя и дальняя сторона чуть разнесены по высоте */
    for (let i = 0; i < 13; i++) {
      const th = (i + .5) / 13 * Math.PI * 2, co = Math.cos(th), si = Math.sin(th), a = hash2(i, 1, 41), b = hash2(i, 2, 41), vy = (126 + 78 * a + 30 * Math.abs(co)) * q, vx = co * (60 + 46 * b) * q;
      for (let m = 0; m < 6; m++) { const w = m / 6, s = t - .025 * b - w * .12; if (s <= 0) continue; const y = vy * (1 - w * .74) * s - 215 * s * s; if (y < -4) continue; put(FLX + co * 12 * k + vx * s * (1 - w * .3), FLY - y + si * 3.4 * k, (3.7 + 2 * a) * fat * (.6 + .62 * w) * (1 - (.62 + .34 * hash2(i, m, 23)) * smooth((s - .25) / .4))); }
    }
    /* столб из середины */
    for (let m = 0; m < 10; m++) { const w = m / 10, s = t - .2 - w * .17; if (s <= 0) continue; const y = 246 * q * (1 - w * .82) * s - 215 * s * s; if (y > -4) put(FLX + (5 * s + Math.sin(m * 1.3 + t * 5) * .9 + (hash2(m, 4, 19) - .5) * 15 * s * s) * k, FLY - y * (1 - .1 * hash2(m, 6, 19) * smooth(s / .5)), (m ? 2.7 + 3.4 * w : 4) * fat * (1 - (.3 + .7 * hash2(m, 8, 19)) * smooth((s - .34) / .42))); }
    /* подножие держит всё вместе и расходится */
    { const e = Math.sin(Math.PI * clamp(t / .78, 0, 1)) ** .6, sp = (5 + 6 * smooth(t / .4)) * k; if (e > .05) for (let i = -4; i <= 4; i++) put(FLX + i * sp, FLY + 2, (7 - Math.abs(i) * .7 + 1.6 * vnoise(i * .9, t * 4, 3)) * fat * e); }
    const on = (x, y) => x >= 0 && x < FLW && y >= 0 && f[y * FLW + x] > .3;
    for (let y = 2; y < FLY + 2; y++) for (let x = 2; x < FLW - 2; x++) {
      if (f[y * FLW + x] <= .3) continue; const run = vnoise(x * .4, (y - FLY) * .085 + t * 5, 5), top = !on(x, y - 1);
      const v = top ? 3 : !on(x, y - 2) && run > .35 || !on(x - 1, y) ? 2 : !on(x + 1, y) ? 0 : y > FLY - 3 && run > .5 ? 3 : f[y * FLW + x] < .62 ? 1 : run > .64 ? 2 : run < .36 ? 0 : 1, o = (y * FLW + x) * 4, C = RVR[v]; d[o] = C[0]; d[o + 1] = C[1]; d[o + 2] = C[2]; d[o + 3] = 255;
    }
    pen.putImageData(img, 0, 0); g.drawImage(c, rn(px) - FLX, rn(py) - FLY);
    const box = (x, y, w, h, v) => { g.fillStyle = RIVER[v]; g.fillRect(rn(x), rn(y), Math.max(1, rn(w)), Math.max(1, rn(h))); };
    for (let i = 0; i < n; i++) {
      const a = hash2(i, 3, 17) * 2 - 1, b = hash2(i, 9, 5), vy = (92 + 176 * (1 - Math.abs(a)) * (.3 + b * .8)) * q, s = t - .03 - hash2(i, 1, 2) * .2; if (s < 0 || s > 2 * vy / 430) continue;
      const v = vy - 430 * s, x = px + a * 16 * k + a * (38 + 88 * b) * q * s, y = py - vy * s + 215 * s * s, r = i % 8 === 0 ? 3 : i % 3 ? 1 : 2; box(x, y, r, r + Math.min(2, Math.abs(v) * .012), i % 2 ? 2 : 1); if (r > 1) box(x, y, r - 1, 1, 3);
    }
    /* пена расходится по реке плоскими кругами */
    for (const [m, [w0, v]] of [[56, 1], [42, 2], [28, 3]].entries()) { const u = (t - m * .09) / (1.1 + m * .1); if (u <= 0 || u >= 1) continue; const w = w0 * k * (.3 + .9 * (1 - (1 - u) ** 2)), y = py - m * 1.5 * k; g.globalAlpha = 1 - u * u; for (let x = -w; x < w; x += 3) if (vnoise(x * .21 + m * 7, t * 2, 13) > .32 + u * .25) box(px + x, y + (x & 1), 3, 1, v); } g.globalAlpha = 1;
  }
  /* там, где погас огонь, вода шипит: пар вырывается клубами и уходит по ветру */
  function steam(X, Y, x, y, t, k = 1) {
    const P0 = puffs(1); for (let i = 0; i < 16; i++) { const a = t - i * .075, L = 1.35 + .7 * hash2(i, 4, 8), u = a / L; if (u <= 0 || u >= 1) continue; puffAt(P0, rn(X(x + (hash2(i, 2, 6) - .5) * 52 * k + Math.sin(a * 2.4 + i * 1.9) * 4 + 34 * u * u)), rn(Y(y - (14 + 84 * (1 - (1 - u) ** 2)) * k)), (1.2 + 5.6 * u) * k, Math.min(1, a * 9) * (1 - u) ** 1.3 * .8, i % 3); } g.globalAlpha = 1;
  }

  /* ---------- горящие доски и щиты ---------- */
  const plankBuf = () => made('sgPlankB', () => { const b = new Buf(30, 30), W0 = ramp('#1e1113 #39201b #603524 #88522f'); b.rect(3, 12, 24, 6, W0[0]); b.rect(4, 13, 22, 4, W0[1]); b.rect(4, 13, 22, 1, W0[3]); for (let x = 4; x < 26; x++) { const q = vnoise(x * .5, 2, 8); if (q > .56) b.rect(x, 13, 1, 4, hex('#150d0b')); else if (q > .5) b.rect(x, 13, 1, 3, hex('#d8591c')); } b.rect(6, 14, 2, 2, hex('#9b8a78')); b.rect(22, 14, 2, 2, hex('#9b8a78')); return b; }), plankPic = n => made('sgPlank' + n, () => { const b = new Buf(34, 34); b.blitRot(plankBuf(), 17, 17, 15, 15, n / 24 * TAU); return b.outline(EDGE).canvas(); });
  function plank(f, x, TT) {
    const r = sagaLordArt.rig(f), [tx, ty] = r?.deck || [-25, -99], x0 = f.x + f.face * tx + rnd(-16, 16), y0 = f.y + ty + rnd(-8, 20); x = clamp(x, ARENA.x0 + 10, ARENA.x1 - 12); const sp = pick([-1, 1]) * rnd(8, 13), H = 46 + Math.abs(x - x0) * .16, at = q => { const u = clamp(q.t / TT, 0, 1); return [lerp(x0, x, u), lerp(y0, gy(x), u) - 4 * u * (1 - u) * H]; };
    return duelPut({ tag: 'drop', x, T: TT, w: 12, hit: false,
      step(q, dt) { if (f.dead) return true; const [px, py] = at(q); if (Math.random() < dt * 40) part(px + rnd(-5, 5), py, rnd(-10, 10), rnd(-40, -8), rnd(.2, .5), pick(C.ember), { g: -10, drag: 2 }); if (!q.hit && q.t > TT - .08 && duelIn(x, 11, gy(x) - py - 8, gy(x) - py + 16)) { const e = duelBurn(f, 'fire', { x: P.x + P.face * 6, dmg: 13, stam: 20, push: 50 }); if (e !== 'none') q.hit = true; } if (q.t < TT) return false; snd('crack', x, .5); FX.dust(x, 4, 9, 40); FX.embers(x, gy(x) - 4, 8, 60); duelFlame(f, { x, dmg: 8, life: 1.7 + rnd(0, .4), big: .95 }); return true; },
      front(q, X, Y) { const [px, py] = at(q), k = clamp(q.t / TT, 0, 1), w = rn(3 + 8 * k), gx = rn(X(x)), y1 = rn(Y(gy(x))); g.fillStyle = '#0c0807'; g.globalAlpha = .3 + .5 * k; for (const [dy, s] of [[-1, .7], [0, 1], [1, .7]]) g.fillRect(gx - rn(w * s), y1 + dy, rn(w * s) * 2 + 1, 1); g.globalAlpha = 1; fireSm.put(X(px), Y(py) + 2, q.T * 9, .8); g.drawImage(plankPic(turn24(q.t * sp)), rn(X(px)) - 17, rn(Y(py)) - 17); },
      glow(q, SX, SY) { const [px, py] = at(q); glowAt(g, SX(px), SY(py), 30, '255,140,58', .34); } });
  }
  /* щит летит плашмя, чуть выше колена: перепрыгнуть или отбить */
  function hurl(f) {
    const r = sagaLordArt.rig(f), i = [2, 1, 0].find(k => !f.hurled?.[k]), cv = r?.fort?.shields[i ?? 1].cv, o = r?.off || [60, -50], d = f.face; f.inHand = null; if (i === undefined) return; (f.hurled ??= [])[i] = true;
    duelPut({ tag: 'shield', x: f.x + d * (o[0] + 6), y: f.y + o[1], v: d * 274, h0: -(o[1]), hit: false, a: 0, stuck: 0,
      step(q, dt) {
        if (q.stuck) return q.t - q.stuck > 2.4; if (f.dead && !q.home) return true; q.a += dt * 21; q.x += q.v * dt; const h = q.home ? 54 : 23, k = 1 - Math.exp(-7 * dt); q.h = lerp(q.h ?? q.h0, h, k);
        if (q.home) { if ((q.x - f.x) * d < 12) { FX.sparks(q.x, f.y - q.h, d, 14); snd('clang', q.x, 1); northWound(f, 74, { sure: true, heavy: true }); siegeTug(f, 2); if (!f.dead && ['move', 'wind', 'recover'].includes(f.state)) { f.begin('hurt', .7); f.cd = .3; } shake(2.4); return true; } return false; }
        if (!q.hit && duelIn(q.x, 9, q.h - 8, q.h + 8)) { const e = duelBurn(f, 'steel', { x: q.x - d * 12, dmg: 18, stam: 30, push: 120, parry: true, unblock: false, low: true }); if (e === 'parry') { q.home = true; q.v = -d * 420; FX.text(P.x, P.y - 58, 'Возвращено!', C.gold[2]); return false; } if (e !== 'none') { q.hit = true; if (e !== 'dodge') { q.v *= -.2; q.stuck = q.t; snd('tapIron', q.x, .8); } } }
        if (q.x < ARENA.x0 + 6 || q.x > ARENA.x1 - 8) { q.stuck = q.t; snd('tapIron', q.x, .7); FX.dust(q.x, 4, 8, 40); } return false;
      },
      threat: q => !q.hit && !q.stuck && !q.home && (P.x - q.x) * d > 0 && (P.x - q.x) * d < 274 * .19 + 12 ? { key: 's', how: 'jump' } : null,
      front(q, X, Y) { if (!cv) return; const px = rn(X(q.x)), py = Y(gy(q.x)); if (q.stuck) { const a = q.t - q.stuck; g.globalAlpha = 1 - smooth((a - 1.8) / .6); const fall = Math.min(1, a / .16); g.drawImage(cv, 0, 0, 23, 23, px - 11, rn(py - lerp(q.h, 4, fall * fall)) - 3, 23, 7); g.globalAlpha = 1; return; } const c = Math.cos(q.a), w = Math.max(5, rn(23 * Math.abs(c))), y = rn(py - q.h); g.fillStyle = '#0c0807'; g.globalAlpha = .4; g.fillRect(px - 8, rn(py), 17, 1); g.globalAlpha = .28; for (let j = 1; j < 4; j++) { g.fillStyle = '#d9b47a'; g.fillRect(px - Math.sign(q.v) * (9 + j * 7), y - 3 + j, 6, 2); } g.globalAlpha = 1; g.drawImage(cv, 0, 0, 23, 23, px - (w >> 1), y - 5, w, 11); } });
  }

  /* язык пламени сквозь настил: сперва доски темнеют и дымят, потом бьёт снизу */
  function lick(f, x) {
    const y = () => f.y - SIEGE_POST.h; snd('sizzle', x, .5); return duelPut({ tag: 'flame', x, T: .62, life: .62, w: 9, deck: true, hit: false,
      step(q, dt) { if (f.dead || !f.kneeling) return true; const a = q.t - q.T; if (Math.random() < dt * (a < 0 ? 34 : 60)) part(x + rnd(-7, 7), y() - 2, rnd(-9, 9), rnd(-76, -26), rnd(.3, .7), pick(a < 0 && Math.random() < .4 ? SMOKE : C.ember), { g: -12, drag: 1.2, floor: false }); if (a > 0 && !q.lit) { q.lit = 1; snd('flame', x, .8); } if (a > .03 && a < .5 && !q.hit && P.y < f.y - 46 && P.y > y() - 9 && Math.abs(P.x - x) < 11 && !['ladder', 'climb'].includes(P.state)) { q.hit = true; duelBurn(f, 'fire', { x, dmg: 9, stam: 8, push: 30, unblock: true }); } return a > q.life; },
      threat: q => !q.hit && q.t < q.T + .5 && Math.abs(P.x - x) < 13 && P.y < f.y - 46 ? { key: 'l', how: 'walk', dir: x > f.x - f.face * 14 ? -1 : 1 } : null,
      front(q, X, Y) { const a = q.t - q.T, px = X(x), py = Y(y()); if (a < 0) { const k = smooth(q.t / .3); g.globalAlpha = .75 * k; g.fillStyle = '#1a0d09'; g.fillRect(rn(px) - 8, rn(py) - 1, 17, 2); g.globalAlpha = 1; if (Math.sin(q.t * 34) > -.3) { g.fillStyle = '#ff8a35'; for (let i = -7; i < 8; i += 3) g.fillRect(rn(px) + i, rn(py) - 1, 2, 1); } fireSm.put(px, py + 1, x, .34 * k); return; } const k = smooth(a / .07) * (1 - smooth((a - .42) / .2)); fireBig.put(px, py + 2, x * .1, .96 * k); fireSm.put(px - 7, py + 2, 1.7, .9 * k); fireSm.put(px + 7, py + 2, 4.4, .8 * k); },
      glow(q, SX, SY) { const a = q.t - q.T; glowAt(g, SX(x), SY(y() - 10), 40, '255,138,52', a < 0 ? .2 * smooth(q.t / .3) : .5 * (1 - smooth((a - .4) / .2))); } });
  }

  /* кто из стражи где: меньше нуля — ещё на настиле, больше единицы — уже в реке */
  const jumpU = (f, i) => ((f.leapT || 0) - .25 - i * .22) / .8;

  /* ---------- приёмы ---------- */
  duelClips('siege', {
    swing: ['sgHeave', .62, .76, 1.84, { map: u => lerp(.62, 1.84, u) }], tusk: ['sgTusk', .66, .8, 1.22], stomp: ['sgStomp', .5, .6, 1.3, { map: u => lerp(.5, 1.3, u) }], tramp: ['sgStomp', .5, .6, 1.86, { map: u => lerp(.5, 1.86, u) }], rush: ['sgGCharge', .8, .95, 1.4], leap: ['sgGLeap', .8, 1.06, 1.51],
    shot: ['sgGVolley', .82, .96, 1.32], cast: ['sgGStone', .9, 1.06, 1.48], pitch: ['sgPeek', .7, .8, 1.3], heel: ['sgHeel', .42, .53, .72], shake: ['sgShake', .6, .72, 1.8, { map: u => lerp(.6, 1.8, u) }], disc: ['sgDisc', .68, .8, 1.06], rise: ['sgRise', 0, 0, 0],
  });
  /* таран посылает валун обратно */
  const batRock = (f, hi) => { const q = ahead(f, 36, hi); if (q) { q.v = f.face * 262; q.hit = false; q.x += f.face * 6; snd('slam', q.x, 1); FX.sparks(q.x - f.face * 12, gy(q.x) - 18, f.face, 10); FX.stone(q.x, gy(q.x) - 12, 7, 90); shake(2); } };
  DUEL.siege = {
    music: 'siege', kind: 'rock', sting: 1.14, power: 1.02, slow: .56, girth: .66, regen: 0, quick: .9, haste: 1.24, breath: ['#7d7060', '#a99b84', '#cdbfa6'], surge: [[2, 2], [2, 3]], puff: [1.05, .8], gap: [.34, .2], sip: [.7, .85], keep: [[74, 116], [66, 108]],
    /* латы держат удар. Упал — шлем у самой земли, сверху нет ни одной пластины */
    plate: (f, top) => top ? 2.7 : f.state === 'trip' ? 1.3 : f.state === 'stuck' ? 1 : f.kneeling ? .6 : hot(f) ? .5 : .36,
    hush: f => f.ropeT > 9.55, spark: f => { const r = sagaLordArt.rig(f)?.tip || [96, -30]; return [f.x + f.face * r[0], f.y + r[1]]; },
    moves: {
      /* «И раз!.. И два!» */
      swing: { near: [44, 140], w: 1.3, wind: .74, act: 1.08, cool: .56, top: 70, stam: 40, push: 180, hang: [.82, .34, .18, .36], hits: [{ at: .115, lo: 30, hi: 104, dmg: 18 }, { at: .705, lo: 30, hi: 118, dmg: 25, stam: 52, push: 250, heavy: true }], dash: [[.02, .115, 8], [.6, .71, 26]], gap: 26, start(f) { lordSpeak(f, 'heave'); }, on(f, i) { batRock(f, i ? 128 : 112); FX.dust(f.x + f.face * 30, 6, 14, 50); shake(i ? 1.8 : 1); }, next: [['stomp', .5, near(0, 66)], ['tramp', .5, near(0, 70)], ['tusk', .42, near(36, 110), .62], ['rush', .34, near(150, 420), .62]] },
      /* клыком по камню и вверх: подсаживает на воздух */
      tusk: { near: [28, 116], w: 1.05, cd: 3, wind: .8, act: .62, cool: .72, unblock: true, lo: 14, hi: 104, top: 60, dmg: 24, stam: 40, push: 120, fell: true, hits: [{ at: .24, win: .1 }], dash: [[.02, .26, 12]], gap: 24, winding(f, u, dt) { if (u > .45 && Math.random() < dt * 40) { const r = sagaLordArt.rig(f)?.tip || [60, -4]; FX.sparks(f.x + f.face * r[0], f.y - 2, -f.face, 1); } }, go(f) { snd('grind' in SFX ? 'grind' : 'clang', f.x, .7); }, on(f) { const r = sagaLordArt.rig(f)?.tip || [90, -20], x = f.x + f.face * r[0]; FX.sparks(x, gy(x) - 4, f.face, 12); FX.stone(x, gy(x) - 3, 6, 90); const q = ahead(f, 20, 112); if (q) { q.v = f.face * 210; snd('stone', q.x); } }, next: [['swing', .4, near(50, 140), .6], ['stomp', .4, near(0, 64)], ['tramp', .4, near(0, 64)]] },
      /* топот: плиты пляшут */
      stomp: { cold: true, near: [0, 96], w: (f, d) => d < 62 ? 1.9 : .8, cd: 4, wind: .62, act: 1, cool: .5, unblock: true, round: true, lo: 0, hi: 30, top: 24, dmg: 19, stam: 34, push: 130, low: true, hits: [{ at: .125, win: .05 }, { at: .775, win: .05 }], on(f, i) { tread(f, f.x + f.face * (i ? -20 : 21)); }, next: [['tusk', .4, near(40, 112)], ['swing', .4, near(60, 140), .62]] },
      tramp: { hot: true, near: [0, 110], w: (f, d) => d < 62 ? 1.9 : 1, cd: 4, wind: .58, act: 1.56, cool: .46, unblock: true, round: true, lo: 0, hi: 30, top: 24, dmg: 20, stam: 34, push: 130, low: true, hits: [{ at: .074, win: .05 }, { at: .456, win: .05 }, { at: .838, win: .05 }], on(f, i) { tread(f, f.x + f.face * (i === 1 ? -20 : 21), i === 2 ? 1.3 : 1); if (i === 2) plank(f, P.x + P.vx * .4, .7); }, next: [['tusk', .4, near(40, 112)], ['swing', .4, near(60, 140), .6]] },
      /* «Ворота!» — на разбеге не свернёт */
      rush: { near: [132, 430], w: (f, d) => d > 190 ? 1.9 : 1.1, cd: 7, wind: .92, act: .1, cool: .8, unblock: true, dmg: 27, fell: true, push: 260, stam: 50, hits: [{ at: 9, free: true }], start(f) { lordSpeak(f, 'gate'); }, winding(f, u, dt) { if (u > .3 && Math.random() < dt * 26) part(f.x - f.face * rnd(14, 34), gy(f.x) - 1, -f.face * rnd(20, 90), rnd(-60, -10), rnd(.2, .5), pick(DUSTY), { g: 220 }); }, go(f) { f.begin('run', 5); f.ran = f.footT = 0; f.hitRun = false; f.runX = f.x; } },
      /* прыжок вместе с башней */
      leap: { near: [122, 310], w: .8, cd: 9, wind: .82, act: .86, cool: .8, unblock: true, leap: [.03, .34, 30, 104], hits: [{ at: .34, win: .06, lo: 54, hi: 128, top: 46, dmg: 28, stam: 50, push: 190, fell: true, heavy: true }], on(f) { const x = f.x + f.face * 30; tread(f, x, 1.6); for (const q of lying(f)) if (Math.abs(q.x - x) < 90) crumble(q); if (hot(f)) for (const d of [-44, 30]) plank(f, x + f.face * d, .62); } },
      /* «Залп!» */
      shot: { near: [96, 430], w: f => crew(f) ? 1.1 : 0, cd: 7, wind: .74, act: .9, cool: .3, mute: true, dim: true, hits: [{ at: .05, free: true }, { at: .42, free: true }], start(f) { lordSpeak(f, 'volley'); siegeAim(f, 0, .8); siegeAim(f, 1, 1.02); }, on(f, i) { if (i) { siegeAim(f, 0, .44); if (!f.lashes) later(.16, () => siegeAim(f, 1, .5)); } else snd('hornLow' in SFX ? 'hornLow' : 'growlB', f.x, .6); } },
      /* тараном в мостовую: знак катапультам */
      cast: { near: [56, 430], w: (f, d) => d > 130 ? 1.5 : 1, cd: 9, wind: .88, act: .51, cool: .62, unblock: true, lo: 30, hi: 106, dmg: 23, stam: 44, push: 150, heavy: true, start(f) { f.ramStone = null; }, on(f) { const x = f.x + f.face * SIEGE_TUSK; snd('slam', x, 1); shake(3); kick(0, 3); FX.dust(x, 10, 20, 80); FX.ring(x, gy(x) - 2, 34, '#d8b27c', .3); lordSpeak(f, 'rock'); barrage(f); }, done(f) { if (f.ramStone && !f.ramStone.gone) { f.pinned = 0; f.begin('stuck', 4); } } },
      /* кто засиделся за спиной, пока наверху стража */
      pitch: { link: true, near: [0, 112], wind: .56, act: .8, cool: .3, mute: true, dim: true, hits: [{ at: .1, free: true }], start(f) { lordSpeak(f, 'pitch'); f.pourT = -1; snd('glintRed', f.x, .8); }, on(f) { pour(f); } },
      heel: { link: true, near: [0, 100], wind: .46, act: .5, cool: .5, unblock: true, parry: false, dmg: 22, stam: 46, push: 300, hits: [{ at: .3, win: .08, side: -1, lo: 4, hi: 84, top: 50 }], on(f) { snd('swing2', f.x, .9); FX.dust(f.x - f.face * 46, 7, 18, 60); } },
      /* отряхнулся */
      shake: { hot: true, near: [0, 430], w: 1.5, cd: 9, wind: .7, act: 1.3, cool: .6, mute: true, hits: [{ at: .1, free: true }, { at: .38, free: true }, { at: .66, free: true }], start(f) { lordSpeak(f, 'shake'); }, on(f, i) { snd('creak', f.x, 1); snd('flame', f.x, .6); shake(1.6); const s = i % 2 ? -1 : 1, D = [[62, 150], [96, 196], [50, 128]][i]; for (const d of D) { plank(f, f.x + f.face * s * (d + rnd(-9, 9)), .74 + d * .0012); plank(f, f.x - f.face * s * (d + 24 + rnd(-9, 9)), .8 + d * .0012); } if (i === 1) plank(f, P.x + P.vx * .4, .84); } },
      /* щитом с борта */
      disc: { hot: true, near: [100, 430], w: f => (f.hurled || []).filter(Boolean).length < 3 ? 1.5 : 0, cd: 3.4, wind: .66, act: .5, cool: .34, hits: [{ at: .26, free: true }], start(f) { f.inHand = [2, 1, 0].find(k => !f.hurled?.[k]) ?? null; }, on(f) { hurl(f); }, next: [['disc', .55, f => (f.hurled || []).filter(Boolean).length < 3, .56], ['rush', .4, near(150, 420), .66]] },
      rise: { link: true, near: [0, 0], cool: 1, hits: [] },
    },
    far: (f, d) => d > 190 ? 'rush' : 'cast', rear: (f, d) => d > 96 ? null : Math.random() < .74 ? crew(f) ? 'pitch' : 'heel' : null,
    thirst: (f, d) => (P.x - f.x) * f.face < 0 ? d < 96 ? crew(f) ? 'pitch' : 'heel' : null : d < 118 ? ['swing', .52] : hot(f) && (f.hurled || []).filter(Boolean).length < 3 ? ['disc', .46] : ['rush', .6],
    /* отбил таран — клык уходит в мостовую */
    foiled(f) { if (f.state !== 'attack' && f.state !== 'wind') return false; f.reactTo('parried'); f.ramStone = null; f.pinned = 2; f.begin('stuck', 1.5); siegeTug(f, 1.5); const x = f.x + f.face * SIEGE_TUSK; FX.sparks(x, gy(x) - 4, -f.face, 14); FX.stone(x, gy(x) - 2, 7, 80); snd('clang', x, 1); shake(2.4); return true; },
    states: {
      /* бежит, пока не кончится берег или пока не попадётся камень */
      run(f, dt) {
        const v = lerp(70, hot(f) ? 268 : 240, smooth(f.t / .55)), lo = lordMargin('siege', f.r + 4), x0 = f.x; f.x = northArenaX(f.x + f.face * v * dt, lo); f.ran += Math.abs(f.x - x0); f.y = gy(f.x); f.vx = f.face * v;
        if ((f.footT -= dt) <= 0) { f.footT = .27; tread(f, f.x + f.face * 16, .62, false); if (hot(f) && !G.calm) FX.embers(f.x + f.face * (f.towerMount?.localX ?? -25), f.y - 90, 6, 60); }
        if (!f.hitRun) { const d = (P.x - f.x) * f.face; if (d > -24 && d < 104) { const r = duelTouch(f, DUEL.siege.moves.rush, { lo: -24, hi: 100, top: 62 }); if (r !== 'none') { f.hitRun = true; f.landed = r; } } }
        const q = ahead(f, 6, 42); if (q) { crumble(q, f.face); trip(f); return; }
        const wall = f.x === x0 && f.t > .2, past = (P.x - f.x) * f.face < -(hot(f) ? 150 : 120);
        if (wall) { const x = f.x + f.face * 92; snd('slam', x, 1); snd('crack', x, .8); shake(4.4); kick(f.face * 3, 2); FX.dust(x, 12, 18, 90); FX.stone(x, gy(x) - 14, 10, 110); siegeTug(f, .8); f.pinned = 2; f.ramStone = null; f.begin('stuck', 1.3); return; }
        if (past || f.t > 4.4) { f.begin('recover', hot(f) ? .7 : .86); FX.dust(f.x + f.face * 30, 12, 24, 90); snd('grind' in SFX ? 'grind' : 'creak', f.x, .8); }
      },
      /* споткнулся о чужой же камень */
      trip(f, dt) { if (f.t < .3) f.x = northArenaX(f.x + f.face * 150 * (1 - f.t / .3) * dt, f.r + 6); f.y = gy(f.x); if (!f.fellT && f.t > .2) { f.fellT = 1; shake(6); kick(f.face * 4, 5); snd('slam', f.x, 1); snd('creak', f.x, 1); FX.dust(f.x + f.face * 60, 26, 40, 110); FX.stone(f.x + f.face * 50, gy(f.x), 12, 110); for (const d of [-1, 1]) slabs(f, f.x + f.face * 40 + d * 30, d, { far: 90, dmg: 8 }); } if (f.t >= f.dur) { f.begin('move', 1); f.cd = .3; } },
      /* клык в камне: 0 — ждёт, придавит ли; 1 — придавило; 2 — сам воткнул */
      stuck(f) {
        f.y = gy(f.x); const q = f.ramStone;
        if (!f.pinned) { if (!q || q.gone || q.struck) { f.ramStone = null; f.begin('move', 1); f.cd = .1; return; } if (q.down) { f.pinned = 1; f.begin('stuck', 2); lordSpeak(f, 'pin'); siegeTug(f, 1.8); snd('clang', q.x, .9); FX.sparks(q.x, gy(q.x) - 6, -f.face, 12); } return; }
        if (f.anim > .3 && !f.pulled) { f.pulled = 1; snd('creak', f.x, .9); } if (f.t >= f.dur) { if (q) { crumble(q, f.face); f.ramStone = null; } FX.stone(f.x + f.face * SIEGE_TUSK, gy(f.x) - 2, 6, 80); f.pinned = f.pulled = 0; f.begin('move', 1); f.cd = .12; }
      },
    },
    /* идёт всегда, даже когда он на колене: катапульты, дым, луки, огонь на настиле */
    around(f, dt) {
      /* стража долетела до воды */
      if (f.leapers) { f.leapT += dt; for (let i = 0; i < f.leapers; i++) if (jumpU(f, i) > 1 && !(f.wetN & 1 << i)) { f.wetN = (f.wetN || 0) | 1 << i; const x = f.x + f.face * ((f.towerMount?.localX ?? -25) - 12 + i * 25 - 66); snd('splash', x, .7); duelPut({ tag: 'drip', x, step: q => q.t > .9, back(q, X, Y) { spout(X(x), Y(gy(x) - 3), q.t, .42, 18); } }); } }
      for (const q of engines(northR())) q.t += dt; if (f.pourT !== undefined && f.pourT < 9) f.pourT = f.pourT < 0 ? f.pourT : f.pourT + dt;
      if (f.burning) f.burn = Math.min(1, (f.burn || 0) + dt * .8); const m = f.towerMount, b = f.burn || 0;
      if (b > .05 && m && !G.calm) { const x = f.x + m.dx, y = f.y + m.dy; if (Math.random() < dt * 24 * b) part(x + rnd(-26, 26), y - rnd(10, 30), rnd(-10, 10), rnd(-74, -36), rnd(.9, 1.7), pick(SMOKE), { g: -12, drag: .5, s: 2 + (Math.random() < .3 ? 1 : 0), floor: false }); if (Math.random() < dt * 16 * b) part(x + rnd(-28, 28), y - rnd(0, 20), rnd(-22, 22), rnd(-90, -30), rnd(.5, 1.1), pick(C.ember), { g: -14, drag: .9, floor: false }); }
      if (f.kneeling) { this.sear(f, dt); return; } f.hot1 = null;
      if (crew(f) && f.towerFall <= 0 && G.inBoss && P.state !== 'die' && ['move', 'turn', 'recover', 'wind', 'attack', 'run', 'stuck'].includes(f.state)) { f.bowT = (f.bowT ?? 5) - dt; if (f.bowT <= 0 && Math.abs(P.x - f.x) > 56 && f.action !== 'pitch' && !f.bows?.some(Boolean)) { const i = siegeBowman(f, 1) && (f.bowN = (f.bowN || 0) + 1) % 2 ? 1 : 0; if (siegeAim(f, i, .95)) f.bowT = rnd(3.4, 5.2); } }
    },
    /* на горящем настиле нельзя стоять: пламя пробивается там, где стоит рыцарь */
    sear(f, dt) {
      if (!hot(f) || !f.deck) return; const d = f.deck, c = (d.x0 + d.x1) / 2, up = P.y < f.y - 46 && Math.abs(P.x - c) < 34, q = f.hot1 ??= { t: 9, n: 0 }; q.t += dt; if (q.t < 1.42 || f.t > f.dur - 1) return;
      const S0 = [c - 17, c, c + 17], x = up ? S0.reduce((a, b) => Math.abs(b - P.x) < Math.abs(a - P.x) ? b : a) : S0[q.n % 3]; q.t = 0; q.n++; lick(f, x);
    },
    tick(f) { if (f.phase === 1 && f.lashes >= 2 && ['move', 'recover'].includes(f.state)) f.nextPhase(); f.airy = f.state === 'run' || f.state === 'trip' && f.t < .4 || f.state === 'attack' && f.action === 'leap'; },
    wake(f) { f.ropeT = -1.2; f.bowT = 4.6; snd('creak', f.x, 1); engines(northR()).forEach(q => { q.t = 99; }); },
    half(f) { f.dur = 1.75; f.leapers = f.crewGone ? 0 : 2 - (f.lashes || 0); f.crewGone = true; f.leapT = f.wetN = 0; f.burning = true; f.bows = null; f.ropeT = Math.min(f.ropeT, 1.5); f.haul = null; northBanner('БАШНЯ ГОРИТ', 1.6); snd('flame', f.x, 1); snd('roar' in SFX ? 'roar' : 'growlB', f.x, 1); shake(4); const m = f.towerMount; if (m) FX.embers(f.x + m.dx, f.y + m.dy, 40, 120); },
    /* скоб больше нет. Башня уходит в реку сама, а он впервые стоит прямо */
    end(f) {
      const r = sagaLordArt.rig(f), m = f.towerMount; f.dur = 3.7; f.bows = null; f.knelt = f.towerFall || 0; f.toppled = true; f.crewGone = true; later(.9, () => lordSpeak(f, 'end')); if (!r?.fort || !m) return; const A = r.fort, c = document.createElement('canvas'), b = f.burn || 0; c.width = 88; c.height = 93; const z = c.getContext('2d');
      const c2 = document.createElement('canvas'); c2.width = 88; c2.height = 93; const z2 = c2.getContext('2d'); z.drawImage(A.rear, 0, 0); z2.drawImage(A.fore, 0, 0); if (b) { z.globalAlpha = z2.globalAlpha = b; z.drawImage(A.burnt.rear, 0, 0); z2.drawImage(A.burnt.fore, 0, 0); z2.drawImage(A.burnt.glow, 0, 0); z2.globalAlpha = 1; } A.shields.forEach((q, i) => { if (!f.hurled?.[i]) z2.drawImage(b > .5 ? q.sooty : q.cv, A.ox + q.x - 11, A.oy + q.y - 11); });
      /* ремни лопаются, башня кренится, срывается за спину — и в реку. Там ещё плавает, шипит и тонет */
      const F = r.face, x0 = f.x + m.dx, y0 = m.dy, HIT = 1.12, lash = f.lashes || 0, at = q => { const t = q.t, a = .2 * smooth(t / .46) + 1.12 * clamp((t - .42) / (HIT - .42), 0, 1) ** 2 + .1 * Math.sin((t - HIT) * 3) * (t > HIT ? Math.exp(-(t - HIT) * 1.2) : 0), k = clamp((t - .36) / (HIT - .36), 0, 1), s = t - HIT; return [x0 - F * (7 * smooth(t / .46) + 66 * k ** 1.3), lerp(y0, -22, k * k) + (s > 0 ? 7 * Math.sin(Math.min(1, s / .5) * PI) * -1 + 74 * smooth(s / 2.5) : 0), -a]; };
      snd('crack', x0, 1); snd('creak', x0, 1); later(.3, () => snd('ropeRun', x0, .8));
      duelPut({ tag: 'ruin', x: x0,
        step(q, dt) {
          const x = x0 - F * 78; if (!q.snap && q.t > .3) { q.snap = 1; snd('crack', x0, .9); FX.sparks(x0, gy(x0) + y0 + 40, -F, 10); } if (!q.wet && q.t > HIT) { q.wet = q.t; snd('splash', x, 1.2); snd('rumble', x, .9); if (b) snd('sizzle', x, 1); shake(6); kick(0, 5); if (wetAt(x)) { plashAt(x, 4); plashAt(x - 26, 2.6); plashAt(x + 26, 2.6); } }
          return q.t > 4.2;
        },
        back(q, X, Y) {
          const [x, y, a] = at(q), hot = b * (1 - smooth((q.t - HIT + .05) / .2)), px = rn(X(x)), py = rn(Y(gy(x0) + y)), c0 = Math.cos(a), s0 = Math.sin(a), t = q.t; 
          g.save(); g.translate(px, py); g.scale(F, 1); g.rotate(a); T.pennon(-25, 0, t + 4, 0, lash); g.drawImage(c, -A.ox, -A.oy); g.restore();
          if (hot > .03) for (const [u, v, n, w] of [[-20, 2, 1, .3], [0, 0, 1.15, 2.4], [20, 2, .95, 4.1]]) fireBig.put(px + F * (u * c0 - v * s0), py + u * s0 + v * c0, w, n * hot);
          g.save(); g.translate(px, py); g.scale(F, 1); g.rotate(a); g.drawImage(c2, -A.ox, -A.oy); g.restore();
          if (q.wet) { spout(X(x0 - F * 78), Y(gy(x0) - 3), t - q.wet, 1.15, 46); if (b) steam(X, Y, x0 - F * 78, gy(x0) - 10, t - q.wet - .12, 1); }
        },
        glow(q, SX, SY) { const hot = b * (1 - smooth((q.t - HIT + .05) / .2)); if (hot > .02) { const [x, y] = at(q); glowAt(g, SX(x), SY(gy(x0) + y - 12), 92, '255,130,50', .5 * hot); } } });
    },
    /* то, что живёт на башне: котёл со смолой, пламя, прыгающая стража */
    fort(e, r, s, tx, ty, k) {
      const t = r.time, b = e.burn || 0, d = e.kneeling || r.down > .5;
      if (!k) {
        /* основания огней спрятаны за передней стенкой: пламя растёт из самой башни */
        if (b > .02) for (const [x, y, q, n, p] of [[-15, 3, fireBig, .98, .3], [6, 2, fireBig, 1.12, 2.4], [23, 4, fireBig, .94, 4.1], [-27, 5, fireMid, 1.05, 3.3], [-5, 6, fireMid, 1, 5.2], [15, 6, fireMid, 1.05, 1.4], [30, 6, fireMid, .9, 2.9]]) q.put(tx + x, ty + y, p, n * b * (d ? .62 : 1)); return;
      }
      if (b > .02) {
        for (const [x, y, n, p] of [[-22, 43, .72, 5.1], [22, 40, .6, .7]]) if (n * b > .08) fireSm.put(tx + x, ty + y, p, n * b);
        addLight(e.x + r.face * tx, e.y + ty - 6, 132, '#ff7d2e', .72 * b * (.92 + .08 * Math.sin(t * 13)), .3);
      }
      /* котёл на заднем борту */
      if (crew(e)) { const q = e.action === 'pitch' && ['wind', 'attack'].includes(e.state) ? e.pourT < 0 ? step(.2, 1, e.anim) * .3 : 1 - step(.62, .9, e.pourT) : 0, a = -1.9 * q; g.save(); g.translate(rn(tx - 33 * r.turnK), rn(ty - 15)); g.rotate(a); g.drawImage(potPic(), -8, -9); g.restore(); if (!q) { const w = .5 + .5 * Math.sin(t * 2.2); g.globalAlpha *= .5; dot(rn(tx - 33 * r.turnK + Math.sin(t * 1.7) * 3), rn(ty - 27 - w * 5), '#57493d', 2, 2); g.globalAlpha /= .5; } }
      /* «Горим! Прыгай!» */
      if (e.leapers && r.crew) for (let i = 0; i < e.leapers; i++) { const u = jumpU(e, i); if (u <= 1) crewman(r, i, tx - 12 + i * 25 - 66 * Math.max(0, u), u < 0 ? ty + 1 : lerp(ty + 1, -9, u * u) - 30 * Math.sin(u * PI), Math.max(0, u), t); }
    },
    pose(e, r, s, p) {
      const act = s.going ? e.action : '', u = s.u, t = e.t || 0;
      if (e.state === 'run') { const q = smooth(t / .3), b = Math.sin(r.a.ph * 2); p.ax = lerp(p.ax, 7.4, q); p.ay = lerp(p.ay, 9.6 + b * .7, q); p.wa = lerp(p.wa, 9, q); p.ln += 9 * q; p.hy += (1.6 + b * .8) * q; p.nod += (6 + b * 3) * q; p.tw = lerp(p.tw, .5, q); p.jaw = .55 + .3 * b; p.face = 'fury,0,0'; p.two = 1; }
      if (act === 'swing' && s.hit) p.stepping = u > .58 && u < .74; if (act === 'tusk' || act === 'swing' || act === 'heel' || act === 'pitch' || act === 'shake' || act === 'disc' || act === 'stomp' || act === 'tramp' || act === 'rise') p.smear = act === 'tusk' || act === 'swing' ? p.smear : null;
      if (act === 'pitch') { p.face = 'glad,-1,-1'; p.jaw = Math.max(p.jaw || 0, .3 + .3 * Math.sin(t * 20)) * env(u, .1, .4, .96, 1); }
      if (act === 'shake') { const k = s.w ? 0 : s.hit ? env(u, .04, .14, .82, 1) : 0, w = Math.sin(t * 41), v = Math.sin(t * 41 - 1.1); p.hx += 2.6 * w * k; p.ln += 6 * v * k; p.tw += .5 * w * k; p.nod += 12 * v * k; p.hdx += 1.6 * w * k; p.ay += .9 * v * k; p.by += 1.4 * w * k; p.face = 'fury,0,0'; }
      if (act === 'disc') { p.gk = 0; p.face = s.hit ? 'fury,0,0' : 'mad,0,-1'; }
      if (e.state === 'trip') {
        const d = e.dur, k = step(0, .2, t) * (1 - step(d - .62, d - .08, t)), drop = step(.05, .22, t), moan = Math.sin(t * 5.2) * step(.3, .5, t);
        const low = { hy: 12.4, sy: 4, hx: 3.4, ln: 31 + moan, tw: .2, ax: 9.4, ay: 13, wa: 16, two: 0, bx: 15, by: 15, bb: 1, nod: 30 + moan * 3 - 34 * step(.5, .75, t) * (1 - step(1.1, 1.4, t)), kn: 2, f1x: -12, f1y: 0, f2x: 7, f2y: 0 }; for (const q in low) p[q] = lerp(p[q] ?? 0, low[q], k); p.jaw = t < .3 ? drop : .35 + .2 * moan; p.face = t < .5 ? 'wow,0,1' : t < 1.3 ? 'pain,0,1' : 'mad,0,0'; p.smear = null; p.stepping = false;
      }
      if (e.state === 'stuck') {
        const q = e.pinned, d = e.dur, k = q ? 1 - step(d - .26, d, t) : 1, w = q ? t / d : 0, pull = q ? Math.sin(2 * PI * step(.06, .8, w)) ** 2 : 0, lock = sample('sgGStone', 1.08); lock.dig = 1; lock.nod += 9 + 3 * Math.sin(r.time * 6); lock.jaw = .19 + .7 * pull; lock.hx -= 2.4 * pull; lock.ln -= 4 * pull; lock.ax += 5.9 * pull; lock.nod -= 23 * pull; lock.hy += .8 * pull; Object.assign(p, mixPose(p, lock, q === 2 ? k * step(0, .1, t) : k)); p.smear = null; p.face = q ? 'fury,1,1' : 'doubt,1,1';
      }
      if (e.state === 'turn') {
        /* опускает таран к ногам, встаёт анфас и переступает: на середине всё стоит по оси, поэтому зеркало не видно */
        const q = e.anim, k = Math.sin(q * PI) ** .7, half = q < .5, lift = Math.max(0, Math.sin(q * PI * 4)); const mid = { hy: 3.4, hx: 0, ln: 0, hdx: 0, hdy: 1, nod: 6, tw: 0, ax: .5, ay: 12.4, wa: 90, bx: 3, by: 15, two: 1, f1x: -7.6, f2x: 7.6, f1y: 0, f2y: 0 }; for (const n in mid) p[n] = lerp(p[n] ?? 0, mid[n], k); p[half ? 'f2y' : 'f1y'] = -6 * lift * (half ? q < .25 : q < .75); p.face = 'mad,0,1'; p.stepping = true; p.smear = null;
      }
      if (e.state === 'die') {
        /* выпрямился. Послушал плечи. Опустился на землю уже без ноши */
        const q = s.die * e.dur, up = step(.35, 1.15, q), sit = step(2, 2.9, q), br = Math.sin(q * 3); r.a.dis = step(.66, 1, s.die); const low = { hy: -.8, sy: -1, hx: -1, ln: -5 + br * .8, tw: 0, ax: 9, ay: 15, wa: 62, two: 1, bx: 10, by: 12, nod: -18 + br * 2, f1x: -7.4, f1y: 0, f2x: 8, f2y: 0, kn: 0, hdx: -.5, lid: 1 }; for (const n in low) p[n] = lerp(p[n] ?? 0, low[n], up); if (sit) { const Z = { hy: 11.6, sy: 3.4, hx: 0, ln: 9, ax: 7, ay: 7, wa: 50, nod: 26, kn: 2.2, f1x: -9, f2x: 11, lid: 1 - sit * .9 }; for (const n in Z) p[n] = lerp(p[n] ?? 0, Z[n], sit); }
        p.jaw = .5 * env(q, .95, 1.15, 1.6, 1.9); p.face = q < .5 ? 'pain,0,0' : q < 1 ? 'wow,0,-1' : 'glad,0,-1'; p.grin = up * .6; p.smear = null; p.stepping = false;
      }
    },
  };
  const potPic = () => made('sgPot', () => { const b = new Buf(20, 20), K = ['#0d0b0c', '#1d1a1b', '#333031', '#575150'].map(hex); b.ellipse(9, 12, 7, 5.6, K[0]); b.ellipse(8.6, 11.4, 5.8, 4.6, K[1]); b.rect(4, 9, 3, 4, K[2]); b.rect(4, 8, 2, 2, K[3]); b.rect(2, 6, 15, 3, K[1]); b.rect(3, 6, 13, 1, K[3]); b.rect(4, 7, 11, 1, hex('#6a4426')); b.line(3, 16, 2, 18, K[1]); b.line(14, 16, 15, 18, K[1]); return b.outline(EDGE).canvas(); });
  function crewman(r, i, x, y, u, t) { const a = r.crew[i], p = pose({ bx: 9, by: -12 + 4 * Math.sin(t * 20), ax: -6, ay: -11 + 4 * Math.cos(t * 18), wa: -70, ln: -6 + 30 * u, nod: -14, f1x: -7 + 5 * Math.sin(t * 22), f2x: 7, f1y: u ? -5 : 0, f2y: u ? -3 : 0, jaw: 1 }); a.x = x; a.y = y; a.face = -1; a.paint(p, 'tower'); g.save(); g.translate(rn(x), rn(y)); g.scale(-.75, .75); g.drawImage(a.cv, -a.rx, -a.ry); g.restore(); }
  function trip(f) { f.fellT = 0; f.begin('trip', hot(f) ? 2.1 : 2.4); f.hitRun = true; siegeTug(f, 2.2); lordSpeak(f, 'trip'); snd('crack', f.x, .9); FX.text(f.x, f.y - f.tall - 8, 'Споткнулся!', C.gold[2]); }
  const pose0 = L.pose; L.pose = (e, r, s, p) => { if (e.state === 'die' && e.knelt) e.towerFall = e.knelt * (1 - step(.06, .3, s.die)); pose0(e, r, s, p); };
  /* в смоле вязнут сапоги */
  const d = LANDS.ford, slog0 = d.slog; d.slog = x => (slog0 ? slog0(x) : 1) * (!P.air && (northR()?.things || []).some(q => q.tag === 'tar' && !q.gone && q.t > .15 && Math.abs(q.x - x) < q.r) ? .48 : 1);

  /* ---------- музыка: рабочая припевка на канатах. Запевала тянет басом, артель отвечает «хей!» на каждый рывок. Чем туже канаты,
     тем гуще барабаны и выше струна; великан на колене — напев взлетает на октаву. Во второй половине всё это горит и бежит ---------- */
  const HAUL = [[0, 50, 2], [2, 53, 1], [3, 55, 1], [4, 57, 2], [6, 57, 2], [10, 55, 1], [11, 53, 1], [12, 50, 4], [16, 50, 2], [18, 53, 1], [19, 55, 1], [20, 57, 2], [22, 60, 2], [24, 58, 2], [26, 57, 2], [28, 55, 2], [32, 62, 2], [34, 62, 1], [35, 60, 1], [36, 58, 2], [38, 57, 2], [40, 55, 2], [42, 57, 1], [43, 58, 1], [44, 57, 2], [48, 53, 2], [50, 55, 1], [51, 57, 1], [52, 55, 2], [54, 53, 1], [55, 52, 1], [56, 50, 4]], HEY = new Set([8, 30, 46, 60, 62]), BASS = [38, 38, 41, 43, 34, 33, 36, 38];
  MUSIC.siege = (a, t, i) => {
    const b = a.mus, f = G.foes.find(q => q.saga === 'siege'), hot = f ? f.phase >= 2 : false, down = !!f?.kneeling, pull = down ? 1 : clamp((f?.ropeT || 0) / 10, 0, 1), k = i % 64, s = i % 8, bar = k / 8 | 0, R = BASS[bar], two = (i / 64 | 0) % 2, dt = hot ? .246 : .306 - .024 * pull;
    const drum = (at, v, F = 64, d = .5) => { a.o({ at, f: F, f2: F * .4, d, v, bus: b, echo: .2 }); a.n({ at, type: 'lowpass', f: 420, d: .09, v: v * .42, bus: b }); }, stick = (at, v) => { a.n({ at, f: 1500, q: 2.2, d: .05, v, bus: b, echo: .2 }); a.o({ at, f: 330, f2: 190, d: .06, v: v * .5, bus: b }); };
    /* барабаны: рывок — и перехватили */
    if (s === 0) drum(t, .72); if (s === 4) drum(t, .52, 76, .36); if (s === 3 && bar % 2) drum(t, .3, 92, .2); if (pull > .55 || hot) { if (s === 6 || s === 7) drum(t, .26 + .14 * pull, 98, .18); } if (hot) { if (s === 2 || s === 5) drum(t, .3, 88, .2); if (s % 2) stick(t, .16); stick(t + dt * .5, .07); } else if (s === 2 || s === 6) stick(t, .13);
    /* канат скрипит, железо ходит */
    if (s === 5 && bar % 2 === 0) a.n({ at: t, f: 360 + 140 * pull, f2: 620 + 300 * pull, q: 14, d: dt * 2.2, a: dt * .7, v: .13 + .1 * pull, bus: b, echo: .25 }); if (s === 4) for (const [m, v] of [[1, .035], [1.48, .022], [2.63, .012]]) a.o({ at: t, f: 820 * m, d: .26 / m, v, bus: b, echo: .35 });
    /* низкие рога стоят в квинту */
    if (s === 0) for (const e of [-7, 6]) { a.o({ at: t, w: 'sawtooth', f: M(R), det: e, d: dt * 8.2, a: dt * .4, v: .066, lp: hot ? 430 : 310, bus: b }); a.o({ at: t, w: 'sawtooth', f: M(R + 7), det: -e, d: dt * 8.2, a: dt * .6, v: .034, lp: 440, bus: b }); } if (hot || pull > .7) a.o({ at: t, w: 'sawtooth', f: M(R + (s % 4 === 3 ? 12 : 0)), d: dt * .6, v: .055, lp: 620, bus: b }), a.o({ at: t + dt * .5, w: 'sawtooth', f: M(R + 7), d: dt * .4, v: .03, lp: 700, bus: b });
    /* запев */
    const q = HAUL.find(e => e[0] === k); if (q) {
      const d = dt * q[2] * 1.02, up = down ? 12 : 0; for (const e of [-8, 7]) a.o({ at: t, w: 'sawtooth', f: M(q[1] + up), det: e, d, a: .045, v: .058, lp: down ? 980 : 620, trem: 4.4, bus: b, echo: .4 }); a.o({ at: t, w: 'triangle', f: M(q[1]), d, a: .03, v: .12, bus: b, echo: .2 });
      if (two || hot || down) for (const e of [-6, 9]) a.o({ at: t, w: 'sawtooth', f: M(q[1] + (q[1] % 12 === 4 ? 8 : 7)), det: e, d, a: .07, v: .026, lp: 900, trem: 4.9, bus: b, echo: .5 }); if (hot) for (const e of [-9, 8]) a.o({ at: t, w: 'sawtooth', f: M(q[1] + 12), det: e, d, a: .06, v: .03, lp: 1200, trem: 5.3, bus: b, echo: .5 });
    }
    /* «хей!» */
    if (HEY.has(k) || down && s === 0) { const v = .8 + .4 * pull; for (const [m, e] of [[50, -14], [50, 12], [57, -9], [62, 7], [45, 4]]) a.o({ at: t, w: 'sawtooth', f: M(m) * 1.04, f2: M(m) * .9, det: e, d: .24, a: .012, v: .038 * v, lp: 1500, bus: b, echo: .4 }); a.n({ at: t, f: 560, q: 2.4, d: .17, a: .01, v: .2 * v, bus: b, echo: .35 }); a.n({ at: t, f: 1850, q: 3, d: .13, a: .01, v: .13 * v, bus: b, echo: .35 }); }
    /* струна натягивается */
    if (!down && pull > .5 && s === 0) a.o({ at: t, w: 'sawtooth', f: M(62 + rn(pull * 7)), f2: M(63 + rn(pull * 7)), d: dt * 8, a: dt * 3, v: .03 * (pull - .5) * 2, lp: 1900, trem: 9, bus: b, echo: .5 });
    /* огонь гудит */
    if (hot && s === 0) a.n({ at: t, type: 'lowpass', f: 380, f2: 210, d: dt * 8, a: dt * 3, v: .04, bus: b });
    return dt;
  };
  Object.assign(sagaLordArt.tools, { siege: { rockPic, engPic, plankPic, potPic, tarPic, boulder, barrage, slabs, plank, hurl, pour, launch, lying, trip, spout, steam } });
}
