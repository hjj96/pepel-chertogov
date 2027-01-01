G.taken.jump=G.taken.parry=G.taken['guide-forge']=1;
await testPlace("forge",144);
const T=G.taken;G.foes=[];
Object.defineProperty($id("chart").parentElement,'clientWidth',{value:904,configurable:true});
function show(name){showChart('forge');drawChart(.05);__save($id('chart'),name);}
G.walk.forge=[0,221];show("forge-map-start");
for(const q of forgePages())check("скрыта "+q.label,!forgeChartTap(q.u,q.v).on);
G.walk.forge=[0,3670];G.roam=true;T['track-forge']=1;G.known.forge=1;G.fires.fill(true);
show('forge-map');
for(const q of forgePages()){
  const a=forgeChartTap(q.u,q.v);
  northChartTap('forge',q.u,q.v,a);
  check(q.label,CHART.selected?.x===q.x&&CHART.selected.h===q.h&&CHART.selected.label===q.label);
}
const F=CHART.marks.filter(m=>m.fire!=null);
check("три костра",F.length===3);
for(const m of F)check("не закрывает костёр",!forgeChartTap(m.x,m.y));
hereAt(1561,SMELT.loft);
G.won.forge=T.slagCast=T.slagSeed=T['tale-forge']=T.slagRail1=T.slagRail3=1;
T['forge-chest0']=T['forge-chest1']=1;
show('forge-map-end');
check('галерея',chPlace('forge',1564,SMELT.loft).s==='Галерея Дисы');
check('два моста',forgePages().filter(p=>p.cold).length===2);
