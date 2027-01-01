G.taken.jump=G.taken.parry=G.taken['guide-twins']=1;G.fires.fill(true);
await testPlace("twins",285);
Object.defineProperty($id("chart").parentElement,'clientWidth',{value:904,configurable:true});
function show(name){showChart('twins');drawChart(.05);__save($id('chart'),name);}
G.walk.twins=[0,397];G.known.twins=1;show('twins-map-edge');
const a=twinsSealSpots()[0];
check("скрытые часы",!twinsChartTap(a.u,a.v).on);
G.roam=true;show('twins-map');
check('один огонь',CHART.marks.filter(m=>m.fire!=null).length===1);
for(const [x,msg] of [[48,'перевал'],[222,'горит'],[387,'часы'],[518,'туман'],[710,'огня'],[898,'поменяются'],[1086,'льда'],[1253,'Осколки']]){
 northChartTap('twins',x,0,chPlace('twins',x,0));
 check(msg,CHART.selected?.label.toLowerCase().includes(msg.toLowerCase()));
}
const s=northR();
for(let i=0;i<2;i++){
  s.track=i;s.wheel=i?.44:.25;show('twins-map-'+i);
  for(const [j,q] of twinsSealSpots().entries()){
    const o=twinsChartTap(q.u,q.v);
    northChartTap('twins',q.u,q.v,o);
    check("печать "+j,CHART.selected?.x===q.x&&CHART.selected.label.includes(i===j?'Соль':'Мани'));
  }
}
G.won.twins=G.taken['tale-twins']=1;G.taken.lastTwin='sol';
for(const q of G.props.filter(a=>a.k==='hourUrn'))smash(q,-1,1.3);
show('twins-map-done');
check('остались осколки',twinsChartNotes().filter(q=>q[2]==='Остались осколки').length===2);
