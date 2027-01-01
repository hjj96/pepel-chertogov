'use strict';
/* Двадцать маленьких историй. Первые следы видны в самих землях.
   На карту попадает только то, что игрок уже заметил. */
const NORTH_TALES={
  refuge:[986,0,'cat','Мурлык у огня','Погладить кота','На лавке под ясенем дремлет кот. Из-под лапы поблёскивает медь.','Кот выкатил из-под лавки медную пряжку. Ворон оценит.'],
  ring:[783,0,'wreath','Суд зрителей','Поклониться трибунам','На щите выбито «Не пропусти ни одного удара».','За чистую победу тебе бросили венок. Слышишь, как скандируют твоё имя?'],
  inn:[557,0,'candles','Третий ворон','Зажечь свечу','В корчме пустует третье место. На столе три фитиля.','Ворон оставил капюшон с чёрными перьями. У поленницы во Дворе углей он узнает своего.'],
  harvest:[2110,0,'eyes','В подкладке','Заглянуть под шляпу','Пугало прячет глаза, пока вокруг шумит рожь.','Из соломы выбежал мышонок. В потайном шве шляпы остались угли мельника.'],
  barrows:[4535,0,'chime','Звонарь без рук','Прочесть три зарубки','Три черты на кресте идут от тонкой к толстой.','Умолкли три колокола. В оставленных могилах наконец стало тихо.'],
  wild:[4523,0,'fox','Чужие следы','Присесть рядом','Следы кончаются у корня. Зверёк боится топота.','Зверёк подбросил носом гладкий камень и скрылся за деревом.'],
  web:[1912,0,'harp','Нити норн','Перебрать струны','Ветки держат три нити. Звук меняется с каждым спасённым пленником.','На трёх нитях сыграна песня пленных. Пряха выронила клубок.'],
  delta:[1764,24,'boat','Малая ладья','Спустить лодочку','В борту детской лодки вырезано имя Хельги.','Ладья вышла на воду. На мачте вспыхнул огонёк. Теперь паром довезёт до последнего очага.'],
  holm2:[1577,0,'fish','Соляной улов','Поднять сеть','Сеть шевелится против течения.','Из сети выскользнула золотая рыба. У ног осталась одна чешуйка.'],
  bone:[92,22,'lantern','Разговор с тенью','Поднести факел','Чёрный светильник. Нужен живой огонь, чтобы увидеть его тень.','Тень склонила голову. На камне осталась печать стражи.'],
  prison:[679,282,'tally','Четвёртый узник','Постучать в стену','Три зарубки, потом две, потом одна. Сначала спусти воду.','Кто-то отстучал в ответ. Из шва в кладке выпал последний ключ.'],
  mine2:[1284,843,'vein','Синяя жила','Простучать породу','Слева от зеркала видна трещина. По камню надо бить сильно.','Пласт слюды раскрылся. Под ним руда для двух закалок.'],
  burrow:[361,320,'kettle','Миска поварёнка','Заглянуть под крышку','У великанши за столом всегда накрыто на одного больше.','Под крышкой спал кот. Вы поделили ужин на двоих.'],
  ford:[552,0,'shield','Братья по щиту','Поднять щит','Поперёк щита вырезаны имена узников. Он ждёт конца битвы.','На свободном месте кто-то вырезал твой шлем. Щит повесили у костра под синим флагом.'],
  pass:[1986,0,'spring','Подо льдом','Согреть руки','Лёд под ногами дышит. В паре поднимаются крошечные огоньки.','Горячий ключ освободил застрявшую подо льдом руну.'],
  twins:[387,0,'dial','Затмение','Повернуть солнечные часы','Две рукояти в камне. Принеси меч того, кто падёт последним.','Солнечный свет и лунная тень легли в одну борозду.'],
  isles:[1056,0,'wind','Звон над бездной','Дёрнуть за шнур','У колокола нет языка. Его можно задеть клинком в прыжке.','Колокол зазвенел без языка. Ветер принёс перо с другого берега.'],
  storm:[1040,0,'rod','Приручённый гром','Заземлить мачту','Внизу лежит медная цепь. Закрепи её и отбеги до вспышки.','Гром ушёл по цепи в землю. На меди остался отпечаток молнии.'],
  forge:[2238,0,'whistle','Поющий пар','Открыть заслонку','Над горном свисток. Остуди его зубцы зимним клинком.','Горн запел на три голоса. В глубине горы чей-то шаг сбился с ритма.'],
  throne:[1725,0,'vow','Старая клятва','Опустить меч','На скамье остался зарубленный шлем и след сломанного клинка.','В пустом зале пахнет хлебом. Кто-то снова произнёс твоё имя.']
};
const northTaleDone=id=>!!G.taken['tale-'+id];
const northTaleSeen=id=>!!G.taken['track-'+id]||northTaleDone(id);
const northTaleCount=()=>Object.keys(NORTH_TALES).filter(northTaleDone).length;
const taleY=q=>q[1]?-q[1]:ground(q[0]);
function northChime(i,x) {
  const s=northR();
  if(!s)return;
  s.song=i;s.songT=1.1;
  snd(['gem2','gem1','glint'][i]||'gem2',x,.62);
  for(let j=0;j<3;j++)putFx({t:-j*.135,x,y:(DEEP?P.y:ground(x))-30,d:.6,glow(q,u,X,Y){
    ringAt(g,X(x),Y(q.y-10*u),rn(3+23*u),'#f2d896',.79*(1-u),.8);
  }});
}
function northStory(id){
  const q=NORTH_TALES[id],s=northR(),T=G.taken;
  if(!s||id!==s.id||!q||northTaleDone(id)||P.state==='die')return;
  T['track-'+id]=T['tale-'+id]=1;
  const [x,h]=q,y=taleY(q);s.afterglow=5;
  let gift='Дар ворону';
  if(['mine2','barrows','storm','forge','ford'].includes(id)){
    const n=id==='mine2'?2:1;T.ironOre=northOre()+n;gift='Руда × '+n;
    if(id==='storm'){P.might=1;s.charged=8;}
    if(id==='barrows')for(const v of s.bones)v.broken=true;
  }else if(id==='prison'){T.rustKeys=(T.rustKeys||0)+1;gift='Ржавый ключ';}
  else if(id==='ring'||id==='harvest'||id==='twins'||id==='throne'){
    const n=id==='throne'?1729:id==='twins'?888:id==='ring'?333:144;northCoin(n);gift=n+' углей';
  }else if(id==='inn'&&!owns('head:raven')){gain('head:raven');gift='Капюшон ворона';}
  else if(id==='holm2'&&!owns('scale')){gain('scale');gift=CHARMS.scale.name;}
  else if(id==='isles'&&!owns('feather')){gain('feather');gift=CHARMS.feather.name;}
  else if(id==='burrow'){P.hp=P.chip=maxHp();P.flasks=flaskMax();gain('cake',2);gift='Лепёшки × 2';}
  else {T.offerings=northRelics()+1;}
  if(s.id==='ring'){s.cheer=4;FX.embers(P.x,P.y-61,24,80);}
  if(northTaleCount()===Object.keys(NORTH_TALES).length){
    T.goldenTail=1;
    northBanner('ДВАДЦАТЬ ИСТОРИЙ',4,'win');
    if(!owns('cape:raven'))gain('cape:raven');
  }
  snd('got');FX.ring(x,y-17,41,'#ffe996',.6);lamp(x,y-26,92,'#ffb35f',.68);
  northWhisper(x,gift);northTell(q[6],7);
  if(id==='isles')swiftCall(s,false);
  saveGame();
}
function northStoryBell(x){
  const t=G.taken;if(northTaleDone('barrows'))return;
  const a=YARD_BELLS.indexOf(x),i=t.bellCount||0;
  t['track-barrows']=1;
  if(a===i-1){northTell('Этот колокол уже откликнулся. Осталось · '+(3-i));return;}
  t.bellCount=a===i?i+1:a===0?1:0;
  if(t.bellCount===3)northStory('barrows');else {northTell(t.bellCount?'Отозвалось колоколов · '+t.bellCount+' из 3':'Эхо оборвалось. Начни у ограды.');saveGame();}
}
function northStoryPrompt(s){
  const id=s.id,q=NORTH_TALES[id],t=G.taken;
  if(!q||G.inBoss||s.battle?.active)return null;
  const [x,h,kind,name,action,clue,after]=q,done=northTaleDone(id);
  const target=id==='burrow'&&done?larderKittenX(x):x;
  // У правого края лавки можно сразу погладить ещё раз, не отходя от кота.
  const radius=id==='throne'?26:id==='refuge'&&P.x>x?30:20;
  if(!northNear(x,h,radius)&&(target===x||!northNear(target,h,20)))return null;
  if(id==='inn'&&(s.ambush||s.sundown)||id==='delta'&&(s.launch>0||done))return null;
  if(done&&!['refuge','pass','web','delta','ring','burrow','forge'].includes(id))return null;
  if(id==='forge'&&done)return s.steam>0?null:{x,s:'Дать гудок',run:()=>kilnWhistle(s,true)};
  return {x:target,s:id==='burrow'&&done?'Погладить кота':action,run(){
    t['track-'+id]=1;
    if(id==='refuge'||id==='burrow'){
      const purr=()=>{snd('purr',target,.74);s.purr=2.6;};
      if(id==='refuge'){
        // Встать у свободного края: рука на загривке, щит за спиной.
        return strollTo(x+CAT_REACH,()=>{
          if(northR()!==s||G.trans){pSet('move');return;}
          P.face=-1;pSet('pet');purr();
          if(done)northTell(t.goldenTail?'В знак двадцати историй кот разрешил тебе сесть на его лавку.':'Кажется, это его двор. Мы здесь гости.');
        });
      }
      purr();
      if(!done){
        if(P.x>x)t.lidRight=1;
        s.lid=.68;snd('tapIron',x);
      }
      if(done){northTell(t.goldenTail?'В знак двадцати историй кот разрешил тебе сесть на его лавку.':'Кажется, это его печь. Мы здесь гости.');return;}
    }
    if(id==='delta'){s.launch=4.4;snd('plash',x);return;}
    if(id==='web')northChime(s.song==null?0:(s.song+1)%3,x);
    if(id==='pass'){s.chill=0;s.steam=3;P.st=maxSt();healEl(P,'ice');}
    if(id==='ring'){cupBow(s,done,after,clue);return;}
    if(done){northTell(after);return;}
    switch(id){
      case 'inn':
        innLight(s);return;
      case 'harvest':
        if(s.grain.size<12||!s.grain.has(Math.floor(x/4))){northTell(clue);return;}
        s.mouse=2.1;break;
      case 'barrows':northTell(clue+' Звони от ограды к пристани.');return;
      case 'wild':
        if(!(s.quiet>1.3)){northTell(clue);return;}
        s.foxLeap=3;break;
      case 'web':
        if((t.silkSaved||0)<3){northTell(clue+' Спасено · '+(t.silkSaved||0)+' из 3');return;}break;
      case 'bone':if(!(s.lit>0)){northTell(clue);return;}s.duty=5.1;break;
      case 'prison':
        if(!(s.drained>0)){northTell(clue);return;}
        s.knocks=(s.knocks||0)+1;snd('knock',x,.9);
        if(s.knocks<3){northTell(['','С той стороны ответили дважды.','Ещё раз.'][s.knocks]);return;}break;
      case 'mine2':case 'isles':northTell(clue);return;
      case 'holm2':s.leap=2.6;snd('splash',x);break;
      case 'ford':if(!t.fordHeld){northTell(clue);return;}break;
      case 'twins':
        if(!['moon','sun'].includes(BAG.arm)){northTell(clue);return;}
        s.dialTurn=1.94;s.startDial=twinHours(s);snd('hall',x,.53);break;
      case 'storm':wireJoin(s,1);return;
      case 'forge':if(BAG.arm!=='winter'){northTell(clue);return;}kilnWhistle(s);break;
      case 'throne':if(BAG.arm!=='dawn'){northTell('В углубление ляжет только целый Рассвет.');return;}break;
    }
    northStory(id);
  }};
}
function northStorySword(x0,x1,y0,y1,w,o) {
  const id=LAND.id,q=NORTH_TALES[id];
  if(!q||northTaleDone(id)||o.foe||o.soft)return;
  if(id!=='isles'&&id!=='mine2')return;
  const [x]=q,y=taleY(q)-(id==='mine2'?10:65);
  if(x0>x+8||x1<x-8||y0>y+11||y1<y-11)return;
  if(id==='isles'?P.air:w>1.6||o.blast||P.state==='smash'||P.state==='plunge'){
    northChime(2,x);northStory(id);
  }
}
function northStoryStep(s,dt){
  const id=s.id,q=NORTH_TALES[id];
  if(!q)return;
  for(const k of ['songT','steam','launch','purr','foxLeap','leap','afterglow','mouse','cheer'])if(s[k]>0)s[k]=Math.max(0,s[k]-dt);
  const close=Math.abs(P.x-q[0])<79&&Math.abs(P.y-taleY(q))<60;
  if(close&&!northTaleSeen(id)){G.taken['track-'+id]=1;saveGame();}
  if(id==='refuge'){
    // Пряжка появляется при первом касании. Прерванный подход её не выдаёт.
    if(P.state==='pet'&&P.t>=.55&&s.purr>0&&!northTaleDone(id))northStory(id);
    // Угомонился — ляжет, вскинет голову на шаги и иногда оглянется на Ранвейг.
    const dx=P.x-q[0],phase=s.time%18,watch=close&&Math.abs(dx)<64;
    // От топота и звона рядом с лавкой кот на миг прижимает уши.
    // Держать кнопку бега недостаточно для бесконечного испуга.
    if(!G.calm&&watch&&Math.abs(dx)<43&&!s.purr&&
      (P.state==='roll'||ATK[P.state]||Math.abs(P.vx)>100)&&
      s.time-(s.catAlarm??-8)>4)s.catAlarm=s.time;
    const mistress=!G.calm&&phase>6&&phase<8.5&&refugeHere('ranveig');
    const wake=watch||s.purr||mistress;
    s.catUp=clamp((s.catUp||0)+dt*(wake?3.5:-1.6),0,1);
    const look=watch?clamp(dx/14,-1,1):mistress?1:0;
    s.catLook=lerp(s.catLook||0,look,Math.min(1,dt*11));
  }
  if(id==='wild'&&!s.foxLeap){
    const hurry=close&&!s.purr&&(Math.abs(P.vx)>53||P.air||ATK[P.state]);
    s.foxShy=clamp((s.foxShy||0)+dt*(hurry?6:-1.6),0,1);
  }
  s.quiet=close&&Math.abs(P.vx)<1&&P.state==='move'?(s.quiet||0)+dt:0;
}
// Мурлык. Лапы на нулевой отметке, отсюда считаем изгиб спины и посадку головы.
const CAT_BED=7,CAT_REACH=25;
// Ближняя рука идёт по дуге над ушами. Дальняя опирается на колено.
function courtKittenPose(t){
  const down=smooth((t-.05)/.45)*smooth((2.26-t)/.44);
  const k=smooth((t-.34)/.26)*smooth((1.98-t)/.26),w=Math.sin((t-.30)*11);
  const p=mixPose(P_EASE,pose({...KNEEL,bx:4.8,by:10.7,ay:5.5}),down);
  p.bare=p.noShield=true;p.slung=!!P.L.shield;
  p.sy+=Math.sin(G.t*1.7)*.5;p.ln+=2.3*k;p.nod+=2*k;
  p.ax=lerp(p.ax,15+1.53*w,k);p.ay=lerp(p.ay,.88+.28*w,k)-18*k*(1-k);
  p.ab=lerp(p.ab,2,k);p.op1=.6*k;p.op2=.45*down;
  return p;
}
const MURLYK={
  b:new Buf(46,27),cv:document.createElement('canvas'),
  ash:ramp('#18161b #302d34 #484651 #66656c #959392 #c3b9a2'),
  gold:ramp('#321d18 #6d361c #a95319 #ce7221 #f5ad3d #ffdf89'),
  milk:ramp('#9c8675 #cbb8a4 #f6e8ca #fff5d8')
};
function northKitten(x,y,id,s,face,dip,air){
  const home=id==='refuge',d=home||s.mews!=null?1:larderKittenSide();
  const t=G.calm?0:s.time,m=MURLYK,b=m.b.clear(),a=G.taken.goldenTail?m.gold:m.ash,c=m.milk;
  const X=23,Y=25,up=home?smooth(s.catUp||0):1,look=home?(s.catLook||0):face*d;
  const purr=s.purr&&!air?smooth((2.6-s.purr)*5)*smooth(s.purr*3):0;
  const stretch=home?(1-up)*smooth((t%18-12)/.74)*smooth((15-t%18)/1.2):0;
  const age=s.time-s.catAlarm;
  const startled=home&&!purr&&age<.84?smooth(age/.09)*smooth((.84-age)/.53):0;
  const breath=Math.sin(t*2.9),lift=up+purr*(home?-.25:.32)-.34*startled;
  // Плечи опускаются между передних лап. Задние лапы распрямляются первыми.
  const hip=X-4+rn(up-stretch),high=Y-4-rn(4*stretch+air);
  const chest=X+2+rn(2*stretch+air),back=Y-3-rn(Math.max(0,3*lift+.62*breath+air));
  const front=chest+rn(1+5*(1-up)+3*stretch+3*air);
  // Полосатый хвост от крестца, последний изгиб и кончик запаздывают.
  const wave=Math.sin(t*3.1),flick=Math.sin(t*1.7)+(startled?1.8*startled*Math.sin(age*20):0),raise=clamp(.46*up+.5*purr+stretch,0,1);
  let u=hip-2,v=high;
  for(let i=1;i<=13;i++){
    const q=i/13,h=q*q;
    const nx=hip-2-(5+air*4)*Math.sin(q*2.4)+h*(flick+raise*2);
    const ny=lerp(high,Y-2,Math.sin(q*1.8))-h*(3+wave*2.4+raise*8)-stretch*q*5;
    b.capsule(u,v,1.3,nx,ny,1.2,i>11?c[1]:a[i%4<2?1:4]);
    u=nx;v=ny;
  }
  b.capsule(hip,high,3.8,chest,back,2.85,a[3]);
  b.capsule(hip,high-1,2.5,chest,back-1,1.8,a[4]);
  for(let n=0;n<3;n++){
    const f=.17+.27*n,U=lerp(hip,chest,f),V=lerp(high,back,f);
    b.line(U,V-2.7,U-.65,V-.8,a[2]);
  }
  // Согнутая задняя лапа, ближнее бедро и светлые носочки.
  const heel=hip-1-rn(air*3),foot=Y-1-rn(air*2);
  b.line(hip,high,heel,foot,a[2],2);
  b.ellipse(hip,high+1.6,3.2,2.35,a[2]);b.ellipse(hip-.5,high+.9,2.8,1.8,a[3]);
  b.rect(heel,foot,3,1,c[1]);
  b.capsule(chest+1,back,1.5,front+2,foot,1,a[2]);b.rect(front+1,foot,3,1,c[1]);
  b.ellipse(chest+.5,back+.4,2.5,2.65,c[1]);
  b.capsule(chest-1,back+.4,1.65,front-1,foot,1.1,a[4]);
  b.rect(front-1,foot-1,2,1,c[1]);b.rect(front-1,foot,3,1,c[3]);
  // Шея и медный бубенчик. Во время еды движется морда, а не весь спрайт.
  const hx=chest+rn(2+look+dip*(s.mews!=null?1.1:.35)+stretch+air-up);
  const hy=Y-4-rn(6*lift+.3*breath+purr*.55*Math.sin(t*7)+air*2)+dip;
  b.capsule(chest,back,2.1,hx,hy,2.6,c[1]);
  if(up>.5&&dip<3){
    b.rect(hx-3,hy+3,5,1,hex('#952522'));b.set(hx+1,hy+4,hex('#fdc14d'));
  }
  const blink=purr>.1||up<.32&&!air||t%4.17>4.01||stretch>.5;
  const turn=rn(look),nose=hx+turn;
  for(let f of [-1,1]){
    const ear=hx+4*f,tw=rn(3*startled)+(Math.sin(t*2.8+f)>.96?1:0);
    b.line(ear,hy-2,ear,hy-6+tw,a[2]);
    b.line(ear-f,hy-2,ear-f,hy-5+tw,a[4]);
    if(tw<3)b.set(ear-f,hy-4+tw,hex('#de947c'));
  }
  b.ellipse(hx+.5,hy,4.55,3.15,a[4]);b.rect(hx-2,hy-3,5,1,a[5]);
  b.set(hx-1,hy-3,a[2]);b.set(hx+1,hy-3,a[2]);b.set(hx,hy-2,a[3]);
  b.ellipse(nose+.5,hy+1.7,3.2,1.32,c[2]);
  for(let f of [-1,1]){
    const ex=hx+(f<0?-3:2)+(turn===-f?turn:0);
    b.rect(ex,hy-(blink?0:1),2,blink?1:2,a[0]);
    if(!blink)b.set(ex+(turn>0?0:1),hy,hex('#e4ee84'));
    b.line(nose+f*3,hy+1,nose+f*4,hy+1,c[1]);b.set(nose+f*5,hy+1,c[0]);
  }
  b.set(nose,hy+1,hex('#b9695d'));
  b.outline(rgb(14,11,14,164)).canvas(m.cv);
  g.save();g.translate(rn(x)+(home?1:0),rn(y)-(home?CAT_BED:0));g.scale(d,1);
  g.drawImage(m.cv,-X,-Y);
  if(s.purr&&!air&&(!home||s.purr<2.05)){
    const y0=hy-Y-11-rn(((home?2.05:2.6)-s.purr)*7%11);
    for(const [x0,dy,w] of [[-2,0,2],[1,0,2],[-2,1,5],[-1,2,3],[0,3,1]])northPixel(hx-X+x0,y0+dy,w,1,'#ffb37b');
  }
  g.restore();
}
/* Крошечные силуэты остаются в сетке героя. Блик даёт подсказку
   только с близкого расстояния. */
const FOX_ART={b:new Buf(66,39),cv:document.createElement('canvas'),
  a:ramp('#190e0b #53251a #9e4724 #c8682e #f8913e #ffbe76'),
  milk:ramp('#675847 #ac9b80 #cfbfa6 #ffedd1')};
function northPet(x,y,fox,id,s,face,dip=0,air=0){
  if(!fox)return northKitten(x,y,id,s,face,dip,air);
  const done=northTaleDone(id);
  if(done&&!s.foxLeap)return;
  const T=G.t,k=s.foxLeap?1-s.foxLeap/3:0,j=G.calm?0:Math.sin(T*3.1),f=face||(k>0?1:P.x>NORTH_TALES[id][0]?1:-1);
  // Белый кончик хвоста запаздывает за спиной. Кисти лап собираются
  // под животом при приземлении и вытягиваются на следующем прыжке.
  const run=k>0,phase=k*4*Math.PI,leap=Math.abs(Math.sin(phase));
  const tuck=run?1-leap:0,dx=run?rn(leap*4):0;
  const {b,cv,a,milk}=FOX_ART;b.clear();
  const shy=run||s.purr?0:smooth(s.foxShy||0);
  const hip=30-dx,back=27-rn(2*leap-shy),chest=39+dx-rn(2*shy),neck=run?25:23+rn(3*shy);
  let tx=hip-3,ty=back;
  for(let i=1;i<=16;i++){
    const u=i/16,flick=Math.sin(T*3-u*2.35);
    const X=hip-3-rn(run?u*21:Math.sin(u*2.72)*12+u*5);
    const Y=back-rn(run?u*(6+flick*5)+3*Math.sin(u*3):u*(14+flick*3-11*shy));
    const r=1.6+1.94*Math.sin(u*3.1);
    b.capsule(tx,ty,r,X,Y,r,i>12?milk[1]:a[2]);
    b.line(tx,ty-r*.6,X,Y-r*.6,i>12?milk[3]:a[4],2);
    tx=X;ty=Y;
  }
  for(const near of [0,1]){
    for(const fore of [0,1]){
      const root=fore?chest:hip,d=fore?1:-1;
      const step=run?d*rn(7*leap-4*tuck)+(near?1:-2):near?2:-2;
      const knee=root+rn(d*((fore?0:-4)+leap*3));
      const paw=root+step,floor=36-rn(leap*4+(!near&&run?2:0)),fur=near?a[3]:a[1];
      b.path([root,back,knee,31-rn(leap*2),paw,floor-2],fur,3);
      b.rect(paw-1,floor-4,3,3,a[0]);b.rect(paw-1,floor-2,4,2,milk[near?2:0]);
    }
    if(!near){
      b.capsule(hip,back,6.5,chest,neck,5.5,a[2]);
      b.capsule(hip,back-2,5.4,chest,neck-2,5,a[3]);
      b.line(hip-1,back-7,chest,neck-6,a[4],2);
      b.ellipse(chest+1,neck+1,4,6,milk[1]);b.ellipse(chest+1,neck,3,5,milk[2]);
    }else b.ellipse(hip,back,4.5,4.6,a[3]);
  }
  const hx=chest+(run?4:1),hy=neck-(run?5:7)+rn(tuck+(s.purr?1:j*.6));
  for(const side of [-1,1]){
    const x0=hx+side*5,tip=x0+side*2-(run?2:rn(5*shy));
    const top=hy-11+rn(4*shy);
    b.poly([x0-3,hy-2,tip,top,x0+3,hy-2],a[2]);
    b.poly([x0-2,hy-2,tip,top+3,x0+2,hy-2],hex('#d18c60'));
    b.line(tip,top,tip,top+1,a[0]);
  }
  b.ellipse(hx,hy,7.6,6,a[3]);b.rect(hx-5,hy-4,10,2,a[4]);
  b.path([hx-3,hy-4,hx-1,hy-2,hx+2,hy-5],a[2]);
  const nose=hx+(run?6:2),blink=s.purr||!G.calm&&T%4<.13;
  b.ellipse(nose,hy+3,5,2.4,milk[2]);b.rect(nose,hy+1,2,2,a[0]);
  b.rect(hx-3,hy+5,7,2,hex('#872e24'));b.rect(hx,hy+6,3,3,hex('#b28232'));b.set(hx+1,hy+6,hex('#ffe88c'));
  for(const i of [0,1]){
    const x0=hx-4+i*6+(run?2:0);
    b.rect(x0,hy-2,3,blink?1:3,a[0]);if(!blink)b.set(x0+1,hy-1,hex('#f6d87d'));
  }
  b.outline(EDGE).canvas(cv);
  g.save();g.translate(rn(x+136*k),rn(y-leap*10));g.scale(f,1);g.drawImage(cv,-35,-36);
  if(s.purr){
    const y0=-29-rn((2.6-s.purr)*8%13);
    for(const [x0,dy,w] of [[5,0,2],[8,0,2],[5,1,5],[6,2,3],[7,3,1]])northPixel(x0,y0+dy,w,1,'#ffb37b');
  }
  g.restore();
}
function northStoryDraw(X,Y,w){
  const s=northR(),id=LAND.id,q=NORTH_TALES[id];if(!q||!s)return;
  const [u,h,kind]=q,x=X(u),y=Y(taleY(q)),done=northTaleDone(id),t=G.t;
  if(x<-210||x>w+210)return;
  g.save();g.globalCompositeOperation='source-over';g.globalAlpha=1;
  const ink='#1c1817',wood='#533320',edge='#8f673e',brass='#d19a4d',lit='#ffe691',iron='#615f55',cyan='#b1f5f3';
  const dot=(a,v,W,H,c)=>northPixel(x+a,y+v,W,H,c),line=(a,v,b,l,c,size=1)=>northLine(x+a,y+v,x+b,y+l,c,size);
  if(kind==='cat'||kind==='fox')northPet(x,y,kind==='fox',id,s);
  if(kind==='candles'){
    for(let j of [-9,7]){dot(j,-17,3,17,wood);dot(j,-17,1,16,edge);}
    dot(-14,-18,28,5,wood);dot(-14,-18,28,1,'#d4a674');
    // Три чеканных щитка прикрывают фитили от ветра у самой двери.
    for(let j=0;j<3;j++){
      const n=-9+j*8,v=j===1?-31:-26,a=n+1;
      dot(a-4,v-8,9,-v-10,ink);dot(a-3,v-10,7,3,ink);
      dot(a-2,v-11,5,1,edge);dot(a,v-11,1,1,brass);
      dot(a-3,v-8,7,-v-10,'#392521');dot(a-2,v-9,5,1,'#573126');
      dot(a-3,v-7,1,3,edge);dot(a+3,v-7,1,3,wood);
      dot(a-3,-20,7,2,edge);dot(a-3,-20,7,1,brass);
      dot(a-1,v,3,-20-v,'#bc9961');dot(a,v,2,-20-v,'#f3d996');
      dot(a-2,v+1,1,2+j,'#ceaf76');dot(a,v-2,1,2,ink);
      if(done||s.lamps>j){
        fireWax.put(x+n+1,y+v-1,u*.13+j*.17,.8);
        addLight(u+n+1,taleY(q)+v-4,33,'#ffaa44',.53+.05*Math.sin(t*9+j*2),.13);
      }
    }
  }
  if(kind==='chime')g.drawImage(yardCross(u,done?3:G.taken.bellCount||0),x-18,y-52);
  if(kind==='tally'||kind==='vow'){
    if(kind==='vow'){
      g.drawImage(watchHelmet(done),x-31,y-53);
    }else{
      dot(-8,-33,17,33,ink);dot(-6,-34,14,33,iron);dot(-5,-33,12,1,'#999783');
      for(let j=0;j<3;j++)for(let i=0;i<3-j;i++)line(-4+i*4,-29+j*8,-3+i*4,-25+j*8,done?lit:ink);
      dot(-8,-3,19,3,'#373630');
    }
  }
  if(kind==='harp'){
    // На каменном венце. Оба конца каждой струны неподвижны при щипке.
    line(-15,-19,8,-57,ink,6);line(8,-57,12,-19,ink,6);
    line(-14,-18,9,-56,wood,4);line(9,-56,13,-18,wood,4);
    line(-14,-18,9,-56,edge,2);line(12,-56,16,-18,edge);
    dot(-16,-19,35,6,ink);dot(-15,-19,33,4,wood);dot(-15,-19,33,1,edge);
    for(let j=0;j<3;j++){
      const a=-6+6*j,b=-25-10*j,mid=rn((b-18)/2);
      const bend=s.song===j&&s.songT>0?rn(Math.sin(s.songT*45)*s.songT*2.7):0;
      line(a,b,a+bend,mid,'#a8a69e');line(a+bend,mid,a,-18,'#e1cfb1');
      dot(a-1,b-1,3,3,silkHome(SPINDLES[j])?cyan:brass);dot(a-1,-18,3,2,brass);
    }
  }
  if(kind==='boat'||kind==='fish'){
    if(kind==='fish'){
      saltLiftingNet(s,x,y,done);
    }else if(!done&&!s.launch){
      const a=0,b=0;
      dot(a,b-20,1,16,wood);
      for(let j=0;j<11;j++)dot(a+1,b-19+j,1+rn(j*.88),1,'#f0d998');
      for(let j=0;j<5;j++)dot(a-13+j,b-6+j,26-2*j,1,j===0?brass:j===2?edge:wood);

    }
  }
  if(kind==='lantern'){
    const active=done||s.lit>0;
    for(let j=0;j<8;j++){
      const a=rn(-4+4*Math.sin(j/2)),v=-j*4-4;
      dot(a-1,v,4,4,ink);dot(a,v,2,3,active?cyan:iron);
    }
    if(kind==='lantern'){
      dot(-7,-43,12,11,ink);dot(-8,-44,14,2,edge);
      dot(-5,-41,8,8,active?cyan:iron);dot(-2,-41,2,8,wood);
    }
    if(active)addLight(u,taleY(q)-31,64,'#94e4e6',.72,.24);
  }
  if(kind==='spring')passSpring(s,x,y,t,done);
  if(kind==='vein'){
    for(let j=0;j<7;j++){
      const v=-rn(4+hash2(j,3,8)*12),a=(j-3)*4;
      line(a,-1,a+rn(a/3),done?-5:v,'#294c63',5);line(a,-2,a+rn(a/3),done?-4:v,'#7abeca',2);
      if(!done)dot(a+rn(a/3),v,1,2,cyan);
    }
  }
  if(kind==='whistle'||kind==='kettle'){
    if(kind==='kettle'){
      dot(-13,-12,26,10,ink);dot(-11,-7,22,6,iron);dot(-8,-4,16,2,ink);
      dot(-15,-13,30,3,iron);dot(-14,-14,28,1,'#9d9682');
      if(!done){dot(-5,-17,10,3,ink);dot(-3,-18,6,1,brass);}
      if(done){
        dot(-12,-13,24,2,ink);
        larderKitten(s,x,y);
      }
    }else{
      kilnValve(s,x,y,t,done);
    }
  }
  if(kind==='shield'&&id==='ford'){fordMemory(X,Y,done);g.restore();return;}
  if(kind==='dial')meridianDial(s,x,y,t,done);
  if(kind==='wreath')g.drawImage(cupLaurel(done),x-21,y-52);
  if(kind==='shield'){
    for(let j=0;j<18;j++){
      const v=j*TAU/18,a=rn(Math.sin(v)*11),b=rn(Math.cos(v)*11)-16;
      dot(a-1,b-1,4,4,ink);dot(a,b,3,2,done?lit:brass);
      if(kind==='shield')line(0,-16,a,b,j%2?'#704232':'#4c241c',3);
    }
    line(0,-16,done?8:-6,-22,lit,2);dot(-2,-18,4,4,iron);
    dot(-2,-4,5,4,wood);
  }
  if(s.steam>0||kind==='spring'){
    for(let j=0;j<11;j++){
      const k=(j*.13+t*.61)%1,a=Math.sin(t+j)*8+k*13;
      g.globalAlpha=(1-k)*.4;dot(a,-14-k*41,2+rn(k*5),4,'#d2ece8');
    }g.globalAlpha=1;
  }
  if((!done&&Math.abs(u-P.x)<74&&Math.abs(taleY(q)-P.y)<57)||s.afterglow>0&&id!=='isles'){
    const dx=Math.cos(t*2)*7,dy=-30-4*Math.sin(t*3);
    g.globalAlpha=.45+.45*Math.sin(t*6);
    dot(dx-2,dy,5,1,lit);dot(dx,dy-2,1,5,lit);
  }
  g.restore();
}
