// Рыцарь остаётся на земле и прыгает навстречу настоящей Полуднице.
// Проверяем верх рисунка, включая дугу и след, у всех трёх фигур.
G.taken.jump=G.taken.parry=G.taken['guide-harvest']=1;
G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("harvest",6115);
const f=G.foes.find(v=>v.saga==="noon"),s=northR();
G.foes=[f];G.god=false;G.inBoss=true;G.bossDead=false;
f.rouse();testStep(96);
const paint=Actor.prototype.paint,draw=g.drawImage;
let actors=[],opacity=1,fade=0,prev=1;
Actor.prototype.paint=function(...args){
  const z=paint.apply(this,args);
  if(this.boss&&this.L?.head==='noon')actors.push(this);
  return z;
};
g.drawImage=function(src,x,y,...args){
  if(src===HS.cv&&!args.length){
    opacity=Math.min(opacity,g.globalAlpha);
    fade=Math.max(fade,Math.abs(g.globalAlpha-prev));prev=g.globalAlpha;
  }
  return draw.call(this,src,x,y,...args);
};
for(const face of [-1,1]){
  const air=face===1;
  if(air)f.nextPhase();
  f.begin('recover',3);s.bolts=[];s.marks=[];
  hereAt(6115);P.face=-face;P.hp=P.chip=maxHp();P.st=maxSt();P.inv=0;
  Object.assign(f,{x:P.x-face*112,y:P.y,face,beat:4,aware:true});
  testStep(68);f.pick();G.cards=[];G.banner=G.tip=G.hint=null;
  check('Готовит прыжок',f.action==='leap'&&waitFor(()=>f.state==='wind'&&f.anim>.6,100));
  drawFrame(1/60);
  waitFor(()=>f.state==='wind'&&f.anim>.85,100);drawFrame(1/60);
  if(air)press('jump');
  check('Отрыв от земли',waitFor(()=>f.state==='attack',50));
  let top=Infinity,bottom=Infinity,hero=Infinity,n=0;
  for(let i=0;i<17&&f.state==='attack';i++){
    if(i)testStep();actors=[];drawFrame(1/60);
    if([4,7,10,14].includes(i))__save(cv,'eclipse-rise-'+face+'-'+i);
    if(f.lift>=-1)continue;
    n=Math.max(n,actors.length);
    for(const a of actors){
      const j=a.buf.d.findIndex(v=>v&&v!==EDGE);
      top=Math.min(top,V.gy+V.eh+a.y-a.ry+(j/a.buf.w|0));
    }
    bottom=Math.min(bottom,V.h-V.gy-V.eh-ground(P.x));
    hero=Math.min(hero,V.gy+V.eh+P.y-42);
  }
  console.log('До верха, от земли до низа, рыцарь',top,bottom,hero);
  check('Кромка и все силуэты в кадре',n===(air?3:1)&&(V.h<160||top>=-1&&bottom>=39&&hero>8));
  check('Полудница приземлилась',f.hit&&Math.abs(f.y-ground(f.x))<.1);
  testStep(100);
}
check('Плавная тень под полосой здоровья',opacity>.38&&fade<.12);
if(V.h>=160&&V.h<=188&&V.w>=300&&V.w<=420)check('Коса за камнем остаётся видна',opacity<.75);
Actor.prototype.paint=paint;g.drawImage=draw;
