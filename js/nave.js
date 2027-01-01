'use strict';
/* V–VII нижние залы Усыпальницы.
   Костницу проходят с запада на восток, неф в обратном направлении.
   Под водой остаётся короткий путь, по плитам удаётся пронести огонь. */
const NAVE=(()=>{
  const A=526,B=274,C=22;
  const amber=AIRT('#b6a48b',.72,'#190e07'),ash=AIRT('#929a98',.8),
    cold=AIRT('#869cb0',.85,'#041323'),salt=AIRT('#82a5a9',.82,'#021214'),
    rust=AIRT('#a49184',.89,'#110808'),ink=AIRT('#89969b',.93,'#04080b');
  const p=belowPlan('bone',802,920,[
    [A,[
      ['ЧАША ГРОБОВЩИКА',388,168,amber,{hi:bay(36,176,A+129,39)}],
      ['КОСТНИЦА',820,191,ash,{hi:bay(408,103,A+153,38)}],
      ['ПОЛОТНО И ЛЁН',1240,160,ash,{hi:dome(840,1240,A+119,41)}],
      ['БЕЛЫЙ КЛИРОС',1688,194,cold,{hi:bay(1260,107,A+159,35)}],
      ['ДЛИННАЯ ЦЕПЬ',2184,181,amber,{hi:dome(1708,2184,A+123,58)}]
    ]],
    [B,[
      ['СОЛЯНАЯ ЛЕСТНИЦА',408,170,salt,{hi:cave(B+148,15,16),skin:'rock'}],
      ['ОСТРОВ СВЕТА',753,174,amber,{hi:dome(428,753,B+119,55)}],
      ['ЗАТОПЛЕННЫЙ НЕФ',1443,213,cold,{hi:bay(773,134,B+177,36),cam:10}],
      ['ВЫСОКИЙ БЕРЕГ',1833,160,salt,{hi:dome(1463,1833,B+109,51)}],
      ['ПОД ВОДОСБРОСОМ',2184,181,cold,{hi:cave(B+153,18,59),skin:'rock'}]
    ]],
    [C,[
      ['ПОСЛЕДНЯЯ СМЕНА',444,164,rust,{hi:bay(36,136,C+122,42)}],
      ['СТРОЙ МЁРТВЫХ',1024,215,ink,{hi:dome(464,1024,C+139,76)}],
      ['ТЫСЯЧА ЩИТОВ',1448,197,ink,{hi:bay(1044,101,C+152,45)}],
      ['ЗАЛ ЗНАМЕНИ',1870,193,rust,{hi:dome(1468,1870,C+138,55)}],
      ['ДВЕРЬ УЗНИКОВ',2184,160,ink,{hi:bay(1890,147,C+127,33)}]
    ]]
  ],[[1980,B,A,'chain'],[656,B,A,'wood',true],[232,C,B,'wood'],[1697,C,B,'wood',true],[1540,B,A,'chain']]);
  const t=p.tables,watch={x:160,h:96},guard=p.rooms[10],arch=guard.hi;
  // Над тайником иной пролёт. Боковые грани отвесны и на маске
  // камня, и на контуре комнаты, которым режется свет.
  const a=watch.x-19,z=watch.x+20,head=C+watch.h;
  guard.hi=x=>x>=a&&x<z?head:arch(x);
  const first=guard.pts.findIndex(([x])=>x>=a),end=guard.pts.findIndex(([x])=>x>z);
  guard.pts.splice(first,end-first,[a,arch(a)],[a,head],[z,head],[z,arch(z)]);
  t.RATS=[[365,A],[1060,A],[1356,A],[1635,A],[1899,A],[199,B],[771,B],[1451,B],[266,C],[438,C],[906,C],[1872,C]];
  t.MISTS=[[415,759,A+12,35,.23,10,92],[1266,1675,A+88,42,.24,-8,87],
    [41,356,B+8,29,.28,4,70],[693,1630,B+31,28,.32,9,65],[1857,2172,B+10,25,.38,-7,63],
    [236,883,C+10,38,.22,-7,80],[887,1616,C+18,36,.29,5,111],[1811,2120,C+7,27,.31,5,60]];
  const steps=[[790,896,38],[934,1032,44],[1070,1154,61],[1192,1287,44],[1326,1428,37]];
  for(const [x,z,h] of steps)t.LEDGES.push({id:'sarc-'+x,x0:x,x1:z,h:B+h});
  t.LEDGES.push({id:'cantor',x0:1283,x1:1427,h:A+37},{id:'lector',x0:1600,x1:1663,h:A+32});
  belowThings(p,A+37,'candela:1299 jar:1336');
  belowThings(p,A+32,'urn:1627');
  t.WALLS=[{id:'silent-wall',x0:watch.x-8,x1:watch.x+8,h0:C,h1:head},{id:'ranks',x0:1453,x1:1465,h0:C,h1:C+74}];
  belowThings(p,A,'urn:146,466,1124,1593,1939,2065 jar:750,1214,1723 blade:275,615,1274,2100 candela:54,498,686,960,1789 bones:1321,1866,2022 web:1000,1431');
  belowThings(p,B,'urn:105,296,687,1673,2017 blade:72,2164 candela:373,428,1739,2048 bones:877,1035,1170,1290,1407,1790 crate:270,1650');
  belowThings(p,C,'candela:53,484,692,997,1424,1628,1906 bones:301,659,867,1058 blade:1031 jar:833,518,1223,1736 urn:809,1253,1556,1842,2154');
  KIND.watchSeal={...KIND.wall,w:22,h:watch.h,box:8,n:19,art:naveSeal};
  t.PLACES.push(['watchSeal',watch.x,{on:C,seed:917,once:'oldWatch'}]);
  for(const [x,z,h] of steps)if(x!==1070&&x!==1192)t.PLACES.push(['jar',x===1326?z-20:x+20,{seed:x,on:B+h}]);
  const fires=[[182,A],[585,B],[1770,C]];
  for(const [i,[x,h]] of fires.entries()){
    const f=northFires('bone')[i];Object.assign(FIRES[f.i],{x,h});Object.assign(LANDS.bone.fires[i],{x,h});
  }
  // У подножия старых ворот стоит берсерк. Лестница выводит за его спину.
  belowPortal('bone','tomb',92,A,2418,F4,1).walk=8;
  belowPortal('tomb','bone',2357,F4,92,A,1).s='Спуститься в Костницу';
  belowPortal('bone','barrows',319,A,NORTH.barrows.w-105,undefined,-1);
  const post=LANDS.barrows.exits.find(e=>e.to==='bone');post.up=A;post.at=319;post.face=-1;post.walk=22;
  belowPortal('bone','prison',2104,C,72,undefined,1).down=true;
  Object.assign(LANDS.prison.exits.find(e=>e.to==='bone'),{at:2104,up:C});
  NEARS['bone-r1']=[430,29,148];NEARS['bone-r3']=[477,24,164];NEARS['bone-r7']=[568,26,201];
  NEARS['bone-r11']=[593,34,217];NEARS['bone-r12']=[481,29,169];
  return Object.assign(p,{A,B,C,steps,watch,detail:naveLintel,braziers:[[245,A],[887,A],[1825,A],[2130,B],[1498,B],[514,B],[343,C],[942,C],[1519,C]],
    init:naveInit,room:naveRoom,views:naveViews,ink:naveInk});
})();

// Короткий простенок над капителью. Верхний ряд уходит в срез
// свода, нижний всей шириной стоит на плите.
function vaultSeat(b,x,w,top,cap){
  if(cap<=top)return;
  const r=HUE.carve,side=rn(w*.32);
  b.rect(x,top,w,cap-top,r[2]);b.rect(x+side,top,w-side,cap-top,r[3]);
  for(let j=cap-13;j>=top;j-=13){
    b.rect(x,j,w,1,r[1]);b.rect(x+side,j+1,w-side,1,r[4]);
  }
}

// Каменная обкладка. Упоры под пятами арки несут сразу две дуги.
// В Костнице замок спускается в проём, за решёткой он стянут железом.
function vaultRibs(b,x,base,w,h,style,blind=false,rise=blind?.8:.86){
  const c=HUE.carve,r=w/2,k=rise*r,y=base-h,foot=rn(y+k);
  const jail=style==='gaol',wood=style==='kitchen';
  const band=jail?GAOL_BAR:wood?KITCH.bronze:TOMB.warm;
  const n=Math.max(9,rn(w/9)|1);
  // Нормали швов расходятся от одного центра. В глубине проём
  // уже, у наружного края камня видна освещённая полка.
  for(let i=-Math.ceil(r)-14;i<r+14;i++)for(let j=y-15;j<foot;j++){
    const u=(i+.5)/r,v=(y+k-j-.5)/k;
    const d=(Math.hypot(u,v)-1)*k;
    if(d< -5||d>12)continue;
    const a=Math.atan2(v,u)/Math.PI*n,f=a-Math.floor(a);
    const lit=i>=0?1:0,s=(a|0)%2;
    const tone=d< -2?0:d<0?1:d<1?5+lit:d<3?2:d<4?0:
      d>11?1:d>9?4+lit:f<.08?0:f<.16?5:3+lit+s;
    b.set(x+i,j,d>6&&d<8&&f>.08?band[lit+3]:c[tone]);
  }
  for(const d of [-1,1]){
    const u=x+d*rn(r+3);
    b.rect(u-6,foot-2,13,base-foot+2,c[1]);
    b.rect(u-4,foot,9,base-foot,c[d>0?4:3]);
    b.rect(u-2,foot,4,base-foot,c[2]);
    for(const v of [foot,base-17]){
      b.rect(u-9,v-3,19,9,c[0]);b.rect(u-8,v-2,17,6,c[3]);
      b.rect(u-7,v-2,15,2,c[6]);b.rect(u-5,v+2,11,1,band[4]);
    }
  }
  const key=y-3;
  b.poly([x-12,key-13,x+12,key-13,x+8,key+9,x,key+15,x-8,key+9],c[0]);
  b.poly([x-10,key-11,x+10,key-11,x+6,key+8,x,key+12,x-6,key+8],
    (u,v)=>c[u<x-4?2:u>x+4?6:4]);
  b.rect(x-11,key-12,22,2,c[6]);
  if(jail){
    b.rect(x-6,key-11,13,15,band[1]);b.rect(x-5,key-10,11,13,band[3]);
    b.ellipse(x,key+3,6,7,band[0]);b.ellipse(x,key+3,5,6,band[4]);
    b.ellipse(x,key+3,3,4,band[1]);b.rect(x-2,key-6,5,6,band[0]);b.set(x,key-5,band[6]);
  }else if(!wood){
    b.ellipse(x,key,8,9,c[1]);b.ellipse(x,key-2,6,6,c[6]);b.rect(x-4,key,9,6,c[5]);
    for(const d of [-1,1]){
      b.ellipse(x+d*3,key-1,2,2,c[0]);b.rect(x+d*2,key+4,1,2,c[1]);
    }
    b.rect(x,key+1,1,2,c[2]);
  }else{
    b.ellipse(x,key,7,8,band[1]);b.ellipse(x,key,5,6,band[4]);b.ellipse(x,key,3,4,band[2]);
    b.set(x+2,key+3,band[6]);
  }
}
function navePilaster(b,x,y,H,w){
  const c=HUE.carve,k=y-H+19;
  // Боковые трости и расходящиеся рога, вырубленные из головы столпа.
  for(const d of [-1,1]){
    const u=x+d*(w>>1);
    b.rect(u-2,k,5,H-32,c[1]);b.rect(u-1,k,2,H-33,c[d<0?4:5]);
    const p=[x,k+12,u,k+6,u+6*d,k-7,u+12*d,k-10];
    b.path(p,c[0],6);b.path(p,c[4],4);b.path(p.map((q,i)=>i%2?q-1:q),c[6]);
  }
  b.ellipse(x,k+8,7,9,c[1]);b.ellipse(x,k+8,5,7,c[4]);
  b.path([x,k+3,x+3,k+8,x,k+12,x-3,k+8,x,k+3],c[1]);
  b.rect(x,k+6,1,4,c[7]);
}

// Ворот Длинной цепи. Балка с оковками опирается на обе капители.
// Звенья сходят по касательным с малого барабана за лицевым колесом.
function naveWindlass(b,x,y){
  const m=HUE.iron,r=NAVE_BRONZE,v=y-131;
  beam(b,x-35,v,x+37,v,11,x,{k:3});
  for(const d of [-1,1]){
    const u=x+d*8,post=x+(d<0?-34:37);
    cramp(b,post-6,v-7,13,14);
    for(const k of [-3,3])b.rect(post-1,v+k-1,3,3,r[4]);
    linkUp(b,u,v,y-1);
    cramp(b,u-4,y-8,9,8);
    b.rect(u-1,y-6,3,4,r[4]);b.set(u-1,y-6,r[6]);
    b.line(x,v+12,x+20*d,v-1,m[1],5);
    b.line(x,v+11,x+20*d,v-2,m[4]);
  }
  b.ellipse(x,v,10,10,m[0]);
  for(let j=0;j<8;j++){
    const t=j*TAU/8,dx=rn(19*Math.cos(t)),dy=rn(19*Math.sin(t));
    b.line(x,v,x+dx,v+dy,r[0],6);b.line(x,v-1,x+dx,v+dy-1,r[3],3);
    b.line(x,v-2,x+dx,v+dy-2,r[5]);
  }
  for(let u=-22;u<=22;u++)for(let h=-22;h<=22;h++){
    const a=rn(Math.hypot(u,h));
    if(a<16||a>22)continue;
    const k=[0,3,2,4,4,5,0][a-16];
    b.set(x+u,v+h,r[k===0?0:k+(u-h>9?1:u-h<-9?-1:0)]);
  }
  for(let j=0;j<12;j++){
    const t=j*TAU/12,u=x+rn(19*Math.cos(t)),h=v+rn(19*Math.sin(t));
    b.rect(u-1,h-1,3,3,r[1]);b.rect(u,h-1,2,2,r[6]);
  }
  for(const [w,k] of [[9,0],[8,3],[6,1],[5,4]])b.ellipse(x,v,w,w,m[k]);
  b.rect(x-2,v-2,5,5,r[1]);b.rect(x-2,v-2,5,1,r[6]);
}

// Две дороги из одной палаты. Слева ладья Усыпальницы,
// справа колокол Погоста. Шеврон в проходе по-прежнему указывает вверх.
function naveGateStone(b,x,v,bell){
  const r=HUE.carve,m=NAVE_BRONZE;
  b.poly([x-27,v-9,x-21,v-15,x+21,v-15,x+27,v-9,x+27,v+9,x+20,v+15,x-20,v+15,x-27,v+9],r[0]);
  b.poly([x-25,v-8,x-20,v-13,x+20,v-13,x+25,v-8,x+25,v+7,x+19,v+13,x-19,v+13,x-25,v+7],r[3]);
  b.rect(x-20,v-13,41,1,r[6]);b.rect(x-19,v+11,39,2,r[1]);
  for(const d of [-1,1])b.rect(x+d*21-1,v-1,3,3,m[4]);
  if(bell){
    b.ellipse(x,v+7,3,3,m[5]);
    for(let i=0;i<15;i++){
      const w=i<4?3+i:i<10?6:rn(6+(i-9)**2*.23);
      b.rect(x-w,v-8+i,2*w+1,1,m[1]);
      b.rect(x-w+1,v-8+i,w*2-1,1,m[5]);b.rect(x+1,v-8+i,3,1,m[7]);
    }
    b.rect(x-11,v+4,23,2,m[6]);b.rect(x-2,v-10,5,3,m[6]);
  }else{
    b.path([x-15,v-2,x-11,v+6,x+11,v+6,x+15,v-2],m[1],4);
    b.path([x-15,v-3,x-11,v+5,x+11,v+5,x+15,v-3],m[6],2);
    b.rect(x-1,v-10,3,17,m[3]);b.rect(x-8,v-9,16,10,m[2]);
    for(let j=-7;j<8;j+=5)b.rect(x+j,v-9,3,10,m[6]);
  }
}

/* На задних стенах не повторяется один и тот же модуль. В костнице
   погребения на трёх полках. В храме прорублены окна в проход за нефом. */
function naveRoom(b,r,i){
  const p=NAVE,a=r.x0,z=r.x1,t=p.U-r.top,h=r.bot,y=p.U-h;
  const gold=[0,4,6,10,13].includes(i),water=h===p.B,c=gold?TOMB.warm:water||i===3?TOMB.blue:TOMB.stone;
  const R=rng(1134+i),lamp=(x,k=69,ice=false)=>p.lamps.push([x,h+k,ice]);
  const post=(x,H=128,w=21)=>{
    const left=x-(w>>1);
    castL(b,left,y-H,y-3,w*.42);
    vaultSeat(b,left,w,t,y-H);
    column(b,left,y,w,H,x+88,{moss:water?.39:.18,kinds:['knot','oct','weave'],wear:2,cap:1,panel:31});
    navePilaster(b,x,y,H,w);
  };
  const arc=(x,w,k,v=18)=>{
    openArch(b,x,y,w,k,x+10,{low:v});vaultRibs(b,x,y,w,k,'bone');
  };
  const recess=(x,w,k)=>{
    blind(b,x,y,w,k,x+1,{lo:2});vaultRibs(b,x,y,w,k,'bone',true);
  };
  // В сквозной арке щиты висят на брусе, его концы врезаны в простенки.
  const rack=(x,v,w)=>{
    beam(b,x-w,v,x+w,v,7,x,{k:3});
    for(const d of [-1,1])cramp(b,x+d*(w-3)-3,v-4,6,8);
  };
  const pair=(x,high,tag)=>{for(let j=0;j<2;j++){
    const u=x+(j?18:-18);
    wallShield(b,u,y-high,15,[PAINT.red,PAINT.ochre,PAINT.blue,PAINT.bone][(j+tag)%4],PAINT.black,x+j);
  }};
  inTone(c,()=>{
    blocks(b,a-2,z+2,y,t-8,a+27,{lo:water?1:2});
    const tw=Math.min(138,r.top-h-40);
    beltCourse(b,a+3,z-3,y-tw,9,92+i,{runes:1});
    if(i===0){
      for(const x of [92,319]){
        belowGate(b,x,y,x);
        naveGateStone(b,x,y-118,x===319);
        b.path([x-9,y-50,x,y-60,x+9,y-50],YARD_WAX[3],2);
      }
      recess(200,108,124);tapestry(b,199,y-107,54,70,431);
      for(const x of [137,271])post(x,133,19);
      lamp(154,76);lamp(363,79);
    }
    if(i===1){
      for(let j=0;j<4;j++){
        const x=460+j*103;recess(x,84,169);
        if(j===2){shipSignBig(b,x,y-119);arc(x,63,82);continue;}
        for(const [n,v] of [21,70,119].entries()){
          berth(b,x,y-v,61,32,x+68*n);
          if(n===0&&j!==0||n===1&&j===3||n===2&&j===0)
            layDead(b,x+(j%2?-13:16),y-v,['draugrOld','draugrBand','draugr2'][n],{flip:!!(j%2),dark:.32});
          else naveOssuary(b,x,y-v,n,j);
          for(const d of [-1,1]){
            const u=x+d*30;
            b.poly([u-8,y-v+5,u+8,y-v+5,u+4,y-v+14,u-3,y-v+14],c[1]);
            b.rect(u-5,y-v+6,11,4,c[4]);b.rect(u-3,y-v+10,7,2,c[6]);
          }
        }
      }
      for(const x of [511,614,717])post(x,155,17);
      lamp(527,80);lamp(732,79,true);
    }
    if(i===2){
      for(const x of [913,1041,1165]){
        recess(x,95,x===1041?135:141);
        if(x===1041){
          weeper(b,x,y-5,'bowl',{flip:1,seed:49,moss:.28});
          lamp(1122,84,true);
        }else{
          // Расписной саркофаг на сплошном цоколе. Над жаровней,
          // свечами и шлемом лучника остаётся виден весь покойник.
          b.rect(x-37,y-47,74,47,c[1]);b.rect(x-34,y-40,68,34,c[2]);
          chisel(b,x-24,y-36,49,15,'weave',c,2,1);
          for(const d of [-1,1]){
            const u=x+d*33;
            b.rect(u-3,y-44,7,40,c[3]);b.rect(u-3,y-44,1,39,c[4]);
            b.rect(u-2,y-39,4,30,c[2]);
          }
          berth(b,x,y-51,68,31,x);
          layDead(b,x+(x===1165?-13:15),y-51,'draugrOld',{dark:.38,flip:x===1165});
          tapestry(b,x,y-137,41,46,x);
        }
      }
      for(const x of [977,1104])post(x,126);
    }
    if(i===3){
      for(let j=0;j<4;j++)arc(1313+j*107,79,158,17);
      for(const x of [1367,1474,1581])post(x,160,20);
      for(const x of [1279,1425,1572])deadcaps(b,x,y-3,4,x);
      // Пламя под раскосом, лапа на колонне, в стороне от шнура.
      lamp(1380,82,true);lamp(1599,109);
    }
    if(i===4){
      for(const x of [1787,1902]){
        const v=x===1902?128:103;
        recess(x,72,v);
        if(x===1902)weeper(b,x,y-6,'hands',{seed:57});
        else trophy(b,x,y-72,46);
      }
      recess(2095,122,123);
      rack(2095,y-76,61);
      for(const x of [2068,2122])trophy(b,x,y-69,x===2068?46:41);
      blind(b,1980,y,42,146,1980,{lo:1});
      for(const x of [1844,1946,2017])post(x,154,19);
      lamp(1959,76);lamp(2034,94);
    }
    if(i===5||i===9){
      const holes=i===5?[100,232,332]:[1935,2060,2134];
      for(const x of holes)arc(x,66,119,12);
      for(let x=a+21;x<z-14;x+=R.int(67,117))rootsUp(b,x,t-3,R.int(37,103),x+27);
      for(const x of i===5?[79,171,292,344]:[1873,2020,2081,2151]){
        flowstone(b,x,y-2,t,18,x+7);
        deadcaps(b,x+7,y-4,4,x);
      }
      if(i===5){
        // Люк ведёт вниз. Над ним свободный свод, огонь на правой пяте арки.
        trophy(b,288,y-81,666);
        lamp(379,81,true);
      }else{
        for(const d of [-1,1])pole(b,1980+d*21-3,t+4,y,6);
        naveMill(b,y,t);
        lamp(2028,81,true);
      }
    }
    if(i===6){
      for(const x of [474,586,712]){
        recess(x,86,124);
        if(x===586){
          weeper(b,x,y-6,'heart',{flip:1,seed:24});
          wallShield(b,x,y-121,15,PAINT.blue,PAINT.bone,26);
        }else if(x===474)naveBridal(b,x,y);
        else tapestry(b,x,y-112,49,83,x,{c:TOMB.blue.slice(1,5)});
      }
      for(const x of [529,654])post(x,142,19);
      lamp(546,85);lamp(680,83);
    }
    if(i===7){
      for(let j=0;j<5;j++)arc(840+j*134,103,179,8);
      for(const x of [907,1041,1175,1309])post(x,179,22);
      for(const [x,z,rise] of p.steps)naveLid(b,x,z,y-rise,y,x);
      naveBanks(b,y);
      lamp(926,114,true);lamp(1328,128,true);
      for(const x of [806,1027,1142,1332,1389]){
        const edge=hOf(p.levels.find(l=>l.x0<x&&l.x1>x&&!l.solid),x);
        deadcaps(b,x,y-(edge-h)-1,2,x);
      }
    }
    if(i===8){
      for(const x of [1540,1634,1771]){
        if(x===1540){arc(x,54,123,18);continue;}
        if(x===1634){recess(x,74,114);berth(b,x,y-62,55,34,x);naveOssuary(b,x,y-62,1,1,55);}
        else {arc(x,60,117,18);rack(x,y-48,34);wallShield(b,x,y-40,17,PAINT.blue,PAINT.bone,x);}
      }
      post(1587,131,19);post(1725,121,16);lamp(1712,81,true);
    }
    if(i===10){
      arc(88,58,101,20);
      recess(267,77,118);recess(386,75,136);armory(b,273,y-4);
      trophy(b,267,y-73,116);
      lamp(347,81);post(329,136);
    }
    if(i===11){
      for(const x of [525,631,741,850,958])arc(x,78,Math.abs(x-740)>170?143:168,11);
      for(const x of [578,686,796,904])post(x,166,19);
      for(const x of [525,958]){rack(x,y-73,46);pair(x,66,x%4);}
      naveGuard(b,741,y);
      lamp(597,80,true);lamp(813,82);lamp(913,80,true);
    }
    if(i===12){
      for(const [i,x] of [1095,1195,1297,1397].entries()){
        recess(x,80,164);
        const inner=i===1||i===2;
        if(inner)tapestry(b,x,y-149,45,103,x,{c:(i===1?TOMB.warm:TOMB.blue).slice(1,5)});
        else for(const d of [-1,1])beam(b,x+18*d,y-44,x+18*d,y-142,5,x+d,{k:3});
        for(let j=0;j<3;j++){
          const v=inner?53+j*38:59+j*36;
          rack(x,y-v-6,39);
          if(inner&&j===1)wallShield(b,x,y-v,21,i===1?PAINT.red:PAINT.blue,PAINT.bone,x);
          else pair(x,v,(j+(i===3?2:i))%4);
        }
      }
      for(const x of [1145,1246,1347])post(x,153,19);
      lamp(1254,88,true);lamp(1354,88);
    }
    if(i===13){
      for(const x of [1540,1666,1793]){
        if(x===1666){
          // Под лестницей оставлен простенок. Знак не режет замок арки.
          arc(1655,49,107,12);
          naveGateStone(b,1655,y-137,false);
        }else{
          recess(x,92,147);
          if(x===1540){
            tapestry(b,x,y-141,64,99,x);wallShield(b,x,y-92,21,PAINT.red,PAINT.ochre,29);
          }else liege(b,x,y-5,124,71,{r:TOMB.warm,moss:.22});
        }
      }
      post(1602,142);post(1727,149);
      lamp(1620,87);lamp(1745,87);
    }
    if(i===14){
      arc(1960,60,106,13);belowGate(b,2104,y,39,true);
      post(2040,124,23);trophy(b,2040,y-66,47);
      rack(1969,t+36,58);
      for(let j=0;j<4;j++){
        const x=1928+j*27;
        cramp(b,x-3,t+34,7,8);
        naveManacle(b,x,t+44,46+R.int(12,40),j);
      }
      lamp(2057,107);lamp(2164,74,true);
    }
    for(const x of [a+8,z-8])stonePier(b,x,y,t,16,x);
    slabs(b,a,z,y,10,a+52);
    if(i===3)naveLoft(b,y);
    corners(b,r,{top:51});
    floorTop(b,a,z,h,104+i);
    // Плиты заходят на стену. Огарки ставим перед ними.
    if(i===0)belowWax(b,225,y,3);
    if(i===2)belowWax(b,1028,y,7);
    if(i===4){
      // Обе ветви выходят перед цоколем в проушины у крышки.
      naveWindlass(b,1980,y);
      for(const [x,n] of [[1919,5],[2047,3],[2117,4]])belowWax(b,x,y,n);
    }
    if(i===6){
      for(const x of [456,491])belowWax(b,x,y-14,3);
      for(const x of [553,633])belowWax(b,x,y,3);
    }
    if(i===13)for(const x of [1658,1818])belowWax(b,x,y,5);
  });
}

// Последняя смена. Створ закрыт кладкой до самого камня. Над плечами
// стражи видны два седла перемычки, которые устоят и после обвала.
function naveLintel(b,f){
  const {watch:{x,h},U,C}=NAVE,y=U-C,t=y-h,r=TOMB.warm;
  b.rect(x-19,t,39,h,r[0]);b.rect(x-10,t+5,21,h-8,TOMB.deep);
  b.rect(x-10,y-3,21,3,r[3]);b.rect(x-10,y-3,21,1,r[5]);
  for(const d of [-1,1]){
    const a=x+d*14;
    b.rect(a-4,t,9,h,r[2]);
    for(let v=t+8;v<y-8;v+=16){
      b.rect(a-3,v,7,15,r[3]);b.rect(a-3,v,7,1,r[5]);
      b.rect(a-3*d,v+1,1,13,r[4]);b.rect(a+d*3,v+1,1,14,r[1]);
    }
    for(const v of [t,y-8]){
      b.rect(a-5,v,11,8,r[1]);b.rect(a-4,v+1,9,6,r[4]);
      b.rect(a-4,v+1,9,1,r[6]);b.rect(a-4,v+5,9,2,r[3]);
      b.rect(a-2,v+2,5,4,r[2]);b.set(a,v+3,r[6]);
    }
  }
  f.rect(x-19,t-16,39,16,r[0]);f.rect(x-18,t-15,37,13,r[3]);
  f.rect(x-18,t-15,37,1,r[5]);f.rect(x-18,t-3,37,2,r[2]);
  for(const d of [-1,1]){
    const a=x+16*d;
    f.line(a,t-7,x,t-7,r[1],3);f.line(a,t-8,x,t-8,r[5]);
    f.path([a-5*d,t-10,a,t-7,a-5*d,t-4],r[6]);
  }
  wallShield(f,x,t-9,6,PAINT.red,PAINT.ochre,318);
}
function naveSeal(b,x,y,seed){
  const r=TOMB.warm,R=rng(seed);
  b.rect(x-8,y-this.h,17,this.h,r[1]);
  // Верхние камни крупнее. Под ними обветшала резьба на плите.
  const rows=[0,10,19,30,44,66,79,this.h];
  for(let i=1;i<rows.length;i++){
    const v=y-rows[i],h=rows[i]-rows[i-1],a=x-R.int(8,9),z=x+R.int(8,9),k=R.int(3,4);
    b.rect(a,v+2,z-a+1,h-3,r[k]);
    b.rect(a+1,v+1,z-a-1,1,r[k+1]);b.rect(a+2,v+1,4,1,r[6]);
    b.rect(a+1,v+h-3,z-a-1,2,r[2]);b.rect(z-1,v+1,2,h-2,r[2]);
    if(i===5){
      for(const d of [-1,1]){
        b.line(x-6*d,v+4,x+5*d,v+17,r[1],2);
        b.line(x-6*d,v+4,x+5*d,v+17,r[5]);
      }
      b.ellipse(x,v+10,6,6,r[2]);b.ellipse(x,v+9,5,5,r[4]);
      b.ellipse(x,v+9,2,2,r[1]);b.set(x,v+8,r[6]);
    }else{
      const u=x+(i%2?1:-1)*R.int(3,5);
      b.rect(u,v+1,1,h-2,r[1]);b.rect(u+1,v+1,1,h-4,r[5]);
    }
  }
  // Низ трещины следует бликам wallDraft.
  for(const path of [[-2,this.h,-4,88,1,79,-1,74,3,68,1,61,2,56,-3,49,1,38,-1,31,2,24,0,17,1,9,-3,1],
      [1,79,6,82,8,81],[-3,49,-7,51,-8,50],[-1,31,-6,26,-8,26],[2,24,6,20,8,14]]){
    const p=path.map((v,i)=>i%2?y-v:x+v);
    b.path(p.map((v,i)=>i%2?v:v+1),r[6]);b.path(p,TOMB.deep);
  }
  for(const u of [-12,-6,6]){
    b.poly([x+u,y-1,x+u+1,y-4,x+u+4,y-3,x+u+5,y-1],r[3]);
    b.line(x+u+1,y-4,x+u+3,y-3,r[6]);
  }
}

function naveOssuary(b,x,y,n,j,w=61){
  // По пять пикселей притвора с каждой стороны полки. Слой крошки
  // уходит до самого уступа, черепа чуть погружены в насыпь.
  const R=rng(x*13+71*n),q=new Buf(w-11,26),m=NORTH_BONE,top=[];
  for(let u=0;u<q.w;u++){
    const v=rn(22-9*Math.sin(Math.PI*u/q.w)-R.int(0,3));
    top.push(v);q.rect(u,v,1,q.h-v,m[1]);
  }
  for(let i=0;i<28;i++){
    const d=R.int(5,14),u=R.int(2,q.w-d-3),z=u+d,k=R.int(2,4);
    const v=R.int(top[u],24),t=clamp(v+R.int(-6,4),top[z],24);
    q.line(u,v,z,t,m[k-1],2);q.line(u,v,z,t,m[k]);
    q.set(u,v-1,m[k+1]);q.set(z,t+1,m[k+1]);
  }
  for(const u of [R.int(8,12),rn(q.w*.5)+R.int(-1,1),q.w-R.int(9,12)])
    if(R()<.72||Math.abs(u-q.w*.5)<3)northSkull(q,u,top[u]-R.int(0,3),R.range(.68,.95),false);
  b.blit(q,Math.round(x-w/2)+6,y-q.h,j%2,c=>mix(c,TOMB.deep,n===2?.55:.39));
}
function naveLid(b,x,z,v,y,seed){
  const R=rng(seed),c=HUE.carve,m=HUE.iron;
  b.rect(x+6,v+5,z-x-12,y-v-4,wash(c,3,16,11,seed));
  for(let u=x+17;u<z-14;u+=14){
    b.rect(u-5,v+12,12,y-v-18,c[1]);b.rect(u-4,v+13,11,y-v-19,c[2]);
    rune9(b,u-1,v+17,R.int(0,5),c[R.int(3,5)]);
  }
  for(const a of [x+6,z-10]){
    b.rect(a-2,v+6,8,y-v-5,m[1]);b.rect(a-1,v+9,3,y-v-11,m[3]);
    b.set(a,v+13,m[5]);b.set(a,y-6,m[5]);
  }
  b.rect(x-1,v-1,z-x+2,11,c[0]);
  b.rect(x,v,z-x,8,wash(c,5,20,6,seed+641));
  b.rect(x,v,z-x,2,c[7]);b.rect(x+1,v+5,z-x-1,2,c[3]);
  for(let i=0;i<6;i++){
    const u=R.int(x+3,z-3);b.path([u-1,v,u,v+2,u-1,v+3,u+1,v+5],c[2]);
  }
}
function naveManacle(b,x,y,h,n){
  const m=HUE.iron;
  for(let i=0;i<h;i+=6){
    if(i%12===0){
      b.ellipse(x,y+i,3,5,m[1]);b.ellipse(x,y+i,1,3,m[0]);b.line(x+2,y+i-3,x+2,y+i,m[4]);
    }else{
      b.rect(x-1,y+i-4,3,8,m[1]);b.rect(x+1,y+i-2,1,5,m[4]);
    }
  }
  b.ellipse(x,y+h+5,9,10,m[2]);b.ellipse(x,y+h+5,6,7,HUE.carve[1]);
  b.path([x-7,y+h+1,x,y+h-4,x+7,y+h],m[5]);b.rect(x-2,y+h+12,5,4,m[1]);
}
function naveViews(){
  const c=TOMB.air,grey=c.map(k=>mix(k,TOMB.deep,.32)),far=c.map(k=>mix(k,hex('#324a61'),.26));
  const A=(b,k,v,base,up=0)=>({cv:b.canvas(),k,v,base,up});
  const runes=vaultDistance.choir(A,false),lake=vaultDistance.choir(A,true);
  // Другой ряд погребённых. Старые блики глаз в зале Торгрима оставляем на своих местах.
  const eyes=HOSTEYES.slice();
  const host=[A(gloom(540,281,421),.12,.1,252),
    naveHost(A,far),
    A(pillarsNear(676,270,240,{r:grey,seed:159,step:[191,239],w:[14,21]}),.58,.69,240)];
  refill(HOSTEYES,eyes);
  for(const [i,r] of NAVE.rooms.entries())VIEWS[r.id]=i>=5&&i<=9?lake:i===11?host:runes;
}
const naveRoutesOpen=()=>NAVE.ladders.filter(l=>l.locked&&G.taken[l.id]).length+Number(!!G.taken.sunkenBell);
NAVE.cover=(x,r)=>r.bot===NAVE.C&&x<NAVE.watch.x+9&&!G.taken.oldWatch;
CHLAND.bone.place=(x,h)=>{
  const {C,rooms,watch}=NAVE;
  if(G.taken.oldWatch||h<C-12||h>=rooms[10].top+8||x<rooms[10].x0-8||x>watch.x+33)return;
  if(G.taken.watchWords&&chSeen(rooms[10])&&x>=watch.x-12&&h<C+watch.h+8){
    const label='Непрочная перегородка';
    return {s:label,on:true,target:{x:watch.x+26,h:C,label}};
  }
  if(NAVE.cover(x,rooms[10]))return {on:false};
};
NAVE.legend=(b,X,Y)=>{
  for(let i=0;i<3;i++){
    const [h]=NAVE.rows[i];if(!NAVE.rooms.some(r=>r.bot===h&&chSeen(r)))continue;
    const y=Y(h)-12,x=18;
    b.ellipse(x,y,9,10,TUSH);b.ellipse(x,y,8,9,VEL[6]);
    b.path([x-3-i*2,y-3,x-i*2,y+4,x+2-i*2,y-3],CHPAL.r);
    for(let j=0;j<i;j++)b.rect(x-i*2+5+j*3,y-3,1,7,CHPAL.r);
    for(const d of [1,-1])b.path([x-4,y+d*10,x,y+d*12,x+4,y+d*10],TUSH2);
  }
  if(G.taken.shieldMarch===2)chAt(b,CHSIGN.raven,X(783),Y(NAVE.A+155));
};
Object.assign(CHSIGN,{
  naveBell:chSign(['.....##.....','...######...','..#Nyoorn#..','..#yyyoNr#..','..#nn#rrn#..','..#yoyoor#..','.#yyoNNnnn#.','#yooyyyyyyn#','############','.....##.....']),
  naveLord:chSign(['........nnn.....','..#....nns......','..#...#SSS#.....','..#..#SSSsS#....','..#..#ooyyo#....','..#..#kSkks#....','..#.##sSssn##...','..#SSS#####SS#..','.####s#yry#ss#..','.###s#rrrrr#s#..','..#s#ryryryr#s#.','..#s#yyynyyr#s#.','..#s#ryryryr#s#.','..#sS#rryrr#ss#.','..#SSS#####sss#.','..#############.']),
  naveFlag:chSign(['#yyyyyyy#','.#rrRrr#.','.#ryryr#.','.#rryrr#.','.#yryry#.','.#rryrr#.','.#ryryr#.','.#rrRrr#.','.#r###r#.','.#....##.']),
  naveWheel:chSign(['....####....','..##nNNn##..','.#N#nppn#N#.','.#oN#pp#no#.','#o#+n##n+#+#','#npp#yy#ppn#','#npp#yy#ppo#','#+##n##n#+o#','.#on#pp#No#.','.#N#nppn#N#.','..##nNNn##..','....####....'])
});
function naveInk(b,X,Y,r,i){
  const y=Y(r.bot),a=X(r.x0),z=X(r.x1),t=G.taken;
  const win=(u,h=14,w=9)=>chArch(b,X(u),y,w,h,VEL[6]);
  const icon=(k,u,v=0)=>chAt(b,CHSIGN[k],X(u),y-v);
  const pier=(x,h=12)=>{
    b.rect(x-1,y-h,3,h,TUSH2);b.rect(x,y-h,1,h,VEL[7]);
    for(const v of [y-1,y-h])b.rect(x-2,v,5,1,TUSH);
  };
  if(i===0)for(const x of [92,319]){
    win(x,15,9);chSteps(b,X(x)-3,y,X(x)+2,y-5,3);
  }
  if(i===1){
    for(const x of [457,559,765]){
      win(x,21,10);
      for(const v of [3,10]){
        icon('skull',x,v);b.rect(X(x)-4,y-v,9,1,TUSH2);
      }
    }
    for(const q of [511,613,716])pier(X(q),16);
  }
  if(i===2){
    win(1041,19,12);icon('weeper',1041);
    for(const u of [913,1165]){win(u,18,10);icon('candle',u,1);}
  }
  if(i===3){
    b.rect(X(1341),y-23,X(1613)-X(1341),2,CHPAL.n);
    for(const u of [1364,1581])b.rect(X(u),y-23,1,10,TUSH2);
    for(const u of [1300,1407,1617,1654])b.rect(X(u),y-5,1,5,CHPAL.n);
    if(!t.sunkenBell){
      b.rect(X(NAVE_CORD),y-21,1,15,CHPAL.r);
      b.rect(X(NAVE_BELL),y-21,1,6,TUSH);
      icon('naveBell',NAVE_BELL,9);
    }else{
      b.rect(X(NAVE_BELL)-1,y-22,2,22,CHPAL.n);
      for(const v of [-1,1])chShape(b,[X(1540)+4*v,y,X(1540)+7*v,y-5,X(1540)+9*v,y],CHPAL.N);
    }
  }
  if(i===4){
    win(1902,18,14);icon('weeper',1902);
    icon('naveWheel',1980,9);
    for(const u of [1787,2064,2130])icon('shield',u,6);
  }
  if(i===5||i===9){
    const R=rng(305+i);
    for(let u=a+2;u<z-4;u+=R.int(4,8)){
      const v=Y(r.hi(u*chS(CHLAND.bone.M)+CHLAND.bone.M.x0))+1;
      b.poly([u-1,v,u+2,v,u,v+R.int(3,8)],TUSH2);
    }
    if(i===5){
      for(const u of [100,232,332])win(u,14,9);
      icon('shield',288,7);
      for(const u of [88,139,350])icon('stone',u);
    }
    if(i===9){
      icon('naveWheel',NAVE_MILL,1);
      const x=X(NAVE_MILL);b.rect(x-6,y-19,4,10,CHPAL.b);b.rect(x-5,y-17,1,7,CHPAL.c);
    }
  }
  if(i===6){
    for(const u of [534,652])pier(X(u),14);
    icon('weeper',585,7);win(469,15);win(695,15);
  }
  if(i===7){
    const R=rng(98125);
    for(let j=0;j<5;j++){
      const u=840+j*134;win(u,22,16);
      if(j<4)pier(X(u+67),20);
    }
    const v=y-(LAND.id==='bone'&&northR()?.drain>.7?1:4);
    b.rect(a+1,v,z-a-2,y-v,CHPAL.b);
    for(let j=0;j<22;j++)b.rect(R.int(a+1,z-5),R.int(v,y-1),3,1,CHPAL.c);
    for(const u of [972,1242]){
      b.rect(X(u)-2,y-17,5,3,TUSH);
      if(v<y-1){b.rect(X(u)-1,y-14,3,7,CHPAL.b);b.rect(X(u),y-13,1,5,CHPAL.c);}
    }
  }
  if(i===8)for(const x of [1540,1634,1771]){win(x,14,10);if(x===1634)icon('skull',x,6);}
  if(i===10){
    if(t.oldWatch)win(92,14,9);
    if(!t.oldWatch&&t.watchWords)icon('ask',NAVE.watch.x+10);
    icon('naveFlag',396,7);icon('shield',279,5);
  }
  if(i===11){
    for(const u of [524,634,741,850,958]){
      win(u,u===741?22:16,13);
      if(u!==741&&!t.shieldMarch)icon('shield',u,2);
    }
    icon('naveLord',740);
  }
  if(i===12){
    for(const x of [1093,1195,1297,1399]){
      win(x,20,11);
      icon('shield',x,9);icon('shield',x,1);
    }
    if(!t.shieldMarch)b.rect(z,y-10,2,10,CHPAL.r);
  }
  if(i===13){
    icon('naveFlag',1540,6);win(1666,17,11);icon('naveLord',1795,2);
  }
  if(i===14){
    win(2104,14,11);win(1960,17,12);
    for(let j=0;j<3;j++){
      const x=X(1922+43*j);b.rect(x,y-16,1,9+j%2*4,TUSH2);b.ellipse(x,y-7+j%2*4,2,2,TUSH);
    }
  }
}
function naveInit(s,foes){
  const {A,B,C}=NAVE;
  naveMechanisms(s);
  s.steel=[];s.parting=0;s.salute=0;s.ripple=0;s.duty=0;
  s.gate=G.taken.shieldMarch?1:0;
  wallBy('silent-wall').off=!!G.taken.oldWatch;
  wallBy('ranks').off=!!G.taken.shieldMarch;
  const summon=(kind,x,on,o={})=>{const f=sagaFoe(kind,x,{on,...o});foes.push(f);return f;};
  for(const x of [431,576,717,923,1090,1390,1464,1757,2147])summon('bones',x,A,{sleep:true,sight:99});
  summon('clerk',839,A);summon('bow',1180,A);
  // Под низким венцом страж держит древко над щитом. При тревоге
  // выходит в обычную стойку, не вскидывая остриё в бронзу.
  summon('spear',1502,A,{trim(p,state){
    if(state==='idle'||state==='back'||state==='alert')p.wa=lerp(L_IDLE.wa,p.wa,.22);
  }});
  summon('dark',1690,A);
  for(const x of [146,329,978,923,1216,1633,1828,2086])summon(x===1633?'enchanted':'bones',x,B,{sleep:true});
  s.brides=G.taken.combHome?[]:[840,1130,1365].map(x=>summon('shade',x,B,{title:'Невеста воды',sight:141}));
  summon('bow',729,B,{face:1});
  summon('bones',194,C,{sleep:true,dry:true});
  if(!G.taken.shieldMarch){
    for(const [i,x] of [564,594,624,750,1112,1145,1179,1285].entries()){
      const f=summon(i===3||i===7?'spear':'guard',x,C,{title:i===3||i===7?'Копьё стражи':'Щит стражи',sight:119});
      naveRank(s,f,i);s.steel.push(f);
    }
  }
  if(G.taken.shieldMarch!==2)s.scribe=summon('clerk',1391,C);
  for(const x of [1592,1941,1973])summon('bones',x,C,{sleep:true});
  summon('enchanted',2025,C,{sight:66});
}
Object.assign(LANDS.bone,{
  // Через проём виден ответ строя, даже если герой ещё не переступал порог.
  seen(r){return r===NAVE.rooms[11]&&(northR()?.salute>0||northR()?.parting>0);},
  eyeX(x){
    const s=northR();
    if(!s||G.calm)return x;
    if(s.salute>0||s.parting>0){
      const k=s.salute>0?smooth((3-s.salute)/.91):smooth(s.parting/1.7);
      return lerp(x,clamp(601,P.x-V.w*.33,P.x+V.w*.33),k);
    }
    if(s.bell||s.crash)return lerp(x,clamp(NAVE_BELL,P.x-V.w*.29,P.x+V.w*.29),s.bell?smooth(s.bell*2.7):smooth(s.crash/1.36));
    return x;
  },
  heroBack:naveTorch,
  back(X,Y,w,dt,SX,SY){belowLamps(X,Y,w);sagaBehind(X,Y,w,dt,SX,SY);},
  broke(p){
    if(p.once==='oldWatch'){
      const pin=northPin();
      if(pin?.id==='bone'&&pin.h===NAVE.C&&pin.x===NAVE.watch.x+26)G.taken.routeMark=null;
      G.taken.oldWatch=1;wallBy('silent-wall').off=true;refence();saveGame();
    }
  }
});

/* Живой огонь. Видна граница воды. При желании можно пройти по дну,
   но там огонь тухнет, а мёртвые успевают собраться снова. */
const naveWet=()=>P.x>785&&P.x<1431&&P.y>-NAVE.B-19+rn(17*northR().drain)&&P.y<-NAVE.B+18;
function naveLight(s,x){
  const wet=naveWet();if(wet)return;
  s.lit=54;s.bank=x===1498;
  snd('fire',x);FX.embers(x,P.y-28,16,50);
  northTell(x===1498&&!G.taken.dryNave?
    'Донеси огонь с этого берега на Остров света. На ступенях саркофагов ещё сухо.':
    'Огонь отгоняет тени и удерживает разрозненные кости. Разбей череп, пока кости не срослись.',6);
}
function navePrompt(s){
  const t=G.taken;
  for(const [x,h] of NAVE.braziers)if(northNear(x,h,21))
    return {s:s.lit>0?'Подновить факел':'Зажечь факел',x,run:()=>naveLight(s,x)};
  const extra=naveExtraPrompt(s);if(extra)return extra;
  if(northNear(403,NAVE.C,23)&&!t.shieldMarch&&!s.salute)return t['tale-bone']?
    {x:414,s:'Поднять печать',run:()=>naveSalute(s)}:
    {x:414,s:'Прочесть приказ',run:()=>{t.watchWords=1;saveGame();northTell('«Держать строй, пока не вернётся сотник». Край бумаги обуглен. Под светом виден чертёж стены слева от лестницы.',7.4);}};
  if(!t.shieldMarch&&northNear(1450,NAVE.C,28))return {x:1450,s:'Осмотреть засов',run:()=>{
    if(t['tale-bone']){
      northMark('bone',414,NAVE.C,'Штандарт');northTell('С печатью сотника подойди к штандарту у лестницы.');
    }else{
      const n=s.steel.filter(f=>!f.dead).length;
      northTell('Стража держит засов. В строю ещё '+n+'. Кто может приказать им сложить щиты?');
      northMark('bone',414,NAVE.C,'Приказ сотника');
    }
  }};
  return null;
}
function naveStep(s,dt,active){
  if(!active)return;
  naveMoving(s,dt);
  const prev=s.lit;
  s.lit=Math.max(0,s.lit-dt);
  const x=P.x,wet=naveWet();
  if(wet){
    if(!s.wet){
      snd('splash',x,.68);
      for(let j=0;j<20;j++)part(x,-NAVE.B-24,rnd(-58,58),rnd(-90,-13),rnd(.31,.77),pick(TOMB.blue.slice(4)),{g:240});
    }
    s.lit=0;s.bank=false;
    if(P.state==='move')P.vx*=.83;
    s.ripple=Math.min(.91,s.ripple+dt*(Math.abs(P.vx)>6?6:.42));
  }else s.ripple=Math.max(0,s.ripple-1.6*dt);
  s.wet=wet;
  if(prev>0&&!s.lit){
    northTell(wet?'Огонь утонул. У ближайшей жаровни можно зажечь новый факел.':'Смола выгорела. Остался холодный пепел.');
    snd('hiss',x,.52);
  }
  if(s.bank&&!G.taken.dryNave&&s.lit>0&&x<749&&x>560&&Math.abs(P.y+NAVE.B)<5){
    s.bank=false;G.taken.dryNave=1;G.taken.ironOre=northOre()+2;
    FX.embers(x,P.y-27,19,65);northWhisper(x,'Сухой фитиль · руда × 2');
    northTell('Огонь на острове вспыхнул синим. В золе заблестели два самородка.');
    const f=northFires('bone')[1];G.fires[f.i]=true;saveGame();
  }
  const dark=.14+.25*smooth((-P.y-NAVE.A)/(NAVE.B-NAVE.A))+.21*smooth((-P.y-NAVE.B)/(NAVE.C-NAVE.B));
  s.dark=Math.max(s.dark,dark);
  if(s.lit>0){
    for(const f of G.foes)if(f.northKind==='shade'&&!f.dead&&Math.abs(f.y-P.y)<76&&Math.abs(f.x-P.x)<89){
      if(f.state!=='stun'&&f.state!=='hurt'){
        f.set('stun');f.trip=false;f.stunDur=.57;f.fade=1;f.away=false;f.cool=2;
        FX.ring(f.x,f.y-26,15,'#afe0f9',.43);
      }
      f.vx=Math.sign(f.x-P.x||1)*89;
    }
  }
  if(s.duty>0){
    s.duty=Math.max(0,s.duty-dt);
    if(s.duty<1.6&&!s.answered){
      s.answered=true;G.taken.watchWords=1;
      if(!G.taken.shieldMarch)northMark('bone',414,NAVE.C,'Штандарт');
      northTell(G.taken.shieldMarch?'«Их сменила тишина. Значит, заступать в караул уже некому».':'«Я обещал вернуться до рассвета. За меня подними печать у красного штандарта. Позволь им уйти».',7.4);
    }
  }
  s.parting=Math.max(0,s.parting-dt);
  if(s.salute>0){
    const v=s.salute;
    s.salute=Math.max(0,s.salute-dt);
    if(v>1.92&&s.salute<=1.92){snd('chain');snd('clang',564,.61);}
    for(const f of s.steel)if(!f.dead){
      const k=1.09-.12*f.slot-.14*f.rank;
      if(v>k&&s.salute<=k){FX.embers(f.x,f.y-26,15,67);snd('glint',f.x,.39);}
      f.dis=smooth((k-s.salute)/.47);
    }
    if(!s.salute)naveOpen(s,true);
  }else if(!G.taken.shieldMarch&&s.steel.length&&s.steel.every(f=>f.dead))naveOpen(s,false);
  if(G.taken.shieldMarch&&s.gate<1){
    s.gate=Math.min(1,s.gate+dt*1.52);
    const wall=wallBy('ranks');
    if(!wall.off&&naveClearance(s)>=56){wall.off=true;refence();}
  }
}
function naveClearance(s){return rn(74*smooth(s.gate));}
function naveSalute(s){
  if(s.salute||G.taken.shieldMarch)return;
  s.salute=3;P.face=1;
  for(const f of s.steel)if(!f.dead){f.face=-1;f.vx=0;f.aware=false;f.set('idle');}
  snd('hall');snd('clang',P.x,.8);P.inv=Math.max(P.inv,3.8);
  northTell('Копья опускаются. Стража в последний раз приветствует своего сотника.');
  FX.ring(P.x,P.y-42,80,'#ffd583',.93);
}
function naveOpen(s,peace){
  if(G.taken.shieldMarch)return;
  const t=G.taken;t.shieldMarch=peace?2:1;
  if(peace){
    s.parting=1.7;
    for(const f of s.steel.concat(s.scribe||[]))if(!f.dead){
      f.dead=f.gone=true;f.hp=0;FX.embers(f.x,f.y-24,18,37);
    }
    t.offerings=northRelics()+1;northWhisper(P.x,'Последняя смена · дар ворону');
  }
  snd('rumble');
  northTell(peace?'Солдаты ушли без боя. В Зале тысячи щитов поднимается решётка.':'Щиты умолкли. За сводом поднимается решётка.',5.3);
  if(northPin()?.id==='bone'&&northPin().x===414)t.routeMark=null;
  saveGame();
}

/* Если пробить передний щит, задние сходятся к бреши. Пока держат
   строй, шаг в такт, за спину не заходят и копьё ждёт своего окна. */
function naveRank(s,f,i){
  const row=i>>2,slot=i%4,guard=slot!==3;
  const step=f.update.bind(f),hurt=f.hurt.bind(f),draw=f.draw.bind(f);
  f.rank=row;f.slot=slot;f.speed=guard?37:41;f.title=guard?'Страж':'Копейщик';
  f.keepTo=row?[937,1430]:[431,1021];f.side();
  f.hurt=a=>s.salute>0?'immune':hurt(a);
  f.draw=()=>{
    if(s.salute>0&&!f.dead){
      const u=smooth((3-s.salute-.1*slot)/.7);
      const p=pose({...D_IDLE,ln:6*u,hy:4*u,nod:22*u,ax:9,ay:6,ab:4,bx:4,by:6,wa:lerp(-38,-94,u)});
      f.paint(p);return;
    }
    draw();
  };
  if(guard){
    const ready=f.guarding.bind(f);
    f.guarding=()=>!s.salute&&ready();
    f.think=()=>s.time%5<2?[DR.low]:[DR.slash,DR.back];
  }
  f.update=dt=>{
    if(f.dead||f.limpNow()||f.state==='atk'||!['idle','alert','chase','back','brace'].includes(f.state)){step(dt);return;}
    if(s.salute>0){
      f.vx=0;f.aware=false;f.base(dt);return;
    }
    const group=s.steel.filter(q=>q.rank===row&&!q.dead),front=group[0],order=group.indexOf(f);
    if(!front){step(dt);return;}
    const ready=Math.abs(P.x-front.x)<134&&Math.abs(P.y-front.y)<59;
    if(!ready&&!group.some(q=>q.aware)){
      f.base(dt);f.vx=(f.home-f.x)*.5;f.face=-1;
      return;
    }
    if(f.state==='idle'&&ready){f.aware=true;f.set('chase');}
    const broken=front.limpNow()||P.x>front.x+18;
    if(!broken&&order>0&&Math.abs(P.x-front.x)<254){
      f.base(dt);f.face=-1;
      const at=front.x+order*31;
      f.vx=clamp((at-f.x)*3.2,-59,52);
      if(!guard&&f.cool<=0&&f.dist()<77&&!f.far()&&token(f))f.begin(LV.jab);
      return;
    }
    if(!broken&&guard&&f.state==='chase'&&f.dist()>52&&f.dist()<220&&Math.abs(P.y-f.y)<56){
      f.base(dt);f.face=f.toP();f.vx=f.face*(s.time%.78<.46?41:0);
      if(s.time%.78<dt)snd('stepStone',f.x,.91);return;
    }
    step(dt);
  };
}
function naveSconce(x,y){
  const cv=made('nave-coals',()=>{
    const b=new Buf(33,38),m=HUE.iron,r=TOMB.warm;
    for(let i=0;i<2;i++){
      const n=20-i*6;
      b.rect(16-n/2,34-i*4,n,4,r[1]);b.rect(16-n/2,34-i*4,n,2,r[4]);
    }
    for(const d of [-1,1]){
      b.line(16+d*6,33,16+d*3,19,m[0],4);
      b.line(16+d*6,32,16+d*3,19,m[4]);
    }
    b.rect(13,20,7,10,r[2]);b.rect(15,21,2,8,r[5]);
    for(let i=0;i<9;i++){
      const w=4+i;
      b.rect(16-w,21-i,w*2,1,m[i>6?4:2]);b.rect(16-w,21-i,3,1,m[1]);
      b.rect(15+rn(i*.48),21-i,2,1,i>5?YARD_WAX[4]:m[4]);
    }
    for(let i=-9;i<10;i+=3){
      b.ellipse(16+i,12,2,2,hex('#7b2b15'));b.rect(16+i,11,2,2,hex(i%2?'#ffbf35':'#ff660c'));
    }
    b.outline(INK);return b.canvas();
  });
  g.drawImage(cv,x-16,y-37);
}
function naveGate(s,X,Y){
  const x=X(1458),y=Y(-NAVE.C),h=74-naveClearance(s);
  if(x<-26||x>V.w+26||y<0||y>V.h+107)return;
  // Цельное полотно уходит за притолоку вместе с замком и поперечинами.
  const gate=made('nave-ranks',()=>{
    const b=new Buf(26,74);
    for(const a of [6,13,20]){
      b.rect(a-2,0,4,71,hex('#101218'));b.rect(a-1,0,1,71,hex('#6e746d'));
      for(let i=0;i<3;i++)b.rect(a-2+i,71+i,5-2*i,1,hex('#533d34'));
    }
    for(const v of [17,54,67]){
      b.rect(0,v-2,26,6,hex('#392726'));b.rect(0,v-2,26,1,hex('#aa8c66'));
      for(const u of [4,10,16,22])b.set(u,v,hex('#dabb8b'));
    }
    b.rect(9,39,9,10,hex('#392726'));b.blit(CHSIGN.lock,10,40);
    return b.canvas();
  });
  northPixel(x-15,y-77,30,3,'#101218');northPixel(x-14,y-77,28,1,'#655749');
  if(h)g.drawImage(gate,0,74-h,26,h,x-13,y-74,26,h);
}
function naveBack(s,X,Y,w){
  // Через первый скол видна каменная забутка, а не уже открытый ход.
  const {watch:{x,h},C}=NAVE;
  if(!G.taken.oldWatch&&X(x)>-10&&X(x)<w+10&&Y(-C)>0&&Y(-C)<V.h+h){
    const fill=made('nave-grout',()=>{
      const b=new Buf(17,h),r=TOMB.warm;
      b.rect(0,0,b.w,h,r[1]);
      for(let v=0;v<h;v+=8)for(let u=v%16?-4:0;u<b.w;u+=10){
        b.poly([u,v+2,u+8,v,u+9,v+6,u+2,v+7],r[2]);
        b.line(u+1,v+2,u+7,v,r[3]);
      }
      return b.canvas();
    });
    g.drawImage(fill,X(x)-8,Y(-C)-h);
  }
  for(const [x,h] of NAVE.braziers){
    const u=X(x),v=Y(-h);
    if(u< -120||u>w+120||v< -70||v>V.h+128)continue;
    naveSconce(u,v);
    const blue=x===514&&G.taken.dryNave;
    (blue?fireCold:fireSm).put(u,v-25,x*.13,.97);
    addLight(x,-h-37,124,blue?'#72dafa':WARM,.94+.061*Math.sin(G.ft*5+x),.25);
  }
  naveMachinery(s,X,Y,w);
  naveGate(s,X,Y);
  naveShade(s,X,Y);
}
// Скоба на перевязи движется с плечом героя, включая рывок и кувырок.
// Рисуем под спрайтом после вычисления позы этого кадра.
const NAVE_WRAP=['#da581a','#fbad32','#69341e','#cb8641','#764528','#3d271e','#dc9958','#664025'];
function naveTorch(SX,SY,j){
  const s=northR();
  if(!(s?.lit>0)||G.trans||P.state==='die'||!P.neck)return;
  const x=P.wx(P.neck[0])+j,y=P.wy(P.neck[1])+(P.lag||0)+(P.sink||0)+1;
  const swing=G.calm?0:rn(Math.sin(P.ph||0)*Math.min(1,Math.abs(P.vx)/60));
  const d=P.face,u=-d*(19+swing),v=-15+swing;
  g.save();g.translate(SX(x),SY(y));
  northLine(-2,-2,u-2,v-2,'#241811',4);
  northLine(-1,-1,u-1,v-1,'#77442a',2);
  northLine(-d,-2,u,v-1,'#d09950');
  // Медная скоба и два обруча на осмолённой головке.
  northLine(-7*d,-3,-3*d,-7,'#34261b',3);
  northLine(-7*d,-3,-3*d,-7,'#c38d51');
  for(let k=0;k<8;k++){
    const a=rn(k*.45)*d,w=k<3?4:3;
    northPixel(u+a-w-1,v+k,2*w+2,1,'#21160f');
    northPixel(u+a-w,v+k,2*w,1,NAVE_WRAP[k]);
  }
  fireSm.put(u,v+1,51.3,s.lit<5?.61:.82);
  addLight(x+u,y+v-6,166,'#ffa754',.82+.06*Math.sin(G.ft*9),.17);
  if(s.lit<8){
    northPixel(u-7,v-21,15,3,'#20120c');northPixel(u-6,v-20,rn(s.lit*13/8),1,'#f8ab45');
  }
  g.restore();
}
function naveShade(s,X,Y){
  if(!(s.duty>0)&&!s.salute)return;
  const x=s.salute?451:128,y=-NAVE.C;
  const u=X(x),v=Y(y);if(u< -81||u>V.w+81||v<0||v>V.h+80)return;
  if(s.watchman?.x!==x)s.watchman=new Actor(x,'draugr2',146,115,73,96);
  const a=s.watchman;
  const t=s.salute?3-s.salute:5.1-s.duty,k=smooth((t-.8)/.76);
  a.face=s.salute?1:-1;a.x=x;a.y=y;a.floor=()=>a.y;
  const dt=clamp(G.ft-(a.at??G.ft-1/60),0,.05);
  a.at=G.ft;if(dt)a.simCloth(dt);
  const p=pose({...D_IDLE,nod:k*16,ln:4*k,hy:2*k,ax:11,ay:8-6*k,
    ab:5,bx:6,by:5,wa:-50-31*k,wback:true});
  a.paint(p,'salute');
  g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.91*smooth(t*2)*smooth(s.salute||s.duty);
  g.translate(u,v);g.scale(a.face,1);g.drawImage(a.cv,-a.rx,-a.ry);g.restore();
  addLight(x,y-39,78,'#81e5e9',.8,.18);
}
function naveFront(s,X,Y,w,h){
  const t=G.calm?0:G.ft,a=Math.max(0,X(784)),z=Math.min(w,X(1432)),v=Y(-NAVE.B);
  if(a>=z||v<0||v>h+34)return;
  const hero=X(P.x),wave=s.ripple,top=v-23+rn(s.drain*17);
  g.save();g.beginPath();g.rect(a,v-32,z-a,33);g.clip();
  for(let i=a;i<z;i++){
    const u=i-X(784),d=Math.abs(i-hero),rim=top+rn(1.02*Math.sin(t*2.7+u/28)+.5*Math.sin(t+u/11)+wave*2.2*Math.sin(t*8-d*.18)*Math.max(0,1-d/94));
    g.globalAlpha=.58;northPixel(i,rim,1,v-rim,'#173540');
    g.globalAlpha=.72;northPixel(i,rim,1,1,'#87b6bd');
    g.globalAlpha=.47;northPixel(i,rim+1,1,2,'#386670');
    g.globalAlpha=.35;if(v>rim+11)northPixel(i,rim+11,1,v-rim-11,'#081622');
    if(u%11===5){g.globalAlpha=.58;northPixel(i+rn(Math.sin(u+t*2)*4),rim+4+rn(5*Math.sin(u+t)),4,1,'#77abb0');}
  }
  for(const [x,z,rise] of NAVE.steps){
    for(let j=0;j<5;j++){
      const b=rn(Math.sin(t*3+j*3)*4);
      g.globalAlpha=.41-j*.06;northPixel(X(x)+4+b,top+3+j*3,z-x-6,1,'#8ca5ab');
    }
  }
  for(const a of [910,1310])for(let i=0;i<7;i++){
    const n=rn(Math.sin(i+a+t*4)*6);g.globalAlpha=(7-i)*.084;
    northPixel(X(a)-6+n,top+2+i*3,9+i*2,2,'#94eaf7');
  }
  g.restore();
}

NAVE.places=()=>{
  const t=G.taken,{A,B,C}=NAVE;
  const hints=[
    ...NAVE.braziers.map(([x,h])=>[x,h,x===514&&t.dryNave?'Синий огонь':'Жаровня · зажечь факел','candle',1]),
    [1540,A,t.sunkenBell?'Короткий путь по цепи':'Погребальный колокол'],
    [NAVE_CORD,A+37,t.sunkenBell?'Пустые мостки':'Красный узел'],
    [NAVE_MILL,B,'Затвор водосброса'],
    [NAVE_VEIL,B,'Купель сестёр',t.combHome?'cold':t.comb?'trail':'bowl',4],
    [741,C,'Каменный сотник'],
    [405,C,t.shieldMarch?'Пустой пост':t['tale-bone']?'Поднять печать':'Приказ сотника',t.watchWords&&!t.shieldMarch?'trail':null,9],
    [1442,C,t.shieldMarch?'Открытая решётка':'Решётка · держит стража',t.shieldMarch?null:'lock',3]
  ];
  for(const q of northPrizes('bone'))if(!t[q.key])hints.push([q.x,q.h,q.k==='ore'?'Кусок руды':'Дар ворону']);
  if(t.sluiceRead&&!t.comb)hints.push([NAVE_COMB,B,'Блеск под саркофагом','wink',-1]);
  for(const l of NAVE.ladders)if(!l.hidden?.()){
    hints.push([l.x,l.h0,l.locked&&!t[l.id]?'Поднять засов снизу':'Подъём на ярус выше']);
    if(l!==naveChain)hints.push([l.x,l.h1,l.locked&&!t[l.id]?'Люк заперт снизу':'Спуск на ярус ниже']);
  }
  return hints;
};
