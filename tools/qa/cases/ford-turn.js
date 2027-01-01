/* Как только рыцарь перекатился под плечо великана, башня уже
   на другой стороне. Берём концы крюков из текущего кадра. */
G.roam = true; G.taken.jump = G.taken.parry = G.taken['guide-ford'] = 1;
await testPlace('ford', 1065);
const f = G.foes.find(v => v.saga === 'siege');
G.foes = [f]; G.god = false; G.inBoss = true; G.bossDead = false;
f.rouse(); testStep(96);
const line = northLine, hooks = [];
northLine = (u, v, x, y, c, w) => {
  if (c === '#bdac8a') hooks.push([x, y]);
  return line(u, v, x, y, c, w);
};
for (const face of [1, -1]) {
  I.clear(); hereAt(1100 - face * 38); P.face = face; P.st = maxSt(); P.hp = P.chip = maxHp();
  Object.assign(f, { x: 1100, face: -face, y: ground(1100), lift: 0, ropeT: 7.6, cd: .89, phase: face > 0 ? 1 : 2 });
  f.begin('move', 1); testStep(5);
  I.kr = face > 0; I.kl = face < 0; press('roll');
  let error = 0, turn = false;
  for (let i = 0; i < 20; i++) {
    testStep(); hooks.length = 0; drawFrame(1 / 60);
    const x = farX(f.x - V.ex) + f.towerMount.dx, y = farY(f.y + V.gy + V.eh) + f.towerMount.dy + 10;
    if (hooks.length !== 2) throw Error('Потерян крюк');
    for (const [j, [u, v]] of hooks.entries()) error = Math.max(error, Math.hypot(u - x - (j ? 23 : -23), v - y));
    if (!turn && f.face === face) { turn = true; __save(cv, 'ford-turn-' + face); }
  }
  check('петли на скобах башни в повороте · ' + face, turn && error < .8);
  I.clear(); testStep(56);
}
