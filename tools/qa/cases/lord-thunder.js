/* Змей кусает туда, где видна его пасть: оба края арены, обе стороны.
   Борозду можно перепрыгнуть, укус принять на щит, сквозь пасть перекатиться. */
G.taken.jump=G.taken.parry=G.taken['guide-storm']=1;G.lv={hp:9,st:5,str:8};
await testPlace("storm",2593);
const s=northR(),f=G.foes.find(v=>v.saga==='thunder');
G.foes=[f];testStep(16);use('Войти');
check('Змей поднялся',waitFor(()=>G.inBoss&&f.state==='move',420));
const w=f.serpent,mid=(ARENA.x0+ARENA.x1)/2,still=n=>{for(let i=0;i<n;i++){f.begin('recover',9);f.cd=9;testStep();}};
drawFrame(1/60);
check('Голова над тучей, бог в седле',w.h>50&&w.on&&!!w.seat&&f.r===30);
/* поставить змея по нужную сторону от рыцаря */
const face=(x,dir)=>{s.things=s.things.filter(q=>q.tag==='wyrm');f.lashes=[];f.begin('recover',9);f.way=null;f.dive={s:'up',t:0};w.home=true;w.dir=w.d=dir;w.long&&w.shape(false);w.put(x-dir*124,72);hereAt(x);pSet('move');P.vx=0;P.face=-dir;P.hp=P.chip=maxHp();P.st=maxSt();P.inv=0;G.god=false;still(26);};
const blow=(key,act)=>{
  f.begin('move',1);duelGo(f,key);f.surge=9;f.wait=f.wait0=0;let hit=null,mouth=null;const hp=P.hp;
  for(let i=0;i<200&&f.action===key&&f.state!=='recover';i++){act?.(f);if(f.state==='attack'&&f.anim>.36&&f.anim<.5){drawFrame(1/60);if(w.bite&&mouth===null&&f.anim>=.4)mouth=(w.bite[0][0]+w.bite[1][0])/2;}testStep();if(P.hp<hp&&hit===null)hit=P.x;}
  return {hurt:hp-P.hp,mouth};
};
for(const dir of [-1,1])for(const [name,x] of [['середина',mid],['край',dir<0?ARENA.x0+18:ARENA.x1-18]])for(const key of ['fang','snap','chew']){
  face(x,dir);const r=blow(key);
  check(key+' '+name+' '+dir+': укус там, где пасть',r.hurt>0&&r.mouth!==null&&Math.abs(r.mouth-x)<26);
}
/* борозда: стоящего сносит, прыгнувшего нет */
for(const dir of [-1,1]){
  face(mid,dir);check('Борозда сбивает '+dir,blow('plough').hurt>0);
  face(mid,dir);let up=false;check('Борозду перепрыгнул '+dir,blow('plough',()=>{if(!up&&f.state==='attack'&&(mid-w.x)*dir<96){up=true;press('jump');}}).hurt===0&&up);
}
/* щит держит укус, перекат проходит сквозь пасть */
face(mid,-1);{const st=P.st;let b=false;const r=blow('fang',()=>{if(!b&&f.state==='wind'&&f.anim>.5){b=true;I.press('block');}});I.release('block');check('Щит принял укус',P.st<st-20&&r.hurt<22);}
face(mid,-1);{let b=false;const r=blow('fang',()=>{if(!b&&f.state==='attack'&&f.anim>.26){b=true;I.kr=true;press('roll');}});I.kr=false;check('Перекат под пасть',r.hurt===0&&b);}
/* клинок достаёт голову только тогда, когда она внизу */
const wait=n=>{f.begin('move',1);for(let i=0;i<n;i++){f.cd=9;testStep();}};
face(mid,-1);G.god=true;{wait(110);const hp=f.hp;check('Голова парит',w.h>64);P.face=1;press('light');wait(26);check('Высокую голову мечом не достать',f.hp===hp);}G.god=false;
face(mid,-1);blow('fang');{const hp=f.hp;pSet('move');P.vx=0;P.x=w.x-70;P.face=1;press('light');testStep(22);check('После укуса голова у ног',f.hp<hp);}
/* хвост: лежит — рубится, снимает змею жизнь */
face(mid,-1);{const q=STORMY.tail(f,P.x-90,1,.3);let hp=f.hp;check('Хвост упал',waitFor(()=>{f.begin('recover',9);return q.slam;},60));pSet('move');P.hp=maxHp();P.inv=9;hereAt(q.x+34);P.face=-1;press('light');testStep(20);P.inv=0;check('Хвост чувствует клинок',q.cuts>0&&f.hp<hp);}
drawFrame(1/60);
