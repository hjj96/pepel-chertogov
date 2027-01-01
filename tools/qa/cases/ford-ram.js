/* Каждое касание тарана сверяем с рисунком: клык там, где рыцарю больно,
   обе кисти на древке, низкие удары идут по камню, пятка бьёт назад.
   И всё это в обе стороны. */
G.roam=true;G.taken.jump=G.taken.parry=G.taken['guide-ford']=1;
await testPlace('ford',1065);
const f=G.foes.find(v=>v.saga==='siege'),s=northR(),W=DUEL.siege;
G.foes=[f];G.god=true;G.inBoss=true;G.bossDead=false;
f.rouse();testStep(96);
const paint=Actor.prototype.paint;
let a,pose;
Actor.prototype.paint=function(p,state){
  const z=paint.apply(this,arguments);
  if(this.L.head==='sgSiege'){a=this;pose=p;}
  return z;
};
const tip=()=>[a.tip[0]-a.rx,a.tip[1]-a.ry];
const grip=()=>{const dx=a.hand2[0]-a.hand[0],dy=a.hand2[1]-a.hand[1];return Math.abs(dx*Math.sin(a.wa)-dy*Math.cos(a.wa))<.45&&Math.hypot(dx,dy)>11;};
function floor(){
  let bottom=-Infinity;
  for(let j=rn(a.tip[1]);j<rn(a.tip[1])+16;j++)for(let i=rn(a.tip[0])-13;i<rn(a.tip[0])+4;i++){
    const c=a.buf.get(i,j);if(c&&c!==EDGE)bottom=Math.max(bottom,j+1-a.ry);
  }
  return bottom;
}
function go(key,face,d,phase=1){
  duelClear();I.clear();s.bolts=[];s.marks=[];
  Object.assign(f,{x:1100,face,phase,y:ground(1100),lift:0,ropeT:0,lashes:0,haul:null,cd:9,surge:9,puff:0,ramStone:null,crewGone:false,burning:false,burn:0,hp:f.hpMax});
  hereAt(1100+face*d);P.face=-face;f.begin('move',1);duelGo(f,key);f.surge=9;f.wait=f.wait0=0;
}
for(const face of [-1,1]){
  for(const [key,d] of [['swing',90],['tusk',80],['leap',160],['cast',140]]){
    const m=W.moves[key],H=m.hits||[{}];go(key,face,d);
    check('Готовит '+key+' '+face,waitFor(()=>f.state==='wind'&&f.anim>.86,100));testShot('ford-wind-'+key+face);
    for(let i=0;i<H.length;i++){
      check('Удар '+key+' '+i+' '+face,waitFor(()=>f.state==='attack'&&f.struck>i,120));
      a=null;drawFrame(1/60);drawFrame(1/60);testShot('ford-hit-'+key+i+face);
      const [x,y]=tip(),hi=H[i].hi??m.hi;
      check('Клык достаёт туда, где больно · '+key+' '+i+' '+face+' · '+x.toFixed(0)+' из '+hi,x>hi-15&&x<hi+14);
      check('Обе кисти на древке · '+key+' '+i+' '+face,grip());
      if(key==='cast')check('Клык у самых плит · '+key+' '+face,Math.abs(floor())<2.6);
      if(key==='leap'||key==='tusk')check('Клык низко · '+key+' '+face,y>-14&&y<2);
      if(key==='swing')check('Таран на высоте груди · '+face,y>-42&&y<-24);
    }
    check('Стоит на земле '+key+' '+face,waitFor(()=>f.action!==key||['recover','stuck','move'].includes(f.state),160)&&Math.abs(f.y-ground(f.x))<.5);
  }
  /* Бежит, выставив клык. */
  go('rush',face,250);check('Побежал '+face,waitFor(()=>f.state==='run'&&f.t>.5,160));a=null;drawFrame(1/60);testShot('ford-run-'+face);
  check('Клык впереди на бегу '+face,tip()[0]>92&&tip()[0]<112&&tip()[1]>-44&&tip()[1]<-24&&grip());
  /* Пяткой назад. */
  go('heel',face,-50);waitFor(()=>f.state==='attack'&&f.struck>0,120);a=null;drawFrame(1/60);testShot('ford-heel-'+face);
  check('Пятка летит назад '+face,pose.f1x<-15&&pose.f1y<-5);
}
Actor.prototype.paint=paint;
