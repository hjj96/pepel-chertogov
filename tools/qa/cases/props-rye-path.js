// Из tools/qa запустить FRAMES=1 node run.cjs props-rye-path props-timbers harvest
G.taken.ratking=1;
await testPlace('harvest',90);
const wolves=G.foes.filter(f=>f.rye),obstacles=new Map();
check('масти стаи',wolves.map(f=>f.look).join()==='brown,grey,grey,brown,grey,brown');
check('пять засад и открытая стерня',wolves.every((f,i)=>ryeHidden(f)===(i<5)));
function pixels(c,x,y,rx,ry,d,visit,lo=0,hi=c.height){
  const w=c.width,a=c.getContext('2d').getImageData(0,0,w,c.height).data;
  for(let j=lo;j<hi;j++)for(let i=0;i<w;i++){
    if(a[4*(j*w+i)+3]<170)continue;
    const u=rn(x-rx*d)+i*d-(d<0?1:0),v=rn(y-ry)+j;
    if(v<rn(y))visit(v*LEVEL_W+u);
  }
}
function free(name){
  return k=>{
    const hit=obstacles.get(k);
    if(hit)throw Error([name,hit,(k%LEVEL_W+LEVEL_W)%LEVEL_W,-Math.floor(k/LEVEL_W)]);
  };
}
for(const p of G.props)if(!p.K.deck)pixels(p.cv,p.x,p.y,p.ax,p.ay,1,k=>obstacles.set(k,p.k+p.x));
for(const c of G.chests)for(let n=0;n<=8;n++)
  pixels(chestSprite(n,n<8),c.x,yOf(c),18,33,1,k=>obstacles.set(k,c.id));
// Раскосы идут на заднем плане, вертикальным стойкам оставляем просвет.
for(const l of LEDGES)if(l.breakable)for(const x of [l.x0+4,l.x1-4]){
  for(let u=x-4;u<x+4;u++)for(let v=rn(ground(x))-1;v>-l.h-14;v--)
    obstacles.set(v*LEVEL_W+u,'стойка'+x);
}
for(const f of G.foes){
  if(f.boss||f.apart)continue;
  const visit=free(f.constructor.name+f.x);
  f.draw();pixels(f.cv,f.x,f.y,f.rx,f.ry,f.face,visit);
}
for(let j=0;j<20;j++){
  testStep(17);
  for(const f of wolves){
    f.draw();
    const visit=free('волк'+f.x);
    // В движении у ступней отдельная привязка к земле.
    if(f.cut)pixels(f.lowCv,f.x,f.y,f.ox,f.lowY,f.face,visit,f.lowY+f.cut-1);
    pixels(f.cv,f.x,f.y,f.rx,f.ry,f.face,visit,0,f.cut?f.oy+f.cut:f.cv.height);
  }
}
check('засады у плетней и повозок',wolves.every(f=>f.x===f.home));
for(const p of G.props)if(p.K.deck&&!deckPlan(p.o))pixels(p.cv,p.x,p.y,p.ax,p.ay,1,k=>obstacles.set(k,p.id));
const b=new Buf(40,22);
for(const up of [0,.5,1])for(const w of [0,1.6,4.7])ratArt(b,20,18,{ph:0,g:0,w,up,sn:1});
b.outline(EDGE);
for(const r of RATS)for(const d of [1,-1])pixels(b.canvas(),r.x,gOf(r),20,18,d,free('крыса'+r.x));
check('три норки у настилов',RATS.length===3&&RATS.every(r=>LEDGES.some(l=>l.x0<r.x&&r.x<l.x1+32)));
G.foes=[];
const chest=G.chests[0];
smash(G.props.find(p=>p.id==='harvest-deck0'),1,1.3);
testStep(114);hereAt(chest.x);
stillShot('props-rye-before');
use('сундук');testStep(115);
stillShot('props-rye-after');
check('подошёл к упавшему сундуку',!chest.h&&chest.open&&G.taken[chest.id]&&RATS[0].s==='sit');
