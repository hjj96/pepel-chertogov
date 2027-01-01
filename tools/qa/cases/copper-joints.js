// Проверяем каждую постройку отдельно. Сквозь просвет не должна
// проходить невидимая опора от забора или от соседней постройки.
G.roam=true;G.taken.jump=G.taken.parry=G.taken['guide-ring']=G.taken['guide-ford']=1;
G.fires.fill(true);await testPlace('ring',150);
const C=COPPER;
function bearing(name,paint,points){
  const u=WORLD_UP,b=new Buf(LEVEL_W,u+60);
  paint(b,u);
  const {all,id}=testParts(b.canvas(),u);
  const loose=all.filter(a=>!a.weighted&&a.sz>1);
  if(loose.length)throw Error(name+' · без опоры '+JSON.stringify(loose.slice(0,5)));
  for(const [x,y] of points){
    const i=id(x,y);
    if(!(all[i-1]?.weighted>5))throw Error(name+' · нет опоры '+x+','+y);
  }
  check(name,true);
}
bearing('оружейная',(b,u)=>cupDepot(b,61,u-8),[[75,-150],[185,-36],[109,-48]]);
for(const [j,x] of C.doors.entries())
  bearing('ворота '+x,(b,u)=>cupPort(b,x,u,j),[[x,-120],[x,-85],[x-40,-60],[x+40,-60]]);
bearing('ложа судьи',(b,u)=>cupDais(b,C.bell,u),
  [[C.bell,-130],...[-1,1].map(d=>[C.bell+CUP_SCONCE.dx*d,-CUP_SCONCE.h])]);

// Дробные координаты камеры. Проверяем место соприкосновения
// фитиля и корня пламени на нескольких разных фазах.
function wick(name,fire,xs,y,paint){
  const put=fire.put,seen=[];
  const X=x=>rn(x-xs[0]+85.33),Y=h=>rn(h+156.71);
  fire.put=function(u,v,p,k){
    if(xs.some(x=>X(x)===u)){
      const cv=this.at(p,k);
      if(!cv.getContext('2d').getImageData(cv.width>>1,cv.height-1,1,1).data[3])
        throw Error(name+' · пламя выше фитиля');
      seen.push([u,v]);
    }
    put.call(this,u,v,p,k);
  };
  try{
    for(let i=0;i<8;i++){
      testStep(5);seen.length=0;paint(X,Y);
      if(seen.length!==xs.length||xs.some(x=>!seen.some(([u,v])=>X(x)===u&&Y(y)===v)))
        throw Error(name+' · огонь сместился '+JSON.stringify(seen));
    }
  }finally{fire.put=put;}
  check(name,true);
}
wick('плошки над трибунами',fireSm,[-1,1].map(d=>C.bell+CUP_SCONCE.dx*d),-CUP_SCONCE.h,
  (X,Y)=>cupGallery(northR(),X,Y,444));
await testPlace('ford',140);
const land=(b,u)=>fordCamp(b,x=>u+rn(ground(x)));
bearing('дозорная вышка',land,[[212,-98],[227,-107],[288,-107],[236,-71],[292,-71],[90,-62]]);
bearing('обгорелый навес',(b,u)=>fordRuin(b,x=>u+rn(ground(x))),[[1244,-30],[1316,-83],[1347,-75]]);
wick('фонарь на вышке',fireWax,[FORD_LAMP.x],-FORD_LAMP.h,(X,Y)=>fordBack(X,Y,444,0,X,Y));
