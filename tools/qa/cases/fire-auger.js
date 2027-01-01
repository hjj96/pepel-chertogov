// Крот проходит всю выработку вперёд и назад. Отдельно проверяем
// фактический контакт обоих венцов с ближней зубчатой рейкой.
G.roam=true;await testPlace("mine2",PIT_RUN,"move",-LOWER_PIT.C);
const h=LOWER_PIT.C,s=northR(),q=s.dig,draw=g.drawImage,put=northPixel;
const wheel=cogWheel(12,8),axles=[],bands=[],angles=new Set(),heights=new Set();
const probe=document.createElement('canvas');probe.width=38;probe.height=8;
const ink=probe.getContext('2d');ink.imageSmoothingEnabled=false;
G.foes=[];hereAt(PIT_RUN,h);
const rail=new Uint32Array(W.back.getContext('2d').getImageData(1823,WORLD_UP-h-131,445,4).data.buffer);
let seats=0;
for(let i=0;i<445;i+=10)if(rail[i+2]===HUE.iron[2]&&rail[i+2+445*3]===HUE.iron[3])seats++;
check('шаг рейки · '+seats+' зубьев',seats===45);
let motor,arm,auger,last=-15,n=0,peak=0;
g.drawImage=function(c,x,y){
  if(c===wheel)axles.push(g.getTransform());
  if(c===pitMotorArt())motor={x:x+51,y:y+32};
  if(c===pitAuger(rn(q.spin*18)%18))auger={x:x-16,y:y+27};
  return draw.apply(this,arguments);
};
northPixel=(x,y,w,z,c)=>{
  if(c==='#261512')arm={x:x+4,y:y+4};
  if(c==='#352f2d')bands.push(y);
  put(x,y,w,z,c);
};
function mesh(t,d){
  const u=rn(q.x)+23*d;
  ink.clearRect(0,0,38,8);ink.save();ink.translate(19,-12);
  ink.rotate(Math.atan2(t.b,t.a));ink.drawImage(wheel,-17,-17);ink.restore();
  const pix=ink.getImageData(0,0,38,8).data;
  const tooth=(x,y)=>y>=4||y>=1&&(u-19+x+7)%10<5;
  let over=0,touch=0;
  for(let y=0;y<8;y++)for(let x=0;x<38;x++)if(pix[(y*38+x)*4+3]){
    if(tooth(x,y))over++;
    else if(tooth(x,y+1)||tooth(x-1,y)||tooth(x+1,y))touch++;
  }
  if(!over&&!touch||over>3)throw Error('зацеп '+[u,over,touch,n]);
  peak=Math.max(peak,over);
}
function sample(floor=175){
  const X=u=>rn(u)-PIT_RUN+40+n%4,Y=v=>rn(v)+floor+h;
  lights.length=bands.length=axles.length=0;arm=motor=auger=null;
  pitOldDraw(s,X,Y,720);
  const x=X(q.x),y=Y(-h-q.h),top=Y(-h-144);
  if(!motor||!auger||motor.x!==x||motor.y!==y||auger.x!==x||auger.y!==y)throw Error('стык сверла '+n);
  if(!bands.length||bands.some(v=>(y-v-24)%13||v<top+12))throw Error('штоки '+n);
  if(axles.length!==2)throw Error('ходовой блок '+n);
  for(const [j,d] of [-1,1].entries()){
    const t=axles[j];
    if(t.e!==x+23*d||t.f!==top)throw Error('ось '+n);
    mesh(t,d);
  }
  const lamp=lights.find(l=>l.color==='#ff7925');
  if(q.s==='idle'?lamp:!lamp||X(lamp.x)!==x+2||Y(lamp.y)!==y-3)throw Error('очаг '+n);
  if(floor===175){
    const glow=lights.find(l=>l.color==='#ed7541');
    const dx=arm.x-X(PIT_RUN),dy=floor-13-arm.y;
    if(!glow||X(glow.x)!==arm.x||Y(glow.y)!==arm.y||Math.abs(dx-last)>4||
      Math.abs(Math.hypot(dx,dy)-22)>.72)throw Error('рычаг '+[n,last,dx,dy]);
    last=dx;angles.add(dx);heights.add(rn(q.h));
  }
  n++;
}
g.save();g.resetTransform();g.imageSmoothingEnabled=false;sample();
for(let cycle=0;cycle<2;cycle++){
  use('крота');
  for(let i=0;i<415&&q.s!=='idle';i++){sample();testStep();}
  sample();
  if(q.s!=='idle'||last!==-15||q.x!==1887||q.h!==92||!wallBy('pit-veil').off)throw Error('возврат '+cycle);
}
sample(74);sample(V.h+151);
g.drawImage=draw;northPixel=put;g.restore();
check(n+' положений · '+angles.size+' наклонов · до '+peak+' пикселей контакта',
  n>780&&angles.has(15)&&angles.size>=15&&heights.size>=36);
