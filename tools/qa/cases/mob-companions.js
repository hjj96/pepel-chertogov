G.taken.jump=G.taken.parry=G.taken['guide-ford']=G.taken['guide-prison']=1;
await testPlace("prison",110,"move",-GAOL.A);
const s=northR();
G.foes=[];G.god=true;
BAG.gear.shield.push('crossbow');BAG.on.shield='crossbow';refit();
for(const c of s.cells){
  c.left=0;c.said=false;
  pSet('move');hereAt(c.x-44,c.h);
  if(c.id===3){BAG.on.shield='round';refit();press('light');}
  if(c.id===5){P.hp=P.chip=rn(maxHp()*.32);}
  check(c.name+' · заметил',waitFor(()=>c.signAt,12));
  testStep(c.id===3?9:30);stillShot('prison-'+c.head);
  const a=c.actor,p=a.lastP;
  check(c.name+' · ответ',c.id===3?p.ln<0:c.id===5?p.g1y<-20:p.bx>14);
  const mark=c.signAt;
  testStep(107);stillShot('prison-'+c.head+'-rest');
  check(c.name+' · не повторяется',mark===c.signAt&&a.lastP.ln>-1);
  P.hp=P.chip=maxHp();
}
await testPlace("ford",380);
const ford=northR();G.foes=[];G.god=true;
G.taken['find-prison-1']=G.taken['find-web-3']=1;
fordMuster(ford);
const a=ford.force,b={arrived:new Set()};
function shooter(key,x){
 const actor=fordActor(key,x,-71);actor.L.weapon='bow';
 return {key,a:actor,x,y:-71,t:0,loose:-1,cool:0,period:3.74};
}
const left=shooter('egil',274),right=shooter('silkAslaug',238);
a.arrows=[left,right];a.idle=null;
const near=sagaCall('soldier',P.x+43),far=sagaCall('rune',P.x+106);
far.set('chant');near.set('chase');
const other=sagaCall('guard',P.x+158);
function frame(t){for(let i=0;i<t;i++){G.ft+=1/60;fordVolley(b,a,1/60,[other,near,far]);}}
frame(55);stillShot('protect');
check('Эгиль прикрыл от ближайшего воина',left.target===near);
check('Аслауг выбрала мага',right.target===far);
near.dead=true;frame(8);stillShot('lower');
check('Герой обогнал стрелу',left.lower&&!left.target&&!ford.bolts.length);
frame(10);stillShot('only-one');
check('В пустоту не стреляли',ford.bolts.length===1&&ford.bolts[0].target===far);
frame(20);check('Тетива опущена',!left.lower);
frame(29);check('Возвращается к ближайшей живой цели',left.target===far&&right.target===null);
