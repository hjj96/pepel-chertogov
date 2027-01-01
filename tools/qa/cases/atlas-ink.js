// Нажимаем на знаки с настоящими размерами канвы и полей, затем
// отдельно проверяем цветные края. Высота — всегда высота вещи.
G.roam=true;G.fires.fill(true);G.taken.courtHatch=1;G.taken.metTova=1;G.taken.resin0=1;
const cv=$id("chart");
Object.defineProperty(cv.parentElement,'clientWidth',{value:Math.min(innerWidth,850),configurable:true});
cv.getBoundingClientRect=()=>({left:11,top:21,width:parseFloat(cv.style.width),height:parseFloat(cv.style.height)});
const n={chest:0,open:0,find:0,trail:0,sign:0};
let pixels=0;
for(const id of Object.keys(NORTH_PINS)){
  const land=LANDS[id];
  if(!land.north)continue;
  G.taken['track-'+id]=1;G.known[id]=!!CHLAND[id].foe;
  showChart(id);drawChart(.05);const r=cv.getBoundingClientRect(),D=CHLAND[id];
  const mark=(s,x,h)=>{
    const [u,v]=chSpot(id,x,h);
    const dist=q=>Math.abs(q.x-u)*2+Math.abs(q.y-v);
    const a=CHART.marks.filter(q=>q.s===s&&Math.abs(q.x-u)<2).sort((a,b)=>dist(a)-dist(b))[0];
    if(!a)throw Error('пропал знак '+[id,s,x,h]);
    return a;
  };
  const f=(type,x,h,m)=>{
    const b=CHSIGN[m.s],v=m.y-b.h/2;
    cv.dispatchEvent(new MouseEvent('click',{clientX:r.left+m.x*r.width/D.M.w,clientY:r.top+v*r.height/D.M.h}));
    const q=CHART.selected;
    if(!q||Math.abs(q.x-x)>1||Math.abs(q.h-h)>1||CHART.fire!=null||(['chest','open'].includes(type)&&q.chest==null))
      throw Error('промах в центре '+[id,type,x,h,q?.x,q?.h,q?.label]);
    for(let i=0;i<b.w;i++)for(let j=0;j<b.h;j++)if(b.d[i+j*b.w]){
      const tap=chInkTap(CHART,m.x-b.w/2+i+.5,m.y-b.h+j+.5);
      if(!tap?.on||tap.target.x!==x||tap.target.h!==h)throw Error('промах у края '+[id,type,x,h,i,j,tap?.s,tap?.target?.x]);
      pixels++;
    }
    n[type]++;
  };
  for(const q of D.lists.CHESTS)f('chest',q.x,q.h||0,mark('chest',q.x,q.h||0));
  for(const q of northPrizes(id))f('find',q.x,q.h||0,mark('wink',q.x,q.h||0));
  const t=NORTH_TALES[id];if(t)f('trail',t[0],t[1],mark('trail',t[0],t[1]));
  for(const [x,h,,icon] of D.notes?.()||land.below?.places?.()||[]){
    if(icon)f('sign',x,h||0,mark(icon,x,h||0));
  }
  for(const q of D.lists.CHESTS)G.taken[q.id]=1;
  CHART.marks=chMarks(id);
  for(const q of D.lists.CHESTS){
    f('open',q.x,q.h||0,mark('open',q.x,q.h||0));
    if(!CHART.selected.label.includes('Пустой сундук'))throw Error('вещь уже взята '+[id,q.x,CHART.selected.label]);
  }
}
console.log('Нажатия',n,'точек',pixels);
check('иконки всех северных земель',n.trail===20&&n.chest===57&&n.open===57&&n.find===53&&n.sign>=24);
