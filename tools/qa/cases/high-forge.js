// Горнило. Оба шарнира молота, наклон ковша, настил и крыша,
// вся дуга полёта Искры с живым скелетом жеребёнка.
G.taken.jump=G.taken.parry=G.taken['guide-forge']=1;
G.roam=true;G.fires.fill(true);G.lv={hp:7,st:5,str:4};
const T=G.taken;
await testPlace("forge",1500);
G.foes=[];
const s=northR();
const {id,all}=testParts(W.back);
const loose=all.filter(a=>a.sz>=4&&!a.weighted);
if(loose.length)console.log(JSON.stringify(loose.slice(0,20)));
check("детали среднего плана связаны с землёй",!loose.length);
// Накладка и балка должны прилегать по всей длине, а не только у вершины.
for(const [a,b] of [[1002,1046],[1175,1219]]){
  for(let x=a;x<=b;x++){
    let runs=0,solid=false;
    for(let y=-193;y<=-169;y++){
      const filled=!!id(x,y);
      if(filled&&!solid)runs++;
      solid=filled;
    }
    if(runs!==1)throw Error('профиль фермы · '+[x,runs]);
  }
}
for(let y=-171;y<=-158;y++)if(id(1510,y))throw Error('фонарь упёрся в стену · '+y);
function bound(msg,pts){
  const first=id(...pts[0]),miss=pts.filter(p=>!first||id(...p)!==first);
  if(miss.length)console.log(msg,JSON.stringify(miss));
  check(msg,!miss.length);
}
for(const {x,y} of W.north.lanterns)check("лампа над фитилём "+x,id(x,y)&&id(x,y-12)===id(x,y));
bound("оба блока, оголовки и стойки перил",[[986,-50],[1235,-57],[1007,-70],[1208,-74],[1082,-151],[1114,-151]]);
bound("мачты, шейка конька и ложе",[[1464,-85],[1567,-93],[1711,-64],[1492,-68],[1507,-102],
  [1544,-216],[1590,-216],[1564,-201],[SMELT.drum,-170],[SMELT.drum,-144]]);
// Независимо от сплошной стены за сводом измеряем просветы у расплава.
for(const [x,h,w] of HOT_WALL.leaks){
  const clearance=Math.min(...[[3041,15],[3120,32],[3156,14],[3465,14],[3501,32],[3568,17]].map(([u,r])=>Math.abs(x-u)-r-w));
  check("просвет до крюков и капителей "+x,clearance>=3);
}
let gap=0,miss=0,seal=0,cycle=0;
for(let i=0;i<384;i++){
  const t=i/120,h=slagCranks(t);
  for(const a of h.arms){
    gap=Math.max(gap,Math.abs(Math.hypot(a.p-a.u,a.z-a.v)-a.r));
    miss=Math.max(miss,Math.abs(Math.hypot(a.p-a.q,a.z-a.h)-a.length));
  }
  if(h.top===-34)seal++;
  if(h.k===1)cycle++;
}
console.log("погрешности пальцев, шатунов",gap,miss,"внизу, вверху",seal,cycle);
check("не меняется ни одно плечо",gap<1e-6&&miss<1e-6&&seal>0&&cycle>0);
hereAt(1500);use("Подняться");
check("дошёл до настила",waitFor(()=>P.state==="move"&&!P.air&&P.y===-112));
check("подъём из безопасной зоны",PITS[1].clock===0);
stride(1547);testStep(33);
check("уступила место у дверей",G.prompt?.s==='Диса'&&SMELT.tender+s.keeper.offset-P.x>=32);
stillShot("kiln-door");
stride(SMELT.drum);testStep(74);T.slagSeed=1;
stillShot("kiln-bench");
const frames=new Map();
// Жеребёнка рисует живой скелет: берём ту же функцию, что и сцена,
// в тот же миг. Точки считаем от середины копыт на полозинах.
function points(t,f){
  const k=[t.toFixed(3),f.run,f.fold.toFixed(3)].join();
  if(frames.has(k))return frames.get(k);
  const q=foundryFoal(t,f,!!T.slagCast);
  const c=q.cv,d=c.getContext("2d").getImageData(0,0,c.width,c.height).data;
  const pts=[];
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
    if(d[4*(y*c.width+x)+3]>24)pts.push([x-q.ox,y-q.oy]);
  }
  frames.set(k,pts);return pts;
}
let hooves=0;
for(let i=0;i<14;i++){
  const p=points(i/5,shopFlight(0));
  if(p.some(([x,y])=>y>=0)||!p.some(([x,y])=>y===-1&&x<0)||!p.some(([x,y])=>y===-1&&x>0))hooves++;
}
console.log("выход за край полозин",hooves);
check("передние и задние копыта стоят на бронзе",hooves===0);
use("Вставить");
const hud=HS.cv?.getContext("2d").getImageData(0,0,HS.cv.width,HS.cv.height),masked=new Set();
let hi=100,lh=100,rh=100,bot=100,hit=[],mask=0,n=0,dt=0,first;
for(let i=0;i<320;i++){
  testStep();
  const a=shopFlight(5.1-s.castTime);
  if([2,43,78,112,142,173,201,245,273,300].includes(i))stillShot('kiln-arc-'+i);
  if(!a.run)continue;
  n++;
  if(s.legendT>0)mask++;
  for(const [u,v] of points(G.ft,a)){
    const x=a.x+(a.face===1?u:-u-1),y=a.y+v;
    if(id(x,y))hit.push([i,x,y]);
    const cx=x-G.cam.x+V.w/2,cy=y+G.cam.h+V.gy;
    if(cy<hi){hi=cy;first=[i,rn(cx),rn(cy)];}
    const y0=5-LAND.hudRise();
    if(hud&&cx>=5&&cx<5+hud.width&&cy>=y0&&cy<y0+hud.height&&
      hud.data[(Math.floor(cx-5)+Math.floor(cy-y0)*hud.width)*4+3]>64){dt++;masked.add(i);}
    lh=Math.min(lh,cx);rh=Math.min(rh,V.w-cx);
  }
  bot=Math.min(bot,V.h-V.gy-G.cam.h-P.y);
}
console.log("вылет",n,"касание",hit.length,JSON.stringify(hit.slice(0,5)),"края",[hi,lh,rh,bot].map(rn),"верх",first,"маски",mask,dt);
console.log("на плашке",hud?.width,Array.from(masked).join(","));
check("не задевает крышу и фонари",!hit.length&&n>=255);
check("реплика только после посадки",!mask&&s.legendT>0);
if(hud&&V.w>=308&&V.h>=160)check("не заслоняет здоровье",!dt);
if(V.h>=160&&V.w>=290)check("герой и крылья в кадре",hi>=0&&lh>=0&&rh>=0&&bot>=2);
check("все позы полёта",frames.size>=14+n&&T.slagCast);
use("Завести");testStep(64);check("повторный запуск без реплики",s.legendT<=0);
// Крылья и пробежка могут прийти в любую фазу на обоих поворотах.
// Берём крайнюю точку копыта в каждом столбце каждого кадра.
const hem=new Map();
for(let j=0;j<40;j++)for(const [x,y] of points(j/19,{run:true,fold:0}))hem.set(x,Math.max(hem.get(x)??-99,y));
const ceiling=new Map();
for(let x=1400;x<1800;x++){
  let h=-275;
  while(h<-150&&!id(x,h))h++;
  ceiling.set(x,h);
}
const old=V.h;
for(const h of [160,165,170,old]){
  V.h=h;let clear=100,spot='';
  for(let i=240;i<2160;i++){
    const q=shopFlight(.55+i/600);
    for(const [x,v] of hem){
      const u=q.x+(q.face>0?x:-x-1);
      const gap=ceiling.get(u)-q.y-v;if(gap<clear){clear=gap;spot=[i,q.x,q.y,q.face,x,v,ceiling.get(u)].join();}
    }
  }
  if(clear<3)console.log('ближе всего',spot);check('над всей кровлей '+h+' · '+clear,clear>=3);
}
V.h=old;
hereAt(1130);check("при уходе шкалы на месте",LAND.hudRise()===0);
