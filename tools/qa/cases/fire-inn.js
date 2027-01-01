// Снимаем фасад днём и в засаде. Яркость стёкол проверяем перед
// наложением дождя, света свечей и фигур на улице.
// За каменной оградой видны скалы на том же слое. Запоминаем верх
// её кладки до отрисовки накрывной плиты с выступом в три пикселя.
const stone=ashlar,caps=new Map();
ashlar=function(b,a,z,base,top,...rest){
  if(b.w===LEVEL_W&&z-a===19&&typeof top==='function'){
    for(let x=a;x<=z;x++)caps.set(x,top(x)-3-WORLD_UP);
  }
  return stone.apply(this,arguments);
};
try{await testPlace("inn",375);}finally{ashlar=stone;}
G.foes=[];G.calm=false;
const s=northR(),back=W.back.getContext('2d'),live=W.north.live;
hereAt(525);testStep(90);
const floorY=V.gy+rn(G.cam.h);
if(V.h>=195)check('над вороном на коньке есть воздух',floorY>=153);
check('есть место под ногами',V.h-floorY>=Math.min(38,V.h-V.gy));
hereAt(915);testStep(90);check('у телеги снова виден тракт',LAND.focusHeight()===0);
hereAt(375);
const alpha=(x,y)=>back.getImageData(x,WORLD_UP+y,1,1).data[3];
const pane=innWindow,sign=live.find(q=>q.kind==='innSign'),flue=live.find(q=>q.kind==='innFlue');
const draw=g.drawImage,line=northLine,pixel=northPixel;
const glass=[],chain=[],smoke=[],swings=new Set();
let board;
innWindow=function(q,x,y,t){
  pane(q,x,y,t);
  const a=g.getTransform(),k=V.q,u=rn(a.e+k*(x-13)),v=rn(a.f+k*(y-11));
  const p=g.getImageData(u,v,26*k,22*k).data;
  let hot=0;
  for(let i=0;i<p.length;i+=4)if(p[i]>190&&p[i+1]>95)hot++;
  glass.push(hot);
};
g.drawImage=function(c,...args){
  if(c===sign.cv)board=[args[0]+16,args[1]+16];
  return draw.call(this,c,...args);
};
northLine=function(x,y,u,v,c,w){
  if(c==='#877766')chain.push({x,y,u,v});
  return line(x,y,u,v,c,w);
};
northPixel=function(x,y,w,h,c){
  if(c==='#998777')smoke.push({x:x+(w-1)/2,y:y+h-1});
  return pixel(x,y,w,h,c);
};
function view(x,h,i,name,w=265,z=191,dx=0){
  G.cam.x=camAt(x)+(i%2?.33:-.667)+dx;G.cam.h=h-44+(i%2?.67:-.333);
  G.cards=[];G.tip=G.banner=G.hint=null;
  G.ft+=.31;G.t+=.31;stepFires(.31);fireWax.step(.31);
  glass.length=chain.length=smoke.length=0;board=null;
  drawFrame(.016);
  const c=document.createElement('canvas'),k=V.q;c.width=k*w;c.height=k*z;
  c.getContext('2d').drawImage(cv,rn(k*(x-V.ex-w/2)),rn(k*(V.gy+V.eh-h-z/2)),w*k,z*k,0,0,w*k,z*k);
  __save(c,'fire-inn-'+name+'-'+String(i).padStart(2,'0'));
}
for(const [x,h] of INN_CROW)
  check('лапки над кромкой · '+x,!alpha(x,-h-1)&&(alpha(x,-h)||alpha(x,-h+1)));
// От конька до загнутого конца нет сквозных стыков. Проверяем
// обе стороны по центральной линии доски, включая скобы под воронами.
for(const d of [-1,1]){
  const rail=[[0,-64],[59,-12],[72,-8],[82,-9],[92,-20],[98,-22],[102,-20],[108,-17]];
  for(let i=1;i<rail.length;i++){
    const [a,h]=rail[i-1],[u,v]=rail[i];
    for(let j=a;j<=u;j++){
      const y=flue.y+80+rn(h+(j-a)*(v-h)/(u-a));
      if(alpha(525+d*j,y)<240)throw Error('разрыв на скате · '+[d*j,y]);
    }
  }
}
check('две цепи у балки',[-8,8].every(d=>alpha(sign.x+d,sign.y-1)));
check('отверстие трубы',alpha(flue.x,flue.y+1)&&!alpha(flue.x,flue.y));
for(const [i,t] of [-2,-1,-1,0,.06,.12,.19,.25,.3,.49,2.7,3.2].entries()){
  s.lamps=t===-2?0:i%3===2?2:3;s.ambush=t<0?null:{age:t};
  view(525,74,i,'window',256,191,(i%3-1)*25);
  const panes=lights.filter(q=>q.color==='#ec9c4c'&&q.y===-45);
  if(glass.length!==2)throw Error('стекло · '+i+' · '+glass);
  if(t<0)check('окна светятся',panes.length===2&&glass.every(Boolean));
  if(t===.25)check('створки сходятся в разное время',glass[0]!==glass[1]);
  if(t>=.42)check('ни одной светлой щели',!panes.length&&glass.every(n=>n===0));
  const u=sign.x-Math.floor(PX(V.ex)+1e-6),v=sign.y+V.gy+Math.ceil(PX(V.eh)-1e-6);
  if(!board||![-8,8].every(d=>chain.some(a=>a.x===u+d&&a.y===v&&a.u===board[0]+d&&a.v===board[1]-11)))
    throw Error('цепи вывески · '+i);
  swings.add(board[0]-u);
}
s.ambush=null;
check('вывеска на ветру',swings.size>=3);
for(let i=0;i<6;i++){
  view(474,145,i,'smoke',164,132,(i-3)*26);
  const x=flue.x-Math.floor(PX(V.ex)+1e-6),y=flue.y+V.gy+Math.ceil(PX(V.eh)-1e-6);
  check('из трубы над крышей',smoke.length&&smoke.every(p=>p.y<=y)&&smoke.some(p=>p.y===y&&Math.abs(p.x-x)<=2));
}
for(const [i,q] of W.north.sites.filter(q=>q.kind==='gate').entries()){
  hereAt(q.x-105);
  view(q.x,74,i,'gate');
  for(const d of [-1,1]){
    const x=q.x+62*d,lamp=live.find(p=>p.x===x&&p.r===47);
    check('просвет у фонаря · '+x,lamp&&!LEDGES.some(e=>x>=e.x0-11&&x<=e.x1+11));
    if(q.x===1740)check('плита ниже фонаря · '+x,caps.get(x)>lamp.y+12);
    else for(let u=x-4;u<=x+4;u++)for(let y=lamp.y+10;y<=lamp.y+12;y++)
      if(alpha(u,y))throw Error('фонарь слился с оградой · '+[x,u,y]);
    for(let y=lamp.y-19;y<=lamp.y+8;y++)if(alpha(x,y)<240)throw Error('дужка · '+[x,y]);
    for(let j=41;j<=62;j++)if(alpha(q.x+j*d,lamp.y-19)<240)throw Error('вынос · '+[x,j]);
    const foot=q.x+41*d;
    for(let y=lamp.y-19;y<=rn(ground(foot));y++)if(alpha(foot,y)<240)throw Error('стойка · '+[foot,y]);
  }
  for(let u=q.x-32;u<=q.x+32;u++){
    for(let y=rn(ground(q.x))-49;y<=rn(ground(u));y++)if(alpha(u,y)<240)throw Error('створки · '+[u,y]);
  }
}
