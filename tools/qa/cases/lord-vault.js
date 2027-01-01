/* Взлёт и удар на настоящих аренах. Считаем край силуэта вместе
   с оружием и следом. Узкое окно: WIDTH=1280 HEIGHT=480. */
G.taken.jump=G.taken.parry=1;G.fires.fill(true);G.lv={hp:7,st:5,str:4};
const paint=Actor.prototype.paint;
let actor;
Actor.prototype.paint=function(...args){
  const z=paint.apply(this,args);
  if(this.boss)actor=this;
  return z;
};
for(const [id,saga,x,h] of [['burrow','cook',3400,LARDER.C],['pass','skadi',6550,0],['prison','jailer',2220,GAOL.D]]){
  if(__areas.length&&!__areas.includes(saga))continue;
  G.taken['guide-'+id]=1;await testPlace(id,x,'move',h?-h:ground(x));
  const f=G.foes.find(v=>v.saga===saga);
  G.foes=[f];G.god=true;G.inBoss=true;G.bossDead=false;
  f.rouse();f.tasted=true;f.litter=0;f.hounds=0;
  for(const face of [-1,1]){
    const label=saga+' · '+face;
    f.begin('recover',10);hereAt(x+face*88,h||undefined);P.face=-face;duelClear();
    Object.assign(f,{x:x-face*101,y:P.y,face,lift:0,phase:face<0?1:2,beat:0,aware:true});
    testStep(60);G.cards=[];G.banner=G.tip=G.hint=null;
    f.action='leap';f.unblock=true;f.targetX=P.x;f.begin('wind',.91);
    waitFor(()=>f.state==='wind'&&f.anim>.7,100);drawFrame(1/60);
    waitFor(()=>f.state==='wind'&&f.anim>.85,100);drawFrame(1/60);
    check('Отрыв от земли · '+label,waitFor(()=>f.state==='attack',50));
    let top=Infinity,gap=0,apex=false;
    for(let i=0;i<40&&f.state==='attack'&&!f.hit;i++){
      if(i)testStep();
      actor=null;drawFrame(1/60);
      if([4,7,10,14].includes(i))__save(cv,'rise-'+saga+'-'+face+'-'+i);
      if(!actor)throw Error('Пропала фигура · '+label);
      const {buf,y,ry,hand,hand2,wa}=actor;
      const j=buf.d.findIndex(v=>v&&v!==EDGE);
      if(j<0)throw Error('Пустой силуэт · '+label);
      top=Math.min(top,V.gy+V.eh+y-ry+(j/buf.w|0));
      if(f.lift<-58)apex=true;
      if(saga==='cook'){
        const dx=hand2[0]-hand[0],dy=hand2[1]-hand[1];
        gap=Math.max(gap,Math.abs(Math.cos(wa)*dy-Math.sin(wa)*dx));
      }
    }
    check('Вся дуга в кадре · '+label,apex&&(V.h<160||top>=-1));
    if(saga==='cook')check('Хват в полёте · '+label,gap<.15);
    check('Приземление и удар · '+label,f.hit&&Math.abs(f.y-ground(f.x))<.1);
    testStep(100);
  }
}
Actor.prototype.paint=paint;
