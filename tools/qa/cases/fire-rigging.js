// Все вантовые концы и оси проверяем на реальном рисунке, включая
// поворот под нагрузкой, сдвиг камеры и последние тики исчезновения.
await testPlace('holm2',1407);
const s=northR();
G.foes=[];s.helmsman=null;
G.taken.jump=G.taken.parry=1;
function connected(c,x=0,y=0,w=c.width,h=c.height){
  const px=c.getContext('2d').getImageData(x,y,w,h).data;
  const mask=new Uint8Array(w*h),queue=[];
  for(let j=0;j<mask.length;j++)mask[j]=Number(px[j*4+3]>16);
  const a=mask.indexOf(1);if(a<0)return false;
  queue.push(a);mask[a]=0;
  for(const i of queue)for(const d of [-w,0,w])for(const q of [-1,0,1]){
    const j=i+d+q;
    if(mask[j]&&Math.abs(j%w-i%w)<=1){mask[j]=0;queue.push(j);}
  }
  return !mask.includes(1);
}
const b=new Buf(LEVEL_W,WORLD_UP+20);
saltShip(b,1871,WORLD_UP+2);
check('от головы до киля, с вёслами и обухами',connected(b.canvas(),1714,WORLD_UP-168,328,188));
const rig=saltRafter(),top=c=>c.getContext('2d').getImageData(0,0,c.width,36).data,ref=top(rig);
const lower=c=>c.getContext('2d').getImageData(0,49,c.width,48).data,hem=lower(rig);
let moving=0;
for(let i=0;i<17;i++){
  const c=saltRafter(i);
  if(lower(c).some((v,j)=>v!==hem[j]))moving++;
  if(!connected(c)||!top(c).every((v,k)=>v===ref[k]))throw Error('разрыв паруса или смещение реи · '+i);
}
check('верх паруса закреплён, низ колышется во всех 16 фазах',moving===16);
const draw=g.drawImage,line=northLine,turns=new Set(),ends=[];
let bell,mast,pin;
northLine=function(x,y,u,v,col){
  if(col==='#201611')ends.push({x,y,u,v,a:g.globalAlpha});
  if(col==='#241f16')pin=true;
  return line.apply(this,arguments);
};
g.drawImage=function(c){
  if(c===WORKS['salt-bell'])bell=g.getTransform();
  if(WORKS['salt-rig'].frames.includes(c))mast={m:g.getTransform(),a:g.globalAlpha};
  return draw.apply(this,arguments);
};
function view(x,h,i){
  G.cam.x=x+(i%2?34.33:-35.67);G.cam.h=h+(i%3)/3;
  G.tip=G.banner=G.hint=null;G.cards=[];s.legendT=0;
  bell=mast=null;pin=false;ends.length=0;
  drawFrame(.016);
}
function held(m,x,h){
  return Math.abs(m.e/V.q-(x-PX(V.ex)))<.01&&Math.abs(m.f/V.q-(V.gy+PX(V.eh)-h))<.01;
}
hereAt(1407,87);use('рынду');
for(let i=0;i<15;i++){
  testStep(5);view(SALT_BELL,109,i);
  if(!bell||!held(bell,SALT_BELL,131))throw Error('подвес рынды · '+i);
  turns.add(bell.b);if(i===2)__save(cv,'fire-rigging-bell');
}
check('рында качается на серьге',turns.size>6);
hereAt(SALT_PIN);testStep(17);
view(1877,51,0);
check('швартов и две натянутые ванты',pin&&mast&&ends.length===4&&
  SALT_STAYS.every(([x,h],j)=>ends[j*2].x===x-Math.floor(PX(V.ex)+1e-6)&&
  ends[j*2].y===V.gy+Math.ceil(PX(V.eh)-1e-6)-h));
__save(cv,'fire-rigging-stays');
use('снасть');
let fade=1,n=0;
for(let i=0;i<65&&!s.rig;i++){
  testStep();view(1877,54,i);if(s.rig)break;
  if(!mast||!held(mast.m,SALT_RIG,10)||pin||ends.length!==4)throw Error('основание мачты · '+i);
  const {m,a}=mast,tx=(m.e-8*m.a-147*m.c)/V.q+V.fx,ty=(m.f-8*m.b-147*m.d)/V.q+V.fy;
  for(const p of [ends[1],ends[3]]){
    if(Math.hypot(p.u-tx,p.v-ty)>.01||a>fade||a!==p.a)throw Error('ванта оторвалась от реи · '+i);
  }
  if([25,40,49].includes(i))__save(cv,'fire-rigging-fall-'+i);
  fade=a;n++;
}
check('мачта, рея и обе ванты уходят вместе · '+n,s.rig&&n>48&&fade<.07&&!mast&&!ends.length&&!pin);
g.drawImage=draw;northLine=line;
