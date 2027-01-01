'use strict';
/* Под мостками Двора углей. Те же полы и стены, что в Усыпальнице.
   Задвижки на коротком пути можно отпереть только с нижнего яруса. */
const UNDER = (()=>{
  const LEN=1704,U=706,H=831,A=430,B=220,C=10,ranveig=1503;
  const salt={id:'cellar-salt',x0:310,x1:328,h0:B,h1:B+80},saltX=(salt.x0+salt.x1)/2;
  const rooms=[],cuts=[],torches=[],shields=[
    {x:425,c:PAINT.red,key:'уголь',rank:2},
    {x:557,c:PAINT.ochre,key:'мёд',rank:1},
    {x:689,c:PAINT.blue,key:'море',rank:3}
  ];
  const add=(id,name,x0,x1,bot,h,air)=>{
    const top=bot+h;
    id='court-'+id;
    const r={id,name,x0,x1,bot,top,lo:()=>bot,hi:()=>top,air,
      open:(x0>40?'l':'')+(x1<1668?'r':'')};
    rooms.push(r);
    if(x1<1668)cuts.push([x1,x1+22,bot,bot+82]);
    return r;
  };
  const tint=(a,b,d)=>({x:0,mul:hex(a),low:hex(a),sun:hex(b),dark:d,rain:0}),
    umber=tint('#bfb199','#130c07',.76),blue=tint('#8fabb0','#050d11',.85),
    frost=tint('#91a0b0','#070b12',.88),warm=tint('#c6bc9d','#150f05',.68);
  add('quay','ПОД ПРИСТАНЬЮ',36,487,A,141,umber);
  add('nets','СУШИЛЬНЯ',509,1110,A,164,umber);
  add('crane','ЛЕБЁДКА',1132,1668,A,184,blue);
  add('salt','СОЛЯНЫЕ ЯМЫ',36,526,B,148,frost);
  add('oars','СВОД ГРЕБЦОВ',548,1070,B,149,blue);
  add('mill','ВОДЯНОЙ ХОД',1092,1668,B,161,blue);
  add('wake','ПЕРВЫЙ ДОЗОР',36,337,C,148,umber);
  add('echo','ЗАЛ ТРЁХ ЩИТОВ',359,845,C,176,frost);
  add('watch','СТАРЫЙ КЛЮЧНИК',867,1300,C,174,umber);
  add('wax','СВЕЧНАЯ',1322,1668,C,139,warm);
  const stairs=[
    {x:1396,h1:A,h0:B,k:'wood',id:'court-quay-hatch'},
    {x:178,h1:B,h0:C,k:'chain',id:'court-wake-chain'},
    {x:987,h1:A,h0:B,k:'wood',id:'court-top-bolt',locked:true},
    {x:939,h1:B,h0:C,k:'wood',id:'court-low-bolt',locked:true}
  ];
  for(const l of stairs)cuts.push([l.x-13,l.x+13,rooms.find(r=>l.x>=r.x0&&l.x<=r.x1&&r.bot===l.h0).top,l.h1]);
  const tor=(x,h)=>{torches.push([x,h]);};
  const tables={
    HPTS:[[0,0],[LEN,0]],ROOMS:rooms,AIR:[umber,{...umber,x:LEN}],
    WALLS:[{id:'gate-of-echo',x0:1308,x1:1315,h0:C,h1:C+85},salt],
    LADDERS:stairs,
    LEDGES:[slab('court-quay',36,1668,A),slab('court-salt',36,1668,B),slab('court-echo',36,1668,C)],
    CHESTS:[{x:1600,h:A,id:'court-net',loot:'cake',n:3},{x:73,h:B,id:'court-salt-box',loot:'amber',n:3},
      {x:1588,h:C,id:'court-gold',loot:'cape:sail'}],FINDS:[],SECRETS:[],
    RATS:[[245,A],[467,A],[1276,A],[1148,B],[522,B],[236,C],[1080,C]],
    MISTS:[[1060,1610,B+9,23,.4,6,69],[46,413,B+2,29,.28,5,71],[390,905,C+7,27,.23,-7,51]],
    PLACES:[]
  };
  let n=450;
  function put(h,k,x,o){tables.PLACES.push([k,x,{on:h,seed:n++,...o}]);}
  for(const [h,row] of [
    [A,'sack:157,261,687,1456 barrel:184,436,717,1484 crate:405,864,893,1165 jar:304,1135,1650 roadFence:559,603 blade:756 web:947 lamp:651,1259'],
    [B,'urn:132,386,590,810,1495 keg:261,776,1321 barrel:450,1444,1550 head:703,899,1214 bones:490,675,864,1050 candela:415,732,1177'],
    [C,'candela:248,495,623,785,1214,1390,1543 bones:76,453,313,885,1090,1270 blade:50,1056,1121 jar:281,389,741,1026,1424,1626']]){
    for(const entry of row.split(' ')){
      const [k,nums]=entry.split(':');
      for(const x of nums.split(',').map(Number))put(h,k,x,k==='roadFence'?{at:x}:KIND[k].live?{lit:1}:null);
    }
  }
  put(A,'bigcrate',219,{tag:'courtStack',loot:7});put(A,'crate',219,{over:'courtStack',loot:11});
  // Высота завала и проёма одна. При ударе и верхний ряд даёт сколы.
  KIND.saltSeal={...KIND.wall,h:salt.h1-salt.h0,art(b,x,y,seed){
    const r=TOMB.blue,t=y-this.h;
    ashlar(b,x-15,x+15,y,()=>t-6,seed,{r,lo:2,w:14,row:10,clip:(u,v)=>v>=t});
    for(const p of [[4,-this.h,1,-71,5,-63,-3,-53,0,-39,-2,-30,3,-23,-1,-14,2,-1],
      [-3,-53,-9,-56,-14,-65],[5,-63,12,-59,13,-55],[-2,-30,-9,-26,-13,-17],
      [3,-23,10,-19,12,-10],[-1,-14,-8,-8,-7,-1]]){
      b.path(p.map((v,i)=>i%2?y+v:x+v+1),r[6]);
      b.path(p.map((v,i)=>i%2?y+v:x+v),TOMB.deep);
    }
  }};
  put(B,'saltSeal',saltX,{once:'saltBreach'});
  // За лицевой кладкой виден второй ряд, пока стена не обрушена целиком.
  function saltCore(){
    return made('court-salt-core',()=>{
      const h=KIND.saltSeal.h,b=new Buf(30,h),r=TOMB.blue;
      ashlar(b,0,30,h,()=>-6,602,{r,lo:1,w:19,row:13});
      for(const [x,y] of [[4,15],[24,28],[11,39],[17,61],[7,73]]){
        b.path([x-3,y+1,x,y-2,x+4,y],r[3]);b.set(x,y-2,r[5]);
      }
      return b.canvas();
    });
  }
  // Полотно задвижки уходит за притолоку целиком, со всеми поперечинами.
  // В среднем поясе выдавлены три гнезда под круглые умбоны щитов.
  function gate(){
    return made('court-gate',()=>{
      const b=new Buf(22,80),m=HUE.iron,r=HUE.wood;
      for(const x of [3,11,19]){
        b.rect(x-2,0,5,80,m[0]);b.rect(x-1,0,3,80,m[3]);b.rect(x+1,0,1,80,m[5]);
      }
      for(const y of [10,76]){
        b.rect(0,y-3,22,6,r[1]);b.rect(0,y-2,22,3,r[3]);b.rect(0,y-2,22,1,r[6]);
        for(const x of [3,11,19]){b.rect(x-1,y-1,3,3,m[1]);b.set(x,y-1,m[5]);}
      }
      b.rect(0,43,22,10,r[1]);b.rect(0,44,22,7,r[4]);b.rect(0,44,22,1,r[6]);
      for(const x of [3,11,19]){
        b.ellipse(x,48,3,3,PAINT.ochre[2]);b.ellipse(x,48,2,2,m[0]);
        b.rect(x-1,49,2,1,m[3]);
      }
      return b.canvas();
    });
  }
  /* Три пролёта в портовой кладке. Рисунок, тень и коллизии используют
     одну маску, поэтому на срезе не видны соседние залы и щели. */
  function cut(){
    const rock=new Uint8Array(LEN*H),own=new Uint8Array(LEN*H);
    rock.fill(1);
    function open(x0,x1,h0,h1){
      for(let y=U-h1;y<U-h0;y++)rock.fill(0,y*LEN+x0,y*LEN+x1);
    }
    for(const r of rooms)open(r.x0,r.x1,r.bot,r.top);
    for(const [a,b,y,z] of cuts)open(a,b,y,z);
    return {rock,own,H};
  }
  function pin(b,x,y){
    const m=HUE.iron;
    b.rect(x-2,y-2,5,5,m[1]);b.rect(x-1,y-1,3,3,m[3]);b.set(x+1,y-1,m[5]);
  }
  function rope(b,x,y,w,k){
    const R=rng(k),a=HUE.wood;
    for(let i=0;i<5;i++){
      const radius=R.int(6,9),u=x+R.int(-1,1);
      const points=[];
      for(let j=0;j<=32;j++)points.push(u+rn(Math.cos(j*TAU/32)*(9+i*1.35)),y+12+rn(Math.sin(j*TAU/32)*(w+radius+i*1.5)));
      b.path(points,a[1],3);b.path(points,a[4+i%2]);
    }
    // Короткий конец проходит через бухту и прибран обмоткой.
    const d=k%3===0?-1:1;
    const tail=[x,y-w+4,x+d*4,y+1,x+d*3,y+22,x+d*7,y+w+17];
    b.path(tail,a[1],3);b.path(tail,a[5]);
    for(const e of [-1,1])for(let i=0;i<4;i++){
      const u=x+e*12,v=y+6+i*2;
      b.line(u-5,v+2,u+5,v,a[1],2);b.line(u-5,v+1,u+5,v-1,a[5]);
    }
    b.rect(x-4,y-w-4,9,7,a[2]);b.rect(x-3,y-w-5,6,6,a[5]);
    pin(b,x,y-w-3);
  }
  // Чётный ряд узлов находится под поплавками, нечётный — между ними.
  // Каждая нить доходит до следующего узла, грузики висят на последнем ряду.
  function net(b,x0,x1,y,h,seed){
    const w=HUE.wood,n=rn((x1-x0)/11),rows=2*rn(h/14);
    const top=x=>y+6+rn(Math.sin((x-x0)/(x1-x0)*Math.PI)*10);
    const knot=(i,j)=>{
      const x=rn(lerp(x0,x1,i/n)),sag=5*vnoise(x/23,1,seed);
      return [x,top(x)+rn(j*(h+sag)/rows)];
    };
    for(let j=0;j<=rows;j++)for(let i=(j%2)/2;i<=n;i++){
      const [x,v]=knot(i,j);
      if(j===rows){
        if(i%3===0){b.ellipse(x,v+1,2,2,HUE.iron[2]);b.set(x,v,HUE.iron[4]);}
      }else for(const d of [-.5,.5]){
        if(i+d>=0&&i+d<=n)b.line(x,v,...knot(i+d,j+1),w[d>0?3:2]);
      }
    }
    for(let x=x0;x<=x1;x++)b.rect(x,top(x)-1,1,3,w[x%3===0?5:3]);
    for(let i=1;i<n;i+=4)b.ellipse(...knot(i,0),3,3,w[6]);
    for(const x of [x0,x1]){
      b.rect(x-1,y,3,7,w[2]);b.rect(x,y,1,7,w[5]);pin(b,x,y);
    }
  }
  // Окна под настилом. Подоконник выдаётся вперёд за кладку,
  // верхние концы подкосов входят в балку с обратной стороны.
  function dockWindow(b,x,z,top,y){
    const c=HUE.carve,s=y-31;
    for(let v=top;v<s;v++)b.d.fill(0,v*b.w+x,v*b.w+z);
    b.rect(x,top,7,s-top,c[1]);b.rect(x+5,top,2,s-top,c[2]);
    b.rect(z-3,top,3,s-top,c[1]);b.rect(x,top,z-x,5,c[0]);
    beltCourse(b,x-5,z+5,s,7,x);
    for(const a of [x+8,z-9]){
      b.poly([a-6,s+6,a+6,s+6,a+3,s+16,a-4,s+16],c[2]);
      b.rect(a-5,s+7,10,3,c[4]);b.rect(a+3,s+7,2,4,c[5]);
    }
  }
  function dockFrame(b,a,z,v,y,posts){
    const r=HUE.wood,m=HUE.iron,c=HUE.carve;
    for(const [x,side] of posts){
      stanchion(b,x,y-7,v,13,x,{r});
      for(const d of [-1,1]){
        if(side&&d!==side)continue;
        const u=x+d*40;
        brace(b,x+4*d,v+50,u,v+7,9,x+d,{r});
        pin(b,x+6*d,v+47);
      }
      // Стальной башмак на каменной подушке.
      b.rect(x-12,y-11,25,11,c[1]);b.rect(x-10,y-10,21,10,c[3]);
      b.rect(x-11,y-11,23,2,c[5]);b.rect(x+5,y-9,5,8,c[4]);
      for(const t of [v+13,y-22]){
        b.rect(x-8,t,17,10,m[0]);b.rect(x-7,t+1,15,7,m[2]);
        b.rect(x-7,t+1,15,1,m[4]);b.rect(x+3,t+2,3,6,m[3]);
        for(const d of [-4,4])pin(b,x+d,t+5);
      }
    }
    joist(b,a+5,z-5,v,13,a,{r});
    for(const [x,side] of posts){
      for(const d of [-1,1])if(!side||side===d)pin(b,x+d*40,v+7);
      b.rect(x-9,v-1,19,15,m[1]);b.rect(x-8,v,17,12,m[3]);
      b.rect(x+4,v,4,12,m[4]);b.rect(x-7,v,15,1,m[5]);
      for(const d of [-4,4])pin(b,x+d,v+6);
    }
  }
  // Неподвижный затвор у старого водяного колеса.
  function sluice(b,x,y){
    const m=HUE.iron,r=HUE.wood,v=y-66;
    for(const d of [-1,1]){
      const u=x+d*52;
      brace(b,u,v+43,x,v,9,x+d,{r,k:-1});
      stanchion(b,u,y-13,v-18,8,u,{r});
      pin(b,u,v+41);
    }
    joist(b,x-59,x+60,v-5,11,x,{r});
    for(const d of [-1,1])pin(b,x+d*52,v);
    for(let i=0;i<16;i++){
      const a=i*TAU/16,at=(l,w)=>[rn(x+Math.cos(a)*l-Math.sin(a)*w),rn(v+Math.sin(a)*l+Math.cos(a)*w)];
      b.poly([...at(37,-6),...at(48,-6),...at(49,4),...at(37,6)],r[2]);
      b.line(...at(48,-6),...at(49,4),r[5],2);
      b.line(...at(44,-5),...at(45,5),r[3],2);
    }
    bigWheel(b,x,v,39,911);
    for(let i=0;i<8;i++){
      const a=(i+.5)*TAU/8;
      pin(b,rn(x+35*Math.cos(a)),rn(v+35*Math.sin(a)));
    }
    b.ellipse(x,v,10,10,m[0]);b.ellipse(x,v-1,9,9,m[3]);
    b.ellipse(x,v,7,7,m[1]);b.ellipse(x+1,v,5,5,m[4]);pin(b,x+1,v);
  }
  function echoFrame(b,x,y,q){
    const m=HUE.iron,g=HUE.gold,c=HUE.carve;
    for(const d of [-1,1]){
      const u=x+30*d;
      b.rect(u-4,y-137,9,24,c[0]);b.rect(u-3,y-136,7,20,c[3]);
      b.rect(u+2,y-135,1,18,c[5]);
      b.rect(u-5,y-132,11,4,c[5]);b.rect(u-4,y-128,9,3,c[2]);
      pin(b,u,y-134);pin(b,u,y-118);
    }
    curtain(b,x,y-123,52,89,x);
    // Два ремня выходят из-под доски с насечками и сходятся за умбоном.
    for(const d of [-1,1]){
      const u=x+d*14;
      b.line(u,y-94,x,y-63,m[0],5);
      b.line(u,y-94,x,y-63,HUE.wood[4],3);
      b.line(u+1,y-94,x+1,y-63,HUE.wood[6]);
    }
    b.rect(x-19,y-109,39,22,m[0]);joist(b,x-18,x+19,y-108,20,x,{r:HUE.wood,k:-1});
    b.rect(x-12,y-106,25,17,HUE.wood[1]);
    for(const d of [-15,15]){
      b.rect(x+d-2,y-108,5,21,m[1]);b.rect(x+d-1,y-107,3,19,g[2]);
      for(const v of [y-104,y-91])pin(b,x+d,v);
    }
    wallShield(b,x,y-53,21,q.c,PAINT.black,x);
    for(let i=0;i<12;i++){
      const a=i*TAU/12,u=rn(x+19*Math.cos(a)),v=rn(y-53+19*Math.sin(a));
      b.ellipse(u,v,1.4,1.4,g[1]);b.set(u,v-1,g[4]);
    }
    for(let k=0;k<q.rank;k++)b.line(x-4+(k-(q.rank-1)*.5)*7,y-92,x+(k-(q.rank-1)*.5)*7,y-104,PAINT.bone[2],2);
  }
  function crane(b,y,t){
    const r=HUE.wood,m=HUE.iron,x=1227,axis=y-107,v=axis-35,block=y-73;
    joist(b,1195,1348,axis-4,9,81,{r});
    for(const u of [1195,1348])pin(b,u,axis);
    stanchion(b,x,v,t+18,9,30,{r});pin(b,x,t+20);
    for(const d of [-1,1])brace(b,x,v,x+d*17,t+24,5,x+d,{r});
    for(const u of [1195,1348]){
      const d=u===1195?1:-1;
      brace(b,u,axis+25,u+d*21,axis+4,7,u,{r});
      pin(b,u,axis+25);pin(b,u+d*21,axis+4);
    }
    // Верхняя ветвь с венца идёт поверх блока, нижние держат обойму крюка.
    b.rect(x,v-8,62,3,r[1]);b.rect(x,v-8,62,1,r[5]);
    bigWheel(b,1288,axis,42,414);
    wheelArt(b,x,v,7);
    for(const d of [-1,1]){
      const u=x+d*7;
      b.rect(u-1,v,2,block-v,r[2]);b.rect(u,v,1,block-v,r[5]);
    }
    pin(b,x,v);
    b.rect(x-10,block-3,21,8,m[1]);b.rect(x-9,block-2,19,5,r[4]);
    for(const d of [-7,7])pin(b,x+d,block);
    const hook=[x,block+3,x,block+8,x-4,block+12,x-2,block+16,x+3,block+16,x+5,block+12];
    b.path(hook,m[0],4);b.path(hook,m[3],2);b.set(x+5,block+11,m[5]);
  }
  function oars(b,y){
    const r=HUE.wood,m=HUE.iron;
    // Одна полка между пятами арки. Резная колонна слева остаётся свободной.
    const v=y-67;
    joist(b,742,828,v-5,10,63,{r});
    for(const x of [747,823])pin(b,x,v);
    for(const [x,h] of [[765,87],[783,92],[801,88]]){
      const a=x-6,t=y-h;
      b.line(a,y-49,x+5,t,r[0],5);
      b.line(a+1,y-49,x+6,t,r[4],3);
      b.line(a+3,y-49,x+8,t+1,r[6]);
      b.rect(x+3,t-1,8,4,r[2]);b.rect(x+4,t-1,6,1,r[6]);
      b.poly([a-8,y-29,a-5,y-44,a,y-51,a+5,y-51,a+5,y-42,a+2,y-28],r[1]);
      b.poly([a-7,y-30,a-4,y-44,a+1,y-50,a+4,y-49,a+3,y-42,a,y-29],r[4]);
      b.line(a-6,y-31,a+1,y-48,r[3]);b.line(a-2,y-30,a+2,y-49,r[6]);
      // Скоба лежит поперёк древка, оба конца забиты в полку.
      b.rect(x-5,v-2,12,5,m[1]);b.rect(x-4,v-1,10,2,m[3]);
      b.set(x-4,v-1,m[5]);b.set(x+5,v-1,m[5]);
    }
  }
  function saltDoor(b,y,t){
    const r=HUE.carve,v=U-salt.h1;
    blocks(b,293,345,v-7,t,615,{lo:3});
    for(const x of [298,340]){
      facedWall(b,x-5,x+5,y,v,x,{lo:2,h:17});
      b.rect(x-5,v,1,y-v,r[0]);b.rect(x+4,v,1,y-v,r[5]);
      beltCourse(b,x-7,x+7,v,6,x);
      beltCourse(b,x-6,x+6,v+6,3,x+1);
      beltCourse(b,x-7,x+7,y-10,8,x+2);
    }
    beltCourse(b,291,347,v-10,8,601);
    for(const x of [298,340])rune9(b,x-2,v-8,x%9,r[1]);
  }
  // Ткань на петлях над кромкой паруса. Железные проушины держат шест.
  function curtain(b,x,y,w,h,seed){
    const a=rn(x-w/2),n=rn(w/13);
    tapestry(b,x,y,w,h,seed);
    for(const u of [a-6,a+w+5])pin(b,u,y-3);
    for(let i=0;i<n;i++){
      const u=a+rn((i+.5)*w/n);
      b.rect(u-2,y-5,4,8,PAINT.red[0]);b.rect(u-1,y-5,2,8,PAINT.red[2]);
      b.rect(u-1,y-5,2,1,PAINT.ochre[2]);
    }
  }
  // Под рельефом ладьи оставлен тёмный шов, а борта высветлены от огня.
  function tablet(b,x,y){
    const c=HUE.carve;
    b.rect(x-37,y-24,75,53,c[0]);b.rect(x-36,y-23,73,49,c[3]);
    b.rect(x-32,y-20,65,41,c[2]);b.rect(x-32,y-20,65,2,c[1]);
    b.rect(x-32,y+20,65,1,c[4]);
    for(const d of [-1,1]){
      const u=x+d*35;
      b.rect(u-1,y-22,2,47,c[5]);
      for(const v of [-18,19])pin(b,u,y+v);
    }
    beltCourse(b,x-39,x+40,y-28,6,x);
    beltCourse(b,x-39,x+40,y+22,5,x);
    shipSignBig(b,x,y);
  }
  // Налёт соли спускается с притолоки. Оставляем видимыми зарубки на камне.
  function saltBerth(b,x,y,w){
    const r=TOMB.blue,R=rng(5+x);
    berth(b,x,y,w,64,x);
    for(let i=0;i<8;i++){
      const u=x+R.int(-22,22),v=R.int(5,17);
      b.poly([u-3,y-60,u,y-60+v,u+3,y-60],r[3]);
      b.line(u+2,y-60,u,y-61+v,r[5]);
      b.rect(u+1,y-60,1,3,r[6]);
    }
    for(let i=0;i<12;i++){
      const u=x+R.int(-21,21),v=y-R.int(4,17);
      b.poly([u-5,y,u-3,v+4,u+1,v,u+4,v+2,u+6,y],r[3]);
      b.poly([u+1,v,u+4,v+2,u+6,y,u+3,y],r[5]);b.line(u-3,v+4,u+1,v,r[6]);
    }
  }
  function roomPaint(b,r){
    const y=U-r.bot,a=r.x0,z=r.x1,t=U-r.top,R=rng(a+r.bot),wood=HUE.wood;
    const warm=r.bot===A,accent=r.bot===C?TOMB.stone:warm?TOMB.warm:TOMB.blue;
    inTone(accent,()=>{
      blocks(b,a-4,z+4,y,t-3,a+371,{k:-1});
      slabs(b,a-4,z+4,y,14,a+17);
      beltCourse(b,a+8,z-8,y-102,7,a);
      for(const x of [a+10,z-10]){
        stonePier(b,x,y,t,20,x);rootsUp(b,x+R.int(-3,4),t,33,x+81);
      }
      for(let x=a+52;x<z-14;x+=R.int(45,133))rootsUp(b,x,t-3,R.int(14,48),x+1);
      if(r.id==='court-quay'){
        pitPortal(b,82,y);
        dockWindow(b,151,304,t+20,y);
        dockFrame(b,a,z,t+14,y,[[139,-1],[361,1],[458,-1]]);
        net(b,151,298,t+20,42,40);rope(b,327,t+38,15,62);
        tor(147,A+59);tor(466,A+65);
      }else if(r.id==='court-nets'){
        dockWindow(b,580,759,t+20,y);dockWindow(b,923,1061,t+20,y);
        dockFrame(b,a,z,t+9,y,[[569,0],[771,-1],[911,1],[1074,-1]]);
        net(b,582,719,t+15,73,824);net(b,924,1021,t+15,43,111);
        joist(b,771,911,y-128,8,710,{r:wood});
        for(const x of [771,911])pin(b,x,y-124);
        for(const [x,h] of [[804,15],[838,23],[872,18]])rope(b,x,y-121+h,h,x);
        tor(779,A+64);tor(1082,A+68);
      }else if(r.id==='court-crane'){
        dockWindow(b,1204,1340,t+20,y);
        openArch(b,1449,y,75,137,231);openArch(b,1591,y,86,114,232);
        dockFrame(b,a,z,t+15,y,[[1195,-1],[1348,1],[1510,0]]);
        crane(b,y,t);
        tor(1203,A+68);tor(1518,A+64);
      }else if(r.id==='court-mill'){
        openArch(b,1236,y,113,125,124);openArch(b,1476,y,123,128,157);
        for(const x of [1150,1350,1577])stonePier(b,x,y,t,24,x);
        sluice(b,1236,y);
        tor(1168,B+76);tor(1595,B+70);
      }else if(r.id==='court-oars'){
        for(const x of [629,785,1022]){openArch(b,x,y,66,100,x);stonePier(b,x-57,y,t,17,x+39);}
        oars(b,y);
        tor(683,B+67);tor(875,B+74);
      }else if(r.id==='court-salt'){
        for(const x of [105,388,470])saltBerth(b,x,y-31,x===105?61:55);
        saltDoor(b,y,t);
        const rock=ramp('#243240 #394955 #597080 #729092 #a4b8af #d6dac5');
        for(const x of [68,217,243,285,354,436,459,504])boulderOf(b,x,y+2,R.int(21,51),R.int(10,27),x,{r:rock});
        for(const d of [-1,1]){
          b.rect(d<0?161:186,y-3,10,3,HUE.iron[1]);b.rect(d<0?161:186,y-3,10,1,HUE.iron[4]);
          pin(b,178+d*17,y-3);
        }
        tor(144,B+69);tor(424,B+79);
      }else if(r.id==='court-wake'){
        openArch(b,163,y,78,112,83);
        tablet(b,255,y-81);tor(86,C+56);tor(290,C+60);
      }else if(r.id==='court-echo'){
        for(const q of shields)echoFrame(b,q.x,y,q);
        for(const x of [361,491,623,755,836])stonePier(b,x,y,t,15,x+5);
        tor(376,C+57);tor(812,C+65);
      }else if(r.id==='court-watch'){
        for(const x of [923,1037,1151,1265])openArch(b,x,y,67,118,x);
        tablet(b,1094,y-146);tor(983,C+72);tor(1208,C+78);
      }else{
        curtain(b,1488,y-119,95,102,774);
        for(const [x,n] of [[1361,5],[1457,7],[1524,3],[1649,3]])belowWax(b,x,y,n);
        hoard(b,1568,y,30,16,889);hoard(b,1605,y,18,11,890);
        tor(1361,C+73);tor(1637,C+59);
      }
      duskUp(b,a,z,()=>y,y-t-32,y-t,warm?.64:.84);
    });
  }
  // Кладка залива, прибой и фонари остаются позади свай настила.
  function bay(j){
    const c=new Buf(1250,180),r=TOMB.air,R=rng(881+j),water=126;
    for(let i=0;i<=12;i++){
      const x=i*112-j*37;
      c.rect(x,0,18,water+5,r[1]);c.rect(x+15,0,3,water+5,r[2]);
      for(const d of [-1,1]){
        c.path([x+9,78,x+d*16,51,x+d*39,24,x+d*63,19],r[1],14);
        c.path([x+9,82,x+d*19,54,x+d*41,28,x+d*63,22],r[2],2);
      }
      for(const v of [60,115,126]){
        c.rect(x-3,v,24,6,r[1]);c.rect(x-2,v,22,1,r[3]);
      }
      for(let k=0;k<15;k++)c.rect(x+R.int(-5,5),131+k*3,R.int(10,22),2,r[2]);
      for(let k=0;k<29;k++)c.rect(x+R.int(1,111),R.int(water,167),R.int(4,23),1,r[R.int(2,5)]);
      if((i+j)%2===0){
        const lamp=hex('#efb261');
        vaultDistance.glow(c,x+29,85,19,lamp,.28);
        c.rect(x+15,64,18,3,r[1]);c.line(x+17,74,x+26,65,r[1],2);
        c.rect(x+28,67,2,12,r[1]);
        c.rect(x+24,79,10,14,r[1]);c.rect(x+23,78,12,2,r[1]);
        c.rect(x+26,80,6,10,hex('#d2823f'));c.rect(x+27,82,3,7,hex('#ffd472'));
        c.rect(x+23,91,12,2,r[1]);
        for(let k=0;k<10;k++)c.rect(x+R.int(21,29),128+k*3,R.int(3,10),1,hex('#b08856'));
      }
    }
    return vaultDistance.inlet(j,c,water);
  }
  function depths(ex,eh,w,h,gy){
    const Y=y=>farY(gy+eh+y);
    g.fillStyle='#061017';g.fillRect(0,0,w,h);
    for(const [j,c] of W.bays.entries()){
      const y=Y(-[A,B,C][j]);
      if(y<-20||y>h+171)continue;
      const x=vaultDistance.show(c,ex,y-175);
      const T=G.ft;
      for(let i=j%2;i<=12;i+=2){
        const u=x+i*112-j*37+28;
        if(u< -12||u>w+12)continue;
        // На стекле и на воде играет один и тот же огонёк.
        const k=rn(Math.sin(T*8+i*5));
        g.fillStyle='#ffe2a0';g.fillRect(u,y-91-k,1,4+k);
        g.fillStyle='#dda560';g.fillRect(u-2+k,y-44,5+k,1);g.fillRect(u-4*k,y-39,4,1);
      }
      for(let i=0;i<10;i++){
        const u=(i*41+rn(T*3))%473;
        northPixel(u,y-54+rn(Math.sin(i+T)*2+i*3),i%4+3,1,i%3?'#32505a':'#577473');
      }
    }
  }
  async function build(step){
    const m=cut(),b=new Buf(LEN,H);torches.length=0;
    await step(.1);
    const f=cutaway(new Buf(LEN,H),m);
    await step(.32);
    for(const r of [...rooms].reverse())roomPaint(b,r);
    for(const [a,z,h,t] of cuts){
      const y=U-h;
      b.rect(a,U-t,z-a,t-h,hex('#10171f'));
      if(z-a===22){
        for(const x of [a,z-4])b.rect(x,U-t,4,t-h,hex('#192630'));
        b.rect(a,U-t,22,8,hex('#24303a'));
        b.rect(a,y-3,22,3,hex('#526060'));
        // Торец примыкает к обеим стенкам шахты, оставляя просвет свободным.
        const v=U-t;
        f.rect(a,v-11,z-a,11,TOMB.blue[1]);f.rect(a+1,v-10,z-a-2,8,TOMB.blue[3]);
        f.rect(a+1,v-10,z-a-2,1,TOMB.blue[5]);
        for(const x of [a+4,z-5])pin(f,x,v-6);
        for(const x of [a,z-4])for(let u=v+9;u<y-8;u+=13){
          b.rect(x,u,4,12,TOMB.blue[2]);b.rect(x,u,4,1,TOMB.blue[4]);
        }
        if(a===1300){
          const m=HUE.iron;
          for(const x of [a,z-2]){
            b.rect(x,U-t,2,t-h-2,m[1]);b.rect(x,U-t,1,t-h-2,m[3]);
          }
          b.rect(a,U-t,22,3,m[1]);b.rect(a,U-t,22,1,m[4]);
          for(const x of [a+2,z-3])b.set(x,U-t+1,m[5]);
          for(const x of [a+4,a+11,z-4]){
            f.ellipse(x,v-6,3,3,HUE.gold[3]);f.ellipse(x,v-6,2,2,m[0]);f.set(x,v-5,m[3]);
          }
        }
      }
    }
    for(const [x,h] of torches)belowSconce(b,x,U-h);
    await step(.68);
    const bays=[0,1,2].map(bay);
    const data={rock:m.rock,rockH:H,back:b.canvas(),front:f.canvas(),holes:holesOf(b,f),fog:mistArt(),bays,braziers:torches.slice()};
    for(const k of ['sky','skyDusk','far','near','hill','mid','dark','dark2'])data[k]=paper(2,2);
    await step(.93);return data;
  }
  // Отражённый свет воды падает сзади. По краям остаются тёплые пятна огня.
  const reflections=[[A,[223,666,989,1277,1450,1591]],[B,[310,629,785,1022,1236,1476]],[C,[163,923,1094,1265]]];
  function tideLight(X,Y,w){
    for(const [h,row] of reflections){
      const y=-h-72;
      if(Y(y)<-121||Y(y)>V.h+121)continue;
      for(const x of row)if(X(x)>-130&&X(x)<w+130)
        addLight(x,y,128,'#84cedc',.48+.034*Math.sin(1.7*G.ft+x),.14);
    }
  }
  return {tideLight,LEN,U,H,A,B,C,ranveig,saltX,saltCore,gate,stairs,shields,rooms,cuts,tables,build,depths};
})();

/* На нижнем этаже медь отзывается и на прямой удар, и на действие. */
function underSpawn(){
  const {A,B,C}=UNDER,T=G.taken;
  LAND.runtime={id:LAND.id,time:0,legendT:0,melody:0,beat:0,open:T.shieldSong?1:0};
  wallBy('gate-of-echo').off=!!T.shieldSong;
  wallBy('cellar-salt').off=!!T.saltBreach;
  for(const l of LADDERS){l.lid=0;l.shut=!!l.locked&&!T[l.id];}
  const out=[];
  for(const [x,on,kind,o] of [
    [512,A,'soldier',{sleep:true}],[828,A,'spear'],[1225,A,'soldier',{helm:true}],
    [1553,A,'bow'],[1262,B,'soldier'],[1118,B,'spear'],[635,B,'soldier',{sleep:true}],
    [546,B,'bow'],[357,B,'soldier'],[212,C,'soldier',{sleep:true}],[1175,C,'axe',{hpMax:189,poiseMax:42,heavyBody:true,souls:325,sight:135}]
  ]){
    const special=x===1175;if(special&&T.oldKeeper)continue;
    const f=sagaFoe(kind,x,{on,...o});
    if(special){
      f.title='Старый ключник';f.mini=true;
      f.shownBar=()=>f.aware&&!f.dead&&Math.abs(P.y-f.y)<60&&Math.abs(f.x-P.x)<267;
      const die=f.die.bind(f);
      f.die=(...a)=>{if(f.dead)return;die(...a);T.oldKeeper=1;T.ironOre=northOre()+1;
        northTell('На связке ключника остался один зубец. Пойдёт на закалку.');saveGame();};
    }
    out.push(f);
  }
  return out;
}
function underBroke(p){
  if(p.once!=='saltBreach')return;
  G.taken.saltBreach=1;wallBy('cellar-salt').off=true;refence();
  snd('rumble');FX.dust(p.x,15,12,30,p.y);
  northTell('Из щели потянуло холодом. За солью блестит цепь.');saveGame();
}
function underBell(i){
  const q=UNDER.shields[i],s=northR();
  if(s.beat>0)return;
  s.beat=.33; s.echo=i;
  FX.ring(q.x,-UNDER.C-53,32,'#f8cb7c',.41);snd('clang',q.x,.45);
  snd(['gem1','gem2','glint'][q.rank-1],q.x,.74);
  if(G.taken.shieldSong)return;
  if(s.melody===q.rank-1)s.melody++;else s.melody=q.rank===1?1:0;
  if(s.melody===3){
    s.open=.001;G.taken.shieldSong=1;snd('chain');snd('rumble');shake(3);
    northTell('В восточной стене загремел засов. Пахнет воском.',6);saveGame();
  }else if(!s.melody)northTell('Эхо оборвалось. Начни со щита, где одна насечка.');
  else northTell(s.melody===1?'Первый голос. Ищи две насечки.':'Два голоса. Остался третий.');
}
function underStrike(x0,x1,y1,w,o,y0,dir,seen){
  if(o.foe||o.soft||y1<-UNDER.C-78||y0>-UNDER.C-34)return 0;
  for(const [i,q] of UNDER.shields.entries()){
    if(q.x<x0-12||q.x>x1+12||seen?.has(q))continue;
    seen?.add(q);underBell(i);return 1;
  }
  return 0;
}
function underPrompt(){
  if(P.air||G.trans)return null;
  const {B,C,ranveig}=UNDER;
  for(const [i,q] of UNDER.shields.entries())if(northNear(q.x,C,23))
    return {s:'Ударить в щит',x:q.x,run:()=>underBell(i)};
  if(northNear(254,C))return {s:'Прочесть резьбу',x:254,run:()=>northTell('Мёд в чаше. Уголь в печи. Море за порогом. Три удара прогонят ночь.',8)};
  if(northNear(1287,C,24)&&!G.taken.shieldSong)return {s:'Осмотреть засов',x:1308,run:()=>northTell('На засове три круглые вмятины. Ударь в щиты в порядке насечек.',6)};
  if(!G.taken['house-ranveig']&&northNear(ranveig,C,40))return {s:'Свечница',x:ranveig,run:ranveigMeet};
  if(northNear(340,B,16)&&!G.taken.saltBreach)return {s:'Приложить ухо',x:340,run:()=>northTell('За трещиной стучит цепь. Камень крошится под рукой.')};
  return null;
}
function underStep(dt){
  const s=northR();if(!s)return;
  if(!G.taken['house-ranveig'])fireWax.step(dt);
  s.beat=Math.max(0,s.beat-dt);s.time+=dt;
  if(!G.trans&&!G.banner&&!G.tip&&!G.lesson&&!(V.touch&&G.cards.length))s.legendT-=dt;
  belowHatches(dt);updNears(dt);
  if(G.taken.shieldSong&&s.open<1){
    s.open=Math.min(1,s.open+dt*.72);
    if(s.open>.82&&!wallBy('gate-of-echo').off){wallBy('gate-of-echo').off=true;refence();snd('thunk',1308);}
  }
  if(Math.abs(P.x-319)<90&&Math.abs(P.y+220)<10&&!G.taken.saltBreach&&!s.leak&&!G.banner){
    s.leak=1;northTell('Соль осыпается. Слышишь цепь за стеной?');
  }
  if(P.x<765&&P.x>331&&Math.abs(P.y+10)<12&&!s.noticed&&!G.taken.shieldSong&&!G.banner){
    s.noticed=1;northTell('Над каждым щитом — насечки. Выбей мелодию по порядку.',5);
  }
}
function underDraw(X,Y,w,dt){
  const s=northR();if(!s)return;
  UNDER.tideLight(X,Y,w);
  belowStairs(X,Y,w);
  belowTorches(X,Y,w,W.braziers);
  const a=X(1311),v=Y(-UNDER.C);
  if(a>-30&&a<w+30&&s.open<1){
    const h=rn(80*(1-smooth(s.open)));
    if(h)g.drawImage(UNDER.gate(),0,80-h,22,h,a-11,v-80,22,h);
  }
  for(const [i,q] of UNDER.shields.entries()){
    const x=X(q.x),y=v-53;
    if(x<-40||x>w+40||y<0||y>V.h+37)continue;
    addLight(q.x,-108,81,'#efca87',.36,.1);
    const ok=G.taken.shieldSong||q.rank<=s.melody;
    if(ok||s.beat&&s.echo===i){
      ringAt(g,x,y,20,'#ebc584',.84,1);
      addLight(q.x,-63,50,ok?'#ffbf57':'#7cd6fa',.64,.15);
      for(let k=0;k<q.rank;k++)northLine(x-4+(k-(q.rank-1)*.5)*7,v-92,x+(k-(q.rank-1)*.5)*7,v-104,'#ffd989',2);
    }
  }
  const {ranveig,B,C,saltX}=UNDER;
  if(onScreen(X(saltX),w,80)){
    if(G.taken.saltBreach)addLight(saltX,-B-43,100,'#84badc',.52,.23);
    else g.drawImage(UNDER.saltCore(),X(saltX)-15,Y(-B)-KIND.saltSeal.h);
  }
  if(!G.taken['house-ranveig']&&Math.abs(P.y+C)<206&&onScreen(X(ranveig),w,90))refugeFolk('ranveig',ranveig,-C,P.x>ranveig?1:-1);
}
function underChart(){
  const m=CHLAND.undercroft.M,b=new Buf(m.w,m.h),
    X=x=>rn(chX(m,x)),Y=h=>rn(chY(m,h));
  for(const r of UNDER.rooms){
    if(!chSeen(r))continue;
    const x=X(r.x0),a=Y(r.top),w=X(r.x1)-x,y=Y(r.bot);
    b.rect(x-1,a-1,w+2,y-a+3,TUSH);b.rect(x,a,w,y-a,VEL[5]);
    for(let u=0;u<w;u++)for(let v=1;v<y-a-1;v++)
      b.set(x+u,a+v,VEL[5+rn(1.7*vnoise((u+x)/13,v/5,911))]);
    for(let u=x;u<x+w;u+=6)b.line(u,y+1,u-2,y+3,TUSH);
    if(r.open.includes('r')){b.rect(x+w-1,y-7,6,7,VEL[6]);b.rect(x+w,y,5,1,TUSH);}
    if(r.id==='court-crane')b.ellipse(X(1288),y-13,5,5,CHPAL.d);
    if(r.id==='court-echo')for(const q of UNDER.shields){b.ellipse(X(q.x),y-6,3,3,TUSH);b.ellipse(X(q.x),y-6,2,2,q.c[2]);}
    if(r.id==='court-wax'&&!G.taken['house-ranveig'])chAt(b,CHSIGN.roof,X(UNDER.ranveig),y);
  }
  for(const l of UNDER.stairs){
    if(!UNDER.rooms.some(r=>l.x>=r.x0&&l.x<=r.x1&&(r.bot===l.h0||r.bot===l.h1)&&chSeen(r)))continue;
    chLadder(b,X(l.x),Y(l.h1),Y(l.h0));
    if(l.locked&&!G.taken[l.id])chAt(b,CHSIGN.lock,X(l.x),Y(l.h1)+3);
  }
  if(!G.taken.shieldSong&&G.taken['r.court-watch'])chAt(b,CHSIGN.lock,X(1310),Y(10)+1);
  return b;
}
{
  const {A,B,C,LEN,U,H,rooms}=UNDER;
  HARSH.undercroft=[1.29,1.33,1.13,1.07];
  addLand({id:'undercroft',name:'Подклеть',title:'ПОДКЛЕТЬ',sub:'Под мостками Двора углей',
    music:'calm',indoor:true,north:true,hush:()=>.34,barred:()=>true,lo:45,hi:1658,
    fires:[{x:347,h:A,name:'Под пристанью'},{x:112,h:C,name:'Караулка'}],
    nums:{LEVEL_W:LEN,FOGX:LEN+3,WORLD_UP:U,FRONT_UP:U,FRONT_H:H,DEEP:true,surfaceAt:()=> 'stone'},
    things:{ARENA:{x0:36,x1:1668}},tables:UNDER.tables,cuts:UNDER.cuts,
    spawn:underSpawn,upd:underStep,build:UNDER.build,back:underDraw,fore:drawNears,depths:UNDER.depths,
    smite:underStrike,prompt:underPrompt,over:sagaHud,broke:underBroke,
    exits:[{x:82,h:A,r:21,s:'Наверх к причалу',north:true,to:'refuge',at:330,face:1,walk:30}]});
  CHLAND.undercroft={M:{w:256,h:110,x0:-166,top:718},len:LEN,seed:96,rooms,art:underChart,lists:UNDER.tables};
  Object.assign(NEARS,{'court-mill':[429,25,133],'court-crane':[545,20,145],'court-watch':[574,34,144]});
  Object.assign(NORTH_PINS,{undercroft:[81,292]});
  NORTH_GUIDE.undercroft='Ход под мостками. Крышки с засовом откинь снизу, чтобы быстро вернуться к очагу.';
  LANDS.refuge.exits.push({x:283,s:'Спуститься в Подклеть',north:true,hidden:true,to:'undercroft',at:82,up:A,face:1,walk:28,
    when:()=>!!G.taken.courtHatch});
}

