await testPlace("burrow",162,"move",-LARDER.A);
const T=G.taken,{A,B,C:low}=LARDER;
G.foes=[];hereAt(162,A);
Object.defineProperty($id("chart").parentElement,'clientWidth',{value:850,configurable:true});
const snap=n=>{showChart('burrow');drawChart(.05);__save($id('chart'),'burrow-'+n);};
for(const [i,r] of ROOMS.entries())if(i<4)T['r.'+r.id]=1;
snap('early');
check('кладовая ещё скрыта',!chPlace('burrow',2641,B).on);
northChartTap('burrow',2400,480,CHLAND.burrow.tap(402,83));
check('припасы за дверью',!CHART.selected);
for(const r of ROOMS)T['r.'+r.id]=1;
hereAt(1193,B);snap('map');
for(const [i,x] of [563,661,2557,2821].entries()){
  const m=CHLAND.burrow.tap(i===3?375:348+27*i,i===3?50:83);
  northChartTap('burrow',2240,B,m);
  check('рисунок ведёт к месту '+x,CHART.selected?.x===x);
}
for(const [x,h,s] of [[86,A,'разлом'],[1248,A,'люк'],[1248,B,'коротк'],[1691,A,'укройся'],[1818,B,'спор'],[2364,A,'спуститься'],[2641,B,'Лейв'],[2478,B,'петля'],[2910,low,'край котла'],[3420,low,'кипятка'],[3689,low,'брод']]){
  const q=chPlace('burrow',x,h);northChartTap('burrow',x,h,q);
  check(s,CHART.selected?.label.toLowerCase().includes(s.toLowerCase()));
  if(s==='укройся'||s==='спор')check('кувшин по метке карты',G.props.some(p=>p.k==='flagon'&&p.x===CHART.selected.x&&p.y===-h));
}
for(const f of northFires('burrow'))G.fires[f.i]=1;
T.openPantry=T['house-leiv']=T['tale-burrow']=T.plumSupper=1;
for(const k of Object.keys(LARDER_FARE))T['dish-'+k]=1;
for(const l of LADDERS)T[l.id]=1;
for(const [x,h,s] of [[2478,B,'открыт'],[2641,B,'вернулся'],[1088,B,'спуститься'],[2821,low,'испечён']]){
  northChartTap('burrow',x,h,chPlace('burrow',x,h));check(s,CHART.selected?.label.toLowerCase().includes(s));
}
snap('done');
