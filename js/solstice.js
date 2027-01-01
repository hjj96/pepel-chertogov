'use strict';
/* Дети неба и Зимний клык. Волну ведёт сама земля. Полумесяц огибает
   холмы, но край настила и стена его остановят. Отлив возвращается по
   той же земле, даже если Мани успел повернуться к другому врагу. */
{
  const winter = ARMS.winter, moon = ARMS.moon, threshold = .54;
  const rime = FROSTK.slice(2);
  function wake(q, u, X, Y) {
    const x = X(q.x), y = Y(q.y) - 1, F = q.dir, t = Math.floor(G.ft * 26);
    const h = rn(q.h * (.68 + .32 * easeOut(q.t / .16))), cold = q.fang;
    g.globalAlpha = easeOut(q.t / .16);
    glowAt(g, x, y - h * .41, h, cold ? '135,213,250' : '90,159,255', .27);
    // Внутренний край убывающего месяца тоньше, вдоль спины Клыка вырастают сколы.
    for (let j = 0; j <= h; j++) {
      const d = j / h, w = 4 * (1 - d) * d, x0 = x + F * rn((w - 1) * (cold ? 11 : 17) + (cold ? 14 * d : 0));
      const a = Math.max(1, rn(w * (cold ? 11 : 7))), b = y - j;
      const n = hash2(j >> 1, t, 14), m = cold ? a + rn(n * w * 9) : a;
      northLine(x0, b, x0 - F * m, b, cold ? '#276894' : '#405ea4');
      northLine(x0, b, x0 - F * (a - 1), b, cold ? '#84d8e6' : '#74bcf5');
      northLine(x0, b, x0 - F * rn(a * .43), b, n < .82 ? '#d5faff' : '#a9deff');
      northPixel(x0, b, 1, 1, '#ffffff');
      if (j % 4 === 1 && d < .65) northLine(x0 - F * (m + 2), b, x0 - F * (m + 6 + n * 16), b - 2, '#6daddc');
    }
    for (let j = 1; j <= 4 && j * 8 + 4 < q.t * 265; j++) {
      const a = x - F * (4 + 8 * j), b = y - (j & 1);
      const n = rn((cold ? 14 : 6) * (.35 + hash2(t, j, 2)));
      northLine(a, b, a - F * 6, b - n, '#4289b6', 3);
      northLine(a + F, b, a - F * 6, b - n, '#c6f6ff');
    }
  }
  function frostWave(force, span, fang, ebb = false) {
    const c = bladeCast(), start = P.x, y = P.y, v = fang ? 308 : ebb ? 371 : 346;
    if (fang && LAND.id === 'forge') northSmelt();
    snd(fang ? 'iceBrk' : 'elIce', start, .69); lamp(start, y - 20, 98, '#ace7ff', .27);
    putFx({ x: start, y, d: span / v * (ebb ? 2 : 1) + .09, dir: c.dir, h: fang ? 46 : ebb ? 40 : 31,
      frostWave: true, fang, seen: new Set(), next: 8, turn: false,
      step(q, dt) {
        if (!bladeHere(c)) { q.gone = true; return; }
        const left = q.turn ? (q.x - start) * c.dir : span - (q.x - start) * c.dir;
        const x = q.x + q.dir * Math.min(v * dt, left), y = floorY(x, q.y - 7, null);
        const stop = x < 0 || x >= LEVEL_W || Math.abs(y - q.y) > 12 || walled(q.x, x, q.y, y);
        if (!stop) {
          if (LAND.slog) freezeMire(x);
          if (fang && LAND.id === 'forge') surtMelt(x, y, q.dir);
          smite(q.x, x, y - 21, y + 1, q.dir, fang ? 1.7 : .79, q.seen);
          q.x = x; q.y = y; q.next -= v * dt;
          if (q.next <= 0) {
            q.next += 15;
            part(x, y - 4, -q.dir * 42, rnd(-89, -47), .37, pick(rime), { g: 270, glow: true, floor: false, s: 2 });
            if (fang) iceBurst(x, y, 2, 55);
          }
          for (const f of G.foes) {
            if (!foeAlive(f) || q.seen.has(f) || Math.abs(f.x - x) > f.r + 9 ||
              f.y < y - q.h || f.y - elMid(f) * 2 > y + 5 || walled(x, f.x, y, f.y)) continue;
            q.seen.add(f);
            const cut = q.dir * (q.turn ? 49 : -33);
            const r = bladeSpell(c, f, force * (fang ? 23 : ebb ? 24 : 27), fang ? 34 : ebb ? 21 : 25,
              'ice', force * (ebb ? .58 : .65), { dir: q.dir, cut, rimeWave: fang, contact: { y: y - 17, own: true } });
            if (r === 'hit' || r === 'kill') {
              iceBurst(x, y, 7, 61); slashAt(x, y - 17, cut * RAD, 20, 1.4, 'frost', { d: .16 });
            }
          }
        }
        if (!stop && left > v * dt) return;
        iceBurst(q.x, q.y, 9, 68); FX.ring(q.x, q.y - 3, 21, '#d4fcff', .22, .39);
        if (ebb && !q.turn && Math.abs(q.x - start) > 24) {
          q.turn = true; q.dir = -c.dir; q.seen.clear();
          snd('iceUp', q.x, .58); lamp(q.x, q.y - 18, 74, '#b7e5ff', .27);
        } else q.gone = true;
      }, back: wake });
  }
  // Два обычных удара наращивают наст. Секира может проломить щит, но
  // несколотый панцирь бережёт для заряженного взмаха.
  winter.hue = 'elice'; winter.wind = 'fangWind';
  winter.what = 'Копит мороз. Когда клык звякнет, отпусти сильный удар, чтобы расколоть лёд или сковать лаву.';
  for (const m of Object.values(winter.mv)) m.hoardIce = threshold;
  VORTEX.winterfang = { ...VORTEX.axe, len: 56 }; winter.mv.atk3.spin = 'winterfang';
  const low = { ln: 7, hy: 6, tw: .5, ax: 13, ay: 4, ab: 6, wa: 9, two: 1, f1x: 10, f2x: -8 };
  const high = { ln: -7, hx: -3, hy: -2, tw: -.9, nod: -8, ax: -4, ay: -16, ab: -6, wa: -142, two: 1, f1x: 9, f2x: -10 };
  const blow = { ln: 15, hx: 8, hy: 7, tw: .65, nod: 9, ax: 17, ay: 6, ab: 2, wa: 17, two: 1, f1x: 17, f2x: -11, f2p: -.84 };
  const rest = { ...blow, ln: 9, hx: 5, ax: 14, ay: 5, hy: 4, nod: 3, wa: 9 };
  ANIM.fangWind = [K(0, A_IDLE), K(.083, { ...low, wa: -25 }), K(.23, { ...high, ax: 3, wa: -101 }, easeOut), K(.34, high)];
  ANIM.fangSmash = [K(0, high), K(.047, { ...high, ax: 2, wa: -119 }), K(.113, blow, whip), K(.18, rest, easeOut),
    K(.407, { ...rest, ay: 7, wa: 14 }), K(.729, A_IDLE)];
  Object.assign(winter.mv.smash, { anim: 'fangSmash', rate: 1, from: .102, to: .18, reach: 71, at: 65,
    wave() { if (P.charge >= threshold) frostWave(1 + .26 * P.charge, 207, true); } });
  // Собираем иней там, где дрожит поднятый кончик. До первой
  // прорисовки берём положение из верхней точки замаха.
  const fangTip = () => P.tip ? [P.wx(P.tip[0]), P.wy(P.tip[1])] : [P.x - P.face * 59, P.y - 76];
  let chimed = false;
  winter.tick = () => {
    if (P.state !== 'charge' || P.charge < threshold) { chimed = false; return; }
    if (chimed) return;
    chimed = true;
    const [x, y] = fangTip();
    snd('iceUp', x, .71); lamp(x, y, 84, '#a8efff', .33); gather(x, y, 39, 20, rime, .18);
    FX.ring(x, y, 26, '#c6f6ff', .27, 1); buzz('hard');
  };
  HEROSHOW.push((X, Y) => {
    if (arm() !== winter || P.state !== 'charge' || P.charge < threshold) return;
    const [tx, ty] = fangTip(), x = X(tx), y = Y(ty), a = G.calm ? 0 : G.ft * .91;
    for (let i = 0; i < 6; i++) {
      const c = Math.cos(a + TAU / 6 * i), s = Math.sin(a + TAU / 6 * i);
      northLine(x + c * 7, y + s * 7, x + c * 13, y + s * 13, '#d5faff');
      northLine(x + c * 9, y + s * 9, x + c * 10 - s * 3, y + s * 10 + c * 3, '#90daff');
    }
    addLight(tx, ty, 66, '#8bdafa', .6, .2);
  });
  ANIM.iceBreak = [K(0, A_IDLE), K(.136, { ...low, ax: 9, wa: 17 }), K(.23, low, stab),
    K(.458, { ...high, wa: -111, ax: 6 }, easeOut), K(.581, high), K(.67, blow, whip), K(.77, rest, easeOut),
    K(.95, { ...rest, wa: 15 }), K(1.225, A_IDLE)];
  ARTS.winter = {
    name: 'Ледолом', what: 'Сковываешь врагов перед собой. Миг спустя обрушиваешь на них клык и пускаешь по земле осколки.',
    art: true, st: 36, light: '#b7ebff', dur: 1.225, out: .94, next: 'atk2', firm: [.33, .77],
    dmg: 49, poise: 58, w: 2.45, cut: 63, reach: 78, breaks: true, el: ['ice', .28],
    hits: [{ from: .65, to: .759, fell: true }],
    go(t, dt, dir, q) {
      P.vx = t > .557 && t < .65 ? P.face * 96 : P.vx * Math.exp(-19 * dt);
      if (Math.abs(dir) > .5 && t < .16) P.face = Math.sign(dir);
      const x = P.x + P.face * 55, y = P.y;
      if (bladeCue(q, 'chill', t, .2)) {
        const c = bladeCast();
        snd('iceUp', x); FX.ring(x, y, 59, '#cefbff', .35, .29); gather(x, y - 14, 67, 24, rime, .296);
        for (const f of G.foes) if (foeAlive(f) && slotHit(P, { reach: 82 }, {}, f) && !walled(P.x, f.x, y, f.y)) {
          bladeSpell(c, f, 8, 8, 'ice', 1.17, { push: 7, w: .6 });
        }
      }
      if (bladeCue(q, 'smash', t, .662)) {
        frostWave(1, 171, true); crackAt(x, y, 46, 8, 'frost'); iceBurst(x, y, 28, 149);
        FX.ring(x, y, 45, '#ecffff', .22, .42); snd('swing2', P.x, 1.3); shake(3); buzz('big');
      }
    },
    pose(t) {
      const p = sample('iceBreak', t);
      if (t > .54 && t < .73) p.smear = bladeTrail('winterfang', .148);
      return p;
    }
  };
  ASMASK.winter = b => {
    b.poly([3, 16, 8, 5, 11, 12, 14, 2, 17, 8, 22, 6, 20, 16, 17, 21, 12, 24, 6, 20], 1);
    b.path([14, 3, 13, 14, 18, 10, 12, 18, 13, 24], 0, 2); b.line(4, 17, 10, 15, 0);
    b.path([2, 11, 5, 13, 6, 18], 2); b.line(20, 19, 24, 16, 2);
  };
  VORTEX.moonblade = { ...VORTEX.sword, len: 50, ry: 12 }; moon.mv.atk3.spin = 'moonblade';
  moon.hue = 'elice'; moon.wind = 'moonWind';
  moon.hold = { idle: { ln: -1, ax: 10, ay: 6, ab: 4, wa: -64, bx: 2, by: 9 }, run: { ax: 2, ay: 10, ab: 7, wa: -140 } };
  const wind = { ln: -9, hx: -4, hy: 5, tw: -.8, nod: 1, ax: -3, ay: 9, ab: 8, wa: 184, bx: 12, by: 1, f1x: 8, f2x: -11 };
  const send = { ln: 12, hx: 8, hy: 6, tw: .57, nod: 4, ax: 18, ay: 9, ab: 4, wa: 13, bx: -4, by: 11, f1x: 15, f2x: -10, f2p: -.69 };
  const crest = { ...send, ln: 7, hy: 3, nod: -6, ax: 13, ay: -5, wa: -48 };
  const pull = { ...wind, wa: -82, ax: 7, ay: -1, nod: -6, by: 10 };
  ANIM.moonWind = [K(0, moon.hold.idle), K(.16, { ...wind, wa: -134, ax: 4, ay: 3 }), K(.34, { ...wind, wa: -176 })];
  ANIM.moonSend = [K(0, wind), K(.047, { ...wind, ax: 6, wa: 149 }), K(.099, send, whip), K(.206, crest, easeOut),
    K(.343, { ...crest, wa: -68, ax: 11 }), K(.566, moon.hold.idle)];
  Object.assign(moon.mv.smash, { anim: 'moonSend', wind: .32, from: .088, to: .173, land: 9, reach: 68, cut: -33,
    wave() { frostWave(.84 + P.charge * .42, 149 + 171 * P.charge, false); } });
  ANIM.moonTide = [K(0, { ...moon.hold.idle, wa: 296 }), K(.166, { ...wind, wa: 198 }), K(.24, wind), K(.302, send, whip), K(.446, crest, easeOut), K(.678, { ...crest, wa: -24, bx: 6, by: 4 }),
    K(.795, { ...send, wa: -8, ay: 4 }), K(.9, pull, stab), K(1.187, moon.hold.idle)];
  ARTS.moon = {
    name: 'Обратный прилив', what: 'Полумесяц скользит над землёй и возвращается. На обратном пути бьёт врагов в спину.',
    art: true, st: 27, light: '#afd8ff', dur: 1.187, out: .905, next: 'atk2', firm: [.23, .36],
    dmg: 23, poise: 22, w: 1.42, cut: -23, reach: 71, el: ['ice', .29], hits: [{ from: .28, to: .362 }],
    go(t, dt, dir, q) {
      P.vx = t > .217 && t < .29 ? P.face * 165 : P.vx * Math.exp(-17 * dt);
      if (Math.abs(dir) > .5 && t < .16) P.face = Math.sign(dir);
      if (bladeCue(q, 'tidal', t, .287)) {
        frostWave(1, 209, false, true); snd('swing', P.x);
        kick(P.face * 2); buzz('hit');
      }
      if (bladeCue(q, 'call', t, .842)) {
        gather(P.x + P.face * 31, P.y - 27, 45, 14, rime, .278);
        snd('runeSet', P.x, .38);
      }
    },
    pose(t) {
      const p = sample('moonTide', t);
      if (t > .22 && t < .46 || t > .796 && t < .917) p.smear = bladeTrail('moonblade');
      return p;
    }
  };
  ASMASK.moon = b => {
    b.ellipse(14, 11, 9, 9, 1); b.ellipse(10, 9, 8.5, 8.6, 0);
    b.path([2, 20, 8, 20, 12, 18, 16, 20, 22, 20], 1, 2);
    b.path([4, 23, 10, 23, 15, 22, 20, 23], 2);
    b.line(6, 9, 10, 9, 1); b.line(8, 6, 8, 12, 1);
  };
}

/* Соль. Перед ударом клинок висит остриём вниз. От гарды до огненного
   круга — один шаг. Языки пламени расходятся в стороны вдоль пола. */
{
  const sun = ARMS.sun;
  sun.hue = 'elfire'; sun.hot = true; sun.wind = 'solWind';
  sun.hold = { idle: { ln: 2, ax: 10, ay: 9, ab: 6, wa: -41, bx: 2, by: 10 },
    run: { ax: 4, ay: 8, ab: 7, wa: -143, bx: 10, by: 8 } };
  VORTEX.sunblade = { ...VORTEX.sword, len: 50, ry: 12 }; sun.mv.atk3.spin = 'sunblade';
  const raise = { ln: -5, hy: -2, hx: -1, tw: -.32, nod: -4, ax: 12, ay: -15, ab: 3, wa: 49, two: 1, f1x: 8, f2x: -9 };
  const hang = { ...raise, hy: -3, ax: 14, ay: -21, wa: 81, tw: -.2, nod: 4 };
  const thrust = { ln: 15, hx: 5, hy: 8, kn: .56, tw: .58, hdx: 2, hdy: 3, nod: 11,
    ax: 15, ay: -7, ab: 5, wa: 87, dig: 9, wl: .68, two: 1, f1x: 13, f2x: -11, f2p: -.84 };
  const set = { ...thrust, ln: 11, hy: 6, nod: 5, ay: -9, wl: .7 };
  const pull = { ...raise, ln: -3, hx: 2, nod: -3, ax: 15, ay: -14, wa: 57 };
  ANIM.solWind = [K(0, sun.hold.idle), K(.15, raise), K(.268, hang, easeOut), K(.34, { ...hang, f1y: -3 })];
  ANIM.solPlant = [K(0, { ...hang, f1y: -3 }), K(.06, { ...hang, hx: 3, ax: 16, ln: 2 }), K(.117, thrust, stab),
    K(.186, set, easeOut), K(.349, { ...set, ln: 9 }), K(.52, pull), K(.742, sun.hold.idle)];
  ANIM.solHigh = [K(0, sun.hold.idle), K(.165, raise, easeOut), K(.3, hang), K(.391, { ...hang, f1y: -3, hy: -5 }),
    K(.457, thrust, stab), K(.523, set, easeOut), K(.811, { ...set, ln: 8, nod: -4, ay: -8 }),
    K(.966, { ...pull, ax: 16, wa: 78 }, stab), K(1.11, { ...pull, wa: 2 }), K(1.347, sun.hold.idle)];
  function corona(x, y, r, a) {
    for (let i = 0; i < 12; i++) {
      const t = a + TAU / 12 * i, c = Math.cos(t), s = Math.sin(t), o = i % 3 ? 1.21 : 1.61;
      northLine(x + c * r, y + s * r, x + c * r * o, y + s * r * o, '#ffb22b', 2);
      northLine(x + c * r, y + s * r, x + c * r * o, y + s * r * o, '#fff3a5');
    }
    for (let j = -r; j <= r; j++) {
      const h = Math.sqrt(r * r - j * j);
      for (const d of [-1, 1]) {
        northPixel(x + j, y + h * d, 2, 2, '#fff093');
        northPixel(x + h * d, y + j, 1, 1, '#fffddd');
      }
    }
  }
  HEROSHOW.push((X, Y) => {
    if (arm() !== sun || (P.state !== 'charge' && P.state !== 'art')) return;
    const k = P.state === 'art' ? 1 - smooth((P.t - .38) / .16) : .42 + P.charge * .58;
    const x = P.hand ? P.wx(P.hand[0]) : P.x + P.face * 13, y = P.hand ? P.wy(P.hand[1]) - 5 : P.y - 56;
    if (k <= 0 || P.t < .12) return;
    g.globalAlpha = k * easeOut((P.t - .12) / .17);
    corona(X(x), Y(y), rn(7 + k * 7), G.calm ? 0 : P.t * .8);
    g.globalAlpha = 1; addLight(x, y, 77, '#ffc35d', k * .77, .23);
  });
  const flame = ramp('#8e2513 #c83d12 #ee6415 #ffa831 #ffdd72 #fff8cc');
  function plume(q, u, SX, SY, X, Y) {
    const { r, x, y, h, base, buf } = q;
    const a = X(x), b = Y(y), T = G.calm ? .57 : q.t;
    const s = easeOut(q.t / .133) * (1 - smooth((u - .36) / .64));
    const range = r * easeOut(q.t / .22), middle = r + 12, top = buf.h - 18;
    const heat = i => {
      const j = Math.abs(i - middle);
      if (j > range + 2 || base[rn(i)] === undefined) return 0;
      const core = Math.max(0, 1 - j / r);
      return (.2 + core * core * .78) * s;
    };
    flameBed(buf.clear(), 6, buf.w - 6, i => top + (base[rn(i)] ?? 0), heat, T * 2.71 + x * .02,
      { pal: flame, h, seed: 319, under: 5, r: 10, step: 4, sway: .072 });
    q.cv = buf.canvas(q.cv);
    g.globalAlpha = .79 * (1 - smooth((u - .67) / .33));
    g.drawImage(q.cv, a - middle, b - top);
    g.globalAlpha = s * .89;
    if (s > .15) fireBig.put(a, b - rn((h - 49) * s * .69), T, Math.min(1, s * 1.3));
    addLight(x, y - 25, r + 82, '#ff8b21', .99 * s, .32);
  }
  function pillar(c, gap, r, h, force, seen, delay = 0) {
    const x = P.x + c.dir * gap, y = floorY(x, P.y - 9, null);
    if (walled(P.x, x, P.y, y) || Math.abs(y - P.y) > 16 || x < 0 || x >= LEVEL_W) return false;
    for (let j = 5, prev = P.y; j < gap; j += 5) {
      const h0 = floorY(P.x + c.dir * j, prev - 8, null);
      if (Math.abs(h0 - prev) > 10) return false;
      prev = h0;
    }
    const base = [], buf = new Buf(r * 2 + 25, h + 45);
    let lo = x, hi = x;
    for (const dir of [-1, 1]) {
      let v = y;
      for (let j = 0; j <= r; j++) {
        const a = x + j * dir, b = floorY(a, v - 7, null);
        if (walled(a - dir, a, v, b) || Math.abs(b - y) > 13 || Math.abs(b - v) > 9) break;
        v = b; base[r + 12 + j * dir] = b - y;
        lo = Math.min(lo, a); hi = Math.max(hi, a);
      }
    }
    putFx({ d: 1.06, t: -delay, sunFire: true, x, y, r, h, base, buf, back: plume,
      step(q, dt) {
        if (!bladeHere(c)) { q.gone = true; return; }
        if (!q.lit) {
          q.lit = true;
          snd('flame', x, .88); snd('elFire', x, .4); crackAt(x, y, r * .8, 7);
          FX.ring(x, y - 2, r, '#ffcf61', .29, .3); kick(c.dir, 3); FX.embers(x, y - 8, 19, 138);
          smite(lo, hi, y - 36, y + 3, c.dir, 1.64, seen, { burns: true });
        }
        if (q.t > .66) return;
        const range = r * easeOut(q.t / .22), top = h * easeOut(q.t / .14);
        if (Math.random() < dt * 30) FX.embers(rnd(Math.max(lo, x - range), Math.min(hi, x + range)), y - 5, 2, 83);
        for (const f of G.foes) {
          const dx = Math.abs(f.x - x);
          if (!foeAlive(f) || seen.has(f) || dx > range + f.r || f.x + f.r < lo || f.x - f.r > hi ||
            y - f.y > top * (1 - .7 * dx / r) + 10 || f.y - elMid(f) * 2 > y + 9 || walled(x, f.x, y, f.y)) continue;
          seen.add(f);
          const hit = bladeSpell(c, f, force * 31, 39 * force, 'fire', .98 * force,
            { dir: Math.sign(f.x - x) || c.dir, cut: -76, w: 1.6 });
          if (hit === 'hit') FX.embers(f.x, f.y - 22, 6, 90);
        }
      }, glow(q, u, X, Y) {
        if (u > .38) return;
        g.globalAlpha = .86 * (1 - smooth(u / .38));
        corona(X(x), Y(y - h * easeOut(u / .24)), rn(8 + u * 31), G.calm ? 0 : u * 4);
      }
    });
    return true;
  }
  function plant(r, height, force, gap = 26) {
    const c = bladeCast(), seen = new Set();
    if (!pillar(c, gap, r, height, force, seen)) pillar(c, 0, r, height, force, seen);
  }
  Object.assign(sun.mv.smash, { anim: 'solPlant', from: .108, to: .168, cut: 85, land: .11, at: 26, wind: .373,
    dmg: 37, poise: 34, reach: 41, st: 29, gap: 20, chain: .493, roll: .465,
    dash: [.036, .107, 145], smear: { t0: .051, t1: .15 },
    wave() { plant(36 + rn(P.charge * 21), 66 + rn(P.charge * 35), .89 + .4 * P.charge); } });
  Object.assign(sun.mv.plunge, { at: 22, wave(h) { plant(53 + rn(10 * h), 74 + rn(h * 23), 1.04 + h * .22, 21); } });
  ARTS.sun = {
    name: 'Зенит', what: 'Вонзаешь меч в землю. Три столпа огня встают один за другим, от клинка до дальнего края схватки.',
    art: true, st: 32, light: '#ffc351', dur: 1.347, out: .963, next: 'atk2', firm: [.253, .65],
    dmg: 40, poise: 41, reach: 43, w: 2.1, cut: 81, el: ['fire', .41], breaks: true, hits: [{ from: .441, to: .556 }],
    go(t, dt, dir, q) {
      P.vx = t > .32 && t < .443 ? P.face * 102 : P.vx * Math.exp(-19 * dt);
      if (Math.abs(dir) > .5 && t < .22) P.face = Math.sign(dir);
      if (bladeCue(q, 'gather', t, .152)) {
        gather(P.x + P.face * 14, P.y - 57, 55, 19, C.ember, .29); snd('lightGrow', P.x, .68);
      }
      if (bladeCue(q, 'lit', t, .45)) {
        const c = bladeCast(); shake(3); buzz('big'); snd('slam', P.x, .83);
        if (!pillar(c, 26, 43, 82, 1.48, q.seen)) pillar(c, 0, 43, 82, 1.48, q.seen);
        else if (pillar(c, 84, 37, 91, 1.48, q.seen, .13)) pillar(c, 141, 41, 106, 1.48, q.seen, .26);
      }
    },
    pose(t) {
      const p = sample('solHigh', t);
      if (t > .391 && t < .51 || t > .962 && t < 1.12) p.smear = bladeTrail('sunblade', .086);
      return p;
    }
  };
  ASMASK.sun = b => {
    b.poly([3, 21, 2, 17, 7, 18, 7, 11, 12, 16, 16, 6, 18, 15, 23, 12, 22, 20, 17, 23, 8, 23], 1);
    b.path([8, 21, 13, 17, 16, 20, 20, 18], 0, 2);
    b.rect(11, 2, 3, 4, 1); b.path([6, 4, 8, 7], 1, 2); b.line(18, 2, 16, 4, 1, 2);
    b.line(3, 24, 21, 24, 2);
  };
}

/* Ночь падения и собранный из трёх обломков клинок. У полного взмаха
   с осколком короны одно, более яркое лезвие света. */
{
  const sword = ARMS.dawn, whole = () => P.hp >= maxHp() - .5;
  VORTEX.dawn = { ...VORTEX.sword, len: 51, ry: 12 };
  sword.mv.atk3.spin = DAYBREAK.mv.atk3.spin = 'dawn';
  for (const [k, m] of Object.entries(sword.mv)) {
    m.wave = h => {
      const crown = k === 'smash' && MOD.dawn && P.charge > .96;
      if (whole()) sendDawn(crown ? 1.28 : k === 'smash' ? .76 + .26 * P.charge :
        k === 'plunge' ? .73 + .17 * h : k === 'atk4' ? .6 : .35);
      else if (crown) sendDawn(.5);
    };
  }
  HEROSHOW.push((X, Y) => {
    if (arm().look !== 'dawn' || !whole() || !P.hand || !P.tip ||
      P.state !== 'move' && P.state !== 'block' && P.state !== 'charge') return;
    const k = G.calm ? .74 : (G.ft * .627) % 1;
    const x = P.wx(lerp(P.hand[0], P.tip[0], .26 + k * .72)), y = P.wy(lerp(P.hand[1], P.tip[1], .26 + k * .72));
    const a = Math.sin(k * Math.PI), r = rn(2 + 3 * a);
    addLight(x, y, 48, '#ffd885', a * .58, .21);
    g.globalAlpha = a * .9; northLine(X(x) - r, Y(y), X(x) + r, Y(y), '#fff4bd');
    northLine(X(x), Y(y) - r - 2, X(x), Y(y) + r + 2, '#fffcea'); g.globalAlpha = 1;
  });
  const ready = { ln: -5, hx: -1, hy: 4, tw: -.72, ax: 9, ay: 9, ab: 6, wa: 31, bx: 11, by: 1, f1x: 8, f2x: -9 };
  const ascend = { ln: 4, hx: 8, hy: -2, tw: .57, hdx: 1, nod: -8, ax: 17, ay: -8, ab: 2, wa: -76,
    bx: -4, by: 8, f1x: 15, f2x: -9, f2p: -.75 };
  const top = { ...ascend, ln: -4, hx: 4, hy: -3, ax: 1, ay: -16, wa: -126, tw: -.5, two: 1 };
  const lower = { ...ascend, ln: 14, hx: 9, hy: 6, nod: 8, tw: .96, ax: 18, ay: 8, wa: 19, f1x: 17, two: 1 };
  ANIM.dawnRise = [K(0, P_IDLE), K(.139, ready, easeOut), K(.212, { ...ready, hy: 7, ax: 5, wa: 57 }),
    K(.287, { ...ascend, ay: 1, wa: -32 }, whip), K(.39, ascend, easeOut), K(.524, top),
    K(.603, { ...top, ln: -2, ax: 7, wa: -104 }), K(.678, lower, whip), K(.79, { ...lower, wa: 8, ln: 10 }, easeOut),
    K(.936, { ...lower, wa: -5, hx: 4, nod: 3, hy: 2, two: .6 }), K(1.228, P_IDLE)];
  ARTS.dawn = {
    name: 'Первая заря', what: 'Два взмаха. Второй пускает волну света даже у раненого. Пока жизнь полна, светят оба.',
    art: true, st: 28, light: '#ffe0a2', dur: 1.228, out: .901, next: 'atk2', firm: [.51, .731],
    dmg: 31, poise: 28, w: 1.7, reach: 71, cut: 64, hits: [
      { from: .251, to: .316, cut: -59, k: .61, w: 1.19 }, { from: .642, to: .726, w: 2.05, fell: true }
    ],
    go(t, dt, dir, q) {
      if (Math.abs(dir) > .5 && t < .17) P.face = Math.sign(dir);
      P.vx = t > .182 && t < .267 ? P.face * 190 : t > .543 && t < .64 ? P.face * 106 : P.vx * Math.exp(-19 * dt);
      if (bladeCue(q, 'dawn', t, .261)) {
        snd('swing', P.x); if (whole()) sendDawn(.47);
      }
      if (bladeCue(q, 'light', t, .364)) {
        gather(P.x + P.face * 14, P.y - 63, 49, 18, DAWNC.slice(0, 3), .25);
        lamp(P.x, P.y - 58, 84, '#ffe281', .26); snd('lightGrow', P.x, .59);
      }
      if (bladeCue(q, 'sunrise', t, .646)) {
        sendDawn(.91); snd('swing2', P.x); buzz('big');
        FX.sparks(P.x + P.face * 61, P.y - 3, P.face, 15, DAWNC);
      }
    },
    pose(t) {
      const p = sample('dawnRise', t);
      if (t > .213 && t < .37 || t > .554 && t < .75) p.smear = bladeTrail('dawn', .136);
      return p;
    }
  };
}
