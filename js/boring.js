'use strict';
/* Дежурный свет. В восьмой выработке нашли пустые сапоги,
   накрытые койки и обросшую шёлком машину, которой пробили первый ход. */
const PIT_LIT=268,PIT_ROSTER=730,PIT_RUN=1670,PIT_WIDOW=1967;
const PIT_CYCLE=6.64;
const PIT_GRUBS=[617,1059,1368,2032];
const PIT_WEB=ramp('#17171d #383539 #525153 #726c66 #898078 #aaa093 #ccc8b7');
function pitOldRoom(b,r,y,i){
  const {C,U}=LOWER_PIT,t=U-r.top,a=r.x0,z=r.x1,m=HUE.iron,c=MINE.copper;
  const roof=x=>rn(U-r.hi(x)),net=(x,v,pts,k=5)=>silkFan(b,x,v,pts,PIT_WEB,x+387,k);
  switch(i){
  case 8:{
    pitPassage(b,91,y-4,1885,-1);
    beam(b,139,y-101,442,y-101,13,751);
    for(const [a,z] of [[208,355],[355,438]]){
      for(const x of [a,z])beam(b,x,y-104,(a+z)>>1,y-119,8,x);
      beam(b,a,y-55,z,y-55,9,a);
      for(const x of [a,z])beam(b,x,y-32,x+(x===a?1:-1)*25,y-54,7,x);
    }
    for(const x of [142,208,355,438]){
      upright(b,x,t+27,y-5,11,x+519,4);
      pitShoe(b,x,y-5);
      cramp(b,x-5,t+27,11,5);
      beam(b,x,y-75,x+(x===438?-1:1)*24,y-99,5,x);
      for(const h of [97,18])cramp(b,x-5,y-h,11,6);
    }
    // Семь гнёзд. Между теми, что горят, висят запасные фонари.
    for(const x of [232,253,274,295,316,378,403]){
      const top=y-89;
      b.rect(x-9,top,19,33,MINE.deep);
      b.rect(x-9,top,1,33,m[3]);b.rect(x+9,top,1,33,m[1]);
      b.rect(x-9,top,19,1,m[1]);
      b.rect(x-10,y-57,21,3,TIMB[3]);b.rect(x-10,y-58,21,1,TIMB[6]);
      b.rect(x-5,y-87,11,3,m[2]);b.rect(x-4,y-87,9,1,m[3]);
      if(x===232||x===403){
        pitMasonry.eye(b,x,y-83,2,x===403?1:0,.055);
        continue;
      }
      b.rect(x-1,y-86,3,6,m[2]);
      if(x===274){
        // На свободной скобе нет стекла. Под ней скручен фитиль.
        b.rect(x-2,y-82,5,2,c[2]);b.set(x,y-82,c[4]);
        b.path([x-5,y-59,x+4,y-59,x+2,y-61,x-1,y-61,x-2,y-60],TIMB[6]);
        continue;
      }
      b.path([x-4,y-74,x-4,y-79,x,y-82,x+4,y-79,x+4,y-74],m[4]);
      pitMasonry.pin(b,x,y-82);
      b.rect(x-5,y-74,11,13,c[0]);b.rect(x-4,y-73,9,11,c[2]);
      b.rect(x-3,y-71,6,7,MINE.deep);b.rect(x-2,y-70,1,4,m[3]);
      b.rect(x-5,y-74,11,1,c[4]);b.rect(x-4,y-63,9,1,c[3]);
    }
    pitTablet(b,143,y-101,7,1);
    wheelRack(b,387,y-5);
    spade(b,411,y-5,8);pail(b,359,y-5);
    // Клеймо насоса закреплено на перемычке синего входа.
    b.rect(84,y-80,15,17,m[0]);cramp(b,85,y-79,13,15);hammerSign(b,91,y-73);
    pitMasonry.eye(b,338,y-93,9,0,.09);
    break;
  }
  case 9:{
    for(const x of [565,663,808,917]){
      cotNiche(b,x,y-6,1814+x,{empty:[1,1]});
      pitCollar(b,x,y-91,41);
      for(const d of [-1,1]){
        upright(b,x+d*41,y-58,y-4,9,x+d,4);
        pitShoe(b,x+d*41,y-4,13);
      }
      if(x===663||x===917){
        net(x-27,y-83,[[x+22,y-84],[x+36,y-58],[x+19,y-32],[x-11,y-26],[x-34,y-40]]);
        silkHammock(b,x+10,y-75,17,31,18,PIT_WEB);
      }
    }
    // В верхней обвязке место для камня каждой арки.
    const u=PIT_ROSTER;
    beam(b,a+12,y-102,z-12,y-102,8,1830);
    for(const k of [a+12,u,z-12])cramp(b,k-5,y-106,11,10);
    for(const x of [517,614,862,979]){
      pitMasonry.eye(b,x,y-95,x===614?7:10,x>780?1:0,.09);
    }
    // Доска смены закреплена на среднем столбе под балкой.
    for(const h of [80,48]){
      beam(b,u-15,y-h,u+15,y-h,6,721+h);
      cramp(b,u-5,y-h-3,11,7);
    }
    for(const d of [1,-1])b.rect(u+d*13,y-84,2,47,TIMB[4]);
    b.rect(u-15,y-82,30,41,TIMB[1]);b.rect(u-14,y-81,28,39,TIMB[3]);
    for(let n=0;n<7;n++){
      const x=u-9+(n%4)*6,v=y-78+13*Math.floor(n/4);
      b.path([x-1,v+2,x,v,x+1,v+1],m[5]);
      b.rect(x-2,v+3,5,8,c[2]);b.rect(x-1,v+3,3,7,c[4]);b.set(x,v+4,c[1]);
    }
    net(1002,y-104,[[906,y-102],[934,y-89],[949,y-62],[982,y-36],[1006,y-75]]);
    pickAxe(b,948,y-5,18);
    break;
  }
  case 10:{
    // Шахту с обеих сторон обняла фиолетовая жила.
    pitSide(b,a-2,v=>a+19+vnoise(v/36,2,441)*17,t-12,y+7,1,911);
    pitSide(b,z+2,v=>z-15-vnoise(v/41,2,442)*19,t-12,y+7,-1,912);
    for(const [x,h,v,len,d] of [[1114,180,-72,32,1],[1175,102,-80,33,1],[1457,157,-116,45,-1],[1571,238,-105,48,-1]]){
      giantShard(b,x,y+14,v,h,len,GEMV,x,{k:-.91,root:21});
      druse(b,x+d*17,y-5,6,x+11,{L:[9,28],sp:49,r:MINE.violet});
      gleam(x,C+26,74,'#b191e1',.53,.22);
    }
    for(const x of [1118,1233,1461,1580]){
      upright(b,x,roof(x)-11,y-5,13,x-813,4);
      pitShoe(b,x,y-5);
      if(x===1233||x===1461){
        const d=x===1233?1:-1;
        beam(b,x,y-137,x+d*51,y-185,10,x);
        cramp(b,x-7,y-142,15,7);
      }
      for(const h of [112,45,17])cramp(b,x-6,y-h,12,5);
    }
    // По краю подвешены цепи. Раскосы сходятся с несущими стойками
    // в глубине, оставляя лестницы открытыми.
    beam(b,1118,y-184,1580,y-184,12,124);
    for(const x of [1118,1233,1461,1580])cramp(b,x-8,y-191,17,14);
    const braces=[[[1118,29],[1233,-29]],[[1233,29],[1461,-29]],[[1461,29],[1580,-29]]];
    for(const [i,[x,z,h]] of LOWER_PIT.decks.slice(5).entries()){
      const v=U-h;
      for(const u of [x+6,z-6]){
        const under=i!==1&&u>1225&&u<1461;
        linkUp(b,u,under?y-104:roof(u)-5,v+16);
      }
      for(const [post,dx] of braces[i]){
        beam(b,post,v+41,post+dx*1.6,v+11,8,post+3);
        beam(b,post,v+34,post+dx,v+12,5,post);
        cramp(b,post-5,v+31,11,6);
      }
      beam(b,x-5,v+12,z+5,v+12,8,x-312);
      deck(b,x,z,v,x,{over:1});handrail(b,x+3,z-3,v-5,x,{h:14,k:3});
      for(const u of [x+6,z-6])cramp(b,u-5,v+8,11,9);
    }
    net(1234,y-55,[[1265,y-102],[1351,y-102],[1413,y-102],[1455,y-76],[1429,y-4]],7);
    net(1579,y-166,[[1457,y-190],[1461,y-122],[1524,y-63],[1577,y-55]],5);
    for(const [x,h,w,l] of [[1284,89,11,28],[1310,91,16,41],[1395,83,12,20],[1534,129,20,43]]){
      b.line(x,y-h+1,x,y-(x<1500?103:176),PIT_WEB[2]);silkHammock(b,x,y-h,w,l,x,PIT_WEB);
    }
    const l=1337;
    linkUp(b,l,roof(l)-3,y-173);hangLamp(b,l,y-174,16,{kind:1});
    for(const x of [1147,1539])hangLamp(b,x,y-45,3,{kind:1});
    break;
  }
  case 11:{
    for(const x of [1770,1925,2094,2231]){
      const w=x===2094?97:67;
      deepDrift(b,x,y-9,w,x===1925?97:88,x+144,{rail:0,lamp:0,far:2.6,vx:x<1960?-11:13});
    }
    for(const x of [1705,1840,1978,2132,2268]){
      upright(b,x,roof(x)-11,y-4,15,x,4);
      pitShoe(b,x,y-4,22);
      for(const d of [-1,1])beam(b,x,y-79,x+d*48,y-133,10,x+d);
      for(const d of [-1,1])beam(b,x,y-108,x+d*36,y-147,7,x+d,{k:3});
      for(const h of [143,95,13])cramp(b,x-7,y-h,15,7);
    }
    pipe(b,[PIT_RUN,y-17,PIT_RUN,y-164,2268,y-164],8,2917);
    pitMasonry.seat(b,2268,y-164,-1);
    for(const h of [133,146]){
      beam(b,1657,y-h,2303,y-h,9,h+16);
      b.rect(1657,y-h-5,645,4,m[1]);b.rect(1657,y-h-5,645,1,m[4]);
      for(let x=1659;x<2299;x+=10)b.rect(x,y-h-7,5,3,m[2]);
    }
    for(const x of [1858,2169])net(x,y-131,[[x-78,y-130],[x-37,y-55],[x,y-32],[x+64,y-76],[x+91,y-134]]);
    // Ближняя закраина рельса. По ней катятся обе звёздочки Крота.
    b.rect(1821,y-128,449,4,m[1]);b.rect(1821,y-128,449,1,m[3]);
    for(let x=1823;x<2269;x+=10)b.rect(x,y-131,5,3,m[2]);
    // Нижняя рейка не закрывает скобы двух восточных фонарей.
    for(const [x,h,len] of [[1731,127,17],[1798,127,17],[2014,123,28],[2097,123,5]])
      pitMasonry.eye(b,x,y-h,len);
    beam(b,1651,y-36,1690,y-36,6,1371);cramp(b,1661,y-40,17,9);
    hammerSign(b,1670,y-79,.82);
    pitTablet(b,2263,y-87,8,1);
    break;
  }
  case 12:{
    const lid=cribwork(b,{x0:a-12,x1:z+12,y:[[a,y-100],[2466,y-111],[2711,y-94],[z,y-101]],
      base:y-5,seed:3511,posts:[[2332,77],[2422,85],[2504,90],[2623,92],[2770,102],[2912,152]],joints:[2422,2770]});
    lode(b,[[2422,y-91],[2450,y-82],[2475,y-86],[2505,y-73]],9,345);
    pickAxe(b,2511,y-4,-11);spade(b,2524,y-4,14);
    for(const [x,len] of [[2388,18],[2464,31],[2609,8],[2814,18]])
      pitMasonry.eye(b,x,rn(lid(x))+1,len,0,x===2609?.055:.13);
    for(const x of [2566,2666,2756]){
      beam(b,x-36,y-52,x+37,y-52,8,800+x);
      for(const d of [-1,1]){
        const v=x+d*35;
        beam(b,v,y-48,v-d*17,y-30,7,x+d);
        beam(b,v-d*17,y-30,v-d*17,y-51,6,x+d);
      }
      for(const d of [-1,1]){
        // Подвесы идут вдоль торцов полки, мимо крайних крынок.
        const u=x+d*35,v=rn(lid(u));
        beam(b,u,y-53,u,v,4,x+d);
        cramp(b,u-4,v-3,8,6);cramp(b,u-3,y-55,7,6);
      }
    }
    deepDrift(b,2879,y-7,58,79,488,{vx:16,lamp:0,rail:0});
    pitTablet(b,2883,y-97,7,-1);
    break;
  }
  }
}
// Выбивают лишь сланец с застрявшим зубом. Рама врублена в обе крепи
// и вместе с порогом остаётся на месте, когда Крот пробивает ход.
function pitLintel(b,[a,z,h,head]){
  const y=LOWER_PIT.U-h,top=LOWER_PIT.U-head;
  for(let x=a;x<z;x++){
    const fold=foldAt(x);
    for(let v=top+9;v<y-7;v++)b.set(x,v,mix(layerAt(x,v,fold,.2),MINE.deep,.43));
  }
  crossbar(b,a-37,z+25,top,9,47,3,{cut:3});
  for(const [x,d] of [[2268,1],[2332,-1]]){
    strut45(b,x+6*d,d,top+25,top+9,632+x,3,{t:7});
    cramp(b,x-7,top+1,15,7);
    cramp(b,x-6,top+23,13,5);
  }
  crossbar(b,a-3,z+3,y-7,6,171,3);
  for(const x of [a,z-2]){
    b.rect(x,y-7,3,6,HUE.iron[2]);b.set(x+1,y-5,HUE.iron[5]);
  }
}
function pitCrag(q,n){
  return forged('pit.crag.'+n,()=>{
    const w=q.x1-q.x0,h=q.h1-q.h0,b=new Buf(w,h),r=MINE.stone,m=HUE.iron,c=MINE.copper;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const f=facet(x,y,9,12,2717);
      const k=rn(3+f.id*2+f.u-f.v*2-(f.e<.12?2:0));
      b.set(x,y,r[clamp(k-(!x||x===w-1||!y||y===h-1?3:0),0,6)]);
    }
    // Клинья забиты с разных сторон. Надломы растут от них к спирали.
    for(const [x,y,d] of [[1,12,1],[14,h-14,-1]]){
      b.poly([x,y-2,x+d*10,y,x,y+3],m[1]);
      b.line(x,y-1,x+d*8,y,m[4]);
      b.rect(x-1,y-3,3,7,c[1]);b.rect(x-1,y-3,3,2,c[4]);b.set(x,y-1,c[5]);
    }
    b.path([1,41,4,36,13,31,9,26,15,21],r[0],2);
    b.path([14,42,10,39,7,44,2,45,0,49],r[0],2);
    b.poly([2,35,12,30,15,36,9,44,3,43],m[1]);
    b.path([4,36,11,32,14,36,8,42,5,41],m[4],3);
    b.path([3,35,7,40,9,43],c[2],4);
    b.path([3,34,8,40,9,42],c[4],2);
    b.path([9,31,12,34,13,38],c[3],3);
    b.path([9,30,12,33,13,36],c[5]);
    b.line(4,34,8,32,m[5]);b.line(6,42,3,41,m[5]);
    for(let i=0;i<n;i++){
      const x=i%2?14:1,d=i%2?-1:1,y=[59,12,50,21,31][i];
      b.path([x,y,x+6*d,y-4,x+10*d,y-2,x+14*d,y-5],r[0],2);
      b.path([x+6*d,y-5,x+4*d,y-8,x+6*d,y-12],r[1]);
      b.line(x+3*d,y-4,x+6*d,y-6,r[6]);
    }
    return b.canvas();
  });
}
function wheelRack(b,x,y){
  for(const d of [0,20]){
    b.ellipse(x+d-11,y-18,11,17,TIMB[1]);
    for(let j=-15;j<=15;j++){
      const v=rn(Math.sqrt(1-(j/16)**2)*9);
      b.rect(x+d-11-v,y-18+j,v*2+1,1,TIMB[2]);b.rect(x+d-11-v,y-19+j,3,1,TIMB[4]);
    }
    for(const h of [8,28])cramp(b,x+d-21,y-h,20,4);
  }
  beam(b,x-25,y-3,x+25,y-3,5,145);
}


// При прыжке до верхней полки достаёт меч. Каждая крынка — отдельный
// предмет, с настоящими черепками. Под одну из них Лит спрятал гостинец.
belowThings(LOWER_PIT,LOWER_PIT.C+55,'urn:2542,2566,2642,2690,2731 jar:2590,2666,2755,2780');
const PIT_SHELL={...BROOD,
  hard:vmat(ramp('#100b07 #291409 #442215 #69381d #955430 #d69552 #ffe399')),
  blue:vmat(ramp('#0d0e0d #101b1a #19302c #294a44 #3a695b #73a389 #d0eace')),
  rim:vmat(ramp('#21100a #49271a #633620 #9a5a31 #c6854a #efb572 #ffe9b2'))};
function pitOldInit(s,foes){
  const {C}=LOWER_PIT;
  s.dig={t:0,x:1887,h:92,spin:0,s:'idle',dust:0,mark:new Set(),alarm:0};
  s.breaks=0;s.cracks=0;s.wick=0;s.coin=0;s.round=0;s.knocks=0;s.echo=[];
  s.eggs=PIT_GRUBS.map((x,i)=>({x,i,warm:0,spent:false,t:0}));
  wallBy('pit-veil').off=!!G.taken.digThrough;
  for(const [x,k,y=0,mn=480,mx=1644] of [
    [509,'spider'],[688,'spider'],[830,'longlegs'],[930,'spitter'],[1136,'spider',58,1059,1271],
    [1190,'spider'],[1460,'longlegs'],[1534,'spider',58,1424,1599],
    [1777,'spider',0,1657,2280],[2198,'spitter',0,1657,2280]
  ])foes.push(sagaFoe(k,x,{on:C+y,keepTo:[mn,mx],face:-1}));
  if(!G.taken.pitQueen){
    const f=sagaFoe('longlegs',PIT_WIDOW,{on:C,face:-1,pitQueen:true,mini:true,keepTo:[1655,2283],
      r:23,mid:25,title:'Медная вдова',shell:PIT_SHELL,hpMax:268,poiseMax:42,heavyBody:true,
      dims:[188,158,92,111],souls:340,speed:57,leash:420,breath:.61});
    f.shownBar=()=>f.aware&&!f.dead&&Math.abs(P.x-f.x)<346&&Math.abs(P.y+C)<72;
    const die=f.die,begin=f.start.bind(f);
    f.start=a=>{
      begin(a);
      if(f.atk)f.atk={...f.atk,reach:54,high:true,dmg:21,poise:26,hop:[.31,.61,16]};
    };
    f.die=o=>{
      if(f.dead)return;die(o);G.taken.pitQueen=1;G.taken.ironOre=northOre()+3;
      FX.sparks(f.x,f.y-26,1,18);snd('tapIron',f.x);
      northTell('На спине паучихи выросли три медных самородка. Альвису будет что плавить.',5.7);
      saveGame();
    };
    s.queen=f;foes.push(f);
  }
}
function pitTalkLit(){
  const t=G.taken,s=northR();
  const status=t.pitWick?'За светом зашёл? Фитиль сухой. Дам искру. Не стой рядом с бочкой смолы.':
    'Из клети я видел только твою руку да полоску солнца. Это мой фонарь. Запомни, у голодной кладки яйца дышат. Поднеси к ним огонь, пока не треснули.';
  const group=[el('h2','','Лит'),sagaNode('north-status','Ламповщик восьмой смены'),sagaNode('north-talk','«'+status+'»')];
  const actions=el('div','saga-actions');
  actions.append(sagaBtn(t.pitWick?'Дать огня':'Взять фонарь',()=>{
    s.wick=120;t.pitWick=1;sagaClose();saveGame();snd('flame',PIT_LIT);lamp(P.x,P.y-29,112,'#ffb04c',.66);
    northTell('Огня Лита хватит на две минуты. Паутина загорается, если подойти поближе.',6);
  },'main'));
  group.push(sagaBtn(t.pitTokens?'Кто был последним?':'Спросить о ночной смене',()=>{
    sagaClose();
    if(t.pitTokens){
      northTell('«Семеро сдали жетоны сами. За восьмого постучал ты. Свой жетон я верну, когда зажгут верхний свет».',7.4);
    }else{
      t.pitLitHint=1;northMark('mine2',PIT_ROSTER,LOWER_PIT.C,'Доска смены');
      northTell('«На ночь гасили свет, стучали три раза. В ответ один раз стучал тот, кто шёл будить остальных. Попробуй у доски».',8);
    }
  }));
  group.push(sagaBtn('Как разбудить Крота?',()=>{
    sagaClose();northMark('mine2',PIT_RUN,LOWER_PIT.C,'Пуск Крота');
    northTell('«Стукни по красной рукоятке и посторонись. Он на восьмой год застрял в паутине. Сейчас потянет».',7);
  }));
  actions.append(sagaBtn('Отойти',sagaClose));group.push(actions);
  sagaOpen('refuge-invite',group,'play');
}
function pitRoster(s){
  const t=G.taken;
  if(t.pitTokens){northTell('У восьмой бирки видна крошечная рука. На дереве нацарапано одно слово. «Сменил».',5.9);return;}
  if(s.coin>0)return;
  s.coin=.32;s.knocks++;snd('knock',PIT_ROSTER,1);
  FX.sparks(PIT_ROSTER,-LOWER_PIT.C-55,1,3);
  if(s.knocks<3){
    s.round=5.1;
    northTell(s.knocks===1?'Семь жетонов на восьми гвоздях. Против последнего гвоздя три зарубки.':'В глубине стены что-то шевельнулось.',3.1);
    return;
  }
  t.pitTokens=1;s.round=0;s.echo=[.64,1.17,1.84];s.knocks=0;
  if(northPin()?.id==='mine2'&&northPin().x===PIT_ROSTER)t.routeMark=null;
  gain('embers',174);saveGame();
  northTell('Из стены послышался один ответный стук. На гвозде качается восьмой жетон. В кармане потеплели угли.',6.9);
}
function pitStart(s){
  const q=s.dig;
  if(q.s!=='idle')return;
  q.s='prime';q.t=0;q.dust=0;q.mark.clear();q.alarm=.6;
  snd('chain',PIT_RUN);snd('rumble',q.x,.8);shake(1.7);
  if(northPin()?.id==='mine2'&&northPin().x===PIT_RUN)G.taken.routeMark=null;
  northTell('Дрожит рельс. Держись за рычагом, пока Крот не пройдёт.',3.8);
}
function pitCrush(s,iron=false){
  if(G.taken.digThrough)return;
  const h=LOWER_PIT.C;
  const x=PIT_SHAFT;
  s.cracks=iron?6:1+s.cracks;
  FX.stone(x,iron?-h-26:s.impact,12,73);snd('stone',x);shake(iron?4:1.5);
  if(s.cracks>=6){
    G.taken.digThrough=1;wallBy('pit-veil').off=true;
    const mark=G.taken.routeMark;
    if(mark?.id==='mine2'&&mark.h===h&&mark.label==='Завал')G.taken.routeMark=null;
    for(const k of [14,28,47,63]){
      crumbs(x,-h-k,'stone',12,iron?1:P.face,2);
      FX.dust(x,12,13,64,-h-k);
    }
    snd('rubble',x,1.5);shake(6);saveGame();
  }
}
function pitDrillHit(s,inReach,w,o,impact){
  const h=LOWER_PIT.C;
  if(inReach(PIT_RUN,h)&&s.dig.s==='idle'){pitStart(s);return 1;}
  if(!G.taken.pitTokens&&inReach(PIT_ROSTER,h,49,12)&&!s.coin){pitRoster(s);return 1;}
  if(impact!=null&&!s.breaks){
    s.breaks=.39;s.impact=impact;
    if(w>=1.5||o.plunge||o.blast)pitCrush(s);
    else{snd('tapIron',PIT_SHAFT);FX.sparks(PIT_SHAFT,impact,-P.face,6);}
    return 1;
  }
  return 0;
}
function pitOldPrompt(s){
  const {C}=LOWER_PIT,t=G.taken;
  if(northNear(PIT_LIT,C,21))return t.lampLift?{x:PIT_LIT,s:'Лит · ламповщик',run:pitTalkLit}:
    {x:PIT_LIT,s:'Прочесть мел на стене',run:()=>{
      northMark('mine2',1360,LOWER_PIT.A,'Окно ламповщика');
      northTell('«Кто сменит меня, подайте свет в клетку. Нижнее западное зеркало наверх, верхнее влево. Лит».',7.4);
    }};
  if(northNear(PIT_ROSTER,C,20))return {x:PIT_ROSTER,s:t.pitTokens?'Осмотреть жетон':'Постучать по доске',run:()=>pitRoster(s)};
  if(northNear(PIT_RUN,C,21))return {x:PIT_RUN,s:s.dig.s==='idle'?'Разбудить Крота':'Рычаг взведён',run:()=>pitStart(s)};
  if(!t.digThrough&&northNear(PIT_SHAFT,C,31))return {x:PIT_SHAFT,s:'Осмотреть завал',run:()=>{
    northTell('В камне застрял зуб бура. На западе виден рычаг. Ещё можно выбить клинья сильными ударами.',7.1);
    if(P.x<PIT_SHAFT)northMark('mine2',PIT_RUN,C,'Пуск Крота');
  }};
}


LANDS.mine2.heroBack=pitWick;
LANDS.mine2.broke=p=>{
  if(p.k==='silkNest'){
    const a=northR()?.eggs.find(q=>q.x===p.x);
    if(a&&!a.spent){
      a.spent=true;FX.ring(p.x,p.y-17,17,'#e98954',.24);
      snd('rip',p.x,.58);if(!p.byFoe)spill(p.x,p.y-12,9);
    }
  }
  if(p.x===2666&&p.k==='jar'&&!G.taken.pitCake){
    G.taken.pitCake=1;snd('got',p.x);gain('cake',2);saveGame();
    northTell('Сверху было написано «Соль». Внутри два ещё тёплых пирога.',4.4);
  }
};
function pitDigTick(s,dt){
  const q=s.dig,h=LOWER_PIT.C;
  if(q.s==='idle')return;
  q.t+=dt;
  const t=q.t,k=smooth((t-.05)/.93)*(1-smooth((t-4)/.86));
  q.spin+=dt*k*5.2;
  q.h=92-66*smooth((t-.87)/.62)*(1-smooth((t-4.1)/.61));
  const dist=smooth((t-1.42)/2.38)*(1-smooth((t-4.78)/1.82));
  q.x=1887+328*dist;
  const end=q.x+86,base=-h-q.h;
  if(t>PIT_CYCLE){q.s='idle';snd('chain',q.x,.84);return;}
  if(t>.85&&q.s==='prime'){q.s='bore';snd('chain',q.x);snd('rumble',q.x);}
  if(t>4.24&&q.s==='bore'){q.s='back';snd('hiss',q.x);}
  if(q.s!=='bore')return;
  q.dust-=dt;
  if(q.dust<0){
    q.dust=.09;
    const turn=rnd(0,27);
    FX.sparks(end-turn,base+8,1,3);
    if(end<2280){
      snd('tapIron',q.x,.16);
      FX.dust(q.x+18,3,14,24,-h);
    }else{
      snd('stone',end,.48);shake(1.7);
      FX.stone(2285,base+4,4,43);
    }
  }
  if(end>=PIT_SHAFT-2&&!G.taken.digThrough)pitCrush(s,true);
  smite(q.x+17,end,base-19,base+22,1,2.4,null,{foe:true,blast:true,from:q.x+12});
  for(const a of [P,...G.foes]){
    if(a.dead||a.state==='die'||q.mark.has(a))continue;
    const dx=a.x-q.x;
    if(dx<8||dx>93)continue;
    const dy=(22-13*clamp((dx-23)/60,0,1))+3;
    if(a.y<base-dy||a.y-2*(a.mid||21)>base+dy)continue;
    if(a===P){
      const res=strikePlayer({dmg:34,stam:84,x:q.x,push:190,cut:-86,heavy:true,unblock:true,fell:true});
      if(res==='dodge'||res==='none')continue;
    }else northWound(a,164,{dir:1,w:2.6,poise:105,push:176,cut:-68,heavy:true,fell:true});
    q.mark.add(a);snd('crunch',a.x);FX.sparks(a.x,base,1,17);shake(2.1);
  }
}
function pitOldStep(s,dt,active){
  const {C:h}=LOWER_PIT;
  s.breaks=Math.max(0,s.breaks-dt);s.coin=Math.max(0,s.coin-dt);
  if(s.round>0&&(s.round-=dt)<=0)s.knocks=0;
  if(s.echo.length){
    for(let i=0;i<s.echo.length;i++)s.echo[i]-=dt;
    if(s.echo[0]<=0){
      const n=s.echo.length;s.echo.shift();
      snd(n===3?'knock':n===2?'chainTick':'gem2',PIT_ROSTER,.7);
      if(n===3)FX.dust(PIT_ROSTER,4,13,22,-h-12);
    }
  }
  if(!active)return;
  pitDigTick(s,dt);
  if(s.wick>0){
    s.wick=Math.max(0,s.wick-dt);
    burnWebs(P.x-51,P.x+51,P.y,36);
  }
  if(Math.abs(P.y+h)>175)return;
  // К оставленной на карте цели можно вернуться с другого конца шахты.
  const mark=G.taken.routeMark;
  if(mark?.id==='mine2'&&mark.h===h&&mark.label==='Завал'&&!G.taken.digThrough)mark.x=pitApproach();
  // Дыхание кладки ускоряется до разрыва. Она не оживает повторно
  // после ухода игрока, и каждая реагирует только на свой ярус.
  for(const a of s.eggs)if(!a.spent){
    const p=a.p??=G.props.find(o=>o.k==='silkNest'&&o.x===a.x);
    if(!p||p.s!=='ok'){a.spent=true;continue;}
    const close=Math.abs(P.x-a.x),same=Math.abs(P.y+h)<45;
    if(s.wick>0&&same&&close<54){
      lamp(a.x,-h-16,84,'#ffb949',.5);FX.embers(a.x,-h-18,12,48);
      snd('flame',a.x,.7);smash(p,P.face,1.4);continue;
    }
    const before=a.warm;
    if(same&&close<125||a.warm>.62)a.warm+=dt/(1.85+a.i*.127);
    else a.warm=Math.max(0,a.warm-dt*.42);
    if(before<.21&&a.warm>=.21)snd('rip',a.x,.36);
    if(a.warm>.19)p.sh=.052+.046*Math.sin(s.time*15);
    if(a.warm>=1){
      a.spent=true;smash(p,P.face,1.4);
      for(const d of [-1,1]){
        const f=sagaCall('spider',a.x+d*7,{on:h,hatch:true,aware:true,noLoot:true,face:d,hpMax:10,souls:0,r:6,mid:8,speed:94});
        f.vx=d*69;f.cool=.65;f.fell?.(d,53,85);
      }
    }
  }
}
function pitMotorArt(){
  return forged('pit.motor',()=>{
    const b=new Buf(88,64),c=MINE.copper,m=HUE.iron;
    // Ободья чугунного цилиндра и медная обшивка с ручной клёпкой.
    for(let v=-23;v<=23;v++){
      const d=Math.sin((v+23)/46*Math.PI),k=clamp(rn(1.3+2.2*d-v*.051),1,5);
      const n=7+rn((1-d)*7);
      b.rect(n,32+v,74-n,1,c[k]);
      b.rect(n+2,32+v,7,1,m[k]);
      for(const x of [25,31,37,43])b.rect(x,32+v,4,1,m[k-1]);
    }
    for(const x of [19,52,69]){
      b.rect(x,6,6,53,m[1]);b.rect(x,7,5,49,m[2]);b.rect(x+1,7,3,28,m[4]);
      for(let y=10;y<54;y+=10){b.rect(x+1,y,3,3,m[0]);b.set(x+2,y,c[4]);}
    }
    pipe(b,[6,37,3,37,3,12,9,12,9,5,48,5,48,28],4,411);
    for(const y of [26,39])cramp(b,16,y,33,5);
    spoutFace(b,60,30,.48);
    return b.outline(EDGE).canvas();
  });
}
// Два винтовых гребня. Блик бежит по большой фаске и теряется за
// кромкой сверла. Вращение не меняет ни точки удара, ни длины бура.
function pitAuger(i){
  return forged('pit.auger'+i,()=>{
    const b=new Buf(74,54),c=MINE.copper,m=HUE.iron;
    for(let x=0;x<=66;x++){
      const r=rn(22*(1-x/70)**.73),phase=x/23-i/18;
      for(let j=-r;j<=r;j++){
        const angle=Math.asin(j/r);
        const t=((phase+angle/Math.PI)%1+1)%1;
        const bevel=t<.21;
        if(!bevel&&Math.abs(j)>r*.8)continue;
        const u=Math.cos(angle+.39),k=rn(1.14+u*2.7+.51*Math.sin((x+j)/6)+(t<.08?1.4:t<.16?.82:t<.28?-1.5:0));
        b.set(x+3,j+27,(bevel?c:m)[clamp(k,0,5)]);
      }
    }
    for(const x of [3,8]){b.rect(x,4,4,47,m[1]);b.rect(x+1,5,2,43,c[3]);b.rect(x+1,8,2,15,c[5]);}
    b.path([69,25,72,27,69,29],m[4],2);
    return b.outline(EDGE).canvas();
  });
}
function pitDrillDraw(s,X,Y,w){
  const q=s.dig,h=LOWER_PIT.C,top=Y(-h-144),x=X(q.x),y=Y(-h-q.h);
  if(!onScreen(x,w,128)||y<-80||top>V.h+17)return;
  const run=q.s!=='idle';
  northPixel(x-31,top-3,62,7,'#31221a');northPixel(x-30,top-2,60,2,'#9b6839');
  for(const d of [-1,1]){
    const a=x+d*23;
    northPixel(a-4,top,9,y-top-14,'#201915');
    northPixel(a-3,top,7,y-top-14,'#575451');northPixel(a-3,top,1,y-top-14,'#918574');
    for(let v=y-24;v>=top+12;v-=13)northPixel(a-5,v,11,4,'#352f2d');
    // Оборот за восемь шагов рейки. Впадины на x = 10n + 0.5.
    whirl(cogWheel(12,8),a,top,(q.x+d*23-.5)*TAU/80);
  }
  g.drawImage(pitMotorArt(),x-51,y-32);g.drawImage(pitAuger(rn(q.spin*18)%18),x+16,y-27);
  whirl(cogWheel(11,10,1),x-15,y,q.spin*TAU*.25);
  for(const d of [-1,1]){
    const flash=run&&q.s!=='back'&&Math.sin(G.ft*17)>-.46;
    northPixel(x+d*5,y-4,4,3,flash?'#fff5b4':'#cc6332');
  }
  if(run)addLight(q.x+2,-h-q.h-3,78,'#ff7925',.8,.26);
}


// Лампа Лита крепится к крюку на наплечнике. При перекате она
// поднимается вместе с крюком и не уходит под землю.
function pitWick(SX,SY,j){
  const s=northR();
  if(!(s?.wick>0)||!P.neck||P.state==='die'||G.trans)return;
  const x=P.wx(P.neck[0])+j,y=P.wy(P.neck[1])+(P.lag||0)+(P.sink||0);
  const a=G.calm?0:rn(Math.sin(P.ph||0)*Math.min(1,Math.abs(P.vx)/82));
  const u=-P.face*(16+a),v=Math.min(3-a,Math.floor(P.y-y)-14);
  const fade=Math.min(1,s.wick*.28);
  if(P.state==='ride'||P.state==='ladder'){
    addLight(x,y+5,124,'#ffb25b',fade*.88,.32);
    return;
  }
  g.save();g.translate(SX(x),SY(y));
  northLine(-1,4,u-1,v-4,'#291c13',3);
  northLine(0,4,u,v-4,'#c38d51');
  northLine(u-1,v-4,u-1,v+1,'#4c3525',3);
  northLine(u,v-4,u,v,'#da9f58');
  pitOilLamp(u,v,1.73);
  g.restore();
  addLight(x+u,y+v+7,124,'#ffb25b',fade*(.88+.06*Math.sin(G.ft*14)),.32);
}
function pitOldDraw(s,X,Y,w){
  const {C:h}=LOWER_PIT,t=G.taken;
  const v=Y(-h);
  if(v<-80||v>V.h+211)return;
  if(onScreen(X(PIT_LIT),w,54)){
    if(t.lampLift)pitLamplighter(s,X,Y,PIT_LIT,h,true);
    else for(let j=0;j<3;j++)northPixel(X(PIT_LIT)-8,v-39+j*4,16-j*3,1,'#b1aa8d');
  }
  if(onScreen(X(PIT_ROSTER),w,54)){
    const x=X(PIT_ROSTER)+9,y=v-65;
    if(t.pitTokens&&s.echo.length<2){
      const u=x+rn(Math.sin(G.ft*4)*2);northLine(x,y,u,y+4,'#a38560');
      northPixel(u-2,y+4,5,7,'#c87a31');northPixel(u-1,y+4,3,6,'#ffe584');
    }
    if(!t.pitTokens||s.echo.length)addLight(PIT_ROSTER,-h-58,48,'#ffbd67',s.coin?.91:.58,.24);
    for(let i=0;i<3;i++)northLine(x-6+i*3,v-54,x-5+i*3,v-57,s.knocks>i?'#ffe9a1':'#9e7b5d');
  }
  for(const a of s.eggs)if(a.warm>0&&!a.spent&&onScreen(X(a.x),w,72)){
    const amp=a.warm*(.66+.36*Math.sin(a.warm*31));
    addLight(a.x,-h-21,57,'#ff6e32',amp,.25);
    for(const [u,z] of [[-9,12],[3,17],[6,9],[0,25]]){
      const x=X(a.x)+u,y=v-z;
      northPixel(x-1,y-1,2,2,amp>.46?'#ffed93':'#fa7835');
      if(amp>.51)northLine(x+1,y-3,x-1,y+3,'#512622');
    }
  }
  if(onScreen(X(PIT_RUN),w,86)){
    const q=s.dig,k=q.s==='idle'?0:smooth(q.t/.29)*smooth((PIT_CYCLE-q.t)/.26);
    pitLever(X,Y,w,PIT_RUN,h,lerp(-.75,.76,k),true,'#ed7541');
  }
  pitDrillDraw(s,X,Y,w);
  if(!t.digThrough&&onScreen(X(PIT_SHAFT),w,71)){
    const q=wallBy('pit-veil');
    g.drawImage(pitCrag(q,s.cracks),X(q.x0),Y(-q.h1));
    if(s.breaks>0)addLight(PIT_SHAFT,s.impact,61,'#ffcd81',s.breaks*2,.24);
  }
}
