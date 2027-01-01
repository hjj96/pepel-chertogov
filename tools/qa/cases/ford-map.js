G.roam=true;await testPlace("ford",202);hereAt(258);
G.walk.ford=[0,1480];G.known.ford=1;
Object.defineProperty($id("chart").parentElement,'clientWidth',{value:850,configurable:true});
function expose(name){showChart('ford');drawChart(.05);__save($id('chart'),name);}
expose('ford-thin');
check("в начале помогает Уна",fordTokens().filter(q=>q.here).length===1);
const empty=fordTokens().find(q=>q.id==="egil");
northChartTap('ford',0,0,fordTap(empty.u,empty.v));
check("потерянный щит не выдаёт координаты",!CHART.selected);
G.roam=true;G.taken['guide-ford']=1;
for(const k of Object.keys(REFUGE_FOLK).concat(['tumi','ranveig']))G.taken['house-'+k]=1;
for(const a of GAOL_GUESTS)G.taken['find-prison-'+a.id]=1;
for(const a of SPINDLES)G.taken['find-web-'+a.n]=1;
G.taken.saltWidow=1;G.taken.silkSaved=3;G.taken.freed=3;
G.taken.fordHeld=1;G.fires=FIRES.map(()=>true);
hereAt(458);expose("ford-board-all");
for(const q of fordTokens()){
 northChartTap('ford',10,0,fordTap(q.u,q.v));
 check('щит '+q.name,CHART.selected?.label===q.name+' · '+q.act);
}
for(const [x,k] of [[48,'Казематы'],[91,'Тролльи норы'],[258,'Сигнальный'],[507,'Разбитый'],[1130,'Канаты'],[1423,'перевал']]){
 northChartTap('ford',x,0,chPlace('ford',x,0));
 check('пометка '+k,CHART.selected?.label.includes(k));
}
G.won.ford=1;expose("ford-board-done");
