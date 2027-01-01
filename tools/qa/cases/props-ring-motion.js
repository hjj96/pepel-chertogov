// Медный Круг. Мундштук и обе ладони во время сигнала.
// FRAMES=1 AREAS=ring node run.cjs props-ring-motion ring-flame ring-gates
G.taken.jump=G.taken.parry=G.taken['guide-ring']=G.taken['house-snorri']=1;G.fires.fill(true);
await testPlace("ring",99);
const c=COPPER,s=northR();
hereAt(c.horn+16);use("Трубить");clickText("Испытание");
check('к устью рога',waitFor(()=>P.act==='copperHorn'));
let n=0;
const hats=Object.keys(WEAR.head),q=V.q,w=94*q,h=72*q;
const sheet=paper(w*4,h*Math.ceil(hats.length/4)),brush=sheet.getContext('2d');
for(let i=1;i<=38;i++){
 testStep(1);
 if(i<14||i>33){drawFrame(1/60);continue;}
 for(const [j,key] of hats.entries()){
   if(P.L.head!==WEAR.head[key].look.head)putOn('head:'+key);
   G.cam.x=camAt(c.horn)+.35;G.cam.h=8.67;
   drawFrame(1/60);
   if(i===22){
     const x=rn(q*(c.horn-46-V.ex)),y=rn(q*(V.gy+V.eh-71));
     brush.drawImage(cv,x,y,w,h,j%4*w,Math.floor(j/4)*h,w,h);
   }
   const dx=v=>P.wx(v[0])-c.horn+21,dy=v=>P.wy(v[1])-ground(c.horn)+21;
   const between=(v,x1,x2,y1,y2)=>x1<=dx(v)&&dx(v)<=x2&&y1<=dy(v)&&dy(v)<=y2;
   if(!between(P.head,-7,-3,-9,-3)||!between(P.hand,4,8,-1,2)||!between(P.hand2,10,14,-4,0)){
     throw Error('рог '+[key,i,...[P.head,P.hand,P.hand2].map(v=>[dx(v),dy(v)])]);
   }
   n++;
 }
}
check('герой у мундштука во всех шлемах и привязка рук',n===20*hats.length);
__save(sheet,'props-ring-horn');
check('поворот и движение к воротам',waitFor(()=>s.battle.n>0,275));

// При параллаксе сравниваем кисти с плечами тех же зрителей.
// Махнуть рукой на всю длину за один такт нельзя даже на границе волн.
const crowd=W.ring.fans.crowd,pixel=northPixel;
let wrists,shields;
northPixel=function(x,y,w,h,color){
  if(color==='#835140'||color==='#a36b4c')wrists.push([rn(x),rn(y)]);
  if(color==='#9b5942')shields++;
};
const compare=(A,B,limit)=>{
  let n=0,peak=0;
  for(const [key,[x,y]] of A)if(B.has(key)){
    const [u,v]=B.get(key),dist=Math.max(Math.abs(x-u),Math.abs(y-v));
    n++;peak=Math.max(peak,dist);
    if(dist>limit)throw Error('скачок '+[key.x||key,dist,x,y,u,v]);
  }
  if(n<10)throw Error('не видно трибун');
  return peak;
};
function stands(dx){
  wrists=[];shields=0;cupAudience(W.ring,dx,0);
  const a=crowd.filter(f=>f.x+dx>=-15&&f.x+dx<=V.w+15);
  if(wrists.length!==a.length||shields!==a.filter(f=>f.kind===1).length)throw Error('потерян щит или рука');
  const hands=new Map(a.map((f,i)=>[f,[wrists[i][0]-dx-f.x,wrists[i][1]-f.y]]));
  wrists=[];cupGallery(s,x=>x-c.bell+180+dx/3,y=>y+130,V.w);
  if(wrists.length!==2)throw Error('судья');
  wrists.forEach(([x,y],j)=>hands.set('судья '+j,[x-rn(dx/3),y]));
  return hands;
}
try{
  let prev,peak=0;
  for(let i=0;i<220;i++){
    s.battle={active:i<176,rest:i>=52&&i<109,n:2};
    G.ft+=1/60;cupStep(s,1/60);
    const a=stands(-66);
    compare(a,stands(-171),0);
    if(prev)peak=Math.max(peak,compare(prev,a,3));
    prev=a;
  }
  check('переходы по команде судьи, сдвиг за такт '+peak,peak>0&&peak<=3);
}finally{northPixel=pixel;}
