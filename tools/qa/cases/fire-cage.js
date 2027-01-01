// Подъём Лита. На всём ходе клети брусья, ламповщик и фонари
// исчезают под направляющей, не проступая через плечи свода.
G.roam=true;G.taken.jump=G.taken.parry=1;
await testPlace("mine2",1360,"move",-LOWER_PIT.A);G.foes=[];
const s=northR(),A=LOWER_PIT.A,draw=g.drawImage;
let axis,phases=new Set(),last=0;
g.drawImage=function(c){
  if(c===pitLiftBlock())axis=g.getTransform();
  return draw.apply(this,arguments);
};
hereAt(1360,A);use('зеркало');check('запустился подъёмник',waitFor(()=>G.taken.lampLift,44));
for(let n=0;n<115;n++){
  const x=41+n%3,y=89+n%2,top=y-58,dy=rn(66*smooth(s.lifted));
  axis=null;lights.length=0;
  g.save();g.resetTransform();g.imageSmoothingEnabled=false;g.clearRect(0,0,96,98);
  pitLiftDraw(s,u=>x+u-PIT_LAMP,v=>y+v+A+130);
  const a=g.getImageData(x-23,top-14,46,74).data;
  g.restore();
  if(!axis||axis.e!==x+.5||axis.f!==top-9.5||Math.abs(axis.a-Math.cos(-dy/7))>1e-5)throw Error('ход шкива '+n);
  if(dy<last||dy>last+1)throw Error('рывок клети '+n);
  for(let j=0;j<74;j++)for(let i=0;i<46;i++){
    const ink=a[(j*46+i)*4+3];
    if(ink&&j<14&&Math.abs(i-23)>10)throw Error('поверх арки '+[n,i,j]);
    if(j>=14&&ink&&j>=72-dy)throw Error('ниже помоста '+[n,i,j]);
    if(j===71-dy&&j>=14&&!ink)throw Error('обрыв помоста '+n);
  }
  if(dy>=58&&lights.some(l=>l.a))throw Error('свет ушёл выше рамы '+n);
  last=dy;phases.add(dy);testStep();
}
g.drawImage=draw;
check('плавный ход · '+phases.size,phases.size===67&&s.lifted===1);
