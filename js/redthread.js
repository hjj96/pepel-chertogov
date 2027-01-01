'use strict';
/* Бой Пряхи — «Красная нить». Колет двумя передними спицами и режет ими же, как ножницами; мечет веретено на нити
   и подтягивает к себе; стелет липкие сети; сыплет иглы с потолка. Сама уходит под потолок и падает оттуда.
   Нить можно отбить, сеть — срубить, кладку — раздавить. Во второй половине качается на нити через всю поляну
   и натягивает красный станок: тонкая нитка светлеет, а через миг режет. */
{
  const T = sagaLordArt.tools, { step, unit, orb, dot, stroke, glintAt, windFlash, sparkle } = T, L = sagaLordArt.lords.spinner;
  const B = { ...POSE_OF.spinner, ax: 10.4, ay: 9, wa: -30, bx: 14, by: -6, op2: .7 }, kf = (n, rows) => sagaLordArt.keyframes(n, B, rows);
  const RED = ['#3a0c16', '#7c1a2a', '#d23246', '#ff7568', '#ffd9b8'], SILK = ['#8d7f70', '#cfc2a8', '#fff6de'], GLOW = '255,62,58', env = (u, a, b, c, d) => step(a, b, u) * (1 - step(c, d, u));

  /* ---------- движения ---------- */
  const PAIR = [[0, {}], [.34, { ln: -7, hx: -4, hy: -22, nod: -8, ax: 12, ay: 4, wa: -60, bx: 15, by: -10, op2: 1, tw: .3 }, easeOut], [.6, { ln: -9, hx: -5, hy: -24, nod: -10, ax: 13, ay: 2, wa: -70, bx: 16, by: -11, op2: 1, jaw: .5, tw: .45 }], [.72, { ln: 13, hx: 7, hy: -14, nod: 10, hdx: 1.8, ax: 17, ay: 7, wa: 14, bx: 11, by: 3, op2: 1, jaw: .7, tw: .75 }, whip], [.96, { ln: -1, hx: -1, hy: -20, nod: -3, ax: 9, ay: 7, wa: -34, bx: 16, by: -8, op2: 1, tw: -.35 }, easeOut], [1.1, { ln: 14, hx: 8, hy: -13, nod: 11, hdx: 2, ax: 9, ay: 11, wa: 30, bx: 18, by: 4, op2: 1, jaw: .7, tw: -.6 }, whip]];
  kf('snStab', [...PAIR, [1.5, { ln: 8, hx: 4, hy: -14, nod: 7, ax: 11, ay: 10, wa: 12, bx: 15, by: 2, op2: .8, tw: -.2 }], [2.1, {}]]);
  kf('snStabs', [...PAIR, [1.34, { ln: -3, hx: -2, hy: -24, nod: -8, ax: 13, ay: -2, wa: -84, bx: 17, by: -12, op2: 1, jaw: .5 }, easeOut], [1.48, { ln: 17, hx: 9, hy: -11, nod: 13, hdx: 2.4, ax: 18, ay: 8, wa: 24, bx: 18, by: 6, op2: 1, jaw: .9, tw: .1 }, whip], [1.8, { ln: 12, hx: 5, hy: -13, nod: 9, ax: 14, ay: 9, wa: 16, bx: 15, by: 4, op2: .8 }], [2.4, {}]]);
  /* ножницы: руки крест-накрест над головой и вниз вместе с лезвиями */
  kf('snShear', [[0, {}], [.5, { ln: -10, hx: -6, hy: -25, nod: -9, ax: 12, ay: -5, wa: -112, bx: 17, by: -12, op2: 1, tw: -.3, jaw: .4 }, easeOut], [.86, { ln: -12, hx: -7, hy: -27, nod: -10, ax: 13, ay: -6, wa: -122, bx: 18, by: -13, op2: 1, tw: -.4, jaw: .8 }], [.98, { ln: 16, hx: 9, hy: -12, nod: 12, hdx: 2.2, ax: 17, ay: 3, wa: 8, bx: 13, by: 1, op2: 0, tw: .4, jaw: 1 }, whip], [1.4, { ln: 14, hx: 8, hy: -12.6, nod: 10, ax: 16, ay: 4, wa: 12, bx: 13, by: 2, op2: 0, jaw: .6 }], [2, {}]]);
  /* веретено: замах из-за спины, бросок, рывок нити на себя обеими руками */
  kf('snDart', [[0, {}], [.42, { ln: -6, hx: -4, hy: -20, nod: -5, tw: -.9, ax: -8, ay: -4, ab: -4, wa: -170, bx: 15, by: -2, op2: .9 }, easeOut], [.7, { ln: -8, hx: -5, hy: -21, nod: -7, tw: -1, ax: -10, ay: -4, ab: -4, wa: -176, bx: 17, by: -3, op2: 1 }], [.8, { ln: 11, hx: 6, hy: -15, nod: 8, tw: 1, hdx: 1.6, ax: 20, ay: 1, ab: 2, wa: -4, bx: 3, by: 7, op2: .4 }, whip], [1.1, { ln: 9, hx: 5, hy: -15.6, nod: 6, tw: .9, ax: 19, ay: 2, ab: 2, wa: -2, bx: 5, by: 7, op2: .3 }], [1.3, { ln: -8, hx: -4, hy: -19, nod: -4, tw: -.6, ax: 6, ay: 6, ab: 4, wa: -20, bx: 10, by: 5, op2: 0 }, easeOut], [1.6, { ln: -6, hx: -3, hy: -18, nod: -2, tw: -.4, ax: 7, ay: 7, ab: 4, wa: -24, bx: 11, by: 3, op2: .2 }], [2.2, {}]]);
  kf('snClimb', [[0, {}], [.3, { ln: 5, hx: 0, hy: -9, nod: 8, bx: 10, by: 5, op2: .4, ax: 11, ay: 10, wa: 14 }, easeOut], [.56, { ln: -4, hx: -1, hy: -21, nod: -18, bx: 11, by: -22, bb: 4, op2: 1, ax: 9, ay: 9, wa: 22 }, easeOut], [.8, { ln: -2, hx: 0, hy: -13, nod: -20, bx: 11, by: -21, bb: 4, op2: 0, ax: 9, ay: 9, wa: 26 }], [1, { ln: -1, hy: -24, nod: -16, bx: 10, by: -23, bb: 4, op2: 0, ax: 8, ay: 9, wa: 30 }, easeOut], [1.6, {}]]);
  /* руки играют на станке: вверх — основа, вниз — уток */
  kf('snLoom', [[0, {}], [.5, { ln: -5, hx: -2, hy: -27, nod: -14, ax: 15, ay: -3, wa: -96, bx: 18, by: -14, op2: 1, jaw: .3 }, easeOut], [.84, { ln: -6, hx: -2, hy: -29, nod: -16, ax: 15, ay: -5, wa: -102, bx: 18, by: -16, op2: 1, jaw: .6 }], [.96, { ln: 3, hx: 2, hy: -24, nod: 2, ax: 16, ay: 3, wa: -60, bx: 18, by: -3, op2: 0, jaw: .5 }, whip], [2, { ln: 0, hx: 0, hy: -25, nod: -4, ax: 15, ay: 0, wa: -74, bx: 18, by: -8, op2: .3 }], [2.6, {}]]);
  kf('snWhirl', [[0, {}], [.4, { ln: 3, hx: -2, hy: -12, nod: 6, tw: -1, ax: 7, ay: 9, wa: 12, bx: 8, by: 7, op2: 0 }, easeOut], [.64, { ln: 4, hx: -2, hy: -10, nod: 8, tw: -1, ax: 6, ay: 10, wa: 20, bx: 7, by: 8, op2: 0 }], [.74, { ln: 0, hx: 0, hy: -17, nod: -4, tw: 1, ax: 18, ay: 4, wa: -8, bx: 17, by: 0, op2: 1, jaw: .7 }, whip], [1.6, { ln: 0, hx: 0, hy: -16, nod: -2, ax: 17, ay: 5, wa: -4, bx: 16, by: 1, op2: 1, jaw: .4 }], [2.2, {}]]);
  kf('snBrood', [[0, {}], [.34, { ln: -3, hx: -1, hy: -21, nod: -14, ax: 9, ay: 9, wa: 24, bx: 14, by: -20, bb: 3, op2: 1 }, easeOut], [.7, { ln: -3, hx: -1, hy: -22, nod: -16, ax: 9, ay: 9, wa: 30, bx: 14, by: -21, bb: 3, op2: 0, jaw: .3 }], [.95, { ln: 3, hx: 1, hy: -18, nod: 2, ax: 9, ay: 9, wa: 34, bx: 16, by: -6, op2: 0, jaw: .2 }], [1.2, { ln: 5, hx: 2, hy: -16.6, nod: 7, ax: 9, ay: 9, wa: 36, bx: 15, by: 2, op2: .2 }], [1.8, {}]]);

  /* ---------- восемь ног ---------- */
  /* каждая нога либо стоит на земле, либо тянется туда, куда велит приём. x вперёд от тела, y вниз от линии ног */
  const SHOW = { 7: [60, -66], 3: [41, -78] };
  const poke = (u, t, rise = .16) => step(t - .06, t, u) * (1 - step(t + .12, t + .12 + rise, u));
  function legs(e, r, s) {
    const { face, a, dt, time } = r, { u, w, hit, cool } = s, m = s.going ? e.action : '', on = e.x >= ARENA.x0 && e.x <= ARENA.x1, foot = x => on ? northArenaX(x, 4) : x, fold = T.spiderFold(e);
    const back = a.lastFace !== face || Math.abs(e.x - r.x) > 70; if (back) for (const l of a.legs) { l.x = a.x + face * l.d; l.y = l.go = 0; l.pin = null; } a.lastFace = face;
    a.wheel = ((a.wheel || 0) + dt * (e.wheel || .3)) % TAU; a.bare = !!e.armless;
    const run = hit && (m === 'rush' || m === 'skitter') ? env(u, 0, .08, .86, 1) : 0, drop = e.dropping ? unit(-(e.lift || 0) / 59) : 0, hung = Math.max(e.hung || 0, drop), curl = drop ? .7 : e.curl ?? 1;
    if (run || hung > .02) for (const l of a.legs) { l.x = a.x + face * l.d; l.y = l.go = 0; l.pin = null; } else a.walk(dt);
    const travel = run ? (e.x - (e.fromX ?? e.x)) * face : 0, turnA = m === 'whirl' && (hit || cool) ? hit ? smooth(u) * 3 * Math.PI : 0 : 0, wheelOn = m === 'whirl' ? w ? 0 : hit ? env(u, 0, .1, .9, 1) : 0 : 0;
    for (const [i, l] of a.legs.entries()) {
      l.x = foot(l.x); let k = 0, x = 0, y = 0;
      if (hung > .02) { /* висит: лапы поджаты и перебирают воздух, на качелях передняя пара смотрит вперёд */ const lance = e.state === 'sway' && (i === 7 || i === 3) ? smooth(e.low || 0) : 0; k = hung; x = lerp(l.d * lerp(1.04, .4, curl), i === 7 ? 76 : 60, lance); y = lerp(lerp(-2, -24 - (i % 3) * 6, curl) + Math.cos(time * 3.1 + i * 2) * 1.8 * curl + fold * (1 - curl), i === 7 ? -9 : -19, lance); }
      else if (run) { const t = (((travel / 42 + ((i % 3) * 2 + Number(l.near)) / 6) % 1) + 1) % 1, v = unit((t - .45) / .55); l.x = foot(l.x + face * 42 * (.225 - t + smooth(v)) * run); l.y = -Math.sin(Math.PI * v) * run * (7 + i % 3); }
      else if (wheelOn > .01) { /* ближние ноги идут вперёд-назад, дальние навстречу: вместе это одно колесо */
        const ph = ((turnA + (i & 3) * Math.PI / 4) % Math.PI + Math.PI) % Math.PI, c = Math.cos(ph), q = Math.sin(ph); k = wheelOn; x = (l.near ? c : -c) * 84; y = (l.near ? 2 : -9) + (l.near ? q * 2 : -q * 6) - 7 + fold; }
      else if (m === 'whirl' && w) { k = step(.06, .8, u); x = l.d * lerp(1, .62, k) + Math.sin(time * 26 + i) * .9 * k; y = -2 + fold; }
      else if (i === 7 || i === 3) {
        const near = i === 7, [X0, Y0] = SHOW[i], D = e.aimD ?? 74;
        if (m === 'stab' || m === 'stabs') {
          const H = DUEL.spinner.moves[m].hits; k = w ? step(near ? 0 : .12, near ? .7 : .86, u) : hit ? 1 : 1 - step(.1, .74, u); let d = 0; if (hit) for (const [n, h] of H.entries()) if (n === 2 || n === (near ? 0 : 1)) d = Math.max(d, poke(u, h.at, .1)); if (cool) d = near ? 0 : 1;
          x = lerp(X0 + 3 * Math.cos(time * 7 + i), clamp(D + (near ? 4 : -6), 26, 96), d); y = lerp(Y0 + 4 * Math.sin(time * 9 + i), 0, d) + fold;
        } else if (m === 'shears') {
          /* верхнее лезвие идёт вниз, нижнее вверх: перекрещиваются на уровне груди */
          const c = w ? 0 : hit ? step(.1, .22, u) : 1, open = w ? step(.04, .78, u) : 1; k = (near ? open : open) * (cool ? 1 - step(.1, .74, u) : 1); x = lerp(near ? 82 : 90, near ? 88 : 76, c) + 2 * Math.cos(time * 6 + i) * (1 - c); y = lerp(near ? -76 : -5, near ? -5 : -52, c) + fold;
        } else if (m === 'loom') { k = w ? step(near ? 0 : .1, .8, u) : hit ? 1 - step(.9, 1, u) : 0; x = (near ? 62 : 46) + 5 * Math.cos(time * 11 + i); y = (near ? -58 : -72) + 9 * Math.sin(time * 13 + i * 1.7) + fold; }
        else if (m === 'dart' || m === 'net') { k = w ? .9 * step(.05, .6, u) : hit ? .9 * (1 - step(.02, .2, u)) : 0; x = near ? 52 : 34; y = near ? -34 : -44; }
        else if (e.state === 'change') { k = env(u, .1, .4, .72, .95); x = near ? 66 : 44; y = (near ? -70 : -84) + 8 * Math.sin(time * 17 + i); }
        else if (e.state === 'stuck') { k = env(u, 0, .08, .7, .95); x = (near ? 84 : 66) + 3 * Math.sin(time * 15 + i * 2) * (1 - u); y = fold; }
      }
      if (k < .005) { l.up = 0; l.pin = null; continue; } a.aim(i, foot(e.x + x * face), y, k); if (k > .95 && !hung) { l.x = foot(e.x + face * l.d); l.go = l.y = 0; }
    }
    return true;
  }

  /* ---------- нити у самой Пряхи ---------- */
  /* всё в осях фигуры: вперёд — плюс */
  function thread(x0, y0, x1, y1, sag, k = 1, beat = 0) { let x = x0, y = y0; const n = Math.max(6, rn(Math.hypot(x1 - x0, y1 - y0) / 7)); g.save(); g.globalAlpha *= k; for (let i = 1; i <= n; i++) { const u = i / n, X = lerp(x0, x1, u), Y = lerp(y0, y1, u) + 4 * u * (1 - u) * sag + Math.sin(u * 9 - G.ft * 23) * beat * Math.sin(u * Math.PI); stroke(x, y + 1, X, Y + 1, RED[0]); stroke(x, y, X, Y, i % 5 === rn(G.ft * 14) % 5 ? RED[4] : RED[2]); x = X; y = Y; } g.restore(); }
  function threads(e, r, s) {
    const { off, hand, face, a } = r, { u, w, hit, act, going } = s, f0 = s.die ? 1 - step(0, .2, s.die) : 1;
    /* нить, на которой висит: из брюшка вверх и через поднятую кисть */
    if ((e.hung || 0) > .02 && !s.die) { const [hx, hy] = e.pin ? [e.pin, -e.pinH] : silkHook(e.x), [wx, wy] = a.whorl, X = PX(-a.rx) + wx, Y = PX(-a.ry) + wy - 14, k = e.hung, x1 = (hx - e.x) * face, y1 = hy + ground(e.x) - e.y; thread(X, Y, x1, y1, 0, k, e.pin ? 0 : 1.2); if (off) thread(off[0], off[1], x1, y1, 0, k, 1); }
    if (e.dart && hand) { const q = e.dart, X = (q.x - e.x) * face - 8, Y = q.y - e.y; thread(hand[0], hand[1], X, Y, q.home ? 0 : Math.max(0, 14 - q.t * 30), 1, q.grip ? 1.4 : .5); }
    if (!going) return; const v = s.light;
    if (act === 'dart' || act === 'net' || act === 'needles' || act === 'loom' || act === 'climb' || act === 'brood') {
      const at = act === 'dart' ? e.armless ? hand : r.tip || hand : off; if (w && act !== 'brood') glintAt(at, e.unblock, windFlash(e, s)); orb(at[0], at[1], 15, act === 'net' ? '#fce4c5' : r.d.glow, v * .5);
      if (act === 'needles' || act === 'loom') { const pull = w ? step(0, .7, u) : hit ? 1 - step(.5, .95, u) : 0; for (let i = -1; i < 2; i++) { const [hx, hy] = silkHook(e.x + face * (off[0] + i * 46 + 20)); thread(off[0], off[1], (hx - e.x) * face, hy + ground(e.x) - e.y, 8 * (1 - pull), pull * .8, 1.2); } }
      if (act === 'net' && (w || hit && u < .28)) for (let i = 0; i < 4; i++) { const t = G.ft * 8 + i * 1.6, x = off[0] + Math.sin(t) * 5 * v, y = off[1] + Math.cos(t) * 5 * v; stroke(x, y, off[0], off[1], SILK[2]); if (r.tip) stroke(r.tip[0], r.tip[1], x, y, i % 2 ? SILK[1] : SILK[2]); }
      return;
    }
    if (act === 'whirl' && w) for (const d of [-1, 1]) glintAt([d * 58, -8], e.unblock, windFlash(e, s));
    for (const i of act === 'whirl' ? [] : [3, 7]) { const l = a.legs[i]; if (!l.f || l.up < .2) continue; const p = [PX(-a.rx) + l.f[0], PX(-a.ry) + l.f[1]]; if (w && (i === 7 || act === 'shears')) glintAt(p, e.unblock, windFlash(e, s)); orb(p[0], p[1], 12, r.d.glow, v * .5); }
    if (act === 'shears' && hit) { const k = env(u, .16, .2, .26, .5); if (k > .02) { g.save(); g.globalAlpha *= k; stroke(66, -58, 96, -6, '#fff1dc', 2); stroke(66, -6, 92, -56, '#ffb3a0', 1); sparkle(80, -33, '#fff6e0', rn(3 + 7 * k)); g.restore(); orb(80, -32, 34, '#ff6a5a', .6 * k); } }
  }

  /* ---------- веретено на нити ---------- */
  const PINS = 2, pinCv = v => made('snpin' + v, () => { const b = new Buf(44, 13), y = 6, n = SPD.n, q = SPD.r, W = HUE.wood; b.rect(0, y, 30, 1, W[5]); b.rect(0, y + 1, 30, 1, W[2]); b.poly([29, y - .4, 43, y + .8, 29, y + 2], (x, j) => j <= y ? n[4] : n[2]); b.rect(9, y - 4, 3, 10, n[1]); b.rect(9, y - 4, 3, 1, n[3]); b.poly([12, y - 1, 16, y - 3, 22, y - 2.4, 28, y, 28, y + 1.6, 22, y + 4, 16, y + 5, 12, y + 3], (x, j) => q[clamp((j < y - 1 ? 4 : j < y + 2 ? 3 : 2) - ((x + j + v * 2) % 4 === 0 ? 1 : 0), 1, 5)]); b.outline(EDGE); return b.canvas(); });
  function hurlPin(f) {
    const d = f.face; f.armless = true; f.dartBack = undefined; snd('boltThrow', f.x, .6); snd('ropeRun', f.x, .5);
    f.dart = duelPut({ tag: 'dart', x: f.x + d * 34, y: f.y - 42, x0: f.x + d * 34, d, v: 470, home: false, done: 0, far: 250,
      step(q, dt) {
        if (f.dead || f.dart !== q || !(f.state === 'attack' && f.action === 'dart')) { if (f.dart === q) { f.dart = null; f.armless = false; } return true; }
        if (!q.home) {
          const was = q.x; q.x += d * q.v * dt; q.y = lerp(q.y, ground(q.x) - 21, 1 - Math.exp(-dt * 8));
          if (!q.done && (P.x - was) * d > -9 && (P.x - q.x) * d < 9 && q.y > P.y - 38 && q.y < P.y + 2) {
            const r = duelBurn(f, 'steel', { x: q.x - d * 16, dmg: 13, stam: 26, push: 30, parry: true }); if (r !== 'none') { q.done = 1; if (r === 'parry') { snap(f, q); return true; } if (r === 'hit') { q.grip = true; f.caught = true; lordSpeak(f, 'caught'); snd('hookCast', P.x, .8); snd('twang', P.x, .9); } if (r !== 'dodge') this.reel(q); }
          }
          if (!q.home && (Math.abs(q.x - q.x0) > q.far || q.x < ARENA.x0 + 6 || q.x > ARENA.x1 - 6)) { snd('boltStick', q.x, .6); FX.dust(q.x, 3, 5, 40); this.reel(q); }
        } else {
          q.wait = (q.wait || 0) - dt; if (q.wait > 0) return false; q.x -= d * (q.grip ? 330 : 420) * dt; q.y = lerp(q.y, f.y - 36, 1 - Math.exp(-dt * 5));
          /* нитка тащит рыцаря к ногам хозяйки */
          if (q.grip) { if (P.state === 'die' || (P.x - f.x) * d < 56 || P.state === 'roll') q.grip = false; else { P.vx = -d * 330; q.x = P.x - d * 2; q.y = P.y - 22; } }
          if ((q.x - f.x) * d < 30) { f.dart = null; f.armless = false; snd('axeCatch', f.x, .5); if (f.caught) duelGo(f, duelHot(f) ? 'stabs' : 'stab', .5); else f.begin('recover', .34); return true; }
        }
        return false;
      },
      reel(q) { q.home = true; q.wait = q.grip ? 0 : .09; f.dartBack = f.t; },
      threat: q => !q.home && !q.done && (P.x - q.x) * d > 0 && (P.x - q.x) * d < 110 ? { key: 'd', how: 'parry', dir: d, face: -d } : null,
      front(q, X, Y) { const c = pinCv(rn(G.ft * 22) % PINS), x = X(q.x), y = Y(q.y); g.save(); g.translate(rn(x), rn(y)); if (d < 0) g.scale(-1, 1); g.drawImage(c, -34, -6); g.restore(); if (!q.home) { g.globalAlpha = .5; g.fillStyle = RED[3]; for (let i = 0; i < 5; i++) g.fillRect(rn(x - d * (30 + i * 9)), rn(y - 1 + (i % 3)), 6 - i, 1); g.globalAlpha = 1; } },
      glow: (q, SX, SY) => glowAt(g, SX(q.x), SY(q.y), 20, GLOW, .4) });
  }
  /* отбитая нить лопается: в руке остаётся хвостик */
  function snap(f, q) { f.dart = null; f.armless = false; f.caught = false; f.frayAt = f.duelT; f.poise -= 22; snd('silkCut', q.x, 1); snd('twang', f.x, 1); FX.ring(q.x, q.y, 20, '#ffb896', .26); for (let i = 0; i < 20; i++) part(lerp(f.x + f.face * 20, q.x, i / 19), lerp(f.y - 38, q.y, i / 19), rnd(-40, 40), rnd(-90, -10), rnd(.3, .7), hex(pick(RED.slice(2))), { g: 240 }); lordSpeak(f, 'cut'); f.begin('hurt', .8); }

  /* ---------- липкая сеть ---------- */
  /* сеть лежит на траве: спицы к краям, между ними провисшие кольца, по краю зацепки за стебли */
  const netCv = v => made('snnet' + v, () => {
    const b = new Buf(64, 30), R = rng(71 + v), cx = 32, cy = 16, n = 13, c0 = SILVERWEB[4], c1 = SILVERWEB[6], c2 = SILVERWEB[7], dim = rgb(20, 16, 22, 130);
    const rim = [...Array(n)].map((_, i) => { const a = (i + R() * .34) / n * TAU, r = .86 + R() * .26; return [cx + Math.cos(a) * 25 * r, cy + Math.sin(a) * 8.4 * r]; }), at = (q, t) => [lerp(cx, q[0], t), lerp(cy - 2.4 * (1 - t), q[1], t)];
    for (const q of rim) { const h = q[1] < cy ? R.int(3, 8) : R.int(0, 3); b.line(q[0], q[1] + 1, q[0] + R.int(-3, 3), q[1] + 1 - h, dim); b.line(q[0], q[1], q[0] + R.int(-3, 3), q[1] - h, c0); }
    for (const [dy, tone] of [[1, 0], [0, 1]]) { for (const q of rim) { const o = at(q, 0); b.line(o[0], o[1] + dy, q[0], q[1] + dy, tone ? c0 : dim); } for (const t of [.26, .48, .72, .98]) for (let i = 0; i < n; i++) { const p = at(rim[i], t), q = at(rim[(i + 1) % n], t), m = at([(rim[i][0] + rim[(i + 1) % n][0]) / 2, (rim[i][1] + rim[(i + 1) % n][1]) / 2], t * .86); b.path([p[0], p[1] + dy, m[0], m[1] + dy, q[0], q[1] + dy], tone ? t > .9 || t < .3 ? c1 : c0 : dim); } }
    for (const q of rim) if (R() < .7) b.set(rn(q[0]), rn(q[1]), c2); b.rect(cx - 1, cy - 3, 3, 2, c2); return b.canvas();
  });
  function castNet(f, x1, T, v) {
    const x0 = f.x + f.face * 22, y0 = f.y - 46, hi = 30 + Math.abs(x1 - x0) * .2; x1 = clamp(x1, ARENA.x0 + 14, ARENA.x1 - 14);
    const at = q => { const u = clamp(q.t / T, 0, 1); return [lerp(x0, x1, u), lerp(y0, ground(x1) - 3, u) - Math.sin(u * Math.PI) * hi]; };
    return duelPut({ tag: 'net', x: x1, T, life: 7, on: 0, v, age: 0,
      step(q, dt) {
        if (f.dead) return true; q.age = q.t; const [x, y] = at(q);
        if (q.t < T) { const o = .02, [x2, y2] = at({ t: q.t + o }); q.bx = x; q.by = y; q.vx = (x2 - x) / o; q.vy = (y2 - y) / o; if (Math.abs(P.x - x) < 12 && y > P.y - 36 && y < P.y + 2) { const r = duelBurn(f, 'web', { x: x - Math.sign(q.vx) * 8, dmg: 9, stam: 24, push: 20 }); if (r !== 'none') { if (r === 'hit') lordSpeak(f, 'caught'); return true; } } return false; }
        if (!q.on) { q.on = 1; snd('slap', x1, .5); FX.dust(x1, 8, 5, 24); }
        if (q.t > T + q.life) return true;
        /* на земле: наступил — запутался. Перекат рвёт её, прыжок перелетает */
        if (q.t > T + .18 && !P.air && P.state !== 'die' && Math.abs(P.x - x1) < 15 && Math.abs(P.y - ground(x1)) < 8) { if (P.state === 'roll') { tear(q); return true; } northR().snare = 1.25; snd('silkCut', x1, .6); FX.text(P.x, P.y - 44, 'Сеть!', hex('#f3e8cd')); lordSpeak(f, 'caught'); f.cd = Math.min(f.cd, .06); return true; }
        return false;
      },
      box: () => [x1, 15, -3, 14], cut(q) { if (q.t < T) return false; tear(q); q.gone = true; return true; },
      threat: q => q.t < T && T - q.t < .2 && Math.abs(P.x - x1) < 20 ? { key: 'n', how: 'roll', dir: Math.sign(P.x - f.x) || 1 } : null,
      front(q, X, Y) {
        if (q.t < T) { if (q.bx !== undefined) silkThrown(X, Y, { x: q.bx, y: q.by, vx: q.vx, vy: q.vy, age: q.t, src: f }); return; }
        const k = easeOut(clamp((q.t - T) / .12, 0, 1)), w = rn(64 * (.4 + .6 * k)), h = rn(30 * (1.3 - .3 * k)), x = rn(X(x1)), y = rn(Y(ground(x1))); g.globalAlpha = .9 * clamp((T + q.life - q.t) / .6, 0, 1); g.drawImage(netCv(v % 3), x - (w >> 1), y + 5 - h, w, h); g.globalAlpha = 1;
        /* роса: блик пробегает по кольцам */ const s = (G.ft * .6 + x1 * .01) % 1.6; if (s < 1) northPixel(x - 22 + 44 * s, y - 9 + 5 * Math.sin(s * 9), 1, 1, '#ffffff');
      } });
    function tear() { snd('rip', x1, .8); for (let i = 0; i < 14; i++) part(x1 + rnd(-18, 18), ground(x1) - rnd(1, 8), rnd(-40, 40), rnd(-70, -10), rnd(.3, .8), SILVERWEB[4 + i % 3], { g: 120 }); }
  }

  /* ---------- игольный дождь ---------- */
  function needle(f, x, T, dmg = 17) {
    if (x < ARENA.x0 + 6 || x > ARENA.x1 - 6) return; const c = silkPinArt(), H = 176;
    const drop = q => q.t < T - .1 ? 0 : clamp((q.t - T + .1) / .1, 0, 1), lift = q => clamp((q.t - T - .46) / .34, 0, 1);
    duelPut({ tag: 'needle', x, T, hit: false, stuck: 0,
      step(q, dt) {
        if (f.dead && q.t < T) return true; if (q.t >= T && !q.stuck) { q.stuck = 1; snd('boltStick', x, .5); snd('tapIron', x, .3); FX.stone(x, ground(x) - 2, 3, 46); shake(.5); }
        if (!q.hit && q.t >= T - .03 && q.t < T + .09 && duelIn(x, 5, -2, 60)) { const r = duelBurn(f, 'steel', { x: x - Math.sign(P.x - x || 1) * 2, dmg, stam: 22, push: 40, unblock: true }); if (r !== 'none') q.hit = true; } return q.t > T + .8;
      },
      threat: q => T - q.t > 0 && T - q.t < .24 && Math.abs(P.x - x) < 15 ? { key: 'n', how: T - q.t < .17 ? 'roll' : '', dir: -Math.sign(f.x - P.x) || 1 } : null,
      front(q, X, Y) {
        const sx = rn(X(x)), gy = rn(Y(ground(x))), k = smooth(q.t / .18), up = lift(q), d = drop(q), near = clamp(1 - (T - q.t) / T, 0, 1), y = lerp(gy - H - 40, gy - 44, d * d) - up * 230, a = 1 - up;
        g.globalAlpha = k * a * (q.t < T ? .4 + .5 * near : .8); g.fillStyle = RED[0]; g.fillRect(sx, -4, 1, Math.max(0, rn(y) + 4)); g.fillStyle = near > .75 ? RED[3] : RED[2]; g.fillRect(sx - 1, -4, 1, Math.max(0, rn(y) + 4));
        if (q.t < T) { g.globalAlpha = k * (.25 + .6 * near); g.fillStyle = near > .7 ? RED[3] : RED[1]; g.fillRect(sx - 1, rn(y) + 44, 1, Math.max(0, gy - rn(y) - 46)); g.fillStyle = near > .7 ? '#ffd9b8' : RED[2]; const w = rn(2 + 5 * near); g.fillRect(sx - w - 1, gy - 2, w * 2 + 1, 1); }
        g.globalAlpha = k * a; g.drawImage(c, sx - 6, rn(y) - 3); g.globalAlpha = 1;
      },
      glow(q, SX, SY) { if (q.t < T + .1) glowAt(g, SX(x), SY(ground(x) - 4), 14, GLOW, .1 + .34 * clamp(q.t / T, 0, 1)); } });
  }
  /* шов: стежок за стежком сквозь рыцаря; во второй половине навстречу идёт второй */
  function seam(f) { const d = Math.sign(P.x - f.x) || f.face, hot = duelHot(f), x0 = clamp(P.x, ARENA.x0 + 20, ARENA.x1 - 20) - d * 62; for (let i = 0; i < 7; i++) needle(f, x0 + d * i * 27, .56 + i * .1); if (hot) for (let i = 0; i < 7; i++) needle(f, x0 + d * (149 - i * 27), 1.42 + i * .1); }

  /* ---------- кладка ---------- */
  const kids = () => G.foes.filter(q => q.minion && !q.dead).length;
  /* кокон спускается на нити и висит на уровне груди. Срубить, пока не раскрылся */
  function lay(f, x, T) {
    x = clamp(x, ARENA.x0 + 22, ARENA.x1 - 22); const [cx, cy] = silkHook(x), G0 = ground(x), IN = .55, y1 = G0 - 52;
    const at = q => { const k = easeOut(clamp(q.t / IN, 0, 1)), near = clamp((q.t - T + 1.1) / 1.1, 0, 1), w = Math.sin(q.t * 2.3 + x) * 2.4 * (1 - near) + near * 2.2 * Math.sin(G.ft * 40); return [x + w, lerp(cy + G0 - 30, y1, k) + 3 * Math.exp(-5 * Math.max(0, q.t - IN)) * Math.sin(20 * (q.t - IN)) * (q.t > IN)]; };
    return duelPut({ tag: 'egg', x,
      step(q, dt) {
        if (f.dead) return true; const [u, v] = at(q); if (q.t > T - 1 && Math.random() < dt * 22) part(u + rnd(-9, 9), v + rnd(12, 40), rnd(-20, 20), rnd(-10, 30), .5, hex(pick(RED.slice(2))), { g: 140 });
        if (q.t < T) return false; spill(u, v); for (const d of kids() < 3 ? [-1, 1] : []) { const s = f.summon('spider', x + d * 9 - f.x, { raised: true, hatch: true, hpMax: 10, r: 7, mid: 9, speed: 91 }); s.title = 'Паучок'; s.vx = d * 87; s.cool = .7; } return true;
      },
      box: () => [x, 13, 4, 56], cut(q) { if (q.t < IN * .6) return false; spill(...at(q)); q.gone = true; FX.text(x, G0 - 64, 'Кладка лопнула', C.gold[2]); f.poise -= 10; f.reactTo('wound'); return true; },
      back(q, X, Y) { const [u, v] = at(q); g.fillStyle = RED[0]; stringTo(X(cx), Y(G0 + cy), X(u), Y(v)); g.drawImage(silkEggArt(), rn(X(u)) - 14, rn(Y(v))); },
      glow(q, SX, SY) { const [u, v] = at(q), near = clamp(q.t / T, 0, 1); glowAt(g, SX(u), SY(v + 23), 20 + 12 * near, '255,92,52', (.16 + .44 * near) * (.8 + .2 * Math.sin(G.ft * (5 + 14 * near)))); } });
    function spill(u, v) { snd('splash', x, .7); snd('rip', x, .7); FX.ring(u, v + 24, 20, '#ff9866', .3); for (let i = 0; i < 22; i++) part(u + rnd(-9, 9), v + rnd(4, 42), rnd(-90, 90), rnd(-90, 20), rnd(.3, .8), i % 3 ? SILVERWEB[3 + i % 4] : hex(pick(RED.slice(2))), { g: 280 }); }
  }
  /* нить в один пиксель с тёмной кромкой: экранные координаты */
  const stringTo = (a, b, c, d, v = 1, hot = 0) => { const k = g.globalAlpha; g.globalAlpha = k * v; northLine(a - 1, b, c - 1, d, RED[0]); northLine(a, b, c, d, hot ? RED[3] : RED[2]); g.globalAlpha = k; };

  /* ---------- петля в руке: её можно срезать ---------- */
  /* пока Пряха держит натянутую нить, та идёт от кисти через петлю к полу. Один точный удар — и вся пряжа падает */
  function knot(f) {
    const state = () => f.state === 'wind' || f.state === 'attack', key = f.action, at = () => [f.x + f.face * 47, ground(f.x) - 27];
    return duelPut({ tag: 'knot', x: f.x, step: q => f.dead || !state() || f.action !== key || f.state === 'attack' && f.anim > .9,
      box: () => [at()[0], 7, 16, 38], cut(q) { if (q.t < .22) return false; q.gone = true; slash(f, ...at()); return true; },
      front(q, X, Y) { const r = sagaLordArt.rig(f), h = r?.off, [x, y] = at(), k = smooth(q.t / .2), sx = X(x), sy = Y(y); g.globalAlpha = k; if (h) stringTo(X(f.x + f.face * h[0]), Y(f.y + h[1]), sx, sy - 5, 1, Math.sin(G.ft * 30) > 0); stringTo(sx, sy + 5, X(x + f.face * 5), Y(ground(x)), 1); silkLoop(rn(sx), rn(sy), q.t); g.globalAlpha = 1; },
      glow: (q, SX, SY) => glowAt(g, SX(at()[0]), SY(at()[1]), 15, GLOW, .55 * smooth(q.t / .2)) });
  }
  function slash(f, x, y) {
    for (const q of duelThings()) if ((q.tag === 'wire' || q.tag === 'needle') && q.t < q.T) { q.gone = true; for (let i = 0; i < 9; i++) part(q.x + rnd(-14, 14), ground(q.x) - rnd(4, 120), rnd(-30, 30), rnd(-40, 10), rnd(.3, .7), hex(pick(RED.slice(2))), { g: 220 }); }
    f.frayAt = f.duelT; f.poise -= 16; f.reactTo('wound'); snd('silkCut', x, 1); snd('twang', x, 1); FX.ring(x, y, 20, '#ffb896', .26); FX.text(x, y - 26, 'Нить лопнула', C.gold[2]); for (let i = 0; i < 18; i++) part(x, y + rnd(-22, 22), rnd(-60, 60), rnd(-110, -20), rnd(.3, .7), i % 2 ? hex(RED[3]) : SILVERWEB[5], { g: 240 });
    lordSpeak(f, 'cut'); f.begin('hurt', .95); f.cd = .2;
  }

  /* ---------- станок: нити, которые режут ---------- */
  /* нить от [x0, y0] до [x1, y1] в мире. Сперва тонкая и тёмная, перед ударом светлеет, потом натягивается разом */
  function wire(f, x0, y0, x1, y1, T, o = {}) {
    const near = () => { const dx = x1 - x0, dy = y1 - y0, n = dx * dx + dy * dy || 1; let m = 99; for (const h of [5, 13, 22, 31]) { const u = clamp(((P.x - x0) * dx + (P.y - h - y0) * dy) / n, 0, 1); m = Math.min(m, Math.hypot(P.x - x0 - dx * u, P.y - h - y0 - dy * u)); } return m; };
    return duelPut({ tag: 'wire', x: (x0 + x1) / 2, hit: false, rang: 0, T,
      step(q) {
        if (f.dead) return true; if (q.t < T) return false; if (!q.rang) { q.rang = 1; if (!o.mute) { snd('twang', P.x, .7); snd('silkCut', P.x, .4); } const n = 12; for (let i = 0; i < n; i++) { const u = i / (n - 1), x = lerp(x0, x1, u), y = lerp(y0, y1, u); if (y > ground(x) - 130) part(x, y, rnd(-14, 14), rnd(-20, 20), rnd(.2, .5), hex(pick(RED.slice(2))), { g: 60 }); } }
        if (!q.hit && q.t < T + .1 && near() < 6.5) { const r = duelBurn(f, 'blood', { x: o.low ? P.x - f.face * 2 : (x0 + x1) / 2, dmg: o.dmg ?? 19, stam: 24, push: 46, unblock: true, low: o.low }); if (r !== 'none') q.hit = true; } return q.t > T + .36;
      },
      threat: q => T - q.t > 0 && T - q.t < .22 && near() < 13 ? o.low ? T - q.t < .17 ? { key: 'w', how: 'jump' } : null : { key: 'w', how: T - q.t < .15 ? 'roll' : '', dir: Math.sign(P.x - lerp(x0, x1, .9)) || 1 } : null,
      front(q, X, Y) {
        const a = X(x0), b = Y(y0), c = X(x1), d = Y(y1), k = clamp(q.t / T, 0, 1), cut = q.t - T;
        /* тёмная нить светлеет, по ней бегут бусины; натянулась — и дрожит, как струна */
        if (cut < 0) { const near = k > .74; g.globalAlpha = smooth(q.t / .2) * (o.low ? .5 + .5 * k : .36 + .5 * k); if (o.low) northLine(a, b + 1, c, d + 1, RED[0]); northLine(a, b, c, d, near && Math.sin(G.ft * 60) > -.3 ? RED[3] : k > .4 ? RED[2] : RED[1]); g.globalAlpha = 1; for (let i = 0; i < 3; i++) { const u = (k * 1.3 + i / 3) % 1; northPixel(lerp(a, c, u) - 1, lerp(b, d, u) - 1, 2, 2, RED[4]); } return; }
        const v = 1 - smooth(cut / .34), L = Math.hypot(c - a, d - b) || 1, nx = -(d - b) / L, ny = (c - a) / L, amp = 3.4 * Math.exp(-cut * 7) * Math.sin(cut * 74); if (v < .03) return; const n = Math.max(6, rn(L / 16)); g.globalAlpha = v;
        for (const [m, col, w] of cut < .07 ? [[0, RED[2], 3], [0, RED[4], 1]] : [[-.6, RED[1], 1], [1, RED[2], 1], [.3, RED[3], 1]]) { let px = a, py = b; for (let i = 1; i <= n; i++) { const u = i / n, e = amp * m * Math.sin(u * Math.PI) * (1 + .5 * Math.sin(u * 19)), X1 = lerp(a, c, u) + nx * e, Y1 = lerp(b, d, u) + ny * e; northLine(px - (w >> 1), py - (w >> 1), X1 - (w >> 1), Y1 - (w >> 1), col, w); px = X1; py = Y1; } } g.globalAlpha = 1;
      },
      glow(q, SX, SY) { const k = clamp(q.t / T, 0, 1), cut = q.t - T, v = cut < 0 ? .05 * k : .2 * (1 - smooth(cut / .26)); if (v < .02) return; const n = clamp(rn(Math.hypot(x1 - x0, y1 - y0) / 34), 3, 24); for (let i = 1; i < n; i++) { const u = i / n, x = SX(lerp(x0, x1, u)); if (x > -30 && x < V.w + 30) glowAt(g, x, SY(lerp(y0, y1, u)), 24, GLOW, v); } } });
  }
  /* верхний конец привязан к раме над поляной: от точки на полу вверх с наклоном k, пока не встретит провисшую нить */
  const beam = (x, k) => { let u = x; for (let i = 0; i < 5; i++) u = x - silkHook(u)[1] * k; const h = silkHook(u); return [h[0], ground(x) + h[1]]; };
  const warpTo = (f, x, k, T, o) => wire(f, ...beam(x, k), x, ground(x), T, o);
  const ROWS = {
    /* гребёнка: одна нить точно над рыцарем, между ними можно встать */
    comb(f, T) { const gap = 52; for (let i = -6; i <= 6; i++) { const x = P.x + i * gap; if (x > ARENA.x0 + 4 && x < ARENA.x1 - 4) warpTo(f, x, .09, T, { mute: !!i }); } },
    /* по щиколотку через всю поляну: прыгай */
    low(f, T) { const a = ARENA.x0 + 2, b = ARENA.x1 - 2; wire(f, a, ground(a) - 8, b, ground(b) - 8, T, { low: true }); wire(f, a, ground(a) - 13, b, ground(b) - 4, T, { low: true, mute: true }); },
    /* крест: косые сходятся на груди и расходятся в стороны */
    cross(f, T) { const x = clamp(P.x, ARENA.x0 + 20, ARENA.x1 - 20); for (const d of [-1, 1]) for (const r of [-16, 84, 184]) if (x + d * r > ARENA.x0 + 4 && x + d * r < ARENA.x1 - 4) warpTo(f, x + d * r, d * .85, T, { mute: d < 0 || r > 0 }); },
  };
  function weave(f, u) { const n = 4, t = f.t, at = i => .02 + i * .66; f.rows ??= 0; if (f.rows < n && t >= at(f.rows)) { const L = ['comb', 'low', 'cross'].filter(k => k !== f.lastRow), k = f.rows === 0 ? 'comb' : pick(L); f.lastRow = k; f.rows++; ROWS[k](f, .62); snd('tense', f.x, .6); } }

  /* ---------- под потолком ---------- */
  const roof = () => clamp(V.gy - 64, 96, 150), hang = (f, k, c) => { f.hung = k; f.curl = c; };
  const shade = f => duelPut({ step: () => f.dead || !['aloft', 'plunge'].includes(f.state), back(q, X, Y) { const h = clamp(-(f.lift || 0) / 150, 0, 1), x = X(f.x), gy = Y(ground(f.x)), w = rn(lerp(56, 30, h)), a = g.globalAlpha; g.fillStyle = '#05060a'; for (const [dy, s, v] of [[-3, .7, .35], [-2, .9, .5], [-1, 1, .62], [0, 1, .62], [1, .9, .5]]) { g.globalAlpha = a * v * (.6 + .4 * (1 - h)); g.fillRect(x - rn(w * s), gy + dy, rn(w * s) * 2, 1); } g.globalAlpha = a; },
    /* отвес: нитка с огоньком показывает, куда упадёт */
    front(q, X, Y) { if (f.state !== 'plunge' || f.t > .34) return; const x = rn(X(f.x)), gy = rn(Y(ground(f.x))), y0 = Math.max(0, rn(Y(f.y)) - 12), k = smooth(f.t / .12); g.globalAlpha = k; g.fillStyle = RED[2]; g.fillRect(x, y0, 1, gy - y0); g.fillStyle = RED[4]; g.fillRect(x - 3, gy - 2, 7, 1); g.globalAlpha = 1; },
    threat: () => f.state === 'plunge' && f.t > .24 && Math.abs(P.x - f.x) < 62 ? { key: 'p' + f.beat, how: 'roll', dir: Math.sign(P.x - f.x) || 1 } : null,
    glow(q, SX, SY) { if (f.state === 'plunge' && f.t < .34) glowAt(g, SX(f.x), SY(ground(f.x) - 4), 30, GLOW, .6 * smooth(f.t / .2)); } });
  function aloft(f, dt) {
    f.airy = true; const t = f.t, up = smooth(t / .42); hang(f, smooth(t / .16), 1); f.high = lerp(f.high ?? roof(), roof(), 1 - Math.exp(-4 * dt)); f.lift = -(f.high + 3 * Math.sin(t * 2.6)) * up; const hot = duelHot(f);
    if (t > .4) { const to = P.x + clamp(P.vx * .14, -24, 24), v = (hot ? 210 : 176) * dt; f.x = northArenaX(f.x + clamp(to - f.x, -v, v), 60); f.face = Math.abs(P.x - f.x) > 20 ? f.toP() : f.face; if (Math.random() < dt * 9) part(f.x + rnd(-18, 18), ground(f.x) - 150, 0, rnd(20, 60), .8, hex(SILK[1]), { g: 40 }); }
    f.y = ground(f.x) + f.lift; if (t > .42 + (f.drops ? .5 : hot ? .95 : 1.25)) { const lift = f.lift; f.begin('plunge', 2); f.lift = lift; f.y = ground(f.x) + lift; snd('glintRed', f.x); snd('ropeRun', f.x, .6); }
  }
  function plunge(f, dt) {
    f.airy = true; const t = f.t, A = .36, D = .17, top = (f.high ?? 120) + 10 * smooth(t / A); if (t < A) { hang(f, 1, 1 - .5 * smooth(t / A)); f.lift = -top; } else if (t < A + D) { const k = (t - A) / D; hang(f, 1, .5 * (1 - k)); f.lift = -top * (1 - k * k); }
    f.y = ground(f.x) + f.lift; if (t < A + D) return;
    f.lift = 0; f.y = ground(f.x); hang(f, 0, 0); f.airy = false; const x = f.x; shake(6); kick(0, 6); snd('slam', x, 1.1); snd('crunch', x, .8); snd('boltStick', x, 1); FX.dust(x, 40, 22, 100); FX.stone(x, ground(x) - 4, 12, 110); FX.ring(x, ground(x) - 6, 46, '#ffb896', .3);
    smite(x - 60, x + 60, f.y - 50, f.y + 4, f.face, 2, null, { from: x }); let r = 'none'; if (Math.abs(P.x - x) < 52 && ground(P.x) - P.y < 46) r = duelBurn(f, 'steel', { x, dmg: 29 * (duelHot(f) ? DUEL.spinner.sting : 1), stam: 50, push: 210, unblock: true, fell: true }); if (r === 'none') f.reactTo('miss');
    f.drops = (f.drops || 0) + 1; if (duelHot(f) && f.drops < 2) { f.begin('crouch', .46); return; } f.drops = 0; f.begin('stuck', r === 'hit' ? .5 : 1.15); if (r !== 'hit') { lordSpeak(f, 'fall'); f.poise -= 12; }
  }
  /* качели: подвешена над серединой, проходит низом от края к краю */
  function sway(f, dt) {
    f.airy = true; hang(f, 1, lerp(.9, .2, f.low || 0)); f.pin = f.cx; const SWH = f.pinH; const t = f.t, S = .56, Q = 1.02, W = .16, n = 2, A = f.amp, at = x => -(SWH - Math.sqrt(Math.max(0, SWH * SWH - (x - f.cx) ** 2))) - 7;
    if (t < S) { const k = smooth(t / S), x = lerp(f.fromX, f.cx - f.dirS * A, k); f.x = x; f.lift = lerp(0, at(x), k) - Math.sin(k * Math.PI) * 20; f.low = 0; f.hung = smooth(t / .2); f.face = f.dirS; }
    else { const q = (t - S) / (Q + W), i = Math.floor(q), v = Math.min(1, (q - i) * (Q + W) / Q); if (i >= n) { const l = f.lift; f.pin = null; snd('twang', f.x, .6); f.begin('alight', 2); f.lift = l; f.y = ground(f.x) + l; f.fallV = 0; return; } const d = f.dirS * (i % 2 ? -1 : 1); if (f.pass !== i) { f.pass = i; f.swept = false; f.beat++; snd('swing2', f.x, 1); snd('creak', f.x, .8); } f.face = d; const c = -Math.cos(v * Math.PI); f.x = f.cx + d * A * c; f.lift = at(f.x); f.low = Math.sin(v * Math.PI);
      if (!f.swept && v > .12 && v < .9 && (P.x - f.x) * d > -30 && (P.x - f.x) * d < 46 && f.lift > -46 && ground(P.x) - P.y < 58 + f.lift) { const r = duelBurn(f, 'steel', { x: f.x, dmg: 23 * DUEL.spinner.sting, stam: 42, push: 170, parry: true, fell: true }); if (r !== 'none') { f.swept = true; if (r === 'parry') { f.pin = null; f.airy = false; f.hung = 0; lordSpeak(f, 'fall'); const l = f.lift; f.breakGuard(); f.lift = l; f.dropping = true; return; } } } }
    f.y = ground(f.x) + f.lift; if (Math.random() < dt * 24 * f.low) part(f.x + rnd(-30, 30), ground(f.x) - 2, rnd(-60, 60), rnd(-60, -10), rnd(.3, .6), pick(C.dust), { g: 200 });
  }
  /* отпустила нить: падает на все восемь, пружинит */
  function alight(f, dt) {
    f.airy = true; f.fallV = (f.fallV || 0) + dt * 1500; f.lift = Math.min(0, f.lift + f.fallV * dt); hang(f, clamp(-f.lift / 30, 0, 1), .35); f.x = northArenaX(f.x + f.face * 46 * dt, 78); f.y = ground(f.x) + f.lift; if (f.lift < 0) return;
    hang(f, 0, 0); f.airy = false; FX.dust(f.x, 30, 16, 70); snd('land', f.x, 1); snd('boltStick', f.x, .7); shake(2); f.begin('crouch', .7); f.rest = true;
  }
  const swayThreat = f => duelPut({ tag: 'sway', step: () => f.dead || f.state !== 'sway', threat: () => { const d = f.face; return f.low > .5 && !f.swept && (P.x - f.x) * d > 8 && (P.x - f.x) * d < 84 ? { key: 'p' + f.pass, how: 'roll', dir: -d } : null; } });

  /* ---------- таблица ---------- */
  const inHot = f => duelHot(f) > 0, aim = f => clamp(f.dist() - 2, 32, 92), runTo = (f, u, px) => { f.x = northArenaX(f.fromX + f.face * px * smooth(u), 78); };
  const jab = (f, i) => { const x = f.x + f.face * f.aimD; snd('boltStick', x, .8); snd('stab', x, .7); FX.dust(x, 4, 5, 40); shake(1); f.aimD = aim(f); };
  DUEL.spinner = {
    music: 'redthread', kind: 'steel', power: 1.14, sting: 1.18, regen: 7, quick: .9, haste: 1.2, ownGlint: true, breath: ['#6e5b62', '#a8909a', '#dccbd2'],
    surge: [[2, 3], [3, 4]], puff: [1.16, .94], gap: [.16, .08], sip: [.6, .72], keep: [[66, 100], [60, 96]], legs, threads,
    immune: f => (f.state === 'aloft' || f.state === 'plunge') && (f.lift || 0) < -70,
    moves: {
      stab: { near: [0, 112], w: 2.4, cold: true, wind: .62, quick: .44, act: .64, cool: .44, dmg: 17, stam: 24, lo: f => f.aimD - 20, hi: f => f.aimD + 9, step: 70, stop: 72, warn: .27, start: f => { f.aimD = aim(f); }, winding: (f, u) => { if (u < .8) f.aimD = lerp(f.aimD, aim(f), .3); }, hits: [{ at: .2 }, { at: .58, dmg: 19 }], on: jab, hang: [.7, .2, .16, .3], cut: .84, next: [['shears', .34, null, .66], ['whirl', .3, (f, d) => d < 50], ['skitter', .3]] },
      stabs: { near: [0, 116], w: 2.6, hot: true, wind: .6, quick: .46, act: .92, cool: .46, dmg: 16, stam: 24, lo: f => f.aimD - 20, hi: f => f.aimD + 9, step: 90, stop: 72, warn: .27, start: f => { f.aimD = aim(f); }, winding: (f, u) => { if (u < .8) f.aimD = lerp(f.aimD, aim(f), .3); }, hits: [{ at: .16 }, { at: .44 }, { at: .8, dmg: 23, stam: 36, push: 160 }], on: jab, hang: [.7, .24, .16, .32], cut: .92, next: [['shears', .3, null, .6], ['skitter', .4]] },
      shears: { near: [0, 110], cd: 4.5, w: 1.3, wind: .98, quick: .74, act: .56, cool: .66, unblock: true, dmg: 29, stam: 46, push: 130, lo: 16, hi: 94, top: 60, warn: .34, step: 60, stop: 70, hits: [{ at: .22, win: .07, heavy: true }], on: f => { const x = f.x + f.face * 80; snd('silkCut', x, 1); snd('clang', x, .7); FX.sparks(x, f.y - 32, f.face, 10); shake(3); }, hang: [.72, .34, .18, .42], cut: .9, next: [['rush', .3, inHot], ['dart', .3, (f, d) => d > 90]] },
      dart: { near: [78, 999], cd: 5.5, w: (f, d) => d > 120 ? 2.1 : 1.2, wind: .78, quick: .6, act: 2.4, cool: .4, hits: [], warn: .3, start: f => { f.caught = false; }, go: hurlPin, next: [['stab', 1, null, .46]] },
      net: { near: [56, 300], cd: 8, w: 1.3, wind: .74, quick: .58, act: .5, cool: .36, dim: true, hits: [{ at: .28, free: true }], on: f => { const d = f.face, x = clamp(P.x, ARENA.x0 + 20, ARENA.x1 - 20); snd('silkCut', f.x, .5); snd('swing', f.x, .7); castNet(f, x + clamp(P.vx * .3, -30, 30), .52, f.beat); castNet(f, x - d * 58, .44, f.beat + 1); if (inHot(f)) castNet(f, x + d * 62, .6, f.beat + 2); }, next: [['rush', .34, (f, d) => d > 90], ['dart', .3]] },
      needles: { near: [40, 999], cd: 10, w: (f, d) => d > 110 ? 1.7 : 1, wind: .84, act: f => inHot(f) ? 1.5 : .9, cool: .4, mute: true, warn: .3, hits: [{ at: .2, free: true }], start: f => { f.wheel = 5; snd('creak', f.x, .7); knot(f); }, on: f => { snd('ropeRun', f.x, .8); seam(f); }, done: f => { f.wheel = 0; } },
      rush: { near: [86, 999], cd: 8, w: (f, d) => d > 150 ? 2 : 1.2, when: f => (f.face > 0 ? ARENA.x1 - f.x : f.x - ARENA.x0) > 150, wind: .7, quick: .56, act: .96, cool: .5, dmg: 16, stam: 22, push: 50, top: 50, through: true, warn: .3, go: f => { f.airy = true; f.run0 = f.x; f.trip = Math.min(290, (f.face > 0 ? ARENA.x1 - f.x : f.x - ARENA.x0) - 80, f.dist() + 130); snd('bones', f.x, .8); }, move: (f, u, dt) => { runTo(f, (u - .03) / .92, f.trip); if ((f.tick0 = (f.tick0 || 0) - dt) < 0) { f.tick0 = .07; snd('tapIron', f.x, .5); FX.dust(f.x + rnd(-50, 50), 4, 3, 30); } }, hits: [{ at: .16, win: .26, lo: -10, hi: 76 }, { at: .48, win: .3, lo: -60, hi: 40 }], done: f => { f.airy = false; if (inHot(f) && Math.abs(f.x - f.run0) > 90) { const a = Math.min(f.x, f.run0), b = Math.max(f.x, f.run0); wire(f, a, ground(a) - 9, b, ground(b) - 9, .6, { low: true }); } } },
      whirl: { near: [0, 64], cd: 6, w: f => 1.2, wind: .6, quick: .48, act: .96, cool: .5, dmg: 15, stam: 24, round: true, lo: -70, hi: 84, top: 30, push: 130, warn: .28, hits: [{ at: .2 }, { at: .5 }, { at: .8, dmg: 21, push: 190 }], on: (f, i) => { for (const d of [-1, 1]) FX.dust(f.x + d * 66, 10, 6, 50); shake(1.2); } },
      /* отскок: освобождает место для нити */
      skitter: { near: [0, 80], cd: 4, w: .9, wind: .16, act: .4, cool: .1, dim: true, mute: true, hits: [], go: f => { snd('tapIron', f.x, .6); f.fromX = f.x; }, move: (f, u) => { const room = (f.face > 0 ? f.x - ARENA.x0 : ARENA.x1 - f.x) - 78; f.hop ??= 0; f.x = northArenaX(f.fromX - f.face * 96 * smooth(u), 78); }, next: [['dart', .5, null, .56], ['net', .5, null, .5], ['needles', .4], ['dart', 1, null, .56]], cut: .98 },
      climb: { near: [0, 999], cd: 13, w: (f, d) => d > 100 ? 1.8 : 1.3, wind: .56, act: .5, cool: .3, dim: true, mute: true, hits: [], start: f => { f.drops = 0; }, go: f => { snd('ropeRun', f.x, 1); snd('swift', f.x, .8); lordSpeak(f, 'high'); f.begin('aloft', 9); shade(f); FX.dust(f.x, 20, 10, 60); } },
      brood: { near: [70, 999], cd: 17, w: f => kids() < 2 ? 1.5 : 0, when: f => kids() < 2, wind: .7, act: .44, cool: .3, dim: true, mute: true, hits: [{ at: .28, free: true }], on: f => { snd('ropeRun', f.x, .7); /* один кокон у рыцаря за спиной, второй дальше; упёрлись в край поляны — второй висит за самой хозяйкой */ const fits = x => x > ARENA.x0 + 30 && x < ARENA.x1 - 30, d = f.face, a = P.x + d * 52, b = P.x + d * 116; lay(f, fits(a) ? a : f.x - d * 84, 3.6); if (inHot(f)) lay(f, fits(b) ? b : f.x - d * 134, 4.2); } },
      swing: { hot: true, near: [70, 999], cd: 14, w: 2, wind: .5, act: .5, cool: .5, dim: true, mute: true, hits: [], go: f => { const half = (ARENA.x1 - ARENA.x0) / 2; f.amp = Math.min(178, half - 84); f.cx = clamp(P.x, ARENA.x0 + f.amp + 80, ARENA.x1 - f.amp - 80); f.pinH = Math.max(f.amp + 24, -silkHook(f.cx)[1]); f.dirS = f.x < f.cx ? 1 : -1; f.fromX = f.x; f.pass = -1; snd('ropeRun', f.x, 1); f.begin('sway', 9); swayThreat(f); } },
      loom: { hot: true, near: [0, 999], cd: 15, w: 2.3, wind: 1, act: 2.7, cool: .6, hits: [], warn: .36, mute: true, start: f => { f.rows = 0; f.wheel = 9; lordSpeak(f, 'loom'); knot(f); }, move: (f, u) => weave(f, u), done: f => { f.wheel = 0; f.surge = 1; } },
    },
    thirst: (f, d) => d < 104 ? [inHot(f) ? 'stabs' : 'stab', .42] : ['dart', .5],
    far: (f, d) => d > 190 ? 'rush' : 'dart',
    states: {
      aloft, plunge, sway,
      alight,
      crouch(f) { f.y = ground(f.x); if (f.anim < 1) return; if (f.rest) { f.rest = false; duelRest(f, DUEL.spinner); return; } f.begin('aloft', 9); shade(f); snd('swift', f.x, .8); },
      stuck(f) { f.y = ground(f.x); if (f.anim >= 1) { f.cd = .2; f.surge = 0; f.begin('move', 1); } },
    },
    tick(f, dt) {
      const s = f.state; if (!['aloft', 'plunge', 'sway', 'alight'].includes(s)) { if (f.hung) f.hung = Math.max(0, f.hung - dt * 6); f.pin = null; if (s !== 'attack' && s !== 'crouch') f.airy = false; }
      if (!f.dart && f.armless) f.armless = false; if (s !== 'wind' && s !== 'attack') f.wheel = f.phase >= 2 ? 1.4 : 0;
      /* запутался — нападает сразу */
      if (northR().snare > .5 && s === 'move' && f.puff < .2) f.cd = Math.min(f.cd, .08);
    },
    end(f) { f.hung = 0; f.rest = false; f.pin = null; f.airy = false; f.armless = false; f.dart = null; if (!f.dead) f.lift = 0; },
    half(f) { f.dur = 1.9; northBanner('КРАСНЫЙ СТАНОК', 1.9); f.wheel = 12; snd('shriek', f.x, .7); snd('ropeRun', f.x, 1); warp(f); },
    pose(e, r, s, p) {
      const k = r.a.L.k, t = r.time, hy = v => { p.hy = lerp(p.hy, BONE.hip + (v - BONE.hip) * LOOK.spinner.k / k + (T.spiderFold(e) - 4) / k, 1); };
      if (e.state === 'aloft' || e.state === 'sway') { const low = e.low || 0, d = e.state === 'sway' ? 1 : 0; Object.assign(p, { ln: d ? lerp(-4, 9, low) : -2, hx: 0, nod: d ? 6 : 16, hdx: 1, ax: d ? 17 : 9, ay: d ? 4 : 9, wa: d ? 6 : 30, bx: 10, by: -21, bb: 4, op2: 0, tw: .2, jaw: d ? .7 * low : .2, lid: 1 }); hy(-20); }
      if (e.state === 'alight') { Object.assign(p, { ln: 4, hx: 0, nod: 8, hdx: 1, ax: 14, ay: 6, wa: 2, bx: 13, by: -16, op2: 1, tw: 0, jaw: .4, lid: 1 }); hy(-19); }
      if (e.state === 'plunge') { const c = e.curl ?? 0; Object.assign(p, { ln: 6, hx: 2, nod: 20, hdx: 1.4, ax: 17, ay: 9, wa: 62, bx: 16, by: lerp(-4, -16, c), op2: 1, tw: 0, jaw: 1, lid: 1 }); hy(-16); }
      if (e.state === 'crouch') { const c = Math.sin(Math.PI * s.u); p.ln += 10 * c; p.nod += 10 * c; hy(-18 + 9 * c); }
      if (e.state === 'stuck') { const c = 1 - step(.68, 1, s.u), j = Math.sin(t * 21) * (1 - s.u); p.ln += 12 * c + 2 * j; p.nod += 20 * c + 5 * j; p.ax += 3 * c; p.ay += 3 * c; p.wa += 50 * c; p.bx = lerp(p.bx, 13, c); p.by = lerp(p.by, 9 + 2 * j, c); p.jaw = .6 * c; hy(lerp(-18, -5, c)); }
      if (e.action === 'loom' && s.hit) { const v = env(s.u, .04, .12, .86, 1), a = Math.sin(t * 9.5); p.ay += 5 * a * v; p.by -= 6 * a * v; p.wa += 16 * a * v; p.op2 = .5 + .5 * a; p.nod += 5 * Math.cos(t * 9.5) * v; }
      if (e.action === 'whirl' && s.hit) { const v = env(s.u, 0, .1, .88, 1), q = smooth(s.u) * 3 * TAU / 2; p.tw = lerp(p.tw, Math.cos(q), v); p.hdx += 2 * Math.cos(q) * v; p.ax = lerp(p.ax, 17 * Math.cos(q), v); p.bx = lerp(p.bx, -16 * Math.cos(q), v); }
    },
  };
  /* вторая половина: с рамы над поляной спускается основа станка */
  function warp(f) {
    const n = 11; duelPut({ tag: 'warp', end: 1, step(q, dt) { return f.dead && (q.end -= dt) <= 0; }, back(q, X, Y, w) { const k = smooth(q.t / 1.6) * q.end; for (let i = 0; i < n; i++) { const x = lerp(3858, 4322, (i + .5) / n) + 9 * Math.sin(i * 2.4), [hx, hy] = silkHook(x), sx = X(hx), L = (52 + 40 * hash2(i, 5, 3)) * smooth(q.t / 1.4); if (sx < -20 || sx > w + 20) continue; const y0 = Y(ground(x) + hy); g.fillStyle = RED[1]; g.globalAlpha = k * .8; for (let y = 0; y < L; y += 4) g.fillRect(rn(sx + Math.sin(y * .03 + G.ft * 1.3 + i) * y * .03), rn(y0 + y), 1, 4); g.globalAlpha = k; g.fillStyle = RED[2]; g.fillRect(rn(sx + Math.sin(L * .03 + G.ft * 1.3 + i) * L * .03) - 1, rn(y0 + L), 3, 4); } g.globalAlpha = 1; } });
  }
  const pairMap = (a, b) => u => u < a ? lerp(.6, .72, u / a) : u < b - .1 ? lerp(.72, .96, (u - a) / (b - .1 - a)) : u < b ? lerp(.96, 1.1, (u - b + .1) / .1) : null;
  const two = pairMap(.2, .58), three = pairMap(.16, .44);
  duelClips('spinner', {
    stab: ['snStab', .6, .72, 1.4, { map: u => two(u) ?? lerp(1.1, 1.4, (u - .58) / .42) }],
    stabs: ['snStabs', .6, .72, 1.8, { map: u => three(u) ?? (u < .7 ? lerp(1.1, 1.34, (u - .44) / .26) : u < .8 ? lerp(1.34, 1.48, (u - .7) / .1) : lerp(1.48, 1.8, (u - .8) / .2)) }],
    shears: ['snShear', .86, .98, 1.4, { map: u => u < .1 ? .86 : u < .22 ? lerp(.86, .98, (u - .1) / .12) : lerp(.98, 1.4, (u - .22) / .78) }],
    dart: ['snDart', .7, .8, 1.6, { map: (u, e) => e.t < .1 ? lerp(.7, .8, e.t / .1) : e.dartBack === undefined ? lerp(.8, 1.1, unit((e.t - .1) / .3)) : lerp(1.1, 1.6, unit((e.t - e.dartBack) / .34)) }],
    net: ['sgWeb', .68, .84, 1.14], needles: ['sgPull', .62, .76, 1.1, { map: u => u < .2 ? lerp(.62, .76, u / .2) : .9 + .14 * Math.sin(u * 30) }], rush: ['sgScuttle', .63, .79, 1.28], whirl: ['snWhirl', .64, .74, 1.6, { flow: true }], skitter: ['sgScuttle', .31, .5, .7, { flow: true }],
    climb: ['snClimb', .8, .9, 1], brood: ['snBrood', .8, .95, 1.2], swing: ['snClimb', .8, .9, 1], loom: ['snLoom', .84, .96, 2, { map: (u, e) => e.t < .12 ? lerp(.84, .96, e.t / .12) : lerp(.96, 2, (e.t - .12) / 2.6) }],
  });

  /* ---------- прялка: колесо гудит, педаль стучит, нитка бежит по кругу; поёт один голос, потом их двое ---------- */
  const CH = { d: [38, 62, 65, 69, 70, 74], g: [43, 62, 67, 70, 72, 74], b: [34, 62, 65, 70, 72, 74], c: [36, 60, 64, 67, 69, 72], a: [33, 61, 64, 69, 70, 73], e: [39, 63, 67, 70, 72, 75] }, WAY = [1, 2, 3, 2, 4, 2, 1, 2, 3, 2, 5, 3], PLAN = 'ddgdbcdaddedgead';
  const TUNE = [[0, 69, 9], [9, 67, 3], [12, 65, 6], [18, 64, 3], [21, 65, 3], [24, 67, 9], [33, 70, 3], [36, 69, 12], [48, 74, 9], [57, 72, 3], [60, 72, 6], [66, 70, 3], [69, 67, 3], [72, 69, 6], [78, 65, 6], [84, 64, 12], [96, 69, 9], [105, 70, 3], [108, 69, 3], [111, 67, 3], [114, 65, 6], [120, 67, 9], [129, 70, 3], [132, 69, 9], [141, 62, 3], [144, 70, 6], [150, 69, 3], [153, 67, 3], [156, 67, 6], [162, 65, 3], [165, 63, 3], [168, 64, 6], [174, 61, 6], [180, 62, 12]];
  MUSIC.redthread = (a, t, i) => {
    const b = a.mus, sing = o => a.o({ ...o, v: o.v * 2.3, bus: b }), f = G.foes.find(q => q.saga === 'spinner'), hot = f ? f.phase >= 2 : false, up = f && (f.lift || 0) < -60, k = i % 192, s = i % 12, bar = k / 12 | 0, H = CH[PLAN[bar]], dt = hot ? .101 : .117;
    /* колесо */
    if (s % 6 === 0) a.n({ at: t, f: s ? 700 : 460, f2: s ? 460 : 780, q: 3.2, d: dt * 6.4, a: dt * 2.6, v: hot ? .09 : .07, bus: b });
    if (s === 0 && bar % 2 === 0) for (const d of [-5, 6]) sing({ at: t, w: 'sawtooth', f: M(H[0]), det: d, d: dt * 23, a: dt * 3, v: .062, lp: 260 });
    /* нитка: круг из двенадцати нот без остановки */
    const m = H[WAY[s]]; sing({ at: t, w: 'triangle', f: M(m + (up ? 12 : 0)), d: .2, v: (s % 6 === 0 ? .078 : .05) * (up ? .8 : 1), echo: .28 }); if (hot) sing({ at: t, w: 'sawtooth', f: M(m - 12), d: .09, v: .03, lp: 1400, echo: .2 });
    /* педаль: тук… тук-тук. Под потолком всё замирает, остаётся одна прялка */
    const knock = (v, F = 150) => { a.o({ at: t, f: F, f2: F * .5, d: .09, v, bus: b, echo: .22 }); a.n({ at: t, f: 1500, q: 2, d: .03, v: v * .5, bus: b }); };
    if (!up) { if (s === 0) { knock(.32, 118); a.o({ at: t, f: 84, f2: 40, d: .34, v: hot ? .56 : .4, bus: b }); } if (s === 7) knock(.17, 190); if (s === 10) knock(.25, 160); if (hot && (s === 4 || s === 6)) { a.o({ at: t, f: s === 6 ? 96 : 130, f2: 48, d: .26, v: s === 6 ? .5 : .24, bus: b, echo: .12 }); } if (hot && s % 3 === 2) a.n({ at: t, type: 'highpass', f: 6400, d: .035, v: .05, bus: b }); }
    if (!up && (s === 0 || s === 6)) for (const d of [-7, 7]) sing({ at: t, w: 'sawtooth', f: M(H[0] + (s ? 7 : 0)), det: d, d: dt * (s ? 4 : 5.4), a: .02, v: .06, lp: hot ? 640 : 420 });
    /* голос; во второй половине и на втором круге его догоняет второй: терцией ниже */
    const q = TUNE.find(e => e[0] === k), two = hot || (i / 192 | 0) % 2, L = dt * (q ? q[2] : 0);
    if (q && !up) {
      sing({ at: t, w: 'triangle', f: M(q[1]), d: L * 1.12, a: .07, v: .1, trem: 5, echo: .55 }); for (const d of [-9, 8]) sing({ at: t, w: 'sawtooth', f: M(q[1]), det: d, d: L, a: .09, v: .022, lp: 1250, echo: .35 });
      if (two) { const under = { 62: 57, 61: 57, 63: 58, 64: 61, 65: 62, 67: 64, 69: 65, 70: 67, 72: 69, 74: 70 }[q[1]] ?? q[1] - 5; for (const d of [-6, 7]) sing({ at: t + dt * (hot ? 1 : 0), w: 'sawtooth', f: M(under), det: d, d: L, a: .08, v: .036, lp: 1000, echo: .35 }); }
    }
    if (hot && s === 0 && bar % 4 === 0) for (const n of [H[0] + 12, H[0] + 19]) for (const d of [-8, 8]) sing({ at: t, w: 'sawtooth', f: M(n), det: d, d: dt * 20, a: .1, v: .038, lp: 760, echo: .3 });
    return dt;
  };
}
