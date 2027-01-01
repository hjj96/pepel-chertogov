G.taken.jump=G.taken.parry=G.taken['guide-pass']=1;G.fires.fill(false);G.fires[northFires('pass')[0].i]=true;
await testPlace("pass",155);
const s=northR(),T=G.taken;
Object.defineProperty($id("chart").parentElement,'clientWidth',{value:904,configurable:true});
function show(name){showChart('pass');drawChart(.05);__save($id('chart'),name);}
G.walk.pass=[0,582];show('pass-map-begin');
const unseen=passSigils()[0];check('скрыто',!passChartTap(unseen.u,unseen.v).on);
G.roam=true;G.fires.fill(true);G.known.pass=1;hereAt(1940);show('pass-map');
for(const [i,q] of passSigils().entries()){
 const a=passChartTap(q.u,q.v);
 northChartTap('pass',q.u,q.v,a);
 check(q.name,CHART.selected?.x===q.x&&CHART.selected.label.includes(q.name)&&CHART.selected.h===0);
 T['mask'+i]=1;
}
for(const [x,k] of [[48,'брод'],[1273,'ветер'],[1986,'ключ'],[2580,'обломок'],[2674,'личина'],[2970,'жила'],[PASS_WING,'крыло'],[PASS_BELL,'лавины'],[5220,'Вороний'],[6558,'одна'],[6863,'Двор']]){
 northChartTap('pass',x,0,chPlace('pass',x,0),false);
 check(k,CHART.selected?.label.toLowerCase().includes(k.toLowerCase()));
}
G.won.pass=T.snowWing=T.snowGift=T.shard3=1;
s.once.slide=s.snowdrift=1;
for(const l of LEDGES0)l.off=true;
for(const c of G.chests){T[c.id]=1;c.h=0;}
s.prizes.find(q=>q.k==='shard3').h=0;
show('pass-map-return');
check('знаки сняты',passSigils().every(a=>a.down));
