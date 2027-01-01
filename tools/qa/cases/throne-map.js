G.taken.jump=G.taken.parry=G.taken['guide-throne']=G.taken['house-snorri']=1;
G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("throne",116);G.god=false;P.hp=P.chip=maxHp();P.st=maxSt();P.flasks=flaskMax();
const A=LASTHALL,T=G.taken,s=northR(),v=s.watch,N=NIGHTWATCH;

Object.defineProperty($id("chart").parentElement,'clientWidth',{value:904,configurable:true});
function show(name){showChart('throne');drawChart(.05);__save($id('chart'),name);}
G.walk.throne=[0,221];show("throne-map-start");
for(const q of watchPages())check("скрыта "+q.label,!watchChartTap(q.u,q.v).on);
G.walk.throne=[0,3020];T['track-throne']=1;G.known.throne=1;
show('throne-map-above');
for(const q of watchPages())check("только верх "+q.label,!!watchChartTap(q.u,q.v).on===!q.h);
G.roam=true;show('throne-map');
for(const q of watchPages()){
  const a=watchChartTap(q.u,q.v);
  northChartTap('throne',q.u,q.v,a);
  check(q.label,CHART.selected?.x===q.x&&CHART.selected.h===q.h&&CHART.selected.label===q.label);
}
const portal=watchPages()[7];
for(const d of [-17,-11,-5,2,9,15]){
  check("щель и герб ведут к одной двери",watchChartTap(portal.u,portal.v+d)?.target?.x===LASTHALL.veil);
}
const F=CHART.marks.filter(m=>m.fire!=null);
check("оба костра",F.length===2);
for(const m of F)check("не закрывает костёр",!watchChartTap(m.x,m.y));
hereAt(1120,-A.low);
G.won.throne=T.watchFound=T.watchRest=T['tale-throne']=1;
T['throne-chest0']=T['throne-chest1']=T['throne-chest2']=1;
G.roam=false;show('throne-map-end');
check("открыта",watchChartTap(164,112)?.target?.h===-148&&CHART.marks.some(m=>m.s==='open'&&m.y===127));
check("позиция",chSpot("throne",P.x,-P.y)[1]===127);
