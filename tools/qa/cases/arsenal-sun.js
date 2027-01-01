G.taken.jump = G.taken.parry = G.taken.art = 1;
await testPlace('road', 591); G.foes = [];
BAG.arms.push('sun'); BAG.arm = 'sun'; refit();
const fires = () => G.fx.filter(q => q.sunFire);
const targets = [633, 692, 750].map(x => {
  const f = new Berserk(x, { hpMax: 690, sight: 1, poiseMax: 900, staMax: 999, res: { fire: 1 } });
  f.update = () => {}; f.aware = true; f.face = -1; return f;
});
G.foes = targets;
I.press('heavy'); testStep(68); stillShot('arsenal-sun-halo'); I.release('heavy');
check('поставил меч', waitFor(() => fires().length, 36));
for (let i = 0; i < 7; i++) { testStep(6); stillShot('arsenal-sun-' + i); }
check('пламя у гарды', elOn(targets[0], 'fire') && targets[2].hp === targets[2].hpMax);
testStep(113); hereAt(591); P.st = maxSt(); P.might = .5;
I.press('block'); testStep(17); press('heavy'); I.release('block');
check('Зенит', waitFor(() => P.art, 40));
let n = 0;
for (let i = 0; i < 12; i++) { testStep(6); n = Math.max(n, fires().length); stillShot('arsenal-sol-' + i); }
check('три огня', n === 3 && targets.every(f => elOn(f, 'fire') > 0));
testStep(110); hereAt(591); P.st = maxSt(); P.might = 0;
I.press('jump'); testStep(15); I.release('jump'); press('heavy');
check('высота', waitFor(() => P.state === 'plunge', 18)); stillShot('arsenal-sol-plunge');
check('приземление', waitFor(() => P.did && fires().length === 1 && fires()[0].r > 53, 63));
testStep(13); stillShot('arsenal-sol-land');
testStep(173); hereAt(591); P.st = maxSt(); P.might = .5; targets[2].el = null;
WALLS.push({ x0: 670, x1: 680, h0: -60, h1: 163 });
I.press('block'); testStep(17); press('heavy'); I.release('block');
check('огонь у стены', waitFor(() => fires().length, 78));
check('земля за стеной цела', fires().length === 1);
testStep(138); check('пламя погасло', !fires().length && !targets[2].el);
WALLS.pop();
