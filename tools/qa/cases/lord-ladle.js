/* Обе руки на черпаке, край пирога у клыков. Координаты после
   решения суставов и пружины шеи, а не цели исходной позы. */
const look=LOOK.sgCook,draw=look.draw,view={...V};
let grip,center,mouth,two,low;
look.draw=function(b,X,Y,p,L,sim){
  const m=draw(b,X,Y,p,L,sim);
  if(Y>30){
    const dx=m.hand2[0]-m.hand[0],dy=m.hand2[1]-m.hand[1];
    two=p.two;
    for(let i=(rn(Y)+2)*b.w;i<b.d.length;i++){
      const c=b.d[i];
      if(c&&c!==EDGE&&(c>>>24)>244)low=Math.max(low,(i/b.w|0)-rn(Y));
    }
    grip=[Math.cos(m.wa)*dx+Math.sin(m.wa)*dy,-Math.sin(m.wa)*dx+Math.cos(m.wa)*dy];
    center=[m.hand[0]-X+Math.cos(m.wa)*49,m.hand[1]-Y+Math.sin(m.wa)*49];
    const a=RAD*p.nod;
    const x=m.head[0]+Math.cos(a)*15-Math.sin(a)*(8+p.jaw*3);
    const y=m.head[1]+Math.sin(a)*15+Math.cos(a)*(8+p.jaw*3);
    mouth=[m.hand2[0]-x,m.hand2[1]-y];
  }
  return m;
};
g.save();g.resetTransform();g.imageSmoothingEnabled=false;
for(const action of ['swing','rush','leap','cast','taste','kneel']){
  const f={x:665,y:ground(665),face:1,saga:'cook',action,phase:2,eyes:[],ox:0,oy:0,fade:1};
  Object.assign(V,{w:296,ex:f.x-146,gy:181-f.y,eh:0,fx:0,fy:0,q:1});
  const still=action==='taste'||action==='kneel';
  let gap=0,shift=Infinity,top=Infinity;low=0;
  if(action==='swing'||action==='cast')V.gy=122-f.y;
  for(let i=0;i<=100;i+=still?4:5){
    f.state=still?action:i<50?'wind':'attack';f.anim=still?i/100:i<50?i/50:(i-50)/50;
    G.ft+=.05;G.t+=.05;
    sagaLordArt(f);
    top=Math.min(top,center[1]+V.gy+f.y);
    if(two===1){gap=Math.max(gap,Math.abs(grip[1]));shift=Math.min(shift,grip[0]);}
    if(i===65&&!still&&action!=='cast'){
      const reach=NORTH_DUELS.cook[3]+(action==='leap'?16:0);
      check('Чаша в точке удара · '+action,Math.abs(center[0]-reach)<4&&center[1]<-11&&center[1]>-36);
    }
    if(action==='taste'&&(i===44||i===80))
      check('Пирог касается рта · '+i,Math.abs(mouth[0]-(i===44?7:5))<2&&Math.abs(mouth[1]-8)<3);
  }
  if(action!=='taste')check('Ладони не пересекаются и не сходят с рукояти · '+action,gap<.15&&shift>4.9);
  check('Ступни и фартук не проваливаются под пол · '+action,low<=1);
  check('Верхний край черпака в кадре · '+action,top>15);
}
g.restore();Object.assign(V,view);look.draw=draw;
