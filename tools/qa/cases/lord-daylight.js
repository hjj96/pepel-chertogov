// Вплотную к любым воротам отступать некуда, но есть место для щита.
G.taken.jump=G.taken.parry=1;
await testPlace('harvest',6115);
const f=G.foes.find(v=>v.saga==='noon'),s=northR();
G.foes=[f];G.inBoss=true;G.bossDead=false;
f.rouse();testStep(118);f.nextPhase();testStep(70);
for(const side of [-1,1]){
  f.begin('recover',6);
  hereAt(side<0?ARENA.x0+22:ARENA.x1-22);P.face=-side;
  f.beat=2;f.pick();
  check('У стены замах перед щитом '+side,f.shifted&&(f.x-P.x)*P.face===54);
}
hereAt(6190);P.face=1;f.beat=0;
Object.assign(f,{x:P.x+54,y:ground(P.x+54),face:-1});f.pick();
G.god=false;P.inv=0;
check('Настоящий взмах',waitFor(()=>f.state==='attack'&&f.anim>.045,80));
stillShot('daylight-guard');press('block');
check('Отбил косу, ни царапины',waitFor(()=>f.feeling==='parried',25)&&P.hp===maxHp());
const age=()=>f.duelT-f.sunAt;
check('Венки разлетелись',waitFor(()=>age()>.14,60)&&s.dark<.54);
testShot('daylight-grains');
check('Вернулось солнце',waitFor(()=>age()>.38,60)&&s.dark<.22);
testShot('daylight-clear');
G.god=true;
check('На следующий замах выходит одна',waitFor(()=>f.state==='wind'&&f.anim>.8,140));
testShot('daylight-one');
check('Миражи не светятся',f.copies.every(a=>a.shimmer===1)&&s.dark<.22);
check('Вернулась тьма',waitFor(()=>age()>2.6,200)&&s.dark>.73);
// Мираж, сменивший сторону после рывка, проясняется за .19 с.
for(let i=0;i<6;i++){drawFrame(.05);testStep(3);}
testShot('daylight-back');
check('Оба миража на месте',f.copies.length===2&&f.copies.every(a=>a.shimmer<.1));
