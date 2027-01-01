/* Совмещаем оружие и руку с отметкой, столбами и волной
   в первый такт удара, с учётом перемещения по арене. */
G.taken.jump=G.taken.parry=G.taken['guide-forge']=1;
G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("forge",2922);G.roam=true;P.inv=0;G.god=false;
const s=northR(),f=G.foes.find(v=>v.saga==='surt');
G.foes=[f];BAG.arms.push('winter','moon');P.st=maxSt();P.hp=P.chip=maxHp();
use('Войти');check('арена',waitFor(()=>G.inBoss&&P.state==='move'&&f.state==='move',290));
wield('winter');
const paint=Actor.prototype.paint;
let a;
Actor.prototype.paint=function(...args){
  const z=paint.apply(this,args);
  if(this.L.head==='sgSurt')a=this;
  return z;
};
for(const face of [-1,1])for(const [action,d] of [
  ['swing',102],['rush',165],['cast',180],['shot',190],['leap',195]
]){
  const id=action+'-'+face,x=3300-face*115;
  f.begin('recover',12);s.bolts=[];s.marks=[];f.lastStamp=null;
  Object.assign(f,{x,y:ground(x),face,lift:0,phase:face<0?1:2,
    beat:NORTH_ORDER.surt.indexOf(action==='rush'?'swing':action)});
  hereAt(x+face*d);P.face=-face;testStep(56);P.inv=0;P.hp=P.chip=maxHp();
  f.pick();
  check('Готовит '+id,f.action===action&&waitFor(()=>f.state==='wind'&&f.anim>.8,100));
  testShot('forge-pre-'+id);
  check('Удар '+id,waitFor(()=>f.state==='attack'&&f.hit,60));
  a=null;testShot('forge-strike-'+id);
  const X=a.tip[0]-a.rx,Y=a.tip[1]-a.ry,U=a.hand2[0]-a.rx,V0=a.hand2[1]-a.ry;
  const dx=a.hand2[0]-a.hand[0],dy=a.hand2[1]-a.hand[1];
  if(action==='cast'){
    check('Открытая ладонь перед лицом '+id,U-a.head[0]+a.rx>30&&X<-30&&
      s.marks.some(m=>m.src===f&&m.high));
  }else if(action==='shot'){
    check('Волна из кулака '+id,s.bolts.some(b=>b.src===f&&b.slag&&
      Math.abs(b.x-b.vx*b.age-f.x-face*U)<.5&&Math.abs(b.y-f.y-V0)<=1));
  }else{
    check('Остриё над меткой '+id,Math.abs(X-(f.lastStamp-f.x)*face)<.5&&
      Math.abs(Y+(action==='rush'?20:4))<1&&s.marks.some(m=>m.src===f&&m.slag&&m.x===f.lastStamp));
    if(action==='leap')check('Двуручный хват '+id,Math.abs(dx*Math.cos(a.wa)+dy*Math.sin(a.wa)+17)<.5&&
      Math.abs(dx*Math.sin(a.wa)-dy*Math.cos(a.wa))<.5);
  }
}
Actor.prototype.paint=paint;
