G.taken.jump=G.taken.parry=G.taken['guide-barrows']=1;
G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("barrows",4188);
const s=northR();
s.bands=[];
let f=G.foes.find(v=>v.heap);
const home=f.home;
G.foes=[f];G.god=false;P.hp=P.chip=maxHp();P.st=maxSt();P.flasks=flaskMax();
const enter=(d,range)=>{
  f=sagaFoe('heap',home,{face:d});
  G.foes=[f];s.bones=[];G.hurls=[];G.waves=[];
  P.hp=P.chip=maxHp();P.st=maxSt();P.inv=0;
  pSet('move');hereAt(home+range*d);P.face=-d;G.cards=[];G.banner=G.tip=G.hint=null;
  f.aware=true;f.face=d;f.set('alert');f.vx=0;
};

// Измеряем точку крепления по нарисованной цепи в основном буфере.
const bar=volBar,chain=[];
volBar=function(a,b,r,z,m){
  if(m===MO.i&&r===1.15&&z===.88&&VOL.h===f.buf.h)chain.push([f.wx(b[0]),f.wy(b[1])]);
  return bar.apply(this,arguments);
};
for(const face of [-1,1]){
  enter(face,90);drawFrame(1/60);
  for(let n=1;n<=4;n++){
    if(n===1)waitFor(()=>f.t>=.17);
    if(n===2)waitFor(()=>f.t>=.71);
    if(n===3){f.begin(MT.smash);waitFor(()=>f.t>.79);}
    if(n===4){f.kneel();waitFor(()=>f.t>.63);}
    chain.length=0;drawFrame(1/60);
    check('Цепей на поясе — '+(5-n),chain.length===5-n);
    const [x,y]=chain.at(-1);
    f.hurt({dir:-face,dmg:109,poise:0,w:1,cut:11});
    const q=s.bones.at(-1),v=skullFlight(q);
    check('Череп №'+n+' слетает с оборванной цепи',f.L.lost===n&&q.shed&&Math.hypot(v[0]-x,v[1]-8-y)<.1);
    testStep();testShot('pendant-'+face+'-'+n);testStep(13);
  }
  testStep(20);
  check('Четыре черепа упали на землю',s.bones.length===4&&s.bones.every(q=>q.shed&&q.t>=q.drop&&q.y===ground(q.x)));
}
volBar=bar;
