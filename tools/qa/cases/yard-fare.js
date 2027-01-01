/* На Погосте удар монетой не поднимает скелеты и не считается
   четвёртым колоколом. Можно дойти сюда, не трогая ни один. */
G.roam=true;G.god=false;G.taken.jump=G.taken.parry=1;G.fires.fill(true);
const before=localStorage.getItem(KEY);
await testPlace("barrows",5000);G.walk.barrows=[0,5860];G.known.barrows=1;
const T=G.taken,s=northR();
s.bands=[];G.foes=[];
const spot=yardFare(s),start=spot.x-34;
function atGate(){
  hereAt(start);G.passK=1;s.legendT=0;
}
check('монета не выдаёт загадку на старте',!yardMarks().length&&yardRoute()===-1);
northMark('harvest',879,0,'У ржи');
atGate();stillShot('fare-asleep');
press('light');testStep(16);
check('слышен удар по монете',s.fare&&T.yardFare&&northTaleSeen('barrows'));
check('монета не будит могилы',!T.bellCount&&!s.rings&&!G.foes.length);
check('сохранил поставленную вручную метку',northPin()?.id==='harvest');
let lo=spot.x,hi=lo;
for(let i=0;i<130;i++){
  const {x,y,u,v}=yardFare(s);
  lo=Math.min(lo,x);hi=Math.max(hi,x);
  if(Math.abs(Math.hypot(x-u,y-v)-13)>.72)throw Error('разрыв шнурка');
  if(i===7)stillShot('fare-strike');
  testStep();
}
check('медяк качнулся в обе стороны и затих',lo<spot.x-1&&hi>spot.x+1&&yardFare(s).x===spot.x);
function ring(i){hereAt(YARD_BELLS[i]);use('колокол');testStep(49);}
ring(1);check('второй раньше первого гасит все щиты',yardRoute()===0&&!T.bellCount);
for(const [i,x] of YARD_BELLS.entries()){
  const form=document.createElement('div');northAtlasTale('barrows',form);
  check('подсказка '+i,form.textContent.includes(YARD_ETCH[i]));
  const button=form.querySelector('button');button.click();
  check('отмечен ближайший по порядку колокол '+i,northPin()?.x===x);
  northChartTap('barrows',x,0,chPlace('barrows',x,0));
  check('выбор на местной карте '+i,CHART.selected?.x===x&&CHART.selected.label.includes(YARD_ETCH[i]));
  ring(i);
  check('правильно прозвучал '+i,T.bellCount===i+1);
  atGate();stillShot('fare-'+i);
}
const gift=northOre();testStep(61);press('light');testStep(35);
check('единственная награда, все щиты горят',northTaleDone('barrows')&&gift===northOre()&&yardMarks().every(q=>q[3]==='tale')&&yardRoute()===-1);
const record=readSave(null,ROAM_KEY);
check('свободная прогулка сохранена отдельно',record?.taken?.yardFare&&record.taken.bellCount===3&&before===localStorage.getItem(KEY));
G.calm=true;const c=yardFare(s);
check('в спокойном режиме монета не качается',c.x===c.u&&c.y===c.v+13);
Object.defineProperty($id("chart").parentElement,'clientWidth',{value:850,configurable:true});
showChart("barrows");drawChart(.05);__save($id('chart'),'fare-map');
