G.taken.jump=G.taken.parry=G.taken['guide-delta']=1;
await testPlace("delta",2492);
const f=G.foes.find(v=>v.school==='mirror'),s=northR();
G.god=false;G.foes=[f];f.aware=true;f.cool=0;f.face=f.toP();
P.inv=0;P.hp=P.chip=maxHp();
function triple(q,name){
  testStep(67);s.legendT=0;stillShot(name+'-wind');
  check('появились оба отражения',waitFor(()=>G.foes.filter(v=>v.owner===q&&!v.dead).length===2,12));
  stillShot(name+'-ice');
  const group=G.foes.filter(v=>v===q||v.owner===q).sort((a,b)=>a.x-b.x);
  check('один жест',group.every(v=>v.state==='chase'&&v.castAt===q.castAt&&Math.abs(v.wy(v.hand2[1])-v.y)<10));
  check('все на земле',group.every(v=>v.x>=q.lo&&v.x<=q.hi&&Math.abs(v.y-v.floor(v.x))<.5));
  check('без наложения',group[1].x-group[0].x>65&&group[2].x-group[1].x>65);
  return group.filter(v=>v.fake);
}
const copies=triple(f,'mirrors');
let blink=false,open=false;
for(let i=0;i<149;i+=3){
  testStep(3);
  for(const a of G.foes)a.draw();
  if(!f.eyes.length&&!blink){
    stillShot('mirrors-blink');
    check('моргнул только настоящий',copies.every(a=>a.eyes.length===4));
    blink=true;
  }else if(f.eyes.length===4)open=true;
}
stillShot('mirrors-step');
check('глаза открываются',blink&&open);
check('отступившие не слились',copies.every(v=>Math.abs(v.x-f.x)>50));
check('ледяные шипы ранят',P.hp<maxHp());
const hp=f.hp;
northWound(copies[0],3);
check('ложная цель пропала',copies[0].dead&&!copies[1].dead&&f.hp===hp);
northWound(f,8);
check('удар по колдуну разрушил отражения',f.hp<hp&&copies[1].dead);
for(const [x,cycle] of [[2510,2],[2676,1]]){
  const q=sagaFoe('mirror',x,{lo:2510,hi:2676,aware:true});
  q.cycle=cycle;q.cool=0;G.foes=[q];s.marks=[];
  hereAt(2482);P.inv=0;P.hp=P.chip=maxHp();
  const a=triple(q,'mirrors-'+x);
  check('не выходят за ограду '+x,a.every(v=>v.lo===q.lo&&v.hi===q.hi));
}
