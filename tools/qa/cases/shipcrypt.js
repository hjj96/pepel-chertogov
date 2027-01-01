await testPlace("barrows",1420);G.foes=[];northR().bands=[];
const T=G.taken,{A,B,stones,exits,shipX}=GRAVES;
T.parry=1;
hereAt(YARD_GATES[0]);use('склеп');await travelTo("shipcrypt");
check('у западных ворот',Math.abs(P.x-exits[0])<42);
const crew=G.foes.filter(o=>o.crewName);G.foes=[];const s=northR();
check('два яруса',crew.length===6&&crew.every(f=>f.y===-stones[f.crewName-1].h));
stride(326);use('Спуститься');check('у нижнего выхода',waitFor(()=>P.state==='move'&&rn(P.y)===-B,450));
stride(431);use('камни');
for(let i=0;i<6&&!T.tideBreach;i++){P.face=1;press('heavy');testStep(90);}
check('разбитая стена',T.tideBreach&&wallBy('jar-breach').off);stride(549);
hereAt(1140,B);use('Подняться');check('снова наверху',waitFor(()=>P.state==='move'&&rn(P.y)===-A,450));
hereAt(2024,A);use('замок');check('ещё заперто',!T.seventh&&T.sawLock);
hereAt(shipX,B);testStep(92);use('ладони');check('отмечено первое имя',northPin().label===stones[0].name);stillShot('crypt-ship');
for(const q of stones.slice(0,6)){
  let f=crew.find(o=>o.crewName===q.i+1);G.foes=[f];hereAt(f.x-37,q.h);
  for(let n=0;n<2;n++){
    combat(()=>f,()=>f.dead);
    check(q.name+' пал',f.dead);
    waitFor(()=>P.state==='move');
    const h=s.bones.find(t=>t.crewName===q.i+1);if(!n)check('череп лежит отдельно',!!h);if(!h)break;
    if(!q.i&&!n){
      testStep(590);f=G.foes.find(v=>v.crewName===1&&!v.dead);
      check('вернулся тот же гребец',f&&f.y===-q.h&&f.title===q.name);continue;
    }
    waitFor(()=>h.t>=h.drop);hereAt(h.x-34,q.h);press('light');testStep(53);break;
  }
  check('огонь · '+q.name,!!T[q.key]);testStep(75);
  if(q.i===2)stillShot('crypt-bells');
  if(q.i===3)stillShot('crypt-thread');
}
check('шесть огней',rowerCount()===6);
G.foes=[];T.heapKey=1;hereAt(2024,A);use('ключ');testStep(108);stride(2240);use('плиту');clickText('Позвать');
check('звонарь дома',refugeHere('tumi')&&rowerCount()===7);
hereAt(shipX,B);testStep(90);const old=northRelics();use('ладони');testStep(104);stillShot('crypt-lit');
check('дары',T.lastOar&&northRelics()===old+2);testStep(281);use('Вспомнить');testStep(335);
check('один раз',northRelics()===old+2);
for(const r of GRAVES.rooms)hereAt((r.x0+r.x1)/2,r.bot);
showChart('shipcrypt');__save(CHART.cv,'crypt-map');check('люди отмечены',CHART.marks.filter(m=>m.s==='tale').length===7);
for(const q of stones){
  northChartTap('shipcrypt',q.x,q.h,chPlace('shipcrypt',q.x,q.h));
  check('на карте · '+q.name,CHART.selected.label.includes(q.name));
}
for(const j of [1,2,0]){
  hereAt(exits[j],A);use(['семи','младших','Складню'][j]);await travelTo('barrows');
  check('возврат '+j,Math.abs(P.x-YARD_GATES[j])<43);
  if(j===0)break;
  G.foes=[];northR().bands=[];hereAt(YARD_GATES[j]);use('склеп');await travelTo('shipcrypt');
  check('тот же свод '+j,Math.abs(P.x-exits[j])<43);G.foes=[];
  check('открыто при возвращении',wallBy('seventh').off&&wallBy('jar-breach').off&&!G.props.some(p=>p.once==='tideBreach'&&p.s==='ok'));
}
await testPlace('refuge',1341);hereAt(TUMI_SEAT-27);P.hp=7;use('Туми');clickText('перезвон');testStep(92);stillShot('crypt-tumi');
check('лечит в хабе',P.hp===maxHp()&&northR().pealNote>1);
