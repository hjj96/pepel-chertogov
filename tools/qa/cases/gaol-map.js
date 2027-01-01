await testPlace("prison",180,"move",-GAOL.A);
const T=G.taken,{A,B,C:low,D}=GAOL;
G.foes=[];hereAt(183,A);
Object.defineProperty($id("chart").parentElement,'clientWidth',{value:850,configurable:true});
for(const [i,r] of GAOL.rooms.entries())if(i<4)T['r.'+r.id]=1;
showChart('prison');drawChart(.05);__save($id('chart'),'gaol-early');
check('нижняя часть скрыта',!chPlace('prison',1140,D).on);
northChartTap('prison',2220,580,CHLAND.prison.tap(359,62));
check('скрытые ключи',!CHART.selected);
for(const r of ROOMS)T['r.'+r.id]=1;
hereAt(773,B);showChart('prison');drawChart(.05);__save($id('chart'),'gaol-full-map');
for(const [x,h,s] of [[89,A,'Хольм'],[316,A,'неф'],[377,A,'люк'],[377,B,'коротк'],[611,A,'приказ'],[1122,A,'Эгиль'],[683,B,'воду'],[985,B,'Сигне'],[1703,low+62,'Гудрун'],[430,D,'перегородка'],[892,D,'оружейная'],[1730,D,'Тюремщика'],[2515,D,'брод']]){
 const q=chPlace('prison',x,h);northChartTap('prison',x,h,q);
 check('пометка · '+s,CHART.selected?.label.toLowerCase().includes(s.toLowerCase()));
}
for(const [i,x] of [1122,985,1062,1703].entries()){
  const m=CHLAND.prison.tap(337+22*i,64);
  northChartTap('prison',2220,636,m);
  check('ключ указывает на камеру '+i,CHART.selected?.x===x&&CHART.selected.label.includes('решёткой'));
}
for(const f of northFires('prison'))G.fires[f.i]=1;
T.sluicePin=B;T.coinWall=1;T['find-prison-1']=T['find-prison-3']=T['find-prison-5']=T['house-gudrun']=1;
for(const l of GAOL.ladders)T[l.id]=1;
for(const [x,h,s] of [[683,B,'открытый'],[1122,A,'свободе'],[430,D,'копильню'],[377,A,'спуск'],[1703,low+62,'пуста']]){
 const q=chPlace('prison',x,h);northChartTap('prison',x,h,q);
 check('изменение · '+s,CHART.selected?.label.toLowerCase().includes(s));
}
showChart('prison');drawChart(.05);__save($id('chart'),'gaol-done');
