G.taken.jump = G.taken.parry = G.taken.art = 1;
await testPlace('road', 838);
function equip(k) {
  BAG.arms.push(k); BAG.arm = k; refit();
  P.st = maxSt(); P.might = .5;
}
function art() {
  I.press('block'); testStep(16); press('heavy'); I.release('block');
  check('приём ' + artNow().name, waitFor(() => P.art, 25));
}
const friends = () => G.fx.filter(q => q.friend?.L === LOOK.oathBone);
const f = new Berserk(975, { hpMax: 315, sight: 1 });
f.update = () => {}; G.foes = [f];
equip('bell'); art(); stillShot('arsenal-bell-wind');
check('зов', waitFor(() => friends().length));
const q = friends()[0], a = q.friend;
check('нейтрален', !G.foes.includes(a) && P.might < .02);
for (let i = 0; i < 8; i++) {
  for (let j = 0; j < 11; j++) { testStep(); if (j % 4 === 1) drawFrame(.04); }
  stillShot('arsenal-bell-' + i);
}
check('догнал и ударил', waitFor(() => f.hp < f.hpMax, 100) && a.state === 'cut');
check('собственный костяк', a.L.head === 'skull' && a.buf && a.tip && a.head);
G.foes = [];
check('отозван сильным ударом', (press('heavy'), waitFor(() => a.state === 'rise' && Math.abs(a.x - P.x) < 46, 90)));
testStep(90); P.might = .5; art();
check('продлил срок без двойника', waitFor(() => q.t < .2, 60) && friends().length === 1 && a === q.friend);
testStep(100); hereAt(511); testStep(50);
check('собрался на новом месте', Math.abs(P.x - a.x) < 40);
q.t = q.d - .1; testStep(22);
check('отпущен', !friends().length);
hereAt(838); equip('ladle');
const rear = new Berserk(773, { sight: 0 }), front = new Berserk(898, { sight: 0 });
rear.update = front.update = () => {};
G.foes = [rear, front]; art();
for (let i = 0; i < 8; i++) { testStep(7); stillShot('arsenal-cup-' + i); }
check('достаёт за спиной', rear.hp < rear.hpMax && rear.hp > front.hp && front.hp > 0);
