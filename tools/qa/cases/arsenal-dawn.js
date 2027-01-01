await nightStart('title'); G.god = true; G.foes = [];
G.taken.jump = G.taken.parry = G.taken.art = 1;
check('три руны полны',P.might===1 && P.hp===maxHp() && P.st===maxSt());
check('ночь падения', G.fall && arm() === DAYBREAK && BAG.arm !== 'dawn');
check('обет', waitFor(() => P.state === 'move', 464));
function reset(hurt = false) {
  hereAt(G.fall ? 157 : 602); P.st = maxSt(); P.hp = P.chip = maxHp() - (hurt ? 20 : 0); P.might = 0;
  check('прошлые волны угасли', !DAWNS.length);
}
function strikeWave(k, heavy, full) {
  if (full) { I.press('heavy'); testStep(76); I.release('heavy'); }
  else press(heavy ? 'heavy' : 'light');
  check('выпущен свет', waitFor(() => DAWNS.length, 45));
  check('сила волны', DAWNS.length === 1 && Math.abs(DAWNS[0].k - k) < .02);
}
function art(hurt, name) {
  reset(hurt); P.might = .5;
  I.press('block'); testStep(18); press('heavy'); I.release('block');
  check('Первая заря', waitFor(() => P.art?.a === ARTS.dawn, 23));
  const waves = new Set();
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j < 6; j++) { testStep(); DAWNS.forEach(q => waves.add(q)); }
    if (name) stillShot('arsenal-' + name + '-' + i);
  }
  check('волны приёма ' + name, waves.size === (hurt ? 1 : 2)); testStep(93);
}
reset(); strikeWave(.35); testStep(8); stillShot('arsenal-vow'); testStep(99);
reset(true); press('light'); testStep(17); check('раненый простой удар', !DAWNS.length); testStep(56);
reset(true); strikeWave(.86, true); testStep(90); art(false, 'dawn');
await testPlace('road', 602); G.foes = [];
BAG.arms.push('dawn', 'moon'); BAG.arm = 'dawn'; refit();
reset(); strikeWave(.35); testStep(86);
reset(true); press('heavy'); testStep(34); check('раненый собрал меч', !DAWNS.length); testStep(73);
art(true, 'sunrise');
BAG.worn = ['crown']; refit();
reset(); strikeWave(1.28, true, true); testStep(84);
reset(true); strikeWave(.5, true, true); testStep(88);
BAG.arm = 'moon'; refit();
reset(true); strikeWave(.5, true, true); check('волна Мани и корона', G.fx.some(q => q.frostWave));
testStep(113); BAG.arm = 'dawn'; G.taken['edge-dawn'] = 3; G.taken['oath-dawn'] = 'ice'; refit();
const f = new Berserk(799, { hpMax: 480, sight: 1, poiseMax: 900, staMax: 999, res: { ice: 1 } });
f.update = () => {}; f.aware = true; f.face = -1; G.foes = [f];
reset(); const scale = power(), hp = f.hp; strikeWave(.35);
check('заточка', scale > 1.22 && DAWNS[0].cast.scale === scale);
BAG.arm = 'sword'; refit(); testStep(70);
check('память света', hp - f.hp === rn(46 * .35 * scale) && elOf(f, 'ice')?.at > 0);
BAG.arm = 'dawn'; refit(); reset(); f.el = null;
WALLS.push({ x0: 634, x1: 642, h0: -60, h1: 118 });
press('light'); testStep(27); check('стена у самой гарды', !DAWNS.length && !f.el);
WALLS.pop();
