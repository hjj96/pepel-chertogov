await testPlace('road', 623); G.foes = []; G.taken.art = G.taken.parry = 1;
BAG.arms.push('kingsword'); BAG.arm = 'kingsword'; refit();
const A = arm(), tip = (k, t) => {
  const p = pose({}); A.sway(p, k, t); return p.arm9;
};
const order = ['runeblade', 'runespear', 'runemaul', 'runeblade'];
dollShow('kingsword', true, true);
const f = new Berserk(684, { hpMax: 1250, sight: 1, poiseMax: 900, staMax: 999, res: { fire: 1, storm: 1 } });
f.update = () => {}; f.aware = true; f.face = -1; G.foes = [f];
let age = 0;
for (let i = 0; i < order.length; i++) {
  const key = 'atk' + (i + 1), a = ATK[key], w = WEAPON[order[i]];
  check('оружие ' + key, tip(key, a.from) === w);
  if (i < 3) {
    DOLL.t = age + a.from; check('форма в сумке ' + key, dollPose(DOLL, 0)[0].arm9 === w);
    age += a.chain + .07;
  }
  press('light'); check(key, waitFor(() => P.state === key, 18));
  for (const [j, t] of [a.from * .47, a.from + .015, a.to].entries()) {
    waitFor(() => P.t >= t, 64); stillShot('arsenal-crown-' + i + j);
  }
  check('попал ' + key, P.hits?.[0]?.has(f));
  waitFor(() => P.t > a.chain - .006, 35);
}
check('стихии', elOf(f, 'fire')?.at > 0 && elOf(f, 'storm')?.at > 0);
testStep(104); hereAt(623); P.st = maxSt(); P.might = .5;
I.press('block'); testStep(16); press('heavy'); I.release('block');
check('Три черты', waitFor(() => P.art, 23)); const q = P.art;
for (let i = 0; i < 13; i++) { testStep(6); stillShot('arsenal-king-' + i); }
testStep(96); check('три попадания', q.hit.every(seen => seen.has(f)));
check('удары и знаки', q.sword && q.spear && q.maul);
