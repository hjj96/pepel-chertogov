// Сначала за смолой. На карте можно указать на бадью, свистульку,
// щенка у камня и его новое место у двери Товы.
await testPlace("wild",165);
const id='wild',D=CHLAND[id],m=D.M,T=G.taken,c=$id('chart'),s=northR();
G.foes=[];G.taken.jump=1;G.god=true;s.once.wolf=1;
Object.defineProperty(c.parentElement,'clientWidth',{value:1080,configurable:true});
const shot=name=>{showChart(id);drawChart(.05);__save(c,'wolf-board-'+name);};
const at=(x,dy=3,h=0)=>{
  const [u,v]=chSpot(id,x,h);
  const a=D.tap(u,v-dy);
  northChartTap(id,x,h,a,false);
  return CHART.selected;
};
G.walk.wild=[0,544];
shot('start');
check('за туманом',at(301,5)?.x===301&&![2186,3427,4523,4786,6040].some(x=>at(x,12)));
G.roam=true;G.fires.fill(true);T['house-snorri']=1;
const hit=x=>{hereAt(x-34);press('light');testStep(71);};
hit(SYRUP[0]);
check('зарубка осталась',at(SYRUP[0],6)?.label.includes('разбита')&&tapCount()===1);
hereAt(WATCH_HOME-23);use('Това');clickText('показать дом');hereAt(711);
shot('forest');
const fires=()=>{
  for(const f of northFires(id)){
    const [x,y]=chSpot(id,f.x,0);
    check(f.name,!D.tap(x,y-4)&&chHitFire(CHART,x,y-4,9)===f.i);
  }
};
fires();
check('семь оставшихся чашек',CHART.marks.filter(m=>m.s==='resin').length===7);
for(const x of SYRUP.slice(1)){
  const p=at(x,wolfResinMark(x)+3);check('подсечка '+x,p?.x===x&&p.label.includes('1 из 8'));
}
for(const [k,x] of refugeVisitors(id))check('караван',at(x,8)?.label.includes('Снорри'));
for(const l of D.lists.LADDERS){
  const u=chX(m,l.x),v=m.y-(l.h1+l.h0)/2/m.k;
  const p=D.tap(u,v)?.target;check('лестница '+l.x,p?.x===l.x&&p.h===l.h1);
}
check('двор, бадья и растяжка',at(2168,23)?.x===WATCH_HOME&&at(WATCH_CALL,41)?.x===3382&&at(6040,23)?.label.includes('нить'));
hereAt(3344);press('light');testStep(65);
check('зола',s.tub&&T.hornShown&&at(WATCH_CALL,5)?.label.includes('Поднять'));
shot('water');hereAt(WATCH_CALL-16);use('свистульку');testStep(18);
check('к логову',T.hornlet&&at(WATCH_DEN,12)?.label.includes('Свистнуть'));
hereAt(4521);testStep(95);use('присесть');testStep(38);
check('лиса у корня',T['tale-wild']&&at(4523,32).label.includes('камень'));
hereAt(WATCH_DEN-29);use('свистнуть');testStep(80);
check('на привязи',at(WATCH_DEN,4)?.x===WATCH_DEN-14);shot('pup');
use('ремешок');testStep(222);hereAt(3856);
check('снова дома',at(WATCH_DEN,12)?.label.includes('опустело')&&at(WATCH_HOME,8)?.label.includes('свёрток')&&at(WATCH_HOME-40,4)?.label.includes('ухом'));
shot('home');fires();
hit(6040);check('нить срезана',s.webs[0].cut&&!at(6040,17));
const ores=northPrizes(id),ore=ores.find(o=>o.x===1480);
at(ore.x,8,ore.h);
const box=document.createElement('div');
northChartActions(id,box);box.querySelector('button').click();
check('метка на руде',northPin().follow===ore.key&&northPin().h===115);
function grounded(){
  const marks=chMarks(id).filter(m=>m.s==='chest');
  for(const q of G.chests){
    const [u,v]=chSpot(id,q.x,q.h),mark=marks.find(m=>m.x===u),pick=at(q.x,3,q.h);
    if(mark?.y!==v||pick?.chest!==q.id||pick.h!==q.h)throw Error('смещение '+[q.x,q.h,v,mark?.y,pick?.x,pick?.h]);
  }
  for(const q of ores)if(at(q.x,8,q.h)?.x!==q.x)throw Error('находка '+q.x);
  if(northPin()?.h!==ore.h)throw Error('руда '+[ore.h,northPin()?.h]);
}
grounded();
for(const p of G.props.filter(p=>p.k==='deck'))smash(p,-1,1.3);
for(let i=0;i<60;i++){testStep();grounded();}
check('семь настилов и одна сосна',G.chests.every(q=>!q.h)&&!ore.h&&LADDERS.filter(q=>q.off).length===6&&at(5898,2,81)?.h===81);
shot('fallen');
