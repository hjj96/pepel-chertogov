G.taken.jump=G.taken.parry=G.taken['guide-inn']=1;
G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("inn",1490);
let f=G.foes.find(v=>v.northShield);
const home=f.home;
const enter=(d,range)=>{
  f=sagaFoe('guard',home,{face:d});
  G.foes=[f];G.hurls=[];G.waves=[];
  P.hp=P.chip=maxHp();P.st=maxSt();P.inv=0;G.god=false;
  pSet('move');hereAt(home+range*d);P.face=-d;G.cards=[];G.banner=G.tip=G.hint=null;
  f.aware=true;f.face=d;f.set('alert');f.vx=0;f.cool=2;
};
const trace=spin;
let grip;
spin=function(b,sprite,x,y,px,py,a,k,tint,wl){
  if(sprite===NORTH_SHIELD&&b===f.buf){
    const floor=f.ry+f.lastP.low(x-f.rx),h=14*k*Math.hypot(wl*Math.sin(a),Math.cos(a));
    grip={x,y,wl,edge:floor-y-h};
  }
  return trace.apply(this,arguments);
};
const mounted=(n)=>{
  grip=null;testShot('guard-'+n);
  const {E2:e,H2:h,two}=rigOf(f.rx,f.ry,f.lastP,f.L);
  const at=i=>lerp(h[i]+.5,lerp(e[i],h[i],.4),smooth(two));
  check('Щит на руке над полом · '+n,grip&&Math.hypot(grip.x-at(0),grip.y-at(1))<.1&&grip.edge>=-1);
};
for(const face of [-1,1]){
  enter(face,131);drawFrame(1/60);
  for(let i=0;i<6;i++){testStep(10);drawFrame(1/60);}
  mounted('run-'+face);
  check('Видны глаза над поднятым щитом',f.guarding()&&f.eyes.length&&grip.wl>=.5);
  P.x=home-face*67;P.face=face;testStep(11);mounted('turn-'+face);
  check('После разворота закрыт новый фронт',f.face===-face&&f.guarding()&&grip.wl>=.5);
  const hit={dir:face,dmg:12,poise:0,w:1,cut:11},full=f.hp;
  check('Лёгкий удар спереди отбит',f.hurt(hit)==='guard'&&f.hp===full);
  f.hurt({...hit,dir:-face});
  check('Удар со спины прошёл',f.hp<full);
  enter(face,54);testStep(15);drawFrame(1/60);f.fend(.9,true);
  for(let i=0;i<11;i++){testStep();f.draw();}
  mounted('fend-'+face);
  check('Приподнял меч над щитом',f.wy(f.tip[1])<f.y-41&&f.hurt({...hit,dir:-face,blade:true})==='guard');
  enter(face,51);testStep(16);drawFrame(1/60);f.plan=[];f.start(DR.chop);f.trick=null;
  testStep(46);mounted('chop-'+face);
  check('В замахе щит развёрнут ребром',!f.guarding()&&grip.wl<.5);
  testStep(9);mounted('strike-'+face);
  check('Двуручный удар ранил рыцаря',P.hp<maxHp());
}
spin=trace;
