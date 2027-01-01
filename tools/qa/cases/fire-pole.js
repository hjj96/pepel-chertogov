// Шест Паромщика: верхушка проходит у связки вёсел или у мачты,
// обе руки держат древко, в том числе в момент разворота.
G.taken['house-ferrier']=1;
const {x,name}=REFUGE_FOLK.ferrier;
await testPlace("refuge",x-56);
let actor,frames=0,miss=0,turn=0,edge=99;
const paint=Actor.prototype.paint,rect=g.fillRect,shaft=new Map(),ends=[];
const post=W.refuge.plots.find(q=>q.id==='ferrier');
const mask=post.cv.getContext('2d').getImageData(0,0,post.cv.width,post.cv.height).data;
function mark(u,v){return mask[4*((post.v-v)*post.cv.width+post.u+u)+3]>127;}
Actor.prototype.paint=function(...args){
  if(this.L===LOOK.ferry)actor=this;
  return paint.apply(this,args);
};
function inspect(){
  testStep();
  V.ex=G.cam.x-V.w/2+(frames%7-3)/7;V.eh=G.cam.h+(frames%9-4)/9;
  V.fx=PX(V.ex)-Math.floor(PX(V.ex)+1e-6);V.fy=Math.ceil(PX(V.eh)-1e-6)-PX(V.eh);
  const x0=rn(x)-Math.floor(PX(V.ex)+1e-6),y0=V.gy+Math.ceil(PX(V.eh)-1e-6)+rn(ground(x));
  shaft.clear();ends.length=0;
  g.fillRect=function(u,v,w,h){
    const c=this.fillStyle;
    if(c==='#d69d51'&&w===1)shaft.set(y0-v,u-x0);
    if(c==='#c28749'&&w===4)ends.push([u-x0,y0-v]);
    return rect.apply(this,arguments);
  };
  const f=P.x<x?-1:1;
  try{refugeFolk('ferrier',x,ground(x),f);}finally{g.fillRect=rect;}
  const a=actor;
  if(a.face!==f||shaft.size!==55||shaft.get(0)!==f*9||ends.length!==1)
    throw Error('шест и ступни');
  if(G.ft-a.turnT<.1)turn++;
  for(const [u,v] of [a.hand,a.hand2]){
    const h=ground(x)-a.wy(v),grip=a.wx(u)-x;
    miss=Math.max(miss,Math.abs(shaft.get(rn(h))-grip));
  }
  for(const [h,u] of shaft){
    if(h>=46&&h<=56)edge=Math.min(edge,Math.abs(u)-textWidth(name)/2);
  }
  const [u,h]=ends[0];
  if(h>60||Math.abs(shaft.get(h-1)-u-2)>1)throw Error('наконечник выше реплики');
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(mark(u+i,h-j))
    throw Error('задел весло или мачту '+[f,u+i,h-j]);
  frames++;
}
try{
  for(const s of [-1,1]){
    hereAt(x+s*24);P.face=-s;testStep(16);
    use('Паромщик');sagaClose();
    for(let i=0;i<150;i++)inspect();
    stillShot('fire-pole-'+s);
    I.kr=s<0;I.kl=s>0;
    for(let j=0;j<105&&s*(P.x-x)>-65;j++)inspect();
    I.kr=I.kl=false;testStep(12);
  }
  console.log('кисти',miss,'подпись',edge,'на развороте',turn);
  check(frames+' поз',turn>=10&&miss<1.6&&edge>=1);
}finally{Actor.prototype.paint=paint;}
