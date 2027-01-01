/* Выстрел прерывает прыжок в момент перехода во вторую фазу.
   В кадре попадания Полудница ещё над землёй, за ней снижаются копии. */
G.taken.jump = G.taken.parry = G.taken['guide-harvest'] = 1;
await testPlace('harvest', 6115);
const f = G.foes.find(v => v.saga === 'noon');
G.foes = [f]; G.inBoss = true; G.god = false; G.bossDead = false;
f.rouse(); BAG.gear.shield.push('crossbow'); BAG.on.shield = 'crossbow'; refit();
testStep(96);
for (const face of [-1, 1]) {
  hereAt(6115); P.face = face; P.hp = P.chip = maxHp();
  f.begin('move', 1); northR().dark = 0;
  Object.assign(f, { x: P.x + face * 112, y: P.y, face: -face, beat: 4, hp: f.hpMax / 2 + 4, phase: 1, copies: [] });
  f.pick();
  check('прыжок · ' + face, waitFor(() => f.state === 'attack' && f.action === 'leap', 80));
  press('block');
  check('болт прервал прыжок · ' + face, waitFor(() => f.phase === 2, 15) && f.lift < -32 && f.hp === f.hpMax / 2 - 5);
  testShot('landing-hit-' + face);
  check('копии держат высоту · ' + face, f.copies.every(a => Math.abs(a.y - ground(a.x) - f.lift) < .01));
  let onArc = true;
  for (let i = 0; i < 13; i++) {
    const y = f.y; testStep();
    if (f.y < y || f.y > y + 16 || Math.abs(f.y - f.lift - ground(f.x)) > .01) onArc = false;
    if (i === 3) testShot('landing-drop-' + face);
  }
  check('касание земли без скачка · ' + face, onArc && f.y === ground(f.x) && !f.lift && P.hp === maxHp());
  testShot('landing-rye-' + face);
  testStep(68);
}
