'use strict';
/* Бой Хлоррити — «Гром кличет по имени». Первая половина: бог сидит на шее змея, и в бою весь змей.
   Голова кусает спереди, хвост встаёт из тучи за спиной, тело течёт мимо — рубить можно всё, до чего достаёт клинок.
   Ныряет: под тучей бежит гребень, потом туча вздувается под ногами. Уходит к дальним облакам: смотри, за какой край улетел, оттуда и примчится.
   Замыкает кольцо: стену надо прорубить раньше, чем ударит гром. Отбитое копьё возвращается и роняет змея на тучу.
   Живой змей — в stormwyrm.js, пеший бог — в stormfoot.js */
const STORMY = (() => {
  const T = sagaLordArt.tools, { step, unit } = T, PI = Math.PI;
  const hot = f => f.phase >= 2, env = (u, a, b, c, d) => step(a, b, u) * (1 - step(c, d, u)), gy = x => ground(x);
  const MIST = PUFFTONE.push(['#43587a', '#6d86a4', '#a3bccb']) - 1, VOLT = ['#4a7fe0', '#8fd0ff', '#e4f8ff'];
  const edge = (x, m) => clamp(x, ARENA.x0 + m, ARENA.x1 - m), roomy = (x, d, n) => d < 0 ? x - ARENA.x0 > n : ARENA.x1 - x > n;
  /* где держать голову, когда змей отдыхает: на широком экране дальше от рыцаря, на телефоне ближе и выше */
  const NEST = { wide: { d: 106, h: 76, back: 124, len: 256 }, tall: { d: 86, h: 100, back: 80, len: 300 } }, nest = () => V.w > 350 ? NEST.wide : NEST.tall;
  const post = (f, s) => clamp(P.x - s * nest().d, s < 0 ? ARENA.x0 + 78 : ARENA.x0 - 24, s < 0 ? ARENA.x1 + 24 : ARENA.x1 - 78);

  /* ---------- туча ---------- */
  /* плеск: клубы вверх и в стороны */
  function plash(x, k = 1, d = 0, mute) {
    const N = G.calm ? 5 : 10, A = Array.from({ length: N }, (_, i) => [(i + Math.random()) / N * PI, rnd(24, 70) * k, rnd(1.5, 4.2) * k, i % 3, rnd(.7, 1.25)]); if (!mute) snd('passGust', x, .6 * k);
    return duelPut({ tag: 'mist', x, step: q => q.t > 1.3, front(q, X, Y) { const B = puffs(MIST); for (const [a, v, r, s, l] of A) { const u = q.t / l; if (u >= 1) continue; const e = easeOut(u); puffAt(B, X(x + Math.cos(a) * v * e + d * 30 * e), Y(gy(x) - Math.sin(a) * v * .66 * e + 12 * u * u * k), r * (.6 + .9 * e), (1 - u) * .6, s); } g.globalAlpha = 1; } });
  }
  /* там, где тело проходит сквозь тучу, вокруг него ходит пена */
  function froth(w, X, Y) { const B = puffs(MIST), t = G.calm ? 0 : G.ft; for (const [a, b] of w.wet) { const n = clamp(rn((b - a) / 8), 2, 40); for (let i = 0; i <= n; i++) { const r = hash2(i, 3, 21), u = (t * (.45 + .3 * r) + r * 7) % 1, x = lerp(a - 9, b + 9, i / n); puffAt(B, X(x + Math.sin(t * 2 + i) * 2), Y(gy(x)) + 2 - rn(9 * u), 1.2 + 2.3 * u + 1.4 * r, .7 * Math.sin(u * PI), i % 3); } } g.globalAlpha = 1; }
  /* туча вздувается: под ней свет и треск, потом прорыв */
  function swell(f, x, T, k = 1) {
    snd('rumble', x, .8); return duelPut({ tag: 'swell', x, T,
      step(q, dt) { if (f.dead || q.t > T + .12) return true; if (Math.random() < dt * 40) part(x + rnd(-26, 26) * k, gy(x) - 2, rnd(-20, 20), rnd(-90, -30), rnd(.3, .6), pick([0xffffe8d0 | 0, hex('#a9c6d8'), hex('#7f9dba')]), { g: 190 }); if (q.t > T * .4 && Math.random() < dt * 9) snd('tapIron', x, .2); return false; },
      threat: q => q.t < T && T - q.t < .2 && Math.abs(P.x - x) < 40 * k ? { key: 'u', how: 'roll', dir: roomy(P.x, Math.sign(P.x - x) || 1, 60) ? Math.sign(P.x - x) || 1 : -Math.sign(P.x - x) || -1 } : null,
      front(q, X, Y) {
        const u = clamp(q.t / T, 0, 1), B = puffs(MIST), sx = X(x), sy = Y(gy(x)), t = G.calm ? 0 : q.t; for (let i = 0; i < 13; i++) { const a = (i / 12 - .5) * 2, h = (1 - a * a) * 17 * u * k; puffAt(B, sx + a * 30 * k + Math.sin(t * 13 + i * 2) * 1.2, sy + 3 - h, 2 + 3.2 * u * (1 - .5 * Math.abs(a)), .3 + .5 * u, i % 3); } g.globalAlpha = 1;
        for (const d of [-1, 1]) { const a = rn(sx + d * 32 * k * (1.3 - .3 * u)); northLine(a, sy - 1, a - 4 * d, sy - 7, '#3b1214', 3); northLine(a, sy - 2, a - 4 * d, sy - 8, u > .6 ? '#ff7a52' : '#e0533c'); } if (u > .35 && !G.calm && (q.t * 15 | 0) % 3) discharge([sx - 22 * k * u, sy - 2], [sx + 22 * k * u, sy - 3 - 8 * u], q.t, 8); },
      glow(q, SX, SY) { const u = clamp(q.t / T, 0, 1); glowAt(g, SX(x), SY(gy(x) - 6), 54 * k, '120,186,255', .5 * u * (.8 + .2 * Math.sin(q.t * 40))); } });
  }
  const discharge = T.discharge;

  /* ---------- поводья ---------- */
  /* держится над рыцарем и следит за ним: шея дышит, якорь под тучей плывёт следом */
  function hover(f, dt, o = {}) {
    const w = f.serpent, H = nest(), s = w.dir, t = f.duelT, k = o.still ? .35 : 1, v = o.w ?? 3.2; w.home = true; w.neckLen = H.len;
    w.to('x', post(f, s) - s * ((o.back || 0) + Math.sin(t * .9) * 7 * k), v, dt); w.to('h', (o.h ?? H.h) + Math.sin(t * 1.7) * 4 * k, o.v ?? v + .8, dt); w.to('z', 6, 4, dt); w.to('ax', w.x - s * H.back, 1.7, dt); const gap = (w.x - w.ax) * s; if (gap < 50) w.ax = w.x - s * 50; if (gap > 210) w.ax = w.x - s * 210;
    const look = Math.atan2(w.h - 22, Math.max(46, (P.x - w.x) * s)); w.ease({ hd: o.hd ?? look * .52, yaw: o.yaw ?? .42 + .07 * Math.sin(t * 1.3), roll: o.roll ?? .09 * Math.sin(t * 1.8), jaw: o.jaw ?? .05 + .04 * Math.sin(t * 2.6), fr: o.fr ?? .4, lx: .5, ly: .35, pupil: o.pupil ?? .28, tongue: o.tongue ?? 0 }, o.e ?? 7, dt);
  }
  /* путь головы: точки [x, высота, глубина, куда смотрит], скорость — число или функция доли пути */
  function swim(f, C, v, o = {}) { f.way = Object.assign(swPath(C, 3), { s: 0, v, i: 0 }, o); const w = f.serpent; w.home = false; w.swim = o.wave || 0; w.on = true; return f.way; }
  function along(f, dt) {
    const q = f.way, w = f.serpent; if (!q) return true; const v = typeof q.v === 'function' ? q.v(q.s / q.len) : q.v; q.s = Math.min(q.len, q.s + v * dt); while (q.i < q.S.length - 2 && q.S[q.i + 1] < q.s) q.i++;
    const a = q.P[q.i], b = q.P[q.i + 1] || a, k = clamp((q.s - q.S[q.i]) / (q.S[q.i + 1] - q.S[q.i] || 1), 0, 1), A = q.P[Math.max(0, q.i - 4)], B = q.P[Math.min(q.P.length - 1, q.i + 5)], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1;
    w.x = lerp(a[0], b[0], k); w.h = lerp(a[1], b[1], k); w.z = lerp(a[2], b[2], k); const deep = w.h < -46; if (q.turn) { if (w.h < -24) w.dir = a[3] < 0 ? -1 : 1; } else if (deep && Math.abs(dx) > l * .3) w.dir = Math.sign(dx); const hd = -Math.atan2(dy, Math.max(0, dx * w.dir)); if (deep) w.q.hd = hd; else w.to('hd', hd, 17, dt, w.q);
    w.v.x = dx / l * v; w.v.h = dy / l * v; w.v.z = 0; return q.s >= q.len;
  }
  /* нырок: вперёд и вниз; дальше под тучей */
  function plunge(f, v = 400) { const w = f.serpent, s = w.dir, x = w.x, h = w.h; snd('growlB', x, .7); swim(f, [[x, h, w.z, s], [x + s * 26, h * .86 + 4, 4, s], [x + s * 52, h * .42, 2, s], [x + s * 64, -22, 0, s], [x + s * 66, -72, 0, s], [x + s * 58, -112, 0, s]], k => v * (.55 + .6 * k), { deepX: x + s * 64 }); }
  /* из-под тучи на своё место */
  /* o: x, h, back — если не на своё место */
  function surface(f, s, v = 430, o = {}) {
    const w = f.serpent, H = { ...nest(), ...o }, tx = o.x ?? post(f, s), base = tx - s * (H.back - 34), a = [w.x, Math.min(w.h, -70), 0, w.dir], d = Math.sign(base - w.x) || s, far = Math.abs(base - w.x);
    swim(f, [a, [w.x + d * Math.min(far * .3, 50), -122, 0, d], [base - s * 26, -128, 0, far > 60 ? d : s], [base - s * 6, -92, 0, s], [base, -34, 0, s], [base + s * 12, 36, 3, s], [lerp(base, tx, .5), H.h + 30, 5, s], [tx, H.h, 6, s]], k => v * (1.1 - .5 * step(.7, 1, k)), { upX: base, side: s }); w.ax = base;
  }
  /* плеск там, где голова входит в тучу и выходит из неё */
  function crossing(f, h0) { const w = f.serpent, a = h0 > 0, b = w.h > 0; if (a !== b) { plash(w.x + w.dir * 20, b ? 1.1 : .9, w.dir * .4); if (Math.abs(w.x - P.x) < 300) shake(b ? 1.8 : 1.2); } }
  const home = (f, cd = .2) => { f.serpent.home = true; f.way = null; f.begin('move', 1); f.cd = cd; };
  const sideOf = f => { const w = f.serpent, a = w.x > P.x ? -1 : 1; return !roomy(P.x, -a, 120) && roomy(P.x, a, 150) ? -a : a; };
  /* место владыки в мире — голова змея: к ней тянется и клинок, и камера */
  function place(f) { const w = f.serpent; f.x = clamp(w.x + w.dir * 26, ARENA.x0 - 60, ARENA.x1 + 60); f.face = w.dir; f.lift = 0; f.y = gy(f.x); f.mid = clamp(w.h - 4, 12, 118); f.tall = Math.max(40, w.h + 30); f.r = 30; }

  /* ---------- до чего достаёт клинок ---------- */
  function parts(f, a, h) {
    if (hot(f)) return undefined; const w = f.serpent, L = [], up = P.air ? gy(P.x) - P.y : 0; if (!w?.on) return null;
    if (w.h < 64 + up && w.h > -12) L.push({ x: w.x + w.dir * 26, y: gy(w.x) - clamp(w.h - 30, -12, 40), r: 30, k: 1 }); const q = w.near(P.x + P.face * (h.reach || a.reach) * .5); if (q) L.push({ x: q.x, y: gy(q.x), r: 15, k: .62 });
    for (const t of northR().things || []) if (t.flesh && !t.gone) { const b = t.flesh(t); if (b) for (const x of b) L.push({ x, y: gy(x), r: 15, k: .8, of: t }); }
    let best = null; for (const q of L) { const dx = (q.x - P.x) * P.face * (h.side || 1); if (dx > -14 - q.r * .5 && dx < (h.reach || a.reach) + q.r && (!best || q.k > best.k)) best = q; } if (best) f.serpent.hitAt = [best.x, clamp(gy(best.x) - best.y, 8, 60)]; return best;
  }

  /* ---------- укусы ---------- */
  const FANG = f => { const w = f.serpent; return w?.bite ? [w.bite[0][0], gy(w.x) - w.bite[0][1]] : null; };
  /* o: back, up — насколько отводит голову; tilt — крен; th — на какой высоте смыкает; arc — дуга броска */
  function bite(f, part, u, dt, o) {
    const w = f.serpent, q = w.q, s = w.dir;
    if (part === 'wind') {
      if (u < (o.lock ?? .76)) f.targetX = P.x + clamp(P.vx * .15, -22, 22); const k = step(0, .6, u), H = nest();
      if (o.low) { f.reared ??= [w.x, w.h]; w.home = true; w.to('x', f.reared[0] - s * o.back, 13, dt); w.to('h', f.reared[1] + o.up, 13, dt); w.ease({ hd: o.hd ?? -.1, roll: o.tilt || 0, jaw: .95 * step(.05, .6, u), fr: 1, yaw: .3, pupil: .2 }, 16, dt); } else hover(f, dt, { back: o.back * k, h: H.h + o.up * k, hd: lerp(.24, -.16, k), jaw: .96 * step(.3, .84, u), fr: .4 + .6 * k, roll: (o.tilt || 0) * k, w: 7, e: 10, still: true, pupil: .18, tongue: .2 * k }); return;
    }
    if (part === 'attack') {
      if (!f.lunge) { const e = ARENA.x0 + 62, b = ARENA.x1 - 62; f.lunge = [w.x, w.h, q.hd, s < 0 ? clamp(f.targetX + 43, e, w.x + 30) : clamp(f.targetX - 43, w.x - 30, b), q.roll]; }
      const [x0, h0, d0, tx, r0] = f.lunge, k = unit(u / .42), e = k * k * (2.3 - 1.3 * k), z = step(.42, .62, u); w.home = true; w.x = lerp(x0, tx, e) + s * 9 * z; w.h = lerp(h0, o.th ?? 33, e) + Math.sin(k * PI) * (o.arc || 0); q.hd = lerp(d0, o.end ?? .3, e); q.roll = lerp(r0, 0, e); q.jaw = .97 * (1 - step(.4, .46, u)); q.fr = 1; w.v = {}; if (k < 1) w.v.x = (tx - x0) * 2; return;
    }
    f.reared = null; f.lunge = null; w.home = true; w.to('h', u < .72 ? (o.th ?? 33) - 3 + Math.sin(f.t * 15) * 1.2 * (1 - u) : nest().h * .7, u < .72 ? 8 : 4, dt); w.to('x', w.x - s * 6, 2, dt); w.ease({ hd: u < .7 ? .16 : .3, jaw: u < .6 ? .1 + .1 * Math.abs(Math.sin(f.t * 15)) : .05, fr: .5, roll: .06 * Math.sin(f.t * 9), yaw: .46, tongue: 0 }, 9, dt);
  }
  const snapFx = (f, r) => { const w = f.serpent, x = w.x + w.dir * 46; snd('chomp', x, 1); FX.sparks(x, gy(x) - 22, w.dir, r === 'none' ? 9 : 5); shake(1.6); if (r === 'none') FX.dust(x, 5, 6, 40); };

  /* борозда: голова вполовину уходит в тучу и несётся низом, как крокодил */
  function plough(f, part, u, dt) {
    const w = f.serpent, q = w.q, s = w.dir;
    if (part === 'wind') { f.targetX = P.x; f.reared ??= [w.x, w.h]; w.home = true; w.to('x', edge(P.x - s * 132, 20), 9, dt); w.to('h', 8, 9, dt); w.ease({ hd: .04, jaw: .5 * step(.4, .9, u), fr: .2, roll: 0, yaw: .3, pupil: .16 }, 12, dt); if (Math.random() < dt * 30) part_(w.x + s * 40, s); return; }
    if (part === 'attack') { if (!f.lunge) { f.lunge = [w.x, edge(f.targetX + s * 74, 52)]; snd('roarS', w.x, .6); } const [x0, x1] = f.lunge, k = smooth(unit(u / .9)); w.home = true; w.x = lerp(x0, x1, k); w.h = 7 + Math.sin(u * 20) * 1.2; q.hd = .02; q.jaw = .5; w.v = {}; if (Math.random() < dt * 60) part_(w.x + s * 48, s); return; }
    f.reared = null; f.lunge = null; w.home = true; w.to('h', u < .7 ? 24 : nest().h * .7, 6, dt); w.ease({ hd: .1, jaw: .08, fr: .5, yaw: .46 }, 8, dt);
  }
  const part_ = (x, s) => { for (let i = 0; i < (G.calm ? 1 : 3); i++) part(x + rnd(-8, 8), gy(x) - 2, s * rnd(10, 90), rnd(-130, -40), rnd(.3, .7), pick([hex('#c8dbe4'), hex('#8fabc0'), hex('#6c86a3')]), { g: 260 }); };

  /* ---------- хвост ---------- */
  const LIE = .4, LIC = -.6, TAILK = 3.32, TAILN = 48, tailGirth = u => { const t = 1 - Math.pow(clamp(u / TAILN, 0, 1), 1.15) * .9; return [5.2 * t, 5 * t, 5.2 * t]; }, tailMarks = swMarks(TAILN, tailGirth, TAILK, { scale: 3.2, plate: 2.6 }), tailFin = u => 3.6 * (1 - step(TAILN - 20, TAILN - 13, u)) + 7.6 * smooth((u - TAILN + 15) / 8);
  /* A — наклон у основания (1.57 — стоймя), C — как загнут кончик, dy — насколько ещё в туче */
  function tailCurve(x, d, A, C, dy) { const S = [[x - d * 4, dy - 60, 0, d], [x, dy - 26, 0, d]], n = 12, l = TAILN * TAILK / n; let px = x, h = dy - 10; for (let i = 0; i <= n; i++) { S.push([px, h, 0, d]); const a = A + C * (i / n) ** 1.5; px += d * Math.cos(a) * l; h += Math.sin(a) * l; } return S; }
  function drawTail(q, X, Y) {
    const C = tailCurve(q.x, q.d, q.A, q.C, q.dy), xs = C.map(p => p[0]), x0 = Math.floor(Math.min(...xs)) - 34, w = Math.ceil(Math.max(...xs)) + 34 - x0, up = 190, low = 7, b = tailBuf?.w === w ? tailBuf.clear() : (tailBuf = new Buf(w, up + low)), W = swPath(C.map(p => [p[0] - x0, up - p[1], p[2], p[3]]), 3), tw = () => q.d < 0 ? 0 : -PI, S = wyBody(W, TAILK, tailGirth, tw);
    volBegin(b); swTrunk({ k: TAILK, M: SWM }, S, tailMarks, 0, Math.min(TAILN, S.len), { twist: tw, fin: tailFin }); volLight({ gap: 5 }); volPut(b); if (f_hit(q) > .05) { const D = b.d; for (let i = 0; i < D.length; i++) if (D[i] >>> 24) D[i] = mix(D[i], 0xffe8f6ff | 0, .5 * f_hit(q)); } b.outline(SWINK); tailCv = b.canvas(tailCv); g.drawImage(tailCv, X(x0), Y(gy(q.x)) - up); q.tip = C[C.length - 1];
  }
  let tailBuf = null, tailCv = null; const f_hit = q => q.sore || 0;
  /* встаёт из тучи, замирает и падает плашмя. d — куда упадёт */
  function tail(f, x, d, wait = .78, last = true) {
    plash(x, .9); snd('growl', x, .5);
    return duelPut({ tag: 'tail', x, d, A: 1.7, C: .5, dy: -150, sore: 0, cuts: 0, T: wait,
      step(q, dt) {
        q.sore = Math.max(0, q.sore - dt * 5); const t = q.t, T = q.T, c = G.calm ? 0 : 1; if (f.dead || hot(f)) { q.dy -= dt * 260; return q.dy < -170; }
        if (t < T) { const k = smooth(t / .42); q.dy = lerp(-160, 0, k); q.A = 1.62 + .42 * step(.5, .92, t / T); q.C = .34 + .1 * Math.sin(t * 7) * c + 1.15 * step(.5, .92, t / T); if (!q.rang && T - t < .3) { q.rang = 1; snd('glintRed', x); if (q.tip) FX.glint(q.tip[0], gy(x) - q.tip[1], true); } return false; }
        const u = (t - T) / .15; if (u < 1) { const e = u * u; q.A = lerp(2.04, LIE, e); q.C = lerp(1.5, LIC, e); }
        else { const a = t - T - .15; if (!q.slam) { q.slam = 1; snd('slam', x + d * 70, 1); shake(3.4); kick(0, 4); plash(x + d * 60, 1.1, 0, true); plash(x + d * 120, .9, d * .4, true); FX.dust(x + d * 70, 12, 60, 50); const r = duelIn(x + d * 74, 76, -4, 30) ? duelBurn(f, 'steel', { x: x - d * 6, dmg: 27, stam: 46, push: 120, unblock: true, fell: true }) : 'none'; if (r !== 'none') q.got = 1; }
          const stuck = q.cuts > 2 ? .3 : .98; q.A = LIE + .07 * Math.sin(Math.min(1, a / .2) * PI) + .02 * Math.sin(a * 24) * (1 - unit(a / .5)); q.C = LIC + .12 * Math.sin(a * 11) * step(.3, .6, a) * c; if (a > stuck || q.off) { q.off = (q.off || 0) + dt; q.dy = -170 * smooth(q.off / .46); q.A = LIE + .7 * smooth(q.off / .46); if (q.off > .46) return true; } }
        return false;
      },
      flesh: q => q.slam && !q.off ? [x + d * 20, x + d * 54, x + d * 88, x + d * 122] : null, hurt(q) { q.sore = 1; q.cuts++; },
      threat: q => q.t < q.T + .1 && q.T + .1 - q.t < .2 && duelIn(x + d * 74, 90, -4, 60) ? { key: 't', how: 'roll', dir: Math.abs(P.x - x) < 64 && roomy(P.x, -d, 70) ? -d : d } : null,
      back: drawTail,
      front(q, X, Y) { froth({ wet: [[x - 18, x + 18]] }, X, Y); if (q.t < q.T && q.t > .2) { const u = q.t / q.T, sx = X(x), sy = Y(gy(x)), e = X(x + d * 150); g.globalAlpha = .35 + .5 * u; for (let i = 0; i < 9; i++) { const a = rn(lerp(sx + d * 24, e, i / 8)); northPixel(a - 2, sy - 1, 5, 1, u > .62 ? '#ff7a52' : '#b8503c'); } g.globalAlpha = 1; } } });
  }

  /* ---------- гребень под тучей, бросок вверх ---------- */
  function launch(f, x) {
    const w = f.serpent, d = roomy(x, 1, 210) && (!roomy(x, -1, 210) || Math.random() < .5) ? 1 : -1; f.dive.x = x; f.dive.d = d; f.dive.hit = f.dive.fell = false; w.dir = w.d = d; w.trail = w.trail.slice(-60); snd('roar', x, .9);
    swim(f, [[x - d * 6, -120, 0, d], [x, -52, 0, d], [x + d * 5, 34, 2, d], [x + d * 20, 112, 4, d], [x + d * 56, 156, 4, d], [x + d * 104, 140, 2, d], [x + d * 142, 70, 0, d], [x + d * 156, -34, 0, d], [x + d * 160, -124, 0, d]], k => 610 * (1 - .32 * Math.sin(k * PI)));
  }
  /* сбит с неба: всей длиной валится в тучу и всплывает у самых ног рыцаря */
  function crash(f) {
    const w = f.serpent, s = roomy(P.x, 1, 230) ? -1 : roomy(P.x, -1, 230) ? 1 : P.x - ARENA.x0 > ARENA.x1 - P.x ? 1 : -1, x = P.x - s * 132;
    for (const q of northR().things) if (q.tag === 'verge' || q.tag === 'swell') q.gone = true; northR().skyline = null; if (w.long) w.shape(false); w.on = true; w.home = false; w.trail = []; w.sag = 0; w.noose = null; w.dir = w.d = s; w.put(x - s * 118, 330); f.dive = { s: 'up', t: 0 }; f.crashing = 1; snd('roar', x, 1);
    swim(f, [[x - s * 118, 330, 0, s], [x - s * 84, 250, 0, s], [x - s * 40, 140, 2, s], [x - s * 10, 46, 2, s], [x, -30, 0, s], [x - s * 2, -110, 0, s]], k => 420 + 560 * k); return s;
  }
  const circle = (f, dt, q) => { const w = f.serpent, k = unit(q.t / q.T), r = lerp(136, 46, k), a = q.a + q.t * 5.1, x = clamp(P.x + Math.cos(a) * r, ARENA.x0 + 20, ARENA.x1 - 20), px = w.x; w.x = lerp(w.x, x, 1 - Math.exp(-9 * dt)); w.z = lerp(w.z, -Math.sin(a) * 34, 1 - Math.exp(-9 * dt)); w.h = lerp(w.h, -26, 1 - Math.exp(-5 * dt)); if (Math.abs(w.x - px) > .4) w.dir = Math.sign(w.x - px); w.q.hd = 0; if (Math.random() < dt * 26) part_(w.x, w.dir); if ((q.rip = (q.rip || 0) - dt) < 0) { q.rip = .24; snd('swift', w.x, .35); } };

  /* ---------- дальний пролёт ---------- */
  /* маленький и туманный, у самых дальних туч. d — куда летит; за тем краем и скроется */
  function skyline(f, d, T) {
    const w = f.farWy ??= new Stormwyrm({ k: 1.02, L: 150 }); w.trail = []; w.home = false; w.swim = 3; w.fog = hex('#22314e'); w.fogAt = 78; const s = northR(); w.put(0, 0, 0); w.dir = w.d = d; let t = 0;
    for (let i = 0; i < 60; i++) { w.x = -d * 190 + d * i * 1.2; w.h = -60 + i * .6; w.step(1 / 60); }
    s.skyline = { step(dt) { t += dt; const u = t / T; w.x = d * lerp(-120, 330, u); w.h = -24 + 92 * Math.sin(clamp(u * 1.16, 0, 1) * PI) + 7 * Math.sin(t * 2.6); const h2 = -24 + 92 * Math.sin(clamp((t + .05) / T * 1.16, 0, 1) * PI) + 7 * Math.sin((t + .05) * 2.6); w.q.hd = -Math.atan2(h2 - w.h, 450 / T * .05) * .8; w.q.jaw = f.cryT > 0 ? .8 : .1; w.step(dt); if (u >= 1) s.skyline = null; },
      draw(ex, vw, y) { const x0 = rn(vw / 2 - 210); w.paint(-210, 420, 150); g.globalAlpha = .9 * smooth(t / .3); g.drawImage(w.cv, x0, y - 150); if (w.seat) { const a = x0 + 210 + rn(w.seat[0]), b = y - rn(w.seat[1]); g.fillStyle = '#131c2e'; g.fillRect(a - 2, b - 9, 4, 7); g.fillRect(a - 2, b - 13, 5, 4); g.fillStyle = f.cryT > 0 ? '#e4f8ff' : '#5f86ad'; g.fillRect(a + 2, b - 19, 1, 15); if (f.cryT > 0) orb(a + 2, b - 19, 13, '#8fd0ff', .8); } g.globalAlpha = 1; } };
  }
  const orb = T.orb;
  /* мчится по туче из-за края через всю арену */
  function rush(f, d) { const w = f.serpent, a = d > 0 ? ARENA.x0 - 70 : ARENA.x1 + 70, b = d > 0 ? ARENA.x1 + 90 : ARENA.x0 - 90; w.put(a - d * 60, -80); w.dir = w.d = d; f.dive.hit = false; snd('roar', a, 1); snd('passGust', a, 1); swim(f, [[a - d * 60, -80, 0, d], [a - d * 20, -30, 0, d], [a + d * 30, 17, 2, d], [a + d * 110, 20, 2, d], [(a + b) / 2, 19, 2, d], [b - d * 90, 20, 2, d], [b, -20, 0, d], [b + d * 50, -110, 0, d]], 640, { wave: 2.5 }); }

  /* ---------- кольцо ---------- */
  /* вырывается из тучи по одну сторону рыцаря, проходит дугой над головой и уходит в тучу по другую. Пока тело стоит обручем,
     наружу не выйти: столб надо прорубить раньше, чем гром соберётся на вершине дуги */
  const hoopR = () => V.w > 350 ? 92 : 78, hoopH = () => V.w > 350 ? 124 : 168;
  function hoopWay(f, cx, d) {
    const w = f.serpent, R0 = hoopR(), H = hoopH(), a = cx - d * R0, b = cx + d * R0, wide = V.w > 350, hx = b + d * (wide ? 84 : 50), hh = wide ? 96 : 150, base = b + d * (wide ? 122 : 92); w.trail = []; w.dir = w.d = d; w.noose = [cx, R0, 1];
    const C = [[a - d * 8, -150, 0, d], [a - d * 2, -60, 0, d], [a, H * .28, 0, d], [a + d * R0 * .16, H * .68, 0, d], [cx - d * R0 * .46, H * .95, 0, d], [cx, H * 1.02, 0, d], [cx + d * R0 * .46, H * .95, 0, d], [b - d * R0 * .16, H * .68, 0, d], [b, H * .28, 0, d], [b + d * 2, -40, 0, d], [b + d * 26, -84, 0, -d], [base - d * 20, -92, 0, -d], [base, -44, 0, -d], [base + d * 8, hh * .5, 2, -d], [base - d * 6, hh + 26, 3, -d], [lerp(base, hx, .62), hh + 32, 5, -d], [hx, hh, 6, -d]], q = swim(f, C, k => 620 * (1 - .42 * step(.62, 1, k)), { wave: 0, turn: true });
    /* где на пути голова уходит в тучу по другую сторону */
    for (let i = 1; i < q.P.length; i++) { if (!q.in && q.P[i][1] > 0 && q.P[i - 1][1] <= 0) q.in = q.S[i]; if (q.in && !q.out && q.P[i][1] <= 0) { q.out = q.S[i]; break; } } return q;
  }
  /* обруч среди предметов боя: стены, удары по столбам, знаки под ногами */
  function hoop(f, cx, d) {
    const R0 = hoopR(), H = hoopH(); return duelPut({ tag: 'hoop', x: cx, d, k: 1, grip: 3, heat: 0, sore: 0, legs: [0, 0], T: 2.9, age: 0,
      step(q, dt) {
        const w = f.serpent; if (f.dead || hot(f) || q.end) { q.out = (q.out || 0) + dt; q.heat = Math.max(0, q.heat - dt * 5); return q.out > .5; }
        if (q.shut) { q.age += dt; q.k = 1 - .2 * smooth(q.age / q.T); w.noose = [cx, R0, q.k]; q.heat = clamp(q.age / q.T, 0, 1); const m = R0 * q.k - 29; P.x = clamp(P.x, cx - m, cx + m); if (!q.g1 && q.T - q.age < .42) { q.g1 = 1; snd('glintRed', cx); FX.glint(cx, gy(cx) - H - 8, true); } if (Math.random() < dt * 30 * q.heat) { const a = Math.random() < .5 ? -1 : 1; part(cx + a * R0 * q.k, gy(cx) - rnd(4, 60), -a * rnd(10, 50), rnd(-80, -20), rnd(.2, .5), pick([hex('#8fd0ff'), hex('#e4f8ff')]), { glow: true, g: 40 }); } }
        else if (q.legs[0]) P.x = (P.x - cx) * d > -R0 - 8 ? Math.max((P.x - cx) * d, -R0 + 29) * d + cx : P.x; return false;
      },
      flesh: q => q.end ? null : [q.legs[0] && cx - d * R0 * q.k, q.legs[1] && cx + d * R0 * q.k].filter(Boolean), hurt(q, a) { f.serpent.hit = .9; if (!q.shut) return; q.grip -= a?.heavy || a?.art ? 2 : 1; snd('hitMail', cx, .6); },
      threat: q => !q.shut && q.legs[0] && !q.end && (P.x - cx) * d < R0 + 24 && (P.x - cx) * d > -R0 ? { key: 'h', how: 'walk', dir: d } : null,
      front(q, X, Y) {
        const u = q.end ? 0 : q.shut ? 0 : 1, B = puffs(MIST), t = G.calm ? 0 : q.t; if (u) for (const s of [-1, 1]) { if (q.legs[s === d ? 1 : 0]) continue; const x = cx + s * R0, k = smooth(q.t / .4); for (let i = 0; i < 7; i++) puffAt(B, X(x) + (i - 3) * 6 + Math.sin(t * 11 + i) * 1.5, Y(gy(x)) + 2 - 7 * k * (1 - Math.abs(i - 3) / 4), 1.4 + 2.2 * k, .3 + .3 * k, i % 3); g.globalAlpha = 1; for (const e of [-1, 1]) { const a = X(x) + e * 22, y = Y(gy(x)); northLine(a, y - 1, a - 4 * e, y - 7, '#3b1214', 3); northLine(a, y - 2, a - 4 * e, y - 8, '#ff7a52'); } }
        if (q.shut && q.heat > .12 && !G.calm && !q.end) { const h = q.heat, top = gy(cx) - H - 4, p = s => { const e = smooth(h * 1.25), a = s * PI * .5 * (1 - e); return [X(cx + Math.sin(a) * R0 * q.k * .94), Y(gy(cx) - Math.cos(a) * H * .94)]; }; for (const s of [-1, 1]) { const A = p(s); orb(...A, 13 + 10 * h, '#8fd0ff', .5 + .4 * h); discharge([X(cx + s * (R0 * q.k - 10)), Y(gy(cx) - 8)], A, q.t + s, 12); } } },
      glow(q, SX, SY) { if (q.heat > .05) glowAt(g, SX(cx), SY(gy(cx) - H * .8), 110 + 50 * q.heat, '130,190,255', .5 * q.heat * (.8 + .2 * Math.sin(q.t * 44))); } });
  }
  /* гром с вершины дуги в середину */
  function smite(f, cx) { const H = hoopH(), R0 = hoopR(); snd('thunder', cx, 1); snd('slam', cx, .8); G.glare = G.calm ? .1 : .3; shake(6); kick(0, 6); lamp(cx, gy(cx) - 30, 160, '#b9e2ff', .5); pillar(f, cx, 1.6, H); plash(cx, 1.3, 0, true); if (Math.abs(P.x - cx) < R0) duelBurn(f, 'storm', { x: P.x - f.serpent.dir * 2, dmg: 42, stam: 40, push: 40, unblock: true, fell: true }); }
  /* столб молнии от седока вниз */
  function pillar(f, x, k = 1, top = 210) { const src = () => [x, gy(x) - top]; return duelPut({ tag: 'pillar', x, step: q => q.t > .34, front(q, X, Y) { const a = 1 - q.t / .34, [u, v] = src(); wireBolt(X(u), Y(v), Y(gy(x)), rn(x) + (q.t * 24 | 0), a, k); if (!G.calm) for (const d of [-1, 1]) discharge([X(x), Y(gy(x)) - 2], [X(x + d * 70 * (1 - a)), Y(gy(x)) - 2], q.t, 12); }, glow(q, SX, SY) { glowAt(g, SX(x), SY(gy(x) - 40), 150 * k, '170,214,255', .9 * (1 - q.t / .34)); } }); }

  /* ---------- сам змей среди предметов боя ---------- */
  function shown(f) {
    return duelPut({ tag: 'wyrm',
      back(q, X, Y) {
        const w = f.serpent; if (!w?.on) return; const t0 = performance.now(), old = w.cost > 8 && w.cv && (w.odd ^= 1), g0 = rn(Y(0)), up = clamp(g0 + 8, 120, 330); if (!old) { w.paint(Math.floor(V.ex) - 10, V.w + 20, up); w.cost = lerp(w.cost || 4, performance.now() - t0, .08); } g.drawImage(w.cv, X(w.x0), g0 - w.up);
      },
      front(q, X, Y) { const w = f.serpent; if (w?.on && w.cv) froth(w, X, Y); },
      glow(q, SX, SY) { const w = f.serpent; if (!w?.on || !w.eye) return; glowAt(g, SX(w.eye[0]), SY(-w.eye[1]), 15, '255,184,80', .5 * (w.q.lid ?? 1)); if (w.glow > .05) glowAt(g, SX(w.gx), SY(-w.gh), 70, '140,198,255', .7 * w.glow); } });
  }
  /* обруч разжался: тело оседает в тучу, остаётся шея; дальнее кольцо вдали поднимается не сразу */
  function unwind(f, dt) {
    const w = f.serpent; if (!w.long || f.state === 'hold') { if (w.home && (w.rear ?? 1) < 1) w.rear = Math.min(1, (w.rear ?? 1) + dt * .9); return; }
    w.sag += dt * (160 + w.sag * 3.4); if (!w.sunk) { w.sunk = true; for (const s of [-1, 1]) if (w.noose) plash(w.noose[0] + s * w.noose[1] * w.noose[2], .9, 0, s > 0); }
    if (w.sag < 250) { w.home = false; return; } w.trail = w.C.map(p => p.slice()).reverse(); w.sag = 0; w.noose = null; w.sunk = false; w.rear = 0; w.mix = 0; w.shape(false);
  }
  /* что делает змей, пока владыка жив: зовётся каждый миг */
  function ride(f, dt) {
    const w = f.serpent, s = f.state, h0 = w.h, m = DUEL.thunder.moves[f.action]; w.on = true; if (f.flash > 0) w.hit = Math.max(w.hit, .9);
    w.q.lid = s === 'kneel' ? .3 : s === 'stun' ? .55 : (f.duelT + .4) % 3.7 < .1 ? .1 : 1; if (s !== 'wind' && s !== 'attack' && s !== 'recover') { f.reared = null; f.lunge = null; }
    if (s === 'move') { hover(f, dt); f.behindT = (P.x - w.x) * w.dir < 2 ? (f.behindT || 0) + dt : 0; if (f.behindT > .34) { f.behindT = 0; f.dive = { s: 'down', turn: true }; plunge(f, 470); f.begin('bank', 99); } }
    else if (s === 'wind' || s === 'attack' || s === 'recover') { if (m?.rein) m.rein(f, s, f.anim, dt); else hover(f, dt, { still: true }); }
    else if (s === 'hurt') { if (f.feeling === 'parried' && f.dur < 1) f.dur = 1.06; const k = env(f.anim, 0, .12, .5, .9); w.home = true; w.to('h', lerp(44, 34, f.anim), 7, dt); w.to('x', w.x - w.dir * 20 * k, 5, dt); w.ease({ hd: -.3 * k + .2, jaw: .55 * k + .06, roll: .34 * Math.sin(f.t * 13) * (1 - f.anim), yaw: .5, fr: .9 * k }, 11, dt); }
    else if (s === 'stun' && f.crashing) {
      const end = along(f, dt); w.q.jaw = .8; w.q.lid = .25; w.q.fr = .15; w.to('roll', .34 * Math.sin(f.t * 12), 9, dt, w.q);
      if (f.crashing === 1 && h0 > 0 && w.h <= 0) { snd('slam', w.x, 1); snd('thunder', w.x, .6); shake(6); kick(0, 7); for (const d of [-1, 0, 1]) plash(w.x + d * 46, d ? 1.1 : 1.6, d * .5, !d); FX.ring(w.x, gy(w.x) - 6, 64, '#a8defa', .3); }
      if (end && f.crashing === 1) { f.crashing = 2; surface(f, w.dir, 500, { h: 40 }); } else if (end) { f.crashing = 0; f.way = null; w.home = true; f.thud = false; }
    }
    else if (s === 'kneel' || s === 'stun') { const u = f.anim, k = step(0, .14, u) * (1 - step(.84, 1, u)); w.home = true; const x = P.x - w.dir * 54; w.to('x', clamp(x, w.x - 60, w.x + 60), 2, dt); w.to('h', lerp(nest().h * .8, 28.5, k) + .8 * Math.sin(f.t * 3.2) * k, 8, dt); w.ease({ hd: .05, jaw: .3 * k + .05 * Math.sin(f.t * 5), roll: .12 * Math.sin(f.t * 3.2), yaw: .5, fr: .1, tongue: .7 * k, pupil: .36 }, 8, dt); if (!f.thud && u > .14) { f.thud = true; snd('slam', w.x, .8); plash(w.x + w.dir * 20, 1); shake(2); } if (u < .1) f.thud = false; }
    if (s !== 'bank' && s !== 'deep' && s !== 'soar' && s !== 'wake' && s !== 'hold') crossing(f, h0);
    unwind(f, dt); w.step(dt); place(f); f.seat = null;
    /* камера держит в кадре и рыцаря, и всю шею */
    const q = f.dive, wide = V.w > 350; f.camTo = s === 'deep' ? P.x + (q.s === 'burst' ? q.d * 36 : 0) : s === 'soar' ? P.x + (q.s === 'edge' || q.s === 'rush' ? q.d * 48 : 0) : s === 'bank' ? P.x : s === 'hold' ? q.hoop.x + q.hoop.d * (wide ? 58 : 60) : P.x - w.dir * (wide ? 58 : 54);
  }
  /* седло: где сидит всадник и как наклонена шея */
  function saddle(f) { const w = f.serpent; return w?.on && w.seat ? w.seat : null; }
  /* то же для хода боя: седло едва нарисовано — верим рисунку, давно не рисовали — считаем от затылка */
  const seatAt = w => w.seat && w.t - w.seatT < .1 ? w.seat : [w.x - w.dir * 86, w.h + 22, 0];

  return { hot, env, gy, edge, roomy, NEST, nest, post, plash, froth, swell, hover, swim, along, plunge, surface, crossing, home, sideOf, place, parts, FANG, bite, snapFx, plough, tail, launch, crash, circle, skyline, rush, hoopR, hoopH, hoopWay, hoop, smite, unwind, pillar, shown, ride, saddle, seatAt, part_, MIST, VOLT, discharge };
})();
