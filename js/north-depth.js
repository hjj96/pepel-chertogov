'use strict';
/* Тот же слой вещей, что на тракте. В записи можно поставить вторую вещь
   на крышку ящика (через +) или поднять всю связку на помост (через /).
   Не рисовать эти предметы на заднике: огонь, сколы, крен и обломки живые. */
const NORTH_PLACES = {
  refuge: 'barrel+urn:131,489 barrel:1708 sack:1735 bigcrate:283 jar:651,963,2004 crate:315 dummy:1867 urn:1901,1980',
  ring: 'blade:423 jar:453 urn:749 rack:990',
  inn: 'lamp:131 roadFence:309,353 barrel:406 jar:435 keg:594 crate:632 urn:814/63 keg:733/63 barrel:1172 tar:1207 roadFence:1076,1120 sapling:1257 puff:1416 bones:1470 cross:1498 blade:1517 rack:1628 lamp:1842 barrel:1987/36 tar:2114 bigcrate+crate:2182 sack:2213 bones:2250 head:2454 cross:2463,2477 blade:2501 sack:2654 keg:2669 barrel:2776 roadFence:3198,3242 bigcrate+sack:3373 rack:3514/76 urn:3630/76 tar:3695 crate:3798 crate+jar:3894/89 bones:4063 lamp:4104 keg:4269 barrel:4321 bigcrate+crate:4354 tar:4623 rack:4766 sack:4803 lamp:5000 ward:5102 cross:5290 bones:5305 blade:5470,5491,5626,5735,5912,6250,6522,6673,7052 head:5500,5650,5885,6086,6178,6447,6698,6913 urn:5786,6112,6325/63,6583,6835,7084 bones:6022,6374,6481,6701,6972 ward:7203',
  harvest: 'roadFence:299,343,696,1832,1876,2450,4590,4634 sack:550/40,927,1179,1204,1677/58,2820/49,4304,5320 jar:541,1000,1036,1391/75,2350,2897/49,3128,3524,4946 amphora:2044,3326,3898,3983 barrel:1090,2380,3158,4015 tar:1910,3387,4345,5048 bones:4522 blade:4920,5141,5701 bones:1714/58,2731,6077 cross:1640,4456,5159 puff:963,2503,3854,5426',
  barrows: 'head:354,480,508,581,747,1188,1230,1559,1858,2143,2216,2421,2519,3217,3621,3685,3805,4040,4362,4558 cross:333,456,528,768,1167,1210,2124,2178,2497,2541,2761,3261,3520,3786,3768,4130,4676 blade:375,1092,1601,2297,2750,2886,4604 urn:558,1561/53,2444,2942,3216/98,3772,4104/51,4583 bones:303,1324,1591,2328,2980,3149,4334,5371,5663 candela:1031,1495,1925,2717,3062/98,3490,4176,4782 ward:137,1345,2330,2912,3656,4752,5188,5684',
  wild: 'sapling:367,875,1283,1467,2229,2271,2954,3048,3848,4003,4495,4986,5188,5798,6184 puff:438,667,734,1092,1168,1321,1506,1742,1934,2580,2911,3808,3882,4557,5383,5416,5535,5871 bones:1602,956,1024/99,1766/102,2829,3490,4206/104,4330/104,4390,4680,5311,5700,5908 crate+jar:1061/99,2019/92 rack:3004,3382 sack:1274/115,4260/104 urn:1903/92,1442/115,5239,5650/84 barrel:2495,3213,3285 lamp:2002,2612,3132,4106 tar:3245,3728 blade:994,2295,5221 crate:3584,5021,6226 web:1772,5451,5505,6060',
  web: 'puff:288,600,779,1066,1189,1512,1590,2127,2694,3405 bones:338,717/59,854,968/126,1228/58,1335,1552,1953,2181/84,2394/151,2472,3001/64,3281,3992 jar:1027,925/126,1303/126,1515/58,2647/82,1599/130,2810/156,3088/153 lamp:1880,2518 web:821,750/59,1450/58,2268/84,2477/151,3068 sack:1036/59,1569/130,1885/134,2167,2388/84,2850/156 blade:371,1390/126,1995/134,2510/82,2892,3148/64 urn:1184/58,2318,2506/151,2953/153 crate:963/59,2346/84,2756/82,3035 sapling:994,2216,2847,3619',
  mine2: 'crate+sack:289,603/50,732/119,1083/50,1541/56,1612/120,2422,3765/67,4070/134 bigcrate+crate:568,1013,1204/50,1909/56,2302,3670,4206/67 barrel:348,621,907/119,1307,1514/56,2448,2901,3330,3818/67,3956/134,4430 tar:645,972/50,1430,1844/56,3333,4102/67 lamp:411,723/50,1139,1718/120,1777,2125,2684,3165,3874/67,4566 bones:1113/119,1443,2138,2542,3214,3631,3984/67,4260,4621 web:3612,3855/67,4166/134,4301',
  pass: 'crate+sack:385 bigcrate:679/113 barrel:605,5327,5702/116 jar:809,5301,5989 sack:5131,2462/99 rack:942,2388/99 blade:836,1430,2921,3983,4552,5915 driftFir:446,1111,1480,1860,1787,2182,3846,4141,4577,5363,4875 bones:1339,1643,3100,3351,3890,4370,4834,5424 snowMound:868,1684,2385,3471,3787,4639,6109 frostMask:1020,1545,2674,3153,5855',
  twins: 'candela:343,581,1131 bowl:95,1216 urn:428,710,1086',
  isles: 'jar:277,565,1651,1938,2513 urn:1115 bones:1198,1409,1841,2111,2315 ward:907,1443 blade:377,647,1737,2426 puff:730,997',
  storm: 'crate+jar:303,1315 sack:332,1411/98,1386 barrel:361,1352 urn:555,935,1787,2307,2495 bones:673,479,964,1709,1935,2533 blade:740,910,1551,1973,2406 ward:596,2344 bowl:710,1111,2268',
  forge: 'crate+jar:383,1200,2029,2620 sack:409,1698/112,2645 barrel:887,2292 urn:640,2352 bones:703,3176 blade:668,1012,2372 tar:1786,2082,2560 rack:451,1419,1946',
  throne: 'barrel:278 crate+amphora:305 crate:1596 jar:1137,1542,1782 amphora:1569,1835 candela:609,930,2028,2450,2919 blade:707,956,1238,1464 bones:588,1104,2406,2957'
};
/* Каждая секция рубится отдельно. Торцы обеих жердей соседних секций
   сходятся по высоте даже на склоне. Нижняя связка уходит целиком,
   в траве остаются только концы трёх кольев. */
KIND.roadFence={...KIND.fence,stump:4,art:roadFence};
function roadFence(b,x,y,seed,o) {
  const r=HUE.wood,R=rng(seed),ground0=rn(ground(o.at));
  const foot=dx=>y+rn(ground(o.at+dx))-ground0;
  const joints=[];
  for(const h of [15,22]){
    const end=dx=>foot(dx)-h-rn((hash2(o.at+dx,h,19)-.5)*2);
    const l=end(-22),z=end(22),height=dx=>rn(lerp(l,z,(dx+22)/44));
    for(let i=-22;i<22;i++){
      const v=height(i);
      b.rect(x+i,v,1,3,r[4]);b.set(x+i,v,r[6]);b.set(x+i,v+2,r[2]);
    }
    const a=R.int(-11,11);
    b.set(x+a,height(a)+1,r[3]);
    joints.push(height);
  }
  for(const dx of [-16,0,16]){
    const u=x+dx,v=foot(dx),h=rn(26*R.range(.92,1.08)),lean=R.int(-1,1);
    for(let j=0;j<h;j++){
      const left=u-2+rn(lean*j/h),t=v-1-j,tip=h-j;
      for(let k=0;k<4;k++){
        if(tip<3&&Math.abs(k-1.5)>tip*.62)continue;
        b.set(left+k,t,r[(k===0?2:k===3?6:4)-(vnoise(k,j/7,u)>.76?1:0)]);
      }
    }
    const tie=u+rn(lean*.8),z=joints[1](dx);
    b.rect(tie-3,z,6,1,hex('#a08a58'));b.rect(tie-3,z+2,6,1,hex('#8a7446'));
    b.set(tie-1,z+1,r[1]);b.set(u-1,joints[0](dx)+1,HUE.iron[5]);
    b.set(u+lean-1,v-h+3,HUE.moss[3]);
  }
}
function northPlaces(id) {
  const d=LANDS[id], o=NORTH[id], places=[], R=rng(d.seed*23), t=d.tables;
  for(const entry of NORTH_PLACES[id].split(' ')){
    const [group,row]=entry.split(':'), names=group.split('+');
    for(const n of row.split(',')){
      const [x,on=0]=n.split('/').map(Number), base=names[0], k=KIND[base];
      if(!k || (on?!t.LEDGES.some(l=>l.h===on&&l.x0+4<x&&l.x1-4>x)
        :t.PITS.some(q=>x>q.x0-9&&x<q.x1+9)||d.fires.some(f=>Math.abs(f.x-x)<20)
          ||t.CHESTS.some(q=>!q.h&&Math.abs(q.x-x)<18)||d.exits.some(e=>Math.abs(x-e.x)<17)))continue;
      if(places.some(([,u,b])=>on===b.on&&Math.abs(x-u)<(k.w+b.width)*.34))continue;
      if(on&&t.CHESTS.some(q=>q.h===on&&Math.abs(q.x-x)<16))continue;
      const tag='north-'+x;
      names.forEach((key,i)=>{
        const K=KIND[key], ln={seed:R.int(1,1e5),on,width:K.w,dir:R()<.5?-1:1,lean:key==='head'?R.range(-.13,.13):R.int(-4,4)};
        if(key==='roadFence')ln.at=x;
        if(K.tree){ln.r=id==='pass'?HUE.teal:HUE.pine;ln.tall=R.int(52,85);}
        if(K.live)ln.lit=1;
        if(!i&&names.length>1)ln.tag=tag;
        if(i)ln.over=tag;
        if(id==='refuge'&&x===283)ln.once='courtHatch';
        if(id!=='refuge'&&(K.mat==='clay'||key==='sack'||key==='crate')&&R()<.56)ln.loot=R.int(2,7);
        places.push([key,x,ln]);
      });
    }
  }
  t.PLACES=places;
}

/* Породы и освещение меняются от одной части одной и той же земли к другой.
   Отдельные стволы и кусты качает ветер, ступни пригибают траву. */
const NORTH_WOODS={
  refuge:'birch:371,842,1502,2154 fir:16,532,809,1412,1835,2202',
  inn:'scots:185,698,1291,1471,2734,3386,4667 oak:95,386,884,4430 birch:286,955,993,1789,2928,4685 dead:1530,2161,2871,3211,4048,5110,5380,5872,6722,7210',
  harvest:'birch:251,359,1106,1582,2042,2674,3165,4070 oak:94,1029,1863,3613,4201 dead:4547,4819,5110,5588,6275',
  barrows:'dead:236,398,718,1001,1276,1685,2149,2437,2812,3027,3530,3845,4149,4427,4652,4920 scots:126,286,515,1925,2130,2601,2851,3670',
  wild:'scots:186,327,594,835,1187,1428,1633,2029,2602,2817,2970,3891,4211,4358,4773,5253,5642,5936,6216 oak:466,761,1518,2222,4031,4398,5121 birch:153,709,1424,1914,2034,2242,2620,3940,4300,4407,5111 dead:2922,3221,3462,3570,3733,5910,6174',
  web:'dead:210,397,716,962,1204,1377,1634,1986,2282,2467,2783,2981,3234,3341,3697,4265 scots:296,672,1093,1906,2710,2954,3278',
  pass:'',
  isles:'scots:368,1078,1237,1982,2284,2786 dead:91,741,1584,2623',
  storm:''
};
const NORTH_LIFE={
  refuge:[[[90,58],[315,24],[855,34],[1514,95],[2114,106]],[],[262,661,1113,1511,1794,2152]],
  inn:[[[353,27],[927,59],[1173,54],[2452,-2],[4623,43],[6009,83],[7059,117]],[326,727,3400,4556],[237,1034,1461,2311,3562,4310,5735,7003]],
  harvest:[[[343,32],[711,40],[1000,43],[1892,49],[2110,85],[3128,13],[4618,32]],[569,1330,2987],[176,677,934,1231,1522,1766,2081,2596,3064,3850,4006,4464]],
  barrows:[[[411,48],[893,91],[1167,21],[1702,20],[2520,53],[2912,81],[4556,39]],[982,1466,2252,4109],[493,1420,2000,2706,3273,3911,4626]],
  wild:[[372,612,1216,2387,2950,3891,5012],[4408,4581],[250,413,766,1135,1682,2108,2486,2556,2910,3665,4153,4241,4775,5010,5585]],
  web:[[210,1604],[577,1083,1671],[302,745,962,1170,1695,1982,2345,3097,3446]],
  pass:[[[332,39],[905,49],[1535,71],[2053,10],[3652,121],[4688,38],[5092,55],[5301,45],[5860,94],[6732,45]],[],[249,1261,1985,2875,3511,5040,6136]],
  isles:[[407,768,1273,1767,2812],[],[205,470,803,1089,1432,1736,2221,2488,2687]],
  storm:[[268,711,1171,2046],[],[325,629,1384,1931,2418,2921]],
  mine2:[[],[259,812,1381,2270,2861,3733],[262,607,889,1266,1530,1944,2640,2910,3490,4127]],
  ring:[[],[],[116,387,623,891]],
  twins:[[],[],[330,755,1003]],
  forge:[[],[406,1111],[380,994,1602,2134,2667,3031]],
  throne:[[],[559,895],[310,719,1231,1655,2374,2558,2830]]
};
const NORTH_DEPTH_PALETTES={
  rye:['#e8e4d3','#a28f79','#2e1f19','#706876',.36],amber:['#ffe9c6','#bba487','#663314','#b08058',.31], straw:['#fff1c8','#baa879','#674517','#be9a57',.19],
  sea:['#d4dfe2','#8c9ea0','#152334','#7b9798',.52], green:['#d6e4cc','#91a389','#203020','#81917a',.43],
  moss:['#bdd3c4','#798d74','#152318','#778a70',.63],blue:['#cbdbed','#8197aa','#15223a','#7696af',.65],
  cold:['#eef4f7','#a5b1c1','#20314f','#94a4b9',.33],coal:['#cdbcb1','#816656','#2d180c','#946e5c',.76],
  dark:['#c5c6cf','#767881','#111325','#495567',.79],violet:['#dbcce2','#948197','#23183c','#887397',.62],
  dusk:['#d0bebe','#926d66','#391a13','#795447',.68],ember:['#ffdcbe','#b97c5d','#421c0b','#bc7258',.59]
};
const NORTH_DEPTH_WEATHER={
  refuge:'green green amber green green', inn:'amber sea moss sea dusk coal', harvest:'rye straw rye rye coal dusk',
  barrows:'moss sea dark violet dark',wild:'green moss green coal moss dark',web:'moss dark violet dark',
  holm2:'coal ember amber',ford:'dusk amber coal',pass:'blue cold blue cold blue cold',
  isles:'sea green amber sea',storm:'blue sea dark blue',bone:'dark blue dark',prison:'blue dark sea dark',
  mine2:'coal blue dark coal violet',ring:'amber dusk amber',twins:'straw violet blue',
  forge:'blue coal ember dusk ember',throne:'coal dark dusk dark amber'
};
function northGrow(id){
  const R=rng(LAND.seed), dense=id==='wild'||id==='web', cold=id==='pass'||id==='storm';
  const airTint=NORTH_DEPTH_PALETTES[NORTH_DEPTH_WEATHER[id].split(' ')[1]][3];
  const grove=(NORTH_WOODS[id]||'').split(' ').filter(Boolean);
  for(const entry of grove){
    const [kind,row]=entry.split(':');
    for(const n of row.split(',')){
      const x=+n;
      const back=id==='refuge'? ![371,842,1835,2154].includes(x) : R()<.58||id==='ford'||id==='holm2';
      const pine=kind==='fir'||kind==='scots';
      const autumn=id==='harvest'||id==='refuge'||id==='inn';
      const r=pine?cold||R()<.67?HUE.teal:HUE.pine:kind==='birch'||kind==='oak'?autumn?HUE.rust:undefined:undefined;
      const h=kind==='dead'?R.int(89,181):kind==='birch'?R.int(134,211):R.int(159,259);
      tree(x,h,R.int(1,11111),{r,kind,hc:hex(airTint),p:back?R.range(.72,.89):1,haze:back?R.range(.24,.42):.05,flip:R()<.5,lean:R.range(-.12,.12)});
    }
  }
  if(dense||id==='delta'){
    for(let x=69;x<LEVEL_W-60;x+=R.int(dense?45:81,dense?114:171)){
      if(inPit(x)||id==='wild'&&x>3080&&x<3780)continue;
      dim(x,R.int(142,349),R.int(9,3e4),{r:R()<.6?HUE.teal:HUE.pine,wide:R.range(.16,.27),p:R.range(.69,.85),hc:hex(airTint),haze:R.range(.25,.55)});
    }
  }
  if(['wild','refuge','inn','delta','isles','harvest','barrows','web'].includes(id)){
    for(let x=60;x<LEVEL_W-42;x+=R.int(dense?35:85,dense?110:233)){
      if(nearPit(x,25)||id==='barrows'&&(x>4130||x>1150&&x<2120||x>3010&&x<3480)||id==='inn'&&(x>1450&&x<2600||x>5000||x>380&&x<720)||NORTH[id].lord&&x>FOGX||id==='delta'&&x>900&&R()<.54||id==='harvest'&&(x>4350||x>1150&&x<1540||x>2950&&x<3150))continue;
      const width=R.int(22,56),high=R.int(9,dense?25:17),seed=R.int(0,20000),o={r:R()<.32?HUE.teal:HUE.pine,berry:R()<.33};
      // Оставляем открытыми кошачью лавку и обе группы свечей у камня с картой.
      if(id==='refuge'&&Math.abs(x-986)<38)continue;
      if(id==='refuge'&&Math.abs(x-1190)<36)shrub(1228,23,10,seed,o);
      else shrub(x,width,high,seed,o);
    }
  }
  SPR.northDawn??=gladeLight('#ffdb88');SPR.northRime??=gladeLight('#c3e3f6');SPR.northMoss??=gladeLight('#e5ecc0');
}
function northAtmosphere(id){
  const d=LANDS[id],o=NORTH[id],t=d.tables,R=rng(d.seed*13),[birds,rats,light]=NORTH_LIFE[id],
    green=['refuge','delta','wild','barrows','inn','harvest','isles','web'].includes(id),outside=!!NORTH_WOODS[id],
    rain=id==='storm'?.76:id==='inn'?.44:SAGA_WET.has(id)?.28:0, steps=NORTH_DEPTH_WEATHER[id].split(' ');
  t.AIR=steps.map((key,i)=>{
    const [mul,low,sun,,dark]=NORTH_DEPTH_PALETTES[key];
    return {x:Math.round(i*o.w/(steps.length-1)),mul,low,sun,dark,rain:rain*(i%2?.62:1)};
  });
  const GY=x=>northHeight(t.HPTS,x);
  // Одиночная абсцисса — на земле, пара [x,h] — на доске, ветке или навершии.
  t.RAVENS=birds.map(p=>Array.isArray(p)?p:[p,GY(p)]);t.RATS=rats;
  t.PUDDLES=[];t.FORE=[];t.SHAFTS=[];
  const snow=['pass','storm','bone','prison','mine2','web','twins'].includes(id), moss=['wild','delta','isles','barrows'].includes(id);
  for(const x of light){
    t.SHAFTS.push([x,R.range(.45,1.05),GY(x),snow?'northRime':moss?'northMoss':'northDawn']);
    if(moss||id==='bone'||id==='pass'||id==='prison'||id==='mine2'||id==='storm')
      t.MISTS.push([x-148,x+86,GY(x)+R.int(2,27),R.int(29,48),R.range(.22,.47),R.int(5,13)*(R()<.5?-1:1),R.int(43,83)]);
  }
  if(rain||id==='prison'||id==='bone')for(let x=126;x<o.w-80;x+=R.int(104,276)){
    if(t.PITS.some(q=>q.x0-25<x&&q.x1+25>x)||Math.abs(GY(x-14)-GY(x+14))>1)continue;
    t.PUDDLES.push([x,R.int(13,39)]);
  }
  const cover=['ring','throne','ford','holm2'].includes(id), metal=['mine2','forge','prison','bone','burrow'].includes(id);
  for(let x=R.int(159,332);x<o.w;x+=R.int(260,487)){
    const k=metal?'chain':cover?'cloth':id==='barrows'||id==='storm'?'top':green||id==='pass'?'top':null;
    if(k&&!(id==='isles'&&R()<.68))t.FORE.push([x,k,k==='cloth'?0:id==='barrows'||id==='storm'||id==='web'?2:R.int(0,1)]);
    const low=id==='barrows'?'cross':cover||id==='delta'?'post':green?'fern':metal?'column':'stone';
    t.FORE.push([x-R.int(70,187),low,low==='post'?0:R.int(0,1)]);
  }
  // Ветка справа от пристани проходит мимо конька с ладьёй.
  if(id==='barrows')for(const q of t.FORE)if(q[0]===5225&&q[1]==='top')q[0]=5394;
  d.gold=x=>green&&id!=='web'&&id!=='barrows'&&x<o.w*.76;
  d.dust=x=>!outside||id==='holm2'||id==='ford'||x>o.w*.77;
  d.fall=x=>id==='wild'||id==='refuge'||id==='inn'&&x<3050?WOODFALL:id==='forge'||id==='holm2'||id==='throne'?ASHFALL:null;
  if(green)d.sow=(R,put,free)=>{
    for(let x=8;x<LEVEL_W-12;x+=R.range(5,14)){
      if(!free(x)||id==='delta'&&x>1010&&R()<.72||id==='harvest'&&x>4100||id==='refuge'&&R()<.76)continue;
      const k=['delta','barrows','web'].includes(id);
      const u=id==='refuge'&&Math.abs(x-986)<21?1006:x;
      put(0,u,k?R.int(6,8):R()<.17?R.int(2,5):R.int(0,1));
      if(R()<.54)put(1,u+3,k?11:10);
    }
  };
}
for(const id of Object.keys(NORTH)){
  if(NORTH[id].deep||id==='delta'||id==='holm2'||id==='ford')continue;
  northPlaces(id);northAtmosphere(id);
  const d=LANDS[id], base=d.build;
  d.build=async step=>{northGrow(id);return base(step);};
}

/* Настил, его лестница и опоры — одно целое. Ноги привязаны к кривой
   грунта под каждой пятой. Подъём, нужный для выхода, оставляем каменным. */
function northDecks(id,indices) {
  const d=LANDS[id],t=d.tables;
  t.LEDGES.forEach((l,i)=>{
    if(indices&&!indices.includes(i))return;
    const r=t.LADDERS.find(o=>o.x>=l.x0&&o.x<=l.x1&&o.h1===l.h);
    const x=(l.x0+l.x1)/2;
    const on=Math.min(...[l.x0,l.x1,x].map(u=>northHeight(t.HPTS,u)))-2;
    l.noArt=l.breakable=true;
    if(r){r.noArt=true;r.deck=l.id;}
    t.PLACES.unshift(['deck',x,{roadDeck:1,id:l.id,on,rung:r?.x,seed:d.seed+i*791}]);
  });
}
// Ограждения и торцы балки живут в том же рисунке, что и настил.
// Лестницу не перегораживаем, у мельницы оставляем место рычагу.
function roadRail(b,left,right,top,ladder,deck){
  const field=LAND.id==='harvest',grave=LAND.id==='barrows';
  const w=HUE.wood,r=grave?HUE.iron:w;
  const bay=grave?32:field?25:44;
  const burnt=deck.id==='harvest-deck4';
  const high=top-(grave?18:field?12:19);
  const post=(x,outer)=>{
    const y=high-(outer?3:1);
    b.rect(x-2,y,5,top-y,r[0]);b.rect(x-1,y,3,top-y,r[3]);b.rect(x+1,y,1,top-y,r[4]);
    if(grave){
      b.rect(x-3,y+1,7,3,r[1]);b.rect(x-3,y+1,7,1,r[4]);
      for(let k=0;k<4;k++){
        b.rect(x-k,y-3+k,k+1,1,r[2]);b.rect(x,y-3+k,k+1,1,r[4]);
      }
    }else{
      b.rect(x-2,y,5,2,w[5]);b.rect(x-2,y,5,1,w[7]);
      if(outer)bind(b,x-3,high+1);
    }
  };
  const spans=ladder==null?[[left,right]]:[[left,ladder-11],[ladder+11,right]];
  if(deck.id==='harvest-deck1')spans[1][0]=left-4+RYE_BRAKE-deck.x0+16;
  for(const [a,z] of spans){
    const len=z-a;
    if(len<17){post(a===left?a:z,true);continue;}
    const count=Math.max(1,rn(len/bay));
    for(let i=0;i<count;i++){
      const lo=a+rn(len*i/count),hi=a+rn(len*(i+1)/count);
      if(grave){
        // Провис цепи и пары подвесных колец. На концах звенья
        // заходят в обоймы столбиков, не висят на просвете.
        for(let x=lo;x<=hi;x++){
          const t=(x-lo)/(hi-lo),y=high+5+rn(20*t*(1-t));
          b.rect(x,y,1,2,r[1]);b.set(x,y,(x-lo)%3===1?r[3]:r[5]);
        }
      }else if(field){
        // Два перевитых прута. На последнем гумне плетень выгорел.
        for(let x=lo;x<=hi;x++){
          const t=(x-lo)/(hi-lo),k=rn(7*t*(1-t));
          const y=high+3;
          if(burnt&&i===1&&t>.24&&t<.84)continue;
          for(const d of [-1,1]){
            const j=y+d*k;
            b.rect(x,j,1,2,w[2]);b.set(x,j,w[(d>0)===(i%2===0)?5:4]);
          }
        }
      }else{
        b.rect(lo,high,hi-lo+1,4,r[2]);b.rect(lo,high,hi-lo+1,2,r[4]);
        b.rect(lo,high,hi-lo+1,1,r[6]);
        if(i===0||i===count-1)strut(b,i===0?[lo,high+2,hi,top-2]:[lo,top-2,hi,high+2],3);
      }
    }
    for(let i=0;i<=count;i++)post(a+rn(len*i/count),i===0||i===count);
  }
}
function roadGirder(b,a,z,top,ladder,braces,id){
  const grave=LAND.id==='barrows',field=LAND.id==='harvest';
  const r=HUE.wood,m=grave?HUE.iron:field?HUE.wood:HUE.rust;
  const y=top+5;
  // Продольная балка закрывает концы раскосов. Оковки находятся
  // точно над шипами, включая короткий подкос у лестницы.
  b.rect(a-2,y,z-a+4,6,r[0]);b.rect(a-1,y+1,z-a+2,4,r[2]);
  b.rect(a-1,y+2,z-a+2,1,r[3]);
  const plates=[];
  for(const [x,d,k] of braces){
    const q=x+d*k;
    if(k>=8){
      if(grave){
        // Кованая дуга под полкой на могильной тропе.
        for(let i=0;i<=k;i++){
          const u=x+i*d,n=rn(k*(1-Math.sqrt(1-(1-i/k)**2)));
          b.rect(u,y+4,1,n+1,m[1]);b.set(u,y+4+n,m[4]);
        }
      }
      plates.push(q);
    }
    plates.push(x);
    b.rect(x-5,y+5,11,4,r[1]);b.rect(x-4,y+5,9,2,m[3]);
    b.set(x,y+5,m[5]);
  }
  // Накладки в месте соединения соседних секций.
  for(let u=a+31;u<z-14;u+=35){
    if((ladder==null||Math.abs(ladder-u)>13)&&plates.every(v=>Math.abs(v-u)>12))plates.push(u);
  }
  // Небольшие вещи привязаны к конкретной скобе. Бухта у телеги
  // и поминальные ленты пропадают вместе с балкой при обрушении.
  const hang=(x,cloth)=>{
    if(cloth){
      for(let i=-5;i<=5;i++){
        const h=12+Math.abs(i)-Math.abs(i%2),c=HUE.red;
        b.rect(x+i,y+4,1,h,c[i===-5||i===5?1:i<0?2:3]);
        b.set(x+i,y+2+h,YARD_GOLD[i>0?4:3]);
      }
      b.rect(x-4,y+6,9,1,YARD_GOLD[3]);
      b.path([x,y+8,x+2,y+10,x,y+12,x-2,y+10,x,y+8],YARD_GOLD[4]);
    }else{
      for(let n=0;n<3;n++)for(const d of [-1,1]){
        const v=x+d*(6-n);
        const path=[x+d,y+4,v,y+10,v,y+14-n,v-d*2,y+16-n,x,y+17-n];
        b.path(path,r[1],2);
        b.path(path,r[n===1?4:6]);
      }
      bind(b,x-3,y+5);
    }
  };
  if(id==='inn-deck0'||id==='inn-deck1')hang(a+66,false);
  if(id==='barrows-deck1'||id==='barrows-deck2')hang(a+66,true);
  if(id==='barrows-deck3')hang(a+101,true);
  for(const u of plates){
    const edge=u===a+4||u===z-5;
    const h=edge?9:6;
    b.rect(u-3,y-2,7,h,m[0]);b.rect(u-2,y-2,5,h-1,m[2]);
    b.rect(u-2,y-2,1,h-1,m[3]);b.rect(u-1,y-2,3,1,m[4]);
    b.rect(u-1,y,3,2,m[1]);b.rect(u,y,2,1,grave?YARD_GOLD[4]:m[5]);
    if(edge)b.set(u+1,y+4,m[5]);
  }
}
function northTimbers(b,x,y,seed,o) {
  if(deckPlan(o))return deckPaint(b,x,y,seed,o);
  if(LAND.id==='wild')return wildPerch(b,x,y,seed,o);
  if(LAND.id==='pass')return passPerch(b,x,y,seed,o);
  // Камера округляет середину настила, даже если длина нечётная.
  // Отступаем от той же целой клетки до левой стойки и лестницы.
  const e=ledge(o.id),a=x+e.x0-rn((e.x0+e.x1)/2),z=a+e.x1-e.x0,top=y-e.h+o.on;
  const r=HUE.wood,w=z-a,carve=HUE.carve,L=a+2,R=z-7;
  const braces=[],ladder=o.rung==null?null:a+o.rung-e.x0;
  const base=q=>y+o.on-rn(heightAt(e.x0+q-a))+1;
  for(const [u,d] of [[L,1],[R,-1]]){
    const Y=base(u+2);
    // Подкос входит в обвязку под досками. До ближней тетивы
    // оставляем просвет и на короткой стойке, и над склоном.
    const run=ladder==null?w:(ladder-u-2)*d-13;
    const knee=Math.min(run,32,rn((w-15)*.36),Y-top-17);
    const v=top+6+knee;
    braces.push([u+2,d,knee]);
    if(knee>=8)strut(b,[u+2,v,u+2+knee*d,top+6],5);
    pole(b,u,top-13,Y);bind(b,u-1,top+9);bind(b,u-1,top-12);
    if(knee>=10&&v<Y-16)bind(b,u-1,v-2);
    b.rect(u-1,top-14,7,2,carve[4]);b.rect(u,top-14,5,1,carve[6]);
    b.rect(u-3,Y-5,11,7,carve[1]);b.rect(u-2,Y-4,9,5,carve[4]);b.rect(u-2,Y-5,8,2,carve[6]);
    bind(b,u-1,Y-12);
  }
  // На склоне обе тетивы доходят до земли независимо друг от друга.
  if(ladder!=null){
    const toes=[ladder-6,ladder+5],end=Math.min(...toes.map(base));
    rungs(b,ladder-6,top+6,end);
    for(const v of toes){
      b.rect(v,end,2,base(v)-end,r[3]);b.rect(v+1,end,1,base(v)-end,r[5]);
    }
  }
  roadRail(b,L+2,R+2,top,ladder,e);
  deckArt(b,a,z,top,seed);
  roadGirder(b,a,z,top,ladder,braces,e.id);
  if(ladder!=null){
    for(const v of [ladder-6,ladder+5]){
      b.rect(v-1,top+2,4,10,HUE.iron[1]);b.rect(v,top+3,2,8,HUE.iron[3]);
      b.set(v,top+4,HUE.iron[5]);bind(b,v-1,base(v)-8,4);
    }
  }
}
function northBreakDeck(l){
  const s=northR();
  l.off=true;
  for(const r of LADDERS)if(r.deck===l.id)r.off=true;
  for(const skull of s.bones)if(skull.ledge===l){
    skull.ledge=null;skull.y=ground(skull.x);FX.dust(skull.x,4,6);
  }
  for(const o of G.chests.concat(northPrizes(s.id),G.stain?.land===s.id?[G.stain]:[])){
    if(o.h!==l.h||o.x<l.x0-5||o.x>l.x1+5)continue;
    (s.falling||(s.falling=[])).push({o,y:-l.h,speed:0});
  }
  for(const q of G.props)if(q.on===l.h&&q.x>l.x0-5&&q.x<l.x1+5)q.over=null;
}
function northDropStep(s,dt){
  if(!s.falling?.length)return;
  s.falling=s.falling.filter(q=>{
    const a=q.o,floor=floorY(a.x,q.y);
    q.speed+=940*dt;q.y+=q.speed*dt;a.h=-q.y||.001;
    if(q.y<floor)return true;
    a.h=floor===ground(a.x)?0:-floor;
    snd('knock',a.x,.72);FX.dust(a.x,6,6,30,floor);
    return false;
  });
}
