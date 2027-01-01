G.taken.jump = G.taken.parry = G.taken.art = G.taken['guide-ring'] = G.seen.bolt = 1;
await testPlace('ring', 417);
G.foes = []; G.god = false; BAG.arms.push('bolt'); BAG.arm = 'bolt'; refit();
const tick = () => { testStep(); heroPose(); };
for (const face of [1, -1]) {
  hereAt(417); P.face = face; P.st = maxSt(); P.hp = maxHp(); P.might = 1;
  I.press('heavy'); for (let i = 0; i < 43; i++) tick(); I.release('heavy');
  for (let i = 0; i < 18 && !BOLT.s; i++) tick();
  const p = boltInWorld(BOLT);
  const x = P.wx(P.hand[0]) + face * Math.cos(p.a) * BOLTLEN, y = P.wy(P.hand[1]) + Math.sin(p.a) * BOLTLEN;
  check('копьё с ладони · ' + face, BOLT.s === 'fly' && Math.hypot(p.x - x, p.y - y) < 4);
  testShot('grip-cast-' + face);
  let u = p.x, forward = true;
  for (let i = 0; i < 8; i++) {
    tick(); const v = boltInWorld(BOLT).x; if ((v - u) * face <= 0) forward = false; u = v;
  }
  check('без отскока · ' + face, forward && u === BOLT.x);
  testStep(48); press('light'); testStep(65);
  check('вернулось', !BOLT.s);
  hereAt(417); P.face = face; P.st = maxSt(); P.might = 1;
  I.press('block'); testStep(17); press('heavy'); I.release('block');
  for (let i = 0; i < 70 && P.art?.n !== 3; i++) tick();
  for (let i = 0; i < 4; i++) tick();
  northR().legendT = 0; testShot('grip-thunder-' + face);
  const r = G.rings.find(q => q.c === '#fff6cc' && q.r === 30);
  check('Зов грома начинается у острия · ' + face, r && Math.hypot(P.wx(P.tip[0]) - r.x, P.wy(P.tip[1]) - r.y) < 1);
  testStep(80);
}

const f = new Berserk(467, { hpMax: 620, sight: 1, poiseMax: 990, staMax: 990 });
f.update = () => {}; f.aware = true; f.face = -1; G.foes = [f];
hereAt(417); P.st = maxSt(); I.press('heavy'); testStep(43); I.release('heavy');
check('в упор остриё не проходит сквозь врага', waitFor(() => BOLT.s === 'fly', 16) && boltInWorld(BOLT).x <= f.x);
check('копьё остаётся в цели', waitFor(() => BOLT.f === f, 8) && f.hp < f.hpMax);
