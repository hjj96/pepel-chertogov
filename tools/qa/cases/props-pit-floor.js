// Из tools/qa запустить FRAMES=1 AREAS=mine2 node run.cjs props-pit-floor pit-tracks chests
const {A,B,C,D}=LOWER_PIT;
const labels=[],tablet=pitTablet,points=new Map();
pitTablet=function(b,x,y,n,d){
  labels.push({x,y:y-WORLD_UP,n,w:d?18:12});
  return tablet(b,x,y,n,d);
};
G.taken.ratking=G.taken.jump=1;
await testPlace('mine2',182,'move',-A);
pitTablet=tablet;
function mark(name,x,y){
  const k=y*LEVEL_W+x,last=points.get(k);
  if(last&&name!==last)throw Error('Перекрытие · '+[last,name,x,-y]);
  points.set(k,name);
}
function box(name,x0,x1,y0,y1){
  for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)mark(name,x,y);
}
function put(name,c,x,y,rx,ry,d=1){
  const w=c.width,h=c.height,ink=c.getContext('2d').getImageData(0,0,w,h).data;
  for(let j=0;j<Math.min(ry,h);j++)for(let i=0;i<w;i++){
    if(ink[4*(j*w+i)+3]<170)continue;
    const u=rn(x-rx*d)+i*d-(d<0?1:0),v=rn(y-ry)+j;
    if(v>=rn(y))continue;
    if(rockAt(u,-v))throw Error('За стеной '+[name,u,-v]);
    mark(name,u,v);
  }
}
for(const {x,y,n,w} of labels)box('номер '+n,x-w,x+w,y-9,y+7);
check('указатели',labels.length>=10);
for(const l of LADDERS)box('лестница '+l.x,l.x-9,l.x+9,-l.h1,-l.h0-1);
for(const f of northFires('mine2')){
  box('костёр '+f.x,f.x-12,f.x+12,-f.h-29,-f.h-1);
  box('привал '+f.x,f.x+SEAT-9,f.x+SEAT+9,-f.h-30,-f.h-1);
}
for(const x of RAIL_STOPS)box('тележка '+x,x-31,x+31,-B-33,-B-1);
for(const p of G.props)if(!p.K.deck)put(p.tag||p.over||p.k+p.x,p.cv,p.x,p.y,p.ax,p.ay);
for(const q of northPrizes('mine2'))put(q.key,northCacheArt(q.k),q.x,yOf(q),16,43);
for(const q of G.chests){
  for(let k=0;k<=8;k++)put('сундук'+q.x,chestSprite(k,k<8),q.x,yOf(q),18,33);
}
for(const f of G.foes){
  f.draw();put(f.constructor.name+f.x,f.cv,f.x,f.y,f.rx,f.ry,f.face);
}
for(const r of RATS){
  const b=new Buf(40,22);
  for(const up of [0,.5,1])for(const w of [0,1.6,4.7])ratArt(b,20,18,{ph:0,g:0,w,up,sn:1});
  b.outline(EDGE);
  put('крыса'+r.x,b.canvas(),r.x,gOf(r),20,18,r.dir);
}
check('четыре пути',RATS.length===16&&[A,B,C,D].every(h=>RATS.some(r=>gOf(r)===-h)));
