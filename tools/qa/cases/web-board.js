/* Лист прядильщицы. Проверяем три яруса одновременно, потом рвём,
   поджигаем, освобождаем пленника и смотрим состояние листа. */
G.taken.jump=G.taken.parry=1;
await testPlace("web",168);G.foes=[];
const s=northR(),T=G.taken,m=CHLAND.web.M;
Object.defineProperty($id("chart").parentElement,'clientWidth',{value:1110,configurable:true});
function expose(name){showChart('web');drawChart(.05);__save($id('chart'),name);}
function tap(x,y){
  const q=logSelect(x,y);
  northChartTap('web',x*m.s+m.x0,0,q,false);
  return CHART.selected;
}
function pick(x,h,dy){
  const [u,v]=chSpot('web',x,h);return tap(u,v-dy);
}
G.walk.web=[0,902];
check('не выдаём третью люльку',!pick(3100,64,7));
G.roam=true;G.fires.fill(true);G.known.web=1;
expose('log-sheet');
const canvas=$id('chart');
canvas.getBoundingClientRect=()=>({left:9,top:15,width:parseFloat(canvas.style.width),height:parseFloat(canvas.style.height)});
function aim(u,v){
  const r=canvas.getBoundingClientRect();
  canvas.dispatchEvent(new MouseEvent('click',{clientX:r.left+u*r.width/m.w,clientY:r.top+v*r.height/m.h}));
  return CHART.selected;
}
for(const a of SPINDLES){
  const [x,,h]=NORTH.web.prizes[a.n],[u,v]=chSpot('web',x,h);
  check('метка над люлькой '+x,aim(u,v-20)?.label.includes(a.name));
}
for(const q of logSignals()){
  const a=aim(q.u,q.bell);
  if(a?.x!==q.x||a.h!==q.h)throw Error('промах в звонок '+q.x);
}
hereAt(1912,134);northMark('web',1912,0,'Колодец норн');
northCompass();check('другой ярус',northPin()?.x===1912);
stillShot('log-below');
hereAt(1912);northCompass();check('спустился к колодцу',!northPin());
for(const [x,k,h] of NORTH.web.prizes)if(k==='captive'){
  const a=pick(x,h,8);
  check('подвес на нужном ярусе '+x,a?.x===x&&a.h===h&&a.label.includes('люлька'));
}
for(const q of G.chests){
  const a=pick(q.x,q.h,3);
  check('сундук над опорой '+q.x,a?.chest===q.id&&a.h===q.h);
}
for(const q of logSignals()){
  const a=tap(q.u,q.bell),b=tap(q.z,q.w-3);
  if(a?.x!==q.x||a.h!==q.h||!a.label.includes('нить'))throw Error('звонок '+q.x+' '+JSON.stringify(a));
  if(b?.x!==q.px||b.h!==q.h||!b.label.includes('Гнездо'))throw Error('гнездо '+q.px+' '+JSON.stringify(b));
}
check('девять красных жил',s.webs.length===9);
for(const l of LADDERS){
  const [u,v]=chSpot('web',l.x,l.h0),w=chSpot('web',l.x,l.h1)[1];
  for(const [a,h] of [[.25,l.h0],[.75,l.h1]]){
    const sel=tap(u,lerp(v,w,a));
    if(sel?.x!==l.x||sel.h!==h)throw Error('конец лестницы '+l.x+' '+h+' '+JSON.stringify(sel));
  }
}
check('пятнадцать подъёмов',LADDERS.length===15);
const gate=pick(PASS.mid,0,24);
check('отметить станок на пути к Пряхе',gate?.x===PASS.mid);
const l=LADDERS.find(o=>o.x===880);
hereAt(l.x-33,l.h0);press('light');testStep(25);
check('надорванная прядь',l.off&&pick(l.x,l.h1,-7)?.label.includes('оборвана'));
const [first,second,third]=s.webs;
hereAt(first.x-32);press('light');testStep(72);
check('погасла растяжка',first.cut&&!first.empty&&pick(first.x,0,2)?.label.includes('Срезанная'));
hereAt(second.x-34,second.h);P.burn=18;press('light');waitFor(()=>second.cut,44);
testStep(4);expose('log-flame');P.burn=0;
check('огонь бежит к гнезду',logSignals()[1].burn&&pick(second.px,second.h,3)?.label.includes('горит'));
testStep(99);
check('гнездо сгорело',second.empty&&!pick(second.px,second.h,3)?.label.includes('Гнездо'));
hereAt(third.x,third.h);testStep(9);
const q=logSignals()[2];check('звонок на верхнем ярусе',q.ring&&tap(q.u,q.bell)?.label.includes('Тревога'));
expose('log-alarm');testStep(82);G.foes=[];testStep(310);
check('лестница восстановлена',!l.off);
for(const a of SPINDLES){
  const [,k,h]=NORTH.web.prizes[a.n];
  hereAt(a.x-15,h);use('разрезать');testStep(164);G.foes=[];
  const to=pick(a.home,0,10);
  check('нашёл у костра '+a.name,silkHome(a)&&to?.x===a.home&&to.label.includes(a.name));
}
check('открыли три катушки',T.silkSaved===3);
hereAt(1894);use('перебрать');testStep(9);expose('log-woven');
check('история колодца',pick(1912,0,10)?.label.includes('песня'));
