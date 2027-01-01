// Руна в ладони Гудрун не сливается с героем или рунницей.
// Засекаем и сам знак, и подвижный источник света на том же кадре.
G.taken['house-gudrun']=1;
const {x}=REFUGE_FOLK.gudrun;
await testPlace("refuge",x-66);
const y=ground(x),paint=Actor.prototype.paint,rect=g.fillRect;
let actor,frames=0,poses=0,face=99,free=99,high=0,low=99;
const glyph=[];
Actor.prototype.paint=function(...args){
  if(this.L===LOOK.courtGudrun)actor=this;
  return paint.apply(this,args);
};
function inspect(){
  testStep();
  V.ex=G.cam.x-V.w/2+(frames%7-3)/7;V.eh=G.cam.h+(frames%9-4)/9;
  const ex=Math.floor(PX(V.ex)+1e-6),ey=V.gy+Math.ceil(PX(V.eh)-1e-6);
  V.fx=PX(V.ex)-ex;V.fy=ey-V.gy-PX(V.eh);
  lights.length=0;glyph.length=0;
  g.fillRect=function(u,v,w,h){
    const c=this.fillStyle;
    if(c==='#81f1d7'||c==='#e3fff6'||c==='#60d7cc'){
      for(let j=0;j<h;j++)for(let i=0;i<w;i++)glyph.push([u+i,v+j]);
    }
    return rect.apply(this,arguments);
  };
  try{refugeFolk('gudrun',x,y,P.x>x?1:-1);}finally{g.fillRect=rect;}
  frames++;
  const light=lights.find(q=>q.color==='#92f3d9'),a=actor;
  if(!light||glyph.length!==26||glyph[0][0]+1!==rn(light.x)-ex||glyph[0][1]+4!==ey+rn(light.y))
    throw Error('свет отошёл от руны');
  const h=a.wy(a.hand[1])-light.y;
  high=Math.max(high,h);low=Math.min(low,h);
  if(h<7||h>13||Math.abs(a.wx(a.hand[0])-light.x)>4.1)throw Error('руна вдали от ладони');
  if(Math.abs(x-P.x)<24||Math.abs(P.vx)>1||P.ease<1)return;
  heroPose();poses++;
  const xp=farX(P.x-P.rx*P.face-V.ex),yp=farY(V.gy+V.eh+P.y-P.ry);
  const xa=farX(x-a.rx*a.face-V.ex),ya=farY(V.gy+V.eh+y-a.ry);
  for(const [u,v] of glyph){
    const i=Math.floor((u+.5-xp)*P.face),j=Math.floor(v+.5-yp);
    for(let d=0;d<=22;d++)if(P.buf.get(i-d,j)){
      free=Math.min(free,d);break;
    }
    const dx=u+.5-xa-(a.head[0]+.5)*a.face,dy=v-ya-a.head[1];
    face=Math.min(face,Math.hypot(dx,dy));
  }
}
try{
  for(const s of [-1,1]){
    hereAt(x+s*24);P.face=-s;testStep(56);
    use('Гудрун');sagaClose();
    for(let i=0;i<240;i++)inspect();
    stillShot('fire-court-rune-'+s);
    I.kr=s<0;I.kl=s>0;
    for(let j=0;j<125&&s*(P.x-x)>-65;j++)inspect();
    I.kr=I.kl=false;testStep(10);
  }
  console.log('над ладонью',low,high,'лицо',face,'рыцарь',free);
  check(frames+' поз',poses>420&&face>6.2&&free>0&&free<=22);
}finally{Actor.prototype.paint=paint;}
