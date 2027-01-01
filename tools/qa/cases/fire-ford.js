// Стяг дружины и огонь внутри палатки. Съёмка швартовки обеих ладей
// помогает проверить, что источники на берегу остаются на своих местах.
G.roam=true;G.taken['guide-ford']=1;
for(const k of Object.keys(REFUGE_FOLK).concat(['tumi','ranveig']))G.taken['house-'+k]=1;
for(const a of GAOL_GUESTS)G.taken['find-prison-'+a.id]=1;
G.taken.saltWidow=1;G.taken.silkSaved=3;G.taken.freed=3;
await testPlace("ford",115);
const s=northR(),put=Fire.prototype.put,flames=[];
Fire.prototype.put=function(u,v,o,k){
  if(this===fireWax)flames.push({
    x:u+Math.floor(PX(V.ex)+1e-6),y:v-V.gy-Math.ceil(PX(V.eh)-1e-6)
  });
  return put.call(this,u,v,o,k);
};
function view(x,h,i,name,w=166,z=160){
  G.cam.x=camAt(x)+(i%2?.33:-.667);G.cam.h=h-38+(i%2?.67:-.333);
  G.cards=[];G.tip=G.banner=G.hint=null;
  G.ft+=.31;G.t+=.31;stepFires(.31);
  flames.length=0;drawFrame(.016);
  const c=document.createElement('canvas'),s=V.q;c.width=s*w;c.height=s*z;
  const u=c.getContext('2d');
  u.drawImage(cv,rn(s*(x-V.ex-w/2)),rn(s*(V.gy+V.eh-h-z/2)),w*s,z*s,0,0,w*s,z*s);
  __save(c,'fire-deck-'+name+'-'+i);
}

hereAt(258);
for(let i=0;i<4;i++){
  G.taken['house-snorri']=i<2?0:1;P.x=i%2?124:258;
  const n=fireWax.n;
  testStep(13);
  view(199,55,i,'ford-tent',216,150);
  const a=flames.filter(q=>q.x===199&&q.y===-26);
  const l=lights.filter(q=>q.x===199&&q.y===-30&&q.color==='#ff9329');
  check('огонь в палатке',a.length===1&&l.length===1&&n+13===fireWax.n);
}
hereAt(258);use('трубить');
const b=s.battle;
hereAt(454);
b.n=6;b.rest=false;fordAid(s,b);
check('команда плоскодонки',s.force.relief.length>=2);
for(const [i,t] of [.5,1.2,1.93,2.38,2.85,3.01,3.31,3.63,3.95,4.27,4.59,5.3].entries()){
  b.boat=t;b.count=clamp(rn((t-2.85)*4),0,5);
  s.force.skiff=Math.min(i*.21,1);
  view(484,72,i,'ford-ship',383,212);
  check('огонь остался на берегу',!flames.some(f=>f.x>270)&&!lights.some(q=>q.color==='#ff9329'&&q.x>270));
}
