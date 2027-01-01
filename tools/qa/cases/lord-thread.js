/* У петли за спиной рыцаря. Для удара надо вернуться лицом к нити. */
await testPlace('web',4100);
const f=G.foes.find(v=>v.saga==='spinner'),s=northR();
G.foes=[f];G.god=false;G.inBoss=true;G.bossDead=false;
f.rouse();G.taken.jump=1;
function hang(d,phase,beat=0){
  G.foes=[f];s.marks=[];s.bolts=[];s.snare=0;
  f.begin('recover',2);
  Object.assign(f,{x:4100-120*d,y:ground(4100),face:d,beat,phase,poise:f.poiseMax});
  I.clear();hereAt(4100);P.st=maxSt();P.hp=P.chip=maxHp();P.inv=0;
  f.pick();
  return s.marks[0];
}
for(const d of [1,-1]){
  const m=hang(d,d<0?2:1);
  check('До натяжения срезать нельзя',m&&silkSmite(s,4095,4105,m.y-32,m.y-12,{})===0);
  I.kr=d>0;I.kl=d<0;
  check('Шаг в сторону',waitFor(()=>d*(P.x-m.x)>28,30));
  I.clear();P.face=-d;testStep(5);
  check('Петля в досягаемости',m.t>.28&&silkHeld(m)&&m.eggs===(d<0));
  stillShot('loop-'+d);
  press('light');
  check('Клинок срезал нить',waitFor(()=>!s.marks.includes(m),22)&&f.state==='hurt'&&f.duelT-f.frayAt<.03);
  testStep(10);stillShot('fray-'+d);
  testStep(13);stillShot('fray-look-'+d);
  testStep(22);
  check('Нет ни паука, ни сети, ни урона',!s.bolts.length&&G.foes.length===1&&P.hp===maxHp());
}
const egg=hang(1,2);
testStep(24);f.breakGuard();
check('Оглушение прервало замах',!s.marks.includes(egg)&&f.state==='kneel');
for(const d of [1,-1]){
  hang(d,2,d===1?2:0);
  check('Кисть поднята',waitFor(()=>f.state==='wind'&&f.anim>.8,100));
  hereAt(f.x-d*65);
  check('Сеть не летит за спину · '+f.action,waitFor(()=>s.bolts.some(b=>b.kind==='web'&&b.vx*d>0),35));
  testStep(12);stillShot('net-miss-'+d);
  check('Промах',f.feeling==='miss'&&P.hp===maxHp());
}
const pin=hang(-1,1);
check('Спица сорвалась',waitFor(()=>pin.t>pin.delay-.23));
f.breakGuard();
check('Летящая спица уже не зависит от Пряхи',s.marks.includes(pin)&&!silkHeld(pin)&&
  waitFor(()=>P.hp<maxHp(),23));
