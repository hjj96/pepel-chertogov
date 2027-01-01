await testPlace("bone",182,"move",-NAVE.A);
const T=G.taken;
Object.defineProperty($id("chart").parentElement,'clientWidth',{value:850,configurable:true});
G.foes=[];hereAt(183,NAVE.A);
for(const [i,r] of NAVE.rooms.entries())if(i<4)T['r.'+r.id]=1;
showChart('bone');drawChart(.05);__save(CHART.cv,'nave-early');
for(const [i,r] of NAVE.rooms.entries())T['r.'+r.id]=1;
T.sluiceRead=T.watchWords=1;
hereAt(908,NAVE.C);
showChart('bone');drawChart(.05);__save(CHART.cv,'nave-page');__save($id('chart'),'nave-map');
for(const [x,h,s] of [[NAVE_BELL,NAVE.A,'колокол'],[NAVE_CORD,NAVE.A+37,'узел'],[403,NAVE.C,'приказ'],[NAVE_MILL,NAVE.B,'затвор'],[NAVE_VEIL,NAVE.B,'купель'],[741,NAVE.C,'сотник'],[1439,NAVE.C,'решётка'],[585,NAVE.B,'остров'],[2104,NAVE.C,'казематы'],[319,NAVE.A,'погост']]){
 const q=chPlace('bone',x,h);northChartTap('bone',x,h,q);
 check('пометка · '+s,CHART.selected?.label.toLowerCase().includes(s));
}
T.sunkenBell=T.oldWatch=T.comb=T.combHome=T['tale-bone']=T.dryNave=1;T.shieldMarch=2;
for(const l of NAVE.ladders)T[l.id]=1;
for(const f of northFires('bone'))G.fires[f.i]=1;
check('3 коротких пути',naveRoutesOpen()===3);
showChart('bone');drawChart(.05);__save($id('chart'),'nave-complete-map');
