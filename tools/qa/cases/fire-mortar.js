// Рука, пестик и ступка Хельги. Сравниваем с видимой кромкой
// щита, с которым рыцарь приходит в лавку при первом посещении.
G.taken['house-helga']=1;
const {x}=REFUGE_FOLK.helga;
await testPlace("refuge",x-93);
const shop=W.refuge.plots.find(q=>q.id==='helga');
const glass=shop.cv.getContext('2d').getImageData(shop.u-15,shop.v-56,30,9).data;
check('подпись над стеклом',!glass.some((r,i)=>i%4===0&&r>235));
const paint=Actor.prototype.paint;
let a,frames=0,stir=0,face=99,gap=99,dx=0,dy=0,reach=0;
Actor.prototype.paint=function(...args){
  if(this.L===LOOK.helga)a=this;
  return paint.apply(this,args);
};
function shieldRoom(a){
  const u=q=>farX(q.x-q.rx*q.face-V.ex),v=q=>farY(V.gy+V.eh+q.y-q.ry);
  const x0=u(a),y0=v(a),px=u(P),py=v(P);
  let d=99;
  for(let j=a.oy-31;j<=a.oy-11;j++){
    const row=rn(j+y0-py);
    let i=a.ox+24,k=P.ox+24;
    while(i>a.ox&&!a.buf.get(i,j))i--;
    while(k>P.ox&&!P.buf.get(k,row))k--;
    d=Math.min(d,a.face*(px-x0)-i-k-2);
  }
  return d;
}
function inspect(){
  testStep();
  V.ex=G.cam.x-V.w/2+(frames%7-3)/7;V.eh=G.cam.h+(frames%9-4)/9;
  V.fx=PX(V.ex)-Math.floor(PX(V.ex)+1e-6);V.fy=Math.ceil(PX(V.eh)-1e-6)-PX(V.eh);
  lights.length=0;refugeFolk('helga',x,ground(x),P.x<x?-1:1);
  frames++;
  const p=a.lastP;
  if(p.item!=='pestle'||a.L.weapon!=='mortar')throw Error('инструмент');
  if(Math.abs(x-P.x)>30)return;
  // Пест сечением в 3 пикселя входит внутрь восьмипиксельной кромки.
  const [u,v]=a.hand,[i,j]=a.hand2,t=p.ia*RAD;
  face=Math.min(face,Math.hypot(i-a.head[0],j-a.head[1]));
  dx=Math.max(dx,Math.abs(i+7*Math.cos(t)-u-3));
  dy=Math.max(dy,Math.abs(j+7*Math.sin(t)-v+7));
  if(Math.abs(x-P.x)>=21)reach=Math.max(reach,a.tip[0]-a.rx);
  if(P.face===-a.face&&P.ease===1&&Math.abs(P.x-x)>=24&&Math.abs(P.vx)<1){
    heroPose();gap=Math.min(gap,shieldRoom(a));stir++;
  }
}
try{
  for(const s of [-1,1]){
    hereAt(x+s*24);P.face=-s;testStep(56);
    use('Хельга');sagaClose();
    for(let i=0;i<336;i++)inspect();
    stillShot('fire-mortar-'+s);
    I.kr=s<0;I.kl=s>0;
    for(let j=0;j<125&&s*(P.x-x)>-87;j++)inspect();
    I.kr=I.kl=false;testStep(10);
  }
  console.log('пестик',dx,dy,'лицо',face,'ступка',reach,'просвет',gap,stir);
  check(frames+' поз',face>6.5&&reach<7.5&&dx<2.1&&dy<1.6);
  check('ступка у щита',stir>525&&gap>=-1e-6);
}finally{Actor.prototype.paint=paint;}
