/* В портретном окне виден весь полёт. Следим за обоими концами
   древка, в том числе в верхней точке почти вертикальной дуги. */
for (let i = 0; i < 5; i++) G.taken['mask' + i] = 1;
G.taken.jump = G.taken.parry = G.taken['guide-pass'] = 1;
await testPlace('pass', 6213);
const s = northR(), f = G.foes.find(v => v.saga === 'skadi');
use('туман'); check('угодья', waitFor(() => G.inBoss && f.state === 'move', 390));
G.god = false;
const id = x => x, line = northLine, shafts = [];
northLine = function (x, y, a, b, c) {
  if (c === '#1c2433') shafts.push([x, y, lerp(x, a, 25 / 27), lerp(y, b, 25 / 27)]);
  line.apply(this, arguments);
};
for (const face of [-1, 1]) {
  const phase = face < 0 ? 1 : 2;
  hereAt(6550 + 102 * face); P.hp = P.chip = maxHp(); P.inv = 0;
  duelClear(); s.marks = []; s.bolts = []; Object.assign(f, { x: 6550, y: ground(6550), phase, cd: 9, surge: 9, melt: 0, prowl: null });
  f.begin('move', 1); duelGo(f, 'cast'); f.surge = 9; f.wait = f.wait0 = 0;
  check('град · ' + phase, waitFor(() => s.marks.some(m => m.hail), 145));
  const rain = s.marks.filter(m => m.hail);
  check('число стрел', rain.length === 3 + phase);
  for (const m of rain) {
    let prev, longest = 0;
    for (let i = 0; i <= 90; i++) {
      shafts.length = 0;
      huntHail({ ...m, t: Math.min(i / 60, m.delay) }, id, id);
      if (shafts.length !== 1) throw Error('Стрела исчезла или раздвоилась на кадре ' + i);
      const q = shafts[0];
      if (!prev) check('с острия лука', Math.hypot(q[2] - m.rx, q[3] - m.ry) < .1);
      else for (const j of [0, 2]) longest = Math.max(longest, Math.hypot(q[j] - prev[j], q[j + 1] - prev[j + 1]));
      prev = q;
    }
    check('оперение не скачет на развороте', longest < 17);
    check('наконечник вошёл в лёд по метке', Math.hypot(prev[2] - m.x, prev[3] - m.y) < .1);
  }
  for (const t of [.35, .45, .52, .73]) {
    waitFor(() => rain[0].t >= t, 30); testShot('pass-rain-' + phase + '-' + rn(t * 100));
  }
  check('все стрелы достигли земли', waitFor(() => rain.every(m => m.done), 70));
  if (phase === 2) check('средняя стрела задела рыцаря', P.hp < maxHp());
  testStep(47);
}
