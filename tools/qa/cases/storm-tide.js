/* Третий круг. Фактический центр пасти на обоих краях, отмена
   связки при оглушении, возврат второй молнии и повторный выход. */
G.taken.jump=G.taken.parry=G.taken['guide-storm']=1;
await testPlace('storm',2593);
const s=northR(),f=G.foes.find(v=>v.saga==='thunder');
G.foes=[f];testStep(16);use('Войти');
check('Змей поднялся',waitFor(()=>G.inBoss&&f.state==='move'));
northWound(f,rn(f.hp*.56));check('Спешился',waitFor(()=>f.landed&&f.state==='move'));
const draw=g.drawImage,frame=Skywyrm.prototype.frame;
let wyrm,fang;
Skywyrm.prototype.frame=function(){return wyrm=frame.call(this);};
g.drawImage=function(src,x,y,...args){
  if(wyrm&&src===wyrm.cv){
    const a=wyrm.c.H(16,-1.8,0),b=wyrm.c.JP(15,-3,0);
    fang=[(a[0]+b[0])/2+x,(a[1]+b[1])/2+y];
  }
  return draw.call(this,src,x,y,...args);
};
function ready(x,d){
  f.begin('recover',8);s.marks=[];s.bolts=[];
  G.god=false;P.hp=P.chip=maxHp();P.st=maxSt();P.inv=0;
  Object.assign(f,{x:x+d*117,y:0,face:-d,beat:f.nextDive||0,hp:rn(f.hpMax/4),poise:f.poiseMax});
  hereAt(x);P.face=d;
  f.begin('move',1);testStep();
  check('Третий круг',f.phase===3&&f.state==='tide'&&!f.immune());
}
for(const d of [1,-1]){
  const edge=d===1?ARENA.x0:ARENA.x1;
  ready(edge+d*16,d);
  const x=f.biteX,hp=P.hp;
  check('Время на уход',waitFor(()=>f.t>=.84)&&!f.hit&&P.hp===hp);
  stillShot('storm-tide-rim-'+d);
  if(d===1){I.press('jump');I.release('jump');}
  check('Сомкнул челюсти',waitFor(()=>f.hit,24));
  fang=null;testShot('storm-tide-snap-'+d);
  check('Цель зафиксирована',x===f.biteX&&fang&&Math.abs(fang[0])<.51&&Math.abs(fang[1]+17)<.51);
  check(d===1?'В прыжке над пастью':'На месте получил урон',d===1?P.air&&P.hp===hp:P.hp<hp);
  const m=f.callMark;
  check('У молнии своя метка',m&&!m.done&&m.delay>=1&&s.marks.includes(m));
  f.breakGuard();testStep(80);
  check('Срыв удара',!s.marks.includes(m)&&!m.done&&!f.callMark);
}
const mid=(ARENA.x0+ARENA.x1)/2;
ready(mid-38,1);
const start=P.hp,aim=f.biteX;
for(const t of [.18,.62,.94,1.15,1.46,1.91,2.2]){
  if(t===.94)for(let n=0;n<28&&f.t<t&&f.state==='tide';n++){testStep();drawFrame(1/60);}
  check('Вызов '+t,waitFor(()=>f.t>=t));
  if(t===.62){I.kr=true;}
  if(t===1.15)I.kr=false;
  stillShot('storm-tide-'+rn(t*100));
  if(t===1.15)check('Молния за шагом',f.callMark&&f.callMark.x>aim+32&&f.biteX===aim&&P.hp===start);
  if(t===1.91){I.press('jump');I.release('jump');testStep(9);I.press('light');I.release('light');}
}
check('Возврат с прыжка',P.hp===start&&waitFor(()=>f.reboundUntil>G.ft,60));
check('Уязвим после связки',waitFor(()=>f.stunned(),120));
stillShot('storm-tide-open');
check('Обычный приём между выходами',waitFor(()=>f.state==='wind')&&f.action!=='tide');
// В первый же ответ на зов должен уместиться отклик на отражённый укус.
s.speech=null;f.spoken.clear();
ready(mid,1);check('Позвал змея',s.speech?.key==='tide');
check('Пасть у щита',waitFor(()=>f.t>=1.04));
const hp=P.hp;P.face=-f.surfDir;press('block');
check('Отбил клык',waitFor(()=>f.state==='hurt',17)&&P.hp===hp&&!f.callMark);
check('Ответ на парирование',s.speech?.key==='bite');
testStep(28);stillShot('storm-tide-bite');
ready(mid,1);check('Молния готова',waitFor(()=>!!f.callMark,120));
f.fall();testStep();
check('После победы не бьёт',!s.marks.length&&!s.bolts.length&&!f.callMark);
g.drawImage=draw;Skywyrm.prototype.frame=frame;
