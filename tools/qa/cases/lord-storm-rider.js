/* Копьё Хлоррити: с седла разряд летит от поднятого острия, на земле каждый
   удар бьёт туда, где видно остриё. Меряем в тех же шагах, которыми идёт бой. */
G.taken.jump=G.taken.parry=G.taken['guide-storm']=1;
G.fires.fill(true);G.lv={hp:9,st:5,str:8};
await testPlace('storm',2593);
const s=northR(),f=G.foes.find(v=>v.saga==='thunder');
G.foes=[f];testStep(16);use('Войти');
check('Змей поднялся',waitFor(()=>G.inBoss&&f.state==='move',420));
const w=f.serpent,mid=(ARENA.x0+ARENA.x1)/2;
const fresh=()=>{pSet('move');P.vx=0;P.hp=P.chip=maxHp();P.st=maxSt();P.inv=0;G.god=false;};
for(const side of [-1,1]){
  f.begin('move',1);s.bolts=[];s.marks=[];
  for(let i=0;i<70;i++){f.cd=9;P.inv=9;hereAt(mid+side*60);testStep();}
  fresh();hereAt(mid+side*60);P.inv=9;duelGo(f,'bolt');f.surge=9;
  let b=null,tip=null;
  check('Метнул с седла '+side,waitFor(()=>{drawFrame(1/60);if(!b){const r=sagaLordArt.rig(f);tip=[w.seat[0]+f.face*r.tip[0],w.seat[1]-r.tip[1]];b=s.bolts[0];}return b;},120));
  const gap=Math.abs(b.x-tip[0]);
  check('Разряд рядом с копьём '+side+' '+gap.toFixed(0),gap<62&&-b.y>40&&Math.sign(b.vx)===Math.sign(P.x-f.x));
  testShot('storm-rider-'+side);
}
/* на землю */
s.bolts=[];s.marks=[];f.begin('move',1);northWound(f,rn(f.hp-f.hpMax*.5)+3);
check('Уже на земле',waitFor(()=>f.phase===2&&f.landed&&f.state==='move',260));
f.poise=f.poiseMax=1e6;
const M=DUEL.thunder.moves,at=(k,d,side)=>{
  let hit=false,far=-99;fresh();f.begin('move',1);f.cd=9;f.x=mid-side*(d/2);f.y=ground(f.x);f.face=side;hereAt(f.x+side*d);P.face=-side;
  duelGo(f,k);f.surge=9;f.wait=f.wait0=0;const hp=P.hp;
  for(let i=0;i<170&&f.action===k&&(f.state==='wind'||f.state==='attack');i++){
    /* рыцарь стоит ровно на этой дальности до самого касания */
    const face=M[k].through?side:f.face;
    if(!hit&&!M[k].through){P.x=f.x+face*d;P.y=ground(P.x);P.vx=0;}
    testStep();if(k==='slam')s.things.length=0; /* бегущая искра бьёт дальше копья, её здесь не считаем */
    drawFrame(1/60);
    if(P.hp<hp)hit=true;
    if(f.state==='attack'&&f.action===k){
      const u=f.anim,h=M[k].hits[0],from=h.at,to=h.at+(h.win||.04)/M[k].act;
      const r=sagaLordArt.rig(f);if(u>=from-.02&&u<=to+.02&&r?.tip)far=Math.max(far,r.tip[0]);
    }
  }
  s.things.length=0;return {hit,far};
};
for(const side of [-1,1])for(const k of ['jab','jab2','jab3','reap','slam']){
  const hi=duelVal(M[k].hi,f),a=at(k,hi-2,side);
  check(k+' достаёт у острия '+side+' остриё '+a.far.toFixed(0)+' зона '+(hi+7),a.hit&&Math.abs(a.far-hi-7)<14);
  const b=at(k,Math.max(a.far,hi+7)+16,side);
  check(k+' не бьёт дальше острия '+side,!b.hit);
}
