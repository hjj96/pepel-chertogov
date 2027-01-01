G.taken.jump=G.taken.parry=G.taken['guide-barrows']=1;
await testPlace("barrows",2138);
const f=G.foes.find(v=>v.school==='dark'),s=northR();
G.foes=[f];s.bones=[];s.bands=[];
G.god=false;P.inv=0;P.hp=P.chip=maxHp();
f.aware=true;f.cool=0;f.face=f.toP();
function shot(name){
  G.banner=G.tip=G.hint=null;G.cards=[];s.legendT=0;
  testShot('gloom-'+name);
}
function face(name){
  shot(name);
  if(P.lastP.face==='shut'){testStep(9);shot(name);}
  const x=P.wx(P.head[0])-V.ex,y=P.wy(P.head[1])+V.gy+V.eh+(P.lag||0);
  const a=g.getImageData(rn((x-8)*V.q),rn((y-8)*V.q),17*V.q,17*V.q).data;
  let warm=0;
  for(let i=0;i<a.length;i+=4)if(a[i]>137&&a[i+1]>112&&a[i+2]<a[i]-18)warm++;
  check(name+' · глаза в темноте',warm>=2*V.q*V.q&&s.dark>.95);
}
testStep(56);shot('wind');
testStep(30);shot('dimming');
testStep(42);
check('Гаситель поднял тьму',f.aura>0&&s.dark>.95);
for(const [i,name] of Object.keys(WEAR.head).entries()){
  putOn('head:'+name);P.face=i%2?-1:1;
  testStep(3);drawFrame(1/20);testStep(9);
  face(name);
}
putOn('head:great');P.face=-1;
press('jump');testStep(16);
check('в воздухе',P.air&&P.y<ground(P.x)-30);face('jump');
testStep(25);shot('land');
check('тьму можно прервать',northWound(f,8)==='hit'&&!f.aura);
testStep(85);shot('clear');check('просветлело',s.dark<.01);
