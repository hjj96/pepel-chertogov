/* Ладонь и керамика в полёте. Вдоль каждой стены помещаются две
   траектории, посередине — три. Считаем реальные изображения тарелок. */
G.taken.jump = G.taken.parry = 1;
await testPlace('burrow', 3141, 'move', -LARDER.C);
const s = northR(), f = G.foes.find(v => v.saga === 'cook');
use('туман'); check('Вошли на кухню', waitFor(() => G.inBoss && f.state === 'move', 350));
G.foes = [f]; G.god = false;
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
for (const [x, face, gap, count] of [[3380, 1, 142, 1], [3418, -1, 121, 3], [3280, 1, 149, 3],
  [ARENA.x0 + 152, -1, 132, 2], [ARENA.x1 - 152, 1, 132, 2]]) {
  f.begin('recover', 12); hereAt(x + face * gap, LARDER.C);
  P.hp = P.chip = maxHp(); P.inv = 0;
  Object.assign(f, { x, y: -LARDER.C, face, action: 'shot', phase: count === 1 ? 1 : 2,
    targetX: P.x, tasted: true });
  f.begin('wind', .78);
  check('подняла тарелки', waitFor(() => f.state === 'attack' && f.anim > .285, 112) && !f.hit);
  stack = []; testShot('plates-held-' + x);
  const held = stack;
  check('бросок', waitFor(() => f.hit, 4));
  stack = []; testShot('plates-away-' + x);
  check('число тарелок · ' + x, held.length === count && stack.length === count && s.dishes.length === count);
  for (const [i, [u, v]] of held.entries()) {
    const q = s.dishes[i], [a, b] = stack[i];
    check('край тарелки в момент выпуска · ' + i,
      Math.hypot(u - a + q.x - q.from, v - b + q.y - q.top) < 2 && (!i || v + 3 < held[i - 1][1]));
  }
  testStep(110);
}
