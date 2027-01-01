'use strict';
/* Бой Мертвовода — «Последний рейс». Ладья тяжёлая: за рыцарем не вертится, а разворачивается всем телом,
   и за её кормой тоже не тихо — там хвост. Нос кусает, метёт по земле и дышит мёртвым огнём: огонь бьёт вдаль,
   под самым бортом его не достать. Разогналась и промахнулась — села на мель.
   Во второй половине гребцы высовывают вёсла-руки, и ладья встаёт на них, как сороконожка. */
const DEADFIRE = ['#10301f', '#1f5a33', '#4f9a3c', '#a4d84f', '#e6f98e', '#fbffdc'].map(hex), fireDead = new Fire(17, 24, 29, DEADFIRE), fireDeadWee = new Fire(11, 15, 13, DEADFIRE);
{
  const T = sagaLordArt.tools, { step, unit, volume, id3 } = T, B = POSE_OF.grave, kf = (n, rows) => sagaLordArt.keyframes(n, B, rows), GLOW = '168,240,108';
  const put = (x, y, o, k) => fireDead.put(x, y, o, k), putWee = (x, y, o, k) => fireDeadWee.put(x, y, o, k), SPARK = DEADFIRE.slice(2);
  const env = (u, a, b, c, d) => step(a, b, u) * (1 - step(c, d, u));

  /* ---------- движения кормчего ---------- */
  kf('dsHiss', [[0, {}], [.5, { ln: -3, hx: -1, hy: .6, tw: -.4, nod: -5, ax: 16, ay: 0, ab: 5, wa: -104, two: .9, jaw: .2 }, easeOut], [.9, { ln: -4, hx: -2, hy: 1, tw: -.5, nod: -6, ax: 17, ay: -1.5, ab: 5, wa: -110, two: .9, jaw: .4 }], [1.04, { ln: 9, hx: 4, hy: 4, tw: .8, nod: 12, ax: 19, ay: 1, ab: 3, wa: -24, two: .9, jaw: .9, f1x: 9, f2x: -7 }, whip], [1.7, { ln: 8, hx: 4, hy: 4, tw: .8, nod: 9, ax: 19, ay: 0, ab: 3, wa: -18, two: .9, jaw: .9, f1x: 9, f2x: -7 }], [2.2, {}]]);
  /* посох отбивает такт по палубе: «и раз, и два» */
  kf('dsRow', [[0, {}], [.4, { ln: -2, hy: -.6, nod: -5, ax: 17, ay: -1, ab: 5, wa: -90, two: 1, op2: 0, jaw: .5 }, easeOut], [.8, { ln: -3, hy: -1, nod: -6, ax: 18, ay: -3, ab: 5, wa: -91, two: 1, op2: 0, jaw: .8 }], [.9, { ln: 5, hx: 1, hy: 3.4, nod: 14, ax: 12, ay: 6, ab: 4, wa: -88, two: 1, op2: 0, jaw: .2 }, whip], [1.1, { ln: 4, hx: 1, hy: 3, nod: 9, ax: 12, ay: 5, ab: 4, wa: -88, two: 1, op2: 0, jaw: .2 }], [1.6, {}]]);
  /* поднимает колокол перед собой, лицо открыто, и бьёт */
  kf('dsToll', [[0, {}], [.42, { ln: -1, nod: -5, ax: 16, ay: -1, ab: 5, two: 1, op2: 0 }, easeOut], [.6, { ln: -2, hdx: -.4, nod: -7, ax: 17, ay: -2.5, ab: 5, two: 1, op2: 0 }], [.7, { ln: 7, hy: 1.6, hdx: 1.6, hdy: 1.6, nod: 9, ax: 14, ay: 6, ab: 4, two: 1, op2: 0 }, whip], [1, { ln: 3, hdx: .6, nod: 0, ax: 14, ay: 5, ab: 4, two: 0, bx: 14, by: -4, bb: 3, op2: 1 }, easeOut], [1.9, { ln: -2, hdx: -.4, nod: -7, ax: 14, ay: 4.6, ab: 4, bx: 16, by: -11, bb: 4, op2: 1, jaw: .7 }], [2.5, { ln: -1, nod: -6, ax: 14, ay: 4.6, ab: 4, bx: 16, by: -10, bb: 4, op2: 1, jaw: .4 }], [3.2, {}]]);
  /* оглядывается через плечо и тянет посох за собой */
  kf('dsBack', [[0, {}], [.5, { ln: -7, hx: -3, hy: 1, tw: -1, hdx: -2, nod: -6, ax: -3, ay: 0, ab: -3, wa: -122, bx: -6, by: 2, bb: -3, op2: .8, f1x: 6, f2x: -6 }, easeOut], [.8, { ln: -9, hx: -4, hy: 1.4, tw: -1, hdx: -2.4, nod: -8, ax: -6, ay: 2, ab: -3, wa: -136, bx: -9, by: 0, bb: -3, op2: 1, f1x: 7, f2x: -7 }], [.92, { ln: 6, hx: 3, hy: 2, tw: .9, hdx: 1, nod: 6, ax: 16, ay: -2, ab: 3, wa: -44, bx: 8, by: 9, op2: .5, f1x: 9, f2x: -6 }, whip], [1.2, { ln: 4, hx: 2, hy: 2, tw: .7, nod: 4, ax: 15, ay: 1, ab: 3, wa: -52, bx: 7, by: 9, op2: .4, f1x: 8, f2x: -5 }], [1.7, {}]]);
  /* присел, вцепился в посох и держится */
  kf('dsBrace', [[0, {}], [.5, { ln: 6, hx: -1, hy: 8, nod: 10, ax: 11, ay: 9, ab: 4, wa: -90, two: 1, f1x: 7, f2x: -7 }, easeOut], [.9, { ln: 7, hx: -1, hy: 10, nod: 13, ax: 11, ay: 10, ab: 4, wa: -90, two: 1, f1x: 8, f2x: -8 }], [1.05, { ln: -4, hx: -1, hy: -1, nod: -7, ax: 17, ay: -1.5, ab: 5, wa: -98, two: 1, jaw: 1, f1x: 5, f2x: -6 }, whip], [1.5, { ln: 8, hx: 1, hy: 9, nod: 20, ax: 13, ay: 9, ab: 4, wa: -84, two: 1, f1x: 8, f2x: -8 }], [2.1, {}]]);

  /* ---------- ребро, встающее из земли ---------- */
  const ribArt = v => made('dsrib' + v, () => {
    const h = [40, 47, 35, 43][v % 4], b = new Buf(34, h + 6), m = vmat(GD.bone), s = v & 1 ? -1 : 1, x0 = 17 - s * 4, y = h + 6; volBegin(b);
    const A = [x0, y, 4], M1 = [x0 - s * 3, y - h * .42, 6], M2 = [x0 + s * 1, y - h * .76, 6], Z = [x0 + s * 9, y - h, 4]; volBar(A, M1, 4.3, 3.5, m, { v: -.2 }); volBar(M1, M2, 3.5, 2.6, m, { v: .1 }); volBar(M2, Z, 2.6, .3, m, { v: .3 }); volume(id3, M1[0], M1[1], 6, 4, 3.6, 2.4, m, 7, .1);
    volBar([x0 - s * 8, y - h * .2, 2], [x0 - s * 11, y - h * .5, 3], 2, .3, m, { v: -.9 }); volLight({ gap: 3 }); volPut(b); b.outline(EDGE);
    const dk = hex('#0c1a19'); b.map((c, x, q) => c >>> 24 < 250 || q < y - 14 ? c : mix(c, dk, Math.round(clamp((q - y + 14) / 14, 0, 1) * 5) / 5 * .7)); return b.canvas();
  });
  function ribRow(f, x0, d, n, gap, lag, first) { for (let i = 0; i < n; i++) { const x = x0 + d * i * gap; if (x < ARENA.x0 + 5 || x > ARENA.x1 - 6) break; duelSpike(f, { x, wait: first + i * lag, art: ribArt(rn(hash2(i, f.beat, 31) * 3.99)), dmg: 18, stam: 26, push: 74, w: 9, stay: .42, dust: GD.bone.slice(1, 5), mark: '#0a100d' }); } }

  /* ---------- струя ---------- */
  const JETPAL = [hex('#16452a'), hex('#3c8a3a'), hex('#93cf4a'), hex('#e2f78c'), hex('#fcffe2')];
  function breathe(f, u, dt) {
    const hot = duelHot(f), k = hot ? u < .52 ? smooth(u / .52) : 1 - smooth((u - .56) / .44) : smooth(u / .96), on = env(u, .02, .1, .9, .99); f.jetD = lerp(100, 268, k); f.jetK = on; const x = f.x + f.face * f.jetD;
    if (on < .4 || x < ARENA.x0 + 2 || x > ARENA.x1 - 3) return; if (Math.random() < dt * 60) part(x + rnd(-12, 12), ground(x) - rnd(0, 10), f.face * rnd(-10, 60), rnd(-60, -8), rnd(.25, .7), pick(SPARK), { g: -22, drag: 1.6 });
    if ((f.hissT = (f.hissT || 0) - dt) < 0) { f.hissT = .17; snd('flame', x, .6); } const c = Math.floor(x / 19); if (c !== f.jetCell) { f.jetCell = c; const z = hash2(c, f.beat, 17), x1 = c * 19 + 9 + rn((z - .5) * 11), life = (hot ? 1.5 : 1.9) * (.72 + .5 * hash2(c, 5, f.beat)); duelFlame(f, { x: x1, dmg: 9, life, put, glow: GLOW, sparks: SPARK, kind: 'dark', big: .5 + .46 * z }); if (z > .42) duelFlame(f, { x: x1 + (z > .7 ? 7 : -7), dmg: 0, life: life * .7, wait: .08, put: putWee, glow: GLOW, sparks: SPARK, kind: 'dark', big: .8, w: -1 }); }
    f.jetHit = (f.jetHit || 0) - dt; if (f.jetHit <= 0 && duelIn(x, 15, -4, 34)) { f.jetHit = .42; duelBurn(f, 'dark', { x: x - f.face * 20, dmg: 17, stam: 20, push: 84 }); }
  }

  /* ---------- вёсла ---------- */
  const OARU = [-.74, -.46, -.16, .16, .46, .74], REACHX = [-112, -76, -36, 36, 76, 112];
  const stand = (u, near) => u * 116 + (u < 0 ? -13 : 13) + (near ? 0 : 7);
  const oarsOf = f => f.oars ??= [0, 1].flatMap(n => OARU.map((u, i) => ({ u, i, near: !n, k: 0, x: stand(u, !n), h: 0, t: 1, from: 0, to: 0, up: 0, slam: 0 })));
  function oarStep(f, dt) {
    const O = oarsOf(f), want = f.phase >= 2 && f.state !== 'die' && !(f.state === 'change' && f.t < .5), down = f.state === 'kneel' || f.state === 'aground', m = f.state === 'attack' || f.state === 'wind' ? f.action : '', air = f.lift < -2;
    const lift = want ? down ? 6 : m === 'leap' && f.state === 'wind' ? lerp(33, 10, smooth(f.anim / .8)) : 33 : 0; f.hull = lerp(f.hull || 0, lift, 1 - Math.exp(-dt * (down ? 9 : 6))); const dx = (f.x - (f.oarX ?? f.x)) * f.face, v = (f.x - (f.oarX ?? f.x)) / (dt || 1) * f.face; f.oarX = f.x; f.tuck = lerp(f.tuck || 0, air ? 1 : 0, 1 - Math.exp(-dt * 12));
    for (const o of O) {
      o.k = clamp(o.k + (want ? dt * 2.6 : -dt * 3), 0, 1); const home = stand(o.u, o.near), lead = clamp(v * .1, -17, 17); if (o.slam > 0) { o.slam -= dt; continue; }
      /* опорная кисть стоит на месте, пока тело едет; потом шаг, соседние — по очереди */
      if (o.t >= 1) { o.x += dx; const off = o.x - home, mate = O.find(q => q.near === o.near && q.i === o.i + (o.i % 2 ? -1 : 1)); if (Math.abs(off + lead) > (o.near ? 15 : 17) && (!mate || mate.t >= 1 || Math.abs(off) > 34) || o.h > 0) { o.t = 0; o.from = o.x; o.h0 = o.h; } }
      if (o.t < 1) { o.t = Math.min(1, o.t + dt / clamp(.24 - Math.abs(v) * .0006, .1, .24)); const u = smooth(o.t); o.x = lerp(o.from, home - lead, u); o.h = Math.max(Math.sin(u * Math.PI) * 13, lerp(o.h0 || 0, 0, u)); if (o.t >= 1) { o.h = 0; if (o.near && want && Math.abs(dx) > .01) { const x = f.x - f.face * o.x; snd('tapWood', x, .3); FX.dust(x, 2, 3, 20); } } }
    }
  }
  /* удар веслом: взлетает над бортом и падает плашмя */
  const oarAt = (f, i) => oarsOf(f)[i];
  const STROKES = [[0, 1, 2, 3, 4, 5], [5, 4, 3, 2, 1, 0]], oarT = (k, j) => .07 + k * .47 + j * .062;
  function rowPose(f) {
    const w = f.state === 'wind', O = oarsOf(f), u = f.anim; for (let i = 0; i < 6; i++) { const o = O[i]; o.t = 1; o.slam = .05; let up = 0, k = -1;
      if (w) up = smooth((u - .05 * i) / .5); else for (let s = 0; s < 2; s++) { const t = oarT(s, STROKES[s].indexOf(i)), q = u - t; if (q < -.05) { up = Math.max(up, s ? smooth((u - oarT(0, STROKES[0].indexOf(i)) - .08) / .22) : 1); break; } if (q < 0) { up = 1 - easeOut((q + .05) / .05); break; } }
      if (!w && u > oarT(1, 5) + .02) up = 0; o.up = up; const px = o.u * 82, s = px < 0 ? -1 : 1, a = Math.abs(o.u); o.x = lerp(REACHX[i], px + s * (20 + a * 22), up) + s * 13 * Math.sin(up * Math.PI); o.h = (126 - a * 20) * Math.sin(up * Math.PI / 2); }
  }

  /* ---------- куда смотрит череп ---------- */
  /* [x, y, наклон, насколько, пасть, как быстро] в осях ладьи: нос слева, земля на нуле */
  const strikeAim = (D, a) => [-D + 37.2 * Math.cos(a) - 13.4 * Math.sin(a), -15 - 37.2 * Math.sin(a) - 13.4 * Math.cos(a), a];
  function aimFor(e, s) {
    const { u, w, hit, cool } = s, m = e.action, H = (e.hull || 0) * .8, back = cool ? 1 - step(.1, .8, u) : 1;
    if (e.state === 'kneel') return [-114, -14, .06, 1 - step(.84, 1, u), .32 + .06 * Math.sin(e.duelT * 5), 9];
    if (e.state === 'aground') return [-110, -15 + 2 * Math.sin(e.duelT * 30) * (1 - step(.1, .3, u)), .24, 1 - step(.78, 1, u), .7 - .5 * u, 16];
    if (e.state === 'hurt') return [-82, -88 - H, -.5, Math.sin(Math.PI * u), .8, 20];
    if (e.state === 'change') return [-88, -104 - H, -.52, env(u, .18, .42, .86, 1), 1, 8];
    if (e.state === 'sleep') return [-108, -14, .03, 1, .06, 9]; if (e.state === 'wake') return [-96, lerp(-14, -84, step(.1, .7, u)), lerp(.03, -.3, step(.2, .6, u)), 1 - step(.8, 1, u), env(u, .3, .55, .74, .95), 9];
    if (e.state === 'move' && e.puff > .1) return [-106, -36 - H * .5 + 3 * Math.sin(e.duelT * 5.6), .3, .85, .42 + .14 * Math.sin(e.duelT * 5.6), 5];
    if (!s.going) return null;
    if (m === 'bite') return w ? [-80, -100 - H, -.34, step(.03, .7, u), .15 + .85 * step(.3, .9, u), 12] : hit ? u < .62 ? [...strikeAim(e.aimD || 104, .6), 1, u < .26 ? 1 : .04, 46] : [-98, -58, .3, 1 - step(.62, 1, u) * .5, .2, 10] : [-98, -62, .2, .5 * back, .1, 8];
    if (m === 'sweep') return w ? [lerp(-92, -80, step(.55, .95, u)), lerp(-62, -38, step(.6, .98, u)) - H * (1 - step(.6, .98, u)), lerp(-.16, .2, step(.5, .95, u)), step(.03, .6, u), .25 + .45 * step(.4, .9, u), 13] : hit ? [-(e.sweepX || 104) + 30, -17, .03, 1, .6, 40] : [-112, -30, .05, back, .3, 9];
    if (m === 'breath') return w ? [-84, -94 - H, -.36, step(.03, .6, u), .1 + .5 * step(.2, .9, u), 9] : hit ? [-100, -62 - H * .7, lerp(.66, .16, unit(((e.jetD || 100) - 100) / 168)), 1, .95, 15] : [-98, -58, .2, back, .4, 7];
    if (m === 'ram') return w ? [-98, -40, .02, step(.1, .6, u), .3, 9] : hit ? [-116, -44, .04, 1, .7 + .2 * Math.sin(e.duelT * 24), 16] : [-106, -50, .1, back, .4, 7];
    if (m === 'tail') return w ? [-86, -92 - H, -.3, step(.1, .6, u), .3, 9] : hit ? [-96, -70 - H, -.05, 1, .5, 12] : [-96, -70, 0, back * .6, .2, 8];
    if (m === 'oars') return w ? [-84, -104 - H, -.5, step(.05, .5, u), .3 + .7 * step(.3, .8, u), 9] : hit ? [-90, -92 - H, -.3 + .12 * Math.sin(u * 40), 1, .7, 10] : [-96, -70, 0, back, .3, 7];
    if (m === 'trample') return w ? [-100, -52 - H, .06, step(.1, .6, u), .5, 10] : hit ? [-118, -56 - H * .6, .1, 1, .6 + .3 * Math.sin(e.duelT * 18), 12] : [-100, -60, .1, back, .3, 7];
    if (m === 'leap') return w ? [-104, -34, .1, step(.1, .7, u), .3, 11] : hit ? u < .46 ? [-92, -96 - H, -.5, 1, 1, 14] : [-114, -24, .22, 1, .4, 30] : [-104, -40, .16, back, .4, 7];
    return null;
  }

  /* ---------- ладья в рисунке ---------- */
  function helm(e, r, s, b, plunge) {
    const { u, w, hit } = s, m = s.going ? e.action : '', dt = r.dt || 0, q = aimFor(e, s), A = r.aimNow ??= { x: -104, y: -74, a: 0, k: 0, j: .1, c: 0, l: 0, rock: 0, dy: 0 }, k = 1 - Math.exp(-dt * (q ? q[5] : 7));
    if (q) { A.x = lerp(A.x, q[0], k); A.y = lerp(A.y, q[1], k); A.a = lerp(A.a, q[2], k); A.j = lerp(A.j, q[4], 1 - Math.exp(-dt * 30)); } else A.j = lerp(A.j, .09 + .05 * Math.sin(r.time * 2), 1 - Math.exp(-dt * 8)); A.k = lerp(A.k, q ? q[3] : 0, 1 - Math.exp(-dt * 16));
    b.aim = [A.x, A.y, A.a, clamp(A.k, 0, 1) * (1 - plunge)]; b.bite = b.charge = b.tilt = b.rear = b.aground = 0; b.jaw = unit(A.j + .5 * plunge); b.shallow = 0; b.low *= 1 - clamp(A.k, 0, 1);
    /* хвост */
    const coil = m === 'tail' && w ? step(.02, .7, u) : e.state === 'wake' ? env(u, .3, .6, .8, 1) : m === 'leap' && w ? .6 * step(.1, .8, u) : 0, lash = m === 'tail' ? hit ? step(.02, .28, u) * (1 - step(.66, 1, u) * .55) : s.cool ? .45 * (1 - step(0, .7, u)) : 0 : e.state === 'kneel' ? .8 * env(u, 0, .2, .8, 1) : e.state === 'sleep' ? .7 : e.state === 'turn' ? .35 * Math.sin(Math.PI * u) : 0;
    A.c = lerp(A.c, coil, 1 - Math.exp(-dt * 14)); A.l = lerp(A.l, lash, 1 - Math.exp(-dt * (hit ? 44 : 9))); b.coil = A.c; b.lash = A.l;
    /* крен */
    let rock = .018 * Math.sin(1.43 * r.time), dy = 3 + Math.sin(r.time * 1.72) * 1.5; const hull = e.hull || 0;
    if (m === 'bite') rock += w ? .07 * step(.1, .8, u) : hit ? -.085 * env(u, .1, .3, .5, 1) : 0; if (m === 'sweep') rock += w ? .03 * step(.1, .8, u) : hit ? -.05 * env(u, .1, .3, .6, 1) : 0; if (m === 'ram') rock += w ? .075 * step(.1, .9, u) : hit ? -.055 * env(u, .02, .2, .8, 1) : 0; if (m === 'tail') rock += w ? -.04 * step(.1, .8, u) : hit ? .07 * env(u, .05, .28, .5, 1) : 0; if (m === 'leap') rock += hit ? u < .46 ? .14 * Math.sin(u / .46 * Math.PI * 2) : -.05 * env(u, .46, .52, .6, .9) : 0;
    if (m === 'oars' && hit) { const a = Math.max(0, 1 - Math.abs(u - .1) / .1) + Math.max(0, 1 - Math.abs(u - .58) / .1); rock += .03 * a; dy += 3 * a; } if (e.state === 'aground') { rock += -.085 * (1 - step(.8, 1, u)) - .05 * Math.sin(19 * e.t) * Math.exp(-3.3 * e.t); dy += 5 * (1 - step(.8, 1, u)); } if (e.state === 'kneel') { rock -= .07 * env(u, 0, .16, .8, 1); dy += 6 * env(u, 0, .16, .8, 1); } if (e.state === 'sleep') dy += 4; if (e.state === 'turn') dy -= 4 * Math.sin(Math.PI * u); if (e.state === 'move' && e.puff > .1) dy += 2;
    A.rock = lerp(A.rock, rock, 1 - Math.exp(-dt * 20)); A.dy = lerp(A.dy, dy, 1 - Math.exp(-dt * 16)); b.rock = A.rock - .18 * plunge; b.y = A.dy - hull * (1 - plunge) + 89 * plunge; b.floor = -(e.lift || 0);
    b.oars = hull > .5 || e.oars?.[0].k > .02 ? e.oars : null; if (b.oars && (e.tuck || 0) > .01) b.oars = e.oars.map(o => ({ ...o, h: lerp(o.h, b.floor + 20 + 10 * Math.sin(r.time * 9 + o.i), e.tuck) }));
    const lit = e.state === 'kneel' || e.state === 'aground' ? 0 : e.state === 'sleep' ? 0 : e.state === 'move' && e.puff > .1 ? .35 : 1; A.lit = lerp(A.lit ?? 1, lit, 1 - Math.exp(-dt * 7)); r.skullLit = A.lit; b.glow = ((s.hot ? .5 : .2) + (m === 'oars' || m === 'toll' || m === 'spikes' ? .8 * s.light : .3 * s.light)) * (1 - plunge) * A.lit;
  }
  /* блик — у того, что бьёт */
  function mark(e, r, bell) { const m = e.action; return m === 'tail' ? r.tail : m === 'toll' ? bell : m === 'spikes' ? r.off : m === 'oars' ? [76, -96 - (e.hull || 0) * .4] : m === 'breath' ? r.mouth.slice(0, 2) : r.fang; }

  /* ---------- прыжок всей ладьёй ---------- */
  /* тень показывает, куда она упадёт */
  const flyShade = f => duelPut({ step: () => f.dead || f.state !== 'attack' || f.action !== 'leap' || f.anim > .5, back(q, X, Y) { const h = -(f.lift || 0), k = clamp(h / 78, 0, 1), gy = Y(ground(f.x)), w = rn(lerp(96, 58, k)), x = X(f.x), a = g.globalAlpha; g.fillStyle = '#05080a'; for (const [dy, s, v] of [[-3, .7, .3], [-2, .9, .42], [-1, 1, .5], [0, 1, .5], [1, .9, .42]]) { g.globalAlpha = a * v * (.5 + .5 * k); g.fillRect(x - rn(w * s), gy + dy, rn(w * s) * 2, 1); } g.globalAlpha = a; } });
  function crash(f) { const x = f.x; shake(6); kick(0, 6); snd('slam', x, 1.1); snd('crunch', x, 1); snd('rumble', x, .8); for (const d of [-1, 1]) { FX.stone(x + d * 70, ground(x + d * 70) - 4, 10, 110); FX.dust(x + d * 50, 24, 20, 100); duelWave(f, { x: x + d * 92, d, v: 226, dmg: 18, put, glow: GLOW, sparks: SPARK, kind: 'dark' }); } for (const o of oarsOf(f)) { o.t = 1; o.h = 0; } }
  function grounded(f) { f.lift = 0; f.agroundAt = f.duelT; f.begin('aground', 1.9); f.poise -= 24; f.reactTo('miss'); lordSpeak(f, 'aground'); const x = f.x + f.face * 104; FX.stone(x, ground(x) - 4, 14, 90); FX.dust(x, 14, 20, 76); snd('slam', x, .9); snd('crunch', x, .7); shake(4); }
  const room = f => (f.face > 0 ? ARENA.x1 - f.x : f.x - ARENA.x0) - 118, crewOf = () => G.foes.filter(q => q.minion && !q.dead).length + northR().bones.filter(q => q.minion && !q.broken).length, inHot = f => duelHot(f) > 0;
  const LEG = [0, 3, 1, 4, 2, 5, 0, 3, 1];
  DUEL.ferryman = {
    music: 'deadship', kind: 'steel', slow: .52, girth: .36, mute: true, ownGlint: true, sting: 1.15, power: 1.17, regen: 7, quick: .92, haste: 1.55,
    surge: [[2, 3], [3, 4]], puff: [1.3, 1.02], gap: [.2, .08], sip: [.6, .72], keep: [[72, 102], [70, 100]], helm, mark,
    moves: {
      bite: { near: [0, 142], w: 2.5, wind: .7, quick: .44, act: .52, cool: .44, dmg: 23, stam: 34, top: 74, warn: .27, lo: f => f.aimD - 34, hi: f => f.aimD + 20, start: f => { f.aimD = clamp(f.dist(), 62, 134); }, winding: (f, u) => { if (u < .76) f.aimD = lerp(f.aimD, clamp(f.dist(), 62, 134), .3); }, on: f => { const x = f.x + f.face * f.aimD; snd('chomp', x, .9); snd('knock', x, .8); FX.dust(x, 6, 8, 46); shake(1.8); }, hang: [.7, .24, .16, .34], cut: .66, next: [['bite', .4, null, .42], ['sweep', .36], ['tail', .9, f => f.toP() !== f.face]] },
      sweep: { near: [40, 176], w: 1.3, wind: .74, quick: .5, act: .74, cool: .46, dmg: 21, low: true, stam: 30, push: 130, warn: .3, hits: [{ at: .12, win: .36, lo: 46, hi: f => (f.sweepX || 104) + 12 }], go: f => { f.sweepX = 104; }, move: (f, u, dt) => { f.sweepX = lerp(104, 180, smooth((u - .06) / .42)); if (u > .1 && u < .56 && Math.random() < dt * 60) { const x = f.x + f.face * f.sweepX; part(x, ground(x) - 2, f.face * rnd(30, 120), rnd(-70, -10), rnd(.25, .5), pick(C.dust), { g: 240 }); } }, on: f => snd('scrapeArt', f.x + f.face * 90, .6), cut: .86, next: [['bite', .46, null, .42]] },
      breath: { near: [88, 270], cd: 8.5, w: (f, d) => d > 120 ? 2.4 : 1, wind: .96, act: f => inHot(f) ? 2 : 1.4, cool: .6, hits: [], dim: false, warn: .34, mute: true, go: f => { f.jetCell = -1; f.jetHit = 0; snd('breathArt', f.x, .8); snd('flame', f.x, .9); duelPut({ tag: 'jet', step: () => f.dead || f.state !== 'attack' || f.action !== 'breath', threat() { const d = (P.x - f.x) * f.face - f.jetD; return f.jetK > .3 && Math.abs(d) < 34 ? { key: f.anim < .55 ? 's' : 't', how: 'roll', dir: d > 0 ? -f.face : f.face } : null; } }); }, winding: (f, u, dt) => { if (u > .2 && Math.random() < dt * 50) { const x = f.x + f.face * 128, y = f.y - 92 - (f.hull || 0); const a = rnd(TAU), d = rnd(20, 46); part(x + Math.cos(a) * d, y + Math.sin(a) * d, -Math.cos(a) * d * 2.4, -Math.sin(a) * d * 2.4, .36, pick(SPARK), { g: 0, floor: false }); } }, move: breathe, done: f => { f.jetK = 0; }, next: [['ram', .24, f => room(f) > 170]] },
      ram: { near: [60, 999], cd: 10, w: (f, d) => d > 150 ? 2.2 : 1.5, when: f => room(f) > 150, wind: 1.06, act: 1.14, cool: .7, unblock: true, low: true, dmg: 27, stam: 44, push: 190, fell: true, through: true, warn: .36, hits: [{ at: .05, win: 1, lo: -44, hi: 78 }], start: f => snd('shipBell', f.x, .8), winding: (f, u, dt) => { f.x = northArenaX(f.x - f.face * dt * 34 * env(u, .1, .3, .7, .9), 118); if (Math.random() < dt * 30 * u) FX.dust(f.x + f.face * 60, 8, 2, 30); }, go: f => { f.ramX = f.x; snd('rumble', f.x, .9); }, move: (f, u, dt) => { f.x = northArenaX(f.ramX + f.face * 340 * smooth(u * 1.04), 118); if (Math.random() < dt * 60) { const x = f.x + f.face * rnd(40, 90); part(x, ground(x) - 2, f.face * rnd(20, 90), rnd(-90, -20), rnd(.3, .6), pick(C.dust), { g: 260 }); } if (u > .2 && room(f) < 1 && f.landed !== 'hit') grounded(f); } },
      tail: { near: [0, 190], w: 0, wind: .64, quick: .46, act: .5, cool: .36, dmg: 22, stam: 32, side: -1, top: 56, warn: .28, push: 150, hits: [{ at: .28, side: -1, lo: 40, hi: 170 }], on: f => { const x = f.x - f.face * 150; snd('swing2', x, .9); snd('slam', x, .5); FX.dust(x, 10, 12, 60); shake(2); }, next: [['tail', .28, f => f.toP() !== f.face, .46]] },
      toll: { near: [0, 999], cd: 13, w: f => crewOf() < 2 ? 2.1 : .6, wind: .96, act: .5, cool: .5, warn: .34, mute: true, hits: [{ at: .28, free: true }], on: f => { f.toll(); for (const d of [-1, 1]) duelWave(f, { x: f.x + d * 64, d, v: 176, dmg: 16, put, glow: GLOW, sparks: SPARK, kind: 'dark', big: .9 }); } },
      spikes: { near: [70, 999], cd: 5.5, w: (f, d) => d > 130 ? 2.2 : 1, wind: .8, quick: .6, act: .5, cool: .4, warn: .3, hits: [{ at: .28, free: true }], on: f => { const d = f.face; snd('rumble', f.x, .6); snd('bones', f.x, .8); ribRow(f, f.x + d * 76, d, 9, 25, .07, .22); if (inHot(f)) { const x = clamp(P.x + d * 120, ARENA.x0 + 8, ARENA.x1 - 8); ribRow(f, x, -d, 7, 25, .07, .5); } } },
      oars: { hot: true, near: [0, 150], cd: 7, w: 2.5, wind: .96, act: 1.5, cool: .5, dmg: 17, stam: 22, push: 46, top: 70, warn: .34, mute: true, hits: STROKES.flatMap((S, k) => S.map((i, j) => ({ at: oarT(k, j), win: .05, lo: -REACHX[i] - 13, hi: -REACHX[i] + 6, i, k, j, dmg: 17 }))), start: f => { f.said12 = 0; snd('creak', f.x, 1); }, winding: f => rowPose(f), move: (f, u) => { rowPose(f); for (let k = 0; k < 2; k++) if (!(f.said12 & 1 << k) && u > oarT(k, 0) - .05) { f.said12 |= 1 << k; FX.text(f.x - f.face * 40, f.y - 128, k ? 'И два!' : 'И раз!', hex('#abebda')); snd('drumX' in SFX ? 'drumX' : 'deepKnock', f.x, 1); } }, on: (f, i, h) => { const x = f.x - f.face * REACHX[h.i]; snd('tapWood', x, .9); snd('thud' in SFX ? 'thud' : 'slam', x, .34); FX.dust(x, 5, 6, 44); FX.stone(x, ground(x) - 2, 2, 50); shake(1.3); }, done: f => { for (const o of oarsOf(f)) { o.slam = 0; o.t = 1; o.h = 0; } } },
      trample: { hot: true, near: [70, 999], cd: 9, w: (f, d) => d > 140 ? 2.2 : 1.4, when: f => room(f) > 110, wind: .82, act: 2, cool: .6, dmg: 16, stam: 20, push: 40, top: 40, warn: .32, mute: true, through: true, hits: LEG.map((i, j) => ({ at: .07 + j * .1, win: .07, lo: -REACHX[i] * .9 - 12, hi: -REACHX[i] * .9 + 5, i })), start: f => snd('bones', f.x, 1), go: f => { f.ramX = f.x; f.airy = true; }, move: (f, u) => { f.x = northArenaX(f.ramX + f.face * 350 * smooth(u * 1.02), 118); const O = oarsOf(f); for (const [j, i] of LEG.entries()) { const t = .07 + j * .1, q = (u - t) / .1; if (q > -1 && q < 0) { const o = O[i]; o.slam = .05; o.t = 1; o.h = 42 * Math.sin((q + 1) * Math.PI * .5 + Math.PI * .5 * smooth(q + 1)); o.x = lerp(o.x, REACHX[i] * .9, .3); } } }, on: (f, n, h) => { const o = oarsOf(f)[h.i], x = f.x - f.face * REACHX[h.i] * .9; o.slam = .07; o.t = 1; o.h = 0; o.x = REACHX[h.i] * .9; snd('tapWood', x, .8); snd('crunch', x, .4); FX.dust(x, 5, 6, 46); shake(1.5); }, done: f => { f.airy = false; } },
      leap: { hot: true, near: [90, 330], cd: 11, w: 1.5, wind: 1, act: 1.1, cool: .84, unblock: true, dmg: 34, stam: 50, push: 190, fell: true, top: 80, leap: [.05, .46, 78, 40], warn: .38, hits: [{ at: .46, lo: -92, hi: 108, win: .06 }], go: f => { snd('rumble', f.x, .8); flyShade(f); }, on: crash },
    },
    thirst: (f, d) => f.toP() !== f.face ? ['tail', .42] : d < 138 ? ['bite', .46] : ['spikes', .5],
    far: f => room(f) > 150 ? 'ram' : 'spikes', rear: (f, d) => d < 176 && f.lastMove !== 'tail' && Math.random() < .68 ? 'tail' : null,
    swung(f) { FX.dust(f.x + 60, 14, 9, 50); FX.dust(f.x - 60, 14, 9, 50); snd('grind', f.x, .5); for (const o of f.oars || []) { o.x = stand(o.u, o.near); o.t = 1; o.h = 0; } },
    states: { aground(f) { f.y = ground(f.x); if (f.anim >= 1) { f.cd = .1; f.begin('move', 1); } } },
    tick(f, dt) { oarStep(f, dt); if (f.state !== 'attack') { f.airy = false; f.jetK = 0; } },
    half(f) { f.dur = 1.95; northBanner('ГРЕБЦЫ НА ВЁСЛАХ', 1.7); snd('bones', f.x, 1.2); snd('creak', f.x, 1.2); snd('crunch', f.x, .9); for (let i = 0; i < 40; i++) { const x = f.x + rnd(-90, 90); part(x, f.y - rnd(6, 40), rnd(-60, 60), rnd(-130, -20), rnd(.4, 1), pick(GD.bone.slice(2)), { g: 300 }); } },
    pose(e, r, s, p) { if (e.state === 'aground') { const k = 1 - step(.7, 1, s.u), h = Math.exp(-3 * e.t); p.ln += 12 * k; p.hy += 5 * k; p.nod += (22 + 14 * Math.sin(e.t * 20) * h) * k; p.wa += 30 * k; p.ay += 6 * k; p.jaw = .5 * k; p.lid = e.t < .5 ? .2 : 1; } if (e.state === 'turn') { p.ln -= 6 * Math.sin(Math.PI * s.u); p.ax += 3 * Math.sin(Math.PI * s.u); } },
  };
  duelClips('ferryman', {
    bite: ['sgBite', .64, .79, 1.26], sweep: ['sgDrive', .71, .88, 1.5], breath: ['dsHiss', .9, 1.04, 1.7], ram: ['sgDrive', .71, .88, 1.58], tail: ['dsBack', .8, .92, 1.2], toll: ['dsToll', .6, .7, 1.9], spikes: ['sgBoneWake', .81, .97, 1.25],
    oars: ['dsRow', .8, .9, 1.1, { map: u => { const q = u < .5 ? (u - .02) / .1 : (u - .49) / .1; return u >= .36 && u < .49 ? lerp(1.1, .8, smooth((u - .36) / .13)) + 0 : q < 1 ? lerp(.8, .9, clamp(q, 0, 1)) : lerp(.9, 1.1, clamp((q - 1) / 2.4, 0, 1)); } }],
    trample: ['dsBrace', .9, 1.05, 1.5, { map: u => 1.5 - .45 * Math.abs(Math.sin(u * 17)) * (1 - u * .5) }], leap: ['dsBrace', .9, 1.05, 1.5, { map: u => u < .1 ? lerp(.9, 1.05, u / .1) : u < .42 ? 1.05 : lerp(1.05, 1.5, smooth((u - .42) / .08)) }],
  });
  /* струя рисуется поверх ладьи, от пасти */
  const wasFront = sagaLordArt.lords.ferryman.front;
  sagaLordArt.lords.ferryman.front = (e, r, s) => {
    if (e.jetK > .02 && r.mouth && !s.die) { const [x, y] = r.mouth, D = e.jetD, len = smooth(e.jetK), gy = ground(e.x + e.face * D) - e.y; duelJet(x, y, lerp(x, D, .46), y + 2, D, gy - 3, JETPAL, { r0: 2, r1: 10, len }); T.orb(x, y, 24, '#b4f06c', .5 * e.jetK); T.orb(D, gy - 8, 38, '#a4e860', .42 * e.jetK); addLight(e.x + e.face * D, e.y + gy - 14, 92, '#a8ec64', .9 * e.jetK, .2); addLight(e.x + e.face * x, e.y + y, 60, '#c0f478', .7 * e.jetK, .18); }
    wasFront(e, r, s);
  };

  /* ---------- песня гребцов: тяжёлый такт, скрип вёсел, мычат мертвецы, раз в четыре такта колокол ---------- */
  const LINE = [[0, 52, 3], [3, 55, 1], [4, 54, 2], [6, 52, 2], [8, 47, 5], [14, 47, 1], [15, 50, 1], [16, 52, 3], [19, 54, 1], [20, 55, 2], [22, 57, 2], [24, 59, 7], [32, 59, 2], [34, 57, 2], [36, 55, 2], [38, 54, 2], [40, 52, 3], [43, 54, 1], [44, 55, 2], [46, 52, 2], [48, 50, 2], [50, 52, 2], [52, 50, 2], [54, 47, 2], [56, 52, 7]], ROOT = [40, 35, 40, 43, 36, 40, 38, 40];
  MUSIC.deadship = (a, t, i) => {
    const b = a.mus, f = G.foes.find(q => q.saga === 'ferryman'), hot = f ? f.phase >= 2 : false, k = i % 64, s = i % 8, bar = k / 8 | 0, R = ROOT[bar], dt = hot ? .158 : .204, two = (i / 64 | 0) % 2;
    const drum = (v, F = 78, d = .42) => { a.o({ at: t, f: F, f2: F * .44, d, v, bus: b, echo: .2 }); a.n({ at: t, type: 'lowpass', f: 520, d: .07, v: v * .36, bus: b }); };
    /* и раз — весло в воду, и два — назад */
    if (s === 0) { drum(.8); a.n({ at: t, type: 'lowpass', f: 900, f2: 240, d: .34, a: .02, v: .1, bus: b, echo: .2 }); } if (s === 4) { drum(.5, 96, .3); a.n({ at: t, f: 420, q: 3, d: .09, v: .2, bus: b }); } if (hot && (s === 3 || s === 6)) drum(.26, 132, .16);
    if (s === 2 || s === 6 && hot) { const c = 190 + 40 * hash2(i, 3, 9); a.o({ at: t, w: 'sawtooth', f: c, f2: c * 1.5, d: dt * 1.5, a: dt * .5, v: .016, lp: 900, bus: b, echo: .3 }); }
    /* кости гремят в такт */
    if (hot ? s % 4 !== 0 : s === 6 && bar % 2) for (const [j, v] of [[0, .07], [.045, .045]]) a.n({ at: t + j, f: 2300 + 700 * hash2(i, j * 99, 4), q: 7, d: .035, v, bus: b, echo: .2 });
    /* гул трюма */
    if (s === 0) for (const [m, v] of [[R, .1], [R + 7, .05], [R + 12, .034]]) for (const d of [-7, 6]) a.o({ at: t, w: 'sawtooth', f: M(m), det: d, d: dt * 8.4, a: dt * .7, v, lp: hot ? 520 : 340, bus: b });
    if (hot) { const m = [0, 0, 7, 0, 12, 0, 10, 7][s]; a.o({ at: t, w: 'sawtooth', f: M(R + 12 + m), d: dt * .9, v: .046, lp: 1100, bus: b, echo: .2 }); }
    /* мычат, не разжимая зубов; со второго круга — на два голоса */
    const q = LINE.find(e => e[0] === k); if (q) { const d = dt * q[2]; for (const e of [-6, 7]) a.o({ at: t, w: 'sawtooth', f: M(q[1]), det: e, d, a: .07, v: .05, lp: 620, trem: 4.6, bus: b, echo: .5 }); a.o({ at: t, w: 'triangle', f: M(q[1] + 12), d, a: .08, v: .045, bus: b, echo: .5 }); if (two || hot) a.o({ at: t, w: 'triangle', f: M(q[1] + (q[1] % 12 === 4 || q[1] % 12 === 11 ? 7 : 3)), d, a: .08, v: .045, bus: b, echo: .5 }); if (hot && q[2] > 1) a.o({ at: t, w: 'sawtooth', f: M(q[1] + 12), det: 5, d, a: .05, v: .024, lp: 1500, bus: b, echo: .5 }); }
    /* «хо!» гребцов */
    if (s === 4 && (hot || bar % 2)) { a.n({ at: t, f: 520, q: 2.2, d: .16, a: .02, v: .13, bus: b, echo: .4 }); for (const m of [40, 47, 52]) a.o({ at: t, w: 'sawtooth', f: M(m), f2: M(m - 3), d: .2, a: .02, v: .05, lp: 760, bus: b, echo: .4 }); }
    if (s === 0 && bar % 4 === 0) for (const [m, v, d] of [[1, .07, 2.6], [2.76, .03, 1.7], [5.4, .012, .9], [.5, .045, 3]]) a.o({ at: t, f: 494 * m, d, v, bus: b, echo: .6 });
    return dt;
  };
}
