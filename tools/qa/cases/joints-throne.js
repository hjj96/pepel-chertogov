// В этот раз свод и входная дверь находятся в трёх разных слоях.
// Убираем параллакс и складываем только настоящие несущие детали.
// Столб у очага переломлен ещё в прологе. Его верх держит кровля.
G.roam=true;G.taken.jump=G.taken.parry=G.taken['guide-throne']=1;
await testPlace("throne",100);G.foes=[];
const e=ASH_EAVES,U=e.top,Wd=LEVEL_W,b=Object.assign(document.createElement('canvas'),{width:Wd,height:U+162}),q=b.getContext("2d");
q.drawImage(W.back,0,U-WORLD_UP);q.drawImage(W.front,0,U-FRONT_UP);
for(let [x,v] of [[FPOS.gate,W.hall.gate],[LASTHALL.old,W.hall.door]])
  for(const a of [v.far,v.near])q.drawImage(a,x-FGW.ox,U-FGW.oy);
q.drawImage(gateFar,PASS.ox,U+PASS.oy);q.drawImage(gateNear,PASS.ox,U+PASS.oy);
q.drawImage(W.hall.loft,0,U-e.top);
function savecv(from,to,h,z,name,n=2){
  const dst=Object.assign(document.createElement('canvas'),{width:(to-from)*n,height:z*n});
  const c=dst.getContext("2d");c.imageSmoothingEnabled=false;c.fillStyle='#65697a';c.fillRect(0,0,dst.width,dst.height);
  c.drawImage(b,from,U-h,to-from,z,0,0,dst.width,dst.height);
  __save(dst,'truss-'+name);
}
savecv(15,100,61,65,'bowl',4);
savecv(1385,1684,375,150,'winch',3);
savecv(1590,2325,212,222,'weapons');
savecv(2030,2990,521,552,'end',1);
const a=testParts(b,U),loose=a.all.filter(t=>!t.weighted&&t.sz>8);
if(loose.length)console.log("в воздухе",JSON.stringify(loose.slice(0,20)));
check("крепёж на месте",!loose.length);
const common=a.id(344,-30);
for(const x of e.props){
  let gap=0;
  for(let y=-510;y<0;y++){
    let row=false;
    for(let k=x-21;k<=x+21;k++)if(a.id(k,y)===common){row=true;break;}
    if(!row)gap++;
  }
  console.log(x,'пропуск',gap);
  check('несущая опора '+x,x===984?gap>110&&!a.id(x,-166)&&a.id(x,-324)===common:!gap);
}
const tied=(label,p)=>check(label,p.every(([x,y])=>a.id(x,y)===common));
tied('лапа ворота',[[1412,-22],[1423,-24],[1431,-24],[1440,-28],[1440,-14],[1440,-4]]);
for(const d of [-1,1]){
  const trap=LASTHALL.trap;
  tied('проушина люка '+d,[[trap+d*19,-3],[trap+d*13,-5],[trap+d*8,-6],[trap+d*8,4]]);
}
const end=FPOS.hearth[1]+6;
const candles=G.props.filter(p=>p.k==='candela');
check('свечи в стороне от резного оголовка',candles.length>0&&candles.every(p=>Math.abs(p.x-end)>20));
check('ворон сидит на парапете',RAVENS[0].y0===-16&&a.id(RAVENS[0].x0,-16)===common);
tied('края балки над воротом',[[1412,-300],[1576,-314],[1585,-289],[1576,-283],[1547,-314],[1446,-300],[1502,-300]]);
for(let y=-e.loft-3;y<-e.loft+22;y++){
  if(a.id(NIGHTWATCH.rope-3,y))throw Error('раскос за подвижным канатом '+y);
}
tied('зал и подклеть',[[1275,-7],[1291,13],[1283,144],[1434,38]]);
tied('чаша у выхода',[[51,-27],[51,-18],[51,-17],[50,-11]]);
for(const u of NIGHTWATCH.rail){
  tied('ремешок '+u,[[u,-122],[u,-104]]);
  check('подвес в собственном пролёте '+u,Math.min(...[1690,1808,1997,2127,2215].map(x=>Math.abs(x-u)))>=33);
}
for(const v of [gateFar,gateNear]){
  const p=v===gateFar?W.hall.last.far:W.hall.last.near;
  const src=p.getContext('2d').getImageData(PASS.ox-LASTHALL.veil+FGW.ox,PASS.oy+FGW.oy,PASS.w,1).data;
  const first=v.getContext('2d').getImageData(0,0,PASS.w,1).data;
  check('низ стены у среза пелены',first.every((z,i)=>z===src[i]));
}
