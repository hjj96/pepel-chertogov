await testPlace('road', 623); G.foes = []; G.taken.art = G.taken.parry = 1;
BAG.arms.push('spine'); BAG.arm = 'spine'; refit();
const A = arm(), tip = (k, t) => {
  const p = pose({}); A.sway(p, k, t); return p.arm9;
};
check('собран в меч', tip('atk1', .17).len < 44);
check('раскрыт в хлыст', tip('smash', .131).len > 74 && tip('lunge', .201).len > 74);
check('снова сложился', tip('smash', .454).len < 44);
dollShow('spine', true, true); DOLL.t = ATK.atk1.chain + ATK.atk2.chain + .32;
check('хлыст в сумке', dollPose(DOLL, 0)[0].arm9.len > 72);
const f = new Berserk(719, { hpMax: 980, sight: 1, poiseMax: 900, staMax: 999 });
f.update = () => {}; f.aware = true; f.face = -1; G.foes = [f];
press('light'); testStep(68); check('вне досягаемости меча', f.hp === f.hpMax);
hereAt(623); P.st = maxSt(); P.might = 0; press('heavy');
check('хлыст', waitFor(() => P.state === 'smash', 44));
for (let i = 0; i < 10; i++) { testStep(3); stillShot('arsenal-tail-' + i); }
check('достаёт хлыст', f.hp < f.hpMax); testStep(91);
function cast() {
  hereAt(623); P.st = maxSt(); P.might = .5;
  I.press('block'); testStep(16); press('heavy'); I.release('block');
  check('Змеиная хватка', waitFor(() => P.art, 23)); return P.art;
}
let q = cast();
for (let i = 0; i < 13; i++) { testStep(5); stillShot('arsenal-spine-' + i); }
check('прицепился и притянул', q.prey === f && f.x < 670 && q.hit.every(hit => hit.has(f)));
testStep(123); f.x = 719; f.heavyBody = true; q = cast(); testStep(91);
check('тяжёлый не сдвинулся', f.x === 719 && !q.prey);
f.heavyBody = false; const hurt = f.hurt.bind(f); f.hurt = () => 'guard'; q = cast(); testStep(98);
check('щит держит', f.x === 719 && !q.prey);
f.hurt = hurt;
