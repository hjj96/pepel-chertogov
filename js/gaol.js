'use strict';
/* Казематы. Две галереи уходят под воду. У рунницы своя келья
   над порогом. Тот же коридор, что ведёт к суду, ведёт обратно к вещам. */
const GAOL=(()=>{
  const A=808,B=544,C=282,D=18,d=LANDS.prison;
  const chalk=AIRT('#b9bbc0',.71,'#11101d'),oak=AIRT('#b7a792',.76,'#190e07'),
    lead=AIRT('#8398ad',.83,'#07101c'),silt=AIRT('#779a9e',.86,'#001218'),
    black=AIRT('#7e898c',.94,'#04080b'),copper=AIRT('#a29588',.86,'#150c07');
  const coin={id:'coin-wall',x0:422,x1:438,h0:D,h1:D+76},coinX=(coin.x0+coin.x1)/2;
  const cell={gate:850,h:74,left:coinX+19,right:921};
  const p=belowPlan('prison',1112,1230,[
    [A,[
      ['БОЙНИЦА',400,164,chalk,{hi:bay(36,182,A+127,37)}],
      ['КЛЮЧНАЯ',838,190,oak,{hi:dome(420,838,A+124,66)}],
      ['КАМЕРЫ ЛУЧНИКОВ',1358,186,lead,{hi:bay(858,125,A+150,36)}],
      ['ДОЗОРНАЯ ГАЛЕРЕЯ',1840,184,chalk,{hi:bay(1378,154,A+146,38)}]
    ]],
    [B,[
      ['ПОСУДНАЯ',302,158,copper,{hi:dome(36,302,B+125,33)}],
      ['СТОРОЖЕВАЯ ПЕЧЬ',621,180,oak,{hi:dome(322,621,B+128,52)}],
      ['ВЕРХНИЙ ЗАТВОР',1377,202,silt,{hi:bay(641,147,B+159,43)}],
      ['ДОМ СМОТРИТЕЛЯ',1840,158,lead,{hi:dome(1397,1840,B+120,38)}]
    ]],
    [C,[
      ['ЯМА ЦЕПНИКОВ',443,173,black,{hi:cave(C+151,14,146),skin:'rock'}],
      ['СЛУХОВАЯ КАМЕРА',897,191,silt,{hi:dome(463,897,C+145,46)}],
      ['НИЖНИЙ ЗАТВОР',1434,177,lead,{hi:bay(917,129,C+142,35)}],
      ['КЕЛЬЯ РУННИЦЫ',1840,196,copper,{hi:dome(1454,1840,C+138,58)}]
    ]],
    [D,[
      ['КОПИЛЬНЯ',420,167,black,{hi:cave(D+142,18,42),skin:'rock',door:coin.h1-D}],
      ['ВОЛЧЬЯ ЯМА',841,166,lead,{hi:bay(440,134,D+123,43)}],
      ['ОРУЖЕЙНАЯ',1452,178,copper,{hi:dome(861,1452,D+136,42)}],
      ['ДВЕРЬ ТЮРЕМЩИКА',1892,161,oak,{hi:bay(1472,140,D+118,43)}],
      ['СУД ЦЕПЕЙ',2564,232,black,{hi:dome(1912,2564,D+167,65),door:103,cam:15}]
    ]]
  ],[[1764,B,A,'wood'],[377,B,A,'wood',true],[148,C,B,'chain'],
    [1501,C,B,'wood',true],[950,D,C,'chain'],[110,D,C,'chain',true]]);
  const t=p.tables;
  t.RATS=[[565,A],[792,A],[1201,A],[1294,A],[1640,A],[241,B],[414,B],[574,B],
    [736,B+58],[1660,B],[1808,B],[82,C],[386,C],[840,C+48],[1420,C],
    [1595,C],[268,D],[401,D],[544,D],[815,D],[1044,D],[1422,D],[1665,D]];
  t.MISTS=[[446,812,A+100,47,.16,9,87],[872,1318,A+9,24,.25,-7,69],[1402,1810,A+84,40,.23,-12,94],
    [651,1356,B+32,36,.26,7,93],[1435,1793,B+10,29,.26,-8,118],
    [94,405,C+10,24,.29,-11,82],[502,1390,C+33,36,.28,10,89],[1512,1820,C+8,26,.17,-7,84],
    [46,395,D+12,32,.34,9,89],[444,837,D+42,62,.24,-10,80],[883,1360,D+22,41,.16,8,90],
    [1944,2543,D+12,40,.28,11,101],[2039,2412,D+158,68,.22,-10,120]];
  const steps=[
    [870,925,A,31],[933,1040,A,63],
    [725,857,B,58],[875,934,B,31],[1044,1110,B,35],[1142,1232,B,59],[1250,1302,B,32],
    [535,610,C,32],[737,859,C,48],[1131,1183,C,34],[1252,1320,C,53],
    [1543,1601,C,32],[1610,1784,C,62]
  ];
  for(const [a,z,h,v] of steps)t.LEDGES.push({id:'jail-'+h+'-'+a,x0:a,x1:z,h:h+v});
  t.WALLS=[coin,{id:'cell-door',x0:cell.gate-8,x1:cell.gate+9,h0:D,h1:D+cell.h}];
  // Полка кладовщика и стол с утварью, оружие на отдельных стойках.
  belowThings(p,A,'barrel:53,450 rack:490,1712 blade:692 sack:537,1187 crate+jar:776 bigcrate:1336 crate:1496 jar:807,1809 bones:1250');
  belowThings(p,A+31,'urn:887');
  belowThings(p,B,'barrel:69,105,562 crate+sack:267 jar:230,413,589,1449,1812 sack:172,343,537 urn:300,1669 candela:1699');
  belowThings(p,B+58,'urn:749');belowThings(p,B+59,'jar:1213');belowThings(p,B+32,'sack:1283');
  belowThings(p,C,'bones:70,636,1120,1339,1609 blade:197,346 urn:268,1529 jar:1157,1641 candela:1809');
  belowThings(p,C+32,'urn:572');belowThings(p,C+48,'jar:842');
  belowThings(p,C+53,'urn:1269');belowThings(p,C+62,'jar:1634');
  belowThings(p,D,'amphora:67 crate+jar:150 barrel:185,997,1880 jar:293,516,779,1657,2382 bones:479,701,1276,2061,2190 rack:1082,1408 bigcrate:1124,1564 crate:1160,1530 sack:1599 blade:1794,2457 candela:1851,2418');
  KIND.gaolSeal={...KIND.wall,h:coin.h1-coin.h0,n:19,art:gaolSealArt};
  t.PLACES.push(['gaolSeal',coinX,{on:D,seed:322,once:'coinWall'}]);
  for(const [i,h] of [A,B,D].entries()){
    const f=northFires('prison')[i];FIRES[f.i].h=h;d.fires[i].h=h;
  }
  belowPortal('prison','holm2',89,A,2079,undefined,-1);
  Object.assign(LANDS.holm2.exits.find(e=>e.to==='prison'),{at:89,up:A});
  belowPortal('prison','bone',316,A,2104,NAVE.C,1);
  Object.assign(LANDS.bone.exits.find(e=>e.to==='prison'),{at:316,up:A,face:-1});
  belowPortal('prison','ford',2515,D,89,undefined,1);
  Object.assign(LANDS.ford.exits.find(e=>e.to==='prison'),{at:2510,up:D});
  d.nums.FOGX=1982;d.after=buildPassage;
  Object.assign(CHLAND.prison,{end:2318,floor:D,up:16,foe:SAGA_TITLES.jailer});
  NEARS['prison-r1']=[466,28,155];NEARS['prison-r3']=[425,28,159];NEARS['prison-r6']=[570,25,176];
  NEARS['prison-r9']=[534,22,148];NEARS['prison-r13']=[520,25,141];NEARS['prison-r14']=[580,28,168];
  const basins=[{h:B,a:644,z:1374,l:683,r:1334},{h:C,a:465,z:1430,l:503,r:1387}];
  return Object.assign(p,{A,B,C,D,steps,basins,coinX,cell,detail:gaolJambs,init:gaolInit,room:gaolRoom,views:gaolViews,ink:gaolInk});
})();
Object.assign(LANDS.prison,{
  back(X,Y,w,dt,SX,SY){belowLamps(X,Y,w);sagaBehind(X,Y,w,dt,SX,SY);},
  broke(o){
    if(o.once==='coinWall'){
      G.taken.coinWall=1;wallBy('coin-wall').off=true;refence();saveGame();
      northTell('Серебро за выкуп так и осталось в стене.',3.6);
    }
    gaolBreak(o);
  }
});
/* Лист Казематов. В разных залах видны разные опоры, камеры и запоры.
   Чернила на бумаге показывают, какие каналы остались открыты. */
function gaolInk(b,X,Y,r,i){
  const y=Y(r.bot),a=X(r.x0),z=X(r.x1);
  const pier=(x,k=13)=>{
    b.rect(x-1,y-k,3,k,TUSH2);b.rect(x,y-k,1,k-1,VEL[6]);b.rect(x-2,y-k,5,1,TUSH2);
    b.rect(x-2,y-2,5,2,TUSH2);b.rect(x-1,y-2,3,1,VEL[6]);
  };
  if(i===0||i===3||i===6||i===16){
    for(let j=0;j<3;j++){
      const x=rn(lerp(a+3,z-3,(j+.5)/3));
      chArch(b,x,y,Math.min(16,(z-a)/3-5),i===16?19:13,VEL[5]);
    }
    for(let j=1;j<=2;j++)pier(rn(lerp(a+3,z-3,j/3)));
  }else if(i===5||i===14||i===15){
    for(let j=0;j<4;j++)pier(rn(lerp(a+3,z-3,j/3)),11);
  }else if(i===1||i===7||i===13){
    for(let x=a+10;x<z-4;x+=16)chArch(b,x,y-5,6,7,VEL[4]);
  }
  if([6,9,10].includes(i)){
    const c=G.taken.sluicePin===r.bot?VEL[4]:CHPAL.r;
    for(let x=a+2;x<z-4;x+=6)b.path([x,y-3,x+1,y-4,x+3,y-3,x+5,y-3],c);
  }
  for(const [x,h,id] of [[1122,808,1],[985,544,3],[1062,282,5],[1703,344,0]]){
    if(!inRoom(r,x,h))continue;
    const u=X(x),v=Y(h),open=G.taken[id?'find-prison-'+id:'house-gudrun'];
    chArch(b,u,v,10,10,VEL[6]);
    for(const n of [-2,0,2])b.rect(u+n,v-7,1,open?2:7,TUSH);
    b.rect(u-4,v-8,9,2,open?TUSH2:CHPAL.r);
  }
  if(i===12||i===13){
    if(!G.taken.coinWall)b.rect(X(GAOL.coinX)-1,y-9,3,9,TUSH);
    else if(G.taken.inCell)b.rect(X(GAOL.coinX)-1,y-9,3,9,CHPAL.r);
  }
  if(G.taken.inCell){
    if(i===13&&!G.taken.cellOpen)b.rect(X(GAOL.cell.gate)-1,y-9,3,9,CHPAL.r);
    if(i===14)b.rect(X(GAOL.cell.right+10)-1,y-9,2,9,CHPAL.r);
  }
  if(i===16)chAt(b,CHSIGN.skull,X(2245),y-6);
  if(![0,4,8,12].includes(i))return;
  const x=17,k=i/4+1;
  b.ellipse(x,y-8,9,8,TUSH);b.ellipse(x,y-8,8,7,VEL[6]);
  if(k===4){b.rect(x-4,y-11,1,7,CHPAL.r);b.path([x-1,y-11,x+1,y-5,x+4,y-11],CHPAL.r);}
  else for(let n=0;n<k;n++)b.rect(x+(n*2-k+1)*1.5,y-11,1,7,CHPAL.r);
}
GAOL.places=()=>{
  const t=G.taken,{A,C,D,cell,coinX}=GAOL,marks=[];
  for(const b of GAOL.basins)for(const x of [b.l,b.r]){
    const pin=gaolPinAt(b);
    marks.push([x,b.h,x===pin?'Открытый затвор · клин':pin?'Открытый затвор':'Ворот · спустить воду',pin?'cold':'bowl',4]);
  }
  for(const c of GAOL_GUESTS){
    const [x,,h]=NORTH.prison.prizes[c.id];
    marks.push([x,h,t['find-prison-'+c.id]?c.name+' на свободе':c.name+' · '+c.job]);
  }
  for(const l of GAOL.ladders){
    const shut=l.locked&&!t[l.id];
    marks.push([l.x,l.h0,shut?'Открыть короткий путь':'Подъём на ярус выше']);
    marks.push([l.x,l.h1,shut?'Люк заперт снизу':'Спуск на ярус ниже']);
  }
  marks.push([611,A,'Караульный приказ'],[GAOL_REGISTER,D,'Имена на замках'],[1703,C+62,refugeHere('gudrun')?'Келья пуста':'Гудрун · Рунница'],
    [coinX,D,!t.coinWall?'Непрочная перегородка':t.inCell?'Ход в Копильню на цепи':'Ход в Копильню'],
    [892,D,t.inCell?'Конфискованная сталь':'Оружейная',t.inCell?'shield':null,9]);
  if(t.inCell){
    if(!t.cellPin)marks.push([735,D,'Что-то блестит','wink',4]);
    if(!t.cellOpen)marks.push([cell.gate,D,'Замок решётки']);
    marks.push([cell.right+10,D,'Цепь · верни оружие']);
  }
  return marks;
};
/* Связка в свободном углу листа. Касание знакомого ключа ставит
   указатель на камеру, даже если на маленьком экране она за краем. */
const GAOL_LOCKS=[...GAOL_GUESTS.map(o=>'find-prison-'+o.id),'house-gudrun'];
function gaolWards(){
  return [[337,54,1122,808,1,'Эгиль','Лучник'],[359,62,985,544,3,'Сигне','Плотница'],
    [381,62,1062,282,5,'Торир','Лекарь'],[403,54,1703,344,0,'Гудрун','Рунница']].map(([u,v,x,h,i,name,trade],j)=>{
      const open=G.taken[GAOL_LOCKS[j]],found=open||chPlace('prison',x,h)?.on;
      return {u,v,x,h,i,found,open,name,trade};
    });
}
const GAOL_RINGS=[
  chSign(['......###..','......##...','.....##....','....#......','...#.......','.#N#.......','.+#N.......','###........']),
  chSign(['..###......','.#+pp##....','##ppp++##..','.+##ppp++#.','....##p++#.','...#p#.#...','..#p#......','.#p#.......','.#p#.......']),
  chSign(['...####...','...#vv#...','...#pp#...','..#p..p#..','.#p.pp.p#.','#bbbbbbbc#','#bcbcbcbc#','.#bbbbbb#.','..######..']),
  chSign(['....r....','..#.r....','..#rrr...','..#.r.r..','..r.r..r.','..#.r.r..','..#.rr...','..#.r....','....r....'])
];
GAOL.legend=b=>{
  const line=(x,y,u,v,c=TUSH)=>b.line(x,y,u,v,c);
  const x=370,t=35;
  // Кольцо с перевязью, на нём четыре бородки разного профиля.
  for(let i=0;i<2;i++){
    const path=[];
    for(let j=0;j<=36;j++){
      const a=j*TAU/36;
      path.push(x+rn(Math.cos(a)*(39-i*3)),t+rn(Math.sin(a)*(22-i*3)));
    }
    b.path(path,TUSH2,2);
    b.path(path.map((v,k)=>v-(k%2)),i?TUSH2:TUSH);
  }
  for(const d of [-1,1]){
    b.path([x,t-20,x+d*9,t-26,x+d*11,t-23,x+d*4,t-18,x+d*7,t-13],CHPAL.r,2);
    b.path([x+d*9,t-20,x+d*19,t-23,x+d*14,t-18,x+d*25,t-18],TUSH2);
    b.path([x+d*26,t-7,x+d*15,t-2,x+d*9,t-4],VEL[3]);
  }
  b.ellipse(x,t-21,4,4,TUSH);b.ellipse(x,t-21,3,3,CHPAL.r);b.set(x-1,t-22,VEL[7]);
  // Прорезь замочной скважины.
  b.ellipse(x,t-4,9,9,TUSH2);b.ellipse(x,t-4,8,8,VEL[6]);b.ellipse(x,t-4,6,6,TUSH);
  b.poly([x-3,t-3,x+3,t-3,x+5,t+10,x-5,t+10],TUSH);
  b.rect(x-7,t+10,15,2,TUSH2);
  for(const [j,key] of gaolWards().entries()){
    const {u,v,open,found}=key,c=open?CHPAL.r:found?TUSH:VEL[3];
    for(const z of [-2,2])line(u+z,v-13,u+z,v-5,c);
    b.ellipse(u,v,8,8,c);b.ellipse(u,v,7,7,VEL[6]);
    if(open){chAt(b,GAOL_RINGS[j],u,v+4);}
    else if(found){b.ellipse(u,v,5,5,c);b.ellipse(u,v,4,4,VEL[6]);b.ellipse(u,v,2,2,c);}
    else chAt(b,CHSIGN.ask,u,v+5);
    const y=v+[29,22,25,30][j],d=j<2?-1:1;
    b.rect(u-2,v+7,5,y-v-6,c);b.rect(u-1,v+7,2,y-v-7,VEL[6]);
    for(const k of [8,11])b.rect(u-4,v+k,9,2,c);
    for(let n=0;n<3;n++)if(j!==n)line(u+d*2,y-2-n*3,u+d*(6+(n+j)%3),y-2-n*3,c);
    line(u,y-1,u,y+1,c);
    if(open){
      b.path([u-4,94,u-1,97,u+5,91],CHPAL.r,2);
    }else b.path([u-4,94,u,92,u+4,94,u,96,u-4,94],TUSH2);
  }
  for(const d of [-1,1])b.path([x+d*7,101,x+d*22,101,x+d*43,98],TUSH2);
};
CHLAND.prison.tap=(u,v)=>{
  for(const key of gaolWards())if(Math.abs(u-key.u)<11&&v>key.v-10&&v<=99){
    const {name,trade,found,open,x,h}=key;
    if(!found)return {on:true,s:'Чужой ключ · ищи узника за решёткой',noPin:true};
    const s=name+' · '+trade+(open?' · на свободе':' · за решёткой');
    return {on:true,s,target:{x,h,label:s}};
  }
};
/* На стороне караульной, перед кромкой тумана. Дужки над
   проёмом, имена и отметки на листе читают одни ключи. */
const GAOL_REGISTER=1906;
SFX.nameIrons=(v,p,a)=>{
  const mask=gaolUnlocks();
  for(const [i,n] of [62,69,65,74].entries()){
    const dl=.14*i,pan=clamp(p+.09*(i-1.5),-1,1),open=!!(mask&1<<i);
    a.n({f:1840,q:2,d:.037,v:.065*v,pan,dl});
    if(open){
      a.o({f:M(n),d:.8,v:.12*v,echo:.26,pan,dl});
      a.o({f:M(n)*2.46,d:.19,v:.035*v,pan,dl});
    }else a.o({w:'triangle',f:279,f2:145,d:.07,v:.14*v,pan,dl});
  }
};
function gaolRegister(){
  if(G.mode==='play')snd('nameIrons',GAOL_REGISTER);
  const wards=gaolWards(),n=wards.filter(o=>o.open).length;
  const list=el('div','refuge-list'),top=el('div','refuge-top'),action=el('div','saga-actions');
  top.append(el('h2','','Суд Цепей'),sagaNode('north-status','На свободе · '+n+' из 4'));
  const line=n===4?'На четвёртом замке проступила руна Гудрун. Проведи рукой по дужкам, и они зазвенят в лад.':
    '«За троих серебро получено. Четвёртую держать без выкупа. Ключ оставить на крюке».';
  const hints=['Первый ярус · за ключной','Второй ярус · над верхним затвором',
    'Третий ярус · у нижнего затвора','Третий ярус · на полке за затвором'];
  const gone=['Ждёт с луком на броде','Пошла чинить переправу','Ушёл к раненым на брод','Во Дворе углей слушает сталь'];
  for(const [i,o] of wards.entries()){
    const mark=o.found&&!o.open,active=northPin();
    const b=sagaBtn('',mark?()=>{
      northMark('prison',o.x,o.h,o.name+' · '+o.trade);sagaClose();
      northTell('На карте отмечена камера. '+o.name+' · '+hints[i].toLowerCase()+'.',4);
    }:null,'refuge-choice');
    const card=new Buf(24,24);
    gaolEscutcheon(card,12,12,!!o.open);
    const col=el('span','');
    col.append(el('strong','',o.name+' · '+o.trade),el('small','',o.open?gone[i]:hints[i]));
    b.append(card.canvas(),col);
    if(mark)b.append(el('b','',active?.id==='prison'&&active.x===o.x?'Метка':'Отметить'));
    list.append(b);
  }
  action.append(sagaBtn('Отойти',sagaClose,'main'));
  const pin=northPin();
  if(pin)action.append(sagaBtn('Снять метку',()=>{northMark();gaolRegister();}));
  const keys=G.taken.rustKeys||0;
  sagaOpen('refuge-card',[top,sagaNode('north-talk',line),
    sagaNode('refuge-wallet',n===4?'Четыре разомкнутых кольца':'Ключи в сумке · '+keys),list,action]);
}
