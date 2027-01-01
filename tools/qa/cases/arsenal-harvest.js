await testPlace('road', 623); G.foes = []; G.taken.art = G.taken.parry = 1;
BAG.arms.push('scythe'); BAG.arm = 'scythe'; refit();
const A = arm(), tip = (k, t) => {
  const p = pose({}); A.sway(p, k, t); return p.arm9;
};
check('длинная коса', tip('atk1', .25).len >= 52 && ATK.atk1.from > .21);
check('серп', tip('atk2', .12) === WEAPON.sickle && tip('atk3', .125) === WEAPON.sickle && ATK.atk3.from < .12);
check('раскрылась', tip('atk4', .22).len > 50);
dollShow('scythe', true, true); DOLL.t = ATK.atk1.chain + .205;
check('серп в сумке', dollPose(DOLL, 0)[0].arm9 === WEAPON.sickle);
const targets = [665, 586].map(x => {
  const f = new Berserk(x, { hpMax: 980, sight: 1, poiseMax: 900, staMax: 999, res: { blood: 1 } });
  f.update = () => {}; f.aware = true; f.face = Math.sign(P.x - x); return f;
});
G.foes = targets;
for (let n = 1; n <= 4; n++) {
  const key = 'atk' + n, a = ATK[key]; press('light');
  check(key, waitFor(() => P.state === key, 18));
  for (const [j, t] of [a.from * .47, a.from + .015, a.to].entries()) {
    waitFor(() => P.t >= t, 64); stillShot('arsenal-harvest-' + n + j);
  }
  waitFor(() => P.t > a.chain - .006, 23);
}
check('крестом и за спиной', targets.every(f => f.hp < f.hpMax));
testStep(90); hereAt(623); P.st = maxSt(); P.might = .5;
I.press('block'); testStep(16); press('heavy'); I.release('block');
check('Последний сноп', waitFor(() => P.art, 23));
const q = P.art;
for (let i = 0; i < 13; i++) { testStep(7); stillShot('arsenal-sheaf-' + i); }
testStep(82); check('пять взмахов', q.hit.every((seen, i) => seen.has(targets[i === 3 ? 1 : 0])));
