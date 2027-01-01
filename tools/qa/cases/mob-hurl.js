G.taken.jump=G.taken.parry=G.taken['guide-barrows']=1;
G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("barrows",4188);
const s=northR();s.bands=[];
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

const loft=volLoft;
let held;
volLoft=function(r,m){
  if(m===HR.s&&VOL.h===f.buf.h){
    const [x,y]=r[2].c;
    held=[f.wx(x),f.wy(y)];
  }
  return loft.apply(this,arguments);
};
for(const face of [-1,1]){
  enter(face,169);testStep(17);drawFrame(1/60);
  f.set('hurl');waitFor(()=>f.t>=.46);
  testShot('heap-pick-'+face);
  check('Камень взят из осыпи у ступней',held&&Math.abs(held[0]-f.x-face*26)<2&&Math.abs(held[1]-f.y+9)<2);
  waitFor(()=>f.t>1.16);
  testShot('heap-swing-'+face);
  const x=f.x+face*38,y=f.y-78;
  check('Кисть проходит замах к цели',Math.hypot(held[0]-x,held[1]-y)<6);
  held=null;testStep();testShot('heap-held-'+face);
  check('Камень доведён до точки броска',held&&Math.hypot(held[0]-x,held[1]-y)<1);
  held=null;testStep();testShot('heap-flight-'+face);
  const q=G.hurls[0];
  check('Ладонь выпустила один камень',!held&&G.hurls.length===1&&q.kind==='rock'&&q.src===f&&
    Math.hypot(q.x-q.vx*q.t-x,q.y-q.vy*q.t-y)<.1);
  testStep(5);testShot('heap-fall-'+face);
  check('Камень долетел и ранил рыцаря',waitFor(()=>P.hp<maxHp(),60)&&q.met);
}
volLoft=loft;
