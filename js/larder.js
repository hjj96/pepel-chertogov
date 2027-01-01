'use strict';
/* Чердак, коптильня и трапезная — три этажа одной кухни. Шахта справа
   связывает тельфер и запертую кладовую. К леднику ведёт левый лаз.
   Два люка отпираются снизу и запоминаются после отдыха. */
const LARDER=(()=>{
  const A=626,B=320,C=18,d=LANDS.burrow;
  const flour=AIRT('#d6bea6',.72,'#190f0c'),oak=AIRT('#c9b396',.72,'#1c120f'),
    salt=AIRT('#b6c8d8',.72,'#070e1b'),fire=AIRT('#ddac87',.73,'#240f05'),
    root=AIRT('#99b7ac',.83,'#080e10'),coal=AIRT('#b99a8b',.85,'#170807'),
    /* В трапезной светят только огонь под котлом и факелы: стены уходят в тень. */
    dusk=AIRT('#8e7c6a',.8,'#150d0b');
  const p=belowPlan('burrow',935,1028,[
    [A,[
      ['КРЫСИНАЯ НОРА',363,167,root,{skin:'rock',hi:cave(A+141,19,341)}],
      ['ХЛЕБНАЯ ДОСКА',863,204,flour,{hi:bay(383,160,A+183,21)}],
      ['ПЕКАРЬ СПИТ',1420,219,oak,{hi:dome(883,1420,A+151,68)}],
      ['МЕДНАЯ ПОСУДНАЯ',1932,196,fire,{hi:bay(1440,164,A+161,35)}],
      ['КОЛОДЕЦ',2450,208,salt,{hi:dome(1952,2450,A+159,49)}]
    ]],
    [B,[
      ['ЛЕДНИК',505,172,salt,{skin:'rock',hi:cave(B+154,14,414)}],
      ['СОЛИЛЬНЯ',987,201,flour,{hi:bay(525,155,B+176,25)}],
      ['КОПТИЛЬНЯ',1530,184,coal,{hi:dome(1007,1530,B+136,48)}],
      ['СПОР У ОЧАГА',2225,222,fire,{hi:dome(1550,2225,B+163,59)}],
      ['МЯСНОЙ ПОДЪЁМНИК',2507,193,oak,{hi:bay(2245,130,B+162,31)}],
      ['ЗАКРОМ ЛЕЙВА',2736,148,flour,{hi:dome(2527,2736,B+110,38)}]
    ]],
    [C,[
      ['ПОД КОРНЯМИ',366,156,root,{skin:'earth',hi:cave(C+133,13,742)}],
      ['СЫРОВАРНЯ',891,204,flour,{hi:bay(386,168,C+153,51)}],
      ['ЗА СКАТЕРТЬЮ',1420,189,oak,{hi:bay(911,249,C+157,32)}],
      ['ПРЯНОСТИ',2010,208,root,{hi:dome(1440,2010,C+154,54)}],
      ['ЖЕРНОВА',2610,214,coal,{hi:bay(2030,214,C+166,48)}],
      ['УГЛИ В ПОДПЕЧЬЕ',3059,178,fire,{hi:dome(2630,3059,C+140,38)}],
      ['ОЧАГ ВЕЛИКАНОВ',3744,249,dusk,{hi:dome(3079,3744,C+177,72)}]
    ]]
  ],[[2364,B,A,'chain'],[1248,B,A,'wood',true],[150,C,B,'wood'],[1088,C,B,'chain',true]]);
  // В поле зрения по возможности попадает весь подъёмник.
  // На узком экране у ног оставляем место для полосы боя.
  Object.defineProperty(p.rooms.at(-1),'cam',{get(){
    return clamp(Math.min(191,V.h-39)-V.gy,10,35);
  }});
  const t=p.tables,rat=2954,mousehole=2938;
  t.RATS=[[265,A],[457,A],[649,A],[814,A],[1138,A],[1328,A],[1761,A],[2038,A],[2261,A],
    [89,B],[270,B],[427,B],[874,B],[1133,B],[1588,B],[1956,B],[2209,B],[2404,B],[2654,B],
    [67,C],[112,C],[201,C],[334,C],[553,C],[739,C],[812,C],[1030,C],[1282,C],[1598,C],[1926,C],[2137,C],[2627,C],[rat,C]];
  t.MISTS=[[67,343,A+23,37,.21,10,77],[426,851,A+104,51,.14,-9,71],[1067,1246,A+18,36,.12,-11,53],
    [1511,1814,A+123,35,.11,-9,72],[2028,2380,A+34,66,.2,9,92],
    [49,486,B+20,36,.33,6,81],[776,956,B+54,51,.11,11,45],
    [1037,1494,B+39,79,.34,-6,57],[1110,1488,B+122,74,.28,10,94],[1644,1975,B+118,42,.14,9,78],
    [2266,2476,B+38,53,.13,-6,71],[62,313,C+19,27,.22,6,58],[1126,1331,C+16,35,.15,-11,56],
    [1585,1945,C+114,42,.11,-9,41],[2043,2529,C+59,71,.16,9,75],[2648,3029,C+18,31,.32,-8,104],
    [3137,3667,C+111,78,.17,12,100],[3261,3501,C+14,21,.14,-8,55]];
  const steps=[
    [439,498,A,31],[517,773,A,64],[2046,2101,A,33],[2116,2263,A,65],
    [827,934,B,64],[750,807,B,32],[584,641,B,34],
    [1190,1292,C,30],[1539,1627,C,30],[1652,1731,C,61],[1750,1860,C,62],[1876,1927,C,30]
  ];
  for(const [a,z,h,v] of steps)t.LEDGES.push({id:'cook-'+a,x0:a,x1:z,h:h+v});
  t.WALLS=[{id:'dry-room',x0:2509,x1:2525,h0:B,h1:B+75}];
  // Припасы лежат там, где их берут в руки. Пустая земля нужна для
  // боя, свободные края досок — для приземления и движения створок.
  belowThings(p,A,'barrel:284 sack:312,577,978,1321,2284 crate+jar:407 bigcrate:673 jar:1004,1471,1893,2333');
  belowThings(p,A,'flagon:933,1380,1519,1691,1843,1995 platter:1034,1785');
  belowThings(p,A+31,'jar:468');
  belowThings(p,A+64,'loaf:563,613 flour:741');belowThings(p,A+65,'barrel:2232 sack:2194');
  belowThings(p,B,'amphora:67,451,1037,2598 keg:216,876 cellar:661 sack:412,1214,1186,2320,2423,2681,2707');
  belowThings(p,B,'flagon:500,712,1598,1818,2137 jar:2284 urn:1486,98 plum:2557');
  belowThings(p,B+64,'jar:903');belowThings(p,B+34,'platter:601');
  belowThings(p,C,'puff:67,251,337,1337,1450,2530 sack:216,1057,1307,1586,2390,2459');
  belowThings(p,C,'barrel:426,937,1695,2644,3012 crate+jar:455,2302 amphora:1807,2496 platter:1023,2868');
  belowThings(p,C,'flagon:500,857,1150,1388,1499,2094,2583');
  belowThings(p,C+30,'plum:1255');belowThings(p,C+61,'jar:1680');belowThings(p,C+62,'plum:1778');
  for(const [i,h] of [A,B,C].entries()){
    const f=northFires('burrow')[i];FIRES[f.i].h=h;d.fires[i].h=h;
  }
  belowPortal('burrow','mine2',86,A,2879,LOWER_PIT.C,-1);
  belowPortal('burrow','ford',3689,C,91,undefined,1);
  Object.assign(LANDS.mine2.exits.find(e=>e.to==='burrow'),{at:86,up:A,face:1});
  Object.assign(LANDS.ford.exits.find(e=>e.to==='burrow'),{at:3671,up:C,face:-1});
  d.nums.FOGX=3162;d.after=buildPassage;
  Object.assign(CHLAND.burrow,{tap:larderSelect,end:3462,floor:C,up:23,foe:SAGA_TITLES.cook});
  // В тельферной и у жерновов передний ряд идёт по внешним стойкам.
  NEARS['burrow-r0']=[496,23,160];NEARS['burrow-r6']=[508,24,142];NEARS['burrow-r9']=[256,17,155];
  NEARS['burrow-r12']=[483,27,147];NEARS['burrow-r14']=[546,22,146];NEARS['burrow-r15']=[866,18,169];
  // Крысы уже бегут во время высветления экрана у последнего костра,
  // когда сама кухня ещё ждёт окончания перехода.
  const upd=d.upd;
  d.upd=dt=>{upd(dt);galleyRat(northR());};
  return Object.assign(p,{A,B,C,rat,mousehole,steps,init:larderInit,room:larderRoom,detail:larderDetail,views:larderViews,ink:larderInk,legend:larderLegend,places:larderPlaces});
})();
Object.assign(LANDS.burrow,{
  back(X,Y,w,dt,SX,SY){
    larderBack(northR(),X,Y,w);belowLamps(X,Y,w);sagaBehind(X,Y,w,dt,SX,SY);
  },
  front(X,Y,w,dt,SX,SY,show,vis){
    larderFront(northR(),X,Y,w);sagaFront(X,Y,w,dt,SX,SY,show,vis);
  },
  broke(p){larderBreak(northR(),p);},
  smite(...args){return sagaSmite(...args)+larderCut(northR(),...args);}
});
