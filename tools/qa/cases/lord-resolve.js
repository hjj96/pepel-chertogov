// Одному залпу отвечает один знак. Новый замах начинается с нуля,
// после жеста есть всё штатное окно блика.
G.taken.jump=G.taken.parry=G.taken['guide-pass']=1;
await testPlace('pass',6213);G.god=false;G.inBoss=true;
const x=rn((ARENA.x0+ARENA.x1)/2),y=ground(x),s=northR();
P.x=x+42;P.y=ground(P.x);P.air=false;
const enemy=id=>{
  const f=new SagaLord(id,x);G.foes=[f];f.face=1;f.aware=true;
  f.duelT=5;f.begin('move',1);s.marks=[];s.bolts=[];return f;
};
const encounter=(f,how='block')=>{
  f.action='swing';f.beat++;f.duelT+=1.9;f.begin('attack',.51);
  pSet(how);P.t=.21;P.inv=how==='roll'?.27:0;P.face=-1;
  P.st=maxSt();P.hp=P.chip=maxHp();
  f.swingHit(11);G.stop=0;f.begin('recover',.51);
  f.duelT+=.86;f.begin('move',1);
};
const paint=Actor.prototype.paint;
let actor;
Actor.prototype.paint=function(...args){
  const res=paint.apply(this,args);if(this.boss)actor=this;return res;
};
const sheet=document.createElement('canvas'),side=168;
sheet.width=side*4;sheet.height=side*2;
const grid=sheet.getContext('2d');grid.imageSmoothingEnabled=false;
const view={...V};
g.save();g.resetTransform();g.imageSmoothingEnabled=false;
const rows=[
  ['cook',2,'cast'],
  ['skadi',2,'leap']
];
for(const [row,[id,n,counter]] of rows.entries()){
  const f=enemy(id);
  for(let i=1;i<=n;i++){
    encounter(f);
    if(i<n&&f.intent)throw Error('Ранний ответ '+id);
  }
  check('Щит узнан · '+id,f.intent==='shield'&&f.cd>=.43);
  Object.assign(V,{w:360,ex:x-149,gy:189-y,eh:0,fx:0,fy:0,q:1});
  const nod=[];
  for(const [i,t] of [.02,.105,.26,.42].entries()){
    f.t=f.anim=t;G.ft+=.05;G.t+=.05;
    g.fillStyle=i%2?'#434956':'#525863';g.fillRect(0,0,360,198);
    actor=null;sagaLordArt(f);
    if(!actor)throw Error('Пропал владыка '+id);
    const a=actor,d=id==='cook'?66:44;
    nod.push(a.lastP.nod);
    const X=149+a.x-x+a.head[0]-a.rx,Y=189+a.y-y+a.head[1]-a.ry;
    grid.drawImage(cv,rn(X-d/2),rn(Y-d/2),d,d,i*side,row*side,side,side);
  }
  check('Взгляд до блика · '+id,nod[1]-nod[2]>8);
  pSet('move');f.pick();
  const T=counter==='leap'?.91:1.03;
  check('Новый приём с полным замахом · '+id,f.action===counter&&f.state==='wind'&&f.unblock===true);
  check('Жест не остался · '+id,!f.intent&&!f.t&&
    Math.abs(f.dur-T)<.001&&!f.g1);
}
g.restore();Actor.prototype.paint=paint;Object.assign(V,view);
__save(sheet,'lord-resolve');
const f=enemy('skadi');
encounter(f);f.readDefence('block',f.beat);f.readDefence('block',f.beat-1);
check('Один залп, запоздалая стрела',f.noticed.count===1);
encounter(f,'move');check('Рана сбивает счёт',!f.noticed&&!f.intent);
encounter(f,'roll');encounter(f);check('Смена защиты',!f.intent);
encounter(f,'roll');encounter(f,'roll');check('Два переката',f.intent==='roll');
pSet('move');P.inv=0;f.pick();
check('Град по месту переката',f.action==='cast');
encounter(f);check('Пауза перед следующим ответом',!f.noticed);
const j=enemy('jailer');encounter(j);encounter(j);j.begin('kneel',1.56);
check('Сбитая стойка стирает память',!j.noticed&&!j.intent);
/* Сурт дерётся по своей таблице: к щиту привыкает и чаще берётся за то, чего щитом не взять.
   Такие приёмы у него во второй половине, когда горит огненный клинок. */
const giant=enemy('surt');Object.assign(giant,{phase:2,snapped:true,brand:1,flame:1});
const unshielded=()=>{let n=0;for(let i=0;i<400;i++){
  giant.used={};giant.lastMove='';if(DUEL.surt.moves[duelPick(giant,DUEL.surt,150)]?.unblock)n++;}return n;};
const before=unshielded();for(let i=0;i<4;i++){giant.beat++;duelLearn(giant,'block');}
const after=unshielded();check('Сурт привыкает к щиту · '+before+' → '+after,habitK(giant)==='block'&&400-after<(400-before)*.7);
