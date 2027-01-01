// Над Ранвейг. Нить до обеих затяжек, обоймы в нити,
// замкнутые дужки в колпаках, огонь только над заселёнными домами.
G.taken['house-ranveig']=1;
await testPlace("refuge",CANDLE_SEAT-18);
const {plots,lit,lamps}=W.refuge;
const ctx=W.back.getContext('2d'),eye=995,base=ground(eye);
const chord=x=>{const t=(x-eye-32)/132;return base+rn(-84-22*t+60*t*(1-t));};
const pixel=(x,y)=>new Uint32Array(ctx.getImageData(x,WORLD_UP+y,1,1).data.buffer)[0];
check('десять домов',plots.length===10&&lamps.length===plots.length);
const iron=hex('#171924'),shine=hex('#657787'),fiber=hex('#ba8053');
for(const [x,y] of lamps){
  const v=chord(x);
  if(y!==v+14||pixel(x,v)!==fiber||pixel(x,v+2)!==iron||pixel(x,y)!==hex('#18202b'))throw Error('обойма и стекло '+x);
  for(const s of [-1,1]){
    for(const [a,d] of [[1,-1],[1,0],[1,1],[1,2],[1,3],[2,4],[2,5],[2,6],[1,6],[0,6],[0,7]]){
      const p=pixel(x+a*s,v+d);
      if(p!==iron&&p!==shine)throw Error('разрыв дужки '+[x,a*s,d,p.toString(16)]);
    }
  }
  if(pixel(x,v+4))throw Error('забито ушко '+x);
}
for(let a=32;a<=164;a++){
  const x=eye+a,v=chord(x);
  if(!pixel(x,v)||!pixel(x,v+1))throw Error('разрыв шнура '+x);
}
for(const [x,h] of [[17,95],[19,97],[163,113],[165,113]]){
  check('верх витка на коре '+x,pixel(eye+x,base-h)===fiber&&pixel(eye+x,base-h+1));
}
const draw=g.drawImage,seen=new Set(),a=new Set();
for(let i=0;i<60;i++){
  for(const [n,p] of plots.entries())G.taken['house-'+p.id]=+(i>=n*3);
  testStep();
  V.ex=lerp(CANDLE_SEAT-18,1094,i/59)-V.w/2+(i%7-3)/7;V.eh=G.cam.h+(i%9-4)/9;
  const ex=Math.floor(PX(V.ex)+1e-6),ey=V.gy+Math.ceil(PX(V.eh)-1e-6);
  V.fx=PX(V.ex)-ex;V.fy=ey-V.gy-PX(V.eh);
  lights.length=0;
  const on=[];
  g.drawImage=function(c,u,v){
    if(c===lit)on.push([u+7+ex,v+9-ey]);
    return draw.apply(this,arguments);
  };
  try{refugeScene(false);}finally{g.drawImage=draw;}
  for(const [j,[x,y]] of lamps.entries()){
    if(x+32<V.ex||x-32>=V.ex+V.w)continue;
    const active=+refugeHere(plots[j].id),glow=lights.filter(q=>q.x===x&&q.y===y&&q.r===28&&q.color==='#ffb153');
    if(on.filter(([u,v])=>u===x&&v===y).length!==active||glow.length!==active)throw Error('свет дома '+[plots[j].id,i]);
    if(active)seen.add(j);
    if(active&&j===0)a.add(glow[0].a);
  }
  if(i===1||i===15||i===59)stillShot('fire-garland-'+i);
}
check('все десять фонарей и мерцание',seen.size===10&&a.size>30);
