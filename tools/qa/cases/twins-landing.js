/* Выстрел из самострела ровно в прыжке. В момент потери стойки
   и гибели близнец продолжает спуск, обмен местами живёт отдельно. */
G.taken.jump = G.taken.parry = G.taken['guide-twins'] = 1;
await testPlace('twins', 486); G.god = false;
const s = northR(), sol = G.foes.find(v => v.saga === 'sol'), mani = G.foes.find(v => v.saga === 'mani');
use('туман'); check('оба во дворе', waitFor(() => G.inBoss && sol.state === 'move' && mani.state === 'move', 415)); testStep();
BAG.gear.shield.push('crossbow'); BAG.on.shield = 'crossbow'; refit();
for (const [f, face, lethal] of [[sol, 1, false], [mani, -1, false], [sol, 1, true]]) {
  const x = LAND.axis - 158 * face, id = f.saga + (lethal ? '-fall' : '-hit'), key = f === sol ? 'zenith' : 'drop';
  Object.assign(s, { day: 0, turn: 0, turnT: 0, readyTurn: 0, skyfire: [], bolts: [], things: [] });
  Object.assign(s.duo, { rest: 99, at: 999, left: 9, want: null, cue: null });
  for (const v of [sol, mani]) {
    v.begin(v === f ? 'move' : 'recover', 20); v.x = v === f ? x : LAND.axis + face * 126; v.y = ground(v.x);
  }
  hereAt(x + face * 78); P.face = -face; P.hp = P.chip = maxHp(); P.inv = 0;
  Object.assign(f, { poise: 3, phase: 1, hp: lethal ? 1 : f.hpMax });
  duelGo(f, key);
  check('прыжок · ' + id, waitFor(() => f.state === 'attack' && f.action === key && f.lift < -24, 80));
  press('block');
  check('болт над полом · ' + id, waitFor(() => f.state === (lethal ? 'die' : 'kneel'), 18)
    && f.fly && f.lift < -18 && (lethal ? f.hp === 0 : f.hp < f.hpMax));
  testShot('twins-air-' + id);
  let onArc = true;
  for (let i = 0; i < 32; i++) {
    const y = f.y; testStep();
    if (f.y < y || f.y > y + 15 || Math.abs(f.y - f.lift - ground(f.x)) > .01) onArc = false;
  }
  check('ровно опустился · ' + id, onArc && !f.fly && f.y === ground(f.x) && !f.lift && P.hp === maxHp());
  testShot('twins-down-' + id);
  if (lethal) check('Мани унаследовал огонь', mani.phase === 2 && mani.inherits === 'sol');
  testStep(25);
}
