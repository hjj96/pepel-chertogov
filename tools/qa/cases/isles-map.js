G.taken.jump=G.taken.parry=G.taken['guide-isles']=1;G.fires.fill(true);
await testPlace('isles',175);G.foes=[];
const T=G.taken;
Object.defineProperty($id("chart").parentElement,'clientWidth',{value:904,configurable:true});
function show(name){showChart('isles');drawChart(.05);__save($id('chart'),name);}
G.walk.isles=[0,470];show('isles-map-start');
const marks=swiftSymbols();
for(const q of marks)check('пока скрыто '+q.x,!swiftChartTap(q.u,q.v).on);
G.walk.isles=[0,2940];T['track-isles']=1;show('isles-map-locked');
check('верхняя почта не отмечена',!chPlace('isles',1753,AERIE.loft).on);
G.roam=true;show('isles-map');
check('три костра',CHART.marks.filter(m=>m.fire!=null).length===3);
for(const q of marks){
 const point=swiftChartTap(q.u,q.v);northChartTap('isles',q.u,q.v,point);
 check(q.label,CHART.selected?.x===q.x&&CHART.selected.h===q.h&&CHART.selected.label===q.label);
}
const m=CHLAND.isles.M;
for(const p of PITS){
 const u=chX(m,(p.x0+p.x1)*.5),a=swiftChartTap(u,m.y+5);
 check('свободная кромка '+p.id,a.on&&!inPit(a.target.x));
}
for(const [x,k] of [[50,'двор углей'],[175,'гнездо'],[249,'солнца'],[1320,'сосна'],[2544,'колокол'],[2883,'змея']]){
 northChartTap('isles',x,0,chPlace('isles',x,0));
 check(k,CHART.selected.label.toLowerCase().includes(k));
}
T.skyChick=T.skyNest=T.skyInk=T.skyCall=T.skyPost=T['tale-isles']=1;
hereAt(AERIE.keeper,AERIE.loft);show('isles-map-end');
check('отмечена почта',chPlace('isles',1753,AERIE.loft).on);
