// Из tools/qa запустить FRAMES=1 node run.cjs props-yard-path props-yard-rails
G.taken.ratking=1;
await testPlace('barrows',90);
const rows=northR().bands;
northR().bands=[];
const map=new Map();
function put(name,c,x,y,rx,ry,d=1,against=false){
  const w=c.width,a=c.getContext('2d').getImageData(0,0,w,c.height).data;
  for(let j=0;j<c.height;j++)for(let i=0;i<w;i++){
    if(a[4*(j*w+i)+3]<170)continue;
    const u=rn(x-rx*d)+i*d-(d<0?1:0),v=rn(y-ry)+j,k=v*LEVEL_W+u;
    if(v>=rn(y))continue;
    if(against&&map.has(k))throw Error([name,map.get(k),u,-v]);
    if(!against)map.set(k,name);
  }
}
function road(){
  map.clear();
  for(const p of G.props)if(!p.K.deck&&p.s==='ok')put(p.k+p.x,p.cv,p.x,p.y,p.ax,p.ay);
  for(const c of G.chests)for(let n=0;n<=8;n++)
    put(c.id,chestSprite(n,n<8),c.x,yOf(c),18,33,1,true);
  for(const q of northPrizes('barrows'))put(q.key,northCacheArt(q.k),q.x,yOf(q),16,43,1,true);
  for(const f of G.foes)if(!f.apart&&f.draw){
    f.draw();put(f.constructor.name+f.x,f.cv,f.x,f.y,f.rx,f.ry,f.face,true);
  }
  for(const p of G.props)if(p.K.deck&&p.s==='ok'&&!deckPlan(p.o))put(p.id,p.cv,p.x,p.y,p.ax,p.ay);
  for(const c of G.chests)put(c.id,chestSprite(0,true),c.x,yOf(c),18,33);
  for(const r of RATS){
    const b=new Buf(40,22);
    for(const up of [0,.5,1])for(const w of [0,1.6,4.7])ratArt(b,20,18,{ph:0,g:0,w,up,sn:1});
    b.outline(EDGE);
    for(const d of [1,-1])put('крыса'+r.x,b.canvas(),r.x,gOf(r),20,18,d,true);
  }
}
road();
check('четыре норы у оград',RATS.length===4);
G.foes=[];
for(const p of G.props.filter(p=>p.K.deck))smash(p,1,1.3);
testStep(130);
road();
check('под обвалом нет крыс',RATS.every(r=>r.s==='sit')&&G.chests.every(c=>!c.h));
// Показываем каждый ряд издали, пока он не услышал героя.
northR().bands=rows;
for(const row of rows)row.up=true;
map.clear();
for(const o of northPrizes('barrows'))put(o.key,northCacheArt(o.k),o.x,yOf(o),16,43);
for(const row of rows){
  G.foes=[];row.up=false;hereAt(row.x-262);
  check('спит ряд '+row.x,G.foes.length===row.n&&G.foes.every(f=>f.state==='sleep'));
  for(const f of G.foes){
    f.draw();put('засада'+f.x,f.cv,f.x,f.y,f.rx,f.ry,f.face,true);
  }
}
