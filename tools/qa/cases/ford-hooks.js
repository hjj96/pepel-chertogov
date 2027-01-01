/* Крюк воткнулся в скобу ровно в тот такт, когда великан
   развернулся. Позднее рыцарь взламывает её с настила. */
G.roam = true; G.taken.jump = G.taken.parry = G.taken['guide-ford'] = 1;
await testPlace('ford', 1065);
const f = G.foes.find(v => v.saga === 'siege'), sparks = FX.sparks;
G.foes = [f]; G.god = false; G.inBoss = true; G.bossDead = false;
f.rouse(); testStep(96);
let burst;
FX.sparks = function (x, y, d, n) {
  const start = G.parts.length;
  sparks.apply(this, arguments);
  if (n === 6 || n === 9) burst = G.parts.slice(start);
};
for (const face of [-1, 1]) for (const lashes of [0, 1]) {
  I.clear(); hereAt(1100 + face * 96); P.st = maxSt(); P.hp = P.chip = maxHp();
  duelClear();
  Object.assign(f, { x: 1100, face, y: ground(1100), lift: 0, ropeT: 6.62 + lashes * .35,
    cd: 9, surge: 9, phase: 1, lashes, haul: null, towerFall: 0, crewGone: false, burning: false, burn: 0, hp: f.hpMax });
  f.begin('move', 1); testStep(); drawFrame(1 / 60); burst = null;
  /* Пока он поворачивается всем телом, башня уже себя самой: k — на сколько. */
  const near = (n, d) => {
    drawFrame(1 / 60);
    const m = f.towerMount, x = f.x + m.dx + d * 23 * m.k, y = f.y + m.dy + 10;
    return burst?.length === n && burst.every(p => Math.hypot(p.x0 - x, p.y0 - y) < .1);
  };
  f.face = -face; f.begin('turn', DUEL.siege.slow); f.turned = false; f.t = f.dur / 2 - 1 / 120;
  f.ropeT = 6.681 + lashes * .35; drawFrame(1 / 60); testStep();
  check('крюк · ' + face + '/' + lashes, f.face === face && near(6, lashes ? 1 : -1));
  __save(cv, 'ford-contact-' + face + '-' + lashes);
  f.begin('hurt', 1); f.ropeT = 10; f.towerFall = .989; testStep(); hereAt(f.stair.x, 66); P.face = face;
  testStep(8); burst = null; press('light');
  check('сорвана скоба · ' + face + '/' + lashes,
    waitFor(() => f.towerCut, 32) && f.lashes === lashes + 1 && near(9, face * (lashes ? -1 : 1)));
  __save(cv, 'ford-loose-' + face + '-' + lashes);
  f.unseatTower(); f.ropeT = f.towerFall = 0; f.haul = null; f.begin('recover', 1.8); testStep(65);
}
