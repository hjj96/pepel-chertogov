G.taken.jump = G.taken.parry = G.taken.art = 1;
await testPlace('forge', 660);
const boss = G.foes.find(v => v.saga === 'surt');
G.foes = []; BAG.arms.push('winter', 'moon');
function wield(k) { BAG.arm = k; refit(); P.st = maxSt(); P.might = 0; }
function charged() {
  P.st = maxSt(); I.press('heavy'); testStep(68);
  check('полный замах', P.state === 'charge' && P.charge > .76);
  stillShot('arsenal-wind-' + BAG.arm); I.release('heavy');
}
function art() {
  P.st = maxSt(); P.might = .5;
  I.press('block'); testStep(17); press('heavy'); I.release('block');
  check('приём ' + BAG.arm, waitFor(() => P.art, 40));
}
const floe = PITS[0], bank = floe.x0 - 57, mid = (floe.x0 + floe.x1) / 2;
hereAt(bank); wield('winter'); press('heavy'); testStep(92);
check('без заряда лаву не взять', !floe.ice && voidAt(mid));
hereAt(bank); charged(); check('поднялась льдина', waitFor(() => floe.ice, 35));
stillShot('arsenal-winter-swing'); testStep(22); stillShot('arsenal-winter-floe');
testStep(56); stride(mid); stillShot('arsenal-winter-mid');
check('лёд держит', !P.air && !voidAt(mid) && floorY(mid) === ground(mid));
stride(floe.x1 + 32); waitFor(() => !floe.ice, 580);
check('лёд растаял', !floe.ice && voidAt(mid));
P.face = -1; charged(); check('мост с другого берега', waitFor(() => floe.ice, 35));
if (boss) {
  G.inBoss = true; hereAt(boss.x - 59); boss.aware = true; boss.begin('move', 3); boss.update = () => {}; G.foes = [boss];
  const old = boss.hp;
  wield('moon'); press('heavy'); testStep(110); check('Сурт держит волну Мани', boss.hp === old);
  wield('winter'); charged(); testStep(110); check('Клык ранит Сурта', boss.hp < old);
}
await testPlace('road', 838); G.foes = []; wield('winter');
const f = new Berserk(901, { hpMax: 900, sight: 1, poiseMax: 900, staMax: 999, res: { ice: 1 } });
f.update = () => {}; f.aware = true; f.face = -1; G.foes.push(f);
for (let i = 0; i < 2; i++) { press('light'); check('рубка ' + i, waitFor(() => P.state === 'atk' + (i + 1) && P.hits?.[0]?.has(f), 48)); testStep(18); }
check('нарастили лёд', elOn(f, 'ice') > 0);
const beforeGuard = f.hurt; f.hurt = () => 'guard'; P.charge = 1;
land(f, ATK.smash); f.hurt = beforeGuard; P.charge = 0;
check('заблокированный удар не колет лёд', elOn(f, 'ice') > 0 && !elOf(f, 'ice').crack);
hereAt(838); P.might = 0; const old = f.hp; charged(); testStep(32);
check('раскололи лёд', old - f.hp > 142); testStep(115);
hereAt(838); f.el = null; art();
for (let i = 0; i < 11; i++) { testStep(6); stillShot('arsenal-ice-' + i); }
check('ледолом', old - f.hp > 225);
testStep(114); hereAt(700); f.el = null; f.x = 969; wield('moon');
const hp = f.hp; press('heavy'); testStep(108);
check('короткий взмах не долетел', hp === f.hp);
hereAt(700); charged(); testStep(44); stillShot('arsenal-moon-far'); testStep(36);
check('заряженная волна долетела', hp > f.hp);
testStep(111); hereAt(838); f.x = 984; f.el = null; art();
const dirs = [], hurt = f.hurt.bind(f);
f.hurt = o => { dirs.push(o.dir); return hurt(o); };
for (let i = 0; i < 16; i++) { testStep(6); stillShot('arsenal-moon-' + i); }
check('прилив и отлив', dirs.join() === '1,-1');
testStep(93); hereAt(838); WALLS.push({ x0: 918, x1: 926, h0: -60, h1: 128 });
art(); testStep(107); check('разворот у стены', dirs.length === 2);
WALLS.pop();
