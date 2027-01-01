'use strict';
/* Грот. Падающий свет собирается в западном глазу. Поворот каждой
   полированной пластинки меняет действительный путь луча. В западной
   стене есть ещё одно, меньшее окошко, в которое можно послать свет. */
const PIT_GLASS=[[1360,0],[1360,128],[1893,128],[1893,0]];
const PIT_LENS=1061,PIT_DRUM=2173,PIT_LAMP=1103,PIT_FIGURE=1640;
// По обеим сторонам шлица пролёт держит одна тяга на два настила.
// Щёки под верхней полкой заканчиваются до хода нижнего зеркала.
function pitGlassHangers(b,y,front){
  const m=HUE.iron,c=MINE.copper;
  for(const [x,k] of PIT_GLASS)if(!k)for(const d of [-1,1]){
    const u=x+d*26;
    if(!front){
      linkUp(b,u,y-210,y-126);
      b.rect(u-2,y-126,5,71,m[0]);b.rect(u-1,y-126,3,71,m[2]);
      b.rect(u+1,y-126,1,71,m[4]);
      beam(b,u,y-91,u-17*d,y-119,6,u,{k:3});
      cramp(b,u-4,y-95,9,7);
      continue;
    }
    for(const h of [219,128,65]){
      const v=y-h;
      b.rect(u-4,v,9,15,m[0]);b.rect(u-3,v+1,7,12,m[3]);
      b.rect(u-3,v+2,1,10,m[4]);b.rect(u+2,v+1,1,11,m[1]);
      b.rect(u-2,v+4,5,6,c[1]);b.rect(u-1,v+5,3,3,c[4]);
      b.rect(u-1,v+5,2,1,c[5]);
    }
  }
}
// По сторонам шлема остаются просветы. Фаски длинных перьев ловят
// верхний свет, низ погружён в тень под свесом площадки.
function pitCrownedHearth(b,x,y){
  const r=MINE.stone,c=MINE.copper;
  facedPost(b,x,y-5,42,105,499,{belts:[.83]});
  for(const d of [-1,1]){
    const point=(u,h)=>[x+d*u,y-h];
    for(const j of [2,1,0]){
      const tip=58-j*7,h=106-j*14,root=72-j*11;
      b.poly([...point(22,root),...point(tip,h),...point(tip-4,h-16),
        ...point(29,root-8),...point(22,root-8)],r[0]);
      b.poly([...point(24,root),...point(tip-2,h-4),...point(tip-6,h-15),
        ...point(27,root-6)],r[d>0?4:3]);
      b.line(...point(27,root),...point(tip-3,h-5),c[d>0?4:3],2);
      b.line(...point(27,root+1),...point(tip-2,h-3),c[5]);
    }
    const u=x+30*d;
    for(const [a,i] of [[9,0],[8,3],[6,1],[4,4]])b.ellipse(u,y-72,a,a,c[i]);
    b.rect(u-2,y-75,4,2,c[5]);b.rect(u-1,y-71,4,2,c[2]);
  }
  spoutFace(b,x,y-66,.82);
  for(const [w,h,i] of [[10,16,0],[8,14,4],[6,11,1],[4,8,3]]){
    b.poly([x,y-89-h,x+w,y-89,x,y-89+h,x-w,y-89],c[i]);
  }
  b.path([x-4,y-89,x,y-97,x,y-88],c[5]);
}
function pitMirrorsRoom(b,r,y){
  const u=WORLD_UP,a=r.x0,z=r.x1,m=HUE.iron,c=MINE.copper;
  const {A,decks}=LOWER_PIT;
  // У самого уступа остаются четыре неподвижные грани, в просветах
  // виден уходящий под землю, медленно движущийся лес самоцветов.
  giantShard(b,1093,y-3,-60,272,48,GEMT,1737,{root:37,k:-.8});
  giantShard(b,1400,y-1,-65,310,66,GEMV,1738,{root:42,k:-.47});
  giantShard(b,1444,y-6,-72,226,39,GEMV,1739,{root:31,k:-.76});
  giantShard(b,2065,y-7,-130,337,57,GEMT,1740,{root:49,k:-.5});
  giantShard(b,2150,y-7,-118,180,28,GEMA,1741,{root:17,k:-.5});
  const edge=(x,d,n)=>v=>x+d*(12+Math.abs(v-y+116)*.18+vnoise(v/17,4,n)*12);
  pitSide(b,a-2,edge(a,1,7),y-286,y+2,1,1762);pitSide(b,z+2,edge(z,-1,8),y-286,y+2,-1,1767);
  for(let x=a;x<z;x++){
    const height=11+fbm(x/26,12,2159,3)*27;
    for(let d=0;d<height;d++){
      const v=facet(x,d,26,13,1376);
      b.set(x,y-d,MINE.rock[clamp(rn(1.6+v.id*1.6-v.u-v.v-(v.e<.12?1.06:0)),0,5)]);
    }
  }
  for(const [x,h,n,palette] of [[1158,25,5,0],[1290,25,6,0],[1514,51,7,2],[1561,29,6,2],[1699,24,5,1],
      [1792,17,4,0],[1970,29,6,0],[2022,21,6,0],[2125,39,7,1]]){
    druse(b,x,y-6,n,x+22,{r:[MINE.gem,MINE.amber,MINE.violet][palette],L:[h*.33,h],sp:56});
    if(h>26)gleam(x,A+h*.7,h*1.5,['#6addd1','#fbab42','#b37aec'][palette],.48,.24);
  }
  // Две независимые этажерки. Под осями зеркал — открытые шлицы.
  for(const [x,ix] of [[1173,11],[1530,16],[1748,15],[2088,20]]){
    bent(b,x,v=>u-r.hi(v)-5,y-5,ix,{k:3,sp:12,w:6});
  }
  for(const [x,z] of [[1152,1552],[1728,2110]]){
    const t=y-219;
    crossbar(b,x,z,t,11,x,4);
    for(const k of [x+22,z-22])cramp(b,k-8,t-1,16,7);
    hangLamp(b,(x+z)/2+61,t+10,23,{kind:x>1500?1:0});
  }
  pitGlassHangers(b,y,false);
  for(const [i,[x,z,h]] of decks.slice(0,5).entries()){
    const top=u-h,small=i===2;
    if(small){
      for(const q of [x+7,z-7]){
        linkUp(b,q,y-280,top+8);cramp(b,q-4,top+6,9,7);
      }
      beam(b,x-10,top+15,z+10,top+15,7,x);
      deck(b,x,z,top,x);handrail(b,x+6,z-6,top-5,x,{h:16,k:3});
    }else{
      const lx=i<2?1173:1748,rx=i<2?1530:2088;
      const axle=i<2?1360:1893;
      for(const d of [-1,1]){
        const post=(d<0?lx:rx)-d*12;
        const center=d<0?x+17:z-17;
        beam(b,post,top+43,center,top+5,6,x+d);
        beam(b,post+28*d,top+9,center-d*14,top+9,8,z+d);
        cramp(b,post-5,top+6,11,7);
      }
      for(const [left,right] of [[x,axle-5],[axle+5,z]]){
        deck(b,left,right,top,left,{over:0});
        for(const v of [left+6,right-11])cramp(b,v-4,top+4,9,6);
      }
      if(i===1||i===4)for(const d of [-1,1]){
        const e=axle+d*6;
        b.rect(e-1,top-22,3,23,m[2]);b.rect(e-1,top-21,1,20,m[4]);
      }
    }
  }
  pitGlassHangers(b,y,true);
  for(const [x,h] of PIT_GLASS){
    const v=y-h;
    for(const d of [-1,1]){
      const foot=x+d*16;
      b.rect(foot-4,v-5,9,5,m[1]);b.rect(foot-4,v-5,9,1,m[4]);
      b.path([foot,v-6,x+d*9,v-21],c[1],5);
      b.line(foot-1,v-6,x+d*9-1,v-21,c[3],2);
    }
  }
  // Световоды. У самого источника на камне выбита полная петля.
  const sink=PIT_DRUM;
  facedPost(b,PIT_LENS,y-4,32,214,2874,{belts:[.48,.66]});
  pipe(b,[PIT_LENS,y-269,PIT_LENS,y-79],10,713);
  for(let i=0;i<5;i++){
    const a=26-2*i;
    b.rect(PIT_LENS-(a>>1),y-79+5*i,a,5,c[i%2?1:2]);
    b.rect(PIT_LENS-(a>>1),y-79+5*i,a,1,c[i%2?3:4]);
  }
  // Площадка клети опирается на каменный простенок и ближнюю стойку.
  for(const [x,d] of [[PIT_LENS+12,-1],[1161,1]]){
    beam(b,x,y-94,PIT_LAMP+d*13,y-127,6,x);
    cramp(b,x-5,y-97,11,6);
  }
  linkUp(b,PIT_LAMP,rn(u-r.hi(PIT_LAMP))-5,y-202);
  stepArch(b,PIT_LAMP,y-130,46,74,1750,{t:7,kw:7,cut:8,fill:()=>MINE.deep});
  cramp(b,PIT_LAMP-5,y-209,11,6);
  // Неподвижная направляющая отделяет прямую шахту от наклонных плеч арки.
  beam(b,PIT_LAMP-23,y-191,PIT_LAMP+23,y-191,5,PIT_LAMP);
  for(const d of [-1,1])cramp(b,PIT_LAMP+d*23-4,y-194,9,6);
  b.rect(PIT_LAMP-2,y-204,5,16,m[2]);
  b.rect(PIT_LAMP-1,y-204,2,16,m[4]);
  b.rect(PIT_LAMP-30,y-130,61,7,HUE.carve[3]);b.rect(PIT_LAMP-30,y-130,61,1,HUE.carve[6]);
  for(const v of [PIT_LAMP-24,PIT_LAMP+24])cramp(b,v-4,y-132,9,6);
  b.rect(1890,y-260,7,46,c[1]);b.rect(1891,y-260,2,46,c[4]);
  beam(b,1879,y-226,1908,y-226,6,37);
  druse(b,1893,y-224,6,741,{r:MINE.violet,a:90,L:[8,23],sp:39});
  for(const q of [sink-31,sink+30]){
    facedPost(b,q,y-6,17,101,1788+q);
    hammerSign(b,q,y-78,.91);
  }
  zigBelt(b,sink-41,sink+40,y-119,15,144);
  pipe(b,[sink,y-52,sink,y-94,2224,y-94],9,15);
  for(const h of [6,12,18])b.rect(sink-21+h/2,y-h,42-h,6,HUE.carve[3]);
  const n=PIT_FIGURE;
  pitCrownedHearth(b,n,y);
  b.rect(n-21,y-27,42,6,c[1]);b.rect(n-21,y-27,42,1,c[4]);
  b.poly([n-12,y-34,n+13,y-34,n+7,y-27,n-7,y-27],m[1]);
  b.rect(n-12,y-34,25,2,c[4]);b.rect(n-9,y-35,19,2,m[0]);
  for(let k=-8;k<=8;k+=3)b.rect(n+k,y-35,2,2,c[k%2?1:2]);
  pitDusk(b,r,{top:25,side:21,k:.38,e:.14});
}
function pitMirrorsInit(s,foes){
  const t=G.taken,h=LOWER_PIT.A,mask=t.facetMask??(t.rayWound?12:3);
  s.glass=PIT_GLASS.map(([x,offset],i)=>{
    const state=mask>>i&1;
    return {i,x,h:h+offset,y:h+offset+34,state,dir:state,cd:0,turn:0,light:0};
  });
  s.shaftOn=0;s.sun=[];s.motes=0;s.chargedLens=0;s.lifted=t.lampLift?1:0;
  s.drum=0;s.flashRay=0;s.trackStep=0;
  pitLightPath(s);
  for(const [x,h0,d] of [[1426,h,1],[2010,h,-1],[1810,h+128,-1]]){
    const q=pitHelmet(new Miner(x,{on:h0,face:d,keepTo:[1194,2144]}));
    q.gloom=()=>false;q.sunInMine=true;foes.push(q);
  }
  const golem=pitGrip(new Copper(1667,{on:h,face:-1,keepTo:[1399,1850]}));
  golem.mineBed=-h;s.copper=golem;foes.push(golem);
}
/* Вектор падения и обе плоскости отражения. Так луч может погаснуть
   у пола, уйти в окно ламповщика или попасть в барабан подъёмника. */
function pitLightPath(s){
  const A=LOWER_PIT.A;
  let x=PIT_LENS,h=A+34,dx=1,dy=0,n=0;
  const receivers=[{x:PIT_DRUM,y:h,id:'drum'},{x:PIT_LAMP,y:A+162,id:'window'},
    {x:1893,y:A+214,id:'violet'},{x:PIT_FIGURE,y:h,id:'furnace'}];
  const targets=s.glass.concat(receivers);
  s.sun.length=0;s.receiver='';s.shaftOn=0;
  for(let j=0;j<=s.glass.length;j++){
    let best=null,travel=1e5;
    for(const t of targets){
      if((t.x-x)*dy!==(t.y-h)*dx)continue;
      const distance=(t.x-x)*dx+(t.y-h)*dy;
      if(distance>.1&&distance<travel){best=t;travel=distance;}
    }
    const ex=best?best.x:dx>0?2218:dx<0?1026:x,eh=best?best.y:dy>0?A+229:dy<0?A+2:h;
    s.sun.push({x,h,ex,eh,d:Math.abs(ex-x)+Math.abs(eh-h),n,dx,dy});
    if(!best||best.id){s.receiver=best?.id||'floor';break;}
    if(best.turn>0)break;
    s.shaftOn|=1<<best.i;
    const k=best.state?-1:1;
    [dx,dy]=[dy*k,dx*k];x=best.x;h=best.y;n++;
  }
}
function pitTurn(s,q){
  if(q.cd>0)return false;
  q.dir=q.state;q.state=1-q.state;q.turn=.36;q.cd=.52;
  G.taken.facetMask=s.glass.reduce((n,f)=>n|(f.state<<f.i),0);
  snd('chainTick',q.x,.8);snd('tapIron',q.x,.67);FX.sparks(q.x,-q.y,1,5);
  // Скрип зеркала слышен до появления луча. Ладонь от солнца
  // не спасает, даже если успел заслонить глаза.
  for(const f of G.foes)if(f.sunInMine&&!f.dead&&Math.abs(f.x-q.x)<151&&
    Math.abs(f.y+q.h)<48&&['idle','chase','alert'].includes(f.state)){
    f.shadeT=G.ft;foeFeels(f,'fear',.55,5);f.cool=Math.max(f.cool,.47);
  }
  pitLightPath(s);return true;
}
function pitMirrorPrompt(s){
  const t=G.taken;
  for(const q of s.glass)if(northNear(q.x,q.h,24))return {x:q.x,s:'Повернуть зеркало',run:()=>pitTurn(s,q)};
  if(northNear(PIT_LENS,LOWER_PIT.A,24))return {x:PIT_LENS,s:'Провести пальцем по насечкам',run:()=>{
    northTell('Луч поднимается к своду, пересекает грот и спускается к медному колесу. Вторая черта тоньше. Она ведёт в окошко над шахтой.',8);
    northChime(0,PIT_LENS);
  }};
  if(northNear(PIT_DRUM,LOWER_PIT.A,27))return {x:PIT_DRUM,s:t.rayWound?'Проверить привод':'Осмотреть барабан',run:()=>{
    northTell(t.rayWound?'Вал тянет цепь. На причале внизу тебя ждёт вагонетка.':'В пазах блестит слюда. Желоб смотрит точно в нижнее зеркало.',5);
  }};
}
function pitMirrorHit(s,inReach,seen){
  let n=0;
  for(const q of s.glass)if(inReach(q.x,q.h,34,13)&&!seen?.has(q)){
    seen?.add(q);if(pitTurn(s,q))n++;
  }
  return n;
}
function pitMirrorStep(s,dt,active){
  const t=G.taken;
  let fresh=false;
  for(const q of s.glass){
    q.cd=Math.max(0,q.cd-dt);
    if(q.turn>0){
      q.turn=Math.max(0,q.turn-dt);
      if(!q.turn){
        fresh=true;snd('clang',q.x,.41);FX.ring(q.x,-q.y,15,'#99f3df',.27);
        if(s.shaftOn>>q.i&1)northChime((q.i+1)%3,q.x);
      }
    }
    q.light=clamp(q.light+dt*((s.shaftOn>>q.i&1)?6:-6),0,1);
  }
  if(fresh){pitLightPath(s);saveGame();}
  const lit=s.receiver==='drum';
  s.chargedLens=clamp(s.chargedLens+(lit?dt:-dt*2),0,1);
  s.drum+=dt*(t.rayWound?.67:1.75*s.chargedLens);
  s.flashRay=Math.max(0,s.flashRay-dt);s.motes=Math.max(0,s.motes-dt);
  if(t.lampLift)s.lifted=Math.min(1,s.lifted+dt*.56);
  if(!active)return;
  // Дневной свет ведёт себя так же, как в верхней штольне.
  for(const f of G.foes)if(f.sunInMine&&!f.dead&&f.state!=='statue'&&s.sun.some(({x,h,ex,eh})=>
    f.x+6>=Math.min(x,ex)&&f.x-6<=Math.max(x,ex)&&-f.y+42>=Math.min(h,eh)&&-f.y+4<=Math.max(h,eh))){
    f.petrify();
  }
  if(s.receiver==='window'&&!t.lampLift){
    t.lampLift=1;FX.ring(PIT_LAMP,-LOWER_PIT.A-162,29,'#ffe497',.44);snd('chain',PIT_LAMP);
    northTell('Стук из западной клети. «Наконец-то! Встретимся в Ламповой, под путями!»',6.5);saveGame();
  }
  if(s.receiver==='violet'&&!s.violet){
    s.violet=1;s.motes=2;snd('gem2',1893);
    if(P.flasks<flaskMax()){P.flasks++;northWhisper(1893,'Капля аметиста · фляга наполнена');}
  }
  if(s.receiver==='furnace'&&!s.feeding){
    s.feeding=true;const x=PIT_FIGURE;
    FX.sparks(x,-LOWER_PIT.A-46,1,14);snd('rumble',x);s.flashRay=1.35;
    const f=s.copper;
    if(f&&!f.dead&&Math.abs(f.x-x)<233){
      f.vx=0;f.blown=f.shut1=false;f.set('vent');f.heat=1;f.steam(20);
      northTell('Клапан открылся. У медного стража раскалено сердце.',4.1);
    }
  }else if(s.receiver!=='furnace')s.feeding=false;
  if(!t.rayWound&&s.chargedLens>=1){
    t.rayWound=1;t.ironOre=northOre()+2;
    snd('hall');snd('rumble');shake(2.4);s.flashRay=1.4;
    northMark('mine2',2526,LOWER_PIT.B,'Вагонетка');
    northTell('Цепь под полом пошла. На востоке спуск к вагонетке. В барабане нашлись два куска руды.',7);
    saveGame();
  }
}


function pitLensSprite(k){
  // Несимметричные цапфы и три разных фаски на поворотной пластинке.
  return made('sun-lens-'+k,()=>{
    const b=new Buf(54,56),x=27,y=27,c=MINE.copper,m=HUE.iron,j=MINE.gem;
    const r=k===2?21:k===1?18:16;
    b.ellipse(x,y,r+3,r+3,m[0]);b.ellipse(x,y,r+2,r+2,c[2]);
    b.ellipse(x,y-1,r+1,r+1,c[4]);b.ellipse(x,y,r,r,m[1]);
    b.ellipse(x,y,r-2,r-2,c[2]);b.ellipse(x,y+1,r-3,r-3,m[0]);
    b.ellipse(x,y+1,r-5,r-5,k===0?j[0]:m[1]);
    for(let i=0;i<16;i++){
      const a=i/16*TAU,u=x+Math.cos(a)*(r+1),v=y+Math.sin(a)*(r+1);
      const n=i%4?1:2.3;
      b.ellipse(u,v,n,n,c[1]);b.ellipse(u,v-.44,n*.75,n*.75,c[i%4?3:4]);
      b.set(u-.5,v-1,c[5]);
    }
    if(k===1){
      for(let d=-1;d<=1;d+=2){
        b.path([x-9,y,x,y+d*13,x+9,y],c[2],3);
        b.path([x-7,y,x,y+d*11,x+7,y],j[4]);
      }
      b.ellipse(x,y,5,6,j[2]);b.ellipse(x-1,y-1,3,4,j[4]);
    }
    return b.outline(EDGE).canvas();
  });
}
function pitMirrorFace(x,y,q){
  const n=smooth(1-q.turn/.36),a=(lerp(q.dir,q.state,n)-.5)*Math.PI/2;
  const c=Math.cos(a),r=Math.sin(a),J=q.light>.4;
  const pt=(u,v)=>[x+u*c-v*r,y+r*u+v*c];
  g.drawImage(pitLensSprite(0),x-27,y-27);
  northLine(...pt(-15,0),...pt(15,0),'#1c130e',5);
  for(const [d,color] of [[3,'#574d44'],[2,'#79543a'],[1,'#558983'],[0,J?'#aaf4d6':'#8cafa5'],[-1,J?'#fffad9':'#c3d6c6']])northLine(...pt(-16,d),...pt(16,d),color);
  for(const i of [-1,1]){
    northLine(...pt(17*i,-2),...pt(17*i,3),'#774220',3);
    northLine(...pt(17*i,-2),...pt(17*i,2),'#f4af63');
    northPixel(...pt(17*i,-1),2,2,'#ffe7ae');
  }
  const u=Math.sin(G.ft*1.7+q.i)*14;
  northLine(...pt(u,-1),...pt(u+1,1),'#ffffee');
}
function pitRayDraw(s,X,Y,w){
  const t=G.ft;
  g.save();
  for(const [i,l] of s.sun.entries()){
    const x=X(l.x),z=X(l.ex),y=Y(-l.h),v=Y(-l.eh);
    if(Math.min(x,z)>w+72||Math.max(x,z)<-72||Math.min(y,v)>V.h+72||Math.max(y,v)<-72)continue;
    const a=Math.min(x,z),b=Math.min(y,v),hor=y===v;
    for(const [r,alpha,c] of [[7,.054,'#8cdfaa'],[3,.12,'#99ffc9'],[1,.51,'#87d2a4'],[0,.95,'#fff6b8']]){
      g.globalAlpha=alpha;
      northPixel(a-(hor?0:r),b-(hor?r:0),hor?l.d+1:r*2+1,hor?r*2+1:l.d+1,c);
    }
    g.globalAlpha=1;
    for(let j=0;j<l.d/31;j++){
      const u=(t*93+37*j+21*i)%l.d;
      const d=(j&1?-1:1)*rn(Math.sin(u/l.d*Math.PI)*((j%5)+2));
      northPixel(x+u*l.dx+(hor?0:d),y-u*l.dy+(hor?d:0),hor?2:1,hor?1:2,j%2?'#ffffdd':'#b0e8ac');
    }
    for(let n=23;n<l.d;n+=72)addLight(l.x+n*l.dx,-l.h-n*l.dy,52,'#dff6a8',.22,.043);
  }
  g.restore();
  const q=s.sun.at(-1),x=X(q.ex),y=Y(-q.eh);
  addLight(q.ex,-q.eh,69,'#d1f3a5',.65,.21);
  for(let i=0;i<7;i++){
    const u=(t*1.74+i*.61)%1;
    northPixel(x+Math.cos(i*9.56)*u*9,y+Math.sin(i*9.56)*u*7+(s.receiver==='floor'?-4:0),1,1,'#fce4a0');
  }
}
// В стекле горит фитиль. Верх петли — (x, y), середина стекла — (x, y+7).
function pitOilLamp(x,y,phase){
  g.drawImage(cartLamp(),x-4,y);
  const k=G.calm?0:Math.sin(G.ft*14+phase);
  northPixel(x,y+6,1,3,'#fff6b8');
  northPixel(x+rn(k*.7),y+5,1,1,'#ffe275');
}
function pitLamplighter(s,X,Y,x,h,atHome=false,top=-Infinity){
  const u=X(x),v=Y(-h);
  if(u<-70||u>V.w+70||v<0||v>V.h+64)return;
  // Лит носит лампу за массивную дужку, отблеск качается вместе с нею.
  const a=s.lighter??=pitHelmet(new Actor(x,'minerRed',100,98,50,80));
  a.L.weapon=null;a.floor=()=>a.y;a.face=atHome?(P.x<x?-1:1):1;
  a.x=x;a.y=-h;
  const f=G.ft,z=atHome?Math.sin(f*2.7):Math.sin(f*5);
  // На площадке Лит подносит свет к пришедшему, даже если
  // тот подходит слева. В подъёмнике лампа остаётся внутри кабины.
  const offer=atHome&&Math.abs(P.y+h)<38?smooth((88-Math.abs(P.x-x))/52):0;
  a.paint(pose({ln:atHome?1+3*offer:4,hx:0,hy:1.2+.63*z,ax:12+4*offer,ay:-2+z-6*offer,
    bx:3,by:atHome?11-3*offer:-7+z,nod:atHome?4+7*offer:-6,jaw:z*.42+.3,
    wa:85,bb:4,ab:4,op2:1,f1x:6,f2x:-7,wick:1}),'pit-lit');
  g.save();g.translate(u,v);g.scale(a.face,1);g.drawImage(a.cv,-rn(a.rx),-rn(a.ry));g.restore();
  const wick=a.glim();
  if(wick&&Y(wick[1])>=top){
    const fade=clamp((Y(wick[1])-top+1)/6,0,1);
    addLight(wick[0],wick[1],wick[2],wick[3],wick[4]*fade,wick[5]*fade);
  }
  const ax=x+(rn(a.hand[0])-rn(a.rx))*a.face,ay=-h+rn(a.hand[1])-rn(a.ry);
  const dx=G.calm?0:rn(Math.cos(f*3)*1.8);
  northLine(X(ax),Y(ay),X(ax)+dx,Y(ay)+4,'#d7a663');
  pitOilLamp(X(ax)+dx,Y(ay)+3,.35);
  const fade=clamp((Y(ay)+16-top)/12,0,1);
  if(fade)addLight(ax+dx,ay+10,52,'#ffb945',(.83+.04*Math.sin(f*12))*fade,.21*fade);
}
function pitLiftBlock(){
  return made('pit-lift-block',()=>{
    const b=new Buf(17,17),m=HUE.iron,c=MINE.copper;
    b.ellipse(8,8,7.4,7.4,m[1]);b.ellipse(8,8,6.6,6.6,m[3]);
    b.ellipse(8,8,5.1,5.1,m[1]);
    for(const d of [-1,1]){
      b.line(8-d*4,4,8+d*4,12,m[4],2);
      b.set(8+6*d,8,m[5]);b.set(8,8+6*d,m[5]);
    }
    b.ellipse(8,8,2.7,2.7,c[2]);b.rect(7,7,3,3,c[4]);b.set(8,8,c[1]);
    return b.outline(INK).canvas();
  });
}
function pitLiftDraw(s,X,Y){
  const x=X(PIT_LAMP),h=LOWER_PIT.A+130,v=Y(-h);
  if(x<-36||x>V.w+36||v<-20||v>V.h+78)return;
  const dy=rn(smooth(s.lifted)*66),top=v-58;
  whirl(pitLiftBlock(),x+.5,top-9.5,-dy/7);
  if(dy>=58)return;
  g.save();g.beginPath();g.rect(x-23,top,46,58-dy);g.clip();
  pitLamplighter(s,X,Y,PIT_LAMP,h+dy,false,top);
  for(const d of [-2,-1,1,2]){
    northPixel(x+d*10-1,top-dy,2,58,'#30241d');northPixel(x+d*10,top-dy,1,58,'#87705a');
  }
  for(const z of [0,54]){northPixel(x-23,top-dy+z,46,4,'#563c28');northPixel(x-23,top-dy+z,46,1,'#b38957');}
  g.restore();
}
function pitMirrorsDraw(s,X,Y,w){
  const A=LOWER_PIT.A;
  if(Y(-A)<-50||Y(-A)>V.h+271||X(1020)>w+50||X(2224)<-60)return;
  const y=Y(-A-34),x=X(PIT_LENS),u=X(PIT_DRUM),hot=G.taken.rayWound;
  if(x>-52&&x<w+52){
    g.drawImage(pitLensSprite(1),x-27,y-27);
    addLight(PIT_LENS,-A-34,89,'#a5e8ce',1,.29);
    northPixel(x-2,y-2,5,5,'#ffffcd');
  }
  if(u>-56&&u<w+56){
    g.drawImage(pitLensSprite(2),u-27,y-27);
    whirl(cogWheel(16,14,hot?1:0),u,y,s.drum);
    if(hot){northPixel(u-2,y-2,5,5,'#ffe8a6');addLight(PIT_DRUM,-A-34,87,'#ffbc5c',.97,.25);}
  }
  pitLiftDraw(s,X,Y);
  for(const q of s.glass){
    const x=X(q.x),v=Y(-q.y);
    if(x<-87||x>w+87)continue;
    pitMirrorFace(x,v,q);
    if(q.light)addLight(q.x,-q.y,61,'#94d4bd',.72*q.light,.15);
  }
  pitRayDraw(s,X,Y,w);
  if(s.motes>0)for(let i=0;i<19;i++){
    const q=hash2(i,1,81);
    northPixel(X(1893)+(q-.5)*95,Y(-A-207)+(2-s.motes)*(22+40*q)+rn(q*15),1,2,i%3?'#d7c6fc':'#f1ffee');
  }
  if(s.receiver==='furnace'||s.flashRay>0&&s.feeding){
    for(const d of [-1,1]){
      const u=X(PIT_FIGURE)+d*9;
      northPixel(u-2,y-31,4,3,'#ec6625');northPixel(u-1,y-31,2,2,'#ffec92');
    }
    fireSm.put(X(PIT_FIGURE),y,91,.76);addLight(PIT_FIGURE,-A-40,100,'#e18c33',.68+.05*Math.sin(G.ft*9),.22);
  }
}
