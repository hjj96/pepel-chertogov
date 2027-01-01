/* Рыцарь перекатился великану за спину. Тот поворачивается всем телом,
   башня переезжает за спиной с плеча на плечо и остаётся широкой, как всякий
   короб, — и всё это время петли обоих канатов держатся за её скобы.
   Место скоб берём из самого рисунка башни. */
G.roam = true; G.taken.jump = G.taken.parry = G.taken['guide-ford'] = 1;
await testPlace('ford', 1065);
const f = G.foes.find(v => v.saga === 'siege');
G.foes = [f]; G.god = false; G.inBoss = true; G.bossDead = false;
f.rouse(); testStep(96); drawFrame(1 / 60);
/* Со спины он чаще бьёт пяткой или льёт смолу. Здесь нужен именно разворот. */
const rear = DUEL.siege.rear; DUEL.siege.rear = () => null;
const line = northLine, image = g.drawImage, hooks = [];
let pins;
northLine = (u, v, x, y, c, w) => {
  if (c === '#bdac8a') hooks.push([x, y]);
  return line(u, v, x, y, c, w);
};
g.drawImage = function (pic, ...a) {
  const art = sagaLordArt.rig(f)?.fort;
  if (art && pic === art.fore) {
    const m = this.getTransform(), q = V.q, x = a[0] + art.ox, y = a[1] + art.oy + SIEGE_POST.pinY;
    pins = [-1, 1].map(d => [(m.a * (x + d * SIEGE_POST.pinX) + m.e) / q, (m.d * y + m.f) / q]).sort((u, v) => u[0] - v[0]);
  }
  return image.call(this, pic, ...a);
};
for (const face of [1, -1]) {
  I.clear(); duelClear(); hereAt(1100 - face * 38); P.face = face; P.st = maxSt(); P.hp = P.chip = maxHp();
  Object.assign(f, { x: 1100, face: -face, y: ground(1100), lift: 0, ropeT: 7.3, cd: 9, surge: 9, phase: face > 0 ? 1 : 2 });
  f.begin('move', 1); testStep(5);
  I.kr = face > 0; I.kl = face < 0; press('roll');
  let error = 0, slow = 0, near = 99, wide = 99, was = null, hop = 0;
  for (let i = 0; i < 100 && f.face !== face || i < 100 && f.state === 'turn'; i++) {
    testStep(); hooks.length = 0; pins = null; drawFrame(1 / 60); I.kl = I.kr = false;
    if (hooks.length !== 2 || !pins) throw Error('Потерян крюк');
    hooks.sort((u, v) => u[0] - v[0]);
    for (const [j, [u, v]] of hooks.entries()) error = Math.max(error, Math.hypot(u - pins[j][0], v - pins[j][1]));
    if (f.state === 'turn') {
      slow++; const at = f.towerMount.dx; near = Math.min(near, Math.abs(at)); wide = Math.min(wide, pins[1][0] - pins[0][0]);
      if (was !== null) hop = Math.max(hop, Math.abs(at - was)); was = at;
    }
    if (slow === 9) __save(cv, 'ford-turn-' + face);
  }
  check('великан повернулся всем телом · ' + face, f.face === face && slow > 28 && slow < 38);
  check('башня прошла за спиной · ' + face + ' · шаг ' + hop, near <= 3 && hop <= 6);
  check('короб не сжался · ' + face + ' · ' + wide.toFixed(1), Math.abs(wide - 2 * SIEGE_POST.pinX) < 1.2);
  check('петли на скобах башни в повороте · ' + face + ' · ' + error.toFixed(2), error < 1.3);
  I.clear(); testStep(20);
}
DUEL.siege.rear = rear; northLine = line; g.drawImage = image;
