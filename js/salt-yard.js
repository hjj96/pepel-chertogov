'use strict';
/* Южная улица Хольма. Заборы и стропила соседних дворов погорели,
   но за большаками всё ещё играют. Одну стену разбираем при входе,
   три кровли солеварен герой может разобрать собственноручно. */
const SALT_R=ramp('#171210 #251c17 #35271f #4c3627 #694938 #885f41 #a98154 #d8b484');
const SALT_RIM=ramp('#251a16 #523421 #8d5d34 #c7944e #f5ce71 #ffebac');
const SALT_ROOMS=[
  {id:'salt-cups',land:'holm2',x0:475,x1:626,reveal:16,under:()=>88},
  {id:'salt-shed',land:'holm2',x0:1356,x1:1442,reveal:16,under:()=>80}
];
for(const room of SALT_ROOMS){
  room.face=()=>room.sheet;
  HOMES.push(room);
}
const SALT_VATS=[342,756,1105];
const SALT_WR=ramp('#120f13 #1e1719 #332225 #51302c #734737 #a7603f #df9658 #ffc585');
// Кладка, устье, дым и свет привязаны к одной трубе. Две печи
// за фасадами, третья — между башмаками стропил x=916 и x=950.
const SALT_OVENS=[
  {x:606,h:8,top:124,r:48,room:SALT_ROOMS[0],smoke:{H:115,r1:9,r0:2,lean:41,n:27,k:.65}},
  {x:1393,h:2,top:116,r:45,room:SALT_ROOMS[1],smoke:{H:127,r1:9,r0:3,n:22,k:.64,lean:54}},
  {x:933,h:8,top:47,r:39,smoke:{H:183,r1:14,lean:65,n:35,k:.65,c:SMOKEC.fire}}
];
const SALT_SMOKE=SALT_OVENS.map(q=>new Plume(q.x,q.top,q.smoke));
/* Коньки улицы солеваров. У каждого двора своя крыша, два опорных
   столба и две пары подкосов. Прогоревшие дыры проходят между брусьями. */
function saltTiles(b,a,z,y,d,seed,burn=0){
  const u=x=>clamp((x-a)/(z-a),0,1),X=x=>x;
  // Уцелевший край кровли приподнят. За ним излом обрешётки
  // опускается к самой балке на стороне, проеденной огнём.
  const eave=x=>{
    const f=u(x);
    return y+d+rn(!burn?3*Math.sin(f*Math.PI):burn===1?10*(f-1):
      burn===2?4*Math.sin(f*Math.PI)-6*f:3-13*Math.abs(2*f-1));
  };
  const q={x0:a,x1:z,top:()=>y,low:eave,seed,
    L0:k=>a-4*k,L1:k=>z+3*k,row:8,pw:7,step:15,
    cut:(i,x)=>burn&&hash2(i,3,seed)>.65?.74:1,
    burn:(x,j)=>{
      const p=burn===1?.71:burn===2?.24:.5;
      const k=1.28-Math.abs(u(x)-p)*(burn===3?2.45:3.64)+(j/d-.6)*.41;
      return clamp((burn?k:-.32)+vnoise(x/7,j/6,seed+7)*.78-.38,0,1.3);
    }};
  rafters(b,X,q);shingles(b,X,q);joist(b,a-2,z+2,y,4,seed,{k:burn?-1:0});
  for(const s of [-1,1]){
    const x=s>0?z:a;
    if(!burn||burn===1&&s<0||burn===2&&s>0)
      bargeboard(b,X,t=>x+s*t*4,y+1,eave(x)+3,seed+9);
  }
  for(const [f,h] of [[.07,.23],[.5,.67],[.82,.9]])
    ashOn(b,lerp(a,z,f),lerp(a,z,h),()=>y,seed+13,.61);
}
// Под щипцом слухового окна затенённые продухи и дубовая полка.
function saltLouvre(b,x,y,w,h,seed){
  const r=HOLM.char,t=y-h;
  b.poly([x-w,y,x,t,x+w,y],r[1]);
  for(let i=0;i<3;i++){
    const l=rn(w*(i+2)/6),v=y-11+i*4;
    joist(b,x-l,x+l+1,v,3,seed+i,{r,k:-1});
  }
  for(const d of [-1,1]){
    brace(b,x,t,x+d*w,y,6,seed+d,{r});
    brace(b,x,t-2,x+d*(w+1),y-2,3,seed+d,{r,k:1});
  }
  joist(b,x-w-1,x+w+2,y,4,seed,{r,k:-1});
  for(const u of [x-w+2,x+w-2])raftPin(b,u,y+1);
}
function saltHovel(b,x,y,seed,o){
  const l=ledge(o.id),a=x+l.x0-rn((l.x0+l.x1)/2),z=a+l.x1-l.x0,t=y-l.h+o.on;
  for(const p of [a+4,z-4]){
    stanchion(b,p,y,t+15,8,seed+p,{k:-1});
    joist(b,p-6,p+7,y-7,5,seed,{k:-1});
  }
  const d=o.slot===2?40:32;
  joist(b,a-3,z+3,t+d-3,5,seed+3,{k:-1});
  saltTiles(b,a,z,t,d,seed,o.slot);
  if(o.slot===1)saltLouvre(b,a+33,t+d-4,17,17,seed);
  if(o.slot===2){
    // У высокой крыши уцелело круглое окно. Его рама опирается на прогон.
    const u=z-36,v=t+24,r=HOLM.char;
    for(const [rad,k] of [[15,0],[13,5],[11,2],[9,0]])b.ellipse(u,v,rad,rad,r[k]);
    for(const d of [-1,1])brace(b,u-8,v-8*d,u+8,v+8*d,3,seed,{r,k:-1});
    joist(b,u-18,u+19,t+d-4,5,seed,{r});
  }
  if(o.slot===3){
    // Со средней части последней крыши сорвало щипец. Осталось
    // одно ребро и обломанный конец с остывшей полосой золы.
    for(const dir of [-1,1]){
      const u=x+dir*27;
      brace(b,u,t+d-2,u-dir*(dir<0?14:7),t+(dir<0?12:19),5,seed+dir,{r:HOLM.burnt});
    }
  }
  // С обугленного настила свешиваются плахи. Связываем их прогоном,
  // который обваливается вместе с верхней частью постройки.
  const v=t+d+1;
  joist(b,a-4,z+5,v,7,seed+7,{r:HOLM.burnt});
  for(const [u,dir] of [[a+4,1],[z-4,-1]]){
    shoreKnee(b,u,v+3,dir,24,HOLM.char,seed+u);
    for(let j=0;j<4;j++)b.rect(u-5,v+18+j*2,11,1,RAFT_NET[1+j%2]);
    // Пятка стойки и головка подкоса врезаны в обвязку.
    joist(b,u-6,u+7,y-12,7,seed,{k:-1});
    raftPin(b,u,y-9);raftPin(b,u+dir*22,v+4);
  }
}
KIND.saltRoof={w:140,h:115,deck:1,mat:'wood',hp:3,n:25,stump:10,g:'v',art:saltHovel};
KIND.saltTub={w:31,h:33,mat:'wood',hp:1,n:11,art(b,x,y,seed){
  barrelArt(b,x,y,27,30,seed,{});
  b.ellipse(x,y-30,11,3,HOLM.char[1]);
  b.ellipse(x,y-29,10.5,2.4,hex('#426171'));
  b.line(x-6,y-30,x+3,y-30,hex('#94bdc8'));
  b.line(x+3,y-29,x+8,y-29,hex('#d5e0d1'));
  for(const s of [-1,1])b.rect(x+s*14-1,y-25,3,4,HUE.iron[4]);
  for(let j=0;j<7;j++)b.set(x+4+(j>2?1:0),y-27+j,hex('#6b98a6'));
}};
function saltOven(b,U,{x,h,top}){
  const r=HOLM.ash,R=HUE.rock,y=U-h,t=U-top;
  for(let j=t;j<y;j++){
    const row=(j-t)/6|0,w=j<y-25?9:rn(9+Math.min(11,(j-y+25)*.86));
    for(let i=-w;i<=w;i++){
      const n=(i+62+(row&1)*6)%11;
      b.set(x+i,j,R[clamp((j-t)%6===5||!n?1:i< -w+3?2:i>w-3?5:3+(hash2((i+row*6)/11|0,row,x)>.55?1:0),1,6)]);
    }
  }
  b.rect(x-12,t,24,4,R[2]);b.rect(x-12,t+1,24,2,R[5]);b.rect(x-12,t,23,1,r[6]);
  // Семь клинчатых камней свода и прогретая кромка.
  for(let j=0;j<=14;j++)for(let i=-14;i<=14;i++){
    const d=Math.hypot(i,j),a=Math.atan2(j,i)*7/Math.PI;
    if(d>14.5)continue;
    const c=d<10.5?HOLM.burnt[0]:d<11.5?SALT_RIM[2]:d>13.8||a%1<.14?R[1]:R[4+(Math.floor(a)%2)];
    b.set(x+i,y-6-j,c);
  }
  b.rect(x-10,y-6,21,6,HOLM.burnt[0]);
  for(let i=-9;i<10;i++)for(let j=2;j<=3+hash2(i,1,9)*5;j++)
    b.set(x+i,y-j,HOLM.ember[hash2(i,j,109)>.66?4:2]);
  b.rect(x-11,y-2,23,2,R[1]);
  for(const d of [-7,0,7])b.rect(x+d-3,y-2,6,1,SALT_RIM[d?2:3]);
}
function saltFloat(b,x,y,w=37,h=30){
  const a=rn(x-w/2),z=a+w;
  // Узлы обеих нитей следуют за провисанием верхней верёвки.
  const sag=Math.min(7,rn(w/6)),at=x=>y+rn(sag*Math.sin((x-a)*Math.PI/w)),rows=rn(h/4);
  for(let j=0;j<rows;j++){
    const d=j*4;
    for(let x=a+3*(j%2);x<=z;x+=6)for(const dir of [-1,1]){
      const u=x+3*dir;
      if(u<a||u>z)continue;
      b.line(x,at(x)+d,u,at(u)+d+4,dir<0?SALT_R[4]:RAFT_NET[2]);
    }
  }
  for(let i=a+4;i<z;i+=9){
    b.ellipse(i,at(i),2,2,RAFT_NET[1]);b.rect(i-1,at(i)-1,3,2,SALT_RIM[3]);
  }
  // Крайние петли и грузила сидят на одном нижнем шнуре.
  const drop=4*rows;
  for(let u=a;u<=z;u++)b.set(u,at(u)+drop,RAFT_NET[1]);
  for(let u=a+3;u<=z-2;u+=12){
    const v=at(u)+drop;
    b.rect(u-1,v,3,3,HUE.iron[1]);b.rect(u-1,v,2,1,HUE.iron[4]);
  }
  raftCord(b,a,y,z,y,sag);
  for(const u of [a,z]){
    b.line(u,y,u,y+drop,RAFT_NET[1]);
    b.rect(u-1,y-5,2,7,RAFT_NET[1]);b.rect(u,y-5,1,6,RAFT_NET[2]);
    b.set(u,y-5,HUE.iron[4]);
  }
}
function saltDie(b,x,y,n,size){
  const c=SALT_RIM;
  b.rect(x-size-1,y-size-1,size*2+3,size*2+4,c[0]);
  b.rect(x-size,y-size,size*2+1,size*2,c[4]);b.rect(x-size,y+size,size*2+1,2,c[2]);
  b.rect(x-size,y-size,size*2,1,c[5]);
  for(const [i,[a,d]] of [[-1,-1],[1,1],[1,-1],[-1,1],[0,0]].entries())
    if(i<n-(n&1)||i===4&&n%2)b.ellipse(x+a*size*.48,y+d*size*.5,Math.max(1,size*.18),Math.max(1,size*.18),c[0]);
}
// Основание резной шеи врублено в толстую обвязку под коньком.
// Выступ под клювом остаётся снаружи, над вывеской нет резьбы.
function saltSwan(b,x,y,d,r){
  const u=i=>x+d*i;
  const line=[u(-1),y+9,u(1),y-6,u(8),y-14,u(9),y-21,u(6),y-25];
  b.path(line,r[0],10);b.path(line,r[3],8);
  b.path(line.map((q,i)=>i%2?q-1:q+d*2),r[5],4);
  b.path(line.map((q,i)=>i%2?q-2:q+d*3),r[7]);
  b.ellipse(u(7),y-26,7,6,r[0]);b.ellipse(u(7),y-27,6,4,r[5]);
  b.rect(u(7)-1,y-29,3,3,r[1]);b.set(u(7),y-29,r[7]);
  b.poly([u(11),y-30,u(20),y-24,u(22),y-20,u(11),y-24],r[1]);
  b.path([u(11),y-29,u(18),y-25,u(20),y-22],r[6],2);
  b.line(u(2),y-29,u(6),y-31,r[7]);
  b.line(u(-3),y+6,u(3),y+7,r[6],2);
  for(const [w,h,c] of [[6,4,1],[5,4,4],[4,2,6]])
    b.rect(x-w,y+1,w*2+1,h,r[c]);
  b.ellipse(x,y+9,6,6,r[1]);b.ellipse(x,y+8,5,4,r[5]);raftPin(b,x,y+8);
}
// Над залом Гуннаров конские головы. Гребень гривы переходит
// в резной косяк у карниза, ноздря и скула видны на фоне неба.
function saltHorse(b,x,y,d,r){
  const u=n=>x+d*n;
  const neck=[u(0),y+9,u(0),y-7,u(6),y-18,u(6),y-23];
  b.path(neck,r[0],13);b.path(neck,r[3],10);
  b.path([u(-3),y-6,u(2),y-18,u(2),y-23],r[2],3);
  b.path([u(1),y-6,u(6),y-18,u(6),y-23],r[4],3);
  b.path([u(4),y+3,u(5),y-7,u(10),y-18],r[5],4);
  b.path([u(6),y-2,u(7),y-7,u(12),y-18],r[6]);
  const head=[
    '  11',
    '  1611',
    '  156611',
    '  1545661111',
    '  154455676611',
    ' 165334455556611',
    '15654345555555661',
    ' 115344444411155611',
    ' 16333444541714456611',
    '15332123454111444556611',
    '111214334453333444455661',
    '  1543344333333334444551',
    ' 15332134333211123331151',
    '1533211122211   12331141',
    '11121   111      1123331',
    '                    111'
  ];
  for(const [j,row] of head.entries())for(let i=0;i<row.length;i++)
    if(+row[i])b.set(u(i-3),y-36+j,r[+row[i]]);
  b.rect(u(9)-1,y-29,3,3,r[0]);b.set(u(9),y-29,r[7]);
  b.rect(u(18)-1,y-25,2,2,r[0]);
  b.path([u(9),y-18,u(4),y-11,u(-4),y-7],r[1],3);
  b.path([u(9),y-19,u(4),y-12,u(-4),y-8],r[6]);
  joist(b,x-7,x+8,y-4,6,116,{r});
  for(const [rad,k] of [[8,0],[7,4],[5,2],[3,5]])b.ellipse(x,y+7,rad,rad,r[k]);
  raftPin(b,x,y+7);
}
// Двускатный козырёк у Гуннаров. Расположен ниже кромки,
// по которой идут к руде. Скрывается вместе с дверью.
function saltPorch(b,x,y,r){
  const peak=y-64,t=y-48;
  b.poly([x-27,t,x,peak,x+27,t],r[2]);
  for(const s of [-1,1]){
    brace(b,x,peak+1,x+26*s,t+1,7,721+s,{r});
    brace(b,x,peak-2,x+27*s,t-1,4,721+s,{r,k:1});
    joist(b,x+20*s-4,x+20*s+5,t-1,4,721+s,{r});
  }
  b.ellipse(x,peak+7,5,5,r[1]);
  saltDie(b,x,peak+7,5,3);
}
function saltShop(B,i,a,z,U){
  const r=SALT_R,m=SALT_ROOMS[i],{x0,x1}=m,F=U-(i?2:8),t=U-(i?87:98),s=566+300*i;
  const top=i?21:24;
  logWall(B,x0,x1,F,t+8,s,{slime:0,r,k:-2});
  for(const x of [x0,x1]){
    hallPost(B,x,F,t+9,9,x,-1);
    brace(B,x,t+39,x+(x===x0?25:-25),t+11,5,s+x,{r,k:-1});
  }
  joist(B,x0-3,x1+2,t+22,6,s,{r,k:-1});
  saltOven(B,U,SALT_OVENS[i]);
  if(!i){
    raftWindow(B,535,F-46,23,17);
    for(let j=0;j<6;j++){
      const x=487+j*4,l=8+hash2(j,1,4)*10;
      B.line(x,t+28,x,t+28+l,RAFT_NET[2]);B.ellipse(x,t+29+l,1.6,3,SALT_RIM[2]);
    }
    const p=569;
    joist(B,p-11,p+13,F-42,4,635,{r});
    for(const dx of [-5,5]){
      B.rect(p+dx-2,F-49,5,7,SALT_RIM[2]);B.rect(p+dx-1,F-50,3,1,SALT_RIM[4]);
    }
    gallery(B,a,x0,U-8,90,[421,469],s);
    ashOn(B,a,x0-6,()=>t,s,.7);
    saltFloat(B,460,t+10,17,20);
  }else{
    for(const u of [1364,1377]){
      const v=F-(u===1364?51:55);
      B.line(u,F-64,u,v,RAFT_NET[2]);
      B.poly([u-4,v-1,u,v+2,u+4,v-1,u+1,v+6,u-2,v+6],RAFT_FISH[2]);
      B.ellipse(u+1,v+13,3,10,RAFT_FISH[2]);B.ellipse(u+2,v+13,2,9,RAFT_FISH[3]);
      B.set(u+2,v+19,RAFT_FISH[0]);B.rect(u-2,v+2,5,1,RAFT_NET[3]);
    }
    saltFloat(B,1422,t+25,31,20);
    gallery(B,x1,z,F,85,[1444],s);
  }
  for(let x=x0;x<x1;x++)for(let j=t+4;j<t+top;j++)
    B.set(x,j,r[j>t+top-6&&(x-x0)%17<4?3:1]);
  saltTiles(B,x0-3,x1+4,t,top,s,0);
  joist(B,x0-9,x1+9,t+top-3,7,s+4,{r});
  for(let x=x0+3;x<x1-2;x+=15){
    B.rect(x-3,t+top-4,7,7,r[0]);B.rect(x-2,t+top-4,5,5,r[4]);
    B.rect(x-2,t+top-4,5,1,r[6]);B.rect(x-1,t+top-2,3,2,r[2]);
  }
  if(i){
    saltSwan(B,x0-3,t,-1,r);
    saltLouvre(B,1398,t+top-6,14,11,s);
    // Короткий хохолок баклана над рыбацкой вывеской.
    B.path([1348,t-29,1355,t-32,1359,t-36],r[1],3);
    B.path([1348,t-30,1355,t-33,1359,t-37],r[6]);
    B.rect(1345,t-29,3,3,r[0]);B.set(1346,t-29,r[7]);
  }else{
    for(const d of [-1,1])saltHorse(B,d<0?x0-3:x1+3,t,d,r);
  }
  const W=x1-x0+12,v=t+top+1,H=F-v+7,b=new Buf(W,H),y=H-7;
  logWall(b,4,W-4,y,2,42+s,{r,k:0,slime:0});
  shadeIn(b,4,2,W-4,y,(u,v)=>Math.max((17-v)/22,(18-Math.min(u,W-u))/19),r[1]);
  for(const d of [-1,1]){
    const x=d<0?6:W-7;
    stanchion(b,x,y,1,10,s+x,{r});
    shoreKnee(b,x,4,-d,i?14:23,r,s+x);
    joist(b,x-6,x+6,y-12,7,x,{r,k:-1});
    for(const v of [y-12,y-8])b.rect(x-6,v,12,2,r[5]);
    if(!i){
      // Раскосы нижнего яруса упираются в стойки по сторонам окон.
      const u=x-d*48;
      stanchion(b,u,y,4,6,s+u,{r});
      brace(b,x,y-24,x-d*21,y-5,6,s+x,{r,k:-1});
      brace(b,u,y-25,u+d*21,y-5,6,s+u,{r,k:-1});
      joist(b,Math.min(x,u),Math.max(x,u),y-22,5,x,{r});
    }
  }
  joist(b,0,W-1,1,5,721,{r,k:-1});joist(b,0,W-1,y-5,6,722,{r});
  if(!i){
    raftWindow(b,30,y-35,24,16,r);raftWindow(b,132,y-35,24,16,r);
    saltPorch(b,81,y,r);raftDoor(b,81,y,47,r);
  }else{
    raftDoor(b,31,y,42,r);raftWindow(b,67,y-36,15,10,r);
    joist(b,52,87,y-27,4,s,{r});
    saltFloat(b,70,y-26,23,17);
  }
  // Низ стены, и только он, переходит на передний план при выходе.
  m.sheet={cv:calm(b).canvas(),x:x0-6,y:v-U};
  const x=i?1377:502,y0=t-18;
  stanchion(B,x,t,y0-7,5,x);
  brace(B,x,y0+4,x-7,y0-5,4,x,{r,k:-1});
  joist(B,x-19,x+5,y0-7,4,x);
  B.rect(x-1,y0-6,2,2,HUE.iron[1]);B.set(x-1,y0-6,HUE.iron[5]);
  for(const u of [x-15,x-6]){
    B.rect(u-1,y0-6,2,10,r[1]);B.rect(u,y0-5,1,8,r[6]);
  }
  B.rect(x-18,y0+2,15,13,r[1]);B.rect(x-17,y0+3,13,10,r[4]);
  B.rect(x-17,y0+2,13,1,r[6]);B.rect(x-17,y0+13,13,1,r[3]);
  for(const u of [x-15,x-6])B.set(u,y0+3,HUE.iron[5]);
  if(!i)saltDie(B,x-11,y0+8,5,4);
  else B.path([x-15,y0+8,x-11,y0+5,x-8,y0+9,x-10,y0+11,x-15,y0+8,x-6,y0+6],RAFT_FISH[4],1);
}

/* На краю гавани лежит одна настоящая ладья. В корме остались щиты.
   Сломанный рангоут держится на просмолённой снасти. */
const SALT_RIG=1902,SALT_PIN=2011,SALT_STAYS=[[1762,64],[1976,49]];
function saltShip(b,x,y){
  const r=HOLM.char,n=237,m=x-121,red=ramp('#381617 #522520 #72352b'),iv=ramp('#36261a #573e27 #815836');
  const top=u=>y-23-43*Math.pow(Math.abs(u*2-1),3.7)+15*(u-.5);
  for(const [a,d] of [[m,-1],[m+n,1]]){
    const t=top(d===1?1:0);
    const xy=[a-d*21,t+45,a+d*5,t-14,a+d*4,t-24];
    b.path(xy,r[0],13);b.path(xy,r[3],11);b.path(xy,r[5],4);
    if(d===-1){
      // На штевне вырезан морской змей. Шея идёт из-под обвязки,
      // кромка нижней челюсти остаётся выше пути прыгающей рыбы.
      const neck=wayOf([[a-4,t-12],[a-5,t-25],[a+5,t-42],[a+4,t-55]]);
      serpentSpar(b,neck,k=>6+2*k,-1,.81,r,{seed:508});
      // У рога тёмная кромка, чтобы насечки не терялись на фоне дыма.
      b.path([a+5,t-67,a+11,t-70,a+15,t-75],r[0],7);
      b.path([a+14,t-74,a+17,t-79,a+19,t-84],r[0],4);
      dragonFace(b,a+4,t-55,-1,.81,r,{mono:true,tilt:9,eye:iv[2]});
    }else{
      // В корме брус замыкается завитком над ванточным обухом.
      const end=scroll(a-7,t-36,12,2,0,1.36,-1);
      const tail=wayOf([[a+5,t-12],[a+4,t-23],...end.filter((q,i)=>i%4===0)]);
      serpentSpar(b,tail,k=>6-4*k,1,.9,r,{seed:510,to:21});
    }
    for(let i=0;i<20;i++)b.rect(a+d*rn((11-i)*.37)-5,t+i*1.6-9,11,1,r[i%4?2:6]);
  }
  for(let i=0;i<=n;i++){
    const u=i/n,t=rn(top(u));
    for(let j=t;j<y+8;j++){
      const d=j-t,l=d/7|0,e=d%7,lo=(i+(l%2)*23)%54;
      let c=e===0?2:e===1?5:e===6?1:3;
      c+=hash2((i+(l%2)*23)/54|0,l,1621)>.55?1:0;
      if(lo===0)c=1;
      if(l===0&&d>0)c+=2;
      if(d>7&&e===3&&i%13===0)c+=2;
      b.set(m+i,j,r[clamp(c-1,0,7)]);
    }
  }
  for(const dx of [-5,1,7]){
    const a=x+dx-28,t=y-68+rn(dx*.4);
    b.line(a,y-24,a-36,t,r[1],3);b.line(a,y-25,a-36,t,r[4]);
    b.line(a-30,t+7,a-37,t-1,r[2],4);
  }
  b.line(x-54,y-49,x-43,y-54,RAFT_NET[1],3);b.line(x-54,y-50,x-43,y-55,RAFT_NET[2]);
  for(const [i,p] of [15,39,62,85,110,134,196,219].entries()){
    const X=m+p,Y=rn(top(p/n));
    if(i===2){b.line(X,Y,X+6,Y-22,r[3],3);continue;}
    wallShield(b,X,Y+1,10,i%3?red:iv,i%3?iv:red,i);
    if(i%3===0)ashOn(b,X-5,X+6,u=>Y+1-rn(Math.sqrt(100-(u-X)**2)),i+12,.8);
  }
  const mtl=HUE.iron;
  for(const [u,h] of SALT_STAYS){
    const t=y-h-2;
    b.rect(u-3,t+1,7,5,mtl[1]);b.rect(u-2,t+2,5,3,mtl[3]);
    b.ellipse(u,t,4,4,mtl[1]);b.ellipse(u,t,3,3,mtl[4]);b.ellipse(u,t,1.8,1.8,mtl[0]);
  }
  const u=SALT_RIG;
  b.rect(u-8,y-24,17,13,r[1]);b.rect(u-7,y-23,15,12,r[3]);
  b.rect(u-4,y-24,9,11,r[0]);b.rect(u-9,y-20,19,4,mtl[1]);
  for(const d of [-1,1])b.rect(u+6*d-1,y-19,2,2,mtl[5]);
}
// Одна неподвижная мачта с реей. Нижние кромки парусины
// шевелятся, а верх всегда пришит к тем же шлагам.
function saltRafter(phase=0){
  const rig=made('salt-rig',()=>{
    const b=new Buf(146,160),cloth=new Buf(146,160);
    const c=ramp('#270f0e #421914 #692922 #883828 #a94c30'),d=ramp('#34241c #513723 #825937 #936d4b #ba946a');
    brace(b,72,160,63,8,7,979,{k:-1});
    b.path([53,10,75,8,88,11,103,7,90,16,75,14,65,17],c[2],4);
    for(let i=-63;i<=53;i++){
      const u=(i+63)/116,v=12*Math.sin(u*Math.PI)-i*.09,J=rn(74+17*Math.sin(Math.PI*u)-vnoise(i/12,0,4)*38);
      for(let j=0;j<J;j++){
        const h=140-v-j+vnoise(i/25,1,123)*6,k=rn(i+(1-Math.cos(j/24))*6),px=72+k,py=160-h;
        const n=k+85,m=rn(j/J*2);
        if(j>J*.4&&vnoise(i/6,j/16,117)>.73||j>J-5+4*hash2(i,1,95))continue;
        cloth.set(px,py,(Math.floor(n/16)%2?c:d)[clamp(rn(2+Math.cos(i*.38)*.7+vnoise(i/9,j/16,91)*2-m)-(n%16<2?1:0),0,4)]);
      }
    }
    brace(b,5,17,132,9,4,524);
    for(let x=12;x<=124;x+=8){
      const t=rn(17-8*(x-5)/127);
      let h=0;while(h<40&&!cloth.get(x,h))h++;
      b.line(x,t-2,x,h,RAFT_NET[1]);b.line(x-1,t-2,x-1,t+1,RAFT_NET[2]);
      cloth.set(x,h,RAFT_NET[2]);cloth.set(x,h+1,RAFT_NET[0]);
    }
    for(let x=60;x<=68;x+=2)b.line(x,9,x+2,17,RAFT_NET[2]);
    return {pole:b,cloth,frames:[]};
  });
  const {pole,cloth,frames}=rig;
  if(!frames[phase]){
    const b=new Buf(146,160);b.d.set(pole.d);
    let prev=0;
    for(let i=8;i<127;i++){
      const dx=phase?rn(Math.sin(i*.065+phase*TAU/16)*2*clamp((i-35)/46,0,1)):0;
      for(let j=7;j<140;j++){
        const c=cloth.get(j,i);
        // Единичная нить по диагонали остаётся на полотнище и при сгибе.
        if(dx!==prev&&c&&!cloth.get(j,i-1)&&cloth.get(j+prev-dx,i-1))b.set(j+prev,i,c);
        b.set(j+dx,i,c);
      }
      prev=dx;
    }
    frames[phase]=calm(b).canvas();
  }
  return frames[phase];
}
function saltPier(f,b,a,z,FY,seed){
  const u=FRONT_UP,v=FRONT_H,r=HOLM.char,c=SALT_WR;
  const w=stillWater(z-a,v-u-1,1,[{b:Bshift(b,a,z),up:WORLD_UP,ax:0,m:.67}],
    {r:c,seed,k0:5.7,k1:.6,shore:0,span:167,sq:1.04});
  // Вода и подвижная рябь идут за пролётами и причальными стенками.
  for(let i=0,x=a+12;x<z-5;x+=39,i++){
    const y=FY(x);
    for(let j=0;j<90;j++)for(let dx=-4;dx<=4;dx++){
      const side=dx===4?5:dx<=-3?1:dx>1?4:3;
      const k=clamp(side+(vnoise(dx/3,j/7,seed+x)>.62?1:0),0,7);
      const ink=mix(r[k],c[1],clamp((j-20)/59,0,1));
      const opacity=rn(255*smooth(clamp((90-j)/31,0,1)));
      f.set(x+dx,y+j,ink&0xffffff|opacity<<24);
    }
    // В каждой второй паре свай остаётся пролёт для швартова.
    if(i%4<2&&x+39<z-5){
      const o={r,k:-1};
      brace(f,x,y+32,x+39,y+8,6,x,o);
      brace(f,x+39,y+32,x,y+8,5,x+1,o);
    }
    joist(f,x-7,x+8,y+12,5,x,{r,k:-1});
    for(let j=0;j<3;j++)f.rect(x-5,y+29+j*2,11,1,RAFT_NET[1+j%2]);
    if(i%4===2||i%4===3){
      const u1=x+39;
      if(u1<z-3)for(let k=x;k<u1;k++){
        const Y=rn(y+9+Math.sin((k-x)*Math.PI/39)*rn(9+hash2(i,x,8)*14));
        f.set(k,Y,RAFT_NET[1]);f.set(k,Y+1,RAFT_NET[0]);
      }
    }
  }
  joist(f,a,z,FY(a)+5,7,seed,{k:-1});
  for(const [x,w2,i] of PLAHA(a,z,seed)){
    const y=FY(x+1),t=hash2(i,1,seed),jig=t>.94?1:0;
    for(let q=x;q<Math.min(z,x+w2);q++)for(let j=0;j<7;j++){
      const e=q===x,guide=e?1:j===0?6:j===6?1:j===1||q===x+w2-1?5:3;
      f.set(q,y+j+jig,r[clamp(guide+rn(t*2-1),0,7)]);
      if(!e&&!j&&t>.49)f.set(q,y+jig,HOLM.ash[4+i%3]);
    }
  }
  return {a,z,cv:calm(w).canvas()};
}
// Короткий ряд брёвен удерживает край насыпи. Лежень связывает
// оголовки свай с берегом, две скобы утоплены под настилом.
function saltBank(f,x,y){
  const r=HOLM.char;
  for(let i=-9;i<9;i++)for(let d=5;d<120;d++){
    const u=(i+9)%9,k=clamp((u<2?1:u===8?4:3)+rn(vnoise(i/3,d/12,x)-.22),1,6);
    const c=mix(r[k],SALT_WR[1],clamp((d-22)/65,0,1));
    const q=f.get(x+i,y+d),k0=smooth(clamp((120-d)/45,0,1));
    f.set(x+i,y+d,q?mix(q,c,k0):c&0xffffff|rn(255*k0)<<24);
  }
  for(const d of [6,28+rn(hash2(14,x,561)*8)]){
    joist(f,x-11,x+11,y+d,6,x+d,{k:d===6?-1:-2});
    for(const a of [-6,4]){
      f.rect(x+a,y+d+1,3,3,HUE.iron[1]);f.rect(x+a,y+d+1,2,2,HUE.iron[d===6?4:3]);
    }
  }
}
function saltMoor(B,x,y,h,n=5){
  stanchion(B,x,y,y-h,2*n-2,x);
  joist(B,x-n,x+n+1,y-h,3,x);
  for(let i=0;i<4;i++)B.rect(x-n,y-h+7+i*2,2*n,1,RAFT_NET[2+i%2]);
}
function saltCourt(B,Y){
  const U=WORLD_UP,r=HOLM.char;
  // Из-за мостков над водой виден ряд обшивки затонувшего парома.
  ferryArt(B,137,Y(137));
  for(const x of [134,141,148,155,162,169]){
    const t=Y(137)-50+rn((x-131)*.15);
    B.line(x,t-1,x,t+2,RAFT_NET[2]);
  }
  // У старого пирса торчит только надломленный нос. Смола
  // стекает ниже обвязки, уключины держатся на целых досках.
  const bow=Y(137),oak=HOLM.burnt;
  brace(B,178,bow-19,188,bow-52,7,111,{r:oak});
  B.path([183,bow-48,186,bow-57,187,bow-49,192,bow-54,191,bow-46],oak[3],2);
  B.line(186,bow-56,186,bow-50,oak[6]);
  for(let i=0;i<4;i++)B.line(180,bow-41+i*2,191,bow-38+i*2,RAFT_NET[i%2+1]);
  for(const [x,y] of [[102,bow-19],[168,bow-17]])wallShield(B,x,y,8,HOLM.char.slice(2),SALT_R.slice(1),x);
  // Снасть идёт за парусом от нока до кормы.
  B.line(132,bow-49,97,bow-26,RAFT_NET[0],2);B.line(132,bow-50,97,bow-27,RAFT_NET[2]);
  for(const x of [18,263,1533,1617,1744,2048])saltMoor(B,x,Y(x),x===1533?43:32,x===1744?4:5);
  raftCord(B,1617,Y(1617)-23,1744,Y(1744)-23,16);
  saltShip(B,1871,U+2);
  saltShop(B,0,416,634,U);
  // За обвалом остаётся резная каменная печь и обгоревшие ряды венцов.
  const R=rng(6213);
  for(const [j,[a,z]] of [[676,750],[807,914],[951,1001],[1015,1048]].entries()){
    const F=Y(a);
    for(let i=0;i<4+j%3;i++){
      const x=a+R.int(-3,6),n=rn(lerp(z,x,i*.13));
      joist(B,x,n,F-7*(i+1),7,R.int(1,111),{k:-2});
      B.ellipse(n,F-7*i-4,3.8,3.5,HOLM.burnt[4]);
    }
    if(j%2===0){
      // Раскосы задней стены упираются в обугленные стойки. Они
      // остаются на месте и после обвала передних стропил.
      const x=j?z:z-12,r=HOLM.burnt;
      stanchion(B,x,F,F-(j?61:66),7,a,{r,k:-1});
      brace(B,a+6,F-28,x,F-57,5,a,{r});
      B.rect(x-1,F-58,2,2,r[1]);B.set(x-1,F-58,HUE.iron[4]);
    }
  }
  saltOven(B,U,SALT_OVENS[2]);
  for(const x of [256,311,389,695,848,1033,1201,1254,1478,2079,2187]){
    const w=rn(R.range(14,32));
    drift(B,x,Y(x)+2,w,6+R()*5,x,{hot:.22});
    if(x===389||x===1033)charPile(B,x,Y(x),4,x);
  }
  // Сеть висит между стойками. Подкосы сходятся с балкой до лестницы.
  for(const [x,d] of [[1083,1],[1138,-1]]){
    stanchion(B,x,U-8,U-78,8,x);
    brace(B,x,U-59,x+14*d,U-76,4,x,{k:-1});
    joist(B,x-6,x+6,U-74,3,x);
  }
  gallery(B,1079,1171,U-8,74,[],19);
  saltFloat(B,1110,U-71,44,21);
  saltShop(B,1,1355,1466,U);saltCabin(B);
  for(const l of LADDERS){
    const t=U-l.h1,F=U-l.h0;
    ladderIn(B,l.x,F,t);
    for(const d of [-1,1]){
      const x=l.x+d*6,r=HUE.iron;
      B.rect(x-3,t+3,7,6,r[1]);B.rect(x-3,t+4,7,3,r[3]);
      B.rect(x-2,t+4,3,1,r[5]);B.set(x,t+5,r[1]);
      B.rect(x-3,F-3,7,4,r[1]);B.rect(x-2,F-3,5,2,r[4]);
    }
  }
  for(const x of [14,264,376,1210,1255,1508,2070])
    boulderOf(B,x,Y(x)+6,16+x%28,16+x%7,x,{moss:0});
  stakes(B,2100,2200,Y,55,331);
  for(const x of [2112,2183]){stanchion(B,x,Y(x),U-127,13,1214);joist(B,x-11,x+11,U-120,7,x);}
  joist(B,2097,2198,U-121,15,1623);ashOn(B,2098,2198,()=>U-121,47,.65);
  // Калитка из цельных плах. В прорези между брусьями темна толща дерева.
  boards(B,2118,2177,U-17,U-106,2288,{w:10,k:-2});
  for(const t of [U-93,U-37]){
    joist(B,2118,2177,t,7,2288);
    for(const x of [2123,2172]){
      B.rect(x-1,t+2,3,3,HUE.iron[1]);B.rect(x-1,t+2,2,1,HUE.iron[4]);
    }
  }
  // У входа в Казематы высокий навес. Нижний край бойницы
  // остаётся над указателем, кованый брус схвачен двумя скобами.
  const peak=U-149,sill=U-73,c=2147,I=HUE.iron;
  B.poly([2097,U-118,c,peak,2198,U-118],r[1]);
  for(let i=-5;i<=5;i++){
    const a=c+i*8;
    stanchion(B,a,U-119,peak+rn(Math.abs(i)*4.6),7,a,{k:-1});
  }
  for(const d of [-1,1]){
    const x=c+35*d;
    brace(B,c,peak,x+14*d,U-119,10,x);
    brace(B,c,peak-3,x+15*d,U-122,5,x,{k:1});
    const edge=i=>peak-6+rn(Math.abs(i-c)*.6);
    ashOn(B,Math.min(x,c),Math.max(x,c),edge,x,.5);
    shoreKnee(B,x,U-108,-d,15,r,x);
    for(const y of [U-120,U-112,U-34]){
      B.rect(x-8,y,17,6,I[1]);B.rect(x-7,y,15,2,I[3]);
      for(const s of [-1,1])B.rect(x+5*s-1,y+1,2,2,I[5]);
    }
  }
  B.ellipse(c,peak+16,7,7,r[0]);B.ellipse(c,peak+16,5,5,I[2]);
  B.rect(c-1,peak+13,3,7,I[0]);
  B.rect(c-20,sill-17,41,20,r[1]);B.rect(c-17,sill-14,35,14,INK);
  for(const x of [c-9,c,c+9])stanchion(B,x,sill,sill-15,3,x,{r:I,k:-1});
  for(const y of [sill-18,sill])joist(B,c-22,c+23,y,5,2289);
}
// За солеварнями на этом берегу осталась одна недостроенная
// ладья. У причала — ворот с пустым крюком и дозорный огонь.
// Дальний кран меньше ближнего, оба стоят на собственных опорах.
function saltRoadstead(b,base){
  const r=rowTone(.31),R=rng(4132),ember=hex('#b86836');
  const foot=x=>rn(base-12*(vnoise(x/213,.5,4132)*.7+vnoise(x/213*2.3,.5,4133)*.3))+2;
  const crane=(x,H,d)=>{
    const y=foot(x),X=u=>x+d*rn(u*H/100),Y=v=>y-rn(v*H/100);
    const spar=(u,v,k,h,w,c)=>{
      b.line(X(u),Y(v),X(k),Y(h),r[c],Math.max(1,rn(w*H/100)));
    };
    for(const i of [-1,1]){
      spar(i*23,0,0,57,6,1);
      spar(i*19,3,0,3,9,2);
    }
    spar(0,0,0,102,8,1);spar(2,5,2,100,2,3);
    spar(-27,48,68,85,7,1);spar(-27,52,68,89,1,5);
    spar(1,29,39,73,4,1);
    spar(-26,49,0,101,2,2);spar(0,101,65,84,2,1);
    spar(-27,49,-27,34,2,1);
    b.rect(X(-27)-7,Y(35),15,12,r[1]);b.rect(X(-27)-6,Y(35),13,2,r[4]);
    for(const i of [63,67])spar(i,86,65,55,1,1);
    b.ellipse(X(65),Y(85),4,4,r[1]);
    b.path([X(65),Y(56),X(65),Y(50),X(68),Y(48),X(71),Y(51)],r[1],2);
    b.ellipse(x,Y(40),14,14,r[1]);b.ellipse(x,Y(40),11,11,r[3]);
    for(const u of [-1,1])b.line(x-9,Y(40)-u*9,x+9,Y(40)+u*9,r[1],3);
    b.ellipse(x,Y(40),4,4,r[0]);b.set(x,Y(40),r[6]);
  };
  farGable(b,84,foot(84),77,R,r,ember);
  crane(227,103,1);
  farStakes(b,292,foot(292),69,9,R,r);
  farRibs(b,521,foot(521),92,R,r);
  farGable(b,690,foot(690),81,R,r,ember);
  farOven(b,812,foot(812),77,R,r,0);
  farLong(b,938,foot(938),65,R,r,ember);
  for(const x of [1115,1514])farMast(b,x,foot(x),60,R,r);
  crane(1440,83,-1);
  // Сигнал за рейдом. Огонь светит сквозь стойки, над ним колпак.
  const x=1268,y=foot(x);
  b.poly([x-21,y+4,x-12,y-82,x+12,y-82,x+21,y+4],r[1]);
  b.poly([x+4,y,x+4,y-80,x+12,y-80,x+21,y],r[2]);
  b.rect(x-19,y-80,39,6,r[0]);b.rect(x-17,y-80,35,1,r[4]);
  for(const d of [-1,1]){
    b.rect(x+11*d-2,y-99,4,20,r[1]);
    b.line(x+10*d,y-65,x+17*d,y-76,r[1],3);
  }
  b.poly([x-17,y-97,x,y-111,x+17,y-97],r[1]);
  b.rect(x-17,y-97,35,3,r[0]);b.line(x,y-111,x+17,y-97,r[5]);
  b.poly([x-8,y-80,x-3,y-89,x-2,y-84,x+4,y-94,x+7,y-80],ember);
  b.rect(x-3,y-84,6,4,hex('#df9a4f'));
}
async function buildSalt(step){
  const W={},U=WORLD_UP,Y=x=>U-rn(heightAt(x)),FY=x=>FRONT_UP-rn(heightAt(x));
  northernSky(W,61,ramp('#15141a #1d191d #292022 #382a27 #4b362c #614433 #7a5439 #946640'),
    ramp('#121116 #1e1a1d #342723 #5c4031'),2,false,.5);await step(.09);
  W.far=soften(holmFar(910,330,296).canvas(),2);W.far.base=296;
  await step(.15);
  for(const [j,[k,w,h,e,t,s,span,pos,soft]] of [
    ['near',1240,420,372,.61,45,[27,60],'gglrmjst',1.8],
    ['hill',1820,440,390,.43,71,[58,117],'gmmtls',1.58],
    ['mid',2860,460,414,.25,98,[131,226],'gorsjt',1.33]
  ].entries()){
    const art=yardRow(w,h,e,4130+j,{t,s,step:span,pw:135+j*39,hill:12,what:pos,hot:.35,smoke:.43,
      gap:x=>j===2||j===1&&x>599&&x<835});
    if(j===2)saltRoadstead(art,e);
    W[k]=soften(art.canvas(),soft);W[k].base=e;await step(.23+j*.1);
  }
  const B=new Buf(LEVEL_W,U+100),f=new Buf(LEVEL_W,FRONT_H);
  ashBand(B,238,1519,Y,8281);ashBand(B,2055,2200,Y,7113);
  saltCourt(B,Y);calm(B);perch(B,Y);await step(.6);
  W.piers=[saltPier(f,B,0,247,FY,8218),saltPier(f,B,1518,2056,FY,8826)];
  frontSoil(f,247,406,FY,{seed:4391});frontLogs(f,406,665,FY,4520);
  frontSoil(f,665,1180,FY,{seed:4393});frontFlags(f,1180,1263,FY,4397);
  frontLogs(f,1263,1454,FY,4535,{burnt:.44});frontSoil(f,1454,1518,FY,{seed:4395});
  frontFlags(f,2056,LEVEL_W,FY,4396);
  for(const [x,off] of [[247,3],[1518,-5],[2056,3]])saltBank(f,x+off,FY(x));
  await step(.78);
  W.back=B.canvas();W.front=calm(f).canvas();W.tufts=cinderTufts();
  darkCinders(W);W.fog=smogArt();foreHolm();await step(.94);
  return W;
}
