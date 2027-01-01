G.taken.jump=G.taken.parry=G.taken['guide-harvest']=1;
G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("harvest",438);
let f=G.foes.find(v=>v.reaper);
const home=3486;
const enter=(d,range)=>{
  f=sagaFoe('reaper',home,{face:d});
  G.foes=[f];G.hurls=[];G.waves=[];
  P.hp=P.chip=maxHp();P.st=maxSt();P.inv=0;G.god=false;
  pSet('move');hereAt(home+range*d);P.face=-d;G.cards=[];G.banner=G.tip=G.hint=null;
  f.aware=true;f.face=d;f.set('alert');f.vx=0;f.cool=2;
};

// Проверяем всю изогнутую кромку на склоне, включая поворот ребром.
function blade(){
  const {W,wa,wl,H1,H2}=rigOf(0,0,f.lastP,f.L),b=W.b,c=Math.cos(wa),s=Math.sin(wa);
  const slip=Math.abs((H2[0]-H1[0])*s-(H2[1]-H1[1])*c);
  let edge=-Infinity,depth=-Infinity;
  for(let i=0;i<b.d.length;i++)if(b.d[i]){
    const u=(i%b.w+.5-W.px)*wl,v=(i/b.w|0)+.5-W.py;
    const x=H1[0]+u*c-v*s,y=H1[1]+u*s+v*c;
    if(x+f.rx<1||x+f.rx>=f.buf.w-1||y+f.ry<1||y+f.ry>=f.buf.h-1)throw Error('Коса вышла за край холста');
    edge=Math.max(edge,x);depth=Math.max(depth,y-f.lastP.low(x));
  }
  return {edge,depth,slip};
}
for(const face of [-1,1]){
  enter(face,61);testStep(16);drawFrame(1/60);
  f.begin(RYE_SWING);f.trick=null;
  let gap=0,under=0,reach=Infinity;
  for(let j=1;j<=82;j++){
    testStep();
    if([24,36,41,57].includes(j))testShot('reaper-'+face+'-'+j);else f.draw();
    const {edge,depth,slip}=blade();
    if(f.t>.15){gap=Math.max(gap,slip);under=Math.max(under,depth);}
    if(f.t>=RYE_SWING.from&&f.t<=RYE_SWING.to)reach=Math.min(edge,reach);
  }
  check('Обе руки держат древко, лезвие над полом',gap<.5&&under<2);
  check('Урон только с косой впереди',reach>55&&reach<75&&P.hp<maxHp());
  f.fell(-1,37);testStep(27);testShot('reaper-down-'+face);blade();
}
enter(1,56);testStep(16);drawFrame(1/60);
f.begin(RYE_SWING);f.trick=null;
testStep(29);press('jump');testStep(14);testShot('reaper-jump');
check('Прыжок через низкую косу',P.air&&P.hopped&&P.hp===maxHp());
