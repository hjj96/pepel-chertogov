/* Ладонь и керамика в полёте. Тарелки уходят одна за другой: стопка в руке
   тает, и каждая вылетает оттуда, где лежала. Считаем настоящие изображения
   тарелок. Во второй половине последняя катится ребром по полу. */
G.taken.jump = G.taken.parry = 1;
await testPlace('burrow', 3141, 'move', -LARDER.C);
const s = northR(), f = G.foes.find(v => v.saga === 'cook');
use('туман'); check('Вошли на кухню', waitFor(() => G.inBoss && f.state === 'move', 350));
G.foes = [f]; G.god = true;
const plate = larderPlate(3).cv, draw = g.drawImage;
let stack = [];
g.drawImage = function (c, x, y) {
  if (c === plate) {
    const m = g.getTransform();
    stack.push([(m.a * (x + 16) + m.c * (y + 16) + m.e) / V.q + V.ex,
      (m.b * (x + 16) + m.d * (y + 16) + m.f) / V.q - V.eh - V.gy]);
  }
  return draw.apply(this, arguments);
};
for (const [x, face, gap, phase] of [[3380, 1, 142, 1], [3418, -1, 121, 2], [3280, 1, 149, 2],
  [ARENA.x0 + 152, -1, 132, 1], [ARENA.x1 - 152, 1, 132, 2]]) {
  duelClear(); s.dishes.length = 0; f.begin('recover', 12); hereAt(x + face * gap, LARDER.C);
  P.hp = P.chip = maxHp(); P.inv = 0; G.slow = G.stop = 0;
  Object.assign(f, { x, y: -LARDER.C, face, phase, targetX: P.x, tasted: true, cd: 9 });
  f.begin('move', 1); duelGo(f, 'shot'); f.surge = 9;
  const n = phase > 1 ? 4 : 3, seen = new Set(), jumps = [];
  check('подняла тарелки · ' + x, waitFor(() => f.state === 'attack', 112) && !f.struck);
  let held = [];
  for (let i = 0; i < 130 && f.action === 'shot' && f.state === 'attack' && seen.size < 3; i++) {
    stack = []; drawFrame(1 / 60); held = stack.slice(0, f.plates);
    if (!seen.size && !jumps.length && i === 1) check('в ладони вся стопка · ' + x, held.length === n && held.every(([, v], j) => !j || v + 2 < held[j - 1][1]));
    testStep(1);
    for (const q of s.dishes) if (!seen.has(q)) {
      seen.add(q); const [u, v] = held.at(-1); jumps.push(Math.hypot(q.from - u, q.top - v));
      check('тарелок в руке стало меньше · ' + x, f.plates === n - seen.size);
      check('цель внутри кухни', q.goal >= ARENA.x0 + 11 && q.goal <= ARENA.x1 - 11);
    }
  }
  check('три броска · ' + x, seen.size === 3);
  check('тарелка вылетает из ладони · ' + x + ' · ' + jumps.map(v => v.toFixed(1)), Math.max(...jumps) < 5);
  const wheel = waitFor(() => s.things.some(q => q.tag === 'wheel'), 60);
  check(phase > 1 ? 'последняя катится по полу' : 'в первой половине по полу ничего не катится', wheel === (phase > 1));
  testShot('plates-' + x);
}
