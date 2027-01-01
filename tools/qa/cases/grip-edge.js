G.taken.jump = G.taken.parry = G.taken.art = G.taken['guide-ring'] = 1;
await testPlace('ring', 417);
G.foes = []; G.god = false;
for (const [id, move, at] of [['winter', 'atk1', .17], ['anchor', 'atk1', .245], ['spine', 'smash', .131],
                               ['bolt', 'art', .73], ['kingsword', 'atk2', .16]]) {
  BAG.arms.push(id); BAG.arm = id; refit(); hereAt(417);
  P.st = maxSt(); P.hp = maxHp(); P.might = 1;
  const tick = () => { testStep(); heroPose(); };
  for (let i = 0; i < 10; i++) tick();
  if (move === 'art') {
    I.press('block'); for (let j = 0; j < 17; j++) tick();
    press('heavy'); I.release('block');
  } else {
    press(move === 'smash' ? 'heavy' : 'light');
    if (move === 'atk2') { for (let i = 0; i < 38 && P.t < ATK.atk1.chain; i++) tick(); press('light'); }
  }
  for (let i = 0; i < 75 && (P.state !== move || P.t < at); i++) tick();
  northR().legendT = 0;
  testShot('grip-edge-' + id);
  const b = P.buf, edge = b.d.some((c, i) => c && (i % b.w === 0 || i % b.w === b.w - 1));
  check('остриё внутри холста · ' + id, P.state === move && P.t >= at && !edge && P.tip && P.tip[0] >= 2 && P.tip[0] <= P.buf.w - 3);
  testStep(110);
}
