await testPlace("wild",165);
const T=G.taken,s=northR(),troops=G.foes,guards=G.traps;
s.once.wolf=1;T.jump=T.parry=1;G.foes=[];G.banner=null;
check('сторожевые сосны',troops.length>=28&&G.props.length>=90);
const z=G.props.filter(p=>p.k==='pitch');
check('восемь чашек',z.length===8);
function jump(x,h,dir,l){
  hereAt(x,h);
  I.kl=dir<0;I.kr=dir>0;I.press('jump');testStep(2);I.release('jump');
  waitFor(()=>!P.air&&P.state==='land',100);
  I.kl=I.kr=false;
  check('прыжок от '+x+' в сторону '+dir,P.state==='land'&&!P.air&&!inPit(P.x)&&(l?P.x>l.x0-2&&P.x<l.x1+2&&-P.y===l.h:!l&&Math.abs(P.x-x)>60));
}
for(const [i,l] of LEDGES.entries())if(i<3||i===6){
  const n=LEDGES[i+1];jump(l.x1-10,l.h,1,n);jump(n.x0+10,n.h,-1,l);
}
for(const p of PITS)for(const d of [1,-1]){
  const a=d>0?p.x0-10:p.x1+10;
  jump(a,null,d);
  check('на том берегу',d>0?P.x>p.x1:P.x<p.x0);
}
for(const l of LADDERS){
  hereAt(l.x);use('подняться');
  check('верх помоста '+l.x,waitFor(()=>P.state==='move'&&Math.abs(P.y+l.h1)<1));
  if(l.x===846)stillShot('wild-sentry');
  use('спуститься');check('к основанию '+l.x,waitFor(()=>P.state==='move'&&Math.abs(P.y-ground(P.x))<2));
}
hereAt(373);press('light');testStep(54);
check('капкан разряжен ударом',guards[0].s==='shut'&&!P.held);
hereAt(guards[1].x);check('в капкане',P.held?.q===guards[1]);testStep(113);check('на воле',!P.held);
const resin=x=>{hereAt(x-34);P.face=1;press('light');testStep(71);};
for(const x of SYRUP.slice(0,5))resin(x);
check('запас смолы',s.pitch===5&&tapCount()===5);
hereAt(WATCH_HOME-23);use('Това');clickText('показать дом');stillShot('wild-tova');
check('метка сруба',northPin().x===WATCH_CALL);
G.foes=troops.filter(f=>f.type==='warg'&&f.home>=2440&&f.home<2740);
s.once.wolf=0;hereAt(2399);testStep(217);stillShot('wild-torch');
check('наступила ночь',s.dark>.9&&s.gleam>0&&s.wolf>11);
testStep(1174);check('конец часа',s.wolf===0&&s.dark<.1);G.foes=[];
hereAt(2370);testStep(41);check('нет второй ночи',s.wolf===0);
resin(SYRUP[5]);hereAt(3240);testStep(88);stillShot('wild-ash');
hereAt(WATCH_CALL);use('разгрести');check('в золе слишком горячо',!T.hornlet);
hereAt(3344);press('light');testStep(22);stillShot('wild-wet');testStep(48);
check('сбита бадья',s.tub&&s.ash>0&&T.hornShown&&!(elOn(P,'fire')>0));
hereAt(WATCH_CALL-16);use('свистульку');testStep(18);check('найден свисток',T.hornlet&&northPin().x===WATCH_DEN);
resin(SYRUP[6]);hereAt(4521);testStep(95);use('присесть');check('лисёнок показался',T['tale-wild']);testStep(38);stillShot('wild-fox');
hereAt(WATCH_DEN-28);use('свистнуть');testStep(80);stillShot('wild-cub');
use('ремешок');testStep(58);stillShot('wild-escape');testStep(222);
check('щенок на свободе',T.pupSafe);
resin(SYRUP[7]);check('подарок за смолу',T.pitchGift&&tapCount()===8);
hereAt(WATCH_HOME-58);use('почесать');testStep(96);stillShot('wild-home');
hereAt(WATCH_HOME-24);use('Това');const relics=northRelics();clickText('свёрток');
check('дар Товы',T.pupThanks&&northRelics()===relics+1);
const vig=troops.find(f=>f.home===982);G.foes=[vig];hereAt(787);
for(let n=0;n<6&&!LEDGES0[0].off;n++){
  stride(787);P.face=1;press('light');testStep(48);
}
testStep(81);stillShot('wild-broken');
check('складной дозор',LEDGES0[0].off&&LADDERS[0].off&&!vig.ledge&&G.chests[0].h<32);
showChart('wild');__save(CHART.cv,'wild-map');
check('двор на карте',CHART.marks.some(o=>o.s==='roof'));
