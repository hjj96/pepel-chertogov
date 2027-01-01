// Ранвейг перед костром. Шлем вплотную к её лицу в зоне беседы.
// При подходе, развороте и уходе поднос с огарком снаружи от них обоих.
G.taken['house-ranveig']=1;
const x=CANDLE_SEAT;
await testPlace("refuge",x-66);
const y=ground(x),paint=Actor.prototype.paint,rect=g.fillRect;
let actor,plate,frames=0,poses=0,head=99,gap=99;
Actor.prototype.paint=function(...args){
  if(this.L===LOOK.courtRanveig)actor=this;
  return paint.apply(this,args);
};
function inspect(){
  testStep();
  V.ex=G.cam.x-V.w/2+(frames%7-3)/7;V.eh=G.cam.h+(frames%9-4)/9;
  const ex=Math.floor(PX(V.ex)+1e-6),ey=V.gy+Math.ceil(PX(V.eh)-1e-6);
  V.fx=PX(V.ex)-ex;V.fy=ey-V.gy-PX(V.eh);
  lights.length=0;plate=null;
  g.fillRect=function(u,v,w,h){
    if(w===11&&h===2&&this.fillStyle==='#8e5c27')plate={x:u+5,y:v};
    return rect.apply(this,arguments);
  };
  try{refugeFolk('ranveig',x,y,P.x>x?1:-1);}finally{g.fillRect=rect;}
  const a=actor,light=lights.find(q=>q.color==='#ffb153');
  if(!light||!plate||plate.x!==rn(light.x)-ex+1||plate.y!==ey+rn(light.y)+14)throw Error('свет отошёл от подноса');
  if(plate.x!==rn(a.wx(a.hand[0]))-ex||plate.y!==rn(a.wy(a.hand[1]))+ey-3)throw Error('поднос и ладонь');
  head=Math.min(head,(a.wx(a.head[0])-light.x)*a.face);
  frames++;
  if(Math.abs(x-P.x)<16||Math.abs(P.vx)>1||P.ease<1)return;
  heroPose();poses++;
  const left=farX(P.x-P.rx*P.face-V.ex),top=farY(V.gy+V.eh+P.y-P.ry);
  // От наружной кромки блюдца или фитиля до первого пикселя доспехов.
  for(let h=-19;h<=1;h++){
    const u=plate.x+(h<0?-1:0)+a.face*(h<0?2:5),j=Math.floor(plate.y+h+.5-top);
    const i=Math.floor((u+.5-left)*P.face);
    for(let d=0;d<=29;d++)if(P.buf.get(i-d,j)){
      gap=Math.min(gap,d);break;
    }
  }
}
try{
  for(const s of [-1,1]){
    hereAt(x+s*17);P.face=-s;testStep(56);
    use('Ранвейг');sagaClose();
    for(let i=0;i<220;i++)inspect();
    stillShot('fire-candle-'+s);
    I.kr=s<0;I.kl=s>0;
    for(let i=0;i<125&&s*(P.x-x)>-65;i++)inspect();
    I.kr=I.kl=false;testStep(10);
  }
  console.log('до лица',head,'до рыцаря',gap);
  check(frames+' поз',poses>420&&head>8&&gap>8&&gap<=29);
}finally{Actor.prototype.paint=paint;}
