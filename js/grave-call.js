'use strict';
/* Два звона. Один слышат под землёй, другой — через три стола в кухне. */
{
  const soul = ramp('#123f39 #348474 #83d6ae #c3f6c5 #fffde0');
  Object.assign(SFX, {
    // У бронзы медленное биение, у помятой миски дребезжат два края.
    soulBell(v, p, a) {
      a.n({ f: 2690, f2: 780, d: .09, q: .7, v: .32 * v, pan: p });
      for (const [f, d, k] of [[137, 1.8, .19], [276, 2.4, .18], [278, 2.1, .14], [411, 1.6, .07], [657, 1.3, .11], [1210, .66, .05]]) {
        a.o({ w: 'sine', f, d, v: k * v, pan: p, echo: .34 });
      }
    },
    tinCup(v, p, a) {
      a.n({ f: 3470, f2: 950, d: .12, q: .8, v: .42 * v, pan: p });
      for (const [f, d, k] of [[327, .22, .23], [834, .58, .13], [847, .35, .1], [1360, .18, .07], [3160, .12, .05]]) {
        a.o({ w: 'triangle', f, f2: f * .98, d, v: k * v, pan: p, echo: .12 });
      }
    }
  });
  VARY.tinCup = .052;
  const bell = ARMS.bell, cup = ARMS.ladle;
  bell.gear = L => { L.wk = .78; };
  cup.gear = L => { L.wk = .77; };
  bell.reach = 43; cup.reach = 56;
  bell.hold = { idle: { ln: -1, ax: 10, ay: 9, wa: -29, bx: 4, by: 9 }, run: { ax: -4, ay: 8, ab: 6, wa: -139, bx: 9, by: 7 } };
  cup.hold = { idle: { ax: 4, ay: 9, wa: -117, bx: 9, by: 6, ab: 6 }, run: { ax: 9, ay: 9, wa: -36, ab: 6, bx: 5, by: 6 } };
  for (const m of Object.values(bell.mv)) { m.blunt = true; m.reach -= 5; m.poise += 4; }
  for (const [s, m] of Object.entries(cup.mv)) {
    m.blunt = true; m.reach -= 5;
    m.wave = () => {
      const strong = m.heavy, k = s === 'smash' ? P.charge : 0;
      const x = P.x + P.face * (strong ? 35 : 21), y = P.y - (strong ? 9 : 22);
      snd('tinCup', x, strong ? .88 : .43);
      FX.ring(x, y, strong ? 24 : 14, '#ffe6ad', .215);
      if (strong) din(68 + 21 * k, 3 + 2 * k, 9 + 12 * k);
    };
  }
  /* Гул доходит до каждого в свой миг. Впереди и за спиной одна волна. */
  function din(radius, dmg, poise) {
    const x = P.x, y = P.y - 20, c = bladeCast();
    putFx({ d: .39, hit: new Set(), step(q) {
      if (!bladeHere(c)) { q.gone = true; return; }
      const r = easeOut(q.t / .32) * radius;
      for (const f of G.foes) {
        if (!foeAlive(f) || q.hit.has(f) || Math.hypot(f.x - x, (f.y - elMid(f) - y) * 1.55) > r + f.r || walled(x, f.x, y + 20, f.y)) continue;
        q.hit.add(f);
        const dir = Math.sign(f.x - x) || c.dir;
        if (bladeSpell(c, f, dmg, poise, null, 0, { dir, blunt: true, w: .88, cut: -6 }) === 'hit' && !f.boss) {
          f.jolt?.(dir, 1); f.vx = dir * (f.heavyBody ? 27 : 92);
        }
      }
    }, glow(q, u, X, Y) {
      const r = easeOut(q.t / .32) * radius, t = G.calm ? 0 : q.t;
      g.globalAlpha = .85 * (1 - smooth((u - .38) / .62));
      for (const s of [-1, 1]) for (let j = -19; j <= 19; j++) {
        const a = j / 26, h = Math.sin(j * .66 + t * 38) * 1.4;
        if (j % 7 === 0 || Math.abs(j) > 11 + 7 * (1 - u)) continue;
        const xx = X(x + s * (Math.cos(a) * r + h)), yy = Y(y + Math.sin(a) * Math.min(37, r * .8));
        northPixel(xx, yy, 2, 1, '#fff3cb');
        if (j % 4) northPixel(xx - s * 4, yy, 1, 1, '#e1a557');
      }
    }});
  }
  // Ноги идут вразнос, голова каждый раз отстаёт от удара.
  const panRest = cup.hold.idle;
  const up = { ln: -5, hy: 2, hx: -3, tw: -.8, nod: -8, ax: -6, ay: -8, ab: -6, wa: -162, bx: 13, by: 7, f1x: 9, f1y: -3, f2x: -9 };
  const low = { ln: 13, hy: 6, hx: 8, tw: .9, nod: 13, ax: 15, ay: 10, ab: 2, wa: 37, bx: -7, by: 11, f1x: 14, f2x: -13, f2p: -.6 };
  ANIM.cookDinner = [K(0, panRest), K(.16, up, easeOut), K(.22, { ...up, f1y: -5, wa: -176 }),
    K(.31, low, whip), K(.38, { ...low, nod: 2, wa: -13, ay: 5 }), K(.495, { ...up, ln: -9, wa: -134, ax: -3 }),
    K(.58, low, whip), K(.665, { ...low, hy: 8, nod: 17 }), K(.84, { ...low, wa: -21, nod: 9 }), K(1.05, panRest)];
  ARTS.ladle = {
    name: 'К столу!', what: 'Два раза стукни оземь. Гул пошатнёт даже тех, кто за спиной.',
    art: true, st: 14, light: '#ffcf7e', dur: 1.05, out: .76, next: 'atk2', firm: [.215, .64],
    dmg: 7, poise: 12, reach: 61, cut: 61, w: 1.15, blunt: true,
    hits: [{ from: .287, to: .36 }, { from: .556, to: .645, w: 1.4 }],
    go(t, dt, dir, q) {
      P.vx *= Math.exp(-19 * dt);
      for (const [i, at] of [.303, .577].entries()) if (bladeCue(q, 'knock' + i, t, at)) {
        const x = P.x + 57 * P.face, y = P.y - 5, cdir = P.face;
        snd('tinCup', x, 1.14); din(i ? 120 : 83, i ? 6 : 4, i ? 29 : 16);
        FX.sparks(x, y, P.face, 8); FX.ring(x, y, 29, '#ffd595', .29, .45);
        shake(i ? 2 : 1); kick(P.face * 2, 3); buzz('hard');
        // Подпрыгнули три капли супа и целый мухомор.
        for (let n = 0; n < 7; n++) part(x, y, rnd(-53, 65), rnd(-93, -23), .46, pick([C.gold[0], C.sap[1], C.ember[2]]), { g: 281, s: 2 });
        putFx({ d: .58, back(a, u, X, Y) {
          const h = X(x - 24 * cdir * u), v = Y(y - 103 * u * (1 - u));
          g.globalAlpha = clamp((1 - u) * 5, 0, 1);
          northLine(h, v, h - 2, v + 3, '#d6bc8b', 2);
          northPixel(h - 2, v - 2, 6, 3, '#ad361a'); northPixel(h - 1, v - 3, 4, 2, '#e05229');
          northPixel(h - 1, v - 2, 1, 1, '#ffe7b0'); northPixel(h + 2, v - 1, 1, 1, '#ffe7b0');
        }});
      }
    },
    pose(t) {
      const p = sample('cookDinner', t);
      if (within(t, [[.23, .365], [.51, .635]])) p.smear = bladeTrail('ladle');
      return p;
    }
  };

  /* Побратим не попадает в перечень врагов. У него нет вражеского ИИ,
     счётчика добычи или лишнего черепа на Погосте. Тот же скелет из могилы
     собирается из отдельных костей. По бирюзовой перевязи видно своего. */
  const cord = ramp('#104637 #25926c #73e5b3');
  LOOK.oathBone = { ...LOOK.skull, tails: LOOK.skull.tails.map(q => ({ ...q, c: cord })),
    fx: { ...LOOK.skull.fx, chest(b, q) {
      LOOK.skull.fx.chest(b, q);
      b.line(q.cx - 4, q.cy, q.hx + 3, q.hy - 3, cord[1], 3);
      b.line(q.cx - 5, q.cy, q.hx + 2, q.hy - 3, cord[2]);
      b.rect(q.cx - 2, q.cy + 3, 4, 3, GD.gold[2]); b.rect(q.cx - 2, q.cy + 3, 3, 1, GD.gold[5]);
      b.rect(q.hx - 3, q.hy - 1, 8, 2, cord[1]); b.set(rn(q.hx - 2), rn(q.hy - 1), cord[2]);
    }} };
  TRAIL.oathBone = [[219, 255, 197], [73, 182, 149]];
  // Побратим бьёт раньше обычного скелета. В момент касания
  // острие проходит на высоте груди, затем опускается к колену.
  const cutAt = .387;
  const [rest, wind, high, strike, finishCut, recover] = ANIM.skCut;
  ANIM.oathCut = [
    K(0, rest[1]), K(.217, wind[1], wind[2]), K(.317, high[1]),
    K(cutAt, { ...strike[1], ax: 13, ay: 5, wa: -4 }, strike[2]),
    K(.503, { ...finishCut[1], ax: 12, ay: 8, wa: 26 }), K(.84, recover[1])
  ];
  const standing = (x, y) => floorY(x, y - 11, null);
  const open = (x, y, u, v) => Math.abs(y - v) < 14 && u > 6 && u < LEVEL_W - 6 && !walled(x, u, y, v);
  const dust = (x, y, n) => {
    for (let i = 0; i < n; i++) part(x + rnd(-11, 11), y - rnd(0, 31), rnd(-11, 11), rnd(-42, -4), rnd(.28, .64), pick(soul.slice(2)), { glow: true, g: -8, floor: false });
  };
  function gatherBones(f, haste) {
    const old = f.x;
    if (haste) { dust(f.x, f.y, 13); FX.ring(f.x, f.y - 17, 26, '#abf8d3', .26); }
    // За спиной у тесной толпы вставать не надо. На открытом месте
    // оставляем между колоколом и черепом просвет на всё время подъёма.
    const far = !haste && !G.foes.some(v => foeAlive(v) && Math.abs(v.x - P.x - P.face * 63) < v.r + 18 && level(v.y, 31));
    for (const dx of [far ? 63 : -29, 28, 17, -14, 0]) {
      const x = P.x + P.face * dx, y = standing(x, P.y);
      if (dx && !open(P.x, P.y, x, y)) continue;
      f.x = x; f.y = dx ? y : P.y; break;
    }
    f.ledge = ledgeAt(f.x, f.y); f.face = P.face;
    f.wait = f.clink = false; f.state = 'rise'; f.newSoul = true; f.t = 0; f.gap = 0; f.bend = haste ? 2 : 1;
    f.callDir = Math.sign(old - f.x) * f.face || 1; f.lengthT = haste ? .36 : .85; f.vx = 0;
    f.cool = 0; f.lost = 0; f.shown = null; f.fk = null; f.sewn = false;
    f.arc.length = 0; dust(f.x, f.y + 8, 18);
    FX.ring(f.x, f.y - 1, 26, '#70dbaf', .5, .28); lamp(f.x, f.y - 13, 69, '#94dfac', .6);
  }
  function advance(q, dt) {
    const f = q.friend, c = q.cast;
    if (!bladeHere(c) || arm() !== bell || P.state === 'rest' || q.t >= q.d) {
      q.gone = true;
      if (bladeHere(c)) { dust(f.x, f.y, 19); snd('crumble', f.x, .27); }
      return;
    }
    f.t += dt; f.cool -= dt; f.simCloth(dt);
    if (q.t > q.d - .9 && Math.random() < dt * 13) dust(f.x, f.y, 1);
    const y = standing(f.x, f.y);
    if (Math.abs(y - f.y) > 14 || Math.abs(P.x - f.x) > 214 || Math.abs(P.y - f.y) > 92 || walled(P.x, f.x, P.y, f.y)) {
      if (!P.air && P.state !== 'ladder') gatherBones(f, true);
      else f.wait = true;
      return;
    }
    f.y = y; f.ledge = ledgeAt(f.x, f.y);
    if (f.wait) { f.wait = false; gatherBones(f, true); return; }
    if (f.state === 'rise') {
      if (f.t > f.lengthT * .55 && !f.clink) { f.clink = true; snd('tapIron', f.x, .41); dust(f.x, f.y, 5); }
      if (f.t < f.lengthT) return;
      f.clink = false; f.state = 'idle'; f.t = 0;
    }
    const ready = v => foeAlive(v) && !still(v) && !v.mirage && !v.apart && v.state !== 'impaled' &&
      v.state !== 'stun' && Math.abs(v.y - f.y) < (v.fly ? 40 : 25) && Math.abs(v.x - P.x) < 174 && !walled(f.x, v.x, f.y, v.y);
    if (f.state === 'cut') {
      if (f.t >= cutAt && !f.hit) {
        f.hit = true; snd('swing', f.x, .64);
        const v = f.mark;
        if (ready(v) && (v.x - f.x) * f.face > -5 && (v.x - f.x) * f.face < 49 + v.r) {
          const r = bladeSpell(c, v, 14, 9, null, 0, { dir: f.face, cut: 47, w: .86, contact: { own: true } });
          if (r === 'hit' || r === 'kill') {
            slashAt(v.x - v.r * f.face * .35, v.y - elMid(v), .8 * f.face, 14, 1.4, 'steel', { d: .19, f: v });
            dust(v.x, v.y, 4);
          }
        }
      }
      if (f.t < .84) return;
      f.state = 'idle'; f.t = 0; f.cool = .73; f.mark = null;
    }
    let mark, dist = Infinity;
    for (const v of G.foes) if (ready(v)) {
      const r = Math.abs(v.x - f.x) - v.r;
      if (r < dist) { mark = v; dist = r; }
    }
    // Побратим салютует хозяину, только если клинок свободен.
    // Первый же живой противник прерывает поклон без задержки.
    f.salute = LAND.north && !mark && q.d - q.t < 1.37;
    const gapToHero = f.salute ? 53 : 28;
    const dx = mark ? mark.x - f.x : P.x - P.face * gapToHero - f.x, to = Math.sign(dx) || P.face;
    f.face = mark || Math.abs(dx) > 16 ? to : P.face;
    if (f.salute && Math.abs(dx) < 11) f.face = Math.sign(P.x - f.x) || P.face;
    if (mark && dist < 39 && f.cool <= 0) {
      f.state = 'cut'; f.mark = mark; f.hit = false; f.t = f.vx = 0; return;
    }
    const gap = mark ? Math.max(0, dist - 27) : Math.max(0, Math.abs(dx) - 5);
    f.vx = to * Math.min(154, gap * 8);
    const x = f.x + f.vx * dt, v = standing(x, y);
    if (open(f.x, y, x, v)) {
      const step = Math.abs(x - f.x);
      f.x = x; f.y = v; f.ph += step * TAU / cycOf(f.vx); f.lost = 0;
      if (step > .7 && Math.random() < dt * 6) dust(x, v + 12, 1);
    } else {
      f.vx = 0; f.lost += dt;
      if (f.lost > .47 && !P.air && (Math.abs(f.x - P.x) > 56 || Math.abs(P.y - f.y) > 20)) gatherBones(f, true);
    }
  }
  function showFriend(q, u, X, Y) {
    if (!bladeHere(q.cast) || arm() !== bell || q.friend.wait) return;
    const f = q.friend;
    if (f.state === 'rise') boneDraw(f);
    else {
      const speed = Math.abs(f.vx), attack = f.state === 'cut';
      const p = attack ? sample('oathCut', f.t) : sample('skIdle', q.t, true);
      if (!attack && speed > 8) { p.wa -= 10; p.ln += speed / 33; gait(p, f.ph, speed); }
      if (!attack && speed <= 8 && f.salute) {
        const k = smooth((q.t - q.d + 1.37) / .32);
        p.wa = lerp(p.wa, -78, k); p.ax = lerp(p.ax, 13, k); p.ay = lerp(p.ay, 7, k);
        p.bx = lerp(p.bx, 1, k); p.by = lerp(p.by, 4, k);
        p.nod += 28 * k; p.ln += 3 * k;
      }
      if (attack && f.t > .342 && f.t < .476) p.smear = { floor: f.oy + 1, life: .095, c: 'oathBone' };
      f.paint(p, attack ? 'cut' : speed > 8 ? 'run' : 'idle');
    }
    const x = X(f.x), y = Y(f.y), fade = clamp((q.d - q.t) * 1.4, 0, 1);
    g.save(); g.globalAlpha = .32 * fade; northPixel(x - 10, y - 1, 21, 2, '#0f1714');
    g.translate(X(f.x - f.rx * f.face), Y(f.y - f.ry)); g.scale(f.face, 1); g.globalAlpha = .93 * fade;
    g.drawImage(f.cv, 0, 0); g.restore();
    addLight(f.x, f.y - 24, 57, '#8af0c1', fade * .56, .21);
    // Знак дружины над макушкой. В последний миг он гаснет вместе со светом в глазницах.
    if (f.head) {
      const h = X(f.wx(f.head[0])), a = Y(f.wy(f.head[1])) - 13 + rn(Math.sin(G.ft * 4));
      g.globalAlpha = fade;
      for (const s of [-1, 1]) {
        northLine(h, a, h + s * 4, a - 3, '#103c35', 3);
        northLine(h, a, h + s * 4, a - 3, '#b8ffce');
      }
      northPixel(h - 1, a - 4, 2, 2, '#fff9bd'); g.globalAlpha = 1;
    }
  }
  const friendNow = () => G.fx.find(q => q.friend?.L === LOOK.oathBone && bladeHere(q.cast) && !q.gone);
  function call() {
    const c = bladeCast(), old = friendNow();
    const f = old?.friend || new Actor(P.x, 'oathBone');
    if (!old) {
      f.floor = x => { const y = standing(x, f.y); return Math.abs(y - f.y) < 14 ? y : f.y; };
      f.home = f.x; boneAssign(f, { birth: 1 });
      putFx({ d: 18, friend: f, cast: c, step: advance, back: showFriend });
    } else { old.t = 0; old.cast = c; }
    gatherBones(f, !!old);
    snd('soulBell', P.x, 1.1); buzz('hard'); shake(1.9); kick(P.face * 4);
    for (let i = 0; i < 3; i++) airHoop(P.x + 46 * P.face, P.y - 28, 29 - 6 * i, (47 - 8 * i) * P.face, '#b5ffbd', { d: .52, t: -.08 * i });
  }
  bell.mv.smash.wave = () => {
    const q = friendNow();
    if (q) gatherBones(q.friend, true);
    snd('soulBell', P.x, .55 + P.charge * .28);
    FX.ring(P.x + P.face * 35, P.y - 12, 34, '#abf6c1', .4);
  };
  ANIM.callBones = [K(0, bell.hold.idle),
    K(.16, { ln: -5, hx: -3, hy: 1, tw: -.8, nod: -10, ax: 2, ay: -10, wa: -114, bx: 11, by: 5, f1y: -4, f1x: 7, f2x: -8 }, easeOut),
    K(.29, { ln: -7, hx: -4, tw: -.9, nod: -12, ax: 0, ay: -14, wa: -102, bx: 10, by: 6, f1x: 10, f2x: -9 }),
    K(.405, { ln: 9, hx: 6, hy: 3, tw: .9, nod: 8, ax: 17, ay: 3, wa: 10, bx: -5, by: 6, f1x: 13, f2x: -10, f2p: -.8 }, whip),
    K(.48, { ln: 7, hx: 6, hy: 2, tw: .9, nod: 3, ax: 16, ay: 1, wa: -12, bx: -3, by: 7, f1x: 13, f2x: -10 }),
    K(.67, { ln: 4, hx: 4, tw: .6, nod: 2, ax: 14, ay: 4, wa: -4, bx: 0, by: 9, f1x: 9, f2x: -8 }),
    K(.91, bell.hold.idle)];
  ARTS.bell = {
    name: 'Побратим', what: 'На восемнадцать секунд встаёт скелет с мечом. Уберёшь колокол — уснёт.',
    art: true, st: 16, dur: .91, out: .62, next: 'atk2', firm: [.26, .49], light: '#86daa4',
    dmg: 17, poise: 25, reach: 55, cut: 48, w: 1.4, blunt: true, hits: [{ from: .38, to: .46 }],
    go(t, dt, dir, q) {
      P.vx *= Math.exp(-16 * dt);
      if (t < .31 && Math.random() < dt * 49) gather(P.x, P.y - 41, 32, 1, soul.slice(2), .2);
      if (bladeCue(q, 'rung', t, .392)) call();
    },
    pose(t, q) {
      const p = sample('callBones', t);
      q.gleam = t < .32 ? smooth(t / .3) : 0;
      if (within(t, [.32, .44])) p.smear = bladeTrail('bell');
      return p;
    }
  };
  ASMASK.bell = b => {
    b.ellipse(13, 4, 3, 3, 1); b.ellipse(13, 4, 1.4, 1.4, 0);
    b.poly([3, 20, 6, 16, 7, 9, 10, 5, 16, 5, 19, 9, 20, 16, 23, 20], 1);
    b.rect(3, 20, 20, 2, 1); b.rect(6, 18, 14, 1, 2);
    b.ellipse(13, 12, 5, 4.5, 0); b.rect(10, 14, 6, 3, 0);
    b.rect(10, 11, 2, 2, 1); b.rect(14, 11, 2, 2, 1); b.rect(11, 23, 4, 2, 1);
    b.path([4, 6, 2, 10, 2, 13], 1); b.path([21, 5, 24, 10, 24, 13], 1);
  };
  ASMASK.ladle = b => {
    b.ellipse(8, 18, 7.7, 6, 1); b.ellipse(8, 16, 6.5, 3.5, 2); b.ellipse(8, 16, 5, 2, 0);
    b.path([13, 15, 23, 4], 1, 3); b.ellipse(23, 3, 3, 3, 1); b.rect(22, 2, 2, 2, 0);
    for (const x of [3, 8, 13]) b.path([x, 10, x - 1, 7, x + 1, 4, x, 1], 1);
    b.path([16, 20, 18, 20, 19, 16], 1); b.path([17, 23, 21, 22, 23, 17], 1);
  };
}
