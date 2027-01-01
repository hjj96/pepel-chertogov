G.fires.fill(true);
await testPlace("refuge",1120);
const T=G.taken;
const el0=$id("chart"),m=CHLAND.refuge.M;
Object.defineProperty(el0.parentElement,'clientWidth',{value:Math.min(innerWidth-44,880),configurable:true});
function show(name){showChart('refuge');drawChart(.05);__save(el0,name);}
G.walk.refuge=[952,1220];show('market-chart-start');
const at=k=>courtNotes().find(q=>q.k===k);
check("туман",!courtChartTap(at("helga").u,at("helga").v).on);
G.walk.refuge=[0,2200];show('market-chart-bare');
check("открыта одна",courtNotes().filter(q=>q.k&&courtPresent(q.k)).length===1&&!courtNotes().some(q=>q.x===283));
G.roam=true;T.roamGather=T.courtHatch=T.pierCut=T['track-refuge']=T.skyInk=1;
show('market-chart-gather');
const all=courtNotes();
check("знаки Двора",all.filter(q=>q.k).length===12&&all.some(q=>q.x===283));
for(const q of all){
 const a=courtChartTap(q.u,q.v);northChartTap('refuge',q.x,0,a);
 check(q.label,CHART.selected?.x===q.x&&CHART.selected.h===0&&CHART.selected.label===q.label);
}
const F=CHART.marks.filter(m=>m.fire!=null);
check("очаг",F.length===1&&!courtChartTap(F[0].x,F[0].y-4));
const cp=all.find(q=>q.k==='tumi');
northChartTap('refuge',cp.x,0,courtChartTap(cp.u,cp.v));chWords();
const setPin=[...$id('where').querySelectorAll('button')].find(v=>v.textContent==='Отметить');
check('можно отметить',!!setPin);setPin.click();
T.pierTongue=T.courtSong=T.forgive=T['tale-refuge']=T.skyAnswer=1;show('market-chart-end');
check("звонарь и огни",northPin()?.x===TUMI_SEAT&&CHART.marks.some(m=>m.s==='marker')&&courtNotes().find(q=>q.x===251).label.includes('Семь'));
openAtlas();atlasSelect('refuge');check('знаки в атласе',$('north-detail').textContent.includes('12'));
const mini=$('north-detail').querySelector('.north-mini');
mini.getBoundingClientRect=()=>({left:11,top:51,width:m.w*.75,height:m.h*.75});
for(const q of courtNotes()){
 mini.dispatchEvent(new MouseEvent('click',{clientX:11+q.u*.75,clientY:51+q.v*.75}));
 check('на малом листе '+q.label,mini.nextElementSibling.textContent===q.label);
}
sagaClose();await testPlace('delta',920);openAtlas('refuge');
check('за пределами двора',courtPresent('tumi')&&!refugeHere('tumi')&&$('north-detail').textContent.includes('12'));
