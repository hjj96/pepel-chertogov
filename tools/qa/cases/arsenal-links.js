await testPlace('road', 623); G.foes = []; G.taken.art = G.taken.parry = G.taken.jump = 1;
const ids = Object.keys(NORTH_TOOLS);
BAG.arms.push(...ids); BAG.gear.shield.push('crossbow');
const reset = () => {
  I.clear(); hereAt(623); P.st = maxSt(); P.hp = P.chip = maxHp(); P.might = 0;
  P.guarded = P.rollT = P.ranT = 99; P.burn = 0; G.stop = G.slow = 0;
};
for (const id of ids) {
  BAG.arm = id; BAG.on.shield = 'round'; refit(); reset();
  const a = arm(), f = new Berserk(657, { hpMax: 490, sight: 1, poiseMax: 900, staMax: 999 });
  f.update = () => {}; f.aware = true; f.face = -1;
  check(id + ' щит', !!P.L.shield === !a.off);
  for (const [k, move] of Object.entries({ ...a.mv, art: ARTS[id] })) {
    for (const h of move.hits || [move]) {
      const d = h.side || 1; f.x = P.x + d * Math.min(37, h.reach || move.reach);
      const wall = { x0: P.x + d * 17, x1: P.x + d * 17 + 3, h0: -60, h1: 135 };
      if (!slotHit(P, move, h, f)) throw Error(id + ' промах ' + k);
      WALLS.push(wall);
      if (slotHit(P, move, h, f) || Math.abs(bladeLimit(P.x, P.y, f.x) - P.x) > 17) throw Error(id + ' сквозь стену ' + k);
      WALLS.pop();
    }
  }
  f.x = 686; G.foes = [f]; WALLS.push({ x0: 663, x1: 665, h0: -60, h1: 135 });
  press('heavy'); testStep(87); check('нет урона за стеной ' + id, f.hp === f.hpMax && !f.el);
  WALLS.pop(); G.foes = []; reset();
  press('light'); check('начало ' + id, waitFor(() => P.state === 'atk1', 17));
  waitFor(() => P.t > ATK.atk1.chain - .045, 54); press('heavy');
  check('в сильный ' + id, waitFor(() => P.state === 'smash', 66));
  waitFor(() => P.t > ATK.smash.chain - .038, 63); P.might = .5;
  I.press('block'); press('heavy'); I.release('block');
  check('из сильного в приём ' + id, waitFor(() => P.art, 19));
  const next = P.art.a.next; waitFor(() => !P.art || P.t >= (P.art.out ?? P.art.a.out), 188);
  press('light'); check('из приёма в серию ' + id, waitFor(() => P.state === next, 21));
  testStep(117); reset();
  I.press('jump'); testStep(14); I.release('jump'); press('heavy');
  if (a.ranged) check('с высоты вылетает заклинание ' + id, waitFor(() => P.state === 'airCast' && G.fx.some(q=>q.cast?.arm===id), 24));
  else check('с высоты ' + id, waitFor(() => P.state === 'plunge' && P.did, 65));
  testStep(77);
  BAG.on.shield = 'crossbow'; refit(); reset(); Object.assign(XB, { n: 3, t: 9, pend: null, want: 0 });
  const held = !a.off && !a.sling && !a.back; check('левая рука ' + id, gunOn() === held);
  I.press('block'); testStep(14);
  check('выстрел или защита ' + id, held ? XB.n === 2 : XB.n === 3 && ['ward', 'block'].includes(P.state));
  stillShot('arsenal-offhand-' + id);
  P.might = .5; press('heavy'); I.release('block');
  check('приём с самострелом ' + id, waitFor(() => P.art, 33)); testStep(193);
}
