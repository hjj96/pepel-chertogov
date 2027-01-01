/* Огонь из-под меча, в том числе когда за спиной уже нет места
   для замаха. Опора до прыжка по двум щиколоткам из реальной позы. */
G.taken.jump=G.taken.parry=G.taken['guide-forge']=1;
G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("forge",2922);G.roam=true;P.inv=0;G.god=false;
const s=northR(),f=G.foes.find(v=>v.saga==='surt');
G.foes=[f];BAG.arms.push('winter','moon');P.st=maxSt();P.hp=P.chip=maxHp();
use('Войти');check('арена',waitFor(()=>G.inBoss&&P.state==='move'&&f.state==='move',290));
wield('winter');
const look=LOOK.sgSurt,draw=look.draw;
let tip,hand,ankle;
look.draw=(b,x,y,...args)=>{
  const m=draw(b,x,y,...args);
  if(y>32){
    tip=f.x+f.face*(m.tip[0]-x);hand=f.x+f.face*(m.hand[0]-x);
    ankle=Math.max(m.bone.leg1[1][1],m.bone.leg2[1][1])-y;
  }
  return m;
};
for(const face of [-1,1])for(const [action,dist] of [['swing',88],['rush',165],['leap',200]]){
  const edge=face<0?ARENA.x0:ARENA.x1,px=edge-face*16,x=px-face*dist;
  const key=action+face;
  f.begin('recover',12);s.bolts=[];s.marks=[];f.lastStamp=null;
  Object.assign(f,{x,y:ground(x),face,beat:NORTH_ORDER.surt.indexOf(action==='rush'?'swing':action)});
  hereAt(px);P.face=-face;testStep(56);P.inv=0;P.hp=P.chip=maxHp();
  f.pick();
  check('Готовит '+key,f.action===action&&waitFor(()=>f.state==='wind'&&f.anim>.77));
  drawFrame(1/60);
  if(action==='leap')check('Отталкивается от пола',ankle>=-8&&f.y===ground(x));
  check('Удар '+key,waitFor(()=>f.state==='attack'&&f.anim>=.295));
  tip=undefined;testShot('forge-wall-'+key);
  check('Остриё у метки '+key,Math.abs(tip-f.lastStamp)<.2&&P.hp<maxHp()&&
    s.marks.some(m=>m.slag&&Math.abs(m.x-tip)<.2));
  waitFor(()=>f.anim>=.94);testShot('forge-press-'+key);
  check('Клинок внутри арены',Math.abs(tip-edge+3*face)<.2&&(tip-hand)*face>13);
}
for(const face of [-1,1]){
  const edge=face>0?ARENA.x0:ARENA.x1,x=edge+face*36;
  f.begin('recover',12);s.bolts=[];s.marks=[];
  Object.assign(f,{x,y:ground(x),face,beat:0});
  hereAt(x+face*99);testStep(56);f.pick();
  waitFor(()=>f.state==='wind'&&f.anim>.94);
  testShot('forge-back-'+face);
  check('Замах у ворот',Math.abs(tip-edge-3*face)<.2&&(hand-tip)*face>13);
}
look.draw=draw;
