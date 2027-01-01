/* Удар тараном в мостовую зовёт камни с того берега. Увёл первый камень
   на клык и отскочил — таран придавлен, и великан надолго открыт. Отдельно:
   камень в самого рыцаря и камень в стороне от оружия. */
G.roam=true;G.god=false;G.taken.jump=G.taken.parry=G.taken['guide-ford']=1;
await testPlace('ford',1065);
const f=G.foes.find(v=>v.saga==='siege'),s=northR();
G.foes=[f];G.inBoss=true;G.bossDead=false;
f.rouse();testStep(96);
const paint=Actor.prototype.paint;
let tip;
Actor.prototype.paint=function(...args){
  const z=paint.apply(this,args);
  if(this.L.head==='sgSiege')tip=[this.tip[0]-this.rx,this.tip[1]-this.ry];
  return z;
};
const rocks=()=>s.things.filter(q=>q.tag==='boulder'&&!q.gone);
for(const [face,dist,dodge] of [[-1,86,true],[1,86,true],[-1,86,false],[1,150,true]]){
  I.clear();duelClear();s.marks=[];s.bolts=[];
  Object.assign(f,{x:1100,y:ground(1100),face,phase:1,haul:null,ropeT:0,cd:9,surge:9,bowT:9,bows:null,ramStone:null,pinned:0,hp:f.hpMax});
  hereAt(1100+face*dist);P.face=-face;P.st=maxSt();P.hp=P.chip=maxHp();P.inv=0;
  f.begin('move',1);duelGo(f,'cast');f.surge=9;f.wait=f.wait0=0;P.inv=2;
  check('Камень в пути',waitFor(()=>rocks().length===1,150));
  const m=rocks()[0],near=dist===86;
  check('Камень идёт туда, где стоит рыцарь',Math.abs(m.x-P.x)<2);
  check('Метка на таране '+(near?'есть':'не нужна'),(f.ramStone===m)===near);
  waitFor(()=>m.t>m.T-.3,90);P.inv=0;P.hp=P.chip=maxHp();P.st=maxSt();pSet('move');
  if(near&&dodge)testShot('ford-trap-'+face+'-aim');
  if(dodge){I.kl=face<0;I.kr=face>0;press('roll');}
  check('Удар о землю',waitFor(()=>m.down||m.struck,44));
  I.clear();testStep(3);
  check('Перекат спасает от камня · '+dodge,(P.hp===maxHp())===dodge);
  if(!near||!dodge){check('Таран свободен',waitFor(()=>!f.ramStone&&f.state!=='stuck',60));continue;}
  check('Клык под камнем',f.ramStone===m&&f.state==='stuck'&&f.pinned===1);
  const dur=f.dur,h=f.hp;
  for(const [i,n] of [1,20,24,24].entries()){
    testStep(n);P.inv=1;testShot('ford-trap-'+face+'-'+i);
    check('Не вытянул таран · '+i,Math.abs(tip[0]-dist)<12&&tip[1]>-12&&tip[1]<1);
  }
  f.hurt({dmg:100,dir:1,src:P,kind:'light',stam:2});check('Придавленному больнее',h-f.hp>=99);
  check('Две секунды открыт',f.state==='stuck'&&f.dur===dur&&dur===2);
  check('Вытянул, камень раскололся',waitFor(()=>f.state==='move'&&!f.ramStone&&m.gone,70));
}
/* Клинком или щитом отбил сам таран — клык уходит в мостовую. */
for(const face of [-1,1]){
  duelClear();Object.assign(f,{x:1100,face,phase:1,ropeT:0,cd:9,surge:9,ramStone:null,hp:f.hpMax});hereAt(1100+face*84);P.face=-face;P.st=maxSt();P.hp=P.chip=maxHp();P.inv=0;
  f.begin('move',1);duelGo(f,'swing');f.surge=9;f.wait=f.wait0=0;
  waitFor(()=>f.state==='attack'&&f.anim>.02,140);press('block');
  check('Отбитый таран воткнулся '+face,waitFor(()=>f.state==='stuck'&&f.pinned===2,40)&&P.hp===maxHp());waitFor(()=>f.t>.3,60);testShot('ford-parry-'+face);
  check('Клык в плитах '+face,tip[1]>-12&&tip[1]<1);check('Выдернул '+face,waitFor(()=>f.state==='move',110));I.release('block');
}
Actor.prototype.paint=paint;
// С низкой камерой пять скоб оказывались за верхним краем экрана.
f.begin('hurt',1);f.ropeT=10;f.towerFall=.99;testStep();
check('Колено',f.kneeling&&f.stair);
hereAt(f.stair.x,66);
const pixel=northPixel;
let bars;
northPixel=function(x,y,w,h,c){
  if(w===5&&h===3&&x>=0&&x+5<=V.w&&y>40&&y+3<V.h-29&&
     (c==='#d5a554'||c==='#fa6d33'))bars++;
  return pixel.apply(this,arguments);
};
for(const [age,n] of [[.1,5],[.9,1]]){
  f.t=f.dur*age;bars=0;testShot('ford-staples-'+n);
  check('До подъёма осталось скоб · '+n,bars===n);
}
northPixel=pixel;
