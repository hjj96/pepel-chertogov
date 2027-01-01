'use strict';
/* Дорога над дорогой. Два колокола зовут одну почтовую ладью.
   Путь начинается у причала, нижним островам от него не достаётся пола. */
SFX.swift=(v,p,a)=>{
  for(let i=0;i<3;i++)a.o({w:'sine',f:[1930,2150,2490][i],f2:i===2?1800:2810,d:.092+Number(i===2)*.072,a:.02,dl:i*.105,v:v*(.036+i*.006),pan:p});
};
SFX.skyHorn=(v,p,a)=>{
  for(let i=0;i<3;i++)a.o({w:'sine',f:[196,294,391][i],f2:[201,297,395][i],d:1.55-i*.14,a:.13,dl:.12*i,v:v*.14/(1+i*.7),pan:p});
  a.n({type:'bandpass',f:507,f2:220,q:8,a:.3,d:1.73,v:.02*v,pan:p});
};
function swiftStart(s){
  s.eastT=s.westT=s.flutter=s.nestT=s.scout=0;
  s.skiff=null;s.bird=null;s.caught=false;
  s.keeper=postKeeper();
  s.windRings=[];
}
function swiftChick(b,x,y){
  const r=AERIE.blue,br=AERIE.bronze;
  b.ellipse(x,y-4,5,4,r[1]);b.ellipse(x+1,y-6,4,4,r[2]);
  b.ellipse(x+2,y-3,3,2,r[7]);b.rect(x+3,y-7,1,1,br[7]);
  b.line(x+5,y-6,x+7,y-5,br[6],2);b.line(x-2,y-4,x-7,y-1,r[3],2);
  b.line(x-7,y-1,x-10,y-2,r[2]);b.line(x-3,y,x+1,y,br[4]);
}
function swiftCage(b,x,y){
  const r=AERIE.rail,q=AERIE.bronze;
  for(const d of [1,-1]){
    b.path([x,y-28,x+d*9,y-22,x+d*11,y-17,x+d*11,y-3],r[2],2);
    b.path([x,y-28,x+d*8,y-22,x+d*10,y-17,x+d*10,y-3],q[4]);
  }
  for(const i of [-6,-2,2,6]){
    b.line(x,y-26,x+i,y-18,r[3]);b.line(x+i,y-18,x+i,y-3,r[3]);
  }
  b.ellipse(x,y-29,3,3,q[1]);b.ellipse(x,y-29,2,2,q[5]);
  b.rect(x-12,y-4,25,5,r[1]);b.rect(x-10,y-3,21,2,q[4]);
  b.rect(x-12,y-19,25,3,r[1]);b.rect(x-11,y-19,23,1,q[6]);
  swiftChick(b,x,y-5);
  for(const i of [-8,-3,8])b.rect(x+i,y-16,1,13,q[3]);
  b.rect(x+9,y-13,5,7,q[1]);b.rect(x+10,y-13,3,5,q[6]);b.rect(x+11,y-12,1,3,q[2]);
}
function swiftCageLight(p,x,y){
  const t=G.t;
  if(Math.abs(p.x-P.x)<143){
    const U=x+12,V=y-12;
    g.save();g.globalAlpha=.5+.4*Math.sin(t*6);
    northPixel(U-3,V,7,1,'#ffec8c');northPixel(U,V-3,1,7,'#fff0af');g.restore();
  }
  if(Math.sin(t*5)>.84)northPixel(x+6,y-9,3,1,'#dbc260');
}
function swiftBreak(p){
  if(p.k!=='swiftCage'||G.taken.skyChick)return;
  const s=northR();
  G.taken.skyChick=1;
  s.bird={x:p.x,y:p.y-14};
  s.flutter=2.3;s.scout=3.5;
  snd('swift',p.x);FX.embers(p.x,p.y-7,7,43);
  northTell('Стрижок не улетает. За носом ладьи на первой скале из травы торчат прутья гнезда.',6);
  saveGame();
}
function swiftHome(s){
  const T=G.taken;if(!T.skyChick||T.skyNest)return;
  T.skyNest=1;s.nestT=3.5;s.caught=false;
  T.offerings=northRelics()+1;
  northWhisper(AERIE.nest,'Дар ворону');snd('swift',AERIE.nest);
  northTell('Стрижок узнал гнездо. Теперь стая подхватит тебя при первом падении после отдыха.',6);
  saveGame();
}
function swiftCatch(p){
  const s=northR();
  if(!s||s.skiff||s.caught||!G.taken.skyNest)return false;
  const to=brink(P.safe!=null&&!inPit(P.safe)?P.safe:P.x,19);
  s.caught=true;
  s.skiff={birds:true,x:P.x,y:P.y,u:to,v:ground(to),age:0,dur:1.15};
  P.inv=2;P.vx=P.vy=P.lag=0;P.face=Math.sign(to-P.x)||1;P.air=false;
  P.skip=P.spiked=P.left=null;pSet('ride');
  snd('swift',to);northTell('Стрижи подхватили у самого дна. Дай стае отдохнуть у костра.',3.8);
  return true;
}
function swiftRing(s,x,y,strong=1){
  for(let i=0;i<3;i++)s.windRings.push({x,y,t:-i*.18,scale:strong});
  snd('toll',x,.57*strong);snd('swift',x,.54);
}
function swiftCall(s,east){
  const x=east?AERIE.east:AERIE.west,T=G.taken;
  if(east){T.skyCall=1;s.eastT||=AERIE.toll;}
  else s.westT||=AERIE.toll;
  swiftRing(s,x,ground(x)-65);
  if(east||T.skyCall){
    if(northTaleDone('isles')){
      northTell('За облаками отозвался рог. Под колоколом можно сесть в почтовую ладью.',5.8);
      snd('skyHorn',x,.66);
    }else northTell('Дальний причал молчит. Вернись к колоколу с синими рунами и зацепи его клинком в прыжке.',7);
  }
  saveGame();
}
function swiftPost(s,msg){
  const T=G.taken;
  const text=msg||(T.skyInk?'Крошка опять промокла. Письмо всё равно дойдёт. Стриж всегда помнит, у какого огня ему согрели лапки.':
    T.skyNest?'От твоего птенца в гнезде остался один пух. Куда теперь велишь лететь моим стрижам?':
    T.skyChick?'Стриж со сломанным крылом долетел до меня на твоём плече. Снеси его в гнездо на первом зубце за разбитой ладьёй.':
    'Из-за грома стрижи возвращаются без писем. А самый маленький давно пропал. Поищи его на разбитой ладье, под обрывком красного паруса.');
  const q=[el('h2','','Вигдис'),sagaNode('north-summary','Стрижиная почта'),sagaNode('',text)];
  if(T.skyNest&&!T.skyInk)q.push(sagaBtn('Отправить письмо во Двор углей',()=>{
    T.skyInk=1;s.mail=4;s.mailFrom=AERIE.keeper+s.keeper.offset;
    snd('swift',AERIE.keeper);saveGame();
    swiftPost(s,'Загляни к большому очагу. Там тебе оставят ответ под медной картой.');
  },'main'));
  if(T.stormVoice&&!T.skyReply)q.push(sagaBtn('Передать весточку от матери',()=>{
    T.skyReply=1;s.copper=0;T.ironOre=northOre()+2;snd('skyHorn',AERIE.keeper);saveGame();
    swiftPost(s,'Значит, услышала! Привяжу синюю ленту. Мама её сразу узнает. Возьми эти два осколка. Они звенят, когда мать поёт.');
  },'main'));
  q.push(sagaBtn('Спросить о грозе',()=>swiftPost(s,'Гнев Хлоррити ищет железо. Когда синева побежит по земле, оставь её позади. А если щит верный, подними его в миг удара.')));
  q.push(sagaBtn('Проститься',sagaClose));
  sagaOpen('north-vow',q,'play');
}
function swiftLetter(){
  const T=G.taken,first=!T.skyAnswer;
  if(first){
    T.skyAnswer=1;T.ironOre=northOre()+2;snd('got');saveGame();
  }
  const q=[el('h2','','Письмо из облаков'),sagaNode('north-summary','На сургуче отпечаток крошечной лапы'),
    sagaNode('','«Когда я первый раз ночевала в горах, было так страшно, что я всю ночь пела. К утру на подоконнике сидели три стрижа. Теперь мы с тобой знаем одних и тех же птиц. Вигдис».'),
    sagaNode('north-summary',first?'К письму привязаны два кусочка небесной руды. Руда × 2':'За печкой шелестят крылья.'),
    sagaBtn('Сложить письмо',sagaClose,'main')];
  sagaOpen('north-vow',q,'play');
}
function swiftEmbark(s,i,top){
  if(s.skiff||P.air||P.state!=='move')return;
  const x=top?AERIE.docks[i]:i?AERIE.east:AERIE.west,u=top?i?AERIE.east:AERIE.west:AERIE.docks[i];
  const y=top?-AERIE.loft:ground(x),v=top?ground(u):-AERIE.loft;
  s.skiff={x,y,u,v,age:0,dur:i?5.42:4.85,top,first:P.x,depart:swiftBerth(i,top),moor:swiftBerth(i,!top)};
  s.legendT=0;
  P.vx=P.vy=P.lag=0;P.inv=s.skiff.dur+.8;P.air=false;P.face=Math.sign(u-x);pSet('ride');
  P.skip=P.left=null;
  swiftRing(s,x,y-(top?17:64),.8);snd('skyHorn',x);
}
function swiftPrompt(s){
  const t=G.taken;
  if(northNear(AERIE.keeper,AERIE.loft,29))return {x:AERIE.keeper+s.keeper.offset,s:'Вигдис',run:()=>swiftPost(s)};
  for(let i=0;i<2;i++){
    const u=AERIE.docks[i],x=i?AERIE.east:AERIE.west;
    if(northNear(u,AERIE.loft,21))return {x:u,s:i?'К Висячему колоколу':'На западный причал',run:()=>swiftEmbark(s,i,true)};
    if(!northNear(x,0,20))continue;
    if(G.roam||t.skyCall&&northTaleDone('isles'))return {x,s:'К Стрижиной почте',run:()=>{
      if(i&&!t.skyCall){t.skyCall=1;s.eastT||=AERIE.toll;saveGame();}
      swiftEmbark(s,i,false);
    }};
    if(i||northTaleDone('isles'))return {x,s:i?'Ударить в колокол':'Позвать ладью',run:()=>{
      if(i)swiftCall(s,true);
      else{swiftRing(s,x,ground(x)-65);s.westT||=AERIE.toll;northTell('Восточный колокол молчит. Он висит над последним огнём.',5.2);}
    }};
  }
  if(!t.skyChick&&northNear(AERIE.catch,0,22))return {x:AERIE.catch,s:'Осмотреть клетку',run:()=>{snd('swift');northTell('Медная скоба по плечо. Одного удара по клетке хватит, чтобы выпустить стрижонка.',5.6);}};
  if(northNear(AERIE.nest,0,19)){
    if(t.skyChick&&!t.skyNest)return {x:AERIE.nest,s:'Вернуть стрижонка',run:()=>swiftHome(s)};
    return {x:AERIE.nest,s:t.skyNest?'Прислушаться':'Осмотреть гнездо',run:()=>{
      snd('swift',AERIE.nest);northTell(t.skyNest?s.caught?'Стая отдыхает. Разведи огонь и дай ей согреться.':'Стрижи кружат над пропастью. Подхватят тебя один раз.':'Два стрижа кружат над пустым гнездом. Третий голос доносится с разбитой ладьи.',4.8);
    }};
  }
  return null;
}
// Ладья ждёт на внешней стороне причала. Иначе при посадке
// мачта проходила сквозь крышу, а нос — сквозь колокол.
// У четырёх причалов разные выносы и высоты, сохраняем обратный путь.
function swiftBerth(i,top){
  const d=i?1:-1;
  if(top)return {x:AERIE.docks[i]+d*142,y:-AERIE.loft-35};
  const pier=i?AERIE.east:AERIE.west;
  return {x:pier-d*(i?144:137),y:ground(pier)-(i?88:82)};
}
function swiftCrossing(a,t,d){
  const from=a.depart,to=a.moor;
  const left=.226,right=.786;
  const k=clamp((t-left)/(right-left),0,1),p=smooth(k);
  const c=Math.sin(a.age*3.65);
  const sail=smooth(t/.097)*smooth((1-t)/.074);
  // Осадка при первом шаге и возврат после толчка на пристань.
  const sink=3.2*Math.sin(Math.PI*clamp((t-.203)/.065,0,1))-
    2.4*Math.sin(Math.PI*clamp((t-right)/.067,0,1));
  const wind=Math.sin(k*TAU*3);
  const x=lerp(from.x,to.x,p)+13*d*(1-smooth(t/.1)-smooth((t-.895)/.104));
  const y=lerp(from.y,to.y,p)-Math.sin(k*Math.PI)*51+wind*2+sink+(1-sail)*19+1.6*c;
  a.boatX=x;a.boatY=y;a.lift=sail;
  a.dip=0;a.leap=0;a.reach=0;
  if(t<left){
    const u=clamp((t-.059)/(left-.059),0,1);
    a.leap=Math.sin(u*Math.PI);
    a.dip=Math.sin(Math.PI*clamp(t/.065,0,1));
    a.reach=u;
    P.x=lerp(lerp(a.first,a.x,smooth(t/.057)),x,u);
    P.y=lerp(a.y,y,u)-a.leap*(a.top?40:50);
  }else if(t>right){
    const u=clamp((t-right)/(.964-right),0,1);
    a.leap=Math.sin(u*Math.PI);
    a.dip=Math.sin(Math.PI*clamp((t-.952)/.048,0,1));
    a.reach=u;
    P.x=lerp(x,a.u,u);
    P.y=lerp(y,a.v,u)-a.leap*(a.top?47:38);
  }else{
    P.x=x;P.y=y;
  }
  if(t>=.059&&!a.castOff){a.castOff=true;snd('swift',a.x,.7);}
  if(k>.02&&!a.sailed){a.sailed=true;snd('passGust',P.x,.63);}
  if(k>.87&&!a.arrive){a.arrive=true;snd('swift',a.u,.67);}
  P.face=d;
}
function swiftRide(s,dt){
  const a=s.skiff;
  if(!a)return false;
  if(P.state==='die'){s.skiff=null;return false;}
  a.age+=dt;
  const t=clamp(a.age/a.dur,0,1),d=Math.sign(a.u-a.x);
  P.inv=1.35;
  if(a.birds){
    P.y=lerp(a.y,a.v,smooth(t/.65))-Math.sin(t*Math.PI)*56;
    P.x=lerp(a.x,a.u,smooth((t-.36)/.61));
  }else{
    const was=P.y;
    swiftCrossing(a,t,d);
    // Вверх по дуге камера подхватывает ход ладьи. У причала
    // переходит на прыжок без резкой смены высоты под обрывом.
    const lead=clamp((was-P.y)/Math.max(dt,.001)/7,-23,38);
    a.lead=lerp(a.lead||0,lead,1-Math.exp(-14*dt));
  }
  P.vx=P.vy=P.lag=0;
  if(t===1){
    P.x=a.u;P.y=a.v;P.air=false;P.safe=brink(P.x,14);P.safeY=P.y;
    P.inv=1.4;pSet('land');P.hard=false;s.skiff=null;
    FX.dust(P.x,4,4);snd('stepStone',P.x);
    if(!a.top&&!a.birds){
      if(!G.taken.skyPost){G.taken.skyPost=1;northBanner('СТРИЖИНАЯ ПОЧТА',2.45);saveGame();}
      else northTell('На причалах поднимай вымпел, чтобы спуститься.',3.1);
    }
  }
  return true;
}


function swiftNest(){
  const b=new Buf(44,23),r=AERIE.rail,z=AERIE.bronze,R=rng(187);
  b.ellipse(22,16,14,6,r[1]);b.ellipse(22,12,16,4,r[2]);
  b.ellipse(22,12,11,3,r[1]);
  for(let i=0;i<36;i++){
    const u=R.int(-15,15),X=22+u,Y=R.int(12,18)-rn(Math.abs(u)*.21);
    b.line(X-4,Y-R.int(-2,3),X+R.int(0,5),Y+R.int(-2,3),R()<.8?r[R.int(2,5)]:z[4]);
  }
  for(const d of [1,-1]){
    let x=22+d*11;b.line(x,13,x+d*9,5,r[4]);
    b.line(x+d*5,9,x+d*5,3,r[3]);b.ellipse(x+d*6,5,2,1.5,AERIE.turf[5]);b.ellipse(x+d*6,3,1,1,AERIE.turf[6]);
  }
  b.outline(INK);
  return b.canvas();
}
function swiftBoatArt(){
  const w=176,h=150,x=85,y=128;
  const r=AERIE.rail,br=AERIE.bronze,b=new Buf(w,h);
  const a=drakkar(b,x,y,r,{L:55,H:17,s:.54,dir:1,up:37,planks:4,k:3,eye:br[7],seed:466});
  for(let i=-1;i<=1;i++){
    const u=i*.435,[X,Y]=a.at(u);
    wallShield(b,rn(X),rn(Y+8),7,i===0?PAINT.ochre:PAINT.blue,PAINT.black,i+1);
  }
  joist(b,x-33,x+34,y-17,3,711,{r});
  const sky=AERIE.blue,Z=y-103;
  // Парус выгибается над путником. Передняя снасть идёт за головой.
  b.line(x-25,Z,x+49,y-29,br[3]);b.line(x-24,Z,x-49,y-27,br[3]);
  swiftTimber(b,x-21,y-17,101,421,5);
  brace(b,x-54,Z+4,x+21,Z-8,4,44,{r});
  for(let j=0;j<52;j++){
    const top=Z+5-rn(j*.154),H=rn(22+(.5+.5*Math.sin(j/9))*7+Math.sin(j*.16));
    for(let i=0;i<H;i++){
      const n=(j+rn(1.7*Math.sin(i/9)))%12,u=i/H,v=Math.sin(u*Math.PI);
      const k=rn(2.1+v*1.83)+Number(n>4&&n<9)-Number(j<2||n<2);
      const q=j<6||j>45?AERIE.silk:j>17&&j<34?br:sky;
      b.set(x-48+j+rn(v*8),top+i,q[i>H-3?6:k]);
    }
  }
  bind(b,x-25,Z-3,8);swiftRivet(b,x-21,Z-1);
  rune9(b,x-16,Z+11,7,r[1]);rune9(b,x-15,Z+11,7,r[2]);
  b.noodle(x+11,Z-6,x+9,y-53,x+12,y-17,1,1,r[1]);
  b.noodle(x+11,Z-6,x+9,y-53,x+12,y-17,.45,.45,br[4],1);
  b.outline(INK);
  return {cv:b.canvas(),x,y:y-17,flag:[-21,-101]};
}
function swiftLoft(l,b){
  const u=AERIE.loft,y=WORLD_UP-u,x=AERIE.keeper,r=AERIE.rail,q=AERIE.blue;
  const {x0,x1}=LEDGES0.find(a=>a.h===u);
  const R=rng(165);
  // Под настилом сохранилось ребро старого судна, на нём спят стрижи.
  for(let i=x0;i<=x1;i++){
    const dx=(i-x0)/(x1-x0)*2-1;
    const h=rn(Math.sqrt(1-dx*dx)*35+vnoise(i/18,1,38)*14);
    for(let j=2;j<h;j++){
      const v=vnoise((i-j*.2)/12,j/4,419);
      b.set(i,y+j,AERIE.slate[clamp(rn(1.2+v*2-j/27),0,4)]);
    }
  }
  for(let i=0;i<10;i++){
    const a=R.int(x0+26,x1-25);
    swiftVine(b,a,y+9,R.int(20,46),a,AERIE.turf);
  }
  // Под обшивкой выступает киль. Три пояса сходятся у причалов,
  // не заслоняя рваную нижнюю кромку острова.
  for(let i=x0;i<=x1;i++){
    const s=(i-x0)/(x1-x0)*2-1;
    const h=rn(22*(1-s*s));
    for(let j=7;j<h+9;j++){
      const n=(j+rn(8*s*s))%6;
      b.set(i,y+j,r[j===h+8?0:n===0?1:n===1?4:j>h+3?2:3]);
    }
    b.set(i,y+h+5,q[4]);b.rect(i,y+h+6,1,2,q[1]);
    if(i%14===1)b.set(i,y+h+5,AERIE.bronze[5]);
  }
  // Под каждым стояком две укосины сходятся в башмак на нижнем брусе.
  const posts=[AERIE.docks[0]-13,x-45,x+45,AERIE.docks[1]+13];
  for(const X of posts){
    const edge=Math.abs(x-X)>50,w=edge?20:29,v=y+(edge?21:30);
    for(const d of [-1,1])brace(b,X+d*w,y+6,X,v,5,X+d,{r});
    stanchion(b,X,v+2,y+5,7,X,{r});
    joist(b,X-8,X+9,v-2,6,X,{r,k:-1});
    b.rect(X-3,v-3,7,8,q[0]);b.rect(X-2,v-2,5,6,q[2]);
    swiftRivet(b,X,v);
  }
  joist(b,x0,x1,y+1,8,603,{r});
  for(const X of posts)swiftRivet(b,X,y+6);
  for(let i=x0;i<x1;){
    const len=Math.min(R.int(12,25),x1-i);
    b.rect(i,y,len,4,r[2]);b.rect(i,y,len-1,2,r[4]);b.rect(i,y,len-2,1,r[6]);i+=len;
  }
  fir(b,1571,y,115,169,{r:HUE.teal,wide:.25});
  fir(b,1830,y,143,170,{r:HUE.pine,wide:.23});
  b.rect(x-45,y-1,91,1,r[0]);
  for(let j=0;j<14;j++){
    const v=y-7-j*6;
    joist(b,x-46,x+49,v,6,x+j,{r});
    b.rect(x-44,v+1,88,5,(X,Y,c)=>mix(c,r[2],.54));
  }
  for(const d of [-1,1]){
    const a=x+d*45;
    swiftTimber(b,a,y,96,454+d,8);
    b.rect(a-6,y-8,13,9,AERIE.slate[3]);b.rect(a-6,y-8,13,2,AERIE.slate[5]);
    const v=x+d*27;
    for(let i=0;i<3;i++){
      const y0=y-79+i*18;
      b.rect(v-9,y0,19,17,r[5]);b.rect(v-8,y0+1,17,14,r[2]);b.ellipse(v,y0+7,5,5,r[0]);
      b.rect(v-8,y0+13,17,2,r[4]);b.rect(v-10,y0+13,21,1,r[6]);
      if(d<0&&i!==1||d>0&&i===1)swiftChick(b,v,y0+12);
    }
    // Гнёзда и раскос насеста остаются свободны, даже над открытой крышкой.
    const tip=a+d*14;
    b.line(a,y-60,tip+2*d,y-60,q[0],4);
    b.line(a,y-61,tip+2*d,y-61,q[4]);
    b.line(a,y-53,tip-6*d,y-59,q[1],2);
    swiftRivet(b,a,y-59);
    swiftLantern(l,b,tip,y-47,13);
  }
  b.rect(x-15,y-59,31,59,r[1]);
  b.rect(x-12,y-56,25,55,r[0]);
  for(let i=0;i<5;i++){
    const X=x-11+i*5;b.rect(X,y-54,4,54,q[1+i%2]);
    b.rect(X,y-52,1,50,q[3]);
  }
  b.rect(x-11,y-47,23,2,r[3]);b.rect(x-11,y-8,23,2,r[3]);swiftRivet(b,x+7,y-31);
  // За короткими боковыми галереями на улицу выходят
  // насесты. Нижние подкосы не пересекают цепи фонарей.
  for(const d of [-1,1]){
    const u=x+45*d;
    swiftCorbel(b,u,y-86,d,17,r);
    joist(b,u-7,u+8,y-14,6,794+d,{r});
    b.rect(u-9,y-6,19,6,AERIE.slate[2]);b.rect(u-9,y-7,19,2,AERIE.slate[5]);
    stanchion(b,x+15*d,y,y-61,4,373+d,{r});
    brace(b,x+15*d,y-56,x,y-68,4,680+d,{r});
  }
  joist(b,x-17,x+18,y-60,5,348,{r});
  swiftRoof(b,x,y-94,64,39,-4,x);
  // Срезанный в торце круг под коньком с деревянной решёткой.
  b.ellipse(x-4,y-112,12,12,r[0]);b.ellipse(x-4,y-112,10,10,AERIE.bronze[4]);
  b.ellipse(x-4,y-112,9,9,q[0]);b.ellipse(x-4,y-112,7,7,AERIE.bronze[5]);
  b.ellipse(x-4,y-110,6,5,AERIE.bronze[7]);
  l.live.push({x:x-4,y:-u-112,kind:'wick',r:31,color:'#ffb04b',a:.47});
  for(const dx of [-5,0,5])b.rect(x-5+dx,y-119,2,15,r[2]);
  b.rect(x-11,y-113,15,2,r[2]);
  joist(b,x-18,x+11,y-102,4,544,{r});
  b.rect(x-9,y-85,19,18,r[1]);wallShield(b,x,y-76,10,PAINT.blue,PAINT.ochre,8);
  for(const [j,z] of AERIE.docks.entries()){
    const X=z+(j?13:-13),d=j?1:-1;
    swiftTimber(b,X,y,59,X,5);l.vanes.push([X,y-WORLD_UP-56,d,31,1]);
    // Серьга висит на свободном конце. Подкос позади цепи.
    brace(b,X,y-38,X+9*d,y-48,3,X,{r});
    joist(b,Math.min(X-3,X+18*d),Math.max(X+4,X+18*d),y-49,4,X,{r});
    swiftLantern(l,b,X+d*14,y-34,12);swiftRivet(b,X,y-47);
    b.rect(X-5,y-7,11,5,r[1]);b.rect(X-5,y-7,11,2,r[5]);
    swiftRivet(b,X,y-4);
  }
  brassSeat(b,'isles');
  l.skiff=swiftBoatArt();l.nest=swiftNest();
  const c=new Buf(24,16);
  swiftChick(c,12,14);c.outline(INK);l.chick=c.canvas();
}
function swiftStep(s,dt){
  postWelcome(s,dt,AERIE.keeper,AERIE.loft);
  brassStep(s,dt);
  for(const k of ['westT','eastT','flutter','scout','nestT','mail'])if(s[k]>0)s[k]=Math.max(0,s[k]-dt);
  for(let i=s.windRings.length-1;i>=0;i--){const a=s.windRings[i];if((a.t+=dt)>.92)s.windRings.splice(i,1);}
  if(P.state==='die')return;
  const t=G.t,T=G.taken;
  if(T.skyChick&&!T.skyNest){
    if(!s.bird||Math.abs(s.bird.x-P.x)>290)s.bird={x:P.x-20,y:P.y-40};
    const b=s.bird;
    const a=P.x-P.face*(23+4*Math.sin(t*2.7)),v=P.y-46+Math.sin(t*3)*6-s.flutter*6;
    b.x=lerp(b.x,a,1-Math.exp(-4.2*dt));b.y=lerp(b.y,v,1-Math.exp(-4.2*dt));
  }
  if(!T.skyChick&&Math.abs(P.x-AERIE.catch)<135&&s.scout<=0&&!G.calm){s.scout=5.1;snd('swift',AERIE.catch,.43);}
  if(T.skyInk&&s.mail>0)s.bird=null;
  for(const f of G.foes)if(f.type==='warg'&&f.state==='over'&&f.t<.07&&!f.dead){
    const gap=pitBetween(f.x0,f.x1);if(!gap)continue;
    const d=Math.sign(f.x1-f.x0);
    // Не прыгать через второй провал, если путник стоит на тесном зубце.
    const i=PITS.indexOf(gap),a=d>0?gap.x1:PITS[i-1]?.x1??0,b=d<0?gap.x0:PITS[i+1]?.x0??LEVEL_W;
    const m=Math.min(30,(b-a)*.42);f.x1=clamp(f.x1,a+m,b-m);
  }
  if(!s.skiff&&P.y<-220&&!s.high){
    s.high=true;
    for(const f of G.foes)if(f.aware&&f.y> -93&&!f.dead)f.aware=false;
  }else if(P.y>-80)s.high=false;
}
function swiftLife(X,Y,w){
  const s=northR(),l=W.north,T=G.taken;
  if(!s)return;
  const a=s.skiff,t=G.calm?0:G.t;
  if(Y(-AERIE.loft)>-6){
    const v=s.keeper,u=AERIE.keeper+v.offset;
    refugeFolk('vigdis',u,-AERIE.loft,v.face);
    const x=X(u),y=Y(-AERIE.loft);
    if(!T.skyInk){
      const k=y-61+rn(Math.sin(t*3)*2);
      northPixel(x-3,k-4,7,9,'#171017');northPixel(x,k-3,1,7,'#ffec9b');northPixel(x-2,k-1,5,1,'#ffec9b');
    }
    if(s.mail>0){
      const q=1-s.mail/4;
      const X0=rn(X(s.mailFrom??u)+34+q*q*315),Y0=rn(y-48-Math.sin(q*2.2)*70);
      northLine(X0-5,Y0+1,X0-3,Y0+6,'#673620');
      northPixel(X0-7,Y0+5,9,5,'#25161a');northPixel(X0-6,Y0+6,7,3,'#f1d496');
      northPixel(X0-3,Y0+6,2,3,'#9b3722');
      swiftWing(X0,Y0,1,t*17,2);
    }
    for(const [j,u] of AERIE.docks.entries()){
      const x=X(u),d=j?1:-1;
      northLine(x-5*d,y-13,x+5*d,y-13,'#c7ab73',2);
      northLine(x,y-18,x+5*d,y-13,'#ffe196');northLine(x,y-8,x+5*d,y-13,'#ffe196');
    }
  }
  brassLive(s,X,Y,w);
  const XN=X(AERIE.nest),YN=Y(ground(AERIE.nest));
  if(XN>-99&&XN<w+99){
    g.drawImage(l.nest,XN-22,YN-22);
    if(T.skyNest)g.drawImage(l.chick,XN-12,YN-22);
    for(const d of [-1,1]){
      const v=t*1.6+d,u=XN+rn(47*Math.cos(v));
      swiftWing(u,YN-50+rn(11*Math.sin(v*2)+11*d-s.nestT*6),Math.sin(v)>.0?-1:1,18*t+d,1,'#27373b');
    }
  }
  for(const q of s.windRings)if(q.t>=0){
    const t=q.t/.92;
    ringAt(g,X(q.x),Y(q.y),rn(6+q.scale*73*t),'#ffe895',.73*(1-t),.86);
  }
  if(T.skyChick&&!T.skyNest&&s.bird){
    const b=s.bird;
    swiftWing(X(b.x),Y(b.y),Math.sign(P.x-b.x)||1,21*t,2,'#163349','#d3e2be');
  }
  if(!a)return;
  if(a.birds){
    for(let i=0;i<7;i++){
      const v=t*6+i*TAU/7;
      swiftWing(X(P.x+Math.cos(v)*16),Y(P.y-26+Math.sin(v*2)*12),Math.sign(-Math.sin(v))||1,t*21+i,2,'#142d39');
    }
    glowAt(g,X(P.x),Y(P.y-17),48,'161,235,214',.28);
    return;
  }
  const d=Math.sign(a.u-a.x),c=l.skiff;
  g.save();
  g.globalAlpha=a.lift||0;
  g.translate(X(a.boatX??a.depart.x),Y(a.boatY??a.depart.y));
  g.scale(d,1);
  g.rotate(.028*Math.sin(a.age*3.65));
  g.drawImage(c.cv,-c.x,-c.y);
  for(let i=0;i<35;i++){
    const v=rn(Math.sin(a.age*7+i*.23)*2+Math.cos(i*.32)*1.5);
    northPixel(c.flag[0]-i,c.flag[1]+v,1,Math.max(2,rn(9-i*.21)),i%16<3?'#dda651':'#a73f2f');
  }
  for(let i=0;i<12;i++){
    const k=(i*.123+a.age*.67)%1;
    g.globalAlpha=a.lift*(1-k)*.85;
    northPixel(rn(-38-k*65+i*3),rn(12+k*7+Math.sin(i+k*5)*7),4+rn(k*9),1,'#fbebae');
  }
  g.restore();
}
function swiftLetterMark(X,Y,w){
  if(!G.taken.skyInk||G.taken.skyAnswer||X(1151)<-20||X(1151)>w+20)return;
  const x=X(1151),y=Y(ground(1151));
  g.save();
  northPixel(x-2,y-26,5,26,'#34251a');northPixel(x,y-26,2,25,'#835130');
  northPixel(x-8,y-27,17,13,'#281816');northPixel(x-7,y-26,15,10,'#e1c789');
  northLine(x-7,y-26,x,y-20,'#9b682c');northLine(x+7,y-26,x,y-20,'#9b682c');
  northPixel(x-1,y-22,3,4,'#a53926');northPixel(x,y-22,1,1,'#ffc056');
  northPixel(x-8,y-17,17,1,'#b89553');
  const v=rn(y-35+Math.sin(G.ft*3)*2);
  northPixel(x-2,v,5,1,'#ffe895');northPixel(x,v-2,1,5,'#ffe895');
  glowAt(g,x,y-21,22,'253,188,77',.23);
  g.restore();
}
(function equipSwift(){
  const d=LANDS.isles,t=d.tables;
  d.exits.find(e=>e.to==='refuge').x=42;
  KIND.swiftCage={w:27,h:32,hp:1,n:11,box:13,mat:'wood',heroOnly:true,art:swiftCage,live:swiftCageLight};
  t.PLACES.push(['swiftCage',AERIE.catch,{on:northHeight(t.HPTS,AERIE.catch)+26,once:'skyChick',seed:912}]);
  // Кромка внизу не должна тянуть с верхнего настила.
  for(const p of t.PITS)p.below=-148;
  for(const [x,h] of [[222,91],[463,64],[2737,73]]){
    t.PLACES.push(['sapling',x,{r:HUE.teal,tall:h,dir:1,seed:89+x}]);
  }
  t.PLACES.push(['sack',1628,{on:AERIE.loft,seed:1918}],['crate',1785,{on:AERIE.loft,seed:5251,loot:9}]);
  d.broke=swiftBreak;
  d.ride=dt=>swiftRide(northR(),dt);
  d.ridePose=()=>{
    const a=northR()?.skiff;
    if(a?.birds)return pose({bare:true,noShield:true,slung:!!P.L.shield,ln:-10,gk:1,g1x:11,g1y:-34,g2x:-10,g2y:-39,f1x:10,f2x:-7,f1y:-4,f2y:-9});
    // На гребне задирает голову. Ладонь держит талреп и следует за креном.
    const u=a?.age||0,h=Math.sin(u*3.65),k=a?.leap||0,v=a?.reach||0,c=a?.dip||0;
    return pose({bare:true,noShield:true,slung:!!P.L.shield,ln:4+h*1.6+k*(11-12*v)+c*8,
      gk:1,g1x:11+6*k,g1y:-32-h-5*k+10*c,g2x:-6-k*8,g2y:-17-k*7,
      nod:-9+3*h+12*k*v,f1x:8+6*k,f2x:-9-2*k,f1y:-8*k,f2y:-4*k,
      f1p:.33*k,f2p:-.74*k,hy:Math.cos(u*3.65)*.7+4*c,sy:2+Math.sin(u*3.65),ab:2,bb:3});
  };
  d.focusHeight=()=>{
    // Обычный прыжок не качает линию горизонта. Выше идём за ладьёй.
    const a=northR()?.skiff;
    if(a&&!a.birds){
      const t=a.age/a.dur,k=smooth(t/.18)*smooth((1-t)/.17);
      const seat=clamp(V.h*.62,120,V.gy+8);
      return Math.max(0,-P.y-heightAt(P.x)+(a.lead||0)+(seat-V.gy)*k);
    }
    const alt=-P.y-heightAt(P.x);
    return brassFocus(northR(),Math.max(0,alt-Math.min(V.gy*.107,22))*smooth((alt-60)/110));
  };
  d.fence=f=>{
    if(f.fly||f.ledge)return;
    // Для приземления нужен запас на отскок клинка от щита.
    const m=Math.min(38,(f.hi-f.lo-26)*.5);
    if(m>0){f.lo+=m;f.hi-=m;}
  };
})();
