// Стыки Двора в обычной игре после спасения людей.
// Из tools/qa — FRAMES=1 node run.cjs props-pier court-song court-perch
for(const k in REFUGE_FOLK)G.taken['house-'+k]=1;
Object.assign(G.taken,{'house-tumi':1,'house-ranveig':1,freed:4,silkSaved:2});
await testPlace('refuge',256);
G.calm=false;
const p=W.refuge.plots.find(q=>q.id==='ferrier');
const mask=(c,x,y,w,h)=>c.getContext('2d').getImageData(x,y,w,h).data;
const l=242,r=276,top=-99,bot=-62;
const net=mask(p.cv,p.u+l-p.x,p.v+top-p.y,r-l+1,bot-top+1);
const opaque=(x,y)=>x>=l&&x<=r&&y>=top&&y<=bot&&net[((y-top)*(r-l+1)+x-l)*4+3]>160;
const thread=new Set(),pending=[[260,PIER_KNOT]];
while(pending.length){
  const [x,y]=pending.pop(),idx=y*1000+x;
  if(!opaque(x,y)||thread.has(idx))continue;
  thread.add(idx);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(i||j)pending.push([x+i,y+j]);
}
let count=0;
for(let x=l;x<=r;x++)for(let y=top;y<=bot;y++)if(opaque(x,y))count++;
check('вся сеть и грузила связаны с перекладиной',thread.size===count&&thread.has(top*1000+l)&&thread.has(top*1000+r));
check('над завитком кормы есть зазор',!Array.from({length:15},(_,j)=>opaque(245+j,bot)).some(Boolean));
const wall=mask(W.front,0,FRONT_UP+rn(ground(70)),305,40);
// В глубине вода холодно-синяя, подкосы коричневые. Проверяем
// сердцевину каждой доски между обвязкой сваи и настилом.
const wood=(x,y)=>wall[(y*305+x)*4]>wall[(y*305+x)*4+2];
for(let x=8;x<310;x+=54){
  for(const d of [-1,1]){
    if(x===8&&d<0||x===278&&d>0)continue;
    for(let i=6;i<=21;i++)if(![-1,0,1].some(v=>wood(x+i*d,35-i+v)))throw Error('разрыв подкоса у сваи '+[x,d,i]);
  }
}
check('оба края причала подхвачены подкосами',wood(8,35)&&wood(278,35));
for(const [i,t] of W.refuge.tents.entries()){
  const y=t.y-74,w=t.cv.width;
  const frame=mask(t.cv,0,0,w,t.cv.height);
  for(let a=-39;a<=39;a++){
    const v=rn(ground(t.x+a))-y-1;
    if(!frame[(v*w+a+46)*4+3])throw Error('зазор под срубом '+[i,t.x+a]);
  }
}
check('шесть палаток опираются на землю',W.refuge.tents.length===6);
for(const x of [94,682,580,1376,1523,1856,2076]){
  hereAt(x);testStep(16);stillShot('props-yard-'+x);
}
