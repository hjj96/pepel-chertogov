/* Увести камень на клык тарана и уйти перекатом. Отдельно проверяем
   прямое попадание в героя и камнепад в стороне от оружия. */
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
for(const [face,dist,dodge] of [[-1,86,true],[1,86,true],[-1,86,false],[1,140,true]]){
  I.clear();s.marks=[];s.bolts=[];f.begin('recover',10);
  Object.assign(f,{x:1100,y:ground(1100),face,phase:face<0?1:2,beat:2,haul:null,ropeT:0});
  hereAt(1100+face*dist);P.face=-face;P.st=maxSt();P.hp=P.chip=maxHp();P.inv=0;
  f.pick();
  check('Камнепад не закрыть щитом',f.unblock&&f.action==='cast');
  check('Камень над меткой',waitFor(()=>s.marks.length===1,150));
  const m=s.marks[0],trapped=dodge&&dist===86;
  testStep(22);
  if(dodge){I.kl=face<0;I.kr=face>0;press('roll');}
  if(trapped)testShot('ford-trap-'+face+'-aim');
  check('Удар о землю',waitFor(()=>m.done,44));
  I.clear();testStep(3);
  check('Перекат спасает от камня',(P.hp===maxHp())===dodge);
  if(!trapped){
    check('Таран свободен',waitFor(()=>!f.ramStone,16)&&!m.pinned);
    testStep(66);continue;
  }
  check('Клык под камнем',m.pinned&&f.ramStone===m&&f.state==='recover');
  const dur=f.dur;
  for(const [i,n] of [1,11,11,16,10].entries()){
    testStep(n);testShot('ford-trap-'+face+'-'+i);
    if(i<3)check('Не вытянул таран',Math.abs(tip[0]-dist)<17&&tip[1]>-11&&tip[1]<0);
  }
  check('Два рывка, одна задержка',f.state==='recover'&&f.dur===dur&&dur>1);
  check('Снова на ногах',waitFor(()=>f.state==='move'&&!f.ramStone,54));
}
Actor.prototype.paint=paint;
// С низкой камерой пять скоб оказывались за верхним краем экрана.
f.ropeT=10;f.towerFall=.99;testStep();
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
