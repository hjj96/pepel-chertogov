// Снорри разворачивается, смеётся, показывает товар. Клюка стоит на полу,
// именная табличка, чаши и огонёк не задевают друг друга.
G.taken['house-snorri']=1;G.taken.courtHatch=1;
const {x,name}=REFUGE_FOLK.snorri;
await testPlace("refuge",x-81);
const y=ground(x),paint=Actor.prototype.paint,rect=g.fillRect;
const X=x=>rn(x)-Math.floor(PX(V.ex)+1e-6),Y=y=>V.gy+Math.ceil(PX(V.eh)-1e-6)+rn(y);
let actor,frames=0,base=0,grip=0,offset=0,gap=99,room=99;
const steps=new Set(),poses=new Set(),faces=new Set();
Actor.prototype.paint=function(...args){
  if(this.L===LOOK.courtSnorri)actor=this;
  return paint.apply(this,args);
};
function scales(){
  const step=rn(2.6*Math.sin(G.ft*2.6)),bowl=[],bar=[];
  steps.add(step);
  g.fillRect=function(u,v,w,h){
    const c=this.fillStyle;
    if(c==='#e1ab52'&&w===7)bowl.push([u-X(x)+3,v-Y(y)]);
    if(c==='#f3bf5a'&&w===1)bar.push([u-X(x),v-Y(y)]);
    return rect.apply(this,arguments);
  };
  try{refugeScene(false);}finally{g.fillRect=rect;}
  if(!bar.some(([u,v])=>u===-29&&v===-52))throw Error('ось коромысла');
  for(const s of [-1,1]){
    const u=-29+s*8,v=-52-s*step;
    if(!bar.some(([a,b])=>a===u&&b===v)||!bowl.some(([a,b])=>a===u&&b===v+9))
      throw Error('подвес чаши');
  }
}
function inspect(){
  testStep();
  V.ex=G.cam.x-V.w/2+(frames%7-3)/7;V.eh=G.cam.h+(frames%9-4)/9;
  V.fx=PX(V.ex)-Math.floor(PX(V.ex)+1e-6);V.fy=Math.ceil(PX(V.eh)-1e-6)-PX(V.eh);
  lights.length=0;
  if(frames%13===0)scales();
  refugeFolk('snorri',x,y,P.x>x?1:-1);
  const a=actor,f=a.face;
  poses.add(a.courtKey);faces.add(f);
  const u=farX(a.x-a.rx*f-V.ex)-X(x);
  const v=farY(V.gy+V.eh+a.y-a.ry)-Y(y);
  grip=Math.max(grip,Math.hypot((a.wx(a.hand[0])-x)*f-13.1,a.wy(a.hand[1])-y+14.75));
  const half=textWidth(name)/2+1;
  let foot=-99,left=0,right=0;
  for(let i=a.ox;i<=a.ox+22;i++){
    for(let j=a.oy-55;j<=a.oy-35;j++){
      if(!a.buf.get(i,j))continue;
      const dx=u+(i+.5)*f,dy=v+j+.5;
      gap=Math.min(gap,Math.hypot(Math.max(0,Math.abs(dx)-half),Math.max(0,dy+46)));
      room=Math.min(room,dx+17);
    }
    if(i>a.ox+10)for(let j=a.oy-5;j<=a.oy+4;j++)if(a.buf.get(i,j)){
      const dx=u+(i+.5)*f,dy=v+j+.5;
      if(dy>foot){foot=dy;left=right=dx;}
      else if(dy===foot)right=dx;
    }
  }
  offset=Math.max(offset,Math.abs((left+right)/2-13.5*f));
  base=Math.max(base,Math.abs(foot));
  frames++;
}
try{
  // Снорри смеётся только когда Грохотун учуял лепёшку.
  for(const cake of [0,1])for(const s of [-1,1]){
    BAG.goods.cake=cake;
    hereAt(x+s*29);P.face=-s;testStep(15);
    use('Снорри');sagaClose();
    for(let j=0;j<390;j++)inspect();
    stillShot('fire-crook-'+(cake?'cake-':'')+s);
    I.kr=s<0;I.kl=s>0;
    for(let j=0;j<120&&s*(P.x-x)>-81;j++)inspect();
    I.kr=I.kl=false;testStep(10);
  }
  console.log('ладонь',grip,'пятка',base,offset,'имя',gap,'весы',room);
  check(frames+' поз',faces.size===2&&poses.size===3&&steps.size===7);
  check('опора у ног',grip<.8&&base<2&&offset<=2.1);
  check('свободная клюка',gap>=.9&&room>=.5-1e-6);
}finally{Actor.prototype.paint=paint;}
