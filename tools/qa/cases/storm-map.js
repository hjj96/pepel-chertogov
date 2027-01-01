G.taken.jump=G.taken.parry=G.taken['guide-storm']=1;G.fires.fill(true);
await testPlace("storm",126);
const T=G.taken;G.foes=[];
Object.defineProperty($id("chart").parentElement,'clientWidth',{value:904,configurable:true});
function show(name){showChart('storm');drawChart(.05);__save($id('chart'),name);}
G.walk.storm=[0,344];show("storm-map-start");
for(const q of stormStamps())check("скрыта "+q.label,!stormChartTap(q.u,q.v).on);
G.walk.storm=[0,3360];G.roam=true;T['track-storm']=1;G.known.storm=1;
show('storm-map');
for(const q of stormStamps()){
  const a=stormChartTap(q.u,q.v);
  northChartTap('storm',q.u,q.v,a);
  check(q.label,CHART.selected?.x===q.x&&CHART.selected.h===q.h&&CHART.selected.label===q.label);
}
const F=CHART.marks.filter(m=>m.fire!=null);
check("три костра",F.length===3);
for(const m of F)check("не закрывает костёр",!stormChartTap(m.x,m.y));
hereAt(1281,STORM.loft);
G.won.storm=T.stormShed=T.stormVoice=T['tale-storm']=T.wire0=T.wire2=T.wire3=1;
T['storm-chest0']=T['storm-chest1']=1;
show('storm-map-end');
check('вышка',chPlace('storm',1288,STORM.loft).s==='Грозовая застава');
