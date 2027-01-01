'use strict';
/* Две руки. На листе из альбома саксы лежат рядом, у каждого свой рисунок
   дола. Когти, наоборот, идут тройками на одном наруче. */
{
  const rose = ARMS.roses, fang = ARMS.fangs;
  for (const [k, h] of [['redSeax', 0], ['redSeaxL', 18]]) {
    const b = new Buf(58, 16); b.blit(WEAPON.twinsax.b, 0, -h);
    WEAPON[k] = { b, px: 7, py: 7, len: 49, hw: 3.5 };
    TRAIL[k] = TRAIL.twinsax; GRIP[k] = GRIP.twinsax;
  }
  Object.assign(rose, { look: 'redSeax', off: 'redSeaxL', reach: 49, hue: 'elblood',
    gear(L) { L.wk = .76; },
    hold: { ...rose.hold, idle: { ...TW_IDLE, wa: -20, oa: -68, bx: 15 }, run: { ...rose.hold.run, oa: 3 } } });
  Object.assign(fang, { reach: 40, hue: 'elvenom',
    gear(L) { L.wk = .55; },
    hold: { idle: { ...TW_IDLE, ln: 7, hy: 4, hdy: 1, ax: 7, ay: 11, wa: 7, bx: 13, by: 1, oa: -38, f1x: 9, f2x: -8 },
      run: { ax: -7, ay: 8, ab: 5, wa: 168, bx: 11, by: 6, oa: 1 }, block: { ...TW_BLOCK, hy: 4, ln: 4, wa: -55, oa: -119 } } });
  // Шаг достаёт ровно туда, где окажутся жала. Ближний коготь не проходит
  // сквозь руку противника, когда его принимают на скрещённые запястья.
  for (const m of Object.values(fang.mv)) {
    m.reach -= 11; m.gap -= 5;
    if (m.hits) for (const h of m.hits) if (h.reach) h.reach -= 11;
  }
  for (const [a, len] of [[rose, 36], [fang, 28]]) {
    a.mv.atk4.spin = a.look;
    VORTEX[a.look] = { ...VORTEX.duo, len, to: pose2(a.hold.idle) };
  }
  Object.assign(SFX, {
    redEdge(v, p, a) {
      a.n({ f: 420, f2: 3070, d: .17, a: .045, q: .8, v: .4 * v, pan: p });
      a.n({ f: 3300, f2: 170, d: .32, a: .016, q: 1.4, dl: .09, v: .28 * v, pan: p });
      a.o({ w: 'triangle', f: 156, f2: 68, d: .3, v: .29 * v, pan: p, echo: .26 });
    },
    silkCut(v, p, a) {
      for (let i = 0; i < 3; i++) {
        a.n({ f: 1350 + i * 240, f2: 5500, d: .077, dl: .022 * i, a: .008, q: 2, pan: p, v: .22 * v });
        a.o({ w: 'triangle', f: 1014 + i * 190, f2: 493, d: .062, dl: .022 * i, pan: p, v: .074 * v });
      }
    }
  });
  VARY.redEdge = .14; VARY.silkCut = .12;

  /* Не множим яд на вес попадания. Полной порции хватает ровно на пять
     неглубоких проколов живой цели. Масло и печать кузнеца ложатся сверх. */
  function bite(f) {
    const r = resistOf(f, 'venom');
    if (!(r > 0)) { elShrug(f, 'venom'); return; }
    const e = elOf(f, 'venom');
    if (e && !(e.on > 0) && e.t > 2.4) e.n = Math.max(0, e.n - (e.stings || 0) * .20001);
    if (e && (e.t > 2.4 || !e.n)) e.stings = 0;
    soakEl(f, 'venom', .20001 / r);
    const q = elOf(f, 'venom');
    if (!q) return;
    q.stings = q.on > 0 ? 0 : (q.stings || 0) + 1;
    const x = f.x - (Math.sign(f.x - P.x) || P.face) * f.r * .5, y = f.y - elMid(f);
    if (q.stings === 4) {
      FX.ring(x, y, 14, '#bfee6e', .22); snd('silkCut', f.x, .55);
    }
    for (let i = 0; i < 3; i++) part(x, y - 3 + i * 3, rnd(-24, 24), rnd(-40, 4), .3, ELC.venom[i + 2], { g: 170, glow: i === 1 });
  }
  fang.edge = bite;
  fang.caught = (o, parry) => {
    const f = o.src;
    if (!f || f.saga === 'surt' || !G.foes.includes(f) || !foeAlive(f) || o.it || o.dart || o.low || Math.abs(f.x - P.x) > f.r + 47 || !level(f.y, 47) || walled(P.x, f.x, P.y, f.y)) return;
    bite(f); snd('silkCut', P.x, parry ? 1 : .53);
    for (let i = -1; i <= 1; i++) slashAt(f.x - f.r * P.face * .56 + i * 3, f.y - elMid(f), -.98 * P.face, 8, .68, 'venom', { d: .16, f });
  };

  /* Пять выпадов поочерёдно с левой и правой. После последнего пряха
     отдёргивает лапы разом и возвращается на полшага назад. */
  const low = { ln: 6, hy: 8, hx: -1, tw: -.8, nod: 9, hdy: 3, ax: -9, ay: 11, wa: 123, bx: 11, by: 8, oa: -10, f1x: 12, f2x: -11, kn: 2 };
  const top = { ln: -1, hy: 1, hx: -3, tw: .7, nod: -8, ax: 9, ay: -7, ab: -6, wa: -132, bx: 7, by: -9, bb: -5, oa: -96, f1x: 9, f1y: -4, f2x: -11 };
  const slash = { ln: 15, hx: 8, hy: 5, tw: .75, hdx: 2, nod: 13, ax: 13, ay: 11, ab: 3, wa: 57, bx: 19, by: 10, bb: 2, oa: 45, f1x: 17, f2x: -12, f2p: -.5 };
  const right = { ln: 12, hx: 6, hy: 3, tw: 1, ax: 19, ay: 0, ab: 2, wa: -13, bx: -4, by: 11, bb: 6, oa: 75, f1x: 12, f2x: -11, nod: -6 };
  const left = { ln: 10, hx: 6, hy: 5, tw: -.9, ax: -2, ay: 12, ab: 5, wa: 72, bx: 19, by: 6, bb: 2, oa: 10, f1x: 9, f2x: -9, nod: 5 };
  const blood = { ln: 9, hx: -1, hy: 4, tw: -.3, ax: 13, ay: 6, ab: 4, wa: -56, bx: 17, by: 1, bb: 2, oa: -158, f1x: 9, f2x: -9, nod: 14 };
  twin({
    fangRight: [K2(0, fang.hold.idle), K2(.052, low, easeOut), K2(.125, right, whip), K2(.19, { ...right, wa: -31, ax: 15, ay: -5 }), K2(.41, fang.hold.idle)],
    fangLeft: [K2(0, right), K2(.04, { ...right, bx: -8, by: -8, oa: -97 }, easeOut), K2(.106, left, whipL), K2(.18, { ...left, oa: 36, by: 11 }), K2(.38, fang.hold.idle)],
    fangArt: [K2(0, fang.hold.idle), K2(.135, low), K2(.225, right, stab),
      K2(.332, left, stab), K2(.438, { ...right, wa: -2, ay: 5, f1x: 16 }, stab),
      K2(.551, { ...left, oa: -16, by: 0, f1x: 14 }, stab), K2(.675, top), K2(.767, slash, whip2),
      K2(.88, { ...slash, hy: 7, wa: 68, oa: 55 }), K2(1.03, { ...low, ax: 6, wa: 26, oa: -27 }), K2(1.19, fang.hold.idle)],
    rosePrice: [K2(0, rose.hold.idle), K2(.087, { ...blood, ax: 8, ay: 11, wa: -30, oa: -136 }),
      K2(.157, blood, stab), K2(.212, { ...blood, hy: 6, nod: 22, wa: -82, oa: -151 })],
    roseEnd: [K2(0, { ...right, ay: 4, wa: 4, oa: 184 }), K2(.08, { ...top, wa: -137, oa: 214 }),
      K2(.159, slash, whip2), K2(.28, { ...slash, nod: 6, hy: 6 }), K2(.53, rose.hold.idle)]
  });
  Object.assign(fang.mv.atk1, { anim: 'fangRight', cut: -39, st: 9, smear: { t0: .06, t1: .166 } });
  Object.assign(fang.mv.atk2, { anim: 'fangLeft', cut: 37, smear2: { t0: .044, t1: .15 } });
  const pricks = [.201, .312, .421, .53, .741];
  ARTS.fangs = {
    name: 'Пятый прокол', what: 'Четыре укола и удар обеими руками. Уцелевших точит яд.',
    st: 23, light: '#b7ea83', art: true, dur: 1.19, out: .966, next: 'atk1', firm: [.145, .67],
    dmg: 9, poise: 8, w: .9, cut: -20, reach: 48, el: fang.el,
    hits: pricks.map((t, i) => ({ from: t, to: t + .056, k: i === 4 ? 2.3 : 1, own: i !== 4, cut: [-39, 21, -17, -34, 52][i], w: i === 4 ? 1.7 : .83, vol: i === 4 ? 1 : .48 })),
    go(t, dt, dir, q) {
      if (t >= .122 && t < .76) P.vx = P.face * Math.min(t < .234 ? 380 : 104, roomTo(22) / dt);
      else if (t >= .88 && t < 1.01 && !nearPit(P.x - P.face * 13, 8) && Math.abs(floorY(P.x - P.face * 13, P.y - 7) - P.y) < 10) P.vx = -P.face * 132;
      else P.vx *= Math.exp(-19 * dt);
      for (const [i, at] of pricks.entries()) if (bladeCue(q, 'bite' + i, t, at - .024)) {
        const last = i === 4;
        snd('silkCut', P.x, last ? .99 : .56); kick(P.face * (last ? 4 : 1.6)); buzz(last ? 'hard' : 'tap');
        if (last) trail3(.144, 'venom', 2, .17, .45);
        for (let j = -1; j <= 1; j++) slashAt(P.x + P.face * (42 + j * 2), P.y - 24 + j * 4,
          this.hits[i].cut * RAD * P.face, last ? 24 : 15, last ? 1.38 : .78, 'venom', { d: .16 });
      }
    },
    pose(t) {
      const p = sample('fangArt', t);
      if (within(t, [[.15, .24], [.37, .46], [.7, .82]])) p.smear = bladeTrail('elvenom', .061);
      if (within(t, [[.26, .36], [.47, .57], [.7, .82]])) p.smear2 = bladeTrail('fangs', .061);
      return p;
    }
  };
  /* Цена взимается в миг, когда сакс пересекает ладонь. Отменённый
     до этого удар ничего не отнимает. Потерю не вернёшь ответным ударом. */
  const whirl = { ...VORTEX.redSeax, t0: .079, t1: .554, end: .94, from: sample('rosePrice', .212), len: 42, ry: 13 };
  ARTS.roses = {
    name: 'Алая жатва', what: 'Отдай каплю жизни. Разрежь круг вокруг себя и сведи клинки на враге.',
    art: true, light: '#ff6045', st: 27, dur: 1.296, out: 1.04, next: 'atk2', firm: [.153, .92], inv: [.317, .524],
    dmg: 17, poise: 11, reach: 63, w: 1.2, cut: 4, el: ['blood', .212],
    hits: [.393, .473, .551, .63, .735].flatMap((t, i) => [1, -1].map(side => ({
      from: t, to: t + .058, side, k: .61, cut: i % 2 ? -7 : 6, own: 1, vol: side < 0 ? .4 : .58, elk: .8
    }))).concat({ from: .902, to: .98, k: 1.55, w: 1.88, cut: 61, push: 112, elk: 1.7 }),
    go(t, dt, dir, q) {
      P.vx = within(t, [.29, .75]) ? P.face * Math.min(163, roomTo(24) / dt) : P.vx * Math.exp(-16 * dt);
      if (bladeCue(q, 'paid', t, .155)) {
        const cost = Math.min(Math.max(0, P.hp - 1), Math.max(1, rn(maxHp() * .05)));
        P.hp -= cost; P.chip = Math.max(P.hp, P.chip - cost);
        FX.gore(P.x + P.face * 14, P.y - 27, -P.face, C.blood, 9); snd('elBlood', P.x, .67); buzz('tap');
        P.jolt(-P.face, .45); G.redness = Math.max(G.redness, .18);
      }
      if (bladeCue(q, 'red', t, .308)) {
        trail3(.47, 'blood', 3, .18, .4); FX.dust(P.x, 10); snd('redEdge', P.x, .92);
      }
      if (bladeCue(q, 'back', t, .552)) { snd('redEdge', P.x, 1.08); buzz('hit'); }
      if (within(t, [.342, .77])) {
        const a = (t - .342) * 32, s = Math.sin(a), c = Math.cos(a);
        for (const z of [-1, 1]) {
          const x = P.x + c * 59 * z, y = P.y - 20 + z * s * 12;
          part(x, y, -s * z * 88, c * z * 29 - 24, .38, pick(ELC.blood.slice(1, 4)), { g: 219, wet: true, s: 2 });
        }
      }
      if (bladeCue(q, 'cross', t, .894)) {
        snd('redEdge', P.x, 1.22); shake(2.4); buzz('hard');
        for (const s of [-1, 1]) slashAt(P.x + P.face * 49, P.y - 24, s * .89, 39, 2.8, 'blood', { d: .28 });
      }
    },
    pose(t) {
      if (t < .212) return sample('rosePrice', t);
      if (t < .766) { const p = vortex(t - .212, whirl); if (p.ring) p.ring.c = 'elblood'; return p; }
      const p = sample('roseEnd', t - .766);
      if (within(t, [.846, .99])) { p.smear = bladeTrail('elblood'); p.smear2 = bladeTrail('redSeaxL'); }
      return p;
    }
  };
  ASMASK.roses = b => {
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2, at = (u, v) => [13 + Math.cos(a) * u - Math.sin(a) * v, 13 + Math.sin(a) * u + Math.cos(a) * v];
      b.poly([...at(5, 0), ...at(9, -4), ...at(11, -9), ...at(12, -2), ...at(9, 5), ...at(4, 8), ...at(1, 6)], 1);
    }
    b.poly([13, 6, 17, 14, 16, 17, 13, 19, 10, 17, 9, 14], 1); b.path([11, 14, 12, 16], 2);
  };
  ASMASK.fangs = b => {
    for (let i = 0; i < 3; i++) {
      const x = i * 6;
      b.poly([x, 21, x + 3, 10, x + 10, i === 1 ? 0 : 3, x + 5, 15, x + 2, 22], 1);
      b.path([x + 2, 16, x + 5, 10], 2);
    }
    b.poly([21, 12, 25, 20, 24, 24, 21, 26, 17, 23, 17, 20], 1); b.rect(19, 20, 1, 3, 2);
  };
}
