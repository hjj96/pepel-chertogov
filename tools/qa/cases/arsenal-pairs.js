G.taken.jump = G.taken.parry = G.taken.art = 1;
await testPlace('road', 843); G.foes = [];
function equip(k) {
  BAG.on.shield = 'crossbow'; BAG.arms.push(k); BAG.arm = k; refit();
  P.st = maxSt(); P.might = .5;
  check('по клинку в руке', !gunOn() && !P.L.shield && P.L.off && P.L.weapon);
}
function enemy(dx = 39) {
  const f = new Berserk(P.x + dx, { hpMax: 620, sight: 1, poiseMax: 900, staMax: 999, res: { venom: .36, blood: 1 } });
  f.update = () => {}; f.aware = true; f.face = -1; G.foes.push(f);
  return f;
}
function art() {
  pSet('move'); G.stop = 0; P.might = .5; P.st = maxSt(); I.press('block'); testStep(18); press('heavy'); I.release('block');
  check('приём ' + artNow().name, waitFor(() => P.art, 25));
}
function shots(n, k) {
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < 5; j++) { testStep(); if (!(j % 2)) drawFrame(.03); }
    testShot('arsenal-' + k + '-' + i);
  }
}
equip('fangs');
const f = enemy(31);
for (let i = 1; i <= 5; i++) {
  const old = f.hp;
  press('light'); check('попал ' + i, waitFor(() => f.hp < old, 60));
  check('яд ' + i + '/5', i < 5 ? !elOn(f, 'venom') && Math.abs(elOf(f, 'venom').n - i / 5) < .001 : elOn(f, 'venom') > 0);
  if (i < 5) { testStep(15); waitFor(() => P.t > ATK[P.state]?.chain - .01, 35); }
}
testStep(90); check('яд точит', f.hp < f.hpMax - 70);
G.foes = []; hereAt(843);
const target = enemy(51); art(); shots(16, 'fang');
check('пять ударов приёмом', elOn(target, 'venom') > 0);
testStep(66); G.foes = []; hereAt(843);
const j = enemy(30); G.god = false; P.inv = 0; pSet('block');
check('щит заменён жвалами', strikePlayer({ src: j, x: j.x, dmg: 23, stam: 10, push: 40 }) === 'block' && elOf(j, 'venom').stings === 1);
testStep(185); pSet('block'); P.st = 40;
strikePlayer({ src: j, x: j.x, dmg: 15, stam: 5, push: 14 });
check('старая серия сброшена', elOf(j, 'venom').stings === 1 && elOf(j, 'venom').n < .21);
j.el = null; j.saga = 'surt'; arm().caught({ src: j }, true);
check('жвала не отравили огненный доспех', !j.el);
G.god = true; G.foes = []; hereAt(843); equip('roses');
check('саксы разделены', WEAPON[P.L.off].b.h === 16 && WEAPON[P.L.weapon].b.h === 16 && P.L.off !== P.L.weapon);
const a = enemy(), b = enemy(-44);
P.hp = P.chip = maxHp(); art(); shots(17, 'rose');
check('заплачено единожды', P.hp === maxHp() - rn(maxHp() * .05) && P.chip === P.hp);
check('оба в крови', a.hp < a.hpMax - 80 && b.hp < b.hpMax);
G.foes = []; P.hp = P.chip = 2; art(); testStep(110);
check('не добивает хозяина', P.hp === 1 && P.chip === P.hp);
