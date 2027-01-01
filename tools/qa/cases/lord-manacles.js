/* Шарнир раньше оставался на конце свободной цепочки, и в кадре
   старта кандалы отскакивали назад на тринадцать клеток, к кулаку. */
const bow=ironsBow,look=LOOK.sgJailer,draw=look.draw,view={...V};
let pivot,gap,hand,head,ring,local;
ironsBow=function(b,x,y,a,spread,k){
  pivot=[x,y];ring=[x+7*k*Math.cos(a),y+7*k*Math.sin(a)];
  return bow.apply(this,arguments);
};
look.draw=function(b,X,Y,...args){
  pivot=null;
  const m=draw(b,X,Y,...args);
  if(Y>30){
    gap=pivot&&Math.hypot(m.hand2[0]-pivot[0],m.hand2[1]-pivot[1]);
    hand=m.hand2;head=m.head;local=[hand[0]-X,hand[1]-Y];
  }
  return m;
};
const sheet=document.createElement('canvas'),w=140,h=100;
sheet.width=w*10;sheet.height=h*2;
const g2=sheet.getContext('2d');
g.save();g.resetTransform();g.imageSmoothingEnabled=false;
for(const [row,action] of ['shackle','cast'].entries()){
  const f={x:665,y:ground(665),face:row?-1:1,saga:'jailer',action,phase:row+1,eyes:[],ox:0,oy:0,fade:1};
  Object.assign(V,{w,ex:f.x-w/2,gy:h-6-f.y,eh:0,fx:0,fy:0,q:1});
  let clear=Infinity;
  for(let i=0;i<30;i++){
    f.state='wind';f.anim=i/30;
    G.ft+=1/45;G.t+=1/45;sagaLordArt(f);
    clear=Math.min(clear,Math.hypot(ring[0]-head[0],ring[1]-head[1]));
  }
  let prev=Infinity;
  for(let i=0;i<10;i++){
    f.state=i?'attack':'wind';f.anim=i?i/30.6:1;
    G.ft+=1/60;G.t+=1/60;
    g.fillStyle=(i+row)%2?'#505867':'#474c5a';g.fillRect(0,0,w,h);
    sagaLordArt(f);
    if(!i)check('Рука с кандалами за краем шлема · '+action,Math.abs(head[0]-hand[0])>14&&gap>11);
    if(gap==null||gap>prev+.01)throw Error('Цепь оборвалась в замахе · '+action);
    clear=Math.min(clear,Math.hypot(ring[0]-head[0],ring[1]-head[1]));
    prev=gap;
    g2.drawImage(cv,0,0,w,h,i*w,row*h,w,h);
  }
  check('Скоба в кулаке перед броском · '+action,prev<.1);
  check('Скоба проходит снаружи шлема · '+action,clear>21);
  // Имитируем пропущенные между замахом и выпуском кадры отрисовки.
  const bolt=northBolt;
  let origin;
  northBolt=(e,kind,x,y)=>{origin=[(x-e.x)*e.face,y-e.y];};
  f.fetterHand=[-18,-58];ironsCast(f,181,13);northBolt=bolt;
  check('Кандалы стартуют из ладони · '+action,Math.hypot(local[0]-origin[0],local[1]-origin[1])<.2);
}
__save(sheet,'lord-manacles');
g.restore();Object.assign(V,view);look.draw=draw;ironsBow=bow;
