'use strict';
/* Гарнизоны. Знак / после расстояния — номер помоста от начала дороги. */
const NORTH_TROOPS={
  inn:'soldier:1004,1035 bow:1360 guard:1560 torch:1680 soldier:2147 spear:2422 guard:3297 bow:3560/2,3942/3 spear:3510,3630,3766 axe:4030 torch:4170,4230 soldier:4404 rune:4470 guard:4680 bow:5155 berserk:5256 soldier:5580,5690,5950 enchanted:6145 bow:6290/4 spear:6410 axe:6640 dark:6860',
  harvest:'reaper:498,664 wolf:756 bow:1354/1 guard:1137 wolf:1713,1786 reaper:2160,2290,2321 rune:2410 wolf:2680 bow:2935/3 seer:3204 guard:2832 reaper:3356,3418,3486 wolf:3576 soldier:3950 enchanted:4169 bow:4500/4 reaper:4677,4714,4751 rune:5103 wolf:5207',
  barrows:'clerk:985/0,1860/2,2796,3152/3,4650 dark:2260 bow:1596/1,4132/4 heap:4290',
  wild:'wolf:510,587,788 bow:982/0,1360/1,1716/2 spear:1256,1436 longlegs:1685 guard:2331 bow:2500/4 wolf:2459,2654,2729 boar:2875 torch:3182,3340,3455 enchanted:3640 dark:3770 white:4296,4442,4739 wolf:4201,4833,4938 troll:5136 spitter:5521/6 spider:5641,5743,6090',
  web:'spider:410,468 longlegs:732 spitter:922/0,1218/2 spider:939,1063/2,1236,1297,1371,1486/7 dark:1461 longlegs:1994 spider:2050,1953/8,2230/3,2442/5 spitter:2547/5 soldier:2634 puppet:2750 spider:2770/10,2694/4 enchanted:3000 puppet:3111 spitter:3142/11 longlegs:3363',
  pass:'white:501,748 bow:604/0 spear:979 enchanted:1072,1388 white:1605,1746 guard:2230,2315 bow:2515/1 white:2540,2742,2983 enchanted:2889,3210,3394 white:3946,4492 bow:5673/2 spear:5394,5574 white:5810 enchanted:5938',
  isles:'soldier:432 wolf:613 bow:878 guard:1619 spear:1799 wolf:1985,2071 rune:2451 enchanted:2848',
  storm:'spear:520,635 bow:768 rune:1080 guard:1211 white:1619 enchanted:1757,2069 rune:2175',
  forge:'enchanted:604,1134,1754,2179,2696 torch:933,1170,2001,2331 guard:1482,2533'
};
function sagaSpawn(id){
  const o=NORTH[id], troops=[], t=G.taken;
  LAND.runtime={
    id,time:0,bolts:[],marks:[],bones:[],bands:[],once:{},snare:0,webs:[],grain:new Set(),roofs:[],ice:[],weather:0,
    toss:2.4,avalanche:0,heat:0,chill:0,storm:2.2,day:0,whistle:3,dark:0,water:0,lit:0,visitX:0,arena:0,battle:null,
    cart:null,trails:[],lavarise:0,daze:0,legend:'',legendT:0,skadiT:5.8,allyT:1,charged:0,progress:0
  };
  const s=northR();
  if(id==='refuge'){
    const f=northFires(id)[0];G.fires[f.i]=true;G.lastFire=f.i;
  }
  for(const l of LEDGES0){l.off=false;delete l.crack;}
  refill(LEDGES,LEDGES0);refill(LADDERS,LAND.tables.LADDERS);
  for(const l of LADDERS)l.off=false;
  for(const p of PITS){p.ice=false;p.cold=0;}
  // У двух сводов ряды размыкаются по обе стороны лестницы.
  if(id==='barrows')for(const [x,n=6] of [[470,5],[840],[1150],[1313,3],[1596,3],
      [1874,3],[2153,3],[2330],[2550],[2920],[3610],[3810],[4650]])s.bands.push({x,n});
  if(id==='web')silkRed(s);
  if(id==='wild')s.webs.push({x:6040,y:ground(6040),cut:false});
  if(id==='pass')passStart(s);
  if(id==='isles')swiftStart(s);
  if(id==='ring')cupInit(s);
  if(id==='storm')wireStart(s);
  if(id==='forge')slagStart(s);
  if(id==='throne')troops.push(...lastGuards(s));
  if(id==='prison'&&t.inCell)northTakeSteel();
  for(const group of (NORTH_TROOPS[id]||'').split(' ').filter(Boolean)){
    const [kind,row]=group.split(':');
    if(kind==='drowned'&&t.drowned)continue;
    for(const segment of row.split(',')){
      const [x,i]=segment.split('/').map(Number), opts=i==null?{}:{ledge:LEDGES0[i]};
      if(kind==='ashen')opts.pile=true;
      // За сигнальной нитью. С места привала и с тропы Лога паука ещё не будят.
      if(id==='wild'&&kind==='spider'&&x===6090)opts.sleep=true;
      // Дозорный ходит мимо сушилки, но не видит гостя за стеной сруба Товы.
      if(id==='wild'&&kind==='guard')opts.sight=85;
      // Из-под сводов видна дорога. До первых шагов по ней путник
      // укрыт от дозора над лестницами и дьяка на помосте.
      if(id==='barrows'){
        if(x===1860)Object.assign(opts,{face:1,sight:119});
        if(x===2260)opts.sight=210;
        if(kind==='bow')opts.sight=x===1596?133:110;
      }
      if(id==='harvest'&&kind==='soldier'&&x===3950)opts.sight=108;
      if(id==='harvest'&&kind==='wolf')Object.assign(opts,{rye:true,sight:135,title:'Ржаной волк'});
      if(id==='forge'){
        opts.sight=kind==='torch'?123:x===1482||x===2696?75:99;
        if(kind==='enchanted'){opts.firebound=true;opts.title='Жаровой страж';}
      }
      if(kind==='white')Object.assign(opts,id==='pass'?alpineWolf(x):{look:'white'});
      if(id==='isles')opts.sight=kind==='bow'?163:kind==='enchanted'?66:116;
      if(id==='storm'&&kind==='white')opts.sight=89;
      const f=sagaFoe(kind,x,opts);
      if(opts.firebound)f.enchant='fire';
      if(id==='pass')passPatrol(f,kind);
      troops.push(f);
    }
  }
  if(o.lord&&!G.bossDead){
    const x=rn(lerp(ARENA.x0,ARENA.x1,id==='twins'?.38:.62));
    troops.push(id==='throne'?lastCrown():new SagaLord(o.lord,x));
    if(id==='twins')troops.push(new SagaLord('mani',2*LAND.axis-x));
  }
  return troops;
}
const NORTH_WAVES=[
  ['Волки','wolf wolf soldier'],
  ['Сомкнуть щиты','guard spear bow soldier'],
  ['Уголь и сталь','torch enchanted rune axe'],
  ['Белые сети','spider spider longlegs spitter spider seer'],
  ['Костяной круг','bones bones clerk bones enchanted bones'],
  ['За зеркалом','mirror guard guard berserk white'],
  ['Две стаи','wolf white wolf white bow bow'],
  ['Колокол','guard clerk bones heap'],
  ['Последний рог','berserk enchanted seer axe troll']
];
function sagaBarrier(){
  return LAND.id==='ford'&&(!!northR()?.battle?.active||!G.roam&&!G.taken.fordHeld);
}
function northHold(x){
  const s=northR();
  if(s.battle?.active){
    if(s.id==='ring')return cupHold(s,x);
    if(s.id==='ford')return clamp(x,230,630);
  }
  if(s.id==='ford'&&!G.roam&&!G.taken.fordHeld)return Math.min(x,609);
  if(s.id==='prison'&&G.taken.inCell){
    const {left,right,gate}=GAOL.cell;
    return clamp(x,left,wallBy('cell-door').off?right:gate-17);
  }
  return x;
}
function northHorn(){
  const ring=LAND.id==='ring';
  if(!ring){fordRally();return;}
  const rows=[el('h2','','Медный круг'),sagaNode('north-talk','Ворота закроются на время боя. Между волнами вернётся часть жизни. За каждую чистую победу — ещё горсть углей.'),
    sagaNode('north-status','Рекорд · '+(G.taken.ringBest||0)+' из 9 волн')];
  for(const [n,s] of [[3,'Испытание'],[6,'Дружина'],[9,'Последний рог']])
    rows.push(sagaBtn(s+'  ·  '+n,()=>northStartBattle(n),n===3?'main':''));
  rows.push(sagaBtn('Отойти',sagaClose));sagaOpen('ring-trial',rows);
}
function northStartBattle(limit){
  if(G.mode==='saga')sagaClose();
  const s=northR();if(s.id==='ford'){fordRally();return;}
  cupBegin(limit);
}
function northBattleEnd(b){
  b.active=false;const T=G.taken;
  T.ringBest=Math.max(b.limit,T.ringBest||0);T.ringRuns=(T.ringRuns||0)+1;
  northBanner('КРУГ ЗАМКНУЛСЯ',3.3);
  gain('embers',b.limit*125);T.ironOre=northOre()+Math.ceil(b.limit/3);
  if(b.limit===9&&!owns('spine'))gain('spine');
  if(b.limit>=6)T.offerings=northRelics()+1;
  snd('win');AU.music('calm');saveGame();
}
function northBattleStep(dt){
  const s=northR(),b=s.battle;
  if(P.state==='die'||G.trans)return;
  if(s.id==='ring'){cupStep(s,dt);if(b?.active)cupWave(s,b,dt);}
  else if(b?.active&&b.ford)fordClash(b,dt);
}
