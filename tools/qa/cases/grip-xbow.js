G.taken.jump = G.taken.parry = G.taken['guide-ring'] = G.seen.crossbow = 1;
await testPlace('ring', 417);
G.god = false; G.foes = [];
BAG.arms.push('kingsword'); BAG.arm = 'kingsword'; BAG.gear.shield.push('crossbow'); BAG.on.shield = 'crossbow'; refit();
const raw = spin; let spinView;
spin = (buf, src, x, y, px, py, angle, scale, ...args) => {
  if (buf === P.buf && px === 10 && py === 16) spinView = [P.wx(x), P.wy(y), angle];
  return raw(buf, src, x, y, px, py, angle, scale, ...args);
};
const tick = () => { testStep(); heroPose(); };
for (const [face, h] of [[1, 75], [-1, 36], [1, 0]]) {
  G.foes = []; hereAt(417); P.face = face; P.st = maxSt(); P.hp = maxHp();
  const f = new Berserk(417 + face * 82, { hpMax: 620, sight: 1, poiseMax: 990, staMax: 990 });
  f.update = () => {}; f.aware = true; f.face = -face; f.y = P.y - h; G.foes = [f];
  for (let i = 0; i < 8; i++) tick();
  I.press('block'); for (let i = 0; i < 9 && !XB.fly.length; i++) tick(); I.release('block');
  const dart = XB.fly[0], p = xbFlight(dart);
  const [x, y, a] = spinView, c = Math.cos(a), s = Math.sin(a);
  const u = (p.x - x) * face - 7 * Math.cos(dart.a), v = p.y - y - 7 * Math.sin(dart.a);
  check('вылет из жёлоба · высота ' + h, Math.abs(u * c + v * s - 14) < 1 && Math.abs(v * c - u * s + 5) < 1);
  testShot('grip-xbow-' + h);
  let prev = p, forward = true;
  for (let i = 0; i < 4; i++) {
    tick(); const q = xbFlight(dart);
    if ((q.x - prev.x) * face < 0) forward = false;
    prev = q;
  }
  check('без отскока · ' + h, forward && prev === dart);
  check('попадание · ' + h, waitFor(() => f.hp < f.hpMax, 18) && f.hpMax - f.hp === 9);
  testStep(56);
}
