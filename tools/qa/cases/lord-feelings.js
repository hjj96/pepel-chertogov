/* Проверяем именно результат боя. Часы мимики идут по времени
   поединка, а не по времени стены и не по числу показанных кадров. */
G.taken.jump=G.taken.parry=G.taken['guide-twins']=1;
await testPlace("twins",486);G.god=false;
const sun=G.foes.find(v=>v.saga==='sol'),moon=G.foes.find(v=>v.saga==='mani');
use('туман');check('Оба в строю',waitFor(()=>G.inBoss&&sun.state==='move'&&moon.state==='move',415));
const mid=(ARENA.x0+ARENA.x1)/2;
hereAt(mid);
for(const f of [sun,moon]){f.begin('move',1);f.vx=0;f.cd=.8;}
sun.x=P.x-101;moon.x=P.x+101;sun.face=1;moon.face=-1;
P.face=-1;P.inv=0;P.st=maxSt();P.hp=maxHp();P.air=false;
const paint=Actor.prototype.paint;
let seen;
Actor.prototype.paint=function(p,...args){
  const res=paint.call(this,p,...args);
  if(this.boss)seen={face:p.face,nod:p.nod,off:this.hand2.slice(),tip:this.tip?.slice()};
  return res;
};
function pose(f){
  seen=null;
  g.save();g.resetTransform();sagaLordArt(f);g.restore();
  return seen;
}
drawFrame(1/60);
const idle=pose(moon);
sun.hurt({dmg:34,dir:-1,heavy:true,poise:0});
check('Тяжёлая рана',sun.feeling==='wound'&&sun.feltAt===sun.duelT);
check('Другой близнец слышит',moon.alarmAt===moon.duelT&&moon.alarmX===sun.x);
moon.duelT+=.16;sun.duelT+=.16;
const alarm=pose(moon);
check('Мани отшатывается, сабля на месте',alarm.face?.startsWith('wow')&&alarm.nod>idle.nod+6&&
  Math.hypot(...idle.tip.map((v,i)=>v-alarm.tip[i]))<.01);
sun.flash=0;stillShot('twins-alarm');
moon.duelT+=.93;
check('Возвращение в стойку',pose(moon).face===idle.face);
moon.hurt({dmg:34,dir:1,heavy:true,poise:0});
sun.duelT+=.23;moon.duelT+=.23;
const reach=pose(sun);
check('Соль тянется к Мани',reach.face?.startsWith('wow')&&reach.nod<-4);
moon.flash=0;stillShot('twins-reach');
sun.duelT+=1;
const strike=()=>sun.swingHit(10,76);
sun.x=P.x-130;strike();
check('Ушёл за пределы удара',sun.feeling==='miss');
sun.x=P.x-37;P.inv=.2;strike();
check('Уклонение от удара',sun.feeling==='miss');
pSet('block');P.inv=0;P.st=maxSt();P.face=-1;sun.duelT+=.91;
check('Щит',strike()==='block'&&sun.feeling==='block');
pSet('move');P.inv=0;sun.duelT+=.91;
check('Попадание',strike()==='hit'&&sun.feeling==='hit');
sun.duelT+=.91;
P.inv=0;P.face=-1;P.air=false;pSet('parry');P.t=.05;sun.poise=sun.poiseMax;
check('Парирование',strike()==='parry'&&sun.feeling==='parried');
const stamp=sun.feltAt;sun.duelT+=.11;sun.reactTo('miss');
check('Задержавшийся снаряд не заглушает реакцию',sun.feeling==='parried'&&stamp===sun.feltAt);
sun.breakGuard();sun.reactTo('hit');
check('Надлом стойки важнее',sun.feeling==='break'&&sun.state==='kneel');
Actor.prototype.paint=paint;
