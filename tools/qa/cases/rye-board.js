// Точка на рычаге меняет этаж вместе с рычагом.
// Зерно, мука, вода и шляпа остаются по ту сторону тумана до разведки.
await testPlace("harvest",430);
const id='harvest',D=CHLAND[id],m=D.M,T=G.taken,c=$id('chart'),s=northR();
G.foes=[];G.taken.jump=1;
Object.defineProperty(c.parentElement,'clientWidth',{value:1080,configurable:true});
const shot=name=>{showChart(id);drawChart(.05);__save(c,'rye-board-'+name);};
const at=(x,dy=3,h=0)=>{
  const [u,v]=chSpot(id,x,h);
  const a=D.tap(u,v-dy);
  northChartTap(id,x,h,a,false);
  return CHART.selected;
};
G.walk.harvest=[0,544];
shot('start');
check('только у перепутья',at(433,6)?.label.includes('сноп')&&!at(1370,40)&&!at(2110,14)&&!at(RYE_WELL,15));
G.roam=true;G.fires.fill(true);G.known.harvest=1;
hereAt(408);
const undamaged=D.art();
for(let i=0;i<3;i++){press('light');testStep(49);hereAt(413);}
check('срез',T.millGrain&&s.grain.size>=12);
const after=D.art();
let n=0;
for(let j=0;j<m.h;j++)for(let i=rn(chX(m,360));i<chX(m,467);i++)if(undamaged.get(i,j)!==after.get(i,j))++n;
check('на листе видно скошенное',n>9);
shot('grain');
for(const f of northFires(id)){
  const [x,y]=chSpot(id,f.x,0);
  check(f.name,!D.tap(x,y-4)&&chHitFire(CHART,x,y-4,9)===f.i);
}
for(const [k,x] of refugeVisitors(id)){
  check('караван',at(x,8)?.label.includes('Снорри'));
  const [goat]=refugeHitch(x,ground(x),false),p=at(goat,4);
  check('колокольчик на вьюке ведёт к Снорри',p?.x===x&&p.label.includes('Грохотун'));
}
for(const q of northPrizes(id))check('находка '+q.x,at(q.x,trackStar(id,q)+3,q.h)?.x===q.x);
for(const l of D.lists.LADDERS){
  const u=chX(m,l.x),v=m.y-(l.h1+l.h0)/2/m.k;
  const p=D.tap(u,v)?.target;check('лестница '+l.x,p?.x===l.x&&p.h===l.h1);
}
check('поле',at(2110,19)?.x===2110&&at(ryeLand.axis,33)?.label.includes('Полудница'));
const mill=at(1370,43);
check('ось ведёт на помост',mill?.x===RYE_BRAKE&&mill?.h===75&&mill?.label.includes('Смолоть'));
const [mx,my]=chSpot(id,1370,0);
for(let i=0;i<32;i++){
  const angle=i*Math.PI/16,u=mx+20*Math.cos(angle),v=my-58+20*Math.sin(angle);
  const a=D.tap(u,v);if(a?.target?.x!==RYE_BRAKE)throw Error('конец крыла '+i);
}
const box=document.createElement('div');
northChartActions(id,box);box.querySelector('button').click();
check('выбран механизм',northPin().follow==='brake'&&northPin().h===75);
const grounded=()=>{
  const marks=chMarks(id).filter(m=>m.s==='chest');
  for(const q of G.chests){
    const [u,v]=chSpot(id,q.x,q.h),mark=marks.find(m=>m.x===u),pick=at(q.x,3,q.h);
    if(mark?.y!==v||pick?.chest!==q.id||pick.h!==q.h)throw Error('смещение '+[q.x,q.h,v,mark?.y,pick?.x,pick?.h]);
  }
  const h=ryeBrakeHeight(s),p=at(RYE_BRAKE,5,h);
  if(p?.x!==RYE_BRAKE||p?.h!==h||northPin()?.h!==h)throw Error('рычаг '+[h,p?.x,p?.h,northPin()?.h]);
};
grounded();hereAt(1184);
for(const p of G.props.filter(p=>p.k==='deck'))smash(p,-1,1.3);
for(let i=0;i<60;i++){testStep();grounded();}
check('всё на земле',!northPin().h&&G.chests.every(q=>!q.h)&&!D.tap(chX(m,1256),m.y-16));
northMark();hereAt(RYE_BRAKE);use('смолоть');testStep(78);
check('вода для теста',T.millFlour&&at(RYE_WELL,11)?.label.includes('теста'));
use('остановить');testStep(161);
check('затормозили',at(1370,43)?.label.includes('Отпустить'));
hereAt(2076);press('light');testStep(52);hereAt(2100);use('шляпу');
check('мышь',at(2110,31)?.label.includes('Мышь'));
shot('flour');
hereAt(RYE_WELL);use('ведро');testStep(114);
check('лепёшки',T.ryeBread&&at(RYE_WELL,9)?.label.includes('Зачерпнуть'));
G.won.harvest=1;
shot('well');
