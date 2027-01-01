G.taken.jump = G.taken.parry = 1;
await testPlace('forge', 640);
G.foes = []; G.god = false; BAG.arms.push('winter'); BAG.arm = 'winter'; refit();
for (const face of [1, -1]) {
  hereAt(640); P.face = face; P.st = maxSt();
  I.press('heavy');
  for (let i = 0; i < 58; i++) { testStep(); heroPose(); }
  northR().legendT = 0;
  testShot('grip-frost-' + (face > 0 ? 'right' : 'left'));
  const spark = lights.find(l => l.color === '#8bdafa'), flash = G.lamps.find(l => l.c === '#a8efff');
  const atTip = l => l && P.tip && Math.hypot(l.x - P.wx(P.tip[0]), l.y - P.wy(P.tip[1])) < 2;
  check('вспышка и иней на поднятом клыке ' + face, P.state === 'charge' && atTip(spark) && atTip(flash));
  I.release('heavy'); testStep(87);
}
