/* Оба броска Тюремщика. Кандалы должны держаться у пояса даже
   на нижней точке переката, когда пояс проходит совсем рядом с полом. */
G.taken.jump = G.taken.parry = G.taken['guide-prison'] = 1;
await testPlace('prison', 2120, 'move', -GAOL.D);
const f = G.foes.find(v => v.saga === 'jailer'), s = northR();
G.foes = [f]; G.god = false; G.inBoss = true; G.bossDead = false;
f.rouse(); testStep(96);
const trail = P.trailOut;
let waist;
P.trailOut = function(m) { waist = m.bone.body[1]; return trail.call(this, m); };
for (const face of [1, -1]) {
  I.clear(); hereAt(2218 - face * 77.5, GAOL.D);
  P.face = face; P.st = maxSt(); P.hp = P.chip = maxHp(); P.inv = 0;
  Object.assign(f, { x: 2218 + face * 77.5, face: -face, beat: face > 0 ? 0 : 3, y: P.y, lift: 0, phase: face > 0 ? 1 : 2 });
  f.begin('move', 1); duelGo(f, face > 0 ? 'shackle' : 'cast');
  check('замах · ' + face, waitFor(() => f.state === 'attack' && f.anim > .22, 100));
  testShot('gaol-cast-' + face);
  check('захват · ' + face, waitFor(() => s.rope === f && s.snare > 2, 65) && P.hp < maxHp());
  testShot('gaol-catch-' + face);
  check('можно вырваться', waitFor(() => s.snare < 1.92 && P.state === 'move', 50));
  I.kl = face < 0; I.kr = face > 0; press('roll');
  let error = 0,low = false;
  for (let i = 0; i < 20; i++) {
    testStep(); heroPose();
    const q = ironsBelt(f);
    error = Math.max(error, Math.hypot(q.x - P.wx(waist[0]), q.y - P.wy(waist[1])));
    if (q.y > P.y - 7 && !low) { low = true; testShot('gaol-roll-' + face); }
  }
  check('скоба на поясе · ' + face, low && error < 1.6 && P.state === 'roll' && s.rope === f);
  I.clear(); check('цепь соскочила', waitFor(() => !s.rope, 116));
}
