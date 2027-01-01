/* После победы открытый проход можно видеть и с обратной стороны.
   Перед проверкой подождём, пока камера займёт место над дорогой. */
G.roam=true;G.fires.fill(true);G.taken.jump=G.taken.parry=1;
G.embers=G.shown=7401;
for(const id of __areas.length?__areas:Object.keys(LINTELS)){
  G.taken['guide-'+id]=G.won[id]=true;
  const mid=LANDS[id].things.PASS.mid;
  await testPlace(id,mid);G.foes=[];
  if(DEEP){check('своя камера для подземелий '+id,lintelRise()===0);continue;}
  const {crest}=W.jamb;
  const s=northR();
  s.storm=s.gustT=99;
  G.won[id]=G.bossDead=true;G.inBoss=false;G.passK=0;
  let top=999,bot=999;
  for(const [i,d] of [-144,-83,-12,64,122].entries()){
    hereAt(mid+d);P.face=d>=0?-1:1;
    testStep(84);drawFrame(.04);
    const a=V.gy+V.eh+PASS.eye+52-crest,b=V.h-V.gy-V.eh-P.y;
    if(Math.abs(P.x-(mid+d))>8||G.inBoss)throw Error('не на дороге '+[id,d,P.x,G.inBoss]);
    top=Math.min(top,a);bot=Math.min(bot,b);
    stillShot('sight-'+id+'-'+i);
  }
  console.log(id,'верх и низ',rn(top),rn(bot));
  check('весь герб и обе ноги '+id,top>=1&&bot>=24);
  if(V.land&&V.h>=160)check('не заслоняет счётчик '+id,top>=18);
  G.inBoss=true;check('не подменяет камеру поединка',!lintelRise());G.inBoss=false;
}
