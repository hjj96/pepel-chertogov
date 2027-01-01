G.taken.jump=G.taken.parry=G.taken['guide-harvest']=1;
await testPlace("harvest",2290);
const s=northR(),f=G.foes.find(v=>v.school==='rune');
G.god=false;s.legendT=0;G.foes=[f];f.aware=true;
function volley(mage,spell,d){
  P.inv=0;P.hp=P.chip=maxHp();
  hereAt(mage.x+d*118);G.foes=[mage];mage.face=d;mage.cool=0;mage.aware=true;
  testStep();
  check(spell+' · начал читать',mage.state==='chant'&&mage.spell===spell);
  testStep(50);
  // Грозу впервые рисуем только в кадре вылета, после смены стороны.
  if(spell!=='storm')stillShot('mage-'+spell+'-wind');
  for(let i=0;i<17&&mage.state==='chant';i++){
    testStep();
    if(spell!=='storm'&&mage.t>mage.castT-.08)mage.draw();
  }
  stillShot('mage-'+spell+'-cast');
  const a=mage.wx(mage.hand2[0]),b=mage.wy(mage.hand2[1]);
  if(spell==='ice'){
    const q=s.marks.filter(m=>m.src===mage);
    check('рука у земли',Math.abs(b-ground(a))<10);
    check('три метки под ногами',q.length===3&&q.every((m,i)=>m.x===mage.targetX+36*(i-1)&&m.dmg===17));
  }else{
    const shots=s.bolts.filter(v=>v.src===mage);
    check(spell+' · число снарядов',shots.length===(spell==='fire'?3:1));
    for(const v of shots){
      const offset=Math.hypot(v.x-v.vx*v.age-a,v.y-v.vy*v.age-b);
      check(spell+' · вылет из ладони, смещение '+offset.toFixed(1),offset<4&&v.kind===spell&&v.vx*d>0);
    }
  }
  testStep(7);stillShot('mage-'+spell+'-away');
  check(spell+' · реальный урон',waitFor(()=>P.hp<maxHp(),60));
  mage.cool=4;
  check('восстановил стойку',waitFor(()=>P.state==='move'&&G.stop<=0,120));
  testStep(30);
}
for(const [spell,d] of [['fire',-1],['ice',1],['storm',-1]])volley(f,spell,d);
const x=f.x;
for(const [r,spell,d] of [['seer','venom',1],['puppet','blood',-1]])volley(sagaFoe(r,x),spell,d);
for(const d of [-1,1]){
  f.face=d;f.spell='fire';
  for(let n=1;n<38;n++){
    P.x=f.x+d*n;const p=northCastOrigin(f);
    if((p.x-f.x)*d<0||(P.x-p.x)*d<.99)throw Error('бросок через спину на '+n);
  }
  check('в упор перед героем '+d,true);
}
