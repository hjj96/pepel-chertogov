// Молот Альвиса. Смотрим действительную фигуру после решения суставов,
// а не только угол, который просит кузнец.
G.taken['house-alvis']=1;G.taken.courtHatch=1;
await testPlace("refuge",1202);
G.embers=12000;G.taken.ironOre=8;hereAt(1202);
const {x,name}=REFUGE_FOLK.alvis,y=ground(x),tool=COURT_MALLET;
const actor=Actor.prototype.paint,sound=AU.play;
let a,frames=0,blows=0,gap=99,nameGap=99,reach=0,aim=0;
Actor.prototype.paint=function(...args){
  if(this.L===LOOK.courtAlvis)a=this;
  return actor.apply(this,args);
};
AU.play=function(k,v,p){
  if(k!=='clang'||Math.abs(v-.38*volOf(x-tool.offset))>1e-4)return sound.apply(this,arguments);
  if(Math.abs(p-panOf(x-tool.offset))>.001)throw Error('голос наковальни не у бойка');
  blows++;
};
function checkFrame(){
  const before=blows;
  testStep();
  const s=northR(),m=s.mallet;
  V.ex=G.cam.x-V.w/2+((frames%7)-3)/7;V.eh=G.cam.h+((frames%9)-4)/9;
  V.fx=PX(V.ex)-Math.floor(PX(V.ex)+1e-6);V.fy=Math.ceil(PX(V.eh)-1e-6)-PX(V.eh);
  lights.length=0;refugeFolk('alvis',x,y,P.x>x?1:-1);
  if(a.face!==-1)throw Error('спиной к наковальне');
  const handGap=Math.hypot(a.hand[0]-a.head[0],a.hand[1]-a.head[1]);
  gap=Math.min(gap,handGap);
  const error=Math.hypot(a.wx(a.hand2[0])-x+13,a.wy(a.hand2[1])-y+18);
  reach=Math.max(reach,error);
  const u=farX(a.x+a.rx-V.ex)-(rn(x)-Math.floor(PX(V.ex)+1e-6));
  const v=farY(V.gy+V.eh+a.y-a.ry)-(rn(y)+V.gy+Math.ceil(PX(V.eh)-1e-6));
  const width=textWidth(name)/2+1;
  let bot=-100,left=0,right=0;
  for(let j=a.oy-59;j<a.oy-22;j++)for(let i=a.ox+8;i<a.ox+35;i++){
    if(!a.buf.get(i,j))continue;
    const px=u-i-.5,py=v+j+.5;
    nameGap=Math.min(nameGap,Math.hypot(Math.max(-px-width,0),Math.max(py+46,0)));
    if(i>a.ox+17){
      if(py>bot){bot=py;left=right=px;}
      else if(py===bot)left=px;
    }
  }
  const beat=Math.floor((G.ft-tool.hit)/tool.period),fall=G.ft-tool.hit-beat*tool.period;
  const spark=lights.some(l=>l.x===x-tool.offset&&l.y===y-29&&l.r===40);
  if(spark!==(m.flash===beat&&fall>=0&&fall<.53))throw Error('окалина в паузе');
  if(before!==blows){
    if(!spark||fall<0||fall>.017||m.wait||a.t!==G.ft)throw Error('звук без удара');
    const miss=Math.max(0,left+tool.offset,-tool.offset-right);
    aim=Math.max(aim,miss);
    if(blows===1)stillShot('fire-anvil-strike');
    if(Math.abs(bot+28)>1.65||miss>3)throw Error('боёк и полоса');
  }
  frames++;
}
function run(n){for(let j=0;j<n;j++)checkFrame();}
try{
  run(330);check('входит в ритм',blows>=2);
  hereAt(1168);run(670);
  const start=blows;
  for(const s of [-1,1]){
    hereAt(x+s*24);run(19);
    use('Альвис');
    if(s<0)clickText('закалить до');
    sagaClose();run(252);
    if(s<0)check('пауза у лица',northR().mallet.rest===1&&blows===start);
  }
  const reset=blows;
  hereAt(1200);run(248);
  check('снова стучит',blows>=reset+1&&northForge()===1);
  for(const d of [1,-1]){
    I.kr=d>0;I.kl=d<0;
    let count=0;
    for(let i=0;i<190&&d*(P.x-x)<72;i++){
      checkFrame();
      if(Math.abs(P.x-x+tool.offset)<16){
        if(!northR().mallet.wait||northR().mallet.rest<.8)throw Error('бьёт у шлема');
        count++;
      }
    }
    I.kr=I.kl=false;testStep(16);
    check('подходит к полосе '+d,count>6);
  }
  console.log('зазоры',gap,nameGap,'рукояти',reach,'боёк',aim);
  check(frames+' поз · лицо и имя',gap>=9&&nameGap>=1);
  check('клещи в ладони',reach<=.55);
}finally{Actor.prototype.paint=actor;AU.play=sound;}
