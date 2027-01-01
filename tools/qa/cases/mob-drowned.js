G.taken.jump=G.taken.parry=G.taken['guide-holm2']=1;
G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("holm2",1835);
let f;
const home=1908;
G.seen.fend=G.seen.foil=true;
const enter=(d,range)=>{
  f=sagaFoe('drowned',home,{face:d});
  northR().helmsman=f;f.wetT=Infinity;G.foes=[f];G.hurls=[];G.waves=[];
  P.hp=P.chip=maxHp();P.st=maxSt();P.inv=0;G.god=false;
  pSet('move');hereAt(home+range*d);P.face=-d;G.cards=[];G.banner=G.tip=G.hint=null;
  f.aware=true;f.face=d;f.set('alert');f.vx=0;f.cool=2;
};

// Проверяем концы обеих лап, кристаллы и кольцо до отсечения о настил.
function anchor(){
  const p=f.lastP,{W,wa,wl,H1,H2,two}=rigOf(0,0,p,f.L),b=W.b,c=Math.cos(wa),s=Math.sin(wa);
  if(two===1&&Math.abs((H2[0]-H1[0])*s-(H2[1]-H1[1])*c)>.5)throw Error('Разошёлся хват');
  let low=-Infinity,foot=0;
  for(let i=0;i<b.d.length;i++)if(b.d[i]){
    const u=(i%b.w+.5-W.px)*wl,v=(i/b.w|0)+.5-W.py;
    const x=H1[0]+u*c-v*s,y=H1[1]+u*s+v*c,d=y-p.low(x);
    if(x+f.rx<1||x+f.rx>=f.buf.w-1||y+f.ry<1||y+f.ry>=f.buf.h-1)throw Error('Якорь за краем холста');
    if(d>low){low=d;foot=x;}
  }
  if(low>3)throw Error('Якорь под настилом '+low);
  return {low,foot};
}
for(const face of [-1,1]){
  enter(face,54);testStep(16);drawFrame(1/60);
  const a=face<0?HU.chop:HU.hew;
  if(face>0){f.rage();f.hp=f.hpMax*.39;testStep(64);drawFrame(1/60);}
  f.start(a);f.trick=null;
  let hit;
  for(let i=0;i<88&&!f.boomed;i++){
    testStep();
    if(f.boomed||i===23)testShot('drowned-'+face+'-'+i);else f.draw();
    hit=anchor();
  }
  check('Лапа у места удара',f.boomed&&P.hp<maxHp()&&Math.abs(hit.foot-(a.reach-6))<5&&Math.abs(hit.low)<2);

  enter(face,23);f.rage();f.hp=f.hpMax*.4;testStep(70);drawFrame(1/60);
  f.fend(1,true);
  for(let i=0;i<15;i++){testStep();f.draw();anchor();}
  testShot('drowned-fend-'+face);
  check('В ярости поднял якорь навстречу удару',f.lastP.noShield&&f.wx(f.tip[0])*face>f.x*face+19);
  press('light');
  check('Отбил и перешёл к рубящему',waitFor(()=>f.state==='foil'&&P.state==='rebuff',28)&&waitFor(()=>f.atk===HU.hew&&f.state==='atk',26));
  f.start(HU.whirl);f.trick=null;
  let turned=false;
  for(let i=0;i<88;i++){
    testStep();f.draw();anchor();
    if(!turned&&f.lastP.flip&&f.lastP.ring){turned=true;testShot('drowned-turn-'+face);}
  }
  check('Двуручный разворот',turned);
  f.bar=1;G.seen.broke=3;breakStance(f,-face);testStep(16);testShot('drowned-stun-'+face);
  check('Один камень и отсчёт оглушения',BS.b===f&&f.up===undefined&&f.state==='stun'&&f.leanP>0);
  f.fell(-face,48);testStep(35);testShot('drowned-down-'+face);anchor();
}
