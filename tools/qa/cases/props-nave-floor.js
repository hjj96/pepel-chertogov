// Из tools/qa запустить FRAMES=1 node run.cjs props-nave-floor props-nave props-arrivals
// Последний тест только для Нефа запускается с AREAS=bone.
const {A,B,C}=NAVE,used=new Map(),wax=belowWax,marks=[];
G.taken.ratking=G.taken.sunkenBell=G.taken.jump=1;
belowWax=function(b,x,y,n){
  marks.push([x,y-WORLD_UP,n]);wax(b,x,y,n);
};
await testPlace("bone",182,"move",-A);
belowWax=wax;
function mark(tag,u,v){
  const k=v*LEVEL_W+u,old=used.get(k);
  if(old&&old!==tag)throw Error('Перекрытие · '+[tag,old,u,-v]);
  used.set(k,tag);
}
function box(tag,x,y,r,h){
  for(let u=x-r;u<=x+r;u++)for(let v=1;v<=h;v++)mark(tag+x,u,y-v);
}
function put(tag,cv,x,y,rx,ry,face=1){
  const a=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
  for(let j=0;j<Math.min(ry,cv.height);j++)for(let i=0;i<cv.width;i++)
    if(a[4*(j*cv.width+i)+3]>170)mark(tag,rn(x-rx*face)+i*face+(face<0?-1:0),rn(y-ry)+j);
}
for(const [x,y,n] of marks)box('огарки',x,y,n*2,15);
for(const [x,h] of NAVE.braziers)box('жаровня',x,-h,12,37);
for(const f of northFires('bone'))box('привал',f.x+SEAT,-f.h,10,33);
for(const p of G.props)put(p.k+p.x,p.cv,p.x,p.y,p.ax,p.ay);
for(const q of northPrizes('bone'))put(q.key,northCacheArt(q.k),q.x,yOf(q),16,43);
for(const q of G.chests){
  const b=new Buf(44,40);
  drawChest(b,22,40,0,true);drawChest(b,22,40,1,false);
  put('сундук'+q.x,b.canvas(),q.x,yOf(q),22,40);
}
for(const f of G.foes){
  f.draw(); // Щиты и клинки внутри одного строя намеренно заходят друг на друга.
  put(northR().steel.includes(f)?'строй'+f.rank:f.northKind+f.x,f.cv,f.x,f.y,f.rx,f.ry,f.face);
}
for(const r of RATS){
  const b=new Buf(40,22);
  for(const up of [0,.5,1])for(const w of [0,1.6,4.7])ratArt(b,20,18,{ph:0,g:0,w,up,sn:1});
  b.outline(EDGE);
  put('крыса'+r.x,b.canvas(),r.x,gOf(r),20,18,r.dir);
}
check('плиты и стойки',marks.length===11&&RATS.length===12&&G.chests.length===3);
G.foes=[];
for(const f of northFires('bone')){
  G.lastFire=f.i;G.fires[f.i]=true;atFire(f.i);pSet('move');testStep(16);
  G.cam.x=camAt(P.x)+.4;G.cam.h=f.h+17.7;G.hint=null;northR().legendT=0;
  stillShot('props-nave-rest-'+f.x);
}
