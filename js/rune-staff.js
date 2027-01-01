'use strict';
/* Письмо рунника. Те же черты, что у врага во Жнивье. Цвет камня
   подсказывает следующий знак. Прерванное письмо не меняет очередь. */
{
  const staff = ARMS.staff, order = ['fire', 'ice', 'storm'];
  const ink = { fire: C.ember, ice: FROSTK, storm: ramp('#183b68 #3684bd #88c7fe #c7ecff #ffffff') };
  const full = { fire: '#ffe9ac', ice: '#e9ffff', storm: '#c4eaff' };
  const bound = [.305, .631, .973];
  const queue = new WeakMap(), pending = () => queue.get(G.props) || 0;
  const nth = t => t < bound[0] ? 0 : t < bound[1] ? 1 : 2;
  const current = () => order[P.state === 'art' ? nth(P.t) : pending()];
  WEAPON.quill = { ...WEAPON.runestaff, len: 39 };
  TRAIL.quill = [[206, 253, 250], [74, 168, 161]]; GRIP.quill = GRIP.runestaff;
  VORTEX.quill = { ...VORTEX.spear, len: 40 };
  Object.assign(staff, { look: 'quill', sch: 'pike', wind: 'writeStaff', reach: 52,
    hold: { ...staff.hold, idle: { ln: 1, ax: 10, ay: 4, ab: 6, wa: -65, bx: 2, by: 10 }, run: { ax: 4, ay: 7, ab: 6, wa: -126, bx: 7, by: 7 } },
    gear(L) {
      L.fx.blade = (b, h, a, scale, k, z) => {
        if (!z) return;
        const x = h[0] + Math.cos(a) * scale * 34, y = h[1] + Math.sin(a) * scale * 34;
        const T = ink[current()];
        b.ellipse(x, y, 3.2, 3.2, T[1]); b.ellipse(x, y - .5, 2.2, 2, T[2]);
        b.line(x - 1, y - 1, x, y + 1, T[T.length - 1]); b.set(rn(x + 1), rn(y), T[3]);
      };
    }
  });
  for (const [s, m] of Object.entries(staff.mv)) {
    m.blunt = true; m.gap = Math.max(19, m.gap - 6);
    m.reach = Math.min(m.reach, s === 'lunge' ? 63 : s === 'poke' ? 49 : 57);
    if (m.spin) { m.spin = 'quill'; m.reach = 48; }
  }
  const draw = { ln: -5, hy: 2, hx: -3, tw: -.8, nod: -8, ax: 10, ay: -7, ab: -6, wa: -29, bx: 9, by: 6, f1x: 10, f2x: -8 };
  const wind = { ln: -6, hy: 1, hx: -4, tw: -.7, nod: -5, ax: 8, ay: -3, ab: 4, wa: -16, bx: 12, by: 3, f1x: 9, f2x: -9 };
  const send = { ln: 12, hx: 8, hy: 3, tw: .94, hdx: 2, nod: 3, ax: 18, ay: 3, ab: 2, wa: 1, bx: -4, by: 7, f1x: 15, f2x: -10, f2p: -.6 };
  const recoil = { ...send, ln: 5, hx: 4, nod: -6, ax: 15, ay: 1, wa: -13 };
  ANIM.writeStaff = [K(0, staff.hold.idle), K(.09, draw, easeOut), K(.3, wind), K(.34, { ...wind, wa: -13 })];
  ANIM.sendStaff = [K(0, wind), K(.043, { ...wind, ax: 3, wa: -23 }), K(.115, send, stab), K(.199, recoil, easeOut), K(.343, { ...recoil, wa: -4, nod: 3 }), K(.573, staff.hold.idle)];
  ANIM.threeStaff = [K(0, staff.hold.idle), K(.085, draw), K(.222, wind), K(.314, send, stab), K(.409, recoil, easeOut),
    K(.56, { ...wind, wa: -28, ay: -8 }), K(.646, { ...send, hy: 6, nod: 10, wa: 16, ay: 9 }, whip), K(.746, { ...recoil, hy: 4, ax: 9, wa: -2 }),
    K(.89, { ...wind, ax: 1, tw: -1, f1y: -3, wa: -12 }), K(.983, { ...send, ax: 20, hx: 10, f1x: 19 }, stab),
    K(1.077, { ...send, ax: 20, hx: 10, f1x: 19, nod: -4 }), K(1.165, recoil), K(1.386, staff.hold.idle)];
  // Письмо ведёт сам кристалл. В конце буква остаётся висеть в воздухе.
  function nib(k, u) {
    const l = NORTH_SIGILS[k], n = l.length / 2 - 1, j = clamp(u, 0, 1) * n, i = Math.min(n - 1, Math.floor(j)) * 2;
    return [lerp(l[i], l[i + 2], j - i / 2), lerp(l[i + 1], l[i + 3], j - i / 2)];
  }
  function written() {
    if (P.state === 'charge') return (P.t - .058) / .297;
    if (P.state === 'art' && P.t < bound[2]) {
      const i = nth(P.t), since = i ? bound[i - 1] + .042 : .034;
      return (P.t - since) / (bound[i] - since - .04);
    }
    return -1;
  }
  staff.sway = (p, s, t) => {
    if (s !== 'charge' && s !== 'art') return;
    const u = written();
    if (u <= 0 || u >= 1.07) return;
    const [x, y] = nib(current(), u), k = smooth(u * 6) * (1 - smooth((u - .88) / .19));
    p.ax += x * k * .67; p.wa += y * k * 1.42; p.nod += y * k * .55;
  };
  function letter(x, y, k, u, z) {
    const l = NORTH_SIGILS[k];
    for (let i = 0; i < l.length - 2; i += 2) {
      const h = clamp(u * (l.length / 2 - 1) - i / 2, 0, 1); if (!h) break;
      const a = x + l[i] * z, b = y + l[i + 1] * z, c = x + lerp(l[i], l[i + 2], h) * z, d = y + lerp(l[i + 1], l[i + 3], h) * z;
      northLine(a - 1, b - 1, c - 1, d - 1, css(ink[k][0]), 3);
      northLine(a, b, c, d, NORTH_COL[k], 2); northLine(a, b, c, d, full[k]);
    }
    const [a, b] = nib(k, u); northPixel(x + a * z - 1, y + b * z - 1, 3, 3, '#ffffec');
  }
  HEROSHOW.push((X, Y) => {
    if (arm() !== staff || !P.tip) return;
    const k = current(), u = written();
    addLight(P.wx(P.tip[0]), P.wy(P.tip[1]), 39, NORTH_COL[k], .65, .21);
    if (u <= 0) return;
    const x = X(P.x + P.face * 44), y = Y(P.y - 42);
    letter(x, y, k, u, 1.4);
    if (u > 1 && P.charge > .2) {
      g.globalAlpha = .6 * P.charge; northPixel(x - 6, y + 17, 13, 1, NORTH_COL[k]); g.globalAlpha = 1;
    }
  });
  function inkBits(k, x, y, n) {
    const T = ink[k];
    for (let i = 0; i < n; i++) part(x + rnd(-2, 2), y + rnd(-3, 3), rnd(-27, 27), rnd(-41, 12), rnd(.11, .38), pick(T.slice(1)), { g: k === 'fire' ? -44 : 96, glow: i % 2, floor: false, s: i % 3 ? 1 : 2 });
  }
  // Нельзя навести руны сквозь породу. Далёкие кромки пламени расходятся
  // веером. Две крайние искры проходят над низкими целями и мимо них.
  function aimAt(c, range) {
    let best, r = range;
    for (const f of G.foes) {
      const dx = (f.x - P.x) * c.dir;
      if (dx < 9 || dx > r || !foeAlive(f) || Math.abs(f.y - P.y) > 61 || walled(P.x, f.x, P.y, f.y)) continue;
      r = dx; best = f;
    }
    return best;
  }
  function fan(c, k, force, v, slope, span) {
    const fire = k === 'fire', F = c.dir, h = fire ? 6 : 3;
    const x = P.x + F * 38, y = P.y - 26;
    if (walled(P.x, x, P.y)) { inkBits(k, P.x + F * 14, y, 6); return; }
    putFx({ d: span / v, spell: k, x, y, seen: new Set(), step(q, dt) {
      if (!bladeHere(c)) { q.gone = true; return; }
      const a = q.x + F * v * dt, b = q.y + slope * v * dt;
      if (a < 0 || a >= LEVEL_W || walled(q.x, a, q.y + 26, b + 26) || rockAt(a, -b) || !DEEP && b > ground(a) && !voidAt(a)) {
        q.gone = true; inkBits(k, q.x, q.y, 7); return;
      }
      smite(q.x, a, b - h, b + h, F, fire ? .68 : 1.78, q.seen, { burns: fire });
      q.x = a; q.y = b;
      for (const f of G.foes) {
        if (!foeAlive(f) || q.seen.has(f) || Math.abs(f.x - a) > h + 5 + f.r ||
          b - h > f.y || b + h < f.y - (f.boss ? f.tall || 95 : elMid(f) * 2) || walled(a, f.x, b + 26, f.y)) continue;
        q.seen.add(f);
        const r = bladeSpell(c, f, force * (fire ? 12 : 37), fire ? 7 : 40, k, (fire ? .375 : .86) * force, {
          thrust: !fire, cut: fire ? -22 : 0, w: fire ? .71 : 1.7,
          contact: { y: b, cut: Math.atan(slope) / RAD, own: !fire }
        });
        inkBits(k, a, b, fire ? 6 : 11);
        if (!fire && (r === 'hit' || r === 'kill')) slashAt(f.x, b, slope * F, 30, 2, 'storm', { d: .18 });
        if (fire || r === 'guard' || r === 'immune') { q.gone = true; return; }
      }
      if (Math.random() < dt * 30) inkBits(k, a - F * 6, b, 1);
    }, glow(q, u, X, Y) {
      const x = X(q.x), y = Y(q.y), tail = Math.min(v * q.t + 8, fire ? 25 : 55), t = G.ft * 30 | 0;
      g.globalAlpha = 1 - smooth((u - .84) / .16);
      for (let i = 0; i < tail; i++) {
        const d = i / tail, a = x - F * i, b = y - slope * i, r = hash2(i, t, 14);
        if (fire) {
          const m = rn(Math.min(i, (1 - d) * (4 + r * 4))), j = b + Math.sin(t * .7 + i * .74) * d * 4;
          northPixel(a, j - m, 1, 2 * m + 1, d > .6 ? '#a93e11' : '#f37613');
          northPixel(a, j - m * .67, 1, rn(m * 1.34 + 1), d > .55 ? '#f1941a' : '#ffd34c');
          if (d < .5) northPixel(a, j - m * .4, 1, rn(m * .8 + 1), '#fffae5');
        } else {
          const m = i < 13 ? rn(i * .41) : i < 17 ? 3 : 1;
          northPixel(a, b - m, 1, m * 2 + 1, i < 13 ? '#6eb6f5' : '#4362bd');
          northPixel(a, b - m * .64, 1, rn(m * .66) + 1, '#eaffff');
        }
      }
      if (!fire) {
        for (const sign of [-1, 1]) {
          northLine(x - F * 14, y - 14 * slope + sign * 7, x - F * 22, y - 22 * slope, '#8fccff');
          northLine(x - F * 14, y - 14 * slope + sign * 7, x + F * 1, y, '#e8ffff');
        }
      }
    }});
  }
  function teeth(c, f, force, range) {
    const dir = c.dir, origin = P.x, floor = P.y;
    const x = f ? f.x : origin + dir * Math.min(range - 35, 126), hit = new Set();
    for (let i = -1; i <= 1; i++) {
      const u = x + i * dir * 33, y = floorY(u, (f && !f.fly ? f.y : floor) - 8, null);
      if (u < 0 || u >= LEVEL_W || Math.abs(y - floor) > 38 || walled(origin, u, floor, y)) continue;
      putFx({ d: .52, t: -.046 * (i + 1), spell: 'ice', x: u, y, F: dir, k: i ? .72 : 1, v: i + 2,
        step(q) {
          if (!bladeHere(c)) { q.gone = true; return; }
          if (!q.risen) {
            q.risen = true;
            if (LAND.slog) freezeMire(u);
            snd('iceUp', u, .55); iceBurst(u, y, 8, 90); FX.ring(u, y, 18, '#b8faff', .19, .23);
            smite(bladeLimit(u, y, u - 11), bladeLimit(u, y, u + 11), y - 35, y + 2, dir, 1.4, hit);
          }
          if (q.t > .45 && !q.shatter) { q.shatter = true; iceBurst(u, y, 7); snd('iceBrk', u, .41); }
          if (q.t > .23) return;
          for (const v of G.foes) {
            if (hit.has(v) || !foeAlive(v) || Math.abs(v.x - u) > v.r + 15 || Math.abs(v.y - y) > 36 || walled(u, v.x, y, v.y)) continue;
            hit.add(v); bladeSpell(c, v, 30 * force, 24, 'ice', .93 * force, { cut: -84, contact: { y: v.y - 9 } });
          }
        }, front: drawIce, glow: glowIce });
    }
  }
  function release(k, charge, art) {
    const c = bladeCast(), range = 222 + 124 * charge, f = aimAt(c, range);
    const force = art ? .89 : .95 + charge * .54;
    const slope = f ? clamp((f.y - elMid(f) - (P.y - 26)) / Math.max(54, Math.abs(f.x - P.x) - 38), -.4, .21) : 0;
    const x = P.x + c.dir * 44, y = P.y - 42;
    snd(k === 'fire' ? 'flame' : k === 'ice' ? 'elIce' : 'thrust', P.x, .95);
    snd('runeSet', P.x, .47); buzz('hit'); kick(c.dir * 3);
    lamp(x, y, 89, NORTH_COL[k], .27); inkBits(k, x, y, 9);
    putFx({ d: .24, glow(_, u, X, Y) {
      g.globalAlpha = (1 - u) * .94; letter(X(x - c.dir * 8 * u), Y(y + u * 9), k, 1, 1.45 * (1 - easeOut(u)));
    }});
    if (k === 'fire') for (const s of [-1, 0, 1]) fan(c, k, force, 283, slope + s * .192, range);
    else if (k === 'ice') teeth(c, f, force, range);
    else { fan(c, k, force, 573, slope, range + 85); airHoop(x, P.y - 27, 16, c.dir * 33, '#ecfaff'); }
  }
  Object.assign(staff.mv.smash, { anim: 'sendStaff', from: .096, to: .16, reach: 56, wind: .37, st: 24,
    dmg: 17, poise: 17, w: 1.29, chain: .38, roll: .33, dash: [.036, .107, 125], gap: 29,
    wave() {
      const i = pending();
      release(order[i], P.charge, false);
      queue.set(G.props, (i + 1) % order.length);
    }
  });
  ARTS.staff = {
    name: 'Рунная вязь', what: 'Веер огня, три ледяных зубца и копьё бури. Сильный удар продолжит с прежней руны.',
    art: true, st: 31, light: '#86f0d7', dur: 1.386, out: 1.144, next: 'atk2', firm: [.26, .99],
    dmg: 12, poise: 11, w: 1, cut: 2, reach: 56, blunt: true, hits: [{ from: .957, to: 1.046 }],
    go(t, dt, dir, q) {
      P.vx *= Math.exp(-19 * dt);
      if (Math.abs(dir) > .5 && t < .17) P.face = Math.sign(dir);
      for (const [i, at] of bound.entries()) if (bladeCue(q, 'cast' + i, t, at)) release(order[i], .67, true);
    },
    pose(t) {
      const p = sample('threeStaff', t);
      if (t > .566 && t < .69) p.smear = bladeTrail('elice', .078);
      return p;
    }
  };
  ASMASK.staff = b => {
    for (let i = 0; i < order.length; i++) {
      const path = NORTH_SIGILS[order[i]].map((v, j) => j % 2 ? v * .73 + (i ? 19 : 6) : v * .7 + [13, 6, 20][i]);
      b.path(path, 1, 2);
    }
    b.line(12, 12, 14, 14, 2); b.line(14, 12, 11, 15, 2);
  };
}
