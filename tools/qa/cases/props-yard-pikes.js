// Из tools/qa запустить FRAMES=1 node run.cjs props-yard-pikes props-yard-rails
// После первого удара от земли можно дойти до каждой оставшейся
// заклёпки. Контроль идёт снизу вверх по сетке, как у fire-yard.
await testPlace('barrows',90);G.foes=[];northR().bands=[];
function detached(p){
  const b=p.raw,d=b.d.slice(),q=[];
  function add(i){if(d[i]){d[i]=0;q.push(i);}}
  for(let x=0;x<b.w;x++){
    const h=p.ay+rn(ground(p.x-p.ax+x))-rn(ground(p.x));
    for(let y=h-1;y<b.h;y++)add(y*b.w+x);
  }
  while(q.length){
    const i=q.pop();
    for(let x=-1;x<=1;x++)for(const y of [-b.w,0,b.w])add(i+x+y);
  }
  return d.some(Boolean);
}
const rails=G.props.filter(p=>p.k==='tombrail');
let hits=0,broken=0;
for(const p of rails){
  if(detached(p))throw Error('разрыв до удара '+p.x);
  for(const a of [-20,0,20])for(const h of [6,17,26,34]){
    const o={...p};
    G.bits=[];
    batter(o,1,1,{x:o.x+a,y:o.y-h});
    if(o.s!=='ok'||o.hp!==1||o.cv===p.cv||detached(o))throw Error('железо в воздухе '+[o.x,a,h]);
    if(G.bits.some(q=>q.prop!=='iron'||!Number.isFinite(q.x+q.y+q.vy)))throw Error('обломок '+o.x);
    if(G.bits.length>2)broken++;
    hits++;
  }
}
check('связь с землёй после каждого из '+hits+' ударов',hits===216);
check('отделились обломки острых пик',broken>0);
