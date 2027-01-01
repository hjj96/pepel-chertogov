'use strict';
/* Две станции и один состав. Указатели есть на обеих сторонах разрыва,
   в обоих направлениях можно собрать подвесной груз. Под эстакадой
   полный пеший путь в обход. Вокруг него крутится маховик подъёмника. */
const RAIL_STOPS=[322,2526];
const PIT_OUTLET={x:2444,h:66};
const RAIL_SNAGS=[[654,'sack'],[1070,'bar'],[1304,'sack'],[1638,'bar'],[2107,'sack']];
function pitRailRoom(b,r,y,i){
  const p=LOWER_PIT,{A,B,C,D,gaps,rail}=p;
  const a=r.x0,z=r.x1,t=p.U-r.top,at=rail.at,ry=x=>p.U-at(x),m=HUE.iron;
  if(i!==6){
    const u=i===5?275:2570,d=i===5?1:-1;
    pitShoe(b,u,y-4);
    upright(b,u,y-111,y-14,13,150+u,4);
    beam(b,u,y-31,u+d*34,y-66,6,171+u);
    beam(b,u-d*9,y-66,u+d*33,y-66,8,172+u);
    for(const k of [14,48,93])cramp(b,u-6,y-k,13,6);
    beam(b,u-d*5,y-25,u+d*15,y-25,5,182+u);
    linkUp(b,u+d*12,y-66,y-25);cramp(b,u+d*12-3,y-28,7,6);
    for(const k of [u,u+d*27]){
      b.rect(k-4,y-70,9,9,m[1]);b.rect(k-3,y-69,7,7,m[4]);
    }
  }
  if(i===5){
    lode(b,[[47,y-114],[122,y-81],[219,y-108],[342,y-82]],11,141);
    deepDrift(b,174,y-6,75,92,151,{vx:-12,rail:0,pendant:[2,-.18]});
    const lid=cribwork(b,{x0:a-2,x1:z+6,y:y-111,base:y-5,seed:153,posts:[[61,167],[125,168],[225,169],[372,177],[434,178]],joints:[125,372]});
    for(const x of [61,125,225,372,434])pitShoe(b,x,y-4);
    pitCollar(b,174,y-103,46);
    for(const x of [77,241,384])hangLamp(b,x,lid(x),21);
    pitTablet(b,174,y-102,8,1);
    beam(b,270,y,270,y-29,9,147);beam(b,270,y-16,254,y-1,5,148);
    cramp(b,264,y-26,13,7);pitTablet(b,322,y-104,7,1);
    return;
  }
  if(i===7){
    const c=MINE.copper;
    deepDrift(b,2746,y-7,71,100,193,{rail:0,pendant:[1,.79]});
    for(const [x,z] of [[2472,2594],[2677,2807],[2807,r.x1-12]]){
      pitMasonry.crossbar(b,x,z,y-107);
    }
    pitCollar(b,2746,y-105,48);
    for(const x of [2472,2594,2677,2807]){
      pitShoe(b,x,y-4,25);
      for(const d of [-1,1]){
        if(x===2472&&d<0||x===2594&&d>0||x===2677&&d<0)continue;
        beam(b,x,y-65,x+44*d,y-106,10,x+d);
        beam(b,x,y-59,x+47*d,y-106,5,x+d,{r:m,k:3});
      }
    }
    // Лестница проходит прямо перед входом. Номер VI висит слева от неё.
    pitTablet(b,2533,y-107,7,-1);
    pitTablet(b,2709,y-107,6,1);
    pitTablet(b,2836,y-107,8);
    beam(b,2575,y-3,2575,y-29,9,183);beam(b,2575,y-19,2591,y-3,5,186);cramp(b,2568,y-27,13,7);
    pitMasonry.bracket(b,2609,y-92,21);
    pitMasonry.eye(b,2494,y-98,13);
    pitMasonry.bracket(b,2822,y-92,21,1);
    pitMasonry.header(b,a+12,PIT_OUTLET.x,y-PIT_OUTLET.h);
    return;
  }
  // Дальний край забоя. Окна под фермами оставлены для контрового света.
  pitSide(b,a-9,n=>a+18+Math.max(0,n-y+55)*.34+vnoise(n/28,1,71)*13,t-22,y+3,1,71);
  pitSide(b,z+8,n=>z-26-Math.max(0,n-y+53)*.39-vnoise(n/26,2,72)*18,t-22,y+3,-1,72);
  for(const [x,h,c] of [[640,78,GEMV],[1033,74,GEMT],[1536,81,GEMA],[1734,127,GEMT],[2113,86,GEMV]]){
    giantShard(b,x,y+11,-69,h,22,c,x,{k:-.5,root:12});
  }
  // Срезы под опорами и отбойной рамой.
  for(let x=a;x<z;x++){
    const n=19+fbm(x/49,5,25,3)*27;
    for(let j=0;j<n;j++){
      const h=facet(x,j,29,25,989);
      b.set(x,y-j,MINE.rock[clamp(rn(1.47+h.id*1.3+h.v-(h.e<.12?1:0)),0,5)]);
    }
  }
  for(const x of [475,600,742,822,952,1112,1250,1370,1481,1602,1724,1811,1944,2072,2213,2346]){
    // Один ряд врезан в нижний брус, чтобы на уклоне не просвечивал угол стойки.
    bent(b,x,n=>ry(n)+20,y-4,x+2,{sp:11,w:9,k:4,knee:0});
    pitShoe(b,x,y-4,34);
    for(const d of [-1,1]){
      const post=x+d*11;
      const arm=[822,1811].includes(x)&&d>0||[952,1944].includes(x)&&d<0?15:32;
      const end=post+d*arm,v=rn(ry(post))+arm+21;
      beam(b,post,v,end,rn(ry(end))+17,9,x+d);
      cramp(b,post-6,v-4,13,7);
      cramp(b,post-7,rn(ry(post))+23,15,6);
    }
  }
  const sky=x=>p.U-r.hi(x);
  for(const x of [758,995,1516,1796,2017]){
    const h=rn(ry(x)),top=sky(x);
    for(const d of [-1,1]){
      upright(b,x+d*10,top-15,h+1,10,x+d,3);
      beam(b,x+d*10,h-51,x+d*43,h,8,x+7);
      cramp(b,x+d*41-6,h-8,13,6);
    }
    pitShoe(b,x,h,27);
    for(let d=-1,n=h-36;n>top;n-=43,d=-d){
      beam(b,x-15,n,x+15,n,5,rn(n),{k:3});
      beam(b,x+d*8,n-2,x-d*8,n-44,5,rn(n)+3,{k:3});
    }
    for(const d of [-1,1])cramp(b,x+d*10-5,h-53,10,5);
  }
  for(const [x,k] of RAIL_SNAGS){
    const v=rn(ry(x)),t=v-(k==='bar'?132:109);
    for(const d of [-1,1]){
      const u=x+d*(k==='bar'?46:26);
      linkUp(b,u,sky(u)-6,t);
      cramp(b,u-4,t-6,8,8);
    }
    const a=k==='bar'?52:32;
    beam(b,x-a,t,x+a,t,8,x+519);for(const d of [-1,1])cramp(b,x+d*(a-5)-4,t-4,8,8);
    // Канат идёт из нижней проушины. Середина скобы остаётся на брусе.
    for(const d of k==='bar'?[-23,23]:[0]){
      const u=x+d;
      b.rect(u-3,t-5,7,12,m[0]);cramp(b,u-2,t-4,5,9);
      b.rect(u-2,t+5,5,3,m[2]);b.rect(u-1,t+5,3,2,m[0]);
      b.set(u+2,t+5,m[4]);
    }
    if(k==='bar')pitMasonry.eye(b,x+(x<1142?-46:46),t+6,6);
  }
  // По центру колодец лебёдки и два зубчатых венца над колеёй.
  for(const x of [1123,1162]){
    upright(b,x,sky(x)-20,rn(ry(x))+1,7,x);
    cramp(b,x-5,rn(ry(x))-6,11,6);
    for(let h=436;h<574;h+=38)cramp(b,x-5,p.U-h,11,5);
  }
  pitTablet(b,1167,ry(1162)-67,6);
  for(const x of [619,780,1055,1606,1876,2224]){
    druse(b,x,y-7,6,x+41,{r:x===1876?MINE.amber:MINE.gem,L:[8,24],sp:56});
    gleam(x,D+12,49,x===1876?'#ebaf72':MINE.teal,.56,.27);
  }
  trestle(b,a-12,z+12,at,gaps,71);
  // Башмаки подвесов заходят на нижнюю грань прогона. У разрыва
  // и у правого устоя цепи висят со стороны целого пролёта.
  for(const u of [510,789,1147,1516,1979,2312]){
    pitMasonry.eye(b,u,rn(ry(u))+23,13,u===1979?1:0);
  }
  for(const [u,v] of p.ties){
    for(let x=u+44;x<v-28;){
      const k=rn(ry(x));
      if(x!==1142&&RAIL_SNAGS.every(([s])=>Math.abs(s-x)>48))cramp(b,x,k+8,12,6);
      x+=82;
    }
  }
  dirtFloor(b,a,z,()=>D,549);
}
function pitBridgeView(sheet){
  const lit=[],[q,rig]=vaultDistance.quarry(sheet,lit);
  q.over=(x0,x1,y0,y1,mx,eh,w,h,gy,mid,y)=>{
    const fw=q.cv.width,dx=(mx-mid)*q.k;
    g.save();
    g.globalCompositeOperation='lighter';
    for(let i=(V.w/2-dx)%fw-fw;i<w;i+=fw)for(const [x,v,ph] of lit){
      if(i+x<0||i+x>w||y+v<0||y+v>h)continue;
      g.globalAlpha=.16+.08*Math.sin(G.t*2+ph);
      g.drawImage(lightSprite(11,'#eb9247'),farX(i+x)-11,y+v-11);
    }
    g.restore();
  };
  rig.over=(x0,x1,y0,y1,mx,eh,w,h,gy)=>{
    const t=northR()?.railTick||0,base=rn(gy+(eh-LOWER_PIT.B)*.74-22);
    const cx=rn(V.w/2+(1448-mx)*.69);
    g.save();g.globalAlpha=.59;
    // Подшипник за маховиком держится на двух стрельчатых опорах.
    if(onScreen(cx,w,197)){
      for(const d of [-1,1]){
        northLine(cx+d*10-10,base,cx+d*79-10,base+217,'#0d0e0e',21);
        northLine(cx+d*14,base,cx+d*83,base+217,'#4e4436',2);
        const u=cx+d*(WHEELR-2)-2,off=(rn(d*t*.21*(WHEELR-2))%11+11)%11;
        northPixel(u,base,4,217,'#181917');
        for(let v=off;v<=214;v+=11)northPixel(u,base+v,4,3,'#635031');
      }
      whirl(millArt(),cx,base,t*.21);
      whirl(cogWheel(28,16),cx,base,-t*.36);
      northPixel(cx-4,base-4,9,9,'#806343');
      northPixel(cx-3,base-3,7,7,'#15191a');
    }
    for(const [a,d] of [[704,1],[2128,-1]]){
      const x=rn(V.w/2+(a-mx)*.52);
      if(!onScreen(x,w,66))continue;
      // Две бадьи на одной цепи. При смене хода звезда
      // разворачивается вместе с ними, на краю нет скачка.
      const v=base-129,travel=d*118*Math.sin(t*.24);
      for(const k of [-1,1]){
        const u=x+k*39,b=v+127+k*rn(travel);
        northPixel(u-2,v,4,b-v+1,'#121617');
        for(let i=b-4;i>=v;i-=10)northPixel(u-2,i,4,3,'#62573e');
        for(const z of [-1,1])northLine(u,b,u+z*13,b+17,'#171713',2);
        northPixel(u-14,b+15,29,17,'#151715');
        northPixel(u-13,b+16,27,3,'#725034');
        for(let l=0;l<5;l++)northPixel(u-12+l*5,b+19,4,11,'#3c3025');
        northPixel(u-12,b+30,25,1,'#664930');
        northPixel(u-16,b+15,3,5,'#ffa242');
      }
      northLine(x-62,v-63,x,v,'#141817',9);northLine(x+55,v-65,x,v,'#141817',10);
      whirl(cogWheel(39,23),x,v,travel/39);
    }
    g.restore();
  };
  return [q,rig,sheet(pitRig(712,865,6458),.54,.72,781,-7)];
}
function pitTrainInit(s,foes){
  const {D,B,rail}=LOWER_PIT,t=G.taken;
  const end=t.railEnd===0?0:1;
  s.cart={s:'rest',end,x:RAIL_STOPS[end],h:B,ph:0,v:0,turn:end?-1:1,look:0,a:0,dip:0,dv:0,head:0,duck:0,t:0};
  s.snags=RAIL_SNAGS.map(([x,k],i)=>({x,k,i,h:rail.at(x),off:!!t['pitbag'+i],tw:0,v:0}));
  s.railTick=0;s.vent=0;
  for(const [x,k,n] of [[710,'spider',1],[867,'longlegs',1],[1027,'spider',2],[1490,'spitter',1],[1583,'spider',2],[1856,'longlegs',1],[2175,'spider',1]]){
    for(let i=0;i<n;i++)foes.push(sagaFoe(k,x+i*64,{on:D,face:1}));
  }
}
function pitRailPrompt(s){
  const {B,A}=LOWER_PIT,q=s.cart,t=G.taken;
  const end=RAIL_STOPS.findIndex(x=>northNear(x,B,31));
  if(end<0||q.s!=='rest')return null;
  const x=RAIL_STOPS[end];
  if(!t.rayWound)return {x,s:'Осмотреть вагонетку',run:()=>{
    northMark('mine2',1360,A,'Первое зеркало');snd('no');
    northTell('Подача света прервана. Отрази луч к колесу в Палате зеркал. Войти можно по лестнице наверху.',6.2);
  }};
  const wait=end!==q.end;
  return {x,s:wait?'Вызвать вагонетку':'Сесть в вагонетку',run:()=>{
    if(wait){
      q.s='summon';q.t=0;q.start=q.x;q.to=end;
      snd('hall',x);northTell('Пустой состав идёт на звон.',3.1);return;
    }
    pSet('ride');P.hit=0;P.face=end?-1:1;P.vx=P.vy=0;P.air=false;P.inv=9;P.left=P.skip=null;P.peek=0;
    Object.assign(q,{s:'in',t:0,duck:0,duckT:2,cutT:2,start:P.x,to:1-end,a:0,air:false,vy:0,fall:null,
      turn:P.face,seen:new Set(),mistakes:0,look:0,pv:0,head:0,bags:0,last:0,dip:0,dv:0,note:0});
    s.legendT=0;G.banner=null;snd('jump');snd('cart',x,.73);
  }};
}
function pitTruckHit(q,x,n){
  if(q.seen.has(x))return;
  q.mistakes++;q.seen.add(x);q.head=.26;
  P.hp=Math.max(1,P.hp-n);P.chip=P.hp;P.flash=FLASH;
  P.lastHit=0;G.redness=.47;shake(4);kick(-q.turn*3,3);buzz('hard');
  snd('hurt');snd('hitBig',q.x,.8);FX.sparks(q.x,-q.h-24,q.turn,9);
}
function pitRailBag(s,a){
  if(a.off)return false;
  const q=s.cart,t=G.taken;
  a.off=true;a.v=q.turn*2.7;
  t['pitbag'+a.i]=1;q.bags=(q.bags||0)+1;
  const k=38+7*a.i;
  snd('got',a.x);snd('crack',a.x,.7);gain('embers',k);
  for(let i=0;i<16;i++)part(a.x+rnd(-6,6),-a.h-53,rnd(-52,52),rnd(-81,-18),rnd(.36,.88),pick(C.gold),{g:320,s:2,floor:false});
  saveGame();return true;
}
function pitRailHit(s,inReach,w,o){
  let n=0;
  for(const a of s.snags)if(!a.off&&a.k==='sack'&&inReach(a.x,a.h,53,12)&&pitRailBag(s,a))n++;
  return n;
}
function pitRailTip(q,p){
  if(G.taken.fineRail||q.last===p)return;
  q.last=p;
  const jump=keyFor('Прыжок','A','Прыжок'),duck=keyFor('Кувырок','B','Блок'),cut=keyFor('Удар','X','Удар');
  const line=p[1]==='bar'?'Пригнись под балкой · '+duck:p[1]==='gap'?'Перепрыгни разрыв · '+jump:'Разрежь мешок · '+cut;
  G.tip={s:line,sub:'',dur:1.04,t:0};
}
const PIT_AXLES=[-11.5,12.5];
// При косой посадке первой упирается одна ось, вторая ещё в воздухе.
// Опираем на колесо сразу и кузов, и седока, и фонарь. За краем рельс
// загнут вниз по профилю обломка в trestle.
function pitCartBase(q){
  if(!q.air)return q.h;
  const {rail,gaps}=LOWER_PIT,c=Math.cos(q.a),sn=Math.sin(q.a);
  let base=q.h;
  for(const d of PIT_AXLES){
    const x=q.x+c*d-6*sn;
    let h=rail.at(x);
    for(const [a,z] of gaps)if(x>a&&x<z){
      const lip=Math.min(x-a,z-x);
      h-=lip<5?lip*.2:lip<10?lip-4:6+3.5*(lip-10);
    }
    base=Math.max(base,h+6-d*sn-6*c-q.dip*.4);
  }
  return base;
}
// Ресивер у восточного упора. При остановке поезда давление
// один раз приподнимает латунный диск и выходит по бокам.
const PIT_BLEED=1.16;
function pitRollIn(s){
  if(!s.cart.end)return;
  s.vent=PIT_BLEED;
  snd('sizzle',PIT_OUTLET.x,.25);
}
function pitValve(s,x,y){
  const t=PIT_BLEED-s.vent,r=smooth(t/.095)*smooth(s.vent/.31),lift=rn(r*4);
  const plate=y+2+lift;
  northPixel(x-2,y-1,5,plate-y+3,'#201711');
  northPixel(x-1,y-1,3,plate-y+3,'#7c5732');
  northPixel(x,y,1,plate-y,'#c69052');
  for(const d of [-1,1]){
    northPixel(x+d*5-1,y+1,3,plate-y,'#322b22');
    northPixel(x+d*5,y+1,1,plate-y,'#928473');
  }
  northPixel(x-7,plate,15,3,'#46220f');northPixel(x-6,plate,13,2,'#ac5b29');
  northPixel(x-4,plate,8,1,'#e1a25b');northPixel(x-3,plate+2,7,2,'#6a3921');
  for(const d of [-1,1])northPixel(x+d*5,plate,1,2,'#ffe19a');
  if(!s.vent||!lift)return;
  const old=g.globalAlpha,count=G.calm?4:11;
  for(const d of [-1,1]){
    g.globalAlpha=old*r*.58;
    northPixel(x+(d<0?-10:6),y+1+rn(lift*.36),5,1,'#e0cba3');
    for(let i=0;i<count;i++){
      const u=(i/count+t*2.7+.61*d+1)%1;
      const a=rn(x+d*(8+u*(11+5*r))),b=rn(y+1+lift*.36-u*u*9+Math.sin(13*u+5*i)*u*3);
      const k=1+Math.floor(u*2.8);
      g.globalAlpha=old*r*(1-u)*.55;
      northPixel(a-k,b-k,2*k+1,k+1,i%3?'#dac9ae':'#9badaf');
      if(u>.3)northPixel(a-1,b-k-1,k,1,'#dbc5a2');
    }
  }
  g.globalAlpha=old;
}
function pitDrive(q,s,dt){
  const {B,rail,gaps}=LOWER_PIT,dir=q.turn,goal=RAIL_STOPS[q.to],dx=Math.abs(goal-q.x);
  const old=q.x,r=rail.at,grade=(r(old+13)-r(old-13))/26;
  const speed=Math.min(219,51+Math.sqrt(100*dx*2))-dir*grade*100;
  q.v+=clamp(speed*dir-q.v,-216*dt,216*dt);q.x+=q.v*dt;
  q.ph+=q.v*dt/6;q.look=lerp(q.look,dir,1-Math.exp(-4*dt));
  if(dir*(goal-q.x)<=0){
    q.x=goal;q.h=B;q.v=0;q.t=0;q.dv=-37;q.s='out';q.end=q.to;q.air=false;q.a=0;
    pitRollIn(s);snd('slam',q.x,.66);snd('jump',q.x,.8);shake(1.5);P.x=q.x;P.y=-B-CARTFLOOR;
    P.hits=null;G.tip=null;return;
  }
  const gap=gaps.find(([a,z])=>q.x>a+3&&q.x<z-3),h=r(q.x);
  if(I.take('jump')&&!q.air){
    q.air=true;q.vy=246;q.fall=null;snd('jump');snd('tapIron',q.x);FX.sparks(q.x,-h,-dir,6);G.tip=null;
  }
  if(!q.air&&gap){q.air=true;q.vy=0;q.fall=gap;}
  if(q.air){
    q.vy-=791*dt;q.h+=dt*q.vy;
    if(gap&&q.h<h-1&&q.vy<0)q.fall=gap;
    if(q.fall&&q.vy<0){
      const [a,z]=q.fall,from=dir>0?a:z,to=dir>0?z:a;
      // Пока заднее колесо на шпале, кузов держится на нём. За зазором
      // передняя ось цепляется за обломок до того, как туда дойдёт центр.
      const left=(to-q.x)*dir,over=(q.x-from)*dir;
      if(left<=23&&q.h<h-3){
        pitTruckHit(q,a,12);
        FX.sparks(to-dir*6,-h+4,-dir,10);
        q.fall=null;q.vy=161;q.h=Math.max(q.h,h-clamp((left-12)*.5,0,4));
      }else q.h=Math.max(q.h,h-clamp((over-12)*.5,0,5));
    }
    if(!gap&&q.vy<0&&q.h<=h){
      q.h=h;q.dv=-Math.abs(q.vy)*.36;q.air=false;q.fall=null;snd('land');snd('tapIron',q.x);
      for(const d of [1,-1])FX.sparks(q.x+d*12,-h,-dir,6);
      shake(1.35);
    }
  }else q.h=h;
  if(I.take('block')||I.take('roll')||I.take('drop')){q.duckT=0;G.tip=null;}
  const low=q.duckT<.5||I.down.roll||I.down.block||I.down.drop;
  q.duck=clamp(q.duck+dt*(low?7:-6),0,1);
  if((I.take('light')||I.take('heavy'))&&q.cutT>.34){q.cutT=0;snd('swing');G.tip=null;}
  for(const k of ['use','heal','item','arm'])I.take(k);
  let nearest=Infinity,note=null;
  for(const a of s.snags){
    if(a.off)continue;
    const dx=(a.x-q.x)*dir;
    if(dx>0&&dx<nearest){nearest=dx;note=[a.x,a.k];}
    if(a.k==='bar'&&Math.abs(dx)<27&&q.duck<.63&&q.h-a.h>-11&&q.h-a.h<82&&!q.seen.has(a.x)){
      pitTruckHit(q,a.x,9);a.v=dir*3.1;
    }else if(a.k==='sack'&&dx>-13&&dx<50&&q.cutT>=.073&&q.cutT<.29&&Math.abs(a.h-q.h)<29){
      pitRailBag(s,a);
    }
  }
  for(const [x,z] of gaps){
    const d=((dir>0?x:z)-q.x)*dir;
    if(d>0&&d<nearest){nearest=d;note=[x,'gap'];}
  }
  if(nearest<182&&note&&q.prev!==note[0]){pitRailTip(q,note);q.prev=note[0];}
  if(Math.floor(q.x/39)!==Math.floor(old/39)&&!q.air){
    snd('tapIron',q.x,.33);snd('cart',q.x,.24);q.dv-=8;
    if(q.x>1338&&q.x<1801){
      snd('gem'+[0,2,3,5,3,2,1,0,3,4,6,7][q.note++%12],q.x,.46);
    }
  }
  if(!q.air&&Math.abs(q.v)>140&&Math.random()<dt*9)FX.sparks(q.x-dir*12,-q.h,-dir,2);
  q.dv+=(-q.dip*417-q.dv*19)*dt;q.dip=clamp(q.dip+q.dv*dt,-5,4);
  q.a=lerp(q.a,q.air?clamp(q.vy/900,-.24,.24)*dir:Math.atan(grade),1-Math.exp(-16*dt));
  const up=CARTFLOOR+q.dip*.5;
  P.x=q.x-Math.sin(q.a)*up;P.y=-(pitCartBase(q)+Math.cos(q.a)*up);P.face=dir;
}
function pitRide(dt){
  const s=northR(),q=s.cart,{B}=LOWER_PIT;
  q.t+=dt;q.duckT+=dt;q.cutT+=dt;q.head=Math.max(0,q.head-dt);P.inv=9;
  P.air=false;P.vx=P.vy=0;P.st=Math.min(maxSt(),P.st+dt*35);
  if(q.s==='in'){
    const u=clamp(q.t/.44,0,1);
    P.x=lerp(q.start,q.x,smooth(u));P.y=-B-CARTFLOOR*smooth(u)-Math.sin(u*Math.PI)*25;
    if(u>=1){q.s='go';q.t=0;q.dv=-67;q.prev=0;snd('clang',q.x);}
  }else if(q.s==='go')pitDrive(q,s,dt);
  else if(q.s==='out'){
    const u=clamp(q.t/.45,0,1);
    q.look=1-u;
    P.x=q.x+36*q.turn*smooth(u);P.y=-B-CARTFLOOR*(1-smooth(u))-Math.sin(u*Math.PI)*22;
    if(u>=1){
      q.s='rest';q.a=q.dip=q.dv=0;
      P.inv=.56;P.safe=P.x;P.y=P.safeY=-B;P.sprint=false;
      pSet('move');snd('land');
      G.taken.railEnd=q.end;G.taken.railRide=1;
      if(!q.mistakes&&!G.taken.fineRail){
        G.taken.fineRail=1;G.taken.ironOre=northOre()+1;
        northTell('Колёса не сбились с ритма. На дне звенит уцелевший самородок.',5);snd('win');
      }
      if(northPin()?.id==='mine2'&&northPin().x===2526)G.taken.routeMark=null;
      saveGame();
    }
  }
}
function pitTrainStep(s,dt){
  const q=s.cart,t=G.taken;
  for(const a of s.snags){
    a.v+=(-a.tw*29-a.v*2.15)*dt;a.tw+=a.v*dt;
  }
  if(t.rayWound)s.railTick+=dt;
  s.vent=Math.max(0,s.vent-dt);
  if(q.s==='summon'){
    q.t+=dt;const u=clamp(q.t/5.1,0,1),old=q.x,r=LOWER_PIT.rail.at;
    q.x=lerp(q.start,RAIL_STOPS[q.to],smooth(u));
    q.h=r(q.x);q.ph+=(q.x-old)/6;q.a=Math.atan((r(q.x+13)-r(q.x-13))/26);
    for(const [a,z] of LOWER_PIT.gaps)if(q.x>a-25&&q.x<z+25)q.h+=Math.sin(Math.PI*(q.x-a+25)/(z-a+50))*21;
    if(u>=1){q.s='rest';q.end=q.to;pitRollIn(s);snd('thunk',q.x);t.railEnd=q.end;saveGame();}
  }
}
Object.assign(LANDS.mine2,{
  ride:pitRide,ridePose:()=>ridePose(northR().cart),
  entered(r){
    if(P.state==='ride'&&r===LOWER_PIT.rooms[6])G.taken['r.'+r.id]=1;
  },
  eyeX(tx){
    const q=northR()?.cart;
    return P.state==='ride'&&q?q.x+q.turn*V.w*.24*Math.abs(q.look):tx;
  }
});

function pitDrawCart(q,SX,SY,w,front){
  const x=SX(q.x),body=pitCartBase(q)+q.dip*.4,y=SY(-body);
  if(x<-63||x>w+63||y<-48||y>V.h+77)return;
  g.save();g.translate(x,y);g.rotate(-q.a);
  if(!front)g.drawImage(cartArt(0),-32,-47);
  else{
    g.drawImage(cartArt(1),-32,-47);
    northLine(18,-33,28,-33,'#281911',3);northLine(18,-33,28,-33,'#b28247');
    northLine(28,-33,28,-29,'#c59654');northLine(18,-26,25,-32,'#684e32',2);
    pitOilLamp(28,-29,2.1);
  }
  g.restore();
  // Рессоры подбрасывают кузов. Колёса идут по рельсу до самого прыжка.
  if(front){
    const c=Math.cos(q.a),sn=Math.sin(q.a),r=LOWER_PIT.rail.at;
    addLight(q.x+28*c-22*sn,-body-28*sn-22*c,77,MINE.lamp,.94+Math.sin(G.ft*8)*.04,.29);
    const rolling=!q.air&&q.h===r(q.x);
    for(const d of PIT_AXLES){
      const dx=c*d-6*sn,v=rolling?SY(-r(q.x+dx))-6:y-d*sn-6*c;
      g.save();g.translate(x+dx,v);g.rotate(q.ph-q.a);
      g.drawImage(cartWheelArt(),-7.5,-7.5);g.restore();
    }
  }
}
// Предупреждение вырублено между обвязками низкой балки. Светлый
// клин указывает вниз так же, как знак на подходе к препятствию.
const pitLowBeam=()=>forged('pit-low-beam',()=>{
  const b=new Buf(73,17);
  crossbar(b,2,71,3,11,501,4,{cut:2});
  for(const u of [13,59]){
    b.rect(u-3,2,7,12,TIMB[1]);
    for(const d of [-2,0,2]){
      b.rect(u+d,2,2,12,STRAW[2]);b.rect(u+d,3,1,8,STRAW[4]);
    }
    b.rect(u-3,5,7,3,STRAW[1]);b.rect(u-3,5,7,1,STRAW[4]);
  }
  for(const x of [25,36,47]){
    const paint=hex(x===36?'#f7dea0':'#dc5434');
    for(let d=-5;d<=5;d++){
      const y=9-Math.abs(d);
      b.rect(x+d,y,1,4,TIMB[1]);b.rect(x+d,y,1,3,paint);
    }
  }
  return b.outline(EDGE).canvas();
});
function pitRailBack(s,X,Y,w,SX,SY){
  const {rail,B,D,gaps}=LOWER_PIT,q=s.cart;
  if(Y(-D)<-90||Y(-B)>V.h+241)return;
  const iron=s.railTick;
  if(onScreen(X(PIT_OUTLET.x),w,35))pitValve(s,X(PIT_OUTLET.x),Y(-B)-PIT_OUTLET.h);
  for(const a of s.snags){
    const x=SX(a.x),y=SY(-a.h),bag=a.k==='sack',len=bag?109:132;
    if(x<-76||x>w+76)continue;
    const angle=-a.tw+.026*Math.sin(G.ft*1.41+a.i*6),v=y-len,l=bag?46:83;
    const dx=rn(-l*Math.sin(angle)),dy=rn(l*Math.cos(angle));
    if(bag){
      g.save();g.translate(x,v);g.rotate(angle);
      northLine(0,6,0,a.off?19:34,'#af9064',2);
      if(!a.off)g.drawImage(snagArt('sack'),-15,26);
      g.restore();
    }else{
      const u=rn(x)+dx,t=rn(v)+dy;
      for(const d of [-23,23]){
        northLine(x+d-1,v+6,u+d-1,t-6,'#4e341f',3);
        northLine(x+d,v+6,u+d,t-6,'#b79469');
      }
      g.drawImage(pitLowBeam(),u-36,t-8);
    }
    if(!a.off)addLight(a.x+dx,-a.h-len+dy,60,'#ffb96a',.6,.15);
  }
  if(P.state==='ride'){
    for(const [a,z] of gaps){
      const x=q.turn>0?a-77:z+77;
      if(onScreen(SX(x),w,39))g.drawImage(arrowBoard('up'),SX(x)-15,SY(-rail.at(x))-74);
    }
    for(const a of s.snags)if(a.k==='bar'){
      const x=a.x-q.turn*94;
      if(onScreen(SX(x),w,39))g.drawImage(arrowBoard('dn'),SX(x)-15,SY(-rail.at(x))-74);
    }
  }
  for(const a of [322,2526]){
    const x=X(a),y=Y(-B);
    if(!onScreen(x,w,92))continue;
    // Шаг зубьев общий. Против каждого зубца первого колеса — впадина второго.
    const u=a===322?275:2570,d=Math.sign(a-u),turn=iron*.88;
    whirl(cogWheel(17,14),X(u),y-66,turn);
    whirl(cogWheel(7,6,1),X(u)+d*27,y-66,(Math.PI-turn*14)/6);
    for(const [v,r] of [[X(u),3],[X(u)+d*27,2]]){
      northPixel(v-r,y-66-r,r*2+1,r*2+1,'#40352d');
      northPixel(v-r+1,y-66-r+1,r+1,r,'#c89a64');
    }
    if(G.taken.rayWound)addLight(u,-B-66,47,'#ffa961',.62,.26);
    if(q.s==='rest'&&q.x!==a&&G.taken.rayWound){
      const u=rn(1.7*Math.sin(G.ft*2));
      for(const d of [-1,1])northLine(x+d*5,y-(a===322?98:101),x+d*5+u,y-69,'#ac8c63');
      northPixel(x-6+u,y-70,13,9,'#b3773e');northPixel(x-5+u,y-70,3,7,'#fbd08c');
      northPixel(x-7+u,y-62,15,2,'#dea352');northPixel(x-1+u,y-60,4,3,'#ffe4a0');
    }
  }
  pitDrawCart(q,SX,SY,w,false);
  if(P.state!=='ride')pitDrawCart(q,SX,SY,w,true);
}
function pitRailFront(s,X,Y,w,SX,SY){if(P.state==='ride')pitDrawCart(s.cart,SX,SY,w,true);}
