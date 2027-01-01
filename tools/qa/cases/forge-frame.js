/* Лезвие в вершине прыжка, удар до земли и обе стороны у Горнила. */
G.taken.jump=G.taken.parry=G.taken['guide-forge']=1;
G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("forge",2922);G.roam=true;P.inv=0;G.god=false;
const s=northR(),f=G.foes.find(v=>v.saga==='surt');
G.foes=[f];BAG.arms.push('winter','moon');P.st=maxSt();P.hp=P.chip=maxHp();
use('Войти');check('арена',waitFor(()=>G.inBoss&&P.state==='move'&&f.state==='move',290));
wield('winter');
const draw=g.drawImage,paint=Actor.prototype.paint;
let a,head,tip,crown,dimmest=1,last=1,fade=0;
Actor.prototype.paint=function(o,...args){
 const z=paint.call(this,o,...args);if(this.boss)a=this;return z;
};
g.drawImage=function(src,x,y,...args){
 if(src===HS.cv&&!args.length){
   dimmest=Math.min(dimmest,g.globalAlpha);
   fade=Math.max(fade,Math.abs(g.globalAlpha-last));last=g.globalAlpha;
 }
 if(a&&src===a.cv){
  const m=g.getTransform();
  const Y=q=>(m.b*(x+q[0])+m.d*(y+q[1])+m.f)/V.q;
  head=Y(a.head);tip=Y(a.tip);
  // Глаза могут быть в кадре даже при срезанных рогах. Читаем
  // верхний ряд силуэта до проекции в окно, включая кромку огня.
  const at=a.buf.d.findIndex(c=>c!==0);
  crown=at<0?NaN:Y([at%a.buf.w,Math.floor(at/a.buf.w)]);
 }
 return draw.call(this,src,x,y,...args);
};
for(const face of [-1,1]){
  const x=face<0?3331:3198;
  f.begin('recover',12);s.bolts=[];s.marks=[];
  Object.assign(f,{x,y:ground(x),face,phase:face<0?1:2,beat:NORTH_ORDER.surt.indexOf('leap')});
  hereAt(x+face*200);P.face=-face;testStep(56);P.inv=0;P.hp=P.chip=maxHp();
  f.pick();
  check('Готовит прыжок',waitFor(()=>f.state==='wind'&&f.anim>.77));
  testShot('forge-ready-'+face);
  check('Кромка клинка видна при замахе',V.h<160||tip>=-2);
  check('Отрыв от настила',waitFor(()=>f.state==='attack'));
  let lowHead=Infinity,lowTip=Infinity,top=Infinity;
  for(let i=0;i<20&&f.anim<.295;i++){
    testStep();head=tip=crown=undefined;drawFrame(1/60);
    top=Math.min(top,crown);
    lowHead=Math.min(lowHead,head);lowTip=Math.min(lowTip,tip);
    if(i===5||i===8)__save(cv,'forge-rise-'+face+'-'+i);
  }
  check('Глаза и клинок Сурта в кадре',V.h<160||lowHead>17&&lowTip>-3);
  check('Верх силуэта при прыжке '+face,V.h<160||top>=-1);
  const blade=f.x+face*(a.tip[0]-a.rx);
  check('Удар у метки',P.hp<maxHp()&&Math.abs(f.y-ground(f.x))<.1&&
    Math.abs(f.lastStamp-blade)<2&&Math.abs(blade-f.x-139*face)<2);
}
check('Плавный просвет, здоровье читается',fade<.12&&dimmest>.38);
if(V.h>=160&&V.h<=188&&V.w>=300&&V.w<=420)
  check('Нет заслона у левого края',dimmest<.75);
Actor.prototype.paint=paint;g.drawImage=draw;
