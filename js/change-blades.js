'use strict';
/* Форма оружия следует за жестом. В сумке повторяется тот же переход,
   но без пыли, звука, яда и наложенной на походный клинок смолы. */
function bladeForms(A, pickForm) {
  A.sway = (p, s, t) => {
    const w = pickForm(p, s, t);
    if (!w || p.bare) return;
    p.arm9 = P.coat || P.burn > 0 ? { ...w, b: bladeOf(P.L, w) } : w;
  };
  A.preview = (p, s, t) => { if (!p.bare) p.arm9 = pickForm(p, s, t); };
}

/* Коса Полудницы. Оковки скользят одна за другую. Носок лезвия
   заворачивается внутрь серпа, пока жатва не потребует полного круга. */
{
  const A = ARMS.scythe, m = A.mv, S = ramp('#8a7a52 #cfc08c #f6ecc4 #ffffff');
  const shafts = Array.from({ length: 10 }, (_, j) => {
    const u = j / 9, n = rn(60 - 26 * u), R = 30.6 - 20 * u, raw = WEAPON.noonscythe;
    const b = new Buf(n + 8, 39);
    for (let x = 0; x < n - 4; x++) for (let y = 0; y < 14; y++) b.set(x, y, raw.b.get(x, y));
    for (const x of [25, n - 10]) {
      b.rect(x, 3, 3, 5, S[0]); b.rect(x + 1, 3, 1, 4, S[2]); b.set(x, 3, S[3]);
    }
    b.rect(n - 5, 3, 6, 5, S[0]); b.rect(n - 5, 3, 6, 1, S[2]);
    for (let i = 0; i <= 63; i++) {
      const t = i / 63, a = lerp(-8, 82 + 69 * u, t) * RAD, w = lerp(5.2, .5, Math.pow(t, 1.2));
      for (let z = 0; z <= w; z += .5) {
        const x = n + 3 - R * 1.02 + Math.cos(a) * (R * 1.02 - z), y = 6 + Math.sin(a) * (R - z);
        b.set(rn(x), rn(y), S[z < .95 ? 3 : z > w - 1 ? 0 : z < 2.4 ? 2 : 1]);
      }
    }
    b.ellipse(n - 2, 5.3, 2.3, 2.3, GD.poppy[1]); b.set(n - 2, 5, S[3]);
    return { ...raw, b, len: n - 6, hw: R * .78, hb: 3 };
  });
  WEAPON.sickle = shafts[9]; TRAIL.sickle = TRAIL.noonscythe; GRIP.sickle = GRIP.sword;
  const idle = { ln: 2, ax: 8, ay: 9, ab: 4, wa: -106, bx: 4, by: 6 };
  const high = { ln: -5, hx: -3, hy: 2, tw: -.69, ax: -2, ay: -8, ab: -6, wa: -156, bx: 13, by: 2, f1x: 9, f2x: -8 };
  const sweep = { ln: 12, hx: 8, hy: 4, tw: .83, nod: 6, ax: 17, ay: 1, ab: 2, wa: -9, bx: -4, by: 8, f1x: 16, f2x: -9, f2p: -.74 };
  const closed = { ...sweep, ln: 6, hx: 3, tw: -.36, ax: 6, ay: 8, ab: 8, wa: 35, bx: 9, f1x: 9 };
  const hook = { ...sweep, hx: 6, nod: -4, ax: 15, ay: -6, wa: -72 };
  const drop = { ...sweep, hx: 6, hy: 6, ax: 17, ay: 6, wa: 21, nod: 8 };
  A.reach = 56; A.hold = { idle, run: { wa: -111, ax: 4, ay: 8, ab: 6 } };
  ANIM.reapTall = [K(0, idle), K(.139, high, easeOut), K(.197, { ...high, hx: 2, wa: -136 }), K(.267, sweep, whip),
    K(.374, { ...sweep, wa: -5 }, easeOut), K(.511, { ...sweep, ax: 12, ln: 7 }), K(.731, idle)];
  ANIM.reapUp = [K(0, sweep), K(.067, closed), K(.147, hook, whip),
    K(.219, { ...hook, wa: -95, ax: 10 }), K(.462, idle)];
  ANIM.reapDown = [K(0, hook), K(.054, { ...hook, ln: -4, ax: 3, wa: -122 }), K(.12, drop, whip),
    K(.199, { ...drop, wa: 12 }, easeOut), K(.362, { ...drop, wa: -22, ax: 10 }), K(.548, idle)];
  VORTEX.harvest = { ...VORTEX.sword, t0: .117, t1: .452, end: .804, from: drop, to: idle, y: -3, ry: 11, len: 53 };
  function grain(dir, small = false) {
    const x = P.x + dir * (small ? 39 : 63), y = P.y - 20;
    for (let j = 0; j < (small ? 5 : 12); j++) {
      part(x + rnd(-9, 9), y + rnd(-8, 13), dir * rnd(-48, 96), rnd(-87, -9), rnd(.28, .71),
        j % 4 === 1 ? GD.poppy[3] : S[1 + j % 3], { s: j % 3 ? 1 : 2, g: 156, glow: j % 4 === 0 });
    }
  }
  Object.assign(m.atk1, { anim: 'reapTall', from: .242, to: .325, dmg: 27, st: 18, poise: 21, reach: 74,
    w: 1.52, dash: [.142, .252, 173], gap: 29, roll: .33, chain: .391, cut: 27, smear: { t0: .188, t1: .326 },
    wave() { grain(P.face); } });
  Object.assign(m.atk2, { anim: 'reapUp', from: .112, to: .178, reach: 46, gap: 21, dmg: 16, st: 10,
    cut: -59, dash: [.01, .125, 186], chain: .214, roll: .198, el: ['blood', .26], smear: { t0: .062, t1: .185 },
    wave() { snd('tapIron', P.x, .44); grain(P.face, true); } });
  m.atk3 = { ...m.atk2, anim: 'reapDown', from: .096, to: .169, roll: .19, chain: .221, next: 'atk4',
    dmg: 18, poise: 16, cut: 61, dash: [.033, .101, 135], smear: { t0: .045, t1: .178 },
    wave() { grain(P.face, true); } };
  m.atk4 = { ...m.atk1, spin: 'harvest', from: .221, to: .462, hits: [
    { from: .221, to: .282, k: .61, cut: 4 }, { from: .313, to: .37, side: -1, k: .89, cut: 4 },
    { from: .393, to: .462, k: 1.06, cut: -9, w: 1.82 }
  ], dmg: 26, poise: 22, reach: 68, st: 22, chain: .517, roll: .483, dash: [.163, .354, 96],
    smear: null, next: 'atk1', wave() { snd('tapIron', P.x, .69); grain(P.face); } };
  m.lunge = { ...m.atk1, dash: [.018, .254, 259], dmg: 32, poise: 28, st: 22, reach: 77, chain: .462, roll: .401 };
  Object.assign(m.smash, { dmg: 45, reach: 74, wind: .392, at: 66, wave() { grain(P.face); } });
  for (const k of ['rise', 'air']) Object.assign(m[k], { rate: 1.23, from: .093, to: .175,
    chain: k === 'air' ? 9 : .214, roll: .193, reach: 43, st: 12, gap: 21, smear: { t0: .058, t1: .198 } });
  bladeForms(A, (p, s, t) => {
    const close = s === 'atk2' ? smooth(t / .082) * (1 - smooth((t - .292) / .129)) :
      s === 'atk3' ? 1 - smooth((t - .26) / .113) : s === 'atk4' ? 1 - smooth(t / .096) :
      s === 'art' ? smooth((t - .067) / .093) * (1 - smooth((t - .476) / .134)) :
      s === 'rise' || s === 'air' ? 1 - smooth((t - .241) / .128) : 0;
    return shafts[rn(9 * close)];
  });
  ANIM.lastSheaf = [K(0, idle), K(.137, closed), K(.224, hook, whip), K(.31, { ...hook, wa: -124, ax: 5 }),
    K(.422, drop, whip), K(.515, drop, easeOut)];
  const turn = { ...VORTEX.harvest, t0: .103, t1: .541, end: .89 };
  ARTS.scythe = {
    name: 'Последний сноп', what: 'Два надреза серпом, затем коса раскрывается на полном круге и сечёт даже за спиной.',
    art: true, st: 29, light: '#fff0b4', dur: 1.405, out: 1.133, next: 'atk2', firm: [.58, 1.084],
    dmg: 26, poise: 19, w: 1.34, reach: 69, cut: 5, el: ['blood', .243],
    hits: [
      { from: .193, to: .254, reach: 46, k: .67, cut: -58, w: .95 },
      { from: .39, to: .46, reach: 48, k: .73, cut: 51, w: 1.14 },
      { from: .746, to: .826, k: .58, elk: .8 }, { from: .869, to: .936, k: .95, side: -1 },
      { from: .99, to: 1.082, k: 1.28, elk: 1.49, w: 1.94, fell: true }
    ],
    go(t, dt, dir, q) {
      if (Math.abs(dir) > .5 && t < .126) P.face = Math.sign(dir);
      P.vx = t > .067 && t < .191 ? P.face * 147 : t > .64 && t < .971 ? P.face * 41 : P.vx * Math.exp(-19 * dt);
      if (bladeCue(q, 'fold', t, .082) || bladeCue(q, 'open', t, .489)) snd('tapIron', P.x, .57);
      if (bladeCue(q, 'turn', t, .615)) { lamp(P.x, P.y - 26, 83, '#ffdc6b', .28); kick(P.face * 2); }
      for (const [i, h] of q.a.hits.entries()) if (bladeCue(q, 'cut' + i, t, h.from - .025)) {
        const d = P.face * (h.side || 1); grain(d, i < 2);
        snd(i > 1 ? 'swing2' : 'swing', P.x, i === 4 ? .98 : .64);
        if (i === 4) { FX.dust(P.x, 11); buzz('hard'); }
      }
    },
    pose(t) {
      const p = t < .515 ? sample('lastSheaf', t) : vortex(t - .515, turn);
      if (t > .14 && t < .279 || t > .331 && t < .484) p.smear = bladeTrail('sickle', .091);
      if (p.ring) p.ring.c = 'noonscythe';
      return p;
    }
  };
  ASMASK.scythe = b => {
    b.path([4, 24, 21, 4], 1, 2);
    b.poly([3, 18, 5, 10, 10, 5, 17, 3, 23, 4, 16, 7, 9, 11], 1);
    b.path([12, 21, 17, 21, 21, 18, 21, 13, 19, 11], 2, 2); b.line(12, 21, 9, 19, 2, 2);
    b.line(12, 14, 14, 17, 1, 2);
  };
}

/* Хребет змея. Позвонки едут по золотой жиле. Каждый зуб наклонён по
   касательной в своей точке. У кончика изгиб меняет знак позже, чем у
   рукояти. В короткой форме суставы заходят друг на друга, как чешуя. */
{
  const A = ARMS.spine, m = A.mv, bone = ramp('#4c3d2b #8a7655 #bfab82 #e6d9b4 #fffbe6');
  const brass = ramp('#3e260d #6b4414 #a5751f #dcae45 #ffe49a');
  function snake(extension, bend, phase) {
    const y = 19, end = 38 + 39 * extension, b = new Buf(86, 39), src = WEAPON.spinewhip;
    const point = u => [17 + (end - 17) * u, y + Math.sin(u * 7.4 - phase) * bend * (.27 + .73 * u)];
    const L = [];
    for (let j = 0; j <= 38; j++) L.push(...point(j / 38));
    b.path(L, brass[1], 3); b.path(L, brass[4]);
    for (let i = 10; i >= 0; i--) {
      const u = .05 + .091 * i, [x, v] = point(u), [x1, v1] = point(u + .024);
      const a = Math.atan2(v1 - v, x1 - x), c = Math.cos(a), s = Math.sin(a), z = .96 - .34 * u;
      const poly = (list, col) => {
        const path = [];
        for (let j = 0; j < list.length; j += 2) {
          const X = list[j], Y = list[j + 1];
          path.push(x + (X * c - Y * s) * z, v + (X * s + Y * c) * z);
        }
        b.poly(path, col);
      };
      poly([-2, -2, -.8, -5 - 3 * extension, 1.6, -2], bone[i % 3 ? 3 : 4]);
      poly([-2, 2, -.8, 5 + 2 * extension, 1.6, 2], bone[1]);
      poly([-2.3, -3.4, 1.5, -3.6, 2.2, 0, 1.6, 3.6, -2.2, 3.4, -1.3, 0], (X, Y) => {
        const k = (-(X - x) * s + (Y - v) * c) / z;
        return bone[k < -2 ? 4 : k < .3 ? 3 : k < 2 ? 2 : 1];
      });
      b.set(rn(x - c), rn(v - s), brass[1]); b.set(rn(x), rn(v), brass[4]);
    }
    const [x, v] = point(1), lean = (v - point(.963)[1]) * 1.35;
    b.poly([x - 3, v - 3, x + 3, v - 3 + lean, x + 8, v + 1 + lean, x - 2, v + 3], (X, Y) => bone[Y < v ? 4 : Y < v + 1 ? 2 : 1]);
    b.set(rn(x + 2), rn(v + 1), brass[4]);
    for (let i = 0; i <= 21; i++) for (let j = 6; j <= 20; j++) if (src.b.get(i, j)) b.set(i, j + 6, src.b.get(i, j));
    return { ...src, b, py: y + 1, len: end + 1, hw: 4 + Math.abs(bend) * .32 };
  }
  const flex = Array.from({ length: 41 }, (_, i) => {
    const u = i / 40, k = smooth(u / .42) * (1 - smooth((u - .547) / .453));
    const bend = (.38 + 9 * Math.sin(u * Math.PI)) * (1 - .63 * Math.exp(-((u - .48) ** 2) / .016));
    return snake(k, bend, u * 9.94 - 4.77);
  });
  const coils = Array.from({ length: 13 }, (_, i) => snake(i / 12, 1.82 + Math.sin(i * .6), 7.38));
  SFX.snakeSnap = (v, p, a) => {
    a.n({ f: 384, f2: 6140, d: .092, a: .018, v: .44 * v, pan: p, q: .69 });
    a.n({ f: 3860, f2: 690, d: .124, dl: .038, v: .53 * v, pan: p, q: .71 });
    for (let i = 0; i < 6; i++) a.o({ w: 'triangle', f: 770 + 187 * i, f2: 418, d: .058, v: .15 * v, pan: p, dl: .022 * i, echo: .24 });
  };
  VARY.snakeSnap = .075;
  const idle = { ln: 1, ax: 10, ay: 9, ab: 6, wa: -48, bx: 6, by: 9 };
  const coil = { ln: -7, hx: -3, hy: 2, tw: -.73, nod: -3, ax: 3, ay: -12, ab: -6, wa: -121, bx: 11, by: 4, f1x: 9, f2x: -10 };
  const raised = { ...coil, ln: 3, hy: -2, ax: 11, ay: -11, wa: -49 };
  const snap = { ln: 9, hx: 5, hy: 4, tw: .69, nod: 3, ax: 13, ay: 2, ab: 3, wa: 1, bx: -4, by: 8, f1x: 13, f2x: -10, f2p: -.72 };
  const hold = { ...snap, ln: 6, hx: 3, ax: 12, ay: 3, wa: -8 };
  const tug = { ...coil, ax: 7, ay: 5, ab: 7, wa: -2, hy: 5, bx: 2, by: 9 };
  const jaw = { ...snap, hx: 8, ax: 18, ay: -5, wa: -61, nod: -3 };
  A.hold = { idle, run: { ax: 2, ay: 11, ab: 6, wa: -149 } };
  A.hue = 'spinewhip'; A.wind = 'coilTail'; A.showMoves = ['atk1', 'atk2', 'atk4'];
  VORTEX.snake = { ...VORTEX.sword, len: 39 }; m.atk3.spin = 'snake';
  ANIM.coilTail = [K(0, idle), K(.139, { ...coil, ax: 7, wa: -101 }, easeOut), K(.34, coil)];
  ANIM.crackTail = [K(0, coil), K(.085, raised), K(.139, snap, stab), K(.235, hold, easeOut),
    K(.39, { ...hold, ax: 8, wa: 11, ay: 5 }), K(.604, idle)];
  ANIM.lashTail = [K(0, idle), K(.111, raised), K(.184, snap, whip), K(.266, hold, easeOut), K(.49, idle)];
  function lash(reach, strength) {
    const x = P.x + P.face * reach, y = P.y - 23;
    snd('snakeSnap', x, strength); FX.ring(x, y, 13 * strength, '#ffe4a0', .155);
    airHoop(x - P.face * 13, y, 12, P.face * 58, '#fff3ce');
    FX.sparks(x, y, P.face, 4, brass.slice(2)); buzz('tap');
  }
  Object.assign(m.smash, { anim: 'crackTail', from: .127, to: .219, cut: -7, reach: 92, land: 9, gap: 38, st: 26,
    dmg: 37, poise: 34, wind: .321, chain: .419, roll: .36, dash: [.036, .122, 154],
    smear: { t0: .051, t1: .179 }, wave() { lash(87, .83 + .44 * P.charge); } });
  for (const k of ['lunge', 'atk4']) Object.assign(m[k], { anim: 'lashTail', thrust: false, from: .166, to: .246,
    reach: k === 'lunge' ? 86 : 89, gap: 38, cut: 8, smear: { t0: .091, t1: .206 }, wave() { lash(85, .79); } });
  bladeForms(A, (p, s, t) => {
    if (s === 'art' && P.art?.prey && t > .283 && t < .584) {
      const f = P.art.prey, dx = Math.max(20, (f.x - P.x) * P.face - 12);
      p.wa = Math.atan2(f.y - elMid(f) - (P.y - 24), dx) / RAD;
      return coils[clamp(rn((dx - 39) / 39 * 12), 0, 12)];
    }
    if (!['art', 'smash', 'lunge', 'atk4'].includes(s)) return flex[0];
    const hit = s === 'art' ? .254 : m[s].from;
    return flex[clamp(rn(16 + (t - hit) * (s === 'art' ? 74 : 102)), 0, 40)];
  });
  ANIM.snakeFang = [K(0, idle), K(.109, coil, easeOut), K(.177, raised), K(.269, snap, stab), K(.352, hold, easeOut),
    K(.54, tug), K(.634, { ...tug, wa: 34, hy: 7 }), K(.723, jaw, whip), K(.839, { ...jaw, ax: 11, wa: -92 }, easeOut),
    K(.982, { ...jaw, wa: -63, hy: 1 }), K(1.218, idle)];
  // Хватает только за открытую плоть. Притягивание следует рельефу и
  // прекращается у края. Хозяев земель и тяжёлых противников не сдвинуть.
  A.edge = (f, a, h) => {
    const q = P.art;
    if (!a.art || !q || !h.hook || q.prey || f.boss || f.heavyBody || f.fly || f.dead) return;
    if ((f.x - P.x) * P.face > 34 && !walled(P.x, f.x, P.y, f.y)) q.prey = f;
  };
  ARTS.spine = {
    name: 'Змеиная хватка', what: 'Бьёшь хлыстом, притягиваешь задетого врага и режешь снизу. Тяжеловесов с места не сдвинуть.',
    art: true, st: 27, light: '#ffcb77', dur: 1.218, out: .874, next: 'atk2', firm: [.333, .536],
    dmg: 38, poise: 28, w: 1.6, cut: -58, reach: 57, hits: [
      { from: .249, to: .317, reach: 93, hook: true, cut: 2, k: .7, w: 1.1, push: 7 },
      { from: .683, to: .774, k: 1.16, w: 1.96, fell: true }
    ],
    go(t, dt, dir, q) {
      P.vx = t > .616 && t < .703 ? P.face * 232 : P.vx * Math.exp(-22 * dt);
      if (Math.abs(dir) > .5 && t < .147) P.face = Math.sign(dir);
      if (bladeCue(q, 'lash', t, .227)) lash(88, 1.16);
      if (bladeCue(q, 'rattle', t, .32)) snd('chain', P.x, .6);
      if (q.prey && t >= .318 && t <= .589) {
        const f = q.prey, room = (f.x - P.x) * P.face - (23 + f.r), step = -P.face * clamp(room, 0, dt * 263);
        const x = f.x + step, y = floorY(x, f.y - 6, null);
        if (!foeAlive(f) || Math.abs(y - f.y) > 8 || walled(P.x, x, P.y, y) || Math.abs(y - P.y) > 36) q.prey = null;
        else if (room > 0) { jostle(f, step); f.vx = 0; f.y = y; }
      }
      if (bladeCue(q, 'tooth', t, .653)) { snd('swing2', P.x); kick(P.face * 2); FX.dust(P.x, 6); buzz('hard'); }
    },
    pose(t) {
      const p = sample('snakeFang', t);
      if (t > .17 && t < .28 || t > .63 && t < .794) p.smear = bladeTrail('spinewhip', .091);
      return p;
    }
  };
  ASMASK.spine = b => {
    b.path([2, 20, 7, 23, 14, 21, 17, 15, 11, 12, 8, 7, 12, 4, 18, 5], 1, 3);
    b.poly([15, 2, 21, 2, 24, 8, 21, 14, 19, 9, 15, 7], 1); b.set(20, 5, 0);
    for (const [x, y] of [[5, 20], [9, 21], [13, 19], [15, 16], [11, 13], [7, 9]]) b.line(x - 1, y + 3, x + 1, y - 2, 2);
  };
}

/* Рунный король. Те же три начертания, что видел страж в ночь падения.
   Смена руны слышна перед ударом. Знак ненадолго остаётся за плечом. */
{
  const A = ARMS.kingsword, m = A.mv, l = ['sword', 'spear', 'maul'], hand = [.193, .466, .87];
  const idle = { ln: 1, ax: 9, ay: 7, ab: 6, wa: -56, bx: 2, by: 10 };
  const raised = { ln: -5, hx: -1, hy: 1, tw: -.73, nod: -1, ax: 5, ay: -8, ab: -6, wa: -118, bx: 13, by: 3, f1x: 9, f2x: -10 };
  const sword = { ln: 10, hx: 8, hy: 5, tw: .83, nod: 4, ax: 16, ay: 5, ab: 4, wa: 17, bx: -4, by: 8, f1x: 16, f2x: -9, f2p: -.72 };
  const ready = { ln: -5, hx: -3, hy: 3, tw: -.77, ax: 1, ay: 5, ab: 7, wa: 4, bx: 12, by: 2, f1x: 11, f2x: -9 };
  const spear = { ...sword, ln: 13, hx: 10, tw: 1, ax: 18, ay: 1, wa: -6, f1x: 18 };
  const high = { ...raised, hy: -2, hx: -4, ln: -9, ax: -4, ay: -14, ab: -6, wa: -157, two: 1, f1x: 11, f2x: -10 };
  const hammer = { ...sword, hx: 9, ln: 17, hy: 8, nod: 8, ay: 7, wa: 14, two: 1, f1x: 17 };
  const recoil = { ...hammer, hy: 5, nod: 3, ax: 14, ln: 8, wa: 2 };
  A.hold = { idle, run: { ax: 3, ay: 11, ab: 7, wa: -137 } };
  A.reach = 56; A.wind = 'royalWind'; A.hue = 'runemaul';
  ANIM.royalHammer = [K(0, spear), K(.109, { ...high, ax: 4, wa: -84 }, easeOut), K(.192, high),
    K(.277, hammer, whip), K(.349, recoil, easeOut), K(.512, { ...recoil, wa: 11, hy: 7 }), K(.882, idle)];
  ANIM.royalWind = [K(0, idle), K(.159, { ...raised, two: 1 }), K(.34, high)];
  ANIM.royalSmash = [K(0, high), K(.051, { ...high, ln: -4, ax: 4, wa: -125 }), K(.139, hammer, whip),
    K(.215, recoil, easeOut), K(.417, { ...recoil, wa: 14, ay: 8 }), K(.785, idle)];
  ANIM.royalThree = [K(0, idle), K(.112, raised), K(.218, sword, whip), K(.314, { ...sword, wa: 12, ax: 9 }),
    K(.395, ready), K(.48, spear, stab), K(.557, { ...spear, hx: 8, ax: 16, wa: -3 }, easeOut),
    K(.69, { ...high, wa: -86, ax: 4 }), K(.797, high), K(.89, hammer, whip), K(.982, recoil, easeOut),
    K(1.134, { ...recoil, wa: 12 }), K(1.388, idle)];
  m.atk2 = { ...ARMS.spear.mv.atk2, dmg: 29, poise: 31, reach: 78, st: 16, next: 'atk3', el: ['storm', .24] };
  m.atk3 = { ...m.atk1, anim: 'royalHammer', dmg: 43, poise: 49, reach: 63, st: 23, breaks: true, next: 'atk4', blunt: true,
    from: .251, to: .34, chain: .478, roll: .404, cut: 74, w: 2.1, thud: .274, at: 59, el: ['fire', .33],
    dash: [.162, .247, 158], gap: 29, smear: { t0: .18, t1: .336 } };
  Object.assign(m.smash, { anim: 'royalSmash', dmg: 61, w: 2.6, blunt: true, poise: 71, el: ['fire', .52],
    wind: .382, from: .117, to: .214, reach: 63, at: 59, land: .143, st: 35, chain: .52, roll: .49, smear: { t0: .054, t1: .214 } });
  Object.assign(m.plunge, { blunt: true, poise: 64, at: 29, el: ['fire', .49] });
  Object.assign(m.lunge, { reach: 81, el: ['storm', .28] });
  m.counter = { ...ARMS.spear.mv.counter, dmg: 36, poise: 39, reach: 78, next: 'atk3', el: ['storm', .33] };
  function form(s, t) {
    if (s === 'art') return t < .32 ? 'sword' : t < .592 ? 'spear' : 'maul';
    if (s === 'atk2' || s === 'lunge' || s === 'counter') return 'spear';
    if (s === 'atk3' || s === 'smash' || s === 'plunge' || s === 'charge') return 'maul';
    return 'sword';
  }
  bladeForms(A, (p, s, t) => {
    const k = form(s, t);
    const age = s === 'art' ? t - [0, .32, .592][l.indexOf(k)] : t;
    if (k !== 'sword' && s !== 'smash') p.wl *= .61 + .39 * easeOut(age / .102);
    return k === 'sword' ? WEAPON.runeblade : WEAPON['rune' + k];
  });
  const page = new Buf(28, 28); let cv;
  HEROSHOW.push((SX, SY) => {
    if (arm() !== A || !m[P.state] && P.state !== 'art' && P.state !== 'charge') return;
    const k = form(P.state, P.t), i = l.indexOf(k);
    const age = P.state === 'art' ? P.t - [0, .32, .592][i] : P.t;
    const onset = P.state === 'charge' ? .35 : P.state === 'art' ? hand[i] - [0, .32, .592][i] : m[P.state].from;
    const u = smooth(age / Math.min(.13, onset)), alpha = P.state === 'charge' ? 1 : 1 - smooth((age - onset - .045) / .249);
    if (alpha <= 0) return;
    const x = SX(P.x - P.face * 26), y = SY(P.y - 47) - rn(7 * u);
    krHalo(x, y, 35, alpha * u * .36);
    krInk(page.clear(), k, 14, 14, 10, u, 2, 3); cv = page.canvas(cv);
    g.globalAlpha = alpha; g.drawImage(cv, x - 14, y - 14); g.globalAlpha = 1;
  });
  function light(k, full) {
    const F = P.face, x = P.x + F * (k === 'spear' ? 77 : 56), y = P.y;
    snd('runeSet', P.x, full ? .68 : .34);
    lamp(P.x + F * 22, y - 27, 85, '#b085ff', .27);
    for (let j = 0; j < (full ? 12 : 6); j++) krSpark(x + rnd(-9, 9), y - rnd(5, 37), F * rnd(-68, 31), rnd(-73, 21), rnd(.16, .42));
    if (k === 'spear') {
      snd('thrust', x, .62); airHoop(x - F * 23, y - 29, 13, F * 65, '#d1aeff');
    } else if (k === 'maul') {
      const a = P.state === 'plunge' ? P.x + F * 27 : x;
      snd('crunch', a, .79); FX.ring(a, y - 4, 33, '#dbadff', .247, .37); FX.embers(a, y - 2, 11, 86);
      if (full) { crackAt(a, y, 38, 6, 'storm'); shake(3); buzz('big'); }
    }
  }
  for (const [s, a] of Object.entries(m)) {
    const k = form(s, 0);
    if (k !== 'sword' || s === 'atk1' || s === 'atk4') a.wave = () => light(k, s === 'smash' && P.charge > .63 || s === 'plunge');
  }
  ARTS.kingsword = {
    name: 'Три черты', what: 'Меч рубит, копьё бури достаёт второй ряд, огненный молот разбивает защиту.',
    art: true, st: 34, light: '#c4a4ff', dur: 1.388, out: 1.105, next: 'atk4', firm: [.335, .987],
    dmg: 34, poise: 32, w: 1.6, reach: 67, cut: 52,
    get thrust() { return form('art', P.t) === 'spear'; },
    get blunt() { return form('art', P.t) === 'maul'; },
    get breaks() { return this.blunt; },
    hits: [
      { from: hand[0], to: .257, k: .7, w: 1.25 },
      { from: hand[1], to: .542, k: .88, reach: 83, cut: -3, el: ['storm', .56], w: 1.6 },
      { from: hand[2], to: .96, k: 1.45, reach: 64, cut: 78, el: ['fire', .68], w: 2.45, fell: true }
    ],
    go(t, dt, dir, q) {
      if (Math.abs(dir) > .5 && t < .134) P.face = Math.sign(dir);
      P.vx = t > .11 && t < .2 ? P.face * 138 : t > .389 && t < .48 ? P.face * 193 :
        t > .745 && t < .872 ? P.face * 131 : P.vx * Math.exp(-19 * dt);
      for (let i = 0; i < 3; i++) {
        const k = l[i];
        if (bladeCue(q, 'write' + i, t, hand[i] - .144)) snd('runeWrite', P.x, .39);
        if (bladeCue(q, k, t, hand[i])) {
          snd(i ? 'swing2' : 'swing', P.x, .81); light(k, true); kick(P.face * (i + 1), i); buzz(i === 2 ? 'big' : 'tap');
        }
      }
    },
    pose(t) {
      const p = sample('royalThree', t);
      if (t > .129 && t < .262 || t > .79 && t < .96) p.smear = bladeTrail('runeblade', t > .79 ? .145 : .109);
      return p;
    }
  };
  ASMASK.kingsword = b => {
    for (let j = 0; j < 3; j++) for (const seg of KRN[l[j]].l) {
      b.path(seg.map((v, i) => i % 2 ? (j === 1 ? 10 : 15) + 8 * v : 5 + j * 8 + 5.2 * v), 1, 2);
    }
  };
}
