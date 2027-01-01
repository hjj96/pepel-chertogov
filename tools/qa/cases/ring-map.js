G.taken.jump=G.taken.parry=G.taken['guide-ring']=G.taken['house-snorri']=1;G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("ring",99);G.god=false;P.hp=P.chip=maxHp();P.st=maxSt();P.flasks=flaskMax();
const A=COPPER,T=G.taken,s=northR(),a=s.cup;

Object.defineProperty($id("chart").parentElement,'clientWidth',{value:904,configurable:true});
function show(name){showChart('ring');drawChart(.05);__save($id('chart'),name);}
G.walk.ring=[0,156];show('ring-map-start');
for(const q of cupPages())check("скрыта "+q.label,!cupChartTap(q.u,q.v).on);
G.walk.ring=[0,1080];show('ring-map-stands');
for(const q of cupPages())check("только верх "+q.label,!!cupChartTap(q.u,q.v).on===(q.h>=0));
G.roam=true;show('ring-map');
for(const q of cupPages()){
  const a=cupChartTap(q.u,q.v);northChartTap('ring',q.u,q.v,a);
  check(q.label,CHART.selected?.x===q.x&&CHART.selected.h===q.h&&CHART.selected.label===q.label);
}
const F=CHART.marks.filter(m=>m.fire!=null);
check("очаг",F.length===1&&!cupChartTap(F[0].x,F[0].y));
hereAt(676,-A.depth);T.cupBelow=T.cupRivet=T.cleanRing=T['tale-ring']=T['ring-chest0']=1;
T.ringBest=9;G.roam=false;gain('shield:clapper');show('ring-map-end');
check("открыта",cupChartTap(238,115)?.target?.h===-144&&CHART.marks.some(m=>m.s==='open'&&m.y===127));
check("позиция",chSpot("ring",P.x,-P.y)[1]===127);
