/* Сравниваем нижнюю кромку клыка с землёй именно в такт release().
   Дальний хват и железо должны ехать по одной оси и при развороте. */
G.roam=true;G.taken.jump=G.taken.parry=G.taken['guide-ford']=1;
await testPlace('ford',1065);
const f=G.foes.find(v=>v.saga==='siege'),s=northR();
G.foes=[f];G.god=false;G.inBoss=true;G.bossDead=false;
f.rouse();testStep(96);
const paint=Actor.prototype.paint;
let a;
Actor.prototype.paint=function(p,state){
  const z=paint.apply(this,arguments);
  if(this.L.head==='sgSiege')a=this;
  return z;
};
for(const face of [-1,1])for(const [action,beat,d] of [
  ['swing',1,104],['rush',1,142],['cast',2,134],['leap',3,150]
]){
  const id=action+'-'+face,low=action==='cast'||action==='leap';
  I.clear();hereAt(1100+face*d);P.face=-face;P.st=maxSt();P.hp=P.chip=maxHp();P.inv=0;
  Object.assign(f,{x:1100,face,beat,y:ground(1100),lift:0,ropeT:face<0?0:7.8,
    phase:face<0?1:2,lashes:action==='leap'?2:0,haul:null});
  f.begin('move',1);f.pick();s.bolts=[];s.marks=[];
  check('Готовит '+id,f.action===action&&waitFor(()=>f.state==='wind'&&f.anim>.86,100));
  testShot('ford-wind-'+id);
  check('Удар '+id,waitFor(()=>f.hit&&f.state==='attack',48));
  a=null;testShot('ford-hit-'+id);
  const x=a.tip[0]-a.rx,y=a.tip[1]-a.ry;
  const dx=a.hand2[0]-a.hand[0],dy=a.hand2[1]-a.hand[1];
  check('Хват на древке '+id,Math.abs(dx*Math.sin(a.wa)-dy*Math.cos(a.wa))<.45&&Math.hypot(dx,dy)>11);
  if(action!=='cast')check('Вылет тарана '+id,Math.abs(x-(action==='leap'?124:108))<3);
  if(low){
    let bottom=-Infinity;
    for(let j=rn(a.tip[1]);j<rn(a.tip[1])+16;j++)for(let i=rn(a.tip[0])-13;i<rn(a.tip[0])+4;i++){
      const c=a.buf.get(i,j);
      if(c&&c!==EDGE)bottom=Math.max(bottom,j+1-a.ry);
    }
    check('Клык у земли '+id,Math.abs(bottom)<2.1&&Math.abs(f.y-ground(f.x))<.5);
  }else check('Таран на высоте щита '+id,y>=-32&&y<=-18);
  testStep(91);
}
Actor.prototype.paint=paint;
