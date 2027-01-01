await testPlace("mine2",182,"move",-LOWER_PIT.A);
const s=northR(),T=G.taken,{A,B,C:low,D}=LOWER_PIT;
check('вдова на месте отметки',s.queen.x===PIT_WIDOW);
G.foes=[];hereAt(183,A);
Object.defineProperty($id("chart").parentElement,'clientWidth',{value:850,configurable:true});
for(const [i,r] of LOWER_PIT.rooms.entries())if(i<4)T['r.'+r.id]=1;
showChart('mine2');drawChart(.05);__save(CHART.cv,'pit-early');
for(const [i,r] of LOWER_PIT.rooms.entries())T['r.'+r.id]=1;
hereAt(553,B);showChart('mine2');drawChart(.05);__save(CHART.cv,'pit-page');__save($id('chart'),'pit-map');
for(const [x,h,s] of [[532,A,'пестов'],[1360,A,'нижнее'],[1360,A+128,'верхнее'],[1893,A+128,'верхнее'],[1893,A,'нижнее'],[1103,A+130,'клеть'],[2173,A,'привод'],[2526,B,'вагонетка'],[1142,B,'крышку'],[322,B,'вагонетка'],[1298,D,'мост'],[268,low,'лит'],[PIT_ROSTER,low,'смены'],[PIT_RUN,low,'рычаг'],[1887,low+72,'крот'],[PIT_WIDOW,low,'вдова'],[PIT_SHAFT-14,low,'завал'],[2879,low,'тролльи'],[2836,low,'крышку']]){
 const q=chPlace('mine2',x,h);northChartTap('mine2',x,h,q);
 check('пометка · '+s,CHART.selected?.label.toLowerCase().includes(s));
}
T.lampLift=T.rayWound=T.pitQueen=T.pitTokens=T.digThrough=1;T.facetMask=12;
for(const l of LOWER_PIT.ladders)T[l.id]=1;
for(const f of northFires('mine2'))G.fires[f.i]=1;
showChart('mine2');drawChart(.05);__save($id('chart'),'pit-done');
