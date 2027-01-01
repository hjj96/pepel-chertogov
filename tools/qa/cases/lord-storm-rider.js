/* Сверяем настоящую точку создания разряда с проекцией руки в том же
   кадре. После схода с седла кисть уходит вниз только у бегущей волны. */
G.taken.jump=G.taken.parry=G.taken['guide-storm']=1;
await testPlace('storm',2593);
const s=northR(),f=G.foes.find(v=>v.saga==='thunder');
G.foes=[f];testStep(16);use('Войти');
check('Змей поднялся',waitFor(()=>G.inBoss&&f.state==='move'));
northWound(f,Math.ceil(f.hp*.56));
check('Уже на земле',waitFor(()=>f.phase===2&&f.state==='move'));
const paint=Actor.prototype.paint,release=f.release;
let hand,bolt;
Actor.prototype.paint=function(...args){
  const res=paint.apply(this,args);
  if(this.boss)hand=[this.x+this.face*(this.hand2[0]-this.rx),this.y+this.hand2[1]-this.ry];
  return res;
};
f.release=function(){
  release.call(this);
  const b=s.bolts.find(b=>b.src===this&&b.kind==='storm');
  if(b)bolt=[b.x,b.y];
};
for(const face of [-1,1])for(const action of ['cast','shot']){
  const mid=(ARENA.x0+ARENA.x1)/2,x=mid-face*66,key=action+'-'+face;
  s.marks=[];s.bolts=[];
  f.begin('recover',10);
  Object.assign(f,{x,y:ground(x),face,beat:NORTH_ORDER.thunder.indexOf(action)});
  hereAt(mid+face*66);P.face=-face;testStep(38);
  hand=bolt=null;f.pick();
  check('Готовит разряд '+key,f.action===action&&waitFor(()=>f.state==='wind'&&f.anim>.8));
  drawFrame(1/60);
  check('Выпуск '+key,waitFor(()=>bolt));
  hand=null;testShot('storm-rider-'+key);
  check('Разряд из ладони '+key,hand&&Math.hypot(hand[0]-bolt[0],hand[1]-bolt[1])<.51);
}
Actor.prototype.paint=paint;f.release=release;
