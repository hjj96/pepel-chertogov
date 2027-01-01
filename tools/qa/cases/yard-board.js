/* Крышки стоят на уровне настила, в том числе у двух опор в низине.
   Сломать все пять пролётов. Проверять маркер на каждом шаге падения. */
await testPlace("barrows",226);
G.foes=[];northR().bands=[];
const D=CHLAND.barrows,M=D.M;
Object.defineProperty($id("chart").parentElement,'clientWidth',{value:1080,configurable:true});
function expose(name){showChart('barrows');drawChart(.05);__save($id('chart'),name);}
G.walk.barrows=[0,990];G.known.barrows=1;
function choose(x,h,dy){
  const [u,v]=chSpot('barrows',x,h);
  const a=D.tap(u,v-dy);
  northChartTap('barrows',x,h,a,false);
  return CHART.selected;
}
expose('yard-board-start');
check("за краем бумаги нет подсказок",!choose(3320,0,20)&&!choose(YARD_GATES[2],0,18));
G.roam=true;G.fires.fill(true);
const T=G.taken;
for(const [j,x] of YARD_GATES.entries()){
  const a=choose(x,0,16);
  check("спуск "+j,a?.x===x&&a.label.includes("склеп"));
}
for(const [j,x] of YARD_BELLS.entries()){
  const a=choose(x,0,18);
  check("башня "+j,a?.x===x&&a.label.includes(YARD_ETCH[j]));
}
check('медяк',choose(PASS.mid,0,21)?.x===PASS.x0-9);
check('могильщица',choose(1064,0,9)?.label.includes('Йорунн'));
T.yardFare=T['track-barrows']=T.bellCount=1;
expose('yard-board-open');
for(const f of northFires('barrows')){
  const [x,y]=chSpot('barrows',f.x,0);
  check('огонь '+f.name,!D.tap(x,y-4)&&chHitFire(CHART,x,y-4,9)===f.i);
}
function grounded(){
  const marks=chMarks('barrows').filter(a=>a.s==='chest');
  for(const q of G.chests){
    const [u,v]=chSpot('barrows',q.x,q.h);
    const mark=marks.find(a=>a.x===u);
    if(mark?.y!==v||choose(q.x,q.h,3)?.x!==q.x)throw Error('смещение крышки '+[q.x,q.h,u,v,mark?.y]);
  }
}
grounded();
const first=G.chests[1],box=document.createElement('div');
choose(first.x,first.h,3);northChartActions('barrows',box);box.querySelector('button').click();
check('метка на втором сундуке',northPin().chest===first.id);
for(const q of G.props.filter(a=>a.k==='deck'))smash(q,-1,1.3);
for(let i=0;i<60;i++){testStep(1);grounded();if(northPin().h!==first.h)throw Error('метка выше сундука');}
check('все четыре сундука на земле',G.chests.length===4&&G.chests.every(c=>!c.h));
check('лестниц не осталось',D.lists.LEDGES.every(q=>q.off)&&D.lists.LADDERS.every(q=>q.off));
T['house-yorunn']=1;T.bellCount=3;G.won.barrows=true;
expose('yard-board-empty');
