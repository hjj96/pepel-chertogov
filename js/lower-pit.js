'use strict';
/* Глубокий рудник. VI поверх откатки. В проломе VII есть два разных
   пола. Нижний видно с поезда, и в него можно спрыгнуть прямо с моста.
   На VIII бывшие спальни переходят в занятую пауками буровую. */
const PIT_SHAFT=2296;
const LOWER_PIT=(()=>{
  const A=715,B=405,D=299,C=40;
  const warm=AIRT('#b69c81',.8,'#180d09'),iron=AIRT('#a99a85',.84),
    dark=AIRT('#99877c',.85),green=AIRT('#88a9ac',.75,'#041816'),
    bronze=AIRT('#bb9676',.81,'#271106'),violet=AIRT('#9e959f',.82,'#100d17');
  const p=belowPlan('mine2',1036,1130,[
    [A,[
      ['ПЕРЕСЫЛЬНАЯ',468,152,warm,{hi:cave(A+138,13,81),skin:'lode'}],
      ['ЧУГУННЫЕ ЗУБЫ',1000,164,iron,{skin:'hall'}],
      ['ПАЛАТА ЗЕРКАЛ',2224,268,green,{hi:cave(A+246,19,74),skin:'gem',cam:12}],
      ['ГОРН АЛЬВИСА',2554,133,bronze,{skin:'hall'}],
      ['СВЕТОВОРОТ',2924,189,warm,{skin:'hall'}]
    ]],
    [B,[
      ['ЗАПАДНЫЙ ПРИЧАЛ',440,156,bronze,{hi:cave(B+138,16,92),skin:'lode',door:92}],
      ['МОСТ НАД ЖИЛОЙ',2386,214,dark,{hi:cave(B+183,25,885),lo:flat2(D),skin:'lode',door:92,cam:-8}],
      ['СТАНЦИЯ ШЕСТОЙ СМЕНЫ',2924,163,warm,{skin:'hall',short:['СТАНЦИЯ','ШЕСТОЙ СМЕНЫ']}]
    ]],
    [C,[
      ['ЛАМПОВАЯ',468,146,warm,{skin:'hall'}],
      ['ПУСТЫЕ НАРЫ',1024,133,iron,{skin:'hall'}],
      ['СТАРЫЕ ВЫРАБОТКИ',1628,202,violet,{hi:cave(C+193,8,194),skin:'gem'}],
      ['ЖЕЛЕЗНЫЙ КРОТ',PIT_SHAFT,216,dark,{hi:cave(C+197,17,381),skin:'lode'}],
      ['ПОГРЕБ ТРОЛЛЕЙ',2924,155,warm,{hi:cave(C+131,18,177),skin:'lode'}]
    ]]
  ],[[2746,B,A,'wood'],[1142,B,A,'chain',true],[174,C,B,'chain'],[2836,C,B,'wood',true]]);
  const t=p.tables,r=p.rooms[6];
  r.entryH=B;r.bot=D;r.pts.splice(-2,2,[r.x1,D],[r.x0,D]);
  const rail=floorLine('mine2-track',[[36,B],[584,B],[762,B+18],[969,B+12],[1076,B],[1220,B],[1450,B+38],[1560,B+39],[1780,B+11],[1994,B-8],[2230,B],[2924,B]]);
  const gaps=[[856,904],[1855,1905]],ties=[[460,gaps[0][0]],[gaps[0][1],gaps[1][0]],[gaps[1][1],2386]];
  // Ни одна ступня и ни одно колесо не попадут на несуществующий рельс.
  t.LEDGES.splice(1,1,slab('mine2-adit',r.x0,r.x1,D),
    slab('mine2-depart',36,464,B),slab('mine2-station',2382,2924,B),
    ...[[36,856],[904,1855],[1905,2924]].map(([x0,x1],j)=>({...rail,x0,x1,id:'mine2-rail'+j,solid:false,track:true})));
  const decks=[[1200,1512,A+65],[1240,1507,A+128],[1558,1720,A+128],[1788,2068,A+65],[1771,2010,A+128],
    [1058,1272,C+58],[1225,1461,C+116],[1422,1601,C+58]];
  for(const [x0,x1,h] of decks)t.LEDGES.push({id:'mine2-loft'+x0,x0,x1,h});
  for(const [x,h0,h1,k='wood'] of [[554,D,B],[2282,D,B],[1219,A,A+65],[1445,A+65,A+128],
      [2043,A,A+65],[1841,A+65,A+128],[1094,C,C+58],[1253,C+58,C+116,'chain'],[1441,C+58,C+116,'chain'],[1577,C,C+58]])
    p.ladders.push({id:'mine2-rungs'+x,x,h0,h1,k,hatch:false});
  const stamps=[659,811,897];
  const shaft=p.cuts.find(([a,,h])=>a===PIT_SHAFT&&h===C);
  t.WALLS=[...stamps.map(x=>({id:'striker'+x,x0:x-14,x1:x+14,h0:A,h1:A+130,soft:true,off:true})),
    {id:'pit-veil',x0:PIT_SHAFT-8,x1:PIT_SHAFT+8,h0:C,h1:shaft[3]}];
  t.RATS=[[257,A],[777,A],[1191,A],[1941,A],[2661,A],[379,B],[958,D],[1136,D],[2084,D],[2722,B],
    [201,C],[421,C],[744,C],[1143,C],[1848,C],[2781,C]];
  t.MISTS=[[618,969,A+14,34,.23,-7,84],[1077,2180,A+5,38,.22,6,105],[1536,1858,A+138,59,.19,-8,102],
    [712,1098,D+13,61,.19,-6,86],[1411,2250,D+25,41,.25,8,94],[318,1046,C+10,29,.19,-4,88],
    [1085,2170,C+7,51,.24,7,97],[2303,2826,C+12,42,.16,-7,74]];
  belowThings(p,A,'barrel:56,426,961,1784,2278,2779 crate+jar:454,710,2218,2532,2589,2880 sack:149,384,1252,1473,2250,2817 tar:742,988 blade:1026,2121 jar:2336,2625');
  belowThings(p,A+65,'crate+sack:1491 barrel:1810 jar:1387');
  belowThings(p,A+128,'jar:1406,1592,1984');
  // На причалах груз стоит за отбойниками, на всём пути состава колея свободна.
  belowThings(p,B,'bigcrate+crate:94,235,2776,2865 sack:128,2620 tar:204,2812 keg:56,2902');
  belowThings(p,D,'crate:501,631,1381,1999,2363 barrel:529,928,1169,1409,1777,2315 tar:985,1537,2042 bones:664,1928,2247 web:595,809,1439,1697,2123');
  belowThings(p,C,'barrel:53,227,457,997,2360,2750 jar:337,885,1518,2060,2388,2593,2722,2910 blade:651,971,1867,2412 crate+sack:311,585,1273,1818,2563,2693 bigcrate+crate:2147 bigcrate:2658 tar:774,1737,2085,2807 bones:1327,1896 web:553,1235,1403,1609,1704,2113 silkNest:617,1059,1368,2032');
  belowThings(p,C+58,'sack:1071 web:1214,1483 jar:1179');
  belowThings(p,C+116,'jar:1285,1317 bones:1359');
  const fires=[[182,A],[2668,B],[2458,C]];
  for(const [i,[x,h]] of fires.entries()){
    const f=northFires('mine2')[i];Object.assign(FIRES[f.i],{x,h});Object.assign(LANDS.mine2.fires[i],{x,h});
  }
  belowPortal('mine2','mine',99,A,154,M0,1).s='В верхнюю штольню';
  Object.assign(belowPortal('mine','mine2',154,M0,99,A,1),{s:'К синему фонарю',down:true});
  const low=(from,x,h,to,at,up,face=1)=>{
    const e=northTrail(from,x,to,at,face,h,up);
    e.s=from==='mine'?'В Ламповую':'К насосу';e.r=17;e.arch=true;e.down=from==='mine';
    e.when=()=>!!G.taken.dry;
    e.shut='Ход затоплен. Спусти воду в руднике';
  };
  // Возле самого насоса сидит водяник. Возвращаемся на край мостков.
  low('mine2',91,C,'mine',300,M4,-1);low('mine',214,M4,'mine2',91,C);
  belowPortal('mine2','web',338,A,NORTH.web.w-100,undefined,-1);
  Object.assign(LANDS.web.exits.find(e=>e.to==='mine2'),{at:338,up:A});
  belowPortal('mine2','burrow',2879,C,72,undefined,1);
  Object.assign(LANDS.burrow.exits.find(e=>e.to==='mine2'),{at:2879,up:C,face:-1});
  // Отодвигаем передний столб от восточной пары зеркал к стойке рамы.
  NEARS['mine2-r2']=[814,18,221];
  return Object.assign(p,{A,B,C,D,hooks:[],light:[],rail,gaps,ties,decks,stamps,shaft,trims:MINE.stone,
    cut:mineCut,room:(...a)=>pitRoom(...a),init:(...a)=>pitInit(...a),detail:(...a)=>pitFinish(...a),views:()=>pitViews(),ink:(...a)=>pitInk(...a)});
})();

/* В крепях видна фальцевая разметка смены. Шестая — зубило,
   седьмая — две колеи, восьмая — след кирки. */
function pitTablet(b,x,base,level,dir=0){
  const c=MINE.copper,m=HUE.iron;
  const w=dir?17:11;
  b.rect(x-w-1,base-9,w*2+3,17,MINE.deep);
  b.rect(x-w,base-8,w*2+1,15,m[1]);
  b.rect(x-w,base-8,w*2+1,1,c[3]);
  b.rect(x-w,base+6,w*2+1,1,c[2]);
  for(const d of [-1,1]){
    b.rect(x+d*(w-1),base-4,1,7,m[2]);
    b.set(x+d*(w-1),base-4,m[5]);
  }
  const u=x-dir*5-(level-7)*2;
  b.path([u-6,base-5,u-3,base+3,u,base-5],c[4]);
  for(let i=0;i<level-5;i++)b.rect(u+2+3*i,base-5,1,9,c[5]);
  if(dir){
    b.line(x+dir*6,base-1,x+dir*13,base-1,c[4]);
    b.path([x+dir*10,base-4,x+dir*13,base-1,x+dir*10,base+2],c[4]);
  }
}
// Каменные башмаки под крепью. Полосы меди загибаются за грани
// башмака, середина обвязки лежит под освещённым торцом стойки.
function pitShoe(b,x,y,w=20){
  const r=MINE.stone,c=MINE.copper,m=HUE.iron;
  for(let i=0;i<30;i++){
    const a=rn(w*.5+(i<5?2:i<17?0:Math.min(5,(i-17)*.7)));
    b.rect(x-a,y-30+i,2*a+1,1,u=>{
      const k=(u-x)/a;
      return r[i===0||i===20?6:i===6||i===19||i===29?0:k<-.64?1:k>.63?5:k>.28?4:3];
    });
  }
  b.rect(x-6,y-29,13,16,m[1]);b.rect(x-5,y-28,11,13,m[2]);
  b.path([x-4,y-26,x,y-22,x+4,y-26],c[3],2);
  b.path([x-4,y-22,x,y-18,x+4,y-22],c[4]);
}
function pitCollar(b,x,v,w){
  const m=HUE.iron,r=MINE.stone,c=MINE.copper;
  for(const d of [-1,1]){
    const u=x+d*w;
    upright(b,u,v+5,v+41,9,u,4);
    beam(b,u,v+31,u-d*27,v+3,8,u+1);
    beam(b,u,v+34,u-d*27,v+6,3,u+1,{r:m,k:3});
    cramp(b,u-7,v+32,15,7);
    cramp(b,u-8,v+3,17,8);
  }
  beam(b,x-w-6,v,x+w+6,v,11,x,{r,k:4});
  b.rect(x-w-6,v-6,w*2+12,1,c[4]);
  b.poly([x-15,v-8,x+15,v-8,x+9,v+11,x-9,v+11],m[0]);
  b.rect(x-9,v-6,19,14,m[2]);hammerSign(b,x,v,1.1,c);
}
function pitPassage(b,x,y,seed,side){
  deepDrift(b,x,y,58,66,seed,{vx:side*10,rail:side>0?0:1,far:2.5,lamp:0});
  const blue=side<0;
  for(const d of [-1,1]){
    upright(b,x+d*30,y-64,y,5,seed+d,3);
    cramp(b,x+d*30-3,y-50,7,5);
    cramp(b,x+d*30-3,y-8,7,5);
    const u=x+d*22;
    b.path([x+d*25,y-56,x+d*25,y-21,x+d*16,y-32],HUE.iron[1],3);
    b.line(x+d*25,y-57,x+d*16,y-49,HUE.iron[4],2);
    if(blue)druse(b,x+d*24,y-1,4,seed+d,{L:[4,14],r:MINE.gem,sp:42});
    else{
      for(let j=1;j<=6;j++)b.line(u-d*j*4,y-56,u,y-56+4*j,MINE.stone[4]);
      b.path([u,y-34,u-7*d,y-44,u-16*d,y-47,u-19*d,y-56],MINE.stone[6]);
    }
  }
  pitCollar(b,x,y-68,32);
  for(const d of [-1,1])pitShoe(b,x+d*30,y,12);
  hangLamp(b,x,y-62,9,{kind:blue?1:0});
}
// Оси на стойках и центры звёздочек должны совпадать во всех фазах тормоза.
// Верхняя ось продолжает цепь трёх пестов.
const PIT_DRIVE={x:545,z:LOWER_PIT.stamps[0]-76,h:78,top:116,guides:[97,120]};
function pitDriveFrame(b,y,a){
  const {x,z,h,top}=PIT_DRIVE;
  pitShoe(b,x,y-4);
  for(const u of LOWER_PIT.stamps){
    for(const d of [-1,1]){
      const q=u+d*31;
      upright(b,q,y-143,y-6,10,q,4);
      beam(b,q,y-78,u+d*18,y-110,9,q+12);
      pitShoe(b,q,y-5,16);
    }
    beam(b,u-36,y-139,u+36,y-139,13,u+71);
  }
  upright(b,x,y-h-8,y-5,10,139);beam(b,x,y-h,z,y-top,5,131);
  cramp(b,x-6,y-23,13,6);cramp(b,x-6,y-h-5,13,11);
  // Тяга тормоза уходит за корпус рукояти. Отдельная ступица на шпильках.
  beam(b,532,y-14,x,y-14,6,475);cramp(b,x-6,y-18,13,8);
  linkUp(b,x-6,y-h,y-14);
  for(const [j,u] of LOWER_PIT.stamps.entries()){
    // Боёк проходит под нижней направляющей даже при остановленном прессе.
    stampFrame(b,u,y,1130+u,PIT_DRIVE.guides);
    b.rect(u-11,y-145,23,9,HUE.iron[1]);
    cramp(b,u-12,y-144,25,6);
    b.rect(u-9,y-139,19,3,MINE.deep);
    cramp(b,u-29,y-125,11,11);cramp(b,u+19,y-121,19,11);
    feedChute(b,u+(j===2?36:-36),y-43,j===2?-1:1);
  }
  pitMasonry.supply(b,a,LOWER_PIT.stamps[0]-24,y,z);
  cramp(b,z-7,y-top-5,15,12);
  pitMasonry.eye(b,968,y-142,24,0,.088);
}
function pitRoom(b,r,i){
  const p=LOWER_PIT,U=p.U,a=r.x0,z=r.x1,y=U-r.bot,t=U-r.top;
  if(i===0)p.hooks.length=p.light.length=0;
  const store=MLAMP.length,shine=GLEAM.length;
  try{
    inTone(MINE.stone,()=>{
      const c=MINE.copper,m=HUE.iron;
      if(r.skin==='hall'){
        facedWall(b,a-4,z+3,y,t-3,1911+i,{lo:1.55,h:20});
        pitMasonry.hall(b,r,y,t,i);
      }else if(i!==6&&i!==2&&i!==10)minedWall(b,r,419+i,{lo:1.47,dim:.31});
      switch(i){
      case 0:{
        oreVein(b,[[47,y-121],[146,y-94],[185,y-101],[227,y-74],[329,y-84]],10,110);
        pitPassage(b,99,y-4,971,-1);pitPassage(b,338,y-4,973,1);
        const lid=cribwork(b,{x0:a-7,x1:z+12,y:[[a,y-96],[225,y-106],[396,y-98],[z,y-98]],base:y-5,
          seed:761,posts:[[51,199],[148,561],[220,481],[288,483],[383,485],[464,462]],joints:[220,383]});
        for(const x of [187,424])hangLamp(b,x,rn(lid(x)),21);
        pitTablet(b,220,y-61,6,1);
        spade(b,280,y-4,8);pickAxe(b,300,y-4,-13);pail(b,404,y-5);
        oreHeap(b,46,y-4,24,12,611,{poor:1});
        druse(b,245,y-102,4,331,{a:91,L:[7,15],r:MINE.amber});
        break;
      }
      case 1:{
        for(const x of [589,729,853,952]){
          const scale=x===729?68:x===589?45:59;
          stepArch(b,x,y-18,38,scale,569+x,{t:7,kw:7,fill:(u,v)=>{
            const k=clamp(1-(y-v-15)/scale-Math.abs(x-u)/50,0,1);
            return mix(MINE.deep,x===853?c[3]:c[2],k*k);
          }});
          for(const d of [-1,0,1])b.rect(x+d*9-1,y-59,3,41,m[1]);
          b.rect(x-20,y-18,41,4,m[3]);
        }
        pitDriveFrame(b,y,a+12);
        break;
      }
      case 2:{
        pitMirrorsRoom(b,r,y);
        // Левый и правый стан сходятся под прогонами. Ни подвес,
        // ни шлиц оси не закрыты подкосом со стороны зеркала.
        for(const [x,d] of [[1173,1],[1530,-1],[1748,1],[2088,-1]]){
          const q=x+12*d;
          pitShoe(b,x,y-5,33);
          for(const [k,L] of [[219,54],[128,39],[65,38]]){
            const v=y-k;
            beam(b,q,v+45,q+d*L,v+10,9,q+k);
            beam(b,q,v+28,q+d*16,v+10,6,q+k+1);
            cramp(b,q-6,v+41,13,7);
            beam(b,x-18,v+9,x+18,v+9,9,x+k);
            cramp(b,x-9,v+3,19,12);hammerSign(b,x,v+9,.8,c);
          }
        }
        break;
      }
      case 3:{
        for(const d of [-1,1]){
          const u=2386+68*d;
          facedPost(b,u,y-5,24,112,u);
          beam(b,u,y-72,2386+d*22,y-114,12,u);
        }
        beam(b,2304,y-114,2468,y-114,14,1371,{r:MINE.stone,k:4});
        pitMasonry.hearth(b,a+12,z-12,y);
        dwarfHearth(b,2386,y-5,871);
        for(let i=-14;i<=14;i++){
          b.set(2386+i,y-17,Fire.pal[i%3===0?2:0]);b.set(2386+i,y-16,Fire.pal[i%4===0?3:1]);
        }
        whetWheel(b,2484,y-4);hammerSign(b,2386,y-80,1.44);
        gleam(2386,p.A+23,106,'#ff8b38',.94,.37);
        break;
      }
      case 4:{
        deepDrift(b,2746,y-8,83,101,43,{rail:0,lamp:0,vx:0});
        // Балка кончается в чугунных гнёздах на гранёных опорах Световорота.
        pitCollar(b,2746,y-118,52);
        for(const x of [2694,2798])pitShoe(b,x,y-4,20);
        beam(b,2659,y-119,2836,y-119,10,906);
        for(const x of [2659,2836]){
          const d=x<2746?1:-1;
          b.rect(x-7,y-126,15,14,m[0]);cramp(b,x-6,y-125,13,12);
          b.rect(x+6*d-1,y-124,3,10,TIMB[3]);
          pitMasonry.pin(b,x-3*d,y-122);pitMasonry.pin(b,x-3*d,y-116);
          b.rect(x-6,y-101,13,18,MINE.stone[1]);
          b.rect(x-5,y-100,11,16,MINE.stone[2]);
          b.rect(x-5,y-84,11,1,MINE.stone[5]);
          hammerSign(b,x,y-93);
        }
        for(const d of [-1,1]){
          const x=2746+d*52;
          beam(b,x,y-118,x,y-5,8,x);
          beam(b,x,y-88,x-d*27,y-115,5,x);
          pitMasonry.bracket(b,x-d*15,y-85,11,0,-d);
          cramp(b,x-5,y-124,11,11);
          cramp(b,x-5,y-15,11,6);
        }
        pitTablet(b,2746,y-117,7,-1);
        break;
      }
      case 5:case 6:case 7:pitRailRoom(b,r,y,i);break;
      default:pitOldRoom(b,r,y,i);
      }
      if(i!==6)dirtFloor(b,a-1,z+1,r.lo,639+i);
      if(i===5||i===7)railbed(b,i===5?287:a,i===5?z:2559,p.rail.at,204+i);
      pitDusk(b,r,{top:20,side:16,k:.41,e:.21});
    });
  }finally{
    p.hooks.push(...MLAMP.splice(store));p.light.push(...GLEAM.splice(shine));
  }
}
function pitFinish(b,f){
  const p=LOWER_PIT;
  pitLintel(b,p.shaft);
  for(const [x,z] of [[288,856],[904,1855],[1905,2559]])nearRail(f,x,z,p.rail.at);
  for(const {x,h1} of p.ladders.slice(0,4)){
    const y=p.U-h1;
    for(const d of [-1,1]){
      const u=x+d*14;
      b.rect(u-2,y-2,5,5,HUE.iron[1]);b.rect(u-2,y-3,5,2,HUE.iron[4]);
    }
  }
  // Небольшие включения металла в срезе. Окно восьмого яруса
  // пробито прямо над древним забоем.
  for(const [x,h,w] of [[137,p.A-42,40],[2169,p.A-51,74],[723,p.C+216,110],[2471,p.C+234,91]]){
    const y=p.U-h;
    oreVein(f,[[x-w,y+8],[x-8,y-5],[x+w/2,y+7],[x+w,y-4]],7,71+x,{dim:.38});
  }
}
function pitViews(){
  const p=LOWER_PIT;
  const sheet=(b,k,v,base,up=0)=>({cv:b.canvas(),k,v,base,up});
  const crystals=[
    ...vaultDistance.vein(sheet),
    sheet(gemMid(813,603,526,444),.37,.52,526),
    sheet(gemNear(757,647,566,792),.59,.72,566,-14)
  ];
  VIEWS[p.rooms[2].id]=crystals;
  VIEWS[p.rooms[6].id]=pitBridgeView(sheet);
  VIEWS[p.rooms[10].id]=crystals.slice(0,3);
}

/* Три станка питаются общим валом. Удара ждём в темпе цепи.
   В любой момент под отдельным пестом уязвимы и цверг, и рыцарь. */
function pitStamps(s,dt){
  const p=LOWER_PIT,t=s.clock,a=p.A;
  s.brake=Math.max(0,s.brake-dt);
  const old=t.speed;t.speed=clamp(old+dt*(s.brake>0?-1.65:1.65),0,1);
  if(old===0&&t.speed>0&&Math.abs(P.x-743)<340)snd('chain',776,.7);
  // Цепь за один оборот проходит окружность ведомой звёздочки.
  t.t+=dt*t.speed;t.s=t.t*TAU*11/STAMPT;
  for(const q of s.stamps){
    const was=q.y;
    q.p=((t.t-.83*q.i)/STAMPT%1+1)%1;
    const h=stampRise(q.p);
    q.y=STAMPUP*lerp(1,h,t.speed);q.jar=Math.max(0,q.jar-7*dt);
    const free=q.y+STAMPB,down=q.y<was-.15;
    wallBy('striker'+q.x).off=free>41;
    const d=Math.hypot(P.x-q.x,P.y+a);
    for(const o of [P,...G.foes]){
      if(o.dead||o.fly||o.state==='statue'||Math.abs(o.x-q.x)>32||Math.abs(o.y+a)>82)continue;
      if(o===P&&o.state==='die')continue;
      if(o!==P&&Math.abs(o.y+a)>12)continue;
      q.cd=(q.recent.get(o)||0)>s.time;
      pressOn(o,q,free,down,o.big?56:o===P?42:40,a);
      if(q.cd===.3)q.recent.set(o,s.time+.32);
    }
    if(d>302)continue;
    if(q.p>.57&&q.p<.66&&t.speed>.6&&Math.random()<dt*27)part(q.x+rnd(-14,14),-a-free,0,14,.45,pick(C.dust),{g:320,floor:false});
    if(was>2&&q.y<.6){
      q.jar=1;const k=clamp((311-d)/231,0,1);
      snd('slam',q.x,.73*k);snd('clang',q.x,.43*k);shake(2.6*k);
      if(d<86)buzz('hit');
      for(const v of [-1,1])FX.dust(q.x+v*16,6,11,45,-a);
      for(let i=0;i<10;i++)part(q.x+rnd(-14,14),-a-3,rnd(-85,85),rnd(-122,-22),rnd(.25,.68),pick(MINE.copper.slice(2)),{g:436,floor:false});
      smite(q.x-16,q.x+16,-a-19,-a+5,1,2.1,null,{foe:true});
    }
  }
}
function pitBrake(s){
  if(s.brake>.6)return;
  for(const f of G.foes)if(f instanceof Dvergr&&!f.dead&&f.dist()<350&&['idle','chase','alert'].includes(f.state)){
    f.chainT=G.ft;f.cool=Math.max(f.cool,.67);foeFeels(f,'doubt',.69,5);
  }
  s.brake=9.5;snd('chain',534,.97);snd('rumble',653,.62);
  FX.sparks(534,-LOWER_PIT.A-32,1,9);
  northTell('Песты идут вверх. Беги, пока цепь не натянулась.',3.1);
}
function pitLever(X,Y,w,x,h,angle,live=false,light=null){
  const u=X(x),v=Y(-h),dx=rn(Math.sin(angle)*22),dy=rn(Math.cos(angle)*22);
  if(light)addLight(x+dx,-h-13-dy,67,light,.77,.25);
  if(u<-50||u>w+50||v<0||v>V.h+62)return;
  const c=live?'#ffd66e':'#c88340';
  northPixel(u-8,v-16,16,16,'#1c1513');northPixel(u-6,v-13,12,12,'#584738');
  northPixel(u-5,v-12,9,2,'#907357');
  for(const d of [-1,1])northPixel(u+d*4,v-8,1,2,'#dfba8b');
  // northLine ставит квадрат от левого верхнего угла. Центры
  // стержня, шарнира и красной головки лежат на одной оси.
  const a=v-13,t=u+dx,z=a-dy;
  northLine(u-2,a-2,t-2,z-2,'#241e19',5);
  northLine(u-1,a-1,t-1,z-1,'#68533d',3);
  northLine(u-1,a-1,t-1,z-1,'#ad9875',2);
  const x0=rn(u+.76*dx),y0=rn(a-.76*dy);
  for(const [off,r,col] of [[0,2,'#69401f'],[-1,1,'#ce9653']]){
    const b=rn(dy*.106),l=rn(dx*.106);
    northLine(x0-b-1,y0-l+off,x0+b-1,y0+l+off,col,r);
  }
  northPixel(u-4+dx,v-17-dy,9,8,'#261512');northPixel(u-3+dx,v-16-dy,7,6,'#81391d');northPixel(u-2+dx,v-16-dy,5,3,c);
  northPixel(t-1,z+2,3,3,'#894c24');
  northPixel(t-1,z+3,3,1,'#d89451');
  northPixel(t-2,z-3,3,1,'#ffe19a');northPixel(t+1,z+2,2,1,'#ac5b29');
  northPixel(u-4,a-2,9,5,'#241912');northPixel(u-2,a-3,5,7,'#241912');
  northPixel(u-2,a-2,5,5,'#824322');northPixel(u-2,a-2,4,2,c);
  northPixel(u-1,a-1,2,2,'#432817');northPixel(u-1,a-1,1,1,'#f1cd89');
}
// В Разломе тесный замах проходит мимо настила, в глубину.
// У кирки оставляем врезание в породу. Молот стража опускается
// бойком на источник двух волн, в 66 клетках от ног.
function pitGrip(f){
  // Отведённый снизу молот срывает предохранитель. Силу удара
  // принимает топка, до следующего выпуска пара остаётся меньше.
  if(f instanceof Copper){
    const parry=f.parried;
    f.parried=function(line){
      const scoop=this.state==='atk'&&this.atk===CGA.scoop;
      parry.call(this,line);
      if(scoop){
        this.heat=Math.min(1,this.heat+.31);this.valveT=G.ft;
        this.steam(7);snd('hiss',this.x,.47);
      }
    };
  }
  f.rigging=function(p){
    if(p.rot){northLaid(this,p);return;}
    if(this.valveT!=null&&this.state==='stun')p.vent=.55*(1-smooth((G.ft-this.valveT)/.57));
    if(['idle','chase','alert'].includes(this.state)){
      if(this.shadeT!=null){
        const t=G.ft-this.shadeT,u=smooth(t/.14)*(1-smooth((t-.35)/.27));
        p.bx=lerp(p.bx,8,u);p.by=lerp(p.by,-7,u);p.op2=u;p.nod+=12*u;
      }else if(this.chainT!=null){
        const t=G.ft-this.chainT,u=smooth(t/.18)*(1-smooth((t-.33)/.29));
        p.nod-=34*u;p.ax-=5*u;p.wa-=18*u;p.by-=4*u;
      }
    }
    if(this.state==='atk'&&this.atk===CGA.smash){
      const u=smooth((this.t-.86)/.10)*(1-smooth((this.t-1.42)/.26));
      p.ln=lerp(p.ln,10,u);p.hx=lerp(p.hx,6,u);p.ax=lerp(p.ax,10,u);
    }
    const k=this.L.k||1,[,,,y]=spineOf(p,k),s=Math.sin(p.wa*RAD);
    if(!(this instanceof Miner))p.ay=Math.min(p.ay,(-11-y)/k);
    if(s>.5&&!p.dig)p.flat=Math.max(p.flat||0,smooth((s-.5)/.4));
  };
  return f;
}
// Берём конец восковой свечи у рисунка шлема. У стоящего на земле
// шахтёра есть второй буфер для ног, он не должен менять координаты.
function pitHelmet(a){
  const fx=a.L.fx;
  a.L={...a.L,fx:{...fx,head(b,on,p,h){
    const c=fx.head(b,on,p,h);
    if(b===a.buf)a.hatWick=p.wick?c:null;
  }}};
  a.glim=()=>{
    if(!a.hatWick||a.dead)return null;
    const [u,v]=a.hatWick,x=a.lastP.flip?a.ox*2-u:u;
    return [a.wx(x),a.wy(v-3)+(a.lag||0),58,MINE.lamp,.86+.06*Math.sin(G.t*13+(a.home||a.x)),.3];
  };
  return pitGrip(a);
}
function pitInit(s,foes){
  const p=LOWER_PIT,{A,B,C,D}=p;
  s.clock={t:.16,s:0,speed:1};s.brake=0;s.switchHit=0;
  s.stamps=p.stamps.map((x,i)=>({x,i,y:0,p:0,jar:0,recent:new WeakMap()}));
  pitStamps(s,0);
  foes.push(pitHelmet(new Miner(612,{on:A,keepTo:[517,979]})),pitGrip(new Dvergr(858,{on:A,keepTo:[510,993]})));
  pitMirrorsInit(s,foes);pitTrainInit(s,foes);pitOldInit(s,foes);
}
function pitCut(s,x0,x1,y0,y1,w,o,dir,seen){
  const {A}=LOWER_PIT;
  const inReach=(x,h,n=24,r=9)=>x0<=x+r&&x1>=x-r&&y1>=-h-n-12&&y0<=-h-n+13;
  let n=smiteBrood(x0,x1,y1,w,o,y0,dir,seen);
  if(inReach(532,A)&&!s.brake){pitBrake(s);n++;}
  n+=pitMirrorHit(s,inReach,seen);
  n+=pitRailHit(s,inReach,w,o);
  const q=wallBy('pit-veil');
  // Удары проверяются по тем же рядам и столбцам, что занимает камень.
  const hit=!q.off&&x1>=q.x0&&x0<q.x1&&y1>=-q.h1&&y0<-q.h0;
  n+=pitDrillHit(s,inReach,w,o,hit?clamp((y0+y1)/2,4-q.h1,-q.h0-4):null);
  return n;
}
function pitPrompt(s){
  const {A}=LOWER_PIT;
  if(northNear(532,A))return {x:532,s:s.brake?'Зубья на тормозе':'Потянуть за тормоз',run:()=>pitBrake(s)};
  return pitMirrorPrompt(s)||pitRailPrompt(s)||pitOldPrompt(s);
}
function pitStep(s,dt,active){
  pitStamps(s,dt);pitMirrorStep(s,dt,active);pitTrainStep(s,dt,active);pitOldStep(s,dt,active);
}
Object.assign(LANDS.mine2,{
  back(X,Y,w,dt,SX,SY){
    const p=LOWER_PIT,s=northR();
    belowLamps(X,Y,w);drawLamps(X,Y,w,p.hooks,p.light);
    drawStamps(X,Y,X,Y,w,p.A,s.stamps,s.clock,PIT_DRIVE.guides);
    const {x,z,h,top}=PIT_DRIVE;
    if(onScreen(X((x+z)/2),w,44)&&Y(-p.A)>0&&Y(-p.A)<V.h+140){
      const drive=s.clock.s;
      g.save();g.translate(X(x),Y(-p.A-h));g.rotate(-Math.atan2(top-h,z-x));
      for(const d of [-1,1])layChain(0,Math.hypot(z-x,top-h),d*11,d*drive);
      g.restore();
      whirl(cogWheel(12,9,1),X(z),Y(-p.A-top),drive/11);
      whirl(cogWheel(12,9,1),X(x),Y(-p.A-h),drive/11);
    }
    pitLever(X,Y,w,532,p.A,-.68+1.36*smooth(1-s.clock.speed),s.brake>0);
    pitMirrorsDraw(s,X,Y,w,SX,SY);pitRailBack(s,X,Y,w,SX,SY);pitOldDraw(s,X,Y,w);
    if(Math.abs(X(2386))<w+70&&Math.abs(Y(-p.A))<V.h+105){
      for(const i of [-1,0,1])fireSm.put(X(2386)+i*8,Y(-p.A)-16,67+i*.19,i?.69:.96);
    }
    sagaBehind(X,Y,w,dt,SX,SY);
  },
  front(X,Y,w,dt,SX,SY,...args){
    pitRailFront(northR(),X,Y,w,SX,SY);
    sagaFront(X,Y,w,dt,SX,SY,...args);
  }
});
