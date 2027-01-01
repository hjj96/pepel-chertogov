// Из tools/qa запустить FRAMES=1 node run.cjs props-wild-pack wild props-wild-porch
// Глубокие раскосы находятся за предметами. В проходах учитываем
// лестницы, несущие столбы и весь ход челюстей, включая колышек капкана.
G.taken.ratking=1;
await testPlace("wild",90);
const wall=new Map(),men=new Map(),bad=new Map();
function stamp(tag,cv,x,y,rx,ry,d=1,lo=0,hi=cv.height,mob=false){
  const w=cv.width,data=cv.getContext('2d').getImageData(0,0,w,cv.height).data;
  for(let i=0;i<w;i++)for(let j=lo;j<hi;j++){
    if(data[(j*w+i)*4+3]<170)continue;
    const u=rn(x-rx*d)+i*d-(d<0?1:0),v=rn(y-ry)+j;
    if(v>=rn(y))continue;
    const k=v*LEVEL_W+u,hit=wall.get(k)||men.get(k);
    if(hit&&hit!==tag)bad.set(tag+' / '+hit,[u,-v]);
    (mob?men:wall).set(k,tag);
  }
}
function rect(tag,x,y,w,h){
  const b=new Buf(w,h);b.rect(0,0,w,h,HUE.iron[1]);
  stamp(tag+x,b.canvas(),x,y,rn(w/2),h);
}
for(const p of G.props)if(!p.K.deck)stamp(p.tag||p.over||p.k+p.x,p.cv,p.x,p.y,p.ax,p.ay);
for(const c of G.chests)for(let n=0;n<9;n++)
  stamp(c.id,chestSprite(n,n<8),c.x,yOf(c),18,33);
for(const q of northPrizes('wild'))stamp(q.k+q.x,northCacheArt(q.k),q.x,yOf(q),16,43);
for(const l of LEDGES)if(l.breakable)
  for(const x of [l.x0+4,l.x1-4])rect('стойка',x,ground(x),8,rn(ground(x)+l.h+14));
for(const l of LADDERS)rect('лестница',l.x,-l.h0,16,rn(l.h1-l.h0));
for(const f of northFires('wild'))rect('костёр',f.x,ground(f.x),23,26);
for(const q of G.traps)for(const d of [true,false])for(let n=0;n<=10;n++)
  stamp('капкан'+q.x,trapSprite(n/10,d),q.x,ground(q.x),22,17);
const rat=new Buf(40,22);
for(const up of [0,.5,1])for(const w of [0,1.6,4.7])ratArt(rat,20,18,{ph:0,g:0,w,up,sn:1});
rat.outline(EDGE);
for(const r of RATS)for(const d of [-1,1])stamp('крыса'+r.x,rat.canvas(),r.x,gOf(r),20,18,d);
// У четвёртого сундука проверяем и место на земле в случае обрыва тросов.
const chest=G.chests.at(-1),ladder=LADDERS.find(l=>l.deck==='wild-deck6');
for(let n=0;n<9;n++)stamp(chest.id,chestSprite(n,n<8),chest.x,ground(chest.x),18,33);
const wolves=G.foes.filter(f=>f.type==='warg');
check('масть и размер стаи',wolves.map(f=>f.k>1?'белый':f.look).join()==='brown,grey,grey,brown,brown,grey,белый,белый,белый,brown,brown,grey');
check('вещи и ловушки',G.props.length===92&&G.traps.length===11);
for(let i=0;i<=24;i++){
  if(i)testStep(15);
  men.clear();
  for(const f of G.foes){
    f.draw();
    const tag=f.northKind+f.home;
    if(f.cut)stamp(tag,f.lowCv,f.x,f.y,f.ox,f.lowY,f.face,f.lowY+f.cut-1,f.lowCv.height,true);
    stamp(tag,f.cv,f.x,f.y,f.rx,f.ry,f.face,0,f.cut?f.oy+f.cut:f.cv.height,true);
  }
}
if(bad.size)console.log('пересечения',JSON.stringify(Object.fromEntries(bad)));
check('читаются пропсы и силуэты',!bad.size);
G.foes=[];
G.taken.hornlet=1;
for(const d of [-1,1]){
  hereAt(WATCH_DEN+d*35);
  check('щенок виден с обеих сторон '+d,G.prompt?.s==='Свистнуть'&&!P.held);
  stillShot('props-pack-den'+d);
}
hereAt(4872-32);P.face=1;press('light');testStep(56);
check('у столба можно спустить капкан',G.traps.find(t=>t.x===4872)?.s==='shut'&&!P.held);
for(const d of [-1,1]){
  hereAt(ladder.x+d*25);stride(ladder.x);
  use('подняться');
  check('вышел на мостки',waitFor(()=>P.state==='move'&&Math.abs(P.y+ladder.h1)<1));
  stillShot('props-pack-top'+d);
  for(const x of [ladder.x-13,ladder.x+13]){
    hereAt(x,ladder.h1);
    check('команда спуска по всей ширине',G.prompt?.s==='Спуститься');
  }
  for(const x of [chest.x-25,chest.x+25]){
    hereAt(x,chest.h);
    check('доступ к сундуку с обеих сторон',G.prompt?.s==='Открыть сундук');
  }
  stride(ladder.x);use('спуститься');
  check('спустился',waitFor(()=>P.state==='move'&&Math.abs(P.y-ground(P.x))<2));
}
smash(G.props.find(p=>p.id===ladder.deck),1,1.3);
testStep(111);stillShot('props-pack-fallen');
check('сундук на тропе',!chest.h&&ladder.off);
stride(chest.x-21);use('Открыть сундук');
check('сундук открылся',waitFor(()=>chest.open&&P.state==='move'&&G.taken[chest.id]));
stillShot('props-pack-open');
