// Пятка лопаты, кольцо черенка относительно подписи и свободный ход оберега.
G.taken['house-yorunn']=1;
const {x,name}=REFUGE_FOLK.yorunn;
await testPlace("refuge",x-66);
const y=ground(x),paint=Actor.prototype.paint,rect=g.fillRect;
const steel=new Set(['#2b3039','#657787','#414f5d','#d7ddc9'].map(c=>hex(c)));
let actor,frames=0,poses=0,foot=0,gap=99,free=99,high=0,low=99,charm;
Actor.prototype.paint=function(...args){
  if(this.L===LOOK.courtYorunn)actor=this;
  return paint.apply(this,args);
};
function inspect(){
  testStep();
  V.ex=G.cam.x-V.w/2+(frames%7-3)/7;V.eh=G.cam.h+(frames%9-4)/9;
  const ex=Math.floor(PX(V.ex)+1e-6),ey=V.gy+Math.ceil(PX(V.eh)-1e-6);
  V.fx=PX(V.ex)-ex;V.fy=ey-V.gy-PX(V.eh);
  charm=null;
  g.fillRect=function(u,v,w,h){
    if(w===4&&h===3&&this.fillStyle==='#e2cb98')charm={x:u,y:v};
    return rect.apply(this,arguments);
  };
  try{refugeFolk('yorunn',x,y,P.x>x?1:-1);}finally{g.fillRect=rect;}
  const a=actor,f=a.face;
  const u=farX(a.x-a.rx*f-V.ex),v=farY(V.gy+V.eh+a.y-a.ry);
  if(!charm||charm.x+1!==rn(a.wx(a.hand2[0]))-ex||charm.y-7!==rn(a.wy(a.hand2[1]))+ey)
    throw Error('оберег и кисть');
  high=Math.max(high,ey+y-charm.y);low=Math.min(low,ey+y-charm.y);
  const half=textWidth(name)/2+1;
  let blade=-99;
  for(let i=a.ox-28;i<a.ox;i++){
    const dx=u+(i+.5)*f-x+ex;
    for(let j=a.oy-55;j<a.oy-38;j++)if(a.buf.get(i,j)){
      const dy=v+j+.5-ey-y;
      gap=Math.min(gap,Math.hypot(Math.max(0,Math.abs(dx)-half),Math.max(0,dy+46)));
    }
    for(let j=a.oy-6;j<=a.oy+4;j++)if(steel.has(a.buf.get(i,j))){
      blade=Math.max(blade,v+j+1-ey-rn(ground(x+dx)));
    }
  }
  foot=Math.max(foot,Math.abs(blade));
  frames++;
  if(Math.abs(x-P.x)<23||Math.abs(P.vx)>1||P.ease<1)return;
  heroPose();poses++;
  const left=farX(P.x-P.rx*P.face-V.ex),top=farY(V.gy+V.eh+P.y-P.ry);
  for(let h=0;h<3;h++){
    const i=Math.floor((charm.x+(f>0?3.5:.5)-left)*P.face),j=Math.floor(charm.y+h+.5-top);
    for(let d=0;d<=29;d++)if(P.buf.get(i-d,j)){
      free=Math.min(free,d);break;
    }
  }
}
try{
  for(const s of [-1,1]){
    hereAt(x+s*24);P.face=-s;testStep(56);
    use('Йорунн');sagaClose();
    for(let i=0;i<395;i++)inspect();
    stillShot('fire-court-spade-'+s);
    I.kr=s<0;I.kl=s>0;
    for(let i=0;i<125&&s*(P.x-x)>-65;i++)inspect();
    I.kr=I.kl=false;testStep(10);
  }
  console.log('пятка',foot,'имя',gap,'оберег',low,high,'щит',free,poses);
  check(frames+' поз',poses>750&&gap>1&&foot<1.6&&high-low>7&&free>1&&free<=29);
}finally{Actor.prototype.paint=paint;}
