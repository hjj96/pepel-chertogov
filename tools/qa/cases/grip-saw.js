G.taken.jump = G.taken.parry = G.taken['guide-ring'] = 1;
await testPlace('ring', 417);
G.foes = []; G.god = false; BAG.arms.push('saw'); BAG.arm = 'saw'; refit();
const tick = () => { testStep(); heroPose(); };
for (const move of ['flip', 'smash']) for (const face of [1, -1]) {
  hereAt(417); P.face = face; P.st = maxSt();
  for (let i = 0; i < 10; i++) tick();
  if (move === 'flip') {
    press('light');
    for (let i = 0; i < 38 && P.t < ATK.atk1.chain; i++) tick();
  }
  press('heavy');
  for (let i = 0; i < 55 && (P.state !== move || P.t < ATK[move].turn); i++) tick();
  const pivot = SAWP.H + .5 - SAWP.px;
  const x = P.wx(P.hand[0] + pivot * Math.cos(P.wa)), y = P.wy(P.hand[1] + pivot * Math.sin(P.wa));
  const form = SAW.form;
  tick();
  const flash = G.lamps.find(l => l.c === '#ffd08a');
  check('шарнир ' + move + ' ' + face, SAW.due === 1 - form && flash && Math.hypot(flash.x - x, flash.y - y) < 1);
  testShot('grip-saw-' + move + '-' + form); testStep(91);
}
