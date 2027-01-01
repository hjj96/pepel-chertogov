// Из tools/qa запустить FRAMES=1 node run.cjs props-exits atlas-local
// Касания шагающей стрелки в середине, на наконечнике и по обе стороны.
const c=$id('chart'),story=JSON.stringify(snap());
Object.defineProperty(c.parentElement,'clientWidth',{value:Math.min(innerWidth,850),configurable:true});
c.getBoundingClientRect=()=>({left:11,top:21,width:parseFloat(c.style.width),height:parseFloat(c.style.height)});
function pressMark(x,y){
  const r=c.getBoundingClientRect(),D=CHLAND[CHART.id];
  c.dispatchEvent(new MouseEvent('click',{clientX:r.left+x*r.width/D.M.w,clientY:r.top+y*r.height/D.M.h}));
  return CHART.selected;
}
localStorage.setItem(KEY,story);
roamStart('pass');
check('скрытый ход',!chMarks('refuge').some(m=>m.exit?.x===283));
G.taken.courtHatch=1;
let count=0;
for(const id of __areas.length?__areas:Object.keys(NORTH_PINS)){
  const land=LANDS[id];
  showChart(id);drawChart(.05);__save(c,'props-ways-'+id);
  if(!land.north){
    check('прежняя карта · '+id,!CHART.marks.some(m=>m.exit));continue;
  }
  for(const e of land.exits)if(e.north&&(!e.hidden||e.when())){
    const m=CHART.marks.find(t=>t.way&&t.exit?.x===e.x&&t.exit.h===(e.h||0));
    if(!m)throw Error('нет стрелки '+[id,e.x]);
    const b=new Buf(13,13);
    chWay(b,6,6,m.way);
    const horizontal=m.way==='l'||m.way==='r';
    for(const k of [-.8,0,.8])for(let u=0;u<13;u++)for(let v=0;v<13;v++)if(b.d[u+13*v]){
      const x=m.x+u-6+(horizontal?k:0),y=m.y+v-6+(horizontal?0:k);
      if(chHitExit(CHART,x,y)?.target!==m.exit)throw Error('мимо края '+[id,e.x,u,v,k]);
    }
    for(const [u,v] of [[0,0],[4,0],[0,4],[-4,0],[0,-4],[-2,2],[2,-2],[-2,-2],[2,2]]){
      const p=pressMark(m.x+u,m.y+v);
      const label=id==='barrows'&&e.to==='shipcrypt'?'Ход в склеп':'Путь · '+LANDS[e.to].name;
      if(p?.x!==e.x||p.h!==(e.h||0)||!p.label.startsWith(label)||CHART.fire!=null)throw Error('мимо стрелки '+[id,e.x,u,v,p?.label]);
    }
    ++count;
  }
  for(const m of CHART.marks)if(m.fire!=null){
    pressMark(m.x,m.y-4);
    if(CHART.fire!==m.fire)throw Error('огонь под стрелкой '+[id,m.fire]);
  }
  if(id==='bone'){
    const q=northPrizes(id)[2],[x,y]=chSpot(id,q.x,q.h);
    const {w,h,d}=CHSIGN.wink;
    for(let i=0;i<w;i++)for(let j=0;j<h;j++)if(d[i+w*j]&&chHitExit(CHART,x-w/2+i+.5,y-5-h+j+.5))
      throw Error('стрелка мешает нажать на находку '+[i,j]);
    const p=pressMark(x,y-8);
    check('руда под выходом',p?.x===q.x&&p.h===q.h&&p.label.includes('руды'));
  }
}
check('доступны выходы · '+count,__areas.length||count>=55);
sagaClose();
check('в сагу не попали открытия',localStorage.getItem(KEY)===story&&!G.roam&&!chMarks('bone').some(m=>m.exit));
