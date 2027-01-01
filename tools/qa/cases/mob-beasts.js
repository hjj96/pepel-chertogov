// Один и тот же ровный настил для всех размеров. Проверяем модель
// на первом кадре урона, ещё до смещения цели от удара.
await testPlace('web',520);
G.foes=[];P.x=570;
function frame(f,state,t){
  f.face=1;f.floor=()=>0;f.y=0;f.vx=0;
  if(typeof state==='string')f.state=state;
  else f.start(state);
  f.t=t;G.ft+=.1;
  f.simCloth(1/60);f.draw();
  return f;
}
function clearEdges(f){
  const {w,h,d}=f.buf;
  for(let i=0;i<w;i++)if(d[i]||d[w*(h-1)+i])return false;
  for(let i=0;i<w*h;i+=w)if(d[i]||d[i+w-1])return false;
  return true;
}
function touches(f){
  return Math.abs(f.tip[0]-f.rx-f.atk.reach)<2&&f.tip[1]<f.ry&&clearEdges(f);
}
const potboy=i=>new Potboy(520,0,i,'idle',1,[210,800]);
for(const name of ['heap','troll',0,1,2,3,4]){
  const make=()=>typeof name==='number'?potboy(name):sagaFoe(name,520);
  for(const a of [MT.smash,MT.sweep]){
    const f=frame(make(),a,a.from);
    check((f.title||name)+' · '+a.anim,touches(f));
  }
}
// Меряем внешний обод тарелки, чтобы не спутать расчёт руки с
// фактическим положением посуды при переходе из модели в снаряд.
const slab=volSlab;
let rim;
volSlab=function(edge){
  if(!rim&&edge.length===14&&edge[0].length===2&&Math.abs(edge[0][0]-edge[7][0]-26)<.01){
    rim=[(edge[0][0]+edge[7][0])/2,edge[0][1]];
  }
  return slab.apply(this,arguments);
};
try{
  for(let i=0;i<5;i++){
    const f=frame(potboy(i),'sleep',1.54);
    check(f.title+' · во сне кисти не уходят за край',clearEdges(f));
    for(const [t,x,y] of [[.48,43,-14],[1.183,39,-78],[1.25]]){
      rim=null;const cook=frame(potboy(i),'hurl',t);
      check(f.title+' · тарелка '+t,x===undefined?!rim:
        rim&&Math.hypot(rim[0]-cook.rx-x,rim[1]-cook.ry-y)<1);
    }
  }
}finally{volSlab=slab;}
for(const a of Object.values(DR)){
  check('Скелет · '+a.anim,touches(frame(sagaFoe('bones',520),a,a.from)));
}
for(const birth of [0,1,2]){
  const f=sagaFoe('bones',520,{birth});
  f.rise(590,0,'summon');
  for(const u of [.55,.74,.92]){
    frame(f,'rise',f.gap+f.lengthT*u);
    check('Сборка '+birth+' · по одному отблеску на глазницу '+u,f.eyes.length<=4);
  }
}
for(const a of Object.values(SV)){
  check('Пепельник · '+a.anim,clearEdges(frame(sagaFoe('ashen',520),a,a.from)));
}
const ally=new Actor(520,'oathBone');
ally.floor=()=>0;ally.y=0;ally.face=1;
ally.simCloth(1/60);
ally.paint(sample('oathCut',.387),'cut');
check('Побратим · в момент урона клинок у груди',Math.abs(ally.tip[0]-ally.rx-49)<2&&
  Math.abs(ally.tip[1]-ally.ry+20)<4);
