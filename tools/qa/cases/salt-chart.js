await testPlace("holm2",255);const T=G.taken;
G.foes=[];G.walk.holm2=[0,2200];hereAt(1270);
for(const f of northFires('holm2'))G.fires[f.i]=1;
Object.defineProperty($id("chart").parentElement,'clientWidth',{value:921,configurable:true});
function show(n){showChart('holm2');drawChart(.05);__save($id('chart'),n);}
show('salt-basic');
for(const [x,k] of [[342,'зольник'],[550,'Гуннар'],[717,'кровле'],[873,'стропила'],[1379,'Астрид'],[1427,'два'],[1871,'якорем'],[2011,'снасть']]){
  northChartTap('holm2',x,0,chPlace('holm2',x,0));check('метка · '+k,CHART.selected.label.includes(k));
}
setMode('play');
T.saltRopes=T.drowned=T.saltHome=T.saltWidow=T['tale-holm2']=1;
for(const p of G.props)if(p.k==='saltRoof')smash(p,1,.6);
testStep(90);show('salt-ruins');
for(const [x,k] of [[717,'золе'],[1427,'дома'],[1871,'покой'],[2011,'мачта']]){
  northChartTap('holm2',x,0,chPlace('holm2',x,0));check('метка · '+k,CHART.selected.label.includes(k));
}
