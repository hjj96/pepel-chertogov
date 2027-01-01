G.taken.jump = G.taken.parry = G.taken.art = 1;
await testPlace('road', 838); G.foes = [];
BAG.arms.push('staff'); BAG.arm = 'staff'; refit();
const f = new Berserk(992, { hpMax: 700, sight: 1, poiseMax: 900, staMax: 999, res: { ice: 1, fire: 1, storm: 1 } });
f.update = () => {}; f.aware = true; f.face = -1; G.foes.push(f);
const seen = k => G.fx.filter(q => q.spell === k);
function wind(k) {
  P.might = 0; P.st = maxSt(); I.press('heavy'); testStep(22);
  check('пишет', P.state === 'charge'); stillShot('arsenal-staff-sign-' + k);
}
wind('break'); pSet('hurt'); I.release('heavy'); testStep(92);
check('сбили письмо', !G.fx.some(q => q.spell));
for (const k of ['fire', 'ice', 'storm']) {
  hereAt(838); const old = f.hp; wind(k);
  testStep(27); I.release('heavy');
  check('выпустил ' + k, waitFor(() => seen(k).length, 65));
  check('число снарядов ' + k, seen(k).length === (k === 'storm' ? 1 : 3));
  testStep(7); stillShot('arsenal-staff-' + k);
  testStep(85); check('попал ' + k, f.hp < old && elOf(f, k)?.at > 0);
}
hereAt(838); P.st = maxSt(); P.might = .5;
I.press('block'); testStep(17); press('heavy'); I.release('block');
check('вязь', waitFor(() => P.art, 40));
const book = new Set();
for (let i = 0; i < 13; i++) {
  for (let j = 0; j < 7; j++) { testStep(); G.fx.forEach(q => q.spell && book.add(q.spell)); }
  stillShot('arsenal-script-' + i);
}
check('три знака', Array.from(book).join() === 'fire,ice,storm');
testStep(165); hereAt(838); f.el = null;
const hp = f.hp;
WALLS.push({ x0: 919, x1: 927, h0: -60, h1: 130 });
for (let i = 0; i < 3; i++) { P.st = maxSt(); press('heavy'); testStep(110); }
check('за стеной цел', f.hp === hp && !f.el);
WALLS.pop(); hereAt(838); P.st = maxSt(); press('heavy');
check('после вязи очередь прежняя', waitFor(() => seen('fire').length, 65));
