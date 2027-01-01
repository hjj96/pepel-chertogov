// Полностью — FRAMES=1 node run.cjs props-doors
// По земле отправления — AREAS=barrows,shipcrypt node run.cjs props-doors
// Сначала возвращаем управление, затем проверяем свободный проход.
// На принимающей стороне остаются торговцы и живой гарнизон.
G.god=false;G.roam=false;G.fires.fill(true);
Object.assign(G.taken,{'house-snorri':1,jump:1,night:1,parry:1,dry:1,dam:1,fordHeld:1});
for(const k in LANDS)G.won[k]=true;
for(const [id,to,via,porch] of [
  ['inn','road'],['wild','forest'],['bone','tomb'],['mine2','mine',91],
  ['prison','bone'],['storm','isles'],['throne','forge',null,true],
  ...GRAVES.exits.map(x=>['shipcrypt','barrows',x]),
  ...YARD_GATES.map(x=>['barrows','shipcrypt',x])
]){
  if(__areas.length&&!__areas.includes(id))continue;
  const e=LANDS[id].exits.find(q=>q.to===to&&(via==null||q.x===via));
  G.won[to]=!porch;
  G.lastFire=northFires(id)[0].i;
  await testPlace(id,e.x);G.foes=[];
  if(id==='barrows')northR().bands=[];
  hereAt(e.x,e.h||undefined);
  check('подсказка у порога '+id+' → '+to,G.prompt?.x===e.x&&exitAt()===e);
  if(porch){
    G.fires[northFires(to).at(-1).i]=false;
    P.hp-=13;P.flasks--;
  }
  const hp=P.hp,n=P.flasks,last=G.lastFire;
  press('use');await travelTo(to);
  const x=P.x;
  testStep(365);
  const struck=G.foes.some(f=>!f.dead&&f.aware&&Math.abs(f.x-x)<155&&Math.abs(f.y-P.y)<76);
  check('есть время осмотреться',!struck&&P.hp===hp&&P.state==='move'&&
    P.x===x&&!exitAt()&&!P.air&&Math.abs(P.y-floorY(P.x,P.y,null))<3);
  if(porch){
    const f=northFires(to).at(-1);
    check('у завесы огонь не зажёгся',!G.bossDead&&x===f.x+SEAT&&P.flasks===n&&!G.fires[f.i]&&G.lastFire===last);
    G.fires[f.i]=true;
  }
  stillShot('props-door-'+id+'-'+to+'-'+e.x);
  if(to==='barrows'){
    I.kl=true;
    const awake=waitFor(()=>G.foes.some(f=>f.type==='bones'&&f.aware&&Math.abs(f.x-P.x)<100),80);
    I.kl=false;
    check('ряд проснулся по шагам',awake);
  }
  G.won[to]=true;
}
