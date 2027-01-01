// Все узлы Погоста. На отдельном слое различимы даже просветы под
// скатами в одну клетку, которые в игре сливаются с дальними деревьями.
await testPlace("barrows",187);G.foes=[];G.calm=false;
const s=northR(),back=W.back.getContext('2d');
s.bands=[];
for(const x of YARD_GATES){
  const y=rn(ground(x))+WORLD_UP+1;
  const p=back.getImageData(x-58,y-106,117,107).data;
  for(let i=-58;i<=58;i++){
    const top=Math.abs(i)<3?-104:-89+Math.ceil(Math.abs(i)*37/66);
    for(let j=top;j<=0;j++)if(!p[((j+106)*117+i+58)*4+3])throw Error('щель под крышей · '+[x,i,j]);
  }
  check('сплошная кладка · '+x,true);
}
const fences=G.props.filter(p=>p.k==='tombrail');
for(const p of fences)for(const d of [-20,-10,0,10,20]){
  const y=p.ay+rn(ground(p.x+d))-rn(p.y)-1;
  if(!p.raw.get(p.ax+d,y)||!p.raw.get(p.ax+d+2,y-1))throw Error('пятка ограды · '+[p.x,d]);
}
check('90 пяток на склоне',fences.length===18);
// Помечаем связанные пиксели начиная с земли. Отдельная плита навершия,
// не опирающаяся на колонну, остаётся вне этой области.
for(const q of W.rear){
  const w=q.cv.width,h=q.cv.height,t=q.cv.getContext('2d').getImageData(0,0,w,h).data;
  const a=new Uint8Array(w*h),queue=new Int32Array(w*h);
  for(let i=0;i<a.length;i++)a[i]=Number(t[i*4+3]>16);
  let u=0,v=0;
  function add(j){if(a[j]){a[j]=0;queue[v++]=j;}}
  for(let i=(h-1)*w;i<h*w;i++)add(i);
  while(u<v){
    const j=queue[u++];
    for(const d of [-w,0,w])for(const x of [-1,0,1])if((j%w)+x>=0&&(j%w)+x<w)add(j+d+x);
  }
  check('связность · '+q.kind+' '+q.at,v>1000&&a.reduce((n,p)=>n+p,0)<10);
}
const paint=g.drawImage,line=northLine,pixel=northPixel;
let pulley,wire,hinge,ladder;
g.drawImage=function(c,x,y){
  if(ladder&&c===ladder.cv){
    const l=LADDERS.find(l=>l.deck===ladder.id),a=l.x-x-Math.floor(PX(V.ex)+1e-6);
    const top=-l.h1-y+V.gy+Math.ceil(PX(V.eh)-1e-6);
    for(const i of [-6,-5,5,6])for(const j of [11,l.h1-l.h0-2])
      if(!ladder.raw.get(a+i,top+j))throw Error('смещение лестницы · '+[l.x,i,j]);
    ladder=null;
  }
  for(const [i,at] of YARD_BELLS.entries())if(c===yardBellArt(i))hinge=g.getTransform();
  return paint.apply(this,arguments);
};
northLine=function(x,y,u,v,c){
  if(c==='#493724')wire={x,y,u,v};
  return line.apply(this,arguments);
};
northPixel=function(x,y,w,h,c){
  if(c==='#392c21')pulley={x,y,w,h};
  return pixel.apply(this,arguments);
};
function view(x,i,d,h){
  G.cam.x=camAt(x+d+.33);G.cam.h=h-.33;
  G.tip=G.banner=G.hint=G.prompt=null;G.cards=[];
  testShot('fire-yard-'+x+'-'+i);
}
for(const x of YARD_BELLS){
  hereAt(x-13);use('колокол');
  const angles=new Set();
  for(let i=0;i<8;i++){
    testStep(i?6:1);pulley=wire=hinge=null;
    view(x,i,i%2?70:-70,28);
    if(!hinge||Math.abs(hinge.e/V.q-(x-PX(V.ex)))>.01||
       Math.abs(hinge.f/V.q-(V.gy+PX(V.eh)+rn(ground(x))-77))>.01)throw Error('подвес · '+[x,i]);
    if(!wire||!pulley||wire.x<pulley.x||wire.x>=pulley.x+pulley.w||
       wire.y<pulley.y||wire.y>=pulley.y+pulley.h)throw Error('блок · '+[x,i]);
    // Сравниваем край чаши при повороте с проёмом на уровне раструба.
    // Оставляем видимый зазор до железного пояса и на крайнем взмахе.
    const edge=(22*Math.abs(hinge.a)+49*Math.abs(hinge.c))/V.q+2;
    for(const d of [-1,1]){
      const y=WORLD_UP+rn(ground(x))-36;
      if(back.getImageData(x+d*Math.ceil(edge),y,1,1).data[3])
        throw Error('колокол задел стойку · '+[x,i]);
    }
    angles.add(hinge.b);
  }
  check('колокол качается на оси · '+x,angles.size>3);
}
for(const l of LADDERS){
  hereAt(l.x);use('подняться');
  for(let i=0;i<3;i++){
    testStep(11);ladder=G.props.find(p=>p.id===l.deck);
    view(l.x,i,(i-1)*73,(l.h1+l.h0)/2);
    if(ladder)throw Error('пропал настил · '+l.x);
  }
  testStep(88);check('вышел на настил · '+l.x,Math.abs(P.y+l.h1)<1&&!P.air);
}
G.fires[northFires('barrows').at(-1).i]=true;
for(const q of W.rear)for(const [i,d] of [-103,0,103].entries()){
  hereAt(q.at+d-29);view(q.at,i,d,32);
}
